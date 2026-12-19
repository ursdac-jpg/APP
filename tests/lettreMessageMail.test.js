const { test } = require('node:test');
const assert = require('node:assert/strict');
const { messageCourtDepuisLettre, signerMessageMail } = require('../modules/cv-editor/formatsLettreEntretien.js');

const LETTRE = 'Madame, Monsieur,\n\n' + 'Je vous adresse ma candidature pour un poste de vendeur.\n\n' + 'Le magasin réunit plusieurs univers.\n\n'
  + 'De 2021 à 2025, j’ai travaillé chez Carrefour.\n\n' + 'Je serais heureuse de vous rencontrer pour échanger sur ma candidature. Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.';

test('message par mail : des paragraphes entiers, l’appel, le début et la conclusion', () => {
  const m = messageCourtDepuisLettre(LETTRE).split('\n\n');
  assert.equal(m.length, 3);
  assert.equal(m[0], 'Madame, Monsieur,');
  assert.match(m[1], /candidature/);
  assert.match(m[2], /salutations distinguées\.$/);
});

test('formule de politesse à part : le paragraphe qui propose la rencontre vient avec', () => {
  const m = messageCourtDepuisLettre('Madame,\nUn.\nDeux.\nTrois.\nJe reste disponible pour vous rencontrer et vous présenter mon parcours en détail.\nCordialement,').split('\n\n');
  assert.deepEqual(m.slice(1), ['Un.', 'Je reste disponible pour vous rencontrer et vous présenter mon parcours en détail.', 'Cordialement,']);
});

test('lettre déjà courte : rien n’est retiré, et le nom signe une seule fois', () => {
  assert.equal(messageCourtDepuisLettre('Madame,\nUn.\nDeux.'), 'Madame,\n\nUn.\n\nDeux.');
  assert.equal(signerMessageMail('Cordialement,', { prenom: 'Sandrine', nom: 'Morel' }), 'Cordialement,\n\nSandrine Morel');
  assert.equal(signerMessageMail('Cordialement,\nSandrine Morel', { prenom: 'Sandrine', nom: 'Morel' }), 'Cordialement,\nSandrine Morel');
});
