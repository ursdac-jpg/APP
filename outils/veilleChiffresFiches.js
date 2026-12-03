/* ============================================================
   veilleChiffresFiches.js  --  « une seule source pour les chiffres : la fiche » (consigne 682, 01/12/2026)
   ------------------------------------------------------------
   Un mot du Lexique qui donne un chiffre (montant, date, durée, plafond) venu d'une fiche de « Comprendre le cadre » ne tient PLUS ce chiffre lui-même :
   la fiche l'écrit une fois, dans son en-tête, sous la clé « chiffres » (une ligne par chiffre : « libellé | valeur | catégorie »), et le bloc « Les chiffres à jour »
   du mot (data/lexique.js, detailsAJour) est RECOPIÉ depuis la fiche par scripts/genererChiffresLexique.js, avec la date de vérification de la fiche.
   Le lien mot -> fiche vit dans outils/lexique_chiffres_depuis_fiches.txt (une ligne « identifiant du mot | identifiant de la fiche »).
   Ce module ne fait aucun accès aux fichiers : les textes sont fournis par l'appelant. Aucune dépendance autre que les outils de comparaison déjà en place.
   ============================================================ */
'use strict';

const mf = require('./veilleMotsFiches.js');

const MAX_LIGNES = 8; // le même plafond que le bloc du mot (lisibilité sur téléphone)

function categories() { return Object.keys(require('../scripts/reperesChiffres.js').CATEGORIES); }

// Les nombres de dix et plus écrits en lettres dans un texte (« quinze jours ouvrables », « vingt-cinq ans », « trente-six mois », « quatre-vingt-dix ») : les fiches les écrivent
// souvent ainsi, alors que l'en-tête de la fiche et le Lexique les écrivent en chiffres. Rend une liste de nombres (« 15 », « 25 »...). Les nombres d'un seul chiffre sont ignorés (comme ailleurs).
const UNITES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9 };
const SPECIAUX = { dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const DIZAINES = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
function nombresEnLettres(texte) {
  const trouves = [];
  // Un signe de ponctuation coupe : « trente. Six mois » ne fait pas trente-six.
  String(texte || '').toLowerCase().split(/[^a-zà-ÿ\- ]+/).forEach(function (segment) { lireSegment(segment.split(/[- ]+/).filter(Boolean), trouves); });
  return trouves;
}
function lireSegment(mots, trouves) {
  for (let i = 0; i < mots.length; i++) {
    const m = mots[i], suite = mots[i + 1], apres = mots[i + 2];
    let n = 0, pris = 1;
    if (m === 'quatre' && (suite === 'vingt' || suite === 'vingts')) {   // quatre-vingt(s), quatre-vingt-un... quatre-vingt-seize
      n = 80; pris = 2;
      const u = mots[i + 2], s = mots[i + 3];
      if (u === 'et' && s === 'un') { n += 1; pris = 4; } else if (SPECIAUX[u] && SPECIAUX[u] <= 16) { n += SPECIAUX[u]; pris = 3; } else if (UNITES[u] && u !== 'une') { n += UNITES[u]; pris = 3; }
    } else if (DIZAINES[m]) {
      n = DIZAINES[m];
      if (suite === 'et' && (apres === 'un' || apres === 'une')) { n += 1; pris = 3; } else if (suite === 'et' && apres === 'onze' && m === 'soixante') { n += 11; pris = 3; }
      else if (UNITES[suite] && suite !== 'une') { n += UNITES[suite]; pris = 2; }
      else if (m === 'soixante' && SPECIAUX[suite]) { n += SPECIAUX[suite]; pris = 2; }
    } else if (m === 'dix' && (suite === 'sept' || suite === 'huit' || suite === 'neuf')) { n = 10 + UNITES[suite]; pris = 2; }
    else if (SPECIAUX[m]) { n = SPECIAUX[m]; }
    if (n >= 10) { trouves.push(String(n)); i += pris - 1; }
  }
}

// Les petites quantités d'un texte : un nombre d'un seul chiffre suivi de son unité (« 5 jours », « deux mois », « de trois à six semaines », « 1 an », « 5 % »).
// Les nombres de dix et plus sont déjà contrôlés ailleurs (ils sont rares dans un texte, un nombre seul d'un chiffre ne dit rien) ; un petit nombre n'est contrôlé que
// lorsqu'il est collé à son unité. Rend une liste de clés « 5|jour » (doublons retirés), les mêmes des deux côtés (en-tête et texte) pour pouvoir les comparer.
const PETITS_MOTS = { un: '1', une: '1', deux: '2', trois: '3', quatre: '4', cinq: '5', six: '6', sept: '7', huit: '8', neuf: '9' };
const UNITE_PETITE = '(jours?|semaines?|mois|ans?|années?|heures?|trimestres?|euros?|€|%|pour\\s+cent|pourcent)(?![a-zà-ÿ])';
function uniteCanonique(u) {
  const s = u.replace(/\s+/g, ' ');
  if (/^jour/.test(s)) { return 'jour'; } if (/^semaine/.test(s)) { return 'semaine'; } if (s === 'mois') { return 'mois'; }
  if (/^an/.test(s)) { return 'an'; } if (/^heure/.test(s)) { return 'heure'; } if (/^trimestre/.test(s)) { return 'trimestre'; }
  if (/^euro|€/.test(s)) { return 'euro'; }
  return 'pourcent';
}
function quantitesDe(texte) {
  const t = mf.texteComparable(texte).replace(/(?<![-\p{L}])(une?|deux|trois|quatre|cinq|six|sept|huit|neuf)(?![-\p{L}])/gu, function (m) { return PETITS_MOTS[m]; });
  const re = new RegExp('(?<![\\d.,])(\\d+(?:\\s*(?:à|-|ou|et|/)\\s*\\d+)*)\\s*' + UNITE_PETITE, 'g');
  const vus = {}; let m;
  while ((m = re.exec(t)) !== null) {
    const unite = uniteCanonique(m[2]);
    (m[1].match(/\d+/g) || []).forEach(function (n) { if (/^[1-9]$/.test(n)) { vus[n + '|' + unite] = true; } });
  }
  return Object.keys(vus);
}
function libelleQuantite(cle) { const p = cle.split('|'); return p[0] + (p[1] === 'pourcent' ? ' %' : ' ' + p[1] + (p[0] === '1' || p[1] === 'mois' ? '' : 's')); }

// L'en-tête et le corps d'une fiche markdown. null si le texte n'a pas d'en-tête « --- ».
function decouper(texte) {
  const m = String(texte || '').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { entete: m[1], corps: m[2] } : null;
}

function retirerGuillemets(s) {
  const t = String(s).trim();
  const m = /^"((?:[^"\\]|\\.)*)"$/.exec(t) || /^'((?:[^'\\]|\\.)*)'$/.exec(t);
  return m ? m[1].replace(/\\(.)/g, '$1') : t;
}

