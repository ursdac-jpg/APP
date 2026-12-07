const test = require('node:test');
const assert = require('node:assert');
const r = require('../modules/retour-reponse/logique.js');

test('empreinte : les espaces en trop ne comptent pas, un vrai changement compte', () => {
  const a = r.retourReponseEmpreinte(['Vendeur  en rayon\n', 'offre', null]);
  assert.strictEqual(a, r.retourReponseEmpreinte(['Vendeur en rayon', 'offre', undefined]));
  assert.notStrictEqual(a, r.retourReponseEmpreinte(['Vendeur en caisse', 'offre', '']));
});

test('empreinte : un condensé court, le texte n’y est pas recopié', () => {
  const e = r.retourReponseEmpreinte(['Mon CV avec des informations personnelles '.repeat(50)]);
  assert.ok(e.length < 30);
  assert.doesNotMatch(e, /informations/);
});

test('lettre : changer de version n’est pas une retouche, modifier le texte en est une', () => {
  const lettre = { versions: [{ objet: 'a', texte: 'Un' }, { objet: 'b', texte: 'Deux' }], versionActive: 0, lettre: { texte: 'Un' } };
  r.retourReponseNoter(lettre, '', r.retourReponseSignatureLettre(lettre));
  lettre.versionActive = 1; lettre.lettre = { texte: 'Deux' };
  assert.strictEqual(r.retourReponseRetouchee(lettre, r.retourReponseSignatureLettre(lettre)), false);
  lettre.lettre.texte = 'Deux, retouché';
  assert.strictEqual(r.retourReponseRetouchee(lettre, r.retourReponseSignatureLettre(lettre)), true);
});

test('préparation d’entretien : retouche reconnue ; sans mémoire, jamais « retouchée »', () => {
  const f = { presentation: 'Bonjour', pointsAPreparer: ['a'] };
  assert.strictEqual(r.retourReponseRetouchee(f, r.retourReponseSignatureEntretien(f)), false);
  r.retourReponseNoter(f, 'x', r.retourReponseSignatureEntretien(f));
  f.pointsAPreparer = ['a', 'b'];
  assert.strictEqual(r.retourReponseRetouchee(f, r.retourReponseSignatureEntretien(f)), true);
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
  assert.match(r.htmlRetourReponseArrivee({ retouche: 'votre lettre' }), /retouché votre lettre dans « Vos documents »/);
  assert.match(r.htmlRetourReponseImportee({ titre: 'T', voir: 'Voir' }), /data-retour-reponse="voir"[\s\S]*data-retour-reponse="recoller"/);
  assert.match(r.htmlRetourReponseResultat('perimee', 'aller()'), /onclick="aller\(\)"/);
});

test('nouvelle analyse après des points traités : le nombre, et ce qui reste', () => {
  assert.match(r.htmlRetourReponseArrivee({ traites: 1 }), /traité 1 point de/);
  assert.match(r.htmlRetourReponseArrivee({ traites: 2 }), /traité 2 points de[\s\S]*dans votre CV restent[\s\S]*data-retour-reponse="ancienne"/);
});

test('parcours qui complète au lieu de remplacer, et texte retouché hors de « Vos documents »', () => {
  assert.match(r.htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true, suite: 'La nouvelle réponse complètera.' }), /complètera/);
  assert.match(r.htmlRetourReponseArrivee({ retouche: 'le texte de votre CV', ou: 'à l’étape « Vérifier »' }), /retouché le texte de votre CV à l’étape « Vérifier »[\s\S]*le remplace/);
});

test('nouvelle lecture après des réponses écrites : le nombre, et ce qui reste', () => {
  assert.match(r.htmlRetourReponseArrivee({ reponses: 1 }), /écrit 1 réponse aux[\s\S]*cette réponse sera effacée/);
  assert.match(r.htmlRetourReponseArrivee({ reponses: 3 }), /écrit 3 réponses[\s\S]*générales restent/);
});

test('textes : aucun tiret long ni le mot « IA »', () => {
  const fs = require('node:fs');
  const source = fs.readFileSync(require.resolve('../modules/retour-reponse/logique.js'), 'utf8');
  assert.doesNotMatch(source, /[–—]/);
  assert.doesNotMatch(source, /\bIA\b/);
});
