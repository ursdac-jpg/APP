/* ============================================================
   modules/comparer-pistes/index.js
   ------------------------------------------------------------
   Module "Comparer mes pistes" (aide a la decision d'orientation).

   Fonction transversale : elle aide une personne qui hesite entre 2 ou 3
   pistes (metiers, formations, situations) a mieux comprendre les enjeux
   de chacune, JAMAIS a designer une "meilleure" option. Aucun score,
   aucun classement, aucun "metier d'avenir", aucun "metier choisi".
   Principe directeur et parcours complet : docs/CHANTIER_AIDE_DECISION_ORIENTATION.md
   Maquette de flux : docs/MAQUETTE_COMPARER_PISTES_FLUX_2026-08-31.html

   Meme patron que "A partir de mon recit" : PAGE routee (jamais une
   fenetre modale). L'etat de la session vit dans la closure de
   ouvrirComparerPistes() ; pageComparerPistes() (route 'comparer-pistes',
   js/app.js) redessine l'ecran courant, ou renvoie a la presentation du
   module (route 'aide-decision-intro') si aucune session n'est en cours.

   Parcours complet (blocs 2 a 9). Point d'entree : le CTA de
   pageIntroAideDecision (data/metiers.js) -> ouvrirComparerPistes() +
   naviguerVers('comparer-pistes').
   ============================================================ */

// Suivi d'usage (Umami via trackEvenement, js/app.js). Jamais de contenu
// personnel dans les evenements : seulement des compteurs et des libelles
// d'etape. Silencieux si le traqueur n'est pas charge.
function _comparerTrack(nom, props) {
  if (typeof trackEvenement === 'function') {
    try { trackEvenement(nom, props || undefined); } catch (e) { /* jamais bloquant */ }
  }
}
// Nom interne de la forme -> libelle clair pour le suivi d'usage.
function _comparerFormeLisible(f) {
  return ({
    'superposition': 'cote_a_cote',
    'frise': 'dans_le_temps',
    'mixte': 'mixte',
    'orientation-first': 'orientation_d_abord'
  })[f] || String(f || 'inconnue');
}

// ============================================================
// PANIER DE COMPARAISON -- point d'entree transversal.
// Depuis une carte de resultat de recherche ou le panneau "choix de
// parcours" d'un metier, la personne accumule 2 ou 3 pistes, puis lance
// la comparaison (barre fixe en bas). L'aiguillage reste : la comparaison
// arrive au bout d'une reflexion, jamais comme point de depart
// (docs/CHANTIER_AIDE_DECISION_ORIENTATION.md, "Ou la comparaison
// intervient").
// ============================================================
// ============================================================
//  "MA COMPARAISON" -- le sac unique et persistant.
//  Fusion de l'ancien panier (pistes mises de cote depuis une fiche
//  metier / la recherche) et de la session du module. Un seul objet,
//  _comparerEtat, qui vit dans ET hors du module. Il ne se vide JAMAIS
//  tout seul : seule la personne retire une piste (croix) ou efface
//  tout. bloc 1 du chantier "sac persistant" (maquette 2026-09-01).
// ============================================================
var _comparerEtat = null;      // l'objet unique, ou null si aucune comparaison
// TACHE (retour Denis 2026-09-20) : plus de plafond sur le nombre total de
// pistes de cote -- "elle peut en mettre autant qu'elle veut, il n'y a pas
// de probleme". Seul _COMPARER_ANALYSE_MAX (regardees ENSEMBLE) reste borne.
var _COMPARER_PANIER_MAX = Infinity;
var _COMPARER_ANALYSE_MAX = 3; // pistes regardees ENSEMBLE en un tour
var _comparerHandlerPanierInstalle = false;
var _comparerHandlerIconePanierInstalle = false;
// TACHE (retour Denis 2026-09-20) : pulse l'infobulle "i" du panneau a la
// toute premiere ouverture reelle -- meme principe que
// _reperesJournalInfoPulseDejaDeclenche/_carnetInfoPulseDejaDeclenche.
var _comparerInfoPulseDejaDeclenche = false;
var _comparerPisteSeq = 0;

function comparerAujourdhui() {
  try { return new Date().toISOString().slice(0, 10); } catch (e) { return ''; }
}

// 'AAAA-MM-JJ' -> "1er sept." / "28 août" (pour le badge "deja etudie le").
var _COMPARER_MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function comparerDateCourte(iso) {
  if (!iso || String(iso).length < 10) { return ''; }
  var j = parseInt(String(iso).slice(8, 10), 10);
  var m = parseInt(String(iso).slice(5, 7), 10) - 1;
  if (isNaN(j) || m < 0 || m > 11) { return ''; }
  return (j === 1 ? '1er' : j) + ' ' + _COMPARER_MOIS[m];
}

// Fabrique une piste du sac. ajoutLe / etudieLe : dates ISO 'AAAA-MM-JJ'
// (etudieLe est pose a l'etape "Collecter", bloc 2).
function comparerFabriquerPiste(nom, opts) {
  opts = opts || {};
  _comparerPisteSeq += 1;
  // Jamais un identifiant déjà porté par une piste (session reprise, listes réunies).
  var pris = comparerSacPistes().map(function (x) { return x.id; });
  while (pris.indexOf('p' + _comparerPisteSeq) !== -1) { _comparerPisteSeq += 1; }
  return {
    id: 'p' + _comparerPisteSeq,
    nom: String(nom || '').trim(),
    source: opts.source || 'manuelle',
    etiquette: opts.etiquette || null,
    extrait: opts.extrait || '',
    couleur: opts.couleur || COMPARER_PALETTE[0],
    ajoutLe: opts.ajoutLe || comparerAujourdhui(),
    etudieLe: opts.etudieLe || null
  };
}

// L'objet neuf. Sorti de ouvrirComparerPistes() pour vivre au niveau
// module : persister entre deux entrees, etre nourri depuis l'exterieur.
function comparerEtatNeuf() {
  return {
    ecran: 0,
    _ecranMax: 0,
    recit: '',
    pistesNommees: [
      { nom: '', attrait: '' },
      { nom: '', attrait: '' },
      { nom: '', attrait: '' }
    ],
    piste3Visible: false,
    documentsTexte: '',
    situation: null,
    trancheAge: null,
    territoire: null,
    handicap: null,
    handicapNote: '',
    detectionBrut: '',
    detectionErreur: '',
    detectionFaite: false,
    _detectionPistes: null,
    _pistesConstruites: false,
    pistes: [],                // les <= 3 regardees ensemble
    pistesReserve: [],         // les autres, mises de cote
    ceQuiNeRentrePas: '',
    correctionAngle: 'auto',
    reponses: {},
    collecteBrut: '',
    collecteErreur: '',
    collecteAlertes: [],
    collecteSansAssistant: false,
    dossiersCollecte: null,
    formeComparaison: null,
    anglesVus: [],
    superpositionAffinee: null,
    superpositionAffineeErreur: '',
    superpoEtape: 'comparaison', // ecran 5 : 'comparaison' (A) | 'decision' (B : completer ou non) | 'affinage' (choix de l'assistant, collage) | 'miseajour' (comparaison completee)
    friseBrut: '',
    friseErreur: '',
    friseSansAssistant: false,
    frise: null,
    pistesReflexionBrut: '',
    pistesReflexionErreur: '',
    pistesReflexionSautee: false,
    pistesReflexion: null,
    envoi: {},                 // phase de chaque envoi a un assistant : { detection|collecte|superpo|frise|apl : 'choix'|'coller' }
    retenirTexte: ''
  };
}

// Les pistes actives portent les 3 couleurs de la palette dans l'ordre.
function comparerRecolorer(pistes) {
  (pistes || []).forEach(function (p, i) { p.couleur = COMPARER_PALETTE[i % COMPARER_PALETTE.length]; });
}

function _comparerNormNom(s) {
  return (typeof normaliserTexte === 'function') ? normaliserTexte(s) : String(s || '').toLowerCase().trim();
}

// Le sac = pistes regardees + pistes de cote, dans l'ordre.
function comparerSacPistes() {
  if (!_comparerEtat) { return []; }
  return (_comparerEtat.pistes || []).concat(_comparerEtat.pistesReserve || []);
}
function comparerPanierListe() {
  return comparerSacPistes().map(function (p) { return p.nom; });
}
function comparerPanierContient(nom) {
  var c = _comparerNormNom(nom);
  return comparerSacPistes().some(function (p) { return _comparerNormNom(p.nom) === c; });
}
// Ajouter une piste depuis une fiche metier / la recherche. Cree le sac
// si besoin. Va dans les "regardees" tant qu'il reste de la place (< 3),
// sinon en reserve. Rien n'est jamais retire ici.
// TACHE (retour Denis 2026-09-20) : etiquette AUTO-DETECTEE (metier si
// metierParNom() reconnait le nom -- vrai pour tous les appelants
// existants, qui passent toujours un vrai nom de metier issu d'une fiche
// ou de la recherche), sinon null ("a preciser" a l'affichage, voir
// _comparerRenduLignePiste). Corrige une etiquette 'metier' jusque-la
// posee EN DUR meme pour une piste tapee a la main (ecran 0, formulaire du
// panneau) qui n'en est pas forcement un.
function comparerPanierAjouter(nom) {
  nom = String(nom || '').trim();
  if (!nom || comparerPanierContient(nom)) { return false; }
  if (comparerSacPistes().length >= _COMPARER_PANIER_MAX) { return false; }
  var e = _comparerEtat || (_comparerEtat = comparerEtatNeuf());
  var etiquetteDeduite = (typeof metierParNom === 'function' && metierParNom(nom)) ? 'metier' : null;
  var piste = comparerFabriquerPiste(nom, { source: 'panier', etiquette: etiquetteDeduite });
  var nbActives = e.pistes.filter(function (p) { return (p.nom || '').trim(); }).length;
  if (nbActives < _COMPARER_ANALYSE_MAX) { e.pistes.push(piste); }
  else { e.pistesReserve.push(piste); }
  comparerRecolorer(e.pistes);
  e._pistesConstruites = true;
  _comparerMettreAJourIconePanier();
  // Suivi 1/3 : une piste a ete ajoutee a la comparaison depuis une fiche
  // metier ou un resultat de recherche (mesure l'usage du point d'entree).
  _comparerTrack('comparer_piste_ajoutee_depuis_fiche');
  return true;
}
function comparerPanierRetirer(nom) {
  if (!_comparerEtat) { return; }
  var c = _comparerNormNom(nom);
  _comparerEtat.pistes = (_comparerEtat.pistes || []).filter(function (p) { return _comparerNormNom(p.nom) !== c; });
  _comparerEtat.pistesReserve = (_comparerEtat.pistesReserve || []).filter(function (p) { return _comparerNormNom(p.nom) !== c; });
  comparerRecolorer(_comparerEtat.pistes);
  _comparerMettreAJourIconePanier();
}
// Vide tout le sac SANS confirmation (utilise par les tests). L'UI passe
// par comparerToutEffacer().
function comparerPanierVider() {
  comparerReinitialiser();
  _comparerMettreAJourIconePanier();
}

// "Tout effacer" (bouton de l'ecran 0). Une seule fenetre de confirmation
// qui nomme ce qui part. Pas d'annulation.
function comparerToutEffacer() {
  var faire = function () {
    comparerReinitialiser();
    _comparerMettreAJourIconePanier();
    if (typeof naviguerVers === 'function') { naviguerVers('aide-decision-intro'); }
  };
  if (typeof confirmerAction === 'function') {
    confirmerAction(
      'Tout effacer dans « Comparer mes pistes » ?',
      'Vont partir : les pistes de « Ma comparaison », les comparaisons déjà faites, et la comparaison en cours s’il y en a une. Le reste de votre travail, Mes Repères et Mon Carnet ne sont pas touchés. Il n’y a pas d’annulation.',
      'Tout effacer', 'btn-danger', faire
    );
  } else {
    faire();
  }
}

// Bouton "Comparer cette piste" a poser sur une carte metier / un panneau
// de metier. TACHE (retour Denis 2026-09-20) : une fois la piste ajoutee,
// le bouton reste visible mais devient INERTE (disabled) -- plus de bascule
// retour "Comparer"/"Retirer" depuis l'exterieur du module, pour eviter la
// surprise d'ajouter deux fois la meme chose. Retirer une piste ne se fait
// plus que depuis l'interieur de "Comparer mes pistes".
function comparerBoutonPanier(nom) {
  var dedans = comparerPanierContient(nom);
  var esc = (typeof echapperAttribut === 'function') ? echapperAttribut(nom) : String(nom).replace(/"/g, '&quot;');
  return '<button type="button" class="btn btn-sm btn-outline-primary cp-btn-panier' + (dedans ? ' cp-btn-panier-actif' : '') + '" ' +
    'data-cp-panier="' + esc + '"' + (dedans ? ' disabled' : '') + '><i class="bi bi-signpost-split"></i> ' +
    (dedans ? '&#10003; Dans la comparaison' : 'Comparer cette piste') + '</button>';
}

// Handler global (phase de CAPTURE) : intercepte un clic sur un bouton
// [data-cp-panier] AVANT les handlers de carte (bulle), pour ne pas
// declencher aussi l'ouverture du parcours de candidature de la carte.
// TACHE (retour Denis 2026-09-20) : ne quitte plus jamais l'ecran en cours
// -- ni saut direct dans le module, ni barre flottante avec un bouton
// "Ouvrir". A la place : un message ephemere (afficherToast, js/app.js) qui
// dit ou retrouver la piste, et disparait seul. Le bouton devient disabled
// une fois la piste ajoutee (voir comparerBoutonPanier) : un clic ne peut
// plus arriver ici pour une piste deja dedans (les navigateurs n'emettent
// pas de clic sur un bouton disabled), le garde ci-dessous n'est qu'une
// securite si le HTML etait reste perime.
function comparerInstallerHandlerPanier() {
  if (_comparerHandlerPanierInstalle || typeof document === 'undefined') { return; }
  _comparerHandlerPanierInstalle = true;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cp-panier]');
    if (!b) { return; }
    e.stopPropagation();
    e.preventDefault();
    var nom = b.getAttribute('data-cp-panier');
    if (comparerPanierContient(nom)) { return; }
    comparerPanierAjouter(nom);
    b.setAttribute('disabled', 'disabled');
    b.classList.add('cp-btn-panier-actif');
    b.innerHTML = '<i class="bi bi-signpost-split"></i> &#10003; Dans la comparaison';
    if (typeof afficherToast === 'function') {
      var nomAffiche = (typeof echapperTexte === 'function') ? echapperTexte(nom) : nom;
      afficherToast(
        '« ' + nomAffiche + ' » a été mis de côté pour comparer vos pistes. ' +
        'Vous pouvez continuer votre travail ici. Quand vous serez prêt(e), ouvrez la partie « Comparer mes pistes » : ' +
        'vous y retrouverez tout ce que vous avez mis de côté.',
        12000
      );
    }
    _comparerMettreAJourIconePanier();
  }, true);
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', _comparerMettreAJourIconePanier);
  }
}

// ============================================================
// Icone panier (retour Denis 2026-09-20, precise plusieurs fois le meme
// jour) : POSITION FIXE, meme ligne et meme gabarit que
// #btnPreferencesAffichage/#btnAide/#btnSessionTransfert (css/style.css)
// -- a droite au lieu d'a gauche, jamais recalculee en JS (contrairement a
// #btnJournalParcours). Cette place est volontairement AU-DESSUS de
// #btnCarnet (top: 90px) : aucune interference possible avec Carnet ni
// avec Journal, qui vivent dans une colonne distincte plus bas.
//
// Visible PARTOUT dans l'application (comme Carnet), des la 1re piste de
// cote (pas seulement a partir de 2, decision revue le jour meme) : la
// personne peut avoir mis un metier suggere par l'application, puis avoir
// en tete une 2e piste (une formation, par exemple) qui ne se trouve pas
// dans le catalogue -- il lui faut deja le panier pour pouvoir la creer
// elle-meme (voir formulaire d'ajout ci-dessous) et lancer la comparaison
// avec ces 2 pistes.
//
// Le panneau ouvert donne un petit historique (les 5 dernieres pistes de
// cote, extensible aux 10 dernieres), la possibilite d'ajouter une piste
// A LA MAIN (texte libre, pour une idee qui n'est pas dans le catalogue de
// metiers), et un acces DIRECT au module (naviguerVers) : a la difference
// du bouton "Comparer cette piste" d'une fiche metier, cliquer ICI est un
// geste volontaire de la personne qui veut consulter son panier -- jamais
// une interruption surprise d'un autre module.
// ============================================================

// TACHE (retour Denis 2026-09-20, derniere version) : les 5 dernieres
// pistes de cote sont TOUJOURS visibles (jamais besoin de cliquer pour
// les voir) ; un bouton "Voir l'historique" etend a 10. "Voir toutes mes
// pistes" reste separe et part directement dans le module, que
// l'historique soit ouvert ou non.
var _COMPARER_PANNEAU_HISTORIQUE_COURT = 5;
var _COMPARER_PANNEAU_HISTORIQUE_MAX = 10;
var _comparerPanneauHistoriqueOuvert = false;
// Id de la piste actuellement depliee dans le panneau (une seule a la
// fois, panneau etroit) -- remis a null a chaque fermeture.
var _comparerPanneauPisteOuverte = null;
// TACHE (retour Denis 2026-09-20) : le choix de type de piste (metier/
// formation/...) reste replie sur SON seul jeton actif une fois qu'il en
// existe un -- cliquer dessus deplie les autres pour en changer. Un seul
// booleen suffit (une seule piste depliee a la fois, voir ci-dessus) ;
// remis a false a chaque fois qu'on change de piste depliee ou qu'on
// ferme le panneau. Sans etiquette encore posee ("a preciser"), les
// jetons restent tous visibles d'emblee -- rien a replier sur un choix
// qui n'existe pas encore.
var _comparerPanneauEtiquettePickerOuvert = false;

function _comparerFermerPanneauPanier() {
  var panneau = (typeof document !== 'undefined') ? document.getElementById('panneauComparerPanier') : null;
  if (panneau) { panneau.hidden = true; }
  _comparerPanneauHistoriqueOuvert = false;
  _comparerPanneauPisteOuverte = null;
  _comparerPanneauEtiquettePickerOuvert = false;
}

// Retrouve une piste par id dans le sac (actives ou en reserve).
function _comparerPisteParId(id) {
  return comparerSacPistes().filter(function (p) { return p.id === id; })[0] || null;
}

// Une ligne de piste, avec son detail deplie ou non. TACHE (retour Denis
// 2026-09-20) : chaque piste est cliquable -- si elle correspond a un
// metier connu (metierParNom, data/metiers.js), affiche son savoir-faire/
// savoir-etre/savoirs deja identifies par l'application (matiere utile
// pour le prompt de comparaison) ; toujours une zone de notes libres
// (piste.extrait -- CHAMP DEJA EXISTANT, deja lu par le prompt et les
// questions de reprise, jamais un 2e champ redondant). Le bouton du bas
// change de role selon le contenu : rien a taper -> "Annuler" (ferme
// simplement) ; du texte -> "Valider" (enregistre puis ferme).
function _comparerRenduLignePiste(p) {
  var ouverte = (_comparerPanneauPisteOuverte === p.id);
  var detailHTML = '';
  if (ouverte) {
    var metier = (typeof metierParNom === 'function') ? metierParNom(p.nom) : null;
    var connuHTML = '<p class="cp-piste-detail-vide">Pas de fiche métier reconnue pour cette piste.</p>';
    if (metier) {
      var champ = function (label, liste) {
        return (liste && liste.length)
          ? '<p class="cp-piste-detail-ligne"><strong>' + label + ' :</strong> ' + echapperTexte(liste.join(', ')) + '</p>' : '';
      };
      connuHTML = champ('Savoir-faire', metier.savoirFaire) + champ('Savoir-être', metier.savoirEtre) + champ('Savoirs', metier.savoirs);
    }
    if (typeof metierTachesHTML === 'function') { connuHTML += metierTachesHTML(p.nom); }
    // TACHE (retour Denis 2026-09-20) : type de piste -- REUTILISE
    // COMPARER_ETIQUETTES (deja la table de reference plus bas dans ce
    // fichier, deja lue par le prompt de comparaison), jamais une 2e liste
    // metier/formation/idee inventee ici. Jetons cliquables, meme patron
    // que l'ecran 0 bis (data-cp-etiquette-idx, plus haut) mais adresses
    // par id de piste plutot que par index.
    // TACHE (retour Denis 2026-09-20, precise le meme jour) : une fois un
    // type deja choisi (auto-detecte ou pose a la main), un SEUL jeton
    // reste affiche -- cliquer dessus deplie les autres pour en changer.
    // Rien a replier tant qu'aucun choix n'existe encore (etiquette null).
    var etiquetteActuelle = COMPARER_ETIQUETTES.filter(function (e) { return e.id === p.etiquette; })[0];
    var jetonsEtiquette;
    if (etiquetteActuelle && !_comparerPanneauEtiquettePickerOuvert) {
      jetonsEtiquette = '<button type="button" class="cp-piste-etiquette-jeton cp-piste-etiquette-jeton-actif" ' +
        'data-cp-piste-etiquette-deplier="' + p.id + '">' + etiquetteActuelle.libelle + ' <i class="bi bi-pencil"></i></button>';
    } else {
      jetonsEtiquette = COMPARER_ETIQUETTES.map(function (e) {
        return '<button type="button" class="cp-piste-etiquette-jeton' + (p.etiquette === e.id ? ' cp-piste-etiquette-jeton-actif' : '') +
          '" data-cp-piste-etiquette="' + p.id + '" data-etiquette-id="' + e.id + '">' + e.libelle + '</button>';
      }).join('');
    }
    var aDuTexte = !!(p.extrait && p.extrait.trim());
    detailHTML = '<div class="cp-piste-detail">' +
      connuHTML +
      '<label class="cp-piste-detail-label">De quel type de piste s’agit-il ?</label>' +
      '<div class="cp-piste-etiquette-jetons">' + jetonsEtiquette + '</div>' +
      '<label class="cp-piste-detail-label">Vos notes sur cette piste</label>' +
      '<textarea class="form-control form-control-sm" rows="2" data-cp-piste-contexte="' + p.id +
      '" placeholder="Ce qui vous attire, ce que vous savez déjà...">' + echapperTexte(p.extrait || '') + '</textarea>' +
      '<button type="button" class="btn btn-sm ' + (aDuTexte ? 'btn-primary' : 'btn-outline-secondary') +
      ' cp-piste-detail-bouton" data-cp-piste-detail-bouton="' + p.id + '">' + (aDuTexte ? 'Valider' : 'Annuler') + '</button>' +
      '</div>';
  }
  // Suffixe "(libellé)" -- MEME format que celui deja utilise pour le
  // prompt de comparaison (voir plus bas dans ce fichier, "t += ' (' +
  // etq.libelle + ')'"), jamais une 2e mise en forme inventee. Pas encore
  // identifiee -> invite a preciser plutot que de rester muet.
  var etq = COMPARER_ETIQUETTES.filter(function (e) { return e.id === p.etiquette; })[0];
  var suffixeEtiquette = '<span class="cp-piste-ligne-etiquette' + (etq ? '' : ' cp-piste-ligne-etiquette-vide') + '">' +
    '(' + (etq ? etq.libelle : 'à préciser') + ')</span>';
  return '<li class="cp-piste-item' + (ouverte ? ' cp-piste-item-ouverte' : '') + '">' +
    '<button type="button" class="cp-piste-ligne" data-cp-piste-toggle="' + p.id + '">' +
    '<span class="cp-pastille" style="background:' + (p.couleur || '#2563eb') + ';"></span>' +
    '<span class="cp-piste-ligne-nom">' + echapperTexte(p.nom) + '</span>' +
    suffixeEtiquette +
    '<i class="bi ' + (ouverte ? 'bi-chevron-up' : 'bi-chevron-down') + '"></i>' +
    '</button>' +
    detailHTML +
    '</li>';
}

// Contenu du panneau : les 5 dernieres pistes de cote TOUJOURS visibles
// (chacune cliquable pour son detail), un bouton "Voir l'historique" pour
// etendre a 10, un formulaire d'ajout a la main, et un bouton separe pour
// aller directement au module -- jamais de case a cocher DUPLIQUEE ici
// (l'ecran d'accueil du module sait deja faire choisir jusqu'a 3 pistes a
// etudier ensemble).
function _comparerRenduPanneauPanier() {
  var toutes = comparerSacPistes().slice().reverse();
  var n = toutes.length;
  var limite = _comparerPanneauHistoriqueOuvert ? _COMPARER_PANNEAU_HISTORIQUE_MAX : _COMPARER_PANNEAU_HISTORIQUE_COURT;
  var listeHTML = '<ul class="cp-panneau-panier-liste">' + toutes.slice(0, limite).map(_comparerRenduLignePiste).join('') + '</ul>';
  var boutonHistorique = (n > _COMPARER_PANNEAU_HISTORIQUE_COURT)
    ? '<button type="button" class="cp-panneau-panier-historique" data-cp-panneau-historique>' +
      '<i class="bi ' + (_comparerPanneauHistoriqueOuvert ? 'bi-chevron-up' : 'bi-chevron-down') + '"></i> ' +
      (_comparerPanneauHistoriqueOuvert ? 'Voir moins' : 'Voir l’historique') +
      ' <span class="cp-panneau-panier-historique-n">(' + Math.min(n, _COMPARER_PANNEAU_HISTORIQUE_MAX) + ' dernières)</span>' +
      '</button>'
    : '';
  return '<div class="cp-panneau-panier-entete">' +
    '<div class="cp-panneau-panier-entete-titre">' +
    '<h6><i class="bi bi-signpost-split"></i> Pistes de côté</h6>' +
    '<button type="button" class="bulle-info-hover bulle-info-icone" ' +
    'data-tooltip="Un raccourci pour mettre une piste de côté (un métier, une formation, une idée) sans quitter votre page. Retrouvez tout dans « Comparer mes pistes », accessible aussi depuis la Boîte à outils." ' +
    'aria-label="À quoi servent les Pistes de côté ? Un raccourci pour mettre une piste de côté sans quitter votre page. Retrouvez tout dans Comparer mes pistes, accessible aussi depuis la Boîte à outils.">&#8505;</button>' +
    '</div>' +
    '<button type="button" class="cp-panneau-panier-fermer" aria-label="Fermer" data-cp-panneau-fermer>&#10005;</button>' +
    '</div>' +
    (typeof htmlVideoGeste === 'function' ? htmlVideoGeste('pistes-icone') : '') +
    '<p class="cp-panneau-panier-intro">Ce que vous avez mis de côté pour comparer vos pistes.</p>' +
    listeHTML +
    boutonHistorique +
    '<div class="cp-panneau-panier-ajout">' +
    '<input type="text" class="form-control form-control-sm" placeholder="Ajouter une piste à la main (une formation, une idée...)" data-cp-panneau-nouvelle-piste>' +
    '<button type="button" class="btn btn-outline-primary btn-sm" data-cp-panneau-ajouter>Ajouter</button>' +
    '</div>' +
    '<button type="button" class="btn btn-primary btn-sm w-100" data-cp-panneau-voir-tout>Voir toutes mes pistes &#8594;</button>';
}

// Enregistre (ou efface) la note libre d'une piste depuis le panneau, puis
// referme son detail. TACHE : ecrit directement dans piste.extrait, le
// MEME champ que "Je nomme mes pistes" (ecran 0) -- jamais un 2e champ.
function _comparerPanneauValiderNotePiste(id) {
  var panneau = document.getElementById('panneauComparerPanier');
  var champ = panneau ? panneau.querySelector('[data-cp-piste-contexte="' + id + '"]') : null;
  var piste = _comparerPisteParId(id);
  if (piste) { piste.extrait = champ ? champ.value.trim() : ''; }
  _comparerPanneauPisteOuverte = null;
  if (panneau) { panneau.innerHTML = _comparerRenduPanneauPanier(); }
}

// Ajoute la piste tapee dans le formulaire du panneau (texte libre --
// meme fonction que le bouton d'une fiche metier, comparerPanierAjouter,
// une seule source de verite pour le sac).
function _comparerPanneauAjouterPisteLibre() {
  var champ = (typeof document !== 'undefined') ? document.getElementById('panneauComparerPanier').querySelector('[data-cp-panneau-nouvelle-piste]') : null;
  if (!champ || caseVideASignaler(champ, 'Ajouter')) { return; }
  var nom = champ.value.trim();
  if (!nom) { return; }
  comparerPanierAjouter(nom);
  var panneau = document.getElementById('panneauComparerPanier');
  if (panneau) { panneau.innerHTML = _comparerRenduPanneauPanier(); }
}

