// Essai de tous les modèles de CV avec chaque réglage, sur une copie figée de l'application (dossier « fige »).
// Usage : node essaiModeles.js <profil court|moyen|charge> <numero> <nombre d'ouvriers> <format une|complet|a5portrait|a5paysage> [modeles,separes] [maxReglages]
// maxReglages = -1 : la page de départ de chaque modèle seulement, sans toucher aux réglages.
// Dossiers : ESSAIS = résultats (hors du dépôt, réglable par CV_ESSAIS) ; APP = l'application essayée (le dépôt, ou une copie figée donnée par CV_APP).
const APP = (process.env.CV_APP || require('path').join(__dirname, '..', '..')).replace(/\\/g, '/');
const SP = (process.env.CV_ESSAIS || require('path').join(require('os').tmpdir(), 'essais_cv')).replace(/\\/g, '/');
const RAC = require('path').join(__dirname, '..', '..', '..');
process.env.NODE_PATH = RAC + '/node_modules'; require('module').Module._initPaths();
const { chromium } = require('playwright'); const fs = require('fs');
const { ouvrir } = require(APP + '/scripts/parcours/lancerEssais.js');
const [profil = 'moyen', rang = '0', nbOuvriers = '1', format = 'une', filtre = '', maxR = '0'] = process.argv.slice(2);
const d = require('./profil.json').d;
const M5 = 'Accueillir et conseiller les clients au comptoir pendant les heures de forte affluence\nEncaisser les achats, rendre la monnaie et contrôler la caisse en fin de journée\nRéceptionner les livraisons, vérifier les quantités et ranger les produits en réserve\nPréparer les commandes et mettre en valeur les produits en vitrine\nNettoyer le matériel et les locaux selon les règles d’hygiène';
const exps = (postes, m, debut, pas) => postes.map((p, i) => ({ poste: p, entreprise: 'Entreprise ' + 'ABCDEF'[i], lieu: 'Limoges', dateDebut: String(debut + i * pas), dateFin: String(debut + pas + i * pas), missions: m, idEtape: 'x' + i }));
if (profil === 'charge') {
  d.experiences = exps(['Vendeuse', 'Employée polyvalente', 'Agente d’entretien', 'Aide à domicile', 'Préparatrice de commandes', 'Hôtesse de caisse'], M5, 2012, 2);
  d.competencesCV = ['Encaissement et tenue de caisse', 'Conseil à la clientèle', 'Mise en rayon', 'Gestion des stocks', 'Préparation de commandes', 'Hygiène et propreté', 'Travail en équipe', 'Organisation du travail'];
}
if (profil === 'moyen') {
  d.experiences = exps(['Vendeuse', 'Employée polyvalente', 'Hôtesse de caisse'], M5.split('\n').slice(0, 3).join('\n'), 2016, 3);
  d.competencesCV = ['Encaissement et tenue de caisse', 'Conseil à la clientèle', 'Mise en rayon', 'Gestion des stocks', 'Travail en équipe'];
}

// CV complet : toutes les rubriques remplies (photo, formations, langues, centres d'intérêt, logiciels, certifications, accroche).
if (profil.startsWith('plein')) {
  const ex = require(APP + '/modules/cv-modeles-gardes/logique.js').mgRemplirDossierExemple({});
  d.experiences = exps(['Vendeuse', 'Employée polyvalente', 'Hôtesse de caisse'], M5.split('\n').slice(0, 3).join('\n'), 2016, 3);
  d.competencesCV = ['Encaissement et tenue de caisse', 'Conseil à la clientèle', 'Mise en rayon', 'Gestion des stocks', 'Travail en équipe'];
  d.formations = ex.formations; d.langues = [{ langue: 'Anglais', niveau: 'B1' }, { langue: 'Espagnol', niveau: 'A2' }]; d.loisirs = ex.loisirs; d.photo = ex.photo; d.titreCV = 'Vendeur en boulangerie-pâtisserie';
  d.logiciels = ['Word', 'Excel', 'Logiciel de caisse']; d.certifications = ['Sauveteur secouriste du travail (SST)', 'Hygiène alimentaire (HACCP)']; d.ia = Object.assign({}, d.ia, { cv: Object.assign({}, (d.ia || {}).cv, { profil: ex.ia.cv.profil }) });
}

