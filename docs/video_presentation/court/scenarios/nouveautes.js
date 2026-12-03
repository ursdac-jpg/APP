/* Geste : le bouton Nouveautés (le porte-voix, en haut à gauche) et le système de filtres de la page. Clé de geste : nouveautes.
   Consigne de Denis (03/12/2026) : un petit film pour le quatrième bouton du haut, qui parle aussi du système de filtres.
   Le film ne cite aucun chiffre (le compteur et la liste changent à chaque nouveauté). Jamais de durée annoncée, jamais de mot « IA ». */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  blocs: [
    { id: 'b1', voix: 'Le porte-voix, en haut à gauche, ouvre les nouveautés. La pastille dit combien d’éléments sont récents.', sous_titre: 'Le porte-voix ouvre les nouveautés. La pastille compte les éléments récents.' },
    { id: 'b2', voix: 'La page a quatre parties : l’application, les droits et les règles, les chiffres, et les problèmes corrigés.', sous_titre: 'Quatre parties : l’application, les droits et règles, les chiffres, les problèmes corrigés.' },
    { id: 'b3', voix: 'Dans chaque liste, des filtres vous aident à trouver : ce que vous n’avez pas encore vu, une période, ou la carte où se trouve le module.', sous_titre: 'Les filtres : ce que vous n’avez pas encore vu, une période, la carte du module.' },
    { id: 'b4', voix: 'Pour les droits et les règles, vous filtrez aussi par type, par date et par cadre, ou vous cherchez un mot.', sous_titre: 'Droits et règles : filtrer par type, date, cadre, ou chercher un mot.' },
    { id: 'b5', voix: 'Tout réinitialiser remet les filtres à zéro. Vos choix ne sont pas gardés d’une visite à l’autre.', sous_titre: '« Tout réinitialiser » remet les filtres à zéro. Rien n’est gardé d’une visite à l’autre.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(2.0);
    await p.mouse.move(640, 380); o.mx = 640; o.my = 380; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.survol(p.locator('#btnNouveautes'), 900); await dormir(0.6);
    await o.cliquer(p.locator('#btnNouveautes'), 700); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.survol(p.locator('#nvEntree-appli'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-regles'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-chiffres'), 600); await dormir(0.3);
    await o.survol(p.locator('#nvEntree-corriges'), 600); await dormir(0.3);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await o.cliquer(p.locator('#nvEntree-appli'), 700); await dormir(1.5);
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-nv-g="montrer"][data-nv-v="nonvus"]'), 700); await dormir(0.7);
    await o.cliquer(p.locator('[data-nv-g="periode"][data-nv-v="30"]'), 700); await dormir(0.7);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await o.cliquer(p.locator('#nvEntree-regles'), 700); await dormir(2.2);
    await o.cliquer(p.locator('#nvPlier'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-nv-g="genre"][data-nv-v="maj"]'), 700); await dormir(0.8);
    await o.survol(p.locator('#nvQ'), 800); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    await o.cliquer(p.locator('#nvReinit'), 800); await dormir(1.4);
    await o.finDeVoix(1.0);
  }
};
