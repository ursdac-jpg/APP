const { test } = require('node:test');
const assert = require('node:assert/strict');

// detecterCoordonneesSensibles() (data/metiers.js) est la brique partagee du
// surlignage de masquage (Bilan, Cohérence, "Créer un nouveau CV", "Préparer
// ma lettre et mon entretien"...) et, depuis le 2026-09-17, du pre-remplissage
// automatique de dossier.identite.telephone/.email dans "Co-construire ma
// lettre" (_coLettreDetecterCoordonneesDepuisCV(), meme fichier). Logique
// pure (regex uniquement), aucune dependance DOM.
const { detecterCoordonneesSensibles } = require('../data/metiers.js');

function valeurs(trouves, icone) {
  return trouves.filter(function (t) { return t.icone === icone; }).map(function (t) { return t.valeur; });
}

test('telephone : formats espace/point/tiret detectes', () => {
  const t = detecterCoordonneesSensibles('Contact : 06 12 34 56 78 ou 06.12.34.56.78 ou 06-12-34-56-78');
  assert.deepEqual(valeurs(t, '📞'), ['06 12 34 56 78', '06.12.34.56.78', '06-12-34-56-78']);
});

test('email : cas normal, suivi d\'un saut de ligne', () => {
  const t = detecterCoordonneesSensibles('Email : jean.dupont@exemple.fr\nExperience : ...');
  assert.deepEqual(valeurs(t, '📧'), ['jean.dupont@exemple.fr']);
});

// TACHE (retour utilisateur 2026-09-17, bug reel confirme) : un CV sans
// espace entre l'e-mail et le mot suivant ("...frPermis" au lieu de "...fr
// Permis") faisait avaler ce mot par l'ancienne regex ({2,} glouton, aucune
// raison de s'arreter a "fr").
// TACHE (retour utilisateur 2026-09-17, suite -- "il n'y a que le telephone
// qui est repris, pas le courriel") : le 1er correctif rejetait ENTIEREMENT
// l'e-mail dans ce cas (mieux vaut rien qu'une valeur tronquee), mais c'est
// justement le cas le plus courant (extraction PDF sans saut de ligne) --
// affine : une MAJUSCULE juste apres le TLD ("P" de "Permis") est un signal
// fiable de mot colle par accident (aucun TLD reel ne continue par une
// majuscule), donc desormais coupee correctement plutot que rejetee.
test('email : mot colle juste apres SANS espace, mais qui commence par une majuscule -> coupe correctement au TLD', () => {
  const t = detecterCoordonneesSensibles('sophie.martin@email.frPermis B, vehicule personnel');
  assert.deepEqual(valeurs(t, '📧'), ['sophie.martin@email.fr']);
});

// Le risque d'origine (tronquer un VRAI TLD plus long, non enumere) reste
// couvert : une minuscule ou un chiffre juste apres reste un signal
// ambigu (pourrait etre la suite du meme domaine) -> toujours rejete
// entierement, jamais de valeur coupee au mauvais endroit.
test('email : mot colle juste apres en minuscule -> toujours aucune detection (ambigu, jamais de valeur corrompue)', () => {
  const t = detecterCoordonneesSensibles('sophie.martin@email.frpermis, vehicule personnel');
  assert.deepEqual(valeurs(t, '📧'), []);
});

test('email : mot colle mais separe par un signe de ponctuation reste detecte correctement', () => {
  const t = detecterCoordonneesSensibles('Email: sophie.martin@email.fr, Permis B');
  assert.deepEqual(valeurs(t, '📧'), ['sophie.martin@email.fr']);
});

test('email : TLD de 4 lettres (info) toujours reconnue', () => {
  const t = detecterCoordonneesSensibles('contact@site.info et suite du texte');
  assert.deepEqual(valeurs(t, '📧'), ['contact@site.info']);
});

// TACHE (retour utilisateur 2026-09-17, "il y a l'adresse, il y a le mail,
// autant les mettre directement dans le formulaire") : code postal + ville
// -- forme quasi fixe en France (5 chiffres + nom propre), assez fiable
// pour un pre-remplissage. La rue est reperee a part (voir plus bas).
test('adresse : code postal + ville simple detectee', () => {
  const t = detecterCoordonneesSensibles('12 rue de la Paix, 75001 Paris\nTéléphone : 06 12 34 56 78');
  assert.deepEqual(valeurs(t, '📍'), ['75001 Paris']);
});

