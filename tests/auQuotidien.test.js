const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { aqDecouperAcces, aqQuotidien, aqAvenir, aqMarquesSansLigne } = require('../modules/au-quotidien/logique.js');
const L = require('../modules/au-quotidien/logique.js');
const { CONTEXTES_ROME: K } = require('../data/contextesRome.js');

global.window = global.window || {};
require('../data/rome/fiche_N.js');
const train = window.FICHES_ROME.N4301;

test('au quotidien : accès rangé en formation puis conditions, rien de perdu', () => {
  const a = aqDecouperAcces(train.a);
  assert.match(a.formation[0], /formation obligatoire/);
  assert.ok(a.conditions.some((p) => /conditions médicales/.test(p)));
  assert.ok(a.conditions.some((p) => /permis B/.test(p)));
  assert.ok(!a.formation.concat(a.conditions).some((p) => /\(cf\./.test(p)));
});

test('au quotidien : un diplôme qui parle de véhicules ou de médico-social reste une formation', () => {
  const a = aqDecouperAcces('Cet emploi est accessible avec un BTS maintenance des véhicules. Un BTS du secteur médico-social est apprécié. Le permis B est exigé.');
  assert.equal(a.formation.length, 2);
  assert.deepEqual(a.conditions, ['Le permis B est exigé.']);
});

test('au quotidien : les cinq familles d’un métier, avec leur condition simplifiée', () => {
  const q = aqQuotidien(train, K, 'N4301');
  assert.equal(q.taches.length, train.mi.length);
  assert.ok(q.horaires.some((l) => l.t === 'Travail de nuit' && l.c === 'nuit'));
  assert.ok(q.lieux.length > 0);
  assert.ok(q.envies.includes('J’aime piloter, conduire'));
  assert.ok(q.avenir.includes('transition écologique'));
});

test('au quotidien : métier inconnu du quotidien, listes vides sans erreur', () => {
  const q = aqQuotidien({ m: ['Fait une chose'] }, K, 'Z0000');
  assert.equal(q.taches.length, 1);
  assert.deepEqual([q.publics, q.lieux, q.horaires, q.conditions, q.envies, q.avenir], [[], [], [], [], [], []]);
});

test('au quotidien : écologie dite une seule fois', () => {
  assert.deepEqual(aqAvenir('vsdn'), ['transition écologique', 'vieillissement de la population', 'transition numérique']);
  assert.deepEqual(aqAvenir(undefined), []);
});

test('au quotidien : une condition marquée sans ligne pour la porter est rappelée à part', () => {
  const marques = { facile: [{ id: 'nuit', libelle: 'Nuit' }], difficile: [{ id: 'assis', libelle: 'Assis' }] };
  assert.deepEqual(aqMarquesSansLigne(marques, [{ t: 'Travail de nuit', c: 'nuit' }]), { facile: [], difficile: ['Assis'] });
});

test('au quotidien : fermé au public tant que les étapes suivantes ne sont pas faites', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'modules', 'au-quotidien', 'index.js'), 'utf8');
  assert.match(source, /var AU_QUOTIDIEN_OUVERT = false;/);
});

test('avis cochés : rangés par réponse, avec une question par « À vérifier » et « Pas pour moi »', () => {
  const Q = { taches: [{ t: 'Souder' }, { t: 'Trier' }], publics: [], lieux: [{ t: 'Atelier' }], horaires: [], conditions: [] };
  const p = L.aqPoints(Q, { 'taches|Souder': 'voir', 'taches|Trier': 'oui', 'lieux|Atelier': 'non', 'taches|Disparue': 'non' });
  assert.deepStrictEqual([p.oui, p.voir, p.non], [['Trier'], ['Souder'], ['Atelier']]);
  assert.deepStrictEqual(p.questions, ['« Souder » : quelle place cela prend-il dans une semaine ?', '« Atelier » : est-ce ainsi dans tous les postes ?']);
  // chaque question se range selon la famille de sa ligne : on voit d'où elle vient
  assert.deepStrictEqual(p.rubriques.map(x => [x.titre, x.questions.map(y => y.avis)]), [['Vos questions sur les tâches', ['voir']], ['Vos questions sur les lieux', ['non']]]);
});

