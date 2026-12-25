/* ============================================================
   modules/cv-core/filetInventions.js
   ------------------------------------------------------------
   Filet contre ce que l'assistant ajoute de lui-même (consigne 1001, 19/12/2026). La consigne envoyée l'interdit déjà (prompts/cv.md,
   « Savoirs habituels du métier »), mais un essai a montré qu'elle n'est pas toujours suivie : le code vérifie donc à la réception.

   - filetEcarterSavoirs(liste, savoirsDuMetier, preuves, texteDe) : retire d'une liste (points forts, compétences à valoriser) les éléments
     qui reprennent un savoir habituel du métier que la personne n'a montré nulle part. Retourne { gardes, ecartes }.
   - filetDurees(textes) : les durées en années écrites par l'assistant (« cinq années d'expérience »), à faire vérifier. L'application ne
     connaît que les années des dates : elle ne corrige jamais, elle signale.
   Fonctions pures, sans accès au dossier.
   ============================================================ */

var FILET_MOTS_VIDES = ['des', 'les', 'aux', 'pour', 'par', 'sur', 'une', 'avec', 'dans', 'son', 'ses', 'leur', 'notion', 'connaissance', 'base', 'regle', 'technique', 'methode', 'principe', 'geste'];

// « Encaisser » montre « encaissement », « nettoyer » montre « nettoyage » : le verbe et le nom se comparent sur leur début commun.
function _filetRadical(mot) {
  var r = mot.replace(/(ement|ment|ation|age|ee|er|ir|e)$/, '');
  return (r.length >= 4 ? r : mot).replace(/([a-z])\1$/, '$1');
}

function _filetMots(texte) {
  // Les preuves arrivent en JSON : sans ce remplacement, « \nEncaisser » se lit « nencaisser ».
  return String(texte || '').replace(/\\[nrt]/g, ' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z]+/)
    .map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, '') : m; })
    .filter(function (m) { return m.length >= 3 && FILET_MOTS_VIDES.indexOf(m) === -1; })
    .map(_filetRadical);
}

function filetEcarterSavoirs(liste, savoirsDuMetier, preuves, texteDe) {
  var lire = texteDe || function (x) { return x; };
  var montres = {};
  _filetMots((preuves || []).join(' ')).forEach(function (m) { montres[m] = true; });
  // Un savoir du métier compte seulement s'il n'est montré nulle part (tous ses mots absents des preuves, ou une partie).
  var nonMontres = (savoirsDuMetier || []).map(_filetMots).filter(function (mots) {
    return mots.length && !mots.every(function (m) { return montres[m]; });
  });
  var gardes = [], ecartes = [];
  (liste || []).forEach(function (element) {
    var dedans = {};
    _filetMots(lire(element)).forEach(function (m) { dedans[m] = true; });
    var repris = nonMontres.some(function (mots) { return mots.every(function (m) { return dedans[m]; }); });
    (repris ? ecartes : gardes).push(element);
  });
  return { gardes: gardes, ecartes: ecartes };
}

function filetDurees(textes, preuves) {
  // Une durée que la personne a elle-même écrite n'a pas à être vérifiée.
  var ecrit = (preuves || []).join(' ').toLowerCase().replace(/\s+/g, ' ');
  var motif = /(^|[^a-zà-ÿ0-9])((?:\d{1,2}|une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|vingt|trente)\s+(?:ans|années?|an)(?:\s+d[’'](?:expérience|ancienneté|exercice))?)(?![a-zà-ÿ])/gi;
  var vues = {}, sortie = [];
  (textes || []).forEach(function (texte) {
    var t = String(texte || ''), trouve;
    motif.lastIndex = 0;
    while ((trouve = motif.exec(t)) !== null) {
      var avant = t.slice(Math.max(0, trouve.index + trouve[1].length - 30), trouve.index + trouve[1].length).toLowerCase();
      // Un âge (« des enfants de 3 ans ») ou un projet (« dans deux ans ») n'est pas une durée d'expérience.
      if (/(âgée?s?\s+de|enfants?\s+(de\s+)?|moins\s+de|jusqu.à|de\s+\d+\s+à|\bdans)\s*$/.test(avant)) { continue; }
      var phrase = trouve[2].replace(/\s+/g, ' ');
      if (ecrit.indexOf(phrase.toLowerCase().replace(/\s+d[’'].*$/, '')) !== -1) { continue; }
      if (!vues[phrase.toLowerCase()]) { vues[phrase.toLowerCase()] = true; sortie.push(phrase); }
    }
  });
  return sortie;
}

// Accords au masculin écrits à la première personne (« m’a amené », « je suis motivé ») : à signaler seulement quand la personne n'a choisi ni Madame ni Monsieur.
function filetAccordsMasculins(texte) {
  var t = String(texte || '');
  var motifs = [
    /m[’'](?:a|ont|avait|avaient) (?:amené|conduit|formé|familiarisé|préparé|habitué|sensibilisé|confronté|poussé|motivé|encouragé|initié|rendu attentif)(?![a-zà-ÿ])/gi,
    /(?:je suis|je me suis|j[’']ai été|je serais|je serai) (?:(?:très|particulièrement|aussi|également|toujours) )?(?:[a-zà-ÿ]+é|prêt|intéressé|convaincu|heureux|ravi|attentif|rigoureux|sérieux|investi)(?![a-zà-ÿ(·-]|\.e)/gi,
    /(?:^|[.!?"\n]\s*)(?:Habitué|Motivé|Passionné|Formé|Attentif|Rigoureux|Diplômé|Organisé|Investi)(?![a-zà-ÿ(·-]|\.e)/g
  ];
  var sortie = [];
  motifs.forEach(function (motif) {
    (t.match(motif) || []).forEach(function (m) {
      var phrase = m.replace(/^[.!?"\n]\s*/, '');
      if (sortie.indexOf(phrase) === -1) { sortie.push(phrase); }
    });
  });
  return sortie.slice(0, 3);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { filetEcarterSavoirs: filetEcarterSavoirs, filetDurees: filetDurees, filetAccordsMasculins: filetAccordsMasculins };
}