// Réglages qui ne changent pas la page (choix du modèle, onglets, aide, préférences de l'appli, éditeurs de texte).
const IGNORER = /^(modele-complet|allure|galerie.*|aide-option|sugg-ouvrir|ambiances-ouvrir|versgrand|onglet|options-retour|options-supp|grands-boutons|ordre-grand-apercu|format|format-simple|infos-rubrique|regler-rubrique|.*editer.*|.*modifier.*|.*enregistrer.*|.*annuler.*|.*-ouvrir|intitule-(texte|valider)|reafficher|retour-bc|tiroir|aller-puces)$/;

async function stable(p, max) {
  let prec = '', n = 0; const t0 = Date.now();
  while (Date.now() - t0 < (max || 6000)) {
    await p.waitForTimeout(150);
    const s = await p.evaluate(() => { const f = document.querySelector('#zonePdfInlineCV iframe'); const c = f && f.contentDocument && f.contentDocument.getElementById('conteneurPage'); return c ? c.innerHTML.length + ':' + [...f.contentDocument.querySelectorAll('style')].reduce((a, x) => a + x.textContent.length, 0) + ':' + c.offsetHeight : ''; }).catch(() => '');
    if (s && s === prec) { if (++n >= 2) return; } else { n = 0; prec = s; }
  }
}

const mesurerBrut = (p) => p.evaluate(() => {
  const f = document.querySelector('#zonePdfInlineCV iframe'); if (!f) return { pasDeFeuille: true };
  const doc = f.contentDocument, w = f.contentWindow, c = doc.getElementById('conteneurPage'); if (!c) return { pasDeFeuille: true };
  const pages = [...c.querySelectorAll('.page-a4, .page-a5')].filter(x => x.getClientRects().length);
  if (!pages.length) return { pasDeFeuille: true };
  const pb = []; const aVoir = []; const plein = []; const ech = pages[0].getBoundingClientRect().width / (pages[0].offsetWidth || 1) || 1;
  const rgb = s => { const m = s.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  pages.forEach((page, np) => {
    const R = page.getBoundingClientRect(); const textes = [];
    const tw = doc.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const t = n.textContent.trim(); if (t.length < 2) continue;
      const el = n.parentElement; const st = w.getComputedStyle(el);
      if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0 || el.closest('[aria-hidden="true"]')) continue;
      const r = doc.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter(x => x.width > 1 && x.height > 1); if (!rects.length) continue;
      textes.push({ t: t.slice(0, 40), el, rects, st });
    }
    plein.push(Math.round(100 * Math.max(0, ...textes.map(x => Math.max(...x.rects.map(r => r.bottom - R.top)))) / R.height));
    textes.forEach(x => {
      if (x.rects.some(r => r.right > R.right + 2 * ech || r.left < R.left - 2 * ech || r.bottom > R.bottom + 2 * ech)) pb.push('hors-page: ' + x.t);
      // Texte coupé par un bloc qui masque son débordement
      let a = x.el;
      while (a && a !== page) { const s = w.getComputedStyle(a); if (s.overflow === 'hidden' || s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') { const b = a.getBoundingClientRect(); if (x.rects.some(r => r.right > b.right + 3 * ech || r.bottom > b.bottom + 4 * ech || r.left < b.left - 3 * ech)) { pb.push('coupe: ' + x.t); break; } } a = a.parentElement; }
      const col = rgb(x.st.color); if (!col || col[3] < 0.2) return;
      let e = x.el, fond = null, image = false;
      while (e) { const s = w.getComputedStyle(e); if (s.backgroundImage !== 'none') { image = true; break; } const bg = rgb(s.backgroundColor); if (bg && bg[3] > 0.6) { fond = bg; break; } if (e === page) break; e = e.parentElement; }
      if (image) return;
      // Fond posé par un élément frère (bandeau dessiné derrière le texte) : on ne juge que le fond réellement peint sous le milieu du texte.
      const r0 = x.rects[0]; const sous = doc.elementsFromPoint(Math.min(r0.left + r0.width / 2, w.innerWidth - 1), r0.top + r0.height / 2);
      if (sous.length) { let trouve = null; for (const s0 of sous) { const s = w.getComputedStyle(s0); if (s0.tagName === 'svg' || s0.closest('svg') || s.backgroundImage !== 'none') { image = true; break; } const bg = rgb(s.backgroundColor); if (bg && bg[3] > 0.6) { trouve = bg; break; } if (s0 === page) break; } if (image) return; if (trouve) fond = trouve; }
      fond = fond || [255, 255, 255];
      const L1 = lum(col), L2 = lum(fond), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      if (ratio < 2.2) { const lib = 'illisible(' + ratio.toFixed(1) + '): ' + x.t; pb.push(lib); if (!x.el.hasAttribute('data-essai-ill') && aVoir.length < 12) { x.el.setAttribute('data-essai-ill', aVoir.length); aVoir.push({ k: aVoir.length, lib }); } }
    });
    for (let i = 0; i < textes.length; i++) for (let j = i + 1; j < textes.length; j++) {
      const A = textes[i], B = textes[j]; if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
      if (A.rects.some(a => B.rects.some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 * ech && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.max(5 * ech, 0.4 * Math.min(a.height, b.height))))) pb.push('chevauche: ' + A.t + ' // ' + B.t);
    }
    [...page.querySelectorAll('img, [class*="photo"]')].forEach(ph => {
      const q = ph.getBoundingClientRect(); if (q.width < 20 || q.height < 20 || q.width > R.width * 0.6) return;
      textes.forEach(x => { if (!ph.contains(x.el) && !x.el.contains(ph) && x.rects.some(a => Math.min(a.right, q.right) - Math.max(a.left, q.left) > 6 * ech && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 5 * ech)) pb.push('sur-photo: ' + x.t); });
    });
  });
  const styles = [...doc.querySelectorAll('style')].map(x => x.textContent).join('');
  const src = c.innerHTML + styles + doc.documentElement.getAttribute('style') + doc.body.getAttribute('style') + doc.body.className;
  let h = 0; for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) | 0;
  return { pages: pages.length, haut: Math.max(...pages.map(x => x.offsetHeight)), sig: h, pb: [...new Set(pb)], aVoir, plein };
});