test('adresse : ville composee (trait d\'union, 2 mots capitalises) detectee entierement', () => {
  const t = detecterCoordonneesSensibles('63000 Clermont-Ferrand');
  assert.deepEqual(valeurs(t, '📍'), ['63000 Clermont-Ferrand']);
});

test('adresse : code postal invalide (00000) non detecte', () => {
  const t = detecterCoordonneesSensibles('Référence dossier 00000 Non');
  assert.deepEqual(valeurs(t, '📍'), []);
});

test('nom écrit avec des accents, courriel sans : repéré quand même', () => {
  const t = detecterCoordonneesSensibles('Karim Bensaïd\nkarim.bensaid@exemple.fr');
  assert.deepEqual(valeurs(t, '🪪'), ['Karim Bensaïd']);
});

test('nom qui commence ou finit par une lettre accentuée : repéré, jamais un morceau d’un autre mot', () => {
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('Éric Barré\neric.barre@exemple.fr'), '🪪'), ['Éric Barré']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('Frédéric Barreau\neric.barre@exemple.fr'), '🪪'), []);
});

test('rue avec numéro repérée, sans la suite de la ligne', () => {
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('12 rue des Essais, 24000 Périgueux'), '🏠'), ['12 rue des Essais']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('3 bis avenue Jean Jaurès - 24000 Périgueux'), '🏠'), ['3 bis avenue Jean Jaurès']);
});

test('pas de rue inventée dans une phrase ordinaire', () => {
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('2 cours de français\n4 places disponibles\n1 route parcourue chaque jour'), '🏠'), []);
});

test('nom en première ligne repéré, jamais un intitulé de métier', () => {
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('Julie MARTEAU\n12 rue des Essais'), '🪪'), ['Julie MARTEAU']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('MARTEAU Julie\nAide à domicile'), '🪪'), ['MARTEAU Julie']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('Agent POLYVALENT\nJulie MARTEAU'), '🪪'), []);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('AIDE À DOMICILE\nJulie MARTEAU'), '🪪'), []);
});

const { nomsDeLaPersonneDans, retirerDetection } = require('../data/metiers.js');

test('le nom deja connu de la personne est repere dans un autre document', () => {
  const texte = 'J’atteste que Mme Morel a travaillé chez nous. MOREL était à l’heure.';
  assert.deepEqual(nomsDeLaPersonneDans(texte, ['Sandrine', 'Morel', undefined, '']), ['Morel', 'MOREL']);
});

test('nom connu : mot entier et majuscule exiges', () => {
  assert.deepEqual(nomsDeLaPersonneDans('Une robe rose chez Morellet.', ['rose', 'morel']), []);
  assert.equal(retirerDetection('Ali travaillait au rayon Alimentation.', { icone: '🪪', valeur: 'Ali' }), ' travaillait au rayon Alimentation.');
});

test('nom connu : pas de pastille en double quand il est deja repere avec le prenom', () => {
  const texte = 'Sandrine MOREL\nEmployée libre-service';
  assert.deepEqual(nomsDeLaPersonneDans(texte, ['Sandrine', 'Morel']), []);
});

test('numéros d’identification : repérés et proposés au retrait', () => {
  const d = detecterCoordonneesSensibles('Attestation. N° de sécurité sociale : 2 85 05 24 123 456 78. Embauche du 01/02/2021 au 30/06/2025.');
  assert.deepEqual(d.filter((x) => x.icone === '🔢').map((x) => x.valeur), ['2 85 05 24 123 456 78']);
});

test('adresse : « Ville, 87000 » repérée, et le mot d’à côté jamais pris pour une ville', () => {
  const t = detecterCoordonneesSensibles('Camille MARTIN 06.12.34.56.78 Limoges, 87000 Permis de conduire');
  assert.deepEqual(valeurs(t, '📍'), ['Limoges, 87000']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('87000 Permis B'), '📍'), []);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('Saint-Junien, 87200'), '📍'), ['Saint-Junien, 87200']);
  assert.deepEqual(valeurs(detecterCoordonneesSensibles('87000 Limoges'), '📍'), ['87000 Limoges']);
});
