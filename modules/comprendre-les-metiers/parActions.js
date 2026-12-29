/* ============================================================
   Module « Explorer les métiers » : entrée 2, « Partir de vos envies ».
   Charge après index.js. Calcul : cmlEntree2Metiers (logique.js, moteur rechercherMetiers de data/metiers.js avec le seul réglage pleinMax = 16).
   Cinq pages (avec qui ou avec quoi 16 / ce que vous aimeriez faire 16 / où 12 / ce que vous voulez éviter 12 / ce qui serait facile ou difficile pour vous), puis les métiers proposés.

   Règles tenues ici :
   - les choix viennent des catalogues de l'application (CATALOGUE_PERSONNES_MATERIELS_LIEUX, CATALOGUE_ACTIONS_PRO, CATALOGUE_ENVIRONNEMENTS_TRAVAIL), jamais recopiés ;
   - « Ce qui serait facile ou difficile pour vous » (consigne 453, harmonisé avec « Chercher un métier ») : chaque condition peut être dite facile OU difficile ; l'effet sur le pourcentage passe par
     la SEULE fonction pmcEffetConditions (parMetierCalcul.js), même petit poids ; un métier qui demande du difficile est rangé à part (cmlMettreAPart, jamais retiré) ; chaque carte prévient aussi, métier par métier (conditions du ROME) ;
   - le niveau d'accès est écrit sur chaque carte ; le bouton visible « Grouper par niveau d'accès » range la liste, il ne filtre jamais ;
   - le pourcentage est une évaluation, jamais une mesure : la phrase le dit.
   ============================================================ */

var CMA_PAGES = {
  actions1: { cle: 'activites', n: 1, titre: 'Avec qui ou avec quoi vous verriez-vous travailler ?',
    consigne: 'Choisissez ce qui vous attire, sans vous demander si vous en êtes capable. Trois familles : les personnes, les matériels, les animaux.',
    retour: 'accueil', suite: 'actions2', modifier: 'Modifier avec qui ou avec quoi' },
  actions2: { cle: 'actions', n: 2, titre: 'Qu’aimeriez-vous faire ?',
    consigne: 'Choisissez les actions qui vous donnent envie. Huit familles d’actions, chacune est expliquée.',
    retour: 'actions1', suite: 'actions3', modifier: 'Modifier ce que je fais' },
  actions3: { cle: 'environnement', n: 3, titre: 'Où vous verriez-vous travailler ?',
    consigne: 'Choisissez les lieux où vous vous verriez travailler. Quatre familles de lieux.',
    retour: 'actions2', suite: 'actionsEviter', modifier: 'Modifier où' }
};
function _cmaCatalogue(cle) {
  if (cle === 'activites') { return typeof CATALOGUE_PERSONNES_MATERIELS_LIEUX !== 'undefined' ? CATALOGUE_PERSONNES_MATERIELS_LIEUX : []; }
  if (cle === 'actions') { return typeof CATALOGUE_ACTIONS_PRO !== 'undefined' ? CATALOGUE_ACTIONS_PRO : []; }
  return typeof CATALOGUE_ENVIRONNEMENTS_TRAVAIL !== 'undefined' ? CATALOGUE_ENVIRONNEMENTS_TRAVAIL : [];
}
function _cmaLibelle(cle, id) {
  var res = id;
  _cmaCatalogue(cle).some(function (g) { return (g.items || []).some(function (it) { if (it.id === id) { res = it.label; return true; } return false; }); });
  return res;
}

// Conditions de travail (data/conditionsRome.js) : quatre groupes, les mêmes quatorze conditions que « Chercher un métier » (les trois lieux, extérieur / au domicile / contact avec le public,
// sont demandés à la page « Où »). Chaque condition se dit facile OU difficile : etat.choix.faciles et etat.choix.conditions (= difficiles, nom gardé pour les sauvegardes déjà faites).
var CMA_CONDITIONS_GROUPES = [
  { titre: 'Horaires et rythme', aide: 'Les moments où vous travaillez et la cadence à tenir.', ids: ['nuit', 'weekend', 'horaires', 'saisonnier', 'repetitif'] },
  { titre: 'Le corps et la fatigue', aide: 'Ce que le travail demande physiquement.', ids: ['charges', 'debout', 'assis', 'bruit'] },
  { titre: 'Déplacements et solitude', aide: 'Rouler pour travailler, ou se retrouver seul.', ids: ['deplacements', 'isole'] },
  { titre: 'Précision et sécurité', aide: 'La minutie demandée, les consignes à respecter, la tenue à porter.', ids: ['precision', 'securite', 'tenue'] }
];
// Les trois lieux : « Partir de vos envies » les demande à la page « Où » ; « Chercher un métier » les range dans cette cinquième famille (consigne 480).
var CMA_CONDITIONS_LIEUX = { titre: 'Les lieux', aide: 'Travailler dehors, chez les gens ou face au public.', ids: ['exterieur', 'domicile', 'public'], icone: 'bi-house-door' };
function _cmaLibelleCondition(id) {
  return (typeof CONDITIONS_ROME !== 'undefined' && CONDITIONS_ROME.libelles[id]) || id;
}
// Conditions que ce métier peut demander parmi celles que la personne a signalées (libellés).
function cmaConditionsDemandees(fiche, conditionsChoisies) {
  if (!conditionsChoisies || !conditionsChoisies.length || typeof CONDITIONS_ROME === 'undefined' || !fiche || !fiche.rome) { return []; }
  var ids = CONDITIONS_ROME.parCode[fiche.rome] || [];
  return conditionsChoisies.filter(function (id) { return ids.indexOf(id) !== -1; }).map(_cmaLibelleCondition);
}

function _cmaChoixPourMoteur(etat) {
  return { actions: etat.choix.actions, activites: etat.choix.activites, environnement: etat.choix.environnement };
}
// Les choix à éviter, avec leur catégorie : [ { cat, item } ]. etat.choix.eviter ne garde que des identifiants (une catégorie par identifiant).
function _cmaCatDeId(id) {
  var res = '';
  ['activites', 'actions', 'environnement'].some(function (cle) { return _cmaCatalogue(cle).some(function (g) { return (g.items || []).some(function (it) { if (it.id === id) { res = cle; return true; } return false; }); }); });
  return res;
}
function _cmaEvites(etat) {
  return (etat.choix.eviter || []).map(function (id) { return { cat: _cmaCatDeId(id), item: id }; }).filter(function (x) { return !!x.cat; });
}
function _cmaNombreChoix(etat) { return cmlEntree2NombreChoix(_cmaChoixPourMoteur(etat)); }

