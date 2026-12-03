const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { demarrer } = require('../outils/serveur_veille.js');

// Demarre le serveur sur un port libre choisi par le systeme (127.0.0.1) et rend { port, jeton, fermer }.
function lancer(options) {
  return new Promise((resolve, reject) => {
    demarrer(0, (erreur, serveur) => {
      if (erreur) { return reject(erreur); }
      resolve({ serveur, port: serveur.address().port, jeton: serveur.jetonDeLancement, fermer: () => new Promise((r) => serveur.close(r)) });
    }, undefined, options);
  });
}
function requete(port, chemin, options, corps) {
  const o = Object.assign({ host: '127.0.0.1', port, path: chemin, method: 'GET' }, options || {});
  return new Promise((resolve, reject) => {
    const r = http.request(o, (res) => {
      const morceaux = [];
      res.on('data', (c) => morceaux.push(c));
      res.on('end', () => resolve({ code: res.statusCode, entetes: res.headers, corps: Buffer.concat(morceaux) }));
    });
    r.on('error', reject);
    if (corps !== undefined) { r.write(corps); }
    r.end();
  });
}
const HTML = path.join(__dirname, '..', 'outils', 'veille.html');
const sansJeton = (buf) => buf.toString('utf8').replace(/<meta name="veille-jeton" content="[0-9a-f]+">/, '');

// Faux depot et faux envoi : on teste le serveur, pas l'ecriture (couverte par veilleDepot.test.js et veilleEnvoi.test.js).
function faux() {
  const appels = [];
  return {
    appels,
    depot: { publier: (f, o) => { appels.push(['publier', f, o]); return { ok: true, vu: f }; }, listerTerritoire: (fichier) => { appels.push(['territoire', fichier]); return { ok: true, fichier }; }, analyserLot: (fichier, texte) => { appels.push(['analyser', fichier, texte]); return { ok: true, fichier }; }, listerSas: (fichier) => { appels.push(['sas', fichier]); return { ok: true, fichier }; }, listerLiens: () => { appels.push(['liens']); return { ok: true, liens: [], aujourdhui: '2026-10-07' }; }, annuler: () => { appels.push(['annuler']); return { ok: true }; }, etat: () => ({ branche: 'master', modifications: 0, annulable: false }) },
    envoi: { etat: (d) => ({ ok: true, depuis: d }), preparer: (d) => { appels.push(['preparer', d]); return { ok: true }; }, marquerEnvoye: () => { appels.push(['marquer']); return { ok: true }; }, dossier: () => 'C:\\dossier-fixe\\A_envoyer_sur_GitHub' },
    ouvrir: (c) => { appels.push(['ouvrir', c]); }
  };
}
const json = (o) => JSON.stringify(o);
const entetesJson = (jeton) => ({ 'Content-Type': 'application/json', 'X-Veille-Jeton': jeton });

test('serveur de veille : n\'ecoute que sur 127.0.0.1', async () => {
  const s = await lancer();
  try { assert.strictEqual(s.serveur.address().address, '127.0.0.1'); } finally { await s.fermer(); }
});

test('serveur de veille : sert l\'outil (avec son jeton) et sa base, identiques aux fichiers du dossier', async () => {
  const s = await lancer();
  try {
    const page = await requete(s.port, '/veille.html');
    assert.strictEqual(page.code, 200);
    assert.match(page.entetes['content-type'], /text\/html/);
    assert.strictEqual(sansJeton(page.corps), fs.readFileSync(HTML, 'utf8'));
    assert.ok(page.corps.toString('utf8').indexOf('<meta name="veille-jeton" content="' + s.jeton + '">') !== -1);
    const racine = await requete(s.port, '/');
    assert.strictEqual(racine.code, 200);
    const base = await requete(s.port, '/base_fiches.js');
    assert.strictEqual(base.code, 200);
    assert.match(base.entetes['content-type'], /javascript/);
    assert.ok(base.corps.toString('utf8').indexOf(s.jeton) === -1, 'le jeton n\'est ecrit que dans la page');
  } finally { await s.fermer(); }
});

