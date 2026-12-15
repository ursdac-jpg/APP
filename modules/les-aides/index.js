/* Page « Les aides » (route 'les-aides') : recherche avec les mots de tous les jours, choix par situation, puis la fiche de « Comprendre le cadre ».
   Rien n’est enregistré : la recherche en cours ne vit que le temps de la page ouverte, pour la retrouver en revenant d’une fiche. */
var _lesAidesEtat = { texte: '', situation: '', tout: false };

function _lesAidesEchapper(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function _lesAidesDepartement() { return (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null; }
function _lesAidesReglages() {
  return {
    AIDES_SITUATION_DU_RAYON: AIDES_SITUATION_DU_RAYON, AIDES_FICHES_ANCIENNES: AIDES_FICHES_ANCIENNES,
    AIDES_SITUATIONS_PAR_FICHE: AIDES_SITUATIONS_PAR_FICHE
  };
}

function _lesAidesRenduResultats() {
  var toutes = lesAidesListe(INDEX_FICHES_CADRE, _lesAidesReglages(), _lesAidesDepartement());
  var rien = !_lesAidesEtat.texte.trim() && !_lesAidesEtat.situation;
  if (rien && !_lesAidesEtat.tout) {
    return '<div class="text-center mb-3"><button type="button" class="btn btn-outline-primary" data-aides-tout>Voir toutes les aides (' + toutes.length + ')</button></div>';
  }
  var liste = lesAidesFiltrer(toutes, _lesAidesEtat.texte, _lesAidesEtat.situation, AIDES_SYNONYMES,
    typeof motsProchesERIP === 'function' ? motsProchesERIP : null);
  if (!liste.length) {
    return '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle" aria-hidden="true"></i> Aucune aide trouvée avec ces mots. Essayez un mot plus court, ou choisissez une situation au-dessus. Un conseiller, ou le CCAS de votre commune, peut aussi vous orienter.</div>';
  }
  return '<p class="la-compteur" role="status">' + liste.length + (liste.length > 1 ? ' aides' : ' aide') + '</p><div class="la-liste">' +
    liste.map(function (a) {
      return '<button type="button" class="btn btn-outline-secondary la-resultat' + (a.abandonnee ? ' la-abandonnee' : '') + '" data-aides-fiche="' + a.rayon + '/' + a.id + '">' +
        '<strong>' + _lesAidesEchapper(a.titre) + '</strong><span>' + _lesAidesEchapper(a.quoi) + '</span></button>';
    }).join('') + '</div>';
}

function _lesAidesRenduSituations() {
  return AIDES_SITUATIONS.map(function (s) {
    var actif = _lesAidesEtat.situation === s[0];
    return '<button type="button" class="btn btn-sm ' + (actif ? 'btn-primary' : 'btn-outline-primary') + '" data-aides-situation="' + s[0] + '" aria-pressed="' + actif + '">' + s[1] + '</button>';
  }).join('');
}

function _lesAidesRenduDepartement() {
  var dep = _lesAidesDepartement();
  return '<span>Aides locales :</span>' + [['24', 'Dordogne'], ['87', 'Haute-Vienne']].map(function (d) {
    var actif = dep === d[0];
    return '<button type="button" class="btn btn-sm ' + (actif ? 'btn-secondary' : 'btn-outline-secondary') + '" data-aides-departement="' + d[0] + '" aria-pressed="' + actif + '">' + d[1] + '</button>';
  }).join('');
}

function _lesAidesActualiser() {
  var zone = document.getElementById('lesAidesResultats');
  if (zone) { zone.innerHTML = _lesAidesRenduResultats(); }
  var situations = document.getElementById('lesAidesSituations');
  if (situations) { situations.innerHTML = _lesAidesRenduSituations(); }
  var departement = document.getElementById('lesAidesDepartement');
  if (departement) { departement.innerHTML = _lesAidesRenduDepartement(); }
}

function pageLesAides() {
  var annuaire = (typeof mtOuvert === 'function' && mtOuvert());
  app.innerHTML =
    (typeof barreRepereNavigation === 'function' ? barreRepereNavigation([{ label: 'Les aides' }], 0) : '') +
    '<div class="la-page">' +
      '<div class="text-center mb-3"><h1><i class="bi bi-life-preserver" aria-hidden="true"></i> Les aides</h1>' +
      '<p class="mb-0">Dites ce dont vous avez besoin, avec vos mots.</p></div>' +
      '<div class="input-group input-group-lg mb-2">' +
        '<span class="input-group-text" aria-hidden="true"><i class="bi bi-search"></i></span>' +
        '<input type="search" class="form-control" id="lesAidesRecherche" placeholder="Exemple : loyer, essence, fin de chômage" aria-label="Rechercher une aide" autocomplete="off" value="' + _lesAidesEchapper(_lesAidesEtat.texte) + '">' +
        '<button type="button" class="btn btn-outline-secondary" data-aides-effacer>Effacer</button>' +
      '</div>' +
      '<div class="la-jetons mb-2" id="lesAidesSituations">' + _lesAidesRenduSituations() + '</div>' +
      '<div class="la-jetons la-departement mb-3" id="lesAidesDepartement">' + _lesAidesRenduDepartement() + '</div>' +
      '<div id="lesAidesResultats">' + _lesAidesRenduResultats() + '</div>' +
      '<div class="comprendre-le-cadre-encart mt-3"><i class="bi bi-info-circle" aria-hidden="true"></i> Cette page ne calcule pas vos droits : c’est l’organisme qui décide. Chaque fiche donne le lien officiel et la date de vérification.</div>' +
      (annuaire ? '<div class="text-center mt-2"><button type="button" class="btn btn-outline-secondary" data-aides-structures><i class="bi bi-geo-alt" aria-hidden="true"></i> Trouver une structure près de chez moi</button></div>' : '') +
    '</div>' +
    (typeof barreNavigation === 'function'
      ? '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: "naviguerVers('cv')" }) + '</div>'
      : '');

  var champ = document.getElementById('lesAidesRecherche');
  champ.addEventListener('input', function () {
    _lesAidesEtat.texte = champ.value;
    document.getElementById('lesAidesResultats').innerHTML = _lesAidesRenduResultats();
  });
  app.querySelector('.la-page').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) { return; }
    if (b.hasAttribute('data-aides-effacer')) { _lesAidesEtat = { texte: '', situation: '', tout: false }; champ.value = ''; _lesAidesActualiser(); champ.focus(); return; }
    if (b.hasAttribute('data-aides-tout')) { _lesAidesEtat.tout = true; _lesAidesActualiser(); return; }
    if (b.dataset.aidesSituation) {
      _lesAidesEtat.situation = _lesAidesEtat.situation === b.dataset.aidesSituation ? '' : b.dataset.aidesSituation;
      _lesAidesActualiser();
      var meme = app.querySelector('[data-aides-situation="' + b.dataset.aidesSituation + '"]');
      if (meme) { meme.focus(); }
      return;
    }
    if (b.dataset.aidesDepartement) {
      if (_lesAidesDepartement() === b.dataset.aidesDepartement) { if (typeof oublierDepartementRessources === 'function') { oublierDepartementRessources(); } }
      else if (typeof memoriserDepartementRessources === 'function') { memoriserDepartementRessources(b.dataset.aidesDepartement); }
      _lesAidesActualiser();
      return;
    }
    if (b.hasAttribute('data-aides-structures')) { naviguerVers('mon-territoire-intro'); return; }
    if (b.dataset.aidesFiche) {
      var parts = b.dataset.aidesFiche.split('/');
      if (typeof trackEvenement === 'function') { trackEvenement('les_aides_fiche_ouverte', { rayon: parts[0] }); }
      comprendreLeCadreOuvrirFiche(parts[0], parts[1], null, null, null, true);
    }
  });
  if (typeof trackEvenement === 'function') { trackEvenement('les_aides_affichee'); }
}
