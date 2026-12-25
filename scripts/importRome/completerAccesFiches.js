/* Remet en entier le « Comment y accéder » des fiches data/rome/fiche_*.js DÉJÀ PRODUITES (champ « a »).
   Jusqu'au 24/12/2026, lireRome.js ne gardait que la dernière phrase du texte officiel : 717 fiches sur 1 923 étaient incomplètes.
   Ne touche à rien d'autre : les phrases manquantes sont ajoutées DEVANT la phrase déjà présente, et les majuscules sans accent sont corrigées.
   Relançable sans effet. Usage : node scripts/importRome/completerAccesFiches.js <dossier CSV ROME> */
const fs = require('fs');
const path = require('path');
const { chargerRome, texteAcces } = require('./lireRome.js');

const dossierCsv = process.argv[2];
if (!dossierCsv) { console.error('Indiquez le dossier du paquet CSV du ROME.'); process.exit(1); }
const rome = chargerRome(dossierCsv);
const dossier = path.join(__dirname, '..', '..', 'data', 'rome');
const fichiers = fs.readdirSync(dossier).filter((f) => /^fiche_[A-N]\.js$/.test(f)).sort();

// Comparaison sans accents ni ponctuation : la fiche peut avoir des accents que le texte officiel n'a pas.
const nu = (s) => String(s).normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

let completees = 0, deja = 0, accents = 0;
const ecarts = [];
fichiers.forEach((f) => {
  const chemin = path.join(dossier, f);
  const texte = fs.readFileSync(chemin, 'utf8');
  const debut = texte.indexOf('var donnees = ') + 'var donnees = '.length;
  const fin = texte.indexOf(';\n  Object.keys(donnees)', debut) !== -1 ? texte.indexOf(';\n  Object.keys(donnees)', debut) : texte.indexOf(';\r\n  Object.keys(donnees)', debut);
  const donnees = JSON.parse(texte.slice(debut, fin));
  Object.keys(donnees).forEach((code) => {
    const source = rome.codes[code], fiche = donnees[code];
    if (!source || !fiche.a) { return; }
    const avant = fiche.a;
    fiche.a = texteAcces(fiche.a);
    if (fiche.a !== avant) { accents++; }
    if (!source.accesPhrases || source.accesPhrases.length < 2) { return; }
    const complet = source.accesPhrases.map(texteAcces);
    if (nu(fiche.a) === nu(complet.join(' '))) { deja++; return; }
    if (nu(fiche.a) !== nu(complet[complet.length - 1])) { ecarts.push(code); return; }
    fiche.a = complet.slice(0, -1).concat(fiche.a).join('\n');
    completees++;
  });
  fs.writeFileSync(chemin, texte.slice(0, debut) + JSON.stringify(donnees) + texte.slice(fin));
});
console.log('Fiches complétées : ' + completees + ' ; déjà complètes : ' + deja + ' ; accents corrigés : ' + accents + ' ; écarts à relire : ' + ecarts.length + (ecarts.length ? ' (' + ecarts.join(', ') + ')' : ''));
