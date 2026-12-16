// La barre de chargement de l'outil de veille (outils/veilleChargement.js) : « Tout est chargé » seulement quand tout a réellement répondu.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../outils/veilleChargement.js');

const OUTILS = path.join(__dirname, '..', 'outils');
const lire = (n) => fs.readFileSync(path.join(OUTILS, n), 'utf8');
const chemins = [].concat(...C.ELEMENTS.map((e) => e.chemins));

function ouverture(sauf) {
  let t = 1000;
  const s = C.creerSuivi(() => t);
  s.pageChargee(true, true);
  chemins.filter((c) => c !== sauf).forEach((c) => { s.revenir(s.partir(c, '{}'), true); });
  return { s, avancer: (ms) => { t += ms; } };
}

test('barre : chaque lecture attendue existe encore dans la page et dans le serveur', () => {
  const page = lire('veille.html') + lire('veilleTourneeVue.js');
  const serveur = lire('serveur_veille.js');
  chemins.concat(Object.keys(C.SUITES)).forEach((c) => {
    assert.ok(page.indexOf("'" + c + "'") !== -1, 'la page ne demande plus ' + c);
    assert.ok(serveur.indexOf("'" + c + "'") !== -1, 'le serveur ne connaît pas ' + c);
  });
});

test('barre : le module est chargé avant tous les autres scripts, et servi par le serveur', () => {
  const html = lire('veille.html');
  assert.strictEqual(/<script[^>]*>/.exec(html)[0], '<script src="veilleChargement.js">');
  assert.ok(require('../outils/serveur_veille.js').FICHIERS['/veilleChargement.js']);
});

test('barre : « Tout est chargé » attend la dernière réponse, y compris une demande enchaînée', () => {
  const { s } = ouverture('/api/taches/lire');
  assert.strictEqual(s.etat().phase, 'chargement');
  assert.deepStrictEqual(s.etat().manquants, ['Les tâches programmées']);
  const taches = s.partir('/api/taches/lire', '{}');
  const suite = s.partir('/api/fichessas/lire', '{"texte":"x"}');
  s.revenir(taches, true);
  assert.strictEqual(s.etat().phase, 'chargement', 'une demande est encore en cours');
  s.revenir(suite, true);
  assert.strictEqual(s.etat().phase, 'complet');
  assert.match(C.textes(s.etat()).titre, /Tout est chargé/);
});

test('barre : une lecture ratée est nommée, et jamais « Tout est chargé »', () => {
  const { s } = ouverture('/api/taches/lire');
  s.revenir(s.partir('/api/taches/lire', '{}'), false);
  const x = s.etat();
  assert.strictEqual(x.phase, 'incomplet');
  assert.deepStrictEqual(x.rates, ['Les tâches programmées']);
  assert.match(C.textes(x).sous, /Pas chargé : les tâches programmées\./);
  assert.doesNotMatch(C.textes(x).titre, /Tout est chargé/);
});

test('barre : une réponse qui ne vient pas, une erreur dans la page ou un fichier absent empêchent « Tout est chargé »', () => {
  const lente = ouverture('/api/passages/lire').s;
  lente.delaiDepasse();
  assert.strictEqual(lente.etat().phase, 'long');
  lente.revenir(lente.partir('/api/passages/lire', '{}'), true);
  assert.strictEqual(lente.etat().phase, 'complet', 'la réponse finit par arriver');

  const cassee = C.creerSuivi(() => 0);
  cassee.erreurPage('boum');
  cassee.pageChargee(true, true);
  chemins.forEach((c) => { cassee.revenir(cassee.partir(c, '{}'), true); });
  assert.strictEqual(cassee.etat().phase, 'incomplet');

  const sansFiches = C.creerSuivi(() => 0);
  sansFiches.pageChargee(false, true);
  chemins.forEach((c) => { sansFiches.revenir(sansFiches.partir(c, '{}'), true); });
  assert.strictEqual(sansFiches.etat().phase, 'incomplet');
  assert.deepStrictEqual(sansFiches.etat().rates, ['Les fiches']);
});

