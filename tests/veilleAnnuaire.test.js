'use strict';
// Consigne 749 (étape 1) : le numéro d'une structure retrouvé dans l'annuaire officiel de l'administration. Aucun accès à Internet (faux réseau).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const A = require('../outils/veilleAnnuaire.js');
const { creerControleSas } = require('../outils/veilleControleSas.js');

const PUBLIC = function () { return Promise.resolve([{ address: '93.184.216.34' }]); };
function fiche(nom, tels, url) { return { nom: nom, telephone: tels === null ? null : JSON.stringify(tels.map(function (t) { return { valeur: t, description: '' }; })), url_service_public: url || 'https://lannuaire.service-public.gouv.fr/nouvelle-aquitaine/dordogne/abc' }; }
function faux(results) { return function (url) { const u = String(url); const m = /offset=(\d+)/.exec(u); const o = m ? +m[1] : 0; return Promise.resolve(new Response(JSON.stringify({ results: results.slice(o, o + 100) }), { status: 200 })); }; }

test('lireCommune : lit les fiches page par page, ne garde que les neuf derniers chiffres des numéros et les adresses de l\u2019annuaire officiel', async () => {
  const toutes = [];
  for (let i = 0; i < 130; i++) { toutes.push(fiche('Service ' + i, ['05 53 00 00 ' + String(i % 100).padStart(2, '0')])); }
  toutes.push(fiche('Sans numéro', null)); toutes.push(fiche('Autre site', ['+33 5 53 11 22 33'], 'https://pirate.test/x'));
  const lues = await A.lireCommune('24322', { fetch: faux(toutes), ecart: 0 });
  assert.strictEqual(lues.length, 132, 'deux pages lues');
  assert.deepStrictEqual(lues[0].tels, ['553000000']);
  assert.deepStrictEqual(lues[130].tels, [], 'sans numéro : liste vide');
  assert.strictEqual(lues[131].url, '', 'une adresse qui n\u2019est pas celle de l\u2019annuaire officiel est écartée');
  assert.deepStrictEqual(lues[131].tels, ['553112233']);
});

test('lireCommune : code illisible, annuaire qui ne répond pas ou réponse cassée : null, jamais d\u2019erreur', async () => {
  assert.strictEqual(await A.lireCommune('pas un code', { fetch: faux([]) }), null);
  assert.strictEqual(await A.lireCommune('24322', { fetch: function () { return Promise.resolve(new Response('', { status: 500 })); }, ecart: 0 }), null);
  assert.strictEqual(await A.lireCommune('24322', { fetch: function () { return Promise.reject(new Error('réseau')); }, ecart: 0 }), null);
  assert.strictEqual(await A.lireCommune('24322', { fetch: function () { return Promise.resolve(new Response('pas du json', { status: 200 })); }, ecart: 0 }), null);
});

test('preuveAnnuaire : « nom » si le même numéro a un nom en commun, « commune » sinon, rien si le numéro est absent', () => {
  const fiches = [
    { nom: 'France services - Nontron', tels: ['553562000'], url: 'https://lannuaire.service-public.gouv.fr/a' },
    { nom: 'Centre d\u2019information et d\u2019orientation - Périgueux', tels: ['553356500'], url: '' },
    { nom: 'Mission locale pour l\u2019insertion des jeunes', tels: ['553000111'], url: '' },
    { nom: 'Point info famille', tels: ['555000222'], url: '' }
  ];
  const r = A.preuveAnnuaire({ nom: 'France Services Nontron', commune: 'Nontron' }, ['05 53 56 20 00', '09 99 99 99 99'], fiches);
  assert.strictEqual(r[0].force, 'nom', 'deux mots communs (france, services) même s\u2019ils sont courants');
  assert.strictEqual(r[1], null);
  assert.strictEqual(A.preuveAnnuaire({ nom: 'CIO de Périgueux', commune: 'Périgueux' }, ['05 53 35 65 00'], fiches)[0].force, 'nom', 'le sigle CIO');
  assert.strictEqual(A.preuveAnnuaire({ nom: 'Maison de l\u2019emploi', commune: 'Sarlat' }, ['05 53 00 01 11'], fiches)[0].force, 'commune', 'même numéro, autre nom : seulement signalé');
  assert.strictEqual(A.preuveAnnuaire({ nom: 'Union des associations familiales', commune: 'Limoges' }, ['05 55 00 02 22'], fiches)[0].force, 'commune');
  const prefecture = [{ nom: 'Direction des sécurités - Haute-Vienne', tels: ['555441800'], url: '' }];
  assert.strictEqual(A.preuveAnnuaire({ nom: 'Préfecture de la Haute-Vienne', commune: 'Limoges' }, ['05 55 44 18 00'], prefecture)[0].force, 'commune', 'un nom de département en commun ne prouve rien');
  assert.deepStrictEqual(A.preuveAnnuaire({ nom: 'X', commune: 'Y' }, ['32 30', ''], fiches), [null, null], 'numéro trop court ou vide : jamais de preuve');
});

