'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../data/metiers.js');
const { TACHES_METIERS } = require('../data/tachesMetiers.js');
const { calculer } = require('../scripts/importRome/genererTaches.js');

test('data/tachesMetiers.js est à jour (sinon relancer scripts/importRome/genererTaches.js)', () => {
  assert.deepEqual(TACHES_METIERS, calculer());
});

test('les mots d’un CV sont reliés aux tâches officielles, en mots entiers seulement', () => {
  assert.deepEqual(M.tachesDuTexte('Encaisser les achats'), ['Tenir une caisse']);
  assert.ok(M.tachesDuTexte('Monter des murs').includes('Faire de la maçonnerie'));
  assert.deepEqual(M.tachesDuTexte('Décaisser des palettes'), []);
});

test('un CV de caisse fait ressortir « Hôte de caisse », sans « Achats » pour « Encaisser les achats »', () => {
  const profil = { savoirFaire: ['Encaisser les achats', 'Mise en rayon', 'Accueil des clients'], savoirEtre: [], activites: [], actions: [], environnement: [], savoirs: [], niveauPersonne: 2 };
  const liste = M.rechercherMetiers(profil, 8);
  assert.ok(liste.some((m) => m.nom === 'Hôte de caisse'), liste.map((m) => m.nom).join(', '));
  assert.ok(!liste.some((m) => m.communes.savoirFaire.includes('Achats')));
});

test('sans compétence écrite, rien ne change : les tâches ne jouent pas', () => {
  const profil = { activites: ['clients'], actions: ['vendre'], environnement: ['magasin'], savoirFaire: [], savoirEtre: [], savoirs: [] };
  assert.ok(M.rechercherMetiers(profil, 5).every((m) => !m.communes.taches.length));
});