test('serveur de veille : chaque lancement tire son propre jeton', async () => {
  const a = await lancer(), b = await lancer();
  try { assert.notStrictEqual(a.jeton, b.jeton); assert.ok(/^[0-9a-f]{48}$/.test(a.jeton)); } finally { await a.fermer(); await b.fermer(); }
});

test('serveur de veille : aucun autre fichier n\'est servi (dossier parent, fichiers de l\'application, noms detournes)', async () => {
  const s = await lancer();
  try {
    for (const chemin of ['/package.json', '/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/index.html', '/modules/comprendre-le-cadre/index.js', '/serveur_veille.js', '/veilleDepot.js', '/veilleEnvoi.js',
      '/Lancer%20l\'outil%20de%20veille.bat', '/veille.html/../../package.json', '/outils/veille.html', '/base_fiches.js/..', '/%00', '//etc/passwd']) {
      const r = await requete(s.port, chemin);
      assert.ok(r.code === 404 || r.code === 400, chemin + ' : ' + r.code);
      assert.ok(!/"name"\s*:\s*"assistantia-mlb"/.test(r.corps.toString('utf8')), chemin + ' ne doit rien reveler');
    }
  } finally { await s.fermer(); }
});

test('serveur de veille : la partie « ? » de l\'adresse n\'a aucune influence sur le fichier servi', async () => {
  const s = await lancer();
  try {
    const r = await requete(s.port, '/veille.html?fichier=../package.json');
    assert.strictEqual(r.code, 200);
    assert.strictEqual(sansJeton(r.corps), fs.readFileSync(HTML, 'utf8'));
  } finally { await s.fermer(); }
});

test('serveur de veille : refuse PUT, DELETE, PATCH, OPTIONS, et POST hors de /api ; HEAD reste permis', async () => {
  const s = await lancer();
  try {
    for (const m of ['PUT', 'DELETE', 'PATCH', 'OPTIONS']) {
      const r = await requete(s.port, '/veille.html', { method: m });
      assert.strictEqual(r.code, 405, m);
    }
    assert.strictEqual((await requete(s.port, '/veille.html', { method: 'POST' }, '{}')).code, 405);
    assert.strictEqual((await requete(s.port, '/base_fiches.js', { method: 'POST' }, '{}')).code, 405);
    const tete = await requete(s.port, '/veille.html', { method: 'HEAD' });
    assert.strictEqual(tete.code, 200);
    assert.strictEqual(tete.corps.length, 0);
  } finally { await s.fermer(); }
});

test('serveur de veille : refuse une requete dont l\'adresse n\'est pas locale (protection contre un site web tiers)', async () => {
  const s = await lancer();
  try {
    for (const hote of ['evil.example.com', 'evil.example.com:' + s.port, '127.0.0.1.evil.com', 'localhost.evil.com', '192.168.1.10:' + s.port]) {
      const r = await requete(s.port, '/veille.html', { headers: { Host: hote } });
      assert.strictEqual(r.code, 403, 'Host « ' + hote + ' »');
      const p = await requete(s.port, '/api/publier', { method: 'POST', headers: Object.assign({ Host: hote }, entetesJson(s.jeton)) }, '{}');
      assert.strictEqual(p.code, 403, 'POST, Host « ' + hote + ' »');
    }
    const ok = await requete(s.port, '/veille.html', { headers: { Host: 'localhost:' + s.port } });
    assert.strictEqual(ok.code, 200);
  } finally { await s.fermer(); }
});

test('serveur de veille : la reponse d\'etat est la seule route GET d\'API et ne revele rien du dossier', async () => {
  const s = await lancer();
  try {
    const r = await requete(s.port, '/api/etat');
    assert.strictEqual(r.code, 200);
    const j = JSON.parse(r.corps.toString('utf8'));
    assert.deepStrictEqual(Object.keys(j).sort(), ['serveur', 'version']);
    for (const c of ['/api/autre', '/api/publier', '/api/envoi/preparer', '/api/annuler']) { assert.strictEqual((await requete(s.port, c)).code, 404, c); }
  } finally { await s.fermer(); }
});

