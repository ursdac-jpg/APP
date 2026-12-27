/* Film du chemin « À partir de mon récit » de « Créer un nouveau CV ». Clé : creer-recit.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, ce qui va se passer), puis suit le chemin dans l'application réelle : la question « Avant de commencer », puis le récit (fictif, de Camille).
   Repères lus dans data/tempsModules.js : chemin « rapide » et « des choix à faire ». Étapes : préparer, assistant, réponse, compétences, compléter. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
const RECIT = 'J’ai travaillé trois ans comme agent d’entretien dans une école. Je m’occupais aussi de mes deux neveux tous les mercredis, et je suis bénévole dans une association de quartier.';
module.exports = {
  cleApp: 'creer-recit',
  essentiel: 'Vous racontez ce que vous avez vécu et fait, avec vos mots, et un assistant en ligne en tire vos expériences et vos compétences.',
  etapes: true,
  blocs: [
    { id: 'r1', cle: 'Le chemin', voix: 'À partir de mon récit. Vous partez de ce que vous avez vécu et fait, pour en tirer un CV, même si vous n’en avez jamais eu.', sous_titre: 'À partir de mon récit : vous racontez, un CV en sort.' },
    { id: 'r2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire. Vous gardez la main : c’est vous qui retenez, ou qui écartez, ce que l’assistant propose.', sous_titre: 'Temps : rapide. Autonomie : des choix à faire. Vous retenez ou vous écartez.' },
    { id: 'r3', cle: 'Pas de parcours classique', voix: 'Vous n’avez pas besoin d’un parcours classique pour commencer : un métier, l’aide à des proches, du bénévolat, une passion suivie longtemps, tout cela contient des compétences. Vous racontez au clavier ou à la voix, sans forme imposée.', sous_titre: 'Pas de parcours classique requis. Au clavier ou à la voix, sans forme imposée.' },
    { id: 'r4', cle: 'Ce que ça ne fait pas', voix: 'Ce n’est pas un test de personnalité ni un bilan de compétences officiel. Il ne vous met aucune note, il ne décide pas du métier à viser, et il n’invente rien : une compétence n’apparaît que si elle vient de votre récit. Voyons maintenant le chemin lui-même, avec le bouton Raconter mon parcours.', sous_titre: 'Ni test, ni note, ni métier imposé. Une compétence vient toujours de votre récit.' },
    { id: 'rq', cle: 'Avant de commencer', voix: 'Avant votre récit, une seule question : qui choisit les missions et les compétences de vos expériences ? Vous les choisissez vous-même, ou l’assistant vous les propose. Une fois confirmé, ce choix ne change plus pour ce CV.', sous_titre: 'Une question : vous choisissez les missions et compétences, ou l’assistant les propose.' },
    { id: 'r5', cle: 'Votre récit', voix: 'Vous écrivez avec vos mots, au clavier ou à la voix. Aucune forme imposée. Vous pouvez dire ce que vous visez, mais ce n’est pas obligatoire.', sous_titre: 'Vos mots, au clavier ou à la voix. Ce que vous visez : à compléter.' },
    { id: 'r6', cle: 'L’assistant et la suite', voix: 'Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application lui transmet votre texte à votre place, sans votre nom ni vos coordonnées. Vous rapportez sa réponse ici. Il en tire des expériences et des compétences ; pour chacune, vous choisissez la formulation qui vous ressemble. Vous vérifiez les expériences retrouvées, vous pouvez en retirer ou en ajouter. Il n’invente rien.', sous_titre: 'L’assistant reçoit votre texte, sans votre nom. Vous choisissez les formulations. Il n’invente rien.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : on arrive sur la page propre du chemin, comme si l'on ouvrait le chemin par sa page (« Raconter mon parcours » mène ensuite à la question).
    await C.preparer(o);
    await C.ouvrirTuile(o, 'btnCarteAccueilCvNouveau', 0);
    await p.evaluate(() => naviguerVers('decouverte-intro')); await dormir(1.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
    o.commencer();
    await o.bloc('r1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('r2');
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('r3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('r4');
    await C.versTexte(o, 'Ce que cette partie ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.locator('#btnDecouverteCommencer'), 700); await dormir(1.5);
    await o.bloc('rq');
    await C.questionMissions(o, 'moi');   // « Continuer vers votre récit » démarre la session du récit
    await o.finDeVoix(0.3);
    await o.bloc('r5');
    await o.cliquer(p.locator('#decouverteRecitTexte'), 600); await p.keyboard.type(RECIT, { delay: 22 }); await dormir(0.6);
    await o.survol(p.locator('[data-civilite="Madame"]'), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('r6');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(2.5);
    await o.finDeVoix(1.0);
  }
};
