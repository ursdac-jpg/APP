/* ============================================================
   scripts/recette/essaiSimulations.js : suite de l'essai « vrai téléphone » (recette finale, axe 3, consigne 638) : ce que l'on peut SIMULER sans téléphone.
   Navigateur de test à la taille d'un téléphone (375 px, écran tactile), jamais un vrai appareil. Lancement (depuis la racine) : node scripts/recette/essaiSimulations.js
   Ce que l'essai joue :
     P  le PDF du CV (« Enregistrer en PDF ») et de la lettre : l'impression est déclenchée, le contenu imprimé est relevé, puis transformé en vrai PDF par le navigateur de test
        (fichier valide, au moins une page, le nom de la personne dedans). Ce que fait la visionneuse du téléphone avec ce fichier n'est PAS joué.
     A  l'aller chez l'assistant en ligne et le retour : le bouton ouvre un autre onglet (sans lien vers l'application), l'application reste intacte pendant l'absence,
        le retour (autre onglet fermé, application remise au premier plan) retrouve le travail et la page.
     D  le doigt : un vrai glissé tactile (événements tactiles du navigateur) sur la poignée d'une mission du CV en plein écran, vue normale puis vue agrandie :
        la mission change de place, la page ne défile pas à la place, et la taille de la poignée à l'écran est mesurée (44 px recommandés).
   Jamais chargé par l'application.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..', 'parcours', 'protocole') + path.sep;
const { ouvrirPage, pilote, Journal } = require(R + 'outils.js');
const aujourdhui = new Date().toISOString().slice(0, 10);
const lignes = [];
function noter(etat, texte) { lignes.push({ etat, texte }); console.log((etat === 'ok' ? 'ok    ' : etat === 'info' ? 'info  ' : 'ECART ') + texte); }

// Branche une vérification à chaque écran d'un parcours ; la vérification peut arrêter le parcours en levant 'STOP_ICI'.
function parcoursAvecRelais(o, a, relais) {
  const orig = a.verifier;
  a.verifier = async (x) => { const r = await orig(x); await relais(); return r; };
}

async function pdf() {
  const o = await ouvrirPage(375);
  const j = new Journal('simPdf'); const a = pilote(o.p, j);
  // Capture de l'impression : tout cadre auquel l'application accède voit sa fonction print remplacée par un relevé de son contenu.
  await o.p.evaluate(() => {
    window.__imprime = [];
    const patch = (w) => { try { if (w && !w.__patche) { w.__patche = true; w.print = function () { window.__imprime.push({ titre: document.title, html: '<!doctype html>' + w.document.documentElement.outerHTML }); }; } } catch (e) { /* tiers */ } };
    ['contentWindow', 'contentDocument'].forEach((nom) => {
      const d = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, nom); const g = d.get;
      Object.defineProperty(HTMLIFrameElement.prototype, nom, { configurable: true, get: function () { const v = g.call(this); try { patch(nom === 'contentWindow' ? v : v && v.defaultView); } catch (e) { /* rien */ } return v; } });
    });
    window.print = function () { window.__imprime.push({ titre: document.title, html: 'principal' }); };
  });
  const vus = { cv: false, lettre: false };
  const relais = async () => {
    for (const fmt of ['pdf-imprimer', 'pdf-lettre']) {
      const cle = fmt === 'pdf-imprimer' ? 'cv' : 'lettre';
      if (vus[cle]) { continue; }
      const present = await o.p.evaluate((f) => [].slice.call(document.querySelectorAll('[data-format-export="' + f + '"]')).some((x) => window.__P.visible(x)), fmt);
      if (!present) { continue; }
      vus[cle] = true;
      await o.p.evaluate(() => { window.__imprime.length = 0; });
      await o.p.evaluate((f) => { [].slice.call(document.querySelectorAll('[data-format-export="' + f + '"]')).filter((x) => window.__P.visible(x))[0].click(); }, fmt);
      await o.p.waitForFunction(() => window.__imprime.length > 0, null, { timeout: 15000 }).catch(() => null);
      const imp = await o.p.evaluate(() => window.__imprime.slice(0, 1));
      const nom = cle === 'cv' ? 'CV' : 'lettre';
      if (!imp.length || imp[0].html === 'principal' || imp[0].html.length < 2000) { noter('ECART', 'P le bouton « Enregistrer en PDF » du ' + nom + ' n’a lancé aucune impression d’un document (' + (imp.length ? imp[0].html.length + ' caractères' : 'rien') + ')'); continue; }
      const b2 = await chromium.launch(); const p2 = await b2.newPage();
      await p2.setContent(imp[0].html, { waitUntil: 'load' }); await p2.emulateMedia({ media: 'print' });
      const buf = await p2.pdf({ format: 'A4', printBackground: true });
      const texte = await p2.evaluate(() => document.body.innerText);
      await b2.close();
      const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      const valide = buf.slice(0, 5).toString() === '%PDF-' && buf.length > 3000;
      const nomVu = /Martin|Camille|Dupont|Durand/i.test(texte);
      fs.mkdirSync(path.join(__dirname, 'sorties', aujourdhui), { recursive: true });
      fs.writeFileSync(path.join(__dirname, 'sorties', aujourdhui, 'simulation_' + cle + '.pdf'), buf);
      noter(valide && pages >= 1 && nomVu ? 'ok' : 'ECART', 'P PDF du ' + nom + ' : impression déclenchée, document de ' + imp[0].html.length + ' caractères, PDF valide ' + valide + ' (' + buf.length + ' octets, ' + pages + ' page(s)), nom de la personne dedans : ' + nomVu + ', titre du fichier proposé : « ' + (imp[0].titre || '').slice(0, 60) + ' »');
    }
    if (vus.cv && vus.lettre) { throw new Error('STOP_ICI'); }
  };
  parcoursAvecRelais(o, a, relais);
  for (const nom of ['creerAlaMain', 'lettreRapide']) {
    if (vus.cv && vus.lettre) { break; }
    try { await require(R + nom + '.js').jouer(a, j); } catch (e) { if (!/STOP_ICI/.test(e.message)) { noter('info', 'parcours ' + nom + ' arrêté tôt : ' + e.message.slice(0, 80)); } }
  }
  if (!vus.cv) { noter('ECART', 'P aucun bouton « Enregistrer en PDF » du CV rencontré dans les parcours joués'); }
  if (!vus.lettre) { noter('info', 'P aucun bouton « Enregistrer en PDF » de la lettre rencontré dans les parcours joués'); }
  await o.b.close();
}

