const { test } = require('node:test');
const assert = require('node:assert/strict');

// comparerNomVersCodeFrein lit le repertoire global (charge avant le
// module en navigateur) -- on le fournit ici avant le require.
global.FREINS_REPERTOIRE = require('../data/freins.js').FREINS_REPERTOIRE;

// Le module s'expose sur module.exports pour ses helpers purs (le reste
// touche le DOM et n'est teste qu'en navigateur).
const cp = require('../modules/comparer-pistes/index.js');

test('_comparerNavIndex : chaque ecran (0..8) tombe sur un repere 0..5', () => {
  const attendu = [0, 0, 1, 2, 3, 3, 3, 4, 5];
  for (let e = 0; e <= 8; e++) {
    assert.equal(cp._comparerNavIndex(e), attendu[e], 'ecran ' + e);
  }
});

test('comparerDateCourte : jour + mois court, 1er, entrees invalides', () => {
  assert.equal(cp.comparerDateCourte('2026-09-01'), '1er sept.');
  assert.equal(cp.comparerDateCourte('2026-08-28'), '28 août');
  assert.equal(cp.comparerDateCourte('2026-01-15'), '15 janv.');
  assert.equal(cp.comparerDateCourte(''), '');
  assert.equal(cp.comparerDateCourte(null), '');
  assert.equal(cp.comparerDateCourte('pas une date'), '');
});

test('_comparerNavIndex : ecran hors bornes -> -1 (barre en sourdine)', () => {
  assert.equal(cp._comparerNavIndex(-1), -1);
  assert.equal(cp._comparerNavIndex(99), -1);
});

test('COMPARER_NAV_ETAPES : 6 reperes, label + icone chacun', () => {
  assert.equal(cp.COMPARER_NAV_ETAPES.length, 6);
  cp.COMPARER_NAV_ETAPES.forEach((et) => {
    assert.ok(et.label && typeof et.label === 'string');
    assert.ok(et.icone && typeof et.icone === 'string');
    assert.ok(!/[A-Za-z]/.test(et.icone), 'icone = entite/objet, jamais du texte : ' + et.icone);
  });
});

test('_comparerTerritoireLibelle : 24 / 87 / ailleurs / inconnu', () => {
  assert.equal(cp._comparerTerritoireLibelle('24'), 'Dordogne (24)');
  assert.equal(cp._comparerTerritoireLibelle('87'), 'Haute-Vienne (87)');
  assert.equal(cp._comparerTerritoireLibelle('ailleurs'), 'Hors Dordogne et Haute-Vienne');
  assert.equal(cp._comparerTerritoireLibelle(null), null);
  assert.equal(cp._comparerTerritoireLibelle('inconnu'), null);
});

test('COMPARER_SITUATIONS : 6 situations, id + libelle, ids stables', () => {
  const ids = cp.COMPARER_SITUATIONS.map((s) => s.id);
  assert.deepEqual(ids, ['emploi', 'sans-emploi', 'formation', 'foyer', 'arret-sante', 'independant']);
  cp.COMPARER_SITUATIONS.forEach((s) => assert.ok(s.libelle && s.libelle.length > 3));
});

test('echapperTexte : neutralise < > & pour un contenu de textarea', () => {
  assert.equal(cp.echapperTexte('<b>a & b</b>'), '&lt;b&gt;a &amp; b&lt;/b&gt;');
  assert.equal(cp.echapperTexte(null), '');
  assert.equal(cp.echapperTexte(undefined), '');
});

test('comparerParserDetection : JSON propre -> pistes + etiquettes + filet', () => {
  const brut = 'Voici : {"pistes":[{"nom":"CAP carrelage","etiquette":"formation","extrait":"..."},' +
    '{"nom":"Rester en poste","etiquette":"situation"}],"ce_qui_ne_rentre_pas":"mal au dos"}';
  const r = cp.comparerParserDetection(brut);
  assert.equal(r.erreur, undefined);
  assert.equal(r.pistes.length, 2);
  assert.equal(r.pistes[0].nom, 'CAP carrelage');
  assert.equal(r.pistes[0].etiquette, 'formation');
  assert.equal(r.pistes[1].etiquette, 'situation');
  assert.equal(r.ceQuiNeRentrePas, 'mal au dos');
});

