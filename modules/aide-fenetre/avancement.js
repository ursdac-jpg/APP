/* ============================================================
   modules/aide-fenetre/avancement.js
   « Où j'en suis » (fenêtre de l'aide) : ce que l'état GARDÉ par chaque module permet de dire, sans rien changer aux modules ni à la disquette.
   Deux choses, jamais inventées :
     - pas : [x, y] quand le module garde l'écran où la personne s'est arrêtée (c'est l'écran atteint, pas une note : revenir en arrière le fait reculer) ;
     - detail : une phrase vraie tirée de ce que le module a gardé (« 3 cartes gardées », « Plan écrit »...), pour les modules qui n'ont pas de suite d'étapes.
   Un module dont l'état ne dit rien de sûr n'a ni l'un ni l'autre : la fenêtre n'affiche alors que « Travail gardé ».
   Logique pure, testée : tests/avancement.test.js. Tous les noms commencent par av / AV (scripts classiques).
   ============================================================ */

// Les écrans de chaque module qui garde son écran en cours, dans l'ordre où la personne les rencontre.
var AV_ECRANS_ATS = ['preparer', 'choix-assistant', 'coller', 'resultat', 'emporter'];
// « masquer » est un détour de « preparer » ; « erreur-lecture » un détour de « coller » (même numéro d'étape).
var AV_ECRANS_REGARD = [['preparer', 'masquer'], ['choix-assistant'], ['coller', 'erreur-lecture'], ['regard'], ['fiche']];
var AV_ECRANS_COMPETENCES = ['documents', 'assistant', 'relecture', 'document'];
var AV_NB_PAGES_UCPM = 8;        // UCPM_NB_PAGES (modules/un-cv-plusieurs-metiers/logique.js)
var AV_NB_ECRANS_COMPARER = 9;   // COMPARER_TITRES_ECRANS (modules/comparer-pistes/index.js) : écrans 0 à 8

function avObjet(e) { return !!e && typeof e === 'object' && !Array.isArray(e); }
function avPluriel(n, un, plusieurs) { return n + ' ' + (n > 1 ? plusieurs : un); }
function avEntier(v) { var n = parseInt(v, 10); return isNaN(n) ? null : n; }

// etat : ce que le module a mis dans la disquette (collecterEtatsModulesPourSauvegarde). Renvoie { pas: [x, y] ou null, detail: texte ou '' }.
function avEtapeDepuisEtat(cle, etat) {
  var rien = { pas: null, detail: '' };
  if (!avObjet(etat)) { return rien; }
  var i, n;
  switch (cle) {
    case 'ats':
      i = AV_ECRANS_ATS.indexOf(etat.ecran === 'chez' ? 'choix-assistant' : etat.ecran);
      return i < 0 ? rien : { pas: [i + 1, AV_ECRANS_ATS.length], detail: '' };
    case 'regardRecruteur':
      for (i = 0; i < AV_ECRANS_REGARD.length; i++) {
        if (AV_ECRANS_REGARD[i].indexOf(etat.vue) !== -1) { return { pas: [i + 1, AV_ECRANS_REGARD.length], detail: '' }; }
      }
      return rien;
    case 'mesCompetences':
      i = AV_ECRANS_COMPETENCES.indexOf(etat.ecran);
      return i < 0 ? rien : { pas: [i + 1, AV_ECRANS_COMPETENCES.length], detail: '' };
    case 'unCvPlusieursMetiers':
      n = avEntier(etat.page);
      return (n === null || n < 1 || n > AV_NB_PAGES_UCPM) ? rien : { pas: [n, AV_NB_PAGES_UCPM], detail: '' };
    case 'comparerPistes':
      n = avEntier(etat.ecran);
      return (n === null || n < 0 || n >= AV_NB_ECRANS_COMPARER) ? rien : { pas: [n + 1, AV_NB_ECRANS_COMPARER], detail: '' };
    case 'cvSansAssistant':
      return { pas: null, detail: etat.ecran === 'verifier' ? 'Fiches à vérifier' : 'Classement en cours' };
    case 'candidatureExpress': {
      var morceaux = [];
      var docs = Array.isArray(etat.docs) ? etat.docs : [];
      if (docs.some(function (d) { return d && d.type === 'cv'; })) { morceaux.push('CV déposé'); }
      if (typeof etat.offre === 'string' && etat.offre.trim()) { morceaux.push('offre déposée'); }
      if (avObjet(etat.lettre) && (etat.lettre.veut === true || etat.lettre.veut === false)) { morceaux.push('réponse donnée pour la lettre'); }
      if (etat.versResultats === true) { morceaux = ['documents prêts à récupérer']; }
      return { pas: null, detail: morceaux.length ? morceaux[0].charAt(0).toUpperCase() + morceaux.join(', ').slice(1) : '' };
    }
    case 'auQuotidien': {
      var noms = avObjet(etat.metiers) ? Object.keys(etat.metiers).map(function (c) { return etat.metiers[c] && etat.metiers[c].nom; }).filter(function (x) { return typeof x === 'string'; }) : [];
      return { pas: null, detail: noms.slice(0, 3).join(', ') + (noms.length > 3 ? ' et ' + (noms.length - 3) + ' de plus' : '') };
    }
    case 'ceQuiCompte':
      n = avObjet(etat.cartes) ? Object.keys(etat.cartes).length : 0;
      return { pas: null, detail: n ? avPluriel(n, 'carte gardée', 'cartes gardées') : '' };
    case 'modelesGardes':
      n = Array.isArray(etat.liste) ? etat.liste.length : 0;
      return { pas: null, detail: n ? avPluriel(n, 'modèle gardé', 'modèles gardés') : '' };
    case 'bienUtiliserIa':
      n = Array.isArray(etat.demandes) ? etat.demandes.length : 0;
      return { pas: null, detail: n ? avPluriel(n, 'demande gardée', 'demandes gardées') : '' };
    case 'monPlan':
      return { pas: null, detail: etat.plan ? 'Plan écrit' : ((avObjet(etat.questions) && etat.questions.vise) ? 'Questions remplies, plan à écrire' : '') };
    case 'comprendreLesMetiers': {
      var parts = [];
      if (avObjet(etat.tests) && etat.tests.riasec) { parts.push('questionnaire gardé'); }
      if (etat.parActions) { parts.push('envies gardées'); }
      if (etat.synthese) { parts.push('synthèse gardée'); }
      return { pas: null, detail: parts.length ? parts[0].charAt(0).toUpperCase() + parts.join(', ').slice(1) : '' };
    }
    case 'bilanCandidature':
      return { pas: null, detail: etat.diagnostic ? 'Analyse reçue' : (etat.candidature ? 'Candidature préparée, analyse à faire' : '') };
    case 'coherenceTransversale':
      return { pas: null, detail: etat.diagnostic ? 'Analyse reçue' : (etat.dossier ? 'Dossier préparé, analyse à faire' : '') };
    default:
      return rien;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { avEtapeDepuisEtat: avEtapeDepuisEtat, AV_ECRANS_ATS: AV_ECRANS_ATS, AV_ECRANS_REGARD: AV_ECRANS_REGARD, AV_ECRANS_COMPETENCES: AV_ECRANS_COMPETENCES, AV_NB_PAGES_UCPM: AV_NB_PAGES_UCPM, AV_NB_ECRANS_COMPARER: AV_NB_ECRANS_COMPARER };
}
