/* ============================================================
   veilleSansSite.js  --  « pas de site, c'est normal » ou « site à chercher » (outil de veille, poste de Denis)
   ------------------------------------------------------------
   Décision de Denis du 29/11/2026 : une fiche SANS SITE n'est pas toujours un manque. Une crèche, une permanence ou un petit commerce de
   proximité n'a souvent pas de site, et il ne sert à rien de le chercher. L'outil SUGGÈRE ces cas (d'après le type ou la catégorie de la
   fiche, jamais d'après une recherche) et Denis confirme d'un clic, ou renvoie la fiche dans « à chercher ».
   Les décisions de Denis sont gardées dans modules/mon-territoire/contenu/sans-site.txt (suivi par Git ; L'APPLICATION NE LIT PAS CE FICHIER) :
   « registre | identifiant | date | normal ou a-chercher ». La date est celle du clic de Denis (jamais écrite par Claude) ; au bout de
   douze mois, la décision tombe et la fiche redevient une simple suggestion.
   Aucune dépendance (Node seul).
   ============================================================ */
'use strict';

const CHEMIN = ['modules', 'mon-territoire', 'contenu', 'sans-site.txt'];
const REGISTRES = ['lieux', 'employeurs'];
const DECISIONS = ['normal', 'a-chercher'];
const VALIDITE_MOIS = 12;
const RE_ID = /^[a-z0-9][a-z0-9-]{0,120}$/;
const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ENTETE = [
  '# Fiches sans site : décision de Denis. « normal » = pas de site, c\'est normal, inutile de le chercher ; « a-chercher » = un site existe peut-être, à chercher.',
  '# L\'application NE LIT PAS ce fichier : seul l\'outil de veille s\'en sert (sas). Format : registre (lieux ou employeurs) | identifiant | date du clic de Denis | normal ou a-chercher. Au bout de douze mois, la décision tombe.'
];

// Texte -> { ok, lignes: [{ registre, id, date, decision }] } ; une ligne illisible est une erreur (jamais ignorée en silence).
function lire(texte) {
  const lignes = [];
  const brut = String(texte || '').split(/\r?\n/);
  for (let i = 0; i < brut.length; i++) {
    const l = brut[i].trim();
    if (!l || l.charAt(0) === '#') { continue; }
    const c = l.split('|').map(function (x) { return x.trim(); });
    if (c.length !== 4 || REGISTRES.indexOf(c[0]) === -1 || !RE_ID.test(c[1]) || !RE_DATE.test(c[2]) || DECISIONS.indexOf(c[3]) === -1) { return { ok: false, erreur: 'Ligne ' + (i + 1) + ' du fichier « sans site » illisible : ' + l.slice(0, 60) }; }
    lignes.push({ registre: c[0], id: c[1], date: c[2], decision: c[3] });
  }
  return { ok: true, lignes: lignes };
}

function moisEntre(depuis, jusqua) {
  const a = new Date(depuis + 'T00:00:00Z'), b = new Date(jusqua + 'T00:00:00Z');
  return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
}

// { 'lieux:identifiant': { date, decision } } pour les décisions de moins de douze mois (texte illisible : aucune décision, jamais une exception).
function decisions(texte, aujourdhui) {
  const r = lire(texte), m = {};
  if (r.ok) {
    r.lignes.forEach(function (x) {
      const mo = RE_DATE.test(String(aujourdhui || '')) ? moisEntre(x.date, aujourdhui) : 0;
      if (mo >= 0 && mo < VALIDITE_MOIS) { m[x.registre + ':' + x.id] = { date: x.date, decision: x.decision }; }
    });
  }
  return m;
}

