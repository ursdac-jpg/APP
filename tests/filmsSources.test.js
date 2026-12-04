const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { VIDEOS_PRESENTATION, VIDEOS_GESTES } = require('../modules/video-presentation/videoPresentation.js');
const { fichierDuFilm, finDeJournee } = require('../scripts/controlerFilms.js');

const RACINE = path.join(__dirname, '..');
const TABLE = require('../docs/video_presentation/films_sources.json');

test('contrôle des films : chaque film de l’application a sa ligne dans films_sources.json, et chaque ligne un film', () => {
  const ids = Object.keys(VIDEOS_PRESENTATION).concat(Object.keys(VIDEOS_GESTES));
  ids.forEach((id) => assert.ok(Array.isArray(TABLE.films[id]), 'film sans ligne de sources : ' + id));
  Object.keys(TABLE.films).forEach((id) => assert.ok(ids.indexOf(id) !== -1, 'ligne de sources sans film : ' + id));
});

test('contrôle des films : les chemins de code surveillés existent, les fichiers de film aussi', () => {
  Object.keys(TABLE.films).forEach((id) => {
    TABLE.films[id].forEach((p) => assert.ok(fs.existsSync(path.join(RACINE, p)), 'chemin surveillé introuvable pour ' + id + ' : ' + p));
    assert.ok(fs.existsSync(path.join(RACINE, fichierDuFilm(id))), 'fichier de film introuvable : ' + id);
  });
});

test('contrôle des films : les dates de revue sont au format AAAA-MM-JJ et finDeJournee les lit', () => {
  Object.keys(TABLE.revue).filter((k) => k !== '_explication').forEach((k) => {
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(TABLE.revue[k]), 'date de revue invalide : ' + k);
    assert.ok(finDeJournee(TABLE.revue[k]) > 0);
  });
  assert.strictEqual(finDeJournee('pas une date'), 0);
  assert.ok(finDeJournee('2026-12-03') > finDeJournee('2026-12-02'));
});
