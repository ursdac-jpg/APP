/* ============================================================
   data/comprendreMetiersTextes.js : textes du module « Explorer les métiers »
   ------------------------------------------------------------
   Créé le 17/11/2026 (phase 1 du plan de clôture), validé par Denis le 17/11/2026.
   Trois jeux de textes, sans aucune logique :

   1. TEXTES_LETTRES_RIASEC : les six lettres expliquées en mots simples
      (d'après le modèle de Holland, jamais un portrait de la personne).
      Source : docs/MAQUETTE_COMPRENDRE_LES_METIERS_V2_2026-11-16.html.
   2. SIGLES_METIERS : les sigles de métiers qui n'apparaissent dans aucun nom
      de fiche, avec leur signification et la ou les fiches correspondantes.
      Les sigles déjà écrits dans le nom d'une fiche (ASH, AES, ADVF, CIP...)
      n'ont rien à faire ici : la recherche les trouve seule.
      Source : docs/CATALOGUE_SIGLES_ET_EXPLICATIONS_2026-11-17.md.
   3. EXPLICATIONS_CHOIX_METIERS : une phrase pour chacune des 15 familles de
      choix de l'entrée « Par actions » (clé = libellé exact de la catégorie
      dans les catalogues de choix, vérifié par tests).

   Aucune dépendance. Charge avant js/app.js.
   ============================================================ */

var TEXTES_LETTRES_RIASEC = {
  R: { court: 'le concret, les outils, le plein air',
    bref: 'Vous aimez le concret : des outils, des machines, du terrain, un résultat que l’on voit.',
    attire: 'Réparer, construire, conduire, travailler dehors, bouger, utiliser son corps.',
    forts: 'Sens pratique, habileté des mains, patience, constance, fiabilité.',
    attention: 'Dire ce que vous faites et ce que vous attendez des autres, suivre les nouveautés techniques, accepter de ne pas tout faire seul.',
    univers: 'Ateliers, chantiers, extérieur, exploitations, entrepôts. Des consignes claires et des résultats mesurables.',
    metiers: 'Mécanicien, électricien, conducteur, jardinier, menuisier, cariste.' },
  I: { court: 'comprendre, chercher, analyser',
    bref: 'Vous aimez comprendre, chercher et analyser avant de décider.',
    attire: 'Résoudre des problèmes, lire, expérimenter, comprendre pourquoi les choses fonctionnent.',
    forts: 'Curiosité, esprit critique, méthode, indépendance d’esprit, précision.',
    attention: 'Passer de l’analyse à l’action, partager ses idées avec les autres, accepter qu’une réponse parfaite n’existe pas toujours.',
    univers: 'Laboratoires, santé, informatique, études. Du temps pour réfléchir et de l’autonomie.',
    metiers: 'Technicien de laboratoire, infirmier, développeur informatique, géomètre, analyste.' },
  A: { court: 'créer, imaginer, s’exprimer',
    bref: 'Vous aimez créer, imaginer et vous exprimer à votre façon.',
    attire: 'Dessiner, écrire, composer, décorer, inventer de nouvelles façons de faire.',
    forts: 'Imagination, sensibilité, originalité, ouverture d’esprit.',
    attention: 'Tenir les délais, s’organiser, supporter un cadre fixé par d’autres, faire connaître son travail.',
    univers: 'Ateliers, studios, scènes, agences. Des projets variés, avec de la liberté.',
    metiers: 'Décorateur, graphiste, photographe, coiffeur, musicien, fleuriste.' },
  S: { court: 'aider, écouter, enseigner',
    bref: 'Vous aimez aider, écouter, expliquer et travailler avec les autres.',
    attire: 'Accompagner, soigner, enseigner, animer un groupe, rendre service.',
    forts: 'Écoute, patience, bienveillance, sens de l’équipe.',
    attention: 'Garder du temps pour vous, savoir dire non, ne pas porter tous les soucis des autres.',
    univers: 'Santé, éducation, social, accueil, animation. Du contact humain et du travail d’équipe.',
    metiers: 'Aide-soignant, éducateur, animateur, enseignant, conseiller en insertion.' },
  E: { court: 'convaincre, mener, décider',
    bref: 'Vous aimez convaincre, mener et relever des défis.',
    attire: 'Vendre, négocier, diriger une équipe, lancer des projets, prendre des responsabilités.',
    forts: 'Énergie, confiance, aisance à parler, goût d’entreprendre.',
    attention: 'Prendre le temps d’écouter et de soigner les détails, accepter de ne pas tout décider seul, mesurer les risques.',
    univers: 'Commerce, vente, gestion d’équipe, création d’entreprise. Des objectifs et un rythme soutenu.',
    metiers: 'Vendeur, commercial, chef d’équipe, responsable de magasin, agent immobilier.' },
  C: { court: 'organiser, classer, suivre des règles',
    bref: 'Vous aimez l’ordre, la méthode et le travail soigné.',
    attire: 'Classer, organiser, vérifier, suivre des procédures, tenir des comptes.',
    forts: 'Fiabilité, précision, sens de l’organisation, ponctualité.',
    attention: 'S’adapter quand les règles changent, prendre des initiatives, demander de l’aide plutôt que d’attendre des consignes.',
    univers: 'Bureaux, administrations, banques, gestion. Des consignes claires.',
    metiers: 'Assistant administratif, comptable, gestionnaire de paie, secrétaire, agent d’accueil.' }
};

