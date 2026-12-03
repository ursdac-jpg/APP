/* Départ commun des vidéos de « Bien utiliser l'IA » : l'écran d'entrée du module (partir) ou la page propre d'un chemin (arriverSurChemin), rejoints hors film, mémoire vidée.
   La première page d'un chemin est celle qui porte son film (consigne 691) : repères de temps et d'autonomie lus dans data/tempsModules.js.
   Module ouvert au public depuis le 25/11/2026 (le film se tourne sur localhost, voir docs/video_presentation/LISEZMOI.md, « Vue publique »). */
const { dormir } = require('../lib');
const { reperesPage } = require('./mesdocuments-commun');
const URL = 'http://localhost:8123/index.html';
async function partir(o) {
  const p = o.p;
  await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  await p.evaluate(() => naviguerVers('bien-utiliser-ia')); await dormir(1.5);
  // Le pointeur attend dans la marge de gauche : au milieu de l'écran il survolait un élément sans rapport avec le film.
  await p.mouse.move(80, 420); o.mx = 80; o.my = 420; await dormir(0.4);
}
// Hors film : de l'écran d'entrée à la première page d'un chemin (v : comprendre, fonctionne, modeles, ecrire), en haut de page, prête à filmer.
async function arriverSurChemin(o, v) {
  const p = o.p;
  await partir(o);
  await o.cliquer(p.locator('[data-buia-act="chemin"][data-v="' + v + '"]'), 600); await dormir(1.8);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
}
module.exports = { partir, arriverSurChemin, reperesPage, dormir };
