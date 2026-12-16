/* ============================================================
   Repères de temps ET d'autonomie, à trois niveaux, par module et par chemin
   (temps : consignes 605, 606 et 607, maquette docs/MAQUETTE_TEMPS_PAR_MODULE_ET_CHEMIN_2026-11-25.html ;
   autonomie : consigne 666, maquette docs/MAQUETTE_TEMPS_ET_AUTONOMIE_2026-12-01.html, mots et icône choisis par Denis le 01/12/2026).
   SOURCE UNIQUE des niveaux : jamais recopiés ailleurs. Aucune minute n'est jamais annoncée (consigne 445).
   TEMPS : 1 = Rapide ; 2 = Un peu plus long ; 3 = À votre rythme.
   AUTONOMIE (ce que le module demande, jamais ce que la personne vaut) : 1 = Pas à pas (l'application déroule, vous suivez : lecture, copier-coller guidé) ;
   2 = Des choix à faire (vous choisissez et vous écrivez quelques lignes sur vous) ; 3 = Vous menez (vous formulez, ou vous utilisez votre assistant sans guidage).
   Les deux repères sont posés SUR LA MÊME LIGNE, deux pastilles de même taille : le temps (icône horloge) puis l'autonomie (icône boussole).
   Ils n'existent QUE dans le module : sur sa page de présentation (sous la phrase d'accroche, avec « Temps à prévoir : » et « Autonomie : »)
   et sur les cartes de ses chemins (au-dessus du titre, sans préfixe). JAMAIS sur les tuiles de l'accueil (décision de Denis, 25/11/2026).
   `n` = niveau du module entier ; `chemins` = niveau de chaque chemin, par identifiant. Un module sans `chemins` n'a pas de second repère.
   Pour changer un niveau : modifier ICI, rien d'autre.
   ============================================================ */
var TEMPS_MOTS = { 1: 'Rapide', 2: 'Un peu plus long', 3: 'À votre rythme' };
var TEMPS_MOTS_LUS = { 1: 'rapide', 2: 'un peu plus long', 3: 'à votre rythme' };
var AUTONOMIE_MOTS = { 1: 'Pas à pas', 2: 'Des choix à faire', 3: 'Vous menez' };
var AUTONOMIE_MOTS_LUS = { 1: 'pas à pas', 2: 'des choix à faire', 3: 'vous menez' };

// Légende des repères (consigne 678, textes de la maquette docs/MAQUETTE_LEGENDE_REPERES_2026-12-01.html, à valider par Denis) : UNE SEULE source, lue par l'Introduction et par la légende de bas de page.
var LEGENDE_REPERES = {
  titre: 'Comment lire ces deux repères',
  tempsIntro: '<span class="nom-large">Une idée de la durée, sans aucune minute annoncée : vous avancez à votre façon, et vous</span><span class="nom-tel">Vous</span> pouvez vous arrêter et reprendre.',
  temps: { 1: 'Une séance courte suffit pour aller au bout.', 2: 'Prévoyez une séance plus longue, ou deux courtes.', 3: 'Prenez le temps qu’il faut, en plusieurs fois si vous voulez<span class="nom-large"> : rien n’est chronométré</span>.' },
  autonomieIntro: '<span class="nom-large">Ce que ce chemin vous demande, jamais ce que vous valez : a</span><span class="nom-tel">A</span>ucun niveau n’est meilleur qu’un autre.',
  autonomie: { 1: 'L’application vous guide d’écran en écran : vous suivez.', 2: 'Vous choisissez, et vous écrivez quelques lignes sur vous.', 3: 'Vous formulez vous-même, ou vous utilisez votre assistant en ligne sans que l’application vous guide.' }
};

