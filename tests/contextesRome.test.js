const test = require('node:test');
const assert = require('node:assert/strict');
const { CONTEXTES_ROME: K } = require('../data/contextesRome.js');
const { CONDITIONS_ROME } = require('../data/conditionsRome.js');

const textes = (code, cle) => ((K.parCode[code] || {})[cle] || []).map((i) => K.libelles[i]);

test('quotidien des métiers : chaque indice désigne un libellé, chaque condition existe', () => {
  Object.entries(K.parCode).forEach(([code, e]) => {
    assert.match(code, /^[A-N]\d{4}$/);
    ['h', 'c', 'l', 'p'].forEach((cle) => (e[cle] || []).forEach((i) => assert.equal(typeof K.libelles[i], 'string', code + ' ' + cle)));
    if (e.a) { assert.match(e.a, /^[vsdn]+$/, code); }
  });
  Object.entries(K.conditions).forEach(([i, id]) => { assert.ok(K.libelles[i]); assert.ok(CONDITIONS_ROME.libelles[id], id); });
});

test('quotidien des métiers : libellés en français correct, sans tiret long', () => {
  K.libelles.forEach((l) => assert.doesNotMatch(l, /[\u2013\u2014']|^Etablissement|^Etudiants|\bEconomie\b|\bilot\b/, l));
});

test('quotidien des métiers : conducteur de train', () => {
  assert.ok(textes('N4301', 'h').includes('Travail de nuit'));
  assert.ok(textes('N4301', 'l').length > 0);
  assert.ok((K.parCode.N4301.a || '').length > 0);
});
