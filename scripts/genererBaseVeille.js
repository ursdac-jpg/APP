// Genere outils/base_fiches.js : la base des fiches de « Comprendre le cadre » pour l'outil de veille.
//
// Pourquoi : l'outil de veille (outils/veille.html) s'ouvre en double-cliquant le fichier, sans serveur ;
// un navigateur interdit alors de lire d'autres fichiers du disque, d'ou l'ancienne fenetre « choisir les
// fichiers .md a la main ». Ce script ecrit tout le contenu des fiches dans UN fichier .js que la page
// charge avec <script src>, ce qui marche aussi en double-clic.
//
// Usage :   node scripts/genererBaseVeille.js
// A relancer apres toute modification d'une fiche (le double-clic « Mettre a jour la base de l'outil de
// veille.bat » le fait). La source de verite reste les fichiers .md ; ce fichier est une copie generee.

var fs = require('fs');
var path = require('path');

var RACINE = path.join(__dirname, '..');
var CONTENU = path.join(RACINE, 'modules', 'comprendre-le-cadre', 'contenu');
var SORTIE = path.join(RACINE, 'outils', 'base_fiches.js');

function dateDuJour() {
  var d = new Date();
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

var fiches = [];
fs.readdirSync(CONTENU).sort().forEach(function (rayon) {
  var dossier = path.join(CONTENU, rayon);
  if (!fs.statSync(dossier).isDirectory()) { return; }
  if (rayon === 'balayage' || rayon === 'methode') { return; }
  fs.readdirSync(dossier).sort().forEach(function (nom) {
    if (!/\.md$/.test(nom) || /^README\.md$/i.test(nom) || /\.collecte\.md$/.test(nom)) { return; }
    var texte = fs.readFileSync(path.join(dossier, nom), 'utf8').replace(/\r\n/g, '\n');
    fiches.push({ fichier: nom, texte: texte });
  });
});

// Les adresses du registre (identifiant de source -> adresse https) : l'outil s'en sert pour reconnaître qu'un signal de la veille cite la même page qu'une fiche (consigne 699).
var adresses = {};
try {
  fs.readFileSync(path.join(CONTENU, '..', 'liens-verifies.txt'), 'utf8').split(/\r?\n/).forEach(function (l) {
    var p = l.split('|').map(function (x) { return x.trim(); });
    if (p.length >= 2 && /^[a-z0-9][a-z0-9-]*$/.test(p[0]) && /^https:\/\/\S+$/.test(p[1])) { adresses[p[0]] = p[1]; }
  });
} catch (e) { console.error('Adresses du registre non lues : ' + e.message); }

// Cartes « Les arnaques » et « Les délais » de l'outil (consigne 1128) : la liste des sites (data/sourcesDelaisArnaques.js) et ce que nous avons déjà,
// pour que l'assistant ne le redonne pas.
var lireDonnee = function (nom) { try { return fs.readFileSync(path.join(CONTENU, '..', 'donnees', nom), 'utf8'); } catch (e) { return ''; } };
var lireJson = function (nom) { try { return JSON.parse(lireDonnee(nom)); } catch (e) { return []; } };
var alertes = {
  sites: require('../data/sourcesDelaisArnaques.js').SITES_DELAIS_ARNAQUES,
  arnaques: lireDonnee('arnaques.txt').split(/\r?\n/).filter(function (l) { return l && l.charAt(0) !== '#'; }).map(function (l) { return (l.split('|')[2] || '').trim(); }).filter(Boolean),
  delais: lireJson('delais.json').map(function (d) { return d.situation + ' (' + d.quand + ')'; })
    .concat(lireJson('dates-limites.json').map(function (d) { return d.situation + ' (jusqu’au ' + String(d.jusqu_au).split('-').reverse().join('/') + ')'; }))
};

var contenu = '// FICHIER GENERE par scripts/genererBaseVeille.js : ne pas modifier a la main.\n'
  + '// Copie des fiches de modules/comprendre-le-cadre/contenu/ pour outils/veille.html.\n'
  + 'window.BASE_VEILLE = ' + JSON.stringify({ genere: dateDuJour(), motifAChiffres: require('../outils/veilleFiche.js').MOTIF_A_CHIFFRES, adresses: adresses, alertes: alertes, fiches: fiches }) + ';\n';
fs.writeFileSync(SORTIE, contenu, 'utf8');
console.log('outils/base_fiches.js ecrit : ' + fiches.length + ' fiches, ' + Math.round(contenu.length / 1024) + ' Ko.');

// Les « Délais à ne pas rater » viennent des mêmes fiches : leur fichier généré se met à jour avec la base de l'outil de veille.
try { console.log(require('./genererDelais').ecrire() + ' délais mis à jour.'); } catch (e) { console.error('Délais non mis à jour : ' + e.message); process.exitCode = 1; }

// Les fiches ajoutées ou mises à jour récemment (bloc « Dans les fiches » de « Ce qui a changé récemment ») viennent du journal des modifications : leur fichier se met à jour ici aussi.
try { console.log(require('./genererFichesRecentes').ecrire() + ' fiches récentes mises à jour.'); } catch (e) { console.error('Fiches récentes non mises à jour : ' + e.message); process.exitCode = 1; }

// L'index des fiches lu par la barre de recherche de l'accueil (consigne 101) se met aussi à jour ici.
try { require('child_process').execFileSync(process.execPath, [require('path').join(__dirname, 'genererIndexFichesCadre.js')], { stdio: 'inherit' }); } catch (e) { console.error('Index de la recherche non mis à jour : ' + e.message); process.exitCode = 1; }
