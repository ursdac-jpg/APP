/* ============================================================
   modules/mes-competences/feuille.js
   Dessin de la feuille « Mes compétences » (choix de Denis le 24/12/2026, maquette
   docs/MAQUETTE_DOCUMENT_MES_COMPETENCES_2026-12-24.html, consignes 1051 et 1054). La personne choisit la présentation qui lui parle :
   « L'essentiel d'abord » (au départ), les cartes, le tableau, les cartes à découper, la carte en branches (MESCOMP_PRESENTATIONS).
   Une seule description du contenu (mesCompBlocsDocument, logique.js) et une seule feuille de style, pour l'écran et pour le PDF.
   Les cases « phrases de mes documents » (.mc-bp) et « phrases pour l'oral » (.mc-bo) masquent ce qu'elles nomment.
   Fonctions pures, testables dans Node. Le Word (exportDocx.js) reste une liste simple.
   ============================================================ */

var MESCOMP_PICTOS = {
  savoirFaire: '<path d="M14.5 5.5a4 4 0 0 0-5.3 5.3L3 17l4 4 6.2-6.2a4 4 0 0 0 5.3-5.3l-2.8 2.8-3-3z"/>',
  savoirs: '<path d="M3 5c3-1 6-.6 9 1.4C15 4.4 18 4 21 5v13c-3-1-6-.6-9 1.4C9 17.4 6 17 3 18z"/><path d="M12 6.4v13"/>',
  savoirEtre: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  envies: '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>'
};

var MESCOMP_PRESENTATIONS = [
  { id: 'essentiel', nom: 'L’essentiel d’abord', idee: 'La première page se relit d’un coup d’œil, le détail suit.' },
  { id: 'cartes', nom: 'Les cartes', idee: 'Une carte par compétence, la phrase à dire bien en vue.' },
  { id: 'tableau', nom: 'Le tableau', idee: 'Des colonnes, à suivre ligne après ligne.' },
  { id: 'decouper', nom: 'Les cartes à découper', idee: 'Pour s’entraîner à dire les phrases.' },
  { id: 'branches', nom: 'La carte en branches', idee: 'Tout se voit d’un seul regard, une couleur par famille.' }
];
function mesCompPresentation(id) { return MESCOMP_PRESENTATIONS.filter(function (p) { return p.id === id; })[0] || MESCOMP_PRESENTATIONS[0]; }

