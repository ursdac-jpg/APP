// Modèles faits pour le CV « Complet » (consigne 1020, maquette docs/MAQUETTE_CV_COMPLET_DIX_MODELES_2026-12-21.html, les dix gardés par Denis le 21/12/2026).
// Le contenu (compétences, expériences, formations, corrections faites sur la page, ordre, éléments retirés) vient du gabarit commun (cvPdfTemplateMaquette.js) : ici,
// seulement la disposition et l'habillage. Le découpage en pages reste celui de cvPdfCompletPages.js. Les modèles du CV d'une page ne passent jamais par ici.

// UNE seule liste des modèles « Complet » : l'écran de choix la lit, le gabarit aussi.
var _PDF_MODELES_COMPLET = [
  { id: 'bandeau', nom: 'Bandeau' },
  { id: 'colonne', nom: 'Colonne' },
  { id: 'filet', nom: 'Filet' },
  { id: 'frise', nom: 'Frise' },
  { id: 'marge', nom: 'Marge' },
  { id: 'cartes', nom: 'Cartes' },
  { id: 'debout', nom: 'Nom debout' },
  { id: 'numeros', nom: 'Numéros' },
  { id: 'tableau', nom: 'Tableau' },
  { id: 'oblique', nom: 'Oblique' },
  // Trois modèles « PDF seulement » (consigne 1030) : courbes, dégradés, très grands caractères, formes découpées. Jamais proposés en Word, rien n'est bridé pour qu'ils s'y convertissent.
  { id: 'journal', nom: 'Une de journal', pdfSeulement: true },
  { id: 'bento', nom: 'Bento', pdfSeulement: true },
  { id: 'affiche', nom: 'Affiche', pdfSeulement: true },
  { id: 'riviere', nom: 'Rivière', pdfSeulement: true },
  { id: 'metro', nom: 'Plan de métro', pdfSeulement: true },
  // Une idée de mise en page chacun (23/12/2026) : leur disposition est dans cvPdfCompletModelesIdees.js.
  { id: 'durees', nom: 'Grandes durées', pdfSeulement: true },
  { id: 'dictionnaire', nom: 'Dictionnaire', pdfSeulement: true },
  { id: 'elements', nom: 'Table des éléments', pdfSeulement: true },
  { id: 'faces', nom: 'Face A, face B', pdfSeulement: true },
  { id: 'galerie', nom: 'Salle d’exposition', pdfSeulement: true },
  { id: 'magazine', nom: 'Magazine', pdfSeulement: true },
  { id: 'strates', nom: 'Strates', pdfSeulement: true },
  { id: 'cadran', nom: 'Cadran', pdfSeulement: true },
  { id: 'ticket', nom: 'Ticket de caisse', pdfSeulement: true },
  { id: 'menu', nom: 'Carte de menu', pdfSeulement: true },
  { id: 'embarquement', nom: 'Billet de voyage', pdfSeulement: true },
  { id: 'plan', nom: 'Plan technique', pdfSeulement: true },
  { id: 'classeur', nom: 'Classeur', pdfSeulement: true },
  { id: 'planning', nom: 'Planning', pdfSeulement: true },
  { id: 'arbre', nom: 'L’arbre', pdfSeulement: true },
  { id: 'sentier', nom: 'Le sentier', pdfSeulement: true },
  { id: 'etoiles', nom: 'Nuit étoilée', pdfSeulement: true },
  { id: 'carnet', nom: 'Carnet collé', pdfSeulement: true },
  { id: 'retro', nom: 'Années 70', pdfSeulement: true }
];

