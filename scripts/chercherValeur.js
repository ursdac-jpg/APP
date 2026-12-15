/* Où une valeur est-elle encore écrite ? (consignes 858 et 908 : un montant, une date ou un dispositif qui change se corrige partout.)
   node scripts/chercherValeur.js "1 234,56 €" "Prime de retour"   chaque endroit des fiches, des modules et du Lexique, avec sa ligne
   node scripts/chercherValeur.js --montants                        les montants écrits dans plusieurs fiches d'aide
   Les espaces (ordinaires, insécables, fines) et les majuscules ne comptent pas : « 1 000 € » trouve « 1 000 € » comme « 1000 € ». Ne modifie rien. */
'use strict';
const fs = require('fs');
const path = require('path');

const DOSSIERS = ['modules', 'data'];
const FICHES = 'modules/comprendre-le-cadre/contenu';
// Matériau de travail et listes de noms : rien de ce que la personne lit comme une règle.
const ECARTES = /\.collecte\.md$|(^|\/)employeurs\.txt$|(^|\/)indexFichesCadre\.js$|\.min\.js$/;
const ESPACES = /[\s  ]+/g;

function norme(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(ESPACES, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/ ?(€|%)/g, '$1').replace(/’/g, '\'');
}
function fichiers(racine) {
  const sortie = [];
  function lire(rel) {
    let entrees = [];
    try { entrees = fs.readdirSync(path.join(racine, rel), { withFileTypes: true }); } catch (e) { return; }
    entrees.forEach(function (d) {
      const chemin = rel + '/' + d.name;
      if (d.isDirectory()) { lire(chemin); } else if (/\.(md|js|txt)$/.test(d.name) && !ECARTES.test(chemin)) { sortie.push(chemin); }
    });
  }
  DOSSIERS.forEach(lire);
  return sortie;
}
// Rend [{ fichier, ligne, texte, histoire }] : « histoire » = les nouveautés d'un mois passé ou un trimestre, qui gardent leur ancienne valeur à raison.
function chercher(racine, valeur) {
  const cherche = norme(valeur).trim(), sortie = [];
  if (cherche.length < 2) { return sortie; }
  const borne = /^\d/.test(cherche) ? '(?<![\\d,])' : '';
  const motif = new RegExp(borne + cherche.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (/\d$/.test(cherche) ? '(?![\\d])' : ''));
  fichiers(racine).forEach(function (f) {
    fs.readFileSync(path.join(racine, f), 'utf8').split(/\r?\n/).forEach(function (l, i) {
      if (motif.test(norme(l))) { sortie.push({ fichier: f, ligne: i + 1, texte: l.trim().slice(0, 160), histoire: /\/balayage\/|\/\d{4}-\d{2}\.md$/.test(f) }); }
    });
  });
  return sortie;
}
// Les montants en euros écrits dans au moins deux fiches d'aide (celles qui ont un bloc « En bref ») : [{ montant, fiches: [ids] }].
function montantsPartages(racine) {
  const m = {};
  fichiers(racine).filter(function (f) { return f.indexOf(FICHES + '/') === 0 && /\.md$/.test(f); }).forEach(function (f) {
    const t = fs.readFileSync(path.join(racine, f), 'utf8');
    if (!/^## En bref/m.test(t)) { return; }
    const id = path.basename(f, '.md'), corps = norme(t.replace(/^---[\s\S]*?\n---/, ''));
    (corps.match(/(?<![\d,])\d+(?:,\d+)?€/g) || []).forEach(function (v) { m[v] = m[v] || {}; m[v][id] = true; });
  });
  return Object.keys(m).filter(function (v) { return Object.keys(m[v]).length > 1; })
    .sort(function (a, b) { return parseFloat(a.replace(',', '.')) - parseFloat(b.replace(',', '.')); })
    .map(function (v) { return { montant: v.replace('€', ' €'), fiches: Object.keys(m[v]).sort() }; });
}

module.exports = { norme: norme, chercher: chercher, montantsPartages: montantsPartages };

if (require.main === module) {
  const racine = path.resolve(__dirname, '..'), args = process.argv.slice(2);
  if (!args.length) { console.log('Dites la valeur à chercher, ou --montants.'); process.exit(1); }
  if (args[0] === '--montants') {
    montantsPartages(racine).forEach(function (x) { console.log(x.montant + ' : ' + x.fiches.join(', ')); });
  } else {
    args.forEach(function (v) {
      const l = chercher(racine, v);
      console.log('« ' + v + ' » : ' + l.length + ' endroit(s).');
      l.forEach(function (x) { console.log('  ' + (x.histoire ? '(histoire) ' : '') + x.fichier + ':' + x.ligne + '  ' + x.texte); });
    });
  }
}
