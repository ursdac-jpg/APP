/* ============================================================
   Boutons repliables : interface (pas de test Node : test navigateur obligatoire). Logique pure et règles : logique.js.
   Trois flèches (index.html) rangent les boutons fixes : celle de gauche (roue, ampoule, disquette, nouveautés), celle d'Introduction, celle de droite (Carnet, Journal, Pistes de côté).
   - Sur l'accueil les groupes se rangent l'un après l'autre ; ailleurs ils sont rangés. L'état dure toute la visite (sessionStorage), jamais davantage.
   - Les boutons glissent derrière la flèche (feuille de style : classes repli-gauche, repli-intro, repli-droite sur <body>) ; rien d'autre ne bouge.
   - Un bouton rangé qui clignote, ou dont le panneau est ouvert, sort seul (classe br-sorti), puis repart. La sortie ne dépend d'aucune animation.
   - La flèche de gauche porte le chiffre des Nouveautés tant que le haut-parleur est rangé, et le point rouge quand le son des films est coupé.
   - Les dernières secondes avant de se ranger, les boutons se remplissent de bleu (classe br-remplit) ; le compte à rebours s'arrête tant que la personne est sur l'un d'eux.
   - L'ampoule sort après un long moment sans action sur une page (jamais sur l'accueil). Elle pulse tant que la personne ne bouge pas, et rentre à son premier clic.
   - Tout vu dans les Nouveautés : le haut-parleur se remplit 5 secondes puis se range.
   ============================================================ */

var _brEtat = brEtatInitial();
var _brCle = 'aps_repli_boutons';
var _brClePremiere = 'aps_repli_premiere';
// Posée à la toute première arrivée sur l'appareil (nom repris de l'ancien clignotement de découverte de la disquette : les appareils déjà passés ne redeviennent pas « nouveaux »).
var _brCleDejaVenu = 'aps_disquette_decouverte_vue';
var _brPremiereVisite = false;
var _brDepart = 0;
var _brTic = null;
var _brDernierTic = 0;
var _brPause = {};         // groupe -> temps (ms) pendant lequel son compte à rebours est resté arrêté
var _brRangeLe = {};       // groupe -> heure de son rangement tout seul
var BR_DUREE_GLISSE = 400; // le bouton reste plein le temps de glisser derrière sa flèche
var _brDebutSignal = {};   // identifiant du bouton -> heure du début de son clignotement
var _brDerniereAction = 0;
var _brAmpouleDehors = false;
var _brAmpouleVue = {};    // page -> l'ampoule y est déjà sortie
var _brAmpouleTouchee = false;   // la personne a cliqué dessus : elle ne pulse plus
var _brDernierMouvement = 0;
var _brSouris = '';
var _brNouveautesAvant = 0;
var _brNvCachees = false;   // la personne a rangé les boutons alors qu'il y avait du nouveau ; volontairement non enregistré : un rafraîchissement l'oublie
var _brAdieu = null;       // tout vient d'être vu : { ms, dernier, minuteur } tant que le haut-parleur se remplit

function _brLireSession() {
  var texte = null;
  try { texte = sessionStorage.getItem(_brCle); } catch (e) { texte = null; }
  return brLireEtat(texte);
}
function _brEcrireSession() {
  try { sessionStorage.setItem(_brCle, brEcrireEtat(_brEtat)); } catch (e) { /* pas grave : l'état reste valable jusqu'à l'actualisation */ }
}

function _brLirePremiereVisite() {
  try {
    var session = sessionStorage.getItem(_brClePremiere);
    if (session !== null) { return session === '1'; }
    var premiere = localStorage.getItem(_brCleDejaVenu) !== '1';
    localStorage.setItem(_brCleDejaVenu, '1');
    sessionStorage.setItem(_brClePremiere, premiere ? '1' : '0');
    return premiere;
  } catch (e) { return false; }
}

// On n'écrit dans la page que ce qui change : les observateurs ci-dessous ne doivent pas se réveiller eux-mêmes sans fin.
function _brClasse(el, classe, oui) {
  if (el && el.classList.contains(classe) !== !!oui) { el.classList.toggle(classe, !!oui); }
}
function _brAttribut(el, nom, valeur) {
  if (el && el.getAttribute(nom) !== valeur) { el.setAttribute(nom, valeur); }
}

