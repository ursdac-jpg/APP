// Brique « Décrire ma situation » (consigne 938) : cinq questions à choix, message pour l'assistant en ligne, aucune donnée interdite demandée.
const test = require('node:test');
const assert = require('node:assert/strict');
// Les thèmes de « Ce qui me concerne » sont les situations de la page (data/aides.js), lues comme dans le navigateur.
global.AIDES_ENTONNOIR = require('../data/aides.js').AIDES_ENTONNOIR;
const S = require('../modules/les-aides/situation.js');

const QUESTIONS = S.LES_AIDES_SITUATION_QUESTIONS;
const SOCLE = 'Nous sommes le 15 décembre 2026. Recherche web obligatoire.';

test('treize questions à choix en trois groupes, plus « Ce que je voudrais savoir », codes distincts', () => {
  assert.deepEqual(QUESTIONS.map(q => q.id), ['themes', 'activite', 'recu', 'foyer', 'enfants', 'logement', 'france', 'diplome', 'handiqui', 'handireco', 'deplacements', 'argent', 'urgence', 'savoir']);
  for (const q of QUESTIONS) {
    const codes = S.lesAidesSituationChoixDe(q).map(c => c[0]);
    assert.equal(new Set(codes).size, codes.length, 'code en double dans ' + q.id);
    assert.ok(!codes.includes(S.LES_AIDES_SITUATION_NON), 'le code « ne pas répondre » est ajouté par l\'écran');
    if (q.demande) { for (const c of q.choix) { assert.ok(c[2] && !/[—–]/.test(c[2]), 'phrase de demande de ' + c[0]); } }
    if (q.groupe) { assert.ok(S.LES_AIDES_SITUATION_GROUPES[q.groupe], 'groupe inconnu de ' + q.id); }
  }
});

test('aucune question ne demande une donnée qui identifie la personne', () => {
  // Titres et réponses proposés (pas les phrases de demande à l'assistant : « m'adresser » n'est pas une adresse).
  const tout = QUESTIONS.map(q => q.titre + ' ' + q.choix.map(c => c[1]).join(' ')).join(' ').toLowerCase();
  for (const interdit of ['nom de famille', 'prénom', 'sécurité sociale', 'carte bancaire', 'iban', 'adresse']) {
    assert.ok(!tout.includes(interdit), interdit);
  }
});

test('le message reprend le socle, les réponses, les chiffres et le récit, puis demande des questions et des étapes', () => {
  const m = S.lesAidesSituationMessage(SOCLE, {
    choix: ['Mes situations sur la page Les aides : Jeunes.', 'Mon département : la Dordogne.'],
    reponses: { activite: ['partiel'], recu: ['rsa', 'activite'], foyer: ['seul'] },
    chiffres: '900 euros par mois, 20 heures par semaine', texte: 'Je voudrais cumuler.'
  });
  assert.ok(m.startsWith(SOCLE));
  assert.ok(m.includes('Je cherche des aides en France. Voici ma situation.'));
  assert.ok(m.includes('Mon département : la Dordogne.'));
  assert.ok(m.includes('Ce que je fais en ce moment : je travaille à temps partiel.'));
  assert.ok(m.includes('Ce que je reçois déjà : le RSA, la prime d’activité.'));
  assert.ok(m.includes('Mon foyer : je vis seul·e.'));
  assert.ok(m.includes('Mes revenus et mon temps de travail : 900 euros par mois, 20 heures par semaine.'));
  assert.ok(m.includes('Je décris ma situation ainsi : « Je voudrais cumuler. »'));
  assert.ok(m.includes('si elles se cumulent ou non'));
  assert.ok(m.includes('pose-moi tes questions avant de conclure'));
  assert.ok(m.includes('pas à pas'));
  assert.ok(m.includes('le lien de la source officielle et la date'));
  assert.ok(m.includes('Tiens compte de mes réponses pour la suite de notre conversation'));
  assert.ok(!/IA\b/.test(m), 'jamais le mot IA');
  assert.ok(!/[—–]/.test(m), 'jamais de tiret long');
});

test('« Je préfère ne pas répondre » et les questions vides n\'écrivent rien', () => {
  const m = S.lesAidesSituationMessage('', { reponses: { activite: ['non'], logement: [] }, texte: '  ' });
  assert.ok(!m.includes('Ce que je fais'));
  assert.ok(!m.includes('Mon logement'));
  assert.ok(!m.includes('Je décris ma situation ainsi'));
});

test('dans une fiche, le message nomme l\'aide', () => {
  const m = S.lesAidesSituationMessage(SOCLE, { aide: 'Prime d\'activité', texte: 'Puis-je la cumuler avec un temps partiel ?' });
  assert.ok(m.includes('Je cherche des informations sur une aide en France.'));
  assert.ok(m.includes('L’aide qui m’intéresse : « Prime d\'activité ».'));
});

