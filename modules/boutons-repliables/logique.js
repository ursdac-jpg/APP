/* ============================================================
   Boutons repliables : logique pure (testée par Node, tests/boutonsRepliables.test.js).
   Trois flèches rangent les boutons fixes du haut : « gauche » (roue, ampoule, disquette, nouveautés), « intro » (Introduction), « droite » (Carnet, Journal, Pistes de côté).
   Règles de la consigne 1017 (20/12/2026, docs/CHANTIER_BOUTONS_ACCUEIL.md, maquette docs/MAQUETTE_BOUTONS_ACCUEIL_2026-12-20.html) :
   - à l'arrivée tout se voit, puis les groupes se rangent l'un après l'autre (droite, Introduction, gauche), une seule fois par visite ;
   - quitter l'accueil range tout ; un clic sur une flèche passe toujours avant l'automatique ;
   - le haut-parleur reste visible partout tant qu'il y a des nouveautés à voir (consigne 1023, 21/12/2026) ; dès que tout est vu, il se remplit 5 secondes puis se range, même sur sa page (consigne 1093, 25/12/2026) ; il ne reste derrière la flèche, avec son chiffre, que si la personne vient de ranger les boutons alors qu'il y avait du nouveau, et un rafraîchissement le fait ressortir (consigne 1097, 25/12/2026) ;
   - l'ampoule sortie pulse tant que la personne ne bouge pas, et rentre à son premier clic (consigne 1093) ;
   - un bouton rangé qui a quelque chose à dire sort seul ;
   - les boutons se posent par-dessus la page et ne la poussent jamais.
   ============================================================ */

var BR_GROUPES = {
  gauche: { boutons: ['btnPreferencesAffichage', 'btnAide', 'btnSessionTransfert', 'btnNouveautes'], panneaux: ['panneauPreferencesAffichage', 'panneauSessionTransfert'],
    fleche: 'flecheBoutonsGauche', classe: 'repli-gauche', libelle: 'les boutons du haut' },
  intro: { boutons: ['btnIntroduction'], panneaux: [], fleche: 'flecheIntroduction', classe: 'repli-intro', libelle: 'Introduction' },
  droite: { boutons: ['btnCarnet', 'btnJournalParcours', 'btnComparerPanier'], panneaux: ['panneauCarnet', 'panneauJournalParcours', 'panneauComparerPanier'],
    fleche: 'flecheBoutonsDroite', classe: 'repli-droite', libelle: 'les boutons de droite' }
};
var BR_NOMS = ['gauche', 'intro', 'droite'];

// Le panneau qu'ouvre chaque bouton (tant qu'il est ouvert, son bouton reste visible).
var BR_PANNEAU_DU_BOUTON = {
  btnPreferencesAffichage: 'panneauPreferencesAffichage', btnSessionTransfert: 'panneauSessionTransfert',
  btnCarnet: 'panneauCarnet', btnJournalParcours: 'panneauJournalParcours', btnComparerPanier: 'panneauComparerPanier'
};

// Temps passé sur l'accueil avant qu'un groupe se range tout seul (du moins utile au plus utile).
var BR_DELAIS = { droite: 10000, intro: 15000, gauche: 20000 };

// Les dernières secondes avant le rangement, le bouton se remplit de bleu vers le côté où il part (consigne 1021, 20/12/2026).
var BR_DUREE_REMPLISSAGE = 5000;

// Un bouton sorti parce qu'il clignote reste dehors le temps du clignotement, jamais davantage.
var BR_DUREE_SIGNAL = 11000;

// Sans clic, frappe, défilement ni toucher pendant ce temps, l'ampoule d'aide sort (1 min 30, Denis, 20/12/2026).
var BR_DELAI_AMPOULE = 90000;

// Tout vu : le haut-parleur se remplit pendant ce temps avant de se ranger.
var BR_DUREE_ADIEU = BR_DUREE_REMPLISSAGE;

// Temps sans le moindre mouvement avant que l'ampoule sortie se remette à pulser.
var BR_CALME_AMPOULE = 10000;

// Les quatre états d'un groupe : « attente » (visible, pas encore rangé), « range » (rangé tout seul), « range-main » (rangé par la personne), « sorti-main » (ressorti par la personne).
var BR_ETATS = ['attente', 'range', 'range-main', 'sorti-main'];

