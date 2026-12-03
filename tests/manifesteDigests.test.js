// Liste des mois de digest publiés (digests.json) : « Comprendre le cadre » et « Comprendre les chiffres » ne demandent que des fichiers qui
// existent, donc plus aucune erreur 404 au démarrage (retour de Denis, 30/11/2026).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const L = require('../modules/digests-publies/logique.js');
const G = require('../scripts/genererManifesteDigests.js');

const RACINE = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(RACINE, p), 'utf8');

test('la liste filtre les mois candidats, dans le même ordre, et ne garde que les mois publiés', () => {
  const m = { mois: ['2026-11', '2026-06'] };
  assert.deepStrictEqual(L.digestsPubliesFiltrerMois(m, ['2026-12', '2026-11', '2026-10', '2026-06', '2026-03']), ['2026-11', '2026-06']);
  assert.deepStrictEqual(L.digestsPubliesFiltrerMois(m, []), []);
});

test('liste absente ou illisible : null, pour que l\'appelant retombe sur le comportement d\'avant (jamais un écran vide)', () => {
  assert.strictEqual(L.digestsPubliesFiltrerMois(null, ['2026-11']), null);
  assert.strictEqual(L.digestsPubliesFiltrerMois({}, ['2026-11']), null);
  assert.strictEqual(L.digestsPubliesFiltrerMois({ mois: 'x' }, ['2026-11']), null);
  assert.strictEqual(L.digestsPubliesFiltrerAnnees(null, 'portrait', [2026]), null);
});

test('documents annuels : seules les années annoncées sont gardées, par type', () => {
  const m = { mois: [], annees: { portrait: [2026, 2024], ue: [2026] } };
  assert.deepStrictEqual(L.digestsPubliesFiltrerAnnees(m, 'portrait', [2026, 2025, 2024, 2023]), [2026, 2024]);
  assert.deepStrictEqual(L.digestsPubliesFiltrerAnnees(m, 'ue', [2026, 2025]), [2026]);
  assert.deepStrictEqual(L.digestsPubliesFiltrerAnnees({ mois: ['2026-11'] }, 'portrait', [2026]), [], 'dossier sans document annuel : rien à demander');
});

test('digestsPubliesLireMois : une seule lecture de la liste par dossier, puis seulement les fichiers annoncés ; repli si la lecture échoue', async () => {
  const appels = [];
  const avant = global.fetch;
  global.fetch = (url) => {
    appels.push(url);
    if (/ok\/digests\.json$/.test(url)) { return Promise.resolve({ ok: true, json: () => Promise.resolve({ mois: ['2026-06'], annees: { portrait: [2026] } }) }); }
    return Promise.reject(new Error('réseau'));
  };
  try {
    const a = await L.digestsPubliesLireMois('ok/', ['2026-09', '2026-06']);
    const b = await L.digestsPubliesLireAnnees('ok/', 'portrait', [2026, 2025]);
    assert.deepStrictEqual(a, ['2026-06']);
    assert.deepStrictEqual(b, [2026]);
    assert.strictEqual(appels.filter((u) => /^ok\//.test(u)).length, 1, 'la liste n\'est lue qu\'une fois');
    const repli = await L.digestsPubliesLireMois('panne/', ['2026-09', '2026-06']);
    assert.deepStrictEqual(repli, ['2026-09', '2026-06'], 'sans liste, on retombe sur les candidats');
  } finally { global.fetch = avant; }
});

test('GARDE-FOU : digests.json correspond exactement aux fichiers présents (un digest ajouté sans régénération fait échouer ce test)', () => {
  const perimes = G.appliquer(false);
  assert.deepStrictEqual(perimes, [], 'Liste périmée : relancer « node scripts/genererManifesteDigests.js » (' + perimes.join(', ') + ')');
  const r = spawnSync(process.execPath, ['scripts/genererManifesteDigests.js', '--check'], { cwd: RACINE });
  assert.strictEqual(r.status, 0);
});

test('les vrais dossiers : tous les mois présents sont annoncés, et chaque mois annoncé a son fichier', () => {
  [['modules/comprendre-le-cadre/contenu/balayage', 'balayage'], ['modules/comprendre-les-chiffres/contenu', 'chiffres']].forEach(([dossier]) => {
    const m = JSON.parse(lire(dossier + '/digests.json'));
    const sur = fs.readdirSync(path.join(RACINE, dossier)).filter((f) => /^\d{4}-\d{2}\.md$/.test(f)).map((f) => f.replace('.md', '')).sort().reverse();
    assert.deepStrictEqual(m.mois, sur);
    m.mois.forEach((x) => assert.ok(fs.existsSync(path.join(RACINE, dossier, x + '.md')), x));
  });
  const c = JSON.parse(lire('modules/comprendre-les-chiffres/contenu/digests.json'));
  Object.keys(c.annees || {}).forEach((type) => c.annees[type].forEach((a) => assert.ok(fs.existsSync(path.join(RACINE, 'modules/comprendre-les-chiffres/contenu', type + '-' + a + '.md')))));
});

test('les deux modules passent par la liste (plus de balayage à l\'aveugle), et la page la charge avant eux', () => {
  const cadre = lire('modules/comprendre-le-cadre/index.js'), chiffres = lire('modules/comprendre-les-chiffres/index.js');
  assert.ok(/digestsPubliesLireMois\(base, moisCandidats\)/.test(cadre));
  assert.ok(/digestsPubliesLireMois\(COMPRENDRE_LES_CHIFFRES_BASE_CONTENU, candidats\)/.test(chiffres));
  assert.ok(/digestsPubliesLireAnnees\(COMPRENDRE_LES_CHIFFRES_BASE_CONTENU, type, annees\)/.test(chiffres));
  const html = lire('index.html');
  const i = html.indexOf('modules/digests-publies/logique.js');
  assert.ok(i > 0 && i < html.indexOf('modules/comprendre-le-cadre/index.js') && i < html.indexOf('modules/comprendre-les-chiffres/index.js'));
});

test('l\'outil de veille régénère la liste à chaque publication (fichiers générés + étape de génération)', () => {
  const v = lire('outils/veilleDepot.js');
  assert.ok(/'balayage', 'digests\.json'/.test(v) && /'comprendre-les-chiffres', 'contenu', 'digests\.json'/.test(v));
  assert.ok(/scripts\/genererManifesteDigests\.js/.test(v));
});
