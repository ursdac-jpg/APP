'use strict';
// Une fiche déposée avec une ligne « delai: » ou « date_limite: » la garde une fois versée dans le sas.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../outils/veilleFichesSas.js');
const F = require('../outils/veilleFiche.js');

const texte = fs.readFileSync(path.join(__dirname, '..', 'modules/comprendre-le-cadre/contenu/juridique/juridique-inscription-listes-electorales.md'), 'utf8');

test('une mise à jour ajoute une date limite sans perdre celles de la fiche', () => {
  const lignes = F.champs(F.lire(texte)).date_limite.concat(['2030-01-01 | Essai | Essai']);
  const r = F.appliquerModification(texte, { changements: { date_limite: lignes }, revision: 'essai', datation: 'garder' }, { aujourdhui: '2026-12-26', sourcesConnues: null, lexiqueIds: null });
  assert.ok(r.ok, r.erreur);
  assert.deepStrictEqual(F.champs(F.lire(r.texte)).date_limite, lignes);
});

test('les blocs [FICHE] gardent delai et date_limite', () => {
  const bloc = '[FICHE]\nid: essai-fiche\nrayon: budget\ntitre: Essai\ndelai:\n  - Thème | 2 jours | Situation | Résumé | Le fait\ndate_limite:\n  - 2030-01-01 | Situation | Résumé\ntexte:\nBonjour.\n[/FICHE]';
  const lu = S.lireReponse(bloc, { rayon: 'budget', trouverFiche: () => null, aujourdhui: '2026-12-26' });
  assert.deepStrictEqual(lu.items[0].champs.delai, ['Thème | 2 jours | Situation | Résumé | Le fait']);
  assert.deepStrictEqual(lu.items[0].champs.date_limite, ['2030-01-01 | Situation | Résumé']);
});
