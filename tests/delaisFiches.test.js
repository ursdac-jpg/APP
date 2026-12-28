// « Pour ne rien rater » (délais à ne pas rater, alertes arnaques) : fichier généré à jour, forme des lignes, règles d'affichage.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
require('./_domStub').installerStubDom();
const M = require('../modules/comprendre-le-cadre/index.js');
const G = require('../scripts/genererDelais.js');

const RACINE = path.join(__dirname, '..');
const DELAIS = path.join(RACINE, 'modules/comprendre-le-cadre/donnees/delais.json');
const ARNAQUES = path.join(RACINE, 'modules/comprendre-le-cadre/donnees/arnaques.txt');

test('delais.json est identique à ce que produit scripts/genererDelais.js (sinon : node scripts/genererDelais.js)', () => {
  const r = G.construire();
  assert.deepStrictEqual(r.erreurs, []);
  assert.ok(r.delais.length >= 1, 'aucun délai');
  assert.strictEqual(fs.readFileSync(DELAIS, 'utf8').replace(/\r\n/g, '\n'), G.texteSortie(r.delais));
});

test('chaque délai a ses quatre textes, une date de vérification, une fiche existante, et aucun tiret long', () => {
  const liste = JSON.parse(fs.readFileSync(DELAIS, 'utf8'));
  liste.forEach((d) => {
    ['theme', 'quand', 'situation', 'resume', 'fiche', 'rayon', 'titre'].forEach((k) => assert.ok(String(d[k] || '').trim(), d.fiche + ' : ' + k + ' vide'));
    assert.match(d.verifie_le, /^\d{4}-\d{2}(-\d{2})?$/, d.fiche + ' : date de vérification absente');
    assert.ok(fs.existsSync(path.join(RACINE, 'modules/comprendre-le-cadre/contenu', d.rayon, d.fiche + '.md')) || fs.readdirSync(path.join(RACINE, 'modules/comprendre-le-cadre/contenu', d.rayon)).some((f) => /\.md$/.test(f) && fs.readFileSync(path.join(RACINE, 'modules/comprendre-le-cadre/contenu', d.rayon, f), 'utf8').indexOf('id: ' + d.fiche) !== -1), d.fiche + ' : fiche introuvable');
    assert.ok(!/[–—]/.test(JSON.stringify(d)), d.fiche + ' : tiret long');
    assert.ok(d.resume.length <= 330, d.fiche + ' : résumé trop long pour une carte');
  });
});

test('dates-limites.json est généré, à jour, sans tiret long, et chaque date est complète', () => {
  const r = G.construire();
  assert.strictEqual(fs.readFileSync(G.SORTIE_DATES, 'utf8').replace(/\r\n/g, '\n'), G.texteSortie(r.dates));
  r.dates.forEach((d) => {
    ['situation', 'resume', 'fiche', 'rayon', 'verifie_le'].forEach((k) => assert.ok(String(d[k] || '').trim(), d.fiche + ' : ' + k + ' vide'));
    assert.match(d.jusqu_au, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!/[–—]/.test(JSON.stringify(d)), d.fiche + ' : tiret long');
  });
});

test('chaque « Quand » donne un gros chiffre ; l\'unité garde « avant » et signale plusieurs durées', () => {
  JSON.parse(fs.readFileSync(DELAIS, 'utf8')).forEach((d) => assert.ok(M._comprendreLeCadreLireQuand(d.quand).nombre, d.fiche + ' : ' + d.quand));
  assert.deepStrictEqual(M._comprendreLeCadreLireQuand('24 heures pour prévenir'), { nombre: '24', unite: 'heures', jours: 1 });
  assert.strictEqual(M._comprendreLeCadreLireQuand('3 mois avant ou 5 mois après').unite, 'mois avant');
  assert.strictEqual(M._comprendreLeCadreLireQuand('12 mois, 2 ans ou 3 ans pour saisir').unite, 'mois ou plus');
  assert.strictEqual(M._comprendreLeCadreLireQuand('3 jours ouvrés').unite, 'jours ouvrés');
  assert.deepStrictEqual(M._comprendreLeCadreLireQuand('15 de chaque mois au plus tard'), { nombre: '15', unite: 'de chaque mois', jours: 15, repete: true });
  assert.strictEqual(M._comprendreLeCadreUrgence(21).classe, 'court');
  assert.strictEqual(M._comprendreLeCadreUrgence(90).classe, 'moyen');
  assert.strictEqual(M._comprendreLeCadreUrgence(91).classe, 'long');
});

