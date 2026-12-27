'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../modules/groupes-metiers/changerMetier.js');

test('consigne 1116 : sans réponse rien ne change, et l’objectif « Changer de métier » vaut réponse', () => {
  assert.equal(C.chmVoie({}), null);
  assert.equal(C.chmActif({}), false);
  assert.equal(C.chmPropose({}), false);
  assert.equal(C.chmPropose({ experiences: [{}] }), true);
  assert.equal(C.chmVoie({ objectif: 'reconversion' }), 'changer');
  assert.equal(C.chmActif({ objectif: 'reconversion' }), false);
  assert.equal(C.chmVoie({ objectif: 'reconversion', changerMetier: { voie: 'rester' } }), 'rester');
});

test('consigne 1116 : trois questions, un maximum par question, puis la liste suit les envies', () => {
  const d = { experiences: [{}] };
  C.chmGeste(d, 'chm-voie', 'changer');
  assert.equal(C.chmEnQuestions(d), true);
  ['a', 'b', 'c', 'd', 'e'].forEach((id) => C.chmGeste(d, 'chm-choix', 'actions:' + id));
  assert.match(C.chmGeste(d, 'chm-choix', 'actions:f'), /5 choix sont déjà faits/);
  assert.equal(C.chmEtat(d).actions.length, 5);
  C.chmGeste(d, 'chm-pas', '1'); C.chmGeste(d, 'chm-pas', '1'); C.chmGeste(d, 'chm-pas', '1');
  assert.equal(C.chmActif(d), true);
  assert.deepEqual(C.chmProfil(d, { actions: ['passé'], savoirFaire: ['x'] }), { actions: ['a', 'b', 'c', 'd', 'e'], activites: [], environnement: [], savoirFaire: ['x'] });
  C.chmGeste(d, 'chm-voie', 'rester');
  assert.equal(C.chmActif(d), false);
  C.chmGeste(d, 'chm-voie', 'changer');
  assert.equal(C.chmActif(d), true, 'les envies sont gardées');
});

test('consigne 1116 : « Retour » à la première question annule la réponse', () => {
  const d = {};
  C.chmGeste(d, 'chm-voie', 'changer');
  C.chmGeste(d, 'chm-pas', '-1');
  assert.equal(C.chmVoie(d), null);
});

test('consigne 1138 : quand le passé n’aide pas, la carte propose d’ajouter des métiers, sans remplacer la liste', () => {
  assert.equal(C.chmCas({ experiences: 0, restants: 9 }), 'sans');
  assert.equal(C.chmCas({ experiences: 1, restants: 4 }), 'peu');
  assert.equal(C.chmCas({ experiences: 3, restants: 9, secteurs: ['a', 'b', 'c'] }), 'differents');
  assert.equal(C.chmCas({ experiences: 2, restants: 9, secteurs: ['a', 'a'] }), null);
  assert.equal(C.chmCas({ experiences: 0, restants: 0, cible: 'Cariste' }), null);
  const d = { experiences: [] };
  C.chmGeste(d, 'chm-completer');
  assert.equal(C.chmEnQuestions(d), true);
  ['a', 'b', 'c'].forEach((id) => C.chmGeste(d, 'chm-choix', 'actions:' + id));
  C.chmGeste(d, 'chm-pas', '1'); C.chmGeste(d, 'chm-pas', '1'); C.chmGeste(d, 'chm-pas', '1');
  assert.equal(C.chmComplete(d), true);
  assert.equal(C.chmActif(d), false, 'la liste d’avant reste');
  C.chmGeste(d, 'chm-retour');
  assert.equal(C.chmComplete(d), false);
  assert.equal(C.chmVoie(d), null);
});

test('consigne 1148 : « Qu’aimeriez-vous continuer ? » se garde, et ne vaut que là où la question se voit', () => {
  const d = { experiences: [{}, {}, {}] };
  C.chmGeste(d, 'chm-continuer', 'Cariste');
  C.chmGeste(d, 'chm-continuer', 'Maçon');
  assert.deepEqual(C.chmEtat(d).continuer, ['Cariste', 'Maçon']);
  assert.equal(C.chmVoie(d), null, 'la question ne choisit pas de voie');
  assert.deepEqual(C.chmContinuer(d, 'differents', ['Cariste', 'Serveur']), ['Cariste'], 'un métier qui n’est plus proposé ne compte pas');
  assert.deepEqual(C.chmContinuer(d, null, ['Cariste']), []);
  assert.deepEqual(C.chmContinuer(d, 'peu', ['Cariste']), []);
  C.chmGeste(d, 'chm-voie', 'rester');
  assert.deepEqual(C.chmContinuer(d, 'differents', ['Cariste']), ['Cariste']);
  C.chmGeste(d, 'chm-voie', 'changer');
  assert.deepEqual(C.chmContinuer(d, 'differents', ['Cariste']), [], 'changer de métier : ce choix ne vaut plus');
  C.chmGeste(d, 'chm-voie', 'rester');
  C.chmGeste(d, 'chm-continuer', 'Cariste');
  assert.deepEqual(C.chmEtat(d).continuer, ['Maçon']);
});
