const test = require('node:test');
const assert = require('node:assert');
const m = require('../modules/mon-territoire/logique.js');

test('La Bonne Boîte : chaque secteur a ses métiers, avec un code ROME valide', () => {
  assert.deepStrictEqual(Object.keys(m.MT_METIERS_BONNE_BOITE).sort(), Object.keys(m.MT_SECTEURS_AFFICHAGE).sort());
  Object.values(m.MT_METIERS_BONNE_BOITE).forEach((liste) => {
    assert.ok(liste.length >= 1 && liste.length <= 3);
    liste.forEach(([libelle, rome]) => { assert.ok(libelle); assert.match(rome, /^[A-N]\d{4}$/); });
  });
});

test('La Bonne Boîte : adresse réglée sur le métier et la commune, rien si un renseignement manque', () => {
  assert.strictEqual(m.mtUrlBonneBoite('https://labonneboite.francetravail.fr/', 'F1703', '24037'),
    'https://labonneboite.francetravail.fr/public/recherche?rome=F1703&citycode=24037');
  assert.strictEqual(m.mtUrlBonneBoite('', 'F1703', '24037'), '');
  assert.strictEqual(m.mtUrlBonneBoite('https://x.fr/', 'F1703', ''), '');
});
