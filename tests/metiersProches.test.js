const test = require('node:test');
const assert = require('node:assert');
global.window = global.window || {};
require('../data/rome/fiche_F.js');
const M = require('../data/metiers.js');

const codes = (c) => (global.window.FICHES_ROME[c] || {}).p;
const fiche = (nom) => M.metierParNom(nom);

test('consigne 1120 : les métiers proches officiels suivent le métier exercé, sans monter en diplôme', () => {
  const macon = fiche('Maçon');
  const l = M.metiersProchesOfficiels([macon], codes, 5, null);
  assert.strictEqual(l.length, 5);
  assert.ok(l.some((x) => x.nom === 'Carreleur'));
  assert.ok(l.every((x) => x.depuis === 'Maçon'));
  assert.ok(l.every((x) => (M.niveauAccesMetier(fiche(x.nom)) || 0) <= M.niveauAccesMetier(macon)));
});

test('consigne 1120 : ce qui est écarté est remplacé, et sans liste officielle rien n’est inventé', () => {
  const macon = fiche('Maçon');
  const l = M.metiersProchesOfficiels([macon], codes, 5, null, (nom) => nom !== 'Carreleur');
  assert.ok(l.length > 0 && !l.some((x) => x.nom === 'Carreleur'));
  assert.deepStrictEqual(M.metiersProchesOfficiels([macon], () => undefined, 5, null), []);
  assert.deepStrictEqual(M.metiersProchesOfficiels([], codes, 5, null), []);
});

test('consigne 1120 : au moins deux points communs, et le même secteur d’abord', () => {
  require('../data/rome/fiche_J.js');
  const aide = M.metiersProchesOfficiels([fiche('Aide-soignant')], codes, 10, null).map((x) => x.nom);
  assert.ok(aide.length > 0 && !aide.includes('Assistant de service juridique'));
  assert.strictEqual(fiche(aide[0]).secteur, fiche('Aide-soignant').secteur);
});
