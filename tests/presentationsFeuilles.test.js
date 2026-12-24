// « Ma synthèse », « Mon plan », « Ce qui compte pour moi » : la feuille du module, redessinée au choix (presentationsFeuilles.js).
const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path');
const lire = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
// Comme dans le navigateur : les fichiers sont chargés à la suite et partagent leurs noms.
const source = ['modules/entretien-editor/presentationsEntretien.js', 'modules/entretien-editor/presentationsFeuilles.js']
  .map(lire).join('\n').replace(/if \(typeof module !== 'undefined' && module\.exports\) \{[\s\S]*?\n\}/g, '');
const u = new Function(source + 'return { liste: PF_PRESENTATIONS, decouper: pfDecouper, doc: pfHtmlDocument, config: pfConfig, peChoix: peChoix, avis: pfListeAvis, listeHtml: pfListe };')();

const feuille = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mon plan</title><style>body{}</style></head><body><h1>Mon plan</h1><p class="note">Établi.</p>' +
  '<h2>Mes priorités</h2><ol><li>Voir le métier</li></ol><h2>Semaine 1</h2><ul class="actions"><li><span class="case">✓</span>Appeler</li></ul><h2>Semaine 2</h2><p>Lire.</p>' +
  '<h2>Valider</h2><ul><li>☐ Je regarde</li></ul><div class="pied">Rien n’a été envoyé.</div></body></html>';
const cartes = '<html><head><title>C</title><style></style></head><body><h1>Ce qui compte</h1><p class="note">Établi.</p><div class="carte"><h2>Mes horaires</h2><div class="col"><b>Oui</b></div></div>' +
  '<div class="carte"><h2>Mon lieu</h2><p>Près.</p></div><div class="pied">Fin.</div></body></html>';

test('la feuille se découpe en titre, début, parties et pied ; une carte fait une partie', () => {
  const t = u.decouper(feuille);
  assert.deepStrictEqual([t.titre, t.debut, t.pied], ['Mon plan', '<p class="note">Établi.</p>', 'Rien n’a été envoyé.']);
  assert.deepStrictEqual(t.parties.map((p) => p.titre), ['Mes priorités', 'Semaine 1', 'Semaine 2', 'Valider']);
  assert.deepStrictEqual(u.decouper(cartes).parties, [{ titre: 'Mes horaires', corps: '<div class="col"><b>Oui</b></div>' }, { titre: 'Mon lieu', corps: '<p>Près.</p>' }]);
});

test('chaque présentation garde tout le contenu, en A4 comme en A5, sans tiret long', () => {
  u.liste.forEach(({ id }) => {
    ['A4', 'A5'].forEach((format) => {
      const h = u.doc(feuille, id, { format });
      ['Mon plan', 'Établi.', 'Mes priorités', 'Voir le métier', 'Semaine 2', 'Appeler', '✓', 'Je regarde', 'Rien n’a été envoyé.'].forEach((x) => assert.ok(h.indexOf(x) > 0, id + ' ' + x));
      assert.ok(!/undefined|null/.test(h) && !/[–—]/.test(h), id);
      assert.strictEqual(h.indexOf('size:A5') > 0, format === 'A5', id + format);
    });
  });
});

test('en cadres, les semaines vont ensemble ; la couleur choisie s’applique aussi à la feuille simple', () => {
  assert.ok(u.doc(feuille, 'cartes', { format: 'A4' }).indexOf('<div class="semaines"><section') > 0);
  assert.strictEqual(u.doc(feuille, 'simple', { format: 'A4' }).indexOf('color:#15803D'), -1);
  assert.ok(u.doc(feuille, 'simple', { format: 'A4', palette: { primaire: '15803D' } }).indexOf('color:#15803D') > 0);
  assert.strictEqual(u.doc('', 'cartes', { format: 'A4' }), '');
});

test('« L’essentiel d’abord » ne garde que les parties demandées, et rien n’est coché d’avance', () => {
  const h = u.doc(feuille, 'essentiel', { format: 'A4' }, (parties) => parties.filter((p) => p.titre === 'Valider'));
  assert.ok(h.indexOf('Je regarde') > 0 && h.indexOf('Voir le métier') === -1);
  const cfg = u.config({ cle: 'miseEnPage', fichier: 'x', source: () => feuille });
  assert.deepStrictEqual(u.peChoix({}, cfg), { presentation: '', format: '', couleur: 'parties' });
});

test('les avis sur la candidature : « L’essentiel d’abord » en premier, le petit dessin du titre retiré, les styles du module gardés', () => {
  assert.deepStrictEqual(u.avis('x').map((p) => p.id), ['essentiel', 'couleurs', 'grand', 'simple']);
  const avis = feuille.replace('<h1>Mon plan</h1>', '<h1>&#128221; Point sur ma situation</h1>');
  assert.strictEqual(u.decouper(avis).titre, 'Point sur ma situation');
  assert.ok(u.doc(avis, 'couleurs', { format: 'A4' }, null, '.frein{a:b}').indexOf('.frein{a:b}') > 0);
  assert.strictEqual(u.listeHtml([], true), '');
  assert.strictEqual(u.listeHtml(['Un'], true), '<ul class="actions"><li><span class="case"></span>Un</li></ul>');
});

test('un aide-mémoire : titre, parties et pied gardés, et la feuille simple reste la page de départ', () => {
  const m = require('../modules/entretien-editor/presentationsFeuilles.js');
  const source = m.pfFeuille({ titre: 'Ma fiche', debut: '<p>Début</p>', parties: [{ titre: 'Un', corps: '<p>a</p>' }, { titre: 'Deux', corps: '<p>b</p>' }], pied: 'Fin' });
  const t = m.pfDecouper(source);
  assert.deepStrictEqual([t.titre, t.debut, t.parties.map((x) => x.titre), t.pied], ['Ma fiche', '<p>Début</p>', ['Un', 'Deux'], 'Fin']);
  assert.ok(source.includes('<h2>Un</h2><p>a</p>') && source.includes('</style>'));
});
