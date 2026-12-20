const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

test('le texte ne bouge jamais : rangée gardée sur l\'accueil, aucune ailleurs, quel que soit l\'état des boutons (Denis, 20/12/2026)', () => {
  const css = lire('css/style.css');
  assert.ok(css.includes('html[data-route]:not([data-route="cv"]) body:not(.br-retour) #app { padding-top: .8rem; }'));
  assert.ok(!/repli-[a-z]+[^{}]*#app/.test(css), 'ranger ou sortir un bouton ne déplace jamais la page');
  assert.ok(!css.includes('haut-libre') && !lire('js/app.js').includes('haut-libre'), 'l\'ancienne remontée de page est retirée');
});

test('plus aucun rappel clignotant à chaque changement de page', () => {
  const app = lire('js/app.js');
  const nav = app.slice(app.indexOf('function naviguerVers('), app.indexOf('function _pulsePersistantViderTout('));
  assert.ok(!/declencherPulse(Aide|Brevee|Decouverte|DisquetteNavigation)/.test(nav));
  assert.ok(nav.includes('signalerPremierTravail();'));
});
