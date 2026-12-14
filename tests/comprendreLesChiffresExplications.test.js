// Consigne 850 : chaque fiche « Chiffres » explique son chiffre (second niveau de lecture), pour chaque territoire, avec les données réelles du dépôt.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
require('./_domStub').installerStubDom();
const M = require('../modules/comprendre-les-chiffres/index.js');

const racine = path.join(__dirname, '..', 'modules', 'comprendre-les-chiffres');
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8');
const mois = fs.readdirSync(path.join(racine, 'contenu')).filter((n) => /^\d{4}-\d{2}\.md$/.test(n)).sort().pop();
const sources = {
  digest: M._comprendreLesChiffresParserDigest(lire('contenu/' + mois)),
  smic: JSON.parse(lire('donnees/smic-inflation.json')),
  bmo: JSON.parse(lire('donnees/bmo-metiers.json')),
  salaires: M._comprendreLesChiffresParserFiches(lire('contenu/salaires-france-insee.md'))
};
// Le jour de la vérification des données : les fiches datées ne disparaissent pas avec le temps du test.
const fiches = M.comprendreLesChiffresConstruireFiches(sources, '2026-12-13');

test('Chaque fiche « Chiffres » explique son chiffre, pour chaque territoire', () => {
  assert.ok(fiches.length >= 8, 'fiches construites : ' + fiches.length);
  fiches.forEach((f) => Object.keys(f.par).forEach((t) => {
    const p = f.par[t];
    assert.ok(p.plus && p.plus.length >= 2, f.id + ' / ' + t + ' : explication manquante');
    const texte = p.plus.join(' ');
    assert.ok(!/[—–]|\bIA\b|undefined|NaN|null|\[object/.test(texte), f.id + ' / ' + t + ' : ' + texte);
  }));
});

test('Une baisse de l’inflation n’est jamais présentée comme une baisse des prix', () => {
  const sm = JSON.parse(JSON.stringify(sources.smic));
  sm.inflation.dernier.sur_un_an = 1; sm.inflation.precedent = { mois: '2026-10', sur_un_an: 2 };
  const f = M.comprendreLesChiffresConstruireFiches({ smic: sm }, '2026-12-13').filter((x) => x.id === 'inflation')[0];
  assert.match(f.par.tous.plus.join(' '), /ils ne baissent pas/);
});
