/* Mesure « téléphone » partagée (audit du 24/11/2026, docs/AUDIT_TELEPHONE_2026-11-24.md) : UNE SEULE source pour le balayage des routes
   (scripts/rendu/balayageTelephone.js) et pour le protocole des parcours à 375 px (scripts/parcours/protocole/outils.js, écran par écran).
   `mesurer` est exécutée DANS la page (p.evaluate) : elle ne dépend d'aucune variable de ce fichier. Jamais chargée par l'application. */

const SEUIL_CIBLE = 44;
// Cibles encore trop petites et connues. Vide = tout est conforme. Un élément de cette liste qui devient conforme n'est pas un défaut.
// Cibles volontairement gardées sous 44 px, avec la raison (chaque entrée est le début du nom mesuré, suivi d'un espace ou d'un crochet).
const TOLEREES = [
  'b.chiffre',                    // idem, chiffre en gras
  'span.chiffre',                 // chiffre cliquable au milieu d'une phrase : zone agrandie par marge intérieure et marge négative, une ligne de texte ne peut pas faire 44 px
  'button.pastille-couleur-cv',   // pastilles de couleur côte à côte (26 px, écart de 6 px) : une zone de 44 px chevaucherait la voisine
];
// Un téléphone simulé : écran tactile, 375 x 812 par défaut.
function optionsTelephone(largeur) { return { viewport: { width: largeur, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }; }

// Mesure exécutée dans la page. Ne dépend que du DOM : aucune donnée de la personne.
function mesurer(args) {
  const W = innerWidth, seuil = args.seuil;
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0'; };
  const nom = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.id ? '' : (Array.from(e.attributes).filter((a) => /^data-/.test(a.name))[0] ? '[' + Array.from(e.attributes).filter((a) => /^data-/.test(a.name))[0].name + ']' : '')));
  const sortants = [];
  document.querySelectorAll('body *').forEach((e) => {
    if (!vis(e)) { return; }
    const r = e.getBoundingClientRect();
    if (r.right <= W + 1 && r.left >= -1) { return; }
    // Un contenu qui défile voulu (conteneur dont le bord reste dans l'écran) n'est pas un défaut.
    let p = e.parentElement, defile = false;
    while (p && p !== document.body) {
      const o = getComputedStyle(p).overflowX;
      if ((o === 'auto' || o === 'scroll' || o === 'hidden') && p.getBoundingClientRect().right <= W + 1) { defile = true; break; }
      p = p.parentElement;
    }
    if (!defile) { sortants.push(nom(e) + ' (bord droit ' + Math.round(r.right) + ' px)'); }
  });
  // Contenu COUPÉ : un élément qui dépasse le bord d'un conteneur à débordement masqué (overflow: hidden) est caché à la personne (texte ou bouton coupé à droite).
  // Un conteneur qui défile (auto ou scroll) n'est pas un défaut. Cas trouvé le 24/11/2026 : « Votre parcours », colonnes de 26 rem (416 px) dans un cadre de 343 px.
  const coupes = [];
  document.querySelectorAll('body *').forEach((e) => {
    if (!vis(e)) { return; }
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || getComputedStyle(e).position === 'fixed') { return; }
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.position === 'fixed') { break; }
      if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') { break; }
      if (cs.overflowX === 'hidden' || cs.overflowX === 'clip') {
        const ar = a.getBoundingClientRect();
        if (ar.width > 0 && (r.right > ar.right + 2 || r.left < ar.left - 2)) { coupes.push(nom(e) + ' coupé par ' + nom(a) + ' (dépasse de ' + Math.round(Math.max(r.right - ar.right, ar.left - r.left)) + ' px)'); }
        break;
      }
    }
  });
  const petites = [];
  document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]):not([type=file]), select, textarea, summary').forEach((e) => {
    if (!vis(e)) { return; }
    const r = e.getBoundingClientRect();
    if (r.height < 10 || r.width < 10) { return; }              // filet décoratif ou champ caché
    // Zone à toucher réelle : le bouton lui-même, ou le cadre invisible (::before / ::after posé autour) quand il est plus grand.
    let w = r.width, h = r.height;
    // Case à cocher ou rond : on touche son étiquette, qui la contient ou la désigne (for), pas la petite case elle-même.
    if (e.tagName === 'INPUT' && (e.type === 'checkbox' || e.type === 'radio')) {
      const et = e.closest('label') || (e.id && document.querySelector('label[for="' + e.id + '"]'));
      if (et) { const q = et.getBoundingClientRect(); w = Math.max(w, q.width); h = Math.max(h, q.height); }
    }
    ['::before', '::after'].forEach((pseudo) => {
      const ps = getComputedStyle(e, pseudo);
      // Seul un cadre vide (content: "") posé en position absolue compte comme zone à toucher ; un texte ajouté (flèche « → ») n'en est pas un.
      if (ps.content === '""' && (ps.position === 'absolute' || ps.position === 'fixed') && ps.pointerEvents !== 'none') {
        w = Math.max(w, parseFloat(ps.width) || 0);
        h = Math.max(h, parseFloat(ps.height) || 0);
      }
    });
    // Seuils particuliers, dits clairement : une flèche collée au bord de l'écran ne peut pas dépasser 24 px de large (le bord et le bouton voisin la bornent).
    const seuilLarg = e.classList.contains('fleche-bouton') ? 24 : seuil;
    if (h < seuil || w < seuilLarg) { petites.push(nom(e) + ' ' + Math.round(w) + 'x' + Math.round(h)); }
  });
  // Champs de saisie en dessous de 16 px : un iPhone (Safari) zoome tout seul sur la page à l'ouverture du clavier, et la personne ne sait plus revenir (audit du 25/11/2026).
  const champsPetits = [];
  document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=button]):not([type=submit]), select, textarea').forEach((e) => {
    if (!vis(e)) { return; }
    const px = parseFloat(getComputedStyle(e).fontSize);
    if (px < 16) { champsPetits.push(nom(e) + ' ' + px + ' px'); }
  });
  return { largeurPage: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), sortants, coupes, petites, champsPetits, titre: ((document.querySelector('h1,h2') || {}).textContent || '').trim().slice(0, 50) };
}

