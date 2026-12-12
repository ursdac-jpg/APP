'use strict';
// Journal de « La tournée de Claude » (consigne 818) : l'empreinte qui reconnaît une proposition dans le sas, et la règle « avec preuve ».
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const T = require('../outils/veilleTournee.js');

const PREUVE = { page: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F998', passage_lu: 'La procédure de paiement direct peut être engagée.', chatgpt: 'accord' };

test('avec preuve seulement si page https, passage recopié, ChatGPT d\'accord et rien en attente', () => {
  assert.equal(T.niveau(PREUVE), 'preuve');
  assert.equal(T.niveau(Object.assign({}, PREUVE, { chatgpt: 'desaccord' })), 'regarder');
  assert.equal(T.niveau(Object.assign({}, PREUVE, { chatgpt: 'absent' })), 'regarder');
  assert.equal(T.niveau(Object.assign({}, PREUVE, { passage_lu: 'oui' })), 'regarder');
  assert.equal(T.niveau(Object.assign({}, PREUVE, { page: 'vu sur un site' })), 'regarder');
  assert.equal(T.niveau(Object.assign({}, PREUVE, { attente: 'question posée à Perplexity' })), 'attente');
  assert.equal(T.niveau({}), 'regarder');
});

test('l\'empreinte ignore la mise en forme, mais change dès que le texte change', () => {
  const a = T.cle('fiche', { genre: 'maj', fiche: 'x-y', texte: 'Cinq ans d\'impayés, "au plus".' });
  assert.equal(a, T.cle('fiche', { genre: 'maj', fiche: 'x-y', texte: '  Cinq ans d’impayés,  « au plus ».\n' }));
  assert.notEqual(a, T.cle('fiche', { genre: 'maj', fiche: 'x-y', texte: 'Deux ans d\'impayés, au plus.' }));
  const c = { mois: '2026-12', intitule: 'Gaz', ce_qui_change: 'Plus 3,9 %', source_url: 'https://a.fr/1' };
  assert.equal(T.cle('changement', c), T.cle('changement', Object.assign({ concerne: 'autre' }, c)));
  assert.notEqual(T.cle('changement', c), T.cle('changement', Object.assign({}, c, { ce_qui_change: 'Plus 4 %' })));
});

test('le script écrit le journal, et le code (pas l\'avis) décide du niveau', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const dossier = path.join(racine, 'outils', 'retours', '2026-12-14', 'propositions');
    fs.mkdirSync(dossier, { recursive: true });
    fs.writeFileSync(path.join(dossier, 'balayage.json'), JSON.stringify([
      { mois: '2026-12', intitule: 'Gaz', ce_qui_change: 'Plus 3,9 %', source_url: 'https://a.fr/1' },
      { mois: '2026-12', intitule: 'Autre', ce_qui_change: 'Un point', source_url: 'https://a.fr/2' }
    ]));
    const env = Object.assign({}, process.env, { VEILLE_RACINE: racine, TOURNEE_JOUR: '2026-12-14' });
    const lancer = (...args) => execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'tournee.js'), ...args], { env: env, encoding: 'utf8' });
    lancer('demarrer', 'A,B');
    lancer('controle', 'B', 'Prix repère du gaz', 'hausse annoncée', 'https://a.fr/1');
    assert.match(lancer('deja', 'gaz'), /DÉJÀ \(B\)/);
    const avis = path.join(racine, 'avis.json');
    fs.writeFileSync(avis, JSON.stringify([{ intitule: 'Gaz', page: 'https://a.fr/1', passage_lu: 'Le prix repère augmentera au 1er janvier.', chatgpt: 'accord', niveau: 'preuve' }]));
    const sortie = lancer('avis', avis);
    assert.match(sortie, /PREUVE : Gaz/);
    assert.match(sortie, /SANS AVIS \(restera à la main\) : Autre/);
    lancer('tache', 'csp-apres-2026');
    lancer('passage', 'A', 'fait');
    assert.match(lancer('etat'), /Reprendre au passage B/);
    const r = T.lireJournaux(racine);
    const cle = T.cle('changement', { mois: '2026-12', intitule: 'Gaz', ce_qui_change: 'Plus 3,9 %', source_url: 'https://a.fr/1' });
    assert.equal(r.derniere, '2026-12-14');
    assert.equal(r.propositions[cle].niveau, 'preuve');
    assert.equal(r.taches['csp-apres-2026'], '2026-12-14');
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('aucun journal : rien n\'est reconnu, rien ne casse', () => {
  const r = T.lireJournaux(path.join(os.tmpdir(), 'tournee-absente-' + process.pid));
  assert.deepEqual(r.propositions, {});
  assert.equal(r.derniere, '');
});

test('dans le sas, ce qui vient de la tournée est marqué, et rien d\'autre ne l\'est', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'veille-tournee-sas-'));
  const ecrire = (chemin, texte) => { fs.mkdirSync(path.dirname(path.join(racine, chemin)), { recursive: true }); fs.writeFileSync(path.join(racine, chemin), texte); };
  const URL = 'https://www.service-public.gouv.fr/particuliers/actualites/A19181';
  ecrire('outils/sas/changements.sas.txt', ['gaz', 'autre'].map((n) => ['2026-12-' + n, '2026-12', 'Logement', 'Sujet ' + n, 'annonce', '2027-01-01', 'Les abonnés', 'Le prix ' + n + ' change.', 'service-public', URL, 'balayage', '', '', ''].join(' | ')).join('\n') + '\n');
  ecrire('outils/sas/fiches.sas.txt', JSON.stringify({ id: 'maj-a-b', genre: 'maj', fiche: 'a-b', rayon: 'r', titre: 'A', champs: { texte: 'Cinq ans au plus.' } }) + '\n');
  ecrire('outils/tournees/2026-12-12/journal.json', JSON.stringify({ date: '2026-12-12', propositions: [
    Object.assign({ cle: T.cle('changement', { mois: '2026-12', intitule: 'Sujet gaz', ce_qui_change: 'Le prix gaz change.', source_url: URL }) }, PREUVE),
    Object.assign({ cle: T.cle('fiche', { genre: 'maj', fiche: 'a-b', texte: 'Cinq ans au plus.' }), fichier: 'fiches-rayon-r' }, PREUVE, { chatgpt: 'desaccord' })
  ] }));
  const depot = require('../outils/veilleDepot.js').creerDepot(racine);
  const changements = depot.listerChangements().lignes;
  assert.deepEqual(changements.map((l) => l.tournee ? l.tournee.niveau : ''), ['preuve', '']);
  const fiches = depot.listerFichesSas().lignes;
  assert.equal(fiches.length, 1);
  assert.equal(fiches[0].tournee.niveau, 'regarder');
  assert.equal(fiches[0].tournee.controleComplet, true);
  fs.rmSync(racine, { recursive: true, force: true });
});
