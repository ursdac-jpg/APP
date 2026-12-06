// FOCUS GARDÉ DANS UNE FENÊTRE COMMUNE (05/12/2026, chantier « Mon affichage », point 3 de la liste validée par Denis).
// Quand une fenêtre recouvre toute la page (un panneau plein écran sur téléphone, par exemple), la touche Tab ne doit pas partir vers la page cachée derrière :
// à la dernière commande, Tab revient à la première ; à la première, Maj+Tab va à la dernière. Un clavier ou un lecteur d'écran reste ainsi dans la fenêtre.
// Ne jamais recopier ce garde dans un module : l'appeler ici. (La visite guidée de js/app.js garde pour l'instant le sien : dette notée dans docs/BRIQUES_COMMUNES.md.)
// Échap n'est pas géré ici : chaque fenêtre sait comment elle se ferme et où rendre le focus.

// Logique pure (testée sous Node). nb = nombre de commandes atteignables dans la fenêtre, index = rang de la commande qui a le focus (-1 si le focus est hors de la fenêtre),
// arriere = Maj+Tab. Renvoie le rang où forcer le focus, ou -1 quand le navigateur peut avancer tout seul (cas ordinaire, au milieu de la fenêtre).
function focusGardeDestination(nb, index, arriere) {
  if (!(nb > 0)) { return -1; }
  if (index < 0) { return arriere ? nb - 1 : 0; }
  if (arriere && index === 0) { return nb - 1; }
  if (!arriere && index === nb - 1) { return 0; }
  return -1;
}

var FOCUS_GARDE_SELECTEUR = 'a[href], button, input, select, textarea, [tabindex]';

// Les commandes que le clavier atteint vraiment : ni désactivées, ni cachées, ni retirées de l'ordre de Tab.
function focusGardeElements(conteneur) {
  return Array.prototype.slice.call(conteneur.querySelectorAll(FOCUS_GARDE_SELECTEUR)).filter(function (el) {
    if (el.disabled || el.hidden || el.getAttribute('tabindex') === '-1') { return false; }
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  });
}

// Branche le garde sur un conteneur. estActif() dit si le garde doit agir à cet instant (fenêtre ouverte, et plein écran seulement si c'est le cas).
function focusGarderDans(conteneur, estActif) {
  if (typeof document === 'undefined' || !conteneur) { return; }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) { return; }
    if (typeof estActif === 'function' && !estActif()) { return; }
    var elements = focusGardeElements(conteneur);
    var cible = focusGardeDestination(elements.length, elements.indexOf(document.activeElement), e.shiftKey);
    if (cible < 0) { return; }
    e.preventDefault();
    elements[cible].focus({ preventScroll: true });
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { focusGardeDestination: focusGardeDestination };
}
