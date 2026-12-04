/* Vidéos de présentation des modules et des parcours (lot E, consigne 178, décision de Denis le 08/11/2026).
   UN SEUL composant, partout le même geste : un bouton-ligne avec une vignette tirée de la vraie vidéo ; un clic déplie le lecteur à la même place, un clic sur le même bouton le referme.
   Règles : jamais de lecteur ouvert d'office, jamais de lecture sans geste (la vidéo démarre au clic sur la vignette, jamais à l'arrivée sur la page), jamais de passage obligatoire, aucune mémoire « déjà vue » (pas de compte, navigation privée possible) :
   deux états seulement, fermé / ouvert. Aucune fenêtre. Pages concernées : voir VIDEOS_PRESENTATION ci-dessous (clé = nom du fichier dans videos/modules/).
   Deuxième forme, pour les petits passages explicatifs À L'INTÉRIEUR d'un module (masquer, coller la réponse, PDF, Word...) : htmlVideoGeste('<clé>'), une « ligne à filet » sans vignette (consigne 179, choisie par Denis le 08/11/2026),
   même geste (un clic déplie, un clic referme). Les anciennes vidéos et leur fenêtre sont retirées.
   Source unique de la table : ce fichier. Les pages appellent htmlVideoPresentation('<clé>') ; le clic est géré par UN écouteur sur le document (aucun câblage page par page). */
