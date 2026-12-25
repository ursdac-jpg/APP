/* data/loisirsMetiers.js : les métiers proposés pour un loisir pratiqué régulièrement depuis plusieurs années (consigne 1086, 25/12/2026). Tenu à la main, à relire avec Denis.
   Clés = les loisirs du catalogue (CATALOGUE_LOISIRS, js/app.js) ; valeurs = noms de fiches. Une liste vide est voulue : mieux vaut ne rien proposer. Jamais un métier sans lien direct.
   Contrôlé par tests/groupesMetiers.test.js. */
var LOISIRS_METIERS = {
  'Football': ['Éducateur sportif', 'Animateur de loisirs sportifs'], 'Rugby': ['Éducateur sportif', 'Animateur de loisirs sportifs'],
  'Tennis': ['Éducateur sportif', 'Animateur de loisirs sportifs'], 'Natation': ['Maître-nageur sauveteur', 'Éducateur sportif'],
  'Course à pied': ['Éducateur sportif', 'Animateur de loisirs sportifs'], 'Cyclisme': ['Mécanicien cycles', 'Animateur mobilité à vélo'],
  'Musculation / Fitness': ['Moniteur de fitness', 'Éducateur sportif'], 'Arts martiaux': ['Éducateur sportif', 'Animateur de loisirs sportifs'],
  'Danse': ['Danseur', 'Animateur de loisirs sportifs'], 'Randonnée': ['Accompagnateur nature', 'Accompagnateur en moyenne montagne'],
  'Escalade': ['Opérateur cordiste', 'Moniteur de sport nature'], 'Sports mécaniques': ['Mécanicien motocycles', 'Mécanicien automobile'],
  'Sports nautiques': ['Agent de maintenance nautique', 'Préparateur de bateau', 'Moniteur de sport nature'],
  'Dessin': ['Dessinateur-illustrateur', 'Graphiste'], 'Peinture': ['Artiste peintre', 'Décorateur d\'objets d\'art'],
  'Photographie': ['Photographe', 'Technicien de laboratoire photographique'], 'Couture': ['Couturier', 'Retoucheur'],
  'Tricot': [], 'Bricolage': ['Agent de maintenance des bâtiments'], 'Menuiserie': ['Menuisier', 'Ébéniste'],
  'Sculpture': ['Sculpteur', 'Tailleur de pierre'], 'Décoration': ['Décorateur d\'intérieur'], 'Objets faits main': ['Céramiste', 'Maroquinier', 'Bijoutier'],
  'Lecture': [], 'Écriture': ['Concepteur rédacteur', 'Écrivain public'], 'Musique': ['Musicien', 'Luthier'], 'Chant': ['Chanteur'],
  'Théâtre': ['Comédien', 'Régisseur de scène'], 'Cinéma': [], 'Jeux de société': [], 'Langues étrangères': ['Guide-interprète', 'Traducteur'],
  'Informatique': ['Technicien de maintenance en informatique', 'Conseiller support technique informatique'],
  'Programmation': ['Développeur informatique', 'Développeur web'], 'Jeux vidéo': [], 'Création de site Internet': ['Développeur web', 'Webmaster', 'Web designer'],
  'Montage vidéo': ['Monteur vidéo'], 'Création graphique': ['Graphiste'], 'Impression 3D': ['Prototypiste en mécanique'], 'Robotique': [],
  'Jardinage': ['Ouvrier paysagiste / Jardinier', 'Vendeur conseil en jardinerie'], 'Potager': ['Maraîcher', 'Ouvrier horticole'],
  'Observation de la nature': ['Garde nature', 'Éducateur nature environnement'], 'Pêche': ['Guide-accompagnateur de pêche', 'Marin-pêcheur'],
  'Chasse': [], 'Camping': [], 'Cuisine': ['Cuisinier', 'Employé polyvalent de restauration'],
  'Pâtisserie': ['Pâtissier'], 'Voyage': [], 'Collection': [], 'Animaux': ['Agent animalier', 'Toiletteur animalier', 'Gardien d\'animaux']
};
if (typeof module !== 'undefined' && module.exports) { module.exports = { LOISIRS_METIERS: LOISIRS_METIERS }; }
