const test = require('node:test');
const assert = require('node:assert');
const M = require('../data/metiers.js');

test('Word relu : les carrés de décoration disparaissent, les puces écrites restent', () => {
  const t = M.texteDepuisHtmlWord('<p>■</p><p>■06.12.34.56.78</p><p>▪Limoges, 87000</p><ul><li>■ Ranger les rayons</li></ul>');
  assert.deepStrictEqual(t.split('\n').map((l) => l.trim()).filter(Boolean), ['06.12.34.56.78', 'Limoges, 87000', '■ Ranger les rayons']);
});
