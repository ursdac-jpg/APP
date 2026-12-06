// Aide sur cette page (ampoule) : gardes de l'audit du 04/12/2026 (lot 1). Texte lu dans js/app.js, sans navigateur.
// Ce que ces tests empêchent : une visite qui cible un bouton qui n'existe plus, une visite de l'accueil recopiée à la main (donc périmée), un texte qui compte mal les entrées de Nouveautés,
// une impasse sur le premier écran de « Qui fait quoi », une bulle sans clavier. Le contrôle complet, dans un vrai navigateur, reste scripts/parcours/controle_cibles_aide.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(racine, p), 'utf8');
const app = lire('js/app.js');

function fichiersSource() {
  const sortie = [];
  const ignores = ['node_modules', '.git', 'A_envoyer_sur_GitHub', 'docs', 'videos', 'vendor', 'outils', 'tests', 'scripts'];
  (function marcher(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      if (ignores.includes(f.name)) { continue; }
      const p = path.join(d, f.name);
      if (f.isDirectory()) { marcher(p); } else if (/\.(js|html)$/.test(f.name) && !/docx\.umd|bootstrap/.test(f.name)) { sortie.push(p); }
    }
  })(racine);
  return sortie;
}

// Les étapes de la visite : tout ce qui est écrit « selecteur: '...' » dans les tables AIDE_PAGES et AIDE_FENETRES.
const debut = app.indexOf('var AIDE_PAGES = {');
const fin = app.indexOf('function aideTexte');
const zone = app.slice(debut, fin);
const selecteurs = [...zone.matchAll(/selecteur:\s*'([^']+)'/g)].map((m) => m[1]);

// Identifiants construits par morceaux dans le code (jamais écrits en entier) : contrôlés par leur début.
const DYNAMIQUES = ['#blocERIP-', '#btnMcDeposer_'];

test('la table d\'aide est bien lue (garde-fou du test lui-même)', () => {
  assert.ok(debut > 0 && fin > debut, 'AIDE_PAGES introuvable');
  assert.ok(selecteurs.length > 250, 'trop peu d\'étapes lues : ' + selecteurs.length);
});

test('chaque étape de la visite cible quelque chose qui existe encore dans le code', () => {
  const texte = fichiersSource().map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const orphelines = [];
  selecteurs.forEach((liste) => {
    if (DYNAMIQUES.some((d) => liste.indexOf(d) === 0)) { return; }
    const trouve = liste.split(',').map((x) => x.trim()).some((morceau) => {
      let m;
      if ((m = morceau.match(/^#([\w-]+)$/))) { return new RegExp('["\'= ]' + m[1] + '["\' >]').test(texte); }
      if ((m = morceau.match(/^\[(data-[\w-]+)/))) { return texte.includes(m[1]); }
      if ((m = morceau.match(/^\.([\w-]+)/))) { return texte.includes(m[1]); }
      return true;   // sélecteur composé : laissé au contrôle dans le navigateur
    });
    if (!trouve) { orphelines.push(liste); }
  });
  assert.deepEqual(orphelines, [], 'étapes d\'aide sans cible dans le code : ' + orphelines.join(' | '));
});

test('la visite de l\'accueil lit le texte des six cartes dans data/metiers.js (jamais recopié)', () => {
  ['mesdocuments', 'preparer', 'boiteaoutils', 'analyse', 'informe', 'orientation'].forEach((id) => {
    const re = new RegExp("data-carte-accueil=\"" + id + "\"\\]'[^\\n]*\\n\\s*texte: function \\(\\) \\{ return _aideTexteCarteAccueil\\('" + id + "'\\); \\}");
    assert.match(app, re, 'la carte « ' + id + ' » n\'utilise pas _aideTexteCarteAccueil');
  });
  assert.match(app, /function _aideTexteCarteAccueil\(id\)[\s\S]{0,400}itemsInfoCarteAccueil\(id\)/);
});

test('la visite de l\'accueil explique aussi Nouveautés, l\'ampoule et Introduction', () => {
  ['#btnNouveautes', '#btnAide', '#btnIntroduction'].forEach((s) => assert.ok(zone.includes("selecteur: '" + s + "'"), s));
});

test('Nouveautés : le nombre d\'entrées est lu dans NV_ENTREES, jamais écrit à la main', () => {
  const nv = lire('modules/nouveautes/logique.js');
  const nb = (nv.match(/var NV_ENTREES = \[([^\]]*)\]/) || [, ''])[1].split(',').length;
  assert.ok(nb >= 4);
  assert.ok(!/Trois entrées en haut de la page/.test(app));
  assert.match(app, /var n = \(typeof NV_ENTREES !== 'undefined'\) \? NV_ENTREES\.length : \d/);
  assert.match(app, /selecteur: '\.nv-entrees'/);
});

test('Qui fait quoi : le premier écran (choisir son département) a son étape, plus d\'impasse', () => {
  assert.match(app, /selecteur: '\[data-mt-choisir-departement\]'/);
  assert.match(lire('modules/mon-territoire/index.js'), /data-mt-choisir-departement/);
  assert.match(app, /selecteur: '\[data-mt-autre-departement\]'/);
});

test('une page sans visite n\'affiche plus « Aucune visite guidée disponible »', () => {
  assert.ok(!/Aucune visite guidée disponible/.test(app));
});

test('la bulle de la visite est une petite fenêtre annoncée et se pilote au clavier', () => {
  assert.match(app, /tooltip\.setAttribute\('role', 'dialog'\)/);
  assert.match(app, /tooltip\.setAttribute\('aria-live', 'polite'\)/);
  assert.match(app, /e\.key === 'ArrowRight'/);
  assert.match(app, /e\.key === 'ArrowLeft'/);
  assert.match(app, /e\.key === 'Tab'/);
  assert.match(app, /btnSuivant\.focus\(/);
  assert.match(app, /_visiteGuideeFocusAvant/);
});

test('le grand aperçu du CV a son aide : détection, étapes, bouton, couche au-dessus', () => {
  assert.match(app, /document\.getElementById\('mqPleinRacine'\)\) \{ return 'cv-grand-apercu'/);
  assert.match(app, /'cv-grand-apercu': \[/);
  assert.match(lire('modules/cv-pdf-html/cvPdfPleinEcranMaquette.js'), /id="mqAide"/);
  assert.match(lire('css/style.css'), /\.visite-guidee-tooltip\.visite-guidee-haut \{ z-index: 3402/);
});
