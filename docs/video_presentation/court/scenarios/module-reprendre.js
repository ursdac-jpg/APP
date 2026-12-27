/* Présentation du module « Reprendre mon CV » (environ 2 minutes) : à qui il s'adresse, les repères, à quoi il sert, les trois chemins avec leurs repères, ce que le module ne fait pas. Clé : reprendre.
   Parcours joué dans l'application réelle (page de présentation du module). Repères lus dans data/tempsModules.js : module « un peu plus long » et « pas à pas » ; chemins 1 et 2 « rapide » et « pas à pas » ; chemin 3 « à votre rythme » et « des choix à faire ». */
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
  cleApp: 'reprendre',
  essentiel: 'Vous déposez votre CV une seule fois, puis vous choisissez : le garder et le compléter, le reformuler, ou le refaire vous-même dans un modèle.',
  blocs: [
    { id: 'r1', cle: 'Pour qui', voix: 'Reprendre mon CV : vous avez déjà un CV. Vous le déposez une seule fois, puis vous choisissez parmi trois chemins ce que vous voulez en faire.', sous_titre: 'Un CV déposé une seule fois, trois chemins.' },
    { id: 'r2', cle: 'Deux repères', voix: 'Sous le titre, deux repères vous préviennent. Le temps à prévoir : un peu plus long. Et l’autonomie demandée : pas à pas. L’application vous guide d’écran en écran, et vous suivez.', sous_titre: 'Temps : un peu plus long. Autonomie : pas à pas, l’application vous guide.' },
    { id: 'r3', cle: 'À quoi ça sert', voix: 'À quoi ça sert : partir d’un CV que vous avez déjà, pour le compléter, le reformuler, ou en refaire seulement la mise en page. La mise en page d’origine n’est pas conservée : l’application récupère les informations, puis vous les propose dans l’un de ses modèles.', sous_titre: 'Partir de votre CV : le compléter, le reformuler, ou refaire sa mise en page.' },
    { id: 'r4', cle: 'Chemin 1 : le compléter', voix: 'Premier chemin : le garder et le compléter. Un assistant en ligne ressort vos informations, puis vous les corrigez et vous les complétez, champ par champ. Vous gardez la main sur chaque correction. Temps : rapide. Autonomie : pas à pas.', sous_titre: 'Chemin 1 : le garder et le compléter. Rapide, pas à pas.' },
    { id: 'r5', cle: 'Chemin 2 : le reformuler', voix: 'Deuxième chemin : le reformuler et le présenter. Vous indiquez le poste visé, l’assistant reformule votre CV et vous renvoie deux versions entre lesquelles vous choisissez. Il n’ajoute rien : ni expérience, ni diplôme, ni compétence. Temps : rapide. Autonomie : pas à pas.', sous_titre: 'Chemin 2 : le reformuler, sans rien ajouter. Rapide, pas à pas.' },
    { id: 'r6', cle: 'Chemin 3 : le refaire', voix: 'Troisième chemin : le refaire vous-même dans un modèle, sans assistant. Vous classez et vous vérifiez vos informations, puis vous choisissez un modèle et vous exportez. Vos mots restent les vôtres. Temps : à votre rythme. Autonomie : des choix à faire.', sous_titre: 'Chemin 3 : le refaire vous-même, sans assistant. À votre rythme, des choix à faire.' },
    { id: 'r7', cle: 'Ce qui va se passer', voix: 'Vous déposez votre CV : un fichier, un texte collé, une photo ou un scan. Vous le relisez et vous masquez ce que vous ne voulez pas transmettre. Vous pouvez changer de chemin sans jamais redéposer votre CV. Rien n’est envoyé sans votre accord.', sous_titre: 'Dépôt, relecture, masquage. Changer de chemin sans redéposer.' },
    { id: 'r8', cle: 'Ce que ça ne fait pas', voix: 'Cette partie ne crée pas de CV à partir de rien : pour cela, il y a Créer un nouveau CV. Elle ne garde pas non plus la mise en page de votre CV d’origine. Chaque chemin a sa propre vidéo, sur sa page.', sous_titre: 'Pas de CV à partir de rien : voir « Créer un nouveau CV ». Une vidéo par chemin.' }
  ],
  async jouer(o) {
    await C.preparer(o);
    o.commencer();
    await o.bloc('r1');
    await C.ouvrirTuile(o, 'btnCarteAccueilCvReprendre', 0); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('r2');
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').first(), 900); await dormir(0.8);
    await o.survol(o.p.locator('.repere-temps-ligne--page .repere-temps').nth(1), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('r3');
    await o.defiler(300, 1500); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('r4');
    await versChemin(o, 0);
    await o.finDeVoix(0.3);
    await o.bloc('r5');
    await versChemin(o, 1);
    await o.finDeVoix(0.3);
    await o.bloc('r6');
    await versChemin(o, 2);
    await o.finDeVoix(0.3);
    await o.bloc('r7');
    await C.versTexte(o, 'Ce qui va se passer', 110);
    await o.finDeVoix(0.3);
    await o.bloc('r8');
    await C.versTexte(o, 'Ce que cette partie ne fait pas', 110);
    await o.finDeVoix(1.0);
  }
};
