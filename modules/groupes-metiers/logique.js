/* ============================================================
   Métiers proposés, rangés selon le chemin à parcourir (consigne 1086, 25/12/2026).
   UNE seule règle pour les quatre chemins (« Mon projet », « Chercher un métier », « Partir de vos envies », questionnaire).
   Jamais un métier retiré, jamais un pourcentage changé : seulement des groupes, et l'ordre reçu est gardé dans chaque groupe.
   Logique pure (essayée par tests/groupesMetiers.test.js) : aucun accès à la page. Méthode : docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md.
   ============================================================ */

// Niveaux d'accès du ROME : 2 sans diplôme, 3 CAP ou BEP, 4 bac, 5 bac + 2, 6 bac + 3, 7 bac + 5, 8 études longues.
var GM_CHOIX_NIVEAU = [[2, 'Sans diplôme'], [3, 'CAP ou BEP'], [4, 'Bac'], [5, 'Bac + 2'], [6, 'Bac + 3'], [7, 'Bac + 5 ou plus'], [0, 'Ne pas répondre']];

var GM_GROUPES = [
  { cle: 'maintenant', titre: 'Accessibles avec votre niveau', aide: 'Le diplôme obligatoire est celui que vous avez, ou en dessous. Une formation peut tout de même être conseillée : touchez « En savoir plus », puis « Comment y accéder ». Certains métiers demandent aussi un permis, un agrément ou une carte : c’est écrit sur la carte.' },
  { cle: 'formation', titre: 'Avec une formation', aide: 'Une formation vous en sépare. Beaucoup de formations professionnelles, comme les titres professionnels, s’apprennent surtout par la pratique et les stages, pas comme à l’université.' },
  { cle: 'chef', titre: 'Postes de chef, de responsable ou de directeur', aide: 'Une expérience du métier est souvent demandée avant ces postes. Ils sont toujours là, si vous voulez les regarder.' },
  { cle: 'loin', titre: 'Avec des études plus longues', aide: 'Plusieurs années d’études sont demandées.' },
  { cle: 'verifier', titre: 'Niveau à vérifier', aide: 'La fiche officielle ne dit pas quel niveau il faut. La fiche du métier ou une personne du métier peut répondre.' }
];

// Le niveau connu de la personne : sa réponse à la question d'abord (0 = « ne pas répondre »), sinon ses formations saisies. null = rien d'indiqué, donc pas de groupes.
function gmNiveau(reponse, niveauFormations) {
  if (typeof reponse === 'number') { return reponse > 0 ? reponse : null; }
  return typeof niveauFormations === 'number' ? niveauFormations : null;
}

function _gmNorm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }

// « Vous avez déjà exercé ce métier » se dit seulement quand un poste saisi porte vraiment son nom (ou l'un de ses deux noms, séparés par « / »).
function gmDejaExerce(nomMetier, experiences) {
  var noms = String(nomMetier || '').split('/').map(_gmNorm).filter(Boolean);
  noms.push(_gmNorm(nomMetier));
  return (Array.isArray(experiences) ? experiences : []).some(function (e) {
    var poste = _gmNorm(e && e.poste);
    return poste.length >= 4 && noms.some(function (n) { return n === poste || (n.length >= 8 && (' ' + poste + ' ').indexOf(' ' + n + ' ') !== -1); });
  });
}

// Consigne 1154 : un poste de chef, de responsable ou de directeur jamais exercé est rangé plus bas, jamais retiré.
// Qui a déjà encadré dans le même domaine n'est pas concerné.
function gmPosteDeChef(nom) { return /^(chef|cheffe|responsable|directeur|directrice)\b/.test(_gmNorm(nom)); }
function gmChefNonExerce(nom, code, parcours) {
  var p = parcours || {}, experiences = Array.isArray(p.experiences) ? p.experiences : [];
  if (!gmPosteDeChef(nom) || gmDejaExerce(nom, experiences)) { return false; }
  var aEncadre = experiences.some(function (e) { return gmPosteDeChef(e && e.poste); });
  return !(aEncadre && code && p.domaines && p.domaines.indexOf(code.slice(0, 3)) !== -1);
}
// Quand le niveau n'est pas indiqué, il n'y a pas de groupes : ces postes passent à la fin de la liste. lire(x) rend { nom, code }.
function gmChefsEnDernier(liste, lire, parcours) {
  var chef = function (x) { var m = lire(x); return gmChefNonExerce(m.nom, m.code, parcours); };
  return liste.filter(function (x) { return !chef(x); }).concat(liste.filter(chef));
}

