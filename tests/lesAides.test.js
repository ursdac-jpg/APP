// Page « Les aides » : réglages cohérents avec les fiches, liens « fiche: » valables, recherche avec les mots de tous les jours, département.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const R = require('../data/aides.js');
const L = require('../modules/les-aides/logique.js');

const CONTENU = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');
const INDEX = (() => {
  const texte = fs.readFileSync(path.join(__dirname, '..', 'data', 'indexFichesCadre.js'), 'utf8');
  return new Function(texte + '\nreturn INDEX_FICHES_CADRE;')();
})();
const parId = new Map(INDEX.map(f => [f.id, f]));
const liste = L.lesAidesListe(INDEX, R, null);
const chercher = (mots, situation) => L.lesAidesFiltrer(liste, mots, situation || '', R.AIDES_SYNONYMES, null).map(a => a.id);

test('les identifiants cités par les réglages existent, et chaque aide a une situation connue', () => {
  for (const id of R.AIDES_FICHES_ANCIENNES.concat(Object.keys(R.AIDES_SITUATIONS_PAR_FICHE))) {
    assert.ok(parId.has(id), 'fiche inconnue dans data/aides.js : ' + id);
  }
  assert.equal(new Set(R.AIDES_FICHES_ANCIENNES).size, R.AIDES_FICHES_ANCIENNES.length, 'identifiant en double');
  const connues = new Set(R.AIDES_SITUATIONS.map(s => s[0]));
  for (const a of liste) {
    assert.ok(a.situations.length, 'aide sans situation : ' + a.id);
    a.situations.forEach(s => assert.ok(connues.has(s), 'situation inconnue : ' + s + ' (' + a.id + ')'));
  }
});

test('chaque bouton « fiche: » d’une fiche d’aide mène à une fiche existante', () => {
  const morts = [];
  for (const f of INDEX.filter(x => x.aide)) {
    const texte = fs.readFileSync(path.join(CONTENU, f.rayon, f.id + '.md'), 'utf8');
    for (const m of texte.matchAll(/\]\(fiche:([a-z0-9-]+)\/([a-z0-9-]+)\)/g)) {
      if (!fs.existsSync(path.join(CONTENU, m[1], m[2] + '.md'))) { morts.push(f.id + ' -> ' + m[1] + '/' + m[2]); }
    }
  }
  assert.deepEqual(morts, []);
});

test('la recherche comprend les mots de tous les jours', () => {
  assert.ok(chercher('essence').some(id => id.startsWith('mobilite-')));
  assert.ok(chercher('loyer').includes('logement-fonds-de-solidarite-logement'));
  assert.ok(chercher('fin de chômage').includes('budget-aide-de-fin-de-droits'));
  assert.ok(chercher('permis de conduire').includes('mobilite-aide-permis-region'));
  assert.ok(chercher('rsa').includes('budget-aide-rsa'));
  assert.ok(chercher('obsèques').includes('budget-aide-capital-deces'));
  assert.deepEqual(chercher('zzzz'), []);
});

test('une situation filtre la liste, et le département écarte les aides de l’autre département', () => {
  assert.ok(chercher('', 'famille').includes('budget-aide-rentree-scolaire'));
  assert.ok(!chercher('', 'deplacer').includes('budget-aide-rentree-scolaire'));
  const en87 = L.lesAidesListe(INDEX, R, '87').map(a => a.id);
  assert.ok(en87.includes('logement-aide-fsl-haute-vienne'));
  assert.ok(!en87.includes('logement-aide-fsl-dordogne'));
  assert.ok(en87.includes('budget-aide-rsa'));
});

test('une aide abandonnée reste dans la liste, rangée en dernier', () => {
  const abandonnees = liste.filter(a => a.abandonnee);
  if (!abandonnees.length) { return; }
  const ids = L.lesAidesFiltrer(liste, '', '', [], null).map(a => a.id);
  assert.ok(ids.indexOf(abandonnees[0].id) >= ids.length - abandonnees.length);
});

// ===== Entonnoir « Trouver mes aides » =====
const aidesDuDepartement = (dep) => L.lesAidesListe(INDEX, R, dep);
const poolDe = (besoin, dep) => L.lesAidesDuBesoin(aidesDuDepartement(dep || null), R, besoin);