function _brSurAccueil() { return (document.documentElement.getAttribute('data-route') || 'cv') === 'cv'; }

function _brPanneauOuvert(id) {
  var p = BR_PANNEAU_DU_BOUTON[id] && document.getElementById(BR_PANNEAU_DU_BOUTON[id]);
  return !!p && !p.hidden;
}

function _brPointe(b) {
  if (!b || !b.matches) { return false; }
  try { return b.matches(':hover') || b.matches(':focus-visible'); } catch (e) { return b.matches(':hover'); }
}

function _brOccupe(nom) {
  return BR_GROUPES[nom].boutons.some(function (id) { return _brPointe(document.getElementById(id)) || _brPanneauOuvert(id); });
}

function _brNombreNouveautes() {
  var p = document.getElementById('nvPastille');
  if (!p || p.hidden) { return 0; }
  return parseInt(p.textContent, 10) || 0;
}

function _brClassesPulse(b) { return Array.prototype.filter.call(b.classList, brEstClassePulse); }

// Le bouton clignote-t-il (depuis moins de BR_DUREE_SIGNAL) ?
function _brSignal(id, b) {
  if (!_brClassesPulse(b).length) { delete _brDebutSignal[id]; return false; }
  if (!_brDebutSignal[id]) { _brDebutSignal[id] = Date.now(); setTimeout(brPlacerBoutons, BR_DUREE_SIGNAL + 50); }
  return Date.now() - _brDebutSignal[id] < BR_DUREE_SIGNAL;
}

// Sort (ou rentre) chaque bouton des groupes rangés, et range contre la flèche ceux de gauche qui sont dehors.
function brPlacerBoutons() {
  var nouveautes = _brNombreNouveautes(), sortisGauche = [];
  if (!nouveautes) { _brNvCachees = false; }
  _brSuivreAdieu(nouveautes);
  BR_NOMS.forEach(function (nom) {
    BR_GROUPES[nom].boutons.forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) { return; }
      var sortir = brDoitSortir(_brEtat, id, {
        signal: _brSignal(id, b), panneauOuvert: _brPanneauOuvert(id), retenu: b.classList.contains('br-sorti') && _brPointe(b),
        aide: _brAmpouleDehors, nouveautes: nouveautes, nvCachees: _brNvCachees, adieu: !!_brAdieu });
      _brClasse(b, 'br-sorti', sortir);
      if (sortir && nom === 'gauche') { sortisGauche.push(id); }
    });
  });
  var places = brPlaces(sortisGauche);
  BR_GROUPES.gauche.boutons.forEach(function (id) {
    var b = document.getElementById(id);
    for (var i = 0; i < BR_GROUPES.gauche.boutons.length; i++) { _brClasse(b, 'br-place-' + i, places[id] === i); }
  });
  _brClasse(document.body, 'br-nv-sorti', sortisGauche.indexOf('btnNouveautes') !== -1);
}

function _brArreterAdieu() {
  if (_brAdieu) { clearInterval(_brAdieu.minuteur); _brAdieu = null; }
}

// Le dernier élément vient d'être vu pendant que le haut-parleur est sorti : il commence à se remplir.
function _brSuivreAdieu(nouveautes) {
  var b = document.getElementById('btnNouveautes');
  if (nouveautes > 0) { _brArreterAdieu(); }
  else if (_brNouveautesAvant > 0 && b && b.classList.contains('br-sorti') && brEstRange(_brEtat, 'gauche')) {
    _brArreterAdieu();
    _brAdieu = { ms: 0, dernier: Date.now(), minuteur: setInterval(_brTicAdieu, 100) };
  }
  _brNouveautesAvant = nouveautes;
}

// Comme pour les autres boutons, le compte à rebours s'arrête tant que la personne est dessus.
function _brTicAdieu() {
  var maintenant = Date.now();
  if (!_brPointe(document.getElementById('btnNouveautes'))) { _brAdieu.ms += maintenant - _brAdieu.dernier; }
  _brAdieu.dernier = maintenant;
  if (brEstRange(_brEtat, 'gauche') && _brAdieu.ms < BR_DUREE_ADIEU) { brPeindre(); return; }
  _brArreterAdieu();
  _brRangeLe.gauche = maintenant;
  brPlacerBoutons();
  setTimeout(brPeindre, BR_DUREE_GLISSE + 50);
}

