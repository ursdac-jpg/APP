// Les feuilles de style sont toutes chargées en même temps : à l'impression, un module ne doit jamais masquer les autres pages.
const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path');
const racine = path.join(__dirname, '..');
const liens = [...fs.readFileSync(path.join(racine, 'index.html'), 'utf8').matchAll(/<link[^>]+href="((?:css|modules)\/[^"?]+\.css)/g)].map((m) => m[1]);

test('aucune feuille de style ne masque toute la page sans dire quand (« body * » nu)', () => {
  assert.ok(liens.length > 3, 'feuilles de style trouvées');
  liens.forEach((f) => {
    const css = fs.readFileSync(path.join(racine, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/(^|[{},])\s*body\s*(>\s*)?\*\s*\{[^}]*(visibility\s*:\s*hidden|display\s*:\s*none)/.test(css), f);
  });
});
