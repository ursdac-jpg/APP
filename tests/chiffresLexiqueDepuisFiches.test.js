// Consigne 682 (01/12/2026) : une seule source pour les chiffres d'un mot du Lexique qui vient d'une fiche du cadre.
// La fiche écrit le chiffre une fois (en-tête, clé « chiffres ») ; le bloc du mot (data/lexique.js) est recopié par scripts/genererChiffresLexique.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cf = require('../outils/veilleChiffresFiches.js');
const gen = require('../scripts/genererChiffresLexique.js');
const lex = require('../outils/veilleLexique.js');

const FICHE = [
  '---', 'id: ma-fiche', 'rayon: essai', 'titre: "Ma fiche"', 'verifie_le: 2026-11-27', 'chiffres:',
  '  - "Plafond du couple | 1 620,18 € brut par mois | montant"', '  - "Âge d\'ouverture | dès 65 ans | seuil"', 'revisions: []', '---', '',
  'Pour un couple, le total des revenus ne doit pas dépasser 1 620,18 euros par mois. L\'âge d\'ouverture est de 65 ans.', ''
].join('\n');

const MOT = [
  'var LEXIQUE_FICHES = [',
  '  {',
  '    id: \'mon-mot\',',
  '    titre: \'Mon mot\',',
  '    titreDeTri: \'mon mot\',',
  '    type: \'terme\',',
  '    univers: \'argent\',',
  '    registres: [],',
  '    variantesRecherche: [\'mon mot\'],',
  '    corps: \'Un mot pour l\\\'essai.\',',
  '    detailsAJour: {',
  '      verifieLe: \'2026-11-03\',',
  '      source: { nom: \'Service-public.gouv.fr\', url: \'https://www.service-public.gouv.fr/x\' },',
  '      lignes: [',
  '        { libelle: \'Ancien plafond\', valeur: \'1 500 €\', categorie: \'montant\', peutChanger: true }',
  '      ],',
  '      phraseGenerale: \'Une phrase sans aucun chiffre.\'',
  '    }',
  '  }',
  '];',
  ''
].join('\n');

function racineEssai(fiche, registre, mot) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'chiffres-lex-'));
  fs.mkdirSync(path.join(r, 'data')); fs.mkdirSync(path.join(r, 'outils')); fs.mkdirSync(path.join(r, 'modules', 'comprendre-le-cadre', 'contenu', 'essai'), { recursive: true });
  fs.writeFileSync(path.join(r, 'data', 'lexique.js'), mot === undefined ? MOT : mot);
  fs.writeFileSync(path.join(r, 'outils', 'lexique_chiffres_depuis_fiches.txt'), registre === undefined ? '# essai\nmon-mot | ma-fiche\n' : registre);
  fs.writeFileSync(path.join(r, 'modules', 'comprendre-le-cadre', 'contenu', 'essai', 'ma-fiche.md'), fiche === undefined ? FICHE : fiche);
  return r;
}

test('chiffres des fiches : lecture de la clé « chiffres » (guillemets, trois parties, date de la fiche)', () => {
  const f = cf.lireChiffresFiche(FICHE);
  assert.strictEqual(f.verifieLe, '2026-11-27');
  assert.deepStrictEqual(f.chiffres, [
    { libelle: 'Plafond du couple', valeur: '1 620,18 € brut par mois', categorie: 'montant', stable: false },
    { libelle: 'Âge d\'ouverture', valeur: 'dès 65 ans', categorie: 'seuil', stable: false }
  ]);
  assert.deepStrictEqual(f.mal, []);
  const mal = cf.lireChiffresFiche(FICHE.replace('Âge d\'ouverture | dès 65 ans | seuil', 'deux parties | seulement'));
  assert.strictEqual(mal.mal.length, 1);
  assert.strictEqual(cf.lireChiffresFiche('pas d\'en-tête'), null);
  assert.deepStrictEqual(cf.verifierChiffresFiche(FICHE.replace(/chiffres:\n(  - .*\n)+/, '')), [], 'une fiche sans clé « chiffres » n\'a rien à contrôler');
});

