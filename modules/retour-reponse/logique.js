// ============================================================
//  RETOUR APRÈS UNE RÉPONSE (brique commune, consigne 728, 07/12/2026)
//
//  Une personne qui a déjà obtenu une réponse de l'assistant et qui revient en arrière ne repart jamais de zéro :
//  - rien de modifié : la page des assistants dit que la réponse est déjà là, « Continuer » reste ouvert ;
//  - informations modifiées : elle est prévenue, peut redemander ou continuer avec ce qu'elle a ;
//  - une nouvelle réponse ne remplace jamais sans accord ce que la personne avait coché.
//
//  Chaque parcours fournit ses données (ce qui compte pour la réponse) ; les règles et les textes vivent ici.
//  Voir docs/MAQUETTE_RETOUR_APRES_REPONSE_2026-12-07.html (validée par Denis).
// ============================================================

// Empreinte de ce qui a servi à demander la réponse. Les espaces et retours à la ligne en trop ne comptent pas.
function retourReponseEmpreinte(parties) {
  return JSON.stringify((parties || []).map(function (p) {
    return String(p === null || p === undefined ? '' : p).replace(/\s+/g, ' ').trim();
  }));
}

// '' : pas de réponse ; 'la' : réponse là, rien de changé ; 'perimee' : les informations ont changé depuis.
// Sans empreinte gardée (ancienne sauvegarde), la réponse est considérée à jour.
function retourReponseSituation(aReponse, empreinteGardee, empreinteActuelle) {
  if (!aReponse) { return ''; }
  if (!empreinteGardee) { return 'la'; }
  return empreinteGardee === empreinteActuelle ? 'la' : 'perimee';
}

function _retourReponseBloc(attention, titre, texte, boutons) {
  return '<div class="cv-section retour-reponse' + (attention ? ' retour-reponse-attention' : '') + '" role="status">' +
    '<p class="mb-1"><strong>' + titre + '</strong></p>' +
    '<p class="' + (boutons ? 'mb-2' : 'mb-0') + '">' + texte + '</p>' +
    (boutons ? '<div class="d-flex gap-2 flex-wrap">' + boutons + '</div>' : '') +
    '</div>';
}

function _retourReponseBouton(action, libelle, principal) {
  return '<button type="button" class="btn ' + (principal ? 'btn-primary' : 'btn-outline-secondary') + ' btn-sm" data-retour-reponse="' + action + '">' + libelle + '</button>';
}

// Bloc en haut de la page des assistants (et de la page « Coller la réponse »).
//  o.situation : 'la' | 'perimee' ; o.nouvelleDemande : la personne a demandé à recommencer ; o.quoi : ce qu'elle a pu modifier (« votre CV ou la référence »).
function htmlRetourReponseDemande(o) {
  if (o.situation === 'perimee') {
    return _retourReponseBloc(true, 'Vos informations ont changé',
      'Vous avez modifié ' + o.quoi + ' depuis la réponse de l’assistant. Demandez-lui une nouvelle réponse ci-dessous pour qu’elle en tienne compte, ou continuez avec celle que vous avez.', '');
  }
  if (o.situation !== 'la') { return ''; }
  if (o.nouvelleDemande) {
    return _retourReponseBloc(false, 'Nouvelle demande', 'Votre réponse actuelle est gardée tant que la nouvelle n’est pas arrivée.',
      _retourReponseBouton('garder', 'Garder ma réponse actuelle', false));
  }
  return _retourReponseBloc(false, 'Votre réponse est déjà là', 'L’assistant a déjà répondu. Il n’y a rien à refaire : vous pouvez continuer.',
    _retourReponseBouton('nouvelle', 'Faire une nouvelle demande', false));
}

// Les choix d'assistant sont cachés seulement quand il n'y a rien à refaire.
function retourReponseMasqueLesAssistants(o) {
  return o.situation === 'la' && !o.nouvelleDemande;
}

// En haut du résultat, quand les informations ont changé depuis.
function htmlRetourReponseResultat(situation) {
  if (situation !== 'perimee') { return ''; }
  return _retourReponseBloc(true, 'Cette réponse date d’avant votre dernière modification',
    'Elle reste lisible. Pour qu’elle tienne compte de vos changements, demandez-en une nouvelle.',
    _retourReponseBouton('nouvelle', 'Faire une nouvelle demande', false));
}

// La nouvelle réponse n'a rien donné : celle d'avant reste affichée, et c'est dit.
function htmlRetourReponseEchec() {
  return _retourReponseBloc(true, 'La nouvelle réponse n’a pas pu être utilisée', 'Votre réponse précédente est gardée, la voici.', '');
}

// Une nouvelle réponse arrive alors que la personne avait coché des éléments : à elle de choisir.
//  o.nombre : cases cochées ; o.unite : [singulier, pluriel] ; o.lieu : nom de l'endroit où elle a coché.
function htmlRetourReponseArrivee(o) {
  var unite = o.unite[o.nombre > 1 ? 1 : 0];
  return _retourReponseBloc(true, 'Une nouvelle réponse est arrivée',
    'Vous aviez coché ' + o.nombre + ' ' + unite + ' dans « ' + o.lieu + ' » avec l’ancienne réponse. La nouvelle réponse remplace la liste : vos coches seront à refaire.',
    _retourReponseBouton('prendre', 'Prendre la nouvelle réponse', true) + _retourReponseBouton('ancienne', 'Garder l’ancienne', false));
}

// Branche les boutons des blocs ci-dessus : actions = { nouvelle: fn, garder: fn, prendre: fn, ancienne: fn }.
function brancherRetourReponse(actions) {
  if (typeof document === 'undefined') { return; }
  Array.prototype.forEach.call(document.querySelectorAll('[data-retour-reponse]'), function (b) {
    var action = actions[b.getAttribute('data-retour-reponse')];
    if (action) { b.addEventListener('click', action); }
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    retourReponseEmpreinte: retourReponseEmpreinte,
    retourReponseSituation: retourReponseSituation,
    retourReponseMasqueLesAssistants: retourReponseMasqueLesAssistants,
    htmlRetourReponseDemande: htmlRetourReponseDemande,
    htmlRetourReponseResultat: htmlRetourReponseResultat,
    htmlRetourReponseEchec: htmlRetourReponseEchec,
    htmlRetourReponseArrivee: htmlRetourReponseArrivee
  };
}