// Les éléments d'une clé en liste de l'en-tête (« cle: » puis des lignes « - élément »).
function listeDeLEntete(entete, cle) {
  const lignes = entete.split('\n'), sortie = []; let dedans = false;
  for (let i = 0; i < lignes.length; i++) {
    if (new RegExp('^' + cle + '\\s*:\\s*$').test(lignes[i])) { dedans = true; continue; }
    if (!dedans) { continue; }
    const m = /^\s+-\s*(.*)$/.exec(lignes[i]);
    if (m) { sortie.push(retirerGuillemets(m[1])); continue; }
    if (/^\S/.test(lignes[i])) { break; }
  }
  return sortie;
}

// Les chiffres écrits dans l'en-tête d'une fiche : { verifieLe, chiffres: [{ libelle, valeur, categorie }], mal: [lignes mal formées], corps }.
function lireChiffresFiche(texte) {
  const d = decouper(texte);
  if (!d) { return null; }
  const v = d.entete.match(/^verifie_le:\s*["']?(\d{4}-\d{2}-\d{2})/m);
  // Date de relecture des chiffres seuls (facultative) : un mot dont les chiffres ont été relus sur leur source après la dernière relecture de la fiche garde sa date ;
  // la date que prend le mot est la plus récente des deux (ISO : la comparaison de textes suffit).
  const vc = d.entete.match(/^chiffres_verifie_le:\s*["']?(\d{4}-\d{2}-\d{2})/m), brut = /^chiffres_verifie_le:/m.test(d.entete);
  const chiffres = [], mal = [];
  listeDeLEntete(d.entete, 'chiffres').forEach(function (ligne) {
    const p = ligne.split(' | ').map(function (x) { return x.trim(); });
    // Un quatrième élément facultatif, « stable », dit que ce chiffre ne change pas avec le temps (une durée légale figée, une date passée) : le mot n'est alors pas relancé pour lui.
    if ((p.length !== 3 && !(p.length === 4 && p[3] === 'stable')) || !p[0] || !p[1] || !p[2]) { mal.push(ligne); return; }
    chiffres.push({ libelle: p[0], valeur: p[1], categorie: p[2], stable: p.length === 4 });
  });
  const dateFiche = v ? v[1] : '', dateChiffres = vc ? vc[1] : '';
  return { verifieLe: dateChiffres > dateFiche ? dateChiffres : dateFiche, dateFiche: dateFiche, dateChiffres: dateChiffres, dateChiffresIllisible: brut && !vc, chiffres: chiffres, mal: mal, corps: d.corps };
}

// Les erreurs d'une fiche qui porte des chiffres (liste vide = rien à dire). Garde-fou : chaque chiffre de l'en-tête figure aussi dans le TEXTE de la fiche,
// pour qu'on ne puisse pas mettre l'un à jour sans l'autre. Une fiche sans clé « chiffres » n'a rien à contrôler.
function verifierChiffresFiche(texte) {
  const f = lireChiffresFiche(texte);
  if (!f) { return []; }
  const e = [], cats = categories();
  f.mal.forEach(function (l) { e.push('Chiffre mal écrit dans l\'en-tête (attendu « libellé | valeur | catégorie ») : « ' + l + ' ».'); });
  if (f.chiffres.length > MAX_LIGNES) { e.push('L\'en-tête a ' + f.chiffres.length + ' chiffres, plafond ' + MAX_LIGNES + '.'); }
  if (f.dateChiffresIllisible) { e.push('La date « chiffres_verifie_le » est illisible (attendu AAAA-MM-JJ).'); }
  if (f.dateChiffres && !f.chiffres.length) { e.push('La fiche a une date « chiffres_verifie_le » mais aucun chiffre dans son en-tête.'); }
  if (f.chiffres.length && !f.verifieLe) { e.push('Des chiffres sont écrits dans l\'en-tête mais la fiche n\'a pas de date de vérification.'); }
  const corps = mf.texteComparable(f.corps) + ' ' + nombresEnLettres(f.corps).join(' ');   // les nombres écrits en lettres dans le texte comptent aussi
  const quantitesCorps = quantitesDe(f.corps);
  f.chiffres.forEach(function (c) {
    quantitesDe(c.valeur).forEach(function (q) {
      if (quantitesCorps.indexOf(q) === -1) { e.push('La quantité « ' + libelleQuantite(q) + ' » (' + c.libelle + ') est dans l\'en-tête de la fiche mais ne figure pas dans son texte : les deux doivent dire la même chose.'); }
    });
    if (cats.indexOf(c.categorie) === -1) { e.push('Chiffre « ' + c.libelle + ' » : catégorie inconnue « ' + c.categorie + ' ».'); }
    if (/[–—]/.test(c.libelle + c.valeur)) { e.push('Chiffre « ' + c.libelle + ' » : un tiret long ou demi-long s\'est glissé dans le texte (interdit).'); }
    mf.nombresDe(c.valeur).concat(nombresEnLettres(c.valeur)).forEach(function (n) {   // un chiffre de l'en-tête écrit en lettres (« douze mois ») compte aussi
      if (!mf.nombreDansTexte(n, corps)) { e.push('Le chiffre « ' + n.replace('.', ',') + ' » (' + c.libelle + ') est dans l\'en-tête de la fiche mais ne figure pas dans son texte : les deux doivent dire la même chose.'); }
    });
  });
  return e;
}

// Le bloc « Les chiffres à jour » que doit avoir le mot, d'après la fiche : la date et les lignes viennent de la fiche, la source officielle (nom, adresse)
// et la phrase générale restent celles du mot (les fiches ne portent que des identifiants de sources). null si la fiche n'a aucun chiffre ou le mot aucune source.
function detailsDepuisFiche(fiche, detailsDuMot) {
  if (!fiche || !fiche.chiffres.length || !detailsDuMot || !detailsDuMot.source) { return null; }
  const d = { verifieLe: fiche.verifieLe, source: detailsDuMot.source, lignes: fiche.chiffres.map(function (c) { return { libelle: c.libelle, valeur: c.valeur, categorie: c.categorie, peutChanger: !c.stable }; }) };
  if (typeof detailsDuMot.phraseGenerale === 'string' && detailsDuMot.phraseGenerale.trim()) { d.phraseGenerale = detailsDuMot.phraseGenerale; }
  return d;
}

// Les nombres que le TEXTE du mot (corps) cite et que le bloc recopié depuis la fiche ne porte plus : après une mise à jour de la fiche, le bloc change tout seul mais pas la phrase du mot ;
// c'est signalé (jamais bloquant : le texte se corrige dans un second temps, par l'écran du Lexique). Liste de nombres en forme canonique (« 1620.18 »).
function nombresEnRetard(corps, details) {
  if (!details || !Array.isArray(details.lignes)) { return []; }
  const dans = {}; mf.nombresDe(details.lignes.map(function (l) { return l.valeur + ' ' + l.libelle; }).join(' ')).forEach(function (n) { dans[n] = true; });
  return mf.nombresDe(corps).filter(function (n) { return !dans[n]; });
}

// Le registre des liens « identifiant du mot | identifiant de la fiche » (commentaires # et lignes vides ignorés).
function lireLiens(texte) {
  const liens = [];
  String(texte || '').split(/\r?\n/).forEach(function (l) {
    const t = l.replace(/#.*$/, '').trim(); if (!t) { return; }
    const p = t.split('|').map(function (x) { return x.trim(); });
    liens.push({ mot: p[0], fiche: p[1] || '' });
  });
  return liens;
}

// L'entrée « chiffres » d'une fiche prête à être écrite dans l'en-tête (pour la migration d'un mot) : « libellé | valeur | catégorie ».
function ligneEntete(c) { return '  - "' + String(c.libelle).replace(/"/g, '\\"') + ' | ' + String(c.valeur).replace(/"/g, '\\"') + ' | ' + c.categorie + (c.stable ? ' | stable' : '') + '"'; }

module.exports = { decouper: decouper, lireChiffresFiche: lireChiffresFiche, verifierChiffresFiche: verifierChiffresFiche, detailsDepuisFiche: detailsDepuisFiche, nombresEnRetard: nombresEnRetard, nombresEnLettres: nombresEnLettres, quantitesDe: quantitesDe, lireLiens: lireLiens, ligneEntete: ligneEntete, MAX_LIGNES: MAX_LIGNES };
