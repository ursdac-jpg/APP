/* ============================================================
   Module « Nouveautés » : interface (pas de test Node : test navigateur obligatoire).
   Le bouton en haut à gauche (#btnNouveautes, index.html) est visible sur toutes les pages ; la pastille dit combien de « Nouveau » (ajoutés depuis moins de 7 jours) la personne n'a pas encore regardés.
   La page (route 'nouveautes') a six entrées (consignes 201, 440 et 1118 ; les deux dernières, délais et arnaques, sont dans pourNeRienRater.js) : les nouveautés de l'application (data/nouveautes.js), les changements récents des règles (lus dans le module
   « Comprendre le cadre », jamais copiés), les chiffres clés qui bougent (lus dans « Comprendre les chiffres », jamais copiés) et les problèmes corrigés (data/problemesCorriges.js).
   Chaque entrée a sa couleur (bleu, jaune, turquoise, vert) et son nombre ; la pastille additionne les quatre. Logique pure : logique.js.
   Chantier : docs/CHANTIER_NOUVEAUTES_2026-10-26.md.
   ============================================================ */

function _nvEchap(t) {
  return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Nombre de changements « de la semaine » dans les règles : connu seulement une fois les fichiers du module « Comprendre le cadre » lus (null avant).
var _nvNbRegles = null;
// Idem pour les fiches « Chiffres » (lues dans « Comprendre les chiffres » par comprendreLesChiffresLireFiches).
var _nvNbChiffres = null;
// Territoire choisi par la personne dans les fiches « Chiffres » (pastilles Dordogne, Haute-Vienne, Nouvelle-Aquitaine, France) : le même pour toutes les fiches de la page, jamais enregistré. null = pas encore choisi.
var _nvTerritoire = null;
// Entrée affichée : 'choix' (page d'explication des quatre parties, rien de présélectionné : la personne choisit), 'appli', 'regles', 'chiffres' ou 'corriges'.
// Le bouton « Nouveautés » ramène toujours au choix ; la recherche de l'accueil ouvre directement une entrée.
var _nvEntree = 'choix';
// Vrai dès que la personne a cliqué sur l'une des six entrées : les boutons arrêtent alors de pulser (pour le reste de la visite).
var _nvPulseFini = false;

// Mémoire du « déjà vu » (consigne 418, décision de Denis 16/11/2026) : élément par élément, gardée dans l'appareil d'une visite à l'autre (logique.js, qui l'explique).
// Elle REMPLACE l'ancienne mémoire par rubrique entière, qui ne durait que la session (consigne 332 ter). Si le stockage de l'appareil est refusé, elle vaut jusqu'à l'actualisation.
var _nvMemoire = (function () { var t = null; try { t = localStorage.getItem(NV_CLE_STOCKAGE); } catch (e) { t = null; } return nvLireMemoire(t, new Date()); })();
function _nvSauverMemoire() { try { localStorage.setItem(NV_CLE_STOCKAGE, nvEcrireMemoire(_nvMemoire)); } catch (e) { /* pas grave : valable jusqu'à l'actualisation */ } }
// Les éléments pas encore vus au moment où la personne a OUVERT l'entrée pour la première fois (pendant cette session) : ce sont ceux du filtre « Ce que je n'ai pas encore vu » pendant toute la visite,
// même une fois marqués vus dans la mémoire. La marque « Nouveau » n'en dépend plus (consigne 741 : voir logique.js).
var _nvInstantane = {};
// Les éléments visibles d'une liste de données (date lisible, pas dans le futur), comme la page les affiche.
function _nvVisibles(liste) { var auj = new Date(); return (liste || []).filter(function (n) { var a = nvAgeJours(n && n.date, auj); return a !== null && a >= 0; }); }
function _nvListeEntree(cle) {
  if (cle === 'appli') { return _nvVisibles(typeof NOUVEAUTES !== 'undefined' ? NOUVEAUTES : []); }
  if (cle === 'corriges') { return _nvVisibles(typeof PROBLEMES_CORRIGES !== 'undefined' ? PROBLEMES_CORRIGES : []); }
  return null;
}
// La personne vient de voir l'entrée : tout ce qu'elle contient devient « vu ». `liste` = la liste COMPLÈTE de l'entrée.
function _nvMarquerEntree(cle, liste) {
  if (!liste) { return; }
  if (!_nvInstantane[cle]) { _nvInstantane[cle] = {}; }
  nvNonVus(_nvMemoire, cle, liste).forEach(function (e) { _nvInstantane[cle][nvCleElement(cle, e)] = true; });
  _nvMemoire = nvMarquerVus(_nvMemoire, cle, liste);
  if (cle === 'appli' || cle === 'corriges') { _nvMemoire = nvNettoyer(_nvMemoire, cle, liste); }   // « Droits et règles » : la liste peut être partielle (6 mois) ; « Chiffres » : une fiche peut disparaître quand son chiffre vieillit puis revenir : on n'y efface rien
  _nvSauverMemoire();
  if (cle === 'regles') { _nvNbRegles = 0; }
  if (cle === 'chiffres') { _nvNbChiffres = 0; }
  if (_NV_PNRR.indexOf(cle) !== -1) { _nvNbPnrr[cle] = 0; }
  nvMajPastille();
  var c = document.querySelector('[data-nv-compte="' + cle + '"]');
  if (c) { c.outerHTML = _nvCompteHtml(cle, 0); }
}

function _nvAujIso() { return typeof comprendreLeCadreAujourdhui === 'function' ? comprendreLeCadreAujourdhui() : nvIsoDe(new Date()); }
function _nvNbAppli() { return nvACompter(_nvMemoire, 'appli', _nvListeEntree('appli'), _nvAujIso()).length; }

// Pastille du bouton : les nombres additionnés de l'application, des règles, des chiffres, des délais et des arnaques (les problèmes corrigés n'en ont pas, consigne 741), cachée à zéro.
function nvMajPastille() {
  var p = document.getElementById('nvPastille'), b = document.getElementById('btnNouveautes');
  if (!p || !b) { return; }
  var n = nvTotalPastille(_nvNbAppli(), _nvNbRegles, _nvNbChiffres, _nvNbPnrr.delais, _nvNbPnrr.arnaques);
  p.textContent = n ? String(n) : '';
  p.hidden = !n;
  b.setAttribute('aria-label', n ? 'Nouveautés : ' + n + ' élément' + (n > 1 ? 's' : '') + ' récent' + (n > 1 ? 's' : '') : 'Nouveautés : voir ce qui a été ajouté');
}

// Lit une fois par session les changements et les fiches de « Droits et règles » (module « Comprendre le cadre », par sa façade) pour en connaître le nombre de « Nouveau » pas encore regardés ; met à jour la pastille et l'entrée.
function _nvLireNombreRegles() {
  if (typeof comprendreLeCadreLireElements !== 'function') { return; }
  comprendreLeCadreLireElements(function (liste) {
    _nvNbRegles = liste ? nvACompter(_nvMemoire, 'regles', liste, _nvAujIso()).length : null;
    nvMajPastille();
    var c = document.querySelector('[data-nv-compte="regles"]');
    if (c) { c.outerHTML = _nvCompteHtml('regles', _nvNbRegles); }
  });
}
// Lit une fois par session les fiches « Chiffres » (module « Comprendre les chiffres », par sa façade) pour en connaître le nombre non vu ; met à jour la pastille et l'entrée.
function _nvLireNombreChiffres() {
  if (typeof comprendreLesChiffresLireFiches !== 'function') { return; }
  comprendreLesChiffresLireFiches(function (liste) {
    _nvNbChiffres = liste ? nvACompter(_nvMemoire, 'chiffres', liste, _nvAujIso()).length : null;
    nvMajPastille();
    var c = document.querySelector('[data-nv-compte="chiffres"]');
    if (c) { c.outerHTML = _nvCompteHtml('chiffres', _nvNbChiffres); }
  });
}
// À chaque ARRIVÉE dans Nouveautés, SANS EXCEPTION, les panneaux de filtres sont repliés (consignes 424 et 431) : le retour depuis une fiche lue sur place les replie aussi.
// Les choix déjà faits restent appliqués (la ligne de résumé sous le filtre replié les rappelle) ; seul le panneau se referme, pour que l'attention aille au contenu.
function _nvReplierFiltres() { _nvFiltres.appli.plie = true; _nvFiltres.regles.plie = true; _nvFiltres.chiffres.plie = true; }
function nvOuvrirPage() {
  _nvReplierFiltres();
  _nvEntree = 'choix';
  if (typeof naviguerVers === 'function') { naviguerVers('nouveautes'); }
}

// Ouvre la page directement sur une entrée (recherche de l'accueil).
function nvOuvrirEntree(cle) {
  _nvReplierFiltres();
  _nvEntree = nvEntreeValide(cle);
  if (typeof naviguerVers === 'function') { naviguerVers('nouveautes'); }
}

// Toute sortie des Nouveautés vers une autre partie garde le chemin du retour, jusqu'à l'entrée qu'on lisait (consigne 978).
function _nvPoserRetour(route) {
  var entree = _nvEntree;
  if (typeof definirRetourModuleExterne === 'function') { definirRetourModuleExterne('Nouveautés', function () { nvOuvrirEntree(entree); }, 'nouveautes', route); }
}

function nvEssayer(route) {
  if (!route || typeof naviguerVers !== 'function') { return; }
  if (route !== 'cv' && route !== 'accueil') { _nvPoserRetour(route); }
  naviguerVers(route);
}

var _NV_ENTREES_AFFICHAGE = {
  appli: { icone: 'bi-stars', titre: 'Nouveautés de l’application', couleur: 'bleu' },
  regles: { icone: 'bi-journal-text', titre: 'Droits et règles : ce qui change', couleur: 'jaune' },
  chiffres: { icone: 'bi-bar-chart', titre: 'Chiffres : ce qui bouge', couleur: 'turquoise' },
  corriges: { icone: 'bi-check2-circle', titre: 'Problèmes corrigés', couleur: 'vert' },
  delais: { icone: 'bi-hourglass-split', titre: 'Délais à ne pas rater', couleur: 'delais' },
  arnaques: { icone: 'bi-shield-exclamation', titre: 'Alertes arnaques', couleur: 'arnaques' }
};

function _nvCompteHtml(cle, n) {
  var c = _NV_ENTREES_AFFICHAGE[cle].couleur;
  return '<span class="nv-compte nv-compte--' + c + '" data-nv-compte="' + cle + '"' + (n ? ' aria-label="' + n + ' récent' + (n > 1 ? 's' : '') + '"' : ' hidden') + '>' + (n ? n : '') + '</span>';
}

function _nvEntreesHtml() {
  var nb = { appli: _nvNbAppli(), regles: _nvNbRegles, chiffres: _nvNbChiffres, corriges: 0, delais: _nvNbPnrr.delais, arnaques: _nvNbPnrr.arnaques };
  var bouton = function (cle, classe) {
    var e = _NV_ENTREES_AFFICHAGE[cle];
    return '<button type="button" class="' + classe + ' nv-entree--' + e.couleur + '" role="tab" id="nvEntree-' + cle + '" aria-selected="' + (cle === _nvEntree) + '" data-nv-entree="' + cle + '">' +
      '<i class="bi ' + e.icone + '" aria-hidden="true"></i> <span class="nv-entree-lib">' + e.titre + '</span> ' + _nvCompteHtml(cle, nb[cle]) + '</button>';
  };
  // Quatre boutons en rangée, puis « Pour ne rien rater » : les délais et les arnaques (emplacement choisi par Denis, consigne 1117).
  return '<div class="nv-entrees' + (_nvEntree === 'choix' && !_nvPulseFini ? ' nv-pulse' : '') + '" role="tablist" aria-label="Que voulez-vous voir ?">' +
      NV_ENTREES.filter(function (cle) { return _NV_PNRR.indexOf(cle) === -1; }).map(function (cle) { return bouton(cle, 'nv-entree'); }).join('') + '</div>' +
    '<div class="nv-pnrr' + (_nvEntree === 'choix' && !_nvPulseFini ? ' nv-pulse' : '') + '"><p class="nv-pnrr-titre">Pour ne rien rater</p><div class="nv-pnrr-rang" role="tablist" aria-label="Pour ne rien rater">' +
      _NV_PNRR.map(function (cle) { return bouton(cle, 'nv-pnrr-btn'); }).join('') + '</div></div>';
}

// Page d'arrivée : à quoi correspond chacune des quatre parties, en deux phrases. Aucune n'est choisie d'avance (consigne 201).
var _NV_EXPLICATIONS = {
  appli: 'Ce qui a été ajouté ou amélioré dans l’application : une nouvelle partie, une nouvelle fonction, une amélioration importante. Les ajouts des 7 derniers jours sont réunis sous « Nouveau », avec un bouton pour les essayer. Vous pouvez filtrer, ou chercher un mot. Une partie vient d’idées de personnes qui utilisent l’application : nous les remercions, et la ligne le dit quand c’est le cas.',
  regles: 'Ce qui vient de changer dans les règles qui peuvent vous concerner : emploi, formation, aides, logement, santé. Chaque changement donne sa date et renvoie au texte officiel quand il existe. Vous pouvez filtrer par type, par date et par cadre, ou chercher un mot.',
  chiffres: 'Les chiffres clés du moment : les prix, les salaires et l’emploi, chez vous (Dordogne, Haute-Vienne), en Nouvelle-Aquitaine et en France. Chaque fiche donne ses chiffres avec leur source, et renvoie vers « Comprendre les chiffres » pour les comparer.',
  corriges: 'Les principaux problèmes trouvés, signalés par des personnes ou repérés par nous, et maintenant corrigés, publiés en toute transparence. Pour chacun : ce qui n’allait pas, et ce qui a été corrigé.',
  delais: 'Le temps qu’il vous reste pour agir sans perdre un droit : contester, demander, déclarer. Les dates à ne pas manquer sont en tête, puis les délais du plus court au plus long, triés selon votre situation.',
  arnaques: 'Les pièges du moment : faux messages, faux appels, fausses offres. Un exemple pour les reconnaître, les gestes à avoir, et quoi faire si c’est déjà arrivé.'
};
// Les explications de la page (d'où viennent les informations, comment lire une fiche, pourquoi tout est publié) ne sont plus écrites dans la page : chaque partie a son film, sous la ligne « Nouveautés » (consigne 723, 06/12/2026 ;
// textes validés par Denis dans docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md). La clé du film de chaque partie :
var _NV_FILM_ENTREE = { choix: 'nouveautes', appli: 'nouveautes-appli', regles: 'nouveautes-regles', chiffres: 'nouveautes-chiffres', corriges: 'nouveautes-corriges' };
function _nvFilmHtml(entree) {
  if (_NV_PNRR.indexOf(entree) !== -1) { return ''; }   // leurs films viendront après (consigne 1118)
  return typeof htmlVideoGeste === 'function' ? htmlVideoGeste(_NV_FILM_ENTREE[entree] || _NV_FILM_ENTREE.choix) : '';
}
// Le grand titre de la page prend le nom de la partie choisie (avec son icône) ; un petit rappel « Nouveautés » reste au-dessus pour dire où l'on est (décision de Denis, 06/12/2026).
function _nvMajTitreEntree() {
  var t = document.getElementById('nvTitrePage'), r = document.getElementById('nvRappel');
  if (!t) { return; }
  var e = _NV_ENTREES_AFFICHAGE[_nvEntree];
  if (!e) { t.innerHTML = '<i class="bi bi-megaphone" aria-hidden="true"></i> Nouveautés'; if (r) { r.hidden = true; } return; }
  t.innerHTML = '<i class="bi ' + e.icone + '" aria-hidden="true"></i> ' + e.titre;
  if (r) { r.hidden = false; }
}

function _nvPanneauChoix() {
  return '<h2 class="nv-choix-titre">Que voulez-vous regarder ?</h2>' +
    '<p class="nv-intro">Cette page a six parties. Choisissez celle qui vous intéresse avec l’un des boutons ci-dessus, ou en cliquant sur sa présentation ci-dessous. <strong>Les quatre premières ont leur film</strong>, juste sous la ligne « Nouveautés ».</p>' +
    NV_ENTREES.map(function (cle) {
      var e = _NV_ENTREES_AFFICHAGE[cle];
      // Chaque présentation est un bouton : un clic ouvre la partie, exactement comme le bouton du haut (décision de Denis du 29/11/2026).
      return '<button type="button" class="nv-explic nv-entree--' + e.couleur + '" data-nv-explic="' + cle + '"><span class="nv-explic-titre"><i class="bi ' + e.icone + '" aria-hidden="true"></i> ' + e.titre + '<span class="nv-explic-ouvrir">Ouvrir <i class="bi bi-chevron-right" aria-hidden="true"></i></span></span><span class="nv-explic-texte">' + _NV_EXPLICATIONS[cle] + '</span></button>';
    }).join('') +
    '<div class="nv-neuf" id="nvNeuf"><p class="mb-2">Vous voulez retrouver les nombres du porte-voix comme à votre première visite ?</p>' +
    '<button type="button" class="nv-btn-ovale" id="nvRemettreNeuf"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Tout remettre à neuf</button></div>';
}

// Entrée 1 : la liste des ajouts de l'application, avec sa barre de filtres (consigne 418, lot 2 ; maquette docs/MAQUETTE_NOUVEAUTES_FILTRES_ET_DEJA_VU_2026-11-16.html).
// Les filtres ne durent que pendant la visite (jamais mémorisés) ; la barre démarre repliée sur téléphone. Un élément « déjà vu » est masqué par défaut mais se retrouve avec « Tout l'historique ».
var _NV_AUTRE_CARTE = 'Ailleurs dans l’application';
var _NV_LIB_PERIODE = { '7': '7 derniers jours', '30': '30 derniers jours', '90': '3 derniers mois', 'tout': 'Toute la période' };
// Quantités propres à cette partie (consigne 743) : 3 fiches dans la zone « Nouveau », 5 dans ce qui n'est plus nouveau, puis 10 de plus à chaque clic, ou tout d'un coup.
var _NV_APPLI_NEUFS = 3, _NV_APPLI_PREMIERS = 5, _NV_APPLI_PAS = 20;
function _nvFiltresAppliNeufs(plie) { return { montrer: 'tout', periode: 'tout', carte: '*', q: '', onglet: 'tout', limite: _NV_APPLI_PREMIERS, plie: plie }; }
var _nvFiltres = { appli: _nvFiltresAppliNeufs(true) };   // repliés à l'arrivée, sur tous les écrans : seule la personne les déplie (consigne 424)

function _nvCarteDe(n) { return n.carte || _NV_AUTRE_CARTE; }
// ---- Présentation commune aux trois parties à onglets (consigne 741, 08/12/2026 ; maquette docs/MAQUETTE_NOUVEAUTES_CLAIRE_2026-12-08.html) ----
// Une seule couleur, celle que la personne a choisie pour le site : le thème se lit à son icône. Noms courts pour les thèmes les plus longs.
var _NV_NOMS_COURTS = { accompagnement: 'Accompagnement et insertion', former: 'Se former', seniors: 'Après 50 ans et retraite', region: 'Près de chez vous', budget: 'Budget et droits', justice: 'Sortie de détention', employeurs: 'Employeurs' };
var _NV_ICONES_CHIFFRES = { prix: 'bi-cart3', salaires: 'bi-cash-stack', emploi: 'bi-briefcase', revenus: 'bi-wallet2', logement: 'bi-house', sante: 'bi-heart-pulse', territoire: 'bi-geo-alt' };
var _NV_PHRASES = {
  regles: { tout: 'Les nouveautés d’abord, puis ce qui va changer, puis ce qui est en discussion, et le reste mois par mois.', nouveau: 'Ajouté, mis à jour ou entré en application depuis moins de 7 jours. Ensuite, chaque carte se lit à sa place : « À venir », « Abandonné » ou « Tout ».', avenir: 'Déjà décidé, pas encore appliqué. Le plus proche en premier, puis ce qui n’a pas encore de date. Le jour où la mesure s’applique, elle passe 7 jours dans « Nouveau ».', discussion: 'Pas encore décidé. Une mesure votée passe dans « À venir », ou dans « Nouveau » si elle s’applique déjà. Une mesure abandonnée passe dans « Abandonné ».', abandon: 'Ce qui s’est arrêté ou a été abandonné. La carte y arrive aussitôt et se montre aussi 7 jours dans « Nouveau ». Gardé pour mémoire, avec ce qui existe aujourd’hui quand il y a un remplacement.' },
  chiffres: { tout: 'Les nouveaux chiffres d’abord, puis ce qui est annoncé, puis le reste mois par mois.', nouveau: 'Ajouté ou mis à jour ici depuis moins de 7 jours.', avenir: 'Les prochains chiffres déjà annoncés.' },
  appli: { tout: 'Les nouveautés d’abord, puis le reste mois par mois.', nouveau: 'Ajouté à l’application depuis moins de 7 jours.' },
  delais: { tout: 'Les dates à venir en tête, puis les délais du plus court au plus long.', nouveau: 'Ajouté ou changé ici depuis moins de 7 jours.' },
  arnaques: { tout: 'Les pièges à connaître, avec un exemple et ce qu’il faut faire.', nouveau: 'Ajouté ici depuis moins de 7 jours.' }
};
// Trois cartes ouvertes par rubrique dans « Tout » (nouveau, à venir, en discussion, puis ce qui est en vigueur) ; le reste attend derrière un bouton (Denis, 16/12/2026).
var _NV_ZONE_PREMIERS = { nouveau: 3, avenir: 3, discussion: 3 };
// La même règle dans toutes les listes (consigne 979) : « Voir les 20 suivants », « Tout voir », puis « Tout replier ». Une rubrique ouverte par son onglet montre ses 20 premières.
var _NV_PAS_LISTE = 20;
// L'habillage d'une carte : le thème (avec sa petite icône, montrée sur téléphone), la grande icône à côté de « Lire », et le repère « Nouveau » dans l'onglet « À venir ».
function _nvHabillage(nom, icone, marquer) {
  return {
    theme: '<i class="bi ' + _nvEchap(icone) + ' nv-mini" aria-hidden="true"></i>' + _nvEchap(nom),
    icone: '<span class="nv-icone"><i class="bi ' + _nvEchap(icone) + '" aria-hidden="true"></i></span>',
    devant: marquer ? '<span class="comprendre-le-cadre-chg-nouveau" data-pastille="nouveau" data-valeur="1"><i class="bi bi-stars" aria-hidden="true"></i> Nouveau</span>' : ''
  };
}
// « Que voulez-vous voir ? » avec « Signaler », les onglets et la phrase de l'onglet choisi. nbAvenir = null : pas d'onglet « À venir ».
function _nvTeteHtml(ent, onglet, nbNeufs, nbAvenir, signaler, nbDiscussion, nbAbandon, nbTout) {
  // « Tout » porte lui aussi son nombre : toutes les fiches de la partie, comme les autres onglets (Denis, 16/12/2026).
  var onglets = [['tout', 'bi-list-ul', 'Tout', nbTout === undefined ? null : nbTout], ['nouveau', 'bi-stars', 'Nouveau', nbNeufs]];
  if (nbAvenir !== null) { onglets.push(['avenir', 'bi-hourglass-split', 'À venir', nbAvenir]); }
  if (nbDiscussion !== undefined) { onglets.push(['discussion', 'bi-chat-dots', 'En discussion', nbDiscussion]); }   // « Droits et règles » seulement
  if (nbAbandon !== undefined) { onglets.push(['abandon', 'bi-x-circle', 'Abandonné', nbAbandon]); }
  return '<div class="nv-question"><h2>Que voulez-vous voir ?</h2>' + signaler + '</div>' +
    '<div class="nv-onglets" role="group" aria-label="Choisir ce que vous voulez voir">' + onglets.map(function (o) {
      return '<button type="button" class="nv-onglet" data-nv-onglet="' + o[0] + '" aria-pressed="' + (o[0] === onglet) + '"><i class="bi ' + o[1] + '" aria-hidden="true"></i>' + o[2] + (o[3] === null ? '' : '<span class="nv-onglet-n">' + o[3] + '</span>') + '</button>';
    }).join('') + '</div>' +
    '<p class="nv-phrase">' + _NV_PHRASES[ent][onglet] + '</p>';
}
var _NV_ZONE_TITRES = { nouveau: ['bi-stars', 'Nouveau'], avenir: ['bi-hourglass-split', 'À venir'], discussion: ['bi-chat-dots', 'En discussion'] };
// Où suivre les sujets en discussion (data/sitesSuivi.js) : sous les mesures, rangé derrière un bouton.
function _nvSitesSuivi() {
  if (typeof SITES_DE_SUIVI === 'undefined') { return ''; }
  return '<details class="cc-legende nv-sites"><summary><i class="bi bi-globe2" aria-hidden="true"></i> Où suivre ces sujets<i class="bi bi-chevron-down cc-legende-fleche" aria-hidden="true"></i></summary><div class="nv-sites-boite">' +
    SITES_DE_SUIVI.map(function (g) {
      return '<p class="cc-legende-titre">' + _nvEchap(g.groupe) + '</p>' + (g.aide ? '<p class="nv-sites-aide">' + _nvEchap(g.aide) + '</p>' : '') + '<ul>' + g.sites.map(function (s) {
        return '<li><a class="nv-chf-srcb" href="' + _nvEchap(s.url) + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> ' + _nvEchap(s.nom) + '</a><span>' + _nvEchap(s.quoi) + '</span></li>';
      }).join('') + '</ul>';
    }).join('') + '</div></details>';
}
// Une liste coupée : les `premiers` éléments, puis les autres gardés cachés et dépliés de 20 en 20. Jamais un bouton pour une seule carte.
function _nvListeCoupee(cle, items, rendre, premiers, feminin, deplie) {
  var total = items.length, courte = total <= premiers + 1, montrees = (deplie || courte) ? total : premiers;
  return items.map(function (it, i) {
    var carte = rendre(it);
    return (courte || i < premiers) ? carte : '<div data-nv-autre' + (i < montrees ? '' : ' hidden') + '>' + carte + '</div>';
  }).join('') + (courte ? '' : '<div data-nv-zsuite data-premiers="' + premiers + '" data-total="' + total + '" data-fem="' + (feminin ? 1 : 0) + '">' + _nvSuiteListe(cle, premiers, total, montrees, feminin) + '</div>');
}
function _nvSuiteListe(cle, premiers, total, montrees, feminin) {
  return _nvSuiteHtml('nvPlus-' + cle, 'nvTout-' + cle, _NV_PAS_LISTE, total - montrees, total, feminin, montrees >= total, montrees > premiers);
}
// Une zone (verte : nouveau ; jaune : à venir ; rose : en discussion).
function _nvZoneHtml(type, items, rendre, premiers, quoi, deplie) {
  if (!items.length) { return ''; }
  return '<section class="nv-zone nv-zone--' + type + '" data-nv-liste="' + type + '"><h2 class="nv-zone-titre">' + '<i class="bi ' + _NV_ZONE_TITRES[type][0] + '" aria-hidden="true"></i> ' + _NV_ZONE_TITRES[type][1] + '</h2>' +
    _nvListeCoupee(type, items, rendre, premiers, quoi === 'nouveautés', deplie) + '</section>';
}
// Les boutons au bas d'une liste coupée : « Voir les N suivants », « Tout voir », « Tout replier ». Au féminin pour les nouveautés de l'application.
function _nvSuiteHtml(idPlus, idTout, pas, restant, total, feminin, ouvert, entame) {
  var replier = function (id) { return '<button type="button" class="nv-btn-ovale" id="' + id + '" data-nv-replier="1"><i class="bi bi-chevron-up" aria-hidden="true"></i> Tout replier</button>'; };
  // Plus rien à déplier, quel que soit le chemin suivi : « Tout voir » change de rôle et devient « Tout replier ».
  if (ouvert) { return '<div class="text-center my-3 nv-plus-rang">' + replier(idTout) + '</div>'; }
  var n = Math.min(pas, restant), e = feminin ? 'e' : '';
  var plus = n > 1 ? 'Voir les ' + n + ' suivant' + e + 's' : 'Voir ' + (feminin ? 'la suivante' : 'le suivant');
  // Plus rien à lire mois par mois mais des zones encore repliées : pas de « suivants », seulement « Tout voir » (consigne 962).
  return '<div class="text-center my-3 nv-plus-rang">' + (restant > 0 ? '<button type="button" class="nv-btn-ovale" id="' + idPlus + '"><i class="bi bi-plus-circle" aria-hidden="true"></i> ' + plus + '<span class="nom-large"> (' + restant + ' restant' + e + (restant > 1 ? 's' : '') + ')</span></button>' : '') +
    '<button type="button" class="nv-btn-ovale" id="' + idTout + '"><i class="bi bi-list-ul" aria-hidden="true"></i> Tout voir<span class="nom-large"> (' + total + ' au total)</span></button>' +
    (entame ? replier(idTout + 'Replier') : '') + '</div>';
}
// Les boutons du bas de la partie tiennent compte de la liste « mois par mois » ET des zones : ils sont refaits dès qu'une zone change.
// L'état du bas est gardé sur la liste elle-même : « Problèmes corrigés », qui n'en a pas, n'est jamais touché.
function _nvBasHtml(b, cachees, sorties) {
  if (!(b.reste > b.premiers || cachees + sorties > 0)) { return ''; }
  var restant = Math.max(0, b.reste - b.limite);
  return _nvSuiteHtml(b.idPlus, b.idTout, b.pas, restant, b.total, b.feminin, restant === 0 && cachees === 0, b.limite > b.premiers || sorties > 0);
}
function _nvBasRendu(etat, html) {
  return '<div data-nv-bas="' + _nvEchap(JSON.stringify(etat)) + '">' + _nvBasHtml(etat, (html.match(/data-nv-autre hidden>/g) || []).length, (html.match(/data-nv-autre>/g) || []).length) + '</div>';
}
function _nvMajBas(zone) {
  var bas = zone.querySelector('[data-nv-bas]'), etat = bas && bas.getAttribute('data-nv-bas');
  if (etat) { bas.innerHTML = _nvBasHtml(JSON.parse(etat), zone.querySelectorAll('[data-nv-autre][hidden]').length, zone.querySelectorAll('[data-nv-autre]:not([hidden])').length); }
}
// Combien d'éléments une liste coupée montre ; puis en montrer `montrees`.
function _nvMontrees(section) {
  var s = section.querySelector('[data-nv-zsuite]');
  return s ? Number(s.getAttribute('data-premiers')) + section.querySelectorAll('[data-nv-autre]:not([hidden])').length : 0;
}
function _nvMontrer(section, montrees) {
  var s = section.querySelector('[data-nv-zsuite]');
  if (!s) { return; }
  var premiers = Number(s.getAttribute('data-premiers')), total = Number(s.getAttribute('data-total'));
  var n = Math.max(premiers, Math.min(total, montrees));
  section.querySelectorAll('[data-nv-autre]').forEach(function (el, i) { el.hidden = premiers + i >= n; });
  s.innerHTML = _nvSuiteListe(section.getAttribute('data-nv-liste'), premiers, total, n, s.getAttribute('data-fem') === '1');
}
function _nvBrancherListes(zone) {
  zone.querySelectorAll('[data-nv-liste]').forEach(function (section) {
    section.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-nv-zsuite] button') : null;
      if (!b) { return; }
      var avant = _nvMontrees(section), total = Number(section.querySelector('[data-nv-zsuite]').getAttribute('data-total'));
      var replie = b.hasAttribute('data-nv-replier');
      _nvMontrer(section, replie ? 0 : (b.id.indexOf('nvPlus-') === 0 ? avant + _NV_PAS_LISTE : total));
      _nvMajBas(zone);
      if (replie) {
        if (section.getBoundingClientRect().top < 0) { section.scrollIntoView({ block: 'start' }); }
        var premierBouton = section.querySelector('[data-nv-zsuite] button');
        if (premierBouton) { premierBouton.focus({ preventScroll: true }); }
        return;
      }
      var s = section.querySelector('[data-nv-zsuite]'), ouvert = section.querySelectorAll('[data-nv-autre]')[avant - Number(s.getAttribute('data-premiers'))];
      var titre = ouvert && ouvert.querySelector('summary');
      if (titre) { titre.focus({ preventScroll: true }); }
    });
  });
}
function _nvBrancherSuite(zone, idPlus, idTout, surPlus, surTout, surReplier) {
  var bas = zone.querySelector('[data-nv-bas]');
  if (!bas) { return; }
  bas.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) { return; }
    var y = window.pageYOffset;
    if (b.hasAttribute('data-nv-replier')) {
      surReplier();
      var tete = zone.querySelector('.nv-onglets') || zone;
      if (tete.scrollIntoView) { tete.scrollIntoView({ block: 'start' }); }
      return;
    }
    if (b.id === idPlus) {
      // Les zones que la personne avait dépliées le restent : elle garde sa place.
      var gardees = {};
      zone.querySelectorAll('[data-nv-liste]').forEach(function (s) { gardees[s.getAttribute('data-nv-liste')] = _nvMontrees(s); });
      surPlus();
      zone.querySelectorAll('[data-nv-liste]').forEach(function (s) { var n = gardees[s.getAttribute('data-nv-liste')]; if (n) { _nvMontrer(s, n); } });
      _nvMajBas(zone);
    } else if (b.id === idTout) {
      surTout();
    }
    window.scrollTo(0, y);
  });
}
// La liste selon l'onglet. rendre(element, marquer) dessine une carte ; `limite` borne la partie « mois par mois » ; `filtre` = une recherche ou un filtre est en cours. Renvoie { html, reste } (reste = ce qui se lit mois par mois).
function _nvListeOnglet(ent, onglet, liste, aujIso, rendre, limite, filtre, deplie) {
  // Onglet vide : avec un filtre, on ne dit jamais « rien de nouveau » (ce serait faux), on propose de le retirer.
  var rien = function (sansFiltre, avecFiltre) {
    return filtre ? '<div class="nv-rien"><p class="mb-2">' + avecFiltre + '</p><button type="button" class="nv-btn-ovale" data-nv-reinit="1"><i class="bi bi-x-circle" aria-hidden="true"></i> Tout afficher</button></div>' : '<p class="nv-rien">' + sansFiltre + '</p>';
  };
  var r = nvRepartir(ent, liste, aujIso);
  var simple = function (e) { return rendre(e, false); };
  var avecRepere = function (e) { return rendre(e, nvEstRecent(ent, e, aujIso)); };
  if (onglet === 'nouveau') { return { html: _nvZoneHtml('nouveau', r.neufs, simple, _NV_PAS_LISTE, ent === 'appli' ? 'nouveautés' : undefined) || rien('Rien de nouveau ces 7 derniers jours.', 'Rien de nouveau ne correspond à votre recherche ou à vos filtres.'), reste: [] }; }
  var nouveauxDabord = function (l) { return nvNouveauxDabord(ent, l, aujIso); };   // la marque « Nouveau » se lit toujours en tête de liste
  if (onglet === 'avenir') { return { html: _nvZoneHtml('avenir', nouveauxDabord(r.avenir), avecRepere, _NV_PAS_LISTE) || rien('Rien d’annoncé pour l’instant.', 'Rien d’annoncé ne correspond à votre recherche ou à vos filtres.'), reste: [] }; }
  if (onglet === 'discussion') { return { html: (_nvZoneHtml('discussion', nouveauxDabord(r.discussion), avecRepere, _NV_PAS_LISTE) || rien('Aucune mesure suivie pour l’instant.', 'Aucune mesure en discussion ne correspond à votre recherche ou à vos filtres.')) + _nvSitesSuivi(), reste: [] }; }
  // « Abandonné » (consigne 876) : tout ce qui s'est arrêté, rangé par mois, du plus récent au plus ancien.
  if (onglet === 'abandon') {
    var cleA = '';
    var abandons = liste.filter(function (e) { return e.statut === 'abandonne'; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    // Le titre du mois voyage avec sa première carte : il se déplie et se replie avec elle.
    var moisA = !abandons.length ? '' : '<section data-nv-liste="abandon">' + _nvListeCoupee('abandon', abandons, function (e) {
      var titre = e.date.slice(0, 7) !== cleA ? '<h2 class="nv-mois">' + _nvEchap(nvMoisFr(e.date)) + '</h2>' : '';
      cleA = e.date.slice(0, 7);
      return titre + rendre(e, false);
    }, _NV_PAS_LISTE, false, false) + '</section>';
    // Les mesures arrêtées sont surtout anciennes : tant que les mois anciens se lisent, « rien » serait faux.
    return { html: moisA || rien(ent === 'regles' && !_nvRegles.complet ? 'Lecture des mois plus anciens en cours…' : 'Rien d’abandonné pour l’instant.', 'Aucune mesure abandonnée ne correspond à votre recherche ou à vos filtres.'), reste: [] };
  }
  var cle = '', mois = '';
  r.reste.slice(0, limite).forEach(function (e) {
    if (e.date.slice(0, 7) !== cle) { cle = e.date.slice(0, 7); mois += '<h2 class="nv-mois">' + _nvEchap(nvMoisFr(e.date)) + '</h2>'; }
    mois += rendre(e, false);
  });
  var zoneNeufs = ent === 'appli' ? _nvZoneHtml('nouveau', r.neufs, simple, _NV_APPLI_NEUFS, 'nouveautés', deplie) : _nvZoneHtml('nouveau', r.neufs, simple, _NV_ZONE_PREMIERS.nouveau, undefined, deplie);
  return { html: zoneNeufs + _nvZoneHtml('avenir', r.attente, simple, _NV_ZONE_PREMIERS.avenir, undefined, deplie) + _nvZoneHtml('discussion', nouveauxDabord(r.discussion), avecRepere, _NV_ZONE_PREMIERS.discussion, undefined, deplie) + mois, reste: r.reste,
    // Total RÉEL de l'onglet « Tout » (consigne 962) : les trois zones (nouveau, à venir, en discussion) PLUS la liste mois par mois. Un élément « nouveau et à venir » n'est compté qu'une fois.
    total: r.neufs.length + r.attente.length + r.discussion.length + r.reste.length };
}
// Les onglets et les boutons de dépliage des zones. f = les filtres de la partie ; redessiner() = redessine la partie sans bouger l'écran.
function _nvBrancherOnglets(zone, f, redessiner, depart) {
  zone.querySelectorAll('[data-nv-onglet]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-nv-onglet');
      if (v === f.onglet) { return; }
      f.onglet = v; f.limite = depart || _NV_REGLES_PREMIERS; redessiner();
      var n = document.querySelector('[data-nv-onglet="' + v + '"]');
      if (n) { n.focus({ preventScroll: true }); }
    });
  });
  _nvBrancherListes(zone);
}

