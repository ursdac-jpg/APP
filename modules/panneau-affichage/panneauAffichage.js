/* Panneau « Mon affichage » (04/12/2026, variante A de la maquette docs/MAQUETTE_PANNEAU_AFFICHAGE_2026-12-04.html, choisie par Denis).
   Ce module ne recopie AUCUN réglage : les boutons de réglage portent les attributs data-pref-* et sont câblés par initPreferencesAffichage() (js/app.js),
   source unique de preferencesAffichageActuelles() / appliquerPreferencesAffichage(). Ici : « Tout remettre comme au départ », « Terminé » / « Fermer »,
   le retour en haut du panneau (flèche commune de modules/remonter/index.js) et le texte qui explique pourquoi la police est grisée.
   Rien n'est enregistré par ce module : la mémoire des réglages reste celle de js/app.js (clé erip_preferences_affichage). */

/* Logique pure (testée) : « Tout remettre comme au départ ». On repart des réglages d'origine, sauf « grandsBoutons »,
   qui se règle ailleurs (écran « La mise en page ») : un bouton du panneau ne doit jamais le changer en silence. */
function affichageRemisAuDepart(actuelles, parDefaut) {
  var depart = {};
  Object.keys(parDefaut || {}).forEach(function (cle) { depart[cle] = parDefaut[cle]; });
  if (actuelles && typeof actuelles.grandsBoutons !== 'undefined') { depart.grandsBoutons = actuelles.grandsBoutons; }
  return depart;
}

/* Logique pure (testée) : y a-t-il quelque chose à annuler ? Seulement si « Tout remettre » change réellement un réglage
   (sinon on n'affiche pas un message qui ne sert à rien). On ne compare que les réglages que le départ redéfinit. */
function affichageResetChangeQuelqueChose(actuelles, depart) {
  if (!actuelles || !depart) { return false; }
  return Object.keys(depart).some(function (cle) { return actuelles[cle] !== depart[cle]; });
}

/* Logique pure (testée) : faut-il montrer l'explication « police grisée » ? Seulement quand le confort de lecture impose sa propre police. */
function affichagePoliceGriseeParConfort(prefs) {
  return !!prefs && prefs.confortLecture === '1';
}

/* Logique pure (testée) : le comportement de défilement à utiliser. Quand la personne a choisi « Mouvements réduits », tout défilement doux devient instantané. */
function affichageComportementDefilement(demande, mouvementsReduits) {
  return (mouvementsReduits && demande === 'smooth') ? 'auto' : demande;
}

/* Garde du défilement doux : une trentaine d'endroits de l'application demandent « behavior: smooth » dans leur code ; la règle CSS ne les atteint pas.
   Plutôt que de les modifier un par un, ce garde, posé une seule fois, ne fait QUE remplacer « smooth » par « auto » quand le réglage « Mouvements réduits » est actif
   (attribut data-animations de la page) ; sinon chaque appel passe tel quel. */
function installerGardeDefilementDoux() {
  if (typeof window === 'undefined' || typeof Element === 'undefined' || window.__gardeDefilementDoux) { return; }
  window.__gardeDefilementDoux = true;
  var reduit = function () { return document.documentElement.getAttribute('data-animations') === 'reduites'; };
  var garder = function (proto, nom) {
    var original = proto[nom];
    if (typeof original !== 'function') { return; }
    proto[nom] = function (options) {
      if (reduit() && options && typeof options === 'object' && options.behavior === 'smooth') {
        var copie = {};
        Object.keys(options).forEach(function (k) { copie[k] = options[k]; });
        copie.behavior = affichageComportementDefilement('smooth', true);
        var reste = Array.prototype.slice.call(arguments, 1);
        return original.apply(this, [copie].concat(reste));
      }
      return original.apply(this, arguments);
    };
  };
  ['scrollIntoView', 'scrollTo', 'scrollBy', 'scroll'].forEach(function (nom) { garder(Element.prototype, nom); });
  ['scrollTo', 'scrollBy', 'scroll'].forEach(function (nom) { garder(window, nom); });
}
if (typeof window !== 'undefined') { installerGardeDefilementDoux(); }

