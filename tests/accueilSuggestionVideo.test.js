const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

// Décision de Denis (03/12/2026) : aucune vidéo sur l'écran d'accueil ; le film « chercher depuis l'accueil » n'est proposé qu'en suggestion quand la barre de recherche est touchée sans texte.
test('accueil : aucune vidéo posée sur la page, la barre de recherche propose le film en suggestion', () => {
  assert.ok(app.indexOf('accueil-geste-recherche') === -1, 'plus de ligne de film sous la barre de recherche');
  assert.ok(app.indexOf("htmlVideoGeste('chercher-accueil')") !== -1, 'le film est proposé');
  const debut = app.indexOf('function rendreResultatsRechercheERIP');
  const fin = app.indexOf('\nfunction ', debut + 40);
  const corps = app.slice(debut, fin);
  assert.ok(corps.indexOf("htmlVideoGeste('chercher-accueil')") !== -1, 'la suggestion est écrite dans le panneau de résultats');
  assert.ok(corps.indexOf('document.activeElement === champSuggestion') !== -1, 'seulement quand la barre est touchée');
  assert.ok(app.indexOf("inputRechercheERIP.addEventListener('focus'") !== -1 && app.indexOf("inputRechercheERIP.addEventListener('click'") !== -1, 'la barre touchée déclenche la suggestion');
  assert.ok(app.indexOf("e.key === 'Escape'") !== -1, 'Échap referme la suggestion');
});

test('accueil : le panneau de suggestion a son style, et la page d’accueil n’affiche aucune vidéo avant le clic', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.ok(css.indexOf('.recherche-suggestion-video') !== -1 && css.indexOf('.accueil-geste-recherche') === -1);
});
