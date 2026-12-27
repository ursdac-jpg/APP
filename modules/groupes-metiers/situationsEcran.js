/* ============================================================
   « Des situations concrètes » (consigne 1104, maquette docs/MAQUETTE_SITUATIONS_CONCRETES_2026-12-25.html) : l'invitation au-dessus
   des métiers proposés, une situation à la fois (dans la page), puis le résumé et ce que chaque carte en dit. Branché sur trois
   listes du module « Explorer les métiers » : le questionnaire (cle 'q'), « Partir de vos envies » (cle 'envies') et « Chercher un
   métier » (cle 'metier') ; et sur « Votre profil » (cle 'profil', consigne 1110), où la question s'affiche dans le bloc.
   Les réponses restent le temps de la visite : elles ne vont pas dans la disquette. La règle de tri est dans situations.js.
   ============================================================ */

var SIT_ORIGINES = { q: { vue: 'resultat', chemin: 'q' }, envies: { vue: 'resultats2', chemin: 'actions' }, metier: { vue: 'metier', chemin: 'metier' } };
// « Votre profil » n'a pas d'état de module : ses réponses sont gardées ici, et oubliées dès que le dossier change (autre personne, effacement, disquette relue).
var _sitProfil = { dossier: null, etat: {} };
function sitEtatProfil() {
  if (_sitProfil.dossier !== dossier) { _sitProfil = { dossier: dossier, etat: {} }; }
  return _sitProfil.etat;
}

function _sitEtat(etat, cle) {
  if (!etat.sit) { etat.sit = {}; }
  if (!etat.sit[cle]) { etat.sit[cle] = { reponses: {}, signature: '', premiere: [], suite: [], series: 1, rang: 0, trie: false, avant: null }; }
  return etat.sit[cle];
}
function _sitPosees(s) { return s.series > 1 ? s.premiere.concat(s.suite) : s.premiere; }
function _sitParCode() { return typeof COMPETENCES_ROME !== 'undefined' ? COMPETENCES_ROME.parCode : null; }
function _sitPhrase(id) {
  var s = SITUATIONS_METIERS.filter(function (x) { return x[0] === id; })[0];
  return s ? s[2] : '';
}

// Les situations d'une liste, choisies parmi les métiers sortis du test. Un autre résultat de test refait le choix ; les réponses déjà données restent.
function sitPreparer(etat, cle, signature, codes) {
  var s = _sitEtat(etat, cle), parCode = _sitParCode();
  if (parCode && s.signature !== signature) {
    s.premiere = sitChoisir(codes, SITUATIONS_METIERS, parCode);
    s.suite = sitChoisir(codes, SITUATIONS_METIERS, parCode, s.premiere);
    s.signature = signature; s.series = 1; s.rang = 0;
  }
  return s;
}
function sitTrie(etat, cle) { return !!(_sitParCode() && _sitEtat(etat, cle).trie); }
function sitListe(etat, cle, liste, codeDe) {
  return sitTrie(etat, cle) ? sitTrier(liste, codeDe, _sitEtat(etat, cle).reponses, _sitParCode()) : liste;
}

// ---------------- Au-dessus de la liste ----------------
function _sitPastilles(ids, classes) {
  return ids.map(function (id) { return '<span class="' + classes + '">' + _gmE(_sitPhrase(id)) + '</span>'; }).join(' ');
}
function _sitBouton(action, cle, icone, libelle, classes) {
  return '<button type="button" class="btn ' + (classes || 'btn-outline-primary') + '" data-cml="' + action + '" data-cle="' + cle + '"><i class="bi ' + icone + '" aria-hidden="true"></i> ' + libelle + '</button>';
}
function sitBlocHTML(etat, cle) {
  var s = _sitEtat(etat, cle);
  if (s.enCours && _sitPosees(s).length) { return '<div class="cml-bloc sit-question" id="sitBloc"><h3>Des situations concrètes</h3>' + sitQuestionHTML(etat, cle) + '</div>'; }
  // Une liste déjà rangée garde son résumé, même devenue trop courte pour de nouvelles situations : on peut toujours revenir en arrière.
  if (!_sitParCode() || (!s.trie && s.premiere.length < 3)) { return ''; }
  if (!s.trie) {
    var commence = Object.keys(s.reponses).length > 0;
    return '<div class="cml-bloc sit-bloc" id="sitBloc"><h3>Pour mieux choisir : des situations concrètes</h3><p class="mb-2">' + (s.premiere.length === 10 ? 'Dix' : s.premiere.length) +
      ' situations du travail réel. Dites si vous vous verriez les faire. Les métiers de votre liste qui les demandent passent devant. Aucun métier n’est retiré ni ajouté. Prenez le temps qu’il vous faut.</p>' +
      _sitBouton('sit-commencer', cle, 'bi-list-check', commence ? 'Reprendre les situations' : 'Commencer', 'btn-primary') + '</div>';
  }
  var dites = function (v) { return Object.keys(s.reponses).map(Number).filter(function (id) { return s.reponses[id] === v; }); };
  var oui = dites('oui'), non = dites('non'), rien = '<span class="cml-note">rien de coché.</span>';
  return '<div class="cml-bloc sit-bloc sit-avis" id="sitBloc"><h3>Votre liste suit vos réponses</h3>' +
    '<p class="mb-1"><i class="bi bi-check-lg" aria-hidden="true"></i> <b>Vous vous verriez :</b> ' + (oui.length ? _sitPastilles(oui, 'cml-pill-fd fac') : rien) + '</p>' +
    '<p class="mb-2"><i class="bi bi-dash-circle" aria-hidden="true"></i> <b>Pas pour vous :</b> ' + (non.length ? _sitPastilles(non, 'cml-pill-ev') : rien) + '</p>' +
    '<p class="cml-note mb-2">Ces réponses ne disent pas ce que vous savez faire. Elles peuvent changer.</p><div class="sit-boutons">' +
    _sitBouton('sit-commencer', cle, 'bi-pencil', 'Modifier mes réponses') +
    (s.series === 1 && s.suite.length ? _sitBouton('sit-suite', cle, 'bi-plus-lg', s.suite.length + (s.suite.length > 1 ? ' situations de plus' : ' situation de plus')) : '') +
    _sitBouton('sit-sans', cle, 'bi-arrow-counterclockwise', cle === 'q' || cle === 'envies' ? 'Revenir à la liste du test' : 'Revenir à la liste d’avant') + '</div></div>';
}

