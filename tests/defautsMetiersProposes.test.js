'use strict';
// Six défauts constatés le 29/12/2026 en jouant des profils inventés (docs/ERREURS_ET_BUGS.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../data/metiers.js');
const S = require('../modules/comprendre-les-metiers/syntheseLogique.js');

test('« Garde d’enfants » seul compte comme un métier exercé', () => {
  assert.deepEqual(M.fichesExercees([{ poste: 'Garde d\'enfants' }]).map((f) => f.nom), ['Garde d\'enfants à domicile']);
});

test('« ASH en EHPAD » et « AVS » sont reconnus', () => {
  assert.deepEqual(M.fichesExercees([{ poste: 'ASH en EHPAD' }]).map((f) => f.nom), ['Agent de service hospitalier (ASH)']);
  const avs = M.experienceDepuisPostes([{ poste: 'AVS' }]).domaines;
  assert.ok(avs.includes('K13') && avs.includes('K21'), 'les deux sens du sigle, sans en choisir un');
});

test('un métier d’abord avec des animaux n’est pas proposé à qui n’en a jamais montré', () => {
  const metier = (nom) => M.baseMetiers.find((m) => m.nom === nom);
  assert.equal(M.animauxJamaisMontres(metier('Négociant en bétail'), { activites: ['clients', 'aliments'] }), true);
  assert.equal(M.animauxJamaisMontres(metier('Négociant en bétail'), { activites: ['elevage_ferme'] }), false);
  assert.equal(M.animauxJamaisMontres(metier('Boucher'), { activites: ['aliments'] }), false);
});

test('la synthèse compare les choix aux deux descriptions de la fiche', () => {
  const absents = S.synChoixNonRetrouves({ actions: ['accueillir', 'informer'], activites: [], environnement: [] }, M.baseMetiers.find((m) => m.nom === 'Agent d\'accueil'));
  assert.deepEqual(absents, []);
});
