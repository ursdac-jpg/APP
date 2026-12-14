/* Prospection des employeurs (consigne 904) : ce qui décide de déposer ou non une fiche. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../scripts/prospectionEmployeurs.js');

test('un numéro n’est confirmé que s’il est le même dans deux sources', () => {
  assert.strictEqual(P.recouper({ sources: { 'bottin.fr': '05 53 00 00 01' } }), null);
  assert.strictEqual(P.recouper({ sources: { 'bottin.fr': '05 53 00 00 01', OpenStreetMap: '05 53 00 00 02' } }), null);
  assert.strictEqual(P.recouper({ sources: { 'bottin.fr': '05 53 00 00 01', OpenStreetMap: '05 53 00 00 01' } }).tel, '05 53 00 00 01');
});

test('un mot général ne suffit pas à dire que deux noms sont le même', () => {
  assert.strictEqual(P.memeNom(P.forts('Garage de Bergerac'), P.forts('Garage Bergerac Sud')), false);
  assert.strictEqual(P.memeNom(P.forts('SARL Galinats'), P.forts('Galinats Bergerac')), true);
});

test('les numéros de mobile et les écritures internationales sont lus correctement', () => {
  assert.strictEqual(P.telephone('+33 5 53 00 00 00'), '05 53 00 00 00');
  assert.strictEqual(P.telephone('3631'), '');
});

test('ce qui est déjà chez nous ou n’est pas un employeur à proposer est retiré', () => {
  const base = { nom: 'Atelier Fictif', raison: '', sigle: '', enseignes: [], commune: 'NONTRON', adresse: '1 rue X 24300 NONTRON', ape: '43.21A', juridique: '5710' };
  const moi = { connus: [], sirets: new Set(['11111111111111']) };
  assert.strictEqual(P.manquants([Object.assign({ siret: '22222222222222' }, base)], moi).length, 1);
  assert.strictEqual(P.manquants([Object.assign({ siret: '11111111111111' }, base)], moi).length, 0);
  assert.strictEqual(P.manquants([Object.assign({ siret: '33333333333333' }, base, { juridique: '7210' })], moi).length, 0);
});

test('la ligne de sas porte le numéro, le numéro d’établissement et la preuve', () => {
  const l = P.ligneDeSas({ siret: '22222222222222', nom: 'ATELIER FICTIF SAS', enseignes: [], adresse: '1 RUE DU TEST 24300 NONTRON', cp: '24300', effectif: '11', ape: '43.21A', site: '' },
    { tel: '05 53 00 00 01', source: 'numéro identique sur bottin.fr et Google Maps' }, 'Nontron').split(' | ');
  assert.strictEqual(l[2], 'Atelier Fictif');
  assert.strictEqual(l[3], 'btp');
  assert.strictEqual(l[4], 'Nontron:1 Rue du Test, 24300 Nontron:05 53 00 00 01');
  assert.match(l[9], /https:\/\/annuaire-entreprises\.data\.gouv\.fr\), SIRET 22222222222222, 10 à 19 salariés/);
});

test('le numéro est retrouvé dans une page, quelle que soit sa mise en forme', () => {
  assert.strictEqual(P.numeroDansTexte('05 53 00 00 01', '<p>Tél. 05.53.00.00.01</p>'), true);
  assert.strictEqual(P.numeroDansTexte('05 53 00 00 01', '<a href="tel:+33553000001">Appeler</a>'), true);
  assert.strictEqual(P.numeroDansTexte('05 53 00 00 01', 'référence 9053000002'), false);
});