test('un message sans aucune donnée est refusé, une seule réponse suffit', () => {
  assert.equal(S.lesAidesSituationAQuelqueChose({ rep: {}, texte: '', chiffres: '' }, []), false);
  assert.equal(S.lesAidesSituationAQuelqueChose({ rep: { foyer: ['non'] } }, []), false);
  assert.equal(S.lesAidesSituationAQuelqueChose({ rep: { foyer: ['seul'] } }, []), true);
  assert.equal(S.lesAidesSituationAQuelqueChose({ rep: {}, chiffres: '800 euros' }, []), true);
  assert.equal(S.lesAidesSituationAQuelqueChose({ rep: {} }, ['Mes besoins : se loger.']), true);
});

test('cases à cocher : « aucune » et « ne pas répondre » excluent les autres', () => {
  let l = S.lesAidesSituationBasculer([], 'rsa', true);
  l = S.lesAidesSituationBasculer(l, 'chomage', true);
  assert.deepEqual(l, ['rsa', 'chomage']);
  l = S.lesAidesSituationBasculer(l, 'rien', true);
  assert.deepEqual(l, ['rien']);
  l = S.lesAidesSituationBasculer(l, 'rsa', true);
  assert.deepEqual(l, ['rsa']);
  l = S.lesAidesSituationBasculer(l, S.LES_AIDES_SITUATION_NON, true);
  assert.deepEqual(l, [S.LES_AIDES_SITUATION_NON]);
  l = S.lesAidesSituationBasculer(l, S.LES_AIDES_SITUATION_NON, true);
  assert.deepEqual(l, []);
});

test('département : noms connus seulement', () => {
  assert.equal(S.lesAidesSituationNomDepartement('24'), 'la Dordogne');
  assert.equal(S.lesAidesSituationNomDepartement('87'), 'la Haute-Vienne');
  assert.equal(S.lesAidesSituationNomDepartement(null), '');
});

test('« Ce que je voudrais savoir » règle la demande : une phrase par case, la demande par défaut sinon', () => {
  const defaut = S.lesAidesSituationMessage('', { texte: 'x' });
  assert.ok(defaut.includes('si elles se cumulent ou non dans ma situation, et dans quel ordre faire les démarches'));
  const m = S.lesAidesSituationMessage('', { reponses: { savoir: ['decision', 'lieu'] }, texte: 'x' });
  assert.ok(m.includes('Aide-moi à comprendre cette décision'));
  assert.ok(m.includes('Ne rédige pas de courrier à ma place.'));
  assert.ok(m.includes('Dis-moi où m’adresser près de chez moi'));
  assert.ok(!m.includes('dans quel ordre faire les démarches'), 'la demande par défaut est remplacée');
  assert.ok(!m.includes('Ce que je voudrais savoir'), 'la question ne devient pas une ligne de situation');
  assert.ok(m.includes('pose-moi tes questions avant de conclure'), 'le reste du message ne change pas');
  const non = S.lesAidesSituationMessage('', { reponses: { savoir: ['non'] }, texte: 'x' });
  assert.ok(non.includes('dans quel ordre faire les démarches'));
  assert.deepEqual(S.lesAidesSituationDemandes({ savoir: ['cumul', 'droits'] }).length, 2);
});

test('les choix de la page sont repris un par un, décochables, regroupés par genre dans le message', () => {
  const chips = [
    { id: 'sit:emploi', kind: 'sit', texte: 'Chômage et emploi' }, { id: 'sit:age', kind: 'sit', texte: 'Retraite et après 55 ans' },
    { id: 'bes:chomage', kind: 'bes', texte: 'Perte d’emploi, allocations' }, { id: 'bes:autonomie', kind: 'bes', texte: 'Perte d’autonomie, personnes âgées' },
    { id: 'rep:statut:ret', kind: 'rep', famille: 'statut', texte: 'Ma situation professionnelle : retraité·e' },
    { id: 'age', kind: 'age', texte: '55 à 59 ans' }, { id: 'dep', kind: 'dep', texte: 'la Dordogne' }
  ];
  const tout = S.lesAidesSituationLignesChoix(S.lesAidesSituationChoixActifs(chips, {}));
  assert.ok(tout.includes('Mes situations sur la page Les aides : Chômage et emploi ; Retraite et après 55 ans.'));
  assert.ok(tout.includes('Mes besoins : Perte d’emploi, allocations ; Perte d’autonomie, personnes âgées.'));
  assert.ok(tout.includes('Mon âge : 55 à 59 ans.') && tout.includes('Mon département : la Dordogne.'));
  const moins = S.lesAidesSituationLignesChoix(S.lesAidesSituationChoixActifs(chips, { 'sit:age': true, 'bes:autonomie': true, age: true }));
  assert.ok(moins.includes('Mes situations sur la page Les aides : Chômage et emploi.'));
  assert.ok(moins.includes('Mes besoins : Perte d’emploi, allocations.'));
  assert.ok(!moins.some(l => l.startsWith('Mon âge')));
});

