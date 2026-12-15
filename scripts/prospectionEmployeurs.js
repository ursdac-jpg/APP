/* Prospection des employeurs (consigne 904, 14/12/2026) : les établissements de 10 salariés et plus
   de Dordogne et de Haute-Vienne qui manquent, avec un numéro confirmé par DEUX sources.
   Usage :
     node scripts/prospectionEmployeurs.js chercher          (long : une dizaine de minutes la première fois)
     node scripts/prospectionEmployeurs.js a-confirmer [50]  (les plus gros qui n'ont qu'une source, ou aucune)
     node scripts/prospectionEmployeurs.js confirmer <siret> "05 53 00 00 00" "Google Maps" ["Nom à afficher"]
     node scripts/prospectionEmployeurs.js ecarter <siret> "raison"   (cherché sans preuve, ou fermé : ne revient plus)
     node scripts/prospectionEmployeurs.js preuves <lot.json>   ([{ siret, tel, nom, site }] lus sur Google Maps : cherche la seconde preuve)
     node scripts/prospectionEmployeurs.js deposer [--ecrire]  (au sas des employeurs, « Prête » ; sans --ecrire : essai)
   Sources : répertoire officiel des entreprises (recherche-entreprises.api.gouv.fr), bottin.fr (robots permis,
   rythme doux), liste RGE de l'ADEME, extrait FINESS de la prospection des structures, et, s'il est là,
   l'extrait OpenStreetMap (osm_24_87.json, son téléchargement se demande à Denis).
   Google Maps se consulte à la main, un par un, jamais par ce script.
   Tout ce que le script garde reste dans outils/prospection_structures/employeurs/ (jamais envoyé en ligne). */
'use strict';
const fs = require('fs');
const path = require('path');
const RACINE = path.resolve(__dirname, '..');
const L = require(path.join(RACINE, 'modules/mon-territoire/logique.js'));
const DOSSIER = path.join(RACINE, 'outils/prospection_structures/employeurs');
const UA = { 'User-Agent': 'veille-locale/1.0', 'Accept-Language': 'fr' };
const TRANCHES = { '11': '10 à 19', '12': '20 à 49', '21': '50 à 99', '22': '100 à 199', '31': '200 à 249', '32': '250 à 499', '41': '500 à 999', '42': '1000 à 1999', '51': '2000 à 4999', '52': '5000 à 9999', '53': '10000 et plus' };

const attendre = ms => new Promise(r => setTimeout(r, ms));
const fichier = n => path.join(DOSSIER, n);
const lireJson = (n, defaut) => { try { return JSON.parse(fs.readFileSync(fichier(n), 'utf8')); } catch (e) { return defaut; } };
const ecrireJson = (n, v) => { fs.mkdirSync(DOSSIER, { recursive: true }); fs.writeFileSync(fichier(n), JSON.stringify(v)); };
const contenu = n => fs.readFileSync(path.join(RACINE, 'modules/mon-territoire/contenu', n + '.txt'), 'utf8');