// Le calcul des couleurs se trompe quand le fond est dessiné à part (colonne ou bandeau) : on regarde alors les pixels.
const mesurer = async (p) => {
  const m = await mesurerBrut(p); const aVoir = m.aVoir || []; delete m.aVoir;
  if (!aVoir.length) return m;
  for (const x of aVoir) {
    try {
      const bloc = p.frameLocator('#zonePdfInlineCV iframe').locator('[data-essai-ill="' + x.k + '"]');
      // Au milieu de l'écran : sinon la barre du bas de l'application peut recouvrir le texte photographié.
      await bloc.evaluate(e => e.scrollIntoView({ block: 'center' }), null, { timeout: 2500 });
      const img = (await bloc.screenshot({ timeout: 2500 })).toString('base64');
      const ratio = await p.evaluate(async (b64) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data, l = [];
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        for (let k = 0; k < d.length; k += 4) l.push(0.2126 * f(d[k]) + 0.7152 * f(d[k + 1]) + 0.0722 * f(d[k + 2]));
        l.sort((a, b) => a - b); return (l[Math.floor(l.length * 0.98)] + 0.05) / (l[Math.floor(l.length * 0.02)] + 0.05);
      }, img);
      if (process.env.DIAG) console.log("pixels", ratio.toFixed(1), x.lib);
      if (ratio >= 2) m.pb = m.pb.filter(s => s !== x.lib);
    } catch (e) { if (process.env.DIAG) console.log("image", x.lib, String(e.message).slice(0, 120)); }
  }
  await p.evaluate(() => { const f = document.querySelector('#zonePdfInlineCV iframe'); if (f) f.contentDocument.querySelectorAll('[data-essai-ill]').forEach(e => e.removeAttribute('data-essai-ill')); });
  return m;
};