test('barre : après l’ouverture, une relecture courte ne clignote pas, une longue ou une publication s’annonce', () => {
  const { s, avancer } = ouverture();
  const courte = s.partir('/api/changements/lister', '{}');
  assert.strictEqual(s.etat().phase, 'complet');
  s.revenir(courte, true);
  assert.strictEqual(s.etat().phase, 'complet');
  const longue = s.partir('/api/changements/lister', '{}');
  avancer(C.SEUIL_AFFICHAGE);
  assert.strictEqual(s.etat().phase, 'actualisation');
  s.revenir(longue, true);
  assert.strictEqual(s.etat().phase, 'actualise');
  const publication = s.partir('/api/publier', '{}');
  assert.strictEqual(s.etat().phase, 'enregistrement');
  s.basePerimee();
  s.revenir(publication, true);
  assert.strictEqual(s.etat().phase, 'recharger');
});

test('barre : une panne après l’ouverture est dite, et s’efface quand la même demande répond de nouveau', () => {
  const { s } = ouverture();
  s.revenir(s.partir('/api/territoire/lister', '{"fichier":"lieux"}'), false);
  s.revenir(s.partir('/api/territoire/lister', '{"fichier":"offres"}'), true);
  assert.strictEqual(s.etat().phase, 'echec', 'la réussite d’une autre demande n’efface pas la panne');
  s.revenir(s.partir('/api/territoire/lister', '{"fichier":"lieux"}'), true);
  assert.notStrictEqual(s.etat().phase, 'echec');
});

test('barre : « ok: false » est un échec pour une lecture, pas pour une publication refusée', () => {
  assert.strictEqual(C.reponseBonne('/api/taches/lire', true, { ok: false }), false);
  assert.strictEqual(C.reponseBonne('/api/publier', true, { ok: false }), true);
  assert.strictEqual(C.reponseBonne('/api/publier', false, { ok: false }), false);
});

test('lectures : la même lecture en route ne part qu’une fois, et chacun reçoit sa réponse', async () => {
  const parties = [];
  const demander = C.creerPartage((adresse, options) => { parties.push(adresse + ' ' + options.body); return Promise.resolve(new Response('{"ok":true}')); });
  const corps = { body: '{"fichier":"lieux"}' };
  const [a, b] = await Promise.all([demander('/api/territoire/lister', corps), demander('/api/territoire/lister', corps), demander('/api/territoire/lister', { body: '{"fichier":"offres"}' })]);
  assert.strictEqual(parties.length, 2, 'une par fichier demandé');
  assert.deepStrictEqual([await a.json(), await b.json()], [{ ok: true }, { ok: true }]);
  await demander('/api/territoire/lister', corps);
  assert.strictEqual(parties.length, 3, 'une fois revenue, la lecture repart au serveur');
});

test('lectures : après une écriture, une relecture repart au serveur même si l’ancienne est encore en route', async () => {
  const parties = [], liberer = [];
  const demander = C.creerPartage((adresse) => { parties.push(adresse); return new Promise((ok) => liberer.push(() => ok(new Response('{}')))); });
  const avant = demander('/api/changements/lister', { body: '{}' });
  const ecriture = demander('/api/publier', { body: '{}' });
  const pendant = demander('/api/changements/lister', { body: '{}' });
  liberer[1](); await ecriture;
  const apres = demander('/api/changements/lister', { body: '{}' });
  assert.strictEqual(parties.filter((p) => p === '/api/changements/lister').length, 3);
  liberer.forEach((f) => f());
  await Promise.all([avant, pendant, apres]);
});

test('barre : textes sans tiret long, sans le mot « IA »', () => {
  const source = lire('veilleChargement.js');
  assert.doesNotMatch(source, /[–—]/);
  assert.doesNotMatch(source, /\bIA\b/);
});
