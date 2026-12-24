/* ============================================================
   Module « Un CV, plusieurs métiers » : les préparations d'entretien, présentation au choix (consigne 1052, page 8).

   La personne choisit une fois pour tous ses métiers la présentation, le papier et la couleur. Le choix et l'aperçu sont ceux de la fiche
   d'entretien (modules/entretien-editor/presentationsEntretien.js). « La feuille complète » en A4 reste celle d'avant (blocs mesurés et
   répartis, page8Entretiens.js) ; les autres sont dessinées ici. Pur (aucun DOM), testé par tests/unCvMetiersPresentations.test.js.

   Une « fiche » = { metier, etiquette, niveauTitre ('' en préparation générale), prep : { questions, aMettreEnAvant } }.
   ============================================================ */

var UCPM_PRESENTATIONS = [
  { id: 'essentiel', nom: 'L’essentiel à relire', idee: 'Mes points forts, puis les questions avec une piste.', mini: 'chemin' },
  { id: 'cartes', nom: 'Les cartes d’entraînement', idee: 'Une question par carte, avec la place pour écrire.', mini: 'cartes' },
  { id: 'grand', nom: 'En grands caractères', idee: 'L’essentiel, en grosses lettres.', mini: 'grand' },
  { id: 'complet', nom: 'La feuille complète', idee: 'Tout, avec ce que le recruteur cherche.', mini: 'fiche' }
];

var UCPM_CSS_PRESENTATIONS =
  '.delicate{display:inline-block;border:1px solid #222;border-radius:3px;font-size:7.5pt;font-weight:800;padding:0 4px;margin-left:7px;letter-spacing:.03em;vertical-align:2px;white-space:nowrap}' +
  '.dit{font-size:10.5pt;font-weight:400}.q{margin-bottom:8px}.jour h3{font-size:10.5pt;margin:0 0 3px}.jour ul{margin:0 0 6px;padding-left:17px}.trois{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;font-size:10pt}' +
  '.rassure{margin:12px 0 0;font-style:italic;color:#444}.grand .q{margin-bottom:14px;font-size:13.5pt}.grand li{font-size:13.5pt}.grand .jour h3{font-size:13.5pt}.grand .dit{font-size:13pt}.grand .delicate{font-size:10pt}' +
  '.jetons.une{display:block}.jetons.une .jeton{margin-bottom:4px;padding:3px}.jetons.une .jeton>div{min-height:0;gap:2px;padding:7px 12px}.ecrire{margin-top:2px;font-size:10pt}.ecrire i{display:block;border-bottom:1.5px dotted #6b7280;height:21px}';

function _ucpmPrBloc(couleur, picto, titre, corps) { return '<div class="' + couleur + '">' + _peBandeau(couleur, picto, titre) + corps + '</div>'; }
function _ucpmPrTete(f) {
  var sous = [f.metier, f.etiquette, f.niveauTitre ? 'niveau ' + f.niveauTitre.toLowerCase() : '', 'Document personnel, à ne pas envoyer'].filter(Boolean).join(' · ');
  return '<div class="tete"><h1>Mon entretien</h1><p>' + ucpmEchapperHtml(sous) + '</p></div>';
}
function _ucpmPrDelicate(q) { return q.delicate ? '<span class="delicate">QUESTION DÉLICATE</span>' : ''; }
function _ucpmPrDit(titre, texte) { return texte ? '<div class="dit">' + (titre ? '<b>' + titre + ' :</b> ' : '') + ucpmEchapperHtml(texte) + '</div>' : ''; }

function _ucpmPrJourJ(grand) {
  var c = UCPM_CONSEILS_ENTRETIEN;
  var colonne = function (titre, liste) { return '<div><h3>' + titre + '</h3>' + _pePoints(liste) + '</div>'; };
  return _ucpmPrBloc('orange', 'porte', 'Le jour J', '<div class="jour' + (grand ? '' : ' trois') + '">' + colonne('Avant', c.avant) + colonne('Pendant', c.pendant) + colonne('Après', c.apres) + '</div>') +
    '<p class="rassure">' + ucpmEchapperHtml(c.rassurance) + '</p>';
}

