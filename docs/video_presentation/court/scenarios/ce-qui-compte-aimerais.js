/* Partie « Ce que j'aimerais » de « Ce qui compte pour moi » (environ 40 secondes) : les trois cartes de la partie. Clé : ce-qui-compte-aimerais.
   Textes de voix validés par Denis le 25/11/2026. */
const { jouerPartie } = require('./ce-qui-compte-commun');
module.exports = {
  cleApp: 'ce-qui-compte-aimerais',
  essentiel: 'Trois cartes pour mettre des mots sur vos envies : ce que vous voudriez vivre, apprendre ou créer, les personnes qui vous inspirent, votre journée idéale de travail.',
  blocs: [
    { id: 'c1', cle: 'La partie', voix: 'Cette partie s’appelle Ce que j’aimerais. Elle contient trois cartes pour mettre des mots sur vos envies : si tout était possible, qu’est-ce que vous voudriez vivre, apprendre ou créer ?', sous_titre: 'Ce que j’aimerais : trois cartes pour mettre des mots sur vos envies.' },
    { id: 'c2', cle: 'Les trois cartes', voix: 'Si rien ne m’arrêtait vous invite à écrire quelques envies, puis à en retenir trois. Ceux qui m’inspirent parle d’une personne, d’un personnage ou d’une œuvre qui vous marque. Ma journée idéale de travail décrit une journée qui vous ferait du bien, du réveil jusqu’au soir.', sous_titre: 'Des envies, des personnes qui vous inspirent, une journée idéale de travail.' },
    { id: 'c2b', cle: 'Les repères des cartes', voix: 'Sur chaque carte, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut.', sous_titre: 'Chaque carte : temps un peu plus long, autonomie des choix à faire.' },
    { id: 'c3', cle: 'Une carte s’ouvre', voix: 'Il n’y a ni bonne ni mauvaise réponse, et rien n’est noté. Vous commencez par la carte que vous voulez. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez.', sous_titre: 'Ni bonne ni mauvaise réponse, rien n’est noté.' }
  ],
  async jouer(o) { await jouerPartie(o, 0, 'envies'); }
};
