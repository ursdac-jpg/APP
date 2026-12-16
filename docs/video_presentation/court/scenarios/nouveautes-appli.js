/* Film « Les ajouts de l'application » (clé de geste : nouveautes-appli), consigne 723 (06/12/2026) : la partie « Nouveautés de l'application » de la page Nouveautés.
   Départ (hors film) : la partie ouverte, filtres repliés. Textes validés par Denis (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-06.md). Jamais de chiffre qui change, jamais de durée annoncée, jamais le mot « IA », pas de « on », voix Kokoro. Phrases mises à jour et validées par Denis le 08/12/2026 (docs/FILMS_NOUVEAUTES_TEXTES_A_VALIDER_2026-12-08.md). */
const { arriver, amener, ouvrirFiche, dormir } = require('./nouveautes-commun');
module.exports = {
  cleApp: 'nouveautes-appli',
  essentiel: 'Ici, tout ce qui a été ajouté ou amélioré dans l’application, avec un bouton pour l’essayer pendant 7 jours, puis l’endroit où le retrouver.',
  blocs: [
    { id: 'b1', cle: 'Ce que contient cette partie', voix: 'Cette partie montre ce qui a été ajouté ou amélioré dans l’application : une nouvelle partie, une nouvelle fonction, une amélioration importante.', sous_titre: 'Ce qui a été ajouté ou amélioré dans l’application.' },
    { id: 'b1b', cle: 'Les plus récentes en haut', voix: 'Les plus récentes sont réunies en haut, sous Nouveau. Les autres sont rangées mois par mois. Quelques fiches s’affichent d’abord : les boutons Voir les suivantes et Tout voir montrent le reste.', sous_titre: 'En haut, « Nouveau ». Puis mois par mois. « Voir les suivantes » ou « Tout voir ».' },
    { id: 'b2', cle: 'Ouvrir une fiche', voix: 'Chaque nouveauté est une fiche. Vous voyez la date, la carte de l’accueil où se trouve la fonction, et le titre. Le bouton Lire ouvre le texte.', sous_titre: 'Une fiche : date, carte de l’accueil, titre. « Lire » ouvre le texte.' },
    { id: 'b3', cle: 'Essayer tout de suite', voix: 'Pendant 7 jours, un bouton Essayer vous emmène directement à la fonction, ou ouvre le réglage concerné. Ensuite, la fiche vous dit où la retrouver.', sous_titre: 'Pendant 7 jours : « Essayer ». Ensuite, la fiche dit où retrouver la fonction.' },
    { id: 'b4', cle: 'Retrouver ce qui manque', voix: 'Les filtres vous aident à retrouver : ce que vous n’avez pas encore vu, une période, ou la carte où se trouve la fonction.', sous_titre: 'Filtres : pas encore vu, période, carte.' },
    { id: 'b5', cle: 'D’où viennent les idées', voix: 'Une partie de ces ajouts vient d’idées et de remarques de personnes qui utilisent l’application. Elles sont lues, et celles qui aident vraiment sont reprises. Merci à elles.', sous_titre: 'Une partie vient d’idées de personnes qui utilisent l’application. Merci à elles.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriver(o, 'appli');
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.survol(p.locator('.nv-onglets'), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b1b');
    await amener(o, '.nv-zone--nouveau', 170);
    await o.survol(p.locator('.nv-zone--nouveau .nv-zone-titre'), 800); await dormir(1.0);
    await amener(o, '.nv-mois', 300);
    await o.survol(p.locator('.nv-mois').first(), 800); await dormir(1.0);
    await amener(o, '#nvPlusAppli', 420);
    await o.survol(p.locator('#nvPlusAppli'), 800); await dormir(0.8);
    await o.survol(p.locator('#nvToutVoirAppli'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    // une nouveauté récente qui a son bouton « Essayer » : les autres sont dépliées d'abord
    await amener(o, '[data-nv-zsuite] button', 420);
    await o.cliquer(p.locator('[data-nv-zsuite] button').first(), 700); await dormir(0.8);
    const voulue = p.locator('.nv-fiche-appli:has([data-nv-route="comprendre-le-cadre"])');
    const essai = (await voulue.count()) ? voulue.first() : p.locator('.nv-fiche-appli:has([data-nv-route])').first();
    await essai.evaluate(e => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -330); }); await dormir(0.5);
    await o.survol(essai, 800); await dormir(0.4);
    await o.cliquer(essai.locator('summary'), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await o.survol(essai.locator('[data-nv-route]'), 800); await dormir(0.4);
    await o.cliquer(essai.locator('[data-nv-route]'), 800); await dormir(2.4);
    // retour à la page Nouveautés par le porte-voix, puis une fiche plus ancienne : elle dit où retrouver la fonction
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.3);
    await o.cliquer(p.locator('#btnNouveautes'), 800); await dormir(0.8);
    await o.cliquer(p.locator('[data-nv-entree="appli"]'), 700); await dormir(1.0);
    const ancienne = p.locator('.nv-fiche-appli:has(.nv-ou):visible').first();
    await ancienne.evaluate(e => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -260); }); await dormir(0.5);
    await o.cliquer(ancienne.locator('summary'), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.survol(p.locator('.nv-f-recherche'), 800); await dormir(0.8);   // la recherche d'un mot, à côté des filtres
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-nv-g="periode"][data-nv-v="30"]'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-nv-g="carte"]:not([data-nv-v="*"]):not([disabled])').first(), 700); await dormir(1.0);
    await o.cliquer(p.locator('#nvReinit'), 700); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.survol(p.locator('.nv-fiche-appli').first(), 900); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
