// Genere modules/comprendre-le-cadre/donnees/delais.json : la liste des « Délais à ne pas rater ».
//
// SOURCE UNIQUE : chaque fiche de modules/comprendre-le-cadre/contenu/ porte, dans son en-tête, une ou plusieurs lignes
//   delai:
//     - "Thème | Quand | Situation | Phrase de résumé | Compté à partir de (seulement si la fiche le dit)"
// « Quand » commence toujours par un nombre et son unité (« 21 jours pour répondre ») : la page en fait le gros chiffre et le classement.
// Une démarche à faire avant une date précise s'écrit à part, et sort d'elle-même de la page une fois la date passée :
//   date_limite:
//     - "AAAA-MM-JJ (dernier jour) | Situation | Phrase de résumé | 24 ou 87 (seulement si c'est local)"
// Elle est générée dans donnees/dates-limites.json.
// Chaque entrée garde aussi « ajoute_le » : le jour où elle est arrivée dans la liste (page « Nouveautés », marque « Nouveau » pendant 7 jours). La date est posée
// toute seule à la première génération puis reprise telle quelle. Changer la durée ou la situation (ou la date limite) en fait une entrée nouvelle ; corriger un résumé non.
// La page de l'application lit ce fichier généré (une seule lecture au lieu d'ouvrir les 24 rayons). Le fichier ne se modifie
// jamais à la main : tests/delaisFiches.test.js échoue s'il n'est plus identique à ce que ce script produit.
//
// Usage :  node scripts/genererDelais.js           (écrit le fichier)
//          node scripts/genererDelais.js --verifier (compare seulement, code de sortie 1 s'il diffère)
// À relancer après toute modification d'une fiche (genererBaseVeille.js le fait aussi).

var fs = require('fs');
var path = require('path');

var RACINE = path.join(__dirname, '..');
var CONTENU = path.join(RACINE, 'modules', 'comprendre-le-cadre', 'contenu');
var SORTIE = path.join(RACINE, 'modules', 'comprendre-le-cadre', 'donnees', 'delais.json');
// Ordre d'affichage des thèmes ; un thème absent de cette liste vient ensuite, par ordre alphabétique.
var SORTIE_DATES = path.join(RACINE, 'modules', 'comprendre-le-cadre', 'donnees', 'dates-limites.json');
var ORDRE_THEMES = ['Emploi et chômage', 'Santé et handicap', 'Contester', 'Argent', 'Famille', 'Logement', 'Créer ou se former', 'Retraite', 'Venu de l’étranger'];

