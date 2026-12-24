// Modèles « PDF seulement » illustrés (maquette docs/MAQUETTE_SIX_MODELES_ILLUSTRES_2026-12-22.html, cinq gardés par Denis, consignes 1035 et 1043) :
// l'arbre, le sentier, la nuit étoilée, le carnet de collage, les années soixante-dix.
// Le principe : un dessin au fond de la PREMIÈRE page seulement (il n'est pas recopié par le découpage en pages) et le texte posé dans des cartes qui
// grandissent avec lui. La maquette plaçait chaque texte à un endroit fixe : un CV plus long aurait débordé sur le dessin ou hors de la page.
// Les outils communs viennent de cvPdfCompletModelesIdees.js ; la liste des modèles reste dans cvPdfCompletModeles.js.

if (typeof module !== 'undefined' && module.exports) {
  var _base = require('./cvPdfCompletModelesIdees.js');
  var _PDF_COMPLET_IDEES = _base._PDF_COMPLET_IDEES, _PDF_IDEE_SUITE = _base._PDF_IDEE_SUITE, _pdfIdeeMarquer = _base._pdfIdeeMarquer,
    _pdfIdeeExperiences = _base._pdfIdeeExperiences, _pdfIdeeRubriques = _base._pdfIdeeRubriques, _pdfIdeeParcours = _base._pdfIdeeParcours,
    _pdfIdeeTitre = _base._pdfIdeeTitre, _pdfIdeeNomEnDeux = _base._pdfIdeeNomEnDeux, _pdfIdeeTeinte = _base._pdfIdeeTeinte,
    _pdfIdeeCssEnLignes = _base._pdfIdeeCssEnLignes, _pdfIdeeCssRappel = _base._pdfIdeeCssRappel;
}

// ---------- Outils de dessin : tout est tracé en SVG (net à l'impression), sans dégradé nommé (les petites images de la liste se gêneraient) ----------

function _pdfIllusHasard(g) { return function () { g = (g * 16807) % 2147483647; return g / 2147483647; }; }
function _pdfIllusMix(p, c) { return 'color-mix(in srgb, var(--cv) ' + p + '%, ' + c + ')'; }
function _pdfIllusForme(tag, attrs, fond, extra) { return '<' + tag + ' ' + attrs + ' style="fill:' + (fond || 'none') + ';' + (extra || '') + '"/>'; }
function _pdfIllusRond(x, y, r, f, e) { return _pdfIllusForme('circle', 'cx="' + x + '" cy="' + y + '" r="' + r + '"', f, e); }
function _pdfIllusPoly(pts, f, e) { return _pdfIllusForme('polygon', 'points="' + pts + '"', f, e); }
function _pdfIllusChemin(d, f, e) { return _pdfIllusForme('path', 'd="' + d + '"', f, e); }
function _pdfIllusTrait(d, c, l, e) { return _pdfIllusChemin(d, 'none', 'stroke:' + c + ';stroke-width:' + l + ';stroke-linecap:round;' + (e || '')); }
function _pdfIllusEtoile(x, y, r1, r2, n, f, e) {
  var p = [];
  for (var i = 0; i < n * 2; i++) { var a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1; p.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); }
  return _pdfIllusPoly(p.join(' '), f, e);
}
function _pdfIllusSvg(contenu) { return '<svg class="cpm-fond" viewBox="0 0 794 1123" width="794" height="1123" aria-hidden="true">' + contenu + '</svg>'; }

