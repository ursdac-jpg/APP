/* ============================================================
   Module « Découvrir mes compétences » : écran 4, « Mes compétences » (le document).
   Maquette : docs/MAQUETTE_MES_COMPETENCES_2026-10-26.html (écran « Mon document »). Le contenu vient de mesCompDocumentFinal (logique.js) : seules les lignes
   que la personne a gardées y entrent. PDF par imprimerLettrePdf (même impression que la lettre et la fiche d'entretien), copie du texte par mesCompTexteDocument.
   Word : exportDocx.js (même librairie que la fiche d'entretien), mêmes blocs que l'écran et le PDF.
   ============================================================ */

// Le corps de la feuille (sans <html>), partagé par l'écran et le PDF : le dessin et ses styles sont dans feuille.js.
// cache : { preuves, oral } à vrai pour omettre ces phrases (impression PDF) ; à l'écran, les cases les masquent sans redessiner.
function _mesCompHtmlFeuille(doc, cache) {
  return mesCompHtmlFeuille(mesCompBlocsDocument(doc), doc.nom, cache, doc.presentation);
}

// Document HTML complet pour l'impression.
function _mesCompHtmlImpression() {
  var etat = mesCompOuvrir();
  var doc = mesCompDocumentFinal(etat);
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Mes compétences</title><style>' + MESCOMP_CSS_IMPRESSION + '</style></head><body>' +
    _mesCompHtmlFeuille(doc, { preuves: !doc.preuves, oral: !doc.oral }) + '</body></html>';
}

