/* ============================================================
   « Des situations concrètes » (consigne 1104) : choisir les situations qui départagent les métiers sortis d'un test, puis faire
   passer devant ceux dont les tâches correspondent aux réponses. Jamais un métier ajouté ni retiré, jamais un pourcentage changé.
   Logique pure (essayée par tests/situationsMetiers.test.js) : aucun accès à la page. L'écran est dans situationsEcran.js.
   parCode = COMPETENCES_ROME.parCode (code ROME -> identifiants des compétences) ; situations = data/situationsMetiers.js.
   ============================================================ */

var SIT_PAR_SERIE = 10;
var SIT_PAR_THEME = 2;

// Les situations présentes chez certains métiers de la liste et pas chez tous, pas toujours les mêmes métiers, deux au plus par thème.
function sitChoisir(codes, situations, parCode, dejaPosees, combien) {
  var deja = dejaPosees || [], voulu = combien || SIT_PAR_SERIE;
  var ensembles = {};
  situations.forEach(function (s) {
    var e = {}, n = 0;
    codes.forEach(function (c, i) { if ((parCode[c] || []).indexOf(s[0]) !== -1) { e[i] = true; n++; } });
    ensembles[s[0]] = { e: e, n: n };
  });
  var recouvrement = function (a, b) {
    var communs = 0;
    for (var i in ensembles[a].e) { if (ensembles[b].e[i]) { communs++; } }
    return communs / ((ensembles[a].n + ensembles[b].n - communs) || 1);
  };
  var prises = [], themes = {};
  while (prises.length < voulu) {
    var meilleure = null, note = 0;
    situations.forEach(function (s) {
      var id = s[0];
      if (prises.indexOf(id) !== -1 || deja.indexOf(id) !== -1 || (themes[s[1]] || 0) >= SIT_PAR_THEME || ensembles[id].n < 2) { return; }
      var proche = prises.reduce(function (t, autre) { return Math.max(t, recouvrement(id, autre)); }, 0);
      var n = Math.min(ensembles[id].n / codes.length, 0.5) * (1 - proche);
      if (n > note) { note = n; meilleure = s; }
    });
    if (!meilleure) { break; }
    prises.push(meilleure[0]);
    themes[meilleure[1]] = (themes[meilleure[1]] || 0) + 1;
  }
  return prises;
}

// Pour un métier : les situations « oui » et « non » qui font partie de ses tâches. reponses : { identifiant: 'oui' | 'non' | 'nsp' }.
function sitNote(code, reponses, parCode) {
  var oui = [], non = [];
  (parCode[code] || []).forEach(function (id) {
    if (reponses[id] === 'oui') { oui.push(id); } else if (reponses[id] === 'non') { non.push(id); }
  });
  return { oui: oui, non: non };
}

// La même liste, les métiers les plus proches des réponses devant ; à égalité, l'ordre reçu est gardé. codeDe(x) rend le code ROME.
function sitTrier(liste, codeDe, reponses, parCode) {
  return liste.map(function (x, i) {
    var n = sitNote(codeDe(x), reponses, parCode);
    return { x: x, i: i, s: n.oui.length - n.non.length };
  }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).map(function (r) { return r.x; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SIT_PAR_SERIE: SIT_PAR_SERIE, SIT_PAR_THEME: SIT_PAR_THEME, sitChoisir: sitChoisir, sitNote: sitNote, sitTrier: sitTrier };
}
