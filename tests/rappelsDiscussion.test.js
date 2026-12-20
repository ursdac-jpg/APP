'use strict';
const test = require('node:test'), assert = require('node:assert');
const { manques, statutsDepasses } = require('../scripts/rappelsDiscussion.js');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');

test('une date de retour sans rappel « En discussion » est signalée, une seule fois par date', () => {
  const sujets = [{ titre: 'A', revoir: '2027-01-15' }, { titre: 'B', revoir: '2027-01-15' }, { titre: 'C', revoir: '2027-03-15' }];
  const taches = [{ titre: 'En discussion : C', date: '2027-03-15' }, { titre: 'Autre chose', date: '2027-01-15' }, { titre: 'En discussion : fait', date: '2027-01-15', faite: '2026-12-01' }];
  const m = manques(sujets, taches);
  assert.deepStrictEqual(m.map(g => g.date), ['2027-01-15']);
  assert.deepStrictEqual(m[0].sujets.map(s => s.titre), ['A', 'B']);
});

test('un statut « voté » ou « en discussion » dont la date d’application est passée est signalé (consigne 1012)', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'statuts-')), d = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu', 'balayage');
  fs.mkdirSync(d, { recursive: true });
  const carte = (titre, type, statut) => '### ' + titre + '\n\nType : ' + type + '\n\nStatut : ' + statut + '\n\n';
  fs.writeFileSync(path.join(d, '2026-12.md'), '## D\n\n' + carte('Passée', 'loi, application à compter du 2026-10-01.', 'voté le 2026-12-18') +
    carte('Plus tard', 'loi, en vigueur le 2027-01-01.', 'voté le 2026-12-18') + carte('Sans date', 'loi votée.', 'voté le 2026-12-18') +
    carte('Débat en retard', 'projet, en vigueur prévue le 2026-12-01.', 'en discussion') + carte('Déjà confirmée', 'décret, en vigueur le 2026-01-01.', 'confirmé le 2026-01-01'));
  assert.deepStrictEqual(statutsDepasses(racine, '2026-12-20').map(x => x.titre), ['Passée', 'Débat en retard']);
  assert.ok(statutsDepasses(racine, '2027-01-01').some(x => x.titre === 'Plus tard'));
  fs.rmSync(racine, { recursive: true, force: true });
});
