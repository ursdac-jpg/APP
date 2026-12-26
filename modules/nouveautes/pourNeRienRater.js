/* ============================================================
   « Délais à ne pas rater » et « Alertes arnaques » DANS la page Nouveautés (consigne 1118, 26/12/2026 ; maquette
   docs/maquettes/maquette-nouveautes-delais-arnaques-2026-12-26.html).
   Une seule source : les données et les cartes viennent de « Comprendre le cadre », par sa façade (comprendreLeCadre...PourNeRienRater
   et comprendreLeCadreRendu...) ; rien n'est recopié ici. Ce fichier ajoute ce qui est propre aux Nouveautés : le nombre, la marque
   « Nouveau » (ajouté depuis moins de 7 jours), les onglets « Tout » et « Nouveau », la recherche, et la fiche lue sur place.
   Pas de bouton « Filtres » (Denis : il faisait presque double emploi avec l'onglet « Nouveau ») : les rubriques restent visibles.
   ============================================================ */

var _NV_PNRR = ['delais', 'arnaques'];
// Nombre de « Nouveau » pas encore regardés ; null tant que les fichiers ne sont pas lus.
var _nvNbPnrr = { delais: null, arnaques: null };
// Onglet, rubrique et mot cherché de chaque partie (gardés le temps de la visite).
var _nvPnrrChoix = { delais: { onglet: 'tout', theme: '', q: '' }, arnaques: { onglet: 'tout', theme: '', q: '' } };

var _NV_PNRR_TEXTES = {
  delais: { rubriques: 'Que vous arrive-t-il ?', toutes: 'Tout', exemple: 'Chercher un mot (arrêt, loyer, recours…)', aria: 'Chercher dans les délais', un: 'délai trouvé', plusieurs: 'délais trouvés' },
  arnaques: { rubriques: 'Reconnaître le piège', toutes: 'Toutes', exemple: 'Chercher un mot (SMS, banque, colis…)', aria: 'Chercher dans les alertes arnaques', un: 'piège trouvé', plusieurs: 'pièges trouvés' }
};

// La date d'arrivée dans l'application d'un délai, d'une date à venir (ajoute_le) ou d'une alerte (ajoutee).
function _nvPnrrDate(x) { return x.ajoute_le || x.ajoutee || ''; }
// Les éléments d'une partie sous la forme que la mémoire du « déjà vu » attend (logique.js) : { date, titre }.
function _nvPnrrElements(d, cle) {
  var liste = cle === 'arnaques' ? d.arnaques : d.delais.concat(d.dates);
  return liste.map(function (x) { return { date: _nvPnrrDate(x), titre: x.situation || x.titre }; });
}

// Lit les fichiers (une fois par session, dans « Comprendre le cadre ») pour connaître les deux nombres ; met à jour les boutons et le porte-voix.
function _nvLireNombrePnrr() {
  if (typeof comprendreLeCadreLirePourNeRienRater !== 'function') { return; }
  comprendreLeCadreLirePourNeRienRater(function (d) {
    _NV_PNRR.forEach(function (cle) {
      _nvNbPnrr[cle] = nvACompter(_nvMemoire, cle, _nvPnrrElements(d, cle), _nvAujIso()).length;
      var c = document.querySelector('[data-nv-compte="' + cle + '"]');
      if (c) { c.outerHTML = _nvCompteHtml(cle, _nvNbPnrr[cle]); }
    });
    nvMajPastille();
  });
}

function _nvPanneauPnrr() { return '<div id="nvPnrrCorps"><p class="text-center text-muted" role="status">Chargement...</p></div>'; }

function _nvBrancherPnrr(cle) {
  var zone = document.getElementById('nvPnrrCorps');
  if (!zone) { return; }
  if (typeof comprendreLeCadreLirePourNeRienRater !== 'function') { zone.innerHTML = '<p class="text-center text-muted">Cette partie ne peut pas s’afficher pour l’instant. Vous la retrouvez dans « Comprendre le cadre ».</p>'; return; }
  comprendreLeCadreLirePourNeRienRater(function (d) {
    if (document.getElementById('nvPnrrCorps') !== zone) { return; }   // la personne a changé de partie entre-temps
    _nvDessinerPnrr(zone, cle, d);
    _nvMarquerEntree(cle, _nvPnrrElements(d, cle));
  });
}