test('API : un POST sans jeton, avec un mauvais jeton, d\'une autre origine ou sans JSON est refuse, et rien n\'est appele', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    const corps = json({ fichiers: [{ type: 'balayage', nom: '2026-09.md', texte: 'x' }] });
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, corps)).code, 403);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: entetesJson('0'.repeat(48)) }, corps)).code, 403);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: entetesJson('') }, corps)).code, 403);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: Object.assign({ Origin: 'https://evil.example.com' }, entetesJson(s.jeton)) }, corps)).code, 403);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: Object.assign({ Origin: 'null' }, entetesJson(s.jeton)) }, corps)).code, 403);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: { 'Content-Type': 'text/plain', 'X-Veille-Jeton': s.jeton } }, corps)).code, 415);
    assert.deepStrictEqual(f.appels, []);
  } finally { await s.fermer(); }
});

test('API : avec le bon jeton, la publication, l\'annulation et les lots sont transmis tels quels aux modules', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    const h = entetesJson(s.jeton);
    const fichiers = [{ type: 'balayage', nom: '2026-09.md', texte: 'x' }];
    const r = await requete(s.port, '/api/publier', { method: 'POST', headers: Object.assign({ Origin: 'http://127.0.0.1:' + s.port }, h) }, json({ fichiers }));
    assert.strictEqual(r.code, 200);
    assert.deepStrictEqual(JSON.parse(r.corps.toString('utf8')), { ok: true, vu: fichiers });
    assert.strictEqual((await requete(s.port, '/api/annuler', { method: 'POST', headers: h }, '{}')).code, 200);
    assert.strictEqual((await requete(s.port, '/api/envoi/preparer', { method: 'POST', headers: h }, json({ depuis: '2026-09-01' }))).code, 200);
    assert.strictEqual((await requete(s.port, '/api/envoi/marquer', { method: 'POST', headers: h }, '')).code, 200);
    assert.strictEqual((await requete(s.port, '/api/inconnue', { method: 'POST', headers: h }, '{}')).code, 404);
    assert.deepStrictEqual(f.appels.map((a) => a[0]), ['publier', 'annuler', 'preparer', 'marquer']);
    assert.strictEqual(f.appels[2][1], '2026-09-01');
  } finally { await s.fermer(); }
});

test('API : la liste des adresses est reservee au bon jeton, et la confirmation de remplacement d\'un mot n\'est transmise que si elle est explicite', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    assert.strictEqual((await requete(s.port, '/api/liens/lister', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/liens/lister')).code, 404, 'pas de GET');
    assert.deepStrictEqual(f.appels, []);
    const l = await requete(s.port, '/api/liens/lister', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.strictEqual(l.code, 200);
    assert.deepStrictEqual(JSON.parse(l.corps.toString('utf8')), { ok: true, liens: [], aujourdhui: '2026-10-07' });
    const h = entetesJson(s.jeton);
    await requete(s.port, '/api/publier', { method: 'POST', headers: h }, json({ fichiers: [], remplacerExistants: 'oui' }));
    await requete(s.port, '/api/publier', { method: 'POST', headers: h }, json({ fichiers: [] }));
    const pubs = f.appels.filter((a) => a[0] === 'publier');
    assert.deepStrictEqual(pubs.map((a) => a[2]), [{ remplacerExistants: true }, { remplacerExistants: false }]);
  } finally { await s.fermer(); }
});

test('API : « ouvrir le dossier » n\'utilise JAMAIS un chemin envoye par la requete', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    const r = await requete(s.port, '/api/envoi/ouvrir', { method: 'POST', headers: entetesJson(s.jeton) }, json({ dossier: 'C:\\Windows', chemin: 'C:\\', cible: '..\\..' }));
    assert.strictEqual(r.code, 200);
    assert.deepStrictEqual(f.appels, [['ouvrir', 'C:\\dossier-fixe\\A_envoyer_sur_GitHub']]);
  } finally { await s.fermer(); }
});

