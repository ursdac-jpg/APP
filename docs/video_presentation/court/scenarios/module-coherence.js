/* Film de présentation du module « Cohérence de mon dossier ». Clé : coherence.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie) : objectif, ce que le module ne fait pas, étapes, puis le rapport (consigne 174).
   Mise en place hors film : le parcours réel jusqu'au rapport (CV et lettre fictifs déposés, masqués, offre visée, réponse fictive collée), puis la présentation est ouverte par le vrai bouton « Revoir la présentation ».
   Film : lecture de la présentation, « Revenir au module » (bouton réel), lecture du rapport.
   Repères lus dans data/tempsModules.js : un peu plus long, pas à pas. */
const fs = require('fs');
const { dormir, R, preparer, ouvrirPresentationParBouton, reperesPage } = require('./boite-commun');
const REPONSE = fs.readFileSync(R + 'reponse_fictive_coherence.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'coherence',
  essentiel: 'Une vérification que votre CV, votre lettre et votre préparation d’entretien racontent la même histoire : on repère des écarts, jamais des fautes.',
  blocs: [
    { id: 'c1', cle: 'La partie', voix: 'Cohérence de mon dossier vérifie que votre CV, votre lettre et votre préparation d’entretien racontent la même histoire.', sous_titre: 'Cohérence de mon dossier : le CV, la lettre et l’entretien racontent la même histoire.' },
    { id: 'c1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : un peu plus long, pas à pas.' },
    { id: 'c2', cle: 'Les étapes', voix: 'On ne cherche pas une faute : on repère des écarts, et vous gardez la main. Vous déposez votre CV et votre lettre, votre préparation d’entretien si vous en avez une. Un assistant en ligne les compare, et vous collez sa réponse.', sous_titre: 'On repère des écarts, pas des fautes. Vos documents, un assistant les compare.' },
    { id: 'c3', cle: 'Le rapport', voix: 'Le rapport s’ouvre sur une synthèse, puis sur ce qui concorde et ce qui peut s’enrichir, entre vos documents.', sous_titre: 'Le rapport : une synthèse, ce qui concorde, ce qui peut s’enrichir.' },
    { id: 'c4', cle: 'Les recommandations', voix: 'Les recommandations s’appliquent directement : à la lettre, ou au CV. Chaque point peut aussi se garder comme Repère.', sous_titre: 'Des recommandations à appliquer à la lettre ou au CV. À garder comme Repère.' },
    { id: 'c5', cle: 'Vos documents', voix: 'Chaque document se retrouve sur une page, modifiable. Vous pouvez relancer l’analyse, ou aller plus loin avec votre entretien.', sous_titre: 'Chaque document modifiable. Relancer l’analyse, ou aller plus loin avec l’entretien.' },
    { id: 'c6', cle: 'Les autres parties', voix: 'Cette partie compare les documents entre eux. Analyser ma candidature regarde le CV seul, et Un regard sur mon CV imagine la lecture d’un recruteur.', sous_titre: 'Ici, les documents entre eux. Le CV seul et le regard d’un recruteur sont d’autres parties.' }
  ],
  async jouer(o) {
    const p = o.p;
    await preparer(o);
    await p.evaluate(() => naviguerVers('coherence-transversale')); await dormir(0.8);
    await p.click('#ctBoutonJeCommence'); await dormir(1.2);
    await p.setInputFiles('#depotPageFichier-cv', R + 'cv_fictif_camille.txt'); await dormir(2.5);
    await p.click('[data-retirer-toutes-detections]').catch(() => {}); await dormir(0.6);
    await p.click('#verifDocBtnEnregistrer'); await dormir(1.5);
    await p.setInputFiles('#depotPageFichier-lettre', R + 'lettre_fictive_camille.txt'); await dormir(2.5);
    await p.click('[data-retirer-toutes-detections]').catch(() => {}); await dormir(0.6);
    await p.click('#verifDocBtnEnregistrer').catch(() => {}); await dormir(1.5);
    await p.click('#btnCtCollecteSansEntretien'); await dormir(0.8);
    await p.locator('[data-ct-situation="offre"]').click(); await dormir(1.0);
    await p.click('#btnSuivantNavigation'); await dormir(2.5);
    await p.locator('button', { hasText: 'Aller sur ChatGPT' }).first().click(); await dormir(1.5);
    await p.click('#validerAssistantIABtn'); await dormir(2.5);
    await p.click('#btnContinuerMaintenantIA'); await dormir(2.5);
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await p.click('[data-fc="retour"]'); await dormir(0.8);
    await p.click('[data-fc="coller"]'); await dormir(2.5);
    await p.click('#btnContinuerCollage'); await dormir(3.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    // Hors film : on ouvre la présentation par le bouton réel, le film commence sur elle.
    await ouvrirPresentationParBouton(o, '#btnCoherenceRevoirPresentation');
    o.commencer();
    await o.bloc('c1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.defiler(450, 1600); await dormir(0.8);
    await o.defiler(850, 1600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.cliquer(p.locator('#ctBoutonRevenirModule, button:has-text("Revenir au module")').first(), 800); await dormir(1.2);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.bloc('c3');
    await o.cliquer(p.locator('summary', { hasText: 'Synthèse' }).first(), 900); await dormir(1.2);
    await o.defiler(300, 1300); await dormir(0.6);
    await o.cliquer(p.locator('summary', { hasText: 'Points forts' }).first(), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await o.cliquer(p.locator('summary', { hasText: 'Recommandations pour la Lettre' }).first(), 900); await dormir(0.8);
    await o.survol(p.locator('button', { hasText: 'Appliquer à ma lettre' }).first(), 800);
    await o.survol(p.locator('button', { hasText: 'Garder comme Repère' }).first(), 700);
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    await o.defiler(700, 1500); await dormir(0.6);
    await o.survol(p.locator('#ctBoutonRelancerAnalyse'), 800); await dormir(0.5);
    await o.survol(p.locator('#ctBoutonEntretienAvance'), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c6');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