test('comparerParserDetection : etiquette inconnue -> null, piste sans nom ignoree', () => {
  const r = cp.comparerParserDetection('{"pistes":[{"nom":"X","etiquette":"n_importe_quoi"},{"etiquette":"metier"}]}');
  assert.equal(r.pistes.length, 1);
  assert.equal(r.pistes[0].etiquette, null);
});

test('comparerParserDetection : rien d’exploitable -> { erreur }', () => {
  assert.ok(cp.comparerParserDetection('').erreur);
  assert.ok(cp.comparerParserDetection('bonjour').erreur);
  assert.ok(cp.comparerParserDetection('{cassé').erreur);
});

test('comparerRouterForme : 2 formations -> superposition', () => {
  const p = [{ nom: 'a', etiquette: 'formation' }, { nom: 'b', etiquette: 'metier' }];
  assert.equal(cp.comparerRouterForme(p, 'auto'), 'superposition');
});

test('comparerRouterForme : 2 situations -> frise', () => {
  const p = [{ nom: 'a', etiquette: 'situation' }, { nom: 'b', etiquette: 'situation' }];
  assert.equal(cp.comparerRouterForme(p, 'auto'), 'frise');
});

test('comparerRouterForme : 2 metiers/formations + situation -> mixte, corrections respectees', () => {
  const p = [{ nom: 'a', etiquette: 'formation' }, { nom: 'b', etiquette: 'metier' }, { nom: 'c', etiquette: 'situation' }];
  assert.equal(cp.comparerRouterForme(p, 'auto'), 'mixte');
  assert.equal(cp.comparerRouterForme(p, 'tout-temps'), 'frise');
  assert.equal(cp.comparerRouterForme(p, 'dabord-metiers'), 'superposition');
});

test('comparerRouterForme : 1 metier + 1 situation -> frise (rien a superposer)', () => {
  const p = [{ nom: 'a', etiquette: 'metier' }, { nom: 'b', etiquette: 'situation' }];
  assert.equal(cp.comparerRouterForme(p, 'auto'), 'frise');
});

test('comparerRouterForme : moins de 2 pistes reelles -> orientation-first', () => {
  assert.equal(cp.comparerRouterForme([{ nom: 'a', etiquette: 'metier' }], 'auto'), 'orientation-first');
  assert.equal(cp.comparerRouterForme([{ nom: 'a', etiquette: 'idee_a_explorer' }, { nom: 'b', etiquette: 'frein_ou_etape' }], 'auto'), 'orientation-first');
});

test('comparerNomVersCodeFrein : mots courants -> code du repertoire', () => {
  assert.equal(cp.comparerNomVersCodeFrein('je n’ai pas le permis'), 'mobilite');
  assert.equal(cp.comparerNomVersCodeFrein('pas de logement'), 'hebergement');
  assert.equal(cp.comparerNomVersCodeFrein('CAP carrelage'), null);
  assert.equal(cp.comparerNomVersCodeFrein(''), null);
});

test('comparerRouterBlocB : serie choisie selon la situation', () => {
  const base = { pistes: [{ nom: 'a', etiquette: 'formation' }, { nom: 'b', etiquette: 'metier' }], correctionAngle: 'auto' };
  assert.equal(cp.comparerRouterBlocB(Object.assign({}, base, { situation: 'emploi' })), 'B1');
  assert.equal(cp.comparerRouterBlocB(Object.assign({}, base, { situation: 'sans-emploi' })), 'B3');
  assert.equal(cp.comparerRouterBlocB(Object.assign({}, base, { situation: 'formation' })), 'B5');
  assert.equal(cp.comparerRouterBlocB(Object.assign({}, base, { situation: 'independant' })), 'B6');
  assert.equal(cp.comparerRouterBlocB(Object.assign({}, base, { situation: 'arret-sante' })), 'B8');
});