// Liste calculée une fois par jeu de choix (le moteur parcourt toutes les fiches).
// Le moteur donne la liste des choix « avec qui / quoi / où » ; les conditions facile / difficile s'ajoutent ensuite (même fonction que « Chercher un métier »).
var _cmaMemo = { cle: '', liste: [] };
function _cmaListeMetiers(etat) {
  var choix = _cmaChoixPourMoteur(etat), cle = JSON.stringify(choix);
  if (_cmaMemo.cle !== cle) { _cmaMemo = { cle: cle, liste: cmlEntree2Metiers(choix, 5000) }; }
  var liste = cmlAppliquerEvites(pmcAjusterListeConditions(_cmaMemo.liste, etat.choix.faciles, etat.choix.conditions, function (m) { return (typeof CONDITIONS_ROME !== 'undefined' && CONDITIONS_ROME.parCode[m.rome]) || []; }, PMC_REGLAGES.unite * cmlPlafondChoix(_cmaNombreChoix(etat)) / 100), _cmaEvites(etat));
  // Un métier écarté par la personne n'est plus proposé, ni ici ni dans « Ma synthèse » (consigne 1086).
  liste = typeof gmSansEcartes === 'function' ? gmSansEcartes(liste, function (m) { return m.nom; }) : liste;
  // Consigne 1174 : la note de pertinence départage et met à la fin ce qui correspond mal (résultats, synthèse).
  liste = _cmaClasser(etat, liste).liste;
  // Consigne 1116 : les priorités désignées par la personne rangent la liste partout où elle est lue (résultats, synthèse).
  return cmlTrierParPriorites(liste, cmlPriorites(etat.choix), _cmaCommunes, function (m) { return m; });
}

var _cmaNoteMemo = { cle: '', res: null };
function _cmaClasser(etat, liste) {
  var note = typeof cmrNoteur === 'function' ? cmrNoteur(etat.choix, [], []) : null;
  if (!note) { return { liste: liste, moins: [] }; }
  var cle = JSON.stringify([etat.choix.actions, etat.choix.activites, etat.choix.environnement, gmNiveauCourant(), liste.map(function (m) { return m.nom + ':' + m.score; })]);
  if (_cmaNoteMemo.cle !== cle) { _cmaNoteMemo = { cle: cle, res: cmrClasserChoix(liste, note, CMR_NOTE_CHOIX, 6, function (m) { return !cmlPeuOffres(m, cmvExerceDeja); }) }; }
  return _cmaNoteMemo.res;
}

// Le fil des cinq pages (consignes 479 et 502) : n = la page en cours (1 à 5), 6 = résultats (tout est fait). Une page déjà faite se rouvre d'un clic.
function _cmaEtapes(n) {
  return cmvFilParties(CMV_FIL_C2, n - 1, ['actions1', 'actions2', 'actions3', 'actionsEviter', 'actions4']);
}
// Une icône OBJET par famille (la liste des choix contient des icônes individuelles dont certaines sont des visages : non reprises). Clé = nom de la famille dans les catalogues.
var CMA_ICONES_FAMILLES = {
  'Personnes': 'bi-people', 'Matériels': 'bi-tools', 'Animaux': 'bi-feather',
  'Organisation, gestion, administration': 'bi-clipboard-check', 'Relationnel': 'bi-chat-dots', 'Fabriquer et construire': 'bi-hammer', 'Cuisiner et servir': 'bi-cup-hot',
  'Réparer et entretenir': 'bi-wrench-adjustable', 'Transport et logistique': 'bi-truck', 'Surveiller, manipuler, programmer': 'bi-shield-check', 'Création et conception': 'bi-palette',
  'En intérieur': 'bi-building', 'À domicile': 'bi-house-door', 'En extérieur': 'bi-tree', 'En déplacement': 'bi-signpost-2'
};
function _cmaIconeFamille(categorie) { return CMA_ICONES_FAMILLES[categorie] || 'bi-grid'; }
// « 3 choisis sur 14 » : pastille de compte d'une famille, pleine dès qu'un choix y est fait.
function _cmaMesChoixPill(etat, cle, g) {
  var ids = (g.items || []).map(function (it) { return it.id; });
  var nb = etat.choix[cle].filter(function (id) { return ids.indexOf(id) !== -1; }).length;
  return '<span class="compte' + (nb ? ' a' : '') + '">' + nb + (nb > 1 ? ' choisis' : ' choisi') + ' sur ' + ids.length + '</span>';
}
// Pastilles « 2 faciles » (vert) et « 1 difficile » (ambre) : jetons de succès et d'alerte de l'application, toujours écrites et cochées (consigne 478).
function _cmaPillsFd(nf, nd) {
  return '<span class="cml-pill-fd fac"><i class="bi bi-check-lg" aria-hidden="true"></i>' + nf + ' facile' + (nf > 1 ? 's' : '') + '</span> ' +
    '<span class="cml-pill-fd dif"><i class="bi bi-check-lg" aria-hidden="true"></i>' + nd + ' difficile' + (nd > 1 ? 's' : '') + '</span>';
}
var CMA_ICONES_CONDITIONS = ['bi-clock', 'bi-lightning-charge', 'bi-geo-alt', 'bi-bullseye'];
// Le plateau « Vos choix » : chaque choix de la page avec sa croix (même geste « choix » que le jeton : un clic le retire).
function _cmaPlateau(etat, cle) {
  var liste = etat.choix[cle];
  return '<div class="cml-plateau" aria-label="Vos choix sur cette page">' + (liste.length ? liste.map(function (id) {
    var lib = cmvE(_cmaLibelle(cle, id));
    return '<span class="cml-chip-x">' + lib + '<button type="button" data-cml="choix" data-cle="' + cle + '" data-id="' + cmvE(id) + '" aria-label="Retirer : ' + lib + '"><i class="bi bi-x-lg" aria-hidden="true"></i></button></span>';
  }).join('') : '<span class="vide">Vos choix apparaîtront ici. Un clic sur la croix en retire un.</span>') + '</div>';
}

// ---------------- Trois pages de choix ----------------
function _cmaVueChoix(nomVue) {
  var P = CMA_PAGES[nomVue];
  cmvEnregistrerVue(nomVue, {
    titre: P.titre,
    barre: function () { return { retour: P.retour, suivant: { libelle: 'Continuer &#8594;', action: function () { cmvAller(P.suite); } } }; },
    rendre: function (etat) {
      var lim = CML_MAX_CHOIX[P.cle], n = etat.choix[P.cle].length, plein = n >= lim, pct = Math.round(n / lim * 100);
      return _cmaEtapes(P.n) + cmvBandeau(P.n, P.titre, P.consigne) +
        '<div class="cml-suivi" role="status"><div class="haut"><div><span class="n">' + n + '</span> choix sur <b>' + lim + '</b> au maximum</div>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-cml="vider" data-cle="' + P.cle + '"' + (n ? '' : ' disabled') + '><i class="bi bi-x-circle" aria-hidden="true"></i> Tout désélectionner</button></div>' +
        '<div class="cml-jauge" role="img" aria-label="' + n + ' choix sur ' + lim + '"><i style="width:' + pct + '%"></i></div>' + _cmaPlateau(etat, P.cle) + '</div>' +
        (plein ? cmvEncart('bi-info-circle', 'Vous avez atteint le maximum de ' + lim + ' choix. Retirez-en un pour en ajouter un autre.', true) : '') +
        _cmaCatalogue(P.cle).map(function (g) {
          return '<div class="cml-famille"><div class="tete"><span class="ico"><i class="bi ' + _cmaIconeFamille(g.categorie) + '" aria-hidden="true"></i></span><h3>' + cmvE(g.categorie) + '</h3>' + _cmaMesChoixPill(etat, P.cle, g) + '</div>' +
            '<p class="cml-note expl">' + cmvE(EXPLICATIONS_CHOIX_METIERS[g.categorie] || '') + '</p>' +
            '<div class="cml-jetons" role="group" aria-label="' + cmvE(g.categorie) + '">' +
            g.items.map(function (it) {
              var on = etat.choix[P.cle].indexOf(it.id) !== -1;
              return '<button type="button" class="cml-jt' + (on ? ' is-actif' : '') + '" data-cml="choix" data-cle="' + P.cle + '" data-id="' + cmvE(it.id) + '" aria-pressed="' + on + '"' + (plein && !on ? ' disabled' : '') + '><i class="bi bi-check-lg" aria-hidden="true"></i>' + cmvE(it.label) + '</button>';
            }).join('') + '</div></div>';
        }).join('');
    }
  });
}
['actions1', 'actions2', 'actions3'].forEach(_cmaVueChoix);

