// Vérification des fiches de « Qui fait quoi » (consignes 981 à 983). Voir docs/CHANTIER_VERIFICATION_ADRESSES_ET_ACTIVITE_2026-12-16.md.
//   node scripts/verificationFiches.js reste 87              communes et nombre d'adresses pas encore relevées
//   node scripts/verificationFiches.js liste 87 Bellac [20]  les prochaines adresses à relever (état au registre, adresse de carte)
//   node scripts/verificationFiches.js noter 87 releve.json  ajoute des relevés et les applique aux fichiers
// Relevé : [[cle, verdict, telephone, site, adresseNouvelle, point, remarque, nom], ...] ; verdict : o (ouvert), f (fermé), i (introuvable), d (douteux).
// Le journal outils/verification/<dep>.jsonl garde tout : une séance reprend là où la précédente s'est arrêtée.
'use strict';
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');
const L = require('../modules/mon-territoire/logique.js');
const E = require('../outils/veilleEcartes.js');
const C = path.join(racine, 'modules', 'mon-territoire', 'contenu');
const lire = (f) => fs.readFileSync(path.join(C, f), 'utf8');
const aujourdhui = new Date().toLocaleDateString('sv-SE');
const enFrancais = aujourdhui.split('-').reverse().join('/');

function adresses(dep) {
  const communes = L.mtParserCommunes(lire('communes-' + dep + '.txt')).lignes, noms = {};
  communes.forEach((c) => { noms[c.cle] = c.nom; });
  const employeurs = L.mtParserEmployeurs(lire('employeurs.txt')).lignes;
  L.mtFusionnerMagasins(employeurs, L.mtParserMagasinsGeneres(lire('magasins-generes.txt')));
  const sortie = [];
  employeurs.forEach((e) => e.etablissementsListe.forEach((x) => {
    const commune = noms[L.mtNormaliser(x.commune)];
    if (commune) { sortie.push({ cle: 'employeurs|' + e.id + '|' + commune + '|' + x.adresse, registre: 'employeurs', id: e.id, nom: e.nom, commune, adresse: x.adresse, tel: x.telephone || e.telephone, site: e.site, source: e.source }); }
  }));
  L.mtParserLieux(lire('lieux.txt')).lignes.filter((l) => l.portee === dep).forEach((l) => {
    sortie.push({ cle: 'lieux|' + l.id + '|' + (l.adresse || ''), registre: 'lieux', id: l.id, nom: l.nom, commune: l.commune || '(sans commune)', adresse: l.adresse || '', tel: l.telephone, site: l.site, source: l.source });
  });
  return sortie;
}
const journal = (dep) => path.join(racine, 'outils', 'verification', dep + '.jsonl');
function releves(dep) {
  const m = {};
  if (fs.existsSync(journal(dep))) { fs.readFileSync(journal(dep), 'utf8').split('\n').filter(Boolean).forEach((l) => { const r = JSON.parse(l); m[r.cle] = r; }); }
  return m;
}
async function registre(siret) {
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch('https://recherche-entreprises.api.gouv.fr/search?q=' + siret + '&per_page=1');
      if (r.status === 200) {
        const d = await r.json(), u = d.results[0];
        const s = u && (u.matching_etablissements || []).find((m) => m.siret === siret);
        return !s ? 'absent' : (s.etat_administratif === 'A' && u.etat_administratif === 'A' ? 'actif' : 'FERMÉ au registre');
      }
    } catch (e) { /* nouvel essai */ }
    await new Promise((z) => setTimeout(z, 1500));
  }
  return 'non lu';
}

// Adresse web à écrire : sans le suivi de visite, en https seulement si la page répond en https ; jamais un annuaire. Une page Facebook compte.
const ANNUAIRES = /(^|\.)(pagesjaunes|planity|fleuristes-et-fleurs|mappy|societe|google)\.(fr|com)$/i;
async function adresseWeb(u) {
  if (!u) { return ''; }
  let url;
  try { url = new URL(u); } catch (e) { return ''; }
  if (ANNUAIRES.test(url.hostname)) { return ''; }
  Array.from(url.searchParams.keys()).filter((k) => /^utm_|^fbclid$|^gclid$/.test(k)).forEach((k) => url.searchParams.delete(k));
  if (url.protocol === 'http:') {
    url.protocol = 'https:';
    if (!/facebook\.com$/.test(url.hostname)) {
      try { await fetch(url, { signal: AbortSignal.timeout(12000) }); } catch (e) { console.log('SITE sans https, non écrit :', u); return ''; }
    }
  }
  return url.toString();
}

