// Page « Les aides » : réglages cohérents avec les fiches, liens « fiche: » valables, recherche avec les mots de tous les jours, département.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const R = require('../data/aides.js');
const L = require('../modules/les-aides/logique.js');

const CONTENU = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');
const INDEX = (() => {
  const texte = fs.readFileSync(path.join(__dirname, '..', 'data', 'indexFichesCadre.js'), 'utf8');
  return new Function(texte + '\nreturn INDEX_FICHES_CADRE;')();
})();
const parId = new Map(INDEX.map(f => [f.id, f]));
const liste = L.lesAidesListe(INDEX, R, null);
const chercher = (mots, situation) => L.lesAidesFiltrer(liste, mots, situation || '', R.AIDES_SYNONYMES, null).map(a => a.id);

test('les identifiants cités par les réglages existent, et chaque aide a une situation connue', () => {
  for (const id of R.AIDES_FICHES_ANCIENNES.concat(Object.keys(R.AIDES_SITUATIONS_PAR_FICHE))) {
    assert.ok(parId.has(id), 'fiche inconnue dans data/aides.js : ' + id);
  }
  assert.equal(new Set(R.AIDES_FICHES_ANCIENNES).size, R.AIDES_FICHES_ANCIENNES.length, 'identifiant en double');
  const connues = new Set(R.AIDES_SITUATIONS.map(s => s[0]));
  for (const a of liste) {
    assert.ok(a.situations.length, 'aide sans situation : ' + a.id);
    a.situations.forEach(s => assert.ok(connues.has(s), 'situation inconnue : ' + s + ' (' + a.id + ')'));
  }
});

test('chaque bouton « fiche: » d’une fiche d’aide mène à une fiche existante', () => {
  const morts = [];
  for (const f of INDEX.filter(x => x.aide)) {
    const texte = fs.readFileSync(path.join(CONTENU, f.rayon, f.id + '.md'), 'utf8');
    for (const m of texte.matchAll(/\]\(fiche:([a-z0-9-]+)\/([a-z0-9-]+)\)/g)) {
      if (!fs.existsSync(path.join(CONTENU, m[1], m[2] + '.md'))) { morts.push(f.id + ' -> ' + m[1] + '/' + m[2]); }
    }
  }
  assert.deepEqual(morts, []);
});

test('la recherche comprend les mots de tous les jours', () => {
  assert.ok(chercher('essence').some(id => id.startsWith('mobilite-')));
  assert.ok(chercher('loyer').includes('logement-fonds-de-solidarite-logement'));
  assert.ok(chercher('fin de chômage').includes('budget-aide-de-fin-de-droits'));
  assert.ok(chercher('permis de conduire').includes('mobilite-aide-permis-region'));
  assert.ok(chercher('rsa').includes('budget-aide-rsa'));
  assert.ok(chercher('obsèques').includes('budget-aide-capital-deces'));
  assert.deepEqual(chercher('zzzz'), []);
});

test('une situation filtre la liste, et le département écarte les aides de l’autre département', () => {
  assert.ok(chercher('', 'famille').includes('budget-aide-rentree-scolaire'));
  assert.ok(!chercher('', 'deplacer').includes('budget-aide-rentree-scolaire'));
  const en87 = L.lesAidesListe(INDEX, R, '87').map(a => a.id);
  assert.ok(en87.includes('logement-aide-fsl-haute-vienne'));
  assert.ok(!en87.includes('logement-aide-fsl-dordogne'));
  assert.ok(en87.includes('budget-aide-rsa'));
});

test('une aide abandonnée reste dans la liste, rangée en dernier', () => {
  const abandonnees = liste.filter(a => a.abandonnee);
  if (!abandonnees.length) { return; }
  const ids = L.lesAidesFiltrer(liste, '', '', [], null).map(a => a.id);
  assert.ok(ids.indexOf(abandonnees[0].id) >= ids.length - abandonnees.length);
});
