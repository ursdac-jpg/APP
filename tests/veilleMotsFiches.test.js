const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mf = require('../outils/veilleMotsFiches.js');
const lexique = require('../outils/veilleLexique.js');

// Lexique et fiches liés (consigne 660, 01/12/2026) : le contrôle compare, il ne réécrit rien et ne bloque jamais.

test('les nombres : séparateurs de milliers et virgule décimale compris, nombres d\'un seul chiffre ignorés, sans doublon', () => {
  assert.deepEqual(mf.nombresDe('1 041,59 €'), ['1041.59']);
  assert.deepEqual(mf.nombresDe('12 499 €'), ['12499']);
  assert.deepEqual(mf.nombresDe('50 % puis 50 %'), ['50']);
  assert.deepEqual(mf.nombresDe('3 mois'), []);
  assert.deepEqual(mf.nombresDe('depuis le 1er janvier 2027'), ['2027']);
  assert.deepEqual(mf.nombresDe('1,5 %'), ['1.5']);
});

test('une fiche vérifiée APRÈS le mot est signalée, une fiche plus ancienne ne l\'est pas', () => {
  const details = { verifieLe: '2026-11-03', lignes: [{ libelle: 'Montant', valeur: '1 041,59 €' }] };
  const fiches = [
    { id: 'recente', titre: 'Récente', verifieLe: '2026-11-27', texte: 'Le montant est de 1 041,59 € par mois.' },
    { id: 'ancienne', titre: 'Ancienne', verifieLe: '2026-10-01', texte: 'Le montant est de 1 041,59 €.' }
  ];
  const c = mf.comparerMot(details, fiches);
  assert.deepEqual(c.plusRecentes.map((f) => f.id), ['recente']);
  assert.equal(c.chiffresAbsents.length, 0);
});

test('un chiffre du mot absent des fiches liées est signalé, un chiffre retrouvé (avec ou sans espace des milliers) ne l\'est pas', () => {
  const details = { verifieLe: '2026-11-03', lignes: [{ libelle: 'Plafond', valeur: '12 499 €' }, { libelle: 'Montant', valeur: '1 041,59 €' }] };
  const c = mf.comparerMot(details, [{ id: 'f', verifieLe: '2026-10-01', texte: 'Le plafond est de 12499 euros. Le montant est de 1 100 €.' }]);
  assert.deepEqual(c.chiffresAbsents.map((x) => x.nombre), ['1041.59']);
});

test('les lignes « Textes » (références juridiques) et les nombres d\'un seul chiffre ne déclenchent rien', () => {
  const details = { verifieLe: '2026-11-03', lignes: [{ libelle: 'Textes', valeur: 'Article 973 du code' }, { libelle: 'Durée', valeur: '3 mois' }] };
  assert.equal(mf.comparerMot(details, [{ id: 'f', verifieLe: '', texte: 'Rien.' }]).chiffresAbsents.length, 0);
});

test('sans fiche liée, aucun recoupement : rien n\'est signalé à tort', () => {
  const details = { verifieLe: '2026-11-03', lignes: [{ libelle: 'Montant', valeur: '1 041,59 €' }] };
  const c = mf.comparerMot(details, []);
  assert.deepEqual(c.chiffresAbsents, []);
  assert.deepEqual(c.plusRecentes, []);
});

test('un mot sans bloc de chiffres, ou au bloc illisible, n\'est jamais signalé', () => {
  assert.deepEqual(mf.comparerMot(null, [{ id: 'f', verifieLe: '2030-01-01', texte: '1234' }]).plusRecentes, []);
  assert.deepEqual(mf.comparerMot({ illisible: 'x' }, []).chiffresAbsents, []);
});

test('la fiche : la date de vérification et le texte sont lus depuis l\'en-tête', () => {
  const f = mf.lireFicheMarkdown('---\nid: x\nverifie_le: 2026-11-27\n---\nCorps de la fiche 1 041,59 €.');
  assert.equal(f.verifieLe, '2026-11-27');
  assert.ok(f.texte.includes('Corps de la fiche'));
  assert.equal(mf.lireFicheMarkdown(''), null);
});

