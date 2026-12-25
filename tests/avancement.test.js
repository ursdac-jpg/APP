// « Où j'en suis » : l'étape « x sur y » lue dans l'état que chaque module garde (modules/aide-fenetre/avancement.js, lot 3 du 04/12/2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { avEtapeDepuisEtat, AV_ECRANS_ATS, AV_ECRANS_REGARD, AV_ECRANS_COMPETENCES, AV_NB_PAGES_UCPM, AV_NB_ECRANS_COMPARER } = require('../modules/aide-fenetre/avancement.js');
const racine = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(racine, p), 'utf8');

test('Les mots de votre CV : cinq écrans, l\'ancien « chez » compte comme le choix de l\'assistant', () => {
  assert.deepEqual(avEtapeDepuisEtat('ats', { ecran: 'preparer' }).pas, [1, 5]);
  assert.deepEqual(avEtapeDepuisEtat('ats', { ecran: 'coller' }).pas, [3, 5]);
  assert.deepEqual(avEtapeDepuisEtat('ats', { ecran: 'emporter' }).pas, [5, 5]);
  assert.deepEqual(avEtapeDepuisEtat('ats', { ecran: 'chez' }).pas, [2, 5]);
  assert.equal(avEtapeDepuisEtat('ats', { ecran: 'inconnu' }).pas, null);
});

test('Un regard sur mon CV : les détours (masquer, erreur de lecture) gardent le numéro de leur étape', () => {
  assert.deepEqual(avEtapeDepuisEtat('regardRecruteur', { vue: 'masquer' }).pas, [1, 5]);
  assert.deepEqual(avEtapeDepuisEtat('regardRecruteur', { vue: 'erreur-lecture' }).pas, [3, 5]);
  assert.deepEqual(avEtapeDepuisEtat('regardRecruteur', { vue: 'fiche' }).pas, [5, 5]);
  assert.equal(avEtapeDepuisEtat('regardRecruteur', { vue: 'x' }).pas, null);
});

test('Découvrir mes compétences, Un CV plusieurs métiers, Comparer mes pistes', () => {
  assert.deepEqual(avEtapeDepuisEtat('mesCompetences', { ecran: 'relecture' }).pas, [3, 4]);
  assert.deepEqual(avEtapeDepuisEtat('unCvPlusieursMetiers', { page: 1 }).pas, [1, 8]);
  assert.deepEqual(avEtapeDepuisEtat('unCvPlusieursMetiers', { page: '8' }).pas, [8, 8]);
  assert.equal(avEtapeDepuisEtat('unCvPlusieursMetiers', { page: 9 }).pas, null);
  assert.equal(avEtapeDepuisEtat('unCvPlusieursMetiers', { page: 0 }).pas, null);
  assert.deepEqual(avEtapeDepuisEtat('comparerPistes', { ecran: 0 }).pas, [1, 9]);
  assert.deepEqual(avEtapeDepuisEtat('comparerPistes', { ecran: 8 }).pas, [9, 9]);
  assert.equal(avEtapeDepuisEtat('comparerPistes', { ecran: 9 }).pas, null);
});

test('les phrases de détail : seulement ce qui est vraiment gardé, au singulier comme au pluriel', () => {
  assert.equal(avEtapeDepuisEtat('ceQuiCompte', { cartes: { a: {} } }).detail, '1 carte gardée');
  assert.equal(avEtapeDepuisEtat('ceQuiCompte', { cartes: { a: {}, b: {} } }).detail, '2 cartes gardées');
  assert.equal(avEtapeDepuisEtat('ceQuiCompte', { cartes: {} }).detail, '');
  assert.equal(avEtapeDepuisEtat('bienUtiliserIa', { demandes: [{}, {}, {}] }).detail, '3 demandes gardées');
  assert.equal(avEtapeDepuisEtat('modelesGardes', { liste: [{}] }).detail, '1 modèle gardé');
  assert.equal(avEtapeDepuisEtat('monPlan', { questions: { vise: 'x' }, plan: { a: 1 } }).detail, 'Plan écrit');
  assert.equal(avEtapeDepuisEtat('monPlan', { questions: { vise: 'x' } }).detail, 'Questions remplies, plan à écrire');
  assert.equal(avEtapeDepuisEtat('bilanCandidature', { diagnostic: {} }).detail, 'Analyse reçue');
  assert.equal(avEtapeDepuisEtat('bilanCandidature', { candidature: {} }).detail, 'Candidature préparée, analyse à faire');
  assert.equal(avEtapeDepuisEtat('coherenceTransversale', { dossier: {} }).detail, 'Dossier préparé, analyse à faire');
  assert.equal(avEtapeDepuisEtat('comprendreLesMetiers', { tests: { riasec: {} }, synthese: { a: 1 } }).detail, 'Questionnaire gardé, synthèse gardée');
});

