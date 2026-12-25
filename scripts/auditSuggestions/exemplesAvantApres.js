/* Page d'exemples « aujourd'hui / avec la règle proposée » pour les décisions de docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md.
   Les listes viennent du vrai calcul de l'application ; le rangement en groupes est calculé ici seulement. Ne change rien à l'application.
   Usage : node scripts/auditSuggestions/exemplesAvantApres.js   (écrit docs/EXEMPLES_SUGGESTIONS_2026-12-25.html) */
const fs = require('fs');
const path = require('path');
const M = require('../../data/metiers.js');
const L = require('../../modules/comprendre-les-metiers/logique.js');
const { categorieCompetence } = require('../../data/competences.js');

const parId = new Map(M.baseMetiers.map((m) => [m.id, m]));
const niveau = (m) => M.niveauAccesMetier(parId.get(m.id) || m);
const NIVEAUX = { 2: 'sans diplôme', 3: 'CAP ou BEP', 4: 'Bac', 5: 'Bac + 2', 6: 'Bac + 3', 7: 'Bac + 5', 8: 'études longues' };
const dire = (m) => NIVEAUX[niveau(m)] || 'niveau à vérifier';
const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ligne = (m, pourquoi) => '<li><b>' + e(m.nom) + '</b> <span class="p">' + m.score + ' %</span> <span class="n">' + e(dire(m)) + '</span>' +
  (pourquoi && m.raisons && m.raisons.length ? '<small>Parce que : ' + e(m.raisons.slice(0, 3).join(' ; ')) + '.</small>' : '') + '</li>';
const liste = (l, pourquoi) => (l.length ? '<ul>' + l.map((m) => ligne(m, pourquoi)).join('') + '</ul>' : '<p class="vide">Aucun.</p>');

function groupe(m, personne) {
  const v = niveau(m);
  if (v === null) { return 'verifier'; }
  if (v <= personne) { return 'maintenant'; }
  return (v - personne === 1 || (personne === 2 && v <= 4)) ? 'formation' : 'loin';
}
function rangees(l, personne) {
  const bloc = (g, titre, n) => { const x = l.filter((m) => groupe(m, personne) === g).slice(0, n); return x.length ? '<h4>' + titre + '</h4>' + liste(x, true) : ''; };
  const loin = l.filter((m) => groupe(m, personne) === 'loin').slice(0, 6);
  return bloc('maintenant', 'Accessibles avec votre niveau', 5) + bloc('formation', 'Avec une formation', 5) +
    (loin.length ? '<details><summary>Avec des études plus longues (' + loin.length + ')</summary>' + liste(loin, true) + '</details>' : '') +
    bloc('verifier', 'Niveau à vérifier', 4);
}
const carte = (titre, choix, avant, apres, note) => '<section><h2>' + e(titre) + '</h2><p class="choix">' + e(choix) + '</p><div class="deux"><div><h3>Aujourd’hui</h3>' + avant +
  '</div><div class="apres"><h3>Avec la règle proposée</h3>' + apres + '</div></div>' + (note ? '<p class="note">' + note + '</p>' : '') + '</section>';

const sections = [];
// 1. Sans diplôme, des envies tournées vers les personnes.
const envies = L.cmlEntree2Metiers({ actions: ['accompagner', 'conseiller', 'former'], activites: ['clients', 'familles'], environnement: ['cabinet_pharmacie'] }, 40);
sections.push(carte('1. Sans diplôme : accompagner, conseiller, former', 'Choix : accompagner, conseiller, former ; des clients, des familles ; en cabinet. Chemin « Partir de vos envies ».',
  liste(envies.slice(0, 6), false), rangees(envies, 2), 'Les pourcentages sont les mêmes. Décision A.'));
// 2. Des choix concrets : le calcul d'aujourd'hui tient déjà bien.
const cuisine = L.cmlEntree2Metiers({ actions: ['cuisiner', 'servir', 'nettoyer'], activites: ['clients', 'aliments'], environnement: ['cuisine'] }, 40);
sections.push(carte('2. Sans diplôme : des choix concrets', 'Choix : cuisiner, servir, nettoyer ; des clients, des aliments ; en cuisine.',
  liste(cuisine.slice(0, 6), false), rangees(cuisine, 2), 'Avec des choix concrets, la liste d’aujourd’hui est déjà cohérente : le rangement ne fait que préciser le chemin.'));