// Pas encore vu avant cette visite (instantané pris à l'ouverture de l'entrée).
function _nvEstNeuf(n) { return !!(_nvInstantane.appli && _nvInstantane.appli[nvCleElement('appli', n)]); }
function _nvPeriodeOk(n, periode, auj) { if (periode === 'tout') { return true; } var a = nvAgeJours(n.date, auj); return a !== null && a < Number(periode); }

function _nvBoutonFiltre(groupe, valeur, texte, actif, nombre) {
  return '<button type="button" class="nv-f-btn" aria-pressed="' + actif + '" data-nv-g="' + groupe + '" data-nv-v="' + _nvEchap(valeur) + '"' + (nombre === 0 && !actif ? ' disabled' : '') + '>' +
    _nvEchap(texte) + (nombre !== undefined && nombre !== null ? '<span class="nv-f-n">' + nombre + '</span>' : '') + '</button>';
}

// Le champ de recherche, le même dans les trois parties qui en ont un. Sur téléphone, l'exemple est raccourci pour rester lisible.
function _nvChampRecherche(q, exemple, aria) {
  var court = window.matchMedia && window.matchMedia('(max-width: 600px)').matches;
  return '<span class="nv-f-recherche"><i class="bi bi-search" aria-hidden="true"></i><input type="search" id="nvQ" value="' + _nvEchap(q) + '" placeholder="' + _nvEchap(court ? 'Chercher' : exemple) + '" aria-label="' + _nvEchap(aria) + '" autocomplete="off">' +
    (q ? '<button type="button" class="nv-f-effacer" id="nvQEffacer" aria-label="Effacer la recherche"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' : '') + '</span>';
}
// f = les filtres de la partie ; `depart` = le nombre de fiches montrées au départ ; redessiner() garde le curseur dans le champ.
function _nvBrancherRecherche(zone, f, depart, redessiner) {
  var q = zone.querySelector('#nvQ'), ef = zone.querySelector('#nvQEffacer');
  if (q) { q.addEventListener('input', function () { f.q = q.value; f.limite = depart; redessiner(); }); }
  if (ef) { ef.addEventListener('click', function () { f.q = ''; f.limite = depart; redessiner(); }); }
}