// Un modèle « PDF seulement » ne se convertit pas en Word : le bouton Word du bloc « Exporter » le dit au lieu de proposer un fichier qui ne lui ressemblerait pas.
// Modèles « PDF seulement » que certains logiciels de tri des candidatures lisent mal même après remise en ordre du texte (titres espacés lettre par lettre,
// voir docs/VERIFICATION_LECTURE_PDF_2026-12-22.md). Pour eux, le bloc « Exporter » conseille le courriel ou la main propre. Mêmes identifiants en A4 et en A5.
var _PDF_MODELES_LECTURE_FRAGILE = ['journal', 'bento', 'affiche', 'riviere', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'embarquement', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro'];
function _pdfModeleLectureFragile(id) { return _PDF_MODELES_LECTURE_FRAGILE.indexOf(id) !== -1; }

function _pdfModeleSeulementPdf(id) {
  return _PDF_MODELES_COMPLET.some(function (m) { return m.id === id && m.pdfSeulement === true; });
}

// Taille d'un nom très grand : la plus grande qui tient dans la largeur (un nom très long reste lisible, sans dépasser de la page).
function _pdfCompletTailleNom(nom, largeur, coef, mini, maxi) {
  var plusLong = String(nom || '').trim().split(/\s+/).reduce(function (m, mot) { return Math.max(m, mot.length); }, 1);
  return Math.max(mini, Math.min(maxi, Math.floor(largeur / (plusLong * coef))));
}

// Le dé ne tire pas plus souvent un modèle sans Word parce qu'ils sont nombreux : leur part est fixe (celle qu'ils avaient à cinq modèles).
var _PDF_PART_PDF_DE_COMPLET = 1 / 3, _PDF_PART_PDF_DE_UNE_PAGE = 1 / 9;
// Un autre modèle que l'actuel, au hasard : d'abord la famille (avec ou sans Word), puis le modèle. seulementPdf : liste de « Une page ».
function _pdfTirerModeleComplet(actuel, hasard, seulementPdf) {
  var h = hasard || Math.random;
  var pdf = seulementPdf || h() < _PDF_PART_PDF_DE_COMPLET;
  var liste = _PDF_MODELES_COMPLET.filter(function (m) { return (m.pdfSeulement === true) === pdf && m.id !== actuel; });
  return liste.length ? liste[Math.floor(h() * liste.length)].id : '';
}

// Les modèles bâtis sur une idée de mise en page (fichier voisin, chargé avant ou après : on le lit au moment de s'en servir).
function _pdfCompletIdees() {
  if (typeof _PDF_COMPLET_IDEES !== 'undefined') { return _PDF_COMPLET_IDEES; }
  require('./cvPdfCompletModelesIllustres.js');   // ajoute les modèles illustrés à la même liste
  return require('./cvPdfCompletModelesIdees.js')._PDF_COMPLET_IDEES;
}

function _pdfModeleCompletConnu(id) {
  return _PDF_MODELES_COMPLET.some(function (m) { return m.id === id; });
}

// Les réglages d'ALLURE du CV d'une page (colonnes, bandeau, formes, place des dates, missions à la suite...) ne concernent pas ces modèles, qui ont la leur :
// ils sont retirés pour ce rendu seulement, la personne les retrouve intacts sur son CV d'une page. Le contenu, la couleur, la police et la taille du texte restent.
var _PDF_COMPLET_REGLAGES_PAGE = [
  'actionCote', 'adapterDatesCote', 'anneauPhoto', 'bandeauCompetencesCles', 'bandeauDisponibilite', 'bandeauEnTete', 'bandeauTeinte', 'barreProfil', 'barresFines',
  'blocsCompetencesEncadres', 'bordBandeau', 'bordBandeauSens', 'cadrePage', 'coinCouleur', 'coinsArrondis', 'colonneArche', 'colonneBordDroit', 'colonneForme',
  'colonneSens', 'colonneTeinte', 'colonneVague', 'colonnesInversees', 'compCoupe', 'compProDroite', 'compProDroiteAuto', 'couleurColonne', 'couleurFin',
  'couleurFondCompetences', 'couleurSecondaire', 'couleurTextePuces', 'couleursZones', 'creatifActif', 'datesAlignees', 'datesApresTitre', 'datesParRubrique',
  'degradeBandeau', 'dispositionCompetences', 'enteteBoost', 'enteteCentree', 'enteteLibre', 'enteteMin', 'enteteVague', 'filetHaut', 'fondColonnePleineHauteur',
  'fondColonnesEffet', 'formCertifsCoteACote', 'formationsAGauche', 'formationsLigne', 'formationsPleineLargeur', 'formeColonnes', 'formePuce', 'formesPuces',
  'infosCote', 'infosPlace', 'largeurColonneGauche', 'lectureGuidee', 'lieuDansMarge', 'lignesUneColonne', 'listesDeuxColonnes', 'logicielsAcoteFormations',
  'margePage', 'nomEmpattement', 'nomVertical', 'ordreColonnes', 'persoGaucheAuto', 'petitesUneLigne', 'photoForme', 'photoMedaillon', 'pilluleExperiences',
  'positionDates', 'positionDatesChoisie', 'positionDatesFormations', 'positionDatesPerso', 'rubriquePleineLargeur', 'separateurColonnes', 'separateurCompetences',
  'separateurExp', 'sobreCouleurs', 'styleBordures', 'styleCommun', 'styleCompetencesFamille', 'styleTitres', 'texteBandeau', 'texteFondColonnes', 'texteHors',
  'texteHorsPerso', 'titresCasse', 'titresEspaces', 'titresRuban', 'zonesLiees'
];

// Celui dont les rubriques vont chacune sur toute la largeur (titres en marge) ; les autres mettent langues et loisirs côte à côte.
var _PDF_COMPLET_BLOCS_DESSOUS = ['marge'];

function _pdfCompletModeleOptions(opts, id) {
  var o = Object.assign({}, opts);
  _PDF_COMPLET_REGLAGES_PAGE.forEach(function (cle) { delete o[cle]; });
  return Object.assign(o, {
    colonnes: 1, fondColonnes: 'aucun', degradeColonnes: 'aucun', creatifVariante: '', sobreVariante: '', iconesRubriques: false,
    // Les missions en liste, l'entreprise sous le poste, les dates à droite ; compétences puis qualités, chacune sur toute la largeur.
    formatExperiences: 'ameliore', styleProfessionnel: 'epure', stylePersonnel: 'epure', styleFormations: 'epure', styleCompetences: 'pastille', proCompDispo: 'sous',
    blocsCourts: _PDF_COMPLET_BLOCS_DESSOUS.indexOf(id) === -1 ? 'cote' : 'dessous'
  });
}

var _PDF_COMPLET_PALE = 'color-mix(in srgb, var(--cv) 10%, #fff)';
var _PDF_COMPLET_LARGEUR_COLONNE_MM = 62;

// Règles communes aux modèles « Complet ».
var _PDF_COMPLET_CSS_COMMUN =
  '.cv.cpm { position: relative; padding-bottom: 0; }' +
  '.cv.cpm .nom { font-weight: 800; line-height: 1.1; overflow-wrap: break-word; }' +
  '.cv.cpm .metier { font-size: calc(16px * var(--kh, 1)); text-transform: none; text-align: left; padding-top: 0; letter-spacing: 0; line-height: 1.25; }' +
  '.cv.cpm .photo-mq { object-fit: cover; border-radius: 50%; }' +
  '.cv.cpm h2 { border-bottom: 2px solid var(--cv); }' +
  '.cv.cpm .cplt-profil { margin: 0 0 2px; line-height: 1.55; overflow-wrap: break-word; }' +
  // Les compétences se suivent sur la largeur : deux fois moins de hauteur, le parcours commence plus haut.
  '.cv.cpm .pills-auto, .cv.cpm .pills-2col { display: block; } .cv.cpm .pills-auto > div, .cv.cpm .pills-2col > div { display: inline; }' +
  '.cv.cpm .pills-auto .pill, .cv.cpm .pills-2col .pill { display: inline-block; margin: 0 5px 5px 0; }';

// Les coordonnées : deux colonnes et non des éléments « à la suite », que le Word collait les uns aux autres.
function _pdfCompletCssCoord(id, place) {
  return '.cv.cpm-' + id + ' .cpm-tete .coord { display: grid; grid-template-columns: auto auto; justify-content: ' + (place || 'start') + '; column-gap: 24px; margin: 0; line-height: 1.7; }';
}
// Les coordonnées en liste, alignées à droite, sans les petits carrés.
function _pdfCompletCssCoordDroite(id) {
  return '.cv.cpm-' + id + ' .cpm-tete .coord { margin: 0; text-align: right; line-height: 1.6; } .cv.cpm-' + id + ' .cpm-tete .coord div::before { display: none; }';
}

// Colonne étroite (modèles « Colonne » et « Numéros ») : une chose par ligne.
function _pdfCompletCssColonneEnLignes(id) {
  var S = '.cv.cpm-' + id + ' .cpm-col ';
  return S + '.pills-2col, ' + S + '.pills-auto, ' + S + '.liste-2col, ' + S + '.paire { display: block; }' +
    S + '.pills-auto > div, ' + S + '.pills-2col > div { display: block; }' +
    S + '.pill { display: block; width: auto; background: none; color: inherit; padding: 0; margin: 0 0 4px; }' +
    S + '.pill.texte::after { content: ""; }' +
    S + '.meta, ' + S + '.lieu-gris { color: inherit; }';
}

// Une règle par modèle. « t » : couleur d'écriture sur la couleur choisie (blanche, ou foncée si la couleur est claire) ; « filet » : traits posés sur cette couleur.
var _PDF_COMPLET_CSS_MODELES = {
  bandeau: function (t, filet) {
    var S = '.cv.cpm-bandeau ';
    return S + '.cpm-tete { display: grid; grid-template-columns: 26mm 1fr; column-gap: 6mm; align-items: center; background: var(--cv); color: ' + t + '; padding: 9mm 14mm; min-height: 44mm; }' +
      S + '.cpm-tete.sans-photo { grid-template-columns: 1fr; }' +
      S + '.cpm-tete .photo-mq { width: 26mm; height: 26mm; margin: 0; border: 3px solid ' + filet + '; }' +
      S + '.cpm-tete .nom { color: ' + t + '; font-size: calc(30px * var(--kh, 1)); }' +
      S + '.cpm-tete .metier { color: ' + t + '; margin: 4px 0 7px; }' +
      _pdfCompletCssCoord('bandeau') +
      S + '.cpm-tete .coord div::before { background: ' + t + '; }' +
      S + '.corps { padding: 0 14mm; }';
  },
  colonne: function (t, filet) {
    var L = _PDF_COMPLET_LARGEUR_COLONNE_MM;
    var S = '.cv.cpm-colonne ';
    return '.cv.cpm-colonne-g::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: ' + L + 'mm; background: var(--cv); }' +
      S + '.corps.deux { display: grid; grid-template-columns: ' + L + 'mm 1fr; gap: 0; padding: 0; }' +
      S + '.cpm-col { position: relative; color: ' + t + '; padding: 10mm 6mm 6mm; }' +
      S + '.cpm-col .photo-mq { width: 30mm; height: 30mm; margin: 0 auto 5mm; border: 3px solid ' + filet + '; }' +
      S + '.cpm-col h2 { color: ' + t + '; border-bottom: 1px solid ' + filet + '; font-size: calc(var(--tt, 13px) * .93); }' +
      S + '.cpm-col .coord { margin: 0; }' +
      S + '.cpm-col .coord div::before { background: ' + t + '; }' +
      _pdfCompletCssColonneEnLignes('colonne') +
      S + '.cpm-principal { padding: 8mm 10mm 0 9mm; }' +
      S + '.cpm-principal .nom { color: var(--cv); font-size: calc(28px * var(--kh, 1)); }' +
      S + '.cpm-principal .metier { color: #48536a; margin: 2px 0 0; }';
  },
  filet: function () {
    var S = '.cv.cpm-filet ';
    return '.cv.cpm-filet, ' + S + '.nom, ' + S + '.metier, ' + S + 'h2, ' + S + '.item, ' + S + '.cplt-profil { font-family: Georgia, "Times New Roman", serif; }' +
      S + '.cpm-tete { display: block; margin: 0 66px; padding: 40px 0 12px; text-align: center; border-bottom: 1px solid var(--cv); }' +
      S + '.cpm-tete .photo-mq { width: 24mm; height: 24mm; margin: 0 auto 8px; display: block; }' +
      S + '.cpm-tete .nom { font-size: calc(32px * var(--kh, 1)); font-weight: 400; letter-spacing: .12em; text-transform: uppercase; text-align: center; }' +
      S + '.cpm-tete .metier { color: var(--cv); font-style: italic; text-align: center; margin: 5px 0; }' +
      _pdfCompletCssCoord('filet', 'center') +
      S + '.corps { padding: 0 66px; }' +
      S + 'h2 { display: flex; align-items: center; justify-content: center; gap: 14px; font-weight: 400; letter-spacing: .18em; border-bottom: 0; text-align: center; }' +
      // Les deux traits sont de vrais éléments : le Word ne reprend pas des traits posés en décor. « , suite » reste avant celui de droite.
      S + '.cpm-trait { flex: 1; height: 1px; background: #cfd6e4; } ' + S + '.cpm-trait.d { order: 2; } ' + S + 'h2 .cplt-suite { order: 1; margin-left: -10px; }' +
      S + '.rub-comp, ' + S + '.cplt-profil { text-align: center; }' +
      S + '.rub-comp .rub-sec > div { display: grid; grid-template-columns: 1fr 1fr 1fr; column-gap: 0; }' +
      S + '.rub-comp .pill { display: block; background: none; border-radius: 0; margin: 0 0 4px; padding: 0 10px; text-align: center; border-right: 1px solid var(--cv); } ' + S + '.rub-comp .pill:nth-child(3n), ' + S + '.rub-comp .pill:last-child { border-right: 0; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 30px 66px 8px; padding-bottom: 6px; border-bottom: 1px solid var(--cv); font-style: italic; font-size: 13px; }' +
      S + '.cplt-pied { display: block; left: 66px; right: 66px; text-align: center; } ' + S + '.cplt-pied b { margin-right: 14px; }';
  },
  frise: function () {
    var S = '.cv.cpm-frise ';
    return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin: 0 44px; padding: 38px 0 10px; border-bottom: 5px solid var(--cv); }' +
      S + '.cpm-tete .cpm-id { display: flex; align-items: center; gap: 16px; }' +
      S + '.cpm-tete .photo-mq { width: 24mm; height: 24mm; margin: 0; }' +
      S + '.cpm-tete .nom { font-size: calc(30px * var(--kh, 1)); } ' + S + '.cpm-tete .metier { color: var(--cv); }' +
      _pdfCompletCssCoordDroite('frise') +
      S + '.corps { padding: 0 44px; }' +
      // Le fil : les titres et les textes sont décalés, les années des expériences se rangent à gauche du trait.
      S + '.rub-sec > h2, ' + S + '.rub-sec > .cplt-profil, ' + S + '.rub-sec > div:not(.item), ' + S + '.rub-sec > .item { margin-left: 116px; }' +
      S + '.rub-sec > .item[data-exp] { position: relative; margin: 0 0 0 108px; padding: 0 0 13px 20px; border-left: 2px solid var(--cv); }' +
      S + '.item[data-exp] > .ligne { display: block; }' +
      S + '.item[data-exp] > .ligne > .dates { position: absolute; left: -110px; top: 1px; width: 96px; text-align: right; color: var(--cv); font-weight: 700; white-space: normal; }' +
      S + '.item[data-exp]::before { content: ""; position: absolute; left: -7px; top: 4px; width: 12px; height: 12px; box-sizing: border-box; border: 2px solid #fff; border-radius: 50%; background: var(--cv); }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 26px 44px 10px; padding-bottom: 5px; border-bottom: 3px solid var(--cv); font-weight: 700; font-size: 13px; }' +
      S + '.cplt-pied { left: 44px; right: 44px; }';
  },
  marge: function () {
    var S = '.cv.cpm-marge ';
    return S + '.cpm-tete { display: block; position: relative; margin: 0 44px; padding: 40px 0 14px 170px; min-height: 30mm; border-bottom: 1px solid #cfd6e4; }' +
      S + '.cpm-tete .photo-mq { position: absolute; left: 40px; top: 36px; width: 28mm; height: 28mm; margin: 0; }' +
      S + '.cpm-tete .nom { font-size: calc(36px * var(--kh, 1)); font-weight: 300; } ' + S + '.cpm-tete .nom b { font-weight: 800; }' +
      S + '.cpm-tete .metier { color: var(--cv); font-weight: 700; margin: 3px 0 7px; }' +
      _pdfCompletCssCoord('marge') +
      S + '.corps { padding: 0 44px; }' +
      // Les titres à gauche, le contenu à droite.
      S + '.rub-sec { position: relative; padding: 12px 0 6px 170px; min-height: 34px; border-bottom: 1px solid #e2e6ee; }' +
      S + 'h2 .cplt-suite { white-space: nowrap; }' +
      S + '.rub-sec > h2 { display: block; position: absolute; left: 0; top: 12px; width: 148px; margin: 0; padding: 0; border: 0; text-align: right; line-height: 1.3; }' +
      S + '.rub-comp .rub-sec > div { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }' +
      S + '.rub-comp .pill { display: block; background: none; padding: 0; margin: 0 0 2px; }' +
      S + '.cpm-repere { position: absolute; left: 44px; top: 22px; width: 148px; text-align: right; font-weight: 800; font-size: 22px; color: var(--cv); }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 30px 44px 10px 214px; padding-bottom: 5px; border-bottom: 1px solid #cfd6e4; font-size: 12px; color: #5b6678; } ' + S + '.cpm-haut b { color: var(--cv); }' +
      S + '.cplt-pied { left: 44px; right: 44px; }';
  },
  cartes: function () {
    var S = '.cv.cpm-cartes ';
    return '.cv.cpm-cartes { isolation: isolate; background: #f3f5f9; }' +
      '.cv.cpm-cartes::before { content: ""; position: absolute; left: 0; top: 0; right: 0; bottom: 0; background: #f3f5f9; z-index: -1; }' +
      S + '.cpm-tete { display: flex; align-items: center; gap: 18px; margin: 0 30px; margin-top: 22px; padding: 12px 22px; background: #fff; border-radius: 14px; border-left: 10px solid var(--cv); }' +
      S + '.cpm-tete .photo-mq { width: 24mm; height: 24mm; margin: 0; }' +
      S + '.cpm-tete .nom { font-size: calc(28px * var(--kh, 1)); } ' + S + '.cpm-tete .metier { color: var(--cv); font-weight: 700; margin: 3px 0 6px; }' +
      _pdfCompletCssCoord('cartes') +
      S + '.corps { padding: 0 30px; }' +
      S + '.rub-sec { background: #fff; border-radius: 12px; padding: 5px 16px; margin: 7px 0 0; }' +
      S + '.rub-sec > h2 { margin: 0 0 4px; border-bottom: 0; }' +
      // Une carte par expérience : la rubrique elle-même devient transparente.
      S + '.rub-exp .rub-sec { background: none; border-radius: 0; padding: 0; }' +
      S + '.rub-exp .rub-sec > h2 { margin: 4px 4px; }' +
      S + '.rub-exp .item[data-exp] { background: #fff; border-radius: 12px; border-top: 5px solid var(--cv); padding: 6px 16px 7px; margin: 0 0 7px; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 22px 30px 4px; padding: 9px 16px; background: #fff; border-radius: 10px; font-size: 13px; } ' + S + '.cpm-haut b { color: var(--cv); }' +
      S + '.cplt-pied { left: 30px; right: 30px; }';
  },
  debout: function (t) {
    var S = '.cv.cpm-debout ';
    return S + '.cpm-lisere { position: absolute; left: 0; top: 0; bottom: 0; width: 74px; background: var(--cv); color: ' + t + '; display: flex; align-items: center; justify-content: center; }' +
      S + '.cpm-lisere .nom, ' + S + '.cpm-lisere .cpm-vertical { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; font-size: 28px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: ' + t + '; }' +
      S + '.cpm-lisere i { position: absolute; left: 20px; bottom: 34px; width: 34px; height: 6px; background: ' + t + '; }' +
      S + '.cpm-tete { display: flex; justify-content: space-between; align-items: center; gap: 18px; margin: 0 44px 0 108px; padding: 42px 0 6px; }' +
      S + '.cpm-tete .metier { font-size: calc(27px * var(--kh, 1)); font-weight: 800; color: var(--cv); margin: 0 0 8px; }' +
      S + '.cpm-tete .photo-mq { width: 26mm; height: 26mm; margin: 0; }' +
      _pdfCompletCssCoord('debout') +
      S + '.corps { padding: 0 44px 0 108px; }' +
      S + 'h2 { background: ' + _PDF_COMPLET_PALE + '; padding: 4px 10px; border-bottom: 0; border-left: 6px solid var(--cv); }' +
      S + '.cpm-haut-vide { height: 40px; }' +
      S + '.cplt-pied { left: 108px; right: 44px; }';
  },
  numeros: function (t) {
    var S = '.cv.cpm-numeros ';
    return '.cv.cpm-numeros.cpm-p1::before { content: ""; position: absolute; right: 0; top: 150px; bottom: 0; width: 220px; background: ' + _PDF_COMPLET_PALE + '; }' +
      S + '.cpm-tete { display: flex; align-items: center; gap: 18px; height: 150px; box-sizing: border-box; padding: 24px 44px 16px; }' +
      S + '.cpm-mono { width: 88px; height: 88px; flex: 0 0 auto; background: var(--cv); color: ' + t + '; font-size: 32px; font-weight: 800; display: flex; align-items: center; justify-content: center; }' +
      S + '.cpm-tete .photo-mq { width: 88px; height: 88px; margin: 0; border-radius: 0; }' +
      S + '.cpm-tete .nom { font-size: calc(30px * var(--kh, 1)); } ' + S + '.cpm-tete .metier { color: var(--cv); font-weight: 700; margin-top: 4px; }' +
      S + '.corps.deux { display: grid; grid-template-columns: 1fr 220px; gap: 0; padding: 0; }' +
      S + '.cpm-principal { padding: 0 24px 0 44px; }' +
      S + '.cpm-col { position: relative; padding: 6px 20px; }' +
      S + '.cpm-col h2 { border-bottom: 0; font-size: calc(var(--tt, 13px) * .93); }' +
      S + '.cpm-col .coord { margin: 0; }' +
      _pdfCompletCssColonneEnLignes('numeros') +
      S + '.cpm-principal h2 { display: flex; align-items: center; gap: 9px; border-bottom: 0; }' +
      S + '.cpm-num { display: block; flex: 0 0 auto; width: 24px; height: 24px; line-height: 24px; text-align: center; background: var(--cv); color: ' + t + '; font-size: 13px; font-style: normal; letter-spacing: 0; }' +
      S + '.corps:not(.deux) { padding: 0 44px; }' +
      S + '.cpm-coin { position: absolute; right: 0; top: 0; width: 74px; height: 74px; background: var(--cv); color: ' + t + '; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 800; }' +
      S + '.cpm-haut { display: flex; gap: 10px; margin: 30px 120px 30px 44px; font-size: 12px; color: #5b6678; } ' + S + '.cpm-haut b { color: var(--cv); }' +
      S + '.cplt-pied { left: 44px; right: 44px; }' +
      '.cv.cpm-numeros.cpm-p1 .cplt-pied { right: 244px; }';
  },
  tableau: function (t) {
    var S = '.cv.cpm-tableau ';
    var trait = '#c9d2e2';
    return S + '.cpm-tete { display: grid; grid-template-columns: 1.3fr 1fr; gap: 0; padding: 0; align-items: stretch; margin: 0 44px; margin-top: 30px; border: 2px solid var(--cv); }' +
      S + '.cpm-tete > div { padding: 11px 18px; }' +
      S + '.cpm-tete > .cpm-id { display: flex; align-items: center; gap: 14px; background: var(--cv); color: ' + t + '; }' +
      S + '.cpm-tete .photo-mq { width: 22mm; height: 22mm; margin: 0; flex: 0 0 auto; }' +
      S + '.cpm-tete .nom { color: ' + t + '; font-size: calc(26px * var(--kh, 1)); } ' + S + '.cpm-tete .metier { color: ' + t + '; margin-top: 4px; }' +
      S + '.cpm-tete .coord { margin: 0; line-height: 1.6; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
      S + '.corps { padding: 0 44px; }' +
      // Tout est rangé dans des cases.
      S + 'h2 { background: var(--cv); color: ' + t + '; padding: 4px 10px; margin: 8px 0 0; border: 0; }' +
      S + '.cplt-profil { border: 1px solid ' + trait + '; border-top: 0; margin: 0; padding: 6px 10px; }' +
      S + '.rub-sec > div:not(.item):not(.cplt-profil) { border: 1px solid ' + trait + '; border-top: 0; padding: 4px 10px; }' +
      S + '.rub-comp .rub-sec > div { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: 0; border-right: 0; border-bottom: 0; }' +
      S + '.rub-comp .pill { display: block; margin: 0; padding: 3px 8px; background: none; border-radius: 0; border-right: 1px solid ' + trait + '; border-bottom: 1px solid ' + trait + '; }' +
      S + '.rub-sec > .item { margin: 0; padding: 6px 10px; border: 1px solid ' + trait + '; border-top: 0; }' +
      S + '.rub-sec > .item[data-exp] { position: relative; padding: 7px 12px 8px 134px; background: linear-gradient(to right, ' + _PDF_COMPLET_PALE + ' 0, ' + _PDF_COMPLET_PALE + ' 118px, transparent 118px); }' +
      S + '.item[data-exp] > .ligne { display: block; }' +
      S + '.item[data-exp] > .ligne > .dates { position: absolute; left: 10px; top: 7px; width: 100px; color: var(--cv); font-weight: 700; white-space: normal; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 26px 44px 6px; padding: 6px 12px; background: ' + _PDF_COMPLET_PALE + '; border: 1px solid var(--cv); font-size: 13px; } ' + S + '.cpm-haut b { color: var(--cv); }' +
      S + '.cplt-pied { left: 44px; right: 44px; }';
  },
  affiche: function (t) {
    var S = '.cv.cpm-affiche ';
    var encre = '#101216';
    return '.cv.cpm-affiche { isolation: isolate; overflow: hidden; }' +
      // Le grand disque en dégradé qui sort de la page : un décor de la page 1 seulement (le texte ne passe jamais sur un anneau).
      '.cv.cpm-affiche.cpm-p1::before { content: ""; position: absolute; right: -150px; top: -150px; width: 540px; height: 540px; border-radius: 50%; z-index: -1; background: radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--cv) 22%, #fff), color-mix(in srgb, var(--cv) 52%, #fff) 55%, color-mix(in srgb, var(--cv) 80%, #fff)); }' +
      S + '.cpm-tete { display: block; position: relative; padding: 36px 52px 0; }' +
      S + '.cpm-tete .nom { font-weight: 900; line-height: .86; letter-spacing: -.05em; text-transform: uppercase; color: ' + encre + '; }' +
      S + '.cpm-tete .metier { font-size: calc(34px * var(--kh, 1)); font-weight: 300; color: var(--cv); margin: 22px 0 0; letter-spacing: -.01em; }' +
      S + '.cpm-tete .photo-mq { position: absolute; right: 56px; top: calc(var(--tete-bas, 293px) + 10px); width: 27mm; height: 27mm; margin: 0; border: 6px solid #fff; box-shadow: 0 4px 16px rgba(0,0,0,.18); z-index: 2; }' +
      S + '.corps.deux { display: grid; grid-template-columns: 188px 1fr; column-gap: 30px; padding: 20px 52px 0; }' +
      S + '.cpm-col h2 { border: 0; border-top: 3px solid ' + encre + '; padding-top: 6px; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: ' + encre + '; }' +
      S + '.cpm-col .coord { margin: 0; }' +
      _pdfCompletCssColonneEnLignes('affiche') +
      S + '.cpm-principal h2 { border: 0; border-top: 3px solid ' + encre + '; padding-top: 6px; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: ' + encre + '; }' +
      S + '.cplt-profil { font-style: italic; font-size: 14.5px; max-width: 360px; }' +
      // La photo ronde (27 mm) est juste sous l'en-tête (le métier ne passe jamais dessous) et une place lui est gardée en haut à droite du texte, qui l'entoure
      // (« Profil » et les compétences passaient sous la photo, 25/12/2026).
      // --tete-bas (bas de l'en-tête) est posé après le dessin (cvPdfPanneauReglages.js).
      '.cv.cpm-affiche.cpm-p1:has(.cpm-tete .photo-mq) .cpm-principal::before { content: ""; float: right; width: 126px; height: 114px; }' +
      // Les années en très gros, à gauche du texte.
      S + '.rub-sec > .item[data-exp] { position: relative; padding-left: 112px; }' +
      S + '.item[data-exp] > .ligne { display: block; }' +
      S + '.item[data-exp] > .ligne > .dates { position: absolute; left: 0; top: -2px; width: 100px; font-size: 22px; font-weight: 800; letter-spacing: -.02em; line-height: 1.05; color: var(--cv); white-space: normal; }' +
      S + '.corps:not(.deux) { padding: 0 52px; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 30px 52px 12px; padding: 0 0 7px 14px; border-left: 8px solid var(--cv); font-size: 12px; letter-spacing: .2em; text-transform: uppercase; font-weight: 800; color: ' + encre + '; } ' + S + '.cpm-haut span { font-weight: 400; color: #4a5160; }' +
      S + '.cplt-pied { left: 52px; right: 52px; }';
  },
  journal: function () {
    var S = '.cv.cpm-journal ';
    var encre = '#1d1b18';
    return '.cv.cpm-journal, ' + S + '.nom, ' + S + '.metier, ' + S + '.item, ' + S + '.cplt-profil, ' + S + '.coord, ' + S + '.pill { font-family: Georgia, "Times New Roman", serif; }' +
      S + '.cpm-tete { display: block; padding: 34px 46px 0; }' +
      S + '.cpm-regle { height: 5px; border-top: 4px solid ' + encre + '; border-bottom: 1px solid ' + encre + '; }' +
      S + '.cpm-regle2 { height: 6px; border-top: 1px solid ' + encre + '; border-bottom: 3px double ' + encre + '; }' +
      S + '.cpm-tete .nom { text-align: center; font-weight: 700; letter-spacing: -.02em; text-transform: uppercase; line-height: 1.02; margin: 14px 0 10px; color: ' + encre + '; }' +
      S + '.cpm-une { display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; align-items: center; padding: 16px 0 14px; border-bottom: 1px solid ' + encre + '; }' +
      S + '.cpm-une .metier { font-size: calc(46px * var(--kh, 1)); font-weight: 700; line-height: 1.02; letter-spacing: -.02em; color: ' + encre + '; margin: 0; }' +
      S + '.cpm-une-droite { display: flex; align-items: center; gap: 14px; }' +
      S + '.cpm-une-droite .photo-mq { width: 26mm; height: 26mm; margin: 0; flex: 0 0 auto; }' +
      S + '.cpm-une .coord { margin: 0; border-left: 5px solid var(--cv); padding-left: 14px; line-height: 1.7; font-family: Arial, sans-serif; font-size: 12.5px; }' +
      S + '.corps.deux { display: grid; grid-template-columns: 1fr 206px; column-gap: 22px; padding: 0 46px; }' +
      S + '.cpm-principal { padding: 0; }' +
      S + '.cpm-col { position: relative; margin-top: 14px; padding: 12px 15px 4px; background: color-mix(in srgb, var(--cv) 11%, #fff); font-family: Arial, sans-serif; }' +
      S + 'h2 { border: 0; border-bottom: 2px solid var(--cv); padding-bottom: 5px; font-family: Arial, sans-serif; font-size: 10.5px; letter-spacing: .18em; text-transform: uppercase; color: var(--cv); }' +
      _pdfCompletCssColonneEnLignes('journal') +
      S + '.cpm-col h2 { margin: 14px 0 6px; }' +
      S + '.cpm-principal .rub-sec:first-child { margin-top: 14px; }' +
      // Le chapô : le profil, en italique, avec une lettrine.
      S + '.cplt-profil { font-style: italic; font-size: 16px; line-height: 1.4; }' +
      S + '.cplt-profil::first-letter { float: left; font-size: 54px; line-height: .85; padding: 4px 7px 0 0; font-weight: 700; font-style: normal; color: var(--cv); }' +
      S + '.corps:not(.deux) { padding: 0 46px; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 30px 46px 10px; padding: 7px 0; border-top: 4px solid ' + encre + '; border-bottom: 1px solid ' + encre + '; font-family: Arial, sans-serif; font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; font-weight: 700; }' +
      S + '.cplt-pied { left: 46px; right: 46px; }';
  },
  bento: function (t) {
    var S = '.cv.cpm-bento ';
    var ombre = '0 8px 22px rgba(35,50,90,.10)';
    return '.cv.cpm-bento { isolation: isolate; }' +
      '.cv.cpm-bento::before { content: ""; position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: -1; background: linear-gradient(135deg, #eef1f7, #e3e8f2); }' +
      // Pas de marge du haut sur l'en-tête : elle sortait de la page (fusion des marges) et la poussait de 26 px, d'où une 2e page blanche à l'impression.
      S + '.cpm-tete { display: grid; grid-template-columns: 1.75fr 1fr; gap: 12px; margin: 0 28px; padding: 0; }' +
      S + '.cpm-nomtuile { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; min-height: 168px; padding: 24px 26px 22px; border-radius: 24px; color: ' + t + '; background: linear-gradient(140deg, var(--cv), color-mix(in srgb, var(--cv) 55%, #1b1b3a)); box-shadow: ' + ombre + '; }' +
      S + '.cpm-nomtuile::after { content: ""; position: absolute; right: -60px; top: -60px; width: 210px; height: 210px; border-radius: 50%; background: rgba(255,255,255,.14); }' +
      S + '.cpm-nomtuile::before { content: ""; position: absolute; right: 56px; top: 90px; width: 100px; height: 100px; border-radius: 50%; background: rgba(255,255,255,.10); }' +
      S + '.cpm-nomtuile > * { position: relative; z-index: 1; }' +
      S + '.cpm-nomtuile .photo-mq { width: 20mm; height: 20mm; margin: 0 0 14px; border: 4px solid rgba(255,255,255,.85); }' +
      S + '.cpm-nomtuile .nom { color: ' + t + '; font-size: calc(34px * var(--kh, 1)); font-weight: 800; line-height: 1; letter-spacing: -.03em; }' +
      S + '.cpm-nomtuile .metier { color: ' + t + '; font-weight: 300; font-size: calc(19px * var(--kh, 1)); margin-top: 8px; }' +
      S + '.cpm-coordtuile { display: flex; flex-direction: column; justify-content: center; padding: 16px 20px; border-radius: 24px; background: #fff; box-shadow: ' + ombre + '; }' +
      S + '.cpm-coordtuile .coord { margin: 0; line-height: 1.7; }' +
      S + '.corps { padding: 0 28px; }' +
      S + '.rub-sec { background: #fff; border-radius: 20px; padding: 12px 18px 8px; margin: 12px 0 0; box-shadow: ' + ombre + '; }' +
      S + 'h2 { border: 0; margin: 0 0 6px; font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--cv); }' +
      S + '.rub-sec[data-rub="Profil"] { background: color-mix(in srgb, var(--cv) 13%, #fff); }' +
      S + '.cplt-profil { font-style: italic; font-size: 14.5px; }' +
      S + '.rub-comp { display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; }' +
      S + '.pill { background: color-mix(in srgb, var(--cv) 16%, #fff); color: #1d1d1f; }' +
      // Une tuile par expérience, deux par ligne.
      S + '.rub-exp .rub-sec { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: none; border-radius: 0; box-shadow: none; padding: 0; }' +
      S + '.rub-exp .rub-sec > h2 { grid-column: 1 / -1; margin: 12px 4px 0; }' +
      S + '.rub-exp .item[data-exp] { margin: 0; padding: 12px 16px 10px; background: #fff; border-radius: 20px; border-top: 5px solid var(--cv); box-shadow: ' + ombre + '; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 24px 28px 0; padding: 10px 18px; background: #fff; border-radius: 16px; box-shadow: ' + ombre + '; font-size: 13px; } ' + S + '.cpm-haut b { color: var(--cv); }' +
      S + '.cplt-pied { left: 28px; right: 28px; }';
  },
  riviere: function (t) {
    var S = '.cv.cpm-riviere ';
    // Le tracé de la rivière : une onde douce qui se répète toute seule vers le bas (un masque, pour que la couleur choisie la remplisse).
    var chemin = "M30,-100 C14,-50 14,-50 30,0 C46,50 46,50 30,100 C14,150 14,150 30,200 C46,250 46,250 30,300";
    var onde = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'200\' viewBox=\'0 0 60 200\'%3E%3Cpath d=\'' + chemin + '\' fill=\'none\' stroke=\'%23000\' stroke-opacity=\'.2\' stroke-width=\'34\'/%3E%3Cpath d=\'' + chemin + '\' fill=\'none\' stroke=\'%23000\' stroke-width=\'6\'/%3E%3C/svg%3E")';
    var ombre = '0 6px 18px color-mix(in srgb, var(--cv) 28%, transparent)';
    var encre = 'color-mix(in srgb, var(--cv) 55%, #000)';
    return '.cv.cpm-riviere { isolation: isolate; }' +
      '.cv.cpm-riviere::before { content: ""; position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: -1; background: linear-gradient(180deg, #f6fbfd 0%, color-mix(in srgb, var(--cv) 11%, #fff) 100%); }' +
      S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin: 0; padding: 40px 50px 4px; background: none; }' +
      S + '.cpm-id { display: flex; align-items: center; gap: 18px; min-width: 0; }' +
      S + '.cpm-id .photo-mq { width: 26mm; height: 26mm; margin: 0; flex: none; border: 4px solid #fff; box-shadow: ' + ombre + '; }' +
      S + '.cpm-tete .nom { color: ' + encre + '; font-size: calc(48px * var(--kh, 1)); font-weight: 800; line-height: .98; letter-spacing: -.035em; }' +
      S + '.cpm-tete .metier { color: #1d2433; font-size: calc(19px * var(--kh, 1)); font-weight: 300; letter-spacing: .07em; text-transform: uppercase; margin-top: 8px; }' +
      S + '.cpm-coordriv { flex: none; max-width: 230px; text-align: right; } ' + S + '.cpm-coordriv .coord { margin: 0; line-height: 1.6; }' +
      S + '.corps { padding: 0 50px; }' +
      S + 'h2 { position: relative; z-index: 1; border: 0; margin: 18px 0 8px; font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: ' + encre + '; }' +
      S + '.rub-sec[data-rub="Profil"] h2 { margin-top: 12px; }' +
      S + '.cplt-profil { font-size: 14px; line-height: 1.5; font-style: italic; }' +
      // Les étapes (expériences, formations) : une carte à gauche, la suivante à droite, posées de part et d'autre de la rivière.
      S + '.rub-sec:has(> .item) { position: relative; display: grid; grid-template-columns: 1fr 1fr; column-gap: 88px; align-items: start; isolation: isolate; }' +
      S + '.rub-sec:has(> .item) > h2 { grid-column: 1 / -1; }' +
      S + '.rub-sec:has(> .item)::before { content: ""; position: absolute; left: 50%; margin-left: -30px; width: 60px; top: 34px; bottom: 6px; z-index: -1; background: var(--cv); -webkit-mask-image: ' + onde + '; mask-image: ' + onde + '; -webkit-mask-size: 60px 200px; mask-size: 60px 200px; -webkit-mask-repeat: repeat-y; mask-repeat: repeat-y; }' +
      S + '.rub-sec > .item { position: relative; box-sizing: border-box; min-width: 0; margin: 0 0 16px; padding: 12px 14px 10px; background: rgba(255,255,255,.93); border-radius: 16px; border-top: 5px solid var(--cv); box-shadow: ' + ombre + '; }' +
      S + '.rub-sec > .item:nth-of-type(even) { margin-top: 46px; }' +
      S + '.rub-sec > .item::before { content: ""; position: absolute; top: 24px; width: 44px; height: 3px; background: var(--cv); right: -44px; }' +
      S + '.rub-sec > .item:nth-of-type(even)::before { right: auto; left: -44px; }' +
      S + '.rub-sec > .item::after { content: ""; position: absolute; top: 14px; right: -56px; width: 24px; height: 24px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 5px solid var(--cv); }' +
      S + '.rub-sec > .item:nth-of-type(even)::after { right: auto; left: -56px; }' +
      // Les compétences sont des galets au bord de l'eau ; langues et centres d'intérêt, de simples cartes.
      S + '.rub-comp { display: grid; grid-template-columns: 1fr 1fr; column-gap: 14px; }' +
      S + '.pill { background: #fff; border: 2px solid var(--cv); color: #1d1d1f; font-weight: 600; padding: 3px 11px; box-shadow: 0 3px 8px color-mix(in srgb, var(--cv) 22%, transparent); }' +
      S + '.rub-sec:not(:has(> .item)):not(:has(.pill)):not([data-rub="Profil"]) { background: rgba(255,255,255,.75); border-radius: 14px; padding: 4px 14px 8px; margin-top: 12px; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; gap: 12px; margin: 30px 50px 6px; padding-bottom: 8px; border-bottom: 3px solid var(--cv); font-size: 13px; } ' + S + '.cpm-haut b { color: ' + encre + '; font-size: 16px; }' +
      S + '.cplt-pied { left: 50px; right: 50px; }';
  },
  metro: function (t) {
    var S = '.cv.cpm-metro ';
    var noir = '#1d1d1f';
    return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin: 0 44px; padding: 32px 0 12px; background: none; border-bottom: 6px solid ' + noir + '; }' +
      S + '.cpm-id { display: flex; align-items: center; gap: 16px; min-width: 0; }' +
      S + '.cpm-id .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
      S + '.cpm-tete .nom { color: ' + noir + '; font-size: calc(46px * var(--kh, 1)); font-weight: 800; line-height: 1; letter-spacing: -.03em; }' +
      S + '.cpm-tete .metier { color: ' + noir + '; font-size: calc(17px * var(--kh, 1)); letter-spacing: .04em; margin-top: 5px; }' +
      S + '.cpm-coordm { flex: none; max-width: 240px; text-align: right; } ' + S + '.cpm-coordm .coord { margin: 0; line-height: 1.6; }' +
      S + '.corps { padding: 0 44px; }' +
      // Chaque rubrique est une ligne de métro, de sa couleur (tirée de la couleur choisie).
      S + '.rub-sec { position: relative; margin: 36px 0 0; --lg: #444; }' +
      S + '.rub-sec[data-rub^="Exp"] { --lg: var(--cv); }' +
      S + '.rub-sec[data-rub="Formations"] { --lg: color-mix(in srgb, var(--cv) 50%, #b86e00); }' +
      S + '.rub-sec[data-rub^="Comp"] { --lg: color-mix(in srgb, var(--cv) 55%, #222); }' +
      S + '.rub-sec[data-rub$="portementales"] { --lg: color-mix(in srgb, var(--cv) 45%, #6b2d7a); }' +
      S + 'h2 { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 8px; padding: 3px 14px 3px 5px; border: 0; border-radius: 999px; background: var(--lg); color: #fff; font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }' +
      S + '.rub-sec[data-rub^="Exp"] h2 { color: ' + t + '; }' +
      S + 'h2::before { content: ""; flex: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; }' +
      S + '.rub-sec[data-rub="Profil"] { display: flex; align-items: baseline; gap: 14px; margin-top: 16px; padding: 10px 20px; border-radius: 24px; background: ' + noir + '; color: #fff; }' +
      S + '.rub-sec[data-rub="Profil"] h2 { margin: 0; padding: 0; background: none; color: rgba(255,255,255,.7); } ' + S + '.rub-sec[data-rub="Profil"] h2::before { display: none; }' +
      S + '.cplt-profil { margin: 0; font-size: 13.5px; line-height: 1.45; color: #fff; }' +
      // Les stations : trois par rangée, le rail passe derrière.
      S + '.rub-sec:has(> .item) { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }' +
      S + '.rub-sec:has(> .item) > h2 { grid-column: 1 / -1; justify-self: start; margin-bottom: 14px; }' +
      S + '.rub-sec > .item { position: relative; min-width: 0; margin: 0; padding: 36px 16px 8px 0; }' +
      S + '.rub-sec > .item::before { content: ""; position: absolute; left: 0; right: 0; top: 8px; height: 8px; background: var(--lg); }' +
      S + '.rub-sec > .item::after { content: ""; position: absolute; left: 0; top: 0; width: 24px; height: 24px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 6px solid var(--lg); }' +
      S + '.rub-sec > .item .ligne { display: flex; flex-direction: column-reverse; gap: 1px; }' +
      S + '.rub-sec > .item .ligne b { font-size: 15.5px; line-height: 1.15; }' +
      S + '.rub-sec > .item .dates { font-size: 11px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; color: color-mix(in srgb, var(--lg) 70%, #000); }' +
      // Les savoir-être : des stations sur un rail.
      S + '.rub-comp { display: grid; grid-template-columns: 1fr 1fr; column-gap: 26px; }' +
      S + '.rub-sec:has(.pill) > div { display: flex; flex-wrap: wrap; gap: 0 22px; }' +
      S + '.pill { position: relative; margin: 0 0 8px; padding: 26px 0 0; background: none; color: #1d1d1f; font-weight: 700; font-size: 12.5px; }' +
      S + '.pill::before { content: ""; position: absolute; left: 0; right: -22px; top: 8px; height: 6px; background: var(--lg); }' +
      S + '.pill::after { content: ""; position: absolute; left: 0; top: 3px; width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 5px solid var(--lg); }' +
      // Langues et centres d'intérêt : des correspondances.
      S + '.rub-sec:not(:has(> .item)):not(:has(.pill)):not([data-rub="Profil"]) { margin-top: 22px; padding: 8px 16px 10px; border: 3px solid ' + noir + '; border-radius: 14px; }' +
      S + '.rub-sec:not(:has(> .item)):not(:has(.pill)):not([data-rub="Profil"]) > h2 { display: block; padding: 0; margin: 0 0 3px; background: none; color: ' + noir + '; font-size: 10.5px; letter-spacing: .16em; }' +
      S + '.rub-sec:not(:has(> .item)):not(:has(.pill)):not([data-rub="Profil"]) > h2::before { content: "Correspondance : "; display: inline; width: auto; height: auto; background: none; font-weight: 600; }' +
      S + '.cpm-haut { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin: 30px 44px 0; padding-bottom: 8px; border-bottom: 6px solid ' + noir + '; font-size: 13px; } ' + S + '.cpm-haut b { font-size: 20px; letter-spacing: -.02em; }' +
      S + '.cplt-pied { left: 44px; right: 44px; }';
  },
  oblique: function (t) {
    var S = '.cv.cpm-oblique ';
    // Le bandeau grandit avec son contenu et le côté droit du biais reste à 68 px du bas : une coordonnée ne tombe jamais sous la découpe (vu le 25/12).
    return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; min-height: 200px; box-sizing: border-box; padding: 30px 44px 70px; background: var(--cv); color: ' + t + '; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 68px), 0 100%); }' +
      S + '.cpm-tete .cpm-id { display: flex; align-items: center; gap: 16px; }' +
      S + '.cpm-tete .photo-mq { width: 25mm; height: 25mm; margin: 0; }' +
      S + '.cpm-tete .nom { color: ' + t + '; font-size: calc(32px * var(--kh, 1)); } ' + S + '.cpm-tete .metier { color: ' + t + '; margin-top: 5px; }' +
      _pdfCompletCssCoordDroite('oblique') +
      S + '.corps { padding: 0 44px; }' +
      // Un bloc à la largeur de son texte (et non « en ligne ») : le Word garde ainsi la marge du ruban après le titre.
      S + 'h2 { display: block; width: max-content; max-width: 100%; box-sizing: border-box; background: var(--cv); color: ' + t + '; padding: 4px 34px 4px 12px; border: 0; clip-path: polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%); }' +
      S + '.cpm-coin { position: absolute; left: 0; top: 0; box-sizing: border-box; min-width: 330px; height: 64px; padding: 20px 56px 0 44px; background: var(--cv); color: ' + t + '; font-weight: 800; font-size: 17px; white-space: nowrap; clip-path: polygon(0 0, 100% 0, 84% 100%, 0 100%); }' +
      // Le métier un peu plus bas que le nom : sur la même ligne, le Word l'écrivait en blanc sur blanc.
      S + '.cpm-haut { display: block; text-align: right; height: 80px; box-sizing: border-box; padding: 50px 44px 0; font-size: 12px; color: #5b6678; }' +
      S + '.cplt-pied { left: 44px; right: 44px; }';
  }
};

