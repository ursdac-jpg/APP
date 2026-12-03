/* ============================================================
   scripts/recette/auditAccessibilite.js : contrôle d'accessibilité TECHNIQUE, automatique, sur chaque écran des parcours réels (recette finale, axe 4, 30/11/2026).
   Ce que le code peut vérifier seul, sans lecteur d'écran : le minimum dont un lecteur d'écran et le clavier ont besoin pour fonctionner.
     N1  chaque bouton et chaque lien a un nom (texte, aria-label ou titre) ;
     N2  chaque champ (texte, liste, case) a une étiquette (label, aria-label ou aria-labelledby) ;
     N3  chaque image utile a un texte alternatif (alt) ;
     N4  la langue de la page est déclarée (lang="fr") ;
     N5  les titres se suivent sans saut de niveau (un h4 sous un h2) et il y a un seul titre principal ;
     N6  aucun identifiant en double ;
     N7  tout ce qui se clique est atteignable au clavier (bouton, lien, ou élément cliquable avec tabindex et rôle) ;
     N8  le focus se voit (contour non supprimé sur les boutons et champs) ;
     N9  une fenêtre ouverte a le rôle dialog et un nom.
   Le contraste est déjà contrôlé à chaque écran par les parcours (contraste.js). Ce que ce contrôle NE peut PAS dire : si un lecteur d'écran lit dans le bon ordre, si les
   textes sont compréhensibles à l'oreille, si une personne se repère : cela demande un essai réel (voir docs/PROTOCOLE_ROBUSTESSE_DANS_LE_TEMPS.md).
   Lancement (depuis la racine du dépôt) : node scripts/recette/auditAccessibilite.js [parcours1,parcours2,...]   Sortie : scripts/recette/sorties/<date>/accessibilite.json
   Jamais chargé par l'application.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..', 'parcours', 'protocole') + path.sep;
const { ouvrirPage, pilote, Journal } = require(R + 'outils.js');
const aujourdhui = new Date().toISOString().slice(0, 10);
const liste = (process.argv[2] || 'creerAssistant,creerAlaMain,lettreRapide,ficheRapide,preparerLettre,preparerEntretien,analyseBilan,analyseRegard,informer,orientationComparer,tourCartes,cqcpmCartes,creerRecit,boiteCompetences').split(',');

function sonder() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && (!e.checkVisibility || e.checkVisibility()); };
  const nom = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const texte = (e) => ((e.innerText || e.textContent || '') + '').replace(/\s+/g, ' ').trim();
  const nomAccessible = (e) => {
    if (e.getAttribute('aria-label') && e.getAttribute('aria-label').trim()) { return true; }
    const lb = e.getAttribute('aria-labelledby'); if (lb && lb.split(/\s+/).some((id) => { const x = document.getElementById(id); return x && texte(x); })) { return true; }
    if (texte(e)) { return true; }
    if (e.getAttribute('title') && e.getAttribute('title').trim()) { return true; }
    if (e.tagName === 'INPUT' && ['button', 'submit', 'reset'].indexOf(e.type) !== -1 && e.value) { return true; }
    const img = e.querySelector('img[alt]:not([alt=""]), svg title'); return !!img;
  };
  const portee = [].slice.call(document.querySelectorAll('body *')).filter((e) => !e.closest('script, style, template, [aria-hidden="true"], [hidden]') && vis(e));
  const res = [];
  // N1 noms des boutons et liens
  portee.filter((e) => e.matches('button, a[href], [role="button"], [role="link"], summary')).forEach((e) => { if (!nomAccessible(e)) { res.push(['N1 sans nom', nom(e)]); } });
  // N2 étiquettes des champs
  portee.filter((e) => e.matches('input, select, textarea') && ['hidden', 'button', 'submit', 'reset', 'image'].indexOf(e.type) === -1).forEach((e) => {
    const avecLabel = (e.labels && e.labels.length && [].some.call(e.labels, (l) => texte(l))) || (e.getAttribute('aria-label') || '').trim() || (e.getAttribute('aria-labelledby') || '').trim() || (e.getAttribute('title') || '').trim();
    if (!avecLabel) { res.push(['N2 champ sans étiquette', nom(e) + (e.placeholder ? ' (placeholder seul : « ' + e.placeholder.slice(0, 30) + ' »)' : '')]); }
  });
  // N3 images
  portee.filter((e) => e.tagName === 'IMG').forEach((e) => { if (!e.hasAttribute('alt')) { res.push(['N3 image sans alt', nom(e)]); } });
  // N4 langue
  if (!/^fr/i.test(document.documentElement.lang || '')) { res.push(['N4 langue de la page non déclarée en français', document.documentElement.lang || '(vide)']); }
  // N5 titres
  const titres = [].slice.call(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(vis);
  let prec = 0; titres.forEach((h) => { const n = Number(h.tagName[1]); if (prec && n > prec + 1) { res.push(['N5 saut de niveau de titre', 'h' + prec + ' puis h' + n + ' « ' + texte(h).slice(0, 30) + ' »']); } prec = n; });
  const nbH1 = titres.filter((h) => h.tagName === 'H1').length; if (nbH1 !== 1) { res.push(['N5 nombre de titres principaux (h1) différent de 1', String(nbH1)]); }
  // N6 identifiants en double
  const vus = {}; [].slice.call(document.querySelectorAll('[id]')).forEach((e) => { vus[e.id] = (vus[e.id] || 0) + 1; });
  Object.keys(vus).filter((k) => vus[k] > 1).forEach((k) => res.push(['N6 identifiant en double', '#' + k + ' ×' + vus[k]]));
  // N7 éléments cliquables non atteignables au clavier (écouteur de clic sur un élément non natif)
  portee.filter((e) => !e.matches('button, a[href], input, select, textarea, summary, label, option, [tabindex], [role="button"], [role="link"], [role="tab"], [role="menuitem"]') && (e.onclick || /pointer/.test(getComputedStyle(e).cursor)) && !e.closest('button, a, label, summary, details, svg, [role="button"], [tabindex]') && e.children.length < 6).forEach((e) => { if (getComputedStyle(e).cursor === 'pointer' && texte(e)) { res.push(['N7 cliquable sans accès clavier', nom(e) + ' « ' + texte(e).slice(0, 30) + ' »']); } });
  // N8 focus visible
  portee.filter((e) => e.matches('button, a[href], input:not([type=hidden]), select, textarea')).slice(0, 40).forEach((e) => {
    e.focus({ preventScroll: true }); const s = getComputedStyle(e);
    const aContour = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
    if (document.activeElement === e && !aContour) { res.push(['N8 focus invisible', nom(e)]); }
    e.blur();
  });
  // N9 fenêtres
  [].slice.call(document.querySelectorAll('[class*="fenetre-erip-boite"]')).filter(vis).forEach((e) => { const f = e.closest('[role="dialog"]') || e; if (!(f.getAttribute('role') === 'dialog' || e.getAttribute('role') === 'dialog')) { res.push(['N9 fenêtre sans rôle dialog', nom(e)]); } else if (!(f.getAttribute('aria-label') || f.getAttribute('aria-labelledby'))) { res.push(['N9 fenêtre sans nom', nom(e)]); } });
  return res;
}

(async () => {
  const total = {}; const exemples = {}; const parEcran = [];
  for (const nomParcours of liste) {
    let P; try { P = require(R + nomParcours + '.js'); } catch (e) { console.log('parcours inconnu : ' + nomParcours); continue; }
    if (typeof P.jouer !== 'function') { continue; }
    const o = await ouvrirPage(375);
    const j = new Journal('a11y'); const a = pilote(o.p, j);
    const orig = a.verifier;
    a.verifier = async (x) => {
      const r = await orig(x);
      try {
        const res = await o.p.evaluate(sonder); const h = await o.p.evaluate(() => location.hash);
        const vusEcran = {};
        res.forEach(([k, d]) => { const cle = k; vusEcran[cle + '|' + d] = 1; });
        Object.keys(vusEcran).forEach((c) => { const [k, d] = c.split('|'); total[k] = (total[k] || 0) + 1; (exemples[k] = exemples[k] || {})[d + ' (' + nomParcours + ' ' + h + ')'] = 1; });
        parEcran.push({ parcours: nomParcours, hash: h, ecarts: res.length });
      } catch (e) { /* écran en cours de changement : on passe */ }
      return r;
    };
    try { await P.jouer(a, j); } catch (e) { /* le parcours s'arrête : on garde ce qui est mesuré */ }
    await o.b.close();
    console.log(nomParcours + ' : ' + parEcran.filter((x) => x.parcours === nomParcours).length + ' écrans sondés');
  }
  const nbEcrans = parEcran.length;
  console.log('\nÉcrans sondés : ' + nbEcrans);
  Object.keys(total).sort().forEach((k) => { console.log(k + ' : ' + total[k] + ' occurrence(s) (écran x élément)'); Object.keys(exemples[k]).slice(0, 4).forEach((x) => console.log('     ' + x)); });
  if (!Object.keys(total).length) { console.log('Aucun écart relevé sur les contrôles N1 à N9.'); }
  fs.mkdirSync(path.join(__dirname, 'sorties', aujourdhui), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'sorties', aujourdhui, 'accessibilite.json'), JSON.stringify({ ecrans: nbEcrans, total, exemples: Object.fromEntries(Object.keys(exemples).map((k) => [k, Object.keys(exemples[k])])) }, null, 1));
})();
