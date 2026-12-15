'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const C = require('../outils/veilleCompteurs.js');

function ecrire(racine, chemin, texte) { const p = path.join(racine, chemin); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, texte); }
function projet() {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'compteurs-'));
  ecrire(r, 'data/lexique.js', "const LEXIQUE_FICHES = [\n  { id: 'seul', detailsAJour: { verifieLe: '2026-11-03' } },\n  { id: 'lie', detailsAJour: { verifieLe: '2026-11-03' }, suivi: { verifieLe: '2026-11-07' } }\n];\nconst LEXIQUE_SECOND_NIVEAU = [\n  { id: 'second-niveau-seul', suivi: { verifieLe: '2026-12-02' } }\n];\n");
  ecrire(r, 'outils/lexique_chiffres_depuis_fiches.txt', 'lie | rayon-fiche\n');
  ecrire(r, 'modules/comprendre-les-chiffres/contenu/medecins.md', '---\nverifie_le: 2026-09\n---\ntexte\n');
  ecrire(r, 'modules/comprendre-le-cadre/contenu/emploi/rayon-fiche.md', '---\ntitre: T\nverifie_le: 2026-11-27\n---\nUn délai de 6 mois.\n');
  return r;
}

test('compteurs : tout ce qui n\'a pas été revérifié depuis la tournée est signalé', function () {
  const r = projet();
  assert.deepStrictEqual(C.pasRevus(r, '2026-12-14').map(function (x) { return x.id; }).sort(), ['lie', 'lie', 'medecins.md', 'rayon-fiche', 'second-niveau-seul', 'seul']);
});

test('compteurs : le clic redate les mots et les fichiers relus, jamais le bloc qui suit une fiche', function () {
  const r = projet();
  const d = C.deposer(r, '', { lexique: ['seul', 'lie', 'second-niveau-seul'], chiffres: ['medecins.md'] });
  assert.ok(d.ok, d.erreur);
  ecrire(r, C.CHEMIN_SAS, d.texte);
  const v = C.valider(r, '2027-03-01');
  assert.ok(v.ok, v.erreur);
  const lx = v.prevus['data/lexique.js'];
  assert.ok(lx.indexOf("id: 'seul', detailsAJour: { verifieLe: '2027-03-01' }") !== -1);
  assert.ok(lx.indexOf("id: 'lie', detailsAJour: { verifieLe: '2026-11-03' }, suivi: { verifieLe: '2027-03-01' }") !== -1);
  assert.ok(lx.indexOf("suivi: { verifieLe: '2027-03-01' } }\n];") !== -1);
  assert.match(v.prevus['modules/comprendre-les-chiffres/contenu/medecins.md'], /verifie_le: 2027-03\n/);
  assert.deepStrictEqual(C.lister(r).lexique.length, 3);
  assert.ok(v.prevus[C.CHEMIN_SAS].indexOf('|', v.prevus[C.CHEMIN_SAS].indexOf('\n')) === -1);
});

test('compteurs : revérifier sans rien changer n\'annonce pas une nouveauté', function () {
  const source = '---\nverifie_le: 2026-12-06\nsources:\n---\n';
  assert.strictEqual(C.redaterFichier(source, '2027-03-01', 'salaires-france-insee.md'), '---\nverifie_le: 2027-03-01\ndonnees_du: 2026-12-06\nsources:\n---\n');
  assert.ok(C.redaterFichier(source, '2027-03-01', 'medecins-regions-france.md').indexOf('donnees_du') === -1);
});

test('compteurs : « Qui fait quoi » repart si le site répond et si l\'activité est ouverte', function () {
  const bon = { date: '2027-03-02 10:00', verdict: 'complet', motif: '' }, muet = { date: '2027-03-02 10:00', verdict: 'main', motif: 'sans-reponse' };
  const R = C.raisonDeNePasRedater, site = { site: 'https://exemple.fr/' };
  assert.strictEqual(R('employeurs', site, bon, '', '2027-03-01'), '');
  assert.strictEqual(R('employeurs', site, bon, 'ouvert', '2027-03-01'), '');
  assert.ok(R('employeurs', site, bon, 'ferme', '2027-03-01'));
  assert.ok(R('employeurs', site, muet, 'ouvert', '2027-03-01'));
  assert.strictEqual(R('employeurs', { site: '' }, { date: '2027-03-02 10:00', verdict: 'complet', repertoire: { etat: 'ouvert' } }, '', '2027-03-01'), '');
  assert.ok(R('lieux', { site: '' }, muet, '', '2027-03-01'));
  assert.ok(R('offres', {}, muet, '', '2027-03-01'));
  assert.ok(R('lieux', site, bon, '', '2027-03-03'), 'un test d\'avant la tournée ne vaut pas');
});

test('compteurs : seule la date déjà écrite change dans un registre', function () {
  const r = '# x | y\r\na | asso | A | d | c | z | t | https://a.fr/ | 24 | r | s | 2026-10-17 | m@a.fr\r\nb | asso | B | d | c | z | t | | 24 | r | s |\r\n';
  const s = C.redaterRegistre(r, 'lieux', ['a', 'b'], '2027-03-02');
  assert.strictEqual(s, r.replace('2026-10-17', '2027-03-02'));
});

test('compteurs : un identifiant sans date est refusé', function () {
  assert.strictEqual(C.deposer(projet(), '', { lexique: ['inconnu'] }).ok, false);
});