test('API : un corps trop gros ou un JSON invalide est refuse', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    const h = entetesJson(s.jeton);
    assert.strictEqual((await requete(s.port, '/api/publier', { method: 'POST', headers: h }, '{pas du json')).code, 400);
    let code = 0;
    try { code = (await requete(s.port, '/api/publier', { method: 'POST', headers: h }, '"' + 'x'.repeat(6 * 1024 * 1024 + 10) + '"')).code; } catch (e) { code = 413; /* connexion coupee par le serveur */ }
    assert.strictEqual(code, 413);
    assert.deepStrictEqual(f.appels, []);
  } finally { await s.fermer(); }
});

test('API : une erreur interne d\'un module est renvoyee proprement, sans arreter le serveur', async () => {
  const f = faux();
  f.depot.publier = () => { throw new Error('boum'); };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    const r = await requete(s.port, '/api/publier', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.strictEqual(r.code, 500);
    assert.strictEqual((await requete(s.port, '/api/etat')).code, 200);
  } finally { await s.fermer(); }
});

test('API GitHub : les routes sont transmises au module, le jeton ne ressort jamais, un module en erreur ne casse pas le serveur', async () => {
  const f = faux();
  const JETON = 'github_pat_' + 'A1b2C3d4E5'.repeat(4);
  const github = {
    etatConfig: () => ({ ok: true, configure: true, proprietaire: 'denis', depot: 'app', branche: 'main', jetonFin: JETON.slice(-4) }),
    ecrireConfig: (d) => { f.appels.push(['config', d.proprietaire]); return { ok: true, configure: true, jetonFin: String(d.jeton).slice(-4) }; },
    tester: async () => ({ ok: true, depot: 'denis/app' }),
    comparer: async (g) => { f.appels.push(['comparer', g]); return { ok: true, nbDifferents: 2 }; },
    envoyer: async (g, m) => { f.appels.push(['envoyer', g, m]); return { ok: true, nbFichiers: 2 }; }
  };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, github });
  try {
    const h = entetesJson(s.jeton);
    const config = await requete(s.port, '/api/github/config', { method: 'POST', headers: h }, json({ proprietaire: 'denis', depot: 'app', branche: 'main', jeton: JETON }));
    assert.strictEqual(config.code, 200);
    assert.ok(config.corps.toString('utf8').indexOf(JETON) === -1, 'le jeton ne doit jamais etre renvoye');
    assert.ok((await requete(s.port, '/api/github/etat', { method: 'POST', headers: h }, '{}')).corps.toString('utf8').indexOf(JETON) === -1);
    assert.deepStrictEqual(JSON.parse((await requete(s.port, '/api/github/tester', { method: 'POST', headers: h }, '{}')).corps.toString('utf8')), { ok: true, depot: 'denis/app' });
    assert.strictEqual((await requete(s.port, '/api/github/comparer', { method: 'POST', headers: h }, json({ groupes: ['cadre'] }))).code, 200);
    assert.strictEqual((await requete(s.port, '/api/github/envoyer', { method: 'POST', headers: h }, json({ groupes: ['lexique'], message: 'm' }))).code, 200);
    assert.deepStrictEqual(f.appels, [['config', 'denis'], ['comparer', ['cadre']], ['envoyer', ['lexique'], 'm']]);
    // sans jeton de page : refuse, rien n'est appele
    assert.strictEqual((await requete(s.port, '/api/github/envoyer', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual(f.appels.length, 3);
    // un module qui echoue (promesse rejetee) : 500 propre, le serveur continue
    github.envoyer = async () => { throw new Error('boum'); };
    assert.strictEqual((await requete(s.port, '/api/github/envoyer', { method: 'POST', headers: h }, '{}')).code, 500);
    assert.strictEqual((await requete(s.port, '/api/etat')).code, 200);
  } finally { await s.fermer(); }
});

test('serveur de veille : il n\'ecrit rien lui-meme (l\'ecriture est dans les modules a listes fermees) et n\'ouvre que la fenetre du navigateur', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'outils', 'serveur_veille.js'), 'utf8');
  assert.ok(!/writeFile|appendFile|createWriteStream|unlink|rmSync|rename|mkdir|execSync|(^|[^.\w])exec\(|execFile|fork\(|'push'/.test(src), 'aucune ecriture ni execution attendue');
  assert.strictEqual((src.match(/spawn\(/g) || []).length, 1);
});

test('lanceur : un fichier .bat distinct, sans toucher a « Mettre a jour la base »', () => {
  const dossier = path.join(__dirname, '..', 'outils');
  const bats = fs.readdirSync(dossier).filter((f) => /\.bat$/i.test(f));
  assert.ok(bats.indexOf('Lancer l\'outil de veille.bat') !== -1);
  assert.ok(bats.indexOf('Mettre a jour la base de l\'outil de veille.bat') !== -1);
  const bat = fs.readFileSync(path.join(dossier, 'Lancer l\'outil de veille.bat'), 'utf8');
  assert.match(bat, /serveur_veille\.js/);
  // jamais de tiret cadratin ni demi-cadratin (codes construits ici pour ne pas ecrire le caractere lui-meme)
  assert.ok(bat.indexOf(String.fromCharCode(0x2013)) === -1 && bat.indexOf(String.fromCharCode(0x2014)) === -1);
});

test('API : la liste des registres de Qui fait quoi est reservee au bon jeton et transmet le nom du registre', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    assert.strictEqual((await requete(s.port, '/api/territoire/lister', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/territoire/lister')).code, 404, 'pas de GET');
    assert.deepStrictEqual(f.appels, []);
    const l = await requete(s.port, '/api/territoire/lister', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ fichier: 'lieux' }));
    assert.strictEqual(l.code, 200);
    assert.deepStrictEqual(JSON.parse(l.corps.toString('utf8')), { ok: true, fichier: 'lieux' });
    assert.deepStrictEqual(f.appels, [['territoire', 'lieux']]);
  } finally { await s.fermer(); }
});

