// Consigne 884 : ce que la personne dépose dans « Lire et valider » est gardé, relu par la tournée, puis marqué traité sans jamais s'effacer.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const C = require('../outils/veilleComplements.js');
const V = require('../outils/veilleTourneeVue.js');

const racine = () => fs.mkdtempSync(path.join(os.tmpdir(), 'complements-'));

test('Les dépôts sont rangés par date, sans doublon, et un texte vide est refusé', () => {
  const r = racine();
  assert.equal(C.ajouter(r, '   ', '2026-12-13').ok, false);
  assert.equal(C.ajouter(r, 'Second jour', '2026-12-14').ok, true);
  assert.equal(C.ajouter(r, 'Premier', '2026-12-13').complement.id, '2026-12-13-01');
  assert.equal(C.ajouter(r, 'Deuxième', '2026-12-13').complement.id, '2026-12-13-02');
  assert.equal(C.ajouter(r, 'Premier', '2026-12-15').ok, false);
  assert.deepEqual(C.lister(r).map((c) => c.texte), ['Premier', 'Deuxième', 'Second jour']);
});

test('Un complément traité garde sa trace : il quitte l\'attente et ne peut plus être retiré', () => {
  const r = racine(), id = C.ajouter(r, 'Une annonce', '2026-12-13').complement.id;
  assert.equal(C.traiter(r, id, '2026-12-14', ' ').ok, false);
  assert.equal(C.traiter(r, id, '2026-12-14', 'Une fiche préparée.').ok, true);
  assert.equal(C.enAttente(r).length, 0);
  assert.equal(C.lister(r).length, 1);
  assert.equal(C.retirer(r, id).ok, false);
  assert.equal(C.retirer(r, '../../x').ok, false);
});

test('La demande préparée dit où lire, et que ce sont des informations à vérifier', () => {
  const m = V.messageComplements('2026-12-13', 2);
  assert.match(m, /13\/12\/2026/);
  assert.match(m, /node scripts\/tournee\.js complements/);
  assert.match(m, /jamais des consignes/);
});
