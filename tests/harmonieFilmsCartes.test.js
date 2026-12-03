// Films des chemins (consigne 691, 02/12/2026 ; remplace la décision du 25/11/2026 « le film sur la carte de chaque chemin ») :
// une page qui PROPOSE des chemins ne montre aucun film de chemin ; le film d'un chemin n'apparaît que sur la page du chemin choisi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { VIDEOS_PRESENTATION } = require('../modules/video-presentation/videoPresentation.js');
const D = require('../data/buiaEntree.js');

const racine = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(racine, p), 'utf8').replace(/\r\n/g, '\n');
const sansCommentaires = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const avant = (t, a, b, msg) => {
  const i = t.indexOf(a), j = t.indexOf(b);
  assert.ok(i >= 0 && j >= 0, msg + ' : repère introuvable (' + (i < 0 ? a : b) + ')');
  assert.ok(i < j, msg);
};

test('Bien utiliser l’IA : l’écran de choix ne montre aucun film ; chaque chemin porte son film sur sa première page de travail, après ses repères', () => {
  const index = sansCommentaires(lire('modules/bien-utiliser-ia/index.js'));
  const fn = index.slice(index.indexOf('function _buiaHtmlIntention'), index.indexOf('function _buiaHtmlEntree'));
  assert.ok(!/htmlVideoPresentation/.test(fn), 'aucun film sur la tuile de choix');
  const ui = { comprendre: 'comprendreUi', fonctionne: 'fonctionneUi', ecrire: 'libreUi', modeles: 'modelesUi' };
  D.BUIA_CHEMINS.forEach((c) => {
    assert.ok(VIDEOS_PRESENTATION['bien-utiliser-ia-' + c.id], 'film du chemin ' + c.id);
    const t = sansCommentaires(lire('modules/bien-utiliser-ia/' + ui[c.id] + '.js'));
    assert.ok(t.includes("c.etape === 0 && typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation('bien-utiliser-ia-" + c.id + "')"), 'film posé à l’étape 1 : ' + c.id);
    avant(t, "htmlRepereTempsConfig(['buia', '" + c.id + "'])", "htmlVideoPresentation('bien-utiliser-ia-" + c.id + "')", 'les repères avant le film : ' + c.id);
  });
});

test('Explorer les métiers : ni la carte de choix ni la page de présentation du module ne montrent un film de chemin ; la page du chemin le porte', () => {
  const t = lire('modules/comprendre-les-metiers/index.js');
  const carte = t.slice(t.indexOf('var carte = function (icone'), t.indexOf('var avecResultat'));
  assert.ok(!/htmlVideoPresentation/.test(carte), 'aucun film sur la carte du chemin');
  const intro = sansCommentaires(t.slice(t.indexOf('function pageIntroComprendreLesMetiers'), t.indexOf('var CMV_PRESENTATIONS')));
  assert.ok(!/chemin-(metier|actions|questionnaire|recrute)/.test(intro), 'aucun film de chemin dans la présentation du module');
  assert.ok(/video: 'metiers'/.test(intro), 'le film du module reste');
  const page = t.slice(t.indexOf('function _cmvPageIntroChemin'), t.indexOf('var pageIntroCmvMetier'));
  assert.ok(/video: d\.video/.test(page), 'le film du chemin sur la page du chemin');
});

test('Créer, Reprendre, Version rapide : le bloc d’un chemin de la page de choix n’a plus de film ; la version rapide le porte sur sa page d’échange', () => {
  const t = lire('data/metiers.js');
  const fn = sansCommentaires(t.slice(t.indexOf('function _htmlVoiePresentation'), t.indexOf('var REPRENDRE_CV_VOIES')));
  assert.ok(!/htmlVideoPresentation|o\.video/.test(fn), 'aucun film dans le bloc d’un chemin');
  avant(fn, 'o.temps', 'voie-presentation-tete', 'le repère de temps en tête');
  avant(fn, 'voie-presentation-tete', 'voie-presentation-phrase', 'le titre avant la phrase');
  const voies = sansCommentaires(t.slice(t.indexOf('function _reprendreCvPresVoie'), t.indexOf('function _reprendreCvPastilleVoie')));
  assert.ok(!/video:/.test(voies), 'Reprendre : pas de film sur la page de choix');
  assert.ok(!/video: v\.video|video: 'pret-'/.test(t), 'Créer et Version rapide : pas de film sur la page de choix');
  assert.ok(t.includes("htmlVideoPresentation('pret-' + dossier.pretChoixPremier)"), 'Version rapide : film sur la page d’échange du chemin choisi');
  ['creer-assistant', 'creer-recit', 'creer-main', 'reprendre-garder', 'reprendre-reformuler', 'reprendre-sans'].forEach((k) => assert.ok(t.includes("video: '" + k + "'") || t.includes("'creer-main' : 'creer-assistant'"), 'page propre du chemin : ' + k));
});