/* ---------- Comparer des noms, des rues, des numéros ---------- */
const N = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, ' ').replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte').trim();
const VIDE = new Set('sarl sas sasu eurl sa sci snc scop earl gaec selarl ste societe ets etablissement etablissements le la les de des du d l a au aux et en sur chez groupe holding exploitation distribution services service'.split(' '));
const GENERIQUES = new Set('boulangerie boucherie pharmacie restaurant hotel garage cafe bar salon coiffure institut magasin agence auberge camping atelier centre perigueux perigord perigourdine limoges limousin limousine bergerac sarlat dordogne haute vienne nouvelle aquitaine france francaise sud ouest association amis maison foyer residence clinique transports transport construction entreprise industrie ambulances taxi auto automobiles'.split(' '));
const forts = s => N(s).split(' ').filter(w => w && !VIDE.has(w));
const cles = m => m.filter(w => w.length >= 3 && !GENERIQUES.has(w));
function memeNom(a, b) {
  if (!a.length || !b.length) return false;
  const [court, long] = a.length <= b.length ? [a, b] : [b, a];
  return court.every(w => long.includes(w)) && (cles(court).length > 0 || court.join(' ') === long.join(' '));
}
const COURANTS = ['route', 'avenue', 'boulevard', 'place', 'chemin', 'allee', 'zone', 'centre', 'commercial', 'activite', 'activites', 'industrielle', 'lieu', 'limoges', 'perigueux'];
const rue = s => N(String(s || '').replace(/\b\d{5}\b.*$/, '')).split(' ').filter(w => w.length > 3 && !COURANTS.includes(w));
function telephone(t) {
  let d = String(t || '').split(/[;,/]/)[0].replace(/\D/g, '');
  if (d.startsWith('0033')) d = '0' + d.slice(4); else if (d.startsWith('33') && d.length === 11) d = '0' + d.slice(2);
  return /^0[1-79]\d{8}$/.test(d) ? d.replace(/(\d\d)(?=\d)/g, '$1 ') : '';
}
function secteur(ape) {
  const a = String(ape).replace('.', ''), d = +a.slice(0, 2);
  if (/^(101|1071[CD]|4722|4724)/.test(a)) return 'artisanat-bouche';
  if (d <= 3) return 'agriculture-nature'; if (d <= 37) return 'industrie'; if (d <= 39) return 'proprete'; if (d <= 43) return 'btp'; if (d === 45) return 'automobile';
  if (a.startsWith('4773')) return 'sante'; if (d <= 47) return 'commerce-vente'; if (d <= 53) return 'transport-logistique'; if (d <= 56) return 'hotellerie-restauration';
  if (d <= 60) return 'communication-culture'; if (d <= 63) return 'numerique'; if (d <= 68) return 'banque-assurance-immobilier';
  if (d === 72) return 'industrie'; if (d === 73 || a.startsWith('7410')) return 'communication-culture'; if (d === 75) return 'animalier'; if (d <= 74) return 'administration';
  if (d === 77) return 'commerce-vente'; if (d === 79) return 'hotellerie-restauration'; if (d === 80) return 'securite';
  if (a.startsWith('813')) return 'agriculture-nature'; if (d === 81) return 'proprete'; if (d === 82) return 'administration';
  if (d === 85) return 'education-formation'; if (d === 86 || a.startsWith('8710')) return 'sante'; if (d <= 88) return 'social-personne';
  if (d <= 92) return 'communication-culture'; if (d === 93) return 'sport-animation'; if (d === 94) return 'administration'; if (d === 95) return 'industrie';
  if (a.startsWith('9602')) return 'coiffure-esthetique'; if (a.startsWith('9601')) return 'proprete'; return 'social-personne';
}
const PETITS = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'sur', 'sous', 'd', 'l']);
const casse = s => String(s || '').toLowerCase().replace(/(^|[\s'’\-./(])([a-zà-ÿ0-9]+)/g, (m, av, mot) => av + (av && PETITS.has(mot) ? mot : mot.charAt(0).toUpperCase() + mot.slice(1)));
const nomAffiche = e => casse((e.enseignes.find(s => s && s.length > 2) || String(e.nom).replace(/\s*\(.*\)\s*$/, '')).replace(/\b(SARL|SASU|SAS|SA|EURL|SNC)\b/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 80);

/* ---------- Chercher ---------- */
async function json(url, essais) {
  for (let i = 0; i < (essais || 6); i++) {
    try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) }); if (r.ok) return r.json(); } catch (e) { /* on réessaie */ }
    await attendre(3000);
  }
  throw new Error('page illisible : ' + url);
}
async function officiel() {
  const etabs = new Map();
  for (const dep of ['24', '87']) {
    // La base plafonne à 10 000 réponses par question : une question par tranche d'effectif.
    for (const tr of Object.keys(TRANCHES)) {
      let page = 1, pages = 1;
      do {
        const j = await json('https://recherche-entreprises.api.gouv.fr/search?departement=' + dep + '&tranche_effectif_salarie=' + tr + '&etat_administratif=A&per_page=25&limite_matching_etablissements=100&page=' + page);
        if (page === 1 && j.total_results >= 10000) console.log('ATTENTION : liste coupée à 10 000 pour le', dep, 'tranche', tr);
        pages = j.total_pages;
        for (const ent of j.results || []) {
          for (const e of (ent.matching_etablissements || []).concat(ent.siege ? [ent.siege] : [])) {
            if (String(e.commune || '').slice(0, 2) !== dep || e.etat_administratif !== 'A' || e.date_fermeture || !TRANCHES[e.tranche_effectif_salarie]) continue;
            etabs.set(e.siret, { siret: e.siret, nom: ent.nom_complet, raison: ent.nom_raison_sociale, sigle: ent.sigle || '',
              enseignes: (e.liste_enseignes || []).concat(e.nom_commercial ? [e.nom_commercial] : []),
              commune: e.libelle_commune, insee: e.commune, adresse: e.adresse, cp: e.code_postal,
              effectif: e.tranche_effectif_salarie, ape: e.activite_principale, juridique: ent.nature_juridique, lat: e.latitude, lon: e.longitude });
          }
        }
        page++;
        await attendre(170);
      } while (page <= pages);
    }
  }
  return [...etabs.values()];
}

