/* Film du chemin « Partir de vos envies » (Explorer les métiers). Clé : chemin-actions.
   Le film commence sur la page propre du chemin (repères, comment ça se passe), puis suit le chemin dans l'application réelle.
   Repères lus dans data/tempsModules.js : chemin « un peu plus long » et « des choix à faire ». */
const { arriverSurPresentationChemin, reperesPage, versTexte, dormir } = require('./metiers-commun');
module.exports = {
  cleApp: 'chemin-actions',
  essentiel: 'Vous ne savez pas encore quel métier choisir, mais vous savez ce qui vous plaît : vos envies deviennent des métiers à explorer.',
  etapes: true,
  blocs: [
    { id: 'a1', cle: 'Le chemin', voix: 'Partir de vos envies, c’est pour vous si vous ne savez pas encore quel métier choisir, mais que vous savez ce qui vous plaît, ou ce que vous ne voulez surtout pas. Ce chemin transforme vos envies en métiers à explorer.', sous_titre: 'Partir de vos envies : vous savez ce qui vous plaît, pas encore quel métier.' },
    { id: 'a1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Le nombre de choix est limité sur chaque page : mieux vaut choisir ce qui vous attire le plus.', sous_titre: 'Temps : un peu plus long. Autonomie : des choix à faire. Choix limités par page.' },
    { id: 'a1c', cle: 'Cinq pages', voix: 'Il y a cinq pages : avec qui ou avec quoi vous vous verriez travailler, quelles actions, quels lieux, ce que vous voulez éviter, puis ce qui serait facile ou difficile pour vous. Voyons maintenant le chemin lui-même.', sous_titre: 'Cinq pages : avec qui, quelles actions, quels lieux, ce que vous évitez, facile ou difficile.' },

    { id: 'a2', cle: 'Vos envies', voix: 'Vous choisissez ce qui vous attire : avec qui ou avec quoi vous vous verriez travailler, quelles actions, quels lieux. Sans vous demander si vous en êtes capable.', sous_titre: 'Avec qui, avec quoi, quelles actions, quels lieux. Sans vous demander si vous en êtes capable.' },
    { id: 'a3', cle: 'Éviter, facile ou difficile', voix: 'Vous pouvez dire ce que vous voulez éviter, puis ce qui serait facile ou difficile pour vous. Cela ajuste le classement, mais aucun métier n’est retiré sans que vous le sachiez.', sous_titre: 'Ce que vous évitez, facile ou difficile : le classement s’ajuste, rien n’est retiré en silence.' },
    { id: 'a4', cle: 'La liste de métiers', voix: 'Des métiers vous sont alors proposés, dans une liste qui porte un nom : plus vous faites de choix, plus elle se précise. Le pourcentage est une évaluation, jamais une mesure, et vous pouvez modifier vos choix à tout moment.', sous_titre: 'La liste porte un nom, de piste éloignée à piste précise. Le pourcentage est une évaluation.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurPresentationChemin(o, 'actions');
    o.commencer();
    await o.bloc('a1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('a1c');
    await versTexte(o, 'Comment ça se passe', 110);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.cliquer(p.locator('#btnCmlCommencerChemin'), 700); await dormir(1.5);
    await o.cliquer(p.locator('[data-cml="choix"]').nth(0), 700); await o.cliquer(p.locator('[data-cml="choix"]').nth(3), 700); await o.cliquer(p.locator('[data-cml="choix"]').nth(14), 700).catch(() => {});
    await dormir(0.6);
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.5);
    await o.cliquer(p.locator('[data-cml="choix"]').nth(0), 700).catch(() => {}); await o.cliquer(p.locator('[data-cml="choix"]').nth(2), 700).catch(() => {});
    await dormir(0.6);
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.5);
    await o.cliquer(p.locator('[data-cml="choix"]').nth(0), 700).catch(() => {}); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    // Page « Ce que j'évite » (rien n'y est choisi : la page peut se passer), puis « Facile ou difficile ».
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.8);
    await o.defiler(300, 1800); await dormir(0.8);
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.8);
    await o.defiler(300, 1800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('a4');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(2.5);
    // Avant la liste, quelques métiers sont proposés à aimer ou écarter : l'écran se voit, puis le film va à la liste.
    await o.cliquer(p.locator('[data-cml="aller"][data-vue="resultats2"]').first(), 800); await dormir(2.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.defiler(1100, 3000); await dormir(1.0);
    await o.defiler(500, 2000); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
