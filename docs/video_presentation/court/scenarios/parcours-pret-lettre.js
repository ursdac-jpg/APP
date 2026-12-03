/* Film du chemin « Ma lettre de motivation rapide » de « Lettre et entretien en version rapide ». Clé : pret-lettre.
   Le film commence sur la page d'échange du chemin (celle qui porte sa vidéo, une fois le CV déposé, le chemin et l'objectif choisis : ce départ est joué hors film), puis montre ce qu'elle propose.
   Repères lus dans data/tempsModules.js : chemin « rapide » et « pas à pas ». Étapes : préparer, assistant, réponse, résultat, documents. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'pret-lettre',
  essentiel: 'À partir de votre CV seul, un assistant en ligne vous propose deux lettres de motivation et vous choisissez : le papier tout de suite.',
  etapes: true,
  blocs: [
    { id: 'l1', cle: 'Le chemin', voix: 'Ma lettre de motivation rapide. Votre CV est déjà déposé et votre objectif choisi : à partir de votre CV seul, un assistant en ligne vous propose deux lettres de motivation, et vous choisissez celle qui vous convient.', sous_titre: 'Ma lettre rapide : deux lettres proposées, vous choisissez.' },
    { id: 'l2', cle: 'Deux repères', voix: 'Sur la vidéo, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran.', sous_titre: 'Temps : rapide. Autonomie : pas à pas.' },
    { id: 'l3', cle: 'L’étape Assistant', voix: 'Vous êtes à l’étape Assistant. Vous choisissez un assistant en ligne : l’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet. Vous n’avez rien à taper.', sous_titre: 'Vous choisissez un assistant. L’application prépare et copie tout pour vous.' },
    { id: 'l4', cle: 'Coller sa réponse', voix: 'Vous revenez ensuite coller sa réponse ici, dans le deuxième bloc. L’application en tire les deux lettres, et vous choisissez celle qui vous convient. Votre CV n’est pas modifié : il sert de base.', sous_titre: 'Vous collez sa réponse ici. Deux lettres au choix. Votre CV n’est pas modifié.' },
    { id: 'l5', cle: 'Aller plus loin', voix: 'Cette lettre rapide ne s’appuie pas sur une lettre de recommandation. Pour une lettre plus poussée, choisissez Écrire ma lettre avec l’assistant, dans Me préparer à candidater. Et pour l’entretien, il y a la fiche rapide.', sous_titre: 'Plus poussée : « Écrire ma lettre avec l’assistant ». Entretien : la fiche rapide.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : départ du module, dépôt du CV fictif, choix du chemin, objectif, jusqu'à la page d'échange.
    await C.arriverSurEchangeRapide(o, 'lettre');
    o.commencer();
    await o.bloc('l1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('l2');
    await o.survol(p.locator('.vp-bouton .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.vp-bouton .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('l3');
    await o.defiler(250, 1400); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('l4');
    await C.versElement(o, '#prepLEEchangeBlocB', 160); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('l5');
    await o.defiler(0, 1200); await dormir(1.5);
    await o.finDeVoix(1.0);
  }
};
