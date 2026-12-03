/* Présentation du module « Candidature express » (environ 1 minute) : à quoi il sert, les deux repères, ce qu'il demande, les deux chemins. Clé : cma.
   Parcours joué dans l'application réelle (page de présentation du module). Voix Kokoro (consigne 679), repères de temps et d'autonomie compris (consigne 684). */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  cleApp: 'cma',
  essentiel: 'Avec votre propre assistant, vous obtenez vite votre CV mis en page et, si vous le voulez, votre lettre.',
  blocs: [
    { id: 'm1', cle: 'Pour qui', voix: 'Candidature express est le chemin le plus court pour candidater. Il s’adresse à vous si vous avez déjà un assistant en ligne, et si vous savez ce que vous voulez lui demander.', sous_titre: 'Le chemin le plus court pour candidater, avec votre propre assistant.' },
    { id: 'm2', cle: 'Deux repères', voix: 'Sous le titre, deux repères vous préviennent. Le temps à prévoir : rapide. Et l’autonomie demandée : vous menez. L’application vous laisse la main.', sous_titre: 'Temps : rapide. Autonomie : vous menez.' },
    { id: 'm3', cle: 'Le fond reste le vôtre', voix: 'Ici, l’application ne travaille pas le fond de votre CV, seulement la forme. Elle range vos informations et les met dans un modèle.', sous_titre: 'Le fond reste le vôtre : l’application travaille la forme.' },
    { id: 'm4', cle: 'Ce que vous donnez', voix: 'Vous donnez votre CV et l’offre d’emploi visée. Vous pouvez ajouter des lettres de recommandation ou de motivation, si vous en avez.', sous_titre: 'Vous donnez votre CV et l’offre d’emploi visée.' },
    { id: 'm5', cle: 'Ce que vous obtenez', voix: 'Votre assistant fait le travail, vous collez sa réponse, et vous arrivez directement sur vos modèles de CV, et sur votre lettre si vous l’avez demandée.', sous_titre: 'Vous collez la réponse : vos modèles de CV, et votre lettre.' },
    { id: 'm6', cle: 'Deux chemins', voix: 'Il y a deux chemins : déposer vos documents, ou faire la demande vous-même. Chacun a sa propre vidéo.', sous_titre: 'Deux chemins : déposer vos documents, ou faire la demande vous-même.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.preparer(o);
    o.commencer();
    await o.bloc('m1');
    await C.ouvrirTuile(o, 'btnCarteAccueilCvAssistant', 0); await dormir(1.5);
    await o.finDeVoix(0.3);
    await o.bloc('m2');
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('m3');
    await o.defiler(330, 1500); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m4');
    await o.survol(p.locator('li', { hasText: 'Vous donnez vos documents' }).first(), 1500); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m5');
    await o.survol(p.locator('li', { hasText: 'Vous arrivez sur' }).first(), 1500); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('m6');
    await o.cliquer(p.locator('#btnCmaCommencer'), 800); await dormir(1.6);
    await o.survol(p.locator('[data-cma-facon="depot"]'), 800); await dormir(0.6);
    await o.survol(p.locator('[data-cma-facon="json"]'), 800); await dormir(0.6);
    await o.finDeVoix(1.0);
  }
};
