/* Film de présentation de l'application : « L'Introduction ». Clé : introduction (consigne 685, 03/12/2026). Un peu moins de 5 minutes.
   Même chaîne et même frise de passages que les films des modules. Le film commence sur l'accueil et parcourt l'application réelle : les six cartes, la recherche, les boutons du haut,
   les deux repères (temps et autonomie, avec leur légende), un exemple complet avec le module « Écrire ma lettre avec l'assistant » (CV fictif de Camille, réponse fictive collée),
   la disquette, puis les autres outils. Rien n'est inventé : tout est joué dans l'application, vue comme le public la voit.
   Repères lus dans data/tempsModules.js : le film en parle (sans minute annoncée). */
const fs = require('fs');
const { dormir, R, preparer, reperesPage, deposerCv, objectifOffre } = require('./boite-commun');
const REPONSE = fs.readFileSync(R + 'reponse_fictive_lettre.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'introduction',
  essentiel: 'Une application pour avancer dans votre recherche d’emploi à votre rythme : vous choisissez ce qui vous est utile, deux repères vous aident à choisir, et vous gardez toujours la main.',
  blocs: [
    { id: 'i1', cle: 'Bienvenue', voix: 'Bienvenue. Cette application s’appelle APP : Accompagnement de Parcours Professionnel. Elle vous aide à avancer dans votre recherche d’emploi, à votre rythme. Cette vidéo vous la fait découvrir. Vous pouvez l’arrêter et la reprendre quand vous voulez.', sous_titre: 'APP : Accompagnement de Parcours Professionnel. À votre rythme.' },
    { id: 'i2', cle: 'Sans jugement', voix: 'Chercher un emploi n’est pas facile. Ici, personne ne vous juge : l’application ne vous note pas et ne dit rien de vous. Vous n’avez aucun compte à créer, rien à installer. Vous choisissez ce qui vous est utile, et rien n’est obligatoire.', sous_titre: 'Personne ne vous juge. Aucun compte, rien à installer, rien d’obligatoire.' },
    { id: 'i3', cle: 'L’accueil', voix: 'Voici l’accueil. Six grandes cartes : Mes documents, Me préparer à candidater, la Boîte à outils, les Outils d’analyse, Se tenir informé, et Vous hésitez encore. Vous choisissez celle par laquelle commencer. Les autres restent là, pour plus tard.', sous_titre: 'L’accueil : six cartes. Vous choisissez par laquelle commencer.' },
    { id: 'i4', cle: 'La recherche', voix: 'En haut de l’accueil, une barre de recherche. Tapez quelques lettres, par exemple « lettre » : la liste apparaît pendant que vous écrivez, avec les parties de l’application, les métiers, et les mots du Lexique.', sous_titre: 'La barre de recherche : l’application, les métiers, les mots du Lexique.' },
    { id: 'i5', cle: 'Les boutons du haut', voix: 'En haut de l’écran, quelques boutons ronds. Mes réglages, pour agrandir le texte et régler le son des films. L’aide, qui vous guide sur la page. La disquette, pour enregistrer votre travail. Les nouveautés. Et à droite, le bouton Introduction, qui vous ramène à cette présentation. Après un moment, ils se rangent derrière les petites flèches, au bord de l’écran : touchez une flèche pour les revoir.', sous_titre: 'Les boutons du haut. S’ils sont rangés, touchez la petite flèche.' },
    { id: 'i6', cle: 'Deux repères', voix: 'Sous le titre de chaque module et de chaque chemin, deux repères vous aident à choisir. Le temps à prévoir : rapide, un peu plus long, ou à votre rythme, sans aucune minute annoncée. Et l’autonomie demandée : pas à pas, des choix à faire, ou vous menez. Ce n’est jamais une note : c’est ce que le chemin vous demande.', sous_titre: 'Deux repères : le temps à prévoir et l’autonomie demandée. Jamais une note.' },
    { id: 'i7', cle: 'La légende des repères', voix: 'Un clic sur un repère descend directement à son explication, en bas de la page : ce que veut dire chaque niveau. Vous pouvez ainsi choisir sans mauvaise surprise.', sous_titre: 'Un clic sur un repère : l’explication de chaque niveau, en bas de la page.' },
    { id: 'i8', cle: 'Votre CV, masqué', voix: 'Prenons un exemple, avec Camille, un personnage inventé. Elle écrit sa lettre de motivation. Elle dépose son CV, puis elle masque ce qui est personnel : son nom, son adresse, son téléphone. Rien de cela n’est envoyé à l’assistant.', sous_titre: 'Un exemple avec Camille : elle dépose son CV et masque ce qui est personnel.' },
    { id: 'i9', cle: 'La demande toute prête', voix: 'Elle dit à qui elle écrit. L’application prépare une demande toute prête, et la copie. Elle choisit l’assistant en ligne qu’elle préfère, puis elle colle la demande dans sa conversation. L’application n’envoie rien : c’est elle qui garde la main.', sous_titre: 'L’application prépare et copie la demande. Camille la colle chez l’assistant.' },
    { id: 'i10', cle: 'Coller la réponse', voix: 'Quand l’assistant a répondu, Camille copie toute sa réponse et revient dans l’application. Elle clique sur « Je suis de retour », puis sur « Coller la réponse ». L’application vérifie que tout est lisible, et la lettre apparaît.', sous_titre: 'Camille revient, colle la réponse. L’application la vérifie.' },
    { id: 'i11', cle: 'Relire, modifier', voix: 'La lettre est mise en page, et elle est à Camille : elle relit, elle modifie ce qu’elle veut, elle choisit le format, puis elle la télécharge. L’assistant propose, elle décide.', sous_titre: 'La lettre est mise en page. Elle relit, modifie, télécharge.' },
    { id: 'i12', cle: 'Vos informations', voix: 'Ce que vous écrivez reste sur votre appareil, tant que la page est ouverte. Quand vous fermez la page, tout disparaît. Pour retrouver votre travail, la disquette l’enregistre dans un fichier, chez vous. Vous choisissez où.', sous_titre: 'Rien n’est gardé. La disquette enregistre votre travail dans un fichier, chez vous.' },
    { id: 'i13', cle: 'Les autres outils', voix: 'L’application propose aussi d’autres outils. Dans la Boîte à outils : vos Repères, un Carnet, le Lexique, la découverte de vos compétences, et deux outils pour dire ce qui compte pour vous et apprendre à bien demander à un assistant. Vous les ouvrez quand vous en avez besoin.', sous_titre: 'La Boîte à outils : Repères, Carnet, Lexique, compétences, et plus.' },
    { id: 'i14', cle: 'Vérifier, hésiter, s’informer', voix: 'Les Outils d’analyse regardent votre candidature avant que vous postuliez. Si vous hésitez sur la direction, vous pouvez comparer vos pistes et explorer des métiers. Et Se tenir informé vous donne des repères sur les règles, les chiffres et les adresses utiles près de chez vous.', sous_titre: 'Analyser, comparer, explorer, s’informer près de chez vous.' },
    { id: 'i15', cle: 'À votre rythme', voix: 'Aucun outil n’est obligatoire. S’il y en a trop pour vous, laissez de côté ceux qui ne vous servent pas. Vous avancez à votre rythme, et vous revenez quand vous voulez. Pour revoir cette présentation, le bouton Introduction est en haut, à droite. S’il est rangé, touchez la petite flèche.', sous_titre: 'Aucun outil n’est obligatoire. Vous avancez à votre rythme.' }
  ],
  async jouer(o) {
    const p = o.p;
    const carte = id => p.locator('[data-carte-accueil="' + id + '"]');
    const accueil = async () => { await p.evaluate(() => naviguerVers('accueil')); await dormir(1.0); await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.3); };
    await preparer(o);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('i1');
    await dormir(2.0);
    await o.survol(p.locator('h1').first(), 1200); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('i2');
    await o.defiler(250, 3000); await dormir(1.0);
    await o.defiler(0, 2500); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('i3');
    for (const id of ['mesdocuments', 'preparer', 'boiteaoutils', 'analyse', 'informe', 'orientation']) {
      await o.survol(carte(id), 900); await dormir(1.2);
    }
    await o.finDeVoix(0.3);
    await o.bloc('i4');
    await o.cliquer(p.locator('#rechercheERIPInput'), 800);
    await p.locator('#rechercheERIPInput').pressSequentially('lettre', { delay: 240 }); await dormir(2.0);
    await o.survol(p.locator('#resultatsRechercheERIP h4').first(), 900); await dormir(1.0);
    await o.defiler(await p.evaluate(() => window.scrollY + 200), 1600); await dormir(1.0);
    await o.finDeVoix(0.3);
    await accueil();
    await o.bloc('i5');
    for (const sel of ['[aria-label="Mes réglages"]', '[aria-label="Aide sur cette page"]', '[aria-label^="Sauvegarder ma session"]', '[aria-label^="Nouveautés"]', '[aria-label^="Introduction"]']) {
      await o.survol(p.locator(sel).first(), 800).catch(() => {}); await dormir(1.3);
    }
    // La flèche de gauche range les quatre boutons, puis les fait revenir (le lanceur les tient sortis, sans glissement : on le remet pour ce geste).
    await p.evaluate(() => document.body.classList.remove('repli-sans-transition'));
    await o.cliquer(p.locator('#flecheBoutonsGauche'), 900); await dormir(2.2);
    await o.cliquer(p.locator('#flecheBoutonsGauche'), 500); await dormir(0.8);
    await o.finDeVoix(0.3);
    // Un module pour montrer les repères : Écrire ma lettre avec l'assistant.
    await o.cliquer(carte('preparer'), 800); await dormir(0.6);
    await o.cliquer(p.locator('#btnCarteAccueilLettre'), 650); await dormir(1.8);
    await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
    await o.bloc('i6');
    await dormir(1.0);
    await reperesPage(o);
    await o.survol(p.locator('.repere-temps-ligne--page .repere-temps').first(), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('i7');
    await o.cliquer(p.locator('.repere-temps-ligne--page .repere-temps').first(), 800); await dormir(3.0);
    await o.survol(p.locator('#legendeReperes .leg-col').first(), 900); await dormir(2.0);
    await o.survol(p.locator('#legendeReperes .leg-col').nth(1), 900); await dormir(1.5);
    await o.finDeVoix(0.3);
    // L'exemple complet : le module de la lettre, joué dans l'application.
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.6);
    await o.bloc('i8');
    await o.cliquer(p.locator('#btnCoLettreCommencer'), 700); await dormir(1.0);
    await p.setInputFiles('#depotPageFichier', R + 'cv_fictif_camille.txt'); await dormir(2.5);
    await o.survol(p.locator('[data-retirer-toutes-detections]').first(), 800).catch(() => {}); await dormir(0.8);
    await o.cliquer(p.locator('[data-retirer-toutes-detections]'), 700).catch(() => {}); await dormir(1.0);
    await o.defiler(await p.evaluate(() => window.scrollY + 250), 2500).catch(() => {}); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('i9');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.cliquer(p.locator('#verifDocBtnEnregistrer'), 600); await dormir(1.2);
    await objectifOffre(o);
    await p.evaluate(() => { const e = document.querySelector('[data-situation-actuelle]'); const d = e && e.closest('details'); if (d) d.open = true; }); await dormir(0.6);
    await o.cliquer(p.locator('[data-situation-actuelle="recherche"]'), 600); await dormir(0.8);
    await o.cliquer(p.locator('#btnCoLettreVersAssistantBarre'), 700); await dormir(2.0);
    await o.cliquer(p.locator('button', { hasText: 'Aller sur ChatGPT' }).first(), 700); await dormir(1.5);
    await o.cliquer(p.locator('#validerAssistantIABtn'), 600); await dormir(2.0);
    await o.cliquer(p.locator('#btnContinuerMaintenantIA'), 600); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('i10');
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await o.cliquer(p.locator('[data-fc="retour"]'), 800); await dormir(1.2);
    await o.cliquer(p.locator('[data-fc="coller"]'), 800); await dormir(2.5);
    await o.finDeVoix(0.3);
    await o.bloc('i11');
    await o.cliquer(p.locator('#btnContinuerCollage'), 700); await dormir(2.5);
    await p.locator('#btnEnregistrerIdentite').scrollIntoViewIfNeeded().catch(() => {});
    await o.cliquer(p.locator('#btnEnregistrerIdentite'), 700).catch(() => {}); await dormir(2.0);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.8);
    await o.survol(p.locator('[data-format-page="A4-essentiel"]'), 800).catch(() => {}); await dormir(1.0);
    await o.defiler(500, 2000); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('i12');
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.cliquer(p.locator('[aria-label^="Sauvegarder ma session"]').first(), 800); await dormir(3.0);
    await o.defiler(await p.evaluate(() => window.scrollY + 150), 1500).catch(() => {}); await dormir(2.0);
    await o.finDeVoix(0.3);
    await p.keyboard.press('Escape').catch(() => {}); await dormir(0.5);
    await accueil();
    await o.bloc('i13');
    await o.cliquer(carte('boiteaoutils'), 900); await dormir(2.0);
    for (const id of ['btnCarteAccueilReperes', 'btnCarteAccueilCarnet', 'btnCarteAccueilLexique', 'btnCarteAccueilMesCompetences', 'btnCarteAccueilCeQuiCompte', 'btnCarteAccueilBienUtiliserIa']) {
      await o.survol(p.locator('#' + id), 700).catch(() => {}); await dormir(1.0);
    }
    await o.finDeVoix(0.3);
    await p.keyboard.press('Escape'); await dormir(0.8);
    await o.bloc('i14');
    for (const [id, tuiles] of [['analyse', ['btnCarteAccueilBilan', 'btnCarteAccueilRegardRecruteur', 'btnCarteAccueilAts', 'btnCarteAccueilCoherence']],
      ['orientation', ['btnCarteAccueilComparerPistes', 'btnCarteAccueilUnCvPlusieursMetiers', 'btnCarteAccueilComprendreMetiers']],
      ['informe', ['btnCarteAccueilActualites', 'btnCarteAccueilChiffres', 'btnCarteAccueilMonTerritoire']]]) {
      await o.cliquer(carte(id), 900); await dormir(1.2);
      for (const t of tuiles) { await o.survol(p.locator('#' + t), 700).catch(() => {}); await dormir(0.9); }
      await p.keyboard.press('Escape'); await dormir(0.9);
    }
    await o.finDeVoix(0.3);
    await accueil();
    await o.bloc('i15');
    await o.survol(p.locator('[aria-label^="Introduction"]').first(), 900).catch(() => {}); await dormir(2.0);
    await o.defiler(250, 2500); await dormir(1.0);
    await o.defiler(0, 2000); await dormir(1.0);
    await o.finDeVoix(1.5);
  }
};
