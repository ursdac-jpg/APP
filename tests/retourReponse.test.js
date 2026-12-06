const test = require('node:test');
const assert = require('node:assert');
const r = require('../modules/retour-reponse/logique.js');

test('empreinte : les espaces en trop ne comptent pas, un vrai changement compte', () => {
  const a = r.retourReponseEmpreinte(['Vendeur  en rayon\n', 'offre', null]);
  assert.strictEqual(a, r.retourReponseEmpreinte(['Vendeur en rayon', 'offre', undefined]));
  assert.notStrictEqual(a, r.retourReponseEmpreinte(['Vendeur en caisse', 'offre', '']));
});

test('situation : rien sans réponse, à jour sans empreinte gardée, périmée si les informations changent', () => {
  assert.strictEqual(r.retourReponseSituation(false, 'a', 'b'), '');
  assert.strictEqual(r.retourReponseSituation(true, '', 'b'), 'la');
  assert.strictEqual(r.retourReponseSituation(true, 'b', 'b'), 'la');
  assert.strictEqual(r.retourReponseSituation(true, 'a', 'b'), 'perimee');
});

test('page des assistants : cachés seulement quand il n’y a rien à refaire', () => {
  assert.strictEqual(r.retourReponseMasqueLesAssistants({ situation: 'la' }), true);
  assert.strictEqual(r.retourReponseMasqueLesAssistants({ situation: 'la', nouvelleDemande: true }), false);
  assert.strictEqual(r.retourReponseMasqueLesAssistants({ situation: 'perimee' }), false);
  assert.strictEqual(r.retourReponseMasqueLesAssistants({ situation: '' }), false);
});

test('blocs : chaque situation a son titre et son bouton', () => {
  assert.strictEqual(r.htmlRetourReponseDemande({ situation: '' }), '');
  assert.match(r.htmlRetourReponseDemande({ situation: 'la' }), /Votre réponse est déjà là[\s\S]*data-retour-reponse="nouvelle"/);
  assert.match(r.htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true }), /data-retour-reponse="garder"/);
  const perimee = r.htmlRetourReponseDemande({ situation: 'perimee', quoi: 'votre CV' });
  assert.match(perimee, /Vous avez modifié votre CV depuis/);
  assert.doesNotMatch(perimee, /<button/);
  assert.strictEqual(r.htmlRetourReponseResultat('la'), '');
  assert.match(r.htmlRetourReponseResultat('perimee'), /avant votre dernière modification/);
  assert.match(r.htmlRetourReponseEchec(), /Votre réponse précédente est gardée/);
});

test('nouvelle réponse avec des cases cochées : le nombre, et les deux choix', () => {
  const un = r.htmlRetourReponseArrivee({ nombre: 1, unite: ['mot', 'mots'], lieu: 'Ma fiche' });
  assert.match(un, /coché 1 mot dans « Ma fiche »/);
  const trois = r.htmlRetourReponseArrivee({ nombre: 3, unite: ['mot', 'mots'], lieu: 'Ma fiche' });
  assert.match(trois, /coché 3 mots/);
  assert.match(trois, /data-retour-reponse="prendre"[\s\S]*data-retour-reponse="ancienne"/);
});

test('textes : aucun tiret long ni le mot « IA »', () => {
  const fs = require('node:fs');
  const source = fs.readFileSync(require.resolve('../modules/retour-reponse/logique.js'), 'utf8');
  assert.doesNotMatch(source, /[–—]/);
  assert.doesNotMatch(source, /\bIA\b/);
});
