'use strict';
/* ============================================================
   scripts/importFranceTravail/genererOffres.js
   Produit data/offresMetiers.js : le nombre d'offres d'emploi du trimestre par métier (code ROME), France entière, tiré de data/chiffresMetiers.js.
   Sert seulement à départager les métiers proposés au même pourcentage : les métiers courants passent devant (consigne 1089).
   Aucun accès au réseau. À relancer après genererChiffres.js (tests/offresMetiers.test.js le vérifie).
     node scripts/importFranceTravail/genererOffres.js
   ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RACINE = path.join(__dirname, '..', '..');
const contexte = {};
vm.createContext(contexte);
vm.runInContext(fs.readFileSync(path.join(RACINE, 'data', 'chiffresMetiers.js'), 'utf8'), contexte);
const parCode = contexte.CHIFFRES_METIERS.parCode;
const offres = {};
Object.keys(parCode).sort().forEach((code) => { const o = parCode[code].o; if (o && o[0] > 0) { offres[code] = o[0]; } });

const texte = '/* ============================================================\n' +
  '   data/offresMetiers.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.\n' +
  '   Nombre d’offres d’emploi du trimestre par métier (code ROME), France entière (France Travail, licence ouverte).\n' +
  '   Sert seulement à départager les métiers proposés au même pourcentage. Produit par : node scripts/importFranceTravail/genererOffres.js\n' +
  '   ============================================================ */\n' +
  'var OFFRES_METIERS = ' + JSON.stringify(offres) + ';\n' +
  'if (typeof module !== \'undefined\' && module.exports) { module.exports = { OFFRES_METIERS: OFFRES_METIERS }; }\n';
fs.writeFileSync(path.join(RACINE, 'data', 'offresMetiers.js'), texte);
console.log('data/offresMetiers.js : ' + Object.keys(offres).length + ' métiers.');
