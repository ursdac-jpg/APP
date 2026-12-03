/* ============================================================
   veilleMotsFiches.js  --  « ce mot du Lexique dit-il la même chose que les fiches qui le citent ? » (outil de veille, poste de Denis, consigne 660)
   ------------------------------------------------------------
   Deux sources existent pour un même chiffre : le bloc « Les chiffres à jour » d'un mot du Lexique (data/lexique.js, champ detailsAJour) et le texte des fiches de
   « Comprendre le cadre » qui citent ce mot (champ voir_aussi_lexique, index data/lexique-renvois-cadre.js). Rien ne les relie : quand une fiche est mise à jour, le mot
   garde l'ancien chiffre. Ce module ne CHANGE RIEN : il compare et signale, jamais il ne réécrit (la valeur juste se lit sur la source officielle, pas dans une fiche).
   Deux signaux, tous deux « à regarder » (jamais bloquants) :
     1. la fiche liée a été vérifiée APRÈS le mot (verifie_le de la fiche > verifieLe du bloc du mot) : le mot est peut-être en retard ;
     2. un chiffre du bloc du mot (montant, taux, durée, année) ne se retrouve nulle part dans les fiches liées : l'un des deux textes dit autre chose.
   Les nombres d'un seul chiffre (0 à 9) sont ignorés : les fiches les écrivent souvent en lettres (« trois ans »), le signal serait presque toujours faux.
   Les lignes du bloc dont le libellé est « Textes » (références juridiques) sont ignorées. Aucune dépendance, aucun accès aux fichiers : les textes sont fournis par l'appelant.
   ============================================================ */
'use strict';

const NOMBRE_MIN = 10;
const LIBELLES_IGNORES = /^\s*textes?\b/i;

function normaliser(s) { return String(s === null || s === undefined ? '' : s).toLowerCase().replace(/[  ]/g, ' '); }

// Les nombres d'un texte, sous une forme comparable : « 1 041,59 » et « 1041.59 » donnent « 1041.59 ». Doublons retirés, nombres d'un seul chiffre ignorés.
function nombresDe(texte) {
  const trouves = normaliser(texte).match(/\d+(?:[ .]\d{3})*(?:,\d+)?/g) || [];
  const vus = {};
  trouves.forEach(function (brut) {
    const canon = brut.replace(/[ .](?=\d{3}(?:\D|$))/g, '').replace(',', '.');
    if (!/^\d+\.\d+$/.test(canon) && Number(canon) < NOMBRE_MIN) { return; }
    vus[canon] = true;
  });
  return Object.keys(vus);
}

// Le texte d'une fiche prêt pour la recherche d'un nombre : séparateurs de milliers retirés (« 12 499 » devient « 12499 »).
function texteComparable(texte) { return normaliser(texte).replace(/(\d)[ .](?=\d{3}(?:\D|$))/g, '$1'); }

function nombreDansTexte(canon, comparable) {
  return new RegExp('(^|[^\\d.,])' + canon.replace('.', '[.,]') + '([^\\d]|$)').test(comparable);
}

// Les deux niveaux d'un chiffre absent (consigne 670, 01/12/2026) : « fort » = montant, taux, durée, plafond (une erreur coûte cher, le signal est fiable) ;
// « faible » = un âge ou une année (le même nombre se retrouve presque partout ailleurs dans les fiches, le signal est souvent faux). Rien n'est retiré : le niveau ne fait que ranger.
const LIBELLE_AGE = /(^|[^a-zà-ÿ])(âges?|ages?|jeunes?|personnes? concernées?)($|[^a-zà-ÿ])/;
function niveauChiffre(libelle, canon) {
  if (/^(19|20)\d{2}$/.test(canon)) { return 'faible'; }
  if (LIBELLE_AGE.test(normaliser(libelle))) { return 'faible'; }
  return 'fort';
}