test('chiffres des fiches : garde-fou, chaque chiffre de l\'en-tête figure aussi dans le texte de la fiche', () => {
  assert.deepStrictEqual(cf.verifierChiffresFiche(FICHE), []);
  const casse = FICHE.replace('1 620,18 euros', '1 640,00 euros');
  const e = cf.verifierChiffresFiche(casse);
  assert.strictEqual(e.length, 1);
  assert.match(e[0], /1620,18/);
  assert.match(e[0], /ne figure pas dans son texte/);
  assert.ok(cf.verifierChiffresFiche(FICHE.replace('| montant"', '| inconnue"'))[0].match(/catégorie inconnue/));
  assert.ok(cf.verifierChiffresFiche(FICHE.replace('verifie_le: 2026-11-27\n', ''))[0].match(/date de vérification/));
  assert.ok(cf.verifierChiffresFiche(FICHE.replace('dès 65 ans', 'dès 65 ans — ou plus'))[0].match(/tiret/));
  // un petit nombre collé à son unité est contrôlé lui aussi (consigne 682, lot 5) : « 9 mois » dans l'en-tête, absent du texte
  const petit = cf.verifierChiffresFiche(FICHE.replace('dès 65 ans', 'plus de 9 mois'));
  assert.strictEqual(petit.length, 1);
  assert.match(petit[0], /9 mois/);
  assert.match(petit[0], /ne figure pas dans son texte/);
});

test('chiffres des fiches : les petites quantités (nombre d\'un chiffre et son unité) sont lues en chiffres comme en lettres', () => {
  assert.deepStrictEqual(cf.quantitesDe('Un délai de deux à trois semaines, 5 % ou une semaine, 1,5 an, 2 000 euros, dix-huit ans'), ['2|semaine', '3|semaine', '5|pourcent', '1|semaine']);
  assert.deepStrictEqual(cf.quantitesDe('de 3 à 6 mois, soit trois ans'), ['3|mois', '6|mois', '3|an']);
  assert.deepStrictEqual(cf.quantitesDe('quatre-vingts euros, trente-six mois'), [], 'les nombres composés ne sont pas des petits nombres');
  // dans une fiche : l'en-tête dit « 5 jours », le texte dit « cinq jours » : cohérent ; « six jours » : écart
  const f = FICHE.replace('dès 65 ans', 'sous 5 jours');
  assert.ok(cf.verifierChiffresFiche(f).some(function (x) { return /5 jours/.test(x); }), 'sous 5 jours : absent du texte');
  assert.deepStrictEqual(cf.verifierChiffresFiche(f + '\nLe délai est de cinq jours.\n').filter(function (x) { return /jour/.test(x); }), []);
  // un chiffre de l'en-tête écrit en lettres (« douze mois ») est contrôlé dans le texte
  const g = FICHE.replace('dès 65 ans', 'douze mois maximum');
  assert.ok(cf.verifierChiffresFiche(g).some(function (x) { return /12/.test(x); }));
});

test('chiffres des fiches : le bloc du mot vient de la fiche, la source officielle et la phrase générale restent celles du mot', () => {
  const f = cf.lireChiffresFiche(FICHE);
  const d = cf.detailsDepuisFiche(f, { verifieLe: '2026-11-03', source: { nom: 'S', url: 'https://x.fr' }, lignes: [], phraseGenerale: 'Sans chiffre.' });
  assert.strictEqual(d.verifieLe, '2026-11-27');
  assert.deepStrictEqual(d.source, { nom: 'S', url: 'https://x.fr' });
  assert.strictEqual(d.lignes.length, 2);
  assert.strictEqual(d.lignes[0].peutChanger, true);
  assert.strictEqual(d.phraseGenerale, 'Sans chiffre.');
  assert.strictEqual(cf.detailsDepuisFiche({ chiffres: [], verifieLe: '2026-11-27' }, { source: {} }), null);
  assert.strictEqual(cf.detailsDepuisFiche(f, { lignes: [] }), null, 'un mot sans source officielle ne peut pas recevoir de bloc');
});

