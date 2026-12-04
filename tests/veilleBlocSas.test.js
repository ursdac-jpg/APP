const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Consigne 707 (Denis, 03/12/2026) : « Tout valider d'un coup » dans le sas, « même raison pour toutes » les écartées, bouton « autre assistant », écarts entre assistants dans le message pour Claude.
// On charge les VRAIES fonctions de l'outil (outils/veille.html), sans navigateur.
const HTML = fs.readFileSync(path.join(__dirname, '..', 'outils', 'veille.html'), 'utf8').replace(/\r\n/g, '\n');
function extraireFonction(nom) {
  const debut = HTML.indexOf('  function ' + nom + '(');
  assert.ok(debut !== -1, 'fonction introuvable : ' + nom);
  let i = HTML.indexOf('{', debut), niveau = 0;
  for (; i < HTML.length; i++) {
    if (HTML[i] === '{') { niveau++; } else if (HTML[i] === '}') { niveau--; if (niveau === 0) { break; } }
  }
  return HTML.slice(debut, i + 1);
}
const FC_LOT = 50;
function monde(fcLignes, chgLignes, attente) {
  const ctx = {
    FC_LOT, chg: { attente: Object.assign({}, (attente && attente.chg) || {}), ecart: {} }, fc: { lignes: fcLignes, attente: Object.assign({}, (attente && attente.fc) || {}), ecart: {} },
    chgFiltrees: () => chgLignes, fcFiltrees: () => fcLignes,
    chgBloquages: (l) => (l.pb || []).slice(), fcBloquages: (l) => (l.pb || []).slice(),
    chgValeur: (l, c) => (c === 'intitule' ? l.titre : ''), fcNbValidees: () => 0,
    fcLigne: (id) => fcLignes.filter((x) => x.id === id)[0]
  };
  vm.runInNewContext(['blocSansSource', 'blocCalcul', 'ecartSansRaison'].map(extraireFonction).join('\n') + '\nthis.blocCalcul = blocCalcul; this.ecartSansRaison = ecartSansRaison;', ctx);
  return ctx;
}
const SRC = 'Cochez « J\'ai ouvert les sources et je confirme »';

test('tout valider : la case « sources ouvertes » n\'empêche pas, tout le reste bloque encore', () => {
  const m = monde([
    { id: 'a', genre: 'maj', titre: 'Mise à jour A', pb: [SRC] },
    { id: 'b', genre: 'nouv', titre: 'Nouvelle B', pb: [SRC] },
    { id: 'c', genre: 'ret', titre: 'Retrait C', pb: [SRC] },
    { id: 'd', genre: 'maj', titre: 'À corriger D', pb: ['Dites en une phrase ce que vous avez changé', SRC] },
    { id: 'e', genre: 'nouv', titre: 'Ressemble E', pb: [SRC], ressemble: [{ id: 'x', niveau: 'repete' }] },
    { id: 'e2', genre: 'nouv', titre: 'Même thème E2', pb: [SRC], ressemble: [{ id: 'y', niveau: 'theme' }] },
    { id: 'f', genre: 'brut', titre: 'Brut F', pb: ['Une information brute ne se publie pas'] },
    { id: 'g', genre: 'maj', titre: 'Déjà choisie G', pb: [] }
  ], [
    { id: 'h', titre: 'Changement H', pb: [SRC] },
    { id: 'i', titre: 'Changement I', pb: ['La date d\'entrée en vigueur doit s\'écrire AAAA-MM-JJ'] }
  ], { fc: { g: 'valider' } });
  const c = m.blocCalcul();
  assert.deepStrictEqual([c.maj, c.nouv, c.ret, c.chg, c.total], [1, 2, 1, 1, 5]);
  assert.deepStrictEqual(Array.from(c.fc), ['a', 'b', 'c', 'e2']);
  assert.deepStrictEqual(Array.from(c.chg_), ['h']);
  assert.strictEqual(c.reste.length, 3, 'la fiche à corriger, la fiche qui ressemble et le changement mal daté restent pour la personne');
  assert.ok(c.reste.some((x) => /Répète/.test(x.raison)), 'une nouvelle fiche qui répète une fiche publiée reste à comparer (un simple même thème ne bloque pas)');
  assert.ok(!c.reste.some((x) => /Cochez/.test(x.raison)), 'la raison affichée n\'est jamais la case des sources');
});

