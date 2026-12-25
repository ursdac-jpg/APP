const test = require('node:test');
const assert = require('node:assert/strict');
const { baseMetiers, rechercherMetiers } = require('../data/metiers.js');

const metier = (id) => baseMetiers.find((m) => m.id === id);

test('fiches écrites à la main : les métiers de la terre cultivent, ils ne « construisent » pas', () => {
  ['vigneron', 'arboriculteur', 'chef_de_culture', 'apiculteur', 'ouvrier_agricole', 'conducteur_engins_agricoles'].forEach((id) => {
    assert.ok(!metier(id).actions.includes('construire'), id);
  });
  ['vigneron', 'arboriculteur', 'chef_de_culture', 'ouvrier_agricole', 'conducteur_engins_agricoles'].forEach((id) => {
    assert.ok(metier(id).actions.includes('cultiver_entretenir_plantes'), id);
  });
});

test('fiches écrites à la main : les soins aux animaux ne sont pas des soins à des patients', () => {
  ['veterinaire', 'auxiliaire_veterinaire'].forEach((id) => {
    assert.ok(!metier(id).activites.includes('patients'), id);
    assert.ok(metier(id).activites.includes('soins_veterinaires'), id);
  });
  ['agent_animalier', 'toiletteur_animalier'].forEach((id) => assert.ok(metier(id).activites.includes('animaux_compagnie'), id));
  assert.ok(metier('agent_equestre').activites.includes('chevaux'));
  assert.ok(metier('apiculteur').activites.includes('abeilles'));
});

test('fiches écrites à la main : les soignants travaillent avec des patients', () => {
  ['infirmier', 'aide_soignant', 'ash', 'ambulancier', 'secretaire_medicale'].forEach((id) => assert.ok(metier(id).activites.includes('patients'), id));
});

test('choisir les abeilles ou le travail de la vigne mène bien à ces métiers', () => {
  const noms = (p) => rechercherMetiers(p, 5).map((m) => m.id);
  assert.ok(noms({ activites: ['abeilles'], actions: ['soigner'] }).includes('apiculteur'));
  assert.ok(noms({ actions: ['cultiver_entretenir_plantes', 'utiliser_machines_outils'], activites: ['vegetaux', 'vehicules'], environnement: ['exploitation_agricole'] }).includes('vigneron'));
});

test('raisons d’un classement : des phrases françaises, jamais un identifiant ni un mot sans accent', () => {
  const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), ctx = {};
  vm.createContext(ctx);
  ['actionsProfessionnelles', 'personnesMaterielsLieux', 'environnementsTravail'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', f + '.js'), 'utf8') + ';', ctx));
  const c = vm.runInContext('({ a: CATALOGUE_ACTIONS_PRO, p: CATALOGUE_PERSONNES_MATERIELS_LIEUX, l: CATALOGUE_ENVIRONNEMENTS_TRAVAIL })', ctx);
  const ids = (cat) => cat.reduce((l, g) => l.concat(g.items.map((i) => i.id)), []);
  const vues = [];
  rechercherMetiers({ actions: ids(c.a), activites: ids(c.p), environnement: ids(c.l) }, 2000).forEach((m) => vues.push(...m.raisons));
  assert.ok(vues.length > 500);
  vues.forEach((r) => assert.ok(!/_|travailler (aliments|familles|patients|outils|vehicules)\b|\b(creer|reagir|reparer|rediger|sante|securite|hotel|medias|exterieur)\b/.test(r), r));
});

test('niveau d’accès : des années « après le baccalauréat » ne font pas un accès au Bac', () => {
  const { niveauDepuisTexte } = require('../scripts/importRome/niveauxAcces.js');
  assert.equal(niveauDepuisTexte('Diplôme d’État de docteur en médecine. Il faut environ 11 ans d’études après le baccalauréat.'), 8);
  assert.equal(niveauDepuisTexte('Accessible avec un baccalauréat professionnel.'), 4);
  assert.equal(niveauDepuisTexte('Une formation de 2 ans après le Bac +3.'), 6);
  const { niveauAccesMetier } = require('../data/metiers.js');
  assert.equal(niveauAccesMetier(baseMetiers.find((m) => m.rome === 'J1142')), 8);
});
