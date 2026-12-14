const { test } = require('node:test');
const assert = require('node:assert/strict');

// Fiches d'aide (guide des aides, 14/12/2026) : une fiche ordinaire dont le texte porte des intertitres « ## », affichée en blocs.
require('./_domStub').installerStubDom();

const {
  _comprendreLeCadreParserFiche,
  _comprendreLeCadreCorpsAffiche,
  _comprendreLeCadreEstFicheAide,
  _comprendreLeCadreRenduBlocsAide,
  _comprendreLeCadrePromptAide
} = require('../modules/comprendre-le-cadre/index.js');

const CORPS = [
  'Une phrase d\'introduction.',
  '',
  '## En bref',
  '',
  '- Montant : 100 euros',
  '- Demande à faire : aucune, c\'est automatique',
  '',
  '## Les papiers à préparer',
  '',
  '- Une pièce d\'identité',
  '',
  '## Où s\'adresser',
  '',
  '**France Travail** : 3949.',
  '',
  '> **La phrase à dire au guichet :** « Est-ce que j\'y ai droit ? »',
  '',
  '[L\'allocation suivante](fiche:budget/budget-allocation-specifique)'
].join('\r\n');

test('une fiche d\'aide se reconnaît à son intertitre « En bref »', () => {
  assert.equal(_comprendreLeCadreEstFicheAide(CORPS), true);
  assert.equal(_comprendreLeCadreEstFicheAide('Un texte ordinaire.\n\n- une liste'), false);
  assert.equal(_comprendreLeCadreEstFicheAide(''), false);
});

test('chaque intertitre devient un bloc, les lignes « libellé : valeur » des cases', () => {
  const html = _comprendreLeCadreRenduBlocsAide(CORPS);
  assert.equal((html.match(/<section class="cc-aide-bloc/g) || []).length, 3);
  assert.equal((html.match(/cc-aide-case-bref/g) || []).length, 2);
  assert.ok(html.includes('<span>Montant</span><strong>100 euros</strong>'));
  assert.ok(html.includes('cc-aide-demi'), 'le bloc des papiers tient sur une demi-largeur');
  assert.ok(!html.includes('##'), 'aucun dièse visible');
  assert.ok(html.indexOf('cc-aide-intro') < html.indexOf('cc-aide-grille'));
});

test('le renvoi vers une autre fiche est un bouton, la phrase au guichet un encart', () => {
  const html = _comprendreLeCadreRenduBlocsAide(CORPS);
  assert.ok(html.includes('data-cadre-aide-fiche="budget/budget-allocation-specifique"'));
  assert.ok(html.includes('<button type="button"'));
  assert.ok(html.includes('comprendre-le-cadre-encart'));
  assert.ok(!html.includes('&gt;') && !html.includes('> **'), 'le chevron de l\'encart ne s\'affiche pas');
});

test('une fiche à jour s\'affiche en blocs ; périmée, ses chiffres disparaissent', () => {
  const f = { corps: CORPS, verifie_le: '2026-12' };
  assert.ok(_comprendreLeCadreCorpsAffiche(f, '2026-12-20').includes('cc-aide-grille'));
  const perimee = _comprendreLeCadreCorpsAffiche(f, '2027-09-01');
  assert.ok(!perimee.includes('100 euros'));
});

test('le texte à copier nomme l\'aide, exige les sources et ne demande rien de personnel', () => {
  const texte = _comprendreLeCadrePromptAide('L\'aide de fin de droits');
  assert.ok(texte.includes('« L\'aide de fin de droits »'));
  assert.ok(texte.includes('source officielle'));
  assert.ok(texte.includes('Ne me demande aucun renseignement personnel.'));
});