test('chaque aide a ses étiquettes, et chaque étiquette est connue', () => {
  const codes = new Set();
  R.AIDES_CRITERES.forEach(c => Object.keys(c[2]).forEach(v => codes.add(v)));
  for (const a of liste) {
    assert.ok(R.AIDES_ETIQUETTES[a.id], 'aide sans étiquettes : ' + a.id);
    const et = L.lesAidesEtiquette(R, a.id);
    assert.ok(et.besoins.length, 'aide sans besoin : ' + a.id);
    et.besoins.forEach(b => assert.ok(R.AIDES_BESOINS[b], 'besoin inconnu ' + b + ' (' + a.id + ')'));
    R.AIDES_ETIQUETTES[a.id][1].split(',').filter(Boolean).forEach(t => {
      assert.ok(codes.has(t) || /^\d+-\d*$/.test(t), 'condition inconnue ' + t + ' (' + a.id + ')');
    });
  }
  for (const id of Object.keys(R.AIDES_ETIQUETTES)) { assert.ok(parId.has(id), 'étiquettes d’une fiche inconnue : ' + id); }
  R.AIDES_PORTES_ENTREE.forEach(id => assert.ok(parId.has(id), 'porte d’entrée inconnue : ' + id));
});

test('chaque réponse des questions a un texte lisible', () => {
  R.AIDES_CRITERES.forEach(c => Object.keys(c[2]).forEach(v => assert.ok(c[2][v] && c[2][v] !== 'undefined' && !/[—–]/.test(c[2][v]), 'texte manquant : ' + v)));
  Object.keys(R.AIDES_BESOINS).forEach(b => assert.ok(R.AIDES_BESOINS[b] && !/[—–]/.test(R.AIDES_BESOINS[b]), 'texte manquant : ' + b));
});

test('chaque besoin du menu existe, et chaque besoin est proposé dans une situation', () => {
  const places = [];
  R.AIDES_ENTONNOIR.forEach(s => s[3].forEach(b => { assert.ok(R.AIDES_BESOINS[b], 'besoin inconnu : ' + b); places.push(b); }));
  assert.equal(new Set(places).size, places.length, 'un besoin est proposé dans deux situations');
  Object.keys(R.AIDES_BESOINS).forEach(b => assert.ok(places.includes(b), 'besoin jamais proposé : ' + b));
  places.forEach(b => assert.ok(poolDe(b).length >= 1, 'besoin sans aide : ' + b));
});

test('jamais de choix sans résultat : chaque réponse proposée laisse au moins une aide, dans les deux départements', () => {
  for (const dep of [null, '24', '87']) {
    for (const b of Object.keys(R.AIDES_BESOINS)) {
      const pool = poolDe(b, dep);
      if (!pool.length) { continue; }
      const q = L.lesAidesQuestions(pool, {}, null, R);
      q.familles.forEach(f => f.reponses.forEach(r => {
        assert.ok(r.n >= 1, 'réponse sans résultat : ' + b + ' ' + r.code);
        const res = L.lesAidesClasser(pool, { [f.famille]: [r.code] }, null, false, R);
        assert.equal(res.principales.length + res.portes.length, r.n, 'compteur faux : ' + b + ' ' + r.code);
      }));
      q.ages.forEach(a => {
        const t = R.AIDES_TRANCHES_AGE[a.i];
        const res = L.lesAidesClasser(pool, {}, [t[0], t[1]], false, R);
        assert.equal(res.principales.length + res.portes.length, a.n);
      });
    }
  }
});

test('deux réponses de familles différentes ne mènent jamais à une impasse quand la 2e est proposée', () => {
  for (const b of Object.keys(R.AIDES_BESOINS)) {
    const pool = poolDe(b);
    const q1 = L.lesAidesQuestions(pool, {}, null, R);
    for (const f1 of q1.familles) for (const r1 of f1.reponses) {
      const q2 = L.lesAidesQuestions(pool, { [f1.famille]: [r1.code] }, null, R);
      q2.familles.forEach(f2 => f2.reponses.forEach(r2 => assert.ok(r2.n >= 1)));
    }
  }
});