function sourcesDeLaPersonne() {
  const D = require(path.join(RACINE, 'outils/veilleDepot.js')).creerDepot(RACINE);
  const sas = (D.listerSas('employeurs', false).lignes || []).map(l => l.valeurs);
  const texte = contenu('employeurs') + contenu('lieux') + sas.map(v => Object.values(v).join(' ')).join('\n');
  const emp = L.mtParserEmployeurs(contenu('employeurs')).lignes.map(x => x.valeurs || x).concat(sas).filter(v => v.id);
  const lieux = L.mtParserLieux(contenu('lieux')).lignes.map(x => x.valeurs || x).filter(v => v.id);
  const numeroDe = s => (String(s || '').match(/^\s*(\d+)/) || [])[1];
  const connus = emp.map(v => ({ mots: forts(v.nom.replace(/\(.*?\)/g, ' ')), nature: v.nature,
    et: String(v.etablissements || '').split(' ; ').map(x => { const p = x.split(':'); return { commune: N(p[0]), rue: rue(p[1]), num: numeroDe(p[1]) }; }) }))
    .concat(lieux.map(v => ({ mots: forts(v.nom), nature: 'lieu', et: [{ commune: N(v.commune), rue: rue(v.adresse), num: numeroDe(v.adresse) }] })));
  return { connus, sirets: new Set(texte.match(/\b\d{14}\b/g) || []), numeros: new Set(texte.replace(/(\d)[ .](?=\d)/g, '$1').match(/0[1-9]\d{8}/g) || []) };
}

// Retire ce qui est déjà là (numéro officiel, nom et commune, même adresse, enseigne suivie) et ce qui n'est pas un employeur à proposer.
function manquants(etabs, moi) {
  const enseignes = moi.connus.filter(c => c.nature === 'enseigne' || c.nature === 'interim');
  return etabs.filter(e => {
    e.noms = [e.nom, e.raison, e.sigle].concat(e.enseignes).filter(Boolean).map(x => forts(String(x).replace(/\(.*?\)/g, ' '))).filter(x => x.length);
    const cm = N(e.commune), r = rue(e.adresse), num = (String(e.adresse || '').match(/^\s*(\d+)/) || [])[1];
    if (moi.sirets.has(e.siret)) return false;
    if (moi.connus.some(c => c.et.some(x => x.commune === cm) && e.noms.some(a => memeNom(a, c.mots)))) return false;
    if (num && moi.connus.some(c => c.et.some(x => x.commune === cm && x.num === num && x.rue.some(w => r.includes(w))) && e.noms.some(a => cles(a).some(w => c.mots.includes(w))))) return false;
    if (enseignes.some(c => cles(c.mots).length && e.noms.some(a => c.mots.every(w => a.includes(w))))) return false;
    // Administrations et établissements publics, intérim, holdings, sièges et sociétés immobilières.
    return !/^7[0-9]/.test(e.juridique) && !/^78\.20/.test(e.ape) && !/^(64\.20|68\.|70\.10)/.test(e.ape);
  });
}

