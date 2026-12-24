// La fiche d'entretien en PDF : les présentations au choix (modules/entretien-editor/presentationsEntretien.js).
const test = require('node:test'); const assert = require('node:assert');
const se = require('../modules/entretien-editor/schemasEntretien.js');
Object.assign(global, se, require('../modules/entretien-editor/normaliserDonneesEntretien.js'));
global.SE_JOUR = se.SE_JOUR;
const pe = require('../modules/entretien-editor/presentationsEntretien.js');

const dossier = {
  identite: { prenom: 'Camille', nom: 'Martin' }, metierCible: 'Agent polyvalent',
  ia: { entretien: { presentation: 'six ans de métier ; les chambres ; la rigueur', questionsAnticipees: [{ question: 'Pourquoi <ce> poste ?', pistes: ['les résidents'], amorce: 'Ce qui m’attire...' }, 'Ancienne question ?'],
    pointsAPreparer: ['Point à préparer A'], questionsDuCandidat: ['Ma question B ?'] } }
};

test('chaque présentation montre les questions, échappe le texte et n’a aucun tiret long', () => {
  ['chemin', 'antiseche', 'cartes', 'grand'].forEach((id) => {
    const h = pe.peHtmlDocument(dossier, id, { date: '24/12/2026' });
    ['Pourquoi &lt;ce&gt; poste ?', 'Ancienne question ?', 'les résidents', 'Six ans de métier', 'Ma question B ?', '24/12/2026'].forEach((t) => assert.ok(h.indexOf(t) >= 0, id + ' : ' + t));
    assert.ok(h.indexOf('<ce>') === -1 && !/undefined|null/.test(h) && !/[–—]/.test(h), id);
  });
});

test('le chemin et les grands caractères ne perdent rien : points à préparer et jour J entier', () => {
  ['chemin', 'grand'].forEach((id) => {
    const h = pe.peHtmlDocument(dossier, id);
    assert.ok(h.indexOf('Point à préparer A') >= 0, id);
    assert.ok(h.indexOf('Serrez la main seulement si on vous la tend.') >= 0, id);
    assert.ok(h.indexOf('je m’appelle Camille Martin') >= 0 && h.indexOf('Quand aurai-je une réponse ?') >= 0, id);
  });
});

test('une fiche presque vide s’imprime sans rubrique vide ; un choix inconnu donne le chemin', () => {
  const h = pe.peHtmlDocument({ ia: { entretien: { presentation: 'Un seul texte.' } } }, 'chemin');
  assert.ok(h.indexOf('Un seul texte.') >= 0 && h.indexOf('Leurs questions') === -1 && h.indexOf('je m’appelle …') >= 0);
  assert.strictEqual(pe.peId('x'), 'chemin');
  assert.strictEqual(pe.peId('fiche'), 'fiche');
  assert.strictEqual(pe.PE_PRESENTATIONS.length, 5);
});

test('le petit format et la couleur unique changent la présentation, pas le contenu', () => {
  const a4 = pe.peHtmlDocument(dossier, 'chemin', { date: 'd' });
  const a5 = pe.peHtmlDocument(dossier, 'chemin', { date: 'd', format: 'A5', palette: { primaire: '1F7A3A', teinte: 'E7F4EA' } });
  assert.ok(a5.indexOf('size:A5') >= 0 && a5.indexOf('--c:#1F7A3A') >= 0 && a4.indexOf('size:A5') === -1);
  assert.strictEqual(a4.split('<body>')[1], a5.split('<body>')[1]);
});

test('rien n’est choisi d’avance ; la fiche simple n’existe qu’en A4', () => {
  assert.deepStrictEqual(pe.peChoix({}), { presentation: '', format: '', couleur: 'parties' });
  assert.ok(pe.peResume({}).indexOf('choisissez d’abord') > 0);
  assert.strictEqual(pe.peChoix({ miseEnPageEntretien: { presentation: 'fiche', format: 'A5' } }).format, '');
  assert.strictEqual(pe.peResume({ miseEnPageEntretien: { presentation: 'chemin', format: 'A5' } }), 'Votre PDF : <b>Le chemin</b>, papier <b>A5</b>, une couleur par partie.');
  const h = pe.peHtmlReglages().replace(/<style>[\s\S]*?<\/style>/, '');
  assert.ok(h.indexOf('aria-pressed="true"') === -1 && !/[–—]/.test(h) && h.indexOf('id="zoneApercuInlineEntretien"') > 0);
});
