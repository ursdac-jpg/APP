/* ============================================================
   Module « Explorer les métiers » : « Ça me parle / Pas pour moi » (26/12/2026, maquette docs/MAQUETTE_CA_ME_PARLE_2026-12-26.html).
   Calcul seul, sans écran. La personne voit quelques métiers variés tirés de ses choix, donne son avis,
   et la liste se refait autour de ceux qui lui parlent (points communs, même secteur, métiers proches officiels).
   choix = { actions, activites, environnement } ; evites = [ { cat, item } ] ; base = les fiches métiers.
   ============================================================ */

var CMR_TAILLE_LOT = 8;
var CMR_MAX_PROCHES = 10;
var CMR_POIDS_LIEU = 0.35;          // le lieu départage, il ne décide pas
var CMR_PROCHE_MINI = 0.3;          // en dessous, deux métiers ne sont pas dits « proches »
var CMR_NOTE_MINI = 0.75;           // classement noté (consigne 1174) : en dessous, un métier n’est pas proposé
var CMR_LIEN_MINI = 0.1;            // et il lui faut au moins un léger lien avec un métier qui parle
var CMR_NOTE_REPLI = 0.5;           // liste trop courte : jusqu’à six métiers, sans descendre sous cette note
var CMR_NOTEES_MINI = 6;
// Consigne 1181 : la liste ne coupe plus net. Sous la note demandée, des pistes à regarder complètent jusqu’à douze métiers.
var CMR_NOTE_AUSSI = 0.65;          // « D’autres pistes à regarder » : jamais sous cette note
var CMR_VISES = 12;                 // le nombre de métiers à proposer, liste et autres pistes réunies
var CMR_NOTE_LOT = 0.75;            // les métiers montrés pour réagir
var CMR_NOTE_CHOIX = 0.7;           // « avec vos seuls choix » : en dessous, le métier est rangé à part
var CMR_NOTE_PROFIL = 0.4;          // « Votre profil » : en dessous, le métier est rangé à part
var CMR_MAX_RARES = 4;              // métiers peu demandés proposés à côté de la liste refaite (consigne 1173)
var CMR_MAX_AJOUTS = 4;             // métiers ajoutés dans « Votre profil » (consigne 1132)
var CMR_AJOUT_COMMUN = 0.25;        // métier ajouté d'un autre domaine : au moins un quart de traits communs (consigne 1139)
var CMR_NB_TACHES = 3;              // tâches de la journée montrées sur la carte (consigne 1130)
var CMR_MAX_DEPART = 5;             // gestes proposés pour départager des métiers proches (consigne 1142)