(function (racine) {
  'use strict';

  // Une entrée par vidéo. fichier et vignette : chemins relatifs à la racine du site. libelle / sous : textes du bouton fermé (facultatifs).
  // temps : [module, chemin] dans data/tempsModules.js, pour les films de CHEMIN : la vignette rappelle le temps à prévoir et l'autonomie de ce chemin (consigne 691).
  var VIDEOS_PRESENTATION = {
    carnet:               { titre: 'Mon Carnet' },
    lexique:              { titre: 'Le Lexique' },
    reperes:              { titre: 'Mes Repères' },
    competences:          { titre: 'Découvrir mes compétences' },
    regard:               { titre: 'Un regard sur mon CV' },
    ats:                  { titre: 'Les mots de votre CV' },
    bilan:                { titre: 'Analyser ma candidature' },
    coherence:            { titre: 'Cohérence de mon dossier' },
    lettre:               { titre: 'Écrire ma lettre avec l’assistant' },
    entretien:            { titre: 'M’entraîner à un entretien' },
    employeurs:           { titre: 'Employeurs près de chez moi' },
    cadre:                { titre: 'Comprendre le cadre' },
    chiffres:             { titre: 'Comprendre les chiffres' },
    quifaitquoi:          { titre: 'Qui fait quoi' },
    pistes:               { titre: 'Comparer mes pistes' },
    'ce-qui-compte':      { titre: 'Ce qui compte pour moi' },
    'ce-qui-compte-aimerais': { titre: 'Ce qui compte pour moi : ce que j’aimerais', libelle: 'Voir cette partie en vidéo' },
    'ce-qui-compte-compte': { titre: 'Ce qui compte pour moi : ce qui compte', libelle: 'Voir cette partie en vidéo' },
    'ce-qui-compte-vecu': { titre: 'Ce qui compte pour moi : ce que j’ai vécu', libelle: 'Voir cette partie en vidéo' },
    introduction:         { titre: 'Introduction de l’application', libelle: 'Voir la vidéo de présentation' },
    'bien-utiliser-ia':   { titre: 'Bien utiliser l’IA' },
    'bien-utiliser-ia-comprendre': { titre: 'Bien utiliser l’IA : je veux comprendre', libelle: 'Voir ce chemin en vidéo', temps: ['buia', 'comprendre'] },
    'bien-utiliser-ia-fonctionne': { titre: 'Bien utiliser l’IA : comment il fonctionne', libelle: 'Voir ce chemin en vidéo', temps: ['buia', 'fonctionne'] },
    'bien-utiliser-ia-modeles': { titre: 'Bien utiliser l’IA : j’ai un papier ou une situation', libelle: 'Voir ce chemin en vidéo', temps: ['buia', 'modeles'] },
    'bien-utiliser-ia-ecrire': { titre: 'Bien utiliser l’IA : écrire ma propre demande', libelle: 'Voir ce chemin en vidéo', temps: ['buia', 'ecrire'] },
    metiers:              { titre: 'Explorer les métiers' },
    'chemin-metier':      { titre: 'Explorer les métiers : chercher un métier', libelle: 'Voir ce chemin en vidéo', temps: ['metiers', 'metier'] },
    'chemin-actions':     { titre: 'Explorer les métiers : partir de vos envies', libelle: 'Voir ce chemin en vidéo', temps: ['metiers', 'actions'] },
    'chemin-questionnaire': { titre: 'Explorer les métiers : répondre à un questionnaire', libelle: 'Voir ce chemin en vidéo', temps: ['metiers', 'q'] },
    'chemin-recrute':     { titre: 'Explorer les métiers : les emplois en demande', libelle: 'Voir ce chemin en vidéo', temps: ['metiers', 'recrute'] },
    synthese:             { titre: 'Explorer les métiers : ma synthèse', libelle: 'Voir « Ma synthèse » en vidéo' },
    ucpm:                 { titre: 'Un CV, plusieurs métiers' },
    reprendre:            { titre: 'Reprendre mon CV : les trois chemins' },
    creer:                { titre: 'Créer un nouveau CV : les trois chemins' },
    pret:                 { titre: 'Lettre et entretien en version rapide : les deux chemins' },
    cma:                  { titre: 'Candidature express' },
    'cma-depot':          { titre: 'Candidature express : je dépose mes documents', libelle: 'Voir ce chemin en vidéo', temps: ['cma', 'depot'] },
    'cma-json':           { titre: 'Candidature express : je fais la demande moi-même', libelle: 'Voir ce chemin en vidéo', temps: ['cma', 'json'] },
    'creer-main':         { titre: 'Créer mon CV à la main', libelle: 'Voir ce chemin en vidéo', temps: ['creer', 'main'] },
    'creer-assistant':    { titre: 'Créer mon CV avec l’assistant', libelle: 'Voir ce chemin en vidéo', temps: ['creer', 'assistant'] },
    'creer-recit':        { titre: 'Créer mon CV à partir de mon récit', libelle: 'Voir ce chemin en vidéo', temps: ['creer', 'recit'] },
    'reprendre-garder':   { titre: 'Reprendre mon CV : le garder et le compléter', libelle: 'Voir ce chemin en vidéo', temps: ['reprendre', 'maj'] },
    'reprendre-reformuler': { titre: 'Reprendre mon CV : le reformuler et le présenter', libelle: 'Voir ce chemin en vidéo', temps: ['reprendre', 'reformuler'] },
    'reprendre-sans':     { titre: 'Reprendre mon CV : le refaire moi-même', libelle: 'Voir ce chemin en vidéo', temps: ['reprendre', 'sans'] },
    'pret-lettre':        { titre: 'Ma lettre de motivation rapide', libelle: 'Voir ce chemin en vidéo', temps: ['rapide', 'lettre'] },
    'pret-entretien':     { titre: 'Ma fiche de préparation à l’entretien', libelle: 'Voir ce chemin en vidéo', temps: ['rapide', 'entretien'] }
  };
  // Les petits passages à l'intérieur d'un module : fichier = chemin relatif à la racine du site ; libelle = ce qu'on va voir ; duree = durée affichée.
  var VIDEOS_GESTES = {
    'masquer-texte': { fichier: 'videos/gestes/masquer-texte.mp4', libelle: 'Voir comment masquer un texte', duree: '24 s' },
    'masquer-image': { fichier: 'videos/pilotes/masquer-image.mp4', libelle: 'Voir comment masquer sur une image', duree: '25 s' },
    'coller-reponse': { fichier: 'videos/gestes/coller-reponse.mp4', libelle: 'Voir comment coller la réponse', duree: '25 s' },
    'cv-pdf': { fichier: 'videos/gestes/cv-pdf.mp4', libelle: 'Voir comment enregistrer en PDF', duree: '24 s' },
    'cv-word': { fichier: 'videos/gestes/cv-word.mp4', libelle: 'Voir comment télécharger en Word', duree: '22 s' },
    'importer-cv': { fichier: 'videos/gestes/importer-cv.mp4', libelle: 'Voir comment importer son CV', duree: '22 s' },
    'affichage': { fichier: 'videos/gestes/affichage.mp4', libelle: 'Voir comment régler l’affichage', duree: '20 s' },
    'aide': { fichier: 'videos/gestes/aide.mp4', libelle: 'Voir comment fonctionne l’aide', duree: '18 s' },
    'deuxieme-regard': { fichier: 'videos/gestes/deuxieme-regard.mp4', libelle: 'Voir comment demander un deuxième regard', duree: '22 s' },
    'lexique-recherche': { fichier: 'videos/gestes/lexique.mp4', libelle: 'Voir comment chercher un mot', duree: '21 s' },
    'chatgpt-demande': { fichier: 'videos/gestes/chatgpt-demande.mp4', libelle: 'Voir comment faire sur ChatGPT', duree: '27 s' },
    'chatgpt-recherche-web': { fichier: 'videos/gestes/chatgpt-recherche-web.mp4', libelle: 'Voir comment activer la recherche web sur ChatGPT', duree: '23 s' },
    'perplexity-demande': { fichier: 'videos/gestes/perplexity-demande.mp4', libelle: 'Voir comment faire sur Perplexity', duree: '26 s' },
    'modele': { fichier: 'videos/gestes/modele.mp4', libelle: 'Voir comment choisir un modèle', duree: '24 s' },
    'mise-en-page': { fichier: 'videos/gestes/mise-en-page.mp4', libelle: 'Voir comment régler la mise en page', duree: '28 s' },
    'rubriques': { fichier: 'videos/gestes/rubriques.mp4', libelle: 'Voir comment choisir ses rubriques', duree: '25 s' },
    'disquette': { fichier: 'videos/pilotes/disquette.mp4', libelle: 'Voir à quoi sert la disquette', duree: '23 s' },
    'projet': { fichier: 'videos/gestes/projet.mp4', libelle: 'Voir comment remplir cette page', duree: '28 s' },
    'chercher-accueil': { fichier: 'videos/gestes/chercher-accueil.mp4', libelle: 'Voir comment chercher depuis l’accueil', duree: '25 s' },
    'nouveautes': { fichier: 'videos/gestes/nouveautes.mp4', libelle: 'Voir comment fonctionnent les nouveautés et leurs filtres', duree: '44 s' },
    'main-ctrl': { fichier: 'videos/gestes/main-ctrl.mp4', libelle: 'Voir comment copier et coller à la main', duree: '29 s' },
    'richesse-modeles': { fichier: 'videos/gestes/richesse-modeles.mp4', libelle: 'Voir la richesse des modèles de CV', duree: '64 s' }
  };
  var LIBELLE_PAR_DEFAUT = 'Voir la présentation en vidéo';
  var SOUS_PAR_DEFAUT = 'En images, avec des sous-titres.';
  var LIBELLE_OUVERT = 'Fermer la vidéo';

  function echapper(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fichierVideo(id) { return 'videos/modules/' + id + '.mp4'; }
  function fichierVignette(id) { return 'videos/modules/vignettes/' + id + '.jpg'; }

  // Résumé lu sous la vidéo (consignes 687 à 690) : trois éléments qui partagent les MÊMES passages (data/resumesVideos.js, écrit à chaque tournage depuis le scénario) :
  //  - la frise des passages, juste sous la vidéo (un repère numéroté par passage, à sa place dans la durée) ;
  //  - « le passage en clair », juste sous la frise, quand la personne a choisi un passage : le texte que dit la voix, à lire sans le son ;
  //  - « Cliquez ici pour lire l'essentiel » : l'essentiel en une phrase, puis un point numéroté par passage.
  // Toucher un point OU un repère fait la même chose : la page remonte à la vidéo, la vidéo se place à ce passage et se lance, son passage en clair s'écrit sous elle.
  // Chaîne vide pour une vidéo sans résumé.
  function tableResumes() {
    if (racine.RESUMES_VIDEOS) { return racine.RESUMES_VIDEOS; }
    if (typeof require === 'function') { try { return require('../../data/resumesVideos.js').RESUMES_VIDEOS; } catch (e) { /* pas de fichier : aucun résumé */ } }
    return {};
  }
  function resumeDe(id) { var r = tableResumes()[id]; return (r && r.points && r.points.length) ? r : null; }
  // La frise : une ligne sous la vidéo, un repère numéroté par passage. La barre de lecture du navigateur ne peut pas recevoir de repères : cette frise la double, à la même échelle.
  function htmlFriseVideo(id) {
    var r = resumeDe(id);
    if (!r) { return ''; }
    var duree = r.duree || (r.points[r.points.length - 1].t + 10);
    // Quand deux repères seraient trop serrés (vidéo longue avec beaucoup de passages), le second passe sur une deuxième rangée : ils restent tous touchables (consigne 693).
    var dernier = [-100, -100], deuxRangees = false;
    var reperes = r.points.map(function (p, i) {
      var gauche = Math.min(100, p.t / duree * 100), rang = (gauche - dernier[0] >= 4.6) ? 0 : ((gauche - dernier[1] >= 4.6) ? 1 : 0);
      if (rang === 1) { deuxRangees = true; }
      dernier[rang] = gauche;
      return '<button type="button" class="vf-repere' + (rang ? ' vf-bas' : '') + '" data-vr-t="' + p.t + '" style="left:' + gauche.toFixed(2) + '%" ' +
        'aria-label="Passage ' + (i + 1) + ' : ' + echapper(p.cle) + '" title="' + (i + 1) + '. ' + echapper(p.cle) + '"><span aria-hidden="true">' + (i + 1) + '</span></button>';
    }).join('');
    return '<div class="vf" role="group" aria-label="Les passages de la vidéo"><div class="vf-ligne' + (deuxRangees ? ' vf-deux' : '') + '"><span class="vf-avance"></span>' + reperes + '</div></div>';
  }
  // Le passage en clair : caché tant que la personne n'a pas choisi un passage ; il suit ensuite la vidéo.
  function htmlPassageVideo(id) {
    if (!resumeDe(id)) { return ''; }
    return '<div class="vr-passage" role="region" aria-label="Ce passage, en clair" hidden>' +
      '<button type="button" class="vr-passage-x" aria-label="Masquer le passage en clair">&#10005;</button>' +
      '<small>Ce passage, en clair</small><strong data-vr-passage-cle></strong><p data-vr-passage-texte></p></div>';
  }
  function htmlResumeVideo(id) {
    var r = resumeDe(id);
    if (!r) { return ''; }
    var n = r.points.length;
    var titre = n + (r.etapes ? (n > 1 ? ' étapes' : ' étape') : (n > 1 ? ' points à retenir' : ' point à retenir'));
    var lignes = r.points.map(function (p, i) {
      return '<li><button type="button" class="vr-point" data-vr-t="' + p.t + '"><span class="vr-num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<span class="vr-txt"><strong>' + echapper(p.cle) + '</strong><span>' + echapper(p.ligne) + '</span></span><span class="vr-voir" aria-hidden="true">&#9654; Voir</span></button></li>';
    }).join('');
    return '<details class="vp-resume" data-vp-resume>' +
      '<summary><svg class="vp-resume-icone" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="4" y="3" width="16" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<span>Cliquez ici pour lire l’essentiel de cette vidéo</span> <span class="vp-resume-etat"><span class="vr-lire">Lire</span><span class="vr-reduire">Réduire</span><span class="vp-resume-fleche" aria-hidden="true"></span></span></summary>' +
      '<div class="vp-resume-corps"><div class="vr-essentiel"><small>L’essentiel en une phrase</small><p>' + echapper(r.essentiel) + '</p></div>' +
      '<h3 class="vr-titre">' + titre + '</h3><ol class="vr-liste">' + lignes + '</ol>' +
      '<p class="vr-aide">Touchez un point : la vidéo démarre à ce passage et son texte s’écrit juste sous la vidéo.</p></div></details>';
  }
  // Allume le point, le repère et le passage de l'instant joué (ou du passage où la personne vient de se placer), et avance la ligne de la frise.
  function allumerPointResume(video) {
    var lecteur = video && video.closest ? video.closest('.vp-lecteur') : null;
    if (!lecteur) { return; }
    var points = lecteur.querySelectorAll('.vr-point, .vf-repere');
    if (!points.length) { return; }
    var zone = lecteur.closest('[data-video-presentation]');
    var r = zone ? resumeDe(zone.getAttribute('data-video-presentation')) : null;
    var t = video.currentTime, i;
    var ordre = -1;   // numéro du passage en cours (0 = premier)
    var reperes = lecteur.querySelectorAll('.vf-repere');
    for (i = 0; i < reperes.length; i++) { if (t + 0.05 >= parseFloat(reperes[i].getAttribute('data-vr-t'))) { ordre = i; } }
    if (t <= 0) { ordre = -1; }
    var listePoints = lecteur.querySelectorAll('.vr-point');
    [listePoints, reperes].forEach(function (liste) {
      for (var k = 0; k < liste.length; k++) {
        var actif = (k === ordre);
        liste[k].classList.toggle('en-cours', actif);
        if (actif) { liste[k].setAttribute('aria-current', 'true'); } else { liste[k].removeAttribute('aria-current'); }
      }
    });
    var avance = lecteur.querySelector('.vf-avance');
    if (avance) {
      var total = (video.duration && isFinite(video.duration)) ? video.duration : (r && r.duree) || 0;
      avance.style.width = total ? Math.min(100, t / total * 100).toFixed(2) + '%' : '0%';
    }
    // Le passage en clair : seulement si la personne a choisi un passage (touché un point ou un repère) ; il suit alors la vidéo.
    var passage = lecteur.querySelector('.vr-passage');
    if (passage) {
      var guide = lecteur.getAttribute('data-vr-guide') === '1' && ordre >= 0 && r && r.points[ordre];
      if (guide) {
        passage.querySelector('[data-vr-passage-cle]').textContent = (ordre + 1) + '. ' + r.points[ordre].cle;
        passage.querySelector('[data-vr-passage-texte]').textContent = r.points[ordre].synthese;
        passage.hidden = false;
      } else { passage.hidden = true; }
    }
  }
  // Remonte à la vidéo : le haut du lecteur sous les boutons fixes de la page (la marge est en CSS, scroll-margin-top).
  function remonterAlaVideo(lecteur) {
    if (!lecteur || !lecteur.scrollIntoView) { return; }
    var doux = !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { lecteur.scrollIntoView({ block: 'start', behavior: doux ? 'smooth' : 'auto' }); } catch (e) { lecteur.scrollIntoView(); }
  }

  // Le rappel du temps et de l'autonomie du chemin, sur la vignette des films de chemin (consigne 691) : même source et même rendu que les cartes (`span` car dans un bouton). Vide pour un film de module.
  function htmlReperesChemin(id) {
    var v = VIDEOS_PRESENTATION[id];
    if (!v || !v.temps) { return ''; }
    var f = racine.htmlRepereTempsChemin;
    if (!f && typeof require === 'function') { try { f = require('../../data/tempsModules.js').htmlRepereTempsChemin; } catch (e) { /* sans la source : pas de rappel */ } }
    return f ? f(v.temps[0], v.temps[1], true) : '';
  }

  // Le bouton FERMÉ (le lecteur se déplie au clic, voir l'écouteur plus bas). Chaîne vide si la clé est inconnue : aucun lien mort.
  function htmlVideoPresentation(id) {
    var v = VIDEOS_PRESENTATION[id];
    if (!v) { return ''; }
    var libelle = v.libelle || LIBELLE_PAR_DEFAUT;
    var sous = v.sous || SOUS_PAR_DEFAUT;
    return '<div class="vp" data-video-presentation="' + echapper(id) + '" data-vp-fichier="' + fichierVideo(id) + '">' +
      '<button type="button" class="vp-bouton" data-vp-bouton aria-expanded="false" ' +
        'data-vp-libelle="' + echapper(libelle) + '" data-vp-sous="' + echapper(sous) + '" aria-label="' + echapper(libelle + ' : ' + v.titre) + '">' +
        '<span class="vp-vignette"><img src="' + fichierVignette(id) + '" alt="" loading="lazy" decoding="async">' +
        '<span class="vp-icone" aria-hidden="true">&#9654;</span></span>' +
        '<span class="vp-texte"><strong data-vp-titre>' + echapper(libelle) + '</strong><span data-vp-soustexte>' + echapper(sous) + '</span>' + htmlReperesChemin(id) + '</span>' +
        '<span class="vp-duree" data-vp-duree>1 min</span>' +
        '<span class="vp-chevron" aria-hidden="true">&#9662;</span>' +
      '</button></div>';
  }

  // Le petit passage d'un module : la ligne à filet, sans vignette. Chaîne vide si la clé est inconnue. `libelle` (facultatif) remplace le texte du bouton.
  function htmlVideoGeste(id, libelle) {
    var v = VIDEOS_GESTES[id];
    if (!v) { return ''; }
    var texte = libelle || v.libelle;
    return '<div class="vm" data-video-presentation="' + echapper(id) + '" data-vp-fichier="' + echapper(v.fichier) + '">' +
      '<button type="button" class="vm-bouton" data-vp-bouton aria-expanded="false" data-vp-libelle="' + echapper(texte) + '">' +
        '<span class="vm-icone" aria-hidden="true">&#9654;</span>' +
        '<span class="vm-texte"><strong data-vp-titre>' + echapper(texte) + '</strong></span>' +
        '<span class="vm-duree" data-vp-duree>' + echapper(v.duree) + '</span>' +
        '<span class="vm-chevron" aria-hidden="true">&#9662;</span>' +
      '</button></div>';
  }

  // Bascule d'une zone (fermé <-> ouvert), sans rien retenir : le lecteur est créé à l'ouverture et retiré à la fermeture.
  function basculerVideoPresentation(zone) {
    if (!zone || typeof document === 'undefined') { return; }
    var fichier = zone.getAttribute('data-vp-fichier');
    var bouton = zone.querySelector('[data-vp-bouton]');
    if (!fichier || !bouton) { return; }
    var titre = bouton.querySelector('[data-vp-titre]');
    var sous = bouton.querySelector('[data-vp-soustexte]');
    var duree = bouton.querySelector('[data-vp-duree]');
    var lecteur = zone.querySelector('.vp-lecteur');
    if (lecteur) {
      // Fermeture : on arrête la lecture avant de retirer le lecteur.
      var ancienne = lecteur.querySelector('video');
      if (ancienne) { try { ancienne.pause(); ancienne.removeAttribute('src'); ancienne.load(); } catch (e) { /* rien à faire */ } }
      lecteur.parentNode.removeChild(lecteur);
      zone.classList.remove('ouvert');
      bouton.setAttribute('aria-expanded', 'false');
      if (titre) { titre.textContent = bouton.getAttribute('data-vp-libelle'); }
      if (sous) { sous.textContent = bouton.getAttribute('data-vp-sous'); sous.style.display = ''; }
      if (duree) { duree.style.display = ''; }
      return;
    }
    // Ouverture : le lecteur apparaît sous le bouton ET la lecture démarre (décision de Denis, 02/12/2026, consigne 692) : le clic sur la vignette est le geste de la personne. Pas d'attribut autoplay, pas de « muted ».
    var bloc = document.createElement('div');
    bloc.className = 'vp-lecteur';
    var video = document.createElement('video');
    video.setAttribute('controls', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('preload', 'metadata');
    video.setAttribute('src', fichier);
    var note = document.createElement('p');
    note.className = 'vp-note';
    note.textContent = 'Les sous-titres sont dans l’image. Pour agrandir la vidéo, touchez le bouton plein écran de son lecteur. Le son est celui de la voix.';
    video.addEventListener('error', function () {
      note.textContent = 'Cette vidéo n’a pas pu être chargée. Vous pouvez continuer sans elle : tout ce qu’elle montre est expliqué sur cette page.';
    });
    bloc.appendChild(video);
    // Sous la vidéo, dans cet ordre : la frise des passages, le passage en clair (caché), la note, puis le résumé (fermé au départ). Rien de tout cela si la vidéo n'a pas de résumé.
    var idVideo = zone.getAttribute('data-video-presentation');
    bloc.insertAdjacentHTML('beforeend', htmlFriseVideo(idVideo) + htmlPassageVideo(idVideo));
    bloc.appendChild(note);
    var resume = htmlResumeVideo(idVideo);
    if (resume) { bloc.insertAdjacentHTML('beforeend', resume); }
    zone.appendChild(bloc);
    zone.classList.add('ouvert');
    bouton.setAttribute('aria-expanded', 'true');
    if (titre) { titre.textContent = LIBELLE_OUVERT; }
    if (sous) { sous.style.display = 'none'; }
    if (duree) { duree.style.display = 'none'; }
    try { var lancee = video.play(); if (lancee && lancee.catch) { lancee.catch(function () { /* le navigateur refuse : la personne touche la flèche de lecture */ }); } } catch (e) { /* idem */ }
  }

  // Les deux panneaux flottants écrits dans index.html (Affichage, Besoin d'aide) : la ligne est (re)posée à chaque ouverture ou fermeture du panneau,
  // donc elle est toujours fermée à l'arrivée et la vidéo s'arrête quand le panneau se ferme (l'élément <video> est détruit).
  function brancherVideoGestePanneau(idPanneau, idZone, cle) {
    var panneau = document.getElementById(idPanneau);
    var zone = document.getElementById(idZone);
    if (!panneau || !zone) { return; }
    var poser = function () { zone.innerHTML = htmlVideoGeste(cle); };
    poser();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(poser).observe(panneau, { attributes: true, attributeFilter: ['hidden'] });
    }
  }
  function brancherPanneaux() {
    brancherVideoGestePanneau('panneauPreferencesAffichage', 'zoneVideoAffichage', 'affichage');
    brancherVideoGestePanneau('panneauAide', 'zoneVideoAide', 'aide');
    brancherVideoGestePanneau('panneauSessionTransfert', 'zoneVideoSession', 'disquette');
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', brancherPanneaux); } else { brancherPanneaux(); }
  }

  // Un seul écouteur pour toute l'application (un seul écouteur, aucun câblage page par page) : fonctionne quel que soit l'écran qui a rendu le bouton.
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (e) {
      var bouton = e.target && e.target.closest ? e.target.closest('[data-vp-bouton]') : null;
      if (!bouton) { return; }
      basculerVideoPresentation(bouton.closest('[data-video-presentation]'));
    });
  }

  // Un point du résumé ou un repère de la frise : la page remonte à la vidéo, la vidéo se place à ce passage et SE LANCE (décision de Denis, 02/12/2026 : la personne voit tout de suite de quoi il s'agit),
  // et le passage en clair s'écrit sous elle. La lecture ne part que sur un geste de la personne. Un seul écouteur pour toute l'application.
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (e) {
      var cible = e.target && e.target.closest ? e.target : null;
      var masquer = cible ? cible.closest('.vr-passage-x') : null;
      if (masquer) {
        var lecteurM = masquer.closest('.vp-lecteur');
        if (lecteurM) { lecteurM.removeAttribute('data-vr-guide'); var vM = lecteurM.querySelector('video'); if (vM) { allumerPointResume(vM); } }
        return;
      }
      var point = cible ? cible.closest('.vr-point, .vf-repere') : null;
      if (!point) { return; }
      var lecteur = point.closest('.vp-lecteur');
      var video = lecteur ? lecteur.querySelector('video') : null;
      if (!video) { return; }
      lecteur.setAttribute('data-vr-guide', '1');
      try { video.currentTime = parseFloat(point.getAttribute('data-vr-t')) || 0; } catch (x) { /* la vidéo n'est pas encore prête : le passage reste indiqué par l'écouteur ci-dessous */ }
      allumerPointResume(video);
      remonterAlaVideo(lecteur);
      try { var lance = video.play(); if (lance && lance.catch) { lance.catch(function () { /* le navigateur refuse : la personne touche la flèche de lecture */ }); } } catch (x2) { /* idem */ }
    });
    // Les événements de lecture ne remontent pas : on les écoute en phase de capture.
    document.addEventListener('timeupdate', function (e) { allumerPointResume(e.target); }, true);
    document.addEventListener('seeked', function (e) { allumerPointResume(e.target); }, true);
    document.addEventListener('loadedmetadata', function (e) { allumerPointResume(e.target); }, true);
  }

  racine.VIDEOS_PRESENTATION = VIDEOS_PRESENTATION;
  racine.VIDEOS_GESTES = VIDEOS_GESTES;
  racine.htmlVideoPresentation = htmlVideoPresentation;
  racine.htmlVideoGeste = htmlVideoGeste;
  racine.htmlReperesChemin = htmlReperesChemin;
  racine.htmlResumeVideo = htmlResumeVideo;
  racine.htmlFriseVideo = htmlFriseVideo;
  racine.htmlPassageVideo = htmlPassageVideo;
  racine.basculerVideoPresentation = basculerVideoPresentation;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VIDEOS_PRESENTATION: VIDEOS_PRESENTATION, VIDEOS_GESTES: VIDEOS_GESTES, htmlVideoPresentation: htmlVideoPresentation, htmlVideoGeste: htmlVideoGeste, htmlResumeVideo: htmlResumeVideo, htmlReperesChemin: htmlReperesChemin, htmlFriseVideo: htmlFriseVideo, htmlPassageVideo: htmlPassageVideo, fichierVideo: fichierVideo, fichierVignette: fichierVignette };
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
