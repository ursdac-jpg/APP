// Table « page vers film » de l'ampoule d'aide (modules/video-presentation/filmsParPage.js, lot 2a du 04/12/2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');
const { VIDEOS_PRESENTATION, VIDEOS_GESTES } = require('../modules/video-presentation/videoPresentation.js');
const T = require('../modules/video-presentation/filmsParPage.js');
const app = fs.readFileSync(path.join(racine, 'js', 'app.js'), 'utf8');

// Les routes déclarées dans `var routes = { ... };` de js/app.js.
const bloc = app.slice(app.indexOf('var routes = {'), app.indexOf('function routeExiste'));
const routes = [...bloc.matchAll(/'([\w-]+)':\s*(?:typeof |page)/g)].map((m) => m[1]);

// Pages qui n'ont volontairement aucun film : des pages de résultat ou de passage, jamais un module présenté.
// « les-aides » (14/12/2026) : le film de cette page reste à faire ; retirer cette exception quand il existe.
const SANS_FILM = ['candidater', 'fiche-metier', 'chercher-metier', 'changer-secteur', 'metiers-du-secteur', 'mon-plan', 'les-aides'];

test('la liste des routes est bien lue (garde-fou du test lui-même)', () => {
  assert.ok(routes.length > 60, 'trop peu de routes lues : ' + routes.length);
  assert.ok(routes.includes('cv') && routes.includes('mon-territoire'));
});

test('chaque ligne de la table vise une page qui existe et un film qui existe', () => {
  Object.keys(T.FILMS_PAR_PAGE).forEach((route) => {
    assert.ok(routes.includes(route), 'page inconnue dans la table : ' + route);
    const f = T.filmDeLaPage(route);
    assert.ok(f, 'film inconnu pour la page ' + route + ' : ' + T.FILMS_PAR_PAGE[route]);
  });
});

test('chaque film présenté existe dans le dossier des vidéos, avec sa vignette', () => {
  Object.keys(T.FILMS_PAR_PAGE).forEach((route) => {
    const f = T.filmDeLaPage(route);
    if (f.genre === 'presentation') {
      assert.ok(fs.existsSync(path.join(racine, 'videos', 'modules', f.cle + '.mp4')), 'vidéo absente : ' + f.cle);
      assert.ok(fs.existsSync(path.join(racine, 'videos', 'modules', 'vignettes', f.cle + '.jpg')), 'vignette absente : ' + f.cle);
    } else {
      assert.ok(fs.existsSync(path.join(racine, VIDEOS_GESTES[f.cle].fichier)), 'vidéo absente : ' + f.cle);
    }
  });
});

test('toute page de l\'application a un film, sauf les pages de passage listées ici (un oubli se voit tout de suite)', () => {
  const sans = routes.filter((r) => !T.filmDeLaPage(r) && !SANS_FILM.includes(r));
  assert.deepEqual(sans, [], 'pages sans film ni exception : ' + sans.join(', '));
});

test('le bloc vidéo : un bouton fermé pour un film de présentation, une ligne à filet pour un petit passage, rien sans film', () => {
  global.window = undefined;
  assert.equal(T.filmDeLaPage('page-inconnue'), null);
  assert.equal(T.filmDeLaPage('__proto__'), null);
  assert.equal(T.filmDeLaPage(undefined), null);
  assert.equal(T.filmDeLaPage('cv').genre, 'presentation');
  assert.equal(T.filmDeLaPage('nouveautes').genre, 'geste');
  assert.equal(T.htmlFilmDeLaPage('mon-plan'), '');
});

test('branchement : le script est chargé dans index.html après les films', () => {
  const idx = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
  const a = idx.indexOf('modules/video-presentation/videoPresentation.js');
  const b = idx.indexOf('modules/video-presentation/filmsParPage.js');
  assert.ok(a > 0 && b > a);
  assert.ok(Object.keys(VIDEOS_PRESENTATION).length >= 46);
});
