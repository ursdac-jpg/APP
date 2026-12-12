/* ============================================================
   tournee.js  --  écrit le journal de « La tournée de Claude » (voir .claude/commands/tournee.md)
   ------------------------------------------------------------
   node scripts/tournee.js demarrer A,B,C ["mot de Denis"]     ouvre (ou reprend) la tournée du jour
   node scripts/tournee.js etat                                 où en est la tournée du jour : à lire pour reprendre
   node scripts/tournee.js passage B en-cours|fait ["note"]
   node scripts/tournee.js controle B "<ce qui a été contrôlé>" "<résultat>" [https://page]
   node scripts/tournee.js deja "<mot>"                         ce point a-t-il déjà été contrôlé aujourd'hui ?
   node scripts/tournee.js avis <avis.json>                     preuves des propositions déposées (voir docs/tournee/G-bilan.md)
   node scripts/tournee.js tache <identifiant>                  une tâche programmée traitée par la tournée
   node scripts/tournee.js perplexity "<question précise>"
   node scripts/tournee.js ouvrir "https://page" "<ce qu'il faut y relever>" ["fiche concernée"]
   node scripts/tournee.js bilan                                compte rendu et message pour Perplexity
   Seul fichier écrit : outils/tournees/AAAA-MM-JJ/journal.json.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const racine = process.env.VEILLE_RACINE || path.resolve(__dirname, '..');
const code = path.resolve(__dirname, '..');
const T = require(path.join(code, 'outils', 'veilleTournee.js'));
const fichesSas = require(path.join(code, 'outils', 'veilleFichesSas.js'));
const { creerRetours } = require(path.join(code, 'outils', 'veilleRetours.js'));

function jourDuJour() { const d = new Date(), p = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
const jour = process.env.TOURNEE_JOUR || jourDuJour();
const chemin = path.join(racine, T.DOSSIER.join('/'), jour, 'journal.json');

function lire() { try { return JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch (e) { if (e.code === 'ENOENT') { return null; } throw new Error('Journal illisible (' + chemin + ') : ' + e.message); } }
function ecrire(j) { fs.mkdirSync(path.dirname(chemin), { recursive: true }); fs.writeFileSync(chemin + '.tmp', JSON.stringify(j, null, 2) + '\n'); fs.renameSync(chemin + '.tmp', chemin); }
function stop(m) { console.error(m); process.exit(1); }
function journal() { const j = lire(); if (!j) { stop('Aucune tournée ouverte le ' + jour + ' : lancez d\'abord « node scripts/tournee.js demarrer A,B ».'); } return j; }
function lettre(l) { const x = String(l || '').toUpperCase(); if (T.PASSAGES.indexOf(x) === -1) { stop('Passage inconnu : « ' + l + ' » (A à G).'); } return x; }

// Les propositions déposées ce jour, avec leur empreinte (la même que celle que l'outil calcule sur le sas).
function propositionsDuJour() {
  const [a, m, d] = jour.split('-').map(Number);
  const r = creerRetours(racine, { maintenant: () => new Date(a, m - 1, d, 12, 0) }).propositions();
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
  if (cmd === 'demarrer') {
    const demandes = String(args[1] || '').split(/[\s,]+/).filter(Boolean).map(lettre);
    if (!demandes.length) { stop('Dites les passages à faire, par exemple : demarrer A,B,C.'); }
    const j = lire() || { date: jour, demandes: [], ajout: '', passages: {}, controles: [], propositions: [], taches: [], perplexity: [], aOuvrir: [] };
    demandes.forEach(function (l) { if (j.demandes.indexOf(l) === -1) { j.demandes.push(l); } });
    j.demandes.sort();
    if (args[2]) { j.ajout = String(args[2]); }
    ecrire(j); etat(j); return;
  }
  if (cmd === 'etat') { const j = lire(); if (!j) { console.log('Aucune tournée ouverte le ' + jour + '.'); return; } etat(j); return; }
  const j = journal();
  if (cmd === 'passage') {
    const l = lettre(args[1]);
    if (['en-cours', 'fait'].indexOf(args[2]) === -1) { stop('État attendu : en-cours ou fait.'); }
    j.passages[l] = { etat: args[2], note: String(args[3] || ''), le: new Date().toISOString() };
    ecrire(j); etat(j); return;
  }
  if (cmd === 'controle') {
    const l = lettre(args[1]);
    if (!args[2] || !args[3]) { stop('controle <passage> "<quoi>" "<résultat>" [page]'); }
    j.controles.push({ passage: l, quoi: args[2], resultat: args[3], page: String(args[4] || '') });
    ecrire(j); console.log('Noté (' + j.controles.length + ').'); return;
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
  if (cmd === 'bilan') {
    etat(j);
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

principal(process.argv.slice(2));