cmvEnregistrerAction('choix', function (el, etat) {
  var cle = el.getAttribute('data-cle'), id = el.getAttribute('data-id'), liste = etat.choix[cle], i = liste.indexOf(id);
  if (i !== -1) { liste.splice(i, 1); }
  else if (cle === 'conditions' || cle === 'faciles') {
    // Une condition est facile OU difficile, jamais les deux.
    var autre = etat.choix[cle === 'conditions' ? 'faciles' : 'conditions'], j = autre.indexOf(id);
    if (j !== -1) { autre.splice(j, 1); }
    liste.push(id);
  }
  else if (liste.length < CML_MAX_CHOIX[cle]) {
    liste.push(id);
    var ev = (etat.choix.eviter || []).indexOf(id);
    if (ev !== -1) { etat.choix.eviter.splice(ev, 1); }   // on ne peut pas à la fois choisir et éviter
  }
  etat.nbMetiersA = {};
});
cmvEnregistrerAction('vider', function (el, etat) {
  var cle = el.getAttribute('data-cle');
  etat.choix[cle] = [];
  if (cle === 'conditions') { etat.choix.faciles = []; }
  etat.nbMetiersA = {};
});

// ---------------- Page 4 : ce que vous voulez éviter (consigne 502, maquette validée le 21/11/2026) ----------------
// Mêmes pastilles que les trois pages de choix. Un clic = « à éviter » (ambre, icône barrée, écrit) ; un choix déjà fait reste visible mais ne se touche pas ici.
// Un métier qui demande un choix évité descend (pourcentage divisé par deux par choix évité retrouvé) et le dit : jamais retiré en silence.
cmvEnregistrerVue('actionsEviter', {
  titre: 'Qu’aimeriez-vous éviter ?',
  barre: function () { return { retour: 'actions3', suivant: { libelle: 'Continuer &#8594;', action: function () { cmvAller('actions4'); } } }; },
  rendre: function (etat) {
    var ev = etat.choix.eviter || [], lim = CML_MAX_EVITER, n = ev.length, plein = n >= lim, pct = Math.round(n / lim * 100);
    var fait = function (cle, id) { return etat.choix[cle].indexOf(id) !== -1; };
    return _cmaEtapes(4) +
      cmvBandeau(4, 'Qu’aimeriez-vous éviter ?', 'Vous avez dit ce qui vous attire. Il y a peut-être aussi des choses dont vous ne voulez pas dans votre travail. Touchez-les : les métiers qui les demandent descendent dans la liste et vous sont signalés.') +
      cmvEncart('bi-shield-check', '<b>Aucun métier n’est retiré.</b> Vous pouvez passer cette page sans rien choisir. Un choix déjà fait ne peut pas être évité : il reste visible, mais il ne se touche pas ici.') +
      '<div class="cml-suivi" role="status"><div class="haut"><div><span class="n">' + n + '</span> à éviter sur <b>' + lim + '</b> au maximum</div>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cml="vider" data-cle="eviter"' + (n ? '' : ' disabled') + '><i class="bi bi-x-circle" aria-hidden="true"></i> Tout désélectionner</button></div>' +
      '<div class="cml-jauge" role="img" aria-label="' + n + ' choix à éviter sur ' + lim + '"><i style="width:' + pct + '%"></i></div></div>' +
      (plein ? cmvEncart('bi-info-circle', 'Vous avez atteint le maximum de ' + lim + ' choix à éviter. Retirez-en un pour en ajouter un autre.', true) : '') +
      ['activites', 'actions', 'environnement'].map(function (cle, k) {
        return '<h2 class="h5 mt-3 mb-1">' + CMA_RESUME_LIBELLES[k] + '</h2>' + _cmaCatalogue(cle).map(function (g) {
          return '<div class="cml-famille"><div class="tete"><span class="ico"><i class="bi ' + _cmaIconeFamille(g.categorie) + '" aria-hidden="true"></i></span><h3>' + cmvE(g.categorie) + '</h3></div>' +
            '<div class="cml-jetons" role="group" aria-label="' + cmvE(g.categorie) + '">' + g.items.map(function (it) {
              var deja = fait(cle, it.id), on = ev.indexOf(it.id) !== -1;
              return '<button type="button" class="cml-jt' + (deja ? ' is-actif deja' : (on ? ' is-evite' : '')) + '" data-cml="eviter" data-id="' + cmvE(it.id) + '" aria-pressed="' + on + '"' + (deja || (plein && !on) ? ' disabled' : '') +
                ' aria-label="' + cmvE(it.label) + (deja ? ' : déjà choisi' : (on ? ' : à éviter' : '')) + '"><i class="bi ' + (deja ? 'bi-check-lg' : 'bi-slash-circle') + '" aria-hidden="true"></i>' + cmvE(it.label) + '</button>';
            }).join('') + '</div></div>';
        }).join('');
      }).join('');
  }
});
cmvEnregistrerAction('eviter', function (el, etat) {
  var id = el.getAttribute('data-id'), liste = etat.choix.eviter || (etat.choix.eviter = []), i = liste.indexOf(id), cle = _cmaCatDeId(id);
  if (!cle || etat.choix[cle].indexOf(id) !== -1) { return; }
  if (i !== -1) { liste.splice(i, 1); }
  else if (liste.length < CML_MAX_EVITER) { liste.push(id); }
  etat.nbMetiersA = {};
});
cmvEnregistrerAction('masquer-evites', function (el, etat) { etat.masquerEvites = !etat.masquerEvites; etat.nbMetiersA = {}; });

