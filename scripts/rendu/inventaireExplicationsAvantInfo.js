/* Inventaire (consigne 723, point 7) : pour chaque page routée, quelle part du premier écran est prise par du texte d'explication
   avant le premier élément « clé » (champ, choix, bouton d'action) ? Outil de développement, jamais chargé par l'application.
   Utilisation : node scripts/rendu/inventaireExplicationsAvantInfo.js [sortie.json]   (aucun serveur : fichiers lus sur le disque)
   Mesure, à 375 px (téléphone) et 1280 px (ordinateur) : position du premier élément clé, nombre de mots de texte qui le précèdent,
   nombre de blocs dépliables (details) et de blocs d'information (alert, intro) qui le précèdent. */
const { chromium } = require('playwright');
const fs = require('fs');
const { ouvrir } = require('../parcours/lancerEssais.js');
const { optionsTelephone } = require('./mesureTelephone.js');

const MESURE = () => {
  const app = document.getElementById('app');
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const cles = Array.from(app.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, select, button.btn-primary, a.btn-primary, .btn-primary, [data-cle], .carte-choix, .choix-carte, .carte, .card a, .card button')).filter(vis);
  const top0 = app.getBoundingClientRect().top + window.scrollY;
  const premiere = cles[0] || null;
  const yCle = premiere ? Math.round(premiere.getBoundingClientRect().top + window.scrollY - top0) : null;
  // mots de texte visibles dans #app situés au-dessus de l'élément clé
  let mots = 0, depliants = 0, infos = 0, hauteurTexte = 0;
  if (premiere) {
    const yMax = premiere.getBoundingClientRect().top + window.scrollY;
    const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const t = (n.nodeValue || '').trim(); if (!t) { continue; }
      const p = n.parentElement; if (!p || !vis(p)) { continue; }
      if (p.closest('button, a.btn, summary, h1, h2, h3, label, nav')) { continue; }
      const r = p.getBoundingClientRect(); const y = r.top + window.scrollY;
      if (y < yMax - 1 && !premiere.contains(p)) { mots += t.split(/\s+/).length; hauteurTexte += 0; }
    }
    depliants = Array.from(app.querySelectorAll('details')).filter((d) => vis(d) && d.getBoundingClientRect().top + window.scrollY < yMax).length;
    infos = Array.from(app.querySelectorAll('.alert, [class*="intro"], [class*="info"]')).filter((d) => vis(d) && d.getBoundingClientRect().top + window.scrollY < yMax).length;
  }
  const totalMots = (app.innerText || '').split(/\s+/).filter(Boolean).length;
  return { yCle, mots, depliants, infos, totalMots, hauteurPage: Math.round(document.documentElement.scrollHeight), nbCles: cles.length };
};

(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [nom, opt, larg] of [['tel', optionsTelephone(375), 375], ['pc', {}, 1280]]) {
    const p = await ouvrir(b, larg, opt);
    p.on('pageerror', () => {});
    await p.goto('http://app.local/index.html');
    await p.waitForFunction(() => typeof naviguerVers !== 'undefined');
    await p.waitForTimeout(1500);
    const routes = await p.evaluate(() => Object.keys(routes));
    for (const r of routes) {
      let m = { erreur: 'non atteinte' };
      try {
        await p.evaluate((x) => { window.scrollTo(0, 0); naviguerVers(x, true); }, r);
        await p.waitForTimeout(450);
        const atteinte = await p.evaluate(() => pageActuelle);
        if (atteinte === r) { m = await p.evaluate(MESURE); } else { m = { erreur: 'redirigée vers ' + atteinte }; }
      } catch (e) { m = { erreur: String(e.message).slice(0, 80) }; }
      (res[r] = res[r] || {})[nom] = m;
    }
    await p.context().close();
  }
  await b.close();
  fs.writeFileSync(process.argv[2] || 'inventaire_explications.json', JSON.stringify(res, null, 1));
  const lignes = Object.keys(res).map((r) => { const t = res[r].tel, c = res[r].pc; return { r, t, c }; });
  lignes.sort((a, b2) => ((b2.t.yCle || 0) - (a.t.yCle || 0)));
  lignes.forEach((l) => console.log(l.r.padEnd(34), l.t.erreur ? l.t.erreur : ('tel y=' + l.t.yCle + ' mots=' + l.t.mots + ' dep=' + l.t.depliants + ' info=' + l.t.infos + ' | pc y=' + (l.c.yCle) + ' mots=' + l.c.mots + ' total=' + l.t.totalMots)));
})();
