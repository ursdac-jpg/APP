/* Essai d'ORDRE DU TEXTE dans le PDF d'un modèle, sans toucher au code : une règle CSS est ajoutée à la page imprimée, puis on compare l'image avant/après
   (« image identique : true » = le dessin n'a pas bougé) et on lit l'ordre du texte écrit dans le PDF (pdftotext -raw). Sert à trouver la règle qui remet le texte
   dans l'ordre de la page sans changer l'apparence (voir docs/VERIFICATION_LECTURE_PDF_2026-12-22.md).
   Utilisation (serveur de développement lancé, port 8123) :
     NODE_PATH=<dossier>/node_modules PDFTOTEXT="<chemin>/pdftotext.exe" FORMAT=a4-detaille IDS=journal,bento CSS=".rub-sec{isolation:isolate}" N=40 node scripts/rendu/essaiOrdreTextePdf.js
   FORMAT : a4-detaille | a4-integral | a5-portrait | a5-paysage. N : nombre de lignes de texte montrées. Images dans scripts/rendu/sortie_lecture_pdf/. */
const { chromium } = require('playwright');
const { spawnSync } = require('child_process'); const fs = require('fs');
const PDFTOTEXT = process.env.PDFTOTEXT || 'pdftotext';
fs.mkdirSync(__dirname + '/sortie_lecture_pdf', { recursive: true });
const FORMAT = process.env.FORMAT || 'a4-detaille'; const IDS = (process.env.IDS || 'journal,bento,affiche,riviere').split(','); const CSS = process.env.CSS || '';
const selDe = (id) => FORMAT.startsWith('a5') ? '[data-ms-modelea5="' + id + '"]' : '[data-mep-modele-complet="' + id + '"]';
(async () => {
  const nav = await chromium.launch(); const ctx = await nav.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await ctx.newPage(); const imp = await ctx.newPage();
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await p.waitForTimeout(500);
  await p.evaluate(() => { mgRemplirDossierExemple(window.dossier); window.dossier.pdfReglages = null; window.dossier.reglagesMiseEnPageCV = null; naviguerVers('resultats'); });
  await p.waitForSelector('#msFormat'); await p.waitForTimeout(3000);
  if (FORMAT === 'a5-paysage') { await p.click('#msFormat [data-mep-format-simple="a5-portrait"]'); await p.waitForTimeout(3000); } await p.click('#msFormat [data-mep-format-simple="' + FORMAT + '"]'); await p.waitForTimeout(3000);
  await p.evaluate(() => { document.getElementById('msModeles').open = true; });
  for (const id of IDS) {
    await p.evaluate((s) => document.querySelector('#msDefile ' + s).click(), selDe(id)); await p.waitForTimeout(3500);
    const fr = await (await p.$('#zonePdfInlineCV iframe')).contentFrame();
    const html = await fr.evaluate(() => '<!DOCTYPE html>' + document.documentElement.outerHTML);
    const rendre = async (css) => { await imp.goto('http://localhost:8123/'); await imp.setContent(html, { waitUntil: 'load' }); if (css) await imp.addStyleTag({ content: css }); await imp.waitForTimeout(600);
      const shot = await (await imp.$('.page-a4, .page-a5')).screenshot(); await imp.pdf({ path: __dirname + '/sortie_lecture_pdf/o.pdf', preferCSSPageSize: true, printBackground: true });
      const raw = spawnSync(PDFTOTEXT, ['-raw', '-enc', 'UTF-8', __dirname + '/sortie_lecture_pdf/o.pdf', '-'], { encoding: 'utf8' }).stdout; return { shot, raw }; };
    const a = await rendre(''); const b = await rendre(CSS);
    console.log('=====', FORMAT, id, 'image identique:', Buffer.compare(a.shot, b.shot) === 0); fs.writeFileSync(__dirname + '/sortie_lecture_pdf/avant_' + id + '.png', a.shot); fs.writeFileSync(__dirname + '/sortie_lecture_pdf/apres_' + id + '.png', b.shot);
    if (process.env.SHOT) fs.writeFileSync(__dirname + '/sortie_lecture_pdf/ordre_' + id + '.png', b.shot);
    console.log(b.raw.split('\n').filter(Boolean).slice(0, Number(process.env.N || 40)).join(' | ').slice(0, 1100));
  }
  await nav.close();
})();
