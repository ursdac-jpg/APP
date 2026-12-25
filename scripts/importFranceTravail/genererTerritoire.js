/* Produit data/territoireMetiers.js (bloc « Près de chez vous » de la fiche métier) à partir de ce que recupererTout.js a rapporté.
   Usage : node scripts/importFranceTravail/genererTerritoire.js
   Lit Documents\FRANCETRAVAIL_donnees\tout (hors du dépôt). Aucune clé n'est nécessaire. */
const fs = require('fs');
const path = require('path');
const os = require('os');

// Sous ce nombre de retours à l'emploi (arrondi par France Travail à la dizaine), le pourcentage repose sur trop peu de personnes : il n'est pas gardé.
const RETOURS_MINIMUM = 30;
const TERRITOIRES_RETOUR = ['NAT:FR', 'REG:75', 'DEP:24', 'DEP:87'];
const DEPARTEMENTS = ['DEP:24', 'DEP:87'];
const TERRITOIRES_DIFFICULTE = ['REG:75', 'DEP:24', 'DEP:87'];

// Une ligne par demande : { k: 'DEP:24:G1602', r: { listeValeursParPeriode: [...] } }. Renvoie { 'G1602': { 'DEP:24': [valeurs] } }.
function ranger(lignes) {
  const parCode = {};
  lignes.forEach((o) => {
    const [type, terr, code] = o.k.split(':');
    const valeurs = (o.r && o.r.listeValeursParPeriode) || [];
    if (!valeurs.length) { return; }
    (parCode[code] = parCode[code] || {})[type + ':' + terr] = valeurs;
  });
  return parCode;
}
const valeur = (liste, nomenclature) => (liste || []).filter((v) => v.codeNomenclature === nomenclature)[0] || null;
const tauxFiable = (liste) => {
  const v = valeur(liste, 'SUP1M');
  return v && v.valeurPrincipaleNombre >= RETOURS_MINIMUM && typeof v.valeurSecondaireTaux === 'number' ? Math.round(v.valeurSecondaireTaux) : null;
};
const nombre = (liste, nomenclature) => { const v = valeur(liste, nomenclature); return v && typeof v.valeurPrincipaleNombre === 'number' ? v.valeurPrincipaleNombre : null; };
const note = (liste) => { const n = nombre(liste, 'PERSPECTIVE'); return n >= 1 && n <= 5 ? n : null; };
const quelqueChose = (l) => l.some((x) => (Array.isArray(x) ? quelqueChose(x) : x !== null));

// Renvoie le contenu du fichier. parCode[code] = { r: [France, Nouvelle-Aquitaine, 24, 87] (% de retour à l'emploi), o: [24, 87] (offres en 12 mois),
// e: [[embauches, dont contrats de plus d'un mois] pour 24, puis pour 87] (sur un trimestre), d: [Nouvelle-Aquitaine, 24, 87] (difficulté 1 à 5) }.
function construire(recu, releve) {
  const retour = ranger(recu.retour_metier), offres = ranger(recu.offres_metier), embauches = ranger(recu.embauches_metier), difficulte = ranger(recu.difficulte_metier);
  const periodes = {};
  const noterPeriode = (quoi, serie) => serie.forEach((o) => ((o.r && o.r.listeValeursParPeriode) || []).forEach((v) => {
    const p = periodes[quoi] || (periodes[quoi] = {}); p[v.codePeriode] = (p[v.codePeriode] || 0) + 1;
  }));
  ['retour_metier', 'offres_metier', 'embauches_metier', 'difficulte_metier'].forEach((n) => noterPeriode(n, recu[n]));
  const periode = (n) => Object.keys(periodes[n] || {}).sort((a, b) => periodes[n][b] - periodes[n][a])[0] || '';

  const total = ranger(recu.retour_total);
  const ensemble = TERRITOIRES_RETOUR.map((t) => tauxFiable((total.CUMUL || {})[t]));

  const parCode = {};
  Array.from(new Set([].concat(Object.keys(retour), Object.keys(offres), Object.keys(embauches), Object.keys(difficulte)))).sort().forEach((code) => {
    const garde = {};
    const r = TERRITOIRES_RETOUR.map((t) => tauxFiable((retour[code] || {})[t]));
    if (quelqueChose(r)) { garde.r = r; }
    const o = DEPARTEMENTS.map((t) => nombre((offres[code] || {})[t], 'TOFF-CUMUL12MOIS'));
    if (quelqueChose(o)) { garde.o = o; }
    const e = DEPARTEMENTS.map((t) => [nombre((embauches[code] || {})[t], 'TOUT-TOUTE'), nombre((embauches[code] || {})[t], 'TOUT-SUP1M')]);
    if (quelqueChose(e)) { garde.e = e; }
    const d = TERRITOIRES_DIFFICULTE.map((t) => note((difficulte[code] || {})[t]));
    if (quelqueChose(d)) { garde.d = d; }
    if (Object.keys(garde).length) { parCode[code] = garde; }
  });
  return { releve, retour: periode('retour_metier'), offres: periode('offres_metier'), embauches: periode('embauches_metier'), difficulte: periode('difficulte_metier'), ensemble, parCode };
}

if (require.main === module) {
  const dossier = path.join(os.homedir(), 'Documents', 'FRANCETRAVAIL_donnees', 'tout');
  const lire = (n) => fs.readFileSync(path.join(dossier, n + '.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const recu = {};
  ['retour_metier', 'retour_total', 'offres_metier', 'embauches_metier', 'difficulte_metier'].forEach((n) => { recu[n] = lire(n); });
  // La date du relevé est celle des fichiers reçus, pas celle du jour où le générateur est relancé.
  const d = fs.statSync(path.join(dossier, 'retour_metier.jsonl')).mtime;
  const releve = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const D = construire(recu, releve);
  const lignes = ['/* ============================================================',
    '   data/territoireMetiers.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.',
    '   Chiffres de France Travail (licence ouverte) par métier : Dordogne (24), Haute-Vienne (87), Nouvelle-Aquitaine et France.',
    '   parCode[code ROME] : r = % de retour à l’emploi d’au moins un mois dans les 6 mois [France, Nouvelle-Aquitaine, 24, 87] (null si trop peu de personnes) ;',
    '   o = offres en 12 mois [24, 87] ; e = [embauches du trimestre, dont plus d’un mois] pour 24 puis 87 ; d = difficulté à recruter de 1 à 5 [NA, 24, 87].',
    '   Produit par : node scripts/importFranceTravail/genererTerritoire.js (après recupererTout.js). Chargé à la demande.',
    '   ============================================================ */',
    'var TERRITOIRE_METIERS = ' + JSON.stringify(D) + ';', '',
    "if (typeof module !== 'undefined' && module.exports) { module.exports = { TERRITOIRE_METIERS: TERRITOIRE_METIERS }; }", ''];
  fs.writeFileSync(path.join(__dirname, '..', '..', 'data', 'territoireMetiers.js'), lignes.join('\n'), 'utf8');
  console.log(Object.keys(D.parCode).length + ' métiers, relevé du ' + releve + '. Périodes : ' + JSON.stringify([D.retour, D.offres, D.embauches, D.difficulte]) + ', ensemble ' + JSON.stringify(D.ensemble));
}

module.exports = { construire, RETOURS_MINIMUM };
