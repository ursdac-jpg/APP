// MOIS DE DIGEST PUBLIÉS : « Comprendre le cadre » (balayage) et « Comprendre les chiffres » (digest trimestriel) lisent un fichier par mois
// (AAAA-MM.md). Avant, ils demandaient à l'aveugle tous les mois possibles : chaque mois sans fichier donnait une erreur 404 dans la console,
// à chaque démarrage de l'application. Maintenant, ils lisent d'abord la liste des mois réellement publiés (digests.json, générée par
// scripts/genererManifesteDigests.js, jamais écrite à la main) et ne demandent que ces fichiers. Une seule source de vérité pour les deux modules.
// Chargé avant les deux modules (index.html). Logique testée sous Node : tests/manifesteDigests.test.js.

// Parmi les mois candidats (du plus récent au plus ancien), garde ceux que la liste annonce, dans le même ordre.
// Liste absente ou illisible : null (l'appelant retombe alors sur le comportement d'avant, jamais d'écran vide).
function digestsPubliesFiltrerMois(manifeste, candidats) {
  if (!manifeste || !Array.isArray(manifeste.mois)) { return null; }
  var publies = {};
  manifeste.mois.forEach(function (m) { publies[m] = true; });
  return (candidats || []).filter(function (m) { return publies[m] === true; });
}

// Pareil pour les documents annuels (type « portrait » ou « ue », années candidates en nombres).
function digestsPubliesFiltrerAnnees(manifeste, type, candidats) {
  if (!manifeste || !manifeste.annees) { return (manifeste && Array.isArray(manifeste.mois)) ? [] : null; }
  var publiees = {};
  (manifeste.annees[type] || []).forEach(function (a) { publiees[a] = true; });
  return (candidats || []).filter(function (a) { return publiees[a] === true; });
}

// Liste lue une seule fois par dossier et par session.
var _digestsPubliesCache = {};
function _digestsPubliesLireListe(base) {
  if (!_digestsPubliesCache[base]) {
    _digestsPubliesCache[base] = fetch(base + 'digests.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  return _digestsPubliesCache[base];
}

// base : dossier des digests, avec « / » final. candidats : mois possibles (« AAAA-MM »), du plus récent au plus ancien.
// Renvoie une promesse du sous-ensemble publié. Si la liste ne peut pas être lue, renvoie les candidats (comportement d'avant).
function digestsPubliesLireMois(base, candidats) {
  return _digestsPubliesLireListe(base).then(function (manifeste) {
    var filtres = digestsPubliesFiltrerMois(manifeste, candidats);
    return filtres === null ? candidats : filtres;
  });
}

// Même chose pour les documents annuels : type « portrait » ou « ue », candidats = années (nombres).
function digestsPubliesLireAnnees(base, type, candidats) {
  return _digestsPubliesLireListe(base).then(function (manifeste) {
    var filtres = digestsPubliesFiltrerAnnees(manifeste, type, candidats);
    return filtres === null ? candidats : filtres;
  });
}

if (typeof window !== 'undefined') { window.digestsPubliesLireMois = digestsPubliesLireMois; window.digestsPubliesLireAnnees = digestsPubliesLireAnnees; }

// Export CommonJS protégé : tests Node, sans effet dans le navigateur.
if (typeof module !== 'undefined') {
  module.exports = { digestsPubliesFiltrerMois: digestsPubliesFiltrerMois, digestsPubliesFiltrerAnnees: digestsPubliesFiltrerAnnees, digestsPubliesLireMois: digestsPubliesLireMois, digestsPubliesLireAnnees: digestsPubliesLireAnnees };
}
