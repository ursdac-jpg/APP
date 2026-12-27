// Métiers sans diplôme scolaire obligatoire, mais avec un permis, un agrément ou une formation (consigne 1162).
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../data/accesSansDiplome.js');
const G = require('../modules/groupes-metiers/logique.js');
const M = require('../data/metiers.js');
const L = require('../modules/comprendre-les-metiers/logique.js');

const codes = Object.keys(A.ACCES_SANS_DIPLOME);
const metierDe = (code) => M.baseMetiers.find((m) => m.rome === code);

test('chaque code de la liste correspond à un métier sans niveau d’accès, avec une sorte connue et une condition écrite', () => {
  assert.equal(codes.length, 61);
  codes.forEach((code) => {
    const fiches = M.baseMetiers.filter((m) => m.rome === code);
    assert.ok(fiches.length, code);
    fiches.forEach((m) => assert.equal(M.niveauAccesMetier(m), null, code + ' ' + m.nom));
    const [sorte, quoi] = A.ACCES_SANS_DIPLOME[code];
    assert.ok(sorte === 'a' || sorte === 'f', code);
    assert.ok(quoi.length > 5 && !quoi.endsWith('.'), code);
  });
});

test('permis ou agrément : accessible ; certificat ou titre : avec une formation ; hors liste : niveau à vérifier', () => {
  const groupe = (code, nom) => G.gmGroupe({ nom: nom || metierDe(code).nom, code, niveau: null }, 2, { experiences: [], domaines: [] }).cle;
  assert.equal(groupe('K1310'), 'maintenant');
  assert.equal(groupe('N4131'), 'maintenant');
  assert.equal(groupe('I1625'), 'formation');
  assert.equal(G.gmGroupe({ nom: 'Autre', code: 'K1701', niveau: null }, 2).cle, 'verifier');
  assert.equal(groupe('I1117'), 'chef');
});

test('un niveau d’accès connu passe toujours avant la liste', () => {
  assert.equal(G.gmGroupe({ nom: 'Cariste', code: 'N1101', niveau: 5 }, 2).cle, 'loin');
  assert.equal(L.cmlLibelleNiveauAcces(3, 'N1101'), 'CAP ou BEP');
});

test('les libellés disent ce qu’il faut au lieu de « niveau non précisé »', () => {
  assert.equal(A.accesSansDiplomePhrase('N4102'), 'Pas de diplôme scolaire obligatoire. Il faut aussi : le permis B.');
  assert.match(A.accesSansDiplomePhrase('I1625'), /^Pas de diplôme scolaire obligatoire\. Il faut : /);
  assert.equal(A.accesSansDiplomePhrase('K1701'), '');
  assert.equal(L.cmlLibelleNiveauAcces(null, 'K1310'), 'Pas de diplôme scolaire obligatoire (permis, agrément ou certificat)');
  assert.equal(L.cmlLibelleNiveauAcces(null, 'K1701'), 'Niveau d’accès non précisé');
  assert.equal(L.cmlLibelleNiveauAcces(null), 'Niveau d’accès non précisé');
  assert.equal(L.cmlGroupeDeMetier({ rome: 'K1310' }, null), 'court');
  assert.equal(L.cmlGroupeDeMetier({ rome: 'K1701' }, null), 'non_precise');
});
