// « Ce qui a changé récemment » (consigne 186, 09/11/2026) : une seule liste de changements lue de deux façons, « Récemment » et « Par trimestre ».
// Les dates viennent du contenu de chaque changement, jamais du nom du fichier ni d'un titre écrit à la main.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
require('./_domStub').installerStubDom();
const M = require('../modules/comprendre-le-cadre/index.js');

const RACINE = path.join(__dirname, '..');

function digest(corps, publie) { return { corps: corps, publie_le: publie || '2026-09', sources: [] }; }
function item(titre, type, verifie) {
  return '### ' + titre + '\n' + (type ? 'Type : ' + type + '\n' : '') + 'Concerne : tous\nCe qui change : ceci.\nSource : [S](https://exemple.fr/s)\n' + (verifie ? 'Vérifié le : ' + verifie + '\n' : '') + '\n';
}

test('la date d\'un changement est la plus tardive entre « en vigueur » et « publié », sinon la première date, sinon la vérification', () => {
  const l = M._comprendreLeCadreAplatirChangements([digest('## D\n\n' +
    item('A', 'décret, publié le 2026-06-12, en vigueur le 2026-09-01.') +
    item('B', 'arrêtés du 2026-07-31, publiés au Journal officiel le 2026-09-02, en vigueur le 2026-06-01.') +
    item('C', 'circulaire du 2026-04-03, publiée au bulletin officiel le 2026-04-30.') +
    item('D', 'annonce du Premier ministre, entrée en vigueur prévue le 2026-12-01.') +
    item('E', 'information du 2026-09-08.', '2026-10-15') +
    item('F', '', '2026-10-15') +
    item('G', '') )]);
  const d = {}; l.forEach((c) => { d[c.titre] = c.date; });
  assert.strictEqual(d.A, '2026-09-01');
  assert.strictEqual(d.B, '2026-09-02', 'application rétroactive : la publication est la date à retenir');
  assert.strictEqual(d.C, '2026-04-30');
  assert.strictEqual(d.D, '2026-12-01');
  assert.strictEqual(d.E, '2026-09-08');
  assert.strictEqual(d.F, '2026-10-15');
  assert.strictEqual(d.G, '2026-09-01', 'dernier recours : le mois de publication du fichier');
});

test('la liste est triée du plus récent au plus ancien et un même changement déposé deux fois n\'apparaît qu\'une fois', () => {
  const l = M._comprendreLeCadreAplatirChangements([
    digest('## D\n\n' + item('Nouveau', 'décret, en vigueur le 2026-10-01.', '2026-11-09'), '2026-10'),
    digest('## D\n\n' + item('Ancien', 'décret, en vigueur le 2026-07-01.') + item('Nouveau', 'décret, en vigueur le 2026-01-01.'), '2026-09')
  ]);
  assert.deepStrictEqual(l.map((c) => c.titre), ['Nouveau', 'Ancien']);
  assert.strictEqual(l[0].date, '2026-10-01', 'le fichier le plus récent l\'emporte');
});

test('un changement « à vérifier » n\'est jamais dans la liste (décision du 15/10/2026)', () => {
  const l = M._comprendreLeCadreAplatirChangements([digest('## D\n\n' + item('Sûr', 'décret, en vigueur le 2026-10-01.') + item('Douteux', 'décret, en vigueur à vérifier.'))]);
  assert.deepStrictEqual(l.map((c) => c.titre), ['Sûr']);
});