function _nvDessinerPnrr(zone, cle, d) {
  var choix = _nvPnrrChoix[cle], textes = _NV_PNRR_TEXTES[cle], aujIso = _nvAujIso();
  var neuf = function (x) { return nvEstRecent(cle, { date: _nvPnrrDate(x) }, aujIso); };
  var marque = function (x) { return neuf(x) ? '<div class="nv-pnrr-neuf"><span class="comprendre-le-cadre-chg-nouveau"><i class="bi bi-stars" aria-hidden="true"></i> Nouveau</span></div>' : ''; };
  var garder = function (x, avecRubrique) {
    if (choix.onglet === 'nouveau' && !neuf(x)) { return false; }
    if (avecRubrique && choix.theme && x.theme !== choix.theme) { return false; }
    return nvTexteContient([x.situation, x.titre, x.resume, x.quand, x.theme, x.depuis, x.sePasse, x.reconnaitre, x.quoiFaire, x.signaler, x.exemple].filter(Boolean).join(' '), choix.q);
  };
  var tous = _nvPnrrElements(d, cle), nbNeufs = tous.filter(function (e) { return nvEstRecent(cle, e, aujIso); }).length;
  var liste = (cle === 'arnaques' ? d.arnaques : d.delais).filter(function (x) { return garder(x, true); });
  var dates = cle === 'delais' ? d.dates.filter(function (x) { return garder(x, false); }) : [];
  var trouves = liste.length + dates.length;
  var cartes = cle === 'delais' ? comprendreLeCadreRenduDelais(liste, marque) : comprendreLeCadreRenduArnaques(liste, marque);
  var vide = trouves ? '' : '<div class="nv-vide"><p class="mb-2"><i class="bi bi-search" aria-hidden="true"></i> <strong>Rien ne correspond.</strong></p><button type="button" class="nv-btn-ovale" data-nv-pnrr-reinit="1"><i class="bi bi-x-circle" aria-hidden="true"></i> Tout afficher</button></div>';

  zone.innerHTML =
    _nvTeteHtml(cle, choix.onglet, nbNeufs, null, _nvSignaler(_NV_ENTREES_AFFICHAGE[cle].titre + ' (nouveautes)', '', true), undefined, undefined, tous.length) +
    '<p class="nv-pnrr-prudence">' + comprendreLeCadrePhrasePnrr(cle) + '</p>' +
    '<div class="nv-pnrr-chercher">' + _nvChampRecherche(choix.q, textes.exemple, textes.aria) + '</div>' +
    (choix.q ? '<p class="nv-pnrr-trouves" role="status"><strong>' + trouves + '</strong> ' + (trouves > 1 ? textes.plusieurs : textes.un) + '</p>' : '') +
    (cle === 'arnaques' ? comprendreLeCadreRenduConseilsArnaques() : comprendreLeCadreRenduDates(dates, marque)) +
    '<h2 class="cc-titre2">' + textes.rubriques + '</h2>' +
    '<div class="cc-puces">' + comprendreLeCadreRenduPuces(cle === 'delais' ? d.themes : d.familles, choix.theme, textes.toutes) + '</div>' +
    '<div class="nv-pnrr-liste">' + cartes + vide + '</div>' +
    comprendreLeCadreRenduOuLire(cle) +
    '<p class="nv-pnrr-bas"><button type="button" class="nv-btn-ovale" data-nv-pnrr-cadre="1"><i class="bi bi-journal-text" aria-hidden="true"></i> Voir aussi dans « Comprendre le cadre »</button></p>';

  // Redessine sans bouger l'écran ; `repere` = l'élément à qui rendre la main.
  var redessiner = function (repere) {
    var y = window.pageYOffset, q = document.getElementById('nvQ'), pos = repere === '#nvQ' && q ? q.selectionStart : null;
    var ouverts = ['.cc-urgence', '.cc-filigrane'].filter(function (s) { var bloc = zone.querySelector(s); return bloc && bloc.open; });
    _nvDessinerPnrr(zone, cle, d);
    ouverts.forEach(function (s) { var bloc = zone.querySelector(s); if (bloc) { bloc.open = true; } });   // un bloc ouvert le reste quand on trie ou cherche
    var cible = repere && zone.querySelector(repere);
    if (cible) { cible.focus({ preventScroll: true }); if (pos !== null) { cible.setSelectionRange(pos, pos); } }
    window.scrollTo(0, y);
  };
  zone.querySelectorAll('[data-nv-onglet]').forEach(function (b) {
    b.addEventListener('click', function () { choix.onglet = b.getAttribute('data-nv-onglet'); redessiner('[data-nv-onglet="' + choix.onglet + '"]'); });
  });
  zone.querySelectorAll('[data-cc-puce]').forEach(function (b) {
    b.addEventListener('click', function () { choix.theme = b.getAttribute('data-cc-puce'); redessiner('[data-cc-puce="' + choix.theme + '"]'); });
  });
  var q = zone.querySelector('#nvQ'), effacer = zone.querySelector('#nvQEffacer');
  if (q) { q.addEventListener('input', function () { choix.q = q.value; redessiner('#nvQ'); }); }
  if (effacer) { effacer.addEventListener('click', function () { choix.q = ''; redessiner('#nvQ'); }); }
  var reinit = zone.querySelector('[data-nv-pnrr-reinit]');
  if (reinit) { reinit.addEventListener('click', function () { choix.q = ''; choix.theme = ''; choix.onglet = 'tout'; redessiner('#nvQ'); }); }
  zone.querySelector('[data-nv-pnrr-cadre]').addEventListener('click', function () { _nvPoserRetour('comprendre-le-cadre'); comprendreLeCadreOuvrirPourNeRienRater(cle); });
  // La fiche s'ouvre sur place, comme dans « Droits et règles » ; ses boutons vers le module gardent « Revenir à Nouveautés ».
  comprendreLeCadreBrancherElements(zone, { label: 'Nouveautés', route: 'nouveautes', retour: function () { nvOuvrirEntree(cle); } });
}
