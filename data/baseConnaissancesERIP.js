/* ============================================================
   data/baseConnaissancesERIP.js
   ------------------------------------------------------------
   TACHE 33A : objet federateur "Base de connaissances ERIP".

   Ne copie AUCUNE donnee : chaque propriete reference directement
   un tableau/objet deja existant (baseMetiers, les 4 catalogues).
   "competences" est complete par app.js (categorieCompetence vit dans
   data/competences.js depuis le 2026-09-16, charge avant ce fichier,
   mais l'assignation reste faite par app.js -- voir js/app.js).

   Evolutivite : pour ajouter une nouvelle source de connaissances
   (formations, certifications, logiciels...), ajouter une propriete
   ici et une entree correspondante dans rechercherBaseConnaissances().
   ============================================================ */

var BASE_CONNAISSANCES_ERIP = {
  metiers: baseMetiers,
  actionsProfessionnelles: CATALOGUE_ACTIONS_PRO,
  environnementsProfessionnels: CATALOGUE_PERSONNES_MATERIELS_LIEUX,
  environnementsTravail: CATALOGUE_ENVIRONNEMENTS_TRAVAIL,
  // TACHE 33A : 'competences' (categorieCompetence) et 'certifications'
  // (CATALOGUE_CERTIFICATIONS) sont assignees par app.js (voir js/app.js,
  // BASE_CONNAISSANCES_ERIP.competences = categorieCompetence).
  competences: null,
  certifications: null
};

// Aplati tous les items d'un catalogue groupe ({categorie, icone, items:[...]})
// en un tableau plat d'items.
function aplatirCatalogue(catalogue) {
  var tous = [];
  (catalogue || []).forEach(function (groupe) {
    (groupe.items || []).forEach(function (item) { tous.push(item); });
  });
  return tous;
}