test('comparerRouterBlocB : RQTH -> B9 ; orientation-first -> B11 ; demission -> B2', () => {
  assert.equal(cp.comparerRouterBlocB({ pistes: [{ nom: 'a', etiquette: 'metier' }, { nom: 'b', etiquette: 'situation' }], situation: 'emploi', handicap: 'rqth' }), 'B9');
  assert.equal(cp.comparerRouterBlocB({ pistes: [{ nom: 'a', etiquette: 'idee_a_explorer' }], situation: 'emploi' }), 'B11');
  assert.equal(cp.comparerRouterBlocB({ pistes: [{ nom: 'demissionner', etiquette: 'situation' }, { nom: 'rester', etiquette: 'situation' }], situation: 'emploi' }), 'B2');
});

test('comparerParserCollecte : JSON de collecte -> pistes normalisees', () => {
  const brut = 'ok {"territoire":"Dordogne (24)","pistes":[{"nom":"CAP carrelage","durable":{"en_quoi_ca_consiste":"x"},' +
    '"a_verifier":[{"element":"duree_formation","valeur":"9","unite":"mois","portee":"nationale",' +
    '"source":{"nom":"Onisep","url":"https://www.onisep.fr/x"},"date_info":"2026-03"},' +
    '{"element":"cout_total","valeur":"null","unite":"euros","source":{"nom":null,"url":null},"date_info":null}],' +
    '"incertitudes":["a"]}],"cloture":"..."}';
  const r = cp.comparerParserCollecte(brut);
  assert.equal(r.erreur, undefined);
  assert.equal(r.pistes.length, 1);
  assert.equal(r.pistes[0].a_verifier[0].source.url, 'https://www.onisep.fr/x');
  assert.equal(r.pistes[0].a_verifier[1].valeur, null); // "null" -> null
});

test('comparerParserCollecte : vide / sans piste -> { erreur }', () => {
  assert.ok(cp.comparerParserCollecte('').erreur);
  assert.ok(cp.comparerParserCollecte('{"pistes":[]}').erreur);
  assert.ok(cp.comparerParserCollecte('pas de json').erreur);
});

test('comparerGardeFouCollecte : reponse sourcee et datee -> fiable', () => {
  const parsed = { pistes: [{ a_verifier: [
    { source: { nom: 'Onisep', url: 'https://www.onisep.fr/x' }, date_info: '2019-04' },
    { source: { nom: 'France Travail', url: 'https://www.francetravail.fr/y' }, date_info: null }
  ] }] };
  const gf = cp.comparerGardeFouCollecte(parsed, '2026-09-01');
  assert.equal(gf.fiable, true);
  assert.equal(gf.alertes.length, 0);
});

test('comparerGardeFouCollecte : aucune URL / dates du jour / source hors liste -> alertes', () => {
  const auj = '2026-09-01';
  const sansUrl = cp.comparerGardeFouCollecte({ pistes: [{ a_verifier: [{ source: { nom: 'X', url: null }, date_info: '2020' }] }] }, auj);
  assert.equal(sansUrl.fiable, false);
  const datesAuj = cp.comparerGardeFouCollecte({ pistes: [{ a_verifier: [
    { source: { nom: 'A', url: 'https://www.onisep.fr/a' }, date_info: '2026-09-01' },
    { source: { nom: 'B', url: 'https://www.onisep.fr/b' }, date_info: '2026-09' }
  ] }] }, auj);
  assert.ok(datesAuj.alertes.some((a) => /aujourd/i.test(a)));
  const horsListe = cp.comparerGardeFouCollecte({ pistes: [{ a_verifier: [
    { source: { nom: 'SalaireBTP', url: 'https://www.salairebtp.fr/carreleur' }, date_info: '2026-08' }
  ] }] }, auj);
  assert.ok(horsListe.alertes.some((a) => /officielle/i.test(a)));
});

test('comparerFormaterValeur : unites lisibles, null -> "non trouve"', () => {
  assert.equal(cp.comparerFormaterValeur({ valeur: '9', unite: 'mois' }), '9 mois');
  assert.equal(cp.comparerFormaterValeur({ valeur: '9 a 24', unite: 'mois' }), '9 a 24 mois');
  assert.equal(cp.comparerFormaterValeur({ valeur: '1870', unite: 'euros_brut_mensuel' }), '1870 € brut par mois');
  assert.equal(cp.comparerFormaterValeur({ valeur: 'beaucoup de recrutements', unite: 'mots' }), 'beaucoup de recrutements');
  assert.equal(cp.comparerFormaterValeur({ valeur: null }), 'non trouvé');
});