// Une ligne qui dit ce que le filtre applique : visible quand la barre est repliée.
function _nvResumeFiltres(f) {
  return [f.montrer === 'nonvus' ? 'Pas encore vu' : 'Tout l’historique', _NV_LIB_PERIODE[f.periode] || _NV_LIB_PERIODE.tout, f.carte === '*' ? 'Toutes les cartes' : f.carte].concat(f.q ? ['« ' + f.q + ' »'] : []).join(' · ');
}

// Une nouveauté de l'application, en fiche dépliable comme « Droits et règles » et « Chiffres » (consigne 723, validée le 06/12/2026) : fermée = pastilles (date, carte de l'accueil) + titre + icône + « Lire » ;
// ouverte = le texte, puis le bouton « Essayer » (7 jours) qui mène au module (`route`) ou à la fonction elle-même (`bouton` = l'identifiant d'un bouton du haut : roue, ampoule...), sinon où la retrouver.
function _nvFicheAppli(n, recent) {
  var hab = _nvHabillage(n.carte || 'Application', n.icone || 'bi-stars', false);
  var pastilles = '<span class="comprendre-le-cadre-pastille">' + _nvEchap(nvDateFr(n.date)) + '</span>' +
    '<span class="comprendre-le-cadre-pastille nv-theme">' + hab.theme + '</span>' +
    (nvLibelleIdee(n) ? '<span class="nv-origine">' + _nvEchap(nvLibelleIdee(n)) + '</span>' : '');
  var icone = n.icone ? '<i class="bi ' + _nvEchap(n.icone) + '" aria-hidden="true"></i> ' : '';
  var pied = '';
  if (recent && n.bouton) { pied = '<button type="button" class="btn btn-sm btn-outline-primary" data-nv-bouton="' + _nvEchap(n.bouton) + '">' + icone + 'Essayer : ' + _nvEchap(n.module || 'ouvrir') + '</button>'; }
  else if (recent && n.route) { pied = '<button type="button" class="btn btn-sm btn-outline-primary" data-nv-route="' + _nvEchap(n.route) + '">' + icone + 'Essayer : ' + _nvEchap(n.module || 'ouvrir') + '</button>'; }
  else if (n.carte) { pied = '<p class="nv-ou mb-0"><i class="bi bi-signpost-2" aria-hidden="true"></i> Vous trouverez cette partie dans la carte « ' + _nvEchap(n.carte) + ' » de l’accueil.</p>'; }
  else if (n.lieu) { pied = '<p class="nv-ou mb-0"><i class="bi bi-signpost-2" aria-hidden="true"></i> Vous le trouverez ' + _nvEchap(n.lieu) + '.</p>'; }
  return '<details class="comprendre-le-cadre-chg comprendre-le-cadre-chg--fiche nv-carte nv-fiche-appli"><summary class="comprendre-le-cadre-chg-resume"><span class="comprendre-le-cadre-chg-pastilles">' + pastilles + '</span>' +
    '<span class="comprendre-le-cadre-chg-titre">' + _nvEchap(n.titre) + '</span><span class="nv-droite">' + hab.icone + comprendreLeCadreRepereOuvrir() + '</span></summary>' +
    '<div class="comprendre-le-cadre-chg-corps"><p class="mb-2">' + _nvEchap(n.texte) + '</p>' + pied + '</div></details>';
}

