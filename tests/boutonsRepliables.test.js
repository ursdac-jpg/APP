'use strict';
// Boutons repliables (consignes 332 à 332 sexies) : logique pure + garde-fous de la structure (flèches, feuille de style, règle « par-dessus, jamais de décalage »).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../modules/boutons-repliables/logique.js');
const NV = require('../modules/nouveautes/logique.js');

const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');
const html = lire('index.html');
const css = lire('css', 'style.css');

const E = (gauche, intro, droite) => ({ gauche, intro, droite });

test('au départ tout est visible', () => {
  assert.deepStrictEqual(L.brEtatInitial(), E('attente', 'attente', 'attente'));
  assert.deepStrictEqual(L.brLireEtat(null), L.brEtatInitial());
  assert.deepStrictEqual(L.brLireEtat('pas du json'), L.brEtatInitial());
  assert.deepStrictEqual(L.brLireEtat('{"gauche":"oui"}'), L.brEtatInitial());
  L.BR_NOMS.forEach((n) => assert.strictEqual(L.brEstRange(L.brEtatInitial(), n), false));
});

test('clic sur une flèche : le choix de la personne change ce groupe seulement, et se relit à l\'identique', () => {
  const e1 = L.brBasculer(L.brEtatInitial(), 'droite');
  assert.deepStrictEqual(e1, E('attente', 'attente', 'range-main'));
  assert.deepStrictEqual(L.brLireEtat(L.brEcrireEtat(e1)), e1);
  assert.deepStrictEqual(L.brBasculer(e1, 'droite'), E('attente', 'attente', 'sorti-main'));
  assert.deepStrictEqual(L.brBasculer(e1, 'inconnu'), e1);
  assert.deepStrictEqual(L.brEtatInitial(), E('attente', 'attente', 'attente'), 'l\'état de départ n\'est jamais modifié');
  assert.deepStrictEqual(L.brLireEtat('{"gauche":true,"intro":false}'), E('range-main', 'attente', 'attente'), 'ancienne forme reprise');
});

test('rangement automatique : droite à 10 s, Introduction à 15 s, gauche à 20 s, et jamais contre le choix de la personne', () => {
  const sur = (nom, ms, autre) => L.brDoitRanger(L.brEtatInitial(), nom, Object.assign({ ms, accueil: true }, autre));
  assert.ok(!sur('droite', 9999) && sur('droite', 10000));
  assert.ok(!sur('intro', 14999) && sur('intro', 15000));
  assert.ok(!sur('gauche', 19999) && sur('gauche', 20000));
  assert.ok(!sur('gauche', 60000, { occupe: true }), 'souris dessus ou panneau ouvert : on attend');
  assert.ok(!sur('gauche', 60000, { visite: true }), 'pendant la visite guidée : on attend');
  assert.ok(!sur('gauche', 60000, { messageAffiche: true }) && sur('droite', 60000, { messageAffiche: true }));
  assert.ok(!sur('intro', 60000, { premiereVisite: true }) && sur('droite', 60000, { premiereVisite: true }));
  L.BR_NOMS.forEach((n) => assert.ok(L.brDoitRanger(L.brEtatInitial(), n, { ms: 0, accueil: false, premiereVisite: true, messageAffiche: true }), 'quitter l\'accueil range tout : ' + n));
  assert.ok(!L.brDoitRanger(E('sorti-main', 'attente', 'attente'), 'gauche', { ms: 60000, accueil: false }), 'ressorti à la main : il reste');
  assert.deepStrictEqual(L.brRangerSeul(E('attente', 'sorti-main', 'range-main'), 'gauche'), E('range', 'sorti-main', 'range-main'));
  assert.deepStrictEqual(L.brRangerSeul(E('attente', 'sorti-main', 'range-main'), 'intro'), E('attente', 'sorti-main', 'range-main'));
});