test('API : analyse d un lot et contenu du sas reserves au bon jeton, avec transmission du registre et du texte colle', async () => {
  const f = faux();
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir });
  try {
    assert.strictEqual((await requete(s.port, '/api/sas/analyser', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/sas/lister', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/sas/analyser')).code, 404, 'pas de GET');
    assert.deepStrictEqual(f.appels, []);
    const a = await requete(s.port, '/api/sas/analyser', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ fichier: 'lieux', texte: 'a | b' }));
    assert.strictEqual(a.code, 200);
    const l = await requete(s.port, '/api/sas/lister', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ fichier: 'employeurs' }));
    assert.strictEqual(l.code, 200);
    assert.deepStrictEqual(f.appels, [['analyser', 'lieux', 'a | b'], ['sas', 'employeurs']]);
  } finally { await s.fermer(); }
});

test('API : la liste et la lecture des fiches du cadre sont reservees au bon jeton et transmettent le rayon et l\'identifiant', async () => {
  const appels = [];
  const depot = { listerFiches: () => { appels.push(['lister']); return { ok: true, fiches: [] }; }, lireFiche: (r, i) => { appels.push(['lire', r, i]); return { ok: true, rayon: r, id: i }; } };
  const s = await lancer({ depot, envoi: faux().envoi, ouvrir: () => {} });
  try {
    for (const chemin of ['/api/fiches/lister', '/api/fiches/lire']) {
      assert.strictEqual((await requete(s.port, chemin, { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
      assert.strictEqual((await requete(s.port, chemin)).code, 404, 'pas de GET');
    }
    assert.deepStrictEqual(appels, []);
    assert.strictEqual((await requete(s.port, '/api/fiches/lister', { method: 'POST', headers: entetesJson(s.jeton) }, '{}')).code, 200);
    const l = await requete(s.port, '/api/fiches/lire', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ rayon: 'emploi', id: 'emploi-cesu' }));
    assert.deepStrictEqual(JSON.parse(l.corps.toString('utf8')), { ok: true, rayon: 'emploi', id: 'emploi-cesu' });
    assert.deepStrictEqual(appels, [['lister'], ['lire', 'emploi', 'emploi-cesu']]);
  } finally { await s.fermer(); }
});

test('API : la liste des mots du Lexique et les controles d\'un mot sont reserves au bon jeton et transmettent le mot', async () => {
  const appels = [];
  const depot = { listerMots: () => { appels.push(['lister']); return { ok: true, mots: [] }; }, verifierMotLexique: (d) => { appels.push(['verifier', d.mot.id, d.nouveau]); return { ok: true, erreurs: [], avertissements: [], modifies: [] }; }, listerListe: () => { appels.push(['liste']); return { ok: true, lignes: [] }; }, idees: () => { appels.push(['idees']); return { ok: true, idees: [] }; }, chercherMot: (d) => { appels.push(['chercher', d.mot]); return { ok: true, exact: null }; }, proposerMot: (d) => { appels.push(['proposer', d.mot]); return { ok: true, id: 'x', titreDeTri: 'X' }; } };
  const s = await lancer({ depot, envoi: faux().envoi, ouvrir: () => {} });
  try {
    for (const chemin of ['/api/lexique/lister', '/api/lexique/verifier', '/api/lexique/liste', '/api/lexique/idees', '/api/lexique/chercher', '/api/lexique/proposer']) {
      assert.strictEqual((await requete(s.port, chemin, { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
      assert.strictEqual((await requete(s.port, chemin)).code, 404, 'pas de GET');
    }
    assert.deepStrictEqual(appels, []);
    assert.strictEqual((await requete(s.port, '/api/lexique/lister', { method: 'POST', headers: entetesJson(s.jeton) }, '{}')).code, 200);
    assert.strictEqual((await requete(s.port, '/api/lexique/verifier', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ mot: { id: 'cdi' }, nouveau: false }))).code, 200);
    for (const c of ['/api/lexique/liste', '/api/lexique/idees']) { assert.strictEqual((await requete(s.port, c, { method: 'POST', headers: entetesJson(s.jeton) }, '{}')).code, 200); }
    assert.strictEqual((await requete(s.port, '/api/lexique/chercher', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ mot: 'forfait jours' }))).code, 200);
    assert.strictEqual((await requete(s.port, '/api/lexique/proposer', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ mot: 'Forfait jours' }))).code, 200);
    assert.deepStrictEqual(appels, [['lister'], ['verifier', 'cdi', false], ['liste'], ['idees'], ['chercher', 'forfait jours'], ['proposer', 'Forfait jours']]);
  } finally { await s.fermer(); }
});