// Sigles absents des noms de fiches. `fiches` : noms exacts des fiches (vérifiés par tests).
// Deux lettres (AS, ES, ME, AP, PE) : la recherche ne les reconnaît que si c'est tout ce que la personne a tapé.
var SIGLES_METIERS = [
  { sigle: 'AS', signification: 'Aide-soignant ou aide-soignante', fiches: ['Aide-soignant'] },
  { sigle: 'AMP', signification: 'Aide médico-psychologique (métier regroupé avec d’autres dans « accompagnant éducatif et social » depuis 2016)', fiches: ['Accompagnant éducatif et social (AES)'] },
  { sigle: 'VRP', signification: 'Voyageur, représentant, placier : commercial qui se déplace chez les clients', fiches: ['Représentant en biens et en services auprès des entreprises', 'Commercial itinérant en entreprise de commerce de gros'] },
  { sigle: 'EJE', signification: 'Éducateur ou éducatrice de jeunes enfants', fiches: ['Éducateur de jeunes enfants'] },
  { sigle: 'ES', signification: 'Éducateur ou éducatrice spécialisé', fiches: ['Éducateur spécialisé'] },
  { sigle: 'ME', signification: 'Moniteur éducateur ou monitrice éducatrice', fiches: ['Moniteur éducateur'] },
  { sigle: 'ETS', signification: 'Éducateur ou éducatrice technique spécialisé', fiches: ['Éducateur technique spécialisé'] },
  { sigle: 'AP', signification: 'Auxiliaire de puériculture', fiches: ['Auxiliaire de puériculture'] },
  { sigle: 'IDE', signification: 'Infirmier ou infirmière diplômé d’État', fiches: ['Infirmier'] },
  { sigle: 'ASS', signification: 'Assistant ou assistante de service social', fiches: ['Assistant de service social'] },
  { sigle: 'AMA', signification: 'Assistant maternel ou assistante maternelle', fiches: ['Assistant maternel'] },
  { sigle: 'AED', signification: 'Assistant ou assistante d’éducation (surveillance et aide dans un établissement scolaire)', fiches: ['Assistant pédagogique en milieu scolaire'] },
  { sigle: 'CPE', signification: 'Conseiller ou conseillère principal d’éducation', fiches: ['Conseiller principal d’éducation'] },
  { sigle: 'CIP', signification: 'Conseiller ou conseillère en insertion professionnelle', fiches: ['Conseiller en insertion professionnelle'] },
  { sigle: 'PE', signification: 'Professeur ou professeure des écoles', fiches: ['Professeur des écoles'] }
];

