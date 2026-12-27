/* Film de présentation du module « Explorer les métiers ». Clé : metiers.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre les quatre chemins avec leurs propres repères, Ma synthèse et la disquette.
   Repères lus dans data/tempsModules.js : module « à votre rythme » et « des choix à faire » ; chemins : métier rapide / des choix à faire, envies un peu plus long / des choix à faire,
   questionnaire à votre rythme / pas à pas, emplois en demande rapide / pas à pas. */
const { preparer, versModule, versAccueilModule, reperesPage, versTexte, dormir } = require('./metiers-commun');
module.exports = {
  cleApp: 'metiers',
  essentiel: 'Une partie pour découvrir des métiers, ou mieux comprendre ceux que vous connaissez mal : quatre chemins au choix, et une synthèse pour tout rassembler.',
  blocs: [
    { id: 'm1', cle: 'La partie', voix: 'Explorer les métiers vous aide à découvrir des métiers, ou à mieux comprendre ceux que vous connaissez mal. Rien n’est obligatoire, et aucune réponse n’est mauvaise.', sous_titre: 'Explorer les métiers : découvrir des métiers, ou mieux comprendre ceux que vous connaissez.' },
    { id: 'm1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Chaque chemin a ensuite ses propres repères, que vous verrez sur sa carte.', sous_titre: 'La partie : à votre rythme, des choix à faire. Chaque chemin a ses repères.' },
    { id: 'm2', cle: 'Les quatre chemins', voix: 'Il y a quatre chemins. Chercher un métier, rapide, avec des choix à faire. Partir de vos envies, un peu plus long. Répondre à un questionnaire, à votre rythme, pas à pas : il y a trois cents questions. Et les emplois en demande, ce que les employeurs de votre département veulent embaucher, rapide et pas à pas.', sous_titre: 'Quatre chemins : un métier, vos envies, un questionnaire, les emplois en demande.' },
    { id: 'm3', cle: 'Un chemin, puis un autre', voix: 'Vous pouvez en essayer un, puis un autre. Chaque chemin a sa propre présentation, avec une vidéo, sur sa carte.', sous_titre: 'Essayez-en un, puis un autre. Chaque chemin a sa présentation et sa vidéo.' },
    { id: 'm4', cle: 'Ma synthèse', voix: 'Quand vous avez fait un passage, Ma synthèse rassemble vos résultats sur une seule page. Vous y ajoutez les métiers que vous avez exercés. Vous pouvez demander à l’assistant en ligne de proposer des pistes de réflexion, jamais une note.', sous_titre: 'Ma synthèse : vos résultats, votre parcours, des pistes de réflexion. Jamais une note.' },
    { id: 'm5', cle: 'La disquette', voix: 'Rien n’est conservé sans votre accord. Pour garder votre synthèse, vous utilisez la disquette de l’application.', sous_titre: 'Rien n’est conservé sans votre accord : la disquette garde votre synthèse.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Préparation hors film : on arrive sur la page de présentation du module.
    await preparer(o); await versModule(o);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
    o.commencer();
    await o.bloc('m1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('m2');
    await versAccueilModule(o);
    const chips = p.locator('.repere-temps');
    await o.survol(chips.nth(0), 700); await o.survol(chips.nth(1), 700);
    await o.survol(chips.nth(2), 700); await o.survol(chips.nth(3), 700);
    await versTexte(o, 'Répondre à un questionnaire', 150);
    await o.survol(chips.nth(4), 700); await o.survol(chips.nth(5), 700);
    await o.survol(chips.nth(6), 700); await o.survol(chips.nth(7), 700);
    await o.finDeVoix(0.3);
    await o.bloc('m3');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.survol(p.locator('[data-cml="presenter"]').nth(0), 800); await o.survol(p.locator('[data-cml="presenter"]').nth(1), 800);
    await versTexte(o, 'Répondre à un questionnaire', 150);
    await o.survol(p.locator('[data-cml="presenter"]').nth(3), 800);
    await o.finDeVoix(0.3);
    await o.bloc('m4');
    // Un passage fictif pour que le bloc « Ma synthèse » apparaisse (Animateur retenu), puis la page de la synthèse.
    await p.evaluate(async () => { await _synChargerFiches(); synBasculerRetenu(1, 'Animateur', 'G1203'); cmvRendre(); });
    await dormir(1.0);
    await o.cliquer(p.locator('[data-cml="aller"][data-vue="synthese"]'), 800); await dormir(1.5);
    await o.survol(p.locator('button', { hasText: 'Ajouter mon parcours' }).first(), 1400); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('m5');
    await o.survol(p.locator('text=Garder ma synthèse').first(), 1600); await dormir(1.5);
    await o.finDeVoix(1.0);
  }
};
