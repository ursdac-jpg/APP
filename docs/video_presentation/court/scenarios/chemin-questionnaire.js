/* Film du chemin « Répondre à un questionnaire » (Explorer les métiers). Clé : chemin-questionnaire.
   Le film commence sur la page propre du chemin (repères, les six types, comment ça se passe), puis suit le chemin dans l'application réelle.
   Repères lus dans data/tempsModules.js : chemin « à votre rythme » et « pas à pas ». */
const { arriverSurPresentationChemin, reperesPage, versTexte, dormir } = require('./metiers-commun');
module.exports = {
  cleApp: 'chemin-questionnaire',
  essentiel: 'Un questionnaire pour voir quels univers de métiers vous attirent : quatre parties, sans bonne ni mauvaise réponse, un résultat à la fin.',
  etapes: true,
  blocs: [
    { id: 'q1', cle: 'Le chemin', voix: 'Répondre à un questionnaire, c’est pour vous si vous préférez répondre à des questions plutôt que choisir vous-même, et voir quels univers de métiers vous attirent. Il repose sur un modèle connu, qui range les métiers en six types, selon l’activité qui y tient le plus de place.', sous_titre: 'Répondre à un questionnaire : voir quels univers de métiers vous attirent.' },
    { id: 'q1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, pas à pas. Il y a trois cents questions : c’est beaucoup, parce que plus vos réponses sont nombreuses, plus les métiers proposés vous correspondent. Prévoyez le temps qu’il faut, dans un endroit calme.', sous_titre: 'Temps : à votre rythme. Autonomie : pas à pas. 300 questions : prévoyez le temps qu’il faut.' },
    { id: 'q1c', cle: 'Comment ça se passe', voix: 'Il y a quatre parties : des activités, des métiers, ce que vous savez faire aujourd’hui, votre façon d’être. Il n’y a pas de bonne ou de mauvaise réponse, et ce n’est pas un examen. Les quatre parties se font d’une traite, et le résultat n’apparaît qu’à la fin. Voyons maintenant le chemin lui-même.', sous_titre: 'Quatre parties, d’une traite. Pas de bonne réponse. Le résultat apparaît à la fin.' },
    { id: 'q2', cle: 'La première partie', voix: 'Il y a quatre parties, sans minuteur et sans bonne réponse. Aucune réponse n’est obligatoire. Le résultat n’apparaît qu’à la fin : prévoyez le temps qu’il faut.', sous_titre: 'Quatre parties, sans minuteur, sans bonne réponse. Le résultat apparaît à la fin.' },
    { id: 'q3', cle: 'Vos réponses', voix: 'Pour chaque ligne, vous choisissez : ça me plairait, ça ne me plairait pas, ou je ne sais pas. Vous pouvez continuer à tout moment.', sous_titre: 'Ça me plairait, ça ne me plairait pas, ou je ne sais pas. Continuer est toujours possible.' },
    { id: 'q4', cle: 'Le résultat', voix: 'À la fin, votre résultat montre vos préférences d’aujourd’hui, avec des métiers qui leur correspondent. Il porte un niveau : plus vous avez répondu, plus il est stable. Ce n’est pas un diagnostic. Vous pouvez le garder dans la disquette.', sous_titre: 'Un résultat avec un niveau : plus vous répondez, plus il est stable. Ce n’est pas un diagnostic.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurPresentationChemin(o, 'q');
    o.commencer();
    await o.bloc('q1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('q1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('q1c');
    await versTexte(o, 'Comment ça se passe', 110);
    await o.finDeVoix(0.3);
    await o.bloc('q2');
    await o.cliquer(p.locator('#btnCmlCommencerChemin'), 700); await dormir(1.5);
    await o.defiler(250, 1800); await dormir(0.8);
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.8);
    await o.finDeVoix(0.3);
    await o.bloc('q3');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 800); await dormir(1.8);
    for (let k = 0; k < 3; k++) { await o.cliquer(p.locator('[data-cml="rep"]', { hasText: 'Ça me plairait' }).nth(k), 750).catch(() => {}); await dormir(0.5); }
    await o.cliquer(p.locator('[data-cml="rep"]', { hasText: 'Je ne sais pas' }).nth(3), 750).catch(() => {}); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('q4');
    await o.defiler(900, 2600); await dormir(0.8);
    await o.survol(p.locator('#btnSuivantNavigation'), 800); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
