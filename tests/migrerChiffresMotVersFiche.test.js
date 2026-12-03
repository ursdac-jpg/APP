// Consigne 682 : migration d'un mot du Lexique vers « chiffres lus dans la fiche » (scripts/migrerChiffresMotVersFiche.js), et chiffre « stable ».
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const mig = require('../scripts/migrerChiffresMotVersFiche.js');
const gen = require('../scripts/genererChiffresLexique.js');
const cf = require('../outils/veilleChiffresFiches.js');

const FICHE = ['---', 'id: emploi-cdi', 'rayon: emploi', 'titre: "Le CDI"', 'verifie_le: 2026-11-27', 'ce_qui_change_souvent:', 'revisions:', '  - "2026-11 : essai"', '---', '',
  'Le plafond est de 1 620,18 euros brut. Les travaux ne sont plus financés depuis le 15 février 2025.', ''].join('\n');
const lexique = (lignes) => ['/* en-tete */', '', 'var LEXIQUE_FICHES = [', '  {', "    id: 'cdi', titre: 'CDI', titreDeTri: 'CDI', type: 'terme',", "    univers: 'contrats-statuts-emploi', registres: ['langage-rh'],",
  "    variantesRecherche: ['contrat fixe'],", '    corps: "Un CDI est un contrat sans date de fin prevue.",', '    relations: [],', '    detailsAJour: {', "      verifieLe: '2026-11-03',",
  "      source: { nom: 'Service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/x' },", '      lignes: [', lignes, '      ]', '    }', '  }', '];', '', 'var LEXIQUE_COLLECTIONS = [];', ''].join('\n');
const LIGNES = ["        { libelle: 'Plafond', valeur: '1 620,18 € brut', categorie: 'montant', peutChanger: true },",
  "        { libelle: 'Travaux', valeur: 'plus financés depuis le 15 février 2025', categorie: 'date', peutChanger: false }"].join('\n');

function racine(lignes, fiche) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'migrer-'));
  const ecrire = (c, t) => { const p = path.join(d, c); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t, 'utf8'); };
  ecrire('modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md', fiche || FICHE);
  ecrire('data/lexique.js', lexique(lignes || LIGNES));
  ecrire('outils/lexique_chiffres_depuis_fiches.txt', '# essai\n');
  return d;
}
const nettoyer = (d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* tant pis */ } };

test('chiffres de fiche : un quatrième élément « stable » est accepté, tout autre est refusé', () => {
  const f = cf.lireChiffresFiche('---\nverifie_le: 2026-11-27\nchiffres:\n  - "A | 15 février 2025 | date | stable"\n  - "B | 1 700 € | montant"\n  - "C | 12 | seuil | autre"\n---\ntexte\n');
  assert.deepStrictEqual(f.chiffres.map((c) => c.stable), [true, false]);
  assert.strictEqual(f.mal.length, 1);
  const d = cf.detailsDepuisFiche(f, { source: { nom: 'x', url: 'https://x.fr' } });
  assert.deepStrictEqual(d.lignes.map((l) => l.peutChanger), [false, true]);
  assert.strictEqual(cf.ligneEntete({ libelle: 'A', valeur: 'v', categorie: 'date', stable: true }), '  - "A | v | date | stable"');
});