function _nvPanneauAppli() {
  var auj = new Date(), f = _nvFiltres.appli, toutes = _nvListeEntree('appli');
  var base = toutes.filter(function (n) { return (f.montrer === 'tout' || _nvEstNeuf(n)) && _nvPeriodeOk(n, f.periode, auj) && nvAppliTexteOk(n, f.q); });
  var cartes = {};
  base.forEach(function (n) { var k = _nvCarteDe(n); cartes[k] = (cartes[k] || 0) + 1; });
  var liste = base.filter(function (n) { return f.carte === '*' || _nvCarteDe(n) === f.carte; });
  var nbNeufs = toutes.filter(_nvEstNeuf).length;
  var parDefaut = f.montrer === 'tout' && f.periode === 'tout' && f.carte === '*' && !f.q;
  var tousVus = f.montrer === 'nonvus' && f.periode === 'tout' && f.carte === '*' && !f.q;
  var corpsFiltres =
    '<div class="nv-f-rang"><span class="nv-f-lib">Afficher</span>' + _nvBoutonFiltre('montrer', 'tout', 'Tout l’historique', f.montrer === 'tout', toutes.length) + _nvBoutonFiltre('montrer', 'nonvus', 'Ce que je n’ai pas encore vu', f.montrer === 'nonvus', nbNeufs) + '</div>' +
    '<div class="nv-f-rang"><span class="nv-f-lib">Période</span>' + ['30', '90', 'tout'].map(function (p) { return _nvBoutonFiltre('periode', p, _NV_LIB_PERIODE[p], f.periode === p); }).join('') + '</div>' +
    '<div class="nv-f-rang"><span class="nv-f-lib">Où le trouver</span>' + _nvBoutonFiltre('carte', '*', 'Toutes les cartes', f.carte === '*', base.length) +
      Object.keys(cartes).sort(function (a, b) { return cartes[b] - cartes[a]; }).concat(f.carte !== '*' && !cartes[f.carte] ? [f.carte] : []).map(function (k) { return _nvBoutonFiltre('carte', k, k, f.carte === k, cartes[k] || 0); }).join('') + '</div>';
  var barre = '<div class="nv-filtres' + (f.plie ? ' nv-plie' : '') + '" role="group" aria-label="Filtrer les nouveautés">' +
    '<div class="nv-f-tete"><div class="nv-filtres-titre"><i class="bi bi-funnel" aria-hidden="true"></i> Filtrer les nouveautés</div>' +
      '<button type="button" class="nv-f-plier" id="nvPlier" aria-expanded="' + !f.plie + '" aria-controls="nvFCorps"><i class="bi ' + (f.plie ? 'bi-funnel-fill' : 'bi-chevron-up') + '" aria-hidden="true"></i> ' + (f.plie ? 'Filtres' : 'Replier') + '</button></div>' +
    (f.plie && !parDefaut ? '<p class="nv-f-resume">' + _nvEchap(_nvResumeFiltres(f)) + '</p>' : '') +
    '<div class="nv-f-corps" id="nvFCorps"' + (f.plie ? ' hidden' : '') + '>' + corpsFiltres + '</div>' +
    '<div class="nv-f-resultat nv-f-resultat--3"><span aria-live="polite"><strong>' + liste.length + '</strong> nouveauté' + (liste.length > 1 ? 's' : '') + ' trouvée' + (liste.length > 1 ? 's' : '') + ' sur ' + toutes.length + '</span>' +
    _nvChampRecherche(f.q, 'Chercher un mot (CV, lettre, vidéo…)', 'Chercher dans les nouveautés de l’application') +
    '<button type="button" class="nv-f-reinit" id="nvReinit"' + (parDefaut ? ' hidden' : '') + '><i class="bi bi-x-circle" aria-hidden="true"></i> Tout réinitialiser</button></div></div>';
  var aujIso = _nvAujIso(), onglet = f.onglet === 'nouveau' ? 'nouveau' : 'tout';
  var triee = [].concat.apply([], nvGrouperParMois(liste, auj).map(function (g) { return g.items; }));   // du plus récent au plus ancien
  var vue = _nvListeOnglet('appli', onglet, triee, aujIso, function (n) { return _nvFicheAppli(n, nvEstNouveau(n, auj)); }, f.limite, !parDefaut, f.limite >= 1000000), corps = vue.html;   // moins de 7 jours : le bouton « Essayer » est proposé
  if (onglet === 'tout') { corps += _nvBasRendu({ idPlus: 'nvPlusAppli', idTout: 'nvToutVoirAppli', pas: _NV_APPLI_PAS, premiers: _NV_APPLI_PREMIERS, reste: vue.reste.length, limite: f.limite, total: vue.total, feminin: true }, vue.html); }
  if (!liste.length) {
    corps = '<div class="nv-vide"><p class="mb-2"><i class="bi bi-' + (f.q ? 'search' : (tousVus ? 'check-circle' : 'funnel')) + '" aria-hidden="true"></i> <strong>' +
      (f.q ? 'Rien trouvé pour « ' + _nvEchap(f.q) + ' » avec ces filtres.' : (tousVus ? 'Vous avez tout vu : rien de nouveau depuis votre dernière visite.' : 'Aucune nouveauté ne correspond à ce filtre.')) + '</strong></p>' +
      '<button type="button" class="nv-btn-ovale" data-nv-reinit="1"><i class="bi bi-x-circle" aria-hidden="true"></i> Tout afficher</button></div>';
  }
  return _nvTeteHtml('appli', onglet, nvRepartir('appli', triee, aujIso).neufs.length, null, _nvSignaler('Nouveautés de l’application (nouveautes)', '', true), undefined, undefined, triee.length) + barre + corps;
}

// « Tout remettre à neuf » : la mémoire du vu repart de zéro (le porte-voix recompte comme à la première visite), les filtres aussi. Aucune fenêtre : la phrase se change sur place.
function _nvRemettreANeuf() {
  _nvMemoire = nvMemoireNeuve(new Date());
  _nvInstantane = {};
  _nvSauverMemoire();
  _nvFiltres.appli = _nvFiltresAppliNeufs(_nvFiltres.appli.plie);
  _nvFiltres.regles = _nvFiltresReglesNeufs(_nvFiltres.regles.plie);
  _nvFiltres.chiffres = _nvFiltresReglesNeufs(_nvFiltres.chiffres.plie);
  _nvNbRegles = null;
  _nvNbChiffres = null;
  _nvNbPnrr = { delais: null, arnaques: null };
  nvMajPastille();
  var c = document.querySelector('[data-nv-compte="appli"]');
  if (c) { c.outerHTML = _nvCompteHtml('appli', _nvNbAppli()); }
  _nvLireNombreRegles();   // le nombre des règles et la pastille se mettent à jour dès que la lecture est faite
  _nvLireNombreChiffres();
  _nvLireNombrePnrr();
  var z = document.getElementById('nvNeuf');
  if (z) { z.innerHTML = '<p class="mb-0" role="status"><i class="bi bi-check-circle" aria-hidden="true"></i> <strong>C’est fait.</strong> Le porte-voix compte de nouveau ce qui date de moins de 7 jours.</p>'; }
}

// Redessine seulement la liste de l'entrée « application » (la page ne bouge pas) et rend le focus au bouton qui vient d'être pressé.
function _nvRedessinerAppli(groupe, valeur, champ) {
  var zone = document.getElementById('nvPanneau');
  if (!zone || _nvEntree !== 'appli') { return; }
  var y = window.pageYOffset, q0 = document.getElementById('nvQ'), pos = champ && q0 ? q0.selectionStart : null;   // on reste où l'on est : jamais renvoyé en haut de la page (consigne 424)
  zone.innerHTML = _nvPanneauAppli();
  _nvBrancherPanneau(zone);
  if (champ) { var q = document.getElementById('nvQ'); if (q) { q.focus({ preventScroll: true }); if (pos !== null) { q.setSelectionRange(pos, pos); } } window.scrollTo(0, y); return; }
  var b = groupe ? zone.querySelector('[data-nv-g="' + groupe + '"][data-nv-v="' + valeur + '"]') : zone.querySelector('#nvPlier');
  if (b && !b.disabled) { b.focus({ preventScroll: true }); }
  window.scrollTo(0, y);
}

// Le rectangle du filtre se plie et se déplie d'un clic n'importe où dessus (consigne 441, 17/11/2026), exactement comme le bouton « Déplier » / « Replier », qui reste. Ne comptent pas : la barre de recherche
// et tout ce qui a sa propre fonction (boutons de filtre, liens, champs). Même mécanique pour les trois entrées qui ont un filtre.
function _nvRectangleFiltre(zone, basculer) {
  var barre = zone.querySelector('.nv-filtres');
  if (!barre) { return; }
  barre.addEventListener('click', function (e) {
    if (e.target.closest('button, input, a, label, select, textarea, .nv-f-recherche')) { return; }
    basculer();
  });
}