test('contrôle d\u2019un registre de structures : un numéro absent des pages mais présent dans l\u2019annuaire officiel (même nom) est compté retrouvé, un numéro sous un autre nom est signalé sans être compté', async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'ctl-ann-'));
  try {
    const contenu = path.join(dossier, 'modules', 'mon-territoire', 'contenu');
    fs.mkdirSync(contenu, { recursive: true });
    fs.writeFileSync(path.join(contenu, 'communes-24.txt'), '# test\n24322 | Périgueux | 24000 | 200000000 | CA test\n');
    const appels = [];
    const f = function (url) {
      const u = String(url); appels.push(u);
      if (u.indexOf('api-lannuaire') !== -1) { return faux([fiche('Caisse d\u2019allocations familiales - Périgueux', ['05 53 00 00 01']), fiche('Autre service', ['05 53 00 00 02'])])(u); }
      return Promise.resolve(new Response('<title>CAF de la Dordogne et Association des amis</title><body>rien</body>', { status: 200, headers: { 'content-type': 'text/html' } }));
    };
    const lignes = [
      { id: 'caf', nom: 'CAF', valeurs: { nom: 'CAF de la Dordogne', commune: 'Périgueux', telephone: '05 53 00 00 01', site: 'https://caf.test/' } },
      { id: 'asso', nom: 'Asso', valeurs: { nom: 'Association des amis', commune: 'Périgueux', telephone: '05 53 00 00 02', site: 'https://asso.test/' } },
      { id: 'ailleurs', nom: 'Ailleurs', valeurs: { nom: 'CAF de la Dordogne', commune: 'Commune inconnue', telephone: '05 53 00 00 01', site: 'https://ailleurs.test/' } }
    ];
    const depot = { listerTerritoire: (n) => ({ ok: true, lignes: n === 'lieux' ? lignes : [] }) };
    const c = creerControleSas(dossier, depot, { fetch: f, resoudre: PUBLIC, maintenant: () => '2026-12-09T09:00:00' });
    assert.strictEqual(c.demarrer({ genre: 'registre', fichier: 'lieux', tout: true }).ok, true);
    await c.attendre();
    const r = c.etat({ genre: 'registre', fichier: 'lieux' }).resultats;
    assert.strictEqual(r.caf.numeros[0].trouve, true);
    assert.strictEqual(r.caf.numeros[0].annuaire.force, 'nom');
    assert.strictEqual(r.caf.verdict, 'complet', 'le site répond avec le nom et le numéro est dans l\u2019annuaire');
    assert.strictEqual(r.asso.numeros[0].trouve, false, 'autre nom : pas compté');
    assert.strictEqual(r.asso.numeros[0].annuaire.force, 'commune');
    assert.strictEqual(r.asso.verdict, 'partiel');
    assert.strictEqual(r.ailleurs.numeros[0].trouve, false, 'commune absente des fichiers : l\u2019annuaire n\u2019est pas interrogé');
    assert.strictEqual(r.ailleurs.numeros[0].annuaire, undefined);
    assert.strictEqual(appels.filter((u) => u.indexOf('api-lannuaire') !== -1).length, 1, 'une seule lecture de l\u2019annuaire pour une même commune');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});

test('contrôle d\u2019un registre d\u2019employeurs : l\u2019annuaire officiel n\u2019est jamais interrogé', async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'ctl-ann2-'));
  try {
    const contenu = path.join(dossier, 'modules', 'mon-territoire', 'contenu');
    fs.mkdirSync(contenu, { recursive: true });
    fs.writeFileSync(path.join(contenu, 'communes-24.txt'), '# test\n24322 | Périgueux | 24000 | 200000000 | CA test\n');
    const appels = [];
    const f = function (url) { appels.push(String(url)); return Promise.resolve(new Response('<title>Garage</title>', { status: 200, headers: { 'content-type': 'text/html' } })); };
    const depot = { listerTerritoire: (n) => ({ ok: true, lignes: n === 'employeurs' ? [{ id: 'g', nom: 'Garage', valeurs: { nom: 'Garage', telephone: '05 53 00 00 01', site: 'https://garage.test/' }, etabs: [{ commune: 'Périgueux', adresse: '', telephone: '' }] }] : [] }) };
    const c = creerControleSas(dossier, depot, { fetch: f, resoudre: PUBLIC, maintenant: () => '2026-12-09T09:00:00' });
    c.demarrer({ genre: 'registre', fichier: 'employeurs', tout: true });
    await c.attendre();
    assert.strictEqual(appels.filter((u) => u.indexOf('api-lannuaire') !== -1).length, 0);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});
