/* Contrôle de contraste du texte, en option, pour le protocole de test des parcours (recette finale, axe 2, consigne 638).
   Activé par la variable d'environnement CONTRASTE=1 (voir `ouvrirPage` dans outils.js) : il s'ajoute aux contrôles de `window.__P.controle` sans les changer.
   Règle : texte visible dont le rapport de contraste avec son fond est inférieur à 3 (seuil volontairement large : seuls les vrais défauts ressortent). Un fond en image ou en dégradé n'est pas mesuré.
   Même méthode que le contrôle du 26/10/2026 (docs/mesures_2026-10-26/parcours_reels/controles.js, un essai ponctuel) ; cette version-ci est la source à réutiliser.
   Jamais chargé par l'application. */
const SCRIPT_CONTRASTE = String.raw`
(function () {
  var ancien = window.__P.controle;
  var lum = function (c) { var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  var lire = function (s) {
    var cm = s.match(/color\(srgb ([^)]+)\)/);
    if (cm) { var v = cm[1].split(/[ \/]+/).map(parseFloat); return { c: v.slice(0, 3).map(function (x) { return Math.round(x * 255); }), a: v.length > 3 ? v[3] : 1 }; }
    var m = s.match(/rgba?\(([^)]+)\)/); if (!m) { return null; }
    var p = m[1].split(/[ ,\/]+/).map(parseFloat); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 };
  };
  var fond = function (el) {
    for (var e = el; e; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') { return null; }
      var b = lire(cs.backgroundColor); if (b && b.a > 0.6) { return b.c; }
    }
    return lire(getComputedStyle(document.body).backgroundColor).c;
  };
  window.__P.controle = function () {
    var out = ancien();
    var vus = {}, n = 0;
    [].slice.call(document.querySelectorAll('#app h1, #app h2, #app h3, #app p, #app span, #app label, #app button, #app a, #app li, #app td, #app strong, #app small')).forEach(function (el) {
      if (n >= 3 || !window.__P.visible(el) || !el.childNodes.length) { return; }
      var propre = [].slice.call(el.childNodes).filter(function (x) { return x.nodeType === 3 && x.textContent.trim().length > 2; }).map(function (x) { return x.textContent.trim(); }).join(' ');
      if (!propre) { return; }
      var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > window.innerHeight) { return; }
      var st = getComputedStyle(el); if (st.visibility === 'hidden' || st.opacity === '0') { return; }
      if (el.disabled || el.closest('[disabled], .disabled, [aria-disabled="true"]')) { return; }
      var col = lire(st.color); if (!col) { return; }
      var fd = fond(el); if (!fd) { return; }
      var l1 = lum(col.c), l2 = lum(fd), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      var cle = propre.slice(0, 30);
      if (ratio < 3 && !vus[cle]) { vus[cle] = 1; n++; out.push('contraste ' + ratio.toFixed(1) + ' (moins de 3) : « ' + propre.slice(0, 40) + ' » <' + el.tagName.toLowerCase() + '> couleur ' + st.color); }
    });
    return out;
  };
})();
`;
module.exports = { SCRIPT_CONTRASTE };