const METIERS = [
  [/^0[12]/, 'agric|forest|elevage|pepinier|horticul|viticul'], [/^0[5-9]/, 'carriere'],
  [/^1[01]/, 'boulang|boucher|charcut|alimenta|traiteur|conserv|foie-gras|vin-|biscuit|agro'],
  [/^1[345]/, 'textile|vetement|chaussure|maroquin|confection'], [/^16/, 'scierie|bois|menuis|charpent'],
  [/^1[78]/, 'imprim|papier|carton|emball'], [/^2[0123]/, 'chimi|plastique|caoutchouc|pharmaceut|verre|beton|materiaux|ceramique|porcelaine'],
  [/^2[45]/, 'metallurg|chaudron|usinage|mecanique|serrur|ferron|metal'], [/^(2[6-9]|30|33)/, 'electroni|machine|mecanique|industri|carrosser|aeronaut|maintenance'],
  [/^3[12]/, 'meuble|menuis|prothes|industri'], [/^3[5-9]/, 'energie|dechet|recycl|assainiss|vidange'],
  [/^4[123]/, 'macon|couvert|couvreur|electricien|plomb|chauffag|peintre|menuis|charpent|terrass|travaux|isolation|platri|carrel|batiment|construct|facade'],
  [/^45/, 'garage|concession|automobile|carrosser|pneu|moto|camping-car'], [/^46/, 'grossiste|negoce|materiaux|fourniture|materiel|cooperative'],
  [/^47/, 'supermarche|alimentat|meuble|bricol|jardinerie|pharmacie|electromenager|sport|vetement|magasin'],
  [/^(49|5[0123])/, 'transport|demenag|logistiq|ambulan|autocar|coursier|taxi'], [/^55/, 'hotel|camping|auberge|village-vacances'],
  [/^56/, 'restaurant|brasserie|traiteur|pizz|restauration'], [/^(5[89]|6[0123])/, 'informatique|edition|presse|telecom|audiovisuel|radio'],
  [/^6[456]/, 'banque|assurance|mutuelle|credit'], [/^(69|70)/, 'comptable|avocat|notaire|huissier|juridique|conseil'],
  [/^7[1-5]/, 'architecte|geometre|bureau-d-etude|laboratoire|veterinaire|publicite|communication'], [/^77/, 'location'], [/^79/, 'voyage|tourisme'],
  [/^8[012]/, 'securite|nettoyage|paysag|jardinier|entretien|gardiennage'], [/^85/, 'ecole|formation|auto-ecole'],
  [/^86/, 'clinique|laboratoire|ambulan|hopital|radiolog|centre-de-sante|centre-medical'], [/^8[78]/, 'retraite|ehpad|residence|domicile|creche|association|foyer|handicap'],
  [/^9[0-3]/, 'musee|parc-|loisir|golf|cinema|spectacle|casino'], [/^9[456]/, 'association|blanchisser|pressing|funebre|thermal|coiff|beaut|estheti|barbier']
];
// Les pages bottin.fr des seules communes et métiers utiles. Déjà lues : gardées (bottin.json).
// tout : lire toutes les pages de métiers des communes (pour les fiches sans numéro, où le métier déclaré ne suffit pas à deviner la rubrique).
async function bottin(restes, tout) {
  const d = lireJson('bottin.json', { villes: {}, pages: {} });
  const page = async u => { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) }); if (r.status === 429 || r.status === 503) { await attendre(8000); return null; } return r.ok ? await r.text() : ''; } catch (e) { return null; } };
  const communes = {};
  for (const e of restes) {
    const c = communes[e.insee] || (communes[e.insee] = { nom: e.commune, metiers: new Set() });
    const m = METIERS.find(x => x[0].test(String(e.ape))); if (m) c.metiers.add(m[1]);
  }
  for (const code of Object.keys(communes)) {
    if (d.villes[code] === undefined) {
      const h = await page('https://www.bottin.fr/villes/' + N(communes[code].nom).replace(/ /g, '-') + '-' + code + '.htm');
      if (h === null) continue;
      d.villes[code] = [...new Set([...h.matchAll(/href="(https:\/\/www\.bottin\.fr\/annuaire\/[^"]+\.htm)"/g)].map(m => m[1]))];
      await attendre(250);
    }
  }
  const aFaire = [];
  for (const code of Object.keys(communes)) {
    if (!d.villes[code] || (!tout && !communes[code].metiers.size)) continue;
    const re = new RegExp([...communes[code].metiers].join('|'));
    aFaire.push(...d.villes[code].filter(u => (tout || re.test(u.split('/annuaire/')[1])) && d.pages[u] === undefined));
  }
  console.log('pages bottin.fr à lire :', aFaire.length);
  for (let i = 0; i < aFaire.length; i += 3) {
    await Promise.all(aFaire.slice(i, i + 3).map(async u => {
      const h = await page(u); if (h === null) return;
      const items = [];
      for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        try { for (const x of JSON.parse(m[1]).itemListElement || []) { if (x.item && x.item.telephone) items.push({ nom: x.item.name, tel: x.item.telephone, rue: x.item.address && x.item.address.streetAddress, ville: x.item.address && x.item.address.addressLocality }); } } catch (e) { /* bloc illisible */ }
      }
      d.pages[u] = items;
    }));
    if (i % 90 === 0) ecrireJson('bottin.json', d);
    await attendre(300);
  }
  ecrireJson('bottin.json', d);
  const parCommune = {};
  for (const [u, items] of Object.entries(d.pages)) { const code = (u.match(/-(\d{5})\.htm$/) || [])[1]; if (code) (parCommune[code] = parCommune[code] || []).push(...items); }
  for (const e of restes) {
    const c = (parCommune[e.insee] || []).filter(x => N(x.ville).replace(/ cedex.*/, '') === N(e.commune) && e.noms.some(a => memeNom(a, forts(x.nom))));
    const memeRue = c.filter(x => rue(x.rue).some(w => rue(e.adresse).includes(w)));
    const nums = [...new Set((memeRue.length ? memeRue : c).map(x => telephone(x.tel)).filter(Boolean))];
    const no = t => (String(t || '').match(/^\D{0,3}(\d+)/) || [])[1];
    if (nums.length === 1) { e.sources['bottin.fr'] = nums[0]; e.memeAdresse = memeRue.some(x => !no(x.rue) || !no(e.adresse) || no(x.rue) === no(e.adresse)); }
  }
}

