const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// « Vérifier une adresse » (consignes 953 et 954, 16/12/2026) : ouvrir le site officiel, puis répondre Oui / Non dans la page.
require('./_domStub').installerStubDom();
const B = require('../modules/boutons-communs/logique.js');
global.boutonExterneHtml = B.boutonExterneHtml;
const A = require('../data/aides.js');
const M = require('../modules/comprendre-le-cadre/index.js');

function avecTable(table, f) {
  global.AIDES_VERIFIER_ADRESSE = table;
  try { return f(); } finally { delete global.AIDES_VERIFIER_ADRESSE; }
}

test('sans table ou pour une fiche non listée : rien n\'est affiché', () => {
  assert.equal(M._comprendreLeCadreRenduVerifierAdresse('emploi-qpv-frr'), '');
  avecTable({ 'autre-fiche': ['qpv'] }, () => assert.equal(M._comprendreLeCadreRenduVerifierAdresse('emploi-qpv-frr'), ''));
  avecTable({ 'emploi-qpv-frr': ['inconnu'] }, () => assert.equal(M._comprendreLeCadreRenduVerifierAdresse('emploi-qpv-frr'), ''));
});

test('deux questions : deux cartes, deux boutons vers les sites officiels, trois réponses cachées par carte', () => {
  const html = avecTable({ x: ['qpv', 'frr'] }, () => M._comprendreLeCadreRenduVerifierAdresse('x'));
  assert.equal((html.match(/data-cadre-verif-carte=/g) || []).length, 2);
  assert.ok(html.includes('href="https://sig.ville.gouv.fr/page/174"'));
  assert.ok(html.includes('href="https://www.service-public.gouv.fr/simulateur/calcul/zonageFranceRuralitesRevitalisation"'));
  assert.equal((html.match(/data-cadre-verif-rep=/g) || []).length, 6);
  assert.equal((html.match(/data-cadre-verif-rep="[^"]+" hidden/g) || []).length, 6, 'toutes les réponses sont cachées au départ');
  assert.ok(html.includes('Vérifier une adresse'));
  assert.ok(html.includes('Votre adresse n’est jamais tapée dans cette application'));
});

test('une seule question : le titre devient « Vérifier mon adresse »', () => {
  const html = avecTable({ x: ['qpv'] }, () => M._comprendreLeCadreRenduVerifierAdresse('x'));
  assert.equal((html.match(/data-cadre-verif-carte=/g) || []).length, 1);
  assert.ok(html.includes('Vérifier mon adresse') && !html.includes('Vérifier une adresse'));
});

test('le bloc se place juste avant « Comment ça se passe », ou à la fin s\'il n\'y en a pas', () => {
  const avec = ['## En bref', '', '- Montant : 100 euros', '', '## Comment ça se passe', '', 'Une étape.', '', '## Où s\'adresser', '', 'Un guichet.'].join('\n');
  const html = avecTable({ x: ['qpv'] }, () => M._comprendreLeCadreRenduBlocsAide(avec, 'x'));
  assert.ok(html.indexOf('data-cadre-verifier-adresse') < html.indexOf('Comment ça se passe'));
  assert.ok(html.indexOf('data-cadre-verifier-adresse') > html.indexOf('En bref'));
  assert.equal((html.match(/data-cadre-verifier-adresse=/g) || []).length, 1);
  const sans = ['## En bref', '', '- Montant : 100 euros', '', '## Où s\'adresser', '', 'Un guichet.'].join('\n');
  const html2 = avecTable({ x: ['qpv'] }, () => M._comprendreLeCadreRenduBlocsAide(sans, 'x'));
  assert.equal((html2.match(/data-cadre-verifier-adresse=/g) || []).length, 1);
  assert.ok(M._comprendreLeCadreRenduBlocsAide(avec, 'autre').indexOf('data-cadre-verifier-adresse') === -1);
});

// Un faux élément suffit pour le clic : closest, querySelectorAll, attributs, classes, hidden.
function faux(attrs, enfants) {
  const a = Object.assign({}, attrs), classes = new Set();
  const e = {
    hidden: !!attrs.hidden, _enfants: enfants || [], parent: null,
    getAttribute: (n) => (n in a ? a[n] : null), setAttribute: (n, v) => { a[n] = v; },
    classList: { toggle: (c, on) => { if (on) classes.add(c); else classes.delete(c); }, contains: (c) => classes.has(c) },
    closest(sel) { let x = this; while (x) { if (x._motif && x._motif(sel)) return x; x = x.parent; } return null; },
    querySelectorAll(sel) { return this._enfants.filter((c) => c._motif(sel)); }
  };
  e._motif = (sel) => sel.startsWith('[') && sel.slice(1, -1).split('=')[0] in a;
  return e;
}

test('un clic sur une réponse montre seulement la réponse choisie de cette carte', () => {
  const b1 = faux({ 'data-cadre-verif': 'qpv:oui', 'aria-pressed': 'false' }), b2 = faux({ 'data-cadre-verif': 'qpv:non', 'aria-pressed': 'false' });
  const r1 = faux({ 'data-cadre-verif-rep': 'qpv:oui', hidden: true }), r2 = faux({ 'data-cadre-verif-rep': 'qpv:non', hidden: true });
  const autre = faux({ 'data-cadre-verif-rep': 'frr:oui', hidden: false });
  const carte = faux({ 'data-cadre-verif-carte': 'qpv' }, [b1, b2, r1, r2]);
  [b1, b2, r1, r2].forEach((x) => { x.parent = carte; });
  M._comprendreLeCadreClicVerifierAdresse({ target: b1 });
  assert.equal(r1.hidden, false); assert.equal(r2.hidden, true);
  assert.equal(b1.getAttribute('aria-pressed'), 'true'); assert.equal(b2.getAttribute('aria-pressed'), 'false');
  M._comprendreLeCadreClicVerifierAdresse({ target: b2 });
  assert.equal(r1.hidden, true); assert.equal(r2.hidden, false);
  assert.equal(b1.getAttribute('aria-pressed'), 'false'); assert.equal(b2.getAttribute('aria-pressed'), 'true');
  assert.equal(autre.hidden, false, 'une autre carte n\'est pas touchée');
  M._comprendreLeCadreClicVerifierAdresse({ target: faux({}) });
});

test('les réponses ne répètent aucun chiffre ni l\'emploi franc : les chiffres restent dans le texte de la fiche', () => {
  const html = avecTable({ x: ['qpv', 'frr'] }, () => M._comprendreLeCadreRenduVerifierAdresse('x'));
  const reponses = (html.match(/data-cadre-verif-rep="[^"]+" hidden>[\s\S]*?<\/div>/g) || []).join(' ');
  assert.ok(reponses.length > 200);
  assert.ok(!/\d/.test(reponses.replace(/data-cadre-verif-rep="[a-z]+:[a-z]+"/g, '')), 'aucun chiffre dans les réponses');
  assert.ok(!/emploi franc/i.test(html));
  assert.ok(!/[—–]/.test(html), 'aucun tiret long');
});

test('données : chaque fiche listée existe au format d\'aide, ses questions sont connues et ses sites sont dans les liens vérifiés', () => {
  const racine = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre');
  const liens = fs.readFileSync(path.join(racine, 'liens-verifies.txt'), 'utf8');
  const ids = Object.keys(A.AIDES_VERIFIER_ADRESSE);
  assert.ok(ids.length >= 1);
  ids.forEach((id) => {
    const fichier = fs.readdirSync(path.join(racine, 'contenu')).map((r) => path.join(racine, 'contenu', r, id + '.md')).filter((p) => fs.existsSync(p))[0];
    assert.ok(fichier, 'fiche introuvable : ' + id);
    assert.ok(/^## En bref[ \t]*\r?$/m.test(fs.readFileSync(fichier, 'utf8')), id + ' doit être une fiche au format d\'aide');
    A.AIDES_VERIFIER_ADRESSE[id].forEach((c) => assert.ok(['qpv', 'frr', 'qpv-activite', 'frr-activite'].includes(c), 'question inconnue : ' + c));
  });
  assert.ok(liens.includes('https://sig.ville.gouv.fr/page/174'));
  assert.ok(liens.includes('https://www.service-public.gouv.fr/simulateur/calcul/zonageFranceRuralitesRevitalisation'));
});

// Retour de Denis du 16/12/2026 : « Pour aller plus loin » doublonnait « Mots de cette page expliqués dans le Lexique ».
test('une fiche n\'affiche plus de boutons Lexique : un marqueur caché ajoute ses mots choisis à la liste du bas', () => {
  global._lexiqueTrouverFiche = (id) => ({ id, titre: id });
  try {
    const fiche = { id: 'x', rayon: 'creer', titre: 'Une fiche', corps: 'Un texte.', verifie_le: '2026-12-16', voir_aussi_lexique: ['siren-ou-siret', 'acre'], sources: [], sourcesResolues: [] };
    const html = M._comprendreLeCadreRenduFiche(fiche, false);
    assert.ok(html.includes('data-mots-page-ajout="siren-ou-siret acre" hidden'));
    assert.ok(!html.includes('data-voir-aussi-lexique'), 'plus de bouton Lexique dans la fiche');
    assert.ok(!html.includes('Pour aller plus loin'), 'sans bouton vers les chiffres, le bloc disparaît');
    assert.ok(!M._comprendreLeCadreRenduFiche(fiche, true).includes('data-mots-page-ajout'), 'pas de marqueur dans la lecture sur place');
    const avecChiffres = M._comprendreLeCadreRenduFiche(Object.assign({}, fiche, { voir_aussi_chiffres: 'Comment on est embauché ici' }), false);
    assert.ok(avecChiffres.includes('Pour aller plus loin') && avecChiffres.includes('data-voir-aussi-chiffres'), 'le bouton vers les chiffres reste');
  } finally { delete global._lexiqueTrouverFiche; }
});

// Aides à la création (16/12/2026) : pour l'ACRE, c'est l'adresse de l'activité qui compte, jamais celle du logement.
test('aides à la création : deux cartes sur l\'adresse de l\'activité, sans chiffre ni mention du logement', () => {
  assert.deepEqual(A.AIDES_VERIFIER_ADRESSE['creer-aides-a-la-creation'], ['qpv-activite', 'frr-activite']);
  const html = avecTable(A.AIDES_VERIFIER_ADRESSE, () => M._comprendreLeCadreRenduVerifierAdresse('creer-aides-a-la-creation'));
  assert.equal((html.match(/data-cadre-verif-carte=/g) || []).length, 2);
  assert.ok(html.includes('L’adresse de mon activité est-elle dans un quartier prioritaire ?'));
  assert.ok(html.includes('La commune de mon activité est-elle dans une zone rurale aidée ?'));
  assert.ok(html.includes('pas celle de votre logement') && html.includes('pas celle où vous habitez'));
  assert.ok(html.includes('href="https://sig.ville.gouv.fr/page/174"'));
  assert.ok(html.includes('href="https://www.service-public.gouv.fr/simulateur/calcul/zonageFranceRuralitesRevitalisation"'));
  const reponses = (html.match(/data-cadre-verif-rep="[^"]+" hidden>[\s\S]*?<\/div>/g) || []).join(' ');
  assert.equal((reponses.match(/data-cadre-verif-rep=/g) || []).length, 6);
  assert.ok(!/\d/.test(reponses.replace(/data-cadre-verif-rep="[^"]+"/g, '')), 'aucun chiffre dans les réponses');
  assert.ok(!/[—–]/.test(html), 'aucun tiret long');
  assert.ok(!/emploi franc|logement est/i.test(reponses));
  assert.ok(/Urssaf/.test(reponses) && !/sait la vérifier|savent la vérifier/.test(reponses), 'l\'Urssaf traite la demande, la source ne dit pas qu\'elle vérifie l\'adresse');
});
