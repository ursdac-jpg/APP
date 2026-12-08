// Consigne 728 : revenir au classement, ou repasser vers « Vos documents », ne fait rien perdre de ce que la personne a corrigé.
const test = require('node:test');
const assert = require('node:assert');
const csa = require('../modules/cv-sans-assistant/logique.js');
const cma = require('../modules/cv-mon-assistant/logique.js');

const fiches = (plus) => csa.csaPoserReperes(Object.assign({
  identite: { nom: 'Martin', prenom: 'Camille', telephone: '' }, titre: 'Maçon', accroche: '',
  experience: [{ poste: 'Maçon', entreprise: 'Bâti', lieu: '', debut: '2020', fin: '2023', enCours: false, missions: ['Monter'], devine: {} }],
  formation: [], competences: ['Lire un plan', 'Monter un mur'], qualites: [], logiciels: [], certifications: [], langues: [], loisirs: [], engagements: [], autres: ['Permis B'],
  titres: {}, devine: { titre: true }, alertes: []
}, plus || {}));
const copie = (x) => JSON.parse(JSON.stringify(x));

test('ce que la personne a corrigé reste quand le classement change', () => {
  const base = fiches();
  const corrigees = copie(base);
  corrigees.identite.telephone = '0600000000';
  corrigees.experience[0].entreprise = 'Bâti Sud';
  corrigees.competences = ['Monter un mur', 'Poser du carrelage'];   // une retirée, une ajoutée
  corrigees.autres = []; corrigees.loisirs = ['Permis B'];            // une ligne déplacée
  const neuves = fiches({ loisirs: ['Jardin'] });
  const r = csa.csaReprendreCorrections(base, corrigees, neuves);
  assert.equal(r.identite.telephone, '0600000000');
  assert.equal(r.experience.length, 1);
  assert.equal(r.experience[0].entreprise, 'Bâti Sud');
  assert.deepEqual(r.competences, ['Monter un mur', 'Poser du carrelage']);
  assert.deepEqual(r.autres, []);
  assert.deepEqual(r.loisirs, ['Permis B', 'Jardin']);
});

test('une carte retirée ne revient pas, une carte ajoutée reste', () => {
  const base = fiches();
  const corrigees = copie(base);
  corrigees.experience = [Object.assign(csa.csaExperienceVide(), { poste: 'Jardinier' })];
  const r = csa.csaReprendreCorrections(base, corrigees, fiches());
  assert.deepEqual(r.experience.map((e) => e.poste), ['Jardinier']);
});

test('un bloc redécoupé : les corrections suivent la même expérience, sans doublon', () => {
  const base = fiches();
  const corrigees = copie(base);
  corrigees.experience[0].lieu = 'Limoges';
  const neuves = fiches({ experience: [{ poste: 'Maçon', entreprise: 'Bâti', lieu: '', debut: '2020', fin: '2023', enCours: false, missions: ['Monter', 'Ranger'], devine: {} }] });
  const r = csa.csaReprendreCorrections(base, corrigees, neuves);
  assert.equal(r.experience.length, 1);
  assert.equal(r.experience[0].lieu, 'Limoges');
  assert.deepEqual(r.experience[0].missions, ['Monter', 'Ranger']);
});

test('une carte jamais retouchée suit le classement', () => {
  const r = csa.csaReprendreCorrections(fiches(), fiches(), fiches({ experience: [] }));
  assert.equal(r.experience.length, 0);
});

test('repasser vers « Vos documents » : écrire, garder ou demander', () => {
  assert.equal(csa.csaDecisionEcriture(undefined, 'f', 'd'), 'ecrire');
  assert.equal(csa.csaDecisionEcriture({ fiches: 'f', dossier: 'd' }, 'f2', 'd'), 'ecrire');
  assert.equal(csa.csaDecisionEcriture({ fiches: 'f', dossier: 'd' }, 'f', 'corrigé'), 'garder');
  assert.equal(csa.csaDecisionEcriture({ fiches: 'f', dossier: 'd' }, 'f2', 'corrigé'), 'demander');
});

test('Candidature express : la sauvegarde garde de quoi dire si la demande a changé', () => {
  const etat = { facon: 'depot', docs: [{ type: 'cv', texte: 'CV' }], offre: 'Offre', lettre: { veut: false }, empreinteRecue: 'abc' };
  const sortie = cma.cmaExporterEtat(etat, true);
  assert.equal(sortie.empreinteRecue, 'abc');
  assert.equal(cma.cmaNormaliserEtat(sortie).etat.empreinteRecue, 'abc');
});
