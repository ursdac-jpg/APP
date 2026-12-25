/* Mesure de départ de la méthode des suggestions (docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md). Ne change rien à l'application.
   Usage : node scripts/auditSuggestions/sansDiplomeEtLoisirs.js
   1. 150 personnes simulées sans diplôme (3 actions, 2 « avec qui », 1 lieu pris sur la fiche d'un métier sans diplôme) : quels niveaux leur sont proposés ?
   2. Un loisir seul : que propose le classement ?
   3. Un aperçu du rangement en trois groupes proposé (calculé ici seulement). */
const M = require('../../data/metiers.js');
const L = require('../../modules/comprendre-les-metiers/logique.js');
const niv = M.niveauAccesMetier, B = M.baseMetiers;
const parId = new Map(B.map((m) => [m.id, m])), niveau = (m) => niv(parId.get(m.id) || m);
let graine = 7;
const alea = () => (graine = (graine * 48271) % 2147483647) / 2147483647;
const tirer = (l, k) => { const c = (l || []).slice(), o = []; while (c.length && o.length < k) { o.push(c.splice(Math.floor(alea() * c.length), 1)[0]); } return o; };
function mesure() {
  let n = 0, hauts = 0, flous = 0, profils = 0, touches = 0;
  return {
    ajoute(l) { profils += 1; let h = 0; l.slice(0, 10).forEach((m) => { n += 1; const v = niveau(m); if (v === null) { flous += 1; } else if (v >= 5) { h += 1; hauts += 1; } }); if (h) { touches += 1; } },
    bilan: () => Math.round(100 * hauts / n) + ' % des propositions à Bac + 2 ou plus ; ' + Math.round(100 * touches / profils) + ' % des personnes en reçoivent ; niveau non précisé : ' + Math.round(100 * flous / n) + ' %'
  };
}
const texte = (m) => m.nom + ' [' + (niveau(m) === null ? '?' : niveau(m)) + '] ' + m.score + ' %';
// Rangement proposé : 'maintenant', 'formation' (un niveau d'écart, ou CAP et Bac sans diplôme), 'loin' (études longues), 'verifier' (niveau non précisé).
function groupe(m, personne) {
  const v = niveau(m);
  if (v === null) { return 'verifier'; }
  if (v <= personne) { return 'maintenant'; }
  return (v - personne === 1 || (personne === 2 && v <= 4)) ? 'formation' : 'loin';
}

const departs = tirer(B.filter((m) => niv(m) === 2 && (m.actions || []).length >= 3 && (m.activites || []).length >= 2), 150);
const a = mesure(), b = mesure();
let exemple = null;
departs.forEach((m) => {
  const c = { actions: tirer(m.actions, 3), activites: tirer(m.activites, 2), environnement: tirer(m.environnement, 1) };
  const r1 = M.rechercherMetiers(Object.assign({ niveauPersonne: 2 }, c), 10), r2 = L.cmlEntree2Metiers(c, 40);
  a.ajoute(r1); b.ajoute(r2);
  if (!exemple && r2.slice(0, 5).filter((x) => niveau(x) >= 6).length >= 2) { exemple = { m, c, r2 }; }
});
console.log('Sans diplôme, « Mon projet » : ' + a.bilan());
console.log('Sans diplôme, « Partir de vos envies » : ' + b.bilan());
if (exemple) {
  console.log('\nExemple (choix pris sur « ' + exemple.m.nom + ' ») : ' + JSON.stringify(exemple.c));
  console.log('Aujourd’hui : ' + exemple.r2.slice(0, 5).map(texte).join(' | '));
  ['maintenant', 'formation', 'loin', 'verifier'].forEach((g) => console.log('  ' + g + ' : ' + exemple.r2.filter((x) => groupe(x, 2) === g).slice(0, 4).map(texte).join(' | ')));
}
console.log('');
// Comme dans l'application : les compétences d'un loisir (js/app.js, mappingLoisirsCompetences) comptent comme des compétences écrites, rangées par leur catégorie.
const { categorieCompetence } = require('../../data/competences.js');
[['Musique', ['Créativité', 'Expression artistique']], ['Arts martiaux', ['Respect des règles', 'Persévérance', 'Sécurité']], ['Dessin', ['Créativité', 'Expression artistique', 'Sens du détail']]]
  .forEach(([nom, c]) => {
    const se = c.filter((x) => categorieCompetence[x] === 'Savoir-etre'), sf = c.filter((x) => categorieCompetence[x] !== 'Savoir-etre');
    console.log(nom + ' seulement : ' + M.rechercherMetiers({ savoirEtre: se, savoirFaire: sf, niveauPersonne: 2 }, 5).map(texte).join(' | '));
  });
