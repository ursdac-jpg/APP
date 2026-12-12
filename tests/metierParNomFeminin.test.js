const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const ctx = { console: console };
ctx.window = ctx; ctx.globalThis = ctx;
ctx.document = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
  createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), head: { appendChild() {} }, body: { appendChild() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(racine, 'data/metiers.js'), 'utf8'), ctx, { filename: 'data/metiers.js' });
const idDe = (nom) => { const f = vm.runInContext('metierParNom(' + JSON.stringify(nom) + ')', ctx); return f ? f.id : null; };

test('metierParNom : la forme féminine retrouve la fiche écrite au masculin', () => {
  assert.equal(idDe('Assistant de vie aux familles (ADVF)'), 'advf');
  assert.equal(idDe('Assistant de vie aux familles'), 'advf');
  assert.equal(idDe('Assistante de vie aux familles'), 'advf');
  assert.equal(idDe('assistante de vie aux familles'), 'advf');
});

test('metierParNom : un intitulé inconnu reste inconnu (pas de faux rapprochement)', () => {
  assert.equal(idDe('Zorglubeuse intergalactique'), null);
  assert.equal(idDe(''), null);
});

test('metierParNom : le nom officiel et le métier choisi passent avant un nom qui ressemble', () => {
  const c2 = { console: console }; c2.window = c2; c2.globalThis = c2; c2.document = ctx.document;
  vm.createContext(c2);
  const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8') + ';';
  vm.runInContext(lire('data/metiersRome.js') + lire('data/metiers.js'), c2);
  const rome = (nom) => vm.runInContext('(metierParNom(' + JSON.stringify(nom) + ') || {}).rome', c2);
  // Liste du ROME pas encore chargée et aucun choix : rapprochement par les mots (la fiche de l’emballage industriel).
  assert.equal(rome('Caissier'), 'H2215');
  // Liste chargée : le nom officiel fait foi, au masculin comme au féminin.
  vm.runInContext(lire('data/repertoireRome.js'), c2);
  const code = vm.runInContext("REPERTOIRE_ROME.metiers.filter((m) => m[0] === 'Caissier')[0][1]", c2);
  assert.notEqual(code, 'H2215');
  assert.equal(rome('Caissier'), code);
  assert.equal(rome('Caissière'), code);
  // Un choix dans la liste passe avant tout, sauf devant le nom exact d’une fiche.
  vm.runInContext("enregistrerCodeRomeIntitule('Caissier', 'D1106')", c2);
  assert.equal(rome('Caissier'), 'D1106');
});

// Les fiches écrites à la main portent le code sous lequel le ROME range leur nom (12/12/2026 : dix étaient restées sur un ancien code,
// par exemple « Accompagnant éducatif et social » sous le code devenu celui d'« Éducateur en locomotion »).
test('fiches écrites à la main : le nom et le code vont ensemble dans la liste du ROME', () => {
  const c3 = { console: console }; c3.window = c3; c3.globalThis = c3; vm.createContext(c3);
  const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8') + ';';
  vm.runInContext(lire('data/metiersRome.js') + lire('data/metiers.js') + lire('data/repertoireRome.js'), c3);
  const ecarts = vm.runInContext(`(function () {
    var occ = {};
    REPERTOIRE_ROME.metiers.forEach(function (m) { var k = normaliserTexte(m[0]).replace(/\\s*\\(.*?\\)/g, '').trim(); (occ[k] = occ[k] || []).push(m[1]); });
    return baseMetiers.filter(function (m) { return m.niveau !== 'rome'; }).filter(function (m) {
      var codes = [];
      m.nom.replace(/\\s*\\(.*?\\)/g, '').split(' / ').forEach(function (x) { (occ[normaliserTexte(x).trim()] || []).forEach(function (code) { codes.push(code); }); });
      return codes.length && codes.indexOf(m.rome) === -1;
    }).map(function (m) { return m.id; });
  })()`, c3);
  // « Électricien » : le ROME met le mot seul sur l'électricien de maintenance ; notre fiche décrit celui du bâtiment (gardé ainsi, décision de Denis du 12/12/2026).
  assert.deepEqual(Array.from(ecarts), ['electricien']);
});
