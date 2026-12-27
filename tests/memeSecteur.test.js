'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../modules/groupes-metiers/memeSecteur.js');

test('consigne 1151 : le groupe ne se montre que s’il reste peu de métiers et que la personne ne veut plus porter', () => {
  assert.equal(M.msConcerne({ cas: 'peu', refus: ['charges'], envies: false }), true);
  assert.equal(M.msConcerne({ cas: 'peu', refus: ['weekend', 'charges'] }), true);
  assert.equal(M.msConcerne({ cas: 'peu', refus: ['weekend'] }), false);
  assert.equal(M.msConcerne({ cas: null, refus: ['charges'] }), false);
  assert.equal(M.msConcerne({ cas: 'differents', refus: ['charges'] }), false);
  assert.equal(M.msConcerne({ cas: 'peu', refus: ['charges'], envies: true }), false);
});

test('consigne 1151 : d’abord la préparation et le suivi, puis les plus proches ; le reste est écarté', () => {
  const f = (nom, action, proche, rang, secteur) => ({ nom: nom, rome: 'F1000', secteur: secteur || 'BTP', actions: [action], proche: proche, rang: rang });
  const fiches = [f('Peintre', 'construire', 0.9, 0), f('Chef de chantier', 'organiser', 0.9, 1), f('Métreur', 'calculer', 0.3, 0), f('Déjà là', 'organiser', 1, 0),
    f('Longues études', 'concevoir', 1, 3), f('Ailleurs', 'organiser', 1, 0, 'Santé'), { nom: 'Sans code', secteur: 'BTP', actions: ['organiser'] }];
  const noms = M.msClasser(fiches, { secteurs: ['BTP'], exclure: (x) => x.nom === 'Déjà là', rang: (x) => x.rang, proche: (x) => x.proche, offres: () => 100 });
  assert.deepEqual(noms, ['Chef de chantier', 'Métreur', 'Peintre']);
});

test('consigne 1151 : sans niveau d’études connu, rien au-dessus du Bac', () => {
  assert.equal(M.msRang(false, 7, 0), 3);
  assert.equal(M.msRang(false, 4, 0), 0);
  assert.equal(M.msRang(true, 7, 1), 1);
});

test('consigne 1151 : la carte dit la formation, la station debout et le travail à la main', () => {
  assert.equal(M.msNote(0, false, false), '');
  assert.match(M.msNote(1, false, false), /formation/);
  assert.match(M.msNote(2, false, false), /à vérifier/);
  assert.match(M.msNote(0, true, true), /debout.*à la main/);
  assert.equal(M.msALaMain({ actions: ['construire', 'calculer'] }), true);
  assert.equal(M.msALaMain({ actions: ['organiser', 'construire'] }), false);
});

test('consigne 1151 : trois cartes d’abord, puis « Voir les autres » ; rien quand la liste est vide', () => {
  const carte = (n) => '<i>' + n + '</i>';
  assert.equal(M.msHTML([], ['BTP'], false, carte), '');
  const court = M.msHTML(['a', 'b', 'c', 'd', 'e'], ['BTP'], false, carte);
  assert.equal((court.match(/<i>/g) || []).length, M.MS_VUS);
  assert.match(court, /Voir les 2 autres/);
  assert.doesNotMatch(M.msHTML(['a', 'b', 'c', 'd', 'e'], ['BTP'], true, carte), /Voir les/);
});
