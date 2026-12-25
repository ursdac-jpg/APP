'use strict';
// Un CV court remplit sa page tout seul (modules/cv-pdf-html/cvPdfRemplirPage.js) : les parties pures. Le rendu lui-même se vérifie dans le navigateur.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const m = require('../modules/cv-pdf-html/cvPdfRemplirPage.js');

test('le remplissage vaut pour les formats A4, pas pour le Mini CV', () => {
  assert.strictEqual(m._cvRemplirPermis({ format: 'A4-detaille', interligne: 'aere', paragraphes: 'large', echelle: 1.27 }), true);
  assert.strictEqual(m._cvRemplirPermis({ format: 'A5', interligne: 'normal', paragraphes: 'normal', echelle: 1 }), false);
});

test('la personne qui serre les espaces ou réduit le texte à la main garde sa page', () => {
  assert.strictEqual(m._cvRemplirPermis({ format: 'A4', interligne: 'serre', paragraphes: 'normal', echelle: 1 }), false);
  assert.strictEqual(m._cvRemplirPermis({ format: 'A4', interligne: 'normal', paragraphes: 'serre', echelle: 1 }), false);
  assert.strictEqual(m._cvRemplirPermis({ format: 'A4', interligne: 'normal', paragraphes: 'normal', echelle: 0.9, echelleManuelle: true }), false);
  assert.strictEqual(m._cvRemplirPermis({ format: 'A4', interligne: 'normal', paragraphes: 'normal', echelle: 0.9, echelleManuelle: false }), true);
});

test('la recherche trouve le plus grand coefficient qui tient', () => {
  const k = m._cvRemplirChercher((x) => x <= 0.7, 1.6, 12);
  assert.ok(k <= 0.7 && k > 0.69, String(k));
  assert.strictEqual(m._cvRemplirChercher(() => false, 1.6, 9), 0);
});

test('une mesure lit la page non remplie, puis le remplissage revient', () => {
  const element = { style: { marginTop: '40px' } };
  const page = { __remplissage: [{ element, propriete: 'marginTop', avant: '4px', apres: '40px' }] };
  assert.strictEqual(m._cvRemplirSansEffet(page, () => element.style.marginTop), '4px');
  assert.strictEqual(element.style.marginTop, '40px');
  m._cvRemplirVider(page);
  assert.strictEqual(element.style.marginTop, '4px');
  assert.strictEqual(page.__remplissage, null);
});

test('le fichier est chargé par l\'application', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('modules/cv-pdf-html/cvPdfRemplirPage.js'));
});

test('« Réduire les espaces » : la personne garde la main', () => {
  const base = { format: 'A4-detaille', interligne: 'normal', paragraphes: 'normal', echelle: 1, echelleManuelle: false };
  assert.equal(m._cvRemplirPermis(Object.assign({ densite: 'compact' }, base)), false);
  assert.equal(m._cvRemplirPermis(Object.assign({ densite: 'aere' }, base)), true);
});
