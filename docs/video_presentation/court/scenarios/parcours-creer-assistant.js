/* Film du chemin « Avec l'assistant en ligne » de « Créer un nouveau CV ». Clé : creer-assistant.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères de temps et d'autonomie, ce qui va se passer), puis suit le chemin dans l'application réelle jusqu'à « Votre parcours ».
   Repères lus dans data/tempsModules.js : chemin « rapide » et « des choix à faire ». Étapes (CREER_CV_NAV_ETAPES) : objectif, informations, parcours, profil, assistant, documents. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'creer-assistant',
  essentiel: 'Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler : une phrase d’accroche, des missions bien dites.',
  etapes: true,
  blocs: [
    { id: 'a1', cle: 'Le chemin', voix: 'Créer mon CV avec l’assistant en ligne. Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler : une phrase d’accroche, des missions bien dites.', sous_titre: 'Avec l’assistant en ligne : vous remplissez, il aide à formuler.' },
    { id: 'a2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire. L’application ne remplit rien toute seule : vous validez chaque étape.', sous_titre: 'Temps : rapide. Autonomie : des choix à faire. Vous validez chaque étape.' },
    { id: 'a3', cle: 'Ce qui va se passer', voix: 'Ce qui va se passer : vous indiquez votre objectif, vous racontez votre parcours et vous précisez votre projet. L’assistant vous aide ensuite à formuler tout cela, puis vous choisissez la mise en forme et vous exportez votre CV, en PDF ou en Word.', sous_titre: 'Objectif, parcours, projet, aide à formuler, mise en forme, export PDF ou Word.' },
    { id: 'a4', cle: 'Ce que ça ne fait pas', voix: 'Ce chemin ne part pas d’un CV que vous avez déjà : pour cela, il y a Reprendre mon CV. Il ne rédige pas non plus votre lettre à votre place. Voyons maintenant le chemin lui-même.', sous_titre: 'Pas de CV existant ici : voir « Reprendre mon CV ». Pas de lettre rédigée à votre place.' },
    { id: 'aq', cle: 'Avant de commencer', voix: 'Avant de commencer, une seule question : qui choisit les missions et les compétences de vos expériences ? Vous les choisissez vous-même, ou l’assistant vous les propose. Il n’y a pas de mauvais choix. Une fois confirmé, il ne change plus pour ce CV.', sous_titre: 'Une question : vous choisissez les missions et compétences, ou l’assistant les propose. Choix définitif pour ce CV.' },
    { id: 'a5', cle: 'Votre objectif', voix: 'Vous commencez par votre objectif : répondre à une offre, une candidature spontanée, un changement de métier, un stage, une alternance ou une formation. Puis vous indiquez le métier que vous visez.', sous_titre: 'D’abord votre objectif, puis le métier visé.' },
    { id: 'a6', cle: 'Vos informations', voix: 'Dans Vos informations, pour chaque expérience, vous tapez le poste, vous choisissez le métier, puis vous cochez les missions et les compétences que vous avez vraiment. Rien n’est ajouté avant Je valide. Votre nom et vos coordonnées ne sont jamais transmis à l’assistant.', sous_titre: 'Le poste, le métier, ce que vous avez vraiment fait. Rien n’est ajouté avant « Je valide ».' },
    { id: 'a7', cle: 'Les étapes suivantes', voix: 'Viennent ensuite trois questions courtes sur votre parcours, puis votre profil. À l’étape Assistant, l’application prépare un message à copier chez l’assistant en ligne, dans un nouvel onglet, et vous rapportez sa réponse ici. Vous relisez tout, vous gardez ce qui vous va, et vous modifiez ce que vous voulez. Rien n’est envoyé sans votre accord.', sous_titre: 'Parcours, profil, Assistant, documents. Vous relisez et vous modifiez. Rien n’est envoyé sans votre accord.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : on arrive sur la page propre du chemin, comme après « Revoir la présentation ».
    await C.preparer(o);
    await C.ouvrirTuile(o, 'btnCarteAccueilCvNouveau', 0);
    await o.cliquer(p.locator('#btnCreerCvAvecAssistant'), 500); await dormir(1.0);
    await p.evaluate(() => _creerCvVoirPresentation('choix-missions')); await dormir(1.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
    o.commencer();
    await o.bloc('a1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('a4');
    await C.versTexte(o, 'Ce que ce chemin ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.getByRole('button', { name: /Revenir (au module|à cette partie)/ }).last(), 700); await dormir(1.5);
    await o.bloc('aq');
    await C.questionMissions(o, 'moi');
    await o.finDeVoix(0.3);
    await o.bloc('a5');
    await C.objectifOffre(o);
    await o.finDeVoix(0.3);
    await o.bloc('a6');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.0);
    await C.panneauExperienceDebut(o);
    await C.panneauExperienceFin(o);
    await C.identite(o);
    await o.finDeVoix(0.3);
    await o.bloc('a7');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.0);
    await o.defiler(0, 900);
    await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
