const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('« Modèle, couleur, formes » : une seule phrase, appelée par les neuf pages de présentation où l’on fait un CV (Denis, 10/12/2026)', () => {
  const metiers = lire('data/metiers.js');
  assert.strictEqual(metiers.split('function _introBlocChoixCV()').length, 2, 'la phrase n’existe qu’à un endroit');
  const appels = (f) => lire(f).split('_introBlocChoixCV() +').length - 1;
  assert.strictEqual(appels('data/metiers.js'), 6);
  ['modules/cv-mon-assistant/index.js', 'modules/cv-sans-assistant/index.js', 'modules/un-cv-plusieurs-metiers/index.js']
    .forEach((f) => assert.strictEqual(appels(f), 1, f));
});
