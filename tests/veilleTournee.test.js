'use strict';
// Journal de « La tournée de Claude » (consigne 818) : l'empreinte qui reconnaît une proposition dans le sas, et la règle « avec preuve ».
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const T = require('../outils/veilleTournee.js');

// Les pages que la grande tournée demande pour noter les actualités : une par site.
const ACTUS = T.ACTUALITES.map((a) => 'https://www.' + a[1].split('|')[0] + '/x');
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
    T.points(racine).filter((pt) => pt.passage === 'A').forEach((pt) => lancer('point', pt.id, 'rien', 'lu', 'https://a.fr/lu'));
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

test('le bilan de Denis : ses lignes, et chaque page lue une seule fois', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'veille-tournee-bilan-'));
  const lancer = (...args) => execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'tournee.js'), ...args], { env: Object.assign({}, process.env, { VEILLE_RACINE: racine, TOURNEE_JOUR: '2026-12-12' }), encoding: 'utf8' });
  lancer('demarrer', 'A,B,C,D,E,F,G');
  lancer('controle', 'B', 'gaz', 'fait', 'https://a.fr/1');
  lancer('controle', 'B', 'gaz encore', 'fait', 'https://a.fr/1');
  lancer('resume', 'Le prix du gaz est annoncé.');
  let j = T.lireJournaux(racine).journaux[0];
  assert.deepEqual(j.resume, ['Le prix du gaz est annoncé.']);
  assert.deepEqual(j.sources, ['https://a.fr/1']);
  assert.equal(j.faite, false);
  assert.throws(() => lancer('passage', 'G', 'fait'), /il manque/);
  assert.throws(() => lancer('oublis'));
  lancer('controle', 'B', 'actualités', 'lues', ...ACTUS);
  T.points(racine).forEach((pt) => lancer('point', pt.id, 'rien', 'lu', 'https://a.fr/lu'));
  assert.match(lancer('oublis'), /Rien d'oublié/);
  assert.throws(() => lancer('passage', 'G', 'fait'), /passages non finis/);
  'ABCDEF'.split('').forEach((l) => lancer('passage', l, 'fait'));
  lancer('passage', 'G', 'fait');
  j = T.lireJournaux(racine).journaux[0];
  assert.equal(j.faite, true);
  fs.rmSync(racine, { recursive: true, force: true });
});

test('la liste de contrôle couvre chaque domaine du mois et chaque rayon de fiches', () => {
  const liste = T.points(path.join(__dirname, '..'));
  assert.equal(liste.filter((p) => /^B\.domaine-/.test(p.id)).length, 23);
  ['D.portrait', 'D.ue', 'F.adresses-application', 'F.qfq-telephones', 'E.lexique'].forEach((id) => assert.ok(liste.some((p) => p.id === id), id));
  const taches = T.tachesOutil(path.join(__dirname, '..'));
  ['veille', 'mois', 'manuel', 'prospection', 'adresses', 'adressesapp', 'chiffres', 'reseau', 'lexique', 'portrait', 'ue', 'rayon:emploi'].forEach((id) => assert.ok(taches.some((t) => t.id === id), id));
  taches.forEach((t) => t.couvre.filter((c) => c.slice(-1) !== '*').forEach((c) => assert.ok(liste.some((p) => p.id === c), c)));
  ['C.budget', 'C.emploi', 'C.etranger', 'C.parents-separes'].forEach((id) => assert.ok(liste.some((p) => p.id === id), id));
  assert.ok(!liste.some((p) => p.id === 'C.balayage'));
  assert.equal(new Set(liste.map((p) => p.id)).size, liste.length);
});