// Boutons d'un panneau : « Essayer », « Ouvrir Comprendre le cadre » et, pour l'entrée « application », la barre de filtres.
function _nvBrancherPanneau(zone) {
  zone.querySelectorAll('[data-nv-bouton]').forEach(function (b) {   // « Essayer » qui ouvre la fonction elle-même : la roue (Mes réglages), l'ampoule (l'aide)...
    b.addEventListener('click', function () { var cible = document.getElementById(b.getAttribute('data-nv-bouton')); if (cible) { setTimeout(function () { cible.click(); }, 0); } });   // après ce clic : sinon le « clic ailleurs » referme aussitôt le panneau
  });
  zone.querySelectorAll('[data-nv-route]').forEach(function (b) {
    b.addEventListener('click', function () { nvEssayer(b.getAttribute('data-nv-route')); });
  });
  zone.querySelectorAll('[data-nv-explic]').forEach(function (b) {   // présentation cliquée = bouton du haut ; l'écran remonte sur les boutons pour montrer le début de la partie
    b.addEventListener('click', function () {
      _nvAfficherEntree(b.getAttribute('data-nv-explic'));
      var rangee = document.querySelector('.nv-entrees');
      if (rangee && rangee.getBoundingClientRect().top < 0) { rangee.scrollIntoView({ block: 'start' }); }
    });
  });
  var neuf = zone.querySelector('#nvRemettreNeuf');
  if (neuf) { neuf.addEventListener('click', _nvRemettreANeuf); }
  var vers = zone.querySelector('[data-nv-ouvrir-cadre]');
  if (vers) { vers.addEventListener('click', function () { if (typeof comprendreLeCadreOuvrirAccueil === 'function') { _nvPoserRetour('comprendre-le-cadre'); comprendreLeCadreOuvrirAccueil(); } }); }
  zone.querySelectorAll('[data-nv-ouvrir-aides]').forEach(function (b) { b.addEventListener('click', function () { nvEssayer('les-aides'); }); });
  var versChiffres = zone.querySelector('[data-nv-ouvrir-chiffres]');
  if (versChiffres) { versChiffres.addEventListener('click', function () { if (typeof comprendreLesChiffresOuvrirCarte === 'function') { _nvPoserRetour('comprendre-les-chiffres'); comprendreLesChiffresOuvrirCarte(''); } }); }
  if (_nvEntree !== 'appli') { return; }
  zone.querySelectorAll('[data-nv-g]').forEach(function (b) {
    b.addEventListener('click', function () { var g = b.getAttribute('data-nv-g'), v = b.getAttribute('data-nv-v'); _nvFiltres.appli[g] = v; _nvFiltres.appli.limite = _NV_APPLI_PREMIERS; _nvRedessinerAppli(g, v); });
  });
  var pl = zone.querySelector('#nvPlier');
  if (pl) { pl.addEventListener('click', function () { _nvFiltres.appli.plie = !_nvFiltres.appli.plie; _nvRedessinerAppli(null); }); }
  _nvRectangleFiltre(zone, function () { _nvFiltres.appli.plie = !_nvFiltres.appli.plie; _nvRedessinerAppli(null); });
  zone.querySelectorAll('#nvReinit, [data-nv-reinit]').forEach(function (re) {
    re.addEventListener('click', function () { var a = _nvFiltres.appli; _nvFiltres.appli = _nvFiltresAppliNeufs(a.plie); _nvFiltres.appli.onglet = a.onglet; _nvRedessinerAppli(null); });
  });
  _nvBrancherOnglets(zone, _nvFiltres.appli, function () { _nvRedessinerAppli(null); }, _NV_APPLI_PREMIERS);
  _nvBrancherRecherche(zone, _nvFiltres.appli, _NV_APPLI_PREMIERS, function () { _nvRedessinerAppli(null, null, true); });
  _nvBrancherSuite(zone, 'nvPlusAppli', 'nvToutVoirAppli', function () { _nvFiltres.appli.limite += _NV_APPLI_PAS; _nvRedessinerAppli(null); }, function () { _nvFiltres.appli.limite = 1000000; _nvRedessinerAppli(null); }, function () { _nvFiltres.appli.limite = _NV_APPLI_PREMIERS; _nvRedessinerAppli(null); });
}

// Entrée 2 : « Droits et règles », les fiches nouvelles ou mises à jour et les changements officiels, lus dans « Comprendre le cadre » (mêmes cartes, jamais copiées) avec sa barre de filtres
// (consigne 418, lot 3 ; maquette docs/MAQUETTE_NOUVEAUTES_FILTRES_ET_DEJA_VU_2026-11-16.html). Tout est affiché au départ (consigne 420) ; ce qui est À VENIR reste en tête de la liste.
// Les 6 derniers mois sont lus d'abord ; les mois plus anciens sont lus juste après, en arrière-plan : rien ne disparaît avec le temps.
var _NV_LIB_PERIODE_REGLES = { 'avenir': 'À venir', '7': '7 derniers jours', '30': '30 derniers jours', '60': '60 derniers jours', 'anciens': 'Plus anciens', 'tout': 'Toute la période' };
var _NV_LIB_GENRE = { '*': 'Tout', nouvelle: 'Nouvelles fiches', maj: 'Fiches mises à jour', officiel: 'Changements officiels', abandonne: 'Abandonné' };
var _NV_LIB_GENRE_PASTILLE = { nouvelle: 'Nouvelle fiche', maj: 'Fiche mise à jour', officiel: 'Changement officiel' };
var _NV_NB_CADRES_VISIBLES = 8;
var _NV_PAS_REGLES = 20, _NV_REGLES_PREMIERS = 3;   // « Voir les 20 suivants » ; trois cartes « en vigueur » au départ
function _nvFiltresReglesNeufs(plie) { return { montrer: 'tout', genre: '*', periode: 'tout', date: '', dateLib: '', cadre: '*', tousCadres: false, q: '', onglet: 'tout', limite: _NV_REGLES_PREMIERS, plie: plie }; }
_nvFiltres.regles = _nvFiltresReglesNeufs(true);
_nvFiltres.chiffres = _nvFiltresReglesNeufs(true);
// Les deux entrées « liste filtrable » (règles, chiffres) partagent UNE SEULE mécanique (onglets, barre de filtres, pastilles, « Voir les suivants ») : seuls ces textes et le dessin d'une carte diffèrent.
var _NV_LISTES = {
  regles: { filtre: 'les droits et les règles', libCadre: 'Cadre', toutCadre: 'Tous les cadres', genres: ['nouvelle', 'maj', 'officiel', 'abandonne'], recherche: 'Chercher un mot (Smic, APL, CPF…)', ariaRecherche: 'Chercher dans les droits et les règles',
    vusTout: 'Vous avez tout vu : aucune fiche ni aucun changement nouveau depuis votre dernière visite.', nomCadre: function (c) { return _nvNomCadre(c); } },
  chiffres: { filtre: 'les chiffres', libCadre: 'Sujet', toutCadre: 'Tous les sujets', genres: ['nouvelle', 'maj'], recherche: 'Chercher un mot (chômage, Smic, loyer…)', ariaRecherche: 'Chercher dans les chiffres',
    vusTout: 'Vous avez tout vu : aucune fiche nouvelle ni mise à jour depuis votre dernière visite.', nomCadre: function (c) { return (typeof COMPRENDRE_LES_CHIFFRES_SUJETS_FICHES !== 'undefined' && COMPRENDRE_LES_CHIFFRES_SUJETS_FICHES[c]) || c; } }
};
function _nvEstListe() { return _nvEntree === 'regles' || _nvEntree === 'chiffres'; }
// elements : la liste lue (null avant la lecture) ; complet : vrai quand les mois plus anciens ont aussi été lus.
var _nvRegles = { elements: null, complet: false };
// Les fiches « Chiffres » lues (null avant la lecture).
var _nvChiffres = { elements: null };

// Chaque élément reçoit son cadre : le rayon d'une fiche, ou le cadre où la table range le domaine d'un changement officiel.
function _nvPreparerRegles(liste) {
  return (liste || []).map(function (e) {
    var copie = {}; Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
    copie.cadre = e.type === 'fiche' ? e.rayon : nvCadreDuDomaine(e.domaine);
    return copie;
  });
}
function _nvNomCadre(cle) {
  if (NV_CADRES_A_PART[cle]) { return NV_CADRES_A_PART[cle]; }
  var r = typeof comprendreLeCadreInfosRayon === 'function' ? comprendreLeCadreInfosRayon(cle) : null;
  return r ? r.titre : cle;
}
function _nvIconeCadre(cle) {
  var r = typeof comprendreLeCadreInfosRayon === 'function' ? comprendreLeCadreInfosRayon(cle) : null;
  return r && r.icone ? r.icone : 'bi-folder';
}
function _nvEstNeufRegles(e) { var ent = e && e.type === 'chiffres' ? 'chiffres' : 'regles'; return !!(_nvInstantane[ent] && _nvInstantane[ent][nvCleElement(ent, e)]); }

function _nvResumeFiltresRegles(f) {
  var cfg = _NV_LISTES[_nvEntree] || _NV_LISTES.regles;
  var m = [f.montrer === 'nonvus' ? 'Pas encore vu' : 'Tout l’historique', _NV_LIB_GENRE[f.genre] || _NV_LIB_GENRE['*'], f.date ? 'Le ' + f.dateLib : (_NV_LIB_PERIODE_REGLES[f.periode] || _NV_LIB_PERIODE_REGLES.tout), f.cadre === '*' ? cfg.toutCadre : cfg.nomCadre(f.cadre)];
  if (f.q) { m.push('« ' + f.q + ' »'); }
  return m.join(' · ');
}

// Le bouton « Signaler » est celui des fiches de « Comprendre le cadre » (drapeau, à droite) : jamais une autre forme (consigne 424). `court` : dans l'en-tête d'une partie à onglets, le nom tient à côté de la question.
function _nvSignaler(page, phrase, court) {
  var libelle = court ? '<span class="nom-large">Signaler une erreur</span><span class="nom-tel">Signaler</span>' : '';
  if (typeof comprendreLeCadreRenduBoutonSignaler === 'function') { return comprendreLeCadreRenduBoutonSignaler(page, phrase || '', true, libelle); }
  return '<p class="text-end"><button type="button" class="btn btn-sm" data-signaler-probleme="1" data-signaler-page="' + _nvEchap(page) + '"><i class="bi bi-flag"></i> Signaler une erreur ou un changement</button></p>';
}

