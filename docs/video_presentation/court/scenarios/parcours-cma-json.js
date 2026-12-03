/* « Candidature express », chemin « Je fais la demande moi-même » (environ 1 minute) : copier la consigne, la donner à son assistant, coller sa réponse, arriver sur les modèles.
   Clé : cma-json. Parcours joué dans l'application réelle ; les gestes sur le site de l'assistant sont montrés dans les petits films de gestes. Personnage fictif : Camille Martin. */
const fs = require('fs');
const C = require('./mesdocuments-commun');
const { dormir, R } = C;
const REPONSE = fs.readFileSync(R + 'reponse_fictive_assistant.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'cma-json',
  essentiel: 'Vous copiez la consigne, vous la donnez à votre assistant, puis vous collez sa réponse ici.',
  etapes: true,
  blocs: [
    { id: 'j1', cle: 'Le chemin', voix: 'Je fais la demande moi-même. Vous gardez la main : l’application vous donne seulement la consigne à copier. Temps à prévoir : rapide. Autonomie : vous menez.', sous_titre: 'Je fais la demande moi-même. Temps : rapide. Autonomie : vous menez.' },
    { id: 'j2', cle: 'Copier la consigne', voix: 'Cliquez sur « Copier la consigne ». Une coche confirme que la consigne est copiée.', sous_titre: 'Cliquez sur « Copier la consigne ».' },
    { id: 'j3', cle: 'Chez l’assistant', voix: 'Ouvrez votre assistant, collez la consigne avec contrôle et V, ajoutez votre CV et l’offre, puis envoyez. Quand la réponse est terminée, copiez-la en entier, avec l’icône de copie.', sous_titre: 'Chez votre assistant : collez avec Ctrl + V, envoyez, puis copiez toute la réponse.' },
    { id: 'j4', cle: 'Coller la réponse', voix: 'Revenez ici et cliquez sur « Coller la réponse ». Si le bouton ne marche pas, vous pouvez coller à la main.', sous_titre: 'Revenez ici : « Coller la réponse », ou collez à la main.' },
    { id: 'j5', cle: 'Vérification', voix: 'L’application vérifie que la réponse est complète. Il ne reste qu’à cliquer sur « Voir les modèles de CV ».', sous_titre: '« Voir les modèles de CV ».' },
    { id: 'j6', cle: 'Vos coordonnées', voix: 'Votre assistant n’a jamais reçu vos coordonnées : l’application vous les demande ici. Remplissez les cadres orange, puis enregistrez.', sous_titre: 'Vos coordonnées restent chez vous : remplissez les cadres orange.' },
    { id: 'j7', cle: 'Votre CV mis en page', voix: 'Votre CV est prêt. Vous arrivez sur la mise en page : vous pouvez le corriger à la main, choisir votre modèle, puis cliquer sur « Valider le CV ».', sous_titre: 'Votre CV est prêt : corriger, choisir votre modèle, « Valider le CV ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.preparer(o);
    await p.evaluate(() => naviguerVers('cv-mon-assistant')); await dormir(1.2);
    await p.mouse.move(640, 620); o.mx = 640; o.my = 620; await dormir(0.4);
    o.commencer();
    await o.bloc('j1');
    await o.cliquer(p.locator('[data-cma-facon="json"]'), 900); await dormir(2.2);
    await o.finDeVoix(0.3);
    await o.bloc('j2');
    await o.defiler(320, 1200); await dormir(0.8);
    await o.cliquer(p.locator('#btnCmaConsigne'), 900); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('j3');
    await dormir(3.0);
    await o.survol(p.locator('#btnCmaConsigne'), 800); await dormir(1.0);
    await o.finDeVoix(0.3);
    // La réponse fictive de l'assistant remplace la consigne dans le presse-papiers (hors film).
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await o.bloc('j4');
    await o.defiler(300, 1200); await dormir(0.8);
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.4);
    await o.finDeVoix(0.3);
    await o.bloc('j5');
    await o.cliquer(p.locator('#btnContinuerCollage'), 900); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('j6');
    await p.locator('#identitePrenom').scrollIntoViewIfNeeded().catch(() => {}); await dormir(0.6);
    for (const [id, val] of [['identitePrenom', 'Camille'], ['identiteNom', 'Martin'], ['identiteTelephone', '0612345678'], ['identiteEmail', 'camille.martin@exemple.fr'], ['identiteCodePostal', '87000'], ['identiteVille', 'Limoges']]) {
      await o.cliquer(p.locator('#' + id), 500).catch(() => {});
      await p.keyboard.type(val, { delay: 40 }); await dormir(0.3);
    }
    await o.finDeVoix(0.3);
    await p.locator('#btnEnregistrerIdentite').evaluate(e => e.scrollIntoView({ block: 'center' })).catch(() => {}); await dormir(0.6);
    await o.cliquer(p.locator('#btnEnregistrerIdentite'), 800).catch(() => {}); await dormir(1.5);
    await o.finDeVoix(0.3);
    await o.bloc('j7');
    await o.defiler(500, 1500); await dormir(0.8);
    await o.survol(p.locator('button', { hasText: 'Corriger à la main' }).first(), 900).catch(() => {}); await dormir(0.8);
    await o.defiler(500, 1500); await dormir(1.0);
    await o.survol(p.locator('button', { hasText: 'Valider le CV' }).last(), 900).catch(() => {}); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
