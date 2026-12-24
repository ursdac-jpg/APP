// « Faire relire ma lettre » (consigne 1044) : la demande, ce que la personne colle par erreur, et la version ajoutée sans rien écraser.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const R = require('../modules/lettre-relecture/logique.js');

const modele = fs.readFileSync(path.join(__dirname, '..', 'prompts', 'lettre-relecture.md'), 'utf8');
const AVANT = { angle: 'Un moment à l’EHPAD', objet: 'Candidature', texte: 'Madame, Monsieur, je nettoie les chambres. Puis-je vous rencontrer ?', texteCourt: 'Court.' };

// Analyseur minimal, au même contrat que analyserReponseIALettre.
function analyser(texte) {
  const m = /\{[\s\S]*\}/.exec(texte);
  if (!m) { return { succes: false }; }
  try { return { succes: true, valeurs: { versions: JSON.parse(m[0]).versions } }; } catch (e) { return { succes: false }; }
}
const reponse = (texte) => '```json\n' + JSON.stringify({ versions: [{ angle: 'x', objet: 'Candidature', texte, texteCourt: '' }] }) + '\n```';

test('la demande porte le profil et la lettre choisie, sans repère restant', () => {
  const d = R.relectureDemande(modele, 'Métier visé : agent d’entretien. Prix : 3 $& euros', AVANT);
  assert.ok(!d.includes('{{'), 'repères remplacés');
  assert.ok(d.includes('Prix : 3 $& euros'), 'le signe $ reste tel quel');
  assert.ok(d.includes(JSON.stringify(AVANT.texte)));
  assert.ok(d.includes('TON PREMIER MESSAGE') && d.includes('APRÈS SA RÉPONSE'));
});

test('les coordonnées tapées dans la lettre ne partent pas', () => {
  const l = R.relectureSansCoordonnees({ objet: 'o', texte: 'Appelez Karim Bensaïd au 06 98 76 54 32.', texteCourt: '' }, ['06 98 76 54 32', 'Karim Bensaïd']);
  assert.ok(!l.texte.includes('06 98') && !l.texte.includes('Bensaïd'));
  assert.strictEqual(l.objet, 'o');
});

test('la demande collée par erreur n’est pas prise pour une nouvelle lettre', () => {
  const d = R.relectureDemande(modele, 'Profil', AVANT).replace(/<!--[\s\S]*?-->/, '');
  const v = R.relectureVerdict(d, AVANT.texte, analyser);
  assert.strictEqual(v.ok, false);
  assert.strictEqual(v.personnalise.texte, R.RELECTURE_MESSAGES.demande);
});

test('toute la conversation collée : la lettre qui suit la demande est retenue', () => {
  const d = R.relectureDemande(modele, 'Profil', AVANT).replace(/<!--[\s\S]*?-->/, '');
  const v = R.relectureVerdict(d + '\nCe qui est bien : …\n' + reponse('Une lettre nouvelle. Puis-je vous rencontrer ?'), AVANT.texte, analyser);
  assert.strictEqual(v.ok, true);
  assert.strictEqual(v.version.texte, 'Une lettre nouvelle. Puis-je vous rencontrer ?');
});

test('les questions collées, ou la même lettre : message clair', () => {
  assert.strictEqual(R.relectureVerdict('Ce qui est bien : … 1. Quels produits ?', AVANT.texte, analyser).personnalise.texte, R.RELECTURE_MESSAGES.questions);
  assert.strictEqual(R.relectureVerdict(reponse(AVANT.texte.replace('’', "'")), AVANT.texte, analyser).personnalise.texte, R.RELECTURE_MESSAGES.identique);
});

test('la lettre relue s’ajoute, sans écraser la première', () => {
  const etat = { versions: [Object.assign({}, AVANT), { angle: 'b', objet: 'o', texte: 'deux' }], versionActive: 0 };
  R.relectureAjouterVersion(etat, { objet: '', texte: 'relue', texteCourt: '' }, AVANT);
  assert.strictEqual(etat.versions.length, 3);
  assert.strictEqual(etat.versions[0].texte, AVANT.texte);
  assert.strictEqual(etat.versionActive, 2);
  assert.deepStrictEqual(etat.lettre, { objet: 'Candidature', texte: 'relue', texteCourt: 'Court.' });
  assert.strictEqual(etat.versions[2].angle, R.RELECTURE_AXE);
});

test('ancienne session sans liste de versions : la lettre actuelle est gardée', () => {
  const etat = { lettre: { objet: 'o', texte: 'seule' } };
  R.relectureAjouterVersion(etat, { texte: 'relue' }, etat.lettre);
  assert.deepStrictEqual(etat.versions.map((v) => v.texte), ['seule', 'relue']);
});

test('la demande de rencontre est repérée', () => {
  assert.ok(R.relectureDemandeUneRencontre('Puis-je venir vous rencontrer ?'));
  assert.ok(R.relectureDemandeUneRencontre('Je serais disponible pour un entretien.'));
  assert.ok(!R.relectureDemandeUneRencontre('Je suis agent d’entretien. Cordialement.'));
});