test('la fiche : les chiffres de l\'en-tête (ce_qui_change_souvent, phrase_generale) comptent, pas seulement le corps', () => {
  const f = mf.lireFicheMarkdown('---\nid: x\nverifie_le: 2026-11-27\nce_qui_change_souvent:\n  - "Le montant maximal : 1 041,59 € par mois."\n  - "Le plafond : 12 499 €."\nrevisions:\n  - "2026-11 : relue"\nphrase_generale: "Un taux de 79 % ouvre le droit."\n---\nCorps sans chiffre.');
  assert.ok(f.texte.includes('1 041,59'));
  assert.ok(f.texte.includes('12 499'));
  assert.ok(f.texte.includes('79 %'));
  assert.ok(!f.texte.includes('relue'), 'les révisions et les sources ne sont pas des chiffres de la fiche');
  const c = mf.comparerMot({ verifieLe: '2026-11-03', lignes: [{ libelle: 'Montant maximal', valeur: '1 041,59 €' }, { libelle: 'Plafond', valeur: '12 499 €' }] }, [{ id: 'f', verifieLe: '', texte: f.texte }]);
  assert.equal(c.chiffresAbsents.length, 0);
});

test('la phrase écrit la date en français, jamais la forme technique', () => {
  const c = mf.comparerMot({ verifieLe: '2026-11-03', lignes: [{ libelle: 'Montant', valeur: '1 041,59 €' }] }, [{ id: 'f', titre: 'La fiche', verifieLe: '2026-11-27', texte: 'rien' }]);
  const p = mf.phrase(c);
  assert.ok(p.includes('27/11/2026'));
  assert.ok(!p.includes('2026-11-27'));
  assert.ok(p.includes('1041,59'));
  assert.ok(!/[—–]/.test(p));
});

test('deux niveaux (consigne 670) : un âge ou une année est « faible », un montant, un taux, une durée ou un plafond est « fort »', () => {
  assert.equal(mf.niveauChiffre('Âge des jeunes accueillis', '16'), 'faible');
  assert.equal(mf.niveauChiffre('Jeunes concernés', '25'), 'faible');
  assert.equal(mf.niveauChiffre('Âge', '60'), 'faible');
  assert.equal(mf.niveauChiffre('Remplacement de la DJA en Nouvelle-Aquitaine', '2023'), 'faible');
  assert.equal(mf.niveauChiffre('Montant maximal par mois', '1041.59'), 'fort');
  assert.equal(mf.niveauChiffre('Prêt accession : durée', '25'), 'fort');
  assert.equal(mf.niveauChiffre('Plafond annuel de ressources', '12499'), 'fort');
  assert.equal(mf.niveauChiffre('Taux d\'incapacité', '50'), 'fort');
  assert.equal(mf.niveauChiffre('Plafond annuel en 2027 (annoncé)', '48900'), 'fort');
});

test('deux niveaux : rien n\'est perdu, le mot passe « fort » dès qu\'un chiffre fort manque, « faible » s\'il ne manque que des âges ou des années ou si seule la fiche est plus récente', () => {
  const fiche = (texte, verifieLe) => [{ id: 'f', titre: 'F', verifieLe: verifieLe || '', texte }];
  const details = (lignes, v) => ({ verifieLe: v || '2026-11-03', lignes });
  const fort = mf.comparerMot(details([{ libelle: 'Âge', valeur: '16 à 25 ans' }, { libelle: 'Montant', valeur: '1 041,59 €' }]), fiche('rien'));
  assert.equal(mf.niveauMot(fort), 'fort');
  assert.equal(fort.chiffresAbsents.length, 3, 'tous les chiffres absents restent comptés, aucun n\'est retiré');
  const faible = mf.comparerMot(details([{ libelle: 'Âge', valeur: '16 à 25 ans' }]), fiche('rien'));
  assert.equal(mf.niveauMot(faible), 'faible');
  const dateSeule = mf.comparerMot(details([{ libelle: 'Montant', valeur: '1 041,59 €' }]), fiche('1 041,59 €', '2026-11-27'));
  assert.equal(mf.niveauMot(dateSeule), 'faible');
  assert.equal(mf.niveauMot(mf.comparerMot(details([{ libelle: 'Montant', valeur: '1 041,59 €' }]), fiche('1 041,59 €', '2026-10-01'))), null);
  assert.equal(mf.niveauMot(null), null);
  const p = mf.phrase(fort);
  assert.ok(p.includes('Chiffre du mot absent de la fiche : 1041,59 (Montant).'));
  assert.ok(p.includes('Âges ou années du mot absents de la fiche (moins urgent) : 16 (Âge) ; 25 (Âge).'));
  assert.ok(!/[—–]/.test(p));
});

