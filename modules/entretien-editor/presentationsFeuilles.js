/* ============================================================
   presentationsFeuilles.js -- « Ma synthèse », « Mon plan », « Ce qui compte pour moi », les avis sur la
   candidature et les aide-mémoire en PDF, au choix (consignes 1052 et 1054, maquettes docs/MAQUETTE_MES_RESULTATS_2026-12-24.html et
   docs/MAQUETTE_MES_AVIS_2026-12-24.html).

   La personne choisit la présentation, le papier et la couleur. Le choix, l'aperçu et les styles d'impression
   sont ceux de la fiche d'entretien (presentationsEntretien.js). Le contenu vient de la feuille de chaque module :
   elle est découpée par parties puis redessinée, jamais réécrite ici.
   Un seul choix par page (identifiants communs). Le choix est gardé le temps de la visite, dans l'état du module.
   ============================================================ */

var PF_SIMPLE = { id: 'simple', nom: 'La feuille simple', idee: 'Noir sur blanc, comme avant.', mini: 'fiche' };
var PF_PRESENTATIONS = [
  { id: 'couleurs', nom: 'Une couleur par partie', idee: 'Chaque partie a son bandeau : on se repère vite.', mini: 'antiseche' },
  { id: 'cartes', nom: 'Chaque partie dans son cadre', idee: 'Une partie à la fois, l’une après l’autre.', mini: 'cartes' },
  { id: 'grand', nom: 'En grands caractères', idee: 'Tout, en grosses lettres.', mini: 'grand' },
  PF_SIMPLE
];

var PF_TEINTES = ['bleu', 'vert', 'violet', 'orange'];

var PF_CSS = '.note{font-size:9.5pt;color:#444}p{margin:4px 0}ul,ol{margin:4px 0;padding-left:20px}li{margin:3px 0}h3{font-size:11pt;margin:9px 0 2px;color:var(--c,#1b1b1b);break-after:avoid}h4{font-size:10.5pt;margin:7px 0 2px;break-after:avoid}' +
  '.piste{border:1.5px solid var(--c);border-radius:9px;padding:6px 10px;margin:7px 0;break-inside:avoid}.case{display:inline-block;width:1.1em;height:1.1em;border:2px solid var(--c);border-radius:3px;margin-right:.5rem;vertical-align:-.2em;text-align:center;line-height:1em}ul.actions,ul.cocher-texte{list-style:none;padding-left:0}' +
  '.col{border:1.5px solid var(--c);border-radius:9px;padding:5px 10px;margin:6px 0;break-inside:avoid}.col b{display:block}' +
  '.cadre{border:2.5px solid var(--c);border-radius:13px;padding:7px 13px;margin-bottom:9px;break-inside:avoid}.cadre>h2{margin:0 0 6px;font:800 13pt/1.2 "Segoe UI",Arial,sans-serif;color:var(--c)}' +
  '.semaines{display:grid;grid-template-columns:1fr 1fr;gap:0 11px}' +
  '.grand{font-size:14.5pt}.grand h3,.grand h4{font-size:14pt}.grand .note{font-size:11.5pt}.grand li{margin:7px 0}';

// Les avis sur la candidature (« Analyser ma candidature », « Point sur ma situation », « Un regard sur mon CV ») :
// les mêmes présentations, avec « L'essentiel d'abord ».
function pfListeAvis(idee) {
  return [{ id: 'essentiel', nom: 'L’essentiel d’abord', idee: idee, mini: 'chemin' }, PF_PRESENTATIONS[0], PF_PRESENTATIONS[2], PF_SIMPLE];
}
var PF_CSS_AVIS = '.muted{font-size:9.5pt;color:#444}.lbl{font-weight:700;margin:6px 0 1px;break-after:avoid}.niv{font-weight:400;color:#444}.just{font-style:italic}li{break-inside:avoid}' +
  '.item,.frein{border:1.5px solid var(--c);border-radius:9px;padding:2px 10px 6px;margin:7px 0}.item{break-inside:avoid}' +
  '.detresse{border:2px solid #b45309;border-radius:9px;padding:6px 10px;margin:8px 0}.detresse .num{font-size:16pt;font-weight:800;margin:0}' +
  '.ligne{display:inline-block;width:65%;border-bottom:1px solid #9ca3af}ul.actions li{padding-left:1.65em;text-indent:-1.65em}ul.actions li *{text-indent:0}' +
  '.grand .muted{font-size:11.5pt}';

