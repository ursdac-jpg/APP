const test = require('node:test');
const assert = require('node:assert');
const L = require('../modules/un-cv-plusieurs-metiers/logiqueMetiers.js');

test('genre inconnu : les deux formes, sans répéter le mot commun', () => {
  const nom = (masculin, feminin) => L.ucpmNomMetier({ masculin, feminin }, '');
  assert.strictEqual(nom('Secrétaire médical', 'Secrétaire médicale'), 'Secrétaire médical / médicale');
  assert.strictEqual(nom('Vendeur', 'Vendeuse'), 'Vendeur / Vendeuse');
  assert.strictEqual(nom('Électricien d’entretien', 'Électricienne d’entretien'), 'Électricien / Électricienne d’entretien');
});
