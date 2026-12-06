/* Film « Voir les réglages du CV », VERSION TÉLÉPHONE (clé de geste : reglages-cv-tel). Décision de Denis du 04/12/2026 (option B) : mêmes quatorze passages, mêmes NOMS de passage que la version ordinateur
   (la frise et les extraits par carte les retrouvent par leur nom). Même parcours que la version ordinateur, joué sur l'écran réel du téléphone (390 x 720, un doigt, une seule colonne, boutons fixes du haut et du bas).
   Voix : celle de la version ordinateur, avec « toucher » à la place de « cliquer » ; texte à faire valider par Denis comme les autres. */
const base = require('./reglages-cv.js');
const tel = (t) => t.replace(/Un autre clic/g, 'Un autre toucher').replace(/en un clic/g, 'en un toucher').replace(/un clic/g, 'un toucher').replace(/Un clic/g, 'Un toucher').replace(/passez dessus, ou touchez-les/g, 'touchez-les');
module.exports = Object.assign({}, base, {
  cleApp: 'reglages-cv-tel',
  format: 'telephone',
  zone: { haut: 130, bas: 640 },
  blocs: base.blocs.map((x) => Object.assign({}, x, { voix: tel(x.voix), sous_titre: tel(x.sous_titre) }))
});
