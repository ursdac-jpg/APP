/* Page « Les aides » (route 'les-aides') : recherche avec les mots de tous les jours, choix par situation, puis la fiche de « Comprendre le cadre ».
   Rien n’est enregistré : la recherche en cours ne vit que le temps de la page ouverte, pour la retrouver en revenant d’une fiche. */
// situation / besoin / reponses / age / rapide : le chemin de l’entonnoir (voir data/aides.js). Rien n’est enregistré.
function _lesAidesEtatVide() { return { texte: '', situations: [], besoins: [], note: '', reponses: {}, age: null, rapide: false, tout: false }; }
var _lesAidesEtat = _lesAidesEtatVide();
// Panneau « Structures près de chez moi » : ouvert ou non, besoin choisi, nombre de cartes montrées, dernière réponse du module « Qui fait quoi ».
var _lesAidesStr = { ouvert: false, besoin: '', nb: 6, reponse: null, cle: '' };

function _lesAidesEchapper(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function _lesAidesDepartement() { return (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null; }
function _lesAidesReglages() {
  return {
    AIDES_SITUATION_DU_RAYON: AIDES_SITUATION_DU_RAYON, AIDES_FICHES_ANCIENNES: AIDES_FICHES_ANCIENNES,
    AIDES_SITUATIONS_PAR_FICHE: AIDES_SITUATIONS_PAR_FICHE,
    AIDES_ETIQUETTES: AIDES_ETIQUETTES, AIDES_CRITERES: AIDES_CRITERES, AIDES_IMPLIQUE: AIDES_IMPLIQUE,
    AIDES_TRANCHES_AGE: AIDES_TRANCHES_AGE, AIDES_PORTES_ENTREE: AIDES_PORTES_ENTREE
  };
}

function _lesAidesIcone(nom) { return nom ? '<i class="bi ' + nom + ' la-logo" aria-hidden="true"></i> ' : ''; }

function _lesAidesToutes() { return lesAidesListe(INDEX_FICHES_CADRE, _lesAidesReglages(), _lesAidesDepartement()); }
function _lesAidesCoherence() {
  var t = _lesAidesEtat.age === null ? null : AIDES_TRANCHES_AGE[_lesAidesEtat.age];
  return lesAidesCoherence(_lesAidesEtat.situations, _lesAidesEtat.besoins, _lesAidesEtat.reponses, t ? [t[0], t[1]] : null);
}
// La tranche d’âge choisie, ramenée à ce qui reste possible avec les autres choix (null si elle n’est plus possible : elle est alors oubliée).
function _lesAidesAgeChoisi() {
  var t = _lesAidesEtat.age === null ? null : AIDES_TRANCHES_AGE[_lesAidesEtat.age];
  var r = t ? lesAidesTrancheRetenue(t, _lesAidesCoherence()) : null;
  if (t && !r) { _lesAidesEtat.age = null; }
  return r ? [r.a, r.b] : null;
}
function _lesAidesPool() {
  return _lesAidesEtat.besoins.length ? lesAidesDansPlage(lesAidesDesBesoins(_lesAidesToutes(), _lesAidesReglages(), _lesAidesEtat.besoins), _lesAidesCoherence()) : [];
}
function _lesAidesLibelleReponse(code) {
  for (var i = 0; i < AIDES_CRITERES.length; i++) { if (AIDES_CRITERES[i][2][code]) { return AIDES_CRITERES[i][2][code]; } }
  return code;
}

// Une carte d’aide. info (entonnoir seulement) : { et, correspond:{codes, age} }.
function _lesAidesCarte(a, info) {
  var lignes = '';
  if (info) {
    var ok = info.correspond.codes.map(_lesAidesLibelleReponse);
    if (info.correspond.age) { ok.push('votre tranche d’âge'); }
    if (ok.length) { lignes += '<small class="la-etiq la-ok"><i class="bi bi-check2" aria-hidden="true"></i> Pour : ' + _lesAidesEchapper(ok.join(', ')) + '</small>'; }
    if (_lesAidesEtat.rapide && info.et.rapide) { lignes += '<small class="la-etiq la-ok"><i class="bi bi-check2" aria-hidden="true"></i> Réponse rapide possible</small>'; }
    if (_lesAidesEtat.besoins.length > 1 && info.besoins.length) {
      lignes += '<small class="la-etiq">' + (info.besoins.length > 1 ? 'Répond à vos besoins : ' : 'Répond à votre besoin : ') + _lesAidesEchapper(info.besoins.map(function (b) { return AIDES_BESOINS[b]; }).join(' ; ')) + '</small>';
    }
    if (info.et.ouverte) { lignes += '<small class="la-etiq">Ouvert à tous</small>'; }
  }
  return '<button type="button" class="btn btn-outline-secondary la-resultat' + (a.abandonnee ? ' la-abandonnee' : '') + '" data-aides-fiche="' + a.rayon + '/' + a.id + '">' +
    '<strong>' + _lesAidesIcone(RAYON_LABEL[a.rayon] && RAYON_LABEL[a.rayon].icone) + _lesAidesEchapper(a.titre) + '</strong><span>' + _lesAidesEchapper(a.quoi) + '</span>' + lignes + '</button>';
}

function _lesAidesRenduResultats() {
  var e = _lesAidesEtat;
  var texte = e.texte.trim();
  var motsProches = typeof motsProchesERIP === 'function' ? motsProchesERIP : null;
  var replier = '<div class="text-center mb-3"><button type="button" class="btn btn-outline-primary" data-aides-replier><i class="bi bi-chevron-up" aria-hidden="true"></i> Replier la liste</button></div>';
  var aucune = '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle" aria-hidden="true"></i> Aucune aide trouvée avec ces mots. Essayez un mot plus court, ou changez vos réponses. Un conseiller, ou le CCAS de votre commune, peut aussi vous orienter.</div>';
  var principales, portes;
  if (e.besoins.length) {
    var res = lesAidesClasser(_lesAidesPool(), e.reponses, _lesAidesAgeChoisi(), e.rapide, _lesAidesReglages());
    principales = res.principales; portes = res.portes;
    if (texte) {
      var gardees = lesAidesFiltrer(principales.concat(portes).map(function (r) { return r.aide; }), texte, '', AIDES_SYNONYMES, motsProches).map(function (a) { return a.id; });
      principales = principales.filter(function (r) { return gardees.indexOf(r.aide.id) !== -1; });
      portes = portes.filter(function (r) { return gardees.indexOf(r.aide.id) !== -1; });
    }
  } else if (texte || e.tout) {
    principales = lesAidesFiltrer(_lesAidesToutes(), texte, '', AIDES_SYNONYMES, motsProches).map(function (a) { return { aide: a }; });
    portes = [];
  } else if (e.situations.length) {
    return '<p class="text-center text-muted">Choisissez votre besoin précis, ou plusieurs, pour voir les aides.</p>';
  } else {
    return '<div class="text-center mb-3"><button type="button" class="btn btn-outline-primary" data-aides-tout>Voir toutes les aides</button></div>';
  }
  var total = principales.length + portes.length;
  if (!total) { return aucune; }
  var toutVoir = !e.besoins.length && !texte && e.tout;
  var info = function (r) { return r.et ? { et: r.et, besoins: r.besoinsCorrespondants || [], correspond: lesAidesCorrespondances(r.et, e.reponses, _lesAidesAgeChoisi(), _lesAidesReglages()) } : null; };
  return (toutVoir ? replier : '<p class="la-compteur" role="status">' + total + (total > 1 ? ' aides à regarder' : ' aide à regarder') + '</p>') +
    (principales.length ? '<div class="la-liste">' + principales.map(function (r) { return _lesAidesCarte(r.aide, info(r)); }).join('') + '</div>' : '') +
    (portes.length ? '<div class="la-portes"><h2 class="la-portes-titre"><i class="bi bi-signpost-split" aria-hidden="true"></i> Pour être orienté·e</h2>' +
      '<p>Ces services vous écoutent et vous indiquent la bonne porte, quelle que soit votre situation.</p>' +
      '<div class="la-liste">' + portes.map(function (r) { return _lesAidesCarte(r.aide, info(r)); }).join('') + '</div></div>' : '') +
    (toutVoir ? replier : '');
}

// Les trois temps : la situation, le besoin précis, puis les questions « Pour affiner » qui n’apparaissent que si elles changent la liste.
// Le nombre écrit à côté d'une réponse : celui des aides affichées si la personne la choisit, y compris celles ouvertes à tous.
function _lesAidesCompte(n) { return '<span class="la-n">' + n + (n > 1 ? ' aides' : ' aide') + '</span>'; }
function _lesAidesRenduEntonnoir() {
  var e = _lesAidesEtat;
  var jeton = function (attr, valeur, actif, contenu) {
    return '<button type="button" class="btn btn-sm ' + (actif ? 'btn-primary' : 'btn-outline-primary') + '" ' + attr + '="' + valeur + '" aria-pressed="' + actif + '">' + contenu + '</button>';
  };
  var html = '<p class="la-etape">1. Ma situation</p><p class="la-aide-etape">Vous pouvez en choisir plusieurs, par exemple « Jeunes » et « Santé et handicap » si les deux vous concernent.</p><div class="la-jetons">' + AIDES_ENTONNOIR.map(function (s) {
    return jeton('data-aides-situation', s[0], e.situations.indexOf(s[0]) !== -1, _lesAidesIcone(s[2]) + _lesAidesEchapper(s[1]));
  }).join('') + '</div>' + (e.note ? '<div class="comprendre-le-cadre-encart mt-2"><i class="bi bi-info-circle" aria-hidden="true"></i> ' + _lesAidesEchapper(e.note) + '</div>' : '');
  if (!e.situations.length) { return html; }
  html += '<p class="la-etape">2. Mon besoin précis</p><p class="la-aide-etape">Là aussi, vous pouvez en choisir plusieurs.</p>';
  AIDES_ENTONNOIR.filter(function (s) { return e.situations.indexOf(s[0]) !== -1; }).forEach(function (sit) {
    html += '<div class="la-groupe-sit">' + (e.situations.length > 1 ? '<p class="la-groupe-sit-titre">' + _lesAidesIcone(sit[2]) + _lesAidesEchapper(sit[1]) + '</p>' : '') + '<div class="la-jetons la-besoins">' + sit[3].map(function (b) {
      return jeton('data-aides-besoin', b, e.besoins.indexOf(b) !== -1, _lesAidesEchapper(AIDES_BESOINS[b]));
    }).join('') + '</div></div>';
  });
  if (!e.besoins.length) { return html; }
  var q = lesAidesQuestions(_lesAidesPool(), e.reponses, _lesAidesAgeChoisi(), _lesAidesReglages(), _lesAidesCoherence());
  var groupes = q.familles.map(function (f) {
    return '<div class="la-groupe"><p class="la-groupe-titre">' + _lesAidesEchapper(f.titre) + '</p><div class="la-jetons">' + f.reponses.map(function (r) {
      return jeton('data-aides-rep', f.famille + ':' + r.code, r.actif, _lesAidesEchapper(r.texte) + ' ' + _lesAidesCompte(r.n));
    }).join('') + '</div></div>';
  });
  if (q.rapide) {
    groupes.push('<div class="la-groupe"><p class="la-groupe-titre">Mon délai</p><div class="la-jetons">' + jeton('data-aides-rapide', '1', e.rapide, 'J’ai besoin d’une réponse rapide') + '</div></div>');
  }
  if (q.ages.length) {
    groupes.push('<div class="la-groupe"><p class="la-groupe-titre">Mon âge</p><div class="la-jetons">' + q.ages.map(function (a) {
      return jeton('data-aides-age', a.i, a.actif, _lesAidesEchapper(a.texte) + ' ' + _lesAidesCompte(a.n));
    }).join('') + '</div></div>');
  }
  if (!groupes.length) { return html; }
  var dejaRepondu = e.rapide || e.age !== null || Object.keys(e.reponses).some(function (f) { return e.reponses[f].length; });
  return html + '<div id="lesAidesAffiner"><p class="la-etape">3. Pour affiner</p><p class="la-aide-etape">À compléter si vous le souhaitez. À côté de chaque réponse : le nombre d’aides affichées si vous la choisissez, y compris celles ouvertes à tous.</p>' + groupes.join('') +
    (dejaRepondu ? '<div class="la-jetons"><button type="button" class="btn btn-sm la-effacer" data-aides-raz><i class="bi bi-x-circle" aria-hidden="true"></i> Effacer mes choix</button></div>' : '') + '</div>';
}

function _lesAidesRenduDepartement() {
  var dep = _lesAidesDepartement();
  return '<span>Mon département :</span>' + [['24', 'Dordogne'], ['87', 'Haute-Vienne']].map(function (d) {
    var actif = dep === d[0];
    return '<button type="button" class="btn btn-sm ' + (actif ? 'btn-secondary' : 'btn-outline-secondary') + '" data-aides-departement="' + d[0] + '" aria-pressed="' + actif + '">' + d[1] + '</button>';
  }).join('');
}

// Les rayons d'une situation : ceux que AIDES_SITUATION_DU_RAYON range dans cette situation (une seule source).
function _lesAidesRayonsDeLaSituation(situation) {
  return Object.keys(AIDES_SITUATION_DU_RAYON).filter(function (r) { return AIDES_SITUATION_DU_RAYON[r] === situation; });
}

function _lesAidesRenduStructures() {
  if (!_lesAidesStr.ouvert) { return ''; }
  var dep = _lesAidesDepartement();
  var entete = '<div class="la-structures-entete"><h2 class="la-repertoire-titre"><i class="bi bi-geo-alt" aria-hidden="true"></i> Structures près de chez moi</h2>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" data-aides-str-replier><i class="bi bi-chevron-up" aria-hidden="true"></i> Replier</button></div>';
  if (!dep) {
    return '<div class="la-structures">' + entete + '<p>Dans quel département cherchez-vous ?</p><div class="la-jetons">' +
      [['24', 'Dordogne'], ['87', 'Haute-Vienne']].map(function (d) { return '<button type="button" class="btn btn-outline-secondary" data-aides-departement="' + d[0] + '">' + d[1] + '</button>'; }).join('') + '</div></div>';
  }
  var chips = AIDES_SITUATIONS.map(function (x) {
    var actif = _lesAidesStr.besoin === x[0];
    return '<button type="button" class="btn btn-sm ' + (actif ? 'btn-primary' : 'btn-outline-primary') + '" data-aides-str-besoin="' + x[0] + '" aria-pressed="' + actif + '">' + _lesAidesIcone(AIDES_SITUATION_ICONES[x[0]]) + x[1] + '</button>';
  }).join('');
  var corps;
  var r = _lesAidesStr.reponse;
  if (!_lesAidesStr.besoin) { corps = '<p class="text-muted text-center mb-0">Choisissez ce dont vous avez besoin : les structures de votre département s’affichent ici.</p>'; }
  else if (!r) { corps = '<p class="text-muted mb-0" role="status">Recherche en cours…</p>'; }
  else if (r.erreur) { corps = '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle" aria-hidden="true"></i> La liste des structures n’a pas pu s’afficher. Réessayez dans un instant.</div>'; }
  else if (!r.total) { corps = '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle" aria-hidden="true"></i> Pas encore de structure pour ce besoin dans votre département. Un conseiller peut vous orienter.</div>'; }
  else {
    var montrees = r.cartes.slice(0, _lesAidesStr.nb);
    corps = '<p class="small mb-2"><strong>' + _lesAidesEchapper(r.dans) + '</strong> : ' + r.total + (r.total > 1 ? ' structures' : ' structure') + '</p>' + r.notes + montrees.join('') +
      (r.total > montrees.length ? '<div class="text-center mt-2"><button type="button" class="btn btn-outline-primary" data-aides-str-plus>Voir plus de structures</button></div>' : '');
  }
  return '<div class="la-structures">' + entete + '<p class="mb-2">Pour quel besoin ?</p><div class="la-jetons mb-3">' + chips + '</div><div class="text-start">' + corps + '</div></div>';
}

function _lesAidesChargerStructures() {
  if (!_lesAidesStr.ouvert || !_lesAidesStr.besoin || !_lesAidesDepartement() || typeof monTerritoireStructuresDesRayons !== 'function') { return; }
  var cle = _lesAidesStr.besoin + '|' + _lesAidesDepartement();
  if (_lesAidesStr.cle === cle && _lesAidesStr.reponse) { return; }
  _lesAidesStr.cle = cle;
  _lesAidesStr.reponse = null;
  monTerritoireStructuresDesRayons(_lesAidesRayonsDeLaSituation(_lesAidesStr.besoin), function (rep) {
    if (_lesAidesStr.cle !== cle) { return; }
    _lesAidesStr.reponse = (rep && !rep.sansDepartement) ? rep : { erreur: true };
    var z = document.getElementById('lesAidesStructures');
    if (z) { z.innerHTML = _lesAidesRenduStructures(); }
  });
}

function _lesAidesActualiserStructures() {
  var z = document.getElementById('lesAidesStructures');
  if (z) { z.innerHTML = _lesAidesRenduStructures(); }
  _lesAidesChargerStructures();
}

// Brique « Décrire ma situation » (modules/les-aides/situation.js) : une seule entrée sous les choix, dont le libellé suit l’avancement (consigne 938).
function _lesAidesNomDepartement() { return typeof lesAidesSituationNomDepartement === 'function' ? lesAidesSituationNomDepartement(_lesAidesDepartement()) : ''; }
function _lesAidesSituationChips() {
  var e = _lesAidesEtat, c = [];
  AIDES_ENTONNOIR.forEach(function (s) { if (e.situations.indexOf(s[0]) !== -1) { c.push({ id: 'sit:' + s[0], kind: 'sit', texte: s[1], affiche: 'Situation : ' + s[1] }); } });
  e.besoins.forEach(function (b) { c.push({ id: 'bes:' + b, kind: 'bes', texte: AIDES_BESOINS[b], affiche: 'Besoin : ' + AIDES_BESOINS[b] }); });
  Object.keys(e.reponses).forEach(function (f) {
    var famille = AIDES_CRITERES.filter(function (x) { return x[0] === f; })[0];
    (e.reponses[f] || []).forEach(function (code) { c.push({ id: 'rep:' + f + ':' + code, kind: 'rep', famille: f, texte: (famille ? famille[1] + ' : ' : '') + _lesAidesLibelleReponse(code) }); });
  });
  _lesAidesAgeChoisi();
  if (e.age !== null && AIDES_TRANCHES_AGE[e.age]) { c.push({ id: 'age', kind: 'age', texte: AIDES_TRANCHES_AGE[e.age][2], affiche: 'Mon âge : ' + AIDES_TRANCHES_AGE[e.age][2] }); }
  if (e.rapide) { c.push({ id: 'rapide', kind: 'rapide', texte: 'J’ai besoin d’une réponse rapide' }); }
  if (String(e.texte).trim()) { c.push({ id: 'recherche', kind: 'recherche', texte: String(e.texte).trim(), affiche: 'Ma recherche : ' + String(e.texte).trim() }); }
  if (_lesAidesNomDepartement()) { c.push({ id: 'dep', kind: 'dep', texte: _lesAidesNomDepartement(), affiche: 'Mon département : ' + _lesAidesNomDepartement() }); }
  return c;
}
function _lesAidesSituationCfg() {
  return {
    libelle: function () {
      var e = _lesAidesEtat;
      if (e.besoins.length || String(e.texte).trim()) { return { bouton: 'J’ai d’autres questions', aide: 'Compléments d’information : cumul des aides, compatibilité, votre statut…' }; }
      if (e.situations.length) { return { bouton: 'Décrire ma situation', aide: 'Vous ne retrouvez pas votre besoin ? Vos choix sont repris.' }; }
      return { bouton: 'Décrire ma situation', aide: 'Vous ne trouvez pas votre cas, ou il est plus complexe ?' };
    },
    chips: _lesAidesSituationChips,
    titreChoix: 'Vos choix sur la page',
    libelleFermer: 'Revenir aux aides'
  };
}

function _lesAidesActualiser() {
  var zone = document.getElementById('lesAidesResultats');
  if (zone) { zone.innerHTML = _lesAidesRenduResultats(); }
  var entonnoir = document.getElementById('lesAidesEntonnoir');
  if (entonnoir) { entonnoir.innerHTML = _lesAidesRenduEntonnoir(); }
  var departement = document.getElementById('lesAidesDepartement');
  if (departement) { departement.innerHTML = _lesAidesRenduDepartement(); }
  _lesAidesActualiserStructures();
  if (typeof lesAidesSituationActualiser === 'function') { lesAidesSituationActualiser('page'); }
}

// Disquette (sauvegarde de session) : les choix faits dans le filtre (situations, besoins, réponses, âge) suivent la personne ; le département et la commune sont déjà gardés à part (territoire).
// Seuls des codes connus sont repris d'un fichier : un fichier ancien ou abîmé ne casse jamais la page.
function lesAidesExporterEtatPourSauvegarde() {
  var e = _lesAidesEtat;
  if (!e.situations.length && !e.besoins.length && !e.texte) { return null; }
  return { situations: e.situations.slice(), besoins: e.besoins.slice(), reponses: JSON.parse(JSON.stringify(e.reponses)), age: e.age, rapide: !!e.rapide, texte: e.texte };
}
function lesAidesRestaurerEtatDepuisSauvegarde(etat) {
  _lesAidesEtat = _lesAidesEtatVide();
  if (!etat || typeof etat !== 'object') { return; }
  var e = _lesAidesEtat;
  var sitsConnues = AIDES_ENTONNOIR.map(function (s) { return s[0]; });
  (Array.isArray(etat.situations) ? etat.situations : []).forEach(function (c) { if (sitsConnues.indexOf(c) !== -1 && e.situations.indexOf(c) === -1) { e.situations.push(c); } });
  (Array.isArray(etat.besoins) ? etat.besoins : []).forEach(function (c) {
    var dansUneSituationChoisie = AIDES_ENTONNOIR.some(function (s) { return e.situations.indexOf(s[0]) !== -1 && s[3].indexOf(c) !== -1; });
    if (AIDES_BESOINS[c] && dansUneSituationChoisie && e.besoins.indexOf(c) === -1) { e.besoins.push(c); }
  });
  if (etat.reponses && typeof etat.reponses === 'object') {
    AIDES_CRITERES.forEach(function (f) {
      var codes = (Array.isArray(etat.reponses[f[0]]) ? etat.reponses[f[0]] : []).filter(function (c) { return f[2][c]; });
      if (codes.length) { e.reponses[f[0]] = codes; }
    });
  }
  if (typeof etat.age === 'number' && etat.age >= 0 && etat.age < AIDES_TRANCHES_AGE.length) { e.age = etat.age; }
  e.rapide = etat.rapide === true;
  e.texte = typeof etat.texte === 'string' ? etat.texte.slice(0, 200) : '';
}
function lesAidesReinitialiser() { _lesAidesEtat = _lesAidesEtatVide(); }

// « Revoir la présentation » met la présentation par-dessus la page ; « Revenir à cette partie » revient en arrière (même principe que « Qui fait quoi »).
var _lesAidesDetourPresentation = false;
var _lesAidesDetourEmpile = false;
function _lesAidesRevoirPresentation() {
  _lesAidesDetourPresentation = true;
  _lesAidesDetourEmpile = true;
  naviguerVers('les-aides-intro');
}
function lesAidesRevenirDeLaPresentation() {
  _lesAidesDetourPresentation = false;
  var rouvrir = function () { if (typeof pageActuelle === 'undefined' || pageActuelle !== 'les-aides') { naviguerVers('les-aides'); } };
  if (_lesAidesDetourEmpile && typeof history !== 'undefined' && history.back) { _lesAidesDetourEmpile = false; history.back(); setTimeout(rouvrir, 400); } else { rouvrir(); }
}
window.lesAidesRevenirDeLaPresentation = lesAidesRevenirDeLaPresentation;

function pageLesAides() {
  _lesAidesDetourPresentation = false;
  var annuaire = (typeof mtOuvert === 'function' && mtOuvert());
  app.innerHTML =
    (typeof barreRepereNavigation === 'function' ? barreRepereNavigation([{ label: 'Les aides' }], 0) : '') +
    (typeof htmlBoutonRevoirModule === 'function' ? htmlBoutonRevoirModule('btnLesAidesRevoirIntro', 'bi-life-preserver', 'Revoir la présentation', false) : '') +
    '<div class="la-page' + (_lesAidesEtat.texte.trim() ? ' la-avec-texte' : '') + '">' +
      '<div class="text-center mb-3"><h1><i class="bi bi-life-preserver" aria-hidden="true"></i> Les aides</h1>' +
      '<p class="mb-0">Dites ce dont vous avez besoin, avec vos mots.</p></div>' +
      '<div class="la-jetons la-departement mb-3" id="lesAidesDepartement">' + _lesAidesRenduDepartement() + '</div>' +
      '<div class="input-group input-group-lg mb-2">' +
        '<span class="input-group-text" aria-hidden="true"><i class="bi bi-search"></i></span>' +
        '<input type="search" class="form-control" id="lesAidesRecherche" placeholder="Exemple : loyer, essence, fin de chômage" aria-label="Rechercher une aide" autocomplete="off" value="' + _lesAidesEchapper(_lesAidesEtat.texte) + '">' +
        '<button type="button" class="btn la-effacer" data-aides-effacer>Effacer</button>' +
      '</div>' +
      '<div class="la-entonnoir mb-3" id="lesAidesEntonnoir">' + _lesAidesRenduEntonnoir() + '</div>' +
      (typeof lesAidesSituationHtml === 'function' ? lesAidesSituationHtml('page', _lesAidesSituationCfg()) : '') +
      '<div class="la-repertoire"><h2 class="la-repertoire-titre"><i class="bi bi-journal-text" aria-hidden="true"></i> Le répertoire de toutes les aides</h2>' +
      '<p class="mb-0">Ce répertoire rassemble tout ce qui peut aider : de l’argent, mais aussi un logement, un transport, des soins, une formation, un accompagnement. Toutes ces aides ne sont pas faites pour vous : pour chacune, il est indiqué à qui elle s’adresse.</p></div>' +
      '<div id="lesAidesResultats">' + _lesAidesRenduResultats() + '</div>' +
      '<div class="comprendre-le-cadre-encart la-info mt-3"><i class="bi bi-info-circle-fill" aria-hidden="true"></i><div><p>Cette page ne calcule pas vos droits : chaque aide vous renvoie vers le site officiel ou l’organisme qui permet de les calculer, et c’est lui qui décide.</p><p>Chaque aide vous donne aussi le lien officiel et la structure à contacter, pour que vous puissiez tout vérifier vous-même.</p></div></div>' +
      '<div class="la-deux-boutons mt-3">' +
        '<a class="btn btn-outline-secondary" href="https://www.mesdroitssociaux.gouv.fr" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Estimer mes droits (site officiel)</a>' +
        (annuaire ? '<button type="button" class="btn btn-outline-secondary" data-aides-structures><i class="bi bi-geo-alt" aria-hidden="true"></i> Trouver une structure près de chez moi</button>' : '') +
      '</div>' +
      '<div id="lesAidesStructures">' + _lesAidesRenduStructures() + '</div>' +
    '</div>' +
    (typeof barreNavigation === 'function'
      ? '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: "naviguerVers('cv')" }) + '</div>'
      : '');

  var revoir = document.getElementById('btnLesAidesRevoirIntro');
  if (revoir) { revoir.addEventListener('click', _lesAidesRevoirPresentation); }
  var champ = document.getElementById('lesAidesRecherche');
  champ.addEventListener('input', function () {
    _lesAidesEtat.texte = champ.value;
    app.querySelector('.la-page').classList.toggle('la-avec-texte', !!champ.value.trim());
    document.getElementById('lesAidesResultats').innerHTML = _lesAidesRenduResultats();
  });
  // Préchargement : dès que le pointeur, le doigt ou le clavier arrive sur une carte, CETTE fiche est lue en arrière-plan, pour qu'elle s'ouvre sans attente (consignes 960 et 965).
  var prechargerCarte = function (e) {
    var c = e.target.closest ? e.target.closest('[data-aides-fiche]') : null;
    if (c && typeof comprendreLeCadrePrechargerFiche === 'function') { var rf = c.dataset.aidesFiche.split('/'); comprendreLeCadrePrechargerFiche(rf[0], rf[1]); }
  };
  app.querySelector('.la-page').addEventListener('mouseover', prechargerCarte);
  app.querySelector('.la-page').addEventListener('focusin', prechargerCarte);
  app.querySelector('.la-page').addEventListener('touchstart', prechargerCarte, { passive: true });
  app.querySelector('.la-page').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) { return; }
    if (b.hasAttribute('data-aides-effacer')) { _lesAidesEtat = _lesAidesEtatVide(); champ.value = ''; _lesAidesActualiser(); champ.focus(); return; }
    if (b.hasAttribute('data-aides-replier')) { _lesAidesEtat.tout = false; _lesAidesActualiser(); window.scrollTo(0, 0); return; }
    if (b.hasAttribute('data-aides-tout')) { _lesAidesEtat.tout = true; _lesAidesActualiser(); return; }
    var e = _lesAidesEtat;
    var suivre = null; // le bouton à retrouver après le nouveau dessin, pour garder le focus clavier
    e.note = '';
    if (b.dataset.aidesSituation) {
      var choisie = b.dataset.aidesSituation;
      var sit = AIDES_ENTONNOIR.filter(function (x) { return x[0] === choisie; })[0];
      var posSit = e.situations.indexOf(choisie);
      if (posSit !== -1) {
        // on retire la situation, et avec elle les besoins qu’elle avait apportés
        e.situations.splice(posSit, 1);
        if (sit) { e.besoins = e.besoins.filter(function (x) { return sit[3].indexOf(x) === -1; }); }
      } else {
        // « Jeunes » et « Retraite et après 55 ans » ne vont pas ensemble : on garde le dernier choix et on le dit.
        var contraire = choisie === 'jeunes' ? 'age' : (choisie === 'age' ? 'jeunes' : '');
        var posC = contraire ? e.situations.indexOf(contraire) : -1;
        if (posC !== -1) {
          var sitC = AIDES_ENTONNOIR.filter(function (x) { return x[0] === contraire; })[0];
          e.situations.splice(posC, 1);
          if (sitC) { e.besoins = e.besoins.filter(function (x) { return sitC[3].indexOf(x) === -1; }); }
          e.note = '« ' + (sitC ? sitC[1] : '') + ' » a été retiré : cette situation ne va pas avec « ' + (sit ? sit[1] : '') + ' », qui concerne un autre âge.';
        }
        e.situations.push(choisie);
        if (sit && sit[3].length === 1) { e.besoins.push(sit[3][0]); }
      }
      e.reponses = {}; e.age = null; e.rapide = false;
      suivre = 'data-aides-situation';
    } else if (b.dataset.aidesBesoin) {
      var posB = e.besoins.indexOf(b.dataset.aidesBesoin);
      if (posB === -1) {
        e.besoins.push(b.dataset.aidesBesoin);
        if (typeof trackEvenement === 'function') { trackEvenement('les_aides_besoin_choisi', { besoin: b.dataset.aidesBesoin }); }
      } else { e.besoins.splice(posB, 1); }
      e.reponses = {}; e.age = null; e.rapide = false;
      suivre = 'data-aides-besoin';
    } else if (b.dataset.aidesRep) {
      var fc = b.dataset.aidesRep.split(':');
      var l = e.reponses[fc[0]] || [];
      var pos = l.indexOf(fc[1]);
      if (pos === -1) { l.push(fc[1]); } else { l.splice(pos, 1); }
      e.reponses[fc[0]] = l;
      suivre = 'data-aides-rep';
    } else if (b.dataset.aidesAge !== undefined) {
      var i = +b.dataset.aidesAge;
      e.age = e.age === i ? null : i;
      suivre = 'data-aides-age';
    } else if (b.hasAttribute('data-aides-rapide')) {
      e.rapide = !e.rapide;
      suivre = 'data-aides-rapide';
    } else if (b.hasAttribute('data-aides-raz')) {
      e.reponses = {}; e.age = null; e.rapide = false;
    }
    if (b.dataset.aidesSituation || b.dataset.aidesBesoin || b.dataset.aidesRep || b.dataset.aidesAge !== undefined || b.hasAttribute('data-aides-rapide') || b.hasAttribute('data-aides-raz')) {
      _lesAidesActualiser();
      if (suivre) {
        var meme = app.querySelector('[' + suivre + '="' + b.getAttribute(suivre) + '"]');
        if (meme) { meme.focus(); }
      }
      return;
    }
    if (b.dataset.aidesDepartement) {
      if (_lesAidesDepartement() === b.dataset.aidesDepartement) { if (typeof oublierDepartementRessources === 'function') { oublierDepartementRessources(); } }
      else if (typeof memoriserDepartementRessources === 'function') { memoriserDepartementRessources(b.dataset.aidesDepartement); }
      _lesAidesActualiser();
      return;
    }
    if (b.hasAttribute('data-aides-structures')) {
      _lesAidesStr.ouvert = true;
      if (!_lesAidesStr.besoin && _lesAidesEtat.situations.length) { _lesAidesStr.besoin = _lesAidesEtat.situations[0]; }
      _lesAidesActualiserStructures();
      var zs = document.getElementById('lesAidesStructures');
      if (zs && zs.scrollIntoView) { zs.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      if (typeof trackEvenement === 'function') { trackEvenement('les_aides_structures_ouvertes'); }
      return;
    }
    if (b.hasAttribute('data-aides-str-replier')) { _lesAidesStr.ouvert = false; _lesAidesActualiserStructures(); return; }
    if (b.hasAttribute('data-aides-str-plus')) { _lesAidesStr.nb += 6; _lesAidesActualiserStructures(); return; }
    if (b.dataset.aidesStrBesoin) {
      _lesAidesStr.besoin = _lesAidesStr.besoin === b.dataset.aidesStrBesoin ? '' : b.dataset.aidesStrBesoin;
      _lesAidesStr.nb = 6; _lesAidesStr.reponse = null; _lesAidesStr.cle = '';
      _lesAidesActualiserStructures();
      return;
    }
    if (b.dataset.aidesFiche) {
      var parts = b.dataset.aidesFiche.split('/');
      if (typeof trackEvenement === 'function') { trackEvenement('les_aides_fiche_ouverte', { rayon: parts[0] }); }
      comprendreLeCadreOuvrirFiche(parts[0], parts[1], null, null, null, true);
    }
  });
  if (typeof trackEvenement === 'function') { trackEvenement('les_aides_affichee'); }
}