// Les métiers du funéraire (domaine K26 du ROME) ne sont pas montrés d'office : aucun des choix proposés ne les vise, et une personne
// en deuil peut être heurtée (consigne 1127). Ils restent dans la recherche et la liste complète.
function cmrDelicat(m) { return String(m.rome || '').indexOf('K26') === 0; }
function _cmrSignatures(m) { return [m, m.signatureRome].filter(Boolean); }
// Rang d'une étiquette dans la description d'un métier (0 = la première, donc la plus importante) ; -1 = absente.
function _cmrPlace(m, cat, id) {
  var best = -1;
  _cmrSignatures(m).forEach(function (s) { var i = (s[cat] || []).indexOf(id); if (i >= 0 && (best < 0 || i < best)) { best = i; } });
  return best;
}
// Consigne 1183 : qui a choisi des animaux voit ces métiers d’abord, même quand ils ont peu d’offres (ils partaient dans le bloc
// replié et la liste se remplissait de vendeurs sans rapport). Rend [ { m, de } ], du plus juste au moins juste.
var CMR_ANIMAUX = ['animaux_compagnie', 'chevaux', 'elevage_ferme', 'abeilles', 'soins_veterinaires'];
var CMR_NOTE_ANIMAUX = 0.6;
var CMR_MAX_ANIMAUX = 8;
// opts : note(m), oui (métiers aimés), non, exclure(m), mobilites, competences.
function cmrAnimaux(base, choix, opts) {
  var o = opts || {}, voulus = ((choix && choix.activites) || []).filter(function (a) { return CMR_ANIMAUX.indexOf(a) !== -1; });
  if (!voulus.length || !o.note || !(o.oui || []).length) { return []; }
  var juges = {}; (o.oui || []).concat(o.non || []).forEach(function (m) { juges[m.nom] = true; });
  return base.filter(function (m) {
    return !juges[m.nom] && !(o.exclure && o.exclure(m)) && (m.activites || []).some(function (a) { return voulus.indexOf(a) !== -1; });
  }).map(function (m) {
    var de = null, proche = 0;
    o.oui.forEach(function (a) { var r = cmrRessemble(m, a, o.mobilites, o.competences); if (r > proche) { proche = r; de = a; } });
    return { m: m, de: de, proche: proche, n: o.note(m) };
  }).filter(function (x) { return x.n >= CMR_NOTE_ANIMAUX && x.proche > CMR_LIEN_MINI; })
    .sort(function (a, b) { return b.n - a.n || String(a.m.nom).localeCompare(String(b.m.nom), 'fr'); }).slice(0, CMR_MAX_ANIMAUX);
}
// Le métier ne reprend aucune des actions ni aucun des publics ou objets choisis (false quand rien n’a été choisi dans ces deux listes).
function cmrSansAucunChoix(m, choix) {
  var voulus = ['actions', 'activites'].reduce(function (l, c) { return l.concat(((choix && choix[c]) || []).map(function (id) { return [c, id]; })); }, []);
  return voulus.length > 0 && !voulus.some(function (v) { return _cmrPlace(m, v[0], v[1]) >= 0; });
}
// Les métiers qui retrouvent les choix : un choix rare pèse plus, une étiquette principale aussi ; un choix à éviter divise par deux.
function cmrCandidats(base, choix, opts) {
  var o = opts || {}, offres = o.offres || function () { return 0; };
  var liste = [];
  [['actions', 1], ['activites', 1], ['environnement', CMR_POIDS_LIEU]].forEach(function (c) {
    ((choix && choix[c[0]]) || []).forEach(function (id) { liste.push({ cat: c[0], id: id, poids: c[1] }); });
  });
  if (!liste.length) { return []; }
  liste.forEach(function (x) {
    var n = base.reduce(function (t, m) { return t + (_cmrPlace(m, x.cat, x.id) >= 0 ? 1 : 0); }, 0);
    x.valeur = x.poids * Math.log((base.length + 1) / (n + 1));
  });
  var total = liste.reduce(function (t, x) { return t + x.valeur; }, 0) || 1;
  var notes = base.map(function (m) {
    var g = 0, faits = 0;
    liste.forEach(function (x) {
      var i = _cmrPlace(m, x.cat, x.id);
      if (i < 0) { return; }
      if (x.cat !== 'environnement') { faits++; }
      g += x.valeur * (i === 0 ? 1 : i === 1 ? 0.85 : i === 2 ? 0.7 : 0.55);
    });
    var evites = (o.evites || []).filter(function (e) { return _cmrPlace(m, e.cat, e.item) >= 0; }).length;
    return { m: m, s: (g / total) * Math.pow(0.5, evites), n: faits };
  }).filter(function (x) { return x.s > 0 && !(o.exclure && o.exclure(x.m)); });
  // Deux points communs (hors lieu) au moins ; si cela ne donne pas de quoi remplir un écran, un seul suffit.
  var deux = notes.filter(function (x) { return x.n >= 2; });
  var retenus = deux.length >= CMR_TAILLE_LOT ? deux : notes.filter(function (x) { return x.n >= 1; });
  return retenus.sort(function (a, b) { return b.s - a.s || offres(b.m) - offres(a.m) || String(a.m.nom).localeCompare(String(b.m.nom), 'fr'); });
}
// Quelques métiers VARIÉS parmi ceux qui ressemblent vraiment : d'abord un par secteur, puis deux au plus ; jamais deux du même code.
// Deux au plus d'un même domaine du ROME (trois premiers caractères du code : quatre métiers du spectacle n'apprennent rien de plus que deux),
// sauf s'il n'y a pas assez d'autres métiers aussi proches (le jardinage tient presque tout dans un domaine).
// À ressemblance égale, un métier connu (beaucoup d'offres) passe devant : il parle mieux, et les métiers hors sujet restent dehors.
function cmrLot(candidats, dejaVus, difficile, offres) {
  var vus = {};
  (dejaVus || []).forEach(function (n) { vus[n] = true; });
  var libres = candidats.filter(function (x) { return !vus[x.m.nom] && !cmrDelicat(x.m) && !(difficile && difficile(x.m)); }).map(function (x) {
    var n = offres ? offres(x.m) : 0;
    return { m: x.m, s: x.s * (offres ? 0.6 + 0.4 * Math.min(1, Math.log(1 + n) / Math.log(3001)) : 1) };
  }).sort(function (a, b) { return b.s - a.s; });
  var seuil = libres.length ? libres[0].s * 0.6 : 0;
  var assez = libres.filter(function (x) { return x.s >= seuil; });
  var vivier = assez.length >= CMR_TAILLE_LOT ? assez : libres.slice(0, CMR_TAILLE_LOT + 4);
  var pris = [], codes = {}, secteurs = {}, domaines = {};
  [[1, 2], [2, 2], [0, 2], [0, 0]].forEach(function (regle) {
    var maxSecteur = regle[0], maxDomaine = regle[1];
    vivier.forEach(function (x) {
      var m = x.m, d = String(m.rome || m.nom).slice(0, 3);
      if (pris.length >= CMR_TAILLE_LOT || pris.indexOf(m) !== -1 || (m.rome && codes[m.rome])) { return; }
      if ((maxSecteur && (secteurs[m.secteur] || 0) >= maxSecteur) || (maxDomaine && (domaines[d] || 0) >= maxDomaine)) { return; }
      pris.push(m);
      if (m.rome) { codes[m.rome] = true; }
      secteurs[m.secteur] = (secteurs[m.secteur] || 0) + 1;
      domaines[d] = (domaines[d] || 0) + 1;
    });
  });
  return pris;
}
function _cmrPoints(m) {
  var t = [];
  _cmrSignatures(m).forEach(function (s) { t = t.concat(s.actions || [], s.activites || []); });
  return t.filter(function (x, i) { return t.indexOf(x) === i; });
}
function cmrOfficiel(a, b, mobilites) {
  if (!a.rome || !b.rome) { return false; }
  if (a.rome === b.rome) { return true; }
  var mob = mobilites || {}, va = ' ' + (mob[a.rome] || '') + ' ', vb = ' ' + (mob[b.rome] || '') + ' ';
  return va.indexOf(' ' + b.rome + ' ') !== -1 || vb.indexOf(' ' + a.rome + ' ') !== -1;
}
// Consigne 1171 : la part commune de deux métiers d'après leurs compétences officielles (data/competencesRome.js), de 0 à 1. Une
// compétence partagée par peu de métiers (« réaliser des coupes sur du tissu ») compte bien plus qu'une compétence répandue
// (« accueillir »). Rend null si l'un des deux métiers n'a pas de compétences écrites.
var _cmrPoids = { donnees: null, total: 0, portes: {}, vecteurs: {} };
function cmrPartCompetences(a, b, competences) {
  if (!competences || !competences.parCode) { return null; }
  if (_cmrPoids.donnees !== competences) {
    var listes = Object.keys(competences.parCode).map(function (c) { return competences.parCode[c]; }), portes = {};
    listes.forEach(function (l) { l.forEach(function (i, rang) { if (l.indexOf(i) === rang) { portes[i] = (portes[i] || 0) + 1; } }); });
    _cmrPoids = { donnees: competences, total: listes.length, portes: portes, vecteurs: {} };
  }
  var vecteur = function (code) {
    var l = competences.parCode[code];
    if (!l) { return null; }
    if (!_cmrPoids.vecteurs[code]) {
      var v = {}, somme = 0;
      l.forEach(function (i) { v[i] = Math.log(_cmrPoids.total / _cmrPoids.portes[i]); });
      Object.keys(v).forEach(function (i) { somme += v[i] * v[i]; });
      _cmrPoids.vecteurs[code] = { v: v, taille: Math.sqrt(somme) || 1 };
    }
    return _cmrPoids.vecteurs[code];
  };
  var x = vecteur(a.rome), y = vecteur(b.rome);
  if (!x || !y) { return null; }
  var commun = Object.keys(x.v).reduce(function (s, i) { return s + x.v[i] * (y.v[i] || 0); }, 0);
  return commun / (x.taille * y.taille);
}
// competences : donné par « Explorer les métiers » seulement (consigne 1171). Sans lui, ou pour un métier sans compétences
// écrites, la part commune vient des gestes et des objets cochés.
function cmrRessemble(a, b, mobilites, competences) {
  var part = cmrPartCompetences(a, b, competences);
  if (part === null) {
    var x = _cmrPoints(a), y = _cmrPoints(b), i = x.filter(function (t) { return y.indexOf(t) !== -1; }).length;
    part = i / (x.length + y.length - i || 1);
  }
  return part + (a.secteur === b.secteur ? 0.3 : 0) + (cmrOfficiel(a, b, mobilites) ? 0.5 : 0);
}
// La part de traits communs à deux descriptions écrites (actions, avec quoi, lieux), de 0 à 1. La signature officielle n'y
// entre pas : elle est si large qu'un croupier y ressemble au barman autant qu'un vendeur en alimentation.
function _cmrDecrits(a, b) {
  var traits = function (m) { return ['actions', 'activites', 'environnement'].reduce(function (l, c) { return l.concat((m[c] || []).map(function (id) { return c + ':' + id; })); }, []); };
  var x = traits(a), y = traits(b), i = x.filter(function (t) { return y.indexOf(t) !== -1; }).length;
  return i / (x.length + y.length - i || 1);
}
// La liste refaite autour des métiers qui parlent : { liste: [ { m, de } ], difficiles: [ { m, de } ] } ; « de » = le métier aimé le plus proche.
function cmrRefaire(base, candidats, oui, non, opts) {
  var o = opts || {}, offres = o.offres || function () { return 0; };
  if (!oui.length) { return { liste: [], difficiles: [] }; }
  var note = {}, juges = {};
  candidats.forEach(function (x) { note[x.m.nom] = x.s; });
  oui.concat(non).forEach(function (m) { juges[m.nom] = true; });
  var delicatAime = oui.some(cmrDelicat);
  var tout = base.filter(function (m) { return !juges[m.nom] && (delicatAime || !cmrDelicat(m)) && !(o.exclure && o.exclure(m)); }).map(function (m) {
    var de = null, somme = 0, proche = 0;
    oui.forEach(function (a) { var r = cmrRessemble(m, a, o.mobilites, o.competences); somme += r; if (r > proche) { proche = r; de = a; } });
    var repousse = non.reduce(function (t, n) { return Math.max(t, cmrRessemble(m, n, o.mobilites, o.competences)); }, 0);
    // o.note(métier) : la note de pertinence (affiniteLogique.js) ; elle remplace alors la ressemblance pour ranger (consigne 1174).
    var n = o.note ? o.note(m) : null;
    // Consigne 1181 : un métier ne recule que s’il ressemble davantage à ce qui est écarté qu’à ce qui parle (sinon le plus
    // proche du métier aimé descendait, comme l’agent des espaces verts quand « Fleuriste » est écarté).
    return { m: m, de: de, proche: proche, n: n, v: n !== null ? n - 0.15 * Math.max(0, repousse - proche) : somme / oui.length + 0.6 * (note[m.nom] || 0) + Math.min(offres(m), 2000) / 20000 - 0.3 * repousse };
  }).sort(function (a, b) { return b.v - a.v || String(a.m.nom).localeCompare(String(b.m.nom), 'fr'); });
  var classe = tout.filter(function (x) { return o.note ? x.n >= CMR_NOTE_REPLI && x.proche > CMR_LIEN_MINI : x.proche > CMR_PROCHE_MINI; });
  // o.apres(métier) : il passe derrière les autres, sans être retiré (consigne 1156).
  if (o.note) { var sures = classe.filter(function (x) { return x.n >= CMR_NOTE_MINI; }).length; classe = classe.filter(function (x, i) { return x.n >= CMR_NOTE_MINI || (sures < CMR_NOTEES_MINI && i < CMR_NOTEES_MINI); }); }
  var apres = o.apres || function () { return false; };
  var gardes = {}; classe.forEach(function (x) { gardes[x.m.nom] = true; });
  classe = classe.filter(function (x) { return !apres(x.m); }).concat(classe.filter(function (x) { return apres(x.m); }));
  var difficile = o.difficile || function () { return false; };
  var rendu = {
    liste: classe.filter(function (x) { return !difficile(x.m); }).slice(0, o.max || CMR_MAX_PROCHES),
    difficiles: classe.filter(function (x) { return difficile(x.m); }).slice(0, 4)
  };
  // o.aussi(x) (consigne 1181) : les métiers juste sous la note demandée que la personne peut aussi regarder.
  if (o.note && o.aussi) {
    rendu.aussi = tout.filter(function (x) { return !gardes[x.m.nom] && x.n >= CMR_NOTE_AUSSI && x.n < CMR_NOTE_MINI && x.proche > CMR_LIEN_MINI && !difficile(x.m) && !apres(x.m) && o.aussi(x); });
  }
  return rendu;
}

