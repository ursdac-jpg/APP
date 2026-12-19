// CV fictifs pour essayer la demande qui LIT un CV (extraction-cv.md, avec ou sans le préambule « plusieurs documents » et la lettre).
// À charger dans la page de l'application ouverte en local :
//   const s = document.createElement('script'); s.src = '/docs/essais_prompts/extraction-cv/profils.js'; document.head.appendChild(s);
// Puis : ESSAIS_EXTRACTION.message('x1_photo') rend le message exactement comme l'application le copie.
(function () {
  // Un seul CV, lu par photo : colonnes mélangées, codes parasites, un intitulé mal lu, mois conservés, une année seule.
  var PHOTO = [
    'Sandrine MOREL', 'Compétences Bergerac, 24100 comportementales', '14 rue des Tanneurs', 'Rigueur NI', 'Organisation A', 'Sens du contact', 'sandrine.morel@exemple.fr 06 00 00 00 01',
    'EXPÉRIENCES PROFESSIONNELLES', 'Agent de restauration collective — Collège Jean Moulin, Bergerac', 'Sept. 2021 à ce jour', 'Préparation des entrées froides', 'Service au self', 'Nettoyage de la plonge et respect des règles HACCP',
    'Employée de libre service — Intermarché (2019)', 'Mise en rayon, rotation des dates, étiquetage',
    'Stage aide-cuisinière — Restaurant Le Cèdre, mars 2018', 'Épluchage, dressage des assiettes',
    'FORMATIONS', 'CAP cuisine, GRETA Périgueux, 2018', 'SsT 2022 (Croix-Rouge)', 'LANGUES Anglais A2', 'CENTRES D’INTÉRÊT Football en club depuis 12 ans, lecture', 'Permis B', 'médico-sociale'
  ].join('\n');

  // Un seul CV très chargé : huit emplois, beaucoup de missions (longueur de la réponse).
  function emploi(poste, ent, ville, dates, missions) { return poste + ' - ' + ent + ', ' + ville + ' (' + dates + ')\n' + missions.map(function (m) { return '- ' + m; }).join('\n'); }
  var LONG = [
    'Julien LAFARGUE - Responsable de magasin', '24000 Périgueux - julien.lafargue@exemple.fr - 06 00 00 00 02',
    'Vingt ans de commerce, dont six comme adjoint de magasin. Je recherche un poste de responsable.',
    'EXPÉRIENCES',
    emploi('Adjoint de magasin', 'Gamm Vert', 'Ribérac', '2020 - 2026', ['Gestion des plannings de 8 personnes', 'Ouverture et fermeture du magasin', 'Suivi des stocks et passation des commandes', 'Animation des ventes saisonnières', 'Traitement des réclamations clients', 'Suivi de la caisse et remises en banque', 'Accueil et intégration des nouveaux vendeurs', 'Entretiens annuels de deux salariés']),
    emploi('Chef de rayon', 'Intermarché', 'Ribérac', '2016 - 2020', ['Commandes du rayon bricolage et jardin', 'Mise en place des promotions', 'Inventaires trimestriels', 'Encadrement de 3 employés', 'Négociation avec les fournisseurs locaux', 'Contrôle des prix et de l’étiquetage']),
    emploi('Vendeur', 'Weldom', 'Périgueux', '2013 - 2016', ['Conseil aux clients en quincaillerie et peinture', 'Préparation de devis', 'Mise en rayon', 'Encaissement', 'Découpe de bois à la demande', 'Fabrication de teintes à la machine']),
    emploi('Magasinier', 'Point P', 'Périgueux', '2011 - 2013', ['Réception et contrôle des livraisons', 'Chargement des véhicules des artisans', 'Conduite de chariot élévateur', 'Rangement de la cour matériaux', 'Saisie des bons de livraison']),
    emploi('Livreur', 'Transports Faure', 'Bergerac', '2009 - 2011', ['Tournées de livraison en 3,5 tonnes', 'Manutention des colis', 'Encaissement à la livraison', 'Entretien courant du véhicule']),
    emploi('Employé libre-service', 'Leclerc', 'Bergerac', '2008 - 2009', ['Mise en rayon de nuit', 'Gestion des dates courtes', 'Nettoyage des rayons']),
    emploi('Ouvrier paysagiste saisonnier', 'Vert Horizon', 'Sarlat', '2007 - 2008', ['Tonte', 'Taille de haies', 'Évacuation des déchets verts', 'Entretien du matériel']),
    emploi('Serveur', 'Brasserie du Marché', 'Sarlat', 'été 2006', ['Service en salle et en terrasse', 'Encaissement', 'Mise en place']),
    'ENGAGEMENTS', 'Trésorier du club de football de Ribérac depuis 2018 : tenue des comptes, organisation de la buvette, demandes de subventions',
    'FORMATIONS', 'BTS Management des unités commerciales, CFA de Périgueux, 2016', 'Bac professionnel Commerce, lycée Albert Claveille, 2006',
    'CERTIFICATIONS', 'CACES 3 (AFTRAL, Bergerac, juin 2022)', 'Sauveteur secouriste du travail (2023)', 'Habilitation électrique BS', 'Certiphyto',
    'LOGICIELS : Excel, EBP Gestion commerciale', 'LANGUES : Anglais intermédiaire, Espagnol scolaire', 'PERMIS : B et BE, véhicule personnel', 'LOISIRS : Football, bricolage, pêche'
  ].join('\n');

  // CV écrit avec des fautes : expérience personnelle, handicap écrit par la personne, pas de permis dit, une incohérence de dates.
  var FRAGILE = [
    'mme nadia BENALI', '8 allé des lilas 87100 limoges', 'tel 06 00 00 00 03', 'née le 12/04/1979',
    'je cherche du travail dans le ménage', 'RQTH reconnue en 2021',
    'experiences', 'femme de menage chez des particuliers (cesu) 2015 2019 : repassage, menage, les vitres, je faisait aussi les courses pour une dame agée',
    'agent d entretien societe PROPRE NET 2019 - 2020', 'netoyage de bureaux le soir, sortir les poubelles',
    'agent d entretien clinique saint martin 2019', 'bio nettoyage des chambres',
    'je me suis occupé de mes 3 enfants et de mon pere malade de 2008 a 2015 (repas, medicaments, papiers, rendez vous)',
    'formation', 'savoir lire ecrire compter, francais langue etrangere 2009',
    'je parle arabe et francais', 'benevole au resto du coeur'
  ].join('\n');

  // Plusieurs documents : deux CV qui ne disent pas la même chose, une lettre de recommandation, une offre.
  var CV1 = [
    'Karim DUBOIS - Préparateur de commandes', 'karim.dubois@exemple.fr - 06 00 00 00 04 - 33500 Libourne',
    'Préparateur de commandes, LogiSud, Libourne, 2019 à 2023 : préparation des colis, contrôle des quantités, filmage des palettes',
    'Manutentionnaire, Intérim Plus, 2017 à 2018 : déchargement de camions, rangement',
    'CACES 1, 3', 'Permis B', 'Loisirs : musculation trois fois par semaine depuis 2015'
  ].join('\n');
  var CV2 = [
    'Karim DUBOIS', 'Libourne',
    'Cariste préparateur - LogiSud (2019-2024) : conduite de chariot CACES 3, réception des marchandises, préparation de commandes au scanner',
    'Vendeur, Sport 2000, Libourne, 2015-2017 : conseil clients, encaissement',
    'Bac professionnel Logistique, 2015', 'Anglais : notions'
  ].join('\n');
  var RECO = 'Je soussigné M. Lefort, chef d’entrepôt chez LogiSud, atteste que M. Dubois a travaillé dans notre équipe. Toujours ponctuel, il formait les nouveaux intérimaires à l’usage du scanner et veillait à la propreté de la zone de quai. Il a participé à l’inventaire annuel.';
  var MOTIV = 'Madame, Monsieur, passionné par la logistique, je maîtrise le logiciel SAP et j’ai dirigé une équipe de dix personnes. Je souhaite rejoindre votre entreprise.';
  var OFFRE = 'Entrepôts Girondins recherche un cariste (H/F) à Libourne : CACES 3 exigé, réception et expédition, saisie au scanner, inventaires, respect des consignes de sécurité, travail en équipe. CDI, horaires 2x8.';

  var SEULS = { x1_photo: PHOTO, x2_tres_long: LONG, x3_fautes: FRAGILE };
  var GROUPES = { y1_plusieurs: { lettre: false }, y2_avec_lettre: { lettre: true } };

  function message(nom) {
    if (SEULS[nom]) { return promptCache('extraction-cv', SEULS[nom]); }
    var g = GROUPES[nom];
    if (!g) { throw new Error('profil inconnu : ' + nom); }
    var doc = function (type, texte) { return { type: type, texte: texte, nom: '', relu: true }; };
    _cmaEtat = { facon: 'depot', docs: [doc('cv', CV1), doc('cv', CV2), doc('lettre-recommandation', RECO), doc('lettre-motivation', MOTIV)], ouvert: 'cv',
      lettre: { veut: g.lettre, mode: 'plafond', max: 1500 }, offre: OFFRE };
    dossier.preferencesIAParType = dossier.preferencesIAParType || {};
    dossier.preferencesIAParType.lettre = Object.assign({}, dossier.preferencesIAParType.lettre, { plafondCaracteres: 1500 });
    return _cmaPromptComplet(cmaTexteApresConsigne(_cmaEtat));
  }
  window.ESSAIS_EXTRACTION = { noms: Object.keys(SEULS).concat(Object.keys(GROUPES)), message: message };
})();