test('une date passée sort de la page ; une date locale ne se montre qu\'au bon département', () => {
  const l = [{ jusqu_au: '2026-12-31' }, { jusqu_au: '2026-12-25' }, { jusqu_au: '2027-03-31', departement: '87' }];
  assert.strictEqual(M._comprendreLeCadreJoursRestants('2026-12-31', '2026-12-26'), 5);
  assert.strictEqual(M._comprendreLeCadreDatesAffichables(l, '2026-12-26', null).length, 1);
  assert.strictEqual(M._comprendreLeCadreDatesAffichables(l, '2026-12-26', '87').length, 2);
  assert.strictEqual(M._comprendreLeCadreDatesAffichables(l, '2026-12-31', '24').length, 1);
  assert.strictEqual(M._comprendreLeCadreDatesAffichables(l, '2027-01-01', null).length, 0);
});

test('les alertes « a-valider » ne se montrent que sur l\'ordinateur de travail ; familles connues', () => {
  const liste = [{ id: 'b', statut: 'a-valider', verifiee: '2026-12-26' }];
  assert.strictEqual(M._comprendreLeCadreArnaquesAffichables(liste, '2026-12-26').length, 0);
  assert.strictEqual(M._comprendreLeCadreArnaquesAffichables(liste, '2026-12-26', true).length, 1);
  M._comprendreLeCadreParserArnaques(fs.readFileSync(ARNAQUES, 'utf8')).forEach((a) => {
    assert.ok(['emploi', 'aides', 'argent', 'logement', 'telephone', 'route'].indexOf(a.theme) !== -1, a.id + ' : famille inconnue');
    assert.ok(a.exemple, a.id + ' : message d\'exemple absent');
  });
});

test('le regroupement par thème garde l\'ordre d\'apparition et ne perd aucun délai', () => {
  const g = M._comprendreLeCadreGrouperDelais([{ theme: 'B', n: 1 }, { theme: 'A', n: 2 }, { theme: 'B', n: 3 }]);
  assert.deepStrictEqual(g.map((x) => x.theme), ['B', 'A']);
  assert.strictEqual(g[0].delais.length, 2);
  assert.deepStrictEqual(M._comprendreLeCadreGrouperDelais(null), []);
});

test('âge en mois : jour compris, dates illisibles = null', () => {
  assert.strictEqual(M._comprendreLeCadreAgeEnMois('2026-05-10', '2026-11-05'), 5);
  assert.strictEqual(M._comprendreLeCadreAgeEnMois('2026-05-05', '2026-11-05'), 6);
  assert.strictEqual(M._comprendreLeCadreAgeEnMois('2025-11-06', '2026-11-05'), 11);
  assert.strictEqual(M._comprendreLeCadreAgeEnMois('2026-05', '2026-11-05'), 6);
  assert.strictEqual(M._comprendreLeCadreAgeEnMois('bientôt', '2026-11-05'), null);
});

test('arnaques.txt : chaque ligne est lisible, identifiants uniques, adresses en https, dates valides, aucun tiret long', () => {
  const texte = fs.readFileSync(ARNAQUES, 'utf8');
  const lignes = texte.split(/\r?\n/).filter((l) => l.trim() && l.trim()[0] !== '#');
  const lues = M._comprendreLeCadreParserArnaques(texte);
  assert.strictEqual(lues.length, lignes.length, 'une ligne d\'alerte est mal formée (13 colonnes séparées par « | » attendues)');
  const ids = {};
  lues.forEach((a) => {
    assert.ok(!ids[a.id], 'identifiant en double : ' + a.id); ids[a.id] = true;
    assert.ok(['a-valider', 'valide'].indexOf(a.statut) !== -1, a.id + ' : statut inconnu');
    ['titre', 'sePasse', 'quoiFaire', 'signaler', 'sourceLibelle'].forEach((k) => assert.ok(a[k], a.id + ' : ' + k + ' vide'));
    assert.ok(a.sourceUrl, a.id + ' : adresse de source absente ou pas en https (une alerte se fonde sur une page officielle ouverte)');
    assert.match(a.ajoutee, /^\d{4}-\d{2}-\d{2}$/); assert.match(a.verifiee, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!/[–—]/.test(JSON.stringify(a)), a.id + ' : tiret long');
  });
});

