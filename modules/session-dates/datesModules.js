/* ============================================================
   modules/session-dates/datesModules.js
   Date du dernier travail gardé, module par module (chantier « Où j'en suis » de l'ampoule d'aide, 04/12/2026).
   Pourquoi : la disquette garde l'état de chaque module mais aucune date. Cette brique la note, au même endroit pour tous les modules,
   sans rien changer dans les modules eux-mêmes : à chaque passage (changement de page, sauvegarde), on compare l'empreinte de l'état gardé par chaque module
   avec celle du passage d'avant. Si elle a changé, la date du jour est notée.
   Logique pure, testée : tests/datesModules.test.js. Tous les noms commencent par dm / DM (scripts classiques).
   Une date = « AAAA-MM-JJ » (jamais l'heure : rien de plus précis que nécessaire). Une ancienne disquette n'a pas de date : on dit « date non connue », on n'invente rien.
   ============================================================ */

// Modules dont l'état n'est pas un travail (un réglage, pas une production : voir _modulesOntUnTravail dans js/app.js).
var DM_CLES_IGNOREES = ['territoire', 'lesAides'];

function dmEmpreinte(texte) {
  var s = typeof texte === 'string' ? texte : '';
  var h = 0;
  for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
  return s.length + ':' + h;
}

// Date du jour au format AAAA-MM-JJ, à l'heure de l'appareil.
function dmDateDuJour(date) {
  var d = date instanceof Date && !isNaN(date.getTime()) ? date : new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

function dmDateValide(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) { return false; }
  var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
  return d.getFullYear() === +p[0] && d.getMonth() === +p[1] - 1 && d.getDate() === +p[2];
}

function dmEstObjetSimple(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }

// etats : { cleModule: état gardé ou null } (ce que renvoie collecterEtatsModulesPourSauvegarde).
// avant : { dates: { cle: 'AAAA-MM-JJ' }, empreintes: { cle: '12:345' } } (le passage d'avant).
// Renvoie le nouvel { dates, empreintes } : un module sans travail perd sa date ; un module dont l'état a changé reçoit la date du jour ; les autres gardent la leur.
function dmCalculer(etats, avant, aujourdhui) {
  var dates = {}, empreintes = {};
  var datesAvant = (avant && dmEstObjetSimple(avant.dates)) ? avant.dates : {};
  var empAvant = (avant && dmEstObjetSimple(avant.empreintes)) ? avant.empreintes : {};
  var jour = dmDateValide(aujourdhui) ? aujourdhui : dmDateDuJour();
  Object.keys(etats || {}).forEach(function (cle) {
    if (DM_CLES_IGNOREES.indexOf(cle) !== -1) { return; }
    var e = etats[cle];
    if (e === null || e === undefined) { return; }
    var emp = dmEmpreinte(JSON.stringify(e));
    empreintes[cle] = emp;
    if (empAvant[cle] === emp) {
      if (dmDateValide(datesAvant[cle])) { dates[cle] = datesAvant[cle]; }   // rien de changé : la date reste (ou reste inconnue)
    } else {
      dates[cle] = jour;                                                     // nouveau travail ou travail modifié
    }
  });
  return { dates: dates, empreintes: empreintes };
}

// Après une importation : les dates venues du fichier sont revérifiées (jamais crues sur parole), et les empreintes sont celles de l'état tout juste remis en place,
// pour que l'importation elle-même ne change aucune date. Une date absente reste absente (« date non connue »).
function dmRestaurer(datesFichier, etats) {
  var dates = {}, empreintes = {};
  var src = dmEstObjetSimple(datesFichier) ? datesFichier : {};
  Object.keys(etats || {}).forEach(function (cle) {
    if (DM_CLES_IGNOREES.indexOf(cle) !== -1) { return; }
    var e = etats[cle];
    if (e === null || e === undefined) { return; }
    empreintes[cle] = dmEmpreinte(JSON.stringify(e));
    if (Object.prototype.hasOwnProperty.call(src, cle) && dmDateValide(src[cle])) { dates[cle] = src[cle]; }
  });
  return { dates: dates, empreintes: empreintes };
}

// Date au format français jj/mm/aaaa (affichage), ou « Date non connue » : jamais AAAA-MM-JJ à l'écran.
function dmDateFrancaise(v) {
  if (!dmDateValide(v)) { return ''; }
  var p = v.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { dmEmpreinte: dmEmpreinte, dmDateDuJour: dmDateDuJour, dmDateValide: dmDateValide, dmCalculer: dmCalculer, dmRestaurer: dmRestaurer, dmDateFrancaise: dmDateFrancaise, DM_CLES_IGNOREES: DM_CLES_IGNOREES };
}