function valeur(entete, cle) {
  var m = entete.match(new RegExp('^' + cle + ':\\s*(.+)$', 'm'));
  return m ? m[1].trim().replace(/^"|"$/g, '') : '';
}
function liste(entete, cle) {
  var lignes = entete.split('\n'), dedans = false, sortie = [];
  for (var i = 0; i < lignes.length; i++) {
    if (new RegExp('^' + cle + '\\s*:').test(lignes[i])) { dedans = true; continue; }
    if (!dedans) { continue; }
    if (/^[a-z_]+\s*:/.test(lignes[i]) && !/^\s*-/.test(lignes[i])) { break; }
    var it = lignes[i].replace(/^\s*-\s*/, '').trim().replace(/^"|"$/g, '').replace(/\\"/g, '"');
    if (it) { sortie.push(it); }
  }
  return sortie;
}

// Les dates d'ajout déjà enregistrées, lues dans les deux fichiers générés (absents ou illisibles : aucune).
function cleDelai(d) { return d.fiche + '|' + d.quand + '|' + d.situation; }
function cleDate(d) { return d.fiche + '|' + d.jusqu_au + '|' + d.situation; }
function datesConnues(fichier, cle) {
  var connues = {};
  try { JSON.parse(fs.readFileSync(fichier, 'utf8')).forEach(function (d) { if (d.ajoute_le) { connues[cle(d)] = d.ajoute_le; } }); } catch (e) { /* premier passage */ }
  return connues;
}
function aujourdhui() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function daterLesAjouts(liste, connues, cle) { liste.forEach(function (d) { d.ajoute_le = connues[cle(d)] || aujourdhui(); }); }

// Retourne { delais: [...], erreurs: [...] } ; une ligne mal formée est une erreur, jamais ignorée en silence.
function construire() {
  var delais = [], dates = [], erreurs = [];
  fs.readdirSync(CONTENU).sort().forEach(function (rayon) {
    var dossier = path.join(CONTENU, rayon);
    if (!fs.statSync(dossier).isDirectory() || rayon === 'balayage' || rayon === 'methode') { return; }
    fs.readdirSync(dossier).sort().forEach(function (nom) {
      if (!/\.md$/.test(nom) || /^README\.md$/i.test(nom) || /\.collecte\.md$/.test(nom)) { return; }
      var texte = fs.readFileSync(path.join(dossier, nom), 'utf8').replace(/\r\n/g, '\n');
      var m = texte.match(/^---\n([\s\S]*?)\n---\n/);
      if (!m) { return; }
      var statut = valeur(m[1], 'statut') || 'actif';
      if (statut !== 'actif') { return; }
      var lignes = liste(m[1], 'delai');
      liste(m[1], 'date_limite').forEach(function (l) {
        var p = l.split(' | ').map(function (x) { return x.trim(); });
        if ((p.length !== 3 && p.length !== 4) || p.some(function (x) { return !x; }) || !/^\d{4}-\d{2}-\d{2}$/.test(p[0]) || (p[3] && !/^(24|87)$/.test(p[3]))) {
          erreurs.push(nom + ' : ligne date_limite mal formée (date | situation | résumé, département facultatif) : ' + l.slice(0, 60)); return;
        }
        var d = { jusqu_au: p[0], situation: p[1], resume: p[2], fiche: valeur(m[1], 'id'), rayon: rayon, titre: valeur(m[1], 'titre'), verifie_le: valeur(m[1], 'verifie_le') };
        if (p[3]) { d.departement = p[3]; }
        dates.push(d);
      });
      lignes.forEach(function (l) {
        var p = l.split(' | ').map(function (x) { return x.trim(); });
        if ((p.length !== 4 && p.length !== 5) || p.some(function (x) { return !x; })) { erreurs.push(nom + ' : ligne delai mal formée (4 ou 5 parties séparées par « | » attendues) : ' + l.slice(0, 60)); return; }
        if (!/^\d+ (heures?|jours?|mois|ans?|de chaque mois)\b/.test(p[1])) { erreurs.push(nom + ' : « Quand » doit commencer par un nombre et son unité : ' + p[1]); return; }
        var d = { theme: p[0], quand: p[1], situation: p[2], resume: p[3], fiche: valeur(m[1], 'id'), rayon: rayon, titre: valeur(m[1], 'titre'), verifie_le: valeur(m[1], 'verifie_le') };
        if (p[4]) { d.depuis = p[4]; }
        delais.push(d);
      });
    });
  });
  var rang = function (t) { var i = ORDRE_THEMES.indexOf(t); return i === -1 ? ORDRE_THEMES.length : i; };
  delais.sort(function (a, b) {
    return rang(a.theme) - rang(b.theme) || a.theme.localeCompare(b.theme, 'fr') || a.fiche.localeCompare(b.fiche) || a.quand.localeCompare(b.quand, 'fr');
  });
  dates.sort(function (a, b) { return a.jusqu_au.localeCompare(b.jusqu_au) || a.fiche.localeCompare(b.fiche); });
  daterLesAjouts(delais, datesConnues(SORTIE, cleDelai), cleDelai);
  daterLesAjouts(dates, datesConnues(SORTIE_DATES, cleDate), cleDate);
  return { delais: delais, dates: dates, erreurs: erreurs };
}

function texteSortie(delais) { return JSON.stringify(delais, null, 1) + '\n'; }

function ecrire() {
  var r = construire();
  if (r.erreurs.length) { throw new Error(r.erreurs.join('\n')); }
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, texteSortie(r.delais), 'utf8');
  fs.writeFileSync(SORTIE_DATES, texteSortie(r.dates), 'utf8');
  return r.delais.length;
}

module.exports = { construire: construire, texteSortie: texteSortie, ecrire: ecrire, SORTIE: SORTIE, SORTIE_DATES: SORTIE_DATES };

if (require.main === module) {
  if (process.argv.indexOf('--verifier') !== -1) {
    var r = construire();
    var lire = function (f) { return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; };
    if (r.erreurs.length || lire(SORTIE) !== texteSortie(r.delais) || lire(SORTIE_DATES) !== texteSortie(r.dates)) { console.error(r.erreurs.join('\n') || 'delais.json n\'est plus à jour : relancer node scripts/genererDelais.js'); process.exit(1); }
    console.log('delais.json à jour (' + r.delais.length + ' délais).');
  } else {
    console.log(ecrire() + ' délais écrits dans ' + path.relative(RACINE, SORTIE));
  }
}