test('« Récemment » : à venir d\'abord, puis les 60 derniers jours rangés par mois, et rien au-delà', () => {
  const l = M._comprendreLeCadreAplatirChangements([digest('## D\n\n' +
    item('Futur', 'annonce, en vigueur le 2026-12-01.') +
    item('Octobre', 'décret, en vigueur le 2026-10-08.') +
    item('Septembre', 'décret, en vigueur le 2026-09-15.') +
    item('Trop vieux', 'décret, en vigueur le 2026-09-01.'))]);
  const v = M._comprendreLeCadreVueRecente(l, '2026-11-09');
  assert.deepStrictEqual(v.avenir.map((c) => c.titre), ['Futur']);
  assert.deepStrictEqual(v.mois.map((m) => m.cle), ['2026-10', '2026-09']);
  assert.strictEqual(v.nb, 3);
  assert.strictEqual(v.depuis, '2026-09-10', 'la date de début se calcule, jamais écrite à la main');
  // le même contenu, six semaines plus tard : la liste récente se renouvelle toute seule (l'annonce du 1er décembre est passée, octobre est sorti)
  const v2 = M._comprendreLeCadreVueRecente(l, '2026-12-20');
  assert.deepStrictEqual(v2.avenir, []);
  assert.deepStrictEqual(v2.mois.map((m) => m.cle), ['2026-12']);
  assert.strictEqual(v2.nb, 1);
});

test('« Nouveau » : la même règle que la page Nouveautés, arrivé dans l’application depuis moins de 7 jours (consigne 741, 08/12/2026)', () => {
  const L = require('../modules/nouveautes/logique.js');
  const change = (type, verifie) => M._comprendreLeCadreAplatirChangements([digest('## D\n\n' + item('X', type, verifie))])[0];
  const nouveau = (type, verifie) => {
    const c = change(type, verifie);
    const dici = M._comprendreLeCadreEstNouveau(c, '2026-11-09');
    assert.strictEqual(L.nvEstRecent('regles', { type: 'changement', titre: c.titre, date: c.date, ref: c }, '2026-11-09'), dici, 'les deux écrans disent la même chose');
    return dici;
  };
  assert.strictEqual(nouveau('décret, en vigueur le 2026-10-01.', '2026-11-09'), true, 'ajouté ici aujourd’hui, même si la règle est ancienne');
  assert.strictEqual(nouveau('annonce, en vigueur le 2026-12-01.', '2026-11-03'), true, '6 jours : encore nouveau');
  assert.strictEqual(nouveau('annonce, en vigueur le 2026-12-01.', '2026-11-02'), false, '7 jours : la marque a disparu');
  assert.strictEqual(nouveau('décret, publié le 2026-11-08.', '2026-10-01'), false, 'sorti cette semaine mais ajouté ici il y a plus d’un mois : pas nouveau');
});

test('« Par trimestre » : la même liste rangée par trimestre, le trimestre en cours toujours présent, les plus récents d\'abord', () => {
  const l = M._comprendreLeCadreAplatirChangements([digest('## D\n\n' +
    item('T2', 'décret, en vigueur le 2026-06-15.') + item('T3', 'décret, en vigueur le 2026-09-01.') + item('T4', 'décret, en vigueur le 2026-10-08.'))]);
  const t = M._comprendreLeCadreTrimestres(l, '2026-11-09');
  assert.deepStrictEqual(t.map((x) => x.cle), ['2026T4', '2026T3', '2026T2']);
  assert.strictEqual(t[0].enCours, true);
  assert.strictEqual(t[1].enCours, false);
  const vide = M._comprendreLeCadreTrimestres(l, '2027-01-10');
  assert.strictEqual(vide[0].cle, '2027T1', 'le trimestre en cours existe même sans changement');
  assert.strictEqual(vide[0].items.length, 0);
  const avenir = M._comprendreLeCadreTrimestres(M._comprendreLeCadreAplatirChangements([digest('## D\n\n' + item('Janvier', 'annonce, en vigueur le 2027-01-05.'))]), '2026-11-09');
  assert.strictEqual(avenir[0].cle, '2027T1');
  assert.strictEqual(avenir[0].avenir, true);
});

test('les mois candidats du chargement sont tous les mois, du mois en cours en arrière (plus seulement les fins de trimestre)', () => {
  const m = M._comprendreLeCadreMoisRecents(4);
  assert.strictEqual(m.length, 4);
  m.forEach((x) => assert.match(x, /^\d{4}-\d{2}$/));
  const [a, b] = [m[0].split('-').map(Number), m[1].split('-').map(Number)];
  assert.strictEqual(a[0] * 12 + a[1] - 1, b[0] * 12 + b[1], 'un mois de moins à chaque pas');
});

