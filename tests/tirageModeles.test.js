'use strict';
// Tirage d'un modele de CV parmi tous les modeles (modules/cv-pdf-html/cvTirageModeles.js) : consignes 753 et 755 de Denis.
// Ce que garantit ce test : le Standard n'est jamais tire, jamais le modele actuel, chaque modele une fois par tour,
// pas deux mises en page voisines de suite, pas de modele a photo sans photo, et un seul modele possible ne plante pas.

const test = require('node:test');
const assert = require('node:assert');
const t = require('../modules/cv-pdf-html/cvTirageModeles.js');

const CREATIF = [['a', 'A', '#000', 'g1'], ['b', 'B', '#000', 'g1'], ['c', 'C', '#000', 'g2'], ['photoFrise', 'P', '#000', 'g3']];
const SOBRE = [['mq-x', 's-x', 'X'], ['mq-y', 's-y', 'Y'], ['mq-photo', 'photoFrise', 'Photo']];
const A_PHOTO = ['photoFrise', 'mq-photo'];

function suite(valeurs) { let i = 0; return () => valeurs[i++ % valeurs.length]; }

test('les candidats réunissent Sobre et Créatif, sans Standard, et sans modèle à photo quand il n\'y a pas de photo', () => {
  const sansPhoto = t._tirageCandidats(CREATIF, SOBRE, (id) => A_PHOTO.indexOf(id) === -1).map((c) => c.cle);
  assert.deepStrictEqual(sansPhoto, ['creatif:a', 'creatif:b', 'creatif:c', 'sobre:mq-x', 'sobre:mq-y']);
  const avecPhoto = t._tirageCandidats(CREATIF, SOBRE, () => true).map((c) => c.cle);
  assert.strictEqual(avecPhoto.length, 7);
  assert.ok(!avecPhoto.some((k) => /standard|defaut/.test(k)));
});

test('un tour complet donne chaque modèle une fois, jamais le modèle actuel, jamais deux mises en page voisines de suite', () => {
  const cands = t._tirageCandidats(CREATIF, SOBRE, (id) => A_PHOTO.indexOf(id) === -1);
  const fam = {}; cands.forEach((c) => { fam[c.cle] = c.famille; });
  let courant = 'creatif:a', sac = [];
  const vus = [];
  for (let i = 0; i < cands.length - 1; i++) {
    const r = t._tirageModeleTous(cands, courant, sac, Math.random);
    assert.notStrictEqual(r.cle, courant);
    assert.notStrictEqual(fam[r.cle], fam[courant], 'deux mises en page voisines de suite');
    vus.push(r.cle); courant = r.cle; sac = r.sac;
  }
  assert.strictEqual(new Set(vus).size, vus.length, 'un modèle est revenu avant la fin du tour');
});

test('un sac périmé (modèle disparu ou égal au modèle actuel) est nettoyé', () => {
  const cands = t._tirageCandidats(CREATIF, SOBRE, (id) => A_PHOTO.indexOf(id) === -1);
  const r = t._tirageModeleTous(cands, 'sobre:mq-x', ['sobre:mq-x', 'creatif:disparu', 'creatif:c'], suite([0.1]));
  assert.strictEqual(r.cle, 'creatif:c');
  assert.deepStrictEqual(r.sac, []);
});

test('un seul modèle possible : on le renvoie sans planter ; aucun : null', () => {
  const un = [{ cle: 'sobre:mq-x', famille: 's:x' }];
  assert.strictEqual(t._tirageModeleTous(un, 'sobre:mq-x', [], Math.random).cle, 'sobre:mq-x');
  assert.strictEqual(t._tirageModeleTous([], null, [], Math.random), null);
  assert.strictEqual(t._tirageModeleTous(null, null, null, Math.random), null);
});

test('sans modèle actuel (premier CV), tous les modèles peuvent sortir et le tirage passe d\'une allure à l\'autre', () => {
  const cands = t._tirageCandidats(CREATIF, SOBRE, () => true);
  const allures = new Set();
  for (let i = 0; i < 60; i++) { allures.add(t._tirageModeleTous(cands, null, [], Math.random).cle.split(':')[0]); }
  assert.deepStrictEqual([...allures].sort(), ['creatif', 'sobre']);
});