// ---------------- Page 5 : ce qui serait facile ou difficile pour vous (les métiers qui demandent du difficile sont rangés à part, jamais retirés) ----------------
cmvEnregistrerVue('actions4', {
  titre: 'Ce qui serait facile ou difficile pour vous ?',
  barre: function (etat) {
    var vide = _cmaNombreChoix(etat) === 0;
    return { retour: 'actionsEviter', suivant: { libelle: 'Voir les métiers &#8594;', libelleExact: true, desactive: vide, message: 'Choisissez au moins un élément dans les pages précédentes pour voir des métiers.', action: function () { etat.nbMetiersA = {}; cmvAller(cmlInfoNiveauPistes(_cmaNombreChoix(etat)).niveau ? 'reactions' : 'resultats2'); } } };
  },
  rendre: function (etat) {
    var nd = etat.choix.conditions.length, nf = etat.choix.faciles.length, n = nd + nf;
    return _cmaEtapes(5) +
      cmvBandeau(5, 'Ce qui serait facile ou difficile pour vous ?', 'Certains métiers demandent de travailler la nuit, le week-end, de porter des charges ou de beaucoup se déplacer. Pour chaque condition, indiquez si elle serait facile ou difficile pour vous en ce moment : cela dépend de votre situation, pas de vos capacités. <span class="cml-pill">à compléter</span>') +
      cmvEncart('bi-shield-check', '<b>Aucun métier n’est retiré.</b> Ceux qui peuvent demander ce qui est difficile pour vous sont rangés à part, en bas de la liste. Vous pouvez passer cette page sans rien choisir.') +
      '<div class="cml-suivi" role="status"><div class="haut"><div><span class="n">' + n + '</span> choix : ' + _cmaPillsFd(nf, nd) + '</div>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cml="vider" data-cle="conditions"' + (n ? '' : ' disabled') + '><i class="bi bi-x-circle" aria-hidden="true"></i> Tout désélectionner</button></div></div>' +
      CMA_CONDITIONS_GROUPES.map(function (g, i) {
        var nbg = g.ids.filter(function (id) { return etat.choix.conditions.indexOf(id) !== -1 || etat.choix.faciles.indexOf(id) !== -1; }).length;
        return cmvFamilleConditions(CMA_ICONES_CONDITIONS[i], g.titre, g.aide, nbg, g.ids.length, g.ids.map(function (id) {
          return cmvLigneFacDif(_cmaLibelleCondition(id), etat.choix.faciles.indexOf(id) !== -1, etat.choix.conditions.indexOf(id) !== -1,
            'data-cml="choix" data-cle="faciles" data-id="' + id + '"', 'data-cml="choix" data-cle="conditions" data-id="' + id + '"');
        }).join(''));
      }).join('') +
      '<p class="cml-note">Les lieux (extérieur, au domicile, contact avec le public) sont déjà demandés à la page précédente : ils ne sont pas répétés ici.</p>';
  }
});

// ---------------- Les métiers proposés ----------------
var CMA_LIMITE = 6;
var CMA_LIMITE_GROUPE = 3;

function _cmaCommunes(m) {
  var c = m.communes || {};
  return (c.activites || []).concat(c.actions || [], c.environnement || []);
}
function _cmaCarte(m, etat, N, premier, note) {
  var pct = Math.max(0, Math.min(100, Math.round(m.score || 0)));
  var nbTrouves = typeof m.choixRetrouves === 'number' ? m.choixRetrouves : _cmaCommunes(m).length;
  var niveau = cmlNiveauDeMetier(m);
  var avant = (m.evitesPortes && m.evitesPortes.length && typeof m.scoreAvantEvites === 'number') ? Math.max(0, Math.min(100, Math.round(m.scoreAvantEvites))) : null;
  var cond = '';
  if (m.evitesPortes && m.evitesPortes.length) {
    cond += '<p class="mb-0" style="font-size:.875rem"><i class="bi bi-exclamation-triangle" style="color:var(--warning-strong)" aria-hidden="true"></i> <b>À vérifier :</b> ce métier peut demander ' + m.evitesPortes.map(function (x) { return '« ' + cmvE(cmvMinuscule1(_cmaLibelle(x.cat, x.item))) + ' »'; }).join(' ; ') + ', que vous voulez éviter.</p>';
  }
  if (etat.choix.conditions.length) {
    var d = cmaConditionsDemandees(m, etat.choix.conditions);
    cond += d.length
      ? '<p class="mb-0" style="font-size:.875rem"><i class="bi bi-exclamation-triangle" style="color:var(--warning-strong)" aria-hidden="true"></i> <b>À vérifier :</b> ce métier peut demander ' + d.map(function (x) { return cmvE(cmvMinuscule1(x)); }).join(' ; ') + '.</p>'
      : '<p class="cml-note mb-0"><i class="bi bi-check2 cml-coche" aria-hidden="true"></i> Rien de ce que vous avez indiqué comme difficile.</p>';
  }
  cond += sitCarteHTML(etat, 'envies', m.rome);
  if (etat.choix.faciles.length) {
    var f = cmaConditionsDemandees(m, etat.choix.faciles);
    if (f.length) { cond += '<p class="cml-note mb-0"><i class="bi bi-check2 cml-coche" aria-hidden="true"></i> Ce métier peut demander ' + f.map(function (x) { return cmvE(cmvMinuscule1(x)); }).join(' ; ') + ', ce qui serait facile pour vous.</p>'; }
  }
  var extra = '<div class="cml-let">' + cmvLettres((typeof LETTRES_RIASEC_ROME !== 'undefined' && LETTRES_RIASEC_ROME[m.rome]) || '') + '</div>' +
    '<div class="cml-pct" role="img" aria-label="Ressemblance avec vos choix : ' + pct + ' pour cent' + (avant !== null ? ' (avant ce que vous voulez éviter : ' + avant + ' pour cent)' : '') + '"><span class="cml-note">Ressemblance avec vos choix</span><div class="piste"><span style="width:' + pct + '%"></span></div><b>' + (avant !== null ? '<span class="cml-avant">' + avant + ' %</span>' : '') + pct + ' %</b></div>' +
    '<p class="cml-note mb-0">' + nbTrouves + ' de vos ' + N + ' choix retrouvés dans ce métier.</p>' + _cmaLignePriorites(m, etat) +
    gmLigneAccesHTML(m.rome, niveau) + cond;
  extra += _cmaPourquoi(m, N, nbTrouves, premier);
  return cmvCarteMetier(m, extra, { premier: premier, etiquette: premier ? 'Première proposition' : '', retenir: 2, aEviter: avant !== null, proposition: true, note: note, proches: premier ? _cmaProchesDeLaPremiere(m, etat) : '' });
}
// Consigne 1116 : sur la carte, les priorités que ce métier retrouve (rien tant que la personne n'en a désigné aucune).
function _cmaLignePriorites(m, etat, retrouves) {
  var p = cmlPriorites(etat.choix);
  if (!p.length) { return ''; }
  var c = retrouves || _cmaCommunes(m), mes = p.filter(function (id) { return c.indexOf(id) !== -1; });
  return '<div class="mc-mots"><b>' + mes.length + ' de vos ' + p.length + (p.length > 1 ? ' priorités' : ' priorité') + '</b>' +
    (mes.length ? ' : ' + mes.map(function (id) { return cmvE(_cmaLibelle(_cmaCatDeId(id), id)); }).join(', ') : '') + '</div>';
}
// Consigne 1116 : choix très variés. La personne touche jusqu'à 5 choses qui comptent le plus ; les métiers qui les retrouvent passent devant. liste = la liste principale.
function _cmaBlocPriorites(etat, liste, N, communesDe) {
  var p = cmlPriorites(etat.choix), plein = p.length >= CML_MAX_PRIORITES;
  var h = '<div class="cml-bloc cml-priorites" id="cmlPriorites"><h3>Vous avez coché beaucoup de choses</h3><p>' + N + ' choix : la liste ne peut pas deviner ce qui compte le plus pour vous. Touchez jusqu’à ' + CML_MAX_PRIORITES + ' choses qui comptent vraiment.</p>';
  [['activites', 0], ['actions', 1], ['environnement', 2]].forEach(function (x) {
    var cle = x[0];
    if (!etat.choix[cle].length) { return; }
    h += '<p class="mb-1 mt-2"><b>' + CMA_RESUME_LIBELLES[x[1]] + '</b></p><div class="cml-jetons" role="group" aria-label="' + CMA_RESUME_LIBELLES[x[1]] + '">' + etat.choix[cle].map(function (id) {
      var on = p.indexOf(id) !== -1;
      return '<button type="button" class="cml-jt' + (on ? ' is-actif' : '') + '" data-cml="priorite" data-id="' + cmvE(id) + '" aria-pressed="' + on + '"><i class="bi bi-check-lg" aria-hidden="true"></i>' + cmvE(_cmaLibelle(cle, id)) + '</button>';
    }).join('') + '</div>';
  });
  h += '<p class="mt-3 mb-2" role="status"><b>' + p.length + ' sur ' + CML_MAX_PRIORITES + '.</b>' + (plein ? ' Pour en prendre un autre, retirez-en un.' : '') + '</p>';
  if (p.length && liste.length) {
    var complets = liste.filter(function (m) { var c = (communesDe || _cmaCommunes)(m); return p.every(function (id) { return c.indexOf(id) !== -1; }); }).length;
    h += '<p class="mb-2" role="status">' + (complets
      ? '<b>' + cmvPluriel(complets, 'métier') + '</b> ' + (complets > 1 ? 'retrouvent' : 'retrouve') + (p.length > 1 ? ' vos ' + p.length + ' priorités.' : ' votre priorité.')
      : 'Aucun métier ne retrouve vos ' + p.length + ' priorités en même temps. Les plus proches sont devant.') + '</p>';
  }
  return h + (p.length ? '<button type="button" class="btn btn-outline-secondary" style="min-height:46px" data-cml="vider-priorites"><i class="bi bi-x-circle" aria-hidden="true"></i> Tout retirer</button>' : '') +
    '<p class="cml-note mt-2 mb-0">Aucun métier n’est retiré : ceux qui retrouvent ces choses passent devant.</p></div>';
}
cmvEnregistrerAction('priorite', function (el, etat) {
  var id = el.getAttribute('data-id'), p = cmlPriorites(etat.choix), i = p.indexOf(id);
  if (i !== -1) { p.splice(i, 1); }
  else if (p.length < CML_MAX_PRIORITES) { p.push(id); }
  else {
    if (typeof afficherToast === 'function') { afficherToast(CML_MAX_PRIORITES + ' choix sont déjà faits. Retirez-en un pour en prendre un autre.'); }
    return false;
  }
  etat.choix.priorites = p;
  etat.nbMetiersA = {};
});
cmvEnregistrerAction('vider-priorites', function (el, etat) { etat.choix.priorites = []; etat.nbMetiersA = {}; });