function _comparerInstallerHandlerIconePanier() {
  if (_comparerHandlerIconePanierInstalle || typeof document === 'undefined') { return; }
  _comparerHandlerIconePanierInstalle = true;
  document.addEventListener('click', function (e) {
    var bouton = document.getElementById('btnComparerPanier');
    var panneau = document.getElementById('panneauComparerPanier');
    if (!bouton || !panneau) { return; }
    if (e.target.closest && e.target.closest('#btnComparerPanier')) {
      var ouvrait = !panneau.hidden;
      panneau.hidden = ouvrait;
      if (!ouvrait) {
        _comparerPanneauHistoriqueOuvert = false;
        panneau.innerHTML = _comparerRenduPanneauPanier();
        // TACHE (retour Denis 2026-09-20) : pulse l'infobulle "i" a la
        // toute premiere ouverture reelle -- meme principe/intensite/duree
        // que .reperes-journal-info et l'infobulle du Carnet.
        var boutonInfo = panneau.querySelector('.bulle-info-hover');
        if (!_comparerInfoPulseDejaDeclenche && boutonInfo) {
          _comparerInfoPulseDejaDeclenche = true;
          boutonInfo.classList.add('cp-pulse-confirmation');
          setTimeout(function () { boutonInfo.classList.remove('cp-pulse-confirmation'); }, 10000);
        }
      }
      return;
    }
    if (e.target.closest && e.target.closest('[data-cp-panneau-fermer]')) { _comparerFermerPanneauPanier(); return; }
    if (e.target.closest && e.target.closest('[data-cp-panneau-historique]')) {
      _comparerPanneauHistoriqueOuvert = !_comparerPanneauHistoriqueOuvert;
      panneau.innerHTML = _comparerRenduPanneauPanier();
      return;
    }
    if (e.target.closest && e.target.closest('[data-cp-panneau-ajouter]')) { _comparerPanneauAjouterPisteLibre(); return; }
    if (e.target.closest && e.target.closest('[data-cp-panneau-voir-tout]')) {
      _comparerFermerPanneauPanier();
      if (typeof naviguerVers === 'function') { naviguerVers('comparer-pistes'); }
      return;
    }
    var toggle = e.target.closest && e.target.closest('[data-cp-piste-toggle]');
    if (toggle) {
      var idClique = toggle.getAttribute('data-cp-piste-toggle');
      _comparerPanneauPisteOuverte = (_comparerPanneauPisteOuverte === idClique) ? null : idClique;
      _comparerPanneauEtiquettePickerOuvert = false;
      panneau.innerHTML = _comparerRenduPanneauPanier();
      return;
    }
    var boutonDetail = e.target.closest && e.target.closest('[data-cp-piste-detail-bouton]');
    if (boutonDetail) { _comparerPanneauValiderNotePiste(boutonDetail.getAttribute('data-cp-piste-detail-bouton')); return; }
    var deplierEtiquette = e.target.closest && e.target.closest('[data-cp-piste-etiquette-deplier]');
    if (deplierEtiquette) {
      _comparerPanneauEtiquettePickerOuvert = true;
      panneau.innerHTML = _comparerRenduPanneauPanier();
      return;
    }
    var jetonEtiquette = e.target.closest && e.target.closest('[data-cp-piste-etiquette]');
    if (jetonEtiquette) {
      var pisteEtq = _comparerPisteParId(jetonEtiquette.getAttribute('data-cp-piste-etiquette'));
      if (pisteEtq) { pisteEtq.etiquette = jetonEtiquette.getAttribute('data-etiquette-id'); }
      // TACHE (retour Denis 2026-09-20) : un choix vient d'etre fait ->
      // se replie tout seul sur ce seul jeton, prete pour la prochaine fois.
      _comparerPanneauEtiquettePickerOuvert = false;
      panneau.innerHTML = _comparerRenduPanneauPanier();
      return;
    }
    // TACHE (retour Denis 2026-09-20) : jamais de fermeture au clic
    // ailleurs -- meme comportement que #panneauCarnet, seule la croix
    // (data-cp-panneau-fermer, ci-dessus) ou l'icone elle-meme ferment.
  });
  // Touche "Entree" dans le champ d'ajout -- meme confort qu'un vrai
  // formulaire, sans en faire un <form> (deja masque hors de #app).
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.matches && e.target.matches('[data-cp-panneau-nouvelle-piste]')) {
      e.preventDefault();
      _comparerPanneauAjouterPisteLibre();
    }
  });
  // Le bouton du bas de detail change de role (Annuler/Valider) SANS
  // re-rendre tout le panneau a chaque frappe -- perdrait le focus et la
  // position du curseur dans la zone de texte.
  document.addEventListener('input', function (e) {
    if (!(e.target && e.target.matches && e.target.matches('[data-cp-piste-contexte]'))) { return; }
    var id = e.target.getAttribute('data-cp-piste-contexte');
    var bouton = document.querySelector('[data-cp-piste-detail-bouton="' + id + '"]');
    if (!bouton) { return; }
    var aDuTexte = !!e.target.value.trim();
    bouton.textContent = aDuTexte ? 'Valider' : 'Annuler';
    bouton.classList.toggle('btn-primary', aDuTexte);
    bouton.classList.toggle('btn-outline-secondary', !aDuTexte);
  });
}

var _cpNombreVu = null;   // nombre de pistes de côté déjà montré par le bouton

// Appelee a chaque navigation reelle (js/app.js, meme patron que
// carnetApresNavigation/reperesApresNavigation) ET a chaque changement
// interne au sac (ajout/retrait/vidage). Seule condition d'affichage :
// au moins 1 piste de cote -- jamais liee a la page courante (icone
// globale, comme Carnet).
// TACHE (retour Denis 2026-09-20) : #btnComparerPanier reste a une
// position FIXE (voir css/style.css), quelle que soit la page -- plus de
// calcul dynamique (positionnerIconePersistante). Decision assumee :
// Denis a choisi la constance entre les pages plutot que le calcul qui
// evitait un chevauchement avec un titre exceptionnellement haut.
function _comparerMettreAJourIconePanier() {
  if (typeof document === 'undefined') { return; }
  var bouton = document.getElementById('btnComparerPanier');
  if (!bouton) { return; }
  var nombre = comparerSacPistes().length;
  var visible = nombre >= 1;
  bouton.hidden = !visible;
  // Une piste de plus : le bouton se signale 10 s (rangé derrière sa flèche, il sort alors le temps de se montrer, consigne 1017).
  if (_cpNombreVu !== null && nombre > _cpNombreVu) {
    bouton.classList.add('cp-pulse-confirmation');
    setTimeout(function () { bouton.classList.remove('cp-pulse-confirmation'); }, 10000);
  }
  _cpNombreVu = nombre;
  // Carnet doit se recaler (fermer son panneau perime) qu'on vienne de
  // reveler ou de masquer le panier -- toujours appele, avant le return
  // de la branche masquee.
  if (typeof carnetApresNavigation === 'function') { carnetApresNavigation(); }
  if (!visible) { _comparerFermerPanneauPanier(); return; }
  _comparerInstallerHandlerIconePanier();
  var panneau = document.getElementById('panneauComparerPanier');
  if (panneau && !panneau.hidden) { panneau.innerHTML = _comparerRenduPanneauPanier(); }
}

function comparerApresNavigation(route) {
  _comparerMettreAJourIconePanier();
}

// Barre d'etapes visuelle du module : meme composant que "Analyser ma
// candidature" et "A partir de mon recit" (barreEtapesModule, js/app.js).
var COMPARER_NAV_ETAPES = [
  { label: 'Mes pistes', icone: '&#128203;' },        // clipboard
  { label: 'Collecter', icone: '&#128269;' },         // loupe
  { label: 'Fiches', icone: '&#128196;' },            // page
  { label: 'Comparer', icone: '&#128209;' },          // pages cote a cote
  { label: 'Aller plus loin', icone: '&#128161;' },   // ampoule (etape optionnelle)
  { label: 'Ce que je retiens', icone: '&#128278;' }  // marque-page
];

// Index interne d'ecran (0..8) -> index de repere (0..5).
function _comparerNavIndex(ecran) {
  var table = [0, 0, 1, 2, 3, 3, 3, 4, 5];
  var i = table[ecran];
  return (typeof i === 'number') ? i : -1;
}

// Les 4 temps decrits dans le choix de l'assistant, pour l'etape « Collecter les informations » (composant commun htmlChoixAssistantBilanCorps).
var COMPARER_ETAPES_CHOIX_IA = [
  { titre: 'Copie', detail: 'Le texte préparé est copié automatiquement, rien à écrire ni à coller vous-même.' },
  { titre: 'Recherche', detail: 'L’assistant cherche sur internet les informations officielles sur vos pistes (formation, coûts, aides, recrutement).' },
  { titre: 'Réponse', detail: 'Vous revenez ici et collez sa réponse : le texte reste caché, vous n’avez rien à relire.' },
  { titre: 'Vérification', detail: 'L’application signale une réponse qui n’a pas l’air fiable (sans source, dates douteuses). Rien n’est appliqué sans vous.' }
];
// Les 3 temps pour les etapes qui ne cherchent rien sur internet (l'assistant ne fait que lire ou reorganiser ce qui est deja dans l'application).
var COMPARER_ETAPES_CHOIX_IA_SANS_WEB = [
  { titre: 'Copie', detail: 'Le texte préparé est copié automatiquement, rien à écrire ni à coller vous-même.' },
  { titre: 'Réflexion', detail: 'L’assistant lit seulement ce qui est déjà dans l’application : aucune recherche sur internet n’est nécessaire.' },
  { titre: 'Réponse', detail: 'Vous revenez ici et collez sa réponse : le texte reste caché, vous n’avez rien à relire.' }
];

var COMPARER_TITRES_ECRANS = [
  'Ajouter mes pistes',
  'Les pistes que l’assistant a comprises',
  'Collecter les informations',
  'Une fiche par piste',
  'Deux angles pour vos pistes',
  'Superposer : les pistes côte à côte',
  'Dans le temps',
  'Aller plus loin : pistes de réflexion',
  'Ce que vous retenez'
];

// Bloc A : ou en etes-vous. (id -> libelle) -- les id conditionnent plus
// tard le routage des questions du bloc B (ecran 0 bis).
var COMPARER_SITUATIONS = [
  { id: 'emploi', libelle: 'En emploi (CDI, CDD, intérim)' },
  { id: 'sans-emploi', libelle: 'Sans emploi' },
  { id: 'formation', libelle: 'En formation ou études' },
  { id: 'foyer', libelle: 'Au foyer, aidant(e)' },
  { id: 'arret-sante', libelle: 'En arrêt ou souci de santé' },
  { id: 'independant', libelle: 'J’ai, ou je crée, une activité indépendante' }
];
var COMPARER_TRANCHES_AGE = [
  { id: '-26', libelle: 'Moins de 26 ans' },
  { id: '26-45', libelle: '26 à 45 ans' },
  { id: '45+', libelle: '45 ans et plus' }
];

// _comparerRenduEcran : la fonction afficherEcran de la session en cours,
// ou null si aucune session. _comparerEcranCourant : dernier ecran rendu.
var _comparerRenduEcran = null;
var _comparerEcranCourant = 0;

// ------------------------------------------------------------
// Flèche « Précédent » du navigateur (retour Denis 2026-10-16, brique B.24 de docs/BRIQUES_COMMUNES.md).
// Les écrans du module sont numérotés de 0 à 8 (_comparerEtat.ecran) et tous dessinés par afficherEcran() : chaque dessin appelle
// _comparerSynchroniserHistorique(), chaque changement d'écran devient une entrée de l'historique. Les données saisies restent dans _comparerEtat (elles ne
// reculent jamais) ; seul le numéro d'écran est remis. Les étapes d'un envoi à l'assistant (choix, puis collage avec son décompte) restent DANS un écran.
// ------------------------------------------------------------
// Numéro de la comparaison en cours : il change quand la comparaison est effacée (« Recommencer ») ou remplacée (restauration de la disquette).
var _comparerSessionHistorique = 1;

function _comparerSynchroniserHistorique() {
  if (typeof historiqueInterneSynchroniser !== 'function' || !_comparerEtat) { return; }
  historiqueInterneSynchroniser('comparer-pistes', { cle: _comparerSessionHistorique + ':' + _comparerEtat.ecran, ecran: _comparerEtat.ecran, session: _comparerSessionHistorique });
}

function _comparerRestaurerHistorique(instantane) {
  // La comparaison a été effacée ou remplacée depuis : ces écrans n'ont plus de sens, « Précédent » les dépasse.
  if (!_comparerEtat || instantane.session !== _comparerSessionHistorique) { return 'sauter'; }
  _comparerEtat.ecran = instantane.ecran;
}

// js/app.js est chargé APRÈS ce fichier : le module s'inscrit au premier dessin de la page, pas au chargement.
function _comparerInscrireHistorique() {
  if (typeof historiqueInterneBrancher === 'function') { historiqueInterneBrancher('comparer-pistes', _comparerRestaurerHistorique); }
}

// Cible de la route 'comparer-pistes' (js/app.js). Le sac persiste, donc
// on rouvre des qu'il existe une comparaison (meme sans rendu en cours,
// par ex. apres une restauration disquette).
function pageComparerPistes() {
  if (_comparerEtat || typeof _comparerRenduEcran === 'function') {
    ouvrirComparerPistes();
    return;
  }
  if (typeof naviguerVers === 'function') { naviguerVers('aide-decision-intro'); }
}

// TACHE (chantier "bouton presentation", 2026-09-01, alignement sur
// Coherence) : _comparerDetourPresentation = detour de CONSULTATION
// ("Revoir la presentation" depuis un ecran de travail, pas de bloc de reprise).
// Reprise (consigne 258, 12/11/2026) : revenir dans le module avec une comparaison en cours affiche la PRESENTATION avec le bloc « Reprendre / Recommencer », comme « Reprendre mon CV ».
var _comparerDetourPresentation = false;
var _dernierEcranComparerRendu = null;   // pour ouvrir un nouvel ecran en haut (D41)

// TACHE (correctif boucle Retour, 2026-09-09 -- LECONS section 2,
// "Variante boucle infinie"). "Retour" de la barre du bas (et du bouton
// "Retour" en tete depuis le tout premier ecran) : ouvre la presentation
// en mode NORMAL (jamais detour), dont le propre "Retour" enchaine vers
// l'accueil de la carte (retourVersCarteAccueil, voir pageIntroAideDecision).
// AVANT : "Retour" appelait comparerRetourVersPresentation() (detour) dont
// le "Retour" revenait a l'ecran de travail -> les deux se pointaient l'un
// l'autre, plus aucun moyen de reculer jusqu'a l'accueil.
// Actions de la barre du bas commune, posees a chaque rendu d'ecran par ouvrirComparerPistes() (elles connaissent l'etat de la session).
var _comparerActionsBarre = { retour: null, continuer: null, etape: null };
// Clic sur une étape de la barre du haut (consigne 725).
function comparerAllerEtape(i) {
  if (typeof _comparerActionsBarre.etape === 'function') { _comparerActionsBarre.etape(i); }
}
function comparerBarreRetour() {
  if (typeof _comparerActionsBarre.retour === 'function') { _comparerActionsBarre.retour(); } else { comparerRetour(); }
}
function comparerBarreContinuer() {
  if (typeof _comparerActionsBarre.continuer === 'function') { _comparerActionsBarre.continuer(); }
}

function comparerRetour() {
  _comparerDetourPresentation = false;
  // Decision de Denis, 12/11/2026 : comme tous les autres modules, « Retour » depuis le premier ecran revient a la presentation du module (le pas d'avant), jamais directement a l'accueil.
  // (Il avait demande l'inverse le 30/09/2026, C17 ; il est revenu dessus pour que tous les modules se comportent pareil.)
  if (typeof naviguerVers === 'function') { naviguerVers('aide-decision-intro'); }
}

// "Revoir la presentation" (bouton contextuel en tete d'ecran) -> page de
// presentation en mode DETOUR de consultation, jamais l'accueil (bouton
// "Accueil" pour ca). Non destructif : l'etat de la session reste dans la
// closure. Reserve a ce seul bouton (voir correctif boucle ci-dessus).
function comparerRetourVersPresentation() {
  _comparerDetourPresentation = true;
  if (typeof naviguerVers === 'function') { naviguerVers('aide-decision-intro'); }
}

// "Revenir au module" depuis la presentation en detour -> retour exact a
// l'ecran de travail quitte.
function comparerRevenirDeLaPresentation() {
  _comparerDetourPresentation = false;
  if (typeof naviguerVers === 'function') { naviguerVers('comparer-pistes'); }
}

// "Reprendre" (bloc de la presentation) -> retour au dernier ecran de travail, tout l'etat est garde.
function comparerRepriseContinuer() {
  if (typeof naviguerVers === 'function') { naviguerVers('comparer-pistes'); }
}
// Une comparaison est-elle commencee ? Oui si le module a deja ete dessine avec des pistes, un recit ou des documents, ou si la personne a depasse le premier ecran. Un simple panier de pistes mises de cote depuis une fiche metier n'en est pas une : la presentation propose alors « Comparer mes pistes ».
function comparerTravailEnCours() {
  var e = _comparerEtat;
  if (!e) { return false; }
  if (e.ecran > 0 || (e.recit || '').trim() || (e.documentsTexte || '').trim()) { return true; }
  if ((e.pistesNommees || []).some(function (p) { return (p.nom || '').trim() || (p.attrait || '').trim(); })) { return true; }
  return typeof _comparerRenduEcran === 'function' && !!comparerPistesExporterEtatPourSauvegarde();
}
// "Recommencer" depuis la presentation : confirmation, puis la comparaison est effacee et la presentation repart a froid.
function comparerConfirmerRecommencer() {
  var faire = function () { comparerReinitialiser(); if (typeof naviguerVers === 'function') { naviguerVers('aide-decision-intro'); } };
  if (typeof confirmerAction === 'function') {
    confirmerAction(
      'Recommencer « Comparer mes pistes » ?',
      'Vos pistes et la comparaison en cours seront effacées. Le reste de votre travail, Mes Repères et Mon Carnet ne sont pas touchés.',
      'Recommencer cette partie', 'btn-danger', faire
    );
  } else { faire(); }
}

// Detruit la comparaison (appele par "Recommencer" et "Tout effacer").
// C'est le SEUL endroit qui remet _comparerEtat a null.
function comparerReinitialiser() {
  _comparerSessionHistorique++;
  _comparerEtat = null;
  _comparerRenduEcran = null;
  _comparerEcranCourant = 0;
  _comparerDetourPresentation = false;
}

// ---- Pont disquette (LECONS 7ter) : ce module garde son etat hors de
// `dossier`. _comparerEtat EST l'etat a sauvegarder -- un objet de
// donnees pures, serialisable tel quel. Branche dans js/app.js
// (collecterEtatsModulesPourSauvegarde / restaurerEtatsModules).
function comparerPistesExporterEtatPourSauvegarde() {
  if (!_comparerEtat) { return null; }
  var e = _comparerEtat;
  var vide = !((e.pistes && e.pistes.length) || (e.pistesReserve && e.pistesReserve.length) ||
    (e.recit || '').trim() || (e.documentsTexte || '').trim());
  if (vide) { return null; }
  try { return JSON.parse(JSON.stringify(e)); } catch (err) { return null; }
}
function comparerPistesRestaurerEtatDepuisSauvegarde(snap) {
  if (snap && typeof snap === 'object' && (Array.isArray(snap.pistes) || Array.isArray(snap.pistesReserve))) {
    _comparerSessionHistorique++;
    _comparerEtat = snap;
    _comparerEtat.pistes = _comparerEtat.pistes || [];
    _comparerEtat.pistesReserve = _comparerEtat.pistesReserve || [];
    if (_comparerEtat._pistesConstruites && !_comparerEtat.nommeesVues) {
      _comparerEtat.nommeesVues = (_comparerEtat.pistesNommees || []).map(function (n) { return { nom: String(n.nom || '').trim(), attrait: n.attrait || '' }; });
    }
    _comparerRenduEcran = null; // le rendu en cours (s'il existe) est perime
  } else {
    _comparerEtat = null;
    _comparerRenduEcran = null;
  }
  _comparerMettreAJourIconePanier();
}

