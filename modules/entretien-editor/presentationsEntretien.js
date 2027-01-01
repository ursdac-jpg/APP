/* ============================================================
   modules/entretien-editor/presentationsEntretien.js (24/12/2026, consigne 1052)
   ------------------------------------------------------------
   La fiche d'entretien en PDF, au choix de la personne (maquette docs/MAQUETTE_FICHE_ENTRETIEN_2026-12-24.html) :
   « Le chemin », « L'antisèche », « Les cartes à découper », « En grands caractères », ou la fiche comme avant
   (le Word imprimé, avec la couleur choisie). Le contenu est celui de la fiche (normaliserDonneesEntretien) ;
   les gestes et les phrases du jour J viennent de SE_JOUR (schemasEntretien.js), jamais recopiés.
   Le choix est gardé dans dossier.presentationEntretien (donc avec la disquette).
   ============================================================ */

var PE_PRESENTATIONS = [
  { id: 'chemin', nom: 'Le chemin', idee: 'L’entretien dans l’ordre, d’avant jusqu’au merci.' },
  { id: 'antiseche', nom: 'L’antisèche', idee: 'Une seule page, à relire dans la salle d’attente.' },
  { id: 'cartes', nom: 'Les cartes à découper', idee: 'Une question par carte, pour s’entraîner.' },
  { id: 'grand', nom: 'En grands caractères', idee: 'Tout, en grosses lettres.' },
  { id: 'fiche', nom: 'La fiche simple', idee: 'Comme le Word, avec la couleur choisie.' }
];

function peId(id) { return PE_PRESENTATIONS.some(function (p) { return p.id === id; }) ? id : PE_PRESENTATIONS[0].id; }

var PE_PICTOS = {
  liste: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  porte: '<path d="M5 21V4h11v17"/><path d="M3 21h18"/><circle cx="13" cy="12.5" r=".6"/>',
  parole: '<path d="M4 5h16v11H9l-5 4z"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7"/><path d="M12 17h.01"/>',
  lettre: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>'
};

