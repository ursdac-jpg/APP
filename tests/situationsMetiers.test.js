const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { SITUATIONS_METIERS } = require('../data/situationsMetiers.js');
const { SIT_PAR_THEME, sitChoisir, sitNote, sitTrier } = require('../modules/groupes-metiers/situations.js');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'competencesRome.js'), 'utf8'), ctx);
const COMP = ctx.COMPETENCES_ROME;

test('chaque situation est liée à une compétence qui existe, une seule fois, avec une phrase sans tiret long', () => {
  const ids = SITUATIONS_METIERS.map((s) => s[0]);
  assert.strictEqual(new Set(ids).size, ids.length);
  SITUATIONS_METIERS.forEach((s) => {
    assert.ok(COMP.phrases[s[0]], 'compétence ' + s[0]);
    assert.ok(s[1] && s[2] && !/[\u2013\u2014]/.test(s[2]), s[2]);
  });
});

test('dix situations différentes, deux au plus par thème, puis dix autres', () => {
  const codes = Object.keys(COMP.parCode).slice(0, 200);
  const une = sitChoisir(codes, SITUATIONS_METIERS, COMP.parCode);
  const deux = sitChoisir(codes, SITUATIONS_METIERS, COMP.parCode, une);
  assert.strictEqual(une.length, 10);
  assert.strictEqual(new Set(une.concat(deux)).size, une.length + deux.length);
  [une, deux].forEach((l) => {
    const themes = {};
    l.forEach((id) => { const t = SITUATIONS_METIERS.find((s) => s[0] === id)[1]; themes[t] = (themes[t] || 0) + 1; });
    Object.values(themes).forEach((n) => assert.ok(n <= SIT_PAR_THEME));
  });
});

test('une liste sans situation départageante ne pose rien', () => {
  assert.deepStrictEqual(sitChoisir([], SITUATIONS_METIERS, COMP.parCode), []);
  assert.deepStrictEqual(sitChoisir(['inconnu'], SITUATIONS_METIERS, COMP.parCode), []);
});

test('le tri fait passer devant les réponses « oui », recule les « non », ne retire rien et garde l’ordre à égalité', () => {
  const parCode = { A: [1, 2], B: [3], C: [], D: [1] };
  const reponses = { 1: 'oui', 2: 'oui', 3: 'non', 4: 'nsp' };
  assert.deepStrictEqual(sitTrier(['C', 'B', 'D', 'A', 'E'], (x) => x, reponses, parCode), ['A', 'D', 'C', 'E', 'B']);
  assert.deepStrictEqual(sitNote('A', reponses, parCode), { oui: [1, 2], non: [] });
  assert.deepStrictEqual(sitNote('B', reponses, parCode), { oui: [], non: [3] });
});
