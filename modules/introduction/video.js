/* ============================================================
   Module « Introduction » : page de la vidéo de présentation (interface ; pas de test Node : test navigateur obligatoire).
   Route 'introduction-video' ; fermée au public avec l'Introduction.
   Le lecteur est le composant commun des vidéos de présentation (modules/video-presentation, clé 'introduction') : vignette, lecture, frise des passages, passage en clair, résumé.
   Fichiers : videos/modules/introduction.mp4 (image, voix et sous-titres dans l'image), videos/modules/vignettes/introduction.jpg ; résumé dans data/resumesVideos.js (écrit au tournage).
   Fabrication : docs/video_presentation/court/scenarios/module-introduction.js.
   ============================================================ */

function pageVideoIntroduction() {
  if (!_introOuverte()) { naviguerVers('cv'); return; }
  var html = '<div class="page-catalogue-contenu ip-page">' +
    '<div class="text-center"><h1><i class="bi bi-play-circle" aria-hidden="true"></i> La vidéo de présentation</h1>' +
    '<p class="sousTitre">L’application en quelques minutes, avec la voix et les sous-titres.</p></div>' +
    '<div class="ip-video-cadre" id="ipVideoCadre">' + (typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation('introduction') : '') + '</div>' +
    '</div>' +
    // Barre du bas : Retour et Accueil.
    '<div class="barre-navigation-fixe">' + barreNavigation('introduction', null) + '</div>';
  app.innerHTML = html;
  var zone = document.querySelector('[data-video-presentation="introduction"]');
  if (zone) {
    zone.addEventListener('click', function () { if (typeof trackEvenement === 'function') { trackEvenement('introduction_video_lue'); } }, { once: true });
  }
  if (typeof trackEvenement === 'function') { trackEvenement('introduction_video_ouverte'); }
}