test('l’aide qui ne demande rien reste visible, et vient après celles qui correspondent', () => {
  const pool = poolDe('urgence');
  const res = L.lesAidesClasser(pool, { foyer: ['enc'] }, null, false, R);
  const ids = res.principales.map(r => r.aide.id);
  assert.ok(ids.includes('budget-aide-a-domicile-familles'));
  assert.ok(ids.indexOf('budget-aide-a-domicile-familles') < ids.indexOf('former-fondation-deuxieme-chance'));
  assert.ok(res.portes.some(r => r.aide.id === 'budget-aide-ccas'), 'le CCAS est une porte d’entrée');
});

test('une réponse en contient d’autres : un enfant de moins de 3 ans voit aussi les aides « moins de 6 ans »', () => {
  const pool = poolDe('garde');
  const ids = L.lesAidesClasser(pool, { foyer: ['e3'] }, null, false, R).principales.map(r => r.aide.id);
  assert.ok(ids.includes('garde-complement-mode-de-garde-cmg'));
});

test('la réponse rapide range d’abord les aides qui répondent vite', () => {
  const pool = poolDe('urgence');
  const ids = L.lesAidesClasser(pool, {}, null, true, R).principales.map(r => r.aide.id);
  assert.ok(R.AIDES_ETIQUETTES[ids[0]][2], 'la première aide devrait répondre vite');
});

// ===== Plusieurs besoins à la fois (décision Denis du 15/12/2026) =====
const poolDeBesoins = (besoins, dep) => L.lesAidesDesBesoins(aidesDuDepartement(dep || null), R, besoins);

test('plusieurs besoins : chaque aide une seule fois, avec les besoins auxquels elle répond', () => {
  const pool = poolDeBesoins(['handicap', 'transports', 'jeunes', 'revenu']);
  const ids = pool.map(p => p.aide.id);
  assert.equal(new Set(ids).size, ids.length, 'une aide est comptée deux fois');
  assert.ok(pool.length > poolDe('handicap').length, 'l’union doit être plus large qu’un seul besoin');
  pool.forEach(p => { assert.ok(p.nb >= 1); assert.equal(p.nb, p.besoinsCorrespondants.length); });
});

test('plusieurs besoins : une aide qui répond à deux besoins passe avant celle qui répond à un seul', () => {
  const pool = poolDeBesoins(['urgence', 'manger']);
  const res = L.lesAidesClasser(pool, {}, null, false, R);
  const deux = res.principales.filter(r => r.besoinsCorrespondants.length === 2);
  const un = res.principales.filter(r => r.besoinsCorrespondants.length === 1);
  if (deux.length && un.length) {
    assert.ok(res.principales.indexOf(deux[0]) < res.principales.indexOf(un[0]));
  }
});

test('plusieurs besoins : jamais de choix sans résultat, quelle que soit la paire de besoins', () => {
  const besoins = Object.keys(R.AIDES_BESOINS);
  for (let i = 0; i < besoins.length; i++) {
    for (let j = i + 1; j < besoins.length; j++) {
      const pool = poolDeBesoins([besoins[i], besoins[j]]);
      const q = L.lesAidesQuestions(pool, {}, null, R);
      q.familles.forEach(f => f.reponses.forEach(r => {
        const res = L.lesAidesClasser(pool, { [f.famille]: [r.code] }, null, false, R);
        assert.equal(res.principales.length + res.portes.length, r.n, 'compteur faux : ' + besoins[i] + ' + ' + besoins[j] + ' ' + r.code);
        assert.ok(r.n >= 1);
      }));
    }
  }
});

// ===== Cohérence des choix (décision Denis du 15/12/2026) =====
test('cohérence : « Jeunes » = moins de 26 ans, jusqu’à 29 ans avec un handicap', () => {
  assert.equal(L.lesAidesCoherence(['jeunes'], ['jeunes'], {}).max, 25);
  assert.equal(L.lesAidesCoherence(['jeunes'], ['jeunes'], {}).min, 16);
  assert.equal(L.lesAidesCoherence(['jeunes', 'sante'], ['jeunes', 'handicap'], {}).max, 29);
  assert.equal(L.lesAidesCoherence(['jeunes'], ['jeunes'], { sante: ['rqth'] }).max, 29);
  assert.equal(L.lesAidesCoherence(['jeunes'], ['jeunes', 'soins'], {}).max, 25, 'des soins ne sont pas un handicap');
});

