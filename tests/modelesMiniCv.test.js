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

test('Mini CV : un ordre rangé sur deux zones ne fait jamais disparaître de rubrique sur un modèle à une seule zone', () => {
  const blocs = { competences: 'c', atouts: 'a', experiences: 'e', formations: 'f', pratique: 'p' };
  const ordre = { gauche: ['competences', 'competencesComportementales', 'langues'], droite: ['experiences', 'formations'] };
  ['cartes', 'epure', 'bento', 'riviere', 'metro', 'retro'].forEach((id) => {
    const z = m._pdfA5OrdreZones(m._pdfA5ZonesModele(id, false), ordre, blocs);
    ['competences', 'experiences', 'formations', 'atouts', 'pratique'].forEach((c) => assert.ok(z.gauche.includes(c), id + ' ' + c));
    assert.deepEqual(z.droite, [], id);
  });
});

test('Mini CV : les modèles « PDF seulement » le disent, les autres non', () => {
  assert.deepEqual(m._PDF_MODELES_A5.filter((x) => x.pdfSeulement).map((x) => x.id), ['journal', 'bento', 'affiche', 'riviere', 'metro', 'ticket', 'menu', 'embarquement', 'retro', 'etoiles']);
  assert.strictEqual(m._pdfModeleA5SeulementPdf('metro'), true);
  assert.strictEqual(m._pdfModeleA5SeulementPdf('cartes'), false);
  assert.strictEqual(m._pdfModeleA5SeulementPdf('inconnu'), false);
});

test('Mini CV : la taille d\'un grand nom suit son plus long mot, entre un minimum et un maximum', () => {
  assert.strictEqual(m._pdfA5TailleNomEm('Camille MARTIN', 440, 14, 0.7, 1.5, 3.7), 3.7);
  const long = m._pdfA5TailleNomEm('Jean-Christophe DELACROIX-BOISSEAU', 440, 14, 0.7, 1.5, 3.7);
  assert.ok(long < 3.7 && long >= 1.5, String(long));
  assert.strictEqual(m._pdfA5TailleNomEm('', 440, 14, 0.7, 1.5, 3.7), 3.7);
});

test('Mini CV : les modèles à part ont leur mise en forme, et « Billet de voyage » envoie « En pratique » sur son talon couché', () => {
  const propres = require('../modules/cv-pdf-html/cvPdfModelesA5Idees.js')._PDF_A5_PROPRES;
  Object.keys(propres).forEach((id) => assert.ok(m._pdfModeleA5SeulementPdf(id), id));
  assert.deepEqual(m._pdfA5ZonesModele('embarquement', true).droite, ['pratique']);
});
