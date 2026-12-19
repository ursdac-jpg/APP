/* modules/cv-core/rattacherEmployeursIA.js
   L'assistant recopie souvent l'employeur avec la ville (« ADMR, Périgueux ») alors que le dossier les range à part (« ADMR » et « Périgueux ») :
   l'application ne reconnaissait plus l'emploi et l'affichait deux fois sur l'écran des choix. Cette règle unique remet, dans la réponse lue,
   le poste et l'employeur tels qu'ils sont écrits dans le dossier. */
var _rattacherNormaliser = (typeof normaliserTexte === 'function') ? normaliserTexte
  : (typeof require === 'function' ? require('../../data/metiers.js').normaliserTexte : function (t) { return String(t || '').toLowerCase(); });

function _cleEmployeur(texte) {
  return _rattacherNormaliser(String(texte || '')).replace(/[^a-z0-9]+/g, ' ').trim();
}

// entree = { poste, entreprise } de la réponse ; experiences = emplois du dossier ; personnelles = activités personnelles du dossier.
function rattacherEmployeurIA(entree, experiences, personnelles) {
  if (!entree || !entree.poste) { return entree; }
  var poste = _cleEmployeur(entree.poste);
  var lu = _cleEmployeur(entree.entreprise);
  var memePoste = (experiences || []).filter(function (e) { return _cleEmployeur(e.poste) === poste; });
  var trouvee = memePoste.filter(function (e) { return _cleEmployeur(e.entreprise) === lu; })[0] ||
    memePoste.filter(function (e) {
      return lu && e.lieu && (lu === _cleEmployeur((e.entreprise || '') + ' ' + e.lieu) || lu === _cleEmployeur(e.lieu));
    })[0];
  if (trouvee) {
    entree.poste = trouvee.poste;
    entree.entreprise = trouvee.entreprise || '';
    return entree;
  }
  // Une activité personnelle n'a pas d'employeur : celui que l'assistant ajoute (« Recyclerie ») n'est pas gardé.
  if (!memePoste.length && (personnelles || []).some(function (p) { return _cleEmployeur(p.intitule) === poste; })) {
    entree.entreprise = '';
  }
  return entree;
}

// Applique la règle aux trois listes d'emplois d'une réponse du CV déjà lue.
function rattacherEmployeursIA(recommandations, experiences, personnelles) {
  var reco = recommandations || {};
  [reco.experiencesAMettreEnAvant, reco.savoirFaireParExperience, reco.regroupementExperiences && reco.regroupementExperiences.experiencesRetenues]
    .forEach(function (liste) {
      (liste || []).forEach(function (entree) { rattacherEmployeurIA(entree, experiences, personnelles); });
    });
  return reco;
}

// Deux employeurs peuvent désigner la même place : l'un des deux est vide, ou les mots du plus court sont dans le plus long.
function employeursCompatiblesIA(a, b) {
  var motsA = _cleEmployeur(a).split(' ').filter(Boolean);
  var motsB = _cleEmployeur(b).split(' ').filter(Boolean);
  if (!motsA.length || !motsB.length) { return true; }
  var court = motsA.length <= motsB.length ? motsA : motsB;
  var long = court === motsA ? motsB : motsA;
  return court.every(function (m) { return long.indexOf(m) !== -1; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { rattacherEmployeurIA: rattacherEmployeurIA, rattacherEmployeursIA: rattacherEmployeursIA, employeursCompatiblesIA: employeursCompatiblesIA };
}