test('comparerFormaterValeur : une valeur en mots garde ses mots, sans unite recollee', () => {
  assert.equal(cp.comparerFormaterValeur({ valeur: 'gratuit (financé par la Région)', unite: 'euros' }), 'gratuit (financé par la Région)');
  assert.equal(cp.comparerFormaterValeur({ valeur: 'environ un an', unite: 'mois' }), 'environ un an');
  assert.equal(cp.comparerFormaterValeur({ valeur: 'selon le statut', unite: 'euros_net_mensuel' }), 'selon le statut');
  assert.equal(cp.comparerFormaterValeur({ valeur: '0', unite: 'euros' }), '0 €');
});

const AFFINAGE = {
  dimensions: [
    { dimension: 'cout_total', unite: 'euros', valeurs: [
      { piste: 'Aide-soignante', valeur: '0', min: '0', max: '0', portee: 'regionale', source: { nom: 'Région', url: null }, date_info: '2026-05' },
      { piste: 'Éducatrice spécialisée', valeur: null, min: null, max: null, source: { nom: null, url: null }, date_info: null }
    ] },
    { dimension: 'duree_formation', unite: 'mois', valeurs: [
      { piste: 'Éducatrice spécialisée (DEES)', valeur: '3 ans', min: '36', max: '36', portee: 'nationale', source: { nom: 'Service public', url: null }, date_info: '2026-06' },
      { piste: 'Auxiliaire de vie', valeur: '9 à 12', min: '9', max: '12' }
    ] }
  ]
};

test('comparerValeurAffinee : place « gratuit » a 0 et convertit 3 ans en mois, par nom de piste', () => {
  const cout = cp.comparerValeurAffinee(AFFINAGE, 'cout_total', 'Aide-soignante');
  assert.deepEqual(cout.nb, { min: 0, max: 0 });
  assert.equal(cout.valeur, '0');
  assert.equal(cout.unite, 'euros');
  assert.equal(cout.source.nom, 'Région');
  const duree = cp.comparerValeurAffinee(AFFINAGE, 'duree_formation', 'Éducatrice spécialisée');
  assert.deepEqual(duree.nb, { min: 36, max: 36 });
  assert.equal(duree.valeur, '36', 'la valeur affichee vient des bornes en mois, pas du texte « 3 ans »');
  assert.equal(cp.comparerFormaterValeur(duree), '36 mois');
  const fourchette = cp.comparerValeurAffinee(AFFINAGE, 'duree_formation', 'Auxiliaire de vie');
  assert.deepEqual(fourchette.nb, { min: 9, max: 12 });
  assert.equal(fourchette.valeur, '9 à 12');
});

test('comparerValeurAffinee : rien de lisible -> null (jamais une valeur inventee)', () => {
  assert.equal(cp.comparerValeurAffinee(AFFINAGE, 'cout_total', 'Éducatrice spécialisée'), null, 'valeur null');
  assert.equal(cp.comparerValeurAffinee(AFFINAGE, 'cout_total', 'Boulanger'), null, 'piste inconnue');
  assert.equal(cp.comparerValeurAffinee(AFFINAGE, 'reste_a_charge', 'Aide-soignante'), null, 'dimension absente');
  assert.equal(cp.comparerValeurAffinee(null, 'cout_total', 'Aide-soignante'), null);
  assert.equal(cp.comparerValeurAffinee({}, 'cout_total', 'Aide-soignante'), null);
  assert.equal(cp.comparerValeurAffinee(AFFINAGE, 'cout_total', ''), null, 'nom vide');
  const enMots = { dimensions: [{ dimension: 'cout_total', unite: 'euros', valeurs: [{ piste: 'A', valeur: 'gratuit', min: null, max: null }] }] };
  assert.equal(cp.comparerValeurAffinee(enMots, 'cout_total', 'A'), null, 'toujours des mots : on ne devine pas');
});