// Liste des réglages atteignables : chaque onglet ouvert, chaque « Options supplémentaires » ouverte, on relève ce qui est visible.
const relever = (p) => p.evaluate(async (ignorer) => {
  const re = new RegExp(ignorer); const vus = {}; const attendre = ms => new Promise(r => setTimeout(r, ms));
  let chemin = { onglet: '', supp: '' };
  const lire = () => {
    document.querySelectorAll('details').forEach(x => { if (x.closest('.cv-section, main, body')) x.open = true; });
    document.querySelectorAll('button,input,select,summary,label').forEach(e => {
      const at = [...e.attributes].filter(a => a.name.startsWith('data-mep')); if (!at.length || !e.getClientRects().length || e.disabled) return;
      const noms = at.map(a => a.name.slice(9)); if (noms.some(n => re.test(n))) return;
      const sel = e.tagName.toLowerCase() + at.map(a => '[' + a.name + '="' + CSS.escape(a.value) + '"]').join('');
      const rangNb = [...document.querySelectorAll(sel)].indexOf(e); if (rangNb > 0) return;
      if (!vus[sel]) vus[sel] = { sel, chemin: Object.assign({}, chemin), nom: noms.join('+'), type: e.type || e.tagName, libelle: (e.innerText || e.title || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), options: e.tagName === 'SELECT' ? [...e.options].map(o => o.value) : null };
    });
  };
  const onglets = [...document.querySelectorAll('[data-mep-onglet]')].map(x => x.getAttribute('data-mep-onglet'));
  for (const o of (onglets.length ? onglets : [''])) {
    const b = o && document.querySelector('[data-mep-onglet="' + o + '"]'); if (b && b.getAttribute('aria-expanded') !== 'true') { b.click(); await attendre(700); }
    chemin = { onglet: o, supp: '' }; lire();
    const supp = [...document.querySelectorAll('[data-mep-options-supp]')].filter(x => x.getClientRects().length).map(x => x.getAttribute('data-mep-options-supp'));
    for (const s of supp) { const bs = document.querySelector('[data-mep-options-supp="' + s + '"]'); if (!bs) continue; bs.click(); await attendre(600); chemin = { onglet: o, supp: s }; lire(); chemin = { onglet: o, supp: '' }; const ret = [...document.querySelectorAll('[data-mep-options-retour]')].find(x => x.getClientRects().length); if (ret) { ret.click(); await attendre(500); } }
  }
  // Les listes très longues de même nature (intitulés proposés) : trois suffisent.
  const parNom = {}; return Object.values(vus).filter(v => { parNom[v.nom] = (parNom[v.nom] || 0) + 1; return v.nom !== 'intitule-choisir' || parNom[v.nom] <= 3; });
}, IGNORER.source);

