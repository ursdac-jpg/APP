// Fenêtre unique derrière l'ampoule (modules/aide-fenetre/aideFenetre.js, lot 2b du 04/12/2026). Texte lu sans navigateur ; le comportement réel est vu dans le navigateur (scripts/parcours).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(racine, p), 'utf8');
const mod = lire('modules/aide-fenetre/aideFenetre.js');
const app = lire('js/app.js');
const idx = lire('index.html');
const metiers = lire('data/metiers.js');

test('le module est chargé avant js/app.js et sa feuille de style est liée', () => {
  const a = idx.indexOf('modules/aide-fenetre/aideFenetre.js');
  assert.ok(a > 0 && a < idx.indexOf('js/app.js"'), 'script absent ou après app.js');
  assert.ok(idx.indexOf('modules/video-presentation/filmsParPage.js') < a, 'les films par page doivent être chargés avant la fenêtre');
  assert.match(idx, /modules\/aide-fenetre\/aideFenetre\.css/);
});

test("l'ampoule ouvre la fenêtre unique ; une fenêtre déjà ouverte garde sa visite (jamais détruite)", () => {
  const k = app.indexOf('function initBoutonAide()');
  const corps = app.slice(k, k + 2500);
  const visite = corps.indexOf('if (detecterFenetreAideActive()) { demarrerVisiteGuideePage(); return; }');
  const aide = corps.indexOf("if (typeof afOuvrirAide === 'function') { afOuvrirAide(); } else { demarrerVisiteGuideePage(); }");
  assert.ok(visite > 0 && aide > visite, 'la visite d’une fenêtre ouverte doit être testée AVANT l’ouverture de l’aide');
});

