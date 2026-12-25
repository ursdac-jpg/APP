const test = require('node:test');
const assert = require('node:assert');
const { filetEcarterSavoirs, filetDurees, filetAccordsMasculins } = require('../modules/cv-core/filetInventions.js');

const SAVOIRS = ['Notions d’anatomie', 'Premiers secours', 'Hygiène'];
const PREUVES = ['PSC1 Premiers secours', 'Nettoyer les locaux en respectant les règles d’hygiène'];

test('un savoir du métier non montré est écarté, même reformulé avec un savoir montré', () => {
  const r = filetEcarterSavoirs(['Notions d’anatomie et de premiers secours', 'Préparation des repas'], SAVOIRS, PREUVES);
  assert.deepStrictEqual(r.ecartes, ['Notions d’anatomie et de premiers secours']);
  assert.deepStrictEqual(r.gardes, ['Préparation des repas']);
});

test('un savoir que le parcours montre reste', () => {
  const r = filetEcarterSavoirs(['Premiers secours (PSC1)', 'Connaissance des règles d’hygiène'], SAVOIRS, PREUVES);
  assert.strictEqual(r.ecartes.length, 0);
});

test('un savoir écrit sous forme de verbe dans les missions compte comme montré', () => {
  const preuves = ['Encaisser les achats', 'Nettoyer le matériel', 'J’ai rangé la réserve', 'Accueillir les clients'];
  const savoirs = ['Encaissement', 'Techniques de nettoyage', 'Rangement', 'Accueil', 'Soudage'];
  const r = filetEcarterSavoirs(['Encaissement', 'Nettoyage des locaux', 'Rangement de la réserve', 'Accueil des clients', 'Soudage'], savoirs, preuves);
  assert.deepStrictEqual(r.ecartes, ['Soudage']);
});

test('le premier mot d’une ligne de mission est lu, même reçu en JSON', () => {
  const preuves = [JSON.stringify([{ missions: 'Accueillir les clients\nEncaisser les achats' }])];
  const r = filetEcarterSavoirs(['Encaissement'], ['Encaissement'], preuves);
  assert.strictEqual(r.ecartes.length, 0);
});

test('les éléments sous forme d’objet sont lus par la fonction fournie', () => {
  const r = filetEcarterSavoirs([{ competence: 'Anatomie' }], SAVOIRS, PREUVES, (c) => c.competence);
  assert.strictEqual(r.ecartes.length, 1);
});

test('sans savoir ajouté par le métier, rien n’est retiré', () => {
  assert.strictEqual(filetEcarterSavoirs(['Anatomie'], [], PREUVES).gardes.length, 1);
});

test('les durées écrites sont relevées une seule fois', () => {
  assert.deepStrictEqual(filetDurees(['Cinq années d’expérience à domicile.', 'Depuis 6 ans.', 'cinq années d’expérience']),
    ['Cinq années d’expérience', '6 ans']);
});

test('un âge ou un projet n’est pas une durée d’expérience', () => {
  assert.deepStrictEqual(filetDurees(['Garde d’enfants de 3 ans', 'de 0 à 6 ans', 'dans deux ans', 'des personnes âgées de 80 ans', 'Des quartiers de Périgueux']), []);
});

test('accords au masculin à la première personne repérés, les autres non', () => {
  assert.deepStrictEqual(filetAccordsMasculins('Ce poste m’a amené à écouter. Je suis motivé. Habitué au rythme.'), ['m’a amené', 'Je suis motivé', 'Habitué']);
  assert.deepStrictEqual(filetAccordsMasculins('Cela m’a amenée là. Je suis motivée. Habituée au rythme. Je suis disponible. Je suis motivé(e).'), []);
  assert.deepStrictEqual(filetAccordsMasculins('Le candidat est motivé et il a été formé.'), []);
});

test('une durée que la personne a écrite n’est pas signalée', () => {
  assert.deepStrictEqual(filetDurees(['Forte de cinq ans d’expérience.'], ['J’ai cinq ans d’expérience en crèche']), []);
});