// Petit dessin de chaque présentation, pour la reconnaître d'un coup d'œil.
function _mesCompMiniature(id) {
  var r = function (x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1" fill="' + c + '"/>'; };
  var B = '#0b4fb3', V = '#5b3599', G = '#1b6e43', N = '#9ca3af';
  var dessin = {
    essentiel: r(6, 8, 34, 5, '#111827') + r(6, 18, 15, 5, B) + r(23, 18, 15, 5, V) + r(40, 18, 14, 5, G) + r(6, 26, 15, 20, '#e8f0fc') + r(23, 26, 15, 13, '#f0eafa') + r(40, 26, 14, 17, '#e6f4ec') + r(6, 52, 48, 20, N) + r(8, 54, 44, 16, '#fff') + r(11, 57, 38, 2, N) + r(11, 62, 34, 2, N),
    cartes: r(6, 8, 34, 5, '#111827') + r(6, 18, 48, 5, B) + r(6, 26, 23, 3, B) + r(6, 29, 23, 18, '#e8f0fc') + r(31, 26, 23, 3, B) + r(31, 29, 23, 18, '#e8f0fc') + r(6, 51, 48, 5, V) + r(6, 59, 23, 16, '#f0eafa') + r(31, 59, 23, 16, '#f0eafa'),
    tableau: r(6, 8, 34, 5, '#111827') + r(6, 18, 48, 6, B) + [26, 34, 42].map(function (y) { return r(6, y, 16, 7, '#e8f0fc') + r(23, y + 2, 17, 2, N) + r(42, y + 2, 12, 2, N); }).join('') + r(6, 52, 48, 6, G) + [60, 68].map(function (y) { return r(6, y, 16, 7, '#e6f4ec') + r(23, y + 2, 17, 2, N) + r(42, y + 2, 12, 2, N); }).join(''),
    branches: '<path d="M16 40H22M22 20V62M22 20H27M22 41H27M22 62H27M39 20H42V14M42 20V26M39 41H42V36M42 41V46M39 62H42V57M42 62V68" stroke="#111827" stroke-width="1.2" fill="none"/><circle cx="10" cy="40" r="6.5" fill="#fff" stroke="#111827" stroke-width="1.8"/>' + r(27, 16, 12, 8, B) + r(27, 37, 12, 8, V) + r(27, 58, 12, 8, G) + [[14, '#e8f0fc'], [26, '#e8f0fc'], [36, '#f0eafa'], [46, '#f0eafa'], [57, '#e6f4ec'], [68, '#e6f4ec']].map(function (f) { return r(43, f[0] - 3, 14, 6, f[1]); }).join(''),
    decouper: [6, 31].map(function (x) { return [7, 31, 55].map(function (y) { return '<rect x="' + x + '" y="' + y + '" width="23" height="21" rx="3" fill="#fff" stroke="' + (y > 40 ? G : B) + '" stroke-width="1.5"/>' + r(x + 3, y + 4, 14, 3, '#111827') + r(x + 3, y + 11, 17, 2, N); }).join(''); }).join('') + '<path d="M2 29.5H58M2 53.5H58M30 2V80" stroke="#8a93a3" stroke-width=".8" stroke-dasharray="2 2" fill="none"/>'
  };
  return '<svg viewBox="0 0 60 81" width="54" height="73" aria-hidden="true"><rect x=".5" y=".5" width="59" height="80" fill="#fff" stroke="#d1d5db"/>' + (dessin[id] || '') + '</svg>';
}

function _mesCompHtmlChoix(actif) {
  return '<div class="cv-section text-center"><h4 class="mb-1">Choisissez la présentation qui vous parle le plus</h4><p class="small text-muted mb-2">Le contenu est le même ; seule la façon de le montrer change.</p>' +
    '<div class="mc-choix" role="group" aria-label="Présentation du document">' + MESCOMP_PRESENTATIONS.map(function (p) {
      return '<button type="button" class="mc-choix-bouton" data-mc-presentation="' + p.id + '" aria-pressed="' + (p.id === actif ? 'true' : 'false') + '">' + _mesCompMiniature(p.id) + '<b>' + _mcE(p.nom) + '</b><span>' + _mcE(p.idee) + '</span></button>';
    }).join('') + '</div></div>';
}

function _mesCompHtmlDocumentEcran(etat) {
  var doc = mesCompDocumentFinal(etat);
  var opt = etat.options;
  if (doc.vide) {
    return '<div class="cv-section"><p class="mb-0">Aucune ligne n’est gardée pour l’instant. Revenez à la relecture et gardez au moins une ligne.</p></div>';
  }
  return '<div class="text-center"><p class="sousTitre">Votre document est prêt. Il ne contient que ce que vous avez gardé.</p></div>' +
    _mesCompHtmlChoix(doc.presentation) +
    '<div class="d-flex justify-content-center flex-wrap gap-3 mb-2">' +
    '<div class="form-check"><input class="form-check-input" type="checkbox" id="oPreuvesMc"' + (opt.preuves ? ' checked' : '') + '><label class="form-check-label" for="oPreuvesMc">Montrer les phrases de mes documents</label></div>' +
    '<div class="form-check"><input class="form-check-input" type="checkbox" id="oOralMc"' + (opt.oral ? ' checked' : '') + '><label class="form-check-label" for="oOralMc">Montrer les phrases pour l’oral</label></div></div>' +
    '<style>' + MESCOMP_CSS_FEUILLE + '</style><div class="mc-feuille" id="mcFeuille">' + _mesCompHtmlFeuille(doc) + '</div>' +
    '<div class="d-flex justify-content-center flex-wrap gap-2 my-3">' +
    '<button type="button" class="btn btn-primary" id="btnMcPdf">Télécharger en PDF</button>' +
    '<button type="button" class="btn btn-outline-primary" id="btnMcCopierTexte">Copier le texte</button>' +
    '<button type="button" class="btn btn-outline-secondary" id="btnMcWord">Télécharger en Word</button></div>' +
    '<p class="small text-center text-muted mb-1">La présentation choisie est celle du PDF. Le Word reste une liste simple.</p>' +
    '<p class="small text-center text-muted mb-3" id="mcMessageDoc" role="status"></p>' +
    htmlRappelSauvegarde() +
    '<div class="cv-section"><h4>&#10145;&#65039; Et ensuite ?</h4><p class="mb-0 small">Pour préparer un entretien, relisez les phrases pour l’oral. Pour un CV, reprenez les lignes « Pour mon CV ».</p></div>';
}

function _mesCompAfficherOptionsFeuille() {
  var e = mesCompOuvrir();
  // Les cartes à découper et la carte en branches ne montrent jamais les phrases des documents : la case n'a alors rien à faire.
  var casePreuves = document.getElementById('oPreuvesMc');
  if (casePreuves) { casePreuves.closest('.form-check').hidden = e.options.presentation === 'decouper' || e.options.presentation === 'branches'; }
  Array.prototype.forEach.call(document.querySelectorAll('#mcFeuille .mc-bp'), function (x) { x.hidden = !e.options.preuves; });
  Array.prototype.forEach.call(document.querySelectorAll('#mcFeuille .mc-bo'), function (x) { x.hidden = !e.options.oral; });
}

function _mesCompMessageDoc(texte) {
  var m = document.getElementById('mcMessageDoc');
  if (m) { m.textContent = texte; }
}

function mesCompTerminer() {
  var e = mesCompOuvrir();
  e.termine = true;
  if (typeof trackEvenement === 'function') { trackEvenement('mes_competences_termine'); }
  if (typeof retourVersCarteAccueil === 'function') { retourVersCarteAccueil('boiteaoutils'); }
}

mesCompEnregistrerPage('document', {
  rendre: _mesCompHtmlDocumentEcran,
  cabler: function () {
    var e = mesCompOuvrir();
    _mesCompAfficherOptionsFeuille();
    var choix = document.querySelectorAll('[data-mc-presentation]');
    Array.prototype.forEach.call(choix, function (bouton) {
      bouton.addEventListener('click', function () {
        e.options.presentation = bouton.getAttribute('data-mc-presentation');
        Array.prototype.forEach.call(choix, function (b) { b.setAttribute('aria-pressed', b === bouton ? 'true' : 'false'); });
        var feuille = document.getElementById('mcFeuille');
        if (feuille) { feuille.innerHTML = _mesCompHtmlFeuille(mesCompDocumentFinal(e)); }
        _mesCompAfficherOptionsFeuille();
        if (typeof trackEvenement === 'function') { trackEvenement('mes_competences_presentation'); }
      });
    });
    var p = document.getElementById('oPreuvesMc');
    if (p) { p.addEventListener('change', function () { e.options.preuves = p.checked; _mesCompAfficherOptionsFeuille(); }); }
    var o = document.getElementById('oOralMc');
    if (o) { o.addEventListener('change', function () { e.options.oral = o.checked; _mesCompAfficherOptionsFeuille(); }); }
    var pdf = document.getElementById('btnMcPdf');
    if (pdf) {
      pdf.addEventListener('click', function () {
        if (typeof imprimerLettrePdf !== 'function') { return; }
        imprimerLettrePdf(function () { return Promise.resolve(_mesCompHtmlImpression()); }, 'mes compétences');
        if (typeof trackEvenement === 'function') { trackEvenement('mes_competences_pdf'); }
      });
    }
    var word = document.getElementById('btnMcWord');
    if (word) {
      word.addEventListener('click', function () {
        if (typeof mesCompGenererDocx !== 'function') { return; }
        _mesCompMessageDoc('Préparation du fichier Word…');
        mesCompGenererDocx(mesCompDocumentFinal(e)).then(function (blob) {
          var nom = (typeof nomFichierCV === 'function') ? nomFichierCV({ identite: dossier.identite, titreCV: 'mes compétences' }, 'docx') : 'mes-competences.docx';
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = nom;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          _mesCompMessageDoc('Le fichier Word est téléchargé.');
          if (typeof trackEvenement === 'function') { trackEvenement('mes_competences_word'); }
        }).catch(function () { _mesCompMessageDoc('Le fichier Word n’a pas pu être préparé. Vous pouvez télécharger le PDF ou copier le texte.'); });
      });
    }
    var copie = document.getElementById('btnMcCopierTexte');
    if (copie) {
      copie.addEventListener('click', function () {
        var texte = mesCompTexteDocument(mesCompDocumentFinal(e));
        if (!navigator.clipboard || !navigator.clipboard.writeText) { _mesCompMessageDoc('La copie n’est pas possible ici. Sélectionnez le texte du document et copiez-le à la main.'); return; }
        navigator.clipboard.writeText(texte).then(function () { _mesCompMessageDoc('Texte copié. Vous pouvez le coller où vous voulez.'); })
          .catch(function () { _mesCompMessageDoc('La copie a été refusée. Sélectionnez le texte du document et copiez-le à la main.'); });
      });
    }
  },
  peutContinuer: function (etat) { return !mesCompDocumentFinal(etat).vide; },
  raisonBlocage: function () { return 'Revenez à la relecture et gardez au moins une ligne.'; }
});
