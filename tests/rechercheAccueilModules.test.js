// La barre de recherche de l'accueil retrouve les modules par leur nom (12/12/2026).
const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8') + ';';
const ctx = { console: console };
ctx.window = ctx; ctx.globalThis = ctx;
ctx.mtOuvert = () => true; ctx.buiaOuvert = () => true;
vm.createContext(ctx);
vm.runInContext(['data/actionsProfessionnelles.js', 'data/personnesMaterielsLieux.js', 'data/environnementsTravail.js', 'data/metiers.js', 'data/baseConnaissancesERIP.js', 'data/buiaModeles.js'].map(lire).join('\n'), ctx);
const cibles = (q) => vm.runInContext('rechercherBaseConnaissances(' + JSON.stringify(q) + ')', ctx)
  .flatMap((g) => g.resultats.map((r) => r.cible)).filter(Boolean);

test('recherche de l’accueil : les modules et les tuiles sortent par leur nom, en premier', () => {
  [['Comprendre les chiffres', 'route:comprendre-les-chiffres-intro'], ['Comprendre le cadre', 'route:se-tenir-informe-intro'],
    ['Qui fait quoi', 'route:mon-territoire-intro'], ['Employeurs près de chez moi', 'route:employeurs-intro'],
    ['Lettre et entretien en version rapide', 'carte:mesdocuments']].forEach(([q, cible]) => assert.equal(cibles(q)[0], cible, q));
});

test('recherche de l’accueil : une demande prête de « Bien utiliser l’IA » sort par son nom', () => {
  assert.ok(cibles('comprendre un courrier').includes('fn:buia-modele-4'));
  assert.ok(cibles('préparer un atelier').includes('fn:buia-modele-13'));
  // Jamais par les mots-clés larges : « emploi » n'affiche pas la liste des demandes.
  assert.ok(!cibles('emploi').some((c) => c.startsWith('fn:buia-modele-')));
});

test('recherche de l’accueil : un sigle de trois lettres commence un mot, jamais au milieu (« rsa », « ats »)', () => {
  assert.ok(!cibles('rsa').includes('route:coherence-transversale'), 'rsa ne sort plus « conversation »');
  assert.equal(vm.runInContext('contientRechercheERIP("une conversation", "rsa")', ctx), false);
  assert.equal(vm.runInContext('contientRechercheERIP("le rsa jeune", "rsa")', ctx), true);
  assert.equal(vm.runInContext('contientRechercheERIP("les candidats", "ats")', ctx), false);
});
