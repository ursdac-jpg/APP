// Génère la liste des mois de digest réellement publiés (digests.json), pour que « Comprendre le cadre » et « Comprendre les chiffres »
// ne demandent que des fichiers qui existent (plus aucune erreur 404 au démarrage de l'application).
//
// Une seule source de vérité : les fichiers AAAA-MM.md présents dans chaque dossier. Le fichier digests.json n'en est que la liste, jamais
// saisie à la main. Il est régénéré à chaque publication de l'outil de veille (outils/veilleDepot.js), et vérifié par
// tests/manifesteDigests.test.js : un digest ajouté sans régénération fait échouer les tests.
//
// Usage :
//   node scripts/genererManifesteDigests.js           (écrit les fichiers)
//   node scripts/genererManifesteDigests.js --check   (vérifie sans écrire, code de sortie 1 si périmé)

var fs = require('fs');
var path = require('path');

var RACINE = path.join(__dirname, '..');
var DOSSIERS = [
  path.join(RACINE, 'modules', 'comprendre-le-cadre', 'contenu', 'balayage'),
  path.join(RACINE, 'modules', 'comprendre-les-chiffres', 'contenu')
];
var RE_DIGEST = /^(\d{4}-(0[1-9]|1[0-2]))\.md$/;

// Les mois présents dans un dossier, du plus récent au plus ancien.
function moisPresents(dossier) {
  var noms = [];
  try { noms = fs.readdirSync(dossier); } catch (e) { return []; }
  return noms.map(function (n) { var m = RE_DIGEST.exec(n); return m ? m[1] : null; }).filter(Boolean).sort().reverse();
}

// Les documents annuels présents (portrait-AAAA.md, ue-AAAA.md) : { portrait: [2026], ue: [2026] }, années de la plus récente à la plus ancienne.
function anneesPresentes(dossier) {
  var noms = [], out = {};
  try { noms = fs.readdirSync(dossier); } catch (e) { return out; }
  ['portrait', 'ue'].forEach(function (type) {
    var re = new RegExp('^' + type + '-(\\d{4})\\.md$');
    var annees = noms.map(function (n) { var m = re.exec(n); return m ? Number(m[1]) : null; }).filter(Boolean).sort().reverse();
    if (annees.length) { out[type] = annees; }
  });
  return out;
}

// Le texte exact du fichier digests.json pour un dossier.
function texteManifeste(dossier) {
  var contenu = { genere_par: 'scripts/genererManifesteDigests.js : fichier généré, ne pas modifier à la main', mois: moisPresents(dossier) };
  var annees = anneesPresentes(dossier);
  if (Object.keys(annees).length) { contenu.annees = annees; }
  return JSON.stringify(contenu, null, 2) + '\n';
}

function cheminManifeste(dossier) { return path.join(dossier, 'digests.json'); }

// Renvoie la liste des dossiers dont le fichier est absent ou périmé (en les réécrivant si ecrire est vrai).
function appliquer(ecrire) {
  var perimes = [];
  DOSSIERS.forEach(function (d) {
    var voulu = texteManifeste(d), actuel = null;
    try { actuel = fs.readFileSync(cheminManifeste(d), 'utf8').replace(/\r\n/g, '\n'); } catch (e) { /* absent */ }
    if (actuel !== voulu) {
      perimes.push(path.relative(RACINE, cheminManifeste(d)).replace(/\\/g, '/'));
      if (ecrire) { fs.writeFileSync(cheminManifeste(d), voulu, 'utf8'); }
    }
  });
  return perimes;
}

if (require.main === module) {
  var verifier = process.argv.indexOf('--check') !== -1;
  var perimes = appliquer(!verifier);
  if (verifier) {
    if (perimes.length) { console.error('Liste des mois de digest périmée : ' + perimes.join(', ') + '. Relancer : node scripts/genererManifesteDigests.js'); process.exit(1); }
    console.log('Listes des mois de digest à jour.');
  } else {
    console.log(perimes.length ? 'Écrit : ' + perimes.join(', ') : 'Déjà à jour.');
  }
}

module.exports = { DOSSIERS: DOSSIERS, moisPresents: moisPresents, anneesPresentes: anneesPresentes, texteManifeste: texteManifeste, cheminManifeste: cheminManifeste, appliquer: appliquer };
