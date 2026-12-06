/* Aides communes aux cinq films de la page Nouveautés (consigne 723, 06/12/2026) : le départ (joué AVANT o.commencer(), jamais dans le film),
   le défilement doux, et l'ouverture d'une fiche. Personnage et données : l'application réelle, jamais de donnée de personne. */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';

// Arrive sur la page Nouveautés (partie : null = page de présentation, sinon 'appli', 'regles', 'chiffres', 'corriges').
async function arriver(o, partie) {
  const p = o.p;
  await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(2.0);
  // Le petit conseil « Options d'affichage » de la première visite est refermé avant le film.
  await p.evaluate(() => { const r = document.querySelector('[aria-label="Options d’affichage"], .conseil-affichage'); const f = r && [...r.querySelectorAll('button')].find(b => b.innerText.trim() === 'Fermer'); if (f) { f.click(); } }); await dormir(0.6);
  if (partie !== undefined) {
    await p.evaluate(() => document.getElementById('btnNouveautes').click()); await dormir(1.5);
    if (partie) { await p.evaluate((k) => document.querySelector('[data-nv-entree="' + k + '"]').click(), partie); await dormir(2.5); }
  }
  await p.mouse.move(640, 420); o.mx = 640; o.my = 420; await dormir(0.4);
}

// Fait défiler la page pour amener un élément à une hauteur donnée de l'écran (instantané : le curseur du film reste à sa place).
async function amener(o, selecteur, haut = 150) {
  await o.p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); } }, [selecteur, haut]);
  await dormir(0.5);
}

// Ouvre la première fiche qui répond au sélecteur (clic sur son titre), et la ramène en vue.
async function ouvrirFiche(o, selecteur, ms = 700) {
  const f = o.p.locator(selecteur).first();
  if (!(await f.count())) { return false; }
  await o.cliquer(f.locator('summary').first(), ms); await dormir(0.8);
  return true;
}

module.exports = { URL, arriver, amener, ouvrirFiche, dormir };
