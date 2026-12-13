// « Le refaire moi-même » : le classement en cours fait l'aller-retour par la disquette (13/12/2026).
const test = require('node:test');
const assert = require('node:assert');
const csa = require('../modules/cv-sans-assistant/logique.js');

const CV = ['Marie Essai', 'EXPÉRIENCES', 'Vendeuse, Boulangerie Martin, 2021 - 2023', 'Accueil des clients', 'FORMATION', 'CAP vente, 2020', 'LANGUES', 'Anglais A2'].join('\n');
const passer = o => JSON.parse(JSON.stringify(o));

test('le classement et les fiches reviennent tels quels', () => {
  const blocs = csa.csaDecouper(CV);
  const fiches = csa.csaConstruireFiches(blocs);
  csa.csaPoserReperes(fiches);
  const fichier = passer(csa.csaEtatPourFichier({ texte: CV, blocs, ecran: 'verifier', fiches, fichesBase: passer(fiches), fichesSig: 's' }, CV, { valeurs: { prenom: 'Marie' } }));
  const lu = csa.csaEtatDepuisFichier(fichier);
  assert.strictEqual(lu.texteCv, CV);
  assert.strictEqual(lu.etat.ecran, 'verifier');
  assert.deepStrictEqual(passer(lu.etat.blocs), passer(blocs));
  assert.deepStrictEqual(passer(lu.etat.fiches), passer(fiches));
  assert.strictEqual(lu.identite.valeurs.prenom, 'Marie');
});

test('rien à garder : ni blocs ni CV', () => {
  assert.strictEqual(csa.csaEtatPourFichier(null, CV), null);
  assert.strictEqual(csa.csaEtatPourFichier({ blocs: [] }, CV), null);
  assert.strictEqual(csa.csaEtatPourFichier({ blocs: csa.csaDecouper(CV) }, ''), null);
});

test('un fichier abîmé est refusé, des fiches abîmées sont reconstruites', () => {
  const blocs = csa.csaDecouper(CV);
  assert.strictEqual(csa.csaEtatDepuisFichier(null), null);
  assert.strictEqual(csa.csaEtatDepuisFichier({ texteCv: CV, blocs: 'x' }), null);
  assert.strictEqual(csa.csaEtatDepuisFichier({ texteCv: CV, blocs: [{ id: 1, lignes: ['a'], rub: 'inconnue' }] }), null);
  const lu = csa.csaEtatDepuisFichier({ texteCv: CV, blocs: passer(blocs), fiches: { experience: 'x' }, fichesBase: {} });
  assert.ok(lu);
  assert.strictEqual(lu.etat.fiches, undefined);
});
