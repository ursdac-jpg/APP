/* ============================================================
   data/motsTaches.js
   ------------------------------------------------------------
   Relie les mots que l'on écrit sur un CV (« Encaisser les achats », « Mise en rayon ») aux tâches officielles des métiers
   (phrases de data/competencesRome.js, France Travail). Beaucoup de fiches sont courtes : sans ce lien, une caissière qui écrit
   « encaisser » n'était pas reconnue par la fiche « Hôte de caisse » (consigne 1089, 25/12/2026).

   Format : { 'phrase de la tâche officielle, à la lettre' : ['formulation de CV', ...] }. Une formulation est reconnue quand elle figure,
   en mots entiers, dans ce que la personne a écrit. Principe « une donnée absente plutôt qu'une donnée erronée » : en cas de doute, rien.
   Après tout ajout : node scripts/importRome/genererTaches.js (tests/tachesMetiers.test.js le vérifie).
   Source unique de la comparaison : data/metiers.js. Jamais de tiret long, accents partout.
   ============================================================ */

var MOTS_TACHES = {
  // ---- Commerce, accueil ----
  'Tenir une caisse': ['encaisser', 'encaissement', 'encaissements', 'tenue de caisse', 'tenir la caisse', 'tenir une caisse', 'passage en caisse', 'rendre la monnaie', 'rendu de monnaie', 'gestion de caisse', 'caisse'],
  'Accueillir, orienter et renseigner le public': ['accueil', 'accueillir', 'renseigner', 'orienter le public', 'orienter les clients'],
  'Répondre aux attentes d\'un client': ['relation client', 'relation clientèle', 'service client', 'sens du client', 'conseil client', 'conseiller les clients', 'servir les clients'],
  'Conseiller dans une relation commerciale': ['conseil de vente', 'conseil client', 'conseiller les clients', 'vente conseil'],
  'Vendre ou louer des produits ou des services': ['vente', 'vendre', 'vendeur', 'vendeuse'],
  'Traiter les réclamations et les litiges': ['réclamations', 'réclamation', 'litiges', 'service après vente'],
  'Organiser et aménager un espace de vente': ['mise en rayon', 'mise en rayons', 'remplissage des rayons', 'réassort', 'facing', 'merchandising', 'vitrine'],
  'Trier et ranger des produits': ['mise en rayon', 'mise en rayons', 'rangement des produits', 'ranger les produits', 'rangement', 'tri des produits'],
  'Gérer les stocks': ['stock', 'stocks', 'gestion des stocks', 'inventaire', 'inventaires'],
  'Réceptionner des produits et vérifier une livraison': ['réception des marchandises', 'réception de marchandises', 'réceptionner', 'contrôle des livraisons'],

  // ---- Entrepôt, transport ----
  'Organiser le traitement des commandes': ['préparation de commandes', 'préparer les commandes', 'préparer des commandes', 'picking'],
  'Charger, décharger et déplacer des produits': ['chargement', 'déchargement', 'charger', 'décharger', 'manutention', 'port de charges'],
  'Conditionner des produits': ['conditionnement', 'emballage', 'emballer', 'conditionner', 'filmer les palettes'],
  'Conduire un engin de manutention ou de chantier': ['chariot', 'chariot élévateur', 'cariste', 'caces', 'transpalette', 'gerbeur', 'engins de chantier'],
  'Conduire un véhicule sur la route': ['conduite de véhicule', 'conduite d\'un véhicule', 'conduite poids lourd', 'permis poids lourd', 'fimo', 'chauffeur', 'conduite de car', 'conduite de bus'],
  'Effectuer une livraison': ['livraison', 'livraisons', 'livrer'],
  'Transporter des passagers': ['transport de personnes', 'transport de passagers', 'transport scolaire', 'transport de voyageurs'],

  // ---- Propreté, hôtellerie, restauration ----
  'Nettoyer et entretenir un lieu ou un local': ['nettoyage', 'nettoyer', 'entretien des locaux', 'entretien du linge et des locaux', 'ménage', 'désinfection', 'désinfecter', 'bionettoyage', 'entretien des sols'],
  'Nettoyer et entretenir du matériel': ['plonge', 'nettoyage du matériel', 'entretien du matériel', 'entretien de la vaisselle', 'vaisselle'],
  'Préparer des plats': ['cuisine', 'cuisiner', 'préparation des repas', 'préparer les repas', 'préparation de repas', 'préparation des plats', 'préparation des entrées', 'dressage des assiettes', 'épluchage'],
  'Préparer des boissons': ['préparation des boissons', 'préparation de boissons', 'cocktails', 'service au bar'],
  'Préparer du pain, des pâtisseries, des viennoiseries et du chocolat': ['pâtisserie', 'boulangerie', 'viennoiserie', 'pétrissage', 'cuisson du pain'],
  'Respecter les règles de qualité, d\'hygiène, de sécurité et d\'environnement': ['règles d\'hygiène', 'normes d\'hygiène', 'haccp', 'hygiène alimentaire'],

  // ---- Soin, enfance, aide à la personne ----
  'Aider la personne dans les gestes de la vie quotidienne': ['toilette', 'aide à la toilette', 'aide aux repas', 'aide à la prise des repas', 'aide à l\'habillage', 'habillage', 'change', 'aide à domicile', 'gestes de la vie quotidienne', 'gestes du quotidien', 'garde d\'enfants', 'garde d\'enfant'],
  'Faire des soins du corps et d\'esthétique': ['soins d\'hygiène', 'soins de confort', 'soins de nursing', 'soins esthétiques', 'manucure', 'épilation', 'maquillage'],
  'Conseiller et accompagner une personne': ['accompagnement des personnes', 'accompagnement de la personne', 'accompagner les personnes', 'accompagnement des familles'],
  'Aider une personne à gagner en autonomie': ['autonomie des personnes', 'maintien de l\'autonomie', 'aide à l\'autonomie'],
  'Surveiller l\'état de santé d\'une personne': ['surveillance des constantes', 'prise de constantes', 'surveillance des patients', 'surveillance des résidents', 'prise de tension'],
  'Accompagner le développement d\'un enfant': ['éveil', 'éveil des enfants', 'garde d\'enfants', 'garde d\'enfant', 'soins aux enfants', 'accompagnement des enfants'],
  'Encadrer un enfant ou un groupe d\'enfants': ['encadrement d\'enfants', 'encadrer des enfants', 'surveillance des enfants', 'surveillance de cantine', 'garde d\'enfants', 'garderie'],
  'Imaginer des animations': ['animation', 'animations', 'activités manuelles', 'jeux'],

  // ---- Bâtiment ----
  'Faire de la maçonnerie': ['maçonnerie', 'monter des murs', 'montage de murs', 'parpaings', 'briques', 'enduit', 'couler une dalle', 'chape'],
  'Couler et mouler des matières': ['couler une dalle', 'coulage de dalle', 'coulage du béton', 'béton', 'coffrage'],
  'Faire des terrassements et des fondations': ['terrassement', 'fondations', 'tranchées'],
  'Réaliser les travaux de finition d\'un bâtiment': ['peinture', 'enduit', 'pose de papier peint', 'finitions'],
  'Peindre des surfaces': ['peinture', 'peindre'],
  'Poser des revêtements': ['carrelage', 'pose de carrelage', 'faïence', 'parquet', 'revêtements de sol', 'pose de sols'],
  'Faire de la menuiserie': ['menuiserie', 'pose de fenêtres', 'pose de portes'],
  'Poser de l\'isolation': ['isolation', 'isolant'],
  'Raccorder un réseau (eau, électricité, chauffage...)': ['plomberie', 'raccordement', 'électricité', 'câblage', 'chauffage', 'sanitaires'],
  'Comprendre des documents et des données techniques': ['lecture de plans', 'lecture de plan', 'lire un plan', 'lecture de schémas', 'plans techniques'],

  // ---- Espaces verts, agriculture ----
  'Entretenir un espace vert': ['tonte', 'taille des haies', 'désherbage', 'espaces verts', 'jardinage', 'débroussaillage', 'élagage'],
  'Cultiver et récolter': ['récolte', 'cueillette', 'vendanges', 'semis', 'plantation', 'maraîchage'],
  'S\'occuper d\'un élevage': ['élevage', 'traite', 'soins aux animaux', 'alimentation des animaux'],

  // ---- Bureau ----
  'Faire des démarches administratives': ['démarches administratives', 'courriers', 'saisie de documents', 'gestion administrative', 'secrétariat', 'classement', 'agenda', 'standard téléphonique'],
  'Mettre à jour un dossier ou une base de données': ['saisie de données', 'saisie informatique', 'saisie de documents', 'mise à jour des dossiers', 'base de données'],
  'Gérer une base de documents': ['classement', 'archivage', 'classer'],
  'Faire de la comptabilité': ['comptabilité', 'saisie comptable', 'écritures comptables', 'rapprochement bancaire'],
  'Suivre les commandes et la facturation': ['facturation', 'factures', 'devis', 'suivi des commandes'],
  'Gérer un planning': ['planning', 'plannings', 'prise de rendez vous', 'prise de rendez-vous', 'gestion d\'agenda'],
  'Faire des tâches de gestion du personnel': ['dossiers du personnel', 'gestion du personnel', 'contrats de travail'],

  // ---- Technique, industrie, sécurité ----
  'Faire une opération de maintenance': ['maintenance', 'dépannage'],
  'Trouver l\'origine d\'une panne': ['dépannage', 'diagnostic de panne', 'recherche de panne', 'diagnostic des pannes'],
  'Réparer un équipement, une machine ou une installation': ['réparation', 'réparer', 'dépannage'],
  'Monter, assembler et démonter': ['montage', 'assemblage', 'démontage', 'assembler'],
  'Contrôler la qualité d\'un produit': ['contrôle qualité', 'contrôle des pièces', 'vérification des pièces', 'contrôle visuel'],
  'Protéger des personnes et des biens': ['gardiennage', 'sécurité des personnes et des biens', 'ronde', 'rondes', 'vidéosurveillance', 'sûreté'],
  'Contrôler l\'accès et la circulation des personnes': ['contrôle d\'accès', 'contrôle des accès', 'filtrage des entrées'],
  'Évacuer et trier des déchets': ['tri des déchets', 'collecte des déchets', 'ramassage des déchets', 'déchetterie']
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOTS_TACHES: MOTS_TACHES };
}
