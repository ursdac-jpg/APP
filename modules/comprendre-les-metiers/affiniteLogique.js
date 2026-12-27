/* ============================================================
   Le classement des métiers proposés (27/12/2026, consigne 1174). Calcul seul, sans écran.
   Une note de 0 à 1 dit la chance qu'un métier soit jugé pertinent pour ce que la personne a dit. Les poids ont été réglés sur
   près de 800 métiers jugés pour 56 profils (docs/EVALUATION_SUGGESTIONS_2026-12-26.md), puis vérifiés sur des profils jamais vus.
   Deux réglages : « aime » quand la personne a désigné au moins un métier, « choix » quand elle n'a que ses réponses.
   profil = { actions, activites, environnement, aimes: [fiches], refus: [fiches], niveau }
   outils = { domaines, competences, offres(m), niveauMetier(m), partCompetences(a, b, competences), noteChoix(m) }
   noteChoix = la part des choix retrouvés, un choix rare pesant plus (cmrCandidats).
   ============================================================ */

var AFF_POIDS = {
  aime: { biais: -1.784, poids: { comp: 0.381, compMoy: 0.317, etiq: 0.493, domRome: 0.372, grandRome: -0.009, objets: 0.109, objetPrecis: 0.306, gestes: 0.428, purete: 0.533,
    lieu: 0.041, lieuAime: 0.324, offres: 0.218, peu: -0.399, niveauPlus: -0.751, niveauMoins: 0.144, domPrincipal: 0.415, domCommun: 0.415, domObjet: 0.347,
    domObjetAime: -0.259, domLieu: 0.366, domPrincObjet: 0.481, chef: -0.557, refusRome: -0.44, idf: 0.535, armee: -0.157 } },
  choix: { biais: -1.272, poids: { objets: 0.178, objetPrecis: 0.325, gestes: 0.484, purete: 0.572, lieu: 0.302, offres: 0.127, peu: -0.353, niveauPlus: -0.822, niveauMoins: 0.239,
    domObjet: 0.58, domLieu: 0.468, domPrincObjet: 0.684, chef: -0.509, idf: 0.712, armee: -0.152 } }
};
var AFF_SEUIL_OFFRES = 100;
var AFF_ARMEE = /arm[ée]e|militaire/i;
var AFF_CHEF = /^(chef|cheffe|responsable|directeur|directrice|cadre|coordinateur|coordonnateur)\b/i;
// Les publics et les supports que presque tous les métiers ont : ils disent peu de la matière voulue.
var AFF_COMMUNS = ['clients', 'collegues', 'documents', 'ordinateur', 'outils', 'machines', 'usagers_public', 'produits'];
// Les domaines qu'annoncent un « avec quoi » précis, puis un lieu.
var AFF_DOMAINES_OBJETS = { animaux_compagnie: ['an'], animaux_elevage: ['an'], animaux: ['an'], vegetaux: ['pl', 'nr'], aliments: ['al'], tissus_vetements: ['tx'],
  materiaux: ['ba', 'bo', 'me'], vehicules: ['ve', 'tr'], marchandises: ['lo', 'vt', 'tr'], installations_electriques: ['el'], instruments_objets_art: ['ar'],
  patients: ['so'], personnes_agees: ['ag'], enfants: ['en'], adolescents: ['fo', 'en', 'si', 'sp'], personnes_en_difficulte: ['si'], familles: ['si', 'en'],
  salaries_professionnels: ['fo', 'ad'], sites_naturels: ['nr'], batiments_locaux: ['ba', 'pr'] };
var AFF_DOMAINES_LIEUX = { domicile: ['en', 'ag', 'pr'], magasin: ['vt', 'al', 'be'], exterieur: ['nr', 'ba', 'pl'], espaces_verts: ['pl', 'nr'], cuisine: ['al'],
  usine: ['ma'], atelier: ['ar', 'bo', 'me', 'tx', 've'], entrepot_logistique: ['lo'], route: ['tr'], bureau: ['ad', 'in', 'fi'], administration: ['ad'],
  teletravail_domicile: ['in', 'ad'], sante: ['so'], social_creche: ['si', 'en'], association: ['si'], ecole_formation: ['fo'], hotel: ['ac'],
  aeroport_gare: ['ac', 'tr'], securite_penitentiaire: ['se'], evenementiel: ['sp', 'cm'] };

