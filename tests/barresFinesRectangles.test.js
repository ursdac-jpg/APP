const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// « Rectangles arrondis » : un CV très rempli ne doit plus passer sur 2 pages à l'impression (consigne 668, 01/12/2026).
// Le panneau du CV est un script de navigateur : on vérifie ici les règles écrites dans sa source ; l'exécution réelle est vérifiée par l'impression réelle
// (scripts/rendu/imprimerReel.js rectangles) et par la comparaison des 39 modèles au registre (scripts/rendu/lancerBanc.js verifier).
const panneau = fs.readFileSync(__dirname + '/../modules/cv-pdf-html/cvPdfPanneauReglages.js', 'utf8');
const gabarit = fs.readFileSync(__dirname + '/../modules/cv-pdf-html/cvPdfTemplateMaquette.js', 'utf8');
const gardes = require('../modules/cv-modeles-gardes/logique.js');

test('barres plus fines : éteint par défaut, remis à zéro, sauvegardé et restauré', () => {
  assert.ok(panneau.includes("'var _cvPdfBarresFines = false;'"));
  assert.ok(panneau.includes("'  _cvPdfBarresFines = false;' +"));
  assert.ok(panneau.includes("etat.barresFines = !!_cvPdfBarresFines;"));
  assert.ok(panneau.includes("_cvPdfBarresFines = !!etat.barresFines;"));
  assert.ok(panneau.includes("barresFines: _cvPdfBarresFines,"));
});

test('barres plus fines : jamais reprises d\'un modèle gardé (elles dépendent du contenu du CV)', () => {
  assert.ok(gardes.MG_CLES_PDF_CONTENU.includes('barresFines'));
  assert.ok(!gardes.MG_CLES_PDF_STYLE.includes('barresFines'));
});

test('barres plus fines : levier réservé à Rectangles arrondis, dernier du resserrage, premier de l\'aération', () => {
  assert.ok(panneau.includes('barresFines: function (sens) {'));
  assert.ok(panneau.includes('if (!document.querySelector("#conteneurPage .cv-rect")) { return null; }'));
  assert.ok(panneau.includes('"missionsFormations", "styleCompetences", "barresFines"];'));
  assert.ok(panneau.includes('var noms = ["barresFines", "espForm", "interligne"'));
});

test('barres plus fines : chaque changement de modèle repart des barres normales, le resserrage les affine seulement si le CV déborde', () => {
  // Le reset reste au tout debut de la fonction ; depuis le 10/12/2026 il garde l'ancienne valeur (le CV n'est redessine que si les barres fines etaient actives ou si l'appelant n'a pas deja redessine).
  assert.ok(panneau.includes("'function _pdfResserrerSiDepasse(dejaRendu) {' +") && panneau.includes("'  var etaientFines = _cvPdfBarresFines; _cvPdfBarresFines = false;' +"));
  assert.ok(panneau.includes('(dejaRendu && !etaientFines) ? _pdfMesurerHauteurPage() : _pdfRafraichirEtMesurer()'));
});

test('barres plus fines : éteint, le style des barres est exactement celui d\'avant ; allumé, jamais plus grand que le style normal', () => {
  assert.ok(gabarit.includes("padding: ' + (opts.barresFines ? '4px' : '5px') + ' 12px;"));
  assert.ok(gabarit.includes(": Math.max(8, Math.round(16 * esp * multParas))) + 'px 0 '"));
  assert.ok(gabarit.includes("Math.min(9, Math.max(8, Math.round(16 * esp * multParas)))"));
  assert.ok(gabarit.includes("Math.min(6, Math.max(6, Math.round(12 * esp)))"));
});

test('barres plus fines : le compte rendu du bouton « Mise en page » le signale', () => {
  assert.ok(panneau.includes('"Barres de rubrique : " + (apres.barres ? "plus fines" : "normales")'));
  assert.ok(panneau.includes('barres: !!_cvPdfBarresFines'));
});
