'use strict';
/* ============================================================
   scripts/importRome/genererTaches.js
   Produit data/tachesMetiers.js : pour chaque tâche officielle citée dans data/motsTaches.js, les métiers (code ROME) dont elle fait partie
   des huit premières tâches, avec son rang (0 = la plus importante). Tiré de data/competencesRome.js : aucun paquet CSV, aucun réseau.
     node scripts/importRome/genererTaches.js
   À relancer après toute modification de data/motsTaches.js (tests/tachesMetiers.test.js le vérifie).
   ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.join(__dirname, '..', '..');
const RANG_MAX = 8;

function calculer() {
  const contexte = {};
  vm.createContext(contexte);
  vm.runInContext(fs.readFileSync(path.join(RACINE, 'data', 'competencesRome.js'), 'utf8'), contexte);
  const C = contexte.COMPETENCES_ROME;
  const { MOTS_TACHES, MOTS_TACHES_RESERVES } = require(path.join(RACINE, 'data', 'motsTaches.js'));
  const taches = [...new Set(Object.keys(MOTS_TACHES).concat((MOTS_TACHES_RESERVES || []).map((r) => r.tache)))];
  const numeros = taches.map((t) => {
    const i = C.phrases.indexOf(t);
    if (i === -1) { throw new Error('Tâche inconnue dans data/competencesRome.js : ' + t); }
    return i;
  });
  const parCode = {};
  Object.keys(C.parCode).sort().forEach((code) => {
    const liste = [];
    C.parCode[code].slice(0, RANG_MAX).forEach((p, rang) => { const k = numeros.indexOf(p); if (k !== -1) { liste.push([k, rang]); } });
    if (liste.length) { parCode[code] = liste; }
  });
  return { taches, parCode };
}

if (require.main === module) {
  const d = calculer();
  const texte = '/* ============================================================\n' +
    '   data/tachesMetiers.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.\n' +
    '   Tâches officielles principales de chaque métier (France Travail), pour les seules tâches reliées à des mots de CV (data/motsTaches.js).\n' +
    '   parCode[code ROME] : [numéro dans « taches », rang (0 = la plus importante)]. Produit par : node scripts/importRome/genererTaches.js\n' +
    '   ============================================================ */\n' +
    'var TACHES_METIERS = ' + JSON.stringify(d) + ';\n' +
    'if (typeof module !== \'undefined\' && module.exports) { module.exports = { TACHES_METIERS: TACHES_METIERS }; }\n';
  fs.writeFileSync(path.join(RACINE, 'data', 'tachesMetiers.js'), texte);
  console.log('data/tachesMetiers.js : ' + d.taches.length + ' tâches, ' + Object.keys(d.parCode).length + ' métiers.');
}
module.exports = { calculer };