// Ordre du texte dans le PDF (lecture par les logiciels de tri) : Chrome écrit le texte dans l'ordre de dessin, pas dans l'ordre de la page.
// Les éléments positionnés sont dessinés après tout le reste, d'où des titres séparés de leur contenu et un nom écrit en dernier.
// Ces règles remettent les blocs dans l'ordre de la page SANS changer le dessin (vérifié image contre image, voir docs/VERIFICATION_LECTURE_PDF_2026-12-22.md).
var _PDF_COMPLET_ORDRE = {
  journal: '.cv.cpm-journal .rub-sec, .cv.cpm-journal .cplt-profil { isolation: isolate; }',
  affiche: '.cv.cpm-affiche .rub-sec { isolation: isolate; } .cv.cpm-affiche .cpm-col { position: relative; }',
  riviere: '.cv.cpm-riviere h2 { z-index: auto; }',
  // Bento : le nom, les coordonnées et chaque carte sont dessinés dans l'ordre de la page ; les deux ronds de la tuile du nom passent derrière son texte.
  bento: '.cv.cpm-bento .cpm-nomtuile { isolation: isolate; } .cv.cpm-bento .cpm-nomtuile::before, .cv.cpm-bento .cpm-nomtuile::after { z-index: -1; } .cv.cpm-bento .cpm-nomtuile > * { position: static; z-index: auto; }' +
    ' .cv.cpm-bento .cpm-coordtuile, .cv.cpm-bento .rub-sec, .cv.cpm-bento .cpm-haut { isolation: isolate; }',
  // Les repères posés à côté d'une expérience (chiffre, numéro, étiquette) restent lus avec elle.
  durees: '.cv.cpm-durees .rub-sec > .item { isolation: isolate; }',
  dictionnaire: '.cv.cpm-dictionnaire .rub-sec > .item { isolation: isolate; }',
  elements: '.cv.cpm-elements .rub-sec > .item { isolation: isolate; }',
  faces: '.cv.cpm-faces .rub-sec { isolation: isolate; } .cv.cpm-faces .rub-sec > .item { isolation: isolate; }',
  magazine: '.cv.cpm-magazine .rub-sec { isolation: isolate; }',
  cadran: '.cv.cpm-cadran .item { isolation: isolate; }',
  embarquement: '.cv.cpm-embarquement .item { isolation: isolate; }',
  classeur: '.cv.cpm-classeur .rub-sec { isolation: isolate; } .cv.cpm-classeur .rub-sec > .item { isolation: isolate; }'
};