function _affUnis(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
// Une liste d'un métier, description écrite et signature officielle réunies.
function _affChamp(m, cle) { var s = m.signatureRome; return _affUnis([].concat(m[cle] || [], (s && s[cle]) || [])); }
function _affCommun(a, b) { var i = a.filter(function (x) { return b.indexOf(x) !== -1; }).length; return i / (a.length + b.length - i || 1); }
function _affMax(l, f) { return l.reduce(function (t, x) { return Math.max(t, f(x)); }, 0); }
function _affDomaines(m, outils) { var d = outils.domaines && outils.domaines[m.nom]; return d ? d.split(' ') : []; }
function _affVoulus(liste, table) { return _affUnis(liste.reduce(function (l, x) { return l.concat(table[x] || []); }, [])); }

// Les signaux d'un métier pour ce profil, chacun entre 0 et 1.
function affSignaux(m, profil, outils) {
  var choixObjets = profil.activites || [], choixGestes = profil.actions || [], choixLieux = profil.environnement || [], aimes = profil.aimes || [];
  var objets = _affChamp(m, 'activites'), gestes = _affChamp(m, 'actions'), lieux = _affChamp(m, 'environnement');
  var precis = choixObjets.filter(function (x) { return AFF_COMMUNS.indexOf(x) === -1; });
  var dom = _affDomaines(m, outils), domVoulus = _affVoulus(precis, AFF_DOMAINES_OBJETS), domLieux = _affVoulus(choixLieux, AFF_DOMAINES_LIEUX);
  var touche = function (l) { return dom.some(function (x) { return l.indexOf(x) !== -1; }) ? 1 : 0; };
  var offres = outils.offres ? outils.offres(m) : 0, niveau = outils.niveauMetier ? outils.niveauMetier(m) : null;
  var ecart = typeof profil.niveau === 'number' && niveau ? niveau - profil.niveau : 0;
  var s = {
    objets: choixObjets.length ? choixObjets.filter(function (x) { return objets.indexOf(x) !== -1; }).length / choixObjets.length : 0,
    objetPrecis: precis.length ? precis.filter(function (x) { return objets.indexOf(x) !== -1; }).length / precis.length : 0.5,
    gestes: choixGestes.length ? choixGestes.filter(function (x) { return gestes.indexOf(x) !== -1; }).length / choixGestes.length : 0,
    purete: gestes.length ? gestes.filter(function (x) { return choixGestes.indexOf(x) !== -1; }).length / gestes.length : 0,
    lieu: choixLieux.some(function (x) { return lieux.indexOf(x) !== -1; }) ? 1 : 0,
    offres: Math.log(1 + offres) / Math.LN10 / 4,
    peu: offres < AFF_SEUIL_OFFRES ? 1 : 0,
    niveauPlus: Math.max(0, ecart) / 4,
    niveauMoins: Math.max(0, -ecart) / 4,
    domObjet: domVoulus.length ? touche(domVoulus) : 0.5,
    domLieu: domLieux.length ? touche(domLieux) : 0.5,
    domPrincObjet: domVoulus.length ? (domVoulus.indexOf(dom[0]) !== -1 ? 1 : 0) : 0.5,
    chef: AFF_CHEF.test(m.nom) ? 1 : 0,
    idf: outils.noteChoix ? outils.noteChoix(m) : 0,
    armee: AFF_ARMEE.test(m.nom) && !aimes.some(function (a) { return AFF_ARMEE.test(a.nom); }) ? 1 : 0
  };
  if (!aimes.length) { return s; }
  var domAimes = _affUnis(aimes.reduce(function (l, a) { return l.concat(_affDomaines(a, outils)); }, []));
  var comp = function (a) {
    var c = outils.partCompetences ? outils.partCompetences(m, a, outils.competences) : null;
    return c === null ? _affCommun(gestes.concat(objets), _affChamp(a, 'actions').concat(_affChamp(a, 'activites'))) : c;
  };
  var code = String(m.rome || '?????');
  s.comp = _affMax(aimes, comp);
  s.compMoy = aimes.reduce(function (t, a) { return t + comp(a); }, 0) / aimes.length;
  s.etiq = _affMax(aimes, function (a) { return _affCommun(_affChamp(a, 'actions').concat(_affChamp(a, 'activites')), gestes.concat(objets)); });
  s.domRome = _affMax(aimes, function (a) { return a.rome && a.rome.slice(0, 3) === code.slice(0, 3) ? 1 : 0; });
  s.grandRome = _affMax(aimes, function (a) { return a.rome && a.rome.charAt(0) === code.charAt(0) ? 1 : 0; });
  s.lieuAime = _affMax(aimes, function (a) { return _affCommun(_affChamp(a, 'environnement'), lieux); });
  s.domPrincipal = _affMax(aimes, function (a) { return dom[0] && _affDomaines(a, outils)[0] === dom[0] ? 1 : 0; });
  s.domCommun = touche(domAimes);
  s.domObjetAime = domVoulus.length && s.domObjet === 0 && !s.domCommun ? 1 : 0;
  // Le même domaine officiel qu'un métier refusé, et pas celui d'un métier qui parle.
  var famille = function (l) { return l.some(function (a) { return a.rome && a.rome.slice(0, 3) === code.slice(0, 3); }); };
  s.refusRome = famille(profil.refus || []) && !famille(aimes) ? 1 : 0;
  return s;
}
// La note d'un métier, de 0 à 1.
function affNote(m, profil, outils) {
  var r = AFF_POIDS[(profil.aimes || []).length ? 'aime' : 'choix'], s = affSignaux(m, profil, outils);
  var z = Object.keys(r.poids).reduce(function (t, k) { return t + r.poids[k] * (s[k] || 0); }, r.biais);
  return 1 / (1 + Math.exp(-z));
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { AFF_POIDS: AFF_POIDS, affSignaux: affSignaux, affNote: affNote }; }
