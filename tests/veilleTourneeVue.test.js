'use strict';
// L'écran « Lire et valider la tournée » (consigne 844) : les résultats notés par la tournée, ce qui partira en ligne, les messages préparés.
const test = require('node:test');
const assert = require('node:assert');
const T = require('../outils/veilleTournee.js');
const V = require('../outils/veilleTourneeVue.js');

const AIDE = { rubrique: 'fiches', genre: 'maj', titre: 'Aide au permis', phrase: 'La limite d’âge change.', raison: 'La page officielle l’annonce.', avant: '18 ans.', apres: '17 ans.', premier: 'droits', nouveaute: 'La fiche du permis est à jour.' };
const PRIME = { rubrique: 'fiches', genre: 'neuf', titre: 'Prime de Noël', phrase: 'Qui la reçoit.', raison: 'Aucune fiche n’en parlait.', apres: 'Elle est versée en décembre.', premier: 'argent', limite: '2026-12-15' };
const LAISSE = { rubrique: 'qui', genre: 'sorti', etiquette: 'réuni', titre: 'Deux fiches garage', raison: 'La même structure.' };
const journal = () => ({ resultats: [], passages: { C: { etat: 'fait' } } });

test('noter des résultats : tout ou rien, et un titre repris remplace l’ancien', () => {
  const j = journal();
  assert.equal(T.ajouterResultats(j, [AIDE, PRIME, LAISSE]).ok, true);
  assert.equal(j.resultats.length, 3);
  assert.equal(T.ajouterResultats(j, [Object.assign({}, AIDE, { raison: 'Relu.' })]).ok, true);
  assert.equal(j.resultats.length, 3);
  assert.equal(j.resultats.filter((r) => r.titre === 'Aide au permis')[0].raison, 'Relu.');
  const avant = JSON.stringify(j.resultats);
  [{ rubrique: 'autre' }, { genre: 'x' }, { raison: '' }, { apres: '' }, { premier: 'urgent' }, { limite: '15/12/2026' }, { phrase: 'a — b' }].forEach((faux) => {
    assert.equal(T.ajouterResultats(j, [PRIME, Object.assign({}, AIDE, faux)]).ok, false, JSON.stringify(faux));
  });
  assert.equal(JSON.stringify(j.resultats), avant);
  assert.equal(T.ajouterResultats(j, []).ok, false);
});

test('l’écran : ce qui partira, ce qu’il faut lire d’abord, ce qui est pressé, ce qui n’est pas fini', () => {
  const j = journal(); T.ajouterResultats(j, [AIDE, PRIME, LAISSE]);
  const p = V.preparer(j, {}, '2026-12-13');
  assert.equal(p.publies.length, 2);
  assert.equal(p.ecartes.length, 1);
  assert.deepEqual(p.premier.map((x) => x.titre), ['Aide au permis', 'Prime de Noël']);
  assert.deepEqual(p.presse.map((x) => x.titre), ['Prime de Noël']);
  assert.equal(p.nouveautes.length, 1);
  assert.deepEqual(p.reste, ['Ce qui a changé', 'Chiffres', 'Mots du Lexique', 'Employeurs et structures', 'Liens']);
  assert.equal(V.preparer(j, { 'Prime de Noël': true }, '2026-12-13').publies.length, 1);
  assert.equal(V.preparer(j, {}, '2026-12-16').presse.length, 0);
});

test('les messages préparés disent quoi faire, avec les éléments nommés', () => {
  assert.equal(V.messageFin('2026-12-13', {}, false), '/tournee fin : j’ai validé la tournée du 13/12/2026, mets en ligne.');
  assert.equal(V.messageFin('2026-12-13', { 'Prime de Noël': true }, true), '/tournee fin : j’ai validé la tournée du 13/12/2026, mets en ligne ce qui est prêt. Sans : « Prime de Noël ».');
  const d = V.messageDemande('2026-12-13', [{ rubrique: 'fiches', etiquette: 'créé', titre: 'Prime de Noël', raison: 'Manquait.', question: 'La date ?' }]);
  assert.match(d, /ne mets rien en ligne/);
  assert.match(d, /1\. \[Fiches, créé\] « Prime de Noël »\n {3}Ta raison : Manquait\.\n {3}Ma question : La date \?/);
  assert.match(V.messageRetrait('2026-12-13', ['Prime de Noël']), /^\/tournee retirer : .*« Prime de Noël »\.$/);
  assert.match(V.messageRetrait('2026-12-13', null), /retire toute la tournée du 13\/12\/2026/);
});

test('après la mise en ligne : en ligne, retirés à part, retrait possible', () => {
  const j = journal(); T.ajouterResultats(j, [AIDE, PRIME, LAISSE]);
  assert.deepEqual(T.noterEnLigne(j, '2026-12-13', ['Prime de Noël']), { enLigne: 1, retires: 1 });
  let p = V.preparer(j, {}, '2026-12-13');
  assert.equal(p.publies.length, 0);
  assert.deepEqual(p.enLigne.map((x) => x.titre), ['Aide au permis']);
  assert.equal(p.ecartes.length, 2);
  assert.equal(V.etiquette(j.resultats.filter((r) => r.titre === 'Prime de Noël')[0]), 'retiré par vous');
  assert.equal(T.noterRetrait(j, '2026-12-14', []), 1);
  assert.equal(V.preparer(j, {}, '2026-12-14').enLigne.length, 0);
});