test('un site qui bloque laisse la tâche ouverte, et seule une tâche réellement traitée passe à jour', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const env = Object.assign({}, process.env, { VEILLE_RACINE: racine, TOURNEE_JOUR: '2026-12-14' });
    const lancer = (...args) => execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'tournee.js'), ...args], { env: env, encoding: 'utf8', stdio: 'pipe' });
    const passages = () => { try { return JSON.parse(fs.readFileSync(path.join(racine, 'outils', 'passages.json'), 'utf8')).passages; } catch (e) { return {}; } };
    fs.mkdirSync(path.join(racine, 'outils'), { recursive: true });
    fs.writeFileSync(path.join(racine, 'outils', 'taches_programmees.json'), JSON.stringify({ taches: [{ id: 'smic-essai', titre: 'Smic à vérifier', date: '2026-12-10', quoi: 'Montant', sources: [] }] }));
    lancer('demarrer', 'A,B,C,D,E,F,G');
    assert.throws(() => lancer('point', 'E.lexique', 'pas-du', 'plus tard'), /fait tout/);
    assert.throws(() => lancer('point', 'E.lexique', 'rien', 'lu'), /quelle page/);
    assert.throws(() => lancer('point', 'E.lexique', 'bloque', 'https://site.fr', 'le mot'), /lien exact/);
    lancer('point', 'E.lexique', 'bloque', 'https://site.fr/page/mot', 'la définition du mot');
    lancer('point', 'E.reseau', 'rien', 'lu', 'https://a.fr/reseau');
    lancer('point', 'D.trimestre', 'propose', 'nouveau taux', 'https://a.fr/taux');
    lancer('point', 'A.tache-smic-essai', 'rien', 'montant inchangé', 'https://a.fr/smic');
    let sortie = lancer('marquer');
    assert.match(sortie, /reseau/);
    assert.match(sortie, /Reste ouvert : lexique \(un site à ouvrir vous-même\)/);
    assert.match(sortie, /Vos validations restent attendues pour : chiffres/);
    assert.equal(passages().reseau, '2026-12-14');
    assert.equal(passages().lexique, undefined);
    assert.equal(passages().chiffres, '2026-12-14', 'vérifié = daté, même avec une proposition en attente (consigne 879)');
    assert.ok(JSON.parse(fs.readFileSync(path.join(racine, 'outils', 'taches_programmees.json'), 'utf8')).taches[0].faite);
    sortie = lancer('marquer', '--valide');
    assert.equal(passages().chiffres, '2026-12-14');
    assert.equal(passages().lexique, undefined);
    lancer('point', 'E.lexique', 'rien', 'texte collé par Denis, lu', 'https://site.fr/page/mot');
    lancer('marquer');
    assert.equal(passages().lexique, '2026-12-14');
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('les parutions annoncées se programment une seule fois, et la tournée reprend les jours suivants', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const lancer = (jour, ...args) => execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'tournee.js'), ...args], { env: Object.assign({}, process.env, { VEILLE_RACINE: racine, TOURNEE_JOUR: jour }), encoding: 'utf8', stdio: 'pipe' });
    fs.mkdirSync(path.join(racine, 'outils'), { recursive: true });
    lancer('2026-12-14', 'demarrer', 'A');
    const args = ['programmer', 'Smic de janvier', '2026-12-31', 'Montant et date', 'https://a.fr/smic', 'Parution annoncée'];
    lancer('2026-12-14', ...args);
    assert.throws(() => lancer('2026-12-14', ...args), /Déjà programmée/);
    assert.match(lancer('2026-12-17', 'demarrer', 'A'), /Tournée du 2026-12-14/);
    assert.match(lancer('2027-01-20', 'demarrer', 'A'), /Tournée du 2027-01-20/);
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('grande tournée : un rayon n\'est noté qu\'une fois toutes ses pages lues, et « pas dû » est refusé', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const ecrire = (chemin, texte) => { fs.mkdirSync(path.dirname(path.join(racine, chemin)), { recursive: true }); fs.writeFileSync(path.join(racine, chemin), texte); };
    ecrire('modules/comprendre-le-cadre/liens-verifies.txt', 'caf-a | https://caf.fr/a | 2026-09-06 | national\n');
    ecrire('modules/comprendre-le-cadre/contenu/budget/budget-x.md', '---\nid: budget-x\nstatut: actif\nsources:\n  - caf-a\n  - https://b.fr/b/\n---\nTexte.\n');
    ecrire('modules/comprendre-le-cadre/contenu/budget/budget-y.md', '---\nid: budget-y\nstatut: retire\nsources:\n  - https://c.fr/c\n---\nTexte.\n');
    assert.deepEqual(T.sourcesRayon(racine, 'budget').map((s) => s.url), ['https://b.fr/b', 'https://caf.fr/a']);
    const lancer = (...args) => execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'tournee.js'), ...args], { env: Object.assign({}, process.env, { VEILLE_RACINE: racine, TOURNEE_JOUR: '2026-12-20' }), encoding: 'utf8', stdio: 'pipe' });
    lancer('demarrer', 'C,F');
    assert.throws(() => lancer('point', 'C.budget', 'rien', 'relu'), /pas encore tout lu \(2\)/);
    lancer('controle', 'C', 'fiche x', 'relue', 'https://caf.fr/a#haut', 'https://b.fr/b');
    assert.match(lancer('sources', 'budget'), /0 pas encore lue/);
    lancer('point', 'C.budget', 'rien', 'relu');
    assert.throws(() => lancer('point', 'D.ue', 'pas-du', 'plus tard'), /fait tout/);
    ecrire('outils/passages.json', JSON.stringify({ passages: { prospection: '2026-12-13' } }));
    lancer('point', 'F.prospection', 'pas-du', 'faite le 13/12, tous les six mois');
    assert.ok(T.manque(racine, { controles: [] }, 'B.actualites').length === T.ACTUALITES.length);
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('la tournée verse seule ses propositions dans les sas, une seule fois chacune', () => {
  const S = require('../outils/veilleTourneeSas.js');
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const dossier = path.join(racine, 'outils', 'retours', '2026-12-20', 'propositions');
    const poser = () => { fs.mkdirSync(dossier, { recursive: true }); fs.writeFileSync(path.join(dossier, 'balayage.json'), JSON.stringify([{ mois: '2026-12', intitule: 'Gaz', ce_qui_change: 'Plus', source_url: 'https://a.fr/1' }])); fs.writeFileSync(path.join(dossier, 'chiffres.md'), '[CHIFFRES]\nx\n[/CHIFFRES]\n'); };
    poser();
    const appels = [], depot = { publier: (f) => { appels.push(f); return { ok: true }; }, lireReponseFichesSas: () => ({ ok: true, items: [] }) };
    const r = S.verser(racine, '2026-12-20', '2026-12-21', [], { depot: depot });
    assert.equal(r.changements, 1);
    assert.equal(appels[0][0].actions[0].lignes[0].origine, 'balayage');
    assert.ok(r.restes.some((x) => /^chiffres/.test(x)));
    assert.equal(fs.existsSync(path.join(dossier, 'balayage.json')), false);
    poser();
    assert.equal(S.verser(racine, '2026-12-20', '2026-12-21', r.cles, { depot: depot }).changements, 0);
    assert.equal(appels.length, 1);
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('jamais deux fiches pour la même information : la fiche ressemblante et la seconde mise à jour sont retenues', () => {
  const S = require('../outils/veilleTourneeSas.js');
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'tournee-'));
  try {
    const dossier = path.join(racine, 'outils', 'retours', '2026-12-20', 'propositions');
    fs.mkdirSync(dossier, { recursive: true });
    fs.writeFileSync(path.join(dossier, 'fiches-rayon-budget.md'), 'x');
    let importees = null;
    const items = [{ proposition: { genre: 'nouv', fiche: 'budget-neuve', champs: { titre: 'A' } }, problemes: [], ressemble: [{ id: 'budget-vieille', titre: 'Déjà là' }] },
      { proposition: { genre: 'maj', fiche: 'budget-attente', champs: {} }, problemes: [], ressemble: [] },
      { proposition: { genre: 'maj', fiche: 'budget-libre', champs: {} }, problemes: [], ressemble: [] }];
    const depot = { publier: (f) => { importees = f[0].actions[0].items.map((i) => i.fiche); return { ok: true }; }, lireReponseFichesSas: () => ({ ok: true, items: items }), listerFichesSas: () => ({ lignes: [{ fiche: 'budget-attente' }] }) };
    const r = S.verser(racine, '2026-12-20', '2026-12-20', [], { depot: depot });
    assert.deepEqual(importees, ['budget-libre']);
    assert.equal(r.retenues, 2);
    assert.equal(fs.existsSync(path.join(dossier, 'fiches-rayon-budget.md')), true);
    S.verser(racine, '2026-12-20', '2026-12-20', r.cles, { depot: depot, gardees: ['budget-neuve', 'budget-attente'] });
    assert.deepEqual(importees, ['budget-neuve', 'budget-attente', 'budget-libre']);
    assert.equal(fs.existsSync(path.join(dossier, 'fiches-rayon-budget.md')), false);
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});

test('une tâche programmée sans aucune source n\'exige pas de page à citer', () => {
  const T = require('../outils/veilleTournee.js');
  assert.equal(T.pageRequise({ passage: 'A', id: 'A.tache-recette', sansSource: true }), false);
  assert.equal(T.pageRequise({ passage: 'A', id: 'A.tache-publication' }), true);
});

test('la tournée suit aussi les sites des chiffres, les sources apportées et les bases des relevés (consigne 1201)', () => {
  const racine = path.join(__dirname, '..');
  const liste = T.points(racine).map((p) => p.id);
  ['B.sources-apportees', 'D.sources', 'F.sources-releves'].forEach((id) => {
    assert.ok(liste.includes(id), id);
    const attendus = T.manque(racine, { controles: [] }, id);
    assert.ok(attendus.length >= 4, id);
    attendus.forEach((u) => assert.match(u, /^https:\/\//, id));
    assert.deepEqual(T.manque(racine, { controles: attendus.map((u) => ({ page: u, statut: 'rien' })) }, id), [], id);
  });
});
