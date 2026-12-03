const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// « Bandeau diagonal » et tous les modèles du même gabarit : un CV qui dépasse la page de 1 à 2 px (le resserrage accepte jusqu'à 2 px de trop) ouvrait une 2e page vide à l'impression
// (consigne 669, 01/12/2026). Le blanc du bas de la feuille (8 mm) perd 2 px à l'impression seulement. Vérifié en navigateur : scripts/rendu/imprimerReel.js (39 modèles, 0 écart).
const gabarit = fs.readFileSync(__dirname + '/../modules/cv-pdf-html/cvPdfTemplateMaquette.js', 'utf8');
const panneau = fs.readFileSync(__dirname + '/../modules/cv-pdf-html/cvPdfPanneauReglages.js', 'utf8');

test('impression : le blanc du bas perd 2 px, et seulement à l\'impression', () => {
  assert.ok(gabarit.includes("@media print { .page-a4.cv { margin: 0 auto; box-shadow: none; padding-bottom: calc(8mm - 2px); } .cv .item { break-inside: avoid; } }"));
  // à l'écran, le blanc du bas reste de 8 mm
  assert.ok(gabarit.includes("box-shadow: 0 2px 10px rgba(0,0,0,.18); padding-bottom: 8mm;"));
});

test('impression : la perte de 2 px correspond à la tolérance du resserrage (jamais plus)', () => {
  assert.ok(panneau.includes('hauteur > hauteurCible + 2'));
});
