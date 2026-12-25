// Métiers proposés rangés selon le chemin à parcourir (consigne 1086) : une seule règle pour les quatre chemins, jamais un métier retiré.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const G = require('../modules/groupes-metiers/logique.js');
const M = require('../data/metiers.js');

const lire = (m) => m;
const metier = (nom, niveau, code) => ({ nom, niveau, code: code || 'A1101' });

test('niveau de la personne : sa réponse passe avant ses formations, « ne pas répondre » supprime les groupes', () => {
  assert.equal(G.gmNiveau(null, null), null);
  assert.equal(G.gmNiveau(null, 4), 4);
  assert.equal(G.gmNiveau(3, 6), 3);
  assert.equal(G.gmNiveau(0, 6), null);
});

test('niveau connu par les formations : rien d’indiqué reste inconnu, le calcul des métiers garde 2', () => {
  assert.equal(M.niveauConnuDepuisFormations([]), null);
  assert.equal(M.niveauConnuDepuisFormations([{ intitule: 'Sauveteur secouriste du travail' }]), null);
  assert.equal(M.niveauConnuDepuisFormations([{ niveau: 'Sans diplôme' }]), 2);
  assert.equal(M.niveauConnuDepuisFormations([{ niveauRNCP: 1 }]), 2);
  assert.equal(M.niveauConnuDepuisFormations([{ niveau: 'Bac +2' }, { niveauRNCP: 3 }]), 5);
  assert.equal(M.niveauPersonneDepuisFormations([]), 2);
});

test('sans diplôme : accessible, avec une formation (CAP ou bac), études plus longues, niveau à vérifier', () => {
  assert.equal(G.gmGroupe(metier('a', 2), 2).cle, 'maintenant');
  assert.equal(G.gmGroupe(metier('b', 3), 2).cle, 'formation');
  assert.equal(G.gmGroupe(metier('c', 4), 2).cle, 'formation');
  assert.equal(G.gmGroupe(metier('d', 5), 2).cle, 'loin');
  assert.equal(G.gmGroupe(metier('e', null), 2).cle, 'verifier');
  assert.equal(G.gmGroupe(metier('f', 0), 4).cle, 'verifier');
  assert.equal(G.gmGroupe(metier('g', 5), 4).cle, 'formation');
  assert.equal(G.gmGroupe(metier('h', 6), 4).cle, 'loin');
});

test('expérience : un métier déjà exercé est accessible ; le même domaine ne le rend jamais accessible', () => {
  const parcours = { experiences: [{ poste: 'Commis de cuisine' }], domaines: ['G16'] };
  const exerce = G.gmGroupe(metier('Commis de cuisine', 3, 'G1602'), 2, parcours);
  assert.equal(exerce.cle, 'maintenant');
  assert.match(exerce.note, /déjà exercé/);
  assert.equal(G.gmGroupe(metier('Chef de cuisine', 4, 'G1601'), 2, parcours).cle, 'formation');
  const rapproche = G.gmGroupe(metier('Gestionnaire de restauration', 6, 'G1604'), 2, parcours);
  assert.equal(rapproche.cle, 'formation');
  assert.match(rapproche.note, /rapproche/);
  assert.equal(G.gmGroupe(metier('Gestionnaire de restauration', 6, 'M1001'), 2, parcours).cle, 'loin');
});

test('« déjà exercé » ne se dit pas sur un mot en commun', () => {
  assert.equal(G.gmDejaExerce('Vendeur d’articles de sport et loisirs', [{ poste: 'Vendeur' }]), false);
  assert.equal(G.gmDejaExerce('Aide-soignant', [{ poste: 'Aide' }]), false);
  assert.equal(G.gmDejaExerce('Aide-soignant', [{ poste: 'Aide-soignant de nuit' }]), true);
  assert.equal(G.gmDejaExerce('Agent d’entretien', []), false);
});

test('rangement : aucun métier perdu, l’ordre gardé, « Accessibles » montré même vide', () => {
  const liste = [metier('long', 7), metier('cap', 3), metier('inconnu', null), metier('bac', 4)];
  const g = G.gmRanger(liste, lire, 2);
  assert.deepEqual(g.map((x) => x.cle), ['maintenant', 'formation', 'loin', 'verifier']);
  assert.equal(g[0].elements.length, 0);
  assert.deepEqual(g[1].elements.map((r) => r.element.nom), ['cap', 'bac']);
  assert.equal(g.reduce((t, x) => t + x.elements.length, 0), liste.length);
});

test('loisirs : chaque clé est un loisir du catalogue, chaque métier une fiche de la base', () => {
  const { LOISIRS_METIERS } = require('../data/loisirsMetiers.js');
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const bloc = app.slice(app.indexOf('var CATALOGUE_LOISIRS = ['), app.indexOf('];', app.indexOf('var CATALOGUE_LOISIRS = [')));
  const catalogue = [];
  bloc.split('\n').forEach((l) => { const i = l.indexOf('items: ['); if (i !== -1) { (l.slice(i + 8).match(/'[^']+'/g) || []).forEach((x) => catalogue.push(x.slice(1, -1))); } });
  assert.ok(catalogue.length >= 45, 'catalogue des loisirs introuvable');
  assert.deepEqual(Object.keys(LOISIRS_METIERS).sort(), catalogue.slice().sort());
  const noms = new Set(M.baseMetiers.map((m) => m.nom));
  Object.entries(LOISIRS_METIERS).forEach(([l, liste]) => liste.forEach((n) => assert.ok(noms.has(n), l + ' : métier introuvable « ' + n + ' »')));
});

test('métiers réglementés : la liste générée suit les fiches officielles', () => {
  const { METIERS_REGLEMENTES } = require('../data/metiersReglementes.js');
  const dossier = path.join(__dirname, '..', 'data', 'rome');
  const fenetre = {};
  fs.readdirSync(dossier).filter((f) => /^fiche_[A-N]\.js$/.test(f)).forEach((f) => { new Function('window', fs.readFileSync(path.join(dossier, f), 'utf8'))(fenetre); });
  const attendus = Object.keys(fenetre.FICHES_ROME).filter((c) => fenetre.FICHES_ROME[c].r).sort();
  assert.deepEqual(Object.keys(METIERS_REGLEMENTES).sort(), attendus);
});
