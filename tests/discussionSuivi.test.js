// Garde (consignes 866 et 867, 13/12/2026) : un sujet « En discussion » dit quand il sera revérifié, un sujet « Abandonné » dit pourquoi.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const dossier = path.join(__dirname, '..', 'modules', 'comprendre-le-cadre', 'contenu', 'balayage');

function cartes() {
  const out = [];
  fs.readdirSync(dossier).filter((n) => /^\d{4}-\d{2}\.md$/.test(n)).forEach((nom) => {
    fs.readFileSync(path.join(dossier, nom), 'utf8').replace(/\r\n/g, '\n').split(/^(?=##+ )/m)
      .filter((b) => b.startsWith('### ')).forEach((b) => out.push({ titre: b.split('\n')[0].slice(4), texte: b }));
  });
  return out;
}

test('Chaque sujet « En discussion » a sa date de retour', () => {
  const sans = cartes().filter((c) => /^Statut\s*:\s*en discussion/m.test(c.texte) && !/^Revoir le : \d{4}-\d{2}-\d{2}$/m.test(c.texte));
  assert.deepStrictEqual(sans.map((c) => c.titre), []);
});

test('Chaque sujet « Abandonné » explique pourquoi et par qui', () => {
  const sans = cartes().filter((c) => /^Statut\s*:\s*abandonné/m.test(c.texte) && !/^Détail : # .*(Pourquoi|abandonn)/mi.test(c.texte));
  assert.deepStrictEqual(sans.map((c) => c.titre), []);
});

require('./_domStub').installerStubDom();

test('Une fiche abandonnée reste lisible, avec sa marque et son explication (consigne 873)', () => {
  const cadre = require('../modules/comprendre-le-cadre/index.js');
  const f = cadre._comprendreLeCadreParserFiche(['---', 'id: essai', 'rayon: emploi', 'titre: "Aide d\'essai"', 'statut: abandonne',
    'abandonne_le: 2026-01-01', 'abandon_explication: "Elle a duré deux ans et n\'a pas de remplacement."', '---', 'Le texte d\'origine reste.'].join('\n'));
  const html = cadre._comprendreLeCadreBandeauAbandon(f);
  assert.match(html, /Abandonné depuis le/);
  assert.match(html, /pas de remplacement/);
  assert.match(f.corps, /Le texte d.origine reste/);
});

test('Aucune fiche abandonnée sans date ni explication', () => {
  const contenu = path.join(dossier, '..');
  const sans = [];
  fs.readdirSync(contenu).filter((r) => fs.statSync(path.join(contenu, r)).isDirectory()).forEach((r) => {
    fs.readdirSync(path.join(contenu, r)).filter((n) => n.endsWith('.md')).forEach((n) => {
      const t = fs.readFileSync(path.join(contenu, r, n), 'utf8');
      if (/^statut: abandonne/m.test(t) && !(/^abandonne_le: \d{4}-\d{2}-\d{2}/m.test(t) && /^abandon_explication: ./m.test(t))) { sans.push(n); }
    });
  });
  assert.deepStrictEqual(sans, []);
});

test('Une carte « En discussion » versée par le sas porte sa date de retour (sinon rien ne se publie)', () => {
  const changements = require('../outils/veilleChangements.js');
  const base = { mois: '2026-12', domaine: 'Essai', intitule: 'Sujet d\'essai', nature: 'projet de loi, pas encore adopté', en_vigueur: 'sans objet',
    concerne: 'Essai', ce_qui_change: 'Essai.', source_titre: 'Essai', source_url: 'https://www.senat.fr/essai' };
  const ecrire = (v) => changements.integrerDansDigest('', v, '2026-12-13');
  const texte = (r) => (typeof r === 'string' ? r : (r.texte || ''));
  assert.match(texte(ecrire(Object.assign({ detail: '# Où cela en est ¶ Nous revérifierons le 19 décembre 2026.' }, base))), /^Revoir le : 2026-12-19$/m);
  assert.match(texte(ecrire(base)), /^Revoir le : 2026-12-20$/m);
});
