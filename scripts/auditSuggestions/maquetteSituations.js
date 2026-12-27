/* Maquette « des situations concrètes après les tests » (consigne 1104, demandée par Denis le 25/12/2026).
   Les métiers, leurs tâches, leurs niveaux et leurs journées viennent des vraies données ; les phrases des situations sont un brouillon à relire.
   Ne change rien à l'application. Usage : node scripts/auditSuggestions/maquetteSituations.js
   (écrit docs/MAQUETTE_SITUATIONS_CONCRETES_2026-12-25.html, à ouvrir avec le serveur de développement) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RACINE = path.join(__dirname, '..', '..');
const M = require('../../data/metiers.js');
const L = require('../../modules/comprendre-les-metiers/logique.js');
const G = require('../../modules/groupes-metiers/logique.js');
global.offresDuMetier = M.offresDuMetier;
global.unSeulParProfession = M.unSeulParProfession;

const ctx = {}; vm.createContext(ctx);
['data/competencesRome.js', 'data/textesMetiers.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), ctx));
fs.readdirSync(path.join(RACINE, 'data', 'textesMetiers')).forEach((f) => vm.runInContext(fs.readFileSync(path.join(RACINE, 'data', 'textesMetiers', f), 'utf8'), ctx));
const COMP = ctx.COMPETENCES_ROME, TEXTES = ctx.TEXTES_METIERS;

const SITUATIONS = require('../../data/situationsMetiers.js').SITUATIONS_METIERS;
const PHRASE = new Map(SITUATIONS.map((s) => [s[0], s[2]]));
const absentes = SITUATIONS.filter((s) => !COMP.phrases[s[0]]);
if (absentes.length) { throw new Error('compétences introuvables : ' + absentes.map((s) => s[0]).join(', ')); }
const taches = (m) => COMP.parCode[m.rome] || [];

// Dix situations qui départagent le mieux les métiers sortis du test : présentes chez certains et pas chez tous, pas toujours les mêmes métiers, deux au plus par thème.
function choisir(candidats, combien, dejaPosees) {
  const ensembles = new Map(SITUATIONS.map((s) => [s[0], new Set(candidats.map((m, i) => (taches(m).includes(s[0]) ? i : -1)).filter((i) => i >= 0))]));
  const jaccard = (a, b) => { let n = 0; a.forEach((x) => { if (b.has(x)) { n += 1; } }); return n / (a.size + b.size - n || 1); };
  const prises = [], themes = {};
  const deja = dejaPosees || [];
  while (prises.length < combien) {
    let meilleure = null, note = 0;
    SITUATIONS.forEach((s) => {
      if (prises.includes(s[0]) || deja.includes(s[0]) || (themes[s[1]] || 0) >= 2) { return; }
      const e = ensembles.get(s[0]);
      if (e.size < 2) { return; }
      const proche = prises.reduce((t, id) => Math.max(t, jaccard(e, ensembles.get(id))), 0);
      const n = Math.min(e.size / candidats.length, 0.5) * (1 - proche);
      if (n > note) { note = n; meilleure = s; }
    });
    if (!meilleure) { break; }
    prises.push(meilleure[0]);
    themes[meilleure[1]] = (themes[meilleure[1]] || 0) + 1;
  }
  return prises;
}

const duQuestionnaire = (code) => L.cmlSeparerPeuOffres(L.cmlMetiersPourLettres(code.split(''))).courants;

// ---- Mesure (réponses tirées au hasard, pas de vraies personnes) : combien de métiers restent à égalité en tête ?
let graine = 5;
const alea = () => (graine = (graine * 48271) % 2147483647) / 2147483647;
const mediane = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1];
function mesure() {
  const avant = [], apres = [[], []];
  const LL = 'RIASEC'.split('');
  LL.forEach((a) => LL.forEach((b) => LL.forEach((c) => {
    if (a === b || a === c || b === c) { return; }
    const liste = duQuestionnaire(a + b + c);
    avant.push(liste.filter((x) => Math.abs(x.indice - liste[0].indice) < 1e-9).length);
    const cands = liste.slice(0, 200).map((x) => x.metier);
    const premieres = choisir(cands, 10);
    const posees = [premieres, premieres.concat(choisir(cands, 10, premieres))];
    posees.forEach((q, k) => {
      const oui = new Set(), non = new Set();
      q.forEach((id) => { const t = alea(); if (t < 0.35) { oui.add(id); } else if (t < 0.7) { non.add(id); } });
      const notes = liste.map((x) => ({ s: taches(x.metier).reduce((n, id) => n + (oui.has(id) ? 1 : 0) - (non.has(id) ? 1 : 0), 0), i: x.indice }));
      const s = Math.max(...notes.map((n) => n.s));
      const i = Math.max(...notes.filter((n) => n.s === s).map((n) => n.i));
      apres[k].push(notes.filter((n) => n.s === s && Math.abs(n.i - i) < 1e-9).length);
    });
  })));
  return { avant: mediane(avant), dix: mediane(apres[0]), vingt: mediane(apres[1]) };
}

// ---- Les deux exemples de la maquette (personne au niveau CAP ou BEP)
const fiches = {};
function fiche(m) {
  if (!fiches[m.nom]) {
    const niveau = M.niveauAccesMetier(m);
    const t = TEXTES[m.rome];
    fiches[m.nom] = {
      s: m.secteur || '', n: niveau, g: G.gmGroupe({ nom: m.nom, code: m.rome, niveau }, 3, {}).cle,
      p: G.gmPratiqueDemandee(m.nom, m.rome, []), c: taches(m).filter((id) => PHRASE.has(id)),
      j: t ? t.t.slice(0, 2).map((r) => [r[0], r[1].slice(0, 3)]) : []
    };
  }
  return m.nom;
}
function exemple(titre, sousTitre, entrees) {
  const cands = entrees.map((x) => x.metier);
  const premieres = choisir(cands, 10);
  return { titre, sousTitre, situations: premieres, suite: choisir(cands, 10, premieres), metiers: entrees.map((x) => ({ nom: fiche(x.metier), l: x.lettres || '', pct: x.pct || 0 })) };
}
const CHOIX = { actions: ['accompagner', 'conseiller', 'former'], activites: ['clients', 'familles'], environnement: ['cabinet_pharmacie'] };
const EXEMPLES = {
  questionnaire: exemple('Vos métiers après le questionnaire', 'Exemple : lettres R, C et E.', duQuestionnaire('RCE').slice(0, 150).map((x) => ({ metier: x.metier, lettres: x.lettres }))),
  envies: exemple('Vos métiers après « Partir de vos envies »', 'Exemple : accompagner, conseiller, former, avec des clients et des familles.', L.cmlEntree2Metiers(CHOIX, 60).map((m) => ({ metier: M.baseMetiers.find((x) => x.id === m.id) || m, pct: Math.round(m.score) })))
};
const MESURE = mesure();
const DONNEES = { exemples: EXEMPLES, fiches, phrases: Object.fromEntries(PHRASE) };

// ---- La page : le code ci-dessous s'exécute dans le navigateur.
function page() {
  const D = window.DONNEES;
  const NIV = { 2: 'Sans diplôme', 3: 'CAP ou BEP', 4: 'Bac', 5: 'Bac + 2', 6: 'Bac + 3', 7: 'Bac + 5', 8: 'Études longues' };
  const GROUPES = [['maintenant', 'Accessibles avec votre niveau'], ['formation', 'Avec une formation'], ['loin', 'Avec des études plus longues'], ['verifier', 'Niveau à vérifier']];
  const neuf = () => ({ ecran: 'liste', rang: 0, reponses: {}, series: 1, trie: false, ouverts: {}, plus: {}, loin: false, ecartes: [] });
  let nom = 'questionnaire', etat = neuf();
  const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ex = () => D.exemples[nom];
  const posees = () => (etat.series > 1 ? ex().situations.concat(ex().suite) : ex().situations);
  const repondues = () => posees().filter((id) => etat.reponses[id]).length;
  const dites = (v) => posees().filter((id) => etat.reponses[id] === v);
  const ic = (n) => '<i class="bi ' + n + '" aria-hidden="true"></i> ';
  const bouton = (a, v, libelle, classe, attrs) => '<button type="button" class="btn ' + (classe || 'btn-outline-primary') + '" data-a="' + a + '" data-v="' + e(v) + '"' + (attrs || '') + '>' + libelle + '</button>';
  const pilules = (ids, cls) => ids.map((id) => '<span class="' + cls + '">' + e(D.phrases[id]) + '</span>').join(' ');

  function note(f, ids) { return ids.filter((id) => f.c.indexOf(id) !== -1); }
  function rangees() {
    const oui = dites('oui'), non = dites('non');
    return ex().metiers.filter((m) => etat.ecartes.indexOf(m.nom) === -1).map((m, i) => {
      const f = D.fiches[m.nom];
      return { m, f, i, oui: etat.trie ? note(f, oui) : [], non: etat.trie ? note(f, non) : [] };
    }).sort((a, b) => (a.f.p ? 1 : 0) - (b.f.p ? 1 : 0) || (b.oui.length - b.non.length) - (a.oui.length - a.non.length) || a.i - b.i);
  }

  function carte(r) {
    const f = r.f, m = r.m, ouvert = etat.ouverts[m.nom];
    let h = '<div class="metier-carte"><div class="metier-carte-haut"><p class="metier-carte-nom">' + e(m.nom) + '</p></div>' +
      '<div class="metier-carte-sous-titre"><p class="metier-carte-secteur">' + (f.s ? 'Secteur : ' + e(f.s) : '') + '</p></div>' +
      (m.pct ? '<div class="cml-pct"><span class="cml-note">Ressemblance avec vos choix</span><div class="piste"><span style="width:' + m.pct + '%"></span></div><b>' + m.pct + ' %</b></div>' : '') +
      '<p class="cml-note mb-0">' + ic('bi-mortarboard') + 'Accès : ' + (NIV[f.n] || 'niveau à vérifier') + '.</p>' +
      (f.p ? '<p class="cml-note mb-0">' + ic('bi-clock-history') + (f.p === 'pratique' ? 'Ce métier demande une longue pratique, même quand aucun diplôme n’est obligatoire.' : 'La fiche officielle parle d’une expérience à avoir avant ce poste.') + '</p>' : '');
    if (etat.trie) {
      h += '<div class="sit-avis">' +
        (r.oui.length ? '<p class="mb-1">' + ic('bi-check-lg') + '<b>Vous avez dit oui à :</b> ' + pilules(r.oui, 'cml-pill-fd fac') + '</p>' : '') +
        (r.non.length ? '<p class="mb-1">' + ic('bi-dash-circle') + '<b>Il demande aussi, et vous avez dit non :</b> ' + pilules(r.non, 'cml-pill-ev') + '</p>' : '') +
        (!r.oui.length && !r.non.length ? '<p class="cml-note mb-0">Aucune de ces situations ne fait partie de ses tâches principales.</p>' : '') + '</div>';
    }
    h += '<div class="metier-carte-explique">' + bouton('journee', m.nom, 'Une journée, en bref ' + ic('bi-chevron-down'), 'btn-outline-primary metier-carte-bt', ' aria-expanded="' + !!ouvert + '"') + '</div>';
    if (ouvert) {
      h += '<div class="sit-panneau">' + (f.j.length ? f.j.map((s) => '<p class="mb-1"><b>' + e(s[0]) + '</b></p><ul>' + s[1].map((x) => '<li>' + e(x) + '</li>').join('') + '</ul>').join('') : '<p class="mb-0">La journée de ce métier n’est pas encore écrite.</p>') + '</div>';
    }
    return h + '<div class="sit-actions">' + bouton('fiche', m.nom, ic('bi-file-earmark-person') + 'Fiche du métier', 'btn-outline-secondary') + bouton('ecarter', m.nom, ic('bi-x-circle') + 'Écarter ce métier', 'btn-outline-secondary') + '</div></div>';
  }

  function invitation() {
    return '<div class="cml-bloc"><h3>Pour mieux choisir : des situations concrètes</h3><p class="mb-2">Dix situations du travail réel. Dites si vous vous verriez les faire. Les métiers de votre liste qui les demandent passent devant. Aucun métier n’est retiré ni ajouté. Prenez le temps qu’il vous faut.</p>' +
      bouton('commencer', '', ic('bi-list-check') + (repondues() ? 'Reprendre les situations' : 'Commencer'), 'btn-primary') + '</div>';
  }
  function resume() {
    const oui = dites('oui'), non = dites('non');
    return '<div class="cml-bloc"><h3>Votre liste suit vos réponses</h3>' +
      '<p class="mb-1">' + ic('bi-check-lg') + '<b>Vous vous verriez :</b> ' + (oui.length ? pilules(oui, 'cml-pill-fd fac') : '<span class="cml-note">rien de coché.</span>') + '</p>' +
      '<p class="mb-2">' + ic('bi-dash-circle') + '<b>Pas pour vous :</b> ' + (non.length ? pilules(non, 'cml-pill-ev') : '<span class="cml-note">rien de coché.</span>') + '</p>' +
      '<p class="cml-note mb-2">Ces réponses ne disent pas ce que vous savez faire. Elles peuvent changer.</p><div class="sit-boutons">' +
      bouton('commencer', '', ic('bi-pencil') + 'Modifier mes réponses') +
      (etat.series === 1 && ex().suite.length ? bouton('suite', '', ic('bi-plus-lg') + ex().suite.length + ' situations de plus') : '') +
      bouton('sans', '', ic('bi-arrow-counterclockwise') + 'Revenir à la liste du test') + '</div></div>';
  }

  function ecranListe() {
    const l = rangees();
    let h = '<h2>' + ex().titre + '</h2><p class="text-muted">' + ex().sousTitre + ' Votre niveau dans cet exemple : CAP ou BEP.</p>' + (etat.trie ? resume() : invitation());
    GROUPES.forEach((g) => {
      const d = l.filter((r) => r.f.g === g[0]);
      if (!d.length) { return; }
      h += '<div class="metier-groupe"><h3 class="metier-groupe-titre">' + g[1] + ' <span class="metier-groupe-nb">' + d.length + '</span></h3>';
      if (g[0] === 'loin' && !etat.loin) { h += bouton('loin', '', ic('bi-chevron-down') + (d.length > 1 ? 'Montrer ces ' + d.length + ' métiers' : 'Montrer ce métier')) + '</div>'; return; }
      const n = etat.plus[g[0]] || 3;
      h += '<div class="metier-cartes-grille">' + d.slice(0, n).map(carte).join('') + '</div>';
      if (d.length > n) { h += '<div class="metier-voir-reste">' + bouton('plus', g[0], ic('bi-chevron-down') + 'Voir d’autres métiers (il en reste ' + (d.length - n) + ')') + '</div>'; }
      h += '</div>';
    });
    if (etat.ecartes.length) {
      h += '<div class="cml-bloc"><h3>Écartés par vous</h3>' + etat.ecartes.map((n) => '<div class="sit-ligne"><span>' + e(n) + '</span>' + bouton('reprendre', n, ic('bi-arrow-counterclockwise') + 'Reprendre') + '</div>').join('') + '</div>';
    }
    return h + '<div class="cml-bloc"><h3>Avant de choisir, parlez à une personne du métier</h3><p class="mb-2">Une liste donne des idées, pas une décision.</p><div class="sit-boutons">' +
      [['Ambassadeurs Métiers', 'https://www.ambassadeursmetiers.fr'], ['ExplorJob', 'https://explorjob.com'], ['My Job Glasses', 'https://www.myjobglasses.com']]
        .map((x) => '<a class="btn btn-outline-primary bouton-externe" href="' + x[1] + '" target="_blank" rel="noopener noreferrer">' + ic('bi-box-arrow-up-right') + x[0] + '</a>').join('') + '</div></div>';
  }

  function ecranSituation() {
    const q = posees(), id = q[etat.rang], r = etat.reponses[id];
    const choix = (v, libelle, icone) => bouton('repondre', v, ic(icone) + libelle, (r === v ? 'btn-primary' : 'btn-outline-primary') + ' sit-reponse', ' aria-pressed="' + (r === v) + '"');
    return '<h2>Des situations concrètes</h2><div class="cml-bloc sit-carte"><p class="cml-note mb-1">Situation ' + (etat.rang + 1) + ' sur ' + q.length + '</p>' +
      '<div class="progress mb-3" role="presentation"><div class="progress-bar" style="width:' + Math.round(100 * (etat.rang + 1) / q.length) + '%"></div></div>' +
      '<p class="sit-phrase">' + e(D.phrases[id]) + '</p><p>Est-ce que vous vous verriez le faire ?</p>' +
      '<div class="sit-choix">' + choix('oui', 'Oui, ça me plairait', 'bi-check-lg') + choix('non', 'Non, pas pour moi', 'bi-dash-circle') + choix('nsp', 'Je ne sais pas', 'bi-question-lg') + '</div></div>' +
      '<div class="sit-boutons">' + (etat.rang ? bouton('precedente', '', ic('bi-arrow-left') + 'Situation précédente', 'btn-outline-secondary') : '') +
      (repondues() ? bouton('voir', '', ic('bi-list-ul') + 'Voir ma liste maintenant', 'btn-outline-secondary') : '') +
      bouton('sans', '', ic('bi-x-lg') + 'Revenir à la liste sans changer', 'btn-outline-secondary') + '</div>';
  }

  function rendre() {
    document.querySelectorAll('[data-onglet]').forEach((b) => { const a = b.dataset.onglet === nom; b.className = 'btn btn-sm ' + (a ? 'btn-primary' : 'btn-outline-primary'); b.setAttribute('aria-pressed', a); });
    document.getElementById('contenu').innerHTML = etat.ecran === 'liste' ? ecranListe() : ecranSituation();
  }
  const haut = () => { rendre(); window.scrollTo(0, 0); };
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) { return; }
    if (b.dataset.onglet) { nom = b.dataset.onglet; etat = neuf(); haut(); return; }
    if (b.id === 'fermer' || b.id === 'ouvrir-reglages') { document.getElementById('reglages').hidden = b.id === 'fermer'; document.getElementById('ouvrir-reglages').hidden = b.id !== 'fermer'; return; }
    if (b.id === 'sombre') {
      const oui = document.documentElement.getAttribute('data-theme') !== 'sombre';
      if (oui) { document.documentElement.setAttribute('data-theme', 'sombre'); } else { document.documentElement.removeAttribute('data-theme'); }
      b.setAttribute('aria-pressed', oui); return;
    }
    const a = b.dataset.a, v = b.dataset.v, y = window.scrollY;
    if (a === 'commencer') { etat.ecran = 'situation'; etat.rang = 0; haut(); return; }
    if (a === 'suite') { etat.series = 2; etat.ecran = 'situation'; etat.rang = ex().situations.length; haut(); return; }
    if (a === 'repondre') {
      etat.reponses[posees()[etat.rang]] = v;
      if (etat.rang + 1 < posees().length) { etat.rang += 1; } else { etat.ecran = 'liste'; etat.trie = true; etat.plus = {}; }
      haut(); return;
    }
    if (a === 'precedente') { etat.rang -= 1; }
    else if (a === 'voir') { etat.ecran = 'liste'; etat.trie = true; etat.plus = {}; haut(); return; }
    else if (a === 'sans') { etat.ecran = 'liste'; etat.trie = false; etat.plus = {}; haut(); return; }
    else if (a === 'journee') { etat.ouverts[v] = !etat.ouverts[v]; }
    else if (a === 'plus') { etat.plus[v] = (etat.plus[v] || 3) + 12; }
    else if (a === 'loin') { etat.loin = true; }
    else if (a === 'ecarter') { etat.ecartes.push(v); }
    else if (a === 'reprendre') { etat.ecartes = etat.ecartes.filter((n) => n !== v); }
    else if (a === 'fiche') { b.textContent = 'La fiche s’ouvre ici (inchangée)'; return; }
    else { return; }
    rendre(); window.scrollTo(0, y);
  });
  rendre();
}

const STYLE = 'main{max-width:900px;margin:0 auto;padding:1rem;color:var(--text-strong)}h2{font-size:1.3rem;font-weight:800}h2,h3,p,li,#reglages b{color:var(--text-strong)}p.cml-note,p.text-muted,p.metier-carte-secteur{color:var(--text-muted)}' +
  '#reglages{position:sticky;top:0;z-index:5;background:var(--bg-subtle);border-bottom:2px solid var(--border);padding:.6rem 1rem;display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}#reglages[hidden]{display:none}' +
  '#ouvrir-reglages{position:fixed;top:.5rem;right:.5rem;z-index:6}.sit-boutons,.sit-actions{display:flex;flex-wrap:wrap;gap:.5rem}.sit-actions{margin-top:auto}.sit-actions .btn{flex:1 1 9rem}.sit-boutons .btn,.sit-actions .btn{min-height:44px}' +
  '.progress{background:var(--border)}.sit-phrase{font-size:1.45rem;font-weight:800;line-height:1.3;overflow-wrap:anywhere}.sit-choix{display:flex;flex-direction:column;gap:.6rem}.sit-reponse{min-height:56px;font-size:1.1rem;font-weight:700}' +
  '.sit-avis span[class^="cml-pill"]{margin-bottom:.25rem;white-space:normal}.sit-panneau{border-left:3px solid var(--accent);padding:.4rem .7rem;font-size:.92rem}.sit-panneau ul{margin-bottom:.4rem;padding-left:1.1rem}' +
  '.sit-ligne{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:space-between;align-items:center;padding:.4rem 0;border-top:1px solid var(--border)}@media(max-width:640px){#reglages{position:static}}';

const json = JSON.stringify(DONNEES).replace(/</g, '\\u003c');
const html = '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Maquette : des situations concrètes après les tests</title>\n' +
  '<link href="../vendor/bootstrap.min.css" rel="stylesheet"><link rel="stylesheet" href="../vendor/bootstrap-icons/bootstrap-icons.min.css"><link rel="stylesheet" href="../css/style.css">\n<style>' + STYLE + '</style></head><body>\n' +
  '<div id="reglages"><b>Maquette</b>' + [['questionnaire', 'Après le questionnaire'], ['envies', 'Après « Partir de vos envies »']]
    .map((o) => '<button type="button" data-onglet="' + o[0] + '">' + o[1] + '</button>').join('') +
  '<button type="button" id="sombre" class="btn btn-sm btn-outline-secondary" aria-pressed="false"><i class="bi bi-moon" aria-hidden="true"></i> Mode sombre</button>' +
  '<button type="button" id="fermer" class="btn btn-sm btn-outline-secondary" aria-label="Fermer la barre de la maquette"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>\n' +
  '<button type="button" id="ouvrir-reglages" class="btn btn-sm btn-secondary" hidden>Maquette</button>\n<main id="contenu"></main>\n' +
  '<script>window.DONNEES=' + json + ';\n(' + page.toString() + ')();</script>\n</body></html>\n';
fs.writeFileSync(path.join(RACINE, 'docs', 'MAQUETTE_SITUATIONS_CONCRETES_2026-12-25.html'), html, 'utf8');
console.log('Maquette écrite :', Math.round(html.length / 1024), 'Ko ; métiers :', Object.keys(fiches).length);
console.log('Métiers à égalité en tête (médiane des 120 codes) : test seul', MESURE.avant, '; après 10 situations', MESURE.dix, '; après 20', MESURE.vingt);
Object.values(EXEMPLES).forEach((x) => console.log(x.titre, ':', x.situations.map((i) => PHRASE.get(i)).join(' | ')));
