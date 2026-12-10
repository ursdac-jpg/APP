const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

// Denis, 10/12/2026 : en mode simple, choisir un modèle ne retire plus les formes posées sur le CV (le panneau complet garde sa case « Garder mes formes »).
test('mode simple : un changement de modèle choisi garde les formes', () => {
  assert.ok(app.includes('!_mepGarderFormes() && !_mepModeSimple() && _mepFormesDeco().length'));
});