// Les gestes principaux d'un métier : les deux premiers de sa description (avec trois, un mot large faisait descendre des métiers justes).
function cmrGestes(m) { return (m.actions || []).slice(0, 2); }
// « Pour départager ces métiers » (consigne 1142) : liste = [ { m, de } ] classés, au complet. connus = les gestes choisis et ceux des
// métiers qui parlent ; refus = ceux que la personne a touchés. Rend les gestes proposés (dans au moins deux des métiers montrés),
// devant = la liste montrée, sans ce qui est refusé, derriere = les métiers montrés qui passent plus bas. Rien n'est retiré.
// compte(x) (facultatif) : ce métier occupe une place de la liste. Un métier qui n’en occupe pas (bien plus d’études, poste de chef :
// rangé dans son groupe à part) n’en prend pas à un métier à portée : la liste est complétée (consigne 1165).
// digne(x) (facultatif) : condition en plus pour être AJOUTÉ au-delà des premiers (les dix premiers ne changent pas).
function cmrDepartager(liste, connus, refus, compte, digne) {
  var avant = liste.slice(0, CMR_MAX_PROCHES), nombre = {};
  avant.forEach(function (x) { cmrGestes(x.m).forEach(function (a) { if ((connus || []).indexOf(a) === -1) { nombre[a] = (nombre[a] || 0) + 1; } }); });
  var gestes = Object.keys(nombre).filter(function (a) { return nombre[a] >= 2; }).sort(function (a, b) { return nombre[b] - nombre[a]; }).slice(0, CMR_MAX_DEPART);
  var actifs = (refus || []).filter(function (a) { return gestes.indexOf(a) !== -1; });
  var moins = function (m) { return cmrGestes(m).filter(function (a) { return actifs.indexOf(a) !== -1; }); };
  return {
    gestes: gestes.map(function (a) { return { id: a, n: nombre[a], refuse: actifs.indexOf(a) !== -1 }; }),
    devant: _cmrCompleter(liste.filter(function (x) { return !moins(x.m).length; }), compte, digne),
    derriere: avant.filter(function (x) { return moins(x.m).length; }).map(function (x) { return { m: x.m, de: x.de, moins: moins(x.m) }; }),
    remplaces: liste.slice(avant.length).some(function (x) { return !moins(x.m).length; }) && avant.some(function (x) { return moins(x.m).length; })
  };
}