function _ucpmPrEssentiel(f, grand) {
  var prep = f.prep || {};
  var questions = (prep.questions || []).map(function (q, i) {
    return '<div class="q vert"><strong>' + (i + 1) + '. ' + ucpmEchapperHtml(q.question) + _ucpmPrDelicate(q) + '</strong>' + _ucpmPrDit('', q.piste) + _ucpmPrDit('Il peut relancer', q.relance) + '</div>';
  }).join('');
  return '<div class="' + (grand ? 'grand' : '') + '">' + _ucpmPrTete(f) +
    ((prep.aMettreEnAvant || []).length ? _ucpmPrBloc('bleu', 'parole', 'Je mets en avant', _pePoints(prep.aMettreEnAvant)) : '') +
    _ucpmPrBloc('vert', 'question', 'Leurs questions, mes pistes', questions) + _ucpmPrJourJ(grand) + '</div>';
}

function _ucpmPrCartes(f) {
  var lignes = '<div class="ecrire"><b>Ma réponse :</b><i></i><i></i></div>';
  return _ucpmPrTete(f) + '<div class="jetons une">' + ((f.prep || {}).questions || []).map(function (q, i) {
    return '<div class="jeton vert"><div><div class="quoi">Question ' + (i + 1) + _ucpmPrDelicate(q) + '</div><strong>' + ucpmEchapperHtml(q.question) + '</strong>' +
      _ucpmPrDit('Ce qu’ils cherchent', q.attente) + _ucpmPrDit('Une piste', q.piste) + _ucpmPrDit('Il peut relancer', q.relance) + lignes + '</div></div>';
  }).join('') + '</div>';
}

// La couleur choisie sur « la feuille complète » (sans choix, elle reste en noir, comme avant).
function ucpmCssCouleurPreparation(palette) {
  if (!palette || !palette.primaire) { return ''; }
  var p = '#' + String(palette.primaire).replace('#', '');
  return '.prep h1,.prep h2,.prep .conseils h3{color:' + p + '}.prep h2{border-left-color:' + p + '}.prep .sous{border-bottom-color:' + p + '}';
}

// Le document des préparations, pour tout sauf « la feuille complète » en A4 (celle-là passe par ses pages mesurées). Un métier par page de départ.
// options : { format : 'A4' ou 'A5', palette }.
function ucpmHtmlDocumentPreparations(titre, fiches, id, options) {
  var o = options || {};
  var petit = o.format === 'A5';
  var saut = function (i, html) { return (i ? '<div style="break-before:page"></div>' : '') + html; };
  var tete = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + ucpmEchapperHtml(titre) + '</title><style>';
  if (id === 'complet') {
    return tete + '@page{size:' + (petit ? 'A5' : 'A4') + ';margin:' + (petit ? 9 : 13) + 'mm}html,body{margin:0;padding:0;background:#fff}' + ucpmCssPreparation() +
      '.prep{width:auto;height:auto;overflow:visible;padding:0;font-size:' + (petit ? '9.5pt' : '11pt') + '!important}' + (petit ? '.prep .conseils{display:block}' : '') + ucpmCssCouleurPreparation(o.palette) + '</style></head><body>' +
      fiches.map(function (f, i) {
        var blocs = ucpmBlocsHtmlPreparation(f);
        return saut(i, ucpmHtmlPagePreparation(blocs, ucpmListeBlocsPreparation(blocs).map(function (x, n) { return n; }), { premiere: true }));
      }).join('') + '</body></html>';
  }
  return tete + PE_CSS + (petit ? PE_CSS_A5 + '.trois{display:block}' : '') + UCPM_CSS_PRESENTATIONS + (petit ? '.dit{font-size:9pt}' : '') + peCssCouleur(o.palette) + '</style></head><body>' +
    fiches.map(function (f, i) { return saut(i, id === 'cartes' ? _ucpmPrCartes(f) : _ucpmPrEssentiel(f, id === 'grand')); }).join('') + '</body></html>';
}

// Export CommonJS protégé (tests/unCvMetiersPresentations.test.js), sans effet dans le navigateur.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UCPM_PRESENTATIONS: UCPM_PRESENTATIONS, ucpmHtmlDocumentPreparations: ucpmHtmlDocumentPreparations, ucpmCssCouleurPreparation: ucpmCssCouleurPreparation };
}
