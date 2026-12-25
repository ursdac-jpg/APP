'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const M = require('../data/metiers.js');
const { OFFRES_METIERS } = require('../data/offresMetiers.js');

test('data/offresMetiers.js correspond aux chiffres de data/chiffresMetiers.js (sinon relancer genererOffres.js)', () => {
  const contexte = {};
  vm.createContext(contexte);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'chiffresMetiers.js'), 'utf8'), contexte);
  const attendu = {};
  Object.entries(contexte.CHIFFRES_METIERS.parCode).forEach(([code, x]) => { if (x.o && x.o[0] > 0) { attendu[code] = x.o[0]; } });
  assert.deepEqual(OFFRES_METIERS, Object.fromEntries(Object.keys(attendu).sort().map((c) => [c, attendu[c]])));
});

test('à pourcentage égal, le métier qui a le plus d’offres passe devant ; les pourcentages ne changent pas', () => {
  const rare = { nom: 'Accastilleur', rome: 'I1634', score: 55, scoreExact: 55.4 };
  const courant = { nom: 'Assistant administratif', rome: 'M1607', score: 55, scoreExact: 54.6 };
  const mieux = { nom: 'Tonnelier', rome: 'H2210', score: 56, scoreExact: 56 };
  assert.deepEqual([rare, courant, mieux].sort(M.comparerMetiersParScore).map((m) => m.nom), ['Tonnelier', 'Assistant administratif', 'Accastilleur']);
  assert.equal(M.offresDuMetier({ rome: 'Z9999' }), 0);
});
