/* Balayage « boutons qui se chevauchent » sur téléphone (consigne 722, 05/12/2026, demande de Denis).
   Ouvre chaque route de l'application dans un téléphone simulé (375 x 812, écran tactile) avec trois réglages d'affichage (normal, texte très grand, pire cas),
   fait défiler la page, et repère toute paire de boutons, liens ou champs dont les cadres se recouvrent réellement à l'écran :
     - deux éléments FIXES (boutons ronds du haut, Introduction, flèches, carnet, barre du bas...) : ce sont eux qui gênent en permanence ;
     - deux éléments dans la page (lignes de boutons qui passent mal à la ligne, boutons posés l'un sur l'autre).
   Un bouton fixe qui passe seulement par-dessus le contenu qui défile n'est PAS signalé (c'est le défilement normal). Les fenêtres de l'accueil (aide, affichage, nouveautés, disquette, carnet) sont aussi ouvertes.
   Utilisation : node scripts/rendu/balayageChevauchements.js [route1,route2] [--largeur=375] [--rapide]   (--rapide : un seul réglage, le pire cas ; --tous : tous les réglages d'affichage)
   Aucun serveur (fichiers lus sur le disque, voir scripts/parcours/lancerEssais.js). Jamais chargé par l'application. Code de sortie 0 = rien à signaler, 1 = au moins un chevauchement. */
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
const { optionsTelephone, ETATS_AFFICHAGE, ATTRIBUTS_AFFICHAGE, chevauchements } = require('./mesureTelephone.js');

const ARGS = process.argv.slice(2);
const LARGEUR = Number((ARGS.find((a) => /^--largeur=/.test(a)) || '--largeur=375').split('=')[1]);
const ROUTES_DEMANDEES = (ARGS.find((a) => !/^--/.test(a)) || '').split(',').filter(Boolean);
const PIRE = 'PIRE CAS (sombre, très grand, serif, très aéré)';
const ETATS = ARGS.indexOf('--rapide') !== -1 ? [PIRE] : (ARGS.indexOf('--tous') !== -1 ? Object.keys(ETATS_AFFICHAGE) : ['normal', 'texte très grand', PIRE]);
const FENETRES = [['#btnAide', 'aide'], ['#btnPreferencesAffichage', 'Mon affichage'], ['#btnNouveautes', 'nouveautés'], ['#btnSessionTransfert', 'disquette'], ['#btnCarnet', 'carnet'], ['#btnIntroduction', 'Introduction']];

const chercher = chevauchements;

const poser = (p, etat) => p.evaluate(([attrs, tous]) => { tous.forEach((a) => document.documentElement.removeAttribute(a)); Object.keys(attrs).forEach((k) => document.documentElement.setAttribute(k, attrs[k])); }, [ETATS_AFFICHAGE[etat], ATTRIBUTS_AFFICHAGE]);

(async () => {
  const b = await chromium.launch();
  const p = await ouvrir(b, LARGEUR, optionsTelephone(LARGEUR));
  const erreursPage = [];
  p.on('pageerror', (e) => erreursPage.push(e.message.slice(0, 140)));
  await p.goto('http://app.local/index.html');
  // Les boutons du haut se rangent seuls (consigne 1017) : on les garde tous sortis pour ce contrôle.
  await p.evaluate(() => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } });
  await p.waitForTimeout(3500);
  const routes = ROUTES_DEMANDEES.length ? ROUTES_DEMANDEES : await p.evaluate(() => Object.keys(routes));
  const groupes = {};
  let mesures = 0, impossibles = 0;
  const noter = (lieu, etat, liste) => liste.forEach((c) => { const k = (c.fixe ? 'FIXES' : 'DANS LA PAGE') + ' : ' + [c.a, c.b].sort().join('  /  '); const g = (groupes[k] = groupes[k] || { lieux: new Set(), etats: new Set(), max: 0 }); g.lieux.add(lieu); g.etats.add(etat); g.max = Math.max(g.max, c.w * c.h); });
  for (const etat of ETATS) {
    await poser(p, etat);
    for (const route of routes) {
      try {
        await p.evaluate((r) => { naviguerVers(r); window.scrollTo(0, 0); }, route);
        await p.waitForTimeout(450);
        const haut = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0, n = 0; y < haut && n < 8; y += 650, n++) {
          await p.evaluate((v) => window.scrollTo(0, v), y);
          await p.waitForTimeout(120);
          noter(route, etat, await p.evaluate(chercher)); mesures++;
        }
      } catch (e) { impossibles++; }
    }
    // Les fenêtres des boutons du haut, ouvertes depuis l'accueil.
    for (const [bouton, nomFen] of FENETRES) {
      try {
        await p.evaluate(() => { naviguerVers('accueil'); window.scrollTo(0, 0); }); await p.waitForTimeout(450);
        await p.click(bouton, { timeout: 2500 }); await p.waitForTimeout(900);
        noter('fenêtre « ' + nomFen + ' »', etat, await p.evaluate(chercher)); mesures++;
        await p.keyboard.press('Escape'); await p.waitForTimeout(250);
        await p.evaluate(() => { const f = document.getElementById('fenetreERIP'); if (f) { f.remove(); } const pa = document.getElementById('panneauPreferencesAffichage'); if (pa) { pa.hidden = true; } document.querySelectorAll('.visite-guidee-backdrop, .visite-guidee-spot, .visite-guidee-tooltip').forEach((e) => e.remove()); });
      } catch (e) { impossibles++; }
    }
  }
  await b.close();
  const cles = Object.keys(groupes).sort((x, y) => groupes[y].lieux.size - groupes[x].lieux.size);
  console.log('Téléphone ' + LARGEUR + ' px : ' + mesures + ' positions mesurées (' + routes.length + ' routes + ' + FENETRES.length + ' fenêtres, ' + ETATS.length + ' réglage(s) d\'affichage), ' + impossibles + ' non mesurables, ' + cles.length + ' chevauchement(s) distinct(s).');
  cles.forEach((k) => { const g = groupes[k]; console.log('\n - ' + k + '\n     ' + g.lieux.size + ' lieu(x), réglages : ' + [...g.etats].join(' ; ') + ' ; par exemple : ' + [...g.lieux].slice(0, 4).join(', ')); });
  if (erreursPage.length) { console.log('\nErreurs de page : ' + erreursPage.length + ' (' + erreursPage.slice(0, 2).join(' | ') + ')'); }
  process.exit(cles.length ? 1 : 0);
})();