test('mots relus (consigne 667) : un mot recoupé et daté n\'est plus signalé tant qu\'aucune fiche liée n\'est plus récente ; si une fiche est revérifiée après lui, le signal revient', () => {
  const lignes = [{ libelle: 'Montant maximal', valeur: '1 041,59 €' }];
  const mot = (verifieLe) => [{ id: 'aah', details: { verifieLe, lignes } }];
  const renvois = { aah: [{ ficheId: 'f', rayon: 'r', titre: 'F' }] };
  const fiche = (v) => () => ({ verifieLe: v, texte: 'rien de chiffré' });
  const sans = mf.controler(mot('2026-12-01'), renvois, fiche('2026-11-27'));
  assert.equal(sans.resume.aRevoirFort, 1, 'sans le registre, le signal reste');
  const avec = mf.controler(mot('2026-12-01'), renvois, fiche('2026-11-27'), ['aah']);
  assert.equal(avec.resume.relus, 1);
  assert.equal(avec.resume.aRevoir, 0);
  assert.equal(mf.niveauMot(avec.parMot.aah), null);
  assert.equal(avec.parMot.aah.chiffresAbsents.length, 1, 'la comparaison reste lisible');
  const revient = mf.controler(mot('2026-12-01'), renvois, fiche('2026-12-15'), ['aah']);
  assert.equal(revient.resume.relus, 0, 'une fiche revérifiée après le mot : le signal revient tout seul');
  assert.equal(revient.resume.aRevoir, 1);
  const sansDate = mf.controler(mot(''), renvois, fiche('2026-11-27'), ['aah']);
  assert.equal(sansDate.resume.relus, 0, 'un mot jamais daté ne peut pas être considéré comme relu');
});

test('sur les vraies données : le total à revoir est la somme des deux niveaux (aucun mot perdu)', () => {
  const racine = path.join(__dirname, '..');
  const mots = lexique.lireMots(fs.readFileSync(path.join(racine, 'data', 'lexique.js'), 'utf8'));
  const renvois = mf.lireRenvois(fs.readFileSync(path.join(racine, 'data', 'lexique-renvois-cadre.js'), 'utf8'));
  const r = mf.controler(mots, renvois, (rayon, id) => {
    const p = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu', rayon, id + '.md');
    return fs.existsSync(p) ? mf.lireFicheMarkdown(fs.readFileSync(p, 'utf8')) : null;
  });
  assert.equal(r.resume.aRevoirFort + r.resume.aRegarder, r.resume.aRevoir);
});

