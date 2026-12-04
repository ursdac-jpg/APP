/* Contrôle de péremption des films (décision de Denis, 03/12/2026) : quels films montrent un écran qui a changé depuis leur tournage ?
   Usage : node scripts/controlerFilms.js [--strict] [--tout]
   Pour chaque film (modules, chemins, gestes), la date du film est celle du dernier commit de son fichier .mp4 ; le script cherche, dans les chemins de code que le film montre
   (docs/video_presentation/films_sources.json), les commits plus récents. Sans changement : « à jour ». Avec changements : « à revoir », avec leur nombre et le plus récent.
   Les films dont l'écran vit dans js/app.js (liste vide dans le fichier de sources) ne sont pas contrôlés : le script le dit.
   Limites : un changement dans un fichier commun (css/style.css, js/app.js) n'est pas vu ; « à revoir » ne veut pas dire « faux » (le commit peut être un correctif invisible) : on ouvre le film et on regarde.
   --strict : code de sortie 1 s'il reste un film à revoir. --tout : liste aussi les films à jour. Lecture seule : rien n'est modifié. */
const cp = require('node:child_process');
const path = require('node:path');
const RACINE = path.join(__dirname, '..');
const { VIDEOS_PRESENTATION, VIDEOS_GESTES } = require(path.join(RACINE, 'modules/video-presentation/videoPresentation.js'));
const TABLE = require(path.join(RACINE, 'docs/video_presentation/films_sources.json'));
const SOURCES = TABLE.films, REVUE = TABLE.revue || {};

function git(args) { return cp.execFileSync('git', args, { cwd: RACINE, encoding: 'utf8', maxBuffer: 1e7 }).trim(); }
function fichierDuFilm(id) { return VIDEOS_PRESENTATION[id] ? 'videos/modules/' + id + '.mp4' : VIDEOS_GESTES[id].fichier; }
// Fin de la journée indiquée (heure locale), en secondes : les changements jusque-là ont été regardés à la main.
function finDeJournee(aaaammjj) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(aaaammjj || ''); return m ? Math.floor(new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59).getTime() / 1000) : 0; }
function dateFr(ts) { const d = new Date(Number(ts) * 1000); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }

function controler(id) {
  const fichier = fichierDuFilm(id);
  const ts = git(['log', '-1', '--format=%ct', '--', fichier]);
  const chemins = SOURCES[id];
  if (!ts) { return { id: id, etat: 'sans date', fichier: fichier }; }
  if (!chemins || !chemins.length) { return { id: id, etat: 'non suivi', fichier: fichier, date: ts }; }
  const limite = Math.max(Number(ts), finDeJournee(REVUE[id] || REVUE['*']));
  const sortie = git(['log', '--after=' + (limite + 1), '--format=%ct|%h|%s', '--'].concat(chemins));
  const lignes = sortie ? sortie.split('\n') : [];
  if (!lignes.length) { return { id: id, etat: 'à jour', fichier: fichier, date: ts }; }
  const [t, h, ...sujet] = lignes[0].split('|');
  return { id: id, etat: 'à revoir', fichier: fichier, date: ts, nombre: lignes.length, dernier: { date: t, hash: h, sujet: sujet.join('|') } };
}

function main() {
  const strict = process.argv.includes('--strict'), tout = process.argv.includes('--tout');
  const ids = Object.keys(VIDEOS_PRESENTATION).concat(Object.keys(VIDEOS_GESTES));
  const res = ids.map(controler);
  const revoir = res.filter((r) => r.etat === 'à revoir').sort((a, b) => b.nombre - a.nombre);
  const nonSuivis = res.filter((r) => r.etat === 'non suivi'), aJour = res.filter((r) => r.etat === 'à jour');
  console.log('Films contrôlés : ' + res.length + ' (' + aJour.length + ' à jour, ' + revoir.length + ' à revoir, ' + nonSuivis.length + ' non suivis).');
  if (revoir.length) {
    console.log('\nÀ revoir (l\'écran filmé a changé depuis le tournage) :');
    revoir.forEach((r) => console.log('  ' + r.id.padEnd(30) + 'film du ' + dateFr(r.date) + ' : ' + r.nombre + ' changement' + (r.nombre > 1 ? 's' : '') + ', dernier le ' + dateFr(r.dernier.date) + ' (' + r.dernier.hash + ' ' + r.dernier.sujet.slice(0, 70) + ')'));
  }
  if (tout) { console.log('\nÀ jour :'); aJour.forEach((r) => console.log('  ' + r.id.padEnd(30) + 'film du ' + dateFr(r.date))); }
  if (nonSuivis.length) { console.log('\nNon suivis (écran dans js/app.js) : ' + nonSuivis.map((r) => r.id).join(', ')); }
  if (strict && revoir.length) { process.exit(1); }
}
if (require.main === module) { main(); }
module.exports = { controler: controler, fichierDuFilm: fichierDuFilm, finDeJournee: finDeJournee };
