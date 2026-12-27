/* Film de présentation du module « Employeurs près de chez moi ». Clé : employeurs.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le choix du département, d'un secteur, la liste par commune et une fiche.
   Spécificité : des adresses d'employeurs du département, rangées par secteur, pour une candidature spontanée ; pas d'offres recopiées.
   Complémentarité : le CV et la lettre se préparent dans « Me préparer à candidater », « Qui fait quoi » répond aux autres besoins. Parcours joué à l'écran (Haute-Vienne, secteur Propreté).
   Repères lus dans data/tempsModules.js : rapide, pas à pas. */
const { dormir, ouvrirModule, reperesPage } = require('./boite-commun');
module.exports = {
  cleApp: 'employeurs',
  essentiel: 'Des adresses d’employeurs de votre département, rangées par secteur, pour candidater même quand il n’y a pas d’annonce.',
  blocs: [
    { id: 'm1', cle: 'La partie', voix: 'Employeurs près de chez moi vous donne des adresses d’employeurs de votre département, pour candidater même quand il n’y a pas d’annonce.', sous_titre: 'Employeurs près de chez moi : des adresses, même sans annonce.' },
    { id: 'm1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : rapide, pas à pas.' },
    { id: 'm2', cle: 'Département et secteur', voix: 'Beaucoup d’emplois ne sont jamais annoncés. Vous choisissez votre département, puis un des vingt et un secteurs, ou vous tapez un métier. Trois entrées sont aussi proposées : les employeurs qui publient leurs offres, les agences d’intérim, et l’insertion par l’activité économique.', sous_titre: 'Votre département, puis un secteur ou un métier. Trois autres entrées : offres publiées, intérim, insertion.' },
    { id: 'm3', cle: 'La liste et une fiche', voix: 'Vous choisissez une ou plusieurs communes, ou toute la liste. Chaque fiche donne les coordonnées, et, quand l’employeur en a, son site et la page de ses offres.', sous_titre: 'Des communes, ou toute la liste. Chaque fiche : les coordonnées, le site et les offres s’il y en a.' },
    { id: 'm4', cle: 'Ce que ce n’est pas', voix: 'Ce n’est pas une liste d’offres, ni une recommandation : les listes ne sont pas complètes, et une erreur peut être signalée. Les offres publiées se trouvent sur les pages des employeurs eux-mêmes.', sous_titre: 'Pas une liste d’offres, ni une recommandation. Une erreur peut se signaler.' },
    { id: 'm5', cle: 'Pour la suite', voix: 'Votre CV et votre lettre se préparent dans Me préparer à candidater. Pour le logement ou les déplacements, c’est Qui fait quoi.', sous_titre: 'CV et lettre : « Me préparer à candidater ». Autres besoins : « Qui fait quoi ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'preparer', 'btnCarteAccueilEmployeurs');
    o.commencer();
    await o.bloc('m1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('m2');
    await o.defiler(250, 1400); await dormir(0.6);
    await o.cliquer(p.locator('#btnEmployeursCommencer'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-mt-choisir-departement]'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-choix-departement="87"]'), 700); await dormir(1.5);
    await o.survol(p.locator('#mtSaisieRecherche'), 800); await dormir(0.4);
    await o.survol(p.locator('[data-mt-offres]'), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('m3');
    await o.cliquer(p.locator('[data-mt-secteur="proprete"]'), 700); await dormir(1.5);
    await o.cliquer(p.locator('[data-mt-commune="secteur"][data-mt-commune-v="Limoges"]'), 700); await dormir(1.5);
    await o.cliquer(p.locator('[data-mt-nature]', { hasText: 'Enseignes' }), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-mt-fiche="onet-proprete"]'), 700); await dormir(1.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.8);
    await o.defiler(350, 1300); await dormir(0.6);
    await o.survol(p.locator('a, button', { hasText: 'Ses offres publiées' }).first(), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('m4');
    await o.survol(p.locator('button', { hasText: 'Signaler une erreur' }).first(), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m5');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