// Le niveau d'un mot d'après sa comparaison : « fort » (au moins un chiffre fort absent), « faible » (seulement des âges, des années ou une fiche plus récente dont les chiffres concordent), ou null (rien à signaler).
function niveauMot(c) {
  if (!c || c.relu) { return null; }
  if ((c.chiffresAbsents || []).some(function (x) { return x.niveau === 'fort'; })) { return 'fort'; }
  return ((c.plusRecentes || []).length || (c.chiffresAbsents || []).length) ? 'faible' : null;
}

// Compare UN mot à ses fiches liées.
//   details : le bloc du mot { verifieLe, lignes: [{ libelle, valeur }] } (ou null) ; fiches : [{ id, verifieLe, texte }] (celles qui citent ce mot).
// Rend { liees, plusRecentes, chiffresAbsents } ; chiffresAbsents n'est calculé que s'il existe au moins une fiche liée (sinon aucun recoupement n'est possible).
function comparerMot(details, fiches) {
  const liees = (fiches || []).map(function (f) { return { id: f.id, rayon: f.rayon || '', titre: f.titre || '', verifieLe: f.verifieLe || '' }; });
  const sortie = { liees: liees, plusRecentes: [], chiffresAbsents: [] };
  if (!details || details.illisible || !Array.isArray(details.lignes) || !details.lignes.length) { return sortie; }
  const dateMot = details.verifieLe || '';
  if (dateMot) { sortie.plusRecentes = liees.filter(function (f) { return f.verifieLe && f.verifieLe > dateMot; }); }
  if (!fiches || !fiches.length) { return sortie; }
  const corps = fiches.map(function (f) { return texteComparable(f.texte); }).join('\n');
  details.lignes.forEach(function (l) {
    if (LIBELLES_IGNORES.test(l.libelle || '')) { return; }
    nombresDe(l.valeur).forEach(function (n) { if (!nombreDansTexte(n, corps)) { sortie.chiffresAbsents.push({ nombre: n, libelle: l.libelle || '', niveau: niveauChiffre(l.libelle, n) }); } });
  });
  return sortie;
}

// Une date AAAA-MM-JJ écrite jour/mois/année (règle de Denis : jamais la forme technique à l'écran).
function dateFr(d) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(d || ''); }

// La phrase simple montrée à la personne qui tient l'outil, pour un mot.
function phrase(c) {
  const l = [];
  if (c.plusRecentes.length) { l.push('La fiche « ' + (c.plusRecentes[0].titre || c.plusRecentes[0].id) + ' » a été vérifiée le ' + dateFr(c.plusRecentes[0].verifieLe) + ', après ce mot' + (c.plusRecentes.length > 1 ? ' (et ' + (c.plusRecentes.length - 1) + ' autre' + (c.plusRecentes.length > 2 ? 's' : '') + ')' : '') + '.'); }
  const liste = function (tab) { return tab.slice(0, 4).map(function (x) { return x.nombre.replace('.', ',') + (x.libelle ? ' (' + x.libelle + ')' : ''); }).join(' ; ') + (tab.length > 4 ? ' ; ...' : ''); };
  const forts = c.chiffresAbsents.filter(function (x) { return x.niveau !== 'faible'; }), faibles = c.chiffresAbsents.filter(function (x) { return x.niveau === 'faible'; });
  if (forts.length) { l.push('Chiffre' + (forts.length > 1 ? 's' : '') + ' du mot absent' + (forts.length > 1 ? 's' : '') + ' de la fiche : ' + liste(forts) + '.'); }
  if (faibles.length) { l.push('Âges ou années du mot absents de la fiche (moins urgent) : ' + liste(faibles) + '.'); }
  return l.join(' ');
}