var PE_CSS =
  '@page{size:A4;margin:13mm;@bottom-right{content:"Page " counter(page) " sur " counter(pages);font:8pt "Segoe UI",sans-serif;color:#666}}' +
  '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'html,body{margin:0;padding:0;background:#fff;color:#1b1b1b;font:11pt/1.4 "Segoe UI",system-ui,Arial,sans-serif}' +
  '.tete{border-bottom:4px solid #1b1f27;padding-bottom:9px;margin-bottom:16px}.tete h1{font:800 26pt/1.1 "Segoe UI",Arial,sans-serif;margin:0}.tete p{margin:4px 0 0;color:#444}' +
  'svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.bleu{--c:#0b4fb3;--p:#e8f0fc}.violet{--c:#5b3599;--p:#f0eafa}.vert{--c:#1b6e43;--p:#e6f4ec}.orange{--c:#9a4f00;--p:#fdf0e1}' +
  '.bandeau{display:flex;gap:10px;align-items:center;background:var(--c);color:#fff;border-radius:9px;padding:7px 12px;font-weight:800;text-transform:uppercase;font-size:10pt;letter-spacing:.05em;margin:13px 0 9px;break-after:avoid}' +
  '.puces{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}.puces span{background:var(--p);border:1.5px solid var(--c);border-radius:20px;padding:2px 10px;font-weight:700;font-size:10pt}' +
  '.amorce{font:10.5pt/1.4 Georgia,serif;margin-top:4px}.dire{background:var(--p);border-radius:9px;padding:7px 11px;font:11.5pt/1.4 Georgia,serif;margin-top:6px;break-inside:avoid}' +
  '.pas{list-style:none;margin:0;padding:0}.pas li{display:flex;gap:10px;align-items:center;margin-bottom:6px;break-inside:avoid;font-weight:700}' +
  '.pas b{flex:0 0 26px;height:26px;border-radius:50%;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:center;font-size:10pt}' +
  '.cocher{list-style:none;margin:0;padding:0}.cocher li{display:flex;gap:10px;margin-bottom:7px;break-inside:avoid}' +
  '.cocher li::before{content:"";flex:0 0 16px;height:16px;border:2px solid var(--c);border-radius:4px;margin-top:1px}' +
  '.pied{font-size:8.5pt;color:#666;margin-top:16px;break-before:avoid}.grand+.pied{margin-top:4px}.grand .orange li:last-child{margin-bottom:0}' +
  '.etape{display:flex;gap:14px}.borne{flex:0 0 44px;display:flex;flex-direction:column;align-items:center}' +
  '.borne .rond{width:44px;height:44px;border-radius:50%;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:center}' +
  '.borne .fil{flex:1;width:4px;background:#c9d1de;margin:4px 0}.etape.derniere .fil{display:none}' +
  '.corps{flex:1;min-width:0;padding-bottom:16px}.etape h2{margin:0 0 8px;font:800 15.5pt/1.2 "Segoe UI",Arial,sans-serif;color:var(--c);padding-top:8px;break-after:avoid}' +
  '.q{border-left:5px solid var(--c);padding:3px 0 3px 12px;margin-bottom:11px;break-inside:avoid}.q>strong{display:block}' +
  '.deux{display:grid;grid-template-columns:5fr 7fr;gap:14px;align-items:start}' +
  '.anti table{width:100%;border-collapse:collapse;font-size:9.5pt;line-height:1.35}.anti td{border:1px solid #c3c9d3;padding:5px 7px;vertical-align:top}' +
  '.anti tr{break-inside:avoid}.anti td:first-child{width:54%}.anti td:last-child{background:#e6f4ec;font-weight:800}' +
  '.anti .pas li,.anti ul{font-size:10pt}.anti ul{margin:0;padding-left:17px;line-height:1.45}.anti .dire{font-size:10pt}' +
  '.anti.serre table{font-size:8.5pt}.anti.serre td{padding:3px 6px}.anti.serre .pas li,.anti.serre ul,.anti.serre .dire{font-size:9pt}' +
  '.jetons{display:grid;grid-template-columns:1fr 1fr}.jeton{border:1.5px dashed #8a93a3;padding:6px;display:flex;break-inside:avoid}' +
  '.jeton>div{flex:1;min-height:58mm;border:3px solid var(--c);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}' +
  '.jeton .quoi{color:var(--c);font-weight:800;font-size:8.5pt;text-transform:uppercase;letter-spacing:.06em}.jeton strong{font-size:11pt;line-height:1.3}' +
  '.jeton .pas li{font-size:9.5pt;margin-bottom:2px}.jeton .pas b{flex-basis:19px;height:19px;font-size:8pt}' +
  '.jeton ul{margin:0;padding-left:16px;font-size:9.5pt;line-height:1.45}.jeton .amorce{margin-top:auto}' +
  '.grand .bandeau{font-size:13.5pt;padding:10px 13px}.grand .q{margin-bottom:19px;padding-left:15px;border-left-width:7px}.grand .q>strong{font-size:16pt;line-height:1.3}' +
  '.grand .puces span{font-size:13.5pt;padding:4px 14px}.grand .amorce,.grand .dire,.grand p{font-size:14pt}.grand .pas li,.grand .cocher li{font-size:14pt;margin-bottom:11px}' +
  '.grand .pas b{flex-basis:34px;height:34px;font-size:13pt}.grand .cocher li::before{flex-basis:21px;height:21px}';

function _peSvg(nom) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + PE_PICTOS[nom] + '</svg>'; }
function _peE(t) { return seEchapper(t); }
function _peIdees(d) { return seIdees(d.presentation); }
function _pePas(l) { return '<ol class="pas">' + l.map(function (t, i) { return '<li><b>' + (i + 1) + '</b><span>' + _peE(t) + '</span></li>'; }).join('') + '</ol>'; }
// La présentation : des pas numérotés quand la réponse donne des idées, sinon le texte tel quel.
function _peMePresenter(d) {
  var idees = _peIdees(d);
  if (idees.length > 1) { return _pePas(idees); }
  return d.presentation ? '<p>' + _peE(d.presentation) + '</p>' : '';
}
function _peCocher(l) { return '<ul class="cocher">' + l.map(function (t) { return '<li><span>' + _peE(t) + '</span></li>'; }).join('') + '</ul>'; }
function _pePoints(l) { return '<ul>' + l.map(function (t) { return '<li>' + _peE(t) + '</li>'; }).join('') + '</ul>'; }
function _pePuces(q) {
  var pistes = (q.pistes || []).filter(Boolean);
  return pistes.length ? '<div class="puces">' + pistes.map(function (p) { return '<span>' + _peE(p) + '</span>'; }).join('') + '</div>' : '';
}
function _peQuestion(q, i) {
  return '<div class="q vert"><strong>' + (i + 1) + '. ' + _peE(q.question) + '</strong>' + _pePuces(q) +
    (q.amorce ? '<div class="amorce">Je commence par : « ' + _peE(q.amorce) + ' »</div>' : '') + '</div>';
}

