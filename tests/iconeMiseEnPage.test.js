const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const lire = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

// Denis, 11/12/2026 : le bouton « Mise en page » porte partout le même dessin, un journal (même famille que le dé), plus d'équerre, de baguette ni de règle.
test('le bouton « Mise en page » porte partout le journal', () => {
  const app = lire('js/app.js'), pdf = lire('modules/cv-pdf-html/cvPdfPanneauReglages.js');
  assert.ok(!/&#(129668|128208);/.test(app), 'ni baguette ni équerre dans js/app.js');
  assert.ok(!/&#128207; Mise en page/.test(app), 'pas de règle devant « Mise en page »');
  assert.ok(!pdf.includes('🪄'), 'pas de baguette dans le panneau PDF');
  assert.ok(app.includes('id="msMep"') && app.includes('&#128240;'));
});
