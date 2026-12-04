/* Captures de l'Introduction de l'application (consigne 685) : le haut de la page de présentation de chaque module, vu comme le voit le public (adresse du poste, jamais localhost).
   Usage : NODE_PATH="<dépôt>/../node_modules" node captures_intro.js [modules|accueil|parcours]
   Sortie : C:/Users/Denis/video_travail/captures_intro/<nom>.png (à relire avant de copier dans images/introduction/). Rien n'est écrit dans le dépôt par ce script. */
const fs = require('fs');
const { chromium } = require('playwright');
const { CURSEUR, creer, dormir } = require('./lib');
const C = require('./scenarios/mesdocuments-commun');
const PUB = 'http://Pc-Denis:8123/index.html';
const OUT = 'C:/Users/Denis/video_travail/captures_intro/';
fs.mkdirSync(OUT, { recursive: true });

const MODULES = [
  ['boiteaoutils', 'btnCarteAccueilReperes', 'i_mod_reperes'],
  ['boiteaoutils', 'btnCarteAccueilCarnet', 'i_mod_carnet'],
  ['boiteaoutils', 'btnCarteAccueilLexique', 'i_mod_lexique'],
  ['boiteaoutils', 'btnCarteAccueilMesCompetences', 'i_mod_competences'],
  ['boiteaoutils', 'btnCarteAccueilCeQuiCompte', 'i_mod_ce_qui_compte'],
  ['boiteaoutils', 'btnCarteAccueilBienUtiliserIa', 'i_mod_bien_utiliser_ia'],
  ['analyse', 'btnCarteAccueilRegardRecruteur', 'i_mod_regard'],
  ['analyse', 'btnCarteAccueilAts', 'i_mod_ats'],
  ['analyse', 'btnCarteAccueilCoherence', 'i_mod_coherence'],
  ['orientation', 'btnCarteAccueilComparerPistes', 'i_mod_pistes'],
  ['orientation', 'btnCarteAccueilUnCvPlusieursMetiers', 'i_mod_ucpm']
];

async function modules(b) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 720 } });
  const p = await ctx.newPage();
  await p.goto(PUB); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) { /* sans effet */ } }); await p.reload();
  await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  for (const [carte, tuile, nom] of MODULES) {
    await p.evaluate(() => naviguerVers('accueil')); await dormir(0.8);
    const c = p.locator('[data-carte-accueil="' + carte + '"]');
    await c.click(); await dormir(0.5);
    const t = p.locator('#' + tuile);
    if (!(await t.count())) { console.log('ABSENTE en vue publique :', tuile); continue; }
    await t.click(); await dormir(2.0);
    await p.evaluate(() => window.scrollTo(0, 30)); await p.mouse.move(2, 710); await dormir(0.6);
    await p.screenshot({ path: OUT + nom + '.png', clip: { x: 0, y: 0, width: 1000, height: 470 } });
    console.log('capturé', nom);
  }
  await ctx.close();
}

async function accueil(b) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 760 } });
  const p = await ctx.newPage();
  await p.goto(PUB); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) { /* sans effet */ } }); await p.reload();
  await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(2.0);
  await p.mouse.move(2, 750); await dormir(0.5);
  await p.screenshot({ path: OUT + 'accueil.png' });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await dormir(0.8);
  await p.screenshot({ path: OUT + 'accueil_bas.png' });
  console.log('capturé accueil et accueil_bas');
  await ctx.close();
}

// Le curseur dessiné par lib.js n'a pas sa place dans une capture fixe.
async function cacherCurseur(p) { await p.evaluate(() => { const c = document.getElementById('__curseur'); if (c) { c.style.visibility = 'hidden'; } }).catch(() => {}); }

async function employeurs(b) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 720 } });
  await ctx.addInitScript(CURSEUR);
  const p = await ctx.newPage();
  const o = creer(p, {}); o.top(); o.ctx = ctx;
  await C.preparer(o);
  await o.cliquer(p.locator('[data-carte-accueil="preparer"]'), 800); await dormir(0.4);
  await o.cliquer(p.locator('#btnCarteAccueilEmployeurs'), 650); await dormir(1.5);
  await o.cliquer(p.locator('#btnEmployeursCommencer'), 700); await dormir(1.2);
  await o.cliquer(p.locator('[data-mt-choisir-departement]'), 700); await dormir(1.2);
  await o.cliquer(p.locator('[data-choix-departement="87"]'), 700); await dormir(1.5);
  await o.cliquer(p.locator('[data-mt-secteur="proprete"]'), 700); await dormir(1.5);
  await o.cliquer(p.locator('[data-mt-commune="secteur"][data-mt-commune-v="Limoges"]'), 700); await dormir(1.8);
  await p.mouse.move(2, 710); await dormir(0.5);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_employeurs_2_liste.png' });
  console.log('capturé i_employeurs_2_liste');
  await ctx.close();
}

async function parcours(b) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 720 } });
  await ctx.addInitScript(CURSEUR);
  const p = await ctx.newPage();
  const o = creer(p, {}); o.top(); o.ctx = ctx;
  await C.preparer(o);
  await C.ouvrirTuile(o, 'btnCarteAccueilCvNouveau', 0);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.mouse.move(2, 710); await dormir(0.6);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_cv_1_haut.png' });
  await p.evaluate(() => { const h = Array.from(document.querySelectorAll('h2, h3, h4')).find(e => /Trois chemins/.test(e.textContent)); if (h) { window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 70); } }); await dormir(0.6);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_cv_1_choix.png' });
  await o.cliquer(p.locator('#btnCreerCvSansAssistant'), 400); await dormir(1.0);
  await p.evaluate(() => _creerCvVoirPresentation('objectif')); await dormir(1.5);
  await o.cliquer(p.getByRole('button', { name: /Revenir au module/ }).last(), 500); await dormir(1.5);
  await C.objectifOffre(o);
  await p.mouse.move(2, 710); await dormir(0.4);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_cv_2_objectif.png' });
  await o.cliquer(p.locator('#btnSuivantNavigation'), 500); await dormir(2.0);
  await C.panneauExperienceDebut(o);
  await C.panneauExperienceFin(o);
  await C.identite(o);
  await o.cliquer(p.locator('#btnSuivantNavigation'), 500); await dormir(2.5);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.mouse.move(2, 710); await dormir(0.6);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_cv_3_parcours.png' });
  console.log('capturé i_cv_3_parcours');
  await o.cliquer(p.locator('#btnSuivantNavigation'), 500); await dormir(2.5);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.mouse.move(2, 710); await dormir(0.6);
  await cacherCurseur(p); await p.screenshot({ path: OUT + 'i_cv_4_profil.png' });
  console.log('capturé i_cv_4_profil');
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  const quoi = process.argv[2] || 'modules';
  try { if (quoi === 'modules') { await modules(b); } else if (quoi === 'accueil') { await accueil(b); } else if (quoi === 'employeurs') { await employeurs(b); } else { await parcours(b); } } catch (e) { console.log('ERREUR', String(e).slice(0, 400)); }
  await b.close();
})();
