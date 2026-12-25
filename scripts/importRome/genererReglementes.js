/* Écrit data/metiersReglementes.js : les codes dont la fiche officielle (champ « r » de data/rome/fiche_*.js) dit « métier réglementé ».
   Les cartes des métiers proposés le signalent sans charger les quatorze fichiers de fiches. Relançable sans effet. Usage : node scripts/importRome/genererReglementes.js */
const fs = require('fs');
const path = require('path');
const RACINE = path.join(__dirname, '..', '..');
global.window = global.window || {};
fs.readdirSync(path.join(RACINE, 'data', 'rome')).filter((f) => /^fiche_[A-N]\.js$/.test(f)).sort().forEach((f) => require(path.join(RACINE, 'data', 'rome', f)));
const codes = Object.keys(global.window.FICHES_ROME).filter((c) => global.window.FICHES_ROME[c].r).sort();
const parCode = {};
codes.forEach((c) => { parCode[c] = 1; });
fs.writeFileSync(path.join(RACINE, 'data', 'metiersReglementes.js'),
  '/* data/metiersReglementes.js : FICHIER GÉNÉRÉ par scripts/importRome/genererReglementes.js, ne pas modifier à la main. */\n' +
  'var METIERS_REGLEMENTES = ' + JSON.stringify(parCode) + ';\n' +
  "if (typeof module !== 'undefined' && module.exports) { module.exports = { METIERS_REGLEMENTES: METIERS_REGLEMENTES }; }\n", 'utf8');
console.log(codes.length + ' métiers réglementés');
