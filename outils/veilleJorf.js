/* ============================================================
   veilleJorf.js  --  « Lire le Journal officiel de la semaine » (outil de veille, consigne 699, amélioration 5 reprise)
   ------------------------------------------------------------
   Pourquoi : Légifrance bloque la lecture automatique (contrôle anti-robot) : ni les assistants, ni l'outil ne peuvent lire sa page. Mais la Direction de l'information
   légale et administrative (DILA) publie le MÊME Journal officiel en données ouvertes, faites pour être lues par des machines : https://echanges.dila.gouv.fr/OPENDATA/JORF/
   (une archive par jour). Ce module les lit, trie les textes par rayon (codes juridiques cités, mots du titre) et ne laisse rien passer : chaque texte est classé
   « à lire », « à regarder » ou « autre » (jamais supprimé de la liste affichée).
   Garde-fous : UN seul serveur lu (echanges.dila.gouv.fr, https, adresse écrite ici et non fournie par une page ou une requête), seulement le dossier JORF, 14 archives au plus,
   40 Mo compressés au plus par archive, aucune redirection suivie, lecture en mémoire (rien n'est écrit sur le disque, rien n'est exécuté : on ne lit que des fichiers XML d'un
   fichier tar), seulement après un clic de Denis. Ce module ne décide de rien : il propose un tri, la personne et Claude tranchent.
   Aucune dépendance (Node seul).
   ============================================================ */
'use strict';
const zlib = require('zlib');

const HOTE = 'https://echanges.dila.gouv.fr';
const DOSSIER = HOTE + '/OPENDATA/JORF/';
const ARCHIVES_MAX = 14;
const TAILLE_ARCHIVE_MAX = 40 * 1024 * 1024;
const TAILLE_BRUTE_MAX = 400 * 1024 * 1024;
const DELAI_MS = 60000;
const RE_ARCHIVE = /href="(JORF_(\d{8})-(\d{6})\.tar\.gz)"/g;
const RE_TEXTE = /\/texte\/version\/JORF\/TEXT\/(?:\d{2}\/){4}\d{2}\/JORFTEXT\d{12}\.xml$/;