test('sur les vraies données : le contrôle s\'exécute, compte les mots à bloc de chiffres, et ne réécrit rien', () => {
  const racine = path.join(__dirname, '..');
  const avant = fs.readFileSync(path.join(racine, 'data', 'lexique.js'), 'utf8');
  const mots = lexique.lireMots(avant);
  const renvois = mf.lireRenvois(fs.readFileSync(path.join(racine, 'data', 'lexique-renvois-cadre.js'), 'utf8'));
  assert.ok(Object.keys(renvois).length > 100, 'index des renvois lu');
  const r = mf.controler(mots, renvois, (rayon, id) => {
    const p = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu', rayon, id + '.md');
    return fs.existsSync(p) ? mf.lireFicheMarkdown(fs.readFileSync(p, 'utf8')) : null;
  });
  const avecBloc = mots.filter((m) => m.details && !m.details.illisible && Array.isArray(m.details.lignes) && m.details.lignes.length).length;
  assert.equal(r.resume.avecBloc, avecBloc);
  assert.equal(r.resume.avecFiche + r.resume.sansFiche, avecBloc);
  assert.ok(r.resume.aRevoir <= r.resume.avecFiche);
  assert.equal(fs.readFileSync(path.join(racine, 'data', 'lexique.js'), 'utf8'), avant);
});

test('outil de veille : la liste des mots porte le signal « fiche à revoir » (fiche plus récente, chiffre absent), sans rien réécrire', () => {
  const os = require('node:os');
  const { creerDepot } = require('../outils/veilleDepot.js');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'veille-mots-fiches-'));
  const ecrire = (c, t) => { const p = path.join(d, c); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t, 'utf8'); };
  try {
    const lex = [
      'var LEXIQUE_FICHES = [',
      '  {',
      "    id: 'acre', titre: 'ACRE', titreDeTri: 'ACRE', type: 'terme', univers: 'dispositifs', registres: ['langage-cip'], variantesRecherche: [],",
      '    corps: "Une aide. Elle se demande vite.",',
      '    detailsAJour: {',
      "      verifieLe: '2026-11-03',",
      '      source: { nom: "Source", url: "https://example.org/" },',
      '      lignes: [',
      "        { libelle: \"Délai pour la demander\", valeur: \"45 jours\", categorie: 'duree', peutChanger: true }",
      '      ],',
      '      phraseGenerale: "Un délai court."',
      '    },',
      '    relations: []',
      '  },',
      '  {',
      "    id: 'seul', titre: 'Seul', titreDeTri: 'Seul', type: 'terme', univers: 'dispositifs', registres: ['langage-cip'], variantesRecherche: [],",
      '    corps: "Un mot sans fiche liée. Il reste seul.",',
      '    relations: []',
      '  }',
      '];', '', 'var LEXIQUE_COLLECTIONS = [];', ''
    ].join('\n');
    ecrire('data/lexique.js', lex);
    ecrire('data/lexique-renvois-cadre.js', 'var LEXIQUE_RENVOIS_CADRE = {\n  "acre": [\n    { "ficheId": "creer-acre", "rayon": "creer", "titre": "L\'ACRE" }\n  ]\n};\n');
    ecrire('modules/comprendre-le-cadre/contenu/creer/creer-acre.md', '---\nid: creer-acre\nrayon: creer\ntitre: "L\'ACRE"\nverifie_le: 2026-11-27\n---\nLa demande se fait dans les 60 jours.\n');
    const avant = fs.readFileSync(path.join(d, 'data', 'lexique.js'), 'utf8');
    const r = creerDepot(d).listerMots();
    assert.ok(r.ok, JSON.stringify(r));
    const acre = r.mots.find((m) => m.id === 'acre'), seul = r.mots.find((m) => m.id === 'seul');
    assert.equal(acre.fichesLiees, 1);
    assert.ok(acre.fichesARevoir, 'fiche plus récente et chiffre 45 absent');
    assert.equal(acre.fichesARevoir.plusRecentes, 1);
    assert.equal(acre.fichesARevoir.chiffresAbsents, 1);
    assert.equal(acre.fichesARevoir.niveau, 'fort', 'un délai en jours absent de la fiche est un signal fort');
    assert.ok(acre.fichesARevoir.phrase.includes('27/11/2026'));
    assert.equal(seul.fichesARevoir, null);
    assert.equal(seul.fichesLiees, 0);
    assert.equal(fs.readFileSync(path.join(d, 'data', 'lexique.js'), 'utf8'), avant, 'rien n\'est réécrit');
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* tant pis */ } }
});