// Le groupe d'un bouton (par son identifiant), ou null.
function brGroupeDe(idBouton) {
  for (var i = 0; i < BR_NOMS.length; i++) {
    if (BR_GROUPES[BR_NOMS[i]].boutons.indexOf(idBouton) !== -1) { return BR_NOMS[i]; }
  }
  return null;
}

// État de départ : tout est visible.
function brEtatInitial() { return { gauche: 'attente', intro: 'attente', droite: 'attente' }; }

// Relit un état enregistré (texte) ; tout ce qui n'est pas clair redonne l'état de départ.
// Ancienne forme (avant le 20/12/2026) : true voulait dire « rangé par la personne ».
function brLireEtat(texte) {
  var etat = brEtatInitial();
  if (typeof texte !== 'string' || !texte) { return etat; }
  var obj;
  try { obj = JSON.parse(texte); } catch (e) { return etat; }
  if (!obj || typeof obj !== 'object') { return etat; }
  BR_NOMS.forEach(function (n) {
    if (obj[n] === true) { etat[n] = 'range-main'; }
    else if (BR_ETATS.indexOf(obj[n]) !== -1) { etat[n] = obj[n]; }
  });
  return etat;
}

function brEcrireEtat(etat) {
  var e = etat || brEtatInitial();
  return JSON.stringify({ gauche: e.gauche, intro: e.intro, droite: e.droite });
}

function _brCopie(etat) { return brLireEtat(brEcrireEtat(etat)); }

function brEstRange(etat, nom) { return !!etat && (etat[nom] === 'range' || etat[nom] === 'range-main'); }

// Clic sur une flèche : le choix de la personne (nouvel état, l'ancien n'est pas modifié).
function brBasculer(etat, nom) {
  var suite = _brCopie(etat);
  if (BR_NOMS.indexOf(nom) !== -1) { suite[nom] = brEstRange(suite, nom) ? 'sorti-main' : 'range-main'; }
  return suite;
}

// Rangement automatique : ne touche jamais à un groupe sur lequel la personne a déjà décidé.
function brRangerSeul(etat, nom) {
  var suite = _brCopie(etat);
  if (suite[nom] === 'attente') { suite[nom] = 'range'; }
  return suite;
}

// Faut-il ranger ce groupe maintenant ? contexte : { ms (depuis l'arrivée), accueil, premiereVisite, occupe (souris, doigt, clavier ou panneau ouvert), messageAffiche, visite (visite guidée en cours) }.
function brDoitRanger(etat, nom, contexte) {
  var c = contexte || {};
  if (!etat || etat[nom] !== 'attente' || c.visite || c.occupe) { return false; }
  if (!c.accueil) { return true; }
  if (nom === 'intro' && c.premiereVisite) { return false; }        // première visite : « Introduction » reste tant qu'on est sur l'accueil
  if (nom === 'gauche' && c.messageAffiche) { return false; }       // le message « Envie de lire plus confortablement ? » montre la roue en haut de la page
  return c.ms >= BR_DELAIS[nom];
}

// Part remplie (de 0 à 1) des boutons d'un groupe qui attend. contexte : celui de brDoitRanger, plus mouvementReduit (l'appareil limite les animations).
function brPartRemplie(etat, nom, contexte) {
  var c = contexte || {};
  if (!etat || etat[nom] !== 'attente' || !c.accueil || c.visite || c.mouvementReduit) { return 0; }
  if (nom === 'intro' && c.premiereVisite) { return 0; }
  var part = (c.ms - (BR_DELAIS[nom] - BR_DUREE_REMPLISSAGE)) / BR_DUREE_REMPLISSAGE;
  return Math.max(0, Math.min(1, part || 0));
}

// Un bouton d'un groupe rangé doit-il sortir seul ? contexte : { signal, panneauOuvert, retenu (déjà sorti et pointé), aide, nouveautes (nombre non lu), nvCachees (la personne a rangé les boutons alors qu'il y avait du nouveau, depuis le dernier chargement de la page), adieu (tout vient d'être vu : le haut-parleur se remplit avant de partir) }.
function brDoitSortir(etat, id, contexte) {
  var nom = brGroupeDe(id), c = contexte || {};
  if (!nom || !brEstRange(etat, nom) || id === 'btnIntroduction') { return false; }
  if (c.signal || c.panneauOuvert || c.retenu) { return true; }
  if (id === 'btnAide') { return !!c.aide; }
  // Le haut-parleur reste tant qu'il y a du nouveau à voir, puis le temps de se remplir, sauf si la personne vient de le ranger elle-même avec du nouveau dedans.
  if (id === 'btnNouveautes') { return !c.nvCachees && (c.nouveautes > 0 || !!c.adieu); }
  return false;
}

