/* ============================================================
   Module « Explorer les métiers » : « Ça me parle / Pas pour moi » (26/12/2026, maquette docs/MAQUETTE_CA_ME_PARLE_2026-12-26.html).
   Un écran avant la liste : quelques métiers variés, la personne dit ce qu'elle en pense, puis la liste se fait autour de ses réponses.
   Le calcul est dans reactionsLogique.js ; les cartes sont celles du module (cmvCarteMetier). Rien n'est retiré : la liste des seuls choix
   reste à un bouton, et l'écran se passe sans répondre. Charge après parActions.js.
   ============================================================ */

function _cmrEtat(etat) {
  if (!etat.reactions) { etat.reactions = { avis: {}, vus: [], lot: [], cle: '', complete: false }; }
  return etat.reactions;
}
function _cmrFiches() {
  var t = {};
  baseMetiers.forEach(function (m) { if (!t[m.nom]) { t[m.nom] = m; } });
  return t;
}
// Les métiers d'un avis (« oui » ou « non »), dans l'ordre des réponses ; un métier écarté depuis n'y est plus.
function cmrMesAvis(etat, v) {
  var a = _cmrEtat(etat).avis, t = _cmrFiches();
  return Object.keys(a).filter(function (n) { return a[n] === v && t[n] && !_cmrEcarte(t[n]); }).map(function (n) { return t[n]; });
}
function _cmrEcarte(m) { return typeof gmEstEcarte === 'function' && gmEstEcarte(m.nom); }
function _cmrDifficile(etat) { return function (m) { return cmaConditionsDemandees(m, etat.choix.conditions).length > 0; }; }
// Le niveau est demandé avant de montrer des métiers (consigne 1124) ; « Ne pas répondre » est une réponse.
function _cmrNiveauRepondu() { return typeof dossier.niveauDeclare === 'number' || gmNiveauCourant() !== null; }
// Un métier qui demande plusieurs années d'études de plus n'est pas montré pour réagir ; il reste dans les listes, à part.
function _cmrTropLoin(m) {
  var niveau = gmNiveauCourant();
  return niveau !== null && gmGroupe({ nom: m.nom, code: m.rome, niveau: cmlNiveauDeMetier(m) }, niveau, gmParcours()).cle === 'loin';
}
// aimes : les métiers qui parlent ; leur matière compte comme montrée.
function _cmrOptions(etat, aimes) {
  var montre = cmlMatieresMontrees(etat.choix, aimes);
  return {
    offres: typeof offresDuMetier === 'function' ? offresDuMetier : null,
    mobilites: typeof MOBILITES_ROME !== 'undefined' ? MOBILITES_ROME : {},
    evites: _cmaEvites(etat),
    exclure: function (m) { return _cmrEcarte(m) || cmlPeuOffres(m, cmvExerceDeja) || cmlMatiereAbsente(m, montre); },
    difficile: _cmrDifficile(etat)
  };
}
var _cmrMemo = { cle: '', liste: [] };
function _cmrCandidatsDe(etat) {
  var choix = _cmaChoixPourMoteur(etat);
  var cle = JSON.stringify([choix, etat.choix.eviter || [], typeof gmParcours === 'function' ? gmParcours().metiersExclus || [] : []]);
  if (_cmrMemo.cle !== cle) { _cmrMemo = { cle: cle, liste: cmrCandidats(baseMetiers, choix, _cmrOptions(etat)) }; }
  return _cmrMemo.liste;
}
// Les métiers proches officiels arrivent à la demande ; la page se redessine quand ils sont là.
var _cmrMobilitesDemandees = false;
function _cmrChargerMobilites() {
  if (typeof MOBILITES_ROME !== 'undefined' || _cmrMobilitesDemandees || typeof _chargerScriptUneFois !== 'function') { return; }
  _cmrMobilitesDemandees = true;
  _chargerScriptUneFois('data/apercusRome.js', function (ok) {
    if (ok) { gmRedessiner(); } else { _cmrMobilitesDemandees = false; }
  });
}
// Le lot montré : refait quand les choix changent ; les réponses, elles, restent. Un poste de chef jamais exercé n’est pas montré pour réagir (consigne 1161) ; il reste dans les listes.
function _cmrLotCourant(etat) {
  var r = _cmrEtat(etat), cle = JSON.stringify([_cmaChoixPourMoteur(etat), etat.choix.conditions, etat.choix.eviter || [], gmNiveauCourant()]);
  if (r.cle !== cle) { r.cle = cle; r.vus = []; r.lot = []; }
  if (!r.lot.length) {
    var difficile = _cmrDifficile(etat), aPart = function (m) { return difficile(m) || _cmrTropLoin(m) || gmChefNonExerce(m.nom, m.rome, gmParcours()); };
    // Consigne 1174 : on ne montre pour réagir que des métiers bien notés, tant qu'il en reste assez.
    var note = cmrNoteur(etat.choix, [], []);
    var vivier = function () {
      var tous = _cmrCandidatsDe(etat);
      var bons = note ? tous.filter(function (x) { return r.vus.indexOf(x.m.nom) === -1 && note(x.m) >= CMR_NOTE_LOT; }) : [];
      return bons.length >= CMR_TAILLE_LOT ? bons : tous;
    };
    var lot = function () { return cmrLot(vivier(), r.vus, aPart, _cmrOptions(etat).offres).map(function (m) { return m.nom; }); };
    r.lot = lot();
    if (!r.lot.length && r.vus.length) { r.vus = []; r.lot = lot(); }
  }
  var t = _cmrFiches();
  return r.lot.map(function (n) { return t[n]; }).filter(function (m) { return m && !_cmrEcarte(m); });
}
function _cmrBoutonsAvis(etat, nom) {
  var v = _cmrEtat(etat).avis[nom];
  function bouton(val, icone, texte, plein, vide) {
    return '<button type="button" class="btn ' + (v === val ? plein : vide) + '" data-cml="cmr-avis" data-nom="' + cmvE(nom) + '" data-v="' + val + '" aria-pressed="' + (v === val) + '"><i class="bi ' + icone + '" aria-hidden="true"></i> ' + texte + '</button>';
  }
  return '<div class="cmr-avis" role="group" aria-label="Votre avis sur ' + cmvE(nom) + '">' +
    bouton('oui', 'bi-hand-thumbs-up', 'Ça me parle', 'btn-primary', 'btn-outline-primary') +
    bouton('non', 'bi-hand-thumbs-down', 'Pas pour moi', 'btn-secondary', 'btn-outline-secondary') + '</div>';
}
// Les journées écrites, chargées par lettre du ROME : la page se redessine une fois, quand tout est arrivé.
var _cmrLettres = {};
function _cmrJournee(m) {
  var l = String(m.rome || '').charAt(0);
  if (l && !_cmrLettres[l] && typeof gmChargerTextes === 'function' && typeof _chargerScriptUneFois === 'function') {
    var aussitot = true;
    _cmrLettres[l] = 'attente';
    gmChargerTextes(m.rome, function (ok) {
      _cmrLettres[l] = ok ? 'pret' : 'echec';
      if (!aussitot && !Object.keys(_cmrLettres).some(function (k) { return _cmrLettres[k] === 'attente'; })) { gmRedessiner(); }
    });
    aussitot = false;
  }
  var t = typeof TEXTES_METIERS !== 'undefined' && TEXTES_METIERS[m.rome];
  return { texte: t && t.nom === m.nom ? t : null, attente: _cmrLettres[l] === 'attente' };
}
// Le concret de la carte (consigne 1130) : des tâches de la journée ; sans journée écrite, la phrase de présentation officielle.
function _cmrTachesHTML(m) {
  if (_gmEtat.journee[m.nom] && _gmEtat.tiroir[m.nom]) { return ''; }          // « Une journée, en bref » est à l'écran : pas deux fois les mêmes phrases
  var j = _cmrJournee(m), moments = cmrTaches(j.texte);
  if (moments.length) {
    return moments.map(function (x) { return '<p class="cmr-moment">' + cmvE(x.titre) + '</p><ul class="cmr-taches">' + x.gestes.map(function (g) { return '<li>' + cmvE(g) + '</li>'; }).join('') + '</ul>'; }).join('');
  }
  var phrase = !j.attente && typeof PHRASES_ROME !== 'undefined' && PHRASES_ROME[m.rome];
  return phrase ? '<p class="mb-1">' + cmvE(phrase) + '</p>' : '';
}
function _cmrRetrouvesHTML(m, etat) {
  return cmvRetrouveHTML(cmrRetrouves(m, etat.choix).map(function (x) { return _cmaLibelle(x.cat, x.id).replace(/\s*\(.*\)$/, ''); }));
}
// Une carte : celle du module, en court (des tâches et les choix repris à la place du résumé). options.simple = l'écran des réponses
// (ni fiche ni autres gestes) ; options.mention = « Proche de … ».
function _cmrCarte(m, etat, options) {
  var o = options || {}, d = cmaConditionsDemandees(m, etat.choix.conditions);
  var extra = _cmrTachesHTML(m) + _cmrRetrouvesHTML(m, etat) + (o.simple ? '' : _cmaLignePriorites(m, etat, _cmrIdsRetrouves(m, etat))) + (d.length ? '<p class="mb-0" style="font-size:.875rem"><i class="bi bi-exclamation-triangle" style="color:var(--warning-strong)" aria-hidden="true"></i> <b>À vérifier :</b> ce métier peut demander ' + d.map(function (x) { return cmvE(cmvMinuscule1(x)); }).join(' ; ') + '.</p>' : '');
  return cmvCarteMetier(m, extra, { proposition: true, sansResume: true, niveau: cmlNiveauDeMetier(m), note: o.mention || '', simple: !!o.simple, retenir: o.simple ? 0 : 2, pied: _cmrBoutonsAvis(etat, m.nom) });
}
function _cmrIdsRetrouves(m, etat) { return cmrRetrouves(m, etat.choix).map(function (y) { return y.id; }); }
function _cmrGrille(cartes) { return '<div class="metier-cartes-grille">' + cartes.join('') + '</div>'; }

