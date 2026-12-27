// Ampoule d'aide : sur chaque page, ouvre l'aide, puis montre chaque point proposé (« Me le montrer ») et vérifie
// que l'élément visé est bien à l'écran et que la bulle apparaît. Ordinateur puis téléphone.
// Usage : node scripts/essais_modules/ampoule.js
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
const PAGES = ['accueil', 'resultats', 'creer-cv', 'reprendre-cv', 'cv-mon-assistant-intro', 'preparer-lettre-entretien', 'co-lettre', 'prepa-entretien', 'employeurs-intro',
  'reperes', 'carnet', 'lexique', 'mes-competences-intro', 'ce-qui-compte-intro', 'bien-utiliser-ia-intro', 'bilan', 'regard-recruteur-intro', 'ats-intro', 'coherence-transversale',
  'les-aides-intro', 'les-aides', 'se-tenir-informe-intro', 'comprendre-le-cadre', 'comprendre-les-chiffres-intro', 'comprendre-les-chiffres', 'mon-territoire-intro', 'mon-territoire',
  'aide-decision-intro', 'un-cv-plusieurs-metiers-intro', 'comprendre-les-metiers-intro', 'nouveautes', 'introduction', 'decouverte'];
(async () => {
  const b = await chromium.launch();
  const d = process.env.ETAT ? require(process.env.ETAT).d : null;
  for (const largeur of [1366, 375]) {
    const p = await ouvrir(b, largeur);
    const erreurs = [];
    p.on('pageerror', (e) => erreurs.push(e.message.slice(0, 200)));
    for (const page of PAGES) {
      erreurs.length = 0;
      await p.goto('http://app.local/index.html', { timeout: 90000 }); await p.waitForFunction(() => typeof dossier !== 'undefined' && typeof naviguerVers === 'function', null, { timeout: 90000 }); await p.waitForTimeout(1200);
      await p.evaluate(([page, d]) => { if (d) { Object.assign(dossier, d); dossier.dernierDocumentPrepare = 'cv'; } naviguerVers(page); }, [page, d]);
      await p.waitForTimeout(1500);
      const info = await p.evaluate(() => ({ route: pageActuelle, ampoule: !!document.getElementById('btnAide') && document.getElementById('btnAide').getClientRects().length > 0 }));
      if (!info.ampoule) { console.log(largeur, page, '| pas d’ampoule visible (' + info.route + ')'); continue; }
      await p.evaluate(() => document.getElementById('btnAide').click()); await p.waitForTimeout(700);
      const n = await p.evaluate(() => ({ fenetre: !!document.querySelector('.fenetre-erip-boite'), points: typeof afEtapesPresentes === 'function' ? afEtapesPresentes().map((e) => e.titre) : [] }));
      const manques = [];
      for (let i = 0; i < n.points.length; i++) {
        const r = await p.evaluate(async (i) => {
          const att = (t) => new Promise((ok) => setTimeout(ok, t));
          if (!document.querySelector('.fenetre-erip-boite')) { document.getElementById('btnAide').click(); await att(600); }
          const etape = afEtapesPresentes()[i]; if (!etape) return 'disparu';
          if (typeof boutonsRepliablesPreparerVisite === 'function') boutonsRepliablesPreparerVisite();
          afMontrerUn(i); await att(1900);
          const bulle = document.getElementById('visiteGuideeTooltip');
          const cible = _aideCibleVisible(etape.selecteur);
          const ok = bulle && bulle.getClientRects().length && cible;
          const dansEcran = bulle && (() => { const r = bulle.getBoundingClientRect(); return r.right <= innerWidth + 2 && r.left >= -2 && r.top >= -2 && r.bottom <= innerHeight + 2; })();
          if (typeof terminerVisiteGuidee === 'function') terminerVisiteGuidee();
          await att(500);
          if (!ok) return cible ? 'pas de bulle' : 'élément non visible';
          return dansEcran ? '' : 'bulle hors écran';
        }, i);
        if (r) manques.push(n.points[i].replace(/<[^>]+>/g, '') + ' : ' + r);
      }
      console.log(largeur, page, '|', n.fenetre ? '' : 'PAS DE FENÊTRE', n.points.length, 'points', manques.length ? '| ' + manques.join(' ; ') : '', erreurs.length ? '| ERREURS ' + erreurs[0] : '');
    }
    await p.context().close();
  }
  await b.close();
})();