// Les aide-mémoire (« Les mots de mon CV », les chiffres) : leur feuille de départ est construite ici.
// « parties » : [{ titre, corps }], textes déjà protégés. « La feuille simple » est cette page telle quelle.
var PF_CSS_FEUILLE = 'body{font-family:"Segoe UI",Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111;margin:0}h1{font-size:17pt;margin:0 0 8px}h2{font-size:12.5pt;margin:14px 0 4px;border-bottom:1px solid #999;break-after:avoid}p{margin:4px 0}ul{margin:4px 0;padding-left:20px}ul.cocher-texte{list-style:none;padding-left:0}li{margin:4px 0;break-inside:avoid}' +
  '.avant{border:1px solid #999;border-radius:6px;padding:3px 9px;margin:6px 0;break-inside:avoid}.val{font-size:13pt;font-weight:700}.src{font-size:9pt;color:#444}p.sous{font-weight:700;margin:9px 0 2px;break-after:avoid}p.ligne{margin:1px 0}' +
  'table{border-collapse:collapse;width:100%;font-size:9.5pt}th,td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top}tr{break-inside:avoid}.pied{margin-top:12px;font-size:9pt;color:#444}';
var PF_CSS_AIDE = '.avant{border:1.5px solid var(--c);border-radius:9px;padding:4px 10px;margin:7px 0;break-inside:avoid}.avant .apres{font-size:12.5pt}.avant .apres b{color:var(--c)}' +
  '.val{font-size:15pt;font-weight:800;color:var(--c);margin:2px 0}.src{font-size:9pt;color:#444}p.sous{font-weight:800;font-size:12pt;color:var(--c);margin:10px 0 2px;break-after:avoid}p.ligne{margin:1px 0}ul.cocher-texte li{padding-left:1.5em;text-indent:-1.5em}' +
  'table{border-collapse:collapse;width:100%;font-size:9.5pt}th,td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top}th{color:var(--c)}tr{break-inside:avoid}.cadre{break-inside:auto}.grand table{font-size:11pt}.grand .val{font-size:19pt}';
function pfFeuille(d) {
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + d.titre + '</title><style>' + PF_CSS_FEUILLE + '</style></head><body><h1>' + d.titre + '</h1>' + (d.debut || '') +
    d.parties.map(function (x) { return '<h2>' + x.titre + '</h2>' + x.corps; }).join('') + '<div class="pied">' + (d.pied || '') + '</div></body></html>';
}

// Une liste, avec des cases à cocher si demandé. Les textes arrivent déjà protégés.
function pfListe(textes, cocher) {
  if (!textes.length) { return ''; }
  return '<ul' + (cocher ? ' class="actions"' : '') + '>' + textes.map(function (x) { return '<li>' + (cocher ? '<span class="case"></span>' : '') + x + '</li>'; }).join('') + '</ul>';
}

