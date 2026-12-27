/* Film du chemin « Le reformuler et le présenter » de « Reprendre mon CV ». Clé : reprendre-reformuler.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, ce qui va se passer), puis suit le chemin dans l'application réelle (CV fictif de Camille déjà déposé hors film).
   Repères lus dans data/tempsModules.js : chemin « rapide » et « pas à pas ». */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'reprendre-reformuler',
  essentiel: 'Votre contenu est bon : un assistant en ligne reformule votre CV et vous renvoie deux versions, sans rien ajouter.',
  etapes: true,
  blocs: [
    { id: 'f1', cle: 'Le chemin', voix: 'Le reformuler et le présenter. Votre CV contient tout ce qu’il faut : on garde vos informations telles quelles, et on retravaille seulement la formulation, l’ordre et la mise en forme.', sous_titre: 'Le reformuler et le présenter : une meilleure présentation.' },
    { id: 'f2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran.', sous_titre: 'Temps : rapide. Autonomie : pas à pas. L’application vous guide.' },
    { id: 'f3', cle: 'Ce qui va se passer', voix: 'Ce qui va se passer : votre CV est déposé une seule fois. Vous indiquez le poste ou le domaine que vous visez, ce qui permet d’adapter le vocabulaire. Un assistant en ligne vous renvoie deux versions de votre CV, une très proche du vôtre, une autre un peu différente, et vous choisissez. Vous relisez la version choisie, en la comparant avec votre CV d’origine, puis vous choisissez la sortie : un de nos modèles, en PDF ou en Word, ou le texte à copier ailleurs.', sous_titre: 'Le poste visé. Deux versions au choix. Vous comparez, puis la sortie : modèle ou texte.' },
    { id: 'f4', cle: 'Ce que ça ne fait pas', voix: 'Ce chemin n’ajoute rien à votre CV : ni expérience, ni diplôme, ni compétence, ni date. Il ne corrige pas non plus le contenu en profondeur. Voyons maintenant le chemin lui-même.', sous_titre: 'Rien n’est ajouté : ni expérience, ni diplôme, ni compétence, ni date.' },
    { id: 'f5', cle: 'Le poste visé', voix: 'Vous indiquez le poste ou le domaine que vous visez : c’est ce qui permet d’adapter le vocabulaire de votre CV.', sous_titre: 'Le poste ou le domaine visé : pour adapter le vocabulaire.' },
    { id: 'f6', cle: 'L’assistant et les deux versions', voix: 'Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application prépare et copie tout pour vous. Il reformule votre CV et vous renvoie deux versions, entre lesquelles vous choisissez. Il n’ajoute ni expérience, ni diplôme, ni compétence, ni date.', sous_titre: 'L’assistant reformule et renvoie deux versions. Vous choisissez. Rien n’est ajouté.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.arriverSurPageChemin(o, 'reformuler');
    o.commencer();
    await o.bloc('f1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('f2');
    await C.reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('f3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('f4');
    await C.versTexte(o, 'Ce que ce chemin ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.getByRole('button', { name: /Revenir (au module|à cette partie)/ }).last(), 700); await dormir(1.5);
    await o.bloc('f5');
    await o.defiler(300, 1500); await dormir(0.6);
    await C.objectifOffre(o, '[data-prepel-situation="offre"]');
    await o.finDeVoix(0.3);
    await o.bloc('f6');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(2.5);
    await o.finDeVoix(1.0);
  }
};
