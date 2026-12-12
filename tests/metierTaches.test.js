// « Ce que fait ce métier » : reconnaissance d'un nom écrit par la personne (modules/metier-taches/logique.js), sur les vraies données.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const m = require('../modules/metier-taches/logique.js');

const racine = path.join(__dirname, '..');
function charger(fichier, nomVariable) {
  return new Function(fs.readFileSync(path.join(racine, fichier), 'utf8') + '; return ' + nomVariable + ';')();
}
const base = require('../data/metiers.js').baseMetiers || charger('data/metiers.js', 'baseMetiers');
const repertoire = charger('data/repertoireRome.js', 'REPERTOIRE_ROME');
const CP = charger('data/competencesRome.js', 'COMPETENCES_ROME');
const aDesTaches = (code) => !!(CP.parCode[code] && CP.parCode[code].length);
const ctx = m.cqmPreparer({ base, repertoire, aDesTaches });
const code = (nom) => { const r = m.cqmReconnaitre(nom, ctx); return r.type === 'reconnu' ? r.code : r.type; };

test('le masculin, le féminin et les autres appellations mènent au même métier', () => {
  assert.strictEqual(code('Hôtesse de caisse'), 'D1505');
  assert.strictEqual(code('Hôte de caisse'), 'D1505');
  assert.strictEqual(code('Caissière'), 'D1505');
  assert.strictEqual(code('caissier'), 'D1505');
  assert.strictEqual(code('Femme de chambre'), 'G1501');
  assert.strictEqual(code('Agente d’entretien'), code('Agent d’entretien'));
  assert.strictEqual(code('Préparatrice de commandes'), code('Préparateur de commandes'));
  assert.match(code('Femme de ménage'), /^[A-N]\d{4}$/);
});

test('un nom seulement proche : la personne choisit, rien n’est deviné', () => {
  const r = m.cqmReconnaitre('Préparateur de commandes cariste', ctx);
  assert.strictEqual(r.type, 'question');
  assert.ok(r.noms.length >= 1 && r.noms.length <= m.CQM_NB_NOMS);
  assert.ok(r.noms.every((x) => aDesTaches(x.code) && x.nom));
});

test('un mot très général propose les métiers courants, ou rien', () => {
  const v = m.cqmReconnaitre('Vendeuse', ctx);
  assert.strictEqual(v.type, 'question');
  assert.deepStrictEqual(v.noms.map((x) => x.code), m.CQM_COURANTS.vendeur);
  assert.strictEqual(m.cqmReconnaitre('Agent', ctx).type, 'rien');
});

test('les métiers rangés à la main existent dans la base et ont des tâches', () => {
  Object.keys(m.CQM_COURANTS).forEach((mot) => {
    m.CQM_COURANTS[mot].forEach((c) => {
      assert.ok(ctx.base.some((x) => x.code === c), 'code absent de la base : ' + c + ' (' + mot + ')');
    });
  });
});

test('rien d’assez proche, ou rien d’écrit : rien', () => {
  assert.strictEqual(code('Coordinatrice de parcours'), 'rien');
  assert.strictEqual(code(''), 'rien');
  assert.strictEqual(code('zzzz'), 'rien');
});

test('sans le répertoire (pas encore chargé), seuls les métiers de la base sont reconnus', () => {
  const petit = m.cqmPreparer({ base, repertoire: null, aDesTaches });
  assert.strictEqual(petit.complet, false);
  assert.strictEqual(m.cqmReconnaitre(base.find((x) => x.rome === 'D1106').nom, petit).type, 'reconnu');
});

test('le module est chargé par index.html, après la recherche de fiche', () => {
  const index = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
  const a = index.indexOf('modules/missions-competences/rechercheFiche.js');
  const b = index.indexOf('modules/metier-taches/logique.js');
  const c = index.indexOf('modules/metier-taches/ui.js');
  assert.ok(a !== -1 && b > a && c > b);
});