function _pdfIllusArbre() {
  var s = _pdfIllusRond(690, 250, 62, '#ffd66b', 'opacity:.55');
  s += _pdfIllusChemin('M0 1084 C150 1066 260 1100 400 1086 C560 1070 680 1094 794 1076 L794 1123 L0 1123Z', '#6f4a31') +
    _pdfIllusChemin('M0 1084 C150 1066 260 1100 400 1086 C560 1070 680 1094 794 1076 L794 1088 C680 1106 560 1082 400 1098 C260 1112 150 1078 0 1096Z', _pdfIllusMix(35, '#7aa53a'));
  s += _pdfIllusChemin('M372 1086 C388 930 376 760 386 590 C388 500 372 450 336 404 L356 392 C384 422 396 442 399 470 C404 426 420 400 456 370 L470 386 C432 422 414 460 414 540 C412 730 404 940 428 1086Z', '#6d4a33');
  s += _pdfIllusTrait('M408 640 C430 595 450 573 490 565', '#6d4a33', 17) + _pdfIllusTrait('M386 780 C360 740 330 718 300 712', '#6d4a33', 16) + _pdfIllusTrait('M410 930 C438 880 460 865 490 860', '#6d4a33', 14);
  var alea = _pdfIllusHasard(7), zones = [[397, 318, 140], [250, 360, 95], [548, 360, 95], [318, 262, 88], [478, 262, 88]];
  var teintes = [_pdfIllusMix(85, '#1d4d2b'), _pdfIllusMix(45, '#6fa339'), _pdfIllusMix(60, '#ffffff'), _pdfIllusMix(25, '#4f8f34'), _pdfIllusMix(30, '#c3d96b')];
  for (var i = 0; i < 420; i++) {
    var z = zones[i % 5], a = alea() * 6.283, r = Math.sqrt(alea()) * z[2], x = z[0] + r * Math.cos(a), y = z[1] + r * Math.sin(a) * 0.8;
    s += _pdfIllusForme('ellipse', 'cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="19" ry="10" transform="rotate(' + Math.round(alea() * 180) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"', teintes[Math.floor(alea() * 5)], 'opacity:.9');
  }
  return _pdfIllusSvg(s);
}

function _pdfIllusSentier() {
  var s = _pdfIllusRond(722, 300, 42, '#ffb347') + _pdfIllusRond(722, 300, 60, '#ffb347', 'opacity:.25');
  s += _pdfIllusPoly('0,520 130,338 262,474 392,304 522,452 612,232 794,492 794,1123 0,1123', _pdfIllusMix(38, '#ffffff')) +
    _pdfIllusPoly('612,232 578,277 598,272 612,288 628,272 648,278', '#fff') + _pdfIllusPoly('392,304 364,340 382,334 394,348 408,336 424,340', '#fff');
  s += _pdfIllusPoly('0,646 170,470 300,602 462,442 620,592 722,500 794,562 794,1123 0,1123', _pdfIllusMix(62, '#cfe0d0'));
  s += _pdfIllusChemin('M0 752 C140 690 250 790 420 742 C580 696 690 742 794 706 L794 1123 L0 1123Z', _pdfIllusMix(45, '#5d8f4a'));
  s += _pdfIllusChemin('M0 960 C160 910 300 992 470 962 C620 934 700 972 794 938 L794 1123 L0 1123Z', _pdfIllusMix(50, '#2f5f37'));
  var pin = function (x, y, h) {
    return _pdfIllusForme('rect', 'x="' + (x - 3) + '" y="' + (y - 8) + '" width="6" height="14"', '#5b3a22') +
      _pdfIllusPoly((x - h * 0.34) + ',' + (y - 6) + ' ' + x + ',' + (y - h) + ' ' + (x + h * 0.34) + ',' + (y - 6), _pdfIllusMix(40, '#1f4d2b')) +
      _pdfIllusPoly((x - h * 0.26) + ',' + (y - h * 0.34) + ' ' + x + ',' + (y - h * 1.18) + ' ' + (x + h * 0.26) + ',' + (y - h * 0.34), _pdfIllusMix(30, '#2c6b38'));
  };
  [[24, 760, 44], [56, 776, 56], [760, 720, 60], [736, 744, 42], [775, 915, 70], [738, 930, 52], [18, 1050, 58], [760, 1090, 80], [715, 1110, 58], [222, 1100, 40]].forEach(function (p) { s += pin(p[0], p[1], p[2]); });
  var piste = 'M96 1123 C210 1040 432 1056 400 962 C372 880 236 870 330 800 C420 736 560 706 458 640 C380 590 420 520 500 470 C570 428 590 340 612 234';
  s += _pdfIllusTrait(piste, '#fff6e0', 20, 'opacity:.85;') + _pdfIllusTrait(piste, '#b3541e', 7, 'stroke-dasharray:1 17;');
  var drapeau = function (x, y, c) { return _pdfIllusTrait('M' + x + ' ' + y + ' L' + x + ' ' + (y - 46), '#3b2a1d', 4) + _pdfIllusPoly(x + ',' + (y - 46) + ' ' + (x + 30) + ',' + (y - 36) + ' ' + x + ',' + (y - 26), c) + _pdfIllusRond(x, y, 7, '#fff', 'stroke:#3b2a1d;stroke-width:3;'); };
  s += drapeau(400, 962, _pdfIllusMix(60, '#ffffff')) + drapeau(330, 800, _pdfIllusMix(80, '#e0702a')) + drapeau(458, 640, 'var(--cv)') + drapeau(612, 234, '#d9402b');
  return _pdfIllusSvg(s);
}

function _pdfIllusCiel() {
  var s = '', al = _pdfIllusHasard(41);
  for (var i = 0; i < 330; i++) { s += _pdfIllusRond((al() * 794).toFixed(1), (al() * 1123).toFixed(1), (al() * 1.3 + 0.4).toFixed(1), '#fff', 'opacity:' + (al() * 0.5 + 0.2).toFixed(2)); }
  for (var j = 0; j < 14; j++) { s += _pdfIllusEtoile(al() * 770 + 12, al() * 1090 + 12, 8, 2, 4, '#fff', 'opacity:.6'); }
  s += _pdfIllusForme('ellipse', 'cx="668" cy="128" rx="150" ry="36" transform="rotate(-18 668 128)"', 'none', 'stroke:' + _pdfIllusMix(40, '#ffffff') + ';stroke-width:9;opacity:.5;');
  s += _pdfIllusRond(668, 128, 82, '#7a2d5e') + _pdfIllusRond(658, 118, 68, '#b4534f') + _pdfIllusRond(648, 106, 50, '#e8894a') + _pdfIllusRond(638, 96, 26, '#ffd9a0');
  s += _pdfIllusTrait('M525 174 C600 180 760 130 812 82', _pdfIllusMix(40, '#ffffff'), 9, 'opacity:.9;');
  s += _pdfIllusChemin('M0 1092 C200 1050 590 1050 794 1092 L794 1123 L0 1123Z', _pdfIllusMix(35, '#05081a'));
  return _pdfIllusSvg(s);
}

function _pdfIllusRetro() {
  var s = '';
  [[350, 'var(--cv)'], [300, _pdfIllusMix(45, '#e07a2f')], [250, '#e8a92b'], [200, _pdfIllusMix(30, '#c2452d')], [150, '#fbf1df'], [124, _pdfIllusMix(70, '#e8a92b')]].forEach(function (a) { s += _pdfIllusRond(794, 0, a[0], a[1]); });
  for (var i = 0; i < 16; i++) {
    var a1 = Math.PI / 2 + i * Math.PI / 30, a2 = a1 + Math.PI / 62;
    s += _pdfIllusPoly('794,0 ' + (794 + 110 * Math.cos(a1)).toFixed(0) + ',' + (110 * Math.sin(a1)).toFixed(0) + ' ' + (794 + 110 * Math.cos(a2)).toFixed(0) + ',' + (110 * Math.sin(a2)).toFixed(0), '#fbf1df', 'opacity:.6');
  }
  [[1090, _pdfIllusMix(30, '#c2452d')], [1099, '#e8a92b'], [1108, _pdfIllusMix(45, '#e07a2f')], [1117, 'var(--cv)']].forEach(function (v) {
    var y = v[0];
    s += _pdfIllusChemin('M0 ' + y + ' C132 ' + (y - 10) + ' 264 ' + (y + 10) + ' 397 ' + y + ' C530 ' + (y - 10) + ' 662 ' + (y + 10) + ' 794 ' + y + ' L794 1123 L0 1123Z', v[1]);
  });
  return _pdfIllusSvg(s);
}

// Une feuille aux bords déchirés (ombre comprise).
var _PDF_ILLUS_PAPIER = (function () {
  var points = '0,8 24,1 52,7 84,2 120,8 164,1 208,6 252,2 288,8 332,1 364,7 400,3 392,30 400,54 388,77 398,95 368,92 328,97 284,91 240,98 192,92 148,97 104,90 60,98 24,93 0,97 8,72 0,50 12,26';
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 406 104" preserveAspectRatio="none"><polygon transform="translate(4,5)" fill="#3c280a" fill-opacity=".18" points="' + points + '"/><polygon fill="#ffffff" stroke="#d8c7a8" stroke-width="1" points="' + points + '"/></svg>');
})();

// ---------- Règles communes ----------

// La page : le dessin dessous, le texte dessus.
function _pdfIllusCssFond(S, page, fond) {
  return page + ' { isolation: isolate; background: ' + fond + '; }' + S + '.cpm-fond { position: absolute; left: 0; top: 0; z-index: -1; display: block; }';
}
function _pdfIllusCssTete(S, regles) {
  return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin: 0; background: none; ' + regles + ' }' +
    S + '.cpm-id { min-width: 0; flex: 0 1 470px; }' +
    S + '.cpm-qui { display: flex; align-items: center; gap: 14px; }' + S + '.cpm-qui-texte { min-width: 0; }' +
    S + '.cpm-tete .photo-mq { flex: none; width: 21mm; height: 21mm; margin: 0; }' +
    S + '.cpm-tete .nom { line-height: 1.02; }' +
    S + '.cpm-tete .metier { font-size: calc(20px * var(--kh, 1)); font-weight: 700; margin-top: 6px; }' +
    S + '.cpm-def { margin-top: 8px; }' +
    S + '.cpm-tete .coord { margin: 0; line-height: 1.65; word-break: break-word; } ' + S + '.cpm-tete .coord div::before { display: none; }';
}
function _pdfIllusCssDeux(S, colonnes, ecart, cote) {
  return S + '.corps.deux { display: grid; grid-template-columns: ' + colonnes + '; column-gap: ' + ecart + '; padding: 0 ' + cote + '; align-items: start; }' +
    S + '.corps:not(.deux) { display: block; padding: 0 ' + cote + '; }' +
    S + '.corps.deux > * { min-width: 0; }';
}

