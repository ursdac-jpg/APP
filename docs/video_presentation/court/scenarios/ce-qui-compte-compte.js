/* Partie « Ce qui compte » de « Ce qui compte pour moi » (environ 40 secondes) : les deux cartes de la partie. Clé : ce-qui-compte-compte.
   Textes de voix validés par Denis le 25/11/2026. */
const { jouerPartie } = require('./ce-qui-compte-commun');
module.exports = {
  cleApp: 'ce-qui-compte-compte',
  essentiel: 'Deux cartes pour dire ce qui compte pour vous dans un travail : dix-neuf repères à ranger, et vos conditions de travail.',
  blocs: [
    { id: 'c1', cle: 'La partie', voix: 'Cette partie s’appelle Ce qui compte. Elle contient deux cartes : ce que vous attendez d’un travail, et les conditions dans lesquelles vous vous sentez bien.', sous_titre: 'Ce qui compte : ce que vous attendez d’un travail, et dans quelles conditions.' },
    { id: 'c2', cle: 'Les deux cartes', voix: 'Ce qui compte au travail propose dix-neuf repères à ranger en trois piles : essentiel, important, moins important pour l’instant. Comment je veux travailler passe en revue le lieu, le rythme, les horaires, le contact, le cadre et les déplacements : ce que vous voulez, ce à quoi vous pouvez vous adapter, ce que vous préférez éviter.', sous_titre: 'Dix-neuf repères à ranger en trois piles, puis vos conditions de travail.' },
    { id: 'c2b', cle: 'Les repères des cartes', voix: 'Sur chaque carte, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut.', sous_titre: 'Chaque carte : temps un peu plus long, autonomie des choix à faire.' },
    { id: 'c3', cle: 'Une carte s’ouvre', voix: 'Vos choix restent les vôtres. L’application ne note rien et ne tire aucune conclusion sur vous. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez.', sous_titre: 'Vos choix restent les vôtres. L’application ne note rien.' }
  ],
  async jouer(o) { await jouerPartie(o, 1, 'valeurs'); }
};
