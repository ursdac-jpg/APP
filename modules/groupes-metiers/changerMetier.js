'use strict';

/* « Votre profil » : rester dans son domaine, ou changer de métier (consigne 1116, maquette docs/MAQUETTE_CHANGER_DE_METIER_ET_PRIORITES_2026-12-26.html).
   Les choix de « Vos expériences » décrivent le passé. La personne qui veut changer dit ici ce qui l'attire maintenant : la liste des métiers suit alors ces envies,
   et les cartes rappellent ce qu'elle sait déjà faire. Sans réponse, rien ne change. Tout est dans dossier.changerMetier (donc dans la disquette) :
   { voie: null | 'rester' | 'changer' | 'completer', etape: null (pas commencé) | 0 à 2 (question en cours) | 3 (terminé), actions, activites, environnement, continuer }
   « continuer » (consigne 1148) : quand les expériences sont très différentes, les métiers exercés que la personne se verrait reprendre ;
   les métiers proches passent devant. Maquette : docs/MAQUETTE_PROFIL_CONTINUER_2026-12-26.html.
   « completer » (consigne 1138) : le passé n'aide pas (pas d'expérience, peu de métiers, expériences très différentes) ; les mêmes questions,
   la liste d'avant reste et des métiers s'ajoutent. Maquette : docs/MAQUETTE_PROFIL_ENVIES_2026-12-26.html. */

var CHM_QUESTIONS = [
  { champ: 'actions', titre: 'Qu’avez-vous envie de faire ?', max: 5 },
  { champ: 'activites', titre: 'Avec qui ou avec quoi ?', max: 5 },
  { champ: 'environnement', titre: 'Où vous verriez-vous travailler ?', max: 3 }
];
var CHM_MINIMUM = 3; // en tout, comme pour le reste de « Votre profil »
var CHM_FIN = CHM_QUESTIONS.length;
var CHM_PEU = 5; // en dessous, la liste tirée des expériences est jugée trop courte
var CHM_TEXTES_CAS = {
  peu: ['Il reste peu de métiers avec vos expériences', 'Dites ce qui vous attire : d’autres métiers vous seront proposés.'],
  sans: ['Dites ce qui vous attire', 'Sans expérience indiquée, la liste reste large. Trois questions courtes donnent des métiers plus proches de vous.'],
  court: ['Dites ce qui vous attire', 'Trois questions courtes suffisent pour proposer des métiers.'],
  differents: ['Vos expériences sont très différentes', 'Dites ce qui compte le plus pour la suite : des métiers choisis d’après vos réponses vous seront proposés.']
};

// Quand le passé n'aide pas : 'sans' (aucune expérience), 'peu' (moins de cinq métiers), 'differents' (trois domaines ou plus), sinon null.
// o = { experiences (nombre de postes écrits), restants, secteurs (un par métier exercé), cible (métier visé) }.
function chmCas(o) {
  if (o.cible) { return null; }
  if (!o.experiences) { return 'sans'; }
  if (o.restants < CHM_PEU) { return 'peu'; }
  return (o.secteurs || []).filter(function (s, i, l) { return s && l.indexOf(s) === i; }).length >= 3 ? 'differents' : null;
}

function chmEtat(dossier) {
  var e = (dossier && dossier.changerMetier) || {};
  var liste = function (l) { return Array.isArray(l) ? l.filter(function (x) { return typeof x === 'string'; }) : []; };
  return { voie: e.voie === 'rester' || e.voie === 'changer' || e.voie === 'completer' ? e.voie : null, etape: typeof e.etape === 'number' && e.etape >= 0 && e.etape <= CHM_FIN ? e.etape : null,
    actions: liste(e.actions), activites: liste(e.activites), environnement: liste(e.environnement), continuer: liste(e.continuer) };
}
// L'objectif « Changer de métier » vaut réponse : la question n'est pas reposée.
function chmVoie(dossier) { return chmEtat(dossier).voie || (dossier && dossier.objectif === 'reconversion' ? 'changer' : null); }
function chmNbEnvies(e) { return e.actions.length + e.activites.length + e.environnement.length; }
function chmActif(dossier) { var e = chmEtat(dossier); return chmVoie(dossier) === 'changer' && e.etape === CHM_FIN && chmNbEnvies(e) >= CHM_MINIMUM; }
function chmEnQuestions(dossier) { var e = chmEtat(dossier), v = chmVoie(dossier); return (v === 'changer' || v === 'completer') && e.etape !== null && e.etape < CHM_FIN; }
// Les réponses sont données et la liste d'avant reste : des métiers s'ajoutent.
function chmComplete(dossier) { var e = chmEtat(dossier); return chmVoie(dossier) === 'completer' && e.etape === CHM_FIN && chmNbEnvies(e) >= CHM_MINIMUM; }
// La carte n'a de sens qu'avec un métier derrière soi, ou quand la personne a dit vouloir changer.
function chmPropose(dossier) { return !!((dossier && dossier.experiences || []).length || chmVoie(dossier) === 'changer'); }

