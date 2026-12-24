// « Mon entretien avancé » en PDF : les présentations au choix (modules/coherence-transversale/presentationsAvance.js).
const test = require('node:test'); const assert = require('node:assert');
const se = require('../modules/entretien-editor/schemasEntretien.js');
Object.assign(global, se, require('../modules/entretien-editor/normaliserDonneesEntretien.js'));
const pe = require('../modules/entretien-editor/presentationsEntretien.js');
const pa = require('../modules/coherence-transversale/presentationsAvance.js');
// Dans le navigateur, ces noms viennent de presentationsEntretien.js, chargé juste avant.
const fs = require('node:fs'); const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../modules/entretien-editor/presentationsEntretien.js'), 'utf8') +
  fs.readFileSync(path.join(__dirname, '../modules/coherence-transversale/presentationsAvance.js'), 'utf8');
const ensemble = new Function('seEchapper', 'seNom', 'seIdees', 'SE_JOUR', 'normaliserDonneesEntretien',
  source.replace(/if \(typeof module[\s\S]*?\n\}/g, '') + 'return { paHtmlDocument: paHtmlDocument, paConfig: paConfig, peChoix: peChoix, peHtmlReglages: peHtmlReglages };')(
  se.seEchapper, se.seNom, se.seIdees, se.SE_JOUR, require('../modules/entretien-editor/normaliserDonneesEntretien.js').normaliserDonneesEntretien);

const resultat = {
  synthese: 'Calme et <précis>.', pointsForts: ['Point fort A'], axesAmelioration: ['À travailler B'], recommandations: ['Geste C'],
  parQuestion: [{ question: 'Pourquoi nous ?', resumeReponse: 'La proximité.', attentesEmployeur: 'Une vraie envie.' }]
};
const dossier = { identite: { prenom: 'Camille', nom: 'Martin' } };

test('chaque présentation garde les questions, échappe le texte et n’a aucun tiret long', () => {
  ['progres', 'cartes', 'grand'].forEach((id) => {
    const h = ensemble.paHtmlDocument(resultat, id, dossier, { date: '24/12/2026' });
    assert.ok(h.indexOf('Pourquoi nous ?') >= 0 && h.indexOf('Une vraie envie.') >= 0 && h.indexOf('24/12/2026') >= 0, id);
    assert.ok(h.indexOf('<précis>') === -1 && !/undefined|null/.test(h) && !/[–—]/.test(h), id);
  });
  const progres = ensemble.paHtmlDocument(resultat, 'progres', dossier, {});
  ['Point fort A', 'À travailler B', 'Geste C', 'Camille Martin'].forEach((t) => assert.ok(progres.indexOf(t) >= 0, t));
  assert.ok(ensemble.paHtmlDocument(resultat, 'cartes', dossier, {}).indexOf('La proximité.') >= 0);
});

test('le compte rendu complet reste celui d’avant, mis au format choisi ; une réponse presque vide s’imprime', () => {
  const avant = '<html><head><style>h1{}</style></head><body>Compte rendu</body></html>';
  const h = ensemble.paHtmlDocument(resultat, 'complet', dossier, { format: 'A5', palette: { primaire: '15803D' } }, avant);
  assert.ok(h.indexOf('size:A5') > 0 && h.indexOf('color:#15803D') > 0 && h.indexOf('<body>Compte rendu</body>') > 0);
  const vide = ensemble.paHtmlDocument({ synthese: 'Seulement un résumé.' }, 'cartes', {}, {});
  assert.ok(vide.indexOf('Mes prochains gestes') > 0);
});

test('le choix de cette fiche est gardé à part de celui de la fiche rapide, rien n’est coché d’avance', () => {
  const cfg = ensemble.paConfig(resultat, () => '');
  const d = { miseEnPageEntretien: { presentation: 'chemin', format: 'A4' }, miseEnPageEntretienAvance: { presentation: 'complet', format: 'A5' } };
  assert.deepStrictEqual(ensemble.peChoix(d, cfg), { presentation: 'complet', format: 'A5', couleur: 'parties' });
  assert.deepStrictEqual(ensemble.peChoix({}, cfg), { presentation: '', format: '', couleur: 'parties' });
  const h = ensemble.peHtmlReglages(cfg).replace(/<style>[\s\S]*?<\/style>/, '');
  assert.ok(h.indexOf('data-pe-imprimer disabled') > 0 && h.indexOf('zoneApercuInlineEntretien') === -1 && h.indexOf('aria-pressed="true"') === -1);
  assert.strictEqual(pa.PA_PRESENTATIONS.length, 4);
  assert.strictEqual(typeof pe.peChoix, 'function');
});