// « Pourquoi ce métier » : trois lignes à icône (avec qui ou quoi, ce que vous aimeriez faire, où), les choix retrouvés en pastilles d'accent. La phrase d'introduction n'est écrite que sur la première proposition.
function _cmaPourquoi(m, N, nbTrouves, premier) {
  var c = m.communes || {};
  var ligne = function (ic, titre, cle, ids) {
    return (ids && ids.length) ? '<p><i class="bi ' + ic + '" aria-hidden="true"></i><b>' + titre + ' :</b> ' + ids.map(function (id) { return '<span class="cml-pill pc">' + cmvE(_cmaLibelle(cle, id)) + '</span>'; }).join(' ') + '</p>' : '';
  };
  return '<div class="cml-pourquoi">' + (premier ? '<p><b>Pourquoi ce métier vous est proposé.</b> Il réunit ' + nbTrouves + ' de vos ' + N + ' choix.</p>' : '') +
    ligne('bi-people', 'Avec qui ou quoi', 'activites', c.activites) + ligne('bi-hammer', 'Ce que vous aimeriez faire', 'actions', c.actions) + ligne('bi-geo-alt', 'Où', 'environnement', c.environnement) + '</div>';
}
function _cmaProchesDeLaPremiere(m, etat) {
  var h = '';
  var ouvert = !!etat.proches[m.nom];
  if (ouvert) {
    var noms = etat.proches[m.nom];
    h += '<div class="cml-bloc mc-proches"><b>Métiers proches de « ' + cmvE(m.nom) + ' »</b>' +
      (noms === 'chargement' ? '<p class="cml-note mt-2 mb-0">Chargement…</p>'
        : (noms.length ? noms.map(function (nom) { return '<div class="cml-ligne"><b>' + cmvE(nom) + '</b><button type="button" class="btn btn-outline-primary" data-cml="fiche" data-nom="' + cmvE(nom) + '"><i class="bi bi-file-earmark-person" aria-hidden="true"></i> Voir la fiche</button></div>'; }).join('')
          : '<p class="cml-note mt-2 mb-0">La fiche ne donne pas de métiers proches pour celui-ci.</p>')) + '</div>';
  }
  return '<button type="button" class="btn btn-outline-primary" data-cml="proches" data-nom="' + cmvE(m.nom) + '" aria-expanded="' + ouvert + '"><i class="bi bi-diagram-3" aria-hidden="true"></i> ' + (ouvert ? 'Masquer les métiers proches' : 'Voir les métiers proches de celui-ci') +
    ' <i class="bi bi-chevron-' + (ouvert ? 'up' : 'down') + '" aria-hidden="true"></i></button>' + h;
}
cmvEnregistrerAction('proches', function (el, etat) {
  var nom = el.getAttribute('data-nom');
  if (etat.proches[nom]) { delete etat.proches[nom]; return; }
  var fiche = typeof metierParNom === 'function' ? metierParNom(nom) : null;
  etat.proches[nom] = 'chargement';
  if (!fiche || typeof chargerFicheRome !== 'function') { etat.proches[nom] = []; return; }
  chargerFicheRome(fiche.rome, function (f) {
    var noms = [];
    if (f && typeof ficheRomeDonnees === 'function') { noms = gmSansEcartes(ficheRomeDonnees(f, fiche).proches, function (x) { return x; }); }
    if (_cmvEtat && _cmvEtat.proches[nom] === 'chargement') { _cmvEtat.proches[nom] = noms; if (pageActuelle === CMV_ROUTE && _cmvEtat.vue === 'resultats2') { cmvRendre(); } }
  });
});

