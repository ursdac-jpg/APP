// Arnaques et délais (consigne 1128) : une seule liste de sites, montrée en bas des deux pages, demandée par les deux cartes de l'outil et exigée par la tournée.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const racine = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(racine, p), 'utf8');
const { SITES_DELAIS_ARNAQUES } = require('../data/sourcesDelaisArnaques.js');
const tournee = require('../outils/veilleTournee.js');
const retours = require('../outils/veilleRetours.js');

test('chaque site a un nom, une adresse https et dit ce qu’on y trouve, sans doublon dans sa liste', () => {
  ['arnaques', 'delais', 'chiffres'].forEach((cle) => {
    const liste = SITES_DELAIS_ARNAQUES[cle];
    assert.ok(liste.filter((s) => !s.aussi).length >= 5, cle);
    liste.forEach((s) => assert.ok(s.nom && /^https:\/\/\S+$/.test(s.url) && s.quoi, cle + ' : ' + s.nom));
    assert.strictEqual(new Set(liste.map((s) => s.url)).size, liste.length, 'doublon : ' + cle);
  });
});

test('les deux pages, dans le module et dans Nouveautés, montrent « Où aller lire »', () => {
  const cadre = lire('modules/comprendre-le-cadre/index.js');
  assert.ok(cadre.includes("_comprendreLeCadreRenduOuLire('delais')") && cadre.includes("_comprendreLeCadreRenduOuLire('arnaques')"));
  assert.ok(lire('modules/nouveautes/pourNeRienRater.js').includes('comprendreLeCadreRenduOuLire(cle)'));
  assert.ok(lire('index.html').includes('data/sourcesDelaisArnaques.js'));
  assert.ok(lire('modules/nouveautes/index.js').includes("comprendreLeCadreRenduOuLire('chiffres')"));
});

test('la tournée demande de lire chaque site montré, pour les arnaques comme pour les délais', () => {
  ['arnaques', 'delais'].forEach((cle) => {
    const attendus = SITES_DELAIS_ARNAQUES[cle].filter((s) => !s.aussi).map((s) => s.url);
    assert.deepStrictEqual(tournee.manque(racine, { controles: [] }, 'C.' + cle), attendus);
    const lus = { controles: attendus.map((page) => ({ page })) };
    assert.deepStrictEqual(tournee.manque(racine, lus, 'C.' + cle), []);
  });
});

test('l’outil a une carte et un message pour chacun, avec la même liste', () => {
  const html = lire('outils/veille.html');
  ['arnaques', 'delais'].forEach((id) => assert.ok(html.includes("{ id: '" + id + "', icone:") && html.includes("l.push({ id: '" + id + "'"), id));
  assert.ok(html.includes("alertesSites('arnaques')") && html.includes("alertesSites('delais')"));
  const base = JSON.parse(/window\.BASE_VEILLE = (\{[\s\S]*\});/.exec(lire('outils/base_fiches.js'))[1]);
  assert.deepStrictEqual(base.alertes.sites, SITES_DELAIS_ARNAQUES);
  assert.ok(retours.creerRetours && lire('outils/veilleRetours.js').includes('|delais|'));
});
