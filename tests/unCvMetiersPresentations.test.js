// « Un CV, plusieurs métiers » : les préparations d'entretien, présentation au choix (presentationsPreparation.js).
const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path');
const lire = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
// Comme dans le navigateur : les fichiers sont chargés à la suite et partagent leurs noms.
const source = ['modules/entretien-editor/schemasEntretien.js', 'modules/entretien-editor/presentationsEntretien.js', 'modules/un-cv-plusieurs-metiers/logiqueDocuments.js', 'modules/un-cv-plusieurs-metiers/logiquePreparation.js',
  'modules/un-cv-plusieurs-metiers/presentationsPreparation.js'].map(lire).join('\n').replace(/if \(typeof module !== 'undefined' && module\.exports\) \{[\s\S]*?\n\}/g, '');
const u = new Function(source + 'return { liste: UCPM_PRESENTATIONS, doc: ucpmHtmlDocumentPreparations, peChoix: peChoix, peHtmlReglages: peHtmlReglages };')();

const fiche = (metier) => ({ metier, etiquette: 'Offre d’emploi', niveauTitre: 'Exigeant', prep: { aMettreEnAvant: ['Point fort A'], questions: [
  { question: 'Pourquoi <chez> nous ?', delicate: true, attente: 'Une vraie envie.', piste: 'Un exemple court.', relance: 'Et encore ?' }] } });

test('chaque présentation garde la question, la mention personnelle, et n’a aucun tiret long ; deux métiers commencent sur deux pages', () => {
  u.liste.forEach(({ id }) => {
    ['A4', 'A5'].forEach((format) => {
      const h = u.doc('Essai', [fiche('Peintre'), fiche('Maçon')], id, { format });
      assert.ok(h.indexOf('Pourquoi &lt;chez&gt; nous ?') > 0 && h.indexOf('à ne pas envoyer') > 0 && h.indexOf('QUESTION DÉLICATE') > 0 && h.indexOf('Peintre') > 0 && h.indexOf('Maçon') > 0, id);
      assert.ok(h.indexOf('<div style="break-before:page"></div>') > 0 && !/undefined|null/.test(h) && !/[–—]/.test(h), id);
      assert.strictEqual(h.indexOf('size:A5') > 0, format === 'A5', id + format);
    });
  });
});

test('la feuille complète garde tout ; la couleur choisie s’applique, sans choix elle reste comme avant', () => {
  const sans = u.doc('Essai', [fiche('Peintre')], 'complet', { format: 'A4' });
  ['Ce que le recruteur cherche', 'Une piste', 'Il peut relancer', 'Point fort A', 'Savoir-être'].forEach((t) => assert.ok(sans.indexOf(t) > 0, t));
  assert.ok(sans.indexOf('color:#15803D') === -1 && u.doc('Essai', [fiche('Peintre')], 'complet', { format: 'A4', palette: { primaire: '15803D' } }).indexOf('color:#15803D') > 0);
});

test('le choix est gardé dans le travail du module ; rien n’est coché d’avance et l’enregistrement est fermé', () => {
  const cfg = { cle: 'p8MiseEnPage', liste: u.liste, question: 'Comment ?', bouton: 'Enregistrer' };
  assert.deepStrictEqual(u.peChoix({ p8MiseEnPage: null }, cfg), { presentation: '', format: '', couleur: 'parties' });
  assert.deepStrictEqual(u.peChoix({ p8MiseEnPage: { presentation: 'cartes', format: 'A5' } }, cfg), { presentation: 'cartes', format: 'A5', couleur: 'parties' });
  const h = u.peHtmlReglages(cfg).replace(/<style>[\s\S]*?<\/style>/, '');
  assert.ok(h.indexOf('data-pe-imprimer disabled') > 0 && h.indexOf('aria-pressed="true"') === -1);
  assert.strictEqual(require('../modules/un-cv-plusieurs-metiers/logique.js').ucpmEtatInitial().p8MiseEnPage, null);
});