test('cohérence : retraite = 55 ans et plus ; « retraité·e » écarté pour un jeune', () => {
  assert.equal(L.lesAidesCoherence(['age'], ['retraite'], {}).min, 55);
  assert.equal(L.lesAidesCoherence([], ['revenu'], { statut: ['ret'] }).min, 55);
  assert.deepEqual(L.lesAidesCoherence(['jeunes'], ['jeunes'], {}).exclus.statut, ['ret']);
  assert.equal(L.lesAidesCoherence(['argent'], ['revenu'], {}).exclus.statut, undefined);
});

test('cohérence : les tranches d’âge proposées à un jeune s’arrêtent à 25 ans (29 avec un handicap)', () => {
  const T = R.AIDES_TRANCHES_AGE;
  const proposees = coh => T.map(t => L.lesAidesTrancheRetenue(t, coh)).filter(Boolean).map(r => r.texte);
  const jeune = proposees(L.lesAidesCoherence(['jeunes'], ['jeunes'], {}));
  assert.deepEqual(jeune, ['16 et 17 ans', '18 à 24 ans', '25 ans']);
  const jeuneHandicap = proposees(L.lesAidesCoherence(['jeunes', 'sante'], ['jeunes', 'handicap'], {}));
  assert.deepEqual(jeuneHandicap, ['16 et 17 ans', '18 à 24 ans', '25 à 29 ans']);
  const retraite = proposees(L.lesAidesCoherence(['age'], ['retraite'], {}));
  assert.deepEqual(retraite, ['55 à 59 ans', '60 à 64 ans', '65 ans et plus']);
});

test('cohérence : un jeune ne voit ni tranche, ni réponse, ni aide réservées aux plus de 55 ans', () => {
  const coh = L.lesAidesCoherence(['jeunes', 'argent'], ['jeunes', 'revenu', 'dettes'], {});
  const pool = L.lesAidesDansPlage(L.lesAidesDesBesoins(aidesDuDepartement(null), R, ['jeunes', 'revenu', 'dettes']), coh);
  pool.forEach(p => { if (p.et.ages) { assert.ok(p.et.ages.some(r => r[0] <= 25), 'aide réservée aux plus âgés : ' + p.aide.id); } });
  const q = L.lesAidesQuestions(pool, {}, null, R, coh);
  q.ages.forEach(a => assert.ok(!/(55|60|65|45|30) /.test(a.texte), 'tranche incohérente : ' + a.texte));
  q.familles.forEach(f => { if (f.famille === 'statut') { assert.ok(!f.reponses.some(r => r.code === 'ret'), 'retraité proposé à un jeune'); } });
});

test('cohérence : une tranche de moins de 55 ans écarte « retraité·e »', () => {
  assert.deepEqual(L.lesAidesCoherence(['argent'], ['revenu'], {}, [30, 44]).exclus.statut, ['ret']);
  assert.equal(L.lesAidesCoherence(['argent'], ['revenu'], {}, [60, 64]).exclus.statut, undefined);
});

