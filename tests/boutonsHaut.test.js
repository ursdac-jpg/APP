// Rangée des boutons du haut sur téléphone (décision de Denis, 06/12/2026) : une ligne quand il y a la place, sinon « Introduction » passe sur une deuxième ligne.
// Les mesures réelles sont faites par scripts/rendu/balayageBoutonsHaut.js (navigateur) ; ici on garde la règle écrite.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const lire = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8').replace(/\r\n/g, '\n');
const css = lire('css/style.css');

test('la deuxième ligne des boutons du haut est pilotée par --rang2, avec trois seuils selon la taille du texte', () => {
  assert.match(css, /:root \{ --rang2: 0px; --haut-rang: calc\(var\(--hauteur-progression, 5rem\) \+ var\(--rang2\)\); \}/);
  assert.match(css, /@media \(max-width: 350px\) \{ :root \{ --rang2: 44px; \} \}/);
  assert.match(css, /@media \(max-width: 365px\) \{ html\[data-taille="grand"\] \{ --rang2: 44px; \} \}/);
  assert.match(css, /@media \(max-width: 385px\) \{ html\[data-taille="tres-grand"\] \{ --rang2: 44px; \} \}/);
});

test('tout ce qui se place sous la rangée (Introduction, sa flèche, colonne de droite, contenu, fenêtres) suit --haut-rang', () => {
  assert.match(css, /#btnIntroduction \{ top: var\(--haut-rang\); right: 30px;/);
  assert.match(css, /#flecheIntroduction \{ top: var\(--haut-rang\); \}/);
  assert.match(css, /#app \{ padding: 1rem; padding-top: calc\(var\(--haut-rang\) \+ 3rem\); \}/);
  assert.match(css, /\.fenetre-erip-overlay \{ padding-top: calc\(var\(--haut-rang\) \+ 38px \+ \.6rem\); \}/);
  assert.match(lire('modules/carnet/carnet.css'), /#btnCarnet \{ top: calc\(var\(--haut-rang\) \+ 58px\);/);
  assert.match(lire('modules/reperes/reperes.css'), /#btnJournalParcours \{ top: calc\(var\(--haut-rang\) \+ 108px\);/);
  // les boutons ronds de gauche restent sur la première ligne (top: var(--hauteur-progression), sans --rang2)
  assert.match(css, /#btnPreferencesAffichage \{ top: var\(--hauteur-progression, 5rem\);/);
  assert.match(css, /#btnAide \{ top: var\(--hauteur-progression, 5rem\);/);
  assert.match(css, /#btnNouveautes \{ top: var\(--hauteur-progression, 5rem\);/);
});