// Anomalies lisibles d'une mesure (une phrase par défaut). `larg` : largeur de l'écran mesuré.
function anomalies(m, larg) {
  const l = [];
  if (m.largeurPage > larg) { l.push('la page fait ' + m.largeurPage + ' px de large pour un écran de ' + larg + ' px'); }
  if (m.sortants.length) { l.push(m.sortants.length + " élément(s) sortent de l'écran, par exemple " + m.sortants.slice(0, 3).join(', ')); }
  if (m.coupes.length) { l.push(m.coupes.length + ' élément(s) coupé(s) à droite, par exemple ' + m.coupes.slice(0, 3).join(', ')); }
  const petites = m.petites.filter((t) => !estToleree(t));
  if (petites.length) {
    // Regroupées par sorte (même sélecteur, même taille) : « 300 x button.chiffre 28x24 » se lit mieux que trois exemples au hasard.
    const g = {};
    petites.forEach((t) => { g[t] = (g[t] || 0) + 1; });
    const top = Object.keys(g).sort((a, b) => g[b] - g[a]).slice(0, 4).map((t) => g[t] + ' x ' + t);
    l.push(petites.length + ' cible(s) de moins de ' + SEUIL_CIBLE + ' px : ' + top.join(' ; '));
  }
  if (m.champsPetits && m.champsPetits.length) { l.push(m.champsPetits.length + ' champ(s) de saisie en dessous de 16 px (un iPhone zoomerait sur la page) : ' + m.champsPetits.slice(0, 4).join(' ; ')); }
  return l;
}

