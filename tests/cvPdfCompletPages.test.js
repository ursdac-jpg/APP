// CV A4 « Complet » (consigne 1020) : le découpage en pages se fait dans le navigateur (mesures réelles) ; ici on garde ses repères fixes.
const test = require('node:test');
const assert = require('node:assert');
const m = require('../modules/cv-pdf-html/cvPdfCompletPages.js');

test('le découpage du CV Complet existe et connaît la hauteur d\'une feuille A4', () => {
  assert.strictEqual(typeof m._pdfCompletPaginer, 'function');
  assert.strictEqual(m._PDF_COMPLET_HAUTEUR_PAGE, 1122);
});

test('sans aperçu à découper, le découpage ne fait rien', () => {
  assert.strictEqual(m._pdfCompletPaginer(null), false);
});

test('allure des pages suivantes : un fond pâle ou transparent donne « Épurée », un aplat de couleur donne « Bandeau »', () => {
  assert.strictEqual(m._pdfCompletEstFonce('rgba(0, 0, 0, 0)'), false);
  assert.strictEqual(m._pdfCompletEstFonce('rgb(255, 255, 255)'), false);
  assert.strictEqual(m._pdfCompletEstFonce('color(srgb 0.885804 0.916 0.939059)'), false);
  assert.strictEqual(m._pdfCompletEstFonce('rgb(47, 102, 144)'), true);
  assert.strictEqual(m._pdfCompletEstFonce('color(srgb 0.138431 0.204235 0.264941)'), true);
  assert.strictEqual(m._pdfCompletEstFonce('linear-gradient(135deg, rgb(255, 255, 255), rgb(31, 42, 68))'), true);
});

test('les initiales de la fine bande viennent des deux premiers mots du nom', () => {
  assert.strictEqual(m._pdfCompletInitiales('Camille MARTIN'), 'CM');
});

test('le panneau mémorise la largeur de colonne : sans elle, le Word ne reprend pas ce que montre l\'aperçu', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../modules/cv-pdf-html/cvPdfPanneauReglages.js'), 'utf8');
  const debut = source.indexOf("'function _pdfCapturerEtat() {' +");
  const fin = source.indexOf("'function _pdfAppliquerEtat(etat) {' +", debut);
  assert.ok(debut > 0 && fin > debut);
  // le texte JavaScript tel que la page le reçoit, puis exécuté avec un faux document
  const code = new Function('return ' + source.slice(debut, fin).trim().replace(/\+$/, '') + ';')();
  const faux = { querySelectorAll: () => [{ id: 'regColonnes', type: 'select-one', value: '2' }], getElementById: (id) => (id === 'regLargeurColonneGauche' ? { value: '40' } : null) };
  const etat = new Function('document', '_cvPdfEchelle', code + '; return _pdfCapturerEtat();')(faux, 1);
  assert.deepStrictEqual(etat, { echelle: 1, regColonnes: '2', regLargeurColonneGauche: '40' });
});

test('sans choix de la personne, le CV « Complet » montre les missions des formations et certifications, le CV d\'une page non', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../modules/cv-pdf-html/cvPdfPanneauReglages.js'), 'utf8');
  const debut = source.indexOf("'function _pdfMissionsFormationAffichees() {' +");
  const fin = source.indexOf("'function _pdfBasculerAfficherMissionsFormation() {' +", debut);
  assert.ok(debut > 0 && fin > debut);
  const code = new Function('return ' + source.slice(debut, fin).trim().replace(/\+$/, '') + ';')();
  const voir = (choix, format) => new Function('document', '_cvPdfAfficherMissionsFormation', code + '; return _pdfMissionsFormationAffichees();')({ getElementById: () => ({ value: format }) }, choix);
  assert.strictEqual(voir(null, 'A4-integral'), true);
  assert.strictEqual(voir(null, 'A4-detaille'), false);
  assert.strictEqual(voir(false, 'A4-integral'), false);
  assert.strictEqual(voir(true, 'A4-detaille'), true);
});
