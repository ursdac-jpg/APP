/* Lanceur du protocole de test des parcours : node scripts/parcours/protocole/lancer.js creerAssistant [largeur]
   Écrit le journal dans scripts/parcours/protocole/sorties/<nom>.json et affiche les ÉCARTS. */
const fs = require('fs');
const path = require('path');
const { Journal, ouvrirPage, pilote } = require('./outils.js');
(async () => {
  const nom = process.argv[2];
  const largeur = Number(process.argv[3]) || 1280;
  if (!nom) { console.log('Parcours disponibles : ' + fs.readdirSync(__dirname).filter((f) => /\.js$/.test(f) && !/^(lancer|outils)\.js$/.test(f)).map((f) => f.replace('.js', '')).join(', ')); return; }
  const parcours = require('./' + nom + '.js');
  if (typeof parcours.jouer !== 'function') { console.log('« ' + nom + ' » est une aide appelée par les autres parcours (par exemple avec REPRISE=1 devant reprendreVoie1), pas un parcours à lancer seul.'); return; }
  const j = new Journal(nom);
  const { b, p, erreurs } = await ouvrirPage(largeur);
  const a = pilote(p, j);
  // PAYSAGE=1 : téléphone tourné en paysage (812 x 375), même navigateur de test, même écran tactile (recette finale, axe 3).
  if (process.env.PAYSAGE === '1') { await p.setViewportSize({ width: 812, height: 375 }); await p.waitForTimeout(600); }
  try { await parcours.jouer(a, j); } catch (e) { j.ko('ARRÊT du protocole : ' + e.message.slice(0, 300)); }
  erreurs.forEach((x) => j.ko('erreur navigateur : ' + x));
  // SORTIE_DIR : dossier de sortie au choix (recette finale, scripts/recette/lancerRecette.js) ; THEME=sombre ajoute « _sombre » au nom du fichier.
  const dossier = process.env.SORTIE_DIR || path.join(__dirname, 'sorties');
  fs.mkdirSync(dossier, { recursive: true });
  fs.writeFileSync(path.join(dossier, nom + '_' + largeur + (process.env.THEME === 'sombre' ? '_sombre' : '') + '.json'), JSON.stringify({ nom, largeur, theme: process.env.THEME === 'sombre' ? 'sombre' : 'clair', lignes: j.lignes, ecrans: j.ecrans }, null, 1));
  console.log('\n' + nom + ' (' + largeur + ' px) : ' + j.ecrans.length + ' écrans contrôlés, ' + j.lignes.filter((l) => l.n === 'ECART').length + ' écart(s)');
  j.lignes.filter((l) => l.n !== 'ECART').forEach((l) => console.log('  ' + l.n + ' : ' + l.t));
  await b.close();
})();
