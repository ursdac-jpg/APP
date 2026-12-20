// Consigne 849 (13/12/2026) : chaque « Ce qui a changé » a un second niveau de lecture
// (texte complet « Détail », ou « Fiche liée » vers une fiche qui existe).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const chg = require('../outils/veilleChangements.js');

const contenu = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');

test('chaque changement a son second niveau de lecture, bien formé', () => {
  const manques = [];
  fs.readdirSync(path.join(contenu, 'balayage')).filter((n) => /^\d{4}-\d{2}\.md$/.test(n)).forEach((n) => {
    const t = fs.readFileSync(path.join(contenu, 'balayage', n), 'utf8').replace(/\r\n/g, '\n');
    t.split(/\n(?=##)/).filter((b) => b.startsWith('### ') && !/à vérifier/i.test(b.split('\n')[0])).forEach((b) => {
      const titre = n + ' : ' + b.split('\n')[0].slice(4);
      const fiche = ((/^Fiche liée\s*:\s*(.+)$/m.exec(b) || [])[1] || '').trim();
      const detail = [...b.matchAll(/^Détail\s*:\s*(.+)$/gm)].map((m) => m[1]).join(' ¶ ');
      if (!fiche && !detail) { manques.push(titre + ' (ni texte complet ni fiche)'); }
      if (fiche && !fs.existsSync(path.join(contenu, fiche + '.md'))) { manques.push(titre + ' (fiche absente : ' + fiche + ')'); }
      chg.problemesDuDetail(detail).forEach((p) => manques.push(titre + ' : ' + p));
    });
  });
  assert.deepStrictEqual(manques, []);
});

// Les écrans du module le montrent aussi : les changements anciens ne sont plus sur la page « Nouveautés ».
test('« Récemment » et « Par trimestre » proposent le second niveau de lecture', () => {
  require('./_domStub').installerStubDom();
  const M = require('../modules/comprendre-le-cadre/index.js');
  const c = { domaine: 'D', titre: 'T', blocs: [{ type: 'texte', texte: 'Ce qui change : x' }], date: '2026-06-01', detail: [{ t: 'p', texte: 'Le texte complet.' }] };
  assert.ok(M._comprendreLeCadreRenduChangementsParDomaine([c], '2026-12-13').includes('data-cc-lire-detail'));
  const source = fs.readFileSync(path.join(contenu, '..', 'index.js'), 'utf8');
  const recente = source.slice(source.indexOf('function _comprendreLeCadreRenduVueRecente'), source.indexOf('function _comprendreLeCadreRenduDigest('));
  assert.strictEqual(recente.split("_comprendreLeCadreRenduCarteChangement(c, aujourdhui, '', true)").length - 1, 1, 'un seul dessin de carte, utilisé par les trois groupes');
  assert.ok(source.includes("comprendreLeCadreBrancherElements(document.getElementById('comprendreLeCadreDigestZone')"));
});

test('une mesure en discussion porte « En discussion » ; abandonnée ou confirmée, elle le dit ; un changement ordinaire ne dit rien', () => {
  const M = require('../modules/comprendre-le-cadre/index.js');
  const carte = (statut) => M._comprendreLeCadreRenduCarteChangement({ domaine: 'D', titre: 'T', date: '2026-12-01', blocs: [{ type: 'paragraphe', texte: 'Type : décret.' }].concat(statut ? [{ type: 'paragraphe', texte: 'Statut : ' + statut }] : []) }, '2026-12-13');
  assert.ok(carte('en discussion').includes('data-cc-statut="discussion"'));
  assert.ok(carte('abandonné le 2026-12-20').includes('Abandonné'));
  assert.ok(carte('confirmé le 2026-12-20').includes('Confirmé'));
  const vote = carte('voté le 2026-12-18');
  assert.ok(vote.includes('data-cc-statut="vote"') && vote.includes('Voté') && !vote.includes('Confirmé'), 'voté mais pas publié : jamais « Confirmé »');
  assert.ok(!carte('').includes('data-cc-statut'));
  assert.ok(!carte('en discussion').includes('Statut'), 'la ligne « Statut » n’est jamais écrite telle quelle');
});