// Des mots de tous les jours que le répertoire officiel ne relie pas au métier attendu : lus par la recherche de « Chercher un métier »,
// dans cet ordre (23/12/2026 : « auxiliaire de vie » et « aide à domicile » ne menaient pas à l'aide aux personnes).
var NOMS_COURANTS_METIERS = [
  { nom: 'Auxiliaire de vie', fiches: ['Assistant de vie dépendance', 'Accompagnant éducatif et social (AES)', 'Employé de ménage à domicile'] },
  { nom: 'Aide à domicile', fiches: ['Assistant de vie dépendance', 'Accompagnant éducatif et social (AES)', 'Employé de ménage à domicile'] },
  { nom: 'Femme de ménage', fiches: ['Employé de ménage à domicile', "Agent d'entretien"] },
  { nom: 'Homme de ménage', fiches: ['Employé de ménage à domicile', "Agent d'entretien"] },
  { nom: 'Cantinière', fiches: ['Employé de restauration collective'] },
  { nom: 'Cantinier', fiches: ['Employé de restauration collective'] },
  { nom: 'Dame de cantine', fiches: ['Employé de restauration collective'] }
];

// Des phrases de tous les jours (« garder des enfants », « travailler dehors ») : les mots reconnus, puis les métiers, dans l’ordre montré.
// Écrits sans accents ni majuscules, comme la recherche les compare. Principe : un mot absent plutôt qu’un métier sans rapport.
var MOTS_DE_TOUS_LES_JOURS = [
  { mots: ['enfant', 'enfants', 'bebe', 'bebes', 'petite enfance'], fiches: ['Garde d\'enfants à domicile', 'Agent territorial spécialisé des écoles maternelles (ATSEM)', 'Assistant maternel', 'Auxiliaire de puériculture', 'Animateur de séjour de vacances', 'Accompagnant d\'élèves en situation de handicap (AESH)'] },
  { mots: ['personnes agees', 'personne agee', 'anciens', 'seniors', 'vieux', 'aines'], fiches: ['Assistant de vie dépendance', 'Accompagnant éducatif et social (AES)', 'Assistant de vie aux familles (ADVF)', 'Agent de service hospitalier (ASH)', 'Aide-soignant'] },
  { mots: ['aider', 'les gens', 'social'], fiches: ['Assistant de vie aux familles (ADVF)', 'Accompagnant éducatif et social (AES)', 'Agent de service hospitalier (ASH)', 'Aide-soignant', 'Médiateur social', 'Moniteur éducateur'] },
  { mots: ['soigner', 'soins', 'malade', 'malades', 'sante', 'hopital'], fiches: ['Aide-soignant', 'Agent de service hospitalier (ASH)', 'Infirmier', 'Auxiliaire de puériculture', 'Ambulancier'] },
  { mots: ['handicap', 'handicapes', 'handicapees'], fiches: ['Accompagnant éducatif et social (AES)', 'Accompagnant d\'élèves en situation de handicap (AESH)', 'Moniteur éducateur', 'Conducteur accompagnateur de personnes à mobilité réduite'] },
  { mots: ['animal', 'animaux', 'chien', 'chiens', 'chat', 'chats', 'cheval', 'chevaux'], fiches: ['Agent animalier', 'Auxiliaire vétérinaire', 'Agent équestre / Palefrenier', 'Toiletteur animalier', 'Aide d\'élevage agricole', 'Vétérinaire'] },
  { mots: ['dehors', 'exterieur', 'plein air', 'nature'], fiches: ['Ouvrier paysagiste / Jardinier', 'Agent d\'entretien des espaces verts', 'Manœuvre / Aide de chantier', 'Facteur', 'Agent de collecte des déchets', 'Maraîcher'] },
  { mots: ['plantes', 'plante', 'jardin', 'jardinage', 'fleurs', 'legumes'], fiches: ['Ouvrier paysagiste / Jardinier', 'Ouvrier horticole', 'Maraîcher', 'Fleuriste', 'Vendeur conseil en jardinerie'] },
  { mots: ['cuisine', 'cuisiner', 'repas', 'manger'], fiches: ['Cuisinier', 'Commis de cuisine', 'Employé polyvalent de restauration', 'Employé de restauration collective', 'Cuisinier de collectivité'] },
  { mots: ['menage', 'nettoyer', 'nettoyage', 'proprete', 'laver', 'linge', 'repassage', 'repasser'], fiches: ['Agent d\'entretien', 'Employé de ménage à domicile', 'Agent de nettoyage industriel', 'Employé de blanchisserie industrielle'] },
  { mots: ['conduire', 'conduite', 'camion', 'camions', 'voiture', 'volant', 'rouler'], fiches: ['Chauffeur-livreur', 'Chauffeur routier', 'Conducteur de transport en commun', 'Ambulancier', 'Auxiliaire ambulancier', 'Conducteur de taxi'] },
  { mots: ['livrer', 'livraison', 'livraisons', 'colis'], fiches: ['Chauffeur-livreur', 'Facteur', 'Livreur à vélo'] },
  { mots: ['vendre', 'vente', 'magasin', 'boutique', 'commerce'], fiches: ['Vendeur en alimentation', 'Vendeur en prêt-à-porter', 'Hôte de caisse', 'Employé libre-service', 'Vendeur en équipement de la maison'] },
  { mots: ['accueil', 'accueillir', 'renseigner'], fiches: ['Agent d\'accueil', 'Hôte de caisse', 'Réceptionniste en hôtellerie', 'Agent d\'accueil touristique'] },
  { mots: ['bureau', 'papiers', 'dossiers', 'administratif', 'secretariat'], fiches: ['Assistant administratif', 'Secrétaire médicale', 'Opérateur de saisie', 'Aide-comptable', 'Agent d\'accueil'] },
  { mots: ['ordinateur', 'ordinateurs', 'informatique'], fiches: ['Technicien de maintenance en informatique', 'Conseiller support technique informatique', 'Technicien réseau informatique', 'Développeur web', 'Opérateur de saisie'] },
  { mots: ['reparer', 'reparation', 'mecanique', 'moteur', 'moteurs', 'bricoler', 'bricolage'], fiches: ['Mécanicien automobile', 'Agent de maintenance des bâtiments', 'Technicien de maintenance en appareils électroménagers', 'Mécanicien cycles'] },
  { mots: ['construire', 'batiment', 'chantier', 'maconnerie'], fiches: ['Maçon', 'Manœuvre / Aide de chantier', 'Peintre en bâtiment', 'Plombier', 'Électricien', 'Carreleur', 'Couvreur'] },
  { mots: ['gateau','gateaux','patisserie','pain'], fiches: ['Pâtissier', 'Boulanger', 'Chocolatier'] },
  { mots: ['poubelles','poubelle','dechets','ordures'], fiches: ['Agent de collecte des déchets', 'Agent de propreté urbaine'] },
  { mots: ['bois'], fiches: ['Menuisier', 'Menuisier poseur'] },
  { mots: ['peindre', 'peinture'], fiches: ['Peintre en bâtiment', 'Peintre industriel', 'Carrossier-peintre automobile'] },
  { mots: ['electricite'], fiches: ['Électricien', 'Électricien de maintenance'] },
  { mots: ['coudre', 'couture', 'vetements'], fiches: ['Couturier', 'Couturier industriel', 'Retoucheur', 'Vendeur en prêt-à-porter'] },
  { mots: ['coiffure', 'cheveux'], fiches: ['Coiffeur', 'Barbier'] },
  { mots: ['beaute', 'maquillage', 'ongles'], fiches: ['Esthéticienne', 'Vendeur en parfumerie', 'Coiffeur'] },
  { mots: ['securite', 'surveiller', 'surveillance'], fiches: ['Agent de sécurité', 'Gardien d\'immeuble', 'Surveillant en milieu scolaire'] },
  { mots: ['sport', 'sports'], fiches: ['Éducateur sportif', 'Animateur de loisirs sportifs', 'Vendeur d\'articles de sport et loisirs'] },
  { mots: ['musique', 'chanter', 'chant', 'guitare', 'piano'], fiches: ['Professeur de musique'] },
  { mots: ['dessin', 'dessiner'], fiches: ['Graphiste', 'Dessinateur-illustrateur', 'Dessinateur-projeteur en électricité-électronique'] },
  { mots: ['relation client', 'clients', 'clientele', 'le public'], fiches: ['Agent d\'accueil', 'Hôte de caisse', 'Vendeur en prêt-à-porter', 'Serveur en restauration', 'Réceptionniste en hôtellerie'] },
  { mots: ['travail manuel', 'manuel', 'mes mains'], fiches: ['Manœuvre / Aide de chantier', 'Ouvrier paysagiste / Jardinier', 'Agent de conditionnement', 'Maçon', 'Peintre en bâtiment', 'Cuisinier'] },
  { mots: ['chiffres', 'compter', 'calcul'], fiches: ['Aide-comptable', 'Comptable', 'Hôte de caisse', 'Opérateur de saisie'] }
];

