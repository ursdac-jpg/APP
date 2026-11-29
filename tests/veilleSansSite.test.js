'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../outils/veilleSansSite.js');

test('suggestion : crèche, permanence, service social, petite structure, petit commerce ; jamais une enseigne ni une structure ordinaire', () => {
  assert.ok(/crèche/.test(S.suggestion('lieux', { type: 'petite-enfance', nom: 'Multi-accueil Les Lutins' })));
  assert.ok(/crèche/.test(S.suggestion('lieux', { type: 'soutien-aux-familles', nom: 'Micro-crèche Les Petits Pas' })));
  assert.ok(/permanence/.test(S.suggestion('lieux', { type: 'acces-au-droit', nom: 'Permanence juridique de Nontron' })));
  assert.ok(/service social/.test(S.suggestion('lieux', { type: 'service-social-secteur', nom: 'Maison des solidarités' })));
  assert.ok(/petite structure/.test(S.suggestion('lieux', { type: 'handicap', nom: 'Association X', source: 'Petite structure ; relevé' })));
  assert.strictEqual(S.suggestion('lieux', { type: 'france-travail', nom: 'France Travail Bergerac' }), '');
  assert.ok(/proximité/.test(S.suggestion('employeurs', { nature: 'local', secteur: 'artisanat-bouche', nom: 'Boulangerie' })));
  assert.strictEqual(S.suggestion('employeurs', { nature: 'enseigne', secteur: 'commerce-vente', nom: 'Lidl' }), '');
  assert.strictEqual(S.suggestion('employeurs', { nature: 'local', secteur: 'industrie', nom: 'Usine' }), '');
});

test('appliquer : écrit, remplace, refuse une fiche inconnue ou une action inconnue', () => {
  const ids = { lieux: ['creche-a'], employeurs: ['boulangerie-b'] };
  const r = S.appliquer('', [{ op: 'normal', registre: 'lieux', id: 'creche-a' }, { op: 'a-chercher', registre: 'employeurs', id: 'boulangerie-b' }], '2026-11-29', ids);
  assert.ok(r.ok);
  assert.deepStrictEqual(r.resume, { normal: 1, aChercher: 1 });
  assert.ok(/lieux \| creche-a \| 2026-11-29 \| normal/.test(r.texte));
  const r2 = S.appliquer(r.texte, [{ op: 'a-chercher', registre: 'lieux', id: 'creche-a' }], '2026-12-01', ids);
  assert.strictEqual(S.lire(r2.texte).lignes.length, 2, 'la décision est remplacée, pas ajoutée');
  assert.ok(/lieux \| creche-a \| 2026-12-01 \| a-chercher/.test(r2.texte));
  assert.strictEqual(S.appliquer('', [{ op: 'normal', registre: 'lieux', id: 'inconnue' }], '2026-11-29', ids).ok, false);
  assert.strictEqual(S.appliquer('', [{ op: 'effacer', registre: 'lieux', id: 'creche-a' }], '2026-11-29', ids).ok, false);
  assert.strictEqual(S.lire('lieux | x | 2026-11-29').ok, false, 'une ligne illisible est une erreur');
});

test('annoter : seulement les fiches sans site ; la décision tombe au bout de douze mois', () => {
  const texte = 'lieux | creche-a | 2025-12-01 | normal\nlieux | creche-b | 2024-01-01 | normal\n';
  const lignes = [{ id: 'creche-a', valeurs: { type: 'petite-enfance', nom: 'Crèche A' } }, { id: 'creche-b', valeurs: { type: 'petite-enfance', nom: 'Crèche B' } }, { id: 'avec-site', valeurs: { nom: 'X', site: 'https://x.fr' } }];
  S.annoter('lieux', lignes, texte, '2026-11-29');
  assert.strictEqual(lignes[0].sansSite.decision, 'normal');
  assert.strictEqual(lignes[1].sansSite.decision, '', 'décision de plus de douze mois : redevient une suggestion');
  assert.ok(lignes[1].sansSite.suggestion);
  assert.strictEqual(lignes[2].sansSite, undefined);
});