// ---------------- Ce que chaque carte en dit ----------------
function sitCarteHTML(etat, cle, code) {
  if (!sitTrie(etat, cle) || !_sitParCode()[code]) { return ''; }
  var n = sitNote(code, _sitEtat(etat, cle).reponses, _sitParCode());
  return '<div class="sit-avis">' +
    (n.oui.length ? '<p class="mb-1"><i class="bi bi-check-lg" aria-hidden="true"></i> <b>Vous avez dit oui à :</b> ' + _sitPastilles(n.oui, 'cml-pill-fd fac') + '</p>' : '') +
    (n.non.length ? '<p class="mb-1"><i class="bi bi-dash-circle" aria-hidden="true"></i> <b>Il demande aussi, et vous avez dit non :</b> ' + _sitPastilles(n.non, 'cml-pill-ev') + '</p>' : '') +
    (!n.oui.length && !n.non.length ? '<p class="cml-note mb-0">Aucune de ces situations ne fait partie de ses tâches principales.</p>' : '') + '</div>';
}

// ---------------- L'écran : une situation à la fois ----------------
function sitQuestionHTML(etat, cle) {
  var s = _sitEtat(etat, cle), q = _sitPosees(s);
  var rang = Math.min(s.rang, q.length - 1), id = q[rang], reponse = s.reponses[id];
  var choix = function (v, icone, libelle) {
    return '<button type="button" class="btn ' + (reponse === v ? 'btn-primary' : 'btn-outline-primary') + '" aria-pressed="' + (reponse === v) + '" data-cml="sit-repondre" data-cle="' + cle + '" data-v="' + v + '"><i class="bi ' + icone + '" aria-hidden="true"></i> ' + libelle + '</button>';
  };
  return '<p class="cml-note mb-1">Situation ' + (rang + 1) + ' sur ' + q.length + '</p>' +
    '<div class="progress mb-3" aria-hidden="true"><div class="progress-bar" style="width:' + Math.round(100 * (rang + 1) / q.length) + '%"></div></div>' +
    '<p class="sit-phrase">' + _gmE(_sitPhrase(id)) + '</p><p>Est-ce que vous vous verriez le faire ?</p>' +
    '<div class="sit-choix">' + choix('oui', 'bi-check-lg', 'Oui, ça me plairait') + choix('non', 'bi-dash-circle', 'Non, pas pour moi') + choix('nsp', 'bi-question-lg', 'Je ne sais pas') + '</div>' +
    '<div class="sit-boutons">' + (rang ? _sitBouton('sit-precedente', cle, 'bi-arrow-left', 'Situation précédente', 'btn-outline-secondary') : '') +
    (q.some(function (x) { return s.reponses[x]; }) ? _sitBouton('sit-voir', cle, 'bi-list-ul', 'Voir ma liste maintenant', 'btn-outline-secondary') : '') +
    _sitBouton('sit-annuler', cle, 'bi-x-lg', 'Revenir à la liste sans changer', 'btn-outline-secondary') + '</div>';
}
cmvEnregistrerVue('situations', {
  titre: 'Des situations concrètes',
  barre: function () { return { retour: function (etat) { _sitAnnuler(etat); } }; },
  rendre: function (etat) {
    var cle = etat.sitCle, s = cle ? _sitEtat(etat, cle) : null;
    if (!s || !_sitPosees(s).length) { return '<p>Ces situations ne sont plus disponibles.</p><button type="button" class="btn btn-primary" data-cml="aller" data-vue="accueil">Revenir au début</button>'; }
    return '<div class="cml-bloc sit-question">' + sitQuestionHTML(etat, cle) + '</div>';
  }
});

