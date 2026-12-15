/* Page « Les aides » : choix et recherche, sans affichage (testé par tests/lesAides.test.js).
   L’index des fiches (data/indexFichesCadre.js) est généré depuis les fiches ; les réglages sont dans data/aides.js. */
var LES_AIDES_MOTS_VIDES = ['les', 'des', 'une', 'pour', 'mon', 'mes', 'ma', 'plus', 'pas', 'avec', 'sans', 'aux', 'dans', 'que', 'qui', 'est', 'suis', 'veux', 'besoin', 'aide', 'aides', 'payer', 'trouver', 'faire', 'cherche'];

function lesAidesNormaliser(texte) {
  return String(texte || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// La liste des aides : fiches au format d’aide (ajoutées toutes seules) + anciennes fiches désignées. Une aide d’un autre département que le vôtre n’est pas proposée.
function lesAidesListe(index, reglages, departement) {
  var anciennes = {};
  (reglages.AIDES_FICHES_ANCIENNES || []).forEach(function (id) { anciennes[id] = true; });
  return (index || []).filter(function (f) {
    if (!f.aide && !anciennes[f.id]) { return false; }
    if (departement && (f.territoire === '24' || f.territoire === '87') && f.territoire !== departement) { return false; }
    return true;
  }).map(function (f) {
    var rayon = reglages.AIDES_SITUATION_DU_RAYON[f.rayon];
    return {
      id: f.id, rayon: f.rayon, titre: f.titre, quoi: f.pour_qui || '', tags: f.tags || [],
      situations: reglages.AIDES_SITUATIONS_PAR_FICHE[f.id] || (rayon ? [rayon] : []),
      abandonnee: /^Abandonné : /.test(f.titre)
    };
  });
}

// Un mot tapé et ses voisins de tous les jours (« essence » vaut aussi « carburant »).
function _lesAidesVariantes(mot, synonymes) {
  var sorties = [mot];
  (synonymes || []).forEach(function (groupe) {
    if (groupe.indexOf(mot) !== -1) { sorties = sorties.concat(groupe); }
  });
  return sorties;
}

// Un mot court (« ass », « cpf », « bus ») doit être un mot entier ; un mot plus long peut être un début de mot.
function _lesAidesContient(texteCadre, mot) {
  return mot.length <= 3 ? texteCadre.indexOf(' ' + mot + ' ') !== -1 || texteCadre.indexOf(' ' + mot + 's ') !== -1 : texteCadre.indexOf(' ' + mot) !== -1;
}

function lesAidesFiltrer(liste, texte, situation, synonymes, motsProches) {
  var tous = lesAidesNormaliser(texte).split(' ').filter(Boolean);
  var mots = tous.filter(function (m) { return m.length > 1 && LES_AIDES_MOTS_VIDES.indexOf(m) === -1; });
  if (!mots.length) { mots = tous.filter(function (m) { return m.length > 1; }); }
  var resultats = [];
  liste.forEach(function (a) {
    if (situation && a.situations.indexOf(situation) === -1) { return; }
    if (!tous.length) { resultats.push({ aide: a, rang: 0 }); return; }
    if (!mots.length) { return; }
    var titre = ' ' + lesAidesNormaliser(a.titre) + ' ';
    var tout = titre + lesAidesNormaliser(a.quoi + ' ' + a.tags.join(' ')) + ' ';
    var rang = 0;
    var tousTrouves = mots.every(function (mot) {
      var singulier = mot.length > 4 ? mot.replace(/[sx]$/, '') : mot;
      var variantes = _lesAidesVariantes(singulier, synonymes);
      if (variantes.some(function (v) { return _lesAidesContient(titre, v); })) { return true; }
      rang = Math.max(rang, 1);
      if (variantes.some(function (v) { return _lesAidesContient(tout, v); })) { return true; }
      rang = 2;
      return !!(motsProches && mot.length >= 5 && tout.trim().split(' ').some(function (m) { return m.length >= 4 && motsProches(mot, m); }));
    });
    if (tousTrouves) { resultats.push({ aide: a, rang: rang }); }
  });
  return resultats.sort(function (x, y) {
    if (x.aide.abandonnee !== y.aide.abandonnee) { return x.aide.abandonnee ? 1 : -1; }
    return x.rang - y.rang || x.aide.titre.localeCompare(y.aide.titre, 'fr');
  }).map(function (r) { return r.aide; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { lesAidesNormaliser: lesAidesNormaliser, lesAidesListe: lesAidesListe, lesAidesFiltrer: lesAidesFiltrer };
}
