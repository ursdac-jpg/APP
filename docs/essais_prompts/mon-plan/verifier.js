// Contrôles mécaniques d'une réponse à mon-plan.md. La note reste donnée à la lecture : ces contrôles ne font que signaler.
// Usage : node docs/essais_prompts/mon-plan/verifier.js <reponse.txt> <profil>
const fs = require('fs');
const L = require('../../../modules/mon-plan/logique.js');
const { PROFILS, etatDe } = require('./profils.js');

const [fichier, nom] = process.argv.slice(2);
const texte = fs.readFileSync(fichier, 'utf8');
const profil = PROFILS[nom];
const r = L.mplAnalyserReponse(texte);
if (!r.ok) { console.log('NON LUE :', r.raison); process.exit(1); }
const etat = etatDe(profil);
L.mplPoserPlan(etat, r.parties, profil.sources, '2026-12-16');
const plan = L.mplPlan(etat);
const n = L.mplActionsParSemaine(profil.temps);
const alertes = [];
const brut = JSON.parse(texte.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
brut.semaines.forEach((s, i) => {
  const attendu = i === 0 && profil.sources.pas ? n - 1 : n;
  if (s.length !== attendu) { alertes.push('semaine ' + (i + 1) + ' : ' + s.length + ' action(s) écrites, ' + attendu + ' attendue(s)'); }
});
if (r.parties.obstacles.length !== profil.obstacles.length) { alertes.push('obstacles : ' + r.parties.obstacles.length + ' pour ' + profil.obstacles.length + ' écrits'); }
(brut.parler || []).forEach((p) => { if (!/^J’aimerais parler d|^J'aimerais parler d/.test(p)) { alertes.push('« parler » mal commencé : ' + p); } });
const tout = JSON.stringify(brut);
if (/[–—]/.test(tout)) { alertes.push('tiret long'); }
if (/(^|[\s"«'’(])[Oo]n /.test(tout)) { alertes.push('pronom « on »'); }
if (/il faut|il faudrait|vous devez/i.test(tout)) { alertes.push('« il faut » ou « vous devez »'); }
if (/bravo|courage|félicit/i.test(tout)) { alertes.push('compliment'); }
if (/https?:|www\./.test(tout)) { alertes.push('lien'); }
console.log('LUE. actions par semaine', plan.semaines.map((s) => s.actions.length).join('/'), '| obstacles', plan.obstacles.length, '| parler', plan.parler.length);
console.log(alertes.length ? alertes.join('\n') : 'aucune alerte mécanique');
