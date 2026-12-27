/* Présentation du module « Créer un nouveau CV » (environ 2 minutes) : à qui il s'adresse, les deux repères, à quoi il sert, les trois chemins avec leurs repères. Clé : creer.
   Parcours joué dans l'application réelle (page commune du module). Les repères de temps et d'autonomie sont lus dans data/tempsModules.js : module « un peu plus long » et « des choix à faire » ; chemin 1 et 2 « rapide » et « des choix à faire » ; chemin 3 « à votre rythme » et « vous menez ». */
const C = require('./mesdocuments-commun');
const { dormir } = C;
// Survol des deux repères (temps puis autonomie) d'un chemin de la page commune.
async function reperesChemin(o, voie) {
  const l = o.p.locator('[data-voie="' + voie + '"] .repere-temps');
  await o.survol(l.nth(0), 700); await dormir(0.5);
  await o.survol(l.nth(1), 700); await dormir(0.4);
}
module.exports = {
  cleApp: 'creer',
  essentiel: 'Créer un CV à partir d’une page blanche, par l’un de trois chemins : avec l’assistant, à partir de votre récit, ou à la main.',
  blocs: [
    { id: 'c1', cle: 'Pour qui', voix: 'Créer un nouveau CV : vous n’avez pas encore de CV, ou vous voulez repartir d’une page blanche. Il y a trois chemins, et vous choisissez celui qui vous convient.', sous_titre: 'Une page blanche, trois chemins : vous choisissez le vôtre.' },
    { id: 'c2', cle: 'Deux repères', voix: 'Sous le titre, deux repères vous préviennent. Le temps à prévoir : un peu plus long. Et l’autonomie demandée : des choix à faire. Chaque chemin a ensuite ses propres repères.', sous_titre: 'Temps : un peu plus long. Autonomie : des choix à faire. Chaque chemin a les siens.' },
    { id: 'c4', cle: 'Chemin 1 : l’assistant', voix: 'Premier chemin : avec l’assistant en ligne. Vous remplissez vos informations, puis l’assistant vous aide à les formuler : une phrase d’accroche, des missions bien dites. Temps : rapide. Autonomie : des choix à faire.', sous_titre: 'Chemin 1 : avec l’assistant en ligne. Rapide, des choix à faire.' },
    { id: 'c5', cle: 'Chemin 2 : mon récit', voix: 'Deuxième chemin : à partir de votre récit. Vous racontez ce que vous avez vécu, avec vos mots, et l’assistant en tire vos expériences et vos compétences. Il n’invente rien. Temps : rapide. Autonomie : des choix à faire.', sous_titre: 'Chemin 2 : à partir de mon récit. Rapide, des choix à faire.' },
    { id: 'c6', cle: 'Chemin 3 : à la main', voix: 'Troisième chemin : à la main, sans assistant. Vous écrivez tout vous-même, étape par étape, et rien n’est envoyé nulle part. C’est le chemin le plus long. Temps : à votre rythme. Autonomie : vous menez.', sous_titre: 'Chemin 3 : à la main, sans assistant. À votre rythme, vous menez.' },
    { id: 'c7', cle: 'Les modèles de CV', voix: 'Plus bas, vous pouvez regarder les modèles de mise en page avant de remplir quoi que ce soit, et en garder jusqu’à cinq. Vous les retrouverez avec votre texte, au moment de choisir la mise en page.', sous_titre: 'Voir les modèles avant de commencer : jusqu’à cinq gardés.' },
    { id: 'c3', cle: 'À quoi ça sert', voix: 'Plus bas, des fiches se déplient quand vous cliquez sur « Lire ». La fiche « À quoi ça sert » dit : construire un CV complet à partir d’une page blanche, avec vos expériences, vos compétences et votre projet. À la fin, vous obtenez un CV prêt à enregistrer en PDF ou en Word.', sous_titre: 'La fiche « À quoi ça sert » : un CV complet, en PDF ou en Word.' },
    { id: 'c8', cle: 'Ce que la partie ne fait pas', voix: 'Cette partie ne part pas d’un CV que vous avez déjà : pour cela, il y a Reprendre mon CV. Elle ne rédige pas votre lettre à votre place. Rien n’est envoyé sans votre accord, et vous pouvez toujours recommencer autrement. Chaque chemin a sa propre vidéo, sur sa page.', sous_titre: 'Pas de CV existant ici : voir « Reprendre mon CV ». Une vidéo par chemin.' }
  ],
  async jouer(o) {
    await C.preparer(o);
    o.commencer();
    await o.bloc('c1');
    await C.ouvrirTuile(o, 'btnCarteAccueilCvNouveau', 0); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await C.versVoie(o, 'assistant'); await reperesChemin(o, 'assistant');
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    await C.versVoie(o, 'recit'); await reperesChemin(o, 'recit');
    await o.finDeVoix(0.3);
    await o.bloc('c6');
    await C.versVoie(o, 'main'); await reperesChemin(o, 'main');
    await o.finDeVoix(0.3);
    await o.bloc('c7');
    await C.versTexte(o, 'Voir nos modèles de CV', 140);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await C.versTexte(o, 'À quoi ça sert', 160); await o.cliquer(o.p.locator('details.comprendre-le-cadre-chg--fiche', { hasText: 'À quoi ça sert' }).locator('summary').first(), 800); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('c8');
    await C.versTexte(o, 'Ce que cette partie ne fait pas', 160); await o.cliquer(o.p.locator('details.comprendre-le-cadre-chg--fiche', { hasText: 'Ce que cette partie ne fait pas' }).locator('summary').first(), 800); await dormir(1.6);
    await o.finDeVoix(1.0);
  }
};
