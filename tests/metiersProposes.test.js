const test = require('node:test');
const assert = require('node:assert');
const M = require('../data/metiers.js');

// Consigne 1105 : sur « Mon projet », un métier n'est proposé que sur deux points concrets, ou proche d'un métier exercé ou visé.
const profil = (savoirFaire, postes, suite) => Object.assign({
  savoirFaire: savoirFaire, niveauPersonne: 2,
  experience: M.experienceDepuisPostes((postes || []).map((p) => ({ poste: p })))
}, suite || {});
const noms = (r) => r.liste.map((m) => m.nom);

test('un mot général partagé ne suffit plus', () => {
  const aide = noms(M.metiersProposes(profil(['Aide à la toilette', 'Préparation des repas', 'Entretien du linge'], ['Aide à domicile']), 15));
  ['Perceur corporel', 'Thanatopracteur', 'Boulanger', 'Agent animalier'].forEach((n) => assert.ok(!aide.includes(n), n));
  assert.ok(aide.includes('Assistant de vie aux familles (ADVF)'));
  const cariste = noms(M.metiersProposes(profil(['Conduite de chariot élévateur', 'Préparation de commandes', 'Gestion des stocks'], ['Cariste']), 15));
  ['Conducteur de tramway', 'Conducteur de métro', 'Skipper professionnel'].forEach((n) => assert.ok(!cariste.includes(n), n));
  assert.ok(cariste.includes('Préparateur de commandes'));
  const secretaire = noms(M.metiersProposes(profil(['Accueil téléphonique', 'Saisie informatique', 'Gestion administrative'], ['Secrétaire']), 15));
  ['Photographe', 'Fleuriste'].forEach((n) => assert.ok(!secretaire.includes(n), n));
});

test('deux façons de dire la même chose ne font qu’un point', () => {
  const m = { rome: 'K1302', preuves: { faire: ['Nettoyage des locaux', 'Ménage'], avec: [], points: ['tache:Nettoyer'] } };
  assert.strictEqual(M.degreDeProposition(m, []), 1);
  m.preuves.points.push('savoirFaire:Cuisine');
  assert.strictEqual(M.degreDeProposition(m, []), 2);
});

test('trois points, même généraux, suffisent ; deux ne suffisent pas', () => {
  const p = { faire: [], avec: [], points: [], gestes: ['Soins', 'Entretien'], touches: ['savoirFaire:Soins', 'savoirFaire:Entretien'] };
  assert.strictEqual(M.degreDeProposition({ rome: 'K1302', preuves: p }, []), 0);
  p.gestes.push('Conduite'); p.touches.push('savoirFaire:Conduite');
  assert.strictEqual(M.degreDeProposition({ rome: 'K1302', preuves: p }, []), 2);
});

test('le domaine d’un métier exercé ou visé suffit ; « avec qui » seul ne suffit pas', () => {
  const rien = { faire: [], avec: ['clients', 'collegues'], points: ['activites:clients', 'activites:collegues'] };
  assert.strictEqual(M.degreDeProposition({ rome: 'N1101', preuves: rien }, []), 0);
  assert.strictEqual(M.degreDeProposition({ rome: 'N1101', preuves: rien }, ['N11']), 2);
});

test('seulement des qualités : des métiers ouverts aux débutants, et la page peut le dire', () => {
  const r = M.metiersProposes({ savoirEtre: ['Sérieux', 'Motivation', 'Ponctualité', 'Travail en équipe'], niveauPersonne: 2 }, 10);
  assert.strictEqual(r.degre, 'debutants');
  assert.strictEqual(r.liste.length, 10);
});

test('une seule compétence concrète : la liste le signale', () => {
  const r = M.metiersProposes(profil(['Préparation des repas']), 10);
  assert.strictEqual(r.degre, 'un-point');
  assert.ok(r.liste.length > 0);
});

test('sur « Mon projet », les connaissances écrites sont comparées, et la règle est bien branchée', () => {
  const app = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/categorieReelleCompetence\(c\) === 'Savoirs'/.test(app));
  assert.ok(/metiersProposes\(construireProfil\(\)/.test(app));
  assert.ok(!/rechercherMetiers\(construireProfil\(\), 1[05]\)/.test(app));
});