function norm(s) { return String(s === undefined || s === null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function jourDe(d) { const p = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function decaler(jour, n) { const d = new Date(jour + 'T12:00:00'); d.setDate(d.getDate() + n); return jourDe(d); }
function decoder(t) {
  const nom = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' };
  return String(t || '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, function (m, e) {
    if (e.charAt(0) === '#') { const n = e.charAt(1).toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ' '; }
    return Object.prototype.hasOwnProperty.call(nom, e.toLowerCase()) ? nom[e.toLowerCase()] : ' ';
  });
}

/* ---------- Lecture d'une archive tar (ustar simple, sans écrire sur le disque) ---------- */
// Rend la liste des fichiers XML « texte/version » : [{ nom, xml }].
function textesDeTar(tar) {
  const sortie = [];
  let o = 0;
  while (o + 512 <= tar.length) {
    const h = tar.subarray(o, o + 512);
    if (h.every(function (x) { return x === 0; })) { break; }
    const nom = h.subarray(0, 100).toString('utf8').replace(/\0[\s\S]*$/, '');
    const taille = parseInt(h.subarray(124, 136).toString('ascii').replace(/\0[\s\S]*$/, '').trim() || '0', 8);
    const type = String.fromCharCode(h[156] || 48);
    if (!(taille >= 0) || o + 512 + taille > tar.length + 512) { break; }
    if ((type === '0' || type === '\0') && RE_TEXTE.test(nom)) { sortie.push({ nom: nom, xml: tar.subarray(o + 512, o + 512 + taille).toString('utf8') }); }
    o += 512 + Math.ceil(taille / 512) * 512;
  }
  return sortie;
}

/* ---------- Un texte (XML « TEXTE_VERSION ») ---------- */
function balise(xml, nom) { const m = new RegExp('<' + nom + '>([\\s\\S]*?)</' + nom + '>').exec(xml); return m ? decoder(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() : ''; }
function lireTexte(xml) {
  const id = balise(xml, 'ID');
  if (!/^JORFTEXT\d{12}$/.test(id)) { return null; }
  const eli = (/<ID_ELI>([^<]*)<\/ID_ELI>/.exec(xml) || [])[1] || '';
  const codes = [];
  const re = /<LIEN [^>]*naturetexte="CODE"[^>]*>([^<]*)<\/LIEN>/g; let m;
  while ((m = re.exec(xml))) { const c = decoder(m[1]).replace(/\s*-\s*art\..*$/i, '').trim(); if (c && codes.indexOf(c) === -1) { codes.push(c); } }
  return {
    id: id, nature: (/<NATURE>([^<]*)<\/NATURE>/.exec(xml) || [])[1] || '', nor: balise(xml, 'NOR'), date: balise(xml, 'DATE_PUBLI'),
    parution: balise(xml, 'ORIGINE_PUBLI'), titre: balise(xml, 'TITREFULL') || balise(xml, 'TITRE'), ministere: balise(xml, 'MINISTERE'),
    url: /^https:\/\/www\.legifrance\.gouv\.fr\//.test(eli) ? eli : 'https://www.legifrance.gouv.fr/jorf/id/' + id, codes: codes
  };
}

/* ---------- Tri : codes juridiques cités et mots du titre ---------- */
// [expression sur le nom du code, { rayon: poids }]
const CODES = [
  [/code du travail/, { emploi: 2, employeurs: 1 }],
  [/action sociale et des familles/, { budget: 1, handicap: 1, accompagnement: 1, seniors: 1, garde: 1 }],
  [/securite sociale/, { budget: 1, sante: 1, seniors: 1, garde: 1 }],
  [/entree et du sejour des etrangers/, { etranger: 3 }],
  [/construction et de l habitation/, { logement: 3 }],
  [/education/, { former: 2, jeunes: 1 }],
  [/rural et de la peche/, { agriculture: 3 }],
  [/general de la fonction publique/, { 'fonction-publique': 3 }],
  [/de la defense/, { armees: 2 }],
  [/penal|penitentiaire/, { justice: 2 }],
  [/de la route|des transports/, { mobilite: 2 }],
  [/de commerce|artisanat/, { creer: 1 }],
  [/sante publique/, { sante: 2 }],
  [/de la consommation/, { budget: 1 }],
  [/civil/, { 'parents-separes': 1, juridique: 1 }],
  [/organisation judiciaire|justice administrative|des procedures civiles/, { juridique: 2 }]
];
// [expression sur le titre sans accents, { rayon: poids }]
const MOTS = [
  [/chomeur|chomage de longue duree|acces a l emploi|retour a l emploi|durablement d emploi|insertion professionnelle|chomage|france travail|demandeur d emploi|indemnisation|licenciement|contrat de travail|activite partielle|salaire minimum|smic|contrat aide|insertion par l activite/, { emploi: 2 }],
  [/revenu de solidarite active|\brsa\b|prime d activite|minima sociaux|surendettement|allocation de solidarite|\bass\b|aide exceptionnelle|prestations familiales|allocations familiales/, { budget: 2 }],
  [/handicap|\brqth\b|agefiph|adulte handicape|\baah\b|personnes handicapees/, { handicap: 2 }],
  [/formation professionnelle|apprentissage|compte personnel de formation|\bcpf\b|validation des acquis|france competences|qualiopi|alternance|certification professionnelle|titre professionnel/, { former: 2 }],
  [/contrat d engagement jeune|mission locale|jeunes de moins|service civique/, { jeunes: 2 }],
  [/etrangers|titre de sejour|\basile\b|naturalisation|immigration|\bofii\b|\bofpra\b|\bvisas?\b/, { etranger: 2 }],
  [/logement|allocation de logement|\bapl\b|loyer|bail /, { logement: 2 }],
  [/habitat/, { logement: 1 }],
  [/retraite|pension de retraite|minimum vieillesse|\baspa\b|carriere longue/, { seniors: 2 }],
  [/complementaire sante|assurance maladie|arret maladie|indemnites journalieres|protection universelle maladie|\bcmu\b|aide medicale/, { sante: 2 }],
  [/micro entrepreneur|auto entrepreneur|entreprise individuelle|creation d entreprise|\bacre\b|travailleur independant/, { creer: 2 }],
  [/\bmsa\b|saisonnier agricole|travailleurs saisonniers|\btesa\b|chef d exploitation|installation en agriculture|jeunes agriculteurs/, { agriculture: 2 }],
  [/agricol|agriculture|exploitation agricole/, { agriculture: 1 }],
  [/fonction publique|concours de la fonction|agents publics|contractuels de la fonction/, { 'fonction-publique': 2 }],
  [/reserve operationnelle|service militaire|engagement dans les armees|recrutement dans les armees|reconversion des militaires/, { armees: 2 }],
  [/armees|militaire/, { armees: 1 }],
  [/pension alimentaire|allocation de soutien familial|parents separes|garde alternee/, { 'parents-separes': 2 }],
  [/assistant maternel|creche|mode de garde|accueil du jeune enfant|complement de libre choix/, { garde: 2 }],
  [/permis de conduire|aide a la mobilite|covoiturage/, { mobilite: 2 }],
  [/transport/, { mobilite: 1 }],
  [/sortie de detention|amenagement de peine|liberation conditionnelle|liberation sous contrainte|detenus|administration penitentiaire/, { justice: 2 }],
  [/aide juridictionnelle|defenseur des droits|acces au droit/, { juridique: 2 }],
  [/langue francaise|apprentissage du francais|contrat d integration republicaine|\bdilf\b|francais langue/, { francais: 2 }]
];
const BRUIT = /portant maintien|radiation des cadres|vacance d emplois|avis de vacance|renouvellement d un|renouvellement de|detachement|mise en disponibilite|reintegration|nomination|nommant|promotion|cessation de fonctions|mise a disposition|affectation|admission a la retraite|legion d honneur|ordre national|decoration|delegation de signature|agrement d|portant nomination|placement en|titularisation|inscription au tableau|tableau d avancement/;

// Textes de routine : jamais « à lire » sauf si le TITRE nomme un sujet suivi par un rayon (mots du titre).
const ROUTINE = /taux de participation|liste des actes|societe cooperative agricole|conseil general de l alimentation|specialites pharmaceutiques|dispositifs medicaux|liste des produits|appellation d origine|indication geographique|cahier des charges de l appellation|nomenclature|prix des medicaments|tarif forfaitaire|homologuant le cahier des charges|decision de campagne|interprofession/;
const CONCOURS = /ouverture (?:de|du|des) concours|ouverture d un concours|concours externe|concours interne|nombre de postes|nombre maximal de|recrutement (?:de|d)/;
const ORGANISATION = /portant organisation|relatif a la direction generale|attributions|comites sociaux d administration|formations specialisees/;
// Traités et accords : jamais « à regarder » par la seule nature du texte.
const TRAITE = /autorisant l approbation|autorisant la ratification|portant publication de l accord|portant publication de la convention|services aeriens|accord entre le gouvernement/;
const NATURES_FORTES = ['LOI', 'ORDONNANCE', 'DECRET', 'DECRET_LOI', 'LOI_ORGANIQUE', 'LOI_CONSTITUTIONNELLE'];

// Rend { rayons: [{ rayon, poids }], score, niveau: 'lire' | 'regarder' | 'autre', raisons: [..], bruit }.
// « lire » : le titre nomme un sujet d'un rayon, OU un texte de loi, d'ordonnance ou de décret cite fortement le code d'un rayon.
// « regarder » : un code est cité sans que le titre dise de quoi il s'agit (arrêtés surtout), ou concours et organisation de la fonction publique.
function classer(t) {
  const titre = norm(t.titre), pm = {}, pc = {}, raisons = [];
  (t.codes || []).forEach(function (c) {
    const n = norm(c);
    CODES.forEach(function (r) { if (r[0].test(n)) { Object.keys(r[1]).forEach(function (k) { pc[k] = Math.min(3, (pc[k] || 0) + r[1][k]); }); if (raisons.indexOf('cite le ' + c) === -1) { raisons.push('cite le ' + c); } } });
  });
  MOTS.forEach(function (r) { if (r[0].test(titre)) { Object.keys(r[1]).forEach(function (k) { pm[k] = (pm[k] || 0) + r[1][k]; }); raisons.push('mot du titre : ' + (r[0].exec(titre) || [''])[0].trim()); } });
  const cles = Object.keys(Object.assign({}, pm, pc)), poids = {};
  cles.forEach(function (k) { poids[k] = (pm[k] || 0) * 2 + (pc[k] || 0); });
  const rayons = cles.map(function (k) { return { rayon: k, poids: poids[k] }; }).sort(function (a, b) { return b.poids - a.poids; });
  const score = rayons.length ? rayons[0].poids : 0, bruit = BRUIT.test(titre), routine = ROUTINE.test(titre), fort = NATURES_FORTES.indexOf(t.nature) !== -1;
  const titreNomme = Object.keys(pm).some(function (k) { return pm[k] >= 2; }), codeFort = Object.keys(pc).some(function (k) { return pc[k] >= 3 && k !== 'fonction-publique' && k !== 'armees'; });   // ces deux codes sont cités par tous les textes d'organisation : ils ne suffisent pas
  let niveau = 'autre';
  if (bruit && !titreNomme) { niveau = 'autre'; }
  else if (bruit) { niveau = 'regarder'; }
  else if (routine) { niveau = 'autre'; }
  else if (titreNomme || (fort && codeFort)) { niveau = 'lire'; }
  else if (score >= 2 || (fort && score >= 1)) { niveau = 'regarder'; }
  // Rien rater : une loi, une ordonnance ou un décret qui n'est ni un traité, ni une nomination, ni un texte de routine est au moins « à regarder », même sans mot reconnu.
  if (niveau === 'autre' && fort && !bruit && !routine && !TRAITE.test(titre)) { niveau = 'regarder'; raisons.push('loi, ordonnance ou décret : à parcourir'); }
  if (niveau === 'lire' && !routine && (CONCOURS.test(titre) || ORGANISATION.test(titre)) && !Object.keys(pm).some(function (k) { return k !== 'fonction-publique' && pm[k] >= 2; })) { niveau = 'regarder'; }
  return { rayons: rayons.slice(0, 3), score: score, niveau: niveau, raisons: raisons.slice(0, 4), bruit: bruit };
}

/* ---------- Réseau ---------- */
async function lireOctets(url, appeler, plafond) {
  const r = await appeler(url, { redirect: 'error', signal: AbortSignal.timeout(DELAI_MS), headers: { 'user-agent': 'Mozilla/5.0 (compatible; lecture-donnees-ouvertes)', 'accept-language': 'fr-FR,fr;q=0.9' } });
  if (r.status !== 200) { try { if (r.body && r.body.cancel) { await r.body.cancel(); } } catch (e) { /* corps jamais lu */ } throw new Error('réponse ' + r.status); }
  const lecteur = r.body.getReader(), morceaux = []; let total = 0;
  for (;;) {
    const x = await lecteur.read();
    if (x.done) { break; }
    total += x.value.length;
    if (total > plafond) { try { await lecteur.cancel(); } catch (e) { /* fin de lecture */ } throw new Error('fichier trop gros'); }
    morceaux.push(Buffer.from(x.value));
  }
  return Buffer.concat(morceaux);
}

// donnees : { jours } (1 à 14, 7 par défaut). Rend { ok, du, au, archives, nbTextes, parutions, items: [...] } ; les textes sont triés du plus pertinent au moins pertinent.
async function lire(donnees, opt) {
  const o = opt || {}, appeler = o.fetch || fetch, aujourdhui = o.aujourdhui ? o.aujourdhui() : jourDe(new Date());
  const jours = Math.max(1, Math.min(14, parseInt(donnees && donnees.jours, 10) || 7));
  const du = decaler(aujourdhui, -jours);
  let index;
  try { index = (await lireOctets(DOSSIER, appeler, 4 * 1024 * 1024)).toString('utf8'); }
  catch (e) { return { ok: false, erreur: 'Le serveur des données ouvertes du Journal officiel ne répond pas (' + (e && e.message) + '). Réessayez plus tard ou ouvrez Légifrance vous-même.' }; }
  const premiere = decaler(aujourdhui, -jours - 1).replace(/-/g, '');
  const archives = []; let m; RE_ARCHIVE.lastIndex = 0;
  while ((m = RE_ARCHIVE.exec(index))) { if (m[2] >= premiere) { archives.push(m[1]); } }
  if (!archives.length) { return { ok: false, erreur: 'Aucune archive du Journal officiel trouvée pour cette période.' }; }
  if (archives.length > ARCHIVES_MAX) { archives.splice(0, archives.length - ARCHIVES_MAX); }
  const vus = {}, items = [], erreurs = []; let nbTextes = 0; const parutions = {};
  for (const nom of archives) {
    try {
      const tar = zlib.gunzipSync(await lireOctets(DOSSIER + nom, appeler, TAILLE_ARCHIVE_MAX), { maxOutputLength: TAILLE_BRUTE_MAX });
      textesDeTar(tar).forEach(function (f) {
        const t = lireTexte(f.xml);
        if (!t || vus[t.id] || !t.date || t.date < du || t.date > decaler(aujourdhui, 1)) { return; }   // une date lointaine (1803, 2999) est une version d'un texte ancien, pas une parution
        vus[t.id] = true; nbTextes++;
        if (t.parution) { parutions[t.parution] = true; }
        items.push(Object.assign(t, classer(t)));
      });
    } catch (e) { erreurs.push(nom + ' : ' + (e && e.message)); }
  }
  const groupes = {}, uniques = [];
  items.forEach(function (x) {
    const cle = x.niveau + '|' + x.nature + '|' + norm(x.titre).replace(/\b\d+(?:er)? (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre) \d{4}\b/g, ' ').replace(/\bn \d[\d ]*\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (cle.length > 40 && groupes[cle]) { groupes[cle].n++; groupes[cle].ids.push(x.id); return; }
    x.n = 1; x.ids = [x.id]; if (cle.length > 40) { groupes[cle] = x; } uniques.push(x);
  });
  items.length = 0; uniques.forEach(function (x) { items.push(x); });
  const rang = { lire: 0, regarder: 1, autre: 2 };
  items.sort(function (a, b) { return rang[a.niveau] - rang[b.niveau] || b.score - a.score || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0); });
  return { ok: true, du: du, au: aujourdhui, archives: archives.length, nbTextes: nbTextes, parutions: Object.keys(parutions).sort(), items: items, erreurs: erreurs };
}

module.exports = { lire: lire, lireTexte: lireTexte, classer: classer, textesDeTar: textesDeTar, DOSSIER: DOSSIER };