function _brTemps(nom) { return Date.now() - _brDepart - (_brPause[nom] || 0); }

// Remplit les boutons qui vont se ranger. Le haut-parleur ne se remplit pas tant qu'il a des nouveautés : il ne part pas. Une fois tout vu, il se remplit à son propre rythme.
function brPeindre() {
  var accueil = _brSurAccueil(), nouveautes = _brNombreNouveautes();
  var reduit = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  BR_NOMS.forEach(function (nom) {
    if (accueil && brEstRange(_brEtat, nom) && Date.now() - (_brRangeLe[nom] || 0) < BR_DUREE_GLISSE) { return; }
    var part = brPartRemplie(_brEtat, nom, {
      ms: _brTemps(nom), accueil: accueil, premiereVisite: _brPremiereVisite, visite: !!_brAvantVisite, mouvementReduit: reduit });
    BR_GROUPES[nom].boutons.forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) { return; }
      var p = (id === 'btnNouveautes' && nouveautes > 0) ? 0 : part;
      if (id === 'btnNouveautes' && _brAdieu) { p = reduit ? 0 : Math.min(1, _brAdieu.ms / BR_DUREE_ADIEU); }
      if (p > 0) { b.style.setProperty('--br-part', (p * 100).toFixed(1) + '%'); }
      _brClasse(b, 'br-remplit', p > 0);
    });
  });
}

// Pose tout ce qui dépend de l'état : classes sur <body>, textes des flèches, boutons sortis.
function brAppliquer() {
  BR_NOMS.forEach(function (nom) {
    var g = BR_GROUPES[nom], range = brEstRange(_brEtat, nom);
    _brClasse(document.body, g.classe, range);
    var f = document.getElementById(g.fleche);
    if (f) {
      var sonCoupe = document.documentElement.getAttribute('data-son-coupe') === '1';
      _brClasse(f, 'br-son-coupe', nom === 'gauche' && range && sonCoupe);
      var libelle = brLibelleFleche(nom, range, sonCoupe);
      _brAttribut(f, 'aria-label', libelle);
      _brAttribut(f, 'title', libelle);
      _brAttribut(f, 'aria-expanded', range ? 'false' : 'true');
    }
  });
  brPlacerBoutons();
  brPeindre();
  if (typeof window._ajusterBoutonRetourModuleExterne === 'function') { window._ajusterBoutonRetourModuleExterne(); }
}

// La flèche clignote 3 secondes quand son groupe vient de se ranger tout seul (jamais après un clic).
function _brSignalerFleche(nom) {
  var f = document.getElementById(BR_GROUPES[nom].fleche);
  if (!f) { return; }
  _brClasse(f, 'br-flash', false);
  void f.offsetWidth;
  _brClasse(f, 'br-flash', true);
  setTimeout(function () { _brClasse(f, 'br-flash', false); }, 3600);
}

// Range les groupes dont le temps est venu. Tourne tant qu'un groupe attend.
function brTic() {
  var accueil = _brSurAccueil(), change = false, maintenant = Date.now(), pas = maintenant - _brDernierTic;
  _brDernierTic = maintenant;
  BR_NOMS.forEach(function (nom) {
    var occupe = _brOccupe(nom), message = !!document.getElementById('messageAffichage');
    // La personne est sur un bouton du groupe (ou le message occupe la place) : le compte à rebours et le remplissage s'arrêtent.
    if (_brEtat[nom] === 'attente' && (occupe || (nom === 'gauche' && message))) { _brPause[nom] = (_brPause[nom] || 0) + pas; }
    var oui = brDoitRanger(_brEtat, nom, {
      ms: _brTemps(nom), accueil: accueil, premiereVisite: _brPremiereVisite, occupe: occupe,
      messageAffiche: message, visite: !!_brAvantVisite });
    if (!oui) { return; }
    _brEtat = brRangerSeul(_brEtat, nom);
    _brRangeLe[nom] = maintenant;
    change = true;
    if (accueil) { _brSignalerFleche(nom); }
  });
  if (change) { _brEcrireSession(); brAppliquer(); } else { brPeindre(); }
  if (_brTic && !BR_NOMS.some(function (n) { return _brEtat[n] === 'attente'; })) {
    clearInterval(_brTic);
    _brTic = null;
    setTimeout(brPeindre, BR_DUREE_GLISSE + 50);
  }
}

