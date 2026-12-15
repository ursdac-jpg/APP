'use strict';
const test = require('node:test'), assert = require('node:assert');
const { manques } = require('../scripts/rappelsDiscussion.js');

test('une date de retour sans rappel « En discussion » est signalée, une seule fois par date', () => {
  const sujets = [{ titre: 'A', revoir: '2027-01-15' }, { titre: 'B', revoir: '2027-01-15' }, { titre: 'C', revoir: '2027-03-15' }];
  const taches = [{ titre: 'En discussion : C', date: '2027-03-15' }, { titre: 'Autre chose', date: '2027-01-15' }, { titre: 'En discussion : fait', date: '2027-01-15', faite: '2026-12-01' }];
  const m = manques(sujets, taches);
  assert.deepStrictEqual(m.map(g => g.date), ['2027-01-15']);
  assert.deepStrictEqual(m[0].sujets.map(s => s.titre), ['A', 'B']);
});
