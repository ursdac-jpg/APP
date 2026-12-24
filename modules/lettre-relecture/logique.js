// « Faire relire ma lettre » : logique pure, sans DOM (testée sous Node, tests/lettreRelecture.test.js).
// Consigne 1044 (23/12/2026), maquette validée : docs/MAQUETTE_RELECTURE_LETTRE_2026-12-23.html.
// La demande elle-même est dans prompts/lettre-relecture.md. Ici : la remplir, juger ce que la personne colle, ajouter la version.
// La première lettre n'est jamais écrasée : c'est la seule garantie que la relecture ne fait pas perdre en qualité.

var RELECTURE_AXE = 'Avec vos réponses';

var RELECTURE_MESSAGES = {
  questions: '<strong>Ce n’est pas encore la lettre.</strong> Vous avez peut-être copié les questions. Retournez sur ChatGPT, répondez-lui, puis copiez la lettre qu’il écrit.',
  demande: '<strong>Vous avez collé la demande, pas la réponse.</strong> Retournez sur ChatGPT, collez la demande et envoyez-la, répondez à ses questions, puis copiez la lettre qu’il écrit.',
  identique: '<strong>C’est la même lettre qu’avant.</strong> Sur ChatGPT, répondez à ses questions, puis copiez la nouvelle lettre qu’il écrit.'
};

function relectureDemande(modele, profil, lettre) {
  var l = lettre || {};
  var json = JSON.stringify({ versions: [{ angle: l.angle || 'Première version', objet: l.objet || '', texte: l.texte || '', texteCourt: l.texteCourt || '' }] });
  return String(modele || '')
    .replace('{{PROFIL}}', function () { return String(profil || '').trim(); })
    .replace('{{LETTRE}}', function () { return json; });
}

// L'application promet que le nom, l'adresse et les coordonnées ne sont jamais transmis : une lettre retouchée à la main peut en contenir.
function relectureSansCoordonnees(lettre, valeurs) {
  var copie = Object.assign({}, lettre);
  ['objet', 'texte', 'texteCourt'].forEach(function (champ) {
    var t = String(copie[champ] || '');
    (valeurs || []).forEach(function (v) { if (v && String(v).trim().length > 2) { t = t.split(v).join(''); } });
    copie[champ] = t;
  });
  return copie;
}

// La demande contient la lettre actuelle au même format que la réponse : collée par erreur, elle serait prise pour la nouvelle lettre.
// Rend le texte à analyser : ce qui suit la demande si la personne a copié toute la conversation, null s'il n'y a que la demande.
function relectureSansLaDemande(texte) {
  var t = String(texte || '');
  if (!/TON PREMIER MESSAGE|SA LETTRE ACTUELLE|CE QUE LA PERSONNE A DIT/i.test(t)) { return t; }
  var fin = /au m[eê]me format que\s*«?\s*SA LETTRE ACTUELLE\s*»?\s*\.?/gi, m, apres = -1;
  while ((m = fin.exec(t)) !== null) { apres = fin.lastIndex; }
  if (apres === -1) { return null; }
  var reste = t.slice(apres);
  return /\{\s*[\\"“]/.test(reste) ? reste : null;
}

function _relectureComparable(t) {
  return String(t || '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-zàâçéèêëîïôûùüœ0-9]+/g, ' ').trim();
}

function relectureDemandeUneRencontre(texte) {
  return /rencontr|un entretien|en entretien|(échanger|echanger) avec vous|(vous|me) recevoir/i.test(String(texte || ''));
}

// analyser : l'analyseur de la lettre déjà utilisé à l'import (analyserReponseIALettre). Rend { ok, personnalise? , version? }.
function relectureVerdict(texte, texteAvant, analyser) {
  var reste = relectureSansLaDemande(texte);
  if (reste === null) { return { ok: false, personnalise: { texte: RELECTURE_MESSAGES.demande } }; }
  var r = analyser(reste);
  var version = r && r.succes ? r.valeurs.versions.filter(function (v) { return !!v.texte; })[0] : null;
  if (!version) { return { ok: false, personnalise: { texte: RELECTURE_MESSAGES.questions } }; }
  if (_relectureComparable(version.texte) === _relectureComparable(texteAvant)) { return { ok: false, personnalise: { texte: RELECTURE_MESSAGES.identique } }; }
  return { ok: true, version: version };
}

// Ajoute la lettre relue à côté des autres et la sélectionne. etatLettre = dossier.ia.lettre ; source = la version envoyée à la relecture.
function relectureAjouterVersion(etatLettre, version, source) {
  if (!etatLettre.versions) { etatLettre.versions = []; }
  var s = source || {};
  // Ancienne session sans liste de versions : la lettre actuelle y entre d'abord, pour ne pas la perdre.
  if (!etatLettre.versions.length && s.texte) { etatLettre.versions.push({ angle: s.angle || '', objet: s.objet || '', texte: s.texte, texteCourt: s.texteCourt || '' }); }
  var nouvelle = { angle: RELECTURE_AXE, objet: version.objet || s.objet || '', texte: version.texte, texteCourt: version.texteCourt || s.texteCourt || '' };
  etatLettre.versions.push(nouvelle);
  etatLettre.versionActive = etatLettre.versions.length - 1;
  etatLettre.lettre = { objet: nouvelle.objet, texte: nouvelle.texte, texteCourt: nouvelle.texteCourt };
  return nouvelle;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RELECTURE_AXE: RELECTURE_AXE, RELECTURE_MESSAGES: RELECTURE_MESSAGES, relectureDemande: relectureDemande,
    relectureSansLaDemande: relectureSansLaDemande, relectureSansCoordonnees: relectureSansCoordonnees, relectureDemandeUneRencontre: relectureDemandeUneRencontre,
    relectureVerdict: relectureVerdict, relectureAjouterVersion: relectureAjouterVersion };
}
