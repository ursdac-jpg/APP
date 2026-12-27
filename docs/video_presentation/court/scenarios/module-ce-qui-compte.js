/* Film de présentation du module « Ce qui compte pour moi ». Clé : ce-qui-compte.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre les huit cartes en quatre thèmes, leurs repères, le texte de fin de thème avec « Plus d'informations »,
   une carte (« Si rien ne m'arrêtait »), le résultat, la suite (prochain petit pas, papier, plan), puis « Ce que j'ai gardé » et la disquette.
   Repères lus dans data/tempsModules.js : module « à votre rythme » et « des choix à faire ». Parcours joué dans l'application réelle ; réponses fictives (aucune donnée de personne). */
const { dormir } = require('../lib');
const { preparer, reperesPage, versTexte } = require('./mesdocuments-commun');
module.exports = {
  cleApp: 'ce-qui-compte',
  essentiel: 'Un espace pour mettre des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail et sur ce que vous avez vécu : huit cartes indépendantes, ni test, ni note.',
  blocs: [
    { id: 'c1', cle: 'La partie', voix: 'Ce qui compte pour moi est un espace pour mettre des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail, et sur ce que vous avez vécu. Ni test, ni note.', sous_titre: 'Ce qui compte pour moi : mettre des mots sur vos envies, ce qui compte pour vous, votre vécu.' },
    { id: 'c1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Chaque carte a ensuite ses propres repères.', sous_titre: 'La partie : à votre rythme, des choix à faire. Chaque carte a ses repères.' },
    { id: 'c2', cle: 'Huit cartes, quatre thèmes', voix: 'La présentation range huit cartes en quatre thèmes : ce que vous aimeriez, ce qui compte, ce que vous avez vécu, et la suite. Chaque carte est indépendante : vous commencez par celle que vous voulez, dans l’ordre que vous voulez, ou vous n’en faites qu’une.', sous_titre: 'Huit cartes, quatre thèmes. Vous commencez par celle que vous voulez.' },
    { id: 'c2b', cle: 'Repères et vidéos', voix: 'Sur l’accueil, chaque carte affiche ses propres repères de temps et d’autonomie, et chacun des trois premiers thèmes a sa vidéo.', sous_titre: 'Chaque carte a ses repères. Les trois premiers thèmes ont leur vidéo.' },
    { id: 'c3', cle: 'La fin d’un thème', voix: 'À la fin de chaque thème, un court texte dit ce qu’il cherche. Le bouton Plus d’informations explique à quoi il sert, et détaille chaque carte.', sous_titre: 'À la fin de chaque thème : ce qu’il cherche, et « Plus d’informations ».' },
    { id: 'c4', cle: 'Une carte', voix: 'Dans une carte, une page d’invitation dit ce que vous allez faire. Ensuite, vous écrivez ou vous choisissez, à votre rythme. Vous pouvez aussi passer une question.', sous_titre: 'Une carte : l’invitation, puis vos réponses, à votre rythme. Vous pouvez passer une question.' },
    { id: 'c5', cle: 'Votre résultat', voix: 'À la fin, vous voyez votre résultat, avec vos mots. Vous choisissez de le garder, ou non. Rien n’est enregistré sans votre accord.', sous_titre: 'Votre résultat, avec vos mots. Vous le gardez, ou non.' },
    { id: 'c5b', cle: 'La suite', voix: 'Après les trois premiers thèmes, la suite. Mon prochain petit pas vous aide à choisir une action toute petite, pour cette semaine. Mon papier rassemble ce qui revient dans vos cartes, à partir de deux cartes gardées. Et Mon plan pour les quatre semaines qui viennent n’est jamais obligatoire.', sous_titre: 'La suite : un petit pas, votre papier, votre plan. Rien n’est obligatoire.' },
    { id: 'c6', cle: 'Ce que j’ai gardé', voix: 'Vos résultats gardés restent dans Ce que j’ai gardé, et partent avec la disquette, votre sauvegarde personnelle. Vous pouvez aussi les imprimer, pour les apporter à un conseiller.', sous_titre: 'Les résultats gardés partent avec la disquette. Vous pouvez les imprimer.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : on arrive sur la page de présentation du module.
    await preparer(o);
    await o.cliquer(p.locator('[data-carte-accueil="boiteaoutils"]'), 500); await dormir(0.4);
    await o.cliquer(p.locator('#btnCarteAccueilCeQuiCompte'), 500); await dormir(1.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('c1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await versTexte(o, 'Huit cartes, en quatre thèmes', 110);
    await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c2b');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.cliquer(p.locator('#btnCqcpmCommencer'), 700); await dormir(1.4);
    const chips = p.locator('.repere-temps');
    await o.survol(chips.nth(0), 700); await o.survol(chips.nth(1), 700);
    await o.survol(p.locator('.cqcpm-theme-bloc').first().locator('summary, .video-presentation, [class*="video"]').first(), 700).catch(() => {}); await dormir(0.4);
    await versTexte(o, 'Ce que j’ai vécu', 110);
    await o.survol(chips.nth(10), 700); await o.survol(chips.nth(11), 700);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await o.defiler(520, 2200); await dormir(0.6);
    await o.survol(p.locator('.cqcpm-fin .cherche').first(), 900); await dormir(0.6);
    await o.cliquer(p.locator('.cqcpm-fin summary').first(), 800); await dormir(1.2);
    await o.defiler(await p.evaluate(() => window.scrollY + 260), 1600); await dormir(1.2);
    await o.cliquer(p.locator('.cqcpm-fin summary').first(), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.cliquer(p.locator('[data-cqcpm-act="commencer-carte"][data-v="envies"]'), 800); await dormir(1.3);
    await o.cliquer(p.locator('button[onclick="cqcpmContinuerBarre()"]'), 800); await dormir(1.2);
    await o.cliquer(p.locator('[data-cqcpm-act="amorce"]').first(), 800); await dormir(0.6);
    await p.keyboard.type(' à cuisiner pour mes proches', { delay: 70 }); await dormir(0.5);
    await o.cliquer(p.locator('[data-cqcpm-act="liste-ajouter"]'), 700); await dormir(1.0);
    await o.survol(p.locator('[data-cqcpm-act="passer"]').first(), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    // Les deux autres envies et les trois retenues sont posées hors film, pour arriver au résultat.
    await p.evaluate(() => {
      const envies = ['J’aimerais apprendre à cuisiner pour mes proches', 'J’aimerais voir la mer en hiver', 'J’aimerais aider un voisin à faire ses courses'];
      const etat = cqcpmEtat();
      cqcpmPoserReponse(etat, 'envies', 'envies', envies);
      cqcpmPoserReponse(etat, 'envies', 'retenues', envies);
      cqcpmPoserReponse(etat, 'envies', 'fiches', [
        { cle: envies[0], attire: 'Faire plaisir aux autres avec quelque chose de simple.', petite: 'Préparer un plat pour un voisin ce week-end.' },
        { cle: envies[1], attire: 'Le calme, et prendre du recul.', petite: 'Regarder les tarifs d’un train pour la côte.' },
        { cle: envies[2], attire: 'Me sentir utile, près de chez moi.', petite: 'Proposer mon aide à mon voisin cette semaine.' }
      ]);
      const carte = cqcpmCarte('envies');
      _cqcpmUi.vue = 'carte'; _cqcpmUi.carte = 'envies'; _cqcpmUi.ecran = _cqcpmDernierEcran(carte);
      cqcpmRendre();
    });
    await dormir(1.6);
    await o.survol(p.locator('.cqcpm-bloc').first(), 900); await dormir(0.6);
    await o.cliquer(p.locator('[data-cqcpm-act="garder"]'), 900); await dormir(1.4);
    await o.finDeVoix(0.3);
    await o.bloc('c5b');
    await o.cliquer(p.locator('[data-cqcpm-act="retour-espace"]').first(), 800); await dormir(1.2);
    await versTexte(o, 'Mon prochain petit pas', 110);
    await versTexte(o, 'Mon papier : ce qui revient', 110);
    await versTexte(o, 'Mon plan pour les quatre semaines', 110);
    await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c6');
    await o.cliquer(p.locator('[data-cqcpm-act="voir-gardees"]'), 800); await dormir(1.5);
    await o.survol(p.locator('#btnSessionTransfert'), 900); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
