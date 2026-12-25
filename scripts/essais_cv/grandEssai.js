// Lance le grand essai des modèles avec plusieurs ouvriers, l'un après l'autre : pages de départ (3 longueurs de CV), puis chaque réglage.
const cp = require('child_process'), fs = require('fs'); const ICI = __dirname.replace(/\\/g, '/'); const SP = (process.env.CV_ESSAIS || require('path').join(require('os').tmpdir(), 'essais_cv')).replace(/\\/g, '/');
const OUV = +(process.argv[2] || 6);
const taches = [];
// 1) pages de départ, rapides : chaque modèle, chaque format, trois longueurs de CV
for (const profil of ['court', 'charge', 'moyen']) for (const f of ['une', 'complet', 'a5portrait', 'a5paysage']) taches.push({ args: [profil, '0', '1', f, '', '-1'], nom: 'depart-' + profil + '-' + f });
// 2) chaque réglage sur chaque modèle, découpé en lots
for (const f of ['une', 'complet', 'a5portrait', 'a5paysage']) { const n = f === 'une' || f === 'complet' ? 8 : 2; for (let i = 0; i < n; i++) taches.push({ args: ['moyen', String(i), String(n), f], nom: 'reglages-' + f + '-' + i, sortie: 'reglages' }); }
fs.mkdirSync(SP + '/cv/logs', { recursive: true });
let suivant = 0;
const lancer = () => {
  if (suivant >= taches.length) return;
  const t = taches[suivant++]; const log = fs.openSync(SP + '/cv/logs/' + t.nom + '.log', 'a'); const t0 = Date.now();
  const env = Object.assign({}, process.env, { SORTIE: t.sortie ? '' : '_depart' });
  const c = cp.spawn(process.execPath, [ICI + '/essaiModeles.js', ...t.args], { env, stdio: ['ignore', log, log] });
  c.on('exit', (code) => { fs.appendFileSync(SP + '/cv/logs/fin.txt', t.nom + ' ' + code + ' ' + Math.round((Date.now() - t0) / 1000) + 's\n'); lancer(); });
};
for (let i = 0; i < OUV; i++) lancer();