// Le corps de l'entrée : onglets, recherche et filtres, zones « Nouveau » et « À venir », puis le reste mois par mois. Appelé à chaque changement de filtre (la page ne bouge pas).
function _nvCorpsRegles() {
  var ent = _nvEntree, cfg = _NV_LISTES[ent] || _NV_LISTES.regles, f = _nvFiltres[ent], toutes = (ent === 'chiffres' ? _nvChiffres.elements : _nvRegles.elements) || [], aujIso = comprendreLeCadreAujourdhui();
  var libelles = { cadre: {}, genre: _NV_LIB_GENRE_PASTILLE };
  toutes.forEach(function (e) { libelles.cadre[e.cadre] = cfg.nomCadre(e.cadre); });
  var ctx = { aujIso: aujIso, estNeuf: _nvEstNeufRegles, libelles: libelles };
  var liste = nvReglesFiltrer(toutes, f, ctx);
  var avantGenre = nvReglesFiltrer(toutes, f, ctx, 'genre'), avantCadre = nvReglesFiltrer(toutes, f, ctx, 'cadre'), avantPeriode = nvReglesFiltrer(toutes, f, ctx, 'periode');
  var nbGenre = { nouvelle: 0, maj: 0, officiel: 0, avenir: 0 };
  avantGenre.forEach(function (e) { nbGenre[e.genre]++; });
  nbGenre.abandonne = avantGenre.filter(function (e) { return e.statut === 'abandonne'; }).length;
  var nbCadre = {};
  avantCadre.forEach(function (e) { nbCadre[e.cadre] = (nbCadre[e.cadre] || 0) + 1; });
  // Les vrais cadres d'abord (les plus fournis en tête), puis les deux cadres qui n'existent que pour ce filtre.
  var ordre = Object.keys(nbCadre).sort(function (a, b) {
    var pa = NV_CADRES_A_PART[a] ? 1 : 0, pb = NV_CADRES_A_PART[b] ? 1 : 0;
    return pa !== pb ? pa - pb : nbCadre[b] - nbCadre[a];
  });
  var visibles = f.tousCadres ? ordre : ordre.slice(0, _NV_NB_CADRES_VISIBLES);
  if (f.cadre !== '*' && visibles.indexOf(f.cadre) === -1) { visibles.push(f.cadre); }
  var nbPeriode = function (p) { return avantPeriode.filter(function (e) { return nvReglesDansPeriode(e, p, aujIso); }).length; };
  var parDefaut = f.montrer === 'tout' && f.genre === '*' && f.periode === 'tout' && !f.date && f.cadre === '*' && !f.q;
  var tousVus = f.montrer === 'nonvus' && f.genre === '*' && f.periode === 'tout' && !f.date && f.cadre === '*' && !f.q;
  var nbNeufs = toutes.filter(_nvEstNeufRegles).length;
  var filtres = '<div class="nv-filtres' + (f.plie ? ' nv-plie' : '') + '" role="group" aria-label="Filtrer ' + cfg.filtre + '">' +
    '<div class="nv-f-tete"><div class="nv-filtres-titre"><i class="bi bi-funnel" aria-hidden="true"></i> Filtrer ' + cfg.filtre + '</div>' +
      '<button type="button" class="nv-f-plier" id="nvPlier" aria-expanded="' + !f.plie + '" aria-controls="nvFCorps"><i class="bi ' + (f.plie ? 'bi-funnel-fill' : 'bi-chevron-up') + '" aria-hidden="true"></i> ' + (f.plie ? 'Filtres' : 'Replier') + '</button></div>' +
    (f.plie && !parDefaut ? '<p class="nv-f-resume">' + _nvEchap(_nvResumeFiltresRegles(f)) + '</p>' : '') +
    '<div class="nv-f-corps" id="nvFCorps"' + (f.plie ? ' hidden' : '') + '>' +
      '<div class="nv-f-rang"><span class="nv-f-lib">Afficher</span>' + _nvBoutonFiltre('montrer', 'tout', 'Tout l’historique', f.montrer === 'tout', toutes.length) + _nvBoutonFiltre('montrer', 'nonvus', 'Ce que je n’ai pas encore vu', f.montrer === 'nonvus', nbNeufs) + '</div>' +
      '<div class="nv-f-rang"><span class="nv-f-lib">Quoi</span>' + _nvBoutonFiltre('genre', '*', 'Tout', f.genre === '*', avantGenre.length) +
        cfg.genres.map(function (g) { return _nvBoutonFiltre('genre', g, _NV_LIB_GENRE[g], f.genre === g, nbGenre[g]); }).join('') + '</div>' +
      '<div class="nv-f-rang"><span class="nv-f-lib">Date</span>' + (f.date ? '<button type="button" class="nv-f-btn nv-f-btn--jour" aria-pressed="true" data-nv-g="date" data-nv-v="" title="Retirer ce jour">Le ' + _nvEchap(f.dateLib) + ' <i class="bi bi-x-lg" aria-hidden="true"></i></button>' : '') +
        ['30', '60', 'anciens', 'tout'].map(function (p) { return _nvBoutonFiltre('periode', p, _NV_LIB_PERIODE_REGLES[p], f.periode === p && !f.date, nbPeriode(p)); }).join('') + '</div>' +
      '<div class="nv-f-rang"><span class="nv-f-lib">' + cfg.libCadre + '</span>' + _nvBoutonFiltre('cadre', '*', cfg.toutCadre, f.cadre === '*', avantCadre.length) +
        visibles.map(function (k) { return _nvBoutonFiltre('cadre', k, cfg.nomCadre(k), f.cadre === k, nbCadre[k] || 0); }).join('') +
        (ordre.length > _NV_NB_CADRES_VISIBLES ? '<button type="button" class="nv-f-btn" id="nvTousCadres">' + (f.tousCadres ? 'Moins de cadres' : 'Voir les ' + (ordre.length - _NV_NB_CADRES_VISIBLES) + ' autres cadres') + '</button>' : '') + '</div>' +
    '</div>' +
    '<div class="nv-f-resultat nv-f-resultat--3"><span aria-live="polite"><strong>' + liste.length + '</strong> élément' + (liste.length > 1 ? 's' : '') + ' trouvé' + (liste.length > 1 ? 's' : '') + '</span>' +
      _nvChampRecherche(f.q, cfg.recherche, cfg.ariaRecherche) +
      '<button type="button" class="nv-f-reinit" id="nvReinit"' + (parDefaut ? ' hidden' : '') + '><i class="bi bi-x-circle" aria-hidden="true"></i> Tout réinitialiser</button></div></div>' +
    (ent === 'chiffres' || _nvRegles.complet ? '' : '<p class="small text-muted mb-2" id="nvChargeAnciens"><i class="bi bi-hourglass-split" aria-hidden="true"></i> Lecture des mois plus anciens en cours…</p>');
  var onglet = f.onglet || 'tout', rep = nvRepartir(ent, liste, aujIso);
  var rendre = function (e, marquer) {
    if (ent === 'chiffres') { return _nvRenduFicheChiffres(e, _nvHabillage(e.sujetLib, _NV_ICONES_CHIFFRES[e.cadre] || 'bi-bar-chart', marquer)); }
    return comprendreLeCadreRenduElement(e, aujIso, '', _nvHabillage(_NV_NOMS_COURTS[e.cadre] || cfg.nomCadre(e.cadre), e.cadre === 'region' ? 'bi-geo-alt' : _nvIconeCadre(e.cadre), marquer));
  };
  var vue = _nvListeOnglet(ent, onglet, liste, aujIso, rendre, f.limite, !parDefaut, f.limite >= 1000000), corps = vue.html;
  if (onglet === 'tout') { corps += _nvBasRendu({ idPlus: 'nvPlus', idTout: 'nvToutVoir', pas: _NV_PAS_REGLES, premiers: _NV_REGLES_PREMIERS, reste: vue.reste.length, limite: f.limite, total: vue.total, feminin: false }, vue.html); }
  if (!liste.length) {
    corps = '<div class="nv-vide"><p class="mb-2"><i class="bi bi-' + (f.q ? 'search' : (tousVus ? 'check-circle' : 'funnel')) + '" aria-hidden="true"></i> <strong>' +
      (f.q ? 'Rien trouvé pour « ' + _nvEchap(f.q) + ' » avec ces filtres.' : (tousVus ? cfg.vusTout : 'Rien ne correspond à ce filtre.')) + '</strong></p>' +
      '<button type="button" class="nv-btn-ovale" data-nv-reinit="1"><i class="bi bi-x-circle" aria-hidden="true"></i> Tout afficher</button></div>';
  }
  return _nvTeteHtml(ent, onglet, rep.neufs.length, rep.avenir.length, _nvSignaler(ent === 'chiffres' ? 'Nouveautés, Chiffres (nouveautes)' : 'Nouveautés, Droits et règles (nouveautes)', '', true), ent === 'regles' ? rep.discussion.length : undefined,
    ent === 'regles' ? (_nvRegles.complet ? liste.filter(function (e) { return e.statut === 'abandonne'; }).length : null) : undefined, liste.length) + filtres +
    (ent === 'regles' && liste.length && typeof comprendreLeCadreRenduLegende === 'function' ? comprendreLeCadreRenduLegende(true, true) : '') + corps;
}

// Où tout se retrouve (consigne 852) : la page Nouveautés montre ce qui bouge, le classement complet est dans le module d'origine.
function _nvOuTout(module) { return '<p class="nv-ou"><i class="bi bi-signpost-2" aria-hidden="true"></i> Ici, ce qui bouge. Tout est classé et se lit en entier dans « ' + module + ' ».</p>'; }
// Un bouton vers « Les aides » : les fiches d'aide de « Droits et règles » s'y retrouvent aussi (consigne 980). Au bas de la page seulement (consigne 994).
function _nvBoutonAides(classe) { return '<button type="button" class="' + classe + '" data-nv-ouvrir-aides="1"><i class="bi bi-life-preserver" aria-hidden="true"></i> Ouvrir « Les aides »</button>'; }

function _nvPanneauRegles() {
  return _nvOuTout('Comprendre le cadre') + '<div id="nvReglesCorps"><p class="text-center text-muted">Chargement…</p></div>' +
    (typeof comprendreLeCadreEncartSource === 'function' ? comprendreLeCadreEncartSource() : '') +
    '<div class="nv-invitation"><p class="mb-2">Envie d’aller plus loin ?</p>' +
    (typeof comprendreLeCadreDifferenceAides === 'function' ? comprendreLeCadreDifferenceAides() : '') +
    '<div class="nv-plus-rang">' + _nvBoutonAides('nv-btn-ovale') +
    '<button type="button" class="nv-btn-ovale" data-nv-ouvrir-cadre="1"><i class="bi bi-compass" aria-hidden="true"></i> Ouvrir « Comprendre le cadre »</button></div></div>';
}

function _nvPanneauChiffres() {
  return _nvOuTout('Comprendre les chiffres') + '<div id="nvReglesCorps"><p class="text-center text-muted">Chargement…</p></div>' +
    (typeof comprendreLeCadreRenduOuLire === 'function' ? comprendreLeCadreRenduOuLire('chiffres') : '') +
    '<div class="nv-invitation"><p class="mb-2">Envie de comparer ces chiffres, de voir leur évolution ou de comprendre comment les lire ?</p>' +
    '<button type="button" class="nv-btn-ovale" data-nv-ouvrir-chiffres="1"><i class="bi bi-bar-chart" aria-hidden="true"></i> Ouvrir « Comprendre les chiffres »</button></div>';
}

