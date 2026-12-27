// Le bas des cartes de métier (maquette du 27/12/2026) : deux ou trois boutons visibles, le reste sous « En savoir plus », une seule source.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const monde = () => {
  const m = { dossier: { reperes: [] }, comparerPanierContient: () => false, synRetenu: () => null, synNormaliser: (s) => String(s).toLowerCase() };
  vm.createContext(m);
  vm.runInContext(lire('modules/groupes-metiers/ecran.js'), m);
  return m;
};
const carte = { nom: 'Aide-soignant', passage: 2, avis: '<div class="cmr-avis"><button type="button">Ça me parle</button><button type="button">Pas pour moi</button></div>',
  fiche: 'data-cml="fiche"', comprendre: ['<button type="button">Une journée, en bref</button>', ''], ft: 'https://exemple.test/fiche',
  garder: ['<button type="button">Comparer cette piste</button>'], ecarter: '<button type="button">Écarter ce métier</button>' };
const boutons = (h) => (h.match(/<button/g) || []).length;

test('carte fermée : trois boutons avec avis, deux sans avis, et rien d’autre', () => {
  const m = monde();
  const avec = m.gmBasCarteHTML(carte);
  assert.strictEqual(boutons(avec), 3);
  assert.ok(avec.includes('En savoir plus') && !avec.includes('mc-tiroir') && !avec.includes('France Travail'));
  const sans = m.gmBasCarteHTML(Object.assign({}, carte, { avis: '' }));
  assert.strictEqual(boutons(sans), 2);
  assert.ok(sans.includes('data-cml="fiche"'), 'la fiche passe devant quand il n’y a pas d’avis à donner');
});

test('carte ouverte : tout ce que l’appelant donne est là, la fiche une seule fois', () => {
  const m = monde();
  m.GM_ACTIONS.tiroir('Aide-soignant');
  const h = m.gmBasCarteHTML(carte);
  ['Refermer', 'Fiche du métier', 'Une journée, en bref', 'France Travail', 'Comparer cette piste', 'Écarter ce métier', 'Comprendre ce métier', 'Garder pour plus tard']
    .forEach((t) => assert.ok(h.includes(t), t));
  assert.strictEqual(h.split('data-cml="fiche"').length, 2);
});

test('ce qui est déjà choisi reste écrit sur la carte fermée', () => {
  const m = monde();
  m.synRetenu = () => ({ nom: 'aide-soignant' });
  m.comparerPanierContient = () => true;
  m.dossier.reperes = [{ source: 'Métier : Aide-soignant' }];
  const h = m.gmBasCarteHTML(carte);
  ['Retenu pour ma synthèse', 'Dans la comparaison', 'Gardé comme Repère'].forEach((t) => assert.ok(h.includes(t), t));
});

test('les trois fabricants de cartes passent par la source commune', () => {
  ['modules/comprendre-les-metiers/index.js', 'modules/comprendre-les-metiers/parMetierEcran.js', 'js/app.js']
    .forEach((f) => assert.ok(/gmBasCarteHTML\(\{/.test(lire(f)), f));
});
