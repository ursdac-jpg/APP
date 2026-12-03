/* ============================================================
   scripts/recette/essaiTelephoneAuto.js : la partie de l'essai « vrai téléphone » (docs/ESSAI_TELEPHONE_2026-11-25.md) que l'on peut jouer sans téléphone
   (recette finale, axe 3, consigne 638). Navigateur de test à la taille d'un téléphone (375 px, écran tactile), jamais un vrai appareil.
   Lancement (depuis la racine du dépôt) : node scripts/recette/essaiTelephoneAuto.js    (MOTEUR=firefox ou webkit pour un autre moteur)
   Ce que l'essai joue :
     D1  la disquette : le vrai bouton « Sauvegarder ma session » donne un fichier ; le fichier est relu par le vrai bouton « Importer » ; le travail revient ;
     B3  les boutons « Copier » des écrans de la version rapide mettent bien un texte dans le presse-papiers ;
     D3  les boutons « Télécharger en Word » donnent un vrai fichier Word (début du fichier : « PK »).
   Ce qu'il ne peut PAS jouer : le clavier réel, le dépôt d'un texte copié dans une autre application, l'endroit où le téléphone range le fichier, l'ouverture d'un PDF,
   l'appareil photo, la rotation de l'écran, le retour depuis un autre onglet : cela reste à la main.
   Jamais chargé par l'application.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { ouvrirPage, pilote, Journal } = require('../parcours/protocole/outils.js');
const LR = require('../parcours/protocole/lettreRapide.js');

const moteur = process.env.MOTEUR || 'chromium';
const aujourdhui = new Date().toISOString().slice(0, 10);
const lignes = [];
function noter(etat, texte) { lignes.push({ etat, texte }); console.log((etat === 'ok' ? 'ok    ' : etat === 'info' ? 'info  ' : 'ECART ') + texte); }

(async () => {
  const o = await ouvrirPage(375);
  const j = new Journal('telephoneAuto'); const a = pilote(o.p, j);
  try { await o.p.context().grantPermissions(['clipboard-read', 'clipboard-write']); } catch (e) { /* Firefox et WebKit : pas de cette permission */ }
  try { await LR.jouer(a, j); } catch (e) { noter('info', 'le parcours « version rapide » s’est arrêté tôt : ' + e.message.slice(0, 80)); }
  const avant = await o.p.evaluate(() => { try { return { hash: location.hash, taille: JSON.stringify(dossier).length, nom: (dossier.identite && dossier.identite.nom) || '' }; } catch (e) { return null; } });
  noter(avant && avant.taille > 200 ? 'ok' : 'ECART', 'dossier de départ rempli par le parcours : ' + (avant ? avant.taille + ' caractères, nom « ' + avant.nom + ' », page ' + avant.hash : 'illisible'));

  // ---------- D1 : disquette, enregistrer puis relire ----------
  let fichier = null;
  try {
    await o.p.evaluate(() => { const b = document.getElementById('btnSessionTransfert'); if (b) { b.click(); } });
    await o.p.waitForTimeout(500);
    const vis = await o.p.evaluate(() => { const p = document.getElementById('panneauSessionTransfert'); return !!(p && !p.hidden && p.getBoundingClientRect().width > 0); });
    noter(vis ? 'ok' : 'ECART', 'D1 le panneau de la disquette s’ouvre au toucher sur téléphone');
    const attente = o.p.waitForEvent('download', { timeout: 8000 });
    const clic = await o.p.evaluate(() => { const b = [].slice.call(document.querySelectorAll('#panneauSessionTransfert button')).filter((x) => /Sauvegarder|Exporter|Enregistrer/i.test(x.innerText || '') && !x.disabled)[0]; if (b) { b.click(); return b.innerText.trim().slice(0, 50); } return null; });
    if (!clic) { noter('ECART', 'D1 aucun bouton d’enregistrement actif dans le panneau de la disquette'); }
    else {
      const dl = await attente;
      const chemin = await dl.path();
      fichier = fs.readFileSync(chemin, 'utf8');
      let json = null; try { json = JSON.parse(fichier); } catch (e) { /* mauvais JSON */ }
      noter(json && json.dossier && Array.isArray(json.historique) ? 'ok' : 'ECART', 'D1 « ' + clic + ' » donne le fichier « ' + dl.suggestedFilename() + ' » (' + fichier.length + ' caractères), JSON valide avec dossier et historique : ' + !!(json && json.dossier));
    }
  } catch (e) { noter('ECART', 'D1 enregistrement de la disquette : ' + e.message.slice(0, 120)); }

  if (fichier) {
    try {
      await o.p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) { /* rien */ } });
      await o.p.reload(); await o.p.waitForTimeout(3000);
      await o.p.addScriptTag({ content: require('../parcours/protocole/outils.js').SCRIPT_PAGE });
      await o.p.setInputFiles('#inputImporterSessionFixe', { name: 'session.json', mimeType: 'application/json', buffer: Buffer.from(fichier, 'utf8') });
      await o.p.waitForTimeout(900);
      const clic2 = await o.p.evaluate(() => { const b = [].slice.call(document.querySelectorAll('button')).filter((x) => /^Importer$/.test((x.innerText || '').trim()) && window.__P.visible(x))[0]; if (b) { b.click(); return 'ok'; } return null; });
      await o.p.waitForTimeout(2000);
      const apres = await o.p.evaluate(() => { try { return { taille: JSON.stringify(dossier).length, nom: (dossier.identite && dossier.identite.nom) || '', hash: location.hash }; } catch (e) { return null; } });
      noter(clic2 && apres && avant && apres.nom === avant.nom && apres.taille > 200 ? 'ok' : 'ECART', 'D1 relecture de la disquette après avoir vidé le navigateur : bouton « Importer » ' + (clic2 || 'introuvable') + ', travail revenu : ' + (apres ? apres.taille + ' caractères, nom « ' + apres.nom + ' », page ' + apres.hash : 'illisible'));
    } catch (e) { noter('ECART', 'D1 relecture : ' + e.message.slice(0, 120)); }
  }
  await o.b.close();

  // ---------- B3 et D3 : boutons « Copier » et « Télécharger en Word », sur les écrans du parcours ----------
  const o2 = await ouvrirPage(375);
  const j2 = new Journal('telephoneAuto2'); const a2 = pilote(o2.p, j2);
  try { await o2.p.context().grantPermissions(['clipboard-read', 'clipboard-write']); } catch (e) { /* rien */ }
  const vus = { copier: 0, copierOk: 0, copierVide: [], word: 0, wordOk: 0, wordKo: [] };
  const inspecter = async () => {
    const copiers = await o2.p.evaluate(() => [].slice.call(document.querySelectorAll('button, a')).filter((x) => /^\W*(Copier|Copier le texte|Copier la lettre|Copier le message)\W*$/i.test((x.innerText || '').trim()) && window.__P.visible(x)).map((x, i) => { x.setAttribute('data-essai-copier', String(i)); return (x.innerText || '').trim(); }));
    for (let i = 0; i < copiers.length; i++) {
      vus.copier++;
      try {
        // Sur un téléphone branché en http sur le réseau local, la page n'est pas « sécurisée » : l'application copie alors par l'ancienne voie (execCommand). On écoute les deux voies.
        await o2.p.evaluate(() => {
          window.__copie = null;
          const ex = document.execCommand.bind(document);
          document.execCommand = function (c) { if (String(c).toLowerCase() === 'copy') { const e = document.activeElement; window.__copie = (e && typeof e.value === 'string' && e.value) || String(window.getSelection()); } return ex.apply(document, arguments); };
          if (navigator.clipboard && navigator.clipboard.writeText) { const w = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = function (t) { window.__copie = String(t); return w(t); }; }
        });
        await o2.p.evaluate((n) => { const b = document.querySelector('[data-essai-copier="' + n + '"]'); if (b) { b.click(); } }, i);
        await o2.p.waitForFunction(() => window.__copie, null, { timeout: 8000 }).catch(() => null);
        const texte = await o2.p.evaluate(() => window.__copie);
        const etat = await o2.p.evaluate((n) => { const b = document.querySelector('[data-essai-copier="' + n + '"]'); return b ? 'bouton présent, texte « ' + b.textContent.trim() + ' », ' + (b.isConnected ? 'dans la page' : 'hors page') + ', exec=' + (document.execCommand.toString().length) + ', clipboard=' + (typeof navigator.clipboard) + ', secure=' + window.isSecureContext : 'bouton disparu'; }, i);
        if (texte && texte.length > 10) { vus.copierOk++; } else { copiers[i] += ' [' + etat + ']'; vus.copierVide.push((await o2.p.evaluate(() => location.hash)) + ' : « ' + copiers[i] + ' » → ' + JSON.stringify(texte)); }
      } catch (e) { vus.copierVide.push('erreur ' + e.message.slice(0, 60)); }
    }
    const words = await o2.p.evaluate(() => [].slice.call(document.querySelectorAll('[data-format-export="docx"]')).filter((x) => window.__P.visible(x)).length);
    for (let i = 0; i < words; i++) {
      vus.word++;
      try {
        const attente = o2.p.waitForEvent('download', { timeout: 15000 });
        await o2.p.evaluate((n) => { const b = [].slice.call(document.querySelectorAll('[data-format-export="docx"]')).filter((x) => window.__P.visible(x))[n]; if (b) { b.click(); } }, i);
        const dl = await attente; const buf = fs.readFileSync(await dl.path());
        if (buf.length > 500 && buf.slice(0, 2).toString() === 'PK') { vus.wordOk++; } else { vus.wordKo.push(dl.suggestedFilename() + ' ' + buf.length + ' octets'); }
      } catch (e) { vus.wordKo.push((await o2.p.evaluate(() => location.hash)) + ' : ' + e.message.slice(0, 60)); }
    }
  };
  // On inspecte à chaque écran du parcours : on enveloppe la vérification de chaque écran.
  const orig = a2.verifier;
  a2.verifier = async (x) => { try { await inspecter(); } catch (e) { /* on continue */ } const r = await orig(x); const ia = await o2.p.evaluate(() => { const t = document.getElementById('app').innerText; const m = t.match(/.{0,50}(^|[^A-Za-zÀ-ÿ])IA([^A-Za-zÀ-ÿ]|$).{0,50}/); return m ? location.hash + ' : ' + m[0].replace(/\s+/g, ' ') : null; }); if (ia) { noter('info', 'mot IA vu : ' + ia); } return r; };
  try { await LR.jouer(a2, j2); } catch (e) { noter('info', 'le parcours s’est arrêté tôt : ' + e.message.slice(0, 80)); }
  noter(vus.copier === 0 ? 'info' : vus.copierOk === vus.copier ? 'ok' : 'ECART', 'B3 boutons « Copier » rencontrés : ' + vus.copier + ', qui ont mis un texte dans le presse-papiers : ' + vus.copierOk + (vus.copierVide.length ? ' ; sans texte : ' + vus.copierVide.slice(0, 4).join(' | ') : ''));
  noter(vus.word === 0 ? 'info' : vus.wordOk === vus.word ? 'ok' : 'ECART', 'D3 boutons « Télécharger en Word » rencontrés : ' + vus.word + ', qui ont donné un vrai fichier Word : ' + vus.wordOk + (vus.wordKo.length ? ' ; en défaut : ' + vus.wordKo.slice(0, 4).join(' | ') : ''));
  noter(o2.erreurs.length ? 'ECART' : 'ok', 'erreurs de la page pendant l’essai : ' + o2.erreurs.length + (o2.erreurs.length ? ' (' + o2.erreurs.slice(0, 2).join(' | ') + ')' : ''));
  await o2.b.close();

  const ecarts = lignes.filter((l) => l.etat === 'ECART').length;
  console.log('\nVerdict essai téléphone automatique (' + moteur + ') : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE'));
  fs.mkdirSync(path.join(__dirname, 'sorties', aujourdhui + (moteur === 'chromium' ? '' : '_' + moteur)), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'sorties', aujourdhui + (moteur === 'chromium' ? '' : '_' + moteur), 'telephoneAuto.json'), JSON.stringify(lignes, null, 1));
})();
