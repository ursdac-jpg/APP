/* ============================================================
   « Ce que fait ce métier » : LA rubrique, unique pour toute l'application (consignes 834 et 835).
   Un écran qui propose ou fait écrire un métier appelle une seule fonction, rien à câbler :
     metierTachesHTML(nom)                      sous un nom de métier
     metierTachesHTML(nom, { code })            quand le code du ROME est déjà connu
     metierTachesHTML(nom, { champ: 'idInput' }) sous un champ de saisie : la rubrique suit ce qui y est écrit
   Elle se charge, se met à jour et se referme toute seule. Affichage seulement : rien n'est ajouté au message envoyé à l'assistant,
   et le nom écrit par la personne ne change jamais. Le choix d'un nom proposé est gardé dans dossier.metiersTaches (donc sauvegardé).
   ============================================================ */

var CQM_NB_VISIBLES = 6;   // tâches visibles avant « Voir les autres tâches »
var _cqmOuverts = {};      // rubriques ouvertes (les pages se redessinent souvent)
var _cqmContexte = null;
var _cqmChargement = false;

function _cqmE(s) { return echapperAttribut(s == null ? '' : s); }
function _cqmTaches(code) { return (typeof COMPETENCES_ROME !== 'undefined') ? cmlTachesDuMetier(code, COMPETENCES_ROME) : []; }

function _cqmDossier() {
  if (!dossier.metiersTaches) { dossier.metiersTaches = { choisis: {}, refuses: {} }; }
  return dossier.metiersTaches;
}

function _cqmPret(avecRepertoire) {
  if (typeof COMPETENCES_ROME === 'undefined') { return false; }
  return !avecRepertoire || typeof REPERTOIRE_ROME !== 'undefined' || (typeof _repertoireRomeEtat !== 'undefined' && _repertoireRomeEtat === 'echec');
}
function _cqmCtx() {
  var rep = (typeof REPERTOIRE_ROME !== 'undefined') ? REPERTOIRE_ROME : null;
  if (!_cqmContexte || _cqmContexte.complet !== !!rep) {
    _cqmContexte = cqmPreparer({ base: baseMetiers, repertoire: rep, aDesTaches: function (c) { return !!(COMPETENCES_ROME.parCode[c] && COMPETENCES_ROME.parCode[c].length); } });
  }
  return _cqmContexte;
}

// Les données se chargent à la demande ; les rubriques en attente sont remplies sans redessiner la page (rien de saisi n'est perdu).
function _cqmCharger() {
  if (_cqmChargement) { return; }
  _cqmChargement = true;
  _chargerScriptUneFois('data/competencesRome.js', function (ok) {
    if (!ok) { _cqmChargement = false; return; }
    chargerRepertoireElargi(function () { _cqmChargement = false; _cqmRafraichir(); });
  });
}

function _cqmListe(code) {
  var t = _cqmTaches(code);
  return '<p class="small text-muted mb-2">Des phrases simples pour trouver vos mots. Gardez seulement ce que vous avez vraiment fait.</p><ul>' +
    t.map(function (x, i) { return '<li' + (i >= CQM_NB_VISIBLES ? ' class="cqm-suite" hidden' : '') + '>' + _cqmE(x) + '</li>'; }).join('') + '</ul>' +
    (t.length > CQM_NB_VISIBLES ? '<button type="button" class="btn btn-sm btn-outline-secondary" data-cqm-autres="1" aria-expanded="false">Voir les autres tâches</button>' : '');
}

// Ce qu'il faut montrer pour un nom : { corps } ou null (rien). « null » aussi tant que les données ne sont pas là.
function _cqmCorps(nom, codeConnu) {
  nom = String(nom || '').trim();
  if (!nom) { return null; }
  if (codeConnu) {
    if (!_cqmPret(false)) { _cqmCharger(); return null; }
    return _cqmTaches(codeConnu).length ? _cqmListe(codeConnu) : null;
  }
  if (!_cqmPret(true)) { _cqmCharger(); return null; }
  var cle = cqmCle(nom), d = _cqmDossier(), choisi = d.choisis[cle];
  if (choisi && _cqmTaches(choisi.code).length) {
    return '<p class="small mb-2">Tâches du métier que vous avez choisi : <strong>' + _cqmE(choisi.nom) + '</strong> <button type="button" class="btn btn-sm btn-outline-secondary ms-1" data-cqm-changer="' + _cqmE(cle) + '">Changer</button></p>' + _cqmListe(choisi.code);
  }
  var s = cqmReconnaitre(nom, _cqmCtx());
  if (s.type === 'reconnu') { return _cqmListe(s.code); }
  if (s.type === 'rien') { return null; }
  if (d.refuses[cle]) {
    return '<p class="mb-2">D’accord. Aucune tâche n’est affichée. Votre métier reste écrit comme vous l’avez mis.</p>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-cqm-revoir="' + _cqmE(cle) + '">Revoir les noms proposés</button>';
  }
  return '<p class="mb-2"><strong>' + (s.noms.length > 1 ? 'Est-ce l’un de ces métiers ?' : 'Est-ce ce métier ?') + '</strong></p><div class="cqm-noms">' +
    s.noms.map(function (m) { return '<button type="button" class="btn btn-outline-primary" data-cqm-choisir="' + _cqmE(cle) + '" data-cqm-code-choisi="' + _cqmE(m.code) + '" data-cqm-nom-choisi="' + _cqmE(m.nom) + '">' + _cqmE(m.nom) + '</button>'; }).join('') +
    '<button type="button" class="btn btn-outline-secondary" data-cqm-aucun="' + _cqmE(cle) + '">' + (s.noms.length > 1 ? 'Aucun de ceux-là' : 'Non') + '</button></div>';
}

