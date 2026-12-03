// Repère de temps à trois niveaux (consignes 605 à 607) : données (data/tempsModules.js), composant, branchement.
// Le branchement des modules (js/app.js, modules/*/index.js) n'est pas chargé par les tests Node : ici on vérifie les sources, et le navigateur fait le reste.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const T = require('../data/tempsModules.js');

const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('trois mots exacts, sans minutes', () => {
  assert.deepStrictEqual(T.TEMPS_MOTS, { 1: 'Rapide', 2: 'Un peu plus long', 3: 'À votre rythme' });
  Object.values(T.TEMPS_MOTS).forEach((m) => assert.ok(!/\d|min|heure/i.test(m), 'jamais de durée annoncée : ' + m));
});

test('les 23 modules ont un niveau de 1 à 3', () => {
  const ids = Object.keys(T.TEMPS_MODULES);
  assert.strictEqual(ids.length, 23);
  ids.forEach((id) => assert.ok([1, 2, 3].includes(T.TEMPS_MODULES[id].n), id));
});

test('niveaux choisis par Denis (consigne 606)', () => {
  const attendu = { creer: 2, reprendre: 2, cma: 1, rapide: 1, lettre: 2, entretien: 2, employeurs: 1, reperes: 1, carnet: 1, lexique: 1, competences: 2, compte: 3, buia: 3, bilan: 2, regard: 2, ats: 2, coherence: 2, cadre: 1, chiffres: 1, quifaitquoi: 1, pistes: 2, ucpm: 2, metiers: 3 };
  Object.keys(attendu).forEach((id) => assert.strictEqual(T.tempsNiveauModule(id), attendu[id], id));
  const ch = (id) => Object.values(T.TEMPS_MODULES[id].chemins);
  assert.deepStrictEqual(ch('creer'), [1, 1, 3]);
  assert.deepStrictEqual(ch('reprendre'), [1, 1, 3]);
  assert.deepStrictEqual(ch('rapide'), [1, 1]);
  assert.deepStrictEqual(ch('cma'), [2, 1], 'Candidature express : déposer ses documents un peu plus long, faire la demande soi-même rapide');
  assert.deepStrictEqual(ch('compte'), [2, 2, 2, 2, 2, 3, 3, 1]);
  assert.deepStrictEqual(ch('buia'), [1, 2, 2, 3]);
  assert.deepStrictEqual(ch('metiers'), [1, 2, 3, 1]);
});

test('niveau inconnu : rien d’affiché', () => {
  assert.strictEqual(T.tempsNiveauModule('nexistepas'), 0);
  assert.strictEqual(T.tempsNiveauChemin('metiers', 'nexistepas'), 0);
  assert.strictEqual(T.htmlRepereTempsModule('nexistepas'), '');
  assert.strictEqual(T.htmlRepereTempsChemin('lexique', 'x'), '');
  assert.strictEqual(T.htmlRepereTemps(4, true), '');
});

test('page de module : préfixe « Temps à prévoir : » ; carte de chemin : pas de préfixe', () => {
  const page = T.htmlRepereTempsModule('compte');
  assert.ok(/Temps à prévoir :<\/span>/.test(page) && /À votre rythme/.test(page) && /data-niveau="3"/.test(page));
  const carte = T.htmlRepereTempsChemin('metiers', 'metier');
  assert.ok(!/repere-temps-pre/.test(carte) && /Rapide/.test(carte) && /data-niveau="1"/.test(carte));
  assert.ok(/aria-label="Temps à prévoir : rapide"/.test(carte), 'lu à voix haute même sans le préfixe visible');
  assert.strictEqual((page.match(/<i><\/i>/g) || []).length, 6, 'trois points pour le temps et trois pour l’autonomie');
});

test('aucun tiret long dans les données', () => {
  assert.ok(!/[—–]/.test(lire('data/tempsModules.js')));
});