// ---------- application aux fichiers ----------
function lignesDe(fichier) { const t = lire(fichier); return { fin: t.indexOf('\r\n') !== -1 ? '\r\n' : '\n', lignes: t.split(/\r?\n/) }; }
function ecrireFichier(fichier, o) { fs.writeFileSync(path.join(C, fichier), o.lignes.join(o.fin), 'utf8'); }
function trouver(o, id) { return o.lignes.findIndex((l) => l.split('|')[0].trim() === id && l.indexOf('#') !== 0); }
function colonnes(ligne) { return ligne.split('|').map((x) => x.trim()); }
function recoller(c) { return c.join(' | ').replace(/ {2,}\|/g, ' |').replace(/\| {2,}/g, '| ').replace(/\s+$/, ''); }
function marquer(source) {
  const s = String(source || '').replace(/ ; activité constatée le \d{2}\/\d{2}\/\d{4}/, '');
  return s + ' ; activité constatée le ' + enFrancais;
}
function aVerifier(o, r, raison) {
  const debut = r.registre + ' | ' + r.id + ' | ' + r.ou + ' |';
  o.lignes = o.lignes.filter((l) => l.indexOf(debut) !== 0);
  while (o.lignes.length && !o.lignes[o.lignes.length - 1]) { o.lignes.pop(); }
  o.lignes.push(debut + ' ' + raison + ' | ' + aujourdhui, '');
}

