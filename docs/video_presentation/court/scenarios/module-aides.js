/* Film de présentation de la partie « Les aides ». Clé : aides. Liste des passages validée par Denis le 16/12/2026 (docs/FILM_LES_AIDES_PASSAGES_A_VALIDER_2026-12-16.md, consigne 955),
   puis textes REPRIS le 16/12/2026 après sa première écoute (consignes 957 à 961) : des aides qui existent sous certains critères, rien de promis ; classées par thèmes ; le département seulement ;
   la barre de recherche sans dire quoi écrire, puis le filtre ; « choisir » et jamais « toucher » ; plus de « phrase à dire » ; rien sur ce qu'on ne montre pas.
   Deuxième écoute (consignes 970 et 971) : film court, phrases peu tranchées, sans redire ce qui est écrit à l’écran ; la voix ne dit jamais « fiche » (le mot reste à l’écran).
   Le film commence sur la page de présentation (repères de temps et d'autonomie, data/tempsModules.js), puis joue la page réelle en Haute-Vienne.
   Règles de voix : aucun chiffre qui change (nombre d'aides, petit chiffre des réponses), aucun montant d'aide, aucune durée annoncée, jamais le mot « IA » (« un assistant en ligne »), pas de « on », voix Kokoro.
   Le film s'arrête avant le site de l'assistant en ligne : le bouton « Préparer mon message » est seulement survolé, jamais cliqué. Personnage fictif : Camille Martin. */