test('chaque outil cité par une page existe dans l\'infobulle de l\'accueil (data/metiers.js) : une phrase lue, jamais recopiée', () => {
  const table = [...mod.matchAll(/^\s*'[\w-]+': \['(\w+)', '([^']+)'\]/gm)];
  assert.ok(table.length > 30, 'table mal lue : ' + table.length);
  const titres = table.map((m) => m[2].replace(/\\'/g, '\''));
  titres.forEach((t) => assert.ok(metiers.includes("'" + t + "'") || metiers.includes('titre: \'' + t + '\''), 'titre introuvable dans data/metiers.js : ' + t));
});

test('la table des phrases libres ne contient ni tiret long ni mot « IA » hors du module qui en parle', () => {
  assert.ok(!/[–—]/.test(mod), 'tiret cadratin ou demi-cadratin');
  const libre = mod.slice(mod.indexOf('var AF_RESUME_LIBRE'), mod.indexOf('var AF_MODULES_SUIVIS'));
  assert.ok(!/\bIA\b/.test(libre), 'le mot IA dans une phrase libre');
});

test('la visite d\'un seul élément : bulle avec « Revenir à l\'aide », retour remis à zéro à la fin de toute visite', () => {
  assert.match(app, /var _visiteGuideeAuRetour = null;/);
  assert.match(app, /id="visiteGuideeRetourAide">Revenir à l’aide/);
  assert.match(app, /function terminerVisiteGuidee\(\) \{\s*\n\s*_visiteGuideeAuRetour = null;/);
});

test("le câblage de l'explication de l'accueil (brancherRecapAccueil) est défini une fois et utilisé par la fenêtre de l'aide, jamais recopié", () => {
  assert.match(app, /function brancherRecapAccueil\(overlay\)/);
  assert.match(mod, /brancherRecapAccueil\(overlay\)/);
  assert.equal((mod.match(/data-aide-cible/g) || []).length, 0, 'le câblage des boutons de l’accueil ne doit pas être recopié dans la fenêtre');
});

test('« Un mot que je ne comprends pas » : le Lexique retient la page d\'origine, « Retour » y ramène, toute autre entrée du Lexique l\'oublie', () => {
  const lex = lire('modules/lexique/index.js');
  assert.match(mod, /lexiqueOuvrirDepuisAide\(pageActuelle\)/);
  assert.match(lex, /function lexiqueOuvrirDepuisAide\(route\) \{\s*\r?\n\s*var ouvert = lexiqueOuvrirRecherche\(''\);\s*\r?\n\s*_lexiqueOrigineAide = \(route && route !== 'lexique'\) \? route : null;/);
  assert.match(lex, /function lexiqueRetour\(\) \{[\s\S]{0,400}?naviguerVers\(origine\); return; \}/);
  ['function lexiqueOuvrirRecherche(texte) {', 'function lexiqueDemarrer() {', 'function lexiqueRevoirPresentation() {'].forEach((d) => {
    const i = lex.indexOf(d);
    assert.ok(i > 0 && lex.slice(i, i + 400).includes('_lexiqueOrigineAide = null;'), 'origine non remise à zéro : ' + d);
  });
  assert.match(lex, /function lexiqueOuvrirFiche\([^)]*\) \{\s*\r?\n\s*if \(!_lexiqueTrouverFiche\(id\)\) \{ return false; \}\s*\r?\n\s*_lexiqueOrigineAide = null;/);
});

test('la flèche « Remonter » de la fenêtre est la brique commune (remonterBrancherConteneur), jamais une copie', () => {
  assert.match(mod, /remonterBrancherConteneur\(boite, ancre, ''\)/);
  assert.ok(!/bi-arrow-up/.test(mod), 'le dessin de la flèche ne doit pas être recopié');
  assert.match(lire('modules/aide-fenetre/aideFenetre.css'), /\.afw-remonter-ancre \{ position: sticky; bottom: 0; height: 0;/);
});

test('« Où j\'en suis » : porte réservée à une disquette importée et reconnue, dates lues dans la brique des dates, étape lue dans l\'état gardé', () => {
  assert.match(app, /var _sessionImporteeReconnue = false;/);
  assert.match(app, /restaurerDatesModulesDepuisSauvegarde\(donnees\.datesModules\);\s*\r?\n\s*_sessionImporteeReconnue = true;/);
  assert.match(mod, /_sessionImporteeReconnue === true && afAvancement\(\)\.faits\.length > 0/);
  assert.match(mod, /dmDateFrancaise\(m\.date\)/);
  assert.match(mod, /Date non connue \(ancienne disquette\)/);
  assert.match(mod, /avEtapeDepuisEtat\(m\.cle, etats\[m\.cle\]\)/);   // l'étape vient de l'état gardé, jamais inventée (tests/avancement.test.js)
});

test('chaque module suivi par « Où j\'en suis » est un état que la disquette garde vraiment', () => {
  const cles = [...mod.matchAll(/\{ cle: '(\w+)', nom:/g)].map((m) => m[1]);
  assert.equal(cles.length, 16);
  const collecte = app.slice(app.indexOf('function collecterEtatsModulesPourSauvegarde()'), app.indexOf('function _territoireExporterPourSauvegarde'));
  cles.filter((c) => c !== 'vosDocuments').forEach((c) => assert.ok(collecte.includes('\n    ' + c + ':'), 'état absent de la disquette : ' + c));
  assert.match(app, /etats\.vosDocuments = _dossierAUnTravail\(\)/);
});

test("l'aide guidée existe partout : toute fenêtre ouverte (avec ou sans aide dédiée) garde sa visite, avec une aide générique de fenêtre, et l'ampoule ne détruit jamais une fenêtre de la personne", () => {
  assert.match(app, /if \(detecterFenetreAideActive\(\)\) \{ demarrerVisiteGuideePage\(\); return; \}/);
  const det = app.slice(app.indexOf('function detecterFenetreAideActive()'), app.indexOf('function detecterFenetreAideActive()') + 6000);
  assert.match(det, /getElementById\('fenetreERIP'\) && !document\.getElementById\('afFenetre'\)\) \{ return 'fenetre-generique'; \}[\s\S]{0,4}return null;/);
  assert.match(mod, /id="afFenetre"/);
  const gen = app.slice(app.indexOf("'fenetre-generique': ["), app.indexOf("'confirmation-action': ["));
  ['.fenetre-erip-titre', '.fenetre-erip-corps', '.fenetre-erip-fermer'].forEach((s) => assert.ok(gen.includes(s), 'sélecteur absent : ' + s));
  const prim = app.slice(app.indexOf('function ouvrirFenetreERIP(config)'), app.indexOf('function ouvrirFenetreERIP(config)') + 6000);
  ['fenetre-erip-titre', 'fenetre-erip-corps', 'fenetre-erip-fermer'].forEach((c) => assert.ok(prim.includes(c), 'la fenêtre commune ne pose plus : ' + c));
  assert.ok(!/[–—]/.test(gen), 'tiret long dans les textes génériques');
});

test("mesure d'usage de l'ampoule : seulement le nom de la page, de la porte ou du module, jamais un texte de la personne ; ne bloque jamais", () => {
  assert.match(mod, /function afSuivre\(nom, donnees\) \{\s*\r?\n\s*try \{ if \(typeof trackEvenement === 'function'\)/);
  ['ampoule_ouverte', 'ampoule_porte', 'ampoule_visite', 'ampoule_rouvrir'].forEach((n) => assert.ok(mod.includes("afSuivre('" + n + "'"), 'événement absent : ' + n));
  const appels = [...mod.matchAll(/afSuivre\('(\w+)', (\{[^}]*\})\)/g)].map((m) => m[2]);
  assert.ok(appels.length >= 6, 'appels de suivi : ' + appels.length);
  const permis = ['{ page: pageActuelle }', '{ porte: vue, page: pageActuelle }', "{ mode: 'un', page: pageActuelle }", "{ mode: 'tout', page: pageActuelle }", '{ module: route }', "{ porte: 'mot', page: pageActuelle }"];
  appels.forEach((a) => assert.ok(permis.includes(a), 'donnée envoyée non prévue : ' + a));
});

test("textes d'aide prudents : aucune affirmation générale sur ce qui est obligatoire ou perdu (la page peut bloquer « Continuer »)", () => {
  assert.ok(!/obligatoire/i.test(mod), 'le mot « obligatoire » : à dire page par page ou pas du tout');
  assert.ok(!/rien n’est perdu/.test(mod), '« rien n’est perdu » : une promesse trop large');
});

test("la recherche de l'accueil trouve « Aide sur cette page » sans que « aide soignant » la fasse remonter", () => {
  const base = lire('data/baseConnaissancesERIP.js');
  const i = base.indexOf("titre: 'Aide sur cette page'");
  assert.ok(i > 0, 'entrée de recherche absente');
  const entree = base.slice(i, base.indexOf("cible: 'fn:aide'", i) + 20);
  const mots = [...entree.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((m) => m !== 'Aide sur cette page');
  const cles = mots.slice(mots.findIndex((m) => m === 'aide sur cette page'));
  ['aide', 'aider', 'aides'].forEach((m) => assert.ok(!cles.includes(m), 'mot-clé trop large : ' + m));
  ['ampoule', 'besoin d aide', 'je suis perdu', 'visite guidee'].forEach((m) => assert.ok(cles.includes(m), 'mot-clé absent : ' + m));
  assert.ok(entree.includes("cible: 'fn:aide'"));
  assert.match(app, /if \(val === 'aide' && typeof afOuvrirAide === 'function'\) \{ var champAide = document\.getElementById\('rechercheERIPInput'\); if \(champAide\) \{ champAide\.blur\(\); \}/);
  assert.ok(!/[–—]/.test(entree), 'tiret long');
});

test("chaque page de l'application a sa phrase « À quoi sert cette page » (outil de l'accueil, phrase écrite ou entrée de recherche) : une nouvelle page sans phrase fait échouer ce test", () => {
  const i0 = app.indexOf('var routes = {');
  assert.ok(i0 > 0, 'table des routes introuvable');
  const routes = [...new Set([...app.slice(i0, i0 + 40000).matchAll(/'([\w-]+)':\s*(?:typeof |page)/g)].map((m) => m[1]))];
  assert.ok(routes.length > 60, 'routes lues : ' + routes.length);
  const outil = new Set([...mod.slice(mod.indexOf('var AF_OUTIL_PAR_PAGE'), mod.indexOf('var AF_RESUME_LIBRE')).matchAll(/^\s*'([\w-]+)': \['/gm)].map((m) => m[1]));
  const libre = new Set([...mod.slice(mod.indexOf('var AF_RESUME_LIBRE'), mod.indexOf('var AF_RESUME_PAR_RECHERCHE')).matchAll(/^\s*'([\w-]+)': '/gm)].map((m) => m[1]));
  const parRecherche = [...mod.slice(mod.indexOf('var AF_RESUME_PAR_RECHERCHE'), mod.indexOf('var AF_MODULES_SUIVIS')).matchAll(/^\s*'([\w-]+)': '([^']+)'/gm)];
  const sans = routes.filter((r) => !outil.has(r) && !libre.has(r) && !parRecherche.some((m) => m[1] === r));
  assert.deepEqual(sans, [], 'pages sans phrase « À quoi sert cette page » : ' + sans.join(', '));
  parRecherche.forEach((m) => assert.ok(metiers.length > 0 && lire('data/baseConnaissancesERIP.js').includes("titre: '" + m[2] + "'"), 'entrée de recherche introuvable : ' + m[2]));
});

test("les phrases écrites de l'aide ne parlent jamais avec « on » (le public s'adresse à « vous ») et se terminent par un point", () => {
  const libre = mod.slice(mod.indexOf('var AF_RESUME_LIBRE'), mod.indexOf('var AF_RESUME_PAR_RECHERCHE'));
  const phrases = [...libre.matchAll(/^\s*'[\w-]+': '((?:[^'\\]|\\.)*)'/gm)].map((m) => m[1]);
  assert.ok(phrases.length >= 29, 'phrases lues : ' + phrases.length);
  phrases.forEach((p) => {
    assert.ok(!/\bon (peut|va|a|doit|attend|sait|y|en|vous|repart)\b/i.test(p), '« on » dans : ' + p);
    assert.ok(/[.?!]$/.test(p), 'phrase sans point final : ' + p);
  });
});

test("l'ancien panneau d'aide (Explication rapide / Visite guidée) est supprimé partout : plus rien ne le crée, le montre ou le cherche", () => {
  const css = lire('css/style.css');
  assert.ok(!/panneauAide/.test(idx) && !/panneauAide/.test(css) && !/btnAideExplicationRapide|btnAideVisiteGuidee/.test(idx + app), 'reste de l’ancien panneau');
  assert.ok(!/afficherRecapAidePage|afficherRecapAccueil/.test(app), 'ancien « Explication rapide » encore présent');
  assert.ok(!/panneauAide/.test(app), 'identifiant panneauAide encore dans app.js');
  assert.ok(!/panneauAide/.test(lire('modules/boutons-repliables/logique.js') + lire('modules/video-presentation/videoPresentation.js')), 'identifiant panneauAide encore dans une brique');
  assert.match(app, /if \(typeof afOuvrirAide === 'function'\) \{ afOuvrirAide\(\); \} else \{ demarrerVisiteGuideePage\(\); \}/);
});

test("un seul film pour tout le bouton Aide : la porte « Un mot » renvoie à SON passage (extrait du même film), et la ligne du film entier est sous les portes", () => {
  const { bornesExtrait, htmlExtraitVideo } = require('../modules/video-presentation/videoPresentation.js');
  // Le passage cité par la fenêtre existe dans le résumé du film (même nom que dans le scénario) : sinon le renvoi serait vide.
  ['Un mot que je ne comprends pas'].forEach((cle) => {
    const b = bornesExtrait('aide', cle);
    assert.ok(b && b.fin > b.debut, 'passage introuvable dans le film de l’aide : ' + cle);
    assert.ok(mod.includes("htmlExtraitVideo('aide', '" + cle + "'"), 'la fenêtre ne renvoie pas au passage : ' + cle);
    assert.ok(htmlExtraitVideo('aide', cle).includes('data-vx-debut="' + b.debut + '"'));
  });
  // Les passages du film de l'aide suivent le guide unique (consigne 717) : plus de « Me montrer, pas à pas » ni de « Lire l'essentiel » à part.
  const { RESUMES_VIDEOS } = require('../data/resumesVideos.js');
  const cles = RESUMES_VIDEOS.aide.points.map((p) => p.cle);
  assert.ok(!cles.includes('Me montrer, pas à pas') && !cles.includes('Lire l’essentiel'), 'le film de l’aide parle encore des deux anciennes portes');
  assert.ok(cles.includes('Me guider'), 'le film de l’aide ne présente pas « Me guider »');
  assert.equal(htmlExtraitVideo('aide', 'Passage inconnu'), '', 'un passage inconnu ne produit aucun bouton');
  assert.ok(mod.includes("htmlVideoGeste('aide')"), 'la ligne du film entier manque sous les portes');
  assert.ok(mod.indexOf("htmlExtraitVideo('aide', 'Un mot") < mod.indexOf("htmlVideoGeste('aide')"), 'le film entier vient après les renvois');
});

test("le guide est UN seul bloc (« Me guider ») : visite dans l'ordre + liste numérotée repliée, les points sont ceux de la visite ; les deux anciennes portes n'existent plus", () => {
  assert.ok(!/afVueMontrer|data-af-vue="montrer"|afw-choix2|afw-opt/.test(mod), 'reste de l’ancienne vue « Me montrer, pas à pas »');
  assert.ok(!/Lire l’essentiel['"]\s*,\s*['"]Ce que vous pouvez faire ici/.test(mod), 'reste de la porte « Lire l’essentiel »');
  assert.match(mod, /function afGuide\(\)/);
  assert.match(mod, /Lancer la visite dans l’ordre<\/span> \(/);   // nom complet sur ordinateur, « Visite guidée » sur téléphone (consigne 737)
  assert.match(mod, /data-af-act="visite"/);
  assert.match(mod, /<details class="afg-points"/);
  assert.match(mod, /data-af-pt="/);
  assert.match(mod, /data-af-montre="/);
  // les points viennent des étapes de la visite (une seule source), jamais d'une liste recopiée
  const g = mod.slice(mod.indexOf('function afGuide()'), mod.indexOf('function afBasculerPoint'));
  assert.ok(g.includes('afEtapesPresentes()') && g.includes('aideTexte(e)'));
  // le résumé de l'accueil (htmlAideAccueil) reste joignable, depuis le guide de l'accueil seulement
  assert.match(g, /pageActuelle === 'cv'[\s\S]{0,200}data-af-vue="essentiel"[\s\S]{0,120}Lire le résumé de l’accueil/);
  assert.match(mod, /function afVueEssentiel\(\)[\s\S]{0,400}htmlAideAccueil\(\)/);
  // retour d'une visite d'un seul point : la fenêtre se rouvre avec la liste dépliée
  assert.match(mod, /_visiteGuideeAuRetour = function \(\) \{ _afPointsOuverts = true; afOuvrirAide\(\); \};/);
});

test("l'aide suit l'endroit (consigne 717) : la fenêtre d'une carte de l'accueil est reconnue, ses modules sont proposés, le module montre son film et ses passages", () => {
  const metiersSrc = lire('data/metiers.js');
  assert.match(metiersSrc, /overlay\.dataset\.carteAccueil = id;/, 'la fenêtre d’une carte doit dire de quelle carte il s’agit');
  const init = app.slice(app.indexOf('function initBoutonAide()'), app.indexOf('function initBoutonAide()') + 3500);
  const iCarte = init.indexOf("afCarteOuverte() && typeof afOuvrirAide === 'function') { afOuvrirAide(); return; }");
  assert.ok(iCarte > 0 && iCarte < init.indexOf('if (detecterFenetreAideActive())'), 'la carte ouverte doit être testée avant la visite générique d’une fenêtre');
  assert.match(mod, /function afCarteOuverte\(\)[\s\S]{0,300}document\.getElementById\('afFenetre'\)/, 'la fenêtre de l’aide n’est jamais une carte');
  assert.match(mod, /_afVue = _afCarte \? 'carte' : 'choix';/);
  assert.match(mod, /function afVueCarte\(\)[\s\S]{0,400}Cette carte regroupe/);
  const carte = mod.slice(mod.indexOf('function afVueCarte()'), mod.indexOf('// Vue « module » depuis une carte'));
  assert.ok(!/afGuide\(\)|htmlAideAccueil|afResumeDePage/.test(carte), 'la vue d’une carte ne montre aucune information générale de l’accueil');
  assert.match(mod, /function afVueModule\(\)[\s\S]{0,1200}Voir la vidéo de cette partie[\s\S]{0,600}afPassages\(route\)[\s\S]{0,300}data-af-ouvrir=/);
  assert.match(mod, /aideAccueilAller\('carte:' \+ _afCarte \+ ':' \+ it\[0\]\)/, 'ouvrir un module passe par le vrai bouton (même voie que le résumé de l’accueil)');
});

test("chaque outil d'une carte de l'accueil a sa page dans AF_ROUTE_PAR_OUTIL, et cette page a une phrase et un film", () => {
  const table = mod.slice(mod.indexOf('var AF_ROUTE_PAR_OUTIL'), mod.indexOf('// Ce que la disquette a gardé'));
  const paires = [...table.matchAll(/^\s*'((?:[^'\\]|\\.)+)': '([\w-]+)'/gm)].map((m) => [m[1], m[2]]);
  assert.ok(paires.length >= 23, 'outils lus : ' + paires.length);
  const { filmDeLaPage } = require('../modules/video-presentation/filmsParPage.js');
  const outil = new Set([...mod.slice(mod.indexOf('var AF_OUTIL_PAR_PAGE'), mod.indexOf('var AF_RESUME_LIBRE')).matchAll(/^\s*'([\w-]+)': \['/gm)].map((m) => m[1]));
  paires.forEach(([titre, route]) => {
    assert.ok(outil.has(route), 'page sans phrase « À quoi sert ce module » : ' + route);
    // « les-aides » (14/12/2026) : film à faire ; la fenêtre d'aide n'affiche alors aucun bloc vidéo (jamais un lien mort).
    assert.ok(route === 'les-aides' || filmDeLaPage(route), 'page sans film : ' + route + ' (' + titre + ')');
    assert.ok(metiers.includes("'" + titre + "'"), 'titre absent de l’infobulle de l’accueil (data/metiers.js) : ' + titre);
  });
  // tous les outils d'une carte (data/metiers.js, INFOS_CARTE_ACCUEIL et itemsInfoCarteAccueil ; les quatre de « Mes documents » sont lus dans MES_DOCUMENTS_PARCOURS) ont leur page
  const infos = metiers.slice(metiers.indexOf('var INFOS_CARTE_ACCUEIL'), metiers.indexOf('function htmlBulleInfoCarte'));
  const titresCartes = [...infos.matchAll(/\[\s*'((?:[^'\\]|\\.)+)',\s*'bi-[\w-]+'/g)].map((m) => m[1].replace(/\\'/g, "'"));
  assert.ok(titresCartes.length >= 19, 'outils de l’infobulle lus : ' + titresCartes.length);
  titresCartes.forEach((t) => assert.ok(paires.some((q) => q[0] === t), 'outil sans page dans AF_ROUTE_PAR_OUTIL : ' + t));
});

test("les films s'appellent par leur nom (consigne 717) : « la vidéo de l'application » avec sa vraie durée, « comment utiliser cette aide », « la vidéo de ce module » + passages en secondes réelles", () => {
  const v = require('../modules/video-presentation/videoPresentation.js');
  const htmlApp = v.htmlVideoPresentation('introduction');
  assert.ok(htmlApp.includes('Voir la vidéo de l’application'), 'libellé du film de l’application');
  assert.ok(htmlApp.includes('4 min 37 s'), 'durée réelle du film de l’application');
  assert.ok(!htmlApp.includes('>1 min<'));
  assert.ok(v.htmlVideoGeste('aide').includes('Voir comment utiliser cette aide'), 'libellé du film de l’aide');
  assert.ok(!/fonctionne l’aide/.test(lire('modules/video-presentation/videoPresentation.js')), 'ancien libellé du film de l’aide');
  assert.ok(v.htmlVideoPresentation('cadre', 'Voir la vidéo de cette partie').includes('Voir la vidéo de cette partie'));
  assert.ok(v.htmlVideoPresentation('cadre', 'Voir la vidéo de cette partie').includes('59 s'));
  // un film de MODULE donne ses passages (extraits), un par repère du résumé, avec les secondes réelles
  const r = v.resumeDe('cadre');
  assert.ok(r && r.points.length >= 5);
  r.points.forEach((p) => {
    const b = v.bornesExtrait('cadre', p.cle), h = v.htmlExtraitVideo('cadre', p.cle, p.cle);
    assert.ok(b && h.includes('data-vx-fichier="videos/modules/cadre.mp4"') && h.includes('>' + b.duree + ' s<'), 'passage : ' + p.cle);
  });
  assert.ok(mod.includes("'Voir la vidéo de cette partie'"));
  assert.ok(!/[–—]/.test(mod), 'tiret long dans l’aide');
});
