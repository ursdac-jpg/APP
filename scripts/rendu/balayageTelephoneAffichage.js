/* Garde-fou « téléphone et options d'affichage » (constat du 05/12/2026, consigne 716, docs/ETAT_DES_CHANTIERS.md).
   Les trois autres balayages (npm run telephone, telephone:parcours, telephone:modules) mesurent des PAGES en clair et en sombre. Celui-ci mesure les SURFACES qui s'ouvrent par-dessus
   une page, avec chaque réglage de « Mon affichage » : la fenêtre d'aide (l'ampoule), le panneau « Mon affichage » (la roue) et le lecteur des films de module, à 375 px (téléphone simulé,
   écran tactile). Réglages essayés : normal, sombre, texte très grand, police serif, interligne très aéré, daltonien, confort de lecture, cartes très compactes, mouvements réduits,
   et le pire cas qui combine sombre, très grand, serif et très aéré.
   Refuse : une page plus large que l'écran, un élément qui sort de l'écran, un texte coupé, une cible de moins de 44 px, un bouton « fermer » recouvert ou hors de l'écran, une vidéo hors de l'écran.
   Tolérés et dits (scripts/rendu/mesureTelephone.js, TOLEREES_SURFACE) : la frise des films (numéros de 30 px voulus) et le cadre réduit du CV du grand aperçu.
   Avec --films-cv : rejoue le début du parcours « Créer à la main » jusqu'à « Vos documents », ouvre la carte « La mise en page » et mesure le film des réglages du CV et celui du grand aperçu.
   Utilisation : npm run telephone:affichage                   (dix réglages, environ 5 minutes)
                 npm run telephone:affichage -- --rapide        (normal, sombre, pire cas : environ 2 minutes)
                 npm run telephone:affichage -- --films-cv      (ajoute les films du CV et du grand aperçu, 2 minutes de plus)
                 node scripts/rendu/balayageTelephoneAffichage.js [--largeur=375] [--rapide] [--films-cv]
   Les vues de l'aide (Me guider, résumé de l'accueil, cartes et modules, Où j'en suis) et la bulle de la visite guidée sont mesurées ; avec --films-cv, le film des réglages de la lettre aussi (départ lu dans son scénario).
   Limites : seule la première étape de la visite guidée est mesurée ; la liste « Où j'en suis » est simulée (six modules faits) ; rien ne remplace un essai sur un vrai téléphone.
   Mesure : scripts/rendu/mesureTelephone.js (source unique, `mesurerSurface` et `resumerSurface`). Aucun serveur : les fichiers sont servis depuis le disque (scripts/parcours/lancerEssais.js).
   Jamais chargé par l'application. Code de sortie 0 = rien à signaler, 1 = au moins un défaut. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');
const { optionsTelephone, mesurerSurface, resumerSurface, ETATS_AFFICHAGE, ETATS_RAPIDES, ATTRIBUTS_AFFICHAGE } = require('./mesureTelephone.js');

const ARGS = process.argv.slice(2);
const LARGEUR = Number((ARGS.find((a) => /^--largeur=/.test(a)) || '--largeur=375').split('=')[1]);
const RAPIDE = ARGS.indexOf('--rapide') !== -1;
const FILMS_CV = ARGS.indexOf('--films-cv') !== -1;
const ETATS = RAPIDE ? ETATS_RAPIDES : Object.keys(ETATS_AFFICHAGE);
// Pages où l'on ouvre l'aide, et pages portant un film de module (un film par page : le premier bouton « Voir ... »).
const ROUTES_AIDE = ['accueil', 'creer-cv-main', 'lexique', 'comprendre-les-metiers', 'co-lettre'];
const ROUTES_FILMS = ['bilan', 'creer-cv-main', 'co-lettre', 'reperes', 'introduction-video', 'ce-qui-compte', 'comprendre-les-metiers-intro', 'mes-competences'];

const poser = (p, etat) => p.evaluate(([attrs, tous]) => { tous.forEach((a) => document.documentElement.removeAttribute(a)); Object.keys(attrs).forEach((k) => document.documentElement.setAttribute(k, attrs[k])); }, [ETATS_AFFICHAGE[etat], ATTRIBUTS_AFFICHAGE]);
const aller = async (p, r) => { await p.evaluate((x) => { naviguerVers(x); window.scrollTo(0, 0); }, r); await p.waitForTimeout(500); };

// Les surfaces à mesurer : chacune sait s'ouvrir et dit son sélecteur. `pre` : page où se placer d'abord.
function surfaces() {
  const l = [];
  ROUTES_AIDE.forEach((r) => l.push({ nom: 'Aide, page ' + r, route: r, selecteur: '#fenetreERIP', ouvrir: (p) => p.click('#btnAide', { timeout: 4000 }) }));
  // Les vues de l'aide (Me guider, résumé de l'accueil, cartes et modules, Où j'en suis) et la visite guidée (la bulle qui éclaire un élément de la page).
  const ouvrirVue = (v) => async (p) => { await p.click('#btnAide', { timeout: 4000 }); await p.waitForTimeout(500); await p.evaluate(([vue]) => { if (vue === 'avance') { window.afAvancement = function () { const t = AF_MODULES_SUIVIS.slice(); return { faits: t.slice(0, 6).map((m, i) => ({ cle: m.cle, nom: m.nom, icone: m.icone, route: m.route, date: '2026-12-0' + (5 - (i % 4)), pas: i % 2 ? [i % 3 + 1, 5] : null, detail: i % 2 ? '' : 'Réponse collée' })), autres: t.slice(6) }; }; } afAllerVue(vue); }, [v]); };
  // Le guide « Me guider » (liste des points dépliée, un point ouvert), le résumé de l'accueil, et l'aide qui suit l'endroit : fenêtre d'une carte, puis un module choisi dans cette carte (consigne 717).
  const guideOuvert = async (p) => { await p.click('#btnAide', { timeout: 4000 }); await p.waitForTimeout(500); await p.evaluate(() => { const d = document.querySelector('.afg-points'); if (d) { d.open = true; } const pt = document.querySelector('[data-af-pt="1"]'); if (pt) { pt.click(); } }); };
  const carte = (id, module) => async (p) => { await p.evaluate((c) => ouvrirCarteAccueil(c), id); await p.waitForTimeout(400); await p.click('#btnAide', { timeout: 4000 }); await p.waitForTimeout(500); if (module) { await p.click('[data-af-module="0"]', { timeout: 4000 }); await p.waitForTimeout(400); } };
  ['accueil', 'creer-cv-main', 'comprendre-les-metiers'].forEach((r) => { l.push({ nom: 'Aide, Me guider (points ouverts), page ' + r, route: r, selecteur: '#fenetreERIP', ouvrir: guideOuvert }); });
  l.push({ nom: 'Aide, résumé de l’accueil', route: 'accueil', selecteur: '#fenetreERIP', ouvrir: ouvrirVue('essentiel') });
  ['informe', 'mesdocuments', 'orientation'].forEach((c) => { l.push({ nom: 'Aide, carte ' + c, route: 'accueil', selecteur: '#fenetreERIP', ouvrir: carte(c, false) }); l.push({ nom: 'Aide, module de la carte ' + c, route: 'accueil', selecteur: '#fenetreERIP', ouvrir: carte(c, true) }); });
  l.push({ nom: 'Aide, Où j’en suis', route: 'accueil', selecteur: '#fenetreERIP', ouvrir: ouvrirVue('avance') });
  ['accueil', 'creer-cv-main', 'lexique'].forEach((r) => l.push({ nom: 'Visite guidée, étape 1, page ' + r, route: r, selecteur: '.visite-guidee-tooltip', visite: true, ouvrir: async (p) => { await p.click('#btnAide', { timeout: 4000 }); await p.waitForTimeout(500); await p.evaluate(() => afAllerVue('montrer')); await p.click('[data-af-act="visite"]', { timeout: 4000 }); await p.waitForTimeout(900); } }));
  l.push({ nom: 'Mon affichage', route: 'creer-cv-main', selecteur: '#panneauPreferencesAffichage', ouvrir: (p) => p.click('#btnPreferencesAffichage', { timeout: 4000 }) });
  ROUTES_FILMS.forEach((r) => l.push({ nom: 'Film de module, page ' + r, route: r, selecteur: '.vp-lecteur', ouvrir: (p) => p.click('.vp-bouton', { timeout: 4000 }) }));
  return l;
}

// Films du CV : rejoue le début du parcours « Créer à la main » (protocole des parcours) puis revient sur la page où la carte « La mise en page » est ouverte.
async function atteindreFilmsCv(b) {
  const P = path.join(__dirname, '..', 'parcours', 'protocole') + path.sep;
  const { Journal, ouvrirPage, pilote } = require(P + 'outils.js');
  let src = fs.readFileSync(P + 'creerAlaMain.js', 'utf8');
  const repere = "  // Barre d'étapes";
  if (src.indexOf(repere) === -1 || !/^async function jouer\(a, j\) \{/m.test(src)) { return null; }
  src = src.split(repere)[0].replace(/require\('\.\//g, "require('" + P.replace(/\\/g, '/')).replace(/^async function jouer\(a, j\) \{/m, 'module.exports.jouerCourt = async function (a, j) {');
  const m = { exports: {} };
  new Function('module', 'exports', 'require', src + '\n};')(m, m.exports, require);
  const j = new Journal('balayage-telephone-affichage');
  const { b: nav, p, erreurs } = await ouvrirPage(LARGEUR);
  const a = pilote(p, j);
  await m.exports.jouerCourt(a, j);
  await a.retour(); await a.attendre(1500);
  const ok = await p.evaluate(() => { const e = [].slice.call(document.querySelectorAll('#app summary, #app button, #app h2, #app h3, #app [role=button]')).filter((x) => /^La mise en page/.test(x.textContent.trim()))[0]; if (!e) { return false; } e.scrollIntoView({ block: 'center' }); e.click(); return true; });
  await a.attendre(900);
  return ok ? { nav, p, erreurs } : null;
}

// Film des réglages de la lettre : le départ (dossier d'exemple avec une lettre écrite, carte « La mise en page » de la lettre) est lu dans le scénario du film lui-même, jamais recopié.
async function atteindreFilmLettre(b) {
  const sc = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'video_presentation', 'court', 'scenarios', 'reglages-lettre.js'), 'utf8');
  const debut = sc.indexOf('mgRemplirDossierExemple'), fin = sc.indexOf('naviguerVers(\'resultats\');', debut);
  if (debut === -1 || fin === -1) { return null; }
  const m = [null, sc.slice(debut, fin + 'naviguerVers(\'resultats\');'.length)];
  const p = await ouvrir(b, LARGEUR, optionsTelephone(LARGEUR));
  await p.goto('http://app.local/index.html'); await p.waitForTimeout(3500);
  // Les boutons du haut se rangent seuls (consigne 1017) : on les garde tous sortis pour ce contrôle.
  await p.evaluate(() => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } });
  await p.evaluate('(function () {' + m[1] + '})()');
  await p.waitForTimeout(3000);
  const ok = await p.evaluate(() => !!document.querySelector('#app .vm-bouton') && [].slice.call(document.querySelectorAll('#app .vm-bouton')).some((x) => /réglages de la lettre/.test(x.textContent)));
  return ok ? { p } : null;
}
function surfacesFilmLettre() {
  return [{ nom: 'Film des réglages de la lettre (carte « La mise en page »)', selecteur: '#zoneFilmMesure', ouvrir: async (p) => { await p.evaluate(() => { const deja = document.getElementById('zoneFilmMesure'); if (deja) { deja.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); return; } const bt = [].slice.call(document.querySelectorAll('#app .vm-bouton')).filter((x) => /réglages de la lettre/.test(x.textContent))[0]; if (!bt) { throw new Error('bouton du film introuvable'); } bt.parentElement.id = 'zoneFilmMesure'; bt.scrollIntoView({ block: 'center' }); if (!bt.parentElement.querySelector('video')) { bt.click(); } }); await p.waitForTimeout(600); } }];
}
function surfacesFilmsCv() {
  return [
    { nom: 'Film des réglages du CV (panneau « La mise en page »)', selecteur: '#zoneFilmMesure', ouvrir: async (p) => { await p.evaluate(() => { const bt = [].slice.call(document.querySelectorAll('#app .vm-bouton')).filter((x) => /réglages du CV/.test(x.textContent))[0]; if (!bt) { throw new Error('bouton du film introuvable'); } bt.parentElement.id = 'zoneFilmMesure'; bt.scrollIntoView({ block: 'center' }); if (!bt.parentElement.querySelector('video')) { bt.click(); } }); await p.waitForTimeout(600); } },
    { nom: 'Film du grand aperçu (colonne d\'outils)', selecteur: '#mqPleinRacine', ouvrir: async (p) => { await p.evaluate(() => { if (!document.getElementById('mqPleinRacine')) { document.getElementById('btnMepOuvrirGrandApercu').click(); } }); await p.waitForTimeout(1200); await p.evaluate(() => { const bt = document.querySelector('#mqPleinRacine .vm-bouton'); if (bt && !bt.parentElement.querySelector('video')) { bt.click(); } }); await p.waitForTimeout(700); }, ferme: (p) => p.evaluate(() => { const r = document.getElementById('mqRetour'); if (r) { r.click(); } }) }
  ];
}

async function mesurerTout(p, liste, etatsAFaire, resultats, parRoute) {
  for (const etat of etatsAFaire) {
    await poser(p, etat);
    for (const s of liste) {
      let lignes;
      try {
        if (parRoute) { await aller(p, s.route); }
        await s.ouvrir(p);
        await p.waitForTimeout(800);   // les fenêtres apparaissent en grossissant (0,2 s) : mesurer après, sinon une croix de 44 px mesure 43
        lignes = resumerSurface(await p.evaluate(mesurerSurface, s.selecteur), LARGEUR);
        if (s.visite) { lignes = lignes.concat(await p.evaluate(() => { const t = document.querySelector('.visite-guidee-tooltip'); if (!t) { return ['bulle absente']; } const r = t.getBoundingClientRect(), W = innerWidth, H = innerHeight, o = []; if (r.top < 0 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1) { o.push('bulle hors de l’écran (haut ' + Math.round(r.top) + ', bas ' + Math.round(r.bottom) + ' sur ' + H + ')'); } [].slice.call(t.querySelectorAll('button')).forEach((b) => { const q = b.getBoundingClientRect(), d = document.elementFromPoint(Math.min(Math.max(q.left + q.width / 2, 0), W - 1), Math.min(Math.max(q.top + q.height / 2, 0), H - 1)); if (!d || !(b === d || b.contains(d))) { o.push('bouton « ' + b.textContent.trim().slice(0, 20) + ' » recouvert'); } }); return o; })); }
      } catch (e) { lignes = ['impossible à ouvrir : ' + String(e.message).split('\n')[0].slice(0, 90)]; }
      resultats.push({ etat, nom: s.nom, lignes });
      if (parRoute) { await p.evaluate(() => { const f = document.getElementById('fenetreERIP'); if (f) { f.remove(); } document.querySelectorAll('.visite-guidee-backdrop, .visite-guidee-spot, .visite-guidee-tooltip').forEach((e) => e.remove()); const pa = document.getElementById('panneauPreferencesAffichage'); if (pa) { pa.hidden = true; } }); }
      if (s.ferme) { await s.ferme(p); await p.waitForTimeout(400); }
    }
  }
}

(async () => {
  const b = await chromium.launch();
  const p = await ouvrir(b, LARGEUR, optionsTelephone(LARGEUR));
  const erreursPage = [];
  p.on('pageerror', (e) => erreursPage.push(e.message.slice(0, 140)));
  await p.goto('http://app.local/index.html');
  // Les boutons du haut se rangent seuls (consigne 1017) : on les garde tous sortis pour ce contrôle.
  await p.evaluate(() => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } });
  await p.waitForTimeout(3500);
  const resultats = [];
  await mesurerTout(p, surfaces(), ETATS, resultats, true);
  let filmsCvFaits = null, filmLettreFait = null;
  if (FILMS_CV) {
    const fc = await atteindreFilmsCv(b);
    if (!fc) { filmsCvFaits = false; } else { filmsCvFaits = true; await mesurerTout(fc.p, surfacesFilmsCv(), ETATS, resultats, false); await fc.nav.close(); }
    const fl = await atteindreFilmLettre(b);
    if (!fl) { filmLettreFait = false; } else { filmLettreFait = true; await mesurerTout(fl.p, surfacesFilmLettre(), ETATS, resultats, false); }
  }
  await b.close();
  // Rapport : les défauts identiques sont regroupés (même surface, même phrase).
  const g = {};
  resultats.filter((r) => r.lignes.length).forEach((r) => { const k = r.nom + ' : ' + r.lignes.join(' // '); (g[k] = g[k] || []).push(r.etat); });
  console.log('Téléphone ' + LARGEUR + ' px, surfaces ouvertes : ' + resultats.length + ' mesures (' + ETATS.length + ' réglages' + (FILMS_CV ? ', films du CV inclus' : '') + '), ' + resultats.filter((r) => !r.lignes.length).length + ' sans défaut.');
  if (FILMS_CV && filmsCvFaits === false) { console.log('ATTENTION : le parcours « Créer à la main » n\'a pas pu être rejoué (écran ou marqueur introuvable) : films du CV NON mesurés.'); }
  Object.keys(g).forEach((k) => console.log('\n - ' + k + '\n     (' + g[k].length + ' fois, par exemple : ' + g[k].slice(0, 3).join(' ; ') + ')'));
  if (erreursPage.length) { console.log('\nErreurs de page : ' + erreursPage.length + ' (' + erreursPage.slice(0, 2).join(' | ') + ')'); }
  if (FILMS_CV && filmLettreFait === false) { console.log('ATTENTION : la carte « La mise en page » de la lettre n’a pas pu être ouverte : film de la lettre NON mesuré.'); }
  const defauts = Object.keys(g).length + erreursPage.length + (FILMS_CV && (filmsCvFaits === false || filmLettreFait === false) ? 1 : 0);
  if (!defauts) { console.log('Aucun défaut.'); }
  process.exit(defauts ? 1 : 0);
})();
