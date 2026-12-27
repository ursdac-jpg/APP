const test = require('node:test');
const assert = require('node:assert');
const M = require('../data/metiers.js');
const R = require('../modules/comprendre-les-metiers/reactionsLogique.js');
const A = require('../modules/comprendre-les-metiers/affiniteLogique.js');
const { DOMAINES_METIERS } = require('../data/domainesMetiers.js');
const { COMPETENCES_ROME } = require('../data/competencesRome.js');

const outils = { domaines: DOMAINES_METIERS, competences: COMPETENCES_ROME, partCompetences: R.cmrPartCompetences, offres: M.offresDuMetier, niveauMetier: M.niveauAccesMetier };
const fiche = (nom) => M.metierParNom(nom);

test('consigne 1174 : chaque métier de la base a son domaine, et aucun domaine ne vise un métier disparu', () => {
  const noms = new Set(M.baseMetiers.map((m) => m.nom));
  assert.deepStrictEqual([...noms].filter((n) => !DOMAINES_METIERS[n]), []);
  assert.deepStrictEqual(Object.keys(DOMAINES_METIERS).filter((n) => !noms.has(n)), []);
});

test('consigne 1174 : la note place le métier proche devant le métier sans rapport', () => {
  const profil = { actions: ['soigner', 'nettoyer'], activites: ['chevaux', 'elevage_ferme'], environnement: ['exterieur'], aimes: [fiche('Agent équestre / Palefrenier')], refus: [], niveau: 3 };
  const note = (n) => A.affNote(fiche(n), profil, outils);
  assert.ok(note('Ouvrier agricole') > note('Ambulancier'), 'le monde agricole passe devant le transport sanitaire');
  M.baseMetiers.slice(0, 200).forEach((m) => { const n = A.affNote(m, profil, outils); assert.ok(n >= 0 && n <= 1, m.nom); });
});

test('consigne 1174 : sans métier aimé, la note se calcule aussi', () => {
  const profil = { actions: ['cuisiner', 'servir'], activites: ['aliments'], environnement: ['cuisine'], aimes: [], refus: [] };
  assert.ok(A.affNote(fiche('Commis de cuisine'), profil, outils) > A.affNote(fiche('Électricien'), profil, outils));
});

test('consigne 1174 : « avec vos seuls choix », le pourcentage reste l’ordre et la note départage ; les métiers faibles vont à part', () => {
  const liste = [{ nom: 'a', score: 60 }, { nom: 'b', score: 60 }, { nom: 'c', score: 40 }, { nom: 'd', score: 30 }];
  const notes = { a: 0.75, b: 0.9, c: 0.2, d: 0.8 };
  const note = (m) => notes[m.nom];
  const r = R.cmrClasserChoix(liste, note, 0.7, 2);
  assert.deepStrictEqual(r.liste.map((m) => m.nom), ['b', 'a', 'd', 'c']);
  assert.deepStrictEqual(r.moins, ['c']);
  const sans = R.cmrClasserChoix(liste, note, 0.7, 6);
  assert.deepStrictEqual(sans.liste.map((m) => m.nom), ['b', 'a', 'c', 'd'], 'trop peu de métiers sûrs : rien n’est mis à part');
  assert.deepStrictEqual(sans.moins, []);
});

test('consigne 1174 : « Votre profil », les métiers exercés gardent leur place et le reste est rangé par la note', () => {
  const notes = { x: 0.2, y: 0.9, z: 0.5, w: 0.8 };
  const r = R.cmrClasserProfil(['e', 'x', 'y', 'z', 'w'], (n) => notes[n], ['e'], 0.4, 3);
  assert.deepStrictEqual(r.noms, ['e', 'y', 'w', 'z', 'x']);
  assert.deepStrictEqual(r.moins, ['x']);
  assert.deepStrictEqual(R.cmrClasserProfil(['x', 'y'], (n) => notes[n], [], 0.4, 6).moins, [], 'liste courte : rien n’est mis à part');
});
