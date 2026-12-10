const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

test('haut de page resserré (boutons rangés) : téléphone ET tablette, jamais un ordinateur avec souris (Denis, 10/12/2026)', () => {
  const css = lire('css/style.css');
  const m = /@media \(max-width: 768px\), \(pointer: coarse\) \{\n  body\.haut-libre\.repli-gauche\.repli-intro\.repli-droite #app \{ padding-top: 0\.6rem; \}\n\}/.exec(css);
  assert.ok(m, 'la règle doit valoir pour les petits écrans et pour tout écran tactile');
  assert.strictEqual(css.split('body.haut-libre').length, 2, 'une seule règle, jamais une copie par appareil');
  const app = lire('js/app.js');
  assert.ok(app.includes("matchMedia('(pointer: coarse)')"), 'la classe haut-libre doit aussi être posée sur un écran tactile large');
  assert.ok(app.includes("classList.toggle('haut-libre', tactile && !prog)"));
});