// La formation, sous un titre propre au modèle (sauf si la personne a renommé sa rubrique), puis les certifications.
function _pdfIllusFormations(b, titre) {
  var f = b.blocs;
  return _pdfIdeeMarquer(_pdfIdeeTitre(f.form(), b, titre), 'cpm-r-form') + _pdfIdeeMarquer(f.certifs(), 'cpm-r-certifs');
}
// Le parcours et la formation dans l'ordre choisi par la personne.
function _pdfIllusOrdre(b, exp, formations) { return b.formAvant ? formations + exp : exp + formations; }

// La photo à côté du nom et du métier : posée au-dessus, elle prendrait la hauteur d'une expérience.
function _pdfIllusQui(o, nom) { return '<div class="cpm-qui">' + o.photo + '<div class="cpm-qui-texte">' + nom + o.metier + '</div></div>'; }
function _pdfIllusExperiences(b) { return _pdfIdeeMarquer(b.blocs.exp(), 'cpm-r-exp'); }

Object.assign(_PDF_COMPLET_IDEES, {

  // Le parcours est un arbre : les atouts dans le feuillage, les expériences le long du tronc, la formation dans les racines.
  arbre: {
    assembler: function (b, o) {
      var f = b.blocs;
      var pommes = _pdfIdeeRubriques(f, ['pro', 'comp']).join('');
      var exp = _pdfIllusExperiences(b);
      var suite = _pdfIdeeRubriques(f, _PDF_IDEE_SUITE).join('');
      var formations = _pdfIllusFormations(b, 'Mes racines : ma formation');
      var taille = o.tailleNom(b.nomComplet, o.photo ? 370 : 460, 0.56, 28, 46);
      var tete = '<div class="tete cpm-tete"><div class="cpm-id">' + _pdfIllusQui(o, '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>') +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + '</div><div class="cpm-contact">' + o.coord + '</div></div>';
      o.classes.push('cpm-p1');
      return _pdfIllusArbre() + tete + '<div class="corps">' + (pommes ? '<div class="cpm-pommes">' + pommes + '</div>' : '') + _pdfIllusOrdre(b, exp, formations) + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-arbre ';
      var serif = 'Georgia, "Times New Roman", serif';
      return _pdfIllusCssFond(S, '.cv.cpm-arbre', '#fbf8ef') +
        _pdfIllusCssTete(S, 'padding: 34px 34px 0;') +
        S + '.cpm-tete .nom { font-family: ' + serif + '; font-weight: 800; color: #2a2118; }' +
        S + '.cpm-tete .metier { color: var(--cv); }' +
        S + '.cpm-def { font-style: italic; background: rgba(251,248,239,.88); border-radius: 10px; padding: 2px 6px; margin-left: -6px; }' +
        S + '.cpm-contact { flex: 0 0 210px; box-sizing: border-box; background: #fff; border-radius: 26px 4px 26px 4px; padding: 13px 16px; border: 2px solid ' + _pdfIllusMix(45, '#6fa339') + '; }' +
        S + '.corps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 12px; align-content: start; padding: 0 34px; }' +
        S + '.corps > * { grid-column: 1 / -1; min-width: 0; }' +
        // Le feuillage : les atouts en « fruits » blancs.
        S + '.cpm-pommes { min-height: 170px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 8px; padding: 4px 0; }' +
        S + '.cpm-pommes .rub-sec { width: 480px; text-align: center; }' +
        S + '.cpm-pommes h2 { display: inline-block; margin: 0 0 7px; border: 0; background: #2f4a25; color: #fff !important; border-radius: 999px; padding: 5px 18px; font-size: 13px; }' + S + '.cpm-pommes h2 span { color: #fff !important; }' +
        S + '.cpm-pommes .rub-sec > div { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; }' +
        S + '.cpm-pommes .pill { display: inline-block; width: auto; margin: 0; background: #fff; color: #2a2118; border: 2.5px solid var(--cv); border-radius: 999px; padding: 4px 12px; font-weight: 700; box-shadow: 0 3px 8px rgba(30,40,10,.25); }' +
        S + 'h2 { border: 0; margin: 8px 0 7px; font-size: 14px; color: #2f4a25; }' +
        // Les expériences de part et d'autre du tronc, chacune avec son fruit.
        S + '.cpm-r-exp { display: flow-root; }' +
        S + '.cpm-r-exp > h2 { display: table; margin: 4px auto 8px; background: #fff; border-radius: 999px; padding: 3px 14px; }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; box-sizing: border-box; width: calc(50% - 38px); margin: 0 0 12px; background: #fff; border-radius: 16px; border-top: 5px solid var(--cv); padding: 8px 14px 9px; box-shadow: 0 6px 18px rgba(60,40,20,.18); }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(odd) { float: right; clear: right; } ' + S + '.cpm-r-exp > .item[data-exp]:nth-of-type(even) { float: left; clear: left; }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(2) { margin-top: 70px; }' +
        S + '.cpm-r-exp > .item[data-exp]::before { content: ""; position: absolute; top: 14px; width: 26px; height: 26px; border-radius: 50%; background: var(--cv); border: 3px solid #fbf8ef; }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(odd)::before { left: -16px; } ' + S + '.cpm-r-exp > .item[data-exp]:nth-of-type(even)::before { right: -16px; }' +
        S + '.cpm-r-exp .ligne { display: flex; flex-direction: column; } ' + S + '.cpm-r-exp .ligne > .dates { order: -1; font-weight: 800; color: var(--cv); }' +
        S + '.cpm-r-exp .ent-ameliore { color: #7a5a3a; font-weight: 600; } ' + S + '.item ul li { margin: 0; line-height: 1.35; }' +
        // Les racines : la formation sur la terre.
        S + '.cpm-r-form, ' + S + '.cpm-r-certifs { background: #6f4a31; color: #fff8ee; border-radius: 18px; padding: 4px 18px 9px; margin-top: 8px; }' +
        S + '.cpm-r-form *, ' + S + '.cpm-r-certifs * { color: #fff8ee !important; }' +
        S + '.cpm-r-form h2, ' + S + '.cpm-r-form h2 span, ' + S + '.cpm-r-certifs h2, ' + S + '.cpm-r-certifs h2 span { color: #ffe2b8 !important; }' +
        // Langues et loisirs à côté de la formation : avec de grands caractères, ils partaient seuls en page 2.
        S + '.corps > .cpm-r-form:has(~ .cpm-r-suite) { grid-column: 1 / 3; grid-row: span 2; }' +
        S + '.corps > .cpm-r-suite { grid-column: span 1; background: #fff; border-radius: 16px; padding: 0 14px 8px; margin-top: 8px; box-shadow: 0 3px 10px rgba(60,40,20,.14); }' +
        S + '.cpm-r-form ul, ' + S + '.cpm-r-form li { display: inline; margin: 0; padding: 0; } ' + S + '.cpm-r-form li::after { content: " "; }' +
        _pdfIdeeCssEnLignes(S + '.corps > ') +
        _pdfIdeeCssRappel(S, '34px', 'padding-bottom: 7px; border-bottom: 2px solid var(--cv);') +
        S + '.cplt-pied { left: 34px; right: 34px; bottom: 14px; border-top: 0; } .cv.cpm-arbre.cpm-p1 .cplt-pied, .cv.cpm-arbre.cpm-p1 .cplt-pied { background: #6f4a31; border-radius: 6px; padding: 1px 8px; } .cv.cpm-arbre.cpm-p1 .cplt-pied * { color: #fff8ee !important; }';
    }
  },

  // Un chemin de montagne : les atouts dans le sac, les expériences le long du sentier, la formation au camp de base.
  sentier: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIllusExperiences(b);
      var formations = _pdfIllusFormations(b, 'Mon camp de base : ma formation');
      var sac = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var nombre = (exp.match(/data-exp=/g) || []).length;
      var taille = o.tailleNom(b.nomComplet, o.photo ? 370 : 460, 0.6, 28, 46);
      var tete = '<div class="tete cpm-tete"><div class="cpm-id">' + _pdfIllusQui(o, '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>') +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + '</div><div class="cpm-droite">' + o.coord + '<div class="cpm-sommet">Prochain sommet\u00a0:<br><b>votre équipe</b></div></div></div>';
      o.classes.push('cpm-p1');
      // Peu d'expériences : on laisse voir les sommets ; beaucoup : la place va au texte.
      if (nombre > 3) { o.classes.push('cpm-dense'); }
      return _pdfIllusSentier() + tete + '<div class="corps deux"><div class="cpm-principal">' + _pdfIllusOrdre(b, exp, formations) + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>' +
        '<div class="cpm-col">' + (sac ? '<div class="cpm-sac">' + sac + '</div>' : '') + '</div></div>';
    },
    css: function () {
      var S = '.cv.cpm-sentier ';
      return _pdfIllusCssFond(S, '.cv.cpm-sentier', 'linear-gradient(' + _pdfIllusMix(28, '#ffffff') + ', #fdf0dc)') +
        _pdfIllusCssTete(S, 'padding: 34px 40px 0;') +
        S + '.cpm-tete .nom { font-weight: 800; color: #22301f; }' +
        S + '.cpm-tete .metier { color: ' + _pdfIllusMix(75, '#000') + '; }' +
        S + '.cpm-droite { flex: 0 0 210px; text-align: right; font-weight: 600; }' +
        S + '.cpm-sommet { margin: 14px 46px 0 0; background: #fff; border-radius: 12px; padding: 6px 12px; text-align: center; box-shadow: 0 3px 10px rgba(0,0,0,.18); font-weight: 400; } ' + S + '.cpm-sommet b { color: #b3371f; font-size: 15px; }' +
        _pdfIllusCssDeux(S, '220px minmax(0, 1fr)', '20px', '34px') +
        S + '.corps.deux { margin-top: 44px; } .cv.cpm-sentier.cpm-dense .corps.deux { margin-top: 14px; }' +
        S + '.corps.deux > .cpm-principal { grid-column: 2; grid-row: 1; } ' + S + '.corps.deux > .cpm-col { grid-column: 1; grid-row: 1; }' +
        S + 'h2 { border: 0; margin: 6px 0 5px; font-size: 14px; color: #8a4b22; }' +
        // Le sac à dos : les atouts.
        S + '.cpm-sac { position: relative; margin-top: 30px; background: #fffaf0; border: 9px solid ' + _pdfIllusMix(55, '#8a4b22') + '; border-radius: 40px 40px 24px 24px; padding: 8px 14px 14px; }' +
        S + '.cpm-sac::before { content: ""; position: absolute; left: 50%; top: -34px; width: 70px; height: 24px; margin-left: -45px; border: 10px solid ' + _pdfIllusMix(55, '#8a4b22') + '; border-bottom: 0; border-radius: 40px 40px 0 0; }' +
        S + '.cpm-principal .rub-sec > h2 { display: inline-block; background: rgba(255,253,246,.97); border-radius: 999px; padding: 3px 14px; }' +
        S + '.cpm-principal .item { background: rgba(255,253,246,.97); border-radius: 14px; padding: 8px 14px; margin: 0 0 9px; box-shadow: 0 6px 16px rgba(20,40,20,.28); border-left: 6px solid var(--cv); }' +
        // Les étapes en zigzag, sur la première page.
        S + '.cpm-principal .item[data-exp]:nth-of-type(odd) { margin-left: 50px; } ' + S + '.cpm-principal .item[data-exp]:nth-of-type(even) { margin-right: 50px; }' +
        S + '.item[data-exp] .ligne { display: flex; flex-direction: column; } ' + S + '.item[data-exp] .ligne > .dates { order: -1; font-weight: 900; color: #b3541e; }' +
        S + '.ent-ameliore { color: #5c6b52; font-weight: 600; } ' + S + '.item ul li { margin: 0; line-height: 1.35; }' +
        _pdfIdeeCssEnLignes(S) +
        S + '.cpm-sac .pill::before { content: "✓ "; color: var(--cv); }' +
        S + '.corps:not(.deux) .cpm-sac { margin-top: 0; } ' + S + '.corps:not(.deux) .cpm-sac::before { display: none; }' +
        _pdfIdeeCssRappel(S, '34px', 'padding: 7px 14px; background: #fff; border-radius: 10px;') +
        S + '.cplt-pied { left: 34px; right: 34px; bottom: 14px; border-top: 0; } .cv.cpm-sentier.cpm-p1 .cplt-pied, .cv.cpm-sentier.cpm-p1 .cplt-pied { background: #2f4a25; border-radius: 6px; padding: 1px 8px; } .cv.cpm-sentier.cpm-p1 .cplt-pied * { color: #fff !important; }';
    }
  },

  // Un ciel profond : de grandes étoiles pour les expériences, une constellation pour les atouts.
  etoiles: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIllusExperiences(b);
      var formations = _pdfIllusFormations(b, 'Mes formations');
      var astres = _pdfIdeeRubriques(f, ['pro', 'comp']).join('');
      var aussi = _pdfIdeeRubriques(f, _PDF_IDEE_SUITE).join('');
      var mots = String(b.nomComplet || '').trim().split(/\s+/);
      var taille = o.tailleNom(mots.slice(1).join(' ') || mots[0] || '', o.photo ? 420 : 520, 0.6, 30, 52);
      var tete = '<div class="tete cpm-tete"><div class="cpm-id">' + _pdfIllusQui(o, '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet, _pdfIdeeNomEnDeux) + '</div>') +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + o.coord + '</div></div>';
      o.classes.push('cpm-p1');
      return _pdfIllusCiel() + tete + '<div class="corps deux"><div class="cpm-principal">' + _pdfIllusOrdre(b, exp, formations) + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>' +
        '<div class="cpm-col">' + (astres ? '<div class="cpm-constellation">' + astres + '</div>' : '') + (aussi ? '<div class="cpm-aussi">' + aussi + '</div>' : '') + '</div></div>';
    },
    css: function () {
      var S = '.cv.cpm-etoiles ';
      var or = '#ffd66b';
      return _pdfIllusCssFond(S, '.cv.cpm-etoiles', '#0d1230 linear-gradient(135deg, #080c22, ' + _pdfIllusMix(48, '#0b1030') + ')') +
        '.cv.cpm-etoiles, .cv.cpm-etoiles * { color: #eef1ff !important; }' +
        _pdfIllusCssTete(S, 'padding: 36px 40px 16px;') +
        S + '.cpm-tete .nom { font-weight: 800; text-shadow: 0 0 22px ' + _pdfIllusMix(60, '#8fb4ff') + '; } ' + S + '.cpm-prenom, ' + S + '.cpm-famille { display: block; }' +
        S + '.cpm-tete .metier, ' + S + '.cpm-tete .metier * { color: ' + or + ' !important; }' +
        S + '.cpm-tete .nom, ' + S + '.cpm-tete .nom *, ' + S + '.cpm-def, ' + S + '.cpm-def * { color: #eef1ff !important; }' +
        S + '.cpm-def { font-style: italic; }' +
        S + '.cpm-tete .coord { display: flex; flex-wrap: wrap; gap: 0 18px; margin-top: 8px; font-weight: 600; } ' + S + '.cpm-tete .coord * { color: #c8d2ff !important; }' +
        _pdfIllusCssDeux(S, 'minmax(0, 1fr) 260px', '24px', '40px') +
        S + '.corps h2, ' + S + '.corps h2 span { border: 0; font-weight: 800; color: ' + or + ' !important; } ' + S + '.corps h2 { margin: 8px 0; font-size: 15px; }' +
        // Une grande étoile par expérience, reliées par un pointillé.
        S + '.cpm-r-exp > .item[data-exp] { position: relative; margin: 0; padding: 0 0 12px 50px; min-height: 52px; }' +
        S + '.cpm-r-exp > .item[data-exp]::before { content: ""; position: absolute; left: 16px; top: 36px; bottom: 2px; border-left: 2.5px dotted ' + or + ' !important; }' +
        S + '.cpm-r-exp > .item[data-exp]::after { content: ""; position: absolute; left: 0; top: 0; width: 34px; height: 34px; background: ' + or + ' !important; clip-path: polygon(50% 0, 60% 35%, 85% 15%, 65% 40%, 100% 50%, 65% 60%, 85% 85%, 60% 65%, 50% 100%, 40% 65%, 15% 85%, 35% 60%, 0 50%, 35% 40%, 15% 15%, 40% 35%); }' +
        S + '.cpm-r-exp > .item[data-exp]:last-of-type::before { display: none; }' +
        S + '.item[data-exp] .ligne { display: flex; flex-direction: column; } ' + S + '.item[data-exp] .ligne > .dates, ' + S + '.item[data-exp] .ligne > .dates * { order: -1; font-weight: 800; color: ' + or + ' !important; }' +
        S + '.item[data-exp] .ligne b { font-size: 1.2em; } ' + S + '.ent-ameliore, ' + S + '.ent-ameliore * { color: #b9c3ee !important; font-weight: 600; } ' + S + '.item ul li { margin: 0; line-height: 1.35; }' +
        S + '.cpm-r-form > .item, ' + S + '.cpm-r-certifs > .item { position: relative; padding-left: 50px; margin-bottom: 8px; min-height: 30px; }' +
        S + '.cpm-r-form > .item::before, ' + S + '.cpm-r-certifs > .item::before { content: ""; position: absolute; left: 4px; top: 2px; width: 26px; height: 26px; border-radius: 50%; background: #e9e4d0; box-shadow: inset -7px -5px 0 #c9c2a8; }' +
        // La constellation : les atouts en astres décalés.
        S + '.cpm-constellation .pill, ' + S + '.cpm-aussi .pill { display: block; width: auto; background: none; border-radius: 0; padding: 0; }' +
        S + '.cpm-constellation .pill { font-weight: 700; margin: 0 0 8px; } ' + S + '.cpm-constellation .pill::before { content: "✦ "; color: ' + or + ' !important; } ' + S + '.cpm-constellation .pill:nth-child(even) { margin-left: 46px; }' +
        S + '.cpm-aussi { margin-top: 14px; border: 1.5px solid rgba(255,255,255,.4); border-radius: 14px; padding: 4px 14px 10px; background: rgba(8,12,34,.6); }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '40px', 'padding-bottom: 7px; border-bottom: 1.5px solid ' + or + ' !important;') +
        S + '.cplt-pied { left: 40px; right: 40px; bottom: 14px; border-top: 0; }';
    }
  },

  // Un carnet à spirale : papier déchiré, fiches collées, pense-bête et tampons.
  carnet: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIllusExperiences(b);
      var billet = _pdfIdeeRubriques(f, _PDF_IDEE_SUITE).join('');
      var postit = _pdfIdeeRubriques(f, ['pro', 'comp']).join('');
      var tampons = _pdfIllusFormations(b, 'Mes formations');
      var prenom = String(b.nomComplet || '').trim().split(/\s+/)[0] || '';
      var vue = o.photo || '<div class="cpm-vue" aria-hidden="true"><i class="s"></i><i class="c"></i><i class="c d"></i></div>';
      var taille = o.tailleNom(b.nomComplet, 400, 0.66, 24, 40);
      var tete = '<div class="tete cpm-tete"><div class="cpm-id"><div class="cpm-dechire"><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + '</div>' +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + '</div>' +
        '<div class="cpm-droite"><div class="cpm-polaroid">' + vue + '<div class="cpm-leg">' + b.echapper(prenom) + '</div></div><div class="cpm-etiquette">' + o.coord + '</div></div></div>';
      var principal = _pdfIllusOrdre(b, exp, '') + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + (billet ? '<div class="cpm-billet">' + billet + '</div>' : '');
      return tete + '<div class="corps deux"><div class="cpm-principal">' + principal + '</div><div class="cpm-col">' + (postit ? '<div class="cpm-postit">' + postit + '</div>' : '') + tampons + '</div></div>';
    },
    css: function () {
      var S = '.cv.cpm-carnet ';
      var main = '"Segoe Print", "Comic Sans MS", cursive';
      return '.cv.cpm-carnet { isolation: isolate; background: #c9ac82; }' +
        // La feuille quadrillée et les anneaux, sur toutes les pages.
        '.cv.cpm-carnet::before { content: ""; position: absolute; left: 34px; top: 16px; right: 20px; bottom: 16px; z-index: -1; border-radius: 10px; box-shadow: 8px 8px 0 rgba(0,0,0,.14); background-color: #fffdf6; background-image: linear-gradient(#d9e6f1 1px, transparent 1px), linear-gradient(90deg, #e6eef5 1px, transparent 1px); background-size: 26px 26px; }' +
        '.cv.cpm-carnet::after { content: ""; position: absolute; left: 20px; top: 40px; width: 30px; height: 1040px; z-index: -1; background: radial-gradient(circle at 20px 50%, #8a6a42 0 5px, transparent 6px), linear-gradient(transparent 19px, #7d8796 19px, #7d8796 24px, transparent 24px); background-size: 30px 44px; }' +
        _pdfIllusCssTete(S, 'padding: 38px 40px 8px 70px;') +
        S + '.cpm-id { flex: 1 1 auto; }' +
        // Le papier déchiré est une image de fond : découper le bloc lui-même (ou lui mettre une ombre) ferait lire le nom après le reste du CV dans le PDF.
        S + '.cpm-dechire { padding: 15px 22px 14px; background: url("' + _PDF_ILLUS_PAPIER + '") 0 0 / 100% 100% no-repeat; }' +
        S + '.cpm-tete .nom { font-weight: 900; font-family: "Segoe UI Black", "Segoe UI", sans-serif; color: #2b2a27; }' +
        S + '.cpm-tete .metier { font-family: ' + main + '; color: var(--cv); }' +
        S + '.cpm-def { margin: 12px 8px 0; font-family: ' + main + '; line-height: 1.55; }' +
        S + '.cpm-droite { flex: 0 0 190px; display: flex; flex-direction: column; gap: 12px; }' +
        S + '.cpm-polaroid { align-self: center; width: 150px; background: #fff; padding: 9px 9px 4px; box-shadow: 0 6px 14px rgba(60,40,10,.3); transform: rotate(3.5deg); }' +
        S + '.cpm-polaroid .photo-mq { width: 132px; height: 112px; margin: 0; border-radius: 0; object-fit: cover; }' +
        S + '.cpm-leg { text-align: center; font-family: ' + main + '; font-size: 13px; overflow-wrap: anywhere; }' +
        S + '.cpm-vue { position: relative; width: 132px; height: 112px; overflow: hidden; background: linear-gradient(#bfe3f5, #fdf0d5); } ' + S + '.cpm-vue i { position: absolute; display: block; border-radius: 50%; }' +
        S + '.cpm-vue .s { width: 30px; height: 30px; right: 18px; top: 16px; background: #ffb347; } ' + S + '.cpm-vue .c { width: 180px; height: 100px; left: -60px; bottom: -58px; background: ' + _pdfIllusMix(55, '#5d8f4a') + '; } ' + S + '.cpm-vue .c.d { left: 44px; bottom: -68px; background: ' + _pdfIllusMix(40, '#2f5f37') + '; }' +
        S + '.cpm-etiquette { background: #fff; border: 2px solid var(--cv); border-radius: 6px; padding: 6px 10px; font-weight: 700; transform: rotate(-1.5deg); box-shadow: 3px 3px 0 ' + _pdfIdeeTeinte(30) + '; }' +
        _pdfIllusCssDeux(S, 'minmax(0, 1fr) 210px', '24px', '40px 0 70px') +
        S + 'h2 { border: 0; margin: 8px 0 6px; font-size: 14px; font-family: ' + main + '; color: #2b2a27; }' +
        // Les fiches collées au ruban.
        S + '.cpm-r-exp > .item[data-exp] { position: relative; background: #fffef9 repeating-linear-gradient(transparent 0 20px, #e9eef4 20px 21px); border-top: 4px solid #d9534f; padding: 9px 16px; margin: 0 0 13px; box-shadow: 0 5px 12px rgba(60,40,10,.22); }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(odd) { transform: rotate(-.6deg); } ' + S + '.cpm-r-exp > .item[data-exp]:nth-of-type(even) { transform: rotate(.6deg); }' +
        S + '.cpm-r-exp > .item[data-exp]::before { content: ""; position: absolute; left: 42%; top: -13px; width: 82px; height: 19px; transform: rotate(-3deg); background: ' + _pdfIllusMix(40, 'transparent') + '; }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(3n+2)::before { background: rgba(242,193,46,.6); } ' + S + '.cpm-r-exp > .item[data-exp]:nth-of-type(3n+3)::before { background: rgba(232,110,140,.45); }' +
        S + '.item[data-exp] .ligne > .dates { font-family: ' + main + '; font-weight: 700; color: var(--cv); } ' + S + '.ent-ameliore { color: #6a655a; font-weight: 600; } ' + S + '.item ul li { margin: 0; line-height: 1.35; }' +
        // Le pense-bête et les tampons.
        S + '.cpm-postit { position: relative; background: #ffe978; padding: 14px 14px 12px; margin-top: 8px; box-shadow: 0 10px 18px rgba(60,40,10,.25); transform: rotate(1.6deg); }' +
        S + '.cpm-postit::before { content: ""; position: absolute; left: 50%; top: -9px; width: 19px; height: 19px; margin-left: -10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ff9a8b, #c0392b); box-shadow: 0 4px 6px rgba(0,0,0,.35); }' +
        S + '.cpm-col > .rub-sec { margin: 22px 4px 0; padding: 4px 12px 10px; text-align: center; color: var(--cv); border: 4px double var(--cv); outline: 2px dashed var(--cv); outline-offset: 4px; border-radius: 30px; background: #fffef9; transform: rotate(-2.5deg); }' +
        S + '.cpm-col > .cpm-r-certifs { transform: rotate(2.5deg); }' +
        S + '.cpm-col > .rub-sec h2, ' + S + '.cpm-col > .rub-sec h2 span, ' + S + '.cpm-col > .rub-sec .item, ' + S + '.cpm-col > .rub-sec .item * { color: ' + _pdfIllusMix(75, '#1d1d1f') + '; }' +
        S + '.cpm-col > .rub-sec .ligne { display: flex; flex-direction: column; } ' + S + '.cpm-col > .rub-sec .ligne > .dates { order: -1; font-weight: 800; } ' + S + '.cpm-col > .rub-sec ul { list-style: none; padding: 0; margin: 0; }' +
        S + '.cpm-billet { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 16px; margin-top: 8px; padding: 4px 18px 10px; background: ' + _pdfIdeeTeinte(14) + '; border: 2px solid var(--cv); border-radius: 8px; }' +
        _pdfIdeeCssEnLignes(S) +
        S + '.cpm-postit .pill::before { content: "• "; color: var(--cv); }' +
        _pdfIdeeCssRappel(S, '40px 0 70px', 'padding-bottom: 6px; border-bottom: 2px solid var(--cv);') + S + '.cpm-haut { margin: 40px 40px 14px 70px; }' +
        S + '.corps:not(.deux) { padding: 0 40px 0 70px; }' +
        S + '.cplt-pied { left: 70px; right: 40px; bottom: 24px; border-top: 0; }';
    }
  },

  // Les années soixante-dix : des arches de couleur, des cartes numérotées, une fleur des atouts.
  retro: {
    assembler: function (b, o) {
      var f = b.blocs, n = 0;
      var exp = _pdfIdeeExperiences(_pdfIllusExperiences(b), {}, function () { n += 1; return '<div class="cpm-num" aria-hidden="true">' + (n < 10 ? '0' : '') + n + '</div>'; });
      var formations = _pdfIllusFormations(b, 'Mes formations');
      // La fleur : six atouts au plus, un par pétale. Au-delà, ou si les rubriques ont été renommées, des listes.
      var listes = _pdfIdeeRubriques(f, ['pro', 'comp']).join('');
      var petales = listes.match(/<span class="pill[\s\S]*?<\/button><\/span>/g) || [];
      var renomme = /Compétences|Qualités/i.test(Object.keys(b.intitulesPerso || {}).join(' '));
      var atouts = (petales.length >= 3 && petales.length <= 6 && !renomme)
        ? '<div class="rub-sec cpm-fleur" data-rub="Compétences professionnelles"><h2 data-rub="Compétences professionnelles"><span>Mes atouts</span></h2><div class="cpm-petales">' + petales.join('') + '</div></div>'
        : (listes ? '<div class="cpm-boite">' + listes + '</div>' : '');
      var autres = _pdfIdeeRubriques(f, _PDF_IDEE_SUITE).join('');
      var mots = String(b.nomComplet || '').trim().split(/\s+/);
      var taille = o.tailleNom(mots.slice(1).join(' ') || mots[0] || '', o.photo ? 340 : 440, 0.66, 30, 54);
      var tete = '<div class="tete cpm-tete"><div class="cpm-id">' + _pdfIllusQui(o, '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet, _pdfIdeeNomEnDeux) + '</div>') +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + o.coord + '</div></div>';
      o.classes.push('cpm-p1');
      return _pdfIllusRetro() + tete + '<div class="corps deux"><div class="cpm-principal">' + (b.formAvant ? formations : '') + exp + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>' +
        '<div class="cpm-col">' + atouts + (b.formAvant ? '' : formations) + (autres ? '<div class="cpm-boite">' + autres + '</div>' : '') + '</div></div>';
    },
    css: function () {
      var S = '.cv.cpm-retro ';
      var rond = '"Cooper Black", "Segoe UI Black", Georgia, serif';
      var brun = '#3a2418';
      return _pdfIllusCssFond(S, '.cv.cpm-retro', '#fbf1df') +
        '.cv.cpm-retro { color: ' + brun + '; }' +
        _pdfIllusCssTete(S, 'padding: 28px 36px 10px;') +
        S + '.cpm-tete .nom { font-family: ' + rond + '; font-weight: 900; color: ' + brun + '; text-shadow: 4px 4px 0 #e8a92b; } ' + S + '.cpm-prenom, ' + S + '.cpm-famille { display: block; }' +
        S + '.cpm-tete .metier { display: inline-block; margin-top: 10px; background: ' + brun + '; color: #fbf1df; border-radius: 999px; padding: 4px 18px; } ' + S + '.cpm-tete .metier * { color: #fbf1df; }' +
        S + '.cpm-def { font-weight: 600; }' +
        S + '.cpm-tete .coord { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; } ' + S + '.cpm-tete .coord > div { border: 2px solid ' + brun + '; border-radius: 999px; padding: 2px 12px; font-weight: 700; background: #fff8ea; }' +
        _pdfIllusCssDeux(S, 'minmax(0, 1fr) 300px', '22px', '36px') +
        S + 'h2 { border: 0; margin: 8px 0 7px; font-family: ' + rond + '; font-size: 15px; color: #a5451f; } ' + S + 'h2 span { color: #a5451f; }' +
        // Les cartes numérotées.
        S + '.cpm-r-exp > .item[data-exp] { position: relative; background: #fff8ea; border: 3px solid ' + brun + '; border-radius: 26px; padding: 8px 16px 9px 66px; margin: 0 6px 11px 0; min-height: 62px; box-shadow: 6px 6px 0 ' + _pdfIllusMix(80, '#000') + '; }' +
        S + '.cpm-r-exp > .item[data-exp]:nth-of-type(3n+2) { box-shadow: 6px 6px 0 ' + _pdfIllusMix(45, '#e07a2f') + '; } ' + S + '.cpm-r-exp > .item[data-exp]:nth-of-type(3n+3) { box-shadow: 6px 6px 0 #e8a92b; }' +
        S + '.cpm-num { position: absolute; left: 14px; top: 10px; font-family: ' + rond + '; font-size: 30px; font-weight: 900; color: var(--cv); }' +
        S + '.item[data-exp] .ligne { display: flex; flex-direction: column; } ' + S + '.item[data-exp] .ligne > .dates { order: -1; font-weight: 800; color: #a5451f; }' +
        S + '.ent-ameliore { color: #7a5a48; font-weight: 600; } ' + S + '.item ul li { margin: 0; line-height: 1.35; }' +
        // La formation : un disque par diplôme.
        S + '.cpm-r-form > .item, ' + S + '.cpm-r-certifs > .item { position: relative; padding-left: 52px; min-height: 40px; margin-bottom: 9px; }' +
        S + '.cpm-r-form > .item::before, ' + S + '.cpm-r-certifs > .item::before { content: ""; position: absolute; left: 0; top: 0; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle, #fbf1df 0 3px, ' + _pdfIllusMix(60, '#e07a2f') + ' 4px 9px, #241a15 10px 13px, #5a4a42 14px, #241a15 15px 20px); }' +
        // La fleur : six pétales ronds.
        S + '.cpm-fleur h2 { text-align: center; }' +
        S + '.cpm-petales { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 4px; padding: 0 0 8px; }' +
        S + '.cpm-fleur .pill { display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: 96px; height: 96px; margin: -5px 0; border-radius: 50%; padding: 4px; text-align: center; font-weight: 800; font-size: 11.5px; line-height: 1.2; overflow-wrap: anywhere; color: #fff; background: var(--cv); }' +
        S + '.cpm-fleur .pill * { color: inherit; } ' + S + '.cpm-fleur .pill:nth-child(6n+2) { background: ' + _pdfIllusMix(45, '#e07a2f') + '; } ' + S + '.cpm-fleur .pill:nth-child(6n+3) { background: #e8a92b; color: ' + brun + '; } ' + S + '.cpm-fleur .pill:nth-child(6n+4) { background: ' + _pdfIllusMix(30, '#c2452d') + '; } ' + S + '.cpm-fleur .pill:nth-child(6n+5) { background: ' + _pdfIllusMix(60, '#2f8f6b') + '; } ' + S + '.cpm-fleur .pill:nth-child(6n) { background: ' + _pdfIllusMix(55, '#7a3b8f') + '; }' +
        S + '.cpm-boite { border: 3px dashed ' + brun + '; border-radius: 20px; padding: 4px 16px 10px; margin-top: 12px; background: #fff8ea; }' +
        S + '.cpm-col .cpm-r-form .ligne, ' + S + '.cpm-col .cpm-r-certifs .ligne { display: flex; flex-direction: column; } ' + S + '.cpm-col .dates { order: -1; font-weight: 800; color: #a5451f; }' +
        _pdfIdeeCssEnLignes(S + '.cpm-boite ') +
        _pdfIdeeCssRappel(S, '36px', 'padding-bottom: 7px; border-bottom: 3px solid ' + brun + ';') +
        S + '.cplt-pied { left: 36px; right: 36px; bottom: 20px; border-top: 0; } .cv.cpm-retro.cpm-p1 .cplt-pied { bottom: 44px; }';
    }
  }
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _pdfIllusHasard: _pdfIllusHasard };
}
