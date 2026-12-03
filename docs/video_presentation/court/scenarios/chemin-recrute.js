/* Film du chemin « Les emplois en demande » (Explorer les métiers). Clé : chemin-recrute.
   Le film commence sur la page propre du chemin (repères, ce que vous y trouvez, d'où viennent les informations), puis suit le chemin dans l'application réelle.
   Repères lus dans data/tempsModules.js : chemin « rapide » et « pas à pas ». */
const { arriverSurPresentationChemin, reperesPage, versTexte, dormir } = require('./metiers-commun');
module.exports = {
  cleApp: 'chemin-recrute',
  essentiel: 'Ici, ce sont les besoins des employeurs qui guident : vous voyez ce qui recrute près de chez vous, puis vous préparez votre demande d’offres.',
  etapes: true,
  blocs: [
    { id: 'r1', cle: 'Le chemin', voix: 'Les emplois en demande, c’est pour vous si vous cherchez surtout un emploi. Ici, ce sont les besoins des employeurs qui guident, pas vos envies : aucune question, vous voyez du concret, ce que les employeurs de votre département disent vouloir embaucher.', sous_titre: 'Les emplois en demande : ce sont les besoins des employeurs qui guident.' },
    { id: 'r1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas.', sous_titre: 'Temps : rapide. Autonomie : pas à pas.' },
    { id: 'r1c', cle: 'D’où viennent les chiffres', voix: 'Les nombres viennent de l’enquête Besoins en main-d’œuvre de France Travail, que les employeurs remplissent chaque année : ce sont des intentions d’employeurs, pas des embauches garanties. Pour l’instant, ce chemin ne couvre que la Dordogne et la Haute-Vienne. Voyons maintenant le chemin lui-même.', sous_titre: 'Des intentions d’employeurs, pas des embauches. Dordogne et Haute-Vienne pour l’instant.' },
    { id: 'r2', cle: 'Votre département', voix: 'Vous choisissez votre département. Vous voyez ce que les employeurs prévoient de recruter, avec des graphiques que vous pouvez masquer.', sous_titre: 'Votre département : ce que les employeurs prévoient de recruter, en graphiques.' },
    { id: 'r3', cle: 'Les rubriques', voix: 'Les métiers saisonniers, ceux qui sont difficiles à pourvoir, et les endroits où l’on recrute en continu ont chacun leur rubrique.', sous_titre: 'Métiers saisonniers, difficiles à pourvoir, recrutement en continu.' },
    { id: 'r4', cle: 'Votre demande d’offres', voix: 'Puis vous cochez jusqu’à cinq métiers, vous préparez une demande, et vous la copiez dans l’assistant en ligne de votre choix. Les nombres sont des intentions d’employeurs, jamais des embauches garanties.', sous_titre: 'Jusqu’à cinq métiers, une demande à copier. Des intentions d’employeurs, pas des embauches.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurPresentationChemin(o, 'recrute');
    o.commencer();
    await o.bloc('r1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('r1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('r1c');
    await versTexte(o, 'D’où viennent les informations', 110);
    await o.finDeVoix(0.3);
    await o.bloc('r2');
    await o.cliquer(p.locator('#btnCmlCommencerChemin'), 700); await dormir(1.5);
    await o.cliquer(p.locator('[data-cml="recruteDep"]', { hasText: 'Haute-Vienne' }), 700).catch(() => {}); await dormir(1.2);
    await o.defiler(300, 1800); await dormir(0.6);
    await o.cliquer(p.locator('button', { hasText: 'Barres' }).first(), 700).catch(() => {}); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('r3');
    await o.cliquer(p.locator('[data-cml="recruteAller"]', { hasText: 'saisonniers' }).first(), 800); await dormir(1.8);
    await o.cliquer(p.locator('[data-cml="recruteAller"]', { hasText: 'difficiles' }).first(), 800).catch(() => {}); await dormir(1.8);
    await o.finDeVoix(0.3);
    await o.bloc('r4');
    await o.cliquer(p.locator('[data-cml="recruteAller"]', { hasText: 'Chercher des offres' }).first(), 800); await dormir(1.8);
    await o.cliquer(p.locator('.pmf-grille input').first(), 700).catch(() => {}); await dormir(0.8);
    await o.cliquer(p.locator('.pmf-grille input').nth(1), 700).catch(() => {}); await dormir(0.8);
    await o.defiler(700, 2400); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