// TACHE (chantier "Reorganisation de la page d'accueil", Bloc 4, 2026-08-31
// -- docs/CHANTIER_ACCUEIL_DECISIONS_2026-08-31.md) : la recherche de
// l'accueil trouve aussi les outils/modules de l'application par leur nom
// ou un synonyme. `cible` est interprete par ouvrirCibleRechercheApp()
// (js/app.js) : 'carte:<id>' ouvre un panneau, 'route:<route>' navigue,
// 'fn:<cle>' appelle le point d'entree du module.
var MODULES_RECHERCHABLES = [
  { titre: 'Créer un nouveau CV', desc: 'L’assistant construit votre CV avec vous, pas à pas.',
    motsCles: ['cv', 'creer un cv', 'nouveau cv', 'faire un cv', 'curriculum', 'curriculum vitae', 'mon cv'], cible: 'carte:mesdocuments' },
  // Mini CV au format A5 (consigne 1011, 20/12/2026) : un choix de format de la page « La mise en page », pas un parcours à part.
  { titre: 'Un mini CV au format A5', desc: 'Une demi-feuille à donner sur un salon de l’emploi : dans « Mes documents », à la mise en page de votre CV, choisissez A5.',
    motsCles: ['mini cv', 'cv a5', 'a5', 'format a5', 'petit cv', 'demi page', 'demi feuille', 'salon de l emploi', 'forum de l emploi', 'job dating', 'carte de visite'], cible: 'carte:mesdocuments' },
  // Lot 7 du panneau des expériences (16/11/2026) : choisir ses missions et ses compétences pour son CV (étape « Vos informations » puis « Vos missions et compétences »).
  { titre: 'Choisir mes missions et mes compétences pour mon CV', desc: 'Dans « Créer un nouveau CV » : ajoutez chaque expérience, choisissez le métier, puis cochez les missions et les compétences que vous avez vraiment, sans rien écrire.',
    motsCles: ['mes missions', 'choisir mes missions', 'missions de mon metier', 'missions de mon poste', 'missions et competences', 'mes missions et competences', 'ajouter une experience', 'ajouter une experience professionnelle', 'mes experiences', 'experiences professionnelles', 'que mettre dans mon cv', 'quoi ecrire dans mon cv', 'mettre en premier mes missions', 'mettre en avant mes missions', 'ordre de mes missions', 'missions les plus importantes', 'ce que je faisais au travail'], cible: 'carte:mesdocuments' },
  // Consigne 1108 (26/12/2026) : le bloc « Ce que vous ne voulez plus » est dans « Votre profil », atteint par un parcours de « Mes documents ».
  { titre: 'Dire ce que vous ne voulez plus dans un métier', desc: 'Dans « Votre profil », sous les métiers proposés : touchez ce que vous ne voulez plus (nuit, week-end, port de charges…). Ces métiers sont mis à part, sans être supprimés.',
    motsCles: ['ne veux plus', 'ne voulez plus', 'ne peux plus', 'je ne veux plus faire', 'eviter un metier', 'pas de travail de nuit', 'pas le week end', 'sans port de charges', 'ne plus porter', 'mal au dos', 'horaires decales', 'refuser un metier'], cible: 'carte:mesdocuments' },
  // TACHE (chantier « Reformuler et presenter mon CV », etape 7, 2026-09-07) :
  // 4e parcours de « Mes documents ». cible 'carte:mesdocuments' comme les
  // autres parcours CV -> la personne clique ensuite la tuile (qui remet
  // l'etat a zero proprement).
  // F9 (25/10/2026) : une seule tuile « Reprendre mon CV » pour les parcours « Mettre a jour » et « Reformuler » ; le CV se depose une fois, puis on choisit la voie.
  { titre: 'Introduction', desc: 'Une présentation de l’application en quelques mots et en images : à quoi elle sert, comment ça se passe, des exemples.',
    motsCles: ['introduction', 'presentation', 'presenter l application', 'a quoi sert l application', 'a quoi ca sert', 'decouvrir l application', 'comment ca marche', 'comment ca se passe', 'nouveau ici', 'premiere fois', 'visite', 'bienvenue', 'mode d emploi'], cible: 'route:introduction', ouvertSi: 'INTRO_OUVERTE' },
  { titre: 'Diaporama de présentation', desc: 'Présenter l’application devant un groupe : un diaporama, une idée par écran, avec de grandes images, en plein écran.',
    motsCles: ['diaporama', 'diapositives', 'presenter en diaporama', 'presentation orale', 'presenter devant un groupe', 'projeter', 'videoprojecteur', 'plein ecran', 'slides', 'presentation de l application'], cible: 'route:introduction-diaporama', ouvertSi: 'INTRO_OUVERTE' },
  { titre: 'Vidéo de présentation', desc: 'Regarder l’application en quelques minutes : une vidéo avec la voix et les sous-titres, et son texte écrit.',
    motsCles: ['video', 'vidéo', 'video de presentation', 'regarder', 'film', 'sous-titres', 'presentation de l application', 'decouvrir l application'], cible: 'route:introduction-video', ouvertSi: 'INTRO_OUVERTE' },
  { titre: 'Nouveautés', desc: 'Ce qui a été ajouté à l’application, du plus récent au plus ancien.',
    motsCles: ['nouveautes', 'nouveaute', 'quoi de neuf', 'ce qui change', 'dernieres nouveautes', 'mises a jour', 'ajouts', 'historique des nouveautes', 'filtrer les nouveautes', 'deja vu', 'ce que je n ai pas encore vu', 'tout remettre a neuf'], cible: 'fn:nouveautes-appli' },
  // Aide sur cette page (ampoule, 05/12/2026) : le mot « aide » seul n'est PAS un mot-cle (une recherche « aide soignant » ne doit pas la faire remonter) ; la requete « aide » la trouve quand meme, car elle est contenue dans « besoin d aide ».
  { titre: 'Aide sur cette page', desc: 'Un film, des explications et une visite pas à pas de la page où vous êtes. L’ampoule, en haut à gauche, ouvre la même aide.',
    motsCles: ['aide sur cette page', 'besoin d aide', 'ampoule', 'je suis perdu', 'je suis perdue', 'je suis bloque', 'je suis bloquee', 'je ne sais pas quoi faire', 'visite guidee', 'visite de la page', 'comment utiliser cette page', 'a quoi sert cette page', 'ou j en suis'], cible: 'fn:aide' },
  { titre: 'Droits et règles : ce qui change', desc: 'Les fiches nouvelles ou mises à jour et les changements dans les règles (emploi, formation, aides, droits), à filtrer par date et par cadre, avec une recherche.',
    motsCles: ['droits et regles', 'ce qui change dans les regles', 'changements recents', 'changements dans les regles', 'nouvelles regles', 'changement de loi', 'changements legislatifs', 'nouveautes legislatives', 'reforme', 'ce qui a change recemment', 'actualite des droits', 'a venir', 'nouvelles fiches', 'fiches mises a jour', 'filtrer par cadre', 'chercher un changement'], cible: 'fn:nouveautes-regles' },
  { titre: 'Chiffres : ce qui bouge', desc: 'Les chiffres qui viennent de changer ou qui vont changer (chômage, inflation, prix de l’énergie et des aliments, Smic, offres d’emploi, métiers qui recrutent), pour la Dordogne, la Haute-Vienne, la Nouvelle-Aquitaine ou la France, avec leur source.',
    motsCles: ['chiffres', 'ce qui bouge', 'chiffres qui changent', 'nouveaux chiffres', 'derniers chiffres', 'inflation', 'taux de chomage', 'smic', 'offres d emploi', 'metiers qui recrutent', 'chiffres de mon departement', 'dordogne', 'haute-vienne', 'nouvelle-aquitaine', 'prochaine publication', 'chiffres a venir', 'hausse des prix', 'vie chere', 'prix de l energie', 'prix du gazole', 'prix de l essence', 'prix du gaz', 'prix de l electricite', 'prix du fioul', 'prix des aliments', 'prix des courses'], cible: 'fn:nouveautes-chiffres' },
  { titre: 'Problèmes corrigés', desc: 'Les problèmes signalés ou repérés, et ce qui a été corrigé. Merci aux personnes qui nous signalent un problème.',
    motsCles: ['problemes corriges', 'bugs corriges', 'dysfonctionnement', 'dysfonctionnements', 'ce qui a ete corrige', 'corrections', 'signalements', 'probleme signale', 'erreur corrigee', 'panne', 'ca ne marchait pas'], cible: 'fn:nouveautes-corriges' },
  { titre: 'Délais à ne pas rater (Nouveautés)', desc: 'Le temps qu’il vous reste pour agir sans perdre un droit, et les dates à ne pas manquer.',
    motsCles: ['delais a ne pas rater', 'delai', 'delais', 'date limite', 'combien de temps', 'avant quelle date', 'nouveaux delais', 'pour ne rien rater', 'trop tard'], cible: 'fn:nouveautes-delais' },
  { titre: 'Alertes arnaques (Nouveautés)', desc: 'Les pièges du moment : faux messages, faux appels, fausses offres, et quoi faire si c’est déjà arrivé.',
    motsCles: ['alertes arnaques', 'arnaque', 'arnaques', 'escroquerie', 'faux sms', 'faux message', 'faux appel', 'faux conseiller', 'nouvelles arnaques'], cible: 'fn:nouveautes-arnaques' },
  { titre: 'Reprendre mon CV', desc: 'Vous avez déjà un CV : déposez-le une seule fois, puis complétez-le, reformulez-le (avec l’assistant), ou refaites-le vous-même dans un de nos modèles (sans assistant).',
    motsCles: ['reprendre mon cv', 'mettre a jour mon cv', 'mise a jour cv', 'completer mon cv', 'j ai deja un cv', 'deposer mon cv', 'modifier mon cv', 'corriger mon cv', 'cv existant', 'refaire mon cv moi meme', 'mettre mon cv en page', 'mon cv dans un modele', 'sans assistant', 'garder mes mots', 'ne rien changer a mon cv'], cible: 'carte:mesdocuments' },
  { titre: 'Le reformuler et le présenter (Reprendre mon CV)', desc: 'Un CV déjà complet, remis au bon niveau de langage et de vocabulaire pour le poste visé, sans en changer le fond.',
    motsCles: ['reformuler mon cv', 'presenter mon cv', 'mettre en forme mon cv', 'remettre mon cv au propre', 'rendre mon cv presentable', 'cv mal presente', 'cv pas assez professionnel', 'ameliorer la formulation de mon cv', 'meilleure formulation cv', 'vocabulaire de mon cv', 'reformulation cv'], cible: 'carte:mesdocuments' },
  { titre: 'Le refaire moi-même (Reprendre mon CV)', desc: 'Sans assistant : vous classez et vous vérifiez les informations de votre CV, puis vous choisissez un de nos modèles. Rien n’est reformulé.',
    motsCles: ['refaire mon cv moi meme', 'le refaire moi meme dans un modele', 'mon cv dans un modele', 'mettre mon cv en page', 'cv sans assistant', 'sans assistant', 'garder mes mots', 'ne rien changer a mon cv', 'changer la mise en page de mon cv', 'classer mon cv'], cible: 'route:cv-sans-assistant-intro' },
  { titre: 'Candidature express', desc: 'La façon la plus rapide de candidater : avec votre propre assistant en ligne, vous obtenez votre CV dans un modèle et, si vous le voulez, une lettre de motivation à nombre de caractères. Votre CV et l’offre d’emploi visée sont indispensables. Vous décidez du contenu, l’application s’occupe de la forme.',
    motsCles: ['candidature express', 'candidature rapide', 'lettre de motivation', 'motivation', 'lettre pour un formulaire', 'lettre avec nombre de caracteres', 'lettre a nombre de caracteres', 'directement aux modeles', 'aller directement aux modeles de cv', 'acces direct aux modeles', 'je sais utiliser un assistant', 'mon assistant en ligne', 'mon propre assistant', 'utiliser mon assistant', 'mon assistant me connait', 'donner mon cv a mon assistant', 'donner mon cv a un assistant', 'fichier de mon assistant', 'coller la reponse de mon assistant', 'cv a ma facon', 'lettre de recommandation', 'lettres de recommandation', 'recommandation', 'offre d emploi', 'deposer mes documents', 'cv et lettre'], cible: 'route:cv-mon-assistant-intro' },
  { titre: 'Ma lettre de motivation', desc: 'Écrire une lettre de motivation avec un assistant, phrase par phrase.',
    motsCles: ['lettre', 'lettre de motivation', 'motivation', 'co-construire ma lettre', 'ecrire ma lettre de motivation', 'ecrire ma lettre avec l assistant'], cible: 'route:co-lettre' },
  { titre: 'M’entraîner à l’entretien', desc: 'S’entraîner aux questions d’un entretien, à l’écrit ou à l’oral.',
    motsCles: ['entretien', 'entretien d embauche', 'preparer un entretien', 'preparation entretien', 'oral', 'm entrainer a un entretien'], cible: 'route:prepa-entretien' },
  { titre: 'À partir de mon récit', desc: 'Partir de ce que vous avez vécu pour en tirer un CV.',
    motsCles: ['a partir de mon recit', 'mon recit', 'recit', 'raconter mon parcours', 'decouverte'], cible: 'route:decouverte-intro' },
  { titre: 'Découvrir mes compétences', desc: 'Voir ce que vos documents montrent déjà que vous savez faire, avec la phrase qui le prouve.',
    motsCles: ['decouvrir mes competences', 'mes competences', 'competences', 'valoriser mes competences', 'valoriser', 'savoir-faire', 'savoir faire', 'savoir-etre', 'savoir etre', 'ce que je sais faire', 'dire mes competences'], cible: 'route:mes-competences-intro', ouvertSi: 'MESCOMP_OUVERT' },
  { titre: 'Analyser ma candidature', desc: 'Un assistant repère ce qui mérite d’être renforcé dans votre CV.',
    motsCles: ['analyser ma candidature', 'bilan', 'bilan de candidature', 'analyse cv', 'analyser mon cv'], cible: 'fn:bilan' },
  { titre: 'Cohérence de mon dossier', desc: 'Vérifier que CV, lettre et entretien racontent la même histoire.',
    motsCles: ['coherence', 'coherence de mon dossier', 'coherence transversale'], cible: 'fn:coherence' },
  { titre: 'Mes Repères', desc: 'Garder les réflexions utiles de votre parcours.',
    motsCles: ['reperes', 'mes reperes', 'garder une reflexion', 'ancre', 'journal de parcours'], cible: 'fn:reperes' },
  { titre: 'Mon Carnet', desc: 'Noter librement ce qui vous passe par la tête.',
    motsCles: ['carnet', 'mon carnet', 'notes', 'bloc-notes', 'bloc notes', 'prendre des notes'], cible: 'fn:carnet' },
  { titre: 'Lexique', desc: 'Les mots du monde du travail, expliqués simplement. Dans chaque partie, le bouton « Mots de cette page » donne les mots de la page qui sont expliqués ici.',
    motsCles: ['lexique', 'dictionnaire', 'definition', 'definitions', 'vocabulaire', 'mot', 'signification', 'mots de cette page', 'mots de la page', 'mot que je ne comprends pas', 'mots difficiles', 'expliquer un mot'], cible: 'fn:lexique' },
  { titre: 'ATS', desc: 'Comparer le vocabulaire de votre CV à celui d’un métier.',
    motsCles: ['ats', 'mots cles', 'tri automatique', 'logiciel de recrutement', 'robot recruteur'], cible: 'route:ats-intro' },
  { titre: 'Un regard sur mon CV', desc: 'Anticiper le regard d’un recruteur sur votre dossier.',
    motsCles: ['un regard sur mon cv', 'regard sur mon cv', 'regard recruteur', 'recruteur', 'point de vue recruteur'], cible: 'route:regard-recruteur-intro' },
  { titre: 'Les aides', desc: 'Toutes les aides au même endroit : argent, logement, santé, famille, permis. Pour qui, combien, où s’adresser.',
    motsCles: ['les aides', 'aides', 'aide', 'aide financiere', 'aides financieres', 'guide des aides', 'toutes les aides', 'a quoi ai je droit', 'mes droits', 'coup de pouce', 'difficultes d argent',
      'rsa', 'revenu de solidarite active', 'prime d activite', 'apl', 'aides au logement', 'aide au logement', 'aide au permis', 'aah', 'allocation', 'allocations', 'complementaire sante solidaire', 'minimum vieillesse', 'cheque energie', 'garantie visale', 'loca pass', 'aide alimentaire', 'restos du coeur', 'secours populaire', 'secours catholique', 'bourse', 'cantine', 'pension alimentaire', 'decrire ma situation', 'j ai d autres questions', 'cumul des aides', 'cumuler des aides', 'aides compatibles', 'compatibilite des aides'], cible: 'route:les-aides-intro' },
  { titre: 'Comprendre le cadre', desc: 'Comprendre le cadre : les repères sur vos droits, aides et démarches (emploi, budget, logement, formation, mobilité, garde d’enfant, justice…), organisés par rayon.',
    motsCles: ['se tenir informe', 'comprendre le cadre', 'actualites', 'actualite', 'informe', 's informer', 'nouveautes', 'veille',
      'mes droits', 'droits', 'aides', 'aide', 'demarches', 'demarche', 'dispositifs', 'dispositif', 'reglementation', 'reglement', 'la loi'], cible: 'route:se-tenir-informe-intro' },
  // Les modules et les tuiles qui ne ressortaient pas par leur nom (12/12/2026). « Qui fait quoi » et les employeurs suivent l'ouverture du module (mtOuvert).
  { titre: 'Comprendre les chiffres', desc: 'Les chiffres de l’emploi et de la formation près de chez vous, expliqués simplement.',
    motsCles: ['comprendre les chiffres', 'les chiffres', 'statistiques'], cible: 'route:comprendre-les-chiffres-intro' },
  { titre: 'Qui fait quoi', desc: 'À qui vous adresser près de chez vous pour l’emploi, la formation, les aides et les démarches.',
    motsCles: ['qui fait quoi', 'a qui m adresser', 'a qui s adresser', 'annuaire local', 'structures pres de chez moi'], cible: 'route:mon-territoire-intro', ouvertSi: 'mtOuvert' },
  { titre: 'Employeurs près de chez moi', desc: 'Trouver où envoyer votre candidature : des employeurs de votre département, par secteur.',
    motsCles: ['employeurs pres de chez moi', 'employeurs', 'trouver un employeur', 'ou postuler', 'ou envoyer ma candidature', 'entreprises qui recrutent', 'candidature spontanee'], cible: 'route:employeurs-intro', ouvertSi: 'mtOuvert' },
  { titre: 'Lettre et entretien en version rapide', desc: 'Dans « Mes documents » : une lettre de motivation et une préparation d’entretien d’embauche, sans le parcours complet.',
    motsCles: ['lettre et entretien en version rapide', 'version rapide', 'lettre rapide', 'entretien rapide', 'lettre de motivation', 'motivation', 'mail de candidature'], cible: 'carte:mesdocuments' },
  { titre: 'Comparer mes pistes', desc: 'Mettre 2 ou 3 pistes côte à côte, ou dans le temps, pour mieux comprendre ce que chacune implique.',
    motsCles: ['comparer mes pistes', 'comparer deux metiers', 'comparer des formations', 'orientation', 'aide a la decision', 'hesiter', 'hesitation', 'hesite entre deux metiers', 'choisir un metier', 'quel metier', 's orienter', 'reconversion'], cible: 'route:aide-decision-intro' },
  // Module « Un CV, plusieurs métiers » : `ouvertSi` = nom d'une variable globale qui doit etre vraie pour que ce resultat apparaisse
  // (le module n'est ouvert au public que lorsque son parcours est complet, voir UCPM_OUVERT, modules/un-cv-plusieurs-metiers/logique.js).
  { titre: 'Un CV, plusieurs métiers', desc: 'Un seul CV de départ, plusieurs métiers visés : un CV, une phrase d’accroche et une lettre de motivation pour chaque métier, puis une préparation à l’entretien d’embauche par métier.',
    motsCles: ['un cv plusieurs metiers', 'plusieurs cv', 'plusieurs metiers', 'plusieurs lettres', 'cv par metier', 'un cv par metier', 'adapter mon cv', 'adapter mon cv a un metier', 'plusieurs metiers vises', 'lettres de motivation', 'accroche', 'retravailler ma lettre', 'preparation entretien par metier', 'questions entretien d embauche', 'questions delicates entretien', 'trou dans mon cv entretien', 'feuille de preparation entretien'], cible: 'route:un-cv-plusieurs-metiers-intro', ouvertSi: 'UCPM_OUVERT' },
  // Module « Explorer les métiers » : ouvert au public depuis le 19/11/2026 (`ouvertSi` = fonction cmvOuvert, modules/comprendre-les-metiers/index.js).
  { titre: 'Explorer les métiers', desc: 'Chercher un métier par son nom, un autre nom ou un sigle, découvrir des métiers d’après ce que vous aimez faire, répondre à un questionnaire de préférences, voir ce que les employeurs de votre département veulent embaucher, puis rassembler vos résultats et votre parcours dans une synthèse lue par l’assistant en ligne.',
    motsCles: ['explorer les metiers', 'comprendre les metiers', 'situations concretes', 'une journee en bref', 'decouvrir des metiers', 'chercher un metier', 'rechercher un metier', 'fiche metier', 'fiche d un metier', 'sigle', 'sigles', 'secteur', 'secteurs', 'ce que j aime faire', 'riasec', 'holland', 'questionnaire de preferences', 'preferences de metier', 'questionnaire d interets', 'interets professionnels', 'mes preferences', 'quels metiers me correspondent', 'competences d un metier', 'conditions de travail d un metier', 'metiers proches', 'metiers du meme secteur', 'chercher des offres', 'offres d emploi pour un metier', 'savoir faire', 'savoir etre', 'a partir de mes competences', 'emplois en demande', 'metiers qui recrutent', 'ou ca recrute', 'qui recrute pres de chez moi', 'ce que les employeurs veulent embaucher', 'metiers saisonniers', 'emploi saisonnier', 'turnover', 'metiers en tension', 'enquete besoins en main d oeuvre', 'projets de recrutement', 'ma synthese', 'synthese de mes resultats', 'rassembler mes resultats', 'retenir un metier', 'metier retenu', 'ma lecture', 'lecture de mes resultats', 'pistes de metiers', 'interpreter ma synthese', 'imprimer ma synthese', 'mon parcours', 'mon parcours professionnel', 'metiers que j ai exerces', 'metiers deja exerces', 'mes experiences', 'ce que j ai deja fait', 'competences deja pratiquees', 'competences transferables', 'competences transversales', 'competences a acquerir', 'autre experience', 'ajouter mon parcours', 'formation que je suis pret a faire', 'metiers que je suis pret a preparer', 'valider mon projet', 'valider un projet', 'immersion', 'immersion facilitee', 'immersion professionnelle', 'ambassadeurs metiers', 'rencontrer un professionnel', 'essayer un metier', 'stage d observation'], cible: 'route:comprendre-les-metiers-intro', ouvertSi: 'cmvOuvert' },
  // Consigne 1111 (26/12/2026) : la fiche « Au quotidien » d'un métier, atteinte depuis « Explorer les métiers ».
  { titre: 'La journée, le salaire et les offres d’un métier', desc: 'Dans « Explorer les métiers », cherchez un métier puis ouvrez sa fiche : ce qu’on y fait chaque jour, le salaire, les offres d’emploi et une enquête métier à imprimer.',
    motsCles: ['au quotidien', 'quotidien d un metier', 'journee type', 'que fait on dans ce metier', 'salaire d un metier', 'combien gagne', 'horaires d un metier', 'offres d un metier', 'enquete metier', 'questions a poser a un professionnel', 'metier reglemente'], cible: 'route:comprendre-les-metiers-intro', ouvertSi: 'cmvOuvert' },
  // Espace « Ce qui compte pour moi » : fermé au public tant que Denis n'a pas fait ses essais (`ouvertSi` = fonction cqcpmOuvert, modules/ce-qui-compte/index.js).
  { titre: 'Ce qui compte pour moi', desc: 'Huit cartes pour mettre des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail et sur ce que vous avez vécu. Ni test, ni note : seulement vos propres mots, que vous gardez ou non.',
    motsCles: ['ce qui compte pour moi', 'ce qui compte', 'mes valeurs', 'valeurs au travail', 'ce qui est important pour moi', 'mes envies', 'mes envies de travail', 'si rien ne m arretait', 'ceux qui m inspirent', 'une personne qui m inspire', 'ma journee ideale', 'journee ideale de travail', 'comment je veux travailler', 'mes conditions de travail', 'ce que je veux dans un travail', 'travailler seul ou en equipe', 'salaire minimum dont j ai besoin', 'mon energie', 'mes experiences cote ressenti', 'ce que j ai aime dans un emploi', 'ce qui m a aide', 'ce qui m a aide quand c etait difficile', 'mon prochain petit pas', 'petit pas', 'ce dont j aimerais parler', 'mettre des mots', 'mieux me connaitre', 'dire ce qui compte pour moi', 'parler de moi a mon conseiller', 'preparer un rendez vous avec mon conseiller', 'ce que j ai garde', 'ce qui revient dans mes cartes', 'papier de fin', 'mon papier', 'joindre mon papier a explorer les metiers', 'lecture de mes cartes'], cible: 'route:ce-qui-compte-intro', ouvertSi: 'cqcpmOuvert' },
  // « Mon plan » : page partagée par « Ce qui compte pour moi » et « Ma synthèse », fermée au public tant que Denis n'a pas essayé la demande (`ouvertSi` = fonction mplOuvert, modules/mon-plan/index.js).
  { titre: 'Mon plan pour les quatre semaines qui viennent', desc: 'Un plan sur quatre semaines préparé avec l’assistant en ligne à partir de ce que vous avez déjà écrit : quelques petites actions par semaine, ce que vous ferez si quelque chose vous freine, et ce dont vous aimeriez parler avec la personne qui vous accompagne. Vous cochez ce qui est fait.',
    motsCles: ['mon plan', 'plan d action', 'plan sur quatre semaines', 'quatre semaines', 'feuille de route', 'petites actions', 'petites actions par semaine', 'mes prochaines etapes', 'par quoi commencer', 'organiser mes semaines', 'avancer pas a pas', 'si quelque chose me freine', 'ce qui pourrait m empecher d avancer', 'mon point de la semaine', 'cocher ce qui est fait', 'imprimer mon plan', 'joindre mon plan a ma synthese'], cible: 'route:mon-plan', ouvertSi: 'mplOuvert' },
  // Module « Bien utiliser l'IA » : fermé au public tant que le plan n'est pas terminé (`ouvertSi` = fonction buiaOuvert, modules/bien-utiliser-ia/index.js).
  { titre: 'Bien utiliser l’IA', desc: 'Apprendre à écrire une demande claire à un assistant en ligne et à vérifier sa réponse : comprendre, savoir comment un assistant fonctionne, trouver une demande déjà écrite pour un papier ou une situation, ou écrire la vôtre. Ni test, ni note.',
    motsCles: ['bien utiliser l ia', 'utiliser l ia', 'utiliser un assistant', 'utiliser un assistant en ligne', 'ecrire une demande', 'ecrire un prompt', 'prompt', 'prompts', 'ses questions d abord', 'questions d abord', 'l assistant me pose des questions', 'demande en conversation', 'faire le point avec un assistant', 'faire le point sur ma vie', 'stratege en developpement personnel', 'conseil cle', 'ma demande a l assistant', 'poser une question a un assistant', 'intelligence artificielle', 'chatgpt', 'verifier la reponse', 'reponse inventee', 'l assistant a invente', 'comprendre un courrier', 'ecrire un mail avec un assistant', 'demande claire', 'bien demander', 'comment fonctionne un assistant', 'comment fonctionne une ia', 'comment ca marche une ia', 'recherche web', 'copilot', 'gemini', 'perplexity', 'deepseek', 'mistral', 'le chat', 'quel assistant choisir', 'projets et memoire', 'memoire de l assistant', 'reparer une demande', 's entrainer a ecrire une demande', 'exercice demande', 'reperer ce qui se verifie', 'quand ne pas utiliser un assistant', 'quand s en passer', 'quand s\'en passer', 's\'entrainer a ecrire une demande', 'ne pas demander a un assistant', 'questions a poser a ma structure', 'utiliser un assistant au travail', 'grille pour tester mes demandes', 'tester mes demandes', 'avant et apres une demande', 'demande rapide ou demande precisee', 'voir la difference entre deux demandes', 'consignes une fois pour toutes', 'instructions permanentes de l assistant', 'repondre a partir de mes documents', 'l assistant me donne toujours raison', 'un assistant qui flatte', 'partager mes demandes avec un collegue', 'envoyer mes demandes a un collegue', 'recevoir des demandes d un collegue', 'fichier de demandes partagees'], cible: 'route:bien-utiliser-ia-intro', ouvertSi: 'buiaOuvert' }
];