// Début (ou reprise) des questions : on retient l'état d'avant pour « sans changer ».
function _sitDemarrer(s, series) {
  s.avant = { reponses: Object.assign({}, s.reponses), series: s.series };
  if (series) { s.series = series; }
  var q = _sitPosees(s);
  // « 10 situations de plus » commence à la onzième ; sinon à la première situation sans réponse, ou au début quand tout est répondu.
  var sans = q.findIndex(function (id) { return !s.reponses[id]; });
  s.rang = series ? s.premiere.length : Math.max(0, sans);
}
// Enregistre une réponse ; vrai tant qu'il reste une situation à voir.
function _sitNoter(s, v) {
  var q = _sitPosees(s);
  s.reponses[q[s.rang]] = v;
  if (s.rang + 1 < q.length) { s.rang++; return true; }
  return false;
}
// « Sans changer » : une liste déjà rangée retrouve les réponses qu'elle avait ; des réponses commencées sont gardées pour reprendre.
function _sitRestaurer(s) {
  if (s.trie && s.avant) { s.reponses = s.avant.reponses; s.series = s.avant.series; }
}
function _sitOuvrir(etat, cle, series) {
  _sitDemarrer(_sitEtat(etat, cle), series);
  etat.sitCle = cle;
  CMV_CHEMIN_DE_VUE.situations = SIT_ORIGINES[cle].chemin;
  cmvAller('situations');
}
// Retour à la liste, sur le bloc des situations (la page du résultat est longue).
function _sitRetour(etat, trie) {
  var s = _sitEtat(etat, etat.sitCle);
  s.trie = trie;
  etat.nbMetiersQ = 0; etat.nbMetiersA = {}; _gmEtat.plus = {};
  cmvAller(SIT_ORIGINES[etat.sitCle].vue);
  var bloc = document.getElementById('sitBloc');
  if (bloc) { bloc.scrollIntoView({ block: 'start' }); }
}
function _sitAnnuler(etat) {
  if (!etat.sitCle) { cmvAller('accueil'); return; }
  var s = _sitEtat(etat, etat.sitCle);
  _sitRestaurer(s);
  _sitRetour(etat, s.trie);
}

cmvEnregistrerAction('sit-commencer', function (el, etat) { _sitOuvrir(etat, el.getAttribute('data-cle')); return false; });
cmvEnregistrerAction('sit-suite', function (el, etat) { _sitOuvrir(etat, el.getAttribute('data-cle'), 2); return false; });
cmvEnregistrerAction('sit-sans', function (el, etat) { etat.sitCle = el.getAttribute('data-cle'); _sitRetour(etat, false); return false; });
cmvEnregistrerAction('sit-annuler', function (el, etat) { _sitAnnuler(etat); return false; });
cmvEnregistrerAction('sit-voir', function (el, etat) { _sitRetour(etat, true); return false; });
cmvEnregistrerAction('sit-precedente', function (el, etat) { var s = _sitEtat(etat, etat.sitCle); s.rang = Math.max(0, s.rang - 1); });
cmvEnregistrerAction('sit-repondre', function (el, etat) {
  if (_sitNoter(_sitEtat(etat, etat.sitCle), el.getAttribute('data-v'))) { return true; }
  _sitRetour(etat, true);
  return false;
});

// ---------------- « Votre profil » : les mêmes boutons, la question dans le bloc ----------------
function _sitProfilGeste(el) {
  var s = _sitEtat(sitEtatProfil(), 'profil'), geste = el.getAttribute('data-cml').slice(4), fini = false;
  if (geste === 'commencer' || geste === 'suite') { _sitDemarrer(s, geste === 'suite' ? 2 : 0); s.enCours = true; }
  else if (geste === 'precedente') { s.rang = Math.max(0, s.rang - 1); }
  else if (geste === 'repondre') { if (!_sitNoter(s, el.getAttribute('data-v'))) { s.trie = true; fini = true; } }
  else if (geste === 'voir') { s.trie = true; fini = true; }
  else if (geste === 'sans') { s.trie = false; fini = true; }
  else if (geste === 'annuler') { _sitRestaurer(s); fini = true; }
  else { return; }
  if (fini) { s.enCours = false; }
  var y = window.scrollY;
  pageRevelation(true);
  window.scrollTo(0, y);
  var bloc = document.getElementById('sitBloc');
  if (bloc) { bloc.scrollIntoView({ block: fini ? 'start' : 'nearest' }); }
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('#sitBloc [data-cml^="sit-"]');
    if (el && typeof pageActuelle !== 'undefined' && pageActuelle === 'revelation') { _sitProfilGeste(el); }
  });
}