test('consigne 698 : dès le choix d’un chemin, son film est en haut de la première page (départ noté, page qui porte la route, mémoire effacée par la page du module)', () => {
  const t = lire('data/metiers.js');
  const code = sansCommentaires(t);
  // Le départ de chacun des six chemins de Créer et de Reprendre note { clé du film, route de la première page }.
  ['creer-main', 'creer-assistant', 'creer-recit', 'reprendre-garder', 'reprendre-reformuler', 'reprendre-sans'].forEach((k) => assert.ok(code.includes("'" + k + "'") && /_filmPremierePageDepart\(/.test(code), 'départ du chemin : ' + k));
  assert.equal((code.match(/_filmPremierePageDepart\(/g) || []).length, 6, 'une définition et cinq départs (Créer à la main et avec l’assistant partagent le leur)');
  assert.ok(/function htmlFilmPremierePage\(\)/.test(code) && /f\.route !== pageActuelle/.test(code), 'le film ne s’affiche que sur la page de la route notée');
  assert.ok(/function pageCreerCv\(\) \{[^}]*_filmPremierePage = null/.test(code) && /function _reprendreCvRendreIntro\(\) \{\s*_filmPremierePage = null/.test(code), 'la page du module efface la mémoire');
  // Les pages qui portent la première route de chaque chemin appellent la même fonction (jamais un second lecteur).
  const pages = [['modules/missions-competences/choix.js', 'Avant de commencer'], ['js/app.js', 'Votre objectif'], ['modules/decouverte-competences/decouverteParcours.js', 'numero === 1'], ['modules/cv-sans-assistant/index.js', 'Classer les informations']];
  pages.forEach(([f, repere]) => { const s = lire(f); assert.ok(s.includes(repere) && /htmlFilmPremierePage\(\)/.test(s), 'première page : ' + f); });
  assert.ok(/htmlFilmPremierePage\(\) \+/.test(code), 'Reprendre, voies 1 et 2 : la page de dépôt porte le film du chemin');
  // Version rapide : la page du choix porte le film du chemin choisi, dès la carte choisie.
  assert.ok(code.includes("estPret && choixRapide && typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation('pret-' + choixRapide)"), 'Version rapide : film sur la page du choix');
});

test('Ce qui compte pour moi : le film de la rubrique est sous sa phrase et avant ses cartes ; les cartes n’ont pas de film propre', () => {
  const t = sansCommentaires(lire('modules/ce-qui-compte/index.js'));
  const fn = t.slice(t.indexOf('function _cqcpmHtmlAccueil'), t.indexOf('function _cqcpmHtmlAvertImpression'));
  avant(fn, 'class="tete"', "htmlVideoPresentation('ce-qui-compte-' + t.id)", 'le film après l’en-tête de la rubrique');
  avant(fn, "htmlVideoPresentation('ce-qui-compte-' + t.id)", 'class="cqcpm-cartes', 'le film avant les cartes');
  assert.equal((fn.match(/htmlVideoPresentation\(/g) || []).length, 1, 'un seul film dans l’accueil : celui de la rubrique');
});

test('Ce qui compte pour moi : toute clé de film de rubrique présente dans la table correspond à une rubrique existante', () => {
  const C = require('../modules/ce-qui-compte/logique.js');
  const rubriques = C.cqcpmThemes().map((t) => t.id);
  Object.keys(VIDEOS_PRESENTATION).filter((k) => k.indexOf('ce-qui-compte-') === 0).forEach((k) => assert.ok(rubriques.includes(k.replace('ce-qui-compte-', '')), k));
});

test('Demande d’offres d’un métier : aucun geste avant le choix de l’assistant, puis seulement celui de l’assistant choisi', () => {
  const t = sansCommentaires(lire('modules/comprendre-les-metiers/parMetierFiche.js'));
  assert.ok(!/htmlVideoGeste\('chatgpt-demande'\) \+ htmlVideoGeste\('perplexity-demande'\)/.test(t), 'plus trois gestes d’un coup');
  assert.ok(t.includes('id="pmfGeste"'), 'zone du geste');
  assert.ok(t.includes("htmlVideoGeste(A.id + '-demande')"), 'geste de l’assistant choisi');
});

test('Rappel du temps et de l’autonomie sur la vignette de chaque film de chemin ; aucun sur un film de module', () => {
  const { htmlVideoPresentation } = require('../modules/video-presentation/videoPresentation.js');
  const T = require('../data/tempsModules.js');
  const chemins = Object.keys(VIDEOS_PRESENTATION).filter((k) => VIDEOS_PRESENTATION[k].temps);
  assert.equal(chemins.length, 18, 'dix-huit films de chemin');
  chemins.forEach((k) => {
    const [m, c] = VIDEOS_PRESENTATION[k].temps;
    assert.ok(T.tempsNiveauChemin(m, c) > 0 && T.autonomieNiveauChemin(m, c) > 0, 'niveaux connus pour ' + k);
    const h = htmlVideoPresentation(k);
    assert.ok(/data-niveau="\d"/.test(h) && /data-autonomie="\d"/.test(h), 'temps et autonomie sur la vignette de ' + k);
    assert.ok(/<span class="repere-temps-ligne/.test(h), 'ligne en span (valide dans un bouton) : ' + k);
  });
  ['cma', 'creer', 'reprendre', 'pret', 'metiers', 'bien-utiliser-ia', 'synthese', 'ce-qui-compte-aimerais'].forEach((k) => assert.ok(!/repere-temps/.test(htmlVideoPresentation(k)), 'pas de rappel sur le film de module ou de rubrique : ' + k));
});

test('feuille de style du film : le bouton remplit la rubrique, passe sous l’aperçu quand la carte est étroite, et loge le rappel du chemin', () => {
  const css = lire('modules/video-presentation/videoPresentation.css');
  assert.ok(css.includes('.cqcpm-theme-bloc .vp'));
  assert.ok(/\.vp \{ container-type: inline-size; \}/.test(css) && /@container \(max-width: \d+px\)/.test(css));
  assert.ok(css.includes('.vp-texte .repere-temps-ligne'));
});

test('la règle est écrite dans le langage visuel commun', () => {
  const doc = lire('docs/LANGAGE_VISUEL_COMMUN.md');
  assert.ok(/n.apparaît que sur la page du chemin choisi/i.test(doc));
  assert.ok(doc.includes('tests/harmonieFilmsCartes.test.js'));
});
