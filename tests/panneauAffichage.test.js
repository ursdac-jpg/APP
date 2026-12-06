// Panneau « Mon affichage » (04/12/2026, variante A choisie par Denis) : ordre des réglages, tout visible, même flèche « Remonter » que partout.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { affichageRemisAuDepart, affichagePoliceGriseeParConfort, affichageComportementDefilement, affichageResetChangeQuelqueChose } = require('../modules/panneau-affichage/panneauAffichage.js');
const { focusGardeDestination } = require('../modules/focus-garde/index.js');
const { remonterDoitEtreVisible } = require('../modules/remonter/index.js');

const racine = path.join(__dirname, '..');
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8');
const index = lire('index.html');
const panneau = index.slice(index.indexOf('<div id="panneauPreferencesAffichage"'), index.indexOf('id="btnSessionTransfert"'));

test('les neuf réglages sont dans l’ordre voulu par Denis (ajoutés ensuite : espace entre les lignes après la taille, mouvements avant les cartes)', () => {
  const ordre = ['data-pref-theme', 'data-pref-confort', 'data-pref-daltonien', 'data-pref-taille', 'data-pref-interligne', 'data-pref-accent', 'data-pref-police', 'data-pref-animations', 'data-pref-cartes'];
  const positions = ordre.map((a) => panneau.indexOf(a + '="'));
  positions.forEach((p, i) => assert.ok(p > -1, 'réglage absent : ' + ordre[i]));
  for (let i = 1; i < positions.length; i++) { assert.ok(positions[i] > positions[i - 1], 'mauvais ordre : ' + ordre[i]); }
});

test('toutes les valeurs de chaque réglage sont proposées (rien de caché)', () => {
  const attendu = {
    'data-pref-theme': ['clair', 'sombre'], 'data-pref-confort': ['0', '1'], 'data-pref-daltonien': ['0', '1'],
    'data-pref-taille': ['normal', 'grand', 'tres-grand'], 'data-pref-interligne': ['normal', 'aere', 'tres-aere'], 'data-pref-animations': ['normales', 'reduites'], 'data-pref-accent': ['bleu', 'orange', 'vert', 'violet', 'turquoise', 'framboise'],
    'data-pref-police': ['defaut', 'arial', 'times'], 'data-pref-cartes': ['normal', 'compact', 'tres-compact']
  };
  Object.keys(attendu).forEach((attr) => attendu[attr].forEach((v) => assert.ok(panneau.includes(attr + '="' + v + '"'), attr + ' ' + v)));
  assert.ok(!/<details/.test(panneau), 'aucun titre qui se replie : tout est visible');
});