const { dormir, preparer, versTexte, reperesPage } = require('./boite-commun');
module.exports = {
  cleApp: 'aides',
  essentiel: 'Des aides qui existent, chacune avec ses conditions, classées par thèmes, à trouver avec la recherche ou le filtre, avec des adresses et des structures pour se renseigner.',
  blocs: [
    { id: 'a1', cle: 'Des aides qui existent', voix: 'Les aides rassemble des aides qui existent, chacune avec ses conditions.', sous_titre: 'Des aides qui existent, chacune avec ses conditions.' },
    { id: 'a1b', cle: 'Deux repères', voix: 'C’est rapide, avec quelques choix à faire.', sous_titre: 'Rapide, avec quelques choix à faire.' },
    { id: 'a2', cle: 'Mon département', voix: 'Vous commencez par votre département.', sous_titre: 'Vous commencez par votre département.' },
    { id: 'a3', cle: 'La barre de recherche', voix: 'La barre de recherche donne accès à toutes les aides.', sous_titre: 'La recherche donne accès à toutes les aides.' },
    { id: 'a4', cle: 'Les thèmes', voix: 'Elles sont aussi classées par thèmes.', sous_titre: 'Des aides classées par thèmes.' },
    { id: 'a5', cle: 'Le filtre', voix: 'Un filtre aide à les repérer : votre situation, puis votre besoin.', sous_titre: 'Le filtre : votre situation, puis votre besoin.' },
    { id: 'a6', cle: 'Pour affiner', voix: 'Quelques questions permettent d’affiner. Le nombre d’aides change selon vos choix.', sous_titre: 'Le nombre d’aides change selon vos choix.' },
    { id: 'a7', cle: 'Le détail d’une aide', voix: 'Une aide ouverte répond d’abord aux questions courantes et explique comment cela fonctionne.', sous_titre: 'D’abord les questions courantes et le fonctionnement.' },
    { id: 'a8', cle: 'Les informations utiles', voix: 'Plus bas, les informations utiles, comme des adresses et des numéros de téléphone, avec les structures que nous avons répertoriées. Il en existe sans doute d’autres.', sous_titre: 'Plus bas : les informations utiles et les structures répertoriées.' },
    { id: 'a10', cle: 'Décrire ma situation', voix: 'Vous ne trouvez pas votre cas ? Décrire ma situation prépare un message pour un assistant en ligne, en dehors de l’application.', sous_titre: 'Un message préparé pour un assistant en ligne.' },
    { id: 'a11', cle: 'Estimer mes droits', voix: 'Et pour estimer vos droits, un bouton mène au site officiel.', sous_titre: 'Pour estimer vos droits : le site officiel.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Hors film : de l'accueil à la page de présentation de la partie.
    await preparer(o);
    // Film seulement : sans transition, une carte survolée est tout de suite nette (l'enregistrement la montrait pâle, à mi-fondu).
    await p.addStyleTag({ content: '.la-resultat, .la-resultat * { transition: none !important; }' });
    await p.evaluate(() => naviguerVers('les-aides-intro')); await dormir(1.8);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
    o.commencer();
    await o.bloc('a1');
    await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('a1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.cliquer(p.locator('#btnLesAidesCommencer'), 700); await dormir(1.6);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.survol(p.locator('[data-aides-departement="24"]'), 800); await dormir(0.3);
    await o.cliquer(p.locator('[data-aides-departement="87"]'), 700); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    await o.cliquer(p.locator('#lesAidesRecherche'), 600);
    await p.keyboard.type('loyer', { delay: 140 }); await dormir(1.4);
    await o.cliquer(p.locator('[data-aides-effacer]'), 700); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a4');
    // Les thèmes ne sont pas énumérés : quelques survols suffisent à les montrer.
    for (const code of ['argent', 'logement', 'sante']) {
      await o.survol(p.locator('[data-aides-situation="' + code + '"]'), 520); await dormir(0.5);
    }
    await o.finDeVoix(0.3);
    await o.bloc('a5');
    await o.cliquer(p.locator('[data-aides-situation="argent"]'), 700); await dormir(0.9);
    await o.cliquer(p.locator('[data-aides-situation="emploi"]'), 700); await dormir(0.9);
    await o.cliquer(p.locator('[data-aides-besoin]', { hasText: 'Compléter' }).first(), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('a6');
    await versTexte(o, 'Pour affiner', 150);
    await o.cliquer(p.locator('[data-aides-rep]').first(), 700); await dormir(1.2);
    await o.survol(p.locator('.la-n').first(), 800); await dormir(0.5);
    await o.cliquer(p.locator('[data-aides-raz]'), 700); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a7');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.3);
    await versTexte(o, 'Mon besoin précis', 90);
    await o.cliquer(p.locator('[data-aides-besoin]', { hasText: 'Manger' }).first(), 700); await dormir(1.2);
    await versTexte(o, 'Aide alimentaire et aides d’urgence', 140);
    await o.cliquer(p.locator('[data-aides-fiche="budget/budget-aide-alimentaire-et-aides-urgence"]'), 700); await dormir(1.6);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.defiler(380, 1300); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a8');
    await versTexte(o, 'Où faire la demande', 120);
    await o.survol(p.locator('.cc-aide-bloc', { hasText: 'Où faire la demande' }).locator('a, button').first(), 900); await dormir(0.8);
    await o.defiler((await p.evaluate(() => window.scrollY)) + 300, 1200); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('a10');
    await o.cliquer(p.locator('button', { hasText: 'Retour aux aides' }).first(), 700); await dormir(1.8);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.cliquer(p.locator('[data-aides-effacer]'), 600); await dormir(0.8);
    await o.cliquer(p.locator('button', { hasText: 'Décrire ma situation' }), 700); await dormir(1.2);
    await o.cliquer(p.locator('textarea').first(), 500);
    await p.keyboard.type('Je viens de perdre mon emploi et je voudrais savoir si je peux cumuler le chômage avec une aide pour mon loyer.', { delay: 28 }); await dormir(0.9);
    await o.survol(p.locator('button', { hasText: 'Préparer mon message' }), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a11');
    await o.cliquer(p.locator('button', { hasText: 'Revenir aux aides' }), 700); await dormir(1.4);
    await versTexte(o, 'Cette page ne calcule pas', 150);
    await o.survol(p.locator('a', { hasText: 'Estimer mes droits' }), 900); await dormir(0.7);
    const struct = p.locator('[data-aides-structures]');
    if (await struct.count()) { await o.survol(struct.first(), 900); await dormir(0.6); }
    await o.finDeVoix(1.0);
  }
};
