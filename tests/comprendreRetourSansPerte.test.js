const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// « Affiner ma recherche » (Comprendre le cadre) : revenir en arrière ne fait rien perdre (consigne 728, 08/12/2026).
// La page entière se vérifie au navigateur ; ici, les deux règles qui se calculent sans elle.

const RACINE = path.join(__dirname, '..');

function charger() {
  const ctx = { console: console, module: { exports: {} } };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['modules/retour-reponse/logique.js', 'modules/comprendre-le-cadre/index.js'].forEach(function (f) {
    ctx.module = { exports: {} };
    vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), ctx, { filename: f });
  });
  vm.runInContext('_comprendreLeCadreDepartementCourant = function () { return "87"; };', ctx);
  return function (code) { return vm.runInContext(code, ctx); };
}

const PREPARER =
  '_comprendreLeCadreRechercheNeuve();' +
  '_comprendreLeCadreRecherche.sujets = [{ titre: "Aide au permis", domaine: "mobilite" }];' +
  '_comprendreLeCadreRecherche.sujetsChoisis = [0];' +
  '_comprendreLeCadreRecherche.reponsesQuestions = { "Question posée ?": "oui", "Question d’un sujet décoché ?": "ancienne réponse" };';

test('le second texte ne reprend que les réponses aux questions encore posées', () => {
  const run = charger();
  run(PREPARER + '_comprendreLeCadreRecherche.questionsPosees = ["Question posée ?"];');
  const texte = run('_comprendreLeCadreRecherchePrompt2()');
  assert.match(texte, /Question posée \? oui/);
  assert.doesNotMatch(texte, /ancienne réponse/);
});

test('une réponse déjà collée : rien à refaire tant que le texte envoyé n’a pas changé', () => {
  const run = charger();
  run(PREPARER + '_comprendreLeCadreRecherche.texteLibre = "mon texte";' +
    '_comprendreLeCadreRecherche.brutReponse1 = "réponse gardée";' +
    '_comprendreLeCadreRecherche.empreinte1 = retourReponseEmpreinte([_comprendreLeCadreRecherchePrompt1()]);');
  const situation = function () {
    return run('_comprendreLeCadreRetourReponse({ brut: _comprendreLeCadreRecherche.brutReponse1, empreinte: _comprendreLeCadreRecherche.empreinte1, promptTexte: _comprendreLeCadreRecherchePrompt1(), quoi: "votre texte" })');
  };
  assert.equal(situation().masque, true);
  assert.match(situation().bloc, /Votre réponse est déjà là/);
  run('_comprendreLeCadreRecherche.texteLibre = "mon texte a changé";');
  assert.equal(situation().masque, false);
  assert.match(situation().bloc, /Vos informations ont changé/);
});
