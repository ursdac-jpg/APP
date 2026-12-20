/* Garde-fou « rangée de boutons du haut sur téléphone » (décision de Denis, 06/12/2026) : la roue, l'ampoule, la disquette, les Nouveautés et « Introduction » doivent tenir sur UNE ligne sans se
   recouvrir ; si l'espace manque (très petit écran, texte très grand), ils passent sur DEUX lignes, jamais l'un sur l'autre.
   Mesure, pour chaque largeur d'écran et chaque réglage d'affichage : les cadres des cinq boutons (visibles), leurs chevauchements, la sortie de l'écran, et le nombre de lignes.
   Utilisation : node scripts/rendu/balayageBoutonsHaut.js            (code de sortie 1 = au moins un chevauchement ou une sortie d'écran)
   Aucun serveur : les fichiers sont servis depuis le disque (scripts/parcours/lancerEssais.js). Jamais chargé par l'application. */
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
const { optionsTelephone, ETATS_AFFICHAGE, ATTRIBUTS_AFFICHAGE } = require('./mesureTelephone.js');

const LARGEURS = [320, 340, 350, 351, 360, 365, 366, 375, 385, 386, 390, 412, 480, 600];
ETATS_AFFICHAGE['texte grand'] = { 'data-taille': 'grand' };
const ETATS = ['normal', 'texte grand', 'texte très grand', 'PIRE CAS (sombre, très grand, serif, très aéré)'];
const IDS = ['btnPreferencesAffichage', 'btnAide', 'btnSessionTransfert', 'btnNouveautes', 'btnIntroduction', 'btnCarnet', 'flecheBoutonsGauche', 'flecheIntroduction', 'flecheBoutonsDroite'];

(async () => {
  const b = await chromium.launch();
  let defauts = 0;
  const lignes = [];
  for (const L of LARGEURS) {
    const p = await ouvrir(b, L, optionsTelephone(L));
    await p.goto('http://app.local/index.html');
    // Les boutons du haut se rangent seuls (consigne 1017) : on les garde tous sortis pour ce contrôle.
    await p.evaluate(() => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } });
    await p.waitForFunction(() => typeof naviguerVers !== 'undefined');
    await p.waitForTimeout(1200);
    for (const etat of ETATS) {
      await p.evaluate(([attrs, tous]) => { tous.forEach((a) => document.documentElement.removeAttribute(a)); Object.keys(attrs).forEach((k) => document.documentElement.setAttribute(k, attrs[k])); }, [ETATS_AFFICHAGE[etat], ATTRIBUTS_AFFICHAGE]);
      await p.waitForTimeout(250);
      const m = await p.evaluate((ids) => {
        const R = ids.map((i) => { const e = document.getElementById(i); if (!e) { return null; } const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') { return null; } const r = e.getBoundingClientRect(); return { id: i, g: r.left, d: r.right, h: r.top, b: r.bottom }; }).filter(Boolean);
        const chev = [];
        for (let a = 0; a < R.length; a++) { for (let c = a + 1; c < R.length; c++) { const A = R[a], B = R[c]; if (A.g < B.d - 0.5 && B.g < A.d - 0.5 && A.h < B.b - 0.5 && B.h < A.b - 0.5) { chev.push(A.id + ' / ' + B.id); } } }
        const sort = R.filter((r) => r.g < -0.5 || r.d > innerWidth + 0.5).map((r) => r.id);
        const tops = Array.from(new Set(R.map((r) => Math.round(r.h / 4))));
        return { n: R.length, chev, sort, lignes: tops.length, intro: R.filter((r) => r.id === 'btnIntroduction').map((r) => Math.round(r.g) + '-' + Math.round(r.d))[0] || '' };
      }, IDS);
      const ok = !m.chev.length && !m.sort.length;
      if (!ok) { defauts++; }
      lignes.push((ok ? 'ok      ' : 'DÉFAUT  ') + String(L).padStart(3) + ' px, ' + etat.slice(0, 22).padEnd(22) + ' : ' + m.n + ' boutons, ' + m.lignes + ' ligne(s), Introduction ' + m.intro + (m.chev.length ? ', se recouvrent : ' + m.chev.join(' ; ') : '') + (m.sort.length ? ', hors écran : ' + m.sort.join(', ') : ''));
    }
    await p.context().close();
  }
  await b.close();
  console.log(lignes.join('\n'));
  console.log(defauts ? defauts + ' défaut(s).' : 'Aucun défaut.');
  process.exit(defauts ? 1 : 0);
})();
