/* Film du chemin « À la main, sans assistant » de « Créer un nouveau CV ». Clé : creer-main.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, ce qui va se passer), puis suit le chemin dans l'application réelle jusqu'à « Votre parcours ».
   Repères lus dans data/tempsModules.js : chemin « à votre rythme » et « vous menez ». Étapes (CREER_CV_NAV_ETAPES_SANS) : objectif, informations, parcours, profil, documents (pas d'étape « Assistant »). */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'creer-main',
  essentiel: 'Vous écrivez tout vous-même, étape par étape, sans assistant : rien n’est envoyé nulle part.',
  etapes: true,
  blocs: [
    { id: 'm1', cle: 'Le chemin', voix: 'Créer mon CV à la main, sans assistant. Vous écrivez vous-même vos informations, étape par étape. Rien n’est envoyé nulle part.', sous_titre: 'À la main, sans assistant : vous écrivez vous-même. Rien n’est envoyé.' },
    { id: 'm2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, vous menez. C’est le chemin le plus long, mais c’est vous qui choisissez chaque mot.', sous_titre: 'Temps : à votre rythme. Autonomie : vous menez. Le chemin le plus long.' },
    { id: 'm3', cle: 'Ce qui va se passer', voix: 'Ce qui va se passer : vous indiquez votre objectif, vous racontez votre parcours et vous précisez votre projet. Vous écrivez tout à la main, puis vous choisissez la mise en forme et vous exportez votre CV, en PDF ou en Word.', sous_titre: 'Objectif, parcours, projet, tout à la main, mise en forme, export PDF ou Word.' },
    { id: 'm4', cle: 'Ce que ça ne fait pas', voix: 'Ce chemin ne propose pas de phrase d’accroche toute faite : vous l’écrivez, ou vous vous en passez. Il ne rédige pas non plus votre lettre à votre place. Voyons maintenant le chemin lui-même.', sous_titre: 'Pas de phrase toute faite, pas de lettre rédigée à votre place.' },
    { id: 'm5', cle: 'Votre objectif', voix: 'Vous commencez par votre objectif : répondre à une offre, une candidature spontanée, un changement de métier, un stage, une alternance ou une formation. Puis vous indiquez le métier que vous visez.', sous_titre: 'D’abord votre objectif, puis le métier visé.' },
    { id: 'm6', cle: 'Vos informations', voix: 'Dans Vos informations, pour chaque expérience, vous tapez le poste, vous choisissez le métier, puis vous cochez les missions et les compétences que vous avez vraiment. Rien n’est ajouté avant Je valide.', sous_titre: 'Le poste, le métier, ce que vous avez vraiment fait. Rien n’est ajouté avant « Je valide ».' },
    { id: 'm7', cle: 'Les étapes suivantes', voix: 'Viennent ensuite trois questions courtes sur votre parcours, puis votre profil : ce que demande le métier que vous visez. Personne ne reformule à votre place : le CV reste le vôtre. À la fin, vous choisissez un modèle et vous enregistrez votre CV.', sous_titre: 'Parcours, profil, documents. Personne ne reformule : le CV reste le vôtre.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : on arrive sur la page propre du chemin, comme après « Revoir la présentation ».
    await C.preparer(o);
    await C.ouvrirTuile(o, 'btnCarteAccueilCvNouveau', 0);
    await o.cliquer(p.locator('#btnCreerCvSansAssistant'), 500); await dormir(1.0);
    await p.evaluate(() => _creerCvVoirPresentation('objectif')); await dormir(1.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
    o.commencer();
    await o.bloc('m1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m2');
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('m3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('m4');
    await C.versTexte(o, 'Ce que ce chemin ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.getByRole('button', { name: /Revenir (au module|à cette partie)/ }).last(), 700); await dormir(1.5);
    await o.bloc('m5');
    await C.objectifOffre(o);
    await o.finDeVoix(0.3);
    await o.bloc('m6');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.0);
    await C.panneauExperienceDebut(o);
    await C.panneauExperienceFin(o);
    await C.identite(o);
    await o.finDeVoix(0.3);
    await o.bloc('m7');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.0);
    await o.defiler(0, 900);
    await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
