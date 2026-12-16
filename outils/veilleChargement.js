/* ============================================================
   veilleChargement.js  --  la barre de chargement de l'outil de veille (demande de Denis, 16/12/2026)
   ------------------------------------------------------------
   Chargé AVANT tous les autres scripts de veille.html : il regarde partir et revenir chaque demande au serveur local (/api/...), sans rien y changer.
   La barre n'avance que sur des réponses réellement reçues. « Tout est chargé » ne s'affiche que si TOUT ce que la page lit à l'ouverture (liste ELEMENTS
   ci-dessous) a répondu, que plus aucune demande n'est en cours et qu'aucune erreur n'est survenue. Les minuteurs ne servent qu'à dire qu'une réponse
   n'arrive pas, jamais à faire avancer la barre.

   UNE NOUVELLE LECTURE AU DÉMARRAGE de veille.html doit être ajoutée à ELEMENTS (tests/veilleChargement.test.js vérifie que chaque adresse existe encore).

   Partie « suivi » : sans navigateur, essayée par les tests. Partie « écran » : seulement dans la page.
   ============================================================ */
(function (racine) {
  'use strict';

  // Ce que la page lit à l'ouverture, avec les mots que Denis emploie. « chemins » : toutes ces adresses doivent avoir répondu.
  var ELEMENTS = [
    { id: 'fiches', nom: 'Les fiches', chemins: [] },
    { id: 'fichiers', nom: 'Les fichiers de l’outil', chemins: [] },
    { id: 'taches', nom: 'Les tâches programmées', chemins: ['/api/taches/lire'] },
    { id: 'claude', nom: 'Le travail avec Claude', chemins: ['/api/retours/lister', '/api/propositions/lister'] },
    { id: 'sas', nom: 'Le sas à valider', chemins: ['/api/fichessas/lister', '/api/changements/lister', '/api/ecartes/lister'] },
    { id: 'dates', nom: 'Les dates de dernier passage', chemins: ['/api/passages/lire'] },
    { id: 'lexique', nom: 'Les mots du Lexique', chemins: ['/api/lexique/liste', '/api/lexique/lister'] },
    { id: 'prospection', nom: 'La prospection', chemins: ['/api/prospection/lire'] },
    { id: 'tournee', nom: 'La tournée et vos compléments', chemins: ['/api/tournee/lire', '/api/complements/lister'] },
    { id: 'adresses', nom: 'Les contrôles des adresses', chemins: ['/api/registre/controle/mensuel/etat', '/api/adresses/apercu'] },
    { id: 'attente', nom: 'Le lot du jour et les sites en attente', chemins: ['/api/territoire/lister', '/api/registre/controle/etat'] },
    { id: 'depot', nom: 'Les publications en cours', chemins: ['/api/depot/etat'] }
  ];
  // Lectures de suite (pas attendues une par une) : la partie de l'écran à laquelle elles appartiennent.
  var SUITES = { '/api/fichessas/lire': 'claude' };
  // Les demandes qui écrivent dans les fichiers et changent la base des fiches : annoncées tout de suite, et la base est relue après.
  var PUBLICATIONS = { '/api/publier': true, '/api/annuler': true, '/api/depot/reprendre': true };
  var SEUIL_AFFICHAGE = 400;      // une relecture plus courte que cela ne fait pas clignoter la barre
  var DELAI_SANS_REPONSE = 60000;

  function elementDe(chemin) {
    for (var i = 0; i < ELEMENTS.length; i++) { if (ELEMENTS[i].chemins.indexOf(chemin) !== -1) { return ELEMENTS[i]; } }
    var id = SUITES[chemin];
    return id ? ELEMENTS.filter(function (e) { return e.id === id; })[0] : null;
  }
  // Une lecture de l'écran : son « ok:false » est un échec de chargement. Pour les autres demandes (une publication refusée, un texte illisible),
  // l'écran concerné le dit déjà lui-même : seul un serveur qui ne répond pas compte ici.
  function reponseBonne(chemin, statutOk, corps) {
    if (!statutOk) { return false; }
    return !(elementDe(chemin) && corps && corps.ok === false);
  }

  function creerSuivi(horloge) {
    var maintenant = horloge || Date.now;
    var enCours = {}, numero = 0;
    var repondu = {};        // adresse -> au moins une bonne réponse
    var echecs = {};         // clé (adresse + demande) -> adresse ; une bonne réponse à la même demande l'efface
    var page = { chargee: false, fiches: false, fichiers: false };
    var erreurs = [], tropLong = false, initialFini = false, finiLe = 0;
    var ronde = { total: 0, faites: 0, montree: false }, actualiseLe = 0, basePerimee = false;

    function liste() { return Object.keys(enCours).map(function (k) { return enCours[k]; }); }
    function statutElement(e) {
      if (e.id === 'fiches' || e.id === 'fichiers') { return page.chargee ? (page[e.id] ? 'ok' : 'echec') : 'attente'; }
      var rates = Object.keys(echecs).some(function (k) { var x = elementDe(echecs[k]); return x && x.id === e.id; });
      if (rates) { return 'echec'; }
      var occupe = liste().some(function (a) { var x = elementDe(a.chemin); return x && x.id === e.id; });
      return !occupe && e.chemins.every(function (c) { return repondu[c]; }) ? 'ok' : 'attente';
    }
    function verifierFin() {
      if (initialFini || !page.chargee || liste().length || erreurs.length || Object.keys(echecs).length) { return; }
      if (ELEMENTS.every(function (e) { return statutElement(e) === 'ok'; })) { initialFini = true; finiLe = maintenant(); ronde = { total: 0, faites: 0, montree: false }; }
    }

    return {
      partir: function (chemin, demande) {
        var id = ++numero;
        enCours[id] = { chemin: chemin, cle: chemin + ' ' + (demande || ''), debut: maintenant() };
        ronde.total++;
        return id;
      },
      revenir: function (id, bonne) {
        var a = enCours[id]; if (!a) { return; }
        delete enCours[id];
        ronde.faites++;
        if (bonne) { repondu[a.chemin] = true; delete echecs[a.cle]; } else { echecs[a.cle] = a.chemin; }
        verifierFin();
        if (!liste().length) {
          if (initialFini && ronde.montree) { actualiseLe = maintenant(); }
          ronde = { total: 0, faites: 0, montree: false };
        }
      },
      pageChargee: function (fiches, fichiers) { page = { chargee: true, fiches: !!fiches, fichiers: !!fichiers }; verifierFin(); },
      erreurPage: function (texte) { if (!initialFini) { erreurs.push(String(texte || 'erreur inconnue').slice(0, 200)); } },
      delaiDepasse: function () { if (!initialFini) { tropLong = true; } },
      basePerimee: function () { basePerimee = true; },
      initialFini: function () { return initialFini; },
      // Ce qu'il faut montrer, à l'instant présent.
      etat: function () {
        var t = maintenant(), appels = liste();
        var elements = ELEMENTS.map(function (e) { return { id: e.id, nom: e.nom, statut: statutElement(e) }; });
        var rates = elements.filter(function (e) { return e.statut === 'echec'; });
        var base = { elements: elements, faits: elements.filter(function (e) { return e.statut === 'ok'; }).length, total: elements.length, erreurs: erreurs.slice(), finiLe: finiLe, actualiseLe: actualiseLe };
        var nomsDe = function (chemins) {
          var vus = [];
          chemins.forEach(function (c) { var e = elementDe(c), n = e ? e.nom : 'une demande à l’outil'; if (vus.indexOf(n) === -1) { vus.push(n); } });
          return vus;
        };
        if (!initialFini) {
          // « incomplet » : quelque chose a échoué. « long » : rien n'a échoué, mais une réponse se fait attendre.
          base.phase = (rates.length || erreurs.length || Object.keys(echecs).length) ? 'incomplet' : (tropLong ? 'long' : 'chargement');
          base.rates = rates.map(function (e) { return e.nom; });
          if (!base.rates.length && Object.keys(echecs).length) { base.rates = nomsDe(Object.keys(echecs).map(function (k) { return echecs[k]; })); }
          base.manquants = elements.filter(function (e) { return e.statut === 'attente'; }).map(function (e) { return e.nom; });
          return base;
        }
        if (Object.keys(echecs).length) { base.phase = 'echec'; base.manquants = nomsDe(Object.keys(echecs).map(function (k) { return echecs[k]; })); return base; }
        var publication = appels.filter(function (a) { return PUBLICATIONS[a.chemin]; });
        var visibles = appels.filter(function (a) { return PUBLICATIONS[a.chemin] || ronde.montree || t - a.debut >= SEUIL_AFFICHAGE; });
        if (visibles.length) {
          ronde.montree = true;
          var lents = appels.filter(function (a) { return !PUBLICATIONS[a.chemin] && t - a.debut >= DELAI_SANS_REPONSE; });
          base.phase = publication.length ? 'enregistrement' : (lents.length ? 'lent' : 'actualisation');
          base.manquants = nomsDe(appels.map(function (a) { return a.chemin; }).filter(function (c) { return !PUBLICATIONS[c] && c !== 'base'; }));
          base.faits = ronde.faites; base.total = ronde.total;
          return base;
        }
        base.phase = basePerimee ? 'recharger' : (actualiseLe ? 'actualise' : 'complet');
        base.manquants = [];
        return base;
      }
    };
  }

  // Une même lecture redemandée alors que la première n'est pas revenue : une seule demande part au serveur, chacun reçoit sa copie de la réponse.
  // Rien n'est gardé après la réponse, donc jamais de donnée ancienne. Toute autre demande (elle écrit peut-être) oublie les lectures en route, à son
  // départ et à son retour : une relecture faite après elle repart toujours au serveur.
  function creerPartage(envoyer) {
    var enRoute = {};
    var oublierTout = function () { enRoute = {}; };
    return function (adresse, options) {
      if (!ELEMENTS.some(function (e) { return e.chemins.indexOf(adresse) !== -1; })) {
        oublierTout();
        var autre = envoyer(adresse, options);
        autre.then(oublierTout, oublierTout);
        return autre;
      }
      var cle = adresse + ' ' + ((options && options.body) || ''), demande = enRoute[cle];
      if (!demande) {
        demande = enRoute[cle] = envoyer(adresse, options);
        var oublier = function () { if (enRoute[cle] === demande) { delete enRoute[cle]; } };
        demande.then(oublier, oublier);
      }
      return demande.then(function (reponse) { return reponse.clone(); });
    };
  }

  function heure(t) { var d = new Date(t); return d.getHours() + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  // Les phrases affichées, à partir de l'état. Une seule place pour les textes.
  function textes(x) {
    var relancer = 'Cliquez sur « Recharger la page ». Si cela recommence, fermez la fenêtre noire, relancez « Lancer l’outil de veille », puis prévenez Claude.';
    var enPhrase = function (noms) { return (noms || []).map(function (n) { return n.charAt(0).toLowerCase() + n.slice(1); }).join(', '); };
    var liste = enPhrase(x.manquants), rates = enPhrase(x.rates);
    if (x.phase === 'sans-lanceur') { return { ton: 'alerte', titre: '⚠ Tout n’est pas chargé : la page est ouverte sans le lanceur.', sous: 'Les tâches programmées, les sas et le travail avec Claude manquent. Fermez cette page, puis double-cliquez sur « Lancer l’outil de veille ».' }; }
    if (x.phase === 'chargement') { return { ton: 'cours', titre: 'Chargement en cours : ' + x.faits + ' sur ' + x.total + '. Attendez avant de faire des changements.', sous: liste ? 'Encore attendu : ' + liste + '.' : 'Dernières vérifications...' }; }
    if (x.phase === 'incomplet') {
      return { ton: 'alerte', titre: '⚠ Tout n’est PAS chargé : ' + x.faits + ' sur ' + x.total + '.', sous: (rates ? 'Pas chargé : ' + rates + '. ' : '') + (liste ? 'Encore attendu : ' + liste + '. ' : '') + (x.erreurs.length ? 'Une erreur s’est produite dans la page (à copier pour Claude) : ' + x.erreurs[0] + '. ' : '') + relancer };
    }
    if (x.phase === 'long') { return { ton: 'alerte', titre: '⚠ Le chargement est anormalement long : ' + x.faits + ' sur ' + x.total + '. Tout n’est pas encore chargé.', sous: 'Encore attendu : ' + liste + '. Patientez encore une minute. Si rien ne bouge, ' + relancer.charAt(0).toLowerCase() + relancer.slice(1) }; }
    if (x.phase === 'echec') { return { ton: 'alerte', titre: '⚠ Pas de réponse : ce qui est affiché n’est peut-être plus à jour.', sous: 'Concerne : ' + liste + '. ' + relancer }; }
    if (x.phase === 'enregistrement') { return { ton: 'cours', titre: 'Enregistrement en cours. Ne fermez pas la page.', sous: 'Attendez le message de fin.' }; }
    if (x.phase === 'actualisation') { return { ton: 'cours', titre: 'Actualisation en cours : attendez.', sous: liste ? 'En train de relire : ' + liste + '.' : '' }; }
    if (x.phase === 'lent') { return { ton: 'alerte', titre: '⚠ La réponse met plus de temps que d’habitude.', sous: 'Toujours attendu : ' + liste + '. ' + relancer }; }
    if (x.phase === 'recharger') { return { ton: 'alerte', titre: 'Changements enregistrés. Rechargez la page pour les voir partout.', sous: 'Les fiches et les compteurs de cette page datent encore de son ouverture.' }; }
    if (x.phase === 'actualise') { return { ton: 'fini', titre: '✓ Actualisation terminée à ' + heure(x.actualiseLe) + '.', sous: 'Vous pouvez continuer.' }; }
    return { ton: 'fini', titre: '✓ Tout est chargé. Vous pouvez faire vos changements ou repérer les modifications.', sous: 'Chargement terminé à ' + heure(x.finiLe) + '.' };
  }

  var interne = { ELEMENTS: ELEMENTS, SUITES: SUITES, SEUIL_AFFICHAGE: SEUIL_AFFICHAGE, DELAI_SANS_REPONSE: DELAI_SANS_REPONSE, creerSuivi: creerSuivi, creerPartage: creerPartage, reponseBonne: reponseBonne, textes: textes };
  if (typeof module !== 'undefined' && module.exports) { module.exports = interne; return; }

  /* ---------- la page ---------- */
  var doc = racine.document, $ = function (id) { return doc.getElementById(id); };
  var boite = $('barreCharge'); if (!boite) { return; }
  var servi = !!doc.querySelector('meta[name="veille-jeton"]') && /^https?:$/.test(racine.location.protocol);
  var suivi = creerSuivi(), vraiFetch = racine.fetch ? racine.fetch.bind(racine) : null;
  var baseReference = null, baseDemandee = false, reduite = false, dernierePhase = '';

  function dessiner() {
    var x = suivi.etat();
    if (!servi) { x.phase = x.phase === 'chargement' && x.faits < 2 ? 'chargement' : 'sans-lanceur'; }
    if (x.phase !== dernierePhase) { reduite = false; dernierePhase = x.phase; }
    var t = textes(x), part = x.total ? Math.round(100 * x.faits / x.total) : 0;
    if (t.ton === 'fini' || x.phase === 'recharger') { part = 100; }
    // Après l'ouverture, ce qui demande l'attention reste visible même par-dessus les grandes fenêtres (le sas, les fiches...).
    var flotte = suivi.initialFini() && (t.ton !== 'fini') && !reduite;
    if (flotte && !boite.classList.contains('flotte')) { boite.style.minHeight = boite.offsetHeight + 'px'; }
    if (!flotte) { boite.style.minHeight = ''; }
    boite.classList.toggle('flotte', flotte);
    boite.classList.toggle('colle', !suivi.initialFini() && servi);
    boite.setAttribute('data-ton', t.ton);
    boite.setAttribute('data-phase', x.phase);
    ecrire('chargeTitre', t.titre);
    ecrire('chargeSous', t.sous);
    $('chargeRemplissage').style.width = part + '%';
    $('chargePiste').setAttribute('aria-valuenow', part);
    var marque = { ok: '✓', attente: '⏳', echec: '⚠' }, mot = { ok: 'chargé', attente: 'en attente', echec: 'pas chargé' };
    var details = x.elements.map(function (e) { var s = !servi && e.id !== 'fiches' && e.id !== 'fichiers' ? 'echec' : e.statut; return '<li data-s="' + s + '">' + marque[s] + ' ' + e.nom + ' : ' + mot[s] + '</li>'; }).join('');
    if ($('chargeListe').innerHTML !== details) { $('chargeListe').innerHTML = details; }
    $('chargeRecharger').hidden = !(t.ton === 'alerte' && x.phase !== 'sans-lanceur');
    $('chargePlusTard').hidden = !(flotte && t.ton === 'alerte');
  }
  function ecrire(id, texte) { var e = $(id); if (e.textContent !== texte) { e.textContent = texte; } }

  function lireBase() { return vraiFetch('base_fiches.js').then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; }); }
  // Après une publication : la base des fiches a-t-elle changé depuis l'ouverture de la page ?
  function comparerBase() {
    var id = suivi.partir('base');
    return lireBase().then(function (texte) {
      if (texte === null || (baseReference !== null && texte !== baseReference)) { suivi.basePerimee(); }
      suivi.revenir(id, true);
    });
  }
  function apresRetour() {
    dessiner();
    if (suivi.initialFini() && !baseDemandee) { baseDemandee = true; lireBase().then(function (texte) { baseReference = texte; }); }
  }

  if (servi && vraiFetch) {
    var demander = creerPartage(vraiFetch);
    racine.fetch = function (adresse, options) {
      if (typeof adresse !== 'string' || adresse.indexOf('/api/') !== 0) { return vraiFetch(adresse, options); }
      var id = suivi.partir(adresse, options && options.body), fini = false;
      // La suite de la page (et les demandes qu'elle enchaîne) passe d'abord : on ne conclut qu'au tour suivant.
      var conclure = function (bonne) {
        if (fini) { return; } fini = true;
        setTimeout(function () {
          if (PUBLICATIONS[adresse] && bonne) { comparerBase().then(apresRetour); }
          suivi.revenir(id, bonne); apresRetour();
        }, 0);
      };
      dessiner();
      setTimeout(dessiner, SEUIL_AFFICHAGE + 20);
      setTimeout(dessiner, DELAI_SANS_REPONSE + 20);
      return demander(adresse, options).then(function (reponse) {
        var lireJson = reponse.json.bind(reponse);
        reponse.json = function () {
          return lireJson().then(function (corps) { conclure(reponseBonne(adresse, reponse.ok, corps)); return corps; }, function (e) { conclure(false); throw e; });
        };
        return reponse;
      }, function (e) { conclure(false); throw e; });
    };
  }

  // Un fichier de l'outil absent, ou une erreur dans la page pendant le chargement : « tout est chargé » ne doit jamais s'afficher.
  racine.addEventListener('error', function (e) {
    var cible = e.target;
    if (cible && cible.tagName === 'SCRIPT') { suivi.erreurPage('fichier non lu : ' + cible.getAttribute('src')); }
    else if (e.message) { suivi.erreurPage(e.message); }
    dessiner();
  }, true);
  racine.addEventListener('unhandledrejection', function (e) { suivi.erreurPage(e.reason && e.reason.message ? e.reason.message : e.reason); dessiner(); });
  racine.addEventListener('load', function () {
    suivi.pageChargee(racine.BASE_VEILLE && racine.BASE_VEILLE.fiches && racine.BASE_VEILLE.fiches.length, racine.VeillePreuve && racine.VeilleRessemblance && racine.TourneeVue);
    apresRetour();
  });
  setTimeout(function () { suivi.delaiDepasse(); dessiner(); }, DELAI_SANS_REPONSE);
  $('chargeRecharger').addEventListener('click', function () { racine.location.reload(); });
  $('chargePlusTard').addEventListener('click', function () { reduite = true; dessiner(); });
  dessiner();
})(typeof window !== 'undefined' ? window : this);