function carte(restes) {
  const osm = lireJson('osm_24_87.json', null);
  if (!osm) { console.log('pas d’extrait OpenStreetMap (osm_24_87.json) : on s’en passe'); return; }
  const communes = lireJson('communes.json', {});
  const points = osm.elements.map(x => {
    const t = x.tags, num = telephone(t.phone || t['contact:phone']); if (!num) return null;
    const url = 'https://www.openstreetmap.org/' + x.type + '/' + x.id;
    return { tel: num, noms: [t.name, t.official_name, t.operator, t.brand, t.alt_name, t.short_name].filter(Boolean).map(forts), site: t.website || t['contact:website'] || '', ville: N(t['addr:city'] || communes[url] || ''), lat: x.lat || (x.center && x.center.lat), lon: x.lon || (x.center && x.center.lon) };
  }).filter(Boolean);
  const distance = (a, b) => (!a.lat || !b.lat) ? 1e9 : Math.hypot((a.lat - b.lat) * 111320, (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180));
  for (const e of restes) {
    const p = { lat: +e.lat, lon: +e.lon };
    const c = points.filter(o => e.noms.some(a => o.noms.some(b => memeNom(a, b))) && (distance(p, o) < 250 || (o.ville === N(e.commune) && e.noms.some(a => o.noms.some(b => cles(a).length && a.join(' ') === b.join(' '))))));
    const nums = [...new Set(c.map(o => o.tel))];
    if (nums.length === 1) { e.sources.OpenStreetMap = nums[0]; e.site = c[0].site; e.pres = c.some(o => distance(p, o) < 250); }
  }
}

async function fichiersOfficiels(restes) {
  const parSiret = {};
  const noter = (nom, siret, t) => { const n = telephone(t); if (n) { const x = parSiret[siret] || (parSiret[siret] = []); x.push([nom, n]); } };
  try {
    let u = 'https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines?size=10000&select=siret,telephone&qs=' + encodeURIComponent('code_postal:24* OR code_postal:87*');
    while (u) { const j = await json(u, 3); j.results.forEach(r => noter('la liste officielle des entreprises RGE (ADEME)', r.siret, r.telephone)); u = j.next; }
  } catch (e) { console.log('liste RGE illisible aujourd’hui :', e.message.slice(0, 80)); }
  try {
    const finess = JSON.parse(fs.readFileSync(path.join(RACINE, 'outils/prospection_structures/finess_extrait.json'), 'utf8'));
    finess.lignes.forEach(r => noter('le fichier officiel FINESS', r.siret, r.telephone));
  } catch (e) { console.log('pas d’extrait FINESS : on s’en passe'); }
  for (const e of restes) { for (const [nom, n] of parSiret[e.siret] || []) { e.sources[nom] = n; } }
}

// Confirmé = le même numéro dans au moins deux sources.
function recouper(e) {
  const par = {};
  for (const [nom, n] of Object.entries(e.sources)) (par[n] = par[n] || []).push(nom);
  const bon = Object.entries(par).find(x => x[1].length >= 2);
  return bon ? { tel: bon[0], source: 'numéro identique sur ' + bon[1].join(' et ') } : null;
}