test('un métier exercé amène des métiers du même domaine, même sans compétence cochée', () => {
  const exp = (poste) => ({ savoirFaire: [], niveauPersonne: 2, experience: M.experienceDepuisPostes([{ poste: poste, dateDebut: '2019', dateFin: '2024' }]) });
  [['Cariste', 'Préparateur de commandes'], ['Cuisinier', 'Commis de cuisine'], ['Ouvrier agricole', 'Ouvrier horticole']].forEach(([poste, proche]) => {
    const r = M.metiersProposes(exp(poste), 10), domaine = exp(poste).experience.domaines;
    assert.strictEqual(r.degre, 'solide', poste);
    assert.ok(noms(r).includes(proche), poste + ' : ' + noms(r).join(', '));
    r.liste.forEach((m) => assert.ok(domaine.includes(m.rome.slice(0, 3)), poste + ' : ' + m.nom));
    r.liste.forEach((m) => assert.ok((M.niveauAccesMetier(m) || 0) <= 4, poste + ' : niveau trop haut, ' + m.nom));
  });
});

test('un intitulé large (« Vendeur ») n’ouvre pas des domaines entiers', () => {
  const r = M.metiersProposes({ savoirFaire: [], niveauPersonne: 2, experience: M.experienceDepuisPostes([{ poste: 'Vendeur', dateDebut: '2019', dateFin: '2024' }]) }, 10);
  assert.ok(noms(r).includes('Vendeur en alimentation'), noms(r).join(', '));
  ['Boulanger', 'Coiffeur', 'Esthéticienne', 'Boucher'].forEach((x) => assert.ok(!noms(r).includes(x), x));
});

test('consigne 1148 : la vente et les soins du corps partagent une famille du ROME, qui ne suffit pas à elle seule', () => {
  const exp = (poste) => ({ savoirFaire: [], niveauPersonne: 3, experience: M.experienceDepuisPostes([{ poste: poste, dateDebut: '2019', dateFin: '2024' }]) });
  const vente = M.metiersProposes(exp('Vendeur en prêt-à-porter'), 20);
  assert.ok(vente.liste.length > 0);
  vente.liste.forEach((m) => assert.notStrictEqual(m.secteur, 'Coiffure et esthétique', m.nom));
  assert.ok(noms(M.metiersProposes(exp('Barbier'), 20)).length > 0);
  M.metiersProposes(exp('Barbier'), 20).liste.filter((m) => m.rome.slice(0, 3) === 'D12')
    .forEach((m) => assert.strictEqual(m.secteur, 'Coiffure et esthétique', m.nom));
});

test('consigne 1152 : la liste de « Votre profil » ne propose pas une matière enseignée que rien ne montre', () => {
  const MT = require('../data/metiers.js');
  const profil = (activites, experience) => ({ actions: ['former', 'organiser', 'expliquer_presenter'], activites: activites, environnement: ['ecole_formation'], savoirFaire: [], savoirEtre: [], experience: experience });
  const noms = (p) => MT.metiersProposes(p, 40).liste.map((m) => m.nom);
  const sans = noms(profil(['adolescents', 'salaries_professionnels']));
  assert.ok(sans.includes('Formateur'));
  ['Professeur de musique', 'Moniteur auto-école'].forEach((n) => assert.ok(!sans.includes(n), n));
  assert.ok(noms(profil(['adolescents', 'instruments_objets_art'])).includes('Professeur de musique'));
  // La matière d'un métier visé compte comme montrée.
  const vise = profil(['adolescents']); vise.codeVise = MT.baseMetiers.find((m) => m.nom === 'Professeur de musique').rome;
  assert.ok(noms(vise).includes('Professeur de musique'));
});

test('consigne 1160 : avec des réponses, les métiers ouverts aux débutants gardent le même ordre et suivent ces réponses', () => {
  const nettoyer = { actions: ['nettoyer'], activites: ['outils'], environnement: ['exterieur'] };
  const cuisiner = { actions: ['cuisiner', 'servir'], activites: ['aliments'], environnement: ['cuisine'] };
  const a = M.rechercherMetiersDebutants(5, {}, nettoyer).map((m) => m.nom);
  for (let i = 0; i < 10; i++) { assert.deepEqual(M.rechercherMetiersDebutants(5, {}, nettoyer).map((m) => m.nom), a); }
  const b = M.rechercherMetiersDebutants(5, {}, cuisiner).map((m) => m.nom);
  assert.notDeepEqual(a, b);
  assert.ok(b.some((n) => /restauration/i.test(n)), 'aucun métier de restauration : ' + b.join(', '));
  const qualites = { savoirEtre: ['Rigueur'] };
  assert.deepEqual(M.rechercherMetiersDebutants(8, qualites), M.rechercherMetiersDebutants(8, qualites));
});
test('consigne 1160 : sans aucune réponse, les métiers ouverts aux débutants restent tirés au sort', () => {
  const vus = new Set();
  for (let i = 0; i < 30; i++) { vus.add(M.rechercherMetiersDebutants(5, {}, null).map((m) => m.nom).join('|')); }
  assert.ok(vus.size > 1, 'toujours la même liste');
});