// Le jour J (SE_JOUR) : la phrase à dire avec le nom de la personne ; les gestes à cocher.
function _pePhrase(j, nom) { return j[3].replace('{nom}', function () { return nom; }); }
function _peGestes(liste, nom) {
  return '<ul class="cocher">' + liste.map(function (j) {
    return '<li><span><b>' + j[1] + '.</b> ' + j[2] + (j[3] ? '<span class="dire" style="display:block">' + _pePhrase(j, nom) + '</span>' : '') + '</span></li>';
  }).join('') + '</ul>';
}
function _peTete(d, nom) {
  var ligne = [nom === '…' ? '' : nom, d.metierVise, d.entreprise].filter(Boolean).map(function (t) { return t === nom ? t : _peE(t); }).join(' · ');
  return '<div class="tete"><h1>Mon entretien</h1>' + (ligne ? '<p>' + ligne + '</p>' : '') + '</div>';
}
function _peBandeau(couleur, picto, titre) { return '<div class="bandeau ' + couleur + '">' + _peSvg(picto) + '<span>' + titre + '</span></div>'; }

function _peChemin(d, nom) {
  var etapes = [];
  if (d.pointsAPreparer.length) { etapes.push(['violet', 'liste', 'Avant : je prépare', _peCocher(d.pointsAPreparer)]); }
  etapes.push(['orange', 'porte', 'J’arrive', _peGestes(SE_JOUR.slice(0, 5), nom)]);
  var moi = _peMePresenter(d);
  if (moi) { etapes.push(['bleu', 'parole', 'Je me présente', moi]); }
  if (d.questionsAnticipees.length) { etapes.push(['vert', 'question', 'Leurs questions', d.questionsAnticipees.map(_peQuestion).join('')]); }
  if (d.questionsDuCandidat.length) { etapes.push(['bleu', 'parole', 'Mes questions', _peCocher(d.questionsDuCandidat)]); }
  etapes.push(['orange', 'lettre', 'Je remercie', _peGestes(SE_JOUR.slice(5), nom)]);
  return _peTete(d, nom) + etapes.map(function (e, i) {
    return '<div class="etape ' + e[0] + (i === etapes.length - 1 ? ' derniere' : '') + '"><div class="borne"><div class="rond">' + _peSvg(e[1]) + '</div><div class="fil"></div></div>' +
      '<div class="corps"><h2>' + e[2] + '</h2>' + e[3] + '</div></div>';
  }).join('');
}

function _peAntiseche(d, nom) {
  var moi = _peMePresenter(d);
  var gauche = (moi ? _peBandeau('bleu', 'parole', 'Je me présente') + '<div class="bleu">' + moi + '</div>' : '') +
    (d.questionsDuCandidat.length ? _peBandeau('violet', 'question', 'Mes questions') + _pePoints(d.questionsDuCandidat) : '') +
    _peBandeau('orange', 'porte', 'Ne pas oublier') + '<div class="orange"><div class="dire">' + _pePhrase(SE_JOUR[3], nom) + '</div><div class="dire">' + _pePhrase(SE_JOUR[5], nom) + '</div></div>';
  var droite = d.questionsAnticipees.length ? _peBandeau('vert', 'question', 'Leurs questions, mes mots') + '<table>' +
    d.questionsAnticipees.map(function (q) { return '<tr><td>' + _peE(q.question) + '</td><td>' + (q.pistes || []).filter(Boolean).map(_peE).join(' · ') + '</td></tr>'; }).join('') + '</table>' : '';
  return '<div class="anti' + (d.questionsAnticipees.length > 9 ? ' serre' : '') + '">' + _peTete(d, nom) + '<div class="deux"><div>' + gauche + '</div><div>' + droite + '</div></div></div>';
}