test('chiffres des fiches : le registre se lit (commentaires, lignes vides)', () => {
  assert.deepStrictEqual(cf.lireLiens('# titre\n\naspa | seniors-aspa # fin\nmva|handicap-mva\n'), [{ mot: 'aspa', fiche: 'seniors-aspa' }, { mot: 'mva', fiche: 'handicap-mva' }]);
});

test('générateur : le mot est recopié depuis la fiche, une seconde passe ne change plus rien, le reste du fichier est intact', () => {
  const r = racineEssai();
  const a = gen.calculer(r);
  assert.deepStrictEqual(a.erreurs, []);
  assert.deepStrictEqual(a.modifies, ['mon-mot']);
  assert.strictEqual(fs.readFileSync(path.join(r, 'data', 'lexique.js'), 'utf8'), MOT, 'calculer n\'écrit rien');
  const g = gen.generer(r);
  assert.ok(g.ok);
  const apres = fs.readFileSync(path.join(r, 'data', 'lexique.js'), 'utf8');
  const m = lex.lireMots(apres)[0];
  assert.strictEqual(m.details.verifieLe, '2026-11-27');
  assert.deepStrictEqual(m.details.lignes.map((l) => l.valeur), ['1 620,18 € brut par mois', 'dès 65 ans']);
  assert.strictEqual(m.details.source.nom, 'Service-public.gouv.fr');
  assert.strictEqual(m.details.phraseGenerale, 'Une phrase sans aucun chiffre.');
  assert.strictEqual(m.corps, 'Un mot pour l\'essai.');
  assert.deepStrictEqual(gen.calculer(r).modifies, [], 'deuxième passe : plus rien à changer');
  assert.deepStrictEqual(gen.generer(r, { verifierSeulement: true }).modifies, []);
});

test('générateur : la fiche change, le mot suit (c\'est le but : une seule saisie)', () => {
  const r = racineEssai();
  gen.generer(r);
  const nouvelle = FICHE.replace('1 620,18 € brut par mois', '1 650,00 € brut par mois').replace('1 620,18 euros', '1 650,00 euros').replace('2026-11-27', '2027-01-04');
  fs.writeFileSync(path.join(r, 'modules', 'comprendre-le-cadre', 'contenu', 'essai', 'ma-fiche.md'), nouvelle);
  const c = gen.calculer(r);
  assert.deepStrictEqual(c.modifies, ['mon-mot'], 'le mot est vu comme périmé tant qu\'on ne régénère pas');
  gen.generer(r);
  const m = lex.lireMots(fs.readFileSync(path.join(r, 'data', 'lexique.js'), 'utf8'))[0];
  assert.strictEqual(m.details.lignes[0].valeur, '1 650,00 € brut par mois');
  assert.strictEqual(m.details.verifieLe, '2027-01-04');
});