test('comparerNomsCorrespondent : meme regle que l’appariement des dossiers', () => {
  assert.equal(cp.comparerNomsCorrespondent('CAP carrelage', 'CAP carrelage mosaïque'), true);
  assert.equal(cp.comparerNomsCorrespondent('Aide-soignante', 'Boulanger'), false);
});

test('comparerTexteSurCouleur : blanc sur fonce, sombre sur clair', () => {
  assert.equal(cp.comparerTexteSurCouleur('#2563eb'), '#ffffff');
  assert.equal(cp.comparerTexteSurCouleur('#16a34a'), '#ffffff');
  assert.equal(cp.comparerTexteSurCouleur('#ffe08a'), '#1b2430');
  assert.equal(cp.comparerTexteSurCouleur('pas une couleur'), '#ffffff');
});

test('comparerApparierDossiers : associe par nom, meme legerement reformule', () => {
  const pistes = [{ id: 'p1', nom: 'CAP carrelage' }, { id: 'p2', nom: 'Rester en poste' }];
  const dossiers = [{ nom: 'CAP carrelage mosaïque' }, { nom: 'Rester en poste et me former plus tard' }];
  const m = cp.comparerApparierDossiers(pistes, dossiers);
  assert.equal(m.p1.nom, 'CAP carrelage mosaïque');
  assert.equal(m.p2.nom, 'Rester en poste et me former plus tard');
});

test('comparerApparierDossiers : piste sans dossier -> null', () => {
  const m = cp.comparerApparierDossiers([{ id: 'p1', nom: 'Aide-soignant' }], [{ nom: 'Boulanger' }]);
  assert.equal(m.p1, null);
});

test('comparerParserFrise : JSON de frise -> colonnes + conditions', () => {
  const brut = 'ici : {"colonnes":[{"nom":"Rester en poste","role":"repere","aujourdhui":"a","pendant":"b","apres":"c"},' +
    '{"nom":"CAP carrelage","role":"depart","aujourdhui":"d","pendant":"e","apres":"f"}],' +
    '"conditions_a_reunir":[{"condition":"financement","regle_actuelle":"CPF ou PTP","source":{"nom":"Transitions Pro","url":null},"date_info":"2026-01"}],' +
    '"impact_sur_les_droits":[{"droit":"ARE","effet":"maintenue sous conditions","source":{"nom":null,"url":null}}],' +
    '"questions_conseiller":["Q1"],"incertitudes":["I1"]}';
  const r = cp.comparerParserFrise(brut);
  assert.equal(r.erreur, undefined);
  assert.equal(r.colonnes.length, 2);
  assert.equal(r.colonnes[0].role, 'repere');
  assert.equal(r.colonnes[1].apres, 'f');
  assert.equal(r.conditions_a_reunir[0].libelle, 'financement');
  assert.equal(r.conditions_a_reunir[0].source.nom, 'Transitions Pro');
  assert.equal(r.impact_sur_les_droits[0].libelle, 'ARE');
  assert.deepEqual(r.questions_conseiller, ['Q1']);
});

test('panier de comparaison : ajout / retrait / aucun plafond / dedoublonnage insensible casse-accents', () => {
  // TACHE (retour Denis 2026-09-20) : plus de plafond sur le nombre total
  // de pistes de cote -- seul _COMPARER_ANALYSE_MAX (regardees ensemble,
  // teste ailleurs) reste borne a 3.
  cp.comparerPanierVider();
  assert.equal(cp.comparerPanierAjouter('Carreleur'), true);
  assert.equal(cp.comparerPanierAjouter('carreleur'), false); // deja dedans (normalise)
  assert.equal(cp.comparerPanierContient('CARRELEUR'), true);
  ['Vendeur', 'Aide-soignant', 'Boulanger', 'Fleuriste', 'Menuisier', 'Cuisinier', 'Jardinier', 'Plombier'].forEach(function (m) {
    assert.equal(cp.comparerPanierAjouter(m), true);
  });
  assert.equal(cp.comparerPanierListe().length, 9);
  cp.comparerPanierRetirer('vendeur');
  assert.equal(cp.comparerPanierListe().length, 8);
  assert.equal(cp.comparerPanierListe().indexOf('Vendeur'), -1);
  cp.comparerPanierVider();
  assert.deepEqual(cp.comparerPanierListe(), []);
});