// Territoire affiché au départ dans une fiche : celui que la personne a choisi dans la page ; sinon son département déjà choisi ailleurs dans l'application (jamais redemandé ici) ; sinon la France.
function _nvTerritoirePour(e) {
  var terr = e.territoires || [];
  if (!terr.length) { return 'tous'; }
  var voulu = _nvTerritoire;
  if (!voulu && typeof departementRessourcesMemorise === 'function') { var dep = departementRessourcesMemorise(); voulu = dep === '24' ? 'dordogne' : (dep === '87' ? 'haute-vienne' : null); }
  if (!voulu) { voulu = 'france'; }
  return terr.indexOf(voulu) !== -1 ? voulu : terr[0];
}
// Le bouton du haut d'une fiche « Chiffres » : « Lire la fiche en entier » / « Revenir au résumé » (fiche à venir : « Lire plus d’informations » / « Replier le texte »). Celui du bas replie toute la fiche.
function _nvLibLire(lire, ouvert) { return lire.getAttribute(ouvert ? 'data-nv-lib-ouvert' : 'data-nv-lib-ferme') || (ouvert ? 'Revenir au résumé' : 'Lire la fiche en entier'); }
function _nvTableChiffres(rows) {
  return rows && rows.length ? '<table class="nv-chf-tab">' + rows.map(function (r) { return '<tr><td>' + _nvEchap(r[0]) + '</td><td class="v">' + _nvEchap(r[1]) + '</td></tr>'; }).join('') + '</table>' : '';
}
function _nvSourcesChiffres(sources) {
  return (sources || []).map(function (s) {
    return '<div class="nv-chf-src"><span>' + _nvEchap(s.texte) + '</span>' + (s.url ? '<a class="nv-chf-srcb" href="' + _nvEchap(s.url) + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Ouvrir la page</a>' : '') + '</div>';
  }).join('');
}
// Le texte entier d'une fiche pour un territoire : le tableau, les sources (chacune cliquable), la note, le lien vers le module, puis Signaler et Replier.
function _nvEntiereChiffres(e, p) {
  var replier = typeof comprendreLeCadreBoutonReplierHtml === 'function' ? comprendreLeCadreBoutonReplierHtml('Replier la fiche') : '';
  var plus = (p.plus || []).map(function (t) { return '<p>' + _nvEchap(t) + '</p>'; }).join('') + (p.plus && p.rows && p.rows.length && p.plusTitre ? '<h3 class="h6 mt-3 mb-2">' + _nvEchap(p.plusTitre) + '</h3>' : '');
  return plus + _nvTableChiffres(p.rows) + _nvSourcesChiffres(p.sources) + (e.note ? '<p class="small text-muted">' + _nvEchap(e.note) + '</p>' : '') +
    '<div class="comprendre-le-cadre-encart mt-3 text-center"><p class="small mb-2">' + _nvEchap(e.vers.aide) + '</p>' +
    '<button type="button" class="nv-chf-vers" data-nv-chf-vers="' + _nvEchap(e.ancre || '') + '"><i class="bi bi-bar-chart" aria-hidden="true"></i> Voir ' + _nvEchap(e.vers.libelle) + ' dans « Comprendre les chiffres »</button></div>' +
    _nvSignaler('Chiffres « ' + String(e.titre).slice(0, 80) + ' » (nouveautés)', 'Un chiffre qui semble faux, une source qui ne s’ouvre pas ? Dites-le nous : cela aide les autres.') + replier;
}
// Une fiche « Chiffres » : la carte de « Droits et règles » (mêmes classes, mêmes pastilles, même bouton « Lire la fiche en entier »). hab = _nvHabillage().
function _nvRenduFicheChiffres(e, hab) {
  var dateLib = nvDateFr(e.date), avenir = e.genre === 'avenir', coul = e.genre === 'nouvelle' ? 'v' : (e.genre === 'maj' ? 'm' : 'a');
  var datePast = '<span class="comprendre-le-cadre-pastille' + (avenir ? ' comprendre-le-cadre-pastille--a' : '') + '" data-pastille="date" data-valeur="' + _nvEchap(e.date) + '" data-libelle="' + _nvEchap(dateLib) + '">' +
    (avenir ? 'À partir du ' : (e.genre === 'nouvelle' ? 'Ajoutée le ' : 'Mise à jour le ')) + _nvEchap(dateLib) + '</span>';
  var pastilles = hab.devant + (avenir ? '' : '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--' + coul + '" data-pastille="genre" data-valeur="' + e.genre + '">' + _NV_LIB_GENRE_PASTILLE[e.genre] + '</span>') + datePast +
    '<span class="comprendre-le-cadre-pastille nv-theme" data-pastille="rayon" data-valeur="' + _nvEchap(e.cadre) + '">' + hab.theme + '</span>';
  var choisi = _nvTerritoirePour(e), terr = e.territoires || [], barre = '';
  if (terr.length > 1) {
    var lib = {}; (typeof COMPRENDRE_LES_CHIFFRES_TERR_FICHES !== 'undefined' ? COMPRENDRE_LES_CHIFFRES_TERR_FICHES : []).forEach(function (t) { lib[t.cle] = t.libelle; });
    barre = '<div class="nv-f-rang nv-chf-terr" role="group" aria-label="Choisir le territoire"><span class="nv-f-lib">Chiffres de</span>' + terr.map(function (k) {
      return '<button type="button" class="nv-f-btn" data-nv-terr="' + k + '" aria-pressed="' + (k === choisi) + '">' + _nvEchap(lib[k] || k) + '</button>';
    }).join('') + '</div>';
  }
  var blocs = Object.keys(e.par).map(function (k) {
    var p = e.par[k], resume;
    if (avenir) { resume = '<p class="comprendre-le-cadre-digest-cle mb-2"><strong>Ce qui est prévu.</strong> ' + _nvEchap(p.avenir) + '</p>'; }
    else if (e.genre === 'maj') { resume = '<p class="comprendre-le-cadre-digest-cle mb-2"><strong>Ce qui a changé.</strong> ' + _nvEchap(p.change) + '</p>'; }
    else { resume = (e.quiSert ? '<p class="text-muted mb-2">' + _nvEchap(e.quiSert) + '</p>' : '') + '<p class="comprendre-le-cadre-digest-cle comprendre-le-cadre-digest-cle--bref mb-2"><strong>En bref.</strong> ' + _nvEchap(p.bref) + '</p>'; }
    return '<div data-nv-terr-bloc="' + k + '"' + (k === choisi || k === 'tous' ? '' : ' hidden') + '><div class="comprendre-le-cadre-resume-fiche">' + resume + '</div>' +
      ((avenir && !(p.plus && p.plus.length)) ? _nvEntiereChiffres(e, p) : '<button type="button" class="comprendre-le-cadre-lire-tout" data-nv-chf-lire="1" aria-expanded="false"' + (avenir ? ' data-nv-lib-ferme="Lire plus d’informations" data-nv-lib-ouvert="Replier le texte"' : '') + '><span>' + (avenir ? 'Lire plus d’informations' : 'Lire la fiche en entier') + '</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
        '<div data-nv-chf-entiere hidden>' + _nvEntiereChiffres(e, p) + '</div>') + '</div>';
  }).join('');
  return '<details class="comprendre-le-cadre-chg comprendre-le-cadre-chg--fiche nv-carte comprendre-le-cadre-chg--chiffres' + (avenir ? ' comprendre-le-cadre-chg--avenir' : '') + '" data-nv-chf="' + _nvEchap(e.id) + '">' +
    '<summary class="comprendre-le-cadre-chg-resume"><span class="comprendre-le-cadre-chg-pastilles">' + pastilles + '</span><span class="comprendre-le-cadre-chg-titre">' + _nvEchap(e.titre) + '</span><span class="nv-droite">' + hab.icone + comprendreLeCadreRepereOuvrir() + '</span></summary>' +
    '<div class="comprendre-le-cadre-chg-corps">' + barre + blocs + '</div></details>';
}
// Branche les fiches « Chiffres » : « Lire la fiche en entier », « Replier », les pastilles de territoire (un clic change les chiffres de TOUTES les fiches de la page) et le lien vers le module.
function _nvBrancherFichesChiffres(zone) {
  zone.querySelectorAll('details[data-nv-chf]').forEach(function (d) {
    d.querySelectorAll('[data-nv-terr-bloc]').forEach(function (bloc) {
      var lire = bloc.querySelector('[data-nv-chf-lire]'), ent = bloc.querySelector('[data-nv-chf-entiere]');
      if (lire && ent) {
        lire.addEventListener('click', function () {
          var ouvrir = ent.hasAttribute('hidden');
          if (ouvrir) { ent.removeAttribute('hidden'); } else { ent.setAttribute('hidden', ''); }
          lire.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
          lire.firstChild.textContent = _nvLibLire(lire, ouvrir);
        });
        if (typeof comprendreLeCadreBrancherReplier === 'function') { comprendreLeCadreBrancherReplier(ent, lire); }
      } else if (!lire && typeof comprendreLeCadreBrancherReplier === 'function') {   // fiche « à venir » : texte déjà ouvert, un seul niveau ; Replier ferme la carte
        comprendreLeCadreBrancherReplier(bloc, null);
      }
    });
    d.querySelectorAll('[data-nv-terr]').forEach(function (b) {
      b.addEventListener('click', function () { _nvChoisirTerritoire(zone, b.getAttribute('data-nv-terr')); });
    });
    d.querySelectorAll('[data-nv-chf-vers]').forEach(function (b) {
      b.addEventListener('click', function () { if (typeof comprendreLesChiffresOuvrirCarte === 'function') { _nvPoserRetour('comprendre-les-chiffres'); comprendreLesChiffresOuvrirCarte(b.getAttribute('data-nv-chf-vers')); } });
    });
  });
}
// Change le territoire de toutes les fiches de la page ; une fiche dont le texte entier était ouvert le reste.
function _nvChoisirTerritoire(zone, cle) {
  _nvTerritoire = cle;
  zone.querySelectorAll('details[data-nv-chf]').forEach(function (d) {
    var cible = d.querySelector('[data-nv-terr-bloc="' + cle + '"]');
    d.querySelectorAll('[data-nv-terr]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-nv-terr') === cle)); });
    if (!cible) { return; }
    var visible = d.querySelector('[data-nv-terr-bloc]:not([hidden])');
    if (!visible || visible === cible) { return; }
    var ve = visible.querySelector('[data-nv-chf-entiere]'), etaitOuverte = !!ve && !ve.hasAttribute('hidden');
    visible.setAttribute('hidden', ''); cible.removeAttribute('hidden');
    var ce = cible.querySelector('[data-nv-chf-entiere]'), cl = cible.querySelector('[data-nv-chf-lire]');
    if (ce && cl) {
      if (etaitOuverte) { ce.removeAttribute('hidden'); } else { ce.setAttribute('hidden', ''); }
      cl.setAttribute('aria-expanded', etaitOuverte ? 'true' : 'false');
      cl.firstChild.textContent = _nvLibLire(cl, etaitOuverte);
    }
  });
}

// Redessine seulement le corps de l'entrée (la page ne bouge pas). `groupe`/`valeur` : le bouton pressé, qui garde le focus ; `champ` : la recherche, dont le curseur est gardé.
function _nvRedessinerRegles(groupe, valeur, champ) {
  var zone = document.getElementById('nvReglesCorps');
  if (!zone || !_nvEstListe()) { return; }
  var pos = null, q0 = document.getElementById('nvQ'), y = window.pageYOffset;   // on reste où l'on est : « Voir les 20 suivants » ne renvoie plus en haut (consigne 424)
  if (champ && q0) { pos = q0.selectionStart; }
  var legende = zone.querySelector('.cc-legende'), legendeOuverte = !!(legende && legende.open);
  zone.innerHTML = _nvCorpsRegles();
  if (legendeOuverte && (legende = zone.querySelector('.cc-legende'))) { legende.open = true; }
  _nvBrancherCorpsRegles(zone);
  if (champ) { var q = document.getElementById('nvQ'); if (q) { q.focus({ preventScroll: true }); if (pos !== null) { q.setSelectionRange(pos, pos); } } window.scrollTo(0, y); return; }
  var b = groupe ? zone.querySelector('[data-nv-g="' + groupe + '"][data-nv-v="' + valeur + '"]') : null;
  if (!b && groupe === null) { b = zone.querySelector('#nvPlier'); }
  if (b && !b.disabled) { b.focus({ preventScroll: true }); }
  window.scrollTo(0, y);
}

