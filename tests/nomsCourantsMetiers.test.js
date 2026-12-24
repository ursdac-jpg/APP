const test = require('node:test');
const assert = require('node:assert/strict');
const { NOMS_COURANTS_METIERS } = require('../data/comprendreMetiersTextes.js');
const m = require('../data/metiers.js');

test('les mots de tous les jours mènent à des fiches qui existent', () => {
  const noms = new Set(m.baseMetiers.map((f) => f.nom));
  NOMS_COURANTS_METIERS.forEach((n) => n.fiches.forEach((f) => assert.ok(noms.has(f), n.nom + ' : ' + f)));
});
