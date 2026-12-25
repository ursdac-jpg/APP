/* Produit data/contextesRome.js : pour chaque code ROME, les libellés PRÉCIS du quotidien (horaires, conditions, lieux, personnes), « poste de cadre » et « métier d'avenir »
   (bloc « Au quotidien » de la fiche métier, docs/CHANTIER_METIERS_QUOTIDIEN_ET_PROPOSITIONS_2026-12-24.md).
   Les phrases simplifiées restent dans data/conditionsRome.js et « métier réglementé » dans les fiches (champ « r ») : rien n'est recopié ici.
   N'écrit QUE ce fichier. Usage : node scripts/importRome/genererContextesRome.js <dossier CSV ROME> */
const fs = require('fs');
const path = require('path');
const { chargerRome, lireCsv } = require('./lireRome.js');
const T = require('./tablesRome.js');

const dossierCsv = process.argv[2];
if (!dossierCsv) { console.error('Indiquez le dossier du paquet CSV du ROME.'); process.exit(1); }
const rome = chargerRome(dossierCsv);

// Conditions qui disent surtout OÙ se passe le travail : elles se rangent avec les lieux.
const CONDITIONS_DE_LIEU = ['En studio', 'Déplacements professionnels', 'En extérieur', 'Sur chantier', 'En atelier'];
const STRUCTURE_SANS_INFORMATION = 'Entreprises et milieux professionnels';
// Libellés du ROME mis en français correct (accents sur les majuscules, apostrophe typographique, jamais de tiret long).
const propre = (l) => String(l).replace(/'/g, '’').replace(/^Etablissement/, 'Établissement').replace(/^Etudiants/, 'Étudiants').replace(/\bEconomie\b/g, 'Économie')
  .replace(/\bilot\b/, 'îlot').replace(/\s+\.\.\./g, '...').replace(/\s*[\u2013\u2014]\s*/g, ', ');

const libelles = [], rang = {}, conditions = {}, parCode = {};
function indice(brut) {
  const l = propre(brut);
  if (rang[l] === undefined) {
    rang[l] = libelles.length; libelles.push(l);
    // La condition simplifiée (data/conditionsRome.js) à laquelle ce libellé appartient, pour reprendre plus tard les choix de la personne.
    const regle = T.CONDITIONS_REGLES.filter((r) => r[0].indexOf('s_') !== 0 && r[1].test(brut))[0];
    if (regle) { conditions[rang[l]] = regle[0]; }
  }
  return rang[l];
}

Object.keys(rome.codes).sort().forEach((code) => {
  const f = rome.codes[code];
  const tries = f.contextes.slice().sort((a, b) => propre(a.libelle).localeCompare(propre(b.libelle), 'fr'));
  const de = (type) => tries.filter((c) => c.type === type).map((c) => c.libelle);
  const conditionsTravail = de('Conditions de travail et risques professionnels');
  const e = {};
  const poser = (cle, liste) => { if (liste.length) { e[cle] = liste.map(indice); } };
  poser('h', de('Horaires et durée du travail'));
  poser('c', conditionsTravail.filter((l) => CONDITIONS_DE_LIEU.indexOf(l) === -1));
  poser('l', de('Types de structures').filter((l) => l !== STRUCTURE_SANS_INFORMATION).concat(conditionsTravail.filter((l) => CONDITIONS_DE_LIEU.indexOf(l) !== -1)));
  poser('p', de('Publics spécifiques'));
  if (f.cadre) { e.cadre = 1; }
  // Métier d'avenir : v = métier vert, s = stratégique pour la transition écologique, d = population (démographie), n = numérique.
  const t = f.transitions, avenir = [];
  if (t.eco === 'Emploi Vert') { avenir.push('v'); }
  if (/^Emploi stratégique/.test(t.eco)) { avenir.push('s'); }
  if (t.demo === 'O') { avenir.push('d'); }
  if (t.num === 'O') { avenir.push('n'); }
  if (avenir.length) { e.a = avenir.join(''); }
  if (Object.keys(e).length) { parCode[code] = e; }
});

// Les envies sous lesquelles France Travail range le métier (« J'ai envie de... ») : la principale d'abord.
const envies = [], rangEnvie = {};
lireCsv(dossierCsv, 'unix_arborescence_centre_interet_v462_utf8.csv')
  .sort((a, b) => (a.principal === 'oui' ? 0 : 1) - (b.principal === 'oui' ? 0 : 1) || Number(a.code_centre_interet) - Number(b.code_centre_interet))
  .forEach((r) => {
    const l = propre(r.libelle_centre_interet);
    if (rangEnvie[l] === undefined) { rangEnvie[l] = envies.length; envies.push(l); }
    const e = parCode[r.code_rome] = parCode[r.code_rome] || {};
    e.e = e.e || [];
    if (e.e.indexOf(rangEnvie[l]) === -1) { e.e.push(rangEnvie[l]); }
  });

const entete = '/* ============================================================\n' +
  '   data/contextesRome.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.\n' +
  '   Le quotidien de chaque métier (ROME, France Travail) : h = horaires, c = conditions, l = lieux, p = personnes (indices dans « libelles »),\n' +
  '   cadre = poste de cadre, a = métier d’avenir (v vert, s stratégique pour la transition écologique, d démographie, n numérique), e = envies (indices dans « envies »).\n' +
  '   « conditions » : indice du libellé -> condition simplifiée de data/conditionsRome.js. Chargé à la demande.\n' +
  '   Produit par : node scripts/importRome/genererContextesRome.js <dossier CSV ROME>\n' +
  '   ============================================================ */\n';
const sortie = path.join(__dirname, '..', '..', 'data', 'contextesRome.js');
fs.writeFileSync(sortie, entete + 'var CONTEXTES_ROME = ' + JSON.stringify({ libelles, conditions, envies, parCode }) + ';\n\n' +
  'if (typeof module !== "undefined" && module.exports) { module.exports = { CONTEXTES_ROME: CONTEXTES_ROME }; }\n');
console.log('Quotidien des métiers : ' + Object.keys(parCode).length + ' codes sur ' + Object.keys(rome.codes).length + ', ' + libelles.length + ' libellés, ' + Math.round(fs.statSync(sortie).size / 1024) + ' Ko');
