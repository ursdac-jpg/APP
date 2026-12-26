const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Fiches d'aide (guide des aides, 14/12/2026) : une fiche ordinaire dont le texte porte des intertitres « ## », affichée en blocs.
require('./_domStub').installerStubDom();

const {
  _comprendreLeCadreParserFiche,
  _comprendreLeCadreCorpsAffiche,
  _comprendreLeCadreEstFicheAide,
  _comprendreLeCadreRenduBlocsAide,
  _comprendreLeCadreRenduQuestionAide
} = require('../modules/comprendre-le-cadre/index.js');

const CORPS = [
  'Une phrase d\'introduction.',
  '',
  '## En bref',
  '',
  '- Montant : 100 euros',
  '- Demande à faire : aucune, c\'est automatique',
  '',
  '## Les papiers à préparer',
  '',
  '- Une pièce d\'identité',
  '',
  '## Où s\'adresser',
  '',
  '**France Travail** : 3949.',
  '',
  '> **Comment présenter votre demande :** à l\'accueil, vous pouvez demander si vous y avez droit.',
  '',
  '[L\'allocation suivante](fiche:budget/budget-allocation-specifique)'
].join('\r\n');

test('une fiche d\'aide se reconnaît à son intertitre « En bref »', () => {
  assert.equal(_comprendreLeCadreEstFicheAide(CORPS), true);
  assert.equal(_comprendreLeCadreEstFicheAide('Un texte ordinaire.\n\n- une liste'), false);
  assert.equal(_comprendreLeCadreEstFicheAide(''), false);
});