// Métier qui demande plus qu'un diplôme (data/pratiqueDemandee.js) : 'experience', 'pratique', ou null. Un métier déjà exercé ne demande plus rien.
function gmPratiqueDemandee(nom, code, experiences) {
  var lire = typeof pratiqueDemandee === 'function' ? pratiqueDemandee : (typeof require === 'function' ? require('../../data/pratiqueDemandee.js').pratiqueDemandee : null);
  var demande = lire ? lire(code) : null;
  return demande && !gmDejaExerce(nom, experiences) ? demande : null;
}

// Consigne 1162 : sans niveau, mais avec un permis, un agrément ou une formation écrits (data/accesSansDiplome.js).
function _gmAccesSansDiplome(code) {
  var lire = typeof accesSansDiplome === 'function' ? accesSansDiplome : (typeof require === 'function' ? require('../../data/accesSansDiplome.js').accesSansDiplome : null);
  return lire ? lire(code) : null;
}

// Le groupe d'un métier pour une personne de niveau connu.
// metier : { nom, code, niveau (null ou 0 = non précisé) } ; parcours : { experiences: dossier.experiences, domaines: ['G16', ...] }.
// Une expérience rapproche : un métier déjà exercé est accessible ; le même domaine sort un métier des « études plus longues », sans jamais le dire accessible.
function gmGroupe(metier, niveau, parcours) {
  var g = _gmGroupeNiveau(metier, niveau, parcours);
  // Seuls les postes présentés comme à portée descendent : ceux à études longues ou au niveau inconnu sont déjà plus bas.
  return (g.cle === 'maintenant' || g.cle === 'formation') && gmChefNonExerce(metier.nom, metier.code, parcours) ? { cle: 'chef', note: '' } : g;
}
function _gmGroupeNiveau(metier, niveau, parcours) {
  var p = parcours || {}, v = metier.niveau;
  if (gmDejaExerce(metier.nom, p.experiences)) { return { cle: 'maintenant', note: 'Vous avez déjà exercé ce métier.' }; }
  if (!v) {
    var a = _gmAccesSansDiplome(metier.code);
    return { cle: !a ? 'verifier' : (a[0] === 'a' ? 'maintenant' : 'formation'), note: '' };
  }
  if (v <= niveau) { return { cle: 'maintenant', note: '' }; }
  var proche = v - niveau === 1 || (niveau === 2 && v <= 4);
  var domaine = !!(metier.code && p.domaines && p.domaines.indexOf(metier.code.slice(0, 3)) !== -1);
  if (proche) { return { cle: 'formation', note: domaine ? 'Votre expérience dans ce domaine compte pour ce métier.' : '' }; }
  return domaine ? { cle: 'formation', note: 'Votre expérience dans ce domaine vous en rapproche.' } : { cle: 'loin', note: '' };
}

// Range une liste déjà ordonnée. lire(element) rend { nom, code, niveau }. Rend les groupes non vides, plus « Accessibles » même vide (la personne doit le savoir).
function gmRanger(liste, lire, niveau, parcours) {
  var experiences = (parcours || {}).experiences;
  var rangs = liste.map(function (x) {
    var m = lire(x), g = gmGroupe(m, niveau, parcours);
    return { element: x, cle: g.cle, note: g.note, apres: !!gmPratiqueDemandee(m.nom, m.code, experiences) };
  });
  return GM_GROUPES.map(function (g) {
    var siens = rangs.filter(function (r) { return r.cle === g.cle; });
    // Dans son groupe, un métier qui demande une expérience ou une longue pratique passe après les autres : jamais retiré.
    return { cle: g.cle, titre: g.titre, aide: g.aide, elements: siens.filter(function (r) { return !r.apres; }).concat(siens.filter(function (r) { return r.apres; })) };
  }).filter(function (g) { return g.cle === 'maintenant' || g.elements.length > 0; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GM_CHOIX_NIVEAU: GM_CHOIX_NIVEAU, GM_GROUPES: GM_GROUPES, gmNiveau: gmNiveau, gmDejaExerce: gmDejaExerce, gmPosteDeChef: gmPosteDeChef, gmChefNonExerce: gmChefNonExerce, gmChefsEnDernier: gmChefsEnDernier, gmPratiqueDemandee: gmPratiqueDemandee, gmGroupe: gmGroupe, gmRanger: gmRanger };
}
