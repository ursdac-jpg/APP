/* ============================================================
   data/textesMetiers.js
   ------------------------------------------------------------
   Les textes simples des fiches « Au quotidien » (consigne 1087, modèle validé le 25/12/2026), écrits à la main à partir du texte officiel
   de chaque métier (data/rome/fiche_*.js et data/contextesRome.js). Rien d'inventé : une information absente des données n'est pas écrite.
   Les métiers les plus recherchés d'abord ; les autres gardent le texte officiel.

   Par code du ROME : nom (le nom exact de la fiche), b (« En bref » : le métier, ses contraintes, la façon d'y entrer), t (les tâches, rangées
   sous un petit titre), q (avec quoi), d (questions propres au métier pour un professionnel), r (facultatif : mise en garde métier rare).
   Un fichier par première lettre du code (data/textesMetiers/A.js, B.js...), chargé à la demande avec la fiche. Jamais de tiret long, accents partout, pas de « on ».
   ============================================================ */

var TEXTES_METIERS = {};

// Pour les tests Node : tous les fichiers par lettre réunis.
if (typeof module !== 'undefined' && module.exports) {
  require('fs').readdirSync(require('path').join(__dirname, 'textesMetiers')).forEach(function (nom) { Object.assign(TEXTES_METIERS, require('./textesMetiers/' + nom)); });
  module.exports = { TEXTES_METIERS: TEXTES_METIERS };
}
