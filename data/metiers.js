/* ============================================================
   metiers.js — Moteur de rapprochement métiers ERIP
   ------------------------------------------------------------
   Fichier autonome contenant :
   1. La base des fiches métiers (baseMetiers)
   2. Le moteur de score (rechercherMetiers)

   Le vocabulaire (activites, actions, environnement,
   savoirFaire, savoirEtre) est aligné sur les identifiants et
   libellés de l'Assistant Parcours Professionnel :
   - activites : clients, machines, enfants, personnes_agees,
     collegues, seul, exterieur, magasin, bureau, deplacement
   - actions : organiser, reparer, conseiller, vendre, transporter,
     nettoyer, former, soigner, cuisiner, construire, analyser, creer
   - environnement : bureau, usine, route, domicile, magasin,
     exterieur, sante, cuisine
   (Le champ valeurs des fiches a ete retire le 12/11/2026, consigne 261 :
   la question sur ce qui compte pour la personne n existe plus.)

   Pour ajouter un métier : copier une fiche, adapter les champs.

   Chantier compétences (2026-09-16, docs/PLAN_COMPETENCES_2026-09-15.md
   étape 6) : avant d'inventer un nouveau libellé de savoirFaire ou de
   savoirEtre, vérifier d'abord dans data/competences.js (categorieCompetence)
   si un terme existant convient déjà -- même discipline que pour les
   identifiants activites/actions/environnement ci-dessus. Mesuré :
   129 métiers très variés (21 secteurs) ne génèrent que 70 libellés
   distincts de savoirFaire/savoirEtre au total -- cette économie ne tient
   que si le vocabulaire existant est réutilisé en priorité, faute de quoi
   le référentiel se fragmente au même rythme que les savoirs (192 libellés
   distincts, quasiment un par métier -- normal pour une connaissance
   spécifique, à éviter pour un savoir-faire/savoir-être générique).
   scripts/checkCompetences.js détecte après coup les manquements probables
   à cette règle (terme absent proche d'un terme existant).

   Fusion 2026-09-15 : les 129 fiches vivent ici en dur (65 d'origine +
   63 issues de l'ancien data/referentielMetiersERIP.js + 1 issue de
   l'ancien data/metiersComplementaires.js, fichiers supprimés). Les
   commentaires de section ci-dessous ("---------- Nom ----------")
   viennent de ces anciens fichiers et marquent encore leur origine.
   ============================================================ */

const baseMetiersDetaillees = [
  {
    // Pas de code du ROME (consigne 1090) : la seule fiche proche, D1214, ne décrit que la vente de vêtements et a sa propre page.
    noteSansFiche: "France Travail n’a pas de fiche officielle au seul nom de « Conseiller de vente » : ce métier change selon ce que vous vendez. Cherchez le nom avec le produit, par exemple « Vendeur en prêt-à-porter » ou « Vendeur en articles de sport ».",
    id: "conseiller_vente", nom: "Conseiller de vente", secteur: "Commerce et vente",    activites: ["clients", "collegues", "marchandises", "tissus_vetements"],
    actions: ["vendre", "conseiller", "expliquer_presenter", "encaisser"],
    environnement: ["magasin"],
    savoirFaire: ["Merchandising", "Gestion des stocks", "Négociation", "Persuasion", "Conseil"],
    savoirEtre: ["Relation client", "Communication", "Écoute", "Sens du service", "Accueil"],
    savoirs: ["Techniques de vente", "Connaissance des produits", "Encaissement"]
  },
  {
    id: "agent_accueil", nom: "Agent d'accueil", rome: "M1601", secteur: "Administration, gestion et bureau",    activites: ["clients", "ordinateur", "documents", "usagers_public"],
    actions: ["conseiller", "organiser"],
    environnement: ["bureau"],
    savoirFaire: ["Bureautique", "Gestion administrative", "Conseil"],
    savoirEtre: ["Accueil", "Communication", "Écoute", "Patience", "Sens du service"],
    savoirs: ["Standard téléphonique", "Procédures d'accueil"]
  },
  {
    id: "teleconseiller", nom: "Téléconseiller", rome: "D1408", secteur: "Commerce et vente",    activites: ["clients", "collegues", "ordinateur", "documents"],
    actions: ["conseiller", "vendre"],
    environnement: ["bureau", "centre_appels"],
    savoirFaire: ["Bureautique", "Négociation", "Persuasion", "Conseil"],
    savoirEtre: ["Relation client", "Communication", "Écoute", "Patience"],
    savoirs: ["Outils informatiques", "Scripts d'appel"]
  },
  {
    id: "employe_libre_service", nom: "Employé libre-service", rome: "D1507", secteur: "Commerce et vente",    activites: ["collegues", "marchandises"],
    actions: ["organiser", "nettoyer", "manutentionner_emballer"],
    environnement: ["magasin"],
    savoirFaire: ["Merchandising", "Gestion des stocks", "Entretien"],
    savoirEtre: ["Rigueur", "Organisation", "Autonomie", "Endurance"],
    savoirs: ["Rotation des produits", "Règles d'hygiène"]
  },
  {
    id: "preparateur_commandes", nom: "Préparateur de commandes", rome: "N1103", secteur: "Transport et logistique",    activites: ["machines", "collegues", "marchandises"],
    actions: ["organiser", "transporter", "gerer_stocks_acheter", "manutentionner_emballer"],
    environnement: ["usine"],
    savoirFaire: ["Logistique", "Gestion des stocks", "Conduite", "Planification"],
    savoirEtre: ["Rigueur", "Organisation", "Autonomie", "Respect des délais"],
    savoirs: ["Logiciels de gestion d'entrepôt"],
    // La recherche propose aussi ce métier à qui tape ces mots (consigne 1090 : « Agent de tri » mène d'abord au tri des déchets).
    aussiPour: "agent de tri"
  },
  {
    id: "cariste", nom: "Cariste", rome: "N1101", secteur: "Transport et logistique",    activites: ["machines", "marchandises"],
    actions: ["transporter", "organiser"],
    environnement: ["usine"],
    savoirFaire: ["Conduite", "Logistique", "Gestion des stocks"],
    savoirEtre: ["Rigueur", "Sécurité", "Autonomie"],
    savoirs: ["Règles de sécurité entrepôt"]
  },
  {
    id: "chauffeur_livreur", nom: "Chauffeur-livreur", rome: "N4105", secteur: "Transport et logistique",    activites: ["clients", "marchandises", "vehicules"],
    actions: ["transporter", "organiser", "livrer"],
    environnement: ["route"],
    savoirFaire: ["Conduite", "Logistique", "Planification"],
    savoirEtre: ["Autonomie", "Gestion du temps", "Respect des délais", "Sens du service"],
    savoirs: ["Code de la route", "Lecture d'itinéraires"]
  },
  {
    id: "chauffeur_routier", nom: "Chauffeur routier", rome: "N4101", secteur: "Transport et logistique",    activites: ["vehicules"],
    actions: ["transporter"],
    environnement: ["route"],
    savoirFaire: ["Conduite", "Logistique", "Manutention"],
    savoirEtre: ["Autonomie", "Fiabilité", "Respect des délais"],
    savoirs: ["Code de la route", "Réglementation des transports"]
  },
  {
    id: "agent_entretien", nom: "Agent d'entretien", rome: "K2205", secteur: "Propreté et gestion des déchets",    activites: ["outils", "produits_dangereux"],
    actions: ["nettoyer", "organiser"],
    environnement: ["bureau", "domicile"],
    savoirFaire: ["Hygiène", "Entretien", "Protection de l'environnement"],
    savoirEtre: ["Rigueur", "Autonomie", "Organisation", "Fiabilité"],
    savoirs: ["Protocoles de nettoyage", "Sécurité des produits"]
  },
  {
    id: "advf", nom: "Assistant de vie aux familles (ADVF)", rome: "K1311", secteur: "Social et services à la personne",    activites: ["personnes_agees", "familles"],
    actions: ["soigner", "cuisiner", "nettoyer"],
    environnement: ["domicile"],
    savoirFaire: ["Soins", "Hygiène", "Cuisine", "Entretien"],
    savoirEtre: ["Empathie", "Aide à la personne", "Écoute", "Patience", "Bienveillance"],
    savoirs: ["Gestes de premiers secours", "Manutention des personnes"]
  },
  {
    id: "aide_soignant", nom: "Aide-soignant", rome: "J1501", secteur: "Santé et soins",    activites: ['patients', 'personnes_agees', 'collegues'],
    actions: ["soigner"],
    environnement: ["sante", "social_creche"],
    savoirFaire: ["Soins", "Hygiène", "Précision"],
    savoirEtre: ["Empathie", "Écoute", "Bienveillance", "Travail en équipe"],
    savoirs: ["Protocoles de soins", "Hygiène hospitalière", "Gestes de premiers secours"]
  },
  {
    id: "infirmier", nom: "Infirmier", rome: "J1506", secteur: "Santé et soins",    activites: ['patients', 'personnes_agees', 'collegues'],
    actions: ["soigner", "organiser", "analyser"],
    environnement: ["sante"],
    savoirFaire: ["Soins", "Précision", "Planification"],
    savoirEtre: ["Empathie", "Rigueur", "Responsabilité", "Travail en équipe"],
    savoirs: ["Pharmacologie", "Protocoles médicaux"]
  },
  {
    id: "auxiliaire_petite_enfance", nom: "Auxiliaire petite enfance", rome: "K1307", secteur: "Social et services à la personne",    activites: ["enfants", "collegues"],
    actions: ["soigner", "former", "creer"],
    environnement: ["sante", "social_creche"],
    savoirFaire: ["Soins", "Hygiène", "Transmission"],
    savoirEtre: ["Patience", "Bienveillance", "Pédagogie", "Créativité", "Sécurité"],
    savoirs: ["Développement de l'enfant", "Règles de sécurité"]
  },
  {
    id: "animateur", nom: "Animateur", rome: "G1203", secteur: "Sport, animation et loisirs",    activites: ["enfants", "collegues", "adolescents"],
    actions: ["former", "creer", "organiser", "encadrer_animer", "organiser_evenement"],
    environnement: ["exterieur", "association"],
    savoirFaire: ["Transmission", "Gestion de projet", "Planification"],
    savoirEtre: ["Pédagogie", "Créativité", "Communication", "Adaptabilité", "Esprit d'équipe"],
    savoirs: ["Réglementation ACM", "Techniques d'animation"]
  },
  {
    id: "formateur", nom: "Formateur", rome: "K2111", secteur: "Éducation et formation",    activites: ["enfants", "collegues", "adolescents", "salaries_professionnels"],
    actions: ["former", "conseiller", "organiser", "expliquer_presenter"],
    environnement: ["bureau"],
    savoirFaire: ["Formation", "Transmission", "Conseil", "Rédaction"],
    savoirEtre: ["Pédagogie", "Patience", "Communication", "Écoute"],
    savoirs: ["Ingénierie pédagogique", "Techniques d'évaluation"]
  },
  {
    id: "serveur", nom: "Serveur en restauration", rome: "G1803", secteur: "Hôtellerie, restauration et tourisme",    activites: ["clients", "collegues"],
    actions: ["servir", "conseiller", "vendre", "encaisser"],
    environnement: ["cuisine"],
    savoirFaire: ["Négociation", "Conseil", "Vente"],
    savoirEtre: ["Sens du service", "Communication", "Endurance", "Adaptabilité", "Accueil"],
    savoirs: ["Hygiène alimentaire (HACCP)", "Techniques de service", "Encaissement"]
  },
  {
    id: "cuisinier", nom: "Cuisinier", rome: "G1609", secteur: "Hôtellerie, restauration et tourisme",    activites: ["collegues", "machines", "aliments"],
    actions: ["cuisiner", "organiser"],
    environnement: ["cuisine"],
    savoirFaire: ["Cuisine", "Hygiène", "Précision", "Planification"],
    savoirEtre: ["Rigueur", "Créativité", "Esprit d'équipe", "Endurance", "Respect des normes"],
    savoirs: ["Techniques culinaires", "Hygiène alimentaire (HACCP)"]
  },
  {
    id: "agent_production", nom: "Agent de production", rome: "H2906", secteur: "Industrie, production et énergie",    activites: ["machines", "collegues"],
    actions: ['fabriquer', 'analyser', 'organiser', 'appliquer_consignes_securite', 'utiliser_machines_outils'],
    environnement: ["usine"],
    savoirFaire: ["Technique", "Précision", "Maintenance"],
    savoirEtre: ["Rigueur", "Esprit d'équipe", "Respect des normes", "Fiabilité"],
    savoirs: ["Règles de sécurité", "Procédures qualité"]
  },
  {
    id: "technicien_maintenance", nom: "Technicien de maintenance", rome: "I1304", secteur: "Industrie, production et énergie",    activites: ["machines", "outils", "installations_electriques"],
    actions: ["reparer", "analyser", "entretenir_maintenir"],
    environnement: ["usine"],
    savoirFaire: ["Diagnostic", "Réparation", "Maintenance", "Technique", "Lecture de plans"],
    savoirEtre: ["Autonomie", "Rigueur", "Adaptabilité"],
    savoirs: ["Lecture de schémas", "Habilitations électriques"]
  },
  {
    id: "mecanicien", nom: "Mécanicien automobile", rome: "I1604", secteur: "Mécanique et automobile",    activites: ["machines", "vehicules", "outils"],
    actions: ["reparer", "analyser"],
    environnement: ["usine"],
    savoirFaire: ["Diagnostic", "Réparation", "Maintenance", "Technique", "Précision"],
    savoirEtre: ["Rigueur", "Autonomie", "Raisonnement logique"],
    savoirs: ["Mécanique automobile", "Électronique embarquée"]
  },
  {
    id: "macon", nom: "Maçon", rome: "F1703", secteur: "Bâtiment et travaux publics",    activites: ["collegues", "machines", "outils", "materiaux"],
    actions: ["construire", "reparer"],
    environnement: ["exterieur"],
    savoirFaire: ["Bâtiment", "Lecture de plans", "Travail manuel"],
    savoirEtre: ["Endurance", "Esprit d'équipe", "Sécurité", "Rigueur"],
    savoirs: ["Normes de construction", "Sécurité sur chantier"]
  },
  {
    id: "peintre", nom: "Peintre en bâtiment", rome: "F1606", secteur: "Bâtiment et travaux publics",    activites: ["outils", "produits_dangereux"],
    actions: ["construire", "creer"],
    environnement: ["exterieur", "domicile"],
    savoirFaire: ["Bâtiment", "Travail manuel", "Précision"],
    savoirEtre: ["Rigueur", "Autonomie", "Créativité"],
    savoirs: ["Types de peintures", "Préparation des surfaces"]
  },
  {
    id: "plombier", nom: "Plombier", rome: "F1603", secteur: "Bâtiment et travaux publics",    activites: ["clients", "outils"],
    actions: ["reparer", "construire"],
    environnement: ["domicile", "exterieur"],
    savoirFaire: ["Réparation", "Diagnostic", "Lecture de plans", "Travail manuel"],
    savoirEtre: ["Autonomie", "Rigueur", "Sens du service"],
    savoirs: ["Normes de plomberie", "Lecture de plans hydrauliques"]
  },
  {
    id: "electricien", nom: "Électricien", rome: "F1602", secteur: "Bâtiment et travaux publics",    activites: ["machines", "outils", "installations_electriques"],
    actions: ["reparer", "construire", "analyser"],
    environnement: ["exterieur", "domicile"],
    savoirFaire: ["Technique", "Lecture de plans", "Diagnostic", "Précision"],
    savoirEtre: ["Rigueur", "Sécurité", "Autonomie", "Raisonnement logique"],
    savoirs: ["Normes électriques", "Lecture de schémas électriques", "Habilitations"]
  },
  {
    id: "paysagiste", nom: "Ouvrier paysagiste / Jardinier", rome: "A1208", secteur: "Agriculture, nature et espaces verts",    activites: ["machines", "outils", "vegetaux"],
    actions: ["creer", "nettoyer", "construire", "amenager_espace", "cultiver_entretenir_plantes"],
    environnement: ["exterieur", "espaces_verts"],
    savoirFaire: ["Entretien", "Travail manuel", "Conduite"],
    savoirEtre: ["Endurance", "Autonomie", "Créativité", "Adaptabilité"],
    savoirs: ["Végétaux", "Matériel motorisé"]
  },
  {
    id: "ouvrier_agricole", nom: "Ouvrier agricole", rome: "A1419", secteur: "Agriculture, nature et espaces verts",    activites: ['collegues', 'machines', 'outils', 'vegetaux'],
    actions: ['cultiver_entretenir_plantes', 'transporter', 'organiser', 'nettoyer'],
    environnement: ["exterieur"],
    savoirFaire: ["Travail manuel", "Conduite", "Entretien"],
    savoirEtre: ["Endurance", "Adaptabilité", "Esprit d'équipe"],
    savoirs: ["Cycle de la vigne", "Matériel agricole"]
  },
  {
    id: "agent_securite", nom: "Agent de sécurité", rome: "K2503", secteur: "Sécurité",    activites: ["clients"],
    actions: ["analyser", "organiser", "appliquer_consignes_securite", "surveiller_securiser", "reagir_urgence"],
    environnement: ["magasin", "bureau", "securite_penitentiaire"],
    savoirFaire: ["Planification", "Prévention des risques", "Surveillance"],
    savoirEtre: ["Sécurité", "Rigueur", "Fiabilité", "Responsabilité"],
    savoirs: ["Consignes incendie", "Gestes de premiers secours"]
  },
  {
    id: "assistant_administratif", nom: "Assistant administratif", rome: "M1607", secteur: "Administration, gestion et bureau",    activites: ["collegues", "ordinateur", "documents"],
    actions: ["organiser", "analyser"],
    environnement: ["bureau"],
    savoirFaire: ["Bureautique", "Gestion administrative", "Rédaction", "Planification"],
    savoirEtre: ["Organisation", "Rigueur", "Communication", "Fiabilité"],
    savoirs: ["Outils bureautiques", "Orthographe", "Procédures administratives"]
  },
  {
    id: "comptable", nom: "Comptable", rome: "M1203", secteur: "Administration, gestion et bureau",    activites: ["ordinateur", "documents"],
    actions: ["analyser", "organiser"],
    environnement: ["bureau"],
    savoirFaire: ["Analyse de données", "Gestion financière", "Bureautique", "Rédaction"],
    savoirEtre: ["Rigueur", "Organisation", "Raisonnement logique"],
    savoirs: ["Comptabilité générale", "Droit fiscal", "Logiciels comptables"]
  },
  {
    // Pas de code du ROME (consigne 1099) : aucune fiche officielle ne porte ce seul nom, et celle du dirigeant de petite entreprise a sa propre page.
    noteSansFiche: "France Travail n’a pas de fiche officielle au seul nom de « Chef d’équipe » : ce rôle change selon le secteur. Cherchez le nom avec le secteur, par exemple « Chef d’équipe logistique » ou « Chef d’équipe en déménagement ».",
    id: "chef_equipe", nom: "Chef d'équipe", secteur: "Administration, gestion et bureau",    activites: ["collegues", "machines", "documents"],
    actions: ["organiser", "former", "analyser", "piloter_projet", "encadrer_animer"],
    environnement: ["usine", "exterieur"],
    savoirFaire: ["Management", "Gestion de projet", "Planification", "Formation"],
    savoirEtre: ["Leadership", "Coordination", "Responsabilité", "Travail en équipe"],
    savoirs: ["Règles de sécurité", "Gestion de planning"]
  },
  {
    id: "developpeur", nom: "Développeur informatique", rome: "M1805", secteur: "Informatique et numérique",    activites: ["collegues", "ordinateur"],
    actions: ["analyser", "creer", "rechercher_tester", "concevoir"],
    environnement: ["bureau"],
    savoirFaire: ["Analyse de données", "Innovation", "Rédaction", "Gestion de projet"],
    savoirEtre: ["Raisonnement logique", "Autonomie", "Rigueur", "Apprentissage"],
    savoirs: ["Langages de programmation", "Bases de données", "Méthodes agiles"]
  },
  {
    id: "employe_polyvalent_restauration", nom: "Employé polyvalent de restauration", rome: "G1603", secteur: "Hôtellerie, restauration et tourisme",    activites: ["clients", "collegues"],
    actions: ["cuisiner", "servir", "nettoyer", "organiser"],
    environnement: ["cuisine"],
    savoirFaire: ["Cuisine", "Hygiène", "Entretien"],
    savoirEtre: ["Adaptabilité", "Esprit d'équipe", "Endurance", "Sens du service"],
    savoirs: ["Hygiène alimentaire (HACCP)", "Préparation froide et chaude"]
  },
  {
    id: "plongeur", nom: "Plongeur en restauration", rome: "G1605", secteur: "Hôtellerie, restauration et tourisme",    activites: ["collegues"],
    actions: ["nettoyer", "organiser"],
    environnement: ["cuisine"],
    savoirFaire: ["Hygiène", "Entretien", "Cuisine"],
    savoirEtre: ["Endurance", "Rigueur", "Esprit d'équipe"],
    savoirs: ["Hygiène alimentaire (HACCP)", "Matériel de plonge"]
  },
  {
    id: "receptionniste", nom: "Réceptionniste en hôtellerie", rome: "G1703", secteur: "Hôtellerie, restauration et tourisme",    activites: ["clients", "ordinateur", "documents"],
    actions: ["accueillir", "conseiller", "encaisser", "organiser"],
    environnement: ["hotel"],
    savoirFaire: ["Bureautique", "Gestion administrative", "Conseil", "Planification"],
    savoirEtre: ["Accueil", "Communication", "Sens du service", "Adaptabilité"],
    savoirs: ["Anglais et langues étrangères", "Logiciels de réservation", "Encaissement"]
  },
  {
    id: "employe_etage", nom: "Employé d'étage en hôtellerie", rome: "G1501", secteur: "Hôtellerie, restauration et tourisme",    activites: ["collegues"],
    actions: ["nettoyer", "organiser"],
    environnement: ["hotel"],
    savoirFaire: ["Hygiène", "Entretien", "Manutention"],
    savoirEtre: ["Rigueur", "Autonomie", "Fiabilité"],
    savoirs: ["Protocoles de nettoyage", "Présentation des chambres"]
  },
  {
    id: "barman", nom: "Barman / Employé de café", rome: "G1801", secteur: "Hôtellerie, restauration et tourisme",    activites: ["clients", "collegues"],
    actions: ["preparer_boissons", "servir", "vendre", "conseiller", "encaisser"],
    environnement: ["cuisine"],
    savoirFaire: ["Cuisine", "Négociation", "Gestion des stocks"],
    savoirEtre: ["Sens du service", "Communication", "Endurance", "Accueil"],
    savoirs: ["Encaissement", "Règles d'hygiène", "Préparation des boissons"]
  },
  {
    id: "accueil_touristique", nom: "Agent d'accueil touristique", rome: "G1101", secteur: "Hôtellerie, restauration et tourisme",    activites: ["clients", "ordinateur", "usagers_public"],
    actions: ["conseiller", "organiser"],
    environnement: ["bureau", "exterieur"],
    savoirFaire: ["Conseil", "Planification", "Bureautique"],
    savoirEtre: ["Accueil", "Communication", "Adaptabilité", "Écoute"],
    savoirs: ["Patrimoine local", "Anglais et langues étrangères"]
  },
  {
    id: "ouvrier_chai", nom: "Ouvrier de chai / Agent de cave", rome: "A1422", secteur: "Agriculture, nature et espaces verts",    activites: ["machines", "collegues"],
    actions: ["organiser", "nettoyer", "analyser"],
    environnement: ["usine", "exterieur"],
    savoirFaire: ["Technique", "Hygiène", "Précision", "Travail manuel"],
    savoirEtre: ["Rigueur", "Esprit d'équipe", "Endurance"],
    savoirs: ["Vinification", "Hygiène alimentaire"]
  },
  {
    id: "ouvrier_horticole", nom: "Ouvrier horticole", rome: "A1414", secteur: "Agriculture, nature et espaces verts",    activites: ["collegues", "outils", "vegetaux"],
    actions: ["creer", "nettoyer", "organiser", "cultiver_entretenir_plantes"],
    environnement: ["exterieur", "espaces_verts"],
    savoirFaire: ["Travail manuel", "Entretien", "Culture et récolte"],
    savoirEtre: ["Endurance", "Rigueur", "Autonomie"],
    savoirs: ["Végétaux et cycles de culture", "Techniques de plantation"]
  },
  {
    id: "conducteur_engins_agricoles", nom: "Conducteur d'engins agricoles", rome: "A1101", secteur: "Agriculture, nature et espaces verts",    activites: ['machines', 'vehicules', 'vegetaux'],
    actions: ['transporter', 'reparer', 'cultiver_entretenir_plantes'],
    environnement: ["exterieur"],
    savoirFaire: ["Conduite", "Maintenance", "Travail manuel"],
    savoirEtre: ["Autonomie", "Rigueur", "Adaptabilité"],
    savoirs: ["Matériel agricole", "Règles de sécurité"]
  },
  {
    id: "operateur_agroalimentaire", nom: "Opérateur de production agroalimentaire", rome: "H2102", secteur: "Industrie, production et énergie",    activites: ["machines", "collegues", "aliments"],
    actions: ["cuisiner", "organiser", "analyser", "manipuler_produits"],
    environnement: ["usine"],
    savoirFaire: ["Technique", "Hygiène", "Précision"],
    savoirEtre: ["Rigueur", "Esprit d'équipe", "Respect des normes"],
    savoirs: ["Hygiène alimentaire (HACCP)", "Procédures qualité"]
  },
  {
    id: "operateur_decoupe", nom: "Opérateur en transformation des viandes / conserverie", rome: "H2101", secteur: "Industrie, production et énergie",    activites: ["machines", "collegues"],
    actions: ["cuisiner", "analyser"],
    environnement: ["usine"],
    savoirFaire: ["Précision", "Hygiène", "Travail manuel", "Technique"],
    savoirEtre: ["Rigueur", "Endurance", "Respect des normes"],
    savoirs: ["Découpe", "Chaîne du froid", "Traçabilité"]
  },
  {
    id: "operateur_chimie", nom: "Opérateur de production chimique", rome: "H2301", secteur: "Industrie, production et énergie",    activites: ["machines", "collegues", "produits_dangereux"],
    actions: ["analyser", "organiser", "manipuler_produits"],
    environnement: ["usine"],
    savoirFaire: ["Technique", "Précision", "Analyse de données"],
    savoirEtre: ["Rigueur", "Sécurité", "Respect des normes"],
    savoirs: ["Procédés chimiques", "Règles de sécurité"]
  },
  {
    id: "soudeur", nom: "Soudeur", rome: "H2913", secteur: "Industrie, production et énergie",    activites: ["machines", "materiaux"],
    actions: ['fabriquer', 'reparer'],
    environnement: ["usine", "exterieur"],
    savoirFaire: ["Technique", "Précision", "Travail manuel", "Lecture de plans"],
    savoirEtre: ["Rigueur", "Autonomie", "Esprit d'équipe"],
    savoirs: ["Procédés de soudage", "Lecture de plans", "Règles de sécurité"]
  },
  {
    id: "usineur", nom: "Opérateur d'usinage (commande numérique)", rome: "H2903", secteur: "Industrie, production et énergie",    activites: ["machines"],
    actions: ['fabriquer', 'analyser', 'utiliser_machines_outils'],
    environnement: ["usine"],
    savoirFaire: ["Technique", "Précision", "Lecture de plans"],
    savoirEtre: ["Rigueur", "Autonomie", "Raisonnement logique"],
    savoirs: ["Machines à commande numérique", "Métrologie"]
  },
  {
    id: "ash", nom: "Agent de service hospitalier (ASH)", rome: "J1301", secteur: "Santé et soins",    activites: ['patients', 'personnes_agees', 'collegues'],
    actions: ["nettoyer", "organiser"],
    environnement: ["sante"],
    savoirFaire: ["Hygiène", "Entretien", "Accompagnement"],
    savoirEtre: ["Rigueur", "Bienveillance", "Esprit d'équipe"],
    savoirs: ["Hygiène hospitalière", "Protocoles de bionettoyage"]
  },
  {
    id: "aes", nom: "Accompagnant éducatif et social (AES)", rome: "K1306", secteur: "Social et services à la personne",    activites: ["personnes_agees", "collegues", "personnes_handicap"],
    actions: ["soigner", "former"],
    environnement: ["sante", "domicile", "social_creche"],
    savoirFaire: ["Soins", "Transmission", "Accompagnement"],
    savoirEtre: ["Empathie", "Aide à la personne", "Patience", "Bienveillance", "Écoute"],
    savoirs: ["Connaissance du handicap", "Gestes de premiers secours"]
  },
  {
    id: "menage_domicile", nom: "Employé de ménage à domicile", rome: "K1304", secteur: "Social et services à la personne",    activites: ["familles", "tissus_vetements", "produits_dangereux"],
    actions: ["nettoyer", "organiser"],
    environnement: ["domicile"],
    savoirFaire: ["Entretien", "Hygiène", "Cuisine"],
    savoirEtre: ["Autonomie", "Fiabilité", "Rigueur"],
    savoirs: ["Produits d'entretien", "Repassage"]
  },
  {
    id: "secretaire_medicale", nom: "Secrétaire médicale", rome: "M1609", secteur: "Santé et soins",    activites: ['patients', 'clients', 'ordinateur', 'documents'],
    actions: ["organiser", "conseiller"],
    environnement: ["sante", "bureau", "cabinet_pharmacie"],
    savoirFaire: ["Bureautique", "Gestion administrative", "Rédaction", "Planification"],
    savoirEtre: ["Accueil", "Communication", "Écoute", "Organisation"],
    savoirs: ["Terminologie médicale", "Logiciels de gestion de cabinet"]
  },
  {
    id: "ambulancier", nom: "Ambulancier", rome: "J1305", secteur: "Santé et soins",    activites: ['patients', 'personnes_agees', 'collegues', 'vehicules'],
    actions: ["transporter", "soigner", "reagir_urgence"],
    environnement: ["route", "sante"],
    savoirFaire: ["Conduite", "Soins", "Accompagnement"],
    savoirEtre: ["Empathie", "Sécurité", "Sens du service"],
    savoirs: ["Gestes d'urgence", "Code de la route"]
  },
  {
    id: "hote_caisse", nom: "Hôte de caisse", rome: "D1505", secteur: "Commerce et vente",    activites: ["clients", "marchandises"],
    actions: ["vendre", "organiser", "encaisser"],
    environnement: ["magasin"],
    savoirFaire: ["Conseil", "Gestion financière", "Médiation"],
    savoirEtre: ["Accueil", "Relation client", "Rigueur", "Patience"],
    savoirs: ["Encaissement", "Rendu de monnaie"]
  },
  {
    id: "vendeur_alimentation", nom: "Vendeur en alimentation", rome: "D1106", secteur: "Commerce et vente",    activites: ["clients", "marchandises", "aliments"],
    actions: ["vendre", "conseiller", "encaisser"],
    environnement: ["magasin"],
    savoirFaire: ["Conseil", "Hygiène", "Gestion des stocks"],
    savoirEtre: ["Accueil", "Sens du service", "Communication"],
    savoirs: ["Hygiène alimentaire", "Encaissement", "Produits du terroir"]
  },
  {
    id: "boulanger", nom: "Boulanger", rome: "D1102", secteur: "Métiers de bouche (artisanat)",    activites: ["machines", "aliments"],
    actions: ["cuisiner", "creer"],
    environnement: ["cuisine", "magasin"],
    savoirFaire: ["Cuisine", "Précision", "Travail manuel"],
    savoirEtre: ["Rigueur", "Créativité", "Endurance"],
    savoirs: ["Panification", "Hygiène alimentaire", "Fermentation"]
  },
  {
    id: "boucher", nom: "Boucher", rome: "D1101", secteur: "Métiers de bouche (artisanat)",    activites: ["clients", "machines", "aliments"],
    actions: ["cuisiner", "vendre", "conseiller"],
    environnement: ["magasin"],
    savoirFaire: ["Précision", "Travail manuel", "Hygiène", "Conseil"],
    savoirEtre: ["Rigueur", "Relation client", "Sens du service"],
    savoirs: ["Découpe des viandes", "Chaîne du froid", "Traçabilité"]
  },
  {
    id: "coiffeur", nom: "Coiffeur", rome: "D1202", secteur: "Coiffure et esthétique",    activites: ["clients"],
    actions: ["creer", "conseiller", "vendre"],
    environnement: ["magasin"],
    savoirFaire: ["Précision", "Conseil", "Soins"],
    savoirEtre: ["Créativité", "Relation client", "Écoute", "Communication"],
    savoirs: ["Techniques de coiffure", "Colorimétrie", "Hygiène"]
  },
  {
    id: "manoeuvre_btp", nom: "Manœuvre / Aide de chantier", rome: "F1704", secteur: "Bâtiment et travaux publics",    activites: ["collegues", "outils", "materiaux"],
    actions: ["construire", "transporter", "nettoyer", "appliquer_consignes_securite"],
    environnement: ["exterieur"],
    savoirFaire: ["Travail manuel", "Bâtiment", "Assemblage"],
    savoirEtre: ["Endurance", "Esprit d'équipe", "Sécurité"],
    savoirs: ["Sécurité sur chantier", "Outillage"]
  },
  {
    id: "menuisier_poseur", nom: "Menuisier poseur", rome: "F1616", secteur: "Bâtiment et travaux publics",    activites: ["clients", "outils", "materiaux"],
    actions: ["construire", "reparer"],
    environnement: ["domicile", "exterieur"],
    savoirFaire: ["Travail manuel", "Précision", "Lecture de plans", "Bâtiment"],
    savoirEtre: ["Rigueur", "Autonomie", "Sens du service"],
    savoirs: ["Menuiseries et fermetures", "Prise de mesures"]
  },
  {
    id: "plaquiste", nom: "Plaquiste", rome: "F1604", secteur: "Bâtiment et travaux publics",    activites: ["collegues", "outils", "materiaux"],
    actions: ["construire"],
    environnement: ["exterieur", "domicile"],
    savoirFaire: ["Bâtiment", "Travail manuel", "Précision", "Lecture de plans"],
    savoirEtre: ["Rigueur", "Autonomie", "Esprit d'équipe"],
    savoirs: ["Isolation", "Matériaux de construction sèche"]
  },
  {
    id: "couvreur", nom: "Couvreur", rome: "F1619", secteur: "Bâtiment et travaux publics",    activites: ["collegues", "outils", "materiaux"],
    actions: ["construire", "reparer"],
    environnement: ["exterieur"],
    savoirFaire: ["Bâtiment", "Travail manuel", "Lecture de plans"],
    savoirEtre: ["Endurance", "Sécurité", "Rigueur"],
    savoirs: ["Matériaux de couverture", "Travail en hauteur", "Zinguerie"]
  },
  {
    id: "conducteur_engins_chantier", nom: "Conducteur d'engins de chantier", rome: "F1302", secteur: "Bâtiment et travaux publics",    activites: ["machines", "vehicules"],
    actions: ["construire", "transporter"],
    environnement: ["exterieur"],
    savoirFaire: ["Conduite", "Technique", "Précision"],
    savoirEtre: ["Sécurité", "Rigueur", "Autonomie"],
    savoirs: ["Lecture de plans", "Sécurité sur chantier"]
  },
  {
    id: "agent_maintenance_batiment", nom: "Agent de maintenance des bâtiments", rome: "I1203", secteur: "Industrie, production et énergie",    activites: ["machines", "outils", "installations_electriques"],
    actions: ["reparer", "construire", "organiser", "entretenir_maintenir"],
    environnement: ["bureau", "domicile"],
    savoirFaire: ["Réparation", "Maintenance", "Diagnostic", "Travail manuel", "Bâtiment"],
    savoirEtre: ["Autonomie", "Adaptabilité", "Sens du service"],
    savoirs: ["Électricité de base", "Plomberie de base", "Règles de sécurité"],
    synonymes: ["agent polyvalent de collectivité", "agent d’entretien polyvalent des bâtiments"]
  },
  {
    id: "carrossier", nom: "Carrossier-peintre automobile", rome: "I1606", secteur: "Mécanique et automobile",    activites: ["machines", "vehicules", "outils", "produits_dangereux"],
    actions: ["reparer", "creer"],
    environnement: ["usine"],
    savoirFaire: ["Réparation", "Précision", "Travail manuel", "Diagnostic"],
    savoirEtre: ["Rigueur", "Créativité", "Autonomie"],
    savoirs: ["Peinture automobile", "Matériaux composites"]
  },
  {
    id: "conducteur_bus", nom: "Conducteur de transport en commun", rome: "N4103", secteur: "Transport et logistique",    activites: ["clients", "vehicules", "usagers_public"],
    actions: ["transporter"],
    environnement: ["route"],
    savoirFaire: ["Conduite", "Intervention", "Assistance"],
    savoirEtre: ["Accueil", "Patience", "Sécurité", "Fiabilité"],
    savoirs: ["Réglementation du transport de personnes"]
  },
  {
    id: "manutentionnaire", nom: "Manutentionnaire / Agent de quai", rome: "N1105", secteur: "Transport et logistique",    activites: ["collegues", "marchandises"],
    actions: ["transporter", "organiser", "manutentionner_emballer"],
    environnement: ["usine"],
    savoirFaire: ["Logistique", "Travail manuel", "Manutention"],
    savoirEtre: ["Endurance", "Esprit d'équipe", "Rigueur"],
    savoirs: ["Gestes et postures", "Règles de sécurité"]
  },
  {
    id: "agent_proprete_urbaine", nom: "Agent de propreté urbaine", rome: "K2307", secteur: "Propreté et gestion des déchets",    activites: ["collegues", "produits_dangereux"],
    actions: ["nettoyer", "transporter", "trier_environnement"],
    environnement: ["exterieur"],
    savoirFaire: ["Entretien", "Conduite", "Prévention des risques"],
    savoirEtre: ["Endurance", "Esprit d'équipe", "Fiabilité"],
    savoirs: ["Tri des déchets", "Sécurité sur la voie publique"]
  },
  // ---------- Agriculture / Viticulture ----------
  {
    id: 'vigneron', nom: 'Vigneron', famille: 'Agriculture et viticulture', secteur: 'Agriculture, nature et espaces verts',
    rome: 'A1418', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, A1401 (ancien, meme erreur que sur Arboriculteur) = "Cueilleur
    // de fruits". A1418 "Viticulteur / Viticultrice" verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1418/viticulteur-viticultrice
    // ("Vigneron" n'est pas l'intitule ROME officiel mais reste le terme
    // usuel, garde tel quel dans cette base).
    activites: ['outils', 'vehicules', 'vegetaux'], actions: ['cultiver_entretenir_plantes', 'utiliser_machines_outils'],
    environnement: ['exploitation_agricole', 'exterieur'],
    savoirFaire: ['Travail manuel', 'Technique', 'Entretien', 'Traitement phytosanitaire'], savoirEtre: ['Endurance', 'Autonomie', 'Rigueur', 'Esprit d\'équipe'],
    savoirs: ['Cycle de la vigne', 'Techniques de vinification de base'],
    argumentsCV: ['travailler en extérieur au rythme des saisons viticoles'],
    argumentsLettre: ['contribuer à la production viticole locale, un secteur qui me tient à cœur'],
    pistesEntretien: ['Décrire une tâche viticole réalisée au fil des saisons (taille, vendanges, entretien du sol).'],
    synonymes: ['ouvrier viticole', 'exploitant viticole'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'arboriculteur', nom: 'Arboriculteur', famille: 'Agriculture et viticulture', secteur: 'Agriculture, nature et espaces verts',
    rome: 'A1405', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, A1401 correspond en realite a "Cueilleur de fruits" (verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1405/arboriculteur-arboricultrice).
    activites: ['outils', 'vegetaux'], actions: ['cultiver_entretenir_plantes', 'utiliser_machines_outils'],
    environnement: ['exploitation_agricole', 'exterieur', 'espaces_verts'],
    savoirFaire: ['Travail manuel', 'Technique', 'Taille et élagage', 'Traitement phytosanitaire'], savoirEtre: ['Endurance', 'Adaptabilité', 'Autonomie'],
    savoirs: ['Cycle des arbres fruitiers', 'Techniques de taille et de traitement', 'Botanique'],
    argumentsCV: ['entretenir des vergers dans le respect des cycles naturels'],
    argumentsLettre: ['mettre mon goût du travail en extérieur au service de la production fruitière'],
    pistesEntretien: ['Expliquer les principales tâches saisonnières en arboriculture.'],
    synonymes: ['ouvrier arboricole'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'apiculteur', nom: 'Apiculteur', famille: 'Agriculture et viticulture', secteur: 'Agriculture, nature et espaces verts',
    rome: 'A1429', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1429/apiculteur-apicultrice)
    activites: ['outils', 'abeilles', 'produits'], actions: ['soigner', 'manipuler_produits', 'entretenir_maintenir', 'vendre'],
    environnement: ['exploitation_agricole', 'exterieur'],
    savoirFaire: ['Travail manuel', 'Extraction du miel', 'Manipulation des ruches'], savoirEtre: ['Patience', 'Autonomie', 'Rigueur'],
    savoirs: ['Cycle des abeilles', 'Techniques d\'apiculture de base'],
    argumentsCV: ['assurer le suivi de ruches et la production de miel'],
    argumentsLettre: ['exercer un métier de plein air en lien avec la biodiversité'],
    pistesEntretien: ['Décrire le suivi d\'une ruche sur une saison.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'chef_de_culture', nom: 'Chef de culture viticole', famille: 'Agriculture et viticulture', secteur: 'Agriculture, nature et espaces verts',
    rome: 'A1420', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Chef / Cheffe de culture responsable d'unite de production agricole",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1420)
    activites: ['outils', 'collegues', 'vegetaux'], actions: ['organiser', 'gerer', 'cultiver_entretenir_plantes'],
    environnement: ['exploitation_agricole', 'exterieur'],
    savoirFaire: ['Planification', 'Gestion de projet', 'Technique', 'Diagnostic'], savoirEtre: ['Responsabilité', 'Organisation', 'Leadership'],
    savoirs: ['Cycle de la vigne', 'Encadrement d\'équipe agricole'],
    argumentsCV: ['coordonner les travaux viticoles sur l\'ensemble d\'une exploitation'],
    argumentsLettre: ['mettre mon expérience du terrain au service de l\'encadrement d\'une équipe viticole'],
    pistesEntretien: ['Décrire une situation d\'organisation du travail d\'une équipe sur une exploitation.'],
    synonymes: ['responsable d\'exploitation viticole'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Restauration ----------
  {
    id: 'patissier', nom: 'Pâtissier', famille: 'Hôtellerie-restauration', secteur: 'Métiers de bouche (artisanat)',
    rome: 'D1104', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1104)
    activites: ['clients', 'outils', 'aliments'], actions: ['cuisiner', 'creer'],
    environnement: ['cuisine'],
    savoirFaire: ['Cuisine', 'Précision', 'Expression artistique'], savoirEtre: ['Créativité', 'Rigueur', 'Respect des normes', 'Autonomie'],
    savoirs: ['Règles d\'hygiène alimentaire (HACCP)', 'Techniques de pâtisserie'],
    argumentsCV: ['réaliser des créations pâtissières dans le respect des normes d\'hygiène'],
    argumentsLettre: ['allier précision technique et créativité au quotidien'],
    pistesEntretien: ['Décrire une réalisation pâtissière dont vous êtes fier.'],
    synonymes: ['artisan pâtissier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'chef_cuisine', nom: 'Chef de cuisine', famille: 'Hôtellerie-restauration', secteur: 'Hôtellerie, restauration et tourisme',
    rome: 'G1601', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1601)
    activites: ['clients', 'collegues', 'outils'], actions: ['cuisiner', 'organiser', 'creer'],
    environnement: ['cuisine'],
    savoirFaire: ['Cuisine', 'Gestion de projet', 'Gestion des stocks'], savoirEtre: ['Créativité', 'Responsabilité', 'Leadership', 'Réactivité'],
    savoirs: ['Règles d\'hygiène alimentaire (HACCP)', 'Gestion d\'une brigade'],
    argumentsCV: ['encadrer une équipe en cuisine et élaborer les cartes'],
    argumentsLettre: ['mettre mon expérience culinaire au service d\'une équipe et d\'un établissement'],
    pistesEntretien: ['Décrire une carte ou un plat que vous avez conçu.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'sommelier', nom: 'Sommelier', famille: 'Hôtellerie-restauration', secteur: 'Hôtellerie, restauration et tourisme',
    rome: 'G1804', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1804/sommelier-sommeliere)
    activites: ['clients'], actions: ['conseiller', 'servir', 'vendre'],
    environnement: ['cuisine', 'hotel'],
    savoirFaire: ['Conseil', 'Hygiène', 'Cuisine'], savoirEtre: ['Relation client', 'Communication', 'Sens du détail', 'Autonomie', 'Créativité'],
    savoirs: ['Connaissance des vins et accords mets-vins'],
    argumentsCV: ['conseiller une clientèle sur le choix des vins'],
    argumentsLettre: ['partager ma connaissance des vins avec une clientèle exigeante'],
    pistesEntretien: ['Décrire un accord mets-vins que vous recommanderiez.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- BTP ----------
  {
    id: 'charpentier', nom: 'Charpentier', famille: 'BTP', secteur: 'Bâtiment et travaux publics',
    rome: 'F1503', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/F1503)
    activites: ['outils', 'materiaux'], actions: ['construire', 'monter'],
    environnement: ['exterieur'],
    savoirFaire: ['Bâtiment', 'Lecture de plans', 'Travail manuel', 'Assemblage', 'Traçage de plans'], savoirEtre: ['Précision', 'Sécurité', 'Autonomie'],
    savoirs: ['Normes de sécurité sur chantier'],
    argumentsCV: ['realiser des ouvrages en bois dans le respect des plans et des normes'],
    argumentsLettre: ['mettre mon savoir-faire manuel au service de projets de construction'],
    pistesEntretien: ['Décrire un ouvrage en charpente que vous avez réalisé.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'carreleur', nom: 'Carreleur', famille: 'BTP', secteur: 'Bâtiment et travaux publics',
    rome: 'F1608', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/F1608)
    activites: ['outils', 'materiaux'], actions: ['construire', 'monter'],
    environnement: ['exterieur'],
    savoirFaire: ['Travail manuel', 'Précision', 'Planification'], savoirEtre: ['Rigueur', 'Sens du détail', 'Persévérance'],
    savoirs: ['Techniques de pose de carrelage'],
    argumentsCV: ['réaliser des poses de carrelage soignées'],
    argumentsLettre: ['apporter un travail minutieux sur des chantiers variés'],
    pistesEntretien: ['Décrire une pose de carrelage complexe réalisée.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'chef_chantier', nom: 'Chef de chantier', famille: 'BTP', secteur: 'Bâtiment et travaux publics',
    rome: 'F1202', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Chef / Cheffe de chantier batiment",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/F1202/chef-cheffe-de-chantier-batiment)
    activites: ['collegues', 'outils', 'partenaires_fournisseurs'], actions: ['organiser', 'gerer', 'construire', 'piloter_projet', 'encadrer_animer'],
    environnement: ['exterieur'],
    savoirFaire: ['Planification', 'Bâtiment', 'Lecture de plans', 'Gestion des stocks'], savoirEtre: ['Responsabilité', 'Leadership', 'Organisation'],
    savoirs: ['Normes de sécurité sur chantier', 'Coordination d\'équipe BTP'],
    argumentsCV: ['coordonner une équipe et le suivi d\'un chantier'],
    argumentsLettre: ['mettre mon expérience du terrain au service de l\'encadrement de chantier'],
    pistesEntretien: ['Décrire une situation de coordination d\'équipe sur un chantier.'],
    synonymes: ['conducteur de travaux junior'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'grutier', nom: 'Grutier', famille: 'BTP', secteur: 'Bâtiment et travaux publics',
    rome: 'F1301', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/F1301/grutier-grutiere)
    activites: ['machines', 'outils'], actions: ['conduire'],
    environnement: ['exterieur'],
    savoirFaire: ['Conduite', 'Technique', 'Levage'], savoirEtre: ['Sécurité', 'Rigueur', 'Autonomie'],
    savoirs: ['Consignes de sécurité de levage', 'Types de grues'],
    argumentsCV: ['assurer la conduite d\'une grue en respectant les consignes de sécurité'],
    argumentsLettre: ['exercer un métier technique nécessitant précision et vigilance'],
    pistesEntretien: ['Décrire une manœuvre de levage délicate.'],
    synonymes: ['conducteur de grue'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'monteur_reseaux_electriques', nom: 'Monteur de réseaux électriques', famille: 'BTP', secteur: 'Industrie, production et énergie',
    rome: 'F1605', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, F1608 correspond en realite a "Carreleur / Carreleuse"
    // (verifie https://candidat.francetravail.fr/metierscope/fiche-metier/F1605/monteur-monteuse-de-reseaux-electriques).
    activites: ['outils', 'installations_electriques'], actions: ['installer', 'construire'],
    environnement: ['exterieur'],
    savoirFaire: ['Technique', 'Réparation', 'Diagnostic', 'Câblage'], savoirEtre: ['Sécurité', 'Rigueur', 'Motivation'],
    savoirs: ['Normes électriques', 'Consignes de sécurité en hauteur'],
    argumentsCV: ['installer et entretenir des réseaux électriques extérieurs'],
    argumentsLettre: ['contribuer au développement des infrastructures énergétiques locales'],
    pistesEntretien: ['Décrire une intervention sur un réseau électrique.'],
    synonymes: ['électricien réseaux'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'technicien_froid_climatisation', nom: 'Technicien froid et climatisation', famille: 'BTP', secteur: 'Industrie, production et énergie',
    rome: 'I1306', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, I1302 correspond en realite a "Automaticien". I1306
    // ("Frigoriste") est l'appellation officielle la plus proche, verifiee
    // https://candidat.francetravail.fr/metierscope/fiche-metier/I1306/frigoriste
    // (nom du metier garde tel quel dans cette base).
    activites: ['outils', 'machines'], actions: ['installer', 'reparer', 'controler'],
    environnement: ['exterieur', 'usine'],
    savoirFaire: ['Technique', 'Diagnostic', 'Réparation', 'Installation'], savoirEtre: ['Rigueur', 'Autonomie', 'Réactivité'],
    savoirs: ['Fluides frigorigènes et normes associées', 'Thermodynamique'],
    argumentsCV: ['installer et dépanner des systèmes de froid et de climatisation'],
    argumentsLettre: ['exercer un métier technique en constante évolution'],
    pistesEntretien: ['Décrire un dépannage de système de climatisation.'],
    synonymes: ['frigoriste'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Industrie / Logistique ----------
  {
    id: 'technicien_qualite', nom: 'Technicien qualité', famille: 'Industrie', secteur: 'Industrie, production et énergie',
    rome: 'H1528', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Technicien / Technicienne qualite en industrie",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/H1528/technicien-technicienne-qualite-en-industrie)
    activites: ['documents', 'machines'], actions: ['controler', 'analyser', 'rechercher_tester'],
    environnement: ['usine', 'laboratoire'],
    savoirFaire: ['Diagnostic', 'Analyse de données', 'Formation'], savoirEtre: ['Rigueur', 'Sens du détail', 'Esprit d\'équipe', 'Réactivité'],
    savoirs: ['Normes qualité industrielle'],
    argumentsCV: ['contrôler la conformité des produits selon les normes en vigueur'],
    argumentsLettre: ['garantir la qualité des produits par un contrôle rigoureux'],
    pistesEntretien: ['Décrire un contrôle qualité ayant permis d\'identifier un problème.'],
    synonymes: ['contrôleur qualité'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'regleur_cn', nom: 'Régleur sur machine à commande numérique', famille: 'Industrie', secteur: 'Industrie, production et énergie',
    rome: 'H2912', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Regleur / Regleuse d'equipements industriels",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/H2912/regleur-regleuse-equipements-industriels)
    activites: ['machines', 'outils'], actions: ['programmer', 'reparer', 'controler'],
    environnement: ['usine'],
    savoirFaire: ['Technique', 'Précision', 'Diagnostic'], savoirEtre: ['Rigueur', 'Autonomie', 'Esprit d\'équipe'],
    savoirs: ['Programmation de machines à commande numérique'],
    argumentsCV: ['régler et programmer des machines à commande numérique'],
    argumentsLettre: ['exercer un métier technique au cœur de la production industrielle'],
    pistesEntretien: ['Décrire un réglage de machine réalisé.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'logisticien', nom: 'Logisticien', famille: 'Transport et logistique', secteur: 'Transport et logistique',
    rome: 'N1210', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // affichee "Responsable logistique",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/N1301)
    activites: ['marchandises', 'documents', 'partenaires_fournisseurs'], actions: ['organiser', 'gerer', 'gerer_stocks_acheter'],
    environnement: ['entrepot_logistique'],
    savoirFaire: ['Logistique', 'Gestion des stocks', 'Planification', 'Gestion financière'], savoirEtre: ['Organisation', 'Rigueur', 'Esprit d\'équipe'],
    savoirs: ['Chaîne logistique', 'Gestion des flux'],
    argumentsCV: ['organiser et optimiser les flux logistiques d\'un entrepôt'],
    argumentsLettre: ['mettre mes compétences organisationnelles au service de la chaîne logistique'],
    pistesEntretien: ['Décrire une amélioration apportée à un processus logistique.'],
    synonymes: ['gestionnaire logistique'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'livreur_velo', nom: 'Livreur à vélo', famille: 'Transport et logistique', secteur: 'Transport et logistique',
    rome: 'N4104', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, N4105 (ancien) decrit des tournees motorisees ; N4104
    // "Coursier / Coursiere" precise explicitement les vehicules 2-4 roues
    // motorises OU NON, verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/N4104/coursier-coursiere
    activites: ['vehicules', 'clients'], actions: ['transporter', 'livrer'],
    environnement: ['route'],
    savoirFaire: ['Logistique', 'Conduite', 'Maintenance'], savoirEtre: ['Autonomie', 'Endurance', 'Respect des délais', 'Sens du service', 'Sécurité'],
    savoirs: ['Code de la route'],
    argumentsCV: ['assurer des livraisons rapides en autonomie'],
    argumentsLettre: ['exercer une activité physique et autonome au contact de la ville'],
    pistesEntretien: ['Décrire l\'organisation d\'une tournée de livraison.'],
    synonymes: ['coursier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Administration / RH ----------
  {
    id: 'assistant_rh', nom: 'Assistant ressources humaines', famille: 'Administration et gestion', secteur: 'Administration, gestion et bureau',
    rome: 'M1501', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/M1501)
    activites: ['documents', 'collegues', 'ordinateur', 'salaries_professionnels'], actions: ['classer', 'saisir', 'communiquer_ecrit'],
    environnement: ['bureau', 'administration'],
    savoirFaire: ['Bureautique', 'Gestion administrative', 'Accompagnement'], savoirEtre: ['Rigueur', 'Organisation', 'Esprit d\'équipe'],
    savoirs: ['Bases du droit du travail'],
    argumentsCV: ['assister la gestion administrative du personnel'],
    argumentsLettre: ['apporter mon sérieux au sein d\'un service ressources humaines'],
    pistesEntretien: ['Décrire une tâche administrative RH réalisée.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Social / Insertion / Formation ----------
  {
    id: 'conseiller_insertion_professionnelle', nom: 'Conseiller en insertion professionnelle', famille: 'Social et formation', secteur: 'Social et services à la personne',
    rome: 'K1801', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K1801/conseiller-conseillere-en-insertion-professionnelle)
    activites: ['clients', 'collegues', 'ordinateur', 'personnes_en_difficulte'], actions: ['conseiller', 'accompagner', 'informer'],
    environnement: ['bureau', 'administration', 'association'],
    savoirFaire: ['Conseil', 'Accompagnement', 'Animation'], savoirEtre: ['Empathie', 'Écoute', 'Communication', 'Pédagogie', 'Sens du service'],
    savoirs: ['Dispositifs d\'insertion professionnelle', 'Marché de l\'emploi'],
    argumentsCV: ['accompagner des personnes dans leur parcours d\'insertion professionnelle'],
    argumentsLettre: ['mettre mon écoute et ma pédagogie au service de l\'accompagnement des publics en insertion'],
    pistesEntretien: ['Décrire un accompagnement individuel que vous avez mené.'],
    synonymes: ['CIP', 'conseiller emploi'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'educateur_specialise', nom: 'Éducateur spécialisé', famille: 'Social et formation', secteur: 'Social et services à la personne',
    rome: 'K1207', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K1207/educateur-specialise-educatrice-specialisee)
    activites: ['enfants', 'personnes_agees', 'patients', 'adolescents', 'personnes_handicap', 'personnes_en_difficulte'], actions: ['accompagner', 'former'],
    environnement: ['sante', 'association', 'social_creche'],
    savoirFaire: ['Formation', 'Diagnostic', 'Animation'], savoirEtre: ['Empathie', 'Patience', 'Écoute', 'Bienveillance'],
    savoirs: ['Accompagnement social et educatif'],
    argumentsCV: ['accompagner des personnes en difficulté dans leur parcours de vie'],
    argumentsLettre: ['mettre mon sens de l\'écoute au service de personnes en situation de vulnérabilité'],
    pistesEntretien: ['Décrire une situation d\'accompagnement éducatif menée.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'assistant_social', nom: 'Assistant de service social', famille: 'Social et formation', secteur: 'Social et services à la personne',
    rome: 'K1201', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Assistant social / Assistante sociale",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K1201/assistant-social-assistante-sociale)
    activites: ['clients', 'documents', 'personnes_en_difficulte', 'familles'], actions: ['accompagner', 'conseiller', 'informer'],
    environnement: ['bureau', 'administration'],
    savoirFaire: ['Conseil', 'Gestion administrative', 'Accompagnement'], savoirEtre: ['Empathie', 'Écoute', 'Bienveillance'],
    savoirs: ['Dispositifs d\'aide sociale', 'Droit social'],
    argumentsCV: ['accompagner des personnes dans leurs démarches sociales'],
    argumentsLettre: ['mettre mon sens de l\'écoute au service de publics en difficulté'],
    pistesEntretien: ['Décrire un accompagnement social mené de bout en bout.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'moniteur_auto_ecole', nom: 'Moniteur auto-école', famille: 'Social et formation', secteur: 'Éducation et formation',
    rome: 'K2110', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : appellation
    // officielle ROME "Enseignant / Enseignante de la conduite et de la
    // securite routiere" (metier reglemente, titre professionnel requis),
    // verifie https://candidat.francetravail.fr/metierscope/fiche-metier/K2110/moniteur-monitrice-auto-ecole
    // (nom garde tel quel dans cette base, plus parlant pour ce public).
    activites: ['eleves_etudiants', 'vehicules', 'adolescents'], actions: ['former', 'conduire'],
    environnement: ['ecole_formation', 'route'],
    savoirFaire: ['Formation', 'Conduite', 'Diagnostic'], savoirEtre: ['Patience', 'Pédagogie', 'Sécurité'],
    savoirs: ['Code de la route', 'Pédagogie de la conduite'],
    argumentsCV: ['former des candidats à la conduite et au code de la route'],
    argumentsLettre: ['transmettre les bonnes pratiques de conduite avec patience et rigueur'],
    pistesEntretien: ['Décrire l\'accompagnement d\'un élève en difficulté.'],
    synonymes: ['enseignant de la conduite'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'aesh', nom: 'Accompagnant d\'élèves en situation de handicap (AESH)', famille: 'Social et formation', secteur: 'Éducation et formation',
    rome: 'K2113', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K2113/accompagnant-accompagnante-des-eleves-en-situation-de-handicap-aesh) :
    // code ROME corrige (K2104 pointe aujourd'hui vers un metier voisin mais
    // distinct, "Surveillant en milieu scolaire").
    activites: ['enfants', 'eleves_etudiants', 'personnes_handicap'], actions: ['accompagner'],
    environnement: ['ecole_formation'],
    savoirFaire: ['Soutien scolaire', 'Accompagnement', 'Collaboration'], savoirEtre: ['Patience', 'Empathie', 'Bienveillance', 'Adaptabilité', 'Organisation'],
    savoirs: ['Accompagnement du handicap en milieu scolaire'],
    argumentsCV: ['accompagner des élèves en situation de handicap dans leur scolarité'],
    argumentsLettre: ['mettre ma patience et mon adaptabilité au service d\'enfants en situation de handicap'],
    pistesEntretien: ['Décrire une situation d\'adaptation pour un élève accompagné.'],
    synonymes: ['AVS', 'auxiliaire de vie scolaire'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'garde_enfants_domicile', nom: 'Garde d\'enfants à domicile', famille: 'Services à la personne', secteur: 'Social et services à la personne',
    rome: 'K1303', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K1303/garde-enfant)
    activites: ['enfants', 'familles'], actions: ['accompagner'],
    environnement: ['domicile'],
    savoirFaire: ['Cuisine', 'Soins', 'Entretien'], savoirEtre: ['Patience', 'Bienveillance', 'Responsabilité', 'Organisation', 'Persévérance'],
    savoirs: ['Sécurité et éveil de l\'enfant'],
    argumentsCV: ['assurer la garde et l\'éveil d\'enfants à domicile'],
    argumentsLettre: ['mettre ma bienveillance au service de familles ayant besoin de confiance'],
    pistesEntretien: ['Décrire une activité d\'éveil proposée à un enfant gardé.'],
    synonymes: ['nourrice à domicile', 'baby-sitter'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Commerce ----------
  {
    id: 'responsable_magasin', nom: 'Responsable de magasin', famille: 'Commerce', secteur: 'Commerce et vente',
    rome: 'D1302', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, D1401 (ancien) = "Assistant commercial". D1301 (management
    // de magasin de detail) verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1301/responsable-de-magasin
    activites: ['clients', 'collegues', 'marchandises', 'partenaires_fournisseurs'], actions: ['gerer', 'organiser', 'vendre', 'gerer_stocks_acheter'],
    environnement: ['magasin'],
    savoirFaire: ['Merchandising', 'Gestion des stocks', 'Gestion de projet', 'Négociation'], savoirEtre: ['Leadership', 'Organisation', 'Relation client', 'Rigueur'],
    savoirs: ['Gestion commerciale d\'un point de vente'],
    argumentsCV: ['manager une équipe et piloter l\'activité commerciale d\'un magasin'],
    argumentsLettre: ['mettre mon sens du commerce et du management au service d\'un point de vente'],
    pistesEntretien: ['Décrire une action commerciale que vous avez pilotée.'],
    synonymes: ['directeur de magasin'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'merchandiseur', nom: 'Merchandiseur', famille: 'Commerce', secteur: 'Commerce et vente',
    rome: 'D1506', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Charge / Chargee de merchandising",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1506/marchandiseur-marchandiseuse)
    activites: ['marchandises', 'produits'], actions: ['organiser', 'creer', 'amenager_espace'],
    environnement: ['magasin'],
    savoirFaire: ['Merchandising', 'Négociation', 'Marketing'], savoirEtre: ['Créativité', 'Sens du détail', 'Esprit d\'équipe'],
    savoirs: ['Techniques de merchandising visuel'],
    argumentsCV: ['optimiser la présentation des produits en magasin'],
    argumentsLettre: ['mettre mon sens esthétique au service de la mise en valeur des produits'],
    pistesEntretien: ['Décrire une implantation produit réalisée.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Artisanat / Beauté ----------
  {
    id: 'fleuriste', nom: 'Fleuriste', famille: 'Artisanat', secteur: 'Artisanat et création',
    rome: 'D1209', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, A1408 (ancien) = "Eleveur d'animaux sauvages", sans rapport.
    // D1209 verifie https://candidat.francetravail.fr/metierscope/fiche-metier/D1209/fleuriste
    activites: ['clients', 'produits', 'vegetaux'], actions: ['creer', 'vendre', 'conseiller', 'amenager_espace', 'cultiver_entretenir_plantes'],
    environnement: ['magasin'],
    savoirFaire: ['Merchandising', 'Gestion des stocks', 'Gestion administrative'], savoirEtre: ['Créativité', 'Relation client', 'Sens du détail', 'Esprit d\'équipe', 'Rigueur'],
    savoirs: ['Connaissance des fleurs et compositions florales'],
    argumentsCV: ['réaliser des compositions florales pour une clientèle variée'],
    argumentsLettre: ['mettre ma créativité au service d\'un commerce de proximité'],
    pistesEntretien: ['Décrire une composition florale réalisée pour un événement.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'estheticienne', nom: 'Esthéticienne', famille: 'Artisanat', secteur: 'Coiffure et esthétique',
    rome: 'D1208', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1208/estheticien-estheticienne)
    activites: ['clients'], actions: ['conseiller', 'vendre'],
    environnement: ['magasin'],
    savoirFaire: ['Maquillage', 'Épilation', 'Soins', 'Gestion des stocks'], savoirEtre: ['Relation client', 'Sens du détail', 'Écoute', 'Rigueur', 'Créativité'],
    savoirs: ['Techniques de soins esthétiques', 'Connaissance des produits cosmétiques', 'Encaissement'],
    argumentsCV: ['réaliser des soins esthétiques adaptés à chaque cliente'],
    argumentsLettre: ['mettre mon sens du contact et du soin au service d\'une clientèle'],
    pistesEntretien: ['Décrire un soin esthétique que vous maîtrisez particulièrement.'],
    synonymes: ['esthéticien'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'ebeniste', nom: 'Ébéniste', famille: 'Artisanat', secteur: 'Artisanat et création',
    rome: 'H2207', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/H2207/ebeniste)
    activites: ['outils', 'materiaux', 'instruments_objets_art'], actions: ['fabriquer', 'creer', 'concevoir'],
    environnement: ['usine'],
    savoirFaire: ['Travail manuel', 'Précision', 'Lecture de plans', 'Finition', 'Marqueterie'], savoirEtre: ['Créativité', 'Sens du détail', 'Patience'],
    savoirs: ['Techniques de menuiserie fine'],
    argumentsCV: ['concevoir et réaliser des meubles sur mesure'],
    argumentsLettre: ['mettre ma passion du travail du bois au service de créations uniques'],
    pistesEntretien: ['Décrire une pièce de mobilier que vous avez réalisée.'],
    synonymes: ['menuisier d\'art'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'bijoutier', nom: 'Bijoutier', famille: 'Artisanat', secteur: 'Artisanat et création',
    rome: 'B1605', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/B1605/bijoutier-bijoutiere)
    activites: ['outils', 'clients', 'instruments_objets_art'], actions: ['fabriquer', 'creer', 'vendre'],
    environnement: ['magasin'],
    savoirFaire: ['Travail manuel', 'Précision', 'Assemblage'], savoirEtre: ['Créativité', 'Sens du détail', 'Patience'],
    savoirs: ['Techniques de bijouterie', 'Gemmologie'],
    argumentsCV: ['créer et réparer des bijoux avec précision'],
    argumentsLettre: ['mettre ma minutie au service d\'un artisanat de précision'],
    pistesEntretien: ['Décrire la création ou réparation d\'un bijou.'],
    synonymes: ['joaillier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'toiletteur_animalier', nom: 'Toiletteur animalier', famille: 'Artisanat', secteur: 'Métiers animaliers',
    rome: 'A1503', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1503/toiletteur-toiletteuse-animaux)
    activites: ['animaux_compagnie', 'clients'], actions: ['soigner'],
    environnement: ['magasin'],
    savoirFaire: ['Soins', 'Observation', 'Soins aux animaux'], savoirEtre: ['Patience', 'Empathie', 'Sens du détail', 'Autonomie', 'Adaptabilité'],
    savoirs: ['Techniques de toilettage animalier'],
    argumentsCV: ['réaliser le toilettage d\'animaux dans le respect de leur bien-être'],
    argumentsLettre: ['mettre ma patience et mon amour des animaux au service de ce métier'],
    pistesEntretien: ['Décrire le toilettage d\'un animal difficile.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Numérique / Création ----------
  {
    id: 'technicien_reseau', nom: 'Technicien réseau informatique', famille: 'Numérique', secteur: 'Informatique et numérique',
    rome: 'M1816', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Technicien / Technicienne reseaux informatiques et telecoms",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/M1816/technicien-technicienne-reseaux-informatiques-et-telecoms)
    activites: ['ordinateur', 'appareils_numeriques'], actions: ['installer', 'controler', 'reparer'],
    environnement: ['bureau'],
    savoirFaire: ['Technique', 'Diagnostic', 'Déploiement'], savoirEtre: ['Rigueur', 'Autonomie', 'Esprit d\'équipe'],
    savoirs: ['Réseaux informatiques', 'Dépannage informatique', 'Protocoles réseau (TCP/IP)'],
    argumentsCV: ['installer et dépanner des infrastructures réseau'],
    argumentsLettre: ['mettre mes compétences techniques au service du bon fonctionnement des réseaux'],
    pistesEntretien: ['Décrire un dépannage réseau réalisé.'],
    synonymes: ['technicien informatique'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'webmaster', nom: 'Webmaster', famille: 'Numérique', secteur: 'Informatique et numérique',
    rome: 'M1834', fap: null,
    // Relie au code M1834 du ROME (appellations « Webmaster concepteur de site web », « Webmaster éditorialiste »,
    // « Webmaster chargé de communication »), le 13/11/2026. Le profil plus programmation est M1855.
    activites: ['ordinateur'], actions: ['programmer', 'creer', 'concevoir'],
    environnement: ['bureau', 'teletravail_domicile', 'medias_studio'],
    savoirFaire: ['Technique', 'Innovation', 'Assistance'], savoirEtre: ['Autonomie', 'Rigueur', 'Créativité'],
    savoirs: ['Création et maintenance de sites internet'],
    argumentsCV: ['créer et maintenir des sites internet'],
    argumentsLettre: ['mettre mes compétences numériques au service de projets web'],
    pistesEntretien: ['Décrire un site internet que vous avez créé ou maintenu.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'community_manager', nom: 'Community manager', famille: 'Numérique', secteur: 'Communication, culture et événementiel',
    rome: 'E1101', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/E1101/community-manager
    // -- competences deja bien couvertes par l'existant, code ROME ajoute seulement)
    activites: ['ordinateur', 'appareils_numeriques'], actions: ['communiquer_ecrit', 'creer', 'informer', 'organiser_evenement'],
    environnement: ['bureau', 'teletravail_domicile', 'medias_studio'],
    savoirFaire: ['Rédaction', 'Innovation', 'Veille et recherche'], savoirEtre: ['Créativité', 'Communication', 'Adaptabilité'],
    savoirs: ['Réseaux sociaux et stratégie de contenu'],
    argumentsCV: ['animer les réseaux sociaux et la communauté en ligne d\'une structure'],
    argumentsLettre: ['mettre ma créativité au service de la communication digitale'],
    pistesEntretien: ['Décrire une campagne ou publication que vous avez conçue.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'graphiste', nom: 'Graphiste', famille: 'Création', secteur: 'Communication, culture et événementiel',
    rome: 'E1205', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Designer graphique" (intitule ROME actualise),
    // https://candidat.francetravail.fr/metierscope/fiche-metier/E1205/graphiste)
    activites: ['ordinateur'], actions: ['creer', 'dessiner', 'imaginer', 'concevoir'],
    environnement: ['bureau', 'teletravail_domicile', 'medias_studio'],
    savoirFaire: ['Expression artistique', 'Innovation', 'Création graphique'], savoirEtre: ['Créativité', 'Sens du détail', 'Adaptabilité'],
    savoirs: ['Logiciels de création graphique'],
    argumentsCV: ['concevoir des supports visuels pour différents supports de communication'],
    argumentsLettre: ['mettre ma créativité graphique au service de vos projets de communication'],
    pistesEntretien: ['Décrire une création graphique dont vous êtes fier.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'photographe', nom: 'Photographe', famille: 'Création', secteur: 'Communication, culture et événementiel',
    rome: 'E1201', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/E1201/photographe-professionnel-photographe-professionnelle)
    activites: ['appareils_numeriques', 'clients'], actions: ['creer'],
    environnement: ['route', 'evenementiel', 'medias_studio'],
    savoirFaire: ['Expression artistique', 'Gestion administrative', 'Audiovisuel'], savoirEtre: ['Créativité', 'Sens du détail', 'Adaptabilité', 'Autonomie'],
    savoirs: ['Techniques photographiques et retouche d\'image'],
    argumentsCV: ['réaliser des reportages photographiques pour des événements ou des clients'],
    argumentsLettre: ['mettre mon regard artistique au service de vos événements ou projets'],
    pistesEntretien: ['Décrire un reportage photo réalisé.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Tourisme / Hôtellerie ----------
  {
    id: 'guide_touristique', nom: 'Guide touristique', famille: 'Tourisme', secteur: 'Hôtellerie, restauration et tourisme',
    rome: 'G1201', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, G1101 (ancien) = "Agent d'accueil touristique" (poste
    // sedentaire), alors que G1201 "Guide-accompagnateur" correspond mieux
    // a l'accompagnement de groupes deja decrit ici, verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1201/guide-accompagnateur-guide-accompagnatrice
    activites: ['clients'], actions: ['informer', 'accueillir', 'expliquer_presenter'],
    environnement: ['aeroport_gare', 'evenementiel'],
    savoirFaire: ['Conseil', 'Gestion des réservations', 'Assistance'], savoirEtre: ['Communication', 'Accueil', 'Adaptabilité', 'Sens du service', 'Autonomie', 'Coordination'],
    savoirs: ['Patrimoine et culture locale'],
    argumentsCV: ['faire découvrir le patrimoine local à des visiteurs variés'],
    argumentsLettre: ['partager ma connaissance du territoire avec des visiteurs'],
    pistesEntretien: ['Décrire une visite guidée que vous avez animée.'],
    synonymes: ['guide-conférencier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'concierge_hotel', nom: 'Concierge d\'hôtel', famille: 'Tourisme', secteur: 'Hôtellerie, restauration et tourisme',
    rome: 'G1701', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1701/concierge-hotel)
    activites: ['clients'], actions: ['accueillir', 'informer', 'conseiller'],
    environnement: ['hotel'],
    savoirFaire: ['Conseil', 'Gestion des réservations', 'Bureautique'], savoirEtre: ['Accueil', 'Sens du service', 'Communication', 'Coordination'],
    savoirs: ['Offre touristique locale'],
    argumentsCV: ['accueillir et conseiller une clientèle hôtelière exigeante'],
    argumentsLettre: ['mettre mon sens du service au cœur de l\'expérience client'],
    pistesEntretien: ['Décrire une demande client particulière que vous avez satisfaite.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'chef_reception', nom: 'Chef de réception', famille: 'Tourisme', secteur: 'Hôtellerie, restauration et tourisme',
    rome: 'G1706', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Chef / Cheffe de reception en hotellerie",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1706/chef-cheffe-de-reception-en-hotellerie)
    activites: ['clients', 'collegues'], actions: ['organiser', 'accueillir', 'gerer'],
    environnement: ['hotel'],
    savoirFaire: ['Gestion administrative', 'Planification', 'Gestion des réservations'], savoirEtre: ['Leadership', 'Accueil', 'Organisation', 'Coordination'],
    savoirs: ['Gestion hôtelière'],
    argumentsCV: ['coordonner l\'équipe de réception et l\'accueil de la clientèle'],
    argumentsLettre: ['mettre mon expérience de l\'accueil au service du management d\'une équipe'],
    pistesEntretien: ['Décrire une situation de gestion d\'équipe en réception.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Sport ----------
  {
    id: 'educateur_sportif', nom: 'Éducateur sportif', famille: 'Sport et animation', secteur: 'Sport, animation et loisirs',
    rome: 'G1204', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1204/educateur-sportif-educatrice-sportive)
    activites: ['enfants', 'eleves_etudiants', 'clients', 'sportifs'], actions: ['former', 'accompagner', 'encadrer_animer'],
    environnement: ['salle_sport'],
    savoirFaire: ['Formation', 'Conseil', 'Surveillance'], savoirEtre: ['Pédagogie', 'Communication', 'Adaptabilité', 'Esprit d\'équipe', 'Motivation', 'Rigueur'],
    savoirs: ['Techniques sportives et pédagogie du sport'],
    argumentsCV: ['encadrer des séances sportives pour des publics variés'],
    argumentsLettre: ['transmettre ma passion du sport avec pédagogie'],
    pistesEntretien: ['Décrire une séance que vous avez animée.'],
    synonymes: ['moniteur sportif'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'moniteur_fitness', nom: 'Moniteur de fitness', famille: 'Sport et animation', secteur: 'Sport, animation et loisirs',
    rome: 'G1217', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Moniteur / Monitrice en salle de sport",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1217/moniteur-monitrice-en-salle-de-sport)
    activites: ['clients', 'sportifs'], actions: ['former', 'accompagner'],
    environnement: ['salle_sport'],
    savoirFaire: ['Coaching', 'Formation', 'Animation'], savoirEtre: ['Communication', 'Adaptabilité', 'Motivation', 'Sécurité'],
    savoirs: ['Techniques de remise en forme'],
    argumentsCV: ['animer des cours collectifs de fitness'],
    argumentsLettre: ['transmettre mon énergie et ma motivation à une clientèle variée'],
    pistesEntretien: ['Décrire un cours collectif que vous animez régulièrement.'],
    synonymes: ['coach sportif'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'maitre_nageur', nom: 'Maître-nageur sauveteur', famille: 'Sport et animation', secteur: 'Sport, animation et loisirs',
    rome: 'G1224', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/G1224/maitre-nageur-sauveteur-maitre-nageuse-sauveteuse)
    activites: ['clients', 'enfants', 'sportifs'], actions: ['former', 'controler', 'surveiller_securiser', 'reagir_urgence'],
    environnement: ['salle_sport'],
    savoirFaire: ['Soins', 'Formation', 'Surveillance'], savoirEtre: ['Sécurité', 'Rigueur', 'Communication'],
    savoirs: ['Techniques de sauvetage aquatique', 'Premiers secours', 'Procédures d\'urgence'],
    argumentsCV: ['assurer la surveillance et l\'enseignement de la natation'],
    argumentsLettre: ['mettre ma vigilance et mon sens des responsabilités au service de la sécurité des baigneurs'],
    pistesEntretien: ['Décrire une intervention de sécurité en piscine.'],
    synonymes: ['MNS'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'animateur_evenementiel', nom: 'Animateur événementiel', famille: 'Sport et animation', secteur: 'Communication, culture et événementiel',
    rome: 'L1104', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : code ROME
    // corrige, G1203 (ancien) = "Animateur jeunesse" (socio-educatif),
    // L1104 "Animateur / Animatrice evenementiel" est une correspondance
    // exacte de titre, verifie
    // https://candidat.francetravail.fr/metierscope/fiche-metier/L1104/animateur-animatrice-evenementiel
    activites: ['clients'], actions: ['organiser', 'informer', 'accueillir', 'organiser_evenement'],
    environnement: ['evenementiel'],
    savoirFaire: ['Gestion de projet', 'Animation', 'Organisation d\'événements'], savoirEtre: ['Communication', 'Adaptabilité', 'Sens du service', 'Créativité'],
    savoirs: ['Organisation d\'événements'],
    argumentsCV: ['animer et coordonner des événements pour un public varié'],
    argumentsLettre: ['mettre mon dynamisme au service de vos événements'],
    pistesEntretien: ['Décrire un événement que vous avez animé ou organisé.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Santé (accessible, hors professions reglementees longues) ----------
  {
    id: 'assistant_dentaire', nom: 'Assistant dentaire', famille: 'Santé', secteur: 'Santé et soins',
    rome: 'J1312', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/J1312/assistant-assistante-dentaire)
    activites: ['patients', 'documents'], actions: ['accueillir', 'accompagner'],
    environnement: ['sante', 'cabinet_pharmacie'],
    savoirFaire: ['Assistance', 'Soins', 'Hygiène', 'Gestion administrative'], savoirEtre: ['Rigueur', 'Accueil', 'Empathie', 'Réactivité'],
    savoirs: ['Hygiène et asepsie en cabinet dentaire'],
    argumentsCV: ['assister le praticien et accueillir les patients d\'un cabinet dentaire'],
    argumentsLettre: ['mettre mon sens de l\'hygiène et de l\'accueil au service d\'un cabinet dentaire'],
    pistesEntretien: ['Décrire l\'accueil d\'un patient anxieux.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'preparateur_pharmacie', nom: 'Préparateur en pharmacie', famille: 'Santé', secteur: 'Santé et soins',
    rome: 'J1307', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/J1307/preparateur-preparatrice-en-pharmacie)
    activites: ['clients', 'produits'], actions: ['conseiller', 'vendre', 'manipuler_produits'],
    environnement: ['sante', 'magasin', 'cabinet_pharmacie'],
    savoirFaire: ['Conseil', 'Gestion des stocks', 'Assistance'], savoirEtre: ['Rigueur', 'Relation client', 'Écoute', 'Organisation'],
    savoirs: ['Connaissance des médicaments courants'],
    argumentsCV: ['délivrer des médicaments et conseiller une clientèle en pharmacie'],
    argumentsLettre: ['mettre ma rigueur au service de la santé des patients'],
    pistesEntretien: ['Décrire un conseil apporté à un client en pharmacie.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'brancardier', nom: 'Brancardier', famille: 'Santé', secteur: 'Santé et soins',
    rome: 'J1308', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/J1308/brancardier-brancardiere)
    activites: ['patients'], actions: ['transporter', 'accompagner'],
    environnement: ['sante'],
    savoirFaire: ['Brancardage', 'Manutention', 'Accompagnement', 'Observation'], savoirEtre: ['Empathie', 'Sécurité', 'Endurance', 'Réactivité', 'Adaptabilité'],
    savoirs: ['Manutention et transport de patients'],
    argumentsCV: ['assurer le transport des patients au sein d\'un établissement de santé'],
    argumentsLettre: ['mettre mon sens du service au cœur d\'un établissement de santé'],
    pistesEntretien: ['Décrire une situation de prise en charge d\'un patient.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Immobilier / Banque / Assurance / Culture ----------
  {
    id: 'agent_immobilier', nom: 'Agent immobilier', famille: 'Immobilier et finance', secteur: 'Banque, assurance et immobilier',
    rome: 'C1504', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/C1504/agent-immobilier-agente-immobiliere)
    activites: ['clients', 'documents'], actions: ['negocier', 'conseiller', 'vendre'],
    environnement: ['bureau'],
    savoirFaire: ['Négociation', 'Conseil', 'Analyse de données'], savoirEtre: ['Relation client', 'Communication', 'Autonomie', 'Rigueur'],
    savoirs: ['Droit immobilier de base', 'Marché immobilier local'],
    argumentsCV: ['accompagner des clients dans leurs projets immobiliers'],
    argumentsLettre: ['mettre mon sens de la négociation au service de vos projets immobiliers'],
    pistesEntretien: ['Décrire une transaction immobilière menée.'],
    synonymes: ['négociateur immobilier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'conseiller_bancaire', nom: 'Conseiller bancaire', famille: 'Immobilier et finance', secteur: 'Banque, assurance et immobilier',
    rome: 'C1206', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Conseiller / Conseillere de clientele bancaire",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/C1206/conseiller-conseillere-de-clientele-bancaire)
    activites: ['clients', 'documents', 'ordinateur'], actions: ['conseiller', 'vendre', 'gerer'],
    environnement: ['bureau'],
    savoirFaire: ['Conseil', 'Gestion administrative', 'Analyse de données', 'Gestion financière'], savoirEtre: ['Relation client', 'Rigueur', 'Communication'],
    savoirs: ['Produits bancaires et financiers de base', 'Réglementation bancaire'],
    argumentsCV: ['conseiller une clientèle sur ses produits bancaires'],
    argumentsLettre: ['mettre ma rigueur et mon sens du conseil au service d\'une clientèle bancaire'],
    pistesEntretien: ['Décrire un conseil bancaire apporté à un client.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'agent_assurance', nom: 'Agent d\'assurance', famille: 'Immobilier et finance', secteur: 'Banque, assurance et immobilier',
    rome: 'C1102', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16) : pas de fiche
    // ROME intitulee litteralement "agent d'assurance" -- C1102 (Conseiller
    // commercial et relation client en assurances, dont une appellation
    // associee est "Agent commercial en assurances") est le meilleur
    // correspondant, verifie https://candidat.francetravail.fr/metierscope/fiche-metier/C1102/conseiller-conseillere-en-assurances
    activites: ['clients', 'documents'], actions: ['conseiller', 'vendre', 'gerer'],
    environnement: ['bureau'],
    savoirFaire: ['Conseil', 'Négociation', 'Rédaction', 'Développement commercial'], savoirEtre: ['Relation client', 'Communication', 'Rigueur'],
    savoirs: ['Produits d\'assurance de base', 'Droit des assurances'],
    argumentsCV: ['conseiller et accompagner une clientèle en matière d\'assurance'],
    argumentsLettre: ['mettre mon sens du conseil au service de la protection de vos clients'],
    pistesEntretien: ['Décrire une souscription d\'assurance accompagnée.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'bibliothecaire', nom: 'Bibliothécaire', famille: 'Culture', secteur: 'Communication, culture et événementiel',
    rome: 'K1603', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K1603/bibliothecaire)
    activites: ['clients', 'documents', 'usagers_public'], actions: ['classer', 'informer', 'conseiller'],
    environnement: ['administration'],
    savoirFaire: ['Gestion administrative', 'Conseil', 'Gestion documentaire'], savoirEtre: ['Organisation', 'Sens du service', 'Rigueur', 'Accueil'],
    savoirs: ['Classification documentaire'],
    argumentsCV: ['gérer les collections et accueillir le public d\'une bibliothèque'],
    argumentsLettre: ['mettre mon organisation et mon goût pour la culture au service du public'],
    pistesEntretien: ['Décrire une animation ou un conseil de lecture proposé au public.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Environnement / Énergie ----------
  {
    id: 'technicien_eolien', nom: 'Technicien de maintenance éolienne', famille: 'Énergie et environnement', secteur: 'Industrie, production et énergie',
    rome: 'I1321', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Technicien / Technicienne de maintenance d'eoliennes",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/I1321/technicien-technicienne-de-maintenance-eoliennes)
    activites: ['machines', 'outils', 'installations_electriques'], actions: ['reparer', 'controler'],
    environnement: ['exterieur'],
    savoirFaire: ['Technique', 'Maintenance', 'Diagnostic', 'Surveillance'], savoirEtre: ['Sécurité', 'Rigueur', 'Autonomie', 'Esprit d\'équipe'],
    savoirs: ['Fonctionnement des éoliennes', 'Travail en hauteur'],
    argumentsCV: ['assurer la maintenance d\'installations éoliennes'],
    argumentsLettre: ['contribuer au développement des énergies renouvelables'],
    pistesEntretien: ['Décrire une intervention de maintenance en hauteur.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'agent_collecte_dechets', nom: 'Agent de collecte des déchets', famille: 'Énergie et environnement', secteur: 'Propreté et gestion des déchets',
    rome: 'K2303', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Equipier / Equipiere de collecte de dechets" (appellation officielle
    // "Agent / Agente de collecte de dechets" incluse),
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K2303/equipier-equipiere-de-collecte-de-dechets)
    activites: ['vehicules'], actions: ['transporter', 'nettoyer', 'trier_environnement'],
    environnement: ['exterieur', 'route'],
    savoirFaire: ['Collecte', 'Manutention', 'Vigilance'], savoirEtre: ['Endurance', 'Sécurité', 'Rigueur', 'Sang-froid'],
    savoirs: ['Tri et gestion des déchets'],
    argumentsCV: ['assurer la collecte et le tri des déchets dans le respect des consignes de sécurité'],
    argumentsLettre: ['contribuer à la propreté et à la gestion environnementale du territoire'],
    pistesEntretien: ['Décrire l\'organisation d\'une tournée de collecte.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'technicien_eaux', nom: 'Technicien de traitement des eaux', famille: 'Énergie et environnement', secteur: 'Propreté et gestion des déchets',
    rome: 'K2322', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K2322/technicien-technicienne-en-traitement-des-eaux)
    activites: ['machines', 'outils', 'produits_dangereux'], actions: ['controler', 'trier_environnement'],
    environnement: ['exterieur', 'usine'],
    savoirFaire: ['Diagnostic', 'Technique', 'Maintenance', 'Rédaction'], savoirEtre: ['Rigueur', 'Sécurité', 'Autonomie', 'Esprit d\'équipe', 'Réactivité'],
    savoirs: ['Traitement et analyse de l\'eau'],
    argumentsCV: ['assurer le suivi et le contrôle d\'installations de traitement des eaux'],
    argumentsLettre: ['contribuer à la qualité et à la gestion des ressources en eau'],
    pistesEntretien: ['Décrire un contrôle de qualité de l\'eau réalisé.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },

  // ---------- Administration / collectivite ----------
  // TACHE (retour utilisateur : catalogue "Animaux", point 13) : 5
  // nouveaux metiers, prealables indispensables au catalogue -- sans eux,
  // la plupart de ses entrees n'auraient eu aucun metier reel a proposer
  // derriere (seuls Apiculteur et Toiletteur animalier existaient avant).
  {
    id: 'veterinaire', nom: 'Vétérinaire', famille: 'Santé animale', secteur: 'Métiers animaliers',
    rome: 'A1504', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1504/veterinaire
    // -- metier reglemente (diplome d'État + inscription a l'Ordre).
    activites: ['soins_veterinaires', 'animaux_compagnie', 'elevage_ferme', 'outils'], actions: ['soigner', 'controler'],
    environnement: ['sante'],
    savoirFaire: ['Diagnostic', 'Soins', 'Soins aux animaux'], savoirEtre: ['Empathie', 'Rigueur', 'Responsabilité', 'Communication'],
    savoirs: ['Notions médicales de base', 'Pharmacologie'],
    argumentsCV: ['assurer le diagnostic et les soins des animaux dans le respect de leur bien-être'],
    argumentsLettre: ['mettre ma rigueur et mon empathie au service de la santé animale'],
    pistesEntretien: ['Décrire une consultation ou une intervention marquante.'],
    synonymes: [], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'auxiliaire_veterinaire', nom: 'Auxiliaire vétérinaire', famille: 'Santé animale', secteur: 'Métiers animaliers',
    rome: 'A1501', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1501/auxiliaire-veterinaire)
    activites: ['soins_veterinaires', 'animaux_compagnie', 'clients'], actions: ['soigner', 'accueillir'],
    environnement: ['sante'],
    savoirFaire: ['Soins', 'Assistance', 'Gestion des stocks'], savoirEtre: ['Empathie', 'Patience', 'Rigueur', 'Réactivité', 'Accueil'],
    savoirs: ['Notions médicales de base', 'Hygiène et asepsie en cabinet vétérinaire'],
    argumentsCV: ['assister le vétérinaire et accueillir les propriétaires d\'animaux'],
    argumentsLettre: ['mettre mon sens de l\'accueil et mon amour des animaux au service d\'un cabinet vétérinaire'],
    pistesEntretien: ['Décrire l\'accueil d\'un propriétaire inquiet pour son animal.'],
    synonymes: ['ASV'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'agent_equestre', nom: 'Agent équestre / Palefrenier', famille: 'Agriculture et viticulture', secteur: 'Métiers animaliers',
    rome: 'A1421', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Palefrenier soigneur / Palefreniere soigneuse",
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1421/palefrenier-soigneur-palefreniere-soigneuse)
    activites: ['chevaux', 'outils'], actions: ['soigner', 'nettoyer'],
    environnement: ['exploitation_agricole', 'exterieur'],
    savoirFaire: ['Soins', 'Entretien', 'Soins aux animaux'], savoirEtre: ['Rigueur', 'Endurance', 'Autonomie'],
    savoirs: ['Alimentation et santé du cheval', 'Contention animale'],
    argumentsCV: ['assurer les soins quotidiens et l\'entretien des chevaux et de leurs installations'],
    argumentsLettre: ['mettre mon endurance et mon sens du soin au service d\'une structure équestre'],
    pistesEntretien: ['Décrire une journée type auprès des chevaux.'],
    synonymes: ['palefrenier', 'lad'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'agent_animalier', nom: 'Agent animalier', famille: 'Services', secteur: 'Métiers animaliers',
    rome: 'A1506', fap: null,
    // TACHE (chantier competences, enrichissement 2026-09-16, fiche officielle
    // "Soigneur animalier / Soigneuse animaliere" (parcs, refuges, elevages),
    // https://candidat.francetravail.fr/metierscope/fiche-metier/A1506/soigneur-animalier-soigneuse-animaliere)
    activites: ['animaux_compagnie', 'clients', 'outils'], actions: ['soigner', 'nettoyer', 'accueillir'],
    environnement: ['espaces_verts', 'exterieur'],
    savoirFaire: ['Soins', 'Entretien', 'Observation'], savoirEtre: ['Empathie', 'Rigueur', 'Patience', 'Persévérance'],
    savoirs: ['Comportement animalier de base'],
    argumentsCV: ['assurer les soins quotidiens et l\'entretien des espaces d\'un refuge ou d\'un parc animalier'],
    argumentsLettre: ['mettre mon sens du soin et ma patience au service du bien-être animal'],
    pistesEntretien: ['Décrire une situation de prise en charge d\'un animal difficile.'],
    synonymes: ['soigneur animalier'], motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'gendarme', nom: 'Gendarme', famille: 'Sécurité et défense', secteur: 'Sécurité',
    rome: 'K1706', fap: null,
    // TACHE (ajout manuel, verifie) : identifiants reels, confirmes dans
    // les 4 catalogues existants -- pas de mots inventes.
    activites: ['usagers_public', 'vehicules', 'documents', 'collegues'],
    actions: ['controler', 'accompagner', 'conduire', 'rediger', 'surveiller_securiser'],
    environnement: ['administration', 'exterieur', 'securite_penitentiaire'],
    savoirFaire: ['Intervention', 'Rédaction de procédures', 'Secourisme'],
    savoirEtre: ['Rigueur', 'Sang-froid', 'Sens du devoir', 'Esprit d\'équipe', 'Discrétion'],
    savoirs: ['Droit pénal', 'Procédure judiciaire', 'Sécurité publique'],
    argumentsCV: ['protéger et assister le public au quotidien, avec rigueur et sang-froid'],
    argumentsLettre: ['contribuer à la sécurité et à la protection des citoyens, dans le respect strict de la loi'],
    pistesEntretien: ['Décrire une situation gérée avec calme malgré un contexte tendu ou imposé.'],
    synonymes: ['gendarme adjoint', 'sous-officier de gendarmerie', 'militaire de la gendarmerie'],
    motsCles: [], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'couturier', nom: 'Couturier', famille: 'Artisanat', secteur: 'Artisanat et création',
    rome: 'B1803', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/B1803/couturier-couturiere)
    activites: ['tissus_vetements', 'clients', 'machines', 'outils'], actions: ['fabriquer', 'decouper', 'monter', 'conseiller', 'creer'],
    environnement: ['magasin'],
    savoirFaire: ['Travail manuel', 'Précision', 'Assemblage', 'Finition', 'Conseil'], savoirEtre: ['Créativité', 'Sens du détail', 'Patience', 'Relation client'],
    savoirs: ['Couture manuelle', 'Piqûre à la machine à coudre', 'Caractéristiques des tissus et matières textiles', 'Prise de mesures', 'Lecture de patrons'],
    argumentsCV: ['réaliser des vêtements et accessoires sur mesure à partir des mesures du client', 'assembler et finir des pièces à la main et à la machine à coudre'],
    argumentsLettre: ['mettre mon sens du détail et ma patience au service de vêtements bien ajustés'],
    pistesEntretien: ['Décrire un vêtement que vous avez réalisé ou ajusté, de la prise de mesures à la finition.'],
    synonymes: ['couturière', 'artisan couturier', 'confectionneur textile', 'première main'], motsCles: ['couture', 'patron', 'machine à coudre', 'sur mesure'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'styliste', nom: 'Styliste', famille: 'Création', secteur: 'Artisanat et création',
    rome: 'B1805', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/B1805/styliste)
    activites: ['tissus_vetements', 'clients', 'ordinateur', 'partenaires_fournisseurs'], actions: ['creer', 'imaginer', 'dessiner', 'concevoir', 'analyser'],
    environnement: ['bureau'],
    savoirFaire: ['Expression artistique', 'Innovation', 'Gestion de projet', 'Sens du détail'], savoirEtre: ['Créativité', 'Autonomie', 'Adaptabilité'],
    savoirs: ['Mode et styles vestimentaires', 'Tendances de la mode', 'Propriétés des couleurs et des matières', 'Dessin de mode', 'Caractéristiques des tissus et matières textiles'],
    argumentsCV: ['imaginer et dessiner des collections de vêtements ou d\'accessoires', 'choisir les tissus, les couleurs et les formes en suivant les tendances'],
    argumentsLettre: ['mettre ma créativité et mon attention aux tendances au service de vos collections'],
    pistesEntretien: ['Présenter une création, de l\'idée de départ au dessin final.'],
    synonymes: ['créateur de mode', 'dessinateur de mode', 'designer textile', 'styliste prêt-à-porter'], motsCles: ['collection', 'croquis', 'tendances', 'mode'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'modeliste', nom: 'Modéliste', famille: 'Création', secteur: 'Artisanat et création',
    rome: 'B1812', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/B1812/modeliste)
    activites: ['tissus_vetements', 'ordinateur', 'outils', 'collegues'], actions: ['concevoir', 'dessiner', 'creer', 'controler'],
    environnement: ['usine', 'bureau'],
    savoirFaire: ['Précision', 'Sens du détail', 'Innovation', 'Travail manuel', 'Traçage de plans'], savoirEtre: ['Créativité', 'Rigueur', 'Coordination'],
    savoirs: ['Patronage et gradation', 'Caractéristiques des tissus et matières textiles', 'Techniques de drapage sur mannequin', 'Logiciels de conception assistée par ordinateur', 'Adaptation des modèles aux morphologies'],
    argumentsCV: ['transformer le croquis d\'un styliste en patron puis en prototype', 'ajuster les modèles aux morphologies et aux contraintes de fabrication'],
    argumentsLettre: ['mettre ma précision et mon sens du volume au service de modèles fidèles aux créations'],
    pistesEntretien: ['Expliquer comment vous passez d\'un croquis à un patron utilisable en fabrication.'],
    synonymes: ['patronnier', 'styliste modéliste', 'modéliste patronnier'], motsCles: ['patron', 'prototype', 'gradation', 'drapage'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'retoucheur', nom: 'Retoucheur', famille: 'Artisanat', secteur: 'Commerce et vente',
    rome: 'D1207', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1207/retoucheur-retoucheuse-en-habillement)
    activites: ['tissus_vetements', 'clients', 'machines', 'outils'], actions: ['reparer', 'conseiller', 'monter', 'accueillir', 'encaisser'],
    environnement: ['magasin'],
    savoirFaire: ['Réparation', 'Précision', 'Finition', 'Travail manuel', 'Conseil'], savoirEtre: ['Sens du détail', 'Relation client', 'Patience', 'Respect des délais'],
    savoirs: ['Couture manuelle', 'Piqûre à la machine à coudre', 'Techniques de prise de mesures', 'Caractéristiques des tissus et matières textiles', 'Techniques de stoppage et de rapiéçage'],
    argumentsCV: ['ajuster, raccourcir et réparer des vêtements pour des clients', 'prendre les mesures et conseiller sur les retouches possibles'],
    argumentsLettre: ['mettre ma minutie et mon sens du contact au service de clients qui veulent des vêtements bien ajustés'],
    pistesEntretien: ['Décrire une retouche délicate et la façon dont vous avez rassuré le client.'],
    synonymes: ['retoucheuse', 'essayeur-retoucheur', 'réparateur en habillement'], motsCles: ['ourlet', 'retouche', 'réparation de vêtements'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'cordonnier', nom: 'Cordonnier', famille: 'Artisanat', secteur: 'Commerce et vente',
    rome: 'D1206', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1206/cordonnier-cordonniere)
    activites: ['tissus_vetements', 'clients', 'machines', 'outils'], actions: ['reparer', 'fabriquer', 'conseiller', 'accueillir', 'encaisser'],
    environnement: ['magasin'],
    savoirFaire: ['Réparation', 'Travail manuel', 'Précision', 'Finition', 'Conseil'], savoirEtre: ['Sens du détail', 'Relation client', 'Patience', 'Autonomie'],
    savoirs: ['Caractéristiques des cuirs et des peaux', 'Techniques de ressemelage', 'Techniques de collage', 'Reproduction de clés', 'Entretien des chaussures et de la maroquinerie'],
    argumentsCV: ['réparer des chaussures et des articles de maroquinerie', 'reproduire des clés et accueillir la clientèle en boutique'],
    argumentsLettre: ['mettre mon sens du travail bien fait au service d\'une clientèle de proximité'],
    pistesEntretien: ['Raconter une réparation difficile et la façon dont vous avez choisi la solution.'],
    synonymes: ['cordonnier réparateur', 'réparateur en chaussures', 'cordonnier multiservices'], motsCles: ['ressemelage', 'talon', 'maroquinerie', 'clés'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'employe_pressing', nom: 'Employé de pressing', famille: 'Commerce', secteur: 'Commerce et vente',
    rome: 'D1205', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1205/employe-employee-de-pressing)
    activites: ['tissus_vetements', 'clients', 'machines', 'produits_dangereux'], actions: ['nettoyer', 'accueillir', 'encaisser', 'manipuler_produits', 'entretenir_maintenir'],
    environnement: ['magasin'],
    savoirFaire: ['Entretien', 'Technique', 'Précision', 'Finition'], savoirEtre: ['Relation client', 'Sens du service', 'Rigueur', 'Respect des délais'],
    savoirs: ['Techniques de détachage', 'Techniques de nettoyage à sec', 'Techniques de repassage', 'Caractéristiques des produits d\'entretien textiles', 'Symboles d\'entretien des étiquettes de vêtements'],
    argumentsCV: ['accueillir les clients et enregistrer le dépôt de leurs vêtements', 'détacher, nettoyer, repasser et mettre en forme les articles'],
    argumentsLettre: ['mettre mon soin du détail et mon sens du service au service d\'une clientèle exigeante'],
    pistesEntretien: ['Expliquer comment vous choisissez le traitement d\'un vêtement délicat.'],
    synonymes: ['réceptionniste de pressing', 'détacheur', 'teinturier pressing', 'repasseur'], motsCles: ['pressing', 'repassage', 'détachage', 'nettoyage à sec'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'lingere', nom: 'Lingère', famille: 'Services', secteur: 'Commerce et vente',
    rome: 'D1242', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/D1242/linger-lingere)
    activites: ['tissus_vetements', 'collegues', 'machines', 'outils'], actions: ['nettoyer', 'trier_environnement', 'reparer', 'gerer_stocks_acheter', 'manutentionner_emballer'],
    environnement: ['hotel', 'sante'],
    savoirFaire: ['Entretien', 'Hygiène', 'Gestion des stocks', 'Travail manuel', 'Réparation'], savoirEtre: ['Organisation', 'Rigueur', 'Travail en équipe', 'Respect des délais'],
    savoirs: ['Techniques de repassage et de pliage du linge', 'Couture manuelle', 'Gestion des stocks de linge', 'Caractéristiques des produits d\'entretien textiles', 'Règles d\'hygiène'],
    argumentsCV: ['trier, laver, repasser, plier et ranger le linge d\'un établissement', 'réparer le linge abîmé et suivre les stocks'],
    argumentsLettre: ['mettre mon sens de l\'organisation et ma rigueur au service de la propreté du linge de votre établissement'],
    pistesEntretien: ['Décrire comment vous organisez votre journée pour que le linge soit prêt à temps.'],
    synonymes: ['lingère d\'hôtel', 'lingère d\'établissement de santé', 'lingère à domicile'], motsCles: ['linge', 'repassage', 'blanchisserie', 'lingerie'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'operateur_confection', nom: 'Couturier industriel', famille: 'Industrie', secteur: 'Industrie, production et énergie',
    rome: 'H2402', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/H2402/couturier-industriel-couturiere-industrielle-de-l-habillement)
    activites: ['tissus_vetements', 'machines', 'collegues', 'outils'], actions: ['monter', 'fabriquer', 'utiliser_machines_outils', 'controler', 'appliquer_consignes_securite'],
    environnement: ['usine'],
    savoirFaire: ['Assemblage', 'Précision', 'Finition', 'Travail manuel', 'Sens du détail'], savoirEtre: ['Rigueur', 'Respect des délais', 'Esprit d\'équipe', 'Endurance'],
    savoirs: ['Piqûre sur machine à coudre industrielle', 'Techniques d\'assemblage et de montage en confection', 'Caractéristiques des tissus et matières textiles', 'Réglage de base des machines à coudre', 'Techniques de repassage et de mise en forme'],
    argumentsCV: ['assembler des pièces de vêtements sur machines à coudre industrielles', 'contrôler la qualité des coutures et des finitions'],
    argumentsLettre: ['mettre ma dextérité et ma régularité au service de votre production'],
    pistesEntretien: ['Expliquer comment vous gardez la qualité de vos coutures quand la cadence augmente.'],
    synonymes: ['piqueur en confection', 'opérateur de confection', 'surjeteur', 'couturière industrielle'], motsCles: ['piqûre', 'surjet', 'confection', 'machine industrielle'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'coupeur_industriel', nom: 'Coupeur industriel', famille: 'Industrie', secteur: 'Industrie, production et énergie',
    rome: 'H2409', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/H2409/coupeur-coupeuse-en-industrie-textile-et-materiaux-souples)
    activites: ['tissus_vetements', 'machines', 'outils', 'collegues'], actions: ['decouper', 'utiliser_machines_outils', 'controler', 'trier_environnement', 'appliquer_consignes_securite'],
    environnement: ['usine'],
    savoirFaire: ['Précision', 'Technique', 'Sens du détail', 'Travail manuel', 'Maintenance'], savoirEtre: ['Rigueur', 'Sécurité', 'Organisation', 'Esprit d\'équipe'],
    savoirs: ['Techniques de coupe de textile et de cuir', 'Caractéristiques des tissus et matières textiles', 'Utilisation de ciseaux, de scies à ruban et d\'emporte-pièces', 'Règles de sécurité', 'Logiciels de planification de coupe'],
    argumentsCV: ['découper des tissus, du cuir ou des matières souples selon des patrons', 'régler et surveiller des machines de coupe en respectant les consignes de sécurité'],
    argumentsLettre: ['mettre ma précision et mon respect des consignes de sécurité au service de la coupe de vos matières'],
    pistesEntretien: ['Décrire comment vous limitez les pertes de matière lors d\'une coupe.'],
    synonymes: ['coupeur textile', 'coupeur en confection', 'matelasseur', 'coupeur cuir'], motsCles: ['coupe', 'matelassage', 'emporte-pièce', 'patron'], conceptsAssocies: [],
    niveauPertinence: null
  },
  {
    id: 'employe_blanchisserie', nom: 'Employé de blanchisserie industrielle', famille: 'Services', secteur: 'Propreté et gestion des déchets',
    rome: 'K2201', fap: null,
    // TACHE (lot textile et mode, 2026-11-12, fiche officielle ROME v62
    // https://candidat.francetravail.fr/metierscope/fiche-metier/K2201/employe-employee-de-blanchisserie-industrielle)
    activites: ['tissus_vetements', 'machines', 'collegues', 'produits_dangereux'], actions: ['nettoyer', 'trier_environnement', 'utiliser_machines_outils', 'manutentionner_emballer', 'controler'],
    environnement: ['usine'],
    savoirFaire: ['Entretien', 'Hygiène', 'Manutention', 'Technique', 'Vigilance'], savoirEtre: ['Endurance', 'Sécurité', 'Esprit d\'équipe', 'Respect des délais'],
    savoirs: ['Techniques de lavage et de séchage du textile', 'Techniques de repassage et de pliage à la machine', 'Gestes et postures de manutention', 'Règles d\'hygiène et de sécurité', 'Caractéristiques des produits d\'entretien textiles'],
    argumentsCV: ['trier, laver, sécher, repasser et plier du linge professionnel en grande quantité', 'conduire des machines de blanchisserie et contrôler la qualité du linge'],
    argumentsLettre: ['mettre mon endurance et mon sens du travail en équipe au service de vos cadences de production'],
    pistesEntretien: ['Décrire une journée de forte activité et la façon dont vous avez tenu la cadence en sécurité.'],
    synonymes: ['blanchisseur industriel', 'laveur en blanchisserie', 'repasseur en blanchisserie', 'agent de production en blanchisserie'], motsCles: ['blanchisserie', 'linge', 'repassage', 'lavage'], conceptsAssocies: [],
    niveauPertinence: null
  }
];

/* ------------------------------------------------------------
   UNE SEULE BASE (consigne 263, import du ROME, phase 2, 12/11/2026).
   baseMetiers = les fiches DETAILLEES ci-dessus (ecrites a la main, niveau 'detaillee')
   + les fiches du ROME generees (data/metiersRome.js, niveau 'rome', fichier genere : ne jamais le modifier a la main).
   Un code du ROME est soit detaille ici, soit genere, jamais les deux (tests/metiersRome.test.js).
   Les fiches detaillees sont placees en premier dans le tableau (simple ordre de stockage : aucun avantage au classement, voir comparerMetiersParScore).
   Les statistiques par secteur restent calculees sur les fiches detaillees seules (baseMetiersDetaillees) tant que les fiches
   du ROME n'ont pas ete relues : voir competencesFrequentesDuSecteur, secteursDisponibles, exemplesMetiersDuSecteur (js/app.js).
   Plan : docs/CHANTIER_IMPORT_ROME_BASE_UNIQUE_2026-11-12.md.
   ------------------------------------------------------------ */
baseMetiersDetaillees.forEach(function (m) { m.niveau = 'detaillee'; });

var _romeGenere = (typeof METIERS_ROME !== 'undefined')
  ? { fiches: METIERS_ROME, alias: (typeof METIERS_ROME_ALIAS !== 'undefined' ? METIERS_ROME_ALIAS : {}), signatures: (typeof METIERS_ROME_SIGNATURES !== 'undefined' ? METIERS_ROME_SIGNATURES : {}) }
  : (typeof require === 'function'
    ? (function () { try { var r = require('./metiersRome.js'); return { fiches: r.METIERS_ROME, alias: r.METIERS_ROME_ALIAS || {}, signatures: r.METIERS_ROME_SIGNATURES || {} }; } catch (e) { return { fiches: [], alias: {}, signatures: {} }; } })()
    : { fiches: [], alias: {}, signatures: {} });

const baseMetiers = baseMetiersDetaillees.concat(_romeGenere.fiches);

// Signature du ROME des fiches à la main : les listes que le générateur déduit du ROME pour le même code. Le classement garde la meilleure des deux signatures (calculerScoreMetier).
baseMetiersDetaillees.forEach(function (m) { var s = _romeGenere.signatures[m.rome]; if (s) { m.signatureRome = s; } });

// Secondes descriptions écrites à la main pour les fiches du ROME (data/descriptionsEcrites.js, consigne 280) : une fiche du ROME qui en possède une est
// décrite exactement comme une fiche à la main : ses listes de choix sont celles qui ont été écrites, et la signature déduite du ROME devient sa seconde signature.
// Ainsi, une fiche n'a plus de « statut » : toutes portent deux descriptions, le classement garde la meilleure (calculerScoreMetier).
var _descriptionsEcrites = (typeof DESCRIPTIONS_ECRITES !== 'undefined') ? DESCRIPTIONS_ECRITES
  : (typeof require === 'function' ? (function () { try { return require('./descriptionsEcrites.js').DESCRIPTIONS_ECRITES; } catch (e) { return {}; } })() : {});
_romeGenere.fiches.forEach(function (m) {
  var d = _descriptionsEcrites[m.id];
  if (!d || m.signatureRome) { return; }
  var sig = {};
  ['actions', 'activites', 'environnement', 'savoirFaire', 'savoirEtre', 'savoirs', 'valeurs'].forEach(function (c) { if (m[c]) { sig[c] = m[c]; } });
  m.signatureRome = sig;
  m.actions = d.actions; m.activites = d.activites; m.environnement = d.environnement;
});

// Consigne 1115 : « Des matériaux » veut dire bois, métal, béton. Le textile et le cuir ont leur propre choix (« Des tissus et des vêtements ») : un métier qui le porte
// ne garde « matériaux » que s'il travaille aussi le bois, la paille, l'osier ou les meubles. Sans cela, « Couturier » sortait premier pour du bâtiment et de la vente.
var _TEXTILE_ET_MATERIAUX = /vannier|canneur|rempailleur|tapissier|décorateur/i;
baseMetiers.forEach(function (m) {
  if (_TEXTILE_ET_MATERIAUX.test(m.nom)) { return; }
  [m, m.signatureRome].forEach(function (l) {
    if (l && l.activites && l.activites.indexOf('tissus_vetements') !== -1) { l.activites = l.activites.filter(function (a) { return a !== 'materiaux'; }); }
  });
});

// Nombre d'offres d'emploi d'un métier (data/offresMetiers.js, France Travail) ; 0 quand le chiffre n'existe pas (métier rare).
var _offresMetiers = (typeof OFFRES_METIERS !== 'undefined') ? OFFRES_METIERS
  : (typeof require === 'function' ? (function () { try { return require('./offresMetiers.js').OFFRES_METIERS; } catch (e) { return {}; } })() : {});
function offresDuMetier(m) { return (m && m.rome && _offresMetiers[m.rome]) || 0; }

// Tri par score decroissant. A pourcentage affiché égal : le métier qui a le plus d'offres d'emploi d'abord (consigne 1089 : avec peu d'éléments, beaucoup de
// métiers sont à égalité et un métier rare ne doit pas arriver en tête) ; puis le pourcentage exact (consigne 410) ; puis le nom. Aucun avantage pour une fiche (consigne 280).
function comparerMetiersParScore(a, b) {
  return (b.score - a.score) || (offresDuMetier(b) - offresDuMetier(a)) || ((b.scoreExact || 0) - (a.scoreExact || 0)) || String(a.nom || '').localeCompare(String(b.nom || ''), 'fr');
}

// Fiche de la base pour un code du ROME : la fiche detaillee d'abord, puis la fiche generee, puis la fiche du meme nom (alias).
function ficheParCodeRome(code) {
  if (!code) { return null; }
  var trouvees = baseMetiers.filter(function (m) { return m.rome === code; });
  if (trouvees.length) { return trouvees[0]; }
  var idAlias = _romeGenere.alias[code];
  if (idAlias) {
    for (var i = 0; i < baseMetiers.length; i++) { if (baseMetiers[i].id === idAlias) { return baseMetiers[i]; } }
  }
  return null;
}

// Metier choisi dans le repertoire elargi (13 800 intitules, js/app.js) : l'intitule garde son code du ROME, ce qui permet de
// retrouver sa fiche de la base meme quand l'intitule n'est pas le nom de la fiche.
var _codesRomeIntitulesChoisis = {};
function enregistrerCodeRomeIntitule(intitule, code) {
  if (intitule && code) { _codesRomeIntitulesChoisis[normaliserTexte(intitule)] = code; }
}
// Anciens noms de fiches (normalisés) et leur code du ROME : un métier gardé par la personne sous ce nom se retrouve, même avant le chargement de la liste officielle.
// « Agent de propreté de locaux » : fiche fondue dans « Agent d'entretien » (qui renvoyait au nettoyage industriel). Les cinq noms doubles ont été raccourcis le 25/12/2026 :
// « Cuisinier / Commis de cuisine » est devenu « Cuisinier », etc. ; chacun répétait le nom d'une autre fiche.
var _ANCIENS_NOMS_FICHES = {
  'agent de proprete de locaux': 'K2205',
  'cuisinier / commis de cuisine': 'G1609', 'preparateur de commandes / magasinier': 'N1103', 'comptable / assistant comptable': 'M1203',
  'ouvrier horticole / maraicher': 'A1414', 'ambulancier / auxiliaire ambulancier': 'J1305',
  // Consigne 1090 (25/12/2026) : noms raccourcis, « Agent de tri » mené vers le tri des déchets, deux fiches de maintenance fondues en une.
  'formateur / educateur': 'K2111', 'ouvrier agricole / viticole': 'A1419', 'employe polyvalent de restauration / aide de cuisine': 'G1603',
  'agent de proprete urbaine / ripeur': 'K2307', 'agent de tri': 'K2304', 'agent polyvalent de collectivite': 'I1203'
};

// Une sauvegarde qui écarte un métier sous son ancien nom continue de l'écarter sous le nouveau (les métiers choisis, eux, restent écrits comme la personne les a gardés).
function reporterAnciensNoms(d) {
  [d && d.metiersExclus, d && d.metiersVidesProjet, d && d.changerMetier && d.changerMetier.continuer].forEach(function (liste) {
    if (!Array.isArray(liste)) { return; }
    liste.slice().forEach(function (nom) {
      var code = _ANCIENS_NOMS_FICHES[normaliserTexte(nom)], fiche = code ? ficheParCodeRome(code) : null;
      if (fiche && liste.indexOf(fiche.nom) === -1) { liste.push(fiche.nom); }
    });
  });
}

function ficheDeIntituleChoisi(intitule) {
  var cle = normaliserTexte(intitule || '');
  var code = _codesRomeIntitulesChoisis[cle];
  // Apres un rechargement, le registre est vide : le dossier garde le code du ROME du metier saisi (secteurMetierSaisi.rome)
  if (!code && typeof dossier !== 'undefined' && dossier && dossier.secteurMetierSaisi && dossier.secteurMetierSaisi.rome && normaliserTexte(dossier.secteurMetierSaisi.metier || '') === cle) {
    code = dossier.secteurMetierSaisi.rome;
  }
  return ficheParCodeRome(code || _ANCIENS_NOMS_FICHES[cle]);
}

/* ------------------------------------------------------------
   SECTEURS_APP -- liste controlee des secteurs de metier (chantier
   "Candidater depuis la recherche + secteurs", sous-lot 1, 2026-09-04).
   C'est desormais la SEULE valeur acceptee pour <fiche>.secteur sur les 129
   fiches de baseMetiers ci-dessus. Verifie par tests/secteursMetiers.test.js.
   Ordre = ordre d'affichage (nombre de fiches decroissant). Les fiches de
   secteur (explication) + les metiers phares = sous-lot 2 (data/secteurs.js).
   ------------------------------------------------------------ */
var SECTEURS_APP = [
  { cle: "btp", libelle: "B\u00e2timent et travaux publics" },
  { cle: "industrie", libelle: "Industrie, production et \u00e9nergie" },
  { cle: "hotellerie-restauration", libelle: "H\u00f4tellerie, restauration et tourisme" },
  { cle: "agriculture-nature", libelle: "Agriculture, nature et espaces verts" },
  { cle: "transport-logistique", libelle: "Transport et logistique" },
  { cle: "sante", libelle: "Sant\u00e9 et soins" },
  { cle: "social-personne", libelle: "Social et services \u00e0 la personne" },
  { cle: "commerce-vente", libelle: "Commerce et vente" },
  { cle: "administration", libelle: "Administration, gestion et bureau" },
  { cle: "communication-culture", libelle: "Communication, culture et \u00e9v\u00e9nementiel" },
  { cle: "animalier", libelle: "M\u00e9tiers animaliers" },
  { cle: "proprete", libelle: "Propret\u00e9 et gestion des d\u00e9chets" },
  { cle: "sport-animation", libelle: "Sport, animation et loisirs" },
  { cle: "numerique", libelle: "Informatique et num\u00e9rique" },
  { cle: "banque-assurance-immobilier", libelle: "Banque, assurance et immobilier" },
  { cle: "artisanat", libelle: "Artisanat et cr\u00e9ation" },
  { cle: "artisanat-bouche", libelle: "M\u00e9tiers de bouche (artisanat)" },
  { cle: "education-formation", libelle: "\u00c9ducation et formation" },
  { cle: "automobile", libelle: "M\u00e9canique et automobile" },
  { cle: "securite", libelle: "S\u00e9curit\u00e9" },
  { cle: "coiffure-esthetique", libelle: "Coiffure et esth\u00e9tique" }
];

/* Groupements de metiers "connaissance generale" (ex-SECTEURS_ALIMENTAIRE_SAISONNIER
   / SECTEURS_QUI_RECRUTENT_GENERALEMENT de js/app.js, qui filtraient sur des
   LIBELLES de secteur disparus a la fusion). Passes en IDENTIFIANTS de metier :
   memes membres exactement (calcul sur les anciens libelles, sur les 129 fiches),
   filtrage plus robuste. Purement informatif, jamais une statistique de marche.
   Consommes par metiersSaisonnierAlimentaire() / metiersQuiRecrutentGeneralement()
   / le tri de pistesRecommandees() (js/app.js). */
var METIERS_SAISONNIER_ALIMENTAIRE = [
  "serveur", "cuisinier", "ouvrier_agricole", "employe_polyvalent_restauration",
  "plongeur", "receptionniste", "employe_etage", "barman", "accueil_touristique",
  "ouvrier_horticole", "conducteur_engins_agricoles", "operateur_agroalimentaire",
  "operateur_decoupe", "vendeur_alimentation", "boulanger", "boucher", "arboriculteur",
  "apiculteur", "patissier", "chef_cuisine", "sommelier", "guide_touristique",
  "concierge_hotel", "chef_reception", "agent_equestre"
];
var METIERS_QUI_RECRUTENT_GENERALEMENT = [
  "employe_libre_service", "preparateur_commandes", "cariste", "chauffeur_livreur",
  "chauffeur_routier", "agent_entretien", "advf", "aide_soignant", "infirmier", "macon",
  "peintre", "plombier", "electricien", "agent_securite", "ash", "aes", "menage_domicile",
  "secretaire_medicale", "ambulancier", "manoeuvre_btp", "menuisier_poseur", "plaquiste",
  "couvreur", "conducteur_engins_chantier", "conducteur_bus", "manutentionnaire",
  "charpentier", "carreleur", "chef_chantier", "grutier", "logisticien",
  "livreur_velo", "garde_enfants_domicile", "assistant_dentaire", "preparateur_pharmacie",
  "brancardier", "veterinaire", "auxiliaire_veterinaire"
];

/* ------------------------------------------------------------
   MOTEUR DE SCORE
   Pondération (total = 100) :
   Activités 25, Actions 25, Savoir-faire 20, Savoir-être 15,
   Savoirs 10, Valeurs + environnement 5.
   Note : si le profil ne contient aucun "savoirs" (cas actuel de
   l'application), la pondération est automatiquement redistribuée
   pour que le score reste sur 100.
   ------------------------------------------------------------ */

const PONDERATION = {
  activites: 25,
  actions: 25,
  savoirFaire: 20,
  savoirEtre: 15,
  savoirs: 10,
  valeursEnvironnement: 5,
  // Consigne 410 (16/11/2026) : les compétences que l'application DÉDUIT des choix de la personne (actions, activités, environnement) ne sont pas une preuve de plus,
  // c'est la même information dite autrement : elles ne font que renforcer (environ 15 % du total quand la personne n'a pas de CV), jamais à égalité avec le CV.
  savoirFaireDeduits: 6,
  savoirEtreDeduits: 4
};

// Mémoire des textes déjà normalisés : le score compare des milliers de libellés identiques à chaque recherche (1 930 fiches depuis l'import du ROME, phase 3).
var _memoNormaliser = Object.create(null);
var _memoMotsCles = Object.create(null);
var _memoTaille = 0;   // les textes longs d'un CV ne doivent pas faire grossir la mémoire sans fin : on la vide au-delà de 30 000 entrées
function normaliserTexte(texte) {
  var cle = String(texte);
  var deja = _memoNormaliser[cle];
  if (deja !== undefined) { return deja; }
  if (++_memoTaille > 30000) { _memoNormaliser = Object.create(null); _memoMotsCles = Object.create(null); _memoTaille = 0; }
  return (_memoNormaliser[cle] = _normaliserTexteBrut(cle));
}
function _normaliserTexteBrut(texte) {
  return String(texte)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Ligatures : un assistant ecrit souvent \u00ab coeur \u00bb pour \u00ab c\u0153ur \u00bb (test DeepSeek 2026-09-29) ; la comparaison doit les confondre.
    .replace(/\u0153/g, "oe")
    .replace(/\u00e6/g, "ae")
    // Apostrophe typographique (copiée d'un CV ou d'un assistant) = apostrophe droite : « Esprit d’équipe » et « Esprit d'équipe » sont le même texte.
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[_-]/g, " ")
    .trim();
}

// Découpe un libellé en mots-clés normalisés (le "s" final est retiré
// pour que "clients" corresponde à "client").
function motsCles(texte) {
  var cle = String(texte);
  var deja = _memoMotsCles[cle];
  if (deja !== undefined) { return deja.slice(); }
  return (_memoMotsCles[cle] = _motsClesBrut(cle)).slice();
}
function _motsClesBrut(texte) {
  return normaliserTexte(texte)
    .split(/\s+/)
    .filter(function (mot) { return mot.length >= 3; })
    .map(function (mot) {
      return mot.length > 3 && mot.charAt(mot.length - 1) === "s" ? mot.slice(0, -1) : mot;
    });
}

// Deux libellés correspondent si identiques après normalisation, ou si
// tous les mots-clés du plus court se retrouvent dans le plus long
// ("client" correspond à "Relation client", mais "reparer" ne
// correspond pas à "preparer").
function correspond(a, b) {
  var na = normaliserTexte(a);
  var nb = normaliserTexte(b);
  if (na === nb) return true;
  var motsA = motsCles(a);
  var motsB = motsCles(b);
  if (motsA.length === 0 || motsB.length === 0) return false;
  var court = motsA.length <= motsB.length ? motsA : motsB;
  var long_ = motsA.length <= motsB.length ? motsB : motsA;
  return court.every(function (mot) { return long_.indexOf(mot) !== -1; });
}

/* ------------------------------------------------------------
   RAPPROCHEMENT DES COMPÉTENCES (consigne 410, 16/11/2026) : les fiches n'utilisent que 126 libellés fermés de savoir-faire et de savoir-être ;
   une personne écrit « Préparation de commandes », « Entraide », « Word et Excel ». Chaque formulation est reliée à un ou plusieurs GROUPES
   (le libellé de fiche qui dit la même chose). Deux textes se correspondent s'ils sont égaux, si l'un contient les mots de l'autre (règle d'origine),
   ou s'ils partagent un groupe. Règle de prudence : une formulation d'UN SEUL mot ne compte que si elle est écrite telle quelle ; une formulation de
   plusieurs mots compte aussi quand le texte la contient en entier. Aucune formulation connue : rien ne change (donnée absente plutôt qu'erronée).
   ------------------------------------------------------------ */
var _rapprochementCompetences = (typeof RAPPROCHEMENT_COMPETENCES !== "undefined") ? RAPPROCHEMENT_COMPETENCES
  : (typeof require === "function" ? (function () { try { return require("./rapprochementCompetences.js").RAPPROCHEMENT_COMPETENCES; } catch (e) { return {}; } })() : {});
var _rapprochementIndex = null;
var _rapprochementMemo = Object.create(null);
function _rapprochementPreparer() {
  if (_rapprochementIndex) { return; }
  var index = { exact: Object.create(null), phrases: [] };
  _rapprochementIndex = index;
  Object.keys(_rapprochementCompetences).forEach(function (groupe) {
    var g = normaliserTexte(groupe);
    function ajouterExact(texte) {
      var k = normaliserTexte(texte);
      if (!index.exact[k]) { index.exact[k] = []; }
      if (index.exact[k].indexOf(g) === -1) { index.exact[k].push(g); }
    }
    ajouterExact(groupe);
    _rapprochementCompetences[groupe].forEach(function (s) {
      ajouterExact(s);
      var n = normaliserTexte(s);
      if (n.indexOf(" ") !== -1) { index.phrases.push([" " + n + " ", g]); }
    });
  });
}
// Les groupes (libellés de fiche) dont relève une formulation ; liste vide si elle n'est reliée à rien.
function competencesProches(texte) {
  var n = normaliserTexte(texte);
  var memo = _rapprochementMemo[n];
  if (memo) { return memo; }
  _rapprochementPreparer();
  var groupes = (_rapprochementIndex.exact[n] || []).slice();
  var entoure = " " + n + " ";
  _rapprochementIndex.phrases.forEach(function (p) { if (entoure.indexOf(p[0]) !== -1 && groupes.indexOf(p[1]) === -1) { groupes.push(p[1]); } });
  if (Object.keys(_rapprochementMemo).length > 20000) { _rapprochementMemo = Object.create(null); }
  return (_rapprochementMemo[n] = groupes);
}
function correspondCompetence(a, b) {
  if (correspond(a, b)) { return true; }
  var ga = competencesProches(a);
  if (!ga.length) { return false; }
  var gb = competencesProches(b);
  for (var i = 0; i < gb.length; i++) { if (ga.indexOf(gb[i]) !== -1) { return true; } }
  return false;
}

// Compare une liste du profil avec une liste du métier.
// Le taux est calculé par rapport à la plus petite des deux listes :
// si la personne a coché 2 éléments et que les 2 correspondent,
// la catégorie est pleinement couverte.
function comparerListes(listeProfil, listeMetier) {
  var profil = Array.isArray(listeProfil) ? listeProfil : [];
  var metier = Array.isArray(listeMetier) ? listeMetier : [];
  if (profil.length === 0 || metier.length === 0) {
    return { taux: 0, correspondances: [], vide: profil.length === 0 };
  }
  var correspondances = metier.filter(function (itemMetier) {
    return profil.some(function (itemProfil) { return correspond(itemProfil, itemMetier); });
  });
  var referentiel = Math.min(metier.length, profil.length);
  return {
    taux: Math.min(correspondances.length / referentiel, 1),
    correspondances: correspondances,
    vide: false
  };
}

/* ------------------------------------------------------------
   NOUVELLE FAÇON DE CLASSER (consigne 263, chantier « pertinence des suggestions », 13/11/2026 ; maquettes
   docs/maquettes/maquette-pertinence-*.html ; analyse : docs/CHANTIER_IMPORT_ROME_BASE_UNIQUE_2026-11-12.md sections 24 à 29).
   - Rareté : un choix présent dans peu de métiers (« conduire ») compte plus qu'un choix présent partout (« organiser »).
   - Rang : un choix placé en tête de la liste d'un métier compte plus qu'un choix perdu dans une longue liste.
   - Précision : la part de la liste du métier que la personne couvre.
   - Niveau : si le diplôme de la personne ET le niveau d'accès du métier sont connus, un métier qui demande plus de diplôme descend
     (jamais retiré, jamais de message). Sans diplôme saisi, la personne compte comme « sans diplôme exigé ».
   - Expérience : un métier du même domaine que ce que la personne a déjà exercé monte, et son expérience réduit l'écart de diplôme.
   Les champs niveauPersonne et experience du profil sont facultatifs : sans eux (module Découverte, recherche), rien ne change.
   ------------------------------------------------------------ */

var _niveauxAccesRome = (typeof METIERS_ROME_NIVEAUX !== 'undefined')
  ? METIERS_ROME_NIVEAUX
  : (typeof require === 'function'
    ? (function () { try { return require('./metiersRome.js').METIERS_ROME_NIVEAUX || {}; } catch (e) { return {}; } })()
    : {});

// Niveaux lus sur MétierScope pour les codes dont le ROME ne donne rien (data/niveauxAccesVerifies.js, généré). Le niveau du ROME passe toujours avant.
var _niveauxAccesVerifies = (typeof METIERS_ROME_NIVEAUX_VERIFIES !== 'undefined')
  ? METIERS_ROME_NIVEAUX_VERIFIES
  : (typeof require === 'function'
    ? (function () { try { return require('./niveauxAccesVerifies.js').METIERS_ROME_NIVEAUX_VERIFIES || {}; } catch (e) { return {}; } })()
    : {});

// Niveau d'accès d'un métier (2 sans diplôme, 3 CAP/BEP, 4 Bac, 5 Bac+2, 6 Bac+3, 7 Bac+5, 8 doctorat) ; null = non précisé.
// Consigne 1159 : les niveaux relus sur le texte officiel entier passent avant tous les autres.
var _niveauxAccesRelus = (typeof METIERS_ROME_NIVEAUX_RELUS !== 'undefined') ? METIERS_ROME_NIVEAUX_RELUS
  : (typeof require === 'function' ? (function () { try { return require('./niveauxAccesVerifies.js').METIERS_ROME_NIVEAUX_RELUS || {}; } catch (e) { return {}; } })() : {});

// Consigne 1181 : le texte officiel n’impose aucun niveau et cite le Bac + 5 comme une voie parmi d’autres (Professeur à
// domicile) : « Niveau d’accès non précisé » plutôt qu’un niveau plus exigeant que la fiche.
var _niveauxAccesNonFixes = { K2122: true };

function niveauAccesMetier(metier) {
  if (metier && _niveauxAccesNonFixes[metier.rome]) { return null; }
  var n = metier && metier.rome ? _niveauxAccesRelus[metier.rome] : undefined;
  if (typeof n !== "number" && metier && metier.rome) { n = _niveauxAccesRome[metier.rome]; }
  if (typeof n !== "number" && metier && metier.rome) { n = _niveauxAccesVerifies[metier.rome]; }
  return typeof n === "number" ? n : null;
}

// Niveau d'une formation saisie (niveauRNCP, sinon le libellé « Bac +2 », « Niveau 5 », « Sans diplôme »...) ; null = la formation ne le dit pas.
function niveauDUneFormation(f) {
  if (f && typeof f.niveauRNCP === "number" && f.niveauRNCP >= 1) { return f.niveauRNCP; }
  if (!f) { return null; }
  var l = normaliserTexte(f.niveau || "");
  var m = l.match(/niveau\s*(\d)/);
  if (m) { return parseInt(m[1], 10); }
  if (/bac\s*\+\s*5|master|ingenieur|doctorat/.test(l)) { return 7; }
  if (/bac\s*\+\s*[34]|licence|bachelor/.test(l)) { return 6; }
  if (/bac\s*\+\s*2|bts|dut/.test(l)) { return 5; }
  if (/\bbac\b|baccalaureat/.test(l)) { return 4; }
  if (/cap|bep/.test(l)) { return 3; }
  if (/sans diplome/.test(l)) { return 2; }
  return null;
}

// Niveau de la personne d'après ses formations saisies. 2 si rien n'est saisi.
function niveauPersonneDepuisFormations(formations) {
  return niveauConnuDepuisFormations(formations) || 2;
}

// Le même niveau, mais null quand aucune formation ne l'indique : l'application pose alors la question au lieu de supposer.
function niveauConnuDepuisFormations(formations) {
  var meilleur = null;
  (Array.isArray(formations) ? formations : []).forEach(function (f) {
    var n = niveauDUneFormation(f);
    if (n !== null && (meilleur === null || n > meilleur)) { meilleur = n; }
  });
  return meilleur === null ? null : Math.min(Math.max(meilleur, 2), 8);
}

// Intitulé de poste retrouvé dans le répertoire élargi du ROME (13 800 intitulés, chargé à la demande par l'application) : égalité exacte, ou intitulé du ROME (8 lettres au moins)
// contenu en entier dans le poste saisi (le plus long l'emporte). Sans répertoire chargé, rien n'est deviné. Retourne { code, secteur } ou null.
var _repertoireNormalise = null;
function _intituleDuRepertoire(poste) {
  if (typeof REPERTOIRE_ROME === 'undefined' || !REPERTOIRE_ROME || !REPERTOIRE_ROME.metiers) { return null; }
  if (!_repertoireNormalise || _repertoireNormalise.source !== REPERTOIRE_ROME) {
    _repertoireNormalise = { source: REPERTOIRE_ROME, liste: REPERTOIRE_ROME.metiers.map(function (l) { return { nom: normaliserTexte(l[0]), code: l[1], dom: l[2] }; }).filter(function (x) { return x.nom.length >= 5; }) };
  }
  var meilleur = null;
  _repertoireNormalise.liste.forEach(function (x) {
    var ok = x.nom === poste || (x.nom.length >= 8 && poste.indexOf(x.nom) !== -1);
    if (ok && (!meilleur || x.nom.length > meilleur.nom.length)) { meilleur = x; }
  });
  return meilleur ? { code: meilleur.code, secteur: REPERTOIRE_ROME.domaines[meilleur.dom] || '' } : null;
}

// La fiche d'un poste saisi, au masculin comme au féminin (« Hôtesse de caisse », « Assistante maternelle ») : d'abord le même nom ; sinon le nom de fiche
// le plus précis contenu dans le poste (« Aide-soignante en EHPAD ») ; sinon le plus proche des noms qui contiennent le poste. Jamais un nom voisin avant le nom exact
// (« Maçon » était lu « Maçon du paysage », correction du 25/12/2026).
/* ------------------------------------------------------------
   INTITULÉS DE TOUS LES JOURS (consignes 1089 et 1106). Ce que la personne écrit n'est pas toujours le nom d'un métier. Clés en minuscules, sans accent.
   - une chaîne : le métier, sans doute possible (il compte comme exercé) ;
   - { metier, aussi } : ce métier compte comme exercé, et les domaines des autres comptent aussi ;
   - une liste : plusieurs métiers possibles, leurs domaines comptent, aucun n'est présenté comme exercé.
   Une clé d'un seul mot ne vaut que seule ; une clé de plusieurs mots vaut aussi quand la suite la complète, la plus longue d'abord.
   Jamais une équivalence douteuse. La recherche de métiers de l'application lit la même table.
   ------------------------------------------------------------ */
var _MENAGE = { metier: "Agent d'entretien", aussi: ['Employé de ménage à domicile'] };
var _AESH = "Accompagnant d'élèves en situation de handicap (AESH)";
var INTITULES_COURANTS = {
  'femme de menage': _MENAGE, 'homme de menage': _MENAGE, 'agent de menage': _MENAGE, 'menagere': _MENAGE,
  'aide menagere': 'Employé de ménage à domicile',
  // Consigne du 29/12/2026 : « Garde d'enfants » seul, « ASH en EHPAD » et « AVS » (auxiliaire de vie sociale ou scolaire : les deux domaines, sans choisir).
  "garde d'enfants": "Garde d'enfants à domicile", 'garde d enfants': "Garde d'enfants à domicile", 'garde enfants': "Garde d'enfants à domicile",
  'ash en': 'Agent de service hospitalier (ASH)', 'ash a': 'Agent de service hospitalier (ASH)',
  'avs': ['Assistant de vie aux familles (ADVF)', _AESH],
  'vendanges': 'Cueilleur de fruits', 'saisonnier vendanges': 'Cueilleur de fruits',
  'agent de creche': 'Auxiliaire petite enfance', 'mise en rayon': 'Employé libre-service',
  'surveillant de college': 'Surveillant en milieu scolaire', 'surveillante de college': 'Surveillant en milieu scolaire',
  'surveillant de lycee': 'Surveillant en milieu scolaire', 'surveillante de lycee': 'Surveillant en milieu scolaire',
  'nounou': "Garde d'enfants à domicile", "gardienne d'enfants": "Garde d'enfants à domicile", 'gardienne d enfants': "Garde d'enfants à domicile",
  'auxiliaire de vie': 'Assistant de vie aux familles (ADVF)', 'auxiliaire de vie scolaire': _AESH,
  "auxiliaire de vie aupres d'enfants": "Auxiliaire de vie sociale auprès d'enfants",
  'aesh': _AESH, 'atsem': 'Agent territorial spécialisé des écoles maternelles (ATSEM)',
  'ash': 'Agent de service hospitalier (ASH)', 'agent de service hospitalier': 'Agent de service hospitalier (ASH)',
  'els': 'Employé libre-service', 'agent de quai': 'Manutentionnaire / Agent de quai',
  'conditionneur': 'Agent de conditionnement', 'conditionneuse': 'Agent de conditionnement',
  'vendeur en boulangerie': 'Vendeur en alimentation', 'vendeuse en boulangerie': 'Vendeur en alimentation',
  'employe de boulangerie': 'Vendeur en alimentation', 'employee de boulangerie': 'Vendeur en alimentation',
  'vendeur pret a porter': 'Vendeur en prêt-à-porter', 'vendeuse pret a porter': 'Vendeur en prêt-à-porter', 'vendeuse en pret a porter': 'Vendeur en prêt-à-porter',
  'plongeur': 'Plongeur en restauration', 'plongeuse': 'Plongeur en restauration',
  'cantiniere': 'Employé de restauration collective', 'cantinier': 'Employé de restauration collective', 'agent de cantine': 'Employé de restauration collective',
  'equipier polyvalent': 'Employé polyvalent de restauration', 'equipiere polyvalente': 'Employé polyvalent de restauration',
  'mecanicien auto': 'Mécanicien automobile', 'mecanicienne auto': 'Mécanicien automobile',
  'agent des espaces verts': "Agent d'entretien des espaces verts", 'paysagiste': 'Ouvrier paysagiste / Jardinier',
  'vendeur': ['Vendeur en alimentation', 'Vendeur en prêt-à-porter'], 'vendeuse': ['Vendeur en alimentation', 'Vendeur en prêt-à-porter'],
  'mecanicien': ['Mécanicien automobile', 'Mécanicien de maintenance industrielle'], 'mecanicienne': ['Mécanicien automobile', 'Mécanicien de maintenance industrielle'],
  'agent de service': ['Agent de service hospitalier (ASH)', "Agent d'entretien"],
  'agent de proprete': ["Agent d'entretien", 'Agent de propreté urbaine'],
  'surveillant': ['Surveillant en milieu scolaire', 'Agent de sécurité'], 'surveillante': ['Surveillant en milieu scolaire', 'Agent de sécurité'],
  'avs': [_AESH, 'Assistant de vie aux familles (ADVF)'],
  'concierge': ["Gardien d'immeuble", "Concierge d'hôtel"],
  'ouvrier du batiment': ['Maçon', 'Peintre en bâtiment']
};
function _sansApostropheCourbe(t) { return String(t).replace(/’/g, "'"); }
// L'entrée de la table pour un intitulé : { metier: nom ou null, aussi: [noms] }, ou null.
function intituleCourant(intitule) {
  var formes = [normaliserTexte(intitule || ''), _nomMetierAuMasculin(intitule || '')].map(function (f) { return _sansApostropheCourbe(f).trim(); });
  var cles = Object.keys(INTITULES_COURANTS).sort(function (a, b) { return b.length - a.length; });
  for (var i = 0; i < formes.length; i++) {
    for (var j = 0; j < cles.length; j++) {
      var c = cles[j];
      if (formes[i] === c || (c.indexOf(' ') !== -1 && formes[i].indexOf(c + ' ') === 0)) {
        var v = INTITULES_COURANTS[c];
        if (typeof v === 'string') { return { metier: v, aussi: [] }; }
        return Array.isArray(v) ? { metier: null, aussi: v } : v;
      }
    }
  }
  return null;
}

function _ficheDuPoste(intitule, surSeulement) {
  var poste = normaliserTexte(intitule || ""), masculin = _nomMetierAuMasculin(intitule || "");
  var exacte = _metierParNomExact(poste) || _metierParNomExact(masculin);
  if (exacte && exacte.rome) { return exacte; }
  var courant = intituleCourant(intitule);
  if (courant) { return courant.metier ? _metierParNomExact(normaliserTexte(courant.metier)) : null; }
  // Le même nom dans la liste officielle des intitulés (chargée à la demande) : « Caissière » est une caissière de magasin, pas « Caissier de l'emballage industriel ».
  var officielle = ficheParCodeRome(_codeRomeAppellationExacte(intitule || ""));
  if (officielle && officielle.rome) { return officielle; }
  // Rapprochement par mots entiers seulement (« Secrétaire » n'est pas « Télésecrétaire »).
  var formes = masculin === poste ? [poste] : [poste, masculin];
  var precise = null, proches = [];
  var contient = function (grand, petit) { return (" " + grand + " ").indexOf(" " + petit + " ") !== -1 || (" " + grand + " ").indexOf(" " + petit + "-") !== -1; };
  baseMetiers.forEach(function (m) {
    if (!m.rome) { return; }
    var nom = normaliserTexte(m.nom);
    if (nom.length < 5) { return; }
    formes.forEach(function (p) {
      if (contient(p, nom) && (!precise || nom.length > normaliserTexte(precise.nom).length)) { precise = m; }
      if (contient(nom, p)) { proches.push(m); }
    });
  });
  if (precise || surSeulement) { return precise; }
  // Le plus proche des noms qui contiennent le poste, seulement si presque tous sont de la même grande famille (« Vendeur ») : un intitulé partagé
  // par des métiers sans rapport (« Agent de service » : hôpital ou navire) ne désigne rien.
  var familles = {}, forte = "";
  proches.forEach(function (m) { var f = m.rome.charAt(0); familles[f] = (familles[f] || 0) + 1; if (!forte || familles[f] > familles[forte]) { forte = f; } });
  if (!forte || familles[forte] < proches.length * 0.8) { return null; }
  return proches.filter(function (m) { return m.rome.charAt(0) === forte; }).sort(function (a, b) { return a.nom.length - b.nom.length; })[0];
}

// Les métiers déjà exercés, reconnus sans doute possible (même nom, intitulé officiel, ou nom de fiche contenu dans le poste) : le plus récent d'abord, sans doublon.
// Sert à les proposer en premier sur « Mon projet » (consigne 1089) : un simple nom voisin (« Vendeuse » pour « Vendeur ambulant ») n'y suffit pas.
function fichesExercees(experiences) {
  var fin = function (e) { var a = parseInt((String((e && e.dateFin) || "").match(/(19|20)\d{2}/) || [""])[0], 10); return a || 9999; };
  var liste = (Array.isArray(experiences) ? experiences : []).filter(function (e) { return e && e.poste; });
  var rangs = liste.map(function (e, i) { return { e: e, i: i }; }).sort(function (a, b) { return (fin(b.e) - fin(a.e)) || (a.i - b.i); });
  var vues = [];
  rangs.forEach(function (x) {
    var fiche = _ficheDuPoste(x.e.poste, true);
    if (fiche && vues.indexOf(fiche) === -1) { vues.push(fiche); }
  });
  return vues;
}

// Ce que les expériences de la personne disent de ses domaines : codes du ROME des métiers reconnus dans les intitulés de poste,
// domaines (3 premiers caractères du code), secteurs et nombre d'années. Un poste est reconnu quand son intitulé est un nom de fiche
// ou le contient, ou est contenu dans un nom de fiche (5 lettres au moins) : jamais de devinette plus large.
function experienceDepuisPostes(experiences, anneeCourante) {
  var liste = Array.isArray(experiences) ? experiences : [];
  var annee = anneeCourante || new Date().getFullYear();
  var codes = [], domaines = [], secteurs = [], annees = 0, nommes = [];
  liste.forEach(function (e) {
    if (!e) { return; }
    var debut = parseInt(String(e.dateDebut || "").slice(0, 4), 10);
    var fin = e.dateFin ? parseInt(String(e.dateFin).slice(0, 4), 10) : annee;
    if (debut && fin >= debut) { annees += Math.min(fin - debut, 40); }
    var poste = normaliserTexte(e.poste || "");
    // Les domaines des autres métiers possibles d'un intitulé courant (« Vendeuse ») comptent, sans le présenter comme exercé.
    var courant = intituleCourant(e.poste);
    if (courant) {
      courant.aussi.forEach(function (nom) {
        var f = _metierParNomExact(normaliserTexte(nom));
        if (f && f.rome && domaines.indexOf(f.rome.slice(0, 3)) === -1) { domaines.push(f.rome.slice(0, 3)); }
        if (f && f.rome && nommes.indexOf(f.rome) === -1) { nommes.push(f.rome); }
      });
      if (!courant.metier) { return; }
    } else if (poste.length < 5) { return; }
    var meilleur = _ficheDuPoste(e.poste);
    if (meilleur) {
      if (codes.indexOf(meilleur.rome) === -1) { codes.push(meilleur.rome); }
      var d = meilleur.rome.slice(0, 3);
      if (domaines.indexOf(d) === -1) { domaines.push(d); }
      if (meilleur.secteur && secteurs.indexOf(meilleur.secteur) === -1) { secteurs.push(meilleur.secteur); }
    } else {
      // Poste absent des noms de fiches : on cherche son intitulé parmi les 13 800 du ROME (leur code donne le domaine et le secteur)
      var r = _intituleDuRepertoire(poste);
      if (r) {
        if (codes.indexOf(r.code) === -1) { codes.push(r.code); }
        var d2 = r.code.slice(0, 3);
        if (domaines.indexOf(d2) === -1) { domaines.push(d2); }
        var f2 = ficheParCodeRome(r.code);
        var s2 = (f2 && f2.secteur) || r.secteur;
        if (s2 && secteurs.indexOf(s2) === -1) { secteurs.push(s2); }
      }
    }
  });
  return { codes: codes, domaines: domaines, secteurs: secteurs, annees: annees, nommes: nommes };
}

// Fréquence de chaque choix dans la base (calculée une fois) : sert à la rareté.
var _frequencesBase = null;
var _CATEGORIES_RARETE = ["activites", "actions", "savoirFaire", "savoirEtre", "savoirs"];
function _frequencesDeLaBase() {
  if (_frequencesBase && _frequencesBase.taille === baseMetiers.length) { return _frequencesBase; }
  var f = { taille: baseMetiers.length };
  _CATEGORIES_RARETE.forEach(function (cat) {
    f[cat] = Object.create(null);
    baseMetiers.forEach(function (m) {
      var vus = {};
      (m[cat] || []).forEach(function (x) { if (!vus[x]) { vus[x] = true; f[cat][x] = (f[cat][x] || 0) + 1; } });
    });
  });
  _frequencesBase = f;
  return f;
}
// Rareté d'une compétence écrite librement (consigne 410, 16/11/2026) : une formulation de CV n'est pas un libellé de fiche, donc absente du comptage (0 fiche) :
// elle pesait comme un élément introuvable ailleurs (le plus rare possible) et écrasait les vrais libellés. On lui donne la fréquence du libellé de fiche auquel
// elle correspond (le plus fréquent s'il y en a plusieurs, par prudence) ; sans libellé reconnu, une fréquence moyenne (ni rare ni banale).
function _frequenceCompetenceLibre(cat, item, f) {
  if (!f._libres) { f._libres = Object.create(null); }
  var cle = cat + "|" + item;
  if (cle in f._libres) { return f._libres[cle]; }
  var libelles = Object.keys(f[cat]);
  var max = 0, trouve = false;
  libelles.forEach(function (l) {
    if (correspondCompetence(item, l)) { trouve = true; if (f[cat][l] > max) { max = f[cat][l]; } }
  });
  if (!trouve) {
    var valeurs = libelles.map(function (l) { return f[cat][l]; }).sort(function (x, y) { return x - y; });
    max = valeurs.length ? valeurs[valeurs.length >> 1] : 0;
  }
  return (f._libres[cle] = max);
}
function _raretePoids(cat, item) {
  var f = _frequencesDeLaBase();
  var n = f[cat][item];
  if (n === undefined && (cat === "savoirFaire" || cat === "savoirEtre")) { n = _frequenceCompetenceLibre(cat, item, f); }
  return Math.log((f.taille + 1) / ((n || 0) + 1));
}

/* ------------------------------------------------------------
   COMPÉTENCES ÉCRITES SUR LE CV (consigne 1089, 25/12/2026) : beaucoup de fiches sont courtes. Ce que la personne a écrit est aussi comparé aux tâches officielles
   principales du métier (data/motsTaches.js et data/tachesMetiers.js), et le classement garde la meilleure des deux lectures. Rien ne change sans CV.
   ------------------------------------------------------------ */
var _motsTaches = (typeof MOTS_TACHES !== 'undefined') ? MOTS_TACHES
  : (typeof require === 'function' ? (function () { try { return require('./motsTaches.js').MOTS_TACHES; } catch (e) { return {}; } })() : {});
var _motsReserves = (typeof MOTS_TACHES_RESERVES !== 'undefined') ? MOTS_TACHES_RESERVES
  : (typeof require === 'function' ? (function () { try { return require('./motsTaches.js').MOTS_TACHES_RESERVES || []; } catch (e) { return []; } })() : []);
var _tachesMetiers = (typeof TACHES_METIERS !== 'undefined') ? TACHES_METIERS
  : (typeof require === 'function' ? (function () { try { return require('./tachesMetiers.js').TACHES_METIERS; } catch (e) { return { taches: [], parCode: {} }; } })() : { taches: [], parCode: {} });
var _motsTachesPrets = null;
var _tachesMemo = Object.create(null);
function _entoure(texte) { return ' ' + normaliserTexte(texte).replace(/[^a-z0-9']+/g, ' ').trim() + ' '; }
// Les tâches officielles dont parle un texte de CV (mots entiers). Avec le code du métier comparé, les mots réservés à un domaine ne valent que là.
function tachesDuTexte(texte, code) {
  var generales = _tachesGenerales(texte);
  var dit = _entoure(texte);
  var reservees = _motsReserves.filter(function (r) {
    return (!code || r.domaines.indexOf(String(code).slice(0, 3)) !== -1) && generales.indexOf(r.tache) === -1 && r.mots.some(function (m) { return dit.indexOf(_entoure(m)) !== -1; });
  }).map(function (r) { return r.tache; });
  return reservees.length ? generales.concat(reservees) : generales;
}
function _tachesGenerales(texte) {
  var cle = String(texte);
  if (_tachesMemo[cle]) { return _tachesMemo[cle]; }
  if (!_motsTachesPrets) { _motsTachesPrets = Object.keys(_motsTaches).map(function (t) { return { tache: t, mots: _motsTaches[t].map(_entoure) }; }); }
  var dit = _entoure(texte);
  return (_tachesMemo[cle] = _motsTachesPrets.filter(function (x) { return x.mots.some(function (m) { return dit.indexOf(m) !== -1; }); }).map(function (x) { return x.tache; }));
}
// « Encaisser les achats » n'est pas la compétence « Achats » (acheter) : le mot est retiré avant la comparaison.
function _sansMotsTrompeurs(texte) { return String(texte).replace(/\b(encaiss\S*|enregistr\S*|emball\S*)( des| les)? achats\b/i, '$1'); }
// Les compétences écrites sur le CV, comparées aux huit premières tâches officielles du métier (même calcul que pour une liste de la fiche).
var NB_TACHES_COMPAREES = 8;
function comparerAuxTaches(cat, profil, fiche) {
  var taches = fiche && fiche.rome ? _tachesMetiers.parCode[fiche.rome] : null;
  var vide = { taux: 0, taches: [], trouvees: [] };
  if (!taches || !Array.isArray(profil) || !profil.length) { return vide; }
  var poids = profil.map(function (x) { return _raretePoids(cat, x); });
  var gain = 0, trouvees = [], libelles = [];
  profil.forEach(function (item, k) {
    var dites = tachesDuTexte(item, fiche.rome);
    for (var j = 0; dites.length && j < taches.length; j++) {
      var libelle = _tachesMetiers.taches[taches[j][0]];
      if (dites.indexOf(libelle) !== -1) {
        gain += poids[k] / (1 + 0.35 * taches[j][1]);
        trouvees.push(item);
        if (libelles.indexOf(libelle) === -1) { libelles.push(libelle); }
        return;
      }
    }
  });
  var tries = poids.slice().sort(function (a, b) { return b - a; }).slice(0, Math.min(profil.length, NB_TACHES_COMPAREES));
  var meilleur = tries.reduce(function (t, x, j) { return t + x / (1 + 0.35 * j); }, 0);
  var couverture = meilleur > 0 ? Math.min(1, gain / meilleur) : 0;
  return { taux: 0.6 * couverture + 0.4 * Math.min(1, (trouvees.length / NB_TACHES_COMPAREES) * 2), taches: libelles, trouvees: trouvees };
}

/* Consigne 1107 : « pourquoi » ce métier, avec les mots de la personne. Les mêmes comparaisons que le classement, rangées par ce que le métier fait ou demande.
   Retourne { lignes: [{ cat, quoi, dits }], qualites: [...], lieux: [identifiants choisis], domaine } ; cat = 'tache', 'actions', 'activites', 'savoirs' ou 'savoirFaire'.
   « dits » sont les mots ou les choix de la personne ; chacun n'apparaît qu'une fois. Les lignes précises passent avant les lignes générales. */
function raisonsDuMetier(profil, fiche) {
  var taches = [], precis = [], generaux = [], qualites = [], lieux = [], vus = Object.create(null);
  function ajouter(liste, cat, quoi, dit) {
    var l = liste.filter(function (x) { return x.cat === cat && x.quoi === quoi; })[0];
    if (!l) { l = { cat: cat, quoi: quoi, dits: [] }; liste.push(l); }
    if (l.dits.indexOf(dit) === -1) { l.dits.push(dit); }
  }
  if (!profil || !fiche) { return { lignes: [], qualites: [], lieux: [], domaine: false }; }
  var duMetier = fiche.rome ? _tachesMetiers.parCode[fiche.rome] || [] : [];
  (profil.savoirFaire || []).forEach(function (dit) {
    var dites = tachesDuTexte(dit, fiche.rome);
    for (var j = 0; dites.length && j < duMetier.length; j++) {
      var libelle = _tachesMetiers.taches[duMetier[j][0]];
      if (dites.indexOf(libelle) !== -1) { ajouter(taches, 'tache', libelle, dit); vus[dit] = true; return; }
    }
  });
  [fiche, fiche.signatureRome].forEach(function (l) {
    if (!l) { return; }
    ['actions', 'activites', 'savoirs', 'savoirFaire', 'savoirEtre'].forEach(function (cat) {
      (comparerListesPonderees(cat, profil[cat], l[cat]).accords || []).forEach(function (a) {
        if (vus[a.dit]) { return; }
        vus[a.dit] = true;
        if (cat === 'savoirEtre') { ajouter(qualites, cat, a.libelle, a.dit); }
        else if (cat === 'actions' || cat === 'activites' || libellePrecis(cat, a.libelle)) { ajouter(precis, cat, a.libelle, a.dit); }
        else { ajouter(generaux, cat, a.libelle, a.dit); }
      });
    });
    (profil.environnement || []).forEach(function (e) {
      if (lieux.indexOf(e) === -1 && (l.environnement || []).some(function (m) { return correspond(e, m); })) { lieux.push(e); }
    });
  });
  var exp = profil.experience;
  return { lignes: taches.concat(precis, generaux), qualites: qualites, lieux: lieux,
    domaine: !!(exp && exp.domaines && fiche.rome && exp.domaines.indexOf(fiche.rome.slice(0, 3)) !== -1) };
}

// Compare une liste du profil à celle du métier avec rareté, rang et précision. Retourne { taux, correspondances, vide }.
function comparerListesPonderees(cat, listeProfil, listeMetier) {
  // Compétences : les formulations courantes d'un CV sont reliées aux libellés des fiches (consigne 410, data/rapprochementCompetences.js).
  var correspond_ = (cat === "savoirFaire" || cat === "savoirEtre") ? correspondCompetence : correspond;
  var profil = Array.isArray(listeProfil) ? listeProfil : [];
  var metier = Array.isArray(listeMetier) ? listeMetier : [];
  if (profil.length === 0) { return { taux: 0, correspondances: [], vide: true, nonTrouves: 0 }; }
  if (metier.length === 0) { return { taux: 0, correspondances: [], vide: false, nonTrouves: 0 }; }   // une fiche muette sur ce point ne permet pas de juger : aucun contresens
  var poids = profil.map(function (x) { return _raretePoids(cat, x); });
  var gain = 0, trouves = 0, correspondances = [], nonReconnus = 0, nonLus = [], accords = [];
  profil.forEach(function (brut, k) {
    var item = correspond_ === correspondCompetence ? _sansMotsTrompeurs(brut) : brut;
    var trouve = false;
    for (var i = 0; i < metier.length; i++) {
      if (correspond_(item, metier[i])) {
        gain += poids[k] / (1 + 0.35 * i);
        trouves++;
        trouve = true;
        if (correspondances.indexOf(metier[i]) === -1) { correspondances.push(metier[i]); }
        accords.push({ dit: brut, libelle: metier[i] });
        break;
      }
    }
    if (!trouve) { nonLus.push(brut); }
    // Un élément ABSENT de la fiche n'est un contresens sûr que si sa formulation est reliée à un libellé de fiche (vocabulaire fermé) : sinon, on ne peut pas juger.
    if (!trouve && correspond_ === correspondCompetence && competencesProches(item).length > 0) { nonReconnus++; }
  });
  // Meilleur gain possible : les choix les plus rares placés en tête, sur autant de places que la liste du métier en offre.
  var tries = poids.slice().sort(function (a, b) { return b - a; }).slice(0, Math.min(profil.length, metier.length));
  var meilleur = tries.reduce(function (s, p, j) { return s + p / (1 + 0.35 * j); }, 0);
  var couverture = meilleur > 0 ? Math.min(1, gain / meilleur) : 0;
  var precision = Math.min(1, (trouves / metier.length) * 2);
  return { taux: 0.6 * couverture + 0.4 * precision, correspondances: correspondances, vide: false, nonTrouves: profil.length - trouves, nonTrouvesReconnus: nonReconnus, nonLus: nonLus, accords: accords };
}

// Consigne 1148 : la famille D12 du ROME mêle la vente et les soins du corps. La même famille ne suffit pas pour passer de l'une aux autres
// (un vendeur en prêt-à-porter se voyait proposer « Prothésiste ongulaire ») ; des compétences en commun, elles, comptent toujours.
function _autreCoteDeD12(metier, secteurs) {
  if (!secteurs || !secteurs.length || String(metier.rome || '').slice(0, 3) !== 'D12') { return false; }
  var soins = 'Coiffure et esthétique';
  return metier.secteur === soins ? secteurs.indexOf(soins) === -1 : secteurs.every(function (s) { return s === soins; });
}

var _FACTEUR_ECART_NIVEAU = [1, 0.92, 0.78, 0.6, 0.45];
function _facteurNiveauEtExperience(profil, metier) {
  var facteur = 1;
  var exp = profil.experience;
  var memeDomaine = !!(exp && metier.rome && exp.domaines && exp.domaines.indexOf(metier.rome.slice(0, 3)) !== -1) && !_autreCoteDeD12(metier, exp.secteurs);
  var rp = typeof profil.niveauPersonne === "number" ? profil.niveauPersonne : null;
  var rm = niveauAccesMetier(metier);
  if (rp !== null && rm !== null) {
    var ecart = rm - rp;
    if (ecart > 0 && memeDomaine) { ecart -= (exp.annees >= 5 ? 2 : (exp.annees >= 2 ? 1 : 0)); }
    if (ecart > 0) { facteur *= _FACTEUR_ECART_NIVEAU[Math.min(4, ecart)]; }
    // Peu de diplôme et peu d'expérience : un métier accessible sans diplôme ou avec un CAP passe un peu devant.
    else if (rp <= 3 && rm <= 3 && (!exp || exp.annees < 1)) { facteur *= 1.05; }
  }
  if (exp && metier.rome) {
    var echelle = exp.annees >= 3 ? 1.3 : (exp.annees >= 1 ? 1 : 0.5);
    var bonus = 0;
    if (exp.codes && exp.codes.indexOf(metier.rome) !== -1) { bonus = 0.12; }
    else if (memeDomaine) { bonus = 0.08; }
    else if (exp.secteurs && metier.secteur && exp.secteurs.indexOf(metier.secteur) !== -1) { bonus = 0.04; }
    facteur *= 1 + bonus * echelle;
  }
  return facteur;
}

// Une fiche peut porter DEUX signatures de choix : ses listes d'origine et celles que le générateur déduit du ROME pour le même code (metier.signatureRome).
// Une personne ne coche pas toujours comme l'une ou l'autre : le classement garde la meilleure des deux (mesuré le 13/11/2026 : fusionner les deux listes en une seule
// faisait perdre 40 % des personnes qui cochent comme le ROME). Les 1 790 autres fiches n'ont qu'une signature.
function _brutPourListes(profil, l, fiche) {
  var points = 0;
  var poidsUtilise = 0;
  var raisons = [];
  // Ce qui se recoupe, par catégorie (identifiants et libellés de la fiche) : sert à EXPLIQUER le classement à la personne (panneau « Proche de votre profil »).
  var communes = { activites: [], actions: [], savoirFaire: [], savoirEtre: [], savoirs: [], environnement: [], taches: [] };
  var contresens = 0;   // éléments indiqués par la personne qui ne figurent pas dans la fiche (consigne 410)
  // Consigne 1105 : ce que la personne fait et que ce métier demande (« faire »), et avec qui ou quoi (« avec »). Sert à metiersProposes.
  // « faire » et « points » : les mots précis de la personne, et ce qu'ils rejoignent du côté du métier. « gestes » et « touches » : la même chose, mots généraux compris
  // (les « avec qui » n'y entrent pas). Deux formulations qui rejoignent la même chose ne font qu'un point.
  var preuves = { faire: [], avec: [], points: [], gestes: [], touches: [] };
  function prouver(liste, dit) { if (liste.indexOf(dit) === -1) { liste.push(dit); } }
  function prouverLesAccords(resultat, cat, liste, precisSeulement) {
    (resultat.accords || []).forEach(function (a) {
      if (cat !== 'activites') { prouver(preuves.gestes, a.dit); prouver(preuves.touches, cat + ':' + a.libelle); }
      if (!precisSeulement || libellePrecis(cat, a.libelle)) { prouver(liste, a.dit); prouver(preuves.points, cat + ':' + a.libelle); }
    });
  }

  function ajouter(resultat, poids, formatRaison, cle, compter) {
    if (!resultat.vide) {
      points += resultat.taux * poids;
      poidsUtilise += poids;
      if (compter) { contresens += (compter === "reconnus" ? resultat.nonTrouvesReconnus : resultat.nonTrouves) || 0; }
      // Une catégorie peut être alimentée deux fois (compétences du CV, puis compétences déduites des choix) : on fusionne sans doublon.
      resultat.correspondances.forEach(function (c) {
        if (communes[cle].indexOf(c) === -1) { communes[cle].push(c); raisons.push(formatRaison(c)); }
      });
    }
  }

  var avecQui = comparerListesPonderees("activites", profil.activites, l.activites);
  var gestes = comparerListesPonderees("actions", profil.actions, l.actions);
  var connaissances = comparerListesPonderees("savoirs", profil.savoirs, l.savoirs);
  prouverLesAccords(avecQui, "activites", preuves.avec, true);
  prouverLesAccords(gestes, "actions", preuves.faire, false);
  prouverLesAccords(connaissances, "savoirs", preuves.faire, true);
  ajouter(avecQui, PONDERATION.activites,
    function (c) { return "Vous vous verriez travailler " + libelleActivite(c); }, "activites", true);
  ajouter(gestes, PONDERATION.actions,
    function (c) { return "Vous aimez " + (LIBELLES_RAISON_ACTION[c] || normaliserTexte(c)); }, "actions", true);
  var direct = comparerListesPonderees("savoirFaire", profil.savoirFaire, l.savoirFaire);
  var parTaches = fiche ? comparerAuxTaches("savoirFaire", profil.savoirFaire, fiche) : null;
  prouverLesAccords(direct, "savoirFaire", preuves.faire, true);
  if (parTaches) {
    parTaches.trouvees.forEach(function (dit) { prouver(preuves.faire, dit); prouver(preuves.gestes, dit); });
    parTaches.taches.forEach(function (t) { prouver(preuves.points, 'tache:' + t); prouver(preuves.touches, 'tache:' + t); });
  }
  if (parTaches && parTaches.trouvees.length) {
    // La meilleure des deux lectures ; un texte retrouvé dans une tâche n'est pas un contresens.
    direct.nonTrouvesReconnus = (direct.nonLus || []).filter(function (x) { return parTaches.trouvees.indexOf(x) === -1 && competencesProches(x).length > 0; }).length;
    direct.taux = Math.max(direct.taux, parTaches.taux);
    parTaches.taches.forEach(function (t) { if (communes.taches.indexOf(t) === -1) { communes.taches.push(t); raisons.push("Tâche de ce métier : " + t); } });
  }
  ajouter(direct, PONDERATION.savoirFaire,
    function (c) { return "Savoir-faire en commun : " + c; }, "savoirFaire", "reconnus");
  ajouter(comparerListesPonderees("savoirEtre", profil.savoirEtre, l.savoirEtre), PONDERATION.savoirEtre,
    function (c) { return "Savoir-être en commun : " + c; }, "savoirEtre", "reconnus");
  ajouter(comparerListesPonderees("savoirFaire", profil.savoirFaireDeduits, l.savoirFaire), PONDERATION.savoirFaireDeduits,
    function (c) { return "Savoir-faire en commun : " + c; }, "savoirFaire");
  ajouter(comparerListesPonderees("savoirEtre", profil.savoirEtreDeduits, l.savoirEtre), PONDERATION.savoirEtreDeduits,
    function (c) { return "Savoir-être en commun : " + c; }, "savoirEtre");
  ajouter(connaissances, PONDERATION.savoirs,
    function (c) { return "Connaissance utile : " + c; }, "savoirs");

  var rValeurs = comparerListes(profil.valeurs, l.valeurs);
  var rEnv = comparerListes(profil.environnement, l.environnement);
  if (!rValeurs.vide || !rEnv.vide) {
    var tauxVE = ((rValeurs.vide ? 0 : rValeurs.taux) + (rEnv.vide ? 0 : rEnv.taux)) /
      ((rValeurs.vide ? 0 : 1) + (rEnv.vide ? 0 : 1));
    points += tauxVE * PONDERATION.valeursEnvironnement;
    poidsUtilise += PONDERATION.valeursEnvironnement;
    rEnv.correspondances.forEach(function (c) { raisons.push("Environnement souhaité : " + (LIBELLES_RAISON_LIEU[c] || normaliserTexte(c))); });
    rValeurs.correspondances.forEach(function (c) { raisons.push("Valeur partagée : " + String(c).toLowerCase()); });
    communes.environnement = rEnv.correspondances.slice();
  }
  // Environnements choisis que la fiche ne cite pas (seulement quand la fiche en cite).
  if (Array.isArray(profil.environnement) && Array.isArray(l.environnement) && l.environnement.length) {
    profil.environnement.forEach(function (e) {
      if (!l.environnement.some(function (m) { return correspond(e, m); })) { contresens++; }
    });
  }
  var taille = ["activites", "actions", "environnement", "savoirFaire", "savoirEtre", "savoirs"].reduce(function (t, k) { return t + (Array.isArray(l[k]) ? l[k].length : 0); }, 0);

  return { brut: poidsUtilise > 0 ? (points / poidsUtilise) * 100 : 0, raisons: raisons, communes: communes, contresens: contresens, taille: taille, preuves: preuves };
}

// Consigne 410 : le pourcentage dit à quel point la personne est proche de ce que LA FICHE demande. Une personne qui a tout ce que la fiche demande doit pouvoir atteindre 100 % :
// le brut est donc rapporté à ce qu'obtiendrait la fiche face à elle-même (calculé une fois par fiche, mémorisé).
var _brutPropreMemo = new WeakMap();
function _brutPropre(l) {
  var v = _brutPropreMemo.get(l);
  if (v === undefined) {
    v = _brutPourListes({ activites: l.activites || [], actions: l.actions || [], environnement: l.environnement || [], valeurs: [], savoirFaire: l.savoirFaire || [], savoirEtre: l.savoirEtre || [], savoirs: l.savoirs || [] }, l).brut;
    _brutPropreMemo.set(l, v);
  }
  return v;
}

// Consigne 410 (16/11/2026, Denis) : le pourcentage est une ÉVALUATION par rapport aux choix faits et à ce que la fiche du métier demande, jamais une mesure scientifique.
// Trois règles, toutes mesurées sur les fiches du ROME :
// 1. QUANTITÉ : deux choix qui collent à un métier ne valent pas quinze choix qui y collent. Le facteur monte de 0,45 (un seul élément) à 1 par une courbe douce en haut : de moins en moins vite
//    à l'approche du plein, qui est la taille de la fiche (au plus 30). Il est le même pour tous les métiers d'une même personne qui ont la même taille de fiche.
// 2. CONTRESENS : chaque CHOIX de la personne (action, activité, environnement : vocabulaire fermé, donc fiable) que la fiche ne cite pas retire 1 point, 12 au plus. Pas plus : une fiche est parfois
//    incomplète et un parcours varié n'est pas une faute. Une compétence écrite librement (CV) ne compte comme contresens QUE si sa formulation est reliée à un libellé de fiche
//    (data/rapprochementCompetences.js) : une formulation inconnue reste neutre (avant ce rapprochement, mesuré le 16/11/2026, elles retiraient jusqu'à 9 points à un vrai cuisinier à tort).
// 3. 100 % : le pourcentage est rapporté à ce que la fiche obtient face à elle-même, pour qu'une personne qui a tout ce que la fiche demande atteigne 100 %.
// Compte pour la quantité : actions, activités, environnements, compétences et savoirs écrits (les compétences déduites des choix ne comptent pas : même information).
var INFORMATION_PLANCHER = 0.45;   // facteur avec un seul élément
var INFORMATION_PLEIN = 30;        // plein au plus : nombre d'éléments à partir duquel le pourcentage n'est plus réduit
var INFORMATION_PLEIN_MIN = 12;    // une fiche très courte ne descend pas sous ce plein
var PERTE_PAR_CONTRESENS = 1;      // points retirés par choix que la fiche ne cite pas
var PERTE_MAX = 12;                // total retiré au plus
function nbElementsProfil(profil) {
  var p = profil || {};
  return ["activites", "actions", "environnement", "savoirFaire", "savoirEtre", "savoirs"].reduce(function (total, cle) {
    return total + (Array.isArray(p[cle]) ? p[cle].length : 0);
  }, 0);
}
// pleinDeLaFiche : taille de la fiche comparée (le plein est atteint quand la personne a donné autant d'éléments que la fiche en demande, au plus 30).
// pleinMax (facultatif) : autre plafond que 30. Seule l'entrée « Par actions » du module « Explorer les métiers » le passe (16, le maximum d'une page de choix) : voir profil.reglages.
function facteurInformation(profil, pleinDeLaFiche, pleinMax) {
  var plafond = typeof pleinMax === "number" && pleinMax >= INFORMATION_PLEIN_MIN ? pleinMax : INFORMATION_PLEIN;
  var plein = Math.min(plafond, Math.max(INFORMATION_PLEIN_MIN, typeof pleinDeLaFiche === "number" ? pleinDeLaFiche : plafond));
  var n = nbElementsProfil(profil);
  if (n >= plein) { return 1; }
  var x = (Math.max(1, n) - 1) / (plein - 1);
  return 1 - (1 - INFORMATION_PLANCHER) * (1 - x) * (1 - x);
}

// Réglages facultatifs d'un appel (profil.reglages), absents de tous les appels existants : le calcul est alors strictement celui d'avant.
//   pleinMax : plafond du « plein » de la quantité (30 par défaut).
// Aujourd'hui seule l'entrée « Par actions » du module « Explorer les métiers » le passe (modules/comprendre-les-metiers/logique.js, CM_REGLAGES_ENTREE_2).
// Une réduction des fiches courtes a été essayée le 17/11/2026 et abandonnée : voir docs/CALIBRATION_POURCENTAGE_ENTREE_2_2026-11-16.md, section « Mesure du 17/11/2026 ».
function calculerScoreMetier(profil, metier) {
  var reglages = (profil && profil.reglages) || null;
  var r = _brutPourListes(profil, metier, metier);
  var propre = _brutPropre(metier);
  var rapporte = propre > 0 ? Math.min(100, (r.brut / propre) * 100) : r.brut;
  if (metier.signatureRome) {
    var r2 = _brutPourListes(profil, metier.signatureRome, metier);
    var propre2 = _brutPropre(metier.signatureRome);
    var rapporte2 = propre2 > 0 ? Math.min(100, (r2.brut / propre2) * 100) : r2.brut;
    var preuves = {};
    ['faire', 'avec', 'points', 'gestes', 'touches'].forEach(function (k) { preuves[k] = _sansDoublons(r.preuves[k].concat(r2.preuves[k])); });
    if (rapporte2 > rapporte) { r = r2; rapporte = rapporte2; }
    r.preuves = preuves;
  }
  var raisons = r.raisons;
  var infoFacteur = facteurInformation(profil, r.taille, reglages && reglages.pleinMax);
  // Le niveau et l'expérience ne font jamais apparaître un métier sans rapport avec les choix : ils ne jouent que sur un score déjà positif.
  var exact = r.brut > 0 ? Math.max(0, rapporte * _facteurNiveauEtExperience(profil, metier) * infoFacteur - Math.min(PERTE_MAX, PERTE_PAR_CONTRESENS * r.contresens)) : 0;
  var score = r.brut > 0 ? Math.min(100, Math.max(1, Math.round(exact))) : 0;

  var copie = {};
  for (var cle in metier) { copie[cle] = metier[cle]; }
  copie.score = score;
  copie.scoreExact = exact;
  copie.raisons = raisons;
  copie.communes = r.communes;
  copie.facteurInformation = infoFacteur;
  copie.contresens = r.contresens;
  copie.preuves = r.preuves;
  return copie;
}

// Phrases lisibles des raisons d'un classement (« Vous aimez... », « Vous vous verriez travailler... ») : jamais un identifiant ni un mot sans accent.
var LIBELLES_RAISON_ACTIVITE = {
  clients: "avec des clients", collegues: "en équipe", enfants: "avec des enfants", adolescents: "avec des adolescents",
  personnes_agees: "avec des personnes âgées", patients: "avec des patients", eleves_etudiants: "avec des élèves ou des étudiants",
  personnes_handicap: "avec des personnes en situation de handicap", personnes_en_difficulte: "avec des personnes en difficulté",
  familles: "avec des familles", salaries_professionnels: "avec des salariés ou des professionnels",
  partenaires_fournisseurs: "avec des partenaires ou des fournisseurs", sportifs: "avec des sportifs", usagers_public: "avec un public varié",
  machines: "avec des machines", ordinateur: "sur un ordinateur", documents: "avec des documents", marchandises: "avec des marchandises",
  vehicules: "avec des véhicules", outils: "avec des outils", appareils_numeriques: "avec des appareils numériques", produits: "avec des produits",
  materiaux: "avec des matériaux", tissus_vetements: "avec des tissus et des vêtements", aliments: "avec des aliments",
  instruments_objets_art: "avec des instruments ou des objets d’art", vegetaux: "avec des plantes",
  produits_dangereux: "avec des produits chimiques ou dangereux", installations_electriques: "sur des installations électriques",
  animaux_compagnie: "avec des animaux de compagnie", chevaux: "avec des chevaux", elevage_ferme: "avec des animaux d’élevage",
  abeilles: "avec des abeilles", soins_veterinaires: "dans les soins aux animaux",
  seul: "de façon autonome", exterieur: "en extérieur", magasin: "en magasin", bureau: "en bureau", deplacement: "en déplacement"
};
var LIBELLES_RAISON_ACTION = {
  organiser: "organiser et planifier", gerer: "gérer", controler: "contrôler et diagnostiquer", negocier: "négocier", classer: "classer et archiver",
  communiquer_ecrit: "communiquer par écrit", gerer_stocks_acheter: "gérer des stocks et acheter", piloter_projet: "piloter un projet ou un chantier",
  appliquer_consignes_securite: "appliquer les règles de sécurité", encadrer_animer: "encadrer ou animer un groupe",
  organiser_evenement: "organiser des événements", accompagner: "accompagner et aider", expliquer_presenter: "expliquer et présenter à l’oral",
  encaisser: "tenir une caisse", decouper: "découper", amenager_espace: "aménager un espace", utiliser_machines_outils: "utiliser des machines et des outils",
  preparer_boissons: "préparer des boissons", reparer: "réparer", entretenir_maintenir: "entretenir et maintenir",
  trier_environnement: "trier et protéger l’environnement", cultiver_entretenir_plantes: "cultiver et entretenir des plantes",
  preparer_commandes: "préparer des commandes", manutentionner_emballer: "manutentionner et emballer", surveiller_securiser: "surveiller et sécuriser",
  reagir_urgence: "réagir à une urgence", manipuler_produits: "manipuler et préparer des produits", rechercher_tester: "rechercher et tester",
  creer: "créer", rediger: "rédiger", dessiner: "dessiner et photographier"
};
var LIBELLES_RAISON_LIEU = {
  usine: "usine, atelier ou site industriel", sante: "établissement de santé", ecole_formation: "école ou centre de formation",
  cuisine: "restaurant ou cuisine", hotel: "hôtel", administration: "administration ou collectivité", cabinet_pharmacie: "cabinet médical ou pharmacie",
  medias_studio: "studio, médias ou édition", social_creche: "établissement social, médico-social ou crèche",
  securite_penitentiaire: "sécurité ou établissement pénitentiaire", centre_appels: "centre d’appels", domicile: "au domicile des particuliers",
  teletravail_domicile: "télétravail", exterieur: "extérieur ou chantier", exploitation_agricole: "exploitation agricole", espaces_verts: "espaces verts ou nature",
  evenementiel: "salle de spectacle ou événementiel", salle_sport: "salle de sport ou de loisirs", aeroport_gare: "aéroport ou gare",
  route: "route et transport", entrepot_logistique: "entrepôt ou plateforme logistique"
};
function libelleActivite(id) { return LIBELLES_RAISON_ACTIVITE[id] || normaliserTexte(id); }

/* ------------------------------------------------------------
   FONCTION PRINCIPALE
   profil = { activites, actions, environnement, valeurs,
              savoirFaire, savoirEtre, savoirs } (champs facultatifs)
   Retourne les 5 meilleurs métiers (score > 0), triés.
   ------------------------------------------------------------ */

// Une même profession n’apparaît qu’une fois dans les propositions (fiche à la main et fiche du répertoire de même nom, sigle ignoré) : la mieux classée reste.
function unSeulParProfession() {
  var pris = Object.create(null);
  return function (m) {
    var k = normaliserTexte(String(m.nom).replace(/\([^)]*\)/g, '')).replace(/[^a-z0-9]/g, '');
    if (pris[k]) { return false; }
    pris[k] = true;
    return true;
  };
}

function rechercherMetiers(profil, nombreMax) {
  var max = nombreMax || 5;
  var p = profil || {};
  var profilComplet = {
    activites: p.activites || [],
    actions: p.actions || [],
    environnement: p.environnement || [],
    valeurs: p.valeurs || [],
    savoirFaire: p.savoirFaire || [],
    savoirEtre: p.savoirEtre || [],
    savoirFaireDeduits: p.savoirFaireDeduits || [],
    savoirEtreDeduits: p.savoirEtreDeduits || [],
    savoirs: p.savoirs || [],
    niveauPersonne: p.niveauPersonne,
    experience: p.experience,
    reglages: p.reglages
  };

  // Compatibilité : un champ "competences" non trié est fusionné
  // dans savoir-faire et savoir-être.
  if (Array.isArray(p.competences) && p.competences.length > 0) {
    profilComplet.savoirFaire = profilComplet.savoirFaire.concat(p.competences);
    profilComplet.savoirEtre = profilComplet.savoirEtre.concat(p.competences);
  }

  return baseMetiers
    .map(function (metier) { return calculerScoreMetier(profilComplet, metier); })
    .map(function (metier) {
      // "J'accepte egalement" : bonus applique uniquement aux metiers deja
      // compatibles (score > 0), pour elargir sans jamais proposer un metier
      // sans rapport avec les competences de la personne.
      if (metier.score > 0 && p.accepte && p.accepte.length) {
        var bonus = 0;
        if (p.accepte.indexOf('alimentaire') !== -1 && METIERS_ALIMENTAIRE.indexOf(metier.id) !== -1) { bonus += 10; }
        if (p.accepte.indexOf('saisonnier') !== -1 && METIERS_SAISONNIERS.indexOf(metier.id) !== -1) { bonus += 10; }
        if (bonus > 0) { metier.score = Math.min(100, metier.score + bonus); metier.scoreExact = Math.min(100, (metier.scoreExact || 0) + bonus); }
      }
      return metier;
    })
    .filter(function (metier) { return metier.score > 0; })
    .sort(comparerMetiersParScore)
    // Une même profession ne doit apparaître qu'une fois (fiche à la main et fiche du répertoire de même nom, au sigle près : « Assistant de vie aux familles (ADVF) » et « Assistant de vie aux familles ») : la mieux classée reste.
    .filter(unSeulParProfession())
    .slice(0, max);
}

/* ------------------------------------------------------------
   MÉTIERS PROPOSÉS DANS « MON PROJET » (consigne 1105, 25/12/2026)
   Un seul mot général ne suffit plus : « soins » et « entretien » menaient une aide à domicile au perçage corporel, « conduite » un cariste au métro.
   Un métier est proposé s'il est du même domaine qu'un métier exercé ou visé, ou s'il rejoint la personne sur deux points précis au moins
   (une tâche officielle du métier, une action choisie, un libellé porté par 5 % des fiches au plus), ou sur trois points, même généraux.
   Les qualités (savoir-être) ne comptent jamais. Réglage mesuré : scripts/auditSuggestions/monProjet.js.
   ------------------------------------------------------------ */
var PART_LIBELLE_PRECIS = 0.05;
function libellePrecis(cat, libelle) {
  var f = _frequencesDeLaBase();
  return (f[cat][libelle] || 0) <= f.taille * PART_LIBELLE_PRECIS;
}
function _sansDoublons(liste) { return liste.filter(function (x, i) { return liste.indexOf(x) === i; }); }
// 2 : proposé ; 1 : un seul point concret en commun ; 0 : rien de concret.
// Consigne 1152 : un métier qui enseigne une matière (musique, arts, sport, conduite, atelier, animaux...) n'est proposé que si la
// personne a montré cette matière : « former » seul ne fait ni un professeur de musique, ni un moniteur d'auto-école.
// Les publics et les supports communs (documents, ordinateur) ne sont pas des matières.
var _SANS_MATIERE = ["clients", "collegues", "enfants", "personnes_agees", "patients", "eleves_etudiants", "adolescents", "personnes_handicap",
  "personnes_en_difficulte", "familles", "salaries_professionnels", "partenaires_fournisseurs", "usagers_public", "documents", "ordinateur", "appareils_numeriques"];
var _GESTES_DE_MATIERE = ["conduire", "creer", "soigner"];
// Consigne 1156 : les matières précises d'une liste « avec quoi » (végétaux, véhicules, objets d'art...). Les publics et les supports
// que presque tous les métiers ont (outils, machines, produits, marchandises) n'en sont pas.
var _SUPPORTS_COMMUNS = ["outils", "machines", "produits", "marchandises"];
function matieresPrecises(activites) {
  return (activites || []).filter(function (a) { return _SANS_MATIERE.indexOf(a) === -1 && _SUPPORTS_COMMUNS.indexOf(a) === -1; });
}
function matiereAbsente(metier, profil) {
  var actions = (metier && metier.actions) || [];
  if (actions[0] !== "former") { return false; }
  var matieres = (metier.activites || []).filter(function (a) { return _SANS_MATIERE.indexOf(a) === -1; });
  if (!matieres.length) { return false; }
  var p = profil || {}, a = p.activites || [], g = p.actions || [], env = p.environnement || [];
  return !matieres.some(function (x) { return a.indexOf(x) !== -1; }) &&
    !actions.some(function (x) { return _GESTES_DE_MATIERE.indexOf(x) !== -1 && g.indexOf(x) !== -1; }) &&
    !(matieres.indexOf("sportifs") !== -1 && env.indexOf("salle_sport") !== -1);
}
// La matière montrée : les choix de la personne, et ce que manient les métiers qu'elle a déjà exercés ou qu'elle vise.
function _profilAvecMatieresExercees(profil) {
  var codes = ((profil && profil.experience && profil.experience.codes) || []).concat(profil && profil.codeVise ? [profil.codeVise] : []);
  var activites = ((profil && profil.activites) || []).slice();
  if (codes.length) { baseMetiers.forEach(function (m) { if (codes.indexOf(m.rome) !== -1) { activites = activites.concat(m.activites || []); } }); }
  return { actions: profil && profil.actions, environnement: profil && profil.environnement, activites: activites };
}
function degreDeProposition(metier, domaines, secteurs) {
  if (metier.rome && (domaines || []).indexOf(metier.rome.slice(0, 3)) !== -1 && !_autreCoteDeD12(metier, secteurs)) { return 2; }
  var p = metier.preuves || { faire: [], avec: [], points: [], gestes: [], touches: [] };
  if (Math.min((p.gestes || []).length, (p.touches || []).length) >= 3) { return 2; }
  if (!p.faire.length) { return 0; }
  return Math.min(p.faire.length + p.avec.length, p.points.length) >= 2 ? 2 : 1;
}
// Les métiers du même domaine qu'un métier exercé ou visé, sans aucun point commun noté : leur score est nul, ils n'étaient donc pas dans la liste
// comparée, et un métier exercé sans compétence cochée menait à des métiers tirés au sort (26/12/2026). Jamais un niveau hors de portée ; le même métier d'abord, puis ceux qui ont le plus d'offres.
function _voisinsDuDomaine(profil, domaineVise) {
  var exp = (profil && profil.experience) || {};
  // Le domaine entier ne vaut que pour un métier précis, exercé ou visé. Un intitulé large (« Vendeur ») ouvre seulement les métiers qu'il nomme :
  // son domaine entier proposait boulanger ou coiffeur à un vendeur.
  var domaines = (exp.codes || []).map(function (c) { return c.slice(0, 3); }).concat(domaineVise ? [domaineVise] : []), nommes = exp.nommes || [];
  if (!domaines.length && !nommes.length) { return []; }
  var rp = profil && typeof profil.niveauPersonne === 'number' ? profil.niveauPersonne : null;
  var marge = exp.annees >= 5 ? 2 : 1;   // un cran de plus se rattrape par une formation courte : la carte le range à part
  function rang(m) { return (exp.codes && exp.codes.indexOf(m.rome) !== -1 ? 0 : 2) + (niveauAccesMetier(m) === null ? 1 : 0); }
  return baseMetiers.filter(function (m) {
    if (!m.rome || (nommes.indexOf(m.rome) === -1 && (domaines.indexOf(m.rome.slice(0, 3)) === -1 || _autreCoteDeD12(m, domaineVise === 'D12' ? [] : exp.secteurs)))) { return false; }
    var rm = niveauAccesMetier(m);
    return rp === null || rm === null || rm - rp <= marge;
  }).map(function (m) { return calculerScoreMetier(profil, m); })
    .filter(function (m) { return m.score === 0; })
    .sort(function (a, b) { return rang(a) - rang(b) || offresDuMetier(b) - offresDuMetier(a); });
}
// Un métier qui travaille D’ABORD avec des animaux (« Négociant en bétail ») n’est pas proposé à partir du seul domaine officiel à une personne qui
// n’a jamais montré d’animaux et ne partage aucune autre matière avec lui (vendeur en alimentation : 29/12/2026).
var _ACTIVITES_ANIMAUX = ["animaux_compagnie", "chevaux", "elevage_ferme", "abeilles", "soins_veterinaires"];
function animauxJamaisMontres(metier, profil) {
  var siennes = (metier && metier.activites) || [], montrees = (profil && profil.activites) || [];
  var animal = function (a) { return _ACTIVITES_ANIMAUX.indexOf(a) !== -1; };
  if (!animal(siennes[0]) || montrees.some(animal)) { return false; }
  return !matieresPrecises(siennes).some(function (a) { return !animal(a) && montrees.indexOf(a) !== -1; });
}
// Rend { degre: 'solide' | 'un-point' | 'debutants', liste }. Jamais une liste vide : sans point concret, les métiers ouverts aux débutants.
function metiersProposes(profil, nombreMax, domaineVise, envies) {
  var domaines = ((profil && profil.experience && profil.experience.domaines) || []).concat(domaineVise ? [domaineVise] : []);
  var montre = _profilAvecMatieresExercees(profil);
  var avecMatiere = function (m) { return !matiereAbsente(m, montre) && !animauxJamaisMontres(m, montre); };
  var tous = rechercherMetiers(profil, baseMetiers.length).filter(avecMatiere);
  var secteurs = domaineVise === 'D12' ? [] : ((profil && profil.experience && profil.experience.secteurs) || []);
  var parDegre = function (d) { return tous.filter(function (m) { return degreDeProposition(m, domaines, secteurs) === d; }).slice(0, nombreMax); };
  var solides = parDegre(2).concat(_voisinsDuDomaine(profil, domaineVise).filter(avecMatiere)).filter(unSeulParProfession()).slice(0, nombreMax);
  if (solides.length) { return { degre: 'solide', liste: solides }; }
  var unPoint = parDegre(1);
  if (unPoint.length) { return { degre: 'un-point', liste: unPoint }; }
  return { degre: 'debutants', liste: rechercherMetiersDebutants(nombreMax, profil, envies) };
}

// Consigne 1120 : les métiers proches officiels (France Travail, « mobilités » du ROME) des métiers déjà exercés.
// codesProches(code) rend les codes proches dans l'ordre officiel ; garder(nom) écarte ce qui ne doit pas être proposé.
// Trois garde-fous : pas plus d'études que le métier exercé ET que la personne ; au moins deux points communs (la liste officielle
// va parfois loin : aide-soignant vers service juridique) ; le même secteur d'abord, les autres ensuite selon le nombre d'offres.
// Tour à tour entre les métiers exercés.
// avecFormation (29/12/2026) : au lieu des métiers déjà à portée, ceux qui demandent une formation courte (un niveau au-dessus,
// ou jusqu'au bac sans diplôme : la même limite que le groupe « Avec une formation »), comme aide-soignant après agent hospitalier.
function metiersProchesOfficiels(exercees, codesProches, max, niveauPersonne, garder, avecFormation) {
  var liste = Array.isArray(exercees) ? exercees : [];
  var vus = {};
  liste.forEach(function (f) { if (f.rome) { vus[f.rome] = true; } });
  var points = function (m) {
    var t = [];
    [m, m.signatureRome].forEach(function (s) { if (s) { t = t.concat(s.actions || [], s.activites || []); } });
    return t.filter(function (x, i) { return t.indexOf(x) === i; });
  };
  var files = liste.map(function (f) {
    var plafond = niveauAccesMetier(f), siens = points(f);
    if (typeof niveauPersonne === 'number' && (plafond === null || niveauPersonne > plafond)) { plafond = niveauPersonne; }
    var candidats = ((f.rome && codesProches(f.rome)) || []).map(function (code) {
      var fiches = baseMetiers.filter(function (m) { return m.rome === code; });
      return fiches.filter(function (m) { return m.niveau !== 'rome'; })[0] || fiches[0];
    }).filter(function (m) {
      if (!m || vus[m.rome]) { return false; }
      var niveau = niveauAccesMetier(m);
      var audessus = niveau !== null && plafond !== null && niveau > plafond;
      if (avecFormation ? !(audessus && (niveau - plafond === 1 || (plafond === 2 && niveau <= 4))) : audessus) { return false; }
      return points(m).filter(function (x) { return siens.indexOf(x) !== -1; }).length >= 2 && (!garder || garder(m.nom));
    });
    var voisins = candidats.filter(function (m) { return m.secteur === f.secteur; });
    var autres = candidats.filter(function (m) { return m.secteur !== f.secteur; }).sort(function (a, b) { return offresDuMetier(b) - offresDuMetier(a); });
    return { depuis: f.nom, fiches: voisins.concat(autres), i: 0 };
  });
  var choisis = [], avance = true;
  while (avance && choisis.length < max) {
    avance = false;
    for (var k = 0; k < files.length && choisis.length < max; k++) {
      var file = files[k];
      while (file.i < file.fiches.length) {
        var fiche = file.fiches[file.i++];
        avance = true;
        if (vus[fiche.rome]) { continue; }
        vus[fiche.rome] = true;
        choisis.push(avecFormation ? { nom: fiche.nom, depuis: file.depuis, formation: true } : { nom: fiche.nom, depuis: file.depuis });
        break;
      }
    }
  }
  return choisis;
}

/* ------------------------------------------------------------
   FICHE D'UN MÉTIER (lien, recherche par nom)
   ------------------------------------------------------------ */

// Lien direct vers la fiche métier MétierScope (France Travail).
// Le code ROME suffit, France Travail complète l'adresse tout seul.
function lienFicheROME(metier) {
  return "https://candidat.francetravail.fr/metierscope/fiche-metier/" + metier.rome;
}

// Retrouve une fiche de la base a partir d'un nom saisi (souple : accents,
// pluriels, correspondance partielle). Renvoie null si rien ne matche.
function metierParNom(nom) {
  var masculin = _nomMetierAuMasculin(nom);
  var estFeminin = masculin !== normaliserTexte(nom);
  // 1. Nom exact d'une fiche.
  var fiche = _metierParNomExact(nom);
  if (fiche) { return fiche; }
  // 2. Intitule choisi dans la liste du ROME (13 800 intitules) : son code du ROME fait foi, avant tout rapprochement par les mots.
  // Sans cet ordre, « Caissier » (tenir une caisse) ouvrait la fiche « Caissier de l'emballage industriel » (travail du bois), 12/12/2026.
  // Sans clic dans la liste : le meme nom ecrit tel quel dans la liste du ROME (masculin ou feminin), quand elle est deja chargee.
  var choisie = ficheDeIntituleChoisi(nom) || ficheParCodeRome(_codeRomeAppellationExacte(nom));
  if (choisie) { return choisie; }
  // 3. Forme feminine exacte (« Assistante de vie aux familles ») : la base est ecrite au masculin (retour Denis 2026-09-30).
  if (estFeminin) {
    fiche = _metierParNomExact(masculin);
    if (fiche) { return fiche; }
  }
  // 4. Rapprochement par les mots, en dernier recours.
  return _metierParNomTelQuel(nom) || (estFeminin ? _metierParNomTelQuel(masculin) : null);
}

// Code du ROME d'un nom ecrit exactement comme dans la liste officielle (data/repertoireRome.js, chargee a la demande) ; vide sinon.
var _indexAppellationsRome = null;
function _codeRomeAppellationExacte(nom) {
  if (typeof REPERTOIRE_ROME === 'undefined' || !REPERTOIRE_ROME || !REPERTOIRE_ROME.metiers) { return ''; }
  if (!_indexAppellationsRome) {
    _indexAppellationsRome = Object.create(null);
    REPERTOIRE_ROME.metiers.forEach(function (m) {
      [m[0], m[3]].forEach(function (x) {
        var cle = x ? normaliserTexte(x) : '';
        if (cle && !_indexAppellationsRome[cle]) { _indexAppellationsRome[cle] = m[1]; }
      });
    });
  }
  return _indexAppellationsRome[normaliserTexte(nom)] || '';
}

// Passe chaque mot d'un intitule de metier a sa forme masculine (trice/teur, euse/eur, ere/er, ienne/ien, e final apres consonne
// double ou « nt »/« rt »). Renvoie le texte normalise (sans accents), utilise seulement pour chercher une fiche.
function _nomMetierAuMasculin(nom) {
  var apres = false;   // après « de », « en », « aux »... on ne touche plus à rien (« Hôtesse de caisse » -> « hote de caisse », jamais « caiss »)
  return normaliserTexte(nom).split(/\s+/).map(function (mot) {
    if (apres || /^(de|du|des|en|aux|au|a)$|^d['’]/.test(mot)) { apres = true; return mot; }
    if (mot === 'hotesse') { return 'hote'; }
    if (mot === 'maitresse') { return 'maitre'; }
    if (mot.length < 6) { return mot; }
    if (/elle$/.test(mot)) { return mot.slice(0, -2); }
    if (/(ye|se|de)e$/.test(mot)) { return mot.slice(0, -1); }
    if (/trice$/.test(mot)) { return mot.replace(/trice$/, 'teur'); }
    if (/euse$/.test(mot)) { return mot.replace(/euse$/, 'eur'); }
    if (/ienne$/.test(mot)) { return mot.replace(/ienne$/, 'ien'); }
    if (/ere$/.test(mot)) { return mot.replace(/ere$/, 'er'); }
    if (/(nt|rt|ll|ss|tt)e$/.test(mot)) { return mot.slice(0, -1); }
    return mot;
  }).join(' ');
}

// Nom exact d'une fiche (nom court sans « / » ni parenthese), sans aucun rapprochement.
// Les noms sont préparés une fois : cette recherche est faite à chaque dessin du CV.
var _indexNomsMetiers = null, _indexNomsMetiersTaille = 0;
function _metierParNomExact(nom) {
  var cible = normaliserTexte(nom);
  if (cible.length < 3) { return null; }
  if (!_indexNomsMetiers || _indexNomsMetiersTaille !== baseMetiers.length) {
    _indexNomsMetiers = new Map(); _indexNomsMetiersTaille = baseMetiers.length;
    baseMetiers.forEach(function (m) {
      [normaliserTexte(m.nom.split('/')[0].split('(')[0]), normaliserTexte(m.nom)].forEach(function (cle) { if (!_indexNomsMetiers.has(cle)) { _indexNomsMetiers.set(cle, m); } });
    });
  }
  return _indexNomsMetiers.get(cible) || null;
}
var _metiersParMots = new Map(), _metiersParMotsTaille = 0;
function _metierParNomTelQuel(nom) {
  if (normaliserTexte(nom).length < 3) { return null; }
  // Le même nom est cherché à chaque dessin du CV : la réponse est gardée.
  if (_metiersParMotsTaille !== baseMetiers.length) { _metiersParMots = new Map(); _metiersParMotsTaille = baseMetiers.length; }
  if (_metiersParMots.has(nom)) { return _metiersParMots.get(nom); }
  var trouve = _metierParNomParLesMots(nom);
  if (_metiersParMots.size > 2000) { _metiersParMots.clear(); }
  _metiersParMots.set(nom, trouve);
  return trouve;
}
function _metierParNomParLesMots(nom) {
  var exacte = _metierParNomExact(nom);
  if (exacte) { return exacte; }
  // Correspondance partielle par mots-cles
  for (var j = 0; j < baseMetiers.length; j++) {
    if (correspond(nom, baseMetiers[j].nom.split('/')[0].split('(')[0])) { return baseMetiers[j]; }
  }
  return null;
}

// TACHE (chantier competences, etape 7, 2026-09-16,
// docs/PLAN_COMPETENCES_2026-09-15.md) : metiersPourCompetence(),
// fermerFenetreCompetence() et ouvrirFenetreCompetence() supprimees --
// code mort confirme (aucun appelant dans tout le depot, verifie par grep
// avant suppression), orphelin depuis le tout premier commit du depot
// (retrait de son declencheur pour un bug de fenetres superposees, jamais
// pour un defaut de fond -- voir docs/CHANTIER_COMPETENCES.md section 4.1).
// Le principe utile (tri par pertinence d'une liste de metiers deja
// filtree par competence) est repris par metiersTriesParPertinence()
// (js/app.js, etape 3 du meme chantier), qui reutilise calculerScoreMetier()
// au lieu d'une ponderation isolee.

// TACHE (retour utilisateur : fenetres superposees) : l'ancien detecteur
// global de clic sur les badges de competence (ouvrirFenetreCompetence) a
// ete retire -- il reagissait a n'importe quel badge vert/bleu/cyan sur
// TOUTE la page, y compris ceux deja geres explicitement par le systeme
// plus recent (app.js, data-competence-nom + ouvrirPanneauChoixMetiersAssocies()/
// ouvrirDescriptifMetier()), ce qui ouvrait les 2 fenetres en meme temps sur
// un seul clic. Le systeme app.js couvre deja tous les badges cliquables
// existants de maniere explicite (attribut dedie, cablage precis) : plus
// besoin d'une detection automatique globale en parallele. Le style
// (curseur + survol) reste, ces badges restent visuellement cliquables.
(function () {
  if (typeof document === 'undefined') { return; }

  // Curseur main + effet de survol sur les badges cliquables
  var style = document.createElement('style');
  style.textContent =
    'span.badge.bg-success, span.badge.bg-primary, span.badge.bg-info { cursor: pointer; transition: 0.15s; } ' +
    'span.badge.bg-success:hover, span.badge.bg-primary:hover, span.badge.bg-info:hover ' +
    '{ transform: scale(1.07); box-shadow: 0 3px 10px rgba(0,0,0,0.25); }';
  (document.head || document.documentElement).appendChild(style);
})();
/* ------------------------------------------------------------
   METIERS ACCESSIBLES SANS EXPERIENCE
   ------------------------------------------------------------ */

var METIERS_DEBUTANTS = [
  "manoeuvre_btp", "employe_libre_service", "plongeur",
  "employe_polyvalent_restauration", "agent_entretien", "manutentionnaire",
  "preparateur_commandes", "ouvrier_agricole", "ouvrier_horticole",
  "employe_etage", "agent_proprete_urbaine", "hote_caisse",
  "menage_domicile", "ash", "agent_accueil", "teleconseiller",
  "conducteur_engins_chantier", "agent_securite", "vendeur_alimentation",
  "ouvrier_chai", "cariste"
];

// "J'accepte egalement" : metiers a retour rapide a l'emploi (Emploi alimentaire)
var METIERS_ALIMENTAIRE = [
  "preparateur_commandes", "cariste", "manutentionnaire", "chauffeur_livreur",
  "employe_libre_service", "hote_caisse", "vendeur_alimentation", "conseiller_vente",
  "serveur", "employe_polyvalent_restauration", "plongeur", "cuisinier",
  "agent_entretien", "agent_proprete_urbaine", "menage_domicile",
  "ouvrier_agricole", "ouvrier_horticole", "agent_production",
  "operateur_agroalimentaire", "manoeuvre_btp", "ash"
];

// "J'accepte egalement" : metiers saisonniers (Emploi saisonnier)
var METIERS_SAISONNIERS = [
  "ouvrier_chai", "ouvrier_agricole", "conducteur_engins_agricoles", "ouvrier_horticole",
  "serveur", "cuisinier", "employe_polyvalent_restauration", "plongeur", "barman",
  "receptionniste", "employe_etage", "accueil_touristique", "animateur"
];

// Tout ce que la personne a répondu, les envies des trois questions comprises. Rend null quand il n'y a rien à comparer.
function _reponsesPourDebutants(profil, envies) {
  var p = profil || {}, e = envies || {}, reponses = {}, vide = true;
  Object.keys(p).forEach(function (k) { reponses[k] = p[k]; });
  ['actions', 'activites', 'environnement'].forEach(function (k) {
    reponses[k] = (p[k] || []).concat((e[k] || []).filter(function (x) { return (p[k] || []).indexOf(x) === -1; }));
  });
  ['actions', 'activites', 'environnement', 'savoirFaire', 'savoirEtre', 'savoirs', 'savoirFaireDeduits', 'savoirEtreDeduits']
    .forEach(function (k) { if ((reponses[k] || []).length) { vide = false; } });
  return vide ? null : reponses;
}
// Consigne 1160 : qui a répondu quelque chose voit ces métiers rangés d'après ses réponses (à égalité : ceux qui ont le plus d'offres), toujours dans
// le même ordre. Le tirage au sort ne reste que lorsqu'il n'y a rien à comparer.
function rechercherMetiersDebutants(nombreMax, profil, envies) {
  var max = nombreMax || 5;
  var fiches = METIERS_DEBUTANTS.map(function (id) {
    for (var k = 0; k < baseMetiers.length; k++) { if (baseMetiers[k].id === id) { return baseMetiers[k]; } }
    return null;
  }).filter(Boolean);
  var reponses = _reponsesPourDebutants(profil, envies);
  if (reponses) {
    var notes = fiches.map(function (f, rang) {
      var s = calculerScoreMetier(reponses, f);
      return { fiche: f, note: s.scoreExact, points: s.preuves.touches.length + s.preuves.gestes.length, offres: offresDuMetier(f), rang: rang };
    });
    notes.sort(function (a, b) { return b.note - a.note || b.points - a.points || b.offres - a.offres || a.rang - b.rang; });
    fiches = notes.map(function (n) { return n.fiche; });
  } else {
    for (var i = fiches.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = fiches[i]; fiches[i] = fiches[j]; fiches[j] = tmp;
    }
  }
  var resultats = [];
  fiches.slice(0, max).forEach(function (metier) {
    if (metier) {
      var copie = {};
      for (var cle in metier) { copie[cle] = metier[cle]; }
      copie.sansScore = true;
      copie.raisons = [
        "Recrute sans expérience préalable",
        "Formation assurée à la prise de poste"
      ];
      resultats.push(copie);
    }
  });
  return resultats;
}

function rienEteChoisi() {
  if (typeof dossier === 'undefined' || !dossier) { return true; }
  var total = (dossier.activites || []).length + (dossier.actions || []).length +
    (dossier.environnement || []).length +
    (dossier.loisirs || []).length + (dossier.engagements || []).length +
    (dossier.experiencesPerso || []).length;
  return total === 0 && !dossier.cvAnalyse;
}

function chargerScript(url) {
  return new Promise(function (ok, ko) {
    var s = document.createElement('script');
    s.src = url; s.onload = ok;
    // Message lisible (audit du 22/11/2026) : sans lui, la personne lisait « Impossible de lire ce fichier (erreur) » quand la connexion bloque le lecteur de PDF ou de Word.
    s.onerror = function () { ko(new Error('la connexion internet est nécessaire pour ouvrir ce type de fichier : vérifiez-la, ou collez le texte vous-même')); };
    document.head.appendChild(s);
  });
}

// ============================================================
// DETECTION INTELLIGENTE DU DOCUMENT DEPOSE (Tache 1)
// ------------------------------------------------------------
// Objectif unique de cette tache : DETECTER, jamais BLOQUER ni MODIFIER
// l'interface (Tache 2) ni le champ de depot lui-meme (accept=".pdf,.docx,
// .txt" -- l'elargir aux images fait partie de la Tache 2, pas de celle-ci).
// Ces fonctions sont pensees pour etre testables independamment de tout
// depot reel de fichier.
// ============================================================

// Seuil INDICATIF, pas une regle rigide -- sert uniquement a distinguer
// "peu de texte" de "texte detecte". Un chiffre de depart raisonnable,
// ajustable si l'usage reel montre qu'il est mal calibre (aucune science
// exacte derriere ce nombre).
var SEUIL_MOTS_PEU_DE_TEXTE = 30;

// Type de fichier, uniquement d'apres son nom -- ne prejuge jamais de son
// contenu reel (un .pdf peut etre du texte ou un scan, voir plus bas).
function detecterTypeFichier(nomFichier) {
  var nom = (nomFichier || '').toLowerCase();
  if (nom.endsWith('.txt')) { return 'txt'; }
  if (nom.endsWith('.docx')) { return 'docx'; }
  if (nom.endsWith('.pdf')) { return 'pdf'; }
  if (/\.(jpe?g|png|webp|heic|heif|gif|bmp)$/.test(nom)) { return 'image'; }
  return 'inconnu';
}

// Evaluation PROGRESSIVE du texte extrait -- jamais un simple seuil
// binaire "assez/pas assez". 3 niveaux, comme demande : aucun, peu,
// detecte. Compte les mots plutot que les caracteres (plus robuste face a
// des espaces multiples issus de l'extraction PDF).
function evaluerNiveauTexte(texteExtrait) {
  var texte = (texteExtrait || '').trim();
  if (!texte) { return 'aucun'; }
  var nbMots = texte.split(/\s+/).filter(Boolean).length;
  if (nbMots === 0) { return 'aucun'; }
  if (nbMots < SEUIL_MOTS_PEU_DE_TEXTE) { return 'peu'; }
  return 'detecte';
}

// Construit la recommandation (jamais un blocage, sauf le cas image/scan
// certain ou l'analyse rapide n'a tout simplement aucune matiere pour
// fonctionner -- ce n'est pas une restriction arbitraire, c'est un fait
// technique : l'analyse rapide ne sait lire que du texte).
//
// niveau : 'analyse_rapide_suffisante' | 'ia_fortement_recommandee' | 'ia_uniquement'
// texteDisponible : est-ce que le parcours "Analyse rapide" a
// seulement un sens a proposer pour ce document ?
function determinerRecommandationDocument(typeFichier, niveauTexte) {
  if (typeFichier === 'image') {
    return {
      niveau: 'ia_uniquement',
      texteDisponible: false,
      message: 'Votre document est une image ou un scan. Vous allez pouvoir le vérifier et masquer les ' +
        'informations sensibles avant de l\'envoyer à l\'assistant.'
    };
  }
  if (typeFichier === 'pdf') {
    if (niveauTexte === 'aucun') {
      return {
        niveau: 'ia_uniquement',
        texteDisponible: false,
        message: 'Votre document semble être un scan (aucun texte n\'a pu être lu directement). Vous allez ' +
          'pouvoir le vérifier et masquer les informations sensibles avant de l\'envoyer à l\'assistant.'
      };
    }
    if (niveauTexte === 'peu') {
      return {
        niveau: 'ia_fortement_recommandee',
        texteDisponible: true,
        message: 'Votre document semble contenir peu de texte directement lisible (peut-être un scan partiel ' +
          'ou une mise en page complexe). Vérifiez bien le texte extrait à l\'étape suivante avant de l\'envoyer.'
      };
    }
    return {
      niveau: 'analyse_rapide_suffisante',
      texteDisponible: true,
      message: 'Votre document semble être un texte exploitable. Vous allez pouvoir le vérifier et le corriger ' +
        'avant de l\'envoyer à l\'assistant.'
    };
  }
  // .docx et .txt : toujours consideres comme du texte, aucune ambiguite
  // possible pour ces formats (pas de notion de "docx scanne").
  return {
    niveau: 'analyse_rapide_suffisante',
    texteDisponible: true,
    message: 'Votre document semble être un texte exploitable. Vous allez pouvoir le vérifier et le corriger ' +
      'avant de l\'envoyer à l\'assistant.'
  };
}

// Point d'entree unique de cette tache : detecte le type, tente
// l'extraction si pertinent (reutilise lireFichierCV(), aucune logique
// d'extraction dupliquee), et retourne une recommandation structuree.
// Ne modifie jamais rien dans dossier -- fonction d'analyse pure, la
// decision de l'utiliser revient a la Tache 2 (interface).
function analyserDocumentDepose(fichier) {
  var typeFichier = detecterTypeFichier(fichier.name);

  if (typeFichier === 'image') {
    // Aucune tentative d'extraction : techniquement impossible aujourd'hui
    // (pas d'OCR cote client), et sans objet pour une image.
    return Promise.resolve({
      typeFichier: 'image',
      niveauTexte: null,
      texteExtrait: '',
      recommandation: determinerRecommandationDocument('image', null)
    });
  }

  if (typeFichier === 'inconnu') {
    return Promise.reject(new Error('Format non pris en charge.'));
  }

  return lireFichierCV(fichier).then(function (texte) {
    // .docx/.txt : toujours "detecte" (pas d'ambiguite pour ces formats).
    // .pdf : evaluation progressive reelle du texte obtenu.
    var niveauTexte = (typeFichier === 'pdf') ? evaluerNiveauTexte(texte) : 'detecte';
    return {
      typeFichier: typeFichier,
      niveauTexte: niveauTexte,
      texteExtrait: texte,
      recommandation: determinerRecommandationDocument(typeFichier, niveauTexte)
    };
  });
}

function lireFichierCV(fichier) {
  var nom = fichier.name.toLowerCase();
  if (nom.endsWith('.txt')) {
    return fichier.text();
  }
  if (nom.endsWith('.pdf')) {
    var promessePdf = window.pdfjsLib
      ? Promise.resolve()
      : chargerScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    return promessePdf.then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      return fichier.arrayBuffer();
    }).then(function (donnees) {
      return window.pdfjsLib.getDocument({ data: donnees }).promise;
    }).then(function (pdf) {
      var pages = [];
      for (var i = 1; i <= pdf.numPages; i++) { pages.push(i); }
      return Promise.all(pages.map(function (num) {
        return pdf.getPage(num).then(function (page) {
          return page.getTextContent();
        }).then(function (contenu) {
          return texteDepuisItemsPdf(contenu.items);
        });
      }));
    }).then(function (textes) { return textes.join('\n\n'); });
  }
  if (nom.endsWith('.docx')) {
    var promesseMammoth = window.mammoth
      ? Promise.resolve()
      : chargerScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
    return promesseMammoth.then(function () {
      return fichier.arrayBuffer();
    }).then(function (donnees) {
      // Par le HTML, et non le texte brut : celui-ci ignore les retours à la ligne faits dans un paragraphe et colle les mots.
      return window.mammoth.convertToHtml({ arrayBuffer: donnees }, { ignoreEmptyParagraphs: false, convertImage: window.mammoth.images.imgElement(function () { return Promise.resolve({ src: '' }); }) });
    }).then(function (resultat) { return texteDepuisHtmlWord(resultat.value); });
  }
  return Promise.reject(new Error('Format non pris en charge. Utilisez un fichier PDF, DOCX ou TXT.'));
}

// Le texte d'une page PDF : les morceaux dans leur ordre d'écriture (le prénom reste à côté du nom), avec les retours à la ligne du document.
// Sans eux, tout le CV faisait une seule ligne à relire et la ville se lisait « Périgueux Tél » (25/12/2026).
function texteDepuisItemsPdf(items) {
  return (items || []).map(function (item) { return item.str + (item.hasEOL ? '\n' : ' '); }).join('').replace(/[ \t]+\n/g, '\n');
}

// Le texte d'un CV Word à partir du HTML de sa lecture : un paragraphe, puis une ligne vide ; un retour à la ligne (Maj+Entrée) reste un retour à la ligne.
function texteDepuisHtmlWord(html) {
  var entites = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' };
  return String(html || '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/(<li>(?:(?!<\/li>|<[uo]l>)[\s\S])*)<[uo]l>/g, '$1\n\n')   // une liste dans une liste commence à la ligne
    .replace(/<\/(?:p|h[1-6]|li|pre)>/g, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:lt|gt|quot|#39|amp);/g, function (e) { return entites[e]; })
    // Les carrés de décoration (devant les coordonnées, ou seuls sur leur ligne) ne sont pas du texte : un carré suivi d'un espace reste une puce.
    .replace(/^[\t ]*[\u25a0\u25aa](?:[\t ]*$|(?=\S))/gm, '');
}

// Complement tache 8 : le parametre "options" permet de reutiliser exactement cette
// fenetre depuis l'ecran ACTION (carte "Lettre de motivation") quand aucun CV n'est
// encore disponible. Seuls les textes et l'etape suivante changent :
// - options.titre / options.intro : textes adaptes au contexte
// - options.onTerminer() : appelee a la place de la navigation vers "objectif"
//   (le mode de creation du CV n'est alors pas modifie, car il ne s'agit pas du
//   parcours initial de creation du CV)
// ============================================================
// ASSISTANT DE DEPOT DU CV -- WIZARD
// ------------------------------------------------------------
// Remplace l'ancienne ouvrirFenetreCV() (retiree, Tache 6) -- point d'entree
// unique desormais pour le depot/analyse du CV et le contexte "lettre".
//
// Philosophie validee, valable pour TOUTES les etapes :
// - une etape = une responsabilite = une decision ;
// - jamais d'accumulation visuelle -- le contenu est INTEGRALEMENT
//   remplace a chaque etape, jamais empile (contrairement a l'ancienne
//   fenetre, qui grossissait au fil du parcours) ;
// - "Retour" ne fait jamais perdre une information deja saisie -- un etat
//   partage unique (etat), jamais recree entre deux etapes, que chaque
//   etape lit pour se pre-remplir plutot que repartir de zero.
// ============================================================

// TACHE (retour utilisateur : "je veux le tel/mail en jaune pour les
// trouver plus facilement", option B validée) : detecte les telephones
// (formats francais courants, espaces/points/tirets optionnels) et les
// emails dans un texte, et affiche le resultat en lecture seule, en
// evidence (fond jaune), au-dessus du textarea correspondant -- jamais
// dans le textarea lui-meme (un <textarea> ne peut afficher aucune mise
// en forme). Purement indicatif : n'efface rien automatiquement, la
// personne reste seule a decider et a modifier le texte.
// TACHE (chantier "fenetre de verification unifiee") : detection etendue
// -- telephone/email deja existants, ajout URL generique + profils
// LinkedIn/GitHub (demande explicite). Nom/prenom volontairement EXCLU
// (refuse explicitement : trop complexe a fiabiliser pour la valeur
// ajoutee). LinkedIn/GitHub sont retires du texte AVANT la recherche
// d'URL generique pour ne jamais afficher deux fois la meme information
// (une fois comme "reseau", une fois comme "URL") -- une seule categorie
// par occurrence trouvee, la plus specifique.
// TACHE (point 2, stabilisation Bilan, 2026-08-22, DECISION DE DENIS :
// chercher d'abord la solution la moins risquee avant de conclure a
// l'impossibilite) : age et nom AJOUTES, mais seulement via des formes
// SANS AMBIGUITE -- jamais un "X ans" nu (rejete a dessein : "3 ans
// d'experience"/"5 ans de pratique" sont partout dans un CV, un faux
// positif y serait quasi systematique, exactement la raison qui avait
// deja fait ecarter le nom en 2026-08-08). "âgé(e) de X ans"/"né(e)
// le.../né(e) en 19XX/20XX" ne s'emploient jamais pour une duree
// d'experience -- precision elevee, quitte a rater les CV qui donnent
// simplement l'age sans cette formule. Meme logique pour le nom :
// seulement les formes EXPLICITEMENT introduites ("Nom :", "Prénom :",
// "Je m'appelle ...") -- un nom seul, sans etiquette, reste NON detecte
// (glisser vers une heuristique positionnelle/typographique reintroduirait
// exactement le risque de faux positifs deja ecarte pour la meme raison).
// TACHE (retour Denis 2026-09-27, bug reel : effacer l'e-mail AVANT le nom
// perd la surbrillance du nom) : nomsConfirmes (optionnel) = noms deja
// confirmes lors d'un appel precedent sur ce meme document (typiquement via
// le croisement avec l'e-mail ci-dessous) -- si l'un d'eux est encore
// present tel quel dans le texte, il reste repere MEME si l'e-mail qui l'a
// initialement confirme a ete retire entre-temps. Effacer le nom lui-meme
// du texte le fait bien disparaitre (il n'y est simplement plus). Parametre
// retro-compatible : absent ou vide, aucun changement de comportement.
// Courriel écrit SANS arobase : la personne a tapé un « a » (ou « (at) », « at ») à sa place, ou l'arobase a été perdu à la lecture du fichier (retour de Denis, 2026-10-10 :
// « josiane.bokenomae a gmail.com » n'était ni masqué ni reconnu, donc ni le courriel ni le nom et le prénom n'étaient repérés). Seuls les fournisseurs courants sont reconnus,
// pour ne jamais prendre un autre texte pour un courriel. La valeur détectée reste le texte tel qu'il est écrit (c'est ce que la croix efface) ; emailDepuisTexteSansArobase()
// en rend l'adresse complète, que la personne vérifie à l'écran.
var REGEX_EMAIL_SANS_AROBASE_SOURCE = '([a-zA-Z0-9][a-zA-Z0-9._%+-]*)[ ' + String.fromCharCode(9) + ']*(?:\\(a\\)|\\[a\\]|\\(at\\)|\\bat\\b|a)[ ' + String.fromCharCode(9) + ']*(gmail|hotmail|outlook|yahoo|orange|free|sfr|laposte|wanadoo|live|icloud|msn|neuf|bbox)\\.(com|fr|net)(?![a-z0-9])';
function emailDepuisTexteSansArobase(texte) {
  var m = new RegExp(REGEX_EMAIL_SANS_AROBASE_SOURCE, 'i').exec(String(texte || ''));
  return m ? (m[1] + '@' + m[2] + '.' + m[3]).toLowerCase() : '';
}
function _emailNormalise(valeur) {
  var v = String(valeur || '');
  return v.indexOf('@') !== -1 ? v : (emailDepuisTexteSansArobase(v) || v);
}
// Rue (numéro + type de voie + nom) : ajoutée le 19/12/2026 (consigne 1001), le message envoyé contenait la rue du CV déposé. Prudence : un numéro est exigé, et ce qui suit le type de voie commence par un article ou une majuscule.
function _detecterRues(texte) {
  var motif = /(?<![\dA-Za-zà-ÿ])\d{1,4}(?:[ \t]*(?:bis|ter|quater))?[ \t]*,?[ \t]+(rue|avenue|av\.|boulevard|bd\.?|chemin|route|impasse|allée|allee|place|quai|lotissement|résidence|residence|square|sentier|hameau|faubourg)[ \t]+[^\n,;|•()]{2,60}/gi;
  var sortie = [], trouve;
  while ((trouve = motif.exec(String(texte || ''))) !== null) {
    var valeur = trouve[0].split(/[ \t]{2,}|[ \t]+(?=\d{5}(?!\d))|[ \t]+[-\u2013][ \t]+/)[0].replace(/[ \t.]+$/, '');
    var suite = valeur.slice(valeur.toLowerCase().indexOf(trouve[1].toLowerCase()) + trouve[1].length).trim();
    if (/^(?:de |des |du |d['’]|la |le |les |aux? |l['’]|[A-ZÀ-Ý0-9])/.test(suite)) { sortie.push(valeur); }
  }
  return sortie;
}

// Nom en tête de CV (« Julie MARTEAU » ou « MARTEAU Julie » en première ligne) : un mot en minuscules et un mot tout en majuscules, jamais un intitulé de métier.
function _detecterNomEnTete(texte) {
  var lignes = String(texte || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
  var ligne = lignes[0] || '';
  var mixte = "[A-ZÀ-Ý][a-zà-ÿ'’]+(?:-[A-ZÀ-Ý][a-zà-ÿ'’]+)?", majuscules = "[A-ZÀ-Ý][A-ZÀ-Ý'’-]+";
  var fin = "(?=$|[ \\t]*[,;|•]|[ \\t]+\\d)";
  var trouve = new RegExp('^(?:' + mixte + '[ \\t]+' + majuscules + '|' + majuscules + '[ \\t]+' + mixte + ')' + fin).exec(ligne);
  // Prénom et nom sur les deux premières lignes, seuls sur leur ligne (grand titre du CV, 25/12/2026) : la valeur rendue est le passage tel qu'il est écrit.
  if (!trouve && lignes.length > 1) {
    var deux = new RegExp('(?:^|\\n)[ \\t]*((?:' + mixte + '\\s+' + majuscules + '|' + majuscules + '\\s+' + mixte + '))[ \\t\\r]*(?=\\n|$)').exec(String(texte || ''));
    var debut = deux ? String(texte || '').slice(0, deux.index).trim() : null;
    if (deux && !debut && lignes[0].split(/[ \t]+/).length === 1) { trouve = [deux[1]]; }
  }
  if (!trouve) { return []; }
  var metier = /^(cv|curriculum|vitae|employee?|agente?|aide|chef|cheffe|assistante?|conducteur|conductrice|vendeur|vendeuse|ouvrier|ouvriere|technicien|technicienne|responsable|profil|poste|contact|adresse|candidature|recherche|emploi|serveur|serveuse|cuisinier|cuisiniere|animateur|animatrice|hotesse|secretaire|auxiliaire|preparateur|preparatrice|chauffeur|manutentionnaire|accompagnante?|educateur|educatrice|infirmiere?|madame|monsieur)$/;
  var estMetier = trouve[0].split(/[\s-]+/).some(function (mot) { return metier.test(mot.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')); });
  return estMetier ? [] : [trouve[0]];
}

// Les numéros qui désignent la personne auprès d'une administration : sécurité sociale (13 ou 15 chiffres), puis tout numéro
// annoncé par son nom (allocataire, identifiant, numéro fiscal, matricule...). Une référence de dossier sans ces mots reste.
// Brique commune : le repérage ci-dessous et le masquage de « Bien utiliser l'IA » s'en servent (23/12/2026).
function detecterIdentifiants(texte) {
  var t = String(texte || '');
  var trouves = t.match(/(?<!\d)[12] ?\d{2} ?(?:0[1-9]|1[0-2]|[2-9]\d) ?(?:\d{2}|2[AB]) ?\d{3} ?\d{3}(?: ?\d{2})?(?!\d)/g) || [];
  var annonce = /(?:allocataire|s[ée]curit[ée] sociale|identifiant|matricule|num[ée]ro fiscal|demandeur d['’]emploi)[^\d\n]{0,30}?(\d(?:[ .]?\d){5,14}(?: ?[A-Z](?![A-Za-zÀ-ÿ]))?)/gi;
  var m;
  while ((m = annonce.exec(t)) !== null) { trouves.push(m[1]); }
  return trouves.filter(function (v, i, a) { return a.indexOf(v) === i && !a.some(function (w) { return w !== v && w.indexOf(v) !== -1; }); });
}

function detecterCoordonneesSensibles(texte, nomsConfirmes) {
  var regexTelephone = /(?<!\d)0[1-9](?:[\s.\-]?\d{2}){4}(?!\d)|(?:\+33|00[\s.\-]?33)[\s.\-]?(?:\(0\)[\s.\-]?)?[1-9](?:[\s.\-]?\d{2}){4}/g;
  // TACHE (retour utilisateur 2026-09-17, bug reel confirme : "sophie.martin@email.frPermis"
  // -- un CV sans espace entre l'e-mail et le mot suivant faisait avaler ce
  // mot par la detection, {2,} etant glouton et n'ayant aucune raison de
  // s'arreter a "fr") : domaine plafonne a {2,4} (fr/com/net/org/info -- les
  // TLD reellement rencontres dans un CV francais).
  // TACHE (retour utilisateur 2026-09-17, suite -- "il n'y a que le numero
  // de telephone qui est repris, pas le courriel") : le correctif du dessus
  // rejetait ENTIEREMENT l'e-mail des qu'une lettre quelconque suivait le
  // TLD colle (cas le plus courant : extraction PDF qui perd le saut de
  // ligne entre l'e-mail et le mot suivant, ex. "...frPermis"). Affine :
  // le lookahead ne rejette plus que si le caractere suivant est une
  // MINUSCULE ou un chiffre (une vraie continuation du meme domaine, ex.
  // ".info" ne doit jamais etre coupe en ".in") -- une MAJUSCULE juste
  // apres (comme le "P" de "Permis") est au contraire un signal fiable de
  // mot colle par accident (aucun TLD reel ne continue par une majuscule),
  // donc desormais accepte comme fin de correspondance. Le risque de
  // troncature reel (couper un TLD plus long non enumere) reste couvert :
  // il ne peut survenir que si le caractere suivant est en minuscule, cas
  // toujours rejete comme avant.
  var regexEmail = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,4}(?![a-z0-9])/g;
  // TACHE (retour utilisateur 2026-09-17, "il y a l'adresse, il y a le
  // mail, si on peut deja avancer avec ces informations la") : la rue
  // (numero + nom de voie) n'a aucune forme fiable a reconnaitre par regex
  // (aucun marqueur, format libre -- meme risque de faux positif que pour
  // le nom/prenom, deja ecarte pour la meme raison) -- non tentee. Le
  // code postal + ville, en revanche, a une forme quasi fixe en France (5
  // chiffres suivis d'un nom propre) : signal assez fiable pour etre
  // repris ici, memes precautions que le reste de cette fonction (mieux
  // vaut ne rien detecter qu'une valeur fausse). Plage 01000-98999 exclut
  // les faux codes (00000, 99000+) sans exclure les DOM (971xx-988xx).
  // Jamais le mot d'à côté pris pour une ville : « Limoges, 87000 Permis de conduire » (24/12/2026).
  var regexCodePostalVille = /\b(?:0[1-9]|[1-9]\d)\d{3}[ \t]+(?!(?:Permis|Tél|Téléphone|Portable|Mobile|Mail|Courriel|Email|Adresse|Véhicule|Titulaire|Date|Nationalité)(?![a-zà-ÿ]))[A-ZÀ-Ý][a-zà-ÿ'’]+(?:[ \t-][A-ZÀ-Ý][a-zà-ÿ'’]+)*\b/g;
  // La forme « Ville, 87000 », fréquente sur les CV : repérée elle aussi, pour être surlignée et retirée comme l'autre.
  var regexVilleCodePostal = /(?<![A-Za-zà-ÿ])(?:[A-ZÀ-Ý]{2,}(?:[ -][A-ZÀ-Ý]{2,})*|[A-ZÀ-Ý][a-zà-ÿ'’]+(?:[ -](?:[A-ZÀ-Ý][a-zà-ÿ'’]+|de|sur|sous|en|la|le|les|lès))*)[ \t]*,[ \t]*(?:0[1-9]|[1-9]\d)\d{3}(?!\d)(?![ \t]+(?!(?:Permis|Tél|Téléphone|Portable|Mobile|Mail|Courriel|Email|Adresse|Véhicule|Titulaire|Date|Nationalité)(?![a-zà-ÿ]))[A-ZÀ-Ý][a-zà-ÿ])/g;
  var regexReseau = /(?:https?:\/\/)?(?:[a-zA-Z0-9-]+\.)?(?:linkedin\.com\/(?:in|pub)\/[a-zA-Z0-9\-_%]+|github\.com\/[a-zA-Z0-9\-_]+)\/?/gi;
  var regexUrl = /(?:https?:\/\/[^\s,;()<>]+)|(?:\bwww\.[^\s,;()<>]+)/g;
  // TACHE (correctif, verifie en navigateur, 2026-08-22) : lookbehind
  // (?<![a-zà-ÿ]) a la place du \b initial -- \w (donc \b) ne reconnait en
  // JS que [A-Za-z0-9_], jamais les lettres accentuees : un \b colle a
  // "Âgé"/"Né" echouait silencieusement. Mais retirer purement et
  // simplement ce \b (1ere version) ouvrait un vrai risque de faux positif
  // signale par Denis : "ne" est la fin de nombreux mots ("usine",
  // "Domaine"...), donc "l'usine en 1990" aurait matche "ne en 1990" en
  // sous-chaine. Le lookbehind negatif redonne une vraie frontiere de mot,
  // compatible avec les lettres accentuees (deja utilise ailleurs dans ce
  // fichier pour le telephone, meme mecanisme).
  // TACHE (retour Denis 2026-09-20) : etendu au format etiquette "Âge :
  // 29 ans" (deux-points, sans "de") -- le plus courant sur un CV, jamais
  // couvert jusqu'ici (seul "âgé(e) de X ans" matchait). Meme ajout pour
  // "Date de naissance : JJ/MM/AAAA", absent jusqu'ici. Verifie que
  // "5 ans d'experience"/"12 rue des Lilas" ne matchent toujours pas.
  var regexAge = /(?<![a-zà-ÿ])âgée?\s+de\s+\d{1,2}\s*ans\b|(?<![a-zà-ÿ])[âa]ge\s*:\s*\d{1,2}\s*ans\b|(?<![a-zà-ÿ])n[ée]e?\s+le\s+\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|(?<![a-zà-ÿ])date\s+de\s+naissance\s*:?\s*\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|(?<![a-zà-ÿ])n[ée]e?\s+en\s+(?:19|20)\d{2}\b/gi;
  var regexNom = /\b(?:nom\s*:\s*|pr[ée]nom\s*:\s*|je\s+m['’]appelle\s+)[A-ZÀ-Ý][a-zà-ÿ'’-]+(?:\s+[A-ZÀ-Ý][A-Za-zà-ÿ'’-]+)?/gi;

  function dedupe(liste) { return liste.filter(function (v, i, arr) { return arr.indexOf(v) === i; }); }

  var telephones = dedupe(texte.match(regexTelephone) || []);
  var emails = dedupe(texte.match(regexEmail) || []);
  // Courriels écrits sans arobase (voir emailDepuisTexteSansArobase) : on ne garde que ceux qui ne sont pas déjà dans un vrai courriel.
  var emailsSansArobase = dedupe(texte.match(new RegExp(REGEX_EMAIL_SANS_AROBASE_SOURCE, 'gi')) || []).filter(function (s) {
    return emails.every(function (e) { return e.indexOf(s) === -1 && s.indexOf(e) === -1; });
  });
  emails = emails.concat(emailsSansArobase);
  var codesPostauxVilles = dedupe((texte.match(regexCodePostalVille) || []).concat(texte.match(regexVilleCodePostal) || []));
  var reseaux = dedupe(texte.match(regexReseau) || []);
  var texteSansReseaux = reseaux.reduce(function (t, r) { return t.split(r).join(' '); }, texte);
  var urls = dedupe(texteSansReseaux.match(regexUrl) || []);
  var ages = dedupe(texte.match(regexAge) || []);
  // TACHE (point 2, suggestion de Denis, 2026-08-22) : croisement avec
  // l'email deja detecte -- si l'email contient "prenom.nom" (ou
  // "prenom_nom"/"prenom-nom") ET que ces 2 memes mots se retrouvent
  // COTE A COTE dans le texte (dans un ordre ou l'autre), c'est un signal
  // FORT (2 sources independantes qui se confirment), jamais un simple mot
  // capitalise seul -- exclut par construction le nom d'une entreprise
  // (qui n'a aucune raison de partager ses 2 morceaux avec l'email
  // personnel de la personne). Vient S'AJOUTER a regexNom (formes
  // etiquetees), jamais un remplacement.
  var nomsDepuisEmail = [];
  emails.forEach(function (email) {
    var local = (_emailNormalise(email).split('@')[0] || '');
    var jetons = local.split(/[._+-]/).filter(function (j) { return /^[a-zà-ÿ]{2,}$/i.test(j); });
    for (var i = 0; i < jetons.length - 1; i++) {
      var a = jetons[i], b = jetons[i + 1];
      // Le courriel s'écrit sans accents (bensaid), le CV avec (Bensaïd) : chaque lettre accepte ses accents ; \b ignore les lettres accentuées.
      var motif = function (mot) { return mot.replace(/[aeiouyc]/gi, function (l) { return '[' + l + ({ a: 'àâä', e: 'éèêë', i: 'îï', o: 'ôö', u: 'ùûü', y: 'ÿ', c: 'ç' }[l.toLowerCase()]) + ']'; }); };
      var mots = function (x, y) { return new RegExp('(?<![a-zà-ÿ])' + motif(x) + '\\s+' + motif(y) + '(?![a-zà-ÿ])', 'i'); };
      var trouve = texte.match(mots(a, b)) || texte.match(mots(b, a));
      if (trouve) { nomsDepuisEmail.push(trouve[0]); }
    }
  });
  var nomsEncorePresents = (nomsConfirmes || []).filter(function (nom) {
    return _motEntier(nom).test(texte);
  });
  var noms = dedupe((texte.match(regexNom) || []).concat(nomsDepuisEmail).concat(nomsEncorePresents));
  // Le nom en tête n'est ajouté que s'il n'est pas déjà repéré par une des règles ci-dessus (jamais deux pastilles pour le même nom).
  _detecterNomEnTete(texte).forEach(function (nom) { if (!noms.some(function (x) { return x.toLowerCase().indexOf(nom.toLowerCase()) !== -1; })) { noms.push(nom); } });

  return [].concat(
    detecterIdentifiants(texte).map(function (v) { return { valeur: v, icone: '🔢' }; }),
    telephones.map(function (v) { return { valeur: v, icone: '📞' }; }),
    emails.map(function (v) { return { valeur: v, icone: '📧' }; }),
    dedupe(_detecterRues(texte)).map(function (v) { return { valeur: v, icone: '🏠' }; }),
    codesPostauxVilles.map(function (v) { return { valeur: v, icone: '📍' }; }),
    reseaux.map(function (v) { return { valeur: v, icone: '🔗' }; }),
    urls.map(function (v) { return { valeur: v, icone: '🌐' }; }),
    ages.map(function (v) { return { valeur: v, icone: '🎂' }; }),
    noms.map(function (v) { return { valeur: v, icone: '🪪' }; })
  );
}

// Un lieu repéré s'écrit « 87000 Limoges » ou « Limoges, 87000 » : la seule lecture de ces deux formes.
function communeDepuisDetection(valeur) {
  var m = /^(\d{5})[ \t]+(.+)$/.exec(String(valeur || ''));
  if (m) { return { codePostal: m[1], ville: m[2].trim() }; }
  m = /^(.+?)[ \t]*,[ \t]*(\d{5})$/.exec(String(valeur || ''));
  return m ? { codePostal: m[2], ville: m[1].trim() } : null;
}

function _motEntier(mot, drapeaux) {
  return new RegExp('(?<![A-Za-zÀ-ÿ])' + String(mot).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-zÀ-ÿ])', drapeaux || '');
}

// Le prénom et le nom déjà connus de la personne (saisis, ou lus sur son CV), quand ils restent écrits dans un texte à relire,
// en dehors de ce qui est déjà repéré : « Mme Morel » dans une lettre de recommandation (essai réel du 23/12/2026 : le nom
// partait chez l'assistant). Mot entier et majuscule exigés : la couleur « rose » n'est pas « Rose ».
function nomsDeLaPersonneDans(texte, connus) {
  var reste = String(texte || '');
  detecterCoordonneesSensibles(reste).forEach(function (d) { reste = reste.split(d.valeur).join(' '); });
  var noms = [];
  (connus || []).forEach(function (connu) {
    var mot = String(connu || '').trim();
    if (mot.length < 2) { return; }
    var majuscule = mot.charAt(0).toUpperCase();
    [majuscule + mot.slice(1), majuscule + mot.slice(1).toLowerCase(), mot.toUpperCase()].forEach(function (forme) {
      if (noms.indexOf(forme) === -1 && _motEntier(forme).test(reste)) { noms.push(forme); }
    });
  });
  return noms;
}

// Retire un élément repéré. Un nom se retire en mot entier, jamais à l'intérieur d'un autre mot.
function retirerDetection(texte, detection) {
  if (detection.icone === '🪪') { return texte.replace(_motEntier(detection.valeur, 'g'), ''); }
  return texte.split(detection.valeur).join('');
}

// TACHE (R2 + R15, decision Denis 2026-09-29) : identite CAPTEE dans le CV a la
// verification, gardee en memoire de la SESSION seulement (jamais dans le
// navigateur). Sert a pre-remplir « Identite » (rectangle de « Vos documents »
// et « Vos informations ») : la personne DOIT verifier, ces valeurs viennent
// d'un repérage automatique, pas d'une saisie. Seul ce qui est certain est
// propose comme valeur ; un nom devine (courriel, « je m'appelle ») n'est
// qu'une SUGGESTION cliquable, jamais pre-remplie.
var _identiteCaptee = null;
function extraireIdentiteCapteeDepuisTexte(texte) {
  var t = String(texte || '');
  if (!t.trim()) { return null; }
  var trouves = detecterCoordonneesSensibles(t);
  var valeurs = {};
  var plusieurs = {};
  var suggestionNom = null;
  var telephones = trouves.filter(function (x) { return x.icone === '\uD83D\uDCDE'; });
  if (telephones.length) {
    var chiffres = telephones[0].valeur.replace(/[^0-9+]/g, '');
    chiffres = chiffres.replace(/^(\+33|0033)/, '0').replace(/[^0-9]/g, '');
    if (chiffres.length === 10) { valeurs.telephone = chiffres; }
    if (telephones.length > 1) { plusieurs.telephone = true; }
  }
  var emails = trouves.filter(function (x) { return x.icone === '\uD83D\uDCE7'; });
  if (emails.length) { valeurs.email = _emailNormalise(emails[0].valeur); if (emails.length > 1) { plusieurs.email = true; } }
  var lieux = trouves.filter(function (x) { return x.icone === '\uD83D\uDCCD'; });
  if (lieux.length) {
    var commune = communeDepuisDetection(lieux[0].valeur);
    if (commune) { valeurs.codePostal = commune.codePostal; valeurs.ville = commune.ville; }
    if (lieux.length > 1) { plusieurs.ville = true; }
  }
  var rues = trouves.filter(function (x) { return x.icone === '\uD83C\uDFE0'; });
  if (rues.length) { valeurs.adresse = rues[0].valeur; if (rues.length > 1) { plusieurs.adresse = true; } }
  var motNom = "([A-ZÀ-Ý][A-Za-zà-ÿ'’-]+(?:[ \\t]+[A-ZÀ-Ý][A-Za-zà-ÿ'’-]+)?)";
  var mPrenom = new RegExp("(?<![a-zà-ÿ])pr[ée]nom[ \\t]*:[ \\t]*" + motNom, "i").exec(t);
  var mNom = new RegExp("(?<![a-zà-ÿ])nom[ \\t]*:[ \\t]*" + motNom, "i").exec(t);
  if (mPrenom) { valeurs.prenom = mPrenom[1].trim(); }
  if (mNom) { valeurs.nom = mNom[1].trim(); }
  trouves.filter(function (x) { return x.icone === '\uD83E\uDEAA'; }).forEach(function (x) {
    // La detection partagee peut avaler « Nom : X » ET l'etiquette suivante : les noms etiquetes sont lus
    // directement dans le texte (plus haut) ; ici, seulement la suggestion (courriel, « je m'appelle »).
    if (/(?<![a-zà-ÿ])(?:pr[ée]nom|nom)\s*:/i.test(x.valeur)) { return; }
    // « je m'appelle Julie » suivi d'une autre ligne : la suite n'est pas un nom ; un prénom et un nom sur deux lignes, si.
    var v = /m['’]appelle/i.test(x.valeur) ? String(x.valeur).split(String.fromCharCode(10))[0].trim() : String(x.valeur).replace(/\s+/g, ' ').trim();
    var appelle = /m['’]appelle\s+(.+)$/i.exec(v);
    var brut = (appelle ? appelle[1] : v).trim().split(/\s+/);
    // « MARTEAU Julie » : le nom écrit en majuscules passe en second.
    if (brut.length === 2 && brut[0] === brut[0].toUpperCase() && brut[1] !== brut[1].toUpperCase()) { brut.reverse(); }
    if (brut.length >= 2 && !suggestionNom) { suggestionNom = { prenom: brut[0], nom: brut.slice(1).join(' ') }; }
  });
  // Retour Denis 2026-09-30 : un nom et un prenom CERTAINS (les deux mots de l'adresse de courriel se retrouvent cote a
  // cote dans le CV : deux sources independantes) sont pre-remplis avec le meme message « a verifier » ; le reste
  // (deviné, « je m'appelle ») demeure une simple suggestion cliquable.
  if (!valeurs.nom && !valeurs.prenom && valeurs.email) {
    var certain = _nomPrenomCertainsDepuisEmail(t, valeurs.email);
    if (certain && certain.ambigu) { suggestionNom = { prenom: certain.prenom, nom: certain.nom }; }
    else if (certain) { valeurs.prenom = certain.prenom; valeurs.nom = certain.nom; suggestionNom = null; }
  }
  var vide = !Object.keys(valeurs).length && !suggestionNom;
  return vide ? null : { valeurs: valeurs, plusieurs: plusieurs, suggestionNom: suggestionNom };
}
function _nomPrenomCertainsDepuisEmail(texte, email) {
  // Retour Denis 2026-09-30 : le courriel donne les DEUX mots, jamais leur ordre. On lit donc l'ordre dans le CV par la
  // casse : le nom est ecrit en majuscules, le prenom n'a que sa premiere lettre en majuscule. Si la casse ne tranche pas
  // (deux mots ecrits pareil), on ne pre-remplit rien : { ambigu: true, premier, second } sert alors de simple suggestion.
  var jetons = String(email || '').split('@')[0].split(/[._+-]/).filter(function (j) { return /^[a-zà-ÿ]{2,}$/i.test(j); });
  var toutMajuscule = function (w) { return w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase(); };
  var prenomPropre = function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
  for (var i = 0; i < jetons.length - 1; i++) {
    var a = jetons[i], b = jetons[i + 1];
    var paire = new RegExp('(?<![A-Za-zà-ÿ])(' + a + '|' + b + ')\\s{1,8}(' + (a === b ? a : '(?:' + a + '|' + b + ')') + ')(?![A-Za-zà-ÿ])', 'i').exec(texte);
    if (!paire || paire[1].toLowerCase() === paire[2].toLowerCase()) { continue; }
    var x = paire[1], y = paire[2];
    if (toutMajuscule(x) && !toutMajuscule(y)) { return { prenom: prenomPropre(y), nom: x }; }
    if (toutMajuscule(y) && !toutMajuscule(x)) { return { prenom: prenomPropre(x), nom: y }; }
    return { ambigu: true, prenom: prenomPropre(x), nom: y };
  }
  return null;
}
function memoriserIdentiteCaptee(texte) {
  var r = extraireIdentiteCapteeDepuisTexte(texte);
  if (r) { _identiteCaptee = r; }
  return r;
}

// TACHE (retour Denis 2026-09-26, point 6) : une croix sur chaque pilule
// detectee, pour l'effacer directement du texte en un clic -- jusqu'ici, la
// personne devait retrouver et effacer l'information elle-meme dans le
// corps du texte. Les pilules survivent a chaque frappe (re-rendues par
// afficherDetectionCoordonnees a chaque input, voir cablerVerificationDocument) :
// le detail des detections est stocke sur la zone elle-meme
// (zone._detections) pour que le clic delegue (cable UNE fois, voir plus
// bas) retrouve toujours la bonne valeur meme apres un re-rendu.
// nomsConfirmes (optionnel) : tableau fourni par l'appelant (cablerVerificationDocument),
// MUTE ici en place (push) des qu'un nom est confirme par croisement avec
// l'e-mail -- persiste ainsi pour les appels suivants sur ce meme document,
// meme si l'e-mail est ensuite retire du texte (voir detecterCoordonneesSensibles()).
function afficherDetectionCoordonnees(texte, nomsConfirmes) {
  var zone = document.getElementById('verifDocDetectionZone');
  if (!zone) { return; }
  var trouves = detecterCoordonneesSensibles(texte, nomsConfirmes);
  if (nomsConfirmes) {
    trouves.filter(function (t) { return t.icone === '🪪'; }).forEach(function (t) {
      if (nomsConfirmes.indexOf(t.valeur) === -1) { nomsConfirmes.push(t.valeur); }
    });
  }
  zone._detections = trouves;
  // Consigne 543 (Denis, 22/11/2026) : la détection des noms est prudente (noms étiquetés, « je m'appelle », croisés avec un courriel) ; un nom écrit dans une phrase n'est pas repéré, donc rappel de relire.
  var noteNoms = '<p class="depot-sens-relire small mb-0 mt-2"><i class="bi bi-info-circle" aria-hidden="true"></i> Les noms de personnes écrits dans une phrase ne sont pas toujours repérés : retirez-les vous-même si vous ne voulez pas les envoyer.</p>';
  // Consigne 78 (Denis, 30/10/2026) : un encadre bien visible AVANT le texte, qui dit ce qui a ete repere, avec un grand bouton jaune pour tout retirer.
  if (!trouves.length) {
    zone.innerHTML = (zone._nbRetirees
      ? '<div class="depot-sens depot-sens-ok"><strong>&#9989; ' + zone._nbRetirees + ' information' + (zone._nbRetirees > 1 ? 's' : '') + ' sensible' + (zone._nbRetirees > 1 ? 's' : '') + ' retirée' + (zone._nbRetirees > 1 ? 's' : '') + ' du texte.</strong> Relisez maintenant le texte pour vérifier qu’il ne reste rien d’autre.</div>'
      : '') + noteNoms;
    return;
  }
  zone.innerHTML = '<div class="depot-sens"><h4>&#128269; Informations sensibles repérées dans votre CV (' + trouves.length + ')</h4>' +
    '<p class="small mb-2">Elles sont surlignées en jaune dans le texte plus bas. <strong>Pensez à les retirer</strong> si vous ne voulez pas les envoyer à l’assistant.</p>' +
    '<div class="d-flex flex-wrap gap-2">' +
    trouves.map(function (t, i) {
      return '<span style="background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;border-radius:6px;padding:0.2rem 0.4rem 0.2rem 0.6rem;font-size:0.85rem;font-weight:600;display:inline-flex;align-items:center;gap:0.35rem;">' +
        t.icone + ' ' + echapperAttribut(t.valeur) +
        '<button type="button" data-retirer-detection="' + i + '" aria-label="Effacer cette information du texte" ' +
        'style="border:none;background:transparent;color:#92400E;font-weight:700;line-height:1;cursor:pointer;padding:0 0.15rem;font-size:1rem;">&#10005;</button>' +
        '</span>';
    }).join('') + '</div>' +
    // Retour Denis 25/10/2026 : un bouton pour retirer d'un coup tout ce qui est surligne en jaune ; la croix de chaque pastille reste (un par un).
    '<div class="mt-2"><button type="button" data-retirer-toutes-detections class="btn btn-warning fw-bold">&#10005; Retirer toutes les informations sensibles repérées (' + trouves.length + ')</button></div>' + noteNoms + '</div>';
}

// TACHE (Paquet B, decision de Denis 2026-09-26 + precision du 2026-09-27 :
// replie si deja complet AVANT d'arriver sur l'ecran, mais plus jamais
// pendant que la personne y travaille) : brique commune pour les nombreux
// blocs numerotes <details class="bloc-depli"> (Preparer ma lettre et mon
// entretien, Co-construire ma lettre, Preparer un entretien, Reformuler et
// presenter mon CV, Analyser ma candidature, Comparer mes pistes, Coherence
// transversale...) dont le <details open> etait jusqu'ici recalcule a
// CHAQUE rendu depuis un simple booleen de completion. etat = l'objet
// d'etat propre a CHAQUE ecran (ex. _prepLEEtat) ; cle = identifiant du
// bloc dans cet ecran (ex. 'bloc1') ; ouvertCalcule = ce que la completion
// donnerait naturellement EN CET INSTANT (ex. !cvPresent).
// Logique "figee des qu'ouverte" : tant qu'aucun clic ni ouverture
// naturelle n'a eu lieu, retourne ouvertCalcule tel quel (permet aux blocs
// qui dependent d'une etape precedente de rester fermes/verrouilles jusqu'a
// leur tour, ex. bloc 2 tant que le bloc 1 n'est pas fait). Des que
// ouvertCalcule vaut vrai UNE fois, ce choix est fige pour de bon : une
// completion ulterieure ne referme plus jamais le bloc tout seul. Un clic
// explicite (cablerBlocDepliManuel ci-dessous) peut ensuite changer ce
// choix fige dans n'importe quel sens.
// 31/10/2026 (consigne 83 a) : bloc « Votre assistant » des pages d'echange, une fois l'assistant choisi : REPLIE a l'arrivee (exception a la regle ci-dessous, maquette validee par Denis), la personne peut le rouvrir.
function ouvertBlocAssistantChoisi(etat, cle) {
  return !!(etat.blocsOuverts && Object.prototype.hasOwnProperty.call(etat.blocsOuverts, cle) && etat.blocsOuverts[cle]);
}
var SOUS_TITRE_ECHANGE_ASSISTANT_CHOISI = 'Revenez coller la réponse de l’assistant ici. Tout se passe sur cette page.';
function ouvertBlocDepliManuel(etat, cle, ouvertCalcule) {
  if (!etat.blocsOuverts) { etat.blocsOuverts = {}; }
  var overrides = etat.blocsOuverts;
  if (Object.prototype.hasOwnProperty.call(overrides, cle)) { return overrides[cle]; }
  // TACHE (decision Denis 2026-09-29) : un bloc numerote est TOUJOURS ouvert
  // a l'arrivee, quel que soit l'avancement (ouvertCalcule n'est plus lu,
  // parametre conserve pour ne casser aucun appelant). Seul un clic de la
  // personne sur le titre du bloc le referme (enregistre par
  // cablerBlocDepliManuel), jamais un rendu ni la fin de sa saisie.
  return true;
}
// TACHE (decision Denis 2026-09-29, regle valable pour tout parcours qui
// demande un CV) : tant que le CV n'est pas depose ET valide, les autres
// points sont DESACTIVES : ils restent visibles (on voit ce qui vient) mais on
// ne peut rien y saisir. Brique partagee, a appeler apres chaque rendu.
//   regles : [{ id: 'idDuBloc', actif: booleen, message: 'texte' }]
// Le contenu du bloc est rendu inerte (ni clic, ni saisie, ni tabulation).
// Texte entre deux blocs (brique htmlLiaisonBlocs de js/app.js) ; vide si la brique n'est pas chargee (tests Node).
function _liaisonBlocs(texte) { return (typeof htmlLiaisonBlocs === 'function') ? htmlLiaisonBlocs(texte) : ''; }

// Deverrouillage progressif (Lot 5, 25/10/2026, regle de Denis) : un point desactive reste visible, avec le « sens interdit » et un message qui dit pourquoi ; ce qu'il contient reagit
// au survol (une carte se met en avant) mais rien ne s'enregistre : clic, frappe et tabulation sont arretes ici (plus de « inert », qui rendait les cartes muettes). Une regle peut aussi
// porter masque: true : le point n'est pas encore montre du tout (le troisieme n'apparait qu'une fois le deuxieme ouvert).
var _VERROU_FOCALISABLES = 'button, input, select, textarea, a[href], [tabindex]';
function _verrouArreter(evenement) {
  var corps = evenement.currentTarget;
  if (corps.getAttribute('aria-disabled') !== 'true') { return; }
  evenement.preventDefault(); evenement.stopPropagation();
  if (evenement.type === 'focusin' && evenement.target && evenement.target.blur) { evenement.target.blur(); }
  var msg = corps.parentElement && corps.parentElement.querySelector(':scope > .bloc-verrou-message');
  if (msg && evenement.type !== 'focusin') {
    msg.classList.remove('bloc-verrou-message--rappel'); void msg.offsetWidth; msg.classList.add('bloc-verrou-message--rappel');
  }
}
// Un message de blocage qui renvoie à un bloc numéroté dit « point 1 », « point 2 » : à l'affichage, le chiffre devient la MÊME pastille que devant les titres des blocs
// (chiffre blanc sur rond de couleur, consigne 680). Une seule fonction, lue par le message sous le titre, par la bulle partagée et par la barre du bas ; le texte brut reste « point 1 »
// (lecteur d'écran, attribut title). `dejaHtml` : le texte est déjà du HTML (seuls les chiffres sont remplacés) ; sinon il est échappé d'abord.
function htmlPastillesPoints(texte, dejaHtml) {
  var h = String(texte == null ? '' : texte);
  if (!dejaHtml) { h = h.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  return h.replace(/\bpoint ([1-9])\b/g, function (tout, n) { return 'point <span class="verrou-num" role="img" aria-label="' + n + '">' + n + '</span>'; });
}
function appliquerVerrouBlocs(regles) {
  (regles || []).forEach(function (r) {
    var bloc = document.getElementById(r.id);
    if (!bloc) { return; }
    bloc.style.display = r.masque ? 'none' : '';
    var corps = bloc.querySelector(':scope > .bloc-depli-corps, :scope > .rr-bloc-corps') || bloc.lastElementChild;
    bloc.classList.toggle('bloc-verrouille', !r.actif);
    if (corps) {
      corps.removeAttribute('inert');
      if (!corps.getAttribute('data-verrou-cable')) {
        corps.setAttribute('data-verrou-cable', '1');
        ['click', 'mousedown', 'keydown', 'focusin', 'input', 'change'].forEach(function (nom) { corps.addEventListener(nom, _verrouArreter, true); });
      }
      // Au survol d'un point désactivé, la raison s'affiche près de la souris, en plus du message sous le titre (retour Denis, 01/12/2026) : c'est la bulle PARTAGÉE
      // de l'application (.bulle-info-hover, initBulleInfoHoverFlottante, js/app.js ; brique B.11), en mode « suit la souris » (data-tooltip-souris). Jamais une 2e bulle.
      if (r.actif) {
        corps.classList.remove('bulle-info-hover'); corps.removeAttribute('data-tooltip'); corps.removeAttribute('data-tooltip-souris');
      } else {
        corps.classList.add('bulle-info-hover'); corps.setAttribute('data-tooltip', r.message || 'Déposez et validez d’abord votre CV (point 1).'); corps.setAttribute('data-tooltip-souris', '1');
      }
      if (r.actif) {
        corps.removeAttribute('aria-disabled');
        Array.prototype.forEach.call(corps.querySelectorAll('[data-verrou-tabindex]'), function (el) {
          var avant = el.getAttribute('data-verrou-tabindex');
          if (avant === 'aucun') { el.removeAttribute('tabindex'); } else { el.setAttribute('tabindex', avant); }
          el.removeAttribute('data-verrou-tabindex');
        });
      } else {
        corps.setAttribute('aria-disabled', 'true');
        Array.prototype.forEach.call(corps.querySelectorAll(_VERROU_FOCALISABLES), function (el) {
          if (el.getAttribute('data-verrou-tabindex')) { return; }
          el.setAttribute('data-verrou-tabindex', el.hasAttribute('tabindex') ? el.getAttribute('tabindex') : 'aucun');
          el.setAttribute('tabindex', '-1');
        });
      }
    }
    var ancien = bloc.querySelector(':scope > .bloc-verrou-message');
    if (ancien) { ancien.remove(); }
    if (!r.actif && corps) {
      var p = document.createElement('p');
      p.className = 'bloc-verrou-message';
      // Téléphone (consigne 739) : « ce point s'active ensuite » n'apporte rien de plus que le cadenas et la demande.
      p.innerHTML = '\uD83D\uDD12 ' + htmlPastillesPoints(r.message || 'Déposez et validez d’abord votre CV (point 1).').replace(/( : ce point s’active ensuite)\./, '<span class="nom-large">$1</span>.').replace(/\.( Ce point s’active ensuite\.)/, '.<span class="nom-large">$1</span>');
      bloc.insertBefore(p, corps);
    }
  });
}
var MSG_VERROU_CV_A_DEPOSER = 'Déposez d’abord votre CV (point 1) : ce point s’active ensuite.';
var MSG_VERROU_CV_A_VALIDER = 'Validez d’abord votre CV : relisez-le, masquez ce que vous ne voulez pas transmettre et enregistrez (point précédent). Ce point s’active ensuite.';
// Cable le suivi du choix de la personne sur un bloc -- a appeler UNE fois
// par rendu (l'element <details> est recree a chaque rendu, jamais reutilise,
// donc jamais de risque de cabler 2 fois le meme element). L'evenement natif
// "toggle" se declenche aussi bien sur un clic que sur la touche Entree/
// Espace, jamais sur le rendu initial de l'element (attribut HTML, pas une
// affectation .open en JS).
function cablerBlocDepliManuel(etat, cle, idBloc) {
  var el = document.getElementById(idBloc);
  if (!el) { return; }
  if (!etat.blocsOuverts) { etat.blocsOuverts = {}; }
  el.addEventListener('toggle', function () { etat.blocsOuverts[cle] = el.open; });
}

// TACHE (retour Denis 2026-09-20) : insere un retour a la ligne devant
// chaque libelle de champ d'identite reconnu, quand le texte colle (copie
// depuis un CV source) enchaine les champs sans separation ("Nom : Sophie
// MartinÂge : 29 ansVille : ..."). Applique UNE FOIS a l'ouverture de
// l'ecran (jamais a chaque frappe, la personne reste ensuite libre
// d'ajuster) -- decision Denis : PAS soumis a la regle habituelle "jamais
// de correction automatique silencieuse" (PDF/mise en page), parce que ce
// n'est pas une saisie de la personne mais un recueil intermediaire, et
// le role meme de cet ecran est de l'aider a REPERER les coordonnees pour
// les anonymiser -- les separer sert directement cette tache explicite,
// ne change aucune decision deja prise. N'AJOUTE jamais qu'un retour a la
// ligne -- ne retire, ne reordonne, ne modifie aucun caractere du texte
// reel. Cible les LIBELLES (jamais les valeurs detectees par
// detecterCoordonneesSensibles() : le point de collage reel se trouve
// entre une valeur et le libellé SUIVANT, ex. "MartinÂge", "frPermis" --
// verifie en reproduisant le cas reel avant d'ecrire cette version).
// Liste volontairement large mais pas exhaustive des libelles les plus
// courants sur un CV francais -- vise le cas frequent, jamais une
// garantie universelle.
var BILAN_LIBELLES_CHAMPS_IDENTITE = ['Nom', 'Prénom', 'Prenom', 'Âge', 'Age', 'Date de naissance', 'Née le', 'Ville', 'Adresse', 'Code postal', 'Téléphone', 'Telephone', 'Tél', 'Tel', 'E-mail', 'Email', 'Permis'];
function separerCoordonneesDetectees(texte) {
  var texteSource = texte || '';
  var regex = new RegExp('(' + BILAN_LIBELLES_CHAMPS_IDENTITE.join('|') + ')\\s*:', 'g');
  return texteSource.replace(regex, function (correspondance, _libelle, index, chaineComplete) {
    var precedent = chaineComplete.charAt(index - 1);
    var dejaSepare = !precedent || precedent === '\n' || /\s/.test(precedent);
    return (dejaSepare ? '' : '\n') + correspondance;
  });
}

// TACHE (point 1, stabilisation Bilan, 2026-08-22) : construit le HTML du
// calque de surbrillance (voir htmlVerificationDocument(), mode 'texte') --
// reutilise EXACTEMENT la meme detection que les badges ci-dessus
// (detecterCoordonneesSensibles()), jamais une 2e logique de reperage.
//Echappement fait morceau par morceau (jamais sur le texte deja
// echappe) pour que la recherche des valeurs detectees reste fiable.
function construireHTMLSurbrillanceDetection(texte, nomsConfirmes) {
  var texteSource = texte || '';
  var trouves = detecterCoordonneesSensibles(texteSource, nomsConfirmes);
  if (!trouves.length) { return echapperAttribut(texteSource); }
  function echapperRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var valeursUniques = trouves.map(function (t) { return t.valeur; })
    .filter(function (v, i, arr) { return arr.indexOf(v) === i; })
    // Plus longues d'abord : une valeur plus courte incluse dans une plus
    // longue (rare mais possible) ne doit jamais "manger" une partie d'une
    // correspondance plus longue.
    .sort(function (a, b) { return b.length - a.length; });
  var regexGlobale = new RegExp(valeursUniques.map(echapperRegex).join('|'), 'g');
  var resultat = '';
  var dernierIndex = 0;
  texteSource.replace(regexGlobale, function (correspondance, index) {
    resultat += echapperAttribut(texteSource.slice(dernierIndex, index));
    resultat += '<mark style="background:#FEF3C7;color:#92400E;border-radius:3px;">' + echapperAttribut(correspondance) + '</mark>';
    dernierIndex = index + correspondance.length;
    return correspondance;
  });
  resultat += echapperAttribut(texteSource.slice(dernierIndex));
  return resultat;
}

/* ============================================================
   COMPOSANT PARTAGE : fenetre de verification/masquage d'un document
   ------------------------------------------------------------
   TACHE (chantier "fenetre de verification unifiee") : remplace 3
   implementations qui divergeaient (wizard CV/Lettre, Preparer un
   entretien, Bilan de candidature) par un seul point d'entree, valide
   au prealable via une maquette. Ne reimplemente RIEN du masquage --
   reutilise a l'identique initialiserCanvasEditeur() (dessin/suppression
   de rectangles multiples, deja existant), ouvrirGrandEditeurMasquage(),
   calculerNouvelleRotation(), construireCanvasDocumentSecurise()/
   telechargerDocumentSecurise(), afficherDetectionCoordonnees() (etendue
   juste au-dessus). Seuls la hierarchie visuelle, le message de role et
   le guidage par pulse sont nouveaux.

   cfg = {
     mode: 'texte' | 'image',
     titreDocument: string (ex. 'CV', 'lettre de motivation') -- utilise
       dans le message de role et le nom du fichier telecharge,
     texteInitial: string (mode texte),
     img: HTMLImageElement (mode image),
     etatPartage: { rotationDegres, rectangles, echelleAffichageEditeur }
       (mode image -- MEME forme que partout ailleurs, mutee sur place),
     nomFichierTelecharge: string (mode image, optionnel),
     avecEtapeSuivante: bool (mode image, defaut true -- encart "Et
       ensuite ?" une fois le document enregistre),
     onEnregistre: function(resultat) -- resultat = { mode:'texte', texte }
       ou { mode:'image', blob }. Seul point de contact avec l'appelant :
       chaque parcours garde son PROPRE bouton "Continuer" (deja dans son
       propre pied de fenetre/wizard), ce composant ne fait que signaler
       que l'enregistrement est termine.
   }
   htmlVerificationDocument(cfg) fournit le HTML (a inserer par
   l'appelant dans SON PROPRE conteneur -- wizard, fenetre ERIP...).
   cablerVerificationDocument(cfg) cable les interactions, a appeler une
   fois ce HTML present dans le DOM (apres l'avoir insere ET, pour le
   mode image, apres avoir charge cfg.img).
   ============================================================ */
function htmlVerificationDocument(cfg) {
  // TACHE (rapprochement maquette, hierarchie du titre) : etiquette
  // d'etape (petite, discrete) + titre principal (grand, gras) rendus ICI,
  // a l'interieur du composant partage -- desormais la SEULE source du
  // titre affiche, quel que soit l'appelant. Les 3 appelants (wizard CV,
  // Preparer un entretien, Bilan) passent donc un titre vide a leur propre
  // enveloppe (fenetre ERIP / chrome du wizard), pour ne jamais l'afficher
  // deux fois. cfg.etapeLabel/cfg.titre restent optionnels : chaque
  // appelant peut preciser le texte le plus juste pour son contexte (ex.
  // "Etape 2 - Verification" pour le wizard, simplement "Verification"
  // pour Entretien/Bilan qui n'ont pas de numerotation d'etape visible).
  var etapeLabel = cfg.etapeLabel || 'Vérification';
  var titrePrincipal = cfg.titre || (cfg.mode === 'texte'
    ? 'Vérifier le texte'
    : 'Vérifier votre ' + (cfg.titreDocument || 'document'));
  var enteteHTML = '<p class="verif-doc-eyebrow">' + echapperAttribut(etapeLabel) + '</p>' +
    '<h3 class="verif-doc-titre">' + echapperAttribut(titrePrincipal) + '</h3>';

  var iconePersonne = cfg.mode === 'image' ? ', photo' : '';
  var roleHTML = '<p class="verif-doc-role"><span class="verif-doc-role-icone">&#128274;</span> ' +
    (cfg.mode === 'image' ? 'Regardez bien votre image, puis masquez' : 'Relisez ' + (cfg.titreDocument ? 'ce document (' + echapperAttribut(cfg.titreDocument) + ')' : 'ce document') + ', corrigez-le si besoin, puis masquez') +
    ' ce que vous ne voulez pas envoyer à l’assistant : nom, ' +
    'coordonnées' + iconePersonne + '.' +
    (cfg.mode === 'texte'
      ? ' <strong>L’application ne repère pas tout</strong> (une adresse avec le nom de la rue, un employeur, un proche…) : effacez vous-même, directement dans le texte, ce qui reste de sensible avant d’enregistrer.'
      : '') + '</p>';

  if (cfg.mode === 'texte') {
    // TACHE (point 1, stabilisation Bilan, 2026-08-22, DECISION DE DENIS) :
    // surbrillance REELLE des coordonnees detectees, directement dans le
    // texte -- pas seulement les badges deja existants juste au-dessus.
    // Technique volontairement peu invasive : un calque <div> (verifDocSurbrillance)
    // superpose exactement le textarea (memes classes form-control/verif-doc-textarea,
    // donc meme police/marges), le vrai texte du textarea devient invisible
    // (color:transparent, caret conserve) -- AUCUN changement du contrat
    // existant (champ.value reste le textarea natif, jamais un contenteditable,
    // jamais un changement de la logique de lecture/ecriture).
    return enteteHTML + roleHTML +
      '<div id="verifDocDetectionZone" class="mb-2"></div>' +
      '<div style="position:relative;">' +
      '<div id="verifDocSurbrillance" class="form-control verif-doc-textarea" aria-hidden="true" style="font-size:0.85rem;' +
      'position:absolute;top:0;left:0;width:100%;height:100%;margin:0;pointer-events:none;white-space:pre-wrap;' +
      'word-wrap:break-word;overflow-y:auto;background:transparent;border-color:transparent;box-shadow:none;color:var(--text-strong);"></div>' +
      // TACHE (retour utilisateur, 2026-08-24) : rows reduit de 14 a 8 --
      // avec le pied de fenetre desormais fixe (voir afficherEtape()), le
      // bouton Enregistrer (juste apres ce textarea dans le contenu, donc
      // DANS la zone qui defile) restait hors champ sur un CV de taille
      // courante, au point d'etre pris pour supprime. Le textarea garde son
      // propre defilement interne pour le texte long (inchange), seule sa
      // hauteur VISIBLE diminue, pour que le bouton Enregistrer tienne dans
      // l'ecran sans avoir a decouvrir un 2e defilement (celui de la zone
      // de contenu, distinct de celui du textarea).
      '<textarea class="form-control verif-doc-textarea" id="verifDocTextarea" rows="8" ' +
      'style="font-size:0.85rem;position:relative;background:transparent;color:transparent;caret-color:var(--text-strong);"></textarea>' +
      '</div>' +
      '<div class="text-center verif-doc-video-ligne">' + htmlVideoGeste('masquer-texte') + '</div>' +
      (cfg.htmlAvantEnregistrer || '') +
      '<div class="verif-doc-enregistrer-ligne">' +
      '<button type="button" id="verifDocBtnEnregistrer" class="btn btn-primary verif-doc-btn-enregistrer" ' +
      'style="font-weight:700;">&#128190; Enregistrer</button>' +
      '</div>';
  }

  return enteteHTML + roleHTML +
    '<div class="d-flex justify-content-center gap-2 verif-doc-rotation-ligne">' +
    '<button type="button" id="verifDocBtnRotGauche" class="btn btn-sm btn-outline-secondary">&#8634; Pivoter à gauche</button>' +
    '<button type="button" id="verifDocBtnRotDroite" class="btn btn-sm btn-outline-secondary">&#8635; Pivoter à droite</button>' +
    '</div>' +
    '<div class="verif-doc-canvaszone">' +
    '<canvas id="verifDocCanvas" style="max-width:100%;border-radius:8px;cursor:crosshair;"></canvas>' +
    '</div>' +
    '<p class="text-muted small text-center verif-doc-hint">Cliquez-glissez sur le document pour masquer une zone. ' +
    'Cliquez sur un rectangle existant pour le supprimer.</p>' +
    '<div class="verif-doc-actions">' +
    '<button type="button" id="verifDocBtnMasquageInfo" class="btn verif-doc-btn-action bouton-incitation-action">&#128274; Masquage local</button>' +
    '<button type="button" id="verifDocBtnAgrandir" title="Agrandir l’aperçu" class="btn verif-doc-btn-action verif-doc-btn-action-jaune pulse-verif-jaune">' +
    '&#128470;&#65039; Agrandir</button>' +
    '</div>' +
    '<div class="verif-doc-enregistrer-ligne">' +
    '<button type="button" id="verifDocBtnEnregistrer" class="btn btn-primary verif-doc-btn-enregistrer" ' +
    'style="font-weight:700;">&#128190; Enregistrer</button>' +
    '</div>' +
    (cfg.avecEtapeSuivante !== false
      ? '<div id="verifDocNextPanel" class="verif-doc-next-panel" style="display:none;">' +
        '<p class="fw-bold mb-2">&#128203; Une fois l’assistant ouvert</p>' +
        '<ol class="small ps-3 mb-2">' +
        '<li>Collez le texte préparé : appuyez sur <kbd>Ctrl</kbd>+<kbd>V</kbd>, puis sur <strong>Entrée</strong>.</li>' +
        '<li>Glissez ce document (téléchargé juste au-dessus) dans la conversation.</li>' +
        '</ol>' +
        '<p class="small mb-2">L’assistant ne peut pas lire votre document sans cette pièce jointe.</p>' +
        htmlVideoGeste('masquer-image') +
        '</div>'
      : '');
}

// Namespace tres simple : une seule instance de ce composant affichee a
// la fois dans toute l'application (comme pour les fenetres ERIP) --
// jamais besoin d'ids parametres. cfg._enregistre/_masquagePulseActif
// sont poses ici, jamais lus ailleurs que par cette fonction.
function cablerVerificationDocument(cfg) {
  // R2 + R15 (2026-09-29) : identite reperee dans le CV avant que la personne ne masque quoi que ce soit.
  if (cfg && cfg.mode === 'texte' && cfg.captureIdentite !== false && typeof cfg.texteInitial === 'string') {
    memoriserIdentiteCaptee(cfg.texteInitial);
  }
  var btnEnregistrer = document.getElementById('verifDocBtnEnregistrer');

  function marquerEnregistre() {
    cfg._enregistre = true;
    btnEnregistrer.classList.remove('bouton-incitation-action');
    btnEnregistrer.classList.add('verif-doc-fige');
    btnEnregistrer.innerHTML = '&#9989; Document enregistré';
    var panneauSuivant = document.getElementById('verifDocNextPanel');
    if (panneauSuivant) { panneauSuivant.style.display = 'block'; }
  }

  if (cfg.mode === 'texte') {
    var champ = document.getElementById('verifDocTextarea');
    // TACHE (point 1, stabilisation Bilan, 2026-08-22) : calque de
    // surbrillance, synchronise sur le contenu ET le defilement du
    // textarea -- rafraichirSurbrillance() reutilise la meme detection
    // que les badges (construireHTMLSurbrillanceDetection()), jamais une
    // 2e logique. Absent si le calque n'existe pas (autres modes/appelants
    // n'ayant pas ce mode, garde-fou standard).
    var surbrillance = document.getElementById('verifDocSurbrillance');
    // TACHE (retour Denis 2026-09-27) : memoire des noms confirmes par
    // croisement avec l'e-mail, pour toute la duree de cette session
    // d'edition -- voir afficherDetectionCoordonnees()/detecterCoordonneesSensibles().
    var nomsConfirmes = (typeof cfg.nomsInitiaux === 'function' && typeof cfg.texteInitial === 'string') ? cfg.nomsInitiaux(cfg.texteInitial) : [];
    var identiteSaisie = (typeof dossier !== 'undefined' && dossier.identite) || {};
    var identiteLue = (_identiteCaptee && _identiteCaptee.suggestionNom) || {};
    nomsConfirmes = nomsConfirmes.concat(nomsDeLaPersonneDans(cfg.texteInitial, [identiteSaisie.prenom, identiteSaisie.nom, identiteLue.prenom, identiteLue.nom]));
    function rafraichirSurbrillance() {
      if (surbrillance) { surbrillance.innerHTML = construireHTMLSurbrillanceDetection(champ.value, nomsConfirmes); }
    }
    // Retour Denis 2026-09-30 : etape PARTAGEE par tous les parcours qui recoivent un CV (Reformuler, Mettre a jour, lettre,
    // entretien, Bilan, Coherence, Un regard sur mon CV, Les mots de votre CV). On y signale, en texte simple et sans rien
    // corriger d'office, une certification mal ecrite (« sSsT ») ou une periode a l'envers (« 2024 - 2021 ») : bouton
    // « Corriger » (remplace dans le texte) ou « Laisser tel quel ». Facultatif, jamais bloquant.
    var zoneIncoherences = document.createElement('div');
    zoneIncoherences.id = 'verifDocIncoherencesZone';
    var zoneDetectionRef = document.getElementById('verifDocDetectionZone');
    if (zoneDetectionRef && zoneDetectionRef.parentNode) { zoneDetectionRef.parentNode.insertBefore(zoneIncoherences, zoneDetectionRef.nextSibling); }
    var incoherencesIgnorees = {};
    var incoherencesAffichees = [];
    function afficherIncoherencesTexte() {
      var qualitesReferentiel = (typeof categorieCompetence !== 'undefined')
        ? Object.keys(categorieCompetence).filter(function (k) { return categorieCompetence[k] === 'Savoir-etre'; }) : [];
      var trouvees = (typeof incoherencesDansTexte === 'function') ? incoherencesDansTexte(champ.value, undefined, qualitesReferentiel) : [];
      incoherencesAffichees = trouvees.filter(function (r) { return !incoherencesIgnorees[r.trouve]; });
      if (!incoherencesAffichees.length) { zoneIncoherences.innerHTML = ''; return; }
      zoneIncoherences.innerHTML = '<div class="small mb-2" style="background:var(--warning-bg-subtle);border:1px solid var(--warning-border);border-radius:8px;padding:0.5rem 0.75rem;">' +
        '<strong>&#128269; À vérifier dans votre CV</strong> (à compléter) : ces passages semblent mal lus ou mal écrits.' +
        incoherencesAffichees.map(function (r, i) {
          return '<div class="d-flex flex-wrap align-items-center gap-2 mt-2"><span>' + echapperAttribut(r.message) + '</span>' +
            (r.suggestion ? '<button type="button" class="btn btn-outline-primary btn-sm" data-corriger-incoherence="' + i + '">Corriger</button>' : '') +
            '<button type="button" class="btn btn-outline-secondary btn-sm" data-ignorer-incoherence="' + i + '">Laisser tel quel</button></div>';
        }).join('') + '</div>';
    }
    zoneIncoherences.addEventListener('click', function (evenement) {
      var bCorriger = evenement.target.closest('[data-corriger-incoherence]');
      var bIgnorer = evenement.target.closest('[data-ignorer-incoherence]');
      if (bCorriger) {
        var r = incoherencesAffichees[Number(bCorriger.getAttribute('data-corriger-incoherence'))];
        if (r && r.suggestion) {
          champ.value = champ.value.split(r.trouve).join(r.suggestion);
          champ.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else if (bIgnorer) {
        var r2 = incoherencesAffichees[Number(bIgnorer.getAttribute('data-ignorer-incoherence'))];
        if (r2) { incoherencesIgnorees[r2.trouve] = true; afficherIncoherencesTexte(); }
      }
    });
    var minuteurIncoherences = null;
    champ.value = separerCoordonneesDetectees(cfg.texteInitial || '');
    afficherDetectionCoordonnees(champ.value, nomsConfirmes);
    rafraichirSurbrillance();
    afficherIncoherencesTexte();
    champ.addEventListener('input', function () {
      afficherDetectionCoordonnees(champ.value, nomsConfirmes);
      rafraichirSurbrillance();
      clearTimeout(minuteurIncoherences);
      minuteurIncoherences = setTimeout(afficherIncoherencesTexte, 400);
      // TACHE (Preparer un entretien, navigation entre documents) : callback
      // optionnelle, distincte de onEnregistre -- garde une trace du brouillon
      // AVANT meme le clic sur Enregistrer, pour ne rien perdre si la
      // personne change de document (CV <-> lettre) sans avoir enregistre.
      // Absente pour le wizard CV/Bilan (usage a un seul document, jamais
      // fournie), aucun effet sur ces 2 parcours.
      if (typeof cfg.onModification === 'function') { cfg.onModification(champ.value); }
    });
    champ.addEventListener('scroll', function () {
      if (surbrillance) { surbrillance.scrollTop = champ.scrollTop; }
    });

    // TACHE (retour Denis 2026-09-26, point 6, suite) : clic sur la croix
    // d'une pilule detectee (voir afficherDetectionCoordonnees) -- delegue
    // sur la zone elle-meme (jamais sur les boutons, recrees a chaque
    // frappe) pour rester cable meme apres un re-rendu. Retire UNIQUEMENT
    // la valeur detectee du texte, jamais une remise a zero du champ.
    var zoneDetection = document.getElementById('verifDocDetectionZone');
    if (zoneDetection) {
      zoneDetection.addEventListener('click', function (evenement) {
        var boutonTout = evenement.target.closest('[data-retirer-toutes-detections]');
        if (boutonTout) {
          (zoneDetection._detections || []).forEach(function (d) { champ.value = retirerDetection(champ.value, d); });
          champ.value = nettoyerApresRetrait(champ.value);
          zoneDetection._nbRetirees = (zoneDetection._nbRetirees || 0) + (zoneDetection._detections || []).length;
          afficherDetectionCoordonnees(champ.value, nomsConfirmes);
          rafraichirSurbrillance();
          if (typeof cfg.onModification === 'function') { cfg.onModification(champ.value); }
          return;
        }
        var bouton = evenement.target.closest('[data-retirer-detection]');
        if (!bouton) { return; }
        var indice = Number(bouton.getAttribute('data-retirer-detection'));
        var detection = zoneDetection._detections && zoneDetection._detections[indice];
        if (!detection) { return; }
        champ.value = retirerDetection(champ.value, detection);
        champ.value = nettoyerApresRetrait(champ.value);
        zoneDetection._nbRetirees = (zoneDetection._nbRetirees || 0) + 1;
        afficherDetectionCoordonnees(champ.value, nomsConfirmes);
        rafraichirSurbrillance();
        if (typeof cfg.onModification === 'function') { cfg.onModification(champ.value); }
      });
    }

    btnEnregistrer.addEventListener('click', function () {
      if (cfg._enregistre) { return; }
      marquerEnregistre();
      if (typeof cfg.onEnregistre === 'function') { cfg.onEnregistre({ mode: 'texte', texte: champ.value }); }
    });
    // TACHE (bouton Retour, wizard) : reaffichage apres un aller-retour --
    // si ce document a deja ete enregistre precedemment, retrouve
    // directement l'etat fige plutot que de faire croire qu'il faut
    // recliquer Enregistrer (etat.texteVerifie/imageEditee, poses par les
    // appelants, servent de temoin -- meme principe deja utilise pour
    // etat.imageEditee avant ce chantier).
    if (cfg._dejaEnregistre) { marquerEnregistre(); }
    return;
  }

  // ---- mode image ----
  var btnMasquageInfo = document.getElementById('verifDocBtnMasquageInfo');
  var btnAgrandir = document.getElementById('verifDocBtnAgrandir');

  // TACHE (guidage par pulse, demande explicite) : un seul signal a la
  // fois. A l'ouverture : pulse BLEU sur "Masquage local" (rappel de
  // confidentialite, bouton d'info), pulse JAUNE sur "Agrandir" (invite a
  // essayer la grande vue). Des qu'un rectangle existe (quelle que soit
  // la vue -- petite ou "Agrandir" -- ou l'action -- dessin ou rotation
  // qui les a effaces), les deux pulses s'arretent et le pulse se
  // deplace seul sur Enregistrer. Jamais sticky : reevalue a chaque
  // changement, y compris apres une rotation qui reinitialise les
  // rectangles.
  function synchroniserPulseMasquage() {
    if (cfg._enregistre) { return; }
    var masque = !!(cfg.etatPartage.rectangles && cfg.etatPartage.rectangles.length);
    btnMasquageInfo.classList.toggle('bouton-incitation-action', !masque);
    btnAgrandir.classList.toggle('pulse-verif-jaune', !masque);
    btnEnregistrer.classList.toggle('bouton-incitation-action', masque);
  }

  var canvas = document.getElementById('verifDocCanvas');
  var redessiner = initialiserCanvasEditeur(canvas, cfg.img, cfg.etatPartage, 560, synchroniserPulseMasquage);

  document.getElementById('verifDocBtnRotGauche').addEventListener('click', function () {
    cfg.etatPartage.rotationDegres = calculerNouvelleRotation(cfg.etatPartage.rotationDegres, 'gauche');
    cfg.etatPartage.rectangles = [];
    redessiner();
    synchroniserPulseMasquage();
  });
  document.getElementById('verifDocBtnRotDroite').addEventListener('click', function () {
    cfg.etatPartage.rotationDegres = calculerNouvelleRotation(cfg.etatPartage.rotationDegres, 'droite');
    cfg.etatPartage.rectangles = [];
    redessiner();
    synchroniserPulseMasquage();
  });
  // TACHE (retour utilisateur : regrouper l'aide en une seule bulle) :
  // "Comment faire ?" disparait comme bouton separe -- son contenu, ainsi
  // que le lien video autrefois affiche en permanence, rejoignent la
  // bulle ouverte par "Masquage local", qui garde sa place et son role
  // dans la paire d'actions principales (seul ce que fait le clic
  // change). Appel direct a ouvrirFenetreERIP() plutot qu'a
  // ouvrirBulleAide() : cette derniere enveloppe tout contenu dans un
  // UNIQUE <p>, incompatible avec plusieurs rubriques structurees.
  btnMasquageInfo.addEventListener('click', function () {
    ouvrirFenetreERIP({
      titre: 'Comment faire ?',
      contenuHTML:
        '<p class="fw-bold mb-1">&#128394;&#65039; Masquer une information</p>' +
        '<p class="small mb-3">Cliquez-glissez sur le document pour dessiner un rectangle noir sur une information ' +
        'à masquer (nom, adresse, téléphone, photo...). Cliquez sur un rectangle existant pour le supprimer. Vous ' +
        'pouvez en dessiner autant que nécessaire.</p>' +
        '<p class="fw-bold mb-1">&#128274; Pourquoi masquer ces informations</p>' +
        '<p class="small mb-3">Rien n’est envoyé nulle part avant votre validation, à l’étape suivante. Masquer vos ' +
        'informations personnelles évite de les transmettre inutilement à l’assistant.</p>' +
        '<p class="fw-bold mb-1">&#128270; Le bouton Agrandir</p>' +
        '<p class="small mb-3">Ouvre une vue plus grande du document : pratique pour masquer précisément une petite ' +
        'zone.</p>' +
        htmlVideoGeste('masquer-image')
    });
  });
  btnAgrandir.addEventListener('click', function () {
    ouvrirGrandEditeurMasquage(cfg.etatPartage, cfg.img, function () { redessiner(); synchroniserPulseMasquage(); });
  });

  synchroniserPulseMasquage();

  btnEnregistrer.addEventListener('click', function () {
    if (cfg._enregistre) { return; }
    btnEnregistrer.disabled = true;
    btnEnregistrer.innerHTML = 'Enregistrement en cours...';
    var canvasFinal = construireCanvasDocumentSecurise(
      cfg.img, cfg.etatPartage.rotationDegres, cfg.etatPartage.rectangles, cfg.etatPartage.echelleAffichageEditeur);
    canvasFinal.toBlob(function (blob) {
      btnEnregistrer.disabled = false;
      btnEnregistrer.classList.remove('bouton-incitation-action');
      telechargerDocumentSecurise(blob, cfg.nomFichierTelecharge);
      marquerEnregistre();
      if (typeof cfg.onEnregistre === 'function') { cfg.onEnregistre({ mode: 'image', blob: blob }); }
    }, 'image/png');
  });

  // Reaffichage apres un aller-retour ("Retour" puis re-avance) : le
  // document a deja ete enregistre une premiere fois -- retrouve
  // directement l'etat fige (voir etat.imageEditee, deja pose par les
  // appelants pour ce meme usage avant ce chantier).
  if (cfg._dejaEnregistre) { marquerEnregistre(); }
}

// ============================================================
// DEPOT DU CV EN PAGE (consigne 28, seance 1, Denis 30/10/2026) : remplace la fenetre ouvrirAssistantDepotCV pour le mode « depot + relecture ».
// Un seul bloc, dans le point 1 de la page du module : choisir un fichier ou coller le texte (deux cartes), relire et masquer (meme composant
// que partout : htmlVerificationDocument), rubrique « Retire du texte, garde chez vous » (identite reperee, corrigeable), Enregistrer.
// Aucune fenetre, aucun bouton « Continuer » ici : le module garde le sien dans la barre du bas (data-barre-bas).
// État PRIVE de la brique (une seule instance affichee a la fois, comme htmlVerificationDocument) ; le module garde le CV valide dans son propre etat.
//   cfg : { cle (identifiant du module), titreDocument, intro, avecIdentite (rubrique + pre-remplissage d'« Identite »), ecrireCV (defaut vrai :
//           memes ecritures dans le dossier que la fenetre : cvAnalyse, cvTexte), fait (le module a deja un document valide), nomFait,
//           texteFait (texte valide, pour « Revoir »), optionnel, nomsInitiaux, rerender(), onDocumentPrepare({type, valeur, fichier, nomFichier}), onPasser(),
//           texteARelire + nomARelire (texte que le module a deja mais pas encore relu, ex. CV deja dans l'application : la brique demarre a la relecture),
//           raccourciTexte + raccourciLibelle (bouton « utiliser le CV deja dans l'application » : son texte part a la relecture),
//           suffixeId (ajoute a tous les identifiants de la zone : obligatoire des que plusieurs zones sont sur la meme page, ex. '-cv', '-lettre'),
//           onFermer() + libelleFermer (bouton « Annuler » du depot a la demande : le module referme la zone) }
// ============================================================
// Une instance par cle (plusieurs zones de depot peuvent vivre sur une meme page : le CV, puis une lettre de recommandation a la demande). Les identifiants du
// composant de relecture sont uniques : une seule zone doit etre en lecture ou en relecture a la fois (les modules l'assurent par leur ordre et leurs verrous).
var _depotPages = {};
function _depotPageEtat(cfg) {
  if (!_depotPages[cfg.cle]) {
    _depotPages[cfg.cle] = { cle: cfg.cle, phase: null, jeton: 0, fichier: null, nom: '', texteRaw: '', texte: '', brouillon: null, message: '', ocr: false, info: null, champs: null, identiteAvant: undefined };
  }
  return _depotPages[cfg.cle];
}
// Sans argument : toutes les zones ; avec une cle : cette zone ; avec « prefixe* » : les zones dont la cle commence ainsi.
function reinitialiserDepotCVEnPage(cle) {
  Object.keys(_depotPages).forEach(function (k) {
    var vise = (cle === undefined) || (cle === k) || (/\*$/.test(String(cle)) && k.indexOf(String(cle).slice(0, -1)) === 0);
    if (vise) { _depotPageAbandonner(_depotPages[k]); delete _depotPages[k]; }
  });
}
// Abandon (autre fichier, annulation) : le document non valide ne laisse rien derriere lui (meme regle que la fermeture de la fenetre).
function _depotPageAbandonner(s) {
  if (!s) { return; }
  if (s.identiteAvant !== undefined) { _identiteCaptee = s.identiteAvant; }
  s.identiteAvant = undefined; s.fichier = null; s.nom = ''; s.texteRaw = ''; s.texte = ''; s.brouillon = null; s.message = ''; s.info = null; s.champs = null; s.ocr = false; s.externe = false;
  s.jeton++;
}
function _depotPageTelAffiche(d) {
  var c = String(d || '').replace(/[^0-9]/g, '');
  return c.length === 10 ? c.replace(/(\d{2})(?=\d)/g, '$1.') : String(d || '');   // un point tous les deux chiffres, comme partout
}
var _DEPOT_CHAMPS = [['prenom', 'Prénom'], ['nom', 'Nom'], ['telephone', 'Téléphone'], ['email', 'Courriel'], ['codePostal', 'Code postal'], ['ville', 'Ville']];
function _depotPageIdentiteVide() { return { civilite: null, nom: '', prenom: '', adresse: '', codePostal: '', telephone: '', email: '', ville: '' }; }
function _depotPageNormaliser(k, v) {
  v = String(v || '').trim();
  return k === 'telephone' ? v.replace(/[^0-9+]/g, '') : v;
}
// Valeurs de la rubrique : ce que le CV vient de donner (identite reperee, depuis le TEXTE ORIGINAL), sinon ce que l'application garde deja.
function _depotPageChampsInitiaux(texteOriginal) {
  var r = (typeof extraireIdentiteCapteeDepuisTexte === 'function') ? extraireIdentiteCapteeDepuisTexte(texteOriginal) : null;
  var existant = (typeof dossier !== 'undefined' && dossier.identite) || {};
  // Un CV d'une autre personne (nom ou prénom repérés différents de ceux gardés) ne reprend rien de l'ancienne fiche : sinon une adresse ou un téléphone
  // que le nouveau CV ne donne pas resterait ceux de la personne d'avant.
  if (r) {
    var _minuscule = function (t) { return String(t || '').trim().toLocaleLowerCase('fr-FR'); };
    var _chiffres = function (t) { return String(t || '').replace(/[^0-9]/g, ''); };
    var v = r.valeurs || {}, sg = r.suggestionNom || {};
    var autreNom = (v.nom || sg.nom) && existant.nom && _minuscule(v.nom || sg.nom) !== _minuscule(existant.nom);
    var autrePrenom = (v.prenom || sg.prenom) && existant.prenom && _minuscule(v.prenom || sg.prenom) !== _minuscule(existant.prenom);
    var autreMail = v.email && existant.email && _minuscule(v.email) !== _minuscule(existant.email);
    var autreTel = v.telephone && existant.telephone && _chiffres(v.telephone) !== _chiffres(existant.telephone);
    if (autreNom || autrePrenom || autreMail || autreTel) { existant = {}; }
  }
  var champs = {};
  _DEPOT_CHAMPS.concat([['adresse', 'Adresse']]).forEach(function (c) {
    var k = c[0];
    var capte = r && r.valeurs && r.valeurs[k] ? String(r.valeurs[k]) : '';
    champs[k] = capte || String(existant[k] || '');
  });
  return { champs: champs, capte: r };
}
function _depotPageHtmlGarde(cfg, s) {
  var sfx = cfg.suffixeId || '';
  if (!cfg.avecIdentite) { return ''; }
  if (!s.champs) {
    var ini = _depotPageChampsInitiaux(s.texte);
    s.champs = ini.champs; s.suggestionNom = ini.capte ? ini.capte.suggestionNom : null; s.captePresent = !!ini.capte;
    s.captes = ini.capte && ini.capte.valeurs ? ini.capte.valeurs : {};
  }
  if (!s.captePresent) { return ''; }
  var existant = (typeof dossier !== 'undefined' && dossier.identite) || {};
  var champHtml = function (k, lib) {
    var ancien = String(existant[k] || '').trim();
    var nouveau = _depotPageNormaliser(k, s.champs[k]);
    var remplace = ancien && s.captes[k] && _depotPageNormaliser(k, ancien) !== nouveau;
    return '<div><label for="depotPageChamp_' + k + sfx + '">' + lib + '</label>' +
      '<input id="depotPageChamp_' + k + sfx + '" class="form-control" data-depot-champ="' + k + '" value="' + echapperAttribut(k === 'telephone' ? _depotPageTelAffiche(s.champs[k]) : s.champs[k]) + '">' +
      (remplace ? '<span class="small text-muted">Remplace ce qui est enregistré : ' + echapperAttribut(ancien) + '</span>' : '') + '</div>';
  };
  var suggestion = (s.suggestionNom && !s.champs.nom && !s.champs.prenom)
    ? '<p class="small mb-2">Vous vous appelez peut-être <strong>' + echapperAttribut(s.suggestionNom.prenom + ' ' + s.suggestionNom.nom) + '</strong> ? ' +
      '<button type="button" class="btn btn-sm btn-outline-secondary ms-1" id="depotPageSuggestionNom' + sfx + '">Utiliser ce prénom et ce nom</button></p>' : '';
  // La rue est repérée dans le CV depuis le 19/12/2026 : la mention le dit, et prévient comme pour les autres champs quand elle remplace l'adresse enregistrée.
  var mentionAdresse = s.captes.adresse ? '· repérée dans votre CV, à vérifier' : '· à compléter';
  var ancienneAdresse = String(existant.adresse || '').trim();
  var adresseRemplacee = ancienneAdresse && s.captes.adresse && _depotPageNormaliser('adresse', ancienneAdresse) !== _depotPageNormaliser('adresse', s.champs.adresse)
    ? '<span class="small text-muted">Remplace ce qui est enregistré : ' + echapperAttribut(ancienneAdresse) + '</span>' : '';
  return '<div class="depot-garde"><h4>&#127968; Retiré du texte, gardé chez vous</h4>' +
    '<p class="small mb-1">Ce que vous retirez du texte <strong>n’est pas envoyé à l’assistant</strong>. Mais l’application le garde <strong>sur votre appareil</strong> pour <strong>pré-remplir votre CV et votre lettre de motivation</strong>. Vérifiez ces informations : si elles ont changé (nouvelle adresse, nouveau numéro), corrigez-les ici, elles seront reprises telles quelles. <strong>Vous les reverrez une dernière fois juste avant de créer votre CV ou votre lettre.</strong></p>' +
    suggestion +
    '<div class="depot-champs">' + _DEPOT_CHAMPS.map(function (c) { return champHtml(c[0], c[1]); }).join('') +
    '<div class="depot-champ-large"><label for="depotPageChamp_adresse' + sfx + '">Adresse (rue) <span class="fw-normal">' + mentionAdresse + '</span></label>' +
    '<input id="depotPageChamp_adresse' + sfx + '" class="form-control" data-depot-champ="adresse" value="' + echapperAttribut(s.champs.adresse) + '" placeholder="Numéro et nom de la rue">' + adresseRemplacee + '</div></div>' +
    '<p class="small text-muted mt-2 mb-0">Rien n’est enregistré dans votre navigateur : ces informations restent dans l’application tant que cette page est ouverte, et partent avec votre sauvegarde (la disquette) si vous en faites une.</p></div>';
}
// Nom du document au milieu d'une phrase : « CV » reste tel quel, « Lettre de motivation » devient « lettre de motivation ».
function _depotPageNomPhrase(titre) {
  titre = String(titre || 'CV');
  return /^[A-Z]{2,}\b/.test(titre) ? titre : titre.charAt(0).toLowerCase() + titre.slice(1);
}
function _depotPageAmorcer(cfg, s) {
  if (!s.phase && !cfg.fait && cfg.texteARelire) {
    s.texte = String(cfg.texteARelire); s.texteRaw = ''; s.fichier = null; s.nom = cfg.nomARelire || ''; s.info = 'texte'; s.externe = true;
    s.identiteAvant = _identiteCaptee; s.phase = 'relecture';
  }
}
// Explication rangée (consignes 804, 809) : une phrase reste visible (à compléter), le détail s'ouvre d'une touche, fermé au départ. Une seule source pour tous les écrans.
// Ce qui est ouvert le reste quand l'écran se redessine après un choix (rien ne se referme au toucher).
var _explicationsCles = [], _explicationsOuvertes = {};
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('toggle', function (ev) {
    var d = ev.target, n = d && d.getAttribute ? d.getAttribute('data-explication') : null;
    if (n !== null) { _explicationsOuvertes[n] = d.open; }
  }, true);
}
function htmlExplicationRepliee(titre, corpsHtml, visibleHtml) {
  var cle = titre + '|' + corpsHtml, n = _explicationsCles.indexOf(cle);
  if (n < 0) { n = _explicationsCles.push(cle) - 1; }
  return (visibleHtml ? '<p class="depot-assurance">' + visibleHtml + '</p>' : '') +
    '<details class="depot-comment" data-explication="' + n + '"' + (_explicationsOuvertes[n] ? ' open' : '') + '><summary>' + titre + '</summary>' + corpsHtml + '</details>';
}
// Explications du dépôt rangées (relevé des cinq règles, Denis, 11/12/2026) : une phrase rassurante reste visible, le reste est derrière « Comment ça marche ? », fermé au départ.
// cfg.nomAffiche : nom à écrire si le titre du document ne se lit pas dans la phrase. cfg.attention : mise en garde qui reste visible. cfg.ensuite : l'étape d'après, propre à l'écran.
function _depotPageExplications(cfg, nomDoc) {
  var f = /^(lettre|préparation)/.test(nomDoc);
  return '<p class="depot-assurance"><span aria-hidden="true">&#128274;</span> <strong>Votre ' + echapperAttribut(cfg.nomAffiche || nomDoc) + ' n’est envoyé' + (f ? 'e' : '') + ' nulle part.</strong></p>' +
    (cfg.attention ? '<p class="small">' + cfg.attention + '</p>' : '') +
    htmlExplicationRepliee('Comment ça marche ?', '<ul>' +
    '<li>Déposez-' + (f ? 'la' : 'le') + ' sous la forme que vous avez : PDF, Word, texte, photo ou capture d’écran.</li>' +
    '<li>' + (f ? 'Elle est lue' : 'Il est lu') + ' directement dans votre navigateur.</li>' +
    '<li>Vous ' + (f ? 'la' : 'le') + ' relisez et <strong>masquez vous-même</strong> ce que vous voulez garder pour vous : rien n’est masqué à votre place.</li>' +
    (cfg.ensuite ? '<li>' + cfg.ensuite + '</li>' : '') + '</ul>');
}
function htmlDepotCVEnPage(cfg) {
  var s = _depotPageEtat(cfg);
  var sfx = cfg.suffixeId || '';
  _depotPageAmorcer(cfg, s);
  var phase = s.phase || (cfg.fait ? 'fait' : 'depot');
  var titreDoc = cfg.titreDocument || 'CV';
  var nomDoc = _depotPageNomPhrase(titreDoc);
  var ligneFichier = function (avecAutre) {
    return '<div class="depot-fichier"><span>&#128193; <strong>' + echapperAttribut(s.nom || 'texte collé') + '</strong></span>' +
      (avecAutre ? '<button type="button" class="btn btn-outline-secondary btn-sm" id="depotPageAutre' + sfx + '">' + (s.fichier ? 'Choisir un autre fichier' : (s.externe ? 'Déposer un autre ' + echapperAttribut(nomDoc) : 'Recoller un autre texte')) + '</button>' : '') + '</div>';
  };
  var bandeauInfo = function (gras, reste) {
    return '<div class="depot-info"><p class="mb-0 small"><strong>&#128161; ' + gras + '</strong> - ' + reste + '</p></div>';
  };
  if (phase === 'collage') {
    return '<p class="small text-muted mb-1">Collez ici le texte de votre ' + echapperAttribut(nomDoc) + ' :</p>' +
      '<textarea class="form-control mb-2" rows="8" id="depotPageTexte' + sfx + '" placeholder="Collez votre texte ici..."></textarea>' +
      '<button type="button" class="btn btn-primary btn-sm" id="depotPageLireTexte' + sfx + '" disabled>Relire et masquer ce texte</button> ' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" id="depotPageAnnuler' + sfx + '">Annuler</button>';
  }
  if (phase === 'lecture') {
    return ligneFichier(false) + (s.ocr
      ? bandeauInfo('Document image détecté', 'l’application lit le texte de l’image.') +
        '<p class="text-muted small mb-0" aria-live="polite" id="depotPagePct' + sfx + '">Lecture du document en cours... 0 %</p><div class="depot-barre"><span id="depotPageBarre' + sfx + '"></span></div>'
      : '<p class="text-muted small mb-0" aria-live="polite">&#8987; Analyse du document en cours...</p>');
  }
  if (phase === 'relecture') {
    var info = !s.fichier ? '' : (s.info === 'image'
      ? bandeauInfo('Texte lu dans votre image', 'relisez-le : une lecture automatique peut se tromper.')
      : bandeauInfo('Document texte détecté', 'le texte de votre ' + echapperAttribut(nomDoc) + ' a été lu directement.'));
    // Texte très court (audit du 22/11/2026) : un « CV » de quelques mots passait sans un mot jusqu'à l'assistant. Avertissement seulement, jamais un blocage (même seuil que la détection des fichiers).
    var nbMotsDepose = String(s.texte || '').trim().split(/\s+/).filter(Boolean).length;
    var infoCourt = (nbMotsDepose > 0 && nbMotsDepose < SEUIL_MOTS_PEU_DE_TEXTE)
      ? bandeauInfo('Texte très court', 'seulement ' + nbMotsDepose + ' mot' + (nbMotsDepose > 1 ? 's' : '') + ' : l’assistant aura peu de matière. Vous pouvez compléter le texte ci-dessous avant d’enregistrer.') : '';
    return ligneFichier(true) + info + infoCourt + '<hr>' +
      htmlVerificationDocument({ mode: 'texte', titreDocument: titreDoc, etapeLabel: 'Relire et masquer', titre: 'Vérifier le texte de votre ' + nomDoc, htmlAvantEnregistrer: _depotPageHtmlGarde(cfg, s) });
  }
  if (phase === 'fait') {
    var id = (cfg.avecIdentite && typeof dossier !== 'undefined' && dossier.identite) || null;
    var gardes = id ? [[id.prenom, id.nom].filter(Boolean).join(' '), _depotPageTelAffiche(id.telephone), id.email,
      [id.adresse, [id.codePostal, id.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean) : [];
    return '<div class="cv-section" style="margin-top:.2rem;"><strong>&#9989; ' + (cfg.libelleFait ? cfg.libelleFait : 'Déposé et relu') + '</strong> ' + (cfg.libelleFait ? '' : (cfg.nomFait ? echapperAttribut(cfg.nomFait) : 'texte collé')) + '</div>' +
      (gardes.length ? '<p class="small mt-2 mb-1"><strong>Gardé chez vous pour pré-remplir votre CV et votre lettre :</strong> ' + echapperAttribut(gardes.join(' · ')) + '</p>' : '') +
      '<button type="button" class="btn btn-outline-secondary btn-sm mt-1" id="depotPageChanger' + sfx + '">Changer de ' + echapperAttribut(nomDoc) + '</button>' +
      (cfg.texteFait ? '<details class="mt-2"><summary class="small depot-revoir" style="cursor:pointer;">Revoir le texte relu et masqué</summary>' +
        '<div class="depot-texte-revu mt-2">' + echapperAttribut(cfg.texteFait) + '</div></details>' : '');
  }
  // phase 'depot' : deux cartes de meme poids (maquette validee par Denis, presentation A)
  return (cfg.intro ? '<p>' + cfg.intro + '</p>' : _depotPageExplications(cfg, nomDoc)) +
    (s.message ? '<div class="alert alert-warning small">' + echapperAttribut(s.message) + '</div>' : '') +
    // Petite vidéo « importer son CV » : seulement pour le CV (la page Cohérence a trois zones de dépôt, la même vidéo ne s'y répète pas).
    (titreDoc === 'CV' && typeof htmlVideoGeste === 'function' ? htmlVideoGeste('importer-cv') : '') +
    '<input type="file" id="depotPageFichier' + sfx + '" class="visually-hidden" accept=".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp,.heic" tabindex="-1">' +
    '<div class="depot-choix">' +
    '<div class="depot-carte" id="depotPageZone' + sfx + '"><span class="depot-carte-icone" aria-hidden="true">&#128196;</span><span class="depot-carte-titre">Un fichier</span>' +
    '<div class="depot-formats"><span>PDF</span><span>Word</span><span>Texte</span><span>Photo</span></div>' +
    '<button type="button" class="btn btn-primary" id="depotPageChoisir' + sfx + '">Choisir un fichier</button>' +
    '<p class="depot-carte-petit">ou glissez-le ici</p></div>' +
    '<div class="depot-carte depot-carte-texte"><span class="depot-carte-icone" aria-hidden="true">&#128203;</span><span class="depot-carte-titre">Du texte copié</span>' +
    '<p class="depot-carte-petit">Votre ' + echapperAttribut(nomDoc) + ' est déjà dans un document ouvert ? Copiez-le, puis collez-le.</p>' +
    '<button type="button" class="btn btn-outline-primary" id="depotPageColler' + sfx + '">Coller le texte</button></div></div>' +
    (cfg.raccourciTexte ? '<div class="mb-2"><button type="button" class="btn btn-outline-primary btn-sm" id="depotPageRaccourci' + sfx + '">' + (cfg.raccourciLibelle || ('Utiliser mon ' + echapperAttribut(nomDoc) + ' déjà dans l’application')) + '</button></div>' : '') +
    ((cfg.fait || cfg.texteARelire) ? '<button type="button" class="btn btn-outline-secondary btn-sm" id="depotPageAnnuler' + sfx + '">Annuler : garder mon ' + echapperAttribut(nomDoc) + ' actuel</button> ' : '') +
    (cfg.optionnel ? '<button type="button" class="btn btn-outline-secondary btn-sm" id="depotPagePasser' + sfx + '">Passer cette étape</button>' : '') +
    (typeof cfg.onFermer === 'function' ? '<button type="button" class="btn btn-outline-secondary btn-sm" id="depotPageFermer' + sfx + '">' + (cfg.libelleFermer || 'Annuler') + '</button>' : '') +
    (typeof cfg.jeNaiPasDeCv === 'function' ? '<div class="mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" id="depotPageSansCv' + sfx + '">Je n’ai pas de CV</button></div>' : '');
}
// Lecture du fichier : meme analyse que la fenetre (texte lu directement, sinon lecture automatique de l'image).
function _depotPageLire(cfg, f) {
  var s = _depotPageEtat(cfg);
  var avant = _identiteCaptee;
  _depotPageAbandonner(s);
  var jeton = s.jeton;
  s.fichier = f; s.nom = f.name || 'document'; s.phase = 'lecture';
  s.identiteAvant = avant;
  cfg.rerender();
  var echec = function (message) { if (jeton !== s.jeton) { return; } _depotPageAbandonner(s); s.phase = 'depot'; s.message = message; cfg.rerender(); };
  analyserDocumentDepose(f).then(function (r) {
    if (jeton !== s.jeton) { return; }
    if (r.recommandation && r.recommandation.texteDisponible) {
      s.texteRaw = r.texteExtrait || ''; s.texte = s.texteRaw; s.info = 'texte'; s.phase = 'relecture'; cfg.rerender();
      return;
    }
    s.ocr = true; cfg.rerender();
    return chargerImageDepuisFichier(f).then(function (img) {
      return extraireTexteParOCR(img, function (pct) {
        if (jeton !== s.jeton) { return; }
        var b = document.getElementById('depotPageBarre' + (cfg.suffixeId || '')), l = document.getElementById('depotPagePct' + (cfg.suffixeId || ''));
        if (b) { b.style.width = pct + '%'; }
        if (l) { l.textContent = 'Lecture du document en cours... ' + pct + ' %'; }
      });
    }).then(function (texte) {
      if (jeton !== s.jeton) { return; }
      s.texte = texte || ''; s.texteRaw = ''; s.info = 'image'; s.phase = 'relecture'; cfg.rerender();
    }).catch(function () { echec('La lecture automatique du document a échoué. Vous pouvez choisir un autre fichier, ou coller le texte vous-même.'); });
  }).catch(function (erreur) { echec('Impossible de lire ce fichier (' + ((erreur && erreur.message) || 'erreur') + ').'); });
}
// Ce que la personne a verifie dans la rubrique « garde chez vous » pre-remplit « Identite » (CV et lettre). Jamais « enregistre » : la verification
// de la derniere etape, juste avant la mise en page, reste le filet de securite (consigne 80).
function _depotPageAppliquerIdentite(s) {
  if (!s.champs || !s.captePresent || typeof dossier === 'undefined') { return; }
  dossier.identite = dossier.identite || _depotPageIdentiteVide();
  var remplace = false;
  Object.keys(s.champs).forEach(function (k) {
    var v = _depotPageNormaliser(k, s.champs[k]);
    if (!v) { return; }
    var ancien = _depotPageNormaliser(k, dossier.identite[k]);
    if (ancien && ancien !== v) { remplace = true; }
    dossier.identite[k] = v;
    if (typeof _identiteCapteeMarques !== 'undefined') { _identiteCapteeMarques[k] = true; }
    if (_identiteCaptee && _identiteCaptee.valeurs) { _identiteCaptee.valeurs[k] = v; }
  });
  if (remplace) { dossier.identiteEnregistree = false; }
  if (typeof retirerCodePostalEtVilleDeLAdresse === 'function') { retirerCodePostalEtVilleDeLAdresse(); }
}
function cablerDepotCVEnPage(cfg) {
  var s = _depotPageEtat(cfg);
  var sfx = cfg.suffixeId || '';
  _depotPageAmorcer(cfg, s);
  var phase = s.phase || (cfg.fait ? 'fait' : 'depot');
  var q = function (id) { return document.getElementById(id + sfx); };
  var versPhase = function (p) { s.phase = p; cfg.rerender(); };
  var autre = q('depotPageAutre');
  if (autre) { autre.addEventListener('click', function () { _depotPageAbandonner(s); versPhase('depot'); }); }
  var annuler = q('depotPageAnnuler');
  if (annuler) { annuler.addEventListener('click', function () { _depotPageAbandonner(s); versPhase(null); }); }
  var changer = q('depotPageChanger');
  if (changer) { changer.addEventListener('click', function () { s.message = ''; versPhase('depot'); }); }
  if (phase === 'depot') {
    var input = q('depotPageFichier'), zone = q('depotPageZone');
    q('depotPageChoisir').addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { if (input.files && input.files.length) { _depotPageLire(cfg, input.files[0]); } });
    ['dragenter', 'dragover'].forEach(function (nom) { zone.addEventListener(nom, function (e) { e.preventDefault(); zone.classList.add('survol'); }); });
    zone.addEventListener('dragleave', function (e) { e.preventDefault(); zone.classList.remove('survol'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault(); zone.classList.remove('survol');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) { _depotPageLire(cfg, f); }
    });
    q('depotPageColler').addEventListener('click', function () { s.message = ''; versPhase('collage'); });
    var raccourci = q('depotPageRaccourci');
    if (raccourci) {
      raccourci.addEventListener('click', function () {
        var avant = _identiteCaptee;
        _depotPageAbandonner(s);
        s.identiteAvant = avant; s.texte = String(cfg.raccourciTexte); s.nom = cfg.nomARelire || ''; s.info = 'texte'; s.externe = true;
        versPhase('relecture');
      });
    }
    var fermer = q('depotPageFermer');
    if (fermer) { fermer.addEventListener('click', function () { _depotPageAbandonner(s); s.phase = null; cfg.onFermer(); }); }
    var sansCv = q('depotPageSansCv');
    if (sansCv) { sansCv.addEventListener('click', function () { _depotPageAbandonner(s); s.phase = null; cfg.jeNaiPasDeCv(); }); }
    var passer = q('depotPagePasser');
    if (passer) { passer.addEventListener('click', function () { if (typeof cfg.onPasser === 'function') { cfg.onPasser(); } }); }
  } else if (phase === 'collage') {
    var zoneTexte = q('depotPageTexte'), btnLire = q('depotPageLireTexte');
    zoneTexte.focus();
    zoneTexte.addEventListener('input', function () { btnLire.disabled = !zoneTexte.value.trim(); });
    btnLire.addEventListener('click', function () {
      var avant = _identiteCaptee, texte = zoneTexte.value;
      _depotPageAbandonner(s);
      s.identiteAvant = avant; s.texte = texte; s.info = 'texte';
      versPhase('relecture');
    });
  } else if (phase === 'relecture') {
    if (cfg.avecIdentite && typeof memoriserIdentiteCaptee === 'function') { memoriserIdentiteCaptee(s.texte); }
    document.querySelectorAll('[data-depot-champ]').forEach(function (i) {
      if (i.id !== 'depotPageChamp_' + i.getAttribute('data-depot-champ') + sfx) { return; }   // champ d'une autre zone de la page
      i.addEventListener('input', function () { s.champs[i.getAttribute('data-depot-champ')] = i.value; });
    });
    var sugg = q('depotPageSuggestionNom');
    if (sugg) {
      sugg.addEventListener('click', function () {
        s.champs.prenom = s.suggestionNom.prenom; s.champs.nom = s.suggestionNom.nom;
        q('depotPageChamp_prenom').value = s.champs.prenom; q('depotPageChamp_nom').value = s.champs.nom;
      });
    }
    cablerVerificationDocument({
      mode: 'texte',
      captureIdentite: false,
      titreDocument: cfg.titreDocument || 'CV',
      texteInitial: s.brouillon != null ? s.brouillon : s.texte,
      nomsInitiaux: cfg.nomsInitiaux,
      onModification: function (valeur) { s.brouillon = valeur; },
      onEnregistre: function (resultat) {
        if (cfg.ecrireCV !== false && typeof dossier !== 'undefined') {
          dossier.cvAnalyse = true;
          // La version relue et masquée, jamais le texte brut du fichier : ce champ est recopié dans certains messages à l'assistant (consigne 1001).
          if (s.fichier) { dossier.cvTexte = resultat.texte || ''; }
        }
        if (cfg.avecIdentite) { _depotPageAppliquerIdentite(s); }
        var documentPrepare = { type: 'texte', valeur: resultat.texte, fichier: s.fichier || null, nomFichier: s.fichier ? s.fichier.name : '', texteOriginal: s.texte };
        s.identiteAvant = undefined; s.phase = null; s.brouillon = null;
        cfg.onDocumentPrepare(documentPrepare);
      }
    });
  }
}

// TACHE (RC-02, Vague 3, 2026-08-22) : fonction PLATEFORME, generique --
// reprend un texte deja pret (deja relu/valide ailleurs) et l'envoie
// directement a la structuration en champs, sans jamais redemander de
// depot ni de relecture. options : { mode, onTerminer }.
// TACHE (retour Denis 2026-09-19, "je ne veux pas de fenetre a part") :
// n'ouvre plus ouvrirAssistantDepotCV() (ancien wizard modal, etape 3) --
// passe desormais par le sous-etat EN PAGE _etatBilan.organisation (voir
// htmlBilanOrganisation()/brancherEvenementsOrganisation(), js/app.js).
// Seul appelant reel a ce jour : assurerCVStructure() ci-dessous (Bilan) --
// la fonction reste ecrite pour rester generique (options.mode), mais son
// point de sortie (_etatBilan) est desormais propre au Bilan ; un futur
// appelant hors Bilan devra generaliser ce point avant de l'utiliser.
function structurerTexteExistant(texte, options) {
  options = options || {};
  if (typeof _etatBilan === 'undefined' || !_etatBilan) { return; }
  _etatBilan.organisation = { ecran: 'choix-assistant', onTerminer: options.onTerminer };
  if (typeof pageBilanCandidature === 'function') { pageBilanCandidature(); }
}

// TACHE (Carte 3 "accompagne du debut a la fin", 2026-08-24, DECISION DE
// DENIS) : fonction PLATEFORME, generique -- garantit qu'un CV structure
// (dossierAStructureExperiences()) existe avant d'executer une action qui
// en depend. Deja structure -> callback() immediat. Sinon, structure le
// CV via structurerTexteExistant() ci-dessus (meme mecanisme deja eprouve,
// extraction-cv.md) puis callback() une fois la structure obtenue.
// Volontairement PAS specifique au Bilan ni a la Carte 3 : tout futur
// module ayant le meme prerequis (ATS, coherence transversale,
// preparation entretien...) appelle cette meme fonction plutot que d'en
// ecrire une copie -- capacite reutilisable de l'application, jamais un
// detour propre a un seul parcours.
function assurerCVStructure(callback) {
  if (dossierAStructureExperiences()) { callback(); return; }
  var candidature = (typeof bilanObtenirCandidature === 'function') ? bilanObtenirCandidature() : null;
  var texteCV = (candidature && candidature.cv) || dossier.cvTexte || '';
  // TACHE (retour utilisateur, 2026-08-24, CORRIGE) : explique AVANT
  // d'ouvrir le passage par l’assistant a quoi il sert. Premiere version disait "ce
  // n'est pas un nouveau bilan" -- ecartee par Denis : meme dit pour
  // rassurer, ca plante l'idee de repetition dans la tete de la personne.
  // Formulation desormais uniquement positive/prospective (ce que ca va
  // permettre), jamais ce que ce n'est pas.
  confirmerAction(
    'Organiser votre CV',
    'Nous allons organiser votre CV en rubriques (expériences, formations…) pour pouvoir vous proposer, juste après, les corrections identifiées lors de votre bilan directement au bon endroit. Cette étape passe par l’assistant et ne dure que quelques instants.',
    'Continuer', 'btn-primary',
    function () {
      structurerTexteExistant(texteCV, {
        onTerminer: function () { callback(); }
      });
    }
  );
}

// ============================================================
// EDITEUR DE DOCUMENT (Tache 3, Etape 2)
// ------------------------------------------------------------
// Petit editeur volontairement limite : rotation, rectangles noirs,
// suppression d'un rectangle -- jamais un logiciel de retouche complet.
// Fonctionne a l'identique pour une image et un PDF scanne (converti de
// facon transparente en image via pdf.js, deja utilise ailleurs dans
// l'application pour l'extraction de texte).
// ============================================================

// Fonctions PURES (aucune dependance au DOM/canvas), testables isolement.

// Trouve l'INDEX du dernier rectangle (le plus recent, dessine au-dessus)
// contenant le point (x, y), ou -1 si aucun. Utilise pour le clic de
// suppression.
function trouverRectangleSousPoint(rectangles, x, y) {
  for (var i = (rectangles || []).length - 1; i >= 0; i--) {
    var r = rectangles[i];
    if (x >= r.x && x <= r.x + r.largeur && y >= r.y && y <= r.y + r.hauteur) { return i; }
  }
  return -1;
}

// Cycle de rotation par pas de 90°, toujours ramene entre 0 et 359.
function calculerNouvelleRotation(rotationActuelle, sens) {
  var delta = (sens === 'gauche') ? -90 : 90;
  return ((rotationActuelle || 0) + delta + 360) % 360;
}

// Convertit un rectangle exprime en coordonnees d'AFFICHAGE (canvas mis a
// l'echelle pour tenir dans la fenetre) vers des coordonnees a la
// RESOLUTION REELLE du document -- indispensable pour ne pas envoyer une
// version degradee a l’assistant au moment de generer le document securise.
function convertirRectanglePourExport(rectangleAffichage, echelleAffichage) {
  var e = echelleAffichage || 1;
  return {
    x: rectangleAffichage.x / e,
    y: rectangleAffichage.y / e,
    largeur: rectangleAffichage.largeur / e,
    hauteur: rectangleAffichage.hauteur / e
  };
}

// TACHE 3 (transparence PDF/image) : point d'entree unique, quel que soit
// le format d'origine -- retourne toujours une <img> chargee, prete a
// dessiner sur un canvas. La personne n'a jamais besoin de savoir si son
// document etait un PDF ou une image.
function chargerImageDepuisFichier(fichier) {
  var nom = (fichier.name || '').toLowerCase();
  if (nom.endsWith('.pdf')) { return chargerPremierePagePDFCommeImage(fichier); }
  return new Promise(function (resoudre, rejeter) {
    var url = URL.createObjectURL(fichier);
    var img = new Image();
    img.onload = function () { resoudre(img); };
    img.onerror = function () { rejeter(new Error('Impossible de charger ce document.')); };
    img.src = url;
  });
}

// Convertit la 1ere page d'un PDF en image, via pdf.js -- reutilise
// exactement le meme chargement paresseux que lireFichierCV() (Tache 1,
// moteur d'import), aucune logique dupliquee.
function chargerPremierePagePDFCommeImage(fichier) {
  var promessePdfLib = window.pdfjsLib
    ? Promise.resolve()
    : chargerScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  return promessePdfLib.then(function () {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    return fichier.arrayBuffer();
  }).then(function (donnees) {
    return window.pdfjsLib.getDocument({ data: donnees }).promise;
  }).then(function (pdf) {
    return pdf.getPage(1);
  }).then(function (page) {
    var viewport = page.getViewport({ scale: 2 });
    var canvasTemp = document.createElement('canvas');
    canvasTemp.width = viewport.width;
    canvasTemp.height = viewport.height;
    var ctxTemp = canvasTemp.getContext('2d');
    return page.render({ canvasContext: ctxTemp, viewport: viewport }).promise.then(function () {
      return new Promise(function (resoudre, rejeter) {
        var img = new Image();
        img.onload = function () { resoudre(img); };
        img.onerror = function () { rejeter(new Error('Impossible de convertir la page PDF en image.')); };
        img.src = canvasTemp.toDataURL('image/png');
      });
    });
  });
}

// TACHE (chantier OCR, 2026-09-27, decision de Denis : remplacer le
// masquage par rectangles par une extraction de texte pour la plupart des
// modules -- voir docs/PLAN_CORRECTIONS_TRANSVERSALES_2026-09-26.md) :
// extrait le texte d'une image deja chargee (chargerImageDepuisFichier()
// ci-dessus) via Tesseract.js (OCR), charge a la demande (chargerScript(),
// meme mecanisme que pdf.js juste au-dessus) -- jamais charge tant que
// personne ne depose une image. onProgression(pourcentage) optionnel, pour
// afficher un avancement (l'OCR peut prendre 10 a 20 secondes).
function extraireTexteParOCR(img, onProgression) {
  var promesseTesseract = (typeof window.Tesseract !== 'undefined')
    ? Promise.resolve()
    : chargerScript('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.4/tesseract.min.js');
  // Une lecture d'une image donnee ; debut/fin = tranche de 0 a 100 % de l'avancement.
  function lire(image, debut, fin, enColonne) {
    var options = {
      logger: function (m) {
        if (typeof onProgression === 'function' && m.status === 'recognizing text') {
          onProgression(Math.round(debut + (fin - debut) * (m.progress || 0)));
        }
      }
    };
    // Lecture de contrôle en « une seule colonne » : elle retrouve un titre posé à côté des coordonnées, sur un bandeau de couleur (24/12/2026).
    var lecture = !enColonne ? window.Tesseract.recognize(image, 'fra', options)
      : window.Tesseract.createWorker('fra', 1, options).then(function (lecteur) {
        return lecteur.setParameters({ tessedit_pageseg_mode: '4' })
          .then(function () { return lecteur.recognize(image); })
          .then(function (r) { lecteur.terminate(); return r; }, function (e) { lecteur.terminate(); throw e; });
      });
    return lecture.then(function (resultat) {
      return recollerCourriels((resultat && resultat.data && resultat.data.text) || '');
    });
  }
  // TACHE (retour de test de Denis, 2026-09-29) : deuxieme lecture sur l'image
  // en noir et blanc. Une colonne laterale foncee (competences, langues,
  // certifications, centres d'interet...) est invisible pour la lecture
  // standard : ces informations n'arrivaient jamais a l'assistant. La seconde
  // lecture les retrouve ; fusionnerLecturesOCR() n'ajoute que ce qui manque.
  return promesseTesseract.then(function () {
    return lire(img, 0, 50).then(function (texteStandard) {
      var noirEtBlanc = null;
      try { noirEtBlanc = imageEnNoirEtBlanc(img); } catch (e) { noirEtBlanc = null; }
      if (!noirEtBlanc) { return texteStandard; }
      return lire(noirEtBlanc, 50, 100, true).then(function (texteSeuil) {
        return fusionnerLecturesOCR(texteStandard, texteSeuil).texte;
      }).catch(function () { return texteStandard; });
    });
  });
}

// La lecture d'une image glisse parfois un espace après un point dans un courriel (« camille. martin@… ») : sans recollage,
// l'application retenait « martin@… » et ne retrouvait plus le nom (24/12/2026).
function recollerCourriels(texte) {
  return String(texte || '')
    .replace(/([a-z0-9_-]+)\.[ \t]+(?=[a-z0-9._-]+@)/g, '$1.')
    .replace(/(@[a-z0-9-]+)\.[ \t]+(?=(?:fr|com|net|org)(?![a-z]))/g, '$1.');
}

// Copie de l'image en noir pur / blanc pur (seuil de luminosite), pour la
// seconde lecture OCR. Retourne un canvas, ou null si l'image n'est pas lisible.
function imageEnNoirEtBlanc(img, seuil) {
  var largeur = img.naturalWidth || img.width;
  var hauteur = img.naturalHeight || img.height;
  if (!largeur || !hauteur || typeof document === 'undefined') { return null; }
  var canvas = document.createElement('canvas');
  canvas.width = largeur; canvas.height = hauteur;
  var g = canvas.getContext('2d');
  g.drawImage(img, 0, 0, largeur, hauteur);
  var donnees = g.getImageData(0, 0, largeur, hauteur);
  var a = donnees.data;
  var limite = seuil || 140;
  for (var i = 0; i < a.length; i += 4) {
    var v = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) > limite ? 255 : 0;
    a[i] = a[i + 1] = a[i + 2] = v;
  }
  inverserZonesFoncees(a, largeur, hauteur);
  g.putImageData(donnees, 0, 0);
  return canvas;
}

// Texte blanc sur un bandeau ou une colonne de couleur : après le seuil, il est blanc sur noir, que la lecture reconnaît mal. Les zones à fond foncé sont
// inversées (noir sur blanc). Fonction PURE sur les pixels déjà en noir ou blanc (testée en Node). Par petits carrés, en regardant aussi les carrés voisins.
function inverserZonesFoncees(a, largeur, hauteur) {
  var cote = Math.max(8, Math.round(largeur / 60)), nx = Math.ceil(largeur / cote), ny = Math.ceil(hauteur / cote);
  var noirs = new Array(nx * ny), total = new Array(nx * ny), x, y, i, j;
  for (i = 0; i < nx * ny; i++) { noirs[i] = 0; total[i] = 0; }
  for (y = 0; y < hauteur; y++) {
    for (x = 0; x < largeur; x++) {
      i = Math.floor(y / cote) * nx + Math.floor(x / cote);
      total[i]++;
      if (a[(y * largeur + x) * 4] === 0) { noirs[i]++; }
    }
  }
  var fonce = new Array(nx * ny);
  for (j = 0; j < ny; j++) {
    for (i = 0; i < nx; i++) {
      var n = 0, s = 0;
      for (var dj = -1; dj <= 1; dj++) {
        for (var di = -1; di <= 1; di++) {
          if (i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= ny) { continue; }
          n += noirs[(j + dj) * nx + i + di]; s += total[(j + dj) * nx + i + di];
        }
      }
      fonce[j * nx + i] = n > s / 2;
    }
  }
  for (y = 0; y < hauteur; y++) {
    for (x = 0; x < largeur; x++) {
      if (!fonce[Math.floor(y / cote) * nx + Math.floor(x / cote)]) { continue; }
      var k = (y * largeur + x) * 4;
      a[k] = a[k + 1] = a[k + 2] = 255 - a[k];
    }
  }
  return a;
}

// Fusion de deux lectures OCR du meme document : garde TOUT le texte de la
// lecture standard et ajoute, dans un bloc annonce, les lignes (ou les mots)
// que seule la seconde lecture a trouves. Fonction PURE (testee en Node).
//   - ligne courte et propre absente de la premiere lecture : gardee telle quelle
//   - ligne longue (deux colonnes melangees) : on n'en garde que les mots
//     absents de la premiere lecture (colonne laterale), sans les mots de liaison isoles
// Rien n'est supprime du texte standard ; la personne trie dans la fenetre de relecture.
var TITRE_LECTURE_COMPLEMENTAIRE = 'Lecture complémentaire du document (à vérifier et trier, supprimez ce qui est en double ou faux) :';
function fusionnerLecturesOCR(texteStandard, texteSeuil) {
  var standard = String(texteStandard || '');
  var seuil = String(texteSeuil || '');
  function norm(t) {
    return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  var LIAISON = ['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'un', 'une', 'a', 'l', 'd', 'sur', 'par', 'pour', 'dans', 'que', 'qui', 'est', 'ses', 'son', 'leur', 'avec', 'sans', 'mon', 'mes', 'ton', 'tes', 'nos', 'vos', 'ces', 'cet', 'ils', 'pas', 'ne', 'ou', 'ni', 'se', 'si', 'je', 'tu', 'il', 'elle', 'nous', 'vous'];
  // mot sans apostrophe de tete (l'aide -> aide) ni ponctuation finale
  function nettoyerMot(m) { return m.replace(/^[A-Za-z]{1,2}['’]/, '').replace(/^[^A-Za-zÀ-ÿ0-9]+|[^A-Za-zÀ-ÿ0-9]+$/g, ''); }
  var lignesStandard = {};
  var motsStandard = {};
  standard.split(/\r?\n/).forEach(function (l) {
    var n = norm(l);
    if (n) { lignesStandard[n] = true; }
    n.split(' ').forEach(function (m) { if (m.length >= 3) { motsStandard[m] = true; } });
  });
  var ajouts = [];
  var vus = {};
  seuil.split(/\r?\n/).forEach(function (brute) {
    var ligne = brute.replace(/[;|=_~•·«»+*\[\]{}<>]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!ligne) { return; }
    var mots = ligne.split(' ');
    var garde = '';
    var lettres = (ligne.match(/[A-Za-zÀ-ÿ]/g) || []).length;
    var courte = mots.length <= 4;
    if (courte) {
      // on retire les fragments parasites (1 ou 2 signes) et on garde le reste
      var utiles = mots.filter(function (m) {
        var nm = norm(m);
        return nm.length >= 3 || (/\d/.test(m) && nm.length >= 2) || LIAISON.indexOf(nm) !== -1;
      });
      var candidat = utiles.join(' ').trim();
      var lettresCandidat = (candidat.match(/[A-Za-zÀ-ÿ]/g) || []).length;
      if (candidat && lettresCandidat >= 3 && lettresCandidat / candidat.replace(/ /g, '').length >= 0.7 && !lignesStandard[norm(candidat)]) {
        garde = candidat;
      }
    } else {
      var marques = mots.map(function (m) {
        var mn = nettoyerMot(m);
        var nm = norm(mn);
        return { texte: mn, contenu: nm.length >= 3 && LIAISON.indexOf(nm) === -1 && !motsStandard[nm] && /[A-Za-zÀ-ÿ]{3}/.test(mn), liaison: LIAISON.indexOf(nm) !== -1 };
      });
      var resultat = [];
      for (var i = 0; i < marques.length; i++) {
        if (marques[i].contenu) { resultat.push(marques[i].texte); continue; }
        // mot de liaison garde seulement entre deux mots nouveaux
        if (marques[i].liaison && resultat.length && i + 1 < marques.length && marques[i + 1].contenu) {
          resultat.push(marques[i].texte);
        }
      }
      garde = resultat.join(' ').trim();
      if (norm(garde).length < 3) { garde = ''; }
    }
    var cle = norm(garde);
    if (garde && !vus[cle]) { vus[cle] = true; ajouts.push(garde); }
  });
  if (!ajouts.length) { return { texte: standard, ajouts: [] }; }
  return { texte: standard.replace(/\s+$/, '') + '\n\n' + TITRE_LECTURE_COMPLEMENTAIRE + '\n' + ajouts.join('\n') + '\n', ajouts: ajouts };
}

// TACHE (retour utilisateur : bouton "agrandir") : les rectangles de
// masquage sont stockes en coordonnees d'AFFICHAGE (echelle du canvas au
// moment ou ils ont ete dessines, cf. convertirRectanglePourExport()
// juste au-dessus). Pour pouvoir dessiner/afficher les MEMES rectangles
// sur un canvas a une autre echelle (petite vue <-> grande vue), il
// suffit de les reconvertir proportionnellement -- pas de matrice
// complexe puisque la rotation est deja appliquee identiquement des deux
// cotes, seule l'echelle finale differe.
function rebasculerRectanglesVersEchelle(etatPartage, nouvelleEchelle) {
  var echelleActuelle = etatPartage.echelleAffichageEditeur;
  if (echelleActuelle && echelleActuelle !== nouvelleEchelle) {
    var facteur = nouvelleEchelle / echelleActuelle;
    (etatPartage.rectangles || []).forEach(function (r) {
      r.x *= facteur; r.y *= facteur; r.largeur *= facteur; r.hauteur *= facteur;
    });
  }
  etatPartage.echelleAffichageEditeur = nouvelleEchelle;
}

// TACHE (retour utilisateur : bouton "agrandir") : rendu + interactions
// souris du canvas d'edition, extraits pour etre reutilises A L'IDENTIQUE
// par la petite vue (dans la fenetre) et la grande vue (bouton agrandir) --
// aucune logique dupliquee entre les deux.
function initialiserCanvasEditeur(canvas, img, etatPartage, largeurMax, onRectanglesModifies) {
  var ctx = canvas.getContext('2d');

  function redessiner() {
    var rotation = etatPartage.rotationDegres || 0;
    var largeurFinale = (rotation === 90 || rotation === 270) ? img.height : img.width;
    var hauteurFinale = (rotation === 90 || rotation === 270) ? img.width : img.height;
    var echelle = Math.min(1, largeurMax / largeurFinale);
    rebasculerRectanglesVersEchelle(etatPartage, echelle);

    canvas.width = largeurFinale * echelle;
    canvas.height = hauteurFinale * echelle;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rotation * Math.PI / 180);
    ctx.scale(echelle, echelle);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();

    (etatPartage.rectangles || []).forEach(function (r) {
      ctx.fillStyle = 'black';
      ctx.fillRect(r.x, r.y, r.largeur, r.hauteur);
    });
  }

  var dessinEnCours = null;
  canvas.addEventListener('mousedown', function (e) {
    var rectCanvas = canvas.getBoundingClientRect();
    dessinEnCours = {
      xDepart: e.clientX - rectCanvas.left, yDepart: e.clientY - rectCanvas.top,
      xActuel: e.clientX - rectCanvas.left, yActuel: e.clientY - rectCanvas.top
    };
  });
  canvas.addEventListener('mousemove', function (e) {
    if (!dessinEnCours) { return; }
    var rectCanvas = canvas.getBoundingClientRect();
    dessinEnCours.xActuel = e.clientX - rectCanvas.left;
    dessinEnCours.yActuel = e.clientY - rectCanvas.top;
    redessiner();
    ctx.fillStyle = 'black';
    ctx.fillRect(
      Math.min(dessinEnCours.xDepart, dessinEnCours.xActuel),
      Math.min(dessinEnCours.yDepart, dessinEnCours.yActuel),
      Math.abs(dessinEnCours.xActuel - dessinEnCours.xDepart),
      Math.abs(dessinEnCours.yActuel - dessinEnCours.yDepart)
    );
  });
  canvas.addEventListener('mouseup', function () {
    if (!dessinEnCours) { return; }
    var distance = Math.hypot(dessinEnCours.xActuel - dessinEnCours.xDepart, dessinEnCours.yActuel - dessinEnCours.yDepart);
    if (distance < 5) {
      var indexTrouve = trouverRectangleSousPoint(etatPartage.rectangles, dessinEnCours.xDepart, dessinEnCours.yDepart);
      if (indexTrouve !== -1) { etatPartage.rectangles.splice(indexTrouve, 1); }
    } else {
      etatPartage.rectangles.push({
        x: Math.min(dessinEnCours.xDepart, dessinEnCours.xActuel),
        y: Math.min(dessinEnCours.yDepart, dessinEnCours.yActuel),
        largeur: Math.abs(dessinEnCours.xActuel - dessinEnCours.xDepart),
        hauteur: Math.abs(dessinEnCours.yActuel - dessinEnCours.yDepart)
      });
    }
    dessinEnCours = null;
    redessiner();
    if (typeof onRectanglesModifies === 'function') { onRectanglesModifies(); }
  });

  redessiner();
  return redessiner;
}

// Après le retrait d'une information sensible : une ligne qui n'a plus que des séparateurs (« - », « : », « | »...) ne laisse pas de trou dans le texte.
function nettoyerApresRetrait(texte) {
  return String(texte).split('\n').filter(function (l) {
    return !(/^[\s\-:|·•,;]+$/.test(l) && /[\-:|·•,;]/.test(l));
  }).join('\n').replace(/\n{3,}/g, '\n\n');
}

// TACHE (retour utilisateur : bouton "agrandir") : grande vue de l'editeur,
// MEME etat partage (etatPartage.rectangles/rotationDegres/imageSource)
// que la petite vue -- tout changement fait ici (rotation exclue, non
// demandee dans la grande vue) est immediatement repercute, y compris
// apres fermeture. A la fermeture, rafraichit la petite vue pour refleter
// les eventuelles modifications.
function ouvrirGrandEditeurMasquage(etatPartage, img, onFermeture) {
  var overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(11,26,51,0.55);' +
    'display:flex;align-items:center;justify-content:center;z-index:2200;padding:1rem;';
  // TACHE (retour utilisateur : encore plus grande) : plafond releve de
  // 1000 a 1400px -- c'est lui qui limitait la taille reelle sur les
  // grands ecrans (95vw/95vh servaient deja de plafond proportionnel,
  // inchanges).
  var largeurMax = Math.min(1400, window.innerWidth * 0.9, window.innerHeight * 0.85);
  overlay.innerHTML =
    '<div style="background:var(--bg-card);color:var(--text-strong);border-radius:1rem;max-width:95vw;max-height:95vh;overflow:auto;padding:1.5rem;box-shadow:0 20px 60px rgba(0,0,0,0.3);">' +
    '<div class="d-flex justify-content-between align-items-center mb-2">' +
    '<h6 class="mb-0">Masquer une information</h6>' +
    '<button type="button" id="btnFermerGrandEditeur" class="btn btn-sm btn-outline-secondary" ' +
    'style="border-radius:50%;width:32px;height:32px;padding:0;">&#10005;</button>' +
    '</div>' +
    '<div class="d-flex justify-content-center gap-2 mb-2">' +
    '<button type="button" id="btnRotationGaucheGrand" class="btn btn-sm btn-outline-secondary">&#8634; Pivoter à gauche</button>' +
    '<button type="button" id="btnRotationDroiteGrand" class="btn btn-sm btn-outline-secondary">&#8635; Pivoter à droite</button>' +
    '</div>' +
    '<p class="text-muted mb-2" style="font-size:1.05rem;">Cliquez-glissez pour dessiner un rectangle noir sur une ' +
    'information à masquer. Cliquez sur un rectangle existant pour le supprimer.</p>' +
    '<canvas id="canvasGrandEditeurCV" style="max-width:100%;border:1px solid #E5E7EB;border-radius:8px;cursor:crosshair;"></canvas>' +
    '</div>';
  document.body.appendChild(overlay);
  function fermer() {
    overlay.remove();
    if (typeof onFermeture === 'function') { onFermeture(); }
  }
  // TACHE (retour utilisateur : plus de fermeture au clic sur le fond) :
  // la croix (btnFermerGrandEditeur) reste le seul moyen explicite de fermer.
  document.getElementById('btnFermerGrandEditeur').addEventListener('click', fermer);
  var redessinerGrand = initialiserCanvasEditeur(document.getElementById('canvasGrandEditeurCV'), img, etatPartage, largeurMax);
  // TACHE (retour utilisateur : rotation dans la grande vue) : meme
  // comportement que la petite vue (les 2 boutons existants, meme regle
  // de reinitialisation des zones masquees a la rotation -- coherence
  // partagee via calculerNouvelleRotation(), deja utilisee ailleurs).
  document.getElementById('btnRotationGaucheGrand').addEventListener('click', function () {
    etatPartage.rotationDegres = calculerNouvelleRotation(etatPartage.rotationDegres, 'gauche');
    etatPartage.rectangles = [];
    redessinerGrand();
  });
  document.getElementById('btnRotationDroiteGrand').addEventListener('click', function () {
    etatPartage.rotationDegres = calculerNouvelleRotation(etatPartage.rotationDegres, 'droite');
    etatPartage.rectangles = [];
    redessinerGrand();
  });
}

// Cable l'etape 2 : charge le document (image ou PDF, de facon
// transparente), affiche le canvas d'edition, les boutons de rotation, et
// la gestion souris (glisser = dessiner un rectangle, clic simple sur un
// rectangle existant = le supprimer).

function telechargerDocumentSecurise(blob, nomFichier) {
  var url = URL.createObjectURL(blob);
  var lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier || 'document-securise.png';
  lien.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

// TACHE (Preparer un entretien, Etape 2) : version PARAMETREE de la
// generation "document securise" (rotation + rectangles "cuits" a pleine
// resolution) -- ne depend d'aucun etat ferme, reutilisable pour n'importe
// quel document. Seule implementation restante depuis le chantier "fenetre
// de verification unifiee" (l'ancienne genererDocumentSecurise(), a etat
// ferme, a ete retiree -- cablerVerificationDocument() appelle desormais
// celle-ci pour tous les parcours). Reutilise convertirRectanglePourExport(),
// deja hissee au niveau global.
function construireCanvasDocumentSecurise(img, rotationDegres, rectangles, echelleAffichageEditeur) {
  var rotation = rotationDegres || 0;
  var largeurFinale = (rotation === 90 || rotation === 270) ? img.height : img.width;
  var hauteurFinale = (rotation === 90 || rotation === 270) ? img.width : img.height;
  var canvasFinal = document.createElement('canvas');
  canvasFinal.width = largeurFinale;
  canvasFinal.height = hauteurFinale;
  var ctxFinal = canvasFinal.getContext('2d');
  ctxFinal.save();
  ctxFinal.translate(canvasFinal.width / 2, canvasFinal.height / 2);
  ctxFinal.rotate(rotation * Math.PI / 180);
  ctxFinal.drawImage(img, -img.width / 2, -img.height / 2);
  ctxFinal.restore();
  (rectangles || []).forEach(function (rectangleAffichage) {
    var r = convertirRectanglePourExport(rectangleAffichage, echelleAffichageEditeur);
    ctxFinal.fillStyle = 'black';
    ctxFinal.fillRect(r.x, r.y, r.largeur, r.hauteur);
  });
  return canvasFinal;
}


// ---------- Ecran "Choisir mon assistant" (remplace la fenetre ouvrirChoixIAEntretien) ----------

// TACHE (chantier "elimination des fenetres de depot CV", module 3/3,
// 2026-09-04) : vraie page, meme composant partage que Bilan/Decouverte/
// Coherence/Co-construire ma lettre (htmlChoixAssistantBilanCorps(),
// dette B.2) au lieu d'une liste de pastilles maison en couleurs figees
// (stylePastilleInline() -- corrige au passage, cet ecran n'etait jamais
// theme-aware). demarrerEnvoiIAEntretien() (ouvrirFenetreAssistantIA(),
// confirmation breve avant redirection) reste INCHANGEE : ce n'est pas
// une fenetre de saisie de document.
// Aide visible sur le mode vocal (24/10/2026 pour la lettre, 26/10/2026 pour l'entraînement) : une seule phrase, un seul endroit. L'application ne peut pas garantir le comportement de l'assistant : elle guide seulement.
function htmlAideModeVocalAssistant() {
  return '<p class="text-muted small mb-3">&#127908; Vous préférez parler plutôt qu’écrire ? Si votre assistant a une fonction vocale, collez d’abord le message par écrit, puis lancez la voix depuis la même conversation.</p>';
}
function _prepaEntretienRendreChoixAssistant() {
  var retour = { situation: _prepaEntretienSituation(), nouvelleDemande: _prepaEntretienNouvelleDemande, quoi: 'votre CV ou les informations de votre candidature' };
  var html = barreEtapesModule(PREPA_ENTRETIEN_NAV_ETAPES, 1, { routeParIndex: _prepaEntretienRouteEtape, aRevoir: _prepaEntretienEtapeARevoir }) + _prepaEntretienBandePresentation() +
    htmlTitreEtapeModule('bi-mic', 'M’entraîner à l’entretien', 'Choisir l’assistant', 'Le clic prépare et copie automatiquement votre demande, puis ouvre l’assistant choisi.') +
    htmlRetourReponseDemande(retour);
  if (!retourReponseMasqueLesAssistants(retour)) { html +=
    '<div class="cv-section prepa-entretien-etape-choix-ia">' +
    '<h4>&#128172; Choisissez votre assistant</h4>' +
    // Un fichier n'est téléchargé que pour une photo ou un scan masqué (vérification du 23/12/2026) : ne l'annoncer que dans ce cas.
    '<p class="text-muted small mb-2">' + ([_prepaEntretienDocumentCv, _prepaEntretienDocumentLettre].some(function (d) { return d && d.type === 'image'; })
      ? 'Vous n’aurez qu’à faire Ctrl+V, puis glisser le fichier téléchargé à l’étape précédente dans la conversation.'
      : 'Vous n’aurez qu’à faire Ctrl+V dans la conversation.') + '</p>' +
    htmlAideModeVocalAssistant() +
    htmlChoixAssistantBilanCorps({
      idErreur: 'prepaEntretienErreurChoixIA', attrAssistant: 'data-assistant-prepa-entretien',
      etapes: ETAPES_DETAIL_CHOIX_IA,
      texteConfidentialite: 'Vos documents ont déjà été relus et masqués au moment du dépôt.'
    }) +
    '</div>';
  }
  var suite = !!retour.situation;
  app.innerHTML = '<div class="page-catalogue-contenu">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', suite ? 'resultats' : null, suite ? 'Continuer &#8594;' : null, { onclickPrecedent: '_prepaEntretienRetourSynthese()', onclickSuivant: suite ? '_prepaEntretienVoirFicheDansVosDocuments()' : undefined }) + '</div>';
  _prepaEntretienBrancherBandePresentation();
  brancherRetourReponse({
    nouvelle: function () { _prepaEntretienNouvelleDemande = true; _prepaEntretienRendreChoixAssistant(); },
    garder: function () { _prepaEntretienNouvelleDemande = false; _prepaEntretienRendreChoixAssistant(); }
  });

  document.querySelectorAll('[data-assistant-prepa-entretien]').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var assistant = ASSISTANTS_IA.filter(function (a) { return a.id === bouton.dataset.assistantPrepaEntretien; })[0];
      if (!assistant) { return; }
      demarrerEnvoiIAEntretien(assistant);
    });
  });
  if (typeof trackEvenement === 'function') { trackEvenement('prepa_entretien_choix_assistant_affiche'); }
}

// ============================================================
// TACHE (retour utilisateur : "Co-construire votre lettre de motivation",
// icone dediee sur l'accueil) : parcours autonome, distinct de la lettre
// V2 integree (accordeon page Action) -- utilise le prompt V1 tres complet
// et conversationnel (prompts/lettre-v1.md), qui redemande lui-meme tout
// ce dont il a besoin au fil du dialogue. Reutilise le systeme de
// depot/verification/masquage CV deja existant (ouvrirAssistantDepotCV,
// via son crochet de sortie anticipee onDocumentPrepare) -- CV UNIQUEMENT,
// jamais de lettre a deposer ici (ce serait contradictoire, le but de cet
// ecran est justement d'en ecrire une). Le CV n'est PAS injecte
// automatiquement dans le prompt copie (choix assume : la personne le
// donne elle-meme pendant le dialogue avec l’assistant, pour une experience
// moins "programmee").
// ============================================================
// TACHE (generalisation du patron "page d'introduction de module",
// demande Denis 2026-08-31) : "Co-construire ma lettre", "Preparer un
// entretien" et "A partir de mon recit" sont des cascades de fenetres
// (pas des pages routees). Denis veut qu'ils aient une VRAIE page de
// presentation, comme Carnet/Lexique/Bilan -- avec, quand un travail
// existe deja, une synthese de ce qui a ete fait. Le rendu utilise le
// meme langage visuel que les autres pages d'intro. La cascade de
// fenetres elle-meme n'est jamais touchee : seul le point d'entree
// devient une page (`naviguerVers`), dont le CTA lance la cascade.
//
// config : { titre, sousTitre, blocsHTML, ctaId, ctaLabel, syntheseHTML?,
//   detour?, detourLogo?, detourBoutonId?, detourCtaId?, onRevenir? }
// detour : true quand cette presentation est affichee EN DETOUR depuis un
// ecran de travail routee (parcours en cours) -- on ajoute alors le bouton
// partage "Revenir au module" (haut + bas), la note adaptee, et "Retour"
// revient au module. Modules concernes : Decouverte, Comparer mes pistes.
// TACHE (retour Denis, 2026-08-31, Chantier 6) : encart repliable sur les
// pages d'introduction de TOUS les modules. Public reel : beneficiaires
// afghans, malaisiens... peu a l'aise avec le francais. Titre visible +
// "cliquez pour plus d'informations" : 80 % ne l'ouvriront pas, ceux qui
// l'ouvrent sauront pourquoi. Texte long valide par Denis. Une seule
// source a maintenir -- a inserer aussi dans les futures maquettes de
// modules (notamment les 3 parcours de la carte "Mes documents").
function htmlEncartMultilingue(courte) {
  // courte : Carnet / Lexique / Repères -- pas de passage assistant qui produit
  // du texte, donc on garde seulement "traduire la page + écrire dans sa langue"
  // (decision Denis, 2026-08-31, option 2).
  var corps = courte
    ? '<p class="mb-0">Votre navigateur peut souvent traduire cette page dans votre langue ' +
      '(clic droit sur la page, ou le menu du navigateur, puis « Traduire »). Vous pouvez alors ' +
      'écrire vos réponses dans votre langue.</p>'
    : '<p class="mb-2">Votre navigateur peut souvent traduire cette page dans votre langue ' +
      '(clic droit sur la page, ou le menu du navigateur, puis « Traduire »). Vous pouvez alors ' +
      'répondre aux questions dans votre langue : votre CV et votre lettre de motivation seront, ' +
      'eux, rédigés en français correct.</p>' +
      '<p class="mb-0">Pour dicter à la voix dans votre langue : la dictée vocale de votre appareil ' +
      'suit la langue de l’appareil, ' +
      'le plus souvent le français. Sinon, utilisez la dictée vocale de Google Docs, ou le micro du ' +
      'clavier de votre téléphone, puis collez le texte ici.</p>';
  return '<details class="encart-multilingue" style="margin:0.9rem 0;border:1px solid var(--border);' +
    'border-left:3px solid var(--accent);border-radius:8px;">' +
    '<summary style="cursor:pointer;padding:0.65rem 0.9rem;font-weight:600;">' +
    '&#127757; Vous préférez une autre langue ? ' +
    '<span style="font-weight:400;font-size:0.9rem;color:var(--text-muted);">Cliquez ici pour plus d’informations.</span>' +
    '</summary>' +
    '<div style="padding:0 0.9rem 0.85rem;font-size:0.92rem;">' + corps + '</div></details>';
}

function htmlPageIntroModuleParcours(config) {
  // Options facultatives pour les pages d'introduction qui gardent leur identité (Lexique, Carnet, Repères) : classeExtra, enTeteHTML (remplace le titre + sous-titre,
  // ex. la couverture du Carnet), multilingueCourte (modules sans assistant), ctaAttribut / detourAttribut (attribut data-... que le module lit pour câbler son bouton).
  return '<div class="page-catalogue-contenu intro-module-parcours' + (config.classeExtra ? ' ' + config.classeExtra : '') + '">' +
    (config.detour && typeof htmlBoutonRevoirModule === 'function'
      ? htmlBoutonRevoirModule(config.detourBoutonId || 'btnIntroParcoursRevenir',
          config.detourLogo || 'bi-signpost-2', 'Revenir à cette partie', true)
      : '') +
    // TACHE (retour Denis, 2026-09-04) : la barre d'etapes NE s'affiche
    // plus sur la page d'introduction (revient sur la decision du
    // 2026-08-31 ci-dessous, qui l'affichait en sourdine) -- une page
    // d'introduction n'est pas un ecran de travail, elle est deja assez
    // chargee. config.etapes reste utilise ailleurs (afficherProgression,
    // js/app.js) pour la barre des VRAIS ecrans de travail, inchange.
    (config.enTeteHTML || ('<div class="text-center"><h1>' + config.titre + '</h1>' +
      (config.sousTitre ? '<p class="sousTitre">' + config.sousTitre + '</p>' : '') +
      '</div>')) +
    // Repère de temps du module (consigne 606, data/tempsModules.js) : sous la phrase d'accroche, avant la vidéo. config.temps = identifiant du module dans TEMPS_MODULES.
    (config.temps && typeof htmlRepereTempsConfig === 'function' ? htmlRepereTempsConfig(config.temps) : '') +
    // Vidéo de présentation du module (lot E) : un bouton-ligne fermé, le lecteur se déplie au clic (modules/video-presentation).
    (config.video && typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation(config.video) : '') +
    (config.syntheseHTML || '') +
    config.blocsHTML +
    // Légende des repères, en bas de la page (consigne 678) : les repères du haut y descendent d'un clic.
    (typeof htmlLegendePage === 'function' ? htmlLegendePage(config.temps) : '') +
    (config.sansMultilingue ? '' : htmlEncartMultilingue(!!config.multilingueCourte)) +
    // config.ctaMasque : la page porte deja son choix ailleurs (bloc
    // "Continuer / Recommencer" de _introBlocReprise) -> pas de gros bouton
    // en bas, sauf en detour (toujours "Revenir au module").
    // Le bouton de départ (« Commencer », ou « Revenir au module » en détour) est dans la barre du bas, plus en bas de la page (demande de Denis, 2026-10-18) ;
    // ne reste ici que la note d'un module pas encore construit.
    ((config.ctaNote && !config.detour && !config.ctaMasque)
      ? '<div class="text-center" style="margin-top:1.25rem;"><p style="margin:.55rem 0 0;color:var(--text-muted);font-size:.9rem;">' + config.ctaNote + '</p></div>'
      : '') +
    '</div>' +
    // "Retour" -> panneau de la carte de l'accueil d'ou le module a ete
    // choisi (jamais l'accueil nu : bouton "Accueil" de la barre pour ca).
    // config.carteRetour : 'preparer' | 'boiteaoutils' | 'analyse' | 'accueil'
    // (defaut 'boiteaoutils'). Chantier accueil Bloc 2. En detour, "Retour"
    // revient au module (chantier "bouton presentation").
    '<div class="barre-navigation-fixe">' + (function () {
      // Le bouton de départ est aussi dans la barre du bas (Retour, Accueil, départ) : même clic que le bouton de la page (voir optionsBarreIntro, js/app.js).
      // config.routeRetour (facultatif) : « Retour » ramène à cette page (« creer-cv » pour « À partir de mon récit », troisième parcours de « Créer un nouveau CV »), au lieu du panneau de la carte d'accueil.
      var base = { onclickPrecedent: (config.detour && config.onRevenirExpr
        ? config.onRevenirExpr
        : (config.routeRetour ? "naviguerVers('" + config.routeRetour + "')" : "retourVersCarteAccueil('" + (config.carteRetour || 'boiteaoutils') + "')")) };
      var bouton = (config.ctaMasque && !config.detour) ? ''
        : (config.detour
          ? '<button type="button" id="' + (config.detourCtaId || 'btnIntroParcoursRevenirBas') + '"' + (config.detourAttribut ? ' ' + config.detourAttribut : '') + '>Revenir à cette partie &#8594;</button>'
          : '<button type="button" id="' + config.ctaId + '"' + (config.ctaAttribut ? ' ' + config.ctaAttribut : '') + '>' + config.ctaLabel + '</button>');
      var opt = optionsBarreIntro(base, bouton, !config.detour && !!config.ctaDesactive, config.ctaNote ? String(config.ctaNote).replace(/<[^>]+>/g, '') : '');
      return barreNavigation('cv', opt.onclickSuivant ? 'cv' : null, opt.labelSuivant || null, opt);
    })() + '</div>';
}
// Drapeau pose par le bouton de depart d'une page de presentation de module ;
// le module qui se rend juste apres le consomme pour repartir EN HAUT, meme
// s'il garde d'habitude la position de la page (re-rendu d'un meme ecran).
var _arriveeDepuisPresentation = false;
function consommerArriveeDepuisPresentation() {
  var v = _arriveeDepuisPresentation;
  _arriveeDepuisPresentation = false;
  return v;
}
// Cable le CTA (config.ctaId -> config.onCta) + d'eventuels boutons de la
// synthese (chaque {id, action} de config.actionsSynthese) + en detour, les
// deux boutons "Revenir au module" (haut + bas) -> config.onRevenir.
function brancherPageIntroModuleParcours(config) {
  var btn = document.getElementById(config.ctaId);
  if (btn && typeof config.onCta === 'function') {
    // Decision Denis 2026-09-29 : on arrive TOUJOURS en haut du module. Le
    // bouton est en bas de la presentation ; certains modules se rendent sans
    // passer par naviguerVers() (donc sans remonter), et gardaient la position.
    btn.addEventListener('click', function (e) {
      window.scrollTo(0, 0);
      _arriveeDepuisPresentation = true;   // lu par consommerArriveeDepuisPresentation()
      setTimeout(function () { _arriveeDepuisPresentation = false; }, 1500);   // jamais un drapeau qui traine
      return config.onCta.call(this, e);
    });
  }
  if (config.detour && typeof config.onRevenir === 'function') {
    [config.detourBoutonId || 'btnIntroParcoursRevenir', config.detourCtaId || 'btnIntroParcoursRevenirBas'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('click', config.onRevenir); }
    });
  }
  (config.actionsSynthese || []).forEach(function (a) {
    var el = document.getElementById(a.id);
    if (el && typeof a.action === 'function') { el.addEventListener('click', a.action); }
  });
}

// Bandeau de synthese "travail deja fait" en tete de page d'intro --
// meme intention que le bandeau detour du Bilan. `lignes` = tableau de
// chaines HTML ; `boutonsHTML` = HTML des boutons d'action.
function _introBlocSynthese(titreHTML, lignes, boutonsHTML) {
  return '<div class="cv-section" style="margin-bottom:1rem;background:var(--accent-bg-subtle);border-left:4px solid var(--accent);border-radius:12px;padding:1.1rem 1.3rem;">' +
    '<p class="mb-1" style="font-size:1.05rem;"><strong>' + titreHTML + '</strong></p>' +
    (lignes && lignes.length ? '<ul class="mb-2" style="padding-left:1.2rem;">' + lignes.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' : '') +
    (boutonsHTML ? '<div class="d-flex gap-2 flex-wrap">' + boutonsHTML + '</div>' : '') +
    '</div>';
}

// TACHE (chantier "bouton presentation", 2026-09-01) : pour les modules en
// cascade de fenetres (Lettre, Entretien), le travail deja fait ne se
// "reprend" pas ecran par ecran -- mais la page de presentation porte
// quand meme le choix "Continuer / Recommencer", au meme langage visuel
// que l'encart des modules routes. `texte` : ce qui a deja ete fait.
// `idContinuer`/`idRecommencer` : boutons cables par l'appelant
// (actionsSynthese). "Recommencer" en fond saumon, jamais rouge.
function _introBlocReprise(texteHTML, idContinuer, idRecommencer, libelleContinuer) {
  return '<div class="cv-section" style="margin-bottom:1rem;background:var(--accent-bg-subtle);border-left:4px solid var(--accent);border-radius:12px;padding:1.1rem 1.3rem;">' +
    '<p class="mb-2" style="font-size:1.05rem;"><strong>' + texteHTML + '</strong></p>' +
    '<div class="d-flex gap-2 flex-wrap">' +
    '<button type="button" id="' + idContinuer + '" class="btn btn-primary">' + (libelleContinuer || 'Continuer') + '</button>' +
    '<button type="button" id="' + idRecommencer + '" class="btn btn-recommencer-module">Recommencer</button>' +
    '</div></div>';
}

// Blocs communs de mise en forme pour ouvrirIntroModuleParcours (memes
// conventions visuelles que les pages d'intro : cv-section, encart accent).
function _introBlocSection(titre, corpsHTML) {
  return '<div class="cv-section" style="margin-bottom:0.9rem;"><h4>' + titre + '</h4>' + corpsHTML + '</div>';
}
// Même bloc que _introBlocSection, mais en fiche dépliable fermée (même composant que Nouveautés et Comprendre le cadre) : pour une page où le CHOIX doit rester en haut et l'explication se lire à la demande (consigne 723, point 7).
function _introBlocFiche(titre, corpsHTML) {
  return '<details class="comprendre-le-cadre-chg comprendre-le-cadre-chg--fiche intro-fiche"><summary class="comprendre-le-cadre-chg-resume">' +
    '<span class="comprendre-le-cadre-chg-titre">' + titre + '</span>' + (typeof comprendreLeCadreRepereOuvrir === 'function' ? comprendreLeCadreRepereOuvrir() : '') + '</summary>' +
    '<div class="comprendre-le-cadre-chg-corps">' + corpsHTML + '</div></details>';
}
function _introBlocAccroche(texteHTML) {
  return '<div class="cv-section" style="margin-bottom:0.9rem;background:var(--accent-bg-subtle);text-align:center;"><p class="mb-0">' + texteHTML + '</p></div>';
}
function _introBlocEncart(icone, texteHTML, variante) {
  var fond = variante === 'ok' ? 'var(--success-bg-subtle)' : 'var(--accent-bg-subtle)';
  var filet = variante === 'ok' ? 'var(--success)' : 'var(--accent)';
  return '<div class="cv-section" style="margin-bottom:0.5rem;background:' + fond + ';border-left:3px solid ' + filet + ';"><p class="mb-0 small">' + icone + ' ' + texteHTML + '</p></div>';
}

// La présentation du CV en trois choix (Denis, 10/12/2026) : le même mot sur toutes les pages de présentation où l'on fait un CV (le panneau « La mise en page » est commun). Une seule phrase, ici.
function _introBlocChoixCV() {
  return _introBlocEncart('&#127912;', '<strong>Modèle, couleur, formes</strong> : trois choix suffisent pour présenter votre CV, et le dé &#127922; peut choisir pour vous.');
}

// TACHE (dette B.1, chantier "elimination des fenetres de depot CV",
// docs/CHANTIER_ELIMINATION_FENETRES_DEPOT_CV.md, module 1 sur 3,
// 2026-09-04) : le depot du CV, le choix de l'assistant et la recuperation
// de la reponse etaient jusqu'ici une cascade de 4 fenetres modales
// (ouvrirDepotLettreV1 -> ouvrirChoixAssistantLettreV1 ->
// ouvrirFenetreAssistantIA -> ouvrirRecuperationLettreV1), ouverte des le
// clic sur la tuile, sans aucune page derriere. Bascule sur de VRAIES
// pages routees (meme patron que Coherence transversale : etat en
// variables de module, dispatcher dans pageCoLettre(), "Retour" ramene a
// l'ecran precedent au sens strict, "Revoir la presentation" pour
// remonter jusqu'a l'intro). ouvrirFenetreAssistantIA() -- le petit ecran
// tampon "vous allez etre redirige" -- N'EST PAS concerne : ce n'est pas
// une fenetre de SAISIE de document, c'est la meme confirmation breve deja
// partagee par Bilan/Coherence/Decouverte/page Action, qui se referme
// d'elle-meme des le clic sur "Je comprends, continuer".
var _coLettreEcran = 'intro'; // 'intro' | 'depot' | 'choix-assistant' | 'reponse'
// TACHE (retour utilisateur 2026-09-17) : l'ecran quitte au moment ou la
// tuile "Co-construire ma lettre" (Accueil) force _coLettreEcran a 'intro'
// -- restaure par le bouton "Continuer" de l'encart de reprise, sur le
// meme principe que "Mes documents" (_prepLEEcran force a 'intro' par la
// tuile, jamais par la navigation interne du module).
var _coLettreEcranRepris = null;
// TACHE (retour utilisateur 2026-09-17, precision : le bloc 4 doit etre
// PRESENT des le 1er affichage comme les blocs 1/2/3 -- seul son etat
// ouvert/ferme est conditionnel) : blocs 3 et 4 suivent desormais le MEME
// principe que les blocs 1/2 -- chacun s'ouvre tant que sa propre etape
// n'est pas franchie, se referme de lui-meme une fois franchie, sans
// bouton de validation separe ("Ces reglages me conviennent" retire, sans
// plus-value une fois ce principe applique -- voir contenuRectangleStyleCV()
// et son parametre masquerBoutonValider). _coLettreAdaptationValidee
// (variable intermediaire, ex-mecanisme de "validation" manuelle) est donc
// retiree : plus necessaire.
var _coLettreDetour = false;  // "Revoir la presentation" en detour depuis un ecran de travail
// 25/10/2026 (retour Denis, point 12) : la page « Synthèse » n'existe que pour le passage de la version rapide à l'approfondie (encart). Arrivée directe dans « Ma lettre de motivation » ou « M'entraîner à l'entretien » :
// pas de synthèse, « Choisir mon assistant » dans « Préparer », et « Retour » du choix de l'assistant ramène à « Préparer ». Commun aux deux modules ; remis à faux par leurs entrées directes.
var _approfondiViaEncart = false;
// Document de la version rapide d'où l'on vient ('lettre' ou 'entretien') : « Retour » depuis les premiers écrans des modules approfondis y ramène (point 7).
var _approfondiRetourDoc = null;
function _retourVosDocumentsRapide() {
  dossier.dernierDocumentPrepare = _approfondiRetourDoc || 'lettre';
  _approfondiViaEncart = false;
  naviguerVers('resultats');
}
// Ouverture du module « Ma lettre de motivation » : UNE seule fonction, appelée par la tuile de l'accueil (btnCarteAccueilLettre) et par la carte de
// sortie de « M'entraîner à l'entretien » (js/app.js, suggestionSuivante). Force l'écran à 'intro' en gardant celui quitté pour « Continuer ».
function ouvrirModuleCoLettre() {
  _approfondiViaEncart = false;
  if (_coLettreEcran !== 'intro') { _coLettreEcranRepris = _coLettreEcran; }
  _coLettreEcran = 'intro';
  _coLettreDetour = false;
  naviguerVers('co-lettre');
}
var _coLettreDocument = null; // { type: 'texte' | 'image', valeur } -- resultat de la zone de depot en page (htmlDepotCVEnPage)
// TACHE (refonte L1, etape 9, 2026-09-10, docs/CHANTIER_L1_CO_LETTRE_MOTIVATION.md) :
// trou de confidentialite -- le chemin "Ou coller le texte" de l'ecran 2 sautait
// la relecture/masquage (seul le chemin fichier passe par ouvrirAssistantDepotCV,
// qui masque). Sur le modele de _prepLE (bloc 2 "Relire, verifier, corriger,
// masquer"), le CV colle en texte doit passer par bilanDemanderRelectureCv avant
// que le CTA "Choisir mon assistant" ne s'active. Chemin fichier / image = deja
// relu (la modale a masque), _coLettreCvRelu passe a true a onDocumentPrepare.
var _coLettreCvRelu = false;
// TACHE (Paquet B, decision de Denis 2026-09-26) : etat "figee des
// qu'ouverte" des 4 blocs numerotes de _coLettreRendreDepot() (voir
// ouvertBlocDepliManuel()/cablerBlocDepliManuel()) -- remis a zero avec les
// autres variables transitoires de ce module, plus bas.
var _coLettreEtatDepot = { blocsOuverts: {} };
// TACHE (retour utilisateur 2026-09-17, bug reel confirme : "Retour" depuis
// "Vos documents" apres import ramenait sur un ecran de collage vide, comme
// si le travail deja fait avait disparu) : force l'ecran "reponse" a
// afficher a nouveau la zone de collage (voir _coLettreRendreReponse) meme
// si une lettre est deja importee -- pose uniquement par le bouton "Coller
// une nouvelle reponse" de l'ecran "deja importee". Remis a false a chaque
// nouvelle entree normale sur l'ecran (onApresValidation).
var _coLettreReponseForcerCollage = false;

// Barre d'etapes du module -- source unique, utilisee par l'intro (config
// passee a htmlPageIntroModuleParcours, jamais affichee sur l'intro
// elle-meme depuis le retrait de la barre des pages d'introduction, voir
// B.5) ET par les 3 ecrans de travail ci-dessous.
var CO_LETTRE_NAV_ETAPES = [
  { label: 'Préparer', icone: '&#128221;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Réponse', icone: '&#128229;' },
  { label: 'Terminé', icone: '&#9989;' }
];

// Dispatcher (route 'co-lettre', meme principe que pageCoherenceTransversale
// et pagePreparerLettreEntretien) : tant que _coLettreEcran n'a pas ete
// remis a 'intro' (Terminé, ou jamais commence), on atterrit directement
// sur l'ecran de travail en cours -- jamais de retour force a l'intro.
// ------------------------------------------------------------
// Fleche « Precedent » du navigateur (retour Denis 2026-10-16, brique B.24 de docs/BRIQUES_COMMUNES.md).
// Les ecrans de la lettre (intro, depot, choix de l'assistant, reponse) se deduisent de _coLettreEcran et du drapeau de detour, dessines par le dispatcher pageCoLettre() : chaque passage note l'ecran, chaque changement d'ecran devient une entree de l'historique. Le travail (CV depose...) ne recule jamais : seuls l'ecran et le detour sont remis.
// ------------------------------------------------------------
// Numero du travail en cours : il change quand le travail est efface (« Recommencer »).
var _coLettreSessionHistorique = 1;

function _coLettreSynchroniserHistorique() {
  if (typeof historiqueInterneBrancher === 'function') { historiqueInterneBrancher('co-lettre', _coLettreRestaurerHistorique); }
  if (typeof historiqueInterneSynchroniser !== 'function') { return; }
  var ecran = _coLettreDetour ? 'intro-detour' : _coLettreEcran;
  historiqueInterneSynchroniser('co-lettre', { cle: _coLettreSessionHistorique + ':' + ecran, ecran: _coLettreEcran, detour: _coLettreDetour, session: _coLettreSessionHistorique });
}

function _coLettreRestaurerHistorique(instantane) {
  // Le travail a ete efface depuis : ces ecrans n'ont plus de sens, « Precedent » les depasse.
  if (instantane.session !== _coLettreSessionHistorique) { return 'sauter'; }
  _coLettreEcran = instantane.ecran;
  _coLettreDetour = !!instantane.detour;
}

function pageCoLettre() {
  _coLettreSynchroniserHistorique();
  if (_coLettreDetour) { _coLettreRendreIntro(); return; }
  if (_coLettreEcran === 'depot') { _coLettreRendreDepot(); return; }
  if (_coLettreEcran === 'synthese' && _coLettreDocument) { _coLettreRendreSynthese(); return; }
  if (_coLettreEcran === 'choix-assistant') { _coLettreRendreChoixAssistant(); return; }
  if (_coLettreEcran === 'reponse') { _coLettreRendreReponse(); return; }
  _coLettreRendreIntro();
}

// "Retour" d'un ecran de travail ou bouton "Revoir la presentation" ->
// intro affichee PAR-DESSUS le travail en cours (non destructif, rien
// n'est perdu). Meme mecanisme que ctRevenirALaPresentation() (Coherence,
// correctif RC-03) et _prepLEVoirPresentation() (Préparer ma lettre et mon
// entretien).
function _coLettreVoirPresentation() {
  _coLettreDetour = true;
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}
// "Revenir au module" depuis l'intro en detour -> ecran de travail quitte
// (_coLettreEcran n'a jamais bouge pendant le detour).
function _coLettreRevenirModule() {
  _coLettreDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}
// TACHE (retour Denis, 2026-09-07, BUG REEL : "Retour" depuis l'ecran de
// depot bouclait avec l'intro) : _coLettreVoirPresentation() (detour) n'est
// PAS le bon mecanisme ici -- l'intro EN DETOUR revient elle-meme sur
// 'depot' via son propre "Retour"/"Revenir au module", ce qui cree une
// boucle a 2 ecrans au lieu de continuer a reculer vers l'accueil. Le
// depot est le TOUT PREMIER ecran de travail : son "Retour" doit afficher
// l'intro en mode NORMAL (pas en detour), pour que le propre "Retour" de
// l'intro continue ensuite vers l'accueil de la carte -- meme patron deja
// correct que _prepLERetourIntro() ("Preparer ma lettre et mon entretien")
// et ctRetourDepuisCollecte() (Coherence). Non destructif : _coLettreDocument
// n'est jamais efface ici.
// Arrivé par l'encart de la version rapide : « Retour » ramène à « Vos documents » de la version rapide (retour Denis, 25/10/2026, point 7).
function _coLettreRetourDepuisPreparer() { if (_approfondiViaEncart) { _retourVosDocumentsRapide(); } else { _coLettreRetourIntro(); } }
function _coLettreRetourDepuisSynthese() { if (_approfondiViaEncart) { _retourVosDocumentsRapide(); } else { _coLettreRetourDepot(); } }
function _coLettreRetourIntro() {
  _coLettreEcran = 'intro';
  _coLettreDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}
// "Retour" depuis l'ecran "Choisir mon assistant" -> revient au depot du
// CV (l'ecran precedent au sens strict), sans rien detruire : le CV deja
// depose reste marque comme depose.
function _coLettreRetourDepot() {
  _coLettreEcran = 'depot';
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}
// "Retour" depuis l'ecran "Coller la reponse" -> revient au choix de
// l'assistant (permet de repartir avec un autre assistant).
function _coLettreRetourChoixAssistant() {
  _coLettreEcran = 'choix-assistant';
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}
// Profil servant à comparer « avant » et « après » une réponse (consigne 728). Un choix d'écriture non touché vaut sa valeur par défaut :
// « Vos documents » l'inscrit après coup, ce n'est pas une modification de la personne.
function _retourProfilCompare(type) {
  var table = dossier.preferencesIAParType || {};
  var avant = table[type];
  var complet = Object.assign({}, avant);
  Object.keys(STYLE_CV_DEFAUTS).forEach(function (k) { if (complet[k] === null || complet[k] === undefined) { complet[k] = STYLE_CV_DEFAUTS[k]; } });
  table[type] = complet;
  try { return texteProfilEffectif(type); } finally { table[type] = avant; }
}

// Choisir « Madame » ou « Monsieur » APRÈS la réponse (l'écran des coordonnées le demande) ne la périme pas : si l'empreinte d'alors est celle
// d'un profil sans civilité, la réponse reste à jour (constat du 16/12/2026). Passer d'une civilité à l'autre la périme toujours.
function _retourSansCivilite(gardee, calcul) {
  var actuelle = calcul();
  if (actuelle === gardee || !dossier.identite || !dossier.identite.civilite) { return actuelle; }
  var civilite = dossier.identite.civilite;
  dossier.identite.civilite = null;
  try { return calcul() === gardee ? gardee : actuelle; } finally { dossier.identite.civilite = civilite; }
}

// ---------- Revenir après une réponse (consigne 728, brique modules/retour-reponse/) : lettre ----------
var _coLettreEnvoi = '';                 // empreinte de la dernière demande envoyée
var _coLettreNouvelleDemande = false;    // la personne a demandé à recommencer alors qu'une lettre est là
var _coLettreAttente = null;             // nouvelle réponse arrivée alors que la lettre avait été retouchée
// Lettre obtenue par CE parcours (une lettre de la version rapide ne compte pas : ici, la personne vient la construire).
function _coLettreAReponse() {
  var l = dossier.ia && dossier.ia.lettre;
  return !!(l && l.retour && l.retour.empreinte && l.versions && l.versions.length);
}
// Ce qui part chez l'assistant, consignes mises à part : profil, CV relu, appuis joints.
function _coLettreEmpreinte() {
  var profil = '';
  _profilCiviliteSeule = true;
  try { profil = _retourProfilCompare('lettre'); } finally { _profilCiviliteSeule = false; }
  return retourReponseEmpreinte([profil, _coLettreCvTexte(), _coLettreSectionsJointes()]);
}
function _coLettreSituation() {
  if (!_coLettreAReponse()) { return ''; }
  var gardee = dossier.ia.lettre.retour.empreinte;
  // Sans le CV en mémoire (sauvegarde rouverte), rien ne permet de comparer : la lettre est considérée à jour.
  return retourReponseSituation(true, gardee, (_coLettreDocument && _coLettreCvRelu) ? _retourSansCivilite(gardee, _coLettreEmpreinte) : gardee);
}
function _coLettreEtapeARevoir(i) { return i >= 2 && _coLettreSituation() === 'perimee'; }
function _coLettreNouvelle() { _coLettreNouvelleDemande = true; _coLettreRetourChoixAssistant(); }
// La réponse arrivée devient la lettre du dossier, puis « Vos documents ».
function _coLettreGarderReponse(arrivee) {
  var valeurs = arrivee.valeurs;
  if (!dossier.ia) { dossier.ia = creerDossierIAVide(); }
  if (!dossier.ia.lettre) { dossier.ia.lettre = {}; }
  dossier.ia.lettre.accroche = valeurs.accroche;
  dossier.ia.lettre.arguments = valeurs.arguments;
  var versionsRecues = valeurs.versions || [];
  var v0 = versionsRecues[0] || { objet: '', texte: '', texteCourt: '' };
  dossier.ia.lettre.versions = versionsRecues;
  dossier.ia.lettre.versionActive = 0;
  dossier.ia.lettre.lettre = { objet: v0.objet, texte: v0.texte, texteCourt: v0.texteCourt || '' };
  retourReponseNoter(dossier.ia.lettre, arrivee.empreinte, retourReponseSignatureLettre(dossier.ia.lettre));
  _coLettreAttente = null;
  _coLettreNouvelleDemande = false;
  _coLettreReponseForcerCollage = false;
  dossier.dernierDocumentPrepare = 'lettre';
  // TACHE (retour utilisateur 2026-09-17, point 8) : signale à pageResultats() que ce document vient de co-lettre (barre du module),
  // jamais du pipeline 'pret'/'maj'/'nouveau'. Lu par afficherProgression() et pageResultats() (js/app.js).
  dossier._origineCoLettre = true;
  if (typeof trackEvenement === 'function') { trackEvenement('lettre_generee'); }
  naviguerVers('resultats');
}

// Barre d'etapes cliquable (consigne 725) : revenir demande que le CV depose soit encore la ; « Terminé » demande une lettre.
function _coLettreRouteEtape(i) {
  var lettre = (dossier.ia && dossier.ia.lettre) || {};
  var lettreFaite = !!(lettre.texte || (lettre.versions && lettre.versions.length));
  if (i === 3) { return lettreFaite ? 'js:_coLettreVoirLettreDansVosDocuments()' : null; }
  if (!_coLettreDocument) { return null; }
  if (i === 0) { return 'js:_coLettreRetourDepot()'; }
  if (!_coLettreCvRelu || _coLettreEtatCta().bloque) { return null; }
  if (i === 1) { return 'js:_coLettreRetourChoixAssistant()'; }
  return (_etatTransitionIA || lettreFaite) ? 'js:_coLettreAllerReponse()' : null;
}
function _coLettreAllerReponse() {
  _coLettreEcran = 'reponse';
  naviguerVers('co-lettre');
}
function _coLettreVoirLettreDansVosDocuments() {
  dossier.dernierDocumentPrepare = 'lettre';
  naviguerVers('resultats');
}
// Relance complete du parcours (bouton "Recommencer" de l'intro) : efface
// le CV depose, repart de zero. La lettre deja ecrite (dossier.ia.lettre)
// n'est PAS effacee ici -- meme regle que partout ailleurs, rien n'est
// perdu tant qu'une nouvelle lettre n'est pas enregistree par-dessus.
function _coLettreRecommencer() {
  _coLettreOublierTravail();
  _coLettreEcran = 'depot';
  if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); }
}

// Oublie tout ce que le module garde en memoire (jamais dossier.ia.lettre), sans changer d'ecran : partage avec oublierDocumentsEnMemoire().
function _coLettreOublierTravail() {
  _approfondiViaEncart = false;
  _coLettreSessionHistorique++;
  _coLettreDocument = null;
  if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('coLettre'); reinitialiserDepotCVEnPage('coReco'); reinitialiserDepotCVEnPage('coMesComp'); }
  _coLettreRecoDepotOuvert = false;
  _coLettreRecos = [];
  _coLettreRecoFichiers = {};
  _coLettreRecoChoisie = null;
  _coLettreRecoReponse = null;
  _coLettreAppuiMesComp = null;
  _coLettreAppuiTexte = '';
  _coLettreAppuiMoment = ''; _coLettreAncienne = null; _coLettreAncienneDepotOuvert = false;
  _coLettreAppuiTexteValide = ''; _coLettreAppuiMotsOuvert = null; _coLettreAppuiMesCompDepose = null; _coLettreMesCompDepotOuvert = false;
  _coLettreCvRelu = false;
  _coLettreEnvoi = ''; _coLettreNouvelleDemande = false; _coLettreAttente = null;
  _coLettreEtatDepot = { blocsOuverts: {} };
  _coLettreEcran = 'intro';
  _coLettreEcranRepris = null;
}

// TACHE (retour Denis, 2026-08-31) : vraie page de presentation du module
// "Co-construire ma lettre de motivation" (route 'co-lettre'), avec
// synthese du travail deja fait. Atteinte depuis la tuile Boite a outils.
function _coLettreRendreIntro() {
  var lettreFaite = !!(dossier.ia && dossier.ia.lettre &&
    (dossier.ia.lettre.accroche || (dossier.ia.lettre.arguments || []).length ||
      (dossier.ia.lettre.lettre && dossier.ia.lettre.lettre.texte)));
  // TACHE (retour utilisateur 2026-09-17, point 6 : "Continuer/Recommencer
  // comme dans Mes documents") : jusqu'ici, l'encart de reprise ne
  // reconnaissait qu'une lettre DEJA TERMINEE (lettreFaite) -- un CV depose
  // mais pas encore transmis a l'assistant (etape "Preparer" ou "Assistant")
  // ne montrait rien de tel, alors que la tuile Accueil (voir plus bas,
  // brancher('btnCarteAccueilLettre', ...)) force desormais _coLettreEcran a
  // 'intro' a chaque retour, comme "Mes documents". Sans cette 2e detection,
  // tout travail non termine semblerait perdu.
  var travailEnCours = !lettreFaite && !!_coLettreDocument;
  function confirmerRecommencer() {
    if (typeof confirmerAction !== 'function') { _coLettreRecommencer(); return; }
    confirmerAction(
      'Recommencer une lettre de motivation ?',
      'Vous allez repartir du dépôt de votre CV pour une nouvelle lettre. La lettre déjà écrite reste accessible tant que vous n’en enregistrez pas une autre.',
      'Recommencer', 'btn-danger', _coLettreRecommencer
    );
  }
  var syntheseHTML = '';
  var actionsSynthese = [];
  if (!_coLettreDetour && lettreFaite) {
    // TACHE (chantier "bouton presentation", 2026-09-01) : meme langage que
    // l'encart "Continuer / Recommencer" des modules routes.
    syntheseHTML = _introBlocReprise(
      'Vous avez déjà travaillé une lettre de motivation.',
      'btnCoLettreContinuer', 'btnCoLettreRecommencer', 'Voir ma lettre');
    actionsSynthese.push({
      id: 'btnCoLettreContinuer',
      action: function () { dossier.dernierDocumentPrepare = 'lettre'; naviguerVers('resultats'); }
    });
    actionsSynthese.push({ id: 'btnCoLettreRecommencer', action: confirmerRecommencer });
  } else if (!_coLettreDetour && travailEnCours) {
    syntheseHTML = _introBlocReprise(
      'Vous avez commencé à préparer votre lettre de motivation.',
      'btnCoLettreContinuer', 'btnCoLettreRecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnCoLettreContinuer',
      action: function () {
        // TACHE (point 6) : _coLettreEcranRepris retient l'ecran quitte au
        // moment ou la tuile a force 'intro' (voir plus bas) -- jamais
        // invente, repli sur 'depot' seulement si absent (1ere reprise
        // apres un rechargement de page, ou l'etat en memoire est perdu).
        _coLettreEcran = _coLettreEcranRepris || 'depot';
        naviguerVers('co-lettre');
      }
    });
    actionsSynthese.push({ id: 'btnCoLettreRecommencer', action: confirmerRecommencer });
  }
  var config = {
    temps: 'lettre',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'preparer',
    detour: _coLettreDetour,
    detourLogo: 'bi-pen',
    detourBoutonId: 'btnCoLettreRevenirModuleHaut',
    detourCtaId: 'btnCoLettreRevenirModuleBas',
    onRevenir: _coLettreRevenirModule,
    onRevenirExpr: '_coLettreRevenirModule()',
    titre: '<i class="bi bi-pen"></i> Ma lettre de motivation',
    sousTitre: 'Vous n’écrivez pas seul : un assistant en ligne propose, vous gardez la main sur chaque phrase.',
    etapes: CO_LETTRE_NAV_ETAPES,
    video: 'lettre',
    ctaId: 'btnCoLettreCommencer',
    ctaLabel: 'Écrire ma lettre de motivation &#8594;',
    ctaMasque: (!_coLettreDetour && (lettreFaite || travailEnCours)),
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    onCta: function () { _coLettreEcran = 'depot'; naviguerVers('co-lettre'); },
    blocsHTML:
        _introBlocAccroche('<strong>La page blanche est le vrai obstacle d’une lettre de motivation.</strong> Ici, vous n’en partez pas. Vous avancez à deux, à votre rythme.') +
        _introBlocSection('&#127919; À quoi ça sert',
          '<p class="mb-0">Écrire une lettre qui vous ressemble, sans rester bloqué devant une feuille vide. L’assistant propose une structure et des formulations à partir de votre parcours réel ; vous choisissez ce que vous gardez, ce que vous changez, ce que vous enlevez.</p>') +
        _introBlocSection('&#128203; Ce qui va se passer',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Vous choisissez un assistant en ligne (ChatGPT ou un autre) et vous échangez avec lui, <strong>au clavier ou à la voix</strong>.</li>' +
          '<li>Vous partez de votre CV, sous la forme que vous avez : un fichier, une photo, un scan, ou simplement le texte collé. Pas besoin qu’il soit mis en forme ni créé dans l’application.</li>' +
          '<li>Vous le relisez à l’écran et vous masquez ce que vous ne voulez pas transmettre (nom, adresse, téléphone).</li>' +
          '<li>Vous indiquez le poste visé et, si vous les avez, l’offre et le nom de l’entreprise.</li>' +
          '<li>L’assistant propose un plan et des phrases. Vous reprenez, modifiez, coupez, autant de fois qu’il le faut.</li>' +
          '<li>Quand la lettre vous convient, vous la rapportez ici.</li>' +
          '</ul>') +
        _introBlocSection('&#128683; Ce que cette partie ne fait pas',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Ce n’est pas une lettre générée d’un clic qu’il n’y aurait plus qu’à envoyer.</li>' +
          '<li>Ce n’est pas une analyse de votre CV : ici, vous rédigez un document, vous ne faites pas l’état des lieux de votre candidature.</li>' +
          '<li>Rien n’est écrit à votre place sans que vous le validiez. La lettre reste la vôtre.</li>' +
          '</ul>') +
        _introBlocSection('&#128077; Vous gardez la main',
          '<p class="mb-0">À chaque étape, c’est vous qui décidez : ce que vous transmettez, ce que vous gardez du texte proposé, ce que vous reformulez. L’assistant propose, vous tranchez.</p>') +
        _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Repartir avec votre lettre au format Word (DOCX), prête à joindre à votre candidature.</li>' +
          '<li>En copier une version courte pour le corps d’un e-mail, ou l’ouvrir en aperçu pour la relire et l’imprimer.</li>' +
          '</ul>') +
        _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
          '<p class="mb-0">À tout moment, vous pouvez mettre de côté une réflexion utile sur votre parcours (un doute, une idée, une chose à en dire) dans Mes Repères, pour vous ou votre conseiller.</p>') +
        _introBlocSection('&#128172; Comment ça se passe concrètement',
          '<p class="mb-0">L’application prépare et copie le texte de départ pour vous. Vous le collez sur le site de l’assistant, vous échangez avec lui, puis vous revenez coller la lettre ici. Vous êtes guidé à chaque étape ; vous n’avez rien à taper pour démarrer.</p>') +
        _introBlocEncart('&#128274;', 'Avant de transmettre votre CV, vous passez par un écran de vérification où vous pouvez masquer votre nom, votre adresse ou votre téléphone.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_intro_affichee'); }
}

// ---------- Ecran "Votre CV" (remplace la fenetre ouvrirDepotLettreV1) ----------

// TACHE (chantier "elimination des fenetres de depot CV", module 1/3) :
// meme langage visuel que le bloc 1 de la page "Preparer" depliante
// (bilanCorpsCiblageOffreHTML / htmlPreparerLettreEntretienDepliante,
// classe .bilan-preparer reutilisee telle quelle -- brique visuelle
// partagee, nommee d'apres son premier consommateur comme
// bilanCorpsCiblageOffreHTML) : un seul document ici (le CV), pas de bloc
// "situation"/"offre" -- ce parcours n'en a jamais demande.
// Bande "Revoir la présentation" partagée par les 3 écrans de travail --
// même bouton, même place, même note (une seule fois "vue") sur chacun.
function _coLettreBandePresentation() {
  var bouton = '<div><button type="button" id="btnCoLettreRevoirPres" class="btn-revoir-module">' +
    '<i class="bi bi-pen"></i> Revoir la présentation</button></div>' +
    (typeof noteRevoirModuleDejaVue === 'function' && !noteRevoirModuleDejaVue()
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button></div>'
      : '');
  return (typeof htmlBandeRepriseModule === 'function') ? htmlBandeRepriseModule(bouton, '') : bouton;
}
// Cable le bouton ci-dessus -- a appeler par chacun des 3 ecrans apres rendu.
function _coLettreBrancherBandePresentation() {
  var btn = document.getElementById('btnCoLettreRevoirPres');
  if (btn) { btn.addEventListener('click', _coLettreVoirPresentation); }
}

// TACHE (refonte L1 "Co-construire ma lettre", etape 6, 2026-09-07,
// docs/CHANTIER_L1_CO_LETTRE_MOTIVATION.md §3ter) : l'ecran "Preparer"
// passe d'un bloc unique (le CV) a une page depliante a 2 blocs. Bloc 2
// "L'entreprise et le poste" ajoute -- une lettre de motivation s'adresse
// a une entreprise precise. 100% briques existantes, aucune nouvelle :
//   - poste vise -> dossier.metierCible (champ deja lu par texteProfil)
//   - bilanCorpsCiblageOffreHTML() + bilanCablerCiblageOffre() +
//     bilanLireCiblageOffre() : entreprise / site / offre / type de
//     structure (meme bloc que le Bilan et "Preparer ma lettre et mon
//     entretien")
//   - contenuCiviliteRecruteurCandidature() +
//     wireCiviliteEtCouleurRecruteurCandidature() : civilite + nom du
//     recruteur (formule d'appel de la lettre)
// Tout est facultatif : seul le CV depose active le CTA.
// Etape c4 (24/10/2026) : « Changer de metier » a trois choix. typeRecherche ne connait que 'simple' et 'offre' : le choix fait a l'ecran
// entre « une offre » et « une entreprise precise sans offre » est garde ici (etat de l'ecran, jamais persiste), puis departage par
// formeCandidatureLettreCo (modules/lettre-core) avec l'offre saisie et l'entreprise.
// E1.0 (24/10/2026) : la forme choisie est une donnee du dossier (dossier.formeChoisie), lue par formeCandidatureActuelle() (js/app.js), partagee par tous les ecrans.
function _coLettreFormeCandidature() { return formeCandidatureActuelle(); }

// Etape c2 (24/10/2026) : la carte « Repondre a une offre » ne pose plus ni « Votre recherche porte sur » ni « Votre recherche
// concerne » : c'est forcement un metier precis et une offre. On pose donc ces deux choix ICI, avant l'affichage, pour que le reste
// de l'application (completude du bloc, type de CV, profil envoye a l'assistant) lise les valeurs habituelles.
function _coLettreNormaliserCarteOffre() {
  if (dossier.objectif !== 'offre') { return; }
  if (dossier.modeRecherche !== 'metier') {
    if (typeof viderMetiersCandidats === 'function') { viderMetiersCandidats(); }
    dossier.modeRecherche = 'metier';
  }
  if (dossier.typeRecherche !== 'offre') {
    dossier.typeRecherche = 'offre';
    if (typeof typeCVDepuisTypeRecherche === 'function') { dossier.typeCV = typeCVDepuisTypeRecherche(); }
  }
}

// Depot du CV EN PAGE (brique htmlDepotCVEnPage, consigne 28, 30/10/2026) : plus de fenetre de depot ni de fenetre de relecture.
function _coLettreDepotCfg() {
  var doc = _coLettreDocument;
  var texteDoc = (doc && doc.type === 'texte' && typeof doc.valeur === 'string') ? doc.valeur : '';
  return {
    cle: 'coLettre',
    ensuite: 'Vous dites ensuite à qui la lettre s’adresse.',
    titreDocument: 'CV',
    avecIdentite: true,
    fait: !!(doc && _coLettreCvRelu),
    nomFait: (doc && doc.nomFichier) || '',
    texteFait: texteDoc,
    texteARelire: (doc && !_coLettreCvRelu) ? texteDoc : '',
    nomARelire: 'CV déjà dans l’application',
    jeNaiPasDeCv: (typeof _candBoutonSansCv === 'function') ? _candBoutonSansCv() : undefined,
    rerender: _coLettreRendreDepot,
    onDocumentPrepare: function (documentPrepare) {
      if (!documentPrepare) { return; }
      _coLettreDocument = documentPrepare;
      _coLettreCvRelu = true;   // le depot en page a deja fait la relecture et le masquage
      // Reste sur la page « Preparer » (pas de saut vers l'assistant) : seul « Choisir mon assistant » fait passer a l'ecran suivant.
      _coLettreRendreDepot();
    }
  };
}

function _coLettreRendreDepot() {
  _coLettreNormaliserCarteOffre();
  var cvPresent = !!_coLettreDocument;
  // Chemin fichier / photo = texte deja lu (OCR si besoin) puis relu et masque dans ouvrirAssistantDepotCV.
  // Chemin "Ou coller le texte" = brut tant que _coLettreCvRelu n'est pas passe a true par bilanDemanderRelectureCv.
  var cvRelu = cvPresent && _coLettreCvRelu;
  // TACHE (retour utilisateur 2026-09-17, point 2) : "L'entreprise et le
  // poste" (simple champ texte + entreprise/offre) est remplace par le
  // fonctionnement de "Votre objectif" (pageObjectif(), js/app.js) : type de
  // candidature (OBJECTIF_CHOIX_CANDIDATURE, memes cartes) puis
  // contenuModeRecherche()/contenuCandidature() (memes fonctions, memes
  // champs metier/domaine/offre/entreprise/site/type de structure -- rien
  // invente). Civilite et nom du recruteur restent le mecanisme deja en
  // place pour "avez-vous un contact dans l'entreprise" juste en dessous.
  var candidatureRenseignee = !!dossier.objectif;
  var estStageAlternancePmsmp = !!dossier.objectif && ['stage', 'alternance', 'pmsmp', 'formation'].indexOf(dossier.objectif) !== -1;
  // TACHE (retour utilisateur 2026-09-17, precision : "je veux voir le 4eme
  // point comme les 3 autres des la 1ere page, mais qu'il s'ouvre quand les
  // conditions sont reunies") : bloc 4 "Adaptation au metier" est toujours
  // PRESENT (comme les blocs 1/2/3), seul son etat ouvert/ferme depend de
  // cette etape cle du bloc 3 -- pas du premier choix de type de
  // candidature (trop tot, tout le detail entreprise/offre arrive encore
  // apres).
  // TACHE (retour utilisateur 2026-09-17, bug reel confirme : "candidature
  // spontanee + metier precis -> le bloc 3 se ferme des que je choisis
  // n'importe quoi d'autre, pas seulement a la question sur le
  // recruteur") : civiliteRecruteurTouchee est LE seul signal utilise
  // desormais, pour les 6 objectifs (pas seulement stage/alternance/pmsmp) --
  // contenuModeRecherche() pose lui aussi cette question tot ou tard (via
  // contenuCoordonneesEntrepriseBilanInline si offre, ou
  // contenuCandidatureReduiteSansStructure si spontanee/reconversion en
  // recherche simple, toutes deux ecrivent le MEME drapeau, voir
  // wireCiviliteEtCouleurRecruteurCandidature()/wireCandidatureReduiteSansStructure(),
  // js/app.js) -- dossier.modeRecherche seul (1er choix du bloc 3) etait
  // trop tot, avant meme d'avoir vu cette question.
  var etapeCleCandidatureFranchie = !!(dossier.rechercheCandidature && dossier.rechercheCandidature.civiliteRecruteurTouchee);
  // Etape c3 : une candidature spontanee « de facon generale » n'a plus de question sur la personne qui recrute ; elle ouvre
  // « Adaptation au metier » des que le metier ou le domaine est choisi (sans refermer « Votre candidature » : le type de structure reste a voir).
  var candidatureGeneraleComplete = candidatureGeneraleCompleteLettreCo({
    objectif: dossier.objectif, typeRecherche: dossier.typeRecherche, modeRecherche: dossier.modeRecherche,
    metierCible: dossier.metierCible, secteurCible: dossier.secteurCible, intituleDomaine: intituleDomaineActuel() });
  var prefsLettreCourantes = dossier.preferencesIAParType.lettre;
  // TACHE (retour utilisateur 2026-09-17, meme demande) : "Adaptation au
  // metier" (meme composant que "Creer un nouveau CV", contenuRectangleStyleCV(),
  // deja unifie plus tot ce jour pour pageResultats()) doit aussi etre posee
  // ICI, avant le passage chez l'assistant -- jusqu'ici, dossier.preferencesIAParType.lettre
  // restait toujours a ses valeurs par defaut pour ce parcours, le ton de la
  // lettre ne s'adaptait donc jamais aux choix de la personne.
  // TACHE (retour utilisateur 2026-09-17, suite) : appliquerDefautsStyleCV()
  // n'etait jamais appelee pour ce parcours (seul pageAssistant()/pageResultats()
  // le faisaient, voir js/app.js) -- meme reglages par defaut ICI que dans
  // "Creer un nouveau CV" (niveau de langage/vocabulaire/ton/longueur
  // pre-choisis, seuls "niveau de poste" et "situation actuelle" restent a
  // renseigner). Idempotente (ne remplit que les valeurs encore nulles) :
  // sans effet une fois la personne deja passee par le bloc 4.
  if (typeof appliquerDefautsStyleCV === 'function') { appliquerDefautsStyleCV('lettre'); }
  var html = barreEtapesModule(CO_LETTRE_NAV_ETAPES, 0, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
    htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'Préparer', '') +
    '<details class="bloc-depli' + (cvPresent ? ' bd-ok' : '') + '" id="coLettreBlocCv"' + (ouvertBlocDepliManuel(_coLettreEtatDepot, 'blocCv', !cvPresent) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">1</span><span class="preparer-titre">Votre CV</span>' +
    '<span class="pilule-etat ' + (cvPresent ? 'pe-ok">Déposé &middot; vous pouvez le changer' : 'pe-attente">À déposer') + '</span></summary>' +
    '<div class="bloc-depli-corps">' +
    (typeof htmlDepotCVEnPage === 'function' ? htmlDepotCVEnPage(_coLettreDepotCfg()) : '') +
    '</div></details>' +
    '<details class="bloc-depli' + (candidatureRenseignee ? ' bd-ok' : '') + '" id="coLettreBlocCible"' + (ouvertBlocDepliManuel(_coLettreEtatDepot, 'blocCible', cvPresent && cvRelu && !etapeCleCandidatureFranchie) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">2</span><span class="preparer-titre">Votre candidature</span>' +
    '<span class="pilule-etat ' + (candidatureRenseignee ? 'pe-ok">Renseigné' : 'pe-attente">À renseigner') + '</span></summary>' +
    '<div class="bloc-depli-corps">' +
    '<p>Une lettre de motivation s’adresse à une entreprise précise. Plus vous en dites ici, plus elle sera ciblée.</p>' +
    (objectifDeCandidaterActif() ? htmlRappelObjectifCandidater() : (
    '<p class="mb-2">Quel type de candidature préparez-vous ?</p>' +
    '<div class="grille-objectif grille-situations">' +
    OBJECTIF_CHOIX_CANDIDATURE.map(function (o) {
      return '<button type="button" class="carte-objectif' + (carteObjectifActive(o.id) ? ' carte-objectif--actif' : '') + '" data-action="objectif" data-value="' + o.id + '">' +
        '<i class="bi ' + o.icon + '" aria-hidden="true"></i>' +
        '<span class="carte-objectif-titre">' + o.title + '</span>' +
        '<span class="carte-objectif-desc">' + o.desc + '</span>' +
        '</button>';
    }).join('') +
    '</div>')) +
    (dossier.objectif
      // TACHE (retour utilisateur 2026-09-17, bug reel trouve au test
      // navigateur : "Connaissez-vous la personne..." apparaissait EN
      // DOUBLE) : contenuModeRecherche()/contenuCandidature() posent deja
      // eux-memes la question civilite/nom du recruteur (via
      // contenuCoordonneesEntrepriseBilanInline / contenuCandidatureReduiteSansStructure /
      // contenuCandidature -- les 3 chemins la contiennent deja), exactement
      // comme sur "Votre objectif". Le bloc contenuCiviliteRecruteurCandidature()
      // separe qui vivait ici avant (ancien bloc "L'entreprise et le poste")
      // est donc retire, jamais recree.
      // TACHE (retour utilisateur 2026-09-17, "les couleurs de l'entreprise
      // ne concernent que le CV, jamais la lettre") : contenuCouleurEntrepriseCandidature()
      // a deja son propre garde-fou (docActifActuel() !== 'cv' -> ''), mais
      // docActifActuel() se rabat sur dossier.dernierDocumentPrepare, qui ne
      // vaut 'lettre' qu'APRES l'import final (voir plus bas) -- pendant tout
      // cet ecran "Preparer", il valait encore 'cv' (ou le repli general),
      // laissant la question apparaitre a tort. Bascule locale le temps de
      // ce seul appel, restauree juste apres -- jamais une modification du
      // garde-fou partage lui-meme (les autres appelants de cette fonction,
      // eux, resolvent docActifActuel() correctement). contenuCandidature(true) :
      // "Je ne sais pas" n'est plus precoche (voir la fonction) -- l'etape
      // cle qui ouvre le bloc 4 (etapeCleCandidatureFranchie plus haut) doit
      // correspondre a une vraie reponse de la personne, jamais a un defaut
      // silencieux.
      ? '<div class="mt-3">' + (function () {
          var docPrepareAvant = dossier.dernierDocumentPrepare;
          dossier.dernierDocumentPrepare = 'lettre';
          var htmlCandidature = estStageAlternancePmsmp ? contenuCandidatureAvecMetierStage(true) : contenuModeRecherche(false, { modeUnifie: true, formeCandidature: _coLettreFormeCandidature() });
          dossier.dernierDocumentPrepare = docPrepareAvant;
          return htmlCandidature + _coLettreHtmlAppuis();
        })() + '</div>'
      : '') +
    '</div></details>' +
    _liaisonBlocs('Une fois ces précisions données, il reste à régler le ton de la lettre selon votre métier.') +
    // TACHE (retour utilisateur 2026-09-17, point 2 (suite)) : "Adaptation au
    // metier" -- meme composant que "Creer un nouveau CV"
    // (contenuRectangleStyleCV(), deja source unique depuis la refonte du
    // meme jour du panneau equivalent de "Vos documents"). Posee AVANT le
    // passage chez l'assistant (bloc 4, avant le bouton "Choisir mon
    // assistant" plus bas), pour que le ton de la lettre s'adapte reellement
    // aux choix de la personne -- jusqu'ici, ce reglage n'existait pas du
    // tout pour ce parcours.
    // TACHE (retour utilisateur 2026-09-17, precision) : le bloc 4 est
    // desormais TOUJOURS present, comme les blocs 1/2/3 (visible des le 1er
    // affichage) -- seul son etat ouvert/ferme reste conditionnel, exactement
    // comme les blocs 1 et 2 : ouvert des que l'etape cle du bloc 3 est
    // franchie, puis se referme de lui-meme une fois "Votre situation en ce
    // moment" renseignee (voir bouton "Choisir mon assistant" plus bas, qui
    // en depend desormais) -- plus de bouton de validation separe
    // (masquerBoutonValider=true, voir contenuRectangleStyleCV()).
    '<details class="bloc-depli' + (dossier.situationActuelle ? ' bd-ok' : '') + '" id="coLettreBlocAdaptation"' + (ouvertBlocDepliManuel(_coLettreEtatDepot, 'blocAdaptation', (etapeCleCandidatureFranchie || candidatureGeneraleComplete) && !dossier.situationActuelle) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">3</span><span class="preparer-titre">Adaptation au métier</span>' +
    '<span class="pilule-etat ' + (dossier.situationActuelle ? 'pe-ok">Renseigné' : 'pe-attente">À renseigner') + '</span></summary>' +
    '<div class="bloc-depli-corps">' + contenuRectangleStyleCV('lettre', true, true) + '</div>' +
    '</details>' +
    // TACHE (retour utilisateur 2026-09-17, "votre situation en ce moment
    // ... c'est une information importante pour la redaction de la lettre") :
    // "Choisir mon assistant" exige desormais, en plus du CV depose et relu,
    // que dossier.situationActuelle soit renseigne (bloc 4) -- "Votre
    // candidature" (bloc 3) reste seul facultatif. Raison du blocage
    // toujours visible sous le bouton (pas seulement au survol -- public
    // peu a l'aise avec l'informatique, voir CLAUDE.md), + attribut title
    // pour l'info-bulle au survol sur les ecrans qui la supportent.
    // Le message de blocage n'est plus dans la page (demande de Denis, 24/10/2026) : il apparait au survol du bouton « Choisir mon assistant » de la barre du bas.
    '</div>';

  // Etape (c1) du chantier lettre, 24/10/2026 : « Choisir mon assistant » est aussi dans la barre fixe du bas
  // (meme action, meme etat desactive que le bouton de la page, voir _coLettreMajCta).
  var etatBarre = _coLettreEtatCta();
  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer co-lettre-parcours">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', 'co-lettre-choix-assistant', 'Continuer &#8594;', {
      onclickPrecedent: '_coLettreRetourDepuisPreparer()', onclickSuivant: '_coLettreAllerVersAssistant()', idSuivant: 'btnCoLettreVersAssistantBarre',
      suivantDesactive: etatBarre.bloque, suivantDesactiveMessage: echapperAttribut(etatBarre.phrase)
    }) + '</div>';
  _coLettreBrancherDepot();
  if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_depot_affiche'); }
}

// Etape (c1), 24/10/2026 : etat du bouton « Choisir mon assistant » = regles de modules/lettre-core/raisonsBlocageLettreCo.js
// appliquees au dossier. Une seule lecture du dossier, partagee par la page, la barre du bas et le clic.
function _coLettreEtatCta() {
  var rc = (typeof dossier !== 'undefined' && dossier.rechercheCandidature) || {};
  var raisons = raisonsBlocageLettreCo({
    cvPresent: !!_coLettreDocument, cvRelu: !!_coLettreDocument && !!_coLettreCvRelu,
    objectif: dossier.objectif, modeRecherche: dossier.modeRecherche, metierCible: dossier.metierCible, secteurCible: dossier.secteurCible,
    typeRecherche: dossier.typeRecherche, forme: dossier.objectif === 'reconversion' ? _coLettreFormeCandidature() : null,
    intituleDomaine: intituleDomaineActuel(),
    entreprise: rc.entreprise, situationActuelle: dossier.situationActuelle, typeStageATrancher: !!dossier._typeStageATrancher,
    metierStageRequis: metierStageRequis(), posteStage: posteStageSaisi()
  });
  return { bloque: raisons.length > 0, raisons: raisons, phrase: phraseBlocageLettreCo(raisons) };
}
// Remise a zero de la candidature saisie (metier, domaine, choix general ou entreprise, entreprise, site, offre, structure, recruteur).
// « Adaptation au metier » (situation, reglages d'ecriture) est conservee : elle ne depend pas de la carte.
function _coLettreEffacerCandidature() {
  if (typeof viderMetiersCandidats === 'function') { viderMetiersCandidats(); }
  dossier.formeChoisie = null;
  dossier.intituleDomaine = null;
  dossier.modeRecherche = null;
  dossier.typeRecherche = null;
  dossier.rechercheCandidature = { entreprise: '', site: '', lienOffre: '', texteOffre: '', typeStructure: '', civiliteRecruteur: '', nomRecruteur: '',
    civiliteRecruteurTouchee: false, mettreEnAvantCouleurEntreprise: false, couleurEntreprise: '' };
}
function _coLettreAllerVersAssistant() {
  // Garde-fou confidentialite : jamais vers l'assistant sans CV relu (un CV colle en texte non relu partirait brut).
  if (!_coLettreDocument || !_coLettreCvRelu) { return; }
  if (_coLettreEtatCta().bloque) { return; }
  if (!_approfondiViaEncart) { _coLettreVersChoixAssistant(); return; }   // arrivée directe : pas de synthèse
  _syntheseChoixOuverts = false;
  _coLettreEcran = 'synthese';   // 25/10/2026 : la page « Synthèse » passe avant le choix de l'assistant (maquette validée par Denis), seulement après l'encart de la version rapide
  naviguerVers('co-lettre');
}
function _coLettreVersChoixAssistant() {
  _coLettreEcran = 'choix-assistant';
  naviguerVers('co-lettre');
}
// Départ direct de la version rapide vers la version approfondie (demande de Denis, 25/10/2026) : le CV déjà déposé et relu dans « Lettre et entretien en version rapide » (ou
// « Reprendre mon CV ») est repris tel quel, la personne ne redépose rien. Elle arrive sur la page « Synthèse » si tout ce qu'exige « Préparer » est déjà renseigné, sinon sur « Préparer ».
function _cvReluParcoursRapide() {
  var e = (typeof _prepLEEtat !== 'undefined') ? _prepLEEtat : null;
  return (e && e.cvTexte && e.relectureFaite) ? e.cvTexte : '';
}
// Les choix d'écriture faits dans la version rapide (niveau du poste, langage, ton...) sont repris : un choix manquant dans un document est pris dans l'autre (lettre ou entretien).
function _synthesePreRemplirChoix() {
  if (!dossier.preferencesIAParType) { return; }
  var l = dossier.preferencesIAParType.lettre || {}, e = dossier.preferencesIAParType.entretien || {};
  ['niveauPoste', 'niveauLangage', 'adaptationMetier', 'ton', 'longueur'].forEach(function (champ) {
    if (!l[champ] && e[champ]) { l[champ] = e[champ]; }
    if (!e[champ] && l[champ]) { e[champ] = l[champ]; }
  });
}
function ouvrirLettreApprofondieDepuisRapide() {
  var cv = _cvReluParcoursRapide();
  if (!cv) { ouvrirModuleCoLettre(); return; }
  _synthesePreRemplirChoix();
  _approfondiViaEncart = true;
  _approfondiRetourDoc = 'lettre';
  _coLettreDocument = { type: 'texte', valeur: cv };
  _syntheseCvTexteLu = cv;
  _coLettreCvRelu = true;
  _coLettreDetour = false;
  _coLettreEcran = _coLettreEtatCta().bloque ? 'depot' : 'synthese';
  naviguerVers('co-lettre');
}
function ouvrirEntretienApprofondiDepuisRapide() {
  var cv = _cvReluParcoursRapide();
  if (!cv) { ouvrirParcoursEntretien(); return; }
  _synthesePreRemplirChoix();
  _approfondiViaEncart = true;
  _approfondiRetourDoc = 'entretien';
  _prepaEntretienDocumentCv = { type: 'texte', valeur: cv };
  _syntheseCvTexteLu = cv;
  _prepaEntretienCvRelu = true;
  _prepaEntretienDetour = false;
  _prepaEntretienEcran = (dossier.situationActuelle && dossier.objectif) ? 'synthese' : 'preparer';
  naviguerVers('prepa-entretien');
}
function _coLettreRetourSynthese() {
  _coLettreEcran = _approfondiViaEncart ? 'synthese' : 'depot';
  naviguerVers('co-lettre');
}
// Remet a jour les deux boutons et la phrase sous le bouton sans re-rendre la page (les champs texte ne la re-rendent pas).
function _coLettreMajCta() {
  _coLettreAppliquerVerrous();
  var etat = _coLettreEtatCta();
  ['btnCoLettreVersAssistant', 'btnCoLettreVersAssistantBarre'].forEach(function (id) {
    var b = document.getElementById(id);
    if (!b) { return; }
    b.disabled = etat.bloque;
    if (etat.bloque) { b.setAttribute('title', etat.phrase); } else { b.removeAttribute('title'); }
    if (id === 'btnCoLettreVersAssistantBarre' && typeof definirRaisonSuivantBarre === 'function') { definirRaisonSuivantBarre(b, etat.bloque ? etat.phrase : ''); }
  });
  var raison = document.getElementById('coLettreRaisonBlocage');
  if (raison) {
    raison.textContent = etat.bloque ? '⚠️ ' + etat.phrase : (_approfondiViaEncart ? 'Vous pouvez voir la synthèse (bouton en bas).' : 'Vous pouvez choisir votre assistant (bouton en bas).');
    raison.style.color = etat.bloque ? 'var(--warning-strong)' : '';
  }
  majMessageSansOffre();
}

// ----- Etape (g) (24/10/2026) : panneau « Vos appuis » (lettres de recommandation), pour les six cartes. Decisions de Denis : plusieurs lettres
// deposables (trois au plus), UNE SEULE part chez l'assistant (celle que la personne choisit), relue et masquee comme le CV, nom du signataire
// surligne. Fonctions pures dans modules/lettre-core/appuisLettreCo.js.
// options.pourCv (E5) : le meme panneau sert la page « Choisir mon assistant » du CV (deux lettres au plus, toutes deux utilisees, pas de lettre « de reference »).
// 10/11/2026 (consigne 219, maquette validee par Denis, version 4) : la rubrique devient une carte a trois parties numerotees (une lettre de recommandation,
// le document « Mes competences », un texte avec ses mots), chacune avec son etat a droite (À compléter / Fait), des boutons OVALES, un bilan « n appui(s) sur 3 ».
// UN SEUL composant pour toutes les pages qui le montrent : jamais recopie.

// Document « Mes competences » retrouve dans l'application (termine, avec au moins une ligne), sinon null.
function _appuisDocDetecte() {
  var doc = _coLettreDocMesCompetences();
  var nb = (typeof compterLignesMesCompetences === 'function') ? compterLignesMesCompetences(doc) : 0;
  return (doc && nb) ? { doc: doc, nb: nb } : null;
}
// État des trois parties, recalcule a chaque affichage et a chaque saisie : { e1, e2, e3, n } ; chaque etat = { lib, fait }.
function _appuisEtats() {
  var reponse = _coLettreRecoReponse;
  var oui = reponse === 'oui' || (reponse !== 'non' && _coLettreRecos.length > 0);
  var lettre = reponse !== 'non' && _coLettreRecos.length > 0;
  var e1 = lettre ? { lib: 'Fait', fait: true }
    : (reponse === 'non' ? { lib: 'Pas de lettre', fait: true }
    : (oui ? { lib: 'À déposer', fait: false } : { lib: 'À compléter', fait: false }));
  var jointMc = _coLettreAppuiMesComp === true && !!(_appuisDocDetecte() || _coLettreAppuiMesCompDepose);
  var e2 = jointMc ? { lib: 'Fait', fait: true }
    : (_coLettreAppuiMesComp === true ? { lib: 'À déposer', fait: false }
    : (_coLettreAppuiMesComp === false ? { lib: 'Non joint', fait: true } : { lib: 'À compléter', fait: false }));
  var t = String(_coLettreAppuiTexte || '').trim();
  var valide = t !== '' && t === _coLettreAppuiTexteValide;
  var e3 = valide ? { lib: 'Fait', fait: true } : (t ? { lib: 'À valider', fait: false } : { lib: 'À compléter', fait: false });
  return { lettre: lettre, e1: e1, e2: e2, e3: e3, valide: valide, texte: t, n: (lettre ? 1 : 0) + (jointMc ? 1 : 0) + (valide ? 1 : 0) };
}
function _appuisCompte(etats, total) {
  var n = etats.n;
  if (total === 4) { n += _coLettreAncienne ? 1 : 0; }
  if (total === 2) { n -= etats.lettre ? 1 : 0; }
  if ((total === 4 || total === 2) && !etats.valide && String(_coLettreAppuiMoment || '').trim()) { n += 1; }
  return n;
}
// Partie « ancienne lettre de motivation » (lettre rapide) : même zone de dépôt que la recommandation.
function _appuisHtmlAncienne(etats) {
  var a = _coLettreAncienne;
  var h = '<div class="appui-partie"><div class="appui-partie-titre"><span class="num-rubrique" aria-hidden="true">2</span><span>Une ancienne lettre de motivation</span>' + _appuisBadge(4, a ? { lib: 'Fait', fait: true } : { lib: 'À compléter', fait: false }) + '</div><div class="appui-partie-corps">' +
    '<p class="small text-muted mb-2">Si vous en avez une, même ancienne : elle montre ce que vous aimez dire de vous. Elle n’est pas recopiée.</p>';
  if (_coLettreAncienneDepotOuvert && typeof htmlDepotCVEnPage === 'function') {
    h += '<div id="coAncienneDepot">' + htmlDepotCVEnPage(_coLettreAncienneDepotCfg()) + '</div>';
  } else if (a) {
    h += '<p class="small mb-2">&#10003; Lettre déposée : <strong>' + echapperAttribut(a.nom || 'texte collé') + '</strong></p><button type="button" class="appui-ovale petit" data-appui-ancienne-retirer="1">Retirer</button>';
  } else {
    h += '<div class="appui-encart"><button type="button" class="appui-ovale depot" data-appui-ancienne-deposer="1">&#128196; Déposer mon ancienne lettre</button>' +
      '<p class="preparer-detail mb-0">Fichier (PDF, Word, photo) ou texte collé. <strong>Elle n’est envoyée nulle part</strong> à ce stade, et elle n’est pas gardée avec votre session.</p></div>';
  }
  return h + '</div></div>';
}
function _coLettreAncienneDepotCfg(rerender) {
  var rr = rerender || _coLettreRendreDepot;
  return {
    cle: 'coAncienne',
    titreDocument: 'Ancienne lettre de motivation',
    nomAffiche: 'ancienne lettre',
    attention: '<strong>Pensez à vous protéger</strong> : à la relecture, supprimez votre nom, votre adresse, votre téléphone et votre e-mail.',
    avecIdentite: false,
    ecrireCV: false,
    nomsInitiaux: nomsSignatureLettreCo,
    rerender: rr,
    onFermer: function () { _coLettreAncienneDepotOuvert = false; rr(); },
    onDocumentPrepare: function (documentPrepare) {
      if (documentPrepare && documentPrepare.type === 'texte' && String(documentPrepare.valeur || '').trim()) {
        _coLettreAncienne = { texte: String(documentPrepare.valeur).trim(), nom: documentPrepare.nomFichier || '' };
      }
      _coLettreAncienneDepotOuvert = false;
      rr();
    }
  };
}
// Ce que la lettre rapide (avec la recommandation et l'ancienne lettre) ou la candidature express (sans elles : déjà dans ses documents) ajoute au message.
function sectionAppuisLettreCourte(express) {
  var moment = String(_coLettreAppuiMoment || '');
  if (typeof detecterCoordonneesSensibles === 'function') { detecterCoordonneesSensibles(moment).forEach(function (c) { moment = moment.split(c.valeur).join(''); }); }
  return [express ? '' : sectionRecommandationPourMessage(), express ? '' : sectionAncienneLettre(_coLettreAncienne ? _coLettreAncienne.texte : ''),
    sectionAutresAppuisPourMessage(), sectionMomentRaconte(moment)].filter(Boolean).join('\n\n');
}
function _appuisBadge(numero, e) {
  return '<span class="appui-etat' + (e.fait ? ' fait' : '') + '" data-appui-etat="' + numero + '">' + e.lib + '</span>';
}
function _appuisOvale(attribut, valeur, libelle, actif) {
  return '<button type="button" class="appui-ovale' + (actif ? ' is-actif' : '') + '" ' + attribut + '="' + valeur + '" aria-pressed="' + (actif ? 'true' : 'false') + '">' + libelle + '</button>';
}
// Le texte « avec ses mots » est ouvert d'office s'il y en a deja un ; sinon ferme tant que la personne ne l'ouvre pas.
function _appuisMotsOuvert() {
  return _coLettreAppuiMotsOuvert === null ? String(_coLettreAppuiTexte || '').trim() !== '' : _coLettreAppuiMotsOuvert;
}
function _appuisLibelleBoutonMots(etats) {
  var ouvert = _appuisMotsOuvert();
  if (etats.valide) { return '&#10003; Texte bien validé (cliquez pour ' + (ouvert ? 'fermer' : 'le relire') + ')'; }
  return ouvert ? '&#10006; Fermer ce texte' : '&#9998; Écrire ou dicter<span class="nom-large"> mon texte</span>';
}

function _coLettreHtmlAppuis(options) {
  var pourCv = !!(options && options.pourCv);
  var pourEntretien = !!(options && options.pourEntretien);
  // Consigne 995 : la lettre rapide montre aussi l'ancienne lettre et le moment raconté ; la candidature express n'ajoute que « Mes compétences » et les mots
  // (sa recommandation et son ancienne lettre se déposent déjà avec le CV). Les autres pages gardent les trois parties.
  var rapide = !!(options && options.pourLettreRapide), express = !!(options && options.pourExpress);
  var total = rapide ? 4 : (express ? 2 : 3);
  var etats = _appuisEtats();
  var n = _appuisCompte(etats, total);
  var h = '<div id="coLettreAppuis" class="appuis-rubrique">' +
    '<div class="appuis-entete"><h3 class="titre-rubrique">&#129309; Vos appuis <span class="appuis-bilan' + (n === total ? ' complet' : '') + '" data-appui-bilan="' + total + '">' + n + (n > 1 ? ' appuis' : ' appui') + ' sur ' + total + '</span></h3>' +
    '<p class="small text-muted mb-0">Des documents et des mots que l’assistant peut lire pour ' + (pourEntretien ? 'choisir un cas pratique et des questions qui vous ressemblent' : 'employer les mots justes de votre métier') + '. Plus vous donnez d’appuis, plus votre candidature a de poids. Rien n’est obligatoire : vous pouvez passer à la suite à tout moment.</p></div>' +
    (express ? '' : _appuisHtmlLettre(pourCv, pourEntretien, etats)) +
    (rapide ? _appuisHtmlAncienne(etats) : '') +
    _appuisHtmlMesCompetences(etats, express ? 1 : (rapide ? 3 : 2)) +
    _appuisHtmlMots(etats, express ? 2 : (rapide ? 4 : 3), rapide || express) +
    '</div>';
  return h;
}

// Partie 1 : la lettre de recommandation (comportements inchanges : jusqu'a trois lettres, une seule de reference, relue et masquee).
function _appuisHtmlLettre(pourCv, pourEntretien, etats) {
  var reponse = _coLettreRecoReponse;
  var envoyee = recommandationEnvoyeeLettreCo(_coLettreRecos, _coLettreRecoChoisie);
  var h = '<div class="appui-partie"><div class="appui-partie-titre"><span class="num-rubrique" aria-hidden="true">1</span><span>Une lettre de recommandation</span>' + _appuisBadge(1, etats.e1) + '</div><div class="appui-partie-corps">' +
    '<p class="small text-muted mb-1">D’un ancien employeur, d’un tuteur de stage, d’un formateur… Elle donne du poids à ' + (pourCv ? 'votre CV' : (pourEntretien ? 'votre candidature' : 'votre lettre')) + '.</p>' +
    '<strong class="small">Avez-vous une lettre de recommandation ?</strong><div class="appui-ovales">' +
    ['oui', 'non'].map(function (v) {
      var actif = (reponse === v) || (v === 'oui' && reponse !== 'non' && _coLettreRecos.length > 0);
      return _appuisOvale('data-reco-reponse', v, v === 'oui' ? 'Oui' : 'Non', actif);
    }).join('') + '</div>';
  if (reponse === 'non' || !(reponse === 'oui' || _coLettreRecos.length)) { return h + '</div></div>'; }
  h += '<div class="encart-limite-missions"><strong>&#128274; Protégez la personne qui l’a écrite.</strong> Avant de continuer, supprimez son nom (en bas de la lettre), son téléphone, son e-mail et son adresse. ' +
    'Ils sont repérés pour vous à l’étape suivante : le nom est surligné en jaune.</div>';
  if (_coLettreRecos.length > 1) {
    h += '<p class="small mb-2">&#9757; Une seule lettre sert de référence à l’assistant, pour ' + (pourCv ? 'votre CV comme pour votre lettre de motivation' : 'votre lettre comme pour votre CV') + ' (encadrée en vert) : plus le message est long, moins il est efficace. Choisissez celle qui sert le mieux cette candidature.</p>';
  }
  h += _coLettreRecos.map(function (r, i) {
    var estEnvoyee = envoyee && envoyee.id === r.id;
    var extrait = r.texte.replace(/\s+/g, ' ').slice(0, 90) + (r.texte.length > 90 ? '…' : '');
    // Demande de Denis (24/10/2026) : la lettre qui sert de support est encadrée en vert et marquée ; pas de nombre de mots ici (source de confusion).
    return '<div class="rounded p-2 mb-2" style="border:' + (estEnvoyee ? '2px solid var(--success)' : '1px solid var(--border)') + ';">' +
      '<div class="d-flex flex-wrap align-items-center gap-2 mb-1"><strong>Lettre ' + (i + 1) + '</strong>' +
      (estEnvoyee ? '<span class="pilule-etat pe-ok">&#10003; Lettre de référence pour l’assistant</span>' : '') + '</div>' +
      '<p class="small text-muted mb-2">' + echapperAttribut(extrait) + '</p>' +
      '<div class="d-flex flex-wrap align-items-center gap-2">' +
      '<label class="small mb-0" for="coLettreRecoRole' + r.id + '">De la part de :</label>' +
      '<select class="form-select form-select-sm w-auto" id="coLettreRecoRole' + r.id + '" data-reco-role="' + r.id + '">' +
      '<option value="">Non précisé</option>' +
      ROLES_RECOMMANDATION_LETTRE_CO.map(function (ro) { return '<option value="' + echapperAttribut(ro) + '"' + (r.role === ro ? ' selected' : '') + '>' + ro + '</option>'; }).join('') +
      '</select>' +
      (_coLettreRecos.length > 1 && !estEnvoyee ? '<button type="button" class="appui-ovale petit" data-reco-choisir="' + r.id + '">Prendre celle-ci comme référence</button>' : '') +
      '<button type="button" class="appui-ovale petit" data-reco-retirer="' + r.id + '">Retirer</button>' +
      '</div></div>';
  }).join('');
  h += (_coLettreRecos.length < MAX_RECOMMANDATIONS_LETTRE_CO && _coLettreRecoDepotOuvert && typeof htmlDepotCVEnPage === 'function')
    ? '<div id="coLettreRecoDepot">' + htmlDepotCVEnPage(_coLettreRecoDepotCfg()) + '</div>'
    : _coLettreRecos.length < MAX_RECOMMANDATIONS_LETTRE_CO
    ? '<div class="appui-encart"><button type="button" class="appui-ovale depot" data-reco-deposer="1">&#128196; ' + (_coLettreRecos.length ? 'Ajouter une autre lettre' : 'Déposer ma lettre') + '</button>' +
      '<p class="preparer-detail mb-0">Fichier (PDF, Word, photo) ou texte collé. <strong>Elle n’est envoyée nulle part</strong> à ce stade, et elle n’est pas gardée avec votre session.</p></div>'
    : '<p class="small text-muted mb-0">Trois lettres au plus. Retirez-en une pour en ajouter une autre.</p>';
  return h + '</div></div>';
}

// Document « Mes competences » : retrouve dans l'application, et/ou depose par la personne (meme zone de depot que la lettre).
function _coLettreDocMesCompetences() {
  try { return (typeof mesCompObtenirDocument === 'function' && typeof _mesCompEtat !== 'undefined') ? mesCompObtenirDocument(_mesCompEtat) : null; } catch (e) { return null; }
}
function _appuisHtmlMesCompetences(etats, numero) {
  var detecte = _appuisDocDetecte();
  var h = '<div class="appui-partie"><div class="appui-partie-titre"><span class="num-rubrique" aria-hidden="true">' + (numero || 2) + '</span><span>Votre document « Mes compétences »</span>' + _appuisBadge(2, etats.e2) + '</div><div class="appui-partie-corps">' +
    '<p class="small text-muted mb-1">Le document que vous obtenez à la fin de « Découvrir mes compétences ». Il permet de retrouver des compétences que votre CV ne montrait pas.</p>';
  if (detecte) {
    h += '<p class="small mb-1">&#10003; Le document de « Découvrir mes compétences » est retrouvé dans l’application (' + detecte.nb + (detecte.nb > 1 ? ' lignes' : ' ligne') + ').</p>';
  }
  h += '<strong class="small">Voulez-vous joindre votre document « Mes compétences » ?</strong><div class="appui-ovales">' +
    ['oui', 'non'].map(function (v) {
      var actif = _coLettreAppuiMesComp !== null && (v === 'oui') === _coLettreAppuiMesComp;
      return _appuisOvale('data-appui-mescomp', v, v === 'oui' ? 'Oui' : 'Non', actif);
    }).join('') + '</div>';
  if (_coLettreAppuiMesComp === true) {
    var depose = _coLettreAppuiMesCompDepose;
    h += '<div class="appui-encart">';
    if (_coLettreMesCompDepotOuvert && typeof htmlDepotCVEnPage === 'function') {
      h += '<div id="coMesCompDepot">' + htmlDepotCVEnPage(_coLettreMesCompDepotCfg()) + '</div>';
    } else {
      h += '<p class="small mb-2">' + (detecte
        ? 'Votre document est déjà retrouvé : il sera joint. Vous pouvez aussi en déposer un autre ici.'
        : 'Déposez votre document « Mes compétences » ici : l’assistant le lira avec le reste.') + '</p>';
      if (depose) {
        h += '<p class="small mb-2">&#10003; Document déposé : <strong>' + echapperAttribut(depose.nom || 'texte collé') + '</strong></p>' +
          '<button type="button" class="appui-ovale petit" data-appui-mescomp-deposer="1">Changer de document</button> ' +
          '<button type="button" class="appui-ovale petit" data-appui-mescomp-retirer="1">Retirer</button>';
      } else {
        h += '<button type="button" class="appui-ovale depot" data-appui-mescomp-deposer="1">&#128196; Déposer mon document « Mes compétences »</button>' +
          '<p class="preparer-detail mb-0">Fichier (PDF, Word, photo) ou texte collé. <strong>Il n’est envoyé nulle part</strong> à ce stade, et il n’est pas gardé avec votre session.</p>';
      }
    }
    h += '</div>';
  } else if (_coLettreAppuiMesComp === false) {
    // Consigne 219 (10/11/2026) : une simple information, ni bouton ni invitation à faire le parcours (la personne est là pour son CV).
    h += '<p class="appui-info-outil"><i class="bi bi-compass" aria-hidden="true"></i> Pour information : « Découvrir mes compétences » est un autre outil de l’application, qui aide à repérer ses compétences à partir de ce qu’on a vécu et qui donne ce document « Mes compétences ». Vous le trouvez sur la page d’accueil, dans la carte « Boîte à outils ».</p>';
  }
  return h + '</div></div>';
}

// Partie 3 : « Dites-le avec vos mots » : fermee d'office ; le texte est pris en compte des qu'il est ecrit, « Valider mon texte » est une confirmation visible.
function _appuisHtmlMots(etats, numero, avecMoment) {
  var ouvert = _appuisMotsOuvert();
  return '<div class="appui-partie"><div class="appui-partie-titre"><span class="num-rubrique" aria-hidden="true">' + (numero || 3) + '</span><span>Dites-le avec vos mots</span>' + _appuisBadge(3, etats.e3) + '</div><div class="appui-partie-corps">' +
    (avecMoment
      ? '<p class="small mb-1"><label for="coLettreAppuiMoment"><strong>Racontez un moment dont vous gardez un bon souvenir</strong>, au travail ou ailleurs. Quelques mots suffisent, même avec des fautes. Si vous en connaissez un, ajoutez un chiffre, même à peu près : combien de clients, de chambres ou de colis.</label></p>' +
        '<textarea class="form-control mb-3" id="coLettreAppuiMoment" rows="3" maxlength="600" placeholder="Exemple : le midi, il y avait beaucoup de monde et je gardais le sourire.">' + echapperAttribut(_coLettreAppuiMoment) + '</textarea>' +
        '<p class="small text-muted mb-2">Vous pouvez aussi ajouter : ce qui vous attire dans ce poste, ce que vous avez envie d’apprendre, ou un savoir-faire que votre CV ne montre pas.</p>'
      : '') +
    (avecMoment ? '' : '<p class="small text-muted mb-2">Un complément utile, pas la clé du CV : si vous n’avez pas trouvé ailleurs où le dire, écrivez ou dictez ce que vous voudriez mettre en avant.</p>') +
    '<button type="button" class="appui-ovale ouvrir' + (etats.valide ? ' valide' : '') + '" data-appui-mots="1" aria-expanded="' + (ouvert ? 'true' : 'false') + '">' + _appuisLibelleBoutonMots(etats) + '</button>' +
    '<div class="appui-zone-mots"' + (ouvert ? '' : ' hidden') + '>' +
    '<p class="small mt-3 mb-1"><label for="coLettreAppuiTexte">Quelques lignes suffisent. Évitez les noms, les téléphones et les adresses : ce texte est lu par l’assistant.</label></p>' +
    '<textarea class="form-control" id="coLettreAppuiTexte" rows="4" maxlength="' + TEXTE_LIBRE_APPUI_MAX + '" placeholder="Quelques lignes suffisent.">' + echapperAttribut(_coLettreAppuiTexte) + '</textarea>' +
    '<div class="appui-ligne-dictee">' + htmlAstuceDictee('bouton') + '</div>' +
    '<div class="appui-ligne-valider"><span class="appui-msg-valide" data-appui-msg-valide="1"' + (etats.valide ? '' : ' hidden') + '>&#10003; Texte bien validé</span>' +
    '<button type="button" class="appui-ovale valider" data-appui-valider="1"' + (etats.texte && !etats.valide ? '' : ' disabled') + '>Valider mon texte</button></div>' +
    '</div></div></div>';
}

// Mise a jour SANS redessiner la page (la saisie ne doit jamais perdre le curseur) : etats, bilan, boutons de la partie 3.
function _appuisMajEtats() {
  var etats = _appuisEtats();
  [[1, etats.e1], [2, etats.e2], [3, etats.e3]].forEach(function (p) {
    document.querySelectorAll('[data-appui-etat="' + p[0] + '"]').forEach(function (b) { b.textContent = p[1].lib; b.classList.toggle('fait', !!p[1].fait); });
  });
  document.querySelectorAll('[data-appui-bilan]').forEach(function (b) {
    var total = parseInt(b.getAttribute('data-appui-bilan'), 10) || 3, n = _appuisCompte(etats, total);
    b.textContent = n + (n > 1 ? ' appuis' : ' appui') + ' sur ' + total; b.classList.toggle('complet', n === total);
  });
  document.querySelectorAll('[data-appui-valider]').forEach(function (b) { b.disabled = !(etats.texte && !etats.valide); });
  document.querySelectorAll('[data-appui-msg-valide]').forEach(function (m) { m.hidden = !etats.valide; });
  document.querySelectorAll('[data-appui-mots]').forEach(function (b) {
    b.classList.toggle('valide', etats.valide);
    b.innerHTML = _appuisLibelleBoutonMots(etats);
    b.setAttribute('aria-expanded', _appuisMotsOuvert() ? 'true' : 'false');
  });
  document.querySelectorAll('.appui-zone-mots').forEach(function (z) { z.hidden = !_appuisMotsOuvert(); });
}

// Lettres de recommandation pouvant etre jointes au PDF (decision 25 du cahier lettre) : seules celles deposees en PDF ou en photo (on a l'original).
// Une lettre collee en texte, ou deposee en Word, n'a pas d'original lisible : son texte est masque, il ne peut pas partir chez l'employeur.
function recommandationsJoignablesLettreCo() {
  return _coLettreRecos.map(function (r) {
    var f = _coLettreRecoFichiers[r.id] || null;
    var type = f ? String(f.type || '') : '';
    var nom = f ? String(f.name || '').toLowerCase() : '';
    var joignable = !!f && (type === 'application/pdf' || /\.pdf$/.test(nom) || /^image\//.test(type));
    return { id: r.id, role: r.role, fichier: f, joignable: joignable, reference: recommandationEnvoyeeLettreCo(_coLettreRecos, _coLettreRecoChoisie) && recommandationEnvoyeeLettreCo(_coLettreRecos, _coLettreRecoChoisie).id === r.id };
  });
}

// Pages d'une lettre de recommandation deposee, en images (adresses de donnees) : un PDF page par page (pdf.js, charge a la demande), une photo telle quelle.
function pagesEnImagesRecommandation(fichier) {
  if (!fichier) { return Promise.resolve([]); }
  var type = String(fichier.type || '');
  if (/^image\//.test(type)) {
    return new Promise(function (resoudre, rejeter) {
      var lecteur = new FileReader();
      lecteur.onload = function () {
        // Reduit les grandes photos (poids du PDF) : 1600 px de cote au plus.
        var img = new Image();
        img.onload = function () {
          var e = Math.min(1, 1600 / Math.max(img.width, img.height));
          var c = document.createElement('canvas'); c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resoudre([c.toDataURL('image/jpeg', 0.85)]);
        };
        img.onerror = function () { rejeter(new Error('Image illisible.')); };
        img.src = lecteur.result;
      };
      lecteur.onerror = function () { rejeter(new Error('Fichier illisible.')); };
      lecteur.readAsDataURL(fichier);
    });
  }
  var promessePdfLib = window.pdfjsLib ? Promise.resolve() : chargerScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  return promessePdfLib.then(function () {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    return fichier.arrayBuffer();
  }).then(function (donnees) {
    return window.pdfjsLib.getDocument({ data: donnees }).promise;
  }).then(function (pdf) {
    var images = [];
    var suite = Promise.resolve();
    for (var n = 1; n <= Math.min(pdf.numPages, 6); n++) {
      (function (numero) {
        suite = suite.then(function () { return pdf.getPage(numero); }).then(function (page) {
          var vp = page.getViewport({ scale: 1.6 });
          var c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
          return page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { images.push(c.toDataURL('image/jpeg', 0.85)); });
        });
      })(n);
    }
    return suite.then(function () { return images; });
  });
}

// Depot d'une lettre de recommandation EN PAGE (brique htmlDepotCVEnPage, consigne 28) : le bouton ouvre la zone de depot sous la rubrique « Vos appuis », la lettre
// relue et enregistree rejoint la liste. La brique n'ecrit rien dans le CV du dossier (ecrireCV: false) : il n'y a donc plus rien a remettre en etat.
var _coLettreRecoDepotOuvert = false;
function _coLettreRecoDepotCfg(rerender) {
  var rr = rerender || _coLettreRendreDepot;
  return {
    cle: 'coReco',
    titreDocument: 'Lettre de recommandation',
    attention: '<strong>Pensez à protéger la personne qui l’a écrite</strong> : à la relecture, son nom, son téléphone, son e-mail et son adresse sont repérés pour que vous les supprimiez.',
    avecIdentite: false,
    ecrireCV: false,
    nomsInitiaux: nomsSignatureLettreCo,
    rerender: rr,
    onFermer: function () { _coLettreRecoDepotOuvert = false; rr(); },
    onDocumentPrepare: function (documentPrepare) {
      if (documentPrepare && documentPrepare.type === 'texte') {
        var nbAvant = _coLettreRecos.length;
        _coLettreRecos = ajouterRecommandationLettreCo(_coLettreRecos, documentPrepare.valeur, '');
        if (_coLettreRecos.length > nbAvant && documentPrepare.fichier) { _coLettreRecoFichiers[_coLettreRecos[_coLettreRecos.length - 1].id] = documentPrepare.fichier; }
        _coLettreRecoReponse = 'oui';
      }
      _coLettreRecoDepotOuvert = false;
      rr();
    }
  };
}
function _coLettreDeposerReco(rerender) {
  _coLettreRecoDepotOuvert = true;
  (rerender || _coLettreRendreDepot)();
}

// Depot du document « Mes competences » (10/11/2026, consigne 219) : MEME brique que la lettre de recommandation (htmlDepotCVEnPage), jamais recopiee.
// Le texte relu et masque par la personne est garde ici, en memoire seulement, et part avec les autres appuis.
function _coLettreMesCompDepotCfg(rerender) {
  var rr = rerender || _coLettreRendreDepot;
  return {
    cle: 'coMesComp',
    titreDocument: 'Mes compétences',
    nomAffiche: 'document « Mes compétences »',
    avecIdentite: false,
    ecrireCV: false,
    nomsInitiaux: function () { return []; },
    rerender: rr,
    onFermer: function () { _coLettreMesCompDepotOuvert = false; rr(); },
    onDocumentPrepare: function (documentPrepare) {
      if (documentPrepare && documentPrepare.type === 'texte' && String(documentPrepare.valeur || '').trim()) {
        _coLettreAppuiMesCompDepose = { texte: String(documentPrepare.valeur).trim(), nom: documentPrepare.nomFichier || '' };
        _coLettreAppuiMesComp = true;
      }
      _coLettreMesCompDepotOuvert = false;
      rr();
    }
  };
}

function _coLettreBrancherAppuis(rerender) {
  var rr = rerender || _coLettreRendreDepot;
  document.querySelectorAll('#coLettreAppuis [data-reco-reponse]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = this.getAttribute('data-reco-reponse');
      _coLettreRecoReponse = (_coLettreRecoReponse === v) ? null : v;
      rr();
    });
  });
  document.querySelectorAll('#coLettreAppuis [data-appui-mescomp]').forEach(function (el) {
    el.addEventListener('click', function () {
      var voulu = this.getAttribute('data-appui-mescomp') === 'oui';
      _coLettreAppuiMesComp = (_coLettreAppuiMesComp === voulu) ? null : voulu;   // un second clic sur le bouton choisi l'annule
      if (_coLettreAppuiMesComp !== true) { _coLettreMesCompDepotOuvert = false; }
      rr();
    });
  });
  document.querySelectorAll('#coLettreAppuis [data-appui-mescomp-deposer]').forEach(function (el) { el.addEventListener('click', function () { _coLettreMesCompDepotOuvert = true; rr(); }); });
  document.querySelectorAll('#coLettreAppuis [data-appui-mescomp-retirer]').forEach(function (el) { el.addEventListener('click', function () { _coLettreAppuiMesCompDepose = null; rr(); }); });
  if (_coLettreMesCompDepotOuvert && _coLettreAppuiMesComp === true && typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_coLettreMesCompDepotCfg(rr)); }
  // Partie 3 : le texte est pris en compte des qu'il est ecrit ; « Valider mon texte » le confirme (etat « Fait »), toute modification le remet « À valider ».
  var zoneMoment = document.getElementById('coLettreAppuiMoment');
  if (zoneMoment) { zoneMoment.addEventListener('input', function () { _coLettreAppuiMoment = this.value.slice(0, 600); _appuisMajEtats(); }); }
  document.querySelectorAll('#coLettreAppuis [data-appui-ancienne-deposer]').forEach(function (el) { el.addEventListener('click', function () { _coLettreAncienneDepotOuvert = true; rr(); }); });
  document.querySelectorAll('#coLettreAppuis [data-appui-ancienne-retirer]').forEach(function (el) { el.addEventListener('click', function () { _coLettreAncienne = null; rr(); }); });
  if (_coLettreAncienneDepotOuvert && typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_coLettreAncienneDepotCfg(rr)); }
  var zoneTexteAppui = document.getElementById('coLettreAppuiTexte');
  if (zoneTexteAppui) { zoneTexteAppui.addEventListener('input', function () { _coLettreAppuiTexte = this.value.slice(0, TEXTE_LIBRE_APPUI_MAX); _appuisMajEtats(); }); }
  document.querySelectorAll('#coLettreAppuis [data-appui-mots]').forEach(function (el) {
    el.addEventListener('click', function () {
      _coLettreAppuiMotsOuvert = !_appuisMotsOuvert();
      _appuisMajEtats();
      var zone = document.getElementById('coLettreAppuiTexte');
      if (_coLettreAppuiMotsOuvert && zone) { zone.focus(); }
    });
  });
  document.querySelectorAll('#coLettreAppuis [data-appui-valider]').forEach(function (el) {
    el.addEventListener('click', function () { _coLettreAppuiTexteValide = String(_coLettreAppuiTexte || '').trim(); _appuisMajEtats(); });
  });
  document.querySelectorAll('#coLettreAppuis [data-reco-deposer]').forEach(function (el) { el.addEventListener('click', function () { _coLettreDeposerReco(rr); }); });
  if (_coLettreRecoDepotOuvert && typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_coLettreRecoDepotCfg(rr)); }
  document.querySelectorAll('#coLettreAppuis [data-reco-retirer]').forEach(function (el) {
    el.addEventListener('click', function () {
      var id = parseInt(this.getAttribute('data-reco-retirer'), 10);
      _coLettreRecos = retirerRecommandationLettreCo(_coLettreRecos, id);
      delete _coLettreRecoFichiers[id];
      if (_coLettreRecoChoisie === id) { _coLettreRecoChoisie = null; }
      rr();
    });
  });
  document.querySelectorAll('#coLettreAppuis [data-reco-choisir]').forEach(function (el) {
    el.addEventListener('click', function () { _coLettreRecoChoisie = parseInt(this.getAttribute('data-reco-choisir'), 10); rr(); });
  });
  document.querySelectorAll('#coLettreAppuis [data-reco-role]').forEach(function (el) {
    el.addEventListener('change', function () {
      _coLettreRecos = definirRoleRecommandationLettreCo(_coLettreRecos, parseInt(this.getAttribute('data-reco-role'), 10), this.value);
    });
  });
}

// Deverrouillage progressif (Lot 5, 25/10/2026, regle de Denis) : la partie 1 est ouverte ; la 2 est desactivee tant que le CV n'est pas depose et relu ; la 3 n'apparait qu'une fois la 2 ouverte,
// puis reste desactivee jusqu'a ce que la 2 soit remplie (une carte choisie, les informations importantes donnees). Rappelee a chaque saisie (la page ne se redessine pas).
function _coLettreAppliquerVerrous() {
  var present = !!_coLettreDocument;
  var relu = present && _coLettreCvRelu;
  var msgCv = present ? MSG_VERROU_CV_A_VALIDER : MSG_VERROU_CV_A_DEPOSER;
  var raisons = relu ? raisonsCandidatureAvantSuite() : [];
  appliquerVerrouBlocs([
    { id: 'coLettreBlocCible', actif: relu, message: msgCv },
    { id: 'coLettreBlocAdaptation', actif: relu && raisons.length === 0, message: raisons.length ? raisons[0] : msgCv }
  ]);
}
function _coLettreBrancherDepot() {
  _coLettreBrancherBandePresentation();

  // TACHE (Paquet B) : memorise tout clic manuel sur les 4 blocs numerotes.
  cablerBlocDepliManuel(_coLettreEtatDepot, 'blocCv', 'coLettreBlocCv');
  cablerBlocDepliManuel(_coLettreEtatDepot, 'blocCible', 'coLettreBlocCible');
  cablerBlocDepliManuel(_coLettreEtatDepot, 'blocAdaptation', 'coLettreBlocAdaptation');
  _coLettreAppliquerVerrous();

  // ----- Bloc 1 : Votre CV (depot, relecture et masquage EN PAGE, brique htmlDepotCVEnPage) -----
  if (typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_coLettreDepotCfg()); }

  // ----- Bloc 3 : Votre candidature (briques partagees de "Votre objectif") -----
  if (typeof invitationCartesObjectif === 'function') { invitationCartesObjectif(); }   // les cartes s'invitent une a une tant qu'aucune n'est choisie
  var blocCible = document.getElementById('coLettreBlocCible');
  if (blocCible && typeof activerChampsStandardises === 'function') { activerChampsStandardises(blocCible); }

  document.querySelectorAll('#coLettreBlocCible [data-action="objectif"]').forEach(function (el) {
    el.addEventListener('click', function () {
      // Etape c3/c4 (decision Denis 23/10/2026) : changer de carte entre offre, spontanee et changer de metier remet a zero ce qui avait
      // ete saisi pour l'objectif precedent (aucune information conservee, pour eviter les contradictions).
      var objectifAvant = dossier.objectif;
      var objectifApres = this.dataset.value;
      definirObjectifCandidature(objectifApres);
      if (changementCarteEffaceLettreCo(objectifAvant, objectifApres)) { _coLettreEffacerCandidature(); }
      _coLettreRendreDepot();
    });
  });
  // TACHE (retour utilisateur 2026-09-17, point 2) : contenuModeRecherche()/
  // contenuCandidature() + leurs cablages (wireModeRecherche/wireObjectifDetails)
  // sont les MEMES fonctions que "Votre objectif" (pageObjectif(), js/app.js) --
  // rien recopie, seul le rerender change (_coLettreRendreDepot au lieu de
  // pageObjectif). wireEvidenceMetierCible() n'a d'effet que si l'element
  // #banniereMetierCibleZone-related qu'elle cible est present -- inoffensif ici.
  if (dossier.objectif) {
    if (['stage', 'alternance', 'pmsmp', 'formation'].indexOf(dossier.objectif) !== -1) {
      if (typeof wireObjectifDetails === 'function') { wireObjectifDetails(_coLettreRendreDepot); }
    } else if (typeof wireModeRecherche === 'function') {
      wireModeRecherche(_coLettreRendreDepot);
      if (typeof wireEvidenceMetierCible === 'function') { wireEvidenceMetierCible(); }
    }
  }

  // ----- Bloc 4 : Adaptation au metier (contenuRectangleStyleCV(), meme
  // composant que "Creer un nouveau CV"/"Vos documents") -----
  document.querySelectorAll('#coLettreBlocAdaptation [data-style-cv-champ]').forEach(function (el) {
    el.addEventListener('click', function () {
      var champ = this.getAttribute('data-style-cv-champ');
      var valeur = this.getAttribute('data-style-cv-valeur');
      var prefs = dossier.preferencesIAParType.lettre;
      prefs[champ] = (prefs[champ] === valeur) ? null : valeur;
      _coLettreRendreDepot();
    });
  });
  document.querySelectorAll('#coLettreBlocAdaptation [data-situation-actuelle]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = this.getAttribute('data-situation-actuelle');
      dossier.situationActuelle = (dossier.situationActuelle === v) ? null : v;
      _coLettreRendreDepot();
    });
  });

  // Maximum de caractères (consigne 641) : même câblage que partout, source unique dans js/app.js.
  if (typeof cablerQuestionPlafondLettre === 'function') { cablerQuestionPlafondLettre('lettre', _coLettreRendreDepot); }

  var btnSuite = document.getElementById('btnCoLettreVersAssistant');
  if (btnSuite) { btnSuite.addEventListener('click', _coLettreAllerVersAssistant); }
  // Les champs de la candidature (nom de l'entreprise, metier...) ne re-rendent pas la page : le bouton se met a jour a la saisie.
  var blocCibleMaj = document.getElementById('coLettreBlocCible');
  if (blocCibleMaj) {
    ['input', 'change', 'click'].forEach(function (nomEvenement) {
      blocCibleMaj.addEventListener(nomEvenement, function () { setTimeout(_coLettreMajCta, 0); });
    });
    // Etape c4 : retient « une offre » ou « une entreprise precise sans offre » AVANT le gestionnaire commun (phase de capture), car les
    // deux ont typeRecherche 'offre'. Choisir « sans offre » efface l'offre saisie : sinon elle ramenerait le choix sur « une offre ».
    blocCibleMaj.addEventListener('click', function (evenement) {
      var cibleForme = evenement.target && evenement.target.closest ? evenement.target.closest('[data-forme]') : null;
      if (!cibleForme) { return; }
      dossier.formeChoisie = cibleForme.getAttribute('data-forme');
      if (dossier.formeChoisie === 'entreprise') {
        var rcForme = dossier.rechercheCandidature || (dossier.rechercheCandidature = {});
        rcForme.texteOffre = '';
        rcForme.lienOffre = '';
      }
    }, true);
  }
  // Etape d (24/10/2026) : jetons contrat, temps de travail, horaires et debut possible (spontanee, changer de metier). Les gestionnaires
  // sont ceux de « Mon projet » (wireContratTemps, wireDisponibilite), avec le rafraichissement de cette page.
  if (dossier.objectif === 'spontanee' || dossier.objectif === 'reconversion') {
    if (typeof wireContratTemps === 'function') { wireContratTemps(_coLettreRendreDepot); }
    if (typeof wireDisponibilite === 'function') { wireDisponibilite(_coLettreRendreDepot); }
  }
  _coLettreBrancherAppuis();
}

// TACHE (refonte "Mes documents", Phase 1, 2026-09-01, plan
// docs/PLAN_REFONTE_MES_DOCUMENTS_2026-09-01.md) : carte "Preparer ma lettre
// et mon entretien" (ex "J'ai deja un CV", mode dossier.modeCreation = 'pret').
// Route unique 'preparer-lettre-entretien', 2 ecrans (drapeau _prepLEEcran) :
//   'intro' -> _prepLERendreIntro() : page de presentation (patron partage,
//              bloc 1.1).
//   'depot' -> _prepLERendreDepot() : page "Preparer" DEPLIANTE (bloc 1.2)
//              qui remplace les 4 sous-ecrans de la modale ouvrirAssistantDepotCV.
//              La modale n'est PAS modifiee : gardee en repli photo/scan.
// TACHE (refonte "Mes documents", Phase 1 & 2) : etat PARTAGE par les deux
// parcours "depose un CV existant" -- 'pret' (Preparer ma lettre et mon
// entretien) et 'maj' (Mettre a jour mon CV). Meme page "Preparer"
// depliante, meme etat, meme code : seuls le contenu de l'intro, les
// libelles de la barre d'etapes et la destination du CTA changent selon
// _prepLEMode.
var _prepLEEcran = 'intro';
var _prepLEEtat = null;
var _prepLEDetour = false; // "Revoir la presentation" en detour depuis la depliante
// TACHE (retour Denis 2026-09-26, bug reel confirme au test navigateur) :
// la valeur par defaut etait 'pret' (au lieu de null), donc la garde "vrai
// changement de parcours" (_prepLEMode !== 'pret'/'maj'/'reformuler', voir
// les 3 tuiles de ouvrirCarteAccueil()) etait FAUSSEE des le tout premier
// clic d'une session : _prepLEMode valait deja 'pret' sans que la personne
// ait jamais visite ce parcours, faisant croire a tort a une reprise
// legitime -- un CV d'un AUTRE parcours (ex. "Creer un nouveau CV") termine
// dans la meme session restait donc visible en arrivant sur "Preparer ma
// lettre et mon entretien" pour la toute premiere fois. null = "aucun de
// ces 3 parcours jamais visite" ; _prepLERouteActuelle() (juste en dessous)
// et tous les autres appelants retombent deja sur le comportement 'pret'
// par defaut quand _prepLEMode n'est ni 'maj' ni 'reformuler', donc null
// s'y comporte a l'identique de l'ancien 'pret'.
var _prepLEMode = null;  // null (jamais visite) | 'pret' | 'maj' | 'reformuler'
// F9 (25/10/2026) : « Reprendre mon CV ». L'entree unique garde _prepLEMode = 'maj' (pas de nouvelle valeur pour une vingtaine de lecteurs) ; ce drapeau dit seulement que la
// page de depot propose les trois voies au lieu de « Choisir mon assistant ». _reprendreCvDepuis : une voie a ete choisie, « Retour » revient aux voies.
var _reprendreCvActif = false;
var _reprendreCvDepuis = false;
// Les trois voies de « Reprendre mon CV » : source unique du titre, de la phrase et de la pastille, lue par la page de présentation ET par les cartes de la page de dépôt (cohérence demandée par Denis, 25/10/2026).
// UNE SEULE SOURCE du bloc « voie » des pages de présentation (consigne 192 / 246, 10/11/2026) : pastille, icône, titre, phrase, trois repères, bouton de départ éventuel.
// Aucun film ici (consigne 691) : un film de chemin n'apparaît que sur la page du chemin choisi, jamais sur la page qui propose les chemins.
// Lu par « Reprendre mon CV » (_reprendreCvPresVoie), « Lettre et entretien en version rapide » (_htmlParcoursRapidePresentation) et « Créer un nouveau CV » (_creerCvVoiePresentation).
// o : { pastille, icone, titre, mode, phrase, situation, listeHtml, departHTML (facultatif), id (facultatif, pour le repérage) }.
function _htmlVoiePresentation(o) {
  return '<div class="voie-presentation"' + (o.id ? ' data-voie="' + o.id + '"' : '') + '>' +
    // Repère de temps du chemin (consigne 606, data/tempsModules.js) : au-dessus du titre. o.temps = [identifiant du module, identifiant du chemin].
    (o.temps && typeof htmlRepereTempsChemin === 'function' ? htmlRepereTempsChemin(o.temps[0], o.temps[1]) : '') +
    '<div class="voie-presentation-tete"><span class="carte-voie-num">' + o.pastille + '</span><i class="bi ' + o.icone + '" aria-hidden="true"></i><strong>' + o.titre + '</strong></div>' +
    '<p class="voie-presentation-phrase"><strong>' + o.mode + '</strong> ' + o.phrase + ' <span class="small" style="color:var(--text-muted);">' + o.situation + '</span></p>' +
    // o.listeEnFiche (page « Créer un nouveau CV », consigne 723 point 7) : le bouton de départ monte sous la phrase, le détail du chemin se lit à la demande dans une fiche repliée.
    (o.listeEnFiche
      ? (o.departHTML ? '<div class="mt-2 mb-2">' + o.departHTML + '</div>' : '') +
        _introBlocFiche('Ce que fait ce chemin', '<ul class="mb-0" style="padding-left:1.25rem;">' + o.listeHtml + '</ul>')
      : '<ul class="mb-0" style="padding-left:1.25rem;">' + o.listeHtml + '</ul>' +
        (o.departHTML ? '<div class="mt-3">' + o.departHTML + '</div>' : '')) + '</div>';
}
var REPRENDRE_CV_VOIES = [
  { id: 'maj', num: 1, icone: 'bi-pencil-square', titre: 'Le garder et le compléter', mode: 'Avec l’assistant.', phrase: 'Il lit mon CV, puis je le mets à jour : j’ajoute, je corrige, je complète.' },
  { id: 'reformuler', num: 2, icone: 'bi-brush', titre: 'Le reformuler et le présenter', mode: 'Avec l’assistant.', phrase: 'Je reformule mes phrases et j’améliore la présentation de mon CV, sans rien y ajouter.' },
  { id: 'sans', num: 3, icone: 'bi-grid-3x3-gap', titre: 'Le refaire moi-même', mode: 'Sans assistant.', phrase: 'Je reprends mes informations et je les remets en page moi-même, dans le modèle de mon choix.' }
];
function _reprendreCvVoie(id) { return REPRENDRE_CV_VOIES.filter(function (v) { return v.id === id; })[0]; }
// Une voie dans la page de présentation : même pastille, même titre et même phrase que sa carte de la page de dépôt (lus dans REPRENDRE_CV_VOIES).
function _reprendreCvPresVoie(id, situation, listeHtml) {
  var v = _reprendreCvVoie(id);
  // Vidéo de cette voie (lot E) : maj -> reprendre-garder, reformuler -> reprendre-reformuler, sans -> reprendre-sans.
  return _htmlVoiePresentation({ pastille: 'Chemin ' + v.num, icone: v.icone, titre: v.titre, mode: v.mode, phrase: v.phrase, situation: situation,
    listeHtml: listeHtml, temps: ['reprendre', id] });
}
function _reprendreCvPastilleVoie(id) { return '<span class="carte-voie-num">Chemin ' + _reprendreCvVoie(id).num + '</span>'; }
// Les deux parcours de « Lettre et entretien en version rapide » : source unique du nom, de la phrase et de la pastille, lue par la page de présentation, les cartes de la page de dépôt et
// l'en-tête des pages de travail (maquette validée par Denis le 25/10/2026).
var PARCOURS_RAPIDES = [
  { id: 'lettre', num: 1, icone: 'bi-envelope', titre: 'Ma lettre de motivation rapide', mode: 'Version rapide.', phrase: 'L’assistant vous propose deux lettres de motivation au choix. Vous avez le papier tout de suite.' },
  { id: 'entretien', num: 2, icone: 'bi-mic', titre: 'Ma fiche de préparation à l’entretien', mode: 'Version rapide.', phrase: 'Une fiche résumé : votre présentation, les questions probables, un cas pratique, les questions à poser.' }
];
function _parcoursRapideDef(id) { return PARCOURS_RAPIDES.filter(function (p) { return p.id === id; })[0]; }
function _pastilleParcoursRapide(id) { return '<span class="carte-voie-num">Chemin ' + _parcoursRapideDef(id).num + '</span>'; }
// En-tête des pages de travail du parcours rapide : « Chemin 1 : Ma lettre de motivation rapide ».
// Un parcours rapide dans la page de présentation : même pastille, même nom et même phrase que sa carte de la page de dépôt (lus dans PARCOURS_RAPIDES).
function _htmlParcoursRapidePresentation(id, situation, listeHtml) {
  var p = _parcoursRapideDef(id);
  // Vidéo de ce parcours (lot E) : pret-lettre, pret-entretien.
  return _htmlVoiePresentation({ pastille: 'Chemin ' + p.num, icone: p.icone, titre: p.titre, mode: p.mode, phrase: p.phrase, situation: situation,
    listeHtml: listeHtml, temps: ['rapide', id] });
}
function titreParcoursRapide(id) {
  var p = id && _parcoursRapideDef(id);
  return p ? p.titre : '';
}
var REPRENDRE_CV_NAV_ETAPES = [
  { label: 'Déposer', icone: '&#128221;' },
  { label: 'Mon chemin', icone: '&#129517;' }
];

// Barres d'etapes des deux parcours (vocabulaire commun). Source unique,
// utilisees par l'intro (en sourdine) ET par afficherProgression (js/app.js)
// sur les ecrans de travail.
var PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES = [
  { label: 'Préparer', icone: '&#128221;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Réponse', icone: '&#128229;' },
  { label: 'Vos informations', icone: '&#128203;' },
  { label: 'Vos documents', icone: '&#128196;' }
];
var MAJ_CV_NAV_ETAPES = [
  { label: 'Préparer', icone: '&#128221;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Réponse', icone: '&#128229;' },
  { label: 'Corriger mon CV', icone: '&#9999;&#65039;' },
  { label: 'Vos documents', icone: '&#128196;' }
];
// TACHE (chantier « Reformuler et presenter mon CV », etape 1) : barre du
// 4e parcours. Vocabulaire commun (Preparer / Assistant / Reponse), puis
// « Verifier » (choix entre les 2 versions) et « Vos documents » (sorties, puis la page « Vos documents » : meme repere, meme barre jusqu'au bout, 28/10/2026).
// Une icone par etape, comme les autres barres.
var REFORMULER_CV_NAV_ETAPES = [
  { label: 'Préparer', icone: '&#128221;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Réponse', icone: '&#128229;' },
  { label: 'Vérifier', icone: '&#128269;' },
  { label: 'Vos documents', icone: '&#128196;' }
];
// Index de la barre pour chaque ecran de travail (pret / maj). Preparer(0) /
// Assistant(1) / Reponse(2) se font avant d'atterrir sur ces pages ->
// objectif / projet / revelation = phase 3 (Mon projet / Corriger mon CV),
// resultats = 4.
function _prepLENavIndex(activeId) {
  if (activeId === 'resultats') { return 4; }
  return 3;
}

// TACHE (refonte "Mes documents", Phase 3a puis 3b, 2026-09-02) : barre
// d'etapes du parcours "Creer un nouveau CV" (mode 'nouveau'). 6 reperes.
// Phase 3b faite : les 4 anciens ecrans Experience/Actions/Environnement/
// Attentes sont fusionnes dans la page unique 'votre-parcours'.
// TACHE (retour Denis 2026-09-19) : "Votre parcours" et "Vos informations"
// intervertis -- decision Denis, retour terrain : la 1re question de
// "Votre parcours" ("repensez a vos experiences passees") n'avait aucun
// sens tant que la personne n'avait encore rien saisi de concret. Elle
// saisit desormais ses experiences/formations d'abord ("Vos informations"),
// PUIS "Votre parcours" (avec quoi/comment elle a travaille) s'appuie sur
// ce qu'elle vient de se remettre en tete. Voir _creerCvRouteParIndex,
// pageObjectif()/pageProjet()/pageVotreParcours() (js/app.js) pour la
// navigation correspondante -- change UNIQUEMENT pour 'nouveau' : les
// autres parcours (maj/pret/reformuler) n'ont jamais eu d'etape "Votre
// parcours", rien a inverser chez eux (verifie, aucune route n'y menait).
var CREER_CV_NAV_ETAPES = [
  { label: 'Votre objectif', icone: '&#127919;' },
  { label: 'Vos informations', icone: '&#128203;' },
  { label: 'Votre parcours', icone: '&#129517;' },
  { label: 'Votre profil', icone: '&#128269;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Vos documents', icone: '&#128196;' }
];
// « A la main, sans assistant » (25/10/2026, docs/CHANTIER_CREER_CV_SANS_ASSISTANT_2026-10-25.md) : meme parcours sans l'etape « Assistant ». Drapeau dans le dossier
// (enregistre avec la session, remis a zero par « Recommencer »). Une seule fonction dit quelle liste d'etapes s'applique.
var CREER_CV_NAV_ETAPES_SANS = CREER_CV_NAV_ETAPES.filter(function (e) { return e.label !== 'Assistant'; });
// Seulement dans le parcours « Creer un nouveau CV » : le drapeau ne doit jamais changer un autre parcours de la meme session.
function _creerCvSansAssistant() { return !!(typeof dossier !== 'undefined' && dossier && dossier.modeCreation === 'nouveau' && dossier.creationSansAssistant); }
// Etape « Vos missions et compétences » (chantier du 14/11/2026, plan docs/PLAN_DE_CODAGE_MISSIONS_COMPETENCES_2026-11-14.md, lot 3) : entre « Votre parcours » et « Votre profil ».
// Elle n'existe QUE tant que l'interrupteur MC_OUVERT (modules/missions-competences/logique.js) est vrai : fermé, les quatre listes ci-dessous donnent exactement le parcours d'avant.
var CREER_CV_ETAPE_MC = { label: 'Vos missions et compétences', icone: '&#129520;' };
function _creerCvAvecEtapeMC(liste) { return liste.slice(0, 3).concat([CREER_CV_ETAPE_MC], liste.slice(3)); }
var CREER_CV_NAV_ETAPES_MC = _creerCvAvecEtapeMC(CREER_CV_NAV_ETAPES);
var CREER_CV_NAV_ETAPES_SANS_MC = _creerCvAvecEtapeMC(CREER_CV_NAV_ETAPES_SANS);
// Les quatre listes : _barreEtapesMaxAtteint (js/app.js) range la progression par liste (identite de l'objet), les remises a zero les oublient toutes.
var CREER_CV_NAV_LISTES = [CREER_CV_NAV_ETAPES, CREER_CV_NAV_ETAPES_SANS, CREER_CV_NAV_ETAPES_MC, CREER_CV_NAV_ETAPES_SANS_MC];
function _creerCvOublierProgressionBarre() {
  if (typeof _barreEtapesMaxAtteint === 'undefined') { return; }
  CREER_CV_NAV_LISTES.forEach(function (l) { _barreEtapesMaxAtteint.delete(l); });
}
function _creerCvMcOuvert() { return typeof mcActifPourCeCv === 'function' ? mcActifPourCeCv() : (typeof MC_OUVERT !== 'undefined' && MC_OUVERT === true); }   // consigne 401 : faux si la personne a choisi « l'assistant »
// Liste des etapes pour « avec » ou « sans » assistant, etape missions et competences comprise si elle est ouverte (introduction du parcours, barre).
function _creerCvListeEtapes(sans) {
  if (_creerCvMcOuvert()) { return sans ? CREER_CV_NAV_ETAPES_SANS_MC : CREER_CV_NAV_ETAPES_MC; }
  return sans ? CREER_CV_NAV_ETAPES_SANS : CREER_CV_NAV_ETAPES;
}
function _creerCvEtapes() { return _creerCvListeEtapes(_creerCvSansAssistant()); }
// Routes dans l'ordre des etapes de la barre (une route par etape) : source unique de l'index ET de la route (plus de tables a tenir en parallele).
function _creerCvRoutes() {
  var r = ['objectif', 'projet', 'votre-parcours'];
  if (_creerCvMcOuvert()) { r.push('missions-competences'); }
  r.push('revelation');
  // TACHE (refonte parcours guide, etape 5, sous-etape 5.1) : "Assistant" est une vraie page (route 'assistant', pageAssistant()) pour le parcours 'nouveau' avec assistant.
  if (!_creerCvSansAssistant()) { r.push('assistant'); }
  r.push('resultats');
  return r;
}
// Routes voisines de la nouvelle etape : « Continuer » de « Votre parcours » et « Retour » de « Votre profil ».
function _creerCvRouteApresParcours() { return _creerCvMcOuvert() ? 'missions-competences' : 'revelation'; }
function _creerCvRouteAvantProfil() { return _creerCvMcOuvert() ? 'missions-competences' : 'votre-parcours'; }
function _creerCvNavIndex(activeId) {
  var routes = _creerCvRoutes(), i = routes.indexOf(activeId);
  // Sans assistant, la page 'assistant' (si on y arrive) reste sur le repere « Votre profil ».
  if (i < 0 && activeId === 'assistant') { i = routes.indexOf('revelation'); }
  return i < 0 ? 0 : i;
}
// Inverse de _creerCvNavIndex ci-dessus (index -> route). Source unique
// partagee entre la barre d'etapes cliquable (afficherProgression() dans
// app.js, qui remplace l'index 5 par un traitement special avant d'appeler
// cette fonction -- "Vos documents" doit y restaurer le bon document
// d'origine, voir _assistantRetourDocPrecedent()) et "Continuer" sur
// l'ecran d'intro (pageCreerCv() plus bas -- retour utilisateur
// 2026-09-15, "je dois reprendre a la page la plus avancee, pas toujours
// a la 1ere", puis "une session importee doit pouvoir reprendre jusque
// sur Vos documents") : ce 2e appelant, lui, utilise l'index 5 tel quel
// -- tant que le CV n'est pas termine (seul cas ou ce bouton existe),
// dossier.dernierDocumentPrepare vaut forcement encore 'cv' (lettre/
// entretien restent verrouilles jusqu'a cvTermine/lettreTerminee), donc
// aucune ambiguite sur le document a rouvrir.
function _creerCvRouteParIndex(i) {
  return _creerCvRoutes()[i] || null;
}
// Route de l'ecran d'intro du parcours en cours.
function _prepLERouteActuelle() {
  if (_reprendreCvActif) { return 'reprendre-cv'; }
  if (_prepLEMode === 'maj') { return 'mettre-a-jour-cv'; }
  if (_prepLEMode === 'reformuler') { return 'reformuler-cv'; }
  return 'preparer-lettre-entretien';
}

// Ramene a l'ecran d'intro (bouton "Retour" de la barre du bas de la
// depliante). Global : reference en chaine dans onclickPrecedent.
function _prepLERetourIntro() {
  // F9 : depuis la premiere page d'une voie choisie dans « Reprendre mon CV », « Retour » revient aux trois voies (le CV reste depose), pas a une ancienne introduction.
  if (_reprendreCvDepuis && (_prepLEMode === 'maj' || _prepLEMode === 'reformuler') && !_reprendreCvActif && _prepLEEtat && _prepLEEtat.cvTexte) {
    _prepLEMode = 'maj'; _reprendreCvActif = true; _prepLEEcran = 'depot'; _prepLEDetour = false;
    if (typeof naviguerVers === 'function') { naviguerVers('reprendre-cv'); }
    return;
  }
  _prepLEEcran = 'intro';
  _prepLEDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers(_prepLERouteActuelle()); }
}

// Bloc 1.4 : ouvrir l'intro EN DETOUR depuis la page depliante -- ou, avec
// une routeRetour (chaine), depuis un ecran de travail PARTAGE du pipeline
// (projet / revelation / resultats). Dans ce dernier cas, "Revenir au
// module" ramene sur CET ecran, pas sur la depliante.
var _prepLEDetourRetourRoute = null;
function _prepLEVoirPresentation(routeRetour) {
  _prepLEDetourRetourRoute = (typeof routeRetour === 'string') ? routeRetour : null;
  _prepLEDetour = true;
  if (typeof naviguerVers === 'function') { naviguerVers(_prepLERouteActuelle()); }
}
// Bloc 1.4 : revenir a la page depliante depuis l'intro en detour -- ou a
// l'ecran de travail memorise (_prepLEDetourRetourRoute).
function _prepLERevenirModule() {
  _prepLEDetour = false;
  if (_prepLEDetourRetourRoute) {
    var r = _prepLEDetourRetourRoute;
    _prepLEDetourRetourRoute = null;
    if (typeof naviguerVers === 'function') { naviguerVers(r); }
    return;
  }
  _prepLEEcran = 'depot';
  if (typeof naviguerVers === 'function') { naviguerVers(_prepLERouteActuelle()); }
}

// Polissage pret/maj (Denis 2026-09-04) : bande "Revoir la presentation" sur
// les ecrans de travail PARTAGES (projet / revelation / resultats), comme
// le Bilan l'a sur tous les siens. Rendue seulement en mode pret / maj ;
// rien pour 'nouveau' (son propre bouton vit sur sa page d'intro 'creer-cv')
// ni les autres contextes. Bouton en chaine onclick (meme patron que les
// pastilles de la barre d'etapes), aucun cablage a ajouter.
function _prepLEBandeRevoirSurEcran(routeEcran) {
  if (typeof dossier === 'undefined' || !dossier) { return ''; }
  // « Créer un nouveau CV » (F11) : sa propre bande, vers la présentation du parcours (à la main ou avec l'assistant).
  if (dossier.modeCreation === 'nouveau') { return (typeof _creerCvBandeRevoirSurEcran === 'function') ? _creerCvBandeRevoirSurEcran(routeEcran) : ''; }
  if (dossier.modeCreation !== 'pret' && dossier.modeCreation !== 'maj') { return ''; }
  var logo = (dossier.modeCreation === 'maj') ? 'bi-pencil-square' : 'bi-file-earmark-check';
  return _htmlBandeRevoirModule(logo, "_prepLEVoirPresentation('" + routeEcran + "')");
}
// Film du chemin choisi, sur sa PREMIÈRE page de travail (consigne 698, 02/12/2026) : dès que la personne a choisi un chemin, elle trouve son film en haut de la page où elle arrive,
// sans avoir à lancer le chemin puis à cliquer « Revoir la présentation » (ce bouton reste). Le départ de chaque chemin note { cle, route } ; la page qui porte cette route
// appelle htmlFilmPremierePage() (une seule source : le lecteur de modules/video-presentation, jamais un second). Rien n'est sauvegardé : la page du module efface la mémoire.
var _filmPremierePage = null;
function _filmPremierePageDepart(cle, route) { _filmPremierePage = { cle: cle, route: route }; return route; }
function htmlFilmPremierePage() {
  var f = _filmPremierePage;
  if (!f || f.route !== pageActuelle || typeof htmlVideoPresentation !== 'function') { return ''; }
  // « Créer à la main » et « avec l'assistant » partagent la page « Votre objectif » avec d'autres modules : le film ne suit que le CV réellement commencé.
  if ((f.cle === 'creer-main' || f.cle === 'creer-assistant') && !(typeof dossier !== 'undefined' && dossier && dossier.modeCreation === 'nouveau')) { return ''; }
  return htmlVideoPresentation(f.cle);
}
// La bande « Revoir la présentation » (bouton + note de la première fois), commune aux parcours de « Mes documents » : `appelJs` est l'appel du clic.
function _htmlBandeRevoirModule(logo, appelJs) {
  if (typeof htmlBandeRepriseModule !== 'function') { return ''; }
  var bouton = '<div><button type="button" class="btn-revoir-module" ' +
    'onclick="' + appelJs + '; return false;">' +
    '<i class="bi ' + logo + '"></i> Revoir la présentation</button></div>' +
    (typeof noteRevoirModuleDejaVue === 'function' && !noteRevoirModuleDejaVue()
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button></div>'
      : '');
  return htmlBandeRepriseModule(bouton, '');
}

// TACHE (retour utilisateur 2026-09-16) : dispatcher etendu aux ecrans
// 'echange'/'valider' (choix assistant + collage + validation, desormais
// EN PAGE, voir _prepLERendreEchange()/_prepLERendreValider() plus bas)
// -- meme structure de garde-fous que pageReformulerCv() (sans CV relu ou
// sans import en attente, on retombe sur l'ecran precedent plutot que sur
// une page cassee, ex. rechargement ou navigation directe).
function pagePreparerLettreEntretien() {
  _prepLEMode = 'pret';
  if (_prepLEDetour) { _prepLERendreIntro(); return; }
  if (_prepLEEcran === 'depot') { _prepLERendreDepot(); return; }
  var cvEnMemoirePrepLE = !!(_prepLEEtat && _prepLEEtat.cvTexte && _prepLEEtat.relectureFaite);
  if (_prepLEEcran === 'echange' && cvEnMemoirePrepLE) { _prepLERendreEchange(); return; }
  if (_prepLEEcran === 'echange') { _prepLEEcran = 'depot'; return pagePreparerLettreEntretien(); }
  _prepLERendreIntro();
}

function pageMettreAJourCv() {
  _prepLEMode = 'maj';
  _reprendreCvActif = false;
  // Consigne 408 (lot 3) : toute arrivee directe sur la page de depot de la voie 1 passe aussi par la question (une seule fois pour ce parcours).
  if (!_prepLEDetour && typeof missionsChoixAPoserReprise === 'function' && missionsChoixAPoserReprise()) { if (_cmVoie !== 'maj') { _cmChoix = null; _cmConfirmation = false; } _cmVoie = 'maj'; pageChoixMissions(); return; }
  if (_prepLEDetour) { _majCvRendreIntro(); return; }
  if (_prepLEEcran === 'depot') { _prepLERendreDepot(); return; }
  var cvEnMemoireMaj = !!(_prepLEEtat && _prepLEEtat.cvTexte && _prepLEEtat.relectureFaite);
  if (_prepLEEcran === 'echange' && cvEnMemoireMaj) { _prepLERendreEchange(); return; }
  if (_prepLEEcran === 'echange') { _prepLEEcran = 'depot'; return pageMettreAJourCv(); }
  _majCvRendreIntro();
}

// F9 (25/10/2026) : « Reprendre mon CV », entree unique des deux anciens parcours « Mettre a jour mon CV » et « Reformuler et presenter mon CV ». Introduction, puis la page de
// depot commune (_prepLERendreDepot) ou la personne depose et relit son CV UNE fois, puis choisit sa voie.
// Y a-t-il deja quelque chose que « repartir de zero » ferait perdre (CV saisi ou deposé, lettre ecrite) ?
function _cvTravailEnCours() {
  var d = (typeof dossier !== 'undefined' && dossier) ? dossier : null;
  if (!d) { return false; }
  var lettre = d.ia && d.ia.lettre && d.ia.lettre.lettre && String(d.ia.lettre.lettre.texte || '').trim();
  return !!((d.experiences || []).length || (d.formations || []).length || d.cvTexte || lettre || (d.identite && (d.identite.nom || d.identite.prenom)) || (_prepLEEtat && _prepLEEtat.cvTexte));
}

function pageReprendreCv() {
  _prepLEMode = 'maj';
  _reprendreCvActif = true;
  if (_prepLEDetour) { _reprendreCvRendreIntro(); return; }
  if (_prepLEEcran === 'depot') { _prepLERendreDepot(); return; }
  _reprendreCvRendreIntro();
}

function _reprendreCvRecommencer() {
  _oublierRouteRepriseParcours();
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  _prepLEEtat = null; _prepLEEcran = 'intro'; _prepLEDetour = false; _reprendreCvDepuis = false;
  if (typeof csaReinitialiser === 'function') { csaReinitialiser(); }
  if (typeof cmaReinitialiser === 'function') { cmaReinitialiser(); }
  naviguerVers('reprendre-cv');
}

// Choix d'une voie : le CV deja depose et relu (_prepLEEtat) ne se redepose pas.
function _reprendreCvChoisirVoie(voie) {
  _reprendreCvActif = false;
  _reprendreCvDepuis = true;
  if (voie !== 'sans' && typeof csaDesengager === 'function') { csaDesengager(true); }   // une autre voie : « Continuer » ne rouvre pas la voie 3
  if (typeof cmaDesengager === 'function') { cmaDesengager(); }   // idem pour « Directement aux modèles de CV » (modules/cv-mon-assistant)
  if (voie === 'maj') {
    _prepLEMode = 'maj'; _prepLEEcran = 'depot';   // Lot 4a : les cartes d'objectif d'abord, le premier passage chez l'assistant ensuite
    if (typeof trackEvenement === 'function') { trackEvenement('reprendre_cv_voie', { voie: 'garder' }); trackEvenement('mettre_a_jour_cv_vers_assistant'); }
    // consigne 408 (lot 3) : la question « qui choisit les missions » vient d'abord ; consigne 698 : le film du chemin est en haut de cette première page.
    naviguerVers(_filmPremierePageDepart('reprendre-garder', typeof _reprendreCvRouteVoie1 === 'function' ? _reprendreCvRouteVoie1() : 'mettre-a-jour-cv'));
  } else if (voie === 'reformuler') {
    _prepLEMode = 'reformuler'; _prepLEEcran = 'depot';
    if (typeof trackEvenement === 'function') { trackEvenement('reprendre_cv_voie', { voie: 'reformuler' }); }
    naviguerVers(_filmPremierePageDepart('reprendre-reformuler', 'reformuler-cv'));
  } else if (voie === 'sans') {
    // Voie 3 (Lot 7) : sans assistant, le CV deja depose est classe puis verifie dans le module cv-sans-assistant.
    _prepLEMode = 'maj'; _prepLEEcran = 'depot';
    if (typeof trackEvenement === 'function') { trackEvenement('reprendre_cv_voie', { voie: 'sans_assistant' }); }
    naviguerVers(_filmPremierePageDepart('reprendre-sans', 'cv-sans-assistant'));
  }
}

function _reprendreCvRendreIntro() {
  _filmPremierePage = null;   // la page des trois chemins efface le film de la première page (consigne 698)
  var travailEnCours = !!(_prepLEEtat && _prepLEEtat.cvTexte);
  var via = (typeof dossier !== 'undefined' && dossier) ? dossier._modeCreationVia : null;
  var syntheseHTML = '';
  var actionsSynthese = [];
  if (!_prepLEDetour && travailEnCours) {
    syntheseHTML = _introBlocReprise('Vous avez déjà déposé votre CV.', 'btnReprendreCvContinuer', 'btnReprendreCvRecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnReprendreCvContinuer',
      action: function () {
        // Une voie est deja engagee : on la reprend ; sinon on revient au choix de la voie.
        if (_reprendreCvDepuis && typeof csaVoieEngagee === 'function' && csaVoieEngagee()) { _reprendreCvActif = false; naviguerVers('cv-sans-assistant'); return; }
        if (_reprendreCvDepuis && via === 'reformuler') { _prepLEMode = 'reformuler'; _reprendreCvActif = false; _prepLEEcran = (typeof _reformulerEcranReprise !== 'undefined' && _reformulerEcranReprise) || 'depot'; naviguerVers('reformuler-cv'); return; }
        // Audit du 21/11/2026 : depuis le lot 4a l'objectif est choisi AVANT le premier passage chez l'assistant. Sans la réponse de l'assistant (lecture du CV), « Reprendre » ne saute pas
        // à l'étape finale : elle ramène à la voie 1 là où la personne l'avait laissée (la page « Préparer »).
        if (_reprendreCvDepuis && via === 'maj' && dossier.objectif && _prepLEEtat && _prepLEEtat.lectureCv) { _reprendreCvActif = false; naviguerVers(_routeRepriseDuParcours('maj', 'resultats')); return; }
        if (_reprendreCvDepuis && via === 'maj') { _reprendreCvChoisirVoie('maj'); return; }
        _prepLEEcran = 'depot';
        naviguerVers('reprendre-cv');
      }
    });
    actionsSynthese.push({
      id: 'btnReprendreCvRecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { _reprendreCvRecommencer(); return; }
        confirmerAction('Recommencer depuis le début ?', 'Vous allez repartir d’une page blanche. Ce que vous avez déjà déposé et saisi dans ce chemin sera perdu.', 'Recommencer', 'btn-danger', _reprendreCvRecommencer);
      }
    });
  }
  var config = {
    temps: 'reprendre',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'mesdocuments',
    detour: _prepLEDetour,
    detourLogo: 'bi-pencil-square',
    detourBoutonId: 'btnReprendreCvRevenirModuleHaut',
    detourCtaId: 'btnReprendreCvRevenirModuleBas',
    onRevenir: _prepLERevenirModule,
    onRevenirExpr: '_prepLERevenirModule()',
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    ctaMasque: (!_prepLEDetour && travailEnCours),
    titre: '<i class="bi bi-pencil-square"></i> Reprendre mon CV',
    sousTitre: 'Vous avez déjà un CV : vous le déposez une seule fois, puis vous choisissez parmi trois chemins ce que vous voulez en faire.',
    video: 'reprendre',
    etapes: REPRENDRE_CV_NAV_ETAPES,
    ctaId: 'btnReprendreCvCommencer',
    ctaLabel: 'Déposer mon CV &#8594;',
    onCta: function () {
      dossier.decouverteTerminee = false;
      _prepLEEcran = 'depot';
      naviguerVers('reprendre-cv');
    },
    blocsHTML:
      _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-2">Partir d’un CV que vous avez déjà : le compléter, le reformuler pour un objectif précis, ou en refaire seulement la mise en page.</p>' +
        _introBlocEncart('&#128196;', '<strong>La mise en page de votre CV d’origine n’est pas conservée.</strong> L’application en récupère les <strong>informations</strong>, puis vous les propose dans l’un de nos modèles.')) +
      _introBlocSection('&#129517; Trois chemins, chacun avec sa spécificité',
        '<p class="mb-2">Vous déposez votre CV <strong>une seule fois</strong>. Ensuite, vous choisissez le chemin qui correspond à ce que vous voulez en faire, et vous pouvez en changer sans le redéposer.</p>' +
        _reprendreCvPresVoie('maj', '« mon CV est à mettre à jour »',
          '<li><strong>Ce que ça fait :</strong> un assistant en ligne en ressort vos informations (expériences, compétences, formations) ; vous les corrigez et les complétez champ par champ, puis vous choisissez la mise en forme.</li>' +
          '<li><strong>Pour qui :</strong> pour ajouter une expérience, corriger une date, retravailler une formulation.</li>' +
          '<li><strong>Ce que ça ne fait pas :</strong> réécrire tout à votre place. Vous gardez la main sur chaque correction.</li>') +
        _reprendreCvPresVoie('reformuler', '« mon contenu est bon, je veux une meilleure présentation »',
          '<li><strong>Ce que ça fait :</strong> vous indiquez le poste ou le domaine visé ; un assistant en ligne reformule votre CV (verbes d’action, phrases claires, rubriques bien rangées, vocabulaire rapproché du poste) et vous renvoie deux versions entre lesquelles vous choisissez.</li>' +
          '<li><strong>Pour qui :</strong> un CV complet et juste dont la présentation ne vous satisfait pas.</li>' +
          '<li><strong>Ce que ça ne fait pas :</strong> rien ajouter (ni expérience, ni diplôme, ni compétence, ni date qui n’y figurent pas) et ne pas corriger le contenu en profondeur.</li>') +
        _reprendreCvPresVoie('sans', '« je refais la mise en page moi-même »',
          '<li><strong>Ce que ça fait :</strong> vos informations sont reprises de votre CV déposé, sans assistant en ligne. Vous les classez et les vérifiez vous-même, puis vous choisissez l’un de nos modèles et vous exportez. Rien n’est reformulé : vos mots restent les vôtres.</li>' +
          '<li><strong>Pour qui :</strong> un CV dont le contenu vous convient et qui n’a besoin que d’une autre allure.</li>')) +
      _introBlocChoixCV() +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous déposez votre CV (fichier, copier-coller, photo ou scan), puis vous le relisez et masquez ce que vous ne voulez pas transmettre.</li>' +
        '<li>Vous choisissez votre chemin (voir plus haut) : <strong>le garder et le compléter</strong>, <strong>le reformuler et le présenter</strong>, ou <strong>le refaire moi-même, sans assistant</strong>.</li>' +
        '<li>Vous continuez ensuite avec les étapes du chemin choisi. Vous ne redéposez jamais votre CV.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Elle ne crée pas de CV à partir de rien : pour cela, il y a « Créer un nouveau CV ».</li>' +
        '<li>Elle ne porte pas de regard critique sur votre CV : pour cela, il y a « Un regard sur mon CV » et « Analyser ma candidature ».</li>' +
        '<li>Elle ne garde pas la mise en page de votre CV d’origine : seules les informations sont reprises.</li>' +
        '</ul>') +
      _creerCvBlocEnsuite() +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">À tout moment, une réflexion utile sur votre parcours peut être mise de côté dans Mes Repères, pour vous ou votre conseiller.</p>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('reprendre_cv_intro_affichee'); }
}

// TACHE (retour utilisateur 2026-09-16) : extrait de l'ancien clic direct
// de btnPrepLERecommencer -- meme reinitialisation, desormais derriere une
// confirmation (voir _prepLERendreIntro juste en dessous, meme patron que
// _reformulerCvRecommencer()).
function _prepLERecommencer() {
  _oublierRouteRepriseParcours();
  // TACHE (retour Denis 2026-09-26, "Recommencer" ne vide jamais le CV) :
  // cette fonction ne remettait a zero que la navigation (_prepLEEtat),
  // jamais dossier (identite, experiences, formations...) -- meme gap que
  // _creerCvRecommencer() avant son propre correctif, voir
  // viderContenuCVDossier() (js/app.js).
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  if (typeof _barreEtapesMaxAtteint !== 'undefined' && typeof PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES !== 'undefined') {
    _barreEtapesMaxAtteint.delete(PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES);
  }
  _prepLEEtat = null;
  _prepLEEcran = 'depot';
  naviguerVers('preparer-lettre-entretien');
}
function _prepLERendreIntro() {
  // Bloc 1.4 : reprise / synthese.
  var travailEnCours = !!(_prepLEEtat && _prepLEEtat.cvTexte);
  // TACHE (retour utilisateur 2026-09-16, bug reel confirme : "Voir mon CV
  // m'amene direct sur Vos documents, je n'ai meme pas fait le 1er passage
  // IA") : cvDisponible() (js/app.js) vaut vrai des que dossier.cvAnalyse
  // est vrai -- un champ que 'pret' n'ecrit JAMAIS lui-meme (seul
  // _reformulerCvVersModele() l'ecrit), et qui ne survit pas non plus a un
  // simple rechargement de page via _prepLEMode (jamais persiste, retombe
  // sur 'pret' par defaut). Un dossier ayant teste 'reformuler' (ou charge
  // via la disquette) avant 'pret', dans la MEME session ou apres un
  // rechargement, faisait donc croire a tort que CE CV 'pret' etait deja
  // entierement pret. dossier.objectif (persistant, choisi sur "Votre
  // objectif" -- jamais atteignable sans avoir termine la structuration)
  // est un signal fiable et propre a 'pret', qui survit un rechargement.
  var cvPret = !!(typeof dossier !== 'undefined' && dossier.modeCreation === 'pret' && dossier.objectif);
  var syntheseHTML = '';
  var actionsSynthese = [];
  // TACHE (retour utilisateur 2026-09-16, "je ne comprends pas la logique de
  // Voir mon CV" -- bug reel confirme) : une fois le CV structure (cvPret),
  // le vrai document en cours n'est plus forcement le CV -- une carte bloc 3
  // ("Pourquoi etes-vous ici ?") est TOUJOURS choisie avant d'atteindre cet
  // etat (dossier.pretChoixPremier, seul chemin vers 'echange'), donc
  // docActifActuel() (js/app.js, dossier.dernierDocumentPrepare ou repli
  // 'lettre' pour 'pret') designe deja le bon document. La regle demandee :
  // document ACTUELLEMENT actif FINI (dossier.documentsEnregistres, deja
  // enregistre/telecharge) => "Voir [le document]", nomme correctement et
  // menant directement dessus. Document actif PAS fini => Continuer/
  // Recommencer (jamais "Voir mon CV" force, qui ecrasait le document en
  // cours au profit du CV et perdait la place de la personne).
  if (!_prepLEDetour && cvPret) {
    var docActifPret = dossier.dernierDocumentPrepare || 'lettre';
    var docPretTermine = !!(dossier.documentsEnregistres && dossier.documentsEnregistres[docActifPret]);
    var libelleDocPret = docActifPret === 'entretien' ? 'préparation d’entretien' : (docActifPret === 'lettre' ? 'lettre de motivation' : 'CV');
    if (docPretTermine) {
      syntheseHTML = _introBlocSynthese(
        '&#128196; Votre ' + libelleDocPret + ' est ' + (docActifPret === 'cv' ? 'prêt' : 'prête') + '.',
        [],
        '<button type="button" id="btnPrepLEVoirDoc" class="btn btn-outline-primary" style="border-radius:12px;">Voir ' +
        (docActifPret === 'cv' ? 'mon' : 'ma') + ' ' + libelleDocPret + '</button>'
      );
      actionsSynthese.push({ id: 'btnPrepLEVoirDoc', action: function () { naviguerVers('resultats'); } });
    } else {
      syntheseHTML = _introBlocReprise(
        (docActifPret === 'entretien' ? 'Vous avez commencé votre préparation d’entretien.' : 'Vous avez commencé à préparer votre ' + libelleDocPret + '.'),
        'btnPrepLEReprendreDoc', 'btnPrepLERecommencerDoc', 'Reprendre');
      actionsSynthese.push({ id: 'btnPrepLEReprendreDoc', action: function () { naviguerVers(_routeRepriseDuParcours('pret', 'resultats')); } });
      actionsSynthese.push({
        id: 'btnPrepLERecommencerDoc',
        action: function () {
          if (typeof confirmerAction !== 'function') { _prepLERecommencer(); return; }
          confirmerAction(
            'Recommencer cette préparation depuis le début ?',
            'Vous allez repartir d’une page blanche pour ce chemin. Ce que vous avez déjà saisi sera perdu.',
            'Recommencer', 'btn-danger', _prepLERecommencer
          );
        }
      });
    }
  } else if (!_prepLEDetour && travailEnCours) {
    // TACHE (retour utilisateur 2026-09-16, "fait pareil ici" -- meme
    // correctif que _reformulerCvRendreIntro(), deja valide) : "Continuer"
    // ramenait TOUJOURS au depot, meme une fois la structuration terminee
    // et la personne deja avancee sur "Mon projet" ; "Recommencer" effacait
    // sans jamais demander confirmation. pretDejaStructure reprend le meme
    // signal que reformulerDejaStructure (dossier.modeCreation bascule sur
    // 'pret' par structurerTexteExistant()/onTerminer UNIQUEMENT une fois
    // la structuration terminee, voir plus haut dans ce fichier).
    var pretDejaStructure = !!(dossier.modeCreation === 'pret' && _prepLEMode === 'pret');
    syntheseHTML = _introBlocReprise(
      'Vous avez commencé à préparer votre lettre et votre entretien.',
      'btnPrepLEReprendre', 'btnPrepLERecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnPrepLEReprendre',
      action: function () {
        // TACHE (retour utilisateur 2026-09-16, "je retourne sur la page la
        // plus avancee... si j'etais au bout je me retrouve au bout") :
        // _prepLEEcran (persistant pour la session, jamais remis a zero par
        // un aller-retour par l'accueil) retient deja precisement ou la
        // personne s'est arretee ('depot'/'echange'/'valider') -- ne JAMAIS
        // l'ecraser ici, laisser pagePreparerLettreEntretien() (son propre
        // dispatcher, garde-fous inclus) le resoudre lui-meme. Seul le cas
        // "deja structure" (au-dela meme de ces 3 ecrans) a besoin d'une
        // redirection explicite. TACHE (retour utilisateur 2026-09-16,
        // suite -- capture d'ecran montrant un atterrissage sur "Votre
        // objectif" alors que la personne etait deja sur "Vos documents") :
        // 'objectif' n'est que la PREMIERE etape apres la structuration --
        // CORRECTIF (2026-09-16, meme jour) : la 1ere version utilisait par
        // erreur dossier.decouverteTerminee (drapeau d'un module totalement
        // different, "Decouverte de competences") comme signal de progres
        // ici -- toujours faux en pratique, ce qui renvoyait TOUJOURS vers
        // 'objectif'. dossier.objectif (deja utilise pour cvPret plus haut)
        // est le seul signal correct : ce bloc n'est de toute facon atteint
        // que quand cvPret est faux, donc dossier.objectif n'est pas encore
        // pose -- ecrit ainsi (plutot qu'en dur) pour rester correct si cette
        // condition change un jour.
        if (pretDejaStructure) { naviguerVers(_routeRepriseDuParcours('pret', dossier.objectif ? 'resultats' : 'objectif')); return; }
        if (_prepLEEcran !== 'depot' && _prepLEEcran !== 'echange') { _prepLEEcran = 'depot'; }
        naviguerVers('preparer-lettre-entretien');
      }
    });
    actionsSynthese.push({
      id: 'btnPrepLERecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { _prepLERecommencer(); return; }
        confirmerAction(
          'Recommencer cette préparation depuis le début ?',
          'Vous allez repartir d’une page blanche pour ce chemin. Ce que vous avez déjà saisi sera perdu.',
          'Recommencer', 'btn-danger', _prepLERecommencer
        );
      }
    });
  }
  var config = {
    temps: 'rapide',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'mesdocuments',
    detour: _prepLEDetour,
    detourLogo: 'bi-file-earmark-check',
    detourBoutonId: 'btnPrepLERevenirModuleHaut',
    detourCtaId: 'btnPrepLERevenirModuleBas',
    onRevenir: _prepLERevenirModule,
    onRevenirExpr: '_prepLERevenirModule()',
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    ctaMasque: (!_prepLEDetour && (travailEnCours || cvPret)),
    titre: '<i class="bi bi-file-earmark-check"></i> Lettre et entretien en version rapide',
    sousTitre: 'À partir de votre CV seul : deux lettres de motivation au choix et une fiche de préparation à l’entretien, en quelques minutes.',
    video: 'pret',
    // Barre reprise de la constante partagee (plus de copie a la main).
    etapes: PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES,
    ctaId: 'btnPrepLettreEntretienCommencer',
    ctaLabel: 'Déposer mon CV &#8594;',
    onCta: function () {
      dossier.decouverteTerminee = false;
      _prepLEEcran = 'depot';
      naviguerVers('preparer-lettre-entretien');
    },
    blocsHTML:
      _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-2">À partir de votre CV existant, l’application prépare <strong>deux lettres de motivation</strong> entre lesquelles vous choisissez, puis une <strong>fiche de préparation à l’entretien</strong> (votre présentation, les questions probables, les questions à poser). Votre CV n’est pas modifié : il sert de base.</p>' +
        _introBlocEncart('&#9993;&#65039;', 'C’est le chemin <strong>rapide</strong> : l’application part du contenu de votre CV seul et va à l’essentiel, en une seule réponse de l’assistant. Si le résultat ne vous satisfait pas, vous pourrez ensuite passer à la version <strong>approfondie</strong> (« Ma lettre de motivation », « M’entraîner à l’entretien »), par un échange avec l’assistant, dans « Me préparer à candidater ».')) +
      _introBlocSection('&#129517; Deux chemins, chacun avec son but',
        '<p class="mb-2">Vous déposez votre CV <strong>une seule fois</strong>, puis vous faites l’un des deux chemins, ou les deux. Ils sont indépendants.</p>' +
        _htmlParcoursRapidePresentation('lettre', '« je veux le papier tout de suite »',
          '<li><strong>Le but :</strong> avoir une lettre prête, vite, à partir de votre CV.</li>' +
          '<li><strong>Pour qui :</strong> une candidature à envoyer sans attendre.</li>' +
          '<li><strong>Ce que ça ne fait pas :</strong> elle ne s’appuie pas sur une lettre de recommandation et ne s’ancre pas dans votre terrain. Pour une lettre plus poussée, choisissez « Ma lettre de motivation », dans « Me préparer à candidater ».</li>') +
        _htmlParcoursRapidePresentation('entretien', '« je peux déjà m’imaginer l’entretien et me répondre à quelques questions »',
          '<li><strong>Le but :</strong> se faire une première idée de l’entretien, en une seule réponse de l’assistant.</li>' +
          '<li><strong>Pour qui :</strong> un entretien proche, pour se préparer rapidement.</li>' +
          '<li><strong>Ce que ça ne fait pas :</strong> pas d’échange, pas de retour sur vos réponses. Pour vous entraîner, choisissez « M’entraîner à l’entretien », dans « Me préparer à candidater ».</li>')) +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous déposez votre CV (fichier ou copier-coller) puis vous relisez, corrigez si besoin, et masquez ce que vous ne voulez pas transmettre.</li>' +
        '<li>Vous choisissez ce que vous préparez en premier : la lettre en deux versions, ou la fiche d’entretien. Vous pouvez passer de l’une à l’autre ensuite.</li>' +
        '<li>Vous indiquez votre objectif (offre, spontanée, stage…), et si vous le savez, l’entreprise et l’offre visées.</li>' +
        '<li>Un assistant en ligne lit votre CV et en ressort les informations : expériences, compétences, formations.</li>' +
        '<li>Vous vérifiez ce qui a été compris, vous corrigez si besoin.</li>' +
        '<li>Vous réglez votre style d’écriture, puis l’assistant prépare votre lettre ou votre fiche.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Elle ne réécrit pas votre CV et ne change pas sa mise en page.</li>' +
        '<li>Elle ne porte pas de regard critique sur votre CV.</li>' +
        '<li>Elle ne crée pas de CV à partir de rien.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Choisir l’une des deux lettres de motivation, adaptée à l’offre visée.</li>' +
        '<li>Garder la fiche de préparation à l’entretien.</li>' +
        '<li>Aller plus loin, avec un échange approfondi, si le résultat ne vous convient pas.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">À tout moment, vous pouvez mettre de côté une réflexion utile sur votre parcours (un doute, une idée, une chose à en dire) dans Mes Repères, pour vous ou votre conseiller.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">Vous restez sur une seule page pour tout préparer. Une fois prêt, vous copiez un texte, vous le collez chez un assistant en ligne (dans un nouvel onglet), puis vous revenez coller sa réponse ici. La barre en haut vous permet de revenir à une étape déjà faite quand vous voulez.</p>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('preparer_lettre_entretien_intro_affichee'); }
}

// TACHE (retour utilisateur 2026-09-16) : extrait de l'ancien clic direct
// de btnMajCvRecommencer -- meme reinitialisation, desormais derriere une
// confirmation (voir _majCvRendreIntro juste en dessous, meme patron que
// _reformulerCvRecommencer()/_prepLERecommencer()).
// Derniere page de travail quittee vers l'accueil (voir naviguerVers(), js/app.js), seulement si elle vient du meme parcours (« maj »,
// « reformuler »...) ; sinon le repli du parcours.
function _routeRepriseDuParcours(via, repli) {
  if (typeof window === 'undefined') { return repli; }
  return (window._routeRepriseParcoursCV && window._routeRepriseParcoursVia === via) ? window._routeRepriseParcoursCV : repli;
}
function _oublierRouteRepriseParcours() {
  if (typeof window !== 'undefined') { window._routeRepriseParcoursCV = null; window._routeRepriseParcoursVia = null; }
}
function _majCvRecommencer() {
  _oublierRouteRepriseParcours();
  // TACHE (retour Denis 2026-09-26, "Recommencer" ne vide jamais le CV) :
  // voir le commentaire equivalent de _prepLERecommencer() juste au-dessus.
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  if (typeof _barreEtapesMaxAtteint !== 'undefined' && typeof MAJ_CV_NAV_ETAPES !== 'undefined') {
    _barreEtapesMaxAtteint.delete(MAJ_CV_NAV_ETAPES);
  }
  _prepLEEtat = null;
  _prepLEEcran = 'depot';
  naviguerVers('mettre-a-jour-cv');
}
// TACHE (refonte "Mes documents", Phase 2, 2026-09-02) : page d'introduction
// routee de la carte "Mettre a jour mon CV" (mode dossier.modeCreation = 'maj').
// Route 'mettre-a-jour-cv'. Reutilise la MEME page "Preparer" depliante que
// 'pret' (_prepLERendreDepot / htmlPreparerLettreEntretienDepliante) -- seuls
// le contenu de cette intro, la barre d'etapes et le CTA changent.
function _majCvRendreIntro() {
  var travailEnCours = !!(_prepLEEtat && _prepLEEtat.cvTexte);
  // TACHE (retour utilisateur 2026-09-16) : meme correctif que cvPret
  // (_prepLERendreIntro() plus haut dans ce fichier) -- dossier.objectif,
  // persistant et propre a un vrai passage par la structuration, remplace
  // cvDisponible()/dossier.cvAnalyse (jamais ecrit par 'maj', fragile a un
  // rechargement ou a un test anterieur de 'reformuler' dans la meme
  // session).
  // BUG CORRIGE (retour Denis 2026-09-19 : "j'etais sur Reformuler, je suis
  // alle sur Mettre a jour mon CV, le bouton Continuer/Recommencer est la
  // alors que je n'ai rien fait dans CE parcours") : 'reformuler' ECRIT
  // reellement dossier.modeCreation = 'maj' (aliasing assume, voir
  // _prepLERendreDepot()) -- un passage par "Reformuler" jusqu'a l'objectif,
  // dans la MEME session, laissait dossier.modeCreation='maj' + dossier.objectif
  // deja poses avant meme d'avoir touche "Mettre a jour". _prepLEMode ne
  // protege PAS ici (pageMettreAJourCv() l'ecrase toujours a 'maj' avant
  // d'appeler cette fonction, meme juste apres bascule depuis 'reformuler') :
  // seul dossier._modeCreationVia (ecrit UNIQUEMENT par _prepLERendreDepot(),
  // reflete le _prepLEMode reel au moment ou modeCreation a ete pose) dit
  // qui a VRAIMENT produit ce dossier.modeCreation='maj'. Meme correctif
  // symetrique applique a cvReformule/reformulerDejaStructure
  // (_reformulerCvRendreIntro(), plus bas dans ce fichier).
  var cvMaj = !!(typeof dossier !== 'undefined' && dossier.modeCreation === 'maj' && dossier.objectif && dossier._modeCreationVia === 'maj');
  var syntheseHTML = '';
  var actionsSynthese = [];
  // TACHE (retour utilisateur 2026-09-16, meme correctif que cvPret ci-dessus
  // dans ce fichier) : "Voir mon CV" ne doit apparaitre que si le CV est
  // reellement fini (enregistre/telecharge, dossier.documentsEnregistres.cv)
  // -- sinon Continuer/Recommencer, jamais un "Voir" qui mene sur un document
  // pas encore termine.
  if (!_prepLEDetour && cvMaj) {
    var cvMajTermine = !!(dossier.documentsEnregistres && dossier.documentsEnregistres.cv);
    if (cvMajTermine) {
      syntheseHTML = _introBlocSynthese(
        '&#9999;&#65039; Votre CV a été récupéré. Vous pouvez maintenant en corriger le contenu.',
        [],
        '<button type="button" id="btnMajCvVoirCv" class="btn btn-outline-primary" style="border-radius:12px;">Voir mon CV</button>'
      );
      actionsSynthese.push({ id: 'btnMajCvVoirCv', action: function () { naviguerVers('resultats'); } });
    } else {
      syntheseHTML = _introBlocReprise(
        'Votre CV a été récupéré. Vous pouvez continuer à le mettre à jour.',
        'btnMajCvVoirCvReprendre', 'btnMajCvVoirCvRecommencer', 'Reprendre');
      actionsSynthese.push({ id: 'btnMajCvVoirCvReprendre', action: function () { naviguerVers(_routeRepriseDuParcours('maj', 'resultats')); } });
      actionsSynthese.push({
        id: 'btnMajCvVoirCvRecommencer',
        action: function () {
          if (typeof confirmerAction !== 'function') { _majCvRecommencer(); return; }
          confirmerAction(
            'Recommencer cette mise à jour depuis le début ?',
            'Vous allez repartir d’une page blanche pour ce chemin. Ce que vous avez déjà saisi sera perdu.',
            'Recommencer', 'btn-danger', _majCvRecommencer
          );
        }
      });
    }
  } else if (!_prepLEDetour && travailEnCours) {
    // TACHE (retour utilisateur 2026-09-16, "fait pareil ici" -- meme
    // correctif que _reformulerCvRendreIntro()/_prepLERendreIntro(), deja
    // valides) : "Continuer" ramenait TOUJOURS au depot, meme une fois la
    // structuration terminee et la personne deja avancee sur "Mon projet" ;
    // "Recommencer" effacait sans jamais demander confirmation.
    // majDejaStructure reprend le meme signal que reformulerDejaStructure/
    // pretDejaStructure (dossier.modeCreation bascule sur 'maj' par
    // structurerTexteExistant()/onTerminer UNIQUEMENT une fois la
    // structuration terminee, voir plus haut dans ce fichier).
    // TACHE (retour Denis 2026-09-19) : _prepLEMode remplace par
    // dossier._modeCreationVia -- meme raison que cvMaj plus haut
    // (_prepLEMode toujours 'maj' ici, jamais un signal fiable).
    var majDejaStructure = !!(dossier.modeCreation === 'maj' && dossier._modeCreationVia === 'maj');
    syntheseHTML = _introBlocReprise(
      'Vous avez commencé à mettre à jour votre CV.',
      'btnMajCvReprendre', 'btnMajCvRecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnMajCvReprendre',
      action: function () {
        // TACHE (retour utilisateur 2026-09-16) : voir le commentaire
        // equivalent de _prepLERendreIntro() -- meme principe, ne jamais
        // ecraser _prepLEEcran ici, et pousser jusqu'a 'resultats' si la
        // personne est allee plus loin que 'objectif' (voir le
        // commentaire complet pres de pretDejaStructure).
        // CORRECTIF (2026-09-16, meme jour, meme bug que pretDejaStructure
        // ci-dessus dans ce fichier) : dossier.decouverteTerminee est le
        // drapeau d'un module totalement different ("Decouverte de
        // competences") -- toujours faux ici en pratique. dossier.objectif
        // est le seul signal correct (ce bloc n'est atteint que quand cvMaj
        // est faux, donc pas encore pose -- ecrit ainsi pour rester correct
        // si cette condition change un jour).
        if (majDejaStructure) { naviguerVers(_routeRepriseDuParcours('maj', dossier.objectif ? 'resultats' : 'objectif')); return; }
        if (_prepLEEcran !== 'depot' && _prepLEEcran !== 'echange') { _prepLEEcran = 'depot'; }
        naviguerVers('mettre-a-jour-cv');
      }
    });
    actionsSynthese.push({
      id: 'btnMajCvRecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { _majCvRecommencer(); return; }
        confirmerAction(
          'Recommencer la mise à jour depuis le début ?',
          'Vous allez repartir d’une page blanche pour ce CV. Ce que vous avez déjà saisi dans ce chemin sera perdu.',
          'Recommencer', 'btn-danger', _majCvRecommencer
        );
      }
    });
  }
  var config = {
    temps: ['reprendre', 'maj'],   // repères de temps et d'autonomie du chemin (consigne 677)
    carteRetour: 'mesdocuments',
    routeRetour: 'reprendre-cv',   // protocole de test 11/11/2026 (D3) : « Retour » ramène à la page commune « Reprendre mon CV », pas à la fenêtre « Mes documents »
    detour: _prepLEDetour,
    detourLogo: 'bi-pencil-square',
    detourBoutonId: 'btnMajCvRevenirModuleHaut',
    detourCtaId: 'btnMajCvRevenirModuleBas',
    onRevenir: _prepLERevenirModule,
    onRevenirExpr: '_prepLERevenirModule()',
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    ctaMasque: (!_prepLEDetour && (travailEnCours || cvMaj)),
    titre: '<i class="bi bi-pencil-square"></i> Le garder et le compléter',
    sousTitre: 'On repart de votre CV existant. On en récupère les informations, vous les mettez à jour et les complétez, puis vous choisissez la présentation.',
    etapes: MAJ_CV_NAV_ETAPES,
    video: 'reprendre-garder',
    ctaId: 'btnMajCvCommencer',
    ctaLabel: 'Déposer mon CV &#8594;',
    onCta: function () {
      dossier.decouverteTerminee = false;
      _prepLEEcran = 'depot';
      naviguerVers('mettre-a-jour-cv');
    },
    blocsHTML:
      _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-2">Reprendre un CV existant pour le remettre à jour : ajouter une expérience, corriger une date, retravailler une formulation. La mise en forme, vous la choisissez ensuite.</p>' +
        _introBlocEncart('&#128196;', '<strong>La mise en page de votre CV d’origine n’est pas conservée.</strong> L’application en récupère les <strong>informations</strong>, les met à jour et les complète, puis vous les propose dans l’un de nos modèles (PDF ou Word), que vous choisissez. Si aucun ne vous convient, vous pouvez copier le texte et le mettre en forme sur une autre plateforme. Vous n’êtes jamais bloqué.')) +
      _introBlocChoixCV() +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous déposez votre CV une seule fois, dans « Reprendre mon CV » (fichier, copier-coller, photo ou scan), puis vous relisez, corrigez si besoin, et masquez ce que vous ne voulez pas transmettre.</li>' +
        '<li>Vous dites pourquoi vous faites ce CV (votre objectif) : cela permet d’adapter le vocabulaire de vos compétences.</li>' +
        '<li>Un assistant en ligne en ressort vos informations : expériences, compétences, formations.</li>' +
        '<li>Vous arrivez directement à l’étape de correction du contenu, champ par champ.</li>' +
        '<li>Vous choisissez la mise en forme et vous exportez.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que ce chemin ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Il ne crée pas de CV à partir de rien : il lui faut un CV de départ.</li>' +
        '<li>Il ne porte pas de regard critique sur votre CV.</li>' +
        '<li>Il ne réécrit pas tout à votre place : vous gardez la main sur chaque correction.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Mettre votre CV à jour en forme : plusieurs modèles, PDF ou Word.</li>' +
        '<li>Préparer votre lettre de motivation.</li>' +
        '<li>Vous entraîner aux questions d’un entretien d’embauche.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">À tout moment, une réflexion utile sur votre parcours peut être mise de côté dans Mes Repères, pour vous ou votre conseiller.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">Vous restez sur une seule page pour tout préparer. Une fois prêt, vous copiez un texte, vous le collez chez un assistant en ligne (dans un nouvel onglet), puis vous revenez coller sa réponse ici. La barre en haut vous permet de revenir à une étape déjà faite quand vous voulez.</p>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('mettre_a_jour_cv_intro_affichee'); }
}

// TACHE (chantier « Reformuler et presenter mon CV », 2026-09-07,
// docs/CHANTIER_REFORMULER_ET_PRESENTER_CV.md) : 4e parcours de « Mes
// documents ». Route 'reformuler-cv'. Reutilise la MEME page "Preparer"
// depliante que 'pret'/'maj' (_prepLEMode = 'reformuler') pour le depot ;
// apres "Preparer", parcours PROPRE (jamais structurerTexteExistant),
// SANS AUCUNE fenetre modale (decision Denis 2026-09-07). Peu de pages :
//   'depot'    -> page "Preparer" depliante (CV + relecture + poste vise)
//   'echange'  -> UNE page : choix de l'assistant + collage de la reponse
//   'verifier' -> choix des 2 propositions + verification (etape 5)
function pageReformulerCv() {
  _prepLEMode = 'reformuler';
  _reprendreCvActif = false;
  // F6 (25/10/2026) : « Reformuler » ne travaille que le CV. Apres une lettre ecrite avec l'assistant, dernierDocumentPrepare valait encore 'lettre' : toutes les pages
  // de ce parcours se croyaient alors sur la lettre (document actif, adaptation, couleurs) et se melaient a elle.
  dossier.dernierDocumentPrepare = 'cv';
  if (_prepLEDetour) { _reformulerCvRendreIntro(); return; }
  if (_prepLEEcran === 'depot') { _prepLERendreDepot(); return; }
  // Compat : anciens noms d'ecrans ('assistant' / 'collage') regroupes en
  // une seule page 'echange' (decision Denis 2026-09-07 : regrouper les
  // pages, choix de l'assistant + collage de la reponse sur la meme page).
  if (_prepLEEcran === 'assistant' || _prepLEEcran === 'collage') { _prepLEEcran = 'echange'; }
  // Ecrans post-depot : garde-fou -- sans CV relu en memoire, on retombe
  // sur le depot (ex. rechargement, navigation directe).
  var cvEnMemoire = !!(_prepLEEtat && _prepLEEtat.cvTexte && _prepLEEtat.relectureFaite);
  var reponseEnMemoire = cvEnMemoire && !!(_prepLEEtat.reponseAssistant);
  if (_prepLEEcran === 'echange' && cvEnMemoire) { _reformulerCvRendreEchange(); return; }
  if (_prepLEEcran === 'verifier' && reponseEnMemoire) { _reformulerCvRendreVerifier(); return; }
  if (_prepLEEcran === 'sorties' && reponseEnMemoire) { _reformulerCvRendreSorties(); return; }
  if (_prepLEEcran === 'verifier' || _prepLEEcran === 'sorties') {
    _prepLEEcran = cvEnMemoire ? 'echange' : 'depot';
    return pageReformulerCv();
  }
  if (_prepLEEcran === 'echange') { _prepLEEcran = 'depot'; _prepLERendreDepot(); return; }
  _reformulerCvRendreIntro();
}

function _reformulerCvRetourDepot() {
  _prepLEEcran = 'depot';
  if (typeof naviguerVers === 'function') { naviguerVers('reformuler-cv'); }
}
function _reformulerCvRetourEchange() {
  if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
  _prepLEEcran = 'echange';
  if (typeof naviguerVers === 'function') { naviguerVers('reformuler-cv'); }
}

// ---------- Retour après une réponse (consigne 728, brique modules/retour-reponse/) ----------
// Ce que la personne choisit sur « Préparer ». Ses informations rangées dans l'application n'y sont pas : « Continuer vers un modèle »
// les remplit à partir de la réponse, sans qu'elle ait rien modifié.
function _reformulerCvEmpreinte() {
  return retourReponseEmpreinte([_reformulerCvContexteTexte(true)]);
}
function _reformulerCvSituation() {
  var e = _prepLEEtat;
  return retourReponseSituation(!!(e && e.reponseAssistant), e && e.empreinteReponse, (e && e.reponseAssistant) ? _reformulerCvEmpreinte() : '');
}
function _reformulerCvOptionsBarre() {
  return { routeParIndex: _reformulerCvRouteEtape, aRevoir: function (i) { return i >= 2 && _reformulerCvSituation() === 'perimee'; } };
}
function _reformulerCvNouvelle() {
  _prepLEEtat.nouvelleDemande = true;
  _etatTransitionIA = null;
  _reformulerCvRetourEchange();
}
// La personne a-t-elle réécrit le texte d'une des deux versions ?
function _reformulerCvTexteRetouche() {
  var e = _prepLEEtat;
  if (!e || !e.reponseAssistant) { return false; }
  var textes = Object.assign({}, e.textesEdites);
  if (typeof e.propositionChoisie === 'number') { textes[e.propositionChoisie] = e.texteFinalEdite; }
  var props = _reformulerCvParserReponse(e.reponseAssistant).propositions || [];
  return Object.keys(textes).some(function (i) {
    return textes[i] != null && !!props[i] && textes[i] !== _reformulerCvTexteFinalProposition(props[i].struct);
  });
}
// Une nouvelle réponse remplace l'ancienne : le choix et les retouches de l'ancienne n'ont plus de sens.
function _reformulerCvPrendreReponse(texte) {
  _prepLEEtat.reponseAssistant = texte;
  _prepLEEtat.empreinteReponse = _prepLEEtat.empreinteEnvoi || _reformulerCvEmpreinte();
  _prepLEEtat.attente = null;
  _prepLEEtat.nouvelleDemande = false;
  _prepLEEtat.propositionChoisie = null;
  _prepLEEtat.texteFinalEdite = null;
  _prepLEEtat.textesEdites = {};
  _prepLEEtat.cvReformuleFinal = '';
  _prepLEEtat.propositionChoisieStruct = null;
  // TACHE (chantier OCR, etape 5) : une nouvelle reponse collee doit
  // repasser par l'ecran de clarification si elle contient de nouveaux
  // pointsAVerifier (voir _reformulerCvRendreVerifier()).
  _prepLEEtat.clarificationOcrTraitee = false;
  _precisionsPointsAVerifier = [];
  if (typeof passagesRetirerDePage === 'function') { passagesRetirerDePage(); }
  _prepLEEcran = 'verifier';
  naviguerVers('reformuler-cv');
}

// Barre d'etapes cliquable (consigne 725) : revenir demande que le CV relu soit encore la ; plus loin, que la reponse existe.
function _reformulerCvRouteEtape(i) {
  if (!(_prepLEEtat && _prepLEEtat.cvTexte && _prepLEEtat.relectureFaite)) { return null; }
  var reponse = !!_prepLEEtat.reponseAssistant;
  if (i === 0) { return 'js:_reformulerCvRetourDepot()'; }
  if (i === 1 || i === 2) { return (reponse || _etatTransitionIA || _prepLEEcran !== 'depot') ? 'js:_reformulerCvRetourEchange()' : null; }
  if (i === 3) { return reponse ? 'js:_reformulerCvRevenirVerifierDepuisSorties()' : null; }
  return (reponse && _prepLEEtat.propositionChoisieStruct) ? 'js:_reformulerCvAllerSorties()' : null;
}
function _reformulerCvAllerSorties() {
  _prepLEEcran = 'sorties';
  naviguerVers('reformuler-cv');
}

// Le bloc de contexte ajoute au prompt reformuler-cv.md : poste/domaine
// vise (bloc 3 de "Preparer", NECESSAIRE), offre eventuelle (bloc 4), et
// le texte du CV deja relu/masque (_prepLEEtat.cvTexte).
// sansSaisies : pour l'empreinte du retour (consigne 728), sans ce que l'application remplit elle-même (informations rangées, genre).
function _reformulerCvContexteTexte(sansSaisies) {
  var rc = (typeof dossier !== 'undefined' && dossier.rechercheCandidature) || {};
  // TACHE (panneau Candidature partage, 2026-09-29) : metier ou domaine et
  // offre viennent des champs du panneau (dossier.metierCible / secteurCible /
  // rechercheCandidature). Repli sur les anciens champs propres a ce module
  // (sessions sauvegardees avant ce changement).
  var poste = ((dossier.metierCible || rc.reformulerPoste) || '').trim();
  var secteur = ((!dossier.metierCible && dossier.secteurCible) ? dossier.secteurCible : (dossier.metierCible ? '' : (rc.reformulerSecteur || ''))).trim();
  var offre = ((rc.texteOffre || rc.lienOffre) || '').trim();
  var cvTexte = (_prepLEEtat && _prepLEEtat.cvTexte) || '';
  // Informations saisies par la personne dans l'application (expériences, formations, certifications, engagements, compétences...) :
  // elles n'etaient JAMAIS transmises a ce 2e passage (2026-09-26, decouvert par Denis : ses ajouts a la main n'arrivaient pas a
  // l'assistant). Identite et coordonnees restent exclues (texteProfil ne les transmet jamais).
  var saisies = '';
  try {
    // R12 (2026-09-29) : PAS la section « COMPÉTENCES ET ATOUTS » de texteProfil() : elle est calculee
    // a partir des choix guides du dossier et des metiers suggeres (ex. « Savoirs : Langages de
    // programmation... » pour une assistante de vie) et non de ce que la personne a saisie. Seules les
    // competences reellement saisies (dossier.competencesCV) sont transmises, ci-dessous.
    if (typeof texteProfil === 'function') { saisies = texteProfil('cv', ['PROFIL DU CANDIDAT', 'INFORMATIONS COMPLÉMENTAIRES']).trim(); }
    var competencesSaisies = (dossier.competencesCV || []).filter(Boolean);
    if (competencesSaisies.length) { saisies += (saisies ? String.fromCharCode(10) : '') + '- Compétences saisies par la personne : ' + competencesSaisies.join(', '); }
  } catch (e) { saisies = ''; }
  // Situation choisie au debut du parcours (les six cartes) : calibre ce que l'assistant met en avant (jamais le contenu).
  var situation = '';
  try { situation = (typeof contexteCandidaturePourAnalyse === 'function') ? String(contexteCandidaturePourAnalyse().situation || '').trim() : ''; } catch (e) { situation = ''; }
  try { if (situation && typeof ligneDirectriceSituation === 'function' && ligneDirectriceSituation()) { situation += '\nCe que cette situation demande de mettre en avant : ' + ligneDirectriceSituation(); } } catch (e) { /* sans ligne directrice */ }
  // Stage, alternance, immersion, formation : metier ou formation, structure d'accueil et dates saisis dans le panneau (retour Denis 2026-09-30).
  var detailsCtx = '';
  try {
    var _o = dossier.objectif;
    var _d = (['stage', 'alternance', 'pmsmp', 'formation'].indexOf(_o) !== -1 && typeof CLE_DETAILS !== 'undefined') ? dossier[CLE_DETAILS[_o]] : null;
    if (_d) {
      var _l = [];
      if (_d.poste && _o !== 'formation') { _l.push('Métier ou domaine visé : ' + String(_d.poste).trim()); if (!poste) { poste = String(_d.poste).trim(); } }
      if (_d.structure) { _l.push((_o === 'formation' ? 'Organisme de formation : ' : 'Structure ou entreprise visée : ') + String(_d.structure).trim()); }
      if (_d.dates) { _l.push((_o === 'formation' ? 'Session : ' : 'Dates : ') + String(_d.dates).trim()); }
      if (_d.duree) { _l.push('Durée : ' + String(_d.duree).trim()); }
      if (_l.length) { detailsCtx = 'PRÉCISIONS SUR LA CANDIDATURE :\n' + _l.join('\n') + '\n\n'; }
    }
  } catch (e) { detailsCtx = ''; }
  // Lot 4 : offre, spontanee, changer de metier : l'entreprise, le type de structure, l'intitule mis en avant pour un domaine et les disponibilites saisis dans le panneau.
  try {
    if (['offre', 'spontanee', 'reconversion'].indexOf(dossier.objectif) !== -1) {
      var _p = [];
      var _ent = (typeof entrepriseCibleActuelle === 'function') ? String(entrepriseCibleActuelle() || '').trim() : '';
      if (_ent) { _p.push('Entreprise visée : ' + _ent); }
      if (rc.typeStructure) { _p.push('Type de structure : ' + String(rc.typeStructure).trim()); }
      if (dossier.modeRecherche === 'domaine' && dossier.secteurCible && typeof intituleDomaineActuel === 'function' && intituleDomaineActuel()) {
        _p.push('Intitulé mis en avant pour ce domaine : ' + intituleDomaineActuel());
      }
      var _dispo = (typeof texteDisponibilitesPourAnalyse === 'function') ? texteDisponibilitesPourAnalyse() : '';
      if (_dispo) { _p.push('Disponibilités :\n' + _dispo); }
      if (_p.length) { detailsCtx = (detailsCtx || 'PRÉCISIONS SUR LA CANDIDATURE :\n') + _p.join('\n') + '\n\n'; }
    }
  } catch (e) { /* sans precisions : le reste est envoye */ }
  var formationCtx = (dossier.objectif === 'formation' && dossier.formation && String(dossier.formation.poste || '').trim())
    ? 'FORMATION VISÉE :\n' + String(dossier.formation.poste).trim() + '\n\n' : '';
  // Genre du candidat (retour Denis 2026-10-01) : titre, accroche et intitules accordes a la personne (cv-core/genreCandidat.js).
  var genreCtx = '';
  try { genreCtx = (typeof consigneGenreCandidat === 'function') ? 'GENRE DU CANDIDAT :\n' + consigneGenreCandidat(dossier) + '\n\n' : ''; } catch (e) { genreCtx = ''; }
  if (sansSaisies) { genreCtx = ''; saisies = ''; }
  return (situation ? 'SITUATION DE LA CANDIDATURE :\n' + situation + '\n\n' : '') + genreCtx + formationCtx + detailsCtx + 'POSTE OU DOMAINE VISÉ :\n' +
    'Poste : ' + (poste || 'non précisé') + '\n' +
    'Domaine ou secteur : ' + (secteur || 'non précisé') + '\n\n' +
    'OFFRE VISÉE :\n' + (offre || 'Non fournie.') + '\n\n' +
    'CV DE LA PERSONNE :\n' + cvTexte +
    (saisies ? '\n\nINFORMATIONS SAISIES PAR LA PERSONNE DANS L\'APPLICATION :\n' + saisies : '');
    // Pas de lettre de recommandation ici (decision de Denis, 28/10/2026) : le premier passage ne lit aucun appui ; les appuis se joignent a « Vos documents », pour le second passage.
}
function _reformulerCvComposerPrompt() {
  if (typeof promptCache === 'function') { return promptCache('reformuler-cv', _reformulerCvContexteTexte()); }
  var base = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges['reformuler-cv']) ||
    (typeof promptParDefaut === 'function' ? promptParDefaut('reformuler-cv') : '');
  return base + '\n\n' + _reformulerCvContexteTexte();
}

// ---------- Ecran UNIQUE "Envoyer et recuperer" (choix assistant + collage) ----------
// Decision Denis 2026-09-07 : une seule page, deux blocs deplies, comme la
// page "Preparer". Aucune fenetre modale (pas meme "Avant de continuer vers X",
// que Cohérence / Co-lettre avaient conservee). Bloc B (collage) se debloque
// des qu'un assistant est choisi. Cette fonction se rappelle elle-meme a
// chaque changement d'etat (assistant choisi, phase de transition).
function _reformulerCvRendreEchange() {
  if (typeof _intervalleDecompteIA !== 'undefined') { clearInterval(_intervalleDecompteIA); }
  var assistantChoisi = !!_etatTransitionIA;
  var reponse = !!(_prepLEEtat && _prepLEEtat.reponseAssistant);
  var attente = !!(_prepLEEtat && _prepLEEtat.attente);
  var situationReponse = _reformulerCvSituation();
  var blocRetour = attente ? htmlRetourReponseArrivee({ retouche: 'le texte de votre CV', ou: 'à l’étape « Vérifier »' })
    : !reponse ? ''
      : assistantChoisi ? htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true })
        : htmlRetourReponseDemande({ situation: situationReponse, nouvelleDemande: _prepLEEtat.nouvelleDemande, quoi: 'votre CV ou les informations de votre candidature' });
  var masques = attente || (reponse && !assistantChoisi && retourReponseMasqueLesAssistants({ situation: situationReponse, nouvelleDemande: _prepLEEtat.nouvelleDemande }));
  // La barre du haut suit ce que la page montre : sans assistants à l'écran, c'est l'étape « Réponse ».
  var etapeBarre = (assistantChoisi || masques) ? 2 : 1;
  // « Continuer » reste ouvert tant qu'une réponse est gardée (quand un assistant est choisi, ce bouton sert au collage).
  var suiteGardee = reponse && !assistantChoisi && !attente;

  // ----- Bloc A : choix de l'assistant -----
  var blocA = assistantChoisi
    ? '<details class="bloc-depli bd-ok" id="reformulerBlocA"' + (ouvertBlocAssistantChoisi(_prepLEEtat, 'reformulerBlocA') ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">1</span><span class="preparer-titre">Votre assistant</span>' +
      '<span class="pilule-etat pe-ok">' + echapperAttribut(_etatTransitionIA.nomAssistant) + '</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail">Le texte à copier a été préparé pour <strong>' + echapperAttribut(_etatTransitionIA.nomAssistant) + '</strong>.</p>' +
      '<button type="button" id="btnReformulerChangerAssistant" class="btn btn-outline-secondary btn-sm">Choisir un autre assistant</button>' +
      '</div></details>'
    : '<details class="bloc-depli" id="reformulerBlocA"' + (ouvertBlocDepliManuel(_prepLEEtat, 'reformulerBlocA', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">1</span><span class="preparer-titre">Choisissez votre assistant</span>' +
      '<span class="pilule-etat pe-attente">À choisir</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="text-muted small mb-3">Cliquez sur un assistant. L’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet.</p>' +
      htmlChoixAssistantBilanCorps({
        idErreur: 'reformulerErreurChoixIA', attrAssistant: 'data-assistant-reformuler',
        recapContexte: ['cible', 'offre'],
        etapes: ETAPES_DETAIL_CHOIX_IA,
        texteConfidentialite: 'Votre CV a déjà été relu et masqué au moment du dépôt. Rien d’autre n’est transmis avant que vous choisissiez un assistant.'
      }) +
      '</div></details>';

  // ----- Bloc B : collage de la reponse -----
  var blocB = assistantChoisi
    ? '<details class="bloc-depli" id="reformulerBlocB"' + (ouvertBlocDepliManuel(_prepLEEtat, 'reformulerBlocB', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">2</span><span class="preparer-titre">Collez la réponse de l’assistant</span>' +
      '<span class="pilule-etat pe-info">À faire</span></summary>' +
      '<div class="bloc-depli-corps">' +
      // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : voir htmlCollageUniquePage() (js/app.js).
      htmlCollageUniquePage('ReformulerCv') +
      '</div></details>'
    : '<details class="bloc-depli" id="reformulerBlocB">' +
      '<summary><span class="preparer-num">2</span><span class="preparer-titre">Collez la réponse de l’assistant</span>' +
      '<span class="pilule-etat pe-attente">Choisissez d’abord un assistant</span></summary>' +
      '<div class="bloc-depli-corps"><p class="preparer-detail">Ce point se débloque dès que vous avez choisi un assistant ci-dessus.</p></div></details>';

  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
    barreEtapesModule(REFORMULER_CV_NAV_ETAPES, etapeBarre, _reformulerCvOptionsBarre()) + _prepLEBandeRevoirSurEcran('reformuler-cv') +
    htmlTitreEtapeModule('bi-brush', 'Le reformuler et le présenter', 'Préparer', assistantChoisi ? SOUS_TITRE_ECHANGE_ASSISTANT_CHOISI : 'Votre CV part chez l’assistant de votre choix, puis vous revenez coller sa réponse ici. Tout se passe sur cette page.') +
    blocRetour + (masques ? '' : blocA + blocB) +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', suiteGardee ? 'reformuler-cv' : null, suiteGardee ? 'Continuer' : null,
      { onclickPrecedent: '_reformulerCvRetourDepot()', onclickSuivant: suiteGardee ? '_reformulerCvRevenirVerifierDepuisSorties()' : null }) + '</div>';
  brancherRetourReponse({
    nouvelle: function () { _prepLEEtat.nouvelleDemande = true; _reformulerCvRendreEchange(); },
    garder: function () {
      _prepLEEtat.nouvelleDemande = false;
      _etatTransitionIA = null;
      _reformulerCvRendreEchange();
    },
    prendre: function () { _reformulerCvPrendreReponse(_prepLEEtat.attente); },
    ancienne: function () {
      _prepLEEtat.attente = null;
      _prepLEEtat.nouvelleDemande = false;
      _reformulerCvRevenirVerifierDepuisSorties();
    }
  });
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_echange_affiche', { assistantChoisi: assistantChoisi }); }

  // TACHE (Paquet B) : memorise tout clic manuel sur les 2 blocs ci-dessus.
  cablerBlocDepliManuel(_prepLEEtat, 'reformulerBlocA', 'reformulerBlocA');
  cablerBlocDepliManuel(_prepLEEtat, 'reformulerBlocB', 'reformulerBlocB');

  // ----- Cablage bloc A -----
  document.querySelectorAll('[data-assistant-reformuler]').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var assistant = ASSISTANTS_IA.filter(function (a) { return a.id === bouton.dataset.assistantReformuler; })[0];
      if (!assistant) { return; }
      if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_assistant_choisi', { assistant: assistant.id }); }
      // TACHE (retour Denis 2026-09-19, point 1 -- "cette fenetre doit
      // apparaitre partout") : il manquait l'ecran tampon "Avant de
      // continuer vers X" (consignes + Ctrl+V), deja en place ailleurs
      // (Decouverte, Bilan, Un regard sur mon CV) -- ce bloc copiait le
      // prompt directement au clic, sans jamais l'ouvrir. Reutilise
      // ouvrirFenetreAssistantIA() telle quelle (js/app.js) : construction
      // du texte + copie seulement au clic sur "Je comprends, continuer".
      if (typeof ouvrirFenetreAssistantIA !== 'function') { return; }
      ouvrirFenetreAssistantIA({
        nomAssistant: assistant.nom,
        idAssistant: assistant.id,
        urlAssistant: assistant.url,
        construireTexteACopier: function () { _prepLEEtat.empreinteEnvoi = _reformulerCvEmpreinte(); return _reformulerCvComposerPrompt(); },
        onApresValidation: function (urlAssistant, nomAssistant) {
          _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
          _reformulerCvRendreEchange();
        }
      });
    });
  });
  var btnChanger = document.getElementById('btnReformulerChangerAssistant');
  if (btnChanger) {
    btnChanger.addEventListener('click', function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _reformulerCvRendreEchange();
    });
  }

  if (!assistantChoisi) { return; }

  // ----- Cablage bloc B : fenetre unique « Collez la reponse » -----
  // « Coller la reponse » lit et verifie (analyseur pur, rien n'est garde) ; l'enregistrement et le passage a l'ecran « Verifier » ont lieu au clic sur « Continuer » (barre du bas).
  brancherCollageUniquePage({
    suffixe: 'ReformulerCv', idAncre: 'fcRacineReformulerCv', rerendre: _reformulerCvRendreEchange, evenementBloque: 'reformuler_cv_popup_bloque',
    module: {
      libelleSuite: 'Vérifier mon CV',
      quoi: 'L’assistant vous propose <strong>deux versions</strong> de votre CV, avec les mêmes informations : la première reste <strong>au plus près de ce que vous avez écrit</strong>, la seconde est <strong>un peu retravaillée</strong>. Vous choisirez à l’étape suivante.',
      pourquoi: 'Vous comparez deux façons de présenter les mêmes informations et vous gardez celle qui vous convient.',
      verif: 'regardez que rien n’a été inventé et que rien d’important ne manque.'
    },
    verifier: function (texte) {
      var parse = _reformulerCvParserReponse(texte);
      if (!parse.pasUnCv) { return { ok: true }; }
      // Reponse lisible mais « pas un CV » (l'assistant l'a dit) : on l'explique ; sinon l'echec commun de la fenetre suffit.
      if (parse.pasUnCv === REFORMULER_CV_PAS_DE_RESULTAT) { return { ok: false }; }
      return { ok: false, personnalise: {
        texte: '<strong>L’assistant n’a pas reconnu un CV.</strong> Ce qu’il a lu ressemble plutôt à : ' + echapperAttribut(parse.pasUnCv) + '. ' +
          '<strong>Le plus simple : redemandez à l’assistant</strong> (une nouvelle conversation, en recollant le même texte) : ce genre de réponse est souvent un incident isolé, qui ne se reproduit pas au 2ᵉ essai. ' +
          'Si ça persiste, vérifiez que vous avez bien collé la réponse complète de l’assistant, ou recommencez en déposant votre CV.'
      } };
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _reformulerCvRendreEchange();
    },
    onContinuer: function (t) {
      _etatTransitionIA = null;
      // Un texte réécrit à la main n'est jamais remplacé sans accord (consigne 728).
      if (_reformulerCvTexteRetouche()) {
        _prepLEEtat.attente = t;
        _reformulerCvRendreEchange();
        return;
      }
      _reformulerCvPrendreReponse(t);
    }
  });
}

// ---------- Etape 5 : parsing de la reponse + ecran "Verifier" ----------

// TACHE (retour utilisateur 2026-09-16) : reformuler-cv.md renvoie desormais
// du JSON (comme ats.md/regard-recruteur.md/extraction-cv.md), plus une
// prose avec delimiteurs "=== PROPOSITION n ===" et balises [ORIGINE : ...]/
// [PISTE : ...] a re-analyser par heuristique -- l'assistant range lui-meme
// chaque information dans le bon champ, jamais un parseur maison qui devine.
// Reutilise extraireBlocJSONDepuisTexte() (js/app.js, deja eprouvee : fences
// ```json, guillemets typographiques, virgules superflues), jamais une
// reimplementation (LECONS 13). PARSER TOLERANT : un champ manquant ou du
// mauvais type retombe sur une valeur vide, jamais un throw.
// Renvoie :
//   { pasUnCv: '<phrase>' }                          si pasUnCV: true
//   { propositions: [ {struct, piste}, ... ] }        sinon (0 a 2 entrees)
function _reformulerCvStr(v) { return (typeof v === 'string') ? v.trim() : ''; }
function _reformulerCvArr(v) { return Array.isArray(v) ? v : []; }

// Niveau de langue lu dans un CV déposé : « Un peu » se lit mal sur un CV (« niveau un peu ») et devient « notions » ; la majuscule
// d'un mot seul est retirée (« Courant » -> « courant »). Les niveaux A1 à C2 restent tels quels.
function niveauLangueImporte(v) {
  var t = String(v || '').trim();
  if (/^(un (petit )?peu|quelques (mots|notions|bases)|les bases|bases?|notions?)\.?$/i.test(t)) { return 'notions'; }
  return t.replace(/^[A-ZÉ](?=[a-zé])/, function (c) { return c.toLowerCase(); });
}
// Nettoie une proposition brute (JSON.parse direct de la reponse) en
// structure fiable, chaque champ toujours du bon type -- jamais undefined,
// jamais une exception si l'assistant omet ou deforme un champ.
// Retour Denis 2026-09-30 : la reponse de la personne a un « point a verifier » (ex. « sSsT » -> « SST ») remplace
// l'element concerne quand le passage cite correspond EXACTEMENT a un element d'une liste de textes (jamais de
// devinette : sinon la reponse reste dans « informations non classees », comme avant).
var _precisionsPointsAVerifier = [];   // parcours Reformuler : la reponse est relue a chaque affichage, donc gardee ici
var PRECISION_RETIRER = '__retirer__';   // reponse « retirer cet element » (bouton de la fenetre de questions)
var _LISTES_TEXTES_A_PRECISER = ['certifications', 'loisirs', 'logiciels', 'savoirEtre'];
function _precisionNorm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
function remplacerPrecisionDansListes(objet, extrait, valeur, seulementTester) {
  var cle = _precisionNorm(extrait);
  var trouve = false;
  if (!objet || !cle || !valeur) { return false; }
  var conteneurs = [objet];
  if (objet.competences && !Array.isArray(objet.competences) && typeof objet.competences === 'object') { conteneurs.push(objet.competences); }
  conteneurs.forEach(function (c) {
    _LISTES_TEXTES_A_PRECISER.forEach(function (k) {
      if (!Array.isArray(c[k])) { return; }
      if (valeur === PRECISION_RETIRER) {
        c[k] = c[k].filter(function (x) {
          var pareil = typeof x === 'string' && _precisionNorm(x) === cle;
          if (pareil) { trouve = true; }
          return !(pareil && !seulementTester);
        });
        return;
      }
      c[k] = c[k].map(function (x) {
        if (typeof x === 'string' && _precisionNorm(x) === cle) { trouve = true; return seulementTester ? x : valeur; }
        return x;
      });
    });
  });
  return trouve;
}
// Retour Denis 2026-09-30 : l'assistant ne pose pas toujours la question sur un intitule bizarre (« sSsT »). L'application
// la pose elle-meme pour une certification d'un seul mot dont la casse est irreguliere (minuscule collee a une majuscule),
// sauf si un point a verifier existe deja pour elle. Elle ne devine jamais la bonne ecriture.
function pointsCertificationsDouteuses(listesDeCertifications, pointsExistants) {
  var suggerer = (typeof suggestionCertificationConnue === 'function') ? suggestionCertificationConnue
    : (typeof require === 'function' ? require('./certificationsConnues.js').suggestionCertificationConnue : function () { return null; });
  var deja = (pointsExistants || []).map(function (p) { return _precisionNorm(p && p.extrait); });
  var vus = [];
  var points = [];
  (listesDeCertifications || []).forEach(function (liste) {
    (liste || []).forEach(function (c) {
      var t = String(c || '').trim();
      var cle = _precisionNorm(t);
      if (!t || deja.indexOf(cle) !== -1 || vus.indexOf(cle) !== -1) { return; }
      var seul = (/^(.*?)\s*\([^()]*\)\s*$/.exec(t) || [null, t])[1].trim() || t;
      var casseBizarre = /^[A-Za-zÀ-ÿ]{3,8}$/.test(seul) && /[a-zà-ÿ][A-ZÀ-Ý]/.test(seul);
      var suggestion = suggerer(seul);
      if (!casseBizarre && !suggestion) { return; }
      vus.push(cle);
      points.push({
        titre: 'Certification à vérifier', extrait: t, suggestion: suggestion || '',
        question: suggestion
          ? 'Cette certification est écrite « ' + t + ' ». Vouliez-vous dire « ' + suggestion + ' » ? Écrivez son intitulé exact.'
          : 'Cette certification est écrite « ' + t + ' » : quel est son intitulé exact ?'
      });
    });
  });
  return points.slice(0, 3);
}
// Detecteurs partages (data/incoherencesImport.js) : globaux dans le navigateur, require en Node.
function _incoh() {
  if (typeof reclasserRubriquesMalRangees === 'function') {
    return { points: pointsDatesIncoherentes, appliquerDates: appliquerPrecisionCible, certifsExp: pointsCertificationsDansExperience, datesHeritees: retirerDatesHeriteesDesCertifications, anneesCertifs: pointsCertificationsSansAnnee, suggererAnnees: suggererAnneesCertifications, reclasser: reclasserRubriquesMalRangees, qualites: pointsQualitesDouteuses, absentes: pointsQualitesAbsentes };
  }
  if (typeof require === 'function') {
    var m = require('./incoherencesImport.js');
    return { points: m.pointsDatesIncoherentes, appliquerDates: m.appliquerPrecisionCible, certifsExp: m.pointsCertificationsDansExperience, datesHeritees: m.retirerDatesHeriteesDesCertifications, anneesCertifs: m.pointsCertificationsSansAnnee, suggererAnnees: m.suggererAnneesCertifications, reclasser: m.reclasserRubriquesMalRangees, qualites: m.pointsQualitesDouteuses, absentes: m.pointsQualitesAbsentes };
  }
  return { points: function () { return []; }, certifsExp: function () { return []; }, datesHeritees: function () { return []; }, anneesCertifs: function () { return []; }, suggererAnnees: function (p) { return p; }, appliquerDates: function () { return false; }, reclasser: function () { return 0; }, qualites: function () { return []; }, absentes: function () { return []; } };
}
// Questions posees par le code (jamais par l'assistant) sur un import : certifications douteuses + dates incoherentes.
// jeux : [{ certifications: [...], experiences: [...] }]. Au plus 4 questions par import.
function pointsIncoherencesImport(jeux, pointsExistants) {
  var certifs = (jeux || []).map(function (j) { return (j && j.certifications) || []; });
  var qualites = (jeux || []).map(function (j) { return (j && (j.savoirEtre || (j.competences && j.competences.savoirEtre))) || []; });
  var experiences = [];
  (jeux || []).forEach(function (j) { ((j && j.experiences) || []).forEach(function (e) { experiences.push(e); }); });
  // Les dates de formation recopiees sur une certification sont retirees AVANT toute autre lecture (et la question posee).
  var ptsAnnees = _incoh().datesHeritees(jeux, pointsExistants);
  certifs = (jeux || []).map(function (j) { return (j && j.certifications) || []; });
  var pts = ptsAnnees.concat(pointsCertificationsDouteuses(certifs, (pointsExistants || []).concat(ptsAnnees)));
  pts = pts.concat(_incoh().points(experiences, (pointsExistants || []).concat(pts)));
  pts = pts.concat(_incoh().certifsExp(experiences, (pointsExistants || []).concat(pts)));
  pts = pts.concat(_incoh().qualites(qualites, (pointsExistants || []).concat(pts)));
  var premiers = pts.slice(0, 4);
  // Les annees de certification viennent en plus (elles ont leur propre plafond : 6), pour ne pas etre masquees par les autres questions.
  var anneesCert = _incoh().anneesCertifs(jeux, (pointsExistants || []).concat(pts)).slice(0, 6);
  return premiers.concat(pts.slice(4).filter(function (p) { return p.titre === 'Année de certification'; })).concat(anneesCert);
}
// Points « qualite absente du CV » pour le parcours Reformuler : source = texte du CV relu + ce que la personne a saisi dans l'application.
function pointsQualitesAbsentesDuCV(propositions, texteCV, dossierSaisi, pointsExistants) {
  var saisi = dossierSaisi ? [].concat(dossierSaisi.savoirEtreCV || [], dossierSaisi.competencesCV || [], dossierSaisi.informationsNonClassees || [], dossierSaisi.loisirs || []).join(' ') : '';
  var listes = (propositions || []).map(function (pr) { return (pr && pr.struct && pr.struct.savoirEtre) || []; });
  return _incoh().absentes(listes, String(texteCV || '') + ' ' + saisi, pointsExistants);
}
function appliquerPrecisionsMemorisees(objet) {
  (_precisionsPointsAVerifier || []).forEach(function (pr) {
    if (pr.cible) { _incoh().appliquerDates(objet, pr.cible, pr.valeur); } else { remplacerPrecisionDansListes(objet, pr.extrait, pr.valeur); }
  });
  return objet;
}
// Retour Denis 2026-09-30 : les qualites (savoir-etre) lues dans le CV doivent finir dans « Vos competences »,
// comme celles que le CV affichera. Deux sources : le champ `savoirEtre` (prompt) et, pour une reponse plus
// ancienne, une ligne « Competences comportementales : a, b, c » rangee dans informationsComplementaires.
function _reformulerCvSavoirEtreEtReste(p) {
  var trouves = _reformulerCvArr(p.savoirEtre).map(_reformulerCvStr).filter(Boolean);
  var restes = [];
  _reformulerCvArr(p.informationsComplementaires).map(_reformulerCvStr).filter(Boolean).forEach(function (ligne) {
    var m = /^(?:comp[ée]tences?\s+comportementales?|savoir[- ]?[êe]tre|qualit[ée]s(?:\s+personnelles)?)\s*:\s*(.+)$/i.exec(ligne);
    if (!m) { restes.push(ligne); return; }
    m[1].replace(/[.\s]+$/, '').split(/\s*[,;]\s*/).forEach(function (q) {
      q = q.trim();
      if (q) { trouves.push(q); }
    });
  });
  var vus = [];
  var savoirEtre = trouves.map(function (q) { return q.charAt(0).toUpperCase() + q.slice(1); }).filter(function (q) {
    var c = _reformulerCvNorm(q);
    if (vus.indexOf(c) !== -1) { return false; }
    vus.push(c);
    return true;
  });
  return { savoirEtre: savoirEtre, restes: restes };
}
function _reformulerCvFinExperience(debut, finBrute, enCoursDuTitre) {
  var f = (typeof dateFinImportee === 'function') ? dateFinImportee : ((typeof require === 'function') ? require('../modules/cv-core/dates.js').dateFinImportee : null);
  return f ? f(debut, finBrute, enCoursDuTitre) : finBrute;
}
// « Été 2017 », « sept. 2023 » : la date est ramenée à « 2017 », « 2023-09 ». Sans cela le CV écrivait « Été » et rangeait l'emploi en tête,
// comme s'il était toujours occupé (26/12/2026). Une date illisible reste telle quelle.
function _reformulerCvDate(v) {
  var f = (typeof normaliserDateImport === 'function') ? normaliserDateImport : ((typeof require === 'function') ? require('../modules/cv-core/dates.js').normaliserDateImport : null);
  // Deux années dans le même champ : on ne tranche pas, la valeur reste entière.
  if (!v || !f || (String(v).match(/(19|20)\d{2}/g) || []).length > 1) { return v; }
  return f(v) || v;
}
function _reformulerCvNettoyerStruct(p) {
  p = p || {};
  var _se = _reformulerCvSavoirEtreEtReste(p);
  var _struct = {
    titre: _reformulerCvStr(p.titre),
    accroche: _reformulerCvStr(p.accroche),
    accrocheInventee: !!p.accrocheInventee,
    experiences: _reformulerCvArr(p.experiences).map(function (e) {
      e = e || {};
      var _sd = _reformulerCvSansDatesDuTitre(_reformulerCvStr(e.poste), e);
      var _debut = _reformulerCvDate(_sd.dateDebut || _reformulerCvStr(e.dateDebut));
      return {
        poste: _sd.poste, entreprise: _reformulerCvStr(e.entreprise), lieu: _reformulerCvStr(e.lieu),
        // Annee seule : « cette annee-la », jamais « jusqu'a aujourd'hui » (retour Denis 2026-10-01, voir dateFinImportee, cv-core/dates.js)
        dateDebut: _debut, dateFin: _reformulerCvDate(_reformulerCvFinExperience(_debut, _reformulerCvStr(e.dateFin) || _sd.dateFin, _sd.enCours)),
        missions: _reformulerCvArr(e.missions).map(_reformulerCvStr).filter(Boolean).filter(function (m, i, tab) {
          // une mission recopiee deux fois par l'assistant n'apparait qu'une fois (retour Denis 2026-09-30)
          return tab.findIndex(function (x) { return _precisionNorm(x) === _precisionNorm(m); }) === i;
        })
      };
    }).filter(function (e) { return e.poste || e.missions.length; }),
    formations: _reformulerCvArr(p.formations).map(function (f) {
      f = f || {};
      return { niveau: _reformulerCvStr(f.niveau), intitule: _reformulerCvStr(f.intitule), annee: _reformulerCvStr(f.annee), etablissement: _reformulerCvStr(f.etablissement), lieu: _reformulerCvStr(f.lieu) };
    }).filter(function (f) { return f.intitule; }),
    competences: _reformulerCvArr(p.competences).map(function (c) {
      c = c || {};
      return { intitule: _reformulerCvStr(c.intitule), origine: _reformulerCvStr(c.origine) };
    }).filter(function (c) { return c.intitule; }),
    langues: _reformulerCvArr(p.langues).map(function (l) {
      l = l || {};
      return { langue: _reformulerCvStr(l.langue), niveau: niveauLangueImporte(_reformulerCvStr(l.niveau)) };
    }).filter(function (l) { return l.langue; }),
    loisirs: _reformulerCvArr(p.loisirs).map(_reformulerCvStr).filter(Boolean),
    certifications: _reformulerCvArr(p.certifications).map(_reformulerCvStr).filter(Boolean),
    logiciels: _reformulerCvArr(p.logiciels).map(_reformulerCvStr).filter(Boolean),
    savoirEtre: _se.savoirEtre,
    // Savoirs (connaissances) PROPOSES par l'assistant (retour Denis 2026-09-30, C3 : « Vos savoirs » restait vide) : 6 au plus, sans doublon
    // avec les competences, les qualites ou les logiciels de la meme proposition ; la personne les garde ou les retire dans « Vos competences ».
    savoirs: _reformulerCvArr(p.savoirs).map(_reformulerCvStr).filter(Boolean).filter(function (s, i, tab) {
      var n = _precisionNorm(s);
      var dejaAilleurs = [].concat(_reformulerCvArr(p.competences).map(function (c) { return _reformulerCvStr(c && c.intitule); }), _se.savoirEtre, _reformulerCvArr(p.logiciels).map(_reformulerCvStr))
        .some(function (x) { return _precisionNorm(x) === n; });
      return !dejaAilleurs && tab.findIndex(function (x) { return _precisionNorm(x) === n; }) === i;
    }).slice(0, 6),
    informationsComplementaires: _se.restes
  };
  // Experiences et formations toujours du plus recent au plus ancien, jamais melangees (regle de Denis 2026-09-30).
  var _dates = (typeof trierDuPlusRecent === 'function') ? { tri: trierDuPlusRecent, exp: cleChronologiqueExperience, form: cleChronologiqueFormation }
    : ((typeof require === 'function') ? (function () { var d = require('../modules/cv-core/dates.js'); return { tri: d.trierDuPlusRecent, exp: d.cleChronologiqueExperience, form: d.cleChronologiqueFormation }; })() : null);
  if (_dates) { _struct.experiences = _dates.tri(_struct.experiences, _dates.exp); _struct.formations = _dates.tri(_struct.formations, _dates.form); }
  _incoh().reclasser(_struct);
  return appliquerPrecisionsMemorisees(_struct);
}
// TACHE (retour utilisateur 2026-09-16, "il faut imperativement que cette
// information [le permis] soit captee" + identite acceptee si la personne
// choisit de la transmettre) : identite/permis sont des informations de LA
// PERSONNE, pas d'une proposition de reformulation -- un seul jeu au niveau
// racine de la reponse (jamais duplique par proposition). Meme forme que
// SPECIFICATION_IMPORT (js/app.js, categories 'identite'/'permis') pour
// rejoindre exactement les memes champs de dossier.identite/dossier.permis
// que le parcours "Mettre a jour mon CV" -- une seule source de verite pour
// ces 2 structures dans toute l'application.
function _reformulerCvNettoyerIdentite(id) {
  id = id || {};
  return {
    civilite: _reformulerCvStr(id.civilite), nom: _reformulerCvStr(id.nom), prenom: _reformulerCvStr(id.prenom),
    telephone: _reformulerCvStr(id.telephone), email: _reformulerCvStr(id.email), adresse: _reformulerCvStr(id.adresse),
    codePostal: _reformulerCvStr(id.codePostal), ville: _reformulerCvStr(id.ville)
  };
}
function _reformulerCvNettoyerPermis(p) {
  p = p || {};
  return {
    possede: (p.possede === true || p.possede === false) ? p.possede : null,
    categories: _reformulerCvArr(p.categories).map(_reformulerCvStr).filter(Boolean),
    vehicule: (p.vehicule === true || p.vehicule === false) ? p.vehicule : null
  };
}
// deps.extraireJSON : (texte) -> objet|null. Meme patron que parserResultatAts()
// (modules/ats/resultatParser.js) : par defaut extraireBlocJSONDepuisTexte()
// (global navigateur) ; en Node, l'appelant l'injecte (cette fonction ne
// depend jamais du DOM elle-meme, seul extraireBlocJSONDepuisTexte le fait
// via echapperAttribut ailleurs dans js/app.js -- jamais charge en Node).
var REFORMULER_CV_PAS_DE_RESULTAT = 'La réponse reçue ne contient pas de résultat exploitable.';
function _reformulerCvParserReponse(brut, deps) {
  deps = deps || {};
  var extraireJSON = deps.extraireJSON || (typeof extraireBlocJSONDepuisTexte === 'function' ? extraireBlocJSONDepuisTexte : null);
  var donnees = null;
  if (extraireJSON) { try { donnees = extraireJSON(brut); } catch (e) { donnees = null; } }
  if (!donnees || typeof donnees !== 'object' || Array.isArray(donnees)) {
    return { pasUnCv: REFORMULER_CV_PAS_DE_RESULTAT };
  }
  if (donnees.pasUnCV) {
    return { pasUnCv: _reformulerCvStr(donnees.message) || 'Le texte reçu ne ressemble pas à un CV.' };
  }
  var propositions = _reformulerCvArr(donnees.propositions).slice(0, 2).map(function (p) {
    return { struct: _reformulerCvNettoyerStruct(p), piste: _reformulerCvStr(p && p.piste) };
  });
  // TACHE (chantier OCR, etape 4/5) : pointsAVerifier, exception etroite du
  // prompt reformuler-cv.md (voir ce fichier) -- meme forme que extraction-cv.md,
  // reste pur/sans DOM ici comme le reste de cette fonction (_reformulerCvStr,
  // jamais normaliserTexteIA qui n'existe pas cote Node).
  var pointsAVerifier = _reformulerCvArr(donnees.pointsAVerifier).map(function (p) {
    return {
      titre: _reformulerCvStr(p && p.titre),
      extrait: _reformulerCvStr(p && p.extrait),
      question: _reformulerCvStr(p && p.question),
      suggestion: _reformulerCvStr(p && p.suggestion)
    };
  }).filter(function (p) { return p.question; });
  pointsAVerifier = pointsAVerifier.concat(pointsIncoherencesImport(propositions.map(function (pr) { return pr.struct; }), pointsAVerifier));
  // Lien « certification rangee sous telle formation » donne par l'assistant (sert seulement a proposer des annees, jamais a modifier le CV).
  var rattachements = _reformulerCvArr(donnees.rattachements).map(function (r) {
    return { certification: _reformulerCvStr(r && r.certification), formation: _reformulerCvStr(r && r.formation) };
  }).filter(function (r) { return r.certification && r.formation; });
  return {
    propositions: propositions,
    identite: _reformulerCvNettoyerIdentite(donnees.identite),
    permis: _reformulerCvNettoyerPermis(donnees.permis),
    pointsAVerifier: pointsAVerifier,
    rattachements: rattachements
  };
}

// Rend une proposition (struct nettoyee ci-dessus) en HTML : chaque rubrique
// deja identifiee par l'assistant (jamais devinee par une heuristique sur le
// texte) -> <h3> + <ul>. "origine"/"accrocheInventee" -> annotation grise
// visible, meme rendu que les anciennes balises [ORIGINE : ...].
function _reformulerCvRenduCorpsProposition(struct) {
  struct = struct || {};
  var html = '';
  if (struct.titre) { html += '<p class="reformuler-titre-cv"><strong>' + echapperAttribut(struct.titre) + '</strong></p>'; }
  if (struct.accroche) {
    html += '<h3 class="reformuler-rubrique">Profil</h3><p class="reformuler-ligne">' + echapperAttribut(struct.accroche) +
      (struct.accrocheInventee ? ' <span class="reformuler-origine">(accroche proposée à partir de votre CV, à vérifier)</span>' : '') + '</p>';
  }
  if (struct.experiences.length) {
    html += '<h3 class="reformuler-rubrique">Expériences professionnelles</h3>';
    struct.experiences.forEach(function (e) {
      var entete = [e.poste, e.entreprise].filter(Boolean).join(' - ');
      var lisible = function (d) { return (typeof formaterDateCourte === 'function' && /^\d{4}-\d{2}$/.test(d)) ? formaterDateCourte(d) : d; };
      var dates = !e.dateDebut ? lisible(e.dateFin || '') : (e.dateFin === e.dateDebut ? lisible(e.dateDebut) : lisible(e.dateDebut) + ' - ' + (lisible(e.dateFin) || 'aujourd’hui'));
      if (entete || dates) {
        html += '<p class="reformuler-ligne"><strong>' + echapperAttribut(entete) + '</strong>' +
          (dates ? ' <span class="reformuler-origine">(' + echapperAttribut(dates) + ')</span>' : '') + '</p>';
      }
      if (e.missions.length) { html += '<ul class="reformuler-liste">' + e.missions.map(function (m) { return '<li>' + echapperAttribut(m) + '</li>'; }).join('') + '</ul>'; }
    });
  }
  if (struct.formations.length) {
    html += '<h3 class="reformuler-rubrique">Formation</h3><ul class="reformuler-liste">' +
      struct.formations.map(function (f) { return '<li>' + echapperAttribut([f.intitule, f.annee].filter(Boolean).join(' - ')) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.competences.length) {
    html += '<h3 class="reformuler-rubrique">Compétences</h3><ul class="reformuler-liste">' +
      struct.competences.map(function (c) {
        return '<li>' + echapperAttribut(c.intitule) + (_reformulerCvIntituleChange(c) ? ' <span class="reformuler-origine">(d’origine : ' + echapperAttribut(c.origine) + ')</span>' : '') + '</li>';
      }).join('') + '</ul>';
  }
  if (struct.langues.length) {
    html += '<h3 class="reformuler-rubrique">Langues</h3><ul class="reformuler-liste">' +
      struct.langues.map(function (l) { return '<li>' + echapperAttribut([l.langue, l.niveau].filter(Boolean).join(' - ')) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.certifications.length) {
    html += '<h3 class="reformuler-rubrique">Certifications</h3><ul class="reformuler-liste">' +
      struct.certifications.map(function (c) { return '<li>' + echapperAttribut(c) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.logiciels.length) {
    html += '<h3 class="reformuler-rubrique">Logiciels et outils</h3><ul class="reformuler-liste">' +
      struct.logiciels.map(function (l) { return '<li>' + echapperAttribut(l) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.loisirs.length) {
    html += '<h3 class="reformuler-rubrique">Centres d’intérêt</h3><ul class="reformuler-liste">' +
      struct.loisirs.map(function (l) { return '<li>' + echapperAttribut(l) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.savoirEtre && struct.savoirEtre.length) {
    html += '<h3 class="reformuler-rubrique">Compétences comportementales</h3><ul class="reformuler-liste">' +
      struct.savoirEtre.map(function (q) { return '<li>' + echapperAttribut(q) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.savoirs && struct.savoirs.length) {
    html += '<h3 class="reformuler-rubrique">Savoirs proposés</h3><p class="preparer-detail" style="margin:0 0 .3rem;">Des connaissances que votre CV laisse voir. Vous pourrez en retirer dans « Vos compétences ».</p><ul class="reformuler-liste">' +
      struct.savoirs.map(function (s) { return '<li>' + echapperAttribut(s) + '</li>'; }).join('') + '</ul>';
  }
  if (struct.informationsComplementaires.length) {
    html += '<h3 class="reformuler-rubrique">Informations complémentaires</h3><ul class="reformuler-liste">' +
      struct.informationsComplementaires.map(function (i) { return '<li>' + echapperAttribut(i) + '</li>'; }).join('') + '</ul>';
  }
  return html;
}

// L'intitulé d'origine n'est signalé que s'il est vraiment différent : l'assistant le recopie souvent à l'identique (19/12/2026).
function _reformulerCvIntituleChange(c) {
  var net = function (t) { return _precisionNorm(t).replace(/’/g, "'").replace(/[.;]+$/, ''); };
  return !!(c && c.origine) && net(c.origine) !== net(c.intitule);
}

// "Ce qui a change", calcule directement depuis la structure (plus besoin de
// re-analyser du texte pour compter les rubriques/[ORIGINE : ...]).
function _reformulerCvResumeChangements(struct) {
  struct = struct || {};
  var nbOrigine = (struct.competences || []).filter(_reformulerCvIntituleChange).length;
  var lignes = [];
  if (nbOrigine) { lignes.push(nbOrigine + ' intitulé(s) de compétence rapproché(s) du vocabulaire du poste (l’intitulé d’origine reste affiché entre parenthèses).'); }
  lignes.push('Formulations retravaillées : verbes d’action, phrases plus courtes.');
  lignes.push('Le fond n’a pas changé : mêmes expériences, mêmes dates, mêmes diplômes.');
  return lignes;
}

// Texte final "propre" d'une proposition, pour "Récupérer le texte de mon
// CV" et la zone d'edition libre de l'etape 5b -- serialise la structure en
// texte lisible (rubriques en majuscules, puces "-"). Sens UNIQUE
// (structure -> texte, jamais reanalyse ensuite) : contrairement a l'ancien
// format prose, ce texte n'a plus besoin d'etre reinterprete, la structure
// fiable existe deja a cote (voir _reformulerCvVersModele()).
function _reformulerCvTexteFinalProposition(struct) {
  struct = struct || {};
  // TACHE : defensif meme si l'appelant reel passe toujours un struct deja
  // nettoye par _reformulerCvNettoyerStruct() (chaque champ liste garanti
  // present) -- _reformulerCvArr() retombe sur [] pour tout champ absent ou
  // mal type, jamais une exception.
  var experiences = _reformulerCvArr(struct.experiences);
  var formations = _reformulerCvArr(struct.formations);
  var competences = _reformulerCvArr(struct.competences);
  var langues = _reformulerCvArr(struct.langues);
  var certifications = _reformulerCvArr(struct.certifications);
  var logiciels = _reformulerCvArr(struct.logiciels);
  var loisirs = _reformulerCvArr(struct.loisirs);
  var informationsComplementaires = _reformulerCvArr(struct.informationsComplementaires);
  var lignes = [];
  if (struct.titre) { lignes.push(struct.titre); lignes.push(''); }
  if (struct.accroche) { lignes.push('PROFIL'); lignes.push(struct.accroche); lignes.push(''); }
  if (experiences.length) {
    lignes.push('EXPÉRIENCES PROFESSIONNELLES');
    experiences.forEach(function (e) {
      e = e || {};
      var entete = [e.poste, e.entreprise].filter(Boolean).join(' - ');
      // Sans aucune date, rien n'est écrit (jamais « Aujourd’hui » : un bénévolat sans date ne devient pas un engagement en cours) ; une seule année s'écrit une fois.
      var dates = !e.dateDebut ? (e.dateFin || '') : (e.dateFin === e.dateDebut ? e.dateDebut : e.dateDebut + ' - ' + (e.dateFin || 'Aujourd’hui'));
      if (entete || dates) { lignes.push(entete + (dates ? ' (' + dates + ')' : '')); }
      _reformulerCvArr(e.missions).forEach(function (m) { lignes.push('- ' + m); });
      lignes.push('');
    });
  }
  if (formations.length) {
    lignes.push('FORMATION');
    formations.forEach(function (f) { f = f || {}; lignes.push([f.intitule, f.annee].filter(Boolean).join(' - ')); });
    lignes.push('');
  }
  if (competences.length) {
    lignes.push('COMPÉTENCES');
    competences.forEach(function (c) { lignes.push('- ' + (c && c.intitule)); });
    lignes.push('');
  }
  if (langues.length) {
    lignes.push('LANGUES');
    langues.forEach(function (l) { l = l || {}; lignes.push([l.langue, l.niveau].filter(Boolean).join(' - ')); });
    lignes.push('');
  }
  if (certifications.length) {
    lignes.push('CERTIFICATIONS');
    certifications.forEach(function (c) { lignes.push('- ' + c); });
    lignes.push('');
  }
  if (logiciels.length) {
    lignes.push('LOGICIELS ET OUTILS');
    logiciels.forEach(function (l) { lignes.push('- ' + l); });
    lignes.push('');
  }
  if (loisirs.length) {
    lignes.push('CENTRES D’INTÉRÊT');
    loisirs.forEach(function (l) { lignes.push('- ' + l); });
    lignes.push('');
  }
  if (struct.savoirEtre && struct.savoirEtre.length) {
    lignes.push('COMPÉTENCES COMPORTEMENTALES');
    struct.savoirEtre.forEach(function (q) { lignes.push('- ' + q); });
    lignes.push('');
  }
  if (struct.savoirs && struct.savoirs.length) {
    lignes.push('SAVOIRS (CONNAISSANCES)');
    struct.savoirs.forEach(function (s) { lignes.push('- ' + s); });
    lignes.push('');
  }
  if (informationsComplementaires.length) {
    lignes.push('INFORMATIONS COMPLÉMENTAIRES');
    informationsComplementaires.forEach(function (i) { lignes.push('- ' + i); });
    lignes.push('');
  }
  return lignes.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------- « Quelques passages a preciser » EN PAGE (point 15, 01/11/2026) : composant partage modules/passages-a-preciser/, cle 'reformuler' ----------
// Mode « rejoue » : le bloc garde les reponses, on les recopie dans _precisionsPointsAVerifier que _reformulerCvNettoyerStruct rejoue a chaque lecture de la reponse de l'assistant.
// Changer une reponse = relire la reponse et remettre a jour les versions affichees (_reformulerCvRafraichirVerifier, posee par l'ecran « Verifier » en cours).
var _reformulerCvRafraichirVerifier = null;
function _reformulerCvPoserPassages(points) {
  if (typeof passagesCreerEtat !== 'function') { return; }
  passagesPoserPourPage('reformuler', passagesCreerEtat(points, { rejoue: true, marqueurRetirer: PRECISION_RETIRER }), function () {
    _reformulerCvMemoDepuisPassages();
    if (typeof _reformulerCvRafraichirVerifier === 'function') { _reformulerCvRafraichirVerifier(); }
  });
}
function _reformulerCvMemoDepuisPassages() {
  var e = (typeof passagesEtatDePage === 'function') ? passagesEtatDePage('reformuler') : null;
  if (!e) { return; }
  _precisionsPointsAVerifier = [];
  e.points.forEach(function (p, i) {
    var r = e.reponses[i];
    if ((r.statut === 'repondu' || r.statut === 'retire') && r.valeur) { _precisionsPointsAVerifier.push({ extrait: p.extrait, valeur: r.valeur, cible: p.cible }); }
  });
}
// Page validee (« C'est bon, passer a la mise en forme ») : les reponses qui n'ont rien remplace dans la reponse de l'assistant vont dans les informations non classees (comme avec l'ancienne fenetre), le bloc est retire.
function _reformulerCvValiderPassages() {
  var e = (typeof passagesEtatDePage === 'function') ? passagesEtatDePage('reformuler') : null;
  if (!e) { return; }
  var memo = _precisionsPointsAVerifier, props = [];
  _precisionsPointsAVerifier = [];   // lecture sans aucune correction : c'est sur le texte d'origine qu'on voit si une reponse a remplace quelque chose
  try { props = _reformulerCvParserReponse((_prepLEEtat && _prepLEEtat.reponseAssistant) || '').propositions || []; } finally { _precisionsPointsAVerifier = memo; }
  var sansEffet = passagesAppliquerSurObjet(e, null, function (extrait, valeur, point) {
    var cible = point && point.cible;
    return props.some(function (pr) { return cible ? _incoh().appliquerDates(pr.struct, cible, valeur) : remplacerPrecisionDansListes(pr.struct, extrait, valeur, true); });
  });
  if (sansEffet.length && typeof dossier !== 'undefined') { dossier.informationsNonClassees = (dossier.informationsNonClassees || []).concat(sansEffet); }
  passagesRetirerDePage();
}
// Ecran « Verifier » (5a choix des 2 versions, 5b verification)
function _reformulerCvRendreVerifier() {
  var brut = (_prepLEEtat && _prepLEEtat.reponseAssistant) || '';
  var parse = _reformulerCvParserReponse(brut);

  // TACHE (chantier OCR, etape 5) : ecran de clarification, UNE seule fois
  // par reponse collee (clarificationOcrTraitee remis a false a chaque
  // nouveau collage, voir plus haut) -- se re-appelle elle-meme une fois
  // ferme, pour reprendre le rendu normal juste en dessous.
  if (!parse.pasUnCv && !_prepLEEtat.clarificationOcrTraitee) {
    // Qualites renvoyees par l'assistant mais absentes du CV : question « les retirer ? » (retour Denis 2026-09-30).
    parse.pointsAVerifier = (parse.pointsAVerifier || []).concat(pointsQualitesAbsentesDuCV(parse.propositions, _prepLEEtat.cvTexte, (typeof dossier !== 'undefined' ? dossier : null), parse.pointsAVerifier));
    // Annee(s) proposee(s) pour une certification rangee sous une formation dans le CV (retour Denis 2026-09-30) : boutons, jamais d'annee imposee.
    _incoh().suggererAnnees(parse.pointsAVerifier, (parse.propositions || []).map(function (pr) { return pr.struct; }), _prepLEEtat.cvTexte, parse.rattachements);
  }
  if (!parse.pasUnCv && !_prepLEEtat.clarificationOcrTraitee && parse.pointsAVerifier && parse.pointsAVerifier.length) {
    // Plus de fenetre : les questions sont posees dans un bloc en haut de cet ecran (comme les autres modules), une seule fois par reponse collee.
    _prepLEEtat.clarificationOcrTraitee = true;
    _reformulerCvPoserPassages(parse.pointsAVerifier);
  }

  // Cas "ce n'est pas un CV" : message clair, aucun CV fabrique.
  if (parse.pasUnCv) {
    app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
      barreEtapesModule(REFORMULER_CV_NAV_ETAPES, 3, _reformulerCvOptionsBarre()) +
      htmlTitreEtapeModule('bi-brush', 'Le reformuler et le présenter', 'Vérifier la réponse de l’assistant') +
      '<div class="reformuler-encart reformuler-encart-alerte">' +
      '<strong>L’assistant n’a pas reconnu un CV.</strong> Ce qu’il a lu ressemble plutôt à : ' +
      echapperAttribut(parse.pasUnCv) + '.<br>' +
      // TACHE (retour utilisateur 2026-09-16, verifie en direct sur ChatGPT :
      // le MEME texte, redemande a l'identique, a fonctionne au 2e essai) :
      // ce refus est souvent un incident isole de l'assistant sur un texte
      // long, pas un vrai probleme du CV ou de la copie -- le premier
      // reflexe est donc de redemander, avant de faire douter la personne
      // de son propre CV.
      '<strong>Le plus simple : redemandez à l’assistant</strong> (une nouvelle conversation, en recollant le même texte) - ce genre de réponse est souvent un incident isolé, qui ne se reproduit pas au 2ᵉ essai.<br>' +
      'Si ça persiste, revenez à l’étape précédente et vérifiez que vous avez bien collé ' +
      'la réponse complète de l’assistant, ou recommencez en déposant votre CV.' +
      '</div>' +
      '<div class="text-center"><button type="button" id="btnReformulerRetourEchange" class="btn btn-primary">&#8592; Revenir à l’étape précédente</button></div>' +
      '</div>' +
      '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_reformulerCvRetourEchange()' }) + '</div>';
    var bp = document.getElementById('btnReformulerRetourEchange');
    if (bp) { bp.addEventListener('click', _reformulerCvRetourEchange); }
    if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_verifier_pas_un_cv'); }
    return;
  }

  var props = parse.propositions || [];
  var choix = (_prepLEEtat && typeof _prepLEEtat.propositionChoisie === 'number') ? _prepLEEtat.propositionChoisie : null;
  if (choix !== null && !props[choix]) { choix = null; }

  // ----- 5a : choix entre les deux versions -----
  if (choix === null) {
    var cartes = props.map(function (p, i) {
      var renduHtml = _reformulerCvRenduCorpsProposition(p.struct);
      var titreCarte = (i === 0) ? 'La plus proche de votre CV' : 'Notre version recommandée';
      return '<div class="reformuler-carte-choix">' +
        '<h3>' + (i === 0 ? '&#128204; ' : '&#11088; ') + titreCarte + '</h3>' +
        (p.piste ? '<p class="reformuler-piste">' + echapperAttribut(p.piste) + '</p>' : '') +
        // Ce qui se passe ensuite selon la version (retour Denis 28/10/2026) : la 1 part directement vers le modele, la 2 propose ensuite de la garder ou de la developper avec les appuis.
        '<p class="reformuler-suite">' + ((i === 0)
          ? '<strong>Vous partez directement avec celle-ci.</strong>C’est ce que nous avons récupéré de votre CV, présenté plus clairement. Ensuite, vous choisissez votre modèle pour l’imprimer.'
          : '<strong>Un peu plus travaillée.</strong>Si vous la choisissez, nous vous proposerons ensuite deux choix : la garder telle quelle, ou la développer davantage avec vos appuis.') + '</p>' +
        '<div class="reformuler-apercu" id="reformulerApercu' + i + '">' + renduHtml + '</div>' +
        '<div class="text-center mt-2">' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-reformuler-deplier="' + i + '">&#9660; Déplier pour tout lire</button> ' +
        '<button type="button" class="btn btn-primary" data-reformuler-choisir="' + i + '">Choisir celle-ci &#8594;</button>' +
        '</div></div>';
    }).join('');

    var alerteIncomplet = (props.length < 2)
      ? '<div class="reformuler-encart reformuler-encart-alerte"><strong>Il manque une version.</strong> L’assistant devait en renvoyer deux (la plus proche de votre CV et la version recommandée), mais la réponse collée n’en contient qu’une. ' +
        'Vous n’avez peut-être copié qu’une partie de sa réponse : revenez à l’étape précédente et recollez-la en entier.</div>'
      : '';

    app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
      barreEtapesModule(REFORMULER_CV_NAV_ETAPES, 3, _reformulerCvOptionsBarre()) + _prepLEBandeRevoirSurEcran('reformuler-cv') +
    htmlRetourReponseResultat(_reformulerCvSituation(), '_reformulerCvNouvelle()') +
      htmlTitreEtapeModule('bi-brush', 'Le reformuler et le présenter', 'Choisir une version', 'Le fond est le même dans les deux : mêmes expériences, mêmes dates, mêmes diplômes. ' +
      'Seules la formulation et la mise en ordre changent.') +
      (typeof htmlBlocPassagesDePage === 'function' ? htmlBlocPassagesDePage('reformuler') : '') +
      alerteIncomplet +
      '<div class="text-center mb-3"><button type="button" id="btnReformulerVoirOriginal" class="btn btn-outline-secondary btn-sm">&#128196; Voir mon CV d’origine</button></div>' +
      '<div id="reformulerZoneOriginal" hidden class="reformuler-encart"><strong>Votre CV d’origine :</strong>' +
      '<pre class="reformuler-original">' + echapperAttribut((_prepLEEtat && _prepLEEtat.cvTexte) || '') + '</pre></div>' +
      '<div class="reformuler-cartes-choix">' + cartes + '</div>' +
      '</div>' +
      '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_reformulerCvRetourEchange()' }) + '</div>';

    if (typeof brancherBlocPassagesDePage === 'function') { brancherBlocPassagesDePage('reformuler'); }
    // Une reponse du bloc : on relit la reponse de l'assistant (corrections rejouees) et on remet a jour les deux versions affichees.
    _reformulerCvRafraichirVerifier = function () {
      parse = _reformulerCvParserReponse(brut);
      props = parse.propositions || [];
      props.forEach(function (p, i) { var ap = document.getElementById('reformulerApercu' + i); if (ap) { ap.innerHTML = _reformulerCvRenduCorpsProposition(p.struct); } });
    };
    var btnOrig = document.getElementById('btnReformulerVoirOriginal');
    if (btnOrig) {
      btnOrig.addEventListener('click', function () {
        var z = document.getElementById('reformulerZoneOriginal');
        if (z) { z.hidden = !z.hidden; }
      });
    }
    document.querySelectorAll('[data-reformuler-deplier]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ap = document.getElementById('reformulerApercu' + b.dataset.reformulerDeplier);
        if (ap) { ap.classList.toggle('reformuler-apercu-ouvert'); b.textContent = ap.classList.contains('reformuler-apercu-ouvert') ? '▲ Réduire' : '▼ Déplier pour tout lire'; }
      });
    });
    document.querySelectorAll('[data-reformuler-choisir]').forEach(function (b) {
      b.addEventListener('click', function () { _reformulerCvChoisirProposition(parseInt(b.dataset.reformulerChoisir, 10)); });
    });
    if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_verifier_choix_affiche', { nbPropositions: props.length }); }
    return;
  }

  // ----- 5b : verification de la version retenue -----
  var propChoisie = props[choix];
  var rendu5bHtml = _reformulerCvRenduCorpsProposition(propChoisie.struct);
  var resume = _reformulerCvResumeChangements(propChoisie.struct);
  var texteFinalCourant = function () {
    return (_prepLEEtat.texteFinalEdite != null)
      ? _prepLEEtat.texteFinalEdite
      : _reformulerCvTexteFinalProposition(propChoisie.struct);
  };

  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
    barreEtapesModule(REFORMULER_CV_NAV_ETAPES, 3, _reformulerCvOptionsBarre()) + _prepLEBandeRevoirSurEcran('reformuler-cv') +
    htmlRetourReponseResultat(_reformulerCvSituation(), '_reformulerCvNouvelle()') +
    htmlTitreEtapeModule('bi-brush', 'Le reformuler et le présenter', 'Vérifier la version reformulée', 'Vous avez choisi « ' + (choix === 0 ? 'la plus proche de votre CV' : 'notre version recommandée') + ' ». ' +
    'Le fond n’a pas changé. Vous pouvez tout modifier ici.') +
    (typeof htmlBlocPassagesDePage === 'function' ? htmlBlocPassagesDePage('reformuler') : '') +
    '<div class="reformuler-encart reformuler-encart-resume"><strong>Ce qui a changé</strong><ul>' +
    resume.map(function (l) { return '<li>' + echapperAttribut(l) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="text-center mb-2">' +
    '<button type="button" id="btnReformulerRevoirChoix" class="btn btn-outline-secondary btn-sm">&#8592; Revenir au choix des deux versions</button> ' +
    '<button type="button" id="btnReformulerModifierTexte" class="btn btn-outline-secondary btn-sm">&#9998; Modifier le texte</button>' +
    '</div>' +
    '<div id="reformulerZoneRendu" class="reformuler-cv-rendu">' + rendu5bHtml + '</div>' +
    '<div id="reformulerZoneEdition" hidden><textarea id="reformulerTexteEdition" class="form-control reformuler-textarea" rows="18">' +
    echapperAttribut(texteFinalCourant()) +
    '</textarea><p class="preparer-detail">Vous modifiez librement. En repassant à l’affichage normal, votre texte est conservé tel quel.</p></div>' +
    '<div class="text-center mt-3" data-barre-bas-zone>' +
    '<button type="button" id="btnReformulerVersSorties" class="btn btn-primary btn-lg" data-barre-bas="1">C’est bon, passer à la mise en forme &#8594;</button>' +
    '</div>' +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_reformulerCvRevenirAuChoix()' }) + '</div>';

  if (typeof brancherBlocPassagesDePage === 'function') { brancherBlocPassagesDePage('reformuler'); }
  var btnRevoir = document.getElementById('btnReformulerRevoirChoix');
  if (btnRevoir) { btnRevoir.addEventListener('click', _reformulerCvRevenirAuChoix); }

  var btnModifier = document.getElementById('btnReformulerModifierTexte');
  var zoneRendu = document.getElementById('reformulerZoneRendu');
  var zoneEdition = document.getElementById('reformulerZoneEdition');
  var champEdition = document.getElementById('reformulerTexteEdition');
  if (btnModifier && zoneRendu && zoneEdition && champEdition) {
    btnModifier.addEventListener('click', function () {
      var versEdition = zoneEdition.hidden;
      if (versEdition) {
        // On part du texte final courant (balises deja retirees).
        champEdition.value = texteFinalCourant();
      } else {
        _prepLEEtat.texteFinalEdite = champEdition.value;
      }
      zoneEdition.hidden = !versEdition;
      zoneRendu.hidden = versEdition;
      btnModifier.innerHTML = versEdition ? '&#8592; Revenir à l’affichage normal' : '&#9998; Modifier le texte';
    });
  }
  // Ce qui est tapé est gardé au fur et à mesure : un clic sur une étape ne le perd pas.
  if (champEdition) {
    champEdition.addEventListener('input', function () {
      _prepLEEtat.texteFinalEdite = champEdition.value;
      if (_prepLEEtat.propositionChoisieStruct) { _prepLEEtat.cvReformuleFinal = champEdition.value; }
    });
  }
  // Une reponse du bloc : relecture de la reponse de l'assistant, la version retenue et son resume suivent (un texte modifie a la main n'est jamais ecrase).
  _reformulerCvRafraichirVerifier = function () {
    parse = _reformulerCvParserReponse(brut);
    props = parse.propositions || [];
    if (!props[choix]) { return; }
    propChoisie = props[choix];
    var ul = document.querySelector('.reformuler-encart-resume ul');
    if (ul) { ul.innerHTML = _reformulerCvResumeChangements(propChoisie.struct).map(function (l) { return '<li>' + echapperAttribut(l) + '</li>'; }).join(''); }
    if (zoneRendu) { zoneRendu.innerHTML = _reformulerCvRenduCorpsProposition(propChoisie.struct); }
    if (champEdition && zoneEdition && zoneEdition.hidden && _prepLEEtat.texteFinalEdite == null) { champEdition.value = texteFinalCourant(); }
  };
  var btnSorties = document.getElementById('btnReformulerVersSorties');
  if (btnSorties) {
    btnSorties.addEventListener('click', function () {
      if (zoneEdition && !zoneEdition.hidden && champEdition) { _prepLEEtat.texteFinalEdite = champEdition.value; }
      _prepLEEtat.cvReformuleFinal = texteFinalCourant();
      // TACHE (retour utilisateur 2026-09-16) : garde la structure fiable a
      // cote du texte -- "Remplir un de nos modeles" (etape 6,
      // _reformulerCvVersModele()) s'appuie dessus, jamais sur le texte
      // (potentiellement modifie librement juste au-dessus, "Modifier le
      // texte" ne sert que pour "Recuperer le texte de mon CV").
      _prepLEEtat.propositionChoisieStruct = propChoisie.struct;
      // TACHE (retour utilisateur 2026-09-16) : identite/permis vivent au
      // niveau racine de `parse` (pas par proposition, voir
      // _reformulerCvParserReponse plus haut) -- capturés ici au meme moment
      // que la structure choisie, pour que _reformulerCvVersModele() les
      // ecrive dans dossier.identite/dossier.permis quel que soit le chemin
      // (Continuer vers un modele OU Recuperer le texte, les deux y passent).
      _prepLEEtat.propositionChoisieIdentite = parse.identite;
      _prepLEEtat.propositionChoisiePermis = parse.permis;
      // Page validee : les reponses du bloc « Quelques passages a preciser » ne sont plus modifiables.
      _reformulerCvValiderPassages();
      _prepLEEcran = 'sorties';
      naviguerVers('reformuler-cv');
    });
  }
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_verifier_5b_affiche', { proposition: choix }); }
}

function _reformulerCvChoisirProposition(i) {
  if (!_prepLEEtat) { return; }
  _prepLEEtat.propositionChoisie = i;
  // texteFinalEdite (edition libre) est propre a une proposition : chacune retrouve le sien (consigne 728, rien de saisi n'est perdu).
  _prepLEEtat.texteFinalEdite = (_prepLEEtat.textesEdites && _prepLEEtat.textesEdites[i] != null) ? _prepLEEtat.textesEdites[i] : null;
  // La version se valide à nouveau avant « Vos documents ».
  _prepLEEtat.propositionChoisieStruct = null;
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_proposition_choisie', { proposition: i }); }
  naviguerVers('reformuler-cv');
}
function _reformulerCvRevenirAuChoix() {
  if (!_prepLEEtat) { return; }
  if (typeof _prepLEEtat.propositionChoisie === 'number') {
    _prepLEEtat.textesEdites = _prepLEEtat.textesEdites || {};
    _prepLEEtat.textesEdites[_prepLEEtat.propositionChoisie] = _prepLEEtat.texteFinalEdite;
  }
  _prepLEEtat.propositionChoisie = null;
  _prepLEEtat.texteFinalEdite = null;
  naviguerVers('reformuler-cv');
}

// ---------- Etape 6, sortie "modele" ----------
// TACHE (retour utilisateur 2026-09-16, bug reel confirme : "CV tronque,
// massacre" -- identite rangee dans les formations, aucune experience
// captee) : cette fonction structurait elle-meme le CV reformule, par un
// parseur deterministe maison sur le TEXTE de la reponse (heuristiques sur
// les majuscules/mots-cles). Fragile en pratique, 2 bugs confirmes en
// testant : "INFORMATIONS PERSONNELLES"/"INFORMATIONS COMPLEMENTAIRES"
// reconnues comme "FORMATIONS" (simple sous-chaine : "formation" est
// litteralement contenu dans "inFORMATIONs") ; un intitule de poste ecrit en
// majuscules a l'interieur d'une experience interprete a tort comme un
// nouveau titre de rubrique, ce qui coupe le bloc EXPERIENCES et perd tout
// son contenu.
//
// reformuler-cv.md renvoie desormais du JSON (voir _reformulerCvParserReponse
// plus haut) : la structure fiable existe deja, plus besoin de la redeviner
// depuis du texte. Prend directement la structure de la proposition choisie
// (propositionChoisieStruct, posee par _reformulerCvRendreVerifier() au
// clic sur "C'est bon, passer a la mise en forme") -- jamais le texte, qui
// peut avoir ete librement modifie par la personne juste avant (voir
// "Modifier le texte", reserve a "Recuperer le texte de mon CV").
//
// TACHE (retour utilisateur 2026-09-16, refuse explicitement) : PAS de
// fenetre modale ici (structurerTexteExistant()/ouvrirAssistantDepotCV()
// envisage un temps, puis explicitement refuse par Denis -- ce module
// n'a droit a aucune fenetre, decision 2026-09-07 deja actee, coherence
// avec le reste de l'appli qui n'utilise plus que des pages). Le "2e passage
// IA" que Denis demande est celui qui existe deja plus loin dans le
// parcours normal "Mettre a jour mon CV" (panneau "Adaptation au metier" +
// sa propre interaction avec l'assistant, deja sur la page, jamais une
// fenetre) -- cette fonction se contente de ne pas le court-circuiter, en
// alimentant dossier.experiences/formations/... correctement des le depart.
// ---------- Fusion (jamais un remplacement) de la version reformulee avec ce que la personne a deja dans son dossier ----------
// TACHE (2026-09-26, decouvert par Denis) : « Continuer vers un modele » REMPLACAIT dossier.experiences / formations / langues / loisirs /
// certifications / logiciels par la seule reponse de l'assistant : tout ce que la personne avait ajoute a la main et que la reponse ne
// reprenait pas disparaissait, et le lieu des experiences, le niveau, le centre et le lieu des formations etaient remis a vide. Les
// versions reformulees restent la reference pour les MOTS (poste, missions, intitule) ; ce que la reponse ne fournit pas est conserve.
function _reformulerCvNorm(t) { return (typeof normaliserTexte === 'function') ? normaliserTexte(t || '') : String(t || '').toLowerCase().trim(); }
function _reformulerCvMemeEntreprise(a, b) {
  var ea = _reformulerCvNorm(a.entreprise), eb = _reformulerCvNorm(b.entreprise);
  return !ea || !eb || ea === eb;
}
function _reformulerCvAnnee(d) { var m = String(d || '').match(/\d{4}/); return m ? m[0] : ''; }
function _reformulerCvMemeExperience(a, b) {
  var pa = _reformulerCvNorm(a.poste), pb = _reformulerCvNorm(b.poste);
  if (pa && pb && (pa === pb || (Math.min(pa.length, pb.length) >= 6 && (pa.indexOf(pb) !== -1 || pb.indexOf(pa) !== -1))) && _reformulerCvMemeEntreprise(a, b)) { return true; }
  var ea = _reformulerCvNorm(a.entreprise);
  return !!(ea && ea === _reformulerCvNorm(b.entreprise) && _reformulerCvAnnee(a.dateDebut) && _reformulerCvAnnee(a.dateDebut) === _reformulerCvAnnee(b.dateDebut));
}
function _reformulerCvFusionnerExperiences(existantes, proposees) {
  var restantes = (existantes || []).slice();
  var resultat = (proposees || []).map(function (p) {
    var i = -1;
    restantes.forEach(function (e, k) { if (i === -1 && _reformulerCvMemeExperience(e, p)) { i = k; } });
    var base = (i !== -1) ? restantes.splice(i, 1)[0] : {};
    var fusion = {};
    Object.keys(base).forEach(function (k) { fusion[k] = base[k]; });
    fusion.poste = p.poste || base.poste || '';
    fusion.entreprise = p.entreprise || base.entreprise || '';
    fusion.lieu = p.lieu || base.lieu || '';
    fusion.dateDebut = p.dateDebut || base.dateDebut || '';
    fusion.dateFin = p.dateFin || base.dateFin || '';
    fusion.missions = (p.missions && p.missions.length) ? p.missions.join('\n') : (base.missions || '');
    return fusion;
  });
  // Ce que la reponse n'a pas repris (ajout a la main, oubli) est CONSERVE, a la suite : jamais perdu en silence.
  return resultat.concat(restantes);
}
// TACHE (retour Denis 2026-09-28, point G4 : "l'organisme de formation a disparu du CV" apres un
// 2e passage assistant) : l'appariement par sous-chaine de l'intitule (seul critere avant ce
// correctif) echoue des que l'assistant reformule l'intitule de facon un peu differente -- la
// fiche existante (etablissement/lieu compris) se retrouve alors sans base a fusionner. Repli
// supplementaire : meme annee ET premier mot significatif en commun, un signal plus faible mais
// qui couvre le cas frequent d'une reformulation de l'intitule qui garde l'annee identique.
// TACHE (verification I2, 2026-09-28, bug reel confirme) : un mot generique present dans QUASIMENT
// tout intitule de formation ("formation", "titre", "professionnel"...) faisait fusionner a tort 2
// formations totalement differentes de la meme annee (ex. "Formation Secourisme" + "Formation
// Comptabilite" la meme annee -> la 2e volait l'etablissement/lieu de la 1ere). Liste d'exclusion :
// ces mots ne comptent jamais comme signal de correspondance, seuls les mots specifiques au sujet
// de la formation (ex. "secourisme", "comptabilite") le peuvent encore.
var _REFORMULER_CV_MOTS_GENERIQUES_FORMATION = ['formation', 'titre', 'professionnel', 'professionnelle', 'diplome', 'certificat', 'certification', 'niveau', 'brevet'];
function _reformulerCvMotsSignificatifs(texte) {
  return _reformulerCvNorm(texte).split(/\s+/).filter(function (m) { return m.length >= 4 && _REFORMULER_CV_MOTS_GENERIQUES_FORMATION.indexOf(m) === -1; });
}
function _reformulerCvFusionnerFormations(existantes, proposees) {
  var restantes = (existantes || []).slice();
  var resultat = (proposees || []).map(function (p) {
    var i = -1;
    restantes.forEach(function (f, k) {
      if (i !== -1) { return; }
      var a = _reformulerCvNorm(f.intitule), b = _reformulerCvNorm(p.intitule);
      if (a && b && (a === b || (Math.min(a.length, b.length) >= 6 && (a.indexOf(b) !== -1 || b.indexOf(a) !== -1)))) { i = k; }
    });
    if (i === -1) {
      var anneeP = _reformulerCvStr(p.annee);
      var motsP = _reformulerCvMotsSignificatifs(p.intitule);
      restantes.forEach(function (f, k) {
        if (i !== -1 || !anneeP || _reformulerCvStr(f.annee) !== anneeP) { return; }
        var motsF = _reformulerCvMotsSignificatifs(f.intitule);
        if (motsF.some(function (m) { return motsP.indexOf(m) !== -1; })) { i = k; }
      });
    }
    var base = (i !== -1) ? restantes.splice(i, 1)[0] : {};
    var fusion = {};
    Object.keys(base).forEach(function (k) { fusion[k] = base[k]; });
    fusion.niveau = p.niveau || base.niveau || '';
    fusion.intitule = p.intitule || base.intitule || '';
    fusion.annee = p.annee || base.annee || '';
    fusion.etablissement = p.etablissement || base.etablissement || '';
    fusion.lieu = p.lieu || base.lieu || '';
    return fusion;
  });
  return resultat.concat(restantes);
}
function _reformulerCvFusionnerListeTextes(existants, proposes) {
  var vus = [];
  var cle = function (x) { return _reformulerCvNorm(typeof x === 'string' ? x : (x && (x.langue || x.texte || x.intitule)) || ''); };
  return (proposes || []).concat(existants || []).filter(function (x) {
    var c = cle(x);
    if (!c || vus.indexOf(c) !== -1) { return false; }
    vus.push(c);
    return true;
  });
}
// C4 : des dates ecrites dans le titre d'une experience vont dans les champs de dates (jamais ecrasees si elles existent deja).
function _reformulerCvSansDatesDuTitre(poste, e) {
  var vide = { poste: poste, dateDebut: '', dateFin: '' };
  if (typeof separerDatesDuTitre !== 'function' || !poste) { return vide; }
  var r = separerDatesDuTitre(poste);
  if (!r.trouve) { return vide; }
  return { poste: r.titre, dateDebut: (e && e.dateDebut) ? '' : r.dateDebut, dateFin: (e && e.dateFin) ? '' : r.dateFin, enCours: !!r.enCours };
}
// R8-1 (decision Denis 2026-09-29) : une experience PERSONNELLE reste toujours personnelle. L'assistant range
// parfois « Accompagnement de personnes agees / Experience personnelle » dans les experiences PROFESSIONNELLES ;
// on la reroute vers les experiences personnelles. Elle ne remonte en professionnel que si la personne le
// demande elle-meme (bouton par experience personnelle).
function _reformulerCvSeparerExperiencesPersonnelles(experiences) {
  var pro = [], perso = [];
  (experiences || []).forEach(function (e) {
    var structure = _reformulerCvNorm((e && e.entreprise) || '');
    var estPerso = /^experiences? personnelles?$|^personnel$|^benevolat$|^benevole$/.test(structure) || /^experiences? personnelles?\b/.test(structure);
    (estPerso ? perso : pro).push(e);
  });
  return { pro: pro, perso: perso };
}
// Retour Denis 2026-09-30 : « Expérience personnelle » est le nom de la rubrique, jamais celui d'une expérience.
// Quand l'assistant recopie ce nom générique comme titre, on prend la première mission (raccourcie) à la place.
function _reformulerCvTitreExperiencePerso(e) {
  var titre = ((e && e.poste) || '').trim();
  var generique = /^(experiences?( personnelles?)?|personnel|benevolat|benevole|savoir-?faire personnels?)$/.test(_reformulerCvNorm(titre));
  if (titre && !generique) { return titre; }
  var m = Array.isArray(e && e.missions) ? e.missions : (e && e.missions ? String(e.missions).split(String.fromCharCode(10)) : []);
  var premiere = String(m[0] || '').trim().replace(/[.\s]+$/, '');
  if (!premiere) { return ''; }
  if (premiere.length > 60) {
    premiere = premiere.slice(0, 60).replace(/\s+\S*$/, '');
  }
  return premiere.charAt(0).toUpperCase() + premiere.slice(1);
}
function _reformulerCvAjouterExperiencesPersonnelles(perso) {
  if (!perso.length) { return; }
  if (!dossier.experiencesPerso) { dossier.experiencesPerso = []; }
  var connus = dossier.experiencesPerso.map(function (x) { return _reformulerCvNorm((x && (x.intitule || x.texte)) || (typeof x === 'string' ? x : '')); })
    .concat((dossier.engagements || []).map(function (x) { return _reformulerCvNorm((x && x.texte) || (typeof x === 'string' ? x : '')); }));
  perso.forEach(function (e) {
    var titre = _reformulerCvTitreExperiencePerso(e);
    if (!titre || connus.indexOf(_reformulerCvNorm(titre)) !== -1) { return; }
    dossier.experiencesPerso.push({
      intitule: titre, detail: '',
      missions: Array.isArray(e.missions) ? e.missions.join(String.fromCharCode(10)) : (e.missions || ''),
      dateDebut: e.dateDebut || '', dateFin: e.dateFin || ''
    });
    connus.push(_reformulerCvNorm(titre));
  });
}
// Vrai quand la personne a choisi la version 1 de Reformuler : « Vos documents » n'impose alors aucun deuxième passage chez l'assistant (js/app.js : pageResultats).
function reformulerSansSecondePasse() {
  return !!(typeof dossier !== 'undefined' && dossier && dossier._origineReformuler && dossier._reformulerSansSecondePasse);
}
function _reformulerCvVersModele(struct) {
  if (typeof dossier === 'undefined' || !dossier) { return; }
  struct = struct || {};
  if (struct.titre) { dossier.titreCV = struct.titre; }
  if (struct.accroche) {
    if (!dossier.ia) { dossier.ia = (typeof creerDossierIAVide === 'function') ? creerDossierIAVide() : {}; }
    if (!dossier.ia.cv) { dossier.ia.cv = {}; }
    dossier.ia.cv.profil = struct.accroche;
  }
  if (struct.experiences.length) {
    var separees = _reformulerCvSeparerExperiencesPersonnelles(struct.experiences);
    if (separees.pro.length) { dossier.experiences = _reformulerCvFusionnerExperiences(dossier.experiences, separees.pro); }
    if (typeof trierDuPlusRecent === 'function') { dossier.experiences = trierDuPlusRecent(dossier.experiences, cleChronologiqueExperience); }
    _reformulerCvAjouterExperiencesPersonnelles(separees.perso);
  }
  if (struct.formations.length) { dossier.formations = _reformulerCvFusionnerFormations(dossier.formations, struct.formations); }
  if (struct.formations.length && typeof trierDuPlusRecent === 'function') { dossier.formations = trierDuPlusRecent(dossier.formations, cleChronologiqueFormation); }
  if (struct.competences.length) { dossier.competencesCV = struct.competences.map(function (c) { return c.intitule; }); }
  if (struct.savoirEtre && struct.savoirEtre.length && typeof ajouterSavoirEtreCV === 'function') { struct.savoirEtre.forEach(ajouterSavoirEtreCV); }
  if (struct.savoirs && struct.savoirs.length && typeof ajouterSavoirCV === 'function') { struct.savoirs.forEach(ajouterSavoirCV); }
  if (struct.langues.length) { dossier.langues = _reformulerCvFusionnerListeTextes(dossier.langues, struct.langues); dossier.languesFrancaisUniquement = false; }
  if (struct.loisirs.length) { dossier.loisirs = _reformulerCvFusionnerListeTextes(dossier.loisirs, struct.loisirs); }
  if (struct.certifications.length) { dossier.certifications = _reformulerCvFusionnerListeTextes(dossier.certifications, struct.certifications); }
  if (struct.logiciels.length) { dossier.logiciels = _reformulerCvFusionnerListeTextes(dossier.logiciels, struct.logiciels); }
  // TACHE (retour utilisateur 2026-09-16) : permis, vehicule, disponibilite,
  // mobilite... rangees par le prompt (point 2 de reformuler-cv.md) dans
  // informationsComplementaires, jamais dans experiences/formations. Meme
  // champ que celui deja rempli par l'import de CV (extraction-cv.md,
  // CONFIG_CHAMPS_IMPORT, cle "informationsNonClassees") -- reutilise ici,
  // rien invente. Concatene (ne remplace pas) au cas ou le dossier en
  // contenait deja avant ce passage.
  if (struct.informationsComplementaires.length) {
    dossier.informationsNonClassees = (dossier.informationsNonClassees || []).concat(struct.informationsComplementaires.slice());
  }
  // TACHE (retour utilisateur 2026-09-16, "il faut imperativement que cette
  // information [le permis] soit captee" -- vraie plus-value en zone rurale
  // -- et "l'identite aussi, si la personne choisit de la transmettre, on
  // doit etre capable de la capter") : identite/permis, poses au niveau
  // racine de la reponse (voir _reformulerCvParserReponse et leur capture
  // dans _prepLEEtat au choix de la proposition, plus haut). Ecrits dans
  // dossier.identite/dossier.permis, les MEMES champs structures que le
  // parcours "Mettre a jour mon CV" (extraction-cv.md) -- plus jamais
  // perdus dans un champ texte libre. Champ par champ (jamais tout
  // l'objet d'un coup) pour ne pas ecraser une valeur deja saisie a la
  // main par une valeur vide si l'assistant n'a rien trouve pour CE champ
  // precis.
  var identiteReformulee = (_prepLEEtat && _prepLEEtat.propositionChoisieIdentite) || {};
  if (identiteReformulee.civilite || identiteReformulee.nom || identiteReformulee.prenom ||
    identiteReformulee.telephone || identiteReformulee.email || identiteReformulee.adresse ||
    identiteReformulee.codePostal || identiteReformulee.ville) {
    dossier.identite = dossier.identite || {};
    ['civilite', 'nom', 'prenom', 'telephone', 'email', 'adresse', 'codePostal', 'ville'].forEach(function (champ) {
      if (identiteReformulee[champ]) { dossier.identite[champ] = identiteReformulee[champ]; }
    });
  }
  var permisReformule = (_prepLEEtat && _prepLEEtat.propositionChoisiePermis) || {};
  // Filet (retour Denis 2026-10-01 : « Permis B » ecrit dans le CV mais non capte) : l'assistant n'a rien dit du permis -> on le cherche nous-memes dans le texte du CV.
  if ((permisReformule.possede === null || permisReformule.possede === undefined) && !(permisReformule.categories || []).length && typeof detecterPermisDansTexte === 'function') {
    var permisDetecte = detecterPermisDansTexte((_prepLEEtat && _prepLEEtat.cvTexte) || '');
    if (permisDetecte) { permisReformule = { possede: permisDetecte.possede, categories: permisDetecte.categories, vehicule: permisDetecte.vehicule === null ? (permisReformule.vehicule === undefined ? null : permisReformule.vehicule) : permisDetecte.vehicule }; }
  }
  if (permisReformule.possede !== null || permisReformule.vehicule !== null || permisReformule.categories.length) {
    dossier.permis = dossier.permis || {};
    if (permisReformule.possede !== null) { dossier.permis.possede = permisReformule.possede; }
    if (permisReformule.vehicule !== null) { dossier.permis.vehicule = permisReformule.vehicule; }
    if (permisReformule.categories.length) { dossier.permis.categories = permisReformule.categories.slice(); }
  }
  _oublierRouteRepriseParcours();
  dossier.modeCreation = 'maj';
  dossier.cvAnalyse = true;
  dossier.cvTexte = _reformulerCvTexteFinalProposition(struct);
  dossier.decouverteTerminee = false;
  // TACHE (retour utilisateur 2026-09-16) : signale que ce CV vient de
  // "Reformuler et presenter mon CV" -- lu par pageResultats()/
  // terminerParcours() (js/app.js) pour ne plus jamais proposer la lettre
  // de motivation sur ce parcours.
  dossier._origineReformuler = true;
  // Maquette 4 (Denis, 2026-10-27) : la version 1 (« La plus proche de votre CV ») est donnée telle quelle, sans deuxième passage chez l'assistant ;
  // même mode fidèle que la voie 3 de « Reprendre mon CV » (tout ce qui est écrit apparaît, rien n'est ajouté). La version 2 garde le passage actuel.
  var versionProche = !!(_prepLEEtat && _prepLEEtat.propositionChoisie === 0);
  dossier._reformulerSansSecondePasse = versionProche;
  // Version 2 (maquette « Un CV plus développé ? », 28/10/2026) : « Vos documents » commence par l'invitation ; le choix de la personne (aucun appui, ou au moins un) décide du second passage.
  dossier._reformulerInvitationEnAttente = !versionProche;
  dossier.modeFidele = versionProche;
  if (versionProche && typeof cvReglagesToutApparait === 'function') { dossier.pdfReglages = cvReglagesToutApparait(dossier.pdfReglages, dossier); }
  dossier.dernierDocumentPrepare = 'cv';
  // TACHE (retour utilisateur 2026-09-16, option 1 validee) : "Votre
  // objectif" (etape suivante, pageObjectif()) redemandait le metier/domaine
  // deja donne au bloc 3 de "Preparer" -- rechercheCandidature.reformulerPoste/
  // .reformulerSecteur sont des champs propres a CE module, jamais lus par
  // "Votre objectif" (qui utilise dossier.modeRecherche + metierCible/
  // metiersCandidats/metiersHorsRepertoire ou secteurCible, un mecanisme plus
  // riche -- fiches metier, puces -- partage avec le Bilan). Pre-remplit ICI
  // le VRAI mecanisme (ajouterMetierHorsRepertoire()/secteurCible, jamais une
  // simple copie de chaine) pour que cet ecran arrive deja repondu sur cette
  // partie. Poste vise -> traite en "metier hors repertoire" (saisie libre,
  // jamais recherchee dans notre repertoire ici -- pas d'ambiguite a lever).
  // Seule reste a trancher la categorie de candidature (emploi/stage/
  // reconversion...) : question neuve, jamais posee avant ce point.
  var rcReformuler = dossier.rechercheCandidature || {};
  var reformulerAUneOffre = !!(rcReformuler.lienOffre && rcReformuler.lienOffre.trim());
  // Depuis le 2026-09-29 le panneau partage ecrit deja le VRAI mecanisme
  // (modeRecherche, metierCible/secteurCible, typeRecherche) : cette passerelle
  // ne sert plus que pour une session sauvegardee avec les anciens champs.
  var panneauDejaRenseigne = !!(dossier.metierCible || dossier.secteurCible);
  if (panneauDejaRenseigne) {
    // rien a faire
  } else if (rcReformuler.reformulerPoste && rcReformuler.reformulerPoste.trim()) {
    dossier.modeRecherche = 'metier';
    dossier.typeRecherche = reformulerAUneOffre ? 'offre' : 'simple';
    if (typeof ajouterMetierHorsRepertoire === 'function') { ajouterMetierHorsRepertoire(rcReformuler.reformulerPoste.trim()); }
  } else if (rcReformuler.reformulerSecteur && rcReformuler.reformulerSecteur.trim()) {
    dossier.modeRecherche = 'domaine';
    dossier.typeRecherche = reformulerAUneOffre ? 'offre' : 'simple';
    dossier.secteurCible = rcReformuler.reformulerSecteur.trim();
  }
  _prepLEEcran = 'intro';
  if (typeof trackEvenement === 'function') {
    trackEvenement('reformuler_cv_sortie_modele_structure', {
      nbExp: struct.experiences.length, nbForm: struct.formations.length, nbComp: struct.competences.length
    });
  }
  // Decision Denis 2026-09-30 : la situation et la cible ont deja ete donnees au debut du parcours ; l'ecran « Votre objectif » n'est
  // montre que si ce qu'il sert a verifier manque encore (situation non choisie, mode de recherche incomplet).
  var accesSuite = (typeof etatAccesRevelation === 'function') ? etatAccesRevelation() : { accessible: false };
  naviguerVers((dossier.objectif && accesSuite.accessible) ? 'projet' : 'objectif');
}

// ---------- Etape 6 : l'ecran des deux sorties ----------
function _reformulerCvRendreSorties() {
  var texte = (_prepLEEtat && _prepLEEtat.cvReformuleFinal) || '';
  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
    barreEtapesModule(REFORMULER_CV_NAV_ETAPES, 4, _reformulerCvOptionsBarre()) + _prepLEBandeRevoirSurEcran('reformuler-cv') +
    htmlRetourReponseResultat(_reformulerCvSituation(), '_reformulerCvNouvelle()') +
    htmlTitreEtapeModule('bi-brush', 'Le reformuler et le présenter', 'Récupérer mon CV', 'Votre CV reformulé est prêt.') +
    '<div class="reformuler-cartes-choix reformuler-cartes-sorties">' +
    // ----- Sortie B (en premier : c'est la suite du parcours) : un de nos modeles, avec le choix du modele comme a la creation du CV -----
    '<div class="reformuler-carte-choix reformuler-carte-suite">' +
    '<span class="reformuler-pastille-suite">La suite du parcours</span>' +
    '<h3>&#128196; Remplir un de nos modèles</h3>' +
    '<p class="preparer-detail">Votre CV reformulé est rangé dans nos rubriques (expériences, formations, ' +
    'compétences...). À l’écran suivant, vous vérifiez et complétez vos informations, notamment vos coordonnées. ' +
    'Puis vous récupérez votre CV en PDF ou en Word.</p>' +
    (typeof mgHtmlBlocIntro === 'function' ? mgHtmlBlocIntro(true) : '') +
    '</div>' +
    // ----- Sortie A : le texte seul -----
    '<div class="reformuler-carte-choix">' +
    '<h3>&#128203; Seulement le texte ?</h3>' +
    '<p class="preparer-detail">Le texte reformulé, rangé par rubrique, prêt à coller sur Canva, un traitement de ' +
    'texte, ou une autre plateforme de CV. La mise en forme, vous la faites là-bas.</p>' +
    '<textarea id="reformulerTexteACopier" class="form-control reformuler-textarea" rows="9" readonly>' + echapperAttribut(texte) + '</textarea>' +
    '<div class="text-center mt-2"><button type="button" id="btnReformulerCopierTexte" class="btn btn-primary">&#128203; Copier le texte</button></div>' +
    '</div>' +
    '</div>' +
    '</div>' +
    // « Continuer » rejoint « Retour » et « Accueil » dans la barre du bas (maquette 2 validee par Denis, 2026-10-27) : « Retour » ramene a la verification.
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', 'reformuler-cv', 'Continuer', { onclickPrecedent: '_reformulerCvRevenirVerifierDepuisSorties()', onclickSuivant: '_reformulerCvContinuerVersModele()' }) + '</div>';

  var btnCopier = document.getElementById('btnReformulerCopierTexte');
  if (btnCopier) {
    btnCopier.addEventListener('click', function () {
      if (typeof copierTexteVersPressePapier === 'function') { copierTexteVersPressePapier(texte, btnCopier); }
      else if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(texte); }
      if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_sortie_texte_copie'); }
    });
  }
  // Le choix du modele (module « Mes modeles », meme bloc qu'a la creation du CV) : « Regarder nos modeles » ouvre l'essai, qui ramene ici.
  if (typeof mgActionsSortie === 'function') {
    mgActionsSortie(_reformulerCvRendreSorties).forEach(function (a) {
      var el = document.getElementById(a.id);
      if (el) { el.addEventListener('click', a.action); }
    });
    mgMontrerVignettesSortie();
  }
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_sorties_affiche'); }
}

// « Continuer » de la barre du bas de « Récupérer votre CV ».
function _reformulerCvContinuerVersModele() {
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_sortie_modele'); }
  // TACHE (retour utilisateur 2026-09-16) : la structure fiable
  // (propositionChoisieStruct, posee par _reformulerCvRendreVerifier()),
  // jamais le texte -- voir le commentaire de _reformulerCvVersModele().
  _reformulerCvVersModele(_prepLEEtat && _prepLEEtat.propositionChoisieStruct);
}

function _reformulerCvRevenirVerifierDepuisSorties() {
  _prepLEEcran = 'verifier';
  if (typeof naviguerVers === 'function') { naviguerVers('reformuler-cv'); }
}

// TACHE (retour utilisateur 2026-09-16) : extrait de l'ancien clic direct
// de btnReformulerCvRecommencer -- meme reinitialisation, desormais derriere
// une confirmation (voir _reformulerCvRendreIntro juste en dessous).
function _reformulerCvRecommencer() {
  // TACHE (retour Denis 2026-09-26, "Recommencer" ne vide jamais le CV) :
  // voir le commentaire equivalent de _prepLERecommencer() plus haut.
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  if (typeof _barreEtapesMaxAtteint !== 'undefined' && typeof REFORMULER_CV_NAV_ETAPES !== 'undefined') {
    _barreEtapesMaxAtteint.delete(REFORMULER_CV_NAV_ETAPES);
  }
  _prepLEEtat = null;
  _reformulerEcranReprise = null;
  _oublierRouteRepriseParcours();
  _prepLEEcran = 'depot';
  naviguerVers('reformuler-cv');
}
var _reformulerEcranReprise = null;
function _reformulerCvRendreIntro() {
  var travailEnCours = !!(_prepLEEtat && _prepLEEtat.cvTexte);
  // TACHE (retour utilisateur 2026-09-16) : une fois une version choisie et
  // "Continuer vers un modele" clique, _reformulerCvVersModele() (plus haut
  // dans ce fichier) bascule dossier.modeCreation sur 'maj' et envoie la
  // personne dans l'assistant "Mettre a jour mon CV" (objectif/projet/...)
  // -- le CV reformule existe deja, _prepLEEtat.cvTexte (le depot D'ORIGINE,
  // jamais mis a jour par cette bascule) serait alors trompeur ici (il
  // ramenerait sur l'ancien depot, pas sur le CV reformule reellement en
  // cours). Meme detection que cvMaj dans _majCvRendreIntro() -- ce module
  // est celui qui a produit ce CV tant que _prepLEMode n'a pas change
  // (seul un nouveau clic sur une AUTRE tuile CV le changerait, voir
  // ouvrirCarteAccueil()).
  // TACHE (retour Denis 2026-09-19) : _prepLEMode remplace par
  // dossier._modeCreationVia -- pageReformulerCv() ecrase _prepLEMode a
  // 'reformuler' de facon inconditionnelle a CHAQUE rendu (meme juste apres
  // bascule depuis 'maj'/'pret'), donc jamais un signal fiable ici. Voir
  // le commentaire de cvMaj dans _majCvRendreIntro() (meme bug, meme fix).
  var cvReformule = !!(typeof cvDisponible === 'function' && cvDisponible() &&
    typeof dossier !== 'undefined' && dossier.modeCreation === 'maj' && dossier._modeCreationVia === 'reformuler');
  var syntheseHTML = '';
  var actionsSynthese = [];
  if (!_prepLEDetour && cvReformule) {
    // Retour Denis 2026-09-30 : revenir sur le module apres l'accueil ramene la ou la personne en etait (derniere page quittee),
    // avec aussi « Voir mon CV » (page finale) et « Recommencer ». Sans page retenue, « Continuer » ouvre la page finale comme avant.
    var routeReprise = _routeRepriseDuParcours('reformuler', 'resultats');
    syntheseHTML = _introBlocSynthese(
      '&#9999;&#65039; Votre CV reformulé est prêt.',
      [],
      '<button type="button" id="btnReformulerCvContinuerEtape" class="btn btn-primary">Reprendre là où j’en étais</button>' +
      '<button type="button" id="btnReformulerCvVoirCv" class="btn btn-outline-primary" style="border-radius:12px;">Voir mon CV</button>' +
      '<button type="button" id="btnReformulerCvRecommencerEtape" class="btn btn-recommencer-module">Recommencer</button>'
    );
    actionsSynthese.push({ id: 'btnReformulerCvContinuerEtape', action: function () { dossier.dernierDocumentPrepare = 'cv'; naviguerVers(routeReprise); } });
    actionsSynthese.push({ id: 'btnReformulerCvVoirCv', action: function () { dossier.dernierDocumentPrepare = 'cv'; naviguerVers('resultats'); } });
    actionsSynthese.push({
      id: 'btnReformulerCvRecommencerEtape',
      action: function () {
        if (typeof confirmerAction !== 'function') { _reformulerCvRecommencer(); return; }
        confirmerAction(
          'Recommencer la reformulation depuis le début ?',
          'Vous allez repartir d’une page blanche pour ce CV. Ce que vous avez déjà saisi dans ce chemin sera perdu.',
          'Recommencer', 'btn-danger', _reformulerCvRecommencer
        );
      }
    });
  } else if (!_prepLEDetour && travailEnCours) {
    // TACHE (retour utilisateur 2026-09-16, "coherent avec l'ensemble des
    // modules -- Creer un nouveau CV a deja cette fonction, corrigee et
    // validee, inspire-toi-en") : memes 2 defauts que _creerCvRendreIntro()
    // avant sa correction -- "Continuer" ramenait TOUJOURS au depot, meme
    // une fois la structuration terminee et la personne deja avancee sur
    // "Mon projet" ; "Recommencer" effacait sans jamais demander confirmation.
    // reformulerDejaStructure reprend le meme signal que cvReformule
    // juste au-dessus (dossier.modeCreation bascule sur 'maj' par
    // structurerTexteExistant()/onTerminer UNIQUEMENT une fois la
    // structuration terminee, voir plus haut dans ce fichier) : au-dela de
    // ce point, la reprise doit reprendre sur "Mon projet", plus jamais
    // rejouer le depot/l'assistant.
    var reformulerDejaStructure = !!(dossier.modeCreation === 'maj' && dossier._modeCreationVia === 'reformuler');
    syntheseHTML = _introBlocReprise(
      'Vous avez commencé à reformuler votre CV.',
      'btnReformulerCvReprendre', 'btnReformulerCvRecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnReformulerCvReprendre',
      action: function () {
        if (reformulerDejaStructure) { naviguerVers('objectif'); return; }
        // Reprend a l'etape ou la personne en etait (pageReformulerCv() retombe seul sur le depot si la
        // memoire ne permet pas d'afficher cette etape).
        _prepLEEcran = (_reformulerEcranReprise === 'echange' || _reformulerEcranReprise === 'verifier' ||
          _reformulerEcranReprise === 'sorties') ? _reformulerEcranReprise : 'depot';
        naviguerVers('reformuler-cv');
      }
    });
    actionsSynthese.push({
      id: 'btnReformulerCvRecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { _reformulerCvRecommencer(); return; }
        confirmerAction(
          'Recommencer la reformulation depuis le début ?',
          'Vous allez repartir d’une page blanche pour ce CV. Ce que vous avez déjà saisi dans ce chemin sera perdu.',
          'Recommencer', 'btn-danger', _reformulerCvRecommencer
        );
      }
    });
  }
  var config = {
    temps: ['reprendre', 'reformuler'],   // repères de temps et d'autonomie du chemin (consigne 677)
    carteRetour: 'mesdocuments',
    routeRetour: 'reprendre-cv',   // protocole de test 11/11/2026 (D3) : « Retour » ramène à la page commune « Reprendre mon CV », pas à la fenêtre « Mes documents »
    detour: _prepLEDetour,
    detourLogo: 'bi-brush',
    detourBoutonId: 'btnReformulerCvRevenirModuleHaut',
    detourCtaId: 'btnReformulerCvRevenirModuleBas',
    onRevenir: _prepLERevenirModule,
    onRevenirExpr: '_prepLERevenirModule()',
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    ctaMasque: (!_prepLEDetour && (travailEnCours || cvReformule)),
    titre: '<i class="bi bi-brush"></i> Le reformuler et le présenter',
    sousTitre: 'Votre CV contient tout ce qu’il faut. On garde vos informations telles quelles : on retravaille seulement la formulation, l’ordre et la mise en forme.',
    etapes: REFORMULER_CV_NAV_ETAPES,
    video: 'reprendre-reformuler',
    ctaId: 'btnReformulerCvCommencer',
    ctaLabel: 'Déposer mon CV &#8594;',
    onCta: function () {
      dossier.decouverteTerminee = false;
      _prepLEEcran = 'depot';
      naviguerVers('reformuler-cv');
    },
    blocsHTML:
      _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-2">Vous avez un CV complet et à jour, mais sa présentation ne vous satisfait pas. Un assistant en ligne le <strong>reformule de façon professionnelle</strong> : verbes d’action, phrases claires, rubriques bien rangées, vocabulaire rapproché du poste que vous visez. Vous récupérez ensuite votre CV dans l’un de nos modèles, ou son texte pour le mettre en forme ailleurs.</p>' +
        _introBlocEncart('&#128204;', 'La différence avec un assistant en ligne où vous écririez librement : ici, la consigne est <strong>cadrée</strong>. L’assistant n’a pas le droit d’inventer une expérience, un diplôme ou un chiffre. Il reformule ce que vous avez écrit, il ne le remplace pas.')) +
      _introBlocChoixCV() +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous déposez votre CV une seule fois, dans « Reprendre mon CV » (fichier, copier-coller, photo ou scan), puis vous relisez et masquez ce que vous ne voulez pas transmettre.</li>' +
        '<li>Vous indiquez <strong>le poste ou le domaine que vous visez</strong> : c’est ce qui permet d’adapter le vocabulaire.</li>' +
        '<li>Un assistant en ligne vous renvoie <strong>deux versions</strong> de votre CV, reformulées et remises en forme : une très proche de votre CV, une autre un peu différente. Vous choisissez.</li>' +
        '<li>Vous relisez la version choisie, en la comparant si besoin avec votre CV d’origine.</li>' +
        '<li>Vous choisissez la sortie : un de nos modèles (PDF ou Word), ou le texte à copier ailleurs.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que ce chemin ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Il n’ajoute rien à votre CV : ni expérience, ni diplôme, ni compétence, ni date qui n’y figurent pas.</li>' +
        '<li>Il ne porte pas de regard critique sur le fond de votre CV : il en soigne la formulation et la présentation, pas le contenu.</li>' +
        '<li>Il ne crée pas de CV à partir de rien, et il ne corrige pas le contenu en profondeur : il part d’un CV déjà complet et juste.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Récupérer votre CV mis en forme, en PDF ou en Word.</li>' +
        '<li>Préparer votre lettre de motivation, puis vous entraîner à l’entretien.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">À tout moment, une réflexion utile sur votre parcours peut être mise de côté dans Mes Repères, pour vous ou votre conseiller.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">Vous restez sur une seule page pour tout préparer. Une fois prêt, vous copiez un texte, vous le collez chez un assistant en ligne (dans un nouvel onglet), puis vous revenez coller sa réponse ici. La barre en haut vous permet de revenir à une étape déjà faite quand vous voulez.</p>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_intro_affichee'); }
}

// TACHE (refonte "Mes documents", Phase 3a, 2026-09-02) : page d'introduction
// routee de la carte "Creer un nouveau CV" (mode 'nouveau'). Route 'creer-cv'.
// Contrairement a 'pret'/'maj', PAS de page "Preparer" depliante (rien a
// deposer, on part de zero) : intro simple -> CTA -> parcours guide existant
// (naviguerVers('objectif')). Le parcours lui-meme n'est PAS refondu (la
// barre d'etapes compacte est ajoutee via afficherProgression ; le
// regroupement des 4 ecrans = Phase 3b, a part).
// TACHE (retour utilisateur 2026-09-15, point reel confirme) : contrairement
// a 'pret'/'maj'/'reformuler' (_prepLERendreIntro/_majCvRendreIntro/
// _reformulerCvRendreIntro) et a co-lettre/prepa-entretien (_coLettreRendreIntro/
// _prepaEntretienRendreIntro), cette intro etait la SEULE des modules "Mes
// documents" sans le choix "Continuer / Recommencer" -- son CTA reinitialisait
// inconditionnellement (competencesCV/savoirsCV perdus) a CHAQUE clic, meme en
// plein milieu d'un CV deja commence, sans jamais poser la question. Meme
// patron que les autres : _creerCvRecommencer() reprend EXACTEMENT l'ancien
// reset inconditionnel (aucun changement de ce qu'il efface), seulement
// desormais derriere un choix explicite + confirmation (CV = le plus
// engageant des 5 parcours, donc confirmation systematique, comme co-lettre).
function _creerCvRecommencer(sansAssistant) {
  _creerCvDetour = false; _creerCvDetourRetourRoute = null;
  if (typeof effacerSauvegarde === 'function') { effacerSauvegarde(); }
  // TACHE (retour Denis 2026-09-26, "Recommencer" ne vide jamais le CV) :
  // jusqu'ici, cette fonction ne remettait a zero que quelques drapeaux
  // (modeCreation, cvAnalyse...) juste en dessous, jamais le contenu reel
  // du CV (identite, experiences, formations...) -- un ancien CV termine
  // dans la meme session restait donc entierement present. Voir
  // viderContenuCVDossier() (js/app.js), appelee AVANT de reposer les
  // quelques champs propres a ce parcours ci-dessous.
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  // Un seul parcours à la fois (F11) : la session de « À partir de mon récit » est vidée avec le CV.
  if (typeof fermerDecouverteCompetences === 'function') { fermerDecouverteCompetences(); }
  dossier.modeCreation = 'nouveau';
  dossier._origineReformuler = false;   // un autre parcours du CV commence : le signal de Reformuler est remis a zero
  dossier.creationSansAssistant = (sansAssistant === true);   // premier choix de l'introduction (« Recommencer » passe un evenement : jamais true)
  // TACHE (retour utilisateur 2026-09-15, "pas de lien entre le CV et les
  // autres documents") : voir le commentaire equivalent pres de
  // structurerTexteExistant() (maj/reformuler) dans ce fichier.
  dossier.dernierDocumentPrepare = 'cv';
  if (typeof trackEvenement === 'function') { trackEvenement('mode_creation_choisi', { mode: 'nouveau', sansAssistant: sansAssistant === true }); }
  dossier.cvAnalyse = false;
  dossier.competencesCV = undefined;
  dossier.savoirsCV = undefined;
  dossier.decouverteTerminee = false;
  // TACHE (retour utilisateur 2026-09-15) : _barreEtapesMaxAtteint ("point
  // le plus loin jamais atteint", js/app.js) ne redescend jamais tout seul
  // -- sans ce reset, "Continuer" sur ce nouveau CV (voir btnCreerCvReprendre
  // plus bas dans ce fichier) pourrait renvoyer vers une etape avancee
  // (voire "Vos documents") heritee de l'ANCIEN CV termine dans cette meme
  // session, alors que celui-ci recommence de zero.
  _creerCvOublierProgressionBarre();
  // consigne 401 : avec l'assistant, la question « qui choisit les missions » vient d'abord ; consigne 698 : le film du chemin choisi est en haut de cette première page.
  naviguerVers(_filmPremierePageDepart(sansAssistant === true ? 'creer-main' : 'creer-assistant', typeof _creerCvRouteDepart === 'function' ? _creerCvRouteDepart() : 'objectif'));
}
// « À partir de mon récit » est le troisième parcours de « Créer un nouveau CV » (F11, 25/10/2026) : un seul parcours à la fois.
// Fait : le parcours est allé jusqu'au bout (drapeau persistant du module). Commencé : sa session est vivante en mémoire (elle n'est pas dans la disquette).
function _creerCvRecitFait() { return !!(typeof dossier !== 'undefined' && dossier && dossier.decouverteTerminee); }
function _creerCvRecitEnCours() { return !_creerCvRecitFait() && typeof _decouverteRenduEtape === 'function'; }
// Page blanche pour tous les parcours (CV, session du récit, repères de progression) : source unique des remises à zéro de l'introduction.
function _creerCvToutEffacer() {
  if (typeof effacerSauvegarde === 'function') { effacerSauvegarde(); }
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  if (typeof fermerDecouverteCompetences === 'function') { fermerDecouverteCompetences(); }
  _creerCvOublierProgressionBarre();
}
// ---------------------------------------------------------------------------------------------------------------------------------------
// « Créer un nouveau CV » (F11, 25/10/2026) : une page des TROIS parcours (route 'creer-cv'), et pour chacun sa page de PRÉSENTATION
// (à la main : 'creer-cv-main', avec l'assistant : 'creer-cv-assistant', à partir de mon récit : 'decouverte-intro'). Même patron que les autres modules :
// le bouton de départ est dans la barre du bas, « Retour » d'un écran de travail ramène à la présentation, « Revoir la présentation » (bande des écrans de
// travail) l'ouvre en détour de consultation avec « Revenir au module ». Un seul parcours à la fois.
// ---------------------------------------------------------------------------------------------------------------------------------------
var _creerCvDetour = false;             // la présentation est ouverte par-dessus un écran de travail (consultation : rien n'est perdu, pas d'encart)
var _creerCvDetourRetourRoute = null;   // l'écran de travail quitté, où « Revenir au module » ramène
function _creerCvRoutePresentation(sans) { return sans ? 'creer-cv-main' : 'creer-cv-assistant'; }
// « Retour » du premier écran de travail : la page commune des trois façons de faire (consigne 192 / 246 : le départ est direct, la présentation propre à la voie ne s'ouvre que par « Revoir la présentation »).
function _creerCvAllerPresentation() {
  _creerCvDetour = false; _creerCvDetourRetourRoute = null;
  naviguerVers('creer-cv');
}
// « Revoir la présentation » depuis un écran de travail.
function _creerCvVoirPresentation(routeEcran) {
  _creerCvDetourRetourRoute = routeEcran; _creerCvDetour = true;
  naviguerVers(_creerCvRoutePresentation(_creerCvSansAssistant()));
}
// « Revenir au module » : retour exact à l'écran quitté.
function _creerCvRevenirModule() {
  _creerCvDetour = false;
  var r = _creerCvDetourRetourRoute || 'objectif';
  _creerCvDetourRetourRoute = null;
  naviguerVers(r);
}
// Bande « Revoir la présentation » des écrans de travail de « Créer un nouveau CV » (nouveau seulement ; jamais dans « Un CV, plusieurs métiers » ni dans l'essai des modèles).
function _creerCvBandeRevoirSurEcran(routeEcran) {
  if (typeof dossier === 'undefined' || !dossier || dossier.modeCreation !== 'nouveau' || window._modeEssaiModeles || window._modeModuleUcpm) { return ''; }
  var logo = _creerCvSansAssistant() ? 'bi-pencil' : 'bi-chat-dots';
  return _htmlBandeRevoirModule(logo, "_creerCvVoirPresentation('" + routeEcran + "')");
}
// « Continuer » : reprend à l'étape la plus avancée atteinte (mémoire de la barre d'étapes), sinon « Votre objectif ».
function _creerCvContinuer() {
  // TACHE (retour utilisateur 2026-09-15, bug reel confirme : "Continuer doit reprendre a la page la plus avancee, pas toujours a la 1ere") :
  // _barreEtapesMaxAtteint (js/app.js, alimente par afficherProgression() a chaque etape visitee dans CETTE session) retrouve l'index le plus loin
  // reellement atteint ; _creerCvRouteParIndex() le traduit en route (meme source que la barre d'etapes cliquable). Repli sur 'objectif'.
  // (2026-09-15, suite : l'index 5, « Vos documents », est un arret legitime meme si dossier.cvTermine n'est pas encore pose.)
  var maxAtteint = (typeof _barreEtapesMaxAtteint !== 'undefined' && typeof CREER_CV_NAV_ETAPES !== 'undefined')
    ? _barreEtapesMaxAtteint.get(_creerCvEtapes()) : undefined;
  var route = (typeof maxAtteint === 'number') ? _creerCvRouteParIndex(maxAtteint) : null;
  naviguerVers(route || 'objectif');
}
// Repartir d'une page blanche (CV, session du récit, repères de progression) puis revenir aux trois parcours : on change de parcours en recommençant.
function _creerCvRecommencerTout(texteConfirmation) {
  var faire = function () {
    _creerCvToutEffacer();
    if (pageActuelle === 'creer-cv') { pageCreerCv(); } else { naviguerVers('creer-cv'); }
  };
  if (typeof confirmerAction !== 'function') { faire(); return; }
  confirmerAction('Recommencer un CV depuis le début ?', texteConfirmation || 'Vous allez repartir d’une page blanche pour ce CV. Ce que vous avez déjà fait dans ce chemin sera perdu.', 'Recommencer', 'btn-danger', faire);
}
function _creerCvRecitRecommencer() { _creerCvRecommencerTout(); }

// L'état d'un parcours classique (à la main / avec l'assistant) : « votre CV est prêt » ou « vous avez déjà commencé ». `sansPour` (vrai / faux) : seulement ce parcours-là ; null : l'un ou l'autre.
function _creerCvSyntheseClassique(sansPour) {
  var sortie = { html: '', actions: [], etat: null };
  if (typeof dossier === 'undefined' || !dossier || dossier.modeCreation !== 'nouveau') { return sortie; }
  if (typeof sansPour === 'boolean' && !!dossier.creationSansAssistant !== sansPour) { return sortie; }
  var fait = !!dossier.cvTermine;
  var enCours = !!(dossier.objectif && !dossier.cvTermine);
  if (fait) {
    // TACHE (retour utilisateur 2026-09-15) : « Voir mon CV » et « Recommencer » cote a cote, en boutons pleins (_introBlocReprise).
    sortie.etat = 'fait';
    sortie.html = _introBlocReprise('&#10024; Votre CV est prêt.', 'btnCreerCvVoirCv', 'btnCreerCvRecommencerFait', 'Voir mon CV');
    sortie.actions.push({ id: 'btnCreerCvVoirCv', action: function () { dossier.dernierDocumentPrepare = 'cv'; naviguerVers('resultats'); } });
    sortie.actions.push({ id: 'btnCreerCvRecommencerFait', action: function () { _creerCvRecommencerTout('Vous allez repartir d’une page blanche pour ce CV. Votre CV actuel sera perdu.'); } });
  } else if (enCours) {
    sortie.etat = 'cours';
    sortie.html = _introBlocReprise('Vous avez déjà commencé à créer votre CV.', 'btnCreerCvReprendre', 'btnCreerCvRecommencer', 'Reprendre');
    sortie.actions.push({ id: 'btnCreerCvReprendre', action: _creerCvContinuer });
    sortie.actions.push({ id: 'btnCreerCvRecommencer', action: function () { _creerCvRecommencerTout('Vous allez repartir d’une page blanche pour ce CV. Ce que vous avez déjà saisi dans ce chemin sera perdu.'); } });
    if (_creerCvSansAssistant()) {
      sortie.html += '<div class="mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" id="btnCreerCvChangerAvecAssistant">Changer : être aidé par l’assistant</button></div>';
      sortie.actions.push({ id: 'btnCreerCvChangerAvecAssistant', action: function () { dossier.creationSansAssistant = false; if (pageActuelle === 'creer-cv') { pageCreerCv(); } else { naviguerVers(_creerCvRoutePresentation(false)); } } });
    }
  }
  return sortie;
}

// Les trois façons de faire de « Créer un nouveau CV » : source unique de l'ordre (consigne 246 de Denis : 1 avec l'assistant, 2 à partir de mon récit, 3 à la main, sans assistant),
// de la pastille, du titre, de la phrase, de la vidéo et du bouton de départ. Lue par la page commune ; les pages propres de chaque voie gardent leurs textes d'origine.
var CREER_CV_VOIES = [
  { id: 'assistant', num: 1, icone: 'bi-chat-dots', titre: 'Avec l’assistant en ligne', mode: 'Avec l’assistant.',
    phrase: 'Vous remplissez vos informations, puis l’assistant vous aide à les formuler : phrase d’accroche, missions reformulées.',
    situation: '« je veux de l’aide pour bien dire les choses »', departId: 'btnCreerCvAvecAssistant', departLibelle: 'Commencer avec l’assistant &#8594;',
    liste: '<li><strong>Ce que ça fait :</strong> vous remplissez votre objectif, votre parcours et votre projet ; vous copiez un texte, vous le collez chez un assistant en ligne dans un nouvel onglet, puis vous revenez coller sa réponse ici ; vous choisissez un modèle et vous exportez.</li>' +
      '<li><strong>Pour qui :</strong> pour dire plus clairement ce que vous avez fait, avec une phrase d’accroche et des missions bien formulées.</li>' +
      '<li><strong>Ce que ça ne fait pas :</strong> rien ne se remplit tout seul : vous validez chaque étape.</li>' },
  { id: 'recit', num: 2, icone: 'bi-book', titre: 'À partir de mon récit', mode: 'Avec l’assistant.',
    phrase: 'Vous racontez ce que vous avez vécu et fait, avec vos mots, et l’assistant en tire vos expériences et vos compétences.',
    situation: '« je n’ai jamais eu de CV, ou je pars de loin »', departId: 'btnCreerCvRecit', departLibelle: 'Raconter mon parcours &#8594;',
    liste: '<li><strong>Ce que ça fait :</strong> vous racontez au clavier ou à la voix, sans forme imposée ; l’assistant en tire des expériences et des compétences ; pour chacune, vous choisissez la formulation qui vous ressemble.</li>' +
      '<li><strong>Pour qui :</strong> un métier, l’aide à des proches, du bénévolat, une passion suivie longtemps : tout cela contient des compétences. Pour qui n’a jamais eu de CV ou repart de loin.</li>' +
      '<li><strong>Ce que ça ne fait pas :</strong> inventer quoi que ce soit : une compétence n’apparaît que si elle vient de votre récit.</li>' },
  { id: 'main', num: 3, icone: 'bi-pencil', titre: 'À la main, sans assistant', mode: 'Sans assistant.',
    phrase: 'Vous écrivez vous-même vos informations, étape par étape. Rien n’est envoyé nulle part.',
    situation: '« je veux garder la main sur chaque mot »', departId: 'btnCreerCvSansAssistant', departLibelle: 'Commencer à la main &#8594;',
    liste: '<li><strong>Ce que ça fait :</strong> vous écrivez vous-même votre objectif, votre parcours et votre projet, puis vous choisissez un modèle et vous exportez.</li>' +
      '<li><strong>Pour qui :</strong> pour celles et ceux qui veulent garder la main sur chaque mot et qui ont le temps de tout écrire : c’est le chemin le plus long.</li>' +
      '<li><strong>Ce que ça ne fait pas :</strong> aucune phrase d’accroche toute faite, aucune reformulation ; rien n’est envoyé nulle part.</li>' }
];
function _creerCvVoie(id) { return CREER_CV_VOIES.filter(function (v) { return v.id === id; })[0]; }
// Un bloc de voie de la page commune. `depart` : 'bouton' (premier choix), ou une phrase qui remplace le bouton quand un CV est déjà commencé ou terminé (un seul parcours à la fois).
function _creerCvVoiePresentation(id, depart) {
  var v = _creerCvVoie(id);
  var departHTML = (depart === 'bouton')
    ? '<button type="button" class="btn btn-primary" id="' + v.departId + '">' + v.departLibelle + '</button>'
    : '<p class="small mb-0" style="color:var(--text-muted);">' + depart + '</p>';
  return _htmlVoiePresentation({ id: id, pastille: 'Chemin ' + v.num, icone: v.icone, titre: v.titre, mode: v.mode, phrase: v.phrase, situation: v.situation,
    listeHtml: v.liste, departHTML: departHTML, temps: ['creer', id], listeEnFiche: true });
}
// La section des trois voies. `voieEngagee` : l'id de la voie du CV commencé ou terminé (null au premier choix) ; `fait` : ce CV est terminé.
function _creerCvSectionVoies(voieEngagee, fait) {
  var blocs = CREER_CV_VOIES.map(function (v) {
    var depart = 'bouton';
    if (voieEngagee) {
      depart = (v.id === voieEngagee)
        ? (fait ? 'C’est le chemin de votre CV actuel.' : 'Vous avez déjà commencé par ce chemin : utilisez « Continuer » ci-dessus.')
        : 'Pour changer de chemin, utilisez « Recommencer » ci-dessus.';
    }
    return _creerCvVoiePresentation(v.id, depart);
  }).join('');
  return _introBlocSection('&#129517; Trois chemins, chacun avec sa spécificité',
    '<p class="mb-2">Choisissez celui qui correspond à votre situation. ' +
    (voieEngagee ? 'Vous pouvez revoir chaque présentation sans rien changer à votre CV.' : 'Chaque bouton vous mène <strong>directement</strong> dans le chemin.') + '</p>' + blocs);
}
// Départ direct de la voie « À partir de mon récit » : une seule fonction pour le bouton de la page commune (page blanche) et le bouton de la page propre de la voie.
// apres (facultatif) : ce qui suit le demarrage de la session (l'ecran « Candidater » y remet l'objectif deja choisi).
function _creerCvDemarrerRecit(pageBlanche, apres) {
  // Un seul parcours à la fois : arrivé par la recherche avec un CV « à la main » commencé, on ne mêle pas les deux (les drapeaux de l'autre parcours sont remis à zéro ; le contenu déjà saisi reste, comme avant).
  if (pageBlanche && !_creerCvRecitEnCours()) {
    // Arrivé de la page commune : page blanche pour ce parcours (comme les deux autres départs).
    _creerCvToutEffacer();
    if (typeof trackEvenement === 'function') { trackEvenement('mode_creation_choisi', { mode: 'recit' }); }
  }
  if (!_creerCvRecitEnCours() && dossier.modeCreation === 'nouveau') { dossier.modeCreation = null; dossier.creationSansAssistant = false; }
  var demarrer = function () {
    if (typeof demarrerDecouverteCompetences === 'function') { demarrerDecouverteCompetences(); }
    if (typeof apres === 'function') { apres(); }
  };
  // Consigne 698 : le film du chemin est en haut de la première page (la question « Avant de commencer » si elle est posée, sinon la première étape du récit).
  _filmPremierePageDepart('creer-recit', (typeof _decouverteRenduEtape !== 'function' && typeof MC_OUVERT !== 'undefined' && MC_OUVERT === true && typeof missionsChoixPourRecit === 'function') ? 'choix-missions' : 'decouverte');
  // Consigne 408 (lot 4) : une NOUVELLE session du recit commence par la question « qui choisit les missions » ; elle ne demarre qu'apres la reponse.
  if (typeof _decouverteRenduEtape !== 'function' && typeof missionsChoixPourRecit === 'function' && missionsChoixPourRecit(demarrer)) { return; }
  demarrer();
}

// Deux blocs communs à la présentation du module « Créer un nouveau CV » et à celle de chacun de ses parcours (une seule source, jamais recopiés).
function _creerCvBlocEnsuite(fiche) {
  return (fiche ? _introBlocFiche : _introBlocSection)('&#9999;&#65039; Ce que vous pourrez faire ensuite',
    '<ul class="mb-0" style="padding-left:1.25rem;">' +
    '<li>Mettre votre CV en forme : plusieurs modèles, en PDF ou en Word.</li>' +
    '<li>Préparer votre lettre de motivation.</li>' +
    '<li>Vous entraîner aux questions d’un entretien d’embauche.</li>' +
    '</ul>');
}
function _creerCvBlocReperes(fiche) {
  return (fiche ? _introBlocFiche : _introBlocSection)('<i class="bi bi-bookmark-star"></i> Mes Repères',
    '<p class="mb-0">À tout moment, vous pouvez mettre de côté une réflexion utile sur votre parcours (un doute, une idée, une chose à en dire) dans Mes Repères, pour vous ou votre conseiller.</p>');
}
// La présentation du MODULE « Créer un nouveau CV », avant le choix d'une des trois façons de faire (consigne 170, 08/11/2026) : de quoi il s'agit, à quoi ça sert, ce qu'il ne fait pas.
function _creerCvPresentationModuleHaut() {
  return _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.');
}
// Les explications du module, repliées sous les trois chemins : le choix reste en haut de la page, la lecture se fait à la demande (consigne 723, point 7, décision de Denis 06/12/2026).
function _creerCvPresentationModuleBas() {
  return _introBlocFiche('&#127919; À quoi ça sert',
      '<p class="mb-2">Construire un CV complet à partir d’une page blanche : vos expériences, vos compétences, votre projet. À la fin, vous obtenez un CV prêt à enregistrer en PDF ou en Word.</p>' +
      '<p class="mb-2">Vous choisissez ensuite <strong>votre chemin</strong> : être aidé par un assistant en ligne, raconter votre parcours si vous n’avez jamais eu de CV, ou tout écrire vous-même.</p>' +
      _introBlocEncart('&#128196;', 'Les modèles de mise en page sont les nôtres (PDF et Word). Si vous en gardez un avant de commencer, il sera <strong>utilisé tel quel pour fabriquer votre CV</strong>, avec votre texte : vous pourrez ensuite le modifier si vous le voulez. S’ils ne correspondent pas à ce que vous cherchez, vous pouvez à tout moment <strong>copier le texte de votre CV</strong> et le mettre en forme sur une autre plateforme de création de CV. Vous n’êtes jamais bloqué.')) +
    _introBlocChoixCV() +
    _introBlocFiche('&#128203; Ce qui va se passer',
      '<ul class="mb-0" style="padding-left:1.25rem;">' +
      '<li>Vous choisissez votre chemin plus haut : chaque bouton vous mène directement dedans.</li>' +
      '<li>Quel que soit le chemin, vous indiquez votre objectif, vous dites votre parcours et vous précisez votre projet.</li>' +
      '<li>Vous choisissez un modèle de mise en forme et vous exportez votre CV (PDF ou Word). Le détail propre à chaque chemin est sur sa page.</li>' +
      '</ul>') +
    _introBlocFiche('&#128683; Ce que cette partie ne fait pas',
    '<ul class="mb-0" style="padding-left:1.25rem;">' +
    '<li>Elle ne part pas d’un CV que vous avez déjà : pour cela, il y a « Reprendre mon CV ».</li>' +
    '<li>Elle ne porte pas de regard critique sur un CV existant : pour cela, il y a « Un regard sur mon CV » et « Analyser ma candidature ».</li>' +
    '<li>Elle ne rédige pas votre lettre à votre place, phrase par phrase.</li>' +
    '</ul>') + _creerCvBlocEnsuite(true) + _creerCvBlocReperes(true);
}

// Les blocs d'explication d'un parcours classique (le contenu d'origine de la page de présentation de « Créer un nouveau CV », par parcours).
function _creerCvBlocsPresentation(sans) {
  return _introBlocAccroche('<strong>Rien n’est jamais envoyé sans votre accord.</strong> Vous verrez chaque étape avant qu’elle se produise, et vous pourrez tout modifier.') +
    _introBlocSection('&#127919; À quoi ça sert',
      '<p class="mb-2">Construire un CV complet à partir de zéro : vos expériences, vos compétences, votre projet. À la fin, vous obtenez un CV prêt à mettre en forme, puis vous pourrez préparer votre lettre de motivation et votre entretien.</p>' +
      _introBlocEncart('&#128196;', 'Les modèles de mise en page sont les nôtres (PDF et Word). S’ils ne correspondent pas à ce que vous cherchez, vous pouvez à tout moment <strong>copier le texte de votre CV</strong> et le mettre en forme sur une autre plateforme de création de CV. Vous n’êtes jamais bloqué.')) +
    _introBlocChoixCV() +
    _introBlocSection('&#128203; Ce qui va se passer',
      '<ul class="mb-0" style="padding-left:1.25rem;">' +
      '<li>Vous indiquez votre objectif : le poste ou le type de poste que vous visez.</li>' +
      '<li>Vous racontez votre parcours : ce que vous avez fait, où, dans quelles conditions.</li>' +
      '<li>Vous précisez votre projet et vos attentes.</li>' +
      (sans
        ? '<li>Vous écrivez tout à la main : aucun assistant en ligne n’intervient, rien n’est envoyé nulle part.</li>'
        : '<li>Un assistant en ligne vous aide à formuler tout cela de façon professionnelle : une phrase d’accroche, des missions reformulées, des compétences mises en situation.</li>') +
      '<li>Vous choisissez la mise en forme (le modèle que vous avez gardé avant de commencer, s’il y en a un, est déjà posé avec votre texte) et vous exportez votre CV (PDF ou Word).</li>' +
      '</ul>') +
    _introBlocSection('&#128683; Ce que ce chemin ne fait pas',
      '<ul class="mb-0" style="padding-left:1.25rem;">' +
      '<li>Il ne part pas d’un CV que vous auriez déjà : ici, on écrit tout ensemble, depuis le début.</li>' +
      '<li>Il ne porte pas de regard critique sur un CV existant.</li>' +
      '<li>Il ne rédige pas votre lettre à votre place, phrase par phrase.</li>' +
      (sans ? '<li>Il ne propose pas de phrase d’accroche toute faite : vous l’écrivez, ou vous vous en passez.</li>' : '') +
      '</ul>') +
    _creerCvBlocEnsuite() + _creerCvBlocReperes() +
    _introBlocSection('&#128172; Comment ça se passe concrètement',
      '<p class="mb-0">Vous avancez page par page. Une barre en haut montre où vous en êtes, et vous pouvez revenir à une étape déjà faite quand vous voulez. ' +
      (sans ? 'L’application ne remplit rien toute seule : vous validez chaque étape.'
        : 'Pour la partie assistant, vous copiez un texte, vous le collez chez un assistant en ligne dans un nouvel onglet, puis vous revenez coller sa réponse ici. L’application ne remplit rien toute seule : vous validez chaque étape.') + '</p>');
}

// La page de présentation d'un parcours classique. Départ dans la barre du bas ; si le parcours est déjà commencé : « Continuer / Recommencer » ; en détour : « Revenir au module ».
function _creerCvPresentationRendre(sans) {
  var enDetour = !!(_creerCvDetour && dossier.modeCreation === 'nouveau');
  var synth = enDetour ? { html: '', actions: [], etat: null } : _creerCvSyntheseClassique(sans);
  var config = {
    temps: ['creer', sans ? 'main' : 'assistant'],   // repères de temps et d'autonomie du chemin (consigne 677)
    carteRetour: 'mesdocuments',
    routeRetour: 'creer-cv',   // « Retour » : la page des trois parcours
    detour: enDetour,
    detourLogo: sans ? 'bi-pencil' : 'bi-chat-dots',
    detourBoutonId: 'btnCreerCvRevenirModuleHaut',
    detourCtaId: 'btnCreerCvRevenirModuleBas',
    onRevenir: _creerCvRevenirModule,
    onRevenirExpr: '_creerCvRevenirModule()',
    titre: sans ? '<i class="bi bi-pencil"></i> Créer mon CV à la main, sans assistant' : '<i class="bi bi-chat-dots"></i> Créer mon CV avec l’assistant en ligne',
    sousTitre: sans ? 'Vous écrivez vous-même vos informations, étape par étape. Rien n’est envoyé nulle part.' : 'Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler.',
    video: sans ? 'creer-main' : 'creer-assistant',
    etapes: _creerCvListeEtapes(sans),
    ctaId: 'btnCreerCvCommencer',
    ctaLabel: 'Commencer mon CV &#8594;',
    ctaMasque: !!synth.etat,
    syntheseHTML: synth.html,
    actionsSynthese: synth.actions,
    onCta: function () { _creerCvRecommencer(sans); },
    blocsHTML: _creerCvBlocsPresentation(sans)
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
}
function pageCreerCvMain() { _creerCvPresentationRendre(true); }
function pageCreerCvAssistant() { _creerCvPresentationRendre(false); }

function pageCreerCv() {
  _creerCvDetour = false; _creerCvDetourRetourRoute = null;
  _filmPremierePage = null;   // la page des trois chemins efface le film de la première page (consigne 698)
  var recitFait = _creerCvRecitFait();
  var recitEnCours = _creerCvRecitEnCours();
  var classique = _creerCvSyntheseClassique(null);
  var syntheseHTML = '';
  var actionsSynthese = [];
  // La voie du CV commencé ou terminé (un seul parcours à la fois) : null au premier choix.
  var voieEngagee = null;
  if (recitFait) {
    // « À partir de mon récit » est allé au bout : le CV est prêt (même bandeau que le CV fait à la main).
    voieEngagee = 'recit';
    syntheseHTML = _introBlocReprise(
      '&#128161; Votre CV est prêt : vous l’avez construit à partir de votre récit.',
      'btnCreerCvRecitVoir', 'btnCreerCvRecitRecommencerFait', 'Voir mon CV');
    actionsSynthese.push({ id: 'btnCreerCvRecitVoir', action: function () { dossier.dernierDocumentPrepare = 'cv'; naviguerVers('resultats'); } });
    actionsSynthese.push({ id: 'btnCreerCvRecitRecommencerFait', action: _creerCvRecitRecommencer });
  } else if (recitEnCours) {
    // Session vivante : « Continuer » rouvre l'étape quittée, sans le second encart de reprise du module.
    voieEngagee = 'recit';
    syntheseHTML = _introBlocReprise(
      'Vous avez déjà commencé à créer votre CV à partir de votre récit.',
      'btnCreerCvRecitContinuer', 'btnCreerCvRecitRecommencer', 'Reprendre');
    actionsSynthese.push({ id: 'btnCreerCvRecitContinuer', action: function () { if (typeof decouverteRepriseContinuer === 'function') { decouverteRepriseContinuer(); } else { naviguerVers('decouverte'); } } });
    actionsSynthese.push({ id: 'btnCreerCvRecitRecommencer', action: _creerCvRecitRecommencer });
  } else if (classique.etat) {
    voieEngagee = _creerCvSansAssistant() ? 'main' : 'assistant';
    syntheseHTML = classique.html;
    actionsSynthese = classique.actions;
  }
  var fait = !!(recitFait || classique.etat === 'fait');
  var haut = _creerCvPresentationModuleHaut();
  var voies = _creerCvSectionVoies(voieEngagee, fait);
  var modelesHTML = '';
  if (!voieEngagee) {
    // Premier choix : trois façons de faire, chacune avec sa vidéo et son bouton de départ, qui mène DIRECTEMENT dans le parcours (consigne 192 / 246).
    actionsSynthese.push({ id: 'btnCreerCvAvecAssistant', action: function () { _creerCvRecommencer(false); } });
    actionsSynthese.push({ id: 'btnCreerCvRecit', action: function () { _creerCvDemarrerRecit(true); } });
    actionsSynthese.push({ id: 'btnCreerCvSansAssistant', action: function () { _creerCvRecommencer(true); } });
    // « Voir nos modèles de CV » (modules/cv-modeles-gardes) : sous les trois voies, valable pour toutes ; jusqu'à 5 modèles gardés, retrouvés avec le texte de la personne.
    if (typeof mgHtmlBlocIntro === 'function') {
      modelesHTML = mgHtmlBlocIntro();
      actionsSynthese = actionsSynthese.concat(mgActionsIntro(pageCreerCv));
    }
  }
  var config = {
    temps: 'creer',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'mesdocuments',
    titre: '<i class="bi bi-stars"></i> Créer un nouveau CV',
    sousTitre: 'On part d’une page blanche. Trois chemins : choisissez celui qui vous convient. Vous pourrez toujours recommencer autrement.',
    video: 'creer',
    etapes: _creerCvEtapes(),
    ctaId: 'btnCreerCvCommencer',
    ctaLabel: 'Commencer mon CV &#8594;',
    ctaMasque: true,
    sansMultilingue: true,
    // Un travail déjà commencé ou terminé : son encart « Continuer / Recommencer » reste en tête ; sinon la présentation d'abord, puis les trois façons de faire, puis les modèles.
    syntheseHTML: voieEngagee ? (syntheseHTML + haut + voies) : (haut + voies + modelesHTML),
    actionsSynthese: actionsSynthese,
    onCta: _creerCvRecommencer,
    blocsHTML: _creerCvPresentationModuleBas()
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('creer_cv_intro_affichee'); }
}

// --- Bloc 1.2 : page "Preparer" DEPLIANTE (remplace les 4 sous-ecrans de
// la modale ouvrirAssistantDepotCV pour le cas texte / copier-coller ;
// modale gardee en repli photo/scan). Reprend la structure et les classes
// de htmlBilanPreparer() (js/app.js), meme langage visuel. Le CTA reutilise
// structurerTexteExistant() (data/metiers.js) : texte deja relu -> etape 3
// du wizard (choix assistant + import extraction-cv.md) -> objectif. -----
function _prepLERendreDepot() {
  if (!_prepLEEtat) {
    _prepLEEtat = { cvTexte: null, dejaRelu: false, relectureFaite: false, situationTouchee: false };
  }
  // La personne s'est engagee dans ce parcours : le mode ('pret' / 'maj' /
  // 'reformuler') est fixe des maintenant (comme le handler "nouveau" le
  // fait a l'entree).
  // DECISION (chantier « Reformuler et presenter mon CV », etape 3, 2026-09-07) :
  // 'reformuler' garde les semantiques 'maj' pour dossier.modeCreation (CV
  // considere complet, carte CV non verrouillee, sorties PDF/Word). Le
  // branchement propre au module (page "Preparer", ecrans post-reponse) se
  // fait sur _prepLEMode / la route 'reformuler-cv', JAMAIS via une 4e
  // valeur de modeCreation -- eviter d'auditer les ~40 lecteurs existants.
  if (typeof dossier !== 'undefined' && dossier) {
    dossier.modeCreation = (_prepLEMode === 'reformuler') ? 'maj' : _prepLEMode;
    // TACHE (retour Denis 2026-09-19, bug reprise partagee "Reformuler"/
    // "Mettre a jour") : 'reformuler' et 'maj' ecrivent tous deux
    // dossier.modeCreation = 'maj' (aliasing decide ci-dessus) -- rien ne
    // disait ensuite QUI avait reellement produit cette valeur. _prepLEMode
    // ne peut pas servir de signal a la lecture (pageMettreAJourCv()/
    // pageReformulerCv() l'ecrasent tous deux inconditionnellement a chaque
    // rendu, avant meme d'atteindre _majCvRendreIntro()/_reformulerCvRendreIntro()).
    // dossier._modeCreationVia fige ici, au seul point d'ecriture de
    // dossier.modeCreation pour ce trio, le _prepLEMode REEL du moment :
    // seule source de verite pour distinguer les deux plus loin.
    dossier._modeCreationVia = _prepLEMode;
    // Le signal « ce CV vient de Reformuler » ne survit pas a un autre parcours du CV (sinon la page « Vos documents » prendrait la barre de Reformuler).
    if (_prepLEMode !== 'reformuler') { dossier._origineReformuler = false; }
    _oublierRouteRepriseParcours();
  }
  app.innerHTML = htmlPreparerLettreEntretienDepliante();
  brancherPreparerLettreEntretienDepliante();
  if (typeof trackEvenement === 'function') {
    var evtDepot = _reprendreCvActif ? 'reprendre_cv_depot_affiche' : _prepLEMode === 'maj' ? 'mettre_a_jour_cv_depot_affiche'
      : (_prepLEMode === 'reformuler' ? 'reformuler_cv_depot_affiche' : 'preparer_lettre_entretien_depot_affiche');
    trackEvenement(evtDepot);
  }
}

// Depot du CV EN PAGE (brique htmlDepotCVEnPage, consigne 28, 30/10/2026) pour les trois modes de la page « Preparer » (version rapide, mise a jour, reformulation) :
// plus de fenetre de depot ni de fenetre de relecture. Le texte n'est garde qu'une fois relu et enregistre.
var _prepLEEtatDepotVu = null;
function _prepLEDepotCfg() {
  var etat = _prepLEEtat;
  // Une nouvelle session de la page (etat remis a zero ailleurs) repart d'un depot neuf.
  if (_prepLEEtatDepotVu !== etat) { _prepLEEtatDepotVu = etat; if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('prepLE'); } }
  var texteApp = '';
  if (!(etat.cvTexte) && typeof cvDisponible === 'function' && cvDisponible()) {
    texteApp = (dossier.experiences && dossier.experiences.length && typeof texteCvDuDossier === 'function') ? texteCvDuDossier() : (dossier.cvTexte || '');
    texteApp = String(texteApp || '').trim();
  }
  return {
    cle: 'prepLE',
    ensuite: (_prepLEMode === 'maj' && _reprendreCvActif) ? 'Vous choisissez ensuite ce que vous voulez en faire.' : ((_prepLEMode !== 'maj' && _prepLEMode !== 'reformuler') ? 'Vous choisissez ensuite ce que vous voulez préparer en premier.' : 'Vous dites ensuite pourquoi vous faites ce CV.'),
    titreDocument: 'CV',
    avecIdentite: true,
    fait: !!(etat.cvTexte && etat.relectureFaite),
    nomFait: etat.cvNom || '',
    texteFait: etat.cvTexte || '',
    texteARelire: (etat.cvTexte && !etat.relectureFaite) ? etat.cvTexte : '',
    nomARelire: 'CV déjà dans l’application',
    raccourciTexte: texteApp,
    jeNaiPasDeCv: (typeof _candBoutonSansCv === 'function') ? _candBoutonSansCv() : undefined,
    rerender: function () { _prepLERendreDepot(); },
    onDocumentPrepare: function (res) {
      var valeur = res && (res.valeur != null ? res.valeur : res.texte);
      if (typeof valeur === 'string' && valeur.trim()) {
        etat.cvTexte = valeur;
        etat.cvFichier = (res && res.fichier) || null;   // la voie 3 de « Reprendre mon CV » relit un PDF en gardant ses lignes
        etat.cvNom = (res && res.nomFichier) ? String(res.nomFichier) : '';
        etat.dejaRelu = true;
        etat.relectureFaite = true;
        etat.forcerNouveauDepotCv = false;
      }
      _prepLERendreDepot();
    }
  };
}

// Protocole de test du 11/11/2026 (constat D4) : la raison affichée sous « Continuer » (grisé) dit ce qui manque RÉELLEMENT, avec les mêmes conditions que l'activation du bouton.
function _prepLERaisonBlocage(c) {
  var r = [];
  if (!c.cvPresent) { r.push('déposer votre CV'); } else if (!c.relu) { r.push('relire votre CV'); }
  if (c.estPret && !c.choixRapide) { r.push('choisir ce que vous voulez préparer'); }
  if (c.avecObjectif && (!c.estPret || c.choixRapide)) {
    if (!c.situationConnue) { r.push('choisir votre situation dans la partie « Votre objectif » de cette page'); }
    else if (c.stageATrancher) { r.push('dire de quel type de stage il s’agit dans la partie « Votre objectif » de cette page'); }
    else if (!c.reformulerCibleOk) { r.push(c.posteStageManquant ? 'indiquer le métier ou le domaine visé dans la partie « Votre objectif » de cette page' : 'indiquer le métier visé (ou plusieurs métiers) dans la partie « Votre objectif » de cette page'); }
    else if (c.accesBloque) {
      // Même condition que celle qui décide, après la réponse de l'assistant, d'envoyer ou non vers l'écran « Votre objectif » (etatAccesRevelation) : le bouton reste grisé tant qu'elle n'est pas remplie, pour éviter ce détour (décision de Denis, 11/11/2026).
      r.push((typeof metierCibleSaisiSansDomaine === 'function' && metierCibleSaisiSansDomaine()) ? 'choisir le domaine le plus proche de votre métier' : (dossier.typeRecherche || !dossier.modeRecherche ? 'préciser votre recherche dans la partie « Votre objectif » de cette page' : 'dire si vous vous adressez à une entreprise précise ou non'));
    }
  }
  return r.length ? 'Il reste à ' + r.join(' et à ') + '.' : '';
}
function htmlPreparerLettreEntretienDepliante() {
  var etat = _prepLEEtat;
  var estReprendre = (_prepLEMode === 'maj' && _reprendreCvActif);   // F9 : entree unique « Reprendre mon CV »
  var estMaj = (_prepLEMode === 'maj');
  var estReformuler = (_prepLEMode === 'reformuler');
  // Lot 4a (25/10/2026) : « Reformuler » et « Reprendre mon CV, voie 1 » (mise a jour) choisissent l'objectif AVANT le premier passage chez l'assistant, avec le meme composant que la lettre.
  // Version rapide (« pret ») aussi (Lot 4b) : parcours choisi, puis objectif, puis seulement le premier passage chez l'assistant.
  var estPret = (!estMaj && !estReformuler);
  var avecObjectif = estReformuler || (estMaj && !estReprendre) || estPret;
  var choixRapide = estPret ? (dossier.pretChoixPremier || null) : null;
  var logoModule = estReformuler ? 'bi-brush' : (estMaj ? 'bi-pencil-square' : 'bi-file-earmark-check');
  var navEtapes = estReprendre ? REPRENDRE_CV_NAV_ETAPES : (estReformuler ? REFORMULER_CV_NAV_ETAPES
    : (estMaj ? MAJ_CV_NAV_ETAPES : PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES));
  var cvPresent = !!etat.cvTexte;
  var relu = !!etat.relectureFaite;
  // Mode 'reformuler' : bloc 3 = "poste ou domaine vise", NECESSAIRE
  // (au moins l'un des deux), au lieu de "Pourquoi ce CV ?".
  var rc = (typeof dossier !== 'undefined' && dossier.rechercheCandidature) || {};
  var formationVisee = String(((typeof dossier !== 'undefined' && dossier.formation) || {}).poste || '').trim();
  // Logique des cartes (retour Denis 2026-09-30) : offre, spontanee et changement de metier montrent le panneau « metier ou domaine,
  // offre » ; stage attend d'abord le type de stage (formation ou immersion) ; stage, alternance et formation montrent ensuite les
  // memes champs que « Votre objectif » de la creation de CV (organisme, adresse, dates...).
  var objRef = (typeof dossier !== 'undefined') ? dossier.objectif : null;
  var stageFamilleRef = (objRef === 'stage' || objRef === 'pmsmp');
  var estFormationRef = (objRef === 'formation');
  var stageATrancher = stageFamilleRef && !!dossier._typeStageATrancher;
  var reformulerCibleOk;
  // 11/11/2026 (consigne 253) : stage, alternance et immersion exigent le métier ou le domaine visé, saisi ici même (champ « Métier ou domaine visé »), comme sur « Votre objectif » : plus de fenêtre « Aucun métier ciblé » ensuite.
  var posteStageRequis = !!(stageFamilleRef || objRef === 'alternance');
  var detailsStageRef = (posteStageRequis && typeof CLE_DETAILS !== 'undefined' && dossier[CLE_DETAILS[objRef]]) || {};
  var posteStageManquant = posteStageRequis && !stageATrancher && !String(detailsStageRef.poste || '').trim();
  if (stageFamilleRef) { reformulerCibleOk = !stageATrancher && !posteStageManquant; }
  else if (objRef === 'alternance') { reformulerCibleOk = !posteStageManquant; }
  else if (estFormationRef) { reformulerCibleOk = true; }  // la formation visee aide l'assistant mais ne bloque pas (comme a la creation de CV)
  else {
    reformulerCibleOk = !!(
      (dossier.metierCible && dossier.metierCible.trim()) ||
      (dossier.secteurCible && dossier.secteurCible.trim()) ||
      (rc.reformulerPoste && rc.reformulerPoste.trim()) ||
      (rc.reformulerSecteur && rc.reformulerSecteur.trim()));
  }
  var situationConnue = !!(typeof dossier !== 'undefined' && dossier.objectif);
  // Reformuler n'envoie pas vers « Votre objectif » après l'assistant : seule la mise à jour (Reprendre voie 1) et la version rapide dépendent de etatAccesRevelation().
  var accesBloque = !estReformuler && avecObjectif && situationConnue && reformulerCibleOk && typeof etatAccesRevelation === 'function' && !etatAccesRevelation().accessible;
  // État de « Continuer » selon que le metier ou le domaine vise (stage, alternance, immersion) est renseigne ou non (source unique du rendu et de la mise a jour en direct).
  var _prepLEContexteRaison = function (posteManquant) {
    return { cvPresent: cvPresent, relu: relu, estPret: estPret, choixRapide: choixRapide, avecObjectif: avecObjectif, situationConnue: situationConnue,
      reformulerCibleOk: reformulerCibleOk || (posteStageManquant && !posteManquant), accesBloque: accesBloque, stageATrancher: stageATrancher, posteStageManquant: posteManquant };
  };
  var _prepLEPeutContinuer = function (posteOk) {
    var cibleOk = posteStageManquant ? (posteOk && true) : reformulerCibleOk;
    return !!(cvPresent && relu && (!avecObjectif || (cibleOk && situationConnue && !accesBloque)) && (!estPret || choixRapide));
  };
  var objectifLabel = '';
  if (situationConnue && typeof OBJECTIF_CHOIX_CANDIDATURE !== 'undefined') {
    var o = OBJECTIF_CHOIX_CANDIDATURE.filter(function (x) { return x.id === dossier.objectif; })[0];
    objectifLabel = o ? o.title : dossier.objectif;
  }
  var n = 0;
  var blocs = [];

  // ---------- Bloc 1 : Votre CV ----------
  n++;
  blocs.push(
    '<details class="bloc-depli' + (cvPresent ? ' bd-ok' : '') + '" id="prepLEBloc1"' + (ouvertBlocDepliManuel(etat, 'bloc1', !cvPresent) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">' + n + '</span><span class="preparer-titre">Votre CV</span>' +
    '<span class="pilule-etat ' + (cvPresent ? 'pe-ok">Déposé &middot; vous pouvez le changer' : 'pe-attente">À déposer') + '</span></summary>' +
    '<div class="bloc-depli-corps">' +
    (typeof htmlDepotCVEnPage === 'function' ? htmlDepotCVEnPage(_prepLEDepotCfg()) : '') +
    '</div></details>'
  );

  // ---------- Bloc 3 ----------
  n++;
  var blocObjectifRapide = null;   // version rapide : ce bloc vient APRES le choix du parcours
  if (avecObjectif) {
    // TACHE (retour utilisateur 2026-09-16) : fusion de l'ancien bloc 3
    // ("Le poste ou le domaine que vous visez", 2 champs texte libres
    // remplissables en meme temps -- incoherent : Denis voulait un VRAI
    // choix, pas les deux a la fois) et de l'ancien bloc 4 ("L'offre
    // visee") en un seul bloc -- l'offre visee suit directement, "dans la
    // continuite". "Domaine" passe d'un champ libre a un menu (SECTEURS_APP,
    // deja la liste controlee/partagee des 21 secteurs -- LECONS 13, jamais
    // une 2e liste) + "Autre" en repli texte libre, meme patron EXACT que
    // "Type de structure" du bloc offre juste en dessous
    // (bilanCorpsCiblageOffreHTML(), #ciblageTypeStructure/Autre).
    // etat.reformulerCibleType (transitoire, comme etat.cvTexte) retient le
    // choix entre les 2 rendus de cet ecran -- devine a partir des donnees
    // deja saisies (anciennes sessions a 2 champs remplis : "poste"
    // l'emporte, rien n'est perdu, le domaine reste rempli sous l'autre
    // onglet) la toute premiere fois seulement.
    // TACHE (panneau Candidature partage, 2026-09-29, DECISION DE DENIS) :
    // metier ou domaine + offre, avec le MEME panneau que « Votre objectif »
    // (briques partagees de js/app.js), sans situation, entreprise, site,
    // type de structure, civilite ni couleur (le prompt reformuler-cv.md ne
    // les lit pas). Les donnees vont dans les champs globaux
    // (dossier.metierCible / secteurCible / rechercheCandidature), relus par
    // _reformulerCvContexteTexte(). Remplace les anciens champs propres
    // (reformulerPoste / reformulerSecteur).
    var htmlBlocObjectif = (      '<details class="bloc-depli' + ((reformulerCibleOk && situationConnue) ? ' bd-ok' : '') + '" id="' + (estPret ? 'prepLEBloc4' : 'prepLEBloc3') + '"' + (ouvertBlocDepliManuel(etat, estPret ? 'bloc4' : 'bloc3', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">' + (estPret ? n + 1 : n) + '</span><span class="preparer-titre">Votre objectif</span>' +
      '<span class="preparer-oblig">nécessaire</span>' +
      '<span class="pilule-etat ' + ((reformulerCibleOk && situationConnue) ? 'pe-ok">Renseigné' : 'pe-info">Nécessaire pour adapter le vocabulaire') + '</span></summary>' +
      '<div class="bloc-depli-corps">' +
      // Version rapide, consigne 698 : le film du chemin choisi est ici, sur la page du choix, des que la carte est choisie.
      (estPret && choixRapide && typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation('pret-' + choixRapide) : '') +
      // Decision Denis 2026-09-30 : la situation (les six cartes) est choisie ICI, avant le passage a l'assistant, pour qu'il adapte
      // le vocabulaire des competences ; l'ecran « Votre objectif » de la fin du parcours n'est plus montre (voir _reformulerCvVersModele).
      (objectifDeCandidaterActif() ? '' : '<p>Dites pourquoi vous ' + (estPret ? 'préparez ce document' : 'faites ce CV') + ' : cela permet à l’assistant d’adapter le vocabulaire de vos compétences. Selon votre choix, quelques questions apparaissent ensuite.</p>') +
      htmlCartesSituationOuRappel('data-prepel-situation') +
      // Lot 4a : le composant « Votre candidature » de la lettre, tel quel. Reformuler n'a pas besoin de la civilite du recruteur ni de la couleur de l'entreprise (son prompt ne les lit pas) ;
      // la mise a jour (Reprendre, voie 1) les garde, comme « Votre objectif » du CV. « Vos appuis » n'est plus propose ici (decision de Denis, 28/10/2026) : une seule fois, a « Vos documents ».
      '<div id="prepLEReformulerPanneau" class="mt-3">' +
      (!objRef ? '' : htmlCandidatureComposant({ sansCiviliteCouleur: estReformuler, avecMetierVise: !(objectifDeCandidaterActif() && posteCibleActuel()) })) +
      '</div>' +
      '</div></details>');
    if (estPret) {
      // Deverrouillage progressif (Lot 5) : la partie 3 n'apparait qu'une fois la 2 ouverte (CV depose et relu), puis reste desactivee jusqu'au choix du parcours.
      blocObjectifRapide = choixRapide ? htmlBlocObjectif
        : '<details class="bloc-depli" id="prepLEBloc4"><summary><span class="preparer-num">' + (n + 1) + '</span><span class="preparer-titre">Votre objectif</span>' +
          '<span class="pilule-etat pe-attente">Choisissez d’abord ce que vous voulez préparer</span></summary>' +
          '<div class="bloc-depli-corps"><p class="preparer-detail">Ce point se débloque dès que vous avez choisi, ci-dessus, la lettre de motivation ou la fiche d’entretien.</p></div></details>';
    } else { blocs.push(htmlBlocObjectif); }
  }
  // TACHE (retour utilisateur 2026-09-16, "des informations qui sont en
  // double... pourquoi ce CV, on peut completement l'enlever, parce
  // qu'apres le premier passage IA, on se retrouve sur les memes cartes")
  // : les anciens blocs 3 ("Pourquoi ce CV ?", memes 6 cartes que
  // OBJECTIF_CHOIX_CANDIDATURE) et 4 ("L'offre visee", meme
  // bilanCorpsCiblageOffreHTML()) retires pour 'pret'/'maj' -- strict
  // doublon de ce que "Votre objectif" (pageObjectif(), js/app.js) offre
  // deja juste apres, en mieux (elle ajoute meme le choix precis du
  // metier/domaine, la civilite du recruteur et la couleur d'entreprise,
  // absents ici). Non touche pour 'reformuler' : son bloc 3 fusionne
  // (voir ci-dessus) un besoin different, necessaire des l'appel a
  // l'assistant pour orienter le vocabulaire de la reformulation elle-meme
  // -- 'objectif' arrive trop tard pour ce role.
  // TACHE (retour utilisateur 2026-09-16, "avant d'aller au niveau
  // d'assistant, que la personne choisisse clairement pourquoi elle est
  // la -- lettre de motivation ou preparation d'entretien") : uniquement
  // 'pret' (le seul des 3 modes ou lettre ET entretien sont deux issues
  // egalement possibles des le depart, le CV n'etant jamais modifie).
  // N'importe jamais rien, ne bloque jamais "Choisir mon assistant" (le
  // parcours continue a l'identique quel que soit le choix) : sert
  // seulement a orienter par quel document commencer, et a proposer
  // ensuite l'autre en "Et maintenant ?" (voir suggestionSuivante(),
  // js/app.js).
  if (!estMaj && !estReformuler) {
    // TACHE (retour utilisateur 2026-09-16, suite : "je veux les 2 options
    // sous forme de cartes bien visibles, je ne peux pas choisir
    // d'assistant tant que je n'ai pas choisi un parcours -- encore mieux,
    // enleve completement le bouton Choisir l'assistant, le clic sur une
    // carte fait continuer") : les 2 jetons discrets sont remplaces par 2
    // GRANDES cartes (.carte-objectif, memes classes que "Votre objectif" --
    // deja approuvees par Denis, jamais un style invente ici) ; le bouton
    // "Choisir mon assistant" du pied de page (voir plus bas) disparait
    // pour 'pret' -- le clic sur une carte EST directement l'action
    // "continuer vers l'assistant" (voir son cablage, _prepLEVersAssistant
    // dans brancherPreparerLettreEntretienDepliante()). Desactivees tant
    // que le CV n'est pas depose ET relu (memes conditions que l'ancien
    // bouton) : impossible de choisir un parcours avant d'avoir un CV a
    // transmettre.
    var choixPremier = dossier.pretChoixPremier || null;
    var pretPeutContinuer = cvPresent && relu;
    var pretMsgBloquee = 'Carte bloquée : déposez d’abord votre CV (point 1), puis vous pourrez choisir.';
    blocs.push(
      '<details class="bloc-depli' + (choixPremier ? ' bd-ok' : '') + '" id="prepLEBloc3"' + (ouvertBlocDepliManuel(etat, 'bloc3', !choixPremier) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">' + n + '</span><span class="preparer-titre">Que voulez-vous préparer en premier ?</span>' +
      '<span class="preparer-oblig">conseillé</span>' +
      '<span class="pilule-etat ' + (choixPremier ? 'pe-ok">' + (choixPremier === 'lettre' ? 'Chemin 1 : lettre' : 'Chemin 2 : fiche') : 'pe-info">À choisir') + '</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p>Version rapide, à partir de votre CV seul. Cliquez sur une carte pour choisir ; vous pourrez préparer l’autre ensuite.</p>' +
      (pretPeutContinuer ? '' : '<p class="preparer-detail" id="prepLEVoieMsg"><strong>Les deux cartes sont bloquées pour l’instant :</strong> déposez d’abord votre CV (point 1 ci-dessus). Il sera relu à ce moment-là, puis vous pourrez choisir.</p>'.replace(/\bpoint ([1-9])\b/, function (tout, n) { return htmlPastillesPoints(tout, true); })) +
      '<div class="grille-objectif grille-objectif--deux">' +
      PARCOURS_RAPIDES.map(function (p) {
        return '<button type="button" class="carte-objectif' + (choixPremier === p.id ? ' carte-objectif--actif' : '') + (pretPeutContinuer ? '' : ' carte-objectif--bloquee') + '" data-pret-choix-premier="' + p.id + '"' +
          (pretPeutContinuer ? '' : ' aria-disabled="true" title="' + pretMsgBloquee + '"') + '>' +
          _pastilleParcoursRapide(p.id) + '<i class="bi ' + p.icone + '" aria-hidden="true"></i>' + (typeof htmlRepereTempsChemin === 'function' ? htmlRepereTempsChemin('rapide', p.id, true) : '') +
          '<span class="carte-objectif-titre">' + p.titre + '</span>' +
          '<span class="carte-objectif-desc"><strong>' + p.mode + '</strong> ' + p.phrase + '</span></button>';
      }).join('') +
      '</div>' +
      '</div></details>'
    );
    if (blocObjectifRapide) { blocs.push(blocObjectifRapide); }
  }

  // F9 : « Reprendre mon CV » : bloc 2 = les trois voies (cartes, comme « Pourquoi etes-vous ici ? » de « Preparer ma lettre et mon entretien »), actives une fois le CV
  // depose ET relu. La troisieme voie arrive avec le chantier « CV sans assistant ».
  if (estReprendre) {
    var voiePeutContinuer = cvPresent && relu;
    var voieMsgBloquee = 'Chemin bloqué : déposez d’abord votre CV (point 1), puis vous pourrez choisir.';
    // Pas de n++ : le compteur a deja avance pour ce bloc (la verification du texte est integree au bloc 1, il n'y a donc pas de « 2 » sauté).
    blocs.push(
      '<details class="bloc-depli" id="prepLEBloc2"' + (ouvertBlocDepliManuel(etat, 'bloc2', voiePeutContinuer) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">' + n + '</span><span class="preparer-titre">Que voulez-vous faire de votre CV ?</span>' +
      '<span class="preparer-oblig">à choisir</span><span class="pilule-etat pe-info">À choisir</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p>Trois chemins différents : choisissez-en un en cliquant sur sa carte. Votre CV déposé reste là : vous pourrez changer d’avis sans le redéposer.</p>' +
      (voiePeutContinuer ? '' : '<p class="preparer-detail" id="reprendreVoieMsg"><strong>Les trois chemins sont bloqués pour l’instant :</strong> déposez d’abord votre CV (point 1 ci-dessus). Il sera relu à ce moment-là, puis vous pourrez choisir.</p>'.replace(/\bpoint ([1-9])\b/, function (tout, n) { return htmlPastillesPoints(tout, true); })) +
      '<div class="grille-objectif">' +
      REPRENDRE_CV_VOIES.map(function (v) {
        var bloquee = !voiePeutContinuer || (v.id === 'sans' && !(typeof CSA_OUVERT !== 'undefined' && CSA_OUVERT));   // la voie 3 reste fermee tant que CSA_OUVERT est faux (Lot 7, sous-lot 7b)
        return '<button type="button" class="carte-objectif' + (bloquee ? ' carte-objectif--bloquee' : '') + '" data-reprendre-voie="' + v.id + '"' +
          (bloquee ? ' aria-disabled="true" title="' + (voiePeutContinuer ? 'Ce chemin n’est pas encore ouvert.' : voieMsgBloquee) + '"' : '') + '>' +
          _reprendreCvPastilleVoie(v.id) + '<i class="bi ' + v.icone + '" aria-hidden="true"></i>' + (typeof htmlRepereTempsChemin === 'function' ? htmlRepereTempsChemin('reprendre', v.id, true) : '') +
          '<span class="carte-objectif-titre">' + v.titre + '</span><span class="carte-objectif-desc"><strong>' + v.mode + '</strong> ' + v.phrase + '</span></button>';
      }).join('') +
      '</div>' +
      '</div></details>'
    );
  }

  // Barre d'etapes du module (Preparer = etape 0) + bouton "Revoir la
  // presentation" JUSTE EN DESSOUS -- exactement le meme placement et le
  // meme rendu que le Bilan / Coherence / Comparer (barre d'etapes puis
  // bande-reprise-module, en tete du contenu du module), pour ne jamais
  // confondre avec les boutons d'application en haut de la page.
  var barreHaut = barreEtapesModule(navEtapes, 0, estReformuler ? _reformulerCvOptionsBarre() : (estReprendre ? null : { routeParIndex: _prepLERouteEtape }));
  var boutonPres = '<div><button type="button" id="btnPrepLERevoirPres" class="btn-revoir-module">' +
    '<i class="bi ' + logoModule + '"></i> Revoir la présentation</button></div>' +
    (typeof noteRevoirModuleDejaVue === 'function' && !noteRevoirModuleDejaVue()
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button></div>'
      : '');
  var bandePres = (typeof htmlBandeRepriseModule === 'function') ? htmlBandeRepriseModule(boutonPres, '') : boutonPres;

  return '<div class="page-catalogue-contenu bilan-preparer">' +
    barreHaut + bandePres +
    '<div class="text-center"><h1><i class="bi ' + logoModule + '"></i> ' + (estReprendre ? 'Reprendre votre CV' : (estReformuler ? 'Préparer votre CV' : (estMaj ? 'Préparer la mise à jour' : 'Lettre et entretien en version rapide'))) + '</h1>' +
    '</div>' +
    htmlFilmPremierePage() +   // « Reprendre mon CV », voies 1 et 2 : le film du chemin choisi (consigne 698)
    htmlBlocsAvecLiaisonsPrepLE(blocs, estReprendre, estPret) +
    // Voir nos modèles (maquette 3 validée par Denis, 2026-10-27) : invitation libre, sous les deux points, jamais bloquée par le dépôt.
    (estReprendre && typeof mgHtmlInvitation === 'function' ? mgHtmlInvitation() : '') +
    // TACHE (retour utilisateur 2026-09-16) : bouton retire pour 'pret' --
    // le clic sur une des 2 cartes du bloc 3 ci-dessus fait deja directement
    // "continuer" (voir _prepLEVersAssistant()). Inchange pour 'maj'/
    // 'reformuler', qui n'ont pas ce choix prealable.
    (estReprendre ? '' :
      '<div class="text-center" style="margin-top:1.4rem;" data-barre-bas-zone>' +
      '<button type="button" id="btnPrepLEVersAssistant" class="btn btn-primary btn-lg" data-barre-bas="1" data-barre-bas-message="' + echapperAttribut(_prepLERaisonBlocage(_prepLEContexteRaison(posteStageManquant)) || 'Déposez d’abord votre CV, puis relisez-le.') + '"' +
        // Stage, alternance, immersion : le bouton suit en direct le champ « Métier ou domaine visé » (voir le câblage plus bas) ; ces attributs donnent l'état « une fois le champ rempli ».
        (posteStageManquant ? ' data-poste-requis="1" data-peut-si-poste="' + (_prepLEPeutContinuer(true) ? '1' : '0') + '" data-message-si-poste="' + echapperAttribut(_prepLERaisonBlocage(_prepLEContexteRaison(false)) || 'Déposez d’abord votre CV, puis relisez-le.') + '"' : '') +
        (_prepLEPeutContinuer(!posteStageManquant) ? '' : ' disabled') + '>Continuer &#8594;</button>' +
      '<p class="preparer-detail" style="margin-top:.5rem;">' + (avecObjectif
        ? (estPret ? 'Ce bouton s’active une fois « Votre CV » déposé et relu, votre choix fait, et « Votre objectif » renseigné.' : 'Ce bouton s’active une fois « Votre CV » déposé et relu, et « Votre objectif » renseigné. « L’offre visée » peut rester vide.')
        : 'Ce bouton s’active une fois « Votre CV » déposé et relu.') + '</p>' +
      '</div>') +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_prepLERetourIntro()' }) + '</div>';
}

// Textes entre les blocs de la page « Preparer » selon le mode (consigne 63).
function htmlBlocsAvecLiaisonsPrepLE(blocs, estReprendre, estPret) {
  var textes = estPret ? ['', 'Votre objectif sert ensuite à cibler le document que vous venez de choisir.'] : [];
  if (typeof htmlBlocsAvecLiaisons !== 'function') { return blocs.join(''); }
  return htmlBlocsAvecLiaisons(blocs, textes);
}

function brancherPreparerLettreEntretienDepliante() {
  var etat = _prepLEEtat;

  // TACHE (Paquet B) : memorise tout clic manuel sur les 3 blocs numerotes
  // ci-dessus (voir ouvertBlocDepliManuel()) -- prepLEBloc3 n'existe que
  // dans un des 2 modes a chaque rendu, cablerBlocDepliManuel() ignore
  // silencieusement l'id absent.
  cablerBlocDepliManuel(etat, 'bloc1', 'prepLEBloc1');
  cablerBlocDepliManuel(etat, 'bloc3', 'prepLEBloc3');
  cablerBlocDepliManuel(etat, 'bloc4', 'prepLEBloc4');
  // Mode rapide (ni « maj » ni « reformuler ») : le bloc 3 est fait de cartes qui se bloquent elles-mêmes (sens interdit au survol, message) ;
  // le verrou « inert » les rendrait muettes au survol. Les deux autres modes gardent le verrou du bloc.
  if (_prepLEMode === 'maj' || _prepLEMode === 'reformuler') {
    appliquerVerrouBlocs([
      { id: 'prepLEBloc3', actif: !!(etat.cvTexte && etat.relectureFaite), message: etat.cvTexte ? MSG_VERROU_CV_A_VALIDER : MSG_VERROU_CV_A_DEPOSER }
    ]);
  }

  var btnRevoirPres = document.getElementById('btnPrepLERevoirPres');
  if (btnRevoirPres) { btnRevoirPres.addEventListener('click', _prepLEVoirPresentation); }
  if (document.getElementById('mgInvitation') && typeof mgActionsSortie === 'function') {
    mgActionsSortie(_prepLERendreDepot).forEach(function (a) {
      var el = document.getElementById(a.id);
      if (el) { el.addEventListener('click', a.action); }
    });
    mgMontrerVignettesSortie();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-reprendre-voie]'), function (carte) {
    carte.addEventListener('click', function () {
      if (carte.disabled) { return; }
      if (carte.getAttribute('aria-disabled') === 'true') {
        // Carte bloquée : on montre pourquoi (le CV n'est pas encore déposé) au lieu de ne rien faire.
        var blocCv = document.getElementById('prepLEBloc1');
        var msgVoie = document.getElementById('reprendreVoieMsg');
        if (blocCv && !msgVoie) { return; }
        if (blocCv) { blocCv.open = true; if (blocCv.scrollIntoView) { blocCv.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
        return;
      }
      _reprendreCvChoisirVoie(carte.getAttribute('data-reprendre-voie'));
    });
  });

  // Depot, relecture et masquage du CV EN PAGE (brique htmlDepotCVEnPage) : plus de fenetre.
  if (typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_prepLEDepotCfg()); }

  // TACHE (retour utilisateur 2026-09-16) : remplace l'ancien cablage de
  // "Pourquoi ce CV ?" (data-preple-situation, bloc retire -- doublon de
  // "Votre objectif") -- nouveau bloc 3, 'pret' uniquement (voir
  // htmlPreparerLettreEntretienDepliante() plus haut). TACHE (retour
  // utilisateur 2026-09-16, suite : "le clic sur une carte fait
  // directement continuer, enleve le bouton Choisir l'assistant") : le
  // clic n'ouvre plus seulement un re-rendu local -- il enregistre le
  // choix ET enchaine tout de suite sur l'assistant, meme geste que
  // l'ancien btnPrepLEVersAssistant (desormais retire pour 'pret', voir
  // plus bas) pour ce meme mode. Les cartes desactivees (CV pas encore
  // depose/relu) ne recoivent jamais ce clic (attribut natif "disabled").
  document.querySelectorAll('[data-pret-choix-premier]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (this.getAttribute('aria-disabled') === 'true') {
        // Carte bloquée : on ramène vers le dépôt du CV au lieu de ne rien faire.
        var blocCvRapide = document.getElementById('prepLEBloc1');
        if (blocCvRapide) { blocCvRapide.open = true; if (blocCvRapide.scrollIntoView) { blocCvRapide.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
        return;
      }
      dossier.pretChoixPremier = this.dataset.pretChoixPremier;
      // 25/10/2026 (point 11) : le parcours choisi EST le document actif ; sans cela, docActifActuel() retombait sur la lettre pour la fiche.
      dossier.dernierDocumentPrepare = dossier.pretChoixPremier;
      // Lot 4b (25/10/2026) : le choix du parcours ne part plus chez l'assistant ; viennent d'abord l'objectif (cartes), puis « Continuer ».
      if (typeof trackEvenement === 'function') {
        trackEvenement('preparer_lettre_entretien_parcours_choisi', { choixPremier: dossier.pretChoixPremier });
      }
      _prepLERendreDepot();
      var blocObjectifRapideDom = document.getElementById('prepLEBloc4');
      if (blocObjectifRapideDom) { blocObjectifRapideDom.open = true; if (blocObjectifRapideDom.scrollIntoView) { blocObjectifRapideDom.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    });
  });

  // ----- Bloc 3, mode 'reformuler' : panneau Candidature partage (metier ou
  // domaine NECESSAIRE, offre facultative). Ecriture immediate dans les champs
  // globaux ; chaque choix re-rend la page (rendu local, _prepLERendreDepot).
  if ((_prepLEMode !== 'maj' || !_reprendreCvActif) && typeof wireCandidatureComposant === 'function' && (document.querySelector('[data-prepel-situation]') || document.getElementById('btnModifierObjectif'))) {
    var _objAvant = null;
    if (typeof wireCartesSituationPartagees === 'function') {
      wireCartesSituationPartagees('data-prepel-situation', etat, _prepLERendreDepot,
        function () { if (typeof changementCarteEffaceLettreCo === 'function' && changementCarteEffaceLettreCo(_objAvant, dossier.objectif)) { _coLettreEffacerCandidature(); } },
        function () { _objAvant = dossier.objectif; });
    }
    if (dossier.objectif && document.getElementById('prepLEReformulerPanneau')) { wireCandidatureComposant(_prepLERendreDepot, 'prepLEReformulerPanneau'); }
    else if (typeof invitationCartesObjectif === 'function') { invitationCartesObjectif(); }
    if ((_prepLEMode === 'maj' || _prepLEMode === 'reformuler') && typeof _coLettreBrancherAppuis === 'function') { _coLettreBrancherAppuis(_prepLERendreDepot); }
  }

  // ----- Bloc 4 : L'offre visee -----
  var bloc4 = document.getElementById('prepLEBloc4Corps');
  if (bloc4 && typeof bilanCablerCiblageOffre === 'function') { bilanCablerCiblageOffre(bloc4); }

  var btnSuite = document.getElementById('btnPrepLEVersAssistant');
  var champPosteStage = document.getElementById('immPoste');
  if (btnSuite && champPosteStage && btnSuite.getAttribute('data-poste-requis') === '1') {
    // La saisie ne re-rend pas la page (le curseur resterait perdu) : le bouton et sa raison se mettent a jour a chaque frappe.
    var _messageSansPoste = btnSuite.getAttribute('data-barre-bas-message') || '';
    champPosteStage.addEventListener('input', function () {
      var rempli = !!champPosteStage.value.trim();
      var actif = rempli && btnSuite.getAttribute('data-peut-si-poste') === '1';
      btnSuite.disabled = !actif;
      btnSuite.setAttribute('data-barre-bas-message', rempli ? (btnSuite.getAttribute('data-message-si-poste') || '') : _messageSansPoste);
    });
  }
  if (btnSuite) {
    btnSuite.addEventListener('click', function () {
      if (btnSuite.disabled) { return; }
      // Persiste le ciblage (entreprise / site / offre / type de structure)
      // dans dossier.rechercheCandidature -- meme structure que
      // ouvrirFormulaireCoordonneesEntreprise (js/app.js), lue par
      // texteProfil() pour le prompt cv.md sur la page Action.
      if (bloc4 && typeof bilanLireCiblageOffre === 'function') {
        var s = bilanLireCiblageOffre(bloc4);
        if (!dossier.rechercheCandidature) {
          dossier.rechercheCandidature = { entreprise: '', site: '', lienOffre: '', civiliteRecruteur: '', nomRecruteur: '', mettreEnAvantCouleurEntreprise: false, couleurEntreprise: '' };
        }
        if (s.entrepriseCiblee) { dossier.rechercheCandidature.entreprise = s.entrepriseCiblee; }
        if (s.siteEntreprise) { dossier.rechercheCandidature.site = s.siteEntreprise; }
        if (s.offreEmploi) { dossier.rechercheCandidature.lienOffre = s.offreEmploi; }
        if (s.typeStructure) {
          dossier.rechercheCandidature.typeStructure = (s.typeStructure === 'Autre' && s.typeStructureAutre) ? s.typeStructureAutre : s.typeStructure;
        }
      }
      var texteCv = etat.cvTexte;

      // Mode 'reformuler' : ne PAS passer par structurerTexteExistant()
      // (extraction-cv.md + parcours guide). Le CV relu part vers la page
      // UNIQUE 'echange' (choix de l'assistant + collage de la reponse),
      // puis l'ecran "Verifier".
      if (_prepLEMode === 'reformuler') {
        _prepLEEcran = 'echange';
        if (typeof trackEvenement === 'function') { trackEvenement('reformuler_cv_vers_assistant'); }
        naviguerVers('reformuler-cv');
        return;
      }

      // TACHE (audit de stabilisation, 2026-09-12, finding 7) : l'etat
      // disait 'intro' des l'ouverture du wizard alors que l'ecran reellement
      // visible en dessous reste 'depot' (le wizard se ferme sans re-rendre
      // la page en dessous, voir onRetourEtape1 plus haut) -- fragilite sans
      // bug constate, corrigee par coherence etat/DOM. Remettre a neuf pour
      // une eventuelle prochaine entree n'est de toute facon pas necessaire
      // ici : chaque clic sur une tuile de "Mes documents" (ouvrirCarteAccueil)
      // reinitialise deja _prepLEEcran = 'intro' avant de naviguer.
      // structurerTexteExistant() ouvre le wizard a l'etape 3 (choix
      // assistant + import extraction-cv.md).
      // TACHE (retour utilisateur 2026-09-16, "pas de fenetre nulle part,
      // integre a la page -- regarde ce qui a deja ete fait, inspire-toi
      // de ca") : meme geste que 'reformuler' juste au-dessus -- ne passe
      // plus par structurerTexteExistant()/ouvrirAssistantDepotCV() (le
      // wizard en fenetre, garde tel quel pour ses AUTRES appelants :
      // assurerCVStructure(), utilisee par Bilan/ATS/Coherence). Le CV
      // relu part vers la page 'echange' dediee a 'pret'/'maj'
      // (_prepLERendreEchange(), meme patron que _reformulerCvRendreEchange()
      // : choix de l'assistant puis collage de la reponse, sur cette meme
      // page), puis l'ecran 'valider' (_prepLERendreValider(), meme ecran
      // de validation categorisee qu'avant -- comparerDonnees()/
      // genererEcranValidationImport()/fusionnerDonnees(), simplement
      // rendu ICI plutot que dans une fenetre).
      _prepLEEcran = 'echange';
      if (typeof trackEvenement === 'function') {
        trackEvenement(_prepLEMode === 'maj' ? 'mettre_a_jour_cv_vers_assistant' : 'preparer_lettre_entretien_vers_assistant');
      }
      naviguerVers(_prepLEMode === 'maj' ? 'mettre-a-jour-cv' : 'preparer-lettre-entretien');
    });
  }
}

// TACHE (retour utilisateur 2026-09-16) : destination commune une fois la
// structuration terminee pour 'pret'/'maj' -- appelee par le bouton
// Continuer de _prepLERendreEchange() une fois l'import applique. Reprend
// a l'identique l'ancien onTerminer de structurerTexteExistant() (meme
// ecritures, meme destination), seul le point d'appel change.
function _prepLETerminerStructuration() {
  var modeParcours = _prepLEMode;
  dossier.modeCreation = modeParcours;
  // TACHE (retour utilisateur 2026-09-15, "pas de lien entre le CV et les
  // autres documents") : (re)entrer en maj/reformuler du CV redevient le
  // document actif -- evite qu'un dernierDocumentPrepare reste bloque sur
  // 'lettre'/'entretien' d'un passage precedent et masque a tort des
  // reglages propres au CV (ex. couleur entreprise, voir
  // contenuCouleurEntrepriseCandidature() dans js/app.js). 'pret' ne
  // touche jamais au CV (aucune regeneration Composeur) : exclu.
  if (modeParcours !== 'pret') { dossier.dernierDocumentPrepare = 'cv'; }
  // 25/10/2026 (point 11) : version rapide, le document est celui du parcours choisi (lettre ou fiche), jamais un reste d'un autre module.
  else if (dossier.pretChoixPremier) { dossier.dernierDocumentPrepare = dossier.pretChoixPremier; }
  // TACHE (retour utilisateur 2026-09-16, regression reelle corrigee en
  // urgence : "toute la page objectif a disparu") : la destination reste
  // 'objectif' (comportement d'origine, jamais change ici) -- "Vos
  // informations" (pageProjet(), route 'projet') reste atteignable
  // NORMALEMENT depuis la suite du parcours (navigation habituelle),
  // jamais en sautant "Votre objectif" (les 6 cartes de candidature),
  // etape necessaire, jamais redondante avec "Vos informations".
  // Lot 4a : en mise a jour (Reprendre mon CV, voie 1) l'objectif est deja choisi avant le premier passage : « Votre objectif » n'est plus montre, comme en « Reformuler ».
  if ((modeParcours === 'maj' || modeParcours === 'pret') && dossier.objectif && typeof etatAccesRevelation === 'function' && etatAccesRevelation().accessible) {
    // Des questions « Quelques passages à préciser » attendent sur « Vos informations » : on y va (elles ne s'affichent que là).
    naviguerVers((dossier.cvAnalyse || (typeof passagesEtatDePage === 'function' && passagesEtatDePage('prepLE'))) ? 'projet' : 'votre-parcours');
    return;
  }
  naviguerVers('objectif');
}
function _prepLERetourDepot() {
  // F9 : « Reprendre mon CV » : « Retour » depuis la voie « garder et completer » revient aux trois voies (le CV reste depose).
  if (_reprendreCvDepuis && _prepLEMode === 'maj') {
    _reprendreCvActif = true; _prepLEEcran = 'depot';
    if (typeof naviguerVers === 'function') { naviguerVers('reprendre-cv'); }
    return;
  }
  _prepLEEcran = 'depot';
  if (typeof naviguerVers === 'function') { naviguerVers(_prepLEMode === 'maj' ? 'mettre-a-jour-cv' : 'preparer-lettre-entretien'); }
}

// ---------- Retour après une réponse, « Mettre à jour » et version rapide (consigne 728) ----------
// La réponse est rangée dans les informations dès son arrivée : seule sa trace est gardée (une empreinte du CV lu).
function _prepLEEmpreinte() { return retourReponseEmpreinte([_prepLEEtat && _prepLEEtat.cvTexte]); }
function _prepLELecture() {
  var l = _prepLEEtat && _prepLEEtat.lectureCv;
  return (l && l.famille === _prepLEMode) ? l : null;
}
function _prepLESituation() {
  var l = _prepLELecture();
  return retourReponseSituation(!!l, l && l.empreinte, l ? _prepLEEmpreinte() : '');
}
function _prepLERouteEtape(i) {
  if (i === 0) { return 'js:_prepLERetourDepot()'; }
  if (!(_prepLEEtat && _prepLEEtat.cvTexte && _prepLEEtat.relectureFaite) || !_prepLELecture()) { return null; }
  if (i === 1 || i === 2) { return "js:_prepLEBarreEcran('echange')"; }
  if (i === 3) { return 'js:_prepLETerminerStructuration()'; }
  return i === 4 ? 'resultats' : null;   // « Vos documents » reste cliquable une fois atteint, comme depuis « Vos informations »
}
// « Préparer » ou « Assistant » cliqué depuis une page plus loin dans le parcours.
function _prepLEBarreEcran(ecran) {
  _prepLEMode = (dossier.modeCreation === 'maj') ? 'maj' : 'pret';
  _prepLEDetour = false;
  _etatTransitionIA = null;
  if (ecran === 'depot') { _prepLERetourDepot(); return; }
  _prepLEEcran = ecran;
  naviguerVers(_prepLEMode === 'maj' ? 'mettre-a-jour-cv' : 'preparer-lettre-entretien');
}

// ---------- Ecran UNIQUE "pret"/"maj" : choix assistant + collage -------
// TACHE (retour utilisateur 2026-09-16, "pas de fenetre nulle part, integre
// a la page") : meme patron EXACT que _reformulerCvRendreEchange() plus
// haut dans ce fichier (deja valide) -- une seule page, deux blocs
// deplies, aucune fenetre modale. Seules differences : le prompt
// (extraction-cv.md via promptCache(), pas reformuler-cv.md) et la suite
// (ecran 'valider' -- categories a cocher -- au lieu de 'verifier' -- 2
// propositions a comparer -- la reponse d'extraction-cv.md n'a pas cette
// forme).
function _prepLERendreEchange() {
  if (typeof _intervalleDecompteIA !== 'undefined') { clearInterval(_intervalleDecompteIA); }
  var estMajEchange = (_prepLEMode === 'maj');
  var navEtapesEchange = estMajEchange ? MAJ_CV_NAV_ETAPES : PREPARER_LETTRE_ENTRETIEN_NAV_ETAPES;
  var assistantChoisi = !!_etatTransitionIA;
  var lecture = _prepLELecture();
  var situationReponse = _prepLESituation();
  var blocRetour = !lecture ? ''
    : assistantChoisi ? htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true, suite: 'La nouvelle réponse complètera vos informations, sans effacer ce que vous avez écrit. Vérifiez ensuite qu’aucune ligne n’apparaît en double.' })
      : htmlRetourReponseDemande({ situation: situationReponse, nouvelleDemande: _prepLEEtat.nouvelleDemande, quoi: 'votre CV', suite: 'La nouvelle réponse complètera vos informations, sans effacer ce que vous avez écrit. Vérifiez ensuite qu’aucune ligne n’apparaît en double.' });
  var masques = !!lecture && !assistantChoisi && retourReponseMasqueLesAssistants({ situation: situationReponse, nouvelleDemande: _prepLEEtat.nouvelleDemande });
  var suiteGardee = !!lecture && !assistantChoisi;
  var etapeBarre = (assistantChoisi || masques) ? 2 : 1;   // même règle que « Reformuler »

  // ----- Bloc A : choix de l'assistant -----
  var blocA = assistantChoisi
    ? // 31/10/2026 (consigne 83 a, maquette validee par Denis) : une fois l'assistant choisi, ce bloc est REPLIE a l'arrivee (exception a la regle « bloc numerote toujours ouvert ») pour que « Coller la reponse » se voie sans defiler sur un portable ; un clic de la personne le rouvre.
      '<details class="bloc-depli bd-ok" id="prepLEEchangeBlocA"' + (ouvertBlocAssistantChoisi(_prepLEEtat, 'echangeBlocA') ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">1</span><span class="preparer-titre">Votre assistant</span>' +
      '<span class="pilule-etat pe-ok">' + echapperAttribut(_etatTransitionIA.nomAssistant) + '</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="preparer-detail">Le texte à copier a été préparé pour <strong>' + echapperAttribut(_etatTransitionIA.nomAssistant) + '</strong>.</p>' +
      '<button type="button" id="btnPrepLEChangerAssistant" class="btn btn-outline-secondary btn-sm">Choisir un autre assistant</button>' +
      '</div></details>'
    : '<details class="bloc-depli" id="prepLEEchangeBlocA"' + (ouvertBlocDepliManuel(_prepLEEtat, 'echangeBlocA', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">1</span><span class="preparer-titre">Choisissez votre assistant</span>' +
      '<span class="pilule-etat pe-attente">À choisir</span></summary>' +
      '<div class="bloc-depli-corps">' +
      '<p class="text-muted small mb-3">Cliquez sur un assistant. L’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet.</p>' +
      htmlChoixAssistantBilanCorps({
        idErreur: 'prepLEErreurChoixIA', attrAssistant: 'data-assistant-prep-le',
        etapes: ETAPES_DETAIL_CHOIX_IA,
        texteConfidentialite: 'Votre CV a déjà été relu et masqué au moment du dépôt. Rien d’autre n’est transmis avant que vous choisissiez un assistant.'
      }) +
      '</div></details>';

  // ----- Bloc B : collage de la reponse -----
  var blocB = assistantChoisi
    ? '<details class="bloc-depli" id="prepLEEchangeBlocB"' + (ouvertBlocDepliManuel(_prepLEEtat, 'echangeBlocB', true) ? ' open' : '') + '>' +
      '<summary><span class="preparer-num">2</span><span class="preparer-titre">Collez la réponse de l’assistant</span>' +
      '<span class="pilule-etat pe-info">À faire</span></summary>' +
      '<div class="bloc-depli-corps">' +
      // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : voir htmlCollageUniquePage() (js/app.js).
      htmlCollageUniquePage('PrepLE') +
      '</div></details>'
    : '<details class="bloc-depli" id="prepLEEchangeBlocB">' +
      '<summary><span class="preparer-num">2</span><span class="preparer-titre">Collez la réponse de l’assistant</span>' +
      '<span class="pilule-etat pe-attente">Choisissez d’abord un assistant</span></summary>' +
      '<div class="bloc-depli-corps"><p class="preparer-detail">Ce point se débloque dès que vous avez choisi un assistant ci-dessus.</p></div></details>';

  // 25/10/2026 (point 5) : en version rapide, le grand titre est le nom du parcours choisi ; l'icône du module reste.
  var titrePage = estMajEchange ? 'Préparer la mise à jour' : (titreParcoursRapide(dossier.pretChoixPremier) || 'Lettre et entretien en version rapide');
  var logoPage = estMajEchange ? 'bi-pencil-square' : 'bi-file-earmark-check';
  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer">' +
    barreEtapesModule(navEtapesEchange, etapeBarre, { routeParIndex: _prepLERouteEtape, aRevoir: function (i) { return i === 2 && _prepLESituation() === 'perimee'; } }) + _prepLEBandeRevoirSurEcran(estMajEchange ? 'mettre-a-jour-cv' : 'preparer-lettre-entretien') +
    '<div class="text-center"><h1><i class="bi ' + logoPage + '"></i> ' + titrePage + '</h1>' +
    '<p class="sousTitre">' + (assistantChoisi ? SOUS_TITRE_ECHANGE_ASSISTANT_CHOISI : 'Votre CV part chez l’assistant de votre choix, puis vous revenez coller sa réponse ici. Tout se passe sur cette page.') + '</p></div>' +
    // Le film du chemin choisi (« version rapide » : lettre ou fiche d'entretien), seulement ici, après le choix du chemin (consigne 691).
    (!estMajEchange && dossier.pretChoixPremier && typeof htmlVideoPresentation === 'function' ? htmlVideoPresentation('pret-' + dossier.pretChoixPremier) : '') +
    blocRetour + (masques ? '' : blocA + blocB) +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', suiteGardee ? 'mettre-a-jour-cv' : null, suiteGardee ? 'Continuer' : null,
      { onclickPrecedent: '_prepLERetourDepot()', onclickSuivant: suiteGardee ? '_prepLETerminerStructuration()' : null }) + '</div>';
  brancherRetourReponse({
    nouvelle: function () { _prepLEEtat.nouvelleDemande = true; _prepLERendreEchange(); },
    garder: function () {
      _prepLEEtat.nouvelleDemande = false;
      _etatTransitionIA = null;
      _prepLERendreEchange();
    }
  });
  if (typeof trackEvenement === 'function') { trackEvenement((estMajEchange ? 'mettre_a_jour_cv' : 'preparer_lettre_entretien') + '_echange_affiche', { assistantChoisi: assistantChoisi }); }

  // TACHE (Paquet B) : memorise tout clic manuel sur les 2 blocs ci-dessus.
  cablerBlocDepliManuel(_prepLEEtat, 'echangeBlocA', 'prepLEEchangeBlocA');
  cablerBlocDepliManuel(_prepLEEtat, 'echangeBlocB', 'prepLEEchangeBlocB');

  // ----- Cablage bloc A -----
  document.querySelectorAll('[data-assistant-prep-le]').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var assistant = ASSISTANTS_IA.filter(function (a) { return a.id === bouton.dataset.assistantPrepLe; })[0];
      if (!assistant) { return; }
      if (typeof trackEvenement === 'function') { trackEvenement((estMajEchange ? 'mettre_a_jour_cv' : 'preparer_lettre_entretien') + '_assistant_choisi', { assistant: assistant.id }); }
      // TACHE (retour Denis 2026-09-19, point 1 du chantier "Reformuler et
      // presenter mon CV" -- "cette fenetre doit apparaitre partout") :
      // meme defaut trouve ici, MEME fonction partagee que le bloc A de
      // reformuler-cv (_reformulerCvRendreEchange()) -- corrige a l'identique,
      // meme raisonnement (voir son commentaire juste au-dessus dans ce
      // fichier). Couvre "Mettre a jour mon CV" ET "Preparer ma lettre et
      // mon entretien", qui partagent cette meme fonction.
      if (typeof ouvrirFenetreAssistantIA !== 'function') { return; }
      ouvrirFenetreAssistantIA({
        nomAssistant: assistant.nom,
        idAssistant: assistant.id,
        urlAssistant: assistant.url,
        construireTexteACopier: function () { _prepLEEtat.empreinteEnvoi = _prepLEEmpreinte(); return promptCache('extraction-cv', (_prepLEEtat && _prepLEEtat.cvTexte) || ''); },
        onApresValidation: function (urlAssistant, nomAssistant) {
          _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
          _prepLERendreEchange();
        }
      });
    });
  });
  var btnChangerAssistant = document.getElementById('btnPrepLEChangerAssistant');
  if (btnChangerAssistant) {
    btnChangerAssistant.addEventListener('click', function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _prepLERendreEchange();
    });
  }

  if (!assistantChoisi) { return; }

  // ----- Cablage bloc B : fenetre unique « Collez la reponse » -----
  // Fenetre unique (dette B.17, etape C, 2026-10-28) : « Coller la reponse » lit et verifie (analyseur pur) sans rien enregistrer ;
  // l'enregistrement et le passage a « Vos informations » ont lieu au clic sur « Continuer » (barre du bas).
  brancherCollageUniquePage({
    suffixe: 'PrepLE', idAncre: 'fcRacinePrepLE', rerendre: _prepLERendreEchange, evenementBloque: 'prep_le_popup_bloque',
    module: {
      libelleSuite: 'Vérifier mes informations',
      quoi: 'L’assistant vient de lire votre CV et de le ranger : identité, expériences, formations, compétences.',
      pourquoi: 'Vous n’avez pas à tout retaper : vous vérifiez, puis vous complétez ce qui manque.',
      verif: 'regardez que rien n’a été inventé et que rien d’important ne manque.'
    },
    verifier: function (texte) {
      var r = analyserReponseImport(texte, SPECIFICATION_IMPORT);
      if (r.succes) { return { ok: true }; }
      if (typeof trackEvenement === 'function') { trackEvenement('erreur_import', { document: 'cv', contexte: 'prep-le' }); }
      return { ok: false };
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _prepLERendreEchange();
    },
    onContinuer: function (t) {
      var resultatImport = analyserReponseImport(t, SPECIFICATION_IMPORT);
      if (!resultatImport.succes) { return; }
      _prepLEEtat.lectureCv = { famille: _prepLEMode, empreinte: _prepLEEtat.empreinteEnvoi || _prepLEEmpreinte() };
      _prepLEEtat.nouvelleDemande = false;
      _etatTransitionIA = null;
      // TACHE (retour utilisateur 2026-09-16, "cet ecran de validation n'a
      // aucune plus-value... enleve-le completement") : plus d'ecran de
      // validation categorisee intermediaire -- les informations
      // reconnues sont appliquees directement au dossier (fusionnerDonnees()
      // avec une acceptation complete, voir _decisionsAccepterTout() plus
      // bas), puis la personne atterrit sur "Vos informations" (deja la
      // bonne page pour verifier/corriger/supprimer, voir
      // _prepLETerminerStructuration()).
      var resultatComparaison = comparerDonnees(dossier, resultatImport.valeurs, SPECIFICATION_IMPORT);
      var decisions = _decisionsAccepterTout(resultatComparaison, SPECIFICATION_IMPORT);
      fusionnerDonnees(dossier, decisions, SPECIFICATION_IMPORT);
      if (typeof trackEvenement === 'function') { trackEvenement((estMajEchange ? 'mettre_a_jour_cv' : 'preparer_lettre_entretien') + '_import_applique'); }
      // TACHE (chantier OCR, etape 5) : ecran de clarification si l'assistant
      // a signale des points a verifier -- saute automatiquement si vide.
      // Annee(s) proposee(s) pour une certification rangee sous une formation dans le CV (retour Denis 2026-09-30).
      _incoh().suggererAnnees(resultatImport.valeurs.pointsAVerifier, [resultatImport.valeurs], _prepLEEtat && _prepLEEtat.cvTexte);
      // Point 15 (01/11/2026) : plus de fenêtre. Les questions sont posées dans un bloc en haut de « Vos informations » (modules/passages-a-preciser/), sur le dossier déjà rangé ;
      // (avant, la réponse était appliquée sur une copie des valeurs, après le rangement : elle n'atteignait jamais le dossier).
      if (typeof passagesPoserSurDossier === 'function') { passagesPoserSurDossier('prepLE', resultatImport.valeurs.pointsAVerifier); }
      _prepLETerminerStructuration();
    }
  });
}
// TACHE (retour utilisateur 2026-09-16) : equivalent de
// lireDecisionsValidationImport() (js/app.js), mais SANS ecran a lire --
// accepte tout ce que comparerDonnees() a trouve (nouveaux ET doublons
// probables, fusionnerDonnees() re-verifie de toute facon l'existence
// reelle avant d'ajouter, voir texteExisteDeja()/estDoublonProbable()).
// Seule exception : un CHAMP en conflit (deja rempli dans le dossier avec
// une valeur DIFFERENTE de celle importee) n'est jamais ecrase
// automatiquement -- la personne le corrige elle-meme sur "Vos
// informations" si elle prefere la version importee, jamais un
// remplacement silencieux d'une valeur deja saisie a la main.
function _decisionsAccepterTout(resultatComparaison, specification) {
  var decisions = {};
  specification.forEach(function (spec) {
    var res = resultatComparaison[spec.cle];
    if (!res) { return; }
    if (spec.type === 'liste-textes') {
      decisions[spec.cle] = { elementsAAjouter: (res.nouveaux || []).concat(res.doublonsProbables || []) };
    } else if (spec.type === 'liste-objets') {
      // Un element deja present (doublon probable) n'est JAMAIS rajoute une 2e fois (fusionnerDonnees() ne re-verifie pas les objets :
      // avant ce correctif, chaque experience deja presente etait dupliquee) ; ses champs vides sont completes a la place.
      decisions[spec.cle] = { elementsAAjouter: (res.nouveaux || []).slice(), completions: res.completions || [] };
    } else if (spec.type === 'objet') {
      var champsAAppliquer = {};
      (res.nouveaux || []).forEach(function (n) { champsAAppliquer[n.champ] = n.valeur; });
      decisions[spec.cle] = { champsAAppliquer: champsAAppliquer };
    } else if (spec.type === 'objet-de-listes-textes') {
      var sousDecisions = {};
      spec.champs.forEach(function (sousChamp) {
        var sousRes = res[sousChamp] || {};
        sousDecisions[sousChamp] = { elementsAAjouter: (sousRes.nouveaux || []).concat(sousRes.doublonsProbables || []) };
      });
      decisions[spec.cle] = sousDecisions;
    }
  });
  return decisions;
}

// TACHE (retour Denis, 2026-08-31 ; chantier "Reorganisation de la page
// d'accueil", Bloc 2 -- docs/CHANTIER_ACCUEIL_DECISIONS_2026-08-31.md) :
// "Retour" depuis la page de presentation d'un module ne mene PAS a
// l'accueil nu (il y a deja un bouton "Accueil" pour ca) mais rouvre le
// PANNEAU DE LA CARTE d'ou le module a ete choisi. A cabler sur
// options.onclickPrecedent des barres de navigation des pages d'intro de
// module, jamais sur les ecrans de travail (eux repassent par la
// presentation du module -- patron D5d).
// `id` : l'une des 6 cartes de l'accueil ('mesdocuments' | 'preparer' |
// 'boiteaoutils' | 'analyse' | 'informe' | 'orientation'), dont on rouvre le
// panneau ; ou 'accueil' pour rester simplement sur l'accueil.
function retourVersCarteAccueil(id) {
  if (typeof naviguerVers === 'function') { naviguerVers('cv'); }
  var cartes = ['mesdocuments', 'preparer', 'boiteaoutils', 'analyse', 'informe', 'orientation'];
  if (cartes.indexOf(id) !== -1) { ouvrirCarteAccueil(id); }
}

// Ouvre le panneau d'une carte de l'accueil (fenetre ERIP + sous-cartes).
// Les 6 cartes ont le MEME panneau, meme "Se tenir informe" et "Vous hesitez
// encore ?" qui n'ont qu'une sous-carte aujourd'hui (base stable, prete pour
// d'autres modules -- decision Denis 2026-08-31). Remplace l'ancienne fenetre
// unique "Preparer ma candidature" a 12 tuiles : chaque tuile est desormais
// rangee dans le panneau de sa carte (redistribution
// CHANTIER_ACCUEIL_DECISIONS_2026-08-31.md §5). Aucune logique de parcours
// dupliquee : chaque sous-carte appelle le point d'entree deja existant.
// TACHE (relais pt 7, textes valides par Denis 2026-08-31 ; structure et
// distances reprises TELLES QUELLES de la maquette validee) : contenu du
// petit "i" de chaque panneau de carte. Une phrase d'intro + une ligne par
// sous-carte, sous un angle DIFFERENT de la description de la sous-carte
// (jamais une redite). Chaque ligne : [libelle, icone Bootstrap, texte].
// TACHE (refonte "Mes documents", Phase 1 bloc 1.0, 2026-09-01, plan
// docs/PLAN_REFONTE_MES_DOCUMENTS_2026-09-01.md) : SOURCE UNIQUE des 3
// parcours CV de la carte "Mes documents". Avant, les 3 libelles etaient
// recopies a la main dans 3 endroits (INFOS_CARTE_ACCUEIL ci-dessous,
// CONFIGS.mesdocuments dans ouvrirCarteAccueil(), et la liste de puces
// passee a htmlCarteAccueil() dans js/app.js) -- toute renommage devait
// etre fait 3 fois. Desormais un seul tableau, lu par les 3.
//   btnId       : id du bouton de la tuile (cable dans ouvrirCarteAccueil)
//   icone       : classe Bootstrap Icons, la MEME pour la tuile et le "i"
//   titre       : libelle affiche (tuile + puce + "i")
//   description : phrase de la tuile
//   infobulle   : ligne du "i", sous un angle DIFFERENT de la description
// Ordre voulu par Denis (2026-09-01) : les deux parcours qui agissent sur le
// CV d'abord (Creer, Mettre a jour), puis "la suite" une fois le CV pret.
var MES_DOCUMENTS_PARCOURS = [
  {
    btnId: 'btnCarteAccueilCvNouveau',
    icone: 'bi-stars',
    titre: 'Créer un nouveau CV',
    description: 'Construisez votre CV : il vous permettra ensuite de produire vos autres documents.',
    infobulle: 'Quand vous n’avez pas encore de CV, ou que vous préférez repartir de zéro.'
  },
  {
    // F9 (25/10/2026, docs/CHANTIER_F9_REPRENDRE_MON_CV_2026-10-25.md) : UNE tuile pour les deux anciens parcours « Mettre a jour mon CV » et « Reformuler et presenter mon
    // CV » : le CV se depose une seule fois, puis la personne choisit sa voie.
    btnId: 'btnCarteAccueilCvReprendre',
    icone: 'bi-pencil-square',
    titre: 'Reprendre mon CV',
    description: 'Vous avez déjà un CV : déposez-le une seule fois, puis choisissez de le compléter, de le reformuler et de le présenter, ou de le refaire vous-même dans l’un de nos modèles, sans assistant.',
    infobulle: 'Quand vous avez déjà un CV, complet ou non, bien présenté ou non.'
  },
  {
    // Consigne 639 (décision de Denis, 01/12/2026) : entrée à part, pas un chemin de « Reprendre mon CV » (qui exige un dépôt). Modules/cv-mon-assistant ; la tuile n'apparaît que si CMA_OUVERT.
    btnId: 'btnCarteAccueilCvAssistant',
    icone: 'bi-lightning-charge',
    titre: 'Candidature express',
    description: 'Avec votre propre assistant : vous décidez du contenu, l’application met en page votre CV et prépare votre lettre de motivation.',
    infobulle: 'La façon la plus rapide de candidater : vous donnez votre CV et l’offre d’emploi visée (une lettre de recommandation ou de motivation, si vous en avez) et vous obtenez votre CV dans un modèle, avec, si vous le voulez, une lettre de motivation prête à coller. Pour qui sait utiliser un assistant en ligne.',
    ouvert: function () { return typeof CMA_OUVERT !== 'undefined' && CMA_OUVERT === true; }
  },
  {
    btnId: 'btnCarteAccueilCvPret',
    icone: 'bi-file-earmark-check',
    titre: 'Lettre et entretien en version rapide',
    description: 'À partir de votre CV seul : deux lettres de motivation au choix et une fiche pour préparer l’entretien, en quelques minutes. Pour aller plus loin, la version approfondie est dans « Me préparer à candidater ».',
    infobulle: 'Quand votre CV est prêt et que vous voulez aller vite vers la lettre et l’entretien. Pour un travail plus poussé, avec échanges : « Me préparer à candidater ».'
  }
];

// Les entrées de « Mes documents » ouvertes au public : lues à chaque affichage (une entrée peut avoir son interrupteur, `ouvert`).
function mesDocumentsParcoursOuverts() {
  return MES_DOCUMENTS_PARCOURS.filter(function (p) { return typeof p.ouvert !== 'function' || p.ouvert(); });
}

var INFOS_CARTE_ACCUEIL = {
  mesdocuments: {
    // TACHE (chantier « Reformuler et presenter mon CV », etape 1 ; option A
    // 2026-09-07 apres retour Denis : la bulle disait deux fois le nom de
    // chaque module) : structure alignee sur les autres cartes -- une phrase
    // d'intro, puis une ligne par parcours (infobulle = "quand le choisir").
    intro: 'Des points de départ différents, selon l’état de votre CV et ce que vous voulez en faire.',
    // Lu à chaque affichage : une entrée peut s'ouvrir ou se fermer (interrupteur `ouvert`), après le chargement de ce fichier.
    get items() { return mesDocumentsParcoursOuverts().map(function (p) { return [p.titre, p.icone, p.infobulle]; }); }
  },
  preparer: {
    intro: 'De quoi arriver plus tranquille le jour de la rencontre. La lettre et l’entretien partent de votre CV, tel que vous l’avez : un fichier, une photo ou un texte collé.',
    items: [
      // TACHE (retour Denis 2026-09-28, point H1 : "je ne savais pas que ce raccourci existait ailleurs
      // qu'a la fin du CV") : precise desormais "en profondeur, plusieurs echanges" pour contraster
      // clairement avec "Preparer ma lettre et mon entretien" (MES_DOCUMENTS_PARCOURS plus haut, deja
      // clair sur sa rapidite) -- les 2 parlent de "lettre", rien avant ne distinguait leur profondeur.
      ['Ma lettre de motivation', 'bi-pen', 'En profondeur, avec plusieurs échanges : vous n’êtes jamais seul devant la page, l’assistant propose, vous décidez.'],
      ['M’entraîner à l’entretien', 'bi-mic', 'Vous vous exercez à voix haute ou au clavier, autant de fois que vous voulez.']
    ]
  },
  boiteaoutils: {
    intro: 'Des outils que vous ouvrez quand vous en avez besoin, sans ordre imposé et sans que rien ne soit noté.',
    items: [
      ['Mes Repères', 'bi-bookmark-star', 'Pour ne pas perdre une pensée juste parce qu’elle est venue au mauvais moment.'],
      ['Mon Carnet', 'bi-journal-text', 'Vous écrivez d’abord ; vous verrez plus tard ce que vous en faites, ou rien.'],
      ['Lexique', 'bi-book', 'Rien à préparer : vous cherchez un mot au moment où il vous arrête.']
    ]
  },
  analyse: {
    intro: 'Un avis extérieur sur votre candidature avant de l’envoyer. Ces outils demandent un CV déjà prêt ; « Cohérence de mon dossier » demande aussi une lettre de motivation.',
    items: [
      ['Analyser ma candidature', 'bi-graph-up', 'Mon CV est-il solide ? L’assistant que vous choisissez ; le copier-coller reste manuel, rien ne part tout seul.'],
      ['Un regard sur mon CV', 'bi-image', 'Que verra un recruteur ? Vous verrez ce qui ressort en premier, et ce qui peut faire hésiter.'],
      ['Les mots de votre CV (ATS)', 'bi-card-checklist', 'Mon CV parle-t-il comme l’offre ? Comparez le vocabulaire de votre CV à celui d’un métier ou d’une offre. Ni un logiciel de tri, ni une note : la même vérification, en clair.'],
      ['Cohérence de mon dossier', 'bi-check2-circle', 'Mes documents se tiennent-ils ? Repère les endroits où vos documents ne disent pas tout à fait la même chose.']
    ]
  },
  informe: {
    intro: 'Un aperçu de ce qui bouge dans l’emploi et la formation, sans le stress d’un fil d’actualités.',
    items: [
      ['Les aides', 'bi-life-preserver', 'Argent, logement, santé, famille, permis... Cherchez avec vos mots : pour qui, combien, où s’adresser.'],
      ['Comprendre le cadre', 'bi-newspaper', 'Organisé par rayon (emploi, logement, mobilité, droits...), avec une recherche à affiner si vous ne savez pas par où commencer.'],
      ['Comprendre les chiffres', 'bi-bar-chart', 'Le chômage, l’emploi, les métiers qui recrutent près de chez vous : des chiffres officiels, expliqués simplement, datés.']
    ]
  },
  orientation: {
    intro: 'Pour quand le projet n’est pas encore clair : de quoi poser les choses et décider à son rythme.',
    items: [
      ['Comparer mes pistes', 'bi-signpost-split', 'Deux ou trois pistes, ou deux situations, mises côte à côte pour choisir vous-même.']
    ]
  }
};

// Le declencheur "i", place dans le titre de la fenetre (juste apres le nom
// de la carte, comme la maquette). La bulle, elle, est rendue dans le corps
// (position: fixed, placee en JS depuis le declencheur -- comme la maquette).
function htmlDeclencheurInfoCarte(id) {
  if (!INFOS_CARTE_ACCUEIL[id]) { return ''; }
  return ' <button type="button" class="carte-accueil-info-trigger" id="btnInfoCarteAccueil" ' +
    'aria-expanded="false" aria-label="En savoir plus sur cette carte"><i class="bi bi-info-circle"></i></button>';
}
// La liste des outils d'une carte (libelle, icone, phrase), avec ceux des modules ouverts : lue par l'infobulle « i » ET par la fenetre « Explication rapide » de l'ampoule (une seule source).
function itemsInfoCarteAccueil(id) {
  var info = INFOS_CARTE_ACCUEIL[id];
  if (!info) { return []; }
  // Raccourci « Employeurs » et module « Qui fait quoi » : seulement quand le module est ouvert (ou en aperçu), jamais une ligne vers une tuile absente.
  var source = info.items.slice();
  var qfqOuvert = typeof mtOuvert === 'function' && mtOuvert();
  if (qfqOuvert && id === 'preparer') { source.push(['Employeurs près de chez moi', 'bi-geo-alt', 'Des employeurs de votre département, par secteur, pour envoyer une candidature spontanée.']); }
  if (id === 'boiteaoutils' && typeof MESCOMP_OUVERT !== 'undefined' && MESCOMP_OUVERT) { source.push(['Découvrir mes compétences', 'bi-compass', 'Vos documents montrent déjà ce que vous savez faire : l’outil le repère, avec la phrase qui le prouve, et vous aide à le dire.']); }
  if (id === 'boiteaoutils' && typeof cqcpmOuvert === 'function' && cqcpmOuvert()) { source.push(['Ce qui compte pour moi', 'bi-layers', 'Huit cartes pour mettre des mots sur vos envies, ce qui compte pour vous dans un travail et ce que vous avez vécu. Ni test, ni note.']); }
  if (id === 'boiteaoutils' && typeof buiaOuvert === 'function' && buiaOuvert()) { source.push(['Bien utiliser l’IA', 'bi-chat-left-text', 'Apprenez à écrire une demande claire à un assistant en ligne et à vérifier sa réponse : comprendre, trouver une demande déjà écrite, ou écrire la vôtre. Ni test, ni note.']); }
  if (id === 'orientation' && typeof cmvOuvert === 'function' && cmvOuvert()) { source.push(['Explorer les métiers', 'bi-compass', 'Découvrir des métiers en cherchant par leur nom, en partant de vos envies ou en répondant à un questionnaire de préférences, voir ce que les employeurs de votre département veulent embaucher, puis rassembler vos résultats dans une synthèse.']); }
  if (id === 'orientation' && typeof UCPM_OUVERT !== 'undefined' && UCPM_OUVERT) { source.push(['Un CV, plusieurs métiers', 'bi-files', 'Quand plusieurs métiers vous intéressent : un seul CV de départ, puis un CV et une lettre pour chacun, sans rien inventer.']); }
  if (qfqOuvert && id === 'informe') { source.push(['Qui fait quoi', 'bi-geo-alt', 'À qui vous adresser dans votre département : des structures et des employeurs, avec leurs coordonnées et la date de vérification.']); }
  return source;
}
function htmlBulleInfoCarte(id) {
  var info = INFOS_CARTE_ACCUEIL[id];
  if (!info) { return ''; }
  var items = itemsInfoCarteAccueil(id).map(function (it) {
    return '<div class="carte-accueil-info-item">' +
      '<i class="bi ' + it[1] + '"></i>' +
      '<span><strong>' + it[0] + '</strong><span>' + it[2] + '</span></span>' +
      '</div>';
  }).join('');
  return '<div class="carte-accueil-info-bulle" id="bulleInfoCarteAccueil">' +
    '<button type="button" class="carte-accueil-info-fermer" id="btnFermerInfoCarteAccueil" aria-label="Fermer">&#10005;</button>' +
    '<p>' + info.intro + '</p>' + items +
    '</div>';
}

// Cablage du "i" : ouverture au survol ET au clic (le clic "epingle" la
// bulle -- elle reste ouverte quand la souris repart ; tactile = clic).
// Bulle position: fixed, placee sous le declencheur, replacee au
// defilement/redimensionnement. Modele : maquette validee, jamais reinvente.
function brancherInfoCarteAccueil(overlay) {
  var trigger = overlay.querySelector('#btnInfoCarteAccueil');
  var bulle = overlay.querySelector('#bulleInfoCarteAccueil');
  if (!trigger || !bulle) { return; }
  var epinglee = false;

  // TACHE : la boite ERIP porte un `transform` (animation d'entree) -- un
  // `position: fixed` a l'interieur s'ancrerait a la boite, pas a l'ecran.
  // On sort donc la bulle dans <body> pour qu'elle soit vraiment fixe
  // par-dessus toute la page (comme la maquette). Nettoyage de l'orpheline
  // precedente, puis retrait quand la fenetre se ferme.
  var orpheline = document.getElementById('bulleInfoCarteAccueilBody');
  if (orpheline) { orpheline.remove(); }
  bulle.id = 'bulleInfoCarteAccueilBody';
  document.body.appendChild(bulle);
  function nettoyer() { if (bulle && bulle.parentNode) { bulle.remove(); } }
  var btnFermerFenetre = overlay.querySelector('#fenetreERIPFermerBtn');
  if (btnFermerFenetre) { btnFermerFenetre.addEventListener('click', nettoyer); }
  var btnRetour = overlay.querySelector('#btnRetourCarteAccueil');
  if (btnRetour) { btnRetour.addEventListener('click', nettoyer); }

  function positionner() {
    var r = trigger.getBoundingClientRect();
    var largeur = bulle.offsetWidth || 300;
    var gauche = Math.min(r.left, window.innerWidth - largeur - 12);
    bulle.style.left = Math.max(12, gauche) + 'px';
    // La bulle ne doit jamais deborder sous le bas de l'ecran : sinon son
    // bas (et sa zone de defilement) devient inatteignable, surtout au
    // toucher. On place sous le declencheur quand il y a assez de place,
    // sinon on l'ancre en haut de l'ecran, et on borne sa hauteur a la
    // place reellement disponible (le contenu defile a l'interieur).
    var margeBas = 16;
    var sousLeDeclencheur = r.bottom + 8;
    var placeEnDessous = window.innerHeight - sousLeDeclencheur - margeBas;
    if (placeEnDessous >= 200) {
      bulle.style.top = sousLeDeclencheur + 'px';
      bulle.style.maxHeight = placeEnDessous + 'px';
    } else {
      var hautFixe = 64;
      bulle.style.top = hautFixe + 'px';
      bulle.style.maxHeight = (window.innerHeight - hautFixe - margeBas) + 'px';
    }
  }
  function ouvrir() {
    bulle.classList.add('ouverte');
    positionner();
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.remove('carte-accueil-info-pulse');
  }
  function fermer() {
    bulle.classList.remove('ouverte');
    trigger.setAttribute('aria-expanded', 'false');
    epinglee = false;
  }

  trigger.addEventListener('mouseenter', ouvrir);
  trigger.addEventListener('mouseleave', function () { if (!epinglee) { fermer(); } });
  trigger.addEventListener('click', function (e) {
    e.stopPropagation();
    epinglee = !epinglee;
    if (epinglee) { ouvrir(); } else { fermer(); }
  });
  bulle.addEventListener('click', function (e) { e.stopPropagation(); });
  var fermerBtn = bulle.querySelector('#btnFermerInfoCarteAccueil');
  if (fermerBtn) { fermerBtn.addEventListener('click', function (e) { e.stopPropagation(); fermer(); }); }
  // Clic n'importe ou ailleurs (dans la fenetre OU sur le fond) -> ferme la bulle.
  document.addEventListener('click', function () { if (bulle.classList.contains('ouverte')) { fermer(); } });
  overlay.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bulle.classList.contains('ouverte')) { e.stopPropagation(); fermer(); }
  }, true);
  window.addEventListener('resize', function () { if (bulle.classList.contains('ouverte')) { positionner(); } });
  var corps = overlay.querySelector('.fenetre-erip-corps');
  if (corps) { corps.addEventListener('scroll', function () { if (bulle.classList.contains('ouverte')) { positionner(); } }, { passive: true }); }

  // Relais pt 8 : le "i" d'un panneau ouvert passe devant les icones
  // persistantes -> on coupe leur pulse (coordinateur js/app.js) tant que
  // le panneau est la.
  if (typeof _pulsePersistantViderTout === 'function') { _pulsePersistantViderTout(); }
  // Pulse d'invitation une seule fois a l'ouverture du panneau (accent).
  void trigger.offsetWidth;
  trigger.classList.add('carte-accueil-info-pulse');
}

function ouvrirCarteAccueil(id) {
  function tuile(btnId, icone, label, description) {
    // `icone` : soit une classe Bootstrap Icons ("bi-..."), soit une entite
    // HTML / un emoji objet (ex. l'ancre du module Reperes, absente du jeu
    // d'icones auto-heberge). LECONS 9.9 : on garde l'icone d'identite reelle
    // de chaque module.
    var htmlIcone = (icone.indexOf('bi-') === 0)
      ? '<i class="bi ' + icone + '"></i>'
      : '<span class="sous-carte-accueil-emoji" aria-hidden="true">' + icone + '</span>';
    return '<button type="button" id="' + btnId + '" class="sous-carte-accueil">' +
      htmlIcone +
      '<strong>' + label + '</strong>' +
      '<span>' + description + '</span>' +
    '</button>';
  }
  function track(outil) {
    if (typeof trackEvenement === 'function') { trackEvenement('outil_utilise', { outil: outil }); }
  }
  function brancher(btnId, fn) {
    var b = document.getElementById(btnId);
    if (b) { b.addEventListener('click', fn); }
  }
  // Aucune tuile de carte ne pulse (decision de Denis, 12/11/2026) : seule la bulle d'information (i) de la carte pulse a la premiere ouverture (brancherInfoCarteAccueil).

  // --- Les 6 cartes ouvrent le MEME panneau (fenetre ERIP + sous-cartes),
  // meme quand il n'y a qu'une seule sous-carte : Denis veut une base
  // identique et stable, prete a accueillir d'autres modules sans tout
  // reconfigurer (decision 2026-08-31). ---
  var CONFIGS = {
    mesdocuments: { titre: '<i class="bi bi-folder2-open titre-icone-accent"></i> Mes documents',
      tuiles: mesDocumentsParcoursOuverts().map(function (p) { return tuile(p.btnId, p.icone, p.titre, p.description); }) },
    preparer: { titre: '<i class="bi bi-person titre-icone-accent"></i> Me préparer à candidater', tuiles: [
      tuile('btnCarteAccueilLettre', 'bi-pen', 'Ma lettre de motivation',
        'Vous écrivez la lettre avec un assistant, phrase par phrase, en prenant le temps.'),
      tuile('btnCarteAccueilEntretien', 'bi-mic', 'M’entraîner à l’entretien',
        'Une séance d’entraînement : vous répondez à des questions d’entretien, à l’écrit ou à voix haute, et l’assistant réagit à vos réponses.')
    ].concat((typeof mtOuvert === 'function' && mtOuvert()) ? [
      // Raccourci vers le module « Qui fait quoi », directement sur les employeurs par secteur (candidatures spontanées) : seulement quand le module est ouvert (MT_OUVERT) ou en aperçu.
      tuile('btnCarteAccueilEmployeurs', 'bi-geo-alt', 'Employeurs près de chez moi',
        'Des employeurs de votre département, classés par secteur, pour envoyer une candidature spontanée. Coordonnées vérifiées et datées.')
    ] : []) },
    boiteaoutils: { titre: '<i class="bi bi-briefcase titre-icone-accent"></i> Boîte à outils', tuiles: [
      tuile('btnCarteAccueilReperes', 'bi-bookmark-star', 'Mes Repères',
        'Gardez les réflexions utiles de votre parcours, pour vous ou votre conseiller.'),
      tuile('btnCarteAccueilCarnet', 'bi-journal-text', 'Mon Carnet',
        'Notez librement ce qui vous passe par la tête, sans rien décider tout de suite.'),
      tuile('btnCarteAccueilLexique', 'bi-book', 'Lexique',
        'Cherchez un mot du monde du travail dès qu’il vous bloque, expliqué simplement.')
    ].concat((typeof MESCOMP_OUVERT !== 'undefined' && MESCOMP_OUVERT) ? [
      // Module « Découvrir mes compétences » : la tuile n'apparait que lorsque le module est ouvert au public (MESCOMP_OUVERT, modules/mes-competences/index.js).
      tuile('btnCarteAccueilMesCompetences', 'bi-compass', 'Découvrir mes compétences',
        'Ce que vos documents montrent déjà que vous savez faire, avec la phrase qui le prouve, et comment le dire.')
    ] : []).concat((typeof cqcpmOuvert === 'function' && cqcpmOuvert()) ? [
      // Espace « Ce qui compte pour moi » : la tuile n'apparait que lorsque l'espace est ouvert (CQCPM_OUVERT, modules/ce-qui-compte/index.js ; en local seulement pour l'instant).
      tuile('btnCarteAccueilCeQuiCompte', 'bi-layers', 'Ce qui compte pour moi',
        'Mettez des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail et sur ce que vous avez vécu. Ni test, ni note.')
    ] : []).concat((typeof buiaOuvert === 'function' && buiaOuvert()) ? [
      // Module « Bien utiliser l'IA » : la tuile n'apparait que lorsque le module est ouvert (BUIA_OUVERT, modules/bien-utiliser-ia/index.js ; en local seulement pour l'instant).
      tuile('btnCarteAccueilBienUtiliserIa', 'bi-chat-left-text', 'Bien utiliser l’IA',
        'Apprenez à écrire une demande claire à un assistant en ligne et à vérifier sa réponse. Ni test, ni note.')
    ] : []) },
    analyse: { titre: '<i class="bi bi-graph-up-arrow titre-icone-accent"></i> Outils d’analyse', tuiles: [
      tuile('btnCarteAccueilBilan', 'bi-graph-up', 'Analyser ma candidature',
        'Mon CV est-il solide ? Un assistant repère ce qui mérite d’être renforcé.'),
      tuile('btnCarteAccueilRegardRecruteur', 'bi-image', 'Un regard sur mon CV',
        'Que verra un recruteur ? Ce qui ressort, ce qui peut faire hésiter.'),
      tuile('btnCarteAccueilAts', 'bi-card-checklist', 'Les mots de votre CV (ATS)',
        'Mon CV parle-t-il comme l’offre ? Comparez le vocabulaire de votre CV à celui d’un métier ou d’une offre. Ni un logiciel de tri, ni une note : la même vérification, en clair.'),
      tuile('btnCarteAccueilCoherence', 'bi-check2-circle', 'Cohérence de mon dossier',
        'Mes documents se tiennent-ils ? Votre CV, votre lettre et votre entretien racontent la même histoire.')
    ] },
    informe: { titre: '<i class="bi bi-newspaper titre-icone-accent"></i> Se tenir informé', tuiles: [
      tuile('btnCarteAccueilAides', 'bi-life-preserver', 'Les aides',
        'Toutes les aides au même endroit : cherchez avec vos mots, ou par situation. Pour qui, combien, où s’adresser.'),
      tuile('btnCarteAccueilActualites', 'bi-newspaper', 'Comprendre le cadre',
        'Des fiches courtes et des liens officiels sur l’emploi, la formation et les dispositifs, à consulter quand vous en avez besoin.'),
      tuile('btnCarteAccueilChiffres', 'bi-bar-chart', 'Comprendre les chiffres',
        'Le chômage, l’emploi, les métiers qui recrutent près de chez vous : des chiffres officiels, expliqués simplement, datés.')
    ].concat((typeof mtOuvert === 'function' && mtOuvert()) ? [
      // Module « Qui fait quoi » : la tuile n'apparait que lorsque le module est ouvert au public (MT_OUVERT, modules/mon-territoire/logique.js ; decision D11).
      tuile('btnCarteAccueilMonTerritoire', 'bi-geo-alt', 'Qui fait quoi',
        'À qui vous adresser dans votre département, et où : des structures pour vous aider et des employeurs, avec leurs coordonnées et la date de vérification.')
    ] : []) },
    orientation: { titre: '<i class="bi bi-signpost-split titre-icone-accent"></i> Vous hésitez encore ?', tuiles: [
      tuile('btnCarteAccueilComparerPistes', 'bi-signpost-split', 'Comparer mes pistes',
        'Mettez deux ou trois pistes, ou deux situations, côte à côte pour choisir en connaissance de cause.')
    ].concat((typeof UCPM_OUVERT !== 'undefined' && UCPM_OUVERT) ? [
      // Module « Un CV, plusieurs métiers » : la tuile n'apparait que lorsque le module est ouvert au public (UCPM_OUVERT, modules/un-cv-plusieurs-metiers/logique.js).
      tuile('btnCarteAccueilUnCvPlusieursMetiers', 'bi-files', 'Un CV, plusieurs métiers',
        'Un seul CV de départ, plusieurs métiers visés : vos CV, vos phrases d’accroche et vos lettres, préparés pour chacun.')
    ] : []).concat((typeof cmvOuvert === 'function' && cmvOuvert()) ? [
      // Module « Explorer les métiers » : la tuile n'apparait que lorsque le module est ouvert (CMV_OUVERT, modules/comprendre-les-metiers/index.js ; en local seulement pour l'instant).
      tuile('btnCarteAccueilComprendreMetiers', 'bi-compass', 'Explorer les métiers',
        'Cherchez un métier, découvrez ceux qui ressemblent à ce que vous aimez faire, ou répondez à un questionnaire de préférences.')
    ] : []) }
  };
  var conf = CONFIGS[id];
  if (!conf) { return; }

  var overlay = ouvrirFenetreERIP({
    titre: conf.titre + htmlDeclencheurInfoCarte(id),
    taille: 'large',
    contenuHTML:
      htmlBulleInfoCarte(id) +
      '<div class="grille-sous-cartes-accueil">' + conf.tuiles.join('') + '</div>' +
      // TACHE (retour Denis 2026-08-31) : en plus de la croix, un vrai bouton
      // "Retour" discret (jamais plus marque que la croix), qui ramene a
      // l'accueil (le panneau est une fenetre posee dessus -> fermer suffit).
      '<div class="carte-accueil-pied">' +
      '<button type="button" class="btn-retour-carte-accueil" id="btnRetourCarteAccueil">&#8592; Retour</button>' +
      '</div>'
  });

  brancher('btnRetourCarteAccueil', function () { fermerFenetreERIP(); });
  if (overlay) { overlay.dataset.carteAccueil = id; brancherInfoCarteAccueil(overlay); }   // l'aide (ampoule) reconnaît ainsi la carte ouverte (consigne 717)

  if (id === 'informe') {
    brancher('btnCarteAccueilAides', function () {
      track('les_aides'); fermerFenetreERIP(); naviguerVers('les-aides-intro');
    });
    brancher('btnCarteAccueilActualites', function () {
      track('se_tenir_informe'); fermerFenetreERIP(); naviguerVers('se-tenir-informe-intro');
    });
    brancher('btnCarteAccueilChiffres', function () {
      track('comprendre_les_chiffres'); fermerFenetreERIP(); naviguerVers('comprendre-les-chiffres-intro');
    });
    brancher('btnCarteAccueilMonTerritoire', function () {
      track('mon_territoire'); fermerFenetreERIP(); naviguerVers('mon-territoire-intro');
    });
    return;
  }
  if (id === 'orientation') {
    brancher('btnCarteAccueilComparerPistes', function () {
      track('aide_decision_orientation'); fermerFenetreERIP(); naviguerVers('aide-decision-intro');
    });
    brancher('btnCarteAccueilUnCvPlusieursMetiers', function () {
      track('un_cv_plusieurs_metiers'); fermerFenetreERIP(); naviguerVers('un-cv-plusieurs-metiers-intro');
    });
    brancher('btnCarteAccueilComprendreMetiers', function () {
      track('comprendre_les_metiers'); fermerFenetreERIP(); naviguerVers('comprendre-les-metiers-intro');
    });
    return;
  }

  if (id === 'mesdocuments') {
    // TACHE (refonte "Mes documents", Phase 3a, 2026-09-02) : "Creer un
    // nouveau CV" passe par une page d'intro routee (pageCreerCv), comme
    // 'pret'/'maj' et les autres modules. Les resets (effacerSauvegarde,
    // cvAnalyse, ...) sont deplaces dans le CTA de cette intro -> ne rien
    // effacer si la personne ne fait que regarder la presentation.
    brancher('btnCarteAccueilCvNouveau', function () {
      track('creer_nouveau_cv');
      if (typeof fermerFenetreERIP === 'function') { fermerFenetreERIP(); }
      naviguerVers('creer-cv');
    });
    // TACHE (refonte "Mes documents", Phase 1 bloc 1.1, 2026-09-01) :
    // "Preparer ma lettre et mon entretien" passe desormais par une PAGE
    // d'introduction routee (pagePreparerLettreEntretien), comme les autres
    // modules -- plus d'ouverture directe de la modale. Son CTA lance
    // ouvrirAssistantDepotCV('pret') (bloc 1.2 : page "Preparer" depliante).
    // "Mettre a jour" garde l'entree directe jusqu'a sa Phase 2.
    // TACHE (retour Denis, 2026-08-31, Chantier 2+3) : deposer un CV
    // existant -> ce CV ne vient pas de Decouverte -> reset ici, au point
    // d'entree (on ne touche PAS ouvrirAssistantDepotCV, fonction partagee).
    brancher('btnCarteAccueilCvPret', function () {
      track('preparer_lettre_entretien');
      dossier.decouverteTerminee = false;
      // TACHE (retour utilisateur 2026-09-16, bug reel confirme : "je saisis
      // mon CV, je vais a l'accueil, je reviens -- aucune reprise proposee,
      // je repars de zero") : _prepLEEtat = null etait pose ICI de facon
      // INCONDITIONNELLE, a chaque clic sur cette tuile -- y compris en
      // rentrant dans le MEME parcours deja en cours, effacant le travail
      // avant meme que _prepLERendreIntro() ait pu verifier travailEnCours
      // (voir son "actionsSynthese"/_introBlocReprise, jamais atteignable
      // par ce chemin). _prepLEEtat n'est ecrit que par 'pret'/'maj'/
      // 'reformuler' (jamais par Decouverte, verifie) -- ne le reinitialiser
      // que lors d'un vrai CHANGEMENT de parcours (_prepLEMode different),
      // jamais en revenant sur celui deja en cours.
      // TACHE (retour utilisateur 2026-09-16, bug reel confirme : "voir mon
      // CV m'amene direct sur Vos documents, alors que je n'ai meme pas
      // fait le 1er passage IA") : dossier.cvAnalyse (utilise par
      // cvDisponible(), js/app.js) n'est JAMAIS ecrit par 'pret'/'maj',
      // seulement par _reformulerCvVersModele() -- un passage precedent par
      // "Reformuler" dans la MEME session le laissait a true, faisant
      // croire a tort que ce CV 'pret' etait deja entierement pret. Meme
      // garde que _prepLEEtat juste au-dessus : reset uniquement lors d'un
      // vrai changement de parcours.
      // TACHE (retour Denis 2026-09-26, chaque parcours de Mes documents
      // autonome) : au-dela de _prepLEEtat/cvAnalyse, un vrai changement de
      // parcours doit aussi vider le contenu du dossier (identite,
      // experiences, formations...) -- sinon un CV d'un AUTRE parcours
      // termine dans la meme session (ex. "Creer un nouveau CV") restait
      // present et se melangeait au CV que la personne s'apprete a deposer
      // ici. Voir viderContenuCVDossier() (js/app.js).
      if (_prepLEMode !== 'pret') {
        _prepLEEtat = null; dossier.cvAnalyse = false;
        if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
      }
      _prepLEEcran = 'intro'; _prepLEDetour = false; _prepLEMode = 'pret';
      if (typeof fermerFenetreERIP === 'function') { fermerFenetreERIP(); }
      naviguerVers('preparer-lettre-entretien');
    });
    // « Directement aux modèles de CV » (consigne 639) : entrée à part. La présentation d'abord ; ce que la personne a déjà rangé avec son assistant se reprend depuis là.
    brancher('btnCarteAccueilCvAssistant', function () {
      track('reprendre_mon_assistant');
      dossier.decouverteTerminee = false;
      _prepLEMode = 'maj'; _reprendreCvActif = false; _prepLEDetour = false;
      if (typeof fermerFenetreERIP === 'function') { fermerFenetreERIP(); }
      naviguerVers('cv-mon-assistant-intro');
    });
    // F9 (25/10/2026) : tuile unique « Reprendre mon CV » (remplace les gestionnaires de « Reformuler et presenter » et de « Mettre a jour »). Les routes
    // 'reformuler-cv' et 'mettre-a-jour-cv' restent : reprises, disquettes, favoris.
    brancher('btnCarteAccueilCvReprendre', function () {
      track('reprendre_cv');
      dossier.decouverteTerminee = false;
      var demarrer = function (effacer) {
        // Remise a zero seulement si on arrive d'un autre parcours ET que la personne le veut (question ci-dessous) ; entre les deux voies on ne touche a rien.
        if (effacer) {
          _prepLEEtat = null; dossier.cvAnalyse = false;
          if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
        }
        if (_prepLEMode === 'reformuler' && _prepLEEcran !== 'intro') { _reformulerEcranReprise = _prepLEEcran; }
        _prepLEEcran = 'intro'; _prepLEDetour = false; _prepLEMode = 'maj'; _reprendreCvActif = true;
        if (typeof fermerFenetreERIP === 'function') { fermerFenetreERIP(); }
        naviguerVers('reprendre-cv');
      };
      var memeFamille = (_prepLEMode === 'maj' || _prepLEMode === 'reformuler');
      if (memeFamille || !_cvTravailEnCours()) { demarrer(false); return; }
      confirmerAction(
        'Garder ce que vous avez déjà fait ?',
        'Votre session contient déjà un CV ou une lettre. Vous pouvez les garder (ils seront repris et vous les validerez) ou repartir d’une page blanche.',
        'Oui, le garder', 'btn-primary', function () { demarrer(false); },
        'Non, repartir de zéro', function () { demarrer(true); }, 'btn-outline-secondary'
      );
    });
    return;
  }

  if (id === 'preparer') {
    brancher('btnCarteAccueilLettre', function () {
      track('co_construire_lettre'); fermerFenetreERIP();
      // TACHE (retour utilisateur 2026-09-17, point 6 : "Continuer/Recommencer
      // comme dans Mes documents") : jusqu'ici, ce clic naviguait tel quel --
      // le dispatcher pageCoLettre() redeposait directement sur l'ecran de
      // travail quitte (_coLettreEcran inchange), sans jamais repasser par
      // l'intro et son encart de reprise. Meme principe que btnCarteAccueilCvPret/
      // Maj/Reformuler juste au-dessus : la tuile force TOUJOURS l'ecran a
      // 'intro', en gardant celui quitte pour le bouton "Continuer" de
      // l'encart (_coLettreEcranRepris, jamais ecrase si deja rempli par un
      // aller-retour precedent tant que l'ecran quitte etait deja 'intro').
      ouvrirModuleCoLettre();
    });
    brancher('btnCarteAccueilEntretien', function () {
      track('preparer_entretien'); fermerFenetreERIP();
      // TACHE (retour utilisateur 2026-09-17, meme principe que
      // btnCarteAccueilLettre juste au-dessus) : la tuile force TOUJOURS
      // l'ecran a 'intro', en gardant celui quitte pour le bouton
      // "Continuer" de l'encart de reprise (_prepaEntretienEcranRepris).
      if (_prepaEntretienEcran !== 'intro') { _prepaEntretienEcranRepris = _prepaEntretienEcran; }
      _prepaEntretienEcran = 'intro';
      _prepaEntretienDetour = false;
      naviguerVers('prepa-entretien');
    });
    brancher('btnCarteAccueilEmployeurs', function () {
      track('employeurs_pres_de_chez_moi'); fermerFenetreERIP();
      // Présentation propre à cette porte d'entrée (même module que « Qui fait quoi »), puis les employeurs.
      naviguerVers('employeurs-intro');
    });
    return;
  }

  if (id === 'boiteaoutils') {
    brancher('btnCarteAccueilReperes', function () {
      track('reperes'); fermerFenetreERIP();
      if (typeof reperesDemarrer === 'function') { reperesDemarrer(); }
    });
    brancher('btnCarteAccueilCarnet', function () {
      track('carnet'); fermerFenetreERIP();
      if (typeof carnetDemarrer === 'function') { carnetDemarrer(); }
    });
    brancher('btnCarteAccueilLexique', function () {
      track('lexique'); fermerFenetreERIP();
      if (typeof lexiqueDemarrer === 'function') { lexiqueDemarrer(); }
    });
    brancher('btnCarteAccueilMesCompetences', function () {
      track('mes_competences'); fermerFenetreERIP(); naviguerVers('mes-competences-intro');
    });
    brancher('btnCarteAccueilCeQuiCompte', function () {
      track('ce_qui_compte'); fermerFenetreERIP();
      if (typeof cqcpmOuvrirDepuis === 'function') { cqcpmOuvrirDepuis(null); } else { naviguerVers('ce-qui-compte-intro'); }
    });
    brancher('btnCarteAccueilBienUtiliserIa', function () {
      track('bien_utiliser_ia'); fermerFenetreERIP(); naviguerVers('bien-utiliser-ia-intro');
    });
    return;
  }

  if (id === 'analyse') {
    brancher('btnCarteAccueilBilan', function () {
      track('bilan_candidature'); fermerFenetreERIP();
      if (typeof demarrerBilanCandidature === 'function') { demarrerBilanCandidature(); }
    });
    brancher('btnCarteAccueilCoherence', function () {
      track('coherence_transversale'); fermerFenetreERIP();
      if (typeof ctDemarrer === 'function') { ctDemarrer(); }
    });
    brancher('btnCarteAccueilRegardRecruteur', function () {
      track('regard_recruteur'); fermerFenetreERIP(); naviguerVers('regard-recruteur-intro');
    });
    brancher('btnCarteAccueilAts', function () {
      track('ats'); fermerFenetreERIP(); naviguerVers('ats-intro');
    });
    return;
  }
}

// TACHE (integration module Bilan de candidature) : point d'entree unique
// de l'outil, appele depuis la tuile "Analyser ma candidature" de la
// Boite a outils -- meme role que ouvrirParcoursEntretien()/ouvrirDepotLettreV1()
// pour leurs tuiles respectives. pageBilanCandidature() (js/app.js) est une
// page independante du tunnel CV/Lettre/Entretien, jamais rattachee a
// docActifActuel().
//
// TACHE (RC-02, architecture finale -- "une seule candidature, source de
// verite des l'entree", 2026-08-22) : le Bilan n'a plus besoin d'un CV
// structure pour fonctionner -- sa seule mission est de comprendre un CV,
// jamais de le construire. N'ouvre donc plus jamais l'assistant de depot
// en mode complet (structuration en champs) : obtenirOuDeposerTexteCV()
// (meme fichier) s'occupe seul d'obtenir un texte exploitable, via un
// depot LEGER si necessaire (depot + relecture, jamais la structuration).
// Construire son CV dans ERIP reste possible, mais devient un second
// parcours, propose depuis le rapport une fois le diagnostic obtenu (voir
// htmlBilanRapport(), js/app.js), jamais impose en amont.
//
// La candidature du Bilan est deposee ICI, des que le texte est obtenu --
// jamais retardee jusqu'au choix d'un assistant sur l'ecran du Bilan
// (analyse UX menee avec Denis : relecture avant choix d'assistant,
// aligne sur CV/Lettre/Entretien, jamais apres comme c'etait le cas
// avant ce chantier). bilanDemarrerDiagnostic() (js/app.js) n'a donc plus
// qu'a lire cette candidature deja validee, jamais a la construire.
// TACHE (retour utilisateur, 2026-08-24) : si une candidature est deja en
// cours (la personne a quitte le Bilan puis y revient, dans la meme
// session), demande desormais explicitement Reprendre/Recommencer au
// lieu de reafficher silencieusement l'ancien etat -- meme principe deja
// applique a Decouverte (voir recommencer(), commentaire "reprendre ou
// repartir de zero"), jamais invente ici pour la premiere fois.
// Vrai dès qu'un travail est engagé dans « Analyser ma candidature » (candidature déposée, diagnostic reçu, page « Préparer » ou écran de travail ouvert).
// Source unique : le départ du module (tuile) et le bouton de sa présentation s'y réfèrent, pour reprendre au lieu de repartir de zéro.
function bilanTravailEnCours() {
  var candidatureExistante = (typeof bilanObtenirCandidature === 'function') ? bilanObtenirCandidature() : null;
  var diagnosticExistant = (typeof bilanObtenirDiagnostic === 'function') ? bilanObtenirDiagnostic() : null;
  var etatEcran = (typeof _etatBilan !== 'undefined' && _etatBilan) ? _etatBilan : {};
  return !!(candidatureExistante || diagnosticExistant ||
    etatEcran.preparer || etatEcran.correction || etatEcran.assistance);
}
function demarrerBilanCandidature() {
  // TACHE (D5a puis D5b, 2026-08-30, DECISION DE DENIS) : quand un TRAVAIL
  // est en cours (pas seulement une candidature deposee -- inclut l'ecran
  // "Preparer" sans depot), on n'affiche plus une boite de dialogue mais
  // on atterrit sur la PAGE DE PRESENTATION du module (mode detour,
  // _etatBilan.voirIntro), qui porte un bandeau "Vous avez une analyse en
  // cours" + boutons "Continuer mon analyse" / "Recommencer a zero"
  // (htmlBilanIntro + brancherEvenementsBilanIntro, js/app.js). Le reset
  // vit dans bilanRecommencerAnalyse() (js/app.js).
  var etatEcran = (typeof _etatBilan !== 'undefined' && _etatBilan) ? _etatBilan : {};
  if (bilanTravailEnCours()) {
    // Consigne 258 (12/11/2026) : MEME forme que « Reprendre mon CV ». On atterrit sur la page de
    // PRESENTATION du module, qui porte le bloc « Reprendre / Recommencer » (htmlBilanIntro, js/app.js) ;
    // « Reprendre » (barre du bas) rouvre le dernier ecran de travail, sans rien griser.
    if (etatEcran) { etatEcran.voirIntro = 'normal'; }
    naviguerVers('bilan');
    return;
  }
  // Pas de travail en cours : on nettoie un eventuel detour perime.
  if (etatEcran) { etatEcran.voirIntro = null; }
  // TACHE (consolidation Bilan, bloc 1.2, Vague 1, 2026-08-30) : premiere
  // entree dans le module (aucune candidature en cours) -> on atterrit sur
  // la page d'introduction (htmlBilanIntro(), js/app.js), dont le bouton
  // "Analyser mon CV" appelle demarrerBilanCandidatureAvecDepot(). Les
  // autres points d'entree restent inchanges : "Recommencer" (ci-dessus) et
  // "Corriger dans le Bilan" (modules/coherence-transversale/ui.js) vont
  // toujours directement au depot.
  naviguerVers('bilan');
}
// TACHE (ciblage offre d'emploi, 2026-08-24, DECISION DE DENIS) : 10
// categories couvrant la NATURE/STATUT de l'employeur (jamais sa TAILLE --
// choix explicite : une PME et une TPE du meme secteur parlent le meme
// registre, alors qu'une association/un hopital public/une entreprise
// privee attendent des vocabulaires differents, l'objectif reel ici).
// 'Autre' toujours en dernier, associe a un champ texte libre (voir
// bilanCorpsCiblageOffreHTML() ci-dessous, bloc 4 de htmlBilanPreparer()).
var BILAN_TYPES_STRUCTURE = [
  'Entreprise privée (secteur marchand)',
  'Fonction publique d’État (administrations, ministères, écoles publiques...)',
  'Fonction publique territoriale (mairies, départements, régions...)',
  'Fonction publique hospitalière (hôpitaux publics, EHPAD publics...)',
  'Établissement sanitaire ou médico-social privé (cliniques privées, EHPAD privés, cabinets)',
  'Association (loi 1901) / économie sociale et solidaire',
  'Coopérative (SCOP, SCIC...)',
  'Artisanat / commerce de proximité',
  'Établissement d’enseignement (public ou privé, formation)',
  'Autre'
];

// TACHE (consolidation Bilan, bloc 3.3, 2026-08-30) : bilanOuvrirChoixSituation()
// (modale "Quelle est votre situation actuelle ?", 6 tuiles) a ete RETIREE.
// La situation se choisit maintenant dans le bloc 3 de htmlBilanPreparer()
// (js/app.js) : memes choix (OBJECTIF_CHOIX_CANDIDATURE), meme effet
// (definirObjectifCandidature()), meme regle "ne s'affiche pas si
// dossier.objectif est deja connu".

// TACHE (ciblage offre d'emploi, 2026-08-24, DECISION DE DENIS ;
// consolidation Bilan, bloc 3.3, 2026-08-30) : collecte offre d'emploi /
// entreprise / site internet / type de structure, exploitee par
// prompts/bilan-v1.md et prompts/bilan-v2.md quand fournie, sans aucun
// effet si rien n'est renseigne (voir bilanFormaterValeurOptionnelle --
// "Non fourni." partout ou une valeur manque). La modale historique
// bilanOuvrirCiblageOffreEmploi() a ete RETIREE : ces champs vivent
// desormais dans le bloc 4 de htmlBilanPreparer() (js/app.js). Corps
// extrait en trois fonctions PARTAGEES -- un seul HTML, un seul cablage,
// une seule lecture (regle "une seule source de verite").
//
// UX du champ offre d'emploi (demande explicite de Denis) : un lien seul
// n'est pas toujours consultable par l'assistant de la personne -- des
// qu'une URL est detectee dans ce champ, un second champ apparait pour
// coller le contenu reel de l'offre si elle y a acces. Si les deux sont
// remplis, le contenu prime (plus utile a l’assistant qu'un lien brut).
// TACHE (panneau Candidature partage, 2026-09-29) : _ciblageOffreSeule, leve
// le temps du rendu par htmlPanneauCandidaturePartage({ offreSeule: true }),
// ne garde que l'offre (Reformuler : le prompt ne lit ni entreprise, ni site,
// ni type de structure). Les fonctions de cablage et de lecture ci-dessous
// acceptent l'absence de ces champs.
var _ciblageOffreSeule = false;
// Etape c3 (24/10/2026) : _ciblageSansOffre, leve le temps du rendu par contenuCoordonneesEntrepriseBilanInline({ sansOffre: true }), retire le
// champ « Offre d'emploi » (candidature spontanee visant une entreprise). Defaut faux : Bilan et Coherence inchanges.
var _ciblageSansOffre = false;
// Page « Preparer » de la lettre (demande de Denis, 24/10/2026) : chaque champ est dans un cadre bien demarque, avec un titre plus grand et une petite icone
// (objets, jamais de visage). Faux partout ailleurs (Bilan, Coherence) : rendu d'origine inchange.
var _ciblageDemarque = false;
function bilanCorpsCiblageOffreHTML() {
  var _offreSeule = _ciblageOffreSeule;
  var _sansOffre = _ciblageSansOffre;
  var demarque = _ciblageDemarque;
  function champ(icone, libelle, corps) {
    if (!demarque) { return '<div class="mb-3"><label class="form-label small fw-bold">' + libelle + '</label>' + corps + '</div>'; }
    return '<div class="mb-3" style="border:2px solid var(--border-strong,#cbd5e1);border-left:5px solid var(--accent);border-radius:10px;padding:0.7rem 0.9rem;background:var(--bg-subtle);">' +
      '<label class="form-label fw-bold" style="font-size:1.05rem;">' + icone + ' ' + libelle + '</label>' + corps + '</div>';
  }
  var entreprise = '<input type="text" class="form-control form-control-sm" id="ciblageEntreprise" placeholder="Ex. Boulangerie Dupont" value="' + echapperAttribut((typeof entrepriseCibleActuelle === 'function' && entrepriseCibleActuelle()) || '') + '">';
  // Pre-rempli depuis dossier.rechercheCandidature.site si deja memorise (meme source que siteCibleActuel()) -- la personne reste libre de corriger.
  var site = '<input type="url" class="form-control form-control-sm" id="ciblageSite" placeholder="https://..." value="' + echapperAttribut((typeof siteCibleActuel === 'function' && siteCibleActuel()) || '') + '">';
  var offre = '<textarea class="form-control form-control-sm" id="ciblageOffre" rows="3" placeholder="Collez ici le texte de l’offre, ou son lien">' +
    echapperAttribut((typeof dossier !== 'undefined' && dossier.rechercheCandidature && (dossier.rechercheCandidature.texteOffre || dossier.rechercheCandidature.lienOffre)) || '') +
    '</textarea>' +
    '<div id="ciblageOffreContenuBloc" style="display:none;" class="mt-2">' +
    '<label class="form-label small fw-bold">Vous avez accès au contenu de cette offre ?</label>' +
    '<p class="text-muted small mb-1">Un lien seul n’est pas toujours consultable par l’assistant : si vous pouvez copier le texte de l’offre, collez-le ici pour une analyse plus fiable.</p>' +
    '<textarea class="form-control form-control-sm" id="ciblageOffreContenu" rows="4" placeholder="Collez ici le contenu complet de l’offre"></textarea></div>';
  var structure = '<select class="form-select select-type-structure" id="ciblageTypeStructure">' +
    '<option value="">Non précisé</option>' +
    BILAN_TYPES_STRUCTURE.map(function (t) {
      var typeStructureMemorise = (typeof dossier !== 'undefined' && dossier.rechercheCandidature && dossier.rechercheCandidature.typeStructure) || '';
      return '<option value="' + echapperAttribut(t) + '"' + (typeStructureMemorise === t ? ' selected' : '') + '>' + t + '</option>';
    }).join('') +
    '</select>' +
    '<input type="text" class="form-control form-control-sm mt-2" id="ciblageTypeStructureAutre" style="display:none;" placeholder="Précisez le type de structure">';
  return (_offreSeule ? '' : champ('&#127970;', 'Entreprise ciblée', entreprise) + champ('&#127760;', 'Site internet de l’entreprise', site)) +
    (_sansOffre ? '' : champ('&#128196;', 'Offre d’emploi', offre)) +
    (_offreSeule ? '' : champ('&#127991;&#65039;', 'Type de structure', structure));
}

// Cable les interactions du corps ci-dessus sur une racine donnee (overlay
// de la modale, ou conteneur du bloc 4 de "Preparer") : detection d'URL
// dans le champ offre -> 2e champ, choix "Autre" -> champ libre. onChange
// (optionnel) est appele a chaque saisie utile, sur le MEME jeu de champs
// que la version modale d'origine (entreprise / site / offre / contenu
// d'offre en 'input', type de structure en 'change') -- jamais le champ
// "Autre".
function bilanCablerCiblageOffre(racine, onChange) {
  activerChampsStandardises(racine);

  var champOffre = racine.querySelector('#ciblageOffre');
  var blocContenu = racine.querySelector('#ciblageOffreContenuBloc');
  function ressembleAUneURL(valeur) { return /^https?:\/\/\S+$/.test((valeur || '').trim()); }
  if (champOffre && blocContenu) {   // absents pour une candidature spontanee visant une entreprise (_ciblageSansOffre)
    champOffre.addEventListener('input', function () {
      blocContenu.style.display = ressembleAUneURL(champOffre.value) ? '' : 'none';
    });
  }

  var selectStructure = racine.querySelector('#ciblageTypeStructure');
  var champAutre = racine.querySelector('#ciblageTypeStructureAutre');
  if (selectStructure && champAutre) {
    selectStructure.addEventListener('change', function () {
      champAutre.style.display = (selectStructure.value === 'Autre') ? '' : 'none';
    });
  }

  if (typeof onChange === 'function') {
    // TACHE (dette B.1, resorption du reliquat interne au collecteur #1,
    // 2026-09-04) : champAutre ajoute a cette liste -- oublie initialement
    // (les 2 autres consommateurs, bloc 4 de "Preparer" et Coherence, ne
    // passent pas d'onChange : ils relisent tout via bilanLireCiblageOffre()
    // au clic final, jamais affectes par ce manque). Sans lui, un
    // consommateur en ecriture immediate (wireModeRecherche) ne capte
    // jamais la frappe dans le champ libre "Autre".
    [racine.querySelector('#ciblageEntreprise'), racine.querySelector('#ciblageSite'),
      champOffre, racine.querySelector('#ciblageOffreContenu'), champAutre].forEach(function (champ) {
      if (champ) { champ.addEventListener('input', onChange); }
    });
    if (selectStructure) { selectStructure.addEventListener('change', onChange); }
  }
}

// Lit les champs du corps ci-dessus sur une racine donnee -> saisieLibre,
// exactement dans la forme attendue par bilanDeposerCandidature()
// (core/moduleOrchestrator.js). Contenu colle prioritaire sur le lien brut.
function bilanLireCiblageOffre(racine) {
  // Champ absent (rendu « offre seule ») => chaine vide, jamais une erreur.
  var lire = function (sel) { var el = racine.querySelector(sel); return el ? el.value : ''; };
  var typeStructure = lire('#ciblageTypeStructure');
  var typeStructureAutre = lire('#ciblageTypeStructureAutre').trim();
  var offreBrute = lire('#ciblageOffre').trim();
  var offreContenu = lire('#ciblageOffreContenu').trim();
  return {
    entrepriseCiblee: lire('#ciblageEntreprise').trim() || null,
    siteEntreprise: lire('#ciblageSite').trim() || null,
    offreEmploi: (offreContenu || offreBrute) || null,
    typeStructure: typeStructure || null,
    typeStructureAutre: (typeStructure === 'Autre' && typeStructureAutre) ? typeStructureAutre : null
  };
}

// TACHE (consolidation Bilan, bloc 3.3, 2026-08-30) : bilanOuvrirCiblageOffreEmploi()
// (modale "Cibler votre analyse") a ete RETIREE. Ces champs vivent
// desormais dans le bloc 4 de htmlBilanPreparer() (js/app.js), via les
// trois fonctions partagees ci-dessus (bilanCorpsCiblageOffreHTML /
// bilanCablerCiblageOffre / bilanLireCiblageOffre). Le depot se fait au
// bouton "Choisir mon assistant" du bas de la page "Preparer".

// TACHE (transfert Coherence transversale -> Bilan, 2026-08-25, DECISION
// DE DENIS) : global transitoire (une seule utilisation), jamais persiste
// (ne fait pas partie de dossier, jamais sauvegarde par la disquette).
// Ecrit par modules/coherence-transversale/ui.js juste avant d'appeler
// demarrerBilanCandidatureAvecDepot() ci-dessous ; lu et remis a null au
// depot final, dans brancherEvenementsBilanPreparer() (js/app.js).
var _ctElementsPourBilan = null;

// options.cvDejaRelu (facultatif) : texte d'un CV deja depose, relu et masque dans une autre etape (voir bilanEntrerPreparation).
function demarrerBilanCandidatureAvecDepot(options) {
  // TACHE (integration module Bilan de candidature, tracking Umami) : point
  // d'entree reel de l'outil -- meme convention que decouverte_demarree
  // (decouverteParcours.js).
  if (typeof trackEvenement === 'function') { trackEvenement('bilan_ouvert'); }
  // TACHE (consolidation Bilan, bloc 3.3, 2026-08-30) : fin de la cascade
  // de 2 a 4 fenetres modales avant d'entrer dans le module. Tout se passe
  // desormais sur l'ecran "Preparer" (htmlBilanPreparer, js/app.js), une
  // seule page depliante :
  //   depot du CV / coller le texte  -> bloc 1 (obtenirOuDeposerTexteCV)
  //   relire / masquer               -> dans le bloc 1 (bilanDemanderRelectureCv, s'ouvre seule apres un collage ; 2026-09-30)
  //   "votre situation"              -> bloc 2 (definirObjectifCandidature)
  //   ciblage entreprise / offre     -> bloc 2 (bilanCorpsCiblageOffreHTML)
  //   transfert Coherence transversale + depot de la candidature -> bouton
  //     "Choisir mon assistant" du bas (brancherEvenementsBilanPreparer).
  // bilanEntrerPreparation() (js/app.js) pose _etatBilan.preparer puis
  // navigue vers le module.
  if (typeof bilanEntrerPreparation === 'function') {
    bilanEntrerPreparation(options && typeof options.cvDejaRelu === 'string' ? options.cvDejaRelu : undefined);
  } else if (typeof naviguerVers === 'function') {
    naviguerVers('bilan');
  }
}

// TACHE (migration Design System, chantier "metiers.js", 7e migration) :
// devient une recette qui appelle la primitive ouvrirFenetreERIP(), taille
// "standard" (520px). fermerChoixAssistantLettreV1() est retiree (aucun
// appelant externe, verifie avant suppression) : fermerFenetreERIP() migre
// desormais ce role.
//
// DECISION D'ARCHITECTURE prise en amont, hors perimetre de cette seule
// migration (point d'architecture dedie) : la largeur d'origine (560px) ne
// correspond a aucun palier de la primitive (standard/520, large/700).
// Plutot que d'ajouter une largeur personnalisee au contrat public de la
// primitive pour un cas unique, un recensement empirique de TOUTES les
// largeurs de fenetre ayant existe dans app.js et metiers.js a montre que
// 560px est un cas isole (5 des 6 largeurs historiques se regroupent
// naturellement autour de 480-520 ou 680-700 -- aucun besoin recurrent
// d'une troisieme famille de largeur). Choix retenu : "standard" (520px,
// ecart de 40px), qui rattache cette fenetre a son groupe naturel plutot
// que de creer une exception. Rendu visuel (lisibilite, disposition des
// elements sur cette largeur legerement reduite) NON suppose ici -- fait
// partie du protocole de validation comportementale fourni a part.
// ---------- Page « Synthèse » (25/10/2026, maquette validée par Denis : docs/MAQUETTE_SYNTHESE_AVANT_ASSISTANT_2026-10-25.html) ----------
// Une seule brique pour « Ma lettre de motivation » (cfg.type = 'lettre') et « M'entraîner à l'entretien » (cfg.type = 'entretien') : ce que l'assistant va recevoir,
// avant le choix de l'assistant. Le CV et la candidature sont en lecture seule (on les modifie dans « Préparer », par « Retour ») ; on peut ajouter la lettre de motivation
// (entretien) et la lettre de recommandation si elles manquent ; « Vos choix » se modifie. Les fonctions pures sont dans modules/synthese-assistant/logique.js.
function _syntheseLigne(ok, titre, corpsHtml) {
  return '<div class="synthese-ligne"><span class="synthese-pastille ' + (ok ? 'ok' : 'vide') + '" aria-hidden="true">' + (ok ? '&#10003;' : '&hellip;') + '</span>' +
    '<div class="synthese-corps"><div class="synthese-titre">' + titre + '</div>' + (corpsHtml || '') + '</div></div>';
}
function _syntheseJetons(liste) {
  return liste.length ? '<div class="synthese-jetons">' + liste.map(function (t) { return '<span class="synthese-jeton">' + echapperAttribut(t) + '</span>'; }).join('') + '</div>' : '';
}
// Les choix d'écriture se modifient SUR la synthèse (retour de Denis, 25/10/2026) : le panneau s'ouvre ici, on ne change jamais de page. Remis à faux à l'arrivée sur la synthèse.
var _syntheseChoixOuverts = false;
// Texte du CV dont les informations ont déjà été lues par l'assistant (version rapide) : la synthèse en tire un résumé complet ; pour un autre CV, seulement l'intitulé et les lignes datées.
var _syntheseCvTexteLu = '';
function htmlSyntheseAvantAssistant(cfg) {
  var estEntretien = cfg.type === 'entretien';
  var doc = cfg.document;
  var texteCv = (doc && doc.type === 'texte') ? doc.valeur : '';
  var cv = resumeCvSynthese({ texteCv: texteCv });
  var h = '<div class="synthese-carte"><h2>Voici ce que l’assistant va recevoir</h2>' +
    '<p class="synthese-note">Rien ne part avant que vous ayez choisi un assistant. Pour changer le CV ou la candidature, utilisez « Retour » : tout se modifie dans la page « Préparer ».</p>';
  // CV : lecture seule. Résumé complet si l'assistant a déjà lu CE CV (départ direct de la version rapide), sinon l'intitulé et les lignes datées du texte.
  var lignesCv = (texteCv && texteCv === _syntheseCvTexteLu && typeof lignesResumeCvStructureSynthese === 'function') ? lignesResumeCvStructureSynthese(dossier) : [];
  h += _syntheseLigne(true, 'Votre CV est bien reçu',
    lignesCv.length
      ? '<div class="synthese-detail">Voici ce que l’assistant y a lu :</div><ul class="synthese-liste">' + lignesCv.map(function (l) { return '<li><strong>' + echapperAttribut(l.libelle) + ' :</strong> ' + echapperAttribut(l.valeur) + '</li>'; }).join('') + '</ul>'
      : (cv.intitule || cv.experiences.length)
        ? '<div class="synthese-detail">' + (cv.intitule ? '<strong>' + echapperAttribut(cv.intitule) + '</strong>' : '') + (cv.experiences.length ? ' · ' + cv.experiences.map(echapperAttribut).join(' · ') : '') + '</div>'
        : '<div class="synthese-detail">' + (doc && doc.type === 'image' ? 'Votre CV (photo ou scan) est lu et prêt.' : 'Votre CV est prêt.') + '</div>');
  // Lettre de motivation (entretien seulement) : on la dépose, on la relit et on la masque ICI, sans quitter la synthèse
  if (estEntretien) {
    var lettre = cfg.lettre;
    var lettreTexte = (lettre && lettre !== 'skip' && lettre.valeur) ? lettre.valeur : '';
    var lettreOk = !!lettreTexte && !!cfg.lettreRelue;
    h += _syntheseLigne(lettreOk, lettreOk ? 'Votre lettre de motivation est bien reçue' : 'Votre lettre de motivation',
      (lettreOk ? '<div class="synthese-detail">Objet : « ' + echapperAttribut(objetLettreSynthese(lettreTexte)) + ' »</div>'
        : '<div class="synthese-detail">Avec votre lettre, l’assistant pose des questions qui correspondent à ce que vous avez écrit, et l’entretien raconte la même histoire que votre candidature. Vous la déposez, la relisez et masquez vos coordonnées ici même.</div>') +
      '<div class="synthese-lettre mt-2">' + (cfg.htmlLettre || '') + '</div>');
  }
  // Candidature : tous les choix faits dans « Préparer »
  var rc = dossier.rechercheCandidature || {};
  var objectif = (typeof OBJECTIF_CHOIX_CANDIDATURE !== 'undefined' ? OBJECTIF_CHOIX_CANDIDATURE : []).filter(function (o) { return o.id === dossier.objectif; })[0];
  var secteur = (typeof SECTEURS_APP !== 'undefined' ? SECTEURS_APP : []).filter(function (s) { return s.cle === dossier.secteurCible; })[0];
  var detailsObjectif = typeof detailsObjectifDossier === 'function' ? detailsObjectifDossier(dossier.objectif) : (dossier.objectif && dossier[dossier.objectif]);
  var jetonsCand = jetonsCandidatureSynthese({
    libelleObjectif: objectif ? objectif.title : '', metierCible: dossier.metierCible, secteurLibelle: secteur ? secteur.libelle : '',
    intituleDomaine: (typeof intituleDomaineActuel === 'function') ? intituleDomaineActuel() : '', entreprise: rc.entreprise, typeStructure: rc.typeStructure,
    lienOffre: rc.lienOffre, texteOffre: rc.texteOffre, civiliteRecruteur: rc.civiliteRecruteur, nomRecruteur: rc.nomRecruteur,
    disponibilite: (detailsObjectif && Array.isArray(detailsObjectif.dispo)) ? detailsObjectif.dispo.join(', ') : ''
  });
  h += _syntheseLigne(jetonsCand.length > 0, 'Votre candidature',
    jetonsCand.length ? _syntheseJetons(jetonsCand) : '<div class="synthese-detail">Le type de candidature n’est pas encore choisi : utilisez « Retour », dans « Votre candidature ».</div>');
  // Appuis : lettre de recommandation (ajout possible ici)
  h += _syntheseLigne(_coLettreRecos.length > 0, 'Votre appui', '<div class="synthese-appuis">' + _coLettreHtmlAppuis({ pourEntretien: estEntretien }) + '</div>');
  // Choix : les réglages d'écriture, modifiables
  var prefs = (dossier.preferencesIAParType && dossier.preferencesIAParType[cfg.type]) || {};
  var jetonsChoix = jetonsChoixSynthese(prefs, GROUPES_STYLE_CV, STYLE_CV_DEFAUTS, LABELS_SITUATION_ACTUELLE[dossier.situationActuelle] || '');
  // Maximum de caractères de la lettre (consigne 641) : il remplace la longueur, ce choix se voit aussi ici.
  var maxCarSynthese = (cfg.type === 'lettre' && typeof plafondCaracteresValide === 'function') ? plafondCaracteresValide(prefs.plafondCaracteres) : 0;
  if (maxCarSynthese) {
    jetonsChoix = jetonsChoix.filter(function (j) { return j.indexOf('Longueur') !== 0; });
    jetonsChoix.push('Maximum : ' + formaterNombreLettre(maxCarSynthese) + ' caractères');
  }
  h += _syntheseLigne(true, 'Vos choix d’écriture pour l’assistant',
    _syntheseJetons(jetonsChoix) +
    '<div class="synthese-detail">Niveau du poste, langage, vocabulaire, ton, longueur et situation : ils sont déjà pris en compte dans le message pour l’assistant. Si ça ne correspond pas à vos attentes (plus ou moins exigeant, autre ton), vous pouvez les changer ici.</div>' +
    '<div class="mt-2"><button type="button" class="btn ' + (_syntheseChoixOuverts ? 'btn-primary' : 'btn-outline-primary') + ' btn-sm" id="btnSynthModifierChoix" aria-expanded="' + (_syntheseChoixOuverts ? 'true' : 'false') + '"><i class="bi bi-sliders" aria-hidden="true"></i> ' + (_syntheseChoixOuverts ? 'Terminé : refermer mes choix' : 'Modifier mes choix') + '</button></div>' +
    (_syntheseChoixOuverts ? '<div class="synthese-choix mt-3">' + contenuRectangleStyleCV(cfg.type, true, true) + '</div>' : ''));
  h += '<div class="synthese-confid">&#128274; Votre nom et vos coordonnées ne partent jamais vers l’assistant. Il reçoit un texte copié, que vous collez vous-même.</div></div>';
  return h;
}
// Câblage des boutons de la synthèse. cfg : { retourPreparer: fonction (revient à « Préparer »), idBlocAdaptation, rerender }
function brancherSyntheseAvantAssistant(cfg) {
  var btnChoix = document.getElementById('btnSynthModifierChoix');
  if (btnChoix) { btnChoix.addEventListener('click', function () { _syntheseChoixOuverts = !_syntheseChoixOuverts; cfg.rerender(); }); }
  if (_syntheseChoixOuverts && typeof wireRectangleStyleCV === 'function') { wireRectangleStyleCV(cfg.type, cfg.rerender); }
  if (typeof _coLettreBrancherAppuis === 'function') { _coLettreBrancherAppuis(cfg.rerender); }
}

function _coLettreRendreSynthese() {
  var html = barreEtapesModule(CO_LETTRE_NAV_ETAPES, 0, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
    htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'Préparer', 'Vérifiez que tout est bien reçu avant de choisir l’assistant.') +
    htmlSyntheseAvantAssistant({ type: 'lettre', document: _coLettreDocument });
  app.innerHTML = '<div class="page-catalogue-contenu co-lettre-parcours">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', 'co-lettre-choix-assistant', 'Continuer &#8594;', {
      onclickPrecedent: '_coLettreRetourDepuisSynthese()', onclickSuivant: '_coLettreVersChoixAssistant()', idSuivant: 'btnCoLettreSyntheseVersAssistant'
    }) + '</div>';
  _coLettreBrancherBandePresentation();
  brancherSyntheseAvantAssistant({ type: 'lettre', retourPreparer: _coLettreRetourDepot, idBlocAdaptation: 'coLettreBlocAdaptation', rerender: _coLettreRendreSynthese });
  if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_synthese_affichee'); }
}

function _prepaEntretienRendreSynthese() {
  var lettreAReleire = !!(_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip' && !_prepaEntretienLettreRelue);   // même règle que « Préparer »
  var html = barreEtapesModule(PREPA_ENTRETIEN_NAV_ETAPES, 0, { routeParIndex: _prepaEntretienRouteEtape, aRevoir: _prepaEntretienEtapeARevoir }) + _prepaEntretienBandePresentation() +
    htmlTitreEtapeModule('bi-mic', 'M’entraîner à l’entretien', 'Préparer', 'Vérifiez que tout est bien reçu avant de choisir l’assistant.') +
    htmlSyntheseAvantAssistant({ type: 'entretien', document: _prepaEntretienDocumentCv, lettre: _prepaEntretienDocumentLettre, lettreRelue: _prepaEntretienLettreRelue, htmlLettre: _prepaEntretienHtmlLettre() });
  app.innerHTML = '<div class="page-catalogue-contenu prepa-entretien-parcours">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', 'prepa-entretien-choix-assistant', 'Continuer &#8594;', {
      onclickPrecedent: '_prepaEntretienRetourDepuisSynthese()', onclickSuivant: '_prepaEntretienEntrerChoixAssistant()', idSuivant: 'btnPrepaSyntheseVersAssistant',
      suivantDesactive: lettreAReleire, suivantDesactiveMessage: 'Relisez d’abord votre lettre<span class="nom-large"> de motivation (bouton « Ouvrir la relecture »)</span>.'
    }) + '</div>';
  _prepaEntretienBrancherBandePresentation();
  _prepaEntretienBrancherLettre(_prepaEntretienRendreSynthese);
  brancherSyntheseAvantAssistant({ type: 'entretien', retourPreparer: _prepaEntretienRetourPreparer, idBlocAdaptation: 'prepaEntretienBlocAdaptation', rerender: _prepaEntretienRendreSynthese });
  if (typeof trackEvenement === 'function') { trackEvenement('prepa_entretien_synthese_affichee'); }
}

// ---------- Ecran "Choisir mon assistant" (remplace la fenetre ouvrirChoixAssistantLettreV1) ----------

// TACHE (chantier "elimination des fenetres de depot CV", module 1/3,
// 2026-09-04) : vraie page, meme composant partage que Bilan/Decouverte/
// Coherence (htmlChoixAssistantBilanCorps(), dette B.2) au lieu d'une
// liste de boutons maison dans une fenetre. ouvrirFenetreAssistantIA() --
// le petit ecran tampon de confirmation avant redirection -- reste
// INCHANGE : ce n'est pas une fenetre de saisie de document, c'est la
// meme confirmation breve deja partagee par les 4 autres parcours.
// TACHE (audit de stabilisation, 2026-09-12, finding 3) : etapes propres a
// Co-construire ma lettre -- meme gabarit que ETAPES_DETAIL_CHOIX_IA
// (js/app.js, contenu propre au circuit CV), jamais reutilise tel quel :
// Co-lettre n'a pas d'ecran de relecture ou l'on decoche/reordonne, la
// lettre se construit par dialogue avec l'assistant puis se colle en une
// seule fois (voir _coLettreRendreReponse ci-dessous).
var _CO_LETTRE_ETAPES_DETAIL = [
  { titre: 'Copie', detail: 'Votre CV relu et vos informations de candidature (poste, entreprise) sont copiés automatiquement, rien à écrire vous-même.' },
  { titre: 'Dialogue', detail: 'L’assistant vous propose une lettre phrase par phrase, en discutant avec vous : vous prenez le temps de la construire ensemble.' },
  { titre: 'Lettre complète', detail: 'Une fois d’accord, l’assistant vous renvoie la lettre complète, prête à être collée ici.' },
  { titre: 'Votre choix', detail: 'Vous relisez la lettre collée, vous l’enregistrez au format qui vous convient. Rien n’est appliqué avant que vous l’ayez vue.' }
];

function _coLettreRendreChoixAssistant() {
  var retour = { situation: _coLettreSituation(), nouvelleDemande: _coLettreNouvelleDemande, quoi: 'votre CV ou les informations de votre candidature' };
  var html = barreEtapesModule(CO_LETTRE_NAV_ETAPES, 1, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
    htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'Choisir l’assistant', 'Une lettre de motivation écrite avec l’assistant de votre choix.') +
    htmlRetourReponseDemande(retour);
  // Rien à refaire : les assistants ne sont montrés qu'à la demande.
  if (!retourReponseMasqueLesAssistants(retour)) { html +=
    '<div class="cv-section co-lettre-etape-choix-ia">' +
    '<h4>&#128172; Choisissez votre assistant</h4>' +
    '<p class="text-muted small mb-2">Cliquez sur un assistant ci-dessous. L’application prépare et copie tout pour vous, puis ouvre l’assistant.</p>' +
    // Etape (e) (24/10/2026) : aide sur le mode vocal. L'application ne peut pas garantir le comportement de l'assistant : elle guide seulement.
    htmlAideModeVocalAssistant() +
    htmlChoixAssistantBilanCorps({
      idErreur: 'coLettreErreurChoixIA', attrAssistant: 'data-assistant-co-lettre',
      etapes: _CO_LETTRE_ETAPES_DETAIL,
      texteConfidentialite: 'Votre CV a déjà été relu et masqué au moment du dépôt. Rien d’autre n’est transmis avant que vous choisissiez un assistant.'
    }) +
    '</div>';
  }
  var suite = !!retour.situation;   // « Continuer », jamais bloqué, quand la lettre est déjà là (consigne 728)
  app.innerHTML = '<div class="page-catalogue-contenu co-lettre-parcours">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', suite ? 'resultats' : null, suite ? 'Continuer &#8594;' : null, { onclickPrecedent: '_coLettreRetourSynthese()', onclickSuivant: suite ? '_coLettreVoirLettreDansVosDocuments()' : undefined }) + '</div>';
  brancherRetourReponse({
    nouvelle: function () { _coLettreNouvelleDemande = true; _coLettreRendreChoixAssistant(); },
    garder: function () { _coLettreNouvelleDemande = false; _coLettreRendreChoixAssistant(); }
  });
  _coLettreBrancherChoixAssistant();
  if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_choix_assistant_affiche'); }
}

// TACHE (etape 2(a) du chantier lettre, 24/10/2026, docs/CHANTIER_LETTRE_CV_DANS_LE_PROMPT_2026-10-23.md) :
// message complet copie pour l'assistant = prompts/lettre-co.md + profil
// (promptCache, comme lettre.md V2 et entretien.md) + section « CV DE LA PERSONNE »
// (le CV relu et masque, assemble par construireMessageLettreCo(),
// modules/lettre-core). Le CV est toujours du texte : une photo ou un scan
// est lu par OCR puis relu par la personne au depot (ouvrirAssistantDepotCV).
// Fonction unique : appelee par le clic sur l'assistant ET par le bouton
// « Copier de nouveau le message complet » de l'ecran d'attente.
// Etape (g) : lettres de recommandation deposees (trois au plus), celle qui part chez l'assistant, reponse a la question. Jamais enregistrees avec
// la session : donnees d'une tierce personne, comme le CV.
var _coLettreRecos = [];
var _coLettreRecoChoisie = null;
var _coLettreRecoReponse = null;   // 'oui' | 'non' | null
var _coLettreRecoFichiers = {};    // id de la lettre -> fichier d'origine (PDF ou photo), gardé en memoire seulement : jamais envoye a l'assistant, jamais enregistre
var _coLettreAppuiMesComp = null;   // null (pas encore répondu) | true | false ; 28/10/2026 : joindre le document « Mes compétences » (seulement s'il est termine) ; choix de la personne, jamais coche d'office
var _coLettreAppuiTexte = '';       // 28/10/2026 : texte libre « Dites-le avec vos mots » (ecrit ou dicte), garde en memoire seulement
var _coLettreAppuiTexteValide = '';   // 10/11/2026 : dernier texte « Dites-le avec vos mots » confirme par « Valider mon texte » (le texte part de toute facon des qu'il est ecrit)
var _coLettreAppuiMotsOuvert = null;  // 10/11/2026 : null = ouvert seulement s'il y a deja un texte ; true / false = choix de la personne
var _coLettreAppuiMesCompDepose = null;   // 10/11/2026 : document « Mes compétences » deposé, relu et masqué par la personne : { texte, nom } ; mémoire seulement
var _coLettreMesCompDepotOuvert = false;  // 10/11/2026 : zone de depot du document « Mes compétences » ouverte
var _coLettreAppuiMoment = '';             // consigne 995 : « un bon moment » raconté (lettre rapide, candidature express), en mémoire seulement
var _coLettreAncienne = null;              // consigne 995 : ancienne lettre de motivation relue et masquée : { texte, nom } ; mémoire seulement
var _coLettreAncienneDepotOuvert = false;

var _profilCiviliteSeule = false;   // leve le temps d'assembler le message de la lettre (etape (f)) ; defaut faux : les autres prompts inchanges
function _coLettreConstruireMessage() {
  var base;
  _profilCiviliteSeule = true;
  try {
    base = (typeof promptCache === 'function')
      ? promptCache('lettre-co', texteProfilEffectif('lettre'))
      : ((typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges['lettre-co']) || '');
  } finally { _profilCiviliteSeule = false; }
  return construireMessageLettreCo(base, _coLettreCvTexte(), _coLettreSectionsJointes());
}
function _coLettreCvTexte() { return (_coLettreDocument && _coLettreDocument.type === 'texte') ? _coLettreDocument.valeur : ''; }
function _coLettreSectionsJointes() {
  var envoyee = (_coLettreRecoReponse === 'non') ? null : recommandationEnvoyeeLettreCo(_coLettreRecos, _coLettreRecoChoisie);
  var autres = (typeof sectionAutresAppuisPourMessage === 'function') ? sectionAutresAppuisPourMessage() : '';
  return [sectionRecommandationLettreCo(envoyee), autres].filter(Boolean).join('\n\n');
}

function _coLettreBrancherChoixAssistant() {
  _coLettreBrancherBandePresentation();

  document.querySelectorAll('[data-assistant-co-lettre]').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var assistant = ASSISTANTS_IA.filter(function (a) { return a.id === bouton.dataset.assistantCoLettre; })[0];
      if (!assistant) { return; }

      // TACHE (etape 2(a), 24/10/2026) : le CV relu et masque voyage DANS le
      // message copie (section « CV DE LA PERSONNE »). Plus de second temps
      // « Copier mon CV » : c'etait la source du bug de sequencement
      // (presse-papiers ecrase) et la personne n'a plus rien a recopier
      // pendant l'echange.
      var etapesLettreCo = [
        'Le message de démarrage est <strong>automatiquement copié</strong> dans votre presse-papiers : il contient les consignes, vos informations de candidature et votre CV relu.',
        'Une fois sur le site de {ASSISTANT}, cliquez dans la zone de conversation et faites <span class="cle-pulse">Ctrl + V</span>, puis appuyez sur <strong>Entrée</strong>.',
        'Répondez ensuite aux questions de l’assistant. Il n’y a rien d’autre à copier : votre CV est déjà dans le message.'
      ];

      ouvrirFenetreAssistantIA({
        nomAssistant: assistant.nom,
        idAssistant: assistant.id,
        urlAssistant: assistant.url,
        etapes: etapesLettreCo,
        construireTexteACopier: _coLettreConstruireMessage,
        onApresValidation: function (urlAssistant, nomAssistant) {
          // TACHE (retour utilisateur : "etendre l'ecran tampon avant l’assistant a
          // CV/Lettre/Entretien, pour la coherence de tout le parcours") :
          // window.open() ne se declenche pas ici -- urlAssistant/nomAssistant
          // voyagent jusqu'a l'ecran "reponse" via _etatTransitionIA (js/
          // app.js, globale, deja partagee par les 4 autres parcours), qui
          // decide seule du moment ou l'ouverture reelle se declenche.
          _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
          _coLettreReponseForcerCollage = false;
          _coLettreEnvoi = _coLettreEmpreinte();
          _coLettreAttente = null;
          _coLettreEcran = 'reponse';
          naviguerVers('co-lettre');
        }
      });
    });
  });
}

// TACHE (retour utilisateur : impression a la fin, comme pour l'entretien) :
// meme principe que ouvrirRecuperationEntretien() -- collage instantane,
// analyse de la reponse (meme forme JSON que lettre.md V2 : accroche/
// arguments/lettre{objet,texte}, voir prompts/lettre-v1.md elargi), puis
// generation du VRAI document Word natif (genererDocxNatifLettre, deja
// existante -- reutilisee telle quelle, aucune logique dupliquee).
// TACHE (chantier "Videos d'accompagnement") : parametre estImage ajoute
// (facultatif, false par defaut) -- seul changement de signature necessaire
// pour piloter l'affichage du bloc Astuce, sans quoi cette fonction n'avait
// aucun moyen de savoir si le document depose etait une image/PDF (voir
// ouvrirChoixAssistantLettreV1(), seul appelant, mis a jour en consequence).
// ---------- Ecran "Coller la reponse" (remplace la fenetre ouvrirRecuperationLettreV1) ----------

// TACHE (chantier "elimination des fenetres de depot CV", module 1/3,
// 2026-09-04) : meme contenu et memes mecanismes EXACTEMENT (decompte/
// popup bloque/"je suis de retour", collage instantane, analyse JSON,
// generation DOCX) que l'ancienne fenetre -- seul le conteneur change
// (page routee au lieu de ouvrirFenetreERIP). "Terminé" navigue
// desormais vers "Vos documents" au lieu de fermer une fenetre.

// Rappel des coordonnees RETIRE de l'ecran de collage (demande de Denis, 24/10/2026) : redondant. Au clic sur « Importer », la personne arrive sur « Vos documents »,
// ou le rectangle des coordonnees (meme mecanisme que le CV, pre-rempli depuis le CV anonymise) s'affiche dans la page.

// TACHE (retour utilisateur 2026-09-17, point 4) : _coLettreLettreImprimableHtml()
// et _coLettreOuvrirApercuLettre() (panneau iframe d'apercu/impression
// propre a cet ecran) sont retirees -- leur seul appelant (le bouton
// "Aperçu / Imprimer" de l'ecran "Coller la reponse") a disparu avec la
// bascule vers l'interface moderne de "Vos documents" (voir _coLettreRendreReponse()
// plus haut), qui a deja son propre apercu + impression, source unique pour
// toute lettre du dossier.

function _coLettreRendreReponse() {
  // TACHE (retour utilisateur : "etendre l'ecran tampon avant l’assistant a CV/
  // Lettre/Entretien") : coupe systematiquement tout decompte herite d'un
  // rendu precedent AVANT de reconstruire quoi que ce soit -- cette
  // fonction se rappelle elle-meme a chaque changement de phase (voir plus
  // bas), meme precaution que naviguerVers()/afficherEtape() (js/app.js,
  // decouverteParcours.js).
  clearInterval(_intervalleDecompteIA);
  // TACHE (retour utilisateur 2026-09-17, bug reel confirme : "j'importe ma
  // lettre, je la vois dans Vos documents, je clique Retour et je retombe
  // sur un ecran de collage vide -- comme si le travail avait disparu") :
  // la lettre et les coordonnees NE sont PAS perdues (dossier.ia.lettre /
  // dossier.identite ne sont jamais effaces par une navigation), mais cet
  // ecran, lui, repart de zero a chaque re-rendu (le texte colle ne vit que
  // dans le textarea du DOM, _etatTransitionIA est remis a null au moment
  // de l'import, voir plus bas). _etatTransitionIA === null ICI ne peut
  // arriver que par ce chemin (l'entree normale, onApresValidation plus
  // bas, pose TOUJOURS une transition fraiche) -- signal fiable pour
  // distinguer "on revient apres coup" de "on est en plein parcours".
  // Affiche donc un ecran de confirmation (lettre deja la, coordonnees
  // deja visibles/modifiables) plutot que de refaire croire qu'il faut
  // tout recoller. "Coller une nouvelle reponse" (_coLettreReponseForcerCollage)
  // permet de revenir volontairement a l'ecran de collage normal.
  if (_coLettreAttente) {   // la lettre avait été retouchée : à la personne de choisir (consigne 728)
    app.innerHTML = '<div class="page-catalogue-contenu co-lettre-parcours">' +
      barreEtapesModule(CO_LETTRE_NAV_ETAPES, 2, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
      htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'Votre lettre') +
      htmlRetourReponseArrivee({ retouche: 'votre lettre' }) +
      '</div>' +
      '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_coLettreRetourChoixAssistant()' }) + '</div>';
    _coLettreBrancherBandePresentation();
    brancherRetourReponse({
      prendre: function () { _coLettreGarderReponse(_coLettreAttente); },
      ancienne: function () { _coLettreAttente = null; _coLettreReponseForcerCollage = false; _coLettreVoirLettreDansVosDocuments(); }
    });
    return;
  }
  var lettreDejaImportee = !_etatTransitionIA && !_coLettreReponseForcerCollage && !!(dossier.ia && dossier.ia.lettre &&
    (dossier.ia.lettre.texte || (dossier.ia.lettre.versions && dossier.ia.lettre.versions.length)));
  if (lettreDejaImportee) {
    app.innerHTML = '<div class="page-catalogue-contenu co-lettre-parcours">' +
      barreEtapesModule(CO_LETTRE_NAV_ETAPES, 2, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
      htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'Votre lettre') +
      htmlRetourReponseResultat(_coLettreSituation()) +
      htmlRetourReponseImportee({ titre: 'Votre lettre est déjà là', voir: 'Voir ma lettre dans « Vos documents » &#8594;' }) +
      '</div>' +
      '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_coLettreRetourChoixAssistant()' }) + '</div>';
    _coLettreBrancherBandePresentation();
    brancherRetourReponse({
      voir: _coLettreVoirLettreDansVosDocuments,
      recoller: function () { _coLettreReponseForcerCollage = true; _coLettreRendreReponse(); },
      nouvelle: _coLettreNouvelle
    });
    if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_reponse_deja_importee_affichee'); }
    return;
  }
  // TACHE (etape 2(b), 24/10/2026) : le CV est deja dans le message copie
  // au clic sur l'assistant, donc plus de bouton « Copier mon CV » ni de
  // « Je suis de retour » bloque. Reste un bouton FACULTATIF pour recopier le
  // message complet (nouvelle conversation, collage rate) : meme message que
  // celui du premier clic (_coLettreConstruireMessage), jamais un texte different.
  // Des que la reponse est collee (recue ou coupee), ce bloc laisse la place a une ligne « etape validee » : la personne n'est plus attiree par Ctrl + V ni par le bouton de recopie (demande de Denis, 28/10/2026).
  var htmlRecopierMessage =
    '<div id="blocMessageDepartLettreV1" class="mb-3 p-3 text-center" style="background:var(--accent-bg-subtle);border-radius:8px;">' +
    '<p class="mb-2" style="line-height:1.5;">Le message de démarrage (les consignes, vos informations de candidature et votre CV relu) ' +
    'a déjà été copié. Collez-le dans la conversation de l’assistant avec <span class="cle-pulse">Ctrl + V</span> : il n’y a rien d’autre à copier.</p>' +
    '<button type="button" id="btnRecopierMessageLettreV1" class="btn btn-outline-secondary btn-sm" title="Copier de nouveau le message complet">' +
    '&#128203; Copier de nouveau le message complet</button>' +
    '<p id="confirmationRecopieLettreV1" class="small mt-2 mb-0" style="color:var(--success-strong);" role="status"></p>' +
    '</div>' +
    '<p id="messageDepartValideLettreV1" class="text-center mb-3" style="display:none;color:var(--success-strong);font-weight:600;" role="status">&#10003; Étape validée : le message de départ a bien été transmis à l’assistant.</p>';
  var contenuHTML =
    htmlRecopierMessage +
    // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : voir htmlCollageUniquePage() (js/app.js).
    htmlCollageUniquePage('LettreV1') +
    // Vérification du 23/12/2026 : l'assistant a déjà bloqué après la validation des paragraphes, sans rendre la lettre ; la redemander le débloque.
    '<p class="small mt-3 mb-0" id="aideLettreNonRendue"><strong>L’assistant ne vous rend pas la lettre ?</strong> Écrivez-lui, dans la même conversation : ' +
    '« Écrivez-moi la lettre complète maintenant, avec le bloc à copier. » Puis relisez-la : des phrases peuvent avoir changé.</p>';

  app.innerHTML = '<div class="page-catalogue-contenu co-lettre-parcours">' +
    barreEtapesModule(CO_LETTRE_NAV_ETAPES, 2, { routeParIndex: _coLettreRouteEtape, aRevoir: _coLettreEtapeARevoir }) + _coLettreBandePresentation() +
    htmlTitreEtapeModule('bi-pen', 'Ma lettre de motivation', 'En attente de votre lettre') +
    (_coLettreAReponse() ? htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true }) : '') +
    '<div class="cv-section">' + contenuHTML + '</div>' +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_coLettreRetourChoixAssistant()' }) + '</div>';
  _coLettreBrancherBandePresentation();
  if (typeof trackEvenement === 'function') { trackEvenement('co_lettre_reponse_affichee'); }

  // TACHE (retour utilisateur 2026-09-17, point 4) : l'ancien bouton
  // "Terminé, merci !" (et le "Retour" qu'il fallait deja corriger, voir
  // commit precedent) disparait avec les 3 boutons DOCX/Apercu/version
  // courte -- l'import (« Continuer » de la fenetre unique, plus bas) navigue desormais
  // lui-meme directement vers "Vos documents" des qu'il reussit.

  brancherRetourReponse({
    garder: function () {
      clearInterval(_intervalleDecompteIA);
      _etatTransitionIA = null;
      _coLettreNouvelleDemande = false;
      _coLettreReponseForcerCollage = false;
      _coLettreVoirLettreDansVosDocuments();
    }
  });

  var btnRecopierMessage = document.getElementById('btnRecopierMessageLettreV1');
  if (btnRecopierMessage) {
    btnRecopierMessage.addEventListener('click', function () {
      var messageComplet = _coLettreConstruireMessage();
      var confirmation = document.getElementById('confirmationRecopieLettreV1');
      function confirmerRecopie() {
        if (confirmation) { confirmation.textContent = '✓ Message copié. Vous pouvez le coller dans l’assistant.'; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(messageComplet).then(confirmerRecopie).catch(function () {
          var z = document.createElement('textarea');
          z.value = messageComplet;
          document.body.appendChild(z);
          z.select();
          document.execCommand('copy');
          z.remove();
          confirmerRecopie();
        });
      }
    });
  }

  // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : « Coller la reponse » lit et verifie (analyseur pur) sans rien enregistrer ;
  // l'import (ecriture dans le dossier, puis « Vos documents ») a lieu au clic sur « Continuer » (barre du bas).
  brancherCollageUniquePage({
    suffixe: 'LettreV1', idAncre: 'fcRacineLettreV1', rerendre: _coLettreRendreReponse, evenementBloque: 'lettre_popup_bloque',
    module: {
      libelleSuite: 'Voir ma lettre',
      quoi: 'L’assistant vient d’écrire votre lettre de motivation, en plusieurs versions.',
      pourquoi: 'Vous partez d’un texte déjà écrit à partir de votre CV, et vous gardez ce qui vous ressemble.',
      verif: 'relisez la lettre à la recherche des mots ou des expressions qui reviennent trop souvent et des formules toutes faites, puis assurez-vous que tout est cohérent avec votre parcours.'
    },
    verifier: function (texte) {
      var r = (typeof analyserReponseIALettre === 'function') ? analyserReponseIALettre(texte) : { succes: false };
      return { ok: !!r.succes };
    },
    onEtat: function (etatFenetre) {
      var recue = (etatFenetre === 'recu' || etatFenetre === 'coupe');
      var blocDepart = document.getElementById('blocMessageDepartLettreV1');
      var ligneValidee = document.getElementById('messageDepartValideLettreV1');
      if (blocDepart) { blocDepart.style.display = recue ? 'none' : ''; }
      if (ligneValidee) { ligneValidee.style.display = recue ? '' : 'none'; }
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _coLettreRetourChoixAssistant();
    },
    onContinuer: function (texte) {
      var resultat = analyserReponseIALettre(texte);
      if (!resultat.succes) { return; }
      // TACHE (retour utilisateur : "etendre l'ecran tampon avant l’assistant a
      // CV/Lettre/Entretien") : import reellement termine -- la transition
      // en attente n'a plus lieu d'etre (meme reinitialisation que dans les
      // 3 autres parcours).
      _etatTransitionIA = null;
      var arrivee = { valeurs: resultat.valeurs, empreinte: _coLettreEnvoi || _coLettreEmpreinte() };
      var actuelle = dossier.ia && dossier.ia.lettre;
      // Une lettre retouchée n'est jamais remplacée sans accord (consigne 728).
      if (actuelle && retourReponseRetouchee(actuelle, retourReponseSignatureLettre(actuelle))) {
        _coLettreAttente = arrivee;
        _coLettreRendreReponse();
        return;
      }
      _coLettreGarderReponse(arrivee);
    }
  });
}

// TACHE (Preparer un entretien, Etape 5) : fenetre "en attente de votre
// reponse", affichee immediatement au moment de quitter l'appli pour
// l'assistant choisi.
// TACHE (retour utilisateur : nettoyage + DOCX répare) : le carre
// "Agrandir" et le bouton "Enregistrer en PDF" sont retires (plus
// d'actualite). Le bouton DOCX ne se contentait plus que de coller le
// texte brut tel quel dans l'ancien mecanisme html-docx.js (echouait
// silencieusement si le texte etait vide -- "ne fait rien"). Il analyse
// desormais reellement la reponse collee (analyserReponseIAEntretien,
// deja existante), l'enregistre dans dossier.ia.entretien, puis genere le
// VRAI document Word natif (genererDocxNatifEntretien, deja construite --
// meme mise en forme pistes/amorce que partout ailleurs dans l'appli,
// aucune logique dupliquee).
// ---------- Ecran "Coller la reponse" (remplace la fenetre ouvrirRecuperationEntretien) ----------

// TACHE (chantier "elimination des fenetres de depot CV", module 3/3,
// 2026-09-04) : meme contenu et memes mecanismes EXACTEMENT (decompte,
// popup bloque, "je suis de retour", collage instantane, analyse,
// generation DOCX) -- seul le conteneur change (page au lieu de
// ouvrirFenetreERIP). "Terminé" navigue vers "Vos documents" au lieu de
// fermer une fenetre.
function _prepaEntretienRendreReponse() {
  // TACHE (retour utilisateur : "etendre l'ecran tampon avant l’assistant a CV/
  // Lettre/Entretien") : coupe systematiquement tout decompte herite d'un
  // rendu precedent AVANT de reconstruire quoi que ce soit -- cette
  // fonction se rappelle elle-meme a chaque changement de phase (voir plus
  // bas), meme precaution que les 3 autres parcours.
  clearInterval(_intervalleDecompteIA);
  // Consigne 728 : nouvelle réponse en attente d'un choix, ou préparation déjà là.
  var dejaLa = !_prepaEntretienAttente && !_etatTransitionIA && !_prepaEntretienForcerCollage && _prepaEntretienAReponse();
  if (_prepaEntretienAttente || dejaLa) {
    app.innerHTML = '<div class="page-catalogue-contenu">' +
      barreEtapesModule(PREPA_ENTRETIEN_NAV_ETAPES, 2, { routeParIndex: _prepaEntretienRouteEtape, aRevoir: _prepaEntretienEtapeARevoir }) + _prepaEntretienBandePresentation() +
      htmlTitreEtapeModule('bi-mic', 'M’entraîner à l’entretien', 'Votre préparation') +
      (dejaLa
        ? htmlRetourReponseResultat(_prepaEntretienSituation()) + htmlRetourReponseImportee({ titre: 'Votre préparation est déjà là', voir: 'Voir ma préparation dans « Vos documents » &#8594;' })
        : htmlRetourReponseArrivee({ retouche: 'votre préparation' })) +
      '</div>' +
      '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_prepaEntretienRetourChoixAssistant()' }) + '</div>';
    _prepaEntretienBrancherBandePresentation();
    brancherRetourReponse({
      voir: _prepaEntretienVoirFicheDansVosDocuments,
      recoller: function () { _prepaEntretienForcerCollage = true; _prepaEntretienRendreReponse(); },
      nouvelle: _prepaEntretienNouvelle,
      prendre: function () { _prepaEntretienGarderReponse(_prepaEntretienAttente); },
      ancienne: function () { _prepaEntretienAttente = null; _prepaEntretienVoirFicheDansVosDocuments(); }
    });
    return;
  }
  var contenuHTML =
    // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : voir htmlCollageUniquePage() (js/app.js).
    htmlCollageUniquePage('Entretien');

  app.innerHTML = '<div class="page-catalogue-contenu">' +
    barreEtapesModule(PREPA_ENTRETIEN_NAV_ETAPES, 2, { routeParIndex: _prepaEntretienRouteEtape, aRevoir: _prepaEntretienEtapeARevoir }) + _prepaEntretienBandePresentation() +
    htmlTitreEtapeModule('bi-mic', 'M’entraîner à l’entretien', 'En attente de votre préparation') +
    (_prepaEntretienAReponse() ? htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true }) : '') +
    '<div class="cv-section">' + contenuHTML + '</div>' +
    '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_prepaEntretienRetourChoixAssistant()' }) + '</div>';
  _prepaEntretienBrancherBandePresentation();
  if (typeof trackEvenement === 'function') { trackEvenement('prepa_entretien_reponse_affichee'); }
  brancherRetourReponse({
    garder: function () {
      clearInterval(_intervalleDecompteIA);
      _etatTransitionIA = null;
      _prepaEntretienNouvelleDemande = false;
      _prepaEntretienForcerCollage = false;
      _prepaEntretienVoirFicheDansVosDocuments();
    }
  });

  // Fenetre unique « Collez la reponse » (dette B.17, etape C, 2026-10-28) : « Coller la reponse » lit et verifie (analyseur pur) sans rien enregistrer ;
  // l'import (ecriture dans le dossier, puis « Vos documents ») a lieu au clic sur « Continuer » (barre du bas).
  brancherCollageUniquePage({
    suffixe: 'Entretien', idAncre: 'fcRacineEntretien', rerendre: _prepaEntretienRendreReponse, evenementBloque: 'entretien_popup_bloque',
    module: {
      libelleSuite: 'Voir ma préparation',
      quoi: 'L’assistant vient de préparer votre entretien : présentation, points à préparer et questions possibles.',
      pourquoi: 'Vous arrivez à l’entretien en sachant à quoi vous attendre, ce qui rassure.',
      verif: 'cette préparation n’aborde que certains aspects de votre parcours, sans en faire le tour : le recruteur pourra toujours poser d’autres questions et explorer d’autres dimensions de votre vie professionnelle. Gardez ce qui vous ressemble et reformulez avec vos mots.'
    },
    verifier: function (texte) {
      return { ok: !!analyserReponseIAEntretien(texte).succes };
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _prepaEntretienRetourChoixAssistant();
    },
    onContinuer: function (texte) {
      var resultat = analyserReponseIAEntretien(texte);
      if (!resultat.succes) { return; }
      // TACHE (retour utilisateur : "etendre l'ecran tampon avant l’assistant a
      // CV/Lettre/Entretien") : import reellement termine -- la transition
      // en attente n'a plus lieu d'etre (meme reinitialisation que dans les
      // 3 autres parcours).
      _etatTransitionIA = null;
      var arrivee = { valeurs: resultat.valeurs, empreinte: _prepaEntretienEnvoi || _prepaEntretienEmpreinte() };
      var actuelle = dossier.ia && dossier.ia.entretien;
      if (actuelle && retourReponseRetouchee(actuelle, retourReponseSignatureEntretien(actuelle))) {
        _prepaEntretienAttente = arrivee;
        _prepaEntretienRendreReponse();
        return;
      }
      _prepaEntretienGarderReponse(arrivee);
    }
  });
}

// TACHE (Preparer un entretien, Etapes 4 et 5) : enchaine automatiquement --
// des le clic sur un assistant, celui-ci s'ouvre ET la fenetre de
// recuperation apparait dans le meme geste (demande explicitement).
// TACHE (chantier "fenetre de verification unifiee") : ouvre desormais
// ouvrirFenetreAssistantIA() (js/app.js, meme fonction que la page Action)
// -- meme "Avant de continuer" (etapes, aperçu du rond bleu, decompte) que
// les 3 autres parcours, au lieu de copier le presse-papiers puis
// enchainer directement. Ce raccourci transmet toujours du texte (jamais
// d'image), ETAPES_ASSISTANT_IA_TEXTE convient donc sans variante.
// Section « FICHE DE PRÉPARATION DÉJÀ ÉTABLIE » : le contenu de dossier.ia.entretien (fiche rapide ou séance précédente), en texte simple. Vide s'il n'y a rien.
// Réservée à l'entraînement (demarrerEnvoiIAEntretien) ; la fiche rapide ne la reçoit jamais, sinon elle repartirait d'une fiche existante.
function _prepaEntretienSectionFicheDejaEtablie() {
  var e = dossier.ia && dossier.ia.entretien;
  if (!e || !(e.presentation || (e.pointsAPreparer || []).length || (e.questionsAnticipees || []).length)) { return ''; }
  var l = ['FICHE DE PRÉPARATION DÉJÀ ÉTABLIE (la personne l’a déjà lue : à compléter par l’entraînement, jamais à refaire)', ''];
  if (e.presentation) { l.push('Idées pour se présenter : ' + e.presentation, ''); }
  if ((e.pointsAPreparer || []).length) { l.push('Points à préparer :'); e.pointsAPreparer.forEach(function (x) { l.push('- ' + x); }); l.push(''); }
  if ((e.questionsAnticipees || []).length) {
    l.push('Questions anticipées :');
    e.questionsAnticipees.forEach(function (q) {
      var qt = (q && typeof q === 'object') ? q : { question: q };
      l.push('- ' + (qt.question || '') + ((qt.pistes && qt.pistes.length) ? ' (pistes : ' + qt.pistes.join(', ') + ')' : '') + (qt.amorce ? ' (amorce : ' + qt.amorce + ')' : ''));
    });
    l.push('');
  }
  if ((e.questionsDuCandidat || []).length) { l.push('Questions à poser au recruteur :'); e.questionsDuCandidat.forEach(function (x) { l.push('- ' + x); }); }
  return l.join('\n').replace(/\n+$/, '');
}
function demarrerEnvoiIAEntretien(assistant) {
  ouvrirFenetreAssistantIA({
    nomAssistant: assistant.nom,
    idAssistant: assistant.id,
    urlAssistant: assistant.url,
    etapes: ETAPES_ASSISTANT_IA_TEXTE,
    construireTexteACopier: function () {
      // Option A (decision v3 point 17, actee Denis 2026-09-03) : ce chemin
      // (module dedie "Preparer un entretien" de l'accueil + choix explicite
      // "entretien" depuis une fiche metier -- ouvrirParcoursEntretien) est
      // devenu celui du COACHING LONG par echanges : prompt 'entretien'
      // (accompagnement progressif). Le format court 'entretien-accueil'
      // (tout livre en une reponse) est desormais celui du pipeline de
      // candidature -- cartes "pret" / "maj" (voir wireChoixAssistantIA,
      // js/app.js). texteProfilEffectif() respecte une eventuelle correction
      // manuelle faite via "Verifier les informations".
      var messageEntretien = promptCache('entretien', texteProfilEffectif('entretien'));
      // N4 (24/10/2026) : lettre de recommandation de reference, pour un cas pratique plus pertinent.
      var sectionRecoEntretien = (typeof sectionAppuisPourMessage === 'function') ? sectionAppuisPourMessage() : '';
      var messageComplet = sectionRecoEntretien ? messageEntretien + '\n\n' + sectionRecoEntretien : messageEntretien;
      // 26/10/2026 : la fiche deja faite (version rapide ou seance precedente) part avec l'entrainement, qui la complete au lieu de tout refaire.
      var sectionFiche = _prepaEntretienSectionFicheDejaEtablie();
      return sectionFiche ? messageComplet + '\n\n' + sectionFiche : messageComplet;
    },
    onApresValidation: function (urlAssistant, nomAssistant) {
      _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
      _prepaEntretienEnvoi = _prepaEntretienEmpreinte();
      _prepaEntretienAttente = null;
      _prepaEntretienForcerCollage = false;
      _prepaEntretienEcran = 'reponse';
      naviguerVers('prepa-entretien');
    }
  });
}

// TACHE (correction bug : page Action bloquee, comportement inchange) : ce
// raccourci ne passe jamais par le clic sur une carte (pageResultats()),
// qui est le seul autre endroit initialisant cette etape -- sans cette
// ligne, la page Action affiche "carteChoisie" vrai mais aucun accordeon
// jamais "atteint", et reste bloquee en permanence (meme pour les autres
// cartes). Meme convention deja utilisee ailleurs (app.js, boutons
// btnSuggererLettre/btnSuggererEntretien).
function _prepaEntretienEntrerChoixAssistant() {
  dossier.dernierDocumentPrepare = 'entretien';
  etatAccordeon['adaptation-metier'] = etatAccordeon['adaptation-metier'] || false;
  _prepaEntretienEcran = 'choix-assistant';
  naviguerVers('prepa-entretien');
}
// 25/10/2026 : la page « Synthèse » passe avant le choix de l'assistant (maquette validée par Denis). Mêmes préparatifs que l'entrée directe sur le choix.
function _prepaEntretienEntrerSynthese() {
  _syntheseChoixOuverts = false;
  dossier.dernierDocumentPrepare = 'entretien';
  etatAccordeon['adaptation-metier'] = etatAccordeon['adaptation-metier'] || false;
  _prepaEntretienEcran = 'synthese';
  naviguerVers('prepa-entretien');
}
function _prepaEntretienRetourSynthese() {
  _prepaEntretienEcran = _approfondiViaEncart ? 'synthese' : 'preparer';
  naviguerVers('prepa-entretien');
}

// ---------- Ecran "Preparer" (remplace les 3 blocs CV/Lettre/Entreprise-poste) ----------

// TACHE (retour utilisateur 2026-09-17, "je veux que la 1ere page de ce
// module soit exactement la meme que Co-construire ma lettre") : reprend
// le MEME patron a 4 blocs deplies que _coLettreRendreDepot() (plus haut
// dans ce fichier) -- CV, relecture/masquage, candidature (memes briques
// partagees contenuCandidature()/contenuModeRecherche()/OBJECTIF_CHOIX_CANDIDATURE),
// adaptation au metier (contenuRectangleStyleCV()) -- a la place de
// l'ancien systeme propre a ce module (htmlVerificationDocument() embarque
// a ids fixes + formulaire separe "Entreprise et poste vise" qui ecrivait
// dans dossier.entretienDirect). Verifie avant ce chantier : texteProfil('entretien')
// (js/app.js) lit deja dossier.objectif/rechercheCandidature/
// preferencesIAParType.entretien/situationActuelle SANS aucune condition
// de module -- ces 4 blocs alimentent donc automatiquement le prompt
// entretien, sans modification de texteProfil().
// Seule difference demandee avec co-lettre : le bloc 1 accueille aussi, en
// option, la lettre de motivation deja ecrite (utile pour personnaliser
// l'entretien) -- il ne se referme donc qu'une fois le CV depose ET la
// question de la lettre tranchee (deposee ou "je n'en ai pas"), jamais au
// seul depot du CV.
var _prepaEntretienDocumentCv = null; // { type: 'texte' | 'image', valeur } -- comme _coLettreDocument
var _prepaEntretienCvRelu = false;
var _prepaEntretienDocumentLettre = null; // null | 'skip' | { type: 'texte', valeur }
var _prepaEntretienLettreOui = false;     // la personne a répondu « oui » à « Avez-vous une lettre de motivation ? » (le bouton d'ajout apparaît)
// TACHE (retour utilisateur 2026-09-17, "ajoute la relecture et le masquage
// pour la lettre aussi") : meme principe que _prepaEntretienCvRelu.
var _prepaEntretienLettreRelue = false;
// TACHE (Paquet B, decision de Denis 2026-09-26) : etat "figee des
// qu'ouverte" des 4 blocs numerotes de _prepaEntretienRendrePreparer() (voir
// ouvertBlocDepliManuel()/cablerBlocDepliManuel(), data/metiers.js).
var _prepaEntretienEtatPreparer = { blocsOuverts: {} };

// TACHE (meme raison que ouvrirAssistantDepotCV() plus haut, ligne ~3006) :
// le wizard ecrit deja dossier.cvTexte en clair des l'etape 1 (extraction
// brute), JAMAIS remis a jour ensuite avec la version masquee -- sans
// changement ici, texteProfil('entretien') enverrait le CV brut malgre la
// relecture du bloc 2. Chaque mise a jour de _prepaEntretienDocumentCv.valeur
// (depot initial ET relecture) recopie donc aussi dans dossier.cvTexte,
// seul champ relu par texteProfil() pour ce module.
function _prepaEntretienSyncCvTexte(texte) {
  dossier.cvTexte = texte || '';
  dossier.cvAnalyse = true;
}

// Depot EN PAGE (brique htmlDepotCVEnPage, consigne 28, 30/10/2026) : le CV, puis la lettre de motivation dans le meme point 1. Plus de fenetre de depot ni de
// fenetre de relecture : le texte n'est garde qu'une fois relu et enregistre.
function _prepaEntretienCvDepotCfg() {
  var doc = _prepaEntretienDocumentCv;
  var texteDoc = (doc && doc.type === 'texte' && typeof doc.valeur === 'string') ? doc.valeur : '';
  return {
    cle: 'prepaCv',
    ensuite: 'Vous précisez ensuite le poste et l’entreprise visés.',
    titreDocument: 'CV',
    avecIdentite: true,
    fait: !!(doc && _prepaEntretienCvRelu),
    nomFait: (doc && doc.nomFichier) || '',
    texteFait: texteDoc,
    texteARelire: (doc && !_prepaEntretienCvRelu) ? texteDoc : '',
    nomARelire: 'CV déjà dans l’application',
    jeNaiPasDeCv: (typeof _candBoutonSansCv === 'function') ? _candBoutonSansCv() : undefined,
    rerender: _prepaEntretienRendrePreparer,
    onDocumentPrepare: function (documentPrepare) {
      if (!documentPrepare) { return; }
      _prepaEntretienDocumentCv = documentPrepare;
      _prepaEntretienCvRelu = true;   // le depot en page a deja fait la relecture et le masquage
      if (documentPrepare.type === 'texte') { _prepaEntretienSyncCvTexte(documentPrepare.valeur); }
      _prepaEntretienRendrePreparer();
    }
  };
}
function _prepaEntretienLettreDepotCfg(rerender) {
  var doc = (_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip') ? _prepaEntretienDocumentLettre : null;
  var texteDoc = (doc && typeof doc.valeur === 'string') ? doc.valeur : '';
  var rr = rerender || _prepaEntretienRendrePreparer;
  return {
    cle: 'prepaLettre',
    titreDocument: 'Lettre de motivation',
    avecIdentite: false,
    ecrireCV: false,
    fait: !!(doc && _prepaEntretienLettreRelue),
    texteFait: texteDoc,
    texteARelire: (doc && !_prepaEntretienLettreRelue) ? texteDoc : '',
    nomARelire: 'lettre déjà déposée',
    rerender: rr,
    onDocumentPrepare: function (documentPrepare) {
      if (documentPrepare && documentPrepare.type === 'texte') {
        _prepaEntretienDocumentLettre = { type: 'texte', valeur: documentPrepare.valeur };
        _prepaEntretienLettreRelue = true;   // le depot en page a deja fait la relecture et le masquage
        dossier.lettreMotivation = dossier.lettreMotivation || {};
        dossier.lettreMotivation.texte = documentPrepare.valeur;
      }
      rr();
    }
  };
}

// Page unique "Preparer un entretien" -- CV (+ lettre), relecture,
// candidature, adaptation au metier : 4 blocs deplies, meme mecanique que
// _coLettreRendreDepot() (auto-avancement par simple re-rendu complet a
// chaque changement d'etat).
// Ce qui reste à faire avant de quitter la page « Préparer » (source unique : lue à l'affichage ET à chaque saisie). Même règle que le déverrouillage de « Adaptation au métier » :
// la partie « Votre candidature » doit être remplie avant que la situation actuelle puisse être indiquée, donc la raison affichée nomme d'abord ce point, jamais une case encore verrouillée.
function _prepaEntretienRaisonsCta() {
  var cvPresent = !!_prepaEntretienDocumentCv;
  var cvRelu = cvPresent && (_prepaEntretienDocumentCv.type === 'image' || _prepaEntretienCvRelu);
  var lettrePresente = !!(_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip');
  var lettreRelue = lettrePresente && _prepaEntretienLettreRelue;
  var raisons = [];
  if (!cvPresent) { raisons.push('déposer votre CV'); }
  else if (!cvRelu) { raisons.push('relire votre CV'); }
  if (lettrePresente && !lettreRelue) { raisons.push('relire votre lettre de motivation'); }
  // 25/10/2026 : le type de candidature est nécessaire (la synthèse le montre), comme pour la lettre.
  if (!dossier.objectif) { raisons.push('choisir le type de candidature dans « Votre candidature »'); }
  else if ((dossier.objectif === 'stage' || dossier.objectif === 'pmsmp') && dossier._typeStageATrancher) { raisons.push('dire de quel type de stage il s’agit'); }
  else if (metierStageRequis() && !String(posteStageSaisi()).trim()) { raisons.push('indiquer le métier ou le domaine visé'); }
  else if (typeof raisonsBlocageObjectifCV === 'function') { raisons = raisons.concat(raisonsBlocageObjectifCV()); }
  if (!dossier.situationActuelle) { raisons.push('indiquer votre situation actuelle dans « Adaptation au métier »'); }
  return raisons;
}
// Met à jour le bouton « Continuer » (page et barre du bas) sans redessiner la page : appelée à chaque saisie dans « Votre candidature ».
function _prepaEntretienMajCta() {
  _prepaEntretienAppliquerVerrous();
  var b = document.getElementById('btnPrepaVersAssistant');
  if (!b) { return; }
  var raisons = _prepaEntretienRaisonsCta();
  var message = raisons.length ? 'Il reste à ' + raisons.join(' et à ') + '.' : '';
  b.disabled = raisons.length > 0;
  b.setAttribute('data-barre-bas-message', message);
  if (raisons.length) { b.setAttribute('title', message); } else { b.removeAttribute('title'); }
}
function _prepaEntretienRendrePreparer() {
  _coLettreNormaliserCarteOffre();   // E1.1 : meme normalisation de la carte « offre » que la page de la lettre (generique)
  var cvPresent = !!_prepaEntretienDocumentCv;
  var estImage = cvPresent && _prepaEntretienDocumentCv.type === 'image';
  var cvRelu = cvPresent && (estImage || _prepaEntretienCvRelu);
  var lettrePresente = !!(_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip');
  var lettreRelue = lettrePresente && _prepaEntretienLettreRelue;
  // TACHE (retour utilisateur 2026-09-17, "ajoute la relecture et le
  // masquage pour la lettre aussi") : une lettre deposee doit desormais
  // etre relue AVANT d'etre consideree "tranchee" -- sinon le CTA final
  // pourrait s'activer avec une lettre encore brute (non masquee) en
  // attente de depart vers l'assistant.
  var lettreTranchee = _prepaEntretienDocumentLettre === 'skip' || lettreRelue;
  // TACHE (retour utilisateur : "une fois le CV insere, [le bloc 1] ne va
  // pas se fermer -- il faut laisser la place de mettre la lettre de
  // motivation aussi") : contrairement au bloc 1 de co-lettre (qui se
  // referme des le CV depose), celui-ci reste ouvert tant que la question
  // de la lettre n'a pas ete tranchee, deposee ET relue, ou explicitement
  // absente.
  var bloc1Termine = cvPresent && lettreTranchee;

  var candidatureRenseignee = !!dossier.objectif;
  var estStageAlternancePmsmp = !!dossier.objectif && ['stage', 'alternance', 'pmsmp', 'formation'].indexOf(dossier.objectif) !== -1;
  // Meme signal que co-lettre (civiliteRecruteurTouchee) pour les 6
  // objectifs -- voir le commentaire equivalent de _coLettreRendreDepot()
  // pour le detail du raisonnement (bug corrige le meme jour : le bloc ne
  // doit se refermer qu'a cette vraie reponse, pas au 1er clic suivant).
  var etapeCleCandidatureFranchie = !!(dossier.rechercheCandidature && dossier.rechercheCandidature.civiliteRecruteurTouchee);
  var prefsEntretienCourantes = dossier.preferencesIAParType.entretien;
  if (typeof appliquerDefautsStyleCV === 'function') { appliquerDefautsStyleCV('entretien'); }
  // Meme calcul que co-lettre : "personnalise" ne compte que niveauPoste/
  // situationActuelle (jamais de defaut) ou un ecart reel par rapport au
  // defaut -- jamais la simple presence d'une valeur auto-remplie.
  var stylePersonnalise = !!(prefsEntretienCourantes.niveauPoste || dossier.situationActuelle ||
    (prefsEntretienCourantes.niveauLangage && prefsEntretienCourantes.niveauLangage !== STYLE_CV_DEFAUTS.niveauLangage) ||
    (prefsEntretienCourantes.adaptationMetier && prefsEntretienCourantes.adaptationMetier !== STYLE_CV_DEFAUTS.adaptationMetier) ||
    (prefsEntretienCourantes.ton && prefsEntretienCourantes.ton !== STYLE_CV_DEFAUTS.ton) ||
    (prefsEntretienCourantes.longueur && prefsEntretienCourantes.longueur !== STYLE_CV_DEFAUTS.longueur));

  var html = barreEtapesModule(PREPA_ENTRETIEN_NAV_ETAPES, 0, { routeParIndex: _prepaEntretienRouteEtape, aRevoir: _prepaEntretienEtapeARevoir }) + _prepaEntretienBandePresentation() +
    // Retour de Denis, 25/10/2026 : la bulle « Astuce » (voix de ChatGPT) est retirée, la page de présentation le dit déjà.
    htmlTitreEtapeModule('bi-mic', 'M’entraîner à l’entretien', 'Préparer', '') +
    '<details class="bloc-depli' + (bloc1Termine ? ' bd-ok' : '') + '" id="prepaEntretienBlocCv"' + (ouvertBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocCv', !bloc1Termine) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">1</span><span class="preparer-titre">Votre CV</span>' +
    '<span class="preparer-oblig">obligatoire</span>' +
    '<span class="pilule-etat ' + (cvPresent ? 'pe-ok">Déposé &middot; vous pouvez le changer' : 'pe-attente">À déposer') + '</span></summary>' +
    '<div class="bloc-depli-corps">' +
    (typeof htmlDepotCVEnPage === 'function' ? htmlDepotCVEnPage(_prepaEntretienCvDepotCfg()) : '') +
    // TACHE (retour utilisateur, "une ligne supplementaire au 1er point") :
    // la lettre de motivation vit ICI, dans le bloc 1, pas dans un bloc a
    // part -- seulement visible une fois le CV depose (avant, ni la place
    // ni le sens). Depot simple (fichier ou texte colle), sans la relecture/
    // masquage du bloc 2 (reservee au CV) : la personne est invitee a
    // retirer elle-meme ses coordonnees si besoin, meme logique de prudence
    // que pour un texte non repere par regex ailleurs dans l'appli.
    (cvPresent
      ? '<hr class="my-3">' +
        '<p class="mb-2"><strong>&#9993; Votre lettre de motivation</strong> <span class="text-muted small">(à compléter : cela personnalise l’entretien)</span></p>' +
        _prepaEntretienHtmlLettre()
      : '') +
    '</div></details>' +
    '<details class="bloc-depli' + (candidatureRenseignee ? ' bd-ok' : '') + '" id="prepaEntretienBlocCible"' + (ouvertBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocCible', cvPresent && cvRelu && !etapeCleCandidatureFranchie) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">2</span><span class="preparer-titre">Votre candidature</span>' +
    '<span class="preparer-oblig">à compléter</span>' +
    '<span class="pilule-etat ' + (candidatureRenseignee ? 'pe-ok">Renseigné' : 'pe-info">À compléter &middot; nécessaire pour continuer') + '</span></summary>' +
    '<div class="bloc-depli-corps">' +
    '<p>Un entretien se prépare pour un poste et une entreprise précis. Plus vous en dites ici, plus la préparation sera ciblée ; sans cela, elle reste plus générale. Ce qui est nécessaire pour continuer est dit sous le bouton « Continuer » ; tout le reste est à compléter, mais n’est pas bloquant.</p>' +
    (objectifDeCandidaterActif() ? htmlRappelObjectifCandidater() : (
    '<p class="mb-2">Quel type de candidature préparez-vous ?</p>' +
    '<div class="grille-objectif grille-situations">' +
    OBJECTIF_CHOIX_CANDIDATURE.map(function (o) {
      return '<button type="button" class="carte-objectif' + (carteObjectifActive(o.id) ? ' carte-objectif--actif' : '') + '" data-action="objectif" data-value="' + o.id + '">' +
        '<i class="bi ' + o.icon + '" aria-hidden="true"></i>' +
        '<span class="carte-objectif-titre">' + o.title + '</span>' +
        '<span class="carte-objectif-desc">' + o.desc + '</span>' +
        '</button>';
    }).join('') +
    '</div>')) +
    (dossier.objectif
      // Meme bascule locale que co-lettre (docActifActuel() se rabat sur
      // 'cv' tant que dossier.dernierDocumentPrepare n'a pas ete pose pour
      // ce module) : evite que "couleurs de l'entreprise" (CV uniquement)
      // n'apparaisse ici. contenuCandidature(true) : "Je ne sais pas" non
      // precoche, meme raison que co-lettre (l'etape cle du bloc 4 doit
      // correspondre a une vraie reponse).
      ? '<div class="mt-3">' + (function () {
          var docPrepareAvant = dossier.dernierDocumentPrepare;
          dossier.dernierDocumentPrepare = 'entretien';
          // E1.1 (24/10/2026) : logique unifiee de la lettre (offre sans offre, spontanee a deux choix, domaine avec intitule, changer de metier) ; lot 4 : disponibilites comme la lettre
          // (texteProfil('entretien') les envoie deja a l'assistant).
          var htmlCandidature = estStageAlternancePmsmp ? contenuCandidatureAvecMetierStage(true) : contenuModeRecherche(false, { modeUnifie: true, formeCandidature: formeCandidatureActuelle() });
          dossier.dernierDocumentPrepare = docPrepareAvant;
          // 25/10/2026 : l'arrivée directe n'a plus de page « Synthèse » : la lettre de recommandation se dépose ici, comme dans « Ma lettre de motivation ».
          return htmlCandidature + _coLettreHtmlAppuis({ pourEntretien: true });
        })() + '</div>'
      : '') +
    '</div></details>' +
    _liaisonBlocs('Une fois ces précisions données, il reste à adapter la préparation à votre métier.') +
    // Bloc 4 : Adaptation au metier -- meme composant que "Creer un nouveau
    // CV"/co-lettre (contenuRectangleStyleCV()), toujours present, s'ouvre
    // des que l'etape cle du bloc 3 est franchie, se referme de lui-meme
    // une fois "Votre situation en ce moment" renseignee.
    '<details class="bloc-depli' + (stylePersonnalise ? ' bd-ok' : '') + '" id="prepaEntretienBlocAdaptation"' + (ouvertBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocAdaptation', etapeCleCandidatureFranchie && !dossier.situationActuelle) ? ' open' : '') + '>' +
    '<summary><span class="preparer-num">3</span><span class="preparer-titre">Adaptation au métier</span>' +
    '<span class="preparer-oblig">à compléter</span>' +
    '<span class="pilule-etat ' + (stylePersonnalise ? 'pe-ok">Personnalisé' : 'pe-info">À compléter &middot; votre situation actuelle est nécessaire') + '</span></summary>' +
    '<div class="bloc-depli-corps">' + contenuRectangleStyleCV('entretien', true, true) + '</div>' +
    '</details>' +
    // CTA final -- meme gate que co-lettre (CV depose + relu + situation
    // renseignee), + la lettre relue si elle a ete deposee (jamais un
    // depart vers l'assistant avec une lettre encore brute). Raison du
    // blocage toujours visible sous le bouton.
    (function () {
      var raisonsBlocageCta = _prepaEntretienRaisonsCta();
      var ctaBloque = raisonsBlocageCta.length > 0;
      // F8 (24/10/2026) : le bouton vit dans la barre du bas (avec « Retour » et « Accueil »), comme pour la lettre ; la raison du blocage s'affiche au-dessus, a droite
      // (brique data-barre-bas, definirRaisonSuivantBarre). Le bouton d'origine reste dans la page, cache, et recoit le clic : aucun cablage a refaire.
      var messageBlocage = ctaBloque ? 'Il reste à ' + raisonsBlocageCta.join(' et à ') + '.' : '';
      return '<div data-barre-bas-zone style="display:none;">' +
        '<button type="button" id="btnPrepaVersAssistant" class="btn btn-primary btn-lg" data-barre-bas="1" data-barre-bas-masque="1"' +
        ' data-barre-bas-libelle="Continuer &#8594;" data-barre-bas-message="' + echapperAttribut(messageBlocage) + '"' +
        (ctaBloque ? ' disabled title="' + echapperAttribut(messageBlocage) + '"' : '') +
        '>Continuer &#8594;</button></div>';
    })() +
    '</div>';

  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer prepa-entretien-parcours">' + html + '</div>' +
    '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_prepaEntretienRetourDepuisPreparer()' }) + '</div>';
  _prepaEntretienBrancherBandePresentation();
  _prepaEntretienBrancherPreparer();
  if (typeof trackEvenement === 'function') { trackEvenement('prepa_entretien_preparer_affiche'); }
}

// Sous-section « lettre de motivation » (dépôt en fichier ou en texte collé, relecture et masquage, « je n'en ai pas ») : une seule source, utilisée par la page « Préparer »
// ET par la page « Synthèse » (retour de Denis, 25/10/2026 : on ajoute la lettre sans quitter la synthèse). Câblage : _prepaEntretienBrancherLettre.
function _prepaEntretienHtmlLettre() {
  var lettrePresente = !!(_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip');
  if (lettrePresente) { return (typeof htmlDepotCVEnPage === 'function') ? htmlDepotCVEnPage(_prepaEntretienLettreDepotCfg()) : ''; }
  // La question d'abord (même présentation que « Avez-vous une lettre de recommandation ? »), le bouton seulement si la réponse est oui (retour de Denis, 25/10/2026).
  var non = (_prepaEntretienDocumentLettre === 'skip');
  var oui = !non && _prepaEntretienLettreOui;
  return '<div class="jetons-ligne"><div class="jetons-lib">Avez-vous une lettre de motivation ?</div>' +
    [['oui', 'Oui', oui], ['non', 'Non', non]].map(function (r) {
      return '<button type="button" class="jeton' + (r[2] ? ' is-actif' : '') + '" data-lettre-reponse="' + r[0] + '" aria-pressed="' + (r[2] ? 'true' : 'false') + '">' + r[1] + '</button>';
    }).join('') + '</div>' +
    (oui && typeof htmlDepotCVEnPage === 'function' ? '<div class="mt-2">' + htmlDepotCVEnPage(_prepaEntretienLettreDepotCfg()) + '</div>' : '');
}
// Câblage de la sous-section « lettre de motivation » ; rerender = la page qui la contient (Préparer ou Synthèse).
function _prepaEntretienBrancherLettre(rerender) {
  // Depot, relecture et masquage de la lettre EN PAGE : seulement quand sa zone est affichee (lettre deja la, ou reponse « Oui »).
  var lettreAffichee = !!(_prepaEntretienDocumentLettre && _prepaEntretienDocumentLettre !== 'skip') || (_prepaEntretienDocumentLettre !== 'skip' && _prepaEntretienLettreOui);
  if (lettreAffichee && typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_prepaEntretienLettreDepotCfg(rerender)); }
  document.querySelectorAll('[data-lettre-reponse]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = this.getAttribute('data-lettre-reponse');
      var actif = (v === 'oui' && _prepaEntretienLettreOui && _prepaEntretienDocumentLettre !== 'skip') || (v === 'non' && _prepaEntretienDocumentLettre === 'skip');
      if (v === 'oui') { _prepaEntretienDocumentLettre = null; _prepaEntretienLettreOui = !actif; }
      else { _prepaEntretienDocumentLettre = actif ? null : 'skip'; _prepaEntretienLettreOui = false; }
      rerender();
    });
  });
}

// Deverrouillage progressif (Lot 5), comme pour la lettre : partie 1 ouverte ; la 2 desactivee jusqu'au CV relu ; la 3 n'apparait qu'ensuite et reste desactivee jusqu'a ce que la 2 soit remplie.
function _prepaEntretienAppliquerVerrous() {
  var present = !!_prepaEntretienDocumentCv;
  var relu = present && (_prepaEntretienDocumentCv.type === 'image' || _prepaEntretienCvRelu);
  var msgCv = present ? MSG_VERROU_CV_A_VALIDER : MSG_VERROU_CV_A_DEPOSER;
  var raisons = relu ? raisonsCandidatureAvantSuite() : [];
  appliquerVerrouBlocs([
    { id: 'prepaEntretienBlocCible', actif: relu, message: msgCv },
    { id: 'prepaEntretienBlocAdaptation', actif: relu && raisons.length === 0, message: raisons.length ? raisons[0] : msgCv }
  ]);
}
function _prepaEntretienBrancherPreparer() {
  if (typeof invitationCartesObjectif === 'function') { invitationCartesObjectif(); }   // les cartes s'invitent une a une tant qu'aucune n'est choisie
  // TACHE (Paquet B) : memorise tout clic manuel sur les 4 blocs numerotes.
  cablerBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocCv', 'prepaEntretienBlocCv');
  cablerBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocCible', 'prepaEntretienBlocCible');
  cablerBlocDepliManuel(_prepaEntretienEtatPreparer, 'blocAdaptation', 'prepaEntretienBlocAdaptation');
  if (typeof _coLettreBrancherAppuis === 'function') { _coLettreBrancherAppuis(_prepaEntretienRendrePreparer); }
  _prepaEntretienAppliquerVerrous();
  var blocCibleMajEntretien = document.getElementById('prepaEntretienBlocCible');
  if (blocCibleMajEntretien) { ['input', 'change', 'click'].forEach(function (nom) { blocCibleMajEntretien.addEventListener(nom, function () { setTimeout(_prepaEntretienMajCta, 0); }); }); }


  // ----- Bloc 1 : Votre CV (depot, relecture et masquage EN PAGE, brique htmlDepotCVEnPage) -----
  if (typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_prepaEntretienCvDepotCfg()); }

  // ----- Lettre de motivation (bloc 1, sous-section) -----
  _prepaEntretienBrancherLettre(_prepaEntretienRendrePreparer);

  // ----- Bloc 3 : Votre candidature (briques partagees de "Votre objectif") -----
  var blocCible = document.getElementById('prepaEntretienBlocCible');
  if (blocCible && typeof activerChampsStandardises === 'function') { activerChampsStandardises(blocCible); }
  document.querySelectorAll('#prepaEntretienBlocCible [data-action="objectif"]').forEach(function (el) {
    el.addEventListener('click', function () {
      // Changer de carte entre offre, spontanee et changer de metier remet a zero ce qui avait ete saisi (decision 57 du cahier lettre, reprise ici : E1.1).
      var objectifAvant = dossier.objectif;
      var objectifApres = this.dataset.value;
      definirObjectifCandidature(objectifApres);
      if (changementCarteEffaceLettreCo(objectifAvant, objectifApres)) { _coLettreEffacerCandidature(); }
      _prepaEntretienRendrePreparer();
    });
  });
  // Memorise « une offre » ou « une entreprise precise sans offre » (meme gestionnaire que la page de la lettre).
  if (blocCible) {
    blocCible.addEventListener('click', function (evenement) {
      var cibleForme = evenement.target && evenement.target.closest ? evenement.target.closest('[data-forme]') : null;
      if (!cibleForme) { return; }
      dossier.formeChoisie = cibleForme.getAttribute('data-forme');
      if (dossier.formeChoisie === 'entreprise') {
        var rcForme = dossier.rechercheCandidature || (dossier.rechercheCandidature = {});
        rcForme.texteOffre = '';
        rcForme.lienOffre = '';
      }
    }, true);
  }
  if (dossier.objectif) {
    if (['stage', 'alternance', 'pmsmp', 'formation'].indexOf(dossier.objectif) !== -1) {
      if (typeof wireObjectifDetails === 'function') { wireObjectifDetails(_prepaEntretienRendrePreparer); }
    } else if (typeof wireModeRecherche === 'function') {
      wireModeRecherche(_prepaEntretienRendrePreparer);
      if (dossier.objectif === 'spontanee' || dossier.objectif === 'reconversion') {
        if (typeof wireContratTemps === 'function') { wireContratTemps(_prepaEntretienRendrePreparer); }
        if (typeof wireDisponibilite === 'function') { wireDisponibilite(_prepaEntretienRendrePreparer); }
      }
      if (typeof wireEvidenceMetierCible === 'function') { wireEvidenceMetierCible(); }
    }
  }

  // ----- Bloc 4 : Adaptation au metier -----
  document.querySelectorAll('#prepaEntretienBlocAdaptation [data-style-cv-champ]').forEach(function (el) {
    el.addEventListener('click', function () {
      var champ = this.getAttribute('data-style-cv-champ');
      var valeur = this.getAttribute('data-style-cv-valeur');
      var prefs = dossier.preferencesIAParType.entretien;
      prefs[champ] = (prefs[champ] === valeur) ? null : valeur;
      _prepaEntretienRendrePreparer();
    });
  });
  document.querySelectorAll('#prepaEntretienBlocAdaptation [data-situation-actuelle]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = this.getAttribute('data-situation-actuelle');
      dossier.situationActuelle = (dossier.situationActuelle === v) ? null : v;
      _prepaEntretienRendrePreparer();
    });
  });

  var btnVersAssistant = document.getElementById('btnPrepaVersAssistant');
  if (btnVersAssistant) {
    btnVersAssistant.addEventListener('click', function () {
      if (btnVersAssistant.disabled) { return; }
      if (_approfondiViaEncart) { _prepaEntretienEntrerSynthese(); } else { _prepaEntretienEntrerChoixAssistant(); }
    });
  }
}

var _prepaEntretienEcran = 'intro'; // 'intro'|'preparer'|'choix-assistant'|'reponse'
var _prepaEntretienDetour = false;
// TACHE (retour utilisateur 2026-09-17, "Continuer/Recommencer comme dans
// les autres modules corriges") : meme role que _coLettreEcranRepris --
// retient l'ecran quitte au moment ou la tuile Accueil force _prepaEntretienEcran
// a 'intro' (voir brancher('btnCarteAccueilEntretien', ...), js/app.js).
var _prepaEntretienEcranRepris = null;

var PREPA_ENTRETIEN_NAV_ETAPES = [
  { label: 'Préparer', icone: '&#128221;' },
  { label: 'Assistant', icone: '&#128172;' },
  { label: 'Réponse', icone: '&#128229;' },
  { label: 'Terminé', icone: '&#9989;' }
];

// Point d'entree du parcours -- appele par le CTA de l'intro, par
// "Recommencer", ET directement par _candidaterFinaliser() (js/app.js,
// parcours "Candidater depuis la recherche" quand rg.parcours === 'entretien') :
// ce raccourci saute directement au depot, quelle que soit la page
// actuelle, exactement comme avant (contrat externe inchange).
function ouvrirParcoursEntretien() {
  _approfondiViaEncart = false;
  _prepaEntretienEcran = 'preparer';
  _prepaEntretienDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}

// TACHE (retour utilisateur 2026-09-17, "Recommencer" du bloc "travail en
// cours" de l'intro) : meme principe que _coLettreRecommencer() -- efface
// le CV et la lettre deposes, repart du bloc 1. La preparation deja
// enregistree (dossier.ia.entretien), elle, n'est PAS effacee ici -- rien
// n'est perdu tant qu'une nouvelle preparation n'est pas importee par-dessus.
function _prepaEntretienRecommencerTravail() {
  _prepaEntretienOublierTravail();
  _prepaEntretienEcran = 'preparer';
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}

// Oublie tout ce que le module garde en memoire (jamais dossier.ia.entretien), sans changer d'ecran.
function _prepaEntretienOublierTravail() {
  _approfondiViaEncart = false;
  _prepaEntretienSessionHistorique++;
  if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('prepaCv'); reinitialiserDepotCVEnPage('prepaLettre'); }
  _prepaEntretienDocumentCv = null;
  _prepaEntretienCvRelu = false;
  _prepaEntretienDocumentLettre = null;
  _prepaEntretienLettreOui = false;
  _prepaEntretienLettreRelue = false;
  _prepaEntretienEnvoi = ''; _prepaEntretienNouvelleDemande = false; _prepaEntretienAttente = null; _prepaEntretienForcerCollage = false;
  _prepaEntretienEtatPreparer = { blocsOuverts: {} };
  _prepaEntretienEcran = 'intro';
  _prepaEntretienEcranRepris = null;
}

// Documents deposes gardes seulement en memoire (jamais dans la disquette) : lettre, entretien, « Reprendre mon CV », « CV sans assistant ».
// A appeler AVANT de remplacer `dossier` : la personne suivante, ou la session importee, ne doit jamais retrouver le CV d'avant.
function oublierDocumentsEnMemoire() {
  _coLettreOublierTravail();
  _prepaEntretienOublierTravail();
  _prepLEEtat = null; _prepLEEcran = 'intro'; _prepLEDetour = false; _reprendreCvDepuis = false; _reformulerEcranReprise = null;
  if (typeof csaReinitialiser === 'function') { csaReinitialiser(); }
  if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage(); }
}

// Dispatcher (route 'prepa-entretien') -- meme principe que pageCoLettre()
// et pageCoherenceTransversale().
// ------------------------------------------------------------
// Fleche « Precedent » du navigateur (retour Denis 2026-10-16, brique B.24 de docs/BRIQUES_COMMUNES.md).
// Les ecrans de l'entretien (intro, preparer, choix de l'assistant, reponse) se deduisent de _prepaEntretienEcran et du drapeau de detour, dessines par le dispatcher pagePrepaEntretien() : chaque passage note l'ecran, chaque changement d'ecran devient une entree de l'historique. Le travail (CV et lettre deposes...) ne recule jamais.
// ------------------------------------------------------------
// Numero du travail en cours : il change quand le travail est efface (« Recommencer »).
var _prepaEntretienSessionHistorique = 1;

function _prepaEntretienSynchroniserHistorique() {
  if (typeof historiqueInterneBrancher === 'function') { historiqueInterneBrancher('prepa-entretien', _prepaEntretienRestaurerHistorique); }
  if (typeof historiqueInterneSynchroniser !== 'function') { return; }
  var ecran = _prepaEntretienDetour ? 'intro-detour' : _prepaEntretienEcran;
  historiqueInterneSynchroniser('prepa-entretien', { cle: _prepaEntretienSessionHistorique + ':' + ecran, ecran: _prepaEntretienEcran, detour: _prepaEntretienDetour, session: _prepaEntretienSessionHistorique });
}

function _prepaEntretienRestaurerHistorique(instantane) {
  if (instantane.session !== _prepaEntretienSessionHistorique) { return 'sauter'; }
  _prepaEntretienEcran = instantane.ecran;
  _prepaEntretienDetour = !!instantane.detour;
}

function pagePrepaEntretien() {
  _prepaEntretienSynchroniserHistorique();
  if (_prepaEntretienDetour) { _prepaEntretienRendreIntro(); return; }
  if (_prepaEntretienEcran === 'preparer') { _prepaEntretienRendrePreparer(); return; }
  if (_prepaEntretienEcran === 'synthese' && _prepaEntretienDocumentCv) { _prepaEntretienRendreSynthese(); return; }
  if (_prepaEntretienEcran === 'choix-assistant') { _prepaEntretienRendreChoixAssistant(); return; }
  if (_prepaEntretienEcran === 'reponse') { _prepaEntretienRendreReponse(); return; }
  _prepaEntretienRendreIntro();
}

// "Retour"/"Revoir la presentation" d'un ecran de travail -> intro
// affichee PAR-DESSUS le travail en cours (non destructif). Meme
// mecanisme que _coLettreVoirPresentation()/ctRevenirALaPresentation().
function _prepaEntretienVoirPresentation() {
  _prepaEntretienDetour = true;
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}
function _prepaEntretienRevenirModule() {
  _prepaEntretienDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}
// TACHE (retour Denis, 2026-09-07, BUG REEL : "Retour" depuis l'ecran de
// depot bouclait avec l'intro) : _prepaEntretienVoirPresentation() (detour)
// n'est PAS le bon mecanisme ici -- l'intro EN DETOUR revient elle-meme
// sur 'preparer' via son propre "Retour"/"Revenir au module", ce qui cree
// une boucle a 2 ecrans au lieu de continuer a reculer vers l'accueil. La
// page "Preparer" est le TOUT PREMIER ecran de travail : son "Retour" doit
// afficher l'intro en mode NORMAL (pas en detour), pour que le propre
// "Retour" de l'intro continue ensuite vers l'accueil de la carte -- meme
// patron deja correct que _prepLERetourIntro() ("Preparer ma lettre et mon
// entretien", l'AUTRE module du meme nom) et ctRetourDepuisCollecte()
// (Coherence). Non destructif : _prepaEntretienDocumentCv/DocumentLettre
// ne sont jamais effaces ici.
function _prepaEntretienRetourDepuisPreparer() { if (_approfondiViaEncart) { _retourVosDocumentsRapide(); } else { _prepaEntretienRetourIntro(); } }
function _prepaEntretienRetourDepuisSynthese() { if (_approfondiViaEncart) { _retourVosDocumentsRapide(); } else { _prepaEntretienRetourPreparer(); } }
function _prepaEntretienRetourIntro() {
  _prepaEntretienEcran = 'intro';
  _prepaEntretienDetour = false;
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}
// "Retour" depuis le choix d'assistant -> revient a la page "Preparer",
// conforme RC-03 (jamais un saut direct a l'intro ni a l'accueil).
function _prepaEntretienRetourPreparer() {
  _prepaEntretienEcran = 'preparer';
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}
function _prepaEntretienRetourChoixAssistant() {
  _prepaEntretienEcran = 'choix-assistant';
  if (typeof naviguerVers === 'function') { naviguerVers('prepa-entretien'); }
}

// ---------- Revenir après une réponse (consigne 728) : entretien, même règle que la lettre ----------
var _prepaEntretienEnvoi = '';
var _prepaEntretienNouvelleDemande = false;
var _prepaEntretienAttente = null;
var _prepaEntretienForcerCollage = false;
function _prepaEntretienAReponse() {
  var f = dossier.ia && dossier.ia.entretien;
  return !!(f && f.retour && f.retour.empreinte && f.presentation);
}
// Ce qui sert à l'entraînement, hors consignes et hors fiche déjà établie : profil, CV, lettre jointe, appuis.
function _prepaEntretienEmpreinte() {
  var lettre = _prepaEntretienDocumentLettre;
  return retourReponseEmpreinte([
    _retourProfilCompare('entretien'),
    _prepaEntretienDocumentCv && _prepaEntretienDocumentCv.valeur,
    (lettre && lettre !== 'skip') ? lettre.valeur : '',
    (typeof sectionAppuisPourMessage === 'function') ? sectionAppuisPourMessage() : ''
  ]);
}
function _prepaEntretienSituation() {
  if (!_prepaEntretienAReponse()) { return ''; }
  var gardee = dossier.ia.entretien.retour.empreinte;
  return retourReponseSituation(true, gardee, _prepaEntretienDocumentCv ? _retourSansCivilite(gardee, _prepaEntretienEmpreinte) : gardee);
}
function _prepaEntretienEtapeARevoir(i) { return i >= 2 && _prepaEntretienSituation() === 'perimee'; }
function _prepaEntretienNouvelle() { _prepaEntretienNouvelleDemande = true; _prepaEntretienRetourChoixAssistant(); }
function _prepaEntretienGarderReponse(arrivee) {
  var valeurs = arrivee.valeurs;
  if (!dossier.ia) { dossier.ia = creerDossierIAVide(); }
  if (!dossier.ia.entretien) { dossier.ia.entretien = {}; }
  dossier.ia.entretien.presentation = valeurs.presentation;
  dossier.ia.entretien.pointsAPreparer = valeurs.pointsAPreparer;
  dossier.ia.entretien.questionsAnticipees = valeurs.questionsAnticipees;
  dossier.ia.entretien.questionsDuCandidat = valeurs.questionsDuCandidat;
  retourReponseNoter(dossier.ia.entretien, arrivee.empreinte, retourReponseSignatureEntretien(dossier.ia.entretien));
  _prepaEntretienAttente = null;
  _prepaEntretienNouvelleDemande = false;
  _prepaEntretienForcerCollage = false;
  dossier.dernierDocumentPrepare = 'entretien';
  _prepaEntretienEcran = 'intro';
  if (typeof trackEvenement === 'function') { trackEvenement('entretien_genere'); }
  naviguerVers('resultats');
}

// Barre d'etapes cliquable (consigne 725) : meme regle que la lettre.
function _prepaEntretienRouteEtape(i) {
  var ficheFaite = !!(dossier.ia && dossier.ia.entretien && dossier.ia.entretien.presentation);
  if (i === 3) { return ficheFaite ? 'js:_prepaEntretienVoirFicheDansVosDocuments()' : null; }
  if (!_prepaEntretienDocumentCv) { return null; }
  if (i === 0) { return 'js:_prepaEntretienRetourPreparer()'; }
  if (_prepaEntretienRaisonsCta().length) { return null; }
  if (i === 1) { return 'js:_prepaEntretienRetourChoixAssistant()'; }
  return (_etatTransitionIA || _prepaEntretienAReponse()) ? 'js:_prepaEntretienAllerReponse()' : null;
}
function _prepaEntretienAllerReponse() {
  _prepaEntretienEcran = 'reponse';
  naviguerVers('prepa-entretien');
}
function _prepaEntretienVoirFicheDansVosDocuments() {
  dossier.dernierDocumentPrepare = 'entretien';
  naviguerVers('resultats');
}

// Bande "Revoir la présentation" partagée par les 5 écrans de travail.
function _prepaEntretienBandePresentation() {
  var bouton = '<div><button type="button" id="btnPrepaEntretienRevoirPres" class="btn-revoir-module">' +
    '<i class="bi bi-mic"></i> Revoir la présentation</button></div>' +
    (typeof noteRevoirModuleDejaVue === 'function' && !noteRevoirModuleDejaVue()
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button></div>'
      : '');
  return (typeof htmlBandeRepriseModule === 'function') ? htmlBandeRepriseModule(bouton, '') : bouton;
}
function _prepaEntretienBrancherBandePresentation() {
  var btn = document.getElementById('btnPrepaEntretienRevoirPres');
  if (btn) { btn.addEventListener('click', _prepaEntretienVoirPresentation); }
}

// TACHE (retour Denis, 2026-08-31) : vraie page de presentation du module
// "Preparer un entretien d'embauche" (route 'prepa-entretien'), avec
// synthese du travail deja fait.
function _prepaEntretienRendreIntro() {
  var entretienFait = !!(dossier.ia && dossier.ia.entretien && dossier.ia.entretien.presentation);
  // TACHE (retour utilisateur 2026-09-17, "la fonction que j'ai dans tous
  // les autres modules corriges -- Continuer/Recommencer quand on revient
  // sur l'accueil en plein parcours") : meme mecanisme que co-lettre
  // (travailEnCours) -- un CV deja depose ici, sans preparation encore
  // terminee, compte comme un travail en cours.
  var travailEnCours = !entretienFait && !!_prepaEntretienDocumentCv;
  var syntheseHTML = '';
  var actionsSynthese = [];
  if (!_prepaEntretienDetour && entretienFait) {
    syntheseHTML = _introBlocReprise(
      'Vous avez déjà préparé un entretien d’embauche.',
      'btnPrepaEntretienContinuer', 'btnPrepaEntretienRecommencer', 'Voir ma préparation');
    actionsSynthese.push({
      id: 'btnPrepaEntretienContinuer',
      action: function () { dossier.dernierDocumentPrepare = 'entretien'; naviguerVers('resultats'); }
    });
    actionsSynthese.push({
      id: 'btnPrepaEntretienRecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { ouvrirParcoursEntretien(); return; }
        confirmerAction(
          'Recommencer une préparation d’entretien ?',
          'Vous allez repartir du début pour une nouvelle préparation. La préparation déjà faite reste accessible tant que vous n’en enregistrez pas une autre.',
          'Recommencer', 'btn-danger', ouvrirParcoursEntretien
        );
      }
    });
  } else if (!_prepaEntretienDetour && travailEnCours) {
    syntheseHTML = _introBlocReprise(
      'Vous avez commencé à préparer un entretien d’embauche.',
      'btnPrepaEntretienContinuer', 'btnPrepaEntretienRecommencer', 'Reprendre');
    actionsSynthese.push({
      id: 'btnPrepaEntretienContinuer',
      action: function () {
        // TACHE (meme principe que _coLettreEcranRepris) : retient l'ecran
        // quitte au moment ou la tuile Accueil a force 'intro' -- repli sur
        // 'preparer' seulement si absent (1ere reprise apres un rechargement
        // de page, ou l'etat en memoire est perdu).
        _prepaEntretienEcran = _prepaEntretienEcranRepris || 'preparer';
        naviguerVers('prepa-entretien');
      }
    });
    actionsSynthese.push({
      id: 'btnPrepaEntretienRecommencer',
      action: function () {
        if (typeof confirmerAction !== 'function') { _prepaEntretienRecommencerTravail(); return; }
        confirmerAction(
          'Recommencer une préparation d’entretien ?',
          'Vous allez repartir du dépôt de votre CV pour une nouvelle préparation. Rien de ce que vous avez déjà rempli n’est perdu tant que vous ne le remplacez pas.',
          'Recommencer', 'btn-danger', _prepaEntretienRecommencerTravail
        );
      }
    });
  }
  var config = {
    temps: 'entretien',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'preparer',
    detour: _prepaEntretienDetour,
    detourLogo: 'bi-mic',
    detourBoutonId: 'btnPrepaEntretienRevenirModuleHaut',
    detourCtaId: 'btnPrepaEntretienRevenirModuleBas',
    onRevenir: _prepaEntretienRevenirModule,
    onRevenirExpr: '_prepaEntretienRevenirModule()',
    titre: '<i class="bi bi-mic"></i> M’entraîner à l’entretien',
    sousTitre: 'Réfléchir à l’avance à ce que vous direz, pour arriver plus tranquille.',
    etapes: PREPA_ENTRETIEN_NAV_ETAPES,
    video: 'entretien',
    ctaId: 'btnPrepaEntretienCommencer',
    ctaLabel: 'Préparer mon entretien d’embauche &#8594;',
    ctaMasque: (!_prepaEntretienDetour && entretienFait),
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    onCta: function () { ouvrirParcoursEntretien(); },
    blocsHTML:
        _introBlocAccroche('<strong>Vous vous entraînez en discutant avec un assistant en ligne.</strong> Il vous pose des questions d’entretien à partir de votre CV et du poste visé, et il rebondit sur vos réponses. Vous pouvez taper vos réponses ou, avec un assistant qui le permet comme ChatGPT, les dire à voix haute.') +
        _introBlocSection('&#127919; À quoi ça sert',
          '<p class="mb-0">S’entraîner aux questions d’un entretien d’embauche dans des conditions proches du réel, sans enjeu. Les questions partent de votre CV et du poste visé, puis s’ajustent à ce que vous répondez. L’assistant fait préciser, propose une façon plus claire de dire les choses, et vous aide aussi à préparer votre présentation et les questions à poser au recruteur.</p>') +
        _introBlocSection('&#128203; Ce qui va se passer',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Vous déposez votre CV. Vous pouvez y ajouter votre lettre de motivation si vous en avez une : ce n’est pas obligatoire. Vous pourrez relire ces documents et masquer ce que vous ne voulez pas transmettre.</li>' +
          '<li>Vous indiquez le poste visé et, si vous l’avez, l’entreprise ou le lien de l’offre.</li>' +
          '<li>L’application prépare un texte à copier. Vous le collez chez un assistant en ligne de votre choix.</li>' +
          '<li>Vous répondez à ses questions, au clavier ou à voix haute selon l’assistant, et il s’adapte à vos réponses.</li>' +
          '<li>Quand vous avez terminé, vous rapportez la préparation ici. Vous pouvez l’enregistrer en document pour la garder.</li>' +
          '</ul>') +
        _introBlocSection('&#128683; Ce que cette partie ne fait pas',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Ce n’est pas un texte à réciter : le jour de l’entretien, vous parlez avec vos propres mots.</li>' +
          '<li>Ce n’est pas un examen : l’assistant joue le recruteur pour vous faire répéter, personne ne vous juge.</li>' +
          '<li>Elle ne vous met aucune note et ne porte aucun avis sur vous.</li>' +
          '<li>Elle ne corrige pas votre CV.</li>' +
          '</ul>') +
        _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
          '<ul class="mb-0" style="padding-left:1.25rem;">' +
          '<li>Enregistrer votre préparation en document, pour la relire au calme.</li>' +
          '<li>Vous entraîner à répondre à voix haute, seul ou avec quelqu’un.</li>' +
          '<li>Recommencer une préparation si le poste ou l’entreprise visés changent.</li>' +
          '</ul>') +
        _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
          '<p class="mb-0">À tout moment, vous pouvez mettre de côté une réflexion utile sur votre parcours (un doute, une idée, une chose à en dire) dans Mes Repères, pour vous ou votre conseiller.</p>') +
        _introBlocSection('&#128172; Comment ça se passe concrètement',
          '<p class="mb-2">Vous copiez le texte préparé par l’application, vous le collez sur le site d’un assistant en ligne de votre choix, et vous vous entraînez en échangeant avec lui. L’application vous guide à chaque étape.</p>' +
          _introBlocEncart('&#127908;', 'Avec un assistant qui accepte la voix, comme ChatGPT, vous pouvez répondre à l’oral au lieu de taper, au plus près des conditions d’un vrai entretien.')) +
        _introBlocEncart('&#128274;', 'Avant l’envoi, vous pouvez relire vos documents et masquer une information que vous ne voulez pas transmettre. Votre nom et vos coordonnées ne partent jamais vers l’assistant en ligne.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('prepa_entretien_intro_affichee'); }
}

// TACHE (retour Denis, 2026-08-31) : vraie page de presentation du module
// "A partir de mon recit" (route 'decouverte-intro'), teinte indigo,
// d'apres docs/MAQUETTE_INTRO_DECOUVERTE.html. Le CTA lance la cascade
// existante (demarrerDecouverteCompetences, qui reprend une session en
// pause si elle existe). Synthese si un CV a deja ete produit.
function pageDecouverteIntro() {
  // "Commence" (le CTA devient "Reprendre / recommencer") : des qu'une analyse
  // a ete recue, meme si le parcours n'est pas alle au bout.
  var commence = !!(dossier.decouverteAnalyseRecue || (dossier.experiences && dossier.experiences.length));
  // "Termine" (fait persistant, pose par finaliserEtNaviguerVersResultats) :
  // le parcours est alle jusqu'au bout, il y a un vrai CV a voir.
  var termine = !!dossier.decouverteTerminee;
  var faite = commence; // conserve pour le libelle du CTA plus bas
  var syntheseHTML = '';
  var actionsSynthese = [];
  // TACHE (retour Denis, 2026-08-31, Chantier 2) : "Voir mon CV" UNIQUEMENT
  // si le parcours est termine. Avant, ce bouton apparaissait des le 1er
  // import et court-circuitait le parcours (etapes Competences / Completer
  // sautees) ET l'encart "Continuer / Recommencer" -- il envoyait aussi vers
  // l'ancienne page Action. Parcours commence mais pas fini -> pas de
  // bouton, on reprend le parcours par le CTA (qui declenche l'encart de
  // reprise + gel du module).
  if (termine) {
    syntheseHTML = _introBlocSynthese(
      '&#128161; Votre CV est prêt : vous l’avez construit à partir de votre récit.',
      [],
      '<button type="button" id="btnDecouverteVoirCv" class="btn btn-outline-primary" style="border-radius:12px;">Voir mon CV</button>'
    );
    actionsSynthese.push({
      id: 'btnDecouverteVoirCv',
      // dossier.decouverteTerminee est deja vrai -> pageResultats() affiche
      // la version adaptee ("Creer mon CV", barre du module).
      action: function () { dossier.dernierDocumentPrepare = 'cv'; naviguerVers('resultats'); }
    });
  }
  var enDetour = (typeof _decouverteDetourPresentation !== 'undefined' && _decouverteDetourPresentation);
  // Reprise : MEME forme que « Reprendre mon CV » (consigne 258, 12/11/2026) : session vivante (et CV pas fini) = bloc « Reprendre / Recommencer » ici, « Reprendre » dans la barre du bas.
  var enCours = !enDetour && !termine && (typeof decouverteTravailEnCours === 'function') && decouverteTravailEnCours();
  if (enCours) {
    syntheseHTML = _introBlocReprise('Vous avez déjà commencé à créer votre CV à partir de votre récit.', 'btnDecouverteRepriseContinuer', 'btnDecouverteRepriseRecommencer', 'Reprendre');
    actionsSynthese.push({ id: 'btnDecouverteRepriseContinuer', action: decouverteRepriseContinuer });
    actionsSynthese.push({ id: 'btnDecouverteRepriseRecommencer', action: decouverteConfirmerRecommencer });
  }
  var config = {
    temps: ['creer', 'recit'],   // repères de temps et d'autonomie du chemin (consigne 677)
    carteRetour: 'mesdocuments',
    routeRetour: 'creer-cv',   // « À partir de mon récit » est le troisième parcours de « Créer un nouveau CV » : « Retour » y ramène
    detour: enDetour,
    detourLogo: 'bi-stars',
    detourBoutonId: 'btnDecouverteRevenirModuleHaut',
    detourCtaId: 'btnDecouverteRevenirModuleBas',
    onRevenir: (typeof decouverteRevenirDeLaPresentation === 'function') ? decouverteRevenirDeLaPresentation : null,
    onRevenirExpr: 'decouverteRevenirDeLaPresentation()',
    titre: '<i class="bi bi-stars"></i> À partir de mon récit',
    sousTitre: 'Partir de ce que vous avez vécu et fait, pour en tirer un CV, même si vous n’en avez jamais eu.',
    // Étapes du parcours consolidé (voir docs/MAQUETTE_DECOUVERTE_CONSOLIDE_2026-08-31.html).
    etapes: [
      { label: 'Préparer', icone: '&#128221;' },
      { label: 'Assistant', icone: '&#128172;' },
      { label: 'Réponse', icone: '&#128229;' },
      { label: 'Compétences', icone: '&#128161;' },
      { label: 'Compléter', icone: '&#128203;' }
    ],
    video: 'creer-recit',
    ctaId: 'btnDecouverteCommencer',
    ctaLabel: faite ? 'Reprendre / recommencer &#8594;' : 'Raconter mon parcours &#8594;',
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    ctaMasque: enCours,
    onCta: function () { _creerCvDemarrerRecit(false); },
    blocsHTML:
      _introBlocAccroche('<strong>Vous n’avez pas besoin d’un parcours « classique » pour commencer.</strong> Le travail salarié, l’aide à des proches, le bénévolat, le bricolage, une passion suivie longtemps : tout cela contient des compétences. Ici, on les met en mots à partir de votre histoire.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-1">Construire un CV en partant de votre récit, pas d’un formulaire. Vous racontez ce que vous avez fait, avec vos mots ; un assistant en ligne en tire des expériences et des compétences concrètes ; vous choisissez, pour chacune, la formulation qui vous ressemble.</p>' +
        '<p class="mb-0">C’est l’outil pour qui repart de loin : personne longtemps sans emploi, sans diplôme reconnu, avec un parcours difficile à faire tenir dans les cases habituelles.</p>') +
      _introBlocChoixCV() +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous racontez votre parcours dans une zone de texte, <strong>au clavier ou à la voix</strong>. Aucune forme imposée.</li>' +
        '<li>Si vous le souhaitez, vous ajoutez vos coordonnées et le type de poste ou de secteur visé. Ce n’est pas obligatoire pour commencer.</li>' +
        '<li>Vous choisissez un assistant en ligne. L’application prépare le texte, vous le collez chez l’assistant, vous revenez coller sa réponse ici.</li>' +
        '<li>L’application vous propose, pour chaque expérience repérée, plusieurs façons de la dire et une liste de compétences. Vous gardez ce qui vous va, vous écartez le reste.</li>' +
        '<li>Quelques précisions peuvent vous être demandées (dates, niveau d’études, bénévolat…), puis vous complétez les dernières informations utiles (permis, formations).</li>' +
        '<li>Vous arrivez sur votre CV, prêt à mettre en forme et à télécharger.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas un test de personnalité ni un bilan de compétences officiel. Elle ne vous met aucune note et ne porte aucun avis sur vous.</li>' +
        '<li>Elle ne décide pas à votre place quel métier viser : elle part de ce que vous racontez.</li>' +
        '<li>Elle n’invente rien. Une compétence n’apparaît que si elle vient de votre récit ou de vos réponses.</li>' +
        '<li>Ce n’est pas une analyse d’un CV existant : ici, on en fabrique un à partir de votre récit.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Reprendre votre CV dans l’atelier de l’application pour le mettre en forme, choisir un modèle, et le télécharger au format Word ou PDF.</li>' +
        '<li>Vous servir de ce CV comme base pour votre lettre de motivation et votre préparation d’entretien.</li>' +
        '<li>Revenir compléter ou corriger une expérience : rien n’est figé.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">À tout moment, vous pouvez mettre de côté une réflexion utile sur votre parcours (un doute, une idée, une chose à en dire) dans Mes Repères, pour vous ou votre conseiller.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-2">Tout se passe dans une suite d’écrans qui se suivent, avec un bouton « Retour » et un bouton « Continuer » à chaque étape. Vous pouvez fermer et reprendre plus tard là où vous en étiez. Le seul échange avec un assistant en ligne se fait par copier-coller.</p>' +
        _introBlocEncart('&#128161;', 'Le récit est le cœur du parcours : plus vous en dites, plus les propositions seront justes. Mais vous pouvez toujours revenir en ajouter.')) +
      _introBlocEncart('&#128274;', 'Vos coordonnées (nom, téléphone, adresse) ne sont jamais envoyées à l’assistant en ligne. Seule la civilité l’est, et uniquement pour accorder le texte au féminin ou au masculin.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('decouverte_intro_affichee'); }
}

// ============================================================
// TACHE (retour Denis, 2026-08-31) : pages de PRESENTATION de 3 modules
// PAS ENCORE CONSTRUITS (ATS, Regard recruteur, Se tenir informe),
// integrees a la Boite a outils pour preparer l'organisation de la page
// d'accueil. Maquettes validees : docs/MAQUETTE_INTRO_{ATS,REGARD_RECRUTEUR,
// SE_TENIR_INFORME}.html. Meme mecanisme que pageCoLettre / pageDecouverteIntro
// (htmlPageIntroModuleParcours), mais le CTA est DESACTIVE (ctaDesactive)
// avec une note "en cours de preparation" -- aucun parcours derriere.
// Le jour ou un module est construit : reprendre les EXIGENCES
// FONCTIONNELLES notees en tete de chaque fichier de maquette (detection
// des techniques de triche pour l'ATS, avis "couleurs de l'entreprise"
// pour Regard recruteur, fichier texte de base mensuel pour Se tenir
// informe). Voir docs/TACHES_VALIDEES.md, megachantier "Reorganisation de
// la page d'accueil".
// ============================================================
var _NOTE_MODULE_EN_PREPARATION =
  'Cette partie est en cours de préparation. La page de présentation est prête ; l’outil arrivera dans une prochaine version.';

// TACHE (chantier "bouton presentation", 2026-09-01) : le bouton partage
// "Revenir au module" / l'encart "Continuer / Recommencer" sont CABLES
// pour ces 3 pages via htmlPageIntroModuleParcours (config.detour /
// config.ctaMasque). Ils n'apparaissent PAS tant que le module n'a pas
// d'ecran de travail routé -- un bouton "Revenir au module" sans module
// serait un bouton mort, incoherent avec les modules construits (dont la
// presentation vue a froid n'a pas ce bouton non plus). Le jour ou ATS /
// Regard recruteur / Se tenir informe sont construits sur le patron
// (famille 2, docs/LANGAGE_VISUEL_COMMUN.md 5bis), passer config.detour + syntheseHTML
// (_introBlocReprise) comme les autres modules : rien d'autre a faire.

function pageIntroAts() {
  var enDetour = (typeof _atsDetourPresentation !== 'undefined' && _atsDetourPresentation);
  // Reprise : MEME forme que « Reprendre mon CV » (decision de Denis, 12/11/2026, consigne 258) : l'encart est sur la presentation, « Reprendre » est dans la barre du bas, « Recommencer » dans l'encart.
  var enCours = !enDetour && (typeof atsTravailEnCours === 'function') && atsTravailEnCours();
  var config = {
    temps: 'ats',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'analyse',
    detour: enDetour,
    syntheseHTML: enCours ? _introBlocReprise('Vous avez une comparaison en cours dans cette partie.', 'btnAtsRepriseContinuer', 'btnAtsRepriseRecommencer', 'Reprendre') : '',
    actionsSynthese: enCours ? [{ id: 'btnAtsRepriseContinuer', action: atsRepriseContinuer }, { id: 'btnAtsRepriseRecommencer', action: atsConfirmerRecommencer }] : [],
    ctaMasque: enCours,
    detourLogo: 'bi-card-checklist',
    detourBoutonId: 'btnAtsRevenirModuleHaut',
    detourCtaId: 'btnAtsRevenirModuleBas',
    onRevenir: (typeof atsRevenirDeLaPresentation === 'function') ? atsRevenirDeLaPresentation : null,
    onRevenirExpr: 'atsRevenirDeLaPresentation()',
    titre: '<i class="bi bi-card-checklist"></i> Les mots de votre CV <span style="font-weight:400;opacity:.75;">(ATS)</span>',
    sousTitre: 'Comparer le vocabulaire de votre CV avec celui d’une offre ou d’un métier, pour mieux faire ressortir votre parcours.',
    video: 'ats',
    ctaId: 'btnAtsCommencer',
    ctaLabel: 'Comparer les mots de mon CV &#8594;',
    etapes: (typeof ATS_ETAPES !== 'undefined') ? ATS_ETAPES : null,
    onCta: function () {
      // Aucune comparaison commencee : on demarre. Une comparaison commencee passe par « Reprendre » de l'encart (syntheseHTML ci-dessus).
      if (typeof ouvrirAts === 'function') { ouvrirAts(); }
      if (typeof naviguerVers === 'function') { naviguerVers('ats'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Cette partie n’est pas un logiciel de tri</strong> et n’a pas accès à celui d’un employeur. Elle en reproduit la vérification principale : elle regarde, comme le ferait un logiciel de tri (un « ATS »), si les mots attendus pour le poste sont présents dans votre CV, et vous dit lesquels vous pourriez faire ressortir. On compare des <strong>mots</strong>, pas le fond de votre CV, et jamais votre valeur.') +
      _introBlocSection('&#9881;&#65039; Ce que fait un logiciel de tri',
        '<p class="mb-0">Un logiciel de tri (ou « ATS ») ne rejette pas un CV de lui-même : il le classe selon les mots-clés qu’il détecte. Une candidature peut donc être moins visible sans être écartée. Cette partie vous montre, en clair, ce que ce classement verrait dans votre CV.</p>') +
      _introBlocSection('&#8505;&#65039; Le vocabulaire, pas le fond',
        '<p class="mb-0">Ici, on regarde uniquement les <strong>mots</strong> de votre CV face au poste visé : pas si votre parcours est solide, pas ce qu’un recruteur en penserait.</p>') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-0">Vous donner une idée de la correspondance entre votre CV et les mots-clés attendus pour un métier ou une offre : les mots déjà présents, ceux qui pourraient être formulés autrement, ceux qui ne sont pas retrouvés, avec des façons de les reformuler à partir de votre parcours réel.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous partez de votre CV, sous la forme que vous avez : un fichier, une photo, un scan, ou le texte collé.</li>' +
        '<li>Vous choisissez la référence : l’offre d’emploi si vous l’avez, sinon une fiche métier.</li>' +
        '<li>Vous relisez votre CV à l’écran et vous masquez ce que vous ne voulez pas transmettre (nom, adresse, téléphone).</li>' +
        '<li>Un assistant en ligne compare le vocabulaire de votre CV avec celui de la référence.</li>' +
        '<li>Vous recevez quatre listes de mots, de même importance, et des pistes de reformulation.</li>' +
        '<li>Si votre CV contient du texte caché, cette partie le repère et vous en explique les risques, au lieu de s’en servir.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas une note ni un score sur vous. Votre CV n’est pas vous.</li>' +
        '<li>Ce n’est pas un jugement sur votre parcours : on regarde des mots.</li>' +
        '<li>Ce n’est pas une garantie d’être retenu : ajouter un mot-clé rend un CV plus visible, cela ne décide pas à la place du recruteur.</li>' +
        '<li>Ce n’est pas une analyse de fond de votre CV : on regarde les mots, pas la solidité de votre parcours.</li>' +
        '<li>Elle ne vous aide pas à tromper un logiciel de tri : si elle repère du texte caché, elle vous le déconseille et vous explique pourquoi.</li>' +
        '<li>Elle ne vous reproche jamais d’avoir masqué vos coordonnées : l’analyse se fait sur un CV anonymisé, c’est normal.</li>' +
        '</ul>' +
        '<p class="mb-0" style="margin-top:.5rem;"><button type="button" class="btn btn-outline-secondary btn-sm" onclick="if(typeof _atsOuvrirFenetreFaq===\'function\'){_atsOuvrirFenetreFaq();}">&#8505;&#65039; <span class="nom-tel">Les logiciels de tri (ATS)</span><span class="nom-large">Comprendre les logiciels de tri (ATS)</span></button></p>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Repérer les mots-clés à ajouter ou à reformuler dans votre CV, en partant de ce que vous savez déjà faire.</li>' +
        '<li>Refaire la comparaison pour une autre offre ou un autre métier.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">Si un mot à travailler ou une reformulation vous semble important pour la suite, vous pourrez le garder dans Mes Repères, votre espace personnel de notes.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">L’application prépare et copie le texte de départ pour vous. Vous le collez sur le site de l’assistant que vous avez choisi, vous récupérez sa réponse, puis vous revenez la coller ici. Vous êtes guidé à chaque étape ; vous n’avez rien à taper pour démarrer.</p>') +
      _introBlocEncart('&#128274;', 'Avant de transmettre votre CV, vous passez par un écran de vérification où vous masquez votre nom, votre adresse ou votre téléphone. L’analyse se fait sur ce CV anonymisé : l’absence de nom ou de coordonnées n’est jamais comptée comme un manque. L’assistant ne sait pas qui vous êtes, et rien de ce que vous faites ici n’est conservé ni transmis à un employeur.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('ats_intro_affichee'); }
}

function pageIntroRegardRecruteur() {
  var enDetour = (typeof _regardRecruteurDetourPresentation !== 'undefined' && _regardRecruteurDetourPresentation);
  // Reprise : MEME forme que « Reprendre mon CV » (consigne 258, 12/11/2026) : bloc sur la presentation, « Reprendre » dans la barre du bas, « Recommencer » dans le bloc.
  var enCours = !enDetour && (typeof regardRecruteurTravailEnCours === 'function') && regardRecruteurTravailEnCours();
  var config = {
    temps: 'regard',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'preparer',
    detour: enDetour,
    syntheseHTML: enCours ? _introBlocReprise('Vous avez une lecture en cours dans cette partie.', 'rrBtnRepriseContinuer', 'rrBtnRepriseRecommencer', 'Reprendre') : '',
    actionsSynthese: enCours ? [{ id: 'rrBtnRepriseContinuer', action: regardRecruteurRepriseContinuer }, { id: 'rrBtnRepriseRecommencer', action: regardRecruteurConfirmerRecommencer }] : [],
    ctaMasque: enCours,
    detourLogo: 'bi-image',
    detourBoutonId: 'btnRegardRecruteurRevenirModuleHaut',
    detourCtaId: 'btnRegardRecruteurRevenirModuleBas',
    onRevenir: (typeof regardRecruteurRevenirDeLaPresentation === 'function') ? regardRecruteurRevenirDeLaPresentation : null,
    onRevenirExpr: 'regardRecruteurRevenirDeLaPresentation()',
    titre: '<i class="bi bi-image"></i> Un regard sur mon CV',
    sousTitre: 'Vous préparer au regard qu’un recruteur porte sur votre dossier : ce qui ressort, ce qui peut faire hésiter, les questions probables.',
    video: 'regard',
    ctaId: 'btnRegardRecruteurCommencer',
    ctaLabel: 'Demander un regard sur ma candidature &#8594;',
    etapes: (typeof RR_ETAPES !== 'undefined') ? RR_ETAPES : null,
    onCta: function () {
      // Aucune lecture commencee : on demarre. Une lecture commencee passe par « Reprendre » du bloc de la presentation (syntheseHTML ci-dessus).
      if (typeof ouvrirRegardRecruteur === 'function') { ouvrirRegardRecruteur(); }
      if (typeof naviguerVers === 'function') { naviguerVers('regard-recruteur'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>C’est une simulation, pas le verdict d’un vrai recruteur.</strong> Chaque doute est présenté comme une question à vérifier ou à préparer, jamais comme une vérité sur vous.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-0">Voir votre candidature comme un recruteur peut la voir : la première impression, les points forts perçus, les inquiétudes possibles, les questions qu’il pourrait se poser. Un recruteur repère d’abord les informations qui lui permettent de vérifier rapidement l’adéquation avec le poste, et un CV mal structuré peut faire perdre ces informations même quand le contenu est solide. Cette partie vous aide à repérer ça avant lui.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous préparez votre CV : de préférence en <strong>image</strong> (capture d’écran ou page exportée en image, nette et lisible), ou en <strong>texte seul</strong> collé si vous préférez. L’image permet la lecture complète (six parties) ; le texte seul en couvre quatre, celles qui ne dépendent pas de la mise en page.</li>' +
        '<li>Vous masquez ce que vous ne voulez pas transmettre (nom, photo, coordonnées) : avec des rectangles sur l’image, ou directement dans le texte.</li>' +
        '<li>Vous indiquez le poste visé, l’entreprise, et si vous l’avez l’offre d’emploi.</li>' +
        '<li>Un assistant en ligne regarde votre CV comme le ferait un recruteur : la mise en page, l’aération, la longueur, la hiérarchie des informations, autant que le contenu.</li>' +
        '<li>Elle repère aussi si votre CV reprend les couleurs ou les codes visuels de l’entreprise, et vous dit comment un recruteur pourrait le percevoir.</li>' +
        '<li>Vous recevez une lecture structurée : points forts perçus, doutes possibles, questions probables, chacun formulé comme un point à vérifier.</li>' +
        '</ul>') +
      _introBlocSection('&#127912; Les couleurs de l’entreprise dans votre CV',
        '<p class="mb-2">Reprendre discrètement les couleurs ou les codes visuels de l’entreprise dans son CV est une technique courante. Certains recruteurs y sont sensibles : ils y voient un signe d’intérêt réel et d’effort pour se projeter dans la structure.</p>' +
        '<p class="mb-0">À partir de l’image de votre CV et du nom de l’entreprise, cette partie vous dit si votre CV le fait déjà, et comment un recruteur pourrait le recevoir. Ce n’est jamais présenté comme une obligation : d’autres recruteurs y sont indifférents, et un CV doit rester lisible avant tout.</p>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas le verdict d’un vrai recruteur : c’est une simulation, pour vous préparer.</li>' +
        '<li>Ce n’est pas une note ni un classement de votre candidature.</li>' +
        '<li>Ce n’est pas un entretien en direct ni une conversation : vous recevez une lecture, pas un échange.</li>' +
        '<li>Ce ne sont pas plusieurs avis contradictoires : une seule lecture, structurée et bornée.</li>' +
        '<li>Elle ne réécrit pas votre CV et n’y touche jamais : elle en donne une lecture, les corrections restent les vôtres.</li>' +
        '</ul>') +
      _introBlocSection('&#9878;&#65039; Des questions, pas un jugement',
        '<p class="mb-0">Le résultat vous montre des points à vérifier et à préparer, jamais une évaluation de vous ou de votre valeur. Vous restez libre de tenir compte d’un point, de le nuancer, ou de le laisser de côté.</p>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Repérer les points de votre CV qui pourraient faire hésiter, et décider lesquels retravailler.</li>' +
        '<li>Préparer une réponse aux questions qu’un recruteur pourrait poser.</li>' +
        '<li>Refaire une lecture après avoir modifié votre CV, ou pour un autre poste.</li>' +
        '</ul>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">L’application prépare le texte de départ et vous guide pour joindre l’image de votre CV. Vous donnez le tout à l’assistant en ligne que vous avez choisi, vous récupérez sa réponse, puis vous revenez la coller ici. Vous êtes guidé à chaque étape ; vous n’avez rien à taper pour démarrer.</p>') +
      _introBlocEncart('&#128274;', 'Avant d’envoyer l’image de votre CV, vous masquez vous-même, avec des rectangles, votre nom, votre photo et vos coordonnées. Votre nom et vos coordonnées ne partent jamais vers l’assistant.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('regard_recruteur_intro_affichee'); }
}

// Bascule 2026-09-05 (etape 5, module Comprendre le cadre) : le module
// existe desormais (modules/comprendre-le-cadre/index.js, etapes 1 a 4)
// -> texte repris a l'identique de la maquette validee
// (docs/MAQUETTE_SE_TENIR_INFORME_PARCOURS_2026-09-03.html, vue "intro"),
// CTA active. Le titre reprend "Comprendre le cadre" (le nom "Se tenir
// informe" reste celui de la carte d'accueil qui y mene, decision de
// Denis du 2026-09-04). Certains paragraphes decrivent la cible complete
// du module (assistant en ligne, tableau des sources, Mes Reperes) alors
// que seules les etapes 1 a 4 sont construites - meme principe deja en
// usage pour les autres pages d'introduction d'APP (ex. Comparer mes
// pistes avant que tout son parcours soit code) : le texte annonce le
// module fini, le CTA ouvre ce qui existe reellement aujourd'hui.
function pageIntroSeTenirInforme() {
  // Detour de consultation (retour Denis 2026-09-05) : quand on arrive
  // ici via "Revoir la presentation" DEPUIS le module, l'ecran affiche
  // "Revenir au module" (haut + CTA) plutot que "Ouvrir Comprendre le
  // cadre", et le clic retombe pile a l'ecran quitte - meme mecanisme
  // que pageIntroAideDecision() / Comparer mes pistes. FAMILLE 1 : pas
  // d'encart "Continuer / Recommencer", juste le detour.
  var enDetour = (typeof _comprendreLeCadreDetourPresentation !== 'undefined' && _comprendreLeCadreDetourPresentation);
  var config = {
    temps: 'cadre',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'informe',
    detour: enDetour,
    detourLogo: 'bi-newspaper',
    detourBoutonId: 'btnComprendreLeCadreRevenirModuleHaut',
    detourCtaId: 'btnComprendreLeCadreRevenirModuleBas',
    onRevenir: (typeof comprendreLeCadreRevenirDeLaPresentation === 'function') ? comprendreLeCadreRevenirDeLaPresentation : null,
    onRevenirExpr: 'comprendreLeCadreRevenirDeLaPresentation()',
    titre: '<i class="bi bi-newspaper"></i> Comprendre le cadre',
    sousTitre: 'Savoir ce qui a changé dans l’emploi, la formation et les dispositifs, avant de décider ou d’accompagner.',
    video: 'cadre',
    ctaId: 'btnSeTenirInformeCommencer',
    ctaLabel: 'Je commence &#8594;',
    onCta: function () {
      // Premiere entree (hors detour) : l'ecran interne du module est
      // deja 'accueil' par defaut, rien a remettre a zero.
      if (typeof naviguerVers === 'function') { naviguerVers('comprendre-le-cadre'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Ce n’est pas un fil d’actualités.</strong> Rien ne clignote, rien ne vous presse. Vous venez quand une question précise vous bloque, vous trouvez un repère fiable et le lien officiel, vous repartez.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-1"><strong>Pour vous :</strong> quand une question précise vous bloque (ai-je droit à une aide au permis ? ça recrute dans quoi près de chez moi ?), trouver le bon repère et la source officielle, au lieu d’une recherche au hasard qui tombe sur un site douteux.</p>' +
        '<p class="mb-0"><strong>Pour un professionnel de l’insertion :</strong> une base de repères vérifiés à garder sous la main, à montrer à une personne accompagnée ou à consulter avant un rendez-vous.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous choisissez un rayon : l’emploi et les contrats, la formation et la reconversion, l’accompagnement, la création d’activité, les moins de 26 ans, les plus de 50 ans et la retraite, le handicap, le séjour quand on vient de l’étranger, la sortie de détention, le budget et les dettes, la mobilité, le logement, la garde d’enfant, l’apprentissage du français, les questions juridiques, l’accès aux soins, les employeurs et entrepreneurs, la fonction publique, les armées, l’agriculture, les parents séparés. Si vous ne savez pas où chercher, « Affiner ma recherche » vous aiguille : des phrases à cocher, ou un champ où décrire votre situation.</li>' +
        '<li>Chaque fiche est courte, en langage simple, avec la date de dernière vérification et le lien vers la source officielle à jour.</li>' +
        '<li>Pour une information récente qui n’a pas encore de fiche (un montant, un financement, des métiers qui recrutent), l’application prépare un texte de recherche à copier chez un assistant en ligne ; vous rapportez sa réponse ici, encadrée d’un rappel de vérifier la source officielle.</li>' +
        '<li>Un tableau des sources officielles (Légifrance, le site du service public, l’INSEE, la DARES, France Travail…) vous dit à quoi sert chacune et où cliquer.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas un fil d’actualités : pas de « à la une », pas de nouveautés qui défilent, pas de notification.</li>' +
        '<li>Elle ne cherche pas à vous faire revenir : vous venez quand vous en avez besoin.</li>' +
        '<li>Ce n’est pas une source de droit : les repères sont écrits à la main, à une date donnée. En cas de doute, c’est la page officielle qui fait foi.</li>' +
        '<li>Elle n’affiche pas de montant ni de barème figé : les chiffres et les règles changent, cette partie renvoie vers la page officielle à jour.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Repartir vers la source officielle, avec la bonne page déjà repérée.</li>' +
        '<li>Poser une nouvelle question sur un autre sujet ou un autre territoire.</li>' +
        '</ul>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">Pour vérifier une information récente, l’application prépare le texte de la recherche. Vous le collez sur le site d’un assistant en ligne qui consulte des sources récentes, puis vous rapportez la synthèse ici. Pour tout le reste (fiches, tableau des sources), vous consultez directement, sans assistant.</p>') +
      _introBlocComplementariteChiffres() +
      _introBlocEncart('&#128197;', 'Les repères sont rédigés à la main, à une date indiquée. Les règles et les chiffres peuvent évoluer : le lien officiel sous chaque repère pointe vers la version à jour.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('se_tenir_informe_intro_affichee'); }
}

// Rectangle "a part" de complementarite entre "Comprendre le cadre" et
// "Comprendre les chiffres" (decision Denis 2026-09-06, D16 du chantier
// docs/CHANTIER_COMPRENDRE_LES_CHIFFRES.md). Les deux icones en tete
// (LECONS 9.9 renforcee). PAS de bouton ni de lien de renvoi : juste la
// phrase - le meme rectangle dans les deux pages d'introduction.
function _introBlocComplementariteChiffres() {
  return '<div class="cv-section" style="margin-bottom:0.9rem;background:var(--accent-bg-subtle);border-left:4px solid var(--accent);border-radius:12px;padding:1rem 1.3rem;">' +
    '<p class="mb-1"><strong><i class="bi bi-newspaper"></i> Comprendre le cadre</strong> et <strong><i class="bi bi-bar-chart"></i> Comprendre les chiffres</strong> vont ensemble.</p>' +
    '<p class="mb-0">« Comprendre le cadre » donne les repères sur vos droits, vos aides et vos démarches. « Comprendre les chiffres » donne les chiffres du territoire, qui aident à mieux comprendre ce qui se passe autour de ces règles. Les deux se complètent.</p>' +
    '</div>';
}

// Page de PRESENTATION du module "Comprendre les chiffres" (sous-carte de
// "Se tenir informe"). Meme patron que pageIntroSeTenirInforme /
// pageIntroAideDecision. Le module est routable des le bloc 1 du chantier
// (docs/CHANTIER_COMPRENDRE_LES_CHIFFRES.md) mais son contenu se remplit
// bloc par bloc : le texte ci-dessous annonce le module complet, le CTA
// ouvre ce qui existe. Consigne n1 de Denis : l'implementation doit rester
// identique a la maquette validee
// (docs/MAQUETTE_COMPRENDRE_LES_CHIFFRES_2026-09-06.html, vue "intro").
function pageIntroComprendreLesChiffres() {
  var enDetour = (typeof _comprendreLesChiffresDetourPresentation !== 'undefined' && _comprendreLesChiffresDetourPresentation);
  var config = {
    temps: 'chiffres',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'informe',
    detour: enDetour,
    detourLogo: 'bi-bar-chart',
    detourBoutonId: 'btnComprendreLesChiffresRevenirModuleHaut',
    detourCtaId: 'btnComprendreLesChiffresRevenirModuleBas',
    onRevenir: (typeof comprendreLesChiffresRevenirDeLaPresentation === 'function') ? comprendreLesChiffresRevenirDeLaPresentation : null,
    onRevenirExpr: 'comprendreLesChiffresRevenirDeLaPresentation()',
    titre: '<i class="bi bi-bar-chart"></i> Comprendre les chiffres',
    sousTitre: 'Le chômage, l’emploi, les métiers qui recrutent près de chez vous : des chiffres officiels, expliqués simplement, datés.',
    video: 'chiffres',
    ctaId: 'btnComprendreLesChiffresCommencer',
    ctaLabel: 'Je commence &#8594;',
    onCta: function () {
      if (typeof naviguerVers === 'function') { naviguerVers('comprendre-les-chiffres'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Beaucoup de données existent déjà, gratuites et publiques.</strong> Le problème, c’est que peu de gens savent les lire. Ici, on les explique en langage simple.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-1"><strong>Pour vous :</strong> savoir où en est l’emploi près de chez vous, quels métiers recrutent, sans avoir à déchiffrer les tableaux de l’INSEE.</p>' +
        '<p class="mb-0"><strong>Pour un professionnel de l’insertion :</strong> un portrait du territoire à garder sous la main, à montrer à une personne ou à imprimer avant un rendez-vous.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous choisissez un territoire : votre département, votre région, la France entière, ou l’Union européenne.</li>' +
        '<li>Vous voyez d’abord <strong>les cinq chiffres clés du trimestre</strong> : chômage, personnes qui cherchent un emploi, durée de recherche, emplois, offres.</li>' +
        '<li>Chaque chiffre est <strong>écrit en gros, expliqué en une phrase, comparé</strong> (au trimestre précédent, à l’an dernier, à la région et à la France), avec un petit graphique.</li>' +
        '<li>En dépliant, vous accédez au <strong>portrait du territoire</strong> (entreprises, contrats, secteurs, freins à l’emploi…) et à <strong>ce que les employeurs prévoient d’embaucher</strong> cette année.</li>' +
        '<li>Pour une question chiffrée précise qui n’est pas là, l’application prépare un texte de recherche à copier chez un assistant en ligne ; vous rapportez sa réponse ici.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas un tableau de bord en temps réel : chaque chiffre est une <strong>photo datée</strong>, le lien officiel donne la version à jour.</li>' +
        '<li>Elle ne pose <strong>aucun diagnostic sur vous</strong>. Un chiffre décrit un territoire, pas une personne.</li>' +
        '<li>Elle ne dit pas si vous allez trouver un emploi.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Repartir vers la source officielle, avec la bonne page déjà repérée.</li>' +
        '<li>Imprimer le portrait du territoire pour le préparer avant un rendez-vous.</li>' +
        '<li>Poser une question chiffrée précise sur un autre sujet ou un autre territoire.</li>' +
        '</ul>') +
      _introBlocComplementariteChiffres() +
      _introBlocEncart('&#128202;', 'Simplifier une statistique peut la déformer : on écrit toujours « d’après [source], en [date] », jamais une vérité.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('comprendre_les_chiffres_intro_affichee'); }
}

// Page de PRESENTATION du module « Qui fait quoi » (annuaire local : employeurs, puis structures). Famille 1 (consultation) : bouton « Revoir la
// presentation », aucun encart « Continuer / Recommencer ». Module : modules/mon-territoire/index.js (route 'mon-territoire'). Textes valides par
// Denis le 2026-10-12 (docs/TEXTES_MON_TERRITOIRE_A_VALIDER_2026-10-12.md). Plan : docs/PLAN_MON_TERRITOIRE_PREMICES_2026-10-12.md.
function pageIntroMonTerritoire() {
  var enDetour = (typeof _monTerritoireDetourPresentation !== 'undefined' && _monTerritoireDetourPresentation);
  var config = {
    temps: 'quifaitquoi',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'informe',
    detour: enDetour,
    detourLogo: 'bi-geo-alt',
    detourBoutonId: 'btnMonTerritoireRevenirModuleHaut',
    detourCtaId: 'btnMonTerritoireRevenirModuleBas',
    onRevenir: (typeof monTerritoireRevenirDeLaPresentation === 'function') ? monTerritoireRevenirDeLaPresentation : null,
    onRevenirExpr: 'monTerritoireRevenirDeLaPresentation()',
    titre: '<i class="bi bi-geo-alt"></i> Qui fait quoi',
    sousTitre: 'Vous cherchez à qui vous adresser dans votre département ? Ici, on vous montre où aller et qui contacter.',
    video: 'quifaitquoi',
    ctaId: 'btnMonTerritoireCommencer',
    ctaLabel: 'Je commence &#8594;',
    onCta: function () {
      if (typeof monTerritoireOuvrirAccueil === 'function') { monTerritoireOuvrirAccueil(); }
      else if (typeof naviguerVers === 'function') { naviguerVers('mon-territoire'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Les adresses utiles existent, mais elles sont dispersées.</strong> Ici, on les rassemble par territoire, avec la date de leur dernière vérification.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-0">Retrouver, sur votre territoire, des employeurs où vous présenter, des organismes de formation et des structures pour vous aider (logement, déplacements, démarches, accompagnement). Chaque fiche dit où c’est, comment les joindre et quand l’information a été vérifiée.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous indiquez votre commune si vous le souhaitez, puis vous choisissez un domaine.</li>' +
        '<li>Vous voyez une liste, par ordre alphabétique, puis vous ouvrez une fiche.</li>' +
        '<li>Vous appelez, vous vous déplacez ou vous candidatez. Rien n’est enregistré ailleurs que sur votre appareil.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Elle ne publie <strong>pas d’offres d’emploi</strong> : celles du moment se cherchent sur les sites officiels, un assistant en ligne peut vous y aider, en dehors de cette application.</li>' +
        '<li>Elle ne classe pas les employeurs, ne recommande personne et ne garantit pas qu’un employeur recrute.</li>' +
        '<li>Elle ne pose <strong>aucun diagnostic sur vous</strong>.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous former pour un secteur, écrire une candidature spontanée.</li>' +
        '<li>Comprendre un dispositif dans « Comprendre le cadre ».</li>' +
        '</ul>') +
      _introBlocEncart('&#128197;', 'Les listes ne sont pas complètes : elles grandissent petit à petit, un territoire et un domaine à la fois.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('mon_territoire_intro_affichee'); }
}

// Page de PRESENTATION du module « Les aides » (route 'les-aides-intro'). Famille 1 (consultation) : bouton « Revoir la présentation » sur la page du module,
// aucun encart « Continuer / Recommencer ». Son film : `video: 'aides'` (consigne 955). Module : modules/les-aides/index.js (route 'les-aides').
function pageIntroLesAides() {
  // Une étape numérotée : une pastille, un titre, une explication (même présentation pour toutes les étapes, pour une lecture facile).
  var etape = function (n, titre, texte) {
    return '<div style="display:flex;gap:.8rem;align-items:flex-start;margin-bottom:1.1rem;"><span aria-hidden="true" style="flex:0 0 2rem;height:2rem;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;">' + n + '</span><div><p class="mb-1"><strong>' + titre + '</strong></p><p class="mb-0" style="line-height:1.6;">' + texte + '</p></div></div>';
  };
  var enDetour = (typeof _lesAidesDetourPresentation !== 'undefined' && _lesAidesDetourPresentation);
  var config = {
    temps: 'aides',   // repère de temps et d'autonomie (data/tempsModules.js) : rapide, des choix à faire
    carteRetour: 'informe',
    detour: enDetour,
    detourLogo: 'bi-life-preserver',
    detourBoutonId: 'btnLesAidesRevenirModuleHaut',
    detourCtaId: 'btnLesAidesRevenirModuleBas',
    onRevenir: (typeof lesAidesRevenirDeLaPresentation === 'function') ? lesAidesRevenirDeLaPresentation : null,
    onRevenirExpr: 'lesAidesRevenirDeLaPresentation()',
    titre: '<i class="bi bi-life-preserver"></i> Les aides',
    sousTitre: 'Toutes les aides qui peuvent exister pour vous, réunies au même endroit, à titre d’information.',
    video: 'aides',
    ctaId: 'btnLesAidesCommencer',
    ctaLabel: 'Je commence &#8594;',
    onCta: function () { if (typeof naviguerVers === 'function') { naviguerVers('les-aides'); } },
    blocsHTML:
      _introBlocAccroche('<strong>Ici, vous voyez ce qui existe, pas ce que vous allez recevoir.</strong> Chaque aide est expliquée avec des mots simples : pour qui elle est et où faire la demande.') +
      _introBlocSection('&#128161; À savoir avant de commencer',
        '<p style="line-height:1.6;">Cette partie est là <strong>pour vous informer</strong>, à titre indicatif. Elle réunit les aides qui peuvent exister, mais elle ne sait pas ce que vous pouvez réellement obtenir.</p>' +
        '<p style="line-height:1.6;">Les <strong>montants</strong>, les <strong>noms des aides</strong> et les <strong>règles</strong> changent régulièrement. D’autres aides peuvent aussi exister, ou apparaître, sans figurer ici.</p>' +
        '<p class="mb-0" style="line-height:1.6;">Avant de faire une démarche, vérifiez donc sur le site officiel de l’aide ou auprès de l’organisme concerné. C’est lui qui calcule vos droits et c’est lui qui décide.</p>') +
      _introBlocSection('&#128203; Comment ça marche',
        etape(1, 'Vous choisissez votre département et votre situation', 'Vous pouvez choisir plusieurs situations si elles vous concernent toutes. Par exemple : jeune, en situation de handicap, avec un souci de déplacement.') +
        etape(2, 'Vous précisez votre besoin', 'Argent, logement, santé, permis, garde d’enfant… Vous pouvez en choisir plusieurs. Vous pouvez aussi écrire un mot dans la barre de recherche, comme « loyer », « essence » ou « fin de chômage ».') +
        etape(3, 'Vous affinez, si vous le souhaitez', 'Quelques questions permettent de repérer les aides qui vous correspondent le mieux. Vous répondez seulement à ce que vous voulez.') +
        etape(4, 'Vous ouvrez une aide', 'Vous voyez pour qui elle est, ce qu’elle apporte, comment faire la demande et à qui vous adresser près de chez vous.') +
        etape(5, 'Vous ne trouvez pas votre cas ?', 'À tout moment, le bouton « Décrire ma situation » (puis « J’ai d’autres questions ») prépare un message pour un assistant en ligne : vous répondez à quelques questions à choix, vous décrivez votre situation avec vos mots, puis vous copiez le message (vous pouvez le relire avant, avec « Voir le message »). Cela vous mène en dehors de l’application : les échanges restent chez l’assistant, qui peut vous poser des questions. Rien n’est enregistré ici.')) +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;line-height:1.6;">' +
        '<li style="margin-bottom:.6rem;">Elle ne <strong>calcule pas vos droits</strong> et ne promet aucune aide.</li>' +
        '<li style="margin-bottom:.6rem;">Elle ne <strong>fait pas la demande</strong> à votre place.</li>' +
        '<li style="margin-bottom:.6rem;">Elle ne présente que des aides <strong>vérifiées sur des sources officielles</strong>. Une aide absente de la liste peut exister : un conseiller peut vous renseigner.</li>' +
        '<li>Elle ne pose <strong>aucun diagnostic sur vous</strong>.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;line-height:1.6;">' +
        '<li style="margin-bottom:.6rem;">Estimer vos droits sur le site officiel.</li>' +
        '<li style="margin-bottom:.6rem;">Trouver une structure près de chez vous, avec le bouton « Trouver une structure près de chez moi », sans quitter la page.</li>' +
        '<li>Comprendre un dispositif plus en détail dans « Comprendre le cadre ».</li>' +
        '</ul>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('les_aides_intro_affichee'); }
}

// Page de PRESENTATION de la porte « Employeurs près de chez moi » (carte « Me préparer à candidater »). C'est le MEME module que « Qui fait quoi »
// (une seule base : modules/mon-territoire/, route 'mon-territoire') avec sa propre présentation, pour que le public comprenne à quoi servent
// ces adresses : candidater sans attendre une annonce. Famille 1 (consultation) : « Revoir la présentation », aucun encart « Continuer ».
// Décisions de Denis du 2026-10-16 : « Retour » depuis les employeurs ramène ici ; les offres ne sont pas publiées sur le site (trop lourd à tenir),
// on indique les pages de recrutement des employeurs eux-mêmes. Suivi : docs/CHANTIER_EMPLOYEURS_PRESENTATION_ET_RECRUTEURS_2026-10-16.md.
function pageIntroEmployeursTerritoire() {
  var enDetour = (typeof _monTerritoireDetourPresentation !== 'undefined' && _monTerritoireDetourPresentation);
  var config = {
    temps: 'employeurs',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'preparer',
    detour: enDetour,
    detourLogo: 'bi-briefcase',
    detourBoutonId: 'btnEmployeursRevenirModuleHaut',
    detourCtaId: 'btnEmployeursRevenirModuleBas',
    onRevenir: (typeof monTerritoireRevenirDeLaPresentation === 'function') ? monTerritoireRevenirDeLaPresentation : null,
    onRevenirExpr: 'monTerritoireRevenirDeLaPresentation()',
    titre: '<i class="bi bi-briefcase"></i> Employeurs près de chez moi',
    sousTitre: 'Des employeurs de votre département à qui vous pouvez envoyer votre CV, même quand ils n’ont pas publié d’annonce.',
    video: 'employeurs',
    ctaId: 'btnEmployeursCommencer',
    ctaLabel: 'Voir les employeurs &#8594;',
    onCta: function () {
      if (typeof monTerritoireOuvrirEmployeurs === 'function') { monTerritoireOuvrirEmployeurs(); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Beaucoup d’emplois ne sont jamais annoncés.</strong> Certaines offres sont publiées, d’autres ne le sont pas encore. C’est pour cela que nous vous donnons l’adresse des employeurs : vous pouvez leur écrire sans attendre une annonce.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-0">Trouver des employeurs de votre département, rangés par secteur, et leur proposer votre candidature de vous-même : c’est la <strong>candidature spontanée</strong>. Chaque fiche donne l’adresse, le téléphone et la date de la dernière vérification.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous choisissez un secteur, ou vous tapez un métier.</li>' +
        '<li>Vous voyez une liste, par ordre alphabétique, puis vous ouvrez une fiche.</li>' +
        '<li>Si vous préférez voir les offres publiées, ouvrez la rubrique « Employeurs qui publient leurs offres ».</li>' +
        '<li>Vous téléphonez, vous vous présentez ou vous envoyez votre CV avec une courte lettre. Rien n’est enregistré ailleurs que sur votre appareil.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette page ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Elle ne recopie <strong>pas les offres d’emploi</strong> : elles changent trop vite. Elle vous indique les pages où les employeurs les publient eux-mêmes (rubrique « Employeurs qui publient leurs offres »), pour que vous les consultiez vous-même.</li>' +
        '<li>Elle ne classe pas les employeurs, ne recommande personne et ne garantit pas qu’un employeur recrute.</li>' +
        '<li>Elle ne pose <strong>aucun diagnostic sur vous</strong>.</li>' +
        '</ul>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Préparer votre CV et votre lettre dans « Me préparer à candidater ».</li>' +
        '<li>Retrouver à qui vous adresser pour d’autres besoins (logement, déplacements, démarches) dans « Qui fait quoi ».</li>' +
        '</ul>') +
      _introBlocEncart('&#128197;', 'Les listes ne sont pas complètes : elles grandissent petit à petit, un secteur à la fois.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('employeurs_intro_affichee'); }
}

// TACHE (retour Denis, 2026-08-31) : page de PRESENTATION de la fonction
// "Comparer mes pistes" (aide a la decision d'orientation). Module
// construit : modules/comparer-pistes/index.js (route 'comparer-pistes').
// Maquettes : docs/MAQUETTE_INTRO_AIDE_DECISION.html (presentation) +
// docs/MAQUETTE_COMPARER_PISTES_FLUX_2026-08-31.html (flux). Spec :
// docs/CHANTIER_AIDE_DECISION_ORIENTATION.md.
// Decision Denis (§2.1) : ce n'est pas un module autonome mais une
// FONCTION transversale (fiche metier / "Vous hesitez encore ?" /
// recherche) ; la tuile Boite a outils est provisoire, a re-placer lors
// de la refonte de l'accueil.
// Principe directeur : APP n'est pas un comparateur, elle aide a comprendre
// les enjeux derriere chaque piste. Jamais de score, de classement, de
// "gagnant", de "metier d'avenir/qui disparait", de "metier choisi".
function pageIntroAideDecision() {
  var cpDetour = (typeof _comparerDetourPresentation !== 'undefined' && _comparerDetourPresentation);
  // Reprise : MEME forme que « Reprendre mon CV » (consigne 258, 12/11/2026) : bloc sur la presentation, « Reprendre » dans la barre du bas, « Recommencer » dans le bloc.
  var cpEnCours = !cpDetour && (typeof comparerTravailEnCours === 'function') && comparerTravailEnCours();
  var config = {
    temps: 'pistes',   // repère de temps (data/tempsModules.js, consigne 606)
    carteRetour: 'orientation',
    detour: cpDetour,
    syntheseHTML: cpEnCours ? _introBlocReprise('Vous avez une comparaison en cours dans cette partie.', 'btnComparerRepriseContinuer', 'btnComparerRepriseRecommencer', 'Reprendre') : '',
    actionsSynthese: cpEnCours ? [{ id: 'btnComparerRepriseContinuer', action: comparerRepriseContinuer }, { id: 'btnComparerRepriseRecommencer', action: comparerConfirmerRecommencer }] : [],
    ctaMasque: cpEnCours,
    detourLogo: 'bi-signpost-split',
    detourBoutonId: 'btnComparerRevenirModuleHaut',
    detourCtaId: 'btnComparerRevenirModuleBas',
    onRevenir: (typeof comparerRevenirDeLaPresentation === 'function') ? comparerRevenirDeLaPresentation : null,
    onRevenirExpr: 'comparerRevenirDeLaPresentation()',
    titre: '<i class="bi bi-signpost-split"></i> Comparer mes pistes',
    sousTitre: 'Vous hésitez entre deux ou trois pistes ? Cette comparaison vous aide à mieux comprendre ce que chacune implique, pour décider vous-même.',
    video: 'pistes',
    ctaId: 'btnAideDecisionCommencer',
    ctaLabel: 'Comparer mes pistes &#8594;',
    etapes: (typeof COMPARER_NAV_ETAPES !== 'undefined') ? COMPARER_NAV_ETAPES : null,
    onCta: function () {
      // Aucune comparaison commencee : on demarre (les pistes deja mises de cote sont gardees). Une comparaison commencee passe par « Reprendre » du bloc de la presentation (syntheseHTML ci-dessus).
      if (typeof ouvrirComparerPistes === 'function') { ouvrirComparerPistes(); }
      if (typeof naviguerVers === 'function') { naviguerVers('comparer-pistes'); }
    },
    blocsHTML:
      _introBlocAccroche('<strong>Cette comparaison ne désigne pas une « meilleure » option.</strong> Il n’y a pas de note, pas de gagnant : chaque piste est présentée de la même façon, pour vous aider à voir ce qui est en jeu et les choix que chaque chemin demande.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-0">Mettre côte à côte deux ou trois pistes (métiers, formations, projets, parcours, domaines) et, pour chacune, mieux comprendre : ce qu’elle demande, ce qu’elle ouvre, ce qu’elle ferme, et les décisions à prendre en chemin. Les informations utiles (durée, conditions de travail, financement, évolutions, marché) servent à éclairer ces enjeux, jamais à départager les pistes à votre place.</p>') +
      _introBlocSection('&#128203; Ce qui va se passer',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Vous ajoutez 2 ou 3 pistes : en racontant ce qui vous fait hésiter, en les nommant, ou en collant un texte utile. Vous pouvez mélanger ces façons.</li>' +
        '<li>Si vous venez d’une fiche métier ou d’une recherche, les métiers que vous aviez mis de côté sont déjà là : vous les complétez, vous en ajoutez ou vous en retirez.</li>' +
        '<li>Pour chaque piste, une fiche avec la même structure : les activités, les conditions de travail, ce que cette piste implique, ce qui demande une vérification aujourd’hui, et des questions à vous poser.</li>' +
        '<li>L’application choisit seule la façon de regarder vos pistes (côte à côte, ou dans le temps si vous comparez des situations) et vous pouvez la corriger.</li>' +
        '<li>Les informations qui changent souvent (rémunération, financement de la formation, tension du marché, évolutions récentes du secteur) sont regroupées dans un encadré « À vérifier avant votre décision », toujours avec leur date et leur source.</li>' +
        '<li>Pour ces informations récentes, l’application prépare des textes que vous passez à un assistant en ligne (recherche web activée), puis vous rapportez ses réponses ici.</li>' +
        '<li>À la fin, une zone libre « Ce que vous retenez » et « Ce dont j’aimerais parler avec la personne qui m’accompagne ».</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Ce que cette partie ne fait pas',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Ce n’est pas un comparateur de métiers : elle ne dit jamais lequel est le meilleur.</li>' +
        '<li>Pas de note, pas de score, pas de classement, aucune ligne « total ».</li>' +
        '<li>Elle ne décide pas à votre place. Elle n’enregistre jamais un « métier choisi », seulement, si vous le souhaitez, « une piste que je souhaite approfondir ».</li>' +
        '<li>Elle ne parle jamais de « métier d’avenir » ni de « métier qui disparaît » : seulement de tendances observées récemment, datées et sourcées.</li>' +
        '</ul>') +
      _introBlocSection('&#128099; Des repères, pas une décision à votre place',
        '<p class="mb-0">Le résultat vous donne de quoi réfléchir et de quoi préparer un échange. La décision se construit avec votre conseiller, en tenant compte de votre situation, de vos contraintes et de vos priorités.</p>') +
      _introBlocSection('&#9999;&#65039; Ce que vous pourrez faire ensuite',
        '<ul class="mb-0" style="padding-left:1.25rem;">' +
        '<li>Garder une piste que vous souhaitez approfondir (jamais présentée comme un choix définitif).</li>' +
        '<li>Repartir avec vos questions et vos points de vigilance, à copier pour un rendez-vous avec un conseiller.</li>' +
        '<li>Refaire la comparaison avec d’autres pistes, ou pour un autre département.</li>' +
        '</ul>') +
      _introBlocSection('<i class="bi bi-bookmark-star"></i> Mes Repères',
        '<p class="mb-0">Si une piste ou une question vous semble importante pour la suite, vous pourrez la garder dans Mes Repères, votre espace personnel de notes.</p>') +
      _introBlocSection('&#128172; Comment ça se passe concrètement',
        '<p class="mb-0">Les informations viennent de ce qu’un assistant en ligne rapporte à partir de sources officielles : l’application prépare les textes à copier, vous les passez à l’assistant, vous rapportez ses réponses. Chaque information est affichée avec sa source et sa date. Si une réponse n’a pas l’air fiable, l’application vous le signale. Vous êtes guidé à chaque étape.</p>') +
      _introBlocEncart('&#128197;', 'Les informations sur la rémunération, le financement ou le marché du travail changent régulièrement : elles sont toujours accompagnées de leur source et de leur date, jamais présentées comme des vérités permanentes.')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('aide_decision_intro_affichee'); }
}

/* Export CommonJS protege -- tests/secteursMetiers.test.js,
   tests/reformulerCvLogique.test.js (Node). Sans effet en navigateur
   (module non defini). Les fonctions _reformulerCv* exportees ici sont la
   logique PURE (aucun DOM) du parcours "Reformuler et presenter mon CV" :
   parseur de la reponse assistant, structuration best-effort en dossier.
   _reformulerCvRenduCorpsProposition n'est pas exportee : elle appelle
   echapperAttribut(), qui vit dans js/app.js et depend du DOM. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { tachesDuTexte: tachesDuTexte, offresDuMetier: offresDuMetier, fichesExercees: fichesExercees,
    communeDepuisDetection: communeDepuisDetection,
    texteDepuisHtmlWord: texteDepuisHtmlWord, texteDepuisItemsPdf: texteDepuisItemsPdf,
    recollerCourriels: recollerCourriels,
    inverserZonesFoncees: inverserZonesFoncees,
    baseMetiers: baseMetiers,
    facteurInformation: facteurInformation,
    competencesProches: competencesProches,
    correspondCompetence: correspondCompetence,
    brutPropreFiche: _brutPropre,
    nbElementsProfil: nbElementsProfil,
    baseMetiersDetaillees: baseMetiersDetaillees,
    comparerMetiersParScore: comparerMetiersParScore,
    rechercherMetiers: rechercherMetiers,
    matiereAbsente: matiereAbsente,
    animauxJamaisMontres: animauxJamaisMontres,
    matieresPrecises: matieresPrecises,
    metiersProposes: metiersProposes, rechercherMetiersDebutants: rechercherMetiersDebutants,
    metiersProchesOfficiels: metiersProchesOfficiels,
    raisonsDuMetier: raisonsDuMetier,
    intituleCourant: intituleCourant,
    INTITULES_COURANTS: INTITULES_COURANTS,
    degreDeProposition: degreDeProposition,
    niveauAccesMetier: niveauAccesMetier,
    niveauPersonneDepuisFormations: niveauPersonneDepuisFormations,
    niveauConnuDepuisFormations: niveauConnuDepuisFormations,
    experienceDepuisPostes: experienceDepuisPostes,
    ficheParCodeRome: ficheParCodeRome,
    metierParNom: metierParNom,
    unSeulParProfession: unSeulParProfession,
    reporterAnciensNoms: reporterAnciensNoms,
    enregistrerCodeRomeIntitule: enregistrerCodeRomeIntitule,
    ficheDeIntituleChoisi: ficheDeIntituleChoisi,
    SECTEURS_APP: SECTEURS_APP,
    normaliserTexte: normaliserTexte,
    motsCles: motsCles,
    correspond: correspond,
    METIERS_SAISONNIER_ALIMENTAIRE: METIERS_SAISONNIER_ALIMENTAIRE,
    METIERS_QUI_RECRUTENT_GENERALEMENT: METIERS_QUI_RECRUTENT_GENERALEMENT,
    _reformulerCvParserReponse: _reformulerCvParserReponse,
    _reformulerCvNettoyerStruct: _reformulerCvNettoyerStruct,
    _reformulerCvSeparerExperiencesPersonnelles: _reformulerCvSeparerExperiencesPersonnelles,
    _reformulerCvResumeChangements: _reformulerCvResumeChangements,
    _reformulerCvTexteFinalProposition: _reformulerCvTexteFinalProposition,
    _reformulerCvFusionnerExperiences: _reformulerCvFusionnerExperiences,
    _reformulerCvFusionnerFormations: _reformulerCvFusionnerFormations,
    _reformulerCvFusionnerListeTextes: _reformulerCvFusionnerListeTextes,
    detecterCoordonneesSensibles: detecterCoordonneesSensibles,
    detecterIdentifiants: detecterIdentifiants,
    nomsDeLaPersonneDans: nomsDeLaPersonneDans, retirerDetection: retirerDetection,
    fusionnerLecturesOCR: fusionnerLecturesOCR,
    extraireIdentiteCapteeDepuisTexte: extraireIdentiteCapteeDepuisTexte,
    emailDepuisTexteSansArobase: emailDepuisTexteSansArobase, detecterCoordonneesSensibles: detecterCoordonneesSensibles,
    remplacerPrecisionDansListes: remplacerPrecisionDansListes,
    pointsCertificationsDouteuses: pointsCertificationsDouteuses,
    pointsIncoherencesImport: pointsIncoherencesImport,
    PRECISION_RETIRER: PRECISION_RETIRER,
    pointsQualitesAbsentesDuCV: pointsQualitesAbsentesDuCV,
    _reformulerCvTitreExperiencePerso: _reformulerCvTitreExperiencePerso,
    // Regles « un CV n'existe que s'il est valide » (2026-09-29), testees dans
    // tests/panneauCandidaturePartage.test.js.
    appliquerVerrouBlocs: appliquerVerrouBlocs,
    htmlPastillesPoints: htmlPastillesPoints
  };
}