// « Vos choix » : une ligne numérotée par page (les pastilles d'accent), avec « Modifier » ; la ligne 4 porte les conditions en pastilles vertes (facile) et ambre (difficile).
function _cmaBlocChoix(etat) {
  var ligne = function (v) {
    var P = CMA_PAGES[v];
    return '<div class="cml-ligne-choix"><span class="lib"><span class="cml-num">' + P.n + '</span>' + CMA_RESUME_LIBELLES[P.n - 1] + '</span><span class="pills">' +
      (etat.choix[P.cle].length ? etat.choix[P.cle].map(function (id) { return '<span class="cml-pill pc">' + cmvE(_cmaLibelle(P.cle, id)) + '</span>'; }).join(' ') : '<span class="cml-note">Rien choisi.</span>') +
      '</span><button type="button" class="btn btn-outline-secondary btn-sm" data-cml="aller" data-vue="' + v + '" aria-label="' + P.modifier + '">Modifier</button></div>';
  };
  var cs = etat.choix.conditions, fs = etat.choix.faciles, ev = etat.choix.eviter || [];
  var ligneEviter = '<div class="cml-ligne-choix"><span class="lib"><span class="cml-num">4</span>Ce que j’évite</span><span class="pills">' +
    (ev.length ? ev.map(function (id) { return '<span class="cml-pill-ev"><i class="bi bi-slash-circle" aria-hidden="true"></i>' + cmvE(_cmaLibelle(_cmaCatDeId(id), id)) + '</span>'; }).join(' ') : '<span class="cml-note">Rien à éviter. Vous pouvez en indiquer à la page « Ce que j’évite ».</span>') +
    '</span><button type="button" class="btn btn-outline-secondary btn-sm" data-cml="aller" data-vue="actionsEviter" aria-label="Modifier ce que j’évite">Modifier</button></div>';
  var pastilles = function (liste, cls, mot) { return liste.map(function (id) { return '<span class="cml-pill-fd ' + cls + '"><i class="bi bi-check-lg" aria-hidden="true"></i>' + mot + ' : ' + cmvE(_cmaLibelleCondition(id)) + '</span>'; }).join(' '); };
  var ligneConditions = '<div class="cml-ligne-choix"><span class="lib"><span class="cml-num">5</span>Mes conditions</span><span class="pills">' +
    (cs.length || fs.length ? pastilles(fs, 'fac', 'Facile') + ' ' + pastilles(cs, 'dif', 'Difficile')
      : '<span class="cml-note">Vous n’avez rien indiqué. Le classement en tient compte un peu quand vous le faites, et chaque métier vous prévient.</span>') +
    '</span><button type="button" class="btn btn-outline-secondary btn-sm" data-cml="aller" data-vue="actions4" aria-label="Modifier mes conditions">Modifier</button></div>';
  var masquer = (cs.length || fs.length)
    ? '<p class="cml-note mb-2 mt-2">Les métiers qui peuvent demander ce qui est difficile pour vous sont rangés à part, en bas de la liste. Aucun n’est retiré.</p>'
    : '';
  return '<div class="cml-bloc"><h3>Vos choix</h3>' + ['actions1', 'actions2', 'actions3'].map(ligne).join('') + ligneEviter + ligneConditions + masquer + '</div>';
}
var CMA_RESUME_LIBELLES = ['Avec qui ou quoi', 'Ce que je fais', 'Où'];
cmvEnregistrerAction('grouper', function (el, etat) { etat.grouper = !etat.grouper; etat.nbMetiersA = {}; });
function _cmaBlocGrouper(etat) {
  var oui = etat.grouper;
  return '<div class="cml-bloc"><h3>Comment lire la liste</h3><p class="mb-2">' +
    (sitTrie(etat, 'envies') && !oui ? 'Les métiers sont rangés selon vos réponses aux situations, puis du plus proche de vos choix au moins proche. Le niveau d’accès est écrit sur chaque carte.' : oui ? 'Les métiers sont rangés par niveau d’accès : vous voyez d’abord ceux qui se préparent le plus vite. Le pourcentage ne change pas.'
      : 'Les métiers sont rangés du plus proche de vos choix au moins proche. Le niveau d’accès est écrit sur chaque carte.') + '</p>' +
    '<button type="button" class="btn btn-outline-primary" data-cml="grouper"><i class="bi bi-mortarboard" aria-hidden="true"></i> ' + (oui ? 'Revenir à un seul classement' : 'Grouper par niveau d’accès') + '</button></div>';
}
// Une liste (« tous », ou un niveau d'accès) : quelques métiers d'abord, puis CMV_METIERS_DE_PLUS à chaque clic sur SON bouton. Chaque niveau avance seul.
function _cmaListe(metiers, etat, N, cle, dAbord) {
  var vus = metiers.slice(0, (etat.nbMetiersA && etat.nbMetiersA[cle]) || dAbord);
  return '<div class="metier-cartes-grille">' + vus.map(function (m) { return _cmaCarte(m, etat, N, false); }).join('') + '</div>' +
    cmvBoutonMetiersDePlus(metiers.length - vus.length, 'data-cml="plusMetiersA" data-cle="' + cle + '" data-d-abord="' + dAbord + '"');
}
cmvEnregistrerAction('plusMetiersA', function (el, etat) {
  var cle = el.getAttribute('data-cle'), deja = etat.nbMetiersA || (etat.nbMetiersA = {});
  deja[cle] = (deja[cle] || Number(el.getAttribute('data-d-abord'))) + CMV_METIERS_DE_PLUS;
});
function _cmaListeAutres(reste, etat, N, titre) {
  if (!etat.grouper) {
    return '<div class="cml-bloc"><h3>' + (titre || 'Les autres métiers qui retrouvent le plus de vos choix') + '</h3>' + _cmaListe(reste, etat, N, 'tous', CMA_LIMITE) + '</div>';
  }
  return cmlGrouperParNiveau(reste).map(function (g) {
    return '<div class="cml-bloc"><h3>' + g.titre + ' <span class="cml-pill">' + g.metiers.length + '</span></h3>' + _cmaListe(g.metiers, etat, N, g.cle, CMA_LIMITE_GROUPE) + '</div>';
  }).join('');
}

// « Comment vos choix ont été lus » (consigne 499) : pour chaque choix, dans combien de métiers de la base il se trouve et combien de la liste affichée le retrouvent. Aucun calcul ici : cmlChoixLus2 (logique.js).
// Un métier ne montre jamais les choix qu'il ne retrouve pas (décision Denis 21/11/2026) ; cette rubrique, en bas de la liste, dit le reste.
function _cmaBlocChoixLus(etat, liste) {
  var lus = cmlChoixLus2(_cmaChoixPourMoteur(etat), liste);
  if (!lus || !lus.liste) { return ''; }
  var famille = { activites: CMA_RESUME_LIBELLES[0], actions: CMA_RESUME_LIBELLES[1], environnement: CMA_RESUME_LIBELLES[2] };
  var libelle = function (x) { return cmvE(_cmaLibelle(x.cat, x.item)); };
  var lignes = lus.lignes.map(function (x) {
    var n = cmlNiveauAide(x.nbMetiers, lus.total);
    var dit = n ? '<p>Retrouvé dans <b>' + cmvPluriel(x.nbMetiers, 'métier') + '</b> sur ' + cmvNombre(lus.total) + '. Aide à distinguer : ' + cmvAide(n) + '</p>'
      : '<p>Notre base ne reconnaît ce choix chez aucun métier : il n’a pas compté dans le classement.</p>';
    return cmvLigneLue('<span class="cml-pill pc">' + libelle(x) + '</span>', famille[x.cat],
      dit + '<p class="cml-note mb-0">Dans votre liste de ' + cmvPluriel(lus.liste, 'métier') + ' : <b>' + x.dansListe + '</b> le ' + (x.dansListe > 1 ? 'retrouvent' : 'retrouve') + '.</p>');
  }).join('');
  var f = lus.faibles, savoir = '';
  if (f.length && f.length < lus.lignes.length) {
    savoir = f.length === 1
      ? 'Un de vos choix est peu présent dans la liste : « ' + libelle(f[0]) + ' » (' + f[0].dansListe + ' sur ' + cmvPluriel(lus.liste, 'métier') + '). La plupart des métiers proposés viennent donc de vos autres choix.' +
        (f[0].nbMetiers > f[0].dansListe && lus.lignes.length >= 3 ? ' Si ce choix compte beaucoup pour vous, vous pouvez essayer de retirer un des autres choix : la liste change aussitôt.' : '')
      : 'Certains de vos choix sont peu présents dans la liste : ' + f.map(function (x) { return '« ' + libelle(x) + ' »'; }).join(', ') + '. La plupart des métiers proposés viennent donc de vos autres choix.';
  }
  return cmvBlocChoixLus('Comment vos choix ont été lus', 'Voici ce que l’application a fait de chacun de vos choix. Plus un choix décrit peu de métiers, plus il aide à les distinguer.', lignes, savoir);
}

