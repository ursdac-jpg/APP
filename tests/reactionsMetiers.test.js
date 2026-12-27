const test = require('node:test');
const assert = require('node:assert');
const M = require('../data/metiers.js');
const R = require('../modules/comprendre-les-metiers/reactionsLogique.js');
const apercus = require('../data/apercusRome.js');
const { MOBILITES_ROME } = apercus;
const { lireApercus } = require('../scripts/genererApercus.js');

const opts = { offres: M.offresDuMetier, mobilites: MOBILITES_ROME };
const choix = { actions: ['reparer', 'conduire'], activites: ['ordinateur', 'vehicules'], environnement: ['exterieur'] };
const fiche = (nom) => M.metierParNom(nom);

test('le fichier allégé (métiers proches, première phrase) est bien celui des fiches complètes', () => {
  assert.deepStrictEqual({ MOBILITES_ROME: apercus.MOBILITES_ROME, PHRASES_ROME: apercus.PHRASES_ROME }, lireApercus());
});

test('consigne 1123 : huit métiers variés, puis d’autres, jamais les mêmes', () => {
  const c = R.cmrCandidats(M.baseMetiers, choix, opts);
  const lot = R.cmrLot(c, []);
  assert.strictEqual(lot.length, R.CMR_TAILLE_LOT);
  assert.ok(new Set(lot.map((m) => m.secteur)).size >= 4);
  const spectacle = { actions: ['creer', 'imaginer'], activites: ['instruments_objets_art'], environnement: ['evenementiel'] };
  const domaines = R.cmrLot(R.cmrCandidats(M.baseMetiers, spectacle, opts), [], null, M.offresDuMetier).map((m) => m.rome.slice(0, 3));
  assert.ok(domaines.every((d) => domaines.filter((x) => x === d).length <= 2), domaines.join());
  const suite = R.cmrLot(c, lot.map((m) => m.nom));
  assert.ok(suite.length > 0 && !suite.some((m) => lot.includes(m)));
});

test('consigne 1123 : « Ça me parle » sur le dépanneur fait remonter le mécanicien automobile', () => {
  const c = R.cmrCandidats(M.baseMetiers, choix, opts);
  const oui = [fiche('Dépanneur-remorqueur de véhicules')];
  const r = R.cmrRefaire(M.baseMetiers, c, oui, [], opts);
  assert.ok(r.liste.slice(0, 5).some((x) => x.m.nom === 'Mécanicien automobile'));
  assert.ok(r.liste.every((x) => x.de === oui[0] && !oui.includes(x.m)));
  // Un métier refusé n'est plus proposé ; un métier difficile est rangé à part.
  const non = [fiche('Mécanicien automobile')];
  const sans = R.cmrRefaire(M.baseMetiers, c, oui, non, Object.assign({ difficile: (m) => m.secteur === 'Mécanique et automobile' }, opts));
  assert.ok(!sans.liste.concat(sans.difficiles).some((x) => x.m === non[0]));
  assert.ok(sans.liste.every((x) => x.m.secteur !== 'Mécanique et automobile'));
  assert.ok(sans.difficiles.length > 0);
});

test('consigne 1123 : sans « Ça me parle », aucune liste inventée ; un choix à éviter fait descendre', () => {
  assert.deepStrictEqual(R.cmrRefaire(M.baseMetiers, [], [], [fiche('Comédien')], opts), { liste: [], difficiles: [] });
  assert.deepStrictEqual(R.cmrCandidats(M.baseMetiers, { actions: [] }, opts), []);
  const sans = R.cmrCandidats(M.baseMetiers, choix, opts);
  const avec = R.cmrCandidats(M.baseMetiers, choix, Object.assign({ evites: [{ cat: 'actions', item: 'conduire' }] }, opts));
  const note = (l, nom) => l.find((x) => x.m.nom === nom).s;
  assert.ok(note(avec, 'Dépanneur-remorqueur de véhicules') < note(sans, 'Dépanneur-remorqueur de véhicules'));
});

test('consigne 1125 : organiser un évènement ou des obsèques n’est pas préparer des commandes', () => {
  ['Conseiller funéraire', 'Galeriste', 'Chanteur'].forEach((nom) => {
    const m = fiche(nom), tout = [m, m.signatureRome].filter(Boolean).flatMap((s) => [].concat(s.actions || [], s.environnement || []));
    assert.ok(!tout.some((x) => x === 'preparer_commandes' || x === 'livrer' || x === 'entrepot_logistique'), nom);
  });
  assert.ok(fiche('Magasinier en négoce des matériaux de construction').signatureRome.actions.includes('preparer_commandes'));
});

