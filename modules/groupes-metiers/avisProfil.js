/* ============================================================
   « Ça me parle » dans « Votre profil » (consigne 1132, maquette docs/MAQUETTE_PROFIL_CA_ME_PARLE_2026-12-26.html).
   La personne dit ce qui l'attire ; un bouton range la liste d'après ses réponses, sans rien retirer, et ajoute quelques métiers
   proches. « Pas pour moi » est le geste « Écarter » (dossier.metiersExclus). Calcul : comprendre-les-metiers/reactionsLogique.js.
   dossier.avisMetiers = { oui: [noms], range: null ou { oui, non } } : la disquette l'enregistre avec le reste du dossier.
   ============================================================ */

function avpEtat() {
  var a = dossier.avisMetiers;
  if (!a || typeof a !== 'object' || !Array.isArray(a.oui)) { a = dossier.avisMetiers = { oui: [], range: null }; }
  return a;
}
// Les noms d'un fichier de session modifié à la main sont écartés : seuls des métiers connus comptent.
function _avpConnu(n) { return typeof n === 'string' && !!metierParNom(n); }
function _avpEcartes() { return (dossier.metiersExclus || []).filter(_avpConnu); }
// Ce qui parle : des métiers connus, jamais un métier écarté depuis.
function avpOui() { var ecartes = _avpEcartes(); return avpEtat().oui.filter(function (n) { return _avpConnu(n) && ecartes.indexOf(n) === -1; }); }
function avpRange() {
  var r = avpEtat().range;
  if (!r || !Array.isArray(r.oui) || !Array.isArray(r.non)) { return null; }
  var oui = avpOui().filter(function (n) { return r.oui.indexOf(n) !== -1; });
  return oui.length ? { oui: oui, non: r.non.filter(function (n) { return _avpConnu(n); }) } : null;
}
// continuer (consigne 1148) : les métiers exercés que la personne veut reprendre. Eux seuls gardent alors l'avantage du métier déjà
// exercé, et leurs métiers proches passent devant.
function avpRanger(noms, exerces, continuer) {
  var r = avpRange(), garde = continuer || [];
  if (!r && !garde.length) { return noms; }
  // Consigne 1174 : quand ses données sont là, la note de pertinence range : ce qui parle et ce que la personne veut reprendre d'abord.
  var note = avpNoteur(garde);
  if (note) { return cmrClasserProfil(noms, note, (r ? r.oui : []).concat(garde.length ? garde : exerces || []), 0, 0).noms; }
  _cmrChargerMobilites();
  return cmrRanger(noms, garde.concat(r ? r.oui : []), r ? r.non : [],
    { fiche: metierParNom, exerces: garde.length ? garde : exerces, mobilites: typeof MOBILITES_ROME !== 'undefined' ? MOBILITES_ROME : {} });
}
// La note de pertinence des métiers de « Votre profil » (consigne 1174) : les métiers exercés (ou seulement ceux à reprendre), visés ou
// qui parlent servent de repères, et leurs gestes, supports et lieux comptent comme des choix. null tant qu'il n'y a rien à comparer.
function avpNoteur(continuer) {
  if (typeof cmrNoteur !== 'function' || typeof _cmNomsExerces !== 'function') { return null; }
  var r = avpRange(), garde = continuer || [];
  var noms = (garde.length ? garde : _cmNomsExerces()).concat(dossier.metierCible ? [dossier.metierCible] : [], r ? r.oui : []);
  var fiches = noms.filter(function (n, i) { return noms.indexOf(n) === i; }).map(metierParNom).filter(Boolean);
  var union = function (c) {
    var l = fiches.reduce(function (t, f) { return t.concat(f[c] || []); }, (dossier[c] || []).slice());
    return l.filter(function (x, i) { return l.indexOf(x) === i; });
  };
  var choix = { actions: union('actions'), activites: union('activites'), environnement: union('environnement') };
  if (!fiches.length && choix.actions.length + choix.activites.length + choix.environnement.length < 3) { return null; }
  var note = cmrNoteur(choix, fiches, r ? r.non.map(metierParNom).filter(Boolean) : []);
  return note ? function (nom) { var f = metierParNom(nom); return f ? note(f) : 0.5; } : null;
}
// [ { nom, de } ] ; presents = les noms déjà dans la page, garder(nom) = ce que la page accepte encore de proposer.
function avpAjoutes(presents, garder, continuer) {
  var r = avpRange(), oui = (continuer || []).concat(r ? r.oui : []);
  if (!oui.length) { return []; }
  _cmrChargerMobilites();
  if (typeof MOBILITES_ROME === 'undefined') { return []; }
  var niveau = gmNiveauCourant(), ecartes = dossier.metiersExclus || [];
  return cmrAjouts(baseMetiers, oui.map(metierParNom), (r ? r.non : []).map(metierParNom), { offres: offresDuMetier, mobilites: MOBILITES_ROME, exclure: function (m) {
    return presents.indexOf(m.nom) !== -1 || ecartes.indexOf(m.nom) !== -1 || cmlPeuOffres(m, function () { return false; }) || !garder(m.nom) ||
      gmChefNonExerce(m.nom, m.rome, gmParcours()) ||   // consigne 1154 : un poste de chef jamais exercé n'est pas ajouté
      (niveau !== null && gmGroupe({ nom: m.nom, code: m.rome, niveau: niveauAccesMetier(m) }, niveau, gmParcours()).cle === 'loin');
  } }).map(function (x) { return { nom: x.m.nom, de: x.de.nom }; });
}
function avpAjoutesHTML(ajouts, carte) {
  if (!ajouts.length) { return ''; }
  return '<div class="metier-groupe"><h3 class="metier-groupe-titre">D’autres, proches de ceux qui vous parlent <span class="metier-groupe-nb">' + ajouts.length + '</span></h3>' +
    '<p class="metier-groupe-aide">Ils n’étaient pas dans la liste.</p><div class="metier-cartes-grille">' + ajouts.map(function (x) { return carte(x.nom, 'Proche de « ' + x.de + ' », d’après France Travail.'); }).join('') + '</div></div>';
}
function avpBoutonsHTML(nom) {
  var v = avpOui().indexOf(nom) !== -1, n = cmvE(nom);
  return '<div class="cmr-avis" role="group" aria-label="Votre avis sur ' + n + '">' +
    '<button type="button" class="btn ' + (v ? 'btn-primary' : 'btn-outline-primary') + '" data-avp="oui" data-v="' + n + '" aria-pressed="' + v + '"><i class="bi bi-hand-thumbs-up" aria-hidden="true"></i> Ça me parle</button>' +
    '<button type="button" class="btn btn-outline-secondary" data-gm="ecarter" data-v="' + n + '"><i class="bi bi-hand-thumbs-down" aria-hidden="true"></i> Pas pour moi</button></div>';
}
function avpEnteteHTML() {
  if (!avpRange()) { return ''; }
  return '<div class="avp-entete">' + cmvEncart('bi-chat-dots', 'La liste est rangée d’après vos réponses : ce qui ressemble à ce qui vous parle est en haut.') +
    '<p><button type="button" class="btn btn-outline-secondary" data-avp="revenir"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Revenir à la liste du début</button></p></div>';
}
// Le bouton « Ranger », tant que les réponses ne sont pas celles du dernier rangement.
function avpBarreHTML() {
  var oui = avpOui(), r = avpEtat().range;
  if (!oui.length || (r && String(r.oui) === String(oui) && String(r.non) === String(_avpEcartes()))) { return ''; }
  return '<div class="avp-ranger"><span role="status"><b>' + oui.length + (oui.length > 1 ? ' métiers vous parlent.' : ' métier vous parle.') + '</b></span>' +
    '<button type="button" class="btn btn-primary" data-avp="ranger"><i class="bi bi-sort-down" aria-hidden="true"></i> Ranger la liste d’après mes réponses</button></div>';
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-avp]');
    if (!el) { return; }
    var a = avpEtat(), geste = el.getAttribute('data-avp'), nom = el.getAttribute('data-v');
    if (geste === 'oui') {
      var i = a.oui.indexOf(nom);
      if (i === -1) { a.oui.push(nom); } else { a.oui.splice(i, 1); }
      _cmrChargerMobilites();
    } else if (geste === 'ranger') { a.range = { oui: avpOui(), non: _avpEcartes() }; }
    else if (geste === 'revenir') { a.range = null; }
    else { return; }
    gmRedessiner();
    // Le haut de la liste, après un rangement ou un retour : c'est là que le changement se voit.
    var haut = geste !== 'oui' && document.querySelector(geste === 'ranger' ? '.avp-entete' : '.avp-debut');
    if (haut) { haut.scrollIntoView({ block: 'start' }); }
  });
}