// TACHE 33A : recherche simple (debut de mot / correspondance partielle),
// sans encore de score de pertinence (prevu TACHE 33B). Regroupe les
// resultats par categorie. Retourne un tableau de { categorie, icone, resultats }.
// N'inclut que les categories pour lesquelles une donnee reelle existe
// (pas de "Niveau d'etudes" / "Codes ROME" en categories independantes :
// aucune donnee de ce type n'existe aujourd'hui dans la Base de connaissances).
// Consigne 100 (05/11/2026) : recherche par MOTS, partagee par l'accueil et le Lexique. « difference cdd interim » retrouve « CDD ou interim ? »
// meme si la phrase tapee n'est pas contenue telle quelle dans un libelle : chaque mot utile tape doit commencer un mot du libelle.
// `q` : texte deja passe dans normaliserTexte(). Les mots de moins de 3 lettres et les mots vides ne comptent pas ; il faut au moins 2 mots utiles.
var MOTS_VIDES_RECHERCHE_ERIP = ['les', 'des', 'une', 'pour', 'mon', 'mes', 'dans', 'sur', 'avec', 'que', 'qui', 'est', 'entre', 'par'];
// Un libellé (déjà normalisé) contient-il la saisie ? À 3 lettres ou moins, la saisie doit COMMENCER un mot : « rsa » ne sort plus « conversation » ni « transversale », « ats » ne sort plus « candidats » (18/12/2026).
function contientRechercheERIP(libelleNormalise, q) {
  if (q.length > 3) { return libelleNormalise.indexOf(q) !== -1; }
  return (' ' + libelleNormalise.replace(/[^a-z0-9]+/g, ' ')).indexOf(' ' + q) !== -1;
}
function motsRechercheERIP(q) {
  return String(q || '').split(/[^a-z0-9]+/).filter(function (m) { return m.length >= 3 && MOTS_VIDES_RECHERCHE_ERIP.indexOf(m) === -1; });
}
function libellesCorrespondentParMots(mots, libelles) {
  if (!mots || mots.length < 2) { return false; }
  var motsFiche = normaliserTexte((libelles || []).join(' ')).split(/[^a-z0-9]+/);
  return mots.every(function (m) { return motsFiche.some(function (w) { return w.indexOf(m) === 0; }); });
}
// Rang d'une fiche du Lexique pour une saisie : 0 = titre identique, 0.5 = la saisie est un mot entier du titre, 1 = titre qui contient la saisie, 2 = variante qui la contient (ou qu'elle contient),
// 3 = tous les mots tapes retrouves dans titre + variantes, 9 = aucun. Le classement met en premier l'exact (« ASS » avant les mots qui contiennent « ass »).
function rangFicheLexiqueERIP(f, q) {
  var titre = normaliserTexte(f.titre || '');
  if (titre === q) { return 0; }
  if (titre.indexOf(q) !== -1) {
    // Le mot entier dans le titre (« IA » dans « Intelligence artificielle (IA) ») passe avant les titres qui le contiennent au milieu d'un autre mot (« médiane »).
    return (' ' + titre.replace(/[^a-z0-9]+/g, ' ').trim() + ' ').indexOf(' ' + q + ' ') !== -1 ? 0.5 : 1;
  }
  var variantes = f.variantesRecherche || [];
  var dansVariantes = variantes.some(function (v) {
    var s = normaliserTexte(v || '');
    if (!s) { return false; }
    if (s === q) { return true; }
    return s.indexOf(q) !== -1 || (s.length >= 4 && q.indexOf(s) !== -1);
  });
  if (dansVariantes) { return variantes.some(function (v) { return normaliserTexte(v || '') === q; }) ? 1 : 2; }
  return libellesCorrespondentParMots(motsRechercheERIP(q), [f.titre].concat(variantes)) ? 3 : 9;
}

