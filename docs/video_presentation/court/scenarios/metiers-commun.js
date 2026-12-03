/* Gestes communs des six vidéos du module « Explorer les métiers » (module, quatre chemins, Ma synthèse), consigne 484.
   Une seule source : le départ (page, assistants externes bloqués), l'entrée dans le module et dans un chemin, joués à l'écran dans l'application réelle. */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';

async function preparer(o) {
  const p = o.p;
  await o.ctx.route(/chatgpt|openai|perplexity/, r => r.abort());
  o.ctx.on('page', pg => { pg.close().catch(() => {}); });
  await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  // Le pointeur attend dans la marge de gauche : au milieu de l'écran il survolait une carte sans rapport avec le film.
  await p.mouse.move(80, 420); o.mx = 80; o.my = 420; await dormir(0.4);
}

// Depuis l'accueil de l'application : la carte « Vous hésitez encore ? », puis « Explorer les métiers » (page de présentation du module).
async function versModule(o) {
  const p = o.p;
  await o.cliquer(p.locator('[data-carte-accueil="orientation"]'), 800); await dormir(0.4);
  await o.cliquer(p.locator('#btnCarteAccueilComprendreMetiers'), 650); await dormir(1.8);
}
// De la présentation du module à l'écran des quatre chemins.
async function versAccueilModule(o) {
  await o.cliquer(o.p.locator('#btnCmlCommencer'), 650); await dormir(1.5);
}
// Ouvre un chemin depuis l'écran des quatre chemins (clé : metier, actions, q, recrute).
async function entrerChemin(o, cle) {
  const b = o.p.locator('[data-cml="entrer"]').nth({ metier: 0, actions: 1, q: 2, recrute: 3 }[cle]);
  await o.cliquer(b, 700); await dormir(1.5);
}
// Hors film : de l'accueil à la page de présentation d'un chemin (celle qui porte sa vidéo, consigne 691), par le bouton « Présentation de ce chemin » de sa carte (cle : metier, actions, q, recrute).
async function arriverSurPresentationChemin(o, cle) {
  const p = o.p;
  await preparer(o); await versModule(o); await versAccueilModule(o);
  await o.cliquer(p.locator('[data-cml="presenter"]').nth({ metier: 0, actions: 1, q: 2, recrute: 3 }[cle]), 600); await dormir(1.5);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
}
// Survol des deux repères (temps, puis autonomie) du haut de la page courante (data/tempsModules.js).
async function reperesPage(o) {
  const l = o.p.locator('.repere-temps-ligne--page .repere-temps');
  await o.survol(l.first(), 900); await dormir(0.8);
  await o.survol(l.nth(1), 900); await dormir(0.6);
}
// Une seule source pour faire défiler jusqu'à un texte : celle de la carte « Mes documents ».
const { versTexte } = require('./mesdocuments-commun');
module.exports = { preparer, versModule, versAccueilModule, entrerChemin, arriverSurPresentationChemin, reperesPage, versTexte, dormir };
