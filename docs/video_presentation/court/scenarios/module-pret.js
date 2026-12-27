/* Présentation du module « Lettre et entretien en version rapide » (environ 1 minute 45) : à qui il s'adresse, les repères, à quoi il sert, les deux chemins avec leurs repères, la version approfondie. Clé : pret.
   Parcours joué dans l'application réelle. Repères lus dans data/tempsModules.js : module et chemins « rapide » et « pas à pas ». */
const C = require('./mesdocuments-commun');
const { dormir } = C;
async function versChemin(o, i) {
  const y = await o.p.evaluate(n => { const e = document.querySelectorAll('.voie-presentation')[n]; return e ? Math.max(0, e.getBoundingClientRect().top + window.scrollY - 90) : 0; }, i);
  await o.defiler(y, 1400); await dormir(1.0);
  const l = o.p.locator('.voie-presentation').nth(i).locator('.repere-temps');
  await o.survol(l.nth(0), 700); await dormir(0.5);
  await o.survol(l.nth(1), 700); await dormir(0.4);
}
module.exports = {
  cleApp: 'pret',
  essentiel: 'À partir de votre CV seul : deux lettres de motivation au choix, ou une fiche de préparation à l’entretien, en une seule réponse de l’assistant.',
  blocs: [
    { id: 'p1', cle: 'Pour qui', voix: 'Lettre et entretien en version rapide : vous avez un CV, et une candidature à envoyer vite. Vous déposez votre CV une seule fois, puis vous faites l’un des deux chemins, ou les deux. Ils sont indépendants.', sous_titre: 'Un CV déposé une fois, deux chemins indépendants.' },
    { id: 'p2', cle: 'Deux repères', voix: 'Sous le titre, deux repères vous préviennent. Le temps à prévoir : rapide. Et l’autonomie demandée : pas à pas. L’application vous guide d’écran en écran.', sous_titre: 'Temps : rapide. Autonomie : pas à pas.' },
    { id: 'p3', cle: 'À quoi ça sert', voix: 'À partir de votre CV seul, l’application prépare deux lettres de motivation entre lesquelles vous choisissez, et une fiche de préparation à l’entretien. Votre CV n’est pas modifié : il sert de base. C’est le chemin rapide : une seule réponse de l’assistant, sans échange.', sous_titre: 'Deux lettres au choix, une fiche d’entretien. Une seule réponse.' },
    { id: 'p4', cle: 'Chemin 1 : la lettre', voix: 'Premier chemin : ma lettre de motivation rapide. L’assistant en ligne vous propose deux lettres, vous choisissez : le papier tout de suite. Elle ne s’appuie pas sur une lettre de recommandation. Temps : rapide. Autonomie : pas à pas.', sous_titre: 'Chemin 1 : deux lettres, vous choisissez. Rapide, pas à pas.' },
    { id: 'p5', cle: 'Chemin 2 : la fiche', voix: 'Deuxième chemin : ma fiche de préparation à l’entretien. Une fiche de synthèse : votre présentation, les questions probables, un cas pratique et les questions à poser. Temps : rapide. Autonomie : pas à pas.', sous_titre: 'Chemin 2 : présentation, questions probables, questions à poser. Rapide, pas à pas.' },
    { id: 'p6', cle: 'Aller plus loin', voix: 'Cette partie ne réécrit pas votre CV et ne change pas sa mise en page. Pour une lettre plus poussée, ou pour vous entraîner à l’entretien, la version approfondie se trouve dans Me préparer à candidater. Chaque chemin a sa propre vidéo, sur sa page.', sous_titre: 'Votre CV reste tel quel. Plus approfondi : « Me préparer à candidater ».' }
  ],
  async jouer(o) {
    await C.preparer(o);
    o.commencer();
    await o.bloc('p1');
    await C.ouvrirTuile(o, 'btnCarteAccueilCvPret', 0); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('p2');
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('p3');
    await o.defiler(300, 1500); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('p4');
    await versChemin(o, 0);
    await o.finDeVoix(0.3);
    await o.bloc('p5');
    await versChemin(o, 1);
    await o.finDeVoix(0.3);
    await o.bloc('p6');
    await C.versTexte(o, 'Ce que cette partie ne fait pas', 110);
    await o.finDeVoix(1.0);
  }
};