test('un bouton rangé sort seul seulement s\'il a quelque chose à dire', () => {
  const range = E('range', 'range', 'range');
  assert.ok(!L.brDoitSortir(range, 'btnSessionTransfert', {}));
  assert.ok(L.brDoitSortir(range, 'btnSessionTransfert', { signal: true }));
  assert.ok(L.brDoitSortir(range, 'btnCarnet', { panneauOuvert: true }));
  assert.ok(L.brDoitSortir(range, 'btnAide', { aide: true }) && !L.brDoitSortir(range, 'btnCarnet', { aide: true }));
  assert.ok(!L.brDoitSortir(range, 'btnIntroduction', { signal: true }), 'Introduction ne sort jamais seul');
  assert.ok(!L.brDoitSortir(L.brEtatInitial(), 'btnSessionTransfert', { signal: true }), 'groupe visible : rien à sortir');
  assert.ok(L.brDoitSortir(range, 'btnNouveautes', { nouveautes: 3 }), 'sur toutes les pages tant qu\'il y a du nouveau à voir (consigne 1023)');
  assert.ok(!L.brDoitSortir(range, 'btnNouveautes', { nouveautes: 0 }));
  assert.ok(L.brDoitSortir(range, 'btnNouveautes', { nouveautes: 0, adieu: true }), 'tout vu : il reste le temps de se remplir');
  const main = E('range-main', 'range', 'range');
  assert.ok(L.brDoitSortir(main, 'btnNouveautes', { nouveautes: 3 }), 'rangé à la main avant un rafraîchissement ou sans nouveauté : il ressort dès qu\'il y a du nouveau (consigne 1097)');
  assert.ok(L.brDoitSortir(main, 'btnNouveautes', { nouveautes: 0, adieu: true }), 'tout vu : il se remplit avant de partir');
  assert.ok(!L.brDoitSortir(main, 'btnNouveautes', { nouveautes: 3, nvCachees: true }), 'la personne vient de le ranger avec du nouveau : il reste derrière la flèche');
  assert.ok(!L.brDoitSortir(main, 'btnSessionTransfert', { nouveautes: 3 }), 'les autres boutons restent rangés');
  assert.strictEqual(L.BR_DUREE_ADIEU, 5000);
});

test('l\'ampoule sortie pulse tant que la personne ne bouge pas (consigne 1093)', () => {
  const oui = (c) => L.brAmpoulePulse(Object.assign({ dehors: true, touchee: false, immobile: L.BR_CALME_AMPOULE }, c));
  assert.ok(oui({}));
  assert.ok(!oui({ immobile: L.BR_CALME_AMPOULE - 1 }), 'elle vient de bouger');
  assert.ok(!oui({ dehors: false }), 'rangée : rien à faire pulser');
  assert.ok(!oui({ touchee: true }), 'elle a cliqué dessus');
});

test('un clic ou une frappe font rentrer l\'ampoule, un mouvement la calme seulement', () => {
  ['mousemove', 'scroll', 'wheel', 'touchstart', 'touchmove', 'pointerdown'].forEach((t) => assert.strictEqual(L.brGesteAmpoule(t), 'calmer', t));
  ['click', 'input'].forEach((t) => assert.strictEqual(L.brGesteAmpoule(t), 'partir', t));
  assert.strictEqual(L.brGesteAmpoule('keydown', 'a'), 'partir');
  assert.strictEqual(L.brGesteAmpoule('keydown', 'Enter'), 'partir');
  assert.strictEqual(L.brGesteAmpoule('keydown', 'PageDown'), 'calmer');
});

test('l\'ampoule sort après 1 min 30 sans action, hors accueil, une fois par page', () => {
  const range = E('range', 'range', 'range');
  const oui = (c, etat) => L.brAmpouleDoitSortir(etat || range, Object.assign({ inactif: 90000, accueil: false }, c));
  assert.strictEqual(L.BR_DELAI_AMPOULE, 90000);
  assert.ok(oui({}));
  assert.ok(!oui({ inactif: 89999 }));
  assert.ok(!oui({ accueil: true }), 'jamais sur l\'accueil');
  assert.ok(!oui({ dejaSortie: true }), 'une seule fois par page');
  assert.ok(!oui({ absent: true }), 'ni pendant un film ni hors de l\'écran');
  assert.ok(!oui({}, L.brEtatInitial()), 'boutons visibles : rien à sortir');
});

