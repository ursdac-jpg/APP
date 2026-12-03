'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { creerFin } = require('../outils/veilleFin.js');

test('la fin de parcours lit les fiches récentes du dépôt et dit si le fichier correspond au journal, sans rien écrire', () => {
  const racine = path.join(__dirname, '..');
  const fichier = path.join(racine, 'modules', 'comprendre-le-cadre', 'donnees', 'fiches-recentes.json');
  const avant = fs.readFileSync(fichier);
  const r = creerFin(racine).etat();
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.aJour, true, 'sinon : node scripts/genererFichesRecentes.js');
  assert.ok(Object.keys(r.recentes).length > 0);
  Object.keys(r.recentes).forEach((id) => assert.match(r.recentes[id], /^\d{4}-\d{2}-\d{2}$/));
  assert.ok(avant.equals(fs.readFileSync(fichier)), 'rien n\'est écrit');
});

test('fichier absent ou illisible : une erreur claire, pas de plantage', () => {
  const vide = fs.mkdtempSync(path.join(os.tmpdir(), 'fin-'));
  assert.strictEqual(creerFin(vide).etat().ok, false);
  const dos = path.join(vide, 'modules', 'comprendre-le-cadre', 'donnees'); fs.mkdirSync(dos, { recursive: true });
  fs.writeFileSync(path.join(dos, 'fiches-recentes.json'), '{pas du json');
  assert.strictEqual(creerFin(vide).etat().ok, false);
});
