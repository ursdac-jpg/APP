// Consigne 682 : le sas des fiches lit la clé « chiffres » et annonce ce que la publication change aussi dans le Lexique.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { creerDepot } = require('../outils/veilleDepot.js');
const S = require('../outils/veilleFichesSas.js');

function git(dossier, ...args) { return spawnSync('git', args, { cwd: dossier, encoding: 'utf8' }); }
function ecrire(dossier, chemin, texte) { const p = path.join(dossier, chemin); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, texte, 'utf8'); }

const FICHE = ['---', 'id: emploi-cdi', 'rayon: emploi', 'titre: "Le CDI"', 'pour_qui: "Vous signez un contrat."', 'tags: [cdi]', 'territoire: national', 'statut: actif', 'frein: false', 'verifie_le: 2026-11-27',
  'lexique:', 'voir_aussi_lexique:', 'sources:', 'ce_qui_change_souvent:', 'chiffres:', '  - "Période d\'essai | 2 mois, renouvelable une fois | duree"', '  - "Plafond | 1 620,18 € brut | montant"',
  'revisions:', 'phrase_generale: "La période d\'essai et le plafond dépendent de la loi."', '---', '',
  'La période d\'essai est de 2 mois, renouvelable une fois. Le plafond est de 1 620,18 euros brut.', ''].join('\n');
const LEXIQUE = [
  '/* en-tete */', '', 'var LEXIQUE_FICHES = [',
  '  {', "    id: 'cdi', titre: 'CDI', titreDeTri: 'CDI', type: 'terme',", "    univers: 'contrats-statuts-emploi', registres: ['langage-rh'],",
  "    variantesRecherche: ['contrat fixe'],", '    corps: "Un CDI est un contrat sans date de fin prevue. La periode d\'essai est de 2 mois. Le plafond est de 1 620,18 euros.",', '    relations: [],',
  '    detailsAJour: {', "      verifieLe: '2026-11-27',", "      source: { nom: 'Service-public.gouv.fr', url: 'https://www.service-public.gouv.fr/x' },",
  '      lignes: [', "        { libelle: 'Période d\\'essai', valeur: '2 mois, renouvelable une fois', categorie: 'duree', peutChanger: true },",
  "        { libelle: 'Plafond', valeur: '1 620,18 € brut', categorie: 'montant', peutChanger: true }", '      ]', '    }', '  }', '];', '', 'var LEXIQUE_COLLECTIONS = [];', ''
].join('\n');

function depotDeTest() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sas-chiffres-'));
  git(d, 'init', '-q', '-b', 'master'); git(d, 'config', 'user.email', 'essai@example.org'); git(d, 'config', 'user.name', 'Essai'); git(d, 'config', 'commit.gpgsign', 'false'); git(d, 'config', 'core.autocrlf', 'false');
  ecrire(d, 'modules/comprendre-le-cadre/contenu/emploi/README.md', '# Rayon\n');
  ecrire(d, 'modules/comprendre-le-cadre/contenu/emploi/emploi-cdi.md', FICHE);
  ecrire(d, 'data/lexique.js', LEXIQUE);
  ecrire(d, 'outils/lexique_chiffres_depuis_fiches.txt', '# essai\ncdi | emploi-cdi\n');
  ecrire(d, 'package.json', '{"name":"essai","private":true}\n');
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'depart');
  return d;
}
const nettoyer = (d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* tant pis */ } };
const reponse = (lignesChiffres, texte, revision) => ['[FICHE]', 'id: emploi-cdi', 'titre: Le CDI', 'chiffres:'].concat(lignesChiffres.map((l) => '  - "' + l + '"'))
  .concat(['revisions:', '  - "2026-12 : ' + revision + '"', 'texte:', texte, '[/FICHE]']).join('\n');
const TEXTE_NOUVEAU = 'La période d\'essai est de 2 mois, renouvelable une fois. Le plafond est de 1 700 euros brut.';

test('sas : lireBloc lit la liste « chiffres » de l\'en-tête', () => {
  const b = S.lireBloc('id: x-test\nchiffres:\n  - "Plafond | 1 620,18 € brut | montant"\n  - Délai | 3 mois | duree\ntexte:\nUn texte.');
  assert.deepStrictEqual(b.chiffres, ['Plafond | 1 620,18 € brut | montant', 'Délai | 3 mois | duree']);
  assert.strictEqual(b.texte, 'Un texte.');
});

