// Contrôles mécaniques d'une réponse à ce-qui-revient.md. La note reste donnée à la lecture : ce script repère seulement les écarts faciles.
// Usage : node docs/essais_prompts/ce-qui-revient/verifier.js <reponse.txt> <profil.cartes.txt>
const fs = require('fs'), path = require('path');
const racine = path.join(__dirname, '..', '..', '..');
const P = require(path.join(racine, 'modules/ce-qui-compte/papier.js'));
const brut = fs.readFileSync(process.argv[2], 'utf8');
const cartes = fs.readFileSync(process.argv[3], 'utf8').toLowerCase().replace(/’/g, "'");
const r = P.cqcpmAnalyserPapier(brut);
if (!r.ok) { console.log('ILLISIBLE par l’application :', r.raison); process.exit(0); }
const p = r.parties;
const tout = [p.ouverture, ...p.revient, ...p.compte, p.deuxDirections, p.preciser, ...p.questions].join('\n');
const horsCitations = tout.replace(/«[^»]*»|"[^"]*"/g, ' ');
const alertes = [];
const cherche = (nom, re, texte) => { const m = (texte || horsCitations).match(re); if (m) alertes.push(nom + ' : ' + [...new Set(m.map((x) => x.trim()))].join(', ')); };
cherche('« on »', /(?<![\p{L}'’-])(on|l’on|l'on)(?![\p{L}'’-])|-t-on|-on(?![\p{L}])/giu);
cherche('il faut', /il faut|faut-il|il faudrait/gi, tout);
cherche('tiret long', /[–—]/g, tout);
cherche('accord de genre', /\(e\)|·e/g, tout);
cherche('lien internet', /https?:|www\./gi, tout);
cherche('diagnostic ou compliment', /vous êtes (quelqu|une personne)|profil|bravo|courage|félicitations|il est normal/gi);
for (const mot of ['plaisir', 'aimer', 'aimez', 'appréci', 'redout', 'crain', 'sentiment', 'ressenti', 'épanoui', 'motivé']) {
  if (horsCitations.toLowerCase().includes(mot) && !cartes.includes(mot)) alertes.push('émotion non écrite : ' + mot);
}
cherche('question à la première personne ou avec vous', /(?<![\p{L}])(je|mon|ma|mes|vous|votre|vos)(?![\p{L}])/giu, p.questions.join('\n'));
cherche('première personne dans « compte »', /(?<![\p{L}])(je|mon|ma|mes|m’|m')(?![\p{L}])/giu, p.compte.join('\n').replace(/«[^»]*»/g, ' '));
const noms = require(path.join(racine, 'data/cqcpmCartes.js')).CQCPM_CARTES.map((c) => c.nom);
for (const ligne of p.revient) {
  const par = ligne.match(/\(([^()]*)\)\.?\s*$/);
  if (!par) { alertes.push('« revient » sans cartes citées : ' + ligne.slice(0, 60)); continue; }
  const citees = noms.filter((n) => par[1].includes(n));
  if (citees.length < 2) alertes.push('moins de deux cartes reconnues : ' + par[1]);
  for (const n of citees) if (!cartes.includes('- ' + n.toLowerCase().replace(/’/g, "'"))) alertes.push('carte citée non envoyée : ' + n);
}
if (p.ouverture && /^(vous|votre)\b/i.test(p.ouverture)) alertes.push('ouverture commence par Vous ou Votre');
if (p.questions.length < 3 || p.questions.length > 5) alertes.push('nombre de questions : ' + p.questions.length);
console.log('LUE. ouverture', p.ouverture.length, 'signes | revient', p.revient.length, '| compte', p.compte.length, '| questions', p.questions.length, '| total', tout.length, 'signes');
console.log(alertes.length ? alertes.join('\n') : 'aucune alerte mécanique');
