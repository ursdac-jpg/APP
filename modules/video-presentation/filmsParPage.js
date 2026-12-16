/* Table « page vers film » de l'ampoule d'aide (chantier « fenêtre unique de l'aide », lot 2a, 04/12/2026).
   Une ligne par page de l'application : la clé du film qui présente cette page ou son module (clé de VIDEOS_PRESENTATION, ou de VIDEOS_GESTES pour un petit passage).
   Source unique : la liste des films reste videoPresentation.js ; ce fichier dit seulement quelle page montre quel film, au même endroit pour tous.
   Une page absente de la table n'a pas de film : la fenêtre de l'aide n'affiche alors aucun bloc vidéo (jamais un lien mort).
   Les pages du parcours guidé « Créer un nouveau CV » (votre profil, assistant, documents) montrent le film des trois chemins : ce sont les mêmes pages quel que soit le chemin choisi. */
(function (racine) {
  'use strict';

  var FILMS_PAR_PAGE = {
    // Accueil, introduction, nouveautés
    'cv': 'introduction',
    'introduction': 'introduction',
    'introduction-diaporama': 'introduction',
    'introduction-video': 'introduction',
    'nouveautes': 'nouveautes',
    // Créer un nouveau CV
    'creer-cv': 'creer',
    'creer-cv-main': 'creer-main',
    'creer-cv-assistant': 'creer-assistant',
    'objectif': 'creer',
    'votre-parcours': 'creer',
    'projet': 'creer',
    'revelation': 'creer',
    'missions-competences': 'creer',
    'choix-missions': 'creer',
    'assistant': 'creer',
    'resultats': 'creer',
    'complement-cv': 'creer',
    'decouverte-intro': 'creer-recit',
    'decouverte': 'creer-recit',
    // Reprendre mon CV
    'reprendre-cv': 'reprendre',
    'mettre-a-jour-cv': 'reprendre-garder',
    'reformuler-cv': 'reprendre-reformuler',
    'cv-sans-assistant-intro': 'reprendre-sans',
    'cv-sans-assistant': 'reprendre-sans',
    // Directement aux modèles de CV, lettre et entretien
    'cv-mon-assistant-intro': 'cma',
    'cv-mon-assistant': 'cma',
    'preparer-lettre-entretien': 'pret',
    'co-lettre': 'lettre',
    'prepa-entretien': 'entretien',
    'un-cv-plusieurs-metiers-intro': 'ucpm',
    'un-cv-plusieurs-metiers': 'ucpm',
    // Analyser, vérifier
    'bilan': 'bilan',
    'coherence-transversale': 'coherence',
    'ats-intro': 'ats',
    'ats': 'ats',
    'regard-recruteur-intro': 'regard',
    'regard-recruteur': 'regard',
    // Boîte à outils
    'reperes': 'reperes',
    'carnet': 'carnet',
    'lexique': 'lexique',
    'mes-competences-intro': 'competences',
    'mes-competences': 'competences',
    'ce-qui-compte-intro': 'ce-qui-compte',
    'ce-qui-compte': 'ce-qui-compte',
    'bien-utiliser-ia-intro': 'bien-utiliser-ia',
    'bien-utiliser-ia': 'bien-utiliser-ia',
    'bien-utiliser-ia-comprendre': 'bien-utiliser-ia-comprendre',
    'bien-utiliser-ia-fonctionne': 'bien-utiliser-ia-fonctionne',
    'bien-utiliser-ia-modeles': 'bien-utiliser-ia-modeles',
    'bien-utiliser-ia-ecrire': 'bien-utiliser-ia-ecrire',
    // Orientation
    'comprendre-les-metiers-intro': 'metiers',
    'comprendre-les-metiers': 'metiers',
    'comprendre-les-metiers-intro-metier': 'chemin-metier',
    'comprendre-les-metiers-intro-actions': 'chemin-actions',
    'comprendre-les-metiers-intro-q': 'chemin-questionnaire',
    'comprendre-les-metiers-intro-recrute': 'chemin-recrute',
    'aide-decision-intro': 'pistes',
    'comparer-pistes': 'pistes',
    // Se tenir informé
    'se-tenir-informe-intro': 'cadre',
    'comprendre-le-cadre': 'cadre',
    'comprendre-les-chiffres-intro': 'chiffres',
    'comprendre-les-chiffres': 'chiffres',
    'mon-territoire-intro': 'quifaitquoi',
    'mon-territoire': 'quifaitquoi',
    'les-aides-intro': 'aides',
    'les-aides': 'aides',
    'employeurs-intro': 'employeurs'
  };

  function tableFilms() {
    if (racine.VIDEOS_PRESENTATION) { return { presentation: racine.VIDEOS_PRESENTATION, gestes: racine.VIDEOS_GESTES || {} }; }
    if (typeof require === 'function') {
      try { var v = require('./videoPresentation.js'); return { presentation: v.VIDEOS_PRESENTATION, gestes: v.VIDEOS_GESTES || {} }; } catch (e) { /* pas de table de films : aucun film */ }
    }
    return { presentation: {}, gestes: {} };
  }

  // Le film d'une page : { cle, genre } où genre = 'presentation' (vignette) ou 'geste' (ligne à filet), ou null s'il n'y en a pas.
  function filmDeLaPage(route) {
    if (typeof route !== 'string' || !Object.prototype.hasOwnProperty.call(FILMS_PAR_PAGE, route)) { return null; }
    var cle = FILMS_PAR_PAGE[route], t = tableFilms();
    if (Object.prototype.hasOwnProperty.call(t.presentation, cle)) { return { cle: cle, genre: 'presentation' }; }
    if (Object.prototype.hasOwnProperty.call(t.gestes, cle)) { return { cle: cle, genre: 'geste' }; }
    return null;
  }

  // Le bloc vidéo prêt à poser (le bouton FERMÉ : le lecteur se déplie au clic, voir videoPresentation.js). Chaîne vide s'il n'y a pas de film.
  // `libelle` (facultatif) : le texte du bouton, quand l'aide veut dire « Voir la vidéo de ce module » plutôt que le texte propre au film.
  function htmlFilmDeLaPage(route, libelle) {
    var f = filmDeLaPage(route);
    if (!f) { return ''; }
    if (f.genre === 'presentation') { return typeof racine.htmlVideoPresentation === 'function' ? racine.htmlVideoPresentation(f.cle, libelle) : ''; }
    return typeof racine.htmlVideoGeste === 'function' ? racine.htmlVideoGeste(f.cle, libelle) : '';
  }

  racine.FILMS_PAR_PAGE = FILMS_PAR_PAGE;
  racine.filmDeLaPage = filmDeLaPage;
  racine.htmlFilmDeLaPage = htmlFilmDeLaPage;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { FILMS_PAR_PAGE: FILMS_PAR_PAGE, filmDeLaPage: filmDeLaPage, htmlFilmDeLaPage: htmlFilmDeLaPage }; }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
