/* Écrit (ou met à jour) l'entrée d'UNE vidéo dans data/resumesVideos.js, le fichier unique des résumés lus sous les vidéos (consignes 687 à 689).
   Source : le scénario de la vidéo. Rien n'est écrit deux fois :
   - essentiel (une phrase) et cleApp (la clé de la vidéo dans l'application) : champs du scénario ;
   - pour chaque bloc : cle (accroche de deux à quatre mots), sous_titre (la ligne du point), voix (le texte de la synthèse, ou `synthese` si le texte écrit doit différer de celui qui est dit) ;
   - t (l'instant du passage dans la vidéo) : timeline.json, le même départ que les sous-titres.
   Utilisation : `node fabriquer.js <id>` (à la fin de l'assemblage) ou `node fabriquer.js <id> resume` (sans refaire le film). */
const fs = require('fs'), path = require('path');
const FICHIER = path.join(__dirname, '..', '..', '..', 'data', 'resumesVideos.js');
// Ce que dit la voix peut être écrit autrement pour la prononciation ; à l'écrit, on remet l'écriture normale.
const ECRITURE = [[/contrôle et V/g, 'Ctrl + V']];
const ENTETE = '/* Résumés lus sous les vidéos (consignes 687 à 689) : l\'essentiel en une phrase, puis un point par passage (accroche, ligne, synthèse, instant dans la vidéo).\n' +
  '   FICHIER ÉCRIT PAR docs/video_presentation/court/resume.js à chaque tournage, à partir du scénario de la vidéo : ne pas le modifier à la main, modifier le scénario puis relancer `node fabriquer.js <id> resume`. */\n';

function ecrireTexte(t) { return ECRITURE.reduce((a, [re, par]) => a.replace(re, par), String(t)); }

function construire(sc, tl) {
  if (!sc.cleApp) { return null; }
  const t0 = tl.tDebut;
  const points = sc.blocs.map((b) => {
    if (!b.cle) { throw new Error('bloc ' + b.id + ' sans accroche (champ cle)'); }
    if (tl.depart[b.id] == null) { throw new Error('bloc ' + b.id + ' absent de la timeline'); }
    return { t: Math.round((tl.depart[b.id] - t0) * 10) / 10, cle: b.cle, ligne: b.sous_titre, synthese: ecrireTexte(b.synthese || b.voix) };
  });
  if (!sc.essentiel) { throw new Error('scénario sans phrase d\'essentiel (champ essentiel)'); }
  const e = { essentiel: sc.essentiel };
  if (sc.etapes) { e.etapes = true; }
  e.duree = Math.round((tl.fin - t0) * 10) / 10;   // durée du film : sert à placer les repères sur la frise sous la vidéo
  e.points = points;
  return e;
}

function lire() {
  if (!fs.existsSync(FICHIER)) { return {}; }
  delete require.cache[require.resolve(FICHIER)];
  return require(FICHIER).RESUMES_VIDEOS || {};
}

function ecrire(sc, tl) {
  const e = construire(sc, tl);
  if (!e) { console.log('résumé : pas de cleApp dans ce scénario, rien écrit'); return false; }
  const tout = lire();
  tout[sc.cleApp] = e;
  const triee = {}; Object.keys(tout).sort().forEach((k) => { triee[k] = tout[k]; });
  const corps = ENTETE + '(function (racine) {\n  \'use strict\';\n  var RESUMES_VIDEOS = ' + JSON.stringify(triee, null, 2).replace(/\n/g, '\n  ') + ';\n' +
    '  racine.RESUMES_VIDEOS = RESUMES_VIDEOS;\n  if (typeof module !== \'undefined\' && module.exports) { module.exports = { RESUMES_VIDEOS: RESUMES_VIDEOS }; }\n' +
    '})(typeof window !== \'undefined\' ? window : (typeof globalThis !== \'undefined\' ? globalThis : this));\n';
  fs.writeFileSync(FICHIER, corps, 'utf8');
  console.log('résumé écrit : ' + sc.cleApp + ' (' + e.points.length + ' points) dans data/resumesVideos.js');
  return true;
}

module.exports = { construire, ecrire, FICHIER };