async function chercher() {
  console.log('répertoire officiel des entreprises…');
  const moi = sourcesDeLaPersonne();
  const restes = manquants(await officiel(), moi);
  restes.forEach(e => { e.sources = {}; e.site = ''; });
  console.log('manquants de 10 salariés et plus :', restes.length);
  await bottin(restes);
  carte(restes);
  await fichiersOfficiels(restes);
  const jour = new Date().toLocaleDateString('fr-FR');
  const confirmes = lireJson('confirmes.json', {});
  const vus = {};
  for (const e of restes) { for (const n of new Set(Object.values(e.sources))) vus[n] = (vus[n] || 0) + 1; }
  for (const e of restes) {
    const r = recouper(e);
    // Un numéro donné à plusieurs établissements, ou déjà sur une fiche, ne se dépose jamais tout seul.
    e.partage = Object.values(e.sources).some(n => vus[n] > 1 || moi.numeros.has(n.replace(/ /g, '')));
    if (r && !e.partage && !confirmes[e.siret]) confirmes[e.siret] = { tel: r.tel, source: r.source + ', relevé le ' + jour };
  }
  ecrireJson('restes.json', restes);
  ecrireJson('confirmes.json', confirmes);
  console.log('confirmés par deux sources :', restes.filter(e => confirmes[e.siret]).length, '; à confirmer à la main :', restes.filter(e => !confirmes[e.siret]).length);
}

/* ---------- Confirmer à la main, déposer ---------- */
function aConfirmer(combien) {
  const confirmes = lireJson('confirmes.json', {});
  const ecartes = lireJson('ecartes.json', {});
  const l = lireJson('restes.json', []).filter(e => !confirmes[e.siret] && !ecartes[e.siret]).sort((a, b) => Number(b.effectif) - Number(a.effectif));
  console.log(l.length, 'à confirmer ; les', Math.min(combien, l.length), 'plus gros :');
  for (const e of l.slice(0, combien)) console.log(e.siret, '|', nomAffiche(e), '|', e.commune, '|', TRANCHES[e.effectif], '|', Object.entries(e.sources).map(x => x[1] + ' (' + x[0] + ')').join(' ; ') || 'aucun numéro', e.partage ? '| numéro partagé' : '');
}

function confirmer(siret, tel, ou, nom) {
  if (!/^\d{14}$/.test(siret) || !telephone(tel) || !ou) throw new Error('usage : confirmer <siret> "05 53 00 00 00" "Google Maps" ["Nom"]');
  const e = lireJson('restes.json', []).find(x => x.siret === siret);
  if (!e) throw new Error('établissement inconnu : relancez « chercher »');
  const autres = Object.entries(e.sources).filter(x => x[1] === telephone(tel)).map(x => x[0]);
  const confirmes = lireJson('confirmes.json', {});
  confirmes[siret] = { tel: telephone(tel), nom: nom || undefined, source: (autres.length ? 'numéro identique sur ' + autres.join(', ') + ' et ' + ou : 'numéro relevé sur ' + ou) + ', relevé le ' + new Date().toLocaleDateString('fr-FR') };
  ecrireJson('confirmes.json', confirmes);
  console.log('noté :', siret, telephone(tel));
}

function ecarter(siret, raison) {
  if (!/^\d{14}$/.test(siret) || !raison) throw new Error('usage : ecarter <siret> "raison"');
  const ecartes = lireJson('ecartes.json', {});
  ecartes[siret] = raison + ' (' + new Date().toLocaleDateString('fr-FR') + ')';
  ecrireJson('ecartes.json', ecartes);
  console.log('mis de côté :', siret);
}