test('tout projet ou texte pas encore adopté porte une ligne « Statut » (il va dans « En discussion »)', () => {
  const dossier = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu', 'balayage');
  fs.readdirSync(dossier).filter((f) => /^\d{4}-\d{2}\.md$/.test(f)).forEach((f) => {
    fs.readFileSync(path.join(dossier, f), 'utf8').replace(/\r/g, '').split(/\n(?=#{2,3} )/).forEach((bloc) => {
      if (bloc.startsWith('### ') && /^Type\s*:.*(projet de loi|proposition de loi|pas encore adopté)/im.test(bloc)) {
        assert.ok(/^Statut : (en discussion|voté le \d{4}-\d{2}-\d{2}|confirmé le \d{4}-\d{2}-\d{2}|abandonné le \d{4}-\d{2}-\d{2})$/m.test(bloc), f + ' : ' + bloc.split('\n')[0]);
      }
    });
  });
});

test('page « Nouveautés » : « En discussion » ne garde que ce qui n’est pas décidé (consigne 1010)', () => {
  const L = require('../modules/nouveautes/logique.js');
  const el = (statut, statutDate) => ({ type: 'changement', genre: 'officiel', date: '2026-12-11', statut: statut, statutDate: statutDate, ref: { verifie: '2026-12-13' } });
  const r = L.nvRepartir('regles', [el('discussion'), el('abandonne', '2026-12-10'), el('abandonne', '2026-09-01'), el('')], '2026-12-13');
  assert.equal(r.discussion.length, 1);
  assert.equal(r.neufs.length, 3);   // les abandonnées passent par « Nouveau » la semaine où elles arrivent
  assert.ok(!r.neufs.concat(r.reste, r.attente, r.avenir).some((e) => e.statut === 'discussion'));
});

test('sites à suivre : chaque adresse est en https et la liste n’a pas de doublon', () => {
  const { SITES_DE_SUIVI } = require('../data/sitesSuivi.js');
  const urls = SITES_DE_SUIVI.flatMap((g) => g.sites.map((s) => s.url));
  assert.ok(urls.length >= 10);
  urls.forEach((u) => assert.ok(u.startsWith('https://'), u));
  assert.equal(new Set(urls).size, urls.length);
});

test('un bouton de source ne dit « officielle » que pour un site officiel', () => {
  const M = require('../modules/comprendre-le-cadre/index.js');
  const html = M._comprendreLeCadreRenduCarteChangement({ domaine: 'D', titre: 'T', date: '2026-12-01', blocs: [
    { type: 'paragraphe', texte: 'Source : [Sénat](https://www.senat.fr/a)' },
    { type: 'paragraphe', texte: 'Source : [MoneyVox, un article](https://www.moneyvox.fr/b)' }] }, '2026-12-13');
  assert.equal(html.split('Ouvrir la source officielle').length - 1, 1);
  assert.ok(html.includes('Lire sur moneyvox.fr') && html.includes('Source : MoneyVox, un article.'));
});

test('une mesure redevient « Nouveau » le jour où elle s’applique ; un vote sans date reste « À venir » (consigne 1010)', () => {
  const L = require('../modules/nouveautes/logique.js');
  const M = require('../modules/comprendre-le-cadre/index.js');
  const carte = (titre, type, statut) => M._comprendreLeCadreAplatirChangements([{ publie_le: '2026-12', corps: '## D\n\n### ' + titre + '\n\nType : ' + type + '\n\nStatut : ' + statut + '\n\nVérifié le : 2026-12-19\n' }])[0];
  const date = carte('Datée', 'loi, application à compter du 2027-01-01.', 'voté le 2026-12-18');
  const sans = carte('Sans date', 'loi, votée le 18/12/2026, pas encore publiée.', 'voté le 2026-12-18');
  const attente = carte('Publiée sans date', 'loi, date pas encore fixée.', 'confirmé le 2026-12-19');
  assert.equal(M._comprendreLeCadreEstNouveau(date, '2026-12-31'), false);
  assert.equal(M._comprendreLeCadreEstNouveau(date, '2027-01-01'), true);
  assert.equal(M._comprendreLeCadreEstNouveau(date, '2027-01-08'), false);
  assert.equal(L.nvEstRecent('regles', { type: 'changement', statut: 'vote', date: date.date, ref: date }, '2027-01-03'), true);
  assert.deepEqual([date, sans, attente].map((c) => M._comprendreLeCadreAttendDate(c)), [false, true, true]);
  const vue = M._comprendreLeCadreVueRecente([sans, date], '2026-12-20');
  assert.deepEqual(vue.avenir.map((c) => c.titre), ['Datée', 'Sans date']);
});

