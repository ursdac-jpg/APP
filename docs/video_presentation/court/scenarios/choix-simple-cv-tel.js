/* Film « Modèle, couleur, formes », VERSION TÉLÉPHONE (clé de geste : choix-simple-cv-tel). Même règle que « reglages-cv-tel » (décision de Denis du 04/12/2026, option B) : mêmes passages,
   mêmes NOMS de passage que la version ordinateur (la frise les retrouve par leur nom), même parcours joué sur l'écran réel du téléphone (un doigt, une seule colonne, boutons fixes du haut et du bas).
   Voix et sous-titres : exactement ceux de la version ordinateur (aucun « cliquer » dans le texte), à faire valider une seule fois par Denis. */
const base = require('./choix-simple-cv.js');
module.exports = Object.assign({}, base, {
  cleApp: 'choix-simple-cv-tel',
  format: 'telephone',
  zone: { haut: 130, bas: 640 }
});
