/* Lot A, vidéo A3 : coller la réponse de l'assistant dans l'application. 30 s au plus.
   Départ (hors film, `arriverSurCollage` de boite-commun.js) : parcours réel de « Analyser ma candidature » jusqu'à la demande envoyée (« Ouvrir maintenant » cliqué, onglet externe bloqué et refermé),
   la réponse fictive est dans le presse-papiers. Écran réel « Collez la réponse de l'assistant ». */
const fs = require('fs');
const { dormir, arriverSurCollage } = require('./boite-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 'a1', voix: 'Quand l’assistant a répondu, copiez toute sa réponse, puis revenez sur l’application.', sous_titre: 'Quand l’assistant a répondu, copiez toute sa réponse, puis revenez ici.' },
    { id: 'a2', voix: 'Cliquez sur « Je suis de retour ».', sous_titre: 'Cliquez sur « Je suis de retour ».' },
    { id: 'a3', voix: 'Puis sur « Coller la réponse ». Si votre navigateur demande l’autorisation de lire ce que vous avez copié, acceptez.', sous_titre: 'Puis « Coller la réponse ». Si le navigateur demande l’autorisation de lire votre copie, acceptez.' },
    { id: 'a4', voix: 'L’application vérifie que tout est lisible : « Réponse bien reçue ». Il ne reste qu’à cliquer sur le bouton bleu, en bas, pour continuer.', sous_titre: 'L’application vérifie que tout est lisible : « Réponse bien reçue ». Puis le bouton bleu, en bas.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurCollage(o);
    await p.evaluate(() => window.scrollTo(0, 380)); await dormir(0.5);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('a1');
    await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.cliquer(p.locator('[data-fc="retour"]'), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('a4');
    await o.survol(p.locator('#btnContinuerCollage'), 900); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