test('chaque réglage a un titre, une explication, un aperçu en tête, Terminé et « Tout remettre comme au départ »', () => {
  assert.strictEqual((panneau.match(/<section class="aff-section/g) || []).length, 9);
  assert.strictEqual((panneau.match(/class="aff-aide"/g) || []).length, 10, 'neuf réglages d’affichage + l’explication du bloc « Le son des films »');
  assert.ok(panneau.includes('Exemple : il change quand vous choisissez un réglage'));
  assert.ok(!panneau.includes('Un bouton'), 'aucun faux bouton dans l’exemple');
  assert.ok(panneau.includes('id="affTermine"') && panneau.includes('id="affRaz"') && panneau.includes('id="affFermer"'));
  assert.ok(panneau.includes('Tout remettre comme au départ'));
  assert.ok(panneau.includes('data-signaler-probleme'), 'Signaler un problème reste dans le panneau');
  assert.ok(panneau.includes('id="zoneVideoAffichage"'), 'la vidéo du geste reste branchée');
});

test('le message « Envie de lire plus confortablement ? » et son bouton restent tels quels', () => {
  const { htmlMessageAffichage } = require('../modules/message-affichage/messageAffichage.js');
  const h = htmlMessageAffichage();
  assert.ok(h.includes('Envie de lire plus confortablement ?') && h.includes('Options d’affichage') && h.includes('Fermer'));
});

test('« Tout remettre comme au départ » rend les réglages d\'origine mais garde « grandsBoutons »', () => {
  const defaut = { theme: 'clair', accent: 'bleu', daltonien: '0', taille: 'normal', police: 'defaut', confortLecture: '0', grandsBoutons: '0', cartesAccueil: 'normal', interligne: 'normal', animations: 'normales' };
  const actuel = { theme: 'sombre', accent: 'vert', daltonien: '1', taille: 'tres-grand', police: 'times', confortLecture: '1', grandsBoutons: '1', cartesAccueil: 'compact', interligne: 'tres-aere', animations: 'reduites' };
  const r = affichageRemisAuDepart(actuel, defaut);
  assert.deepStrictEqual(r, Object.assign({}, defaut, { grandsBoutons: '1' }));
  assert.strictEqual(actuel.theme, 'sombre', 'l\'objet de départ n\'est pas modifié');
  assert.strictEqual(defaut.grandsBoutons, '0', 'les réglages d\'origine ne sont pas modifiés');
  assert.deepStrictEqual(affichageRemisAuDepart(null, defaut), defaut);
});

test('la police est expliquée (pas seulement grisée) quand le confort de lecture est actif', () => {
  assert.strictEqual(affichagePoliceGriseeParConfort({ confortLecture: '1' }), true);
  assert.strictEqual(affichagePoliceGriseeParConfort({ confortLecture: '0' }), false);
  assert.strictEqual(affichagePoliceGriseeParConfort(null), false);
  assert.ok(panneau.includes('id="affPoliceNote"'));
});

test('la flèche de retour en haut du panneau est la flèche commune (même seuil, même bouton, aucun mot « Haut »)', () => {
  const remonter = lire('modules/remonter/index.js');
  assert.ok(remonter.includes('function remonterBrancherConteneur'));
  assert.ok(remonter.includes("className = 'fleche-remonter'") && remonter.includes('bi-arrow-up'));
  assert.ok(!/>\s*Haut\s*</.test(remonter) && !/Haut</.test(panneau));
  // seuil des trois quarts : pas de flèche en haut du panneau, flèche une fois descendu
  assert.strictEqual(remonterDoitEtreVisible(0, 600, null, ''), false);
  assert.strictEqual(remonterDoitEtreVisible(500, 600, null, ''), true);
  assert.ok(lire('modules/panneau-affichage/panneauAffichage.js').includes('remonterBrancherConteneur(corps, panneau'));
});

test('les fichiers sont chargés dans le bon ordre et le style n\'emploie que des variables (mode sombre déjà couvert)', () => {
  assert.ok(index.includes('modules/panneau-affichage/panneauAffichage.css'));
  const iModule = index.indexOf('modules/panneau-affichage/panneauAffichage.js');
  assert.ok(iModule > -1 && iModule < index.indexOf('js/app.js" charset'), 'le module précède js/app.js');
  assert.ok(index.indexOf('modules/remonter/index.js') < index.indexOf('js/app.js" charset'));
  const css = lire('modules/panneau-affichage/panneauAffichage.css');
  // seules couleurs en dur autorisées : le blanc du texte des boutons pleins, les contours sombres translucides et les deux vignettes de fond (illustrations)
  const durs = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter((c) => !['#fff', '#0d6efd', '#f6f8fb', '#b6c3d8', '#10151f', '#4a5876'].includes(c.toLowerCase()));
  assert.deepStrictEqual(durs, [], 'couleur en dur sans variante sombre : ' + durs.join(', '));
  assert.ok(css.includes('#panneauPreferencesAffichage[hidden] { display: none; }'));
});

test('l’exemple n’existe que sur petit écran, et le réglage choisi porte un bandeau plein « Choisi »', () => {
  const css = lire('modules/panneau-affichage/panneauAffichage.css');
  assert.ok(/@media \(min-width: 769px\) \{ \.aff-apercu \{ display: none; \} \}/.test(css), 'caché dès que la page reste visible à côté du panneau');
  assert.ok(/\.aff-tuile\.actif::after \{ content: "✓ Choisi"; position: absolute;[^}]*background: var\(--accent-solide\)/.test(css));
});

test('le réglage des cartes agit vraiment sur téléphone (la description se cache, le « i » reste atteignable au doigt)', () => {
  const css = lire('css/style.css');
  const bloc = css.slice(css.indexOf('@media (max-width: 639.98px) {   /* téléphone : les cartes défilent'));
  assert.ok(/carte-description \{ display: none; \}/.test(bloc.slice(0, 900)));
  assert.ok(/carte-info-i \{[^}]*width: 2\.75rem/.test(bloc.slice(0, 900)));
});

test('espace entre les lignes et mouvements : réglages d’origine, mémoire et règles de style', () => {
  const app = lire('js/app.js');
  assert.ok(app.includes("interligne: 'normal', animations: 'normales'"), 'valeurs d’origine');
  assert.ok(app.includes("lu.interligne === 'aere' || lu.interligne === 'tres-aere'") && app.includes("lu.animations === 'reduites'"), 'validation stricte à la lecture');
  assert.ok(app.includes("setAttribute('data-interligne'") && app.includes("setAttribute('data-animations', 'reduites')"));
  assert.ok(app.includes('[data-pref-interligne], [data-pref-animations]'), 'état annoncé aux lecteurs d’écran');
  const css = lire('css/style.css');
  assert.ok(css.includes('line-height: var(--interligne-texte, 1.55);'), 'le corps de page lit la variable, valeur d’origine 1,55');
  assert.ok(css.includes('[data-interligne="aere"] { --interligne-texte: 1.85; }') && css.includes('[data-interligne="tres-aere"] { --interligne-texte: 2.1; }'));
  assert.ok(css.includes('.apercu-docx-rendu, .apercu-docx-rendu-wrapper, .mep-onglets-apercu { line-height: 1.55; }'), 'l’aperçu du CV garde son interligne');
  const i = css.indexOf('[data-animations="reduites"] *, ');
  assert.ok(i > -1 && /animation-duration: 0\.001ms !important;[^}]*transition-duration: 0\.001ms !important;[^}]*scroll-behavior: auto !important;/.test(css.slice(i, i + 500)));
});

test('le défilement doux devient instantané seulement quand les mouvements sont réduits', () => {
  assert.strictEqual(affichageComportementDefilement('smooth', true), 'auto');
  assert.strictEqual(affichageComportementDefilement('smooth', false), 'smooth');
  assert.strictEqual(affichageComportementDefilement('auto', true), 'auto');
  assert.strictEqual(affichageComportementDefilement(undefined, true), undefined);
});

test('un seul nom partout : « Mes réglages » (la roue, l’infobulle et le panneau), avec « Mon affichage » comme partie (consigne 718)', () => {
  assert.ok(index.includes('id="btnPreferencesAffichage" aria-label="Mes réglages" title="Mes réglages"'));
  assert.ok(!/id="btnPreferencesAffichage"[^>]*Préférences d/.test(index));
  assert.ok(lire('js/app.js').includes("panneau.setAttribute('aria-label', 'Mes réglages');"));
  assert.ok(panneau.includes('<h6') && panneau.includes('Mes réglages'));
  assert.ok(panneau.includes('Mon affichage'), 'la partie « Mon affichage » garde son nom');
  assert.ok(panneau.indexOf('id="sonBloc"') !== -1 && panneau.indexOf('id="sonBloc"') < panneau.indexOf('aff-titre-partie'), '« Le son des films » est tout en haut, avant « Mon affichage »');
});

test('« Tout remettre » propose « Annuler » seulement quand quelque chose a vraiment changé', () => {
  const depart = { theme: 'clair', taille: 'normal', grandsBoutons: '0' };
  assert.strictEqual(affichageResetChangeQuelqueChose({ theme: 'sombre', taille: 'normal', grandsBoutons: '0' }, depart), true);
  assert.strictEqual(affichageResetChangeQuelqueChose({ theme: 'clair', taille: 'normal', grandsBoutons: '0' }, depart), false);
  assert.strictEqual(affichageResetChangeQuelqueChose(null, depart), false);
  assert.ok(panneau.includes('id="affRazMessage"') && panneau.includes('role="status"') && panneau.includes('id="affRazAnnuler"'));
  assert.ok(panneau.indexOf('id="affRazMessage"') > panneau.indexOf('class="aff-pied"'), 'le message est dans le pied du panneau');
  const js = lire('modules/panneau-affichage/panneauAffichage.js');
  assert.ok(!/setTimeout/.test(js), 'aucun minuteur : le message ne disparaît pas tout seul');
  const css = lire('modules/panneau-affichage/panneauAffichage.css');
  assert.ok(css.includes('.aff-raz-message[hidden] { display: none; }'));
  assert.ok(/\.aff-raz-message \{[^}]*max-width: calc\(100% - 4rem\)/.test(css), 'le message laisse la place de la flèche « Remonter » : elle ne recouvre jamais « Annuler »');
});

test('le focus reste dans la feuille plein écran (brique commune focus-garde), Tab circule librement sur grand écran', () => {
  assert.strictEqual(focusGardeDestination(5, 4, false), 0, 'Tab sur la dernière commande revient à la première');
  assert.strictEqual(focusGardeDestination(5, 0, true), 4, 'Maj+Tab sur la première va à la dernière');
  assert.strictEqual(focusGardeDestination(5, 2, false), -1, 'au milieu, le navigateur avance seul');
  assert.strictEqual(focusGardeDestination(5, 2, true), -1);
  assert.strictEqual(focusGardeDestination(5, -1, false), 0, 'focus resté sur la page cachée : on le ramène dans la fenêtre');
  assert.strictEqual(focusGardeDestination(5, -1, true), 4);
  assert.strictEqual(focusGardeDestination(0, -1, false), -1, 'aucune commande : on ne force rien');
  assert.ok(index.indexOf('modules/focus-garde/index.js') > -1 && index.indexOf('modules/focus-garde/index.js') < index.indexOf('modules/panneau-affichage/panneauAffichage.js'));
  const js = lire('modules/panneau-affichage/panneauAffichage.js');
  assert.ok(js.includes('focusGarderDans(panneau') && js.includes('max-width: 768px') && js.includes("'aria-modal'"));
});
