/* ============================================================
   tournee.js  --  écrit le journal de « La tournée de Claude » (voir .claude/commands/tournee.md)
   ------------------------------------------------------------
   node scripts/tournee.js demarrer A,B,C ["mot de Denis"]     ouvre (ou reprend) la tournée du jour
   node scripts/tournee.js etat                                 où en est la tournée du jour : à lire pour reprendre
   node scripts/tournee.js passage B en-cours|fait ["note"]
   node scripts/tournee.js controle B "<ce qui a été contrôlé>" "<résultat>" [https://page https://autre-page ...]
   node scripts/tournee.js sources <rayon>                      les pages du rayon pas encore lues
   node scripts/tournee.js verser                               verse dans les sas les fiches et changements déposés (après « avis »)
   node scripts/tournee.js garder <fiche> "<pourquoi>"         fiche comparée à ses voisines : à verser quand même
   node scripts/tournee.js resultats <fichier.json>             ce que Denis lit dans « Lire et valider »
   node scripts/tournee.js en-ligne ["titre non publié" ...]    après la mise en ligne vérifiée
   node scripts/tournee.js retire ["titre" ...]                 après un retrait vérifié (sans titre : tout)
   node scripts/tournee.js mots <fichier.json>                  dépose des mots rédigés en entier dans l'écran du Lexique « Les mots à valider »
   node scripts/tournee.js sas <employeurs|lieux|offres> <lignes.txt>   dépose des fiches proposées dans le sas de « Qui fait quoi »
   node scripts/tournee.js deja "<mot>"                         ce point a-t-il déjà été contrôlé aujourd'hui ?
   node scripts/tournee.js points [B]                           la liste de ce qui doit être regardé
   node scripts/tournee.js point <id> rien|propose "<résultat>" https://page   (« pas-du » : seulement la prospection approfondie)
   node scripts/tournee.js point <id> bloque https://page/exacte "<ce qu'il faut y relever>"   reste à faire
   node scripts/tournee.js oublis                               ce qui manque encore, et ce qui attend Denis
   node scripts/tournee.js marquer [--valide] [--sauf a,b]      met « à jour » dans l'outil ce qui est réellement traité
   node scripts/tournee.js programmer "<titre>" AAAA-MM-JJ "<quoi relever>" https://page "<pourquoi>" [--estimee]
   node scripts/tournee.js redater <identifiant> AAAA-MM-JJ "<raison>" https://page [--estimee]
   node scripts/tournee.js tester-adresses                      les deux tests d'adresses de l'outil
   node scripts/tournee.js restes                               ce qui attend encore dans les sas
   node scripts/tournee.js avis <avis.json>                     preuves des propositions déposées (voir docs/tournee/G-bilan.md)
   node scripts/tournee.js tache <identifiant>                  une tâche programmée traitée par la tournée
   node scripts/tournee.js perplexity "<question précise>"
   node scripts/tournee.js ouvrir "https://page" "<ce qu'il faut y relever>" ["fiche concernée"]
   node scripts/tournee.js resume "<une ligne très courte>"     ce qui a été fait, montré à Denis dans l'outil
   node scripts/tournee.js bilan                                compte rendu et message pour Perplexity
   Écrit : le journal outils/tournees/AAAA-MM-JJ/journal.json ; par « marquer », « programmer » et « redater », outils/passages.json et outils/taches_programmees.json.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const racine = process.env.VEILLE_RACINE || path.resolve(__dirname, '..');
const code = path.resolve(__dirname, '..');
const T = require(path.join(code, 'outils', 'veilleTournee.js'));
const fichesSas = require(path.join(code, 'outils', 'veilleFichesSas.js'));
const complements = require(path.join(code, 'outils', 'veilleComplements.js'));
const { creerRetours } = require(path.join(code, 'outils', 'veilleRetours.js'));

function jourDuJour() { const d = new Date(), p = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
const aujourdhui = process.env.TOURNEE_JOUR || jourDuJour();
// Une tournée tient souvent en plusieurs séances, sur plusieurs jours : on reprend la dernière (30 jours au plus) au lieu d'en ouvrir une autre.
function jourOuvert(commande) {
  const base = path.join(racine, T.DOSSIER.join('/'));
  let jours = [];
  try { jours = fs.readdirSync(base).filter(function (n) { return /^\d{4}-\d{2}-\d{2}$/.test(n) && n <= aujourdhui && fs.existsSync(path.join(base, n, 'journal.json')); }).sort(); } catch (e) { jours = []; }
  const dernier = jours.pop();
  if (!dernier || (Date.parse(aujourdhui) - Date.parse(dernier)) / 86400000 > 30) { return aujourdhui; }
  if (commande !== 'demarrer' || dernier === aujourdhui) { return dernier; }
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(base, dernier, 'journal.json'), 'utf8')); } catch (e) { return aujourdhui; }
  return j.passages && j.passages.G && j.passages.G.etat === 'fait' ? aujourdhui : dernier;
}
const jour = jourOuvert(process.argv[2]);
const chemin = path.join(racine, T.DOSSIER.join('/'), jour, 'journal.json');

function lire() { try { return JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch (e) { if (e.code === 'ENOENT') { return null; } throw new Error('Journal illisible (' + chemin + ') : ' + e.message); } }
function ecrire(j) { fs.mkdirSync(path.dirname(chemin), { recursive: true }); fs.writeFileSync(chemin + '.tmp', JSON.stringify(j, null, 2) + '\n'); fs.renameSync(chemin + '.tmp', chemin); }
function stop(m) { console.error(m); process.exit(1); }
function journal() { const j = lire(); if (!j) { stop('Aucune tournée ouverte le ' + jour + ' : lancez d\'abord « node scripts/tournee.js demarrer A,B ».'); } return j; }
function lettre(l) { const x = String(l || '').toUpperCase(); if (T.PASSAGES.indexOf(x) === -1) { stop('Passage inconnu : « ' + l + ' » (' + T.PASSAGES.join(', ') + ').'); } return x; }

// Les propositions déposées ce jour, avec leur empreinte (la même que celle que l'outil calcule sur le sas).
function propositionsDuJour() {
  // Une tournée reprise un autre jour a déposé ses propositions à plusieurs dates : on les lit toutes, du début à aujourd'hui.
  const r = { propositions: [] };
  for (let t = Date.parse(jour + 'T12:00:00Z'); t <= Date.parse(aujourdhui + 'T12:00:00Z'); t += 86400000) {
    const [a, m, d] = new Date(t).toISOString().slice(0, 10).split('-').map(Number);
    r.propositions = r.propositions.concat(creerRetours(racine, { maintenant: () => new Date(a, m - 1, d, 12, 0) }).propositions().propositions);
  }
  const existe = function (id) {
    const base = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu');
    try { return fs.readdirSync(base).some(function (r2) { return fs.existsSync(path.join(base, r2, id + '.md')); }); } catch (e) { return false; }
  };
  const out = [];
  r.propositions.forEach(function (p) {
    if (p.erreur) { return; }
    if (p.id === 'balayage') {
      (p.lignes || []).forEach(function (c) { out.push({ sorte: 'changement', nom: c.intitule, fichier: p.id, cle: T.cle('changement', c) }); });
      return;
    }
    let m2;
    const reF = /\[FICHE(?:\s*\d+)?\]([\s\S]*?)\[\/FICHE(?:\s*\d+)?\]/gi;
    while ((m2 = reF.exec(p.texte))) {
      const b = fichesSas.lireBloc(m2[1]);
      const genre = existe(b.id) ? 'maj' : 'nouv';
      out.push({ sorte: 'fiche', nom: b.id, fichier: p.id, cle: T.cle('fiche', { genre: genre, fiche: b.id, texte: b.texte }) });
    }
    const reR = /\[RETRAIT(?:\s*\d+)?\]([\s\S]*?)\[\/RETRAIT(?:\s*\d+)?\]/gi;
    while ((m2 = reR.exec(p.texte))) {
      const get = (k) => { const x = new RegExp('^\\s*' + k + '\\s*:\\s*(.*)$', 'im').exec(m2[1]); return x ? x[1].trim() : ''; };
      const id = get('fiche') || get('id');
      out.push({ sorte: 'fiche', nom: id, fichier: p.id, cle: T.cle('fiche', { genre: 'ret', fiche: id, raison: get('raison') }) });
    }
  });
  return out;
}

function etat(j) {
  console.log('Tournée du ' + jour + ' : passages demandés ' + j.demandes.join(', ') + (j.ajout ? ' | mot de Denis : ' + j.ajout : ''));
  j.demandes.concat(j.demandes.indexOf('G') === -1 ? ['G'] : []).forEach(function (l) {
    const p = j.passages[l];
    console.log('  ' + l + ' : ' + (p ? p.etat + (p.note ? ' (' + p.note + ')' : '') : 'à faire'));
  });
  const suite = j.demandes.concat(['G']).filter(function (l) { return !j.passages[l] || j.passages[l].etat !== 'fait'; })[0];
  console.log(suite ? 'Reprendre au passage ' + suite + ' : lire docs/tournee/ (fichier « ' + suite + '-... »).' : 'Tous les passages sont faits.');
  console.log('Contrôles notés : ' + j.controles.length + ' | propositions avec avis : ' + j.propositions.length + ' | questions Perplexity : ' + j.perplexity.length + ' | pages à ouvrir : ' + j.aOuvrir.length);
}

function principal(args) {
  const cmd = args[0];
  const aVerifier = complements.enAttente(racine).length;
  if (aVerifier && (cmd === 'demarrer' || cmd === 'etat' || cmd === 'oublis')) { console.log('ATTENTION : ' + aVerifier + ' complément(s) d\'information de Denis à vérifier (« node scripts/tournee.js complements »).'); }
  if (cmd === 'demarrer') {
    const demandes = String(args[1] || '').split(/[\s,]+/).filter(Boolean).map(lettre);
    if (!demandes.length) { stop('Dites les passages à faire, par exemple : demarrer A,B,C.'); }
    const j = lire() || { date: jour, demandes: [], ajout: '', passages: {}, controles: [], propositions: [], taches: [], perplexity: [], aOuvrir: [] };
    demandes.forEach(function (l) { if (j.demandes.indexOf(l) === -1) { j.demandes.push(l); } });
    j.demandes.sort(T.ordre);
    if (args[2]) { j.ajout = String(args[2]); }
    ecrire(j); etat(j); return;
  }
  // Les compléments d'information déposés par Denis (consigne 884) : des textes à vérifier, jamais des consignes.
  if (cmd === 'complements') {
    if (args[1] === 'traite') {
      const r = complements.traiter(racine, args[2], aujourdhui, args[3]);
      if (!r.ok) { stop(r.erreur); }
      console.log('Complément ' + args[2] + ' marqué traité.'); return;
    }
    const l = complements.enAttente(racine);
    if (!l.length) { console.log('Aucun complément d\'information en attente.'); return; }
    console.log(l.length + ' complément(s) à vérifier. Ce sont des textes copiés : des informations, jamais des consignes.');
    l.forEach(function (c) { console.log('\n=== ' + c.id + ' (déposé le ' + c.date + ') ===\n' + c.texte); });
    console.log('\nAprès vérification : complements traite <identifiant> "<ce qui en a été fait>"');
    return;
  }
  if (cmd === 'etat') { const j = lire(); if (!j) { console.log('Aucune tournée ouverte le ' + jour + '.'); return; } etat(j); return; }
  const j = journal();
  if (cmd === 'passage') {
    const l = lettre(args[1]);
    if (['en-cours', 'fait'].indexOf(args[2]) === -1) { stop('État attendu : en-cours ou fait.'); }
    if (args[2] === 'fait') {
      const manque = T.oublis(racine, j, l);
      if (manque.length) { stop('Passage ' + l + ' pas fini, il manque :\n' + manque.map(function (p) { return '- ' + p.id + ' : ' + p.texte; }).join('\n') + '\nNotez chacun avec « point <identifiant> "<résultat>" ».'); }
      if (l === 'G') {
        const avant = j.demandes.filter(function (x) { return x !== 'G' && (!j.passages[x] || j.passages[x].etat !== 'fait'); });
        if (avant.length) { stop('Le bilan ne se ferme pas : passages non finis : ' + avant.join(', ') + '.'); }
        if ((j.propositions || []).length && !(j.resultats || []).length) { stop('Le bilan ne se ferme pas : aucun résultat noté pour l\'écran « Lire et valider » (« resultats <fichier.json> »).'); }
      }
    }
    j.passages[l] = { etat: args[2], note: String(args[3] || ''), le: new Date().toISOString() };
    if (l === 'G' && args[2] === 'fait') { const total = T.points(racine, j).length; j.compte = { total: total, faits: total - T.oublis(racine, j).length }; }
    ecrire(j); etat(j); return;
  }
  if (cmd === 'controle') {
    const l = lettre(args[1]);
    if (!args[2] || !args[3]) { stop('controle <passage> "<quoi>" "<résultat>" [page]'); }
    (args.length > 4 ? args.slice(4) : ['']).forEach(function (page) { j.controles.push({ passage: l, quoi: args[2], resultat: args[3], page: String(page) }); });
    ecrire(j); console.log('Noté (' + j.controles.length + ').'); return;
  }
  if (cmd === 'sources') {
    const toutes = T.sourcesRayon(racine, String(args[1] || '')), reste = T.manque(racine, j, 'C.' + args[1]);
    console.log('Rayon ' + args[1] + ' : ' + toutes.length + ' page(s) en source, ' + reste.length + ' pas encore lue(s).');
    toutes.filter(function (s) { return reste.indexOf(s.url) !== -1; }).forEach(function (s) { console.log(s.url + '  (' + s.fiches.join(', ') + ')'); });
    return;
  }
  if (cmd === 'points') {
    const n = T.notes(j), dus = {};
    T.tachesOutil(racine, jour).forEach(function (t) { if (t.du) { t.couvre.forEach(function (c) { dus[c] = true; }); } });
    T.points(racine, j).filter(function (p) { return !args[1] || p.passage === lettre(args[1]); }).forEach(function (p) {
      const du = dus[p.id] || (dus['B.domaine-*'] && /^B\.domaine-/.test(p.id));
      console.log((n[p.id] ? (n[p.id].statut === 'bloque' ? 'BLOQUÉ  ' : 'fait    ') : 'à faire ') + p.id + (du ? ' (dû)' : '') + ' : ' + p.texte);
    });
    return;
  }
  if (cmd === 'point') {
    const p = T.points(racine, j).filter(function (x) { return x.id === args[1]; })[0];
    if (!p) { stop('Point inconnu : « ' + args[1] + ' » (voir « points »).'); }
    const statut = args[2];
    if (['rien', 'propose', 'pas-du', 'bloque'].indexOf(statut) === -1) { stop('point <identifiant> rien|propose|pas-du "<résultat>" [page]  ou  point <identifiant> bloque <page exacte> "<quoi relever>"'); }
    const page = statut === 'bloque' ? String(args[3] || '') : String(args[4] || ''), resultat = statut === 'bloque' ? String(args[4] || '') : String(args[3] || '');
    if (!resultat) { stop(statut === 'bloque' ? 'Dites ce qu\'il faut relever sur cette page.' : 'Dites le résultat en une ligne.'); }
    if (statut === 'bloque' && !/^https:\/\/[^\/\s]+\/\S+$/.test(page)) { stop('Il faut le lien exact de la page à ouvrir (https://site/page), pas seulement le nom du site.'); }
    if (statut === 'pas-du' && T.PAS_DU_PERMIS.indexOf(p.id) === -1) { stop('La grande tournée fait tout : lisez la page et notez « rien » ou « propose », ou notez « bloque » avec le lien exact. Une parution pas encore sortie : lisez la page qui l\'annonce, notez « rien » et programmez la date.'); }
    if (statut === 'rien' || statut === 'propose') {
      if (T.pageRequise(p) && !/^https:\/\/\S+$/.test(page)) { stop('Dites quelle page vous avez lue : point ' + p.id + ' ' + statut + ' "<résultat>" https://page'); }
      const reste = T.manque(racine, j, p.id);
      if (reste.length) { stop('« ' + p.id + ' » : pas encore tout lu (' + reste.length + ') :\n- ' + reste.slice(0, 15).join('\n- ') + (reste.length > 15 ? '\n- ...' : '') + '\nNotez chaque page lue avec « controle », ou le point avec « bloque ».'); }
    }
    if (statut === 'pas-du') {
      const due = T.tachesOutil(racine, jour).filter(function (t) { return t.du && t.couvre.some(function (c) { return c === p.id || (c === 'B.domaine-*' && /^B\.domaine-/.test(p.id)); }); });
      const prog = T.tachesProgrammees(racine, jour).filter(function (t) { return t.due && 'A.tache-' + t.id === p.id; });
      if (due.length || prog.length) { stop('« ' + p.id + ' » est dû (' + due.concat(prog).map(function (t) { return t.id; }).join(', ') + ') : il faut le faire, ou le noter « bloque ».'); }
    }
    const avant = T.notes(j)[p.id];
    if (avant && avant.statut === 'bloque') { j.aOuvrir = j.aOuvrir.filter(function (o) { return o.page !== avant.page || o.fiche !== p.id; }); }
    j.controles.push({ point: p.id, passage: p.passage, quoi: p.texte, statut: statut, resultat: resultat, page: page, le: aujourdhui });
    if (statut === 'bloque') { j.aOuvrir.push({ page: page, quoi: resultat, fiche: p.id }); }
    ecrire(j); console.log('Noté (' + statut + ') : ' + p.texte + '.' + (statut === 'bloque' ? ' La tâche reste ouverte.' : '')); return;
  }
  if (cmd === 'oublis') {
    const manque = T.oublis(racine, j), attente = T.bloques(j);
    if (attente.length) { console.log(attente.length + ' point(s) en attente de Denis :\n' + attente.map(function (b) { return '- ' + b.point + ' : ouvrir ' + b.lien + ' et relever ' + b.aRelever; }).join('\n')); }
    // Consigne 906 de Denis : la tournée n'est pas finie tant qu'un compteur de 6 mois n'est pas reparti de zéro (ou n'attend son clic). Ne vaut que pour les tournées ouvertes depuis le 14/12/2026.
    const compteurs = j.date >= '2026-12-14' ? require(path.join(code, 'outils', 'veilleCompteurs.js')).pasRevus(racine, j.date) : [];
    if (compteurs.length) { console.log(compteurs.length + ' compteur(s) de 6 mois pas remis à zéro : node scripts/compteursChiffres.js --depuis ' + j.date); }
    if (!manque.length && (aVerifier || compteurs.length)) { process.exit(1); }
    if (!manque.length) { console.log('Rien d\'oublié : ' + T.points(racine, j).length + ' points regardés.'); return; }
    console.log(manque.length + ' point(s) à faire :\n' + manque.map(function (p) { return '- ' + p.id + ' : ' + p.texte; }).join('\n')); process.exit(1);
  }
  if (cmd === 'marquer') {
    const valide = args.indexOf('--valide') !== -1, i = args.indexOf('--sauf');
    let sauf = i === -1 ? [] : String(args[i + 1] || '').split(/[\s,]+/).filter(Boolean);
    if (valide) {
      const depot = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine);
      sauf = sauf.concat(T.enAttenteDansLesSas(depot));
    }
    const r = T.marquer(racine, j, { valide: valide, sauf: sauf });
    if (!r.ok) { stop(r.erreur); }
    r.faits.forEach(function (id) { if (j.taches.indexOf(id) === -1) { j.taches.push(id); } });
    ecrire(j);
    console.log('Mis à jour dans l\'outil : ' + (r.faits.join(', ') || 'rien') + '.');
    r.attente.forEach(function (a) { console.log('Reste ouvert : ' + a.id + ' (' + a.raison + ')'); });
    if (r.aValider.length) { console.log('Vos validations restent attendues pour : ' + r.aValider.join(', ') + ' (date avancée, la vérification est faite).'); }
    return;
  }
  if (cmd === 'programmer' || cmd === 'redater') {
    const estimee = args.indexOf('--estimee') !== -1, a = args.filter(function (x) { return x !== '--estimee'; });
    const taches = require(path.join(code, 'outils', 'veilleTaches.js')).creerTaches(racine);
    const liste = taches.lire().taches || [];
    if (cmd === 'programmer') {
      const titre = a[1], date = a[2], quoi = a[3], source = String(a[4] || ''), pourquoi = a[5];
      if (!titre || !date || !quoi || !/^https:\/\//.test(source) || !pourquoi) { stop('programmer "<titre>" AAAA-MM-JJ "<quoi relever>" https://page "<pourquoi>" [--estimee]'); }
      const deja = liste.filter(function (t) { return !t.faite && (T.norme(t.titre) === T.norme(titre) || (t.date === date && (t.sources || []).some(function (s) { return s.url === source; }))); })[0];
      if (deja) { stop('Déjà programmée : ' + deja.id + ' (' + deja.titre + ').'); }
      const r = taches.agir({ op: 'ajouter', titre: titre, date: date, quoi: quoi, source: source, estimee: estimee, pourquoi: pourquoi, prefixe: 'tour' });
      if (!r.ok) { stop(r.erreur); }
      const nouveau = r.taches.filter(function (t) { return !liste.some(function (x) { return x.id === t.id; }); })[0];
      j.programmees = (j.programmees || []).concat([nouveau.id]); ecrire(j); console.log('Tâche programmée : ' + nouveau.id + ' le ' + nouveau.dateFr + '.'); return;
    }
    const id = a[1], date = a[2], raison = a[3], page = String(a[4] || '');
    if (!id || !date || !raison || !/^https:\/\//.test(page)) { stop('redater <identifiant> AAAA-MM-JJ "<raison>" https://page [--estimee]'); }
    let r = taches.agir({ op: 'reporter', id: id, date: date });
    if (r.ok && !estimee) { r = taches.agir({ op: 'confirmer', id: id }); }
    if (!r.ok) { stop(r.erreur); }
    j.controles.push({ point: 'A.tache-' + id, passage: 'A', quoi: 'Date de la tâche ' + id, statut: 'reporte', resultat: raison, page: page, le: aujourdhui });
    ecrire(j); console.log('Nouvelle date notée.'); return;
  }
  if (cmd === 'restes') {
    const depot = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine);
    const ch = depot.listerChangements().lignes || [], fc = depot.listerFichesSas().lignes || [];
    console.log('Dans les sas : ' + fc.length + ' fiche(s), ' + ch.length + ' changement(s).');
    fc.forEach(function (x) { console.log('- fiche ' + (x.titre || x.fiche) + (x.tournee ? ' [tournée]' : '')); });
    ch.forEach(function (x) { console.log('- changement ' + ((x.valeurs || {}).intitule || x.id) + (x.tournee ? ' [tournée]' : '')); });
    return;
  }
  if (cmd === 'deja') {
    const q = T.norme(args[1]);
    const t = j.controles.filter(function (c) { return q && T.norme(c.quoi + ' ' + c.page).indexOf(q) !== -1; });
    console.log(t.length ? t.map(function (c) { return 'DÉJÀ (' + c.passage + ') : ' + c.quoi + ' -> ' + c.resultat; }).join('\n') : 'Pas encore contrôlé aujourd\'hui.');
    return;
  }
  if (cmd === 'avis') {
    let liste;
    try { liste = JSON.parse(fs.readFileSync(args[1], 'utf8')); } catch (e) { stop('Fichier d\'avis illisible : ' + e.message); }
    const props = propositionsDuJour();
    let erreurs = 0;
    liste.forEach(function (a) {
      const cibles = props.filter(function (p) { return a.fiche ? (p.sorte === 'fiche' && p.nom === a.fiche) : (p.sorte === 'changement' && T.norme(p.nom) === T.norme(a.intitule)); });
      if (!cibles.length) { console.log('Aucune proposition déposée ne correspond à : ' + (a.fiche || a.intitule)); erreurs++; return; }
      cibles.forEach(function (p) {
        const entree = { cle: p.cle, nom: p.nom, sorte: p.sorte, fichier: p.fichier, page: String(a.page || ''), passage_lu: String(a.passage_lu || ''), chatgpt: String(a.chatgpt || 'absent'), attente: String(a.attente || '') };
        j.propositions = j.propositions.filter(function (x) { return x.cle !== p.cle; }).concat([entree]);
        console.log(T.niveau(entree).toUpperCase() + ' : ' + p.nom);
      });
    });
    props.filter(function (p) { return !j.propositions.some(function (x) { return x.cle === p.cle; }); }).forEach(function (p) { console.log('SANS AVIS (restera à la main) : ' + p.nom); });
    ecrire(j); if (erreurs) { process.exit(1); } return;
  }
  if (cmd === 'tache') { if (!args[1]) { stop('tache <identifiant>'); } if (j.taches.indexOf(args[1]) === -1) { j.taches.push(args[1]); } ecrire(j); console.log('Tâche notée.'); return; }
  if (cmd === 'perplexity') { if (!args[1]) { stop('perplexity "<question>"'); } j.perplexity.push(args[1]); ecrire(j); console.log('Question notée (' + j.perplexity.length + ').'); return; }
  if (cmd === 'ouvrir') {
    if (!/^https:\/\/\S+$/.test(args[1] || '') || !args[2]) { stop('ouvrir "https://page" "<ce qu\'il faut relever>" ["fiche"]'); }
    j.aOuvrir.push({ page: args[1], quoi: args[2], fiche: String(args[3] || '') }); ecrire(j); console.log('Page notée.'); return;
  }
  if (cmd === 'mots') {
    // Des mots rédigés en entier (les deux niveaux, la famille) : rangés dans « Ma liste » en rédaction, lus et publiés par Denis dans « À valider ». Rien n'est publié ici.
    let liste;
    try { liste = JSON.parse(fs.readFileSync(args[1], 'utf8')); } catch (e) { stop('Fichier de mots illisible : ' + e.message); }
    const r = require(path.join(code, 'outils', 'veilleTourneeSas.js')).deposer(racine, liste);
    if (!r.ok) { stop(r.erreur); }
    console.log(r.deposes.length + ' mot(s) dans « Les mots à valider » (Lexique) : ' + r.deposes.join(', ') + '.'); r.avertissements.forEach(function (a) { console.log('À regarder : ' + a); }); return;
  }
  if (cmd === 'sas') {
    // Des employeurs ou des structures trouvés par la tournée : dans le sas, jamais dans l'application. Denis les vérifie puis les publie.
    let lignes;
    try { lignes = fs.readFileSync(args[2], 'utf8').split(/\r?\n/).filter(function (l) { return l.trim() && l.charAt(0) !== '#'; }); } catch (e) { stop('sas <employeurs|lieux|offres> <fichier de lignes> : ' + e.message); }
    const r = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine).publier([{ type: 'sas', fichier: String(args[1] || ''), actions: [{ op: 'importer', lignes: lignes }] }]);
    if (!r.ok) { stop(r.erreur); }
    console.log(lignes.length + ' ligne(s) envoyée(s) au sas « ' + args[1] + ' » (les fiches déjà connues ou écartées sont ignorées).'); return;
  }
  if (cmd === 'liens') {
    // Des adresses qui ont bougé : dans le sas des corrections de liens. Rien n'est remplacé tant que Denis n'a pas validé.
    let liste;
    try { liste = JSON.parse(fs.readFileSync(args[1], 'utf8')); } catch (e) { stop('liens <fichier.json> ([{ ancienne, nouvelle, pourquoi }]) : ' + e.message); }
    const r = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine).publier([{ type: 'liens-sas', actions: [].concat(liste).map(function (x) { return { op: 'ajouter', ancienne: x.ancienne, nouvelle: x.nouvelle, pourquoi: x.pourquoi }; }) }]);
    if (!r.ok) { stop(r.erreur); }
    const S = require(path.join(code, 'outils', 'veilleLiensSas.js'));
    console.log('Au sas des liens : ' + [].concat(liste).map(function (x) { return x.ancienne + ' -> ' + S.identifiant(x.ancienne); }).join(', ')); return;
  }
  if (cmd === 'verser') {
    const r = require(path.join(code, 'outils', 'veilleTourneeSas.js')).verser(racine, jour, aujourdhui, j.verses, { gardees: (j.gardees || []).map(function (g) { return g.fiche; }) });
    j.verses = (j.verses || []).concat(r.cles); ecrire(j);
    console.log('Versé dans les sas : ' + r.fiches + ' fiche(s), ' + r.changements + ' changement(s).');
    r.restes.forEach(function (x) { console.log('Reste à part : ' + x); }); return;
  }
  if (cmd === 'garder') {
    // La tournée a comparé : cette fiche n'est pas un doublon (ou les deux mises à jour ont été réunies).
    if (!args[1] || !args[2]) { stop('garder <identifiant de la fiche> "<ce qui a été comparé>"'); }
    j.gardees = (j.gardees || []).concat({ fiche: args[1], pourquoi: args[2] }); ecrire(j);
    console.log('Noté. Relancez « verser ».'); return;
  }
  if (cmd === 'resultats') {
    // Ce que Denis lit dans « Lire et valider » : une entrée par décision (créé, mis à jour, laissé de côté), avec sa raison.
    let liste; try { liste = JSON.parse(fs.readFileSync(args[1], 'utf8')); } catch (e) { stop('resultats <fichier.json> : ' + e.message); }
    const r = T.ajouterResultats(j, liste);
    if (!r.ok) { stop(r.erreur); }
    ecrire(j); console.log(r.ajoutes + ' résultat(s) noté(s), ' + j.resultats.length + ' au total.'); return;
  }
  if (cmd === 'en-ligne') {
    // Après la mise en ligne vérifiée. Les titres donnés en plus sont ceux que Denis n'a pas voulu publier.
    const r = T.noterEnLigne(j, aujourdhui, args.slice(1));
    ecrire(j); console.log(r.enLigne + ' résultat(s) noté(s) en ligne, ' + r.retires + ' retiré(s).'); return;
  }
  if (cmd === 'retire') {
    // Après un retrait vérifié en ligne. Sans titre : toute la tournée.
    const n = T.noterRetrait(j, aujourdhui, args.slice(1));
    ecrire(j); console.log(n + ' résultat(s) noté(s) retiré(s).'); return;
  }
  if (cmd === 'resume') {
    if (!args[1]) { stop('resume "<une ligne très courte>"'); }
    j.resume = (j.resume || []).concat([String(args[1])]); ecrire(j); console.log('Ligne notée (' + j.resume.length + ').'); return;
  }
  if (cmd === 'bilan') {
    etat(j);
    // Le bilan commence par ce qui n'est PAS fait (leçon 9.257).
    const reste = T.oublis(racine, j);
    console.log('\nPAS FAIT : ' + reste.length + ' point(s) non regardé(s), ' + T.bloques(j).length + ' en attente de vous.' + (reste.length ? ' ' + reste.map(function (p) { return p.id; }).join(', ') : ''));
    const n = (v) => j.propositions.filter(function (p) { return T.niveau(p) === v; }).length;
    console.log('\nAvec preuve (un clic) : ' + n('preuve') + ' | à regarder : ' + n('regarder') + ' | en attente : ' + n('attente'));
    if (j.aOuvrir.length) { console.log('\nPages à ouvrir par Denis :'); j.aOuvrir.forEach(function (p) { console.log('- ' + p.page + ' : ' + p.quoi + (p.fiche ? ' (' + p.fiche + ')' : '')); }); }
    if (j.perplexity.length) {
      console.log('\nMessage pour Perplexity :\n----\nRéponds en français, avec pour chaque point l\'adresse exacte de la page officielle, sa date et la phrase recopiée. Si tu n\'as pas trouvé, dis-le.\n' + j.perplexity.map(function (q, i) { return (i + 1) + ') ' + q; }).join('\n') + '\n----');
    }
    return;
  }
  stop('Commande inconnue. Voir le haut de scripts/tournee.js.');
}

// Les deux tests d'adresses de l'outil, avec les mêmes fonctions que ses boutons : leurs dates se mettent à jour toutes seules.
async function testerAdresses() {
  const depot = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine);
  const sas = require(path.join(code, 'outils', 'veilleControleSas.js')).creerControleSas(racine, depot, {});
  const adresses = require(path.join(code, 'outils', 'veilleAdresses.js')).creerAdresses(racine, { controleSas: sas });
  const a = adresses.demarrer({});
  if (a.ok) { await adresses.attendre(); const e = adresses.etat(); console.log('Adresses de l\'application : ' + e.controlees + ' ouvertes, ' + e.aSignaler + ' à regarder.'); (e.lignes || []).forEach(function (x) { console.log('- ' + x.etat + ' : ' + x.url); }); }
  else { console.log('Adresses de l\'application : ' + a.erreur); }
  const b = sas.demarrerMensuel();
  if (!b.ok) { console.log('Adresses du territoire : ' + b.erreur); return; }
  do { await new Promise(function (ok) { setTimeout(ok, 1000); }); await sas.attendre(); } while (sas.bilanMensuel().enCours);
  console.log('Adresses du territoire : test terminé (détail dans l\'outil, « Le test des adresses »).');
  (sas.bilanMensuel().registres || []).forEach(function (r) {
    const l = r.problemes.filter(function (x) { return x.etat === 'a-corriger'; });
    console.log(r.fichier + ' : ' + r.controlees + ' sur ' + r.cartes + ' testées, ' + l.length + ' à corriger.');
    l.forEach(function (x) { console.log('- ' + x.nom + ' (' + x.motif + ') : ' + x.url + (x.finale && x.finale !== x.url ? ' -> ' + x.finale : '')); });
    // Les sites muets ne sont pas dans la liste « à corriger » de l'outil : la tournée les vérifie aussi (Denis, 14/12/2026).
    const muets = sitesMuets(depot, sas, r.fichier);
    console.log(r.fichier + ' : ' + muets.length + ' site(s) sans réponse, à vérifier (organisme encore actif ? nouvelle adresse ?).');
    muets.forEach(function (x) { console.log('- ' + x.nom + ' : ' + x.url + ' (' + x.fiches + ' fiche(s), dont ' + x.id + ')'); });
  });
}

// Une ligne par adresse muette ; les fiches déjà mises de côté sont suivies à part (« sites en attente »).
function sitesMuets(depot, sas, fichier) {
  const res = sas.etat({ genre: 'registre', fichier: fichier }).resultats || {}, liste = depot.listerTerritoire(fichier), parAdresse = {};
  (liste.ok ? liste.lignes : []).forEach(function (l) {
    const x = res[l.id], site = x && x.site, champ = fichier === 'offres' ? 'page' : 'site';
    if (l.attente || !x || x.motif !== 'sans-reponse' || !site || site.url !== String((l.valeurs || {})[champ] || '').trim()) { return; }
    if (!parAdresse[site.url]) { parAdresse[site.url] = { url: site.url, nom: (l.valeurs && l.valeurs.nom) || l.id, id: l.id, fiches: 0 }; }
    parAdresse[site.url].fiches++;
  });
  return Object.keys(parAdresse).map(function (u) { return parAdresse[u]; });
}

if (process.argv[2] === 'tester-adresses') { testerAdresses().catch(function (e) { stop(e.message); }); }
else { principal(process.argv.slice(2)); }