// Ce que la personne veut continuer, parmi les métiers exercés encore proposés (possibles). Ne vaut que là où la question se voit :
// expériences très différentes, sans changement de métier.
function chmContinuer(dossier, cas, possibles) {
  if (cas !== 'differents' || chmVoie(dossier) === 'changer' || chmEnQuestions(dossier)) { return []; }
  return chmEtat(dossier).continuer.filter(function (n) { return (possibles || []).indexOf(n) !== -1; });
}

// Le profil utilisé pour les métiers : les envies remplacent les choix du passé, les compétences restent.
function chmProfil(dossier, profil) {
  var e = chmEtat(dossier), copie = {};
  Object.keys(profil).forEach(function (k) { copie[k] = profil[k]; });
  copie.actions = e.actions; copie.activites = e.activites; copie.environnement = e.environnement;
  return copie;
}
// Les métiers qui ressemblent aux envies (même moteur que « Explorer les métiers »), sans ceux déjà exercés ni ceux avec peu d'offres.
function chmMetiers(dossier, exerces, max) {
  var e = chmEtat(dossier);
  var tous = cmlEntree2Metiers({ actions: e.actions, activites: e.activites, environnement: e.environnement }, 5000)
    .filter(function (m) { return (exerces || []).indexOf(m.nom) === -1; });
  return cmlMettreAPart(tous, function (m) { return { nom: m.nom, rome: m.rome, difficile: false }; }, function () { return false; }).principaux.slice(0, max);
}

// Un geste de la personne. Rend un message à afficher quand rien n'a changé (maximum atteint), sinon ''.
function chmGeste(dossier, geste, valeur) {
  var e = chmEtat(dossier);
  if (geste === 'chm-voie') {
    e.voie = valeur === 'changer' ? 'changer' : 'rester';
    if (e.voie === 'changer' && (e.etape === null || (e.etape === CHM_FIN && chmNbEnvies(e) < CHM_MINIMUM))) { e.etape = 0; }
  } else if (geste === 'chm-choix') {
    var i = String(valeur).indexOf(':'), champ = valeur.slice(0, i), id = valeur.slice(i + 1), q = CHM_QUESTIONS.filter(function (x) { return x.champ === champ; })[0];
    if (!q) { return ''; }
    var deja = e[champ].indexOf(id);
    if (deja !== -1) { e[champ].splice(deja, 1); }
    else if (e[champ].length < q.max) { e[champ].push(id); }
    else { return q.max + ' choix sont déjà faits. Retirez-en un pour en prendre un autre.'; }
  } else if (geste === 'chm-continuer') {
    var k = e.continuer.indexOf(valeur);
    if (k === -1) { e.continuer.push(valeur); } else { e.continuer.splice(k, 1); }
  } else if (geste === 'chm-pas') {
    var etape = (e.etape === null ? 0 : e.etape) + Number(valeur);
    if (etape < 0) { e.etape = null; e.voie = null; } else { e.etape = Math.min(CHM_FIN, etape); e.voie = e.voie === 'completer' ? 'completer' : 'changer'; }
  } else if (geste === 'chm-commencer') { e.voie = 'changer'; e.etape = 0; }
  else if (geste === 'chm-completer') { e.voie = 'completer'; e.etape = 0; }
  else if (geste === 'chm-retour') { e.voie = null; e.etape = null; }
  dossier.changerMetier = e;
  return '';
}