/* Câblage dans la page. options : { panneau, bouton, preferencesActuelles(), preferencesParDefaut(), appliquer(prefs) } (fournies par js/app.js). */
function brancherPanneauAffichage(options) {
  if (typeof document === 'undefined' || !options || !options.panneau) { return; }
  var panneau = options.panneau;
  var corps = document.getElementById('affCorps');
  var fermer = function () {
    panneau.hidden = true;
    if (options.bouton) { options.bouton.focus(); }
  };
  var bFermer = document.getElementById('affFermer');
  var bTermine = document.getElementById('affTermine');
  var bRaz = document.getElementById('affRaz');
  if (bFermer) { bFermer.addEventListener('click', fermer); }
  if (bTermine) { bTermine.addEventListener('click', fermer); }
  // « Tout remettre comme au départ » : les réglages d'avant sont gardés en mémoire (pas sur le disque) pour pouvoir dire « Annuler ».
  // Le message reste affiché, sans minuteur (une personne lente ne doit pas le voir disparaître), jusqu'à un autre réglage ou la fermeture du panneau.
  var message = document.getElementById('affRazMessage');
  var bAnnuler = document.getElementById('affRazAnnuler');
  var avantRaz = null, avantSon = null;   // avantSon : le son des films d'avant (réglage commun, modules/video-presentation/sonFilms.js)
  var effacerMessageRaz = function () { avantRaz = null; avantSon = null; if (message) { message.hidden = true; } };
  if (bRaz) {
    bRaz.addEventListener('click', function () {
      var avant = options.preferencesActuelles();
      var depart = affichageRemisAuDepart(avant, options.preferencesParDefaut());
      var change = affichageResetChangeQuelqueChose(avant, depart);
      var sonAvant = typeof sonFilmsEtat === 'function' ? sonFilmsEtat() : null;
      var sonChange = !!sonAvant && !sonFilmsMemeEtat(sonAvant, SON_FILMS_DEFAUT);
      options.appliquer(depart);
      if (sonChange) { sonFilmsChanger(SON_FILMS_DEFAUT); }   // « Tout remettre » remet aussi le son (activé, volume d'origine)
      if ((change || sonChange) && message) { avantRaz = avant; avantSon = sonChange ? sonAvant : null; message.hidden = false; } else { effacerMessageRaz(); }
    });
  }
  if (bAnnuler) {
    bAnnuler.addEventListener('click', function () {
      if (avantRaz) { options.appliquer(avantRaz); }
      if (avantSon) { sonFilmsChanger(avantSon); }
      effacerMessageRaz();
      if (bTermine) { bTermine.focus({ preventScroll: true }); }
    });
  }
  // Tout autre réglage fait disparaître le message : l'annulation ne parlerait plus de la même chose.
  if (corps) { corps.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.son-btn, .son-volume input, [data-pref-theme], [data-pref-confort], [data-pref-daltonien], [data-pref-taille], [data-pref-interligne], [data-pref-accent], [data-pref-police], [data-pref-animations], [data-pref-cartes]')) { effacerMessageRaz(); } }); }
  // Même flèche que partout ailleurs (modules/remonter/index.js), posée dans le panneau ; après le clic, le focus revient sur « Fermer ».
  if (corps && typeof remonterBrancherConteneur === 'function') { remonterBrancherConteneur(corps, panneau, '#affFermer'); }
  // À chaque ouverture : le panneau repart du haut, et le focus va sur « Fermer » (un lecteur d'écran annonce alors le panneau).
  // Feuille plein écran (téléphone et petite tablette) : le panneau cache la page, Tab doit donc rester dedans (brique commune modules/focus-garde).
  // Sur grand écran la page reste visible à côté : le panneau n'est pas bloquant, Tab circule librement.
  var pleinEcran = function () { return !!(window.matchMedia && window.matchMedia('(max-width: 768px)').matches); };
  if (typeof focusGarderDans === 'function') { focusGarderDans(panneau, function () { return !panneau.hidden && pleinEcran(); }); }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(function () {
      if (panneau.hidden) { effacerMessageRaz(); return; }
      panneau.setAttribute('aria-modal', pleinEcran() ? 'true' : 'false');
      if (corps) { corps.scrollTop = 0; }
      if (bFermer) { bFermer.focus({ preventScroll: true }); }
    }).observe(panneau, { attributes: true, attributeFilter: ['hidden'] });
  }
}

/* Appelée par appliquerPreferencesAffichage() : montre ou cache l'explication de la police grisée. */
function afficherNotePoliceAffichage(prefs) {
  if (typeof document === 'undefined') { return; }
  var note = document.getElementById('affPoliceNote');
  if (note) { note.hidden = !affichagePoliceGriseeParConfort(prefs); }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { affichageRemisAuDepart: affichageRemisAuDepart, affichagePoliceGriseeParConfort: affichagePoliceGriseeParConfort, affichageComportementDefilement: affichageComportementDefilement, affichageResetChangeQuelqueChose: affichageResetChangeQuelqueChose };
}
