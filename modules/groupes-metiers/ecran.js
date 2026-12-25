/* ============================================================
   Ce que les quatre chemins affichent en commun autour des métiers proposés (consigne 1086, maquette
   docs/MAQUETTE_SUGGESTIONS_TROIS_GROUPES_2026-12-25.html) : la question du niveau, les groupes, les lignes et les boutons ajoutés
   à chaque carte, et « Écartés par vous ». La règle de rangement est dans logique.js. Une seule source pour les quatre chemins.
   ============================================================ */

var _gmEtat = { modifier: false, plus: {}, loin: {}, acces: {}, loisirs: false };
var GM_PAR_GROUPE = 3;

function _gmE(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// Le niveau qui sert à ranger : la réponse de la personne, sinon ses formations saisies. null = pas de groupes.
function gmNiveauCourant() {
  var reponse = (typeof dossier !== 'undefined' && typeof dossier.niveauDeclare === 'number') ? dossier.niveauDeclare : null;
  return gmNiveau(reponse, niveauConnuDepuisFormations(dossier.formations));
}
function gmParcours() {
  var experiences = dossier.experiences || [];
  // Un poste écrit au féminin compte aussi sous sa forme masculine : les noms des fiches sont au masculin.
  var masculins = experiences.map(function (x) { return { poste: _nomMetierAuMasculin((x && x.poste) || '') }; });
  // Et les métiers reconnus sous un autre nom (« Caissière » : « Hôte de caisse »), pour que la note « Vous avez déjà exercé » les suive (consigne 1089).
  var reconnus = fichesExercees(experiences).map(function (f) { return { poste: f.nom }; });
  return { experiences: experiences.concat(masculins, reconnus), domaines: experienceDepuisPostes(experiences).domaines };
}

// ---------------- La question du niveau ----------------
function _gmLibelle(n) { var c = GM_CHOIX_NIVEAU.filter(function (x) { return x[0] === n; })[0]; return c ? c[1] : 'Études longues'; }
function gmLigneNiveauHTML(niveau) {
  return '<div class="cml-bloc gm-niveau"><p class="mb-0"><i class="bi bi-mortarboard" aria-hidden="true"></i> Votre niveau : <b>' + (niveau ? _gmLibelle(niveau) : 'non indiqué') + '</b></p>' +
    '<button type="button" class="btn btn-outline-secondary" data-gm="modifier">Modifier</button></div>';
}
function gmBlocNiveauHTML() {
  var repondu = typeof dossier.niveauDeclare === 'number', niveau = gmNiveauCourant();
  if ((repondu || niveau !== null) && !_gmEtat.modifier) { return gmLigneNiveauHTML(niveau); }
  return '<div class="cml-bloc gm-question"><h3>Quel est votre niveau aujourd’hui ?</h3><p class="mb-2">Il sert à ranger les métiers : ceux qui vous sont accessibles maintenant, et ceux qui demandent une formation. Aucun métier n’est retiré.</p><div class="gm-boutons">' +
    GM_CHOIX_NIVEAU.map(function (c) {
      var choisi = repondu && dossier.niveauDeclare === c[0];
      return '<button type="button" class="btn ' + (choisi ? 'btn-primary' : 'btn-outline-primary') + '" aria-pressed="' + choisi + '" data-gm="niveau" data-v="' + c[0] + '">' + c[1] + '</button>';
    }).join('') + '</div></div>';
}

// ---------------- Les groupes ----------------
// cle : la liste ('projet', 'envies', 'q', 'metier'). lire(x) rend { nom, code, niveau }. carte(x, note) rend une carte. grille : classes du conteneur des cartes.
function gmGroupesHTML(cle, elements, lire, niveau, carte, grille) {
  var groupes = gmRanger(elements, lire, niveau, gmParcours());
  var formations = groupes.some(function (g) { return g.cle === 'formation'; });
  return groupes.map(function (g) {
    var nb = g.elements.length, k = cle + '-' + g.cle;
    var h = '<div class="metier-groupe gm-groupe"><h3 class="metier-groupe-titre">' + g.titre + ' <span class="metier-groupe-nb">' + nb + '</span></h3><p class="metier-groupe-aide">' + g.aide + '</p>';
    if (!nb) { return h + '<p class="text-muted mb-0">Aucun métier de cette liste pour le moment.' + (formations ? ' Regardez ceux qui demandent une formation.' : '') + '</p></div>'; }
    if (g.cle === 'loin' && !_gmEtat.loin[cle]) {
      return h + '<button type="button" class="btn btn-outline-primary" data-gm="loin" data-v="' + cle + '"><i class="bi bi-chevron-down" aria-hidden="true"></i> Montrer ' + (nb > 1 ? 'ces ' + nb + ' métiers' : 'ce métier') + '</button></div>';
    }
    var vus = _gmEtat.plus[k] || GM_PAR_GROUPE;
    h += '<div class="' + (grille || 'metier-cartes-grille') + '">' + g.elements.slice(0, vus).map(function (r) { return carte(r.element, r.note); }).join('') + '</div>';
    return h + cmvBoutonMetiersDePlus(nb - vus, 'data-gm="plus" data-v="' + k + '"') + '</div>';
  }).join('');
}

// ---------------- Ce que chaque carte ajoute ----------------
// Lignes : niveau d'accès (sauf si la carte le dit déjà), métier réglementé, ce que l'expérience apporte.
function gmLignesCarte(code, niveau, note, sansAcces) {
  return (sansAcces ? '' : '<p class="cml-note mb-0"><i class="bi bi-mortarboard" aria-hidden="true"></i> Accès : ' + cmlLibelleNiveauAcces(niveau) + '.</p>') +
    (typeof METIERS_REGLEMENTES !== 'undefined' && METIERS_REGLEMENTES[code] ? '<p class="cml-note mb-0"><i class="bi bi-shield-check" aria-hidden="true"></i> Métier réglementé : des conditions précises sont obligatoires pour l’exercer.</p>' : '') +
    (note ? '<p class="gm-exp mb-0"><i class="bi bi-briefcase" aria-hidden="true"></i> ' + note + '</p>' : '');
}
// « Comment y accéder » : le texte officiel tel quel, chargé au premier clic.
function gmAccesHTML(code) {
  if (!code) { return ''; }
  var ouvert = !!_gmEtat.acces[code];
  var h = '<button type="button" class="btn btn-outline-primary metier-carte-bt' + (ouvert ? ' est-ouvert' : '') + '" data-gm="acces" data-v="' + _gmE(code) + '" aria-expanded="' + ouvert + '">Comment y accéder <i class="bi bi-chevron-down" aria-hidden="true"></i></button>';
  if (!ouvert) { return h; }
  var f = window.FICHES_ROME && window.FICHES_ROME[code];
  var corps = !f ? '<p class="mb-0">' + (_gmEtat.acces[code] === 'echec' ? 'Ce texte ne s’est pas chargé. Vérifiez votre connexion, puis touchez de nouveau le bouton.' : 'Chargement…') + '</p>'
    : (f.a ? String(f.a).split('\n').filter(Boolean).map(function (x) { return '<p class="mb-1">' + _gmE(x) + '</p>'; }).join('') : '<p class="mb-0">La fiche officielle ne le précise pas.</p>');
  return h + '<div class="gm-panneau">' + corps + '</div>';
}
function gmBoutonEcarterHTML(nom) {
  return '<button type="button" class="btn btn-outline-secondary gm-ecarter" data-gm="ecarter" data-v="' + _gmE(nom) + '"><i class="bi bi-x-circle" aria-hidden="true"></i> Écarter ce métier</button>';
}

// ---------------- « Idées liées à vos loisirs » ----------------
// Un loisir ne compte que si la personne dit le pratiquer régulièrement depuis plusieurs années (dossier.loisirsLongs) ; ses métiers sont montrés à part (data/loisirsMetiers.js).
function _gmLigneIdee(nom) {
  var f = metierParNom(nom);
  return '<div class="gm-ligne"><span><b>' + _gmE(nom) + '</b> <span class="cml-pill">Accès : ' + cmlLibelleNiveauAcces(f ? niveauAccesMetier(f) : null) + '</span></span><span class="gm-boutons">' +
    (f && f.rome ? '<button type="button" class="btn btn-outline-secondary" data-ouvrir-fiche-metier="' + _gmE(nom) + '"><i class="bi bi-file-earmark-person" aria-hidden="true"></i> Fiche du métier</button>' : '') +
    gmBoutonEcarterHTML(nom) + '</span></div>';
}
function gmLoisirsHTML() {
  var mes = (dossier.loisirs || []).filter(function (l) { return typeof l === 'string'; });
  if (!mes.length) { return ''; }
  var longs = mes.filter(function (l) { return (dossier.loisirsLongs || []).indexOf(l) !== -1; });
  var h = '<div class="metier-groupe gm-loisirs"><h3 class="metier-groupe-titre">Idées liées à vos loisirs</h3><p class="metier-groupe-aide">' +
    (longs.length ? 'Elles viennent seulement des loisirs que vous pratiquez depuis plusieurs années. Un loisir ne remplace ni un diplôme ni une expérience.'
      : 'Aucun loisir n’est indiqué comme pratiqué depuis plusieurs années. Vos loisirs restent sur votre CV.') + '</p>';
  longs.forEach(function (l) {
    var noms = gmSansEcartes((typeof LOISIRS_METIERS !== 'undefined' && LOISIRS_METIERS[l]) || [], function (n) { return n; });
    h += '<div class="cml-bloc"><h3>' + _gmE(l) + '</h3>' + (noms.length ? noms.map(_gmLigneIdee).join('') : '<p class="mb-0">Pas d’idée de métier pour ce loisir.</p>') + '</div>';
  });
  if (_gmEtat.loisirs) {
    h += '<div class="cml-bloc"><p class="mb-2">Touchez les loisirs que vous pratiquez <b>régulièrement depuis plusieurs années</b>. Ils peuvent donner des idées de métiers. Les autres restent sur votre CV, comme aujourd’hui.</p><div class="gm-boutons">' +
      mes.map(function (l) {
        var oui = longs.indexOf(l) !== -1;
        return '<button type="button" class="btn ' + (oui ? 'btn-primary' : 'btn-outline-primary') + '" aria-pressed="' + oui + '" data-gm="loisir" data-v="' + _gmE(l) + '"><i class="bi ' + (oui ? 'bi-check-lg' : 'bi-plus-lg') + '" aria-hidden="true"></i> ' + _gmE(l) + '</button>';
      }).join('') + '</div></div>';
  }
  return h + '<button type="button" class="btn btn-outline-primary gm-mes-loisirs" aria-expanded="' + _gmEtat.loisirs + '" data-gm="loisirs">' + (_gmEtat.loisirs ? 'Refermer la liste de mes loisirs' : 'Voir mes loisirs') + '</button></div>';
}

// ---------------- « Écartés par vous » ----------------
function gmEstEcarte(nom) { return typeof dossier !== 'undefined' && (dossier.metiersExclus || []).indexOf(nom) !== -1; }
// Une liste de propositions sans les métiers écartés ; nom(x) rend le nom du métier.
function gmSansEcartes(liste, nom) { return liste.filter(function (x) { return !gmEstEcarte(nom(x)); }); }
function gmEcarter(nom) {
  if (!dossier.metiersExclus) { dossier.metiersExclus = []; }
  if (!gmEstEcarte(nom)) { dossier.metiersExclus.push(nom); }
  var i = (dossier.metiersAjoutes || []).indexOf(nom);
  if (i !== -1) { dossier.metiersAjoutes.splice(i, 1); }
  // Retrait sans tout recalculer : les autres métiers affichés restent en place.
  if (typeof retirerDesPropositions === 'function') { retirerDesPropositions(nom); }
}
function gmReprendre(nom) {
  dossier.metiersExclus = (dossier.metiersExclus || []).filter(function (x) { return x !== nom; });
  if (typeof invaliderCacheMetiersRecommandes === 'function') { invaliderCacheMetiersRecommandes(); }
  if (typeof invaliderCachePistes === 'function') { invaliderCachePistes(); }
}
function gmBlocEcartesHTML() {
  var l = dossier.metiersExclus || [];
  if (!l.length) { return ''; }
  return '<div class="cml-bloc gm-ecartes"><h3>Écartés par vous <span class="cml-pill">' + l.length + '</span></h3><p class="mb-2">Ces métiers ne vous sont plus proposés. Vous pouvez les reprendre.</p>' +
    l.map(function (n) { return '<div class="gm-ligne"><span>' + _gmE(n) + '</span><button type="button" class="btn btn-outline-primary" data-gm="reprendre" data-v="' + _gmE(n) + '"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Reprendre</button></div>'; }).join('') + '</div>';
}

// La « première proposition » n'est jamais un métier à études longues ou au niveau inconnu quand le niveau de la personne est connu.
function gmPremiereAccessible(metier, niveau) {
  if (niveau === null) { return true; }
  var cle = gmGroupe(metier, niveau, gmParcours()).cle;
  return cle === 'maintenant' || cle === 'formation';
}

// ---------------- Clics et redessin ----------------
function gmRedessiner() {
  var y = window.scrollY;
  if (typeof pageActuelle !== 'undefined' && pageActuelle === 'revelation') { pageRevelation(true); }
  else if (typeof CMV_ROUTE !== 'undefined' && typeof pageActuelle !== 'undefined' && pageActuelle === CMV_ROUTE) {
    if (cmvEtat().vue === 'metier' && document.getElementById('pmRacine')) { pmRendre(false); } else { cmvRendre(); }
  }
  window.scrollTo(0, y);
}
var GM_ACTIONS = {
  niveau: function (v) { dossier.niveauDeclare = Number(v); _gmEtat.modifier = false; },
  modifier: function () { _gmEtat.modifier = true; },
  loin: function (v) { _gmEtat.loin[v] = true; },
  plus: function (v) { _gmEtat.plus[v] = (_gmEtat.plus[v] || GM_PAR_GROUPE) + CMV_METIERS_DE_PLUS; },
  acces: function (v) {
    if (_gmEtat.acces[v] && _gmEtat.acces[v] !== 'echec') { delete _gmEtat.acces[v]; return; }
    _gmEtat.acces[v] = true;
    if (window.FICHES_ROME && window.FICHES_ROME[v]) { return; }
    chargerFicheRome(v, function (f) { if (_gmEtat.acces[v]) { if (!f) { _gmEtat.acces[v] = 'echec'; } gmRedessiner(); } });
  },
  loisirs: function () { _gmEtat.loisirs = !_gmEtat.loisirs; },
  loisir: function (v) {
    var l = dossier.loisirsLongs || [];
    dossier.loisirsLongs = l.indexOf(v) === -1 ? l.concat([v]) : l.filter(function (x) { return x !== v; });
  },
  ecarter: function (v) { gmEcarter(v); },
  reprendre: function (v) { gmReprendre(v); }
};
if (typeof document !== 'undefined') {
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-gm]');
    if (!el) { return; }
    var fn = GM_ACTIONS[el.getAttribute('data-gm')];
    if (!fn) { return; }
    fn(el.getAttribute('data-v'));
    gmRedessiner();
  });
}