function _peCartes(d) {
  var cartes = [];
  var moi = _peMePresenter(d);
  if (moi) { cartes.push(['bleu', '<div class="quoi">Pour commencer</div><strong>Je me présente</strong>' + moi]); }
  d.questionsAnticipees.forEach(function (q, i) {
    cartes.push(['vert', '<div class="quoi">Leur question ' + (i + 1) + '</div><strong>' + _peE(q.question) + '</strong>' + _pePuces(q) + (q.amorce ? '<div class="amorce">« ' + _peE(q.amorce) + ' »</div>' : '')]);
  });
  if (d.questionsDuCandidat.length) { cartes.push(['bleu', '<div class="quoi">À la fin</div><strong>Mes questions</strong>' + _pePoints(d.questionsDuCandidat)]); }
  return '<div class="jetons">' + cartes.map(function (c) { return '<div class="jeton ' + c[0] + '"><div>' + c[1] + '</div></div>'; }).join('') + '</div>';
}

function _peGrand(d, nom) {
  var moi = _peMePresenter(d);
  return '<div class="grand">' + _peTete(d, nom) +
    (moi ? _peBandeau('bleu', 'parole', 'Je me présente') + '<div class="bleu">' + moi + '</div>' : '') +
    (d.questionsAnticipees.length ? _peBandeau('vert', 'question', 'Leurs questions') + d.questionsAnticipees.map(_peQuestion).join('') : '') +
    (d.questionsDuCandidat.length ? _peBandeau('bleu', 'parole', 'Mes questions') + '<div class="bleu">' + _peCocher(d.questionsDuCandidat) + '</div>' : '') +
    (d.pointsAPreparer.length ? _peBandeau('violet', 'liste', 'Ce que je prépare') + '<div class="violet">' + _peCocher(d.pointsAPreparer) + '</div>' : '') +
    _peBandeau('orange', 'porte', 'Le jour J') + '<div class="orange">' + _peGestes(SE_JOUR, nom) + '</div></div>';
}

// Petit format : le même contenu, rien de coupé ; il prend seulement plus de pages.
var PE_CSS_A5 =
  '@page{size:A5;margin:9mm}html,body{font-size:9.5pt}.tete h1{font-size:18pt}.deux{display:block}.etape{gap:9px}.borne{flex-basis:32px}.borne .rond{width:32px;height:32px}.borne svg{width:18px;height:18px}' +
  '.etape h2{font-size:12.5pt;padding-top:5px}.jeton>div{min-height:44mm;padding:8px 9px}.jeton strong{font-size:9.5pt}.jeton .pas li,.jeton ul{font-size:8pt}.jeton .puces span{font-size:8pt}.jeton .amorce{font-size:8.5pt}' +
  '.grand .q>strong{font-size:13.5pt}.grand .puces span{font-size:11.5pt}.grand .amorce,.grand .dire,.grand p,.grand .pas li,.grand .cocher li{font-size:12pt}';

// Une seule couleur pour toutes les parties (les couleurs du CV) ; sans choix, une couleur par partie.
function peCssCouleur(palette) {
  if (!palette || !palette.primaire) { return ''; }
  var p = '#' + String(palette.primaire).replace('#', ''), t = '#' + String(palette.teinte || 'f1f1f1').replace('#', '');
  return '.bleu,.violet,.vert,.orange{--c:' + p + ';--p:' + t + '}.anti td:last-child{background:' + t + '}';
}

// Le document complet à imprimer, pour les quatre présentations dessinées ici (« fiche » passe par le Word, dans js/app.js).
// options : { date, format: 'A4' ou 'A5', palette : { primaire, teinte } }.
function peHtmlDocument(dossierSource, id, options) {
  var o = options || {};
  var d = normaliserDonneesEntretien(dossierSource);
  var nom = _peE(seNom(d));
  var choix = peId(id);
  var corps = choix === 'antiseche' ? _peAntiseche(d, nom) : choix === 'cartes' ? _peCartes(d) : choix === 'grand' ? _peGrand(d, nom) : _peChemin(d, nom);
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Mon entretien</title><style>' + PE_CSS + (o.format === 'A5' ? PE_CSS_A5 : '') + peCssCouleur(o.palette) + '</style></head><body>' + corps +
    '<p class="pied">Fiche établie le ' + _peE(o.date || new Date().toLocaleDateString('fr-FR')) + '.</p></body></html>';
}

