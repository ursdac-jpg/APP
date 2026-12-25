// Recherche de l'accueil : ouvre chacune de ses destinations (liste MODULES_RECHERCHABLES) comme un clic sur le résultat,
// et vérifie qu'elle mène quelque part (page, fenêtre ou message), sans erreur. Vérifie aussi que taper son nom la fait apparaître.
// Usage : node scripts/essais_modules/recherche.js
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
(async () => {
  const b = await chromium.launch();
  const p = await ouvrir(b, 1366);
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message.slice(0, 200)));
  const accueil = async () => { await p.goto('http://app.local/index.html', { timeout: 90000 }); await p.waitForTimeout(1500); };
  await accueil();
  const liste = await p.evaluate(() => MODULES_RECHERCHABLES.map((m) => ({ titre: m.titre, cible: m.cible })));
  console.log(liste.length, 'destinations');
  const soucis = [];
  for (const m of liste) {
    await accueil();
    const trouve = await p.evaluate(async (m) => {
      const champ = document.getElementById('rechercheERIPInput');
      if (!champ) return 'pas de barre';
      champ.focus(); champ.value = m.titre; champ.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 600));
      return [...document.querySelectorAll('[data-module-cible]')].some((x) => x.getAttribute('data-module-cible') === m.cible);
    }, m);
    erreurs.length = 0;
    const avant = await p.evaluate(() => document.documentElement.getAttribute('data-route'));
    await p.evaluate((c) => ouvrirCibleRechercheApp(c), m.cible);
    await p.waitForTimeout(1500);
    const apres = await p.evaluate(() => { const f = document.querySelector('.modal.show, #fenetreERIP.show'); const tuiles = [...document.querySelectorAll('.sous-carte-accueil, .fenetre-erip-boite')].filter((e) => e.getClientRects().length).length; return { tuiles, route: document.documentElement.getAttribute('data-route'), fenetre: f ? ((f.querySelector('h1,h2,h3,h4,h5') || {}).innerText || 'sans titre').trim().slice(0, 50) : '' }; });
    const rien = apres.route === avant && !apres.fenetre && !apres.tuiles;
    if (trouve !== true || rien || erreurs.length) soucis.push({ titre: m.titre, cible: m.cible, trouveParSonNom: trouve, apres, erreurs: erreurs.slice(0, 2) });
  }
  console.log(soucis.length, 'à regarder');
  soucis.forEach((s) => console.log(JSON.stringify(s)));
  await b.close();
})();