test('comparerParserAllerPlusLoin : JSON questions ou repli ligne a ligne', () => {
  const j = cp.comparerParserAllerPlusLoin('voici : {"questions":["Avez-vous observé ce métier ?","Comment financer ?"],"cloture":"..."}');
  assert.equal(j.erreur, undefined);
  assert.equal(j.questions.length, 2);
  const repli = cp.comparerParserAllerPlusLoin('- Avez-vous pensé au trajet sans permis ?\n- Et à la garde le mercredi ?\ntexte sans point d interrogation');
  assert.equal(repli.questions.length, 2);
  assert.ok(cp.comparerParserAllerPlusLoin('').erreur);
  assert.ok(cp.comparerParserAllerPlusLoin('juste du texte plat sans rien').erreur);
});

test('comparerParserFrise : vide / sans colonne -> { erreur }', () => {
  assert.ok(cp.comparerParserFrise('').erreur);
  assert.ok(cp.comparerParserFrise('{"colonnes":[]}').erreur);
  assert.ok(cp.comparerParserFrise('pas de json').erreur);
});

test('comparerExtraireNombres : entiers, fourchettes, milliers avec espace', () => {
  assert.deepEqual(cp.comparerExtraireNombres('9'), { min: 9, max: 9 });
  assert.deepEqual(cp.comparerExtraireNombres('environ 9 mois'), { min: 9, max: 9 });
  assert.deepEqual(cp.comparerExtraireNombres('9 a 24'), { min: 9, max: 24 });
  assert.deepEqual(cp.comparerExtraireNombres('1 450 à 1 700 €'), { min: 1450, max: 1700 });
  assert.equal(cp.comparerExtraireNombres('non trouvé'), null);
  assert.equal(cp.comparerExtraireNombres(null), null);
});

test('COMPARER_DIMENSIONS_REGLETTE : chaque dimension a element + label + question', () => {
  cp.COMPARER_DIMENSIONS_REGLETTE.forEach((d) => {
    assert.ok(d.element && d.label && d.question);
  });
});

test('COMPARER_BLOC_B : 10 series, chacune <= 3 questions, "Je ne sais pas" sur les jetons', () => {
  const ids = Object.keys(cp.COMPARER_BLOC_B);
  assert.equal(ids.length, 10);
  ids.forEach((id) => {
    const s = cp.COMPARER_BLOC_B[id];
    assert.ok(s.titre && s.questions.length >= 1 && s.questions.length <= 3, id);
    s.questions.forEach((q) => {
      if (q.type === 'jetons') { assert.ok(q.options.indexOf('Je ne sais pas') >= 0, id + '/' + q.id); }
    });
  });
});

// --- retour Denis 2026-09-30 : « Les deux angles, l'un après l'autre » ---
test('comparerRouterForme : « les deux angles » donne l\'enchaînement mixte dès deux métiers ou formations', () => {
  const deuxMetiers = [{ nom: 'Plombier', etiquette: 'metier' }, { nom: 'Électricien', etiquette: 'metier' }];
  assert.equal(cp.comparerRouterForme(deuxMetiers, 'auto'), 'superposition');
  assert.equal(cp.comparerRouterForme(deuxMetiers, 'les-deux'), 'mixte');
  // un seul métier et une situation : la correction n'a pas de sens, la forme proposée reste
  const unMetierUneSituation = [{ nom: 'Plombier', etiquette: 'metier' }, { nom: 'Rester', etiquette: 'situation' }];
  assert.equal(cp.comparerRouterForme(unMetierUneSituation, 'les-deux'), cp.comparerRouterForme(unMetierUneSituation, 'auto'));
});

test('comparerRouterForme : les autres corrections ne changent pas', () => {
  const deuxMetiers = [{ nom: 'A', etiquette: 'metier' }, { nom: 'B', etiquette: 'formation' }];
  assert.equal(cp.comparerRouterForme(deuxMetiers, 'tout-temps'), 'frise');
  assert.equal(cp.comparerRouterForme(deuxMetiers, 'dabord-metiers'), 'superposition');
});

