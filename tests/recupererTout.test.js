const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const R = require('../scripts/importFranceTravail/recupererTout.js');

test('récupération complète : répète à blanc, passe une série vide, reprend sans redemander', async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-tout-'));
  const fichierCle = path.join(dossier, 'cle.txt');
  fs.writeFileSync(fichierCle, 'identifiant=PAR_factice\ncle=factice\n');
  const appels = [];
  const appel = async (url) => {
    if (url.includes('access_token')) { return { status: 200, text: async () => '{"access_token":"x"}' }; }
    appels.push(url);
    const vide = url.includes('stat-population-active');
    return { status: vide ? 204 : 200, headers: { get: () => null }, text: async () => (vide ? '' : '{"liste":[{"valeur":1,"datMaj":"x"}]}') };
  };
  const series = R.SERIES.filter((s) => ['retour_metier', 'population_active'].includes(s.nom));
  const options = { dossier, fichierCle, appel, pause: 0, patience: 0, codes: ['J1501', 'G1602'], series, ecrire: () => {} };
  assert.strictEqual(await R.toutRecuperer(options), true);
  const lignes = fs.readFileSync(path.join(dossier, 'retour_metier.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.strictEqual(lignes.length, 8, '2 métiers sur 4 territoires');
  assert.ok(!JSON.stringify(lignes).includes('datMaj'));
  assert.ok(fs.existsSync(path.join(dossier, 'population_active.rien.txt')));
  assert.ok(fs.readFileSync(path.join(dossier, 'termine.txt'), 'utf8').includes('population_active : rien'));
  const avant = appels.length;
  await R.toutRecuperer(options);
  assert.strictEqual(fs.readFileSync(path.join(dossier, 'retour_metier.jsonl'), 'utf8').trim().split('\n').length, 8);
  assert.ok(appels.length - avant < avant, 'au second lancement, seuls les essais sont refaits');
  fs.rmSync(dossier, { recursive: true, force: true });
});

test('récupération complète : les demandes sont bien formées', () => {
  const s = R.SERIES.find((x) => x.nom === 'salaires_territoire');
  assert.strictEqual(R.demande(s, {}, ['DEP', '24'], '-').chemin, '/indicateur/salaire-rome-fap/DEP/24');
  assert.strictEqual(R.activites('NAF88').every((c) => /^\d{2}$/.test(c)), true);
  R.SERIES.forEach((x) => assert.ok(R.API[x.api], x.nom));
});
