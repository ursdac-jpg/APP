/* Film « Lire une fiche de droits » (clé de geste : nouveautes-regles), consigne 723 (06/12/2026) : la partie « Droits et règles » de la page Nouveautés.
   Départ (hors film) : la partie ouverte (les fiches sont lues sur place). Textes validés par Denis (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md).
   Jamais de chiffre qui change, jamais de durée annoncée, jamais le mot « IA », pas de « on », voix Kokoro. Les noms de sites sont dits « service-public point fr » (prononciation) et écrits « service-public.fr » (champ synthese). Phrases mises à jour et validées par Denis le 08/12/2026 (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-08.md). Refait le 10/12/2026 : dates en couleur, légende « Comprendre les cartes » et carte ouverte (deux phrases ajoutées, b2c et b2d). */
const { arriver, amener, dormir } = require('./nouveautes-commun');
module.exports = {
  cleApp: 'nouveautes-regles',
  essentiel: 'Une fiche dit ce qui change, à partir de quand et pour qui, avec ses sources officielles ; ce n’est pas un avis sur votre situation, alors vérifiez toujours.',
  blocs: [
    { id: 'b1', cle: 'D’où viennent les fiches', voix: 'Ces fiches sont lues sur des sites officiels : les textes de loi, les sites de l’administration et des organismes publics, comme service-public point fr, France Travail, le ministère du Travail, Légifrance, la CAF, l’Assurance maladie ou l’Urssaf.', synthese: 'Ces fiches sont lues sur des sites officiels : les textes de loi, les sites de l’administration et des organismes publics, comme service-public.fr, France Travail, le ministère du Travail, Légifrance, la CAF, l’Assurance maladie ou l’Urssaf.', sous_titre: 'Lues sur des sites officiels : service-public.fr, France Travail, Légifrance, la CAF, l’Assurance maladie...' },
    { id: 'b2', cle: 'Vérifiées chaque semaine', voix: 'Une vérification est faite chaque semaine pour repérer ce qui a changé.', sous_titre: 'Une vérification chaque semaine.' },
    { id: 'b2b', cle: 'Les trois boutons', voix: 'Choisissez ce que vous voulez voir : Tout, Nouveau ou À venir. Dans Tout, les nouveautés viennent d’abord, puis ce qui va changer, puis le reste mois par mois.', sous_titre: '« Tout », « Nouveau » ou « À venir ». Dans « Tout » : les nouveautés, ce qui va changer, puis mois par mois.' },
    { id: 'b2c', cle: 'Comprendre les cartes', voix: 'Le bouton Comprendre les cartes explique les couleurs. Bleu foncé : la règle s’applique déjà. Orange : ce sera pour plus tard. Turquoise : la sortie du texte. Et sur le bord des cartes, vert pour le nouveau, orange pour ce qui arrive.', synthese: 'Le bouton Comprendre les cartes explique les couleurs. Bleu foncé : la règle s’applique déjà. Orange : ce sera pour plus tard. Turquoise : la sortie du texte. Et sur le bord des cartes, vert pour le nouveau, orange pour ce qui arrive.', sous_titre: 'Bleu foncé : déjà appliqué. Orange : plus tard. Turquoise : sortie du texte. Bord vert : nouveau ; orange : à venir.' },
    { id: 'b2d', cle: 'Une carte ouverte', voix: 'Ouvrez une carte : les dates sont écrites en entier, avec la nature du texte et sa source.', sous_titre: 'Carte ouverte : les dates en entier, la nature du texte et la source.' },
    { id: 'b3', cle: 'Lire une fiche', voix: 'Chaque fiche dit ce qui change, à partir de quand et pour qui. Le bouton Lire la fiche en entier ouvre le détail.', sous_titre: 'Ce qui change, à partir de quand, pour qui. « Lire la fiche en entier » ouvre le détail.' },
    { id: 'b4', cle: 'Les sources', voix: 'Plus bas, les sources renvoient au texte d’origine. Un bouton ouvre la page officielle.', sous_titre: 'En bas de la fiche : les sources, avec un bouton pour ouvrir la page.' },
    { id: 'b5', cle: 'Retrouver une fiche', voix: 'Les petites étiquettes d’une fiche, la date, le cadre, le type, servent de filtres. Vous pouvez aussi chercher un mot.', sous_titre: 'Les étiquettes servent de filtres. Vous pouvez aussi chercher un mot.' },
    { id: 'b6', cle: 'Pas un avis sur votre situation', voix: 'Une fiche n’est pas un avis sur votre situation : c’est une information générale. Pour votre cas précis, une personne qui vous accompagne peut vous aider à la vérifier.', sous_titre: 'Une information générale, pas un avis sur votre cas. Une personne qui vous accompagne peut vous aider.' },
    { id: 'b7', cle: 'Vérifiez', voix: 'Nous essayons de réunir le plus d’informations possible, mais nous pouvons nous tromper ou en oublier. Ouvrez les sources, et si cela vous donne une vision plus juste, allez voir d’autres sites. Il y en a toujours.', sous_titre: 'Nous pouvons nous tromper ou en oublier. Ouvrez les sources, allez voir ailleurs.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriver(o, 'regles');
    await p.waitForFunction(() => document.querySelector('#nvReglesCorps details'), null, { timeout: 20000 }); await dormir(1.0);
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.survol(p.locator('#nvReglesCorps details.nv-carte').first(), 900); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.survol(p.locator('#nvReglesCorps details.nv-carte').first(), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b2b');
    await amener(o, '.nv-question', 170);
    await o.cliquer(p.locator('[data-nv-onglet="nouveau"]'), 800); await dormir(1.4);
    await o.cliquer(p.locator('[data-nv-onglet="avenir"]'), 800); await dormir(1.4);
    await o.cliquer(p.locator('[data-nv-onglet="tout"]'), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b2c');
    await amener(o, '#nvReglesCorps .cc-legende', 130);
    const legende = p.locator('#nvReglesCorps .cc-legende');
    await o.cliquer(legende.locator('summary'), 800); await dormir(1.6);
    await o.survol(legende.locator('li').first(), 800); await dormir(1.4);
    await o.survol(legende.locator('li').nth(1), 600); await dormir(1.2);
    await o.survol(legende.locator('li').nth(2), 600); await dormir(1.2);
    await o.survol(legende.locator('.cc-bord--nouveau'), 700); await dormir(1.2);
    await o.survol(legende.locator('.cc-bord--avenir'), 600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.cliquer(legende.locator('summary'), 700); await dormir(0.5);
    await o.bloc('b2d');
    // une carte de changement qui a les deux dates : en vigueur et sortie du texte
    const changement = p.locator('#nvReglesCorps details.nv-carte:has(> summary .comprendre-le-cadre-pastille--vig):has(> summary .comprendre-le-cadre-pastille--pub):visible').first();
    await changement.evaluate(e => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -130); }); await dormir(0.5);
    await o.cliquer(changement.locator('> summary'), 700); await dormir(1.2);
    await o.survol(changement.locator('.cc-dates').first(), 800); await dormir(1.0);
    await o.survol(changement.locator('.cc-infos').first(), 800); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.cliquer(changement.locator('> summary'), 600); await dormir(0.4);
    await o.bloc('b3');
    // la première fiche VISIBLE : les premières de la liste peuvent attendre derrière « Voir les autres »
    const fiche = p.locator('#nvReglesCorps details.comprendre-le-cadre-chg--fiche:visible').first();
    await fiche.evaluate(e => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -200); }); await dormir(0.5);
    await o.cliquer(fiche.locator('summary'), 700); await dormir(1.0);
    const lire = fiche.locator('.comprendre-le-cadre-lire-tout').first();
    if (await lire.count()) { await o.cliquer(lire, 700); await dormir(1.2); }
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    const src = fiche.locator('.comprendre-le-cadre-sources, .comprendre-le-cadre-digest-sources').first();
    if (await src.count()) { await src.scrollIntoViewIfNeeded(); await dormir(0.5); await o.survol(src, 900); await dormir(0.8); }
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(1.0);
    await o.survol(p.locator('#nvQ'), 800); await dormir(0.4);
    await o.cliquer(p.locator('#nvQ'), 500);
    await p.keyboard.type('Smic', { delay: 160 }); await dormir(1.4);
    await o.finDeVoix(0.3);
    await o.bloc('b6');
    await o.cliquer(p.locator('#nvReinit'), 700); await dormir(0.5);
    await amener(o, '.comprendre-le-cadre-encart', 300);
    await o.survol(p.locator('.comprendre-le-cadre-encart').first(), 900); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b7');
    await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
