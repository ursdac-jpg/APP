'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../data/metiers.js');

const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const bac = { baseMetiers: M.baseMetiers, offresDuMetier: M.offresDuMetier, metierParNom: M.metierParNom, cmvEnregistrerAction: () => {}, cmvEnregistrerVue: () => {}, window: {}, console };
vm.createContext(bac);
vm.runInContext(lire('data/comprendreMetiersTextes.js'), bac);
vm.runInContext(lire('modules/comprendre-les-metiers/parMetier.js'), bac);
const chercher = (t) => vm.runInContext('cmpRechercher(' + JSON.stringify(t) + ')', bac);

test('recherche par le nom : « cantinière » mène à la restauration collective', () => {
  assert.equal(chercher('cantinière')[0].fiche.rome, 'G1607');
});

test('recherche par le nom : à raison égale, le métier qui recrute le plus passe devant', () => {
  const l = chercher('vendeur').filter((x) => x.rang === 1);
  assert.ok(l.length > 3);
  l.slice(1).forEach((x, i) => assert.ok(M.offresDuMetier(l[i].fiche) >= M.offresDuMetier(x.fiche), x.fiche.nom));
});
