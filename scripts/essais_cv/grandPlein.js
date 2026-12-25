// CV complet (photo, formations, langues...) : page de départ et textes cachés, sur tous les modèles, les quatre formats, l'un après l'autre.
const cp = require('child_process'), fs = require('fs'); const ICI = __dirname.replace(/\\/g, '/'); const SP = (process.env.CV_ESSAIS || require('path').join(require('os').tmpdir(), 'essais_cv')).replace(/\\/g, '/');
fs.mkdirSync(SP + '/cv/logs', { recursive: true });
for (const [script, sortie] of [['essaiModeles.js', '_depart'], ['essaiCaches.js', '_cache']]) for (const f of ['une', 'complet', 'a5portrait', 'a5paysage']) {
  const r = cp.spawnSync(process.execPath, [ICI + '/' + script, 'plein', '0', '1', f, '', '-1'], { cwd: ICI, encoding: 'utf8', maxBuffer: 1e8, env: Object.assign({}, process.env, { SORTIE: sortie }) });
  fs.writeFileSync(SP + '/cv/logs/plein-' + f + sortie + '.log', (r.stdout || '') + (r.stderr || ''));
  console.log(script, f, 'fini', r.status, (r.stdout || '').trim().split('\n').length + ' lignes');
}
