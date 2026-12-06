// Dates par module (modules/session-dates/datesModules.js) : la date du jour est notée quand l'état d'un module change, jamais autrement.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const D = require('../modules/session-dates/datesModules.js');

test('un module qui apparaît reçoit la date du jour ; territoire est ignoré', () => {
  const r = D.dmCalculer({ monPlan: { a: 1 }, territoire: { departement: '87' }, ats: null }, null, '2026-12-04');
  assert.deepEqual(r.dates, { monPlan: '2026-12-04' });
  assert.deepEqual(Object.keys(r.empreintes), ['monPlan']);
});

test('état inchangé : la date reste celle du premier passage', () => {
  const e = { monPlan: { a: 1 } };
  const p1 = D.dmCalculer(e, null, '2026-12-01');
  const p2 = D.dmCalculer(e, p1, '2026-12-04');
  assert.equal(p2.dates.monPlan, '2026-12-01');
});

test('état modifié : la date du jour est notée, les autres modules gardent la leur', () => {
  const p1 = D.dmCalculer({ monPlan: { a: 1 }, ats: { b: 1 } }, null, '2026-12-01');
  const p2 = D.dmCalculer({ monPlan: { a: 2 }, ats: { b: 1 } }, p1, '2026-12-04');
  assert.equal(p2.dates.monPlan, '2026-12-04');
  assert.equal(p2.dates.ats, '2026-12-01');
});

test('un module vidé perd sa date', () => {
  const p1 = D.dmCalculer({ monPlan: { a: 1 } }, null, '2026-12-01');
  const p2 = D.dmCalculer({ monPlan: null }, p1, '2026-12-04');
  assert.deepEqual(p2.dates, {});
});

test('importation : les dates du fichier sont gardées, l\'import ne change rien, une date absente reste inconnue', () => {
  const etats = { monPlan: { a: 1 }, ats: { b: 1 } };
  const r = D.dmRestaurer({ monPlan: '2026-11-20' }, etats);
  assert.deepEqual(r.dates, { monPlan: '2026-11-20' });
  const suite = D.dmCalculer(etats, r, '2026-12-04');
  assert.deepEqual(suite.dates, { monPlan: '2026-11-20' });   // ats : toujours « date non connue »
});

test('un fichier abîmé ou trafiqué : dates fausses, clés étrangères, mauvais types sont ignorés', () => {
  const etats = { monPlan: { a: 1 } };
  assert.deepEqual(D.dmRestaurer('x', etats).dates, {});
  assert.deepEqual(D.dmRestaurer([1], etats).dates, {});
  assert.deepEqual(D.dmRestaurer({ monPlan: '2026-13-45' }, etats).dates, {});
  assert.deepEqual(D.dmRestaurer({ monPlan: '04/12/2026' }, etats).dates, {});
  assert.deepEqual(D.dmRestaurer({ monPlan: 5, inconnu: '2026-11-20', constructor: '2026-11-20' }, etats).dates, {});
  assert.deepEqual(D.dmCalculer(etats, { dates: 'x', empreintes: 5 }, 'nimportequoi').dates.monPlan, D.dmDateDuJour());
});

test('format : AAAA-MM-JJ en interne, jj/mm/aaaa à l\'écran', () => {
  assert.equal(D.dmDateDuJour(new Date(2026, 11, 4)), '2026-12-04');
  assert.equal(D.dmDateFrancaise('2026-12-04'), '04/12/2026');
  assert.equal(D.dmDateFrancaise('n importe quoi'), '');
  assert.equal(D.dmDateValide('2026-02-30'), false);
});

test('branchement dans js/app.js : sauvegarde, restauration, importation et changement de page', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(idx, /modules\/session-dates\/datesModules\.js/);
  assert.match(app, /datesModules: majDatesModules\(\)/);
  assert.equal((app.match(/restaurerDatesModulesDepuisSauvegarde\(/g) || []).length, 3);   // définition + restauration locale + importation de la disquette
  assert.match(app, /function naviguerVers\(route, sansHistorique\) \{\s*\n\s*majDatesModules\(\);/);
  // « Vos documents » : la date du dossier suit la même règle que la disquette (peutExporterSession), jamais une seconde définition de « a un travail ».
  assert.match(app, /etats\.vosDocuments = _dossierAUnTravail\(\)/);
  assert.match(app, /function peutExporterSession\(\) \{[\s\S]{0,600}?return _dossierAUnTravail\(\);/);
});
