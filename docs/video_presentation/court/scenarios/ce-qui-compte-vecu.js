/* Partie « Ce que j'ai vécu » de « Ce qui compte pour moi » (environ 40 secondes) : les deux cartes de la partie. Clé : ce-qui-compte-vecu.
   Textes de voix validés par Denis le 25/11/2026. */
const { jouerPartie } = require('./ce-qui-compte-commun');
module.exports = {
  cleApp: 'ce-qui-compte-vecu',
  essentiel: 'Deux cartes pour parler de ce que vous avez vécu : vos expériences côté ressenti, et ce qui vous a aidé dans les moments difficiles.',
  blocs: [
    { id: 'c1', cle: 'La partie', voix: 'Cette partie s’appelle Ce que j’ai vécu. Elle contient deux cartes : vos expériences, et ce qui vous a aidé.', sous_titre: 'Ce que j’ai vécu : vos expériences, et ce qui vous a aidé.' },
    { id: 'c2', cle: 'Les deux cartes', voix: 'Mes expériences, côté ressenti vous demande, pour un emploi, un stage, un bénévolat ou une activité, ce que vous avez aimé, ce qui a pesé, et comment vous en sortiez. Ce qui m’a aidé quand c’était difficile liste des appuis, des habitudes, des personnes. Cette carte ne cherche pas à expliquer vos difficultés.', sous_titre: 'Ce que vous avez aimé, ce qui a pesé, et les appuis qui vous ont aidé.' },
    { id: 'c2b', cle: 'Les repères des cartes', voix: 'Sur chaque carte, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut.', sous_titre: 'Chaque carte : temps à votre rythme, autonomie des choix à faire.' },
    { id: 'c3', cle: 'Une carte s’ouvre', voix: 'Vous écrivez avec vos mots, à votre rythme, et vous pouvez passer une question. Rien n’est enregistré sans votre accord. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez.', sous_titre: 'Vos mots, à votre rythme. Rien n’est enregistré sans votre accord.' }
  ],
  async jouer(o) { await jouerPartie(o, 2, 'experiences'); }
};
