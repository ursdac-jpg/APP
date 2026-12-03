/* Geste G5 (consigne 701) : faire à la main (Ctrl + A, Ctrl + C, Ctrl + V). 30 s au plus.
   Départ (hors film, `arriverSurCollage` de boite-commun.js) : parcours réel de « Analyser ma candidature » jusqu'à l'écran « Collez la réponse de l'assistant », « Je suis de retour » cliqué,
   la réponse fictive est dans le presse-papiers. Les touches s'affichent à l'écran (o.touches, lib.js) ; la copie chez l'assistant n'est pas filmée, la phrase la dit. */
const { dormir, arriverSurCollage } = require('./boite-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 'm1', voix: 'Si le bouton « Coller la réponse » ne marche pas, vous pouvez coller vous-même, à la main.', sous_titre: 'Si le bouton « Coller la réponse » ne marche pas, collez à la main.' },
    { id: 'm2', voix: 'Chez l’assistant, cliquez dans sa réponse, puis appuyez ensemble sur Ctrl et A : tout est sélectionné. Puis sur Ctrl et C : tout est copié.', sous_titre: 'Chez l’assistant : Ctrl + A pour tout sélectionner, puis Ctrl + C pour copier.' },
    { id: 'm3', voix: 'Revenez ici, cliquez sur « Coller à la main », puis dans le cadre. Appuyez sur Ctrl et V : la réponse apparaît.', sous_titre: 'Ici : « Coller à la main », puis Ctrl + V dans le cadre.' },
    { id: 'm4', voix: 'Cliquez enfin sur « Vérifier ce texte » : l’application lit la réponse, et vous pouvez continuer.', sous_titre: 'Puis « Vérifier ce texte » : l’application lit la réponse.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurCollage(o);
    await p.click('[data-fc="retour"]'); await dormir(1.0);
    await p.evaluate(() => window.scrollTo(0, 380)); await dormir(0.5);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('m1');
    await o.survol(p.locator('[data-fc="main"]'), 900); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('m2');
    await o.touches(['Ctrl', 'A'], 1800);
    await o.touches(['Ctrl', 'C'], 1800);
    await o.finDeVoix(0.3);
    await o.bloc('m3');
    await o.cliquer(p.locator('[data-fc="main"]'), 800); await dormir(0.8);
    await o.cliquer(p.locator('[data-fc="texte"]'), 800);
    await p.keyboard.press('Control+V');
    await o.touches(['Ctrl', 'V'], 1800);
    await o.finDeVoix(0.3);
    await o.bloc('m4');
    await o.cliquer(p.locator('[data-fc="verifier"]'), 900); await dormir(2.2);
    await o.finDeVoix(1.0);
  }
};
