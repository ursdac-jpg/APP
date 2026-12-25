const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const racine = path.join(__dirname, '..');
const ctx = {};
vm.createContext(ctx);
['modules/cv-core/dates.js', 'modules/cv-composeur/composeurDedoublonnage.js', 'modules/cv-composeur/composeurComposition.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(racine, f), 'utf8'), ctx, { filename: f }));
// Les listes viennent d'un autre contexte : on les recopie avant de les comparer.
const composeurComposerA5Portrait = (...a) => JSON.parse(JSON.stringify(ctx.composeurComposerA5Portrait(...a)));

const exp = (poste, debut, fin) => ({ poste, entreprise: 'E', dateDebut: debut, dateFin: fin, missions: 'Une mission' });
const composer = (experiences) => composeurComposerA5Portrait({ experiences, formations: [], competences: {} }, {}, {}, {});

test('Mini CV : un parcours saisi du plus ancien au plus récent garde les deux emplois les plus récents', () => {
  const r = composer([exp('Vendeuse', '2016', '2019'), exp('Employée', '2019', '2022'), exp('Hôtesse', '2022', '2025')]);
  assert.deepEqual(r.experiences.map((e) => e.poste), ['Employée', 'Hôtesse']);
});

test('Mini CV : l’emploi en cours (sans date de fin) est toujours gardé, dans l’ordre de saisie', () => {
  const r = composer([exp('Actuel', '2024', ''), exp('Ancien', '2010', '2012'), exp('Récent', '2020', '2023')]);
  assert.deepEqual(r.experiences.map((e) => e.poste), ['Actuel', 'Récent']);
});

test('Mini CV : sans aucune date, les deux premières saisies restent', () => {
  const r = composer([exp('A', '', ''), exp('B', '', ''), exp('C', '', '')]);
  assert.deepEqual(r.experiences.map((e) => e.poste), ['A', 'B']);
});

test('Mini CV : les deux formations les plus récentes', () => {
  const r = composeurComposerA5Portrait({ experiences: [], formations: [{ intitule: 'Brevet', annee: '2010' }, { intitule: 'CAP', annee: '2014' }, { intitule: 'Titre', annee: '2022' }], competences: {} }, {}, {}, {});
  assert.deepEqual(r.formations.map((f) => f.intitule), ['CAP', 'Titre']);
});

test('Mini CV : les cases cochées d’office sont celles des emplois les plus récents', () => {
  const indices = JSON.parse(JSON.stringify(ctx.composeurIndicesRecents([exp('Vendeuse', '2016', '2019'), exp('Employée', '2019', '2022'), exp('Hôtesse', '2022', '2025')], 2, 'experience')));
  assert.deepEqual(indices, [1, 2]);
});