var TEMPS_MODULES = {
  creer:       { n: 2, chemins: { assistant: 1, recit: 1, main: 3 } },
  reprendre:   { n: 2, chemins: { maj: 1, reformuler: 1, sans: 3 } },
  cma:         { n: 1, chemins: { depot: 2, json: 1 } },
  rapide:      { n: 1, chemins: { lettre: 1, entretien: 1 } },
  lettre:      { n: 2 },
  entretien:   { n: 2 },
  employeurs:  { n: 1 },
  reperes:     { n: 1 },
  carnet:      { n: 1 },
  lexique:     { n: 1 },
  competences: { n: 2 },
  compte:      { n: 3, chemins: { envies: 2, inspirent: 2, journee: 2, valeurs: 2, conditions: 2, experiences: 3, aide: 3, pas: 1 } },
  buia:        { n: 3, chemins: { comprendre: 1, fonctionne: 2, modeles: 2, ecrire: 3 } },
  bilan:       { n: 2 },
  regard:      { n: 2 },
  ats:         { n: 2 },
  coherence:   { n: 2 },
  cadre:       { n: 1 },
  chiffres:    { n: 1 },
  quifaitquoi: { n: 1 },
  aides:       { n: 1 },
  pistes:      { n: 2 },
  ucpm:        { n: 2 },
  metiers:     { n: 3, chemins: { metier: 1, actions: 2, q: 3, recrute: 1 } }
};

// Autonomie demandée : même forme que TEMPS_MODULES (mêmes identifiants de modules et de chemins). Niveaux relus dans le code des modules le 01/12/2026.
var AUTONOMIE_MODULES = {
  creer:       { n: 2, chemins: { assistant: 2, recit: 2, main: 3 } },
  reprendre:   { n: 1, chemins: { maj: 1, reformuler: 1, sans: 2 } },
  cma:         { n: 3, chemins: { depot: 2, json: 3 } },
  rapide:      { n: 1, chemins: { lettre: 1, entretien: 1 } },
  lettre:      { n: 2 },
  entretien:   { n: 2 },
  employeurs:  { n: 1 },
  reperes:     { n: 2 },
  carnet:      { n: 2 },
  lexique:     { n: 1 },
  competences: { n: 2 },
  compte:      { n: 2, chemins: { envies: 2, inspirent: 2, journee: 2, valeurs: 2, conditions: 2, experiences: 2, aide: 2, pas: 2 } },
  buia:        { n: 2, chemins: { comprendre: 1, fonctionne: 1, modeles: 2, ecrire: 3 } },
  bilan:       { n: 1 },
  regard:      { n: 1 },
  ats:         { n: 1 },
  coherence:   { n: 1 },
  cadre:       { n: 1 },
  chiffres:    { n: 1 },
  quifaitquoi: { n: 1 },
  aides:       { n: 2 },
  pistes:      { n: 2 },
  ucpm:        { n: 2 },
  metiers:     { n: 2, chemins: { metier: 2, actions: 2, q: 1, recrute: 1 } }
};