// Les premiers de la liste, puis autant d’autres qu’il en faut pour que CMR_MAX_PROCHES occupent une place.
function _cmrCompleter(liste, compte, digne) {
  var devant = liste.slice(0, CMR_MAX_PROCHES);
  if (!compte) { return devant; }
  var places = devant.filter(compte).length;
  liste.slice(CMR_MAX_PROCHES).forEach(function (x) { if (places < CMR_MAX_PROCHES && compte(x) && (!digne || digne(x))) { devant.push(x); places++; } });
  return devant;
}

// « Votre profil » : la liste rangée d'après les réponses, sans rien retirer : ce qui parle, puis le métier déjà exercé, puis la
// ressemblance avec ce qui parle, moins un tiers de la ressemblance avec ce qui est écarté. opts = { fiche(nom), exerces, mobilites }.
function cmrRanger(noms, oui, non, opts) {
  var o = opts || {}, exerces = o.exerces || [];
  var aimes = oui.map(o.fiche).filter(Boolean), refus = (non || []).map(o.fiche).filter(Boolean);
  if (!aimes.length) { return noms.slice(); }
  return noms.map(function (nom, k) {
    var m = o.fiche(nom), plus = 0, moins = 0;
    if (m) {
      plus = aimes.reduce(function (t, a) { return t + cmrRessemble(m, a, o.mobilites); }, 0) / aimes.length;
      moins = refus.reduce(function (t, a) { return Math.max(t, cmrRessemble(m, a, o.mobilites)); }, 0);
    }
    return { nom: nom, k: k, v: (oui.indexOf(nom) !== -1 ? 10 : 0) + (exerces.indexOf(nom) !== -1 ? 5 : 0) + plus - 0.3 * moins };
  }).sort(function (a, b) { return b.v - a.v || a.k - b.k; }).map(function (x) { return x.nom; });
}
// Des métiers de plus : quatre au plus, seulement ceux vers lesquels France Travail dit qu'on peut aller depuis un métier qui parle
// (dans ce sens seulement : un cuisinier peut devenir formateur, l'inverse n'est pas dit) et qui lui ressemblent : même domaine,
// ou assez de traits communs (un croupier n'est pas ajouté à qui aime le métier de barman). Rend [ { m, de } ].
// aimes et refus sont des fiches ; opts = { offres, mobilites, exclure(m) }.
function cmrAjouts(base, aimes, refus, opts) {
  var o = opts || {}, mob = o.mobilites || {};
  var officiel = function (m) { return aimes.filter(function (a) {
    var lie = (' ' + (mob[a.rome] || '') + ' ').indexOf(' ' + m.rome + ' ') !== -1 || (!!a.rome && a.rome === m.rome);
    return lie && (a.secteur === m.secteur || _cmrDecrits(a, m) >= CMR_AJOUT_COMMUN);
  })[0]; };
  return cmrRefaire(base, [], aimes, refus, { offres: o.offres, mobilites: o.mobilites, exclure: function (m) { return !officiel(m) || !!(o.exclure && o.exclure(m)); } })
    .liste.slice(0, CMR_MAX_AJOUTS).map(function (x) { return { m: x.m, de: officiel(x.m) }; });
}
// Sur la carte : les gestes des deux premiers moments de la journée écrite (data/textesMetiers/), un de chaque d'abord, sous le titre
// du moment (« Vous le gardez propre » seul ne se comprend pas). texte = { t: [ [titre, [gestes]] ] } ; rend [ { titre, gestes } ].
function cmrTaches(texte, nb) {
  var moments = texte && texte.t ? texte.t.slice(0, 2) : [], pris = moments.map(function () { return []; }), total = 0;
  var max = nb || CMR_NB_TACHES;
  for (var rang = 0; rang < max; rang++) {
    moments.forEach(function (moment, j) { if (total < max && moment[1][rang]) { pris[j].push(moment[1][rang]); total++; } });
  }
  return moments.map(function (moment, j) { return { titre: moment[0], gestes: pris[j] }; }).filter(function (x) { return x.gestes.length; });
}
// « Vous y retrouvez » : les choix de la personne que la description du métier reprend, [ { cat, id } ].
function cmrRetrouves(m, choix) {
  var liste = [];
  ['actions', 'activites', 'environnement'].forEach(function (cat) {
    ((choix && choix[cat]) || []).forEach(function (id) { if (_cmrPlace(m, cat, id) >= 0) { liste.push({ cat: cat, id: id }); } });
  });
  return liste;
}

