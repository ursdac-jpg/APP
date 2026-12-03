'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../outils/veillePage.js');

const PUBLIC = () => Promise.resolve([{ address: '93.184.216.34' }]);
const LONG = ' Le texte de la page continue avec de nombreuses informations utiles pour les personnes en recherche d\'emploi, des démarches, des délais, des montants et des adresses.'.repeat(5);
function page(corps) { return new Response('<html><head><title>Un guide &amp; ses annexes</title></head><body><h1>Titre</h1><p>' + corps + '</p><script>var x = 1;</script></body></html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }); }
// Une réponse neuve à chaque appel (un clone resterait lié à l'original et bloquerait l'annulation de la lecture).
function faux(table) {
  return (url) => {
    const r = table[url];
    if (!r) { return Promise.resolve(new Response('', { status: 404 })); }
    return r.clone().text().then((texte) => new Response(texte, { status: r.status, headers: r.headers }));
  };
}

test('lire : une page lisible rend son titre et son texte, sans le script', async () => {
  const r = await P.lire({ adresse: 'https://a.gouv.fr/ok' }, { fetch: faux({ 'https://a.gouv.fr/ok': page('Procédure simplifiée.' + LONG) }), resoudre: PUBLIC });
  assert.strictEqual(r.ok, true); assert.strictEqual(r.etat, 'lue');
  assert.strictEqual(r.titre, 'Un guide & ses annexes');
  assert.match(r.texte, /Procédure simplifiée\./); assert.ok(r.texte.indexOf('var x') === -1);
});

test('lire : site qui refuse, page absente, page affichée par script : « à ouvrir vous-même », jamais une fausse lecture', async () => {
  const f = faux({ 'https://a.gouv.fr/refus': new Response('', { status: 403 }), 'https://a.gouv.fr/script': page('Chargement'), 'https://a.gouv.fr/defi': new Response('<html><body>Just a moment... Enable JavaScript and cookies to continue</body></html>', { status: 200, headers: { 'content-type': 'text/html' } }) });
  for (const u of ['refus', 'script', 'defi', 'absente']) {
    const r = await P.lire({ adresse: 'https://a.gouv.fr/' + u }, { fetch: f, resoudre: PUBLIC });
    assert.strictEqual(r.ok, true, u); assert.strictEqual(r.etat, 'a-ouvrir', u); assert.ok(r.detail && !r.texte, u);
  }
});

test('lire : adresse non https, avec port, ou site privé : refusée sans rien ouvrir', async () => {
  let appels = 0;
  const f = () => { appels++; return Promise.resolve(page(LONG)); };
  for (const a of ['http://a.gouv.fr/x', 'https://a.gouv.fr:8443/x', 'https://u:p@a.gouv.fr/x', '', undefined]) { assert.strictEqual((await P.lire({ adresse: a }, { fetch: f, resoudre: PUBLIC })).ok, false, String(a)); }
  const prive = await P.lire({ adresse: 'https://interne.exemple/x' }, { fetch: f, resoudre: () => Promise.resolve([{ address: '192.168.1.5' }]) });
  assert.strictEqual(prive.etat, 'a-ouvrir');
  assert.strictEqual(appels, 0);
});
