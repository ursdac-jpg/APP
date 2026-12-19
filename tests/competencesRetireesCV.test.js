// Une compétence retirée sur « Votre profil » ne va pas sur le CV (19/12/2026).
const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

test('CV : les compétences retirées sortent des trois familles, les autres restent', () => {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-core', 'extraireDonneesCV.js'), 'utf8'), ctx);
  ctx.savoirFaireActuels = () => ['Soins', 'Accompagnement'];
  ctx.savoirEtreActuels = () => ['Patience', 'Écoute'];
  ctx.savoirsDeLaPersonne = () => ['Gestes de premiers secours', 'Connaissance du handicap'];
  const c = ctx.extraireDonneesCV({ competencesProfilRetirees: { Soins: true, Patience: true, 'Gestes de premiers secours': true } }).competences;
  assert.deepEqual(JSON.parse(JSON.stringify(c)), { savoirFaire: ['Accompagnement'], savoirEtre: ['Écoute'], savoirs: ['Connaissance du handicap'] });
});

test('CV : les savoirs de la fiche du métier visé ne sont jamais écrits seuls (consigne 1003)', () => {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-core', 'extraireDonneesCV.js'), 'utf8'), ctx);
  ctx.savoirsDeLaPersonne = () => ['Gestes de premiers secours'];
  ctx.obtenirSavoirs = () => ['Gestes de premiers secours', 'Protocoles de soins'];
  const c = ctx.extraireDonneesCV({ metierCible: 'Aide-soignant' }).competences;
  assert.deepEqual(JSON.parse(JSON.stringify(c.savoirs)), ['Gestes de premiers secours']);
});