test('les vrais fichiers de balayage : chaque changement affiché a une date lisible, et octobre comme novembre sont dans la liste', () => {
  const dossier = path.join(RACINE, 'modules/comprendre-le-cadre/contenu/balayage');
  const digests = fs.readdirSync(dossier).filter((f) => /^\d{4}-\d{2}\.md$/.test(f)).sort().reverse()
    .map((f) => M._comprendreLeCadreParserDigest(fs.readFileSync(path.join(dossier, f), 'utf8')));
  const l = M._comprendreLeCadreAplatirChangements(digests);
  assert.ok(l.length >= 10);
  l.forEach((c) => assert.match(c.date, /^\d{4}-\d{2}-\d{2}$/, c.titre + ' : date illisible'));
  assert.ok(l.some((c) => /Smic : 12,51 euros/.test(c.titre)), 'le fichier de novembre est lu');
  assert.ok(l.some((c) => /mandat électif/.test(c.titre)), 'le fichier d\'octobre est lu');
  assert.ok(M._comprendreLeCadreDerniereMiseAJour(l) >= '2026-11-09', 'la date de mise à jour vient du contenu');
});

test('le rendu : deux onglets, aucun titre « publié en… » figé, aucun tiret long', () => {
  const src = fs.readFileSync(path.join(RACINE, 'modules/comprendre-le-cadre/index.js'), 'utf8');
  assert.ok(/data-comprendre-le-cadre-digest-vue/.test(src) && /Par trimestre/.test(src) && !/> Nouveau cette semaine</.test(src));
  assert.ok(!/\(nouveau \? ' open'/.test(src), 'aucune carte ouverte d’office');
  assert.ok(!/Publié en/.test(src.slice(src.indexOf('function _comprendreLeCadreRenduVueRecente'), src.indexOf('function _comprendreLeCadreRenduDigest('))));
  const bloc = src.slice(src.indexOf('« Ce qui a changé récemment » : UNE SEULE LISTE'), src.indexOf('function _comprendreLeCadreRenduDigest('));
  assert.ok(bloc.length > 3000 && !/—|–/.test(bloc));
});

test('les dates écrites en toutes lettres sont lues (SMIC du 1er juin affiché au 1er septembre, corrigé le 10/12/2026)', () => {
  const d = {};
  M._comprendreLeCadreAplatirChangements([digest('## D\n\n' +
    item('Smic', 'mécanisme légal, publié le 18 mai 2026, en vigueur le 1er juin 2026.') +
    item('Contrat', 'décret du 28 mars 2026, applicable aux fins de contrat à compter du 1er avril 2026.') +
    item('Titres', 'article 128 de la loi n° 2026-103 de finances pour 2026, application au 1er mai 2026.') +
    item('Retraite', 'décret, publié le 7 mai 2026, pris en application de la loi (loi du 30 décembre 2025) ; applicable aux pensions à compter du 1er septembre 2026.'))]).forEach((c) => { d[c.titre] = c.date; });
  assert.deepStrictEqual(d, { Smic: '2026-06-01', Contrat: '2026-04-01', Titres: '2026-05-01', Retraite: '2026-09-01' });
});

test('contenu réel : un changement dont la ligne Type porte une date n’est jamais daté par le nom du fichier', () => {
  const dossier = path.join(RACINE, 'modules', 'comprendre-le-cadre', 'contenu', 'balayage');
  const digests = fs.readdirSync(dossier).filter((f) => /^20.*\.md$/.test(f)).map((f) => {
    const t = fs.readFileSync(path.join(dossier, f), 'utf8').replace(/\r/g, '');
    return digest(t.replace(/^---[\s\S]*?\n---\n/, ''), (t.match(/publie_le: (\d{4}-\d{2})/) || [])[1]);
  });
  const faux = M._comprendreLeCadreAplatirChangements(digests).filter((c) => {
    const type = M._comprendreLeCadreDatesEnChiffres(((c.blocs.find((b) => /^Type\s*:/.test(b.texte || '')) || {}).texte) || '');
    const dates = type.match(/\d{4}-\d{2}-\d{2}/g);
    return dates && dates.indexOf(c.date) === -1;
  });
  assert.deepStrictEqual(faux.map((c) => c.titre + ' => ' + c.date), []);
});

test('les dates affichées : en vigueur, texte publié ou présenté, jamais inventées, et rien de la ligne « Type » n’est perdu (10/12/2026)', () => {
  const d = (t) => M._comprendreLeCadreDatesDuType(t);
  assert.deepStrictEqual(d('décret, publié le 2026-06-12, en vigueur le 2026-09-01.'), { vigueur: '2026-09-01', publie: '2026-06-12', presente: '', nature: 'Décret' });
  assert.strictEqual(d('arrêtés du 2026-07-31, publiés au Journal officiel le 2026-09-02, en vigueur le 2026-06-01.').vigueur, '2026-06-01', 'règle rétroactive : la date d’application, pas la publication');
  const presente = d('nouvelle règle de la SNCF, présentée par Service-Public le 2026-10-28, en vigueur le 2026-12-13.');
  assert.deepStrictEqual([presente.publie, presente.presente], ['', '2026-10-28'], '« présenté » n’est pas « publié »');
  assert.strictEqual(d('arrêté du 2026-09-28, actualité Service-Public publiée le 11/09/2026, en vigueur le 2026-10-01.').publie, '', 'la date d’une actualité n’est pas celle du texte');
  const sans = d('information Cap Métiers du 2026-09-08 présentant un programme.');
  assert.deepStrictEqual([sans.vigueur, sans.publie, sans.presente], ['', '', '']);
  assert.ok(/pensions prenant effet/.test(d('décret, applicable aux pensions prenant effet à compter du 2026-09-01.').nature), 'une précision reste dans la nature du texte');
});

test('les cartes : une couleur par date, le bandeau garde les dates cliquables, la légende est repliée au départ', () => {
  const c = M._comprendreLeCadreAplatirChangements([digest('## D\n\n' + item('X', 'décret, publié le 2026-06-12, en vigueur le 2026-09-01.'))])[0];
  const h = M._comprendreLeCadreRenduCarteChangement(c, '2026-11-09');
  assert.ok(h.includes('pastille--vig cc-date-entete') && h.includes('En vigueur depuis le 1er sept. 2026'));
  assert.ok(h.includes('pastille--pub cc-date-entete') && h.includes('Texte publié le 12 juin 2026'));
  assert.ok(h.includes('Nature du texte :') && h.includes('Source :'));
  assert.ok(M._comprendreLeCadreRenduCarteChangement(c, '2026-08-01').includes('À partir du 1er sept. 2026'));
  const legende = M._comprendreLeCadreRenduLegende(true, true);
  assert.ok(legende.includes('Comprendre les cartes') && legende.includes('Le bord des cartes') && legende.includes('Le dessin du thème'));
  assert.ok(!M._comprendreLeCadreRenduLegende(true).includes('Le dessin du thème'), 'sans dessin sur les cartes, pas de ligne sur le dessin');
  assert.ok(/^<details class="cc-legende/.test(legende) && !/<details[^>]* open/.test(legende));
  const trimestre = M._comprendreLeCadreRenduLegende(false);
  assert.ok(!trimestre.includes('Nouvelle fiche') && !trimestre.includes('Le bord des cartes') && trimestre.includes('Moins de 7 jours.'));
});

test('une source sans titre dans la collecte montre le nom du site, jamais son nom de code (10/12/2026)', () => {
  const t = M._comprendreLeCadreTitreSource;
  assert.strictEqual(t('caf-prime-de-noel', 'La prime de Noël', 'https://www.caf.fr/x'), 'La prime de Noël');
  assert.strictEqual(t('caf-prime-de-noel', undefined, 'https://www.caf.fr/allocataires?x=1'), 'Page du site caf.fr');
  assert.strictEqual(t('caf-prime-de-noel', undefined, ''), 'Autre source');
});