// Message d'affinage (consigne 31, 30/10/2026) : l'assistant ne recoit que les lignes que l'application n'a pas su placer.
test('comparerLignesAChiffrer : garde les valeurs en mots, jamais les lignes deja placees, en texte ou absentes', () => {
  const lignes = cp.comparerLignesAChiffrer([
    { element: 'cout_total', valeur: 'gratuit', unite: 'euros', portee: 'regionale', source: { nom: 'Région', url: null }, date_info: '2026-05' },
    { element: 'duree_formation', valeur: '12', unite: 'mois' },
    { element: 'reste_a_charge', valeur: null, unite: 'euros' },
    { element: 'remuneration_embauche', valeur: 'selon le statut', unite: 'euros_net_mensuel' },
    { element: 'financeurs', valeur: 'Région, OPCO', unite: 'mots' },
    { element: 'lieux', valeur: 'Périgueux', unite: null }
  ]);
  assert.deepEqual(lignes.map((l) => l.element), ['cout_total', 'remuneration_embauche']);
  assert.equal(lignes[0].source.nom, 'Région', 'la source de la ligne est reprise');
  assert.equal(lignes[1].portee, null);
  assert.deepEqual(cp.comparerLignesAChiffrer(undefined), []);
});

test('comparerUniteIncoherente : « 3 ans » sur une echelle en mois reste a chiffrer, jamais lu comme 3', () => {
  assert.equal(cp.comparerUniteIncoherente({ element: 'duree_formation', valeur: '1 an', unite: null }), true);
  assert.equal(cp.comparerUniteIncoherente({ element: 'duree_formation', valeur: '9 mois', unite: null }), false);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '3 ans', unite: 'mois' }), true);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '2 années', unite: 'mois' }), true);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '12', unite: 'mois' }), false);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '9 à 12 mois', unite: 'mois' }), false);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '2 mois', unite: 'semaines' }), true);
  assert.equal(cp.comparerUniteIncoherente({ valeur: '600', unite: 'euros' }), false);
  assert.equal(cp.comparerUniteIncoherente({ valeur: null, unite: 'mois' }), false);
  const lignes = cp.comparerLignesAChiffrer([{ element: 'duree_formation', valeur: '3 ans', unite: 'mois' }]);
  assert.equal(lignes.length, 1, 'une durée en ans est envoyée pour conversion en mois');
});

test('prompt comparer-meme-categorie : un seul repere, les trois regles, plus de dimension ni de question inutiles', () => {
  const texte = require('fs').readFileSync(require('path').join(__dirname, '..', 'prompts', 'comparer-meme-categorie.md'), 'utf8');
  assert.deepEqual(texte.match(/\{[A-Z_]+\}/g), ['{DOSSIERS}'], 'seul {DOSSIERS} reste');
  assert.match(texte, /« gratuit » ou « sans frais » = 0/);
  assert.match(texte, /en \*\*mois\*\*/);
  assert.match(texte, /"valeur": null/);
  assert.match(texte, /N'effectue aucune recherche/);
  ['temps_trajet', 'niveau_vise_apres', 'tension_recrutement'].forEach((d) => assert.equal(texte.indexOf(d), -1, d + ' n’est plus demandé'));
  assert.equal(texte.indexOf('"question"'), -1, 'plus de question par dimension');
});


test('comparerValeurAffinee : une reponse dans l\'autre echelle de temps est convertie (1 mois = 4 semaines)', function () {
  var aff = { dimensions: [{ dimension: 'periodes_entreprise', unite: 'mois', valeurs: [{ piste: 'Auxiliaire', valeur: '36', min: '36', max: '36' }] }] };
  var r = cp.comparerValeurAffinee(aff, 'periodes_entreprise', 'Auxiliaire');
  assert.strictEqual(r.unite, 'semaines');
  assert.strictEqual(r.nb.min, 144);
  var aff2 = { dimensions: [{ dimension: 'duree_formation', unite: 'semaines', valeurs: [{ piste: 'Auxiliaire', valeur: '48' }] }] };
  var r2 = cp.comparerValeurAffinee(aff2, 'duree_formation', 'Auxiliaire');
  assert.strictEqual(r2.unite, 'mois');
  assert.strictEqual(r2.nb.min, 12);
});