test('enquête : la version courte garde ce que la fiche ne dit pas et les points de la personne', () => {
  const Q = { taches: [], publics: [], lieux: [{ t: 'Atelier' }], horaires: [{ t: 'De nuit' }], conditions: [{ t: 'Debout' }] };
  const miennes = [{ titre: 'Vos questions sur les tâches', questions: [{ t: 'Ma question ?', avis: 'voir' }] }];
  const long = L.aqSections(Q, miennes, true, false), court = L.aqSections(Q, miennes, true, true);
  assert.strictEqual(long[1][0], 'Vos questions sur les tâches');
  assert.strictEqual(long[1][1][0].avis, 'voir');
  const textes = s => s.reduce((a, x) => a.concat(x[1].map(y => y.t)), []);
  assert.ok(textes(court).includes('Ma question ?'));
  assert.ok(textes(court).includes('Quelles personnes extérieures à l’entreprise rencontrez-vous ?'));
  assert.ok(!textes(court).includes('Quel est le salaire en début de carrière, et après quelques années ?'));
  assert.ok(textes(L.aqSections(Q, [], false, true)).includes('Quel est le salaire en début de carrière, et après quelques années ?'));
  assert.ok(textes(long).length > textes(court).length);
});

test('feuille à imprimer : le texte est protégé, la version courte est plus brève', () => {
  const sections = [['La journée', [{ t: 'Une <question> ?' }]]];
  const long = L.aqFeuilleEnquete('Soudeur <b>', sections, false), court = L.aqFeuilleEnquete('Soudeur', sections, true);
  assert.ok(long.includes('Soudeur &lt;b&gt;') && long.includes('1. Une &lt;question&gt; ?'));
  assert.ok(long.includes('Nombre de salariés') && !court.includes('Nombre de salariés'));
});

test('disquette : seuls les métiers gardés partent, et un fichier abîmé est ignoré', () => {
  const avis = { N4301: { 'taches|Conduire': 'oui' }, J1501: { 'taches|Soigner': 'non' } };
  assert.strictEqual(L.aqEtatAExporter(avis, {}), null);
  const etat = L.aqEtatAExporter(avis, { N4301: 'Conducteur de train' });
  assert.deepStrictEqual(Object.keys(etat.metiers), ['N4301']);
  const relu = L.aqEtatDepuisFichier(JSON.parse(JSON.stringify(etat)));
  assert.deepStrictEqual(relu.gardes, { N4301: 'Conducteur de train' });
  assert.deepStrictEqual(relu.avis.N4301, avis.N4301);
  [null, 'x', { metiers: { toto: { nom: 'x', avis: {} }, N4301: { nom: 3, avis: {} } } }, { metiers: { N4301: { nom: 'x', avis: { 'taches|a': '<img>' } } } }]
    .forEach(b => assert.deepStrictEqual(L.aqEtatDepuisFichier(b), { avis: {}, gardes: {} }));
});

