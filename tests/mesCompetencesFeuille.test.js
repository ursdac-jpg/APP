'use strict';
// La feuille « Mes compétences » (présentation « L'essentiel d'abord »).
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../modules/mes-competences/logique.js');
const F = require('../modules/mes-competences/feuille.js');

const ligne = (id, famille, libelle, confirmation, oral) => ({ id, famille, libelle, confirmation, geste: 'ok', pourLeCV: 'CV ' + libelle, pourLOral: oral, preuves: [{ typeDocument: 'cv', extrait: 'preuve ' + libelle }] });
const etat = {
  options: { preuves: true, oral: true, nom: true, nomTexte: 'Camille Martin' },
  lignes: [ligne('a', 'savoirFaire', 'Ranger', 'relevee', 'Phrase A'), ligne('b', 'savoirFaire', 'Trier', 'relevee', 'Phrase B'),
    ligne('c', 'savoirs', 'Hygiène <b>', 'relevee', 'Phrase C'), ligne('d', 'savoirEtre', 'Discrétion', 'confirmee', 'Phrase D')],
  envies: [{ libelle: 'Une équipe', geste: 'ok', typeDocument: 'lettreMotivation', extrait: 'une équipe stable' }]
};
const doc = L.mesCompDocumentFinal(etat);
const blocs = L.mesCompBlocsDocument(doc, '24/12/2026');

test('trois phrases à retenir : la confirmée d’abord, puis les premières de la liste', () => {
  assert.deepEqual(F.mesCompPhrasesARetenir(blocs), ['Phrase D', 'Phrase A', 'Phrase B']);
  assert.deepEqual(F.mesCompPhrasesARetenir([]), []);
});

test('la feuille : vue d’ensemble, puis le détail, rien de perdu, texte protégé', () => {
  const h = F.mesCompHtmlFeuille(blocs, doc.nom);
  assert.ok(h.indexOf('<h2>Mes compétences</h2>') >= 0);
  assert.ok(h.indexOf('mcf-colonnes') < h.indexOf('Trois phrases à retenir') && h.indexOf('Trois phrases à retenir') < h.indexOf('mcf-detail'));
  assert.ok(h.indexOf('repeat(3,1fr)') >= 0, 'trois familles, trois colonnes');
  ['Ranger', 'Trier', 'Discrétion', 'Une équipe', 'CV Ranger', 'preuve Trier', 'une équipe stable', 'Phrase C', '24/12/2026', 'Camille Martin'].forEach((t) => assert.ok(h.indexOf(t) >= 0, t));
  assert.ok(h.indexOf('Hygiène <b>') < 0 && h.indexOf('Hygiène &lt;b&gt;') >= 0);
  assert.ok(!/mc-cache/.test(h));
});

test('cases décochées : les phrases concernées sont omises à l’impression', () => {
  const h = F.mesCompHtmlFeuille(blocs, doc.nom, { preuves: true, oral: true });
  assert.ok(/mcf-retenir mc-bo mc-cache/.test(h) && /mcf-preuve mc-bp mc-cache/.test(h) && /mcf-dire mc-bo mc-cache/.test(h));
});

test('les cinq présentations montrent chaque compétence, et les cases les suivent', () => {
  assert.deepEqual(F.MESCOMP_PRESENTATIONS.map((p) => p.id), ['essentiel', 'cartes', 'tableau', 'decouper', 'branches']);
  F.MESCOMP_PRESENTATIONS.forEach((p) => assert.equal(L.mesCompNormaliserEtat({ options: { presentation: p.id } }).options.presentation, p.id, p.id + ' gardée'));
  F.MESCOMP_PRESENTATIONS.forEach((p) => {
    const h = F.mesCompHtmlFeuille(blocs, doc.nom, undefined, p.id);
    ['Ranger', 'Trier', 'Discrétion', 'Phrase C', '24/12/2026'].forEach((t) => assert.ok(h.indexOf(t) >= 0, p.id + ' ' + t));
    assert.ok(!/undefined|null/.test(h), p.id);
    const sans = F.mesCompHtmlFeuille(blocs, doc.nom, { preuves: true, oral: true }, p.id);
    assert.ok(/mc-bo mc-cache/.test(sans), p.id + ' oral');
  });
  assert.equal(F.mesCompPresentation('inconnue').id, 'essentiel');
  assert.equal(L.mesCompNormaliserEtat({ options: { presentation: 'tableau' } }).options.presentation, 'tableau');
  assert.equal(L.mesCompNormaliserEtat({ options: { presentation: 'x' } }).options.presentation, 'essentiel');
});

test('la carte en branches met le nom au centre, une seule fois, et « Moi » sans nom', () => {
  const h = F.mesCompHtmlFeuille(blocs, doc.nom, undefined, 'branches');
  if (doc.nom) { assert.equal(h.split(doc.nom).length - 1, 1); }
  const sans = F.mesCompHtmlFeuille(blocs.filter((b) => b.texte !== doc.nom), '', undefined, 'branches');
  assert.ok(sans.indexOf('mcf-coeur">Moi<') >= 0);
});

test('une seule famille : une seule colonne, pas de bloc d’envies', () => {
  const seul = L.mesCompDocumentFinal({ options: {}, lignes: [etat.lignes[0]], envies: [] });
  const h = F.mesCompHtmlFeuille(L.mesCompBlocsDocument(seul, '24/12/2026'), '');
  assert.ok(h.indexOf('repeat(1,1fr)') >= 0 && h.indexOf('f-envies">') < 0 && h.indexOf('Une phrase à retenir') >= 0);
});
