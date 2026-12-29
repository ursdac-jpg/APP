'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../data/metiers.js');

const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const bac = { baseMetiers: M.baseMetiers, normaliserTexte: M.normaliserTexte, offresDuMetier: M.offresDuMetier, metierParNom: M.metierParNom, cmvEnregistrerAction: () => {}, cmvEnregistrerVue: () => {}, window: {}, console };
vm.createContext(bac);
vm.runInContext(lire('data/comprendreMetiersTextes.js'), bac);
vm.runInContext(lire('modules/comprendre-les-metiers/parMetier.js'), bac);
const chercher = (t) => vm.runInContext('cmpRechercher(' + JSON.stringify(t) + ')', bac);

test('recherche par le nom : « cantinière » mène à la restauration collective', () => {
  assert.equal(chercher('cantinière')[0].fiche.rome, 'G1607');
});

test('recherche par le nom : à raison égale, le métier qui recrute le plus passe devant', () => {
  const l = chercher('vendeur').filter((x) => x.rang === 1);
  assert.ok(l.length > 3);
  l.slice(1).forEach((x, i) => assert.ok(M.offresDuMetier(l[i].fiche) >= M.offresDuMetier(x.fiche), x.fiche.nom));
});

test('consigne 1114 : les phrases de tous les jours et les fautes de frappe trouvent des métiers', () => {
  const noms = (t) => chercher(t).slice(0, 8).map((x) => x.fiche.nom);
  assert.equal(noms('garder des enfants')[0], 'Garde d\'enfants à domicile');
  assert.equal(noms('je veux travailler avec les animaux')[0], 'Agent animalier');
  assert.ok(noms('dehors').includes('Ouvrier paysagiste / Jardinier'));
  assert.ok(noms('aider les gens').includes('Aide-soignant'));
  assert.ok(noms('boulanjer').includes('Boulanger'), noms('boulanjer').join(', '));
  assert.ok(noms('je voudrais être boulanger').includes('Boulanger'));
  assert.equal(chercher('je sais pas').length, 0);
});

test('accueil : les métiers proposés par le sens sont ceux de « Chercher un métier »', () => {
  const sens = (t) => vm.runInContext('cmpMetiersParSens(' + JSON.stringify(t) + ')', bac).slice(0, 5).map((m) => m.nom);
  assert.equal(sens('conduire un camion')[0], 'Chauffeur-livreur');
  assert.ok(sens('aider les gens').includes('Aide-soignant'));
  assert.ok(sens('travailler dehors').includes('Ouvrier paysagiste / Jardinier'));
  assert.ok(sens('relation client').includes('Hôte de caisse'));
  assert.ok(sens('je voudrais être boulanger').includes('Boulanger'));
  assert.ok(vm.runInContext("cmpMetiersParSens('je voudrais être boulanger', false)", bac).length > 0);
  assert.equal(vm.runInContext("cmpMetiersParSens('je voudrais être boulanger', true)", bac).length, 0, 'mots un par un écartés quand il y a autre chose');
  assert.equal(sens('transport').length, 0, 'un texte seulement contenu dans un nom ne propose rien ici');
  assert.equal(sens('je sais pas').length, 0);
  assert.match(lire('js/app.js'), /metiersSuggeres = cmpMetiersParSens\(texte, groupes\.length > 0\)/);
});

test('accueil : sans métier trouvé par son nom, les métiers proposés passent avant « Qui fait quoi »', () => {
  const placer = (liste) => vm.runInContext('cmpPlacerParSens(' + JSON.stringify(liste) + ', { type: "metier_suggere" })', bac).map((g) => g.categorie || g.type);
  const frein = { type: 'frein', categorie: 'Freins' }, qfq = { type: 'module', categorie: 'Qui fait quoi' }, lex = { type: 'lexique', categorie: 'Lexique' };
  assert.deepEqual([...placer([frein, qfq, lex])], ['Freins', 'metier_suggere', 'Qui fait quoi', 'Lexique']);
  assert.deepEqual([...placer([lex])], ['metier_suggere', 'Lexique']);
  assert.deepEqual([...placer([{ type: 'metier', categorie: 'Métiers' }, qfq])], ['Métiers', 'Qui fait quoi', 'metier_suggere']);
  assert.deepEqual([...placer([qfq, { type: 'urgence', categorie: 'Urgence' }])], ['Qui fait quoi', 'Urgence', 'metier_suggere']);
  assert.match(lire('js/app.js'), /cmpPlacerParSens\(groupes, \{/);
});

test('chaque métier cité par les mots de tous les jours existe', () => {
  vm.runInContext('MOTS_DE_TOUS_LES_JOURS', bac).forEach((t) => {
    t.fiches.forEach((nom) => assert.ok(M.metierParNom(nom), nom));
    t.mots.forEach((m) => assert.match(m, /^[a-z ]+$/, m));
  });
});

test('29/12/2026 : le nom officiel ajouté pour un mot de tous les jours ne ramène pas tous les « Agent d’entretien de... »', () => {
  assert.match(lire('js/app.js'), /if \(v !== q && norm !== v && officiels\.indexOf\(v\) !== -1\) \{ return; \}/);
});