// « Vos choix vont dans plusieurs directions » (consigne 501) : le comptage est dans logique.js (cmlDirections2), le message dans index.js (cmvMessageDirections).
function _cmaMessageDirections(etat) {
  var res = cmlDirections2(_cmaChoixPourMoteur(etat));
  return cmvMessageDirections(res, res && res.retirer ? _cmaLibelle(res.retirer.choix.cat, res.retirer.choix.item) : '');
}

// « Ce que vous voulez éviter pèse dans le classement » (consigne 502) : le message et le bouton de masquage, sous « Vos choix ». tous = la liste complète, avant le masquage.
function _cmaBlocEvites(etat, tous) {
  if (!(etat.choix.eviter && etat.choix.eviter.length)) { return ''; }
  var nb = tous.filter(function (m) { return m.evitesPortes && m.evitesPortes.length; }).length;
  var h = cmvEncart('bi-slash-circle', '<b>Ce que vous voulez éviter pèse dans le classement.</b> ' + (nb
    ? cmvPluriel(nb, 'métier') + ' de votre liste de ' + cmvNombre(tous.length) + ' ' + (nb > 1 ? 'demandent' : 'demande') + ' au moins un choix à éviter : leur pourcentage est divisé par deux par choix évité retrouvé, et chacun vous le dit. Aucun n’est retiré.'
    : 'Aucun métier de votre liste ne demande ce que vous voulez éviter.'));
  if (nb) {
    h += '<div class="mb-2"><button type="button" class="btn ' + (etat.masquerEvites ? 'btn-primary' : 'btn-outline-primary') + ' btn-sm" data-cml="masquer-evites" aria-pressed="' + !!etat.masquerEvites + '"><i class="bi bi-funnel" aria-hidden="true"></i> ' +
      (etat.masquerEvites ? 'Métiers masqués : cliquez pour les montrer' : 'Masquer les métiers qui demandent ce que je veux éviter') + '</button></div>';
  }
  return h;
}

// Le bloc « Garder mes pistes », au bas des résultats (avec ou sans réponses « Ça me parle »).
function _cmaBlocGarder(etat) {
  return '<div class="cml-bloc"><h3>Garder mes pistes</h3><p>Pour retrouver vos choix et ces métiers plus tard, ou pour en parler avec un conseiller, gardez-les dans la disquette de l’application. Sans cela, rien n’est conservé.</p>' +
    (etat.gardeChoix
      ? cmvEncart('bi-check2-circle', '<b>Choix gardés.</b> Ils seront dans la disquette quand vous l’enregistrerez : vos choix et vos réponses « Ça me parle », les métiers proposés se recalculent à chaque fois.') +
        '<button type="button" class="btn btn-outline-primary" style="min-height:46px" data-cml="garder-choix"><i class="bi bi-x-circle" aria-hidden="true"></i> Ne plus garder mes choix</button></div>'
      : '<button type="button" class="btn btn-outline-primary" style="min-height:46px" data-cml="garder-choix"><i class="bi bi-save" aria-hidden="true"></i> Garder mon résultat</button></div>');
}

