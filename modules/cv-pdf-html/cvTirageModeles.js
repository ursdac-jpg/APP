/* ============================================================
   cvTirageModeles.js : tirage d'un modele de CV parmi TOUS les modeles (Sobre et Creatif), sans le Standard
   (decision de Denis, 09/12/2026, consignes 753 et 755 : le de du « mode simple » et le premier CV d'un dossier neuf).
   ------------------------------------------------------------
   Partie PURE (aucun acces a la page) : testee en Node (tests/tirageModeles.test.js). La page lui donne la liste des modeles
   proposables (sans les modeles a photo quand il n'y a pas de photo : regle _mepModeleVisible), le modele actuel et le « sac »
   des modeles restants. Regles du tirage, memes que « Style rapide » (_pdfSacStyleRapide) :
   - chaque modele une fois par tour, ordre melange ;
   - jamais le modele actuel ;
   - jamais deux modeles de la meme mise en page de base de suite, tant qu'une autre existe.
   Le tirage ne choisit QUE le modele : il arrive avec ses couleurs d'origine (regle du 11/10/2026).
   Un candidat est { cle: 'creatif:id' | 'sobre:id', famille: '...' }.
   ============================================================ */

// Liste des candidats a partir des deux galeries de la page. `visible(id)` : le modele peut-il etre propose (photo presente, ou modele sans photo).
// creatif : lignes [id, nom, couleur, gabarit, ...] ; sobre : lignes [id, silhouette, nom, ...]. La famille sert seulement a ne pas enchainer deux mises en page voisines.
function _tirageCandidats(galerieCreatif, galerieSobre, visible) {
  var ok = typeof visible === 'function' ? visible : function () { return true; };
  var liste = [];
  (galerieCreatif || []).forEach(function (m) { if (ok(m[0])) { liste.push({ cle: 'creatif:' + m[0], famille: 'c:' + String(m[3] || m[0]) }); } });
  (galerieSobre || []).forEach(function (m) { if (ok(m[0])) { liste.push({ cle: 'sobre:' + m[0], famille: 's:' + String(m[1] || m[0]) }); } });
  return liste;
}

// Tire un modele. `candidats` : liste ci-dessus ; `courant` : cle du modele actuel ou null ; `sac` : cles restantes du tour (tableau, peut etre vide ou perime) ;
// `alea` : fonction renvoyant un nombre dans [0, 1[ (Math.random en usage normal, une suite fixee en test). Renvoie { cle, sac } ou null si rien a proposer.
function _tirageModeleTous(candidats, courant, sac, alea) {
  var rnd = typeof alea === 'function' ? alea : Math.random;
  var liste = (candidats || []).filter(function (c) { return c && typeof c.cle === 'string'; });
  if (!liste.length) { return null; }
  var parCle = {};
  liste.forEach(function (c) { parCle[c.cle] = c; });
  var cle0 = courant && parCle[courant] ? courant : null;
  var famille0 = cle0 ? parCle[cle0].famille : null;
  var reste = (sac || []).filter(function (k, i, t) { return parCle[k] && k !== courant && t.indexOf(k) === i; });
  if (!reste.length) {
    reste = liste.map(function (c) { return c.cle; }).filter(function (k) { return k !== courant; });
    for (var i = reste.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = reste[i]; reste[i] = reste[j]; reste[j] = t; }
  }
  if (!reste.length) { return { cle: liste[0].cle, sac: [] }; }   // un seul modele possible : on le garde
  var k = 0;
  if (famille0) {
    while (k < reste.length - 1 && parCle[reste[k]].famille === famille0) { k++; }
    if (parCle[reste[k]].famille === famille0) { k = 0; }
  }
  var choisi = reste.splice(k, 1)[0];
  return { cle: choisi, sac: reste };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _tirageCandidats: _tirageCandidats, _tirageModeleTous: _tirageModeleTous };
}