// Essai avec saisies (25/11/2026) : fonctions exécutées dans la page, partagées par le balayage des modules (--saisies) et le protocole des parcours.
// --saisies : remplit les champs visibles (seulement ceux qui sont vides), coche les cases, choisit la deuxième ligne des listes. Ne décoche jamais rien.
function remplirChamps() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const court = 'Exemple de saisie pour le contrôle';
  const long = 'Voici un texte plus long écrit pour le contrôle du téléphone. Il contient plusieurs phrases, une adresse https://exemple.fr/une/adresse/tres/longue/qui/ne/se/coupe/pas/facilement/du/tout et un mot très long : anticonstitutionnellementanticonstitutionnellementanticonstitutionnellement. Le texte continue encore un peu pour occuper plusieurs lignes à l\'écran.';
  let n = 0;
  document.querySelectorAll('#app input, #app textarea, #app select').forEach((e) => {
    if (e.disabled || e.readOnly || e.type === 'file' || e.type === 'hidden' || e.type === 'range' || e.type === 'color' || e.type === 'button' || e.type === 'submit') { return; }
    if (e.type !== 'checkbox' && e.type !== 'radio' && !vis(e)) { return; }
    if (e.type === 'checkbox') { if (!e.checked) { e.click(); n++; } return; }
    if (e.type === 'radio') { return; }
    if (e.tagName === 'SELECT') { if (e.selectedIndex <= 0 && e.options.length > 1) { e.selectedIndex = 1; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); n++; } return; }
    if (e.value) { return; }
    const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    let v = e.tagName === 'TEXTAREA' ? long : court;
    if (e.type === 'email') { v = 'exemple@exemple.fr'; } else if (e.type === 'number') { v = '3'; } else if (e.type === 'tel') { v = '0555000000'; } else if (e.type === 'url') { v = 'https://exemple.fr'; } else if (e.type === 'date') { v = '2026-01-15'; }
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, v);
    e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); n++;
  });
  return n;
}
// Clavier ouvert (écran réduit en hauteur par le test) : pour chaque champ de texte visible, le fait défiler au centre, puis vérifie qu'il est bien dans l'écran et qu'aucun élément fixe (barre du bas, bouton) ne le couvre.
function controleClavier() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && (!e.checkVisibility || e.checkVisibility()); };   // checkVisibility : un champ dans un bloc replié (details fermé) est tenu pour absent, la personne ne peut pas y écrire (recette finale, 30/11/2026)
  const nom = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const champs = [].slice.call(document.querySelectorAll('#app input, #app textarea')).filter((e) => !e.disabled && !e.readOnly && ['checkbox', 'radio', 'file', 'hidden', 'range', 'color', 'button', 'submit'].indexOf(e.type) === -1 && vis(e));
  const defauts = [];
  champs.slice(0, 6).forEach((e) => {
    e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect();
    const H = innerHeight;
    const haut = Math.min(r.height, H - 20);
    // trois points du champ (haut, milieu, bas visible) : le dessus doit être le champ lui-même (ou l'un de ses parents)
    const pts = [r.top + 6, r.top + Math.min(r.height, H) / 2, Math.min(r.bottom, H) - 6];
    const couvert = pts.filter((y) => { if (y < 0 || y > H) { return false; } const t = document.elementFromPoint(r.left + Math.min(20, r.width / 2), y); if (!t || t === e || e.contains(t) || t.contains(e) || (t.tagName === 'LABEL' && t.control === e)) { return false; }
      // Un champ de la page derrière une fenêtre ouverte n'est pas à la portée de la personne : la fenêtre le couvre par conception (recette finale, 30/11/2026).
      const fen = t.closest('[class*="fenetre-erip"], [role="dialog"], dialog'); return !(fen && !fen.contains(e)); });
    if (r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)) { defauts.push(nom(e) + ' sort de l\'écran (' + Math.round(r.left) + ' à ' + Math.round(r.right) + ')'); }
    else if (couvert.length) { const t = document.elementFromPoint(r.left + Math.min(20, r.width / 2), couvert[0]); defauts.push(nom(e) + ' est couvert par ' + (t ? nom(t) : '?') + ' quand le clavier est ouvert'); }
    else if (haut < Math.min(r.height, 60)) { defauts.push(nom(e) + ' reste trop peu visible'); }
  });
  return defauts;
}
const estToleree = (t) => TOLEREES.some((x) => t.indexOf(x + ' ') === 0 || t.indexOf(x + '[') === 0);

