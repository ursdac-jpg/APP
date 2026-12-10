// Le de regroupe ses reglages : un seul redessin du CV (retour de Denis, 10/12/2026).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const panneau = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-pdf-html', 'cvPdfPanneauReglages.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

test('lot de reglages : le redessin, l\'equilibrage et le resserrage sont seulement notes pendant un lot', () => {
  assert.ok(/'function _pdfRafraichir\(\) \{' \+\r?\n'  if \(_cvPdfLot\) \{ _cvPdfLotAttente = true; return; \}'/.test(panneau));
  assert.ok(/'function _pdfEssayerRequilibrageColonnes\(\) \{' \+\r?\n'  if \(_cvPdfLot\) \{ _cvPdfLotMesure = true; return; \}'/.test(panneau));
  assert.ok(/'function _pdfResserrerSiDepasse\(dejaRendu\) \{' \+\r?\n'  if \(_cvPdfLot\) \{ _cvPdfLotMesure = true; return; \}'/.test(panneau));
});

test('lot de reglages : la fin du lot fait UN redessin puis les mesures', () => {
  assert.ok(panneau.includes("function _pdfLotFin() {"));
  assert.ok(panneau.includes("if (rendre) { _pdfRafraichir(); }"));
  assert.ok(panneau.includes("_pdfEssayerRequilibrageColonnes(); _pdfResserrerSiDepasse(true);"));
});

test('lot de reglages : le de et le choix d\'un modele ouvrent un lot et le ferment toujours (finally) ; les formes se placent apres le redessin', () => {
  assert.ok(app.includes("if (cle) { _mepLotDebut(); try { choisirModeleParCle(cle, true); tirerCombinaisonsAuHasard(); } finally { _mepLotFin(); } }"));
  assert.ok(app.includes("_mepLotDebut(); try { tirerCombinaisonsAuHasard(); } finally { _mepLotFin(); }"));
  assert.ok(app.includes("var lotLocal = !_mepLotActif; if (lotLocal) { _mepLotDebut(); }"));
  assert.ok(/function _mepTirageFormesDeco\(w, mode\) \{\r?\n    _mepLotFin\(\);/.test(app));
});
