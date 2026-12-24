/* Lecture des PDF par un logiciel de tri : les modèles de CV sont imprimés en PDF (page.pdf, comme l'application), puis le texte est extrait avec pdftotext
   (ordre du fichier, puis ordre de lecture) et contrôlé : tout le texte est là, le nom est en tête, chaque expérience reste d'un bloc, les titres sont lisibles.
   Utilisation : serveur de développement lancé (port 8123), puis
     NODE_PATH=<dossier>/node_modules PDFTOTEXT="<chemin>/pdftotext.exe" node scripts/rendu/verifierLecturePdf.js
   Options : FORMATS=a4-detaille,a5-portrait et MODELES=bento,galerie pour limiter. Les PDF et les textes sont déposés dans scripts/rendu/sortie_lecture_pdf/ (à ne pas versionner).
   Résultats et lecture : docs/VERIFICATION_LECTURE_PDF_2026-12-22.md. */
const { chromium } = require('playwright');
const { spawnSync } = require('child_process'); const fs = require('fs');
fs.mkdirSync(__dirname + '/sortie_lecture_pdf', { recursive: true });
const PDFTOTEXT = process.env.PDFTOTEXT || 'pdftotext';
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
const SELECTION = {
  'a4-detaille': { sel: (id) => '[data-ms-modele="' + id + '"]', modeles: ['defaut', 'sobre:mq-bandeau', 'creatif:triangleSavoir', 'journal:C', 'bento:C', 'affiche:C', 'riviere:C', 'metro:C', 'durees:C', 'dictionnaire:C', 'elements:C', 'faces:C', 'galerie:C', 'magazine:C', 'strates:C', 'cadran:C', 'ticket:C', 'menu:C', 'embarquement:C', 'plan:C', 'classeur:C', 'planning:C', 'arbre:C', 'sentier:C', 'etoiles:C', 'carnet:C', 'retro:C'] },
  'a4-integral': { sel: (id) => '[data-mep-modele-complet="' + id + '"]', modeles: ['bandeau', 'colonne', 'frise', 'journal', 'bento', 'affiche', 'riviere', 'metro', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'ticket', 'menu', 'embarquement', 'plan', 'classeur', 'planning', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro'] },
  'a5-portrait': { sel: (id) => '[data-ms-modelea5="' + id + '"]', modeles: ['cartes', 'colonne', 'epure', 'journal', 'bento', 'affiche', 'riviere', 'metro', 'ticket', 'menu', 'embarquement', 'retro', 'etoiles'] },
  'a5-paysage': { sel: (id) => '[data-ms-modelea5="' + id + '"]', modeles: ['cartes', 'colonne', 'epure', 'journal', 'bento', 'affiche', 'riviere', 'metro', 'ticket', 'menu', 'embarquement', 'retro', 'etoiles'] }
};
const TOUS = ['camille', 'martin', '06.00.00.00.00', 'camille@exemple.fr', 'limoges', 'sens du contact', 'ponctualite', 'autonomie', 'organisation', 'rigueur', 'entreprise exemple', 'accueillir le public', 'tenir la caisse', 'employee de restauration', 'restaurant exemple', 'servir en salle', 'preparer les commandes', 'cap - employe polyvalent', 'brevet des colleges', 'anglais'];
function analyse(texte) {
  const t = norm(texte); const manque = TOUS.filter((k) => t.indexOf(k) === -1); const pos = (k, d = 0) => t.indexOf(k, d);
  const pb = [];
  const iMart = t.indexOf('martin'); const iTel0 = t.indexOf('06.00.00.00.00');
  if (iMart === -1 || iMart > 60) pb.push('nom pas en tête'); else if (iTel0 !== -1 && iTel0 < iMart) pb.push('coordonnées avant le nom');
  const premiers = t.slice(0, 120); if (!/camille/.test(premiers) && !/martin/.test(premiers)) { /* déjà noté */ }
  
  const e1 = pos('entreprise exemple'), a1 = pos('accueillir le public', e1), b1 = pos('tenir la caisse', e1);
  const e2 = pos('restaurant exemple'), a2 = pos('servir en salle', e2), b2 = pos('preparer les commandes', e2);
  const etrangers = ['sens du contact', 'ponctualite', 'autonomie', 'rigueur', 'brevet des colleges', 'cap - employe', 'anglais'];
  const decoupe = (d, f, nom) => { if (d === -1 || f === -1 || f < d) { pb.push(nom + ' dans le désordre'); return; } const seg = t.slice(d, f); etrangers.forEach((x) => { if (seg.indexOf(x) !== -1) pb.push(nom + ' coupée par « ' + x + ' »'); }); };
  decoupe(e1, Math.max(a1, b1), 'expérience 1'); decoupe(e2, Math.max(a2, b2), 'expérience 2');
  if (e1 !== -1 && e2 !== -1 && e1 > e2) pb.push('expériences inversées');
  const ex = pos('experience'), fo = pos('formation'); 
  const cap = pos('cap - employe'); if (fo !== -1 && cap !== -1 && cap < fo) pb.push('formation avant son titre');
  const lettres = (texte.match(/\b(\p{L}) (\p{L}) (\p{L}) (\p{L})\b/gu) || []).length; if (lettres) pb.push('lettres isolées x' + lettres);
  const dbl = TOUS.filter((k) => ['sens du contact', 'entreprise exemple', 'servir en salle'].includes(k) && (t.split(k).length - 1) > 1); if (dbl.length) pb.push('texte en double : ' + dbl.join(','));
  return { manque, pb };
}
(async () => {
  const nav = await chromium.launch(); const ctx = await nav.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await ctx.newPage(); const imp = await ctx.newPage();
  const lignes = [];
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await p.waitForTimeout(500);
  await p.evaluate(() => { mgRemplirDossierExemple(window.dossier); window.dossier.pdfReglages = null; window.dossier.reglagesMiseEnPageCV = null; naviguerVers('resultats'); });
  await p.waitForSelector('#msFormat'); await p.waitForTimeout(3000);
  let fmtPrec = null;
  for (const f of (process.env.FORMATS || Object.keys(SELECTION).join(',')).split(',')) {
    if (f === 'a5-paysage') { await p.click('#msFormat [data-mep-format-simple="a5-paysage"]').catch(() => {}); } else { await p.click('#msFormat [data-mep-format-simple="' + f + '"]'); }
    await p.waitForTimeout(3000); await p.evaluate(() => { document.getElementById('msModeles').open = true; });
    for (const idc of SELECTION[f].modeles) {
      const id = idc.replace(/:C$/, '');
      if (process.env.MODELES && process.env.MODELES.split(',').indexOf(id) === -1) { continue; }
      const sel = (f === 'a4-detaille' && /:C$/.test(idc)) ? '[data-mep-modele-complet="' + id + '"]' : SELECTION[f].sel(id);
      const ok = await p.evaluate((s) => { const e = document.querySelector('#msDefile ' + s); if (e) { e.click(); return true; } return false; }, sel);
      if (!ok) { lignes.push([f, id, 'vignette introuvable']); continue; }
      await p.waitForTimeout(3500);
      const fr = await (await p.$('#zonePdfInlineCV iframe')).contentFrame();
      const html = await fr.evaluate(() => '<!DOCTYPE html>' + document.documentElement.outerHTML);
      await imp.goto('http://localhost:8123/'); await imp.setContent(html, { waitUntil: 'load' }); await imp.waitForTimeout(800);
      const nomf = 'sortie_lecture_pdf/' + f + '_' + id.replace(/[^a-z0-9]/gi, '_') + '.pdf';
      await imp.pdf({ path: __dirname + '/' + nomf, preferCSSPageSize: true, printBackground: true });
      const modes = { 'ordre du fichier': ['-raw'], 'ordre de lecture': [] };
      const res = {}; for (const [m, args] of Object.entries(modes)) { const r = spawnSync(PDFTOTEXT, [...args, '-enc', 'UTF-8', __dirname + '/' + nomf, '-'], { encoding: 'utf8' }); res[m] = analyse(r.stdout || ''); fs.writeFileSync(__dirname + '/' + nomf.replace('.pdf', '_' + (args.length ? 'fichier' : 'lecture') + '.txt'), r.stdout || ''); }
      const pages = (spawnSync(PDFTOTEXT, ['-enc', 'UTF-8', __dirname + '/' + nomf, '-'], { encoding: 'utf8' }).stdout.match(/\f/g) || []).length;
      lignes.push([f, id, pages + ' p', JSON.stringify(res)]);
      console.log(f, id, pages + 'p', 'FICHIER:', res['ordre du fichier'].manque.length ? 'manque ' + res['ordre du fichier'].manque.join('|') : 'complet', res['ordre du fichier'].pb.join(' ; ') || 'ok', '| LECTURE:', res['ordre de lecture'].manque.length ? 'manque ' + res['ordre de lecture'].manque.join('|') : 'complet', res['ordre de lecture'].pb.join(' ; ') || 'ok');
    }
  }
  await nav.close();
})();