test('migration : les lignes du mot passent dans la fiche, le mot est enregistré, le bloc recopié est identique (stable conservé)', () => {
  const d = racine();
  try {
    const r = mig.migrer(d, [{ mot: 'cdi', fiche: 'emploi-cdi' }]);
    assert.ok(r.ok, JSON.stringify(r));
    const fiche = fs.readFileSync(path.join(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md'), 'utf8');
    assert.match(fiche, /chiffres:\n {2}- "Plafond \| 1 620,18 € brut \| montant"\n {2}- "Travaux \| plus financés depuis le 15 février 2025 \| date \| stable"\nrevisions:/);
    assert.match(fs.readFileSync(path.join(d, 'outils/lexique_chiffres_depuis_fiches.txt'), 'utf8'), /^cdi \| emploi-cdi$/m);
    const g = gen.generer(d);
    assert.ok(g.ok, JSON.stringify(g));
    const apres = fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8');
    assert.match(apres, /verifieLe: '2026-11-27'/);
    assert.match(apres, /Travaux[^}]*peutChanger: false/);
    assert.deepStrictEqual(gen.calculer(d).modifies, [], 'deuxième passe : plus rien à recopier');
  } finally { nettoyer(d); }
});

test('migration : refus, et rien d\'écrit, si un nombre du mot ne figure pas dans la fiche ou si la fiche a déjà des chiffres', () => {
  const d = racine("        { libelle: 'Plafond', valeur: '1 700 € brut', categorie: 'montant', peutChanger: true }");
  try {
    const avant = fs.readFileSync(path.join(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md'), 'utf8');
    const r = mig.migrer(d, [{ mot: 'cdi', fiche: 'emploi-cdi' }]);
    assert.ok(!r.ok);
    assert.match(r.erreurs[0], /ne figure pas dans son texte/);
    assert.strictEqual(fs.readFileSync(path.join(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md'), 'utf8'), avant);
    assert.ok(!/cdi \|/.test(fs.readFileSync(path.join(d, 'outils/lexique_chiffres_depuis_fiches.txt'), 'utf8')));
  } finally { nettoyer(d); }
  const d2 = racine(null, FICHE.replace('revisions:', 'chiffres:\n  - "Plafond | 1 620,18 € brut | montant"\nrevisions:'));
  try {
    const r = mig.migrer(d2, [{ mot: 'cdi', fiche: 'emploi-cdi' }]);
    assert.ok(!r.ok);
    assert.match(r.erreurs[0], /a déjà une clé « chiffres »/);
  } finally { nettoyer(d2); }
});

test('migration : un mot relu plus récemment que sa fiche garde sa date (chiffres_verifie_le), le bloc recopié ne recule pas', () => {
  const d = racine(LIGNES.replace(/\n.*Travaux.*$/, '').replace(/,$/, ''));
  const lexiquePlusRecent = fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8').replace("verifieLe: '2026-11-03'", "verifieLe: '2026-12-02'");
  fs.writeFileSync(path.join(d, 'data/lexique.js'), lexiquePlusRecent);
  try {
    const r = mig.migrer(d, [{ mot: 'cdi', fiche: 'emploi-cdi' }]);
    assert.ok(r.ok, JSON.stringify(r));
    const fiche = fs.readFileSync(path.join(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md'), 'utf8');
    assert.match(fiche, /chiffres_verifie_le: 2026-12-02\nchiffres:\n/);
    const lue = cf.lireChiffresFiche(fiche);
    assert.strictEqual(lue.dateFiche, '2026-11-27'); assert.strictEqual(lue.dateChiffres, '2026-12-02'); assert.strictEqual(lue.verifieLe, '2026-12-02');
    const g = gen.generer(d);
    assert.ok(g.ok, JSON.stringify(g));
    assert.deepStrictEqual(g.modifies, [], 'le bloc du mot est déjà ce que donne la fiche : rien à recopier, la date ne recule pas');
    assert.match(fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8'), /verifieLe: '2026-12-02'/);
    // la fiche relue plus tard (date de fiche plus récente) reprend la main
    const relue = fiche.replace('verifie_le: 2026-11-27', 'verifie_le: 2026-12-20');
    assert.strictEqual(cf.lireChiffresFiche(relue).verifieLe, '2026-12-20');
  } finally { nettoyer(d); }
});

test('chiffres de fiche : une date de relecture des chiffres sans chiffres, ou illisible, est une erreur', () => {
  const base = '---\nverifie_le: 2026-11-27\nchiffres_verifie_le: 2026-12-02\n---\nTexte.\n';
  assert.ok(cf.verifierChiffresFiche(base).some((e) => /aucun chiffre/.test(e)));
  const mal = '---\nverifie_le: 2026-11-27\nchiffres_verifie_le: demain\nchiffres:\n  - "A | 1 700 € | montant"\n---\nUn plafond de 1 700 euros.\n';
  assert.ok(cf.verifierChiffresFiche(mal).some((e) => /illisible/.test(e)));
});

test('migration : une fiche ne peut servir de référence qu\'à un seul mot', () => {
  const d = racine();
  try {
    const lx = fs.readFileSync(path.join(d, 'data/lexique.js'), 'utf8');
    const second = lx.replace(/\n  \{\n    id: 'cdi'/, "\n  {\n    id: 'cdi'").replace("];\n\nvar LEXIQUE_COLLECTIONS", ",\n  {\n    id: 'cdd', titre: 'CDD', titreDeTri: 'CDD', type: 'terme', univers: 'contrats-statuts-emploi', registres: ['langage-rh'], variantesRecherche: ['contrat court'], corps: \"Un CDD.\", relations: [],\n    detailsAJour: { verifieLe: '2026-11-03', source: { nom: 'S', url: 'https://www.service-public.gouv.fr/y' }, lignes: [ { libelle: 'Plafond', valeur: '1 620,18 € brut', categorie: 'montant', peutChanger: true } ] }\n  }\n];\n\nvar LEXIQUE_COLLECTIONS");
    fs.writeFileSync(path.join(d, 'data/lexique.js'), second);
    const r = mig.migrer(d, [{ mot: 'cdi', fiche: 'emploi-cdi' }, { mot: 'cdd', fiche: 'emploi-cdi' }]);
    assert.ok(!r.ok);
    assert.match(r.erreurs.join(' '), /sert déjà de référence à un autre mot/);
  } finally { nettoyer(d); }
});