async function assistant() {
  const o = await ouvrirPage(375);
  const j = new Journal('simAssistant'); const a = pilote(o.p, j);
  let fait = false;
  await o.p.evaluate(() => { window.__openReel = window.open.bind(window); });   // les parcours remplacent window.open par un leurre : ici on veut le vrai
  const relais = async () => {
    if (fait) { return; }
    const info = await o.p.evaluate(() => {
      const re = /(ouvrir|rouvrir|aller)\b.*(ChatGPT|Gemini|Mistral|Claude|Copilot|DeepSeek|Perplexity)|^(ChatGPT|Gemini|Mistral|Claude|Copilot|DeepSeek|Perplexity)$/i;
      const b = [].slice.call(document.querySelectorAll('#app button, #app a')).filter((x) => window.__P.visible(x) && re.test((x.innerText || '').trim()))[0];
      if (!b) { return null; }
      b.setAttribute('data-essai-assistant', '1');
      return { libelle: (b.innerText || '').trim().slice(0, 50), hash: location.hash, nom: (dossier.identite && dossier.identite.nom) || '', taille: JSON.stringify(dossier).length };
    });
    if (!info) { return; }
    fait = true;
    await o.p.evaluate(() => { window.open = window.__openReel; });
    // Le bouton mène d'abord à l'écran d'attente (« Ouvrir maintenant ») ; l'ouverture automatique ou ce bouton ouvre l'onglet de l'assistant.
    const attente = o.p.context().waitForEvent('page', { timeout: 14000 }).catch(() => null);
    await o.p.locator('[data-essai-assistant]').first().click({ timeout: 5000 });   // vrai clic (geste de la personne) : un clic de script ferait bloquer l'ouverture de l'onglet
    // Parcours réel : le bouton de l'assistant, la fenêtre d'avertissement (« Ctrl+V »), l'écran d'attente avec « Ouvrir maintenant ».
    await o.p.waitForTimeout(1200);
    const etat = () => o.p.evaluate(() => ({ valider: !!document.getElementById('validerAssistantIABtn'), maintenant: !!document.getElementById('btnContinuerMaintenantIA'), hash: location.hash, fen: !!document.querySelector('.fenetre-erip-boite') }));
    if (process.env.DEBUG) { console.log('1', JSON.stringify(await etat())); }
    await o.p.locator('#validerAssistantIABtn').click({ timeout: 4000 }).catch(() => null);
    await o.p.waitForTimeout(800);
    if (process.env.DEBUG) { console.log('2', JSON.stringify(await etat())); }
    const rc = await o.p.locator('#btnContinuerMaintenantIA').click({ timeout: 4000 }).then(() => 'clic réel fait', (e) => 'échec : ' + e.message.slice(0, 150));
    if (process.env.DEBUG) { console.log('maintenant :', rc, JSON.stringify(await etat()), o.p.context().pages().length + ' onglet(s)'); await o.p.waitForTimeout(2500); console.log('phase', await o.p.evaluate(() => (typeof _etatTransitionIA !== 'undefined' && _etatTransitionIA) ? _etatTransitionIA.phase : 'aucune'), 'bloque:', await o.p.evaluate(() => !!document.getElementById('btnOuvrirBloqueIA')), o.p.context().pages().length + ' onglet(s)'); }
    const popup = await attente;
    if (!popup && process.env.DEBUG) { console.log(JSON.stringify(await o.p.evaluate(() => ({ hash: location.hash, h1: ((document.querySelector('#app h1, #app h2') || {}).innerText || '').slice(0, 60), boutons: [].slice.call(document.querySelectorAll('button, a')).filter((x) => window.__P.visible(x)).map((x) => (x.innerText || '').trim().slice(0, 40)).slice(0, 15), pages: 0 })))); }
    if (!popup) { noter('ECART', 'A « ' + info.libelle + ' » n’ouvre aucun autre onglet (page ' + info.hash + ')'); throw new Error('STOP_ICI'); }
    const lienVersApp = await popup.evaluate(() => { try { return !!window.opener; } catch (e) { return false; } }).catch(() => false);
    noter(!lienVersApp ? 'ok' : 'ECART', 'A « ' + info.libelle + ' » ouvre un autre onglet (l’adresse n’est pas jointe depuis le poste de test), sans lien vers l’application : ' + !lienVersApp);
    // L'utilisateur est parti : l'application passe en arrière-plan quelques secondes ; puis il revient, l'autre onglet fermé.
    await popup.bringToFront(); await o.p.waitForTimeout(3000);
    await popup.close(); await o.p.bringToFront(); await o.p.waitForTimeout(1200);
    const apres = await o.p.evaluate(() => ({ hash: location.hash, nom: (dossier.identite && dossier.identite.nom) || '', taille: JSON.stringify(dossier).length, titre: ((document.querySelector('#app h1, #app h2') || {}).innerText || '').trim().slice(0, 50) }));
    noter(apres.nom === info.nom && apres.taille >= info.taille - 5 ? 'ok' : 'ECART', 'A retour de l’assistant : le travail est intact (nom « ' + apres.nom + ' », ' + apres.taille + ' caractères pour ' + info.taille + ' avant), page ' + apres.hash + ' (avant ' + info.hash + ')');
    throw new Error('STOP_ICI');
  };
  parcoursAvecRelais(o, a, relais);
  for (const nom of ['lettreRapide', 'ficheRapide', 'creerAssistant']) {
    if (fait) { break; }
    try { await require(R + nom + '.js').jouer(a, j); } catch (e) { if (!/STOP_ICI/.test(e.message)) { noter('info', 'parcours ' + nom + ' arrêté tôt : ' + e.message.slice(0, 80)); } }
  }
  if (!fait) { noter('ECART', 'A aucun bouton d’ouverture de l’assistant rencontré dans les parcours joués'); }
  await o.b.close();
}