(async () => {
  const b = await chromium.launch(); let p = null; const errs = [];
  const nouvellePage = async () => {
    if (p) await p.context().close().catch(() => {});
    p = await ouvrir(b, 1366); p.context().setDefaultTimeout(8000);
    p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('dialog', x => (x.type() === 'beforeunload' ? x.accept() : x.dismiss()).catch(() => {}));
  };
  // Rouvre les volets où se trouve le réglage, comme la personne.
  const ouvrirChemin = (c) => p.evaluate(async (c) => {
    const attendre = ms => new Promise(r => setTimeout(r, ms));
    const details = () => document.querySelectorAll('details').forEach(x => { x.open = true; });
    details();
    if (c.onglet) { const o = document.querySelector('[data-mep-onglet="' + c.onglet + '"]'); if (o && o.getAttribute('aria-expanded') !== 'true') { o.click(); await attendre(250); } }
    if (c.supp) { const s = document.querySelector('[data-mep-options-supp="' + c.supp + '"]'); if (s) { s.click(); await attendre(350); } }
    details(); await attendre(120);
  }, c);
  await nouvellePage();
  const demarrer = async () => {
    await p.goto('http://app.local/index.html'); await p.waitForTimeout(3000);
    await p.evaluate((x) => { window.open = () => null; window.print = () => {}; Object.assign(dossier, x); dossier.dernierDocumentPrepare = 'cv'; naviguerVers('accueil'); naviguerVers('resultats'); }, d);
    await stable(p, 9000);
  };
  const clicSel = async (sel) => { const vu = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel); if (vu) await stable(p, 9000); return vu; };
  const mettreFormat = async () => {
    if (format === 'complet') { if (!await clicSel('[data-mep-format-simple="a4-integral"]')) throw new Error('bouton A4 complet introuvable'); }
    if (format.startsWith('a5')) {
      if (!await clicSel('[data-mep-format-simple^="a5-"]')) throw new Error('bouton A5 introuvable');
      await clicSel('[data-mep-format-simple="' + (format === 'a5paysage' ? 'a5-paysage' : 'a5-portrait') + '"]');
    }
    const f = await p.evaluate(() => String((dossier.reglagesMiseEnPageCV || {}).format || 'a4-detaille'));
    const voulu = { une: 'a4-detaille', complet: 'a4-integral', a5portrait: 'a5-portrait', a5paysage: 'a5-paysage' }[format];
    if (f !== voulu) throw new Error('format obtenu : ' + f);
  };
  const choisir = async (m) => {
    // En « Complet », un modèle d'une page se choisit sur « Une page », puis la longueur passe à « Complet » (comme la personne).
    const commePage = format === 'complet' && m.startsWith('[data-ms-modele');
    if (!commePage) await mettreFormat();
    await p.evaluate(async () => { const x = document.getElementById('msModeles'); if (x) x.open = true; const t = document.getElementById('msTous'); if (t && t.getAttribute('aria-expanded') !== 'true') { t.click(); await new Promise(r => setTimeout(r, 1200)); } });
    await p.evaluate((sel) => { document.querySelector(sel).click(); }, m);
    await stable(p, 9000);
    if (commePage) await mettreFormat();
  };
  const lister = async () => {
    await p.evaluate(async () => { const x = document.getElementById('msModeles'); if (x) x.open = true; const t = document.getElementById('msTous'); if (t && t.getAttribute('aria-expanded') !== 'true') { t.click(); await new Promise(r => setTimeout(r, 2500)); } });
    return p.evaluate(() => [...document.querySelectorAll('#msModeles [data-ms-modele], #msModeles [data-mep-modele-complet]')].map(e => e.hasAttribute('data-ms-modele') ? '[data-ms-modele="' + e.getAttribute('data-ms-modele') + '"]' : '[data-mep-modele-complet="' + e.getAttribute('data-mep-modele-complet') + '"]').filter(s => !s.endsWith('=""]')));
  };
  await demarrer();
  if (format !== 'une') await mettreFormat();
  let modeles = await lister();
  if (format === 'a5portrait' || format === 'a5paysage') modeles = await p.evaluate(() => [...document.querySelectorAll('#msModeles .vign, #msModeles .ms-vig')].map(e => { const a = [...e.attributes].find(x => x.name.startsWith('data-') && x.name !== 'data-pick'); return a ? '[' + a.name + '="' + a.value + '"]' : null; }).filter(Boolean));
  if (format === 'complet') { await demarrer(); modeles = modeles.filter(m => m.startsWith('[data-mep-modele-complet')).concat((await lister()).filter(m => m.startsWith('[data-ms-modele'))); }
  modeles = [...new Set(modeles)];
  if (filtre) modeles = modeles.filter(m => filtre.split(',').some(f => m.indexOf('"' + f + '"') !== -1));
  else modeles = modeles.filter((m, i) => i % +nbOuvriers === +rang);
  const dossierSortie = SP + '/cv/' + profil + '_' + format + (process.env.SORTIE || ''); fs.mkdirSync(dossierSortie, { recursive: true });
  for (const m of modeles) {
    const nom = m.replace(/.*="|"\]/g, '').replace(':', '_'); const fichier = dossierSortie + '/' + nom + '.json';
    if (fs.existsSync(fichier)) continue;
    const res = { modele: nom, essais: [], erreursBase: [] };
    try {
      await nouvellePage(); await demarrer(); await choisir(m);
      errs.length = 0;
      const depart = await p.evaluate(() => JSON.stringify(dossier));
      res.base = await mesurer(p);
      if (process.env.CAPTURE) { const f = SP + '/cv/captures/' + profil + '_' + format + '_' + nom + (process.env.CAPTURE === '1' ? '' : '_' + process.env.CAPTURE) + '.png'; fs.mkdirSync(SP + '/cv/captures', { recursive: true }); await p.frameLocator('#zonePdfInlineCV iframe').locator('#conteneurPage').screenshot({ path: f }); console.log(f, JSON.stringify(res.base.pb)); }
      const rendre = async (s) => {
        await p.evaluate((s) => { const x = JSON.parse(s); Object.keys(dossier).forEach(k => { if (!(k in x)) delete dossier[k]; }); Object.assign(dossier, x); naviguerVers('accueil'); naviguerVers('resultats'); }, s);
        await stable(p, 9000);
      };
      // Deux écrans : le choix simple (ouvert par défaut) et le panneau complet (« Plus d'options »).
      const departs = { simple: depart, plein: await p.evaluate(() => { const x = JSON.parse(JSON.stringify(dossier)); x.reglagesMiseEnPageCV = Object.assign({}, x.reglagesMiseEnPageCV, { optionsOuvertes: true }); return JSON.stringify(x); }) };
      if (process.env.MEP) {
        errs.length = 0;
        const vu = await p.evaluate(() => { const b = document.getElementById('msMep'); if (!b || b.disabled) return false; b.click(); return true; });
        if (!vu) res.mep = { absent: true };
        else {
          await p.waitForTimeout(900);
          await p.waitForFunction(() => !window._mepAttenteMiseEnPage, null, { timeout: 45000 }).catch(() => { res.mepLent = true; });
          await p.waitForTimeout(1200); await stable(p, 12000);
          const apres = await mesurer(p);
          const avant = new Set(res.base.pb || []);
          res.mep = { pages: apres.pages, haut: apres.haut, plein: apres.plein, change: apres.sig !== res.base.sig, neufs: (apres.pb || []).filter(x => !avant.has(x)), restants: (apres.pb || []).filter(x => avant.has(x)), erreurs: errs.slice(0, 3), message: await p.evaluate(() => String(window._mepDernierMessageMEP || '')) };
        }
        await p.setViewportSize({ width: 1366, height: 2400 }); await p.waitForTimeout(900); await stable(p, 9000);
        await p.evaluate(() => { document.querySelectorAll('body *').forEach(e => { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.querySelector('#zonePdfInlineCV')) e.style.visibility = 'hidden'; }); });
        fs.mkdirSync(SP + '/cv/captures/mep', { recursive: true });
        await p.frameLocator('#zonePdfInlineCV iframe').locator('#conteneurPage').screenshot({ path: SP + '/cv/captures/mep/' + profil + '_' + format + '_' + nom + '.png' }).catch(e => { res.capture = String(e.message).slice(0, 100); });
        fs.writeFileSync(fichier, JSON.stringify(res));
        console.log(nom, JSON.stringify(res.base.plein), res.base.pages, '->', JSON.stringify(res.mep && res.mep.plein), res.mep && res.mep.pages, res.mep && res.mep.neufs.length ? res.mep.neufs.slice(0, 3).join(' | ') : '');
        continue;
      }
      let reglages = [];
      if (+maxR >= 0) {
        const vus = new Set();
        for (const mode of ['simple', 'plein']) {
          await rendre(departs[mode]);
          (await relever(p)).forEach(x => { if (!vus.has(x.sel)) { vus.add(x.sel); reglages.push(Object.assign(x, { mode })); } });
        }
        if (+maxR > 0) reglages = reglages.slice(0, +maxR);
      }
      res.nbReglages = reglages.length; res.erreursBase = errs.slice(0, 5);
      let modeCourant = 'simple';
      const restaurer = () => rendre(departs[modeCourant]);
      await restaurer();
      let reference = await mesurer(p);
      const references = { simple: reference };
      let faits = 0, groupe = '', propre = true, courant = reference;
      const repartir = async () => { await restaurer(); propre = true; courant = references[modeCourant]; };
      const recharger = async () => { await nouvellePage(); await demarrer(); await choisir(m); await repartir(); };
      const jouer = async (r, v) => {
        await ouvrirChemin(r.chemin);
        const etat = await p.evaluate(([sel, val]) => {
          const e = document.querySelector(sel); if (!e) return 'absent';
          const actif = e.getAttribute('aria-pressed') === 'true' || /\b(on|actif|active|selection)\b/.test(e.className) || e.checked === true && e.type === 'radio';
          if (val === null) { e.click(); } else { e.value = val === 'min' ? e.min : val === 'max' ? e.max : val; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
          return actif ? 'deja-actif' : 'ok';
        }, [r.sel, v]);
        if (etat === 'absent') return { etat };
        await stable(p, 7000);
        const mes = await mesurer(p);
        const reference = references[modeCourant];
        const base = new Set(reference.pb || []);
        const nouveaux = (mes.pb || []).filter(x => !base.has(x));
        const pb = {};
        if (nouveaux.length) pb.neufs = nouveaux.slice(0, 8);
        if (mes.pasDeFeuille) pb.pasDeFeuille = true;
        if (mes.pages > reference.pages) pb.pagesEnPlus = mes.pages + ' au lieu de ' + reference.pages;
        if (mes.haut > reference.haut + 4) pb.pageAllongee = mes.haut + ' au lieu de ' + reference.haut;
        if (errs.length) pb.erreurs = errs.slice(0, 3);
        return { etat, mes, pb };
      };
      for (const r of reglages) {
        const valeurs = r.options ? r.options.slice(0, 8) : (r.type === 'color' ? ['#f2e205', '#0b1f3a'] : (r.type === 'range' || r.type === 'number' ? ['min', 'max'] : [null]));
        for (const v of valeurs) {
          errs.length = 0;
          try {
            // Les choix d'une même famille se remplacent l'un l'autre : on ne repart de zéro qu'en changeant de famille.
            const g = r.mode + '/' + r.nom;
            if (++faits % 60 === 0) { if (r.mode !== modeCourant) modeCourant = r.mode; await recharger(); errs.length = 0; groupe = g; }
            else if (g !== groupe) { groupe = g; if (r.mode !== modeCourant) { modeCourant = r.mode; await restaurer(); references[modeCourant] = references[modeCourant] || await mesurer(p); propre = true; courant = references[modeCourant]; } else if (!propre) { await repartir(); } }
            let x = await jouer(r, v);
            if (x.etat === 'absent' && !propre) { await repartir(); errs.length = 0; x = await jouer(r, v); }
            if (x.etat === 'absent') { res.essais.push({ r: r.nom, l: r.libelle, sel: r.sel, v, absent: true }); continue; }
            let change = x.mes.sig !== courant.sig;
            // Un défaut vu après d'autres choix est rejoué seul, pour ne pas l'imputer au mauvais réglage.
            if ((Object.keys(x.pb).length || (!change && x.etat !== 'deja-actif')) && !propre) { await repartir(); errs.length = 0; x = await jouer(r, v); if (x.etat === 'absent') continue; change = x.mes.sig !== courant.sig; }
            const essai = Object.assign({ r: r.nom, l: r.libelle, sel: r.sel, mode: r.mode, v }, x.pb);
            if (!change && x.etat !== 'deja-actif') essai.sansEffet = true;
            res.essais.push(essai);
            if (change) { propre = false; courant = x.mes; }
            if (Object.keys(x.pb).length) await repartir();
            if (faits % 20 === 0) fs.writeFileSync(fichier + '.partiel', JSON.stringify(res));
          } catch (e) { res.essais.push({ r: r.nom, l: r.libelle, sel: r.sel, v, echecEssai: String(e.message).slice(0, 160) }); if (process.env.DIAG) console.log('ECHEC', r.sel, String(e.message).slice(0, 80)); await recharger(); }
        }
      }
    } catch (e) { res.echec = String(e.stack || e).slice(0, 400); }
    fs.writeFileSync(fichier, JSON.stringify(res));
    console.log(nom, 'réglages', res.nbReglages, 'essais', res.essais.length, 'signalés', res.essais.filter(x => x.neufs || x.sansEffet || x.erreurs || x.pagesEnPlus || x.pageAllongee || x.pasDeFeuille || x.echecEssai).length, res.echec || '');
  }
  await b.close();
})();
