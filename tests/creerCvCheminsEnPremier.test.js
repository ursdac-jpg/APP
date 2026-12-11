// « Créer un nouveau CV » (consigne 723, point 7, décision de Denis du 06/12/2026) : les trois chemins montent sous le film, les explications se lisent à la demande dans des fiches repliées.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'data', 'metiers.js'), 'utf8');

test('Créer un nouveau CV : explications en fiches repliées, chemins en tête, bouton de chemin sous la phrase', () => {
  assert.ok(src.indexOf('function _introBlocFiche(') !== -1, 'bloc fiche dépliable commun');
  const bas = src.slice(src.indexOf('function _creerCvPresentationModuleBas()'), src.indexOf('// Les blocs d\'explication d\'un parcours classique'));
  ['À quoi ça sert', 'Ce qui va se passer', 'Ce que cette partie ne fait pas'].forEach((t) => assert.ok(bas.indexOf('_introBlocFiche(\'' ) !== -1 && bas.indexOf(t) !== -1, t));
  assert.ok(bas.indexOf('_creerCvBlocEnsuite(true)') !== -1 && bas.indexOf('_creerCvBlocReperes(true)') !== -1);
  const haut = src.slice(src.indexOf('function _creerCvPresentationModuleHaut()'), src.indexOf('// Les explications du module, repliées'));
  assert.ok(haut.indexOf('Rien n’est jamais envoyé sans votre accord') !== -1 && haut.indexOf('_introBlocSection') === -1, 'seule la phrase qui rassure reste en haut');
  assert.ok(src.indexOf('listeEnFiche: true') !== -1 && src.indexOf('o.listeEnFiche') !== -1);
  // Les deux autres pages qui utilisent la carte de chemin gardent leur disposition d'origine.
  assert.strictEqual((src.match(/listeEnFiche: true/g) || []).length, 1);
});
