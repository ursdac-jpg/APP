const { test } = require('node:test');
const assert = require('node:assert/strict');

// Lecture d'un CV en PDF déposé (25/12/2026) : les retours à la ligne sont gardés ; sans eux la ville se lisait « Périgueux Tél »
// et tout le CV faisait une seule ligne à relire. Un prénom et un nom écrits sur deux lignes restent repérés.
const { texteDepuisItemsPdf, detecterCoordonneesSensibles, extraireIdentiteCapteeDepuisTexte } = require('../data/metiers.js');

const noms = (t) => detecterCoordonneesSensibles(t).filter((x) => x.icone === '🪪').map((x) => x.valeur);

test('les morceaux d’une page gardent leurs retours à la ligne, sans changer leur ordre', () => {
  const t = texteDepuisItemsPdf([{ str: '24000 Périgueux', hasEOL: true }, { str: 'Tél :' }, { str: '06 12 34 56 78', hasEOL: true }]);
  assert.equal(t, '24000 Périgueux\nTél : 06 12 34 56 78\n');
  assert.equal(extraireIdentiteCapteeDepuisTexte(t).valeurs.ville, 'Périgueux');
});

test('prénom et nom sur les deux premières lignes : repérés pour être masqués', () => {
  assert.deepEqual(noms('Camille\nMARTIN\n06.12.34.56.78'), ['Camille\nMARTIN']);
  assert.deepEqual(noms('Agente\nMARTIN\n06.12.34.56.78'), []);
  assert.deepEqual(noms('Vendeuse\nBOULANGERIE'), []);
});

test('prénom et nom sur deux lignes, confirmés par le courriel : les deux cases sont remplies', () => {
  const r = extraireIdentiteCapteeDepuisTexte('Camille\nMARTIN\nVendeuse\ncamille.martin@exemple.fr');
  assert.equal(r.valeurs.prenom, 'Camille');
  assert.equal(r.valeurs.nom, 'MARTIN');
});
