'use strict';
// Consigne 749 : relecture élargie. Un numéro non retrouvé sur les pages habituelles est cherché sur les adresses de la source de la fiche
// (la page doit porter le nom) puis sur quatre autres pages au plus du même site. Aucun accès à Internet (faux réseau).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const C = require('../outils/veilleControle.js');
const { creerControleSas, tachesDeCarte } = require('../outils/veilleControleSas.js');

const PUBLIC = function () { return Promise.resolve([{ address: '93.184.216.34' }]); };
function html(corps) { return new Response(corps, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }); }

test('liensComplementaires : même site, https, au plus quatre, sans fichier ni page déjà lue ni autre site', () => {
  const h = '<a href="/agences">Nos agences</a><a href="/doc.pdf">contact</a><a href="https://autre.fr/contact">contact</a><a href="/mentions-legales">Mentions légales</a><a href="/contact">Contact</a>'
    + '<a href="/magasins">Magasins</a><a href="/horaires">Horaires</a><a href="/nous-trouver">Nous trouver</a><a href="/produits">Produits</a>';
  assert.deepStrictEqual(C.liensComplementaires(h, 'https://s.fr/', ['https://s.fr/contact']),
    ['https://s.fr/agences', 'https://s.fr/mentions-legales', 'https://s.fr/magasins', 'https://s.fr/horaires']);
  assert.deepStrictEqual(C.liensComplementaires('<a href="http://s.fr/agences">agences</a>', 'https://s.fr/', []), [], 'http refusé');
});

test('tachesDeCarte : les adresses https de la source sont gardées (trois au plus), sauf annuaire officiel et répertoires de données ; sans adresse, aucune clé « sources »', () => {
  const t = tachesDeCarte({ id: 'a', nom: 'A', valeurs: { nom: 'A', commune: 'X', telephone: '05 53 00 00 01', site: 'https://a.fr', source: 'page https://a.fr/agences ; https://lannuaire.service-public.gouv.fr/x ; https://www.data.gouv.fr/d ; https://b.fr/c' } }, 'lieux');
  assert.deepStrictEqual(t.sources, ['https://a.fr/agences', 'https://b.fr/c']);
  assert.strictEqual('sources' in tachesDeCarte({ id: 'a', nom: 'A', valeurs: { nom: 'A', source: 'relevé à la main' } }, 'lieux'), false);
});

test('contrôle : un numéro absent des pages habituelles est retrouvé sur une autre page du site ou sur la page de la source (si elle porte le nom), avec l\u2019adresse de la page ; une page de plus n\u2019est lue qu\u2019une fois', async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'ctl-elargie-'));
  try {
    const appels = [];
    const f = function (url) {
      const u = String(url); appels.push(u);
      if (u === 'https://s.test/') { return Promise.resolve(html('<title>Garage Martin</title><a href="/agences">Nos agences</a>')); }
      if (u === 'https://s.test/agences') { return Promise.resolve(html('<body>Garage Martin : 05 53 00 00 01 et 05 53 00 00 03</body>')); }
      if (u === 'https://src.test/liste') { return Promise.resolve(html('<title>Liste</title><body>Garage Dupont 05 53 00 00 02</body>')); }
      if (u === 'https://src.test/sans-nom') { return Promise.resolve(html('<body>Autre entreprise 05 53 00 00 09</body>')); }
      return Promise.resolve(new Response('', { status: 404 }));
    };
    const lignes = [
      { id: 'martin', nom: 'Garage Martin', valeurs: { nom: 'Garage Martin', commune: '', telephone: '05 53 00 00 01', site: 'https://s.test/' } },
      { id: 'martin2', nom: 'Garage Martin 2', valeurs: { nom: 'Garage Martin', commune: '', telephone: '05 53 00 00 03', site: 'https://s.test/' } },
      { id: 'dupont', nom: 'Garage Dupont', valeurs: { nom: 'Garage Dupont', commune: '', telephone: '05 53 00 00 02', site: 'https://s.test/', source: 'liste https://src.test/liste' } },
      { id: 'sansnom', nom: 'Garage Bernard', valeurs: { nom: 'Garage Bernard', commune: '', telephone: '05 53 00 00 09', site: 'https://s.test/', source: 'https://src.test/sans-nom' } }
    ];
    const depot = { listerTerritoire: (n) => ({ ok: true, lignes: n === 'lieux' ? lignes : [] }) };
    const c = creerControleSas(dossier, depot, { fetch: f, resoudre: PUBLIC, maintenant: () => '2026-12-09T09:00:00' });
    assert.strictEqual(c.demarrer({ genre: 'registre', fichier: 'lieux', tout: true }).ok, true);
    await c.attendre();
    const r = c.etat({ genre: 'registre', fichier: 'lieux' }).resultats;
    assert.strictEqual(r.martin.numeros[0].trouve, true);
    assert.deepStrictEqual(r.martin.numeros[0].pageDePlus, { url: 'https://s.test/agences', genre: 'site' });
    assert.strictEqual(r.martin2.numeros[0].trouve, true);
    assert.strictEqual(r.dupont.numeros[0].trouve, true, 'sur la page de la source, qui porte le nom');
    assert.strictEqual(r.dupont.numeros[0].pageDePlus.genre, 'source');
    assert.strictEqual(r.sansnom.numeros[0].trouve, false, 'la page de la source ne porte pas le nom : jamais comptée');
    assert.strictEqual(appels.filter((u) => u === 'https://s.test/agences').length, 1, 'une même page n\u2019est lue qu\u2019une fois pour plusieurs fiches');
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
});