test('générateur : une fiche qui se contredit, une fiche absente, un mot absent ou un doublon sont refusés sans rien écrire', () => {
  const casse = racineEssai(FICHE.replace('1 620,18 euros', '1 640,00 euros'));
  const a = gen.generer(casse);
  assert.ok(!a.ok);
  assert.match(a.erreurs.join(' '), /ne figure pas dans son texte/);
  assert.strictEqual(fs.readFileSync(path.join(casse, 'data', 'lexique.js'), 'utf8'), MOT, 'rien n\'est écrit en cas d\'erreur');
  assert.match(gen.calculer(racineEssai(undefined, 'mon-mot | inexistante\n')).erreurs.join(' '), /Fiche introuvable/);
  assert.match(gen.calculer(racineEssai(undefined, 'autre-mot | ma-fiche\n')).erreurs.join(' '), /Mot introuvable/);
  assert.match(gen.calculer(racineEssai(undefined, 'mon-mot | ma-fiche\nmon-mot | ma-fiche\n')).erreurs.join(' '), /deux fois/);
  assert.match(gen.calculer(racineEssai(FICHE.replace(/chiffres:\n(  - .*\n)+/, ''))).erreurs.join(' '), /aucun chiffre/);
  const sansSource = MOT.replace(/      source: \{[^\n]*\n/, '');
  assert.match(gen.calculer(racineEssai(undefined, undefined, sansSource)).erreurs.join(' '), /sa source officielle/);
});

test('données réelles : tous les mots liés à une fiche sont à jour, avec leur fiche, et le registre est cohérent', () => {
  const racine = path.join(__dirname, '..');
  const r = gen.calculer(racine);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.modifies, [], 'lancer « node scripts/genererChiffresLexique.js » si ce test échoue');
  assert.ok(r.liens.length >= 4, 'le pilote compte au moins quatre mots');
  // un mot lié ne garde aucune ligne que sa fiche ne porte pas
  const mots = lex.lireMots(fs.readFileSync(path.join(racine, 'data', 'lexique.js'), 'utf8'));
  r.liens.forEach((l) => {
    const f = cf.lireChiffresFiche(fs.readFileSync(gen.trouverFiche(racine, l.fiche), 'utf8'));
    const m = mots.find((x) => x.id === l.mot);
    assert.deepStrictEqual(m.details.lignes.map((x) => x.libelle + '|' + x.valeur), f.chiffres.map((x) => x.libelle + '|' + x.valeur), l.mot);
    assert.strictEqual(m.details.verifieLe, f.verifieLe, l.mot);
  });
});

test('données réelles : toute fiche qui écrit des chiffres dans son en-tête les retrouve dans son texte', () => {
  const base = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu');
  let avec = 0;
  fs.readdirSync(base).filter((d) => fs.statSync(path.join(base, d)).isDirectory()).forEach((rayon) => {
    fs.readdirSync(path.join(base, rayon)).filter((n) => n.endsWith('.md') && !n.endsWith('.collecte.md') && n !== 'README.md').forEach((n) => {
      const t = fs.readFileSync(path.join(base, rayon, n), 'utf8');
      if (!/^chiffres:/m.test(t)) { return; }
      avec++;
      assert.deepStrictEqual(cf.verifierChiffresFiche(t), [], rayon + '/' + n);
    });
  });
  assert.ok(avec >= 4);
});

test('chiffres des fiches : les nombres de dix et plus écrits en lettres comptent pour le garde-fou', () => {
  const lettres = (t) => cf.nombresEnLettres(t);
  assert.deepStrictEqual(lettres('quinze jours ouvrables, vingt-cinq ans, trente-six mois, dix pour cent'), ['15', '25', '36', '10']);
  assert.deepStrictEqual(lettres('soixante et onze, soixante-quinze, quatre-vingts, quatre-vingt-dix, vingt et un, dix-sept'), ['71', '75', '80', '90', '21', '17']);
  assert.deepStrictEqual(lettres('trois ans, un an, six mois'), [], 'un seul chiffre : ignoré');
  assert.deepStrictEqual(lettres('trente. Six mois'), ['30'], 'la ponctuation coupe : pas de trente-six');
  const fiche = '---\nverifie_le: 2026-11-27\nchiffres:\n  - "Délai | 15 jours ouvrables | duree"\n---\nL\'administration a quinze jours ouvrables pour répondre.\n';
  assert.deepStrictEqual(cf.verifierChiffresFiche(fiche), []);
  assert.ok(cf.verifierChiffresFiche(fiche.replace('quinze', 'vingt')).some((e) => /ne figure pas dans son texte/.test(e)));
});