// Petit dessin de chaque présentation, pour la reconnaître d'un coup d'œil.
function _peMiniature(id) {
  var r = function (x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1" fill="' + c + '"/>'; };
  var B = '#0b4fb3', V = '#5b3599', G = '#1b6e43', O = '#9a4f00', N = '#9ca3af', T = '#111827';
  var dessin = {
    chemin: r(6, 7, 34, 5, T) + '<path d="M11 22V66" stroke="#c9d1de" stroke-width="2"/>' + [[V, 22], [O, 36], [B, 50], [G, 66]].map(function (p) {
      return '<circle cx="11" cy="' + p[1] + '" r="4.5" fill="' + p[0] + '"/>' + r(19, p[1] - 5, 26, 3, p[0]) + r(19, p[1], 34, 2, N) + r(19, p[1] + 4, 28, 2, N);
    }).join(''),
    antiseche: r(6, 7, 34, 5, T) + r(6, 18, 18, 5, B) + [26, 30, 34, 38].map(function (y) { return r(6, y, 18, 2, N); }).join('') + r(6, 45, 18, 5, O) + r(6, 53, 18, 10, '#fdf0e1') +
      r(27, 18, 27, 5, G) + [25, 32, 39, 46, 53, 60].map(function (y) { return r(27, y, 14, 5, '#f3f4f6') + r(42, y, 12, 5, '#e6f4ec'); }).join(''),
    cartes: [6, 31].map(function (x) { return [7, 31, 55].map(function (y) { return '<rect x="' + x + '" y="' + y + '" width="23" height="21" rx="3" fill="#fff" stroke="' + G + '" stroke-width="1.5"/>' + r(x + 3, y + 4, 17, 2, T) + r(x + 3, y + 10, 7, 4, '#e6f4ec') + r(x + 12, y + 10, 7, 4, '#e6f4ec'); }).join(''); }).join('') + '<path d="M2 29.5H58M2 53.5H58M30 2V80" stroke="#8a93a3" stroke-width=".8" stroke-dasharray="2 2" fill="none"/>',
    grand: r(6, 7, 42, 7, T) + r(6, 19, 48, 9, B) + r(6, 33, 40, 6, T) + r(6, 43, 30, 6, N) + r(6, 55, 46, 6, T) + r(6, 65, 36, 6, N),
    fiche: r(6, 8, 36, 4, B) + r(6, 14, 48, 1.5, B) + r(6, 19, 30, 2, N) + [28, 33, 38, 43, 48, 53, 58, 63, 68].map(function (y) { return r(6, y, y % 2 ? 46 : 40, 2, N); }).join('')
  };
  return '<svg viewBox="0 0 60 81" width="54" height="73" aria-hidden="true"><rect x=".5" y=".5" width="59" height="80" fill="#fff" stroke="#d1d5db"/>' + (dessin[id] || '') + '</svg>';
}

// ---------------- Le choix de la personne, dans « La mise en page » (consigne 1057) : rien n'est imprimé sans lui. ----------------
// Il est gardé dans le dossier (donc sur la disquette) : { presentation: '' ou un id, format: '', 'A4' ou 'A5', couleur: 'parties' ou une couleur du CV }.
var PE_COULEURS = ['bleu', 'vert', 'noir', 'gris', 'turquoise', 'bleuMarine'];
// Le même choix sert à plusieurs documents : chacun donne sa « config » (où garder le choix, ses présentations, son dessin).
// Sans config, c'est la fiche d'entretien rapide ; « word » désigne la présentation qui passe par le Word (A4 seulement).
// Facultatif : depot() (où garder le choix, sinon le dossier), marge(choix) (de l'aperçu), objet (« feuille »), suite(choix, complet).
function _peDepot(cfg) { return cfg.depot ? cfg.depot() : dossier; }
var PE_FICHE = {
  cle: 'miseEnPageEntretien', liste: PE_PRESENTATIONS, word: 'fiche', question: 'Comment présenter votre fiche ?',
  html: function (d, c) { return peHtmlDocument(d, c.presentation, peOptions(c)); },
  apres: function () { chargerApercuEntretienInline('clair'); }
};
function peChoix(d, config) {
  var cfg = config || PE_FICHE;
  var c = (d && d[cfg.cle]) || {};
  var presentation = cfg.liste.some(function (p) { return p.id === c.presentation; }) ? c.presentation : '';
  var format = (c.format === 'A4' || (c.format === 'A5' && !(cfg.word && presentation === cfg.word))) ? c.format : '';   // la fiche simple : A4 seulement
  var couleur = PE_COULEURS.indexOf(c.couleur) >= 0 ? c.couleur : 'parties';
  return { presentation: presentation, format: format, couleur: couleur };
}
function peNomCouleur(c) {
  var id = c.couleur === 'parties' ? (c.presentation === 'fiche' ? 'bleu' : '') : c.couleur;
  if (!id) { return 'une couleur par partie'; }
  return _peNomPalette(id).toLowerCase();
}
function peOptions(c) {
  var palette = (c.couleur !== 'parties' && typeof PALETTES_COULEURS_CV !== 'undefined') ? PALETTES_COULEURS_CV[c.couleur] : null;
  return { format: c.format || 'A4', palette: palette };
}
// Le nom d'une couleur sans son numéro de nuance (« Vert 10/10 » devient « Vert »).
function _peNomPalette(id) {
  var palette = typeof PALETTES_COULEURS_CV !== 'undefined' ? PALETTES_COULEURS_CV[id] : null;
  return String((palette && palette.nom) || id).replace(/\s*\d+\/\d+$/, '');
}
// La phrase au-dessus des boutons « Exporter ».
function peResume(d) {
  var c = peChoix(d);
  if (!c.presentation || !c.format) { return 'Pour le PDF, choisissez d’abord la présentation et le papier : touchez « Retour ».'; }
  var nom = PE_PRESENTATIONS.filter(function (p) { return p.id === c.presentation; })[0].nom;
  return 'Votre PDF : <b>' + nom + '</b>, papier <b>' + c.format + '</b>, ' + peNomCouleur(c) + '.';
}
function peHtmlReglages(config) {
  var cfg = config || PE_FICHE;
  var titre = function (n, t) { return '<h4 class="pe-titre"><span>' + n + '</span>' + t + '</h4>'; };
  var format = function (id, texte) { return '<button type="button" class="pe-format" data-pe-format="' + id + '" aria-pressed="false"><b>' + id + '</b><small>' + texte + '</small></button>'; };
  var couleurs = ['parties'].concat(PE_COULEURS).map(function (id) {
    var palette = typeof PALETTES_COULEURS_CV !== 'undefined' ? PALETTES_COULEURS_CV[id] : null;
    var nom = id === 'parties' ? 'Une couleur par partie' : _peNomPalette(id);
    return '<button type="button" class="pe-pastille" data-pe-couleur="' + id + '" title="' + nom + '" aria-label="' + nom + '" aria-pressed="false"' +
      (palette ? ' style="background:#' + String(palette.primaire).replace('#', '') + '"' : '') + '></button>';
  }).join('');
  return '<style>' +
    '.pe-titre{font-size:1rem;font-weight:700;margin:1.1rem 0 .5rem;}.pe-titre span{display:inline-block;width:1.7rem;height:1.7rem;line-height:1.7rem;text-align:center;border-radius:50%;background:var(--accent);color:#fff;font-size:.9rem;margin-right:.5rem;}' +
    '#peReglages .mc-choix,.pe-rangee{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:flex-start;}' +
    '.pe-format{border:2px solid var(--border);background:var(--bg-card);color:var(--text-strong);border-radius:10px;padding:.5rem 1rem;text-align:left;min-height:3rem;cursor:pointer;}.pe-format b{display:block;}.pe-format small{color:var(--text-muted);}' +
    '.pe-format[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-bg-subtle);}.pe-format:disabled{opacity:.5;cursor:not-allowed;}' +
    '.pe-pastille{width:2.25rem;height:2.25rem;border-radius:50%;border:3px solid var(--bg-card);box-shadow:0 0 0 1px var(--border-strong);padding:0;cursor:pointer;}' +
    '.pe-pastille[aria-pressed="true"]{box-shadow:0 0 0 3px var(--accent);}.pe-pastille[data-pe-couleur="parties"]{background:conic-gradient(#0b4fb3 0 25%,#5b3599 0 50%,#1b6e43 0 75%,#9a4f00 0);}' +
    '@media (pointer:coarse),(max-width:768px){.pe-pastille{width:44px;height:44px;}}' +
    '.pe-apercu{margin-top:1.1rem;background:#7b818c;border-radius:10px;padding:.9rem;min-height:9rem;display:flex;align-items:center;justify-content:center;}' +
    '.pe-apercu[hidden]{display:none;}.pe-apercu p{color:#fff;text-align:center;margin:0;}.pe-porte{overflow:auto;background:#fff;}.pe-porte iframe{display:block;border:0;background:#fff;transform-origin:top left;}' +
    '</style><div id="peReglages">' +
    titre(1, cfg.question) +
    '<div class="mc-choix" role="group" aria-label="Présentation de la ' + (cfg.objet || 'fiche') + '">' + cfg.liste.map(function (p) {
      return '<button type="button" class="mc-choix-bouton" data-pe-presentation="' + p.id + '" aria-pressed="false">' + _peMiniature(p.mini || p.id) + '<b>' + p.nom + '</b><span>' + p.idee + '</span></button>';
    }).join('') + '</div>' +
    titre(2, 'Sur quel papier ?') +
    '<div class="pe-rangee" role="group" aria-label="Papier">' + format('A4', 'La feuille habituelle') + format('A5', 'Petit, à glisser dans la poche. Rien n’est coupé : plus de pages.') + '</div>' +
    titre(3, 'En quelle couleur ?') +
    '<div class="pe-rangee" role="group" aria-label="Couleur">' + couleurs + '</div><p class="small text-muted mt-1 mb-0" id="peLegende"></p>' +
    '<div class="pe-apercu" id="peAttente"><p></p></div>' +
    '<div class="pe-apercu" id="peApercu" hidden><div class="pe-porte"><iframe title="Aperçu de la ' + (cfg.objet || 'fiche') + '"></iframe></div></div>' +
    (cfg.word ? '<div id="peApercuWord" class="mt-3" hidden>' +
    '<div id="messageApercuInlineEntretien" class="small text-muted mb-2"></div>' +
    '<div id="zoneApercuInlineEntretien" style="width:100%;height:70vh;min-height:420px;overflow:auto;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle);padding:1rem;display:flex;justify-content:center;"></div>' +
    '<button type="button" id="btnOuvrirGrandApercu" class="btn btn-primary btn-sm mt-2">&#128196; Aperçu à taille réelle</button>' + '</div>' : '') +
    (cfg.bouton ? '<button type="button" class="btn btn-primary mt-3" data-pe-imprimer disabled>' + cfg.bouton + '</button>' : '') +
    '</div>';
}
// Réduit la page de l'aperçu à la largeur disponible (rejoué quand l'écran change de taille ou de sens).
function _peAjuster() {
  var boite = document.getElementById('peApercu');
  if (!boite || boite.hidden) { return; }
  var porte = boite.querySelector('.pe-porte'), cadre = boite.querySelector('iframe');
  if (!cadre.contentDocument || !cadre.contentDocument.body) { return; }
  porte.style.width = '0px';   // sinon l'ancienne largeur retient la boîte
  var large = parseFloat(cadre.style.width) || 794, haut = cadre.contentDocument.body.scrollHeight + 16, k = Math.min(1, Math.max(120, boite.clientWidth - 29) / large);
  cadre.style.height = haut + 'px'; cadre.style.transform = 'scale(' + k + ')';
  porte.style.width = Math.ceil(large * k) + 'px'; porte.style.height = Math.min(Math.ceil(haut * k), 620) + 'px'; porte.style.overflowX = 'hidden';
}
var _peSurveille = false;
function _peDessinerApercu(c, cfg) {
  var cadre = document.getElementById('peApercu').querySelector('iframe');
  var large = c.format === 'A5' ? 559 : 794, marge = cfg.marge ? cfg.marge(c) : (c.format === 'A5' ? 34 : 49);
  if (!_peSurveille) { _peSurveille = true; window.addEventListener('resize', _peAjuster); }
  cadre.onload = _peAjuster;
  cadre.style.width = large + 'px';
  cadre.srcdoc = cfg.html(dossier, c).replace('</style>', '@media screen{html{background:#fff}body{margin:0;padding:' + marge + 'px}}</style>');
}
// Remet les boutons et l'aperçu en accord avec le choix. Rend true quand c'est l'aperçu du Word (la fiche simple) qu'il faut dessiner.
function peRafraichir(config) {
  var cfg = config || PE_FICHE;
  var zone = document.getElementById('peReglages');
  if (!zone) { return true; }
  var c = peChoix(_peDepot(cfg), cfg), fiche = !!(cfg.word && c.presentation === cfg.word), complet = !!(c.presentation && c.format);
  var couleur = (fiche && c.couleur === 'parties') ? 'bleu' : c.couleur;
  if (cfg.word && typeof etatApercuInline !== 'undefined') { etatApercuInline.entretien.couleur = c.couleur === 'parties' ? null : c.couleur; }
  var chaque = function (sel, attribut, valeur) { Array.prototype.forEach.call(zone.querySelectorAll(sel), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attribut) === valeur)); }); };
  chaque('[data-pe-presentation]', 'data-pe-presentation', c.presentation);
  chaque('[data-pe-format]', 'data-pe-format', c.format);
  chaque('[data-pe-couleur]', 'data-pe-couleur', couleur);
  var a5 = zone.querySelector('[data-pe-format="A5"]');
  a5.disabled = fiche;
  a5.querySelector('small').textContent = fiche ? 'La fiche simple se fait seulement en A4.' : 'Petit, à glisser dans la poche. Rien n’est coupé : plus de pages.';
  zone.querySelector('[data-pe-couleur="parties"]').hidden = fiche;
  var nomCouleur = peNomCouleur(c);
  zone.querySelector('#peLegende').textContent = nomCouleur.charAt(0).toUpperCase() + nomCouleur.slice(1);
  var attente = zone.querySelector('#peAttente');
  attente.hidden = complet;
  attente.querySelector('p').textContent = c.presentation ? 'Choisissez le papier pour voir votre ' + (cfg.objet || 'fiche') + '.' : 'Choisissez une présentation et un papier : votre ' + (cfg.objet || 'fiche') + ' apparaîtra ici.';
  zone.querySelector('#peApercu').hidden = !complet || fiche;
  var word = zone.querySelector('#peApercuWord');
  if (word) { word.hidden = !complet || !fiche; }
  var imprimer = zone.querySelector('[data-pe-imprimer]');
  if (imprimer) { imprimer.disabled = !complet; }
  if (complet && !fiche) { _peDessinerApercu(c, cfg); }
  if (cfg.suite) { cfg.suite(c, complet); }
  return complet && fiche;
}
function peNoter(cle, valeur, config) {
  var cfg = config || PE_FICHE;
  var depot = _peDepot(cfg), c = peChoix(depot, cfg);
  c[cle] = valeur;
  depot[cfg.cle] = c;
  depot[cfg.cle] = peChoix(depot, cfg);
}
function peBrancher(config) {
  var cfg = config || PE_FICHE;
  var zone = document.getElementById('peReglages');
  if (!zone) { return; }
  var redessiner = cfg.apres || function () { peRafraichir(cfg); };
  zone.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pe-presentation], [data-pe-format], [data-pe-couleur], [data-pe-imprimer]');
    if (!b || b.disabled) { return; }
    if (b.hasAttribute('data-pe-imprimer')) { cfg.imprimer(peChoix(_peDepot(cfg), cfg), b); return; }
    ['presentation', 'format', 'couleur'].forEach(function (cle) { if (b.hasAttribute('data-pe-' + cle)) { peNoter(cle, b.getAttribute('data-pe-' + cle), cfg); } });
    redessiner();
  });
  redessiner();
}

// Export CommonJS protégé (tests/presentationsEntretien.test.js), sans effet dans le navigateur.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PE_PRESENTATIONS: PE_PRESENTATIONS, peId: peId, peHtmlDocument: peHtmlDocument, peHtmlReglages: peHtmlReglages, peChoix: peChoix, peResume: peResume };
}