// ---- Ouverture du module. Le sac (_comparerEtat) persiste entre deux
// entrees : on ne le reconstruit plus ici, on l'ouvre. Les pistes venues
// des fiches metier / de la recherche y sont deja (comparerPanierAjouter).
function ouvrirComparerPistes() {
  _comparerInscrireHistorique();
  var premiereFois = !_comparerEtat;
  if (premiereFois) { _comparerTrack('comparer_session_demarree'); }
  var etat = _comparerEtat || (_comparerEtat = comparerEtatNeuf());

  var app = document.getElementById('app');

  // ------------------------------------------------------------------
  // ECRAN 0 -- Ajouter mes pistes
  // ------------------------------------------------------------------
  function ecran0AuMoinsUneFacon() {
    if ((etat.recit || '').trim()) { return true; }
    if ((etat.documentsTexte || '').trim()) { return true; }
    if (etat.pistes.some(function (p) { return (p.nom || '').trim(); })) { return true; } // pistes du panier
    if ((etat.pistesReserve || []).some(function (p) { return (p.nom || '').trim(); })) { return true; }
    return etat.pistesNommees.some(function (p) { return (p.nom || '').trim(); });
  }
  function ecran0NbActivesNommees() {
    return (etat.pistes || []).filter(function (p) { return (p.nom || '').trim(); }).length;
  }
  function ecran0PeutContinuer() {
    if (!ecran0AuMoinsUneFacon() || !etat.situation) { return false; }
    if ((etat.pistesReserve || []).length && ecran0NbActivesNommees() < 2) { return false; }
    return true;
  }
  function ecran0RaisonBlocage() {
    if (!ecran0AuMoinsUneFacon()) {
      return 'Commencez par nous parler de vos pistes : racontez, nommez-les, ou collez un texte.';
    }
    if (!etat.situation) { return 'Indiquez où vous en êtes en ce moment.'; }
    if ((etat.pistesReserve || []).length && ecran0NbActivesNommees() < 2) {
      return 'Cochez au moins 2 pistes à regarder ensemble.';
    }
    return '';
  }

  function ecran0PiluleFacons() {
    return ecran0AuMoinsUneFacon()
      ? '<span class="pilule-etat pe-ok">Vos pistes sont là</span>'
      : '<span class="pilule-etat pe-attente">À remplir</span>';
  }
  function ecran0PiluleSituation() {
    if (!etat.situation) { return '<span class="pilule-etat pe-attente">À remplir</span>'; }
    var s = COMPARER_SITUATIONS.filter(function (o) { return o.id === etat.situation; })[0];
    return '<span class="pilule-etat pe-ok">' + echapperAttribut(s ? s.libelle : '') + '</span>';
  }
  function ecran0PiluleTerritoire() {
    var lbl = _comparerTerritoireLibelle(etat.territoire);
    return lbl
      ? '<span class="pilule-etat pe-ok">' + echapperAttribut(lbl) + '</span>'
      : '<span class="pilule-etat pe-info">National par défaut</span>';
  }
  function ecran0PiluleHandicap() {
    if (etat.handicap === 'rqth') { return '<span class="pilule-etat pe-info">RQTH indiquée</span>'; }
    if (etat.handicap === 'besoin') { return '<span class="pilule-etat pe-info">Besoin possible</span>'; }
    if (etat.handicap === 'non') { return '<span class="pilule-etat pe-info">Non concerné(e)</span>'; }
    return '';
  }

  function ecran0HTML() {
    var pistesNommeesHTML = '';
    for (var i = 0; i < 3; i++) {
      if (i === 2 && !etat.piste3Visible) { continue; }
      var p = etat.pistesNommees[i];
      pistesNommeesHTML +=
        '<p style="font-size:.9rem;margin:.5rem 0 .2rem;"><strong>Piste ' + (i + 1) + '</strong></p>' +
        '<input type="text" class="form-control form-control-sm" data-cp-piste-nom="' + i + '" ' +
        'placeholder="Nom de la piste (ex. CAP vendeur)" value="' + echapperAttribut(p.nom || '') + '">' +
        '<textarea class="form-control form-control-sm mt-1" rows="2" data-cp-piste-attrait="' + i + '" ' +
        'placeholder="Ce qui m’attire dans cette piste, pourquoi je voudrais la faire...">' +
        echapperTexte(p.attrait || '') + '</textarea>';
    }
    if (!etat.piste3Visible) {
      pistesNommeesHTML +=
        '<button type="button" class="btn btn-outline-secondary btn-sm mt-2" data-cp-ajouter-piste3>+ Ajouter une 3e piste</button>';
    }

    var territoireLbl = _comparerTerritoireLibelle(etat.territoire);

    // Pistes deja presentes (arrivee depuis une fiche metier / la recherche,
    // ou reprise d'une session) : on les MONTRE des l'ecran 0, sinon la
    // personne croit que sa selection a ete perdue. Retrait possible ici ;
    // renommage / couleur / etiquette a l'ecran suivant (0 bis).
    // Si des pistes ont ete mises de cote (plus de 3 ajoutees), l'ecran 0
    // devient un choix : cocher les 2 ou 3 a regarder ensemble.
    var recapActives = (etat.pistes || []).filter(function (p) { return (p.nom || '').trim(); });
    var recapReserve = (etat.pistesReserve || []).filter(function (p) { return (p.nom || '').trim(); });
    var recapChoix = recapReserve.length > 0;
    var recapHTML = '';
    if (recapActives.length || recapReserve.length) {
      var ligneRecap = function (p, active) {
        var styleP = active
          ? 'background:' + echapperAttribut(p.couleur || '#2563eb') + ';'
          : 'background:var(--text-muted);opacity:.5;';
        var caseHTML = recapChoix
          ? '<input type="checkbox" class="cp-pistes-recap-case" data-cp-retenue-ref="' + echapperAttribut(p.nom) + '"' +
            (active ? ' checked' : '') +
            (!active && recapActives.length >= _COMPARER_ANALYSE_MAX ? ' disabled' : '') + '> '
          : '';
        return '<li>' + caseHTML +
          '<span class="cp-pastille" style="' + styleP + '"></span>' +
          '<span class="cp-pistes-recap-nom' + (recapChoix && !active ? ' cp-pistes-recap-parked' : '') + '">' +
          echapperTexte(p.nom) + '</span>' +
          (p.etudieLe ? '<span class="cp-badge-etudie">déjà étudié le ' + comparerDateCourte(p.etudieLe) + '</span>' : '') +
          '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-recap-retirer-ref="' + echapperAttribut(p.nom) + '" title="Retirer cette piste">&#10005;</button></li>';
      };
      var recapEtudiees = recapActives.filter(function (p) { return p.etudieLe; });
      var rappelEtudieHTML = '';
      if (recapEtudiees.length === 1) {
        rappelEtudieHTML = '<p class="cp-rappel-etudie">&#8505;&#65039; Vous avez déjà étudié <strong>' +
          echapperTexte(recapEtudiees[0].nom) + '</strong> le ' + comparerDateCourte(recapEtudiees[0].etudieLe) +
          '. Vous pouvez la comparer à nouveau, ici avec d’autres pistes ; elle ne sera pas effacée, et son étude précédente reste disponible.</p>';
      } else if (recapEtudiees.length > 1) {
        rappelEtudieHTML = '<p class="cp-rappel-etudie">&#8505;&#65039; ' + recapEtudiees.length +
          ' de ces pistes ont déjà été étudiées. Vous pouvez les comparer à nouveau dans une autre combinaison ; rien n’est effacé.</p>';
      }
      recapHTML = '<div class="carte-preparer-ok">' +
        '<strong>&#128204; Pistes ' + (recapChoix ? 'à comparer' : 'déjà ajoutées') + '</strong>' +
        (recapChoix
          ? '<p class="preparer-detail" style="margin:.3rem 0 .1rem;">Cochez les 2 ou 3 pistes à regarder ensemble. 2, c’est l’idéal ; 3 au maximum. Les autres restent ici : vous pourrez recommencer avec elles, l’application n’en élimine aucune.</p>'
          : '') +
        '<ul class="cp-pistes-recap">' +
        recapActives.map(function (p) { return ligneRecap(p, true); }).join('') +
        recapReserve.map(function (p) { return ligneRecap(p, false); }).join('') +
        '</ul>' +
        rappelEtudieHTML +
        '<p class="preparer-detail" style="margin:.4rem 0 0;">Vous pourrez les renommer, changer leur couleur, préciser de quel type de piste il s’agit, ou en retirer à l’étape suivante.</p>' +
        '<div class="cp-sac-pied"><button type="button" class="btn btn-sm cp-tout-effacer" data-cp-tout-effacer>Tout effacer</button></div>' +
        '</div>';
    }

    return '<div class="bilan-preparer">' +
      '<p class="text-muted small" style="margin-bottom:.3rem;">Comparez 2 ou 3 pistes.</p>' +
      htmlExplicationRepliee('Comment les décrire ?', '<p>Choisissez la façon qui vous convient. Vous pouvez même en mélanger plusieurs (raconter pour une piste, coller un texte pour une autre).</p>') +
      recapHTML +

      // --- Bloc 1 : comment nous en parler (obligatoire) ---
      '<details class="bloc-depli' + (ecran0AuMoinsUneFacon() ? ' bd-ok' : '') + '" id="cpBlocFacons" open>' +
      '<summary><span class="preparer-num">1</span><span class="preparer-titre">Comment voulez-vous nous en parler ?</span>' +
      '<span class="preparer-oblig">obligatoire</span>' + ecran0PiluleFacons() + '</summary>' +
      '<div class="bloc-depli-corps">' +
      // Retour Denis 2026-09-30 (C18-a) : consigne du premier point beaucoup plus grande.
      '<p class="cp-consigne-facons">Au moins une façon. Cliquez sur une ligne pour l’ouvrir.</p>' +

      '<details class="bloc-depli"><summary><span class="preparer-titre">&#127897;&#65039; Je raconte</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail" style="margin-top:0;">À l’écrit ou à la voix. Ce qui vous tracasse, entre quoi vous hésitez. ' +
      'On en tire des pistes que vous validez ensuite.</p>' +
      htmlAstuceDictee('ligne', 'Pour parler plutôt que taper :') +
      '<textarea class="form-control form-control-sm" rows="4" data-cp-recit ' +
      'placeholder="Dites ou écrivez ce qui vous fait hésiter...">' + echapperTexte(etat.recit || '') + '</textarea>' +
      '</div></details>' +

      '<details class="bloc-depli"><summary><span class="preparer-titre">&#9999;&#65039; Je nomme mes pistes</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail" style="margin-top:0;">Le nom de chaque piste, plus quelques lignes sur ce qui vous attire.</p>' +
      pistesNommeesHTML +
      '</div></details>' +

      '<details class="bloc-depli"><summary><span class="preparer-titre">&#128221; J’ajoute un texte</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail" style="margin-top:0;">Collez le texte d’une fiche, d’une offre, d’un programme.</p>' +
      '<textarea class="form-control form-control-sm" rows="3" data-cp-documents ' +
      'placeholder="Collez ici un texte utile à propos d’une de vos pistes..."></textarea>' +
      '<p class="preparer-detail">L’application ne lit pas les fichiers. Vous pourrez joindre des photos directement sur le site de l’assistant en ligne, à l’étape « Collecter ».</p>' +
      '<p class="preparer-detail">Ces photos concernent vos pistes (une offre, un programme, une fiche), pas vous. Si l’une d’elles montre malgré tout votre nom, votre adresse ou votre téléphone, masquez-les d’abord : un rectangle plein par-dessus, avec Paint ou l’application Photos.</p>' +
      '</div></details>' +

      '</div></details>' +
      (typeof htmlLiaisonBlocs === 'function' ? htmlLiaisonBlocs('où vous en êtes.', 'Ensuite :') : '') +

      // --- Bloc 2 : ou en etes-vous (obligatoire) ---
      // TACHE (Paquet B, decision de Denis 2026-09-26) : "open" ne se
      // recalcule plus depuis etat.situation a chaque rendu (fermeture
      // automatique bannie) -- voir ouvertBlocDepliManuel() (data/metiers.js).
      '<details class="bloc-depli' + (etat.situation ? ' bd-ok' : '') + '" id="cpBlocSituation"' + (ouvertBlocDepliManuel(etat, 'blocSituation', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">2</span><span class="preparer-titre">Où en êtes-vous en ce moment ?</span>' +
      '<span class="preparer-oblig">obligatoire</span>' + ecran0PiluleSituation() + '</summary>' +
      '<div class="bloc-depli-corps">' +
      htmlExplicationRepliee('Pourquoi cette question ?', '<p>Sert à choisir les questions et les dispositifs qui vous concernent (par ex. ARE ou RSA, Mission Locale ou France Travail). Ne sert jamais à noter ni à classer.</p>') +
      '<div class="preparer-jetons">' +
      COMPARER_SITUATIONS.map(function (o) {
        return '<button type="button" class="preparer-jeton' + (etat.situation === o.id ? ' preparer-jeton-actif' : '') +
          '" data-cp-situation="' + o.id + '">' + o.libelle + '</button>';
      }).join('') +
      '</div>' +
      '<p style="font-size:.87rem;margin:.7rem 0 .2rem;">Votre tranche d’âge</p>' +
      '<div class="preparer-jetons">' +
      COMPARER_TRANCHES_AGE.map(function (o) {
        return '<button type="button" class="preparer-jeton' + (etat.trancheAge === o.id ? ' preparer-jeton-actif' : '') +
          '" data-cp-age="' + o.id + '">' + o.libelle + '</button>';
      }).join('') +
      '</div>' +
      '</div></details>' +
      (typeof htmlLiaisonBlocs === 'function' ? htmlLiaisonBlocs('à compléter, si vous le souhaitez.', 'Ensuite :') : '') +

      // --- Bloc 3 : ou etes-vous (facultatif) ---
      '<details class="bloc-depli' + (etat.territoire ? ' bd-ok' : '') + '" id="cpBlocTerritoire" open>' +
      '<summary><span class="preparer-num">3</span><span class="preparer-titre">Où êtes-vous ?</span>' +
      '<span class="preparer-oblig">à compléter</span>' + ecran0PiluleTerritoire() + '</summary>' +
      '<div class="bloc-depli-corps">' +
      htmlExplicationRepliee('Pourquoi cette question ?', '<p>Précise les informations locales (formations près de chez vous, acteurs du département). Sans réponse, la recherche reste nationale.</p>') +
      (territoireLbl
        ? '<div class="carte-preparer-ok"><strong>&#128205; ' + echapperAttribut(territoireLbl) + '</strong>' +
          '<button type="button" class="btn btn-outline-secondary btn-sm ms-2" data-cp-changer-territoire>Changer</button></div>'
        : '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-indiquer-territoire>Indiquer mon département</button>') +
      '</div></details>' +
      (typeof htmlLiaisonBlocs === 'function' ? htmlLiaisonBlocs('un dernier point, si vous êtes concerné(e).', 'Ensuite :') : '') +

      // --- Bloc 4 : handicap (facultatif) ---
      '<details class="bloc-depli' + (etat.handicap ? ' bd-ok' : '') + '" id="cpBlocHandicap" open>' +
      '<summary><span class="preparer-num">4</span><span class="preparer-titre">Une situation de handicap, une RQTH, un besoin d’aménagement ?</span>' +
      '<span class="preparer-oblig">à compléter</span>' + ecran0PiluleHandicap() + '</summary>' +
      '<div class="bloc-depli-corps">' +
      htmlExplicationRepliee('Pourquoi cette question ?', '<p>Si vous l’indiquez, les informations et les acteurs cités seront adaptés (aménagements possibles, formations accessibles, Cap emploi, MDPH, AGEFIPH). Ce que vous cochez ici reste dans l’application : le texte préparé pour l’assistant ne dira que « la personne a, ou demande, une RQTH ».</p>', '<span aria-hidden="true">&#128274;</span> Ce que vous cochez reste dans l’application.') +
      '<div class="preparer-jetons">' +
      '<button type="button" class="preparer-jeton' + (etat.handicap === 'rqth' ? ' preparer-jeton-actif' : '') + '" data-cp-handicap="rqth">J’ai une RQTH ou une demande en cours</button>' +
      '<button type="button" class="preparer-jeton' + (etat.handicap === 'besoin' ? ' preparer-jeton-actif' : '') + '" data-cp-handicap="besoin">Je pense en avoir besoin</button>' +
      '<button type="button" class="preparer-jeton' + (etat.handicap === 'non' ? ' preparer-jeton-actif' : '') + '" data-cp-handicap="non">Pas concerné(e)</button>' +
      '</div>' +
      '<textarea class="form-control form-control-sm mt-2" rows="2" data-cp-handicap-note ' +
      'placeholder="Un besoin d’aménagement à ne pas oublier ? (à compléter)">' + echapperTexte(etat.handicapNote || '') + '</textarea>' +
      '</div></details>' +

      '</div>';
  }

  function ecran0Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }

    // TACHE (Paquet B) : memorise tout clic manuel sur "Ou en etes-vous ?".
    cablerBlocDepliManuel(etat, 'blocSituation', 'cpBlocSituation');

    // Champs libres -> etat (input).
    var champRecit = racine.querySelector('[data-cp-recit]');
    if (champRecit) { champRecit.addEventListener('input', function () { etat.recit = this.value; rafraichirEcran0Etats(); }); }
    var champDocs = racine.querySelector('[data-cp-documents]');
    if (champDocs) {
      champDocs.value = etat.documentsTexte || '';
      champDocs.addEventListener('input', function () { etat.documentsTexte = this.value; rafraichirEcran0Etats(); });
    }
    racine.querySelectorAll('[data-cp-piste-nom]').forEach(function (el) {
      el.addEventListener('input', function () {
        etat.pistesNommees[parseInt(this.dataset.cpPisteNom, 10)].nom = this.value;
        rafraichirEcran0Etats();
      });
    });
    racine.querySelectorAll('[data-cp-piste-attrait]').forEach(function (el) {
      el.addEventListener('input', function () {
        etat.pistesNommees[parseInt(this.dataset.cpPisteAttrait, 10)].attrait = this.value;
      });
    });
    var champHandiNote = racine.querySelector('[data-cp-handicap-note]');
    if (champHandiNote) { champHandiNote.addEventListener('input', function () { etat.handicapNote = this.value; }); }

    // Ajouter la 3e piste.
    var btnP3 = racine.querySelector('[data-cp-ajouter-piste3]');
    if (btnP3) { btnP3.addEventListener('click', function () { etat.piste3Visible = true; afficherEcran(0); }); }

    // Recap en tete d'ecran : retirer une piste (active ou en reserve),
    // ou cocher/decocher celles a regarder ensemble.
    var _cpRetirerParNom = function (nom) {
      var n = _comparerNormNom(nom);
      etat.pistes = etat.pistes.filter(function (p) { return _comparerNormNom(p.nom) !== n; });
      etat.pistesReserve = (etat.pistesReserve || []).filter(function (p) { return _comparerNormNom(p.nom) !== n; });
      comparerRecolorer(etat.pistes);
      afficherEcran(0);
    };
    racine.querySelectorAll('[data-cp-recap-retirer-ref]').forEach(function (el) {
      el.addEventListener('click', function () { _cpRetirerParNom(this.dataset.cpRecapRetirerRef); });
    });
    var btnToutEffacer = racine.querySelector('[data-cp-tout-effacer]');
    if (btnToutEffacer) { btnToutEffacer.addEventListener('click', comparerToutEffacer); }
    racine.querySelectorAll('[data-cp-retenue-ref]').forEach(function (el) {
      el.addEventListener('change', function () {
        var n = _comparerNormNom(this.dataset.cpRetenueRef);
        var reserve = etat.pistesReserve || [];
        if (this.checked) {
          if (etat.pistes.length >= _COMPARER_ANALYSE_MAX) { this.checked = false; return; }
          var pris = reserve.filter(function (p) { return _comparerNormNom(p.nom) === n; })[0];
          if (pris) {
            etat.pistesReserve = reserve.filter(function (p) { return p !== pris; });
            etat.pistes.push(pris);
          }
        } else {
          var sorti = etat.pistes.filter(function (p) { return _comparerNormNom(p.nom) === n; })[0];
          if (sorti) {
            etat.pistes = etat.pistes.filter(function (p) { return p !== sorti; });
            reserve.unshift(sorti);
            etat.pistesReserve = reserve;
          }
        }
        comparerRecolorer(etat.pistes);
        afficherEcran(0);
      });
    });

    // Jetons : situation / age / handicap.
    racine.querySelectorAll('[data-cp-situation]').forEach(function (el) {
      el.addEventListener('click', function () {
        etat.situation = (etat.situation === this.dataset.cpSituation) ? null : this.dataset.cpSituation;
        afficherEcran(0);
      });
    });
    racine.querySelectorAll('[data-cp-age]').forEach(function (el) {
      el.addEventListener('click', function () {
        etat.trancheAge = (etat.trancheAge === this.dataset.cpAge) ? null : this.dataset.cpAge;
        afficherEcran(0);
      });
    });
    racine.querySelectorAll('[data-cp-handicap]').forEach(function (el) {
      el.addEventListener('click', function () {
        etat.handicap = (etat.handicap === this.dataset.cpHandicap) ? null : this.dataset.cpHandicap;
        afficherEcran(0);
      });
    });

    // Territoire : reutilise demanderDepartementSiInconnu / le stockage
    // partage CLE_DEPARTEMENT_RESSOURCES (choix revocable, LECONS 9.27).
    var btnIndiquer = racine.querySelector('[data-cp-indiquer-territoire]');
    if (btnIndiquer && typeof demanderDepartementSiInconnu === 'function') {
      btnIndiquer.addEventListener('click', function () {
        demanderDepartementSiInconnu(function (dep) { etat.territoire = dep; afficherEcran(0); });
      });
    }
    var btnChanger = racine.querySelector('[data-cp-changer-territoire]');
    if (btnChanger && typeof demanderDepartementSiInconnu === 'function') {
      btnChanger.addEventListener('click', function () {
        if (typeof oublierDepartementRessources === 'function') { oublierDepartementRessources(); }
        demanderDepartementSiInconnu(function (dep) { etat.territoire = dep; afficherEcran(0); });
      });
    }
  }

  // Met a jour les pilules + le bouton Continuer sans re-rendre tout
  // l'ecran (evite de perdre le focus pendant la frappe).
  function rafraichirEcran0Etats() {
    var blocF = document.getElementById('cpBlocFacons');
    if (blocF) {
      blocF.classList.toggle('bd-ok', ecran0AuMoinsUneFacon());
      var pilF = blocF.querySelector('summary .pilule-etat');
      if (pilF) { pilF.outerHTML = ecran0PiluleFacons(); }
    }
    _majBoutonContinuer();
  }

  // ------------------------------------------------------------------
  // ECRAN 0 bis -- Les pistes qu'on a comprises
  // ------------------------------------------------------------------

  // La personne a-t-elle un recit / des documents qui demandent une
  // detection (prompt 0) pas encore faite ?
  function ecran0bisBesoinDetection() {
    var aRacontE = (etat.recit || '').trim() || (etat.documentsTexte || '').trim();
    return !!aRacontE && !etat.detectionFaite;
  }

  // Assemble etat.pistes a partir de "Je nomme" + de la detection. Fait
  // UNE fois (etat._pistesConstruites) ; ensuite la personne edite
  // directement etat.pistes (renomme, re-etiquette, ajoute, retire), on ne
  // reconstruit plus. Passer force=true apres une nouvelle detection.
  // Consigne 728 : les pistes deja la (panier, corrections de la personne) restent ; seules les pistes manquantes s'ajoutent.
  function ecran0bisConstruirePistes(force) {
    if (etat._pistesConstruites && !force) { return; }
    etat._pistesConstruites = true;
    var norm = (typeof normaliserTexte === 'function')
      ? normaliserTexte
      : function (s) { return String(s).toLowerCase().trim(); };
    var sortie = etat.pistes.filter(function (p) { return (p.nom || '').trim(); });
    var vus = {};
    sortie.forEach(function (p) { vus[norm(p.nom)] = p; });
    (etat.pistesReserve || []).forEach(function (p) { vus[norm(p.nom)] = p; });
    function ajouter(nom, source, etiquette, extrait) {
      nom = String(nom || '').trim();
      if (!nom) { return; }
      var cle = norm(nom);
      var presente = vus[cle];
      if (presente) {
        if (!presente.etiquette && etiquette) { presente.etiquette = etiquette; }
        if (!presente.extrait && extrait) { presente.extrait = extrait; presente.source = source; }
        return;
      }
      var piste = comparerFabriquerPiste(nom, { source: source, etiquette: etiquette, extrait: extrait, couleur: COMPARER_PALETTE[sortie.length % COMPARER_PALETTE.length] });
      vus[cle] = piste;
      sortie.push(piste);
    }

    etat.pistesNommees.forEach(function (p) {
      if ((p.nom || '').trim()) { ajouter(p.nom, 'nommee', null, p.attrait || ''); }
    });
    if (etat.detectionFaite && etat._detectionPistes) {
      etat._detectionPistes.forEach(function (p) { ajouter(p.nom, 'recit', p.etiquette, p.extrait); });
    }
    // Une condition (« pas de travail de nuit ») n'est pas une piste : elle passe après les vraies, pour ne pas leur prendre une des trois places (24/12/2026).
    etat.pistes = sortie.filter(function (p) { return p.etiquette !== 'frein_ou_etape'; })
      .concat(sortie.filter(function (p) { return p.etiquette === 'frein_ou_etape'; }));
    ecran0RangerEnTrop();
    ecran0NoterNommees();
  }

  // Trois pistes regardées ensemble : les autres restent « de côté », à cocher au premier écran (jamais effacées, jamais cachées).
  function ecran0RangerEnTrop() {
    if (etat.pistes.length <= _COMPARER_ANALYSE_MAX) { return; }
    etat.pistesReserve = etat.pistes.slice(_COMPARER_ANALYSE_MAX).concat(etat.pistesReserve || []);
    etat.pistes = etat.pistes.slice(0, _COMPARER_ANALYSE_MAX);
  }

  function ecran0NoterNommees() {
    etat.nommeesVues = etat.pistesNommees.map(function (n) { return { nom: String(n.nom || '').trim(), attrait: n.attrait || '' }; });
  }

  // La personne est revenue sur « Je nomme mes pistes » : ce qu'elle a ajouté, renommé ou effacé est reporté sur les pistes.
  function ecran0ReporterNommees() {
    if (!etat._pistesConstruites) { return; }
    var vues = etat.nommeesVues || [];
    etat.pistesNommees.forEach(function (n, i) {
      var avant = vues[i] || { nom: '', attrait: '' };
      var nom = String(n.nom || '').trim();
      var cible = avant.nom ? etat.pistes.filter(function (p) { return _comparerNormNom(p.nom) === _comparerNormNom(avant.nom); })[0] : null;
      if (nom !== avant.nom) {
        if (cible && (!nom || (comparerPanierContient(nom) && _comparerNormNom(nom) !== _comparerNormNom(avant.nom)))) {
          etat.pistes = etat.pistes.filter(function (p) { return p !== cible; });
        } else if (cible) {
          cible.nom = nom;
          cible.extrait = n.attrait || cible.extrait;
        } else if (nom && !comparerPanierContient(nom)) {
          etat.pistes.push(comparerFabriquerPiste(nom, { source: 'nommee', extrait: n.attrait || '', couleur: COMPARER_PALETTE[etat.pistes.length % COMPARER_PALETTE.length] }));
        }
      } else if (cible && (n.attrait || '') !== avant.attrait) {
        cible.extrait = n.attrait || '';
        cible.source = 'nommee';
      }
    });
    ecran0RangerEnTrop();
    ecran0NoterNommees();
  }

  function ecran0bisPistesAffichees() {
    return etat.pistes.slice(0, 3);
  }

  // Toutes les conditions signalées, y compris celles restées de côté : la demande de comparaison et le récapitulatif les gardent.
  function ecran0bisFreins() {
    return etat.pistes.concat(etat.pistesReserve || []).filter(function (p) { return p.etiquette === 'frein_ou_etape' && (p.nom || '').trim(); });
  }

  function ecran0bisFormeCourante() {
    return comparerRouterForme(ecran0bisPistesAffichees(), etat.correctionAngle);
  }

  function ecran0bisPeutContinuer() {
    var forme = ecran0bisFormeCourante();
    if (forme === 'orientation-first') { return false; }
    // Chaque piste "reelle" affichee doit porter une etiquette.
    return ecran0bisPistesAffichees().every(function (p) { return !!p.etiquette; });
  }
  function ecran0bisRaisonBlocage() {
    if (ecran0bisBesoinDetection() && !etat.detectionFaite) {
      return 'Collez d’abord la réponse de l’assistant, ou nommez vos pistes vous-même.';
    }
    if (ecran0bisPistesAffichees().some(function (p) { return !p.etiquette; })) {
      return 'Donnez une étiquette à chaque piste (métier, formation, situation...).';
    }
    if (ecran0bisFormeCourante() === 'orientation-first') {
      return 'Il faut au moins deux pistes concrètes (métier, formation ou situation) pour comparer.';
    }
    return '';
  }

  // --- Texte du prompt de detection (prompt 0), place-holders resolus.
  function ecran0bisTextePromptDetection() {
    var brut = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges)
      ? promptsExternesCharges['comparer-detection'] : null;
    if (!brut) { return null; }
    var valeurs = {
      RECIT: (etat.recit || '').trim() || '(rien saisi)',
      DOCUMENTS: (etat.documentsTexte || '').trim() || '(aucun)'
    };
    if (typeof bilanResoudrePlaceholders === 'function') {
      return bilanResoudrePlaceholders(brut, valeurs).texte;
    }
    return brut.replace(/\{RECIT\}/g, valeurs.RECIT).replace(/\{DOCUMENTS\}/g, valeurs.DOCUMENTS);
  }

  // --- Bloc "Voici comment on va regarder vos pistes" (court, adresse a
  // la personne).
  function ecran0bisBoiteCommentOnRegarde() {
    var pistes = ecran0bisPistesAffichees();
    var forme = ecran0bisFormeCourante();
    function pastille(p) {
      return '<span class="cp-pastille" style="background:' + echapperAttribut(p.couleur) + ';"></span>' + echapperAttribut(p.nom);
    }
    var metierFormation = pistes.filter(function (p) { return p.etiquette === 'metier' || p.etiquette === 'formation'; });
    var situations = pistes.filter(function (p) { return p.etiquette === 'situation'; });
    var puces = '';

    if (forme === 'orientation-first') {
      puces = '<li>Pas encore assez de pistes concrètes pour comparer.</li>';
    } else if (forme === 'superposition') {
      puces = '<li>' + pistes.map(pastille).join(' ') + ' : <strong>côte à côte</strong>.</li>';
    } else if (forme === 'frise') {
      puces = pistes.map(function (p) {
        return '<li>' + pastille(p) + ' : <strong>dans le temps</strong>.</li>';
      }).join('');
    } else if (etat.correctionAngle === 'les-deux') { // les deux angles, l'un apres l'autre
      puces = '<li>' + pistes.map(pastille).join(' ') + ' : <strong>côte à côte</strong>, puis <strong>dans le temps</strong>.</li>';
    } else { // mixte
      puces = '<li>' + metierFormation.map(pastille).join(' ') + ' : <strong>côte à côte</strong>.</li>' +
        situations.map(function (p) {
          return '<li>' + pastille(p) + ' : <strong>dans le temps</strong>.</li>';
        }).join('');
    }

    return '<div class="cp-boite-regard">' +
      '<p class="cp-regard-titre"><strong>&#128260; Voici comment regarder vos pistes :</strong></p>' +
      '<ul class="cp-regard-liste">' + puces + '</ul>' +
      (forme === 'mixte'
        ? '<p class="preparer-detail" style="margin:.3rem 0 0;">On commence par un angle, vous pourrez faire l’autre juste après.</p>'
        : '') +
      '<p class="cp-regard-autre">Vous préférez regarder autrement ?</p>' +
      '<div class="preparer-jetons">' +
      '<button type="button" class="preparer-jeton' + (etat.correctionAngle === 'tout-temps' ? ' preparer-jeton-actif' : '') + '" data-cp-angle="tout-temps">Tout regarder « dans le temps »</button>' +
      '<button type="button" class="preparer-jeton' + (etat.correctionAngle === 'dabord-metiers' ? ' preparer-jeton-actif' : '') + '" data-cp-angle="dabord-metiers">Voir d’abord seulement les métiers</button>' +
      (metierFormation.length >= 2 ? '<button type="button" class="preparer-jeton' + (etat.correctionAngle === 'les-deux' ? ' preparer-jeton-actif' : '') + '" data-cp-angle="les-deux">Les deux angles, l’un après l’autre</button>' : '') +
      (etat.correctionAngle !== 'auto'
        ? '<button type="button" class="preparer-jeton" data-cp-angle="auto">Revenir à la proposition</button>' : '') +
      '</div></div>';
  }

  function ecran0bisHTML() {
    // Etape "detection" : la personne colle le resultat du prompt 0.
    if (ecran0bisBesoinDetection()) {
      // Des pistes peuvent déjà être là (fiche métier, « Je nomme ») : le texte dit alors qu'elles sont gardées (23/12/2026).
      var dejaLa = (etat.pistes || []).concat(etat.pistesNommees || []).some(function (p) { return (p.nom || '').trim(); });
      return '<div class="bilan-preparer">' +
        '<p class="text-muted small" style="margin-bottom:1rem;">' + (dejaLa ? 'Vos pistes déjà ajoutées sont gardées. ' : '') + 'Un assistant en ligne lit ce que vous avez raconté et ' + (dejaLa ? 'y ajoute les autres pistes qu’il trouve' : 'en tire des pistes') + ', que vous validez ensuite.</p>' +
        envoiIAHTML('detection') +
        '<p class="preparer-detail" style="margin-top:1rem;">' + (dejaLa ? 'Vos pistes vous suffisent ?' : 'L’assistant ne renvoie rien d’utilisable ?') + ' <button type="button" class="btn btn-outline-secondary btn-sm" data-cp-sauter-detection>' + (dejaLa ? 'Continuer avec mes pistes seulement' : 'Nommer mes pistes moi-même') + '</button></p>' +
        '</div>';
    }

    if (envoiIANouvelle('detection')) {
      return '<div class="bilan-preparer">' + envoiIAHTMLNouvelle('detection') + '</div>';
    }

    // Etape "etiquettes" : la liste des pistes comprises.
    ecran0bisConstruirePistes();
    var pistes = ecran0bisPistesAffichees();
    var enReserve = (etat.pistesReserve || []).filter(function (p) { return (p.nom || '').trim() && p.etiquette !== 'frein_ou_etape'; }).length;
    var enTrop = (etat.pistes.length - pistes.length) + enReserve;

    var listeHTML = pistes.map(function (p, i) {
      return '<div class="cp-piste"' + (p.etiquette ? '' : ' data-a-completer="1"') + '>' +
        '<div class="cp-piste-tete">' +
        '<span class="cp-pastille" style="background:' + echapperAttribut(p.couleur) + ';"></span>' +
        '<input type="text" class="form-control form-control-sm" data-cp-piste-nom-idx="' + i + '" placeholder="Nom de la piste" value="' + echapperAttribut(p.nom) + '">' +
        '<input type="color" class="cp-couleur" data-cp-piste-couleur-idx="' + i + '" value="' + echapperAttribut(p.couleur) + '" title="Couleur de cette piste">' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-retirer-idx="' + i + '" title="Retirer cette piste">&#10005;</button>' +
        '</div>' +
        '<p style="margin:.35rem 0 .1rem;font-size:.85rem;">Étiquette :</p>' +
        '<div class="preparer-jetons">' +
        COMPARER_ETIQUETTES.map(function (e) {
          return '<button type="button" class="preparer-jeton' + (p.etiquette === e.id ? ' preparer-jeton-actif' : '') +
            '" data-cp-etiquette-idx="' + i + '" data-cp-etiquette="' + e.id + '">' + e.libelle + '</button>';
        }).join('') +
        '</div>' +
        (p.etiquette === 'frein_ou_etape' ? ecran0bisFreinHTML(p) : '') +
        (p.etiquette === 'idee_a_explorer'
          ? '<p class="preparer-detail" style="margin:.4rem 0 0;">Sans piste concrète derrière, la comparaison ne se lance pas : voir l’encadré plus bas.</p>'
          : '') +
        '</div>';
    }).join('');

    var situationDetection = envoiIASituation('detection');
    return '<div class="bilan-preparer">' +
      htmlRetourReponseResultat(situationDetection) +
      '<p class="text-muted small" style="margin-bottom:1rem;">' + (etat.detectionFaite ? 'Un assistant a lu ce que vous avez dit et propose des pistes, chacune avec une <strong>étiquette</strong>.' : 'Chaque piste porte une <strong>étiquette</strong>.') + ' Corrigez d’un clic si c’est faux, changez un nom, choisissez une couleur.</p>' +
      listeHTML +
      (etat.pistes.length < _COMPARER_ANALYSE_MAX
        ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-ajouter-piste>+ Ajouter une piste</button>'
        : '') +
      '<div class="cp-piste">' +
      '<p style="margin:0 0 .2rem;font-size:.85rem;">Il manque quelque chose ?</p>' +
      '<textarea class="form-control form-control-sm" rows="2" data-cp-filet ' +
      'placeholder="Écrivez-le ici, avec vos mots. Tout ce qui n’entre pas dans une piste y va.">' + echapperTexte(etat.ceQuiNeRentrePas || '') + '</textarea>' +
      '</div>' +
      (enTrop > 0
        ? '<p class="preparer-detail">Vous avez ' + (pistes.length + enTrop) + ' pistes en tout. On en regarde ' + pistes.length + ' ici. Pour changer lesquelles, revenez à l’étape précédente. L’application n’élimine jamais une piste.</p>'
        : '') +
      (function () {
        var notees = ecran0bisFreins().filter(function (f) { return pistes.indexOf(f) === -1; });
        return notees.length ? '<p class="preparer-detail">Gardé comme condition (ce n’est pas une piste) : ' +
          notees.map(function (f) { return echapperTexte(f.nom); }).join(' ; ') + '.</p>' : '';
      })() +
      ecran0bisBoiteCommentOnRegarde() +
      ecran0bisBlocBHTML() +
      (situationDetection === 'la' ? htmlBoutonNouvelleDemande() : '') +
      '<details class="bloc-depli mt-2"><summary><span class="preparer-titre">&#128161; Et si je n’avais aucune piste précise ?</span></summary>' +
      '<div class="bloc-depli-corps"><p style="margin:0;font-size:.87rem;">Si vous aviez surtout dit « j’ai envie de changer mais je ne sais pas vers quoi », sans piste concrète, la comparaison ne se lancerait pas. Un <strong>bilan</strong> ou un <strong>conseil en évolution professionnelle</strong> (CEP, gratuit) serait proposé d’abord, pour faire apparaître des pistes. La comparaison viendrait ensuite.</p></div></details>' +
      '</div>';
  }

  // Frein / etape : ce n'est pas une piste, c'est une condition. Reliee au
  // repertoire verifie data/freins.js (l'assistant classe, le code garantit
  // les ressources -- aucune URL d'assistant, LECONS 9.13 / 9.16).
  function ecran0bisFreinHTML(p) {
    var code = comparerNomVersCodeFrein(p.nom);
    var intro = '<p class="preparer-detail" style="margin:.4rem 0 0;">Ce n’est pas une piste : c’est une <strong>condition</strong> à regarder, pas quelque chose à comparer.</p>';
    if (!code || typeof regardExterieurRenduFicheFrein !== 'function') {
      return intro + '<p class="preparer-detail" style="margin:.2rem 0 0;">À noter pour votre conseiller : « ' + echapperTexte(p.nom) + ' ».</p>';
    }
    return intro +
      '<details class="bloc-depli mt-2" open><summary><span class="preparer-titre">&#128161; Se renseigner sur ce point</span></summary>' +
      '<div class="bloc-depli-corps cp-frein-fiche">' + regardExterieurRenduFicheFrein(code, { sansDefinition: false }) + '</div></details>';
  }

  // Bloc B : precisions selon la situation. Une seule serie, choisie par le
  // code (comparerRouterBlocB). Tout facultatif, "Je ne sais pas" valide.
  function ecran0bisBlocBHTML() {
    var serieId = comparerRouterBlocB(etat);
    var serie = COMPARER_BLOC_B[serieId];
    if (!serie) { return ''; }
    etat.reponses = etat.reponses || {};
    etat.reponses.blocB = etat.reponses.blocB || {};
    var rep = etat.reponses.blocB;

    var qHTML = serie.questions.map(function (q) {
      var bloc = '<p style="font-size:.87rem;margin:.6rem 0 .2rem;">' + q.texte + '</p>';
      if (q.type === 'texte') {
        bloc += '<textarea class="form-control form-control-sm" rows="2" data-cp-bq="' + q.id + '">' +
          echapperTexte(rep[q.id] || '') + '</textarea>';
      } else {
        bloc += '<div class="preparer-jetons">' + q.options.map(function (opt) {
          return '<button type="button" class="preparer-jeton' + (rep[q.id] === opt ? ' preparer-jeton-actif' : '') +
            '" data-cp-bq="' + q.id + '" data-cp-bq-val="' + echapperAttribut(opt) + '">' + echapperTexte(opt) + '</button>';
        }).join('') + '</div>';
      }
      return bloc;
    }).join('');

    return '<details class="bloc-depli mt-2" id="cpBlocB" open><summary>' +
      '<span class="preparer-titre">&#128172; Quelques précisions selon votre situation</span>' +
      '<span class="preparer-oblig">à compléter</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail" style="margin-top:0;">' + echapperTexte(serie.titre) + '. Ces questions changent selon ce que vous avez indiqué. Tout est à compléter, mais rien n’est bloquant ; « Je ne sais pas » est une réponse valable, à voir ensuite avec la personne qui vous accompagne.</p>' +
      qHTML +
      '</div></details>';
  }

  function ecran0bisTraiterDetection(texte) {
    var res = comparerParserDetection(texte);
    if (res.erreur) { etat.detectionErreur = res.erreur; afficherEcran(1); return; }
    _comparerTrack('comparer_reponse_collee', { type: 'detection' });
    etat.detectionBrut = texte;
    etat._detectionPistes = res.pistes;
    if (res.ceQuiNeRentrePas && !etat.ceQuiNeRentrePas) { etat.ceQuiNeRentrePas = res.ceQuiNeRentrePas; }
    etat.detectionErreur = '';
    etat.detectionFaite = true;
    envoiIANoterRecue('detection');
    etat._pistesConstruites = false;
    ecran0bisConstruirePistes(true);
    afficherEcran(1);
  }

  function ecran0bisBrancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }

    // -- Etape detection (brique commune d'envoi a un assistant) --
    envoiIABrancher('detection');
    var btnSauter = racine.querySelector('[data-cp-sauter-detection]');
    if (btnSauter) {
      btnSauter.addEventListener('click', function () {
        etat.detectionFaite = true;
        etat._detectionPistes = [];
        etat._pistesConstruites = false;
        ecran0bisConstruirePistes(true);
        afficherEcran(1);
      });
    }

    // -- Etape etiquettes --
    racine.querySelectorAll('[data-cp-retirer-idx]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(this.dataset.cpRetirerIdx, 10);
        etat.pistes.splice(i, 1);
        afficherEcran(1);
      });
    });
    var btnAjouterPiste = racine.querySelector('[data-cp-ajouter-piste]');
    if (btnAjouterPiste) {
      btnAjouterPiste.addEventListener('click', function () {
        etat.pistes.push(comparerFabriquerPiste('', {
          couleur: COMPARER_PALETTE[etat.pistes.length % COMPARER_PALETTE.length]
        }));
        afficherEcran(1);
      });
    }
    racine.querySelectorAll('[data-cp-piste-nom-idx]').forEach(function (el) {
      el.addEventListener('input', function () {
        var i = parseInt(this.dataset.cpPisteNomIdx, 10);
        if (etat.pistes[i]) { etat.pistes[i].nom = this.value; }
      });
    });
    racine.querySelectorAll('[data-cp-piste-couleur-idx]').forEach(function (el) {
      el.addEventListener('input', function () {
        var i = parseInt(this.dataset.cpPisteCouleurIdx, 10);
        if (etat.pistes[i]) {
          etat.pistes[i].couleur = this.value;
          var tete = this.closest('.cp-piste').querySelector('.cp-pastille');
          if (tete) { tete.style.background = this.value; }
        }
      });
    });
    racine.querySelectorAll('[data-cp-etiquette-idx]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(this.dataset.cpEtiquetteIdx, 10);
        var et = this.dataset.cpEtiquette;
        if (etat.pistes[i]) {
          etat.pistes[i].etiquette = (etat.pistes[i].etiquette === et) ? null : et;
        }
        afficherEcran(1);
      });
    });
    var filet = racine.querySelector('[data-cp-filet]');
    if (filet) { filet.addEventListener('input', function () { etat.ceQuiNeRentrePas = this.value; }); }
    racine.querySelectorAll('[data-cp-angle]').forEach(function (el) {
      el.addEventListener('click', function () {
        etat.correctionAngle = this.dataset.cpAngle;
        afficherEcran(1);
      });
    });

    // -- Bloc B (precisions selon la situation) --
    etat.reponses = etat.reponses || {};
    etat.reponses.blocB = etat.reponses.blocB || {};
    racine.querySelectorAll('button[data-cp-bq]').forEach(function (el) {
      el.addEventListener('click', function () {
        var q = this.dataset.cpBq;
        var v = this.dataset.cpBqVal;
        etat.reponses.blocB[q] = (etat.reponses.blocB[q] === v) ? null : v;
        // Re-rendu leger : bascule l'etat actif des jetons de cette question.
        this.parentNode.querySelectorAll('[data-cp-bq="' + q + '"]').forEach(function (b) {
          b.classList.toggle('preparer-jeton-actif', b.dataset.cpBqVal === etat.reponses.blocB[q]);
        });
      });
    });
    racine.querySelectorAll('textarea[data-cp-bq]').forEach(function (el) {
      el.addEventListener('input', function () { etat.reponses.blocB[this.dataset.cpBq] = this.value; });
    });

    // -- Frein : bouton "structures pres de chez vous" (rendu par
    // regardExterieurRenduFicheFrein). Meme delegation que le Lexique. --
    racine.querySelectorAll('.cp-frein-fiche [data-frein-structures-locales]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (typeof ouvrirRenvoiAnnuaire === 'function') {
          ouvrirRenvoiAnnuaire('Pour « ' + this.getAttribute('data-frein-structures-locales') + ' », des structures près de chez vous :', { freinTitre: this.getAttribute('data-frein-structures-locales') });
        }
      });
    });
  }

  // ------------------------------------------------------------------
  // ECRAN 2 -- Collecter les informations
  // ------------------------------------------------------------------

  function ecran2PistesReelles() {
    return ecran0bisPistesAffichees().filter(function (p) {
      return p.etiquette === 'metier' || p.etiquette === 'formation' || p.etiquette === 'situation';
    });
  }

  function ecran2TerritoireTexte() {
    if (etat.territoire === '24') { return 'le département de la Dordogne (24), en Nouvelle-Aquitaine'; }
    if (etat.territoire === '87') { return 'la Haute-Vienne (87), en Nouvelle-Aquitaine'; }
    return 'la France (aucun département précisé : privilégie le niveau national)';
  }

  function ecran2Type() {
    var f = etat.formeComparaison || comparerRouterForme(ecran0bisPistesAffichees(), etat.correctionAngle);
    if (f === 'frise') { return 'situation contre situation'; }
    if (f === 'mixte') { return 'mixte (des pistes de même nature et au moins une situation)'; }
    return 'même nature';
  }

  function ecran2HandicapTexte() {
    if (etat.handicap === 'rqth') {
      return 'La personne a, ou demande, une RQTH : ajoute agefiph.fr, monparcourshandicap.gouv.fr, la MDPH du département et Cap emploi ; pour chaque piste, renseigne les aménagements possibles et l’accessibilité de la formation.';
    }
    if (etat.handicap === 'besoin') {
      return 'La personne pense pouvoir avoir besoin d’un aménagement (pas de RQTH pour l’instant) : mentionne agefiph.fr et la possibilité d’une RQTH.';
    }
    return 'Pas de situation de handicap indiquée.';
  }

  function ecran2PrecisionsTexte() {
    var rep = (etat.reponses && etat.reponses.blocB) || {};
    var serie = COMPARER_BLOC_B[comparerRouterBlocB(etat)];
    var lignes = [];
    var s = COMPARER_SITUATIONS.filter(function (o) { return o.id === etat.situation; })[0];
    var age = COMPARER_TRANCHES_AGE.filter(function (o) { return o.id === etat.trancheAge; })[0];
    lignes.push('Situation : ' + (s ? s.libelle : 'non précisée') + (age ? ' ; ' + age.libelle : ''));
    if (serie) {
      serie.questions.forEach(function (q) {
        var v = rep[q.id];
        if (v && String(v).trim()) { lignes.push(q.texte + ' ' + String(v).trim()); }
      });
    }
    return lignes.join('\n');
  }

  function ecran2PistesTexte() {
    var lignes = ecran2PistesReelles().map(function (p, i) {
      var t = (i + 1) + '. ' + p.nom;
      var etq = COMPARER_ETIQUETTES.filter(function (e) { return e.id === p.etiquette; })[0];
      if (etq) { t += ' (' + etq.libelle + ')'; }
      if (p.extrait && p.source === 'nommee') { t += ' - ce qui attire la personne : ' + p.extrait; }
      return t;
    });
    var freins = ecran0bisFreins();
    if (freins.length) {
      lignes.push('Conditions signalées par la personne (pas des pistes) : ' +
        freins.map(function (p) { return p.nom; }).join(' ; ') + '.');
    }
    return 'Type de comparaison : ' + ecran2Type() + '.\n' + lignes.join('\n');
  }

  function ecran2DocumentsTexte() {
    var d = (etat.documentsTexte || '').trim();
    if (d) {
      return 'La personne a ajouté ce texte à propos d’une piste (joins aussi les photos qu’elle t’enverra) :\n---\n' + d + '\n---';
    }
    return 'Aucun document ajouté.';
  }

  function ecran2ConstruireTexte() {
    var brut = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges)
      ? promptsExternesCharges['comparer-collecte'] : null;
    if (!brut) { return null; }
    var valeurs = ecran2Valeurs();
    if (typeof bilanResoudrePlaceholders === 'function') {
      return bilanResoudrePlaceholders(brut, valeurs).texte;
    }
    return brut.replace(/\{([A-Z_]+)\}/g, function (m, k) { return valeurs[k] != null ? valeurs[k] : m; });
  }

  function ecran2Valeurs() {
    return {
      TERRITOIRE: ecran2TerritoireTexte(),
      PISTES: ecran2PistesTexte(),
      SITUATION: (function () {
        var s = COMPARER_SITUATIONS.filter(function (o) { return o.id === etat.situation; })[0];
        var age = COMPARER_TRANCHES_AGE.filter(function (o) { return o.id === etat.trancheAge; })[0];
        return (s ? s.libelle : 'non précisée') + (age ? ', ' + age.libelle : '');
      })(),
      PRECISIONS: ecran2PrecisionsTexte(),
      HANDICAP: ecran2HandicapTexte(),
      DOCUMENTS: ecran2DocumentsTexte()
    };
  }

  function ecran2PeutContinuer() {
    if (etat.collecteSansAssistant) { return true; }
    return !!(etat.dossiersCollecte && etat.dossiersCollecte.pistes && etat.dossiersCollecte.pistes.length);
  }
  function ecran2RaisonBlocage() {
    if (ecran2PeutContinuer()) { return ''; }
    return 'Collez la réponse de l’assistant, ou choisissez « Je n’ai pas d’assistant en ligne ».';
  }

  function ecran2HTML() {
    var dossiers = etat.dossiersCollecte;

    var blocReponse;
    if (etat.collecteSansAssistant) {
      blocReponse = '<div class="cp-info-encart"><strong>&#9432; Sans recherche web.</strong> Les informations stables (les fiches) et les questions à préparer sont gardées. Les informations qui changent (rémunération, financement, tension) resteront « à vérifier avec un conseiller ».</div>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm mt-2" data-cp-collecte-reprendre>Finalement, coller une réponse d’assistant</button>';
    } else if (dossiers) {
      var situationCollecte = envoiIASituation('collecte');
      blocReponse =
        htmlRetourReponseResultat(situationCollecte) +
        '<div class="cp-info-encart' + (etat.collecteAlertes.length ? ' cp-info-alerte' : '') + '">' +
        (etat.collecteAlertes.length
          ? '<strong>&#9888;&#65039; Cette réponse n’a pas l’air fiable.</strong><ul style="margin:.3rem 0 0;">' +
            etat.collecteAlertes.map(function (a) { return '<li>' + echapperTexte(a) + '</li>'; }).join('') +
            '</ul><p style="margin:.4rem 0 0;">Vous pouvez recommencer avec l’assistant recommandé (recherche web activée), ou apporter cette recherche à votre conseiller. Ce qui est exploitable est gardé, le reste sera marqué « à vérifier ».</p>' +
            (typeof htmlVideoGeste === 'function' ? htmlVideoGeste('chatgpt-recherche-web') : '')
          : '<strong>&#9989; Réponse reçue</strong> pour ' + dossiers.pistes.length + ' piste(s). Vous pouvez continuer.') +
        '</div>' +
        (situationCollecte === 'la' ? htmlBoutonNouvelleDemande() : '');
    } else {
      blocReponse = '';
    }

    // Retour Denis 2026-09-30 (C14-e) : plus de texte affiche. Meme parcours que le reste de l'application : choix de l'assistant, le texte est copie
    // et l'assistant s'ouvre, puis « De retour : collez la reponse » (composants communs).
    var attente = !etat.collecteSansAssistant && !dossiers;
    var intro = '<p class="text-muted small" style="margin-bottom:1rem;">L’application ne va pas chercher elle-même. Elle prépare le texte et l’envoie pour vous chez l’assistant en ligne de votre choix, qui cherche sur le web ; vous rapportez ensuite sa réponse ici.</p>';
    var confid = '<div class="cp-confid"><span>&#128274;</span><span><strong>Avant d’envoyer ce texte :</strong> il part chez l’assistant en ligne que vous choisissez, en dehors de l’application. Il ne contient pas votre nom. Restez général sur votre santé (« une contrainte physique » plutôt que le détail). Ne collez pas de documents avec des données très personnelles (numéro de sécurité sociale, avis d’imposition). Si vous joignez une photo (une offre, un programme, une fiche), vérifiez qu’elle ne montre pas votre nom, votre adresse ou votre téléphone ; sinon, masquez-les d’abord (un rectangle plein par-dessus, avec Paint ou l’application Photos).</span></div>';
    var contenu = envoiIANouvelle('collecte') ? envoiIAHTMLNouvelle('collecte') : (attente ? envoiIAHTML('collecte') : blocReponse);
    return '<div class="bilan-preparer">' + intro + confid + contenu + '</div>';
  }

  // ------------------------------------------------------------------
  // BRIQUE COMMUNE : envoyer un texte a un assistant en ligne, puis coller sa reponse
  // (retour Denis 2026-09-30 : meme parcours que le reste de l'application, plus de texte de prompt affiche, plus de bouton « Copier »).
  // Deux phases par envoi, retenues dans etat.envoi[id] : 'choix' (on choisit l'assistant, le texte est copie), 'coller' (decompte, onglet
  // ouvert, « Je suis de retour », puis on colle la reponse : tout est dans la fenetre commune, plus d'ecran « Chez l'assistant » a part, 2026-10-28). Une configuration par ecran dans envoiIAConfig() : detection (ecran 1),
  // collecte (2), superposition (5), frise (6), aller plus loin (7).
  // ------------------------------------------------------------------
  var ENVOI_IA_ECRANS = { 1: 'detection', 2: 'collecte', 5: 'superpo', 6: 'frise', 7: 'apl' };
  // Une session reprise avec l'ancienne phase « chez » (disquette) est reprise sur « coller ».
  function envoiIAPhase(id) { var p = (etat.envoi && etat.envoi[id]) || 'choix'; return p === 'chez' ? 'coller' : p; }
  function envoiIADefinirPhase(id, phase) { etat.envoi = etat.envoi || {}; etat.envoi[id] = phase; }
  // ---------- Revenir après une réponse (consigne 728, brique modules/retour-reponse) ----------
  // Une nouvelle demande garde l'ancienne réponse tant que la nouvelle n'est pas arrivée.
  function envoiIANouvelle(id) { return !!(etat.nouvelle && etat.nouvelle[id]); }
  function envoiIASituation(id) {
    var cfg = envoiIAConfig(id);
    if (!cfg.recue || !cfg.recue()) { return ''; }
    return retourReponseSituation(true, (etat.empreintes || {})[id], cfg.empreinte());
  }
  function envoiIANoterRecue(id) {
    var cfg = envoiIAConfig(id);
    etat.empreintes = etat.empreintes || {};
    etat.empreintes[id] = (etat.empreintesDemande && etat.empreintesDemande[id]) || cfg.empreinte();
    if (etat.nouvelle) { delete etat.nouvelle[id]; }
  }
  function envoiIAQuitterNouvelle() {
    var ids = Object.keys(etat.nouvelle || {});
    if (!ids.length) { return; }
    clearInterval(_intervalleDecompteIA);
    if (typeof _etatTransitionIA !== 'undefined') { _etatTransitionIA = null; }
    ids.forEach(function (id) { envoiIADefinirPhase(id, 'choix'); envoiIAConfig(id).effacerErreur(); });
    etat.nouvelle = {};
  }
  function htmlBoutonNouvelleDemande() {
    return '<p class="mt-2 mb-2"><button type="button" class="btn btn-outline-secondary btn-sm" data-retour-reponse="nouvelle">Faire une nouvelle demande</button></p>';
  }
  function envoiIAHTMLNouvelle(id) {
    var cfg = envoiIAConfig(id);
    return htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true, suite: cfg.suiteNouvelle }) + envoiIAHTML(id);
  }
  // Pendant le collage d'une nouvelle réponse, « Continuer » est celui de la fenêtre de collage.
  function envoiIAAttendNouvelle(ecran) {
    var id = ENVOI_IA_ECRANS[ecran];
    return !!id && envoiIANouvelle(id) && envoiIAPhase(id) === 'coller';
  }
  // Marque « ! » sur une étape dont la réponse date d'avant une modification.
  function envoiIAEtapeARevoir(i) {
    var id = { 0: 'detection', 1: 'collecte', 3: 'frise', 4: 'apl' }[i];
    return !!id && envoiIASituation(id) === 'perimee';
  }

  function envoiIAConfig(id) {
    var confidPistes = 'Le texte reprend les informations déjà rassemblées sur vos pistes, sans votre nom. Rien n’est envoyé avant votre clic sur un assistant.';
    var configs = {
      collecte: {
        ecran: 2, suffixe: 'CompCollecte', web: true, track: 'collecte',
        texte: ecran2ConstruireTexte, traiter: ecran2TraiterCollage,
        recue: function () { return !!etat.dossiersCollecte && !etat.collecteSansAssistant; },
        empreinte: function () { var v = ecran2Valeurs(); return retourReponseEmpreinte(Object.keys(v).map(function (k) { return v[k]; })); },
        verifier: function (t) { return !comparerParserCollecte(t).erreur; },
        module: {
          libelleSuite: 'Voir mes fiches',
          quoi: 'L’assistant vient de chercher des informations sur vos pistes (formations, métiers, aides) et de les ranger piste par piste.',
          pourquoi: 'Vous comparez vos pistes avec des informations réunies au même endroit, sans chercher partout.',
          verif: 'regardez que chaque information a bien une source et une date, et vérifiez l’essentiel sur le site officiel.',
          conseil: 'Si la réponse n’a aucun lien de source, ou si toutes les dates sont celles d’aujourd’hui, l’application le signale : elle n’a probablement pas été cherchée sur internet.'
        },
        erreur: function () { return etat.collecteErreur; }, effacerErreur: function () { etat.collecteErreur = ''; },
        attente: function () { return !etat.collecteSansAssistant && !etat.dossiersCollecte; },
        confidentialite: 'Le texte ne contient pas votre nom. Rien n’est envoyé avant votre clic sur un assistant.',
        extraChoix: function () {
          if (etat.dossiersCollecte) { return ''; }
          return (
          '<details class="bloc-depli" open><summary><span class="preparer-titre">Je n’ai pas d’assistant en ligne</span></summary>' +
        '<div class="bloc-depli-corps">' +
        '<p style="font-size:.87rem;margin:.2rem 0;">Vous pouvez consulter vous-même les sites officiels : service-public.fr, francetravail.fr, moncompteformation.gouv.fr, Cap Métiers Nouvelle-Aquitaine, et pour le handicap agefiph.fr et votre MDPH. Ou apporter cette recherche à votre conseiller.</p>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-sans-assistant>Continuer sans recherche web</button>' +
        '</div></details>');
        }
      },
      detection: {
        ecran: 1, suffixe: 'CompDetection', web: false, track: 'detection', video: null,
        texte: ecran0bisTextePromptDetection, traiter: ecran0bisTraiterDetection,
        recue: function () { return !!(etat.detectionFaite && etat.detectionBrut); },
        empreinte: function () { return retourReponseEmpreinte([etat.recit, etat.documentsTexte]); },
        suiteNouvelle: 'La nouvelle réponse ajoutera les pistes qui manquent. Vos pistes actuelles et vos corrections restent.',
        verifier: function (t) { return !comparerParserDetection(t).erreur; },
        module: {
          libelleSuite: 'Voir mes pistes',
          quoi: 'L’assistant vient de lire ce que vous avez écrit et de le séparer en pistes distinctes.',
          pourquoi: 'Chaque piste est étudiée à part : rien n’est mélangé ni oublié.',
          verif: 'regardez que chaque piste correspond bien à ce que vous aviez en tête, et que rien n’a été mélangé.'
        },
        erreur: function () { return etat.detectionErreur; }, effacerErreur: function () { etat.detectionErreur = ''; },
        attente: function () { return ecran0bisBesoinDetection(); },
        confidentialite: 'Le texte reprend ce que vous avez écrit dans « Ajouter mes pistes ». Si vous y avez mis votre nom, votre adresse ou votre téléphone, revenez les retirer avant de choisir un assistant. Rien n’est envoyé avant votre clic sur un assistant.'
      },
      superpo: {
        ecran: 5, suffixe: 'CompSuperpo', web: false, track: 'superposition', video: null,
        texte: ecran5TextePromptSuperpo, traiter: ecran5TraiterAffinage,
        verifier: function (t) { return !!ecran5LireAffinage(t); },
        // Pas de « Continuer » propre au module sur cette etape (la decision de completer s'est prise avant) : la barre du bas adopte celui de la fenetre, grise jusqu'a la reponse.
        module: {
          libelleSuite: 'Voir la comparaison mise à jour',
          quoi: 'L’assistant vient de transformer en chiffres les informations qui n’avaient pas pu être placées.',
          pourquoi: 'Des chiffres permettent de comparer vos pistes plus facilement.',
          verif: 'regardez que les chiffres correspondent bien à ce que vous aviez lu (par exemple, « gratuit » doit correspondre à 0 €).',
          conseil: 'Si un chiffre vous semble faux, la source est indiquée sous chaque échelle : vous pourrez la consulter.'
        },
        erreur: function () { return etat.superpositionAffineeErreur; }, effacerErreur: function () { etat.superpositionAffineeErreur = ''; },
        attente: function () { return !etat.superpositionAffinee; },
        confidentialite: confidPistes
      },
      frise: {
        ecran: 6, suffixe: 'CompFrise', web: false, track: 'frise', video: null,
        texte: ecran6TextePromptFrise, traiter: ecran6TraiterCollage,
        recue: function () { return !!etat.frise; },
        empreinte: function () { var v = ecran6Valeurs(); return retourReponseEmpreinte(Object.keys(v).map(function (k) { return v[k]; })); },
        verifier: function (t) { return !comparerParserFrise(t).erreur; },
        module: {
          libelleSuite: 'Voir la frise',
          quoi: 'L’assistant vient de dessiner ce que pourrait devenir chaque piste dans le temps.',
          pourquoi: 'Voir où mène chaque piste aide à choisir en connaissance de cause.',
          verif: 'regardez que les étapes sont réalistes pour vous : ce sont des repères, pas des promesses.'
        },
        erreur: function () { return etat.friseErreur; }, effacerErreur: function () { etat.friseErreur = ''; },
        attente: function () { return !etat.frise && !etat.friseSansAssistant; },
        confidentialite: confidPistes
      },
      apl: {
        ecran: 7, suffixe: 'CompApl', web: false, track: 'aller-plus-loin', video: null,
        texte: ecran7TextePrompt, traiter: ecran7TraiterCollage,
        recue: function () { return !!etat.pistesReflexion; },
        // « COMPARAISON » dit seulement quelles vues ont été ouvertes : ce n'est pas un choix de la personne.
        empreinte: function () { var v = ecran7Valeurs(); return retourReponseEmpreinte(Object.keys(v).filter(function (k) { return k !== 'COMPARAISON'; }).map(function (k) { return v[k]; })); },
        verifier: function (t) { return !comparerParserAllerPlusLoin(t).erreur; },
        continuerVisible: true,   // etape facultative, voir « superpo »
        module: {
          libelleSuite: 'Afficher ces pistes de réflexion',
          quoi: 'L’assistant vient de proposer des questions pour aller plus loin sur vos pistes.',
          pourquoi: 'Ces questions vous aident à préciser vos envies avant de décider.',
          verif: 'regardez si ces questions vous parlent et gardez celles qui vous aident. Aucune n’est un résultat.'
        },
        erreur: function () { return etat.pistesReflexionErreur; }, effacerErreur: function () { etat.pistesReflexionErreur = ''; },
        attente: function () { return !etat.pistesReflexion; },
        confidentialite: 'Le texte reprend tout ce qui a été rassemblé sur vos pistes et vos réponses, sans votre nom. Rien n’est envoyé avant votre clic sur un assistant.'
      }
    };
    return configs[id];
  }

  function envoiIAHTML(id) {
    var cfg = envoiIAConfig(id);
    var phase = envoiIAPhase(id);
    if (phase === 'coller') {
      // Fenetre unique « Collez la reponse » en page (dette B.17, etape C, 2026-10-28) : voir htmlCollageUniquePage() (js/app.js).
      return htmlCollageUniquePage(cfg.suffixe);
    }
    // Phase « choix »
    if (!cfg.texte()) {
      return '<p class="preparer-detail">Le texte n’a pas pu être chargé. Rechargez la page.</p>';
    }
    var erreurChoix = cfg.erreur();
    return '<div class="cv-section"><h4>&#128172; Choisissez votre assistant</h4>' +
      '<p class="text-muted small mb-2">Cliquez sur un assistant. L’application prépare et copie tout, puis l’ouvre dans un nouvel onglet : <strong>cette page reste ouverte</strong>, vous n’avez rien à taper.</p>' +
      // Retour Denis 2026-09-30 : pour la recherche sur internet, un bouton direct vers Perplexity, en plus de la liste habituelle.
      (cfg.web ? '<div class="text-center my-3"><button type="button" class="btn btn-primary btn-lg" data-cp-assistant="perplexity">&#11088; Aller sur Perplexity <span class="small">(recommandé pour cette recherche)</span></button>' +
        '<p class="preparer-detail mt-1 mb-0">Ou choisissez un autre assistant ci-dessous, par exemple celui que vous utilisez d’habitude.</p>' +
        (typeof htmlVideoGeste === 'function' ? htmlVideoGeste('chatgpt-recherche-web') : '') + '</div>' : '') +
      (typeof htmlChoixAssistantBilanCorps === 'function'
        ? htmlChoixAssistantBilanCorps({
            idErreur: 'cpErreurChoixIA', attrAssistant: 'data-cp-assistant', recapContexte: null,
            etapes: cfg.web ? COMPARER_ETAPES_CHOIX_IA : COMPARER_ETAPES_CHOIX_IA_SANS_WEB,
            texteConfidentialite: cfg.confidentialite,
            texteRecommande: cfg.web
              ? '&#11088; <strong>Pour cette étape, l’assistant doit chercher sur internet.</strong> Nous recommandons <strong>Perplexity</strong>, qui cherche toujours sur le web. Avec un autre assistant, vérifiez que la <strong>recherche web</strong> est en marche (un seul clic).'
              : undefined
          })
        : '<p class="text-muted">Choix de l’assistant (composant partagé).</p>') +
      '</div>' +
      (cfg.extraChoix ? cfg.extraChoix() : '') +
      (erreurChoix ? '<p class="cp-erreur">&#9888;&#65039; ' + echapperTexte(erreurChoix) + '</p>' : '');
  }

  // Choix d'un assistant : meme fenetre de confirmation que partout ailleurs (le texte est copie), puis on passe a « Coller la reponse » (decompte et apercu de la fenetre).
  function envoiIAPreparerEtEnvoyer(id, assistantId) {
    var cfg = envoiIAConfig(id);
    var assistant = (typeof ASSISTANTS_IA !== 'undefined') ? ASSISTANTS_IA.filter(function (a) { return a.id === assistantId; })[0] : null;
    if (!assistant || typeof ouvrirFenetreAssistantIA !== 'function') { return; }
    _comparerTrack('comparer_assistant_choisi', { assistant: assistant.id });
    ouvrirFenetreAssistantIA({
      nomAssistant: assistant.nom, idAssistant: assistant.id, urlAssistant: assistant.url,
      etapes: (typeof ETAPES_ASSISTANT_IA_TEXTE !== 'undefined') ? ETAPES_ASSISTANT_IA_TEXTE : undefined,
      construireTexteACopier: function () { return cfg.texte() || ''; },
      onApresValidation: function (urlAssistant, nomAssistantValide) {
        _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistantValide, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
        envoiIADefinirPhase(id, 'coller'); cfg.effacerErreur();
        // Ce qui part avec cette demande : la réponse collée ensuite s'y rapporte.
        if (cfg.empreinte) { etat.empreintesDemande = etat.empreintesDemande || {}; etat.empreintesDemande[id] = cfg.empreinte(); }
        _comparerTrack('comparer_prompt_copie', { type: cfg.track });
        afficherEcran(cfg.ecran);
      }
    });
  }
  // Cablage d'un envoi : choix de l'assistant, collage de la reponse (avec son decompte).
  function envoiIABrancher(id) {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    var cfg = envoiIAConfig(id);
    racine.querySelectorAll('[data-cp-assistant]').forEach(function (el) {
      el.addEventListener('click', function () { envoiIAPreparerEtEnvoyer(id, this.getAttribute('data-cp-assistant')); });
    });
    brancherRetourReponse({
      nouvelle: function () {
        etat.nouvelle = etat.nouvelle || {}; etat.nouvelle[id] = true;
        envoiIADefinirPhase(id, 'choix'); cfg.effacerErreur();
        afficherEcran(cfg.ecran);
      },
      garder: function () { envoiIAQuitterNouvelle(); afficherEcran(cfg.ecran); }
    });
    if (racine.querySelector('#fcRacine' + cfg.suffixe)) {
      // « Coller la reponse » lit et verifie (analyseur pur) sans rien garder ; « Continuer » (barre du bas) applique le traitement d'origine.
      brancherCollageUniquePage({
        suffixe: cfg.suffixe, idAncre: 'contenuEcranComparer', rerendre: function () { afficherEcran(cfg.ecran); }, evenementBloque: 'comparer_popup_bloque',
        echecInitial: !!cfg.erreur(), module: cfg.module, continuerVisible: !!cfg.continuerVisible,
        verifier: function (texte) { return { ok: !!cfg.verifier(texte) }; },
        onChangerAssistant: function () {
          clearInterval(_intervalleDecompteIA);
          if (typeof _etatTransitionIA !== 'undefined') { _etatTransitionIA = null; }
          envoiIADefinirPhase(id, 'choix'); cfg.effacerErreur();
          afficherEcran(cfg.ecran);
        },
        onContinuer: function (texte) { cfg.traiter(texte); }
      });
    }
  }
  // « Retour » : recule d'une etape de l'envoi en cours (coller -> choix) avant de quitter l'ecran. Renvoie true si l'ecran a recule.
  function envoiIARetourArriere() {
    var id = ENVOI_IA_ECRANS[etat.ecran];
    if (!id) { return false; }
    var cfg = envoiIAConfig(id);
    var phase = envoiIAPhase(id);
    // Nouvelle demande au choix de l'assistant : « Retour » revient à la réponse gardée.
    if (envoiIANouvelle(id) && phase !== 'coller') { envoiIAQuitterNouvelle(); afficherEcran(cfg.ecran); return true; }
    if (!(cfg.attente() || envoiIANouvelle(id)) || phase !== 'coller') { return false; }
    clearInterval(_intervalleDecompteIA);
    if (typeof _etatTransitionIA !== 'undefined') { _etatTransitionIA = null; }
    envoiIADefinirPhase(id, 'choix');
    afficherEcran(cfg.ecran);
    return true;
  }

  function ecran2TraiterCollage(texte) {
    var res = comparerParserCollecte(texte);
    if (res.erreur) {
      etat.collecteErreur = res.erreur;
      afficherEcran(2);
      return;
    }
    _comparerTrack('comparer_reponse_collee', { type: 'collecte' });
    // Nouvelles informations : les chiffres tirés des anciennes ne s'appliquent plus.
    if (etat.superpositionAffinee && texte !== etat.collecteBrut) {
      etat.superpositionAffinee = null;
      etat.superpoEtape = 'comparaison';
      envoiIADefinirPhase('superpo', 'choix');
    }
    envoiIANoterRecue('collecte');
    etat.collecteBrut = texte;
    etat.dossiersCollecte = res;
    etat.collecteErreur = '';
    var gf = comparerGardeFouCollecte(res);
    etat.collecteAlertes = gf.alertes;
    if (gf.alertes.length) { _comparerTrack('comparer_garde_fou', { alertes: gf.alertes.length }); }
    comparerMarquerEtudiees(res);
    afficherEcran(2);
  }

  // bloc 2 du sac persistant : au retour de la collecte ("la reponse a
  // ete emportee"), les pistes qui ont recu un dossier passent "deja
  // etudie le <aujourd'hui>". Date de DERNIERE etude (re-etude = mise a
  // jour). N'empeche jamais de re-etudier une piste.
  function comparerMarquerEtudiees(res) {
    if (!res || !res.pistes || !res.pistes.length) { return; }
    var reelles = ecran2PistesReelles();
    var appariement = (typeof comparerApparierDossiers === 'function')
      ? comparerApparierDossiers(reelles, res.pistes) : {};
    var jour = comparerAujourdhui();
    var reetudiees = 0;
    reelles.forEach(function (p) {
      if (!appariement[p.id]) { return; }
      if (p.etudieLe) { reetudiees += 1; } // portait deja un marquage
      p.etudieLe = jour;
    });
    // Suivi 3/3 : une piste deja etudiee est relancee dans une nouvelle
    // comparaison -> mesure si le sac persistant sert vraiment.
    if (reetudiees) { _comparerTrack('comparer_piste_reetudiee', { nombre: reetudiees }); }
  }

  function ecran2Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }

    // Choix de l'assistant, etape « Chez l'assistant », puis collage de la reponse (brique commune).
    envoiIABrancher('collecte');
    var btnSans = racine.querySelector('[data-cp-sans-assistant]');
    if (btnSans) {
      btnSans.addEventListener('click', function () { etat.collecteSansAssistant = true; afficherEcran(2); });
    }
    var btnReprendre = racine.querySelector('[data-cp-collecte-reprendre]');
    if (btnReprendre) {
      btnReprendre.addEventListener('click', function () { etat.collecteSansAssistant = false; afficherEcran(2); });
    }
  }

  // ------------------------------------------------------------------
  // ECRAN 3 -- Une fiche par piste
  // ------------------------------------------------------------------

  // Legende "Vos pistes" (couleur + nom), partagee par les ecrans 3 a 8.
  function ecranLegendePistes(pistesArg) {
    var pistes = pistesArg || ecran2PistesReelles();
    if (!pistes.length) { return ''; }
    return '<div class="cp-legende"><span class="cp-legende-titre">Vos pistes</span>' +
      pistes.map(function (p) {
        return '<span class="cp-legende-piste"><span class="cp-pastille" style="background:' +
          echapperAttribut(p.couleur) + ';"></span>' + echapperTexte(p.nom) + '</span>';
      }).join('') + '</div>';
  }

  function ecran3SrclineHTML(l) {
    if (!l.source || !l.source.nom) {
      return '<span class="srcline manque"><strong>Source :</strong> aucune source trouvée, à voir avec le conseiller</span>';
    }
    var bouts = [echapperTexte(l.source.nom)];
    if (l.portee) { bouts.push(echapperTexte(l.portee)); }
    bouts.push(l.date_info ? echapperTexte(String(l.date_info)) : 'date non affichée');
    return '<span class="srcline"><strong>Source :</strong> ' + bouts.join(' · ') + '</span>';
  }

  function ecran3FicheHTML(piste, dossier) {
    var d = (dossier && dossier.durable) || {};
    var av = (dossier && dossier.a_verifier) || [];
    var inc = (dossier && dossier.incertitudes) || [];
    var couleurTxt = comparerTexteSurCouleur(piste.couleur);

    var durableHTML = '';
    if (dossier) {
      if (d.en_quoi_ca_consiste || d.activites_principales) {
        durableHTML += '<h3>Activités</h3><p>' +
          echapperTexte([d.en_quoi_ca_consiste, d.activites_principales].filter(Boolean).join(' ')) + '</p>';
      }
      if (d.conditions_travail) { durableHTML += '<h3>Conditions de travail</h3><p>' + echapperTexte(d.conditions_travail) + '</p>'; }
      var implique = [];
      if (d.niveau_ou_diplome) { implique.push('Niveau visé : ' + d.niveau_ou_diplome); }
      if (d.voies_acces) { implique.push('Voies d’accès : ' + d.voies_acces); }
      if (d.evolutions_et_metiers_proches) { implique.push('Évolutions et métiers proches : ' + d.evolutions_et_metiers_proches); }
      if (etat.handicap === 'rqth' && d.handicap_amenagements) { implique.push('Handicap : ' + d.handicap_amenagements); }
      if (implique.length) {
        durableHTML += '<h3>Ce que cette piste implique</h3><ul>' +
          implique.map(function (x) { return '<li>' + echapperTexte(x) + '</li>'; }).join('') + '</ul>';
      }
    } else {
      durableHTML = '<p class="preparer-detail">Informations non collectées pour cette piste. Consultez Onisep (onisep.fr) ou apportez cette piste à votre conseiller.</p>';
    }

    var verifItems = av.map(function (l) {
      var lbl = COMPARER_ELEMENT_LABELS[l.element] || (l.element || 'À vérifier').replace(/_/g, ' ');
      return '<li>' + echapperTexte(lbl) + ' : ' + echapperTexte(comparerFormaterValeur(l)) +
        ecran3SrclineHTML(l) + '</li>';
    });
    inc.forEach(function (t) {
      verifItems.push('<li>' + echapperTexte(t) +
        '<span class="srcline manque"><strong>À vérifier</strong> avec le conseiller</span></li>');
    });
    if (!verifItems.length) {
      verifItems.push('<li>Rien de collecté ici : à préparer avec votre conseiller.<span class="srcline manque"></span></li>');
    }

    var questions = [];
    if (piste.etiquette === 'formation') {
      questions.push('Le calendrier et le financement de cette formation sont-ils compatibles avec votre situation ?');
    } else if (piste.etiquette === 'situation') {
      questions.push('Qu’est-ce qui vous retient, ou vous attire, dans cette situation aujourd’hui ?');
    } else {
      questions.push('Avez-vous pu observer ce métier de près (immersion, échange avec un professionnel) ?');
    }
    if (piste.extrait && piste.source === 'nommee') {
      questions.push('Vous aviez noté « ' + piste.extrait + ' ». Est-ce toujours ce qui compte le plus ?');
    }

    return '<div class="cp-fiche">' +
      '<div class="cp-fiche-tete" style="background:' + echapperAttribut(piste.couleur) + ';color:' + couleurTxt + ';">' +
      echapperTexte(piste.nom) + '</div>' +
      '<div class="cp-fiche-corps">' +
      durableHTML +
      '<div class="cp-verif"><strong>À vérifier avant votre décision</strong> ' +
      '<span class="preparer-detail" style="display:block;">chaque ligne avec sa source, sa portée et sa date</span>' +
      '<ul class="verif-liste">' + verifItems.join('') + '</ul></div>' +
      '<h3>Questions à vous poser</h3><ul>' +
      questions.map(function (q) { return '<li>' + echapperTexte(q) + '</li>'; }).join('') + '</ul>' +
      '</div></div>';
  }

  function ecran3BlocCHTML() {
    etat.reponses = etat.reponses || {};
    etat.reponses.blocC = etat.reponses.blocC || { criteres: [], contrainte: '' };
    var choisis = etat.reponses.blocC.criteres;
    var opts = [
      'Le temps avant de retravailler', 'Le revenu pendant la transition', 'Le revenu après',
      'La sécurité, la stabilité', 'Les conditions de travail', 'Le lieu et le trajet',
      'Pouvoir changer plus tard (garder des portes ouvertes)', 'Être accompagné, ne pas être seul'
    ];
    return '<details class="bloc-depli mt-2" id="cpBlocC" open><summary>' +
      '<span class="preparer-titre">&#10068; Avant de continuer : qu’est-ce qui compte pour vous ?</span>' +
      '<span class="preparer-oblig">à compléter</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail" style="margin-top:0;">Plusieurs possibles, aucune n’est « la bonne ». Réutilisé à l’étape « Aller plus loin ».</p>' +
      '<div class="preparer-jetons">' + opts.map(function (o) {
        return '<button type="button" class="preparer-jeton' + (choisis.indexOf(o) >= 0 ? ' preparer-jeton-actif' : '') +
          '" data-cp-critere="' + echapperAttribut(o) + '">' + echapperTexte(o) + '</button>';
      }).join('') + '</div>' +
      '<p style="font-size:.87rem;margin:.6rem 0 .2rem;">Une contrainte à ne pas oublier ?</p>' +
      '<textarea class="form-control form-control-sm" rows="2" data-cp-contrainte>' + echapperTexte(etat.reponses.blocC.contrainte || '') + '</textarea>' +
      '</div></details>';
  }

  function ecran3HTML() {
    var pistes = ecran2PistesReelles();
    var appariement = comparerApparierDossiers(pistes, etat.dossiersCollecte && etat.dossiersCollecte.pistes);

    return '<div class="bilan-preparer">' +
      '<p class="text-muted small" style="margin-bottom:.6rem;">Même structure pour chaque piste, chacune dans sa couleur. Vous pouvez vous arrêter là.</p>' +
      ecranLegendePistes(pistes) +
      (etat.collecteSansAssistant
        ? '<div class="cp-info-encart">Vous avez continué sans recherche web : les informations qui changent (rémunération, financement, tension) sont à vérifier avec un conseiller.</div>'
        : '') +
      '<div class="cp-fiches">' + pistes.map(function (p) { return ecran3FicheHTML(p, appariement[p.id]); }).join('') + '</div>' +
      '<div class="cp-info-encart"><strong>D’où viennent ces informations :</strong> les parties « Activités », « Conditions », « Ce que cette piste implique » viennent de la synthèse rapportée à l’étape précédente. L’encadré « À vérifier » porte, pour chaque ligne, sa source, sa portée et sa date, en texte (pas en lien : un lien rapporté par un assistant peut être faux). Toutes ces sources sont réunies à la fin pour votre conseiller.</div>' +
      ecran3BlocCHTML() +
      '<p class="mt-3"><button type="button" class="btn btn-outline-secondary btn-sm" data-cp-vers-fin>Passer directement à « Ce que je retiens »</button></p>' +
      '</div>';
  }

  function ecran3Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    etat.reponses = etat.reponses || {};
    etat.reponses.blocC = etat.reponses.blocC || { criteres: [], contrainte: '' };
    racine.querySelectorAll('[data-cp-critere]').forEach(function (el) {
      el.addEventListener('click', function () {
        var o = this.dataset.cpCritere;
        var arr = etat.reponses.blocC.criteres;
        var i = arr.indexOf(o);
        if (i >= 0) { arr.splice(i, 1); } else { arr.push(o); }
        this.classList.toggle('preparer-jeton-actif', arr.indexOf(o) >= 0);
      });
    });
    var contrainte = racine.querySelector('[data-cp-contrainte]');
    if (contrainte) { contrainte.addEventListener('input', function () { etat.reponses.blocC.contrainte = this.value; }); }
    var btnFin = racine.querySelector('[data-cp-vers-fin]');
    if (btnFin) { btnFin.addEventListener('click', function () { afficherEcran(8); }); }
  }

  // ------------------------------------------------------------------
  // ECRAN 4 -- Deux angles (aiguillage, cas mixte uniquement)
  // ------------------------------------------------------------------
  function ecran4HTML() {
    var dejaSuperpo = etat.anglesVus.indexOf('superposition') >= 0;
    var dejaFrise = etat.anglesVus.indexOf('frise') >= 0;
    return '<div class="bilan-preparer">' +
      '<p class="text-muted small" style="margin-bottom:.6rem;">Votre liste mélange des pistes de même nature et une (ou des) situation(s). Tout ne tient pas sur la même échelle : le regard se fait en deux temps. Vous pouvez faire les deux, dans l’ordre que vous voulez, et y revenir.</p>' +
      ecranLegendePistes() +
      '<div class="cp-fiches">' +
      '<div class="cp-voie' + (dejaFrise ? ' cp-voie-faite' : '') + '"><strong>&#128260; Dans le temps</strong>' +
      '<p class="preparer-detail">Ce que ça change, mois après mois, de rester ou de partir sur chacune des autres pistes. Une frise : aujourd’hui, pendant, après.</p>' +
      '<button type="button" class="btn btn-primary btn-sm" data-cp-angle-vers="6">' + (dejaFrise ? 'Revoir cet angle' : 'Commencer par cet angle') + ' &#8594;</button></div>' +
      '<div class="cp-voie' + (dejaSuperpo ? ' cp-voie-faite' : '') + '"><strong>&#128209; Côte à côte</strong>' +
      '<p class="preparer-detail">Vos formations sur les mêmes repères chiffrés : durée, coût, rémunération. Des réglettes, une dimension à la fois.</p>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-angle-vers="5">' + (dejaSuperpo ? 'Revoir cet angle' : 'Voir cet angle') + ' &#8594;</button></div>' +
      '</div>' +
      '<div class="cp-info-encart"><strong>Commencez par « dans le temps ».</strong> C’est la question qui commande : bouger, ou pas. « Côte à côte » aide ensuite à choisir entre les formations, si vous décidez de bouger.</div>' +
      (dejaSuperpo && dejaFrise
        ? '<p class="mt-3"><button type="button" class="btn btn-primary" data-cp-angle-vers="7">Continuer &#8594;</button></p>'
        : '') +
      '</div>';
  }
  function ecran4Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    racine.querySelectorAll('[data-cp-angle-vers]').forEach(function (el) {
      el.addEventListener('click', function () { afficherEcran(parseInt(this.dataset.cpAngleVers, 10)); });
    });
  }

  // ------------------------------------------------------------------
  // ECRAN 5 -- Superposer (construit a partir des donnees de collecte)
  // ------------------------------------------------------------------
  // Une dimension est affichee : par defaut les cinq habituelles ; la personne peut en retirer, ou en ajouter parmi les autres (etat.dimensionsChoisies).
  function ecran5DimensionAffichee(dim) {
    return etat.dimensionsChoisies ? etat.dimensionsChoisies.indexOf(dim.element) !== -1 : !dim.optionnelle;
  }
  function ecran5DonneesToutes() {
    var pistes = ecran2PistesReelles().filter(function (p) {
      return p.etiquette === 'metier' || p.etiquette === 'formation';
    });
    var appariement = comparerApparierDossiers(pistes, etat.dossiersCollecte && etat.dossiersCollecte.pistes);
    return COMPARER_DIMENSIONS_REGLETTE.map(function (dim) {
      var valeurs = pistes.map(function (p) {
        var dossier = appariement[p.id];
        var ligne = dossier && (dossier.a_verifier || []).filter(function (l) {
          return l.element === dim.element;
        })[0];
        var nb = ligne ? comparerExtraireNombres(ligne.valeur) : null;
        if (nb && dim.type !== 'texte' && comparerUniteIncoherente(ligne)) { nb = null; }
        var ajoute = false;
        // Valeur en mots que l'application n'a pas su placer (« gratuit », « environ trois ans ») : si l'assistant l'a chiffree (ecran « Compléter la comparaison »), on la place.
        // On ne remplace jamais une valeur deja placee, et on n'invente rien : sans reponse lisible de l'assistant, la valeur reste ecrite en texte.
        if (ligne && ligne.valeur && !nb && dim.type !== 'texte') {
          var aff = comparerValeurAffinee(etat.superpositionAffinee, dim.element, p.nom);
          if (aff) {
            ligne = { element: ligne.element, valeur: aff.valeur, unite: aff.unite || ligne.unite, portee: aff.portee || ligne.portee,
              source: (aff.source && aff.source.nom) ? aff.source : ligne.source, date_info: aff.date_info || ligne.date_info };
            nb = aff.nb; ajoute = true;
          }
        }
        return {
          piste: p, ligne: ligne || null, nb: nb, ajoute: ajoute,
          texte: ligne ? comparerFormaterValeur(ligne) : null
        };
      });
      var avecNb = valeurs.filter(function (v) { return v.nb; });
      var borneMin = 0, borneMax = 1;
      if (avecNb.length) {
        var lo = Math.min.apply(null, avecNb.map(function (v) { return v.nb.min; }));
        var hi = Math.max.apply(null, avecNb.map(function (v) { return v.nb.max; }));
        var span = hi - lo;
        var marge = span > 0 ? span * 0.2 : Math.max(hi * 0.1, 1);
        // Echelle depuis 0 seulement si les valeurs sont proches de 0.
        borneMin = (lo <= hi * 0.4) ? 0 : Math.max(0, lo - marge);
        borneMax = hi + marge;
      }
      return { dim: dim, valeurs: valeurs, avecNb: avecNb.length, borneMin: borneMin, borneMax: borneMax };
    }).filter(function (d) {
      // On garde une dimension si au moins une piste a une valeur (chiffree ou texte).
      return d.valeurs.some(function (v) { return v.texte; });
    });
  }
  function ecran5Donnees() {
    return ecran5DonneesToutes().filter(function (d) { return ecran5DimensionAffichee(d.dim); });
  }
  // « Ce que je compare » : une case par dimension pour laquelle des informations ont ete trouvees.
  function ecran5ChoixDimensionsHTML() {
    var toutes = ecran5DonneesToutes();
    if (toutes.length < 2) { return ''; }
    return '<div class="cp-choix-dim"><p class="cp-choix-dim-titre">Ce que je compare</p>' +
      '<p class="preparer-detail" style="margin:0 0 .4rem;">Cochez les lignes qui comptent pour vous. Les informations viennent de la recherche déjà faite.</p>' +
      '<div class="cp-choix-dim-liste">' + toutes.map(function (d) {
        return '<label class="cp-choix-dim-ligne"><input type="checkbox" data-cp-dim="' + echapperAttribut(d.dim.element) + '"' + (ecran5DimensionAffichee(d.dim) ? ' checked' : '') + '> ' + echapperTexte(d.dim.label) + '</label>';
      }).join('') + '</div></div>';
  }

  function ecran5RegletteHTML(d) {
    var etendue = d.borneMax - d.borneMin || 1;
    var reperes = d.valeurs.filter(function (v) { return v.nb; }).map(function (v, i) {
      var centre = (v.nb.min + v.nb.max) / 2;
      var pct = Math.max(8, Math.min(92, ((centre - d.borneMin) / etendue) * 100));
      return '<div class="cp-repere" style="left:' + pct.toFixed(1) + '%;bottom:' + (i % 2 ? '-2.6rem' : '1.4rem') + ';">' +
        '<div class="cp-repere-lbl" style="color:' + echapperAttribut(v.piste.couleur) + ';">' + echapperTexte(v.piste.nom) + '</div>' +
        '<div class="cp-repere-pt" style="background:' + echapperAttribut(v.piste.couleur) + ';"></div>' +
        '<div class="cp-repere-val">' + echapperTexte(v.texte) + '</div></div>';
    }).join('');
    // Un seul repere : les bornes ne sont que des marges autour de lui (« 11 » et « 13 » pour 12 mois), elles ne disent rien : on ne les affiche pas.
    var track = '<div class="cp-reglette">' +
      (d.avecNb < 2 ? '' : '<div class="cp-grad" style="left:1%"><span>' + Math.round(d.borneMin) + '</span></div>' +
        '<div class="cp-grad" style="left:99%"><span>' + Math.round(d.borneMax) + '</span></div>') +
      reperes + '</div>';

    var absentes = d.valeurs.filter(function (v) { return !v.texte; }).map(function (v) { return v.piste.nom; });
    var nonChiffrees = d.valeurs.filter(function (v) { return v.texte && !v.nb; });
    var srcs = d.valeurs.filter(function (v) { return v.ligne && v.ligne.source && v.ligne.source.nom; });

    var q = d.dim.question;
    var chiffrees = d.valeurs.filter(function (v) { return v.nb; });
    var memesValeurs = chiffrees.length > 1 && chiffrees.every(function (v) { return v.nb.min === chiffrees[0].nb.min && v.nb.max === chiffrees[0].nb.max; });
    if (memesValeurs) {
      // Pas d'écart à commenter quand les pistes affichent la même valeur.
      q = 'Sur ce point, vos pistes affichent la même valeur : vous convient-elle ?';
    } else if (d.avecNb < 2) {
      q = 'Sur ce point, la dimension ne distingue pas vos pistes (une seule valeur chiffrée). ' + q;
    }

    return '<div class="cp-dim-bloc">' +
      '<p class="cp-dim-titre">' + echapperTexte(d.dim.label) + (d.dim.unite ? ' (' + d.dim.unite + ')' : '') + '</p>' +
      (d.avecNb ? track : (d.dim.type === 'texte' ? '' : '<p class="preparer-detail">Aucune valeur chiffrée à placer sur une échelle.</p>')) +
      nonChiffrees.map(function (v) {
        return '<p class="preparer-detail" style="margin:.2rem 0 0;">' + echapperTexte(v.piste.nom) + ' : ' + echapperTexte(v.texte) + '</p>';
      }).join('') +
      (absentes.length ? '<p class="srcline manque" style="margin:.2rem 0 0;">Non trouvé pour : ' + echapperTexte(absentes.join(', ')) + '.</p>' : '') +
      '<p class="cp-dim-question">' + echapperTexte(q) + '</p>' +
      (srcs.length ? '<p class="srcline">' + srcs.map(function (v) {
        return echapperTexte(v.piste.nom + ' : ' + v.ligne.source.nom + (v.ligne.date_info ? ' (' + v.ligne.date_info + ')' : ''));
      }).join(' ; ') + '</p>' : '') +
      '</div>';
  }

  // Valeurs en mots que l'application n'a pas su placer sur une echelle (« gratuit », « environ trois ans ») : [{ dim, piste, texte }].
  function ecran5ValeursNonPlacees() {
    var res = [];
    ecran5Donnees().forEach(function (d) {
      if (d.dim.type === 'texte') { return; }
      d.valeurs.forEach(function (v) { if (v.ligne && v.ligne.valeur && !v.nb) { res.push({ dim: d.dim, piste: v.piste, texte: v.ligne.valeur }); } });
    });
    return res;
  }
  // Valeurs que l'assistant vient de chiffrer : [{ dim, piste, texte }].
  function ecran5ValeursAjoutees() {
    var res = [];
    ecran5Donnees().forEach(function (d) {
      d.valeurs.forEach(function (v) { if (v.ajoute) { res.push({ dim: d.dim, piste: v.piste, texte: v.texte }); } });
    });
    return res;
  }
  function ecran5Etape() { return etat.superpoEtape || 'comparaison'; }
  // On ne propose de completer qu'une fois, et seulement si le texte a envoyer peut etre prepare.
  function ecran5PeutProposerAffinage() {
    return !etat.superpositionAffinee && ecran5ValeursNonPlacees().length > 0 && !!ecran5TextePromptSuperpo();
  }

  // Etape B (decision) : dit precisement ce qui manque. C'est ICI que la personne decide : le bouton du bas la mene vers l'assistant, « Continuer sans compléter » saute l'etape.
  function ecran5DecisionHTML() {
    var manque = ecran5ValeursNonPlacees();
    var n = manque.length, un = (n === 1);
    return '<div class="bilan-preparer"><div class="cv-section">' +
      '<h4>&#128207; ' + (un ? 'Une information à placer sur l’échelle' : n + ' informations à placer sur les échelles') + '</h4>' +
      '<p class="mb-1">' + (un ? 'Pour cette information, l’application n’a pas trouvé de chiffre à placer :' : 'Pour ces ' + n + ' informations, l’application n’a pas trouvé de chiffre à placer :') + '</p>' +
      '<ul class="cp-liste-a-placer">' + manque.map(function (m) {
        return '<li><strong>' + echapperTexte(m.dim.label) + '</strong>, ' + echapperTexte(m.piste.nom) + ' : « ' + echapperTexte(m.texte) + ' »</li>';
      }).join('') + '</ul>' +
      '<p class="mb-0">Un assistant peut ' + (un ? 'la transformer en chiffre' : 'les transformer en chiffres') + ' (par exemple « gratuit » devient 0 €). ' +
      (un ? 'La piste concernée apparaîtra alors sur l’échelle.' : 'Les pistes concernées apparaîtront alors sur les échelles.') +
      ' Il ne fait aucune recherche : il relit seulement ce qui a déjà été trouvé. Cela demande d’ouvrir un assistant, puis de coller sa réponse ici.</p></div>' +
      '<div class="cp-info-encart mt-3"><strong>Si vous continuez sans compléter</strong>, rien n’est perdu et rien n’est faux. ' +
      (un ? 'Cette information reste écrite sous l’échelle, avec sa source. Elle n’a simplement pas de point sur l’échelle : cette ligne se lit un peu moins d’un coup d’œil.'
          : 'Ces informations restent écrites sous les échelles, avec leur source. Elles n’ont simplement pas de point sur l’échelle : ces lignes se lisent un peu moins d’un coup d’œil.') +
      ' Si vous avez déjà les informations qu’il vous faut, vous pouvez continuer tranquillement.</div>' +
      '<div class="text-center mt-3"><button type="button" class="btn btn-outline-primary" id="btnCpSuperpoSansCompleter">Continuer sans compléter</button></div></div>';
  }

  // Etape « Compléter » : choix de l'assistant, attente chez l'assistant, collage de la reponse (brique commune d'envoi). On n'y arrive que parce que la personne a decide de completer.
  function ecran5AffinageHTML() {
    var manque = ecran5ValeursNonPlacees();
    var rappel = manque.length
      ? '<p class="preparer-detail" style="margin:0 0 .6rem;">À transformer en chiffres : ' + manque.map(function (m) { return echapperTexte(m.dim.label) + ' (' + echapperTexte(m.piste.nom) + ')'; }).join(' ; ') + '.</p>'
      : '';
    return '<div class="bilan-preparer">' + rappel + envoiIAHTML('superpo') + '</div>';
  }

  // Comparaison completee : ce que l'assistant vient de placer (ou, s'il n'a rien pu placer, une phrase honnete), au-dessus de la comparaison.
  function ecran5MiseAJourHTML() {
    var ajoutees = ecran5ValeursAjoutees();
    var restantes = ecran5ValeursNonPlacees().length;
    var total = ajoutees.length + restantes;
    var titre, apres = '';
    if (!ajoutees.length) {
      titre = '&#8505;&#65039; L’assistant n’a pas pu placer ' + (total > 1 ? 'ces informations' : 'cette information');
      apres = '<p class="mb-0">Rien n’est perdu : ' + (total > 1 ? 'elles restent écrites' : 'elle reste écrite') + ' sous ' + (total > 1 ? 'les échelles' : 'l’échelle') + ', avec leur source.</p>';
    } else if (!restantes) {
      titre = '&#9989; ' + (total === 1 ? 'L’information est maintenant placée sur l’échelle' : 'Les ' + total + ' informations sont maintenant placées sur les échelles');
    } else {
      titre = '&#9989; ' + ajoutees.length + ' information' + (ajoutees.length > 1 ? 's sont maintenant placées' : ' est maintenant placée') + ' sur ' + total;
      apres = '<p class="mb-0 mt-1">Les autres restent écrites sous les échelles, avec leur source.</p>';
    }
    return '<div class="cv-section"><h4>' + titre + '</h4>' +
      (ajoutees.length ? '<ul class="cp-liste-a-placer mb-0">' + ajoutees.map(function (v) {
        return '<li><span class="cp-ajoute">Ajouté</span> : ' + echapperTexte(v.dim.label) + ', ' + echapperTexte(v.piste.nom) + ' : ' + echapperTexte(v.texte) + '</li>';
      }).join('') + '</ul>' : '') + apres + '</div>';
  }

  function ecran5HTML() {
    var etape = ecran5Etape();
    var pistesSuperpo = ecran2PistesReelles().filter(function (p) { return p.etiquette === 'metier' || p.etiquette === 'formation'; });
    if (etat.anglesVus.indexOf('superposition') < 0) { etat.anglesVus.push('superposition'); }
    if (etape === 'decision') { return ecran5DecisionHTML(); }
    if (etape === 'affinage') { return ecran5AffinageHTML(); }

    var donnees = ecran5Donnees();
    var corps = ecran5ChoixDimensionsHTML() + (donnees.length
      ? donnees.map(ecran5RegletteHTML).join('')
      : '<p class="preparer-detail">Aucune donnée chiffrée à superposer pour l’instant. Les fiches (écran précédent) gardent le détail.</p>');

    // Phrase qui prepare la suite : le bouton du bas continue, il ne demande pas de choisir (la decision se prend sur l'ecran suivant).
    var nbManque = (etape === 'comparaison' && ecran5PeutProposerAffinage()) ? ecran5ValeursNonPlacees().length : 0;
    var prepare = nbManque
      ? '<div class="cp-info-encart"><strong>&#128207; ' + (nbManque === 1 ? 'Une information n’a pas pu être placée sur l’échelle.' : nbManque + ' informations n’ont pas pu être placées sur les échelles.') + '</strong> L’étape suivante vous aide à ' + (nbManque === 1 ? 'la' : 'les') + ' compléter.</div>'
      : '';

    return '<div class="bilan-preparer">' +
      (etape === 'miseajour' ? ecran5MiseAJourHTML() : '') +
      '<p class="text-muted small" style="margin-bottom:.6rem;">Une dimension à la fois, les pistes sur la même échelle, chacune dans sa couleur. Une valeur plus courte, moins chère ou plus élevée n’est pas « meilleure ».</p>' +
      ecranLegendePistes(pistesSuperpo) +
      corps +
      '<div class="cp-info-encart">Les dimensions sans chiffre comparable (activités, conditions de travail, ce que ça implique) ne sont pas superposées : elles restent dans les fiches. Aucun total, aucune note.</div>' +
      prepare +
      (etat.formeComparaison === 'mixte'
        ? '<div class="cp-info-encart"><strong>&#128260; Il reste l’autre angle.</strong> Pour savoir si bouger vaut le coup, regardez « dans le temps ».' +
          ' <button type="button" class="btn btn-primary btn-sm" data-cp-angle-vers="6">Regarder « dans le temps » &#8594;</button>' +
          ' <button type="button" class="btn btn-outline-secondary btn-sm" data-cp-angle-vers="4">Retour à la carte des angles</button></div>'
        : '') +
      '</div>';
  }

  function ecran5TextePromptSuperpo() {
    var brut = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges)
      ? promptsExternesCharges['comparer-meme-categorie'] : null;
    if (!brut || !etat.dossiersCollecte) { return null; }
    var pistesSuperpo = ecran2PistesReelles().filter(function (p) { return p.etiquette === 'metier' || p.etiquette === 'formation'; });
    var appariement = comparerApparierDossiers(pistesSuperpo, etat.dossiersCollecte.pistes);
    var dossiersLegers = pistesSuperpo.map(function (p) {
      var d = appariement[p.id];
      return { nom: p.nom, lignes_a_chiffrer: comparerLignesAChiffrer(d && d.a_verifier) };
    }).filter(function (p) { return p.lignes_a_chiffrer.length > 0; });
    if (!dossiersLegers.length) { return null; }
    var valeurs = { DOSSIERS: JSON.stringify(dossiersLegers, null, 1) };
    return (typeof bilanResoudrePlaceholders === 'function')
      ? bilanResoudrePlaceholders(brut, valeurs).texte
      : brut.replace(/\{DOSSIERS\}/g, valeurs.DOSSIERS);
  }

  function ecran5Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    racine.querySelectorAll('[data-cp-angle-vers]').forEach(function (el) {
      el.addEventListener('click', function () { afficherEcran(parseInt(this.dataset.cpAngleVers, 10)); });
    });
    // « Ce que je compare » : cocher ou decocher une ligne (la selection de depart = les cinq lignes habituelles).
    racine.querySelectorAll('[data-cp-dim]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        if (!etat.dimensionsChoisies) {
          etat.dimensionsChoisies = COMPARER_DIMENSIONS_REGLETTE.filter(function (d) { return !d.optionnelle; }).map(function (d) { return d.element; });
        }
        var el = this.getAttribute('data-cp-dim'), i = etat.dimensionsChoisies.indexOf(el);
        if (this.checked && i === -1) { etat.dimensionsChoisies.push(el); }
        if (!this.checked && i !== -1) { etat.dimensionsChoisies.splice(i, 1); }
        _comparerTrack('comparer_dimensions_choisies', { nombre: etat.dimensionsChoisies.length });
        afficherEcran(5);
      });
    });
    envoiIABrancher('superpo');
    // « Continuer sans compléter » : on passe a la suite du module ; en revenant, on retrouve cet ecran de decision.
    var sansCompleter = racine.querySelector('#btnCpSuperpoSansCompleter');
    if (sansCompleter) { sansCompleter.addEventListener('click', function () { afficherEcran(_ecranSuivant(5)); }); }
  }

  function ecran5TraiterAffinage(texte) {
    // TACHE (audit de stabilisation, 2026-09-13, finding 1) : un succes ne donnait auparavant AUCUN retour visible ; le message de confirmation
    // est desormais affiche dans le bloc (« Reponse prise en compte, merci »).
    var obj = ecran5LireAffinage(texte);
    if (obj) {
      etat.superpositionAffinee = obj;
      etat.superpositionAffineeErreur = '';
      etat.superpoEtape = 'miseajour';
    } else {
      etat.superpositionAffineeErreur = 'La réponse n’a pas pu être lue. L’affichage automatique reste valable.';
    }
    afficherEcran(5);
  }
  // Lecture pure de la reponse d'affinage (utilisee par la verification de la fenetre de collage ET par le traitement) : l'objet, ou null.
  function ecran5LireAffinage(texte) {
    try {
      var t = String(texte); var a = t.indexOf('{'); var b = t.lastIndexOf('}');
      var obj = _comparerLireJSON(t.slice(a, b + 1), t);
      return (obj && Array.isArray(obj.dimensions)) ? obj : null;
    } catch (e) { return null; }
  }

  // ------------------------------------------------------------------
  // ECRAN 6 -- Dans le temps (frise, aller-retour du prompt 3)
  // ------------------------------------------------------------------
  function ecran6Colonnes() {
    var reelles = ecran2PistesReelles();
    var situations = reelles.filter(function (p) { return p.etiquette === 'situation'; });
    var departs = reelles.filter(function (p) { return p.etiquette === 'metier' || p.etiquette === 'formation'; });
    // Frise pure (que des situations) : toutes en colonnes, la premiere sert de repere.
    if (!departs.length) {
      return situations.map(function (p, i) { return { piste: p, role: i === 0 ? 'repere' : 'depart' }; });
    }
    return situations.map(function (p) { return { piste: p, role: 'repere' }; })
      .concat(departs.map(function (p) { return { piste: p, role: 'depart' }; }));
  }

  function ecran6TextePromptFrise() {
    var brut = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges)
      ? promptsExternesCharges['comparer-situations'] : null;
    if (!brut) { return null; }
    var valeurs = ecran6Valeurs();
    return (typeof bilanResoudrePlaceholders === 'function')
      ? bilanResoudrePlaceholders(brut, valeurs).texte
      : brut.replace(/\{([A-Z_]+)\}/g, function (m, k) { return valeurs[k] != null ? valeurs[k] : m; });
  }

  function ecran6Valeurs() {
    var cols = ecran6Colonnes();
    var colonnesTxt = cols.map(function (c) {
      return '- ' + c.piste.nom + ' (' + (c.role === 'repere' ? 'repère' : 'départ') + ')';
    }).join('\n');
    var appariement = comparerApparierDossiers(cols.map(function (c) { return c.piste; }), etat.dossiersCollecte && etat.dossiersCollecte.pistes);
    var dossiersLegers = cols.map(function (c) {
      var d = appariement[c.piste.id];
      return { nom: c.piste.nom, a_verifier: (d && d.a_verifier) || [] };
    });
    return {
      COLONNES: colonnesTxt,
      DOSSIERS: JSON.stringify(dossiersLegers, null, 1),
      PRECISIONS: ecran2PrecisionsTexte(),
      ECHEANCE: 'aucune échéance précisée',
      HANDICAP: ecran2HandicapTexte()
    };
  }

  function ecran6TraiterCollage(texte) {
    var res = comparerParserFrise(texte);
    if (res.erreur) { etat.friseErreur = res.erreur; afficherEcran(6); return; }
    _comparerTrack('comparer_reponse_collee', { type: 'frise' });
    envoiIANoterRecue('frise');
    etat.friseBrut = texte;
    etat.frise = res;
    etat.friseErreur = '';
    afficherEcran(6);
  }

  function ecran6FriseHTML() {
    var cols = ecran6Colonnes();
    var parNom = {};
    var norm = (typeof normaliserTexte === 'function') ? normaliserTexte : function (s) { return String(s).toLowerCase(); };
    cols.forEach(function (c) { parNom[norm(c.piste.nom)] = c.piste; });
    function couleurDe(nom) {
      var cible = norm(nom);
      var cle = Object.keys(parNom).filter(function (k) { return k === cible || k.indexOf(cible) >= 0 || cible.indexOf(k) >= 0; })[0];
      return cle ? parNom[cle].couleur : 'var(--text-muted)';
    }
    var colonnes = (etat.frise.colonnes || []).slice();
    colonnes.sort(function (x, y) { return (x.role === 'repere' ? 0 : 1) - (y.role === 'repere' ? 0 : 1); });

    function rang(cle, libelleMoment) {
      return '<div class="cp-frise-rang"><div class="cp-frise-moment">' + libelleMoment + '</div>' +
        '<div class="cp-frise-cells">' + colonnes.map(function (c) {
          return '<div class="cp-frise-cell" style="border-left-color:' + echapperAttribut(couleurDe(c.nom)) + ';">' +
            '<b style="color:' + echapperAttribut(couleurDe(c.nom)) + ';">' + echapperTexte(c.nom) + '</b> : ' +
            echapperTexte(c[cle] || 'à préparer avec le conseiller') + '</div>';
        }).join('') + '</div></div>';
    }

    var conditions = (etat.frise.conditions_a_reunir || []).concat(etat.frise.impact_sur_les_droits || []);
    var condHTML = conditions.length
      ? '<div class="cp-section"><h3>Conditions à réunir, effet sur vos droits</h3><ul class="verif-liste">' +
        conditions.map(function (c) {
          return '<li>' + echapperTexte(c.libelle) + (c.regle ? ' - ' + echapperTexte(c.regle) : '') +
            (c.source && c.source.nom
              ? '<span class="srcline"><strong>Source :</strong> ' + echapperTexte(c.source.nom) + (c.date_info ? ' · ' + echapperTexte(String(c.date_info)) : '') + '</span>'
              : '<span class="srcline manque"><strong>À vérifier</strong> avec le conseiller</span>') + '</li>';
        }).join('') + '</ul></div>'
      : '';

    return '<div class="cp-frise">' + rang('aujourdhui', 'Aujourd’hui') + rang('pendant', 'Pendant') + rang('apres', 'Après') + '</div>' +
      '<div class="cp-info-encart"><strong>Vient de :</strong> la réponse de l’assistant à la demande « dans le temps ». Une colonne par piste, jamais fusionnées, aucune n’est présentée comme préférable.</div>' +
      condHTML +
      (etat.frise.incertitudes && etat.frise.incertitudes.length
        ? '<p class="srcline manque">À vérifier : ' + etat.frise.incertitudes.map(echapperTexte).join(' ; ') + '</p>' : '') +
      '<div class="cp-info-encart"><strong>L’application ne dit jamais</strong> « partez » ni « restez ». Elle pose les conditions, les échéances et les questions à préparer avec un conseiller.</div>';
  }

  function ecran6HTML() {
    if (etat.anglesVus.indexOf('frise') < 0) { etat.anglesVus.push('frise'); }
    var cols = ecran6Colonnes();
    var legendeHTML = '<div class="cp-legende"><span class="cp-legende-titre">Vos pistes</span>' +
      cols.map(function (c) {
        return '<span class="cp-legende-piste"><span class="cp-pastille" style="background:' + echapperAttribut(c.piste.couleur) + ';"></span>' +
          (c.role === 'repere' ? 'Repère : ' : 'Départ : ') + echapperTexte(c.piste.nom) + '</span>';
      }).join('') + '</div>';

    var corps;
    if (envoiIANouvelle('frise')) {
      corps = envoiIAHTMLNouvelle('frise');
    } else if (etat.frise) {
      var situationFrise = envoiIASituation('frise');
      corps = htmlRetourReponseResultat(situationFrise) + ecran6FriseHTML() +
        (situationFrise === 'la' ? htmlBoutonNouvelleDemande() : '');
    } else if (etat.friseSansAssistant) {
      corps = '<div class="cp-info-encart">Sans assistant : voici les colonnes, à remplir avec votre conseiller.</div>' +
        '<div class="cp-frise"><div class="cp-frise-rang"><div class="cp-frise-moment">Aujourd’hui / Pendant / Après</div>' +
        '<div class="cp-frise-cells">' + cols.map(function (c) {
          return '<div class="cp-frise-cell" style="border-left-color:' + echapperAttribut(c.piste.couleur) + ';"><b>' +
            echapperTexte(c.piste.nom) + '</b> : à préparer avec le conseiller</div>';
        }).join('') + '</div></div></div>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm mt-2" data-cp-frise-reprendre>Finalement, coller une réponse d’assistant</button>';
    } else {
      corps = envoiIAHTML('frise') +
        '<p class="preparer-detail mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" data-cp-frise-sans-assistant>Je n’ai pas d’assistant en ligne</button></p>';
    }

    return '<div class="bilan-preparer">' +
      '<p class="text-muted small" style="margin-bottom:.6rem;">Ces pistes ne se mettent pas sur une échelle : la comparaison regarde ce que chacune change <strong>mois après mois</strong>. La colonne « repère » sert de point de comparaison.</p>' +
      legendeHTML + corps +
      (etat.formeComparaison === 'mixte'
        ? '<div class="cp-info-encart"><strong>&#128209; Il reste l’autre angle.</strong> Pour départager vos formations sur les chiffres, regardez-les « côte à côte ».' +
          ' <button type="button" class="btn btn-primary btn-sm" data-cp-angle-vers="5">Regarder « côte à côte » &#8594;</button>' +
          ' <button type="button" class="btn btn-outline-secondary btn-sm" data-cp-angle-vers="4">Retour à la carte des angles</button></div>'
        : '') +
      '</div>';
  }

  function ecran6PeutContinuer() { return !!etat.frise || etat.friseSansAssistant; }
  function ecran6RaisonBlocage() {
    return ecran6PeutContinuer() ? '' : 'Collez la réponse de l’assistant, ou choisissez « Je n’ai pas d’assistant en ligne ».';
  }

  function ecran6Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    racine.querySelectorAll('[data-cp-angle-vers]').forEach(function (el) {
      el.addEventListener('click', function () { afficherEcran(parseInt(this.dataset.cpAngleVers, 10)); });
    });
    envoiIABrancher('frise');
    var s = racine.querySelector('[data-cp-frise-sans-assistant]');
    if (s) { s.addEventListener('click', function () { etat.friseSansAssistant = true; afficherEcran(6); }); }
    var rep = racine.querySelector('[data-cp-frise-reprendre]');
    if (rep) { rep.addEventListener('click', function () { etat.friseSansAssistant = false; afficherEcran(6); }); }
  }

  // ------------------------------------------------------------------
  // ECRAN 7 -- Aller plus loin (prompt 4, optionnel)
  // ------------------------------------------------------------------
  function ecran7TextePrompt() {
    var brut = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges)
      ? promptsExternesCharges['comparer-aller-plus-loin'] : null;
    if (!brut) { return null; }
    var valeurs = ecran7Valeurs();
    return (typeof bilanResoudrePlaceholders === 'function')
      ? bilanResoudrePlaceholders(brut, valeurs).texte
      : brut.replace(/\{([A-Z_]+)\}/g, function (m, k) { return valeurs[k] != null ? valeurs[k] : m; });
  }

  function ecran7Valeurs() {
    var pistes = ecran2PistesReelles();
    var appariement = comparerApparierDossiers(pistes, etat.dossiersCollecte && etat.dossiersCollecte.pistes);
    var dossiersLegers = pistes.map(function (p) {
      var d = appariement[p.id];
      return { nom: p.nom, a_verifier: (d && d.a_verifier) || [], durable: (d && d.durable) || {} };
    });
    var rc = (etat.reponses && etat.reponses.blocC) || { criteres: [], contrainte: '' };
    var comparaison = [];
    if (etat.anglesVus.indexOf('superposition') >= 0) { comparaison.push('Superposition faite.'); }
    if (etat.frise) { comparaison.push('Frise dans le temps faite.'); }
    return {
      DOSSIERS: JSON.stringify(dossiersLegers, null, 1),
      COMPARAISON: comparaison.join(' ') || 'Pas encore de vue comparée.',
      CE_QUI_COMPTE: (rc.criteres || []).join(', ') || 'non précisé',
      CONTRAINTES: [rc.contrainte, ecran2PrecisionsTexte()].filter(Boolean).join(' ; '),
      HANDICAP: ecran2HandicapTexte()
    };
  }

  function ecran7TraiterCollage(texte) {
    var res = comparerParserAllerPlusLoin(texte);
    if (res.erreur) { etat.pistesReflexionErreur = res.erreur; afficherEcran(7); return; }
    _comparerTrack('comparer_reponse_collee', { type: 'aller-plus-loin' });
    envoiIANoterRecue('apl');
    etat.pistesReflexionBrut = texte;
    etat.pistesReflexion = res.questions;
    etat.pistesReflexionErreur = '';
    afficherEcran(7);
  }

  function ecran7HTML() {
    var corps;
    if (envoiIANouvelle('apl')) {
      corps = envoiIAHTMLNouvelle('apl');
    } else if (etat.pistesReflexion) {
      var situationApl = envoiIASituation('apl');
      corps = htmlRetourReponseResultat(situationApl) + '<div class="cp-section"><h3>&#128161; Pistes de réflexion</h3><ul>' +
        etat.pistesReflexion.map(function (q) { return '<li>' + echapperTexte(q) + '</li>'; }).join('') +
        '</ul><p class="preparer-detail">Affiché à part, jamais mélangé aux fiches. Aucune n’est un résultat : ce sont des angles à travailler avec un conseiller.</p></div>' +
        (situationApl === 'la' ? htmlBoutonNouvelleDemande() : '');
    } else {
      corps = envoiIAHTML('apl');
    }
    return '<div class="bilan-preparer">' +
      '<p class="text-muted small" style="margin-bottom:.6rem;">Optionnel. Ce texte ouvre des angles que vous n’avez peut-être pas encore vus. Vous pouvez passer directement à la suite.</p>' +
      corps +
      '<p class="mt-3"><button type="button" class="btn btn-outline-secondary btn-sm" data-cp-apl-passer>Passer, aller à « Ce que je retiens »</button></p>' +
      '</div>';
  }

  function ecran7Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    envoiIABrancher('apl');
    var pp = racine.querySelector('[data-cp-apl-passer]');
    if (pp) { pp.addEventListener('click', function () { etat.pistesReflexionSautee = true; afficherEcran(8); }); }
  }

  // ------------------------------------------------------------------
  // ECRAN 8 -- Ce que vous retenez
  // ------------------------------------------------------------------

  // Ce dont la personne aimerait parler avec la personne qui l'accompagne
  // (consigne 617) : tout ce qui reste "a verifier"
  // + conditions + incertitudes + questions conseiller + freins + handicap.
  function ecran8PointsConseiller() {
    var pts = [];
    (etat.dossiersCollecte && etat.dossiersCollecte.pistes || []).forEach(function (p) {
      (p.a_verifier || []).forEach(function (l) {
        if (!l.source || !l.source.nom || l.valeur === null) {
          pts.push((COMPARER_ELEMENT_LABELS[l.element] || l.element) + ' pour « ' + p.nom + ' » : à préciser.');
        }
      });
      // « Coût non trouvé » seul ne dit pas de quelle piste il s'agit ; une remarque commune à plusieurs pistes reste écrite une fois (24/12/2026).
      (p.incertitudes || []).forEach(function (t) {
        var commune = etat.dossiersCollecte.pistes.filter(function (x) { return (x.incertitudes || []).indexOf(t) !== -1; }).length > 1;
        pts.push(commune || !p.nom ? t : p.nom + ' : ' + t);
      });
    });
    if (etat.frise) {
      (etat.frise.conditions_a_reunir || []).forEach(function (c) { pts.push(c.libelle + (c.regle ? ' - ' + c.regle : '')); });
      (etat.frise.impact_sur_les_droits || []).forEach(function (c) { pts.push('Impact sur ' + c.libelle + (c.regle ? ' : ' + c.regle : '')); });
      (etat.frise.questions_conseiller || []).forEach(function (q) { pts.push(q); });
    }
    ecran0bisFreins().forEach(function (p) {
      var code = comparerNomVersCodeFrein(p.nom);
      pts.push('Frein « ' + p.nom + ' »' + (code ? ' : voir les ressources du répertoire de l’application' : ' : à noter'));
    });
    if (etat.handicap === 'rqth') {
      pts.push('Handicap : aménagements possibles, formation accessible, aides AGEFIPH. Interlocuteurs : Cap emploi, MDPH du département.');
    }
    // Dedoublonnage grossier.
    var vus = {};
    return pts.filter(function (t) { t = t.trim(); if (!t || vus[t]) { return false; } vus[t] = true; return true; });
  }

  function ecran8TableauSourcesHTML() {
    var lignes = [];
    (etat.dossiersCollecte && etat.dossiersCollecte.pistes || []).forEach(function (p) {
      (p.a_verifier || []).forEach(function (l) {
        lignes.push({
          info: (COMPARER_ELEMENT_LABELS[l.element] || l.element) + ' - ' + p.nom,
          rapporte: comparerFormaterValeur(l),
          source: (l.source && l.source.nom)
            ? l.source.nom + (l.portee ? ' · ' + l.portee : '') + ' · ' + (l.date_info || 'date non affichée')
            : 'aucune source'
        });
      });
    });
    if (!lignes.length) { return ''; }
    return '<div class="cp-section"><h3>&#128209; Sources des informations</h3>' +
      '<p class="preparer-detail" style="margin-top:0;">Chaque information rapportée, avec sa source, sa portée et sa date. Incluse dans le récapitulatif à copier pour votre conseiller. Les lignes « aucune source » sont à vérifier en priorité.</p>' +
      '<div style="overflow-x:auto;"><table class="cp-src-tableau"><thead><tr><th>Information</th><th>Ce qui a été rapporté</th><th>Source, portée, date</th></tr></thead><tbody>' +
      lignes.map(function (l) {
        return '<tr><td>' + echapperTexte(l.info) + '</td><td>' + echapperTexte(l.rapporte) + '</td><td>' + echapperTexte(l.source) + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function ecran8RecapTexte() {
    var lignes = ['COMPARER MES PISTES - récapitulatif pour un échange avec un conseiller', ''];
    lignes.push('Pistes : ' + ecran2PistesReelles().map(function (p) { return p.nom; }).join(' ; '));
    var s = COMPARER_SITUATIONS.filter(function (o) { return o.id === etat.situation; })[0];
    if (s) { lignes.push('Situation : ' + s.libelle); }
    var rc = (etat.reponses && etat.reponses.blocC) || {};
    if (rc.criteres && rc.criteres.length) { lignes.push('Ce qui compte : ' + rc.criteres.join(', ')); }
    if (rc.contrainte) { lignes.push('Contrainte à ne pas oublier : ' + rc.contrainte); }
    if (etat.retenirTexte) { lignes.push('', 'Ce que je retiens :', etat.retenirTexte); }
    lignes.push('', 'Ce dont j’aimerais parler avec la personne qui m’accompagne :');
    ecran8PointsConseiller().forEach(function (t) { lignes.push('- ' + t); });
    var srcLignes = [];
    (etat.dossiersCollecte && etat.dossiersCollecte.pistes || []).forEach(function (p) {
      (p.a_verifier || []).forEach(function (l) {
        srcLignes.push('- ' + (COMPARER_ELEMENT_LABELS[l.element] || l.element) + ' (' + p.nom + ') : ' +
          comparerFormaterValeur(l) + ' [' + ((l.source && l.source.nom) ? l.source.nom + (l.date_info ? ', ' + l.date_info : '') : 'aucune source') + ']');
      });
    });
    if (srcLignes.length) { lignes.push('', 'Sources :'); srcLignes.forEach(function (t) { lignes.push(t); }); }
    lignes.push('', 'Ces informations servent à préparer un échange avec un conseiller et peuvent évoluer.');
    return lignes.join('\n');
  }

  function ecran8HTML() {
    var pistes = ecran2PistesReelles();
    var attirance = pistes.filter(function (p) { return p.source === 'nommee' && p.extrait; })[0];
    var pts = ecran8PointsConseiller();

    return '<div class="bilan-preparer">' +
      ecranLegendePistes(pistes) +
      (attirance
        ? '<div class="cp-info-encart"><strong>&#128278; Ce que vous aviez dit vous attirer</strong><br>' +
          echapperTexte(attirance.nom) + ' : « ' + echapperTexte(attirance.extrait) + ' »' +
          '<span class="preparer-detail" style="display:block;">Rappelé depuis « Je nomme mes pistes ». Non modifiable ici.</span></div>'
        : '') +
      '<div class="cp-section"><h3>Ce qui vous attire, ce qui vous inquiète, ce que vous voulez approfondir</h3>' +
      '<textarea class="form-control form-control-sm" rows="3" data-cp-retenir placeholder="Écrivez librement...">' + echapperTexte(etat.retenirTexte || '') + '</textarea></div>' +
      '<div class="cp-section"><h3>Ce dont j’aimerais parler avec la personne qui m’accompagne</h3>' +
      (pts.length
        ? '<ul>' + pts.map(function (t) { return '<li>' + echapperTexte(t) + '</li>'; }).join('') + '</ul>'
        : '<p class="preparer-detail">Rien d’automatique à lister : préparez vos propres questions ci-dessus.</p>') +
      '</div>' +
      ecran8TableauSourcesHTML() +
      '<div class="cp-section"><h3>&#9875;&#65039; Garder une piste à approfondir</h3>' +
      '<p class="preparer-detail" style="margin-top:0;">Jamais « piste choisie ». Vous pouvez la garder dans Mes Repères, et copier le récapitulatif pour votre rendez-vous.</p>' +
      '<div class="d-flex gap-2 flex-wrap align-items-center">' +
      (typeof reperesBoutonAncre === 'function' && pistes[0]
        ? reperesBoutonAncre({ libelle: 'Piste à approfondir : ' + pistes.map(function (p) { return p.nom; }).join(' / ') })
        : '') +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cp-copier-recap>&#128203; Copier le récapitulatif</button>' +
      '</div></div>' +
      '<p class="text-center preparer-detail" style="border-top:1px solid var(--border);padding-top:1rem;margin-top:1.2rem;">APP part de ce que vous apportez, vous aide à prendre du recul, et vous laisse toujours la décision.</p>' +
      '<p class="text-center mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" data-cp-recommencer>Recommencer avec d’autres pistes</button></p>' +
      '</div>';
  }

  function ecran8Brancher() {
    var racine = document.getElementById('contenuEcranComparer');
    if (!racine) { return; }
    var ta = racine.querySelector('[data-cp-retenir]');
    if (ta) { ta.addEventListener('input', function () { etat.retenirTexte = this.value; }); }
    if (typeof reperesBrancherBoutonAncre === 'function') { reperesBrancherBoutonAncre(); }
    var cp = racine.querySelector('[data-cp-copier-recap]');
    if (cp) {
      cp.addEventListener('click', function () {
        _comparerTrack('comparer_recap_copie');
        var txt = ecran8RecapTexte();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { cp.textContent = '✓ Récapitulatif copié'; }, function () {});
        }
      });
    }
    var rc = racine.querySelector('[data-cp-recommencer]');
    if (rc && typeof confirmerAction === 'function') {
      rc.addEventListener('click', function () {
        confirmerAction('Recommencer', 'Repartir de zéro avec d’autres pistes ? Ce qui n’est pas gardé dans Mes Repères sera perdu.', 'Recommencer', 'btn-danger', function () {
          comparerReinitialiser();
          ouvrirComparerPistes();
        });
      });
    } else if (rc) {
      rc.addEventListener('click', function () { comparerReinitialiser(); ouvrirComparerPistes(); });
    }
  }

  // Routage logique entre les ecrans de comparaison (3 -> 4/5/6 -> 7).
  function ecranSuivantLogique(e) {
    var f = etat.formeComparaison;
    if (e === 3) { return (f === 'mixte') ? 4 : (f === 'frise') ? 6 : 5; }
    if (e === 4) { return 6; } // aiguillage : angle conseille = dans le temps
    if (e === 5 || e === 6) {
      if (f === 'mixte') {
        var autre = (e === 5) ? 'frise' : 'superposition';
        if (etat.anglesVus.indexOf(autre) < 0) { return (e === 5) ? 6 : 5; }
      }
      return 7;
    }
    return Math.min(8, e + 1);
  }
  function ecranPrecedentLogique(e) {
    var f = etat.formeComparaison;
    if (e === 7) { return (f === 'mixte') ? 4 : (f === 'frise') ? 6 : 5; }
    if (e === 5 || e === 6) { return (f === 'mixte') ? 4 : 3; }
    if (e === 4) { return 3; }
    return Math.max(0, e - 1);
  }

  // ------------------------------------------------------------------
  // Chrome commun + dispatch par ecran
  // ------------------------------------------------------------------
  function contenuEcran(ecran) {
    if (ecran === 0) { return ecran0HTML(); }
    if (ecran === 1) { return ecran0bisHTML(); }
    if (ecran === 2) { return ecran2HTML(); }
    if (ecran === 3) { return ecran3HTML(); }
    if (ecran === 4) { return ecran4HTML(); }
    if (ecran === 5) { return ecran5HTML(); }
    if (ecran === 6) { return ecran6HTML(); }
    if (ecran === 7) { return ecran7HTML(); }
    if (ecran === 8) { return ecran8HTML(); }
    return '';
  }
  function brancherEcran(ecran) {
    if (ecran === 0) { ecran0Brancher(); }
    if (ecran === 1) { ecran0bisBrancher(); }
    if (ecran === 2) { ecran2Brancher(); }
    if (ecran === 3) { ecran3Brancher(); }
    if (ecran === 4) { ecran4Brancher(); }
    if (ecran === 5) { ecran5Brancher(); }
    if (ecran === 6) { ecran6Brancher(); }
    if (ecran === 7) { ecran7Brancher(); }
    if (ecran === 8) { ecran8Brancher(); }
  }
  function ecranPeutContinuer(ecran) {
    if (ecran === 0) { return ecran0PeutContinuer(); }
    if (ecran === 1) { return ecran0bisPeutContinuer(); }
    if (ecran === 2) { return ecran2PeutContinuer(); }
    if (ecran === 6) { return ecran6PeutContinuer(); }
    return ecran < 8;
  }
  function ecranRaisonBlocage(ecran) {
    if (ecran === 0) { return ecran0RaisonBlocage(); }
    if (ecran === 1) { return ecran0bisRaisonBlocage(); }
    if (ecran === 2) { return ecran2RaisonBlocage(); }
    if (ecran === 6) { return ecran6RaisonBlocage(); }
    return '';
  }

  function _majBoutonContinuer() {
    var btn = document.getElementById('btnSuivantNavigation');
    if (!btn) { return; }
    var ok = ecranPeutContinuer(etat.ecran) && !envoiIAAttendNouvelle(etat.ecran);
    btn.disabled = !ok;
    var raison = ok ? '' : ecranRaisonBlocage(etat.ecran);
    if (raison) { btn.setAttribute('title', raison); } else { btn.removeAttribute('title'); }
    // La phrase visible sous le bouton suit la frappe, elle aussi (sinon elle demandait encore des pistes déjà écrites).
    if (typeof definirRaisonSuivantBarre === 'function') { definirRaisonSuivantBarre(btn, raison); }
  }

  function afficherEcran(ecran) {
    if (typeof ecran !== 'number' || ecran < 0 || ecran > 8) { ecran = etat.ecran || 0; }
    // En changeant d'écran, la personne garde la réponse qu'elle avait.
    if (ecran !== etat.ecran) { envoiIAQuitterNouvelle(); }
    // On arrive sur la comparaison par l'avant : on repart de la comparaison (A). Depuis l'ecran suivant (retour), on retrouve l'etape ou on l'avait quittee.
    if (ecran === 5 && etat.ecran < 5) { etat.superpoEtape = 'comparaison'; }
    etat.ecran = ecran;
    _comparerEcranCourant = ecran;
    if (ecran > (etat._ecranMax || 0)) {
      etat._ecranMax = ecran;
      _comparerTrack('comparer_ecran_atteint', { ecran: ecran });
    }
    // TACHE (retour Denis 2026-09-20) : "Je nomme mes pistes" (ecran 0)
    // n'alimente etat.pistes (le MEME tableau que le sac global, voir
    // ecran0bisConstruirePistes() plus haut) qu'au moment de passer a
    // l'ecran suivant -- l'icone globale doit refleter ce changement tout
    // de suite, pas seulement a la prochaine navigation reelle (seul
    // moment ou elle etait rafraichie jusqu'ici, voir
    // _comparerMettreAJourIconePanier()). Appelee a CHAQUE changement
    // d'ecran du module : couvre ce cas et tout futur cas similaire.
    _comparerMettreAJourIconePanier();

    // Un changement d'ecran s'ouvre en haut (D41 de l'audit : l'ecran des etiquettes s'ouvrait defile en bas) ; seul un redessin du MEME ecran garde la position.
    var scrollPrecedent = (_dernierEcranComparerRendu === ecran) ? (window.scrollY || window.pageYOffset || 0) : 0;
    _dernierEcranComparerRendu = ecran;
    var titre = COMPARER_TITRES_ECRANS[ecran] || '';
    if (ecran === 1 && !etat.detectionFaite) { titre = 'Vos pistes'; }
    // Collecte : deux sous-étapes (choisir, coller) ne portent plus le même sous-titre.
    if (ecran === 2 && ((!etat.collecteSansAssistant && !etat.dossiersCollecte) || envoiIANouvelle('collecte'))) {
      titre += ' : ' + ({ coller: 'coller la réponse' }[envoiIAPhase('collecte')] || 'choisir l’assistant');
    }
    if (ecran === 5) {
      var etape5 = ecran5Etape();
      if (etape5 === 'decision' || etape5 === 'affinage') { titre = 'Compléter la comparaison'; }
      else if (etape5 === 'miseajour') { titre = 'Comparaison mise à jour'; }
    }
    var navIndex = _comparerRenduEcran ? _comparerNavIndex(ecran) : -1;

    var _cpNoteHtml = (typeof noteRevoirModuleDejaVue === 'function' && !noteRevoirModuleDejaVue())
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button></div>'
      : '';
    var _cpBouton = '<div><button type="button" id="btnComparerRevoirPresentation" class="btn-revoir-module">' +
      '<i class="bi bi-signpost-split"></i> Revoir la présentation</button></div>' + _cpNoteHtml;
    var _cpEncart = '';

    // L'étape la plus loin atteinte vient de la comparaison elle-même : juste après une reprise comme après « Recommencer ».
    if (navIndex >= 0 && typeof _barreEtapesMaxAtteint !== 'undefined') {
      _barreEtapesMaxAtteint.set(COMPARER_NAV_ETAPES, Math.max(navIndex, _comparerNavIndex(etat._ecranMax || 0)));
    }

    app.innerHTML =
      '<div class="page-catalogue-contenu comparer-pistes-parcours">' +
      // TACHE (retour utilisateur 2026-09-17, coherence inter-modules) :
      // barre d'etapes AVANT le titre (comme co-lettre/prepa-entretien et
      // tous les autres modules routes, voir htmlPageIntroModuleParcours()),
      // et titre a la taille normale (2.8rem, h1 global) -- le style inline
      // font-size:1.5rem le retrecissait de moitie sur CET ecran alors que
      // la page d'introduction du meme module garde le titre normal, deux
      // incoherences en une : ordre inverse ET taille differente.
      // TACHE (retour Denis 2026-09-18, "barre de navigation trop bas") :
      // le correctif du 2026-09-17 avait mis la barre d'etapes avant le
      // TITRE, mais htmlBandeRepriseModule() (bouton "Revoir la
      // presentation") etait reste avant la barre elle-meme -- meme bug que
      // "Un regard sur mon CV" et "A partir de mon recit", meme jour.
      // Ordre correct, identique a ATS/Cohérence transversale : barre
      // d'abord, bande ensuite.
      (typeof barreEtapesModule === 'function'
        ? barreEtapesModule(COMPARER_NAV_ETAPES, navIndex, {
          routeParIndex: function (i) { return 'js:comparerAllerEtape(' + i + ')'; },
          aRevoir: envoiIAEtapeARevoir
        })
        : '') +
      htmlBandeRepriseModule(_cpBouton, _cpEncart) +
      htmlTitreEtapeModule('bi-signpost-split', 'Comparer mes pistes', titre) +
      '<div id="contenuEcranComparer">' + contenuEcran(ecran) + '</div>' +
      '</div>' +
      // Retour Denis 2026-09-30 (C14-b/c) : plus de ligne « Retour / Continuer » dans la page, uniquement la barre du bas commune.
      // « Retour » revient a l'ecran precedent du module (depuis le premier ecran : presentation, comme avant) ; « Continuer » est
      // dans la barre, grise tant que l'ecran n'est pas complet.
      '<div class="barre-navigation-fixe">' +
      (typeof barreNavigation === 'function'
        ? barreNavigation('cv', (ecran >= 8 || (ecran === 5 && ecran5Etape() === 'affinage')) ? null : 'comparer-suite',
          // Etape B : le bouton du bas mene vers l'assistant (version courte sur telephone).
          (ecran === 5 && ecran5Etape() === 'decision') ? '<span class="lib-intro-long">Compléter avec un assistant &#8594;</span><span class="lib-intro-court">Compléter &#8594;</span>' : null, {
            onclickPrecedent: 'comparerBarreRetour()',
            onclickSuivant: 'comparerBarreContinuer()',
            terminerParcours: ecran >= 8, onclickTerminer: 'terminerParcoursSansFenetre()',
            suivantDesactive: !ecranPeutContinuer(ecran) || envoiIAAttendNouvelle(ecran),
            suivantDesactiveMessage: envoiIAAttendNouvelle(ecran) ? 'Collez la nouvelle réponse, ou gardez votre réponse actuelle.' : (ecranRaisonBlocage(ecran) || 'Complétez cet écran pour continuer.')
          })
        : '') +
      '</div>';

    // La fleche « Precedent » du navigateur retrouve cet ecran (brique B.24).
    _comparerSynchroniserHistorique();

    // Arrivee depuis la page de presentation : toujours en haut (sinon la
    // position du bouton, en bas de la presentation, etait conservee).
    var _arriveeComparer = (typeof consommerArriveeDepuisPresentation === 'function') && consommerArriveeDepuisPresentation();
    window.scrollTo(0, _arriveeComparer ? 0 : scrollPrecedent);


    var btnRevoirCp = document.getElementById('btnComparerRevoirPresentation');
    if (btnRevoirCp) { btnRevoirCp.addEventListener('click', comparerRetourVersPresentation); }

    // Les deux actions de la barre du bas (voir comparerBarreRetour / comparerBarreContinuer, plus haut dans ce fichier).
    _comparerActionsBarre.retour = function () {
      // Ecran 5 : A <- B <- choix de l'assistant ; la comparaison completee revient a A (deja complete, sans nouvelle proposition).
      if (etat.ecran === 5) {
        var etapeR = ecran5Etape();
        if (etapeR === 'affinage') {
          if (envoiIARetourArriere()) { return; }
          etat.superpoEtape = 'decision'; afficherEcran(5); return;
        }
        if (etapeR === 'decision' || etapeR === 'miseajour') { etat.superpoEtape = 'comparaison'; afficherEcran(5); return; }
      }
      // Ecrans qui envoient un texte a un assistant : « Retour » recule d'abord d'une etape de l'envoi (coller la reponse, puis le choix de l'assistant) avant de quitter l'ecran.
      if (envoiIARetourArriere()) { return; }
      if (etat.ecran <= 0) { comparerRetour(); return; }
      afficherEcran(_ecranPrecedent(etat.ecran));
    };
    {
      _comparerActionsBarre.continuer = function () {
        if (!ecranPeutContinuer(etat.ecran) || etat.ecran >= 8) { return; }
        // Ecran 5 : s'il y a des valeurs a placer, « Continuer » mene d'abord a l'etape B, puis (si la personne le souhaite) au choix de l'assistant.
        if (etat.ecran === 5) {
          var etapeC = ecran5Etape();
          if (etapeC === 'comparaison' && ecran5PeutProposerAffinage()) { etat.superpoEtape = 'decision'; afficherEcran(5); return; }
          if (etapeC === 'decision') {
            etat.superpoEtape = 'affinage'; envoiIADefinirPhase('superpo', 'choix'); etat.superpositionAffineeErreur = '';
            afficherEcran(5); return;
          }
        }
        if (etat.ecran === 0) { ecran0ReporterNommees(); }
        // En quittant l'ecran 0 bis : on fige la forme de comparaison
        // (routage deterministe, corrigeable en revenant).
        if (etat.ecran === 1) {
          ecran0bisConstruirePistes();
          var formeAvant = etat.formeComparaison;
          etat.formeComparaison = ecran0bisFormeCourante();
          // Suivi 2/3 : quelle forme de comparaison a ete retenue
          // (cote a cote / dans le temps / mixte / renvoi orientation).
          if (etat.formeComparaison && etat.formeComparaison !== formeAvant) {
            _comparerTrack('comparer_forme', { forme: _comparerFormeLisible(etat.formeComparaison) });
          }
        }
        afficherEcran(_ecranSuivant(etat.ecran));
      };
    }

    // Barre d'étapes : revenir en arrière est toujours possible ; avancer s'arrête au premier écran à compléter.
    _comparerActionsBarre.etape = function (i) {
      var vise = function () {
        var f = etat.formeComparaison;
        return [0, 2, 3, f === 'mixte' ? 4 : (f === 'frise' ? 6 : 5), 7, 8][i];
      };
      if (i < _comparerNavIndex(etat.ecran)) { afficherEcran(vise()); return; }
      if (!ecran0PeutContinuer()) { afficherEcran(0); return; }
      if (etat.ecran === 0) { ecran0ReporterNommees(); }
      if (ecran0bisBesoinDetection()) { afficherEcran(1); return; }
      ecran0bisConstruirePistes();
      if (!ecran0bisPeutContinuer()) { afficherEcran(1); return; }
      etat.formeComparaison = ecran0bisFormeCourante();
      if (vise() >= 3 && !ecran2PeutContinuer()) { afficherEcran(2); return; }
      if (vise() >= 7 && etat.formeComparaison === 'frise' && !ecran6PeutContinuer()) { afficherEcran(6); return; }
      afficherEcran(vise());
    };

    brancherEcran(ecran);
    _majBoutonContinuer();

    // (Suivi d'usage « prompt copie » : fait par la brique d'envoi, envoiIAPreparerEtEnvoyer.)
    var zoneC = document.getElementById('contenuEcranComparer');

    if (typeof activerChampsStandardises === 'function') {
      if (zoneC) { activerChampsStandardises(zoneC); }
    }
  }

  function _ecranSuivant(ecran) { return ecranSuivantLogique(ecran); }
  function _ecranPrecedent(ecran) { return ecranPrecedentLogique(ecran); }

  _comparerRenduEcran = afficherEcran;
  _comparerEcranCourant = etat.ecran;

  // L'icone panier est visible sur TOUS les ecrans du module (voir
  // _comparerMettreAJourIconePanier) -- rafraichie ici au cas ou le
  // hashchange n'aurait pas encore ete traite.
  _comparerMettreAJourIconePanier();

  afficherEcran(etat.ecran);
}

