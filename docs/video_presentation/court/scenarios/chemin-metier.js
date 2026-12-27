/* Film du chemin « Chercher un métier » (Explorer les métiers). Clé : chemin-metier.
   Le film commence sur la page propre du chemin (celle qui porte sa vidéo : repères, quatre façons de trouver un métier), puis suit le chemin dans l'application réelle.
   Repères lus dans data/tempsModules.js : chemin « rapide » et « des choix à faire ». */
const { arriverSurPresentationChemin, reperesPage, versTexte, dormir } = require('./metiers-commun');
// Fait glisser la page jusqu’à un élément de la fiche.
async function versElementFiche(o, cible, marge) {
  const y = await cible.evaluate((e, m) => Math.max(0, e.getBoundingClientRect().top + window.scrollY - m), marge);
  await o.defiler(y, 1400); await dormir(0.6);
}
module.exports = {
  cleApp: 'chemin-metier',
  essentiel: 'Vous avez un métier en tête, ou vous voulez comprendre un métier que vous connaissez mal : ce chemin vous mène à sa fiche.',
  etapes: true,
  blocs: [
    { id: 'c1', cle: 'Le chemin', voix: 'Chercher un métier, c’est pour vous si vous avez un métier en tête, ou si vous voulez mieux comprendre un métier que vous connaissez mal. Ce chemin vous mène à sa fiche, pour que vous lisiez ce que fait le métier avant de décider quoi que ce soit.', sous_titre: 'Chercher un métier : vous avez un métier en tête, ou vous voulez le comprendre.' },
    { id: 'c1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire.', sous_titre: 'Temps : rapide. Autonomie : des choix à faire.' },
    { id: 'c1c', cle: 'Quatre façons de le trouver', voix: 'Il y a quatre façons de trouver un métier : par son nom, par un autre nom, par un sigle, ou par un secteur. Vous pouvez aussi partir de ce que vous savez faire. Voyons maintenant le chemin lui-même.', sous_titre: 'Par son nom, un autre nom, un sigle, un secteur, ou vos compétences.' },
    { id: 'c2', cle: 'La recherche', voix: 'Vous tapez le nom du métier, un autre nom, un sigle, ou un simple mot. Vous pouvez aussi partir de ce que vous savez faire, de votre niveau d’études ou d’un secteur.', sous_titre: 'Un nom, un sigle, un mot, ou vos compétences, votre niveau, un secteur.' },
    { id: 'c3', cle: 'La liste', voix: 'Plus vous faites de choix, plus la liste se précise, et elle porte un nom, de piste éloignée à piste précise. Chaque carte montre ce que vous y feriez et ce qu’il faut savoir du métier.', sous_titre: 'La liste porte un nom qui dit sa précision. Chaque carte : ce que vous y feriez, à savoir.' },
    { id: 'c4', cle: 'La fiche du métier', voix: 'La fiche du métier dit ce qu’il demande : les savoir-être, les savoir-faire et les savoirs. Elle donne aussi le niveau pour y accéder et ses conditions de travail.', sous_titre: 'La fiche : savoir-être, savoir-faire, savoirs, niveau, conditions de travail.' },
    { id: 'c5', cle: 'Métiers proches et offres', voix: 'Dans la fiche, vous trouvez aussi des métiers proches, et vous pouvez chercher des offres. Un pourcentage ne dit jamais si vous êtes fait pour un métier.', sous_titre: 'Des métiers proches, des offres. Un pourcentage ne dit jamais si vous êtes fait pour un métier.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurPresentationChemin(o, 'metier');
    o.commencer();
    await o.bloc('c1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('c1c');
    await versTexte(o, 'Quatre façons de le trouver', 110);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.cliquer(p.locator('#btnCmlCommencerChemin'), 700); await dormir(1.5);
    await o.cliquer(p.locator('#pmQ'), 700); await p.keyboard.type('écoute', { delay: 90 }); await dormir(1.2);
    await o.cliquer(p.locator('button[data-pm="add"]').first(), 800); await dormir(0.8);
    await o.cliquer(p.locator('#pmQ'), 600); await p.locator('#pmQ').fill(''); await p.keyboard.type('organiser', { delay: 90 }); await dormir(1.2);
    await o.cliquer(p.locator('button[data-pm="add"]').first(), 800); await dormir(0.8);
    await o.cliquer(p.locator('#pmQ'), 600); await p.locator('#pmQ').fill(''); await p.keyboard.type('conseiller', { delay: 90 }); await dormir(1.2);
    await o.cliquer(p.locator('button[data-pm="add"]').first(), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await p.evaluate(() => { const z = document.getElementById('zRes'); if (z) { z.scrollIntoView(); } }); await dormir(1.5);
    await o.defiler(520, 2200); await dormir(1.2);
    await o.defiler(300, 1600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await o.cliquer(p.locator('button', { hasText: 'Voir la fiche' }).first(), 800); await dormir(1.8);
    // La fiche s'ouvre sur son sommaire : une case mène droit aux compétences.
    await o.defiler(300, 1600); await dormir(0.8);
    await o.cliquer(p.locator(':is(a,button):visible', { hasText: 'Les compétences de ce métier' }).first(), 800); await dormir(1.6);
    await o.defiler(await p.evaluate(() => window.scrollY + 260), 1800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    // Les métiers proches sont dans la rubrique « Évoluer, et les métiers proches », au-dessus des compétences.
    await versElementFiche(o, p.locator('summary:visible', { hasText: 'les métiers proches' }).first(), 120); await dormir(0.6);
    await o.defiler(await p.evaluate(() => window.scrollY + 260), 1400); await dormir(1.0);
    await versTexte(o, 'Chercher des offres en ce moment', 220); await dormir(0.8);
    await o.survol(p.locator('text=Chercher des offres en ce moment').first(), 900).catch(() => {}); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