async function doigt(agrandi) {
  const o = await ouvrirPage(375);
  const j = new Journal('simDoigt'); const a = pilote(o.p, j);
  const orig = a.verifier;
  a.verifier = async (x) => {
    const r = await orig(x);
    const ok = await o.p.evaluate(() => location.hash === '#resultats' && [].slice.call(document.querySelectorAll('button')).some((b) => window.__P.visible(b) && /Aperçu en plein écran|Voir en grand/i.test(b.innerText)));
    if (ok) { throw new Error('STOP_ICI'); }
    return r;
  };
  try { await require(R + 'creerAssistant.js').jouer(a, j); } catch (e) { if (!/STOP_ICI/.test(e.message)) { noter('info', 'parcours arrêté tôt : ' + e.message.slice(0, 80)); } }
  const vue = agrandi ? 'vue agrandie' : 'vue normale';
  try {
    await o.p.evaluate(() => { [].slice.call(document.querySelectorAll('button')).filter((b) => window.__P.visible(b) && /Aperçu en plein écran|Voir en grand/i.test(b.innerText))[0].click(); });
    await o.p.waitForTimeout(2500);
    if (agrandi) { await o.p.evaluate(() => document.getElementById('mqAgrandir').click()); await o.p.waitForTimeout(1500); }
    // « Voir en grand » ouvre d'abord l'aperçu en lecture : comme une personne, passer par « Plus d'options » avant « Déplacer ».
    await o.p.evaluate(() => { const b = document.getElementById('mqPlusOptions'); if (b && window.__P.visible(b)) { b.click(); } }); await o.p.waitForTimeout(1200);
    await o.p.evaluate(() => { const b = document.getElementById('mqTDeplacer'); b.scrollIntoView({ block: 'center' }); b.click(); });
    await o.p.waitForTimeout(1200);
    const cdp = await o.p.context().newCDPSession(o.p);
    const lire = () => o.p.evaluate(() => { const f = document.getElementById('mqFrame'); const d = f.contentDocument; return { scroll: window.scrollY, texte: d.body.innerText.replace(/\s+/g, ' '), poi: (function () { const m = [].slice.call(d.querySelectorAll('.mq-poi-m')); const g = m.map((p) => p.parentElement.parentElement).find((x) => x.querySelectorAll('.mq-poi-m').length >= 2); return g ? [].slice.call(g.querySelectorAll('.mq-poi-m')) : []; }()).map((p) => { const r = p.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }), fr: (() => { const q = f.getBoundingClientRect(); return [q.left, q.top, q.width / f.offsetWidth]; })() }; });
    let avant = await lire();
    if (avant.poi.length < 2) { noter('ECART', 'D ' + vue + ' : moins de deux poignées de mission trouvées (' + avant.poi.length + ')'); await o.b.close(); return; }
    await o.p.evaluate(() => { document.getElementById('mqFrame').contentDocument.querySelector('.mq-poi-m').scrollIntoView({ block: 'center' }); }); await o.p.waitForTimeout(500);
    avant = await lire();
    const [fl, ft, ech] = avant.fr; const p0 = avant.poi[0]; const p2 = avant.poi[avant.poi.length - 1];
    const x0 = fl + p0[0] * ech, y0 = ft + p0[1] * ech, x1 = fl + p2[0] * ech, y1 = ft + p2[1] * ech + 20;
    const cote = Math.min(p0[2], p0[3]) * ech;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 12, y: y0 + (y1 - y0) * i / 12 }] }); await o.p.waitForTimeout(40); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await o.p.waitForTimeout(800);
    const apres = await lire();
    noter(apres.texte !== avant.texte && apres.scroll === avant.scroll ? 'ok' : 'ECART', 'D ' + vue + ' : glissé au doigt d’une mission, la mission change de place : ' + (apres.texte !== avant.texte) + ', la page ne défile pas à la place : ' + (apres.scroll === avant.scroll));
    noter(cote >= 44 ? 'ok' : 'info', 'D ' + vue + ' : taille de la poignée à l’écran : ' + cote.toFixed(1) + ' px de côté (44 px recommandés pour un doigt)');
  } catch (e) { noter('ECART', 'D ' + vue + ' : ' + e.message.slice(0, 120)); }
  await o.b.close();
}

(async () => {
  for (const [nom, f] of [['PDF', pdf], ['assistant', assistant], ['doigt normal', () => doigt(false)], ['doigt agrandi', () => doigt(true)]].filter((x) => !process.env.SEULEMENT || x[0].indexOf(process.env.SEULEMENT) === 0)) {
    try { await f(); } catch (e) { noter('ECART', nom + ' : plantage de l’essai : ' + e.message.slice(0, 120)); }
  }
  const ecarts = lignes.filter((l) => l.etat === 'ECART').length;
  console.log('\nVerdict essais simulés : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE'));
  fs.mkdirSync(path.join(__dirname, 'sorties', aujourdhui), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'sorties', aujourdhui, 'simulations.json'), JSON.stringify(lignes, null, 1));
})();
