// Tout module qui met du travail dans la disquette doit aussi pouvoir le reprendre et l'oublier (13/12/2026).
// app.js ne se charge pas sous Node : le contrôle porte sur le texte du fichier.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

function corps(nom) {
  const debut = app.indexOf('function ' + nom + '(');
  assert.ok(debut >= 0, 'fonction introuvable : ' + nom);
  const fin = app.slice(debut).search(/\r?\n\}/);
  return app.slice(debut, debut + fin);
}

const prefixes = (texte, suffixe) => new Set([...texte.matchAll(new RegExp('\\b([a-zA-Z]+)' + suffixe + '\\(', 'g'))].map(m => m[1]));

test('chaque module enregistré dans la disquette est aussi restauré', () => {
  const exportes = prefixes(corps('collecterEtatsModulesPourSauvegarde'), 'ExporterEtatPourSauvegarde');
  const restaures = prefixes(corps('restaurerEtatsModules'), 'RestaurerEtatDepuisSauvegarde');
  assert.ok(exportes.size >= 14);
  assert.deepStrictEqual([...exportes].sort(), [...restaures].sort());
});

test('chaque module enregistré dans la disquette est oublié par « recommencer »', () => {
  const texte = corps('recommencer');
  const remiseAZero = {
    ct: 'ctStoreReinitialiser', bilan: 'bilanStoreReinitialiser', regardExterieur: 'regardExterieurReinitialiser',
    comparerPistes: 'comparerReinitialiser', ucpm: 'ucpmReinitialiser', ats: 'atsReinitialiser',
    regardRecruteur: 'regardRecruteurReinitialiser', mg: 'mgReinitialiser', mesComp: 'mesCompReinitialiser',
    cmv: 'cmvReinitialiser', cqcpm: 'cqcpmReinitialiser', lesAides: 'lesAidesReinitialiser', mpl: 'mplRestaurerEtatDepuisSauvegarde(null)',
    buia: 'buiaRestaurerEtatDepuisSauvegarde(null)', cma: 'cmaReinitialiser', csa: 'oublierDocumentsEnMemoire', aq: 'aqReinitialiser'
  };
  prefixes(corps('collecterEtatsModulesPourSauvegarde'), 'ExporterEtatPourSauvegarde').forEach(p => {
    assert.ok(remiseAZero[p], 'module nouveau sans remise à zéro déclarée : ' + p);
    assert.ok(texte.includes(remiseAZero[p]), 'recommencer() oublie le module : ' + p);
  });
});

test('« Tout effacer » et la fin de parcours redémarrent la page', () => {
  assert.ok(app.includes('redemarrerPageVierge();'));
  assert.ok(corps('terminerParcoursSansFenetre').includes('redemarrerPageVierge()'));
});
