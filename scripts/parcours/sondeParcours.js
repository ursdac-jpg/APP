/* scripts/parcours/sondeParcours.js (consigne 740 b). Usage : node scripts/parcours/sondeParcours.js <parcours> <index de la pastille courante> "pastille:Nom;retour;texte d un bouton" [largeur]. Jamais chargé par l’application. */
/* Joue un parcours jusqu'à l'écran voulu, puis exécute une suite d'actions en décrivant chaque écran. node sonde.js <parcours> <index barre> <actions séparées par ;> [largeur] */
const R = require('path').join(__dirname, 'protocole') + '/';
const { Journal, ouvrirPage, pilote } = require(R + 'outils.js');
(async () => {
  const [nom, index, actions, largeur] = process.argv.slice(2);
  const parcours = require(R + nom + '.js');
  const j = new Journal(nom); j.ko = () => {};
  const { b, p, erreurs } = await ouvrirPage(Number(largeur) || 1280);
  const a = pilote(p, j);
  const verifier = a.verifier; let fait = false;
  const decrire = (titre) => p.evaluate((t) => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const lib = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim();
    const barre = [...document.querySelectorAll('.barre-etapes-bilan .pastille-etape-action')].map((x) => (x.classList.contains('pastille-etape-action-courante') ? '[' + lib(x) + ']' : (x.tagName === 'A' ? lib(x) + '*' : lib(x)))).join(' ');
    const h = [...document.querySelectorAll('#app h1, #app h2')].filter(vis)[0];
    const btn = [...document.querySelectorAll('#app button, .barre-navigation-fixe button, #app summary')].filter(vis).map((x) => lib(x).slice(0, 38) + (x.disabled ? ' (grisé)' : '')).filter(Boolean);
    const ret = window.__P.boutonRetour();
    return t + '\n   ' + location.hash + ' « ' + (h ? lib(h) : '') + ' »\n   retour fait : ' + (ret ? ret.getAttribute('onclick') : 'aucun') + '\n   barre : ' + barre +'\n   boutons : ' + [...new Set(btn)].slice(0, 18).join(' ; ') + '\n   texte : ' + lib(document.getElementById('app')).slice(0, 260);
  }, titre);
  a.verifier = async (attendu) => {
    const e = await verifier(attendu);
    const idx = await p.evaluate(() => [...document.querySelectorAll('.barre-etapes-bilan .pastille-etape-action')].findIndex((x) => x.classList.contains('pastille-etape-action-courante')));
    if (!fait && idx === Number(index)) {
      fait = true;
      console.log(await decrire('DÉPART'));
      for (const act of actions.split(';').map((s) => s.trim()).filter(Boolean)) {
        const r = await p.evaluate(async (act) => {
          const att = (ms) => new Promise((r) => setTimeout(r, ms));
          const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
          let el = null;
          if (act.startsWith('pastille:')) { const n = act.slice(9); el = [...document.querySelectorAll('.barre-etapes-bilan a.pastille-etape-action')].find((x) => x.textContent.includes(n)); }
          else if (act === 'retour') { el = window.__P.boutonRetour(); }
          else if (act === 'precedent') { history.back(); await att(1500); return 'ok'; }
          else { el = [...document.querySelectorAll('#app button, .barre-navigation-fixe button, #app summary')].filter(vis).find((x) => new RegExp(act).test(x.innerText)); }
          if (!el) { return 'ABSENT'; }
          if (el.disabled) { return 'GRISÉ'; }
          el.click(); await att(1500); return 'ok';
        }, act);
        console.log(await decrire('APRÈS ' + act + ' (' + r + ')'));
      }
      throw new Error('__fin');
    }
    return e;
  };
  try { await parcours.jouer(a, j); } catch (e) { if (e.message !== '__fin') { console.log('arrêt : ' + e.message.slice(0, 200)); } }
  if (erreurs.length) { console.log('erreurs : ' + erreurs.slice(0, 3).join(' | ')); }
  await b.close();
})();
