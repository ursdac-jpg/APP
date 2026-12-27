const test = require('node:test');
const assert = require('node:assert');
const M = require('../data/metiers.js');

// Consigne 1106 : les intitulés et les mots de tous les jours doivent être compris.
const exerce = (p) => M.fichesExercees([{ poste: p }]).map((f) => f.nom);
const domaines = (p) => M.experienceDepuisPostes([{ poste: p }]).domaines;

test('chaque métier nommé dans la table des intitulés existe', () => {
  Object.entries(M.INTITULES_COURANTS).forEach(([cle, v]) => {
    const noms = typeof v === 'string' ? [v] : Array.isArray(v) ? v : [v.metier].concat(v.aussi);
    noms.forEach((n) => assert.ok(M.metierParNom(n) && M.metierParNom(n).nom === n, cle + ' -> ' + n));
  });
});

test('des intitulés courants sont reconnus', () => {
  assert.deepStrictEqual(exerce('Vendeuse en boulangerie'), ['Vendeur en alimentation']);
  assert.deepStrictEqual(exerce('Nounou'), ['Garde d\'enfants à domicile']);
  assert.deepStrictEqual(exerce('Gardienne d’enfants'), ['Garde d\'enfants à domicile']);
  assert.deepStrictEqual(exerce('ASH'), ['Agent de service hospitalier (ASH)']);
  assert.deepStrictEqual(exerce('Auxiliaire de vie'), ['Assistant de vie aux familles (ADVF)']);
  assert.deepStrictEqual(exerce('Auxiliaire de vie scolaire'), ['Accompagnant d\'élèves en situation de handicap (AESH)']);
  assert.deepStrictEqual(exerce('Femme de ménage chez des particuliers'), ['Agent d\'entretien']);
  assert.deepStrictEqual(domaines('Femme de ménage').sort(), ['K13', 'K22']);
  assert.deepStrictEqual(exerce('Plongeuse'), ['Plongeur en restauration']);
});

test('un intitulé qui désigne plusieurs métiers ouvre leurs domaines, sans en présenter un comme exercé', () => {
  [['Vendeuse', ['D11', 'D12']], ['Mécanicien', ['I13', 'I16']], ['Agent de service', ['J13', 'K22']]].forEach(([p, d]) => {
    assert.deepStrictEqual(exerce(p), [], p);
    assert.deepStrictEqual(domaines(p).sort(), d, p);
  });
  assert.deepStrictEqual(exerce('Agent de service hospitalier'), ['Agent de service hospitalier (ASH)']);
  assert.deepStrictEqual(domaines('Saisonnier'), []);
});

test('les phrases de tous les jours sont reliées à une tâche officielle', () => {
  ['Passer la serpillière', 'Prendre les commandes', 'Mettre en rayon', 'Changer les couches', 'Préparer les biberons', 'Faire les lits', 'Tondre la pelouse', 'Tailler les haies',
    'Éplucher les légumes', 'Changer les plaquettes de frein', 'Répondre au téléphone', 'Utiliser Excel', 'Garder des enfants', 'Aider aux devoirs', 'Promener les chiens', 'Coudre',
    'Repasser le linge', 'Conduire une camionnette', 'Surveiller les entrées', 'Souder', 'Ramasser les fruits', 'Nourrir les animaux', 'Couper les cheveux', 'Faire les courses'
  ].forEach((t) => assert.ok(M.tachesDuTexte(t).length, t));
  assert.ok(!M.tachesDuTexte('Nettoyage des sanitaires').some((t) => /Raccorder/.test(t)));
  assert.deepStrictEqual(M.tachesDuTexte('Passer des couches de peinture').filter((t) => /enfant/.test(t)), []);
});

test('les mots de couture et de repassage ne valent que pour le textile et le linge', () => {
  const menage = M.rechercherMetiers({ savoirFaire: ['Passer la serpillière', 'Faire les lits', 'Repasser le linge', 'Faire les courses'] }, 30).map((m) => m.nom);
  assert.ok(!menage.includes('Préparateur en tôlerie automobile'));
  assert.strictEqual(M.rechercherMetiers({ savoirFaire: ['Coudre', 'Retouches', 'Repasser le linge'] }, 3)[0].nom, 'Couturier');
});

test('les raisons d’un métier reprennent les mots de la personne, une fois chacun', () => {
  const profil = { actions: ['accompagner'], activites: [], environnement: [], savoirs: [], savoirEtre: [],
    savoirFaire: ['Passer la serpillière', 'Faire les lits', 'Faire les courses'] };
  const r = M.raisonsDuMetier(profil, M.metierParNom('Employé de ménage à domicile'));
  const dits = r.lignes.reduce((t, l) => t.concat(l.dits), []);
  ['Passer la serpillière', 'Faire les lits', 'Faire les courses'].forEach((d) => assert.strictEqual(dits.filter((x) => x === d).length, 1, d));
  assert.ok(r.lignes.some((l) => l.cat === 'tache' && /Nettoyer/.test(l.quoi) && l.dits.includes('Faire les lits')));
  assert.deepStrictEqual(M.raisonsDuMetier(profil, null).lignes, []);
});