test('la tournée montrée est la dernière qui a des résultats ; les pages fermées sans doublon', () => {
  const a = { date: '2026-12-13', resultats: [AIDE] }, b = { date: '2026-12-20', resultats: [] };
  assert.equal(V.choisir([a, b]).date, '2026-12-13');
  assert.equal(V.choisir([b]).date, '2026-12-20');
  assert.equal(V.choisir([]), null);
  const l = V.pagesFermees({ bloques: [{ lien: 'https://x.fr/a', aRelever: 'le montant' }], aOuvrir: [{ page: 'https://x.fr/a', quoi: 'encore' }, { page: 'https://x.fr/b', quoi: 'la date' }] });
  assert.deepEqual(l, [{ page: 'https://x.fr/a', aRelever: 'le montant' }, { page: 'https://x.fr/b', aRelever: 'la date' }]);
});

test('une seule source (consigne 845) : ce qui attend vient des sas, la tournée n’ajoute que sa raison', () => {
  const j = journal(); j.date = '2026-12-12';
  assert.equal(T.ajouterResultats(j, [{ rubrique: 'qui', genre: 'neuf', titre: 'Airplum à Augignac', raison: 'Elle recrute.', cle: 'airplum-augignac' }, LAISSE, PRIME]).ok, true);
  const sas = { qui: [{ fichier: 'employeurs', ligne: { id: 'airplum-augignac', nom: 'Airplum', valeurs: { id: 'airplum-augignac', nom: 'Airplum', site: 'https://airplum.fr/' } } }], mots: [{ k: 'i1', mot: 'Mot à moi', brouillon: { titre: 'Mot à moi', corps: 'Sa définition.' } }] };
  const u = V.unir(j, sas);
  const a = u.resultats.filter((x) => x.cle === 'airplum-augignac')[0];
  assert.equal(a.raison, 'Elle recrute.');
  assert.equal(a.titre, 'Airplum');   // le titre et le texte viennent du sas
  assert.match(a.apres, /site : https:\/\/airplum\.fr\//);
  assert.equal(u.resultats.filter((x) => x.cle === 'i1')[0].raison, 'Préparé en dehors de la tournée.');
  assert.deepEqual(u.traites.map((x) => x.titre), ['Prime de Noël']);   // notée par la tournée, plus dans aucun sas : déjà réglée
  assert.equal(u.resultats.filter((x) => x.genre === 'sorti').length, 1);
  assert.equal(j.resultats.length, 3);   // le journal n’est pas modifié
  assert.equal(V.preparer(u, {}, '2026-12-13').publies.length, 2);
});

test('une seule source : ce qui doit être complété dans son sas ne part pas avec « je valide »', () => {
  const u = V.unir(null, { mots: [{ k: 'i1', brouillon: { titre: 'Un', corps: 'x' } }, { k: 'i2', brouillon: { titre: 'Deux', corps: 'y' } }], ecrans: [{ id: 'lexique', titre: 'Mots proposés', texte: 't' }, { id: 'chiffres', titre: 'Chiffres proposés', texte: 't', brut: 't' }], blocages: { 'mots:i2': ['à compléter'] } });
  const p = V.preparer(u, {}, '2026-12-13');
  assert.deepEqual(p.publies.map((x) => x.titre).sort(), ['Chiffres proposés', 'Un']);
  assert.equal(p.rubriques.reduce((n, r) => n + r.items.length, 0), 4);
});

test('une proposition d’écran se lit en entier sur place, et une note déjà rangée n’attend plus', () => {
  const brut = '[CONFRONTER periode: 4e trimestre 2026]\nsignal: Des postes en moins en 2027.\nd_ou: des fédérations\nstatut: CONFIRME\npreuve: https://www.senat.fr/x | sans date | extrait\n[/CONFRONTER]\n';
  const V = require('../outils/veilleTourneeVue.js');
  const e = V.ecransDe([{ id: 'reseau', type: 'ecran', texte: brut }, { id: 'ue', type: 'ecran', texte: 'x', range: true }, { id: 'balayage', type: 'changements' }]);
  assert.equal(e.length, 1);
  assert.match(e[0].texte, /Ce qui se dit : Des postes en moins en 2027\./);
  assert.match(e[0].texte, /Page lue : https:\/\/www\.senat\.fr\/x$/m);
  assert.doesNotMatch(e[0].texte, /CONFRONTER/);
  assert.equal(e[0].brut, brut);
});

test('la phrase de « Nouveautés » ne parle que de ce que les personnes voient', () => {
  const V = require('../outils/veilleTourneeVue.js');
  assert.equal(V.phraseNouveautes([{ rubrique: 'qui' }, { rubrique: 'chiffres', ecran: 'reseau' }]), '');
  assert.equal(V.phraseNouveautes([{ rubrique: 'fiches', nouveaute: 'La prime est confirmée.' }, { rubrique: 'mots' }]), 'La prime est confirmée.');
  assert.equal(V.phraseNouveautes([{ rubrique: 'chiffres', ecran: 'ue' }, { rubrique: 'fiches' }]), 'Une mise à jour vient d’arriver : des chiffres, des fiches.');
  assert.equal(V.phraseNouveautes([{ rubrique: 'fiches', titre: 'A' }, { rubrique: 'changements', titre: 'B' }, { rubrique: 'fiches', titre: 'C' }, { rubrique: 'fiches', titre: 'D' }]), 'À lire dans « Comprendre le cadre » : « A », « B », « C » et 1 autre.');
});