// ---- Helpers exposes (utilises par le rendu et par des tests unitaires).
function _comparerTerritoireLibelle(dep) {
  if (dep === '24') { return 'Dordogne (24)'; }
  if (dep === '87') { return 'Haute-Vienne (87)'; }
  if (dep === 'ailleurs') { return 'Hors Dordogne et Haute-Vienne'; }
  return null;
}

// Etiquettes possibles d'une piste (ecran 0 bis). Ordre = ordre d'affichage.
var COMPARER_ETIQUETTES = [
  { id: 'metier', libelle: 'métier' },
  { id: 'formation', libelle: 'formation' },
  { id: 'situation', libelle: 'situation' },
  { id: 'frein_ou_etape', libelle: 'frein / étape' },
  { id: 'idee_a_explorer', libelle: 'idée à explorer' }
];
var COMPARER_ETIQUETTES_IDS = COMPARER_ETIQUETTES.map(function (e) { return e.id; });

// Couleurs par defaut d'une piste : un IDENTIFIANT, jamais une valeur
// (docs/CHANTIER §2.3bis). Toujours accompagnees du nom de la piste a
// l'ecran (daltonisme, mode sombre). Modifiables par la personne.
var COMPARER_PALETTE = ['#2563eb', '#16a34a', '#c2410c'];

