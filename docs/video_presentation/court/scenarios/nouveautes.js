/* Film « La page Nouveautés : mode d'emploi » (clé de geste : nouveautes), RÉÉCRIT le 06/12/2026 (consigne 723) : il présente la page, dit que chaque partie a son film, explique « Nouveau » et « vu »,
   que rien ne disparaît, que c'est vérifié mais pas parfait, et invite à signaler. Textes validés par Denis (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md).
   Règles de voix : jamais de chiffre qui change (le compteur et la liste évoluent), jamais de durée annoncée, jamais le mot « IA », pas de « on », voix Kokoro. Phrases mises à jour et validées par Denis le 08/12/2026 (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-08.md). */
const { arriver, amener, dormir } = require('./nouveautes-commun');
module.exports = {
  cleApp: 'nouveautes',
  essentiel: 'Quatre parties, chacune avec son film ; rien ne disparaît d’ici, et vous pouvez signaler tout ce qui ne va pas.',
  blocs: [
    { id: 'b1', cle: 'Où ouvrir les nouveautés', voix: 'Le porte-voix, en haut à gauche, ouvre les nouveautés. Sa pastille indique combien de nouveautés vous n’avez pas encore regardées, toutes les parties réunies.', sous_titre: 'Le porte-voix ouvre les nouveautés. Sa pastille compte celles que vous n’avez pas encore regardées.' },
    { id: 'b2', cle: 'Les quatre parties', voix: 'La page a quatre parties : les nouveautés de l’application, les droits et les règles, les chiffres, et les problèmes corrigés. Chacune a son propre film, juste sous la ligne Nouveautés.', sous_titre: 'Quatre parties, chacune avec son film, sous la ligne Nouveautés.' },
    { id: 'b2b', cle: 'Les boutons du choix', voix: 'Dans une liste, la page demande : que voulez-vous voir ? Tout montre la liste entière. Nouveau réunit ce qui est arrivé depuis moins de 7 jours. Pour les droits et les chiffres, À venir montre ce qui est déjà annoncé. Pour les droits, En discussion montre ce qui n’est pas décidé, et Abandonné ce qui s’est arrêté.', sous_titre: 'Tout, Nouveau, À venir. Pour les droits aussi : En discussion et Abandonné.' },
    { id: 'b3', cle: 'Le nombre du porte-voix', voix: 'Quand vous ouvrez une partie, le nombre du porte-voix baisse. Le bouton Tout remettre à neuf vous redonne ces nombres, comme à votre première visite.', sous_titre: 'Ouvrir une partie fait baisser le nombre. « Tout remettre à neuf » le redonne.' },
    { id: 'b4', cle: 'Rien ne disparaît', voix: 'Rien ne disparaît d’ici : une fiche créée ou mise à jour reste toujours dans la page. C’est une trace. Les filtres servent à retrouver ce que vous cherchez.', sous_titre: 'Rien ne disparaît : c’est une trace. Les filtres aident à retrouver.' },
    { id: 'b5', cle: 'Vérifié, mais pas parfait', voix: 'Ces informations sont vérifiées, mises à jour et testées régulièrement. Mais l’application n’est pas parfaite : une erreur ou une incohérence peut rester.', sous_titre: 'Vérifié et testé régulièrement, mais pas parfait : une erreur peut rester.' },
    { id: 'b6', cle: 'Signaler', voix: 'Si vous voyez une erreur, une incohérence, une information qui manque, ou si vous avez une idée, utilisez le bouton Signaler une erreur. Vous n’avez pas besoin de donner votre nom.', sous_titre: 'Une erreur, une incohérence, un oubli, une idée : « Signaler une erreur ». Votre nom n’est pas demandé.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriver(o);   // l'accueil, sans ouvrir la page : le film commence par le porte-voix
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.survol(p.locator('#btnNouveautes'), 900); await dormir(0.6);
    await o.cliquer(p.locator('#btnNouveautes'), 700); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.survol(p.locator('#nvEntree-appli'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-regles'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-chiffres'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-corriges'), 600); await dormir(0.3);
    await o.survol(p.locator('.nv-geste-video .vm-bouton'), 800); await dormir(0.3);
    await o.finDeVoix(0.3);
    await o.bloc('b2b');
    await o.cliquer(p.locator('#nvEntree-regles'), 700);
    await p.waitForFunction(() => document.querySelector('[data-nv-onglet="avenir"]'), null, { timeout: 20000 });
    await p.waitForFunction(() => _nvRegles.complet, null, { timeout: 30000 }); await dormir(1.0);
    await amener(o, '.nv-question', 170);
    await o.survol(p.locator('[data-nv-onglet="tout"]'), 800); await dormir(0.5);
    await o.cliquer(p.locator('[data-nv-onglet="nouveau"]'), 800); await dormir(1.6);
    await o.cliquer(p.locator('[data-nv-onglet="avenir"]'), 800); await dormir(1.6);
    await o.cliquer(p.locator('[data-nv-onglet="discussion"]'), 800); await dormir(2.2);
    await o.cliquer(p.locator('[data-nv-onglet="abandon"]'), 800); await dormir(2.0);
    await o.cliquer(p.locator('[data-nv-onglet="tout"]'), 700); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.survol(p.locator('#btnNouveautes'), 800); await dormir(0.6);
    await o.cliquer(p.locator('#btnNouveautes'), 600); await dormir(1.2);
    await amener(o, '#nvRemettreNeuf', 330);
    await o.survol(p.locator('#nvRemettreNeuf'), 900); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.cliquer(p.locator('#nvEntree-appli'), 700); await dormir(1.5);
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(1.3);
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.3);
    await o.survol(p.locator('.nv-filtres').first(), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('b6');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.3);
    await o.survol(p.locator('.comprendre-le-cadre-signaler-btn').first(), 900); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