// ---------------- L'écran des réponses ----------------
cmvEnregistrerVue('reactions', {
  titre: 'Quelques métiers, pour commencer',
  barre: function (etat) {
    if (!_cmrNiveauRepondu()) { return { retour: 'actions4' }; }
    var oui = cmrMesAvis(etat, 'oui').length;
    return { retour: 'actions4', suivant: { libelle: 'Faire ma liste &#8594;', libelleExact: true, desactive: !oui, message: 'Touchez « Ça me parle » sur au moins un métier, ou choisissez « Voir la liste sans répondre ».', action: function () { cmvAller('resultats2'); } } };
  },
  rendre: function (etat) {
    _cmrChargerMobilites();
    var lot = _cmrNiveauRepondu() ? _cmrLotCourant(etat) : [], n = cmrMesAvis(etat, 'oui').length + cmrMesAvis(etat, 'non').length;
    var passer = '<button type="button" class="btn btn-outline-secondary" style="min-height:46px" data-cml="aller" data-vue="resultats2"><i class="bi bi-list-ul" aria-hidden="true"></i> Voir la liste sans répondre</button>';
    var niveau = gmBlocNiveauHTML('Les métiers montrés ici en tiendront compte. Aucun métier n’est retiré de la liste qui suit.');
    if (!_cmrNiveauRepondu()) { return _cmaEtapes(6) + niveau + '<p>' + passer + '</p>'; }
    if (!lot.length) {
      return _cmaEtapes(6) + niveau + cmvEncart('bi-info-circle', 'Avec ces choix, aucun métier à vous montrer ici.', true) + passer + gmBlocEcartesHTML();
    }
    return _cmaEtapes(6) + niveau +
      cmvEncart('bi-chat-dots', 'Regardez ces métiers et dites ce que vous en pensez. La liste se fera d’après vos réponses. <b>Il n’y a pas de mauvaise réponse</b>, et vous pouvez en laisser de côté.') +
      '<p>' + passer + '</p>' +
      _cmrGrille(lot.map(function (m) { return _cmrCarte(m, etat, { simple: true }); })) +
      '<div class="cml-bloc cmr-suite"><p class="mb-2" role="status"><b>' + cmvPluriel(n, 'réponse') + '.</b>' + (cmrMesAvis(etat, 'oui').length ? ' Touchez « Faire ma liste » quand vous voulez.' : ' Touchez « Ça me parle » sur au moins un métier.') + '</p>' +
      '<button type="button" class="btn btn-outline-primary" style="min-height:46px" data-cml="cmr-autres"><i class="bi bi-arrow-repeat" aria-hidden="true"></i> Voir d’autres métiers</button></div>' +
      gmBlocEcartesHTML();
  }
});