test('sas : une mise à jour qui change un chiffre annonce ce que le mot du Lexique devient, et signale la phrase du mot en retard', () => {
  const d = depotDeTest();
  try {
    const r = creerDepot(d, { maintenant: () => '2026-12-02 10:00' }).lireReponseFichesSas({ rayon: 'emploi', texte: reponse(['Période d\'essai | 2 mois, renouvelable une fois | duree', 'Plafond | 1 700 € brut | montant'], TEXTE_NOUVEAU, 'plafond relevé') });
    assert.ok(r.ok, JSON.stringify(r));
    const it = r.items[0];
    assert.deepStrictEqual(it.problemes, []);
    assert.strictEqual(it.effetLexique.length, 1);
    const m = it.effetLexique[0];
    assert.strictEqual(m.id, 'cdi');
    assert.ok(m.avant[1].indexOf('1 620,18') !== -1 && m.apres[1].indexOf('1 700') !== -1);
    assert.deepStrictEqual(m.corpsEnRetard, ['1620,18'], 'la phrase du mot cite encore l\'ancien plafond');
    assert.ok(it.champsChanges.some((x) => x.cle === 'chiffres'), 'le changement de chiffres figure dans la carte');
  } finally { nettoyer(d); }
});

test('sas : un chiffre changé dans l\'en-tête mais pas dans le texte de la fiche bloque la proposition', () => {
  const d = depotDeTest();
  try {
    const ancienTexte = 'La période d\'essai est de 2 mois, renouvelable une fois. Le plafond est de 1 620,18 euros brut.';
    const r = creerDepot(d, { maintenant: () => '2026-12-02 10:00' }).lireReponseFichesSas({ rayon: 'emploi', texte: reponse(['Période d\'essai | 2 mois, renouvelable une fois | duree', 'Plafond | 1 700 € brut | montant'], ancienTexte + ' Autre phrase.', 'essai') });
    assert.ok(r.ok);
    assert.ok(r.items[0].problemes.some((p) => /1700/.test(p) && /ne figure pas dans son texte/.test(p)), JSON.stringify(r.items[0].problemes));
  } finally { nettoyer(d); }
});

test('sas : les erreurs du contexte (fiche liée sans chiffres, chiffre absent du texte) deviennent des problèmes qui bloquent', () => {
  const cx = { aujourdhui: '2026-12-02', trouverFiche: (id) => (id === 'emploi-cdi' ? { rayon: 'emploi', texte: FICHE } : null), sourcesConnues: null, lexiqueIds: null,
    chiffresLexique: () => ({ erreurs: ['Le mot « CDI » du Lexique lit ses chiffres dans cette fiche : elle ne peut pas rester sans chiffres dans son en-tête (clé « chiffres »).'], mots: [{ id: 'cdi', titre: 'CDI', avant: [], apres: [], avantDate: '', apresDate: '' }] }) };
  const ev = S.evaluer({ genre: 'maj', rayon: 'emploi', fiche: 'emploi-cdi', titre: 'Le CDI', revision: 'essai', champs: { tags: ['cdi', 'contrat'], texte: "La période d'essai est de 2 mois, renouvelable une fois. Le plafond est de 1 620,18 euros brut. Une phrase de plus." } }, cx);
  assert.ok(ev.problemes.some((p) => /ne peut pas rester sans chiffres/.test(p)), JSON.stringify(ev.problemes));
  assert.strictEqual(ev.effetLexique.length, 1);
});

test('sas : une fiche relue sans changement fait avancer la date des mots qui en dépendent', () => {
  const d = depotDeTest();
  try {
    const r = creerDepot(d, { maintenant: () => '2026-12-02 10:00', aujourdhui: () => '2026-12-02' }).lireReponseFichesSas({ rayon: 'emploi', texte: ['[FICHE]', 'id: emploi-cdi', 'titre: Le CDI', 'revisions:', '  - "2026-12 : fiche relue sur sa source"', '[/FICHE]'].join('\n') });
    assert.ok(r.ok, JSON.stringify(r));
    const it = r.items[0];
    assert.ok(it.relue, JSON.stringify(it.problemes));
    assert.strictEqual(it.effetLexique.length, 1);
    assert.strictEqual(it.effetLexique[0].apresDate, '2026-12-02');
    assert.deepStrictEqual(it.effetLexique[0].avant, it.effetLexique[0].apres, 'les chiffres ne changent pas');
  } finally { nettoyer(d); }
});

test('sas : le message « faire vérifier par un assistant » redonne la liste « chiffres » et la règle qui va avec', () => {
  const rec = { genre: 'maj', rayon: 'emploi', fiche: 'emploi-cdi', titre: 'Le CDI', champs: { titre: 'Le CDI', sources: [], chiffres: ['Plafond | 1 700 € brut | montant'], texte: 'Le plafond est de 1 700 euros brut.' } };
  const p = S.construirePrompt(rec, {}, '');
  assert.match(p, /chiffres:\n {2}- Plafond \| 1 700 € brut \| montant/);
  assert.match(p, /9\. Garde aussi la liste « chiffres: »/);
  const sans = S.construirePrompt({ genre: 'maj', rayon: 'emploi', fiche: 'x-test', titre: 'X', champs: { titre: 'X', sources: [], texte: 'Un texte.' } }, {}, '');
  assert.ok(sans.indexOf('chiffres:') === -1, 'une fiche sans chiffres ne reçoit pas cette règle');
});
