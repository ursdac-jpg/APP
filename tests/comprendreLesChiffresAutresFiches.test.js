'use strict';
// Consigne 1026 (21/12/2026) : les chiffres du module remontent dans « ce qui bouge », trois repères sont ajoutés
// (voiture, RSA et prime d'activité, loyers) et chaque chiffre affiché a une vérification programmée.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
require('./_domStub').installerStubDom();
const M = require('../modules/comprendre-les-chiffres/index.js');

const racine = path.join(__dirname, '..');
const contenu = path.join(racine, 'modules', 'comprendre-les-chiffres', 'contenu');
const lire = (f) => M._comprendreLesChiffresParserFiches(fs.readFileSync(path.join(contenu, f), 'utf8'));
const FICHIERS = M.COMPRENDRE_LES_CHIFFRES_FICHES_FICHIERS;
const docs = {};
M.COMPRENDRE_LES_CHIFFRES_FICHES_DOCS.forEach((k) => { docs[k] = lire(FICHIERS[k]); });
const fiches = M.comprendreLesChiffresConstruireFiches({ docs }, '2026-12-21');
const une = (id) => fiches.filter((f) => f.id === id)[0];
const ATTENDUES = ['niveau-vie', 'salaires-territoires', 'medecins', 'habitants', 'secteurs', 'temps-partiel', 'demandeurs-profil', 'entreprises', 'voiture', 'rsa-prime', 'loyers', 'indemnisation', 'apprentis', 'pouvoir-achat', 'europe-smic', 'smic-beneficiaires'];

test('les seize fiches sont construites à partir des fichiers du module', () => {
  assert.deepEqual(fiches.map((f) => f.id).sort(), ATTENDUES.slice().sort());
});

test('chaque fiche explique son chiffre, avec un tableau, une source cliquable et un sujet nommé', () => {
  fiches.forEach((f) => {
    assert.ok(M.COMPRENDRE_LES_CHIFFRES_FICHES_DOCS && f.cadre && f.titre && f.quiSert && f.note && f.ancre && f.vers.libelle && f.vers.aide, f.id);
    Object.keys(f.par).forEach((t) => {
      const p = f.par[t];
      assert.ok(p.bref && p.rows.length && p.plus.length >= 2, f.id + ' / ' + t);
      assert.ok(p.sources.length && p.sources.every((s) => /^https:\/\//.test(s.url)), f.id + ' / ' + t + ' : source sans lien');
      const texte = [f.titre, f.quiSert, f.note, p.bref].concat(p.plus, p.rows.map((r) => r.join(' '))).join(' ');
      assert.ok(!/[—–]|\bIA\b|undefined|NaN|\bnull\b|\[object/.test(texte), f.id + ' / ' + t + ' : ' + texte);
    });
  });
});

test('seuls les trois repères nouveaux sont datés du 21/12/2026', () => {
  assert.deepEqual(fiches.filter((f) => f.date === '2026-12-21').map((f) => f.id).sort(), ['loyers', 'rsa-prime', 'voiture']);
});

test('un fichier sans vraie date de vérification n’est pas montré', () => {
  const sans = Object.assign({}, docs, { loyers: Object.assign({}, docs.loyers, { verifie_le: 'a-valider' }) });
  assert.ok(!M.comprendreLesChiffresConstruireFiches({ docs: sans }, '2026-12-21').some((f) => f.id === 'loyers'));
});

test('les repères : Dordogne, Haute-Vienne et France se lisent dans les fichiers', () => {
  ['voiture', 'rsa-prime'].forEach((id) => assert.deepEqual(une(id).territoires, ['dordogne', 'haute-vienne', 'france'], id));
  assert.deepEqual(une('loyers').territoires, ['dordogne', 'haute-vienne']);
  assert.ok(une('loyers').par.dordogne.rows.some((r) => /^Périgueux, petit logement/.test(r[0]) && /par mois/.test(r[1])));
  assert.ok(une('loyers').par['haute-vienne'].rows.every((r) => !/Périgueux|Bergerac/.test(r[0])), 'jamais les villes de l’autre département');
  assert.ok(une('rsa-prime').par.dordogne.rows.some((r) => /prime d’activité/.test(r[0])));
});

test('les cartes « prime d’activité » et « loyers » du portrait se dessinent', () => {
  const p = M._comprendreLesChiffresPrimeCarte(docs.primeActivite, 'Dordogne');
  assert.match(p, /carte-portrait-prime/);
  assert.match(p, /Foyers, fin 2025/);
  const l = M._comprendreLesChiffresLoyersCarte(docs.loyers, '87', 'Haute-Vienne');
  assert.match(l, /carte-portrait-loyers/);
  assert.match(l, /Limoges/);
  assert.ok(!/Bergerac|undefined|NaN/.test(l));
});

test('chaque fichier de chiffres montré dans « ce qui bouge » a une vérification programmée (consigne 1026)', () => {
  const taches = JSON.parse(fs.readFileSync(path.join(racine, 'outils', 'taches_programmees.json'), 'utf8')).taches;
  const cites = taches.map((t) => (t.fichiers || []).join(' ')).join(' ');
  // Le digest trimestriel le plus récent, les trois fichiers de la première heure, puis tous les fichiers des autres fiches.
  const digest = fs.readdirSync(contenu).filter((n) => /^\d{4}-\d{2}\.md$/.test(n)).sort().pop();
  [digest, 'smic-inflation.json', 'bmo-metiers.json', FICHIERS.salairesFrance].concat(M.COMPRENDRE_LES_CHIFFRES_FICHES_DOCS.map((k) => FICHIERS[k]))
    .forEach((f) => assert.ok(cites.indexOf(f) !== -1, f + ' : aucune vérification programmée dans outils/taches_programmees.json'));
});

test('les deux repères sur l’emploi en France : la fiche et la carte lisent le même fichier (consigne 1202)', () => {
  assert.match(une('indemnisation').par.tous.bref, /fin 2025, sur 100 personnes inscrites à France Travail, 57 /);
  assert.ok(!/décembre décembre/.test(JSON.stringify(une('indemnisation'))));
  assert.match(une('apprentis').par.tous.bref, /, 61 avaient un emploi salarié/);
  assert.equal(une('indemnisation').date, '2026-12-30');
  const cartes = M._comprendreLesChiffresEmploiCartes(docs.indemnisation, docs.apprentis);
  assert.match(cartes, /carte-indemnisation/);
  assert.match(cartes, /carte-apprentis/);
  assert.ok(!/undefined|NaN|null/.test(cartes));
  assert.equal(M._comprendreLesChiffresEmploiCartes(null, null), '');
});
