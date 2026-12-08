const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../modules/decouverte-competences/decouverteMapping.js');

const VIDE = () => ({ experiences: [], loisirs: [], engagements: [], savoirFaire: [], savoirEtre: [], competencesPersonnelles: [], formations: [], informations: [] });
const exp = (poste, extra) => Object.assign({ poste, entreprise: '', lieu: '', dateDebut: '', dateFin: '', missions: 'm', competencesDemontrees: [] }, extra);

// Un parcours déjà rangé dans le dossier : une expérience, une compétence ajoutée, une qui était là avant.
function depart() {
  const dossier = { experiences: [exp('Maçon', { idRecit: 'r1' })], loisirs: [], competences: { savoirFaire: ['Lire un plan', 'Monter un mur'], savoirEtre: [] } };
  const voulu = Object.assign(VIDE(), { experiences: [{ cle: 'a', idRecit: 'r1', exp: exp('Maçon') }], savoirFaire: ['Lire un plan', 'Monter un mur'] });
  const apport = { voulu, ajoute: Object.assign(VIDE(), { savoirFaire: ['Monter un mur'] }) };
  return { dossier, apport, memoire: [{ id: 'r1', exp: exp('Maçon', { idRecit: 'r1' }) }] };
}

test('une formulation changée après coup est reportée, sans écraser ce que la personne a complété', () => {
  const d = depart();
  d.dossier.experiences[0].entreprise = 'Bâti SARL';
  const voulu = Object.assign(VIDE(), { experiences: [{ cle: 'a', exp: exp('Ouvrier maçon') }], savoirFaire: ['Lire un plan', 'Couler une dalle'] });
  const r = M.decouverteRemplacerApport(d.dossier, d.apport, voulu, d.memoire);
  assert.equal(d.dossier.experiences.length, 1);
  assert.equal(d.dossier.experiences[0].poste, 'Ouvrier maçon');
  assert.equal(d.dossier.experiences[0].entreprise, 'Bâti SARL');
  assert.deepEqual(d.dossier.competences.savoirFaire, ['Lire un plan', 'Couler une dalle'], 'la compétence déjà là avant le parcours reste');
  assert.equal(r.memoire[0].exp.poste, 'Ouvrier maçon');
});

test('une expérience disparue est retirée si elle est intacte, gardée si la personne l’a complétée ; une nouvelle est ajoutée', () => {
  const nouveau = Object.assign(VIDE(), { experiences: [{ cle: 'b', exp: exp('Peintre') }] });
  const intacte = depart();
  const r = M.decouverteRemplacerApport(intacte.dossier, intacte.apport, nouveau, intacte.memoire);
  assert.deepEqual(intacte.dossier.experiences.map((e) => e.poste), ['Peintre']);
  assert.deepEqual(r.memoire.map((m) => m.exp.poste), ['Peintre']);
  assert.notEqual(intacte.dossier.experiences[0].idRecit, 'r1');
  const completee = depart();
  completee.dossier.experiences[0].dateDebut = '2019';
  M.decouverteRemplacerApport(completee.dossier, completee.apport, nouveau, completee.memoire);
  assert.deepEqual(completee.dossier.experiences.map((e) => e.poste), ['Maçon', 'Peintre']);
});

test('ce que la personne a retiré de son dossier n’est pas remis', () => {
  const d = depart();
  d.dossier.experiences = [];                                   // décochée à « Vos expériences »
  d.dossier.competences.savoirFaire = ['Lire un plan'];         // retirée à la main
  const voulu = Object.assign(VIDE(), { experiences: [{ cle: 'a', exp: exp('Maçon') }], savoirFaire: ['Lire un plan', 'Monter un mur'], loisirs: ['Jardinage'] });
  M.decouverteRemplacerApport(d.dossier, d.apport, voulu, d.memoire);
  assert.deepEqual(d.dossier.experiences, []);
  assert.deepEqual(d.dossier.competences.savoirFaire, ['Lire un plan']);
  assert.deepEqual(d.dossier.loisirs, ['Jardinage']);
});

test('les ajouts du parcours se lisent par différence', () => {
  const avant = M.decouverteInstantaneDossier({ loisirs: ['Pêche'] });
  const apres = M.decouverteInstantaneDossier({ loisirs: ['Pêche', 'Vélo'], informationsNonClassees: ['x'] });
  const a = M.decouverteAjouts(avant, apres);
  assert.deepEqual(a.loisirs, ['Vélo']);
  assert.deepEqual(a.informations, ['x']);
});

test('nouvelle lecture du récit : expérience validée et réponse gardées quand elles reviennent, comptées sinon', () => {
  const ancien = {
    fragments: [
      { fragmentId: 'f1', etat: 'valide', texteOriginal: 'J’ai été maçon.', texteRetenu: 'Maçon' },
      { fragmentId: 'f2', etat: 'valide', texteOriginal: 'Je jardine.', texteRetenu: 'Jardinage' }
    ],
    questions: [{ texte: 'Quand ?', type: 'date' }, { texte: 'Quel diplôme ?', type: 'formation' }],
    reponses: [{ dateDebut: '2019', dateFin: '' }, { texte: 'CAP', dateDebut: '', dateFin: '' }]
  };
  const neuf = {
    fragments: [{ fragmentId: 'n1', indexOriginal: 0, etat: 'proposition', texteOriginal: 'j’ai été maçon' }],
    questions: [{ texte: 'Quand ?', type: 'date' }]
  };
  const r = M.decouverteReprendreTravail(ancien, neuf);
  assert.equal(r.fragments[0].texteRetenu, 'Maçon');
  assert.equal(r.fragments[0].fragmentId, 'n1');
  assert.deepEqual(r.reponses[0], { dateDebut: '2019', dateFin: '' });
  assert.equal(r.repris, 2);
  assert.equal(r.perdus, 2);
});