// Le contrôle de toute la liste. mots : [{ id, details }] ; renvois : { idMot: [{ ficheId, rayon, titre }] } ; lireFiche(rayon, ficheId) -> { verifieLe, texte } ou null.
// Rend { parMot: { idMot: comparaison }, resume: { avecFiche, sansFiche, plusRecentes, chiffresAbsents, aRevoir } }.
// recoupes (facultatif, consigne 667) : les identifiants des mots dont les chiffres ont été relus à la main sur leur source officielle (outils/lexique_chiffres_recoupees.txt). Un tel mot, daté, dont aucune fiche liée n'est plus récente,
// n'est plus signalé (c.relu = true, les chiffres absents restent lisibles dans la comparaison). Si une fiche liée est revérifiée plus tard que lui, le signal revient tout seul.
function controler(mots, renvois, lireFiche, recoupes) {
  const parMot = {}, resume = { avecBloc: 0, avecFiche: 0, sansFiche: 0, plusRecentes: 0, chiffresAbsents: 0, aRevoir: 0, aRevoirFort: 0, aRegarder: 0, relus: 0 };
  const relus = {}; (recoupes || []).forEach(function (id) { relus[id] = true; });
  (mots || []).forEach(function (m) {
    if (!m.details || m.details.illisible || !Array.isArray(m.details.lignes) || !m.details.lignes.length) { return; }
    resume.avecBloc++;
    const fiches = [];
    ((renvois || {})[m.id] || []).forEach(function (r) {
      const f = lireFiche ? lireFiche(r.rayon, r.ficheId) : null;
      if (f) { fiches.push({ id: r.ficheId, rayon: r.rayon, titre: r.titre, verifieLe: f.verifieLe, texte: f.texte }); }
    });
    const c = comparerMot(m.details, fiches);
    parMot[m.id] = c;
    if (!fiches.length) { resume.sansFiche++; return; }
    resume.avecFiche++;
    if (relus[m.id] && m.details.verifieLe && !c.plusRecentes.length && c.chiffresAbsents.length) { c.relu = true; resume.relus++; return; }
    if (c.plusRecentes.length) { resume.plusRecentes++; }
    if (c.chiffresAbsents.length) { resume.chiffresAbsents++; }
    if (c.plusRecentes.length || c.chiffresAbsents.length) { resume.aRevoir++; }
    const n = niveauMot(c);
    if (n === 'fort') { resume.aRevoirFort++; } else if (n === 'faible') { resume.aRegarder++; }
  });
  return { parMot: parMot, resume: resume };
}

// Lit le champ verifie_le et le texte d'une fiche « Comprendre le cadre » (markdown avec en-tête « --- »). Rend null si le texte est vide.
function lireFicheMarkdown(texte) {
  if (!texte) { return null; }
  const m = String(texte).match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  const entete = m ? m[1] : '', corps = m ? m[2] : String(texte);
  const v = entete.match(/^verifie_le:\s*["']?(\d{4}-\d{2}-\d{2})/m);
  // Les chiffres d'une fiche vivent aussi dans son en-tête : la liste « ce_qui_change_souvent » (montants, plafonds, durées) et la « phrase_generale ». Sans eux, le contrôle disait « absent » à tort.
  const ccs = entete.match(/^ce_qui_change_souvent:\s*\r?\n((?:[ \t]+-.*(?:\r?\n|$))*)/m);
  const pg = entete.match(/^phrase_generale:\s*(.+)$/m);
  return { verifieLe: v ? v[1] : '', texte: corps + '\n' + (ccs ? ccs[1] : '') + '\n' + (pg ? pg[1] : '') };
}

// L'index data/lexique-renvois-cadre.js (généré par scripts/genererRenvoisCadre.js, jamais exécuté ici) : « var LEXIQUE_RENVOIS_CADRE = { ... };" lu comme du JSON. Rend {} si illisible.
function lireRenvois(texte) {
  const d = String(texte || '').indexOf('LEXIQUE_RENVOIS_CADRE = '), f = String(texte || '').lastIndexOf('};');
  if (d < 0 || f < 0) { return {}; }
  try { return JSON.parse(String(texte).slice(d + 'LEXIQUE_RENVOIS_CADRE = '.length, f + 1)); } catch (e) { return {}; }
}

module.exports = { niveauChiffre: niveauChiffre, niveauMot: niveauMot, nombresDe: nombresDe, nombreDansTexte: nombreDansTexte, texteComparable: texteComparable,comparerMot: comparerMot, controler: controler, phrase: phrase, lireFicheMarkdown: lireFicheMarkdown, lireRenvois: lireRenvois, dateFr: dateFr, NOMBRE_MIN: NOMBRE_MIN };
