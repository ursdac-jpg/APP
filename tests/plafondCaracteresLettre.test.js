// Maximum de caractères de la lettre (consigne 641) : consigne envoyée, texte compté, compteur.
const test = require('node:test');
const assert = require('node:assert/strict');
const { plafondCaracteresValide, consigneMaximumCaracteres, corpsLettreAColler, etatCompteurLettre, formaterNombreLettre } = require('../modules/lettre-core/plafondCaracteresLettre.js');

test('plafondCaracteresValide : seuls les nombres entre 300 et 10 000 sont acceptés', () => {
  assert.equal(plafondCaracteresValide(1500), 1500);
  assert.equal(plafondCaracteresValide('1800'), 1800);
  [0, 299, 10001, 'abc', null, undefined, ''].forEach((v) => assert.equal(plafondCaracteresValide(v), 0));
});

test('formaterNombreLettre : espace entre les milliers', () => {
  assert.equal(formaterNombreLettre(1500), '1 500');
  assert.equal(formaterNombreLettre(950), '950');
  assert.equal(formaterNombreLettre(12000), '12 000');
});

test('consigneMaximumCaracteres : sans maximum, aucune ligne ; avec maximum, les chiffres et les règles y sont', () => {
  assert.equal(consigneMaximumCaracteres(null), '');
  assert.equal(consigneMaximumCaracteres(50), '');
  const l = consigneMaximumCaracteres(1500);
  assert.ok(l.startsWith('- Maximum de caractères'));
  assert.ok(l.includes('JAMAIS dépasser 1 500 caractères'));
  assert.ok(l.includes('entre 1 425 et 1 485 caractères'));
  assert.ok(l.includes('espaces compris'));
  assert.ok(l.includes('environ 240 mots'));
  assert.ok(l.includes('remplace toute autre règle de longueur'));
  assert.ok(!/—|–/.test(l), 'aucun tiret long');
  assert.ok(!/\bIA\b/.test(l), 'jamais le mot IA');
  assert.ok(!l.includes('\n'), 'une seule ligne');
});

test('corpsLettreAColler : retire une signature ajoutée à la fin, garde le reste', () => {
  const id = { prenom: 'Denis', nom: 'Delacroix' };
  assert.equal(corpsLettreAColler('Monsieur,\n\nCorps.\n\nCordialement.\n\nDenis Delacroix', id), 'Monsieur,\n\nCorps.\n\nCordialement.');
  assert.equal(corpsLettreAColler('Monsieur,\n\nCorps.\n\nCordialement.', id), 'Monsieur,\n\nCorps.\n\nCordialement.');
  assert.equal(corpsLettreAColler('  Madame,\r\n\r\nTexte.  ', {}), 'Madame,\n\nTexte.');
  assert.equal(corpsLettreAColler(undefined, id), '');
  // Un texte réduit à son seul nom n'est pas vidé (un seul paragraphe).
  assert.equal(corpsLettreAColler('Denis Delacroix', id), 'Denis Delacroix');
});

test('etatCompteurLettre : vert, orange, rouge, avec le nombre en trop', () => {
  assert.equal(etatCompteurLettre(1300, 1500).niveau, 'ok');
  assert.equal(etatCompteurLettre(1500, 1500).niveau, 'ok');
  assert.equal(etatCompteurLettre(1200, 1500).niveau, 'ok');
  assert.equal(etatCompteurLettre(1199, 1500).niveau, 'court');
  const trop = etatCompteurLettre(1527, 1500);
  assert.equal(trop.niveau, 'trop');
  assert.ok(trop.phrase.includes('27 en trop'));
  assert.ok(etatCompteurLettre(1317, 1500).phrase.startsWith('1 317 sur 1 500 caractères'));
});