test('chiffres de France Travail : table générée complète et cohérente', () => {
  const D = require('../data/chiffresMetiers.js').CHIFFRES_METIERS;
  assert.match(D.releve, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(D.offres, /^\d{4}T[1-4]$/);
  assert.ok(Object.keys(D.parCode).length >= 1900);
  D.familles.forEach((nom) => assert.ok(nom && !/[\u2013\u2014']/.test(nom), nom));
  Object.entries(D.parCode).forEach(([code, c]) => {
    assert.ok(K.parCode[code], 'code inconnu de l’application : ' + code);
    (c.p || []).forEach((x) => assert.ok(D.familles[x[0]] && x.length === 4 && x.slice(1).every((n) => n === 0 || (n > 1000 && n < 20000)), code));
    if (c.o && c.o.length > 1) { assert.ok(c.o.length === 3 && c.o[1] > 1000 && c.o[2] >= c.o[1] && c.o[2] <= c.o[1] * 3.5, code); }
    if (c.t !== undefined) { assert.ok([1, 2, 3, 4, 5].includes(c.t), code); }
  });
});

test('chiffres de France Travail : fourchette invraisemblable écartée, métier sans rien absent', () => {
  const { construire } = require('../scripts/importFranceTravail/genererChiffres.js');
  const D = construire({ releve: '2026-12-24', parCode: {
    A1101: { poste: [['Conducteurs d\'engins', '2022', 2000, 2100, 2050]], offres: { periode: '2026T2', nombre: 40, bas: 1800, haut: 30000 }, tension: [{ codeNomenclature: 'PERSPECTIVE', codePeriode: '2025', valeurPrincipaleNombre: 4 }] },
    A1102: { poste: [], offres: null, tension: [] },
    A1103: { poste: [], offres: { periode: '2026T2', nombre: 10, bas: 1800, haut: 2500 }, tension: [] }
  } });
  assert.deepStrictEqual(D.parCode, { A1101: { p: [[0, 2000, 2100, 2050]], o: [40], t: 4 }, A1103: { o: [10, 1800, 2500] } });
  assert.deepStrictEqual(D.familles, ['Conducteurs d’engins']);
});

test('formation : table générée cohérente, domaines rattachés par le Formacode', () => {
  const F = require('../data/formationMetiers.js').FORMATION_METIERS;
  assert.match(F.periode, /^\d{4}T[1-4]$/);
  assert.ok(F.ensemble > 0 && F.ensemble <= 100 && Object.keys(F.parCode).length >= 1900);
  Object.values(F.domaines).forEach(([nom, taux]) => assert.ok(nom && !/[\u2013\u2014']/.test(nom) && taux > 0 && taux <= 100, nom));
  Object.entries(F.parCode).forEach(([code, champs]) => {
    assert.ok(K.parCode[code], 'code inconnu de l’application : ' + code);
    assert.ok(champs.length && champs.every((c) => F.domaines[c]) && new Set(champs).size === champs.length, code);
  });
  const { construire } = require('../scripts/importFranceTravail/genererFormation.js');
  const D = construire({ 434: { taux: 66.4, personnes: 500 }, 318: { taux: 68, personnes: 900 }, 133: { taux: 62, personnes: 40 } }, 61,
    [{ code: 'N4301', formacodes: [{ code: '43436' }, { code: '31845' }, { code: '31840' }, { code: '13354' }] }, { code: 'A1101', formacodes: [{ code: '13354' }] }], '2026-12-25', '2026T2');
  assert.deepStrictEqual(D.parCode, { N4301: ['318', '434'] });
  assert.deepStrictEqual(D.domaines['434'], ['Santé', 66]);
});

test('assistant : seules les vraies questions choisies partent, avec la zone', () => {
  const L = require('../modules/au-quotidien/logique.js');
  const q = L.aqQuestionsChoisies(['« Nuit » : comment cela se passe-t-il concrètement ?'],
    { a1: true, 'm:« Nuit » : comment cela se passe-t-il concrètement ?': true }, 'Puis-je commencer à mi-temps ?\nje réfléchis\n');
  assert.strictEqual(q.length, 3);
  assert.strictEqual(q[1], L.AQ_QUESTIONS_ASSISTANT[0][1][0][1]);
  // née d'un avis : envoyée d'office, sauf si la personne la retire
  assert.deepStrictEqual(L.aqQuestionsChoisies(['Une ?'], {}, ''), ['Une ?']);
  assert.deepStrictEqual(L.aqQuestionsChoisies(['Une ?'], { 'm:Une ?': false }, ''), []);
  assert.strictEqual(L.aqLignesSansQuestion('Puis-je ?\nje réfléchis\n'), 1);
  assert.strictEqual(L.aqMajuscules('été ?\n  où ?'), 'Été ?\n  Où ?');
  const zone = L.aqZone('Dordogne (24)', 'Bergerac', '30');
  assert.ok(zone.startsWith('dans un rayon de 30 km autour de Bergerac, Dordogne (24)'));
  assert.strictEqual(L.aqZone('Dordogne (24)', '', '30'), 'le département : Dordogne (24)');
  const texte = L.aqDemandeAssistant('Cuisinier', zone, q);
  assert.ok(texte.includes('Mes questions :\n1. '));
  assert.ok(texte.includes('je parle de cette zone : dans un rayon de 30 km'));
  assert.ok(!texte.includes('je réfléchis'));
});

test('offres : lien vers France Travail selon la ville, le département ou la France', () => {
  const L = require('../modules/au-quotidien/logique.js');
  const base = 'https://candidat.francetravail.fr/offres/recherche?motsCles=Cuisinier';
  assert.strictEqual(L.aqLienOffres('Cuisinier', '24', '24037', '30'), base + '&lieux=24037&rayon=30&offresPartenaires=true');
  assert.strictEqual(L.aqLienOffres('Cuisinier', '24', '', '30'), base + '&lieux=24D&offresPartenaires=true');
  assert.strictEqual(L.aqLienOffres('Cuisinier', '', '', ''), base + '&offresPartenaires=true');
});

test('départements : les 101, sans doublon', () => {
  const D = require('../data/departements.js').DEPARTEMENTS_FRANCE;
  assert.strictEqual(D.length, 101);
  assert.strictEqual(new Set(D.map(d => d[0])).size, 101);
});

test('au quotidien : chaque métier a ses types d’employeurs, avec un intitulé lisible', () => {
  const { SECTEURS_EMPLOI: S } = require('../data/secteursEmploi.js');
  Object.keys(K.parCode).forEach((code) => {
    const e = S.parCode[code];
    assert.ok(e && e.t.length, code);
    e.t.forEach((c) => assert.ok(S.types[c], code + ' ' + c));
    e.s.forEach((i) => assert.ok(S.secteurs[i], code));
  });
  assert.ok(S.parCode.G1602.t.map((c) => S.types[c]).includes('Restaurants, cafés et restauration collective'));
  assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(S)));
});

test('territoire : table générée cohérente, chiffres trop fragiles écartés', () => {
  const { TERRITOIRE_METIERS: T } = require('../data/territoireMetiers.js');
  assert.match(T.releve, /^\d{4}-\d{2}-\d{2}$/);
  [T.retour, T.offres, T.embauches].forEach((p) => assert.match(p, /^\d{4}T[1-4]$/));
  assert.ok(Object.keys(T.parCode).length >= 1700);
  Object.entries(T.parCode).forEach(([code, e]) => {
    assert.ok(K.parCode[code], 'code inconnu de l’application : ' + code);
    (e.r || []).forEach((n) => assert.ok(n === null || (Number.isInteger(n) && n >= 0 && n <= 100), code));
    (e.d || []).forEach((n) => assert.ok(n === null || [1, 2, 3, 4, 5].includes(n), code));
    (e.o || []).forEach((n) => assert.ok(n === null || (n >= 0 && n % 10 === 0), code));
  });
});

test('territoire : sous le seuil de retours à l’emploi, aucun pourcentage', () => {
  const { construire, RETOURS_MINIMUM } = require('../scripts/importFranceTravail/genererTerritoire.js');
  const ligne = (k, valeurs) => ({ k, r: { listeValeursParPeriode: valeurs.map((v) => Object.assign({ codePeriode: '2026T1' }, v)) } });
  const retour = (k, n, taux) => ligne(k, [{ codeNomenclature: 'SUP1M', valeurPrincipaleNombre: n, valeurSecondaireTaux: taux }]);
  const D = construire({
    retour_metier: [retour('DEP:24:A1101', RETOURS_MINIMUM, 41), retour('DEP:87:A1101', RETOURS_MINIMUM - 10, 90), retour('DEP:87:A1102', 10, 50)],
    retour_total: [retour('NAT:FR:CUMUL', 1000, 37)],
    offres_metier: [ligne('DEP:24:A1101', [{ codeNomenclature: 'TOFF-CUMUL12MOIS', valeurPrincipaleNombre: 0 }])],
    embauches_metier: [], difficulte_metier: [ligne('REG:75:A1101', [{ codeNomenclature: 'PERSPECTIVE', valeurPrincipaleNombre: 4 }])]
  }, '2026-12-25');
  assert.deepStrictEqual(D.parCode, { A1101: { r: [null, null, 41, null], o: [0, null], d: [4, null, null] } });
  assert.deepStrictEqual(D.ensemble, [37, null, null, null]);
});

test('territoire : la fiche dit les chiffres sans promettre, et se tait sans chiffre', () => {
  const vm = require('node:vm');
  const bac = { TERRITOIRE_METIERS: require('../data/territoireMetiers.js').TERRITOIRE_METIERS, echapperAttribut: (t) => String(t), window: {}, console };
  vm.createContext(bac);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'modules', 'au-quotidien', 'index.js'), 'utf8'), bac);
  // Un seul département à la fois (consigne 1091) : sans département connu, les deux boutons ; sinon le sien seulement.
  const sans = vm.runInContext("_aqTerritoireFiche('J1501')", bac);
  assert.match(sans, /data-aq-departement="24"/);
  assert.match(sans, /data-aq-departement="87"/);
  assert.doesNotMatch(sans, /en Dordogne|en Haute-Vienne/);
  bac.departementRessourcesMemorise = () => '24';
  const h = vm.runInContext("_aqTerritoireFiche('J1501')", bac);
  assert.match(h, /en Dordogne/);
  assert.doesNotMatch(h, /en Haute-Vienne/);
  bac.departementRessourcesMemorise = () => '87';
  assert.doesNotMatch(vm.runInContext("_aqTerritoireFiche('J1501')", bac), /en Dordogne/);
  assert.match(h, /pas une promesse d’embauche/);
  assert.match(h, /relevés le 25\/12\/2026/);
  assert.equal(vm.runInContext("_aqDouzeMois('2026T2')", bac), 'de juillet 2025 à juin 2026');
  assert.equal(vm.runInContext("_aqDouzeMois('2026T4')", bac), 'de janvier 2026 à décembre 2026');
  assert.equal(vm.runInContext("_aqTerritoireFiche('Z0000')", bac), '');
});
