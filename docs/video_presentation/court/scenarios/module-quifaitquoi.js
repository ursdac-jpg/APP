/* Film de présentation du module « Qui fait quoi ». Clé : quifaitquoi.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le choix du département et de la commune, un domaine et une liste de fiches.
   Spécificité : des adresses rassemblées par territoire (employeurs, formation, aides), par domaine, avec la date de vérification.
   Complémentarité : les règles dans « Comprendre le cadre », les chiffres dans « Comprendre les chiffres », les candidatures dans « Employeurs près de chez moi ». Parcours joué dans l'application réelle.
   Repères lus dans data/tempsModules.js : rapide, pas à pas. */
const { dormir, ouvrirModule, reperesPage } = require('./boite-commun');
module.exports = {
  cleApp: 'quifaitquoi',
  essentiel: 'À qui s’adresser dans votre département pour l’emploi, la formation, le logement ou les déplacements : des adresses rassemblées par territoire et par domaine.',
  blocs: [
    { id: 'q1', cle: 'La partie', voix: 'Qui fait quoi vous montre à qui vous adresser dans votre département, pour l’emploi, la formation, le logement ou les déplacements.', sous_titre: 'Qui fait quoi : à qui s’adresser dans votre département.' },
    { id: 'q1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : rapide, pas à pas.' },
    { id: 'q2', cle: 'Département et commune', voix: 'Les adresses utiles existent, mais elles sont dispersées. Ici, elles sont rassemblées par territoire. Vous choisissez votre département, et si vous le souhaitez, votre commune.', sous_titre: 'Des adresses rassemblées par territoire. Votre département, et votre commune.' },
    { id: 'q3', cle: 'Un domaine, une fiche', voix: 'Puis vous choisissez un domaine, ou vous tapez ce que vous cherchez. Vous voyez une liste, et chaque fiche dit où c’est et comment joindre la structure.', sous_titre: 'Un domaine, ou un mot. Chaque fiche : où c’est, comment joindre.' },
    { id: 'q4', cle: 'Ce que ce n’est pas', voix: 'Ce n’est pas une liste d’offres d’emploi, et personne n’y est recommandé. Rien n’est enregistré ailleurs que sur votre appareil.', sous_titre: 'Pas d’offres d’emploi, pas de recommandation. Rien n’est enregistré ailleurs.' },
    { id: 'q5', cle: 'Pour la suite', voix: 'Pour comprendre vos droits, voyez Comprendre le cadre. Pour candidater chez un employeur, voyez Employeurs près de chez moi.', sous_titre: 'Vos droits : « Comprendre le cadre ». Candidater : « Employeurs près de chez moi ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'informe', 'btnCarteAccueilMonTerritoire');
    o.commencer();
    await o.bloc('q1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('q1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('q2');
    await o.defiler(250, 1400); await dormir(0.6);
    await o.cliquer(p.locator('#btnMonTerritoireCommencer'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-mt-choisir-departement]'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-choix-departement="87"]'), 700); await dormir(1.5);
    await o.survol(p.locator('#mtSaisieCommune'), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('q3');
    await o.survol(p.locator('#mtSaisieRecherche'), 800); await dormir(0.4);
    await o.cliquer(p.locator('[data-mt-domaine="social"]'), 700); await dormir(1.8);
    await o.cliquer(p.locator('[data-mt-sousbranche]').first(), 700); await dormir(1.4);
    await o.cliquer(p.locator('[data-mt-commune-v="Limoges"]').first(), 700); await dormir(1.4);
    const yFiche = await p.evaluate(() => { const h = [...document.querySelectorAll('h2.h5')].filter(x => x.offsetParent); return h[h.length - 1].getBoundingClientRect().top + window.scrollY - 100; });
    await o.defiler(yFiche, 1300); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('q4');
    await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('q5');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
