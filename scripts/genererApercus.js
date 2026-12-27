// Produit data/apercusRome.js : pour chaque code du ROME, les métiers proches officiels (France Travail) et la première phrase
// de présentation, tirés des fiches complètes data/rome/fiche_*.js, elles-mêmes générées par scripts/importRome/genererMetiersRome.js.
// Fichier allégé pour « Explorer les métiers » : à relancer après une nouvelle génération des fiches (un test le vérifie).
'use strict';
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');

function lireApercus() {
  global.window = global.window || {};
  fs.readdirSync(path.join(racine, 'data', 'rome')).filter((f) => /^fiche_[A-Z]\.js$/.test(f)).sort().forEach((f) => require(path.join(racine, 'data', 'rome', f)));
  const mobilites = {}, phrases = {};
  Object.keys(global.window.FICHES_ROME).sort().forEach((code) => {
    const f = global.window.FICHES_ROME[code];
    if ((f.p || []).length) { mobilites[code] = f.p.join(' '); }
    const d = String(f.d || '').trim().split(/\n|(?<=\.)\s+(?=\p{Lu})/u)[0];
    if (d) { phrases[code] = d; }
  });
  return { MOBILITES_ROME: mobilites, PHRASES_ROME: phrases };
}

if (require.main === module) {
  const a = lireApercus();
  const bloc = (nom) => 'var ' + nom + ' = {\n' + Object.keys(a[nom]).map((c) => '  ' + c + ': ' + JSON.stringify(a[nom][c])).join(',\n') + '\n};\n';
  fs.writeFileSync(path.join(racine, 'data', 'apercusRome.js'),
    '/* ============================================================\n' +
    '   data/apercusRome.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.\n' +
    '   Par code du ROME : métiers proches officiels et première phrase de présentation (France Travail). Chargé à la demande.\n' +
    '   Produit par : node scripts/genererApercus.js\n' +
    '   ============================================================ */\n' +
    bloc('MOBILITES_ROME') + bloc('PHRASES_ROME') +
    'if (typeof module !== \'undefined\') { module.exports = { MOBILITES_ROME: MOBILITES_ROME, PHRASES_ROME: PHRASES_ROME }; }\n', 'utf8');
  console.log(Object.keys(a.PHRASES_ROME).length + ' phrases, ' + Object.keys(a.MOBILITES_ROME).length + ' mobilités.');
}
module.exports = { lireApercus };