test('chaque intertitre devient un bloc, les lignes « libellé : valeur » des cases', () => {
  const html = _comprendreLeCadreRenduBlocsAide(CORPS);
  assert.equal((html.match(/<section class="cc-aide-bloc/g) || []).length, 3);
  assert.equal((html.match(/cc-aide-case-bref/g) || []).length, 2);
  assert.ok(html.includes('<span>Montant</span><strong>100 euros</strong>'));
  assert.ok(html.includes('cc-aide-demi'), 'le bloc des papiers tient sur une demi-largeur');
  assert.ok(!html.includes('##'), 'aucun dièse visible');
  assert.ok(html.indexOf('cc-aide-intro') < html.indexOf('cc-aide-grille'));
});

test('le renvoi vers une autre fiche est un bouton, la phrase au guichet un encart', () => {
  const html = _comprendreLeCadreRenduBlocsAide(CORPS);
  assert.ok(html.includes('data-cadre-aide-fiche="budget/budget-allocation-specifique"'));
  assert.ok(html.includes('<button type="button"'));
  assert.ok(html.includes('comprendre-le-cadre-encart'));
  assert.ok(!html.includes('&gt;') && !html.includes('> **'), 'le chevron de l\'encart ne s\'affiche pas');
});

test('une fiche à jour s\'affiche en blocs ; périmée, ses chiffres disparaissent', () => {
  const f = { corps: CORPS, verifie_le: '2026-12' };
  assert.ok(_comprendreLeCadreCorpsAffiche(f, '2026-12-20').includes('cc-aide-grille'));
  const perimee = _comprendreLeCadreCorpsAffiche(f, '2027-09-01');
  assert.ok(!perimee.includes('100 euros'));
});

test('le bloc « une question sur cette aide » est la brique commune, vide si elle n\'est pas chargée', () => {
  assert.equal(_comprendreLeCadreRenduQuestionAide({ id: 'x', titre: 'L\'aide de fin de droits' }), '');
  const S = require('../modules/les-aides/situation.js');
  global.lesAidesSituationHtml = (cle, cfg) => '<div data-cle="' + cle + '">' + cfg.aide + '|' + cfg.libelle().bouton + '</div>';
  global.lesAidesSituationNomDepartement = S.lesAidesSituationNomDepartement;
  try {
    const html = _comprendreLeCadreRenduQuestionAide({ id: 'x', titre: 'L\'aide de fin de droits' });
    assert.ok(html.includes('data-cadre-aide-question'));
    assert.ok(html.includes('fiche-x') && html.includes('L\'aide de fin de droits') && html.includes('J’ai une question sur cette aide'));
  } finally { delete global.lesAidesSituationHtml; delete global.lesAidesSituationNomDepartement; }
});

// Repère « Fiche d'aide » (16/12/2026) : liste d'un rayon et haut de la fiche, seulement pour les fiches au format d'aide.
test('le repère « Fiche d\'aide » n\'apparaît que sur les fiches au format d\'aide', () => {
  const R = require('../modules/comprendre-le-cadre/index.js');
  const aide = { id: 'a', rayon: 'creer', titre: 'Une aide', pour_qui: 'Utile si.', corps: 'Intro.\n\n## En bref\n\n- Montant : 100 euros\n', sources: [], sourcesResolues: [], verifie_le: '2026-12-16' };
  const texte = { id: 'b', rayon: 'creer', titre: 'Une explication', pour_qui: 'Utile si.', corps: 'Un texte qui explique.', sources: [], sourcesResolues: [], verifie_le: '2026-12-16' };
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'modules/comprendre-le-cadre/comprendre-le-cadre.css'), 'utf8');
  const theme = require('fs').readFileSync(require('path').join(__dirname, '..', 'css/style.css'), 'utf8');
  assert.match(R._comprendreLeCadreRenduFiche(aide, false), /comprendre-le-cadre-repere-aide[^>]*>.*> Aide<\/span>/);
  assert.ok(!R._comprendreLeCadreRenduFiche(texte, false).includes('comprendre-le-cadre-pastille--aide'));
  assert.match(css, /comprendre-le-cadre-pastille--aide/);
  assert.equal((theme.match(/--aide-bord:/g) || []).length, 2, 'les couleurs du repère existent en clair et en sombre');
});

// Fiche ouverte depuis « Les aides » : une seule fiche lue, jamais l'écran de « Comprendre le cadre » (Denis, 16/12/2026, consigne 965).
test('ouverture d’une fiche depuis Les aides : une seule fiche lue, un seul dessin, liens entre fiches compris', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'index.js'), 'utf8');
  assert.ok(src.indexOf('if (depuisAides) { _comprendreLeCadreOuvrirFicheDepuisAides(rayon, ficheId); return; }') !== -1, 'le chemin des aides est à part');
  const bloc = src.slice(src.indexOf('function _comprendreLeCadreOuvrirFicheDepuisAides'), src.indexOf('function comprendreLeCadrePrechargerFiche'));
  assert.ok(bloc.indexOf('_comprendreLeCadreChargerUneFiche(rayon, ficheId') !== -1, 'une seule fiche est lue');
  assert.ok(bloc.indexOf('_comprendreLeCadreChargerRayon') === -1, 'le rayon entier n’est pas lu');
  assert.ok(bloc.indexOf("_comprendreLeCadreEtat.ecran = 'fiche'") < bloc.indexOf("naviguerVers('comprendre-le-cadre')"), 'l’état « fiche » est posé avant d’ouvrir le module : l’accueil n’est jamais dessiné');
  assert.ok(src.indexOf("if (e.ecran === 'fiche' && e.depuisAides) { _comprendreLeCadreOuvrirFicheDepuisAides(rayon, id, pile); return; }") !== -1, 'une fiche liée s’ouvre de la même façon');
  assert.ok(src.indexOf("document.getElementById('comprendreLeCadreOutils')) { pageComprendreLeCadre(); }") !== -1, 'l’accueil du module ne recouvre plus une attente');
  const aides = fs.readFileSync(path.join(__dirname, '..', 'modules', 'les-aides', 'index.js'), 'utf8');
  assert.ok(aides.indexOf('comprendreLeCadrePrechargerFiche(rf[0], rf[1])') !== -1 && aides.indexOf("'touchstart', prechargerCarte") !== -1, 'la fiche est préchargée au survol, au clavier et au doigt');
});

