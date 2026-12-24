// Schémas de la fiche d'entretien (modules/entretien-editor/schemasEntretien.js).
const test = require('node:test'); const assert = require('node:assert');
const se = require('../modules/entretien-editor/schemasEntretien.js');

const dossier = {
  identite: { prenom: 'Camille', nom: 'Martin' }, metierCible: 'Agent polyvalent',
  ia: { entretien: { presentation: 'six ans de métier ; les chambres ; la rigueur ; être utile ; me former.',
    questionsAnticipees: [{ question: 'Pourquoi <ce> poste ?', pistes: ['les résidents', 'la proximité'], amorce: 'Ce qui m’attire, c’est...' }, 'Ancienne question ?'],
    pointsAPreparer: [], questionsDuCandidat: [] } }
};

test('les idées pour se présenter deviennent des pas, avec une majuscule et sans point final', () => {
  assert.deepStrictEqual(se.seIdees('six ans ; la rigueur.'), ['Six ans', 'La rigueur']);
});

test('les vues proposées suivent ce que la fiche contient', () => {
  const ids = (d) => se.seVues(d).map((v) => v.id);
  assert.deepStrictEqual(ids({ presentation: 'a ; b ; c', questionsAnticipees: [{ question: 'q', pistes: [] }] }), ['question', 'temps', 'jour']);
  assert.deepStrictEqual(ids({ presentation: 'Un seul long texte sans point-virgule.', questionsAnticipees: [{ question: 'q' }] }), ['question', 'jour']);
  assert.deepStrictEqual(ids({ presentation: '', questionsAnticipees: [] }), []);
  assert.strictEqual(se.seVues({ presentation: 'a ; b ; c ; d', questionsAnticipees: [] })[0].nom, 'Me présenter, pas à pas');
});

test('pas de bloc sans fiche ; le bloc et le PDF échappent le texte et gardent le nom', () => {
  assert.strictEqual(se.seHtmlBloc({}), '');
  const bloc = se.seHtmlBloc(dossier);
  assert.ok(bloc.indexOf('Pourquoi &lt;ce&gt; poste ?') !== -1);
  assert.ok(bloc.indexOf('Me présenter en cinq temps') !== -1);
  const pdf = se.seHtmlImpression(dossier);
  assert.ok(pdf.indexOf('je m’appelle Camille Martin') !== -1);
  assert.ok(pdf.indexOf('Ancienne question ?') !== -1);
  assert.ok(pdf.indexOf('<ce>') === -1);
  assert.ok(!/[–—]/.test(pdf + bloc), 'aucun tiret long');
});

test('sans nom connu, la phrase du jour J reste à compléter par la personne', () => {
  assert.ok(se.seHtmlJour({ identite: {} }).indexOf('je m’appelle …') !== -1);
});
