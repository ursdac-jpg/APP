/* ============================================================
   Métiers proposés, rangés selon le chemin à parcourir (consigne 1086, 25/12/2026).
   UNE seule règle pour les quatre chemins (« Mon projet », « Chercher un métier », « Partir de vos envies », questionnaire).
   Jamais un métier retiré, jamais un pourcentage changé : seulement des groupes, et l'ordre reçu est gardé dans chaque groupe.
   Logique pure (essayée par tests/groupesMetiers.test.js) : aucun accès à la page. Méthode : docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md.
   ============================================================ */

// Niveaux d'accès du ROME : 2 sans diplôme, 3 CAP ou BEP, 4 bac, 5 bac + 2, 6 bac + 3, 7 bac + 5, 8 études longues.
var GM_CHOIX_NIVEAU = [[2, 'Sans diplôme'], [3, 'CAP ou BEP'], [4, 'Bac'], [5, 'Bac + 2'], [6, 'Bac + 3'], [7, 'Bac + 5 ou plus'], [0, 'Ne pas répondre']];

var GM_GROUPES = [
  { cle: 'maintenant', titre: 'Accessibles avec votre niveau', aide: 'Le diplôme obligatoire est celui que vous avez, ou en dessous. Une formation peut tout de même être conseillée : touchez « Comment y accéder ».' },
  { cle: 'formation', titre: 'Avec une formation', aide: 'Une formation vous en sépare. Beaucoup de formations professionnelles, comme les titres professionnels, s’apprennent surtout par la pratique et les stages, pas comme à l’université.' },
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

// Le groupe d'un métier pour une personne de niveau connu.
// metier : { nom, code, niveau (null ou 0 = non précisé) } ; parcours : { experiences: dossier.experiences, domaines: ['G16', ...] }.
// Une expérience rapproche : un métier déjà exercé est accessible ; le même domaine sort un métier des « études plus longues », sans jamais le dire accessible.
function gmGroupe(metier, niveau, parcours) {
  var p = parcours || {}, v = metier.niveau;
  if (gmDejaExerce(metier.nom, p.experiences)) { return { cle: 'maintenant', note: 'Vous avez déjà exercé ce métier.' }; }
  if (!v) { return { cle: 'verifier', note: '' }; }
  if (v <= niveau) { return { cle: 'maintenant', note: '' }; }
  var proche = v - niveau === 1 || (niveau === 2 && v <= 4);
  var domaine = !!(metier.code && p.domaines && p.domaines.indexOf(metier.code.slice(0, 3)) !== -1);
  if (proche) { return { cle: 'formation', note: domaine ? 'Votre expérience dans ce domaine compte pour ce métier.' : '' }; }
  return domaine ? { cle: 'formation', note: 'Votre expérience dans ce domaine vous en rapproche.' } : { cle: 'loin', note: '' };
}

// Range une liste déjà ordonnée. lire(element) rend { nom, code, niveau }. Rend les groupes non vides, plus « Accessibles » même vide (la personne doit le savoir).
function gmRanger(liste, lire, niveau, parcours) {
  var rangs = liste.map(function (x) { var g = gmGroupe(lire(x), niveau, parcours); return { element: x, cle: g.cle, note: g.note }; });
  return GM_GROUPES.map(function (g) {
    return { cle: g.cle, titre: g.titre, aide: g.aide, elements: rangs.filter(function (r) { return r.cle === g.cle; }) };
  }).filter(function (g) { return g.cle === 'maintenant' || g.elements.length > 0; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GM_CHOIX_NIVEAU: GM_CHOIX_NIVEAU, GM_GROUPES: GM_GROUPES, gmNiveau: gmNiveau, gmDejaExerce: gmDejaExerce, gmGroupe: gmGroupe, gmRanger: gmRanger };
}
