/* ============================================================
   cvPdfRemplirPage.js : un CV court remplit sa page tout seul (Denis, 24/12/2026 : les mêmes modèles quelle que soit la longueur du CV).
   Une fois le texte au plus grand, la place libre est répartie entre l'en-tête, les rubriques et les lignes. Rien n'est retiré ni ajouté, la taille
   du texte ne change pas. La page est modifiée APRÈS son dessin : les mesures de l'application (« le CV tient-il sur une page ? ») passent par
   _cvRemplirSansEffet et lisent toujours la page non remplie.
   ============================================================ */

var _CV_REMPLIR = {
  HAUTEUR: 1123,      // hauteur d'une page A4 à l'écran, en pixels
  MARGE_BAS: 45,      // place laissée sous la dernière ligne
  SEUIL: 0.85,        // au-delà de cette hauteur de texte, la page est déjà remplie : rien ne bouge
  MAXI: 1.6,          // coefficient le plus fort appliqué aux ajouts ci-dessous
  // [sélecteur, propriété, pixels ajoutés au coefficient 1]
  AJOUTS: [
    ['.tete', 'paddingTop', 34], ['.tete', 'paddingBottom', 26],
    ['.rub-sec', 'marginTop', 70], ['.rub-sec h2', 'marginBottom', 16],
    ['.item', 'marginBottom', 26], ['.item ul', 'marginTop', 10], ['li', 'marginBottom', 16], ['.pill', 'marginBottom', 10],
    // modèles « frise »
    ['.fr-h', 'marginTop', 60], ['.fr-b', 'marginBottom', 14], ['.fr-item', 'marginBottom', 26], ['.fr-item ul', 'marginTop', 10],
    ['.fr-meta', 'marginBottom', 10], ['.fr-lat h3', 'marginTop', 50]
  ]
};

// Textes qui ne comptent pas pour mesurer jusqu'où va le CV : décor, pied de page, outils posés sur l'aperçu.
var _CV_REMPLIR_HORS = '.formes-deco, .cplt-pied, .vide-copie, .forme-deco-vide, .ctl-exp, .poignees-cv, .forme-deco-edition, .tete-hors, .marque-page, style, script';

// La personne garde la main : texte réduit à la main, ou interlignes, paragraphes ou espaces serrés, la page reste comme elle l'a voulue.
function _cvRemplirPermis(r) {
  if (!r || String(r.format || '').indexOf('A4') !== 0) { return false; }
  if (r.interligne === 'serre' || r.paragraphes === 'serre' || r.densite === 'compact') { return false; }
  if (r.echelleManuelle && r.echelle < 1) { return false; }
  return true;
}

// Le plus grand coefficient entre 0 et `maxi` pour lequel la page tient encore (recherche par moitiés).
function _cvRemplirChercher(tient, maxi, tours) {
  var bas = 0, haut = maxi;
  for (var i = 0; i < tours; i++) {
    var milieu = (bas + haut) / 2;
    if (tient(milieu)) { bas = milieu; } else { haut = milieu; }
  }
  return bas;
}

// Bas de la dernière ligne de texte, en pixels depuis le haut de la page.
function _cvRemplirBasDuTexte(page) {
  var doc = page.ownerDocument, boite = page.getBoundingClientRect();
  var k = (page.offsetWidth && boite.width) ? boite.width / page.offsetWidth : 1, bas = 0;
  var marcheur = doc.createTreeWalker(page, 4), noeud;
  while ((noeud = marcheur.nextNode())) {
    if (!/\S/.test(noeud.nodeValue) || !noeud.parentElement || noeud.parentElement.closest(_CV_REMPLIR_HORS)) { continue; }
    var plage = doc.createRange(); plage.selectNodeContents(noeud);
    var lignes = plage.getClientRects();
    for (var i = 0; i < lignes.length; i++) { if (lignes[i].height) { bas = Math.max(bas, (lignes[i].bottom - boite.top) / k); } }
  }
  return bas;
}

function _cvRemplirPoser(liste, champ) { (liste || []).forEach(function (c) { c.element.style[c.propriete] = c[champ]; }); }

// Rend la page comme elle a été dessinée.
function _cvRemplirVider(page) {
  if (!page || !page.__remplissage) { return; }
  _cvRemplirPoser(page.__remplissage, 'avant');
  page.__remplissage = null;
}

// Exécute une mesure sur la page non remplie, puis remet le remplissage tel quel.
function _cvRemplirSansEffet(page, mesure) {
  var liste = page && page.__remplissage;
  if (!liste) { return mesure(); }
  _cvRemplirPoser(liste, 'avant');
  try { return mesure(); } finally { _cvRemplirPoser(liste, 'apres'); }
}

// La page déborde-t-elle depuis qu'elle a été remplie (texte ajouté à la main) ?
function _cvRemplirDeborde(page) {
  return !!(page && page.__remplissage) && _cvRemplirBasDuTexte(page) > _CV_REMPLIR.HAUTEUR - _CV_REMPLIR.MARGE_BAS + 2;
}

// Répartit la place libre. Rend vrai si la page a changé. `options.enteteFixe` : la personne a réglé la hauteur du bandeau, il garde la sienne.
function _cvRemplirPage(page, options) {
  var enteteFixe = !!(options && options.enteteFixe);
  if (!page || !page.ownerDocument) { return false; }
  _cvRemplirVider(page);
  var vue = page.ownerDocument.defaultView; if (!vue) { return false; }
  var R = _CV_REMPLIR, hauteur = page.offsetHeight, limite = R.HAUTEUR - R.MARGE_BAS;
  if (!hauteur || hauteur > R.HAUTEUR + 2) { return false; }                        // plus d'une page : rien à remplir
  var bas = _cvRemplirBasDuTexte(page);
  if (!bas || bas >= R.HAUTEUR * R.SEUIL) { return false; }
  var cibles = [];
  R.AJOUTS.forEach(function (a) {
    Array.prototype.forEach.call(page.querySelectorAll(a[0]), function (element) {
      // l'en-tête placé à la main et les copies de décor ne bougent pas
      if (element.closest('.formes-deco, .vide-copie, .forme-deco-vide') || (a[0] === '.tete' && (enteteFixe || element.classList.contains('libre')))) { return; }
      // un espace deja ecrit sur l'element (curseur d'une rubrique, « Espacer ») est un choix : il est garde tel quel, le reste se repartit la place
      if (a[0] !== '.tete' && element.style[a[1]]) { return; }   // le bandeau, lui, a son espace dessine par le modele (voir enteteFixe)
      cibles.push({ element: element, propriete: a[1], base: parseFloat(vue.getComputedStyle(element)[a[1]]) || 0, ajout: a[2], avant: element.style[a[1]], apres: '' });
    });
  });
  if (!cibles.length) { return false; }
  var poser = function (k) { cibles.forEach(function (c) { c.apres = (c.base + c.ajout * k) + 'px'; c.element.style[c.propriete] = c.apres; }); };
  var k = _cvRemplirChercher(function (essai) {
    poser(essai);
    return _cvRemplirBasDuTexte(page) <= limite && page.offsetHeight <= Math.max(hauteur, R.HAUTEUR);   // 1 point de plus, et l'impression fait une 2e page
  }, R.MAXI, 9);
  if (k < 0.02) { _cvRemplirPoser(cibles, 'avant'); return false; }
  poser(k);
  page.__remplissage = cibles;
  return true;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _cvRemplirPermis: _cvRemplirPermis, _cvRemplirChercher: _cvRemplirChercher, _cvRemplirSansEffet: _cvRemplirSansEffet, _cvRemplirVider: _cvRemplirVider };
}