function _pdfCompletCssModele(id, texte) {
  var clair = texte === '#1b1b1b';   // couleur choisie claire : les traits posés dessus sont sombres, pas blancs
  var filet = clair ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.6)';
  // Les rappels des pages suivantes écrivent sur la couleur choisie : même couleur de texte que la page 1.
  var suites = '.cv.cpm .cplt-haut:not(.cplt-c), .cv.cpm .cplt-bande { color: ' + texte + '; } .cv.cpm .cplt-bande .ini { border-color: ' + texte + '; }';
  var propre = _PDF_COMPLET_CSS_MODELES[id] || _pdfCompletIdees()[id].css;
  return _PDF_COMPLET_CSS_COMMUN + suites + propre(texte, filet) + (_PDF_COMPLET_ORDRE[id] || '');
}

// Le haut des pages suivantes, propre à chaque modèle. Le nom, le métier et les initiales sont posés par le découpage en pages (data-cpm).
// « Bandeau » et « Colonne » gardent les deux allures du découpage (bandeau, fine bande) et n'en ont pas besoin.
var _PDF_COMPLET_RAPPEL = '<div class="cpm-haut"><b data-cpm="nom"></b><span data-cpm="metier"></span></div>';
var _PDF_COMPLET_SUITES = {
  filet: _PDF_COMPLET_RAPPEL, frise: _PDF_COMPLET_RAPPEL, cartes: _PDF_COMPLET_RAPPEL, tableau: _PDF_COMPLET_RAPPEL,
  marge: '<div class="cpm-repere" data-cpm="ini"></div>' + _PDF_COMPLET_RAPPEL,
  debout: '<div class="cpm-lisere"><span class="cpm-vertical" data-cpm="nom"></span><i></i></div><div class="cpm-haut-vide"></div>',
  numeros: '<div class="cpm-coin" data-cpm="ini"></div>' + _PDF_COMPLET_RAPPEL,
  oblique: '<div class="cpm-coin" data-cpm="nom"></div><div class="cpm-haut"><span data-cpm="metier"></span></div>',
  journal: _PDF_COMPLET_RAPPEL, bento: _PDF_COMPLET_RAPPEL, affiche: _PDF_COMPLET_RAPPEL, riviere: _PDF_COMPLET_RAPPEL, metro: _PDF_COMPLET_RAPPEL,
  durees: _PDF_COMPLET_RAPPEL, dictionnaire: _PDF_COMPLET_RAPPEL, elements: _PDF_COMPLET_RAPPEL, faces: _PDF_COMPLET_RAPPEL, galerie: _PDF_COMPLET_RAPPEL,
  magazine: _PDF_COMPLET_RAPPEL, strates: _PDF_COMPLET_RAPPEL, cadran: _PDF_COMPLET_RAPPEL, ticket: _PDF_COMPLET_RAPPEL, menu: _PDF_COMPLET_RAPPEL,
  embarquement: _PDF_COMPLET_RAPPEL, plan: _PDF_COMPLET_RAPPEL, classeur: _PDF_COMPLET_RAPPEL, planning: _PDF_COMPLET_RAPPEL,
  arbre: _PDF_COMPLET_RAPPEL, sentier: _PDF_COMPLET_RAPPEL, etoiles: _PDF_COMPLET_RAPPEL, carnet: _PDF_COMPLET_RAPPEL, retro: _PDF_COMPLET_RAPPEL
};

