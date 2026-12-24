const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const m = require('../modules/cv-pdf-html/cvPdfCompletModeles.js');

const briques = (plus) => Object.assign({
  classes: ['page-a4', 'cv'], corps: '<div class="corps" style="padding:0 10mm"><div class="rub-exp">parcours</div></div>', photo: '', nomComplet: 'Camille MARTIN', metier: 'Agent', accroche: 'Sérieuse.',
  coordHtml: '<div>06</div>', ed: (id, t, f) => (f ? f(t) : t), echapper: (x) => x, titreH2: (t) => '<h2><span>' + t + '</span></h2>', compHaut: true, formAvant: false, texteSurCouleur: '#ffffff',
  blocs: ['pro', 'comp', 'exp', 'form', 'certifs', 'engagements', 'logi', 'langues', 'centres', 'infos'].reduce((o, k) => { o[k] = () => '[' + k + ']'; return o; }, {})
}, plus || {});

test('les réglages de disposition du CV d\'une page sont neutralisés sans être effacés', () => {
  const choisis = { colonnes: 2, bandeauEnTete: true, fondColonnes: 'gauche', couleurDebut: '#112233', texteFondColonnes: 'noir', texteBandeau: 'blanc', couleurColonne: '#eeeeee' };
  const o = m._pdfCompletModeleOptions(choisis);
  assert.strictEqual(o.colonnes, 1);
  assert.ok(!('bandeauEnTete' in o));
  assert.strictEqual(o.fondColonnes, 'aucun');
  ['texteFondColonnes', 'texteBandeau', 'couleurColonne'].forEach((cle) => assert.ok(!(cle in o), cle));
  assert.strictEqual(o.couleurDebut, '#112233');
  assert.strictEqual(o.proCompDispo, 'sous');
  assert.strictEqual(o.styleProfessionnel, 'epure');
  assert.strictEqual(o.formatExperiences, 'ameliore');
  assert.strictEqual(choisis.colonnes, 2);
});

test('Bandeau : en-tête puis « Profil » avant le reste du corps', () => {
  const r = m._pdfCompletModeleAssembler('bandeau', briques());
  assert.match(r.pageHtml, /class="page-a4 cv cpm cpm-bandeau"/);
  assert.ok(r.pageHtml.indexOf('cpm-tete') < r.pageHtml.indexOf('<span>Profil</span>'));
  assert.ok(r.pageHtml.indexOf('<span>Profil</span>') < r.pageHtml.indexOf('parcours'));
  assert.ok(!/<div class="corps" style=/.test(r.pageHtml));
});

test('Colonne : contact et qualités à côté, compétences avant le parcours, rien n\'est oublié', () => {
  const r = m._pdfCompletModeleAssembler('colonne', briques());
  const coupe = r.pageHtml.indexOf('cpm-principal');
  const colonne = r.pageHtml.slice(0, coupe), principal = r.pageHtml.slice(coupe);
  ['[comp]', '[langues]', '[logi]', '[centres]', '[infos]'].forEach((k) => assert.ok(colonne.includes(k), k));
  ['[pro]', '[exp]', '[form]', '[certifs]', '[engagements]'].forEach((k) => assert.ok(principal.includes(k), k));
  assert.ok(principal.indexOf('[pro]') < principal.indexOf('[exp]'));
});