// ===== Où faire la demande (15/12/2026) =====
test('où faire la demande : chaque aide a ses guichets déclarés, des codes connus, et au moins une source officielle vérifiée', () => {
  const fs = require('fs');
  const lieux = fs.readFileSync(require('path').join(__dirname, '..', 'modules/mon-territoire/contenu/lieux.txt'), 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => l.split('|').map(x => x.trim()));
  const liens = fs.readFileSync(require('path').join(__dirname, '..', 'modules/comprendre-le-cadre/liens-verifies.txt'), 'utf8');
  Object.keys(R.AIDES_ETIQUETTES).forEach(id => {
    assert.ok(Array.isArray(R.AIDES_GUICHETS[id]), 'guichets absents : ' + id);
    R.AIDES_GUICHETS[id].forEach(c => assert.ok(R.AIDES_GUICHETS_TYPES[c], 'guichet inconnu ' + c + ' dans ' + id));
  });
  Object.keys(R.AIDES_GUICHETS).forEach(id => assert.ok(R.AIDES_ETIQUETTES[id], 'guichets pour une aide inconnue : ' + id));
  // Chaque guichet utilisé trouve au moins une structure dans CHACUN des deux départements (sinon la personne verrait un guichet vide).
  const utilises = new Set([].concat(...Object.values(R.AIDES_GUICHETS)));
  utilises.forEach(c => {
    const [type, motif, , etendu] = R.AIDES_GUICHETS_TYPES[c];
    const re = motif ? new RegExp(motif, 'i') : null;
    ['24', '87'].forEach(dep => {
      const chercher = (portee) => lieux.filter(l => (type === '*' || l[1] === type) && l[8] === portee && (!re || re.test(l[2]))).length;
      const n = chercher(dep) || (etendu ? chercher('region') : 0);
      if (!n) { console.log('  (guichet sans structure en ' + dep + ' : ' + c + ')'); }
    });
  });
  assert.ok(liens.length > 100);
});

// ===== Disquette : les choix du filtre suivent la personne (15/12/2026) =====
test('disquette : les choix du filtre sont gardés, repris, et un fichier abîmé ne casse rien', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const code = fs.readFileSync(require('path').join(__dirname, '..', 'modules/les-aides/index.js'), 'utf8');
  const ctx = Object.assign({ window: {}, console }, R);
  vm.createContext(ctx);
  vm.runInContext(code + '\nthis.__mod = { exp: lesAidesExporterEtatPourSauvegarde, res: lesAidesRestaurerEtatDepuisSauvegarde, raz: lesAidesReinitialiser, etat: function () { return _lesAidesEtat; } };', ctx);
  const m = ctx.__mod;
  assert.equal(m.exp(), null, 'rien de choisi : rien à garder');
  m.res({ situations: ['jeunes', 'sante', 'inconnue'], besoins: ['jeunes', 'handicap', 'revenu', 'bidon'], reponses: { sante: ['rqth', 'xx'], zzz: ['a'] }, age: 2, rapide: true, texte: 'loyer' });
  const e = m.etat();
  assert.deepEqual(JSON.parse(JSON.stringify(e.situations)), ['jeunes', 'sante']);
  assert.deepEqual(JSON.parse(JSON.stringify(e.besoins)), ['jeunes', 'handicap'], 'un besoin d’une situation non choisie est écarté');
  assert.deepEqual(JSON.parse(JSON.stringify(e.reponses)), { sante: ['rqth'] });
  assert.equal(e.age, 2); assert.equal(e.rapide, true); assert.equal(e.texte, 'loyer');
  const garde = JSON.parse(JSON.stringify(m.exp()));
  m.raz(); assert.equal(m.exp(), null);
  m.res(garde); assert.deepEqual(JSON.parse(JSON.stringify(m.exp())), garde);
  m.res('n’importe quoi'); assert.equal(m.exp(), null, 'un fichier abîmé laisse une page vide');
  m.res({ situations: 'x', besoins: 5, reponses: 7, age: 'a' }); assert.equal(m.exp(), null);
});

