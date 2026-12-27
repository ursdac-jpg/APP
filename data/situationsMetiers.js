/* Situations concrètes du travail, proposées après le questionnaire et après « Partir de vos envies » (consigne 1104, maquette
   docs/MAQUETTE_SITUATIONS_CONCRETES_2026-12-25.html). Chaque ligne : [identifiant d'une compétence officielle partagée entre métiers
   (data/competencesRome.js), thème, phrase simple]. Les phrases sont écrites à la main, à partir de ces compétences : à relire.
   UNE seule liste, lue par l'application, les tests et le générateur de la maquette. */
var SITUATIONS_METIERS = [
  [261, 'machines', 'Chercher pourquoi une machine est en panne'], [263, 'machines', 'Réparer une machine ou une installation'],
  [254, 'machines', 'Entretenir une machine pour qu’elle ne tombe pas en panne'], [246, 'machines', 'Monter et démonter des pièces'],
  [181, 'machines', 'Installer une machine et la régler'], [217, 'machines', 'Faire tourner une machine qui travaille le métal ou le plastique'],
  [242, 'batiment', 'Poser et fixer une fenêtre, une cloison ou un équipement'], [245, 'batiment', 'Brancher des réseaux : eau, électricité, chauffage'],
  [248, 'batiment', 'Monter un mur, couler du béton'], [244, 'batiment', 'Faire les finitions d’un bâtiment : peinture, revêtements'],
  [233, 'nature', 'Entretenir des espaces verts'], [222, 'nature', 'Cultiver et récolter'], [232, 'nature', 'Travailler dans la nature ou en forêt'], [86, 'nature', 'Prendre soin d’animaux'],
  [229, 'cuisine', 'Préparer des plats'], [230, 'cuisine', 'Faire du pain ou des pâtisseries'], [226, 'cuisine', 'Inventer des recettes'],
  [265, 'proprete', 'Nettoyer un lieu et le garder propre'], [377, 'proprete', 'Trier et évacuer des déchets'],
  [296, 'stock', 'Ranger et compter des marchandises en stock'], [299, 'stock', 'Charger et décharger des produits'], [300, 'stock', 'Emballer des produits'],
  [302, 'conduite', 'Conduire un engin, comme un chariot élévateur'], [311, 'conduite', 'Conduire un véhicule sur la route'], [317, 'conduite', 'Transporter des passagers'], [313, 'conduite', 'Livrer des colis ou des marchandises'],
  [293, 'precision', 'Vérifier qu’un produit est sans défaut'], [185, 'precision', 'Mesurer, doser et ajuster avec précision'], [201, 'precision', 'Soigner les finitions d’un objet'],
  [195, 'precision', 'Façonner un objet de ses mains'], [202, 'precision', 'Assembler des pièces'],
  [154, 'technique', 'Lire des plans et des documents techniques'], [156, 'technique', 'Dessiner un plan'], [135, 'technique', 'Prélever des échantillons et les analyser'], [137, 'technique', 'Mener des recherches pour trouver des réponses'],
  [146, 'informatique', 'Créer un logiciel ou une application'], [142, 'informatique', 'Installer et surveiller des ordinateurs'],
  [100, 'art', 'Créer des images et des affiches'], [93, 'art', 'Écrire des textes'], [116, 'art', 'Filmer et photographier'], [108, 'art', 'Monter un spectacle'],
  [4, 'personnes', 'Animer des loisirs pour un groupe'], [5, 'personnes', 'Animer des activités sportives'], [2, 'personnes', 'S’occuper d’enfants'],
  [60, 'soin', 'Aider une personne dans ses gestes de tous les jours : toilette, repas, lever'], [78, 'soin', 'Donner des soins'], [62, 'soin', 'Faire des soins de beauté'], [79, 'soin', 'Faire les gestes de premiers secours'],
  [42, 'conseil', 'Écouter et conseiller une personne'], [45, 'conseil', 'Apprendre quelque chose à d’autres'],
  [388, 'commerce', 'Accueillir et renseigner le public'], [397, 'commerce', 'Vendre des produits ou des services'], [391, 'commerce', 'Conseiller un client'], [327, 'commerce', 'Tenir une caisse'],
  [160, 'bureau', 'Saisir et mettre à jour des dossiers à l’ordinateur'], [318, 'bureau', 'Faire des démarches et des papiers'], [322, 'bureau', 'Organiser un planning'], [340, 'bureau', 'Tenir des comptes'],
  [13, 'organisation', 'Organiser le travail d’une équipe'], [95, 'organisation', 'Organiser un évènement'],
  [368, 'securite', 'Surveiller les entrées et les sorties d’un lieu'], [268, 'securite', 'Surveiller un lieu ou une installation'], [371, 'securite', 'Faire respecter l’ordre et la sécurité']
];

if (typeof module !== 'undefined' && module.exports) { module.exports = { SITUATIONS_METIERS: SITUATIONS_METIERS }; }