// ---------------- « Pour départager ces métiers » (consigne 1142, maquette docs/MAQUETTE_DEPARTAGER_METIERS_2026-12-26.html) ----------------
function _cmrGesteLibelle(a) { return _cmaLibelle('actions', a).replace(/\s*\(.*\)$/, ''); }
function _cmrDepartHTML(d) {
  if (!d.gestes.length) { return ''; }
  var nb = d.derriere.length;
  return '<div class="cml-bloc mc-refus-bloc"><h3>Pour départager ces métiers</h3>' +
    '<p class="mb-2">Certains demandent aussi ce que vous n’avez pas choisi. Touchez ce qui ne vous attire pas. Aucun métier n’est supprimé. Entre parenthèses\u00a0: le nombre de métiers concernés.</p>' +
    '<div class="mc-puces">' + d.gestes.map(function (g) {
      return '<button type="button" class="btn btn-sm ' + (g.refuse ? 'btn-primary' : 'btn-outline-primary') + '" aria-pressed="' + g.refuse + '" data-cml="cmr-depart" data-id="' + cmvE(g.id) + '">' +
        (g.refuse ? '<i class="bi bi-check-lg" aria-hidden="true"></i> ' : '') + cmvE(_cmrGesteLibelle(g.id)) + ' (' + g.n + ')</button>';
    }).join('') + '</div>' +
    (nb ? '<p class="mb-0" role="status"><b>' + cmvPluriel(nb, 'métier') + (nb > 1 ? ' passent' : ' passe') + ' plus bas.</b>' + (d.remplaces ? ' D’autres prennent leur place.' : '') + '</p>' : '') + '</div>';
}