// Applique des actions { op: 'normal' | 'a-chercher', registre, id } : écrit ou remplace la décision du jour.
// ids : { lieux: [identifiants], employeurs: [...] } (la fiche doit exister, au registre ou dans le sas). Rend { ok, texte, resume: { normal, aChercher } } ; n'écrit rien nulle part.
function appliquer(texte, actions, aujourdhui, ids) {
  if (!RE_DATE.test(String(aujourdhui || ''))) { return { ok: false, erreur: 'Date du jour illisible.' }; }
  const lu = lire(texte);
  if (!lu.ok) { return lu; }
  const lignes = lu.lignes.slice();
  const resume = { normal: 0, aChercher: 0 };
  for (const a of (Array.isArray(actions) ? actions : [])) {
    if (!a || DECISIONS.indexOf(a.op) === -1) { return { ok: false, erreur: 'Action « ' + String(a && a.op).slice(0, 20) + ' » inconnue pour le fichier « sans site ».' }; }
    if (REGISTRES.indexOf(a.registre) === -1 || !RE_ID.test(String(a.id || ''))) { return { ok: false, erreur: 'Fiche illisible (registre ou identifiant).' }; }
    if (ids && !(ids[a.registre] || []).some(function (x) { return x === a.id; })) { return { ok: false, erreur: 'La fiche « ' + a.id + ' » n\'existe ni dans le registre « ' + a.registre + ' » ni dans son sas : rien n\'est mémorisé.' }; }
    const ligne = { registre: a.registre, id: a.id, date: aujourdhui, decision: a.op };
    const i = lignes.findIndex(function (x) { return x.registre === a.registre && x.id === a.id; });
    if (i === -1) { lignes.push(ligne); } else { lignes[i] = ligne; }
    if (a.op === 'normal') { resume.normal++; } else { resume.aChercher++; }
  }
  const sortie = ENTETE.concat(lignes.map(function (x) { return x.registre + ' | ' + x.id + ' | ' + x.date + ' | ' + x.decision; })).join('\n') + '\n';
  return { ok: true, texte: sortie, resume: resume };
}

const norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
// Secteurs où un employeur LOCAL (pas une enseigne) n'a le plus souvent pas de site : commerces et artisans de proximité.
const SECTEURS_PROXIMITE = ['artisanat-bouche', 'coiffure-esthetique', 'hotellerie-restauration', 'commerce-vente', 'btp', 'automobile', 'artisanat', 'animalier', 'proprete'];
const RE_CRECHE = /\b(creche|micro-creche|multi-accueil|multiaccueil|halte-garderie|halte garderie|relais petite enfance|lieu d'accueil enfants-parents|laep)\b/;
const RE_PERMANENCE = /\b(permanence|point-justice|point justice|consultation gratuite)\b/;

// La raison pour laquelle une fiche n'a sûrement pas de site, ou '' (aucune suggestion). Ne regarde que la fiche elle-même.
function suggestion(registre, v) {
  v = v || {};
  // Les marques « Petit employeur local ; » et « Petite structure ; » : mêmes règles que l'application (source unique).
  const logique = require('../modules/mon-territoire/logique.js');
  if (registre === 'employeurs' && logique.mtPetitEmployeur(v)) { return 'petit employeur local : ces entreprises n\'ont en général pas de site'; }
  if (registre === 'lieux' && logique.mtPetiteStructure(v)) { return 'petite structure : elles n\'ont en général pas de site'; }
  if (registre === 'lieux') {
    const nom = norm(v.nom);
    if (v.type === 'petite-enfance' || RE_CRECHE.test(nom)) { return 'crèche ou accueil de la petite enfance : ces lieux n\'ont en général pas de site'; }
    if (RE_PERMANENCE.test(nom)) { return 'permanence : elle dépend d\'une autre structure et n\'a en général pas de site'; }
    if (v.type === 'service-social-secteur') { return 'service social de secteur : il dépend du Département et n\'a pas de site propre'; }
    return '';
  }
  if (registre === 'employeurs' && v.nature === 'local' && SECTEURS_PROXIMITE.indexOf(v.secteur) !== -1) { return 'commerce ou artisan de proximité : ils n\'ont souvent pas de site'; }
  return '';
}

// Annote les cartes SANS SITE : l.sansSite = { suggestion, decision, date } (decision vide tant que Denis n'a pas cliqué). Ne touche pas aux cartes qui ont un site.
// valeursDe(l) : les valeurs de la fiche (carte du sas ou ligne du registre).
function annoter(registre, lignes, texte, aujourdhui, valeursDe) {
  const dec = decisions(texte, aujourdhui);
  (lignes || []).forEach(function (l) {
    const v = (valeursDe ? valeursDe(l) : l.valeurs) || {};
    if (String(v.site || '').trim()) { return; }
    const d = dec[registre + ':' + l.id] || null;
    l.sansSite = { suggestion: suggestion(registre, v), decision: d ? d.decision : '', date: d ? d.date : '' };
  });
  return lignes;
}

module.exports = { CHEMIN: CHEMIN, ENTETE: ENTETE, DECISIONS: DECISIONS, VALIDITE_MOIS: VALIDITE_MOIS, lire: lire, decisions: decisions, appliquer: appliquer, suggestion: suggestion, annoter: annoter, moisEntre: moisEntre };
