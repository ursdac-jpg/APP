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
// Condensé court, jamais le texte lui-même : ni le CV ni une lettre de recommandation ne sont recopiés dans la sauvegarde.
function retourReponseEmpreinte(parties) {
  var texte = JSON.stringify((parties || []).map(function (p) {
    return String(p === null || p === undefined ? '' : p).replace(/\s+/g, ' ').trim();
  }));
  var a = 2166136261;
  var b = 5381;
  for (var i = 0; i < texte.length; i++) {
    var c = texte.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b, 33) ^ c;
  }
  return texte.length + '-' + (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}

// ---------- Réponses qui deviennent un document (lettre, préparation d'entretien) ----------
// Mémorise, à côté du document, ce qui l'a demandé (vide s'il vient d'un autre parcours) et ce qu'il contenait en arrivant.
function retourReponseNoter(doc, empreinteDemande, signature) {
  doc.retour = { empreinte: empreinteDemande || '', recu: signature };
}
// La personne a-t-elle retouché le document depuis son arrivée ?
function retourReponseRetouchee(doc, signature) {
  return !!(doc && doc.retour && doc.retour.recu !== signature);
}
// Passer d'une version de lettre à l'autre n'est pas une retouche.
function retourReponseSignatureLettre(l) {
  l = l || {};
  var versions = l.versions || [];
  var active = versions[l.versionActive || 0] || {};
  var courante = (l.lettre && l.lettre.texte) || '';
  var parties = [];
  versions.forEach(function (v) { parties.push(v.objet, v.texte); });
  parties.push(courante !== (active.texte || '') ? courante : '');
  return retourReponseEmpreinte(parties);
}
function retourReponseSignatureEntretien(f) {
  f = f || {};
  return retourReponseEmpreinte([f.presentation, JSON.stringify(f.pointsAPreparer || []), JSON.stringify(f.questionsAnticipees || []), JSON.stringify(f.questionsDuCandidat || [])]);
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

// onclick : pour une page qui ne passe pas par brancherRetourReponse (« Vos documents »).
function _retourReponseBouton(action, libelle, principal, onclick) {
  return '<button type="button" class="btn ' + (principal ? 'btn-primary' : 'btn-outline-secondary') + ' btn-sm" data-retour-reponse="' + action + '"' +
    (onclick ? ' onclick="' + onclick + '"' : '') + '>' + libelle + '</button>';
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
    // o.suite : ce que la nouvelle réponse fera, quand le parcours ne remplace pas l'ancienne.
    return _retourReponseBloc(false, 'Nouvelle demande', o.suite || 'Votre réponse actuelle est gardée tant que la nouvelle n’est pas arrivée.',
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
function htmlRetourReponseResultat(situation, onclick) {
  if (situation !== 'perimee') { return ''; }
  return _retourReponseBloc(true, 'Cette réponse date d’avant votre dernière modification',
    'Elle reste lisible. Pour qu’elle tienne compte de vos changements, demandez-en une nouvelle.',
    _retourReponseBouton('nouvelle', 'Faire une nouvelle demande', false, onclick));
}

// Écran « Réponse » quand le document est déjà arrivé : le voir, ou coller une autre réponse.
//  o.titre, o.voir : libellés propres au parcours.
function htmlRetourReponseImportee(o) {
  return _retourReponseBloc(false, o.titre, o.texte || 'Vous pouvez la voir, ou coller une autre réponse de l’assistant.',
    _retourReponseBouton('voir', o.voir, true) + _retourReponseBouton('recoller', 'Coller une nouvelle réponse', false));
}

// La nouvelle réponse n'a rien donné : celle d'avant reste affichée, et c'est dit.
function htmlRetourReponseEchec() {
  return _retourReponseBloc(true, 'La nouvelle réponse n’a pas pu être utilisée', 'Votre réponse précédente est gardée, la voici.', '');
}

// Une nouvelle réponse arrive alors que la personne avait travaillé sur l'ancienne : à elle de choisir.
//  Cases cochées : o.nombre, o.unite : [singulier, pluriel], o.lieu. Document retouché : o.retouche (« votre lettre »).
//  Texte retouché ailleurs que dans « Vos documents » : o.retouche et o.ou. Analyse dont des points ont été traités : o.traites (nombre).
//  Liste relue ligne par ligne : o.perdus (lignes dont le travail ne peut pas être repris), o.repris (lignes qui le gardent).
//  Autre chose que des lignes : o.unite : [singulier, pluriel] et o.detail (ce que « votre travail » recouvre).
function htmlRetourReponseArrivee(o) {
  var explication;
  if (o.perdus) {
    var u = o.unite || ['ligne', 'lignes'];
    explication = 'La nouvelle réponse ne reprend pas tout à l’identique : votre travail sur ' + o.perdus + ' ' + u[o.perdus > 1 ? 1 : 0] + ' serait perdu' +
      ' (' + (o.detail || 'votre choix, vos mots ou votre réponse') + ').' + (o.repris ? ' Sur ' + o.repris + (o.repris > 1 ? ' autres ' : ' autre ') + u[o.repris > 1 ? 1 : 0] + ', il est repris.' : '');
  } else if (o.reponses) {
    explication = 'Vous aviez écrit ' + o.reponses + (o.reponses > 1 ? ' réponses' : ' réponse') + ' aux questions de l’ancienne lecture. La nouvelle pose d’autres questions : ' +
      (o.reponses > 1 ? 'ces réponses seront effacées' : 'cette réponse sera effacée') + '. Vos réponses aux questions générales restent.';
  } else if (o.traites) {
    explication = 'Vous aviez déjà traité ' + o.traites + (o.traites > 1 ? ' points' : ' point') + ' de l’ancienne analyse. Avec la nouvelle, ce suivi repart de zéro. Les changements faits dans votre CV restent.';
  } else if (o.retouche && o.ou) {
    explication = 'Vous aviez retouché ' + o.retouche + ' ' + o.ou + '. La nouvelle réponse le remplace : vos retouches seront perdues.';
  } else if (o.retouche) {
    explication = 'Vous aviez retouché ' + o.retouche + ' dans « Vos documents ». La nouvelle réponse la remplace : vos retouches seront perdues.';
  } else {
    explication = 'Vous aviez coché ' + o.nombre + ' ' + o.unite[o.nombre > 1 ? 1 : 0] + ' dans « ' + o.lieu + ' » avec l’ancienne réponse. La nouvelle réponse remplace la liste : vos coches seront à refaire.';
  }
  return _retourReponseBloc(true, 'Une nouvelle réponse est arrivée', explication,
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
    htmlRetourReponseImportee: htmlRetourReponseImportee,
    retourReponseNoter: retourReponseNoter,
    retourReponseRetouchee: retourReponseRetouchee,
    retourReponseSignatureLettre: retourReponseSignatureLettre,
    retourReponseSignatureEntretien: retourReponseSignatureEntretien,
    htmlRetourReponseArrivee: htmlRetourReponseArrivee
  };
}