// Saisie mise en forme pour la recherche : « C.D.I. » vaut « cdi », « fiche de paye » vaut « fiche de paie » (23/12/2026).
function requeteRechercheERIP(texte) {
  return normaliserTexte(String(texte || '')).replace(/\b(?:[a-z]\.){2,}[a-z]?/g, function (sigle) { return sigle.replace(/\./g, ''); }).replace(/\bde paye\b/g, 'de paie').trim();
}

function rechercherBaseConnaissances(texte) {
  var q = requeteRechercheERIP(texte);
  if (!q || q.length < 2) { return []; }
  function correspond(libelle) { return contientRechercheERIP(normaliserTexte(libelle || ''), q); }
  var motsTapes = motsRechercheERIP(q);

  var resultats = [];

  // TACHE (chantier accueil, Bloc 4) : outils/modules de l'application,
  // trouves par leur nom ou un synonyme. Groupe place EN PREMIER (le plus
  // actionnable). Match : un mot-cle contient la requete, ou la requete
  // contient un mot-cle d'au moins 3 lettres (ex. "je veux un cv" -> "cv").
  var modulesTrouves = MODULES_RECHERCHABLES.filter(function (m) {
    // `ouvertSi` : nom d'une variable globale, ou d'une fonction globale (cmvOuvert du module « Explorer les métiers », ouvert au public depuis le 19/11/2026).
    if (m.ouvertSi) { var _ov = (typeof window !== 'undefined') ? window[m.ouvertSi] : null; if (typeof _ov === 'function') { _ov = _ov(); } if (!_ov) { return false; } }
    if (correspond(m.titre)) { return true; }
    return (m.motsCles || []).some(function (mc) {
      var s = normaliserTexte(mc);
      if (!s) { return false; }
      if (contientRechercheERIP(s, q)) { return true; }
      return s.length >= 3 && q.indexOf(s) !== -1;
    });
  });
  // Le module dont le nom est exactement celui qui est tape passe en premier.
  modulesTrouves.sort(function (a, b) { return (normaliserTexte(a.titre) === q ? 0 : 1) - (normaliserTexte(b.titre) === q ? 0 : 1); });
  if (modulesTrouves.length) {
    resultats.push({ categorie: 'Dans l\'application', icone: '🧭', resultats: modulesTrouves, type: 'module' });
  }

  // « Bien utiliser l'IA » : les demandes deja ecrites se trouvent par leur nom ou par ce qu'elles couvrent. Liste lue dans le module (BUIA_MODELES,
  // data/buiaModeles.js, charge apres ce fichier) : rien de recopie ici. Jamais par les mots-cles larges du modele (« cv », « emploi »...).
  if (q.length >= 4 && typeof BUIA_MODELES !== 'undefined' && typeof buiaOuvert === 'function' && buiaOuvert()) {
    var demandes = BUIA_MODELES.filter(function (m) { return correspond(m.nom) || correspond(m.variantes); }).slice(0, 5).map(function (m) {
      return { titre: 'Demande prête : ' + m.nom, desc: 'Une demande déjà écrite à compléter : ' + m.variantes + '.', cible: 'fn:buia-modele-' + m.id };
    });
    if (demandes.length) { resultats.push({ categorie: 'Dans Bien utiliser l’IA', icone: '✏️', resultats: demandes, type: 'module' }); }
  }

  // Metiers
  // Les fiches generees du ROME (niveau 'rome') ne figurent pas ici : leurs intitules arrivent par le repertoire elargi (js/app.js), mieux classes
  // et en nombre limite ; sinon une recherche comme « agent » afficherait une centaine de cartes (import du ROME, consigne 263).
  var metiersTrouves = (BASE_CONNAISSANCES_ERIP.metiers || []).filter(function (m) { return m.niveau !== 'rome' && (correspond(m.nom) || (!!m.aussiPour && q.indexOf(m.aussiPour) === 0)); });
  if (metiersTrouves.length) { resultats.push({ categorie: 'Métiers', icone: '💼', resultats: metiersTrouves, type: 'metier' }); }

  // Competences (savoir-faire) et Savoir-etre : issues de categorieCompetence
  if (BASE_CONNAISSANCES_ERIP.competences) {
    var savoirFaireTrouves = [];
    var savoirEtreTrouves = [];
    Object.keys(BASE_CONNAISSANCES_ERIP.competences).forEach(function (terme) {
      if (!correspond(terme)) { return; }
      if (BASE_CONNAISSANCES_ERIP.competences[terme] === 'Savoir-faire') { savoirFaireTrouves.push(terme); }
      else if (BASE_CONNAISSANCES_ERIP.competences[terme] === 'Savoir-etre') { savoirEtreTrouves.push(terme); }
    });
    if (savoirFaireTrouves.length) { resultats.push({ categorie: 'Compétences', icone: '⚙️', resultats: savoirFaireTrouves, type: 'texte' }); }
    if (savoirEtreTrouves.length) { resultats.push({ categorie: 'Savoir-être', icone: '🤝', resultats: savoirEtreTrouves, type: 'texte' }); }
  }

  // Savoirs : agreges depuis metiers + actions + environnements (pas de liste dediee)
  var savoirsSet = {};
  var savoirsTrouves = [];
  function collecterSavoirs(liste) {
    (liste || []).forEach(function (s) {
      if (correspond(s) && !savoirsSet[s]) { savoirsSet[s] = true; savoirsTrouves.push(s); }
    });
  }
  (BASE_CONNAISSANCES_ERIP.metiers || []).forEach(function (m) { if (m.niveau !== 'rome') { collecterSavoirs(m.savoirs); } });   // savoirs des fiches du ROME : pas dans la recherche (des centaines de lignes)
  aplatirCatalogue(BASE_CONNAISSANCES_ERIP.actionsProfessionnelles).forEach(function (a) { collecterSavoirs(a.savoirs); });
  aplatirCatalogue(BASE_CONNAISSANCES_ERIP.environnementsProfessionnels).forEach(function (a) { collecterSavoirs(a.savoirs); });
  aplatirCatalogue(BASE_CONNAISSANCES_ERIP.environnementsTravail).forEach(function (a) { collecterSavoirs(a.savoirs); });
  if (savoirsTrouves.length) { resultats.push({ categorie: 'Savoirs', icone: '📚', resultats: savoirsTrouves, type: 'texte' }); }

  // Actions professionnelles
  var actionsTrouvees = aplatirCatalogue(BASE_CONNAISSANCES_ERIP.actionsProfessionnelles).filter(function (a) { return correspond(a.label); });
  if (actionsTrouvees.length) { resultats.push({ categorie: 'Actions professionnelles', icone: '🛠', resultats: actionsTrouvees, type: 'item' }); }

  // Environnements professionnels (personnes / materiels / lieux)
  var envProTrouves = aplatirCatalogue(BASE_CONNAISSANCES_ERIP.environnementsProfessionnels).filter(function (a) { return correspond(a.label); });
  if (envProTrouves.length) { resultats.push({ categorie: 'Environnements professionnels', icone: '🌍', resultats: envProTrouves, type: 'item' }); }

  // Environnements de travail
  var envTravailTrouves = aplatirCatalogue(BASE_CONNAISSANCES_ERIP.environnementsTravail).filter(function (a) { return correspond(a.label); });
  if (envTravailTrouves.length) { resultats.push({ categorie: 'Environnements de travail', icone: '🏢', resultats: envTravailTrouves, type: 'item' }); }

  // TACHE (retour utilisateur : recherche allegee) : "Valeurs professionnelles"
  // retiree de la recherche -- chapitre juge trop leger pour etre propose
  // comme categorie de recherche a part entiere ; referentiel
  // retire le 12/11/2026, consigne 261).

  // TACHE (retour utilisateur : "domaine d'activite" dans la recherche) :
  // memes valeurs que la banniere "Domaine cible" (secteursDisponibles(),
  // app.js) -- derivees directement de baseMetiers.secteur, aucune
  // nomenclature dupliquee. Regroupe les noms de secteur distincts qui
  // correspondent au texte tape.
  var domainesSet = {};
  var domainesTrouves = [];
  (BASE_CONNAISSANCES_ERIP.metiers || []).forEach(function (m) {
    if (m.secteur && correspond(m.secteur) && !domainesSet[m.secteur]) {
      domainesSet[m.secteur] = true;
      domainesTrouves.push(m.secteur);
    }
  });
  if (domainesTrouves.length) {
    resultats.push({ categorie: 'Domaines d\'activité', icone: '🏭', resultats: domainesTrouves, type: 'domaine' });
  }

  // TACHE (recherche assistant) : certifications, egalement mentionnees dans
  // la demande d'evolution de la recherche.
  if (BASE_CONNAISSANCES_ERIP.certifications) {
    var certifTrouvees = aplatirCatalogue(BASE_CONNAISSANCES_ERIP.certifications).filter(function (a) { return correspond(a); });
    // Les items du catalogue certifications sont de simples chaines (pas des objets {id,label}).
    if (certifTrouvees.length) {
      resultats.push({ categorie: 'Certifications', icone: '🏅', resultats: certifTrouvees, type: 'texte' });
    }
  }

  // TACHE (chantier "repertoire des freins", etape 6, 2026-08-28) : les freins
  // de data/freins.js sont recherchables par leurs `synonymes` (les mots qu'une
  // personne tape vraiment : "voiture", "pas de permis", "dettes"...) et par
  // leur `titre`. FREINS_REPERTOIRE est charge APRES ce fichier (index.html) :
  // reference en direct avec garde `typeof`, jamais dans BASE_CONNAISSANCES_ERIP.
  // Les freins sensibles (violences, addiction) remontent aussi -- c'est la
  // recherche explicite de la personne (decision Denis), la fiche a une
  // formulation prudente. Clic -> regardExterieurOuvrirFicheFrein() (js/app.js).
  if (typeof FREINS_REPERTOIRE !== 'undefined' && FREINS_REPERTOIRE) {
    var freinsTrouves = Object.keys(FREINS_REPERTOIRE).filter(function (code) {
      var f = FREINS_REPERTOIRE[code];
      if (!f) { return false; }
      if (correspond(f.titre)) { return true; }
      return (f.synonymes || []).some(function (syn) {
        var s = normaliserTexte(syn || '');
        if (!s) { return false; }
        // mot tape contenu dans le synonyme ("voiture" -> "pas de voiture")
        if (contientRechercheERIP(s, q)) { return true; }
        // synonyme assez long contenu dans une phrase tapee
        // ("je n'ai pas de voiture" -> "voiture") -- seuil >= 4 pour ne pas
        // matcher un synonyme court dans un mot sans rapport ("bus"/"business").
        return s.length >= 4 && q.indexOf(s) !== -1;
      });
    }).map(function (code) {
      return { code: code, titre: FREINS_REPERTOIRE[code].titre || code };
    });
    if (freinsTrouves.length) {
      resultats.push({ categorie: 'Ce qui peut vous freiner', icone: '🚧', resultats: freinsTrouves, type: 'frein' });
    }
  }

  // TACHE (retour Denis 2026-09-06) : les 16 rayons de "Comprendre le cadre"
  // sont trouvables depuis la barre d'accueil -- taper "surendettement",
  // "RQTH", "titre de sejour", "permis annule"... On matche le texte tape
  // contre le titre ET la description courte ("quoi") de chaque rayon.
  // RAYON_LABEL (modules/comprendre-le-cadre/index.js) est la seule source
  // de verite pour ces libelles ; il est charge APRES ce fichier : reference
  // en direct avec garde `typeof`, jamais dans BASE_CONNAISSANCES_ERIP.
  // Clic -> route 'comprendre-le-cadre' : le module s'ouvre a son accueil,
  // la personne choisit le rayon (pas de lien profond en V1 -- il faudrait
  // une modif de js/app.js).
  if (typeof RAYON_LABEL !== 'undefined' && RAYON_LABEL) {
    var rayonsCadreTrouves = Object.keys(RAYON_LABEL).filter(function (rid) {
      var r = RAYON_LABEL[rid];
      return r && correspond((r.titre || '') + ' ' + (r.quoi || ''));
    }).map(function (rid) {
      return {
        titre: 'Comprendre le cadre : ' + RAYON_LABEL[rid].titre,
        desc: RAYON_LABEL[rid].quoi || '',
        cible: 'route:comprendre-le-cadre'
      };
    });
    // « Pour ne rien rater » (05/11/2026) : les deux pages se trouvent aussi par la barre d'accueil (titre, description et mots voisins).
    if (typeof COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER !== 'undefined' && Array.isArray(COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER)) {
      COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER.forEach(function (p) {
        if (correspond((p.titre || '') + ' ' + (p.quoi || '') + ' ' + (p.mots || ''))) {
          rayonsCadreTrouves.push({ titre: 'Comprendre le cadre : ' + p.titre, desc: p.quoi || '', cible: 'route:comprendre-le-cadre' });
        }
      });
    }
    if (rayonsCadreTrouves.length) {
      resultats.push({ categorie: 'Comprendre le cadre', icone: '🧭', resultats: rayonsCadreTrouves, type: 'module' });
    }
  }

  // TACHE (audit croise Lexique/Cadre/Chiffres, 2026-09-12) : "Comprendre les
  // chiffres" (modules/comprendre-les-chiffres/index.js) n'avait AUCUNE entree
  // de recherche dediee -- seuls les mots-cles generiques de "Se tenir informe"
  // (MODULES_RECHERCHABLES plus haut : "droits", "aides", "veille"...) menaient
  // dessus, aucun ne contient "chomage", "salaire", "creations d'entreprises"...
  // Manquement au non-negociable "brancher la recherche des la creation d'un
  // module" (CLAUDE.md). Corrige ici sur le meme modele que le bloc rayons
  // ci-dessus : on matche le texte tape contre les questions des 5 chiffres
  // cles et les titres/descriptions des blocs du portrait annuel. References
  // en direct avec garde `typeof` (module charge APRES ce fichier).
  if (typeof COMPRENDRE_LES_CHIFFRES_CARTES !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_CARTES)) {
    var chiffresSujets = COMPRENDRE_LES_CHIFFRES_CARTES.map(function (c) { return { t: c.q || '', d: '' }; });
    if (typeof COMPRENDRE_LES_CHIFFRES_PORTRAIT_BLOCS !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_PORTRAIT_BLOCS)) {
      chiffresSujets = chiffresSujets.concat(COMPRENDRE_LES_CHIFFRES_PORTRAIT_BLOCS);
    }
    // Bloc « Les entreprises ici » (chantier repères d'entreprises, 2026-10-19) :
    // titre et description cherchables des sa creation (faillite, liquidation,
    // fonds de commerce, annonces legales).
    if (typeof COMPRENDRE_LES_CHIFFRES_ENTREPRISES_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_ENTREPRISES_BLOC]);
    }
    // Bloc « Les salaires et le niveau de vie » (consignes 119 à 123, 2026-11-06) : salaire, médiane, niveau de vie, salaire minimum, prix en Europe.
    if (typeof COMPRENDRE_LES_CHIFFRES_SALAIRES_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_SALAIRES_BLOC]);
    }
    // Bloc « L'emploi en France : deux repères » (consigne 1202) : allocation chômage des inscrits, emploi après un apprentissage.
    if (typeof COMPRENDRE_LES_CHIFFRES_EMPLOI_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_EMPLOI_BLOC]);
    }
    // « Ma fiche de chiffres » (consigne 121, 2026-11-06) : mettre de côté les chiffres importants pour préparer un entretien ou une demande.
    if (typeof COMPRENDRE_LES_CHIFFRES_FICHE_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_FICHE_BLOC]);
    }
    // Blocs de l'Union européenne (consigne 127, 2026-11-06) : économie et emploi, entreprises, budget des ménages.
    if (typeof COMPRENDRE_LES_CHIFFRES_EUROPE_BLOCS !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_EUROPE_BLOCS)) {
      chiffresSujets = chiffresSujets.concat(COMPRENDRE_LES_CHIFFRES_EUROPE_BLOCS);
    }
    if (typeof COMPRENDRE_LES_CHIFFRES_SMIC_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_SMIC_BLOC]);
    }
    if (typeof COMPRENDRE_LES_CHIFFRES_BMO_BLOC !== 'undefined') {
      chiffresSujets = chiffresSujets.concat([COMPRENDRE_LES_CHIFFRES_BMO_BLOC]);
    }
    if (typeof COMPRENDRE_LES_CHIFFRES_METHODE_BLOCS !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_METHODE_BLOCS)) {
      chiffresSujets = chiffresSujets.concat(COMPRENDRE_LES_CHIFFRES_METHODE_BLOCS);
    }
    // TACHE (audit de stabilisation, 2026-09-13, finding 1) : les 4 blocs
    // "professions de sante" (medecins, specialistes, dentistes,
    // pharmaciens) ajoutes le 2026-09-12 sont arrives APRES ce branchement
    // de recherche -- jamais rattaches depuis. "dentiste"/"pharmacien"/
    // "desert medical" ne remontaient donc rien, alors que le contenu
    // existe et est complet.
    if (typeof COMPRENDRE_LES_CHIFFRES_PROFESSIONS_SANTE !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_PROFESSIONS_SANTE)) {
      chiffresSujets = chiffresSujets.concat(COMPRENDRE_LES_CHIFFRES_PROFESSIONS_SANTE.map(function (p) { return { t: p.titre || '', d: '' }; }));
    }
    // Les cartes de repères du portrait (âge, formation, voiture, RSA…) et les deux cartes à part (consigne 1026).
    if (typeof COMPRENDRE_LES_CHIFFRES_PORTRAIT_CHIFFRES_CARTES !== 'undefined' && Array.isArray(COMPRENDRE_LES_CHIFFRES_PORTRAIT_CHIFFRES_CARTES)) {
      chiffresSujets = chiffresSujets.concat(COMPRENDRE_LES_CHIFFRES_PORTRAIT_CHIFFRES_CARTES.map(function (c) { return { t: c.q || '', d: c.mots || '' }; }), [
        { t: 'Combien de foyers touchent la prime d’activité ?', d: 'Prime d’activité, revenu des personnes qui travaillent.' },
        { t: 'Quel loyer est demandé dans les villes ?', d: 'Loyers, logement, louer un appartement, prix au mètre carré.' }]);
    }
    var chiffresTrouves = chiffresSujets.filter(function (s) {
      return correspond((s.t || '') + ' ' + (s.d || ''));
    }).map(function (s) {
      return { titre: 'Comprendre les chiffres : ' + s.t, desc: s.d || '', cible: 'route:comprendre-les-chiffres' };
    });
    // Doublons possibles (une meme question de bloc apparait rarement deux
    // fois) : ecartes par titre, plafond 5 comme les autres groupes courts.
    var chiffresVus = {};
    chiffresTrouves = chiffresTrouves.filter(function (r) {
      if (chiffresVus[r.titre]) { return false; }
      chiffresVus[r.titre] = true;
      return true;
    }).slice(0, 5);
    if (chiffresTrouves.length) {
      resultats.push({ categorie: 'Comprendre les chiffres', icone: '📊', resultats: chiffresTrouves, type: 'module' });
    }
  }

  // Module « Qui fait quoi » (annuaire local, decision D10 du 2026-10-12) : les employeurs trouves par leur nom, leur secteur, un metier ou une commune.
  // Rien si le module est ferme (MT_OUVERT, modules/mon-territoire/logique.js, ouvert au public depuis le 2026-11-05) ni tant que ses donnees ne sont pas prechargees.
  if (typeof monTerritoireResultatsRecherche === 'function') {
    var territoireTrouves = monTerritoireResultatsRecherche(texte);
    if (territoireTrouves.length) {
      resultats.push({ categorie: 'Qui fait quoi', icone: '📍', resultats: territoireTrouves, type: 'module' });
    }
  }

  // TACHE (chantier "Ressources - 2e moitie", etape 2, 2026-08-29) : les 2
  // fiches Urgences (data/urgences.js, projetees dans LEXIQUE_FICHES,
  // univers "urgences") sont trouvables depuis la barre d'accueil -- taper
  // "urgence", "3114", "115", "expulsion", "coupure electricite"... Clic ->
  // lexiqueOuvrirFiche(id) (js/app.js). Reference LEXIQUE_FICHES en direct
  // (charge apres ce fichier) avec garde `typeof`.
  if (typeof LEXIQUE_FICHES !== 'undefined' && Array.isArray(LEXIQUE_FICHES)) {
    var urgencesTrouvees = LEXIQUE_FICHES.filter(function (f) {
      if (f.univers !== 'urgences') { return false; }
      if (correspond(f.titre)) { return true; }
      return (f.variantesRecherche || []).some(function (v) {
        var s = normaliserTexte(v || '');
        if (!s) { return false; }
        if (contientRechercheERIP(s, q)) { return true; }
        return s.length >= 4 && q.indexOf(s) !== -1;
      });
    }).map(function (f) { return { id: f.id, titre: f.titre }; });
    if (urgencesTrouvees.length) {
      resultats.push({ categorie: 'Aide et urgence', icone: '🆘', resultats: urgencesTrouvees, type: 'urgence' });
    }
  }

  // TACHE (chantier "Ressources - 2e moitie", etape 3, 2026-08-29) :
  // "Trouver une structure". Deux choses possibles : (a) une fiche Lexique
  // "type de structure" (_LEXIQUE_FICHES_TYPE_STRUCTURE) qui matche -> carte
  // vers la fiche ; (b) des que le texte evoque une structure ou "ou
  // trouver...", une carte de renvoi vers l'annuaire (DORA / PCGI 87 selon
  // le departement). Regle : la fiche d'abord, le renvoi ensuite -- jamais
  // un renvoi sec (voir docs/CHANTIER_RESSOURCES.md partie 2).
  if (typeof LEXIQUE_FICHES !== 'undefined' && Array.isArray(LEXIQUE_FICHES)) {
    var STRUCTURE_MOTS = [
      'mission locale', 'cap emploi', 'france travail', 'pole emploi', 'ccas',
      'mds', 'maison departementale des solidarites', 'france services',
      'epicerie sociale', 'accueil de jour', 'structure d insertion',
      'chantier d insertion', 'plie', 'caf', 'assistante sociale',
      'ou trouver', 'structure pres de chez', 'ou aller pour', 'quelle structure',
      'annuaire', 'association pres de chez'
    ];
    var motStructure = STRUCTURE_MOTS.some(function (m) {
      var s = normaliserTexte(m);
      return contientRechercheERIP(s, q) || (s.length >= 4 && q.indexOf(s) !== -1);
    });
    var estTypeStructure = function (id) {
      return typeof _LEXIQUE_FICHES_TYPE_STRUCTURE !== 'undefined' && _LEXIQUE_FICHES_TYPE_STRUCTURE[id];
    };
    var fichesStructure = LEXIQUE_FICHES.filter(function (f) {
      if (!estTypeStructure(f.id)) { return false; }
      if (correspond(f.titre)) { return true; }
      return (f.variantesRecherche || []).some(function (v) {
        var s = normaliserTexte(v || '');
        return s && (contientRechercheERIP(s, q) || (s.length >= 4 && q.indexOf(s) !== -1));
      });
    }).map(function (f) { return { kind: 'fiche', id: f.id, titre: f.titre }; });
    var resultatsStruct = fichesStructure.slice();
    if (motStructure || fichesStructure.length) {
      resultatsStruct.push({ kind: 'annuaire', titre: 'Annuaire des structures près de chez vous' });
    }
    if (resultatsStruct.length) {
      resultats.push({ categorie: 'Trouver une structure', icone: '🏢', resultats: resultatsStruct, type: 'annuaire' });
    }
  }

  // TACHE (echange Denis 2026-08-29) : "tout ce qui est dans le Lexique doit
  // ressortir de la barre d'accueil". Les freins, les fiches Urgences et les
  // fiches "type de structure" ont deja leur groupe dedie ci-dessus -- ce
  // bloc couvre le RESTE du corpus Lexique (~130 fiches concept : addictologie,
  // mobilite internationale, CPF, ATS...). Garde-fous decides avec Denis :
  // match sur titre + variantesRecherche seulement (jamais le corps),
  // PLAFOND 5, groupe classe EN DERNIER -> pas de mur de resultats pour un
  // public fragile. Le filet "Chercher dans le Lexique" (rendreResultatsRechercheERIP,
  // js/app.js) reste pour les requetes qui ne matchent vraiment rien.
  // TACHE (consigne 101, Denis, 05/11/2026) : les fiches de « Comprendre le cadre » se trouvent aussi par la barre d'accueil. Elles ne sont pas
  // chargees ici (chargement paresseux par rayon) : on lit data/indexFichesCadre.js (genere par scripts/genererIndexFichesCadre.js), jamais le corps
  // d'une fiche. Match sur le titre et les mots-cles seulement. Groupe classe juste avant « Dans le Lexique », 8 fiches au plus (l'ecran en montre 3,
  // un bouton montre les autres). Une fiche propre a un autre departement n'est pas proposee.
  if (typeof INDEX_FICHES_CADRE !== 'undefined' && Array.isArray(INDEX_FICHES_CADRE)) {
    var depCadre = (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null;
    var fichesCadre = INDEX_FICHES_CADRE.map(function (f) {
      if (f.territoire === '24' || f.territoire === '87') { if (depCadre && f.territoire !== depCadre) { return null; } }
      var rang = 9;
      if (correspond(f.titre)) { rang = 0; }
      else if ((f.tags || []).some(function (t) {
        var s = normaliserTexte(t || '');
        return s && (contientRechercheERIP(s, q) || (s.length >= 4 && q.indexOf(s) !== -1));
      })) { rang = 1; }
      else if (libellesCorrespondentParMots(motsTapes, [f.titre].concat(f.tags || []))) { rang = 2; }
      return rang < 9 ? { rang: rang, fiche: f } : null;
    }).filter(Boolean).sort(function (a, b) { return a.rang - b.rang; }).slice(0, 8).map(function (x) {
      var info = (typeof RAYON_LABEL !== 'undefined' && RAYON_LABEL && RAYON_LABEL[x.fiche.rayon]) ? RAYON_LABEL[x.fiche.rayon].titre : '';
      return { id: x.fiche.id, rayon: x.fiche.rayon, rayonTitre: info, titre: x.fiche.titre, pourQui: x.fiche.pour_qui || '' };
    });
    if (fichesCadre.length) {
      resultats.push({ categorie: 'Dans Comprendre le cadre', icone: '📚', resultats: fichesCadre, type: 'cadre' });
    }
  }

  if (typeof LEXIQUE_FICHES !== 'undefined' && Array.isArray(LEXIQUE_FICHES)) {
    var dejaVu = function (f) {
      if (f.univers === 'urgences') { return true; }
      if (typeof _LEXIQUE_FICHES_TYPE_STRUCTURE !== 'undefined' && _LEXIQUE_FICHES_TYPE_STRUCTURE[f.id]) { return true; }
      return String(f.id || '').indexOf('freins-') === 0;
    };
    // Consigne 100 : classement par rang (le mot exact d'abord) AVANT le plafond de 5, sinon un sigle court comme « ASS » est noye parmi des mots qui le contiennent.
    var fichesLexique = LEXIQUE_FICHES.map(function (f, ordre) {
      return dejaVu(f) ? null : { f: f, ordre: ordre, rang: rangFicheLexiqueERIP(f, q) };
    }).filter(function (x) { return x && x.rang < 9; }).sort(function (a, b) { return a.rang - b.rang || a.ordre - b.ordre; }).slice(0, 5).map(function (x) { return x.f; }).map(function (f) { return { id: f.id, titre: f.titre, corps: f.corps || '' }; });
    if (fichesLexique.length) {
      resultats.push({ categorie: 'Dans le Lexique', icone: '📖', resultats: fichesLexique, type: 'lexique' });
    }
  }

  return resultats;
}