test('seules les alertes validées et vérifiées depuis moins de 12 mois s\'affichent, les plus récentes d\'abord, 30 au plus', () => {
  const a = (id, statut, verifiee) => ({ id: id, statut: statut, verifiee: verifiee });
  const liste = [a('x1', 'a-valider', '2026-11-01'), a('x2', 'valide', '2025-11-04'), a('x3', 'valide', '2025-11-06'), a('x4', 'valide', '2026-10-01'), a('x5', 'valide', 'n importe quoi')];
  assert.deepStrictEqual(M._comprendreLeCadreArnaquesAffichables(liste, '2026-11-05').map((x) => x.id), ['x4', 'x3']);
  const beaucoup = [];
  for (let i = 1; i <= 31; i++) { beaucoup.push(a('b' + i, 'valide', '2026-10-' + (i < 10 ? '0' : '') + i)); }
  const r = M._comprendreLeCadreArnaquesAffichables(beaucoup, '2026-11-05');
  assert.strictEqual(r.length, 30);
  assert.strictEqual(r[0].id, 'b31');
});

test('une ligne d\'alerte mal formée ou une adresse sans https est écartée, jamais une exception', () => {
  const l = M._comprendreLeCadreParserArnaques('# commentaire\n\nid | valide | titre seulement\n' + ['a1', 'valide', 'T', 'p', 'r', 'f', 's', 'L', 'http://pas-securise.fr', '2026-11-05', '2026-11-05'].join(' | '));
  assert.strictEqual(l.length, 1);
  assert.strictEqual(l[0].sourceUrl, '');
});

test('Délais et arnaques : « Nouveautés » donne les mêmes conseils que « Comprendre le cadre »', () => {
  const fs = require('node:fs'), path = require('node:path');
  const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');
  const cc = lire('modules', 'comprendre-le-cadre', 'index.js');
  const nv = lire('modules', 'nouveautes', 'pourNeRienRater.js');
  // Un seul assemblage des conseils : la page du module et la façade des Nouveautés l'appellent toutes les deux.
  const conseils = cc.slice(cc.indexOf('function _comprendreLeCadreRenduConseils('), cc.indexOf('function _comprendreLeCadreRenduArnaques('));
  ['Reflexes', 'Urgence', 'Filigrane'].forEach((bloc) => assert.ok(conseils.indexOf('_comprendreLeCadreRendu' + bloc + '(') !== -1, bloc + ' est dans les conseils communs'));
  const page = cc.slice(cc.indexOf('function _comprendreLeCadreRenduArnaques('), cc.indexOf('function _comprendreLeCadreBrancherArnaques('));
  assert.ok(page.indexOf('_comprendreLeCadreRenduConseils()') !== -1, 'la page du module passe par les conseils communs');
  assert.ok(cc.indexOf('function comprendreLeCadreRenduConseilsArnaques() { return _comprendreLeCadreRenduConseils(true); }') !== -1);
  assert.ok(nv.indexOf('comprendreLeCadreRenduConseilsArnaques()') !== -1 && nv.indexOf('comprendreLeCadrePhrasePnrr(cle)') !== -1, 'les Nouveautés affichent conseils et phrase de prudence');
  assert.ok(cc.indexOf('<details class="cc-filigrane"><summary>') !== -1, 'le filigrane est plié, titre toujours visible');
  assert.ok(cc.indexOf('COMPRENDRE_LE_CADRE_PHRASES_PNRR.delais') !== -1 && cc.indexOf('COMPRENDRE_LE_CADRE_PHRASES_PNRR.arnaques') !== -1);
});

test('Alertes arnaques : chaque rubrique commence par une majuscule à l’écran', () => {
  const html = M._comprendreLeCadreRenduListeArnaques({ liste: [{ titre: 'Essai', theme: 'emploi', sePasse: 'un message arrive', reconnaitre: 'on presse', quoiFaire: 'raccrochez', signaler: 'au 33700', verifiee: '2026-12-26' }] });
  ['Un message arrive', 'On presse', 'Raccrochez', 'Au 33700'].forEach((mot) => assert.ok(html.indexOf('</strong> ' + mot) !== -1, mot));
});
