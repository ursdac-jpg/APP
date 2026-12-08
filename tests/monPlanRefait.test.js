const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// « Mon plan » refait : une action reprise mot pour mot reste cochée (consigne 728, 08/12/2026).
test('plan refait : les actions déjà cochées le restent, les nouvelles non', () => {
  const ctx = { console: console, module: { exports: {} } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'modules/mon-plan/logique.js'), 'utf8'), ctx);
  const resultat = vm.runInContext(
    'mplPreparable = function () { return { ok: true }; }; _mplQ = function () { return { temps: "" }; }; _mplLu = function () { return {}; };' +
    'mplActionsParSemaine = function () { return 3; }; mplSourcesRetenues = function () { return []; }; mplSignature = function () { return ""; };' +
    'var etat = {};' +
    'mplPoserPlan(etat, { semaines: [["Appeler la mairie", "Relire mon CV"]] }, {}, "2026-12-08");' +
    'mplCocherFait(etat, 0, 1, true);' +
    'mplPoserPlan(etat, { semaines: [["Chercher une offre", "Relire mon CV"]] }, {}, "2026-12-09");' +
    'JSON.stringify([mplEstFait(etat, 0, 0), mplEstFait(etat, 0, 1)])', ctx);
  assert.equal(resultat, '[false,true]');
});