var MESCOMP_CSS_FEUILLE =
  '.mcf{color:#1b1b1b;text-align:left;container-type:inline-size;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:"Segoe UI",system-ui,Arial,sans-serif}' +
  '.mcf .mcf-tete h2{font:800 2rem/1.1 "Segoe UI",system-ui,sans-serif;color:#1b1b1b;margin:0 0 .3rem;text-align:left}' +
  '.mcf .mcf-qui{font-size:1rem;font-weight:700;margin-top:.25rem}.mcf .mcf-note{font-size:.75rem;color:#555}' +
  '.mcf .f-savoirFaire{--c:#0b4fb3;--p:#e8f0fc}.mcf .f-savoirs{--c:#5b3599;--p:#f0eafa}.mcf .f-savoirEtre{--c:#1b6e43;--p:#e6f4ec}.mcf .f-envies{--c:#9a4f00;--p:#fdf0e1}' +
  '.mcf .mcf-famille{display:flex;align-items:center;gap:.5rem;background:var(--c);color:#fff;border-radius:8px;padding:.45rem .7rem;font:800 .8rem/1.25 "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;margin:.9rem 0 .5rem;break-after:avoid}' +
  '.mcf .mcf-famille svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.mcf .mcf-colonnes{display:grid;gap:.75rem;align-items:start}.mcf .mcf-colonnes .mcf-famille{min-height:3.1rem}' +
  '.mcf .mcf-etiq{background:var(--p);border-left:5px solid var(--c);border-radius:6px;padding:.55rem .6rem;margin-bottom:.5rem;font-weight:700;font-size:.9rem;line-height:1.3;break-inside:avoid}' +
  '.mcf .mcf-envies{display:flex;flex-wrap:wrap;gap:.5rem}.mcf .mcf-envies .mcf-etiq{margin:0}' +
  '.mcf .mcf-sceau{display:inline-block;font:700 .66rem/1.2 "Segoe UI",system-ui,sans-serif;color:#1b6e43;border:1.5px solid #1b6e43;border-radius:20px;padding:.1rem .5rem;background:#fff}' +
  '.mcf .mcf-etiq .mcf-sceau{display:table;margin-top:.35rem}.mcf .mcf-sceau.autre{color:#444;border-color:#999}' +
  '.mcf .mcf-retenir{border:2.5px solid #1b1f27;border-radius:12px;padding:.85rem 1rem;margin-top:1.1rem;break-inside:avoid}' +
  '.mcf .mcf-retenir h3{font:800 1.05rem/1.2 "Segoe UI",system-ui,sans-serif;color:#1b1b1b;margin:0 0 .5rem;text-align:left;border:0;padding:0;text-transform:none;letter-spacing:0}' +
  '.mcf .mcf-retenir ol{margin:0;padding-left:1.3rem}.mcf .mcf-retenir li{font:1rem/1.45 Georgia,serif;margin-bottom:.45rem}' +
  '.mcf .mcf-detail{margin-top:1.4rem;border-top:2px dashed #b9c0cc;padding-top:.3rem}' +
  '.mcf .mcf-ligne{border-bottom:1px solid #d5d9e0;border-left:4px solid var(--c);padding:.35rem 0 .35rem .75rem;break-inside:avoid}' +
  '.mcf .mcf-lib{font-weight:700;font-size:.9rem;display:flex;flex-wrap:wrap;gap:.45rem;align-items:center}' +
  '.mcf .mcf-dire{font:.85rem/1.4 Georgia,serif;margin-top:.15rem}.mcf .mcf-cv{font-size:.78rem;line-height:1.4;margin-top:.1rem}' +
  '.mcf .mcf-preuve{font:italic .72rem/1.4 Georgia,serif;color:#555;margin-top:.1rem}' +
  '.mcf .pied{font-size:.72rem;color:#666;margin-top:1rem}' +
  '.mcf .mcf-paire{display:grid;grid-template-columns:1fr 1fr;gap:.65rem;margin-bottom:.65rem;break-inside:avoid}' +
  '.mcf .mcf-carte{border:1.5px solid var(--c);border-top:6px solid var(--c);border-radius:10px;padding:.6rem .75rem;break-inside:avoid}' +
  '.mcf .mcf-bulle{background:var(--p);border-radius:10px;padding:.5rem .65rem;margin-top:.5rem;font:.9rem/1.4 Georgia,serif}' +
  '.mcf .mcf-bulle b{display:block;font:800 .62rem "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--c);margin-bottom:.15rem}' +
  '.mcf .mcf-carte .mcf-cv{margin-top:.5rem}.mcf .mcf-carte .mcf-cv b{color:var(--c)}' +
  '.mcf table.mcf-table{width:100%;border-collapse:collapse;margin:.9rem 0 0;color:inherit}' +
  '.mcf .mcf-table th{background:var(--c);color:#fff;text-align:left;vertical-align:middle;padding:.45rem .6rem;border:1px solid var(--c);font:800 .72rem/1.25 "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em}' +
  '.mcf .mcf-table th svg{width:18px;height:18px;vertical-align:-4px;margin-right:.4rem;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.mcf .mcf-table th:first-child{width:36%}.mcf .mcf-table tr{break-inside:avoid}' +
  '.mcf .mcf-table td{border:1px solid #b9c0cc;padding:.5rem .6rem;vertical-align:top;font-size:.78rem;line-height:1.4;background:#fff;color:#1b1b1b}' +
  '.mcf .mcf-table td:first-child{background:var(--p)}.mcf .mcf-table td.mc-bo{font:.88rem/1.4 Georgia,serif}' +
  '.mcf .mcf-jeton{border:1.5px dashed #8a93a3;padding:6px;display:flex}' +
  '.mcf .mcf-jeton>div{flex:1;min-height:54mm;border:3px solid var(--c);border-radius:12px;padding:.75rem .85rem;display:flex;flex-direction:column}' +
  '.mcf .mcf-jeton .mcf-fam{display:flex;gap:.4rem;align-items:center;color:var(--c);font-weight:800;font-size:.66rem;text-transform:uppercase;letter-spacing:.06em}' +
  '.mcf .mcf-jeton .mcf-fam svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.mcf .mcf-jeton .mcf-lib{font-size:1.15rem;line-height:1.25;margin:.6rem 0;display:block}.mcf .mcf-jeton .mcf-dire{font-size:.95rem}' +
  '.mcf .mcf-jeton .mcf-sceau{margin-top:auto;align-self:flex-start}' +
  '.mcf .mcf-jetons .mcf-paire{gap:0;margin:0}' +
  '.mcf .mcf-arbre{display:flex;align-items:center;margin-top:1rem}' +
  '.mcf .mcf-coeur{width:9.4rem;flex:none;border:4px solid #1b1f27;border-radius:80px;padding:1.6rem .6rem;text-align:center;font-weight:800;font-size:1.05rem;line-height:1.25;overflow-wrap:anywhere}' +
  '.mcf .mcf-coeur small{display:block;font-weight:600;font-size:.8rem;margin-top:.35rem;color:#444}' +
  '.mcf .mcf-tronc{width:1.2rem;flex:none;border-top:4px solid #1b1f27}.mcf .mcf-branches{flex:1;min-width:0}' +
  '.mcf .mcf-branche{display:flex;align-items:center;position:relative;padding:.75rem 0;break-inside:avoid}' +
  '.mcf .mcf-branche::before{content:"";width:1rem;flex:none;border-top:4px solid var(--c)}' +
  '.mcf .mcf-branche::after{content:"";position:absolute;left:0;top:0;bottom:0;border-left:4px solid #1b1f27}' +
  '.mcf .mcf-branche:first-child::after{top:50%}.mcf .mcf-branche:last-child::after{bottom:50%}.mcf .mcf-branche:only-child::after{display:none}' +
  '.mcf .mcf-noeud{width:9.4rem;flex:none;background:var(--c);color:#fff;border-radius:14px;padding:.6rem;text-align:center;font-weight:800;font-size:.8rem;line-height:1.3;text-transform:uppercase;letter-spacing:.03em}' +
  '.mcf .mcf-noeud svg{display:block;margin:0 auto .25rem;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.mcf .mcf-lien{width:1rem;flex:none;border-top:4px solid var(--c)}.mcf .mcf-feuilles{flex:1;min-width:0}' +
  '.mcf .mcf-rameau{display:flex;align-items:center;position:relative;padding:.3rem 0;break-inside:avoid}' +
  '.mcf .mcf-rameau::before{content:"";width:.9rem;flex:none;border-top:3px solid var(--c)}' +
  '.mcf .mcf-rameau::after{content:"";position:absolute;left:0;top:0;bottom:0;border-left:4px solid var(--c)}' +
  '.mcf .mcf-rameau:first-child::after{top:50%}.mcf .mcf-rameau:last-child::after{bottom:50%}.mcf .mcf-rameau:only-child::after{display:none}' +
  '.mcf .mcf-rameau>span{flex:1;min-width:0;background:var(--p);border-radius:20px;padding:.65rem 1rem;font-weight:700;font-size:.95rem;line-height:1.25}' +
  '.mcf .mcf-rameau em{font-style:normal;color:#1b6e43;margin-left:.35rem;white-space:nowrap;font-size:.8rem}' +
  '.mcf .serre .mcf-branche{padding:.45rem 0}.mcf .serre .mcf-rameau{padding:.18rem 0}.mcf .serre .mcf-rameau>span{padding:.35rem .9rem;font-size:.83rem}' +
  '.mcf .mc-cache,.mcf [hidden]{display:none!important}' +
  '@container (max-width:460px){.mcf .mcf-colonnes{grid-template-columns:1fr!important;gap:0}.mcf .mcf-colonnes .mcf-famille{min-height:0}' +
  '.mcf .mcf-paire{grid-template-columns:1fr}.mcf .mcf-table,.mcf .mcf-table thead,.mcf .mcf-table tbody,.mcf .mcf-table tr,.mcf .mcf-table th,.mcf .mcf-table td{display:block;width:auto!important}' +
  '.mcf .mcf-arbre{display:block}.mcf .mcf-coeur{margin:0 auto .5rem;width:auto;max-width:14rem;padding:1rem}.mcf .mcf-tronc,.mcf .mcf-lien{display:none}' +
  '.mcf .mcf-branche{display:block;padding:.4rem 0}.mcf .mcf-branche::before,.mcf .mcf-branche::after{display:none}.mcf .mcf-noeud{width:auto;margin-bottom:.2rem}.mcf .mcf-feuilles{margin-left:.6rem}' +
  '.mcf .mcf-table th:not(:first-child){display:none}.mcf .mcf-table td{border-top:0}.mcf .mcf-table td.mc-bo::before{content:"Je peux dire : ";font:700 .7rem "Segoe UI",system-ui,sans-serif}}';

