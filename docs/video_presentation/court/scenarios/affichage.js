/* Lot A, vidéo A4 : panneau « Mes réglages » = « Le son des films » + « Mon affichage » (consigne 718, 06/12/2026 : renommé, passage sur le son) (refait le 04/12/2026, complété le 05/12/2026 : tous les réglages visibles, chacun avec son illustration,
   mention « Choisi » sur le réglage retenu, espace entre les lignes, « Annuler » après « Tout remettre comme au départ »). 30 s au plus.
   Film tourné sur ordinateur : l'exemple « voici votre écran » n'existe que sur téléphone, il n'est donc jamais cité ici. */
const { dormir } = require('../lib');
const URL = 'http://Pc-Denis:8123/index.html';
module.exports = {
  blocs: [
    { id: 'p1', voix: 'La roue, en haut à gauche, ouvre « Mes réglages ».', sous_titre: 'La roue, en haut à gauche, ouvre « Mes réglages ».' },
    { id: 'p2', voix: 'En haut, le son de tous les films. Dessous, « Mon affichage » : chaque réglage est visible, avec son illustration.', sous_titre: 'En haut, le son de tous les films. Dessous, « Mon affichage » : chaque réglage est visible, avec son illustration.' },
    { id: 'p3', voix: 'Fond sombre, texte plus grand : le réglage choisi porte la mention « Choisi ».', sous_titre: 'Fond sombre, texte plus grand : le réglage choisi porte la mention « Choisi ».' },
    { id: 'p4', voix: 'Plus bas : l’espace entre les lignes, la couleur et la police.', sous_titre: 'Plus bas : l’espace entre les lignes, la couleur et la police.' },
    { id: 'p5', voix: 'Vos choix sont gardés sur cet appareil.', sous_titre: 'Vos choix sont gardés sur cet appareil.' },
    { id: 'p6', voix: '« Tout remettre comme au départ », puis « Annuler » si vous changez d’avis.', sous_titre: '« Tout remettre comme au départ », puis « Annuler » si vous changez d’avis.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
    await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
    await p.mouse.move(640, 380); o.mx = 640; o.my = 380; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('p1');
    await o.cliquer(p.locator('#btnPreferencesAffichage'), 900); await dormir(0.8);
    await o.finDeVoix(0.3);
    const pan = p.locator('#panneauPreferencesAffichage');
    await o.bloc('p2');
    await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('p3');
    await o.cliquer(pan.locator('[data-pref-theme="sombre"]'), 600); await dormir(0.4);
    await o.cliquer(pan.locator('[data-pref-taille="grand"]'), 600); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('p4');
    await o.cliquer(pan.locator('[data-pref-interligne="aere"]'), 600); await dormir(0.2);
    await o.cliquer(pan.locator('[data-pref-accent="orange"]'), 600); await dormir(0.2);
    await o.cliquer(pan.locator('[data-pref-police="arial"]'), 600); await dormir(0.2);
    await o.finDeVoix(0.3);
    await o.bloc('p5');
    await dormir(0.3);
    await o.finDeVoix(0.3);
    await o.bloc('p6');
    await o.cliquer(pan.locator('#affRaz'), 600); await dormir(1.0);
    await o.cliquer(pan.locator('#affRazAnnuler'), 600); await dormir(0.6);
    await o.finDeVoix(0.6);
  }
};