// Parser TOLERANT du retour du prompt de detection (prompt 0). Extrait le
// premier objet JSON, en tire des pistes {nom, etiquette, extrait} + le
// champ "ce qui ne rentre pas". Ne jette jamais : renvoie { erreur } si
// rien d'exploitable.
// Lecture d'un bloc JSON colle : d'abord la lecture stricte d'avant (comportement inchange), puis, seulement si elle echoue, l'extracteur
// tolerant partage de l'application (antislashs parasites, guillemets courbes, retours a la ligne dans les valeurs...). Retour Denis
// 2026-09-30 (C14-a) : une reponse avec des « \_ » ou « \[ » (copiee depuis un affichage mis en forme) ne pouvait pas etre lue.
function _comparerLireJSON(tranche, texteComplet) {
  try { return JSON.parse(tranche); }
  catch (e) {
    if (typeof extraireBlocJSONDepuisTexte === 'function') {
      var tolerant = extraireBlocJSONDepuisTexte(texteComplet);
      if (tolerant && typeof tolerant === 'object') { return tolerant; }
    }
    throw e;
  }
}

// Etiquettes de sources ajoutees par un assistant a la fin d'une phrase (« ...apres la 3e.  Onisep », « ...France Travail+1 »). Retirees
// seulement apres un point final suivi d'au moins deux espaces, jamais au milieu d'un texte.
function comparerNettoyerEtiquetteSource(valeur) {
  if (typeof valeur !== 'string') { return valeur; }
  return valeur.replace(/([.!?…)])\s{2,}[A-ZÀ-Ý][A-Za-zÀ-ÿ0-9 .'’\-]{1,40}(?:\+\d+)?\s*$/, '$1').replace(/\s+$/, '');
}

function comparerParserDetection(brut) {
  var texte = String(brut == null ? '' : brut).trim();
  if (!texte) { return { erreur: 'Rien n’a été collé.' }; }
  var debut = texte.indexOf('{');
  var fin = texte.lastIndexOf('}');
  if (debut < 0 || fin <= debut) {
    return { erreur: 'La réponse ne contient pas de texte au format attendu (accolades).' };
  }
  var obj;
  try { obj = _comparerLireJSON(texte.slice(debut, fin + 1), texte); }
  catch (e) { return { erreur: 'La réponse n’a pas pu être lue. Recopiez-la en entier, ou nommez vos pistes vous-même.' }; }
  var pistesBrutes = Array.isArray(obj && obj.pistes) ? obj.pistes : [];
  var pistes = pistesBrutes.map(function (p) {
    p = p || {};
    var et = String(p.etiquette || '').toLowerCase().replace(/[^a-z_]/g, '');
    return {
      nom: String(p.nom || '').trim(),
      etiquette: (COMPARER_ETIQUETTES_IDS.indexOf(et) >= 0) ? et : null,
      extrait: String(p.extrait || '').trim()
    };
  }).filter(function (p) { return p.nom; });
  return {
    pistes: pistes,
    ceQuiNeRentrePas: String((obj && obj.ce_qui_ne_rentre_pas) || '').trim()
  };
}

// Fragments de domaines officiels acceptes (garde-fou de fiabilite du
// retour de collecte). Meme esprit que la liste blanche du repertoire des
// freins (LECONS 9.16) : hors de cette liste = a signaler.
var COMPARER_SOURCES_OFFICIELLES = [
  'service-public.fr', 'francetravail.fr', 'pole-emploi.fr', 'travail-emploi.gouv.fr',
  'moncompteformation.gouv.fr', 'francecompetences.fr', 'france-vae.gouv.fr',
  'legifrance.gouv.fr', 'mesdroitssociaux.gouv.fr', 'onisep.fr', 'insee.fr',
  'dares.travail-emploi.gouv.fr', 'cap-metiers.fr', 'cap-metiers.pro',
  'nouvelle-aquitaine.fr', 'transitionspro-na.fr', 'transitionspro',
  'bpifrance-creation.fr', 'urssaf.fr', 'caf.fr', 'ameli.fr', 'actionlogement.fr',
  'eures.europa.eu', 'agefiph.fr', 'fiphfp.fr', 'monparcourshandicap.gouv.fr',
  'capemploi.fr', 'capemploi-', 'mdph', 'dordogne.fr', 'gesat.org', 'unea.fr',
  'labonneformation.', 'labonneboite.', 'data.francetravail.fr', 'dataemploi.francetravail.fr',
  '.gouv.fr'
];

// Dimensions superposables sur une reglette (une echelle simple). Les
// autres restent en texte dans les fiches.
var COMPARER_DIMENSIONS_REGLETTE = [
  { element: 'duree_formation', label: 'Durée de la formation', unite: 'mois',
    question: 'Est-ce que cet écart de durée change quelque chose pour vous (revenus, organisation, patience) ?' },
  { element: 'periodes_entreprise', label: 'Périodes en entreprise', unite: 'semaines',
    question: 'Ces périodes en entreprise sont-elles compatibles avec votre situation ?' },
  { element: 'cout_total', label: 'Coût total', unite: '€',
    question: 'Le coût vous distingue-t-il les pistes, ou pas ?' },
  { element: 'reste_a_charge', label: 'Reste à charge pour vous', unite: '€',
    question: 'Ce reste à charge est-il tenable pour vous ?' },
  { element: 'remuneration_embauche', label: 'Rémunération à l’embauche', unite: '€',
    question: 'Une rémunération plus élevée n’est pas « mieux » : qu’est-ce qui pèse le plus pour vous ?' },
  // Retour Denis 2026-09-30 (C16) : d'autres lignes a comparer, au choix de la personne (jamais affichees d'office). Les informations sont deja
  // collectees : aucun nouvel appel a l'assistant.
  { element: 'remuneration_apres_qq_annees', label: 'Rémunération après quelques années', unite: '€', optionnelle: true,
    question: 'Ce que vous pourriez gagner plus tard change-t-il votre regard sur le départ ?' },
  { element: 'tension_recrutement', label: 'Besoins de recrutement', unite: '', type: 'texte', optionnelle: true,
    question: 'Est-ce que l’état du marché pèse dans votre choix ?' },
  { element: 'financeurs', label: 'Financeurs possibles', unite: '', type: 'texte', optionnelle: true,
    question: 'Y a-t-il un financement qui rend une piste plus accessible que l’autre ?' },
  { element: 'lieux', label: 'Où c’est proposé', unite: '', type: 'texte', optionnelle: true,
    question: 'Le lieu est-il compatible avec votre organisation (trajet, logement) ?' },
  { element: 'conditions_dispositif', label: 'Conditions du dispositif', unite: '', type: 'texte', optionnelle: true,
    question: 'Remplissez-vous ces conditions aujourd’hui ?' },
  { element: 'revenu_remplacement', label: 'Revenu pendant la transition', unite: '', type: 'texte', optionnelle: true,
    question: 'Pourriez-vous tenir financièrement pendant cette période ?' }
];

// Extrait un intervalle numerique d'une valeur texte ("9", "9 a 24",
// "1 450 à 1 700 €", "environ 9 mois"). Renvoie { min, max } ou null.
function comparerExtraireNombres(valeur) {
  if (valeur === null || valeur === undefined) { return null; }
  var s = String(valeur).replace(/ /g, ' ');
  // Recolle les milliers ecrits "1 450" -> "1450".
  s = s.replace(/(\d)\s+(\d{3}\b)/g, '$1$2');
  var nums = (s.match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); });
  if (!nums.length) { return null; }
  var min = Math.min.apply(null, nums);
  var max = Math.max.apply(null, nums);
  return { min: min, max: max };
}