// Ce que filtre chaque pastille d'une carte (consigne 422) : un jour précis, « Nouveau », un cadre, le genre (nouvelle fiche / mise à jour).
// Un deuxième clic sur la même pastille retire le filtre. `neutre` = la valeur « pas de filtre » de ce champ.
function _nvCibleFiltre(type, valeur) {
  if (type === 'date') { return { champ: 'date', valeur: valeur, neutre: '' }; }
  if (type === 'genre') { return { champ: 'genre', valeur: valeur, neutre: '*' }; }
  if (type === 'rayon') { return { champ: 'cadre', valeur: valeur, neutre: '*' }; }
  if (type === 'domaine') { return { champ: 'cadre', valeur: nvCadreDuDomaine(valeur), neutre: '*' }; }
  if (type === 'nouveau') { return { champ: 'onglet', valeur: 'nouveau', neutre: 'tout' }; }
  return null;
}
function _nvBrancherPastilles(zone) {
  var f = _nvFiltres[_nvEntree];
  zone.querySelectorAll('[data-pastille]').forEach(function (p) {
    var cible = _nvCibleFiltre(p.getAttribute('data-pastille'), p.getAttribute('data-valeur'));
    if (!cible) { return; }
    var actif = f[cible.champ] === cible.valeur;
    p.classList.add('nv-pastille-filtre');
    if (actif) { p.classList.add('nv-pastille-actif'); }
    p.setAttribute('role', 'button');
    p.setAttribute('tabindex', '0');
    p.setAttribute('aria-pressed', actif ? 'true' : 'false');
    p.setAttribute('title', actif ? 'Retirer ce filtre' : 'Ne montrer que ceci');
    var agir = function (e) {
      e.preventDefault(); e.stopPropagation();   // la pastille est dans l'en-tête d'une carte repliable : elle ne doit pas la plier ni la déplier
      f[cible.champ] = actif ? cible.neutre : cible.valeur;
      if (cible.champ === 'date') { f.dateLib = actif ? '' : (p.getAttribute('data-libelle') || ''); }
      f.limite = _NV_REGLES_PREMIERS;
      _nvRedessinerRegles(null);
      var barre = document.querySelector('.nv-filtres');   // on voit aussitôt le filtre appliqué et le début de la liste
      if (barre) { barre.scrollIntoView({ behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    };
    p.addEventListener('click', agir);
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { agir(e); } });
  });
}

// Ouverture des cartes de « Droits et règles » et de « Chiffres » (consigne 524, 22/11/2026) : (1) ouvrir une carte ferme celle qui était ouverte ; (2) tant qu'une carte n'est ouverte qu'au premier niveau (le résumé), un clic
// n'importe où dessus, pas seulement sur son bandeau, la ferme. Ne la ferment pas : un bouton, un lien, un champ, une pastille-filtre, « Lire la fiche en entier » ; ni une carte dont le texte entier est ouvert (on y lit, on y copie) ;
// ni un clic qui termine une sélection de texte. La carte que l'on ouvre reste à la même hauteur de l'écran quand celle du dessus se referme.
var _NV_SECOND_NIVEAU = '[data-cc-fiche-entiere], [data-nv-chf-entiere], [data-cc-fiche-liee-corps], [data-cc-detail-corps]';
function _nvCarteAuPremierNiveau(d) {
  var niv2 = Array.prototype.filter.call(d.querySelectorAll(_NV_SECOND_NIVEAU), function (el) { return !el.closest('[data-nv-terr-bloc][hidden]'); });   // le bloc d'un autre territoire est caché : il ne compte pas
  return niv2.length > 0 && niv2.every(function (el) { return el.hasAttribute('hidden'); });
}
function _nvBrancherOuvertureCartes(zone) {
  var cartes = Array.prototype.slice.call(zone.querySelectorAll('details.comprendre-le-cadre-chg'));
  cartes.forEach(function (d) {
    var resume = d.querySelector('summary'), corps = d.querySelector('.comprendre-le-cadre-chg-corps');
    if (resume) {
      resume.addEventListener('click', function () {
        if (d.open) { return; }   // elle se ferme : rien d'autre à faire
        var avant = resume.getBoundingClientRect().top, aFermer = cartes.filter(function (c) { return c !== d && c.open; });
        if (!aFermer.length) { return; }
        aFermer.forEach(function (c) { c.open = false; });
        var delta = resume.getBoundingClientRect().top - avant;
        if (delta) { window.scrollBy(0, delta); }
      });
    }
    if (corps) {
      // Le doigt (curseur main) reste visible partout sur la carte tant qu'un clic la ferme, comme sur le rectangle des filtres ; au second niveau (texte entier) il disparaît : on y lit et on y copie.
      corps.addEventListener('mousemove', function () {
        var main = _nvCarteAuPremierNiveau(d) ? 'pointer' : '';
        if (corps.style.cursor !== main) { corps.style.cursor = main; }
      });
      corps.addEventListener('click', function (e) {
        if (e.target.closest('button, a, input, select, textarea, label, summary, [role="button"], [data-pastille]')) { return; }
        var sel = window.getSelection && window.getSelection();
        if (sel && String(sel).length) { return; }
        if (!_nvCarteAuPremierNiveau(d)) { return; }
        d.open = false;
        if (resume && resume.getBoundingClientRect().top < 0) { d.scrollIntoView({ block: 'start' }); }   // le bandeau ne reste jamais au-dessus de l'écran
      });
    }
  });
}

function _nvBrancherCorpsRegles(zone) {
  var f = _nvFiltres[_nvEntree];
  zone.querySelectorAll('[data-nv-g]').forEach(function (b) {
    b.addEventListener('click', function () { var g = b.getAttribute('data-nv-g'), v = b.getAttribute('data-nv-v'); f[g] = v; if (g === 'periode') { f.date = ''; f.dateLib = ''; } if (g === 'date') { f.dateLib = ''; } f.limite = _NV_REGLES_PREMIERS; _nvRedessinerRegles(g, v); });
  });
  var pl = zone.querySelector('#nvPlier');
  if (pl) { pl.addEventListener('click', function () { f.plie = !f.plie; _nvRedessinerRegles(null); }); }
  _nvRectangleFiltre(zone, function () { f.plie = !f.plie; _nvRedessinerRegles(null); });
  zone.querySelectorAll('#nvReinit, [data-nv-reinit]').forEach(function (re) {
    re.addEventListener('click', function () { _nvFiltres[_nvEntree] = _nvFiltresReglesNeufs(f.plie); _nvFiltres[_nvEntree].onglet = f.onglet; _nvRedessinerRegles(null); });
  });
  _nvBrancherRecherche(zone, f, _NV_REGLES_PREMIERS, function () { _nvRedessinerRegles(null, null, true); });
  var tc = zone.querySelector('#nvTousCadres');
  if (tc) { tc.addEventListener('click', function () { f.tousCadres = !f.tousCadres; _nvRedessinerRegles(null); var b2 = document.getElementById('nvTousCadres'); if (b2) { b2.focus({ preventScroll: true }); } }); }
  // « Tout voir » : toute la liste d'un coup (consigne de Denis, 06/12/2026) ; les filtres restent appliqués
  _nvBrancherSuite(zone, 'nvPlus', 'nvToutVoir', function () { f.limite += _NV_PAS_REGLES; _nvRedessinerRegles(null); }, function () { f.limite = 1000000; _nvRedessinerRegles(null); }, function () { f.limite = _NV_REGLES_PREMIERS; _nvRedessinerRegles(null); });
  _nvBrancherPastilles(zone);
  _nvBrancherOnglets(zone, f, function () { _nvRedessinerRegles(undefined); });
  _nvBrancherOuvertureCartes(zone);
  // Une fiche s'ouvre SUR PLACE (son contenu complet, comme dans le module) ; seuls deux boutons, choisis par la personne, mènent ensuite au module, avec « Revenir aux Nouveautés » (consigne 422).
  if (_nvEntree === 'chiffres') { _nvBrancherFichesChiffres(zone); return; }
  if (typeof comprendreLeCadreBrancherElements === 'function') { comprendreLeCadreBrancherElements(zone, { label: 'Nouveautés', route: 'nouveautes', retour: function () { nvOuvrirEntree('regles'); } }); }
}

// Lit les 6 derniers mois et les fiches, marque tout cela « vu » (le « Nouveau » de la visite est gardé dans _nvInstantane), affiche ; puis lit les mois plus anciens et recommence.
function _nvBrancherRegles() {
  var zone = document.getElementById('nvReglesCorps');
  if (!zone) { return; }
  var vide = '<p class="text-center text-muted">Les droits et les règles ne peuvent pas s’afficher pour l’instant. Vous les retrouvez dans « Comprendre le cadre ».</p>';
  if (typeof comprendreLeCadreLireElements !== 'function' || typeof comprendreLeCadreRenduElement !== 'function') { zone.innerHTML = vide; return; }
  var present = function () { return document.getElementById('nvReglesCorps') === zone; };   // la personne a pu changer d'entrée entre-temps
  // Une fois les mois anciens lus, on les redemande tout de suite à la visite suivante : sinon ils disparaissaient (mesures abandonnées, anciennes règles).
  comprendreLeCadreLireElements(function (liste) {
    if (!present()) { return; }
    if (!liste) { zone.innerHTML = vide; return; }
    _nvRegles.elements = _nvPreparerRegles(liste);
    _nvMarquerEntree('regles', liste);
    _nvRedessinerRegles(undefined);
    if (_nvRegles.complet) { return; }
    comprendreLeCadreLireElements(function (toute) {
      _nvRegles.complet = true;   // un échec de lecture des mois anciens ne bloque rien : on garde les 6 mois
      if (toute) { _nvRegles.elements = _nvPreparerRegles(toute); _nvMarquerEntree('regles', toute); }
      if (present()) { _nvRedessinerRegles(undefined, undefined, document.activeElement && document.activeElement.id === 'nvQ'); }
    }, true);
  }, _nvRegles.complet);
}

// Lit les fiches « Chiffres » (module « Comprendre les chiffres »), les marque « vues » (le « Nouveau » de la visite est gardé dans _nvInstantane) et les affiche.
function _nvBrancherChiffres() {
  var zone = document.getElementById('nvReglesCorps');
  if (!zone) { return; }
  var vide = '<p class="text-center text-muted">Les chiffres ne peuvent pas s’afficher pour l’instant. Vous les retrouvez dans « Comprendre les chiffres ».</p>';
  if (typeof comprendreLesChiffresLireFiches !== 'function') { zone.innerHTML = vide; return; }
  comprendreLesChiffresLireFiches(function (liste) {
    if (document.getElementById('nvReglesCorps') !== zone) { return; }   // la personne a pu changer d'entrée entre-temps
    if (!liste) { zone.innerHTML = vide; return; }
    _nvChiffres.elements = liste;
    _nvMarquerEntree('chiffres', liste);
    _nvRedessinerRegles(undefined);
  });
}

// Entrée 3 : les problèmes corrigés. Le remerciement n'apparaît qu'ici, en tête.
var _NV_CORRIGES_PREMIERS = 5, _NV_PAS_CORRIGES = 20;   // 5 problèmes au départ (06/12/2026), puis de 20 en 20 comme partout (consigne 979)
var _nvLimiteCorriges = _NV_CORRIGES_PREMIERS;
function _nvPanneauCorriges() {
  var auj = new Date();
  var tous = typeof PROBLEMES_CORRIGES !== 'undefined' ? PROBLEMES_CORRIGES : [];
  var visibles = _nvVisibles(tous).slice().sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
  var montres = nvTranche(visibles, _nvLimiteCorriges);
  var groupes = nvGrouperParMois(montres, auj);
  var corps = groupes.map(function (g) {
    return '<h2 class="nv-mois">' + _nvEchap(g.mois) + '</h2>' + g.items.map(function (p) {
      var pastilles = '<span class="nv-badge-corrige"><i class="bi bi-check2" aria-hidden="true"></i> Corrigé</span>' +
        '<span class="comprendre-le-cadre-pastille">' + _nvEchap(nvDateFr(p.date)) + '</span>' + (nvLibelleOrigine(p) ? '<span class="nv-origine">' + _nvEchap(nvLibelleOrigine(p)) + '</span>' : '');
      return '<details class="comprendre-le-cadre-chg comprendre-le-cadre-chg--fiche nv-fiche-corrigee"><summary class="comprendre-le-cadre-chg-resume"><span class="comprendre-le-cadre-chg-pastilles">' + pastilles + '</span>' +
        '<span class="comprendre-le-cadre-chg-titre">' + _nvEchap(p.titre) + '</span>' + comprendreLeCadreRepereOuvrir() + '</summary>' +
        '<div class="comprendre-le-cadre-chg-corps"><div class="nv-lib">' + _nvEchap(nvLibelleAvant(p)) + '</div><p>' + _nvEchap(p.signale) + '</p>' +
        '<div class="nv-lib nv-lib--ok">Ce qui a été corrigé</div><p>' + _nvEchap(p.corrige) + '</p></div></details>';
    }).join('');
  }).join('');
  return '<p class="nv-merci-ligne"><strong>Merci aux personnes qui nous signalent des problèmes.</strong></p>' +
    _nvSignaler('Nouveautés, Problèmes corrigés (nouveautes)') +
    (corps || '<p class="text-center text-muted">Rien à signaler pour l’instant.</p>') +
    (visibles.length > _NV_CORRIGES_PREMIERS ? '<div data-nv-bas>' + _nvSuiteHtml('nvPlusCorriges', 'nvToutVoirCorriges', _NV_PAS_CORRIGES, visibles.length - montres.length, visibles.length, false, montres.length >= visibles.length, montres.length > _NV_CORRIGES_PREMIERS) + '</div>' : '');
}

// « Voir les 20 suivants » : le panneau est redessiné avec 20 problèmes de plus, l'écran reste où il est (la personne continue de lire sous les cartes déjà vues).
function _nvBrancherCorriges(zone) {
  function _redessiner(limite) {
    var y = window.pageYOffset;
    _nvLimiteCorriges = limite;
    zone.innerHTML = _nvPanneauCorriges();
    _nvBrancherPanneau(zone);
    _nvBrancherCorriges(zone);
    window.scrollTo(0, y);
  }
  // « Tout voir » (consigne de Denis, 06/12/2026)
  _nvBrancherSuite(zone, 'nvPlusCorriges', 'nvToutVoirCorriges', function () { _redessiner(_nvLimiteCorriges + _NV_PAS_CORRIGES); }, function () { _redessiner(1000000); }, function () { _redessiner(_NV_CORRIGES_PREMIERS); });
}

// Dessine le panneau de l'entrée choisie et branche ses boutons (sans redessiner la page : l'écran ne bouge pas).
function _nvAfficherEntree(cle) {
  _nvEntree = cle === 'choix' ? 'choix' : nvEntreeValide(cle);
  if (_nvEntree !== 'choix') {   // la personne a choisi : le pulse s'arrête
    _nvPulseFini = true;
    var liste = _nvListeEntree(_nvEntree);   // entrée regardée : ce qu'elle contient devient « vu » et son nombre quitte le total (« Droits et règles » : une fois lue, plus bas)
    if (liste) { _nvMarquerEntree(_nvEntree, liste); }
    document.querySelectorAll('.nv-entrees, .nv-pnrr').forEach(function (r) { r.classList.remove('nv-pulse'); });
  }
  document.querySelectorAll('[data-nv-entree]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-nv-entree') === _nvEntree)); });
  _nvMajTitreEntree();
  var film = document.querySelector('.nv-geste-video');   // le film change avec la partie : un film par partie, sous la ligne « Nouveautés » (consigne 723)
  if (film) { film.innerHTML = _nvFilmHtml(_nvEntree); }
  var zone = document.getElementById('nvPanneau');
  if (!zone) { return; }
  if (_nvEntree === 'choix') { zone.removeAttribute('aria-labelledby'); } else { zone.setAttribute('aria-labelledby', 'nvEntree-' + _nvEntree); }
  zone.innerHTML = _nvEntree === 'choix' ? _nvPanneauChoix() : (_nvEntree === 'regles' ? _nvPanneauRegles() : (_nvEntree === 'chiffres' ? _nvPanneauChiffres() : (_nvEntree === 'corriges' ? _nvPanneauCorriges() : (_NV_PNRR.indexOf(_nvEntree) !== -1 ? _nvPanneauPnrr() : _nvPanneauAppli()))));
  _nvBrancherPanneau(zone);
  if (_nvEntree === 'regles') { _nvBrancherRegles(); }
  if (_nvEntree === 'chiffres') { _nvBrancherChiffres(); }
  if (_nvEntree === 'corriges') { _nvBrancherCorriges(zone); }
  if (_NV_PNRR.indexOf(_nvEntree) !== -1) { _nvBrancherPnrr(_nvEntree); }
  if (_nvEntree !== 'choix' && typeof trackEvenement === 'function') { trackEvenement('nouveautes_entree', { entree: _nvEntree }); }
}

// La flèche « Remonter » est le composant commun (modules/remonter/index.js) : ici on lui donne seulement sa cible, la barre de filtres (sans barre : retour en haut).
function pageNouveautes() {
  _nvReplierFiltres();   // quelle que soit la façon d'arriver (accueil, recherche, retour d'une fiche, page précédente) : consigne 431
  _nvLimiteCorriges = _NV_CORRIGES_PREMIERS;   // « Problèmes corrigés » repart de ses 5 premiers à chaque ouverture de la page
  _nvFiltres.appli.limite = _NV_APPLI_PREMIERS;
  _nvEntree = _nvEntree === 'choix' ? 'choix' : nvEntreeValide(_nvEntree);
  app.innerHTML = '<div class="page-catalogue-contenu nv-page">' +
    '<p class="nv-rappel" id="nvRappel" hidden><i class="bi bi-megaphone" aria-hidden="true"></i> Nouveautés</p>' +
    '<div class="text-center"><h1 class="nv-titre-page" id="nvTitrePage"><i class="bi bi-megaphone" aria-hidden="true"></i> Nouveautés</h1></div>' +
    '<div class="nv-geste-video">' + _nvFilmHtml(_nvEntree) + '</div>' +
    _nvEntreesHtml() + '<div id="nvPanneau" role="tabpanel"></div></div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null) + '</div>';
  if (typeof remonterDefinirCible === 'function') { remonterDefinirCible('.nv-filtres', '#nvPlier'); }
  app.querySelectorAll('[data-nv-entree]').forEach(function (b) {
    b.addEventListener('click', function () { _nvAfficherEntree(b.getAttribute('data-nv-entree')); });
  });
  _nvAfficherEntree(_nvEntree);
  _nvLireNombreRegles();
  _nvLireNombreChiffres();
  _nvLireNombrePnrr();
  if (typeof trackEvenement === 'function') { trackEvenement('nouveautes_ouvert'); }
}

function _nvInitialiser() {
  var b = document.getElementById('btnNouveautes');
  if (b && !b.__nvBranche) { b.__nvBranche = true; b.addEventListener('click', nvOuvrirPage); }
  nvMajPastille();
  _nvLireNombreRegles();   // le nombre des changements des règles complète la pastille dès qu'il est connu
  _nvLireNombreChiffres();   // idem pour les fiches « Chiffres »
  _nvLireNombrePnrr();   // et pour les délais et les arnaques
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', _nvInitialiser); } else { _nvInitialiser(); }
}
