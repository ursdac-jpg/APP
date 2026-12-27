/* Film du chemin « Le garder et le compléter » de « Reprendre mon CV ». Clé : reprendre-garder.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, ce qui va se passer), puis suit le chemin dans l'application réelle (CV fictif de Camille déjà déposé hors film).
   Repères lus dans data/tempsModules.js : chemin « rapide » et « pas à pas ». */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'reprendre-garder',
  essentiel: 'Votre CV est à mettre à jour : un assistant en ligne en ressort vos informations, puis vous corrigez et complétez champ par champ.',
  etapes: true,
  blocs: [
    { id: 'g1', cle: 'Le chemin', voix: 'Le garder et le compléter. Vous avez déjà un CV, il est à mettre à jour : l’application repart de votre CV, en récupère les informations, et vous les mettez à jour et les complétez.', sous_titre: 'Le garder et le compléter : un CV à mettre à jour.' },
    { id: 'g2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran.', sous_titre: 'Temps : rapide. Autonomie : pas à pas. L’application vous guide.' },
    { id: 'g3', cle: 'Ce qui va se passer', voix: 'Ce qui va se passer : votre CV est déposé une seule fois, et vous masquez ce que vous ne voulez pas transmettre. Vous dites pourquoi vous faites ce CV, puis un assistant en ligne en ressort vos informations. Vous arrivez directement à l’étape de correction, champ par champ, puis vous choisissez la mise en forme et vous exportez.', sous_titre: 'CV déposé une fois. Votre objectif, l’assistant, la correction champ par champ, l’export.' },
    { id: 'g4', cle: 'Ce que ça ne fait pas', voix: 'Ce chemin ne crée pas de CV à partir de rien, et il ne porte pas de regard critique sur votre CV. Il ne réécrit pas tout à votre place : vous gardez la main sur chaque correction. Voyons maintenant le chemin lui-même.', sous_titre: 'Pas de CV à partir de rien. Vous gardez la main sur chaque correction.' },
    { id: 'gq', cle: 'Avant de commencer', voix: 'Avant de commencer, une seule question : vous choisissez vous-même les missions et les compétences de vos expériences, ou l’assistant vous les propose. Une fois confirmé, ce choix ne change plus pour ce CV.', sous_titre: 'Une question : vous choisissez les missions et compétences, ou l’assistant les propose.' },
    { id: 'g5', cle: 'Votre objectif', voix: 'Vous dites pourquoi vous faites ce CV : répondre à une offre, une candidature spontanée, un stage. Cela permet d’adapter le vocabulaire de vos compétences.', sous_titre: 'Pourquoi ce CV : cela adapte le vocabulaire de vos compétences.' },
    { id: 'g6', cle: 'L’assistant, puis la correction', voix: 'Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application prépare et copie tout pour vous. Il ressort vos informations : expériences, compétences, formations. Vous rapportez sa réponse ici, puis vous les corrigez et vous les complétez expérience par expérience : le panneau vous propose le métier, ses missions et ses compétences, et votre texte d’origine est conservé.', sous_titre: 'L’assistant ressort vos informations. Vous corrigez expérience par expérience.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.arriverSurPageChemin(o, 'maj');
    o.commencer();
    await o.bloc('g1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('g2');
    await C.reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('g3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('g4');
    await C.versTexte(o, 'Ce que ce chemin ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.getByRole('button', { name: /Revenir (au module|à cette partie)/ }).last(), 700); await dormir(1.5);
    await o.bloc('gq');
    await C.questionMissions(o, 'moi');
    await o.finDeVoix(0.3);
    await o.bloc('g5');
    await o.defiler(300, 1500); await dormir(0.6);
    await C.objectifOffre(o, '[data-prepel-situation="offre"]');
    await o.finDeVoix(0.3);
    await o.bloc('g6');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.5);
    await o.finDeVoix(1.0);
  }
};