test('les boutons sortis seuls se placent contre la flèche, le haut-parleur d\'abord', () => {
  assert.deepStrictEqual(L.brPlaces(['btnSessionTransfert']), { btnSessionTransfert: 0 });
  assert.deepStrictEqual(L.brPlaces(['btnSessionTransfert', 'btnNouveautes']), { btnNouveautes: 0, btnSessionTransfert: 1 });
  assert.deepStrictEqual(L.brPlaces(['btnCarnet']), {});
  assert.deepStrictEqual(L.brPlaces([]), {});
});

test('chaque bouton fixe appartient à un seul groupe, comme décidé', () => {
  assert.strictEqual(L.brGroupeDe('btnNouveautes'), 'gauche');
  assert.strictEqual(L.brGroupeDe('btnSessionTransfert'), 'gauche');
  assert.strictEqual(L.brGroupeDe('btnIntroduction'), 'intro');
  assert.strictEqual(L.brGroupeDe('btnCarnet'), 'droite');
  assert.strictEqual(L.brGroupeDe('btnJournalParcours'), 'droite');
  assert.strictEqual(L.brGroupeDe('btnComparerPanier'), 'droite');
  assert.strictEqual(L.brGroupeDe('btnAutre'), null);
});

test('textes des flèches en français simple', () => {
  assert.strictEqual(L.brLibelleFleche('gauche', false), 'Cacher les boutons du haut');
  assert.strictEqual(L.brLibelleFleche('gauche', true), 'Montrer les boutons du haut');
  assert.strictEqual(L.brLibelleFleche('gauche', true, true), 'Montrer les boutons du haut (le son des films est coupé)');
  assert.strictEqual(L.brLibelleFleche('droite', true, true), 'Montrer les boutons de droite');
  assert.strictEqual(L.brLibelleFleche('intro', false), 'Cacher Introduction');
});

test('remplissage : les 5 dernières secondes seulement, et jamais pour un bouton qui ne part pas (consigne 1021)', () => {
  const e = L.brEtatInitial(), c = { accueil: true };
  assert.strictEqual(L.BR_DUREE_REMPLISSAGE, 5000);
  assert.strictEqual(L.brPartRemplie(e, 'droite', { ...c, ms: 5000 }), 0, 'pas avant les 5 dernières secondes');
  assert.strictEqual(L.brPartRemplie(e, 'droite', { ...c, ms: 7500 }), 0.5);
  assert.strictEqual(L.brPartRemplie(e, 'gauche', { ...c, ms: 17500 }), 0.5);
  assert.strictEqual(L.brPartRemplie(e, 'intro', { ...c, ms: 99000 }), 1, 'jamais plus que plein');
  assert.strictEqual(L.brPartRemplie(e, 'intro', { ...c, ms: 14000, premiereVisite: true }), 0, 'première visite : Introduction reste');
  ['visite', 'mouvementReduit'].forEach((k) => assert.strictEqual(L.brPartRemplie(e, 'droite', { ...c, ms: 9000, [k]: true }), 0, k));
  assert.strictEqual(L.brPartRemplie(e, 'droite', { ms: 9000, accueil: false }), 0, 'seulement sur l\'accueil');
  assert.strictEqual(L.brPartRemplie(L.brRangerSeul(e, 'droite'), 'droite', { ...c, ms: 9000 }), 0, 'déjà rangé');
});

test('seules les classes de clignotement font sortir un bouton', () => {
  ['aide-pulse-attention', 'aide-pulse-disquette-verte', 'carnet-pulse-confirmation', 'reperes-pulse-confirmation', 'cp-pulse-confirmation'].forEach((c) => assert.ok(L.brEstClassePulse(c), c));
  assert.ok(!L.brEstClassePulse('br-sorti') && !L.brEstClassePulse('br-decouverte') && !L.brEstClassePulse(undefined));
});

