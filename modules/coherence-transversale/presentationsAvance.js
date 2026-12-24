/* ============================================================
   presentationsAvance.js -- « Mon entretien avancé » en PDF : les présentations au choix (consigne 1052).

   La personne choisit dans « La mise en page » du rapport la présentation, le papier et la couleur. Le choix,
   l'aperçu et les styles d'impression sont ceux de la fiche d'entretien (modules/entretien-editor/presentationsEntretien.js) :
   ce fichier n'ajoute que les dessins propres au compte rendu. « Le compte rendu complet » reste celui d'avant
   (ctHtmlDocumentImprimableEntretienAvance, ui.js).

   « resultat » : { synthese, pointsForts, axesAmelioration, recommandations, parQuestion }.
   ============================================================ */

var PA_PRESENTATIONS = [
  { id: 'progres', nom: 'Je garde, je travaille', idee: 'L’essentiel d’abord, puis mes prochains gestes.', mini: 'antiseche' },
  { id: 'cartes', nom: 'Les cartes d’entraînement', idee: 'Une question par carte, avec la place pour écrire mieux.', mini: 'cartes' },
  { id: 'grand', nom: 'En grands caractères', idee: 'La première, en grosses lettres.', mini: 'grand' },
  { id: 'complet', nom: 'Le compte rendu complet', idee: 'Tout, question par question.', mini: 'fiche' }
];

var PA_CSS =
  '.resume{font-size:12.5pt;margin:0 0 6px}.moitie{display:grid;grid-template-columns:1fr 1fr;gap:14px}.moitie ul{margin:0;padding-left:18px}.moitie li{margin-bottom:6px}' +
  '.grand li{font-size:14pt;margin-bottom:9px}.grand .q{font-size:13.5pt}.grand .resume{font-size:15pt}' +
  '.jetons.une{display:block}.jetons.une .jeton{margin-bottom:8px}.jetons.une .jeton>div{min-height:0}.dit{font-size:10.5pt}' +
  '.ecrire{margin-top:2px;font-size:10pt}.ecrire i{display:block;border-bottom:1.5px dotted #6b7280;height:21px}';

function _paBloc(couleur, picto, titre, corps) { return '<div class="' + couleur + '">' + _peBandeau(couleur, picto, titre) + corps + '</div>'; }

function _paTete(dossierSource) {
  var d = normaliserDonneesEntretien(dossierSource);
  var nom = seNom(d);
  var ligne = [nom === '…' ? '' : nom, d.metierVise, d.entreprise].filter(Boolean).map(seEchapper).join(' · ');
  return '<div class="tete"><h1>Après mon entraînement</h1>' + (ligne ? '<p>' + ligne + '</p>' : '') + '</div>';
}

function _paProgres(resultat, tete, grand) {
  var garder = (resultat.pointsForts || []).length ? _paBloc('vert', 'parole', 'Je garde', _pePoints(resultat.pointsForts)) : '';
  var travailler = (resultat.axesAmelioration || []).length ? _paBloc('orange', 'liste', 'Je travaille', _pePoints(resultat.axesAmelioration)) : '';
  var questions = (resultat.parQuestion || []).filter(function (q) { return q.attentesEmployeur; });
  return '<div class="' + (grand ? 'grand' : '') + '">' + tete +
    (resultat.synthese ? '<p class="resume">' + seEchapper(resultat.synthese) + '</p>' : '') +
    (!grand && garder && travailler ? '<div class="moitie">' + garder + travailler + '</div>' : garder + travailler) +
    ((resultat.recommandations || []).length ? _paBloc('bleu', 'porte', 'Mes prochains gestes', _peCocher(resultat.recommandations)) : '') +
    (questions.length ? _paBloc('violet', 'question', 'Ce que le recruteur veut savoir', questions.map(function (q, i) {
      return '<div class="q violet"><strong>' + (i + 1) + '. ' + seEchapper(q.question) + '</strong>' + seEchapper(q.attentesEmployeur) + '</div>';
    }).join('')) : '') + '</div>';
}

// Sans question relevée, il reste les gestes à faire : la page n'est jamais vide.
function _paCartes(resultat, tete) {
  var questions = resultat.parQuestion || [];
  if (!questions.length) { return tete + _paBloc('bleu', 'porte', 'Mes prochains gestes', _peCocher(resultat.recommandations || [])); }
  return '<div class="jetons une">' + questions.map(function (q, i) {
    return '<div class="jeton vert"><div><div class="quoi">Question ' + (i + 1) + '</div><strong>' + seEchapper(q.question) + '</strong>' +
      (q.attentesEmployeur ? '<div class="dit"><b>Ce qu’ils cherchent :</b> ' + seEchapper(q.attentesEmployeur) + '</div>' : '') +
      (q.resumeReponse ? '<div class="dit"><b>Votre réponse :</b> ' + seEchapper(q.resumeReponse) + '</div>' : '') +
      '<div class="ecrire"><b>Ma nouvelle réponse :</b><i></i><i></i><i></i></div></div></div>';
  }).join('') + '</div>';
}

// options : { format: 'A4' ou 'A5', palette : { primaire, teinte }, date }. « complet » : le document d'avant, déjà prêt.
function paHtmlDocument(resultat, id, dossierSource, options, complet) {
  var o = options || {};
  var petit = o.format === 'A5';
  if (id === 'complet') {
    var p = o.palette && o.palette.primaire ? '#' + String(o.palette.primaire).replace('#', '') : '';
    return complet.replace('</style>', '@page{size:' + (petit ? 'A5' : 'A4') + ';margin:' + (petit ? 9 : 13) + 'mm}body{margin:0;max-width:none;padding:0' + (petit ? ';font-size:9.5pt' : '') + '}' +
      (p ? 'h2{color:' + p + ';border-bottom-color:' + p + '}' : '') + '</style>');
  }
  var tete = _paTete(dossierSource);
  var corps = id === 'cartes' ? _paCartes(resultat, tete) : _paProgres(resultat, tete, id === 'grand');
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Après mon entraînement</title><style>' + PE_CSS + (petit ? PE_CSS_A5 + '.moitie{display:block}' : '') +
    PA_CSS + (petit ? '.resume,.dit{font-size:9.5pt}' : '') + peCssCouleur(o.palette) + '</style></head><body>' + corps +
    '<p class="pied">Fiche établie le ' + seEchapper(o.date || new Date().toLocaleDateString('fr-FR')) + '.</p></body></html>';
}

// La « config » du choix pour ce compte rendu (voir peHtmlReglages). completHtml : fonction qui donne le document d'avant.
function paConfig(resultat, completHtml, apresImpression) {
  var cfg = {
    cle: 'miseEnPageEntretienAvance', liste: PA_PRESENTATIONS, word: null, question: 'Comment présenter votre entretien ?',
    bouton: 'Imprimer ou enregistrer en PDF',
    html: function (d, c) { return paHtmlDocument(resultat, c.presentation, d, peOptions(c), c.presentation === 'complet' ? completHtml() : ''); },
    imprimer: function (c) {
      imprimerLettrePdf(function () { return Promise.resolve(cfg.html(dossier, c)); }, 'entretien avancé').then(apresImpression);
    }
  };
  return cfg;
}

// Export CommonJS protégé (tests/presentationsAvance.test.js), sans effet dans le navigateur.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PA_PRESENTATIONS: PA_PRESENTATIONS, paHtmlDocument: paHtmlDocument, paConfig: paConfig };
}
