/* Film de présentation du module « Comprendre le cadre ». Clé : cadre.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le choix du département, les rubriques, les sources officielles et une fiche.
   Spécificité : des fiches sur les règles et les droits (emploi, formation, aides), avec sources officielles et dates.
   Complémentarité : les chiffres se lisent dans « Comprendre les chiffres », les adresses dans « Qui fait quoi ». Parcours joué dans l'application réelle (Haute-Vienne).
   Repères lus dans data/tempsModules.js : rapide, pas à pas. */
const { dormir, ouvrirModule, reperesPage } = require('./boite-commun');
module.exports = {
  cleApp: 'cadre',
  essentiel: 'Des fiches courtes sur les règles et les droits liés à l’emploi, à la formation et aux aides, en langage simple, avec la source officielle et la date.',
  blocs: [
    { id: 'c1', cle: 'Le module', voix: 'Comprendre le cadre vous explique les règles et les droits qui touchent à l’emploi, à la formation et aux aides, en langage simple.', sous_titre: 'Comprendre le cadre : les règles et les droits, en langage simple.' },
    { id: 'c1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : rapide, pas à pas.' },
    { id: 'c2', cle: 'Département et rubriques', voix: 'Vous choisissez votre département, parce que certaines aides changent d’un territoire à l’autre. Puis vous voyez des rubriques : emploi et contrats, se former, handicap, logement, mobilité.', sous_titre: 'Votre département, puis des rubriques : emploi, formation, logement, mobilité…' },
    { id: 'c3', cle: 'Sources et dates', voix: 'Chaque fiche renvoie vers la source officielle et indique sa date. Vous pouvez aussi voir ce qui a changé récemment, les délais à ne pas rater, et les alertes contre les arnaques.', sous_titre: 'Sources officielles et dates. Ce qui a changé, les délais, les alertes arnaques.' },
    { id: 'c4', cle: 'Pas un avis juridique', voix: 'Ce n’est pas un avis juridique : pour votre situation précise, la bonne personne reste un professionnel.', sous_titre: 'Pas un avis juridique : pour votre situation, un professionnel.' },
    { id: 'c5', cle: 'Pour la suite', voix: 'Les chiffres se lisent dans Comprendre les chiffres. Les adresses près de chez vous se trouvent dans Qui fait quoi.', sous_titre: 'Les chiffres : « Comprendre les chiffres ». Les adresses : « Qui fait quoi ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'informe', 'btnCarteAccueilActualites');
    o.commencer();
    await o.bloc('c1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.defiler(250, 1400); await dormir(0.6);
    await o.cliquer(p.locator('#btnSeTenirInformeCommencer'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-comprendre-le-cadre-choisir-territoire]').first(), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-choix-departement="87"]'), 700); await dormir(1.5);
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-rayon="emploi"]'), 800); await dormir(0.4);
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-rayon="former"]'), 800); await dormir(0.4);
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-rayon="logement"]'), 800); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-digest="balayage"]'), 800); await dormir(0.5);
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-pnrr="delais"]'), 800); await dormir(0.5);
    await o.survol(p.locator('[data-comprendre-le-cadre-ouvrir-pnrr="arnaques"]'), 800); await dormir(0.5);
    await o.cliquer(p.locator('[data-comprendre-le-cadre-ouvrir-rayon="emploi"]'), 700); await dormir(1.8);
    await o.defiler(350, 1300); await dormir(0.6);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
