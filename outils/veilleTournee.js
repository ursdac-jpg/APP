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
  A: [['A.reponses', 'Réponses collées en attente, lues'], ['A.ecartes', 'Informations déjà écartées, lues'], ['A.taches', 'Liste des tâches programmées relue en entier'], ['A.a-venir', 'Publications et échéances des prochaines semaines repérées, chaque date programmée'], ['A.dates-fixes', 'docs/VERIFICATIONS_A_DATE_FIXE.md suivi'], ['A.expire', 'Fiches et montants qui finissent bientôt']],
  B: [['B.journal-officiel', 'Journal officiel depuis la dernière tournée'], ['B.actualites', 'Actualités officielles et ministères'], ['B.sites-bloques', 'Les sites à ouvrir à la main (fermés aux robots)'], ['B.sources-apportees', 'Les sources que Denis a apportées : nouveaux articles et textes de loi associés'], ['B.en-discussion', 'Les mesures « En discussion » : toujours en débat, confirmées ou abandonnées ; nouveaux sujets sur les sites suivis'], ['B.europe', 'Règles européennes que la France doit appliquer : en retard, à venir, décidées'], ['B.recoupement', 'Recoupement avec ChatGPT sans compte'], ['B.doublons', 'Contrôle des doublons et « Rien à corriger »']],
  C: [['C.arnaques', 'Liste des arnaques repérées'], ['C.delais', 'Délais à ne pas rater : délais changés et dates limites à venir'], ['C.financements', 'Dispositifs, conditions et financements qui changent (qui paie, qui décide) : fiches à jour, fiche nouvelle si un sujet utile manque']],
  D: [['D.trimestre', 'Les chiffres clés du trimestre et la lecture du territoire'], ['D.sources', 'Les sites des chiffres montrés aux personnes : études et chiffres nouveaux'], ['D.portrait', 'Le portrait du territoire (année)'], ['D.ue', 'La France dans l\'Union européenne (année)'], ['D.metiers-recrutent', 'Les métiers qui recrutent (année)'], ['D.sante', 'Les professions de santé (année)'], ['D.annuels', 'Salaires, niveau de vie, pouvoir d\'achat, découpes et autres chiffres annuels'], ['D.textes', 'Phrases qui commentent les chiffres, à relire avec Denis']],
  AIDES: [['AIDES.suivi', 'Aides encore introuvables (docs/tournee/aides-a-trouver.md), retentées'], ['AIDES.nouvelles', 'Aides nouvelles ou pas encore couvertes (État, organismes, Région, 24 et 87, associations)'], ['AIDES.arretees', 'Aides arrêtées ou remplacées : fiche gardée et marquée « Abandonné »'], ['AIDES.partout', 'Valeurs changées reprises ailleurs (node scripts/chercherValeur.js)'], ['AIDES.classement', 'Les aides nouvelles bien rangées dans la page « Les aides »']],
  E: [['E.lexique', 'Les mots du Lexique, nouveaux ou changés'], ['E.reseau', 'Ce qui circule dans le réseau']],
  F: [['F.sources-releves', 'Les bases des relevés d\'employeurs et de structures, départements voisins compris : ce qui a changé'], ['F.adresses-application', 'Les adresses de l\'application (fiches, Lexique, chiffres, modules)'], ['F.adresses-territoire', 'Le test des adresses (structures, employeurs, pages d\'offres)'], ['F.qfq-structures', 'Qui fait quoi : les structures'], ['F.qfq-employeurs', 'Qui fait quoi : les employeurs et l\'intérim'], ['F.qfq-offres', 'Qui fait quoi : les pages d\'offres'], ['F.qfq-telephones', 'Qui fait quoi : les téléphones'], ['F.qfq-attente', 'Qui fait quoi : sas et fiches mises de côté'], ['F.prospection', 'La prospection approfondie des structures (tous les six mois)'], ['F.prospection-rapide', 'La prospection rapide : structures et entreprises apparues sur le territoire'], ['F.sites-attente', 'Les sites en attente (écran « À faire maintenant »)'], ['F.urgences', 'Numéros d\'urgence et d\'aide'], ['F.repertoires', 'Répertoires des freins, des métiers et des niveaux d\'accès']],
  G: [['G.preuves', 'Une preuve notée pour chaque proposition'], ['G.partout', 'Chaque valeur, règle ou dispositif changé a été cherché partout (fiches, chiffres, Lexique, modules) et mis à jour'], ['G.nouvelles-dates', 'Chaque parution annoncée repérée a sa tâche programmée'], ['G.ranger', 'Réponses traitées rangées'], ['G.resume', 'Lignes du bilan écrites'], ['G.enregistre', 'Aucun fichier du projet laissé non enregistré']]
};
// Les tâches affichées par l'outil, et les points qui les couvrent : une tâche n'est « à jour » que si tous ses points sont faits.
const COUVRE = {
  arnaques: ['C.arnaques'], delais: ['C.delais'],
  veille: ['B.journal-officiel', 'B.actualites', 'B.en-discussion', 'B.europe', 'B.recoupement', 'B.doublons'], mois: ['B.journal-officiel', 'B.actualites', 'B.domaine-*'], manuel: ['B.sites-bloques'],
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
  return (r.ok ? r.taches : []).filter(function (t) { return !t.faite; }).map(function (t) { return { id: t.id, titre: t.titre, date: t.date, estimee: t.estimee, due: ecartJours(t.date, jour) <= 14, sansSource: !(t.sources && t.sources.length) }; });
}
function points(racine, journal) {
  const out = [], jour = (journal && journal.date) || aujourdhui(), nouvelles = (journal && journal.programmees) || [];
  const ajouter = function (passage, id, texte, sansSource) { out.push({ id: id, passage: passage, texte: texte, sansSource: !!sansSource }); };
  Object.keys(FIXES).forEach(function (l) { FIXES[l].forEach(function (x) { ajouter(l, x[0], x[1]); }); });
  tachesProgrammees(racine, jour).forEach(function (t) {
    if (nouvelles.indexOf(t.id) !== -1) { return; }
    ajouter('A', 'A.tache-' + t.id, (t.due ? 'Tâche programmée du ' + dateFr(t.date) + ' : ' : 'Date à vérifier (' + dateFr(t.date) + (t.estimee ? ', estimée' : '') + ') : ') + t.titre, t.sansSource);
  });
  domaines().forEach(function (d, i) { ajouter('B', 'B.domaine-' + (i + 1 < 10 ? '0' : '') + (i + 1), d); });
  rayons(racine).forEach(function (r) { ajouter('C', 'C.' + r, 'Rayon « ' + r.replace(/-/g, ' ') + ' » : fiches et chiffres à jour'); });
  return out.sort(function (a, b) { return ordre(a.passage, b.passage); });
}
// Pour chaque point, la dernière note l'emporte.
function notes(journal) {
  const m = {};
  ((journal && journal.controles) || []).forEach(function (c) { if (c && c.point) { m[c.point] = c; } });
  return m;
}
function oublis(racine, journal, passage) {
  const n = notes(journal);
  // Un « pas encore dû » posé avant la règle de la grande tournée compte comme non fait (13/12/2026 : quatre tâches et vingt rayons annoncés « rien d'oublié »).
  return points(racine, journal).filter(function (p) { return (!passage || p.passage === passage) && (!n[p.id] || (n[p.id].statut === 'pas-du' && PAS_DU_PERMIS.indexOf(p.id) === -1)); });
}
// Regardés sans avoir pu lire : ils restent à faire, avec le lien exact à ouvrir.
function bloques(journal) {
  const n = notes(journal);
  return Object.keys(n).filter(function (k) { return n[k].statut === 'bloque'; }).map(function (k) { return { point: k, texte: n[k].quoi, lien: n[k].page, aRelever: n[k].resultat }; });
}
// Met « à jour » dans l'outil ce que la tournée a réellement traité. La date d'une tâche dit quand elle a été VÉRIFIÉE (consigne 879 de Denis, 13/12/2026) :
// une proposition qui attend sa validation ne la retient pas, elle est signalée à part. Une tâche programmée, elle, n'est faite qu'une fois validée (valide).
function marquer(racine, journal, opt) {
  const o = opt || {}, sauf = o.sauf || [], n = notes(journal), liste = points(racine, journal), jour = journal.date;
  const faits = [], attente = [], aValider = [], passages = {};
  tachesOutil(racine, jour).forEach(function (t) {
    if (t.parTest) { return; }
    const ids = [];
    t.couvre.forEach(function (c) { if (c.slice(-1) === '*') { liste.forEach(function (p) { if (p.id.indexOf(c.slice(0, -1)) === 0) { ids.push(p.id); } }); } else { ids.push(c); } });
    const lues = ids.map(function (i) { return n[i]; });
    if (lues.every(function (x) { return !x; }) || lues.every(function (x) { return x && x.statut === 'pas-du'; })) { return; }
    if (lues.some(function (x) { return !x; })) { attente.push({ id: t.id, raison: 'pas encore regardé en entier' }); return; }
    if (lues.some(function (x) { return x.statut === 'bloque'; })) { attente.push({ id: t.id, raison: 'un site à ouvrir vous-même' }); return; }
    if (sauf.indexOf(t.id) !== -1) { attente.push({ id: t.id, raison: 'il reste quelque chose à valider' }); return; }
    passages[t.id] = lues.map(function (x) { return x.le || jour; }).sort().pop();
    faits.push(t.id);
    if (!o.valide && lues.some(function (x) { return x.statut === 'propose'; })) { aValider.push(t.id); }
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
  return { ok: true, faits: faits, attente: attente, aValider: aValider };
}

// L'ordre de la tournée. « AIDES » (consigne 908) passe après les fiches, les chiffres et les structures, juste avant le bilan.
const PASSAGES = ['A', 'B', 'C', 'D', 'E', 'F', 'AIDES', 'G'];
function ordre(a, b) { return PASSAGES.indexOf(a) - PASSAGES.indexOf(b); }

// Les tâches à laisser ouvertes parce que quelque chose de la tournée attend encore dans un sas.
function enAttenteDansLesSas(depot) {
  const sauf = [];
  (depot.listerFichesSas().lignes || []).forEach(function (x) { const r = x.rayon || (x.valeurs || {}).rayon; if (x.tournee && r) { sauf.push('rayon:' + r); } });
  if ((depot.listerChangements().lignes || []).some(function (x) { return x.tournee; })) { sauf.push('veille', 'mois'); }
  return sauf;
}
// Après le bouton « Je valide » : les tâches de la dernière tournée se ferment sans autre geste.
function fermerApresValidation(racine, depot) {
  const base = path.resolve(racine, DOSSIER.join('/'));
  let jours = [];
  try { jours = fs.readdirSync(base).filter(function (n) { return RE_JOUR.test(n); }).sort().reverse(); } catch (e) { jours = []; }
  for (const jour of jours) {
    const chemin = path.join(base, jour, 'journal.json'), j = lireJson(chemin);
    if (!j || !(j.resultats || []).length) { continue; }
    const r = marquer(racine, j, { valide: true, sauf: enAttenteDansLesSas(depot) });
    if (!r.ok) { return r; }
    j.taches = j.taches || [];
    r.faits.forEach(function (id) { if (j.taches.indexOf(id) === -1) { j.taches.push(id); } });
    fs.writeFileSync(chemin, JSON.stringify(j, null, 2) + '\n');
    return r;
  }
  return { ok: true, faits: [], attente: [] };
}

// ---------- La grande tournée (consigne 842 de Denis, 13/12/2026) : tout est fait, et rien ne passe sans trace ----------
// Seul point qui peut rester « pas dû » : la prospection approfondie, que Denis a placée tous les six mois.
const PAS_DU_PERMIS = ['F.prospection'];
// Points de contrôle interne : pas de page à citer (de même une tâche programmée qui n'a aucune source : recette, relecture). Tous les autres demandent l'adresse de la page lue.
const SANS_PAGE = ['A.reponses', 'A.ecartes', 'A.taches', 'A.dates-fixes', 'A.expire', 'B.doublons', 'D.textes', 'F.qfq-attente', 'F.adresses-application', 'F.adresses-territoire', 'F.prospection', 'F.sites-attente', 'AIDES.suivi', 'AIDES.partout', 'AIDES.classement'];
function pageRequise(point) { return !point.sansSource && point.passage !== 'G' && SANS_PAGE.indexOf(point.id) === -1 && !/^C\./.test(point.id); }
// Les sites d'actualité officiels à lire un par un (passage B).
const ACTUALITES = [['Service-public', 'service-public'], ['ministère du Travail', 'travail-emploi.gouv.fr'], ['ministère de la Santé', 'sante.gouv.fr'], ['ministère du Logement', 'ecologie.gouv.fr|logement.gouv.fr'], ['ministère de l\'Intérieur', 'interieur.gouv.fr'],
  ['France Travail', 'francetravail'], ['Caf', 'caf.fr'], ['Ameli', 'ameli.fr'], ['Urssaf', 'urssaf.fr'], ['Banque de France', 'banque-france.fr'], ['Commission de régulation de l\'énergie', 'cre.fr'], ['Sénat', 'senat.fr'], ['Assemblée nationale', 'assemblee-nationale.fr'], ['CNIL', 'cnil.fr']];
function adresseNue(u) { return String(u || '').trim().replace(/#.*$/, '').replace(/\/+$/, ''); }
function registreAdresses(racine) {
  const m = {};
  lireTexte(path.join(racine, 'modules', 'comprendre-le-cadre', 'liens-verifies.txt')).split(/\r?\n/).forEach(function (l) {
    if (l.charAt(0) === '#') { return; }
    const c = l.split('|').map(function (x) { return x.trim(); });
    if (c.length > 1 && /^https?:\/\//.test(c[1])) { m[c[0]] = c[1]; }
  });
  return m;
}
// Les pages citées en source par les fiches publiées d'un rayon : [{ url, fiches: [ids] }].
function sourcesRayon(racine, rayon) {
  const base = path.join(dossierFiches(racine), rayon), registre = registreAdresses(racine), vues = {};
  let noms = []; try { noms = fs.readdirSync(base); } catch (e) { noms = []; }
  noms.forEach(function (n) {
    if (!/\.md$/.test(n)) { return; }
    const t = lireTexte(path.join(base, n)).replace(/\r\n/g, '\n'), tete = /^---\n([\s\S]*?)\n---/.exec(t);
    if (!tete || /^statut:\s*retire/m.test(tete[1])) { return; }
    const bloc = /^sources:[ \t]*\n((?:[ \t]+-.*\n?)+)/m.exec(tete[1] + '\n');
    (bloc ? bloc[1].split('\n') : []).forEach(function (l) {
      const c = /^[ \t]+-[ \t]*(.+?)[ \t]*$/.exec(l); if (!c) { return; }
      const cle = c[1].replace(/^["']|["']$/g, ''), url = /^https?:\/\//.test(cle) ? cle : registre[cle];
      if (!url) { return; }
      const u = adresseNue(url); (vues[u] = vues[u] || []).push(n.replace(/\.md$/, ''));
    });
  });
  return Object.keys(vues).sort().map(function (u) { return { url: u, fiches: vues[u] }; });
}
// Les pages notées comme lues pendant la tournée (une page notée une fois vaut pour tous les passages). Un point bloqué ne compte pas comme une lecture.
function pagesLues(journal) {
  const m = {};
  ((journal && journal.controles) || []).forEach(function (c) { if (c && c.page && c.statut !== 'bloque') { m[adresseNue(c.page)] = true; } });
  return m;
}
// Les sites des arnaques et des délais montrés aux personnes (data/sourcesDelaisArnaques.js, consigne 1128), lus comme un texte : liste vide si le fichier manque.
function sitesAlertes(racine, cle) {
  const t = lireTexte(path.join(racine, 'data', 'sourcesDelaisArnaques.js')).replace(/\r\n/g, '\n');
  const bloc = new RegExp('\\n  ' + cle + ': \\[([\\s\\S]*?)\\n  \\]').exec(t);
  return (bloc ? bloc[1].split('\n') : []).filter(function (l) { return !/aussi:\s*true/.test(l); })
    .map(function (l) { const m = /url:\s*'(https:\/\/[^']+)'/.exec(l); return m ? m[1] : ''; }).filter(Boolean);
}
// Les sources qui ne sont dans aucune autre liste (consigne 1201) : celles que Denis apporte et les bases des relevés. Liste vide si le fichier manque.
function sitesTournee(racine, cle) {
  const j = lireJson(path.join(racine, 'outils', 'sources_tournee.json'));
  return ((j && j[cle]) || []).map(function (x) { return x.url; });
}
// Ce qui manque avant de pouvoir noter un point « rien » ou « propose » : les pages d'un rayon, ou les sites d'actualité.
function manque(racine, journal, id) {
  const lues = pagesLues(journal);
  if (id === 'C.arnaques' || id === 'C.delais') { return sitesAlertes(racine, id.slice(2)).filter(function (u) { return !lues[adresseNue(u)]; }); }
  if (id === 'D.sources') { return sitesAlertes(racine, 'chiffres').filter(function (u) { return !lues[adresseNue(u)]; }); }
  if (id === 'B.sources-apportees' || id === 'F.sources-releves') { return sitesTournee(racine, id === 'F.sources-releves' ? 'releves' : 'apportees').filter(function (u) { return !lues[adresseNue(u)]; }); }
  if (/^C\./.test(id)) { return sourcesRayon(racine, id.slice(2)).filter(function (s) { return !lues[s.url]; }).map(function (s) { return s.url; }); }
  if (id === 'B.actualites') {
    const adresses = Object.keys(lues).join(' ').toLowerCase();
    return ACTUALITES.filter(function (a) { return !a[1].split('|').some(function (d) { return adresses.indexOf(d) !== -1; }); }).map(function (a) { return a[0]; });
  }
  return [];
}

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
// Les résultats que la personne lit dans « Lire et valider » (consigne 844) : une décision par entrée, en mots simples.
const RUBRIQUES_RESULTAT = ['fiches', 'changements', 'chiffres', 'mots', 'qui', 'liens'];
const PREMIERS = ['argent', 'date limite', 'droits'];
const CHAMPS_RESULTAT = ['rubrique', 'genre', 'titre', 'phrase', 'raison', 'avant', 'apres', 'etiquette', 'premier', 'limite', 'cle'];
// Ajoute (ou remplace, même rubrique et même titre) des résultats dans le journal. Rend { ok, ajoutes } ou { ok:false, erreur } : rien n'est changé si une entrée est à corriger.
function ajouterResultats(journal, liste) {
  if (!Array.isArray(liste) || !liste.length) { return { ok: false, erreur: 'Aucun résultat à noter.' }; }
  const prets = [];
  for (const x of liste) {
    const r = {};
    CHAMPS_RESULTAT.forEach(function (k) { if (x && typeof x[k] === 'string' && x[k].trim()) { r[k] = x[k].trim().slice(0, 6000); } });
    const nom = r.titre || '(sans titre)';
    if (RUBRIQUES_RESULTAT.indexOf(r.rubrique) === -1) { return { ok: false, erreur: nom + ' : rubrique attendue parmi ' + RUBRIQUES_RESULTAT.join(', ') + '.' }; }
    if (['neuf', 'maj', 'sorti'].indexOf(r.genre) === -1) { return { ok: false, erreur: nom + ' : genre attendu : neuf, maj ou sorti.' }; }
    if (!r.titre || !r.raison) { return { ok: false, erreur: nom + ' : il faut un titre et une raison.' }; }
    // « cle » (identifiant dans son sas, consigne 845) : le texte est alors lu dans le sas, il n'est pas écrit une seconde fois ici.
    if (r.genre !== 'sorti' && !r.cle && (!r.phrase || !r.apres)) { return { ok: false, erreur: nom + ' : il faut « phrase » (ce que cela change) et « apres » (le texte proposé).' }; }
    if (r.premier && PREMIERS.indexOf(r.premier) === -1) { return { ok: false, erreur: nom + ' : « premier » attendu parmi ' + PREMIERS.join(', ') + '.' }; }
    if (r.limite && !RE_JOUR.test(r.limite)) { return { ok: false, erreur: nom + ' : « limite » s\'écrit AAAA-MM-JJ.' }; }
    if (/[\u2013\u2014]/.test(JSON.stringify(r))) { return { ok: false, erreur: nom + ' : un tiret long ou demi-long s\'est glissé dans le texte.' }; }
    prets.push(r);
  }
  const anciens = Array.isArray(journal.resultats) ? journal.resultats : [], cleDe = function (r) { return r.rubrique + '|' + norme(r.titre); };
  const nouvelles = new Set(prets.map(cleDe));
  journal.resultats = anciens.filter(function (r) { return !nouvelles.has(cleDe(r)); }).concat(prets);
  return { ok: true, ajoutes: prets.length };
}
// Après la mise en ligne vérifiée : tout ce qui attendait est en ligne, sauf les titres que la personne n'a pas voulu publier (marqués « retiré »).
function noterEnLigne(journal, jour, sans) {
  const non = new Set((sans || []).map(norme));
  let en = 0, retires = 0;
  (journal.resultats || []).forEach(function (r) {
    if (r.genre === 'sorti' || r.enLigne || r.retire) { return; }
    if (non.has(norme(r.titre))) { r.retire = jour; retires++; } else { r.enLigne = jour; en++; }
  });
  return { enLigne: en, retires: retires };
}
// Après un retrait vérifié en ligne (« /tournee retirer »). Sans titre : toute la tournée.
function noterRetrait(journal, jour, titres) {
  const qui = titres && titres.length ? new Set(titres.map(norme)) : null;
  let n = 0;
  (journal.resultats || []).forEach(function (r) {
    if (r.enLigne && (!qui || qui.has(norme(r.titre)))) { delete r.enLigne; r.retire = jour; n++; }
  });
  return n;
}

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
    r.journaux.push({ date: jour, points: compte.faits, pointsTotal: compte.total, attente: bloques(j).length, faite: !!(j.passages && j.passages.G && j.passages.G.etat === 'fait'), nbPropositions: (j.propositions || []).length, resume: j.resume || [], sources: sources, demandes: j.demandes || [], passages: j.passages || {}, ajout: String(j.ajout || ''), perplexity: j.perplexity || [], aOuvrir: j.aOuvrir || [], controles: (j.controles || []).length, resultats: j.resultats || [], bloques: bloques(j) });
  });
  return r;
}

module.exports = { enAttenteDansLesSas: enAttenteDansLesSas, fermerApresValidation: fermerApresValidation, ajouterResultats: ajouterResultats, noterEnLigne: noterEnLigne, noterRetrait: noterRetrait, RUBRIQUES_RESULTAT: RUBRIQUES_RESULTAT, PAS_DU_PERMIS: PAS_DU_PERMIS, ACTUALITES: ACTUALITES, pageRequise: pageRequise, sourcesRayon: sourcesRayon, pagesLues: pagesLues, manque: manque, points: points, oublis: oublis, notes: notes, bloques: bloques, marquer: marquer, tachesOutil: tachesOutil, tachesProgrammees: tachesProgrammees, STATUTS: STATUTS, DOSSIER: DOSSIER, PASSAGES: PASSAGES, ordre: ordre, cle: cle, niveau: niveau, norme: norme, lireJournaux: lireJournaux };
