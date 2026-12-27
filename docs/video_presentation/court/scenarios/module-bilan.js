/* Film de présentation du module « Analyser ma candidature ». Clé : bilan.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie) : objectif, ce que le module ne fait pas, étapes, puis le rapport (consigne 174).
   Mise en place hors film : le parcours réel jusqu'au rapport (CV fictif déposé, masqué, offre visée, réponse fictive collée), puis la présentation est ouverte par le vrai bouton « Revoir la présentation ».
   Film : lecture de la présentation, « Revenir au module » (bouton réel), lecture du rapport.
   Repères lus dans data/tempsModules.js : un peu plus long, pas à pas. */
const fs = require('fs');
const { dormir, R, preparer, ouvrirPresentationParBouton, reperesPage } = require('./boite-commun');
const FICHIER = R + 'cv_fictif_camille.txt';
const REPONSE = fs.readFileSync(R + 'reponse_fictive_bilan.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'bilan',
  essentiel: 'L’état des lieux de votre CV : ce qui est solide, ce qui peut faire hésiter un recruteur, ce qui peut s’améliorer. Ni une note, ni un jugement.',
  blocs: [
    { id: 'b1', cle: 'La partie', voix: 'Analyser ma candidature fait l’état des lieux de votre CV : ce qui est solide, ce qui peut faire hésiter un recruteur, ce qui peut s’améliorer.', sous_titre: 'Analyser ma candidature : ce qui est solide, ce qui peut faire hésiter, ce qui peut s’améliorer.' },
    { id: 'b1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : un peu plus long, pas à pas.' },
    { id: 'b2', cle: 'Les étapes', voix: 'Votre CV n’est pas vous : ce n’est ni une note, ni un jugement. Vous déposez votre CV, vous masquez vos coordonnées, vous indiquez l’offre visée si vous en avez une. Un assistant en ligne le lit, et vous collez sa réponse.', sous_titre: 'Ni une note, ni un jugement. Votre CV masqué, l’offre visée, la réponse de l’assistant.' },
    { id: 'b3', cle: 'Le rapport', voix: 'Le rapport commence par une synthèse, puis la première lecture du recruteur : ce qu’il perçoit en quelques secondes.', sous_titre: 'Le rapport : une synthèse, puis la première lecture du recruteur.' },
    { id: 'b4', cle: 'Point par point', voix: 'Chaque dimension est classée : convaincante, ou à ajuster. Pour chaque point, vous pouvez le garder comme Repère, dire que vous en avez pris connaissance, ou que vous n’êtes pas d’accord. Rien n’est effacé.', sous_titre: 'Chaque point : à garder comme Repère, « pris connaissance » ou « pas d’accord ». Rien n’est effacé.' },
    { id: 'b5', cle: 'Les recommandations', voix: 'Les recommandations sont concrètes, de la plus importante à la moindre. Vous corrigez dans l’application, ou vous imprimez une fiche de synthèse.', sous_titre: 'Des recommandations concrètes. Corriger dans l’application, ou imprimer une fiche de synthèse.' },
    { id: 'b6', cle: 'Les autres parties', voix: 'Cette partie regarde l’état du CV. Un regard sur mon CV imagine la lecture d’un recruteur, et Les mots de votre CV compare le vocabulaire.', sous_titre: 'Ici, l’état du CV. Le regard d’un recruteur et les mots du CV sont d’autres parties.' }
  ],
  async jouer(o) {
    const p = o.p;
    await preparer(o);
    await p.evaluate(() => naviguerVers('bilan')); await dormir(0.8);
    await p.click('#btnBilanIntroCommencer'); await dormir(1.2);
    await p.setInputFiles('#depotPageFichier', FICHIER); await dormir(2.5);
    await p.click('[data-retirer-toutes-detections]').catch(() => {}); await dormir(0.6);
    await p.click('#verifDocBtnEnregistrer'); await dormir(1.5);
    await p.locator('[data-preparer-situation="offre"]').click(); await dormir(1.0);
    await p.fill('#ciblageOffre', 'Agent d’entretien H/F. Nettoyage de bureaux, entretien des surfaces, respect des consignes d’hygiène, gestion des stocks de produits.');
    await p.click('#btnSuivantNavigation'); await dormir(2.0);
    await p.locator('button', { hasText: 'Aller sur ChatGPT' }).first().click(); await dormir(1.5);
    await p.click('#validerAssistantIABtn'); await dormir(2.5);
    await p.click('#btnContinuerMaintenantIA'); await dormir(2.5);
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await p.click('[data-fc="retour"]'); await dormir(0.8);
    await p.click('[data-fc="coller"]'); await dormir(2.5);
    await p.click('#btnContinuerCollage'); await dormir(3.0);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    // Hors film : on ouvre la présentation par le bouton réel, le film commence sur elle.
    await ouvrirPresentationParBouton(o, '#btnRevoirPresentationBilan');
    o.commencer();
    await o.bloc('b1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('b1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.defiler(450, 1600); await dormir(0.8);
    await o.defiler(850, 1600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.cliquer(p.locator('#btnBilanIntroRevenir, #btnBilanRevenirModuleHaut').first(), 800); await dormir(1.2);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.bloc('b3');
    await o.cliquer(p.locator('summary', { hasText: 'Première lecture du recruteur' }).first(), 900); await dormir(1.2);
    await o.defiler(300, 1300); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await o.cliquer(p.locator('summary', { hasText: 'Analyse par dimension' }).first(), 900); await dormir(0.8);
    await o.cliquer(p.locator('summary', { hasText: 'Points convaincants' }).first(), 900); await dormir(0.8);
    await o.survol(p.locator('button', { hasText: 'Garder comme Repère' }).first(), 800);
    await o.survol(p.locator('button', { hasText: 'déjà pris connaissance' }).first(), 700);
    await o.survol(p.locator('button', { hasText: 'pas d’accord' }).first(), 700);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await o.cliquer(p.locator('summary', { hasText: 'Recommandations' }).first(), 900); await dormir(0.8);
    await o.defiler(500, 1500); await dormir(0.6);
    const yPage = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'Imprimer ou enregistrer en PDF'); return b.getBoundingClientRect().top + window.scrollY - 560; });
    await o.defiler(yPage, 1300); await dormir(0.3);
    await o.survol(p.locator('button', { hasText: 'Imprimer ou enregistrer en PDF' }), 800); await dormir(0.6);
    await o.survol(p.locator('#btnAgirOrganiserCV'), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('b6');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
