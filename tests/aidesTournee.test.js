/* Le passage « Aides » de la tournée (consigne 908) : marquer une aide arrêtée, chercher une valeur partout, garder les points dans le bon ordre. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const os = require('os');
const sas = require('../outils/veilleFichesSas.js');
const fiche = require('../outils/veilleFiche.js');
const T = require('../outils/veilleTournee.js');
const V = require('../scripts/chercherValeur.js');

const ACTUELLE = '---\nid: emploi-aide-essai\nrayon: emploi\ntitre: "Aide essai"\npour_qui: "Essai"\ntags: [essai]\nterritoire: national\nstatut: actif\nfrein: false\nverifie_le: 2026-12-01\nsources:\n  - source-essai\nrevisions: []\ncollecte: emploi.collecte.md\n---\n\n## En bref\n- Pour qui : tout le monde\n';
const CTX = { aujourdhui: '2026-12-14', rayons: ['emploi'], rayon: 'emploi', sourcesConnues: null, lexiqueIds: null, trouverFiche: (id) => (id === 'emploi-aide-essai' ? { rayon: 'emploi', texte: ACTUELLE } : null) };

function proposer(lignes) {
  const r = sas.lireReponse(['[FICHE]', 'id: emploi-aide-essai'].concat(lignes, ['[/FICHE]']).join('\n'), CTX);
  assert.equal(r.ok, true, r.erreur);
  assert.equal(r.items.length, 1);
  return r.items[0];
}

test('une aide arrêtée se propose, et la fiche reste, marquée « Abandonné »', () => {
  const rec = proposer(['abandonne_le: 2026-12-31', 'abandon_explication: L\'aide s\'arrête le 31 décembre 2026. Une autre aide la remplace.']);
  const ev = sas.evaluer(rec, CTX);
  assert.deepEqual(ev.problemes, []);
  assert.ok(ev.champsChanges.some((c) => c.cle === 'statut' && /Abandonnée/.test(c.apres)));
  const r = fiche.appliquerModification(ACTUELLE, ev.demande, CTX);
  assert.equal(r.ok, true, r.erreur);
  assert.match(r.texte, /^statut: abandonne$/m);
  assert.match(r.texte, /^abandonne_le: 2026-12-31$/m);
  assert.match(r.texte, /^abandon_explication: "L'aide s'arrête/m);
  assert.match(r.texte, /## En bref/);
  // Et le retour en arrière : une aide qui reprend perd sa date et son explication.
  const retour = fiche.appliquerModification(r.texte, { changements: { statut: 'actif' }, revision: 'aide reprise', formeSeule: false, datation: 'garder' }, CTX);
  assert.equal(retour.ok, true, retour.erreur);
  assert.doesNotMatch(retour.texte, /abandon_explication|abandonne_le/);
});

test('une aide arrêtée sans date, ou sans explication, est refusée', () => {
  assert.match(sas.evaluer(proposer(['abandonne_le: 2026-12-31']), CTX).problemes.join(' '), /expliquez/);
  assert.match(sas.evaluer(proposer(['abandon_explication: Elle s\'arrête.']), CTX).problemes.join(' '), /date de l'arrêt/);
});

test('la tournée a son passage « Aides », juste avant le bilan', () => {
  assert.deepEqual(T.PASSAGES.slice(-2), ['AIDES', 'G']);
  const ordre = T.points(path.join(__dirname, '..')).map((p) => p.passage);
  assert.ok(ordre.indexOf('F') < ordre.indexOf('AIDES') && ordre.indexOf('AIDES') < ordre.indexOf('G'));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'tournee', 'Aides.md')));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'tournee', 'aides-a-trouver.md')));
});

test('une valeur se retrouve quels que soient les espaces, et un nombre plus long ne compte pas', () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), 'valeur-'));
  try {
    const ecrire = (chemin, texte) => { fs.mkdirSync(path.dirname(path.join(racine, chemin)), { recursive: true }); fs.writeFileSync(path.join(racine, chemin), texte); };
    ecrire('modules/comprendre-le-cadre/contenu/emploi/a.md', '## En bref\n- Montant : 1 000 € et 21 000 €\n');
    ecrire('modules/comprendre-le-cadre/contenu/emploi/b.md', '## En bref\n- Montant : 1000 €\n');
    ecrire('data/x.js', 'var x = "Jusqu’à 1 000 €";\n');
    assert.equal(V.chercher(racine, '1 000 €').length, 3);
    assert.deepEqual(V.montantsPartages(racine), [{ montant: '1000 €', fiches: ['a', 'b'] }]);
  } finally { fs.rmSync(racine, { recursive: true, force: true }); }
});