test('chargé avant js/app.js, et jamais sur les tuiles de l’accueil', () => {
  const html = lire('index.html');
  assert.ok(html.indexOf('data/tempsModules.js') > 0 && html.indexOf('<script src="data/tempsModules.js"') < html.indexOf('<script src="js/app.js"'));
  const app = lire('js/app.js');
  assert.ok(!/htmlRepereTemps(Chemin)?\(/.test(app.replace(/htmlRepereTempsModule\(config\.temps\)/g, '')), 'js/app.js : seulement le composant de page, aucune tuile');
});

test('chaque page de présentation branchée donne un identifiant connu', () => {
  const sources = ['js/app.js', 'modules/cv-mon-assistant/index.js', 'data/metiers.js', 'modules/bien-utiliser-ia/index.js', 'modules/ce-qui-compte/index.js', 'modules/comprendre-les-metiers/index.js', 'modules/mes-competences/index.js',
    'modules/un-cv-plusieurs-metiers/index.js', 'modules/carnet/index.js', 'modules/lexique/index.js', 'modules/reperes/index.js', 'modules/coherence-transversale/ui.js'];
  const vus = new Set();
  sources.forEach((f) => { (lire(f).match(/\btemps: '([a-z]+)'/g) || []).forEach((m) => vus.add(m.replace(/.*'([a-z]+)'/, '$1'))); });
  vus.forEach((id) => assert.ok(T.TEMPS_MODULES[id], 'identifiant inconnu : ' + id));
  ['cma', 'buia', 'compte', 'metiers', 'competences', 'ucpm', 'carnet', 'lexique', 'reperes', 'coherence', 'bilan', 'pistes', 'creer', 'reprendre', 'rapide', 'lettre', 'entretien', 'employeurs', 'regard', 'ats', 'cadre', 'chiffres', 'quifaitquoi'].forEach((id) => assert.ok(vus.has(id), 'page non branchée : ' + id));
});

test('le style existe, avec ses règles précises et sans couleur en dur', () => {
  const css = lire('css/style.css');
  assert.ok(/\.repere-temps \.repere-temps-pts i \{/.test(css));
  const bloc = css.slice(css.indexOf('Repère de temps à trois niveaux'));
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(bloc), 'couleurs par variables (mode sombre déjà couvert)');
});

test('cartes de chemins branchées, avec les vrais identifiants des chemins', () => {
  const T2 = require('../data/tempsModules.js');
  const attendus = [
    ['modules/cv-mon-assistant/index.js', "htmlRepereTempsChemin('cma', f.id, true)", 'cma', ['depot', 'json']],
    ['modules/comprendre-les-metiers/index.js', "htmlRepereTempsChemin('metiers', chemin)", 'metiers', ['metier', 'actions', 'q', 'recrute']],
    ['modules/bien-utiliser-ia/index.js', "htmlRepereTempsChemin('buia', c.id)", 'buia', ['comprendre', 'fonctionne', 'modeles', 'ecrire']],
    ['modules/ce-qui-compte/index.js', "htmlRepereTempsChemin('compte', c.id)", 'compte', ['envies', 'inspirent', 'journee', 'valeurs', 'conditions', 'experiences', 'aide', 'pas']]
  ];
  attendus.forEach(([f, appel, id, cles]) => {
    assert.ok(lire(f).includes(appel), f + ' : appel du repère de chemin');
    assert.deepStrictEqual(Object.keys(T2.TEMPS_MODULES[id].chemins), cles, id + ' : identifiants de chemins');
  });
  const metiers = lire('data/metiers.js');
  ["temps: ['reprendre', id]", "temps: ['rapide', id]", "temps: ['creer', id]", "htmlRepereTempsChemin('rapide', p.id, true)", "htmlRepereTempsChemin('reprendre', v.id, true)"].forEach((s) => assert.ok(metiers.includes(s), s));
  assert.deepStrictEqual(Object.keys(T2.TEMPS_MODULES.creer.chemins), ['assistant', 'recit', 'main']);
  assert.deepStrictEqual(Object.keys(T2.TEMPS_MODULES.reprendre.chemins), ['maj', 'reformuler', 'sans']);
  assert.deepStrictEqual(Object.keys(T2.TEMPS_MODULES.rapide.chemins), ['lettre', 'entretien']);
});

test('dans un bouton, la ligne du repère est un span (HTML valide)', () => {
  assert.ok(/^<span class="repere-temps-ligne">/.test(T.htmlRepereTempsChemin('rapide', 'lettre', true)));
  assert.ok(/^<div class="repere-temps-ligne">/.test(T.htmlRepereTempsChemin('rapide', 'lettre')));
});

test('une ligne « Nouveautés » annonce le repère de temps', () => {
  assert.ok(/titre: 'Un repère de temps dans chaque module'/.test(lire('data/nouveautes.js')));
});

// ---------- Autonomie (consigne 666) : même ligne que le temps ----------
test('trois mots d’autonomie choisis par Denis, jamais « accompagné »', () => {
  assert.deepStrictEqual(T.AUTONOMIE_MOTS, { 1: 'Pas à pas', 2: 'Des choix à faire', 3: 'Vous menez' });
  Object.values(T.AUTONOMIE_MOTS).forEach((m) => assert.ok(!/accompagn/i.test(m), m));
  assert.ok(!/accompagn/i.test(lire('data/tempsModules.js').replace(/\/\*[\s\S]*?\*\//, '')), 'le mot « accompagné » est écarté (la personne y lirait « seul, je n’y arrive pas »)');
});

test('l’autonomie a les mêmes modules et les mêmes chemins que le temps', () => {
  assert.deepStrictEqual(Object.keys(T.AUTONOMIE_MODULES).sort(), Object.keys(T.TEMPS_MODULES).sort());
  Object.keys(T.TEMPS_MODULES).forEach((id) => {
    assert.ok([1, 2, 3].includes(T.AUTONOMIE_MODULES[id].n), id);
    assert.deepStrictEqual(Object.keys(T.AUTONOMIE_MODULES[id].chemins || {}), Object.keys(T.TEMPS_MODULES[id].chemins || {}), id + ' : mêmes chemins');
    Object.values(T.AUTONOMIE_MODULES[id].chemins || {}).forEach((n) => assert.ok([1, 2, 3].includes(n), id));
  });
});

test('niveaux d’autonomie relus dans le code des modules (01/12/2026)', () => {
  const attendu = { creer: 2, reprendre: 1, cma: 3, rapide: 1, lettre: 2, entretien: 2, employeurs: 1, reperes: 2, carnet: 2, lexique: 1, competences: 2, compte: 2, buia: 2, bilan: 1, regard: 1, ats: 1, coherence: 1, cadre: 1, chiffres: 1, quifaitquoi: 1, pistes: 2, ucpm: 2, metiers: 2 };
  Object.keys(attendu).forEach((id) => assert.strictEqual(T.autonomieNiveauModule(id), attendu[id], id));
  const ch = (id) => Object.values(T.AUTONOMIE_MODULES[id].chemins);
  assert.deepStrictEqual(ch('creer'), [2, 2, 3]);
  assert.deepStrictEqual(ch('reprendre'), [1, 1, 2]);
  assert.deepStrictEqual(ch('cma'), [2, 3]);
  assert.deepStrictEqual(ch('rapide'), [1, 1]);
  assert.deepStrictEqual(ch('compte'), [2, 2, 2, 2, 2, 2, 2, 2]);
  assert.deepStrictEqual(ch('buia'), [1, 1, 2, 3]);
  assert.deepStrictEqual(ch('metiers'), [2, 2, 1, 1]);
});

test('autonomie inconnue : rien d’affiché', () => {
  assert.strictEqual(T.autonomieNiveauModule('nexistepas'), 0);
  assert.strictEqual(T.autonomieNiveauChemin('metiers', 'nexistepas'), 0);
  assert.strictEqual(T.htmlRepereAutonomie(4, true), '');
});

test('le temps et l’autonomie sont sur UNE seule ligne, dans cet ordre', () => {
  const page = T.htmlRepereTempsModule('cma');
  assert.strictEqual((page.match(/class="repere-temps-ligne/g) || []).length, 1, 'une seule ligne, jamais deux l’une sous l’autre');
  assert.ok(page.indexOf('data-niveau="1"') > 0 && page.indexOf('data-niveau') < page.indexOf('data-autonomie="3"'), 'temps puis autonomie');
  assert.ok(/Autonomie :<\/span>/.test(page) && /Vous menez/.test(page) && /repere-temps-ligne--page/.test(page));
  assert.ok(/aria-label="Autonomie : vous menez. Aller à l’explication en bas de la page."/.test(page), 'sur une page, le repère est un bouton qui descend à la légende');
  assert.strictEqual((page.match(/<button type="button" class="repere-temps repere-temps--clic"/g) || []).length, 2);
  const carte = T.htmlRepereTempsChemin('cma', 'depot');
  assert.ok(!/repere-temps-pre/.test(carte) && /Des choix à faire/.test(carte) && /data-autonomie="2"/.test(carte) && /data-niveau="2"/.test(carte));
  assert.strictEqual((carte.match(/class="repere-temps-ligne/g) || []).length, 1);
  assert.ok(/bi-clock/.test(carte) && /bi-compass/.test(carte), 'icônes horloge et boussole');
  assert.ok(/^<span class="repere-temps-ligne">/.test(T.htmlRepereTempsChemin('cma', 'json', true)));
});

test('aucune icône de visage pour l’autonomie, aucun tiret long', () => {
  const f = lire('data/tempsModules.js');
  assert.ok(!/bi-emoji|bi-person|bi-robot|bi-brain/.test(f));
  assert.ok(!/[—–]/.test(f));
});

test('le style de la ligne unique : même taille de pastilles, points d’autonomie, couleurs par variables', () => {
  const css = lire('css/style.css');
  assert.ok(/\.repere-temps\[data-autonomie="3"\] \.repere-temps-pts i \{/.test(css));
  assert.ok(/\.repere-temps-ligne \.repere-temps \{ min-width: 11\.8rem;/.test(css));
  assert.ok(/\.repere-temps-ligne--page \.repere-temps \{ min-width: 19\.5rem;/.test(css));
  assert.ok(/\.repere-temps-ligne \{ display: flex; flex-wrap: wrap;/.test(css));
  const bloc = css.slice(css.indexOf('Repère d\'autonomie (consigne 666)'), css.indexOf('Repère d\'autonomie (consigne 666)') + 1800);
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(bloc));
});

test('Candidature express : le repère est sur sa page de présentation et sur ses deux cartes', () => {
  const idx = lire('modules/cv-mon-assistant/index.js');
  assert.ok(/temps: 'cma'/.test(idx));
  assert.ok(idx.includes("htmlRepereTempsChemin('cma', f.id, true)"));
  const logique = require('../modules/cv-mon-assistant/logique.js');
  assert.deepStrictEqual(logique.CMA_FACONS.map((f) => f.id), Object.keys(T.TEMPS_MODULES.cma.chemins));
});

test('une ligne « Nouveautés » annonce l’autonomie et « Candidature express »', () => {
  const n = lire('data/nouveautes.js');
  assert.ok(/titre: 'Un repère d’autonomie à côté du temps, dans chaque module'/.test(n));
  assert.ok(/titre: 'Candidature express/.test(n));
});

// ---------- Page de présentation de CHAQUE chemin (consigne 677) ----------
test('htmlRepereTempsConfig : module seul, ou module et chemin ; mêmes niveaux que la source unique', () => {
  const mod = T.htmlRepereTempsConfig('creer');
  assert.ok(/data-niveau="2"/.test(mod) && /data-autonomie="2"/.test(mod) && /Temps à prévoir :<\/span>/.test(mod));
  const ch = T.htmlRepereTempsConfig(['creer', 'main']);
  assert.ok(/data-niveau="3"/.test(ch) && /data-autonomie="3"/.test(ch) && /Autonomie :<\/span>/.test(ch) && /repere-temps-ligne--page/.test(ch), 'préfixes visibles, comme sur une page de module');
  assert.strictEqual(T.htmlRepereTempsConfig(['creer', 'nexistepas']), '');
  assert.strictEqual(T.htmlRepereTempsConfig(undefined), '');
  assert.strictEqual(T.htmlRepereTempsModule('creer', 'assistant'), T.htmlRepereTempsConfig(['creer', 'assistant']));
});

test('chaque page de présentation d’un chemin porte les repères de son chemin', () => {
  const metiers = lire('data/metiers.js');
  ["temps: ['reprendre', 'maj']", "temps: ['reprendre', 'reformuler']", "temps: ['creer', sans ? 'main' : 'assistant']", "temps: ['creer', 'recit']"].forEach((s) => assert.ok(metiers.includes(s), s));
  assert.ok(lire('modules/cv-sans-assistant/index.js').includes("temps: ['reprendre', 'sans']"));
  assert.ok(lire('modules/comprendre-les-metiers/index.js').includes("temps: ['metiers', chemin]"));
  assert.ok(lire('modules/ce-qui-compte/ecrans.js').includes("htmlRepereTempsConfig(['compte', carte.id])"));
  // les deux gabarits de page lisent config.temps par la même fonction (jamais deux façons)
  assert.ok(lire('data/metiers.js').includes('htmlRepereTempsConfig(config.temps)') && lire('js/app.js').includes('htmlRepereTempsConfig(config.temps)'));
  // chaque (module, chemin) branché existe dans la source unique
  [['reprendre', 'maj'], ['reprendre', 'reformuler'], ['reprendre', 'sans'], ['creer', 'main'], ['creer', 'assistant'], ['creer', 'recit'], ['metiers', 'metier'], ['metiers', 'actions'], ['metiers', 'q'], ['metiers', 'recrute']].forEach(([m, c]) => {
    assert.ok(T.tempsNiveauChemin(m, c) > 0 && T.autonomieNiveauChemin(m, c) > 0, m + '.' + c);
  });
  Object.keys(T.TEMPS_MODULES.compte.chemins).forEach((c) => assert.ok(T.tempsNiveauChemin('compte', c) > 0 && T.autonomieNiveauChemin('compte', c) > 0, 'compte.' + c));
});

test('les quatre chemins de Bien utiliser l’IA montrent temps ET autonomie sur leur première page de travail (consigne 683)', () => {
  [['comprendreUi', 'comprendre'], ['fonctionneUi', 'fonctionne'], ['modelesUi', 'modeles'], ['libreUi', 'ecrire']].forEach(([f, c]) => {
    assert.ok(lire('modules/bien-utiliser-ia/' + f + '.js').includes("htmlRepereTempsConfig(['buia', '" + c + "'])"), f);
    assert.ok(T.tempsNiveauChemin('buia', c) > 0 && T.autonomieNiveauChemin('buia', c) > 0, c);
    const h = T.htmlRepereTempsConfig(['buia', c]);
    assert.ok(/data-niveau=/.test(h) && /data-autonomie=/.test(h), 'les deux repères ensemble : ' + c);
  });
});

test('partout où le temps est posé, l’autonomie l’est aussi (une seule ligne, deux repères)', () => {
  Object.keys(T.TEMPS_MODULES).forEach((m) => {
    assert.ok(T.autonomieNiveauModule(m) > 0, 'autonomie du module ' + m);
    Object.keys(T.TEMPS_MODULES[m].chemins || {}).forEach((c) => assert.ok(T.autonomieNiveauChemin(m, c) > 0, 'autonomie du chemin ' + m + '.' + c));
  });
});

test('la légende des repères (consigne 678) : une seule source, trois niveaux pour chaque repère, mêmes mots que les pastilles', () => {
  const h = T.htmlLegendeReperes('legTest');
  assert.ok(/aria-labelledby="legTest"/.test(h) && /id="legTest"/.test(h));
  [1, 2, 3].forEach((n) => {
    assert.ok(h.includes(T.LEGENDE_REPERES.temps[n]) && h.includes(T.LEGENDE_REPERES.autonomie[n]), 'phrases du niveau ' + n);
    assert.ok(h.includes(T.TEMPS_MOTS[n]) && h.includes(T.AUTONOMIE_MOTS[n]), 'mots du niveau ' + n);
  });
  assert.strictEqual((h.match(/data-niveau=/g) || []).length, 3);
  assert.strictEqual((h.match(/data-autonomie=/g) || []).length, 3);
  assert.ok(!/\d+\s*(min|h|heure)/i.test(JSON.stringify(T.LEGENDE_REPERES)), 'aucune durée chiffrée annoncée');
  assert.ok(!/[—–]/.test(JSON.stringify(T.LEGENDE_REPERES)), 'aucun tiret long');
});

test('la légende en bas de page (consigne 678) : présente seulement si la page porte des repères, branchée sur toutes les pages qui en posent', () => {
  const h = T.htmlLegendePage('cma');
  assert.ok(/id="legendeReperes"/.test(h) && /tabindex="-1"/.test(h), 'cible du clic, avec le focus');
  assert.strictEqual(T.htmlLegendePage('moduleinconnu'), '', 'aucun repère, aucune légende');
  assert.strictEqual(T.htmlLegendePage(['buia', 'nexistepas']), '');
  assert.ok(T.htmlLegendePage(['buia', 'comprendre']).includes(T.LEGENDE_REPERES.titre));
  // Une carte ou une vignette (sans préfixe) reste une simple image : jamais de bouton.
  assert.ok(!/<button/.test(T.htmlRepereTempsChemin('cma', 'depot')) && /role="img"/.test(T.htmlRepereTempsChemin('cma', 'depot')));
  // Partout où une page pose ses repères avec htmlRepereTempsConfig, la légende est posée avec htmlLegendePage.
  [['js/app.js', 'config.temps'], ['data/metiers.js', 'config.temps'], ['modules/ce-qui-compte/ecrans.js', "['compte', carte.id]"],
   ['modules/bien-utiliser-ia/comprendreUi.js', "['buia', 'comprendre']"], ['modules/bien-utiliser-ia/fonctionneUi.js', "['buia', 'fonctionne']"],
   ['modules/bien-utiliser-ia/libreUi.js', "['buia', 'ecrire']"], ['modules/bien-utiliser-ia/modelesUi.js', "['buia', 'modeles']"]].forEach(([fichier, arg]) => {
    assert.ok(lire(fichier).includes('htmlLegendePage(' + arg + ')'), 'légende absente de ' + fichier);
  });
  const css = lire('css/style.css');
  assert.ok(/.leg-bloc { scroll-margin-top/.test(css) && /button.repere-temps--clic/.test(css));
});