// Feuille de style du PDF : la page A4, ses numéros, et le détail qui commence sur une nouvelle page.
var MESCOMP_CSS_IMPRESSION =
  '@page{size:A4;margin:14mm;@bottom-right{content:"Page " counter(page) " sur " counter(pages);font:8pt "Segoe UI",sans-serif;color:#666}}' +
  'html,body{margin:0;padding:0;background:#fff}body{font-size:11pt}' + MESCOMP_CSS_FEUILLE +
  '.mcf .mcf-detail{break-before:page;border-top:0;margin-top:0;padding-top:0}.mcf .mcf-detail>.mcf-famille:first-child{margin-top:0}';

function _mesCompE(t) {
  if (typeof echapperAttribut === 'function') { return echapperAttribut(t); }
  return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Trois phrases à dire : d'abord celles confirmées par une autre personne, puis les premières de la liste.
function mesCompPhrasesARetenir(blocs) {
  var lignes = (blocs || []).filter(function (b) { return b.t === 'ligne' && b.oral; });
  var choisies = lignes.filter(function (b) { return b.confirme; }).concat(lignes.filter(function (b) { return !b.confirme; }));
  return choisies.slice(0, 3).map(function (b) { return b.oral; });
}

function _mesCompBandeau(famille, titre) {
  return '<div class="mcf-famille f-' + famille + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (MESCOMP_PICTOS[famille] || '') + '</svg><h3 style="margin:0;font:inherit;color:inherit;border:0;padding:0;letter-spacing:inherit">' + _mesCompE(titre) + '</h3></div>';
}

// Les blocs communs, rangés pour le dessin : titre, mentions, familles avec leurs lignes, envies, pied.
function _mesCompRanger(blocs) {
  var d = { titre: '', pied: '', notes: [], familles: [], envies: null };
  var courante = null;
  (blocs || []).forEach(function (b) {
    if (b.t === 'titre') { d.titre = b.texte; }
    else if (b.t === 'meta') { d.notes.push(b.texte); }
    else if (b.t === 'pied') { d.pied = b.texte; }
    else if (b.t === 'section') {
      courante = { famille: b.famille, titre: b.texte, lignes: [] };
      if (b.famille === 'envies') { d.envies = courante; } else { d.familles.push(courante); }
    } else if (courante) { courante.lignes.push(b); }
  });
  return d;
}
function _mesCompTete(d, nom) {
  return '<div class="mcf-tete"><h2>' + _mesCompE(d.titre) + '</h2>' +
    d.notes.map(function (n) { return '<div class="' + (nom && n === nom ? 'mcf-qui' : 'mcf-note') + '">' + _mesCompE(n) + '</div>'; }).join('') + '</div>';
}
// Les mentions d'une ligne (confirmée, précisée par mes mots, écrite par moi).
function _mesCompSceaux(l) {
  return (l.notes || []).map(function (n) {
    var confirme = /^confirmé/.test(n);
    return ' <span class="mcf-sceau' + (confirme ? '' : ' autre') + '">' + (confirme ? '&#10003; ' : '') + _mesCompE(n) + '</span>';
  }).join('');
}
function _mesCompParDeux(t) { var r = []; for (var i = 0; i < t.length; i += 2) { r.push(t.slice(i, i + 2)); } return r; }
// Les envies, avec les phrases de mes documents qui les montrent.
function _mesCompEnviesDetail(d, cp) {
  if (!d.envies) { return ''; }
  return _mesCompBandeau('envies', d.envies.titre) + d.envies.lignes.map(function (l) {
    return '<div class="mcf-ligne f-envies"><div class="mcf-lib">' + _mesCompE(l.libelle) + '</div>' + (l.preuves ? '<div class="mcf-preuve mc-bp' + cp + '">' + _mesCompE(l.preuves) + '</div>' : '') + '</div>';
  }).join('');
}

function _mesCompCorpsEssentiel(d, blocs, cp, co) {
  var h = '';
  if (d.familles.length) {
    h += '<div class="mcf-colonnes" style="grid-template-columns:repeat(' + d.familles.length + ',1fr)">' + d.familles.map(function (s) {
      return '<div class="f-' + s.famille + '">' + _mesCompBandeau(s.famille, s.titre) + s.lignes.map(function (l) {
        return '<div class="mcf-etiq">' + _mesCompE(l.libelle) + (l.confirme ? '<span class="mcf-sceau">&#10003; confirmé</span>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  }
  if (d.envies) {
    h += '<div class="f-envies">' + _mesCompBandeau('envies', d.envies.titre) + '<div class="mcf-envies">' +
      d.envies.lignes.map(function (l) { return '<div class="mcf-etiq">' + _mesCompE(l.libelle) + (l.preuves ? '<div class="mcf-preuve mc-bp' + cp + '">' + _mesCompE(l.preuves) + '</div>' : '') + '</div>'; }).join('') + '</div></div>';
  }
  var phrases = mesCompPhrasesARetenir(blocs);
  if (phrases.length) {
    var titrePhrases = phrases.length === 3 ? 'Trois phrases à retenir' : phrases.length === 2 ? 'Deux phrases à retenir' : 'Une phrase à retenir';
    h += '<div class="mcf-retenir mc-bo' + co + '"><h3>' + titrePhrases + '</h3><ol>' + phrases.map(function (p) { return '<li>' + _mesCompE(p) + '</li>'; }).join('') + '</ol></div>';
  }
  h += '<div class="mcf-detail">' + d.familles.map(function (s) {
    return _mesCompBandeau(s.famille, s.titre) + s.lignes.map(function (l) {
      return '<div class="mcf-ligne f-' + s.famille + '"><div class="mcf-lib">' + _mesCompE(l.libelle) + _mesCompSceaux(l) + '</div>' +
        (l.oral ? '<div class="mcf-dire mc-bo' + co + '">À l’oral : « ' + _mesCompE(l.oral) + ' »</div>' : '') +
        (l.pourLeCV ? '<div class="mcf-cv">Sur mon CV : ' + _mesCompE(l.pourLeCV) + '</div>' : '') +
        (l.preuves ? '<div class="mcf-preuve mc-bp' + cp + '">' + _mesCompE(l.preuves) + '</div>' : '') + '</div>';
    }).join('');
  }).join('');
  return h + '</div>';
}

function _mesCompCorpsCartes(d, cp, co) {
  return d.familles.map(function (s) {
    return _mesCompBandeau(s.famille, s.titre) + _mesCompParDeux(s.lignes).map(function (paire) {
      return '<div class="mcf-paire f-' + s.famille + '">' + paire.map(function (l) {
        return '<div class="mcf-carte"><div class="mcf-lib">' + _mesCompE(l.libelle) + _mesCompSceaux(l) + '</div>' +
          (l.oral ? '<div class="mcf-bulle mc-bo' + co + '"><b>Je peux dire</b>' + _mesCompE(l.oral) + '</div>' : '') +
          (l.pourLeCV ? '<div class="mcf-cv"><b>Sur mon CV :</b> ' + _mesCompE(l.pourLeCV) + '</div>' : '') +
          (l.preuves ? '<div class="mcf-preuve mc-bp' + cp + '">' + _mesCompE(l.preuves) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
  }).join('') + _mesCompEnviesDetail(d, cp);
}

function _mesCompCorpsTableau(d, cp, co) {
  return d.familles.map(function (s) {
    return '<table class="mcf-table f-' + s.famille + '"><thead><tr><th scope="col"><svg viewBox="0 0 24 24" aria-hidden="true">' + (MESCOMP_PICTOS[s.famille] || '') + '</svg>' + _mesCompE(s.titre) + '</th>' +
      '<th scope="col" class="mc-bo' + co + '">Je peux dire</th><th scope="col" class="mc-bp' + cp + '">Dans mes documents</th></tr></thead><tbody>' +
      s.lignes.map(function (l) {
        return '<tr><td><div class="mcf-lib">' + _mesCompE(l.libelle) + _mesCompSceaux(l) + '</div>' + (l.pourLeCV ? '<div class="mcf-cv">Sur mon CV : ' + _mesCompE(l.pourLeCV) + '</div>' : '') + '</td>' +
          '<td class="mc-bo' + co + '">' + _mesCompE(l.oral) + '</td><td class="mc-bp' + cp + '"><div class="mcf-preuve">' + _mesCompE(l.preuves) + '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }).join('') + _mesCompEnviesDetail(d, cp);
}

function _mesCompCorpsDecouper(d, co) {
  var cartes = [];
  d.familles.forEach(function (s) { s.lignes.forEach(function (l) { cartes.push({ s: s, l: l }); }); });
  return '<div class="mcf-jetons">' + _mesCompParDeux(cartes).map(function (paire) {
    return '<div class="mcf-paire">' + paire.map(function (c) {
      return '<div class="mcf-jeton f-' + c.s.famille + '"><div><div class="mcf-fam"><svg viewBox="0 0 24 24" aria-hidden="true">' + (MESCOMP_PICTOS[c.s.famille] || '') + '</svg>' + _mesCompE(c.s.titre) + '</div>' +
        '<div class="mcf-lib">' + _mesCompE(c.l.libelle) + '</div>' +
        (c.l.oral ? '<div class="mcf-dire mc-bo' + co + '">« ' + _mesCompE(c.l.oral) + ' »</div>' : '') +
        (c.l.confirme ? '<span class="mcf-sceau">&#10003; confirmé</span>' : '') + '</div></div>';
    }).join('') + '</div>';
  }).join('') + '</div>';
}

// La personne au centre, une branche par famille (et les envies), puis les phrases à dire sur la page suivante.
function _mesCompCorpsBranches(d, nom, co) {
  var total = d.familles.reduce(function (n, s) { return n + s.lignes.length; }, 0);
  var branches = d.familles.concat(d.envies ? [d.envies] : []);
  var feuilles = total + (d.envies ? d.envies.lignes.length : 0);
  var h = '<div class="mcf-arbre' + (feuilles > 12 ? ' serre' : '') + '"><div class="mcf-coeur">' + _mesCompE(nom || 'Moi') +
    (total ? '<small>' + total + (total > 1 ? ' compétences' : ' compétence') + '</small>' : '') + '</div><div class="mcf-tronc"></div><div class="mcf-branches">' +
    branches.map(function (s) {
      return '<div class="mcf-branche f-' + s.famille + '"><div class="mcf-noeud"><svg viewBox="0 0 24 24" aria-hidden="true">' + (MESCOMP_PICTOS[s.famille] || '') + '</svg>' + _mesCompE(s.titre) + '</div><div class="mcf-lien"></div><div class="mcf-feuilles">' +
        s.lignes.map(function (l) { return '<div class="mcf-rameau"><span>' + _mesCompE(l.libelle) + (l.confirme ? '<em>&#10003; confirmé</em>' : '') + '</span></div>'; }).join('') + '</div></div>';
    }).join('') + '</div></div>';
  var phrases = d.familles.map(function (s) {
    var dites = s.lignes.filter(function (l) { return l.oral; });
    if (!dites.length) { return ''; }
    return _mesCompBandeau(s.famille, s.titre) + dites.map(function (l) {
      return '<div class="mcf-ligne f-' + s.famille + '"><div class="mcf-lib">' + _mesCompE(l.libelle) + '</div><div class="mcf-dire">« ' + _mesCompE(l.oral) + ' »</div></div>';
    }).join('');
  }).join('');
  return h + (phrases ? '<div class="mcf-detail mc-bo' + co + '"><div class="mcf-tete"><h2>Ce que je peux dire</h2></div>' + phrases + '</div>' : '');
}

// blocs : mesCompBlocsDocument(doc) ; nom : doc.nom ; cache : { preuves, oral } à vrai pour omettre ces phrases (impression) ; presentation : un id de MESCOMP_PRESENTATIONS.
function mesCompHtmlFeuille(blocs, nom, cache, presentation) {
  var cp = (cache && cache.preuves) ? ' mc-cache' : '', co = (cache && cache.oral) ? ' mc-cache' : '';
  var d = _mesCompRanger(blocs);
  var id = mesCompPresentation(presentation).id;
  var h = '<div class="mcf">';
  if (id === 'decouper') { h += _mesCompCorpsDecouper(d, co); }
  // Le nom est au centre de la carte : il n'est pas répété sous le titre.
  else if (id === 'branches') { h += _mesCompTete({ titre: d.titre, notes: d.notes.filter(function (n) { return n !== nom; }) }, nom) + _mesCompCorpsBranches(d, nom, co); }
  else { h += _mesCompTete(d, nom) + (id === 'cartes' ? _mesCompCorpsCartes(d, cp, co) : id === 'tableau' ? _mesCompCorpsTableau(d, cp, co) : _mesCompCorpsEssentiel(d, blocs, cp, co)); }
  return h + '<div class="pied">' + _mesCompE(d.pied) + '</div></div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MESCOMP_PRESENTATIONS: MESCOMP_PRESENTATIONS, mesCompPresentation: mesCompPresentation, mesCompHtmlFeuille: mesCompHtmlFeuille, mesCompPhrasesARetenir: mesCompPhrasesARetenir, MESCOMP_CSS_FEUILLE: MESCOMP_CSS_FEUILLE, MESCOMP_CSS_IMPRESSION: MESCOMP_CSS_IMPRESSION };
}