test('consigne 1127 : les métiers du funéraire ne sont pas montrés d’office, sauf après un « Ça me parle » sur l’un d’eux', () => {
  const c = R.cmrCandidats(M.baseMetiers, choix, opts);
  assert.ok(c.some((x) => R.cmrDelicat(x.m)), 'le profil de conduite doit en croiser un');
  assert.ok(!R.cmrLot(c, [], null, M.offresDuMetier).some(R.cmrDelicat));
  const refaire = (nom) => R.cmrRefaire(M.baseMetiers, c, [fiche(nom)], [], opts).liste.map((x) => x.m);
  assert.ok(!refaire('Auxiliaire ambulancier').some(R.cmrDelicat));
  assert.ok(refaire('Conseiller funéraire').some(R.cmrDelicat));
});

test('consigne 1130 : la carte montre trois tâches des deux premiers moments et les choix repris', () => {
  const t = require('../data/textesMetiers/D.js').D1106;
  const moments = R.cmrTaches(t);
  assert.strictEqual(moments.length, 2);
  assert.strictEqual(moments.reduce((n, x) => n + x.gestes.length, 0), 3);
  assert.deepStrictEqual(R.cmrTaches({ t: [['Choisir', ['a']], ['Fabriquer', ['b']]] }).map((x) => x.gestes), [['a'], ['b']]);
  assert.deepStrictEqual(R.cmrTaches(null), []);
  const m = fiche('Dépanneur-remorqueur de véhicules');
  assert.ok(R.cmrRetrouves(m, choix).some((x) => x.id === 'conduire'));
  assert.deepStrictEqual(R.cmrRetrouves(m, { actions: ['cuisiner'] }), []);
});

test('consigne 1132 : « Votre profil » : la liste se range sans rien retirer, avec des métiers proches officiels en plus', () => {
  const noms = ['Vendeur en prêt-à-porter', 'Prothésiste ongulaire', 'Lingère', 'Vendeur d\'articles de sport et loisirs'];
  const o = { fiche, exerces: [noms[0]], mobilites: MOBILITES_ROME };
  const range = R.cmrRanger(noms, [noms[3]], ['Prothésiste ongulaire'], o);
  assert.deepStrictEqual(range.slice(0, 2), [noms[3], noms[0]]);
  assert.deepStrictEqual([...range].sort(), [...noms].sort());
  assert.deepStrictEqual(R.cmrRanger(noms, [], [], o), noms);
  const aime = fiche(noms[3]);
  const plus = R.cmrAjouts(M.baseMetiers, [aime], [], { offres: M.offresDuMetier, mobilites: MOBILITES_ROME, exclure: (m) => noms.includes(m.nom) });
  assert.ok(plus.length > 0 && plus.length <= 4);
  assert.ok(plus.every((x) => x.de === aime && R.cmrOfficiel(x.m, aime, MOBILITES_ROME) && !noms.includes(x.m.nom)));
  // Le lien ne se lit que dans un sens : « Formateur » n'amène pas vers « Cuisinier ».
  const depuisFormateur = R.cmrAjouts(M.baseMetiers, [fiche('Formateur')], [], { offres: M.offresDuMetier, mobilites: MOBILITES_ROME });
  assert.ok(depuisFormateur.length > 0 && !depuisFormateur.some((x) => ['Cuisinier', 'Chef de rang'].includes(x.m.nom)));
  // Consigne 1139 : un autre domaine avec peu de traits communs n'est pas ajouté.
  const tousDe = (nom) => R.cmrAjouts(M.baseMetiers, [fiche(nom)], [], { offres: M.offresDuMetier, mobilites: MOBILITES_ROME,
    exclure: (m) => m.secteur === fiche(nom).secteur }).map((x) => x.m.nom);
  assert.ok(!tousDe('Barman / Employé de café').includes('Croupier'));
  assert.ok(tousDe('Barman / Employé de café').includes('Vendeur en alimentation'));
  assert.ok(!tousDe('Gardien d\'immeuble').includes('Réceptionniste en hôtellerie'));
});

