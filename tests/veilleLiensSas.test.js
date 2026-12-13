'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('../outils/veilleLiensSas.js');

test('corrections de liens : l’adresse entière est remplacée, jamais le début d’une plus longue', () => {
  const t = 'a https://a.fr, b https://a.fr/page, c https://a.fr. d https://a.fr.be e (https://a.fr)';
  assert.equal(S.remplacer(t, 'https://a.fr', 'https://b.fr'), 'a https://b.fr, b https://a.fr/page, c https://b.fr. d https://a.fr.be e (https://b.fr)');
});

test('corrections de liens : le sas garde, remplace et écarte', () => {
  let r = S.appliquer('', [{ op: 'ajouter', ancienne: 'https://a.fr', nouvelle: 'https://b.fr', pourquoi: 'Le site a | bougé' }], '2026-12-13');
  assert.equal(r.ok, true);
  const l = S.lire(r.texte);
  assert.equal(l.length, 1);
  assert.equal(l[0].pourquoi, 'Le site a bougé');
  r = S.appliquer(r.texte, [{ op: 'ajouter', ancienne: 'https://a.fr', nouvelle: 'https://c.fr' }], '2026-12-13');
  assert.equal(S.lire(r.texte).length, 1);
  assert.equal(S.lire(r.texte)[0].nouvelle, 'https://c.fr');
  assert.equal(S.lire(S.appliquer(r.texte, [{ op: 'retirer', id: l[0].id }], '2026-12-13').texte).length, 0);
  assert.equal(S.appliquer('', [{ op: 'ajouter', ancienne: 'https://a.fr', nouvelle: 'http://b.fr' }], '2026-12-13').ok, false);
});

test('corrections de liens : remplacée dans le registre des adresses et dans les registres, avec la fiche structure signalée', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'liens-'));
  const ecrire = (rel, t) => { fs.mkdirSync(path.dirname(path.join(racine, rel)), { recursive: true }); fs.writeFileSync(path.join(racine, rel), t); };
  ecrire('modules/comprendre-le-cadre/liens-verifies.txt', '# entête\nsite-a | https://a.fr | 2026-01-01 | national\n');
  ecrire('modules/mon-territoire/contenu/employeurs.txt', '# entête\nmaison-a | Maison A | https://a.fr | x\n');
  const c = S.corriger(racine, [{ id: 'l1', ancienne: 'https://a.fr', nouvelle: 'https://b.fr' }, { id: 'l2', ancienne: 'https://absent.fr', nouvelle: 'https://b.fr' }], '2026-12-13',
    (rel) => { try { return fs.readFileSync(path.join(racine, rel), 'utf8'); } catch (e) { return null; } });
  assert.match(c.textes['modules/comprendre-le-cadre/liens-verifies.txt'], /site-a \| https:\/\/b\.fr \| 2026-12-13 \| national/);
  assert.match(c.textes['modules/mon-territoire/contenu/employeurs.txt'], /https:\/\/b\.fr/);
  assert.deepEqual(c.registres, { 'employeurs:maison-a': true });
  assert.deepEqual(c.introuvables, ['l2']);
  fs.rmSync(racine, { recursive: true, force: true });
});