// Une valeur « 3 ans » sur une echelle en mois (ou « 2 mois » sur une echelle en semaines) ne doit pas devenir 3 ou 2 : tant qu'elle n'est pas convertie,
// elle compte comme non placee et part chez l'assistant pour etre chiffree (30/10/2026, consigne 31 : defaut trouve en preparant le message d'affinage).
function comparerUniteIncoherente(ligne) {
  if (!ligne || ligne.valeur === null || ligne.valeur === undefined) { return false; }
  // Unité non précisée par l'assistant : celle de l'échelle fait foi (« 1 an » sans unité était placé comme 1 mois, 24/12/2026).
  var echelle = COMPARER_DIMENSIONS_REGLETTE.filter(function (d) { return d.element === ligne.element; })[0];
  var v = String(ligne.valeur).toLowerCase(), u = String(ligne.unite || (echelle && echelle.unite) || '').toLowerCase();
  var an = /(^|[^a-zà-ÿ])(ans?|ann[ée]es?)([^a-zà-ÿ]|$)/.test(v);
  if (u === 'mois') { return an; }
  if (u === 'semaines') { return an || /(^|[^a-zà-ÿ])mois([^a-zà-ÿ]|$)/.test(v); }
  return false;
}

// Les seules lignes que l'assistant doit chiffrer (ecran « Completer la comparaison ») : une dimension chiffrable, une valeur ecrite en mots (ou dans une
// autre unite) que l'application n'a pas su placer. Jamais les lignes deja placees, ni les lignes en texte, ni les valeurs absentes.
function comparerLignesAChiffrer(aVerifier) {
  var chiffrables = COMPARER_DIMENSIONS_REGLETTE.filter(function (d) { return d.type !== 'texte'; }).map(function (d) { return d.element; });
  return (Array.isArray(aVerifier) ? aVerifier : []).filter(function (l) {
    if (!l || chiffrables.indexOf(l.element) === -1) { return false; }
    if (l.valeur === null || l.valeur === undefined || String(l.valeur).trim() === '' || String(l.valeur) === 'null') { return false; }
    return !comparerExtraireNombres(l.valeur) || comparerUniteIncoherente(l);
  }).map(function (l) {
    return { element: l.element, valeur: l.valeur, unite: l.unite || null, portee: l.portee || null, source: l.source || { nom: null, url: null }, date_info: l.date_info || null };
  });
}

