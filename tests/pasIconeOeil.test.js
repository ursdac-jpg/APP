/* Garde-fou : aucune icône d'œil dans l'application (décision de Denis, 06/12/2026 : « toutes les icônes avec l'œil, je ne suis pas favorable »).
   Même famille de règles que « pas de visage » : prendre un objet ou un symbole concret (jumelles, curseur, bouclier, filtre...). Cherche la classe bi-eye (et ses variantes) et l'émoji œil dans tout le code de l'application. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const RACINE = path.join(__dirname, '..');
const DOSSIERS = ['js', 'modules', 'data', 'css'];
const FICHIERS = ['index.html'];
function lister(dossier, sortie) {
  fs.readdirSync(dossier, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) { lister(p, sortie); } else if (/\.(js|css|html)$/.test(e.name)) { sortie.push(p); }
  });
  return sortie;
}
test('aucune icône d’œil dans le code de l’application', () => {
  const fichiers = FICHIERS.map((f) => path.join(RACINE, f)).filter((f) => fs.existsSync(f));
  DOSSIERS.forEach((d) => { const p = path.join(RACINE, d); if (fs.existsSync(p)) { lister(p, fichiers); } });
  const fautifs = [];
  fichiers.forEach((f) => {
    const t = fs.readFileSync(f, 'utf8');
    if (/bi-eye|\u{1F441}|&#128065;|&#x1F441;/u.test(t)) { fautifs.push(path.relative(RACINE, f)); }
  });
  assert.deepStrictEqual(fautifs, [], 'icône d’œil trouvée dans : ' + fautifs.join(', '));
});