// b : les briques du gabarit commun (voir l'appel dans _pdfConstruireMaquette).
function _pdfCompletModeleAssembler(id, b) {
  var photo = b.photo || '';
  var profil = b.accroche ? '<div class="rub-sec" data-rub="Profil">' + b.titreH2('Profil', 'Profil') + '<div class="cplt-profil">' + b.ed('accroche', b.accroche) + '</div></div>' : '';
  var nom = '<div class="nom">' + b.ed('nom', b.nomComplet) + '</div>';
  var metier = '<div class="metier">' + b.ed('metier', b.metier) + '</div>';
  var coord = '<div class="coord">' + b.coordHtml + '</div>';
  var classes = b.classes.concat(['cpm', 'cpm-' + id]);
  var suite = _PDF_COMPLET_SUITES[id] ? '<template class="cpm-suite">' + _PDF_COMPLET_SUITES[id] + '</template>' : '';
  var rendre = function (contenu) {
    return { pageHtml: '<div class="' + classes.join(' ') + '">' + contenu + suite + '</div>', css: _pdfCompletCssModele(id, b.texteSurCouleur) };
  };

  var idee = _pdfCompletIdees()[id];
  if (idee) { return rendre(idee.assembler(b, { photo: photo, metier: metier, coord: coord, profil: profil, tailleNom: _pdfCompletTailleNom, classes: classes })); }

  if (id === 'bento') {
    var corpsBento = b.corps.replace(/^<div class="corps"[^>]*>/, function () { return '<div class="corps">' + profil; });
    return rendre('<div class="tete cpm-tete"><div class="cpm-nomtuile">' + photo + nom + metier + '</div><div class="cpm-coordtuile">' + coord + '</div></div>' + corpsBento);
  }

  if (id === 'riviere' || id === 'metro') {
    var corpsLigne = b.corps.replace(/^<div class="corps"[^>]*>/, function () { return '<div class="corps">' + profil; });
    var coordCls = id === 'riviere' ? 'cpm-coordriv' : 'cpm-coordm';
    return rendre('<div class="tete cpm-tete"><div class="cpm-id">' + photo + '<div>' + nom + metier + '</div></div><div class="' + coordCls + '">' + coord + '</div></div>' + corpsLigne);
  }

  if (id === 'colonne' || id === 'numeros' || id === 'affiche' || id === 'journal') {
    var f = b.blocs;
    var cote = (id === 'colonne' ? photo : '') + (id === 'journal' ? '' : '<h2><span>Contact</span></h2>' + coord) + f.comp() + f.langues() + f.logi() + f.centres() + f.infos();
    var formations = f.form() + f.certifs();
    var principal = profil + (b.compHaut ? f.pro() : '') + (b.formAvant ? formations + f.exp() : f.exp() + formations) + (b.compHaut ? '' : f.pro()) + f.engagements();
    var colCote = '<div class="cpm-col">' + cote + '</div>';
    if (id === 'affiche' || id === 'journal') {
      classes.push('cpm-p1');   // le décor de la page 1 (disque, anneau) ne se répète pas sur les pages suivantes
      var coteAffiche = '<div class="cpm-col">' + cote + '</div>';
      var enTete;
      if (id === 'affiche') {
        var tailleAff = _pdfCompletTailleNom(b.nomComplet, 690, 0.68, 44, 112);
        enTete = '<div class="tete cpm-tete">' + photo + '<div class="nom" style="font-size:' + tailleAff + 'px">' + b.ed('nom', b.nomComplet, function (x) { return String(x).replace(/^(\S+)\s+(.+)$/, '$1<br> $2'); }) + '</div>' + metier + '</div>';
      } else {
        var tailleJ = _pdfCompletTailleNom(String(b.nomComplet || '').replace(/\s+/g, ''), 700, 0.66, 30, 76);
        enTete = '<div class="tete cpm-tete"><div class="cpm-regle"></div><div class="nom" style="font-size:' + tailleJ + 'px">' + b.ed('nom', b.nomComplet) + '</div><div class="cpm-regle2"></div><div class="cpm-une">' + metier + '<div class="cpm-une-droite">' + photo + coord + '</div></div></div>';
      }
      return rendre(enTete + '<div class="corps deux">' + (id === 'affiche' ? coteAffiche + '<div class="cpm-principal">' + principal + '</div>' : '<div class="cpm-principal">' + principal + '</div>' + coteAffiche) + '</div>');
    }
    if (id === 'colonne') {
      classes.push('cpm-colonne-g');   // le fond coloré de la page 1 ; les pages suivantes gardent une fine bande (cvPdfCompletPages.js)
      return rendre('<div class="corps deux">' + colCote + '<div class="cpm-principal">' + nom + metier + principal + '</div></div>');
    }
    classes.push('cpm-p1');   // la colonne claire de la page 1
    var n = 0;
    principal = principal.replace(/<h2\b[^>]*>/g, function (balise) { n += 1; return balise + '<i class="cpm-num">' + n + '</i>'; });
    var initiales = String(b.nomComplet || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (m) { return m.charAt(0).toUpperCase(); }).join('');
    var marque = photo || '<div class="cpm-mono">' + b.echapper(initiales) + '</div>';
    return rendre('<div class="tete cpm-tete">' + marque + '<div>' + nom + metier + '</div></div><div class="corps deux"><div class="cpm-principal">' + principal + '</div>' + colCote + '</div>');
  }

  var dedans;
  if (id === 'frise' || id === 'oblique') { dedans = '<div class="cpm-id">' + photo + '<div>' + nom + metier + '</div></div>' + coord; }
  else if (id === 'tableau') { dedans = '<div class="cpm-id">' + photo + '<div>' + nom + metier + '</div></div><div>' + coord + '</div>'; }
  else if (id === 'debout') { dedans = '<div>' + metier + coord + '</div>' + photo; }
  else if (id === 'marge') {
    // Le prénom en léger, le nom en gras.
    dedans = photo + '<div class="nom">' + b.ed('nom', b.nomComplet, function (x) { return String(x).replace(/^(\S+)\s+(.+)$/, '$1 <b>$2</b>'); }) + '</div>' + metier + coord;
  } else { dedans = photo + '<div>' + nom + metier + coord + '</div>'; }
  var tete = '<div class="tete cpm-tete' + (photo ? '' : ' sans-photo') + '">' + dedans + '</div>';
  if (id === 'debout') { tete = '<div class="cpm-lisere">' + nom + '<i></i></div>' + tete; }
  // Le corps est celui du gabarit commun sur une colonne (ordre choisi par la personne compris) ; le « Profil » passe en tête.
  var corps = b.corps.replace(/^<div class="corps"[^>]*>/, function () { return '<div class="corps">' + profil; });
  if (id === 'filet') { corps = corps.replace(/(<h2\b[^>]*>)([\s\S]*?)(<\/h2>)/g, '$1<i class="cpm-trait"></i>$2<i class="cpm-trait d"></i>$3'); }
  return rendre(tete + corps);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _PDF_MODELES_COMPLET: _PDF_MODELES_COMPLET, _pdfModeleSeulementPdf: _pdfModeleSeulementPdf, _pdfModeleLectureFragile: _pdfModeleLectureFragile, _pdfCompletTailleNom: _pdfCompletTailleNom, _pdfTirerModeleComplet: _pdfTirerModeleComplet, _pdfModeleCompletConnu: _pdfModeleCompletConnu, _pdfCompletModeleOptions: _pdfCompletModeleOptions, _pdfCompletModeleAssembler: _pdfCompletModeleAssembler };
}
