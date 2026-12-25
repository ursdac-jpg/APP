// Ouvre chacune des entrées des six cartes de l'accueil comme une personne : ordinateur, puis téléphone en mode sombre.
// Relève les erreurs de la page, les écrans vides, les débordements sur téléphone, les textes peu lisibles, et garde une capture de chaque écran.
// Usage : node scripts/essais_modules/entrees.js [dossier de sortie]     (NODE_PATH doit permettre de trouver playwright)
const fs = require('fs');
const path = require('path');
const os = require('os');
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
const SORTIE = process.argv[2] || path.join(os.tmpdir(), 'essais_modules');
fs.mkdirSync(SORTIE, { recursive: true });
const CARTES = ['mesdocuments', 'preparer', 'boiteaoutils', 'analyse', 'informe', 'orientation'];

const releve = (p) => p.evaluate(() => {
  const vu = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const fen = document.querySelector('.modal.show, #fenetreERIP.show');
  const zone = fen || document.querySelector('main') || document.body;
  const texte = (zone.innerText || '').trim();
  const boutons = [...zone.querySelectorAll('button, a.btn, [role="button"], summary, [role="tab"]')].filter(vu).map((b) => (b.innerText || b.title || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50)).filter(Boolean);
  const vw = document.documentElement.clientWidth;
  const rgb = (s) => { const v = (s.match(/[\d.]+/g) || []).map(Number); return s.indexOf('color(srgb') === 0 ? [v[0] * 255, v[1] * 255, v[2] * 255].concat(v.slice(3)) : v; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const faibles = [];
  [...zone.querySelectorAll('*')].forEach((e) => {
    if (!vu(e) || e.closest('iframe, [disabled], .disabled, svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2)) return;
    let f = e, fond = null;
    while (f) { const s = getComputedStyle(f); if (s.backgroundImage !== 'none') return; const c = rgb(s.backgroundColor); if (c.length === 3 || c[3] > 0.6) { fond = c; break; } f = f.parentElement; }
    if (!fond) return;
    const a = lum(rgb(getComputedStyle(e).color)), z = lum(fond), r = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
    if (r < 3) faibles.push(e.textContent.trim().slice(0, 40) + ' (' + r.toFixed(1) + ')');
  });
  return {
    route: document.documentElement.getAttribute('data-route'), fenetre: !!fen, longueur: texte.length, titre: ((zone.querySelector('h1, h2, h3, h4, h5') || {}).innerText || '').trim().slice(0, 80),
    boutons, debord: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth - vw : 0, faibles: [...new Set(faibles)].slice(0, 8),
    presentation: boutons.some((b) => /pr[ée]sentation/i.test(b)), disquette: !![...document.querySelectorAll('[id*="isquette"], [class*="isquette"]')].find(vu),
    aide: !![...document.querySelectorAll('[id*="AideFenetre"], [class*="af-ampoule"], [id*="btnAide"], [aria-label*="Aide"]')].find(vu)
  };
});

async function aller(p, carte, tuile, sombre) {
  await p.goto('http://app.local/index.html', { timeout: 90000 });
  await p.waitForTimeout(2500);
  if (sombre) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'sombre'));
  await p.locator('[data-carte-accueil="' + carte + '"] h3').click({ timeout: 8000 });
  await p.waitForTimeout(900);
  if (tuile) { await p.locator('#' + tuile).click({ timeout: 8000 }); await p.waitForTimeout(2200); }
  if (sombre) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'sombre'));
}

(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const [nom, largeur, sombre] of [['ordinateur', 1366, false], ['telephone_sombre', 375, true]]) {
    for (const carte of CARTES) {
      let p = await ouvrir(b, largeur);
      await aller(p, carte, null, sombre);
      const tuiles = await p.evaluate(() => [...document.querySelectorAll('.sous-carte-accueil')].filter((e) => e.id && e.getClientRects().length).map((e) => ({ id: e.id, label: (e.querySelector('strong') || e).innerText.trim() })));
      await p.context().close();
      for (const t of tuiles) {
        const erreurs = [];
        p = await ouvrir(b, largeur);
        p.on('pageerror', (e) => erreurs.push(e.message.slice(0, 160)));
        p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) erreurs.push(m.text().slice(0, 160)); });
        let r = {};
        try { await aller(p, carte, t.id, sombre); r = await releve(p); await p.screenshot({ path: path.join(SORTIE, nom + '_' + t.id + '.png') }); }
        catch (e) { r.echec = String(e.message).slice(0, 160); }
        res.push(Object.assign({ mode: nom, carte, id: t.id, label: t.label, erreurs }, r));
        console.log(nom, carte, t.label, '|', r.route, r.fenetre ? 'fenêtre' : 'page', r.longueur, erreurs.length ? 'ERREURS ' + erreurs[0] : '', r.debord ? 'DÉBORDE ' + r.debord : '', (r.faibles || []).length && sombre ? 'faibles ' + r.faibles.join(' ; ') : '', r.echec || '');
        await p.context().close();
      }
    }
  }
  fs.writeFileSync(path.join(SORTIE, 'entrees.json'), JSON.stringify(res, null, 1));
  await b.close();
})();
