const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

// En-tête commun à tous les modules (24/12/2026) : « Revoir la présentation », titre seul, boutons du module, puis barre d'étapes.
test('la barre d’étapes et « Vous êtes ici » sont replacées sous le titre avant l’affichage', () => {
  const app = lire('js/app.js');
  assert.match(app, /function ordonnerEnteteModule\(\)/);
  assert.match(app, /function suivre\(\) \{\n    ordonnerEnteteModule\(\);/);
  // Parcours du CV : la barre posée avant la page passe elle aussi sous le titre.
  assert.match(app, /:scope > \.barre-etapes-cadre, :scope > \.page-catalogue-contenu > \.nav-fil/);
});

test('« Revoir la présentation » a la même place dans tous les modules', () => {
  const css = lire('css/style.css');
  assert.match(css, /#app \.bande-reprise-module, #app \.bande-reprise-module\.seule, #app \.bloc-revoir-module, #app \.titre-sans-retour \{ margin-top: 3\.2rem; \}/);
});

test('Mes Repères : aucun bouton sur la ligne du titre', () => {
  const reperes = lire('modules/reperes/index.js');
  assert.match(reperes, /<div class="text-center"><h1><i class="bi bi-bookmark-star"><\/i> Mes Repères<\/h1>/);
  assert.match(reperes, /<div class="entete-actions">/);
  assert.doesNotMatch(lire('modules/reperes/reperes.css'), /\.reperes-entete-ecran \{\n  display: flex;/);
});