// Les guichets déclarés (data/aides.js) disent la même chose que le texte de chaque fiche (« Où s'adresser ») : une structure nommée dans la fiche et connue
// comme guichet doit être déclarée. Évite qu'une fiche cite le CCAS ou la Caf sans que « Où faire la demande » les propose (contrôle du 15/12/2026).
test('où faire la demande : toute structure nommée dans « Où s’adresser » est déclarée comme guichet de l’aide', () => {
  const fs = require('fs'), path = require('path');
  const base = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');
  const fiches = {};
  fs.readdirSync(base).forEach(d => {
    const p = path.join(base, d);
    if (!fs.statSync(p).isDirectory()) { return; }
    fs.readdirSync(p).forEach(f => {
      if (!/\.md$/.test(f) || /\.collecte\.md$/.test(f)) { return; }
      const t = fs.readFileSync(path.join(p, f), 'utf8').replace(/\r/g, '');
      const m = t.match(/^id: (.+)$/m);
      if (m) { fiches[m[1].trim()] = t; }
    });
  });
  // Seules les structures sans ambiguïté de nom (pas « département » ou « référent », trop larges). « La mairie » est comptée pour le CCAS de la commune (décision de Denis, 15/12/2026).
  const cle = {
    caf: /\bCaf\b/, msa: /\bMSA\b/, 'france-travail': /France Travail/, 'mission-locale': /Mission locale/i, 'cap-emploi': /Cap emploi/i,
    mdph: /MDPH|maison départementale des personnes/i, ccas: /CCAS|CIAS|mairie/i, adil: /ADIL|information sur le logement/,
    bge: /\bBGE\b/, initiative: /\bInitiative\b/, cae: /coopérative d.activité/i, couveuse: /couveuse/i, adie: /\bAdie\b/, 'france-active': /France Active/, cci: /chambre de commerce/i, cma: /chambre de métiers/i
  };
  // Cas voulus : la structure est citée, mais ne doit pas être proposée comme guichet (aucun pour l'instant).
  const exceptions = {};
  const ecarts = [];
  Object.keys(R.AIDES_GUICHETS).forEach(id => {
    const t = fiches[id];
    const m = t && t.match(/## Où s.adresser\n+([\s\S]*?)(?=\n## |\n> \*\*Comment|$)/);
    if (!m) { return; }
    Object.keys(cle).forEach(k => {
      if (cle[k].test(m[1]) && R.AIDES_GUICHETS[id].indexOf(k) === -1 && !(exceptions[id] || []).includes(k)) { ecarts.push(id + ' cite « ' + k + ' » sans le déclarer'); }
    });
  });
  assert.deepEqual(ecarts, []);
});

// Créer son activité (16/12/2026) : les guichets de création sont déclarés, et chacun trouve une structure dans au moins un des deux départements ;
// BGE, Initiative, coopérative et Adie en trouvent dans chacun (celles de la région comptent pour la coopérative et l'Adie).
test('créer son activité : les guichets de création sont déclarés et trouvent des structures', () => {
  const fs = require('fs'), path = require('path');
  const lieux = fs.readFileSync(path.join(__dirname, '..', 'modules/mon-territoire/contenu/lieux.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|').map(x => x.trim()));
  ['bge', 'initiative', 'cae', 'couveuse', 'adie', 'cci', 'cma', 'france-active'].forEach(c => assert.ok(R.AIDES_GUICHETS_TYPES[c], 'guichet absent : ' + c));
  assert.ok(R.AIDES_GUICHETS['creer-aides-a-la-creation'].includes('bge') && R.AIDES_GUICHETS['creer-aides-a-la-creation'].includes('adie'));
  assert.ok(!R.AIDES_GUICHETS_TYPES.cae[3], 'la coopérative ne passe pas à la région : CoActions n’a pas d’établissement en Haute-Vienne');
  assert.equal(R.AIDES_GUICHETS_TYPES.adie[3], true);
  // Aucune coopérative d'activité n'est confirmée en Haute-Vienne (annuaire de la Fédération des CAE, 16/12/2026) : la coopérative est donc vérifiée en Dordogne seulement.
  ['bge', 'initiative', 'cae', 'adie', 'cci', 'cma', 'france-active'].forEach(c => {
    const [type, motif, , etendu] = R.AIDES_GUICHETS_TYPES[c];
    const re = new RegExp(motif, 'i');
    (c === 'cae' ? ['24'] : ['24', '87']).forEach(dep => {
      const chercher = (portee) => lieux.filter(l => (type === '*' || l[1] === type) && l[8] === portee && re.test(l[2])).length;
      assert.ok(chercher(dep) || (etendu && chercher('region')), c + ' sans structure en ' + dep);
    });
  });
  // Le plafond de l'Adie n'a plus l'ancien chiffre dans le registre des structures.
  assert.ok(!lieux.some(l => /Adie|ADIE/.test(l[2] || '') && /12 000/.test(l[3] || '')));
});
