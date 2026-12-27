/* « Candidature express », chemin « Je dépose mes documents » (environ 1 minute 30) : dépôt du CV, de l'offre, question de la lettre, choix de l'assistant, écran avant l'assistant, collage de la réponse, arrivée sur les modèles.
   Clé : cma-depot. Parcours joué dans l'application réelle ; les sites des assistants sont bloqués (le film s'arrête à l'écran « Avant de continuer »). Personnage fictif : Camille Martin. */
const fs = require('fs');
const C = require('./mesdocuments-commun');
const { dormir, R } = C;
const REPONSE = fs.readFileSync(R + 'reponse_fictive_assistant.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'cma-depot',
  essentiel: 'Vous déposez vos documents, l’application prépare la demande, puis vous collez la réponse de l’assistant.',
  etapes: true,
  blocs: [
    { id: 'd1', cle: 'Le chemin', voix: 'Je dépose mes documents. L’application prépare la demande et ouvre l’assistant pour vous. Temps à prévoir : un peu plus long. Autonomie : des choix à faire.', sous_titre: 'Je dépose mes documents. Temps : un peu plus long. Autonomie : des choix à faire.' },
    { id: 'd2', cle: 'Votre CV', voix: 'Première chose : votre CV. Vous déposez un fichier, ou vous collez le texte. L’application repère vos coordonnées, et vous pouvez les masquer avant l’envoi.', sous_titre: 'Votre CV : un fichier, ou son texte. Les coordonnées peuvent être masquées.' },
    { id: 'd3', cle: 'L’offre d’emploi', voix: 'Ensuite, l’offre d’emploi que vous visez : collez simplement son texte. Le CV et l’offre sont indispensables. Sans eux, la suite reste fermée.', sous_titre: 'L’offre d’emploi : collez son texte. Le CV et l’offre sont indispensables.' },
    { id: 'd4', cle: 'La lettre', voix: 'Vous dites si vous voulez aussi une lettre de motivation. Ici, la réponse est non.', sous_titre: 'Voulez-vous aussi une lettre de motivation ? Ici : non.' },
    { id: 'd5', cle: 'Votre assistant', voix: 'Puis vous choisissez votre assistant. L’application copie la consigne, et vous explique ce qui va se passer : coller avec contrôle et V, envoyer, copier la réponse entière avec l’icône de copie, puis revenir ici.', sous_titre: 'Votre assistant : l’application copie la consigne et explique la suite.' },
    { id: 'd6', cle: 'La réponse', voix: 'À votre retour, vous cliquez sur « Je suis de retour », puis sur « Coller la réponse ». L’application lit la réponse et vérifie qu’elle est complète.', sous_titre: '« Je suis de retour », puis « Coller la réponse ».' },
    { id: 'd7', cle: 'Votre CV mis en page', voix: 'Il ne reste qu’à continuer : vous arrivez sur « Vos documents » : votre CV et, si vous l’avez demandée, votre lettre, chacun dans son onglet. Vous choisissez votre modèle, puis vous cliquez sur « Valider le CV ».', sous_titre: '« Vos documents » : votre CV, et votre lettre. Choisissez votre modèle.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.preparer(o);
    await p.evaluate(() => naviguerVers('cv-mon-assistant')); await dormir(1.2);
    await p.mouse.move(640, 620); o.mx = 640; o.my = 620; await dormir(0.4);
    o.commencer();
    await o.bloc('d1');
    await o.cliquer(p.locator('[data-cma-facon="depot"]'), 900); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('d2');
    await p.setInputFiles('#depotPageFichierP1', R + 'cv_fictif_camille.txt'); await dormir(2.2);
    await o.cliquer(p.locator('[data-retirer-toutes-detections]'), 800).catch(() => {}); await dormir(0.6);
    await o.cliquer(p.locator('#verifDocBtnEnregistrer'), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('d3');
    await o.cliquer(p.locator('#cmaTuileOffre'), 800); await dormir(0.8);
    await o.cliquer(p.locator('#cmaOffre'), 600);
    await p.keyboard.type('Agent d’entretien H/F, Limoges. Entreprise de propreté, CDI, temps partiel. Nettoyage de bureaux, gestion des produits d’entretien.', { delay: 25 }); await dormir(0.6);
    await p.locator('#cmaOffre').blur(); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('d4');
    await o.cliquer(p.locator('[data-cma-lettre="non"]'), 800); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('d5');
    await o.cliquer(p.locator('[data-assistant-cma="chatgpt"]'), 900); await dormir(2.5);
    await o.defiler(120, 1200); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.cliquer(p.locator('#validerAssistantIABtn'), 800); await dormir(3.0);
    await p.locator('#btnContinuerMaintenantIA').click({ timeout: 4000 }).catch(() => {}); await dormir(2.5);
    // La réponse fictive de l'assistant remplace la consigne dans le presse-papiers (hors film).
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await o.bloc('d6');
    await o.cliquer(p.locator('[data-fc="retour"]'), 900).catch(() => {}); await dormir(1.0);
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.4);
    await o.finDeVoix(0.3);
    await o.bloc('d7');
    await o.cliquer(p.locator('#btnContinuerCollage'), 900); await dormir(3.0);
    await o.defiler(500, 1500); await dormir(0.8);
    await o.defiler(500, 1500); await dormir(1.0);
    await o.survol(p.locator('button', { hasText: 'Valider le CV' }).last(), 900).catch(() => {}); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