test('fiche « Aide alimentaire » : formulation sans « plus de quoi manger » adressée à la personne', () => {
  const md = fs.readFileSync(path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu', 'budget', 'budget-aide-alimentaire-et-aides-urgence.md'), 'utf8');
  const corps = md.split('\n').filter((l) => !/^\s*-\s*"20/.test(l)).join('\n');
  assert.strictEqual(/plus de quoi manger/.test(corps), false);
  assert.ok(md.indexOf('vous pouvez expliquer votre situation, vos difficultés financières ou pour vous alimenter') !== -1);
});

test('la question à un assistant : dans « Les aides » seulement, ailleurs un renvoi, et rien en lecture sur place (consigne 975)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'index.js'), 'utf8');
  assert.ok(src.indexOf("((!enLigne && _comprendreLeCadreEstFicheAide(f.corps)) ? (_comprendreLeCadreEtat.depuisAides ? _comprendreLeCadreRenduQuestionAide(f) : _comprendreLeCadreRenduRenvoiAides()) : '')") !== -1);
  const R = require('../modules/comprendre-le-cadre/index.js');
  const aide = { id: 'a', rayon: 'creer', titre: 'Une aide', corps: 'Intro.\n\n## En bref\n\n- Montant : 100 euros\n', sources: [], sourcesResolues: [], verifie_le: '2026-12-16' };
  const surPlace = R._comprendreLeCadreRenduFiche(aide, true);
  assert.ok(!surPlace.includes('data-cadre-aide-question') && !surPlace.includes('data-cadre-renvoi-aides'));
  const dansLeCadre = R._comprendreLeCadreRenduFiche(aide, false);
  assert.ok(dansLeCadre.includes('data-cadre-voir-dans-aides') && !dansLeCadre.includes('data-cadre-aide-question'));
});

test('sous une aide lue sur place : deux boutons, « Les aides » et « Comprendre le cadre » ; lien vers une autre aide déplié sans changer de page', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'index.js'), 'utf8');
  assert.ok(src.indexOf('data-cc-vers-aides="1"') !== -1);
  const clic = src.slice(src.indexOf('function _comprendreLeCadreClicAide'), src.indexOf("document.addEventListener('click', _comprendreLeCadreClicAide)"));
  assert.ok(clic.indexOf("closest('[data-cc-lecture]')") !== -1 && clic.indexOf('_comprendreLeCadreDeplierFicheLiee') < clic.lastIndexOf('_comprendreLeCadreOuvrirFicheLieeAide'), 'en lecture sur place, on déplie au lieu de partir');
  assert.ok(src.indexOf("p.externe.retour();") !== -1, '« Retour » ramène à la page d’où vient la personne');
});

test('fiches : jamais la Dordogne et la Haute-Vienne, avec leurs adresses, sur la même ligne (consigne 974)', () => {
  const base = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');
  const fautives = [];
  for (const rayon of fs.readdirSync(base)) {
    if (rayon === 'balayage' || !fs.statSync(path.join(base, rayon)).isDirectory()) { continue; }
    for (const nom of fs.readdirSync(path.join(base, rayon))) {
      if (!nom.endsWith('.md') || nom === 'README.md') { continue; }
      const lignes = fs.readFileSync(path.join(base, rayon, nom), 'utf8').split('\n');
      if (lignes.some((l) => /\*\*[^*]*Dordogne[^*]*\*\*.*\*\*[^*]*Haute-Vienne[^*]*\*\*|\*\*[^*]*Haute-Vienne[^*]*\*\*.*\*\*[^*]*Dordogne[^*]*\*\*/.test(l))) { fautives.push(rayon + '/' + nom); }
    }
  }
  assert.deepEqual(fautives, []);
});

test('une fiche qui n’est pas une aide affiche aussi ses intertitres, sans « ## » à l’écran', () => {
  const html = _comprendreLeCadreCorpsAffiche({ id: 'x', corps: 'Intro.\n\n## Comment faire\n\nAppelez.', verifie_le: '2026-12-20' }, '2026-12-26');
  assert.ok(/<h2[^>]*>.*Comment faire<\/h2>/.test(html));
  assert.ok(!html.includes('##'));
});
