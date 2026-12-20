// Mini CV (A5) : une seule liste de modèles, et chaque modèle range toutes les rubriques, debout comme couché.
const test = require('node:test');
const assert = require('node:assert');
const m = require('../modules/cv-pdf-html/cvPdfModelesA5.js');

test('Mini CV : les réglages connaissent exactement les modèles de la liste', () => {
  const schema = require('../modules/cv-mise-en-page/reglagesMiseEnPage.js');
  const source = require('node:fs').readFileSync(require.resolve('../modules/cv-mise-en-page/reglagesMiseEnPage.js'), 'utf8');
  const ligne = source.match(/modeleA5:\s*\{[^}]*valeurs: \[([^\]]*)\]/)[1];
  assert.deepEqual(ligne.split(',').map((t) => t.trim().replace(/'/g, '')), m._PDF_MODELES_A5.map((x) => x.id));
  assert.ok(schema);
});

test('Mini CV : chaque modèle place les expériences, les formations et les compétences, dans les deux sens', () => {
  m._PDF_MODELES_A5.filter((x) => x.id !== 'classique').forEach((x) => {
    [false, true].forEach((paysage) => {
      const z = m._pdfA5ZonesModele(x.id, paysage);
      const cles = z.gauche.concat(z.droite);
      ['experiences', 'formations', 'competences', 'atouts'].forEach((c) => assert.equal(cles.filter((k) => k === c).length, 1, x.id + ' ' + c));
      // « Disponible » met « En pratique » dans son bas de page.
      assert.equal(cles.includes('pratique'), x.id !== 'disponible', x.id + ' pratique');
    });
  });
});