function _brRoute() { return document.documentElement.getAttribute('data-route') || 'cv'; }

function _brAbsent() {
  if (document.hidden || _brAvantVisite) { return true; }
  return Array.prototype.some.call(document.querySelectorAll('video'), function (v) { return !v.paused; });
}

function _brRentrerAmpoule() {
  if (!_brAmpouleDehors) { return; }
  _brAmpouleDehors = false;
  delete _brDebutSignal.btnAide;
  if (typeof _pulsePersistantLiberer === 'function') { _pulsePersistantLiberer('btnAide'); }
  brPlacerBoutons();
}

// Pose ou retire le pulse de l'ampoule sortie, selon que la personne bouge ou non.
function _brReglerPulseAmpoule() {
  if (!_brAmpouleDehors) { return; }
  var b = document.getElementById('btnAide');
  if (!b) { return; }
  var oui = brAmpoulePulse({ dehors: true, touchee: _brAmpouleTouchee, immobile: Date.now() - _brDernierMouvement });
  if (oui === b.classList.contains('aide-pulse-attention')) { return; }
  if (oui) { if (typeof declencherPulseAide === 'function') { declencherPulseAide(); } }
  else if (typeof _pulsePersistantLiberer === 'function') { _pulsePersistantLiberer('btnAide'); }
}

// Un geste de la personne. La souris qui bouge ou la page qui défile calment l'ampoule ; un clic ou une frappe la font rentrer.
function _brNoterGeste(ev) {
  if (ev.type === 'mousemove') {
    var souris = ev.clientX + ',' + ev.clientY;
    if (souris === _brSouris) { return; }   // la page a bougé sous une souris immobile : ce n'est pas la personne
    _brSouris = souris;
  }
  var maintenant = Date.now();
  _brDernierMouvement = maintenant;
  // La souris qui bouge ne repousse pas la sortie de l'ampoule : quelqu'un qui cherche la déplace sans rien faire.
  if (ev.type !== 'mousemove' && ev.type !== 'touchmove') { _brDerniereAction = maintenant; }
  if (!_brAmpouleDehors) { return; }
  // Un geste sur l'ampoule elle-même ne la fait pas partir avant le clic.
  if (ev.target && ev.target.closest && ev.target.closest('#btnAide')) {
    if (ev.type === 'click' || ev.type === 'keydown') { _brAmpouleTouchee = true; }
    _brReglerPulseAmpoule();
    return;
  }
  if (brGesteAmpoule(ev.type, ev.key) === 'partir') { _brRentrerAmpoule(); } else { _brReglerPulseAmpoule(); }
}

function _brSurveillerAmpoule() {
  if (_brAbsent()) { _brDerniereAction = Date.now(); return; }
  var page = _brRoute();
  if (!_brAmpouleDehors && brAmpouleDoitSortir(_brEtat, {
    inactif: Date.now() - _brDerniereAction, accueil: _brSurAccueil(), dejaSortie: !!_brAmpouleVue[page], absent: false })) {
    _brAmpouleDehors = true;
    _brAmpouleTouchee = false;
    _brAmpouleVue[page] = true;
    delete _brDebutSignal.btnAide;
    brPlacerBoutons();
  }
  _brReglerPulseAmpoule();
}

// Ranger à la main fait taire le groupe : ni clignotement en cours, ni bouton qui ressort aussitôt.
function brBasculerGroupe(nom) {
  _brEtat = brBasculer(_brEtat, nom);
  _brEcrireSession();
  if (nom === 'gauche') { _brNvCachees = brEstRange(_brEtat, nom) && _brNombreNouveautes() > 0; }
  if (brEstRange(_brEtat, nom)) {
    if (nom === 'gauche') { _brAmpouleDehors = false; }
    BR_GROUPES[nom].panneaux.forEach(function (id) { var p = document.getElementById(id); if (p) { p.hidden = true; } });
    BR_GROUPES[nom].boutons.forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) { return; }
      if (typeof _pulsePersistantLiberer === 'function') { _pulsePersistantLiberer(id); }
      _brClassesPulse(b).forEach(function (c) { b.classList.remove(c); });
      delete _brDebutSignal[id];
    });
  }
  brAppliquer();
}