function _cqmInterieur(nom, codeConnu) {
  var corps = _cqmCorps(nom, codeConnu);
  if (!corps) { return ''; }
  var cle = cqmCle(nom);
  return '<details class="cqm-tache" data-cqm-cle="' + _cqmE(cle) + '"' + (_cqmOuverts[cle] ? ' open' : '') + '><summary class="btn btn-outline-primary cqm-titre"><span><i class="bi bi-hammer" aria-hidden="true"></i> Ce que fait ce métier</span>' +
    '<i class="bi bi-chevron-down cqm-chevron" aria-hidden="true"></i></summary><div class="cqm-corps">' + corps + '</div></details>';
}

function metierTachesHTML(nom, opt) {
  opt = opt || {};
  nom = String(nom || '').trim();
  if (!nom && !opt.champ) { return ''; }
  return '<div data-cqm-zone="1" data-cqm-nom="' + _cqmE(nom) + '"' + (opt.code ? ' data-cqm-code="' + _cqmE(opt.code) + '"' : '') +
    (opt.champ ? ' data-cqm-champ="' + _cqmE(opt.champ) + '"' : '') + '>' + _cqmInterieur(nom, opt.code || '') + '</div>';
}

function _cqmRafraichir(cle) {
  Array.prototype.forEach.call(document.querySelectorAll('[data-cqm-zone]'), function (z) {
    var nom = z.getAttribute('data-cqm-nom');
    if (cle && cqmCle(nom) !== cle) { return; }
    z.innerHTML = _cqmInterieur(nom, z.getAttribute('data-cqm-code') || '');
  });
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('toggle', function (ev) {
    var d = ev.target;
    if (d && d.getAttribute && d.getAttribute('data-cqm-cle')) { _cqmOuverts[d.getAttribute('data-cqm-cle')] = d.open; }
  }, true);
  // Sous un champ de saisie : la rubrique suit le nom une fois écrit (à la sortie du champ, jamais à chaque lettre).
  document.addEventListener('change', function (ev) {
    var id = ev.target && ev.target.id;
    if (!id) { return; }
    Array.prototype.forEach.call(document.querySelectorAll('[data-cqm-champ]'), function (z) {
      if (z.getAttribute('data-cqm-champ') !== id) { return; }
      var nom = String(ev.target.value || '').trim();
      z.setAttribute('data-cqm-nom', nom);
      z.innerHTML = _cqmInterieur(nom, '');
    });
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-cqm-autres],[data-cqm-choisir],[data-cqm-aucun],[data-cqm-revoir],[data-cqm-changer]') : null;
    if (!b) { return; }
    if (b.hasAttribute('data-cqm-autres')) {
      var ouvert = b.getAttribute('aria-expanded') !== 'true';
      b.parentElement.querySelectorAll('li.cqm-suite').forEach(function (li) { li.hidden = !ouvert; });
      b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      b.textContent = ouvert ? 'Voir moins de tâches' : 'Voir les autres tâches';
      return;
    }
    var d = _cqmDossier(), cle;
    if (b.hasAttribute('data-cqm-choisir')) {
      cle = b.getAttribute('data-cqm-choisir');
      d.choisis[cle] = { code: b.getAttribute('data-cqm-code-choisi'), nom: b.getAttribute('data-cqm-nom-choisi') };
    } else if (b.hasAttribute('data-cqm-aucun')) { cle = b.getAttribute('data-cqm-aucun'); d.refuses[cle] = true; }
    else if (b.hasAttribute('data-cqm-revoir')) { cle = b.getAttribute('data-cqm-revoir'); delete d.refuses[cle]; }
    else { cle = b.getAttribute('data-cqm-changer'); delete d.choisis[cle]; }
    _cqmOuverts[cle] = true;
    _cqmRafraichir(cle);
  });
}
