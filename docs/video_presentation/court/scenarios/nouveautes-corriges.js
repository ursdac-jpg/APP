/* Film « Pourquoi tout est publié » (clé de geste : nouveautes-corriges), consigne 723 (06/12/2026) : la partie « Problèmes corrigés » de la page Nouveautés.
   Départ (hors film) : la partie ouverte. Textes validés par Denis (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md).
   Jamais de chiffre qui change, jamais de durée annoncée, jamais le mot « IA », pas de « on », voix Kokoro. */
const { arriver, amener, dormir } = require('./nouveautes-commun');
module.exports = {
  cleApp: 'nouveautes-corriges',
  essentiel: 'Tous les problèmes trouvés sont publiés en toute transparence, avec ce qui a été corrigé ; merci à celles et ceux qui les signalent.',
  blocs: [
    { id: 'b1', cle: 'Ce que contient cette partie', voix: 'Cette partie montre tous les problèmes trouvés, puis corrigés : un défaut du logiciel, une information qui avait changé, un chiffre mal lu.', sous_titre: 'Les problèmes trouvés, puis corrigés.' },
    { id: 'b2', cle: 'Pourquoi tout est publié', voix: 'Tout est publié en toute transparence. Ainsi, vous voyez que chaque signalement est pris en compte et corrigé.', sous_titre: 'Tout est publié, en toute transparence.' },
    { id: 'b3', cle: 'Voir la suite', voix: 'La liste montre d’abord les plus récents. Les boutons Voir les suivants et Tout voir affichent le reste.', sous_titre: 'Les plus récents d’abord. « Voir les suivants » ou « Tout voir ».' },
    { id: 'b4', cle: 'Lire une fiche', voix: 'Pour chaque problème, vous lisez ce qui avait été constaté ou signalé, puis ce qui a été corrigé. Une mention indique quand c’est une personne qui l’a signalé.', sous_titre: 'Ce qui avait été constaté ou signalé, puis ce qui a été corrigé.' },
    { id: 'b5', cle: 'Merci, et comment signaler', voix: 'Merci aux personnes qui prennent la peine de nous signaler un problème : chaque signalement est lu. Vous n’avez pas besoin de donner votre nom.', sous_titre: 'Merci à celles et ceux qui signalent. Votre nom n’est pas demandé.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriver(o, 'corriges');
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.survol(p.locator('.nv-mois').first(), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.survol(p.locator('.nv-fiche-corrigee').first(), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await amener(o, '#nvPlusCorriges', 380);
    await o.cliquer(p.locator('#nvPlusCorriges'), 800); await dormir(1.2);
    await amener(o, '#nvToutVoirCorriges', 380);
    await o.cliquer(p.locator('#nvToutVoirCorriges'), 800); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    // une fiche signalée par une personne : la mention se voit sur la ligne
    const signalee = p.locator('.nv-fiche-corrigee:has(.nv-origine)').first();
    const cible = (await signalee.count()) ? signalee : p.locator('.nv-fiche-corrigee').first();
    await cible.evaluate(e => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -200); }); await dormir(0.5);
    await o.survol(cible.locator('.nv-origine, .comprendre-le-cadre-chg-titre').first(), 800); await dormir(0.5);
    await o.cliquer(cible.locator('summary'), 700); await dormir(1.5);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.survol(p.locator('.comprendre-le-cadre-signaler-btn').first(), 900); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