// Libelle lisible d'un `element` du bloc "a_verifier".
var COMPARER_ELEMENT_LABELS = {
  duree_formation: 'Durée de la formation',
  periodes_entreprise: 'Périodes en entreprise',
  cout_total: 'Coût total',
  reste_a_charge: 'Reste à charge pour vous',
  financeurs: 'Financeurs possibles',
  lieux: 'Où c’est proposé',
  lieux_en_dordogne: 'Où c’est proposé',
  remuneration_embauche: 'Rémunération à l’embauche',
  remuneration_apres_qq_annees: 'Rémunération après quelques années',
  tension_recrutement: 'Besoins de recrutement',
  conditions_dispositif: 'Conditions du dispositif',
  revenu_remplacement: 'Revenu pendant la transition',
  aides_agefiph: 'Aides AGEFIPH',
  orientation_mdph: 'Orientation MDPH'
};

// Valeur + unite d'une ligne "a_verifier", en texte lisible.
function comparerFormaterValeur(ligne) {
  if (ligne.valeur === null || ligne.valeur === undefined || ligne.valeur === '') { return 'non trouvé'; }
  var v = String(ligne.valeur);
  // Une valeur en mots (« gratuit », « environ un an ») n'a pas d'unite a recoller : « gratuit € » n'a aucun sens (retour Denis 2026-10-28).
  if (!/\d/.test(v)) { return v; }
  switch (ligne.unite) {
    case 'mois': return v + (/\bmois\b/.test(v) ? '' : ' mois');
    case 'semaines': return v + (/semaine/.test(v) ? '' : ' semaines');
    case 'euros': return v + (/€|euro/.test(v) ? '' : ' €');
    case 'euros_net_mensuel': return v + (/€|euro/.test(v) ? '' : ' €') + ' net par mois';
    case 'euros_brut_mensuel': return v + (/€|euro/.test(v) ? '' : ' €') + ' brut par mois';
    default: return v;
  }
}

