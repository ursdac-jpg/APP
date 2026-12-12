/* ============================================================
   « Ce que fait ce métier » : QUEL MÉTIER est derrière un nom écrit ? (logique pure, aucun DOM).
   Consignes 834 et 835 (Denis, 12/12/2026). Maquette : docs/MAQUETTE_METIER_ECRIT_LIBREMENT_2026-12-12.html.
   Testée par tests/metierTaches.test.js.

   Règle : on ne devine jamais à la place de la personne.
     - le nom est celui d'un métier (masculin, féminin, autre appellation officielle) : reconnu, les tâches s'affichent ;
     - le nom est seulement proche : jusqu'à 3 noms sont proposés, la personne choisit ;
     - rien d'assez proche : rien n'est affiché.
   Sources : la base de l'application (baseMetiers), le répertoire du ROME avec ses formes féminines (REPERTOIRE_ROME,
   ligne = [intitulé, code, domaine, féminin]) et la recherche de fiche déjà en service (modules/missions-competences/rechercheFiche.js).
   ============================================================ */

var CQM_NB_NOMS = 3;          // noms proposés au plus
var CQM_SEUIL_PROPOSE = 0.6;  // en dessous, le rapprochement est trop faible pour être proposé
// Mot très général : les métiers les plus courants, rangés à la main (codes du ROME). Liste vide : le mot ne dit pas assez, rien n'est proposé.
var CQM_COURANTS = {
  vendeur: ['D1106', 'D1214', 'D1212'],
  chauffeur: ['N4105', 'N4101', 'N4103'],
  conducteur: ['N4105', 'N4103', 'N1101'],
  agent: [], employe: [], ouvrier: [], aide: [], assistant: [], responsable: [], technicien: [], operateur: [], chef: []
};

function _cqmOutils() {
  if (typeof mcNormaliser === 'function') { return { normaliser: mcNormaliser, racine: mcRacine, chercher: mcChercherFiche }; }
  var r = require('../missions-competences/rechercheFiche.js');
  return { normaliser: r.mcNormaliser, racine: r.mcRacine, chercher: r.mcChercherFiche };
}

// Clé d'un nom : ses mots, accords mis à part (« Agente d'entretien » = « Agent d'entretien »).
function cqmCle(nom) {
  var o = _cqmOutils(), t = o.normaliser(nom);
  return t ? t.split(' ').map(o.racine).join(' ') : '';
}

// Prépare une fois ce qui sert à reconnaître. sources = { base, repertoire (peut manquer), aDesTaches(code) }.
function cqmPreparer(sources) {
  var base = (sources.base || []).filter(function (m) { return m && m.nom && m.rome && sources.aDesTaches(m.rome); });
  var rep = sources.repertoire || null, tous = null, reconnus = {};
  function ranger(nom, code) { var k = cqmCle(nom); if (k && !Object.prototype.hasOwnProperty.call(reconnus, k)) { reconnus[k] = code; } }
  base.forEach(function (m) { ranger(m.nom, m.rome); ranger(m.nom.split('/')[0].split('(')[0], m.rome); });
  if (rep) {
    var lignes = [];
    rep.metiers.forEach(function (l) {
      lignes.push([l[0], l[1], l[2]]);
      if (l[3]) { lignes.push([l[3], l[1], l[2]]); }
    });
    tous = { domaines: rep.domaines, metiers: lignes };
    lignes.forEach(function (l) { if (sources.aDesTaches(l[1])) { ranger(l[0], l[1]); } });
  }
  return { base: base.map(function (m) { return { nom: m.nom, code: m.rome, mots: cqmCle(m.nom).split(' ') }; }), tous: tous, reconnus: reconnus, aDesTaches: sources.aDesTaches, complet: !!rep };
}

// Les noms à proposer : les métiers courants (mot général), puis les métiers de notre base qui reprennent tous les mots, puis les plus proches.
function _cqmProposer(nom, ctx) {
  var cle = cqmCle(nom), vus = {}, r = [], o = _cqmOutils();
  function ajouter(n, code) { if (r.length < CQM_NB_NOMS && !vus[code] && ctx.aDesTaches(code)) { vus[code] = true; r.push({ nom: n, code: code }); } }
  if (Object.prototype.hasOwnProperty.call(CQM_COURANTS, cle)) {
    CQM_COURANTS[cle].forEach(function (code) { ctx.base.filter(function (m) { return m.code === code; }).slice(0, 1).forEach(function (m) { ajouter(m.nom, m.code); }); });
    return r;
  }
  var mots = cle.split(' ').filter(function (w) { return w.length > 2; });
  if (mots.length) {
    ctx.base.filter(function (m) { return mots.every(function (w) { return m.mots.indexOf(w) !== -1; }); })
      .sort(function (a, b) { return a.nom.length - b.nom.length; }).forEach(function (m) { ajouter(m.nom, m.code); });
  }
  if (ctx.tous) { o.chercher(nom, ctx.tous).fiches.filter(function (f) { return f.score >= CQM_SEUIL_PROPOSE; }).forEach(function (f) { ajouter(f.nom, f.code); }); }
  return r;
}

// Retourne { type: 'reconnu', code } | { type: 'question', noms: [{ nom, code }] } | { type: 'rien' }.
function cqmReconnaitre(nom, ctx) {
  var cle = cqmCle(nom);
  if (!cle) { return { type: 'rien' }; }
  if (Object.prototype.hasOwnProperty.call(ctx.reconnus, cle)) { return { type: 'reconnu', code: ctx.reconnus[cle] }; }
  if (ctx.tous) {
    // Formes dites absentes du ROME (« femme de ménage », « nounou ») : intitulé identique après traduction.
    var r = _cqmOutils().chercher(nom, ctx.tous);
    if (r.niveau === 'A' && r.fiches[0].score >= 0.999 && ctx.aDesTaches(r.fiches[0].code)) { return { type: 'reconnu', code: r.fiches[0].code }; }
  }
  var noms = _cqmProposer(nom, ctx);
  return noms.length ? { type: 'question', noms: noms } : { type: 'rien' };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CQM_NB_NOMS: CQM_NB_NOMS, CQM_SEUIL_PROPOSE: CQM_SEUIL_PROPOSE, CQM_COURANTS: CQM_COURANTS, cqmCle: cqmCle, cqmPreparer: cqmPreparer, cqmReconnaitre: cqmReconnaitre };
}