// TACHE (recherche assistant) : retrouve, pour une competence/savoir-etre/
// savoir donne, les metiers de la Base de connaissances qui la mentionnent
// (jusqu'a "max" resultats). Reutilise par le panneau "metiers associes"
// declenche depuis la recherche.
function trouverMetiersAssocies(competence, max) {
  max = max || 5;
  return (BASE_CONNAISSANCES_ERIP.metiers || []).filter(function (m) {
    return (m.savoirFaire || []).indexOf(competence) !== -1 ||
      (m.savoirEtre || []).indexOf(competence) !== -1 ||
      (m.savoirs || []).indexOf(competence) !== -1;
  }).slice(0, max);
}

// TACHE (amelioration recherche) : meme principe que trouverMetiersAssocies(),
// mais pour les champs identifies par id (environnement) plutot que
// par correspondance de texte (chaque metier possede deja environnement[] :
// ids du catalogue environnementsTravail).
function trouverMetiersParChampId(champ, id, max) {
  max = max || 5;
  return (BASE_CONNAISSANCES_ERIP.metiers || []).filter(function (m) {
    return Array.isArray(m[champ]) && m[champ].indexOf(id) !== -1;
  }).slice(0, max);
}

// TACHE (amelioration recherche) : meme principe, mais pour le domaine
// d'activite (baseMetiers.secteur) -- un champ TEXTE simple sur chaque
// metier, pas un tableau d'ids de catalogue, d'ou une comparaison directe
// plutot qu'un indexOf() dans un tableau.
function trouverMetiersParSecteur(secteurNom, max) {
  max = max || 5;
  return (BASE_CONNAISSANCES_ERIP.metiers || []).filter(function (m) {
    return m.secteur === secteurNom;
  }).slice(0, max);
}
