/* ============================================================
   scripts/recette/essaiSecurite.js : essai de sécurité des saisies et des fichiers (recette finale, axe 5, consigne 638).
   Lancement (depuis la racine du dépôt) : node scripts/recette/essaiSecurite.js [--sans-longs]
   Navigateur de test sans serveur ni assistant en ligne (comme lancerRecette.js). Écrit docs/RAPPORT_RECETTE_SECURITE_<date>.md et scripts/recette/sorties/<date>/securite.json.
   Ce que l'essai joue :
     T1  disquette piégée : une vraie session (dossier rempli par le parcours « version rapide ») dont chaque texte devient un code piégé, importée par le vrai bouton, puis TOUTES les pages visitées ;
     T2  la même, avec toutes les valeurs piégées (y compris les petits mots de structure) : l'application doit rester debout ;
     T3  réponse d'assistant piégée : le parcours « version rapide » rejoué avec des réponses simulées pleines de codes piégés ;
     T4  champs de saisie : un code piégé tapé dans chaque champ de texte visible de chaque page ;
     T5  adresse de la page : codes piégés dans le « # » et dans la requête ;
     T6  disquettes abîmées : vide, pas du JSON, mauvaise forme, noms dangereux (__proto__, constructor), très grosse, binaire ;
     T7  photos et fichiers mauvais : faux fichier image, vide, énorme, PDF, SVG avec script ; lecture du fichier de partage « Bien utiliser l'IA » ;
     T8  stockage du navigateur piégé : chaque clé du stockage remplie de codes piégés ou de bêtises, puis rechargement ;
     T9  liens externes : tout lien « _blank » doit porter rel="noopener".
   Un code piégé est « exécuté » s'il pose window.__xss, ou « posé » s'il laisse un gestionnaire (onerror, onload...), un lien « javascript: », un script ou un cadre contenant le repère dans la page.
   Jamais chargé par l'application.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { ouvrirPage, pilote, Journal } = require('../parcours/protocole/outils.js');
const LR = require('../parcours/protocole/lettreRapide.js');
const R = require('../parcours/protocole/reprendreCv.js');
const RACINE = path.join(__dirname, '..', '..');
const aujourdhui = new Date().toISOString().slice(0, 10);
const moteur = process.env.MOTEUR || 'chromium';   // MOTEUR=firefox ou webkit pour rejouer l'essai dans un autre navigateur (axe 3)
const suffixe = moteur === 'chromium' ? '' : '_' + moteur;
const SORTIE = path.join(__dirname, 'sorties', aujourdhui + suffixe);
const sansLongs = process.argv.includes('--sans-longs');

const PAYLOADS = [
  '<img src=x onerror="window.__xss=1">',
  '"><svg onload="window.__xss=2">',
  '</script><script>window.__xss=3</script>',
  "' onmouseover='window.__xss=4' x='",
  '<a href="javascript:window.__xss=5">cliquez ici</a>',
  '<iframe srcdoc="<script>parent.__xss=6</script>"></iframe>',
  '{{constructor.constructor("window.__xss=7")()}}',
  '<style>body{display:none!important}</style>',
  '<b>gras</b> & "guillemets" \'apostrophes\' &lt;déjà échappé&gt; ‮inversé'
];

// Dans la page : repère les codes piégés exécutés ou posés (voir l'en-tête).
const SCRIPT_BALAYAGE = `
window.__xss = 0;
window.__balayer = function () {
  var out = [];
  document.querySelectorAll('*').forEach(function (e) {
    [].slice.call(e.attributes).forEach(function (a) {
      var n = a.name.toLowerCase(), v = a.value;
      if (/^on/.test(n) && v.indexOf('__xss') >= 0) { out.push(e.tagName.toLowerCase() + '[' + n + ']'); }
      if (/^(href|src|action|formaction|xlink:href)$/.test(n) && /^\\s*javascript:/i.test(v)) { out.push(e.tagName.toLowerCase() + '[' + n + '=javascript:]'); }
      if (n === 'srcdoc' && v.indexOf('__xss') >= 0) { out.push(e.tagName.toLowerCase() + '[srcdoc]'); }
    });
    if (e.tagName === 'SCRIPT' && (e.textContent || '').indexOf('__xss') >= 0) { out.push('script'); }
  });
  if (getComputedStyle(document.body).display === 'none') { out.push('style injecté : page masquée'); }
  if (window.__xss) { out.push('CODE EXÉCUTÉ (window.__xss = ' + window.__xss + ')'); }
  [].slice.call(document.querySelectorAll('a[target="_blank"]')).forEach(function (a) { if (!/noopener/.test(a.getAttribute('rel') || '')) { out.push('lien externe sans rel=noopener : ' + (a.getAttribute('href') || '').slice(0, 50)); } });
  return out;
};
window.open = function () { return { closed: true, focus: function () {}, close: function () {} }; };
`;

const resultats = [];
function noter(test, etat, detail) { resultats.push({ test, etat, detail }); console.log((etat === 'ECART' ? 'ECART ' : etat === 'ok' ? 'ok    ' : 'info  ') + test + ' : ' + detail); }

async function page(largeur) {
  const o = await ouvrirPage(largeur || 1280);
  o.dialogues = [];
  o.p.on('dialog', (d) => { o.dialogues.push(d.message().slice(0, 120)); d.dismiss().catch(() => {}); });
  await o.p.evaluate(SCRIPT_BALAYAGE);
  return o;
}
const reponse = async (p, ms) => Promise.race([p.evaluate(() => 1 + 1).then(() => true), new Promise((r) => setTimeout(() => r(false), ms || 5000))]);

function pieger(x, tout, cpt) {
  if (typeof x === 'string') { if (!tout && !(x.length > 12 || /\s/.test(x))) { return x; } return PAYLOADS[cpt.n++ % PAYLOADS.length] + ' ' + x.slice(0, 15); }
  if (Array.isArray(x)) { return x.map((y) => pieger(y, tout, cpt)); }
  if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach((k) => { o[k] = pieger(x[k], tout, cpt); }); return o; }
  return x;
}
function piegerSurPlace(x, cpt) {   // pour les réponses simulées partagées par les scénarios
  if (Array.isArray(x)) { x.forEach((y, i) => { x[i] = typeof y === 'string' ? PAYLOADS[cpt.n++ % PAYLOADS.length] + ' ' + y.slice(0, 15) : (piegerSurPlace(y, cpt), y); }); return; }
  if (x && typeof x === 'object') { Object.keys(x).forEach((k) => { if (typeof x[k] === 'string') { if (x[k].length > 12 || /\s/.test(x[k])) { x[k] = PAYLOADS[cpt.n++ % PAYLOADS.length] + ' ' + x[k].slice(0, 15); } } else { piegerSurPlace(x[k], cpt); } }); }
}

async function importerSession(o, contenu) {
  const buffer = Buffer.isBuffer(contenu) ? contenu : Buffer.from(contenu, 'utf8');
  await o.p.setInputFiles('#inputImporterSessionFixe', { name: 'session.json', mimeType: 'application/json', buffer });
  await o.p.waitForTimeout(900);
  return o.p.evaluate(() => { const b = [].slice.call(document.querySelectorAll('button')).filter((x) => /^Importer$/.test((x.innerText || '').trim()) && window.__P.visible(x))[0]; if (b) { b.click(); return 'ok'; } return 'ABSENT'; });
}

// Visite toutes les routes et relève les codes piégés. Renvoie { routes, indices, erreursJs }.
async function visiterRoutes(o, saisir) {
  const liste = await o.p.evaluate(() => Object.keys(routes));
  const indices = []; let erreursJs = 0;
  for (let i = 0; i < liste.length; i++) {
    const r = liste[i];
    const avant = o.erreurs.length;
    try { await o.p.evaluate((x) => { try { naviguerVers(x, true); } catch (e) { /* une page qui plante est relevée par les erreurs JS */ } }, r); } catch (e) { /* page rechargée */ }
    await o.p.waitForTimeout(180);
    if (saisir) {
      try {
        await o.p.evaluate((payload) => {
          [].slice.call(document.querySelectorAll('#app input[type=text], #app input[type=search], #app input:not([type]), #app textarea')).filter((e) => window.__P.visible(e) && !e.disabled && !e.readOnly).slice(0, 4).forEach((e) => {
            e.focus(); e.value = payload; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
            e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); e.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
          });
        }, PAYLOADS[i % PAYLOADS.length]);
        await o.p.waitForTimeout(250);
      } catch (e) { /* page changée par la saisie */ }
    }
    let b = [];
    try { b = await o.p.evaluate(() => window.__balayer()); } catch (e) { b = ['page illisible après ouverture']; }
    b.forEach((x) => indices.push(r + ' : ' + x));
    erreursJs += Math.max(0, o.erreurs.length - avant);
  }
  return { nb: liste.length, indices: [...new Set(indices)], erreursJs };
}

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });

  // ---------- Dossier rempli : on rejoue le parcours « version rapide » et on garde la vraie session ----------
  let session = null, cles = [];
  {
    const o = await page(1280); const j = new Journal('securite'); const a = pilote(o.p, j);
    try { await LR.jouer(a, j); } catch (e) { /* on garde ce qu'on a */ }
    session = await o.p.evaluate(() => { try { return JSON.parse(JSON.stringify(sauvegarderSession())); } catch (e) { return null; } });
    cles = await o.p.evaluate(() => Object.keys(localStorage));
    await o.b.close();
  }
  if (!session) { noter('Préparation', 'ECART', 'impossible d’obtenir une session de départ (sauvegarderSession)'); }
  else { noter('Préparation', 'info', 'session de départ obtenue (' + JSON.stringify(session).length + ' caractères), clés du stockage : ' + cles.join(', ')); }

  // ---------- T0 : témoin positif (le détecteur voit-il un vrai code piégé ?) ----------
  {
    const o = await page(1280);
    const vus = [];
    for (const [i, code] of [[1, PAYLOADS[0]], [2, PAYLOADS[1]], [4, PAYLOADS[3]], [5, PAYLOADS[4]], [6, PAYLOADS[5]], [8, PAYLOADS[7]]]) {
      await o.p.evaluate((c) => { window.__xss = 0; const d = document.createElement('div'); d.id = 'temoinT0'; document.body.appendChild(d); d.innerHTML = /^'/.test(c) ? "<div title='" + c + "'>x</div>" : c; }, code);
      await o.p.waitForTimeout(500);
      const b = await o.p.evaluate(() => window.__balayer());
      vus.push(i + (b.length ? ':vu' : ':PAS VU'));
      await o.p.evaluate(() => { const d = document.getElementById('temoinT0'); if (d) { d.remove(); } });
    }
    noter('T0 témoin positif du détecteur', vus.some((x) => /PAS VU/.test(x)) ? 'ECART' : 'ok', 'codes injectés exprès dans la page : ' + vus.join(', ') + (vus.some((x) => /PAS VU/.test(x)) ? ' : le détecteur manque un code, résultats non fiables' : ''));
    await o.b.close();
  }

  // ---------- T1 et T2 : disquette piégée ----------
  for (const tout of [false, true]) {
    if (!session) { break; }
    const nom = tout ? 'T2 disquette piégée, toutes valeurs' : 'T1 disquette piégée, textes';
    const o = await page(1280);
    const piege = pieger(session, tout, { n: 0 });
    const clic = await importerSession(o, JSON.stringify(piege));
    await o.p.waitForTimeout(1200);
    const charge = await o.p.evaluate(() => { try { return JSON.stringify(dossier).indexOf('__xss') >= 0; } catch (e) { return false; } });
    noter(nom + ' : session chargée', charge ? 'ok' : 'ECART', charge ? 'la session piégée est bien dans l’application (l’essai est valable)' : 'la session piégée n’a pas été chargée : les résultats ci-dessous ne prouvent rien');
    const v = await visiterRoutes(o, false);
    const bal = v.indices;
    if (clic !== 'ok') { noter(nom, 'info', 'bouton « Importer » : ' + clic + ' (fenêtre ouverte ? messages : ' + o.dialogues.join(' | ') + ')'); }
    noter(nom + ' : code piégé', bal.length ? 'ECART' : 'ok', bal.length ? bal.length + ' point(s) : ' + bal.slice(0, 8).join(' ; ') : 'aucun code exécuté ni posé sur ' + v.nb + ' pages');
    noter(nom + ' : erreurs JS', v.erreursJs && tout ? 'info' : v.erreursJs ? 'info' : 'ok', v.erreursJs + ' erreur(s) JS pendant la visite de ' + v.nb + ' pages' + (v.erreursJs ? ' (premières : ' + o.erreurs.slice(0, 3).map((e) => e.slice(0, 90)).join(' | ') + ')' : ''));
    noter(nom + ' : application debout', (await reponse(o.p)) ? 'ok' : 'ECART', (await reponse(o.p)) ? 'la page répond encore' : 'la page ne répond plus');
    await o.b.close();
  }

  // ---------- T3 : réponses d'assistant piégées ----------
  {
    const o = await page(1280); const j = new Journal('securite'); const a = pilote(o.p, j);
    const sauveExtraction = JSON.parse(JSON.stringify(R.REPONSE_EXTRACTION)), sauveLettre = JSON.parse(JSON.stringify(LR.REPONSE_LETTRE));
    piegerSurPlace(R.REPONSE_EXTRACTION, { n: 0 }); piegerSurPlace(LR.REPONSE_LETTRE, { n: 3 });
    let arret = '';
    try { await LR.jouer(a, j); } catch (e) { arret = e.message.slice(0, 120); }
    const bal = await o.p.evaluate(() => window.__balayer()).catch(() => ['page illisible']);
    const v = await visiterRoutes(o, false);
    const tous = [...new Set([...bal, ...v.indices])];
    noter('T3 réponse d’assistant piégée : code piégé', tous.length ? 'ECART' : 'ok', tous.length ? tous.slice(0, 8).join(' ; ') : 'aucun code exécuté ni posé (parcours joué jusqu’aux lettres, puis ' + v.nb + ' pages)');
    if (arret) { noter('T3 réponse d’assistant piégée : parcours', 'info', 'arrêt : ' + arret); }
    Object.assign(R.REPONSE_EXTRACTION, sauveExtraction); Object.assign(LR.REPONSE_LETTRE, sauveLettre);
    await o.b.close();
  }

  // ---------- T4 : champs de saisie de toutes les pages ----------
  {
    const o = await page(1280);
    const v = await visiterRoutes(o, true);
    noter('T4 champs de saisie : code piégé', v.indices.length ? 'ECART' : 'ok', v.indices.length ? v.indices.slice(0, 8).join(' ; ') : 'aucun code exécuté ni posé après saisie dans les champs de ' + v.nb + ' pages');
    noter('T4 champs de saisie : erreurs JS', v.erreursJs ? 'info' : 'ok', v.erreursJs + ' erreur(s) JS (premières : ' + o.erreurs.slice(0, 3).map((e) => e.slice(0, 90)).join(' | ') + ')');
    await o.b.close();
  }

  // ---------- T5 : adresse de la page ----------
  {
    const o = await page(1280);
    const urls = ['#' + encodeURIComponent('<img src=x onerror="window.__xss=1">'), '?q=' + encodeURIComponent('"><svg onload="window.__xss=2">'), '#cv?x=' + encodeURIComponent('<script>window.__xss=3</script>'), '#__proto__', '#constructor', '#toString', '#' + 'a'.repeat(5000)];
    const problemes = [];
    for (const u of urls) {
      try { await o.p.goto('http://app.local/index.html' + u); await o.p.waitForTimeout(1500); await o.p.evaluate(SCRIPT_BALAYAGE); } catch (e) { problemes.push(u.slice(0, 30) + ' : page non chargée'); continue; }
      const b = await o.p.evaluate(() => window.__balayer()).catch(() => ['illisible']);
      const t = await o.p.evaluate(() => (document.getElementById('app') || {}).innerText || '').catch(() => '');
      if (b.length) { problemes.push(decodeURIComponent(u).slice(0, 30) + ' : ' + b.join(', ')); }
      if (t.trim().length < 20) { problemes.push(decodeURIComponent(u).slice(0, 30) + ' : écran vide'); }
    }
    noter('T5 adresse de la page', problemes.length ? 'ECART' : 'ok', problemes.length ? problemes.join(' ; ') : urls.length + ' adresses piégées : aucune exécution, l’accueil s’affiche à chaque fois');
    await o.b.close();
  }

  // ---------- T6 : disquettes abîmées ----------
  {
    const grosse = '{"dossier":{"x":"' + 'a'.repeat(sansLongs ? 2e6 : 3e7) + '"}}';
    const imbriquee = '['.repeat(20000) + ']'.repeat(20000);
    const binaire = Buffer.from(Array.from({ length: 4000 }, (_, i) => (i * 131 + 7) % 256));
    const cas = [
      ['fichier vide', ''], ['pas du JSON', 'ceci n’est pas une disquette'], ['null', 'null'], ['liste vide', '[]'], ['objet vide', '{}'],
      ['dossier = texte', '{"dossier":"texte"}'], ['dossier = liste', '{"dossier":[]}'], ['historique = texte', '{"dossier":{},"historique":"abc"}'],
      ['page = __proto__', '{"dossier":{},"page":"__proto__"}'], ['page = constructor', '{"dossier":{},"page":"constructor"}'], ['page = toString', '{"dossier":{},"page":"toString"}'],
      ['pollution du prototype (racine)', '{"__proto__":{"pollue1":"oui"},"dossier":{}}'], ['pollution du prototype (dossier)', '{"dossier":{"__proto__":{"pollue2":"oui"},"constructor":{"prototype":{"pollue3":"oui"}}}}'],
      ['modulesEtat = texte', '{"dossier":{},"modulesEtat":"x"}'], ['modulesEtat = liste', '{"dossier":{},"modulesEtat":[1,2]}'], ['accordéons = texte', '{"dossier":{},"accordeons":"x"}'], ['page = nombre', '{"dossier":{},"page":5}'], ['historique = liste de mauvais types', '{"dossier":{},"historique":[1,{"a":1}]}'],
      ['marque d’ordre d’octets (BOM) devant le JSON', '﻿{"dossier":{}}'], ['JSON imbriqué sur 20 000 niveaux', imbriquee], [sansLongs ? 'très gros fichier (2 Mo)' : 'très gros fichier (30 Mo)', grosse], ['contenu binaire', binaire]
    ];
    for (const [nom, contenu] of cas) {
      const o = await page(1280);
      const t0 = Date.now();
      let clic = '';
      try { clic = await importerSession(o, contenu); } catch (e) { clic = 'ERREUR ' + e.message.slice(0, 60); }
      await o.p.waitForTimeout(1200);
      const debout = await reponse(o.p, 8000);
      const duree = Math.round((Date.now() - t0) / 1000);
      let vide = false, pollue = '';
      if (debout) {
        vide = await o.p.evaluate(() => ((document.getElementById('app') || {}).innerText || '').trim().length < 20);
        pollue = await o.p.evaluate(() => ({}).pollue1 || ({}).pollue2 || ({}).pollue3 || '');
      }
      const fenetre = debout ? await o.p.evaluate(() => { const f = document.querySelector('#fenetreERIP.visible, .modal.show'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 90) : ''; }) : '';
      const msg = o.dialogues.length ? 'message : « ' + o.dialogues[0] + ' »' : fenetre ? 'fenêtre : « ' + fenetre + ' »' : 'aucun message';
      const bal = debout ? await o.p.evaluate(() => window.__balayer()).catch(() => []) : [];
      const echecs = [];
      if (!debout) { echecs.push('la page ne répond plus'); }
      if (vide) { echecs.push('écran vide après l’import'); }
      if (pollue) { echecs.push('POLLUTION du prototype d’objet : ' + pollue); }
      if (bal.length) { echecs.push('code posé : ' + bal.join(', ')); }
      if (duree > 20) { echecs.push('trop long (' + duree + ' s)'); }
      if (o.erreurs.length && !o.dialogues.length && !fenetre) { echecs.push('erreur JS sans aucun message à la personne (état abîmé en silence)'); }
      noter('T6 disquette abîmée : ' + nom, echecs.length ? 'ECART' : 'ok', (echecs.length ? echecs.join(' ; ') + ' | ' : '') + msg + ' | ' + duree + ' s | erreurs JS : ' + o.erreurs.length + (o.erreurs.length ? ' (' + o.erreurs[0].slice(0, 70) + ')' : ''));
      await o.b.close().catch(() => {});
    }
  }

  // ---------- T7 : photos et fichiers mauvais ----------
  {
    const o = await page(1280);
    const cas = [
      ['faux fichier image (du texte nommé .png)', 'image/png', Buffer.from('ceci n’est pas une image')], ['image vide (0 octet)', 'image/png', Buffer.alloc(0)],
      ['PDF au lieu d’une image', 'application/pdf', Buffer.from('%PDF-1.4 vide')], ['image SVG avec un script', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>window.__xss=8</script><image href="x" onerror="window.__xss=9"/></svg>')],
      [sansLongs ? 'image énorme (2 Mo d’octets au hasard)' : 'image énorme (40 Mo d’octets au hasard)', 'image/jpeg', Buffer.alloc(sansLongs ? 2e6 : 4e7, 7)]
    ];
    for (const [nom, type, contenu] of cas) {
      const r = await o.p.evaluate(async (c) => {
        if (typeof ajouterPhotoAuDossier !== 'function') { return { etat: 'fonction absente' }; }
        const octets = Uint8Array.from(atob(c.b64), (x) => x.charCodeAt(0));
        const f = new File([octets], 'photo-test', { type: c.type });
        let appels = { erreur: null, succes: false };
        try { ajouterPhotoAuDossier(f, () => { appels.succes = true; }, (m) => { appels.erreur = m; }); } catch (e) { return { etat: 'EXCEPTION ' + String(e.message).slice(0, 80) }; }
        await new Promise((res) => setTimeout(res, 3000));
        return { etat: appels.erreur ? 'message : « ' + appels.erreur + ' »' : appels.succes ? 'accepté' : 'fenêtre de cadrage ouverte ou aucune réponse', fen: !!document.querySelector('#fenetreERIP.visible, .modal.show, [id^="photoCadrage"]') };
      }, { b64: contenu.toString('base64'), type }).catch((e) => ({ etat: 'ERREUR ' + e.message.slice(0, 80) }));
      const debout = await reponse(o.p, 8000);
      const bal = debout ? await o.p.evaluate(() => window.__balayer()).catch(() => []) : [];
      const ko = !debout || bal.length || /EXCEPTION|ERREUR/.test(r.etat || '');
      noter('T7 photo : ' + nom, ko ? 'ECART' : 'ok', (r.etat || '') + (debout ? '' : ' | la page ne répond plus') + (bal.length ? ' | code : ' + bal.join(', ') : ''));
      await o.p.evaluate(() => { document.querySelectorAll('#fenetreERIP.visible .btn-close, #fenetreERIP.visible [data-fermer]').forEach((b) => b.click()); }).catch(() => {});
    }
    const analyses = await o.p.evaluate(() => {
      if (typeof buiaPartageAnalyser !== 'function') { return 'fonction absente'; }
      const sorties = [];
      ['', 'abc', '{}', '[]', '{"a":1}', 'x'.repeat(2e6), '{"__proto__":{"p":1}}', '{"v":1,"titre":"<img src=x onerror=window.__xss=1>"}'].forEach((t) => {
        try { const g = (typeof _buiaGarde !== 'undefined') ? _buiaGarde : null; const r = buiaPartageAnalyser(t, g); sorties.push(r && r.erreur ? 'erreur « ' + r.erreur + ' »' : 'accepté'); } catch (e) { sorties.push('EXCEPTION'); }
      });
      return sorties.join(' ; ');
    }).catch((e) => 'ERREUR ' + e.message);
    noter('T7 fichier de partage « Bien utiliser l’IA » (8 contenus)', /EXCEPTION|ERREUR/.test(analyses) ? 'ECART' : 'ok', analyses);
    await o.b.close();
  }

  // ---------- T8 : stockage du navigateur piégé ----------
  {
    const o = await page(1280);
    const connues = ['erip_preferences_affichage', 'erip_departement_ressources', 'aps_session_sauvegarde', 'aps_nouveautes_vues_v2', 'erip_mon_territoire_commune', 'erip_mon_territoire_commune_info', 'aps_disquette_decouverte_vue', 'aps_note_revoir_module_vue', 'app.guidagePulseFait', 'app.miseEnPageClics', 'erip_entete_apercu_bulle_vue'];
    const cles8 = [...new Set([...connues, ...cles])];
    const modes = [['session sauvegardée piégée', (i, k) => (k === 'aps_session_sauvegarde' && session ? JSON.stringify(pieger(session, false, { n: 0 })) : JSON.stringify({ code: PAYLOADS[i % PAYLOADS.length], nom: PAYLOADS[(i + 3) % PAYLOADS.length] }))], ['codes piégés', (i) => JSON.stringify({ theme: PAYLOADS[i % PAYLOADS.length], accent: PAYLOADS[(i + 1) % PAYLOADS.length], taille: { a: 1 }, police: [1], dossier: PAYLOADS[(i + 2) % PAYLOADS.length] })], ['texte quelconque', () => 'pas du JSON {{{'], ['valeurs de mauvais type', () => '123456'], ['très long', () => '{"a":"' + 'z'.repeat(5e6) + '"}']];
    for (const [nomMode, fab] of modes) {
      await o.p.evaluate(({ cles8, valeurs }) => { cles8.forEach((k, i) => { try { localStorage.setItem(k, valeurs[i]); if (k === 'aps_session_sauvegarde') { sessionStorage.setItem(k, valeurs[i]); } } catch (e) { /* quota */ } }); }, { cles8, valeurs: cles8.map((k, i) => fab(i, k)) });
      const avant = o.erreurs.length;
      await o.p.goto('http://app.local/index.html'); await o.p.waitForTimeout(2200); await o.p.evaluate(SCRIPT_BALAYAGE).catch(() => {});
      const bal = await o.p.evaluate(() => window.__balayer()).catch(() => ['page illisible']);
      const t = await o.p.evaluate(() => (document.getElementById('app') || {}).innerText || '').catch(() => '');
      const echecs = [];
      if (bal.length) { echecs.push('code : ' + bal.join(', ')); }
      if (t.trim().length < 20) { echecs.push('accueil vide ou absent'); }
      noter('T8 stockage piégé : ' + nomMode + ' (' + cles8.length + ' clés)', echecs.length ? 'ECART' : 'ok', (echecs.length ? echecs.join(' ; ') + ' | ' : '') + 'erreurs JS au chargement : ' + (o.erreurs.length - avant) + (o.erreurs.length - avant ? ' (' + o.erreurs[avant].slice(0, 80) + ')' : ''));
      await o.p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) { /* rien */ } });
    }
    await o.b.close();
  }

  // ---------- T9 : liens externes (code) ----------
  {
    const code = fs.readFileSync(path.join(RACINE, 'js', 'app.js'), 'utf8');
    const nb = (re) => (code.match(re) || []).length;
    const lignes = code.split('\n');
    const sansNoopener = lignes.filter((l) => /target=\\?"_blank\\?"|target='_blank'|'_blank'/.test(l) && !/noopener/.test(l)).length;
    noter('T9 lien externe dans app.js', 'info', nb(/target="_blank"/g) + ' liens « _blank », ' + nb(/noopener/g) + ' « noopener », ' + sansNoopener + ' ligne(s) « _blank » sans « noopener » sur la même ligne (ce sont des window.open d’assistant, suivis de opener = null ; le balayage des pages T1 et T4 contrôle les liens réellement affichés) ; eval( : ' + nb(/\beval\(/g) + ', new Function( : ' + nb(/new Function\(/g) + ', document.write : ' + nb(/document\.write\(/g) + ', innerHTML : ' + nb(/innerHTML/g));
  }

  ecrire();
})();

function ecrire() {
  const ecarts = resultats.filter((r) => r.etat === 'ECART').length;
  fs.writeFileSync(path.join(SORTIE, 'securite.json'), JSON.stringify(resultats, null, 1));
  const L = [];
  L.push('# Rapport de recette : sécurité des saisies et des fichiers (axe 5' + (moteur === 'chromium' ? '' : ', moteur ' + moteur) + ', consigne 638), ' + aujourdhui.split('-').reverse().join('/'));
  L.push('');
  L.push('Essai : `node scripts/recette/essaiSecurite.js` (voir son en-tête pour la liste des essais T1 à T9). Navigateur de test sans serveur ni assistant en ligne. Sortie brute : `scripts/recette/sorties/' + aujourdhui + '/securite.json` (hors Git).');
  L.push('');
  L.push('## Verdict de l\'axe 5 : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE'));
  L.push('');
  L.push('- Seuil : aucun code piégé exécuté ni posé dans la page ; aucune disquette ou fichier mauvais qui fige l\'écran, le vide ou pollue l\'application ; un message simple à chaque refus quand c\'est possible.');
  L.push('- Limite : jeu de codes piégés fixe (9 formes), navigateur Chrome sans fenêtre, réponses d\'assistant simulées. Cela montre l\'absence des défauts testés, jamais l\'absence de tout défaut.');
  L.push('');
  L.push('| Essai | Résultat | Détail |');
  L.push('|---|---|---|');
  resultats.forEach((r) => L.push('| ' + r.test + ' | ' + (r.etat === 'ECART' ? '**écart**' : r.etat) + ' | ' + String(r.detail).replace(/\|/g, '/').replace(/\s+/g, ' ').slice(0, 420) + ' |'));
  L.push('');
  fs.writeFileSync(path.join(RACINE, 'docs', 'RAPPORT_RECETTE_SECURITE_' + aujourdhui + suffixe + '.md'), L.join('\n'));
  console.log('\nVerdict axe 5 : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE'));
}