function appliquer(dep, nouveaux) {
  const tout = releves(dep), parCle = {};
  adresses(dep).forEach((a) => { parCle[a.cle] = a; });
  const emp = lignesDe('employeurs.txt'), lieux = lignesDe('lieux.txt'), attente = lignesDe('a-verifier.txt'), points = lignesDe('points-carte.txt');
  const ecartes = [], bilan = { o: 0, f: 0, i: 0, d: 0 };
  const contexte = require('../outils/veilleTerritoire.js').contexteDepuis(racine, aujourdhui), sas = require('../outils/veilleSas.js');
  nouveaux.forEach((n) => {
    const a = parCle[n.cle];
    if (!a) { console.log('CLÉ INCONNUE', n.cle); return; }
    if (n.v === 'o' && L.mtAdresseAutreCommune(n.adr, a.commune)) { console.log('REFUSÉ, autre commune :', a.nom, '(' + a.commune + ')', n.adr); return; }
    bilan[n.v]++;
    const fichier = a.registre === 'lieux' ? lieux : emp, i = trouver(fichier, a.id);
    let adresse = a.adresse;
    if (n.v === 'o' && i >= 0) {
      const c = colonnes(fichier.lignes[i]);
      if (a.registre === 'lieux') {
        while (c.length < 14) { c.push(''); }
        if (n.tel) { c[6] = n.tel; }
        if (n.site) { c[7] = n.site; }
        if (n.adr) { c[13] = n.adr; adresse = n.adr; }
        c[10] = marquer(c[10]); c[11] = aujourdhui;
      } else {
        const etabs = L.mtParserEtablissements(c[4]);
        const k = etabs.findIndex((x) => x.adresse === a.adresse && L.mtNormaliser(x.commune) === L.mtNormaliser(a.commune));
        const seul = etabs.length === 1 && c[1] !== 'enseigne';
        if (k >= 0 && n.adr) { etabs[k].adresse = n.adr; adresse = n.adr; }
        if (seul) {
          if (n.tel) { c[5] = n.tel; etabs[0].telephone = ''; }
          if (n.site) { c[6] = n.site; }
          // La marque « Petit employeur local » veut dire sans site : dès qu'une adresse web est trouvée, elle tombe.
          if (c[6] || c[7]) { c[9] = c[9].replace(/^Petit employeur local ; /, ''); }
          c[9] = marquer(c[9]); c[10] = aujourdhui;
        } else if (k >= 0 && n.tel) { etabs[k].telephone = n.tel; }
        else if (k < 0 && (n.tel || n.adr)) {
          // Magasin venu du relevé automatique : on l'écrit à la main dans le registre (il l'emporte), et l'ancienne adresse est retirée si elle change.
          etabs.push({ commune: a.commune, adresse: n.adr || a.adresse, telephone: n.tel });
          if (n.adr && !L.mtMemeAdresse(n.adr, a.adresse)) { aVerifier(attente, { registre: a.registre, id: a.id, ou: a.commune + ':' + a.adresse }, 'ancienne adresse remplacée'); }
          adresse = n.adr || a.adresse;
        }
        c[4] = L.mtEtablissementsEnTexte(etabs);
        if (n.nom) { c[2] = n.nom; }
      }
      fichier.lignes[i] = recoller(c);
    }
    // Où : « Commune:adresse » pour un employeur (une enseigne a une ligne par magasin), l'adresse seule pour une structure.
    const ouDe = (adr) => (a.registre === 'employeurs' ? a.commune + ':' + adr : adr);
    const r = { registre: a.registre, id: a.id, ou: ouDe(a.adresse) };
    // Une adresse relevée de nouveau comme ouverte sort de la liste à vérifier.
    attente.lignes = attente.lignes.filter((l) => n.v !== 'o' || l.indexOf(a.registre + ' | ' + a.id + ' | ' + ouDe(a.adresse) + ' |') !== 0);
    if (n.v === 'o' && n.point) { points.lignes = points.lignes.filter(Boolean).concat([a.registre + ' | ' + a.id + ' | ' + ouDe(adresse) + ' | ' + n.point + ' | ' + aujourdhui, '']); }
    if (n.v === 'i' || n.v === 'd') { aVerifier(attente, r, n.note || (n.v === 'i' ? 'introuvable' : 'sources contraires')); }
    if (n.v === 'f') {
      const c = i >= 0 ? colonnes(fichier.lignes[i]) : null;
      const unique = a.registre === 'employeurs' && c && c[1] !== 'enseigne' && L.mtParserEtablissements(c[4]).length <= 1;
      if (unique) {
        const cles = L.MT_COLONNES_EMPLOYEURS, original = {};
        cles.forEach((nom, k) => { original[nom] = c[k] || ''; });
        const info = sas.infoEmployeur({ nom: c[2], etablissements: c[4], portee: dep, site: c[6] }, contexte);
        ecartes.push({ op: 'ajouter', entree: E.creerEmployeur({ fichier: 'employeurs', original, nom: c[2], info, lieu: sas.lieuEmployeur(info), motif: 'ferme', precision: n.note || 'définitivement fermé sur Google Maps', date: aujourdhui, retiree: true }) });
        fichier.lignes.splice(i, 1);
      } else { aVerifier(attente, r, 'fermé : ' + (n.note || 'Google Maps')); }
    }
    tout[n.cle] = Object.assign({ date: aujourdhui }, n);
  });
  ecrireFichier('employeurs.txt', emp); ecrireFichier('lieux.txt', lieux); ecrireFichier('a-verifier.txt', attente); ecrireFichier('points-carte.txt', points);
  if (ecartes.length) {
    const f = path.join(racine, E.CHEMIN), res = E.appliquer(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', ecartes);
    if (!res.ok) { throw new Error(res.erreur); }
    fs.writeFileSync(f, res.texte, 'utf8');
  }
  fs.mkdirSync(path.dirname(journal(dep)), { recursive: true });
  // La clé suit l'adresse corrigée, pour que la fiche ne revienne pas dans la liste.
  const lignes = Object.values(tout).map((r) => JSON.stringify(r));
  nouveaux.filter((n) => n.v === 'o' && n.adr && parCle[n.cle]).forEach((n) => { const a = parCle[n.cle]; lignes.push(JSON.stringify(Object.assign({}, tout[n.cle], { cle: a.registre + '|' + a.id + '|' + (a.registre === 'employeurs' ? a.commune + '|' : '') + n.adr }))); });
  fs.writeFileSync(journal(dep), lignes.join('\n') + '\n', 'utf8');
  console.log('appliqué : ' + bilan.o + ' ouverts, ' + bilan.f + ' fermés, ' + bilan.i + ' introuvables, ' + bilan.d + ' douteux');
}

// Deuxième niveau (16/12/2026, leçon 9.298) : « absent de la carte » n'est pas « fermé ». Registre officiel + bulletin légal (BODACC).
async function niveau2(id) {
  const lire = async (u) => (await fetch(u, { signal: AbortSignal.timeout(20000) })).json();
  const c = lignesDe('employeurs.txt').lignes.concat(historique(id)).find((l) => l.indexOf(id + ' |') === 0);
  const siret = (String(c || '').match(/SIRET (\d{14})/) || [])[1];
  if (!siret) { return [id, 'sans SIRET : chercher l’enseigne sur son site officiel']; }
  try {
    const u = (await lire('https://recherche-entreprises.api.gouv.fr/search?per_page=1&q=' + siret)).results[0];
    const e = (u.matching_etablissements || [])[0] || {};
    const b = await lire('https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records?limit=40&order_by=dateparution%20desc&select=dateparution,familleavis_lib&where=registre%3D%22' + siret.slice(0, 9) + '%22');
    const avis = b.results || [];
    const grave = avis.filter((a) => /radiation|collective|vente|cession/i.test(a.familleavis_lib)).slice(0, 3);
    const comptes = avis.find((a) => /comptes/i.test(a.familleavis_lib));
    return [id, u.nom_complet, 'ouvert le ' + e.date_creation, e.etat_administratif === 'A' ? 'actif' : 'FERMÉ ' + e.date_fermeture,
      grave.length ? grave.map((a) => a.dateparution + ' ' + a.familleavis_lib).join(', ') : 'aucune radiation ni procédure publiée', comptes ? 'comptes déposés le ' + comptes.dateparution : 'pas de comptes publiés'];
  } catch (erreur) { return [id, 'registre ou bulletin injoignable']; }
}
// La ligne d'une fiche retirée se retrouve dans la version d'avant la vérification.
function historique(id) {
  const texte = require('child_process').execSync('git show 9dc883a0:modules/mon-territoire/contenu/employeurs.txt', { cwd: racine, maxBuffer: 1 << 26 }).toString('utf8');
  return texte.split(/\r?\n/).filter((l) => l.indexOf(id + ' |') === 0);
}

(async () => {
  const [commande, dep, a, b] = process.argv.slice(2);
  const faits = releves(dep);
  const reste = adresses(dep).filter((x) => !faits[x.cle]);
  if (commande === 'reste') {
    const n = {};
    reste.forEach((x) => { n[x.commune] = (n[x.commune] || 0) + 1; });
    console.log(reste.length + ' adresses à relever, ' + Object.keys(faits).length + ' relevées');
    console.log(Object.entries(n).sort((x, y) => y[1] - x[1]).slice(0, 15).map((x) => x[0] + ' ' + x[1]).join(' ; '));
  } else if (commande === 'liste') {
    // « !Limoges » : toutes les communes sauf celle-là (utile pour les petites communes).
    const lot = reste.filter((x) => (a[0] === '!' ? L.mtNormaliser(x.commune) !== L.mtNormaliser(a.slice(1)) : L.mtNormaliser(x.commune) === L.mtNormaliser(a))).slice(0, Number(b) || 20);
    fs.writeFileSync(path.join(require('os').tmpdir(), 'lot-verification.json'), JSON.stringify(lot.map((x) => x.cle)));
    for (let k = 0; k < lot.length; k++) {
      const x = lot[k], siret = (x.source.match(/SIRET (\d{14})/) || [])[1];
      const etat = siret ? await registre(siret) : '';
      console.log([k, x.nom, x.tel || '-', x.site ? x.site.replace('https://', '') : '-', etat, L.mtUrlCarte(L.mtRequeteCarte(x.nom, x.adresse, x.commune)).split('query=')[1]].join(' | '));
    }
  } else if (commande === 'noter') {
    // Les relevés désignent les adresses par leur numéro dans la dernière liste.
    const cles = JSON.parse(fs.readFileSync(path.join(require('os').tmpdir(), 'lot-verification.json'), 'utf8'));
    const saisies = JSON.parse(fs.readFileSync(a, 'utf8'));
    for (const s of saisies) { s[3] = await adresseWeb(s[3]); }
    appliquer(dep, saisies.map((s) => ({ cle: typeof s[0] === 'number' ? cles[s[0]] : s[0], v: s[1], tel: s[2] || '', site: s[3] || '', adr: s[4] || '', point: s[5] || '', note: s[6] || '', nom: s[7] || '' })));
  } else if (commande === 'niveau2') {
    // Sans argument : toutes les fiches cachées ; sinon les identifiants donnés.
    const ids = process.argv.slice(4).length ? process.argv.slice(4) : lignesDe('a-verifier.txt').lignes.filter((l) => /^employeurs \|/.test(l)).map((l) => l.split('|')[1].trim());
    for (const id of Array.from(new Set(ids))) { console.log((await niveau2(id)).join(' | ')); }
  } else { console.log('Commandes : reste, liste, noter, niveau2'); }
})();