// « Avec vos seuls choix » (consigne 1174) : le pourcentage affiché reste l'ordre ; à pourcentage égal, la note départage. Les métiers
// sous le seuil vont à la fin, et moins donne leurs noms (rangés à part), seulement s'il en reste au moins mini au-dessus. Rien n'est retiré.
// compte(métier) (facultatif) : ceux qui occupent la liste principale (pas les métiers peu demandés, rangés à part).
function cmrClasserChoix(liste, note, seuil, mini, compte) {
  var l = liste.map(function (m, i) { return { m: m, i: i, n: note(m) }; });
  var assez = l.filter(function (x) { return x.n >= seuil && (!compte || compte(x.m)); }).length >= mini;
  l.sort(function (a, b) { return (assez ? (b.n >= seuil ? 1 : 0) - (a.n >= seuil ? 1 : 0) : 0) || (b.m.score - a.m.score) || (b.n - a.n) || a.i - b.i; });
  return { liste: l.map(function (x) { return x.m; }), moins: assez ? l.filter(function (x) { return x.n < seuil; }).map(function (x) { return x.m.nom; }) : [] };
}
// « Votre profil » (consigne 1174) : les métiers épinglés (exercés, visés, ajoutés par la personne) gardent leur place en tête ; les
// autres sont rangés par la note. moins = les noms rangés à part, seulement s'il reste au moins mini métiers dans la liste.
function cmrClasserProfil(noms, note, epingles, seuil, mini) {
  var l = noms.map(function (nom, i) { var e = epingles.indexOf(nom) !== -1; return { nom: nom, i: i, e: e, n: e ? 1 : note(nom) }; });
  l.sort(function (a, b) { return (b.e ? 1 : 0) - (a.e ? 1 : 0) || (a.e ? 0 : b.n - a.n) || a.i - b.i; });
  var faibles = l.filter(function (x) { return !x.e && x.n < seuil; }).map(function (x) { return x.nom; });
  return { noms: l.map(function (x) { return x.nom; }), moins: l.length - faibles.length >= mini ? faibles : [] };
}

if (typeof module !== 'undefined') {
  module.exports = { CMR_NOTE_MINI: CMR_NOTE_MINI, cmrAnimaux: cmrAnimaux, CMR_NOTE_ANIMAUX: CMR_NOTE_ANIMAUX, CMR_NOTE_LOT: CMR_NOTE_LOT, cmrClasserChoix: cmrClasserChoix, cmrClasserProfil: cmrClasserProfil, CMR_TAILLE_LOT: CMR_TAILLE_LOT, cmrSansAucunChoix: cmrSansAucunChoix, cmrPartCompetences: cmrPartCompetences, CMR_MAX_PROCHES: CMR_MAX_PROCHES, cmrDelicat: cmrDelicat, cmrTaches: cmrTaches, cmrDepartager: cmrDepartager, cmrGestes: cmrGestes, cmrRanger: cmrRanger, cmrAjouts: cmrAjouts, cmrRetrouves: cmrRetrouves, cmrCandidats: cmrCandidats, cmrLot: cmrLot, cmrOfficiel: cmrOfficiel, cmrRessemble: cmrRessemble, cmrRefaire: cmrRefaire };
}