// La note de pertinence d'un métier pour ces choix et ces métiers aimés (affiniteLogique.js) ; null tant que ses données ne sont pas là.
function cmrNoteur(choix, aimes, refus) {
  if (typeof affNote !== 'function' || typeof DOMAINES_METIERS === 'undefined') { return null; }
  var profil = { actions: choix.actions || [], activites: choix.activites || [], environnement: choix.environnement || [], aimes: aimes || [], refus: refus || [], niveau: gmNiveauCourant() };
  var notes = {};
  cmrCandidats(baseMetiers, profil, {}).forEach(function (x) { notes[x.m.nom] = x.s; });
  var outils = { noteChoix: function (m) { return notes[m.nom] || 0; }, domaines: DOMAINES_METIERS, competences: typeof COMPETENCES_ROME !== 'undefined' ? COMPETENCES_ROME : null, partCompetences: cmrPartCompetences,
    offres: typeof offresDuMetier === 'function' ? offresDuMetier : null, niveauMetier: niveauAccesMetier };
  return function (m) { return affNote(m, profil, outils); };
}

// ---------------- La liste refaite, en tête des résultats ('' tant que rien ne « parle ») ----------------
// Le calcul de la liste refaite, sans rien afficher : lu par l’écran ci-dessous ET par « Ma synthèse » (null tant que rien ne « parle »).
function _cmrCalculRefait(etat) {
  var oui = cmrMesAvis(etat, 'oui');
  if (!oui.length) { return null; }
  _cmrChargerMobilites();
  var options = _cmrOptions(etat, oui);
  options.max = Infinity;            // au complet : d'autres métiers prennent la place de ceux qui passent plus bas
  // Consigne 1171 : les métiers se comparent sur leurs compétences officielles (chargées dès l'entrée dans le module).
  options.competences = typeof COMPETENCES_ROME !== 'undefined' ? COMPETENCES_ROME : null;
  options.apres = cmlMatiereEtrangere(etat.choix, oui);   // consigne 1156 : la matière choisie passe devant
  options.note = cmrNoteur(etat.choix, oui, cmrMesAvis(etat, 'non'));              // consigne 1174 : la note de pertinence range la liste
  // Consigne 1181 : une autre piste partage un lieu choisi ou ressemble vraiment à un métier qui parle, et reprend au moins un choix.
  var lieux = etat.choix.environnement || [];
  options.aussi = function (x) {
    return !cmrSansAucunChoix(x.m, etat.choix) && (x.proche >= CMR_PROCHE_MINI || (x.m.environnement || []).some(function (l) { return lieux.indexOf(l) !== -1; }));
  };
  // Consigne 1183 : les métiers avec des animaux ont leur groupe, en tête ; ils ne sont répétés nulle part ensuite.
  var animaux = cmrAnimaux(baseMetiers, etat.choix, { note: options.note, oui: oui, non: cmrMesAvis(etat, 'non'), mobilites: options.mobilites, competences: options.competences,
    exclure: function (m) { var n = gmNiveauCourant(), cle = n === null ? '' : gmGroupe({ nom: m.nom, code: m.rome, niveau: cmlNiveauDeMetier(m) }, n, gmParcours()).cle;
      return _cmrEcarte(m) || options.difficile(m) || cle === 'loin' || cle === 'chef'; } });
  var enTete = {}; animaux.forEach(function (x) { enTete[x.m.nom] = true; });
  var exclureDeBase = options.exclure;
  options.exclure = function (m) { return !!enTete[m.nom] || exclureDeBase(m); };
  var r = cmrRefaire(baseMetiers, _cmrCandidatsDe(etat), oui, cmrMesAvis(etat, 'non'), options);
  // Les priorités désignées par la personne rangent aussi cette liste (consigne 1116 : « partout où elle est lue »).
  var classes = cmlTrierParPriorites(r.liste, cmlPriorites(etat.choix), function (x) { return _cmrIdsRetrouves(x.m, etat); }, function (x) { return x.m; });
  var connus = oui.reduce(function (l, m) { return l.concat(cmrGestes(m)); }, etat.choix.actions.slice());
  var niveau = gmNiveauCourant();
  // Consigne 1165 : les métiers rangés à part (bien plus d’études, poste de chef) ne prennent pas la place d’un métier à portée.
  var aPortee = niveau === null ? null : function (x) {
    var cle = gmGroupe({ nom: x.m.nom, code: x.m.rome, niveau: cmlNiveauDeMetier(x.m) }, niveau, gmParcours()).cle;
    return cle !== 'loin' && cle !== 'chef';
  };
  // Pour compléter la liste, le métier doit reprendre au moins une des actions choisies (sinon la liste allait chercher des métiers sans rapport).
  var choisies = etat.choix.actions || [];
  var reprend = !choisies.length ? null : function (x) { return (x.m.actions || []).some(function (a) { return choisies.indexOf(a) !== -1; }); };
  var d = cmrDepartager(classes, connus, _cmrEtat(etat).depart, aPortee, reprend);
  // Consigne 1167 : un métier qui ne reprend AUCUN choix n’est pas proposé (une passerelle officielle ou un même secteur ne suffisent
  // pas). Il est retiré sans être remplacé par un métier plus faible ; s’il ne resterait presque rien, la liste est gardée telle quelle.
  var justes = d.devant.filter(function (x) { return !cmrSansAucunChoix(x.m, etat.choix); });
  if (justes.length >= 3) { d.devant = justes; }
  // Consigne 1181 : la liste est complétée jusqu’à CMR_VISES métiers par des pistes à regarder, dans un groupe à part.
  var montres = aPortee ? d.devant.filter(aPortee) : d.devant;
  var aussi = (r.aussi || []).filter(function (x) { return (!aPortee || aPortee(x)) && !cmrGestes(x.m).some(function (a) { return (_cmrEtat(etat).depart || []).indexOf(a) !== -1; }); })
    .slice(0, Math.max(0, CMR_VISES - montres.length));
  return { oui: oui, options: options, animaux: animaux, enTete: enTete, r: r, d: d, niveau: niveau, aussi: aussi, aPortee: aPortee };
}

