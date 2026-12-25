/* Maquette « suggestions de métiers en trois groupes » (décisions A à D validées par Denis le 25/12/2026).
   Les métiers, pourcentages et niveaux viennent du vrai calcul de l'application ; le rangement en groupes et les loisirs sont simulés ici seulement.
   Ne change rien à l'application. Usage : node scripts/auditSuggestions/maquetteTroisGroupes.js
   (écrit docs/MAQUETTE_SUGGESTIONS_TROIS_GROUPES_2026-12-25.html, à ouvrir avec le serveur de développement) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RACINE = path.join(__dirname, '..', '..');
const M = require('../../data/metiers.js');
const L = require('../../modules/comprendre-les-metiers/logique.js');

const ctx = {}; vm.createContext(ctx);
['data/actionsProfessionnelles.js', 'data/environnementsTravail.js', 'data/personnesMaterielsLieux.js', 'data/competencesRome.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), ctx));
const libelle = {};
[].concat(ctx.CATALOGUE_ACTIONS_PRO, ctx.CATALOGUE_ENVIRONNEMENTS_TRAVAIL, ctx.CATALOGUE_PERSONNES_MATERIELS_LIEUX)
  .forEach((g) => (g.items || []).forEach((i) => { libelle[i.id] = i.label; }));
// Le texte officiel « Comment y accéder » de chaque code, montré tel quel : rien n'est interprété.
global.window = global.window || {};
fs.readdirSync(path.join(RACINE, 'data', 'rome')).filter((f) => /^fiche_/.test(f)).forEach((f) => require(path.join(RACINE, 'data', 'rome', f)));

const parId = new Map(M.baseMetiers.map((m) => [m.id, m]));
const parNom = new Map(M.baseMetiers.map((m) => [m.nom, m]));
const fiches = {};
function fiche(m) {
  const base = parId.get(m.id) || m;
  if (!fiches[base.nom]) {
    fiches[base.nom] = { s: base.secteur || '', n: M.niveauAccesMetier(base), r: base.rome || '', t: L.cmlTachesDuMetier(base.rome, ctx.COMPETENCES_ROME).slice(0, 3),
      c: String(((global.window.FICHES_ROME || {})[base.rome] || {}).a || ''),
      g: !!((global.window.FICHES_ROME || {})[base.rome] || {}).r };
  }
  return base.nom;
}

// ---- Écran 1 : « Partir de vos envies »
const CHOIX = { actions: ['accompagner', 'conseiller', 'former'], activites: ['clients', 'familles'], environnement: ['cabinet_pharmacie'] };
const noms = (ids) => (ids || []).map((id) => libelle[id] || id);
const envies = L.cmlEntree2Metiers(CHOIX, 40).map((m) => ({
  nom: fiche(m), p: Math.round(m.score), k: m.choixRetrouves,
  a: noms(m.communes.activites), v: noms(m.communes.actions), o: noms(m.communes.environnement)
}));
const nbChoix = Object.values(CHOIX).reduce((t, l) => t + l.length, 0);

// ---- Écran 2 : « Mon projet » (une personne avec une expérience en cuisine)
const EXPERIENCES = [{ poste: 'Commis de cuisine', dateDebut: '2021', dateFin: '2025' }];
const experience = M.experienceDepuisPostes(EXPERIENCES, 2026);
const commis = M.baseMetiers.find((m) => experience.codes.indexOf(m.rome) !== -1);
const PROFIL = {
  actions: ['cuisiner', 'servir'], activites: ['aliments', 'clients'], environnement: ['cuisine'],
  savoirFaire: (commis.savoirFaire || []).slice(0, 4), savoirEtre: (commis.savoirEtre || []).slice(0, 3), experience
};
const projet = {};
[2, 3, 4, 5, 6, 7].forEach((niveau) => {
  projet[niveau] = M.rechercherMetiers(Object.assign({}, PROFIL, { niveauPersonne: niveau }), 30)
    .map((m) => ({ nom: fiche(m), p: Math.round(m.score), raisons: (m.raisons || []).slice(0, 4) }));
});

// ---- Loisirs : brouillon de tableau, à relire avec Denis. Une liste vide = aucun métier proposé, et c'est voulu.
const LOISIRS = require('../../data/loisirsMetiers.js').LOISIRS_METIERS;
const absents = [];
Object.values(LOISIRS).forEach((l) => l.forEach((n) => { if (parNom.has(n)) { fiche(parNom.get(n)); } else { absents.push(n); } }));
if (absents.length) { throw new Error('métiers introuvables dans la base : ' + absents.join(' | ')); }

const DONNEES = {
  choix: [['Avec qui ou quoi', noms(CHOIX.activites)], ['Ce que je fais', noms(CHOIX.actions)], ['Où', noms(CHOIX.environnement)]],
  nbChoix, envies, projet, fiches, loisirs: LOISIRS,
  experience: { codes: experience.codes, domaines: experience.domaines }
};

// ---- La page : le code ci-dessous s'exécute dans le navigateur.
function page() {
  const D = window.DONNEES;
  const NIV = { 2: 'Sans diplôme', 3: 'CAP ou BEP', 4: 'Bac', 5: 'Bac + 2', 6: 'Bac + 3', 7: 'Bac + 5', 8: 'Études longues' };
  const CHOIX_NIVEAU = [[2, 'Sans diplôme'], [3, 'CAP ou BEP'], [4, 'Bac'], [5, 'Bac + 2'], [6, 'Bac + 3'], [7, 'Bac + 5 ou plus'], [0, 'Ne pas répondre']];
  const etat = { ecran: 'envies', niveau: null, modifier: false, ecartes: [], ouverts: {}, plus: {}, loin: {}, longs: { 'Arts martiaux': true }, mesLoisirs: ['Arts martiaux', 'Musique', 'Cuisine', 'Lecture'] };
  const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const niveauDe = (nom) => D.fiches[nom].n;
  const acces = (nom) => NIV[niveauDe(nom)] || 'Niveau d’accès non précisé';

  // La règle proposée. Une expérience rapproche : un métier déjà exercé est accessible ; le même domaine sort des « études plus longues », sans jamais dire « accessible ».
  function groupe(nom, avecExperience) {
    const f = D.fiches[nom], v = f.n, p = etat.niveau;
    if (avecExperience && D.experience.codes.indexOf(f.r) !== -1) { return { g: 'maintenant', note: 'Vous avez déjà exercé ce métier.' }; }
    if (v === null) { return { g: 'verifier' }; }
    if (v <= p) { return { g: 'maintenant' }; }
    const proche = v - p === 1 || (p === 2 && v <= 4);
    const domaine = avecExperience && f.r && D.experience.domaines.indexOf(f.r.slice(0, 3)) !== -1;
    if (proche) { return { g: 'formation', note: domaine ? 'Votre expérience dans ce domaine compte pour ce métier.' : '' }; }
    return domaine ? { g: 'formation', note: 'Votre expérience dans ce domaine vous en rapproche.' } : { g: 'loin' };
  }
  const GROUPES = [
    ['maintenant', 'Accessibles avec votre niveau', 'Le diplôme obligatoire est celui que vous avez, ou en dessous. Une formation peut tout de même être conseillée : touchez « Comment y accéder ».'],
    ['formation', 'Avec une formation', 'Une formation vous en sépare. Beaucoup de formations professionnelles, comme les titres professionnels, s’apprennent surtout par la pratique et les stages, pas comme à l’université.'],
    ['loin', 'Avec des études plus longues', 'Plusieurs années d’études sont demandées.'],
    ['verifier', 'Niveau à vérifier', 'La fiche officielle ne dit pas quel niveau il faut. La fiche du métier ou une personne du métier peut répondre.']
  ];

  function blocNiveau() {
    if (etat.niveau !== null && !etat.modifier) {
      return '<div class="cml-bloc maq-niveau"><p class="mb-0"><i class="bi bi-mortarboard" aria-hidden="true"></i> Votre niveau : <b>' + (etat.niveau ? NIV[etat.niveau].replace('Bac + 5', 'Bac + 5 ou plus') : 'non indiqué') + '</b></p>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-a="modifier">Modifier</button></div>';
    }
    return '<div class="cml-bloc"><h3>Quel est votre niveau aujourd’hui ?</h3><p class="mb-2">Il sert à ranger les métiers : ceux qui vous sont accessibles maintenant, et ceux qui demandent une formation. Aucun métier n’est retiré.</p><div class="maq-boutons">' +
      CHOIX_NIVEAU.map((c) => '<button type="button" class="btn ' + (etat.niveau === c[0] ? 'btn-primary' : 'btn-outline-primary') + '" data-a="niveau" data-v="' + c[0] + '">' + c[1] + '</button>').join('') + '</div></div>';
  }

  function panneauTaches(nom) {
    const t = D.fiches[nom].t;
    return '<div class="maq-panneau">' + (t.length ? '<ul>' + t.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul>' : '<p class="mb-0">Les tâches de ce métier ne sont pas encore détaillées ici.</p>') + '</div>';
  }
  function panneauAcces(nom) {
    const c = D.fiches[nom].c;
    return '<div class="maq-panneau">' + (c ? c.split('\n').filter(Boolean).map((x) => '<p class="mb-1">' + e(x) + '</p>').join('') : '<p class="mb-0">La fiche officielle ne le précise pas.</p>') + '</div>';
  }
  function boutons(cle, liste) {
    return '<div class="metier-carte-explique">' + liste.map((x) => '<button type="button" class="btn btn-outline-primary metier-carte-bt' + (etat.ouverts[x[0] + cle] ? ' est-ouvert' : '') + '" data-a="ouvrir" data-v="' + e(x[0] + cle) + '" aria-expanded="' + !!etat.ouverts[x[0] + cle] + '">' + x[1] + ' <i class="bi bi-chevron-down" aria-hidden="true"></i></button>').join('') + '</div>';
  }
  function carte(m, ecran, note) {
    const f = D.fiches[m.nom], cle = ecran + '|' + m.nom;
    let h = '<div class="metier-carte"><div class="metier-carte-haut"><p class="metier-carte-nom">' + e(m.nom) + '</p></div>' +
      '<div class="metier-carte-sous-titre"><p class="metier-carte-secteur">' + (f.s ? 'Secteur : ' + e(f.s) : '') + '</p></div>';
    if (ecran === 'envies') {
      h += '<div class="cml-pct"><span class="cml-note">Ressemblance avec vos choix</span><div class="piste"><span style="width:' + m.p + '%"></span></div><b>' + m.p + ' %</b></div>' +
        '<p class="cml-note mb-0">' + m.k + ' de vos ' + D.nbChoix + ' choix retrouvés dans ce métier.</p>';
    }
    h += '<p class="cml-note mb-0"><i class="bi bi-mortarboard" aria-hidden="true"></i> Accès : ' + acces(m.nom) + '.</p>' +
      (f.g ? '<p class="cml-note mb-0"><i class="bi bi-shield-check" aria-hidden="true"></i> Métier réglementé : des conditions précises sont obligatoires pour l’exercer.</p>' : '') +
      (note ? '<p class="maq-exp mb-0"><i class="bi bi-briefcase" aria-hidden="true"></i> ' + note + '</p>' : '');
    if (ecran === 'envies') {
      const ligne = (ic, titre, l) => (l.length ? '<p><i class="bi ' + ic + '" aria-hidden="true"></i> <b>' + titre + ' :</b> ' + l.map((x) => '<span class="cml-pill pc">' + e(x) + '</span>').join(' ') + '</p>' : '');
      h += '<div class="cml-pourquoi">' + ligne('bi-people', 'Avec qui ou quoi', m.a) + ligne('bi-hammer', 'Ce que vous aimeriez faire', m.v) + ligne('bi-geo-alt', 'Où', m.o) + '</div>';
      h += boutons(cle, [['taches', 'Ce que fait ce métier'], ['acces', 'Comment y accéder']]);
    } else {
      h += boutons(cle, [['pourquoi', 'Pourquoi ce métier'], ['taches', 'Ce que fait ce métier'], ['acces', 'Comment y accéder']]);
      if (etat.ouverts['pourquoi' + cle]) { h += '<div class="maq-panneau"><ul>' + (m.raisons || []).map((r) => '<li>' + e(r) + '</li>').join('') + '</ul></div>'; }
    }
    if (etat.ouverts['taches' + cle]) { h += panneauTaches(m.nom); }
    if (etat.ouverts['acces' + cle]) { h += panneauAcces(m.nom); }
    return h + '<div class="maq-actions"><button type="button" class="btn btn-outline-secondary" data-a="fiche" data-v="' + e(m.nom) + '"><i class="bi bi-file-earmark-person" aria-hidden="true"></i> Fiche du métier</button>' +
      '<button type="button" class="btn btn-outline-secondary" data-a="ecarter" data-v="' + e(m.nom) + '"><i class="bi bi-x-circle" aria-hidden="true"></i> Écarter ce métier</button></div></div>';
  }
  const grille = (cartes) => '<div class="metier-cartes-grille">' + cartes.join('') + '</div>';

  function liste(metiers, ecran) {
    const visibles = metiers.filter((m) => etat.ecartes.indexOf(m.nom) === -1);
    if (!etat.niveau) {
      const cle = ecran + 'tous', n = etat.plus[cle] ? 30 : 6;
      return '<div class="metier-groupe">' + grille(visibles.slice(0, n).map((m) => carte(m, ecran))) +
        (visibles.length > n ? '<div class="metier-voir-reste"><button type="button" class="btn btn-outline-primary" data-a="plus" data-v="' + cle + '">Voir d’autres métiers</button></div>' : '') + '</div>';
    }
    const rangs = visibles.map((m) => Object.assign({ m }, groupe(m.nom, ecran === 'projet')));
    return GROUPES.map((g) => {
      const l = rangs.filter((r) => r.g === g[0]);
      if (!l.length && g[0] !== 'maintenant') { return ''; }
      const cle = ecran + g[0];
      let h = '<div class="metier-groupe"><h3 class="metier-groupe-titre">' + g[1] + ' <span class="metier-groupe-nb">' + l.length + '</span></h3><p class="metier-groupe-aide">' + g[2] + '</p>';
      if (!l.length) { return h + '<p class="text-muted">Aucun métier de cette liste pour le moment. Regardez ceux qui demandent une formation.</p></div>'; }
      if (g[0] === 'loin' && !etat.loin[ecran]) {
        return h + '<button type="button" class="btn btn-outline-primary" data-a="loin" data-v="' + ecran + '"><i class="bi bi-chevron-down" aria-hidden="true"></i> Montrer ' + (l.length > 1 ? 'ces ' + l.length + ' métiers' : 'ce métier') + '</button></div>';
      }
      const n = etat.plus[cle] ? l.length : 3;
      h += grille(l.slice(0, n).map((r) => carte(r.m, ecran, r.note)));
      if (l.length > n) { h += '<div class="metier-voir-reste"><button type="button" class="btn btn-outline-primary" data-a="plus" data-v="' + cle + '"><i class="bi bi-chevron-down" aria-hidden="true"></i> Voir les ' + (l.length - n) + ' autres</button></div>'; }
      return h + '</div>';
    }).join('');
  }

  function blocEcartes() {
    if (!etat.ecartes.length) { return ''; }
    return '<div class="cml-bloc"><h3>Écartés par vous <span class="cml-pill">' + etat.ecartes.length + '</span></h3><p class="mb-2">Ces métiers ne vous sont plus proposés, sur aucun écran. Vous pouvez les reprendre.</p>' +
      etat.ecartes.map((n) => '<div class="maq-ligne"><span>' + e(n) + '</span><button type="button" class="btn btn-outline-primary btn-sm" data-a="reprendre" data-v="' + e(n) + '"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Reprendre</button></div>').join('') + '</div>';
  }

  function ideesLoisirs() {
    const longs = etat.mesLoisirs.filter((l) => etat.longs[l]);
    let h = '<div class="metier-groupe"><h3 class="metier-groupe-titre">Idées liées à vos loisirs</h3>';
    if (!longs.length) { return h + '<p class="metier-groupe-aide">Aucun loisir n’est indiqué comme pratiqué depuis plusieurs années. Vos loisirs restent sur votre CV.</p><button type="button" class="btn btn-outline-primary" data-a="ecran" data-v="loisirs">Voir mes loisirs</button></div>'; }
    h += '<p class="metier-groupe-aide">Elles viennent seulement des loisirs que vous pratiquez depuis plusieurs années. Un loisir ne remplace ni un diplôme ni une expérience.</p>';
    longs.forEach((l) => {
      const noms = D.loisirs[l].filter((n) => etat.ecartes.indexOf(n) === -1);
      h += '<div class="cml-bloc"><h3>' + e(l) + '</h3>' + (noms.length ? noms.map((n) => '<div class="maq-ligne"><span><b>' + e(n) + '</b> <span class="cml-pill">' + acces(n) + '</span></span><span class="maq-boutons"><button type="button" class="btn btn-outline-secondary btn-sm" data-a="fiche" data-v="' + e(n) + '">Fiche du métier</button><button type="button" class="btn btn-outline-secondary btn-sm" data-a="ecarter" data-v="' + e(n) + '">Écarter</button></span></div>').join('') : '<p class="mb-0">Pas d’idée de métier pour ce loisir.</p>') + '</div>';
    });
    return h + '</div>';
  }

  const ECRANS = {
    envies: () => '<h2>Des métiers qui ressemblent à vos choix</h2><div class="cml-bloc"><h3>Vos choix</h3>' +
      D.choix.map((c) => '<p class="mb-1">' + c[0] + ' : ' + c[1].map((x) => '<span class="cml-pill pc">' + e(x) + '</span>').join(' ') + '</p>').join('') + '</div>' +
      blocNiveau() + liste(D.envies, 'envies') + blocEcartes(),
    projet: () => '<h2>Métiers qui pourraient vous intéresser</h2><p class="text-muted">Personne de l’exemple : quatre ans comme commis de cuisine. Des pistes pour réfléchir, jamais des métiers certains.</p>' +
      blocNiveau() + liste(D.projet[etat.niveau || 2], 'projet') + ideesLoisirs() + blocEcartes(),
    loisirs: () => '<h2>Vos loisirs</h2><div class="cml-bloc"><p class="mb-2">Touchez les loisirs que vous pratiquez <b>régulièrement depuis plusieurs années</b>. Ils peuvent donner des idées de métiers. Les autres restent sur votre CV, comme aujourd’hui.</p><div class="maq-boutons">' +
      etat.mesLoisirs.map((l) => '<button type="button" class="btn ' + (etat.longs[l] ? 'btn-primary' : 'btn-outline-primary') + '" aria-pressed="' + !!etat.longs[l] + '" data-a="long" data-v="' + e(l) + '"><i class="bi ' + (etat.longs[l] ? 'bi-check-lg' : 'bi-plus-lg') + '" aria-hidden="true"></i> ' + e(l) + '</button>').join('') +
      '</div></div><button type="button" class="btn btn-primary" data-a="ecran" data-v="projet">Voir les métiers</button>',
    tableau: () => '<h2>Le tableau des loisirs, à relire</h2><p>Premier brouillon. Pour chaque loisir pratiqué depuis des années, les métiers proposés. « Aucun » est voulu : mieux vaut ne rien proposer.</p><div class="table-responsive"><table class="table table-sm maq-table"><thead><tr><th>Loisir</th><th>Métiers proposés (niveau d’accès)</th></tr></thead><tbody>' +
      Object.keys(D.loisirs).map((l) => '<tr><th scope="row">' + e(l) + '</th><td>' + (D.loisirs[l].length ? D.loisirs[l].map((n) => e(n) + ' <span class="cml-pill">' + acces(n) + '</span>').join('<br>') : '<span class="text-muted">Aucun</span>') + '</td></tr>').join('') + '</tbody></table></div>'
  };

  function rendre() {
    document.querySelectorAll('[data-onglet]').forEach((b) => { const actif = b.dataset.onglet === etat.ecran; b.className = 'btn btn-sm ' + (actif ? 'btn-primary' : 'btn-outline-primary'); b.setAttribute('aria-pressed', actif); });
    document.getElementById('contenu').innerHTML = ECRANS[etat.ecran]();
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) { return; }
    const a = b.dataset.a, v = b.dataset.v;
    const y = window.scrollY;
    if (b.dataset.onglet) { etat.ecran = b.dataset.onglet; window.scrollTo(0, 0); rendre(); return; }
    if (b.id === 'fermer' || b.id === 'ouvrir-reglages') { document.getElementById('reglages').hidden = b.id === 'fermer'; document.getElementById('ouvrir-reglages').hidden = b.id !== 'fermer'; return; }
    if (b.id === 'sombre') {
      const oui = document.documentElement.getAttribute('data-theme') !== 'sombre';
      if (oui) { document.documentElement.setAttribute('data-theme', 'sombre'); } else { document.documentElement.removeAttribute('data-theme'); }
      b.setAttribute('aria-pressed', oui); return;
    }
    if (a === 'niveau') { etat.niveau = Number(v); etat.modifier = false; }
    else if (a === 'modifier') { etat.modifier = true; }
    else if (a === 'ecarter') { if (etat.ecartes.indexOf(v) === -1) { etat.ecartes.push(v); } }
    else if (a === 'reprendre') { etat.ecartes = etat.ecartes.filter((n) => n !== v); }
    else if (a === 'ouvrir') { etat.ouverts[v] = !etat.ouverts[v]; }
    else if (a === 'plus') { etat.plus[v] = true; }
    else if (a === 'loin') { etat.loin[v] = true; }
    else if (a === 'long') { etat.longs[v] = !etat.longs[v]; }
    else if (a === 'ecran') { etat.ecran = v; rendre(); window.scrollTo(0, 0); return; }
    else if (a === 'fiche') { b.textContent = 'La fiche s’ouvre ici (inchangée)'; return; }
    else { return; }
    rendre(); window.scrollTo(0, y);
  });
  rendre();
}

const STYLE = 'main{max-width:900px;margin:0 auto;padding:1rem;color:var(--text-strong)}h2{font-size:1.3rem;font-weight:800}h2,h3,p,#reglages b{color:var(--text-strong)}p.cml-note,p.text-muted,p.metier-groupe-aide,p.metier-carte-secteur{color:var(--text-muted)}' +
  '#reglages{position:sticky;top:0;z-index:5;background:var(--bg-subtle);border-bottom:2px solid var(--border);padding:.6rem 1rem;display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}#reglages[hidden]{display:none}' +
  '#ouvrir-reglages{position:fixed;top:.5rem;right:.5rem;z-index:6}.maq-boutons{display:flex;flex-wrap:wrap;gap:.4rem}.maq-niveau{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:space-between}' +
  '.maq-actions{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:auto}.maq-actions .btn{flex:1 1 9rem}.maq-ligne{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:space-between;align-items:center;padding:.4rem 0;border-top:1px solid var(--border)}' +
  '.maq-panneau{border:1px solid var(--border);border-radius:10px;padding:.5rem .7rem}.maq-panneau ul{margin:0;padding-left:1.1rem}.maq-exp{font-weight:700;font-size:.875rem}.maq-table th,.maq-table td{background:transparent!important;color:var(--text-strong)!important;border-color:var(--border)}@media(max-width:640px){#reglages{position:static}}';

const json = JSON.stringify(DONNEES).replace(/</g, '\\u003c');
const html = '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Maquette : métiers en trois groupes</title>\n' +
  '<link href="../vendor/bootstrap.min.css" rel="stylesheet"><link rel="stylesheet" href="../vendor/bootstrap-icons/bootstrap-icons.min.css"><link rel="stylesheet" href="../css/style.css">\n<style>' + STYLE + '</style></head><body>\n' +
  '<div id="reglages"><b>Maquette</b>' + [['envies', 'Partir de vos envies'], ['projet', 'Mon projet'], ['loisirs', 'Les loisirs'], ['tableau', 'Tableau à relire']]
    .map((o) => '<button type="button" data-onglet="' + o[0] + '">' + o[1] + '</button>').join('') +
  '<button type="button" id="sombre" class="btn btn-sm btn-outline-secondary" aria-pressed="false"><i class="bi bi-moon" aria-hidden="true"></i> Mode sombre</button>' +
  '<button type="button" id="fermer" class="btn btn-sm btn-outline-secondary" aria-label="Fermer la barre de la maquette"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>\n' +
  '<button type="button" id="ouvrir-reglages" class="btn btn-sm btn-secondary" hidden>Maquette</button>\n<main id="contenu"></main>\n' +
  '<script>window.DONNEES=' + json + ';\n(' + page.toString() + ')();</script>\n</body></html>\n';
fs.writeFileSync(path.join(RACINE, 'docs', 'MAQUETTE_SUGGESTIONS_TROIS_GROUPES_2026-12-25.html'), html, 'utf8');
console.log('Maquette écrite :', Math.round(html.length / 1024), 'Ko ; métiers :', Object.keys(fiches).length, '; expérience :', experience.codes.join(','), experience.annees, 'ans');