test('tout valider : une mise à jour ET un retrait de la même fiche restent pour la personne, jamais validés ensemble', () => {
  const c = monde([
    { id: 'maj-x', genre: 'maj', fiche: 'x', titre: 'Mise à jour X', pb: [SRC] },
    { id: 'ret-x', genre: 'ret', fiche: 'x', titre: 'Retrait X', pb: [SRC] },
    { id: 'maj-y', genre: 'maj', fiche: 'y', titre: 'Mise à jour Y', pb: [SRC] }
  ], [], {}).blocCalcul();
  assert.deepStrictEqual(Array.from(c.fc), ['maj-y']);
  assert.strictEqual(c.reste.length, 2);
  assert.ok(c.reste.every((x) => /même fiche/.test(x.raison)));
});

test('tout valider : jamais plus que la limite d\'un enregistrement, le reste attend', () => {
  const lignes = [];
  for (let i = 0; i < 60; i++) { lignes.push({ id: 'f' + i, genre: 'maj', titre: 'Fiche ' + i, pb: [SRC] }); }
  const c = monde(lignes, [], {}).blocCalcul();
  assert.strictEqual(c.fc.length, FC_LOT);
  assert.strictEqual(c.debord, 10);
});

test('écarter plusieurs fiches : la raison commune ne touche que celles qui n\'en ont pas', () => {
  const m = monde([{ id: 'a', genre: 'maj', titre: 'A', pb: [] }, { id: 'b', genre: 'maj', titre: 'B', pb: [] }, { id: 'k', genre: 'brut', titre: 'K', pb: [] }], [{ id: 'c', titre: 'C', pb: [] }], { fc: { a: 'ecarter', b: 'ecarter', k: 'ecarter' }, chg: { c: 'ecarter' } });
  m.fc.ecart.b = { m: 'faux', p: '' };
  const r = m.ecartSansRaison();
  assert.deepStrictEqual(Array.from(r).map((q) => Array.from(q).join(':')).sort(), ['c:c', 'f:a'], 'b a déjà sa raison, l\'information brute n\'en demande pas');
});

test('le sas porte les boutons et les gestionnaires de la validation en bloc', () => {
  ['id="blocOuvrir"', 'id="blocOk"', 'id="blocAnnuler"', 'data-ecart-tous', "t.id === 'blocOk'", "t.id === 'blocOuvrir'"].forEach((x) => assert.ok(HTML.includes(x), 'manque : ' + x));
  assert.ok(HTML.includes("/api/fichessas/prev', { id: id, prev: true }"), 'la confirmation de chaque fiche est gardée comme la case à cocher le fait');
  assert.ok(HTML.includes('Rien n\\\'est public avant « Enregistrer »</strong>'), 'le panneau dit que rien n\'est public');
  assert.ok(HTML.includes('id="chgPrevTous"') && HTML.includes('id="fcLotMaj"'), 'les deux boutons en bloc existants restent');
});

test('un autre assistant : bouton nommé, et les écarts entre assistants sont demandés à Claude', () => {
  assert.ok(HTML.includes('Ajouter la réponse d’un autre assistant'), 'le bouton dit « un autre assistant »');
  assert.ok(!HTML.includes("'Ajouter un autre texte'"), 'l\'ancien libellé ambigu a disparu');
  assert.ok(HTML.includes('Écarts entre assistants'), 'le message pour Claude demande de relever les écarts entre assistants');
  assert.ok(/ne disent pas la même chose \(date, montant, existence d'un dispositif, source\)/.test(HTML), 'les écarts de date, montant, existence et source déclenchent la vérification');
});

test('le mois : un seul « Terminé » pour les dix messages, qui nomme les messages sans réponse et bloque sur une réponse coupée', () => {
  ['data-tc="termine-mois"', 'id="tt_mois"', "act === 'termine-mois'", 'function htmlTermineMois', 'Terminé : j’ai fini le mois', 'Sans réponse : message'].forEach((x) => assert.ok(HTML.includes(x), 'manque : ' + x));
  assert.ok(HTML.includes("marquerTrimFait('balayage', balInfoCourant().moisFin)"), 'le mois est marqué fait');
  assert.ok(/réponse coupée ou inutilisable, ajoutez la suite ou relancez/.test(HTML), 'une réponse coupée ou inutilisable bloque, avec le numéro du message');
  assert.ok(HTML.includes('data-tc="termine" data-id="'), 'le « Terminé » de chaque carte reste');
});