// Couleur de texte lisible (#fff ou #1b2430) sur un fond hexadecimal.
function comparerTexteSurCouleur(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) { return '#ffffff'; }
  var n = parseInt(m[1], 16);
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#1b2430' : '#ffffff';
}

// Apparie les dossiers de la collecte aux pistes de la personne (le nom
// peut avoir ete legerement reformule par l'assistant). Renvoie une Map
// { id de piste -> dossier | null }.
function comparerApparierDossiers(pistes, dossiers) {
  var res = {};
  var libres = (dossiers || []).slice();
  (pistes || []).forEach(function (p) {
    var idx = -1;
    for (var i = 0; i < libres.length; i++) {
      if (comparerNomsCorrespondent(p.nom, libres[i].nom)) { idx = i; break; }
    }
    res[p.id] = (idx >= 0) ? libres.splice(idx, 1)[0] : null;
  });
  return res;
}

// Deux noms de piste designent-ils la meme (l'assistant peut en avoir legerement reformule un) ? Une seule regle pour les dossiers et pour l'affinage.
function comparerNomsCorrespondent(a, b) {
  var norm = (typeof normaliserTexte === 'function') ? normaliserTexte : function (s) { return String(s).toLowerCase().trim(); };
  var na = norm(a), nb = norm(b);
  return na === nb || nb.indexOf(na) >= 0 || na.indexOf(nb) >= 0;
}

// Reponse d'affinage (prompt « comparer-meme-categorie ») : la valeur chiffree d'une dimension pour une piste, ou null si l'assistant n'a rien de lisible.
// { nb: { min, max }, valeur, unite, portee, source: { nom, url }, date_info }. Ne sert qu'a combler une valeur que l'application n'avait pas su placer.
function comparerValeurAffinee(affinage, element, nomPiste) {
  if (!affinage || !Array.isArray(affinage.dimensions) || !String(nomPiste || '').trim()) { return null; }
  var dims = affinage.dimensions;
  for (var i = 0; i < dims.length; i++) {
    var d = dims[i] || {};
    if (String(d.dimension || d.element || '').trim() !== element || !Array.isArray(d.valeurs)) { continue; }
    for (var j = 0; j < d.valeurs.length; j++) {
      var v = d.valeurs[j] || {};
      if (!String(v.piste || '').trim() || !comparerNomsCorrespondent(nomPiste, v.piste)) { continue; }
      var bas = comparerExtraireNombres(v.min), haut = comparerExtraireNombres(v.max);
      var nb = (bas && haut) ? { min: Math.min(bas.min, haut.min), max: Math.max(bas.max, haut.max) } : comparerExtraireNombres(v.valeur);
      if (!nb) { return null; }
      var src = (v.source && typeof v.source === 'object') ? v.source : {};
      var uniteRep = d.unite || null;
      var dimRep = COMPARER_DIMENSIONS_REGLETTE.filter(function (x) { return x.element === element; })[0];
      var uniteAttendue = dimRep && dimRep.unite;
      // L'assistant a parfois repondu dans l'autre echelle de temps (« 144 » en semaines pour une echelle en mois) : on convertit, 1 mois = 4 semaines.
      if (uniteRep !== uniteAttendue && ((uniteRep === 'semaines' && uniteAttendue === 'mois') || (uniteRep === 'mois' && uniteAttendue === 'semaines'))) {
        var f = uniteRep === 'mois' ? 4 : 0.25;
        nb = { min: Math.round(nb.min * f), max: Math.round(nb.max * f) };
        uniteRep = uniteAttendue;
        bas = haut = null;
      }
      return {
        nb: nb,
        valeur: (bas && haut) ? (nb.min === nb.max ? String(nb.min) : nb.min + ' à ' + nb.max) : (uniteRep === d.unite ? String(v.valeur) : (nb.min === nb.max ? String(nb.min) : nb.min + ' à ' + nb.max)),
        unite: uniteRep,
        portee: v.portee || null,
        source: { nom: src.nom || null, url: src.url || null },
        date_info: v.date_info || null
      };
    }
  }
  return null;
}

// Parser TOLERANT du retour du prompt de collecte. Renvoie
// { territoire, pistes:[{nom, durable, a_verifier:[...], incertitudes:[...]}], cloture }
// ou { erreur } si rien d'exploitable.
function comparerParserCollecte(brut) {
  var texte = String(brut == null ? '' : brut).trim();
  if (!texte) { return { erreur: 'Rien n’a été collé.' }; }
  var debut = texte.indexOf('{');
  var fin = texte.lastIndexOf('}');
  if (debut < 0 || fin <= debut) { return { erreur: 'La réponse ne contient pas de texte au format attendu.' }; }
  var obj;
  try { obj = _comparerLireJSON(texte.slice(debut, fin + 1), texte); }
  catch (e) { return { erreur: 'La réponse n’a pas pu être lue. Recopiez-la en entier depuis l’assistant.' }; }
  var pistesBrutes = Array.isArray(obj && obj.pistes) ? obj.pistes : [];
  if (!pistesBrutes.length) { return { erreur: 'La réponse ne contient aucune piste. Vérifiez que vous avez bien tout copié.' }; }
  var pistes = pistesBrutes.map(function (p) {
    p = p || {};
    var av = Array.isArray(p.a_verifier) ? p.a_verifier : [];
    return {
      nom: String(p.nom || '').trim(),
      durable: (function (d) {
        var propre = {};
        Object.keys(d).forEach(function (k) { propre[k] = comparerNettoyerEtiquetteSource(d[k]); });
        return propre;
      })((p.durable && typeof p.durable === 'object') ? p.durable : {}),
      a_verifier: av.map(function (x) {
        x = x || {};
        var src = (x.source && typeof x.source === 'object') ? x.source : { nom: x.source || null, url: null };
        return {
          element: String(x.element || '').trim(),
          valeur: (x.valeur === null || x.valeur === undefined || x.valeur === 'null') ? null : comparerNettoyerEtiquetteSource(String(x.valeur).trim()),
          unite: x.unite || null,
          portee: x.portee || null,
          source: { nom: src.nom || null, url: src.url || null },
          date_info: x.date_info || null
        };
      }),
      incertitudes: Array.isArray(p.incertitudes) ? p.incertitudes.map(function (u) { return comparerNettoyerEtiquetteSource(String(u)); }) : []
    };
  }).filter(function (p) { return p.nom; });
  return {
    territoire: String((obj && obj.territoire) || '').trim(),
    pistes: pistes,
    cloture: String((obj && obj.cloture) || '').trim()
  };
}

// Parser TOLERANT du retour du prompt "aller plus loin" (prompt 4).
// Renvoie { questions:[...] } ou { erreur }.
function comparerParserAllerPlusLoin(brut) {
  var texte = String(brut == null ? '' : brut).trim();
  if (!texte) { return { erreur: 'Rien n’a été collé.' }; }
  var a = texte.indexOf('{'), b = texte.lastIndexOf('}');
  var questions = [];
  if (a >= 0 && b > a) {
    try {
      var obj = _comparerLireJSON(texte.slice(a, b + 1), texte);
      if (obj && Array.isArray(obj.questions)) {
        questions = obj.questions.map(function (q) { return String(q || '').trim(); }).filter(Boolean);
      }
    } catch (e) { /* on tente le repli ligne a ligne */ }
  }
  if (!questions.length) {
    // Repli : une question par ligne commencant par un tiret ou un chiffre.
    questions = texte.split(/\r?\n/).map(function (l) {
      return l.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim();
    }).filter(function (l) { return l.length > 8 && /\?$/.test(l); });
  }
  if (!questions.length) { return { erreur: 'Aucune question ouverte trouvée dans la réponse.' }; }
  return { questions: questions.slice(0, 8) };
}

// Parser TOLERANT du retour du prompt "dans le temps" (prompt 3).
// Renvoie { colonnes, conditions_a_reunir, impact_sur_les_droits,
// questions_conseiller, incertitudes } ou { erreur }.
function comparerParserFrise(brut) {
  var texte = String(brut == null ? '' : brut).trim();
  if (!texte) { return { erreur: 'Rien n’a été collé.' }; }
  var a = texte.indexOf('{'), b = texte.lastIndexOf('}');
  if (a < 0 || b <= a) { return { erreur: 'La réponse ne contient pas de texte au format attendu.' }; }
  var obj;
  try { obj = _comparerLireJSON(texte.slice(a, b + 1), texte); }
  catch (e) { return { erreur: 'La réponse n’a pas pu être lue. Recopiez-la en entier depuis l’assistant.' }; }
  var colonnes = Array.isArray(obj && obj.colonnes) ? obj.colonnes : [];
  if (!colonnes.length) { return { erreur: 'La réponse ne contient aucune colonne.' }; }
  function txt(x) { return String(x == null ? '' : x).trim(); }
  function srcArr(arr, cleCond) {
    return (Array.isArray(arr) ? arr : []).map(function (x) {
      x = x || {};
      var src = (x.source && typeof x.source === 'object') ? x.source : { nom: x.source || null, url: null };
      return {
        libelle: txt(x[cleCond] || x.condition || x.droit || x.effet),
        regle: txt(x.regle_actuelle || x.effet),
        source: { nom: src.nom || null, url: src.url || null },
        date_info: x.date_info || null
      };
    }).filter(function (x) { return x.libelle; });
  }
  return {
    colonnes: colonnes.map(function (c) {
      c = c || {};
      return {
        nom: txt(c.nom), role: (c.role === 'repere') ? 'repere' : 'depart',
        aujourdhui: txt(c.aujourdhui), pendant: txt(c.pendant), apres: txt(c.apres)
      };
    }).filter(function (c) { return c.nom; }),
    conditions_a_reunir: srcArr(obj.conditions_a_reunir, 'condition'),
    impact_sur_les_droits: srcArr(obj.impact_sur_les_droits, 'droit'),
    questions_conseiller: (Array.isArray(obj.questions_conseiller) ? obj.questions_conseiller : []).map(txt).filter(Boolean),
    incertitudes: (Array.isArray(obj.incertitudes) ? obj.incertitudes : []).map(txt).filter(Boolean)
  };
}

// Garde-fou de fiabilite : la reponse a-t-elle l'air d'avoir ete cherchee
// sur internet ? Renvoie { fiable, alertes:[...] }.
function comparerGardeFouCollecte(parsed, dateDuJour) {
  var alertes = [];
  var jour = dateDuJour || new Date().toISOString().slice(0, 10); // AAAA-MM-JJ
  var jourMois = jour.slice(0, 7); // AAAA-MM
  var toutesLignes = [];
  (parsed && parsed.pistes || []).forEach(function (p) {
    (p.a_verifier || []).forEach(function (l) { toutesLignes.push(l); });
  });

  var avecUrl = toutesLignes.filter(function (l) { return l.source && l.source.url; });
  if (toutesLignes.length && !avecUrl.length) {
    alertes.push('Aucun lien de source. La réponse n’a peut-être pas été cherchée sur internet.');
  }

  var datesRenseignees = toutesLignes
    .map(function (l) { return l.date_info; })
    .filter(function (d) { return d && /^\d{4}(-\d{2}){0,2}$/.test(String(d)); });
  if (datesRenseignees.length && datesRenseignees.every(function (d) {
    return d === jour || d === jourMois;
  })) {
    alertes.push('Toutes les dates sont celles d’aujourd’hui : l’assistant a peut-être répondu de mémoire.');
  }

  var horsListe = avecUrl.filter(function (l) {
    var u = String(l.source.url).toLowerCase();
    return !COMPARER_SOURCES_OFFICIELLES.some(function (frag) { return u.indexOf(frag) >= 0; });
  });
  if (horsListe.length) {
    alertes.push('Une source au moins ne fait pas partie de la liste officielle (' +
      horsListe.slice(0, 2).map(function (l) { return l.source.nom || l.source.url; }).join(', ') + ').');
  }

  return { fiable: alertes.length === 0, alertes: alertes };
}

// Fait correspondre le nom d'une piste "frein / etape" a un code du
// repertoire data/freins.js (via le champ `synonymes`, puis le `titre`).
// Renvoie le code, ou null si rien ne correspond.
function comparerNomVersCodeFrein(nom) {
  if (typeof FREINS_REPERTOIRE === 'undefined' || !FREINS_REPERTOIRE) { return null; }
  var norm = (typeof normaliserTexte === 'function')
    ? normaliserTexte
    : function (s) { return String(s).toLowerCase().trim(); };
  var cible = norm(nom || '');
  if (!cible) { return null; }
  var codes = Object.keys(FREINS_REPERTOIRE);
  for (var i = 0; i < codes.length; i++) {
    var f = FREINS_REPERTOIRE[codes[i]];
    var termes = (f.synonymes || []).concat(f.titre ? [f.titre] : []);
    for (var j = 0; j < termes.length; j++) {
      var t = norm(termes[j]);
      if (t && (cible.indexOf(t) >= 0 || t.indexOf(cible) >= 0)) { return codes[i]; }
    }
  }
  return null;
}

// ---- Bloc B : precisions selon la situation (ecran 0 bis). 11 series, une
// seule affichee, choisie par le CODE (routage deterministe, jamais un
// prompt). 3 questions maximum, tout facultatif, "Je ne sais pas" valide.
var _CP_NSP = 'Je ne sais pas';
function _cpJetons(id, texte, options) {
  return { id: id, texte: texte, type: 'jetons', options: options.concat([_CP_NSP]) };
}
function _cpTexte(id, texte) { return { id: id, texte: texte, type: 'texte' }; }

var COMPARER_BLOC_B = {
  B1: {
    titre: 'En emploi : rester, ou vous former / vous reconvertir',
    questions: [
      _cpJetons('anciennete', 'Depuis combien de temps dans cette entreprise ?', ['Moins d’un an', '1 à 3 ans', '3 ans et plus']),
      _cpJetons('contrat', 'Votre contrat', ['CDI', 'CDD', 'Intérim']),
      _cpJetons('metier_en_tete', 'Un métier précis en tête, ou pas encore ?', ['Un métier précis', 'Pas encore'])
    ]
  },
  B2: {
    titre: 'En emploi : rester, rupture conventionnelle, démission',
    questions: [
      _cpJetons('parle_employeur', 'Pouvez-vous en parler avec votre employeur ?', ['Oui', 'Pas encore', 'Non']),
      _cpJetons('droit_chomage', 'Auriez-vous droit au chômage en partant ?', ['Oui', 'Non', 'À vérifier']),
      _cpJetons('projet_derriere', 'Un projet derrière, ou un départ « pour partir » ?', ['Un projet', 'Pour partir'])
    ]
  },
  B3: {
    titre: 'Sans emploi : reprendre un emploi ou vous former',
    questions: [
      _cpJetons('inscrit_ft', 'Êtes-vous inscrit à France Travail ?', ['Oui', 'Non']),
      _cpJetons('duree_sans_emploi', 'Depuis combien de temps sans emploi ?', ['Moins de 6 mois', '6 mois à 1 an', 'Plus d’un an']),
      _cpJetons('metier_en_tete', 'Un métier précis en tête ?', ['Oui', 'Pas encore'])
    ]
  },
  B4: {
    titre: 'Sans emploi : reprendre vite, ou attendre le bon poste',
    questions: [
      _cpJetons('droits_are', 'Jusqu’à quand vos droits (ARE) courent-ils ?', ['Encore longtemps', 'Bientôt la fin', 'À vérifier']),
      _cpTexte('charges', 'Des charges qui rendent l’attente difficile ? (à compléter)'),
      _cpJetons('poste_realiste', 'Le « bon poste » est-il réaliste à court terme près de chez vous ?', ['Plutôt oui', 'Pas sûr', 'Plutôt non'])
    ]
  },
  B5: {
    titre: 'Se former : quelle voie',
    questions: [
      _cpJetons('mobilite', 'Pouvez-vous être mobile (permis, transport, hébergement) ?', ['Oui', 'En partie', 'Non']),
      _cpJetons('employeur_alternance', 'Un employeur prêt à vous prendre en alternance ?', ['Oui', 'Non', 'Je cherche']),
      _cpJetons('duree_revenu_reduit', 'Combien de temps avec un revenu réduit ?', ['Quelques mois', 'Environ 1 an', '2 ans et plus'])
    ]
  },
  B6: {
    titre: 'Salariat ou indépendance',
    questions: [
      _cpJetons('idee_activite', 'Une idée d’activité précise ?', ['Oui', 'Pas encore']),
      _cpJetons('are', 'Percevez-vous l’ARE ?', ['Oui', 'Non']),
      _cpTexte('filet_securite', 'Un filet de sécurité pour les premiers mois ? (à compléter)')
    ]
  },
  B8: {
    titre: 'Santé, usure, inaptitude',
    questions: [
      _cpJetons('arret_restriction', 'Un arrêt long, une restriction, une inaptitude prononcée ?', ['Oui', 'Non']),
      _cpJetons('medecine_travail', 'Avez-vous vu la médecine du travail ?', ['Oui', 'Pas encore']),
      _cpJetons('mi_temps', 'Un mi-temps thérapeutique serait-il possible ?', ['Peut-être', 'Non', 'À confirmer avec le médecin'])
    ]
  },
  B9: {
    titre: 'Handicap : votre accompagnement',
    questions: [
      _cpJetons('milieu', 'Milieu ordinaire, ou vous vous interrogez sur le milieu protégé / adapté ?', ['Milieu ordinaire', 'Je m’interroge']),
      _cpTexte('amenagement', 'Un besoin d’aménagement identifié ? (à compléter)'),
      _cpJetons('suivi', 'Êtes-vous suivi par Cap emploi, la MDPH, un autre acteur ?', ['Oui', 'Non', 'En cours'])
    ]
  },
  B10: {
    titre: 'Mobilité, projet de vie',
    questions: [
      _cpJetons('demenager', 'Prêt à déménager ?', ['Oui', 'Sous conditions', 'Non']),
      _cpTexte('contrainte_familiale', 'Une contrainte familiale (conjoint, enfants, proche aidé) ? (à compléter)'),
      _cpJetons('ailleurs_justifie', 'À vos yeux, « ailleurs » justifie-t-il le changement ?', ['Oui', 'Pas sûr', 'Non'])
    ]
  },
  B11: {
    titre: 'Vous ne savez pas encore par où commencer',
    questions: [
      _cpTexte('idees_vagues', 'Une ou deux idées de métier ou de secteur, même vagues ? (à compléter)'),
      _cpJetons('bouger_ou_reflechir', 'D’abord bouger (travailler, un stage) ou d’abord réfléchir (bilan, CEP) ?', ['Bouger', 'Réfléchir']),
      _cpJetons('accompagne', 'Êtes-vous accompagné aujourd’hui ?', ['Oui', 'Non'])
    ]
  }
};

// Choisit la serie du bloc B a poser. Deterministe.
function comparerRouterBlocB(etat) {
  etat = etat || {};
  var pistes = (etat.pistes || []).slice(0, 3);
  if (comparerRouterForme(pistes, etat.correctionAngle) === 'orientation-first') { return 'B11'; }
  if (etat.handicap === 'rqth' || etat.handicap === 'besoin') { return 'B9'; }
  var norm = (typeof normaliserTexte === 'function') ? normaliserTexte : function (s) { return String(s).toLowerCase(); };
  var nomsDepart = pistes.map(function (p) { return norm(p.nom || ''); }).join(' ');
  switch (etat.situation) {
    case 'emploi':
      return /demiss|rupture|quitter mon poste|quitter l emploi/.test(nomsDepart) ? 'B2' : 'B1';
    case 'sans-emploi':
      return /attendre le bon|le bon poste|n importe quel/.test(nomsDepart) ? 'B4' : 'B3';
    case 'formation': return 'B5';
    case 'independant': return 'B6';
    case 'arret-sante': return 'B8';
    case 'foyer': return 'B10';
    default: return 'B1';
  }
}

// Routage DETERMINISTE de la forme de comparaison (jamais un prompt).
// pistes : [{ nom, etiquette }]. correctionAngle : 'auto' | 'tout-temps' |
// 'dabord-metiers'. Renvoie 'superposition' | 'frise' | 'mixte' |
// 'orientation-first'.
function comparerRouterForme(pistes, correctionAngle) {
  var reelles = (pistes || []).filter(function (p) {
    return p && p.nom && (p.etiquette === 'metier' || p.etiquette === 'formation' || p.etiquette === 'situation');
  });
  if (reelles.length < 2) { return 'orientation-first'; }
  var metierFormation = reelles.filter(function (p) { return p.etiquette === 'metier' || p.etiquette === 'formation'; });
  var situations = reelles.filter(function (p) { return p.etiquette === 'situation'; });

  var base;
  if (situations.length === 0) { base = 'superposition'; }
  else if (metierFormation.length >= 2) { base = 'mixte'; }
  else { base = 'frise'; }

  // Corrections demandees par la personne a l'ecran 0 bis.
  if (correctionAngle === 'tout-temps') { return 'frise'; }
  if (correctionAngle === 'dabord-metiers' && metierFormation.length >= 2) { return 'superposition'; }
  // Retour Denis 2026-09-30 : « Les deux angles, l'un apres l'autre » = l'enchainement deja prevu pour le cas mixte, propose a toute personne
  // qui a au moins deux metiers ou formations a comparer (sans prompt de plus).
  if (correctionAngle === 'les-deux' && metierFormation.length >= 2) { return 'mixte'; }
  return base;
}
// Petit echappement pour le contenu d'un <textarea> (pas d'attribut).
function echapperTexte(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Exposition Node/navigateur.
if (typeof window !== 'undefined') {
  window.pageComparerPistes = pageComparerPistes;
  window.ouvrirComparerPistes = ouvrirComparerPistes;
  window.comparerRetour = comparerRetour;
  window.comparerRetourVersPresentation = comparerRetourVersPresentation;
  window.comparerReinitialiser = comparerReinitialiser;
  window.comparerPistesExporterEtatPourSauvegarde = comparerPistesExporterEtatPourSauvegarde;
  window.comparerPistesRestaurerEtatDepuisSauvegarde = comparerPistesRestaurerEtatDepuisSauvegarde;
  // Panier de comparaison (point d'entree transversal).
  window.comparerBoutonPanier = comparerBoutonPanier;
  window.comparerPanierAjouter = comparerPanierAjouter;
  window.comparerPanierRetirer = comparerPanierRetirer;
  window.comparerPanierListe = comparerPanierListe;
  window.comparerPanierContient = comparerPanierContient;
  window.comparerPanierVider = comparerPanierVider;
  window.comparerApresNavigation = comparerApresNavigation;
  comparerInstallerHandlerPanier();
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    COMPARER_NAV_ETAPES: COMPARER_NAV_ETAPES,
    COMPARER_SITUATIONS: COMPARER_SITUATIONS,
    COMPARER_ETIQUETTES: COMPARER_ETIQUETTES,
    COMPARER_PALETTE: COMPARER_PALETTE,
    COMPARER_BLOC_B: COMPARER_BLOC_B,
    _comparerNavIndex: _comparerNavIndex,
    _comparerTerritoireLibelle: _comparerTerritoireLibelle,
    comparerLignesAChiffrer: comparerLignesAChiffrer,
    comparerUniteIncoherente: comparerUniteIncoherente,
    comparerPanierAjouter: comparerPanierAjouter,
    comparerPanierRetirer: comparerPanierRetirer,
    comparerPanierContient: comparerPanierContient,
    comparerPanierListe: comparerPanierListe,
    comparerPanierVider: comparerPanierVider,
    comparerParserDetection: comparerParserDetection,
    comparerNettoyerEtiquetteSource: comparerNettoyerEtiquetteSource,
    comparerParserCollecte: comparerParserCollecte,
    comparerParserFrise: comparerParserFrise,
    comparerParserAllerPlusLoin: comparerParserAllerPlusLoin,
    comparerGardeFouCollecte: comparerGardeFouCollecte,
    comparerFormaterValeur: comparerFormaterValeur,
    comparerTexteSurCouleur: comparerTexteSurCouleur,
    comparerApparierDossiers: comparerApparierDossiers,
    comparerNomsCorrespondent: comparerNomsCorrespondent,
    comparerValeurAffinee: comparerValeurAffinee,
    comparerExtraireNombres: comparerExtraireNombres,
    COMPARER_DIMENSIONS_REGLETTE: COMPARER_DIMENSIONS_REGLETTE,
    comparerRouterForme: comparerRouterForme,
    comparerRouterBlocB: comparerRouterBlocB,
    comparerNomVersCodeFrein: comparerNomVersCodeFrein,
    comparerDateCourte: comparerDateCourte,
    echapperTexte: echapperTexte
  };
}
