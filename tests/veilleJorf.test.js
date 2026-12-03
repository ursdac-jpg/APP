'use strict';
const test = require('node:test');
const assert = require('node:assert');
const zlib = require('zlib');
const J = require('../outils/veilleJorf.js');

function xml(id, nature, date, titre, codes, ministere) {
  return '<?xml version="1.0" encoding="UTF-8"?><TEXTE_VERSION><META><META_COMMUN><ID>' + id + '</ID><ID_ELI>https://www.legifrance.gouv.fr/eli/x/2026/12/1/NOR/jo/texte</ID_ELI><NATURE>' + nature + '</NATURE></META_COMMUN>'
    + '<META_SPEC><META_TEXTE_CHRONICLE><NOR>NOR' + id.slice(-4) + '</NOR><DATE_PUBLI>' + date + '</DATE_PUBLI><ORIGINE_PUBLI>JORF n°0281 du 2 décembre 2026</ORIGINE_PUBLI></META_TEXTE_CHRONICLE>'
    + '<META_TEXTE_VERSION><TITRE>t</TITRE><TITREFULL>' + titre + '</TITREFULL><MINISTERE>' + (ministere || '') + '</MINISTERE><LIENS>'
    + (codes || []).map((c) => '<LIEN cidtexte="LEGITEXT1" id="LEGIARTI1" naturetexte="CODE" typelien="CITATION">' + c + ' - art. L1</LIEN>').join('') + '</LIENS></META_TEXTE_VERSION></META_SPEC></META></TEXTE_VERSION>';
}
function entete(nom, taille, type) {
  const h = Buffer.alloc(512); h.write(nom, 0, 'utf8'); h.write('0000644\0', 100); h.write(taille.toString(8).padStart(11, '0') + '\0', 124, 'ascii'); h.write(type || '0', 156, 'ascii'); return h;
}
function tar(fichiers) {
  const morceaux = [];
  fichiers.forEach((f) => { const c = Buffer.from(f.xml, 'utf8'); morceaux.push(entete(f.nom, c.length), c, Buffer.alloc((512 - (c.length % 512)) % 512)); });
  morceaux.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(morceaux));
}
const chemin = (n) => '20261202-212925/jorf/global/texte/version/JORF/TEXT/00/00/55/17/50/JORFTEXT0000551750' + n + '.xml';

test('classer : un texte dont le titre nomme un sujet suivi est « à lire », une nomination ou un texte de routine ne l\'est pas', () => {
  const lire = J.classer({ titre: 'Décret n° 2026-1 relatif à l\'allocation d\'assurance chômage', nature: 'DECRET', codes: ['Code du travail'] });
  assert.strictEqual(lire.niveau, 'lire'); assert.strictEqual(lire.rayons[0].rayon, 'emploi');
  assert.strictEqual(J.classer({ titre: 'Décret portant nomination au conseil de France Travail', nature: 'DECRET', codes: [] }).niveau, 'regarder');
  assert.strictEqual(J.classer({ titre: 'Arrêté portant nomination d\'un directeur', nature: 'ARRETE', codes: ['Code du travail'] }).niveau, 'autre');
  assert.strictEqual(J.classer({ titre: 'Arrêté modifiant la liste des spécialités pharmaceutiques remboursables aux assurés sociaux', nature: 'ARRETE', codes: ['Code de la sécurité sociale'] }).niveau, 'autre');
  assert.strictEqual(J.classer({ titre: 'Arrêté homologuant le cahier des charges de l\'appellation d\'origine protégée « Vouvray »', nature: 'ARRETE', codes: ['Code rural et de la pêche maritime'] }).niveau, 'autre');
});

test('classer : rien rater, une loi ou un décret sans mot reconnu reste « à regarder », sauf un traité', () => {
  assert.strictEqual(J.classer({ titre: 'LOI visant à renforcer l\'effectivité des droits voisins', nature: 'LOI', codes: [] }).niveau, 'regarder');
  assert.strictEqual(J.classer({ titre: 'LOI autorisant l\'approbation de l\'accord entre le Gouvernement de la République française et le Gouvernement de la Tanzanie relatif aux services aériens', nature: 'LOI', codes: [] }).niveau, 'autre');
  assert.strictEqual(J.classer({ titre: 'LOI visant à pérenniser l\'expérimentation « territoires zéro chômeur de longue durée »', nature: 'LOI', codes: [] }).niveau, 'lire');
  assert.strictEqual(J.classer({ titre: 'Arrêté sans aucun rapport', nature: 'ARRETE', codes: [] }).niveau, 'autre');
});

