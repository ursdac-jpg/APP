/* ============================================================
   modules/lettre-core/plafondCaracteresLettre.js
   ------------------------------------------------------------
   Maximum de caractères de la lettre (consigne 641, 30/11/2026).
   Cas réel : un formulaire en ligne (France Travail : 1 500 caractères)
   où la personne COLLE le texte de sa lettre, au lieu de joindre un fichier.

   Fonctions pures, sans accès au dossier ni à la page, pour être testées
   en Node (tests/plafondCaracteresLettre.test.js) :
   - plafondCaracteresValide(n)      : nombre entier accepté, ou 0 (aucun maximum)
   - consigneMaximumCaracteres(max)  : la ligne ajoutée au message de l'assistant
   - corpsLettreAColler(texte, id)   : le texte à compter et à copier
   - etatCompteurLettre(n, max)      : niveau + phrase du compteur
   Un seul endroit où ces règles sont écrites : le réglage de style, la
   consigne envoyée et le compteur de l'écran final s'y réfèrent tous.
   ============================================================ */

var PLAFOND_LETTRE_MINI = 300;
var PLAFOND_LETTRE_MAXI = 10000;
// [valeur, libellé affiché sur le bouton]
var PALIERS_PLAFOND_LETTRE = [
  [1200, '1 200'],
  [1500, '1 500 (France Travail)'],
  [2000, '2 000'],
  [4000, '4 000 (Indeed)']
];

function plafondCaracteresValide(valeur) {
  var n = parseInt(valeur, 10);
  if (!isFinite(n) || n < PLAFOND_LETTRE_MINI || n > PLAFOND_LETTRE_MAXI) { return 0; }
  return n;
}

// 1500 -> « 1 500 » (espace ordinaire : le texte part aussi dans un message copié).
function formaterNombreLettre(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// La ligne de consigne envoyée à l'assistant, au même endroit que le niveau de langage. Vise 95 à 99 % du maximum :
// les assistants se trompent en comptant les caractères, la marge évite un second aller-retour pour quelques caractères en trop.
function consigneMaximumCaracteres(max) {
  var m = plafondCaracteresValide(max);
  if (!m) { return ''; }
  return '- Maximum de caractères : le texte de la lettre, de la formule d’appel à la formule de politesse (objet et signature exclus), ne doit JAMAIS dépasser ' +
    formaterNombreLettre(m) + ' caractères, espaces compris. Visez entre ' + formaterNombreLettre(Math.floor(m * 0.95)) + ' et ' + formaterNombreLettre(Math.floor(m * 0.99)) +
    ' caractères, soit environ ' + Math.round(m * 0.97 / 6.1 / 5) * 5 + ' mots en tout (environ ' + Math.round(m * 0.97 / 6.1 / 20) + ' phrases de 20 mots). Chaque texte de lettre que vous livrez doit tenir dans cette limite. Comptez avant de répondre et raccourcissez si besoin. Gardez les idées les plus importantes pour le poste et retirez d’abord les formules et les répétitions. Cette règle remplace toute autre règle de longueur (nombre de mots ou de paragraphes).';
}

// Le texte qu'un formulaire attend : de la formule d'appel à la formule de politesse. Ni adresses, ni date, ni objet.
// Si l'assistant a ajouté le nom de la personne en dernière ligne (signature), elle est retirée du décompte.
function corpsLettreAColler(texte, identite) {
  var t = String(texte || '').replace(/\r\n?/g, '\n').trim();
  var id = identite || {};
  var noms = [[id.prenom, id.nom], [id.nom, id.prenom]].map(function (p) { return p.filter(Boolean).join(' ').toLowerCase(); }).filter(Boolean);
  var morceaux = t.split(/\n{2,}/);
  if (morceaux.length > 1) {
    var dernier = morceaux[morceaux.length - 1].trim().toLowerCase();
    if (noms.indexOf(dernier) !== -1) { morceaux.pop(); }
  }
  return morceaux.join('\n\n').trim();
}

// niveau : 'ok' (tient, au moins 80 % du maximum), 'court' (il reste beaucoup de place), 'trop' (dépasse).
function etatCompteurLettre(nombre, max) {
  var m = plafondCaracteresValide(max);
  var n = Math.max(0, nombre | 0);
  var ref = formaterNombreLettre(n) + ' sur ' + formaterNombreLettre(m) + ' caractères';
  if (n > m) { return { niveau: 'trop', pourcent: 100, phrase: ref + ' : ' + formaterNombreLettre(n - m) + ' en trop. Retirez une phrase dans la case ci-dessus.' }; }
  if (n < m * 0.8) { return { niveau: 'court', pourcent: Math.round(n / m * 100), phrase: ref + ' : il reste de la place (' + formaterNombreLettre(m - n) + '). Vous pouvez ajouter un exemple.' }; }
  return { niveau: 'ok', pourcent: Math.round(n / m * 100), phrase: ref + ' : la lettre tient dans la case.' };
}

// Export CommonJS protégé -- tests/plafondCaracteresLettre.test.js (Node), sans effet dans le navigateur.
if (typeof module !== 'undefined') {
  module.exports = {
    PALIERS_PLAFOND_LETTRE: PALIERS_PLAFOND_LETTRE, plafondCaracteresValide: plafondCaracteresValide, formaterNombreLettre: formaterNombreLettre,
    consigneMaximumCaracteres: consigneMaximumCaracteres, corpsLettreAColler: corpsLettreAColler, etatCompteurLettre: etatCompteurLettre
  };
}
