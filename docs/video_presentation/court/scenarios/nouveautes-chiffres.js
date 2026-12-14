/* Film « Lire un chiffre » (clé de geste : nouveautes-chiffres), consigne 723 (06/12/2026) : la partie « Chiffres » de la page Nouveautés.
   Départ (hors film) : la partie ouverte (les fiches sont lues sur place). Textes validés par Denis (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md).
   Jamais de chiffre qui change, jamais de durée annoncée, jamais le mot « IA », pas de « on », voix Kokoro. Phrases mises à jour et validées par Denis le 08/12/2026 (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-08.md). */
const { arriver, amener, dormir } = require('./nouveautes-commun');
module.exports = {
  cleApp: 'nouveautes-chiffres',
  essentiel: 'Un chiffre est une photo à une date : regardez sa source et sa date ; il aide à situer un territoire, il ne dit rien de vous.',
  blocs: [
    { id: 'b1', cle: 'D’où viennent les chiffres', voix: 'Ces chiffres viennent d’organismes publics : les statistiques de l’Insee, celles de France Travail, la Banque de France. Chaque fiche nomme sa source et donne un bouton pour l’ouvrir.', sous_titre: 'D’organismes publics : Insee, France Travail, Banque de France. Chaque fiche nomme sa source.' },
    { id: 'b2', cle: 'Choisir son territoire', voix: 'Vous pouvez regarder les chiffres de votre département, de la région ou de la France. Un clic sur un territoire change les chiffres de toutes les fiches.', sous_titre: 'Votre département, la région ou la France : un clic change toutes les fiches.' },
    { id: 'b2b', cle: 'Les trois boutons', voix: 'Là aussi, choisissez : Tout, Nouveau ou À venir. À venir montre les prochains chiffres déjà annoncés.', sous_titre: '« Tout », « Nouveau » ou « À venir » : les prochains chiffres annoncés.' },
    { id: 'b3', cle: 'À quoi ils servent', voix: 'Ils servent à comprendre comment évoluent les prix, les salaires, le chômage et l’emploi, et à mieux situer ce que vous voyez autour de vous. Dans une fiche, le bouton Lire la fiche en entier explique le chiffre : comment le lire et ce qu’il veut dire.', sous_titre: 'Prix, salaires, chômage, emploi. « Lire la fiche en entier » explique comment lire le chiffre.' },
    { id: 'b4', cle: 'Ils ne disent rien de vous', voix: 'Un chiffre décrit un territoire, jamais une personne. Il ne dit rien de vous.', sous_titre: 'Un chiffre décrit un territoire. Il ne dit rien de vous.' },
    { id: 'b5', cle: 'Une photo à une date', voix: 'Un chiffre est une photo à une date. Vérifiez la date et la source. Nous pouvons nous tromper ou en oublier : si cela vous donne une vision plus juste, allez voir d’autres sites.', sous_titre: 'Un chiffre est une photo à une date. Vérifiez la date et la source.' },
    { id: 'b6', cle: 'Comparer plus loin', voix: 'Pour comparer ou approfondir, la partie Comprendre les chiffres vous attend, en bas de la page.', sous_titre: 'Pour comparer : la partie « Comprendre les chiffres ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriver(o, 'chiffres');
    await p.waitForFunction(() => document.querySelector('#nvReglesCorps details'), null, { timeout: 20000 }); await dormir(1.0);
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    // la première fiche qui propose le choix du territoire (les fiches « à venir » n'en ont pas)
    const premiere = p.locator('#nvReglesCorps details:has(.nv-chf-terr)').first();
    await amener(o, '#nvReglesCorps details:has(.nv-chf-terr)', 230);
    if (!(await premiere.evaluate(d => d.open))) { await o.cliquer(premiere.locator('summary'), 800); await dormir(1.0); }
    const src = premiere.locator('.comprendre-le-cadre-resume-fiche:visible').first();
    if (await src.count()) { await o.survol(src, 800); }
    await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    const terr = premiere.locator('[data-nv-terr]:visible');
    const n = await terr.count();
    if (n > 1) { await amener(o, '#nvReglesCorps details:has(.nv-chf-terr) .nv-chf-terr', 250); await o.cliquer(terr.nth(1), 700); await dormir(1.0); await o.cliquer(terr.nth(0), 700); await dormir(0.8); }
    await o.finDeVoix(0.3);
    await o.bloc('b2b');
    await amener(o, '.nv-question', 170);
    await o.cliquer(p.locator('[data-nv-onglet="nouveau"]'), 800); await dormir(1.0);
    await o.cliquer(p.locator('[data-nv-onglet="avenir"]'), 800); await dormir(1.8);
    await o.cliquer(p.locator('[data-nv-onglet="tout"]'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.survol(p.locator('.nv-mois').first(), 800); await dormir(3.0);
    await amener(o, '#nvReglesCorps details:has(.nv-chf-terr)', 200);
    if (!(await premiere.evaluate(d => d.open))) { await o.cliquer(premiere.locator('summary'), 800); await dormir(0.6); }
    await o.cliquer(premiere.locator('[data-nv-chf-lire]:visible').first(), 800); await dormir(1.0);
    await o.defiler(await p.evaluate(() => window.scrollY + 260), 2000); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await o.survol(premiere.locator('.comprendre-le-cadre-pastille').first(), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('b6');
    await amener(o, '[data-nv-ouvrir-chiffres="1"]', 300);
    await o.survol(p.locator('[data-nv-ouvrir-chiffres="1"]'), 900); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