test('Nouveautés : ce qui a été vu est retiré du total, le reste demeure (mémoire élément par élément, consigne 418)', () => {
  const auj = new Date(2026, 10, 16);
  const liste = [{ date: '2026-11-15', titre: 'A' }, { date: '2026-11-14', titre: 'B' }];
  let m = NV.nvMemoireNeuve(auj);
  const total = (mm) => NV.nvTotalPastille(NV.nvNonVus(mm, 'appli', liste).length, NV.nvNonVus(mm, 'regles', []).length, NV.nvNonVus(mm, 'corriges', []).length);
  assert.strictEqual(total(m), 2);
  m = NV.nvMarquerVus(m, 'appli', [liste[0]]);
  assert.strictEqual(total(m), 1);
  m = NV.nvMarquerVus(m, 'appli', liste);
  assert.strictEqual(total(m), 0, 'tout vu : plus de chiffre');
  assert.strictEqual(NV.nvLireMemoire('n importe quoi', auj).v, 2, 'texte illisible : mémoire vierge, jamais d erreur');
});

test('index.html : les trois flèches existent, Introduction a la sienne juste après son bouton', () => {
  ['flecheBoutonsGauche', 'flecheIntroduction', 'flecheBoutonsDroite'].forEach((id) => assert.ok(new RegExp('id="' + id + '"[^>]*aria-expanded="true"').test(html), id));
  assert.ok(/id="btnIntroduction"[^>]*>[^<]*<i[^>]*><\/i> Introduction<\/button>\s*<button[^>]*id="flecheIntroduction"/.test(html), 'la flèche d\'Introduction suit son bouton (affichée seulement avec lui)');
  assert.ok(html.indexOf('modules/boutons-repliables/logique.js') !== -1 && html.indexOf('modules/boutons-repliables/index.js') !== -1);
  assert.ok(html.indexOf('boutons-repliables/index.js') < html.indexOf('<script src="js/app.js"'), 'chargé avant js/app.js');
});

test('feuille de style : par-dessus la page, jamais de décalage, mode sombre, clavier', () => {
  const bloc = css.slice(css.indexOf('Boutons repliables (15/11/2026'));
  assert.ok(bloc.length > 500);
  assert.ok(/\[data-theme="sombre"\] \.fleche-bouton/.test(bloc), 'mode sombre');
  assert.ok(/visibility: hidden/.test(bloc), 'un bouton rangé ne se prend pas au clavier');
  assert.ok(/translateX\(-320px\)/.test(bloc) && /translateX\(320px\)/.test(bloc), 'les boutons glissent derrière la flèche');
  assert.ok(/\.fleche-bouton\.br-flash \{ animation: pulseAccentPersistant/.test(bloc), 'la flèche signale un rangement automatique');
  assert.ok(/\.br-sorti \{|\.br-sorti \{\n|\.br-sorti,/.test(bloc), 'un bouton rangé peut sortir seul');
  assert.ok(/#flecheBoutonsDroite \{ top: 165px; \}/.test(bloc), 'à la hauteur du Journal (161 + 26)');
  assert.ok(/#btnNouveautes\)\.br-remplit \{ background-image: linear-gradient\(to left,/.test(bloc), 'à gauche, le bleu avance vers la gauche');
  assert.ok(/#btnComparerPanier\)\.br-remplit \{ background-image: linear-gradient\(to right,/.test(bloc), 'à droite, le bleu avance vers la droite');
  assert.ok(!/\.br-sorti \{[^}]*box-shadow/.test(bloc), 'sorti seul, un bouton ne paraît pas plus gros');
  assert.ok(!/(^|[^-])(margin|padding)[^;]*;[^}]*repli-/.test(bloc), 'aucune marge ni aucun remplissage ne change au repli');
  assert.ok(/html \.fleche-bouton \{ font-size: calc\(1rem \* var\(--echelle-fixe\)\)/.test(css), 'taille compensée comme les autres boutons fixes');
});

test('le repli ne touche jamais à la place réservée par la barre des étapes (pas de décalage de page)', () => {
  const bloc = css.slice(css.indexOf('Boutons repliables (15/11/2026'));
  assert.ok(!/\.progression/.test(bloc.replace(/Téléphone[^\n]*\n/, '')), 'le bloc ne modifie pas .progression');
  assert.ok(!/body\.repli-[a-z]+[^{]*\{[^}]*(width|height|margin|padding|left|right|top)\s*:/.test(bloc.replace(/transition[^;]*;/g, '')), 'les classes de repli ne changent ni taille ni position, seulement l\'apparence');
});