// 3 à 5. Un loisir seul.
const loisir = (nom, competences) => {
  const se = competences.filter((x) => categorieCompetence[x] === 'Savoir-etre'), sf = competences.filter((x) => categorieCompetence[x] !== 'Savoir-etre');
  return M.rechercherMetiers({ savoirEtre: se, savoirFaire: sf, niveauPersonne: 2 }, 5);
};
const SEUL = '<p class="vide">Pas de liste : « Un loisir seul ne suffit pas pour proposer un métier. Ajoutez une expérience, ou choisissez ce que vous aimez faire. »</p>';
const ANCIEN = (noms) => '<h4>Si la personne le pratique depuis longtemps : « Idées liées à vos loisirs »</h4><ul>' + noms.map((n) => {
  const m = M.baseMetiers.find((x) => x.nom === n);
  if (!m) { throw new Error('métier introuvable : ' + n); }
  return '<li><b>' + e(m.nom) + '</b> <span class="n">' + e(dire(m)) + '</span></li>';
}).join('') + '</ul>';
sections.push(carte('3. Seul élément : arts martiaux', 'Aucune expérience, aucune formation. Chemin « Mon projet ».',
  liste(loisir('Arts martiaux', ['Respect des règles', 'Persévérance', 'Sécurité']), true), SEUL + ANCIEN(['Éducateur sportif', 'Animateur de loisirs sportifs']),
  'Aujourd’hui, le loisir devient des qualités générales (persévérance, sécurité) qui mènent à l’orfèvrerie, et jamais à l’encadrement sportif. La liste « depuis longtemps » demande un tableau loisir → métiers, à écrire et à relire ensemble. Décision B.'));
sections.push(carte('4. Seul élément : musique', 'Aucune expérience, aucune formation.',
  liste(loisir('Musique', ['Créativité', 'Expression artistique']), false), SEUL, 'C’est le cas « chef d’orchestre ». Décision B.'));
sections.push(carte('5. Seul élément : dessin', 'Aucune expérience, aucune formation.',
  liste(loisir('Dessin', ['Créativité', 'Expression artistique', 'Sens du détail']), false), SEUL, ''));

const page = '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Suggestions de métiers : exemples</title><style>' +
  'body{font-family:system-ui,sans-serif;max-width:900px;margin:0 auto;padding:1rem;line-height:1.45;color:#16213a;background:#fff}h1{font-size:1.4rem}h2{font-size:1.15rem;margin:1.6rem 0 .2rem}h3{font-size:1rem;margin:.2rem 0}h4{font-size:.95rem;margin:.7rem 0 .2rem}' +
  '.deux{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}.deux>div{border:1px solid #b9c2d6;border-radius:12px;padding:.7rem}.apres{border-width:2px!important;border-color:#2563eb!important}ul{padding-left:1.1rem;margin:.3rem 0}li{margin:.3rem 0}small{display:block;color:#55617a}' +
  '.p{font-weight:700}.n{border:1px solid #b9c2d6;border-radius:8px;padding:0 .35rem;font-size:.82rem;white-space:nowrap}.choix,.note{color:#55617a}.vide{font-style:italic}summary{cursor:pointer;font-weight:700}' +
  '@media(max-width:640px){.deux{grid-template-columns:1fr}}@media(prefers-color-scheme:dark){body{background:#141a26;color:#e7ecf7}.choix,.note,small{color:#a9b4cc}.deux>div,.n{border-color:#3a4560}}' +
  '</style></head><body><h1>Suggestions de métiers : aujourd’hui et après</h1><p>Rien n’est changé dans l’application. Les listes de gauche viennent du vrai calcul ; celles de droite montrent la règle proposée. Les quatre décisions sont dans « METHODE_SUGGESTIONS_METIERS_2026-12-25.md ».</p>' +
  sections.join('') + '</body></html>\n';
fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'EXEMPLES_SUGGESTIONS_2026-12-25.html'), page, 'utf8');
console.log('Page écrite : docs/EXEMPLES_SUGGESTIONS_2026-12-25.html');
