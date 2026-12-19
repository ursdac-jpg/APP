const test = require('node:test');
const assert = require('node:assert');
const { rattacherEmployeursIA, employeursCompatiblesIA } = require('../modules/cv-core/rattacherEmployeursIA.js');

const experiences = [
  { poste: 'Aide à domicile', entreprise: 'ADMR', lieu: 'Périgueux' },
  { poste: 'Vendeur', entreprise: 'Weldom', lieu: 'Périgueux' },
  { poste: 'Vendeur', entreprise: 'Gamm Vert', lieu: 'Ribérac' }
];
const personnelles = [{ intitule: 'Bénévole à la recyclerie' }];

test('l’employeur écrit avec la ville retrouve celui du dossier, dans les trois listes', () => {
  const reco = rattacherEmployeursIA({
    experiencesAMettreEnAvant: [{ poste: 'Aide à domicile', entreprise: 'ADMR, Périgueux' }],
    savoirFaireParExperience: [{ poste: 'vendeur', entreprise: 'Gamm Vert (Ribérac)', missions: ['A'] }],
    regroupementExperiences: { experiencesRetenues: [{ poste: 'Vendeur', entreprise: 'Weldom - Périgueux' }] }
  }, experiences, personnelles);
  assert.strictEqual(reco.experiencesAMettreEnAvant[0].entreprise, 'ADMR');
  assert.strictEqual(reco.savoirFaireParExperience[0].entreprise, 'Gamm Vert');
  assert.strictEqual(reco.savoirFaireParExperience[0].poste, 'Vendeur');
  assert.strictEqual(reco.regroupementExperiences.experiencesRetenues[0].entreprise, 'Weldom');
});

test('une activité personnelle perd l’employeur ajouté, un emploi inconnu reste tel quel', () => {
  const reco = rattacherEmployeursIA({
    experiencesAMettreEnAvant: [
      { poste: 'Bénévole à la recyclerie', entreprise: 'Recyclerie' },
      { poste: 'Cariste', entreprise: 'Autre, Sarlat' }
    ]
  }, experiences, personnelles);
  assert.strictEqual(reco.experiencesAMettreEnAvant[0].entreprise, '');
  assert.strictEqual(reco.experiencesAMettreEnAvant[1].entreprise, 'Autre, Sarlat');
});

test('deux employeurs différents ne sont pas confondus', () => {
  assert.strictEqual(employeursCompatiblesIA('Weldom', 'Gamm Vert'), false);
  assert.strictEqual(employeursCompatiblesIA('ADMR, Périgueux', 'ADMR'), true);
  assert.strictEqual(employeursCompatiblesIA('', 'ADMR'), true);
});
