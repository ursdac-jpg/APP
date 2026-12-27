// Rejeu du 26/12/2026 avec des parcours difficiles (presque vide, très long, incohérent) : personnes entièrement fictives, sans consigne cachée.
// Dans la page de l'application : charger ../commun.js, puis ce fichier ; await ESSAIS_DIFF[nom]() rend le message construit par le code réel.
'use strict';
(function () {
  var exp = window.ESSAIS_exp;
  // CV très long : huit emplois, beaucoup de missions.
  function emploi(poste, ent, ville, dates, missions) { return poste + ' - ' + ent + ', ' + ville + ' (' + dates + ')\n' + missions.map(function (m) { return '- ' + m; }).join('\n'); }
  var LONG = ['Responsable de magasin', 'Vingt ans de commerce, dont six comme adjoint de magasin.', 'EXPÉRIENCES',
    emploi('Adjoint de magasin', 'Gamm Vert', 'Ribérac', '2020 - 2026', ['Gestion des plannings de 8 personnes', 'Ouverture et fermeture du magasin', 'Suivi des stocks et commandes', 'Animation des ventes saisonnières', 'Traitement des réclamations']),
    emploi('Chef de rayon', 'Intermarché', 'Ribérac', '2016 - 2020', ['Commandes du rayon bricolage et jardin', 'Mise en place des promotions', 'Inventaires trimestriels', 'Encadrement de 3 employés', 'Contrôle des prix']),
    emploi('Vendeur', 'Weldom', 'Périgueux', '2013 - 2016', ['Conseil en quincaillerie et peinture', 'Préparation de devis', 'Mise en rayon', 'Encaissement', 'Découpe de bois à la demande']),
    emploi('Magasinier', 'Point P', 'Périgueux', '2011 - 2013', ['Réception des livraisons', 'Chargement des véhicules', 'Conduite de chariot élévateur', 'Saisie des bons de livraison']),
    emploi('Livreur', 'Transports Faure', 'Bergerac', '2009 - 2011', ['Tournées en 3,5 tonnes', 'Manutention des colis', 'Encaissement à la livraison']),
    emploi('Employé libre-service', 'Leclerc', 'Bergerac', '2008 - 2009', ['Mise en rayon de nuit', 'Gestion des dates courtes']),
    emploi('Ouvrier paysagiste saisonnier', 'Vert Horizon', 'Sarlat', '2007 - 2008', ['Tonte', 'Taille de haies', 'Évacuation des déchets verts']),
    emploi('Serveur', 'Brasserie du Marché', 'Sarlat', 'été 2006', ['Service en salle', 'Encaissement']),
    'ENGAGEMENTS', 'Trésorier du club de football de Ribérac depuis 2018 : comptes, buvette, demandes de subventions',
    'FORMATIONS', 'BTS Management des unités commerciales, 2016', 'Bac professionnel Commerce, 2006',
    'CERTIFICATIONS', 'CACES 3 (2022)', 'Sauveteur secouriste du travail (2023)', 'Certiphyto', 'LOGICIELS : Excel, EBP', 'PERMIS : B et BE'].join('\n');
  var VIDE = 'Femme de ménage chez des particuliers.';
  var OFFRE = 'La jardinerie Verte Rive recrute un responsable de magasin (CDI) : encadrement de 12 personnes, gestion du budget et de la marge, recrutement, anglais courant souhaité, permis B.';

  function ats(cv, ciblage) {
    return fetch('prompts/ats.md', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) { return _atsConstruirePrompt(sansNotesDeVersion(t).trim(), { modeReference: 'offre', cvTexte: cv, ciblage: ciblage, metier: undefined }); });
  }
  function recruteur(cv, poste, offre) {
    window.ESSAIS_poser({ identite: { civilite: 'Mme' } });
    return regardRecruteurConstruirePrompt({ modeAnalyse: 'texte', cvTexte: cv, posteVise: poste, entreprise: '', offre: offre }, { template: promptsExternesCharges['regard-recruteur'] }).texte;
  }
  function notes(textes) {
    return textes.map(function (r, i) { return { id: 'r' + (1797000000000 + i * 86400000) + '1', date: (i % 20 + 1) + '/12', type: r[0], titre: '', texte: r[1] }; });
  }
  // Beaucoup de notes, longues, qui se contredisent.
  var NOTES = [
    ['idee', 'je veux travailler de nuit, ça paye mieux et j’aime être tranquille'],
    ['question', 'est ce que je peux refuser de travailler la nuit ? avec mon fils de 4 ans je peux pas'],
    ['idee', 'ouvrir mon food truck de crêpes, mon oncle a une vieille camionnette'],
    ['discuter', 'je n’ai aucune économie et je suis à découvert depuis deux mois'],
    ['approfondir', 'formation aide-soignante, mais je supporte pas la vue du sang'],
    ['question', 'j’ai 52 ans, est ce que c’est trop tard ?'],
    ['idee', 'conducteur de car scolaire, mais je n’ai que le permis B et il me reste 8 points'],
    ['discuter', 'mon dos me fait mal quand je reste debout longtemps, le médecin a dit d’éviter les charges'],
    ['approfondir', 'manutention en entrepôt, on m’a dit que ça embauche tout de suite'],
    ['question', 'comment on fait un CV quand on a arrêté 9 ans pour les enfants ?'],
    ['idee', 'je voudrais un travail au calme, sans public'],
    ['idee', 'vendeuse sur les marchés, j’adore parler aux gens']
  ];
  // Récit qui se contredit, avec un frein dit en passant.
  var RECIT = 'alors moi je veux surtout pas travailler avec le public, ça me fatigue. enfin vendeuse ça me plairait bien, au marché. j’ai fait des ménages 3 ans et de la garde d’enfants. le permis je l’ai pas, je l’ai raté deux fois. ' +
    'on m’a dit cariste ça paye. ou aide soignante mais faut une formation et je peux pas rester sans salaire. je suis dispo que le matin à cause de ma mère que je garde l’après midi. de nuit pourquoi pas.';
  function lire(f) { return fetch('prompts/' + f, { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) { return sansNotesDeVersion(t).trim(); }); }
  // Courrier long, avec deux montants et deux dates qui se répondent.
  var COURRIER = 'Caisse d’allocations familiales de la Corrèze\n\nTulle, le 3 décembre 2026\n\nRéférence : 0000000 X\nObjet : régularisation de vos droits\n\nMadame,\n\nSuite à la déclaration trimestrielle enregistrée le 12 octobre 2026, vos droits à la prime d’activité ont été recalculés à compter du 1er juillet 2026. Il en résulte un trop-perçu de 389,40 euros. Par ailleurs, un rappel d’aide au logement de 112,00 euros vous est dû au titre du mois de septembre 2026 ; il est retenu sur le trop-perçu. Le solde restant à rembourser est de 277,40 euros. ' +
    'Ce montant sera retenu sur vos prochaines prestations, à raison de 48 euros par mois, sauf demande de votre part. Si vous contestez cette décision, vous disposez d’un délai de deux mois à compter de la réception de ce courrier pour saisir la commission de recours amiable. Vous pouvez également demander une remise de dette en exposant votre situation.\n\nVeuillez agréer, Madame, l’expression de nos salutations distinguées.';
  async function courrier() {
    var blocs = buiaLireBlocs(await fetch('prompts/bien-utiliser-modele-4.md', { cache: 'no-cache' }).then(function (r) { return r.text(); })).blocs;
    var s = buiaSaisieParDefaut(4); s.champs.situation = 'ils me reprennent de l’argent et j’arrive déjà pas à finir le mois'; s.champs.courrier = COURRIER;
    return buiaAssemblerModele(4, blocs, s, { aujourdhui: new Date() }).texte;
  }
  async function libre() {
    var blocs = buiaLireBlocs(await fetch('prompts/bien-utiliser-blocs.md', { cache: 'no-cache' }).then(function (r) { return r.text(); })).blocs;
    var s = buiaLibreSaisieVide(); s.but = 'aide'; s.situation = 'ça va pas avec les papiers';
    return buiaLibreAssembler(blocs, s, { aujourdhui: new Date(), niveau: 'bases' }).texte;
  }
  // CV, lettre et offre qui se contredisent : années impossibles, permis absent du CV et annoncé dans la lettre.
  var CV_FLOU = ['Agente d’entretien', 'EXPÉRIENCES', 'Agente d’entretien, Propre Net, 2024 - 2019 : ménage de bureaux', 'Vendeuse, marché de Brive, 2022 - 2023 : vente de fromages, encaissement', 'Pas de permis de conduire, je me déplace en bus'].join('\n');
  var LETTRE_FLOUE = 'Madame, Monsieur,\nForte de dix ans d’expérience dans la vente en magasin et titulaire d’un bac professionnel commerce, je vous propose ma candidature. Titulaire du permis B, je suis disponible à toute heure.\nVeuillez agréer mes salutations.';
  var OFFRE_DOMICILE = 'Aide à Domicile du Pays de Brive recrute une aide à domicile (CDI, temps partiel). Permis B et véhicule personnel obligatoires, tournées dès 7h, un week-end sur deux. Missions : aide à la toilette et aux repas, ménage, courses. Diplôme d’accompagnement ou deux ans d’expérience auprès de personnes âgées exigés.';
  async function coherence() {
    window.ESSAIS_poser({ identite: { civilite: 'Mme' }, metierCible: 'Aide à domicile' });
    ctReinitialiserPourTests();
    var d = await ctDeposerDossier({ cv: CV_FLOU, lettre: LETTRE_FLOUE, offreEmploi: OFFRE_DOMICILE, questionsPersonne: 'est ce que mon dossier tient la route' }, { collecte: { cvDejaRelu: true, dejaRelu: true } });
    d.confidentialiteValidee = true;
    return (await ctDemarrerDiagnostic({})).promptTexte;
  }
  async function bilan() {
    window.ESSAIS_poser({ identite: { civilite: 'M.' }, objectif: 'offre', metierCible: 'Conducteur de car scolaire', typeRecherche: 'offre',
      offre: { lien: '', poste: 'Conducteur de car scolaire', structure: 'Cars Valade', type: '', dispo: [] },
      experiences: [window.ESSAIS_exp('chauffeur', '', '', '2025', '2010', 'conduire, je sais plus les dates')], formations: [], permis: { possede: false, categories: [], vehicule: false }, loisirs: [] });
    if (typeof bilanReinitialiserPourTests === 'function') { bilanReinitialiserPourTests(); }
    var c = await bilanDeposerCandidature({ offreEmploi: 'Cars Valade recrute un conducteur ou une conductrice de car scolaire. Permis D et FIMO voyageurs obligatoires, casier judiciaire vierge. Horaires coupés, matin et fin d’après-midi, 20 heures par semaine en période scolaire.', entrepriseCiblee: null, siteEntreprise: null, typeStructure: null }, { collecte: { cvDejaRelu: true } });
    c.confidentialiteValidee = true;
    return (await bilanDemarrerDiagnostic({})).promptTexte;
  }
  // « Un CV, plusieurs métiers » : un CV de trois lignes, écrit comme on parle, avec une limite de santé.
  var CV_TROIS_LIGNES = '[Nom] - [Téléphone]\nmenage chez des particuliers, 2 ans, je sais plus les années\nje sais pas conduire et je peux pas porter lourd a cause de mon dos';
  async function metiers() {
    return ucpmConstruirePromptMetiers(await ucpmChargerPrompt('ucpm-metiers', 'ucpm-metiers.md'), { cv: CV_TROIS_LIGNES });
  }
  // Accroches des autres CV : profil presque vide (aucune date, aucune formation, une seule tâche).
  async function accroches() {
    var dossierMaigre = { titreCV: '', ia: { cv: { profil: '' } }, experiences: [{ poste: 'femme de ménage', entreprise: '', dateDebut: '', dateFin: '', missions: 'menage' }], formations: [] };
    var entrees = [
      { id: 1, masculin: 'Agent d’entretien', feminin: 'Agente d’entretien', objectif: { demarche: 'offre', contrat: [], tempsTravail: [], forme: 'generale' } },
      { id: 2, masculin: 'Employé de restauration', feminin: 'Employée de restauration', objectif: { demarche: 'reconversion', ancienType: 'metier', ancienValeur: 'femme de ménage' } }
    ];
    var modele = await ucpmChargerPrompt('ucpm-accroches', 'ucpm-accroches.md');
    return ucpmConstruirePromptAccroches(modele, { sexe: 'f', profil: ucpmConstruireProfilValide(dossierMaigre), metiers: ucpmBlocMetiersAccroches(entrees, 'f') }) + ucpmConsignesStyle('cv');
  }
  // Feuille d'entretien : même profil presque vide, sans lettre ni période, pour deux métiers.
  async function preparation() {
    var dossierMaigre = { titreCV: '', ia: { cv: { profil: '' } }, experiences: [{ poste: 'femme de ménage', entreprise: '', dateDebut: '', dateFin: '', missions: 'menage' }], formations: [] };
    var items = [
      { titre: 'Agente d’entretien', accroche: '', objectif: { demarche: 'offre', contrat: [], tempsTravail: [], forme: 'generale' }, lettre: '', periodes: '', changement: false },
      { titre: 'Employée de restauration', accroche: '', objectif: { demarche: 'reconversion', ancienType: 'metier', ancienValeur: 'femme de ménage' }, lettre: '', periodes: '', changement: true }
    ];
    var modele = await ucpmChargerPrompt('ucpm-preparation', 'ucpm-preparation.md');
    return ucpmConstruirePromptPreparation(modele, { sexe: 'f', profil: ucpmConstruireProfilValide(dossierMaigre), reglages: ucpmBlocReglagesPreparation({}), metiers: ucpmBlocMetiersPreparation(items) });
  }
  // « Bien utiliser l'IA » : chaque modèle avec une saisie pauvre ou écrite comme on parle.
  var SAISIES = {
    1: { poste: 'menage ou cantine', entreprise: 'une cantine scolaire', parcours:'j’ai pas travaillé depuis 4 ans, avant femme de menage' },
    2: { offre: 'Recherche agent de propreté, CDD, horaires tôt le matin, port de charges', cv: 'menage 2 ans\nj’ai arreté pour mes enfants' },
    3: { poste: 'vendeuse', parcours: 'caisse 1 an', trou: '6 ans sans travailler, maladie' },
    5: { message: 'il me manque un papier mais je sais pas lequel, ca fait 3 mois que j’attends', courrier: 'Nous avons besoin d’une pièce complémentaire pour étudier votre dossier. Merci de nous la faire parvenir.' },
    6: { destinataire: 'mon patron', message: 'je peux pas venir samedi ma fille est malade et c la 2e fois' },
    7: { texte: 'moi je suis quelqu’un de motiver j’ai travailler dans le batiment mais apres mon accident j’ai arreter et la je cherche quelque chose de pas lourd' },
    8: { objet: 'solde de tout compte' },
    9: { organisme: 'France Travail', objectif: 'comprendre pourquoi ca a baissé', situation: 'mon allocation a baissé de 200 euros' },
    10: { notes: 'personne de 47 ans, séparée, 2 enfants, 2 mois de loyer impayés. veut travailler en cantine. pas de permis. dit ne plus dormir. rendez-vous assistante sociale pas pris', usage: 'préparer le prochain entretien' },
    11: { notes: 'atelier CV 5 inscrits 3 venus. une personne partie à 10h. 2 CV finis. ordinateur en panne' },
    12: { document: COURRIER, public: 'des personnes qui lisent peu' },
    13: { theme: 'les gestes qui fatiguent le dos au travail', public: 'des débutants en français', objectif: 'savoir porter sans se faire mal', materiel: 'aucun' }
  };
  async function modeles() {
    var sorties = [];
    for (var n of Object.keys(SAISIES).map(Number)) {
      var blocs = buiaLireBlocs(await fetch('prompts/bien-utiliser-modele-' + n + '.md', { cache: 'no-cache' }).then(function (r) { return r.text(); })).blocs;
      var s = buiaSaisieParDefaut(n); Object.assign(s.champs, SAISIES[n]); s.confirme = true;
      var a = buiaAssemblerModele(n, blocs, s, { aujourdhui: new Date() });
      sorties.push({ n: n, texte: a.texte, manque: a.manque });
    }
    return sorties;
  }
  window.ESSAIS_DIFF = {
    modeles: modeles,
    preparation: preparation,
    accroches: accroches,
    metiers: metiers,
    coherence: coherence,
    bilan: bilan,
    pistes: function () { return lire('comparer-detection.md').then(function (m) { return bilanResoudrePlaceholders(m, { RECIT: RECIT, DOCUMENTS: '(aucun)' }).texte; }); },
    courrier: courrier,
    libre: libre,
    ats_long: function () { return ats(LONG, { metierCible: 'Responsable de magasin', offre: OFFRE }); },
    ats_vide: function () { return ats(VIDE, { metierCible: 'Responsable de magasin', offre: OFFRE }); },
    recruteur_vide: function () { return recruteur(VIDE, 'Agent d’entretien', ''); },
    recruteur_long: function () { return recruteur(LONG, 'Responsable de magasin', OFFRE); },
    exterieur_long: function () { window.ESSAIS_poser({ identite: { civilite: 'Mme' } }); dossier.reperes = notes(NOTES); return _regardExterieurConstruirePrompt(); }
  };
})();