test('textesDeTar et lireTexte : seuls les fichiers « texte/version » sont lus, avec titre, nature, date, codes et lien', () => {
  const t = zlib.gunzipSync(tar([{ nom: chemin('01'), xml: xml('JORFTEXT000055175001', 'DECRET', '2026-12-02', 'Décret relatif au RSA &amp; à la prime d\'activité', ['Code de l\'action sociale et des familles']) }, { nom: '20261202-212925/jorf/global/article/JORF/ARTI/00/JORFARTI000000000001.xml', xml: '<a/>' }]));
  const l = J.textesDeTar(t);
  assert.strictEqual(l.length, 1);
  const x = J.lireTexte(l[0].xml);
  assert.strictEqual(x.titre, 'Décret relatif au RSA & à la prime d\'activité'); assert.strictEqual(x.nature, 'DECRET'); assert.strictEqual(x.date, '2026-12-02');
  assert.deepStrictEqual(x.codes, ['Code de l\'action sociale et des familles']); assert.match(x.url, /^https:\/\/www\.legifrance\.gouv\.fr\//);
  assert.strictEqual(J.lireTexte('<a/>'), null);
});

test('lire : ne contacte que le serveur des données ouvertes, trie, regroupe les textes identiques et écarte les dates lointaines', async () => {
  const demandes = [];
  const index = '<a href="JORF_20261125-010101.tar.gz">x</a><a href="JORF_20261202-212925.tar.gz">y</a><a href="JORF_20260101-010101.tar.gz">trop ancienne</a>';
  const archive = tar([
    { nom: chemin('01'), xml: xml('JORFTEXT000055175001', 'DECRET', '2026-12-02', 'Décret relatif à l\'allocation d\'assurance chômage', ['Code du travail']) },
    { nom: chemin('02'), xml: xml('JORFTEXT000055175002', 'ARRETE', '2026-12-02', 'Arrêté du 30 novembre 2026 modifiant la liste des spécialités pharmaceutiques remboursables aux assurés sociaux', ['Code de la sécurité sociale']) },
    { nom: chemin('03'), xml: xml('JORFTEXT000055175003', 'ARRETE', '2026-12-02', 'Arrêté du 1er décembre 2026 modifiant la liste des spécialités pharmaceutiques remboursables aux assurés sociaux', ['Code de la sécurité sociale']) },
    { nom: chemin('04'), xml: xml('JORFTEXT000055175004', 'LOI', '2999-01-01', 'Loi ancienne', []) },
    { nom: chemin('05'), xml: xml('JORFTEXT000055175001', 'DECRET', '2026-12-02', 'Doublon de la même archive', []) }
  ]);
  const fetchFaux = (url) => {
    demandes.push(url);
    if (url === J.DOSSIER) { return Promise.resolve(new Response(index, { status: 200 })); }
    return Promise.resolve(new Response(archive, { status: 200 }));
  };
  const r = await J.lire({ jours: 7 }, { fetch: fetchFaux, aujourdhui: () => '2026-12-03' });
  assert.strictEqual(r.ok, true);
  assert.ok(demandes.every((u) => u.indexOf('https://echanges.dila.gouv.fr/OPENDATA/JORF/') === 0), demandes.join(' '));
  assert.ok(demandes.indexOf('https://echanges.dila.gouv.fr/OPENDATA/JORF/JORF_20260101-010101.tar.gz') === -1, 'l\'archive trop ancienne n\'est pas lue');
  assert.strictEqual(r.items[0].niveau, 'lire'); assert.match(r.items[0].titre, /chômage/);
  const pharma = r.items.filter((x) => /pharmaceutiques/.test(x.titre));
  assert.strictEqual(pharma.length, 1); assert.strictEqual(pharma[0].n, 2, 'deux textes identiques à la date près sont regroupés');
  assert.ok(r.items.every((x) => x.id !== 'JORFTEXT000055175004'), 'une date de 2999 n\'est pas une parution');
});

test('lire : serveur muet ou réponse d\'erreur : message clair, jamais d\'exception', async () => {
  const r = await J.lire({}, { fetch: () => Promise.reject(new Error('réseau coupé')) });
  assert.strictEqual(r.ok, false); assert.match(r.erreur, /ne répond pas/);
  const r2 = await J.lire({}, { fetch: () => Promise.resolve(new Response('', { status: 503 })) });
  assert.strictEqual(r2.ok, false);
});