function _chmCatalogue(champ) {
  if (champ === 'actions') { return CATALOGUE_ACTIONS_PRO; }
  if (champ === 'activites') { return CATALOGUE_PERSONNES_MATERIELS_LIEUX; }
  return CATALOGUE_ENVIRONNEMENTS_TRAVAIL;
}
function _chmE(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function _chmLibelle(champ, id) {
  var res = id;
  _chmCatalogue(champ).some(function (g) { return g.items.some(function (it) { if (it.id === id) { res = it.label; return true; } return false; }); });
  return res;
}
function _chmBouton(geste, valeur, classes, contenu, suite) {
  return '<button type="button" class="btn ' + classes + '" style="min-height:46px" data-mc-act="' + geste + '" data-mc-c="' + _chmE(valeur) + '"' + (suite || '') + '>' + contenu + '</button>';
}

function _chmQuestionHTML(e, sansPasse) {
  var q = CHM_QUESTIONS[e.etape], pris = e[q.champ], dernier = e.etape === CHM_FIN - 1, trop = dernier && chmNbEnvies(e) < CHM_MINIMUM;
  var h = '<p class="cml-note mb-1">Question ' + (e.etape + 1) + ' sur ' + CHM_FIN + '</p><h4>' + q.titre + '</h4><p>' + (sansPasse ? 'Pensez à ce qui vous tente. ' : 'Pensez à la suite, pas à ce que vous avez déjà fait. ') + q.max + ' choix au plus. Vous pouvez passer une question.</p>';
  _chmCatalogue(q.champ).forEach(function (g) {
    h += '<p class="mb-1 mt-2"><b>' + _chmE(g.categorie) + '</b></p><div class="cml-jetons" role="group" aria-label="' + _chmE(g.categorie) + '">' + g.items.map(function (it) {
      var on = pris.indexOf(it.id) !== -1;
      return '<button type="button" class="cml-jt' + (on ? ' is-actif' : '') + '" data-mc-act="chm-choix" data-mc-c="' + q.champ + ':' + _chmE(it.id) + '" aria-pressed="' + on + '"><i class="bi bi-check-lg" aria-hidden="true"></i>' + _chmE(it.label) + '</button>';
    }).join('') + '</div>';
  });
  h += '<p class="mt-3 mb-2" role="status"><b>' + pris.length + ' choix sur ' + q.max + '.</b></p><div class="sit-boutons">' +
    _chmBouton('chm-pas', '-1', 'btn-outline-secondary', '<i class="bi bi-arrow-left" aria-hidden="true"></i> Retour') +
    _chmBouton('chm-pas', '1', 'btn-primary', (dernier ? 'Voir les métiers' : 'Continuer') + ' <i class="bi bi-arrow-right" aria-hidden="true"></i>', trop ? ' disabled' : '') + '</div>';
  if (trop) { h += '<p class="cml-note mt-2 mb-0">Choisissez au moins ' + CHM_MINIMUM + ' choses en tout pour voir des métiers.</p>'; }
  return h;
}

function _chmPastillesHTML(e) {
  return CHM_QUESTIONS.map(function (q) { return e[q.champ].map(function (id) { return '<span class="cml-chip-x">' + _chmE(_chmLibelle(q.champ, id)) + '</span>'; }).join(' '); }).join(' ');
}
// « Qu'aimeriez-vous continuer ? » : un bouton par métier exercé. possibles = les noms proposés au choix.
function _chmContinuerHTML(dossier, possibles) {
  if (!(possibles || []).length) { return ''; }
  var pris = chmEtat(dossier).continuer.filter(function (n) { return possibles.indexOf(n) !== -1; });
  return '<p class="mb-1"><b>Qu’aimeriez-vous continuer ?</b></p><p class="mb-2">Touchez ce que vous vous verriez reprendre : les métiers proches passent devant. Aucun métier n’est supprimé.</p>' +
    '<div class="d-flex flex-wrap gap-2 mb-2" role="group" aria-label="Ce que vous aimeriez continuer">' + possibles.map(function (n) {
      var on = pris.indexOf(n) !== -1;
      return _chmBouton('chm-continuer', n, on ? 'btn-primary' : 'btn-outline-primary', (on ? '<i class="bi bi-check-lg" aria-hidden="true"></i> ' : '') + _chmE(n), ' aria-pressed="' + on + '"');
    }).join('') + '</div>' +
    (pris.length ? '<p class="mb-2" role="status"><b>La liste commence par les métiers proches de : ' + _chmE(pris.join(', ')) + '.</b></p>' : '');
}

// La carte quand le passé n'aide pas : avant les questions, pendant, puis après. « Changer de métier » reste proposé à qui a une expérience.
function _chmCarteEnviesHTML(dossier, cas, refusent, possibles) {
  var e = chmEtat(dossier), passe = !!(dossier.experiences || []).length;
  if (chmEnQuestions(dossier)) { return '<div class="cml-bloc" id="chmBloc">' + _chmQuestionHTML(e, !passe) + '</div>'; }
  var changer = passe ? _chmBouton('chm-voie', 'changer', 'btn-outline-secondary', '<i class="bi bi-signpost-split" aria-hidden="true"></i> Changer de métier') : '';
  var continuer = cas === 'differents' ? _chmContinuerHTML(dossier, possibles) : '';
  if (chmComplete(dossier)) {
    return '<div class="cml-bloc" id="chmBloc">' + continuer + '<h3' + (continuer ? ' class="mt-3"' : '') + '>Ce qui vous attire</h3><div class="mb-2">' + _chmPastillesHTML(e) + '</div><div class="sit-boutons">' +
      _chmBouton('chm-completer', '', 'btn-outline-primary', '<i class="bi bi-pencil" aria-hidden="true"></i> Modifier mes réponses') +
      _chmBouton('chm-retour', '', 'btn-outline-secondary', '<i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Revenir à la liste d’avant') + changer + '</div></div>';
  }
  var t = CHM_TEXTES_CAS[cas] || CHM_TEXTES_CAS.court;
  var texte = continuer ? continuer + '<p class="mb-2 mt-3">Vous voulez aussi autre chose ? Trois questions courtes ajoutent des métiers choisis d’après vos réponses.</p>'
    : '<p class="mb-2">' + (cas === 'peu' && refusent ? 'Beaucoup demandent ce que vous ne voulez plus. ' : '') + t[1] + '</p>';
  return '<div class="cml-bloc" id="chmBloc"><h3>' + t[0] + '</h3>' + texte + '<div class="sit-boutons">' +
    _chmBouton('chm-completer', '', 'btn-primary', '<i class="bi bi-list-check" aria-hidden="true"></i> Répondre aux 3 questions') + changer + '</div></div>';
}

// cas : voir chmCas ; refusent : des métiers sont mis à part à cause de ce que la personne ne veut plus ; possibles : les métiers exercés proposés au choix.
function chmBlocHTML(dossier, cas, refusent, possibles) {
  var e = chmEtat(dossier), voie = chmVoie(dossier);
  if (voie === 'completer' || (cas && voie === null)) { return _chmCarteEnviesHTML(dossier, cas, refusent, possibles); }
  if (!chmPropose(dossier)) { return ''; }
  var choix = function (v, icone, libelle) {
    return _chmBouton('chm-voie', v, voie === v ? 'btn-primary' : 'btn-outline-primary', '<i class="bi ' + icone + '" aria-hidden="true"></i> ' + libelle, ' aria-pressed="' + (voie === v) + '"');
  };
  var h = '<div class="cml-bloc" id="chmBloc"><h3>Pour la suite, que souhaitez-vous ?</h3><div class="sit-boutons">' +
    choix('rester', 'bi-briefcase', 'Rester dans mon domaine') + choix('changer', 'bi-signpost-split', 'Changer de métier') + '</div>' +
    '<p class="cml-note mt-2 mb-2">' + (voie ? 'Vous pouvez changer d’avis à tout moment. Rien n’est effacé.' : 'Sans réponse, la liste suit vos expériences.') + '</p>';
  if (voie === 'rester' && cas === 'differents') { h += _chmContinuerHTML(dossier, possibles); }
  if (chmEnQuestions(dossier)) { h += _chmQuestionHTML(e); }
  else if (chmActif(dossier)) {
    h += '<p class="mb-2"><b>Ce qui vous attire maintenant</b></p><div class="mb-2">' + _chmPastillesHTML(e) + '</div>' + _chmBouton('chm-commencer', '', 'btn-outline-primary', '<i class="bi bi-pencil" aria-hidden="true"></i> Modifier mes envies');
  } else if (voie === 'changer') {
    h += '<p class="mb-2">Pour que la liste change, dites ce qui vous attire maintenant : 3 questions courtes.</p>' + _chmBouton('chm-commencer', '', 'btn-primary', '<i class="bi bi-list-check" aria-hidden="true"></i> Dire ce qui m’attire');
  }
  return h + '</div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CHM_QUESTIONS: CHM_QUESTIONS, CHM_MINIMUM: CHM_MINIMUM, chmEtat: chmEtat, chmVoie: chmVoie, chmActif: chmActif, chmCas: chmCas, chmComplete: chmComplete, chmContinuer: chmContinuer, chmEnQuestions: chmEnQuestions, chmPropose: chmPropose, chmProfil: chmProfil, chmGeste: chmGeste, chmNbEnvies: chmNbEnvies };
}
