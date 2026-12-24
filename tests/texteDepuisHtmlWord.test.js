const { test } = require('node:test');
const assert = require('node:assert/strict');
const { texteDepuisHtmlWord, recollerCourriels } = require('../data/metiers.js');

// Défaut du 24/12/2026 : « COMPÉTENCES<br>COMPORTEMENTALES » était lu « COMPÉTENCESCOMPORTEMENTALES ».
test('CV Word : un retour à la ligne dans un paragraphe ne colle jamais les mots', () => {
  assert.equal(texteDepuisHtmlWord('<h1>COMPÉTENCES<br />COMPORTEMENTALES</h1><p>Camille MARTIN<br />06.12.34.56.78</p>'), 'COMPÉTENCES\nCOMPORTEMENTALES\n\nCamille MARTIN\n06.12.34.56.78\n\n');
});

test('CV Word : listes, listes imbriquées, tabulations et caractères spéciaux', () => {
  assert.equal(texteDepuisHtmlWord('<ul><li>Ménage<ul><li>Vitres &amp; sols</li></ul></li><li><strong>Linge</strong>\t2024</li></ul>'), 'Ménage\n\nVitres & sols\n\n\n\nLinge\t2024\n\n');
});

test('CV en photo : le courriel coupé par la lecture est recollé, les phrases ne bougent pas', () => {
  assert.equal(recollerCourriels('@ camille. martin@exemple. fr'), '@ camille.martin@exemple.fr');
  assert.equal(recollerCourriels('Ménage, repassage. Contact : jean@exemple.fr'), 'Ménage, repassage. Contact : jean@exemple.fr');
});