// Visite guidée : les boutons visés doivent se voir ; on les sort le temps de la visite puis on remet l'état d'avant.
var _brAvantVisite = null;
function boutonsRepliablesPreparerVisite() {
  if (_brAvantVisite) { return; }
  _brAvantVisite = brLireEtat(brEcrireEtat(_brEtat));
  document.body.classList.add('repli-sans-transition');
  _brEtat = { gauche: 'sorti-main', intro: 'sorti-main', droite: 'sorti-main' };
  brAppliquer();
}
function boutonsRepliablesRestaurerApresVisite() {
  if (!_brAvantVisite) { return; }
  _brEtat = _brAvantVisite;
  _brAvantVisite = null;
  brAppliquer();
  setTimeout(function () { document.body.classList.remove('repli-sans-transition'); }, 50);
}

// Le chiffre des Nouveautés se recopie sur la flèche de gauche (il ne s'affiche que lorsque le haut-parleur est rangé).
function _brRecopierPastille() {
  var source = document.getElementById('nvPastille'), copie = document.getElementById('flechePastille');
  if (!source || !copie) { return; }
  copie.textContent = source.textContent;
  copie.hidden = source.hidden || !source.textContent;
  brPlacerBoutons();
}

// Le bouton « Revenir à ... » a besoin de la rangée du haut : tant qu'il est là, la page la garde.
function _brSuivreRetour() {
  var r = document.getElementById('btnRetourModuleExterne');
  _brClasse(document.body, 'br-retour', !!r && !r.hidden);
}

function brInitialiser() {
  var observer = function (el, options, fonction) {
    if (el && typeof MutationObserver !== 'undefined') { new MutationObserver(fonction).observe(el, options); }
  };
  BR_NOMS.forEach(function (nom) {
    var f = document.getElementById(BR_GROUPES[nom].fleche);
    if (f && !f.__brBranche) { f.__brBranche = true; f.addEventListener('click', function () { brBasculerGroupe(nom); }); }
    BR_GROUPES[nom].boutons.forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) { return; }
      observer(b, { attributes: true, attributeFilter: ['class', 'hidden'] }, brPlacerBoutons);
      b.addEventListener('mouseleave', brPlacerBoutons);
      b.addEventListener('blur', brPlacerBoutons);
    });
    BR_GROUPES[nom].panneaux.forEach(function (id) {
      observer(document.getElementById(id), { attributes: true, attributeFilter: ['hidden'] }, brPlacerBoutons);
    });
  });
  observer(document.getElementById('nvPastille'), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }, _brRecopierPastille);
  observer(document.getElementById('btnRetourModuleExterne'), { attributes: true, attributeFilter: ['hidden'] }, _brSuivreRetour);
  // Changement de page : quitter l'accueil range tout ; le haut-parleur, lui, reste tant qu'il y a du nouveau à voir.
  observer(document.documentElement, { attributes: true, attributeFilter: ['data-route'] }, function () { _brDerniereAction = Date.now(); _brRentrerAmpoule(); brTic(); brPlacerBoutons(); });
  observer(document.documentElement, { attributes: true, attributeFilter: ['data-son-coupe'] }, brAppliquer);
  ['pointerdown', 'click', 'keydown', 'wheel', 'touchstart', 'touchmove', 'mousemove', 'input', 'scroll'].forEach(function (n) { document.addEventListener(n, _brNoterGeste, { capture: true, passive: true }); });
  // Revenir dans l'application (après l'assistant en ligne, par exemple) repart de zéro.
  document.addEventListener('visibilitychange', function () { _brDerniereAction = Date.now(); });
  window.addEventListener('focus', function () { _brDerniereAction = Date.now(); });

  _brEtat = _brLireSession();
  _brPremiereVisite = _brLirePremiereVisite();
  if (_brPremiereVisite && _brEtat.intro === 'attente') { _brClasse(document.getElementById('btnIntroduction'), 'br-decouverte', true); }
  _brDepart = Date.now();
  _brDernierTic = _brDepart;
  _brDerniereAction = _brDepart;
  _brRecopierPastille();
  _brSuivreRetour();
  brAppliquer();
  _brTic = setInterval(brTic, 100);
  setInterval(_brSurveillerAmpoule, 1000);
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', brInitialiser); } else { brInitialiser(); }
}
