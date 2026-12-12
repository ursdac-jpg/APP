/* ============================================================
   veilleTournee.js  --  le journal de « La tournée de Claude » (consigne 818, 12/12/2026)
   ------------------------------------------------------------
   Une tournée écrit ce qu'elle a fait dans outils/tournees/AAAA-MM-JJ/journal.json (dossier privé, ignoré par Git).
   Ce module sert au script scripts/tournee.js (qui écrit) et à l'outil de veille (qui LIT seulement) pour :
     - reconnaître, dans le sas, ce qui vient d'une tournée, par une empreinte du texte proposé ;
     - décider si une proposition est « avec preuve » (validable en un clic). C'est ce code qui décide, pas l'avis écrit :
       page officielle en https, passage recopié, ChatGPT d'accord, rien en attente.
   Une proposition modifiée après coup n'a plus la même empreinte : elle redevient « à la main ».
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DOSSIER = ['outils', 'tournees'];
const RE_JOUR = /^\d{4}-\d{2}-\d{2}$/;
// Ce que CHAQUE tournée doit avoir regardé (consignes 826 et 829 : rien d'oublié, toute la maintenance passe par la tournée).
const FIXES = {
  A: [['A.reponses', 'Réponses collées en attente, lues'], ['A.ecartes', 'Informations déjà écartées, lues'], ['A.taches', 'Liste des tâches programmées relue en entier'], ['A.dates-fixes', 'docs/VERIFICATIONS_A_DATE_FIXE.md suivi'], ['A.expire', 'Fiches et montants qui finissent bientôt']],
  B: [['B.journal-officiel', 'Journal officiel depuis la dernière tournée'], ['B.actualites', 'Actualités officielles et ministères'], ['B.sites-bloques', 'Les sites à ouvrir à la main (fermés aux robots)'], ['B.recoupement', 'Recoupement avec ChatGPT sans compte'], ['B.doublons', 'Contrôle des doublons et « Rien à corriger »']],
  C: [['C.arnaques', 'Liste des arnaques repérées']],
  D: [['D.trimestre', 'Les chiffres clés du trimestre et la lecture du territoire'], ['D.portrait', 'Le portrait du territoire (année)'], ['D.ue', 'La France dans l\'Union européenne (année)'], ['D.metiers-recrutent', 'Les métiers qui recrutent (année)'], ['D.sante', 'Les professions de santé (année)'], ['D.annuels', 'Salaires, niveau de vie, pouvoir d\'achat, découpes et autres chiffres annuels'], ['D.textes', 'Phrases qui commentent les chiffres, à relire avec Denis']],
  E: [['E.lexique', 'Les mots du Lexique, nouveaux ou changés'], ['E.reseau', 'Ce qui circule dans le réseau']],
  F: [['F.adresses-application', 'Les adresses de l\'application (fiches, Lexique, chiffres, modules)'], ['F.adresses-territoire', 'Le test des adresses (structures, employeurs, pages d\'offres)'], ['F.qfq-structures', 'Qui fait quoi : les structures'], ['F.qfq-employeurs', 'Qui fait quoi : les employeurs et l\'intérim'], ['F.qfq-offres', 'Qui fait quoi : les pages d\'offres'], ['F.qfq-telephones', 'Qui fait quoi : les téléphones'], ['F.qfq-attente', 'Qui fait quoi : sas et fiches mises de côté'], ['F.prospection', 'La prospection des structures'], ['F.urgences', 'Numéros d\'urgence et d\'aide'], ['F.repertoires', 'Répertoires des freins, des métiers et des niveaux d\'accès']],
  G: [['G.preuves', 'Une preuve notée pour chaque proposition'], ['G.nouvelles-dates', 'Chaque parution annoncée repérée a sa tâche programmée'], ['G.ranger', 'Réponses traitées rangées'], ['G.resume', 'Lignes du bilan écrites'], ['G.enregistre', 'Aucun fichier du projet laissé non enregistré']]
};
// Les tâches affichées par l'outil, et les points qui les couvrent : une tâche n'est « à jour » que si tous ses points sont faits.
const COUVRE = {
  veille: ['B.journal-officiel', 'B.actualites', 'B.recoupement', 'B.doublons'], mois: ['B.journal-officiel', 'B.actualites', 'B.domaine-*'], manuel: ['B.sites-bloques'],
  prospection: ['F.prospection'], adresses: ['F.adresses-territoire'], adressesapp: ['F.adresses-application'],
  chiffres: ['D.trimestre'], reseau: ['E.reseau'], lexique: ['E.lexique'], portrait: ['D.portrait'], ue: ['D.ue']
};
const STATUTS = ['rien', 'propose', 'pas-du', 'bloque', 'reporte'];

function lireTexte(p) { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return ''; } }
function aujourdhui() { const d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function ecartJours(a, b) { return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000); }
function dateFr(iso) { return String(iso).split('-').reverse().join('/'); }
// Domaines, rythmes et cadences viennent de ce que l'outil utilise déjà (jamais recopiés ici) ; les rayons, des dossiers de fiches.
function htmlOutil() { return lireTexte(path.join(__dirname, 'veille.html')); }
function domaines() {
  const m = /var BAL_DOMAINES = \[([\s\S]*?)\n\s*\];/.exec(htmlOutil());
  return m ? (m[1].match(/"(?:[^"\\]|\\.)*"/g) || []).map(function (x) { return JSON.parse(x); }) : [];
}
function rythmes() {
  const out = {}; let m; const re = /\{ id: '([a-z]+)', icone: '[^\n]*?rythme: (\d+)/g, html = htmlOutil();
  while ((m = re.exec(html))) { out[m[1]] = Number(m[2]); }
  return out;
}
function cadences() {
  const out = {}; let m; const bloc = /var CADENCE_DEFAUT = \{([\s\S]*?)\};/.exec(htmlOutil());
  const re = /'?([a-z-]+)'?: '(mensuel|trimestriel|semestriel)'/g;
  while (bloc && (m = re.exec(bloc[1]))) { out[m[1]] = { mensuel: 30, trimestriel: 90, semestriel: 180 }[m[2]]; }
  return out;
}
function dossierFiches(racine) { return path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu'); }
function rayons(racine) {
  try { return fs.readdirSync(dossierFiches(racine), { withFileTypes: true }).filter(function (d) { return d.isDirectory() && d.name !== 'balayage' && d.name !== 'methode'; }).map(function (d) { return d.name; }).sort(); } catch (e) { return []; }
}
function verifieLe(racine, rayon) {
  const base = path.join(dossierFiches(racine), rayon); let max = '';
  let noms = []; try { noms = fs.readdirSync(base); } catch (e) { noms = []; }
  noms.forEach(function (n) {
    if (!/\.md$/.test(n)) { return; }
    const t = lireTexte(path.join(base, n)), m = /^verifie_le:\s*(\d{4}-\d{2}-\d{2})/m.exec(t);
    if (m && !/^statut:\s*retire/m.test(t) && m[1] > max) { max = m[1]; }
  });
  return max;
}
// Depuis combien de jours le test des adresses a-t-il eu lieu (null : jamais, ou illisible).
function ageTest(racine, id, jour) {
  try {
    if (id === 'adressesapp') { const j = JSON.parse(lireTexte(path.join(racine, 'outils', 'controles', 'adresses.json'))); return j.date ? ecartJours(jour, String(j.date).slice(0, 10)) : null; }
    const depot = require('./veilleDepot.js').creerDepot(racine);
    const b = require('./veilleControleSas.js').creerControleSas(racine, depot, {}).bilanMensuel();
    return typeof b.jours === 'number' ? b.jours : null;
  } catch (e) { return null; }
}
// Une tâche de l'outil est due si elle n'a jamais été faite, ou si son rythme est dépassé ou presque (même seuil que « Bientôt » dans l'outil).
function tachesOutil(racine, jour) {
  const j = jour || aujourdhui(), r = rythmes(), c = cadences();
  const passages = require('./veillePassages.js').creerPassages(racine).lire().passages || {};
  const du = function (age, rythme) { return age === null || age >= rythme - Math.max(2, Math.round(rythme * 0.15)); };
  const out = [];
  Object.keys(COUVRE).forEach(function (id) {
    const dernier = passages[id] || '';
    const age = (id === 'adresses' || id === 'adressesapp') ? ageTest(racine, id, j) : (dernier ? ecartJours(j, dernier) : null);
    out.push({ id: id, couvre: COUVRE[id], dernier: dernier, du: du(age, r[id] || 30), parTest: id === 'adresses' || id === 'adressesapp' });
  });
  rayons(racine).forEach(function (x) {
    const sh = passages['rayon:' + x] || '', dernier = sh || verifieLe(racine, x);
    out.push({ id: 'rayon:' + x, couvre: ['C.' + x], dernier: dernier, du: du(dernier ? ecartJours(j, dernier) : null, c[x] || 90) });
  });
  return out;
}
function tachesProgrammees(racine, jour) {
  const r = require('./veilleTaches.js').creerTaches(racine).lire();
  return (r.ok ? r.taches : []).filter(function (t) { return !t.faite; }).map(function (t) { return { id: t.id, titre: t.titre, date: t.date, estimee: t.estimee, due: ecartJours(t.date, jour) <= 14 }; });
}
function points(racine, journal) {
  const out = [], jour = (journal && journal.date) || aujourdhui(), nouvelles = (journal && journal.programmees) || [];
  const ajouter = function (passage, id, texte) { out.push({ id: id, passage: passage, texte: texte }); };
  Object.keys(FIXES).forEach(function (l) { FIXES[l].forEach(function (x) { ajouter(l, x[0], x[1]); }); });
  tachesProgrammees(racine, jour).forEach(function (t) {
    if (nouvelles.indexOf(t.id) !== -1) { return; }
    ajouter('A', 'A.tache-' + t.id, (t.due ? 'Tâche programmée du ' + dateFr(t.date) + ' : ' : 'Date à vérifier (' + dateFr(t.date) + (t.estimee ? ', estimée' : '') + ') : ') + t.titre);
  });
  domaines().forEach(function (d, i) { ajouter('B', 'B.domaine-' + (i + 1 < 10 ? '0' : '') + (i + 1), d); });
  rayons(racine).forEach(function (r) { ajouter('C', 'C.' + r, 'Rayon « ' + r.replace(/-/g, ' ') + ' » : fiches et chiffres à jour'); });
  return out.sort(function (a, b) { return a.passage < b.passage ? -1 : (a.passage > b.passage ? 1 : 0); });
}
// Pour chaque point, la dernière note l'emporte.
function notes(journal) {
  const m = {};
  ((journal && journal.controles) || []).forEach(function (c) { if (c && c.point) { m[c.point] = c; } });
  return m;
}
function oublis(racine, journal, passage) {
  const n = notes(journal);
  return points(racine, journal).filter(function (p) { return (!passage || p.passage === passage) && !n[p.id]; });
}
// Regardés sans avoir pu lire : ils restent à faire, avec le lien exact à ouvrir.
function bloques(journal) {
  const n = notes(journal);
  return Object.keys(n).filter(function (k) { return n[k].statut === 'bloque'; }).map(function (k) { return { point: k, texte: n[k].quoi, lien: n[k].page, aRelever: n[k].resultat }; });
}
// Met « à jour » dans l'outil ce que la tournée a réellement traité. valide : Denis a validé, les propositions sont faites.
function marquer(racine, journal, opt) {
  const o = opt || {}, sauf = o.sauf || [], n = notes(journal), liste = points(racine, journal), jour = journal.date;
  const faits = [], attente = [], passages = {};
  tachesOutil(racine, jour).forEach(function (t) {
    if (t.parTest) { return; }
    const ids = [];
    t.couvre.forEach(function (c) { if (c.slice(-1) === '*') { liste.forEach(function (p) { if (p.id.indexOf(c.slice(0, -1)) === 0) { ids.push(p.id); } }); } else { ids.push(c); } });
    const lues = ids.map(function (i) { return n[i]; });
    if (lues.every(function (x) { return !x; }) || lues.every(function (x) { return x && x.statut === 'pas-du'; })) { return; }
    if (lues.some(function (x) { return !x; })) { attente.push({ id: t.id, raison: 'pas encore regardé en entier' }); return; }
    if (lues.some(function (x) { return x.statut === 'bloque'; })) { attente.push({ id: t.id, raison: 'un site à ouvrir vous-même' }); return; }
    if (lues.some(function (x) { return x.statut === 'propose'; }) && !o.valide) { attente.push({ id: t.id, raison: 'des propositions à valider d\'abord' }); return; }
    if (sauf.indexOf(t.id) !== -1) { attente.push({ id: t.id, raison: 'il reste quelque chose à valider' }); return; }
    passages[t.id] = lues.map(function (x) { return x.le || jour; }).sort().pop();
    faits.push(t.id);
  });
  if (Object.keys(passages).length) {
    const dernier = Object.keys(passages).map(function (k) { return passages[k]; }).sort().pop();
    const r = require('./veillePassages.js').creerPassages(racine, { maintenant: function () { return dernier + 'T12:00:00'; } }).noter({ passages: passages });
    if (!r.ok) { return r; }
  }
  const taches = require('./veilleTaches.js').creerTaches(racine);
  tachesProgrammees(racine, jour).forEach(function (t) {
    const x = n['A.tache-' + t.id];
    if (!x || ecartJours(t.date, jour) > 0 || sauf.indexOf(t.id) !== -1) { return; }
    if (x.statut === 'rien' || (x.statut === 'propose' && o.valide)) { const r = taches.agir({ op: 'fait', id: t.id }); if (r.ok) { faits.push(t.id); } }
    else if (x.statut === 'propose') { attente.push({ id: t.id, raison: 'des propositions à valider d\'abord' }); }
    else if (x.statut === 'bloque') { attente.push({ id: t.id, raison: 'un site à ouvrir vous-même' }); }
  });
  return { ok: true, faits: faits, attente: attente };
}

const PASSAGES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

function norme(s) { return String(s === undefined || s === null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
function empreinte(s) { return crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16); }

// sorte 'fiche' : { genre: 'maj' | 'nouv' | 'ret', fiche, texte, raison } ; sorte 'changement' : { mois, intitule, ce_qui_change, source_url }
function cle(sorte, o) {
  const x = o || {};
  if (sorte === 'changement') { return 'chg|' + String(x.mois || '') + '|' + empreinte([x.intitule, x.ce_qui_change, x.source_url].map(norme).join('|')); }
  if (x.genre === 'ret') { return 'ret|' + String(x.fiche || '') + '|' + empreinte(norme(x.raison)); }
  return String(x.genre || 'maj') + '|' + String(x.fiche || '') + '|' + empreinte(norme(x.texte));
}

function niveau(avis) {
  const a = avis || {};
  if (String(a.attente || '').trim()) { return 'attente'; }
  const page = /^https:\/\/\S+$/.test(String(a.page || '').trim());
  const lu = String(a.passage_lu || '').trim().length >= 20;
  return page && lu && a.chatgpt === 'accord' ? 'preuve' : 'regarder';
}

function lireJson(chemin) { try { return JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch (e) { return null; } }

// Tous les journaux, du plus ancien au plus récent : pour une même proposition, le dernier avis l'emporte.
function lireJournaux(racine) {
  const base = path.resolve(racine, DOSSIER.join('/'));
  let jours = [];
  try { jours = fs.readdirSync(base).filter(function (n) { return RE_JOUR.test(n); }).sort(); } catch (e) { jours = []; }
  const r = { ok: true, derniere: '', propositions: {}, taches: {}, journaux: [] };
  jours.forEach(function (jour) {
    const j = lireJson(path.join(base, jour, 'journal.json'));
    if (!j || typeof j !== 'object') { return; }
    r.derniere = jour;
    (Array.isArray(j.propositions) ? j.propositions : []).forEach(function (p) {
      if (!p || !p.cle) { return; }
      r.propositions[p.cle] = { date: jour, niveau: niveau(p), controleComplet: /^fiches-rayon-/.test(String(p.fichier || '')), page: String(p.page || ''), passage_lu: String(p.passage_lu || ''), chatgpt: String(p.chatgpt || ''), attente: String(p.attente || '') };
    });
    (Array.isArray(j.taches) ? j.taches : []).forEach(function (id) { r.taches[String(id)] = jour; });
    // Les pages réellement lues ce jour-là, une seule fois chacune (le bilan de Denis les liste).
    const sources = [];
    (j.propositions || []).concat(j.controles || []).forEach(function (x) { const u = String((x && x.page) || ''); if (/^https:\/\//.test(u) && sources.indexOf(u) === -1) { sources.push(u); } });
    const compte = j.compte || { total: points(racine, j).length, faits: 0 };
    if (!j.compte) { compte.faits = compte.total - oublis(racine, j).length; }
    r.journaux.push({ date: jour, points: compte.faits, pointsTotal: compte.total, attente: bloques(j).length, faite: !!(j.passages && j.passages.G && j.passages.G.etat === 'fait'), nbPropositions: (j.propositions || []).length, resume: j.resume || [], sources: sources, demandes: j.demandes || [], passages: j.passages || {}, ajout: String(j.ajout || ''), perplexity: j.perplexity || [], aOuvrir: j.aOuvrir || [], controles: (j.controles || []).length });
  });
  return r;
}

module.exports = { points: points, oublis: oublis, notes: notes, bloques: bloques, marquer: marquer, tachesOutil: tachesOutil, tachesProgrammees: tachesProgrammees, STATUTS: STATUTS, DOSSIER: DOSSIER, PASSAGES: PASSAGES, cle: cle, niveau: niveau, norme: norme, lireJournaux: lireJournaux };