// La feuille d'un module découpée en titre, début, parties (un titre « h2 » et son contenu) et pied.
function pfDecouper(html) {
  var s = String(html || '');
  var doc = (/<title>([\s\S]*?)<\/title>/.exec(s) || ['', ''])[1];
  var corps = s.slice(s.indexOf('<body>') + 6, s.lastIndexOf('</body>'));
  var titre = '', pied = '', i = corps.lastIndexOf('<div class="pied">');
  if (i >= 0) { pied = corps.slice(i + '<div class="pied">'.length, corps.lastIndexOf('</div>')); corps = corps.slice(0, i); }
  corps = corps.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<h1>([\s\S]*?)<\/h1>/, function (_, t) { titre = t.replace(/^\s*&#\d+;(&#\d+;)*\s*/, ''); return ''; })
    .replace(/<div class="carte">([\s\S]*?)<\/div>(?=<div class="carte">|$)/g, '$1');   // une carte de « Ce qui compte » = une partie
  var morceaux = corps.split('<h2>');
  return { doc: doc, titre: titre, debut: morceaux.shift(), pied: pied, parties: morceaux.map(function (m) {
    var j = m.indexOf('</h2>');
    return { titre: m.slice(0, j), corps: m.slice(j + 5) };
  }) };
}

// « source » : la feuille du module. options : { format, palette }. « essentiel » : ne garder que certaines parties.
// « styles » : ceux propres au contenu du module.
function pfHtmlDocument(source, id, options, essentiel, styles) {
  if (!source) { return ''; }
  var o = options || {}, petit = o.format === 'A5';
  var couleur = o.palette && o.palette.primaire ? '#' + String(o.palette.primaire).replace('#', '') : '';
  if (id === 'simple') {
    return source.replace('</style>', '@page{size:' + (petit ? 'A5' : 'A4') + ';margin:' + (petit ? 9 : 16) + 'mm}' + (petit ? 'body{font-size:9pt}' : '') +
      (couleur ? 'h1,h2,h3{color:' + couleur + ';border-color:' + couleur + '}' : '') + '</style>');
  }
  var t = pfDecouper(source);
  var parties = (id === 'essentiel' && essentiel) ? essentiel(t.parties) : t.parties;
  var corps = parties.map(function (x, i) {
    var teinte = PF_TEINTES[i % PF_TEINTES.length];
    var contenu = x.corps.replace(/<ul>(?=<li>☐)/g, '<ul class="cocher-texte">');
    if (id === 'cartes') { return '<section class="cadre ' + teinte + '"><h2>' + x.titre + '</h2>' + contenu + '</section>'; }
    return '<div class="' + teinte + '"><div class="bandeau ' + teinte + '"><span>' + x.titre + '</span></div>' + contenu + '</div>';
  }).join('');
  // En cadres, les semaines du plan se lisent côte à côte.
  if (id === 'cartes') { corps = corps.replace(/(<section class="cadre [a-z]+"><h2>Semaine \d[\s\S]*?<\/section>)+/, function (m) { return '<div class="semaines">' + m + '</div>'; }); }
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + t.doc + '</title><style>' + PE_CSS + PF_CSS + (styles || '') +
    (petit ? PE_CSS_A5 + '.grand{font-size:12pt}.semaines{display:block}' : '') + peCssCouleur(o.palette) + '</style></head><body>' +
    '<div class="' + (id === 'grand' ? 'grand' : '') + '"><div class="tete"><h1>' + t.titre + '</h1></div>' + t.debut + corps + '<p class="pied">' + t.pied + '</p></div></body></html>';
}

// La « config » du choix (voir peHtmlReglages). d : { cle, depot(), source(), fichier, liste, essentiel, styles, apres() }.
function pfConfig(d) {
  var cfg = {
    cle: d.cle, liste: d.liste || PF_PRESENTATIONS, word: null, objet: 'feuille', question: 'Comment présenter votre feuille ?',
    bouton: 'Imprimer ou enregistrer en PDF', depot: d.depot,
    marge: function (c) { return c.format === 'A5' ? 34 : (c.presentation === 'simple' ? 60 : 49); },
    html: function (_, c) { return pfHtmlDocument(d.source(), c.presentation, peOptions(c), d.essentiel, d.styles); },
    suite: function (c) {
      if (c.presentation === 'simple' && c.couleur === 'parties') { document.getElementById('peLegende').textContent = 'Noir sur blanc'; }
    },
    imprimer: function (c) {
      var html = cfg.html(null, c);
      if (!html) { if (typeof afficherToast === 'function') { afficherToast('Rien à imprimer pour l’instant.', 5000); } return; }
      if (typeof ucpmImprimerDocument !== 'function') { if (typeof afficherToast === 'function') { afficherToast('L’impression n’est pas disponible pour le moment.', 5000); } return; }
      ucpmImprimerDocument(d.fichier, html);
      if (d.apres) { d.apres(); }
    }
  };
  return cfg;
}

// Le bloc « La mise en page », avec l'habillage du module (classe de ses blocs) et, au besoin, une phrase sous le titre.
function pfHtmlBloc(cfg, classe, note) {
  return '<div class="' + classe + ' pf-mise"><h2><i class="bi bi-printer" aria-hidden="true"></i> La mise en page</h2>' +
    (note ? '<p class="text-muted mb-0">' + note + '</p>' : '') + peHtmlReglages(cfg) + '</div>';
}

// Export CommonJS protégé (tests/presentationsFeuilles.test.js), sans effet dans le navigateur.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PF_PRESENTATIONS: PF_PRESENTATIONS, pfListeAvis: pfListeAvis, pfListe: pfListe, pfDecouper: pfDecouper, pfHtmlDocument: pfHtmlDocument, pfConfig: pfConfig, pfFeuille: pfFeuille, PF_CSS_AIDE: PF_CSS_AIDE };
}
