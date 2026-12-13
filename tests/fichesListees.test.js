// Garde (13/12/2026) : une fiche active doit figurer dans la liste de son rayon (README) et ses sources au registre des liens
// vérifiés, sinon elle ne s'affiche pas dans le rayon ou ses sources ne sont pas cliquables. Trois fiches ont été dans ce cas.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre');
const lire = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

test('Chaque fiche active est listée dans son rayon et ses sources ont un lien vérifié', () => {
  const registre = new Set(lire(path.join(base, 'liens-verifies.txt')).split('\n').map((l) => l.split('|')[0].trim()));
  const oublis = [];
  const contenu = path.join(base, 'contenu');
  for (const rayon of fs.readdirSync(contenu)) {
    const readme = path.join(contenu, rayon, 'README.md');
    if (!fs.existsSync(readme)) { continue; }
    const liste = lire(readme);
    for (const nom of fs.readdirSync(path.join(contenu, rayon))) {
      if (!nom.endsWith('.md') || nom.endsWith('collecte.md') || nom === 'README.md') { continue; }
      const texte = lire(path.join(contenu, rayon, nom));
      const entete = texte.startsWith('---') ? texte.split('---')[1] : '';
      if (entete.indexOf('statut: actif') === -1) { continue; }
      const id = nom.slice(0, -3);
      if (liste.indexOf('| `' + id + '` |') === -1) { oublis.push(id + ' : absente de la liste du rayon'); }
      const bloc = entete.match(/^sources:\n((?:[ \t]+-.*\n)+)/m);
      for (const m of (bloc ? bloc[1].matchAll(/-\s+"?([\w-]+)/g) : [])) {
        if (!registre.has(m[1])) { oublis.push(id + ' : source « ' + m[1] + ' » sans lien vérifié'); }
      }
    }
  }
  assert.deepStrictEqual(oublis, []);
});