test('consigne 1142 : « Pour départager » range plus bas ce qui est touché, sans rien retirer', () => {
  const oui = [fiche('Vendeur en alimentation')];
  const aimes = { actions: ['vendre', 'conseiller', 'encaisser'], activites: ['clients', 'marchandises'], environnement: ['magasin'] };
  const liste = R.cmrRefaire(M.baseMetiers, R.cmrCandidats(M.baseMetiers, aimes, opts), oui, [], Object.assign({ max: Infinity }, opts)).liste;
  assert.ok(liste.length > R.CMR_MAX_PROCHES);
  const connus = aimes.actions.concat(R.cmrGestes(oui[0]));
  const sans = R.cmrDepartager(liste, connus, []);
  assert.ok(sans.gestes.length > 0 && sans.gestes.every((g) => g.n >= 2 && !connus.includes(g.id) && !g.refuse));
  assert.strictEqual(sans.derriere.length, 0);
  assert.deepStrictEqual(sans.devant.map((x) => x.m.nom), liste.slice(0, R.CMR_MAX_PROCHES).map((x) => x.m.nom));
  const geste = sans.gestes[0];
  const avec = R.cmrDepartager(liste, connus, [geste.id]);
  assert.strictEqual(avec.derriere.length, geste.n);
  assert.strictEqual(avec.remplaces, true);
  assert.strictEqual(R.cmrDepartager(liste.slice(0, R.CMR_MAX_PROCHES), connus, [geste.id]).remplaces, false, 'aucun autre métier : la phrase ne le promet pas');
  assert.ok(avec.devant.every((x) => !R.cmrGestes(x.m).includes(geste.id)));
  const montres = avec.devant.concat(avec.derriere).map((x) => x.m.nom);
  assert.ok(sans.devant.every((x) => montres.includes(x.m.nom)), 'rien n’est retiré');
  // Un geste touché qui n'est plus proposé n'a aucun effet caché.
  assert.strictEqual(R.cmrDepartager(liste, connus, ['inconnu']).derriere.length, 0);
});

test('consigne 1156 : ce qui passe après reste dans la liste', () => {
  const aime = fiche('Ébéniste');
  const tous = R.cmrRefaire(M.baseMetiers, [], [aime], [], { offres: M.offresDuMetier, max: Infinity }).liste.map((x) => x.m.nom);
  const range = R.cmrRefaire(M.baseMetiers, [], [aime], [], { offres: M.offresDuMetier, max: Infinity, apres: (m) => m.nom === tous[0] }).liste.map((x) => x.m.nom);
  assert.equal(range[range.length - 1], tous[0]);
  assert.deepEqual(range.slice().sort(), tous.slice().sort());
});

test('consigne 1165 : un métier rangé à part ne prend pas la place d’un métier à portée, et rien ne disparaît', () => {
  const liste = [];
  for (let i = 0; i < 30; i++) { liste.push({ m: { nom: 'M' + i, actions: ['vendre'] }, de: null }); }
  const compte = (x) => Number(x.m.nom.slice(1)) % 2 === 0;
  const sans = R.cmrDepartager(liste, ['vendre'], []).devant.map((x) => x.m.nom);
  const avec = R.cmrDepartager(liste, ['vendre'], [], compte).devant;
  assert.deepStrictEqual(avec.slice(0, R.CMR_MAX_PROCHES).map((x) => x.m.nom), sans, 'les dix premiers ne bougent pas');
  assert.strictEqual(avec.filter(compte).length, R.CMR_MAX_PROCHES);
  assert.ok(avec.slice(R.CMR_MAX_PROCHES).every(compte), 'seuls des métiers à portée sont ajoutés');
  assert.strictEqual(R.cmrDepartager(liste.slice(0, 12), ['vendre'], [], compte).devant.filter(compte).length, 6, 'liste courte : ce qu’il y a');
  const digne = (x) => Number(x.m.nom.slice(1)) !== 10;
  const choisi = R.cmrDepartager(liste, ['vendre'], [], compte, digne).devant.map((x) => x.m.nom);
  assert.ok(choisi.indexOf('M10') === -1 && choisi.slice(0, R.CMR_MAX_PROCHES).join() === sans.join(), 'un métier non digne n’est pas ajouté ; les dix premiers restent');
});

test('consigne 1167 : un métier qui ne reprend aucun choix est reconnu comme tel', () => {
  const choix = { actions: ['creer'], activites: ['instruments_objets_art'] };
  assert.strictEqual(R.cmrSansAucunChoix({ actions: ['former'], activites: ['clients'] }, choix), true);
  assert.strictEqual(R.cmrSansAucunChoix({ actions: ['creer'], activites: [] }, choix), false);
  assert.strictEqual(R.cmrSansAucunChoix({ actions: [], activites: [], signatureRome: { activites: ['instruments_objets_art'] } }, choix), false, 'la signature officielle compte');
  assert.strictEqual(R.cmrSansAucunChoix({ actions: ['former'] }, { actions: [], activites: [] }), false, 'rien de choisi : personne n’est écarté');
});