// Niveau (1, 2 ou 3) du temps d'un module, ou 0 s'il n'en a pas.
function tempsNiveauModule(idModule) {
  var m = TEMPS_MODULES[idModule];
  return m && TEMPS_MOTS[m.n] ? m.n : 0;
}
// Niveau du temps d'un chemin d'un module, ou 0 s'il n'en a pas.
function tempsNiveauChemin(idModule, idChemin) {
  var m = TEMPS_MODULES[idModule], n = m && m.chemins ? m.chemins[idChemin] : 0;
  return TEMPS_MOTS[n] ? n : 0;
}
// Niveau d'autonomie d'un module, ou 0 s'il n'en a pas.
function autonomieNiveauModule(idModule) {
  var m = AUTONOMIE_MODULES[idModule];
  return m && AUTONOMIE_MOTS[m.n] ? m.n : 0;
}
// Niveau d'autonomie d'un chemin d'un module, ou 0 s'il n'en a pas.
function autonomieNiveauChemin(idModule, idChemin) {
  var m = AUTONOMIE_MODULES[idModule], n = m && m.chemins ? m.chemins[idChemin] : 0;
  return AUTONOMIE_MOTS[n] ? n : 0;
}
// Ouverture d'un repère. Sur une page de présentation (avec préfixe) c'est un BOUTON : un clic descend à la légende du bas de la page (consigne 678, voir htmlLegendeReperes).
// Sur une carte ou une vignette (sans préfixe) c'est une simple image, jamais cliquable (la carte entière l'est déjà).
function _ouvreRepere(cliquable, attrNiveau, texteLu) {
  return cliquable
    ? '<button type="button" class="repere-temps repere-temps--clic" ' + attrNiveau + ' data-aller-legende aria-label="' + texteLu + '. Aller à l’explication en bas de la page.">'
    : '<span class="repere-temps" ' + attrNiveau + ' role="img" aria-label="' + texteLu + '">';
}
// Le repère de temps : icône horloge, trois points (autant de pleins que le niveau) et le mot. `avecPrefixe` : « Temps à prévoir : » devant (pages de module seulement).
function htmlRepereTemps(n, avecPrefixe) {
  if (!TEMPS_MOTS[n]) { return ''; }
  return _ouvreRepere(avecPrefixe, 'data-niveau="' + n + '"', 'Temps à prévoir : ' + TEMPS_MOTS_LUS[n]) +
    '<i class="bi bi-clock repere-ico" aria-hidden="true"></i>' +
    '<span class="repere-temps-pts" aria-hidden="true"><i></i><i></i><i></i></span>' +
    (avecPrefixe ? '<span class="repere-temps-pre" aria-hidden="true">Temps à prévoir :</span>' : '') +
    '<span class="repere-temps-mot" aria-hidden="true">' + TEMPS_MOTS[n] + '</span>' + (avecPrefixe ? '</button>' : '</span>');
}
// Le repère d'autonomie : même forme que celui du temps, icône boussole. `avecPrefixe` : « Autonomie : » devant (pages de module seulement).
function htmlRepereAutonomie(n, avecPrefixe) {
  if (!AUTONOMIE_MOTS[n]) { return ''; }
  return _ouvreRepere(avecPrefixe, 'data-autonomie="' + n + '"', 'Autonomie : ' + AUTONOMIE_MOTS_LUS[n]) +
    '<i class="bi bi-compass repere-ico" aria-hidden="true"></i>' +
    '<span class="repere-temps-pts" aria-hidden="true"><i></i><i></i><i></i></span>' +
    (avecPrefixe ? '<span class="repere-temps-pre" aria-hidden="true">Autonomie :</span>' : '') +
    '<span class="repere-temps-mot" aria-hidden="true">' + AUTONOMIE_MOTS[n] + '</span>' + (avecPrefixe ? '</button>' : '</span>');
}
// La ligne : le temps et l'autonomie côte à côte (rien si ni l'un ni l'autre). `b` : balise de la ligne (« span » dans un bouton).
function _htmlLigneReperes(nT, nA, avecPrefixe, b) {
  var h = htmlRepereTemps(nT, avecPrefixe) + htmlRepereAutonomie(nA, avecPrefixe);
  return h ? '<' + b + ' class="repere-temps-ligne' + (avecPrefixe ? ' repere-temps-ligne--page' : '') + '">' + h + '</' + b + '>' : '';
}
// Ligne des repères d'un module entier, pour sa page de présentation (rien si le module n'a pas de niveau).
// `idChemin` (facultatif) : la page de présentation d'UN chemin (consigne 677) ; les niveaux sont alors ceux du chemin, avec le même préfixe que sur une page de module.
function htmlRepereTempsModule(idModule, idChemin) {
  if (idChemin) { return _htmlLigneReperes(tempsNiveauChemin(idModule, idChemin), autonomieNiveauChemin(idModule, idChemin), true, 'div'); }
  return _htmlLigneReperes(tempsNiveauModule(idModule), autonomieNiveauModule(idModule), true, 'div');
}
// Lu par les pages de présentation (`config.temps`) : soit « identifiant du module » (page de module), soit [identifiant du module, identifiant du chemin] (page d'un chemin).
function htmlRepereTempsConfig(temps) {
  if (Array.isArray(temps)) { return htmlRepereTempsModule(temps[0], temps[1]); }
  return temps ? htmlRepereTempsModule(temps) : '';
}
// La légende : les trois niveaux du temps puis les trois de l'autonomie, chacun avec sa pastille (la même que sur les pages) et sa phrase. `idTitre` : identifiant du titre (pour aria-labelledby).
function htmlLegendeReperes(idTitre) {
  var L = LEGENDE_REPERES;
  var col = function (titre, icone, intro, mots, phrases, fabrique) {
    var h = '<div class="leg-col"><h5><i class="bi ' + icone + '" aria-hidden="true"></i>' + titre + '</h5><p class="leg-intro">' + intro + '</p>';
    [1, 2, 3].forEach(function (n) { h += '<div class="leg-ligne">' + fabrique(n) + '<p>' + phrases[n] + '</p></div>'; });
    return h + '</div>';
  };
  return '<div class="leg-bloc" id="legendeReperes" tabindex="-1" role="group" aria-labelledby="' + (idTitre || 'legTitre') + '"><h4 id="' + (idTitre || 'legTitre') + '"><i class="bi bi-info-circle" aria-hidden="true"></i> ' + L.titre + '</h4><div class="leg-grille">' +
    col('Temps à prévoir', 'bi-clock', L.tempsIntro, TEMPS_MOTS, L.temps, function (n) { return htmlRepereTemps(n, false); }) +
    col('Autonomie', 'bi-compass', L.autonomieIntro, AUTONOMIE_MOTS, L.autonomie, function (n) { return htmlRepereAutonomie(n, false); }) +
    '</div></div>';
}
// La légende à poser en bas d'une page de présentation : seulement si la page porte des repères (même argument que htmlRepereTempsConfig), sinon rien.
// Une seule légende par page (identifiant fixe « legendeReperes »), et c'est elle que les repères cliquables du haut de la page rejoignent.
function htmlLegendePage(temps) {
  return htmlRepereTempsConfig(temps) ? htmlLegendeReperes('legTitrePage') : '';
}
// Un clic sur un repère d'une page de présentation descend à la légende, la fait ressortir un instant et lui donne le focus (clavier et lecteur d'écran).
function allerALaLegendeReperes() {
  var cible = typeof document !== 'undefined' ? document.getElementById('legendeReperes') : null;
  if (!cible) { return false; }
  var calme = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { cible.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' }); } catch (e) { cible.scrollIntoView(); }
  cible.classList.remove('leg-eclair'); void cible.offsetWidth; cible.classList.add('leg-eclair');
  setTimeout(function () { try { cible.focus({ preventScroll: true }); } catch (e) { /* focus impossible : sans gravité */ } }, 400);
  return true;
}
// Repères d'une carte de chemin, à poser au-dessus de son titre (rien si le chemin n'a pas de niveau).
// `dansBouton` : la carte est un <button>, qui n'accepte pas de <div> (HTML valide) : la ligne devient alors un <span> en bloc.
function htmlRepereTempsChemin(idModule, idChemin, dansBouton) {
  return _htmlLigneReperes(tempsNiveauChemin(idModule, idChemin), autonomieNiveauChemin(idModule, idChemin), false, dansBouton ? 'span' : 'div');
}

if (typeof document !== 'undefined' && !window._reperesLegendeBranche) {
  window._reperesLegendeBranche = true;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-aller-legende]') : null;
    if (b) { e.preventDefault(); allerALaLegendeReperes(); }
  });
}
if (typeof window !== 'undefined') {
  window.htmlLegendePage = htmlLegendePage;
  window.TEMPS_MODULES = TEMPS_MODULES;
  window.AUTONOMIE_MODULES = AUTONOMIE_MODULES;
  window.htmlRepereTempsModule = htmlRepereTempsModule;
  window.htmlRepereTempsConfig = htmlRepereTempsConfig;
  window.htmlRepereTempsChemin = htmlRepereTempsChemin;
  window.htmlLegendeReperes = htmlLegendeReperes;
  window.LEGENDE_REPERES = LEGENDE_REPERES;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TEMPS_MOTS: TEMPS_MOTS, AUTONOMIE_MOTS: AUTONOMIE_MOTS, TEMPS_MODULES: TEMPS_MODULES, AUTONOMIE_MODULES: AUTONOMIE_MODULES, tempsNiveauModule: tempsNiveauModule, tempsNiveauChemin: tempsNiveauChemin, autonomieNiveauModule: autonomieNiveauModule, autonomieNiveauChemin: autonomieNiveauChemin, htmlRepereTemps: htmlRepereTemps, htmlRepereAutonomie: htmlRepereAutonomie, htmlRepereTempsModule: htmlRepereTempsModule, htmlRepereTempsConfig: htmlRepereTempsConfig, htmlRepereTempsChemin: htmlRepereTempsChemin, htmlLegendeReperes: htmlLegendeReperes, htmlLegendePage: htmlLegendePage, LEGENDE_REPERES: LEGENDE_REPERES };
}
