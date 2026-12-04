'use strict';
// Bord en créneaux de la colonne : quatre sens (planche docs/MAQUETTE_BORD_CRENEAUX_2026-12-03.html, choix de Denis le 03/12/2026) et plus de sens « bord extérieur » pour la vallonnée (consigne 710).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const gabarit = lire('modules/cv-pdf-html/cvPdfTemplateMaquette.js');
const app = lire('js/app.js');
const reglages = lire('modules/cv-pdf-html/cvPdfPanneauReglages.js');

test('créneaux : cinq sens en images, chacun avec son nom, dans l\'ordre des numéros de sens', () => {
  const debut = app.indexOf("    creneaux: { vb: '0 0 26 100'");
  const bloc = app.slice(debut, app.indexOf('\n', debut));   // la ligne du seul bloc « colonne.creneaux »
  assert.strictEqual((bloc.match(/\['[^']+', 'M[^']+'(?:, 'M[^']+')?\]/g) || []).length, 5);
  const ordre = ['Créneaux sur le bord intérieur', 'Créneaux tout près de la page', 'Petits créneaux réguliers', 'Bord de timbre-poste', 'teinte claire'].map((n) => bloc.indexOf(n));
  assert.ok(ordre.every((p, i) => p !== -1 && (i === 0 || p > ordre[i - 1])), 'ordre des images : ' + ordre.join(','));
});

test('le réglage du sens de la colonne accepte les valeurs 0 à 4 (sinon un sens retomberait sur le premier)', () => {
  const sel = reglages.slice(reglages.indexOf('id="regColonneSens"'), reglages.indexOf('</select>', reglages.indexOf('id="regColonneSens"')));
  [0, 1, 2, 3, 4].forEach((i) => assert.ok(sel.indexOf('value="' + i + '"') !== -1, 'option ' + i));
  assert.ok(sel.indexOf('value="5"') === -1);
  assert.ok(gabarit.indexOf('Math.min(4, parseInt(opts.colonneSens') !== -1, 'le dessin accepte jusqu\'au sens 3');
});

test('le gabarit dessine les bords : grandes entailles, petits créneaux, timbre-poste', () => {
  assert.ok(gabarit.indexOf("(colSens === 2) ? 'creneauxPetits' : ((colSens === 3) ? 'creneauxTimbre' : 'creneauxExt')") !== -1);
  assert.ok(gabarit.indexOf("cf === 'creneauxPetits'") !== -1 && gabarit.indexOf("cf === 'creneauxTimbre'") !== -1 && gabarit.indexOf("cf === 'creneauxExt'") !== -1);
});

test('la colonne vallonnée n\'a plus de sens (la couleur va jusqu\'au bord de la page)', () => {
  assert.ok(app.indexOf("vallonne: { vb") === -1);
  assert.ok(gabarit.indexOf("'vallonneExt'") === -1 && gabarit.indexOf("'vallonneDeux'") === -1);
});

test('le sens 4 reprend le dessin du sens 1 et pose les bandes claires par ::after (jamais un fond en image sur ::before : le contrôle de lisibilité ne le comprend pas)', () => {
  assert.ok(gabarit.indexOf("colSens === 4 && !!colFormeSens") !== -1);
  assert.ok(gabarit.indexOf("'creneauxTeinte'") === -1);
  assert.ok(gabarit.indexOf('.cv.col-vague-g::after, .cv.col-vague-d::after { content: ""') !== -1);
  assert.ok(gabarit.indexOf("color-mix(in srgb, ' + c + ' 40%, white)") !== -1);
});

test('la copie « texte hors forme » reprend aussi le titre du métier, des deux côtés (colonnes inversées : un titre à cheval sur la colonne)', () => {
  assert.ok(gabarit.indexOf('.cv .tete-hors-colonne .metier, .cv .tete-hors-colonne .metier * { visibility: visible; }') !== -1);
  assert.ok(gabarit.indexOf('.cv .tete-hors-colonne .blc[data-bl-h="metier"] * { visibility: visible; }') !== -1);
});
