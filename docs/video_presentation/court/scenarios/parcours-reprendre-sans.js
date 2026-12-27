/* Film du chemin « Le refaire moi-même dans un modèle » de « Reprendre mon CV ». Clé : reprendre-sans.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, ce qui va se passer), puis suit le chemin dans l'application réelle (CV fictif de Camille déjà déposé hors film).
   Repères lus dans data/tempsModules.js : chemin « à votre rythme » et « des choix à faire ». Étapes : classer, vérifier, documents. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'reprendre-sans',
  essentiel: 'Sans assistant, vous classez et vous vérifiez vous-même les informations de votre CV, puis vous choisissez un modèle ; rien n’est reformulé.',
  etapes: true,
  blocs: [
    { id: 's1', cle: 'Le chemin', voix: 'Le refaire moi-même. Votre CV est déjà complet : vous en refaites seulement la mise en page, sans assistant en ligne.', sous_titre: 'Le refaire moi-même : la mise en page seule, sans assistant.' },
    { id: 's2', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Vous classez et vous vérifiez tout vous-même.', sous_titre: 'Temps : à votre rythme. Autonomie : des choix à faire.' },
    { id: 's3', cle: 'Ce qui va se passer', voix: 'Ce qui va se passer : votre CV est déposé une seule fois. Vous le classez : il est découpé en blocs, ce qui est sûr est déjà classé, et pour le reste, vous choisissez la rubrique. Vous le vérifiez : une fiche par rubrique, déjà remplie. Puis vous choisissez l’un de nos modèles et vous exportez, en PDF ou en Word.', sous_titre: 'Classer, vérifier, choisir un modèle, exporter en PDF ou en Word.' },
    { id: 's4', cle: 'Ce que ça ne fait pas', voix: 'Ce chemin ne reformule rien et ne corrige rien à votre place : vos mots restent les vôtres. Il n’ajoute rien à votre CV. Tout se passe ici, sans copier-coller chez un assistant. Voyons maintenant le chemin lui-même.', sous_titre: 'Rien n’est reformulé ni ajouté. Aucun assistant : tout se passe ici.' },
    { id: 's5', cle: 'Classer', voix: 'Votre CV est découpé en blocs. Ce qui est sûr est déjà classé. Pour le reste, c’est vous qui choisissez la rubrique, en touchant la pastille du bloc. Les ciseaux coupent un bloc après une ligne.', sous_titre: 'Votre CV en blocs. Ce qui est sûr est classé. Le reste : vous choisissez la rubrique.' },
    { id: 's6', cle: 'Vérifier, puis le modèle', voix: 'Vous passez ensuite à la vérification : une fiche par rubrique, déjà remplie. Les cases marquées à vérifier ont été lues d’après leur place dans votre CV : vous les corrigez si besoin. Puis vous choisissez un modèle et vous exportez.', sous_titre: 'Une fiche par rubrique, à vérifier. Puis un modèle, et l’export.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.arriverSurPageChemin(o, 'sans');
    o.commencer();
    await o.bloc('s1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('s2');
    await C.reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('s3');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('s4');
    await C.versTexte(o, 'Ce que ce parcours ne fait pas', 110);
    await o.finDeVoix(0.3);
    await o.cliquer(p.getByRole('button', { name: /Revenir (au module|à cette partie)/ }).last(), 700); await dormir(1.5);
    await o.bloc('s5');
    await o.survol(p.locator('[data-ouvrir="0"]'), 900); await dormir(0.6);
    await o.defiler(300, 1500); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('s6');
    await o.defiler(300, 1500); await dormir(0.8);
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(2.5);
    await o.finDeVoix(1.0);
  }
};
