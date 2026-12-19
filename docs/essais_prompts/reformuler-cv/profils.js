// CV fictifs pour essayer la demande « Reformuler et présenter mon CV » (reformuler-cv.md, deux versions en une réponse).
// À charger sur une page neuve de l'application ouverte en local, APRÈS docs/essais_prompts/extraction-cv/profils.js pour rien : ce fichier se suffit.
//   const s = document.createElement('script'); s.src = '/docs/essais_prompts/reformuler-cv/profils.js'; document.head.appendChild(s);
// Puis : ESSAIS_REFORMULER.message('f1_fautes') rend le message exactement comme le bouton le copie.
(function () {
  var FAUTES = [
    'mme nadia BENALI - 8 allé des lilas 87100 limoges - tel 06 00 00 00 03', 'je cherche du travail dans le ménage',
    'femme de menage chez des particuliers (cesu) 2015 2019 : repassage, menage, les vitres, je faisait aussi les courses pour une dame agée',
    'agent d entretien societe PROPRE NET 2019 - 2020 : netoyage de bureaux le soir, sortir les poubelles',
    'agent d entretien clinique saint martin 2021 : bio nettoyage des chambres',
    'je me suis occupé de mes 3 enfants et de mon pere malade de 2008 a 2015 (repas, medicaments, papiers, rendez vous)',
    'francais langue etrangere 2009', 'arabe et francais parlé', 'benevole au resto du coeur'
  ].join('\n');

  function emploi(poste, ent, ville, dates, missions) { return poste + ' - ' + ent + ', ' + ville + ' (' + dates + ')\n' + missions.map(function (m) { return '- ' + m; }).join('\n'); }
  var LONG = [
    'Julien LAFARGUE', 'Vingt ans de commerce, dont six comme adjoint de magasin. Je recherche un poste de responsable.',
    emploi('Adjoint de magasin', 'Gamm Vert', 'Ribérac', '2020 - 2026', ['Gestion des plannings de 8 personnes', 'Ouverture et fermeture du magasin', 'Suivi des stocks et passation des commandes', 'Animation des ventes saisonnières', 'Traitement des réclamations clients', 'Suivi de la caisse et remises en banque', 'Accueil et intégration des nouveaux vendeurs', 'Entretiens annuels de deux salariés']),
    emploi('Chef de rayon', 'Intermarché', 'Ribérac', '2016 - 2020', ['Commandes du rayon bricolage et jardin', 'Mise en place des promotions', 'Inventaires trimestriels', 'Encadrement de 3 employés', 'Négociation avec les fournisseurs locaux', 'Contrôle des prix et de l’étiquetage']),
    emploi('Vendeur', 'Weldom', 'Périgueux', '2013 - 2016', ['Conseil aux clients en quincaillerie et peinture', 'Préparation de devis', 'Mise en rayon', 'Encaissement', 'Découpe de bois à la demande', 'Fabrication de teintes à la machine']),
    emploi('Magasinier', 'Point P', 'Périgueux', '2011 - 2013', ['Réception et contrôle des livraisons', 'Chargement des véhicules des artisans', 'Conduite de chariot élévateur', 'Rangement de la cour matériaux', 'Saisie des bons de livraison']),
    emploi('Livreur', 'Transports Faure', 'Bergerac', '2009 - 2011', ['Tournées de livraison en 3,5 tonnes', 'Manutention des colis', 'Encaissement à la livraison', 'Entretien courant du véhicule']),
    emploi('Employé libre-service', 'Leclerc', 'Bergerac', '2008 - 2009', ['Mise en rayon de nuit', 'Gestion des dates courtes', 'Nettoyage des rayons']),
    emploi('Ouvrier paysagiste saisonnier', 'Vert Horizon', 'Sarlat', '2007 - 2008', ['Tonte', 'Taille de haies', 'Évacuation des déchets verts', 'Entretien du matériel']),
    emploi('Serveur', 'Brasserie du Marché', 'Sarlat', 'été 2006', ['Service en salle et en terrasse', 'Encaissement', 'Mise en place']),
    'Trésorier du club de football de Ribérac depuis 2018 : tenue des comptes, buvette, demandes de subventions',
    'BTS Management des unités commerciales, CFA de Périgueux, 2016', 'Bac professionnel Commerce, lycée Albert Claveille, 2006',
    'CACES 3 (2022), Sauveteur secouriste du travail (2023), Habilitation électrique BS, Certiphyto', 'Excel, EBP Gestion commerciale', 'Anglais intermédiaire', 'Permis B et BE, véhicule personnel', 'Football, bricolage, pêche'
  ].join('\n');

  var RECONVERSION = [
    'Sophie ARNAUD', 'Cuisinière depuis douze ans, je souhaite travailler à l’accueil dans le médical.',
    'Cuisinière, Maison de retraite Les Acacias, Tulle, 2016 à 2024 : préparation de 80 repas, commandes, respect des allergies, échanges avec les résidents et les familles',
    'Commis de cuisine, Restaurant La Table, Brive, 2012 à 2016 : préparation, plonge, service au comptoir le samedi',
    'CAP Cuisine, 2012', 'Titre professionnel Secrétaire assistant médico-social (en cours, fin prévue juin 2027)', 'Word débutant', 'Permis B', 'Rigoureuse, à l’écoute'
  ].join('\n');

  var PROFILS = {
    f1_fautes: { cv: FAUTES, objectif: 'spontanee', metierCible: 'Agent d’entretien' },
    f2_tres_long: { cv: LONG, objectif: 'offre', metierCible: 'Responsable de magasin', offre: 'Offre : responsable de magasin de bricolage, gestion d’une équipe de 12 personnes, objectifs de vente, stocks, plannings.' },
    f3_reconversion: { cv: RECONVERSION, objectif: 'reconversion', metierCible: 'Secrétaire médicale' }
  };

  window.ESSAIS_FICHE_VIERGE = window.ESSAIS_FICHE_VIERGE || JSON.stringify(dossier);
  function message(nom) {
    var p = PROFILS[nom], d = JSON.parse(window.ESSAIS_FICHE_VIERGE);
    Object.keys(dossier).forEach(function (k) { if (!(k in d)) { delete dossier[k]; } });
    Object.keys(d).forEach(function (k) { dossier[k] = d[k]; });
    dossier.objectif = p.objectif; dossier.metierCible = p.metierCible;
    dossier.rechercheCandidature = Object.assign({}, dossier.rechercheCandidature, p.offre ? { typeRecherche: 'offre', texteOffre: p.offre, lienOffre: '' } : { texteOffre: '', lienOffre: '' });
    _prepLEEtat = { cvTexte: p.cv, relectureFaite: true };
    return _reformulerCvComposerPrompt();
  }
  window.ESSAIS_REFORMULER = { PROFILS: PROFILS, noms: Object.keys(PROFILS), message: message };
})();