/* ---------- La seconde preuve d'un numéro lu sur Google Maps ---------- */
// Le numéro apparaît-il dans le texte d'une page ? (espaces, points, tirets et +33 acceptés)
function numeroDansTexte(tel, texte) {
  const d = String(tel).replace(/\D/g, '').slice(1);
  if (d.length !== 9) return false;
  return new RegExp('(?:0|\\+33[\\s.\\-()]*(?:0\\)?)?|0033\\s?)' + d.split('').join('[\\s.\\-\\u00a0]{0,2}')).test(String(texte).replace(/&nbsp;/g, ' '));
}
async function numeroSurLeSite(site, tel) {
  if (!/^https?:\/\//.test(site || '')) return '';
  const lire = async u => { try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(12000) }); return r.ok ? { url: r.url, html: await r.text() } : null; } catch (e) { return null; } };
  const accueil = await lire(site); if (!accueil) return '';
  if (numeroDansTexte(tel, accueil.html)) return accueil.url;
  const hote = new URL(accueil.url).host;
  const liens = [...new Set([...accueil.html.matchAll(/href="([^"#]+)"/g)].map(m => { try { return new URL(m[1], accueil.url).href; } catch (e) { return ''; } })
    .filter(u => u && new URL(u).host === hote && /contact|mentions|agence|nous-trouver|implantation/i.test(u)))].slice(0, 4);
  // Les pages habituelles, quand le menu du site est construit par le navigateur.
  for (const p of ['/contact', '/contact/', '/nous-contacter', '/contactez-nous', '/mentions-legales']) { const u = new URL(p, accueil.url).href; if (!liens.includes(u)) liens.push(u); }
  for (const u of liens) { const p = await lire(u); if (p && numeroDansTexte(tel, p.html)) return p.url; }
  return '';
}
// lot : [{ siret, tel, nom, site }] lus un par un sur Google Maps. Seconde preuve : annuaire bottin.fr, fichiers ouverts, ou le site de l'employeur.
async function preuves(lot) {
  const restes = lireJson('restes.json', []), confirmes = lireJson('confirmes.json', {}), ecartes = lireJson('ecartes.json', {});
  const bot = lireJson('bottin.json', { pages: {} }), osm = lireJson('osm_24_87.json', { elements: [] });
  const annuaire = new Set(Object.values(bot.pages).flat().map(x => telephone(x.tel)));
  const carteNums = new Set(osm.elements.map(x => telephone(x.tags.phone || x.tags['contact:phone'])));
  const D = require(path.join(RACINE, 'outils/veilleDepot.js')).creerDepot(RACINE);
  const pris = new Set((contenu('employeurs') + contenu('lieux') + (D.listerSas('employeurs', false).lignes || []).map(l => Object.values(l.valeurs).join(' ')).join(' ')).replace(/(\d)[ .](?=\d)/g, '$1').match(/0[1-9]\d{8}/g) || []);
  const jour = new Date().toLocaleDateString('fr-FR');
  for (const x of lot) {
    const e = restes.find(r => r.siret === x.siret), n = telephone(x.tel);
    if (!e) { console.log('inconnu', x.siret); continue; }
    const noter = r => { ecartes[x.siret] = r + ' (' + jour + ')'; console.log('côté |', x.nom, '|', r); };
    if (!n) { noter('pas de numéro sur Google Maps'); continue; }
    if (pris.has(n.replace(/ /g, '')) || Object.values(confirmes).some(c => c.tel === n)) { noter('numéro déjà sur une autre fiche (' + n + ')'); continue; }
    let preuve = annuaire.has(n) ? 'bottin.fr' : Object.values(e.sources).includes(n) ? Object.entries(e.sources).find(s => s[1] === n)[0] : carteNums.has(n) ? 'OpenStreetMap' : '';
    let page = '';
    if (!preuve) { page = await numeroSurLeSite(x.site, n); if (page) preuve = 'le site de l\u2019employeur (' + page.split(/[?#]/)[0] + ')'; }
    // Google Maps donne un autre numéro : celui du fichier ouvert vaut s'il figure sur le site de l'employeur.
    let retenu = n, vu = '';
    if (!preuve) for (const [s, v] of Object.entries(e.sources)) { const p = await numeroSurLeSite(x.site, v); if (p) { retenu = v; vu = 'numéro identique dans ' + s + ' et sur le site de l\u2019employeur (' + p.split(/[?#]/)[0] + '), relevé le ' + jour; preuve = s; break; } }
    if (!preuve) { noter('numéro vu seulement sur Google Maps (' + n + ')'); continue; }
    confirmes[x.siret] = { tel: retenu, nom: x.nom, source: vu || 'numéro identique sur Google Maps et ' + preuve + ', relevé le ' + jour };
    if (/^https:\/\//.test(x.site || '')) { e.site = x.site; }
    console.log('OK   |', x.nom, '|', retenu, '|', preuve.slice(0, 40));
  }
  ecrireJson('confirmes.json', confirmes); ecrireJson('ecartes.json', ecartes); ecrireJson('restes.json', restes);
}

function ligneDeSas(e, c, commune) {
  const net = s => String(s || '').replace(/[|;]/g, ' ').replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim();
  const nom = net(c.nom || nomAffiche(e));
  const voie = String(e.adresse || '').replace(new RegExp('\\s*' + e.cp + '.*$'), '');
  const adresse = net([casse(voie), e.cp + ' ' + commune].filter(Boolean).join(', ')).replace(/:/g, ' ');
  const source = net('répertoire officiel des entreprises (https://annuaire-entreprises.data.gouv.fr), SIRET ' + e.siret + ', ' + TRANCHES[e.effectif] + ' salariés, ' + c.source);
  const site = /^https:\/\//.test(e.site || '') ? e.site.split(/[?#\s]/)[0] : '';
  return [N(nom + ' ' + commune).replace(/ /g, '-').slice(0, 80), 'local', nom, secteur(e.ape), commune + ':' + adresse + ':' + c.tel, c.tel, site, '', 'non-indique', source, ''].join(' | ');
}

function deposer(ecrire) {
  const D = require(path.join(RACINE, 'outils/veilleDepot.js')).creerDepot(RACINE);
  const communes = {};
  for (const dep of ['24', '87']) for (const l of contenu('communes-' + dep).split(/\r?\n/)) { if (l && l[0] !== '#') { const c = l.split('|').map(x => x.trim()); communes[c[0]] = c[1]; } }
  const confirmes = lireJson('confirmes.json', {});
  // Un établissement déjà écrit quelque part (registre ou sas, y compris dans une fiche regroupée) ne se redépose pas.
  const ecrits = contenu('employeurs') + (D.listerSas('employeurs', false).lignes || []).map(l => String(l.valeurs.source || '')).join(' ');
  const lignes = lireJson('restes.json', []).filter(e => confirmes[e.siret] && communes[e.insee] && !ecrits.includes('SIRET ' + e.siret)).map(e => ligneDeSas(e, confirmes[e.siret], communes[e.insee]));
  const pretes = [], stats = {};
  for (let i = 0; i < lignes.length; i += 90) {
    const paquet = lignes.slice(i, i + 90), r = D.analyserLot('employeurs', paquet.join('\n'));
    if (!r.ok) throw new Error(r.erreur);
    r.lignes.forEach((l, k) => { stats[l.statut] = (stats[l.statut] || 0) + 1; if (l.statut === 'prete') pretes.push(paquet[k]); });
  }
  console.log('confirmés :', lignes.length, stats);
  if (!ecrire) { pretes.slice(0, 40).forEach(l => { const c = l.split(' | '); console.log(c[2], '|', c[4].split(':')[0], '|', c[5]); }); return; }
  if (!pretes.length) return;
  for (let i = 0; i < pretes.length; i += 90) {
    const r = D.publier([{ type: 'sas', fichier: 'employeurs', actions: [{ op: 'importer', lignes: pretes.slice(i, i + 90) }] }]);
    if (!r.ok) throw new Error(r.erreur);
  }
  const prev = require(path.join(RACINE, 'outils/veillePrevalidees.js'));
  const cartes = D.listerSas('employeurs', false).lignes;
  const ids = new Set(pretes.map(l => l.split(' | ')[0]));
  const chemin = path.join(RACINE, prev.CHEMIN.join('/'));
  fs.writeFileSync(chemin, prev.ecrire(fs.readFileSync(chemin, 'utf8'), 'employeurs', cartes.filter(c => ids.has(c.id)).map(c => ({ id: c.id, base: 'numero-recoupe', valeurs: c.valeurs })), cartes.map(c => c.id)));
  console.log('déposées :', pretes.length, '; au sas :', cartes.length, '. Enregistrez outils/sas/prevalidees.txt (git commit).');
}

module.exports = { numeroDansTexte, memeNom, forts, telephone, secteur, recouper, ligneDeSas, manquants, bottin, carte, fichiersOfficiels };

if (require.main === module) {
  const [quoi, ...args] = process.argv.slice(2);
  Promise.resolve().then(() => {
    if (quoi === 'chercher') return chercher();
    if (quoi === 'a-confirmer') return aConfirmer(Number(args[0]) || 40);
    if (quoi === 'confirmer') return confirmer(...args);
    if (quoi === 'ecarter') return ecarter(...args);
    if (quoi === 'preuves') return preuves(JSON.parse(fs.readFileSync(args[0], 'utf8')));
    if (quoi === 'deposer') return deposer(args.includes('--ecrire'));
    console.log('chercher | a-confirmer [n] | confirmer <siret> "<numéro>" "<où>" ["Nom"] | ecarter <siret> "raison" | deposer [--ecrire]');
  }).catch(e => { console.log('arrêt :', e.message); process.exitCode = 1; });
}