// Une phrase par famille de choix de l'entrée « Par actions ». Clé = libellé de la catégorie dans les catalogues.
var EXPLICATIONS_CHOIX_METIERS = {
  'Personnes': 'Les personnes avec qui vous aimeriez être en contact dans votre travail : un public, des collègues, des personnes à accompagner.',
  'Matériels': 'Ce que vous aimeriez manipuler, utiliser ou préparer : des outils, des machines, des documents, des aliments, des matériaux.',
  'Animaux': 'Les animaux ou le vivant dont vous aimeriez vous occuper.',
  'Organisation, gestion, administration': 'Mettre de l’ordre, planifier, suivre des chiffres ou des dossiers, coordonner une équipe ou un projet.',
  'Relationnel': 'Être en contact avec les gens : conseiller, accueillir, soigner, former, vendre.',
  'Fabriquer et construire': 'Faire ou assembler quelque chose de ses mains : construire, monter, installer.',
  'Cuisiner et servir': 'Préparer des repas ou des boissons, puis les servir.',
  'Réparer et entretenir': 'Remettre en état, entretenir, nettoyer, s’occuper des plantes ou de l’environnement.',
  'Transport et logistique': 'Déplacer, conduire, livrer, préparer des commandes, manutentionner.',
  'Surveiller, manipuler, programmer': 'Veiller à la sécurité, réagir vite, tester, manipuler des produits, programmer.',
  'Création et conception': 'Imaginer, dessiner, rédiger, concevoir quelque chose de nouveau.',
  'En intérieur': 'Dans un lieu fermé : bureau, atelier, magasin, établissement de santé, cuisine, école…',
  'À domicile': 'Chez des particuliers ou chez vous.',
  'En extérieur': 'Dehors ou sur un lieu de plein air : chantier, champs, espaces verts, salles de spectacle ou de sport.',
  'En déplacement': 'Sur la route, dans les gares, les aéroports, les ports ou les entrepôts.'
};

if (typeof window !== 'undefined') {
  window.TEXTES_LETTRES_RIASEC = TEXTES_LETTRES_RIASEC;
  window.SIGLES_METIERS = SIGLES_METIERS;
  window.NOMS_COURANTS_METIERS = NOMS_COURANTS_METIERS;
  window.MOTS_DE_TOUS_LES_JOURS = MOTS_DE_TOUS_LES_JOURS;
  window.EXPLICATIONS_CHOIX_METIERS = EXPLICATIONS_CHOIX_METIERS;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TEXTES_LETTRES_RIASEC: TEXTES_LETTRES_RIASEC,
    SIGLES_METIERS: SIGLES_METIERS,
    NOMS_COURANTS_METIERS: NOMS_COURANTS_METIERS,
    EXPLICATIONS_CHOIX_METIERS: EXPLICATIONS_CHOIX_METIERS
  };
}
