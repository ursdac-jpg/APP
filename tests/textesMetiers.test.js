'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../data/metiers.js');
const { TEXTES_METIERS } = require('../data/textesMetiers.js');
const { aqQuotidien, aqPoints } = require('../modules/au-quotidien/logique.js');
const { CONTEXTES_ROME: K } = require('../data/contextesRome.js');

test('chaque texte simple porte le nom exact de la fiche de son code, et toutes ses parties', () => {
  Object.entries(TEXTES_METIERS).forEach(([code, t]) => {
    assert.ok(M.baseMetiers.some((m) => m.rome === code && m.nom === t.nom), code + ' : ' + t.nom);
    assert.equal(t.b.length, 3, code);
    assert.ok(t.t.length >= 2 && t.t.every((g) => g[0] && g[1].length), code);
    assert.ok(t.q && t.d.length >= 2, code);
  });
});

test('les textes simples : ni tiret long, ni « on », ni mot interdit', () => {
  // les noms officiels de métiers s’affichent tels quels, même avec le sigle (consigne 1099)
  const tout = JSON.stringify(TEXTES_METIERS, (cle, v) => (cle === 'nom' ? undefined : v));
  assert.ok(!/[—–]/.test(tout), 'tiret long');
  assert.ok(!/[ "’'«]on (a|est|peut|doit|va|voit|sait|attend)\b/i.test(tout), '« on »');
  assert.ok(!/-(t-)?on\b/i.test(tout), '« on » retourné');
  assert.ok(!/\bIA\b|facultatif/.test(tout));
});

test('les phrases simples remplacent les tâches, gardent leur petit titre et préparent des questions propres', () => {
  const f = require('../data/rome/fiche_F.js').FICHES_ROME_LETTRE.F1703;
  const Q = aqQuotidien(f, K, 'F1703', TEXTES_METIERS.F1703);
  assert.equal(Q.taches[0].g, 'Construire');
  assert.ok(Q.propres.length >= 2);
  const p = aqPoints(Q, { ['taches|' + Q.taches[0].t]: 'voir' });
  assert.ok(!/\.\s*»/.test(p.questions[0]), p.questions[0]);
  assert.ok(Q.lieux.length, 'les lieux restent ceux du ROME');
  assert.equal(aqQuotidien(f, K, 'F1703').propres.length, 0);
});
