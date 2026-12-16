const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Le bouton « Revenir à ... » reste pendant toute la visite et chaque saut garde le point de départ précédent (consigne 978).
// app.js ne se charge pas sous Node : on rejoue seulement le bloc qui tient ce bouton.
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
function extrait(debut, fin) { return src.slice(src.indexOf(debut), src.indexOf(fin)); }

function monde() {
  const bouton = { hidden: true, classList: { add() {}, remove() {} }, setAttribute() {}, texte: '' };
  const zone = {};
  const c = { setTimeout() {}, _ajusterBoutonRetourModuleExterne() {}, visites: [] };
  c.document = { getElementById: (id) => (id === 'btnRetourModuleExterne' ? bouton : (id === 'btnRetourModuleExterneTexte' ? zone : null)) };
  vm.createContext(c);
  vm.runInContext('var _provenanceExterneModule = null;\n' +
    extrait('var _PARTIES_RETOUR', '// label : texte du bouton') +
    extrait('function definirRetourModuleExterne', 'function initBoutonRetourModuleExterne'), c);
  c.aller = (route) => { c.visites.push(route); if (vm.runInContext('!!_provenanceExterneModule', c)) { c._suivreRetourModuleExterne(route); } };
  c.texte = () => (bouton.hidden ? '' : zone.textContent);
  c.poser = (label, de, vers) => c.definirRetourModuleExterne(label, () => c.aller(de), de, vers);
  return c;
}

test('parti des Nouveautés : le retour reste, même en naviguant dans les parties', () => {
  const m = monde();
  m.poser('Nouveautés', 'nouveautes', 'les-aides');
  for (const route of ['comprendre-le-cadre', 'les-aides', 'les-aides-intro', 'comprendre-le-cadre', 'mon-territoire']) {
    m.aller(route);
    assert.equal(m.texte(), 'Revenir à Nouveautés', route);
  }
  m.aller('cv');
  assert.equal(m.texte(), '', 'l’accueil referme le chemin');
});

test('Nouveautés, puis Comprendre le cadre, puis Les aides : on remonte marche par marche', () => {
  const m = monde();
  m.poser('Nouveautés', 'nouveautes', 'comprendre-le-cadre'); m.aller('comprendre-le-cadre');
  m.poser('Comprendre le cadre', 'comprendre-le-cadre', 'les-aides'); m.aller('comprendre-le-cadre');
  m.aller('les-aides'); m.aller('comprendre-le-cadre');
  assert.equal(m.texte(), 'Revenir à Comprendre le cadre');
  m.revenirRetourModuleExterne();
  assert.equal(m.visites[m.visites.length - 1], 'comprendre-le-cadre');
  assert.equal(m.texte(), 'Revenir à Nouveautés', 'le point de départ précédent reparaît');
  m.revenirRetourModuleExterne();
  assert.equal(m.visites[m.visites.length - 1], 'nouveautes');
  assert.equal(m.texte(), '');
});

test('de Comprendre le cadre aux Les aides, sans les Nouveautés : retour à tout moment, puis le bouton disparaît', () => {
  const m = monde();
  m.poser('Comprendre le cadre', 'comprendre-le-cadre', 'les-aides');
  m.aller('comprendre-le-cadre'); m.aller('les-aides-intro'); m.aller('les-aides');
  assert.equal(m.texte(), 'Revenir à Comprendre le cadre');
  m.revenirRetourModuleExterne();
  assert.equal(m.texte(), '');
});

test('un aller et retour entre deux parties ne tourne pas en rond', () => {
  const m = monde();
  m.poser('Lexique', 'lexique', 'comprendre-le-cadre'); m.aller('comprendre-le-cadre');
  m.poser('Ma fiche', 'comprendre-le-cadre', 'lexique'); m.aller('lexique');
  assert.equal(m.texte(), 'Revenir à Ma fiche');
  m.revenirRetourModuleExterne();
  assert.equal(m.texte(), '');
});

test('toutes les sorties des Nouveautés posent le retour, et la fiche lue sur place propose les coordonnées', () => {
  const nv = fs.readFileSync(path.join(__dirname, '..', 'modules', 'nouveautes', 'index.js'), 'utf8');
  assert.equal((nv.match(/_nvPoserRetour\(/g) || []).length, 5);
  const cc = fs.readFileSync(path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'index.js'), 'utf8');
  assert.ok(cc.indexOf('enLigne ? _comprendreLeCadreRenduOuAdresser(f) : _comprendreLeCadreRenduOuDemander(f)') !== -1);
  assert.ok(cc.indexOf('data-cc-dep="') !== -1, 'le département se choisit sur place');
});
