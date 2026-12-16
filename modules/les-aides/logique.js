/* Page « Les aides » : choix et recherche, sans affichage (testé par tests/lesAides.test.js).
   L’index des fiches (data/indexFichesCadre.js) est généré depuis les fiches ; les réglages sont dans data/aides.js. */
var LES_AIDES_MOTS_VIDES = ['les', 'des', 'une', 'pour', 'mon', 'mes', 'ma', 'plus', 'pas', 'avec', 'sans', 'aux', 'dans', 'que', 'qui', 'est', 'suis', 'veux', 'besoin', 'aide', 'aides', 'payer', 'trouver', 'faire', 'cherche'];

function lesAidesNormaliser(texte) {
  return String(texte || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// La liste des aides : fiches au format d’aide (ajoutées toutes seules) + anciennes fiches désignées. Une aide d’un autre département que le vôtre n’est pas proposée.
function lesAidesListe(index, reglages, departement) {
  var anciennes = {};
  (reglages.AIDES_FICHES_ANCIENNES || []).forEach(function (id) { anciennes[id] = true; });
  return (index || []).filter(function (f) {
    if (!f.aide && !anciennes[f.id]) { return false; }
    if (departement && (f.territoire === '24' || f.territoire === '87') && f.territoire !== departement) { return false; }
    return true;
  }).map(function (f) {
    var rayon = reglages.AIDES_SITUATION_DU_RAYON[f.rayon];
    return {
      id: f.id, rayon: f.rayon, titre: f.titre, quoi: f.pour_qui || '', tags: f.tags || [],
      situations: reglages.AIDES_SITUATIONS_PAR_FICHE[f.id] || (rayon ? [rayon] : []),
      abandonnee: /^Abandonné : /.test(f.titre)
    };
  });
}

// Un mot tapé et ses voisins de tous les jours (« essence » vaut aussi « carburant »).
function _lesAidesVariantes(mot, synonymes) {
  var sorties = [mot];
  (synonymes || []).forEach(function (groupe) {
    if (groupe.indexOf(mot) !== -1) { sorties = sorties.concat(groupe); }
  });
  return sorties;
}

// Un mot court (« ass », « cpf », « bus ») doit être un mot entier ; un mot plus long peut être un début de mot.
function _lesAidesContient(texteCadre, mot) {
  return mot.length <= 3 ? texteCadre.indexOf(' ' + mot + ' ') !== -1 || texteCadre.indexOf(' ' + mot + 's ') !== -1 : texteCadre.indexOf(' ' + mot) !== -1;
}

function lesAidesFiltrer(liste, texte, situation, synonymes, motsProches) {
  var tous = lesAidesNormaliser(texte).split(' ').filter(Boolean);
  var mots = tous.filter(function (m) { return m.length > 1 && LES_AIDES_MOTS_VIDES.indexOf(m) === -1; });
  if (!mots.length) { mots = tous.filter(function (m) { return m.length > 1; }); }
  var resultats = [];
  liste.forEach(function (a) {
    if (situation && a.situations.indexOf(situation) === -1) { return; }
    if (!tous.length) { resultats.push({ aide: a, rang: 0 }); return; }
    if (!mots.length) { return; }
    var titre = ' ' + lesAidesNormaliser(a.titre) + ' ';
    var tout = titre + lesAidesNormaliser(a.quoi + ' ' + a.tags.join(' ')) + ' ';
    var rang = 0;
    var tousTrouves = mots.every(function (mot) {
      var singulier = mot.length > 4 ? mot.replace(/[sx]$/, '') : mot;
      var variantes = _lesAidesVariantes(singulier, synonymes);
      if (variantes.some(function (v) { return _lesAidesContient(titre, v); })) { return true; }
      rang = Math.max(rang, 1);
      if (variantes.some(function (v) { return _lesAidesContient(tout, v); })) { return true; }
      rang = 2;
      return !!(motsProches && mot.length >= 5 && tout.trim().split(' ').some(function (m) { return m.length >= 4 && motsProches(mot, m); }));
    });
    if (tousTrouves) { resultats.push({ aide: a, rang: rang }); }
  });
  return resultats.sort(function (x, y) {
    if (x.aide.abandonnee !== y.aide.abandonnee) { return x.aide.abandonnee ? 1 : -1; }
    return x.rang - y.rang || x.aide.titre.localeCompare(y.aide.titre, 'fr');
  }).map(function (r) { return r.aide; });
}

/* ===== Entonnoir « Trouver mes aides » : situation, besoin, puis « Pour affiner ».
   Les étiquettes de chaque aide (data/aides.js) disent à quels besoins elle répond et ce qu’elle demande.
   Règle d’or : une réponse n’écarte une aide que si l’aide a une condition connue dans cette famille et qu’aucune ne correspond.
   Une condition inconnue n’écarte jamais : une aide ne disparaît pas à cause d’une fiche muette. ===== */
function _lesAidesFamilleDe(reglages) {
  var m = {};
  (reglages.AIDES_CRITERES || []).forEach(function (c) { Object.keys(c[2]).forEach(function (v) { m[v] = c[0]; }); });
  return m;
}
// Lit les étiquettes d’une aide : { besoins:[], prof:{famille:[codes]}, ages:[[min,max]]|null, rapide:bool, ouverte:bool }
function lesAidesEtiquette(reglages, id) {
  var brut = (reglages.AIDES_ETIQUETTES || {})[id];
  if (!brut) { return null; }
  var famille = _lesAidesFamilleDe(reglages);
  var e = { besoins: brut[0] ? brut[0].split(',') : [], prof: {}, ages: null, rapide: !!brut[2] };
  (brut[1] ? brut[1].split(',') : []).forEach(function (t) {
    if (/^\d+-\d*$/.test(t)) {
      var ab = t.split('-');
      (e.ages = e.ages || []).push([+ab[0], ab[1] === '' ? 150 : +ab[1]]);
    } else if (famille[t]) {
      (e.prof[famille[t]] = e.prof[famille[t]] || []).push(t);
    }
  });
  e.ouverte = !Object.keys(e.prof).length && !e.ages;
  return e;
}

// Les réponses choisies, plus celles qu’elles contiennent (enfant de moins de 3 ans => aussi moins de 6 ans).
function _lesAidesReponsesElargies(reponses, reglages) {
  var sortie = {};
  Object.keys(reponses || {}).forEach(function (f) {
    var l = reponses[f].slice();
    reponses[f].forEach(function (v) {
      ((reglages.AIDES_IMPLIQUE || {})[v] || []).forEach(function (w) { if (l.indexOf(w) === -1) { l.push(w); } });
    });
    sortie[f] = l;
  });
  return sortie;
}

function _lesAidesAgeCompatible(et, age) {
  return !et.ages || et.ages.some(function (r) { return r[0] <= age[1] && age[0] <= r[1]; });
}

// Vrai si l’aide reste proposée avec ces réponses. age = [min, max] d’une tranche, ou null.
function lesAidesVisible(et, reponses, age, reglages) {
  var rep = _lesAidesReponsesElargies(reponses, reglages);
  var familles = Object.keys(et.prof);
  for (var i = 0; i < familles.length; i++) {
    var choisies = rep[familles[i]];
    if (!choisies || !choisies.length) { continue; }
    if (!choisies.some(function (x) { return et.prof[familles[i]].indexOf(x) !== -1; })) { return false; }
  }
  return !(age && !_lesAidesAgeCompatible(et, age));
}

// Ce qui, dans les réponses, correspond aux conditions de l’aide : { codes:[...], age:bool }.
function lesAidesCorrespondances(et, reponses, age, reglages) {
  var rep = _lesAidesReponsesElargies(reponses, reglages);
  var codes = [];
  Object.keys(et.prof).forEach(function (f) {
    et.prof[f].forEach(function (v) { if ((rep[f] || []).indexOf(v) !== -1) { codes.push(v); } });
  });
  return { codes: codes, age: !!(age && et.ages && _lesAidesAgeCompatible(et, age)) };
}

// Les aides d’un besoin (déjà filtrées par département dans « liste »), avec leurs étiquettes.
function lesAidesDuBesoin(liste, reglages, besoin) {
  var sortie = [];
  liste.forEach(function (a) {
    var et = lesAidesEtiquette(reglages, a.id);
    if (et && et.besoins.indexOf(besoin) !== -1) { sortie.push({ aide: a, et: et }); }
  });
  return sortie;
}

// Les aides de plusieurs besoins à la fois (une personne a rarement un seul besoin) : chaque aide une seule fois,
// avec le nombre de besoins choisis auxquels elle répond (nb) et lesquels (besoinsCorrespondants).
function lesAidesDesBesoins(liste, reglages, besoins) {
  var vues = {};
  var sortie = [];
  liste.forEach(function (a) {
    var et = lesAidesEtiquette(reglages, a.id);
    if (!et) { return; }
    var communs = besoins.filter(function (b) { return et.besoins.indexOf(b) !== -1; });
    if (communs.length && !vues[a.id]) { vues[a.id] = true; sortie.push({ aide: a, et: et, nb: communs.length, besoinsCorrespondants: communs }); }
  });
  return sortie;
}

// La COHÉRENCE des choix (décision Denis du 15/12/2026) : ce que la personne a déjà choisi limite ce qu’on lui propose ensuite.
// - « Jeunes » : moins de 26 ans ; avec un handicap (besoin handicap, RQTH, handicap reconnu, AAH), jusqu’à 29 ans.
// - « Retraite et après 55 ans », ou « retraité·e » : 55 ans et plus.
// - Un enfant à charge : au moins 16 ans.
// - « Retraité·e » n’est pas proposé à une personne qui a choisi « Jeunes », ni à une tranche d’âge de moins de 55 ans.
// Rend { min, max, exclus: { famille: [codes] } }.
function lesAidesCoherence(situations, besoins, reponses, trancheChoisie) {
  var sit = situations || [], bes = besoins || [], rep = reponses || {};
  var sante = rep.sante || [];
  var handicap = bes.indexOf('handicap') !== -1 || bes.indexOf('hand_travail') !== -1 || ['rqth', 'hand', 'aah'].some(function (x) { return sante.indexOf(x) !== -1; });
  var min = 0, max = 150;
  if (sit.indexOf('jeunes') !== -1) { min = Math.max(min, 16); max = Math.min(max, handicap ? 29 : 25); }
  if (sit.indexOf('age') !== -1 || (rep.statut || []).indexOf('ret') !== -1) { min = Math.max(min, 55); }
  if ((rep.foyer || []).length) { min = Math.max(min, 16); }
  var exclus = {};
  if (max < 55 || (trancheChoisie && trancheChoisie[1] < 55)) { exclus.statut = ['ret']; }
  return { min: min, max: max, exclus: exclus };
}

// Les aides réservées à des âges qui ne peuvent pas être ceux de la personne (d’après ses choix) ne lui sont pas proposées.
function lesAidesDansPlage(pool, coh) {
  return pool.filter(function (p) {
    return !p.et.ages || p.et.ages.some(function (r) { return r[0] <= coh.max && coh.min <= r[1]; });
  });
}

// Une tranche d’âge ramenée à ce qui reste possible ; null si plus rien. Le libellé suit (« 25 ans » plutôt que « 25 à 29 ans » pour un jeune).
function lesAidesTrancheRetenue(t, coh) {
  var a = Math.max(t[0], coh.min), b = Math.min(t[1], coh.max);
  if (a > b) { return null; }
  var texte = t[2];
  if (a !== t[0] || b !== t[1]) { texte = a === b ? a + ' ans' : 'de ' + a + ' à ' + b + ' ans'; }
  return { a: a, b: b, texte: texte };
}

// Les questions « Pour affiner » : seulement les réponses qui existent dans les aides du besoin ET qui laissent au moins une aide.
function lesAidesQuestions(pool, reponses, age, reglages, coh) {
  coh = coh || { min: 0, max: 150, exclus: {} };
  var familles = [];
  (reglages.AIDES_CRITERES || []).forEach(function (c) {
    var codes = Object.keys(c[2]).filter(function (v) {
      if ((coh.exclus[c[0]] || []).indexOf(v) !== -1) { return false; }
      return pool.some(function (p) { return (p.et.prof[c[0]] || []).indexOf(v) !== -1; });
    });
    var rep = codes.map(function (v) {
      var autre = {};
      Object.keys(reponses).forEach(function (k) { autre[k] = reponses[k].slice(); });
      autre[c[0]] = [v];
      var n = pool.filter(function (p) { return lesAidesVisible(p.et, autre, age, reglages); }).length;
      return { code: v, texte: c[2][v], n: n, actif: (reponses[c[0]] || []).indexOf(v) !== -1 };
    }).filter(function (r) { return r.n > 0; });
    if (rep.length) { familles.push({ famille: c[0], titre: c[1], reponses: rep }); }
  });
  var ages = [];
  if (pool.some(function (p) { return p.et.ages; })) {
    (reglages.AIDES_TRANCHES_AGE || []).forEach(function (t, i) {
      var r = lesAidesTrancheRetenue(t, coh);
      if (!r) { return; }
      var n = pool.filter(function (p) { return lesAidesVisible(p.et, reponses, [r.a, r.b], reglages); }).length;
      if (n) { ages.push({ i: i, texte: r.texte, n: n, actif: !!age && age[0] === r.a && age[1] === r.b }); }
    });
  }
  return { familles: familles, ages: ages, rapide: pool.some(function (p) { return p.et.rapide; }) };
}

// Les résultats : celles qui correspondent aux réponses d’abord, puis celles qui ne demandent rien de précis (« ouvertes à tous »).
// Les portes d’entrée (qui orientent) sont rendues à part, sous les résultats.
function lesAidesClasser(pool, reponses, age, rapide, reglages) {
  var rep = _lesAidesReponsesElargies(reponses, reglages);
  var portes = reglages.AIDES_PORTES_ENTREE || [];
  var tous = pool.filter(function (p) { return lesAidesVisible(p.et, reponses, age, reglages); }).map(function (p, i) {
    var score = 0;
    Object.keys(p.et.prof).forEach(function (f) {
      if ((rep[f] || []).some(function (x) { return p.et.prof[f].indexOf(x) !== -1; })) { score++; }
    });
    if (age && p.et.ages && _lesAidesAgeCompatible(p.et, age)) { score++; }
    return { aide: p.aide, et: p.et, score: score + (p.nb || 1), rang: i, porte: portes.indexOf(p.aide.id) !== -1, besoinsCorrespondants: p.besoinsCorrespondants || [] };
  });
  var trier = function (x, y) {
    if (x.aide.abandonnee !== y.aide.abandonnee) { return x.aide.abandonnee ? 1 : -1; }
    return ((rapide ? (y.et.rapide ? 1 : 0) - (x.et.rapide ? 1 : 0) : 0)) || (y.score - x.score) || ((x.et.ouverte ? 1 : 0) - (y.et.ouverte ? 1 : 0)) || (x.rang - y.rang);
  };
  return {
    principales: tous.filter(function (r) { return !r.porte; }).sort(trier),
    portes: tous.filter(function (r) { return r.porte; }).sort(trier)
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    lesAidesNormaliser: lesAidesNormaliser, lesAidesListe: lesAidesListe, lesAidesFiltrer: lesAidesFiltrer,
    lesAidesEtiquette: lesAidesEtiquette, lesAidesVisible: lesAidesVisible, lesAidesDuBesoin: lesAidesDuBesoin,
    lesAidesDesBesoins: lesAidesDesBesoins, lesAidesCoherence: lesAidesCoherence, lesAidesDansPlage: lesAidesDansPlage, lesAidesTrancheRetenue: lesAidesTrancheRetenue, lesAidesQuestions: lesAidesQuestions, lesAidesClasser: lesAidesClasser, lesAidesCorrespondances: lesAidesCorrespondances
  };
}