// L'ampoule doit-elle sortir ? contexte : { inactif (ms sans action), accueil, dejaSortie (sur cette page), absent (film en cours, application pas à l'écran, visite guidée) }.
function brAmpouleDoitSortir(etat, contexte) {
  var c = contexte || {};
  return brEstRange(etat, 'gauche') && !c.accueil && !c.dejaSortie && !c.absent && c.inactif >= BR_DELAI_AMPOULE;
}

// L'ampoule sortie doit-elle pulser ? contexte : { dehors, touchee (la personne a cliqué dessus), immobile (ms sans le moindre mouvement) }.
function brAmpoulePulse(contexte) {
  var c = contexte || {};
  return !!c.dehors && !c.touchee && c.immobile >= BR_CALME_AMPOULE;
}

// Les touches qui servent seulement à se déplacer dans la page : elles ne sont pas une activité.
var BR_TOUCHES_DEPLACEMENT = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', 'Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta'];

// Que veut dire ce geste pour l'ampoule ? « partir » : la personne s'engage (clic, frappe) ; « calmer » : elle bouge seulement (souris, défilement, doigt).
function brGesteAmpoule(type, touche) {
  if (type === 'click' || type === 'input') { return 'partir'; }
  if (type === 'keydown') { return BR_TOUCHES_DEPLACEMENT.indexOf(touche) !== -1 ? 'calmer' : 'partir'; }
  return 'calmer';
}

// Places des boutons de gauche sortis seuls : contre la flèche, le haut-parleur d'abord, les suivants à côté. Rend { identifiant: rang }.
function brPlaces(idsSortis) {
  var ordre = BR_GROUPES.gauche.boutons.filter(function (id) { return (idsSortis || []).indexOf(id) !== -1; });
  ordre.sort(function (a, b) { return (b === 'btnNouveautes') - (a === 'btnNouveautes'); });
  var places = {};
  ordre.forEach(function (id, i) { places[id] = i; });
  return places;
}

// Texte du bouton-flèche (lecteur d'écran et infobulle).
function brLibelleFleche(nom, range, sonCoupe) {
  var g = BR_GROUPES[nom];
  if (!g) { return ''; }
  return (range ? 'Montrer ' : 'Cacher ') + g.libelle + (nom === 'gauche' && range && sonCoupe ? ' (le son des films est coupé)' : '');
}

// Une classe de clignotement d'un bouton (son nom contient « pulse »).
function brEstClassePulse(nomClasse) { return typeof nomClasse === 'string' && /pulse/i.test(nomClasse); }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BR_GROUPES: BR_GROUPES, BR_NOMS: BR_NOMS, BR_DELAIS: BR_DELAIS, BR_DUREE_SIGNAL: BR_DUREE_SIGNAL, BR_DELAI_AMPOULE: BR_DELAI_AMPOULE, BR_DUREE_REMPLISSAGE: BR_DUREE_REMPLISSAGE, brPartRemplie: brPartRemplie, brAmpouleDoitSortir: brAmpouleDoitSortir, BR_DUREE_ADIEU: BR_DUREE_ADIEU, BR_CALME_AMPOULE: BR_CALME_AMPOULE, brAmpoulePulse: brAmpoulePulse, brGesteAmpoule: brGesteAmpoule,BR_PANNEAU_DU_BOUTON: BR_PANNEAU_DU_BOUTON,
    brGroupeDe: brGroupeDe, brEtatInitial: brEtatInitial, brLireEtat: brLireEtat, brEcrireEtat: brEcrireEtat, brEstRange: brEstRange, brBasculer: brBasculer,
    brRangerSeul: brRangerSeul, brDoitRanger: brDoitRanger, brDoitSortir: brDoitSortir, brPlaces: brPlaces, brLibelleFleche: brLibelleFleche, brEstClassePulse: brEstClassePulse };
}