test('la liste des modèles proposés est celle que le rendu connaît', () => {
  assert.deepStrictEqual(m._PDF_MODELES_COMPLET.map((x) => x.id), ['bandeau', 'colonne', 'filet', 'frise', 'marge', 'cartes', 'debout', 'numeros', 'tableau', 'oblique', 'journal', 'bento', 'affiche', 'riviere', 'metro', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'ticket', 'menu', 'embarquement', 'plan', 'classeur', 'planning', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro']);
  // Les derniers sont « PDF seulement » : jamais proposés en Word (consigne 1030).
  assert.deepStrictEqual(m._PDF_MODELES_COMPLET.filter((x) => x.pdfSeulement).map((x) => x.id), ['journal', 'bento', 'affiche', 'riviere', 'metro', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'ticket', 'menu', 'embarquement', 'plan', 'classeur', 'planning', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro']);
  assert.ok(m._pdfModeleSeulementPdf('bento') && !m._pdfModeleSeulementPdf('oblique') && !m._pdfModeleSeulementPdf('inconnu'));
  assert.ok(m._pdfModeleCompletConnu('colonne'));
  assert.ok(!m._pdfModeleCompletConnu('inconnu'));
  const index = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(index, /cvPdfCompletModeles\.js/); assert.match(index, /cvPdfCompletModelesIllustres\.js/);
});

test('aucun nom n\'est déclaré à la fois par les modèles et par le découpage en pages (le second écraserait le premier)', () => {
  const noms = (f) => (fs.readFileSync(path.join(__dirname, '../modules/cv-pdf-html/' + f), 'utf8').match(/^(?:var|function|let|const) +[A-Za-z_$][\w$]*/gm) || []).map((l) => l.split(/ +/)[1]);
  const pages = new Set(noms('cvPdfCompletPages.js'));
  assert.deepStrictEqual(noms('cvPdfCompletModeles.js').filter((n) => pages.has(n)), []);
});

test('chaque modèle garde le nom, le métier, les coordonnées, le profil et tout le parcours', () => {
  m._PDF_MODELES_COMPLET.forEach(({ id }) => {
    const r = m._pdfCompletModeleAssembler(id, briques());
    const page = r.pageHtml.replace(/<\/?b>/g, '').replace(/<br> /g, ' ').replace(/<span class="cpm-(?:prenom|famille)">|<\/span>/g, '');   // « Affiche », « Magazine » et « Ticket » écrivent le nom sur deux lignes : le texte reste « Camille MARTIN »
    ['Camille MARTIN', 'Agent', '<div>06</div>', 'Sérieuse.'].forEach((x) => assert.ok(page.includes(x), id + ' : ' + x));
    if (['colonne', 'numeros', 'affiche', 'journal', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'ticket', 'menu', 'embarquement', 'plan', 'classeur', 'planning', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro'].indexOf(id) !== -1) {
      ['[pro]', '[comp]', '[exp]', '[form]', '[certifs]', '[engagements]', '[logi]', '[langues]', '[centres]', '[infos]'].forEach((x) => assert.ok(page.includes(x), id + ' : ' + x));
    } else { assert.ok(page.includes('parcours'), id); }
    assert.ok(r.css.includes('.cv.cpm-' + id + ' '), id);
    assert.ok(!r.css.includes('undefined'), id);
  });
});

test('les modèles qui ont leur propre haut de page le portent avec le nom à poser par le découpage', () => {
  m._PDF_MODELES_COMPLET.forEach(({ id }) => {
    const page = m._pdfCompletModeleAssembler(id, briques()).pageHtml;
    const propre = id !== 'bandeau' && id !== 'colonne';
    assert.strictEqual(page.includes('<template class="cpm-suite">'), propre, id);
    if (propre) { assert.match(page.split('<template')[1], /data-cpm="(nom|ini|metier)"/, id); }
  });
});

test('une photo choisie reste affichée sur tous les modèles', () => {
  m._PDF_MODELES_COMPLET.forEach(({ id }) => {
    const page = m._pdfCompletModeleAssembler(id, briques({ photo: '<img class="photo-mq">' })).pageHtml;
    assert.ok(page.includes('photo-mq'), id);
  });
});

test('« Numéros » numérote les rubriques à la suite', () => {
  const r = m._pdfCompletModeleAssembler('numeros', briques());
  assert.match(r.pageHtml, /<h2><i class="cpm-num">1<\/i><span>Profil<\/span><\/h2>/);
});

test('« Affiche » et « Une de journal » adaptent la taille du nom à sa longueur, sans jamais le réduire à rien', () => {
  assert.strictEqual(m._pdfCompletTailleNom('Camille MARTIN', 690, 0.68, 44, 112), 112);
  const long = m._pdfCompletTailleNom('Jean-Christophe DELACROIX-BOISSEAU', 690, 0.68, 44, 112);
  assert.ok(long < 112 && long >= 44, 'taille ' + long);
  assert.strictEqual(m._pdfCompletTailleNom('Maximilien-Alexandre-Constantin Montmorency-Bourbon-Lorraine', 690, 0.68, 44, 112), 44);
  assert.strictEqual(m._pdfCompletTailleNom('', 690, 0.68, 44, 112), 112);
});

test('CV complet : la mention « courriel ou main propre » vise les modèles lus de travers, tous « PDF seulement »', () => {
  ['journal', 'bento', 'affiche', 'riviere', 'durees', 'dictionnaire', 'elements', 'faces', 'galerie', 'magazine', 'strates', 'cadran', 'embarquement', 'arbre', 'sentier', 'etoiles', 'carnet', 'retro'].forEach((id) => {
    assert.strictEqual(m._pdfModeleLectureFragile(id), true, id);
    assert.strictEqual(m._pdfModeleSeulementPdf(id), true, id);
  });
  ['metro', 'bandeau', 'inconnu', ''].forEach((id) => assert.strictEqual(m._pdfModeleLectureFragile(id), false, id));
  ['ticket', 'menu', 'plan', 'classeur', 'planning'].forEach((id) => assert.strictEqual(m._pdfModeleSeulementPdf(id), true, id));   // bien lus par les logiciels de tri, mais pas de version Word
});

const idees = require('../modules/cv-pdf-html/cvPdfCompletModelesIdees.js');

test('durées : écrites seulement avec deux dates au mois près, et rien si les dates sont masquées', () => {
  const liste = [{ dateDebut: '2022-01', dateFin: '2024-06' }, { dateDebut: '2019', dateFin: '2021' }, { dateDebut: '2017-01', dateFin: '' }];
  const p = idees._pdfCompletPeriodes(liste, liste, () => 'période', true);
  assert.strictEqual(p[0].duree, '2 ans et 6 mois');
  assert.deepStrictEqual([p[1].duree, p[1].annee, p[2].duree, p[2].annee], ['', '2019', '', '2017']);
  assert.deepStrictEqual(idees._pdfCompletPeriodes(liste, liste, () => '', true)[0], { duree: '', annee: '', fin: '', mois: 0, debut: 0 });
  assert.strictEqual(idees._pdfCompletPeriodes(liste, liste, () => 'période', false)[0].duree, '');
});

test('temps total : additionné seulement si toutes les durées sont connues et sans chevauchement', () => {
  const total = (liste) => idees._pdfCompletDureeTotale(idees._pdfCompletPeriodes(liste, liste, () => 'p', true));
  assert.strictEqual(total([{ dateDebut: '2022-01', dateFin: '2024-06' }, { dateDebut: '2019-01', dateFin: '2021-12' }, { dateDebut: '2017-01', dateFin: '2018-08' }]), '7 ans et 2 mois');
  assert.strictEqual(total([{ dateDebut: '2022-01', dateFin: '2022-12' }]), '1 an');
  assert.strictEqual(total([{ dateDebut: '2022-01', dateFin: '2024-06' }, { dateDebut: '2024-06', dateFin: '2024-12' }]), '');
  assert.strictEqual(total([{ dateDebut: '2022-01', dateFin: '2024-06' }, { dateDebut: '2019', dateFin: '2021' }]), '');
  assert.strictEqual(total([]), '');
});

test('chaque expérience reçoit son repère, numéroté dans l\'ordre de la page', () => {
  const html = '<div class="item" data-exp="2">a</div><div class="item" data-exp="0" style="x">b</div>';
  assert.strictEqual(idees._pdfIdeeExperiences(html, { 0: { annee: '2019' } }, (n, p) => '[' + n + (p.annee || '') + ']'),
    '<div class="item" data-exp="2">[1]a</div><div class="item" data-exp="0" style="x">[22019]b</div>');
});

test('le dé garde la même part de modèles sans Word, quel que soit leur nombre', () => {
  const pdf = (id) => m._pdfModeleSeulementPdf(id);
  assert.ok(pdf(m._pdfTirerModeleComplet('', () => 0.1)));
  assert.ok(!pdf(m._pdfTirerModeleComplet('', () => 0.9)));
  assert.ok(pdf(m._pdfTirerModeleComplet('', () => 0.9, true)));
  assert.notStrictEqual(m._pdfTirerModeleComplet('journal', () => 0, true), 'journal');
});

test('le fichier des idées de mise en page est chargé par la page, et chacun de ses modèles est proposé', () => {
  assert.match(fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), /cvPdfCompletModelesIdees\.js/);
  Object.keys(idees._PDF_COMPLET_IDEES).forEach((id) => assert.ok(m._pdfModeleSeulementPdf(id), id));
});

test('cadran : les arcs sont bout à bout, proportionnels aux durées, égaux dès qu\'une durée manque', () => {
  const large = (arcs) => arcs.map((a) => Math.round(a[1] - a[0]));
  const arcs = idees._pdfCompletArcs([30, 36, 20]);
  assert.strictEqual(large(arcs).reduce((s, x) => s + x, 0), 342);
  assert.ok(large(arcs)[1] > large(arcs)[0] && large(arcs)[0] > large(arcs)[2]);
  assert.ok(arcs[2][0] < arcs[1][0] && arcs[1][0] < arcs[0][0], 'la plus ancienne commence en haut');
  assert.deepStrictEqual(large(idees._pdfCompletArcs([30, 0, 20])), [114, 114, 114]);
  assert.deepStrictEqual(idees._pdfCompletArcs([]), []);
});

test('cadran : le parcours se découpe expérience par expérience sans rien perdre', () => {
  const html = '<div class="rub-sec"><h2>P</h2><div class="item" data-exp="0">a<div>x</div></div><div class="item cpm-arc2" data-exp="1">b</div></div>';
  const d = idees._pdfIdeeDecouperParcours(html);
  assert.strictEqual(d.tete, '<div class="rub-sec"><h2>P</h2>');
  assert.strictEqual(d.tete + d.items.join('') + '</div>', html);
  assert.strictEqual(d.items.length, 2);
});

test('planning et plan : la place sur les années suit les dates, et une expérience sans fin est en cours', () => {
  const liste = [{ dateDebut: '2022-07', dateFin: '' }, { dateDebut: '2019', dateFin: '2020' }, { dateDebut: '', dateFin: '' }];
  const p = idees._pdfCompletPeriodes(liste, liste, (e) => (e.dateDebut ? 'p' : ''), true, new Date(2026, 11, 23));
  assert.deepStrictEqual([p[0].de, p[0].a, p[0].enCours], [2022.5, 2027, true]);
  assert.deepStrictEqual([p[1].de, p[1].a, p[1].enCours], [2019, 2021, false]);
  assert.strictEqual(p[2].de, undefined);
  assert.deepStrictEqual(idees._pdfIdeeAnnees(p), { de: 2019, a: 2027, finEcrite: 2022, enCours: true });
  assert.strictEqual(idees._pdfIdeeAnnees({ 0: p[2] }), null);
});