// Les fiches de la liste que la personne voit, dans son ordre : animaux, métiers à portée, pistes à regarder, puis les autres métiers proches.
function cmrMetiersMontres(etat) {
  var c = _cmrCalculRefait(etat);
  if (!c) { return []; }
  var aPortee = c.aPortee || function () { return true; };
  // Comme à l’écran : parmi les métiers à portée, ceux accessibles avec le niveau de la personne d’abord.
  var maintenant = function (x) { return c.niveau !== null && gmGroupe({ nom: x.m.nom, code: x.m.rome, niveau: cmlNiveauDeMetier(x.m) }, c.niveau, gmParcours()).cle === 'maintenant'; };
  var devant = c.d.devant.filter(aPortee);
  devant = devant.filter(maintenant).concat(devant.filter(function (x) { return !maintenant(x); }));
  var liste = c.animaux.concat(devant, c.aussi, c.d.devant.filter(function (x) { return !aPortee(x); })), vus = {};
  return liste.map(function (x) { return x.m; }).filter(function (m) { if (vus[m.nom]) { return false; } vus[m.nom] = true; return true; });
}

function cmrBlocResultats(etat) {
  var c = _cmrCalculRefait(etat);
  if (!c) { return ''; }
  var oui = c.oui, options = c.options, animaux = c.animaux, enTete = c.enTete, r = c.r, d = c.d, niveau = c.niveau, aussi = c.aussi;
  var mention = function (x) { return 'Proche de « ' + cmvE(x.de.nom) + ' », qui vous parle.'; };
  var proches = niveau === null ? _cmrGrille(gmChefsEnDernier(d.devant, function (x) { return { nom: x.m.nom, code: x.m.rome }; }, gmParcours()).map(function (x) { return _cmrCarte(x.m, etat, { mention: mention(x) }); }))
    : gmGroupesHTML('avis', d.devant.map(function (x) { return { nom: x.m.nom, x: x }; }), function (e) { return { nom: e.nom, code: e.x.m.rome, niveau: cmlNiveauDeMetier(e.x.m) }; }, niveau,
      function (e) { return _cmrCarte(e.x.m, etat, { mention: mention(e.x) }); });
  var h = '<div class="cml-bloc"><h3>Votre liste, d’après vos réponses</h3><p class="mb-2">Des pistes à regarder, jamais un métier « certain ».</p>' +
    '<button type="button" class="btn btn-outline-primary" style="min-height:46px" data-cml="aller" data-vue="reactions"><i class="bi bi-arrow-left" aria-hidden="true"></i> Modifier mes réponses</button></div>' +
    // Le niveau range aussi cette liste ; quand la liste complète est ouverte, elle porte déjà ce choix.
    (_cmrEtat(etat).complete ? '' : gmBlocNiveauHTML()) +
    '<div class="metier-groupe"><h3 class="metier-groupe-titre">Ceux qui vous parlent <span class="metier-groupe-nb">' + oui.length + '</span></h3>' + _cmrGrille(oui.map(function (m) { return _cmrCarte(m, etat); })) + '</div>' +
    // Beaucoup de choix : la personne dit ce qui compte le plus. Quand la liste complète est ouverte, elle porte déjà la question.
    (!_cmrEtat(etat).complete && cmlEntree2ChoixVaries(etat.choix)
      ? _cmaBlocPriorites(etat, d.devant.map(function (x) { return x.m; }), _cmaNombreChoix(etat), function (m) { return _cmrIdsRetrouves(m, etat); }) : '') +
    (animaux.length ? '<div class="metier-groupe"><h3 class="metier-groupe-titre">Avec des animaux <span class="metier-groupe-nb">' + animaux.length + '</span></h3>' +
      '<p class="metier-groupe-aide">Vous avez choisi les animaux : ces métiers sont montrés en premier. Certains ont peu d’offres d’emploi, c’est alors écrit sur la carte.</p>' +
      _cmrGrille(animaux.map(function (x) { return _cmrCarte(x.m, etat, { mention: mention(x) + (cmlPeuOffres(x.m, cmvExerceDeja) ? ' Peu d’offres d’emploi.' : '') }); })) + '</div>' : '') +
    _cmrDepartHTML(d) +
    '<div class="metier-groupe"><h3 class="metier-groupe-titre">Métiers proches de ceux-là <span class="metier-groupe-nb">' + d.devant.length + '</span></h3>' +
    (d.devant.length ? proches : '<p class="text-muted small mb-0">Aucun autre métier proche pour le moment.</p>') + '</div>';
  if (aussi.length) {
    h += '<div class="metier-groupe"><h3 class="metier-groupe-titre">D’autres pistes à regarder <span class="metier-groupe-nb">' + aussi.length + '</span></h3>' +
      '<p class="metier-groupe-aide">Elles reprennent une partie de vos réponses, d’un peu plus loin. Ouvrez la fiche d’un métier avant de l’écarter.</p>' +
      _cmrGrille(aussi.map(function (x) { return _cmrCarte(x.m, etat, { mention: 'Un peu plus loin de « ' + cmvE(x.de.nom) + ' », qui vous parle.' }); })) + '</div>';
  }
  if (d.derriere.length) {
    h += '<div class="metier-groupe"><h3 class="metier-groupe-titre">Ceux-ci passent plus bas <span class="metier-groupe-nb">' + d.derriere.length + '</span></h3>' +
      '<p class="metier-groupe-aide">Ils demandent ce qui vous attire moins. Ils sont toujours là, si vous voulez les regarder.</p>' +
      _cmrGrille(d.derriere.map(function (x) { return _cmrCarte(x.m, etat, { mention: 'Il demande aussi : ' + x.moins.map(function (a) { return cmvE(cmvMinuscule1(_cmrGesteLibelle(a))); }).join(' ; ') + '.' }); })) + '</div>';
  }
  // Consigne 1173 : les métiers peu demandés qui correspondent bien, à part et repliés (jamais mêlés aux autres).
  if (options.note) {
    var montre = cmlMatieresMontrees(etat.choix, oui);
    var rares = cmrRefaire(baseMetiers, _cmrCandidatsDe(etat), oui, cmrMesAvis(etat, 'non'), Object.assign({}, options, {
      exclure: function (m) { return !!enTete[m.nom] || !cmlPeuOffres(m, cmvExerceDeja) || _cmrEcarte(m) || cmlMatiereAbsente(m, montre) || options.difficile(m) || gmChefNonExerce(m.nom, m.rome, gmParcours()); },
      aussi: null, max: CMR_MAX_RARES })).liste.filter(function (x) { return options.note(x.m) >= CMR_NOTE_AUSSI; });
    h += cmvBlocPeuOffres(rares, etat, 'avis-rares', function (x) { return _cmrCarte(x.m, etat, { mention: mention(x) }); }, 'metier-cartes-grille');
  }
  if (r.difficiles.length) {
    h += '<div class="metier-groupe"><h3 class="metier-groupe-titre">' + CMV_TITRE_DIFFICILES + ' <span class="metier-groupe-nb">' + r.difficiles.length + '</span></h3><p class="metier-groupe-aide">' + CMV_AIDE_DIFFICILES + '</p>' +
      _cmrGrille(r.difficiles.map(function (x) { return _cmrCarte(x.m, etat, { mention: mention(x) }); })) + '</div>';
  }
  var ouverte = _cmrEtat(etat).complete;
  return h + '<p><button type="button" class="btn btn-outline-secondary" style="min-height:46px" data-cml="cmr-complete" aria-expanded="' + ouverte + '">Voir aussi la liste faite avec vos seuls choix <i class="bi bi-chevron-' + (ouverte ? 'up' : 'down') + '" aria-hidden="true"></i></button></p>';
}

// ---------------- Gestes ----------------
cmvEnregistrerAction('cmr-avis', function (el, etat) {
  var a = _cmrEtat(etat).avis, nom = el.getAttribute('data-nom'), v = el.getAttribute('data-v') === 'oui' ? 'oui' : 'non';
  if (a[nom] === v) { delete a[nom]; } else { a[nom] = v; }
});
cmvEnregistrerAction('cmr-autres', function (el, etat) {
  var r = _cmrEtat(etat);
  r.vus = r.vus.concat(r.lot);
  r.lot = [];
  cmvRendre();
  window.scrollTo(0, 0);
  return false;
});
cmvEnregistrerAction('cmr-depart', function (el, etat) {
  var r = _cmrEtat(etat), a = el.getAttribute('data-id'), l = (r.depart || []).slice(), i = l.indexOf(a);
  if (i === -1) { l.push(a); } else { l.splice(i, 1); }
  r.depart = l;
});
cmvEnregistrerAction('cmr-complete', function (el, etat) { var r = _cmrEtat(etat); r.complete = !r.complete; });