test('une question déjà traitée par un choix de la page n\'est pas reposée (sauf si ce choix est décoché)', () => {
  const statut = [{ id: 'rep:statut:ret', kind: 'rep', famille: 'statut', texte: 'retraité·e' }];
  const ids = chips => S.lesAidesSituationQuestionsVisibles(chips).map(q => q.id);
  assert.ok(!ids(statut).includes('activite'));
  assert.ok(ids(statut).includes('foyer') && ids(statut).includes('logement'));
  assert.ok(ids(S.lesAidesSituationChoixActifs(statut, { 'rep:statut:ret': true })).includes('activite'));
  assert.deepEqual(ids([]), QUESTIONS.map(q => q.id));
});

test('« Ce qui me concerne » reprend les situations de la page et n\'apparaît que si aucune n\'est choisie, jamais dans une fiche', () => {
  const themes = QUESTIONS.find(q => q.id === 'themes');
  assert.equal(S.lesAidesSituationChoixDe(themes).length, global.AIDES_ENTONNOIR.length);
  const ids = (chips, o) => S.lesAidesSituationQuestionsVisibles(chips, o).map(q => q.id);
  assert.ok(ids([]).includes('themes'));
  assert.ok(!ids([{ id: 'sit:emploi', kind: 'sit' }]).includes('themes'));
  assert.ok(!ids([], { aide: true }).includes('themes'));
  const m = S.lesAidesSituationMessage('', { reponses: { themes: ['emploi', 'logement'] }, visibles: S.lesAidesSituationQuestionsVisibles([]) });
  assert.ok(m.includes('Ce qui me concerne : Chômage et emploi, Logement et factures.'));
});

test('les nouvelles questions disparaissent quand un choix de la page y répond', () => {
  const ids = fam => S.lesAidesSituationQuestionsVisibles([{ id: 'x', kind: 'rep', famille: fam }]).map(q => q.id);
  assert.ok(!ids('sejour').includes('france') && ids('sejour').includes('handiqui'));
  assert.ok(!ids('sante').includes('handiqui') && !ids('sante').includes('handireco'));
  assert.ok(!ids('ress').includes('argent'));
  assert.ok(!ids('foyer').includes('enfants') && !ids('foyer').includes('foyer'));
});

test('handicap d\'un proche et situation en France s\'écrivent dans le message', () => {
  const visibles = S.lesAidesSituationQuestionsVisibles([]);
  const m = S.lesAidesSituationMessage('', { reponses: { handiqui: ['enfant', 'proche'], handireco: ['cours'], france: ['titre'], enfants: ['moins3', 'handicap'], argent: ['impayes'], deplacements: ['sanspermis'] }, visibles });
  assert.ok(m.includes('Handicap, maladie ou perte d’autonomie, personne concernée : mon enfant, un proche.'));
  assert.ok(m.includes('Reconnaissance du handicap ou de la maladie : demande en cours.'));
  assert.ok(m.includes('Ma situation en France : j’ai un titre de séjour en cours de validité.'));
  assert.ok(m.includes('Mes enfants à charge : un enfant de moins de 3 ans, un enfant handicapé ou gravement malade.'));
  assert.ok(m.includes('Mes difficultés d’argent : des loyers ou des factures impayés.'));
  assert.ok(m.includes('Mes déplacements : je n’ai pas le permis.'));
});

test('le récapitulatif dit ce qui sera envoyé, en mots simples, sans le texte du message', () => {
  const r = S.lesAidesSituationRecapitulatif({
    aide: 'Prime d\'activité', puces: ['Mon département : la Dordogne'],
    reponses: { activite: ['partiel'], savoir: ['cumul'] }, visibles: S.lesAidesSituationQuestionsVisibles([], { aide: true }),
    chiffres: '900 euros par mois', texte: 'Je voudrais cumuler.'
  });
  assert.deepEqual(r, ['L’aide : « Prime d\'activité »', 'Mon département : la Dordogne', 'Ce que je fais en ce moment : je travaille à temps partiel',
    'Ce que je voudrais savoir : si mes aides se cumulent', 'Revenus et temps de travail : 900 euros par mois', 'Ma description : « Je voudrais cumuler. »']);
  assert.ok(!r.join(' ').includes('Recherche web'));
  assert.deepEqual(S.lesAidesSituationRecapitulatif({}), []);
});