cmvEnregistrerVue('resultats2', {
  titre: 'Des métiers qui ressemblent à vos choix',
  barre: function (etat) { return { retour: cmlInfoNiveauPistes(_cmaNombreChoix(etat)).niveau ? 'reactions' : 'actions4' }; },
  rendre: function (etat) {
    var N = _cmaNombreChoix(etat);
    if (N === 0) {
      return cmvEncart('bi-info-circle', 'Vous n’avez encore rien choisi. Revenez aux pages de choix pour indiquer ce qui vous attire.', true) +
        '<button type="button" class="btn btn-primary" data-cml="aller" data-vue="actions1">Choisir mes envies</button>';
    }
    var info = cmlInfoNiveauPistes(N);
    var intro = _cmaEtapes(6) + (!info.niveau ? '' :
      cmvEncart('bi-compass', 'Ces métiers viennent <b>uniquement de ce que vous avez choisi</b> (' + N + ' choix). Ce sont des pistes à explorer, pas une réponse unique. Le pourcentage est une évaluation, pas une mesure : il montre à quel point un métier retrouve vos choix.')) +
      (typeof _synLigneRetenu === 'function' ? _synLigneRetenu(2) : '') +
      _cmaBlocChoix(etat);
    // Consigne 505 : sous le minimum de choix, aucune liste (« Pas encore de pistes ») ; le bandeau dit pourquoi et combien de choix il manque.
    if (!info.niveau) {
      return intro + cmvPasDePistes(N, '<button type="button" class="btn btn-primary" style="min-height:46px" data-cml="aller" data-vue="actions1"><i class="bi bi-plus-lg" aria-hidden="true"></i> Retourner choisir</button>');
    }
    // Consigne 1123 : quand un métier « parle » à la personne, la liste se fait autour ; celle des seuls choix reste à un bouton.
    var avis = typeof cmrBlocResultats === 'function' ? cmrBlocResultats(etat) : '';
    if (avis && !etat.reactions.complete) {
      return _cmaEtapes(6) + (typeof _synLigneRetenu === 'function' ? _synLigneRetenu(2) : '') + _cmaBlocChoix(etat) + avis +
        gmRencontrerHTML() + gmBlocEcartesHTML() + (typeof intBloc === 'function' ? intBloc('actions') : '') + _cmaBlocGarder(etat);
    }
    var donnerAvis = avis ? avis : '<p><button type="button" class="btn btn-outline-primary" style="min-height:46px" data-cml="aller" data-vue="reactions"><i class="bi bi-hand-thumbs-up" aria-hidden="true"></i> Donner mon avis sur quelques métiers</button></p>';
    var tous = _cmaListeMetiers(etat);
    var liste = tous.filter(function (m) { return !(etat.masquerEvites && m.evitesPortes && m.evitesPortes.length); });
    // Consigne 1114 : ce qui est dit difficile, et les métiers peu demandés, passent à part ; rien n'est retiré.
    var sep = cmlMettreAPart(liste, function (m) { return { nom: m.nom, rome: m.rome, difficile: cmaConditionsDemandees(m, etat.choix.conditions).length > 0 }; }, cmvExerceDeja);
    var aPart = function () {
      var carte = function (m) { return _cmaCarte(m, etat, N, false); };
      return cmvBlocAPart(CMV_TITRE_MOINS, CMV_AIDE_MOINS, moinsProches, etat, 'envies-moins', carte, 'metier-cartes-grille') +
        cmvBlocAPart(CMV_TITRE_DIFFICILES, CMV_AIDE_DIFFICILES, sep.difficiles, etat, 'envies-dif', carte, 'metier-cartes-grille') +
        cmvBlocPeuOffres(sep.rares, etat, 'envies-rares', carte, 'metier-cartes-grille');
    };
    // Consigne 1174 : ce qui correspond moins à vos choix est rangé à part (rien n'est retiré).
    var faibles = _cmaClasser(etat, sep.principaux).moins;
    var principaux = sep.principaux.filter(function (m) { return faibles.indexOf(m.nom) === -1; });
    var moinsProches = sep.principaux.filter(function (m) { return faibles.indexOf(m.nom) !== -1; });
    var pcts = principaux.map(function (m) { return Math.max(0, Math.min(100, Math.round(m.score || 0))); });
    // Consigne 1116 : choix très variés = pas de « première proposition », la personne désigne ce qui compte le plus.
    var varies = cmlEntree2ChoixVaries(_cmaChoixPourMoteur(etat));
    var egalites = cmlEgalitesEnTete(pcts), vedette = principaux.length && !varies ? cmlVedetteAutorisee(N, egalites) : { oui: false, raison: '' };
    var directions = varies ? '' : _cmaMessageDirections(etat);
    var h = intro + donnerAvis +
      _cmaBlocEvites(etat, tous) +
      // Aucun métier trouvé, ou des choix dans plusieurs directions : aucun niveau n'est annoncé (jamais « liste étroite et bien ciblée » à côté de « plusieurs directions »).
      (liste.length && !directions ? cmvBandeauNiveau(N) : '') +
      (varies ? _cmaBlocPriorites(etat, principaux, N) : directions) +
      (principaux.length ? cmvEncart('bi-bar-chart', cmvPluriel(principaux.length, 'métier') + (principaux.length > 1 ? ' retrouvent' : ' retrouve') + (cmlChoixMinimum(N) < N ? ' au moins ' + cmlChoixMinimum(N) + ' de vos ' + N + ' choix' : ' vos choix') + (egalites > 1 ? ', dont <b>' + cmvPluriel(egalites, 'métier') + '</b> à égalité en tête à ' + pcts[0] + ' %' : '') + '. Ce sont des pistes à explorer, pas une réponse unique.') : '');
    if (!liste.length) {
      return h + gmBlocEcartesHTML() + cmvEncart('bi-info-circle', '<b>Avec ces choix, notre base ne reconnaît aucun métier.</b> Cela ne veut pas dire qu’il n’existe pas : seulement que nous ne le connaissons pas.' + ' Vous pouvez retirer un choix ou en changer pour voir ce qui ressort.', true);
    }
    // « Des situations concrètes » (consigne 1104) : une liste rangée selon les réponses n'a plus de « première proposition ».
    sitPreparer(etat, 'envies', 'envies:' + JSON.stringify(_cmaChoixPourMoteur(etat)), principaux.slice(0, 60).map(function (m) { return m.rome; }));
    // Les priorités passent d'abord ; à priorités égales, les situations concrètes puis le pourcentage départagent.
    var trie = sitTrie(etat, 'envies'), rangee = cmlTrierParPriorites(sitListe(etat, 'envies', principaux, function (m) { return m.rome; }), cmlPriorites(etat.choix), _cmaCommunes, function (m) { return m; });
    var enveloppe = '<div class="cml-niv cml-niv-' + info.niveau + ' cml-niv-cartes">';
    // Consigne 1086 : niveau connu = les métiers sont rangés par niveau ; sinon la page reste comme avant, avec son bouton « Grouper par niveau d’accès ».
    var niveau = gmNiveauCourant();
    var lire = function (m) { return { nom: m.nom, code: m.rome, niveau: cmlNiveauDeMetier(m) }; };
    var autres = function (reste, titre) {
      return niveau === null ? _cmaListeAutres(gmChefsEnDernier(reste, lire, gmParcours()), etat, N, titre)
        : gmGroupesHTML('envies', reste, lire, niveau, function (m, note) { return _cmaCarte(m, etat, N, false, note); });
    };
    h += gmBlocNiveauHTML() + sitBlocHTML(etat, 'envies') + (niveau === null ? _cmaBlocGrouper(etat) : '');
    if (!principaux.length) {
      h += cmvEncart('bi-info-circle', '<b>Tous les métiers trouvés peuvent demander ce qui est difficile pour vous.</b> Ils sont rangés juste en dessous.', true);
    } else if (!trie && vedette.oui && gmPremiereAccessible(lire(principaux[0]), niveau)) {
      h += enveloppe + '<div class="metier-cartes-grille">' + _cmaCarte(principaux[0], etat, N, true) + '</div>' + autres(principaux.slice(1)) + '</div>';
    } else {
      h += (vedette.oui || trie || varies ? '' : cmvEncartSansVedette(N, vedette.raison, egalites)) + enveloppe + autres(rangee, 'Vos pistes (' + cmvNombre(principaux.length) + ')') + '</div>';
    }
    h += aPart() + gmRencontrerHTML() + gmBlocEcartesHTML();
    h += cmvEncartQuestionnaire() + (directions ? '' : cmvLegendeNiveaux(N)) +
      _cmaBlocChoixLus(etat, liste) +
      (typeof intBloc === 'function' ? intBloc('actions') : '') +
      _cmaBlocGarder(etat);
    return h;
  }
});
cmvEnregistrerAction('garder-choix', function () {
  if (typeof cmvGarderChoix === 'function') { return cmvGarderChoix(); }
  if (typeof afficherToast === 'function') { afficherToast('La sauvegarde dans la disquette arrive bientôt.'); }
  return false;
});

// ---------------- Présentation du chemin « Partir de vos envies » (19/11/2026) : le corps de la page de présentation (index.js, route comprendre-les-metiers-intro-actions) ----------------
function cmvCorpsPresentationActions() {
  return _introBlocSection('&#127919; À quoi sert ce chemin',
      '<p class="mb-0">Vous ne savez pas encore quel métier choisir, mais vous savez ce qui vous plaît, ou ce que vous ne voulez surtout pas. Ce chemin transforme vos envies en métiers à explorer.</p>') +
    _introBlocSection('&#128203; Comment ça se passe', '<ol class="mb-0">' +
      '<li><b>Avec qui ou avec quoi</b> vous verriez-vous travailler : des personnes, des matériels, des animaux.</li>' +
      '<li><b>Ce que vous aimeriez faire</b> : des actions, rangées en familles, chacune expliquée.</li>' +
      '<li><b>Où</b> : les lieux où vous vous verriez travailler.</li>' +
      '<li><b>Ce que vous voulez éviter</b> : ce dont vous ne voulez pas dans votre travail. Les métiers qui le demandent descendent dans la liste et vous sont signalés, aucun n’est retiré.</li>' +
      '<li><b>Ce qui serait facile ou difficile pour vous</b> : des conditions de travail, nuit, week-end, charges, déplacements…</li></ol>' +
      '<p class="cml-note mt-2 mb-0">Le nombre de choix est limité sur chaque page : mieux vaut choisir ce qui vous attire le plus.</p>') +
    _introBlocSection('&#9878;&#65039; Facile ou difficile pour vous',
      '<p class="mb-0">À la dernière page, vous marquez les conditions de travail qui seraient faciles ou difficiles pour vous (nuit, week-end, charges, déplacements…). Cela ne retire aucun métier : vous pouvez, si vous le souhaitez, masquer ceux qui peuvent demander ce qui est difficile pour vous.</p>') +
    _introBlocSection('&#128202; Ce que vous obtenez',
      '<p class="mb-0">Une liste de métiers, avec un pourcentage qui dit à quel point chacun retrouve vos choix. À pourcentage égal, les métiers où l’on recrute souvent sont montrés en premier. Sur la fiche d’un métier, vous voyez lesquels de vos choix il retrouve. Vous pouvez modifier vos choix à tout moment et voir la liste changer. Vos choix restent tant que vous êtes dans l’application, et vous pouvez les garder dans la disquette.</p>') +
    _introBlocEncart('&#8505;&#65039;', 'Un pourcentage élevé n’est pas une note sur vous : il dit seulement combien de vos choix le métier retrouve.');
}
