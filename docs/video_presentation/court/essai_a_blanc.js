/* Essai à blanc d'un scénario de film : joue le parcours dans le vrai navigateur, SANS voix ni montage (environ 1 à 2 minutes),
   et enregistre une image à la fin de chaque bloc. Sert à vérifier les écrans réels (sélecteurs, pages atteintes, textes) avant de tourner pour de bon (environ 4 minutes).
   Usage : NODE_PATH="<dépôt>/../node_modules" node essai_a_blanc.js <id du scénario> [dossier de sortie]
   Sortie par défaut : C:/Users/Denis/video_travail/essais/<id>/ (une image PNG par bloc, « erreur.png » si le scénario s'arrête). Le serveur de développement doit tourner (port 8123). */
const fs = require('fs');
const { chromium } = require('playwright');
const { CURSEUR, DOIGT, creer, dormir } = require('./lib');
const { formatDe } = require('./format');
const id0 = process.argv[2];
if (!id0) { console.log('Usage : node essai_a_blanc.js <id du scénario> [dossier de sortie]'); process.exit(1); }
const id = id0.replace(/^.*[\/]/, '').replace(/\.js$/, '');
const sortie = process.argv[3] || ('C:/Users/Denis/video_travail/essais/' + id);
fs.mkdirSync(sortie, { recursive: true });
for (const f of fs.readdirSync(sortie)) fs.unlinkSync(sortie + '/' + f);
const sc = require(/[\/]/.test(id0) ? id0 : './scenarios/' + id + '.js');
(async () => {
  const b = await chromium.launch(sc.navigateur || {});
  const fmt = formatDe(sc);
  const ctx = await b.newContext(Object.assign({ viewport: (process.env.ESSAI_VP ? { width: Number(process.env.ESSAI_VP.split('x')[0]), height: Number(process.env.ESSAI_VP.split('x')[1]) } : fmt.fenetre), acceptDownloads: true }, fmt.contexte, { deviceScaleFactor: Number(process.env.ESSAI_DSF) || (fmt.tel ? 2 : 1) }, sc.contexte || {}));
  await ctx.addInitScript(fmt.tel && !process.env.ESSAI_FLECHE ? DOIGT : CURSEUR);
  // Les boutons du haut se rangent seuls (consigne 1017) : pendant un film ils restent tous sortis, pour que les scénarios puissent les montrer et les toucher.
  await ctx.addInitScript(() => window.addEventListener('load', () => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } }));
  // Contrôle (consigne 700) : signale tout passage de l'ancienne barre à 8 repères (Expérience, Environnement...), qui ne doit jamais apparaître dans un film. Sans effet sur l'application actuelle (la barre n'existe plus).
  await ctx.addInitScript(() => { const vu = () => { if (document.querySelector('.progression-etapes, .progression .etape')) { console.log('ANCIENNE_BARRE_VUE ' + location.hash); return true; } return false; }; new MutationObserver(() => { if (vu()) { window.__barreVue = true; } }).observe(document, { childList: true, subtree: true }); });
  const p = await ctx.newPage(); const erreurs = []; p.on('pageerror', e => erreurs.push(String(e).slice(0, 300))); let barreVue = null; p.on('console', m => { if (/^ANCIENNE_BARRE_VUE/.test(m.text()) && !barreVue) { barreVue = m.text(); } });
  const duree = {}; sc.blocs.forEach(x => { duree[x.id] = 1.2; });
  const o = creer(p, duree, sc.zone || fmt.zone); o.tel = fmt.tel; o.top(); o.ctx = ctx; o.D = sortie; o.VT = 'C:/Users/Denis/video_travail';
  o.commencer = () => { o.finVoix = o.maint(); };
  let n = 0, courant = ''; const blocOrig = o.bloc;
  o.bloc = async bid => { await blocOrig(bid); n++; courant = String(n).padStart(2, '0') + '_' + bid; };
  const curseur = v => p.evaluate(x => { const c = document.getElementById('__curseur'); if (c) c.style.visibility = x; }, v).catch(() => {});
  o.finDeVoix = async () => { await dormir(0.5); if (process.env.ESSAI_TOP) { await curseur('hidden'); } await p.screenshot({ path: sortie + '/' + courant + '.png' }).catch(() => {});
    // ESSAI_TOP=1 : une deuxième image, page remontée tout en haut (pour les captures de l'Introduction), puis la page revient où elle était.
    if (process.env.ESSAI_TOP) { const y = await p.evaluate(() => window.scrollY).catch(() => 0); await p.evaluate(() => window.scrollTo(0, 0)).catch(() => {}); await dormir(0.4); await p.screenshot({ path: sortie + '/' + courant + '_haut.png' }).catch(() => {}); await p.evaluate(yy => window.scrollTo(0, yy), y).catch(() => {}); await curseur('visible'); await dormir(0.2); } };
  try { await sc.jouer(o); await p.screenshot({ path: sortie + '/99_fin.png' }); }
  catch (e) { console.log('ERREUR scénario :', String(e.stack || e).slice(0, 700)); await p.screenshot({ path: sortie + '/erreur.png' }).catch(() => {}); }
  console.log('erreurs de page :', erreurs);
  console.log(barreVue ? 'ATTENTION ancienne barre visible : ' + barreVue : 'ancienne barre : jamais vue');
  await b.close();
})();
