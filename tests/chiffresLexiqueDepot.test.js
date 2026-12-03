// Consigne 682 : dans l'outil de veille, un mot dont les chiffres sont lus dans une fiche est montré avec sa fiche, et ses chiffres ne se modifient pas à la main.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { creerDepot } = require('../outils/veilleDepot.js');
const cf = require('../outils/veilleChiffresFiches.js');

function git(dossier, ...args) { const r = spawnSync('git', args, { cwd: dossier, encoding: 'utf8' }); return { code: r.status, sortie: String(r.stdout || '') + String(r.stderr || '') }; }
function ecrire(dossier, chemin, texte) { const p = path.join(dossier, chemin); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, texte, 'utf8'); }

const FICHE = ['---', 'id: emploi-cdi', 'rayon: emploi', 'titre: "Le CDI"', 'verifie_le: 2026-11-27', 'chiffres:', '  - "Période d\'essai | 2 mois, renouvelable une fois | duree"', '  - "Plafond | 1 620,18 € brut | montant"', 'revisions: []', '---', '', 'La période d\'essai est de 2 mois, renouvelable une fois. Le plafond est de 1 620,18 euros brut.', ''].join('\n');
const LEXIQUE = [
  '/* en-tete */', '', 'var LEXIQUE_FICHES = [',
  '  {', "    id: 'cdi', titre: 'CDI', titreDeTri: 'CDI', type: 'terme',", "    univers: 'contrats-statuts-emploi', registres: ['langage-rh'],",
  "    variantesRecherche: ['contrat fixe'],", '    corps: "Un CDI est un contrat sans date de fin prevue. Le plafond est de 1 500 euros brut.",', '    relations: [],',
  '    detailsAJour: {', "      verifieLe: '2026-11-03',", "      source: { nom: 'Service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/x' },",
  '      lignes: [', "        { libelle: 'Ancien', valeur: '1 500 €', categorie: 'montant', peutChanger: true }", '      ]', '    }', '  }', '];', '', 'var LEXIQUE_COLLECTIONS = [];', ''
].join('\n');
// Le même mot après recopie depuis la fiche : le bloc porte les chiffres de la fiche, mais la phrase du mot cite encore 1 500.
const LEXIQUE_RECOPIE = LEXIQUE.replace("verifieLe: '2026-11-03'", "verifieLe: '2026-11-27'").replace("{ libelle: 'Ancien', valeur: '1 500 €', categorie: 'montant', peutChanger: true }",
  "{ libelle: 'Période d\\'essai', valeur: '2 mois, renouvelable une fois', categorie: 'duree', peutChanger: true },\n        { libelle: 'Plafond', valeur: '1 620,18 € brut', categorie: 'montant', peutChanger: true }");

function depotDeTest(lexique) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'veille-chiffres-'));
  git(d, 'init', '-q', '-b', 'master'); git(d, 'config', 'user.email', 'essai@example.org'); git(d, 'config', 'user.name', 'Essai'); git(d, 'config', 'commit.gpgsign', 'false'); git(d, 'config', 'core.autocrlf', 'false');
  ecrire(d, 'modules/comprendre-le-cadre/contenu/emploi/README.md', '# Rayon\n');
  ecrire(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md', FICHE);
  ecrire(d, 'data/lexique.js', lexique || LEXIQUE);
  ecrire(d, 'data/lexique-renvois-cadre.js', 'var LEXIQUE_RENVOIS_CADRE = {"cdi":[{"ficheId":"emploi-cdi","rayon":"emploi","titre":"Le CDI"}]};\n');
  ecrire(d, 'outils/lexique_chiffres_depuis_fiches.txt', '# essai\ncdi | emploi-cdi\n');
  ecrire(d, 'scripts/checkLexique.js', "console.log('Aucune erreur.');\n");
  ecrire(d, 'tests/ok.test.js', "require('node:test')('essai',()=>{});\n");
  ecrire(d, 'package.json', '{"name":"essai","private":true}\n');
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'depart');
  return d;
}
const nettoyer = (d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* tant pis */ } };

test('outil de veille : un mot lié à une fiche est montré avec sa fiche, sa date, et les nombres que sa phrase cite encore à tort', () => {
  const d = depotDeTest(LEXIQUE_RECOPIE);
  try {
    const r = creerDepot(d).listerMots();
    assert.ok(r.ok, JSON.stringify(r));
    const m = r.mots.find((x) => x.id === 'cdi');
    assert.deepStrictEqual({ fiche: m.chiffresDepuisFiche.fiche, rayon: m.chiffresDepuisFiche.rayon, titre: m.chiffresDepuisFiche.titre, verifieLe: m.chiffresDepuisFiche.verifieLe },
      { fiche: 'emploi-cdi', rayon: 'emploi', titre: 'Le CDI', verifieLe: '2026-11-27' });
    // la phrase du mot cite 1 500, que ni le bloc ni la fiche ne portent plus : signalé à l'écran
    assert.deepStrictEqual(m.chiffresDepuisFiche.corpsEnRetard, ['1500']);
  } finally { nettoyer(d); }
});

test('outil de veille : les chiffres d\'un mot lié ne se modifient pas à la main, le message dit où les changer', () => {
  const d = depotDeTest();
  try {
    const depot = creerDepot(d, { maintenant: () => '2026-12-01 10:00' });
    const avant = fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8');
    const details = { verifieLe: '2026-12-01', source: { nom: 'Service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/x' }, lignes: [{ libelle: 'Ancien', valeur: '1 700 €', categorie: 'montant', peutChanger: true }] };
    const r = depot.publier([{ type: 'lexique-champs', id: 'cdi', champs: { details: details }, phrase: 'Chiffres vérifiés' }]);
    assert.ok(!r.ok);
    assert.strictEqual(r.code, 'chiffres-de-la-fiche');
    assert.match(r.erreur, /lus dans la fiche « Le CDI »/);
    assert.strictEqual(fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8'), avant, 'rien n\'est écrit');
  } finally { nettoyer(d); }
});

test('publication : la fiche change, le mot est recopié dans le même enregistrement (étape de génération)', () => {
  const d = depotDeTest();
  try {
    // le dépôt d'essai n'a pas le générateur : on le lui donne, comme le vrai dépôt
    ecrire(d, 'scripts/genererChiffresLexique.js', fs.readFileSync(path.join(__dirname, '..', 'scripts', 'genererChiffresLexique.js'), 'utf8'));
    ecrire(d, 'outils/veilleChiffresFiches.js', fs.readFileSync(path.join(__dirname, '..', 'outils', 'veilleChiffresFiches.js'), 'utf8'));
    ecrire(d, 'outils/veilleMotsFiches.js', fs.readFileSync(path.join(__dirname, '..', 'outils', 'veilleMotsFiches.js'), 'utf8'));
    ecrire(d, 'outils/veilleLexique.js', fs.readFileSync(path.join(__dirname, '..', 'outils', 'veilleLexique.js'), 'utf8'));
    ecrire(d, 'scripts/reperesChiffres.js', fs.readFileSync(path.join(__dirname, '..', 'scripts', 'reperesChiffres.js'), 'utf8'));
    git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'outils');
    const sorti = spawnSync(process.execPath, ['scripts/genererChiffresLexique.js'], { cwd: d, encoding: 'utf8' });
    assert.strictEqual(sorti.status, 0, sorti.stdout + sorti.stderr);
    assert.match(fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8'), /2 mois, renouvelable une fois/);
    const lue = cf.lireChiffresFiche(FICHE);
    assert.strictEqual(lue.chiffres.length, 2);
  } finally { nettoyer(d); }
});