/* ---- Mesure d'une SURFACE ouverte (fenêtre d'aide, panneau « Mon affichage », lecteur de film), avec les réglages de « Mon affichage » (05/12/2026, consigne 716) ----
   Utilisée par scripts/rendu/balayageTelephoneAffichage.js (npm run telephone:affichage). `mesurerSurface` s'exécute DANS la page, limitée à la surface (sélecteur) : elle ne regarde
   donc pas la page cachée derrière. `resumerSurface` met les défauts en phrases. Les réglages sont posés comme le fait `appliquerPreferencesAffichage` (js/app.js) : attributs data-* de <html>. */
const ETATS_AFFICHAGE = {
  'normal': {},
  'sombre': { 'data-theme': 'sombre' },
  'texte très grand': { 'data-taille': 'tres-grand' },
  'police serif': { 'data-police': 'times' },
  'interligne très aéré': { 'data-interligne': 'tres-aere' },
  'daltonien': { 'data-daltonien': '1' },
  'confort de lecture': { 'data-confort-lecture': '1' },
  'cartes très compactes': { 'data-cartes-accueil': 'tres-compact' },
  'mouvements réduits': { 'data-animations': 'reduites' },
  'PIRE CAS (sombre, très grand, serif, très aéré)': { 'data-theme': 'sombre', 'data-taille': 'tres-grand', 'data-police': 'times', 'data-interligne': 'tres-aere' }
};
const ETATS_RAPIDES = ['normal', 'sombre', 'PIRE CAS (sombre, très grand, serif, très aéré)'];
const ATTRIBUTS_AFFICHAGE = ['data-theme', 'data-taille', 'data-police', 'data-interligne', 'data-daltonien', 'data-confort-lecture', 'data-cartes-accueil', 'data-animations', 'data-accent'];
// Défauts connus et voulus, dits clairement (chaque entrée est un morceau du texte du défaut) :
const TOLEREES_SURFACE = [
  'button.vf-repere',          // numéros de la frise des films : serrés sur une seule ligne, doigt glissé de l'un à l'autre (décision de Denis, consigne 709 suite 7) ; à revoir après son essai sur un vrai téléphone
  '#mqEchelle texte coupe'     // le CV du grand aperçu est une page A4 réduite à l'échelle dans un cadre : le « texte coupé » est le cadre lui-même
];
// Exécutée dans la page : ne dépend d'aucune variable de ce fichier.
function mesurerSurface(sel) {
  const racine = document.querySelector(sel);
  if (!racine) { return { absent: true }; }
  const W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const nom = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const res = { sortants: [], petites: [], coupes: [], largeurPage: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), fermer: null, defilable: null, video: null };
  [racine].concat([].slice.call(racine.querySelectorAll('*'))).forEach((e) => {
    if (!vis(e)) { return; }
    const r = e.getBoundingClientRect();
    if (e !== racine && (r.right > W + 1 || r.left < -1)) {
      let p = e.parentElement, defile = false;
      while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if ((o === 'auto' || o === 'scroll' || o === 'hidden') && p.getBoundingClientRect().right <= W + 1) { defile = true; break; } p = p.parentElement; }
      if (!defile) { res.sortants.push(nom(e) + ' bord droit ' + Math.round(r.right)); }
    }
    if (e.matches('button, a[href], [role=button], input:not([type=hidden]):not([type=file]), select, textarea, summary') && r.height >= 10 && r.width >= 10) {
      if (r.height < 44 || r.width < (e.classList.contains('fleche-bouton') ? 24 : 44)) { res.petites.push(nom(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
    }
    if (getComputedStyle(e).overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) { res.coupes.push(nom(e) + ' texte coupe (' + e.scrollWidth + ' > ' + e.clientWidth + ')'); }
  });
  // Bouton pour fermer : visible, dans l'écran et non recouvert (cas du 05/12/2026 : la croix de l'aide était recouverte par les boutons fixes du haut).
  const f = [].slice.call(racine.querySelectorAll('button, [role=button], a')).filter((e) => /fermer|croix|×|✕/i.test((e.getAttribute('aria-label') || '') + (e.title || '') + e.textContent))[0];
  if (f && vis(f)) {
    const r = f.getBoundingClientRect(), dessus = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), W - 1), Math.min(Math.max(r.top + r.height / 2, 0), H - 1));
    res.fermer = { dansEcran: r.top >= 0 && r.bottom <= H && r.left >= 0 && r.right <= W, atteignable: !!dessus && (f === dessus || f.contains(dessus)), nom: nom(f) };
  }
  const defilantes = [racine].concat([].slice.call(racine.querySelectorAll('*'))).filter((e) => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; });
  res.defilable = { surfaceHaute: racine.getBoundingClientRect().height > H + 2, zonesDefilantes: defilantes.length };
  const v = racine.querySelector('video');
  if (v) { const r = v.getBoundingClientRect(); res.video = { largeur: Math.round(r.width), hauteur: Math.round(r.height), dansEcran: r.right <= W + 1 && r.left >= -1 }; }
  return res;
}
// Défauts d'une mesure de surface, en phrases (liste vide = rien à signaler). `larg` : largeur de l'écran mesuré.
function resumerSurface(m, larg) {
  const l = [];
  if (m.absent) { return ['surface absente (rien ne s\'est ouvert)']; }
  const garde = (t) => !TOLEREES_SURFACE.some((x) => t.indexOf(x) !== -1);
  if (m.largeurPage > (larg || 375)) { l.push('la page fait ' + m.largeurPage + ' px de large pour un écran de ' + (larg || 375) + ' px'); }
  if (m.sortants.length) { l.push(m.sortants.length + ' élément(s) sortent de l\'écran (' + m.sortants.slice(0, 3).join(' ; ') + ')'); }
  const coupes = m.coupes.filter(garde);
  if (coupes.length) { l.push(coupes.length + ' texte(s) coupé(s) (' + coupes.slice(0, 2).join(' ; ') + ')'); }
  const petites = m.petites.filter(garde);
  if (petites.length) { const g = {}; petites.forEach((t) => { g[t] = (g[t] || 0) + 1; }); l.push(petites.length + ' cible(s) de moins de ' + SEUIL_CIBLE + ' px : ' + Object.keys(g).slice(0, 3).map((k) => g[k] + ' x ' + k).join(' ; ')); }
  if (m.fermer && (!m.fermer.dansEcran || !m.fermer.atteignable)) { l.push('bouton fermer ' + m.fermer.nom + (m.fermer.dansEcran ? '' : ' hors de l\'écran') + (m.fermer.atteignable ? '' : ' recouvert par un autre bouton')); }
  if (m.defilable && m.defilable.surfaceHaute && m.defilable.zonesDefilantes === 0) { l.push('surface plus haute que l\'écran et sans zone qui défile'); }
  if (m.video && !m.video.dansEcran) { l.push('vidéo hors de l\'écran'); }
  return l;
}
// Boutons, liens et champs dont les cadres se recouvrent réellement à l'écran (consigne 722, 05/12/2026). Exécutée dans la page : ne dépend d'aucune variable de ce fichier.
// Deux éléments FIXES, ou deux éléments de la page ; jamais un bouton fixe qui passe devant du contenu qui défile, ni un élément caché sous une fenêtre.
function chevauchements() {
  const W = innerWidth, H = innerHeight;
  const sel = 'button, a[href], summary, input:not([type=hidden]), select, textarea, [role=button], [tabindex]:not([tabindex="-1"])';
  // Le contenu d'un bloc repliable fermé n'est pas dessiné (seul son titre l'est), même si le navigateur lui garde un cadre.
  const dansFerme = (e) => { for (let x = e.parentElement; x; x = x.parentElement) { if (x.tagName === 'DETAILS' && !x.open) { const s = x.querySelector(':scope > summary'); if (!(s && (s === e || s.contains(e)))) { return true; } } } return false; };
  const visible = (e) => { if (dansFerme(e)) { return false; } const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H; };
  const fixe = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { if (getComputedStyle(x).position === 'fixed') { return true; } } return false; };
  const nom = (e) => { const t = (e.getAttribute('aria-label') || e.textContent || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 28); return (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '')) + (t ? ' « ' + t + ' »' : '') + ((e.tagName === 'SUMMARY' && e.parentElement.className) ? ' (dans details.' + String(e.parentElement.className).trim().split(/\s+/)[0] + ')' : ''); };
  // Un élément caché sous une fenêtre ou une autre couche n'est pas « vu » : au moins un de cinq points de son cadre doit lui appartenir.
  const vu = (e) => { const r = e.getBoundingClientRect(); return [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8]].some(([px, py]) => { const x = Math.min(Math.max(r.left + r.width * px, 0), W - 1), y = Math.min(Math.max(r.top + r.height * py, 0), H - 1), d = document.elementFromPoint(x, y); return d && (e === d || e.contains(d) || d.contains(e)); }); };
  // Zone qui défile à l'intérieur de la page (liste d'une fenêtre) : un bouton fixe qui passe devant son contenu est un défilement normal, pas un chevauchement.
  const defile = (e) => { for (let x = e.parentElement; x && x !== document.documentElement && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight + 4) { return x; } } return null; };
  // Un titre repliable transparent est agrandi à 44 px par une marge intérieure compensée par une marge extérieure négative (règle tactile de css/style.css) : sa zone à toucher déborde sur ses voisins, mais rien ne se voit. On ne compare alors que la partie visible (sans cette marge intérieure).
  // La partie réellement dessinée : coupée par les cadres à débordement masqué ou défilant qui contiennent l'élément.
  const coupe = (e) => { const r = e.getBoundingClientRect(); let g = r.left, d = r.right, h = r.top, b = r.bottom; for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { const cs = getComputedStyle(x); if ((cs.overflowX !== 'visible' || cs.overflowY !== 'visible') && cs.position !== 'fixed') { const q = x.getBoundingClientRect(); g = Math.max(g, q.left); d = Math.min(d, q.right); h = Math.max(h, q.top); b = Math.min(b, q.bottom); } } return { left: g, right: Math.max(g, d), top: h, bottom: Math.max(h, b), width: Math.max(0, d - g), height: Math.max(0, b - h) }; };
  const zoneVue = (e) => { const r = coupe(e); if (e.tagName !== 'SUMMARY') { return r; } const cs = getComputedStyle(e), fond = cs.backgroundColor, visible = !/^rgba(0, 0, 0, 0)$|^transparent$/.test(fond) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0; if (visible) { return r; } const hp = parseFloat(cs.paddingTop) || 0, bp = parseFloat(cs.paddingBottom) || 0; return { left: r.left, right: r.right, top: r.top + hp, bottom: r.bottom - bp, width: r.width, height: r.height - hp - bp }; };
  const l = [...document.querySelectorAll(sel)].filter(visible).filter(vu).map((e) => ({ e, r: zoneVue(e), f: fixe(e), z: defile(e) }));
  const sortie = [];
  for (let i = 0; i < l.length; i++) {
    for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j];
      if (a.f !== b.f) { continue; }
      if (a.z !== b.z) { continue; }
      if (a.e.contains(b.e) || b.e.contains(a.e)) { continue; }
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w < 6 || h < 6) { continue; }
      // Recouvrement réel : l'élément du dessus, au centre de la zone commune, est l'un des deux (sinon un troisième élément, comme une fenêtre, les masque tous les deux).
      const cx = Math.min(Math.max((Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, 0), W - 1), cy = Math.min(Math.max((Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2, 0), H - 1);
      const dessus = document.elementFromPoint(cx, cy);
      if (!dessus || !(a.e === dessus || a.e.contains(dessus) || b.e === dessus || b.e.contains(dessus))) { continue; }
      sortie.push({ a: nom(a.e), b: nom(b.e), fixe: a.f, w: Math.round(w), h: Math.round(h) });
    }
  }
  return sortie;
}

module.exports = { chevauchements, estToleree, mesurer, anomalies, remplirChamps, controleClavier, optionsTelephone, SEUIL_CIBLE, TOLEREES, mesurerSurface, resumerSurface, ETATS_AFFICHAGE, ETATS_RAPIDES, ATTRIBUTS_AFFICHAGE, TOLEREES_SURFACE };
