/* Film du chemin « Ma fiche de préparation à l'entretien » de « Lettre et entretien en version rapide ». Clé : pret-entretien.
   Le film commence sur la page d'échange du chemin (celle qui porte sa vidéo, une fois le CV déposé, le chemin et l'objectif choisis : ce départ est joué hors film), puis montre ce qu'elle propose.
   Repères lus dans data/tempsModules.js : chemin « rapide » et « pas à pas ». Étapes : préparer, assistant, réponse, résultat, documents. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'pret-entretien',
  essentiel: 'À partir de votre CV seul, une fiche de synthèse en une seule réponse de l’assistant : votre présentation, les questions probables, un cas pratique, les questions à poser.',
  etapes: true,
  blocs: [
    { id: 'n1', cle: 'Le chemin', voix: 'Ma fiche de préparation à l’entretien. Votre CV est déjà déposé et votre objectif choisi : à partir de votre CV seul, un assistant en ligne prépare une fiche de synthèse, en une seule réponse.', sous_titre: 'Ma fiche d’entretien : une synthèse, en une seule réponse.' },
    { id: 'n2', cle: 'Deux repères', voix: 'Sur la vidéo, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran.', sous_titre: 'Temps : rapide. Autonomie : pas à pas.' },
    { id: 'n3', cle: 'L’étape Assistant', voix: 'Vous êtes à l’étape Assistant. Vous choisissez un assistant en ligne : l’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet. Vous n’avez rien à taper.', sous_titre: 'Vous choisissez un assistant. L’application prépare et copie tout pour vous.' },
    { id: 'n4', cle: 'Coller sa réponse', voix: 'Vous revenez ensuite coller sa réponse ici, dans le deuxième bloc. Vous obtenez une fiche : votre présentation, les questions probables, un cas pratique et les questions à poser. Votre CV n’est pas modifié.', sous_titre: 'Vous collez sa réponse ici. Une fiche : présentation, questions probables, cas pratique, questions à poser.' },
    { id: 'n5', cle: 'Aller plus loin', voix: 'C’est une fiche pour se faire une première idée de l’entretien : pas d’échange, et pas de retour sur vos réponses. Pour vous entraîner, choisissez M’entraîner à un entretien, dans Me préparer à candidater. Et pour la lettre, il y a la lettre rapide.', sous_titre: 'Pas d’échange. S’entraîner : « M’entraîner à un entretien ». La lettre : la lettre rapide.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : départ du module, dépôt du CV fictif, choix du chemin, objectif, jusqu'à la page d'échange.
    await C.arriverSurEchangeRapide(o, 'entretien');
    o.commencer();
    await o.bloc('n1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('n2');
    await o.survol(p.locator('.vp-bouton .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.vp-bouton .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('n3');
    await o.defiler(250, 1400); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('n4');
    await C.versElement(o, '#prepLEEchangeBlocB', 160); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('n5');
    await o.defiler(0, 1200); await dormir(1.5);
    await o.finDeVoix(1.0);
  }
};