test('Candidature express : ce qui est déposé, dit au fur et à mesure', () => {
  assert.equal(avEtapeDepuisEtat('candidatureExpress', { docs: [{ type: 'cv' }], offre: '', lettre: { veut: null } }).detail, 'CV déposé');
  assert.equal(avEtapeDepuisEtat('candidatureExpress', { docs: [{ type: 'cv' }], offre: 'Une offre', lettre: { veut: false } }).detail, 'CV déposé, offre déposée, réponse donnée pour la lettre');
  assert.equal(avEtapeDepuisEtat('candidatureExpress', { docs: [{ type: 'cv' }], offre: 'x', lettre: { veut: true }, versResultats: true }).detail, 'Documents prêts à récupérer');
});

test('un état absent, vide ou de forme inattendue ne plante jamais et ne dit rien', () => {
  ['ats', 'regardRecruteur', 'mesCompetences', 'unCvPlusieursMetiers', 'comparerPistes', 'candidatureExpress', 'auQuotidien', 'ceQuiCompte', 'modelesGardes', 'bienUtiliserIa', 'monPlan', 'comprendreLesMetiers', 'bilanCandidature', 'coherenceTransversale', 'vosDocuments', 'regardExterieur', 'inconnu'].forEach((cle) => {
    [null, undefined, 'texte', 42, [], {}].forEach((etat) => {
      const r = avEtapeDepuisEtat(cle, etat);
      assert.equal(r.pas, null, cle);
      assert.equal(r.detail, '', cle);
    });
  });
});

test('les suites d\'étapes sont celles des modules (pas recopiées de travers)', () => {
  const ats = lire('modules/ats/index.js');
  AV_ECRANS_ATS.forEach((e) => assert.ok(ats.includes("'" + e + "'"), 'écran ATS introuvable : ' + e));
  const rr = lire('modules/regard-recruteur/index.js');
  AV_ECRANS_REGARD.flat().forEach((e) => assert.ok(rr.includes("'" + e + "'"), 'vue Regard introuvable : ' + e));
  const mc = lire('modules/mes-competences/logique.js') + lire('modules/mes-competences/index.js');
  AV_ECRANS_COMPETENCES.forEach((e) => assert.ok(mc.includes("'" + e + "'"), 'écran compétences introuvable : ' + e));
  assert.match(lire('modules/un-cv-plusieurs-metiers/logique.js'), new RegExp('var UCPM_NB_PAGES = ' + AV_NB_PAGES_UCPM + ';'));
  const titres = lire('modules/comparer-pistes/index.js').match(/COMPARER_TITRES_ECRANS = \[([\s\S]*?)\];/);
  assert.ok(titres, 'COMPARER_TITRES_ECRANS introuvable');
  assert.equal((titres[1].match(/'[^']+'/g) || []).length, AV_NB_ECRANS_COMPARER);
});

test('le fichier est chargé avant la fenêtre, sans tiret long, et la fenêtre dit « arrêté(e) à l\'étape » sans jamais parler de note', () => {
  const idx = lire('index.html');
  assert.ok(idx.indexOf('modules/aide-fenetre/avancement.js') > 0 && idx.indexOf('modules/aide-fenetre/avancement.js') < idx.indexOf('modules/aide-fenetre/aideFenetre.js'));
  assert.ok(!/[–—]/.test(lire('modules/aide-fenetre/avancement.js')), 'tiret long');
  const fen = lire('modules/aide-fenetre/aideFenetre.js');
  assert.match(fen, /Vous vous étiez arrêté\(e\) à l’étape/);
  assert.ok(!/\bscore\b|pourcent|%/.test(lire('modules/aide-fenetre/avancement.js').replace(/\/\*[\s\S]*?\*\//, '')), 'jamais un score');
});
