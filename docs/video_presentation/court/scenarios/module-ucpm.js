/* Film de présentation du module « Un CV, plusieurs métiers ». Clé : ucpm.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le dépôt du CV, le choix des métiers et le résultat côte à côte.
   Spécificité : un seul CV de départ, jusqu'à dix métiers visés, un CV, une accroche et une lettre par métier, sans rien inventer (seuls le titre, l'accroche et la lettre changent).
   Complémentarité : « Comparer mes pistes » pour décider d'abord entre des métiers ; « Créer un nouveau CV » si l'on n'a pas encore de CV. Parcours joué dans l'application réelle (CV fictif déposé).
   Repères lus dans data/tempsModules.js : un peu plus long, des choix à faire. */
const { dormir, ouvrirModule, reperesPage, deposerCv, versTexte } = require('./boite-commun');
module.exports = {
  cleApp: 'ucpm',
  essentiel: 'Un seul CV de départ, jusqu’à dix métiers visés : un CV, une phrase d’accroche et une lettre pour chacun, sans rien inventer.',
  blocs: [
    { id: 'u1', cle: 'La partie', voix: 'Un CV, plusieurs métiers : vous pouvez viser plusieurs métiers, et vous partez d’un seul CV.', sous_titre: 'Un CV, plusieurs métiers : un seul CV de départ.' },
    { id: 'u1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire.', sous_titre: 'Deux repères : un peu plus long, des choix à faire.' },
    { id: 'u2', cle: 'Rien n’est inventé', voix: 'Ces propositions n’ajoutent aucune expérience à votre CV. Vos expériences, vos formations et vos compétences restent les mêmes : seuls le titre, l’accroche et la lettre changent d’un métier à l’autre.', sous_titre: 'Rien n’est inventé : seuls le titre, l’accroche et la lettre changent.' },
    { id: 'u3', cle: 'Déposer votre CV', voix: 'Vous déposez votre CV et vous masquez ce qui est personnel. Un assistant en ligne vous propose d’autres intitulés pour votre métier, et d’autres métiers qui utilisent les mêmes compétences.', sous_titre: 'Vous déposez votre CV, le personnel masqué. D’autres intitulés, d’autres métiers.' },
    { id: 'u4', cle: 'Dix métiers au plus', voix: 'Vous cochez les métiers qui vous intéressent, dix au plus. Puis vous obtenez un CV, une phrase d’accroche et une lettre de motivation pour chacun, côte à côte.', sous_titre: 'Dix métiers au plus. Un CV, une accroche et une lettre par métier.' },
    { id: 'u5', cle: 'Avant ou à côté', voix: 'Cette partie ne choisit pas un métier à votre place : vous décidez. Si vous hésitez encore entre vos métiers, commencez par Comparer mes pistes. Sans CV, voyez Créer un nouveau CV.', sous_titre: 'Vous décidez. Pour hésiter d’abord : « Comparer mes pistes ». Sans CV : « Créer un nouveau CV ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'orientation', 'btnCarteAccueilUnCvPlusieursMetiers');
    o.commencer();
    await o.bloc('u1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('u1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('u2');
    await o.defiler(350, 1800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('u3');
    await o.cliquer(p.locator('#btnUcpmCommencer'), 700); await dormir(1.5);
    await deposerCv(o);
    await o.defiler(350, 1500); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('u4');
    // La suite du parcours dépend de la réponse de l'assistant : on la montre sur la page de présentation, où elle est décrite pas à pas.
    await o.cliquer(p.locator('#btnUcpmRevoirPresentation'), 700); await dormir(1.8);
    await versTexte(o, 'Ce qui va se passer', 110); await dormir(1.5);
    await o.defiler(await p.evaluate(() => window.scrollY + 260), 1400); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('u5');
    await versTexte(o, 'Ce que cette partie ne fait pas', 110); await dormir(1.5);
    await versTexte(o, 'Ce que vous pourrez faire ensuite', 110); await dormir(1.5);
    await o.finDeVoix(1.0);
  }
};
