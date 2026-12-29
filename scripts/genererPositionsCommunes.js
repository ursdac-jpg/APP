// Position des communes (centre), pour la rubrique des employeurs des départements voisins (consigne 1191).
// Usage, depuis la racine : node scripts/genererPositionsCommunes.js
// Prend toutes les communes du 24 et du 87, et les communes voisines à 20 km au plus (voisins-communes.json). Aucune donnée personnelle envoyée.
// Source : API Géo (geo.api.gouv.fr), Code Officiel Géographique, Licence Ouverte 2.0.
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..');
const voisines = new Set(JSON.parse(fs.readFileSync(path.join(racine, 'outils/verification/communes-sans-employeur/voisins-communes.json'), 'utf8')).map((c) => c.code));
const sortie = path.join(racine, 'modules/mon-territoire/contenu/positions-communes.txt');

(async () => {
  const lignes = [];
  for (const d of ['16', '17', '19', '23', '24', '33', '36', '46', '47', '86', '87']) {
    const r = await fetch('https://geo.api.gouv.fr/departements/' + d + '/communes?fields=nom,code,centre,codesPostaux');
    if (!r.ok) { throw new Error('API Géo ' + d + ' : ' + r.status); }
    for (const c of await r.json()) {
      if (d !== '24' && d !== '87' && !voisines.has(c.code)) { continue; }
      const [lon, lat] = c.centre.coordinates;
      lignes.push([c.code, c.nom, c.codesPostaux.join(' '), lat.toFixed(4), lon.toFixed(4)].join(' | '));
    }
  }
  lignes.sort();
  const jour = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(sortie, [
    '# Position (centre) des communes du 24, du 87 et des communes voisines à 20 km au plus. Fichier produit par scripts/genererPositionsCommunes.js : ne pas écrire à la main.',
    '# Source : API Géo (geo.api.gouv.fr), Code Officiel Géographique, Licence Ouverte 2.0. Relevé du ' + jour + '.',
    '# code INSEE | commune | codes postaux | latitude | longitude'
  ].concat(lignes).join('\n') + '\n', 'utf8');
  console.log(lignes.length + ' communes écrites');
})();