test('API : l\'historique des modifications est reserve au bon jeton', async () => {
  const appels = [];
  const depot = { listerHistorique: () => { appels.push(['histo']); return { ok: true, entrees: [] }; } };
  const s = await lancer({ depot, envoi: faux().envoi, ouvrir: () => {} });
  try {
    assert.strictEqual((await requete(s.port, '/api/fiches/historique', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/fiches/historique')).code, 404);
    assert.deepStrictEqual(appels, []);
    const l = await requete(s.port, '/api/fiches/historique', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.strictEqual(l.code, 200);
    assert.deepStrictEqual(appels, [['histo']]);
  } finally { await s.fermer(); }
});

test('API : la liste et la lecture des fichiers de chiffres sont reservees au bon jeton', async () => {
  const appels = [];
  const depot = { listerChiffres: () => { appels.push(['lister']); return { ok: true, fichiers: [] }; }, lireChiffres: (f) => { appels.push(['lire', f]); return { ok: true, fichier: f }; } };
  const s = await lancer({ depot, envoi: faux().envoi, ouvrir: () => {} });
  try {
    for (const chemin of ['/api/chiffres/lister', '/api/chiffres/lire']) {
      assert.strictEqual((await requete(s.port, chemin, { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
      assert.strictEqual((await requete(s.port, chemin)).code, 404);
    }
    assert.deepStrictEqual(appels, []);
    assert.strictEqual((await requete(s.port, '/api/chiffres/lister', { method: 'POST', headers: entetesJson(s.jeton) }, '{}')).code, 200);
    const l = await requete(s.port, '/api/chiffres/lire', { method: 'POST', headers: entetesJson(s.jeton) }, JSON.stringify({ fichier: '2026-06.md' }));
    assert.deepStrictEqual(JSON.parse(l.corps.toString('utf8')), { ok: true, fichier: '2026-06.md' });
    assert.deepStrictEqual(appels, [['lister'], ['lire', '2026-06.md']]);
  } finally { await s.fermer(); }
});

test('API : « retrouver le passage » est reservee au bon jeton, ne lit que des pages https publiques et rend un verdict par ligne', async () => {
  const f = faux();
  const demandes = [];
  const texte = 'Le titre de séjour doit être renouvelé deux mois avant son expiration. ' + 'Beaucoup de texte utile pour la personne qui cherche un emploi. '.repeat(8);
  const fetchControle = (url) => { demandes.push(url); return Promise.resolve(new Response('<html><body><p>' + texte + '</p></body></html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } })); };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, fetchControle, resoudreControle: () => Promise.resolve([{ address: '93.184.216.34' }]) });
  try {
    const corps = json({ lignes: [{ id: 'fiche-a', adresse: 'https://exemple.gouv.fr/page', passage: 'Le titre de séjour doit être renouvelé deux mois avant son expiration' }, { id: 'fiche-b', adresse: 'http://exemple.gouv.fr/page', passage: 'Le titre de séjour doit être renouvelé deux mois avant son expiration' }] });
    assert.strictEqual((await requete(s.port, '/api/preuve/verifier', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, corps)).code, 403);
    assert.deepStrictEqual(demandes, [], 'aucune page ouverte sans jeton');
    const r = await requete(s.port, '/api/preuve/verifier', { method: 'POST', headers: entetesJson(s.jeton) }, corps);
    assert.strictEqual(r.code, 200);
    const v = JSON.parse(r.corps.toString('utf8'));
    assert.deepStrictEqual(v.resultats.map((x) => [x.id, x.verdict]), [['fiche-a', 'retrouve'], ['fiche-b', 'non-lisible']]);
    assert.deepStrictEqual(demandes, ['https://exemple.gouv.fr/page'], 'l\'adresse http n\'est jamais ouverte');
  } finally { await s.fermer(); }
});

test('API : les dates de dernier passage sont reservees au bon jeton et passent par le seul module des passages', async () => {
  const f = faux();
  const appels = [];
  const passages = { lire: () => { appels.push(['lire']); return { ok: true, passages: { veille: '2026-10-30' } }; }, noter: (d) => { appels.push(['noter', d]); return { ok: true, passages: d.passages, notes: 1 }; } };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, passages });
  try {
    assert.strictEqual((await requete(s.port, '/api/passages/lire', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.deepStrictEqual(appels, [], 'rien sans jeton');
    const l = await requete(s.port, '/api/passages/lire', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.deepStrictEqual(JSON.parse(l.corps.toString('utf8')).passages, { veille: '2026-10-30' });
    const n = await requete(s.port, '/api/passages/noter', { method: 'POST', headers: entetesJson(s.jeton) }, json({ passages: { mois: '2026-10-31' } }));
    assert.strictEqual(JSON.parse(n.corps.toString('utf8')).notes, 1);
    assert.deepStrictEqual(appels, [['lire'], ['noter', { passages: { mois: '2026-10-31' } }]]);
  } finally { await s.fermer(); }
});

test('API : les taches programmees sont reservees au bon jeton et passent par le seul module des taches', async () => {
  const f = faux();
  const appels = [];
  const taches = { lire: () => { appels.push(['lire']); return { ok: true, taches: [] }; }, agir: (d) => { appels.push(['agir', d]); return { ok: true, taches: [] }; } };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, taches });
  try {
    assert.strictEqual((await requete(s.port, '/api/taches/lire', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.strictEqual((await requete(s.port, '/api/taches/agir', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.deepStrictEqual(appels, [], 'rien sans jeton');
    const l = await requete(s.port, '/api/taches/lire', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.strictEqual(JSON.parse(l.corps.toString('utf8')).ok, true);
    await requete(s.port, '/api/taches/agir', { method: 'POST', headers: entetesJson(s.jeton) }, json({ op: 'fait', id: 'smic-annonce' }));
    assert.deepStrictEqual(appels, [['lire'], ['agir', { op: 'fait', id: 'smic-annonce' }]]);
  } finally { await s.fermer(); }
});

test('serveur de veille : un bandeau demande de relancer l\'outil quand son code a changé depuis le lancement (consigne 623)', async () => {
  const s = await lancer({ codePerime: () => true });
  try {
    const t = (await requete(s.port, '/veille.html')).corps.toString('utf8');
    assert.ok(t.indexOf('mis à jour depuis que vous l') !== -1, 'bandeau présent');
    assert.ok(t.indexOf('<body><div class="note warn" role="alert"') !== -1, 'bandeau placé dans la vraie balise body, pas dans le commentaire de l\'en-tête');
  } finally { await s.fermer(); }
  const s2 = await lancer({ codePerime: () => false });
  try { assert.ok((await requete(s2.port, '/veille.html')).corps.toString('utf8').indexOf('mis à jour depuis que vous l') === -1, 'pas de bandeau sinon'); } finally { await s2.fermer(); }
});

test('API : la fin de parcours est reservee au bon jeton et passe par le seul module de lecture', async () => {
  const f = faux();
  const appels = [];
  const fin = { etat: () => { appels.push('etat'); return { ok: true, recentes: { 'budget-ass': '2026-12-03' }, aJour: true }; } };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, fin });
  try {
    assert.strictEqual((await requete(s.port, '/api/fin/etat', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.deepStrictEqual(appels, [], 'rien sans jeton');
    const r = await requete(s.port, '/api/fin/etat', { method: 'POST', headers: entetesJson(s.jeton) }, '{}');
    assert.deepStrictEqual(JSON.parse(r.corps.toString('utf8')).recentes, { 'budget-ass': '2026-12-03' });
    assert.deepStrictEqual(appels, ['etat']);
  } finally { await s.fermer(); }
});

test('API : « Lire cette page » est reservee au bon jeton et ouvre une seule page par demande', async () => {
  const f = faux();
  const demandes = [];
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, resoudreControle: () => Promise.resolve([{ address: '93.184.216.34' }]), fetchControle: (u) => { demandes.push(u); return Promise.resolve(new Response('<html><head><title>T</title></head><body><p>' + 'Un texte assez long pour être lu par l\'outil, avec des informations utiles. '.repeat(10) + '</p></body></html>', { status: 200, headers: { 'content-type': 'text/html' } })); } });
  try {
    assert.strictEqual((await requete(s.port, '/api/page/lire', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, json({ adresse: 'https://a.gouv.fr/p' }))).code, 403);
    assert.deepStrictEqual(demandes, [], 'rien sans jeton');
    const r = await requete(s.port, '/api/page/lire', { method: 'POST', headers: entetesJson(s.jeton) }, json({ adresse: 'https://a.gouv.fr/p' }));
    const v = JSON.parse(r.corps.toString('utf8'));
    assert.strictEqual(v.etat, 'lue'); assert.deepStrictEqual(demandes, ['https://a.gouv.fr/p']);
  } finally { await s.fermer(); }
});

test('API : « Lire le Journal officiel » est reserve au bon jeton et ne contacte que le serveur des donnees ouvertes', async () => {
  const f = faux();
  const demandes = [];
  const fetchJorf = (u) => { demandes.push(u); return Promise.resolve(new Response('', { status: 503 })); };
  const s = await lancer({ depot: f.depot, envoi: f.envoi, ouvrir: f.ouvrir, fetchJorf });
  try {
    assert.strictEqual((await requete(s.port, '/api/jorf/lire', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, '{}')).code, 403);
    assert.deepStrictEqual(demandes, [], 'rien sans jeton');
    const r = await requete(s.port, '/api/jorf/lire', { method: 'POST', headers: entetesJson(s.jeton) }, json({ jours: 7, adresse: 'https://autre.exemple/' }));
    assert.strictEqual(JSON.parse(r.corps.toString('utf8')).ok, false);
    assert.deepStrictEqual(demandes, ['https://echanges.dila.gouv.fr/OPENDATA/JORF/'], 'l\'adresse ne vient jamais de la requete');
  } finally { await s.fermer(); }
});