test('consigne 1171 : « Explorer les métiers » compare les compétences officielles ; sans elles, rien ne change', () => {
  const { COMPETENCES_ROME } = require('../data/competencesRome.js');
  const couturier = fiche('Couturier'), menuisier = fiche('Menuisier');
  // Des gestes cochés en commun (fabriquer, découper, des machines) ne suffisent plus à rapprocher le bois du tissu.
  const avant = R.cmrRessemble(couturier, menuisier, MOBILITES_ROME), apres = R.cmrRessemble(couturier, menuisier, MOBILITES_ROME, COMPETENCES_ROME);
  assert.ok(avant > 0.3 && apres < 0.3, avant + ' / ' + apres);
  const liste = (o) => R.cmrRefaire(M.baseMetiers, [], [couturier], [], Object.assign({ max: Infinity }, opts, o)).liste.map((x) => x.m.nom);
  assert.ok(liste().includes('Menuisier'));
  assert.ok(!liste({ competences: COMPETENCES_ROME }).includes('Menuisier'));
  // Un métier sans compétences écrites garde la comparaison d'avant.
  const sansCode = Object.assign({}, menuisier, { rome: 'Z9999' });
  assert.strictEqual(R.cmrPartCompetences(couturier, sansCode, COMPETENCES_ROME), null);
  assert.strictEqual(R.cmrRessemble(couturier, sansCode, MOBILITES_ROME, COMPETENCES_ROME), R.cmrRessemble(couturier, sansCode, MOBILITES_ROME));
  assert.ok(Math.abs(R.cmrPartCompetences(couturier, couturier, COMPETENCES_ROME) - 1) < 1e-9);
});

test('consigne 1181 : sous la note demandée, des pistes à regarder, jamais mêlées à la liste', () => {
  const aime = fiche('Serveur en restauration');
  const notes = { 'Barista': 0.9, 'Barman / Employé de café': 0.8, 'Crêpier': 0.7, 'Sommelier': 0.6 };
  const o = Object.assign({ max: Infinity, note: (m) => notes[m.nom] || 0.1, aussi: () => true }, opts);
  const r = R.cmrRefaire(M.baseMetiers, [], [aime], [], o);
  const liste = r.liste.map((x) => x.m.nom);
  // Liste trop courte : le repli garde jusqu'à six métiers au-dessus de 0,5 ; rien n'est alors répété dans les autres pistes.
  assert.ok(r.aussi.every((x) => !liste.includes(x.m.nom) && x.n >= 0.65 && x.n < 0.75));
  const sures = {}; R.cmrRefaire(M.baseMetiers, [], [aime], [], Object.assign({ max: Infinity }, opts)).liste.slice(0, 9).forEach((x) => { sures[x.m.nom] = 0.9; });
  const autres = Object.assign({}, sures, { 'Crêpier': 0.7, 'Sommelier': 0.6 });
  delete autres['Barista']; autres['Barista'] = 0.7;
  const r2 = R.cmrRefaire(M.baseMetiers, [], [aime], [], Object.assign({}, o, { note: (m) => autres[m.nom] || 0.1 }));
  assert.ok(r2.aussi.some((x) => x.m.nom === 'Barista'), 'une piste juste sous la note est proposée à part');
  assert.ok(!r2.aussi.some((x) => x.n < 0.65), 'jamais sous le plancher');
  assert.strictEqual(R.cmrRefaire(M.baseMetiers, [], [aime], [], Object.assign({}, o, { aussi: null })).aussi, undefined);
});

test('consigne 1181 : le métier le plus proche ne recule pas parce qu’il ressemble un peu à un métier écarté', () => {
  const aime = fiche('Ouvrier paysagiste / Jardinier'), ecarte = fiche('Fleuriste');
  const proche = fiche("Agent d'entretien des espaces verts");
  assert.ok(R.cmrRessemble(proche, aime, MOBILITES_ROME) > R.cmrRessemble(proche, ecarte, MOBILITES_ROME));
  const o = Object.assign({ max: Infinity, note: () => 0.9 }, opts);
  const sans = R.cmrRefaire(M.baseMetiers, [], [aime], [], o).liste.map((x) => x.m.nom);
  const avec = R.cmrRefaire(M.baseMetiers, [], [aime], [ecarte], o).liste.map((x) => x.m.nom).filter((n) => sans.includes(n));
  assert.ok(avec.indexOf(proche.nom) <= sans.filter((n) => n !== ecarte.nom).indexOf(proche.nom));
});

test('consigne 1183 : qui a choisi des animaux les voit d’abord, même avec peu d’offres', () => {
  const oui = [fiche('Vendeur en animalerie')], non = [fiche('Vétérinaire')];
  const notes = { 'Toiletteur animalier': 0.84, "Éleveur d'animaux de compagnie": 0.82, "Gardien d'animaux": 0.61, 'Barista': 0.99, "Dresseur animalier": 0.3 };
  const o = { note: (m) => notes[m.nom] || 0.1, oui, non, mobilites: MOBILITES_ROME };
  const noms = R.cmrAnimaux(M.baseMetiers, { activites: ['animaux_compagnie', 'clients'] }, o).map((x) => x.m.nom);
  assert.deepStrictEqual(noms, ['Toiletteur animalier', "Éleveur d'animaux de compagnie", "Gardien d'animaux"]);
  // Sans animaux choisis, rien ne change pour personne.
  assert.deepStrictEqual(R.cmrAnimaux(M.baseMetiers, { activites: ['clients'] }, o), []);
});
