/* ============================================================
   modules/comprendre-le-cadre/index.js
   ------------------------------------------------------------
   Module « Comprendre le cadre » (sous-carte de « Se tenir informé »).
   Point d'entrée unique et orchestrateur pur du module, même principe
   que modules/reperes/index.js : jamais un module qui laisse son rendu
   dans js/app.js. Voir ARCHITECTURE_TECHNIQUE.md (ce dossier) pour le
   détail des dépendances et des points de contact avec le reste d'ERIP.

   RÈGLE STRICTE (FAMILLE 1, décision de la maquette) : module de pure
   consultation. Aucune donnée personnelle n'y transite, rien n'est
   écrit dans `dossier`, rien à sauvegarder ni à reprendre - l'état de
   navigation interne (rayon ouvert, fiche ouverte) est volontairement
   perdu au rechargement de la page, jamais persisté. Aucun assistant en
   ligne n'est appelé depuis ce fichier : un texte de recherche peut être
   préparé pour être copié ailleurs, mais aucun `fetch()` vers un
   assistant ne part d'ici.

   Statut : étape 6 (accueil, lecture réelle d'un rayon, orienteur « Par
   où commencer ? » fonctionnel, écran « Près de chez moi » par rayon -
   une structure n'affiche un lien que si son adresse est vérifiée dans
   liens-verifies.txt, LECONS 9.16 -, module réellement routé depuis
   l'accueil d'ERIP, 2 des 5 outils de la maquette : les digests
   trimestriels Balayage et Chiffres. Restent hors périmètre : le récit
   libre de l'orienteur envoyé à un assistant, le tableau des sources
   officielles, « Vérifier une information récente » et le digest « À
   confronter » - voir ARCHITECTURE_TECHNIQUE.md, "Étapes d'implémentation").
   ============================================================ */

// ============================================================
// MODÈLE
// ============================================================

// Emplacement du contenu : modules/comprendre-le-cadre/contenu/<rayon>/*.md.
// Les 14 rayons y ont ete migres et verifies sur les sources officielles
// entre le 2026-09-05 et le 2026-09-06 (voir ARCHITECTURE_TECHNIQUE.md).
// Chemin en variable plutot que fige en dur dans chaque fetch() : permet
// de rebrancher le harnais de test sur un autre dossier en le redefinissant
// avant le premier appel.
var COMPRENDRE_LE_CADRE_BASE_CONTENU = 'modules/comprendre-le-cadre/contenu/';

// Registre partagé (pas un fichier par rayon) qui associe un nom court
// (ex. "spip-dordogne") à une adresse et sa date de vérification
// humaine. Chemin configurable pour la même raison que
// COMPRENDRE_LE_CADRE_BASE_CONTENU ci-dessus.
var COMPRENDRE_LE_CADRE_CHEMIN_LIENS_VERIFIES = 'modules/comprendre-le-cadre/liens-verifies.txt';
var COMPRENDRE_LE_CADRE_CHEMIN_SOURCES = 'modules/comprendre-le-cadre/sources.txt';

// Fiches « méthode » (contenu/methode/) affichées en bas de l'accueil dans
// un dépliant « Comment lire ces fiches » (décision Denis 2026-09-06,
// option A). « comment-lire-un-taux-de-chomage » est parti dans le module
// « Comprendre les chiffres ».
var COMPRENDRE_LE_CADRE_METHODE_FICHES = [
  'comment-savoir-quelle-regle-s-applique-a-ma-situation',
  'reconnaitre-une-source-officielle'
];
var _comprendreLeCadreCacheMethode = null;
var _comprendreLeCadreCacheSourcesOfficielles = null;
var _comprendreLeCadreAccueilExtraEtat = 'inactif';
// Dernier digest lu pour la carte de l'accueil : 'inactif' | 'encours' | 'ok' | 'absent'.
var _comprendreLeCadreDigestAccueilEtat = 'inactif';
var _comprendreLeCadreDigestAccueil = null;

// Etat de navigation interne, volontairement hors de `dossier` (voir la
// regle stricte en tete de fichier) : ecran courant, rayon ouvert, fiche
// ouverte. Perdu au rechargement, jamais persiste.
var _comprendreLeCadreEtat = { ecran: 'accueil', rayon: null, ficheId: null };

// Détour de consultation : vrai pendant qu'on regarde la page de
// présentation APRÈS avoir cliqué "Revoir la présentation" depuis le
// module (pageIntroSeTenirInforme(), data/metiers.js, s'en sert pour
// afficher "Revenir au module" au lieu du CTA normal). Remis à faux dès
// qu'on est de retour DANS le module (haut de pageComprendreLeCadre()).
// Famille 1 : pas d'encart de reprise, juste ce drapeau.
var _comprendreLeCadreDetourPresentation = false;

// Cache mémoire uniquement (jamais localStorage - la regle stricte
// n'exclut pas de garder un rayon deja charge en RAM le temps de la
// session, seulement de le PERSISTER). id de rayon -> tableau de fiches
// deja chargees et analysees. Evite de refaire les fetch() a chaque
// aller-retour rayon <-> fiche dans la meme visite.
var _comprendreLeCadreCache = {};

// Cache mémoire des structures « à qui s'adresser » par rayon (issues de
// <rayon>.collecte.md) et du registre liens-verifies.txt (partagé, chargé
// une seule fois pour toute la session). Même principe que
// _comprendreLeCadreCache ci-dessus.
var _comprendreLeCadreCacheStructures = {};
var _comprendreLeCadreCacheLiensVerifies = null;

// Les 2 outils de consultation de l'etape 6 (sur les 5 de la maquette -
// « Trouver une source officielle » et « Vérifier une information
// récente » restent hors périmètre, non traités ici). `dossier` = le
// sous-dossier de contenu ET la valeur d'écran (`_comprendreLeCadreEtat.ecran`),
// les deux coïncident toujours pour ces 2 outils - une seule clé, jamais
// une table de correspondance à tenir à jour en double.
// 2026-09-06 : le digest « Comprendre les chiffres » est SORTI d'ici -
// il est devenu un module a part entiere (2e sous-carte de « Se tenir
// informe », modules/comprendre-les-chiffres/, decision Denis, chantier
// docs/CHANTIER_COMPRENDRE_LES_CHIFFRES.md). Ne reste ici que le Balayage.
var COMPRENDRE_LE_CADRE_OUTILS = [
  { dossier: 'balayage', icone: 'bi-megaphone', titre: 'Ce qui a changé récemment',
    quoi: 'Les derniers changements officiels repérés dans tous les rayons, datés et sourcés. À lire récemment, ou trimestre par trimestre.',
    accroche: 'Les changements officiels récents, en emploi, formation, insertion, droits sociaux, logement, santé et séjour : d’abord les plus récents, puis trimestre par trimestre.' }
];

// ============================================================
// POUR NE RIEN RATER : « Délais à ne pas rater » et « Alertes arnaques »
// (05/11/2026, décisions de Denis sur la maquette docs/maquettes/maquette-delais-arnaques-signaler.html).
// - Les délais ont UNE seule source : la ligne `delai:` de l'en-tête de chaque fiche. scripts/genererDelais.js en tire
//   modules/comprendre-le-cadre/donnees/delais.json (jamais modifié à la main, test tests/delaisFiches.test.js).
// - Les démarches à date fixe (ligne `date_limite:`) sont dans donnees/dates-limites.json et sortent d'elles-mêmes une fois la date passée.
// - Les alertes sont dans donnees/arnaques.txt ; seules celles marquées « valide » (relues par Denis) s'affichent, et seulement
//   pendant 12 mois après leur dernière vérification, 30 au plus. Sur l'ordinateur de travail (localhost), les « a-valider » se voient aussi, marquées.
// Une carte de l'accueil n'apparaît que si sa page a du contenu.
// ============================================================
var COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER = [
  { ecran: 'delais', icone: 'bi-hourglass-split', titre: 'Délais à ne pas rater',
    quoi: 'Le temps qu\'il vous reste pour agir, sans perdre un droit.',
    mots: 'délai date limite jours mois contester recours prud\'hommes demander avant passé ce délai arrêt maladie accident du travail rupture conventionnelle solde de tout compte trop-perçu surendettement chèque énergie allocation chômage',
    accroche: 'Un délai manqué est parfois impossible à rattraper. La date écrite sur votre courrier compte toujours en premier.' },
  { ecran: 'arnaques', icone: 'bi-shield-exclamation', titre: 'Alertes arnaques',
    quoi: 'Un message ou un appel vous paraît étrange ? Comparez ici.',
    mots: 'arnaque escroquerie fraude faux conseiller compte formation CPF démarchage appel téléphone message SMS signaler fausse offre d\'emploi aide Caf banque code carte Vitale ameli impôts logement caution argent volé filigrane papiers pièce d\'identité usurpation location appartement photocopie DossierFacile tâches likes J’aime vidéos travail à domicile cagnotte paliers',
    accroche: 'Cela arrive à beaucoup de monde. Vous avez le droit de raccrocher, sans vous justifier.' }
];
var COMPRENDRE_LE_CADRE_CHEMIN_DELAIS = 'modules/comprendre-le-cadre/donnees/delais.json';
// Fiches ajoutées ou mises à jour récemment, générées depuis le journal des modifications (scripts/genererFichesRecentes.js, jamais modifié à la main).
var COMPRENDRE_LE_CADRE_CHEMIN_FICHES_RECENTES = 'modules/comprendre-le-cadre/donnees/fiches-recentes.json';
var COMPRENDRE_LE_CADRE_CHEMIN_ARNAQUES ='modules/comprendre-le-cadre/donnees/arnaques.txt';
var COMPRENDRE_LE_CADRE_CHEMIN_DATES = 'modules/comprendre-le-cadre/donnees/dates-limites.json';
// Familles d'arnaques : clé écrite dans arnaques.txt, bouton de tri et dessin.
var COMPRENDRE_LE_CADRE_THEMES_ARNAQUES = [
  { cle: 'emploi', libelle: 'Emploi et formation', icone: 'bi-briefcase' },
  { cle: 'aides', libelle: 'Aides et administrations', icone: 'bi-envelope' },
  { cle: 'argent', libelle: 'Banque', icone: 'bi-bank' },
  { cle: 'logement', libelle: 'Logement', icone: 'bi-house' },
  { cle: 'telephone', libelle: 'Téléphone', icone: 'bi-telephone' },
  { cle: 'route', libelle: 'Voiture', icone: 'bi-car-front' }
];
var COMPRENDRE_LE_CADRE_ARNAQUES_MAX = 30;
var COMPRENDRE_LE_CADRE_ARNAQUES_MOIS_MAX = 12;
// État de lecture des deux fichiers : 'inactif' | 'encours' | 'ok' | 'erreur'.
var _comprendreLeCadrePnrrEtat = 'inactif';
var _comprendreLeCadreDelais = [];
var _comprendreLeCadreArnaques = [];
var _comprendreLeCadreDates = [];
// Bouton de tri choisi sur chaque page ('' = tout montrer) : gardé au retour d'une fiche.
var _comprendreLeCadreFiltreDelais = '';
var _comprendreLeCadreFiltreArnaques = '';

// Barre d'étapes du module (retour Denis, 2026-09-05) : liste FIXE et
// toujours entièrement affichée, même principe que CT_ETAPES
// (modules/coherence-transversale/ui.js, implémentation de référence
// LANGAGE_VISUEL_COMMUN 5bis) et COMPARER_NAV_ETAPES - jamais le nom du
// module lui-même en première pastille (ça ne dit rien : on est
// évidemment dans le module), toujours des zones réelles de navigation.
// Le module n'étant pas un parcours linéaire mais un centre avec 3 zones
// parallèles (rayons, orienteur, outils), la coche « fait » d'une zone
// non visitée reste approximative si on saute directement à une autre -
// même limite qu'un sommaire classique face à une navigation libre,
// largement compensée par la cohérence avec le reste d'ERIP.
var COMPRENDRE_LE_CADRE_ETAPES = [
  { label: 'Accueil', icone: '&#127968;' },
  { label: 'Un rayon', icone: '&#128203;' },
  { label: 'Affiner ma recherche', icone: '&#128269;' },
  { label: 'Outils', icone: '&#128202;' }
];

// Nombre de trimestres passés que l'on tente de charger pour l'archive
// (8 = 2 ans) - un simple fetch() par mois candidat, tolérant au 404 des
// mois pas encore publiés. Pas de manifeste séparé à tenir à jour : le
// nom de fichier EST l'information (décision VEILLE_PROMPTS.md 5bis),
// même principe que le README de rayon pour les fiches.
var COMPRENDRE_LE_CADRE_NB_TRIMESTRES_ARCHIVE = 8;

// Table déterministe de l'orienteur « Par où commencer ? » (décision 19
// de la maquette). Une case cochée affiche toujours le même rayon,
// jamais un tri par pertinence, jamais un avis sur la personne. Clés =
// vrais id de rayon (rayon: dans le frontmatter des fiches), pas les
// clés de démo de la maquette (qui utilisait "contrats" au lieu de
// "emploi", et n'avait aucune case pour "accompagnement" - corrigé ici,
// voir échange du 2026-09-04).
var ORIENTEUR_CASES = [
  { r: 'emploi', libelle: "J'ai une question sur mon contrat de travail" },
  { r: 'former', libelle: 'Je veux me former ou changer de métier' },
  { r: 'accompagnement', libelle: "Je cherche à être accompagné vers l'emploi" },
  { r: 'creer', libelle: 'Je veux créer mon activité' },
  { r: 'employeurs', libelle: "Je veux comprendre le point de vue d'un employeur" },
  { r: 'jeunes', libelle: "J'ai moins de 26 ans" },
  { r: 'seniors', libelle: "J'ai plus de 50 ans, je pense à ma fin de carrière ou à la retraite" },
  { r: 'handicap', libelle: 'J\'ai un souci de santé qui gêne mon travail' },
  { r: 'etranger', libelle: "Je viens d'un autre pays" },
  { r: 'justice', libelle: 'Je sors de détention' },
  { r: 'budget', libelle: "J'ai des dettes, des difficultés d'argent" },
  { r: 'mobilite', libelle: "Je n'ai pas de moyen de transport" },
  { r: 'logement', libelle: "J'ai un problème de logement" },
  { r: 'garde', libelle: "J'ai un problème de garde d'enfant" },
  { r: 'francais', libelle: 'Je comprends mal le français écrit' },
  { r: 'juridique', libelle: "J'ai un litige, un problème de droit" },
  { r: 'sante', libelle: "Je n'arrive pas à trouver un médecin près de chez moi" }
];

// ============================================================
// « Affiner ma recherche » : la recherche libre en deux temps.
// Conception : docs/CHANTIER_COMPRENDRE_LE_CADRE_RECHERCHE_LIBRE.md,
// maquette docs/MAQUETTE_COMPRENDRE_LE_CADRE_RECHERCHE_LIBRE_2026-09-06.html
// (validée par Denis le 2026-09-06). Comble le 2e temps de l'orienteur,
// laissé « hors périmètre » lors des 7 étapes et jamais repris.
// ============================================================

// Questions posées par le code à l'étape « creuser », un jeu par rayon
// (décision Denis 2026-09-06 : elles ne peuvent pas être les mêmes pour
// tous les sujets). Le code affiche les questions des rayons auxquels
// appartiennent les sous-chapitres cochés, plus les 4 universelles.
// Garde-fou : jamais de question sur la santé, la situation familiale
// précise, les revenus chiffrés, le statut administratif. Les rayons
// handicap / etranger / justice ont un garde-fou renforcé (on interroge
// le besoin, jamais la condition de la personne).
var COMPRENDRE_LE_CADRE_QUESTIONS_UNIVERSELLES = [
  "Depuis combien de temps êtes-vous dans cette situation ?",
  "Avez-vous déjà fait une démarche à ce sujet ?",
  "Est-ce urgent (une échéance, une date limite) ?"
];
var COMPRENDRE_LE_CADRE_QUESTIONS_RAYON = {
  emploi: [
    "Quel type de contrat (CDI, CDD, intérim, apprentissage) ?",
    "Êtes-vous en poste, ou le contrat est-il terminé ou en cours de rupture ?",
    "Depuis combien de temps dans l'entreprise ?"
  ],
  former: [
    "Êtes-vous salarié, demandeur d'emploi, ou sans activité ?",
    "Avez-vous une idée précise de formation, ou cherchez-vous encore ?",
    "Visez-vous un diplôme, ou surtout des compétences ?"
  ],
  accompagnement: [
    "Êtes-vous inscrit à France Travail ?",
    "Avez-vous déjà un conseiller ou un référent ?",
    "Percevez-vous le RSA ?"
  ],
  creer: [
    "Avez-vous un projet précis, ou explorez-vous encore ?",
    "Êtes-vous demandeur d'emploi avec des droits au chômage ?",
    "Activité artisanale, commerciale, ou de services ?"
  ],
  employeurs: [
    "Votre question porte sur : les obligations légales, le coût d'une embauche, ou la fin d'un contrat ?",
    "Cherchez-vous à comprendre une situation précise avec un employeur, ou une question plus générale ?"
  ],
  jeunes: [
    "Quel âge avez-vous ?",
    "Êtes-vous en études, en emploi, ou sans solution ?",
    "Avez-vous un diplôme ?"
  ],
  seniors: [
    "Êtes-vous en emploi, en recherche d'emploi, ou déjà en retraite ?",
    "Votre question porte sur : aménager votre fin de carrière, partir en retraite, ou continuer à travailler en étant retraité ?",
    "Avez-vous déjà fait le point sur vos droits (relevé de carrière, entretien retraite) ?"
  ],
  handicap: [
    "Avez-vous une reconnaissance de travailleur handicapé, ou une demande en cours ?",
    "Êtes-vous en poste, en arrêt, ou en recherche d'emploi ?"
  ],
  etranger: [
    "Sur quoi porte votre question : le séjour, le travail, les diplômes, le permis, la nationalité ?"
  ],
  justice: [
    "Êtes-vous encore en détention, en aménagement de peine, ou déjà sorti ?",
    "Avez-vous un suivi par un service pénitentiaire d'insertion et de probation ?"
  ],
  budget: [
    "S'agit-il de dettes, d'un découvert, d'un refus de banque, ou d'une aide d'urgence ?",
    "Avez-vous déjà contacté un point conseil budget ou un travailleur social ?",
    "Percevez-vous le RSA ?"
  ],
  mobilite: [
    "Avez-vous le permis de conduire ?",
    "Avez-vous un véhicule, même en panne ?",
    "Le besoin est-il lié à un emploi précis avec une date, ou plus général ?"
  ],
  logement: [
    "Êtes-vous locataire, hébergé, sans logement, ou menacé d'expulsion ?",
    "Avez-vous déjà une dette de loyer ?",
    "Avez-vous déposé une demande de logement social ?"
  ],
  garde: [
    "Quel âge a l'enfant : moins de 3 ans, 3 à 6 ans, déjà scolarisé ?",
    "Élevez-vous seul votre enfant ?",
    "Le besoin est-il régulier, ponctuel, ou en horaires décalés ?"
  ],
  francais: [
    "Est-ce pour la vie quotidienne, pour un titre de séjour ou la nationalité, ou pour le travail ?",
    "Avez-vous déjà passé un test ou suivi une formation de français ?"
  ],
  juridique: [
    "De quel type de litige s'agit-il : employeur, administration, discrimination, autre ?",
    "Avez-vous reçu un courrier officiel avec un délai ?",
    "Avez-vous déjà consulté un point-justice ou un avocat ?"
  ],
  sante: [
    "Cherchez-vous un médecin traitant, un dentiste, ou un autre professionnel de santé ?",
    "Avez-vous déjà essayé l'Annuaire santé de l'Assurance maladie, ou contacté votre CPAM ?"
  ],
  armees: [
    "Cherchez-vous à vous engager, à découvrir les armées par un volontariat, ou à rejoindre la réserve ?",
    "Avez-vous déjà pris contact avec un centre d'information et de recrutement des forces armées ?"
  ],
  'fonction-publique': [
    "Visez-vous un concours, un recrutement sans concours, ou un contrat ?",
    "Êtes-vous déjà agent public, titulaire ou contractuel ?"
  ],
  agriculture: [
    "Souhaitez-vous créer une exploitation, en reprendre une, ou êtes-vous déjà exploitant ?",
    "Votre exploitation est-elle touchée par un aléa climatique, comme la sécheresse ?"
  ],
  'parents-separes': [
    "La pension alimentaire est-elle fixée par un jugement ou par un accord ?",
    "Le parent qui doit la verser la paie-t-il en partie, en retard ou pas du tout ?"
  ]
};

// Socle des textes de recherche. NE PAS RÉÉCRIRE : reprise mot pour mot
// des briques éprouvées de l'outil de veille (outils/veille.html :
// socleRecherche() et TON ; docs/VEILLE_PROMPTS.md pour la ligne « pas
// d'avis / pas de ton alarmiste »). Décision Denis 2026-09-06 : ne rien
// inventer. Si ces textes changent dans veille.html, les reporter ici
// (dette de duplication B.8 de docs/BRIQUES_COMMUNES.md). Deux ajouts
// Denis 2026-09-06 : « réponds toujours en français » et le bloc
// [REFORMULATION] (le public écrit souvent avec des fautes, on lui montre
// qu'on l'a compris avant de chercher).
function _comprendreLeCadreSocleRecherche() {
  return "Nous sommes le " + _comprendreLeCadreDateLongue(new Date().toLocaleDateString('sv-SE')) + ". "
    + "Recherche web obligatoire : si tu ne peux pas consulter le web, dis-le et ne réponds pas. "
    + "N'utilise que des pages que tu as réellement ouvertes. Ne fabrique jamais une adresse, un numéro "
    + "de texte (NOR, JORFTEXT, ELI, « décret n° ... ») ni une date : si tu ne l'as pas vu dans un "
    + "résultat, écris « à vérifier » à la place. Certains sites officiels (Légifrance, ministères, "
    + "France Travail, immigration.interieur) bloquent parfois la lecture automatique : appuie-toi alors "
    + "sur les relais qui les republient (service-public.gouv.fr, vie-publique.fr, l'Unédic) et signale "
    + "clairement chaque point que tu n'as pas pu confirmer sur la source primaire.";
}
var COMPRENDRE_LE_CADRE_TON_RECHERCHE =
  "Réponds toujours en français. Écris pour une personne réelle qui va te lire, pas pour un système. "
  + "Phrases courtes. Jamais condescendant, jamais un pavé technique. Commence par le cas concret. "
  + "Ton posé, clair, un peu chaleureux : ni administratif, ni familier. Développe chaque sigle une fois. "
  + "Pas de classement, pas de recommandation, aucun avis sur la situation de la personne, aucun ton "
  + "alarmiste : tu expliques, elle décide.";

// État de la recherche libre en cours. Volontairement HORS de
// `_comprendreLeCadreEtat` et NON persisté : décision Denis 2026-09-06,
// rien n'est gardé (on ignore le temps écoulé entre deux ouvertures et ce
// qui aura changé dans la loi ; une réponse ancienne serait un risque).
// Vit en mémoire de page uniquement ; remis à zéro seulement par
// « Nouvelle recherche » : revenir en arrière n'efface rien (consigne 728).
var _comprendreLeCadreRecherche = null;
function _comprendreLeCadreRechercheNeuve() {
  _comprendreLeCadreRecherche = {
    texteLibre: '', casesCochees: [],
    reformulation: '', sujets: [], questionsAssistant: [],
    sujetsChoisis: [], reponsesQuestions: {}, contexteLibre: '',
    brutReponse1: '', brutReponse2: ''
  };
}
function _comprendreLeCadreRechercheCourante() {
  if (!_comprendreLeCadreRecherche) { _comprendreLeCadreRechercheNeuve(); }
  return _comprendreLeCadreRecherche;
}

// Icône (Bootstrap Icons, cohérent avec le reste d'ERIP - jamais un
// emoji brut en dur dans le rendu final, contrairement à la maquette
// statique), titre ET description courte ("quoi") de chaque rayon.
// Seule source de vérité pour l'accueil du module ET les résultats de
// l'orienteur : jamais un deuxième jeu de titres à tenir à jour ailleurs.
// "quoi" repris tel quel de la maquette validée (docs/MAQUETTE_SE_TENIR_
// INFORME_PARCOURS_2026-09-03.html, span.quoi) - décision Denis
// 2026-09-05 : montrer sur l'accueil ce que chaque rayon couvre
// concrètement, sans attendre le chargement des vraies fiches (qui reste
// exclu de l'accueil, voir ARCHITECTURE_TECHNIQUE.md).
var RAYON_LABEL = {
  emploi: { icone: 'bi-briefcase', titre: 'Emploi et contrats',
    quoi: "Période d'essai, rupture conventionnelle, CDD, CDI, intérim et intérim d'insertion." },
  former: { icone: 'bi-mortarboard', titre: 'Se former et se reconvertir',
    quoi: "Compte personnel de formation, préparation à l'emploi, validation des acquis, démission-reconversion, période de reconversion." },
  accompagnement: { icone: 'bi-people', titre: "L'accompagnement et les structures de l'insertion",
    quoi: "France Travail, Mission Locale, Cap emploi, structures d'insertion par l'activité économique, clause sociale, plan local pour l'insertion." },
  creer: { icone: 'bi-rocket-takeoff', titre: 'Créer son activité',
    quoi: "Micro-entreprise, société, coopérative d'activité et d'emploi, aides à la création." },
  employeurs: { icone: 'bi-building', titre: 'Employeurs et entrepreneurs',
    quoi: "Ce que représente une embauche pour un employeur : obligations, coût réel, période d'essai, licenciement, aides pour recruter." },
  jeunes: { icone: 'bi-person-walking', titre: 'Moins de 26 ans',
    quoi: "Mission Locale et contrat d'engagement jeune, école de la deuxième chance, EPIDE, service civique, obligation de formation des 16-18 ans, écoles de production, accompagnement intensif jeunes." },
  seniors: { icone: 'bi-hourglass-split', titre: 'Travailler après 50 ans et retraite',
    quoi: "Aménager sa fin de carrière, la retraite progressive, le cumul emploi-retraite, le départ et la mise à la retraite, où s'informer sur ses droits." },
  handicap: { icone: 'bi-universal-access-circle', titre: 'Handicap et emploi',
    quoi: "Reconnaissance (RQTH), dossier MDPH, médecin traitant et médecine du travail, AGEFIPH, Cap emploi, aménagement de poste." },
  etranger: { icone: 'bi-globe2', titre: "Venir de l'étranger",
    quoi: "Droit au travail selon le titre de séjour, reconnaissance des diplômes, permis de conduire, naturalisation, démarches en préfecture." },
  justice: { icone: 'bi-door-open', titre: 'Justice : sortie de détention',
    quoi: "Service pénitentiaire d'insertion et de probation, aménagement de peine, casier, reprise d'un parcours vers l'emploi." },
  budget: { icone: 'bi-cash-coin', titre: 'Budget, dettes, droits sociaux',
    quoi: "Surendettement, point conseil budget, dossier Banque de France, microcrédit, RSA et prime d'activité, cumul avec un emploi, MSA." },
  mobilite: { icone: 'bi-car-front', titre: 'Mobilité',
    quoi: "Permis, permis annulé et récupération de points, garage solidaire, achat de voiture, aide France Travail à la mobilité, location solidaire, transport à la demande." },
  logement: { icone: 'bi-house', titre: 'Logement',
    quoi: "Action Logement, garantie Visale, fonds de solidarité pour le logement, hébergement temporaire." },
  garde: { icone: 'bi-balloon', titre: "Garde d'enfant",
    quoi: "Crèche à vocation d'insertion, halte-garderie, aide de la CAF, garde ponctuelle pour un entretien." },
  francais: { icone: 'bi-book', titre: 'Apprendre le français',
    quoi: "Formation de français langue étrangère, cours de l'OFII, ateliers sociolinguistiques, français à visée professionnelle." },
  juridique: { icone: 'bi-bank', titre: 'Questions juridiques',
    quoi: "Conseil de prud'hommes, tribunal administratif, défenseur des droits, aide juridictionnelle, radiation d'une entreprise, litige avec l'administration." },
  sante: { icone: 'bi-heart-pulse', titre: 'Accès aux soins',
    quoi: "Trouver un médecin traitant, un dentiste ou un autre professionnel de santé, comprendre le désert médical, la CPAM." },
  armees: { icone: 'bi-shield-check', titre: "Armées",
    quoi: "S'engager dans l'armée, volontariat dans les armées, réserve opérationnelle, centre d'information et de recrutement des forces armées (CIRFA)." },
  'fonction-publique': { icone: 'bi-flag', titre: "Fonction publique",
    quoi: "Concours, recrutement sans concours, contrat, apprentissage dans la fonction publique, compte personnel de formation des agents publics, recrutement des personnes handicapées." },
  agriculture: { icone: 'bi-tree', titre: "Agriculture",
    quoi: "S'installer en agriculture, dotation aux nouveaux et jeunes agriculteurs, guichet unique d'installation, indemnité après la sécheresse, chambre d'agriculture." },
  'parents-separes': { icone: 'bi-signpost-split', titre: "Parents séparés",
    quoi: "Pension alimentaire non versée, paiement direct de la pension, allocation de soutien familial (ASF)." }
};

// Groupement des 21 rayons en 4 familles pour l'écran d'accueil, même
// ordre et mêmes familles que l'accueil général d'ERIP
// (data/metiers.js, cartes[]) : « Emploi et parcours », « Situations et
// publics », « Lever un frein du quotidien », « Faire valoir ses
// droits ». Ordre interne à chaque famille repris de la maquette
// (docs/MAQUETTE_SE_TENIR_INFORME_PARCOURS_2026-09-03.html). « employeurs »
// ajouté le 2026-09-12 (Denis) : un 3e regard (bénéficiaire, professionnel,
// employeur), rattaché à « Emploi et parcours » comme « creer » (l'autre
// rayon qui regarde le monde du travail depuis l'autre côté). « sante »
// ajouté le 2026-09-13 (Denis) : nouveau rayon, aucun des 15 precedents ne
// couvrait l'acces aux soins / desert medical.
// « armees », « fonction-publique », « agriculture » et « parents-separes » ajoutes le 2026-11-03 (Denis, partie D du dossier Cloud) : fiches
// regroupees depuis les rayons emploi, handicap, creer et garde, identifiants de fiches inchanges. Dans « Qui fait quoi » depuis le 2026-11-03 sauf « fonction-publique » (MT_RAYONS, sous-branches de MT_SOUS_BRANCHES).
var COMPRENDRE_LE_CADRE_FAMILLES = [
  { titre: 'Emploi et parcours', rayons: ['emploi', 'former', 'accompagnement', 'creer', 'employeurs', 'armees', 'fonction-publique', 'agriculture'] },
  { titre: 'Situations et publics', rayons: ['jeunes', 'seniors', 'handicap', 'etranger', 'justice', 'budget', 'sante'] },
  { titre: 'Lever un frein du quotidien', rayons: ['mobilite', 'logement', 'garde', 'parents-separes', 'francais'] },
  { titre: 'Faire valoir ses droits', rayons: ['juridique'] }
];

// Une case cochée = son propre id de rayon, aucune indirection. Cette
// fonction garde seulement l'ordre d'affichage (celui de
// ORIENTEUR_CASES), au cas où le DOM les rendrait dans un autre ordre.
function _comprendreLeCadreRayonsPourCasesCochees(idsCoches) {
  return ORIENTEUR_CASES
    .filter(function (c) { return idsCoches.indexOf(c.r) !== -1; })
    .map(function (c) { return c.r; });
}

// ============================================================
// DONNÉES (chargement et analyse des fiches - jamais d'écriture,
// module de pure consultation)
// ============================================================

// Analyseur de frontmatter YAML, porté de parseFiche() (outils/veille.html)
// et complété pour couvrir tous les champs utilisés côté application
// (rayon, frein en booléen, statut, collecte, lexique en paires
// terme/définition, tags en liste courte [a, b, c]) - veille.html n'avait
// besoin que d'un sous-ensemble, adapté à son propre formulaire. Même
// technique (une passe de recherche par champ), jamais une dépendance à
// une librairie YAML pour un format aussi restreint et entièrement
// maîtrisé (86 fiches, toutes écrites à la main sur le même gabarit).
function _comprendreLeCadreParserFiche(texteMd) {
  var m = texteMd.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!m) { return null; }
  var entete = m[1];
  var f = {
    id: '', rayon: '', titre: '', pour_qui: '', territoire: '', statut: 'actif',
    frein: false, verifie_le: '', tags: [], lexique: [], voir_aussi_lexique: [], voir_aussi_chiffres: '', phrase_generale: '', maj_resume: '', sources: [],
    ce_qui_change_souvent: [], revisions: [], collecte: '', corps: (m[2] || '').trim()
  };
  // TACHE (extension Chiffres, 2026-09-12) : phrase courte optionnelle
  // (ex. "Comment on est embauché ici"), affichee sur le bouton "Pour
  // aller plus loin -> Comprendre les chiffres" -- vide par defaut, jamais
  // devinee, meme principe que voir_aussi_lexique.
  // Consigne 95 (Denis, option 1 du 05/11/2026) : phrase_generale = phrase SANS chiffre, affichee a la place du texte quand la fiche a six mois ou plus.
  ['id', 'rayon', 'titre', 'pour_qui', 'territoire', 'statut', 'verifie_le', 'collecte', 'voir_aussi_chiffres', 'phrase_generale', 'maj_resume', 'abandonne_le', 'abandon_explication'].forEach(function (cle) {
    var mm = entete.match(new RegExp('^' + cle + ':\\s*(.+)$', 'm'));
    if (mm) { f[cle] = mm[1].trim().replace(/^"|"$/g, ''); }
  });
  var mFrein = entete.match(/^frein:\s*(true|false)/m);
  f.frein = !!(mFrein && mFrein[1] === 'true');
  var mTags = entete.match(/^tags:\s*\[([^\]]*)\]/m);
  if (mTags) { f.tags = mTags[1].split(',').map(function (t) { return t.trim(); }).filter(Boolean); }
  // TACHE (audit croise Lexique/Cadre/Chiffres, 2026-09-12) : liste simple
  // d'ids de fiches Lexique, affichee en "Pour aller plus loin" en bas de
  // fiche (voir _comprendreLeCadreRenduFiche) -- validee par Denis sur la
  // fiche emploi-csp avant generalisation. Volontairement vide par defaut :
  // rempli fiche par fiche, seulement quand un vrai lien existe, jamais
  // devine automatiquement.
  ['sources', 'ce_qui_change_souvent', 'revisions', 'voir_aussi_lexique'].forEach(function (cle) {
    f[cle] = _comprendreLeCadreExtraireListeYaml(entete, cle);
  });
  var reLex = /-\s*terme:\s*"?([^"\n]+?)"?\s*\n\s*definition:\s*"?([^"\n]+?)"?\s*(\n|$)/g, mm2;
  while ((mm2 = reLex.exec(entete))) { f.lexique.push({ terme: mm2[1].trim(), definition: mm2[2].trim() }); }
  return f;
}

// Même technique que extraireListe() (outils/veille.html) : lit une liste
// YAML simple ("- item") jusqu'à la prochaine clé de premier niveau.
function _comprendreLeCadreExtraireListeYaml(bloc, nom) {
  var lignes = bloc.split('\n'), dedans = false, out = [];
  for (var i = 0; i < lignes.length; i++) {
    if (new RegExp('^' + nom + '\\s*:').test(lignes[i])) { dedans = true; continue; }
    if (dedans) {
      if (/^[a-z_]+\s*:/.test(lignes[i]) && !/^\s*-/.test(lignes[i])) { break; }
      var it = lignes[i].replace(/^\s*[-*]\s*/, '').replace(/^"|"$/g, '').trim();
      if (it) { out.push(it); }
    }
  }
  return out;
}

// La liste des fiches d'un rayon n'est décrite nulle part ailleurs que
// dans le tableau "Les N fiches" du README.md de ce rayon (déjà tenu à
// jour à la main pour la relecture de Denis) : ce même tableau sert de
// manifeste pour l'application - une seule source de vérité, jamais un
// second fichier de liste à maintenir en parallèle qui pourrait diverger.
function _comprendreLeCadreExtraireIdsDepuisReadme(texteReadme) {
  var ids = [], re = /\|\s*`([a-z0-9-]+)`\s*\|/g, mm;
  while ((mm = re.exec(texteReadme))) { ids.push(mm[1]); }
  return ids;
}

// Charge et analyse toutes les fiches actives d'un rayon (jamais celles
// en statut "retire"), depuis le cache si déjà fait dans cette session.
// Formatage humain d'une date de vérification : "2026-09" -> "sept. 2026" ;
// "2026-10-13" -> "13 oct. 2026" ; toute autre forme rendue telle quelle.
// Mois abrégés en français avec point, sans ambiguïté possible entre jour
// et mois (retour Denis 2026-10-13 ; précédemment 2026-09-05 "je veux que
// les dates ressortent un peu plus").
var COMPRENDRE_LE_CADRE_MOIS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function _comprendreLeCadreDateFr(s) {
  var d = String(s || '').trim();
  var mAM = d.match(/^(\d{4})-(\d{2})$/);
  if (mAM) { return (COMPRENDRE_LE_CADRE_MOIS_FR[parseInt(mAM[2], 10) - 1] || mAM[2]) + ' ' + mAM[1]; }
  var mC = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (mC) { return (parseInt(mC[3], 10) === 1 ? '1er' : parseInt(mC[3], 10)) + ' ' + (COMPRENDRE_LE_CADRE_MOIS_FR[parseInt(mC[2], 10) - 1] || mC[2]) + ' ' + mC[1]; }
  return d;
}

// 'AAAA-MM-JJ' en toutes lettres : « 9 novembre 2026 », « 1er décembre 2026 » (la version courte de _comprendreLeCadreDateFr abrège le mois).
function _comprendreLeCadreDateLongue(s) {
  var m = String(s || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) { return _comprendreLeCadreDateFr(s); }
  var j = parseInt(m[3], 10);
  return (j === 1 ? '1er' : j) + ' ' + COMPRENDRE_LE_CADRE_MOIS_LONGS[parseInt(m[2], 10) - 1] + ' ' + m[1];
}

// Fiche à chiffres dont la dernière vérification date de six mois ou plus : on ne montre plus ses montants, durées et dates comme sûrs, on
// renvoie vers les sources officielles (même principe que le suivi à six mois des « En savoir plus » du Lexique). `aujourdhui` : 'AAAA-MM-JJ'.
var COMPRENDRE_LE_CADRE_SEUIL_MOIS_CHIFFRES = 6;
// Un texte « cite des chiffres » quand il contient un chiffre OU un nombre écrit en lettres devant une unité (« trente jours », « deux ans », « un mois »).
// MÊME MOTIF que REGEX_A_CHIFFRES de outils/veilleFiche.js (l'outil de veille) : tests/veilleFiche.test.js vérifie que les deux sont identiques.
var COMPRENDRE_LE_CADRE_MOTIF_CHIFFRES = '\\d|\\b(?:un|une)[ -](?:mois|an|ann[ée]e|semaine|jour|heure|euro)s?\\b|\\b(?:deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|mille)(?:[- ][a-zéèêû]+){0,2}[ -](?:mois|jours?|ans?|ann[ée]es?|semaines?|heures?|euros?|pour cent|salari[ée]s?)\\b';
function _comprendreLeCadreCiteDesChiffres(texte) {
  return new RegExp(COMPRENDRE_LE_CADRE_MOTIF_CHIFFRES, 'i').test(String(texte || ''));
}
function _comprendreLeCadreFichePerimee(f, aujourdhui) {
  if (f && f.statut === 'abandonne') { return false; }   // une fiche abandonnée reste telle qu'elle était (consigne 873)
  if (!f || !_comprendreLeCadreCiteDesChiffres(f.corps)) { return false; }
  var m = String(f.verifie_le || '').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/), a = String(aujourdhui || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m || !a) { return !!a; }
  var mois = (parseInt(a[1], 10) - parseInt(m[1], 10)) * 12 + (parseInt(a[2], 10) - parseInt(m[2], 10)) - (m[3] && parseInt(a[3], 10) < parseInt(m[3], 10) ? 1 : 0);
  return mois >= COMPRENDRE_LE_CADRE_SEUIL_MOIS_CHIFFRES;
}
function _comprendreLeCadreAujourdhui() {
  var d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function _comprendreLeCadreAvertissementPerime(f, aujourdhui) {
  if (!_comprendreLeCadreFichePerimee(f, aujourdhui || _comprendreLeCadreAujourdhui())) { return ''; }
  return '<div class="alert alert-warning comprendre-le-cadre-avertissement-perime" data-cadre-perime="oui" role="note">' +
    "<i class=\"bi bi-hourglass-split\"></i> Cette fiche n'a pas été vérifiée depuis plus de six mois. Pour ne pas vous donner un montant, une durée ou une date qui aurait changé, " +
    "ils ne sont plus affichés : avant toute démarche, consultez les sources officielles indiquées en bas de page.</div>";
}
// Phrase commune a toutes les fiches, sans chiffre : affichee tant qu'une fiche a chiffres n'a pas sa propre phrase generale. Ainsi aucune fiche n'est
// jamais laissee avec un chiffre perime, meme avant que toutes les phrases soient ecrites.
var COMPRENDRE_LE_CADRE_PHRASE_COMMUNE_PERIMEE = "Les montants, les durées et les dates de ce sujet changent régulièrement. Pour connaître ce qui s'applique aujourd'hui, " +
  "le plus sûr est de consulter les sources officielles indiquées plus bas, ou de demander à un conseiller.";
// Le texte que voit la personne : le texte precis tant que la fiche est a jour, sinon la phrase generale de la fiche (ou la phrase commune).
function _comprendreLeCadreCorpsAffiche(f, aujourdhui) {
  if (!_comprendreLeCadreFichePerimee(f, aujourdhui || _comprendreLeCadreAujourdhui())) { return /^## /m.test(String(f.corps || '')) ? _comprendreLeCadreRenduBlocsAide(f.corps, f.id) : _comprendreLeCadreRenduCorps(f.corps); }
  var phrase = String(f.phrase_generale || '').trim() || COMPRENDRE_LE_CADRE_PHRASE_COMMUNE_PERIMEE;
  return '<p data-cadre-phrase-generale="' + (String(f.phrase_generale || '').trim() ? 'fiche' : 'commune') + '">' + phrase + '</p>';
}

// La collecte d'un rayon a une section "sources:" au même format que
// "structures:" ("nom-court | titre lisible | url | date"). On en tire un
// nom lisible par nom-court, pour afficher sous chaque fiche le vrai
// libellé de la source plutôt que la clé technique.
function _comprendreLeCadreParserSourcesCollecte(texteCollecte) {
  var table = {};
  var fm = String(texteCollecte || '').match(/^---\s*\n([\s\S]*?)\n---/);
  if (!fm) { return table; }
  _comprendreLeCadreExtraireListeYaml(fm[1], 'sources').forEach(function (ligne) {
    var parts = ligne.split('|').map(function (p) { return p.trim().replace(/^"|"$/g, ''); });
    if (parts[0]) { table[parts[0]] = parts[1] || parts[0]; }
  });
  return table;
}

// Le titre affiché d'une source : celui de la collecte ; à défaut le nom du site, jamais son nom de code (constaté le 10/12/2026 : 64 sources s'affichaient en code).
function _comprendreLeCadreTitreSource(nom, titre, adresse) {
  if (titre) { return titre; }
  var site = /^https?:\/\/(?:www\.)?([^\/?#]+)/.exec(String(adresse || ''));
  return site ? 'Page du site ' + site[1] : 'Autre source';
}

// Pour chaque fiche de `fiches` (du rayon `id`) : le nom lisible de ses sources (collecte du rayon) et l'adresse, seulement si elle est vérifiée (LECONS 9.16). Renvoie une promesse.
// Une seule source : le chargement d'un rayon entier ET celui d'une seule fiche (page « Nouveautés ») passent par ici.
function _comprendreLeCadreResoudreSources(fiches, id) {
  var base = COMPRENDRE_LE_CADRE_BASE_CONTENU + id + '/';
  return Promise.all([
    fetch(base + id + '.collecte.md').then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }),
    new Promise(function (resolve) { _comprendreLeCadreChargerLiensVerifies(resolve, function () { resolve({}); }); })
  ]).then(function (res) {
    var titres = _comprendreLeCadreParserSourcesCollecte(res[0]);
    var liens = res[1] || {};
    fiches.forEach(function (f) {
      f.sourcesResolues = (f.sources || []).map(function (nom) {
        var l = liens[nom];
        var verifie = !!(l && l.dateVerification);
        return {
          nom: nom, titre: _comprendreLeCadreTitreSource(nom, titres[nom], l && l.url),
          url: verifie ? l.url : '', date: verifie ? l.dateVerification : '', verifie: verifie
        };
      });
    });
  });
}

// Charge UNE fiche (sans lire tout son rayon) pour l'afficher sur place dans la page « Nouveautés » ; lue une fois par session.
var _comprendreLeCadreCacheFicheSeule = {};
function _comprendreLeCadreChargerUneFiche(rayon, ficheId, onCharge, onErreur) {
  var cle = rayon + '/' + ficheId;
  if (_comprendreLeCadreCacheFicheSeule[cle]) { onCharge(_comprendreLeCadreCacheFicheSeule[cle]); return; }
  var deja = (_comprendreLeCadreCache[rayon] || []).filter(function (f) { return f.id === ficheId; })[0];
  if (deja) { _comprendreLeCadreCacheFicheSeule[cle] = deja; onCharge(deja); return; }
  fetch(COMPRENDRE_LE_CADRE_BASE_CONTENU + rayon + '/' + ficheId + '.md').then(function (r) {
    if (!r.ok) { throw new Error('fiche'); }
    return r.text();
  }).then(function (texte) {
    var f = _comprendreLeCadreParserFiche(texte);
    if (!f || f.statut === 'retire') { throw new Error('retiree'); }
    return _comprendreLeCadreResoudreSources([f], rayon).then(function () { _comprendreLeCadreCacheFicheSeule[cle] = f; onCharge(f); });
  }).catch(function () { onErreur(); });
}

// onCharge(fiches) / onErreur(message) - jamais d'exception qui remonte
// jusqu'à l'appelant, ce module reste silencieux sur ses propres échecs
// réseau et laisse l'écran l'expliquer simplement à la personne.
function _comprendreLeCadreChargerRayon(id, onCharge, onErreur) {
  if (_comprendreLeCadreCache[id]) { onCharge(_comprendreLeCadreCache[id]); return; }
  var base = COMPRENDRE_LE_CADRE_BASE_CONTENU + id + '/';
  fetch(base + 'README.md').then(function (reponse) {
    if (!reponse.ok) { throw new Error('readme'); }
    return reponse.text();
  }).then(function (texteReadme) {
    var ids = _comprendreLeCadreExtraireIdsDepuisReadme(texteReadme);
    if (!ids.length) { throw new Error('liste-vide'); }
    return Promise.all(ids.map(function (idFiche) {
      return fetch(base + idFiche + '.md').then(function (reponse) {
        if (!reponse.ok) { throw new Error('fiche-manquante'); }
        return reponse.text();
      });
    }));
  }).then(function (textes) {
    var fiches = textes.map(_comprendreLeCadreParserFiche).filter(function (f) {
      return f && f.statut !== 'retire';
    });
    // Résout les sources: de chaque fiche vers un nom lisible (collecte) et
    // une adresse cliquable si (et seulement si) elle a une date de
    // vérification dans liens-verifies.txt (LECONS 9.16). La collecte et
    // le registre manquants ne sont pas une erreur : la fiche s'affiche
    // alors avec les noms courts, sans lien.
    return _comprendreLeCadreResoudreSources(fiches, id).then(function () {
      _comprendreLeCadreCache[id] = fiches;
      onCharge(fiches);
    });
  }).catch(function () {
    onErreur();
  });
}

// Analyse le registre partagé liens-verifies.txt :
// "nom | adresse | date de vérification | portée" par ligne, une ligne
// "#" = commentaire ignoré. La 3e colonne vide veut dire adresse
// candidate jamais vérifiée à la main (LECONS 9.16) - le nom existe alors
// dans le registre mais reste sans adresse exploitable pour la personne.
// La 4e colonne (portée : national / region / 24 / 87) sert à
// "Près de chez moi" (voir CHANTIER_TERRITOIRE_REGION_DEPARTEMENT.md) ;
// vide = pas encore taguée, la structure s'affiche alors pour tout le
// monde comme avant (rétrocompatible).
function _comprendreLeCadreParserLiensVerifies(texte) {
  var table = {};
  texte.split('\n').forEach(function (ligne) {
    var l = ligne.trim();
    if (!l || l.charAt(0) === '#') { return; }
    var parts = l.split('|').map(function (p) { return p.trim(); });
    if (parts.length < 2 || !parts[0]) { return; }
    table[parts[0]] = { url: parts[1] || '', dateVerification: parts[2] || '', portee: (parts[3] || '').toLowerCase() };
  });
  return table;
}

// Charge (une seule fois pour toute la session) le registre partagé.
function _comprendreLeCadreChargerLiensVerifies(onCharge, onErreur) {
  if (_comprendreLeCadreCacheLiensVerifies) { onCharge(_comprendreLeCadreCacheLiensVerifies); return; }
  fetch(COMPRENDRE_LE_CADRE_CHEMIN_LIENS_VERIFIES).then(function (reponse) {
    if (!reponse.ok) { throw new Error('liens-verifies'); }
    return reponse.text();
  }).then(function (texte) {
    _comprendreLeCadreCacheLiensVerifies = _comprendreLeCadreParserLiensVerifies(texte);
    onCharge(_comprendreLeCadreCacheLiensVerifies);
  }).catch(function () { onErreur(); });
}

// Une entrée structures: de <rayon>.collecte.md est écrite
// "nom-du-lien | description | url-candidate | date-de-collecte" - le
// même format que sources: (voir outils/veille.html). "nom-du-lien" est
// une clé technique (ex. "ccas-mairie"), jamais affichée telle quelle :
// la description commence presque toujours par un nom lisible suivi de
// " : " et d'un complément (ex. "CCAS de la commune : aide sociale,
// domiciliation..."), séparés ici pour un affichage en deux niveaux.
// Quand la description n'a pas de " : ", elle sert de titre entier.
// L'adresse retenue vient toujours du registre liens-verifies.txt (voir
// _comprendreLeCadreChargerStructuresRayon), jamais de la 3e colonne de
// cette ligne, qui n'est qu'une adresse candidate au moment de la
// collecte, pas une adresse vérifiée.
function _comprendreLeCadreParserLigneStructure(ligne) {
  var parts = ligne.split('|').map(function (p) { return p.trim(); });
  var nom = parts[0] || '', description = parts[1] || '';
  var iSep = description.indexOf(' : ');
  var titre = iSep === -1 ? description : description.slice(0, iSep);
  var detail = iSep === -1 ? '' : description.slice(iSep + 3);
  return { nom: nom, titre: titre, detail: detail };
}

// Charge la liste "à qui s'adresser" d'un rayon : la collecte donne le
// nom et la description, le registre liens-verifies.txt donne l'adresse
// SI ET SEULEMENT SI elle a été vérifiée à la main (date non vide). Une
// structure dont l'adresse n'est pas encore vérifiée reste affichée
// (le nom et la description restent une information utile en soi),
// mais jamais sous forme de lien cliquable.
// Module « Qui fait quoi » (migration rayon par rayon, 2026-10-12) : pour un rayon migré (MT_RAYONS_MIGRES, modules/mon-territoire/logique.js), les structures
// nationales, régionales et de la Dordogne sont lues dans modules/mon-territoire/contenu/lieux.txt (une seule source de vérité) ; les lignes qui restent dans la
// collecte du rayon (Haute-Vienne, pas encore migrée) sont ajoutées. Un rayon pas encore migré garde sa lecture d'origine, inchangée.
function _comprendreLeCadreRayonLuDansLeRepertoire(id) {
  return typeof mtRayonMigre === 'function' && typeof mtParserLieux === 'function' && mtRayonMigre(id);
}

function _comprendreLeCadreChargerStructuresRayon(id, onCharge, onErreur) {
  var migre = _comprendreLeCadreRayonLuDansLeRepertoire(id);
  var cleCache = migre ? id + '|repertoire' : id;
  if (_comprendreLeCadreCacheStructures[cleCache]) { onCharge(_comprendreLeCadreCacheStructures[cleCache]); return; }
  var base = COMPRENDRE_LE_CADRE_BASE_CONTENU + id + '/';
  var lectures = [
    fetch(base + id + '.collecte.md').then(function (reponse) {
      if (!reponse.ok) { throw new Error('collecte'); }
      return reponse.text();
    }),
    new Promise(function (resolve, reject) {
      _comprendreLeCadreChargerLiensVerifies(resolve, reject);
    })
  ];
  // Le répertoire de « Qui fait quoi » est la SEULE source de l'adresse et de la date de vérification des structures qu'il contient (décision D14), y compris pour les rayons
  // pas encore migrés, qui gardent leur propre description. Pour un rayon pas migré, un répertoire illisible ne casse rien : la lecture d'origine suffit.
  if (typeof mtParserLieux === 'function') {
    lectures.push(fetch('modules/mon-territoire/contenu/lieux.txt').then(function (reponse) {
      if (!reponse.ok) { throw new Error('lieux'); }
      return reponse.text();
    }).catch(function (e) { if (migre) { throw e; } return ''; }));
    // Fiches « inaccessibles pour l'instant » (lien caché, message neutre) : s'il manque, aucune fiche n'est en attente.
    lectures.push(fetch('modules/mon-territoire/contenu/en-attente.txt').then(function (reponse) { return reponse.ok ? reponse.text() : ''; }).catch(function () { return ''; }));
    // Fiches à vérifier (non montrées) et points exacts de la carte, comme dans « Qui fait quoi ».
    ['a-verifier.txt', 'points-carte.txt'].forEach(function (nom) { lectures.push(fetch('modules/mon-territoire/contenu/' + nom).then(function (reponse) { return reponse.ok ? reponse.text() : ''; }).catch(function () { return ''; })); });
  }
  Promise.all(lectures).then(function (resultats) {
    var texteCollecte = resultats[0], liensVerifies = resultats[1];
    var fm = texteCollecte.match(/^---\s*\n([\s\S]*?)\n---/);
    var lignesStructures = fm ? _comprendreLeCadreExtraireListeYaml(fm[1], 'structures') : [];
    var structures = lignesStructures.map(_comprendreLeCadreParserLigneStructure).map(function (s) {
      var lien = liensVerifies[s.nom];
      var verifie = !!(lien && lien.dateVerification);
      return {
        id: s.nom, titre: s.titre, detail: s.detail,
        url: verifie ? lien.url : '', verifie: verifie,
        date: verifie ? lien.dateVerification : '',
        portee: (lien && lien.portee) || ''
      };
    });
    if (resultats.length > 2 && resultats[2]) {
      var aujourdhui = new Date().toISOString().slice(0, 10);
      var commune = (typeof mtCommuneInfoMemorisee === 'function') ? mtCommuneInfoMemorisee() : null;
      var toutesLignes = mtAppliquerAttente('lieux', mtParserLieux(resultats[2]).lignes, mtAttenteParCle(mtParserAttente(resultats[3] || '').lignes));
      var lignesRepertoire = mtAppliquerVerification('lieux', toutesLignes, resultats[4], resultats[5]);
      var montrees = {}, cachees = {};
      lignesRepertoire.forEach(function (l) { montrees[l.id] = true; });
      toutesLignes.forEach(function (l) { if (!montrees[l.id]) { cachees[l.id] = true; } });
      structures = structures.filter(function (x) { return !cachees[x.id]; });
      var parId = {};
      lignesRepertoire.forEach(function (l) { parId[l.id] = mtLieuEnStructure(l, aujourdhui, commune); });
      // Adresse, date, portée, type et couverture viennent du répertoire ; le texte reste celui du rayon.
      structures = structures.map(function (x) {
        var o = parId[x.id];
        return o ? { id: x.id, pointCarte: o.pointCarte, titre: x.titre, detail: x.detail, url: o.url, verifie: o.verifie, date: o.date, portee: o.portee, type: o.type, couvre: o.couvre, enAttente: o.enAttente, telephone: o.enAttente ? o.telephone : undefined } : x;
      });
      if (migre) {
        var duRepertoire = mtLieuxDuRayon(lignesRepertoire, id).map(function (l) { return parId[l.id]; });
        var dejaLa = duRepertoire.map(function (x) { return x.id; });
        structures = duRepertoire.concat(structures.filter(function (x) { return dejaLa.indexOf(x.id) === -1; }));
      }
    }
    _comprendreLeCadreCacheStructures[cleCache] = structures;
    onCharge(structures);
  }).catch(function () { onErreur(); });
}

// Mois (format "AAAA-MM") candidats, du plus récent (le mois en cours) au plus ancien, sur n mois. Avant le 09/11/2026 la fonction ne
// donnait que les fins de trimestre (juin, septembre...) : les fichiers mensuels du balayage (2026-10.md, 2026-11.md...) n'étaient
// jamais lus et les derniers changements officiels n'apparaissaient pas. Ce ne sont que des CANDIDATS : _comprendreLeCadreChargerDigests ne
// demande que ceux de la liste des mois publiés (digests.json, scripts/genererManifesteDigests.js), donc aucune erreur 404.
function _comprendreLeCadreMoisRecents(n) {
  var out = [];
  var d = new Date();
  var mois = d.getMonth() + 1, annee = d.getFullYear();
  for (var i = 0; i < n; i++) {
    out.push(annee + '-' + (mois < 10 ? '0' : '') + mois);
    mois -= 1;
    if (mois <= 0) { mois += 12; annee -= 1; }
  }
  return out;
}

// Un digest (balayage ou chiffres, même frontmatter) : periode/publie_le
// dans l'en-tête, le corps est du markdown libre volontairement peu
// contraint (rédigé à la main par Denis) - voir
// _comprendreLeCadreRenduDigest() pour son rendu, pas de parseur
// rigide par champ ici (le format du corps varie d'un digest à l'autre,
// contrairement au gabarit fixe d'une fiche).
function _comprendreLeCadreParserDigest(texteMd) {
  // Fins de ligne Windows (CRLF) : « . » ne traverse pas « \r », la liste des sources n'était lue que sur sa 1re ligne.
  texteMd = String(texteMd).replace(/\r\n/g, '\n');
  var m = texteMd.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!m) { return null; }
  var entete = m[1];
  var d = { periode: '', publie_le: '', corps: (m[2] || '').trim() };
  ['periode', 'publie_le'].forEach(function (cle) {
    var mm = entete.match(new RegExp('^' + cle + ':\\s*(.+)$', 'm'));
    if (mm) { d[cle] = mm[1].trim().replace(/^"|"$/g, ''); }
  });
  d.sources = _comprendreLeCadreParserSourcesDigest(entete);
  return d;
}

// Liste « sources: » de l'en-tête d'un digest (retour Denis 2026-10-15 :
// les sources consultées et leur date de contrôle n'étaient jamais
// affichées). Deux formats existent : « organisme | titre | [url](url) |
// date » et « clé-technique | titre | url | date ». On garde le titre
// lisible, l'adresse (si elle commence par http) et la date si présente.
function _comprendreLeCadreParserSourcesDigest(entete) {
  var m = entete.match(/^sources:\s*\n((?:[ \t]+-.*(?:\n|$))+)/m);
  if (!m) { return []; }
  return m[1].split('\n').map(function (ligne) {
    var s = ligne.replace(/^\s*-\s*/, '').trim().replace(/^"|"$/g, '');
    if (!s) { return null; }
    var parts = s.split(/\s\|\s/).map(function (p) { return p.trim(); });
    var date = /^\d{4}-\d{2}(-\d{2})?$/.test(parts[parts.length - 1]) ? parts.pop() : '';
    var url = '', titres = [];
    parts.forEach(function (p, i) {
      var mu = p.match(/(https?:\/\/[^\s)\]]+)/);
      if (mu && !url) { url = mu[1]; return; }
      if (i > 0 || parts.length === 1) { titres.push(p); }
    });
    var titre = titres.join(' | ') || parts[0] || '';
    return titre ? { titre: titre, url: url, date: date } : null;
  }).filter(Boolean);
}

// Charge tous les digests d'un dossier (balayage/, chiffres/) qui
// existent parmi les n derniers trimestres candidats, du plus récent au
// plus ancien. onCharge(digests) seulement si au moins un existe ;
// onErreur() sinon (aucun digest publié pour l'instant - message honnête
// côté écran, pas une erreur réseau à faire réessayer).
// `nbMois` (facultatif) limite la lecture aux n derniers mois : « Nouveautés » n'a besoin que du récent (voir comprendreLeCadreLireRecent).
function _comprendreLeCadreChargerDigests(dossier, onCharge, onErreur, nbMois) {
  // Sans limite demandée : dix ans, pour que les mesures arrêtées autrefois restent lisibles (consigne 874) ; seuls les mois publiés sont lus.
  var moisCandidats = _comprendreLeCadreMoisRecents(nbMois || COMPRENDRE_LE_CADRE_NB_TRIMESTRES_ARCHIVE * 15);
  var base = COMPRENDRE_LE_CADRE_BASE_CONTENU + dossier + '/';
  // Seuls les mois réellement publiés sont demandés (liste digests.json, modules/digests-publies/logique.js) : aucune erreur 404.
  var moisPublies = typeof digestsPubliesLireMois === 'function' ? digestsPubliesLireMois(base, moisCandidats) : Promise.resolve(moisCandidats);
  moisPublies.then(function (mois) {
    return Promise.all(mois.map(function (m) {
      return fetch(base + m + '.md').then(function (reponse) {
        return reponse.ok ? reponse.text() : null;
      }).catch(function () { return null; });
    }));
  }).then(function (textes) {
    var digests = [];
    textes.forEach(function (texte) {
      if (!texte) { return; }
      var d = _comprendreLeCadreParserDigest(texte);
      if (d) { digests.push(d); }
    });
    if (!digests.length) { onErreur(); return; }
    onCharge(digests);
  }).catch(function () { onErreur(); });
}

// Rendu minimal du corps d'une fiche : le corpus n'utilise que des
// paragraphes, du gras (**...**) et, parfois, de courtes listes à puces -
// jamais de titre, de lien ni de tableau dans le corps d'une fiche (voir
// docs/CONTENU_COMPRENDRE_LE_CADRE/, toutes rédigées sur ce même gabarit
// volontairement simple). Pas de dépendance à une librairie markdown pour
// un sous-ensemble aussi restreint et entièrement maîtrisé.
function _comprendreLeCadreRenduCorps(corps) {
  return corps.split(/\n\s*\n/).map(function (bloc) {
    var lignes = bloc.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var estListe = lignes.length > 0 && lignes.every(function (l) { return /^[-*]\s/.test(l); });
    if (estListe) {
      return '<ul>' + lignes.map(function (l) {
        return '<li>' + l.replace(/^[-*]\s/, '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</li>';
      }).join('') + '</ul>';
    }
    // Liste numérotée (« 1. », « 2. »...) : sans cela les points s'affichaient collés en un seul paragraphe (13/12/2026).
    if (lignes.length > 1 && lignes.every(function (l) { return /^\d+\.\s/.test(l); })) {
      return '<ol>' + lignes.map(function (l) {
        return '<li>' + l.replace(/^\d+\.\s+/, '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</li>';
      }).join('') + '</ol>';
    }
    return '<p>' + bloc.trim().replace(/\n/g, ' ').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</p>';
  }).join('');
}

// Fiche d'aide (maquette validée le 14/12/2026) : une fiche ordinaire dont le texte porte des intertitres « ## ». Le premier paragraphe reste libre,
// chaque intertitre devient un bloc. L'intertitre « En bref » désigne une fiche d'aide ; ses lignes « - Libellé : valeur » deviennent des cases.
// Une ligne « [Texte](fiche:rayon/identifiant) » devient un bouton, un paragraphe « > ... » un encart.
var COMPRENDRE_LE_CADRE_ICONES_BLOCS = {
  'En bref': 'bi-lightning-charge', 'Pour qui ?': 'bi-card-checklist', 'Les papiers à préparer': 'bi-folder2-open',
  'Comment ça se passe': 'bi-signpost-split', 'Où s\'adresser': 'bi-telephone', 'Avec quoi ça se cumule': 'bi-puzzle',
  'L’essentiel': 'bi-lightning-charge', 'Comment faire': 'bi-signpost-split'
};
var COMPRENDRE_LE_CADRE_BLOCS_DEMI = ['Les papiers à préparer', 'Comment ça se passe'];
function _comprendreLeCadreEstFicheAide(corps) { return /^## En bref[ \t]*\r?$/m.test(String(corps || '')); }
function _comprendreLeCadreRenduMorceauAide(morceau, titre) {
  var lignes = morceau.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
  if (!lignes.length) { return ''; }
  var reBouton = /^\[([^\]]+)\]\(fiche:([a-z0-9-]+\/[a-z0-9-]+)\)$/;
  if (lignes.every(function (l) { return reBouton.test(l); })) {
    return '<div class="d-flex flex-wrap gap-2 mb-2">' + lignes.map(function (l) {
      var m = reBouton.exec(l);
      return '<button type="button" class="btn btn-outline-secondary btn-sm" data-cadre-aide-fiche="' + m[2] + '"><i class="bi bi-journal-text" aria-hidden="true"></i> ' + m[1] + '</button>';
    }).join('') + '</div>';
  }
  if (lignes[0].charAt(0) === '>') {
    return '<div class="comprendre-le-cadre-encart mb-2">' + lignes.map(function (l) { return l.replace(/^>\s?/, ''); }).join(' ').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</div>';
  }
  if (titre === 'En bref' && lignes.every(function (l) { return /^-\s.+?\s:\s.+$/.test(l); })) {
    return '<div class="cc-aide-bref">' + lignes.map(function (l) {
      var m = /^-\s(.+?)\s:\s(.+)$/.exec(l);
      return '<div class="cc-aide-case-bref"><span>' + m[1] + '</span><strong>' + m[2] + '</strong></div>';
    }).join('') + '</div>';
  }
  return _comprendreLeCadreRenduCorps(morceau);
}
function _comprendreLeCadreRenduBlocsAide(corps, ficheId) {
  var parties = String(corps).replace(/\r\n/g, '\n').split(/^## +(.+?)[ \t]*$/m);
  var intro = parties[0].trim() ? '<div class="cc-aide-intro">' + _comprendreLeCadreRenduCorps(parties[0].trim()) + '</div>' : '';
  var blocs = '', verifAdresse = _comprendreLeCadreRenduVerifierAdresse(ficheId), verifPlacee = false;
  for (var i = 1; i < parties.length; i += 2) {
    var titre = parties[i];
    if (verifAdresse && !verifPlacee && titre === 'Comment ça se passe') { blocs += verifAdresse; verifPlacee = true; }
    var contenu = String(parties[i + 1] || '').trim().split(/\n\s*\n/).map(function (m) { return _comprendreLeCadreRenduMorceauAide(m, titre); }).join('');
    blocs += '<section class="cc-aide-bloc' + (COMPRENDRE_LE_CADRE_BLOCS_DEMI.indexOf(titre) !== -1 ? ' cc-aide-demi' : '') + '">' +
      '<h2 class="cc-aide-titre"><i class="bi ' + (COMPRENDRE_LE_CADRE_ICONES_BLOCS[titre] || 'bi-info-circle') + '" aria-hidden="true"></i> ' + titre + '</h2>' + contenu + '</section>';
  }
  if (verifAdresse && !verifPlacee) { blocs += verifAdresse; }
  return intro + '<div class="cc-aide-grille">' + blocs + '</div>';
}

// « Vérifier une adresse » (consignes 953 et 954) : la personne ouvre le site officiel, tape son adresse là-bas (l'application ne la voit jamais),
// puis revient cliquer sur ce que le site a répondu. Rien n'est enregistré. Les chiffres ne sont jamais répétés ici : ils restent dans le texte de la fiche.
// Les fiches qui l'affichent et leurs questions : AIDES_VERIFIER_ADRESSE (data/aides.js).
var COMPRENDRE_LE_CADRE_VERIF_ADRESSE = {
  qpv: {
    question: 'Mon logement est-il dans un quartier prioritaire ?', qui: 'C’est l’adresse où vous habitez qui compte.',
    etape1: 'Tapez votre adresse sur le site officiel', bouton: 'Ouvrir l’outil officiel (SIG Ville)', url: 'https://sig.ville.gouv.fr/page/174',
    etape2: 'Que répond le site ?', oui: 'Mon adresse est dans un quartier prioritaire', non: 'Elle n’y est pas', nsp: 'Je n’arrive pas à savoir',
    reponses: {
      oui: '<p><strong>Vous faites partie des personnes visées par les heures d’insertion des marchés publics.</strong> Ce ne sont pas des aides versées : ce sont des heures de travail réservées, sur des chantiers, aux personnes éloignées de l’emploi.</p>' +
        '<p>Pour savoir s’il y en a près de chez vous, parlez-en à France Travail ou à la Mission locale. La phrase toute prête se trouve plus bas dans cette fiche, dans « Comment présenter votre demande ».</p>',
      non: '<p><strong>Cette adresse n’est pas dans un quartier prioritaire</strong>, donc ce motif ne s’applique pas à vous. D’autres situations peuvent ouvrir l’accès aux heures d’insertion : demandez à France Travail ou à la Mission locale.</p>',
      nsp: '<p>Pas de souci. Vous pouvez poser la question directement à France Travail ou à la Mission locale, avec votre adresse : ils savent la vérifier.</p>'
    }
  },
  frr: {
    question: 'L’entreprise est-elle dans une zone rurale aidée ?', qui: 'C’est la commune où vous travaillerez qui compte, pas celle où vous habitez. Si vous ne la connaissez pas encore, laissez cette question de côté.',
    etape1: 'Choisissez la commune de l’entreprise sur le simulateur officiel', bouton: 'Ouvrir le simulateur officiel (Service Public)', url: 'https://www.service-public.gouv.fr/simulateur/calcul/zonageFranceRuralitesRevitalisation',
    etape2: 'Que répond le simulateur ?', oui: 'La commune est en zone rurale aidée', non: 'Elle n’y est pas', nsp: 'Je n’arrive pas à savoir',
    reponses: {
      oui: '<p><strong>L’entreprise peut avoir moins de cotisations à payer, pendant une durée limitée, en vous embauchant</strong>, si elle remplit les conditions indiquées plus haut dans cette fiche. Rien n’est versé à la personne embauchée. C’est l’employeur qui fait la demande à la Dreets.</p>' +
        '<p>Si vous le souhaitez, vous pouvez le lui dire ; vous n’y êtes pas obligé.</p>',
      non: '<p><strong>La commune n’est pas en zone rurale aidée</strong>, donc cette exonération ne s’applique pas. L’entreprise peut avoir droit à d’autres aides, selon votre situation.</p>' +
        '<p><button type="button" class="btn btn-outline-secondary btn-sm" data-cadre-aide-fiche="employeurs/employeurs-aides-a-embauche"><i class="bi bi-journal-text" aria-hidden="true"></i> Les aides financières pour recruter</button></p>',
      nsp: '<p>Pas de souci. La Dreets ou le conseiller entreprise de France Travail peut vérifier avec l’employeur.</p>'
    }
  },
  // Pour créer son activité (ACRE) : c'est l'adresse où s'exerce l'activité qui compte, pas celle du logement (Service Public F11677, relue le 16/12/2026).
  'qpv-activite': {
    question: 'L’adresse de mon activité est-elle dans un quartier prioritaire ?', qui: 'C’est l’adresse où s’exerce l’activité qui compte, pas celle de votre logement. Si vous ne la connaissez pas encore, laissez cette question de côté.',
    etape1: 'Tapez l’adresse de l’activité sur le site officiel', bouton: 'Ouvrir l’outil officiel (SIG Ville)', url: 'https://sig.ville.gouv.fr/page/174',
    etape2: 'Que répond le site ?', oui: 'L’adresse de mon activité est dans un quartier prioritaire', non: 'Elle n’y est pas', nsp: 'Je n’arrive pas à savoir',
    reponses: {
      oui: '<p><strong>Vous pouvez demander l’ACRE, qui réduit vos cotisations sociales au démarrage.</strong> Il faudra justifier de l’adresse où s’exerce l’activité. Les autres conditions de l’ACRE, indiquées plus haut dans cette fiche, s’appliquent aussi.</p>',
      non: '<p><strong>Cette adresse n’est pas dans un quartier prioritaire</strong>, donc ce motif ne s’applique pas à vous. D’autres situations peuvent ouvrir droit à l’ACRE : elles sont indiquées plus haut.</p>',
      nsp: '<p>Pas de souci. Vous pouvez poser la question à l’Urssaf, qui traite la demande d’ACRE, avec l’adresse de l’activité.</p>'
    }
  },
  'frr-activite': {
    question: 'La commune de mon activité est-elle dans une zone rurale aidée ?', qui: 'C’est la commune où s’exerce l’activité qui compte, pas celle où vous habitez.',
    etape1: 'Choisissez la commune sur le simulateur officiel', bouton: 'Ouvrir le simulateur officiel (Service Public)', url: 'https://www.service-public.gouv.fr/simulateur/calcul/zonageFranceRuralitesRevitalisation',
    etape2: 'Que répond le simulateur ?', oui: 'La commune est en zone rurale aidée', non: 'Elle n’y est pas', nsp: 'Je n’arrive pas à savoir',
    reponses: {
      oui: '<p><strong>Vous pouvez demander l’ACRE, qui réduit vos cotisations sociales au démarrage.</strong> Il faudra justifier de l’adresse où s’exerce l’activité. Les autres conditions de l’ACRE s’appliquent aussi.</p>',
      non: '<p><strong>La commune n’est pas en zone rurale aidée</strong>, donc ce motif ne s’applique pas à vous. D’autres situations peuvent ouvrir droit à l’ACRE : elles sont indiquées plus haut.</p>',
      nsp: '<p>Pas de souci. Vous pouvez poser la question à l’Urssaf, qui traite la demande d’ACRE, avec l’adresse de l’activité.</p>'
    }
  }
};
function _comprendreLeCadreRenduVerifierAdresse(ficheId) {
  if (typeof AIDES_VERIFIER_ADRESSE === 'undefined' || !ficheId) { return ''; }
  var codes = (AIDES_VERIFIER_ADRESSE[ficheId] || []).filter(function (c) { return COMPRENDRE_LE_CADRE_VERIF_ADRESSE[c]; });
  if (!codes.length) { return ''; }
  var cartes = codes.map(function (c) {
    var v = COMPRENDRE_LE_CADRE_VERIF_ADRESSE[c];
    var boutons = ['oui', 'non', 'nsp'].map(function (r) {
      return '<button type="button" class="btn btn-outline-primary btn-sm" data-cadre-verif="' + c + ':' + r + '" aria-pressed="false">' + v[r] + '</button>';
    }).join('');
    var reponses = ['oui', 'non', 'nsp'].map(function (r) {
      return '<div class="cc-verif-reponse" data-cadre-verif-rep="' + c + ':' + r + '" hidden>' + v.reponses[r] + '</div>';
    }).join('');
    return '<div class="cc-verif-carte" data-cadre-verif-carte="' + c + '">' +
      '<h3 class="cc-verif-question">' + v.question + '</h3><p class="cc-verif-qui">' + v.qui + '</p>' +
      '<p class="cc-verif-etape">1. ' + v.etape1 + '</p><p class="mb-2">' + boutonExterneHtml(v.url, v.bouton, { petit: true }) + '</p>' +
      '<p class="cc-verif-etape">2. ' + v.etape2 + '</p><div class="d-flex flex-wrap gap-2">' + boutons + '</div>' + reponses + '</div>';
  }).join('');
  return '<section class="cc-aide-bloc" data-cadre-verifier-adresse="' + ficheId + '">' +
    '<h2 class="cc-aide-titre"><i class="bi bi-pin-map" aria-hidden="true"></i> ' + (codes.length > 1 ? 'Vérifier une adresse' : 'Vérifier mon adresse') + '</h2>' +
    '<p class="cc-verif-rassure"><strong>Votre adresse n’est jamais tapée dans cette application.</strong> Vous la saisissez sur le site officiel de l’État, dans un nouvel onglet. Vous revenez ensuite ici.</p>' +
    cartes + '</section>';
}
// Un clic sur « Oui / Non / Je n'arrive pas à savoir » montre la réponse correspondante de la même question (une seule à la fois).
function _comprendreLeCadreClicVerifierAdresse(evenement) {
  var bouton = evenement.target && evenement.target.closest ? evenement.target.closest('[data-cadre-verif]') : null;
  if (!bouton) { return; }
  var valeur = bouton.getAttribute('data-cadre-verif'), code = valeur.split(':')[0];
  var carte = bouton.closest('[data-cadre-verif-carte]');
  if (!carte) { return; }
  Array.prototype.forEach.call(carte.querySelectorAll('[data-cadre-verif]'), function (b) {
    var actif = b === bouton;
    b.setAttribute('aria-pressed', actif ? 'true' : 'false');
    b.classList.toggle('active', actif);
  });
  Array.prototype.forEach.call(carte.querySelectorAll('[data-cadre-verif-rep]'), function (r) {
    r.hidden = r.getAttribute('data-cadre-verif-rep') !== valeur;
  });
}
if (typeof document !== 'undefined' && document.addEventListener) { document.addEventListener('click', _comprendreLeCadreClicVerifierAdresse); }

// « Une question sur cette aide » : la brique « Décrire ma situation » (modules/les-aides/situation.js), la même que sur la page Les aides (consignes 932 et 938).
// Le message est construit par la brique ; rien n'est enregistré et la réponse reste chez l'assistant en ligne.
function _comprendreLeCadreRenduQuestionAide(f) {
  if (typeof lesAidesSituationHtml !== 'function') { return ''; }
  var nom = function () { return typeof lesAidesSituationNomDepartement === 'function' ? lesAidesSituationNomDepartement(_comprendreLeCadreDepartementCourant()) : ''; };
  return '<div class="cc-aide-bloc mt-3" data-cadre-aide-question>' + lesAidesSituationHtml('fiche-' + f.id, {
    aide: f.titre,
    libelle: function () { return { bouton: 'J’ai une question sur cette aide', aide: 'Cumul avec une autre aide, votre statut, votre cas particulier…' }; },
    chips: function () { return nom() ? [{ id: 'dep', kind: 'dep', texte: nom(), affiche: 'Mon département : ' + nom() }] : []; },
    titreChoix: 'Ce que nous savons déjà',
    libelleTexte: 'Ma question',
    exemple: 'Par exemple : est-ce que je peux la recevoir si je travaille à temps partiel ?'
  }) + '</div>';
}
// « Où faire la demande » : la page officielle de l'aide (première source vérifiée de la fiche) et les guichets de SON département, tirés de « Qui fait quoi » (AIDES_GUICHETS, data/aides.js). Jamais vide : au pire, la page officielle.
function _comprendreLeCadreGuichetsDeLaFiche(f) {
  if (typeof AIDES_GUICHETS === 'undefined' || typeof AIDES_GUICHETS_TYPES === 'undefined') { return []; }
  return (AIDES_GUICHETS[f.id] || []).filter(function (c) { return AIDES_GUICHETS_TYPES[c]; }).map(function (c) {
    var t = AIDES_GUICHETS_TYPES[c];
    return { code: c, type: t[0], motif: t[1], libelle: t[2], etendu: !!t[3] };
  });
}
function _comprendreLeCadreRenduOuDemander(f) {
  var officielle = (f.sourcesResolues || []).filter(function (s) { return s.verifie && s.url; })[0];
  var guichets = _comprendreLeCadreGuichetsDeLaFiche(f);
  if (!officielle && !guichets.length) { return ''; }
  return '<div class="cc-aide-bloc mt-3" data-cadre-ou-demander="' + f.id + '">' +
    '<h2 class="cc-aide-titre"><i class="bi bi-geo-alt" aria-hidden="true"></i> Où faire la demande</h2>' +
    (officielle ? '<p class="mb-2">Pour faire la demande ou en savoir plus, la page officielle :</p><p class="mb-2">' + boutonExterneHtml(officielle.url, 'Ouvrir la page officielle', { petit: true }) + '</p>' : '') +
    (guichets.length ? '<p class="mb-1">Pour être reçu ou accompagné près de chez vous :</p><div data-cadre-ou-demander-zone></div>' : '') +
  '</div>';
}
// Remplit la zone des guichets une fois la fiche affichée (la liste de « Qui fait quoi » se charge à part).
function _comprendreLeCadreCompleterOuDemander(f, conteneur) {
  var zone = (conteneur || document).querySelector('[data-cadre-ou-demander-zone]');
  var guichets = _comprendreLeCadreGuichetsDeLaFiche(f);
  if (!zone || !guichets.length || typeof monTerritoireStructuresDesGuichets !== 'function') { return; }
  monTerritoireStructuresDesGuichets(guichets, function (rep) {
    if (!zone.isConnected) { return; }
    if (!rep) { return; }
    // En lecture sur place, le département se choisit ici même : jamais un renvoi vers une autre page.
    if (rep.sansDepartement && conteneur) { zone.innerHTML = _comprendreLeCadreRenduChoixDepartement(); return; }
    if (rep.sansDepartement) { zone.innerHTML = '<p class="small text-muted mt-2 mb-0">Indiquez votre département (en haut de la page « Les aides ») pour voir ici les structures près de chez vous.</p>'; return; }
    zone.innerHTML = (rep.html || '<p class="small text-muted mt-2 mb-0">Aucune structure de cette liste n\'est enregistrée pour votre département : la page officielle ci-dessus indique où s\'adresser.</p>') +
      (conteneur ? '<p class="mt-2 mb-0"><button type="button" class="btn btn-sm btn-outline-secondary" data-cc-dep-changer="1">Changer de département</button></p>' : '');
  });
}
function _comprendreLeCadreRenduChoixDepartement() {
  var ouverts = typeof mtDepartementsOuverts === 'function' ? mtDepartementsOuverts() : [];
  return '<p class="mb-1 mt-2">Choisissez votre département :</p><p class="mb-0">' + ouverts.map(function (d) {
    return '<button type="button" class="btn btn-sm btn-outline-primary me-2 mb-1" data-cc-dep="' + d.code + '">' + d.nom + ' (' + d.code + ')</button>';
  }).join('') + '</p>';
}
var _comprendreLeCadreFichesSurPlace = {};
function _comprendreLeCadreRenduOuAdresser(f) {
  if (!_comprendreLeCadreRenduOuDemander(f)) { return ''; }
  _comprendreLeCadreFichesSurPlace[f.id] = f;
  var libelle = _comprendreLeCadreGuichetsDeLaFiche(f).length ? 'Où s’adresser près de chez vous' : 'Où faire la demande';
  return '<div class="mt-3" data-cc-ou-adresser="' + f.id + '">' +
    '<button type="button" class="btn btn-primary btn-sm" data-cc-ou-adresser-bouton="1" aria-expanded="false"><i class="bi bi-geo-alt" aria-hidden="true"></i> ' + libelle + '</button>' +
    '<div data-cc-ou-adresser-bloc hidden></div></div>';
}
// Les clics du bloc « Où s'adresser » : déplier, choisir ou changer de département.
function _comprendreLeCadreClicOuAdresser(vise) {
  var ensemble = vise.closest('[data-cc-ou-adresser]');
  if (!ensemble) { return false; }
  var f = _comprendreLeCadreFichesSurPlace[ensemble.getAttribute('data-cc-ou-adresser')], bloc = ensemble.querySelector('[data-cc-ou-adresser-bloc]');
  if (!f || !bloc) { return false; }
  var remplir = function () { bloc.innerHTML = _comprendreLeCadreRenduOuDemander(f); _comprendreLeCadreCompleterOuDemander(f, bloc); };
  var ouvrir = vise.closest('[data-cc-ou-adresser-bouton]');
  if (ouvrir) {
    bloc.hidden = !bloc.hidden;
    ouvrir.setAttribute('aria-expanded', bloc.hidden ? 'false' : 'true');
    if (!bloc.hidden) { remplir(); }
    return true;
  }
  var dep = vise.closest('[data-cc-dep]');
  if (dep) { if (typeof memoriserDepartementRessources === 'function') { memoriserDepartementRessources(dep.getAttribute('data-cc-dep')); } remplir(); return true; }
  if (vise.closest('[data-cc-dep-changer]')) { var zone = bloc.querySelector('[data-cadre-ou-demander-zone]'); if (zone) { zone.innerHTML = _comprendreLeCadreRenduChoixDepartement(); } return true; }
  return false;
}
// Chemin suivi d'une fiche à l'autre (consigne 975) : « Retour » ramène à la fiche ou à la page d'où la personne vient, jamais dans un module qu'elle n'a pas choisi.
function _comprendreLeCadreEtapeCourante() {
  var e = _comprendreLeCadreEtat;
  return { rayon: e.rayon, ficheId: e.ficheId, fiches: e.fiches, depuisAides: !!e.depuisAides };
}
function _comprendreLeCadreLibelleRetourFiche() {
  var e = _comprendreLeCadreEtat, pile = e.pile || [], p = pile[pile.length - 1];
  if (!p) { return e.depuisAides ? 'Retour aux aides' : 'Retour au rayon'; }
  if (p.externe) { return 'Retour à « ' + p.externe.label + ' »'; }
  if (p.ficheId === e.ficheId) { return p.depuisAides ? 'Retour aux aides' : 'Retour à « Comprendre le cadre »'; }
  return 'Retour à la fiche précédente';
}
function _comprendreLeCadreOuvrirFicheLieeAide(reference) {
  var parties = String(reference).split('/'), rayon = parties[0], id = parties[1], e = _comprendreLeCadreEtat;
  var pile = e.ecran === 'fiche' ? (e.pile || []).concat([_comprendreLeCadreEtapeCourante()]) : [];
  var ici = e.ecran === 'fiche' && e.rayon === rayon && (e.fiches || []).some(function (f) { return f.id === id; });
  if (ici) {
    e.pile = pile;
    e.ficheId = id;
    pageComprendreLeCadre();
    window.scrollTo(0, 0);
    return;
  }
  // Fiche lue depuis « Les aides » : la fiche liée s'ouvre de la même façon (une seule fiche lue, jamais l'écran de « Comprendre le cadre »).
  if (e.ecran === 'fiche' && e.depuisAides) { _comprendreLeCadreOuvrirFicheDepuisAides(rayon, id, pile); return; }
  if (e.ecran === 'fiche') {
    _comprendreLeCadreChargerRayon(rayon, function (fiches) {
      e.rayon = rayon; e.fiches = fiches; e.ficheId = id; e.depuisAides = false; e.pile = pile;
      pageComprendreLeCadre();
      window.scrollTo(0, 0);
    }, function () { comprendreLeCadreOuvrirFiche(rayon, id); });
    return;
  }
  comprendreLeCadreOuvrirFiche(rayon, id);
}
// Sous une fiche d'aide lue dans « Comprendre le cadre » : la question à un assistant en ligne se pose dans « Les aides » (consigne 975).
function _comprendreLeCadreRenduRenvoiAides() {
  return '<div class="comprendre-le-cadre-encart mt-3" data-cadre-renvoi-aides>' +
    '<p class="mb-2">Une question sur votre situation ? Dans « Les aides », vous pouvez affiner votre recherche et préparer un message pour un assistant en ligne.</p>' +
    '<button type="button" class="btn btn-primary btn-sm" data-cadre-voir-dans-aides="1"><i class="bi bi-life-preserver" aria-hidden="true"></i> Voir cette aide dans « Les aides »</button></div>';
}
// Lecture sur place (page Nouveautés) : un bouton vers une autre aide la déplie juste en dessous, sans changer de page.
function _comprendreLeCadreDeplierFicheLiee(bouton, reference, lecture) {
  var rangee = bouton.parentNode, suivant = rangee.nextSibling;
  while (suivant && suivant.getAttribute && suivant.getAttribute('data-cc-deplie')) {
    if (suivant.getAttribute('data-cc-deplie') === reference) {
      suivant.hidden = !suivant.hidden;
      bouton.setAttribute('aria-expanded', suivant.hidden ? 'false' : 'true');
      return;
    }
    suivant = suivant.nextSibling;
  }
  var parties = String(reference).split('/'), rayon = parties[0], id = parties[1];
  var panneau = document.createElement('div');
  panneau.className = 'cc-aide-deplie';
  panneau.setAttribute('data-cc-deplie', reference);
  panneau.textContent = 'Chargement...';
  rangee.parentNode.insertBefore(panneau, rangee.nextSibling);
  bouton.setAttribute('aria-expanded', 'true');
  _comprendreLeCadreChargerUneFiche(rayon, id, function (f) {
    panneau.innerHTML = '<h3 class="h6 mb-2">' + _comprendreLeCadreEchapper(f.titre || '') + '</h3>' + _comprendreLeCadreRenduFiche(f, true) + _comprendreLeCadreRenduSuiteFiche(rayon, f) +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-cc-refermer="1"><i class="bi bi-chevron-up" aria-hidden="true"></i> Replier</button>';
    _comprendreLeCadreBrancherSuite(panneau, rayon, id, lecture._ccOpts || {});
    var fermer = panneau.querySelector(':scope > [data-cc-refermer]');
    if (fermer) { fermer.addEventListener('click', function () { panneau.hidden = true; bouton.setAttribute('aria-expanded', 'false'); bouton.focus(); }); }
  }, function () {
    panneau.removeAttribute('data-cc-deplie');   // un échec peut être retenté
    panneau.textContent = 'Cette fiche ne peut pas s’afficher pour l’instant.';
  });
}
// Les boutons placés sous une fiche lue sur place.
function _comprendreLeCadreBrancherSuite(conteneur, rayon, id, opts) {
  var bf = conteneur.querySelector('[data-cc-vers-fiche]'), br = conteneur.querySelector('[data-cc-vers-rayon]'), ba = conteneur.querySelector('[data-cc-vers-aides]');
  var chemin = opts.retour ? [{ externe: { label: opts.label, retour: opts.retour } }] : [];
  if (bf) { bf.addEventListener('click', function () { comprendreLeCadreOuvrirFiche(rayon, id, opts.label, opts.route, opts.retour, false, chemin); }); }
  if (br) { br.addEventListener('click', function () { comprendreLeCadreOuvrirRayonDepuis(rayon, opts.label, opts.route, opts.retour); }); }
  if (ba) { ba.addEventListener('click', function () {
    if (opts.retour && typeof definirRetourModuleExterne === 'function') { definirRetourModuleExterne(opts.label, opts.retour, opts.route, 'les-aides'); }
    _comprendreLeCadreOuvrirFicheDepuisAides(rayon, id, chemin);
  }); }
}
// Un seul écouteur pour toutes les fiches d'aide, où qu'elles soient lues (écran du module, lecture sur place depuis les Nouveautés).
function _comprendreLeCadreClicAide(evenement) {
  var vise = evenement.target && evenement.target.closest ? evenement.target : null;
  if (!vise) { return; }
  if (_comprendreLeCadreClicOuAdresser(vise)) { return; }
  if (vise.closest('[data-cadre-voir-dans-aides]')) {
    var e = _comprendreLeCadreEtat, etape = _comprendreLeCadreEtapeCourante(), pile = e.pile || [];
    if (typeof definirRetourModuleExterne === 'function') {
      definirRetourModuleExterne('Comprendre le cadre', function () {
        e.ecran = 'fiche'; e.rayon = etape.rayon; e.ficheId = etape.ficheId; e.fiches = etape.fiches; e.depuisAides = false; e.pile = pile;
        naviguerVers('comprendre-le-cadre');
      }, 'comprendre-le-cadre', 'les-aides');
    }
    _comprendreLeCadreOuvrirFicheDepuisAides(e.rayon, e.ficheId, pile.concat([etape]));
    return;
  }
  var cible = vise.closest('[data-cadre-aide-fiche]');
  if (!cible) { return; }
  var lecture = cible.closest('[data-cc-lecture]');
  if (lecture) { _comprendreLeCadreDeplierFicheLiee(cible, cible.getAttribute('data-cadre-aide-fiche'), lecture); return; }
  _comprendreLeCadreOuvrirFicheLieeAide(cible.getAttribute('data-cadre-aide-fiche'));
}
if (typeof document !== 'undefined' && document.addEventListener) { document.addEventListener('click', _comprendreLeCadreClicAide); }

// Un lien « [titre](https://...) » devient une adresse cliquable (retour
// Denis 2026-09-14), même icône et mêmes attributs que les sources de
// fiche ; **gras** devient <strong>.
function _comprendreLeCadreDigestGras(s) {
  return s
    .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, function (tout, titre, url) {
      // Jamais de mot souligné cliquable : un lien devient un bouton à cadre (consigne 153, 07/11/2026).
      return typeof boutonExterneHtml === 'function' ? boutonExterneHtml(url, titre, { petit: true }) : tout;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

// Découpe le corps libre d'un digest en domaines (## domaine) et
// changements (### intitulé), sans rien rendre : une seule lecture du
// texte pour le rendu ET pour les décomptes (nombre de changements de
// l'accueil et du résumé). Un changement = { titre, blocs } ; un bloc =
// liste, note en italique ou paragraphe. Les blocs hors changement
// (« Rien de nouveau retenu ») vont dans `notes` du domaine.
function _comprendreLeCadreDecouperDigest(corps) {
  var corpsSansTitre = (corps || '').replace(/^#\s+.*(\r?\n|$)/, '');
  var domaines = [], domaineCourant = null, itemCourant = null, listeCourante = null;
  function assurerDomaine() {
    if (!domaineCourant) { domaineCourant = { nom: '', items: [], notes: [] }; domaines.push(domaineCourant); }
  }
  // Où pousser le prochain bloc : dans le changement en cours s'il y en a
  // un, sinon dans les notes « libres » du domaine.
  function cible() { assurerDomaine(); return itemCourant ? itemCourant.blocs : domaineCourant.notes; }
  corpsSansTitre.split('\n').forEach(function (ligneBrute) {
    var ligne = ligneBrute.trim();
    if (!ligne) { listeCourante = null; return; }
    var mH2 = ligne.match(/^##\s+(.+)$/);
    if (mH2) { domaineCourant = { nom: mH2[1].trim(), items: [], notes: [] }; domaines.push(domaineCourant); itemCourant = null; listeCourante = null; return; }
    var mH3 = ligne.match(/^###\s+(.+)$/);
    if (mH3) { assurerDomaine(); itemCourant = { titre: mH3[1].trim(), blocs: [] }; domaineCourant.items.push(itemCourant); listeCourante = null; return; }
    var mListe = ligne.match(/^[-*]\s+(.+)$/);
    if (mListe) { var nv = { type: 'liste', lignes: [mListe[1]] }; cible().push(nv); listeCourante = nv; return; }
    if (listeCourante) { listeCourante.lignes.push(ligne); return; }
    var mItalique = ligne.match(/^_(.+)_$/);
    // Une note en italique referme le changement en cours : elle
    // s'adresse au domaine entier. Refermer AVANT d'appeler cible()
    // (bug trouvé le 2026-09-14).
    if (mItalique) { itemCourant = null; cible().push({ type: 'italique', texte: mItalique[1] }); return; }
    cible().push({ type: 'paragraphe', texte: ligne });
  });
  // Décision de Denis (2026-10-15) : une information « à vérifier » risque
  // d'être fausse, elle n'est JAMAIS affichée. Seuls les changements dont
  // toutes les dates et références ont été contrôlées (le mot « à vérifier »
  // a été retiré du fichier) apparaissent, avec leur marque verte.
  domaines.forEach(function (d) {
    d.items = d.items.filter(function (it) { return !_comprendreLeCadreChangementAVerifier(it); });
  });
  return domaines;
}

function _comprendreLeCadreChangementAVerifier(item) {
  var texte = [item.titre].concat(item.blocs.map(function (b) {
    return b.type === 'liste' ? b.lignes.join(' ') : (b.texte || '');
  })).join(' ');
  return /à vérifier|a verifier/i.test(texte);
}

// ============================================================
// « Ce qui a changé récemment » : UNE SEULE LISTE de changements, lue de deux façons (consigne 186 de Denis, 09/11/2026, maquette
// docs/maquettes/maquette-ce-qui-a-change-recemment-2026-11-09.html) : la vue « Récemment » (les 60 derniers jours et ce qui est à venir) et la
// vue « Par trimestre » (la même liste rangée par trimestre). Chaque changement porte UNE date, celle où il s'applique (la plus tardive entre
// « en vigueur » et « publié » de sa ligne « Type : »), à défaut sa date de vérification : jamais un fichier « trimestre » à fabriquer,
// jamais un titre ou une date de publication figés. Les fichiers balayage/AAAA-MM.md ne sont plus qu'un moyen de ranger ce qu'on dépose.
// ============================================================
var COMPRENDRE_LE_CADRE_JOURS_RECENT = 60;
var COMPRENDRE_LE_CADRE_JOURS_NOUVEAU = 7;
var COMPRENDRE_LE_CADRE_MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Valeur d'un champ « Nom : valeur » d'un changement (Type, Vérifié le...), '' s'il n'existe pas.
function _comprendreLeCadreChampBloc(item, champ) {
  var re = new RegExp('^' + champ + '\\s*:\\s*(.+)$', 'i'), v = '';
  item.blocs.forEach(function (b) {
    if (v || b.type !== 'paragraphe') { return; }
    var m = b.texte.match(re);
    if (m) { v = m[1].trim(); }
  });
  return v;
}

// Les dates écrites en toutes lettres (« 1er juin 2026 ») sont lues comme les autres : sans cela, la carte prenait le mois de publication du fichier (SMIC du 1er juin affiché « Depuis le 1er septembre », corrigé le 10/12/2026).
var _COMPRENDRE_LE_CADRE_MOIS_ECRITS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function _comprendreLeCadreDatesEnChiffres(texte) {
  return String(texte || '').replace(/(^|[^0-9])(1er|[0-9]{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) ([0-9]{4})/gi, function (tout, avant, jour, mois, an) {
    return avant + an + '-' + ('0' + (_COMPRENDRE_LE_CADRE_MOIS_ECRITS.indexOf(mois.toLowerCase()) + 1)).slice(-2) + '-' + ('0' + parseInt(jour, 10)).slice(-2);
  });
}

// Les dates AFFICHÉES d'un changement, lues dans sa ligne « Type » (décisions de Denis, 10/12/2026) : `vigueur` (en vigueur, applicable), `publie` (le texte est dit publié) et, à défaut,
// `presente` (présenté, expliqué ou annoncé ; une actualité qui parle du texte n'est pas sa publication). `nature` = le reste de la ligne, rien n'est perdu. Une date absente n'est jamais inventée.
// Le rangement par mois n'utilise pas ceci : il garde _comprendreLeCadreDateChangement().
function _comprendreLeCadreDatesDuType(valeur) {
  var enIso = function (t) { return _comprendreLeCadreDatesEnChiffres(t).replace(/(^|[^0-9])([0-9]{2})\/([0-9]{2})\/([0-9]{4})/g, '$1$4-$3-$2'); };
  var derniere = function (re, texte) { var m, d = ''; while ((m = re.exec(texte)) !== null) { d = m[1]; } return d; };
  var vigueur = '', publie = '', presente = '', nature = [];
  var JOUR = '\\d{4}-\\d{2}-\\d{2}';
  var pures = [
    new RegExp('^publi(é|ée|és|ées|cation)( au (journal|bulletin) officiel[^0-9]*?)?( le| du)? ' + JOUR + '$', 'i'),
    new RegExp('^(entrée )?en vigueur( prévue)? le ' + JOUR + '$', 'i'),
    new RegExp('^application (au|le) ' + JOUR + '$', 'i'),
    new RegExp('^applicables? à compter du ' + JOUR + '$', 'i'),
    new RegExp('^(présentée?|expliquée?) par .+ le ' + JOUR + '$', 'i'),
    new RegExp('^annoncée? le ' + JOUR + '$', 'i')
  ];
  String(valeur || '').replace(/\.\s*$/, '').split(/[,;]\s*(?![^()]*\))/).forEach(function (segment) {
    var s = segment.trim(), t = enIso(s);
    if (!s) { return; }
    vigueur = derniere(/(?:en vigueur|applicables?|application (?:au|le|à compter))[^,;]*?(\d{4}-\d{2}-\d{2})/gi, t) || vigueur;
    var pub = derniere(/publi(?:é|ée|és|ées|cation)[^,;]*?(\d{4}-\d{2}-\d{2})/gi, t);
    if (pub) { if (/actualité/i.test(s)) { presente = presente || pub; } else { publie = publie || pub; } }
    presente = presente || derniere(/(?:présentée?s?|expliquée?s?|annoncée?s?)[^,;]*?(\d{4}-\d{2}-\d{2})/gi, t);
    if (!pures.some(function (re) { return re.test(t); })) { nature.push(s); }
  });
  var texte = nature.join(', ').replace(/\d{4}-\d{2}-\d{2}/g, function (d) { return _comprendreLeCadreDateFr(d); });
  return { vigueur: vigueur, publie: publie, presente: publie ? '' : presente, nature: texte.charAt(0).toUpperCase() + texte.slice(1) };
}

// Les pastilles de dates, colorées (légende : _comprendreLeCadreRenduLegende). `entete` = dans le bandeau d'une carte : date courte, cliquable comme filtre sur « Nouveautés », masquée quand la carte est ouverte.
function _comprendreLeCadrePastillesDates(d, aujourdhui, entete) {
  var pastille = function (classe, icone, avant, jour) {
    var lib = _comprendreLeCadreDateFr(jour);
    return '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--' + classe + (entete ? ' cc-date-entete" data-pastille="date" data-valeur="' + jour + '" data-libelle="' + lib : '') + '">' +
      '<i class="bi ' + icone + '" aria-hidden="true"></i>' + avant + (entete ? lib : _comprendreLeCadreDateLongue(jour)) + '</span>';
  };
  return (d.vigueur ? (d.vigueur > aujourdhui ? pastille('a', 'bi-hourglass-split', 'À partir du ', d.vigueur) : pastille('vig', 'bi-check-circle-fill', 'En vigueur depuis le ', d.vigueur)) : '') +
    (d.publie ? pastille('pub', 'bi-file-earmark-text', 'Texte publié le ', d.publie) : (d.presente ? pastille('pub', 'bi-file-earmark-text', 'Présenté le ', d.presente) : ''));
}

// La légende « Comprendre les cartes », rangée derrière un bouton fermé au départ (Denis, 10/12/2026), au-dessus des listes (« Nouveautés » et « Ce qui a changé récemment »).
// `avecCartes` : les listes en cartes, qui ont aussi des fiches et des bords de couleur (pas la vue « Par trimestre »). `avecDessin` : les cartes qui montrent le dessin de leur thème (« Nouveautés »).
function _comprendreLeCadreRenduLegende(avecCartes, avecDessin) {
  var ligne = function (repere, texte) { return '<li>' + repere + '<span>' + texte + '</span></li>'; };
  var p = function (classe, icone, mot) { return '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--' + classe + '">' + (icone ? '<i class="bi ' + icone + '" aria-hidden="true"></i>' : '') + mot + '</span>'; };
  var bord = function (sorte) { return '<span class="cc-bord cc-bord--' + sorte + '" aria-hidden="true"></span>'; };
  var partie = function (titre, lignes) { return '<p class="cc-legende-titre">' + titre + '</p><ul>' + lignes + '</ul>'; };
  var dates = ligne(p('vig', 'bi-check-circle-fill', 'En vigueur depuis'), 'S’applique déjà.') +
    ligne(p('a', 'bi-hourglass-split', 'À partir du'), 'Pour plus tard.') +
    ligne(p('pub', 'bi-file-earmark-text', 'Texte publié le'), 'Sortie du texte.') +
    ligne(p('disc', 'bi-chat-dots', 'En discussion'), 'Pas encore décidé.') +
    ligne(p('vig', 'bi-check2', 'Voté'), 'Adopté par le Parlement, pas encore publié au Journal officiel.') +
    ligne(p('vig', 'bi-check2-all', 'Confirmé'), 'Publié au Journal officiel : c’est officiel.') +
    ligne(p('aban', 'bi-x-circle', 'Abandonné'), 'Arrêté ou annulé.') +
    (avecCartes ? ligne(p('v', '', 'Nouvelle fiche'), 'Fiche toute neuve.') + ligne(p('m', '', 'Fiche mise à jour'), 'Fiche modifiée.')
      : ligne('<span class="comprendre-le-cadre-chg-nouveau"><i class="bi bi-stars" aria-hidden="true"></i> Nouveau</span>', 'Moins de 7 jours.'));   // sans bords, la pastille dit le « Nouveau »
  var bords = !avecCartes ? '' : partie('Le bord des cartes',
    ligne(bord('nouveau'), 'Nouveau : moins de 7 jours.') +
    ligne(bord('avenir'), 'À venir.') +
    ligne(bord('discussion'), 'En discussion.') +
    ligne(bord('abandon'), 'Abandonné.') +
    ligne(bord('autre'), 'Les autres, rangées par mois.')) +
    (avecDessin ? partie('Le dessin du thème', ligne('<span class="nv-icone" aria-hidden="true"><i class="bi bi-briefcase"></i></span>', 'Le thème de la carte.')) : '');
  return '<details class="cc-legende' + (avecCartes ? ' cc-legende--cartes' : '') + '"><summary><i class="bi bi-info-circle" aria-hidden="true"></i> Comprendre les cartes<i class="bi bi-chevron-down cc-legende-fleche" aria-hidden="true"></i></summary>' +
    '<div class="cc-legende-boite"><div>' + partie(avecCartes ? 'Les dates et les fiches' : 'Les dates', dates) + '</div>' + (bords ? '<div>' + bords + '</div>' : '') + '</div></details>';
}

// Date d'un changement ('AAAA-MM-JJ') : la plus tardive des dates « en vigueur » (ou « applicable », « application au ») et « publié » de sa ligne Type ; sinon la première date de cette ligne ;
// sinon sa date de vérification ; sinon `repli`.
function _comprendreLeCadreDateChangement(item, repli) {
  var type = _comprendreLeCadreDatesEnChiffres(_comprendreLeCadreChampBloc(item, 'Type')), dates = [], m;
  var re = /(?:en vigueur|publi(?:é|ée|és|ées|cation)|applicables?|application (?:au|le|à compter))[^,;]*?(\d{4}-\d{2}-\d{2})/gi;
  while ((m = re.exec(type)) !== null) { dates.push(m[1]); }
  if (!dates.length) { m = type.match(/\d{4}-\d{2}-\d{2}/); if (m) { dates.push(m[0]); } }
  if (!dates.length) { m = _comprendreLeCadreChampBloc(item, 'Vérifié le').match(/\d{4}-\d{2}-\d{2}/); if (m) { dates.push(m[0]); } }
  if (!dates.length && repli) { dates.push(repli); }
  return dates.sort().pop() || '';
}

// Texte complet d'un changement (consigne 426) : lignes « Détail : ... » du balayage, une par élément, dans l'ordre. Un élément commence par « # » (intertitre),
// « > libellé = valeur » (ligne du rappel de la situation actuelle), « ! » (note datée du rappel) ou rien (paragraphe). Rend [{ t: 'h'|'r'|'n'|'p', ... }].
function _comprendreLeCadreDetailsDuChangement(item) {
  var liste = [];
  (item.blocs || []).forEach(function (b) {
    if (b.type !== 'paragraphe') { return; }
    var m = b.texte.match(/^D[ée]tail\s*:\s*(.+)$/i);
    if (!m) { return; }
    var t = m[1].trim(), c;
    if ((c = t.match(/^#\s+(.+)$/))) { liste.push({ t: 'h', texte: c[1] }); }
    else if ((c = t.match(/^>\s*(.+?)\s+=\s+(.+)$/))) { liste.push({ t: 'r', libelle: c[1], valeur: c[2] }); }
    else if ((c = t.match(/^!\s*(.+)$/))) { liste.push({ t: 'n', texte: c[1] }); }
    else { liste.push({ t: 'p', texte: t }); }
  });
  return liste;
}

// HTML du texte complet : intertitres, paragraphes, et le rappel (lignes « libellé = valeur » suivies de leur note datée) dans un encadré.
function _comprendreLeCadreRenduDetail(details) {
  var e = _comprendreLeCadreEchapper, g = _comprendreLeCadreDigestGras, html = '', i = 0;
  while (i < details.length) {
    var d = details[i];
    if (d.t === 'h') { html += '<h3>' + g(e(d.texte)) + '</h3>'; i++; }
    else if (d.t === 'r') {
      var rows = '';
      while (i < details.length && details[i].t === 'r') { rows += '<dt>' + g(e(details[i].libelle)) + '</dt><dd>' + g(e(details[i].valeur)) + '</dd>'; i++; }
      var note = '';
      if (i < details.length && details[i].t === 'n') { note = '<div class="date"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> ' + g(e(details[i].texte)) + '</div>'; i++; }
      html += '<div class="comprendre-le-cadre-rappel"><dl>' + rows + '</dl>' + note + '</div>';
    }
    else if (d.t === 'n') { html += '<p class="small text-muted"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> ' + g(e(d.texte)) + '</p>'; i++; }
    else { html += '<p>' + g(e(d.texte)) + '</p>'; i++; }
  }
  return html;
}

// « Fiche liée : rayon/identifiant » (ligne facultative d'un changement officiel) : la fiche qui développe ce changement, lue sur place par un second
// niveau de lecture (consigne 425). Renvoie { rayon, id } ou null si la ligne est absente ou mal formée.
function _comprendreLeCadreFicheLiee(texte) {
  var m = String(texte || '').trim().match(/^([a-z0-9-]+)\/([a-z0-9-]+)$/);
  return m ? { rayon: m[1], id: m[2] } : null;
}

// Tous les changements de tous les fichiers chargés, en une seule liste, du plus récent au plus ancien. Un même changement déposé dans deux fichiers
// n'apparaît qu'une fois (le fichier le plus récent l'emporte). Rien d'« à vérifier » (déjà retiré par le découpage).
function _comprendreLeCadreAplatirChangements(digests) {
  var vus = {}, liste = [];
  (digests || []).forEach(function (dg) {
    var repli = /^\d{4}-\d{2}$/.test(dg.publie_le || '') ? dg.publie_le + '-01' : '';
    _comprendreLeCadreDecouperDigest(dg.corps).forEach(function (dom) {
      dom.items.forEach(function (it) {
        var cle = it.titre.toLowerCase().replace(/\s+/g, ' ').trim();
        if (vus[cle]) { return; }
        vus[cle] = true;
        var v = _comprendreLeCadreChampBloc(it, 'Vérifié le').match(/\d{4}-\d{2}-\d{2}/);
        liste.push({ domaine: dom.nom || 'Autres changements', titre: it.titre, blocs: it.blocs, date: _comprendreLeCadreDateChangement(it, repli), enVigueur: /^oui/i.test(_comprendreLeCadreChampBloc(it, 'Archive') || '') ? '' : _comprendreLeCadreDatesDuType(_comprendreLeCadreChampBloc(it, 'Type')).vigueur, verifie: (v && !/^oui/i.test(_comprendreLeCadreChampBloc(it, 'Archive') || '')) ? v[0] : '',   // archive : jamais « Nouveau » (consigne 874)
       
          ficheLiee: _comprendreLeCadreFicheLiee(_comprendreLeCadreChampBloc(it, 'Fiche liée')), detail: _comprendreLeCadreDetailsDuChangement(it) });
      });
    });
  });
  liste.sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
  return liste;
}

// Nombre de jours de `debut` à `fin` (dates 'AAAA-MM-JJ'), négatif si `fin` précède `debut`.
function _comprendreLeCadreJoursEntre(debut, fin) {
  var a = String(debut).split('-'), b = String(fin).split('-');
  return Math.round((Date.UTC(+b[0], +b[1] - 1, +b[2]) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000);
}

// « Nouveau » (consigne 741, décision de Denis du 08/12/2026, qui remplace celle du 09/11) : la MÊME règle que la page « Nouveautés » (nvEstRecent, modules/nouveautes/logique.js) :
// arrivé dans l'application depuis moins de 7 jours. Pour un changement, c'est le jour où il a été vérifié ici. Sans date de vérification : pas de marque.
function _comprendreLeCadreArriveRecemment(dateIso, aujourdhui) {
  if (!dateIso) { return false; }
  var j = _comprendreLeCadreJoursEntre(dateIso, aujourdhui);
  return j >= 0 && j < COMPRENDRE_LE_CADRE_JOURS_NOUVEAU;   // 7 jours : du jour même au 6e jour ; le 7e, la marque a disparu
}
// Une mesure qui commence à s'appliquer redevient « Nouveau » une semaine (consigne 1010).
function _comprendreLeCadreEstNouveau(c, aujourdhui) {
  var statut = _comprendreLeCadreStatut(c).code;
  return _comprendreLeCadreArriveRecemment(c.verifie, aujourdhui) ||
    (statut !== 'discussion' && statut !== 'abandonne' && _comprendreLeCadreArriveRecemment(c.enVigueur, aujourdhui));
}
// Décidée, mais sans date d'application (consigne 1010) : un vote sans date, ou une ligne Type qui dit « date pas encore fixée ». Elle reste dans « À venir ».
function _comprendreLeCadreAttendDate(c) {
  var type = _comprendreLeCadreChampBloc(c, 'Type'), statut = _comprendreLeCadreStatut(c).code;
  if ((statut !== 'vote' && statut !== 'confirme') || _comprendreLeCadreDatesDuType(type).vigueur) { return false; }
  return statut === 'vote' || /date pas encore fixée/i.test(type);
}
var _comprendreLeCadreMarqueNouveau = '<span class="comprendre-le-cadre-chg-nouveau"><i class="bi bi-stars" aria-hidden="true"></i> Nouveau</span>';

// Vue « Récemment » : ce qui est à venir (date après aujourd'hui, le plus proche d'abord) et ce qui s'applique depuis 60 jours ou moins, rangé par mois.
function _comprendreLeCadreVueRecente(liste, aujourdhui) {
  var avenir = [], mois = [], index = {}, nb = 0, nbNouveaux = 0;
  liste.forEach(function (c) {
    if (!c.date) { return; }
    var j = _comprendreLeCadreJoursEntre(c.date, aujourdhui);
    if (j < 0 || _comprendreLeCadreAttendDate(c)) { avenir.push(c); }
    else if (j <= COMPRENDRE_LE_CADRE_JOURS_RECENT) {
      var k = c.date.slice(0, 7);
      if (!index[k]) { index[k] = { cle: k, items: [] }; mois.push(index[k]); }
      index[k].items.push(c);
    } else { return; }
    nb++;
    if (_comprendreLeCadreEstNouveau(c, aujourdhui)) { nbNouveaux++; }
  });
  avenir.sort(function (a, b) {
    var sa = _comprendreLeCadreAttendDate(a), sb = _comprendreLeCadreAttendDate(b);
    if (sa !== sb) { return sa ? 1 : -1; }   // sans date fixée : à la fin
    return a.date > b.date ? 1 : (a.date < b.date ? -1 : 0);
  });
  return { avenir: avenir, mois: mois, nb: nb, nbNouveaux: nbNouveaux, depuis: _comprendreLeCadreDateMoinsJours(aujourdhui, COMPRENDRE_LE_CADRE_JOURS_RECENT) };
}

// 'AAAA-MM-JJ' moins n jours.
function _comprendreLeCadreDateMoinsJours(iso, n) {
  var f = String(iso).split('-');
  var d = new Date(Date.UTC(+f[0], +f[1] - 1, +f[2]) - n * 86400000);
  return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
}

// Bloc « Dans les fiches » : les fiches ajoutées ou mises à jour depuis 60 jours (fichier généré depuis le journal des modifications), la plus récente d'abord.
// Une fiche ajoutée dans la période est « nouvelle » (date d'ajout) ; sinon elle est « mise à jour » (date de sa dernière modification).
function _comprendreLeCadreFichesRecentesVue(fiches, aujourdhui) {
  var limite = _comprendreLeCadreDateMoinsJours(aujourdhui, COMPRENDRE_LE_CADRE_JOURS_RECENT);
  return (fiches || []).filter(function (f) { return f && f.date && f.date <= aujourdhui && f.date >= limite; }).map(function (f) {
    var nouvelle = !!(f.ajoutee && f.ajoutee >= limite && f.ajoutee <= aujourdhui);
    return { id: f.id, rayon: f.rayon, titre: f.titre, date: nouvelle ? f.ajoutee : f.date, nouvelle: nouvelle };
  }).sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
}

// Les fiches récentes, lues une fois par session (cache mémoire, jamais persisté). Un échec de lecture donne une liste vide : le bloc n'apparaît pas.
var _comprendreLeCadreFichesRecentes = null;
function _comprendreLeCadreChargerFichesRecentes(suite) {
  if (_comprendreLeCadreFichesRecentes) { suite(); return; }
  fetch(COMPRENDRE_LE_CADRE_CHEMIN_FICHES_RECENTES).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (l) {
    _comprendreLeCadreFichesRecentes = Array.isArray(l) ? l : [];
    suite();
  });
}

function _comprendreLeCadreTrimestreDe(iso) {
  var m = String(iso).match(/^(\d{4})-(\d{2})/);
  var a = +m[1], t = Math.floor((+m[2] - 1) / 3) + 1;
  return { cle: a + 'T' + t, annee: a, t: t };
}

// « 4e trimestre 2026 (octobre à décembre) »
function _comprendreLeCadreLibelleTrimestre(q) {
  return (q.t === 1 ? '1er' : q.t + 'e') + ' trimestre ' + q.annee + ' (' + COMPRENDRE_LE_CADRE_MOIS_LONGS[(q.t - 1) * 3] + ' à ' + COMPRENDRE_LE_CADRE_MOIS_LONGS[q.t * 3 - 1] + ')';
}

// Vue « Par trimestre » : les trimestres où il y a des changements, plus le trimestre en cours (même vide), du plus récent au plus ancien.
function _comprendreLeCadreTrimestres(liste, aujourdhui) {
  var par = {}, cles = [];
  var cour = _comprendreLeCadreTrimestreDe(aujourdhui);
  liste.forEach(function (c) {
    if (!c.date) { return; }
    var q = _comprendreLeCadreTrimestreDe(c.date);
    if (!par[q.cle]) { par[q.cle] = { cle: q.cle, annee: q.annee, t: q.t, items: [] }; cles.push(q.cle); }
    par[q.cle].items.push(c);
  });
  if (!par[cour.cle]) { par[cour.cle] = { cle: cour.cle, annee: cour.annee, t: cour.t, items: [] }; cles.push(cour.cle); }
  cles.sort().reverse();
  return cles.map(function (k) { par[k].enCours = k === cour.cle; par[k].avenir = k > cour.cle; return par[k]; });
}

// Date du dernier balayage : la plus récente date de vérification de la liste.
function _comprendreLeCadreDerniereMiseAJour(liste) {
  var d = '';
  liste.forEach(function (c) { if (c.verifie && c.verifie > d) { d = c.verifie; } });
  return d;
}

// Une source est « officielle » quand c'est le site d'une administration, du Parlement ou d'un organisme chargé de la mesure (consigne 853 : les
// médias sont cités aussi, et leur bouton ne doit jamais les présenter comme officiels).
var _COMPRENDRE_LE_CADRE_HOTES_OFFICIELS = /(^|\.)(gouv\.fr|assemblee-nationale\.fr|senat\.fr|service-public\.fr|caf\.fr|msa\.fr|ameli\.fr|francetravail\.fr|francetravail\.org|urssaf\.fr|banque-france\.fr|insee\.fr|cre\.fr|francecompetences\.fr|unedic\.org|europa\.eu)$/;
function _comprendreLeCadreHote(url) { var m = String(url).match(/^https?:\/\/([^\/?#]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, '') : ''; }

// Rendu des blocs d'un changement (ou des notes d'un domaine).
function _comprendreLeCadreDigestRenduBlocs(blocs, aujourdhui) {
  var gras = _comprendreLeCadreDigestGras;
  var html = '', dansUneListe = false;
  var aDesDates = blocs.some(function (b) { return b.type === 'paragraphe' && /^type\s*:/i.test(b.texte); });
  var plusieurs = blocs.filter(function (b) { return b.type === 'paragraphe' && /^source\s*:/i.test(b.texte); }).length > 1;
  var source = _comprendreLeCadreChampBloc({ blocs: blocs }, 'Source').match(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/);   // montrée avec la nature du texte ; le bouton reste à sa place
  blocs.forEach(function (b) {
    if (b.type === 'liste') {
      if (!dansUneListe) { html += '<ul>'; dansUneListe = true; }
      html += '<li>' + b.lignes.map(function (l, i) {
        return i === 0 ? gras(l) : '<span class="d-block small text-muted">' + gras(l) + '</span>';
      }).join('') + '</li>';
      return;
    }
    if (dansUneListe) { html += '</ul>'; dansUneListe = false; }
    if (b.type === 'italique') { html += '<p class="comprendre-le-cadre-digest-note text-muted fst-italic mb-2">' + gras(b.texte) + '</p>'; return; }
    var mChamp = b.texte.match(/^([A-Za-zÀ-ÿ' ]{2,30})\s*:\s*(.+)$/);
    if (!mChamp) { html += '<p class="mb-1">' + gras(b.texte) + '</p>'; return; }
    var label = mChamp[1].trim(), brut = mChamp[2];
    // « Ce qui change » : la seule ligne que la plupart des gens liront,
    // en bandeau de couleur. « Type » : pastilles (nature, dates). « Concerne » :
    // le public touché, étiqueté. « Source » : un vrai bouton vers le texte
    // officiel. Tout autre champ garde l'ancienne note discrète.
    if (/^d[ée]tail$/i.test(label)) {
      return;   // texte complet : lu par la page Nouveautés (second niveau de lecture), jamais affiché ligne par ligne
    } else if (/^statut$/i.test(label)) {
      return;   // en discussion, abandonné ou confirmé : déjà dit par la pastille de la carte
    } else if (/^fiche li[ée]e$/i.test(label)) {
      return;   // ligne de liaison : jamais affichée telle quelle, elle sert au bouton « Lire la fiche en entier » de la page Nouveautés
    } else if (/^archive$/i.test(label)) {
      return;   // carte d'une mesure arrêtée autrefois : la ligne sert seulement à ne pas l'annoncer comme nouvelle
    } else if (/^revoir le$/i.test(label)) {
      // Sujet en discussion : la date à laquelle il sera revérifié (consigne 866).
      html += '<p class="small text-muted mb-1"><i class="bi bi-calendar-check" aria-hidden="true"></i> <strong>Nous revérifierons vers le</strong> ' + _comprendreLeCadreDateFr(brut.trim()) + '</p>';
    } else if (/^ce qui change$/i.test(label)) {
      html += '<p class="comprendre-le-cadre-digest-cle mb-2"><strong>Ce qui change.</strong> ' + gras(brut) + '</p>';
    } else if (/^type$/i.test(label)) {
      var d = _comprendreLeCadreDatesDuType(brut);
      var pastilles = _comprendreLeCadrePastillesDates(d, aujourdhui || _comprendreLeCadreAujourdhui(), false);
      html += (pastilles ? '<div class="cc-dates">' + pastilles + '</div>' : '') +
        '<div class="cc-infos">' + (d.nature ? '<p><span>Nature du texte :</span> ' + d.nature.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>' : '') +
        (source ? '<p><span>Source :</span> ' + source[1].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>' : '') + '</div>';
    } else if (/^concerne$/i.test(label)) {
      html += '<p class="comprendre-le-cadre-digest-concerne small mb-1"><strong>Concerne :</strong> ' + gras(brut) + '</p>';
    } else if (/^vérifié le$/i.test(label)) {
      // Marque verte : le changement a été validé un par un dans l'outil de veille (décision de Denis, 2026-10-15).
      html += '<p class="comprendre-le-cadre-digest-verifie mb-0 mt-2"><span class="comprendre-le-cadre-pastille"><i class="bi bi-patch-check-fill"></i> Vérifié le ' +
        _comprendreLeCadreDateFr(brut.trim()) + '</span></p>';
    } else if (/^source$/i.test(label)) {
      var ms = brut.match(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/);
      html += ms
        ? '<p class="comprendre-le-cadre-digest-source mb-0">' +
            '<a class="comprendre-le-cadre-digest-btn-source" href="' + ms[2].replace(/"/g, '%22') + '" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> ' + (_COMPRENDRE_LE_CADRE_HOTES_OFFICIELS.test(_comprendreLeCadreHote(ms[2])) ? 'Ouvrir la source officielle' : 'Lire sur ' + _comprendreLeCadreHote(ms[2])) + '</a>' +
            '<span class="small text-muted d-block mt-1">' + (aDesDates && !plusieurs ? '' : 'Source : ' + ms[1].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '. ') + 'Ce lien ouvre un autre site.</span></p>'
        : '<p class="comprendre-le-cadre-digest-source small text-muted mb-0"><strong>Source :</strong> ' + gras(brut) + '</p>';
    } else {
      html += '<p class="small text-muted mb-1"><strong>' + label + ' :</strong> ' + gras(brut) + '</p>';
    }
  });
  if (dansUneListe) { html += '</ul>'; }
  return html;
}

// Rendu de « Ce qui a changé récemment » (les fonctions de calcul sont plus haut, avec la consigne 186). Un changement = une carte repliable, ouverte
// d'office quand il est nouveau (moins d'une semaine) ; les blocs (nature et dates en pastilles, « Ce qui change » en bandeau, source en bouton,
// marque verte « Vérifié le ») sont ceux de _comprendreLeCadreDigestRenduBlocs(), inchangés. Décisions de Denis conservées : un changement « à
// vérifier » n'est jamais affiché (retiré par le découpage), et « Rien de nouveau retenu » n'est plus affiché nulle part.

// Statut d’une mesure (consignes 851 et 853) : la ligne « Statut » du balayage dit « en discussion », « abandonné le AAAA-MM-JJ » ou
// « voté le AAAA-MM-JJ » (adopté par le Parlement, pas encore publié au Journal officiel) ou « confirmé le AAAA-MM-JJ ». Sans cette ligne, le changement est un changement ordinaire. Une mesure non décidée le dit avant tout le reste.
function _comprendreLeCadreStatut(c) {
  var v = _comprendreLeCadreChampBloc(c, 'Statut') || '', m = v.match(/^(abandonné|voté|confirmé) le (\d{4}-\d{2}-\d{2})/i);
  if (m) { return { code: { 'abandonné': 'abandonne', 'voté': 'vote', 'confirmé': 'confirme' }[m[1].toLowerCase()], date: m[2] }; }
  return /^en discussion/i.test(v) ? { code: 'discussion', date: '' } : { code: '', date: '' };
}
function _comprendreLeCadrePastilleStatut(c) {
  var s = _comprendreLeCadreStatut(c);
  var p = function (classe, icone, mot) { return '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--' + classe + '" data-cc-statut="' + s.code + '"><i class="bi ' + icone + '" aria-hidden="true"></i> ' + mot + '</span>'; };
  if (s.code === 'discussion') { return p('disc', 'bi-chat-dots', 'En discussion'); }
  if (s.code === 'abandonne') { return p('aban', 'bi-x-circle', 'Abandonné'); }
  if (s.code === 'vote') { return p('vig', 'bi-check2', 'Voté'); }
  return s.code === 'confirme' ? p('vig', 'bi-check2-all', 'Confirmé') : '';
}

function _comprendreLeCadrePastilleDate(c, aujourdhui) {
  return _comprendreLeCadrePastilleStatut(c) + _comprendreLeCadrePastillesDates(_comprendreLeCadreDatesDuType(_comprendreLeCadreChampBloc(c, 'Type')), aujourdhui, true);
}

function _comprendreLeCadrePastilleNouveau(c, aujourdhui) {
  return _comprendreLeCadreEstNouveau(c, aujourdhui) ? _comprendreLeCadreMarqueNouveau : '';
}

// Pied d'un texte lu sur place (consigne 438, 17/11/2026) : « Replier » en bas, pour ne pas remonter en tête du texte, et « Signaler » quand il n'y est pas déjà.
function _comprendreLeCadreBoutonReplierHtml(libelle) {
  return '<div class="comprendre-le-cadre-replier-rangee"><button type="button" class="comprendre-le-cadre-lire-tout comprendre-le-cadre-replier" data-cc-replier="1"><i class="bi bi-chevron-up" aria-hidden="true"></i><span>' + libelle + '</span></button></div>';
}
// Deux niveaux de lecture, deux boutons différents (consigne 442, 17/11/2026) :
// - celui du haut (juste sous le résumé) ne replie que la suite ouverte par « Lire la fiche en entier » : le résumé reste affiché ;
// - celui du bas (« Replier la fiche », relié ici) replie TOUTE la fiche, puis la page revient sur son titre : la personne n'est jamais perdue.
// `boutonOuvrir` = le bouton du haut (absent quand la fiche n'a qu'un niveau). Le second niveau est refermé avant la fiche, pour qu'elle se rouvre sur son résumé.
function _comprendreLeCadreBrancherReplier(conteneur, boutonOuvrir) {
  conteneur.querySelectorAll('[data-cc-replier]').forEach(function (r) {
    r.addEventListener('click', function () {
      if (boutonOuvrir && boutonOuvrir.getAttribute('aria-expanded') === 'true') { boutonOuvrir.click(); }
      var fiche = r.closest('details');
      if (fiche) { fiche.open = false; fiche.scrollIntoView({ block: 'start' }); }   // « start » et non « nearest » : une fois la fiche repliée, la page raccourcit et son titre reste visible en bas de l'écran, donc rien ne bougeait
      else if (boutonOuvrir) { boutonOuvrir.scrollIntoView({ block: 'nearest' }); }
    });
  });
}

// Second niveau de lecture d’un changement officiel (consignes 849 et 1060) : son texte complet, puis la fiche liée. Un seul rendu pour la carte
// (page « Nouveautés » et « Récemment ») et pour la vue « Par trimestre » ; brancher avec comprendreLeCadreBrancherElements().
function _comprendreLeCadreRenduSecondNiveau(c, futur) {
  var statut = _comprendreLeCadreStatut(c).code, attente = statut === 'discussion', abandon = statut === 'abandonne';
  var bandeau = attente
    ? '<div class="comprendre-le-cadre-disc-bandeau"><i class="bi bi-chat-dots" aria-hidden="true"></i><div><strong>Rien n’est décidé.</strong> Cette mesure est en discussion : elle peut changer ou être abandonnée. Ne faites aucune démarche sur cette seule base.</div></div>'
    : (abandon ? '<div class="comprendre-le-cadre-disc-bandeau comprendre-le-cadre-disc-bandeau--aban"><i class="bi bi-x-circle" aria-hidden="true"></i><div><strong>Cette mesure a été arrêtée ou annulée.</strong> Elle ne s’applique pas.</div></div>'
    : (futur ? '<div class="comprendre-le-cadre-avenir-bandeau"><i class="bi bi-hourglass-split" aria-hidden="true"></i><div><strong>Cette règle n’est pas encore en vigueur.</strong> ' + (statut === 'confirme'
        ? 'Le texte officiel est paru : elle s’appliquera à la date indiquée sur la carte.'
        : 'Ce texte explique ce qui est annoncé. Il peut changer quand le texte officiel paraîtra : relisez-le à ce moment-là.') + '</div></div>' : ''));
  var detail = c.detail && c.detail.length
    ? '<div class="mt-2" data-cc-detail="1">' +
        '<button type="button" class="comprendre-le-cadre-lire-tout" data-cc-lire-detail="1" aria-expanded="false"><span>Lire plus d’informations</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
        '<div data-cc-detail-corps hidden>' + bandeau +
          '<div class="comprendre-le-cadre-avenir-texte">' + _comprendreLeCadreRenduDetail(c.detail) + '</div>' +
          (futur && !attente && !abandon && !c.ficheLiee ? '<div class="comprendre-le-cadre-avenir-pied"><i class="bi bi-info-circle" aria-hidden="true"></i> ' + (statut === 'confirme' ? 'Ce changement' : 'Quand ce texte sera acté, il') + ' pourra devenir une fiche de « Comprendre le cadre », et ce bouton deviendra « Lire la fiche en entier ».</div>' : '') +
          _comprendreLeCadreRenduBoutonSignaler('Changement « ' + String(c.titre || '').split('**').join('').slice(0, 80) + ' » (nouveautés)', 'Un montant, une date ou un texte qui a changé ? Dites-le nous : cela aide les autres.') +
          _comprendreLeCadreBoutonReplierHtml('Replier la fiche') +
        '</div></div>'
    : '';
  if (!c.ficheLiee) { return detail; }
  // Les deux se montrent (consigne 1060) : le détail dit ce qui change, la fiche liée la règle complète. Avant, la fiche cachait le détail.
  return detail +
    '<div class="mt-2" data-cc-fiche-liee="' + c.ficheLiee.rayon + '/' + c.ficheLiee.id + '">' +
      '<button type="button" class="comprendre-le-cadre-lire-tout" data-cc-lire-fiche-liee="1" aria-expanded="false"><span>' + (attente || (abandon && !/^oui/i.test(_comprendreLeCadreChampBloc(c, 'Archive') || '')) ? 'Lire la règle d’aujourd’hui' : 'Lire la fiche en entier') + '</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
      '<div data-cc-fiche-liee-corps hidden></div></div>';
}

// Le repère qui dit qu'une carte s'ouvre (consigne 510) : un mot dans une pastille, « Lire » puis « Fermer » une fois ouverte. Un seul composant pour les cartes de changement, de fiche et de chiffres (page « Nouveautés » et vue « Récemment »). Décoratif : le résumé natif de la carte porte déjà le sens pour les lecteurs d'écran.
function _comprendreLeCadreRepereOuvrir() { return '<span class="comprendre-le-cadre-chg-fleche" aria-hidden="true"><span class="cc-repere-lire">Lire</span><span class="cc-repere-fermer">Fermer</span><i class="bi bi-chevron-down"></i></span>'; }
function comprendreLeCadreRepereOuvrir() { return _comprendreLeCadreRepereOuvrir(); }
// Page « Nouveautés » : l'icône du thème et « Lire » forment la colonne de droite de la carte.
function _comprendreLeCadreRepereCarte(nv) { return nv ? '<span class="nv-droite">' + nv.icone + _comprendreLeCadreRepereOuvrir() + '</span>' : _comprendreLeCadreRepereOuvrir(); }
// Carte d'un changement dans la vue « Récemment ».
// `extra` (facultatif) : pastilles ajoutées par l'appelant, jamais écrites ici.
// `nv` (facultatif, page « Nouveautés », consigne 741) : { theme, icone, devant } en HTML. La carte prend alors le thème court et son icône, sans la pastille « Nouveau » (la page a sa propre zone). Aucune carte ne s'ouvre d'office, ici comme là-bas.
// `avecFiche` (page « Nouveautés ») : si le changement a une fiche liée, un second niveau de lecture la propose en entier, lue sur place.
function _comprendreLeCadreRenduCarteChangement(c, aujourdhui, extra, avecFiche, nv) {
  var nouveau = !nv && _comprendreLeCadreEstNouveau(c, aujourdhui), futur = c.date > aujourdhui || _comprendreLeCadreAttendDate(c);
  return '<details class="comprendre-le-cadre-chg' + (nv ? ' nv-carte' : '') + (nouveau ? ' comprendre-le-cadre-chg--nouveau' : '') + (futur ? ' comprendre-le-cadre-chg--avenir' : '') + '">' +
    '<summary class="comprendre-le-cadre-chg-resume">' +
      '<span class="comprendre-le-cadre-chg-pastilles">' + (nv ? nv.devant : _comprendreLeCadrePastilleNouveau(c, aujourdhui)) + _comprendreLeCadrePastilleDate(c, aujourdhui) +
        '<span class="comprendre-le-cadre-pastille' + (nv ? ' nv-theme' : '') + '" data-pastille="domaine" data-valeur="' + _comprendreLeCadreEchapper(c.domaine) + '">' + (nv ? nv.theme : c.domaine) + '</span>' + (extra || '') + '</span>' +
      '<span class="comprendre-le-cadre-chg-titre">' + _comprendreLeCadreDigestGras(c.titre) + '</span>' +
      _comprendreLeCadreRepereCarte(nv) +
    '</summary>' +
    '<div class="comprendre-le-cadre-chg-corps">' + _comprendreLeCadreDigestRenduBlocs(c.blocs, aujourdhui) +
      (avecFiche ? _comprendreLeCadreRenduSecondNiveau(c, futur) : '') +
    '</div>' +
  '</details>';
}

// Vue « Par trimestre » : les changements d'un trimestre rangés par domaine (panneaux repliables, le premier ouvert).
function _comprendreLeCadreRenduChangementsParDomaine(items, aujourdhui) {
  var ordre = [], par = {};
  items.forEach(function (c) { if (!par[c.domaine]) { par[c.domaine] = []; ordre.push(c.domaine); } par[c.domaine].push(c); });
  return ordre.map(function (nom, i) {
    var l = par[nom];
    return '<details class="comprendre-le-cadre-digest-panneau"' + (i === 0 ? ' open' : '') + '>' +
      '<summary class="comprendre-le-cadre-digest-domaine">' +
        '<span class="comprendre-le-cadre-digest-domaine-nom">' + nom + '</span>' +
        '<span class="comprendre-le-cadre-digest-badge">' + l.length + (l.length > 1 ? ' changements' : ' changement') + '<i class="bi bi-chevron-down"></i></span>' +
      '</summary>' +
      l.map(function (c) {
        return '<div class="comprendre-le-cadre-digest-item">' +
          '<p class="comprendre-le-cadre-chg-pastilles mb-2">' + _comprendreLeCadrePastilleNouveau(c, aujourdhui) + _comprendreLeCadrePastilleStatut(c) + '</p>' +
          '<p class="comprendre-le-cadre-digest-item-titre fw-semibold mb-2">' + _comprendreLeCadreDigestGras(c.titre) + '</p>' +
          _comprendreLeCadreDigestRenduBlocs(c.blocs, aujourdhui) +
          _comprendreLeCadreRenduSecondNiveau(c, c.date > aujourdhui) +
        '</div>';
      }).join('') +
    '</details>';
  }).join('');
}

// Sources consultées de tous les fichiers chargés, sans doublon, la plus récemment contrôlée d'abord.
function _comprendreLeCadreSourcesDesDigests(digests) {
  var vus = {}, liste = [];
  (digests || []).forEach(function (dg) {
    (dg.sources || []).forEach(function (s) {
      var cle = (s.url || s.titre).toLowerCase();
      if (vus[cle]) { return; }
      vus[cle] = true;
      liste.push(s);
    });
  });
  liste.sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : ((a.date || '') > (b.date || '') ? -1 : 0); });
  return liste;
}

// Dépliant « Toutes les sources de cette période » : la liste du début du
// fichier avec la date de contrôle de chacune. Rien si le trimestre n'en
// déclare pas.
function _comprendreLeCadreRenduSourcesDigest(sources) {
  if (!sources || !sources.length) { return ''; }
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  return '<details class="comprendre-le-cadre-depli comprendre-le-cadre-digest-sources mt-3">' +
    '<summary><span class="comprendre-le-cadre-depli-titre">Toutes les sources consultées</span>' +
    '<span class="comprendre-le-cadre-depli-clic">' + sources.length + (sources.length > 1 ? ' sources consultées' : ' source consultée') + '</span></summary>' +
    '<div class="comprendre-le-cadre-depli-corps"><ul class="comprendre-le-cadre-digest-liste-sources">' +
    sources.map(function (s) {
      return '<li>' +
        (s.url
          ? '<a class="comprendre-le-cadre-digest-btn-source" href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="Ouvrir la source : ' + esc(s.titre) + '"><i class="bi bi-box-arrow-up-right"></i> Ouvrir</a> '
          : '') +
        '<span>' + esc(s.titre) + '</span>' +
        (s.date ? ' <span class="small text-muted">(vérifiée le ' + _comprendreLeCadreDateFr(s.date) + ')</span>' : '') +
        '</li>';
    }).join('') +
    '</ul><p class="small text-muted mb-0">Les liens ouvrent d’autres sites.</p></div></details>';
}

// ============================================================
// RENDU
// ============================================================

// Bandeau de territoire : lit le département déjà mémorisé par la
// brique partagée (js/app.js, même clé localStorage que Ressources,
// docs/BRIQUES_COMMUNES.md) - jamais un deuxième sélecteur de
// département propre à ce module. Si rien n'est encore connu, affiche
// un état neutre plutôt que de forcer la question dès l'accueil : elle
// n'est vraiment nécessaire qu'au moment d'afficher des structures
// locales (étape « Près de chez moi », pas encore construite).
function _comprendreLeCadreLibelleTerritoire() {
  var dep = (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null;
  if (dep === '24') { return 'Dordogne (24)'; }
  if (dep === '87') { return 'Haute-Vienne (87)'; }
  if (dep === 'ailleurs') { return 'Hors Dordogne et Haute-Vienne'; }
  return 'non choisi';
}

// Bandeau du territoire, affiché seulement quand un territoire EST connu
// (l'accueil passe par _comprendreLeCadreRenduChoixTerritoire() sinon,
// voir la façade). "Changer le territoire" : libellé explicite et bouton
// bien visible (retour Denis 2026-09-05). La fenêtre ouverte au clic
// reste demanderDepartementSiInconnu() (js/app.js), brique canonique
// partagée avec Ressources.
function _comprendreLeCadreRenduBandeauTerritoire() {
  return '' +
    '<div class="comprendre-le-cadre-territoire d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">' +
      '<span class="fs-6"><i class="bi bi-geo-alt"></i> Votre département : <strong>' + _comprendreLeCadreLibelleTerritoire() + '</strong></span>' +
      '<button type="button" class="btn btn-outline-secondary" data-comprendre-le-cadre-changer-territoire>' +
        '<i class="bi bi-arrow-repeat"></i> Changer de département</button>' +
    '</div>';
}

// Écran-porte : tant qu'aucun territoire n'est connu (ni ici, ni ailleurs
// dans l'application), on ne laisse pas entrer dans le module (décision
// Denis 2026-09-05 : "si elle ne fait pas le choix de son territoire,
// elle ne pourra pas naviguer à l'intérieur"). Décision Denis 2026-09-09 :
// on montre quand même tout le contenu (les sujets, les outils) juste en
// dessous de l'appel à l'action, mais verrouillé - visible, pas cliquable.
// Choisir son territoire débloque l'ensemble d'un coup. Un clic n'importe
// où dans l'aperçu verrouillé rouvre la fenêtre de choix (câblage dans
// _comprendreLeCadreBrancherChoixTerritoire).
function _comprendreLeCadreRenduChoixTerritoire() {
  return '' +
    '<div class="text-center mb-3">' +
      '<h1><i class="bi bi-newspaper"></i> Comprendre le cadre</h1>' +
    '</div>' +
    '<div class="comprendre-le-cadre-encart">' +
      '<p class="fs-5 fw-bold mb-2"><i class="bi bi-geo-alt"></i> Avant de commencer, indiquez votre département</p>' +
      '<p class="mb-3">Certaines aides et beaucoup de structures dépendent de votre département. Sans cette information, les indications locales risquent de ne pas vous concerner.</p>' +
      '<button type="button" class="btn btn-primary btn-lg" data-comprendre-le-cadre-choisir-territoire>' +
        '<i class="bi bi-geo-alt"></i> Choisir mon département</button>' +
    '</div>' +
    '<div class="comprendre-le-cadre-apercu-verrou" data-comprendre-le-cadre-apercu role="button" tabindex="0" ' +
        'aria-label="Choisir mon département pour débloquer le contenu">' +
      '<p class="comprendre-le-cadre-apercu-mot"><i class="bi bi-lock"></i> Choisissez votre département pour ouvrir ces sujets.</p>' +
      '<div class="comprendre-le-cadre-apercu-contenu" inert aria-hidden="true">' +
        _comprendreLeCadreRenduFamilles() +
        _comprendreLeCadreRenduOutils() +
      '</div>' +
    '</div>';
}

// Rayons ET outils rendus avec .sous-carte-accueil (css/style.css),
// jamais un style inventé pour ce module : le même composant déjà
// validé pour les sous-cartes de "Mes documents"/"Boîte à outils" (icône
// accent, titre gras, description) - retour Denis 2026-09-05, cohérence
// visuelle avec le reste d'ERIP. `attribut` = le data-attribut qui
// distingue un rayon (ouvrir-rayon) d'un outil (ouvrir-digest).
function _comprendreLeCadreRenduSousCarte(attribut, id, icone, titre, quoi) {
  return '<button type="button" class="sous-carte-accueil" ' + attribut + '="' + id + '">' +
    '<i class="bi ' + icone + '"></i>' +
    '<strong>' + titre + '</strong>' +
    '<span>' + (quoi || '') + '</span>' +
  '</button>';
}
function _comprendreLeCadreRenduRayon(id) {
  var info = RAYON_LABEL[id];
  if (!info) { return ''; }
  return _comprendreLeCadreRenduSousCarte('data-comprendre-le-cadre-ouvrir-rayon', id, info.icone, info.titre, info.quoi);
}

// id sur le conteneur (jamais sur un seul h2/bouton) uniquement pour
// servir de point d'ancrage à l'aide guidée (AIDE_PAGES['comprendre-le-cadre'],
// js/app.js) - même principe que #reperesListeConteneur/#carnetListeConteneur.
// data-comprendre-le-cadre-famille sur chaque bloc : point d'ancrage de
// la recherche (_comprendreLeCadreFiltrer(), plus bas), qui masque une
// famille entière si aucun de ses rayons ne correspond au texte tapé.
// Sur téléphone (jamais la tablette ni l'ordinateur), chaque famille est repliée, fermée au départ, avec un bouton par sujet (maquette validée par Denis,
// 11/12/2026). Les familles ouvertes sont retenues : au retour d'un rayon, la personne retrouve la sienne ouverte.
var _comprendreLeCadreFamillesOuvertes = {};
function _comprendreLeCadreSurTelephone() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
}
function _comprendreLeCadreRenduFamilles() {
  var telephone = _comprendreLeCadreSurTelephone();
  return '<div id="comprendreLeCadreRayons">' +
    COMPRENDRE_LE_CADRE_FAMILLES.map(function (famille, i) {
      var grille = '<div class="grille-sous-cartes-accueil">' + famille.rayons.map(_comprendreLeCadreRenduRayon).join('') + '</div>';
      if (!telephone) {
        return '<div data-comprendre-le-cadre-famille>' +
          '<h2 class="h4 fw-bold text-uppercase text-muted mt-4 mb-2">' + famille.titre + '</h2>' + grille + '</div>';
      }
      var n = famille.rayons.length;
      return '<details class="bloc-depli comprendre-le-cadre-famille" data-comprendre-le-cadre-famille data-famille="' + i + '"' +
        (_comprendreLeCadreFamillesOuvertes[i] ? ' open' : '') + '>' +
        '<summary><h2>' + famille.titre + '</h2><span class="comprendre-le-cadre-famille-nb">' + n + ' sujet' + (n > 1 ? 's' : '') + '</span></summary>' +
        '<div class="bloc-depli-corps">' + grille + '</div></details>';
    }).join('') +
  '</div>';
}

// Famille « Outils » (étape 6, 2 des 5 outils de la maquette - voir
// COMPRENDRE_LE_CADRE_OUTILS). Même sous-carte que les rayons, sur un
// attribut différent (data-comprendre-le-cadre-ouvrir-digest) puisque ce
// n'est pas un rayon. id sur le conteneur pour la même raison que
// #comprendreLeCadreRayons ci-dessus (ancrage de l'aide guidée et de la
// recherche).
// Retour Denis 2026-10-15 : l'outil le plus consulté n'est plus tout en
// bas, après les 14 rayons. Une grande carte en tête de l'accueil, avec le
// nombre de changements du dernier digest quand il est connu (lu une fois
// par session, voir _comprendreLeCadreChargerDigestAccueil ; sans lui, la
// carte s'affiche sans le nombre). Le conteneur garde l'id
// #comprendreLeCadreOutils (ancrage de l'aide guidée) et l'attribut
// data-comprendre-le-cadre-famille (la recherche de l'accueil le masque
// avec les rayons).
function _comprendreLeCadreRenduCarteDigest() {
  var o = COMPRENDRE_LE_CADRE_OUTILS[0];
  // Le nombre et la date de mise à jour sont calculés sur la liste (60 derniers jours et à venir), jamais écrits à la main ni lus dans un titre de fichier.
  var liste = (_comprendreLeCadreDigestAccueilEtat === 'ok' && _comprendreLeCadreDigestAccueil) ? _comprendreLeCadreAplatirChangements(_comprendreLeCadreDigestAccueil) : null;
  var vue = liste ? _comprendreLeCadreVueRecente(liste, _comprendreLeCadreAujourdhui()) : null;
  var nb = vue ? vue.nb : 0, nbNouveaux = vue ? vue.nbNouveaux : 0;
  var maj = liste ? _comprendreLeCadreDerniereMiseAJour(liste) : '';
  return '<button type="button" class="comprendre-le-cadre-une" data-comprendre-le-cadre-ouvrir-digest="' + o.dossier + '">' +
    '<i class="bi ' + o.icone + ' comprendre-le-cadre-une-icone"></i>' +
    '<span class="comprendre-le-cadre-une-texte">' +
      '<strong>' + o.titre +
        (nb ? ' <span class="comprendre-le-cadre-une-nombre">' + nb + (nb > 1 ? ' changements' : ' changement') + '</span>' : '') +
        (nbNouveaux ? ' <span class="comprendre-le-cadre-une-nouveau"><i class="bi bi-stars"></i> ' + nbNouveaux + (nbNouveaux > 1 ? ' nouveaux' : ' nouveau') + '</span>' : '') +
      '</strong>' +
      '<span>' + o.quoi + (maj ? ' Mis à jour le ' + _comprendreLeCadreDateFr(maj) + '.' : '') + '</span>' +
    '</span>' +
    '<span class="comprendre-le-cadre-une-cta">Voir ce qui a changé <i class="bi bi-chevron-right"></i></span>' +
  '</button>';
}
function _comprendreLeCadreRenduOutils() {
  return '<div id="comprendreLeCadreOutils" class="comprendre-le-cadre-une-bloc" data-comprendre-le-cadre-famille>' +
    _comprendreLeCadreRenduCarteDigest() + '</div>';
}

// Lecture du dernier digest pour l'accueil (une fois par session). Quand
// elle aboutit, seule la carte est redessinée en place (jamais l'accueil
// entier : on perdrait la recherche déjà tapée et la position de défilement).
function _comprendreLeCadreChargerDigestAccueil() {
  if (_comprendreLeCadreDigestAccueilEtat !== 'inactif') { return; }
  _comprendreLeCadreDigestAccueilEtat = 'encours';
  _comprendreLeCadreChargerDigests(COMPRENDRE_LE_CADRE_OUTILS[0].dossier, function (digests) {
    _comprendreLeCadreDigestAccueil = digests;
    _comprendreLeCadreDigestAccueilEtat = 'ok';
    var bloc = document.getElementById('comprendreLeCadreOutils');
    if (bloc && _comprendreLeCadreEtat.ecran === 'accueil') {
      bloc.innerHTML = _comprendreLeCadreRenduCarteDigest();
      _comprendreLeCadreBrancherCarteDigest();
    }
  }, function () { _comprendreLeCadreDigestAccueilEtat = 'absent'; });
}
function _comprendreLeCadreBrancherCarteDigest() {
  document.querySelectorAll('[data-comprendre-le-cadre-ouvrir-digest]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreOuvrirDigest(this.dataset.comprendreLeCadreOuvrirDigest);
    });
  });
}

// ---- Fonctions pures (testées sous Node : tests/delaisFiches.test.js) ----

// Nombre de mois entiers écoulés entre `dateIso` ('AAAA-MM' ou 'AAAA-MM-JJ') et `aujourdhui` ('AAAA-MM-JJ'), ou null si une date est illisible.
function _comprendreLeCadreAgeEnMois(dateIso, aujourdhui) {
  var m = String(dateIso || '').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/), a = String(aujourdhui || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m || !a) { return null; }
  return (parseInt(a[1], 10) - parseInt(m[1], 10)) * 12 + (parseInt(a[2], 10) - parseInt(m[2], 10)) - (m[3] && parseInt(a[3], 10) < parseInt(m[3], 10) ? 1 : 0);
}

// Regroupe les délais par thème, dans l'ordre où les thèmes apparaissent (le fichier généré est déjà trié).
function _comprendreLeCadreGrouperDelais(liste) {
  var groupes = [], index = {};
  (liste || []).forEach(function (d) {
    if (index[d.theme] === undefined) { index[d.theme] = groupes.length; groupes.push({ theme: d.theme, delais: [] }); }
    groupes[index[d.theme]].delais.push(d);
  });
  return groupes;
}

// arnaques.txt : « id | statut | titre | ce qui se passe | comment le reconnaître | quoi faire | où signaler | libellé source | adresse source | ajoutée le | vérifiée le | famille | message d'exemple ».
// Une ligne mal formée est ignorée (jamais d'exception) ; une adresse qui ne commence pas par https:// n'est pas gardée.
function _comprendreLeCadreParserArnaques(texte) {
  return String(texte || '').replace(/\r\n/g, '\n').split('\n').map(function (l) {
    var s = l.trim();
    if (!s || s.charAt(0) === '#') { return null; }
    var p = s.split('|').map(function (x) { return x.trim(); });
    if ((p.length !== 11 && p.length !== 13) || !p[0] || !p[2]) { return null; }
    return {
      id: p[0], statut: p[1], titre: p[2], sePasse: p[3], reconnaitre: p[4], quoiFaire: p[5], signaler: p[6],
      sourceLibelle: p[7], sourceUrl: /^https:\/\//.test(p[8]) ? p[8] : '', ajoutee: p[9], verifiee: p[10], theme: p[11] || '', exemple: p[12] || ''
    };
  }).filter(Boolean);
}

// Alertes à afficher : validées par Denis, vérifiées depuis moins de 12 mois, les plus récemment vérifiées d'abord, 30 au plus.
function _comprendreLeCadreArnaquesAffichables(liste, aujourdhui, avecBrouillons) {
  return (liste || []).filter(function (a) {
    var age = _comprendreLeCadreAgeEnMois(a.verifiee, aujourdhui);
    return (a.statut === 'valide' || (avecBrouillons && a.statut === 'a-valider')) && age !== null && age < COMPRENDRE_LE_CADRE_ARNAQUES_MOIS_MAX;
  }).sort(function (x, y) { return x.verifiee < y.verifiee ? 1 : x.verifiee > y.verifiee ? -1 : 0; }).slice(0, COMPRENDRE_LE_CADRE_ARNAQUES_MAX);
}

// « 21 jours pour répondre » : le gros chiffre, son unité et une durée approchée en jours qui sert seulement à classer les cartes.
function _comprendreLeCadreLireQuand(quand) {
  // « 15 de chaque mois » : une échéance qui revient, rangée avec les plus courtes et marquée « Chaque mois ».
  var mensuel = String(quand || '').match(/^(\d+) de chaque mois\b/);
  if (mensuel) { return { nombre: mensuel[1], unite: 'de chaque mois', jours: parseInt(mensuel[1], 10), repete: true }; }
  var m = String(quand || '').match(/^(\d+) (heures?|jours ouvrés|jours?|mois|ans?)(.*)$/);
  if (!m) { return { nombre: '', unite: String(quand || ''), jours: 9999 }; }
  var n = parseInt(m[1], 10), u = m[2], suite = m[3];
  var jours = u.indexOf('heure') === 0 ? n / 24 : u.indexOf('jour') === 0 ? n : u === 'mois' ? n * 30 : n * 365;
  // « 3 mois avant… » garde « avant » ; « 12 mois, 2 ans ou 3 ans… » dit qu'il y a plusieurs durées.
  if (/^ avant\b/.test(suite)) { u += ' avant'; } else if (suite.charAt(0) === ',') { u += ' ou plus'; }
  return { nombre: m[1], unite: u, jours: jours };
}

function _comprendreLeCadreUrgence(jours) {
  return jours <= 21 ? { classe: 'court', libelle: 'Très court' } : jours <= 90 ? { classe: 'moyen', libelle: 'Assez court' } : { classe: 'long', libelle: 'À prévoir' };
}

// Jours entre aujourd'hui et la date (0 = dernier jour, négatif = passée), deux dates 'AAAA-MM-JJ'.
function _comprendreLeCadreJoursRestants(dateIso, aujourdhui) {
  var lire = function (s) { var p = String(s || '').split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
  return Math.round((lire(dateIso) - lire(aujourdhui)) / 86400000);
}

// Dates à venir ; une démarche locale ne se montre qu'à une personne du département concerné.
function _comprendreLeCadreDatesAffichables(liste, aujourdhui, departement) {
  return (liste || []).filter(function (d) {
    return _comprendreLeCadreJoursRestants(d.jusqu_au, aujourdhui) >= 0 && (!d.departement || d.departement === departement);
  });
}

function _comprendreLeCadreOrdinateurDeTravail() {
  try { return typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\]|[^.]+\.localhost)$/.test(String(location.hostname || '')); } catch (e) { return false; }
}

function _comprendreLeCadreDatesDuMoment() {
  var dep = (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null;
  return _comprendreLeCadreDatesAffichables(_comprendreLeCadreDates, _comprendreLeCadreAujourdhui(), dep);
}

// ---- Lecture des trois fichiers (une fois par session) ----

var _comprendreLeCadrePnrrAttentes = [];
function _comprendreLeCadreChargerPourNeRienRater(apres) {
  if (_comprendreLeCadrePnrrEtat === 'ok' || _comprendreLeCadrePnrrEtat === 'erreur') { if (apres) { apres(); } return; }
  if (apres) { _comprendreLeCadrePnrrAttentes.push(apres); }
  if (_comprendreLeCadrePnrrEtat === 'encours') { return; }
  _comprendreLeCadrePnrrEtat = 'encours';
  var delais = fetch(COMPRENDRE_LE_CADRE_CHEMIN_DELAIS).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  var arnaques = fetch(COMPRENDRE_LE_CADRE_CHEMIN_ARNAQUES).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
  var dates = fetch(COMPRENDRE_LE_CADRE_CHEMIN_DATES).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  Promise.all([delais, arnaques, dates]).then(function (r) {
    _comprendreLeCadreDelais = Array.isArray(r[0]) ? r[0] : [];
    _comprendreLeCadreArnaques = _comprendreLeCadreArnaquesAffichables(_comprendreLeCadreParserArnaques(r[1]), _comprendreLeCadreAujourdhui(), _comprendreLeCadreOrdinateurDeTravail());
    _comprendreLeCadreDates = Array.isArray(r[2]) ? r[2] : [];
    _comprendreLeCadrePnrrEtat = 'ok';
    var attentes = _comprendreLeCadrePnrrAttentes; _comprendreLeCadrePnrrAttentes = [];
    attentes.forEach(function (f) { f(); });
  });
}

// ---- Accueil : le groupe « Pour ne rien rater » (cartes visibles seulement si la page a du contenu) ----

function _comprendreLeCadrePnrrCartesVisibles() {
  return COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER.filter(function (p) {
    return p.ecran === 'delais' ? _comprendreLeCadreDelais.length > 0 : _comprendreLeCadreArnaques.length > 0;
  });
}
function _comprendreLeCadreRenduPourNeRienRaterContenu() {
  var cartes = _comprendreLeCadrePnrrCartesVisibles();
  if (!cartes.length) { return ''; }
  var compte = function (ecran) {
    if (ecran === 'arnaques') { var a = _comprendreLeCadreArnaques.length; return a + (a > 1 ? ' pièges à connaître' : ' piège à connaître'); }
    var n = _comprendreLeCadreDelais.length, d = _comprendreLeCadreDatesDuMoment().length;
    return n + (n > 1 ? ' délais' : ' délai') + (d ? ' et ' + d + (d > 1 ? ' dates à venir' : ' date à venir') : '');
  };
  return '<h2 class="h4 fw-bold text-uppercase text-muted mt-4 mb-2">Pour ne rien rater</h2>' +
    '<div class="cc-portes">' + cartes.map(function (p) {
      return '<button type="button" class="cc-porte cc-porte--' + p.ecran + '" data-comprendre-le-cadre-ouvrir-pnrr="' + p.ecran + '">' +
        '<i class="bi ' + p.icone + '" aria-hidden="true"></i><span><strong>' + p.titre + '</strong><span>' + _comprendreLeCadreEchapper(p.quoi) + '</span>' +
        '<span class="cc-porte-compte">' + compte(p.ecran) + '</span></span></button>';
    }).join('') + '</div>';
}
// id sur le conteneur : point d'ancrage de l'aide guidée ; data-comprendre-le-cadre-famille : la recherche de l'accueil le masque comme les rayons.
function _comprendreLeCadreRenduPourNeRienRater() {
  var contenu = _comprendreLeCadreRenduPourNeRienRaterContenu();
  return '<div id="comprendreLeCadrePourNeRienRater" data-comprendre-le-cadre-famille' + (contenu ? '' : ' hidden') + '>' + contenu + '</div>';
}
function _comprendreLeCadreBrancherPourNeRienRater() {
  document.querySelectorAll('[data-comprendre-le-cadre-ouvrir-pnrr]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = this.dataset.comprendreLeCadreOuvrirPnrr;
      pageComprendreLeCadre();
    });
  });
}
// Lecture au premier affichage de l'accueil ; une fois prête, seul le groupe est redessiné en place (jamais l'accueil entier : on perdrait la recherche tapée).
function _comprendreLeCadreChargerPourNeRienRaterAccueil() {
  if (_comprendreLeCadrePnrrEtat === 'ok' || _comprendreLeCadrePnrrEtat === 'erreur') { return; }
  _comprendreLeCadreChargerPourNeRienRater(function () {
    var bloc = document.getElementById('comprendreLeCadrePourNeRienRater');
    if (!bloc || _comprendreLeCadreEtat.ecran !== 'accueil') { return; }
    var contenu = _comprendreLeCadreRenduPourNeRienRaterContenu();
    bloc.innerHTML = contenu;
    bloc.hidden = !contenu;
    _comprendreLeCadreBrancherPourNeRienRater();
  });
}

// ---- Bouton « Signaler une erreur ou un changement » : le formulaire de signalement existant (js/app.js), page préremplie ----

// `enHaut` (page Nouveautés, consigne 424) : le même bouton, en tête de page ou de rubrique, sans trait au-dessus ; la même forme partout.
function _comprendreLeCadreRenduBoutonSignaler(nomPage, phrase, enHaut, libelle) {
  return '<div class="comprendre-le-cadre-signaler' + (enHaut ? ' comprendre-le-cadre-signaler--haut' : ' mt-4') + '">' +
    (phrase ? '<p class="small mb-2">' + phrase + '</p>' : '') +
    '<button type="button" class="btn btn-sm comprendre-le-cadre-signaler-btn" data-signaler-probleme="1" data-signaler-page="' +
      _comprendreLeCadreEchapper(nomPage).replace(/"/g, '&quot;') + '"><i class="bi bi-flag"></i> ' + (libelle || 'Signaler une erreur ou un changement') + '</button>' +
  '</div>';
}

// ---- Pages « Délais à ne pas rater » et « Alertes arnaques » (maquette validée le 26/12/2026 :
//      docs/maquettes/maquette-delais-arnaques-v2-2026-12-25.html) ----

// Seulement un titre et des paragraphes dans la bande : l’en-tête commun (ordonnerEnteteModule, js/app.js) pose alors le « Vous êtes ici » APRÈS elle, pas dedans.
function _comprendreLeCadreRenduTete(outil, phrase) {
  return '<div class="cc-tete cc-tete--' + outil.ecran + '">' +
    '<h1><i class="bi ' + outil.icone + '" aria-hidden="true"></i> ' + outil.titre + '</h1><p>' + _comprendreLeCadreEchapper(outil.accroche) + '</p>' +
    (phrase ? '<p class="small mb-0">' + phrase + '</p>' : '') + '</div>';
}

// Boutons de tri : « Tout » puis les familles présentes. `familles` = [{ cle, libelle }].
function _comprendreLeCadreRenduPuces(familles, choisie, libelleTout) {
  return [{ cle: '', libelle: libelleTout }].concat(familles).map(function (f) {
    var actif = f.cle === choisie;
    return '<button type="button" class="cc-puce' + (actif ? ' actif' : '') + '" aria-pressed="' + actif + '" data-cc-puce="' + _comprendreLeCadreEchapper(f.cle) + '">' + _comprendreLeCadreEchapper(f.libelle) + '</button>';
  }).join('');
}

function _comprendreLeCadreBoutonFiche(d, libelle, surPlace) {
  if (surPlace) {   // lue ici, sous la carte : comprendreLeCadreBrancherElements charge la fiche à la première ouverture
    return '<details class="cc-lire" data-cc-fiche="' + _comprendreLeCadreEchapper(d.fiche) + '" data-cc-rayon="' + _comprendreLeCadreEchapper(d.rayon) + '" data-cc-date="" data-cc-nouvelle="0">' +
      '<summary class="cc-lire-titre"><i class="bi bi-journal-text" aria-hidden="true"></i> ' + (libelle || 'Lire la fiche') + ' <i class="bi bi-chevron-down cc-lire-fleche" aria-hidden="true"></i></summary>' +
      '<div data-cc-fiche-corps><p class="text-muted mt-2">Chargement...</p></div></details>';
  }
  return '<button type="button" class="comprendre-le-cadre-digest-btn-source" data-comprendre-le-cadre-delai-fiche="' + _comprendreLeCadreEchapper(d.rayon) + '|' + _comprendreLeCadreEchapper(d.fiche) + '">' +
    '<i class="bi bi-journal-text"></i> ' + (libelle || 'Lire la fiche') + '</button>';
}

function _comprendreLeCadrePastilleVerifie(dateIso, aujourdhui) {
  var age = _comprendreLeCadreAgeEnMois(dateIso, aujourdhui);
  return (age === null || age >= COMPRENDRE_LE_CADRE_SEUIL_MOIS_CHIFFRES)
    ? '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--a"><i class="bi bi-exclamation-triangle"></i> Vérifié il y a plus de six mois : confirmez ce délai sur la fiche</span>'
    : '<span class="comprendre-le-cadre-pastille"><i class="bi bi-patch-check-fill"></i> Vérifié le ' + _comprendreLeCadreDateFr(dateIso) + '</span>';
}

// Les cartes des délais, de la plus urgente à la plus longue.
// `opts` (page « Nouveautés ») : { liste: délais à montrer (déjà filtrés), marque: délai -> repère « Nouveau », surPlace: la fiche se lit sous la carte }.
function _comprendreLeCadreRenduListeDelais(opts) {
  var aujourdhui = _comprendreLeCadreAujourdhui(), o = opts || {};
  return (o.liste || _comprendreLeCadreDelais.filter(function (d) { return !_comprendreLeCadreFiltreDelais || d.theme === _comprendreLeCadreFiltreDelais; }))
    .map(function (d) { return { d: d, q: _comprendreLeCadreLireQuand(d.quand) }; })
    .sort(function (a, b) { return a.q.jours - b.q.jours; })
    .map(function (x) {
      var d = x.d, u = _comprendreLeCadreUrgence(x.q.jours);
      return '<article class="cc-delai cc-delai--' + u.classe + '">' +
        '<div class="cc-delai-chiffre"><b>' + x.q.nombre + '</b><small>' + _comprendreLeCadreEchapper(x.q.unite) + '</small><em>' + (x.q.repete ? 'Chaque mois' : u.libelle) + '</em></div>' +
        '<div class="cc-delai-corps">' + (o.marque ? o.marque(d) : '') + '<h3>' + _comprendreLeCadreEchapper(d.situation) + '</h3><p>' + _comprendreLeCadreEchapper(d.resume) + '</p>' +
          (d.depuis ? '<p class="cc-delai-depuis"><i class="bi bi-calendar-event"></i> Compté à partir de : ' + _comprendreLeCadreEchapper(d.depuis) + '</p>' : '') +
          '<div class="cc-delai-bas">' + _comprendreLeCadreBoutonFiche(d, '', o.surPlace) + _comprendreLeCadrePastilleVerifie(d.verifie_le, aujourdhui) + '</div>' +
        '</div></article>';
    }).join('');
}

function _comprendreLeCadreRenduDates(opts) {
  var o = opts || {}, dates = o.liste || _comprendreLeCadreDatesDuMoment(), aujourdhui = _comprendreLeCadreAujourdhui();
  if (!dates.length) { return ''; }
  return '<h2 class="cc-titre2">Avant une date précise</h2><div class="cc-dates">' + dates.map(function (d) {
    var n = _comprendreLeCadreJoursRestants(d.jusqu_au, aujourdhui);
    return '<div class="cc-date"><span class="cc-date-reste">' + (n === 0 ? 'Dernier jour' : 'Encore ' + n + (n > 1 ? ' jours' : ' jour')) + '</span>' + (o.marque ? o.marque(d) : '') +
      '<strong>' + _comprendreLeCadreEchapper(d.situation) + '</strong>' +
      '<span class="cc-delai-depuis">Jusqu\'au ' + _comprendreLeCadreDateFr(d.jusqu_au) + '</span>' +
      '<p>' + _comprendreLeCadreEchapper(d.resume) + '</p>' + _comprendreLeCadreBoutonFiche(d, '', o.surPlace) + '</div>';
  }).join('') + '</div>';
}

// « Où aller lire » : les sites officiels en bas des deux pages, toujours visibles (consigne 1128). `cle` : 'delais' ou 'arnaques'.
// La liste vit dans data/sourcesDelaisArnaques.js (la même que la veille) ; les entrées `aussi` ne sont pas montrées.
function _comprendreLeCadreRenduOuLire(cle) {
  var sites = (typeof SITES_DELAIS_ARNAQUES === 'undefined' ? [] : SITES_DELAIS_ARNAQUES[cle] || []).filter(function (s) { return !s.aussi; });
  if (!sites.length) { return ''; }
  return '<section class="cc-ou-lire"><h2 class="cc-titre2">Où aller lire</h2><p>Les sites officiels pour en savoir plus et vérifier vous-même.</p>' +
    '<ul class="comprendre-le-cadre-digest-liste-sources">' + sites.map(function (s) {
      return '<li><span><strong>' + _comprendreLeCadreEchapper(s.nom) + '</strong><br>' + _comprendreLeCadreEchapper(s.quoi) + '</span>' +
        '<a class="comprendre-le-cadre-digest-btn-source" href="' + s.url.replace(/"/g, '%22') + '" target="_blank" rel="noopener" aria-label="Ouvrir le site : ' + _comprendreLeCadreEchapper(s.nom) + '"><i class="bi bi-box-arrow-up-right"></i> Ouvrir</a></li>';
    }).join('') + '</ul><p class="small text-muted mb-0">Les boutons ouvrent d’autres sites.</p></section>';
}

function _comprendreLeCadreRenduDelais(outil) {
  var familles = _comprendreLeCadreGrouperDelais(_comprendreLeCadreDelais).map(function (g) { return { cle: g.theme, libelle: g.theme }; });
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') +
    _comprendreLeCadreRenduTete(outil, COMPRENDRE_LE_CADRE_PHRASES_PNRR.delais) +
    _comprendreLeCadreRenduDates() +
    '<h2 class="cc-titre2">Que vous arrive-t-il ?</h2>' +
    '<div class="cc-puces">' + _comprendreLeCadreRenduPuces(familles, _comprendreLeCadreFiltreDelais, 'Tout') + '</div>' +
    '<div id="comprendreLeCadreListeDelais" aria-live="polite">' + _comprendreLeCadreRenduListeDelais() + '</div>' +
    _comprendreLeCadreRenduOuLire('delais') +
    _comprendreLeCadreRenduBoutonSignaler('Délais à ne pas rater (comprendre-le-cadre)', 'Un délai qui a changé ou qui manque ? Dites-le nous : cela aide les autres.');
}

// « Lire la fiche » : le retour ramène sur la page d'où l'on vient. Rebranchable après un tri (`zone`).
function _comprendreLeCadreBrancherBoutonsFiche(zone, ecran, titre) {
  zone.querySelectorAll('[data-comprendre-le-cadre-delai-fiche]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = this.dataset.comprendreLeCadreDelaiFiche.split('|');
      comprendreLeCadreOuvrirFiche(p[0], p[1], titre, 'comprendre-le-cadre', function () {
        _comprendreLeCadreEtat.ecran = ecran;
        naviguerVers('comprendre-le-cadre');
      });
    });
  });
}

function _comprendreLeCadreBrancherPuces(apresChoix) {
  document.querySelectorAll('[data-cc-puce]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var choisi = this;
      document.querySelectorAll('[data-cc-puce]').forEach(function (b) {
        b.classList.toggle('actif', b === choisi);
        b.setAttribute('aria-pressed', String(b === choisi));
      });
      apresChoix(choisi.dataset.ccPuce);
    });
  });
}

function _comprendreLeCadreBrancherDelais() {
  _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
  _comprendreLeCadreBrancherBoutonsFiche(document, 'delais', 'Délais à ne pas rater');
  _comprendreLeCadreBrancherPuces(function (cle) {
    _comprendreLeCadreFiltreDelais = cle;
    var liste = document.getElementById('comprendreLeCadreListeDelais');
    liste.innerHTML = _comprendreLeCadreRenduListeDelais();
    _comprendreLeCadreBrancherBoutonsFiche(liste, 'delais', 'Délais à ne pas rater');
  });
}

// La phrase de prudence de chaque page, reprise telle quelle dans « Nouveautés ».
var COMPRENDRE_LE_CADRE_PHRASES_PNRR = {
  delais: 'Ces délais sont donnés à titre de repère : vérifiez sur la fiche et auprès de l\'organisme concerné.',
  arnaques: 'Si vous avez un doute, ne répondez pas sur le moment : raccrochez ou fermez la page, puis vérifiez auprès de l\'organisme lui-même, avec les coordonnées de son site officiel.'
};

// ---- Page « Alertes arnaques » ----

// `opts` (page « Nouveautés ») : { liste: alertes à montrer (déjà filtrées), marque: alerte -> repère « Nouveau » }.
function _comprendreLeCadreRenduListeArnaques(opts) {
  var o = opts || {};
  var rubrique = function (libelle, texte) { return texte ? '<p class="comprendre-le-cadre-arnaque-rubrique"><strong>' + libelle + '</strong> ' + _comprendreLeCadreEchapper(texte.charAt(0).toUpperCase() + texte.slice(1)) + '</p>' : ''; };   // majuscule après le titre de la rubrique
  return (o.liste || _comprendreLeCadreArnaques.filter(function (a) { return !_comprendreLeCadreFiltreArnaques || a.theme === _comprendreLeCadreFiltreArnaques; })).map(function (a) {
    var famille = COMPRENDRE_LE_CADRE_THEMES_ARNAQUES.filter(function (t) { return t.cle === a.theme; })[0];
    return '<article class="cc-arnaque">' +
      '<header><i class="bi ' + (famille ? famille.icone : 'bi-shield-exclamation') + '" aria-hidden="true"></i><h3>' + _comprendreLeCadreEchapper(a.titre) + '</h3></header>' +
      '<div class="cc-arnaque-dedans">' + (o.marque ? o.marque(a) : '') +
        (a.statut === 'a-valider' ? '<p><span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--a">À valider : visible seulement sur cet ordinateur</span></p>' : '') +
        (a.exemple
          ? '<p class="cc-bulle">' + _comprendreLeCadreEchapper(a.exemple).replace(/\*([^*]+)\*/g, '<mark>$1</mark>') + '</p><p class="cc-legende">Exemple inventé, pour reconnaître le piège.</p>'
          : '<p class="mb-2">' + _comprendreLeCadreEchapper(a.sePasse) + '</p>') +
        '<details class="cc-quefaire"><summary>Que faire ?</summary>' +
          rubrique('Ce qui se passe.', a.sePasse) + rubrique('Comment le reconnaître.', a.reconnaitre) + rubrique('Quoi faire.', a.quoiFaire) + rubrique('Où signaler.', a.signaler) +
          '<p class="mb-0 mt-2"><span class="comprendre-le-cadre-pastille"><i class="bi bi-patch-check-fill"></i> Vérifié le ' + _comprendreLeCadreDateFr(a.verifiee) + '</span></p>' +
          (a.sourceUrl
            ? '<p class="mb-0 mt-2"><a class="comprendre-le-cadre-digest-btn-source" href="' + a.sourceUrl.replace(/"/g, '%22') + '" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> Ouvrir la source officielle</a>' +
              '<span class="small text-muted d-block mt-1">Source : ' + _comprendreLeCadreEchapper(a.sourceLibelle) + '. Ce lien ouvre un autre site.</span></p>'
            : (a.sourceLibelle ? '<p class="small text-muted mb-0 mt-2">Source : ' + _comprendreLeCadreEchapper(a.sourceLibelle) + '.</p>' : '')) +
        '</details>' +
      '</div></article>';
  }).join('');
}

// Les gestes viennent de la fiche « Victime d'une arnaque » (juridique-aide-escroquerie) : la modifier ici aussi si elle change.
function _comprendreLeCadreRenduUrgence(surPlace) {
  return '<details class="cc-urgence"><summary><i class="bi bi-exclamation-triangle" aria-hidden="true"></i> J\'ai déjà donné de l\'argent ou mes codes</summary>' +
    '<div class="cc-urgence-dedans"><ol class="mb-2">' +
      '<li><strong>Appelez votre banque</strong> tout de suite.</li>' +
      '<li>Faites <strong>opposition</strong> si votre carte ou vos chèques sont utilisés.</li>' +
      '<li>Carte encore avec vous : signalez la fraude sur <strong>Perceval</strong>.</li>' +
      '<li>Contenu trompeur sur internet : signalez-le sur <strong>Pharos</strong>.</li>' +
      '<li><strong>Portez plainte</strong> et gardez toutes les preuves.</li>' +
    '</ol>' +
    '<p class="mb-1">Pour être conseillé, gratuitement :</p>' +
    '<p class="mb-1"><a class="cc-tel" href="tel:0805805817"><i class="bi bi-telephone"></i> 0 805 805 817</a></p>' +
    '<p class="small text-muted mb-2">Info Escroqueries, du lundi au vendredi, de 9 h à 18 h 30.</p>' +
    _comprendreLeCadreBoutonFiche({ rayon: 'juridique', fiche: 'juridique-aide-escroquerie' }, 'Lire la fiche complète', surPlace) +
    '</div></details>';
}

function _comprendreLeCadreRenduReflexes() {
  var reflexe = function (icone, titre, suite) { return '<div class="cc-reflexe"><i class="bi ' + icone + '" aria-hidden="true"></i><strong>' + titre + '</strong><span>' + suite + '</span></div>'; };
  return '<div class="cc-reflexes">' + reflexe('bi-hand-index', 'Je ne clique pas', 'sur un lien reçu') + reflexe('bi-lock', 'Je ne donne rien', 'ni code, ni argent') + reflexe('bi-search', 'Je vérifie moi-même', 'sur le site officiel') + '</div>';
}

// Le filigrane sur les papiers envoyés (demande de Denis, 26/12/2026). Sources : Ma Sécurité « Usurpation d'identité »
// (06/11/2026), France Travail « Filigrane Facile », Banque de France (arnaque à la location), Service-Public F34092.
function _comprendreLeCadreRenduFiligrane() {
  var bouton = function (nom, url) { return '<a class="comprendre-le-cadre-digest-btn-source" href="' + url + '" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> ' + nom + '</a>'; };
  // Plié par défaut pour prendre peu de place ; le titre reste toujours visible (demande de Denis, 26/12/2026).
  return '<details class="cc-filigrane"><summary><i class="bi bi-file-earmark-lock" aria-hidden="true"></i> <span>Avant d’envoyer vos papiers</span><i class="bi bi-chevron-down cc-filigrane-fleche" aria-hidden="true"></i></summary>' +
    '<div class="cc-filigrane-dedans">' +
    '<p><strong>Ajoutez un filigrane</strong> : un texte en travers de la copie qui dit <strong>à qui</strong> vous l’envoyez, <strong>pour quoi</strong> et <strong>à quelle date</strong>. Il devient bien plus difficile de s’en servir à votre place.</p>' +
    '<p class="cc-filigrane-exemple">Exemple : « Pour l’agence Martin, location uniquement, le 4 mars »</p>' +
    '<p class="cc-filigrane-boutons">' + bouton('Filigrane Facile, gratuit', 'https://filigrane.beta.gouv.fr/') + bouton('DossierFacile, pour un logement', 'https://www.dossierfacile.logement.gouv.fr/') + '</p>' +
    '<p>Sans ordinateur : écrivez ces mots à la main sur la photocopie, bien visibles.</p>' +
    '<p class="mb-0">Des papiers demandés <strong>avant la visite</strong> d’un logement : c’est un signe d’arnaque.</p></div></details>';
}

// Les conseils au-dessus des alertes. La page de ce module ET celle des « Nouveautés » passent par ici : un bloc ajouté
// ici se lit aux deux endroits (demande de Denis, 26/12/2026 : le filigrane manquait dans les Nouveautés).
function _comprendreLeCadreRenduConseils(surPlace) {
  return _comprendreLeCadreRenduReflexes() + _comprendreLeCadreRenduUrgence(surPlace) + _comprendreLeCadreRenduFiligrane();
}

function _comprendreLeCadreRenduArnaques(outil) {
  var familles = COMPRENDRE_LE_CADRE_THEMES_ARNAQUES.filter(function (t) {
    return _comprendreLeCadreArnaques.some(function (a) { return a.theme === t.cle; });
  });
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') +
    _comprendreLeCadreRenduTete(outil, COMPRENDRE_LE_CADRE_PHRASES_PNRR.arnaques) +
    _comprendreLeCadreRenduConseils() +
    '<h2 class="cc-titre2">Reconnaître le piège</h2>' +
    '<div class="cc-puces">' + _comprendreLeCadreRenduPuces(familles, _comprendreLeCadreFiltreArnaques, 'Toutes') + '</div>' +
    '<div id="comprendreLeCadreListeArnaques" aria-live="polite">' + _comprendreLeCadreRenduListeArnaques() + '</div>' +
    _comprendreLeCadreRenduOuLire('arnaques') +
    _comprendreLeCadreRenduBoutonSignaler('Alertes arnaques (comprendre-le-cadre)', 'Une arnaque qui n\'est pas ici ? Dites-le nous : cela aide les autres.');
}

function _comprendreLeCadreBrancherArnaques() {
  _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
  _comprendreLeCadreBrancherBoutonsFiche(document, 'arnaques', 'Alertes arnaques');
  _comprendreLeCadreBrancherPuces(function (cle) {
    _comprendreLeCadreFiltreArnaques = cle;
    document.getElementById('comprendreLeCadreListeArnaques').innerHTML = _comprendreLeCadreRenduListeArnaques();
  });
}

// ---- Façade « Pour ne rien rater » pour la page « Nouveautés » (consigne 1118) : mêmes données, mêmes cartes, jamais recopiées ----
// suite({ delais, arnaques, dates, familles, themes }) une fois les trois fichiers lus.
function comprendreLeCadreLirePourNeRienRater(suite) {
  _comprendreLeCadreChargerPourNeRienRater(function () {
    suite({
      delais: _comprendreLeCadreDelais, arnaques: _comprendreLeCadreArnaques, dates: _comprendreLeCadreDatesDuMoment(),
      themes: _comprendreLeCadreGrouperDelais(_comprendreLeCadreDelais).map(function (g) { return { cle: g.theme, libelle: g.theme }; }),
      familles: COMPRENDRE_LE_CADRE_THEMES_ARNAQUES.filter(function (t) { return _comprendreLeCadreArnaques.some(function (a) { return a.theme === t.cle; }); })
    });
  });
}
function comprendreLeCadreRenduDelais(liste, marque) { return _comprendreLeCadreRenduListeDelais({ liste: liste, marque: marque, surPlace: true }); }
function comprendreLeCadreRenduDates(liste, marque) { return liste.length ? _comprendreLeCadreRenduDates({ liste: liste, marque: marque, surPlace: true }) : ''; }
function comprendreLeCadreRenduArnaques(liste, marque) { return _comprendreLeCadreRenduListeArnaques({ liste: liste, marque: marque }); }
function comprendreLeCadreRenduConseilsArnaques() { return _comprendreLeCadreRenduConseils(true); }
function comprendreLeCadrePhrasePnrr(cle) { return COMPRENDRE_LE_CADRE_PHRASES_PNRR[cle] || ''; }
function comprendreLeCadreRenduOuLire(cle) { return _comprendreLeCadreRenduOuLire(cle); }
function comprendreLeCadreRenduPuces(familles, choisie, libelleTout) { return _comprendreLeCadreRenduPuces(familles, choisie, libelleTout); }
// La page complète dans ce module, depuis « Nouveautés » (`ecran` : 'delais' ou 'arnaques').
function comprendreLeCadreOuvrirPourNeRienRater(ecran) {
  _comprendreLeCadreEtat.ecran = ecran === 'arnaques' ? 'arnaques' : 'delais';
  naviguerVers('comprendre-le-cadre');
}

// Index courant dans COMPRENDRE_LE_CADRE_ETAPES pour l'écran affiché.
function _comprendreLeCadreIndexEtape() {
  var e = _comprendreLeCadreEtat.ecran;
  if (e === 'rayon' || e === 'fiche' || e === 'structures') { return 1; }
  if (e === 'orienteur' || e.indexOf('recherche-') === 0) { return 2; }
  if (COMPRENDRE_LE_CADRE_OUTILS.some(function (o) { return o.dossier === e; }) || e === 'delais' || e === 'arnaques') { return 3; }
  return 0;
}

// Fil « Vous êtes ici » (consigne 93) : le nom du module, puis le lieu courant. Sur un rayon, on lit le vrai nom du rayon ; sur une fiche, le fil
// garde le rayon cliquable pour y revenir. Numéros transmis à _comprendreLeCadreFilAller : 0 = accueil du module, 1 = liste du rayon.
function _comprendreLeCadreChaineFil() {
  var idx = _comprendreLeCadreIndexEtape();
  var nom = 'Comprendre le cadre';
  if (idx === 0) { return [{ label: nom, aller: null }]; }
  if (_comprendreLeCadreEtat.ecran === 'fiche' && _comprendreLeCadreEtat.depuisAides) { return [{ label: 'Les aides', aller: 9 }, { label: 'La fiche', aller: null }]; }
  var rayon = (typeof RAYON_LABEL !== 'undefined' && _comprendreLeCadreEtat.rayon && RAYON_LABEL[_comprendreLeCadreEtat.rayon]) ? RAYON_LABEL[_comprendreLeCadreEtat.rayon].titre : '';
  if (idx === 1 && rayon) {
    if (_comprendreLeCadreEtat.ecran === 'fiche') { return [{ label: nom, aller: 0 }, { label: rayon, aller: 1 }, { label: 'La fiche', aller: null }]; }
    return [{ label: nom, aller: 0 }, { label: rayon, aller: null }];
  }
  return [{ label: nom, aller: 0 }, { label: COMPRENDRE_LE_CADRE_ETAPES[idx].label, aller: null }];
}

function _comprendreLeCadreFilAller(numero) {
  _comprendreLeCadreEtat.depuisAides = false;
  _comprendreLeCadreEtat.pile = [];
  if (numero === 9) { naviguerVers('les-aides'); return; }
  _comprendreLeCadreEtat.ecran = (numero === 1 && _comprendreLeCadreEtat.rayon) ? 'rayon' : 'accueil';
  pageComprendreLeCadre();
}

// En-tête commune à tous les écrans du module (façade, voir plus bas).
// Ordre repris de l'implémentation de référence (ctHtmlBandeReprise(),
// modules/coherence-transversale/ui.js, LANGAGE_VISUEL_COMMUN 5bis) :
// la barre d'étapes D'ABORD (plus haute), le bouton partagé « Revoir la
// présentation » juste en dessous - jamais l'inverse (retour Denis,
// 2026-09-05 : l'ordre précédent plaçait le bouton au-dessus).
function _comprendreLeCadreRenduEnTete() {
  return '' +
    (typeof barreRepereNavigation === 'function'
      ? barreRepereNavigation(COMPRENDRE_LE_CADRE_ETAPES, _comprendreLeCadreIndexEtape(), { chaine: _comprendreLeCadreChaineFil(), surClic: '_comprendreLeCadreFilAller' })
      : '') +
    (typeof htmlBoutonRevoirModule === 'function'
      ? htmlBoutonRevoirModule('btnComprendreLeCadreRevoirIntro', 'bi-newspaper', 'Revoir la présentation', false)
      : '');
}

// Pied commun : la barre fixe partagée par tous les modules
// (barre-navigation-fixe), toujours visible quel que soit le défilement.
function _comprendreLeCadreRenduPiedFixe() {
  return (typeof barreNavigation === 'function')
    ? '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: '_comprendreLeCadreAllerVersPrecedent()' }) + '</div>'
    : '';
}

// ------------------------------------------------------------
// Flèche « Précédent » du navigateur (retour Denis 2026-10-16, brique B.24 de docs/BRIQUES_COMMUNES.md).
// Les écrans du module (accueil, rayon, fiche, structures, outils, recherche guidée) se déduisent de _comprendreLeCadreEtat et sont dessinés par
// pageComprendreLeCadre() : chaque dessin appelle _comprendreLeCadreSynchroniserHistorique(), et chaque changement d'écran devient une entrée de l'historique.
// L'état (y compris les fiches déjà chargées) est copié dans l'entrée et remis tel quel par « Précédent » / « Suivant ». Les écrans « Chargement... »
// ne passent pas par pageComprendreLeCadre() : ils ne comptent pas comme des écrans.
// ------------------------------------------------------------
function _comprendreLeCadreCopierEtat() {
  var copie = {};
  Object.keys(_comprendreLeCadreEtat).forEach(function (k) { copie[k] = _comprendreLeCadreEtat[k]; });
  return copie;
}

function _comprendreLeCadreSynchroniserHistorique() {
  if (typeof historiqueInterneSynchroniser !== 'function') { return; }
  var e = _comprendreLeCadreEtat;
  historiqueInterneSynchroniser('comprendre-le-cadre', {
    cle: JSON.stringify([e.ecran, e.rayon || null, e.ficheId || null, e.digestVue || null, e.digestTrimestre || null, e.ecran === 'fiche' && e.depuisAides ? 'aides' : null]),
    etat: _comprendreLeCadreCopierEtat()
  });
}

function _comprendreLeCadreRestaurerHistorique(instantane) {
  // L'objet d'état reste le même (d'autres fonctions le désignent par son nom) : on le vide puis on le remplit.
  Object.keys(_comprendreLeCadreEtat).forEach(function (k) { delete _comprendreLeCadreEtat[k]; });
  Object.keys(instantane.etat).forEach(function (k) { _comprendreLeCadreEtat[k] = instantane.etat[k]; });
  _comprendreLeCadreDetourPresentation = false;
}

// js/app.js est chargé APRÈS ce fichier : le module s'inscrit au premier dessin de la page, pas au chargement.
function _comprendreLeCadreInscrireHistorique() {
  if (typeof historiqueInterneBrancher === 'function') { historiqueInterneBrancher('comprendre-le-cadre', _comprendreLeCadreRestaurerHistorique); }
}

// Un seul cran en arrière à la fois, jamais un saut par-dessus l'accueil
// du module (retour Denis, 2026-09-05 : « le bouton retour doit garder la
// trace historique et ramener à chaque fois d'un cran en arrière ») -
// PARTAGÉE par le bouton contextuel en tête de chaque écran ET le bouton
// « Retour » de la barre fixe du bas : les deux doivent se comporter
// EXACTEMENT pareil, jamais deux logiques de navigation qui pourraient
// diverger. Seul l'accueil du module n'a plus de cran interne : il sort
// vers la présentation (règle LANGAGE_VISUEL_COMMUN 5bis, point 1),
// laquelle renvoie elle-même vers la vraie page précédente (la carte
// d'accueil, carteRetour: 'informe' dans pageIntroSeTenirInforme()).
function _comprendreLeCadreAllerVersPrecedent() {
  var e = _comprendreLeCadreEtat;
  var estOutil = COMPRENDRE_LE_CADRE_OUTILS.some(function (o) { return o.dossier === e.ecran; }) || e.ecran === 'delais' || e.ecran === 'arnaques';
  if (e.ecran === 'fiche' && (e.pile || []).length) {
    var p = e.pile[e.pile.length - 1];
    e.pile = e.pile.slice(0, -1);
    var bouton = typeof _provenanceExterneModule !== 'undefined' ? _provenanceExterneModule : null;
    if (p.externe) {
      if (bouton && bouton.label === p.externe.label) { revenirRetourModuleExterne(); return; }
      if (typeof effacerRetourModuleExterne === 'function') { effacerRetourModuleExterne(); }
      p.externe.retour();
      return;
    }
    // Revenue à « Comprendre le cadre » par la page : le bouton « Revenir à Comprendre le cadre » n'a plus lieu d'être.
    if (e.depuisAides && !p.depuisAides && bouton && bouton.label === 'Comprendre le cadre') { remonterRetourModuleExterne(); }
    e.rayon = p.rayon; e.ficheId = p.ficheId; e.fiches = p.fiches; e.depuisAides = p.depuisAides;
  } else if (e.ecran === 'fiche' && e.depuisAides) {
    naviguerVers('les-aides');
    return;
  } else if (e.ecran === 'fiche' || e.ecran === 'structures') {
    e.ecran = 'rayon';
  } else if (e.ecran === 'recherche-resultat') {
    e.ecran = 'recherche-prompt2';
  } else if (e.ecran === 'recherche-prompt2') {
    e.ecran = 'recherche-questions';
  } else if (e.ecran === 'recherche-questions') {
    e.ecran = 'recherche-sujets';
  } else if (e.ecran === 'recherche-sujets') {
    e.ecran = 'recherche-prompt1';
  } else if (e.ecran === 'recherche-prompt1') {
    e.ecran = 'orienteur';
  } else if (e.ecran === 'rayon' || e.ecran === 'orienteur' || estOutil) {
    e.ecran = 'accueil';
  } else {
    // Déjà sur l'accueil du module : on sort vers la présentation en
    // mode NORMAL (jamais en détour), pour que son propre « Retour »
    // continue vers la vraie page précédente (la carte « Se tenir
    // informé »). En détour, la présentation afficherait « Revenir au
    // module » et on bouclerait accueil <-> présentation sans fin
    // (LECONS section 2, variante boucle infinie ; balayage 2026-09-09).
    _comprendreLeCadreRetour();
    return;
  }
  pageComprendreLeCadre();
}

// « Retour » de la barre du bas depuis l'accueil du module : présentation
// en mode NORMAL. À ne pas confondre avec _comprendreLeCadreRevoirPresentation()
// (bouton « Revoir la présentation » de l'en-tête), qui lui ouvre la
// présentation EN DÉTOUR (« Revenir au module »).
function _comprendreLeCadreRetour() {
  _comprendreLeCadreDetourPresentation = false;
  if (typeof naviguerVers === 'function') { naviguerVers('se-tenir-informe-intro'); }
}

// Partagée par le bouton du pied fixe ET le bouton « Revoir la
// présentation » de l'en-tête. Marque le détour : la page de
// présentation affichera alors « Revenir au module » et le clic
// retombera pile sur l'écran quitté (l'écran interne n'est jamais remis
// à zéro, il reste en mémoire). Le drapeau est nettoyé au retour dans le
// module (haut de pageComprendreLeCadre()).
function _comprendreLeCadreRevoirPresentation() {
  _comprendreLeCadreDetourPresentation = true;
  if (typeof naviguerVers === 'function') { naviguerVers('se-tenir-informe-intro'); }
}

// « Revenir au module » depuis la présentation en détour - retour exact à
// l'écran quitté. Fonction globale : appelée depuis la config de
// pageIntroSeTenirInforme() (data/metiers.js).
function comprendreLeCadreRevenirDeLaPresentation() {
  _comprendreLeCadreDetourPresentation = false;
  if (typeof naviguerVers === 'function') { naviguerVers('comprendre-le-cadre'); }
}
window.comprendreLeCadreRevenirDeLaPresentation = comprendreLeCadreRevenirDeLaPresentation;

// Écran d'accueil du module. La recherche (retour Denis, 2026-09-05)
// filtre les rayons et les outils par titre et par description ("quoi",
// RAYON_LABEL/COMPRENDRE_LE_CADRE_OUTILS) - jamais le contenu des
// fiches elles-mêmes, qui ne sont pas chargées sur cet écran (décision
// d'architecture : jamais les 14 rayons préchargés). Une recherche par
// fiche viendra avec le chantier d'indexation, une fois le contenu migré.
function _comprendreLeCadreRenduAccueil() {
  return '' +
    '<div class="text-center mb-3">' +
      '<h1><i class="bi bi-newspaper"></i> Comprendre le cadre</h1>' +
      '<p class="sousTitre">Des fiches courtes et des liens officiels, à consulter quand vous en avez besoin.</p>' +
    '</div>' +
    _comprendreLeCadreRenduBandeauTerritoire() +
    _comprendreLeCadreRenduOutils() +
    _comprendreLeCadreRenduPourNeRienRater() +
    // TACHE (relecture LECONS 9.10 avant commit) : .alert-light, .bg-light,
    // .form-control et .input-group-text sont des classes Bootstrap non
    // adaptees au mode sombre nulle part dans css/style.css (verifie par
    // grep avant d'ecrire ce fichier, puis confirme a l'oeil dans le
    // navigateur : boites blanches figees en mode sombre). Plutot que
    // d'ajouter une regle de plus a un fichier partage, classes propres au
    // module (comprendre-le-cadre.css), qui consomment directement les
    // variables deja theme-aware (--bg-subtle, --border, --text-strong...).
    // Retour Denis 2026-10-15 : la phrase sur la façon dont sont faites les fiches
    // ne reste plus affichée en haut (page trop chargée) : un dépliant fermé,
    // à la même place, qui s'ouvre au clic. Nom différent de « Comment lire
    // ces fiches » (dépliant du bas) pour ne pas créer de confusion.
    '<details class="comprendre-le-cadre-depli comprendre-le-cadre-depli--haut" id="comprendreLeCadreCommentFiches">' +
      '<summary><span class="comprendre-le-cadre-depli-titre">Comment sont faites ces fiches ?</span>' +
      '<span class="comprendre-le-cadre-depli-clic">Cliquez pour ouvrir</span></summary>' +
      '<div class="comprendre-le-cadre-depli-corps"><p class="mb-0">Les fiches de cet espace sont rédigées à la main, à une date indiquée. ' +
      'Les règles et les chiffres peuvent évoluer : sous chaque fiche, le lien officiel pointe vers la version à jour.</p></div>' +
    '</details>' +
    '<div class="comprendre-le-cadre-recherche mb-1">' +
      '<i class="bi bi-search"></i>' +
      '<input type="text" id="comprendreLeCadreRechercheInput" placeholder="Chercher : une aide, un contrat, un mot...">' +
    '</div>' +
    '<p class="small text-muted mb-4" id="comprendreLeCadreRechercheVide" hidden>Aucun rayon ne correspond à cette recherche.</p>' +
    '<div class="comprendre-le-cadre-encart mb-3">' +
      '<p class="mb-2"><strong>Vous ne trouvez pas, ou votre situation touche plusieurs sujets ?</strong> Décrivez-la avec vos mots, une recherche sera préparée pour vous.</p>' +
      '<button type="button" class="btn btn-primary" data-comprendre-le-cadre-ouvrir-orienteur>' +
        '<i class="bi bi-search"></i> Affiner ma recherche' +
      '</button>' +
    '</div>' +
    _comprendreLeCadreRenduFamilles() +
    _comprendreLeCadreRenduAccueilExtra();
}

// ============================================================
// Bas de l'accueil : « Comment lire ces fiches » + « Le tableau des
// sources officielles » (2 dépliants, décision Denis 2026-09-06 option A).
// Chargés une fois par session, l'accueil se re-rend quand c'est prêt.
// ============================================================

function _comprendreLeCadreChargerAccueilExtra() {
  if (_comprendreLeCadreAccueilExtraEtat === 'encours' || _comprendreLeCadreAccueilExtraEtat === 'ok') { return; }
  _comprendreLeCadreAccueilExtraEtat = 'encours';
  var fiches = Promise.all(COMPRENDRE_LE_CADRE_METHODE_FICHES.map(function (id) {
    return fetch(COMPRENDRE_LE_CADRE_BASE_CONTENU + 'methode/' + id + '.md')
      .then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
  }));
  var sources = fetch(COMPRENDRE_LE_CADRE_CHEMIN_SOURCES)
    .then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
  var liens = new Promise(function (res) { _comprendreLeCadreChargerLiensVerifies(res, function () { res({}); }); });
  Promise.all([fiches, sources, liens]).then(function (r) {
    _comprendreLeCadreCacheMethode = r[0].map(function (t, i) {
      var f = t ? _comprendreLeCadreParserFiche(t) : null;
      return f ? { titre: f.titre, pour_qui: f.pour_qui, corps: _comprendreLeCadreRenduCorpsMethode(f.corps) } : null;
    }).filter(Boolean);
    _comprendreLeCadreCacheSourcesOfficielles = _comprendreLeCadreParserSourcesOfficielles(r[1], r[2]);
    _comprendreLeCadreAccueilExtraEtat = 'ok';
    // Seulement si l'accueil du module est bien à l'écran : sinon il recouvrait l'attente d'une fiche (défaut vu dans le film, 16/12/2026).
    if (_comprendreLeCadreEtat.ecran === 'accueil' && document.getElementById('comprendreLeCadreOutils')) { pageComprendreLeCadre(); }
  }).catch(function () { _comprendreLeCadreAccueilExtraEtat = 'erreur'; });
}

// sources.txt : « nom | à quoi ça sert | quand l'ouvrir | nom-du-lien ».
// L'adresse (et sa date) vient de liens-verifies.txt ; lien cliquable
// seulement si la date de vérification est renseignée (LECONS 9.16).
function _comprendreLeCadreParserSourcesOfficielles(texte, liens) {
  return (texte || '').split('\n').map(function (l) {
    var s = l.trim();
    if (!s || s.charAt(0) === '#') { return null; }
    var p = s.split('|').map(function (x) { return x.trim(); });
    if (p.length < 4 || !p[0]) { return null; }
    var lien = (liens && liens[p[3]]) || {};
    return {
      nom: p[0], aQuoi: p[1], quand: p[2],
      url: lien.dateVerification ? lien.url : '',
      date: lien.dateVerification || ''
    };
  }).filter(Boolean);
}

// Corps d'une fiche méthode : ## sous-titres, **gras**, listes, paragraphes.
function _comprendreLeCadreRenduCorpsMethode(corps) {
  var html = '', dansListe = false;
  var gras = function (s) { return _comprendreLeCadreEchapper(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); };
  (corps || '').replace(/^#\s+.*$/m, '').split('\n').forEach(function (brute) {
    var ligne = brute.trim();
    if (!ligne) { if (dansListe) { html += '</ul>'; dansListe = false; } return; }
    var mH = ligne.match(/^##\s+(.+)$/);
    if (mH) {
      if (dansListe) { html += '</ul>'; dansListe = false; }
      html += '<p class="fw-semibold mt-3 mb-1">' + _comprendreLeCadreEchapper(mH[1]) + '</p>';
      return;
    }
    var mL = ligne.match(/^[-*]\s+(.+)$/);
    if (mL) {
      if (!dansListe) { html += '<ul>'; dansListe = true; }
      html += '<li>' + gras(mL[1]) + '</li>';
      return;
    }
    if (dansListe) { html += '</ul>'; dansListe = false; }
    html += '<p>' + gras(ligne) + '</p>';
  });
  if (dansListe) { html += '</ul>'; }
  return html;
}

function _comprendreLeCadreRenduAccueilExtra() {
  if (_comprendreLeCadreAccueilExtraEtat !== 'ok') { return ''; }
  var html = '';

  var fiches = _comprendreLeCadreCacheMethode || [];
  if (fiches.length) {
    html += '<details class="comprendre-le-cadre-depli">' +
      '<summary><span class="comprendre-le-cadre-depli-titre">Comment lire ces fiches</span>' +
      '<span class="comprendre-le-cadre-depli-clic">Cliquez pour ouvrir</span>' +
      '<span class="comprendre-le-cadre-depli-desc">Deux repères de méthode : savoir quelle version d\'une règle s\'applique, reconnaître une source officielle.</span></summary>' +
      '<div class="comprendre-le-cadre-depli-corps">' +
      fiches.map(function (f) {
        return '<details class="comprendre-le-cadre-depli">' +
          '<summary><span class="comprendre-le-cadre-depli-titre">' + _comprendreLeCadreEchapper(f.titre) + '</span>' +
          '<span class="comprendre-le-cadre-depli-clic">Cliquez pour ouvrir</span>' +
          (f.pour_qui ? '<span class="comprendre-le-cadre-depli-desc">' + _comprendreLeCadreEchapper(f.pour_qui) + '</span>' : '') +
          '</summary><div class="comprendre-le-cadre-depli-corps">' + f.corps + '</div></details>';
      }).join('') +
      '</div></details>';
  }

  var sources = _comprendreLeCadreCacheSourcesOfficielles || [];
  if (sources.length) {
    html += '<details class="comprendre-le-cadre-depli">' +
      '<summary><span class="comprendre-le-cadre-depli-titre">Le tableau des sources officielles</span>' +
      '<span class="comprendre-le-cadre-depli-clic">Cliquez pour ouvrir</span>' +
      '<span class="comprendre-le-cadre-depli-desc">À quoi sert chaque source, et quand l\'ouvrir.</span></summary>' +
      '<div class="comprendre-le-cadre-depli-corps"><ul class="comprendre-le-cadre-sources">' +
      sources.map(function (s) {
        return '<li>' +
          '<span class="comprendre-le-cadre-source-nom">' + _comprendreLeCadreEchapper(s.nom) + '</span>' +
          '<span class="d-block small text-muted">' + _comprendreLeCadreEchapper(s.aQuoi) + '</span>' +
          '<span class="d-block small text-muted"><em>' + _comprendreLeCadreEchapper(s.quand) + '</em></span>' +
          (s.url
            ? '<span class="d-block mt-1">' + boutonExterneHtml(s.url, 'Ouvrir cette source', { petit: true }) + '</span>' +
              '<span class="comprendre-le-cadre-source-date">adresse vérifiée le ' + _comprendreLeCadreDateFr(s.date) + '</span>'
            : '<span class="comprendre-le-cadre-source-date comprendre-le-cadre-source-nonverif">adresse pas encore vérifiée</span>') +
          '</li>';
      }).join('') +
      '</ul></div></details>';
  }
  return html;
}

// Écran « Affiner ma recherche » (ex-orienteur « Par où commencer ? »,
// décision 19 de la maquette + chantier récit libre 2026-09-06). Deux
// parties : (1) les cases à cocher, voie rapide, réponse immédiate et
// déterministe, jamais un avis sur la personne ; (2) le champ libre, qui
// prépare un texte de recherche pour un assistant en ligne (2e temps de
// la maquette, enfin construit). État de l'écran : `orienteur`.
function _comprendreLeCadreRenduOrienteur() {
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Revenir à Comprendre le cadre') +
    '<h1><i class="bi bi-search"></i> Affiner ma recherche</h1>' +
    '<p class="fs-6">Deux façons de trouver les bons sujets. La première si vous savez nommer votre situation. La seconde si c\'est plus flou.</p>' +
    '<h2 class="h5 fw-bold mt-4 mb-1">1. Cochez ce qui vous concerne</h2>' +
    '<p class="small text-muted mb-2">Vous pouvez en cocher plusieurs. Ce n\'est pas un avis sur vous : c’est juste pour vous montrer les rayons à regarder.</p>' +
    '<div class="comprendre-le-cadre-orienteur-cases mb-3" id="comprendreLeCadreOrienteurCases">' +
      ORIENTEUR_CASES.map(function (c) {
        return '<button type="button" class="comprendre-le-cadre-case" data-comprendre-le-cadre-case="' + c.r + '">' +
          '<i class="bi bi-square"></i><span>' + c.libelle + '</span></button>';
      }).join('') +
    '</div>' +
    '<div id="comprendreLeCadreOrienteurResultat"></div>' +
    '<h2 class="h5 fw-bold mt-4 mb-1">2. Ou décrivez votre situation avec vos mots</h2>' +
    '<div class="comprendre-le-cadre-encart comprendre-le-cadre-avert mb-2">' +
      '<i class="bi bi-shield-lock"></i> <strong>N\'écrivez pas votre nom, votre adresse, le nom de votre employeur.</strong> ' +
      'Décrivez la situation, pas les personnes. Rien n\'est enregistré.' +
    '</div>' +
    '<textarea id="comprendreLeCadreRechercheTexte" class="comprendre-le-cadre-textarea" rows="4" ' +
      'placeholder="Par exemple : je viens de trouver un emploi à trente kilomètres, je n\'ai pas le permis, ' +
      'j\'ai encore des dettes d\'un ancien loyer et je ne sais pas si je peux être aidé pour la voiture...">' +
      _comprendreLeCadreEchapper((_comprendreLeCadreRecherche || {}).texteLibre || '') + '</textarea>' +
    '<p class="small text-muted mt-1 mb-2">L\'application prépare un texte de recherche. Vous le collez chez un assistant en ligne, ' +
      'qui vous renvoie les sujets que votre message touche (pas un avis sur vous), et vous pose au besoin quelques questions.</p>' +
    '<button type="button" class="btn btn-primary" id="comprendreLeCadreRecherchePreparer" disabled>' +
      'Préparer ma recherche <i class="bi bi-arrow-right"></i></button>';
}

// ---- « Affiner ma recherche » : le premier temps (prompt 1) ----

// Construit le premier texte de recherche à partir du champ libre + du
// territoire connu. Socle et ton repris de l'outil de veille (voir
// _comprendreLeCadreSocleRecherche / COMPRENDRE_LE_CADRE_TON_RECHERCHE).
function _comprendreLeCadreRecherchePrompt1() {
  var r = _comprendreLeCadreRecherche || {};
  var terr = _comprendreLeCadreTerritoirePourPrompt();
  return _comprendreLeCadreSocleRecherche() + "\n\n"
    + "J'accompagne une personne en insertion professionnelle. Elle a décrit sa situation avec ses mots ; "
    + "aide-la à comprendre quels sujets sa demande touche.\n\n"
    + "Ce qu'elle a écrit, tel quel :\n« " + (r.texteLibre || '').trim() + " »\n\n"
    + "D'abord : reformule sa demande dans un français correct et clair, en une ou deux phrases, sans rien "
    + "ajouter ni retirer. Elle pourra vérifier que tu l'as bien comprise.\n\n"
    + terr + "\n\n"
    + "Organise ta réponse en sous-chapitres, six au maximum. Pour chacun : un titre court, deux à trois "
    + "phrases de description, et le domaine concerné (emploi, budget, logement, mobilité...).\n\n"
    + "Si des points sont ambigus dans ce qu'elle a écrit, pose-lui des questions courtes.\n\n"
    + COMPRENDRE_LE_CADRE_TON_RECHERCHE + "\n\n"
    + "Réponds dans ce format, en gardant les balises :\n"
    + "[REFORMULATION] ta reformulation [/REFORMULATION]\n"
    + "[SUJET] titre | domaine | description [/SUJET]  (autant de fois que de sujets, six maximum)\n"
    + "[QUESTION] ta question [/QUESTION]  (zéro, une ou plusieurs)";
}

// Le territoire connu du module, mis en phrase pour le texte de
// recherche : trois couches (national / régional / départemental), et
// « ne mélange jamais les départements » (décision 9 de la maquette
// d'origine, reprise de docs/VEILLE_PROMPTS.md).
function _comprendreLeCadreTerritoirePourPrompt() {
  var dep = _comprendreLeCadreDepartementCourant();
  var noms = { '24': 'la Dordogne', '87': 'la Haute-Vienne' };
  if (dep && noms[dep]) {
    return "Territoire : réponds pour " + noms[dep] + ". Distingue le niveau national, le niveau régional "
      + "(Nouvelle-Aquitaine) et le niveau départemental. Ne mélange jamais les départements. "
      + "La loi est la même dans tout le département, mais les métiers qui recrutent, les structures et "
      + "les dispositifs peuvent varier d'un bassin d'emploi à l'autre : si c'est le cas, précise pour quelle zone.";
  }
  return "Territoire : réponds pour la France entière. Si une règle particulière ne vaut que dans certaines "
    + "régions ou certains départements, signale-le.";
}

// Écran « copier le texte de recherche / coller la réponse », partagé par
// les deux temps (prompt 1 et prompt 2) : seul le contenu change (titre,
// texte du prompt, ids de la zone de réponse et du bouton suivant).
function _comprendreLeCadreLiensAssistants() {
  var tous = (typeof ASSISTANTS_IA !== 'undefined') ? ASSISTANTS_IA : [];
  function sansCompte(a) { return typeof ASSISTANTS_SANS_COMPTE_IA !== 'undefined' && ASSISTANTS_SANS_COMPTE_IA.indexOf(a.id) !== -1; }
  function liens(liste, label) {
    if (!liste.length) { return ''; }
    return '<p class="small text-muted mb-1 mt-2">' + label + '</p>' +
      '<div class="comprendre-le-cadre-assistants mb-2">' + liste.map(function (a) {
        return '<a class="comprendre-le-cadre-assistant" href="' + a.url + '" target="_blank" rel="noopener">' + a.nom + '</a>';
      }).join('') + '</div>';
  }
  return liens(tous.filter(sansCompte), 'Sans compte :') + liens(tous.filter(function (a) { return !sansCompte(a); }), 'Avec un compte :');
}

function _comprendreLeCadreRenduCollageRecherche(cfg) {
  // Revenir sur cet écran avec une réponse déjà collée : on le dit, et on continue sans rien refaire.
  var retour = _comprendreLeCadreRetourReponse(cfg);
  var suivant = '<button type="button" class="btn btn-primary" id="' + cfg.btnSuivantId + '">' +
    cfg.btnSuivantLabel + ' <i class="bi bi-arrow-right"></i></button>';
  var tete = _comprendreLeCadreRenduBoutonRetour(cfg.retourLabel) +
    '<h1><i class="bi bi-search"></i> ' + cfg.titre + '</h1>';
  if (retour.masque) { return tete + retour.bloc + suivant; }
  return tete +
    '<p class="fs-6">' + cfg.sousTitre + '</p>' +
    retour.bloc +
    '<div class="comprendre-le-cadre-prompt">' + _comprendreLeCadreEchapper(cfg.promptTexte) + '</div>' +
    '<button type="button" class="btn btn-primary mt-2 mb-3" id="' + cfg.btnCopierId + '">' +
      '<i class="bi bi-clipboard"></i> Copier le texte</button>' +
    '<p class="small text-muted mb-1"><strong>1.</strong> Copiez le texte, ouvrez un assistant en ligne, collez.</p>' +
    _comprendreLeCadreLiensAssistants() +
    (typeof htmlVideoGeste === 'function' ? htmlVideoGeste('chatgpt-recherche-web') : '') +
    '<p class="small text-muted mb-1 mt-2"><strong>2.</strong> Copiez sa réponse et collez-la ici :</p>' +
    '<textarea id="' + cfg.reponseId + '" class="comprendre-le-cadre-textarea" rows="5" ' +
      'placeholder="Collez ici la réponse de l\'assistant...">' + (cfg.nouvelle ? '' : _comprendreLeCadreEchapper(cfg.brut || '')) + '</textarea>' +
    '<p class="small text-danger mt-1 mb-2" id="' + cfg.errId + '" hidden></p>' +
    '<div id="comprendreLeCadreRechercheArrivee"></div>' +
    suivant;
}

// La situation de l'écran « copier / coller » (brique commune « retour après une réponse »).
function _comprendreLeCadreRetourReponse(cfg) {
  if (typeof retourReponseSituation !== 'function') { return { bloc: '', masque: false }; }
  var o = {
    situation: retourReponseSituation(!!cfg.brut, cfg.empreinte, retourReponseEmpreinte([cfg.promptTexte])),
    nouvelleDemande: !!cfg.nouvelle,
    quoi: cfg.quoi
  };
  return { bloc: htmlRetourReponseDemande(o), masque: retourReponseMasqueLesAssistants(o) };
}

function _comprendreLeCadreRenduRecherchePrompt1() {
  return _comprendreLeCadreRenduCollageRecherche({
    retourLabel: 'Revenir à ma recherche',
    titre: 'Le texte de recherche',
    sousTitre: 'L\'application a préparé ce texte à partir de ce que vous avez écrit. Vous n\'avez rien à rédiger.',
    promptTexte: _comprendreLeCadreRecherchePrompt1(),
    brut: (_comprendreLeCadreRecherche || {}).brutReponse1,
    empreinte: (_comprendreLeCadreRecherche || {}).empreinte1,
    nouvelle: (_comprendreLeCadreRecherche || {}).nouvelle1,
    quoi: 'votre texte ou votre territoire',
    btnCopierId: 'comprendreLeCadreRechercheCopier1',
    reponseId: 'comprendreLeCadreRechercheReponse1',
    errId: 'comprendreLeCadreRechercheErr1',
    btnSuivantId: 'comprendreLeCadreRechercheVoirSujets',
    btnSuivantLabel: 'Voir les sujets'
  });
}

function _comprendreLeCadreRenduRecherchePrompt2() {
  return _comprendreLeCadreRenduCollageRecherche({
    retourLabel: 'Revenir aux précisions',
    titre: 'Le texte de recherche approfondie',
    sousTitre: 'Préparé à partir des sujets choisis et de vos réponses.',
    promptTexte: _comprendreLeCadreRecherchePrompt2(),
    brut: (_comprendreLeCadreRecherche || {}).brutReponse2,
    empreinte: (_comprendreLeCadreRecherche || {}).empreinte2,
    nouvelle: (_comprendreLeCadreRecherche || {}).nouvelle2,
    quoi: 'vos sujets ou vos précisions',
    btnCopierId: 'comprendreLeCadreRechercheCopier2',
    reponseId: 'comprendreLeCadreRechercheReponse2',
    errId: 'comprendreLeCadreRechercheErr2',
    btnSuivantId: 'comprendreLeCadreRechercheVoirResultat',
    btnSuivantLabel: 'Voir le résultat'
  });
}

// Découpe une réponse d'assistant balisée [REFORMULATION] / [SUJET] /
// [QUESTION]. Tolérant : si aucune balise n'est trouvée, renvoie null,
// l'appelant affiche alors la réponse brute (comme les digests).
function _comprendreLeCadreParserReponse1(texte) {
  var t = String(texte || '');
  var reformulation = (t.match(/\[REFORMULATION\]([\s\S]*?)\[\/REFORMULATION\]/i) || [])[1] || '';
  var sujets = [];
  var reSujet = /\[SUJET\]([\s\S]*?)\[\/SUJET\]/gi, m;
  while ((m = reSujet.exec(t)) && sujets.length < 6) {
    var parts = m[1].split('|').map(function (p) { return p.trim(); });
    if (parts[0]) { sujets.push({ titre: parts[0], domaine: (parts[1] || '').toLowerCase(), description: parts[2] || '' }); }
  }
  var questions = [];
  var reQ = /\[QUESTION\]([\s\S]*?)\[\/QUESTION\]/gi;
  while ((m = reQ.exec(t))) { var q = m[1].trim(); if (q) { questions.push(q); } }
  if (!reformulation && !sujets.length && !questions.length) { return null; }
  return { reformulation: reformulation.trim(), sujets: sujets, questions: questions, brut: t.trim() };
}

// Échappe le HTML (les textes de prompt et les réponses d'assistant sont
// affichés dans des <div>, jamais injectés comme HTML).
function _comprendreLeCadreEchapper(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function _comprendreLeCadreRenduRechercheSujets() {
  var r = _comprendreLeCadreRecherche || {};
  var domaineLabel = function (d) { return (RAYON_LABEL[d] && RAYON_LABEL[d].titre) || d; };
  var sujetsHTML = r.sujets.length
    ? r.sujets.map(function (s, i) {
        var estRayon = !!RAYON_LABEL[s.domaine];
        return '<label class="comprendre-le-cadre-sujet" for="comprendreLeCadreSujet' + i + '">' +
          '<input type="checkbox" class="comprendre-le-cadre-sujet-case" id="comprendreLeCadreSujet' + i + '" data-comprendre-le-cadre-sujet-index="' + i + '"' + ((r.sujetsChoisis || []).indexOf(i) !== -1 ? ' checked' : '') + '>' +
          '<span class="comprendre-le-cadre-sujet-corps">' +
            '<span class="comprendre-le-cadre-sujet-titre">' + _comprendreLeCadreEchapper(s.titre) +
              (s.domaine ? ' <span class="comprendre-le-cadre-badge">' + _comprendreLeCadreEchapper(domaineLabel(s.domaine)) + '</span>' : '') +
            '</span>' +
            (s.description ? '<span class="comprendre-le-cadre-sujet-desc">' + _comprendreLeCadreEchapper(s.description) + '</span>' : '') +
            (estRayon ? '<button type="button" class="btn btn-sm btn-outline-secondary mt-1" data-comprendre-le-cadre-sujet-rayon="' + s.domaine + '">' +
              'Ouvrir le rayon ' + _comprendreLeCadreEchapper(domaineLabel(s.domaine)) + '</button>' : '') +
          '</span>' +
          '</label>';
      }).join('')
    : '<p class="text-muted">L\'assistant n\'a pas renvoyé de sujet dans le format attendu. Sa réponse complète est ci-dessous.</p>' +
      '<div class="comprendre-le-cadre-prompt">' + _comprendreLeCadreEchapper(r.brutReponse1 || '') + '</div>';
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Revenir au texte de recherche') +
    '<h1><i class="bi bi-list-check"></i> Les sujets que votre message touche</h1>' +
    (r.reformulation
      ? '<div class="comprendre-le-cadre-encart comprendre-le-cadre-ok mb-3">' +
          '<p class="mb-1"><strong>Ce que l\'assistant a compris de votre demande :</strong></p>' +
          '<p class="mb-0">' + _comprendreLeCadreEchapper(r.reformulation) + '</p>' +
        '</div>'
      : '') +
    (r.sujets.length ? '<p class="fs-6">Cochez ceux que vous voulez creuser.</p>' : '') +
    sujetsHTML +
    (r.sujets.length
      ? '<button type="button" class="btn btn-primary mt-3" id="comprendreLeCadreRechercheVersQuestions" disabled>' +
          'Préparer la recherche approfondie <i class="bi bi-arrow-right"></i></button>'
      : '');
}

// Écran « Quelques précisions » : les questions posées avant le 2e texte
// de recherche. Trois origines, dans cet ordre : les 3 questions
// universelles (toujours), puis les questions du rayon de chaque sujet
// coché (COMPRENDRE_LE_CADRE_QUESTIONS_RAYON), puis les questions que
// l'assistant a posées dans sa réponse au 1er texte. Toutes facultatives.
// Écran séparé de la sélection des sujets (déviation assumée par rapport
// à la maquette, qui les montrait ensemble) : un pas = une tâche, plus
// clair pour le public.
function _comprendreLeCadreRenduRechercheQuestions() {
  var r = _comprendreLeCadreRecherche || {};
  var rayonsChoisis = [];
  r.sujetsChoisis.forEach(function (i) {
    var d = (r.sujets[i] || {}).domaine;
    if (d && COMPRENDRE_LE_CADRE_QUESTIONS_RAYON[d] && rayonsChoisis.indexOf(d) === -1) { rayonsChoisis.push(d); }
  });
  function champ(cle, question) {
    return '<label class="mt-2" for="' + cle + '">' + _comprendreLeCadreEchapper(question) + '</label>' +
      '<input type="text" class="comprendre-le-cadre-champ" id="' + cle + '" data-comprendre-le-cadre-question="' + cle + '">';
  }
  var universelles = COMPRENDRE_LE_CADRE_QUESTIONS_UNIVERSELLES.map(function (q, i) {
    return champ('comprendreLeCadreQU' + i, q);
  }).join('');
  var parRayon = rayonsChoisis.map(function (d) {
    return '<p class="q-origine mt-3">Questions liées à « ' + _comprendreLeCadreEchapper((RAYON_LABEL[d] && RAYON_LABEL[d].titre) || d) + ' »</p>' +
      COMPRENDRE_LE_CADRE_QUESTIONS_RAYON[d].map(function (q, i) { return champ('comprendreLeCadreQR_' + d + '_' + i, q); }).join('');
  }).join('');
  var assistant = r.questionsAssistant.length
    ? '<p class="q-origine mt-3">Questions posées par l\'assistant</p>' +
      r.questionsAssistant.map(function (q, i) { return champ('comprendreLeCadreQA' + i, q); }).join('')
    : '';
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Revenir aux sujets') +
    '<h1><i class="bi bi-chat-left-text"></i> Quelques précisions pour aller plus loin</h1>' +
    '<p class="fs-6">Vous pouvez laisser une question sans réponse : ce n\'est jamais bloquant. Rien de tout ceci n\'est enregistré.</p>' +
    '<p class="q-origine">Questions de l\'application</p>' +
    universelles +
    parRayon +
    assistant +
    '<label class="mt-3" for="comprendreLeCadreRechercheContexte">Autre chose à ajouter ? <span class="text-muted small">(à compléter)</span></label>' +
    '<textarea id="comprendreLeCadreRechercheContexte" class="comprendre-le-cadre-textarea" rows="3" ' +
      'placeholder="Un détail qui vous paraît important..."></textarea>' +
    '<button type="button" class="btn btn-primary mt-3" id="comprendreLeCadreRechercheVersPrompt2">' +
      'Préparer le texte de recherche <i class="bi bi-arrow-right"></i></button>';
}

// Construit le second texte de recherche : les sujets cochés, les
// réponses aux questions (universelles + rayon + assistant, celles qui
// sont remplies), le contexte libre, le territoire. Même socle et même
// ton que le premier (repris de l'outil de veille).
function _comprendreLeCadreRecherchePrompt2() {
  var r = _comprendreLeCadreRecherche || {};
  var sujets = r.sujetsChoisis.map(function (i) { return (r.sujets[i] || {}).titre; }).filter(Boolean);
  // Seulement les questions posées à l'écran : une réponse gardée pour un sujet décoché ne part pas.
  var precisions = (r.questionsPosees || Object.keys(r.reponsesQuestions)).map(function (q) {
    var a = (r.reponsesQuestions[q] || '').trim();
    return a ? '- ' + q + ' ' + a : '';
  }).filter(Boolean).join("\n");
  return _comprendreLeCadreSocleRecherche() + "\n\n"
    + "Approfondis les sujets suivants, pour une personne que j'accompagne en insertion.\n\n"
    + _comprendreLeCadreTerritoirePourPrompt() + "\n\n"
    + "Sujets à creuser :\n" + sujets.map(function (t) { return "- " + t; }).join("\n") + "\n\n"
    + (precisions ? "Ce que la personne a précisé :\n" + precisions + "\n\n" : "")
    + ((r.contexteLibre || '').trim() ? "Elle ajoute : « " + r.contexteLibre.trim() + " »\n\n" : "")
    + "Pour chaque sujet :\n"
    + "- l'information concrète (qui a droit, combien, comment demander) ;\n"
    + "- la source officielle et sa date ;\n"
    + "- ce qui change souvent, à revérifier ;\n"
    + "- la ou les structures à contacter sur ce territoire, avec le moyen de contact.\n\n"
    + COMPRENDRE_LE_CADRE_TON_RECHERCHE + "\n"
    + "Si la réponse dépend de la situation personnelle de la personne, explique de quoi elle dépend, sans conclure à sa place.";
}

// Écran final : la réponse de l'assistant au 2e texte, remise en forme
// (markdown à main levée, même rendu tolérant que les fiches) dans un
// cadre d'avertissement - jamais présentée comme une vérité de
// l'application. Rappel appuyé que rien n'est enregistré (option A,
// décision Denis 2026-09-06) : si la personne veut garder, elle copie
// maintenant. Renvois vers les rayons touchés + reprise à zéro.
function _comprendreLeCadreRenduRechercheResultat() {
  var r = _comprendreLeCadreRecherche || {};
  var rayonsChoisis = [];
  (r.sujetsChoisis || []).forEach(function (i) {
    var d = (r.sujets[i] || {}).domaine;
    if (d && RAYON_LABEL[d] && rayonsChoisis.indexOf(d) === -1) { rayonsChoisis.push(d); }
  });
  var lienRayons = rayonsChoisis.length
    ? '<p class="small mb-1 mt-4">Pour vérifier sur nos fiches :</p>' +
      rayonsChoisis.map(function (d) {
        return '<button type="button" class="btn btn-outline-secondary text-start w-100 d-flex align-items-center gap-2 mb-2" data-comprendre-le-cadre-sujet-rayon="' + d + '">' +
          '<i class="bi ' + RAYON_LABEL[d].icone + '"></i> ' + _comprendreLeCadreEchapper(RAYON_LABEL[d].titre) + '</button>';
      }).join('')
    : '';
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Revenir au texte de recherche') +
    '<h1><i class="bi bi-file-text"></i> Ce que l\'assistant a répondu</h1>' +
    '<div class="comprendre-le-cadre-encart comprendre-le-cadre-avert mb-3">' +
      '<p class="mb-1"><i class="bi bi-exclamation-triangle"></i> <strong>C\'est la réponse d\'un assistant en ligne, pas un avis de l\'application ni un avis sur votre situation.</strong></p>' +
      '<p class="mb-0">Vérifiez chaque point sur la source officielle citée avant d\'agir. En cas de doute, parlez-en à la structure indiquée ou à votre conseiller.</p>' +
    '</div>' +
    '<div class="comprendre-le-cadre-corps">' + _comprendreLeCadreRenduCorps(r.brutReponse2 || '') + '</div>' +
    '<div class="comprendre-le-cadre-encart comprendre-le-cadre-avert mt-3">' +
      '<p class="mb-1"><i class="bi bi-clipboard"></i> <strong>Cette recherche n\'est pas enregistrée.</strong></p>' +
      '<p class="mb-2">Les règles changent souvent : garder une réponse ancienne serait un risque. Si vous voulez la conserver, copiez le texte maintenant et collez-le où vous le gardez d\'habitude.</p>' +
      '<button type="button" class="btn btn-primary" id="comprendreLeCadreRechercheCopierResultat">' +
        '<i class="bi bi-clipboard"></i> Copier la réponse</button>' +
    '</div>' +
    lienRayons +
    '<div class="d-flex flex-wrap gap-2 mt-4">' +
      '<button type="button" class="btn btn-outline-primary" id="comprendreLeCadreRechercheRecommencer">' +
        '<i class="bi bi-arrow-repeat"></i> Nouvelle recherche</button>' +
      '<button type="button" class="btn btn-outline-secondary" id="comprendreLeCadreRechercheFin">' +
        'Revenir à cette partie</button>' +
    '</div>';
}

function _comprendreLeCadreBrancherRechercheResultat() {
  var r = _comprendreLeCadreRecherche || {};
  var btnCopier = document.getElementById('comprendreLeCadreRechercheCopierResultat');
  if (btnCopier) {
    btnCopier.addEventListener('click', function () {
      var ok = function () {
        btnCopier.innerHTML = '<i class="bi bi-check2"></i> Copié';
        setTimeout(function () { btnCopier.innerHTML = '<i class="bi bi-clipboard"></i> Copier la réponse'; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(r.brutReponse2 || '').then(ok, function () {});
      }
    });
  }
  document.querySelectorAll('[data-comprendre-le-cadre-sujet-rayon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreOuvrirRayon(this.dataset.comprendreLeCadreSujetRayon);
    });
  });
  var btnRecommencer = document.getElementById('comprendreLeCadreRechercheRecommencer');
  if (btnRecommencer) {
    btnRecommencer.addEventListener('click', function () {
      _comprendreLeCadreRecherche = null;
      _comprendreLeCadreEtat.ecran = 'orienteur';
      pageComprendreLeCadre();
      if (typeof trackEvenement === 'function') { trackEvenement('comprendre_le_cadre_recherche_recommencee'); }
    });
  }
  var btnFin = document.getElementById('comprendreLeCadreRechercheFin');
  if (btnFin) {
    btnFin.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = 'accueil';
      pageComprendreLeCadre();
    });
  }
}

// ---- fin « Affiner ma recherche » (temps 1 et temps 2) ----


// Bouton de retour contextuel de chaque écran (rayon, fiche, orienteur,
// structures, digest) - jamais un bouton "Retour" générique qui
// ramènerait à l'accueil de toute l'application (voir
// LECONS_A_NE_PAS_REPRODUIRE.md, section 2 : toujours l'écran précédent).
// Retour Denis 2026-09-05 : un vrai bouton plein, de la même couleur que
// « Par où commencer ? » (btn btn-primary), pour qu'on comprenne au
// premier regard que c'est bien un bouton d'action - jamais un lien de
// texte. Reste visuellement distinct de la pilule à contour « Revoir la
// présentation » (celle-là est une bordure, pas un bouton plein).
function _comprendreLeCadreRenduBoutonRetour(libelle) {
  return '<button type="button" class="btn btn-primary comprendre-le-cadre-bouton-retour" data-comprendre-le-cadre-retour>' +
    '<i class="bi bi-arrow-left"></i> ' + libelle + '</button>';
}

// Écran "liste des fiches d'un rayon" (étape 2). Chaque ligne affiche le
// titre et, en soutien, le "pour qui" déjà écrit dans la fiche - jamais
// un extrait du corps, qui obligerait à afficher un bout de phrase hors
// contexte.
function _comprendreLeCadreRenduListeFiches(idRayon, fiches) {
  var info = RAYON_LABEL[idRayon] || { icone: 'bi-folder2', titre: idRayon };
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') +
    '<h1><i class="bi ' + info.icone + '"></i> ' + info.titre + '</h1>' +
    '<button type="button" class="btn btn-outline-primary mb-3" data-comprendre-le-cadre-ouvrir-structures>' +
      '<i class="bi bi-geo-alt"></i> Près de chez moi</button>' +
    fiches.map(function (f) {
      return '' +
        '<button type="button" class="btn btn-outline-secondary text-start w-100 mb-2' + (f.statut === 'abandonne' ? ' comprendre-le-cadre-fiche-abandonnee' : '') + '" data-comprendre-le-cadre-ouvrir-fiche="' + f.id + '">' +
          (f.statut === 'abandonne' ? _comprendreLeCadrePastilleAbandon() : '') +
          (_comprendreLeCadreEstFicheAide(f.corps) ? '<span class="d-block mb-1">' + _comprendreLeCadrePastilleAide() + '</span>' : '') +
          '<span class="d-block fw-semibold">' + f.titre + '</span>' +
          (f.pour_qui ? '<span class="d-block small text-muted mt-1">' + f.pour_qui + '</span>' : '') +
        '</button>';
    }).join('');
}

// Écran d'erreur de chargement (rayon introuvable, réseau coupé...) -
// jamais un écran blanc silencieux ni un message technique brut.
function _comprendreLeCadreRenduErreurChargement(libelleRetour) {
  return '' +
    _comprendreLeCadreRenduBoutonRetour(libelleRetour || 'Tous les rayons') +
    '<div class="comprendre-le-cadre-encart">' +
      '<i class="bi bi-exclamation-triangle"></i> Ce rayon n\'a pas pu être chargé pour le moment. Réessayez dans un instant.' +
    '</div>';
}

// Une fiche abandonnée n'est jamais supprimée (consigne 873, 13/12/2026) : elle garde son texte, avec la marque grise et l'explication
// (depuis quand, combien de temps, pourquoi, par quoi c'est remplacé), écrite dans les champs « abandonne_le » et « abandon_explication ».
function _comprendreLeCadrePastilleAbandon() {
  return '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--aban"><i class="bi bi-x-circle" aria-hidden="true"></i> Abandonné</span>';
}
// Repère des fiches au format d'aide (« En bref », « Pour qui ? », « Où s'adresser »...) : dans la liste d'un rayon et en haut de la fiche, pour qu'on les distingue
// des fiches qui expliquent (16/12/2026). Le repère ne cite pas « Les aides » : cette page n'est pas encore ouverte au public.
function _comprendreLeCadrePastilleAide() {
  return '<span class="comprendre-le-cadre-pastille comprendre-le-cadre-pastille--aide"><i class="bi bi-clipboard-check" aria-hidden="true"></i> Aide</span>';
}
function _comprendreLeCadreBandeauAbandon(f) {
  if (!f || f.statut !== 'abandonne') { return ''; }
  return '<div class="comprendre-le-cadre-disc-bandeau comprendre-le-cadre-disc-bandeau--aban"><i class="bi bi-x-circle" aria-hidden="true"></i><div>' +
    '<strong>Abandonné' + (f.abandonne_le ? ' depuis le ' + _comprendreLeCadreDateFr(f.abandonne_le) : '') + '.</strong> ' +
    _comprendreLeCadreEchapper(f.abandon_explication || '') +
    '<br>Le texte ci-dessous est gardé pour mémoire.</div></div>';
}

// Écran "une fiche" (étape 2). Bloc de vérification en pied : la date à
// laquelle l'information a été contrôlée (rendue lisible et un peu plus
// visible, retour Denis 2026-09-05) et, pour chaque source, son nom
// lisible + l'adresse. L'adresse n'est cliquable que si elle a une date
// de vérification dans liens-verifies.txt (LECONS 9.16) : la personne
// peut alors "aller voir de ses propres yeux". Sinon, nom seul + mention
// honnête.
// `enLigne` (page « Nouveautés ») : le contenu seul, comme dans la fiche ; sans le bouton retour, sans le titre (déjà sur la carte) et sans les renvois vers d'autres modules (la personne ne doit pas s'égarer).
function _comprendreLeCadreRenduFiche(f, enLigne) {
  var sources = f.sourcesResolues || (f.sources || []).map(function (n) { return { nom: n, titre: n, verifie: false }; });
  var listeSources = !sources.length ? '' :
    '<ul class="comprendre-le-cadre-sources">' + sources.map(function (s) {
      if (s.verifie) {
        return '<li>' +
          '<span class="comprendre-le-cadre-source-nom">' + s.titre + '</span>' +
          '<span class="d-block mt-1">' + boutonExterneHtml(s.url, 'Ouvrir cette source', { petit: true }) + '</span>' +
          '<span class="comprendre-le-cadre-source-date">adresse vérifiée le ' + _comprendreLeCadreDateFr(s.date) + '</span>' +
        '</li>';
      }
      return '<li>' +
        '<span class="comprendre-le-cadre-source-nom">' + s.titre + '</span>' +
        '<span class="comprendre-le-cadre-source-date comprendre-le-cadre-source-nonverif">adresse pas encore vérifiée</span>' +
      '</li>';
    }).join('') + '</ul>';
  // TACHE (audit croise Lexique/Cadre/Chiffres, 2026-09-12, principe
  // valide par Denis sur la fiche emploi-csp -> Lexique "csp") : un
  // renvoi vers le Lexique par fiche liee (voir_aussi_lexique en
  // frontmatter), jamais devine -- vide tant qu'aucun lien reel n'a ete
  // pose pour cette fiche. Le clic est branche dans pageComprendreLeCadre()
  // (ecran 'fiche'), qui pose aussi le bouton "colle" (definirRetourModuleExterne(),
  // app.js) pour que la personne retrouve cette fiche EXACTEMENT, meme
  // apres avoir navigue entre plusieurs fiches du Lexique.
  // Retour Denis 2026-12-16 : ces boutons doublonnaient « Mots de cette page expliqués dans le Lexique », tout en bas de la page. Les mots choisis à la main ne sont plus des boutons ici :
  // un marqueur caché les ajoute à la liste du bas (modules/lexique/index.js, `data-mots-page-ajout`), donc aucun renvoi n'est perdu et chaque mot n'apparaît qu'une fois.
  var motsChoisisAMain = (f.voir_aussi_lexique || []).filter(function (idLex) { return typeof _lexiqueTrouverFiche === 'function' && _lexiqueTrouverFiche(idLex); }).join(' ');
  var marqueMotsChoisis = (!enLigne && motsChoisisAMain) ? '<span data-mots-page-ajout="' + motsChoisisAMain + '" hidden></span>' : '';
  // TACHE (retour Denis 2026-09-12) : le titre seul ne disait pas la vraie
  // valeur ajoutee du Lexique. 1ere formulation ecartee ("explique ce mot
  // plus en detail") : pas toujours vrai, la fiche du Cadre est parfois
  // deja plus detaillee -- la vraie valeur, toujours vraie elle, c'est le
  // reseau de mots lies (relations "voir aussi" / "a ne pas confondre
  // avec" du Lexique, d'un mot a l'autre) qu'on ne trouve nulle part dans
  // Comprendre le cadre.
  // TACHE (extension Comprendre les chiffres, 2026-09-12) : meme principe
  // que voir_aussi_lexique, mais ce module n'a pas de fiches individuelles
  // adressables comme le Lexique -- un seul bouton generique vers son
  // accueil, avec la phrase du frontmatter comme etiquette (ex. "Comment
  // on est embauche ici"). Le clic est branche dans pageComprendreLeCadre().
  var voirAussiChiffres = f.voir_aussi_chiffres
    ? '<button type="button" class="btn btn-outline-secondary btn-sm me-2 mb-2" data-voir-aussi-chiffres="1">' +
        '<i class="bi bi-bar-chart"></i> ' + f.voir_aussi_chiffres + ' (Comprendre les chiffres)</button>'
    : '';
  var phrasesVoirAussi = '' +
    (voirAussiChiffres ? '<p class="text-muted small mb-2">Comprendre les chiffres montre, pour votre territoire, les chiffres réels derrière cette question.</p>' : '');
  var blocVoirAussi = voirAussiChiffres
    ? '<div class="comprendre-le-cadre-encart mt-4">' +
        '<p class="fw-semibold mb-1">Pour aller plus loin :</p>' +
        phrasesVoirAussi + voirAussiChiffres +
      '</div>'
    : '';
  return '' +
    (enLigne ? '' : _comprendreLeCadreRenduBoutonRetour(_comprendreLeCadreLibelleRetourFiche()) + '<h1>' + f.titre + '</h1>' + (_comprendreLeCadreEstFicheAide(f.corps) ? '<p class="comprendre-le-cadre-repere-aide">' + _comprendreLeCadrePastilleAide() + '</p>' : '')) +
    _comprendreLeCadreBandeauAbandon(f) +
    // Passé six mois, un « Utile si... » qui cite un âge, une durée ou un montant n'est plus affiché (même raison que le texte : il a pu changer) ; la phrase générale dit à qui la fiche s'adresse.
    ((!enLigne && f.pour_qui && !(_comprendreLeCadreCiteDesChiffres(f.pour_qui) && _comprendreLeCadreFichePerimee(f, _comprendreLeCadreAujourdhui()))) ? '<p class="text-muted">' + f.pour_qui + '</p>' : '') +
    _comprendreLeCadreAvertissementPerime(f) +
    '<div class="comprendre-le-cadre-corps">' + _comprendreLeCadreCorpsAffiche(f) + '</div>' +
    (_comprendreLeCadreEstFicheAide(f.corps) ? (enLigne ? _comprendreLeCadreRenduOuAdresser(f) : _comprendreLeCadreRenduOuDemander(f)) : '') +
    ((!enLigne && _comprendreLeCadreEstFicheAide(f.corps)) ? (_comprendreLeCadreEtat.depuisAides ? _comprendreLeCadreRenduQuestionAide(f) : _comprendreLeCadreRenduRenvoiAides()) : '') +
    (enLigne ? '' : blocVoirAussi) + marqueMotsChoisis +
    '<div class="comprendre-le-cadre-fiche-verif mt-4">' +
      '<p class="comprendre-le-cadre-verif-ligne">' +
        '<i class="bi bi-calendar-check"></i> Information vérifiée le ' +
        '<strong>' + (_comprendreLeCadreDateFr(f.verifie_le) || 'date inconnue') + '</strong>.' +
      '</p>' +
      (listeSources
        ? '<p class="small mb-1 mt-2">Pour vérifier vous-même, les sources officielles :</p>' + listeSources
        : '') +
    '</div>' +
    _comprendreLeCadreRenduBoutonSignaler('Fiche « ' + String(f.titre || '').slice(0, 80) + ' » (comprendre-le-cadre)', 'Une adresse fermée, un numéro qui ne répond plus, un montant qui a changé ? Dites-le nous : cela aide les autres.');
}

// Département brut mémorisé : '24' / '87' / 'ailleurs' / null.
function _comprendreLeCadreDepartementCourant() {
  return (typeof departementRessourcesMemorise === 'function') ? departementRessourcesMemorise() : null;
}

// Carte d'une structure (retour Denis 2026-09-05 : lien cliquable
// seulement si l'adresse est vérifiée, LECONS 9.16 ; sinon nom +
// description en texte simple avec une mention honnête).
function _comprendreLeCadreRenduCarteStructure(s) {
  // UNE carte partagée avec « Qui fait quoi » (mtCarteStructureHtml, modules/mon-territoire/logique.js) : nom, description, téléphone, mail, lien et date.
  return mtCarteStructureHtml(s, { dateFr: _comprendreLeCadreDateFr, texteNonVerifie: 'Adresse pas encore vérifiée.' });
}

// Écran "Près de chez moi" : les structures à qui s'adresser pour ce
// rayon, groupées par portée (national / régional Nouvelle-Aquitaine /
// départemental) selon le 4e champ de liens-verifies.txt - voir
// docs/CHANTIER_TERRITOIRE_REGION_DEPARTEMENT.md. National et régional
// toujours affichés ; départemental filtré sur le département choisi.
// Si rien de départemental : phrase de repli honnête (échelle niveau 2).
// Structures pas encore taguées : section neutre à part, jamais mélangées
// aux autres. Utilisateur "ailleurs" : national uniquement.
function _comprendreLeCadreRenduStructures(idRayon, structures) {
  var info = RAYON_LABEL[idRayon] || { icone: 'bi-folder2', titre: idRayon };
  var dep = _comprendreLeCadreDepartementCourant();
  var libDep = _comprendreLeCadreLibelleTerritoire();
  var estNaq = (dep === '24' || dep === '87');

  var national = [], regional = [], departemental = [], nonTaguees = [];
  structures.forEach(function (s) {
    if (s.portee === 'national') { national.push(s); }
    else if (s.portee === 'region') { regional.push(s); }
    else if (s.portee === '24' || s.portee === '87') { if (s.portee === dep) { departemental.push(s); } }
    else { nonTaguees.push(s); }
  });

  function section(titre, liste, notesHtml) {
    if (!liste.length) { return ''; }
    return '<h2 class="h5 fw-bold text-uppercase text-muted mt-4 mb-2">' + titre + '</h2>' + (notesHtml || '') +
      liste.map(_comprendreLeCadreRenduCarteStructure).join('');
  }

  var corps = '';
  corps += section('Partout en France', national);
  if (estNaq) { corps += section('En Nouvelle-Aquitaine', regional); }
  if (estNaq) {
    if (departemental.length) {
      // Plusieurs guichets possibles selon la commune (Missions locales, PLIE) : la structure qui couvre la commune connue passe en premier ; sinon une phrase honnête (décision D12).
      var notesCommune = (typeof mtNotesSelonCommune === 'function')
        ? mtNotesSelonCommune(departemental).map(function (n) { return '<div class="comprendre-le-cadre-encart mb-2"><i class="bi bi-info-circle"></i> ' + n + '</div>'; }).join('')
        : '';
      corps += section('En ' + libDep, (typeof mtOrdonnerParCommune === 'function') ? mtOrdonnerParCommune(departemental) : departemental, notesCommune);
    } else if (national.length || regional.length) {
      corps += '<div class="comprendre-le-cadre-encart mt-4">' +
        '<i class="bi bi-info-circle"></i> Nous n\'avons pas encore de structure précise pour ' + libDep +
        ' sur ce sujet. Les organismes ci-dessus s\'appliquent aussi chez vous ; pour le point d\'entrée près de chez vous, adressez-vous à France Travail, votre Mission Locale, le CCAS de votre commune ou un point conseil budget.' +
      '</div>';
    }
  }
  if (nonTaguees.length) {
    corps += '<h2 class="h5 fw-bold text-uppercase text-muted mt-4 mb-2">À vérifier selon votre territoire</h2>' +
      '<p class="small text-muted">Ces structures n\'ont pas encore été rattachées à un territoire précis. Vérifiez qu\'elles correspondent bien à ' + (estNaq ? libDep : 'votre département') + '.</p>' +
      nonTaguees.map(_comprendreLeCadreRenduCarteStructure).join('');
  }
  if (!estNaq && (regional.length || departemental.length || nonTaguees.length) && !national.length && !corps) {
    corps = '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle"></i> Les structures recensées pour ce rayon concernent la Dordogne ou la Haute-Vienne. Pour votre département, adressez-vous aux portes universelles : le CCAS de votre commune, une Maison des solidarités, France Services, un point conseil budget.</div>';
  }
  if (!corps) {
    corps = '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle"></i> Aucune structure recensée pour ce rayon pour le moment.</div>';
  }

  return '' +
    _comprendreLeCadreRenduBoutonRetour('Retour au rayon') +
    '<h1><i class="bi bi-geo-alt"></i> Près de chez moi</h1>' +
    '<p class="text-muted">Rayon : ' + info.titre + ' · Territoire : ' + libDep + '.</p>' +
    corps +
    ((typeof mtOuvert === 'function' && mtOuvert() && typeof mtDepartementOuvert === 'function' && mtDepartementOuvert(dep) && _comprendreLeCadreRayonLuDansLeRepertoire(idRayon))
      ? '<div class="comprendre-le-cadre-encart mt-4"><i class="bi bi-geo-alt"></i> Ces structures sont aussi dans « Qui fait quoi », avec une recherche et les autres domaines. ' +
        '<button type="button" class="btn btn-primary btn-sm mt-2" data-comprendre-le-cadre-mon-territoire>Voir dans Qui fait quoi</button>' +
        '<span class="d-block small text-muted mt-1">Un bouton « Revenir à Comprendre le cadre » vous ramènera ici.</span></div>'
      : '') +
    '<div class="comprendre-le-cadre-encart small mt-4">' +
      '<p class="mb-2"><i class="bi bi-signpost-2"></i> Pour un annuaire plus large des structures de votre territoire :</p>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" data-comprendre-le-cadre-annuaire>Ouvrir l\'annuaire local</button>' +
    '</div>';
}

// Écran « Aucun digest disponible » (étape 6) : les 8 trimestres
// candidats ont tous échoué, situation normale tant que Denis n'a publié
// aucun digest - jamais le même message que
// _comprendreLeCadreRenduErreurChargement() (qui invite à réessayer,
// utile seulement pour un vrai incident réseau), pour rester honnête sur
// la vraie raison.
function _comprendreLeCadreRenduDigestAbsent() {
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') +
    '<div class="comprendre-le-cadre-encart"><i class="bi bi-info-circle"></i> Aucun digest disponible pour le moment. Revenez plus tard.</div>';
}

// Bouton « Tout déplier / Tout replier » (cartes de la vue « Récemment » et domaines de la vue « Par trimestre »).
function _comprendreLeCadreBoutonToutDeplier() {
  return '<button type="button" class="btn btn-outline-primary btn-sm" data-comprendre-le-cadre-digest-tout aria-pressed="false">' +
    '<i class="bi bi-arrows-expand"></i> Tout déplier</button>';
}

// Bloc « Dans les fiches » de la vue « Récemment » : une carte par fiche ajoutée ou mise à jour, avec un bouton pour l'ouvrir. Rien si aucune fiche.
// La marque verte « Nouveau » suit la même règle que pour les changements officiels (moins de 7 jours) ; « Nouvelle fiche » ou « Fiche mise à jour » dit de quoi il s'agit.
function _comprendreLeCadreRenduFichesRecentes(fiches, depuis, aujourdhui) {
  if (!fiches.length) { return ''; }
  var nb = fiches.length;
  return '<h2 class="comprendre-le-cadre-chg-groupe">Dans les fiches <span class="comprendre-le-cadre-chg-groupe-nb">(' + nb + ')</span></h2>' +
    '<p class="small text-muted mb-2">Les fiches des rayons ajoutées ou mises à jour récemment. Le détail se lit dans la fiche.</p>' +
    fiches.map(function (f) { return _comprendreLeCadreRenduCarteFiche(f, '', false, null, aujourdhui || _comprendreLeCadreAujourdhui()); }).join('');
}

// Une carte de fiche récente (une seule source : le module et la page « Nouveautés » l'utilisent). f = { id, rayon, titre, date, nouvelle } ; `extra` = pastilles de la page « Nouveautés ».
// `surPlace` : une carte repliable comme celle d'un changement ; le contenu de la fiche se charge à la première ouverture (voir comprendreLeCadreBrancherElements). Sinon : un bouton vers la fiche dans le module.
function _comprendreLeCadreRenduCarteFiche(f, extra, surPlace, nv, aujourdhui) {
  var rayon = (RAYON_LABEL[f.rayon] || {}).titre || f.rayon;
  var pastilles = '<span class="comprendre-le-cadre-chg-pastilles">' + (nv ? nv.devant : (aujourdhui && _comprendreLeCadreArriveRecemment(f.date, aujourdhui) ? _comprendreLeCadreMarqueNouveau : '')) +
      '<span class="comprendre-le-cadre-pastille ' + (f.nouvelle ? 'comprendre-le-cadre-pastille--v' : 'comprendre-le-cadre-pastille--m') + '" data-pastille="genre" data-valeur="' + (f.nouvelle ? 'nouvelle' : 'maj') + '">' + (f.nouvelle ? 'Nouvelle fiche' : 'Fiche mise à jour') + '</span>' +
      '<span class="comprendre-le-cadre-pastille" data-pastille="date" data-valeur="' + f.date + '" data-libelle="' + _comprendreLeCadreDateFr(f.date) + '">' + (f.nouvelle ? 'Ajoutée le ' : 'Mise à jour le ') + _comprendreLeCadreDateFr(f.date) + '</span>' +
      '<span class="comprendre-le-cadre-pastille' + (nv ? ' nv-theme' : '') + '" data-pastille="rayon" data-valeur="' + f.rayon + '">' + (nv ? nv.theme : rayon) + '</span>' + (extra || '') +
    '</span>';
  if (surPlace) {
    return '<details class="comprendre-le-cadre-chg comprendre-le-cadre-chg--fiche' + (nv ? ' nv-carte' : '') + '" data-cc-fiche="' + f.id + '" data-cc-rayon="' + f.rayon + '" data-cc-date="' + f.date + '" data-cc-nouvelle="' + (f.nouvelle ? '1' : '0') + '">' +
      '<summary class="comprendre-le-cadre-chg-resume">' + pastilles +
        '<span class="comprendre-le-cadre-chg-titre">' + f.titre + '</span>' +
        _comprendreLeCadreRepereCarte(nv) +
      '</summary>' +
      '<div class="comprendre-le-cadre-chg-corps" data-cc-fiche-corps><p class="text-muted mb-0">Chargement…</p></div>' +
    '</details>';
  }
  return '<div class="comprendre-le-cadre-fiche-recente">' + pastilles +
    '<span class="comprendre-le-cadre-chg-titre">' + f.titre + '</span>' +
    '<button type="button" class="btn btn-outline-primary btn-sm mt-2" data-comprendre-le-cadre-fiche-recente="' + f.id + '" data-comprendre-le-cadre-fiche-recente-rayon="' + f.rayon + '">' +
      '<i class="bi bi-journal-text"></i> Ouvrir la fiche</button>' +
  '</div>';
}

// Premier temps de la lecture sur place (consigne 422, précisions de Denis) : une fiche NOUVELLE montre « En bref » (« Utile si... » puis la phrase de synthèse) ;
// une fiche MISE À JOUR montre « Ce qui a changé » (champ maj_resume de la fiche, écrit en mots simples, sous la forme « AAAA-MM-JJ : texte »), à condition que sa date soit celle de la carte ;
// sinon (aucun changement décrit pour cette mise à jour) elle retombe sur « En bref », jamais sur un texte inventé. Le texte entier vient au second temps, sur demande.
// Même règle que la fiche : passé six mois, un « Utile si... » qui cite un chiffre n'est plus affiché.
function _comprendreLeCadreTexteCeQuiChange(f, dateCarte) {
  var m = /^(\d{4}-\d{2}-\d{2}) : ([\s\S]+)$/.exec(String(f.maj_resume || '').trim());
  return (m && m[1] === dateCarte) ? m[2].trim() : '';
}
function _comprendreLeCadreRenduResumeFiche(f, dateCarte, nouvelle) {
  var pourQui = (f.pour_qui && !(_comprendreLeCadreCiteDesChiffres(f.pour_qui) && _comprendreLeCadreFichePerimee(f, _comprendreLeCadreAujourdhui()))) ? '<p class="text-muted mb-2">' + f.pour_qui + '</p>' : '';
  var change = nouvelle ? '' : _comprendreLeCadreTexteCeQuiChange(f, dateCarte);
  if (change) {
    return '<div class="comprendre-le-cadre-resume-fiche">' + pourQui + '<p class="comprendre-le-cadre-digest-cle mb-2"><strong>Ce qui a changé.</strong> ' + change + '</p></div>';
  }
  var phrase = String(f.phrase_generale || '').trim();
  return '<div class="comprendre-le-cadre-resume-fiche">' + pourQui + (phrase ? '<p class="comprendre-le-cadre-digest-cle comprendre-le-cadre-digest-cle--bref mb-2"><strong>En bref.</strong> ' + phrase + '</p>' : '') + '</div>';
}

// Sous une fiche lue sur place : une phrase, puis deux boutons que la personne choisit ou non (la fiche dans son rayon ; le rayon entier).
// Ce qui distingue les deux parties (consigne 980) : une seule écriture, sous une aide lue sur place et en bas des Nouveautés.
function comprendreLeCadreDifferenceAides() {
  return '<ul class="cc-deux-parties">' +
    '<li><strong>« Les aides »</strong> part de votre situation : les aides possibles, où faire la demande et votre question à préparer.</li>' +
    '<li><strong>« Comprendre le cadre »</strong> explique les droits et les règles, rayon par rayon, avec les changements trimestre par trimestre.</li></ul>';
}
function _comprendreLeCadreRenduSuiteFiche(rayon, f) {
  if (f && _comprendreLeCadreEstFicheAide(f.corps)) {
    return '<div class="comprendre-le-cadre-encart mt-3">' +
      '<p class="mb-2">Deux façons d’aller plus loin avec cette aide :</p>' + comprendreLeCadreDifferenceAides() +
      '<button type="button" class="btn btn-primary btn-sm me-2 mb-2" data-cc-vers-aides="1"><i class="bi bi-life-preserver"></i> Voir dans « Les aides »</button>' +
      '<button type="button" class="btn btn-primary btn-sm mb-2" data-cc-vers-fiche="1"><i class="bi bi-journal-text"></i> Ouvrir dans « Comprendre le cadre »</button>' +
    '</div>';
  }
  var titreRayon = (RAYON_LABEL[rayon] || {}).titre || rayon;
  return '<div class="comprendre-le-cadre-encart mt-3">' +
    '<p class="mb-2">Pour mieux comprendre le contexte de cette fiche, vous pouvez la lire dans « Comprendre le cadre », là où elle est rangée, ou parcourir tout son rayon.</p>' +
    '<button type="button" class="btn btn-primary btn-sm me-2 mb-2" data-cc-vers-fiche="1"><i class="bi bi-journal-text"></i> Ouvrir la fiche dans « Comprendre le cadre »</button>' +
    '<button type="button" class="btn btn-primary btn-sm mb-2" data-cc-vers-rayon="1"><i class="bi bi-folder2-open"></i> Voir le rayon « ' + titreRayon + ' »</button>' +
  '</div>';
}

// Vue « Récemment » : résumé (nombre, nouveaux, date de mise à jour calculée), puis « À venir », puis les mois, du plus récent au plus ancien.
// `sansTrimestre` (page « Nouveautés ») : pas d'invitation à passer à la vue « Par trimestre », qui n'existe que dans le module.
function _comprendreLeCadreRenduVueRecente(liste, aujourdhui, sansTrimestre) {
  var v = _comprendreLeCadreVueRecente(liste, aujourdhui);
  var maj = _comprendreLeCadreDerniereMiseAJour(liste);
  var nbPluriel = function (n, un, plusieurs) { return n + ' ' + (n > 1 ? plusieurs : un); };
  var html = '<div class="comprendre-le-cadre-digest-resume mb-3" id="comprendreLeCadreDigestResume">' +
    '<p class="mb-1">' + (v.nb
      ? '<strong>' + nbPluriel(v.nb, 'changement', 'changements') + '</strong> à connaître' + (v.avenir.length ? ', dont ' + v.avenir.length + ' à venir' : '') + '.'
      : 'Aucun changement officiel repéré pour l’instant.') + '</p>' +
    (v.nbNouveaux ? '<p class="mb-1"><span class="comprendre-le-cadre-chg-nouveau"><i class="bi bi-stars"></i> ' + nbPluriel(v.nbNouveaux, 'nouveau', 'nouveaux') + '</span></p>' : '') +
    (maj ? '<p class="comprendre-le-cadre-maj mb-1"><i class="bi bi-clock-history"></i> <strong>Dernière vérification des textes officiels : ' + _comprendreLeCadreDateLongue(maj) + '</strong></p>' +
      '<p class="small text-muted mb-2">Ce qui date de plus longtemps se retrouve dans les rayons, ou trimestre par trimestre.</p>' : '') +
    (v.nb > 1 ? _comprendreLeCadreBoutonToutDeplier() : '') +
  '</div>';
  // Règle absolue (Denis, 20/12/2026) : toutes les cartes « Nouveau » se lisent d'abord, dans un groupe à elles ; ce qui suit n'en porte jamais.
  var carte = function (c) { return _comprendreLeCadreRenduCarteChangement(c, aujourdhui, '', true); };
  var neuve = function (c) { return _comprendreLeCadreEstNouveau(c, aujourdhui); }, pasNeuve = function (c) { return !neuve(c); };
  var neufs = v.avenir.filter(neuve);
  v.mois.forEach(function (m) { neufs = neufs.concat(m.items.filter(neuve)); });
  if (neufs.length) {
    html += '<h2 class="comprendre-le-cadre-chg-groupe"><i class="bi bi-stars"></i> Nouveau <span class="comprendre-le-cadre-chg-groupe-nb">(' + neufs.length + ')</span></h2>' + neufs.map(carte).join('');
  }
  var avenir = v.avenir.filter(pasNeuve);
  if (avenir.length) {
    html += '<h2 class="comprendre-le-cadre-chg-groupe comprendre-le-cadre-chg-groupe--avenir"><i class="bi bi-hourglass-split"></i> À venir</h2>' + avenir.map(carte).join('');
  }
  v.mois.forEach(function (m) {
    var items = m.items.filter(pasNeuve);
    if (!items.length) { return; }
    var nom = COMPRENDRE_LE_CADRE_MOIS_LONGS[parseInt(m.cle.slice(5), 10) - 1];
    html += '<h2 class="comprendre-le-cadre-chg-groupe">' + nom.charAt(0).toUpperCase() + nom.slice(1) + ' ' + m.cle.slice(0, 4) + ' <span class="comprendre-le-cadre-chg-groupe-nb">(' + items.length + ')</span></h2>' + items.map(carte).join('');
  });
  html += _comprendreLeCadreRenduFichesRecentes(_comprendreLeCadreFichesRecentesVue(_comprendreLeCadreFichesRecentes, aujourdhui), v.depuis, aujourdhui);
  if (!sansTrimestre) {
    html += '<p class="mt-4"><button type="button" class="btn btn-outline-primary" data-comprendre-le-cadre-digest-vue="trimestre"><i class="bi bi-calendar3"></i> Voir les changements trimestre par trimestre</button></p>';
  }
  return html;
}

// Vue « Par trimestre » : un bouton par trimestre (le trimestre en cours est annoncé « en cours »), puis ses changements par domaine.
function _comprendreLeCadreRenduVueTrimestre(liste, aujourdhui, choisi) {
  var trims = _comprendreLeCadreTrimestres(liste, aujourdhui);
  var t = trims.filter(function (x) { return x.cle === choisi; })[0] || trims.filter(function (x) { return x.enCours; })[0] || trims[0];
  var n = t.items.length;
  return '<p class="mb-1">Choisissez un trimestre :</p>' +
    '<div class="comprendre-le-cadre-chg-trimestres">' + trims.map(function (x) {
      return '<button type="button" class="comprendre-le-cadre-chg-trim' + (x.cle === t.cle ? ' comprendre-le-cadre-chg-trim--actif' : '') + '" data-comprendre-le-cadre-digest-trimestre="' + x.cle + '" aria-pressed="' + (x.cle === t.cle) + '">' +
        'T' + x.t + ' ' + x.annee + (x.enCours ? ' (en cours)' : (x.avenir ? ' (à venir)' : '')) + ' : ' + x.items.length + '</button>';
    }).join('') + '</div>' +
    '<div class="comprendre-le-cadre-digest-resume mb-3" id="comprendreLeCadreDigestResume">' +
      '<p class="comprendre-le-cadre-digest-resume-periode mb-1"><i class="bi bi-calendar-event"></i> ' + _comprendreLeCadreLibelleTrimestre(t) + (t.enCours ? ', en cours' : (t.avenir ? ', à venir' : '')) + '</p>' +
      '<p class="mb-1">' + (n ? '<strong>' + n + (n > 1 ? ' changements' : ' changement') + '</strong>.' : 'Aucun changement enregistré pour l’instant sur ce trimestre.') +
        (t.enCours ? ' Ce trimestre n’est pas terminé : la liste se complète au fil des balayages.' : '') + '</p>' +
      (t.items.length > 1 ? _comprendreLeCadreBoutonToutDeplier() : '') +
    '</div>' +
    _comprendreLeCadreRenduChangementsParDomaine(t.items, aujourdhui);
}

// Écran « Ce qui a changé récemment » : deux onglets sur UNE seule liste (« Récemment » et « Par trimestre »). `outil` = l'entrée de
// COMPRENDRE_LE_CADRE_OUTILS ; `digests` = les fichiers déjà chargés (plus récent d'abord) ; `vue` = 'recent' (défaut) ou 'trimestre' ;
// `trimestre` = la clé du trimestre affiché (AAAAT#), par défaut le trimestre en cours. Tous les fichiers sont en mémoire : changer de vue
// ou de trimestre ne recharge rien.
function _comprendreLeCadreRenduDigest(outil, digests, vue, trimestre) {
  // Garde-fou : cet écran n'est atteint normalement que via _comprendreLeCadreOuvrirDigest(), qui charge `digests` AVANT de poser l'état.
  // Si on y arrive sans (état forcé, reprise), on montre l'écran « rien publié » plutôt que de planter.
  if (!digests || !digests.length) { return _comprendreLeCadreRenduDigestAbsent(); }
  var liste = _comprendreLeCadreAplatirChangements(digests);
  var aujourdhui = _comprendreLeCadreAujourdhui();
  var enTrimestre = vue === 'trimestre';
  var onglet = function (cle, icone, texte) {
    var actif = (cle === 'trimestre') === enTrimestre;
    return '<button type="button" role="tab" aria-selected="' + actif + '" class="comprendre-le-cadre-chg-onglet' + (actif ? ' comprendre-le-cadre-chg-onglet--actif' : '') + '" data-comprendre-le-cadre-digest-vue="' + cle + '"><i class="bi ' + icone + '"></i> ' + texte + '</button>';
  };
  return '' +
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') +
    '<h1><i class="bi ' + outil.icone + '"></i> ' + outil.titre + '</h1>' +
    '<p class="text-muted">' + outil.accroche + '</p>' +
    '<div class="comprendre-le-cadre-chg-onglets" role="tablist">' + onglet('recent', 'bi-lightning-charge', 'Récemment') + onglet('trimestre', 'bi-calendar3', 'Par trimestre') + '</div>' +
    _comprendreLeCadreRenduLegende(!enTrimestre) +
    (enTrimestre ? _comprendreLeCadreRenduVueTrimestre(liste, aujourdhui, trimestre) : _comprendreLeCadreRenduVueRecente(liste, aujourdhui)) +
    _comprendreLeCadreRenduSourcesDigest(_comprendreLeCadreSourcesDesDigests(digests)) +
    _comprendreLeCadreEncartPasUneSourceDeDroit();
}

// Rappel affiché sous « Ce qui a changé récemment », dans le module comme dans la page « Nouveautés » (une seule phrase, un seul endroit).
function _comprendreLeCadreEncartPasUneSourceDeDroit() {
  return '<div class="comprendre-le-cadre-encart small mt-3">' +
    '<i class="bi bi-exclamation-triangle"></i> Ce n\'est pas une source de droit. Chaque élément renvoie, quand c\'est indiqué, au texte officiel : à recouper avant de vous en servir.' +
  '</div>';
}

// ------------------------------------------------------------
// Pour la page « Nouveautés » (modules/nouveautes/index.js) : la MÊME liste de changements récents, lue une seule fois par session, rendue par les
// mêmes fonctions que la vue « Récemment » du module (jamais copiée), sans l'invitation « Par trimestre ».
// ------------------------------------------------------------
var _comprendreLeCadreRecentNv = { etat: 'inactif', infos: null, attente: [] };

function _comprendreLeCadreInfosRecent(digests) {
  var liste = _comprendreLeCadreAplatirChangements(digests), aujourdhui = _comprendreLeCadreAujourdhui();
  var v = _comprendreLeCadreVueRecente(liste, aujourdhui);
  return { liste: liste, aujourdhui: aujourdhui, nb: v.nb, nbNouveaux: v.nbNouveaux };
}

// suite(infos) avec infos = { liste, aujourdhui, nb, nbNouveaux } (nbNouveaux = les changements arrivés depuis moins de 7 jours) ; suite(null) si rien n'est publié ou si la lecture échoue.
function comprendreLeCadreLireRecent(suite) {
  if (_comprendreLeCadreRecentNv.etat === 'ok') { suite(_comprendreLeCadreRecentNv.infos); return; }
  if (_comprendreLeCadreDigestAccueilEtat === 'ok' && _comprendreLeCadreDigestAccueil) {
    _comprendreLeCadreRecentNv.infos = _comprendreLeCadreInfosRecent(_comprendreLeCadreDigestAccueil);
    _comprendreLeCadreRecentNv.etat = 'ok';
    suite(_comprendreLeCadreRecentNv.infos);
    return;
  }
  _comprendreLeCadreRecentNv.attente.push(suite);
  if (_comprendreLeCadreRecentNv.etat === 'encours') { return; }
  _comprendreLeCadreRecentNv.etat = 'encours';
  var terminer = function (infos) {
    _comprendreLeCadreRecentNv.etat = infos ? 'ok' : 'inactif';   // un échec peut être retenté à la prochaine ouverture
    _comprendreLeCadreRecentNv.infos = infos;
    var l = _comprendreLeCadreRecentNv.attente; _comprendreLeCadreRecentNv.attente = [];
    l.forEach(function (f) { f(infos); });
  };
  _comprendreLeCadreChargerDigests(COMPRENDRE_LE_CADRE_OUTILS[0].dossier, function (digests) {
    terminer(_comprendreLeCadreInfosRecent(digests));
  }, function () { terminer(null); }, 6);
}

// Pour la mémoire du « déjà vu » de la page « Nouveautés » (consigne 418) : TOUS les éléments connus de « Droits et règles », sous la forme que lit modules/nouveautes/logique.js :
// { type: 'changement' | 'fiche', id (fiches), titre, date } ; la date d'une fiche est celle que montre sa carte (ajout si elle est nouvelle, sinon dernière mise à jour).
// suite(liste) ; suite(null) si rien n'a pu être lu.
// `tout` (facultatif, vrai) : lit aussi tous les mois plus anciens (la page « Nouveautés » ne le demande qu'une fois ouverte, jamais au démarrage de l'application).
// Chaque élément porte aussi de quoi le filtrer et l'afficher : genre ('officiel' | 'nouvelle' | 'maj'), domaine (changements) ou rayon (fiches), ref (l'objet d'origine).
function comprendreLeCadreLireElements(suite, tout) {
  (tout ? comprendreLeCadreLireTout : comprendreLeCadreLireRecent)(function (infos) {
    if (!infos) { suite(null); return; }
    _comprendreLeCadreChargerFichesRecentes(function () {
      var liste = [];
      (infos.liste || []).forEach(function (c) { if (c.date) { var d = _comprendreLeCadreDatesDuType(_comprendreLeCadreChampBloc(c, 'Type')); var st = _comprendreLeCadreStatut(c); liste.push({ type: 'changement', genre: 'officiel', statut: st.code, statutDate: st.date, titre: c.titre, date: c.date, attendDate: _comprendreLeCadreAttendDate(c), dates: [d.vigueur, d.publie, d.presente].filter(Boolean), domaine: c.domaine, ref: c }); } });
      (_comprendreLeCadreFichesRecentes || []).forEach(function (f) {
        if (f && f.date) { liste.push({ type: 'fiche', genre: f.ajoutee ? 'nouvelle' : 'maj', id: f.id, titre: f.titre, date: f.ajoutee ? f.ajoutee : f.date, rayon: f.rayon, ref: f }); }
      });
      suite(liste);
    });
  });
}

// Même lecture que comprendreLeCadreLireRecent, mais sur TOUS les mois publiés (rien ne disparaît avec le temps). Lue une fois par session.
var _comprendreLeCadreToutNv = { etat: 'inactif', infos: null, attente: [] };
function comprendreLeCadreLireTout(suite) {
  if (_comprendreLeCadreToutNv.etat === 'ok') { suite(_comprendreLeCadreToutNv.infos); return; }
  _comprendreLeCadreToutNv.attente.push(suite);
  if (_comprendreLeCadreToutNv.etat === 'encours') { return; }
  _comprendreLeCadreToutNv.etat = 'encours';
  var terminer = function (infos) {
    _comprendreLeCadreToutNv.etat = infos ? 'ok' : 'inactif';
    _comprendreLeCadreToutNv.infos = infos;
    var l = _comprendreLeCadreToutNv.attente; _comprendreLeCadreToutNv.attente = [];
    l.forEach(function (f) { f(infos); });
  };
  _comprendreLeCadreChargerDigests(COMPRENDRE_LE_CADRE_OUTILS[0].dossier, function (digests) {
    terminer(_comprendreLeCadreInfosRecent(digests));
  }, function () { terminer(null); });
}

// Nom et icône d'un cadre (rayon) pour les filtres de la page « Nouveautés » ; { titre, icone } ou null.
function comprendreLeCadreInfosRayon(id) { var r = RAYON_LABEL[id]; return r ? { titre: r.titre, icone: r.icone } : null; }
// Les ids des rayons, dans l'ordre de l'accueil du module.
function comprendreLeCadreIdsRayons() { return Object.keys(RAYON_LABEL); }

// HTML d'UN élément de « Droits et règles » (changement officiel ou fiche), avec des pastilles ajoutées (`extra`). Brancher ensuite avec comprendreLeCadreBrancherRecent().
function comprendreLeCadreRenduElement(el, aujourdhui, extra, nv) {
  if (el.type === 'fiche') { return _comprendreLeCadreRenduCarteFiche({ id: el.id, rayon: el.rayon, titre: el.titre, date: el.date, nouvelle: el.genre === 'nouvelle' }, extra, true, nv); }
  return _comprendreLeCadreRenduCarteChangement(el.ref, aujourdhui, extra, true, nv);
}
// Le bouton « Signaler une erreur ou un changement » (le même que celui des fiches) pour la page Nouveautés.
function comprendreLeCadreRenduBoutonSignaler(nomPage, phrase, enHaut, libelle) { return _comprendreLeCadreRenduBoutonSignaler(nomPage, phrase, enHaut, libelle); }
function comprendreLeCadreAujourdhui() { return _comprendreLeCadreAujourdhui(); }
// Le bouton « Replier » du pied d'un texte lu sur place et son branchement : un seul composant, aussi utilisé par les fiches « Chiffres » de la page Nouveautés (consigne 440).
function comprendreLeCadreBoutonReplierHtml(libelle) { return _comprendreLeCadreBoutonReplierHtml(libelle); }
function comprendreLeCadreBrancherReplier(conteneur, boutonOuvrir) { _comprendreLeCadreBrancherReplier(conteneur, boutonOuvrir); }
function comprendreLeCadreEncartSource() { return _comprendreLeCadreEncartPasUneSourceDeDroit(); }

// HTML de « Ce qui a changé récemment » pour la page « Nouveautés » (les fiches récentes sont lues d'abord). Brancher ensuite avec comprendreLeCadreBrancherRecent().
function comprendreLeCadreRenduRecent(infos, suite) {
  _comprendreLeCadreChargerFichesRecentes(function () {
    suite(_comprendreLeCadreRenduVueRecente(infos.liste, infos.aujourdhui, true) + _comprendreLeCadreEncartPasUneSourceDeDroit());
  });
}

// Cartes de fiches lues sur place (page « Nouveautés ») : à la première ouverture d'une carte, la fiche se charge et s'affiche EXACTEMENT comme dans le module (corps, vérification, sources).
// opts = { label: nom de la page d'origine, route: sa route, retour: fonction qui y ramène } : les deux boutons du bas ouvrent le module avec un bouton « Revenir à <label> ».
function comprendreLeCadreBrancherElements(zone, opts) {
  opts = opts || {};
  if (!zone) { return; }
  // Second niveau de lecture d'un changement sans fiche : son texte complet est déjà dans la carte, le bouton l'ouvre ou le replie.
  zone.querySelectorAll('[data-cc-detail]').forEach(function (bloc) {
    var bouton = bloc.querySelector('[data-cc-lire-detail]'), corps = bloc.querySelector('[data-cc-detail-corps]');
    bouton.addEventListener('click', function () {
      var ouvrir = corps.hasAttribute('hidden');
      if (ouvrir) { corps.removeAttribute('hidden'); } else { corps.setAttribute('hidden', ''); }
      bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
      bouton.firstChild.textContent = ouvrir ? 'Replier le texte' : 'Lire plus d’informations';   // le bouton du bas, lui, replie toute la fiche
    });
    _comprendreLeCadreBrancherReplier(corps, bouton);
  });
  // Second niveau de lecture d'un changement officiel : la fiche liée se charge au premier clic, puis se replie ou se déplie.
  zone.querySelectorAll('[data-cc-fiche-liee]').forEach(function (bloc) {
    var bouton = bloc.querySelector('[data-cc-lire-fiche-liee]'), corps = bloc.querySelector('[data-cc-fiche-liee-corps]');
    var ref = bloc.getAttribute('data-cc-fiche-liee').split('/'), rayon = ref[0], id = ref[1];
    function basculer() {
      var ouvrir = corps.hasAttribute('hidden');
      if (ouvrir) { corps.removeAttribute('hidden'); } else { corps.setAttribute('hidden', ''); }
      bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
      bouton.firstChild.textContent = ouvrir ? 'Revenir au résumé' : 'Lire la fiche en entier';
    }
    bouton.addEventListener('click', function () {
      if (bloc.getAttribute('data-cc-charge')) { basculer(); return; }
      bloc.setAttribute('data-cc-charge', '1');
      bouton.disabled = true;
      _comprendreLeCadreChargerUneFiche(rayon, id, function (f) {
        corps.innerHTML = '<h3 class="h6 mt-2 mb-2">' + _comprendreLeCadreEchapper(f.titre || '') + '</h3>' + _comprendreLeCadreRenduFiche(f, true) + _comprendreLeCadreRenduSuiteFiche(rayon, f) + _comprendreLeCadreBoutonReplierHtml('Replier la fiche');
        _comprendreLeCadreBrancherReplier(corps, bouton);
        corps.setAttribute('data-cc-lecture', '1'); corps._ccOpts = opts;
        _comprendreLeCadreBrancherSuite(corps, rayon, id, opts);
        bouton.disabled = false;
        basculer();
      }, function () {
        bloc.removeAttribute('data-cc-charge');   // un échec peut être retenté
        bouton.disabled = false;
        corps.innerHTML = '<p class="mb-0">Cette fiche ne peut pas s’afficher pour l’instant.</p>';
        corps.removeAttribute('hidden');
      });
    });
  });
  zone.querySelectorAll('details[data-cc-fiche]').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open || d.getAttribute('data-cc-charge')) { return; }
      d.setAttribute('data-cc-charge', '1');
      var corps = d.querySelector('[data-cc-fiche-corps]'), rayon = d.getAttribute('data-cc-rayon'), id = d.getAttribute('data-cc-fiche');
      _comprendreLeCadreChargerUneFiche(rayon, id, function (f) {
        // Deux temps : le résumé d'abord ; le texte entier (avec sources et boutons vers le module) s'ouvre sur demande.
        corps.innerHTML = _comprendreLeCadreRenduResumeFiche(f, d.getAttribute('data-cc-date'), d.getAttribute('data-cc-nouvelle') === '1') +
          '<button type="button" class="comprendre-le-cadre-lire-tout" data-cc-lire-tout="1" aria-expanded="false"><span>Lire la fiche en entier</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button>' +
          '<div data-cc-fiche-entiere hidden>' + _comprendreLeCadreRenduFiche(f, true) + _comprendreLeCadreRenduSuiteFiche(rayon, f) + _comprendreLeCadreBoutonReplierHtml('Replier la fiche') + '</div>';
        var bl = corps.querySelector('[data-cc-lire-tout]'), entiere = corps.querySelector('[data-cc-fiche-entiere]');
        bl.addEventListener('click', function () {
          var ouvrir = entiere.hasAttribute('hidden');
          if (ouvrir) { entiere.removeAttribute('hidden'); } else { entiere.setAttribute('hidden', ''); }
          bl.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
          bl.firstChild.textContent = ouvrir ? 'Revenir au résumé' : 'Lire la fiche en entier';
        });
        _comprendreLeCadreBrancherReplier(entiere, bl);
        corps.setAttribute('data-cc-lecture', '1'); corps._ccOpts = opts;
        _comprendreLeCadreBrancherSuite(corps, rayon, id, opts);
      }, function () {
        d.removeAttribute('data-cc-charge');   // un échec peut être retenté à la prochaine ouverture
        corps.innerHTML = '<p class="mb-2">Cette fiche ne peut pas s’afficher pour l’instant.</p><button type="button" class="btn btn-primary btn-sm" data-cc-vers-fiche="1"><i class="bi bi-journal-text"></i> L’ouvrir dans « Comprendre le cadre »</button>';
        var b = corps.querySelector('[data-cc-vers-fiche]');
        if (b) { b.addEventListener('click', function () { comprendreLeCadreOuvrirFiche(rayon, id, opts.label, opts.route, opts.retour); }); }
      });
    });
  });
}

// « Tout déplier » et boutons « Ouvrir la fiche » : exactement les branchements de l'écran du module.
function comprendreLeCadreBrancherRecent() { _comprendreLeCadreBrancherDigest(); }

// Ouvre le module sur son accueil (fiches, trimestres), depuis la page « Nouveautés ».
function comprendreLeCadreOuvrirAccueil() {
  _comprendreLeCadreEtat.ecran = 'accueil';
  naviguerVers('comprendre-le-cadre');
}

// ============================================================
// ÉVÉNEMENTS
// ============================================================

function _comprendreLeCadreBrancherAccueil() {
  var btnTerritoire = document.querySelector('[data-comprendre-le-cadre-changer-territoire]');
  if (btnTerritoire) {
    btnTerritoire.addEventListener('click', function () {
      if (typeof oublierDepartementRessources === 'function') { oublierDepartementRessources(); }
      if (typeof demanderDepartementSiInconnu === 'function') {
        demanderDepartementSiInconnu(function () { pageComprendreLeCadre(); });
      }
    });
  }

  document.querySelectorAll('[data-comprendre-le-cadre-ouvrir-rayon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreOuvrirRayon(this.dataset.comprendreLeCadreOuvrirRayon);
    });
  });

  var btnOrienteur = document.querySelector('[data-comprendre-le-cadre-ouvrir-orienteur]');
  if (btnOrienteur) {
    btnOrienteur.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = 'orienteur';
      pageComprendreLeCadre();
    });
  }

  _comprendreLeCadreBrancherCarteDigest();
  _comprendreLeCadreBrancherPourNeRienRater();

  document.querySelectorAll('details[data-famille] > summary').forEach(function (titre) {
    titre.addEventListener('click', function () {
      var famille = this.parentNode;
      _comprendreLeCadreFamillesOuvertes[famille.getAttribute('data-famille')] = !famille.open;   // au clic, « open » donne encore l'état d'avant
    });
  });

  var champRecherche = document.getElementById('comprendreLeCadreRechercheInput');
  if (champRecherche) {
    champRecherche.addEventListener('input', function () { _comprendreLeCadreFiltrerAccueil(this.value); });
  }
}

// Sans accents ni casse, pour qu'une recherche tape sans accent
// ("degrossir", "reconversion") trouve quand meme "dégressif"/"reconversion".
function _comprendreLeCadreNormaliser(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Recherche sur l'accueil (retour Denis, 2026-09-05) : filtre les
// sous-cartes de rayons ET d'outils par titre + description ("quoi"),
// jamais par contenu de fiche (pas chargé sur cet écran, voir
// _comprendreLeCadreRenduAccueil()). Une famille entière se masque
// quand aucun de ses rayons ne correspond, pour ne jamais laisser un
// titre de famille sans rien dessous.
function _comprendreLeCadreFiltrerAccueil(texte) {
  var t = _comprendreLeCadreNormaliser(texte);
  var auMoinsUnResultat = false;
  document.querySelectorAll('[data-comprendre-le-cadre-famille]').forEach(function (bloc) {
    var unVisible = false;
    bloc.querySelectorAll('.sous-carte-accueil, .comprendre-le-cadre-une').forEach(function (carte) {
      var hay = _comprendreLeCadreNormaliser(carte.textContent);
      var correspond = !t || hay.indexOf(t) !== -1;
      carte.hidden = !correspond;
      if (correspond) { unVisible = true; }
    });
    bloc.hidden = !unVisible;
    // Familles repliées (téléphone) : la recherche ouvre celles où elle trouve ; effacée, chacune revient comme la personne l'avait laissée.
    if (bloc.tagName === 'DETAILS') { bloc.open = t ? unVisible : !!_comprendreLeCadreFamillesOuvertes[bloc.getAttribute('data-famille')]; }
    if (unVisible) { auMoinsUnResultat = true; }
  });
  var messageVide = document.getElementById('comprendreLeCadreRechercheVide');
  if (messageVide) { messageVide.hidden = !t || auMoinsUnResultat; }
}

// Écouteur du bouton de retour, partagé par les écrans rayon, fiche et
// orienteur - une seule fonction plutôt que plusieurs écouteurs quasi
// identiques qui pourraient diverger (voir Règle 13, une source de
// vérité).
function _comprendreLeCadreBrancherRetour(onRetour) {
  var btn = document.querySelector('[data-comprendre-le-cadre-retour]');
  if (btn) { btn.addEventListener('click', onRetour); }
}

// Une case cliquée bascule son état actif puis met à jour uniquement la
// zone de résultat (jamais un re-rendu complet de l'écran, qui perdrait
// l'état des autres cases déjà cochées) - même principe que
// orienteurMaj() dans la maquette.
function _comprendreLeCadreBrancherOrienteur() {
  var cases = document.querySelectorAll('#comprendreLeCadreOrienteurCases [data-comprendre-le-cadre-case]');
  var cocher = function (btn, actif) {
    btn.classList.toggle('active', actif);
    btn.setAttribute('aria-pressed', actif ? 'true' : 'false');
    var icone = btn.querySelector('i.bi');
    if (icone) { icone.className = actif ? 'bi bi-check-square-fill' : 'bi bi-square'; }
  };
  var gardees = (_comprendreLeCadreRecherche || {}).casesCochees || [];
  cases.forEach(function (btn, i) {
    if (gardees.indexOf(i) !== -1) { cocher(btn, true); }
    btn.addEventListener('click', function () {
      cocher(this, !this.classList.contains('active'));
      var r = _comprendreLeCadreRechercheCourante();
      r.casesCochees = [];
      cases.forEach(function (b, j) { if (b.classList.contains('active')) { r.casesCochees.push(j); } });
      _comprendreLeCadreOrienteurMettreAJour();
    });
  });
  if (gardees.length) { _comprendreLeCadreOrienteurMettreAJour(true); }

  // Partie 2 : le champ libre. Le bouton « Préparer ma recherche » ne
  // s'active qu'avec au moins quelques mots (garde-fou contre le clic à
  // vide), jamais désactivé silencieusement.
  var champ = document.getElementById('comprendreLeCadreRechercheTexte');
  var btnPreparer = document.getElementById('comprendreLeCadreRecherchePreparer');
  if (champ && btnPreparer) {
    var maj = function () { btnPreparer.disabled = champ.value.trim().length < 10; };
    champ.addEventListener('input', function () { _comprendreLeCadreRechercheCourante().texteLibre = champ.value; maj(); });
    maj();
    btnPreparer.addEventListener('click', function () {
      _comprendreLeCadreRechercheCourante().texteLibre = champ.value.trim();
      _comprendreLeCadreEtat.ecran = 'recherche-prompt1';
      pageComprendreLeCadre();
      if (typeof trackEvenement === 'function') { trackEvenement('comprendre_le_cadre_recherche_libre_demarree'); }
    });
  }
}

// Câblage partagé de l'écran « copier / coller » (temps 1 et temps 2) :
// bouton Copier (retour visuel « Copié » 2 s) + bouton suivant qui refuse
// une zone de réponse quasi vide (garde-fou) puis appelle onSuivant(brut).
function _comprendreLeCadreBrancherCollageRecherche(cfg) {
  var btnCopier = document.getElementById(cfg.btnCopierId);
  if (btnCopier) {
    btnCopier.addEventListener('click', function () {
      var txt = cfg.promptFn();
      var ok = function () {
        btnCopier.innerHTML = '<i class="bi bi-check2"></i> Copié';
        setTimeout(function () { btnCopier.innerHTML = '<i class="bi bi-clipboard"></i> Copier le texte'; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(ok, function () {});
      }
    });
  }
  var btnSuivant = document.getElementById(cfg.btnSuivantId);
  var champ = document.getElementById(cfg.reponseId);
  var err = document.getElementById(cfg.errId);
  if (btnSuivant) {
    btnSuivant.addEventListener('click', function () {
      var brut = champ ? champ.value.trim() : (cfg.brutGarde || '');
      if (cfg.brutGarde && brut === cfg.brutGarde) { cfg.onContinuer(); return; }
      if (brut.length < 20) {
        if (err) { err.hidden = false; err.textContent = 'Collez d\'abord la réponse de l\'assistant.'; }
        return;
      }
      cfg.onSuivant(brut);
    });
  }
  if (typeof brancherRetourReponse === 'function') {
    brancherRetourReponse({
      nouvelle: function () { _comprendreLeCadreRecherche[cfg.drapeauNouvelle] = true; pageComprendreLeCadre(); },
      garder: function () { _comprendreLeCadreRecherche[cfg.drapeauNouvelle] = false; pageComprendreLeCadre(); }
    });
  }
}

function _comprendreLeCadreAllerRecherche(ecran) {
  _comprendreLeCadreEtat.ecran = ecran;
  pageComprendreLeCadre();
}

function _comprendreLeCadreBrancherRecherchePrompt1() {
  _comprendreLeCadreBrancherCollageRecherche({
    promptFn: _comprendreLeCadreRecherchePrompt1,
    btnCopierId: 'comprendreLeCadreRechercheCopier1',
    reponseId: 'comprendreLeCadreRechercheReponse1',
    errId: 'comprendreLeCadreRechercheErr1',
    btnSuivantId: 'comprendreLeCadreRechercheVoirSujets',
    brutGarde: (_comprendreLeCadreRecherche || {}).brutReponse1,
    drapeauNouvelle: 'nouvelle1',
    onContinuer: function () { _comprendreLeCadreAllerRecherche('recherche-sujets'); },
    onSuivant: function (brut) {
      var r = _comprendreLeCadreRecherche;
      var prendre = function () {
        var parse = _comprendreLeCadreParserReponse1(brut);
        r.empreinte1 = typeof retourReponseEmpreinte === 'function' ? retourReponseEmpreinte([_comprendreLeCadreRecherchePrompt1()]) : '';
        r.nouvelle1 = false;
        r.brutReponse1 = brut;
        r.reformulation = parse ? parse.reformulation : '';
        r.sujets = parse ? parse.sujets : [];
        r.questionsAssistant = parse ? parse.questions : [];
        r.sujetsChoisis = [];
        _comprendreLeCadreAllerRecherche('recherche-sujets');
        if (typeof trackEvenement === 'function') {
          trackEvenement('comprendre_le_cadre_recherche_sujets_extraits', { sujets: r.sujets.length, questions: r.questionsAssistant.length });
        }
      };
      // Des sujets étaient cochés : la nouvelle réponse ne les remplace qu'avec l'accord de la personne.
      var zone = document.getElementById('comprendreLeCadreRechercheArrivee');
      if (zone && r.sujetsChoisis.length && typeof htmlRetourReponseArrivee === 'function') {
        zone.innerHTML = htmlRetourReponseArrivee({ nombre: r.sujetsChoisis.length, unite: ['sujet', 'sujets'], lieu: 'Les sujets' });
        brancherRetourReponse({
          prendre: prendre,
          ancienne: function () { r.nouvelle1 = false; _comprendreLeCadreAllerRecherche('recherche-sujets'); }
        });
        return;
      }
      prendre();
    }
  });
}

function _comprendreLeCadreBrancherRecherchePrompt2() {
  _comprendreLeCadreBrancherCollageRecherche({
    promptFn: _comprendreLeCadreRecherchePrompt2,
    btnCopierId: 'comprendreLeCadreRechercheCopier2',
    reponseId: 'comprendreLeCadreRechercheReponse2',
    errId: 'comprendreLeCadreRechercheErr2',
    btnSuivantId: 'comprendreLeCadreRechercheVoirResultat',
    brutGarde: (_comprendreLeCadreRecherche || {}).brutReponse2,
    drapeauNouvelle: 'nouvelle2',
    onContinuer: function () { _comprendreLeCadreAllerRecherche('recherche-resultat'); },
    onSuivant: function (brut) {
      var r = _comprendreLeCadreRecherche;
      r.brutReponse2 = brut;
      r.empreinte2 = typeof retourReponseEmpreinte === 'function' ? retourReponseEmpreinte([_comprendreLeCadreRecherchePrompt2()]) : '';
      r.nouvelle2 = false;
      _comprendreLeCadreAllerRecherche('recherche-resultat');
    }
  });
}

function _comprendreLeCadreBrancherRechercheSujets() {
  var r = _comprendreLeCadreRecherche || {};
  var btnVers = document.getElementById('comprendreLeCadreRechercheVersQuestions');
  var majBouton = function () {
    if (btnVers) { btnVers.disabled = !(r.sujetsChoisis && r.sujetsChoisis.length); }
  };
  document.querySelectorAll('[data-comprendre-le-cadre-sujet-index]').forEach(function (input) {
    input.addEventListener('change', function () {
      var i = parseInt(this.getAttribute('data-comprendre-le-cadre-sujet-index'), 10);
      r.sujetsChoisis = r.sujetsChoisis || [];
      var pos = r.sujetsChoisis.indexOf(i);
      if (this.checked && pos === -1) { r.sujetsChoisis.push(i); }
      else if (!this.checked && pos !== -1) { r.sujetsChoisis.splice(pos, 1); }
      majBouton();
    });
  });
  majBouton();
  document.querySelectorAll('[data-comprendre-le-cadre-sujet-rayon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreOuvrirRayon(this.dataset.comprendreLeCadreSujetRayon);
    });
  });
  if (btnVers) {
    btnVers.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = 'recherche-questions';
      pageComprendreLeCadre();
    });
  }
}

// Écran des précisions : collecte à la volée chaque réponse dans
// reponsesQuestions (clé = libellé de la question, pour que le 2e prompt
// puisse écrire « - question réponse ») + le contexte libre, puis passe
// au 2e texte de recherche. Rien n'est enregistré (option A).
function _comprendreLeCadreBrancherRechercheQuestions() {
  var r = _comprendreLeCadreRecherche || {};
  r.reponsesQuestions = r.reponsesQuestions || {};
  r.questionsPosees = [];
  document.querySelectorAll('[data-comprendre-le-cadre-question]').forEach(function (input) {
    var label = document.querySelector('label[for="' + input.id + '"]');
    var question = label ? label.textContent.trim() : input.id;
    r.questionsPosees.push(question);
    input.value = r.reponsesQuestions[question] || '';
    input.addEventListener('input', function () {
      r.reponsesQuestions[question] = this.value;
    });
  });
  var contexte = document.getElementById('comprendreLeCadreRechercheContexte');
  if (contexte) {
    contexte.value = r.contexteLibre || '';
    contexte.addEventListener('input', function () { r.contexteLibre = this.value; });
  }
  var btn = document.getElementById('comprendreLeCadreRechercheVersPrompt2');
  if (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = 'recherche-prompt2';
      pageComprendreLeCadre();
    });
  }
}

function _comprendreLeCadreOrienteurMettreAJour(sansMesure) {
  var actifs = Array.prototype.map.call(
    document.querySelectorAll('#comprendreLeCadreOrienteurCases .active'),
    function (b) { return b.dataset.comprendreLeCadreCase; }
  );
  var zone = document.getElementById('comprendreLeCadreOrienteurResultat');
  if (!zone) { return; }
  if (!actifs.length) { zone.innerHTML = ''; return; }
  var rayons = _comprendreLeCadreRayonsPourCasesCochees(actifs);
  zone.innerHTML = '' +
    '<div class="comprendre-le-cadre-encart mb-3">' +
      '<p class="mb-2"><i class="bi bi-geo-alt"></i> <strong>D\'après ce que vous avez coché, ces rayons peuvent vous aider :</strong></p>' +
      rayons.map(function (id) {
        var info = RAYON_LABEL[id];
        return '<button type="button" class="btn btn-outline-secondary text-start w-100 d-flex align-items-center gap-2 mb-2" data-comprendre-le-cadre-suggestion="' + id + '">' +
          '<i class="bi ' + info.icone + '"></i> ' + info.titre + '</button>';
      }).join('') +
    '</div>';
  zone.querySelectorAll('[data-comprendre-le-cadre-suggestion]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreOuvrirRayon(this.dataset.comprendreLeCadreSuggestion);
    });
  });
  if (!sansMesure && typeof trackEvenement === 'function') { trackEvenement('comprendre_le_cadre_orienteur_case_cochee', { nb: actifs.length }); }
}

function _comprendreLeCadreBrancherListeFiches() {
  document.querySelectorAll('[data-comprendre-le-cadre-ouvrir-fiche]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreEtat.ecran = 'fiche';
      _comprendreLeCadreEtat.ficheId = this.dataset.comprendreLeCadreOuvrirFiche;
      _comprendreLeCadreEtat.pile = [];
      _comprendreLeCadreEtat.depuisAides = false;
      pageComprendreLeCadre();
    });
  });
  var btnStructures = document.querySelector('[data-comprendre-le-cadre-ouvrir-structures]');
  if (btnStructures) {
    btnStructures.addEventListener('click', function () {
      _comprendreLeCadreOuvrirStructures(_comprendreLeCadreEtat.rayon);
    });
  }
}

// Ouvre l'écran "Près de chez moi" d'un rayon déjà ouvert - même
// principe de chargement immédiat + écran d'erreur simple que
// _comprendreLeCadreOuvrirRayon() ci-dessous, le retour ramène toujours
// à la liste des fiches du rayon, jamais à l'accueil.
// Affiche un état transitoire (chargement ou erreur) AVANT que
// _comprendreLeCadreEtat.ecran ne pointe vers un écran réel de la façade
// (pageComprendreLeCadre()) - ces quelques instants ne doivent pourtant
// jamais priver la personne de l'en-tête (« Revoir la présentation », fil
// d'Ariane) ni du pied fixe (« Retour » / « Accueil », toujours visible) :
// même enveloppe que la façade, jamais un deuxième gabarit à maintenir en
// double. `onRetour` = même callback que celui passé d'ordinaire à
// _comprendreLeCadreBrancherRetour(). `ecranPrecedent` = le nom d'écran
// que ce même clic doit rejoindre ('accueil' ou 'rayon') : PENDANT ce
// moment transitoire, _comprendreLeCadreEtat.ecran vaut toujours encore
// 'accueil' (le fetch n'a pas fini), donc le bouton générique de la
// barre fixe (_comprendreLeCadreAllerVersPrecedent(), qui LIT cet état)
// se tromperait et sortirait vers la présentation - bug remonté par
// Denis 2026-09-05 depuis l'écran d'erreur d'un rayon. On construit donc
// ici un pied fixe dédié, dont le clic vise directement la bonne cible,
// au lieu de dépendre d'un état pas encore à jour.
function _comprendreLeCadreAfficherTransitoire(corpsHTML, onRetour, ecranPrecedent) {
  var piedFixe = (typeof barreNavigation === 'function')
    ? '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, {
        onclickPrecedent: "_comprendreLeCadreEtat.ecran='" + ecranPrecedent + "';pageComprendreLeCadre();"
      }) + '</div>'
    : '';
  app.innerHTML = '<div class="page-catalogue-contenu">' + _comprendreLeCadreRenduEnTete() + corpsHTML + '</div>' + piedFixe;
  _comprendreLeCadreBrancherRetour(onRetour);
  var btnRevoir = document.getElementById('btnComprendreLeCadreRevoirIntro');
  if (btnRevoir) { btnRevoir.addEventListener('click', _comprendreLeCadreRevoirPresentation); }
}

// "Près de chez moi" est le SEUL écran du module qui dépend vraiment du
// département (les fiches, elles, restent nationales) : c'est ici, et
// seulement ici, qu'on le demande si inconnu (retour Denis, 2026-09-05)
// - jamais un gel de tout le module, qui pénaliserait inutilement la
// lecture des fiches nationales. Même patron que ouvrirRenvoiAnnuaire()
// (js/app.js) : demanderDepartementSiInconnu() ne fait rien si déjà
// connu, sinon ouvre la fenêtre canonique et n'appelle la suite qu'une
// fois choisi.
function _comprendreLeCadreOuvrirStructures(id) {
  var onRetourStructures = function () { _comprendreLeCadreEtat.ecran = 'rayon'; pageComprendreLeCadre(); };
  function ouvrir() {
    _comprendreLeCadreAfficherTransitoire(
      _comprendreLeCadreRenduBoutonRetour('Retour au rayon') + '<p class="text-muted">Chargement...</p>', onRetourStructures, 'rayon');
    _comprendreLeCadreChargerStructuresRayon(id, function (structures) {
      _comprendreLeCadreEtat.ecran = 'structures';
      _comprendreLeCadreEtat.structures = structures;
      pageComprendreLeCadre();
    }, function () {
      _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduErreurChargement('Retour au rayon'), onRetourStructures, 'rayon');
    });
  }
  if (typeof demanderDepartementSiInconnu === 'function') { demanderDepartementSiInconnu(ouvrir); } else { ouvrir(); }
}

// Ouvre un rayon : affiche un état de chargement immédiat (jamais un
// écran figé pendant le fetch), puis bascule vers la liste de ses
// fiches une fois chargées, ou vers un écran d'erreur simple en cas
// d'échec réseau - jamais une exception qui remonte jusqu'à la console
// sans explication côté personne.
function _comprendreLeCadreOuvrirRayon(id) {
  if (typeof trackEvenement === 'function') { trackEvenement('comprendre_le_cadre_rayon_ouvert', { rayon: id }); }
  var onRetourRayon = function () { _comprendreLeCadreEtat.ecran = 'accueil'; pageComprendreLeCadre(); };
  _comprendreLeCadreAfficherTransitoire(
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') + '<p class="text-muted">Chargement...</p>', onRetourRayon, 'accueil');
  _comprendreLeCadreChargerRayon(id, function (fiches) {
    _comprendreLeCadreEtat.ecran = 'rayon';
    _comprendreLeCadreEtat.rayon = id;
    _comprendreLeCadreEtat.fiches = fiches;
    pageComprendreLeCadre();
  }, function () {
    _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduErreurChargement(), onRetourRayon, 'accueil');
  });
}

// TACHE (liens bidirectionnels, item 14 de TACHES_VALIDEES.md, decide par
// Denis le 2026-09-13) : point d'entree public pour arriver directement
// sur UNE fiche depuis un autre module (Lexique -> Cadre), sans passer
// par l'ecran "tous les rayons". Meme chargement paresseux que
// _comprendreLeCadreOuvrirRayon() (un seul rayon charge, pas les 17) ;
// le "Retour" interne de la fiche ramene ensuite normalement a la liste
// du rayon (_comprendreLeCadreAllerVersPrecedent, cas 'fiche' -> 'rayon'),
// le bouton "Revenir a..." (definirRetourModuleExterne) reste le chemin
// pour repartir vers le module d'origine. Meme signature que
// lexiqueOuvrirFiche() (modules/lexique/index.js).
function comprendreLeCadreOuvrirFiche(rayon, ficheId, provenanceLabel, provenanceRoute, provenanceRetour, depuisAides, chemin) {
  // Ouverte depuis « Les aides » (consignes 960 et 965) : on ne lit QUE cette fiche (3 fichiers au lieu d'une soixantaine) et l'écran de « Comprendre le cadre » n'est jamais dessiné avant elle.
  if (depuisAides) { _comprendreLeCadreOuvrirFicheDepuisAides(rayon, ficheId); return; }
  naviguerVers('comprendre-le-cadre');
  if (typeof historiqueInterneRemplacerProchain === 'function') { historiqueInterneRemplacerProchain(); }
  var onRetourRayon = function () { _comprendreLeCadreEtat.ecran = 'accueil'; pageComprendreLeCadre(); };
  _comprendreLeCadreAfficherTransitoire(
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') + '<p class="text-muted">Chargement...</p>', onRetourRayon, 'accueil');
  _comprendreLeCadreChargerRayon(rayon, function (fiches) {
    _comprendreLeCadreEtat.ecran = 'fiche';
    _comprendreLeCadreEtat.rayon = rayon;
    _comprendreLeCadreEtat.fiches = fiches;
    _comprendreLeCadreEtat.ficheId = ficheId;
    _comprendreLeCadreEtat.pile = chemin || [];
    _comprendreLeCadreEtat.depuisAides = false;
    pageComprendreLeCadre();
    if (provenanceLabel && typeof definirRetourModuleExterne === 'function') {
      definirRetourModuleExterne(provenanceLabel, provenanceRetour, provenanceRoute, 'comprendre-le-cadre');
    }
  }, function () {
    _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduErreurChargement(), onRetourRayon, 'accueil');
  });
}

// Attente d'une fiche ouverte depuis « Les aides » : écran neutre, sans l'interface de « Comprendre le cadre » (consigne 960).
var _comprendreLeCadreJetonAides = 0;
function _comprendreLeCadreOuvrirFicheDepuisAides(rayon, ficheId, chemin) {
  var jeton = ++_comprendreLeCadreJetonAides;
  // L'attente (« Retour aux aides » + « Chargement... ») s'affiche tout de suite, sans changer de page : si la personne revient, l'ouverture est annulée.
  _comprendreLeCadreAfficherAttenteAides(function () { _comprendreLeCadreJetonAides++; });
  _comprendreLeCadreChargerUneFiche(rayon, ficheId, function (fiche) {
    if (jeton !== _comprendreLeCadreJetonAides) { return; }
    _comprendreLeCadreEtat.ecran = 'fiche';
    _comprendreLeCadreEtat.rayon = rayon;
    _comprendreLeCadreEtat.fiches = _comprendreLeCadreCache[rayon] || [fiche];
    _comprendreLeCadreEtat.ficheId = ficheId;
    _comprendreLeCadreEtat.pile = chemin || [];
    _comprendreLeCadreEtat.depuisAides = true;   // « Retour » ramène à la page « Les aides »
    naviguerVers('comprendre-le-cadre');   // un seul dessin : la fiche
  }, function () {
    if (jeton !== _comprendreLeCadreJetonAides) { return; }
    naviguerVers('comprendre-le-cadre');
    _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduErreurChargement(), function () { _comprendreLeCadreEtat.ecran = 'accueil'; pageComprendreLeCadre(); }, 'accueil');
  });
}
function comprendreLeCadrePrechargerFiche(rayon, ficheId) {
  if (!rayon || !ficheId) { return; }
  _comprendreLeCadreChargerUneFiche(rayon, ficheId, function () {}, function () {});
}
function _comprendreLeCadreAfficherAttenteAides(onRetour) {
  var piedFixe = (typeof barreNavigation === 'function')
    ? '<div class="barre-navigation-fixe">' + barreNavigation('cv', null, null, { onclickPrecedent: "naviguerVers('les-aides')" }) + '</div>'
    : '';
  app.innerHTML = '<div class="page-catalogue-contenu">' + _comprendreLeCadreRenduBoutonRetour('Retour aux aides') + '<p class="text-muted" role="status">Chargement...</p></div>' + piedFixe;
  _comprendreLeCadreBrancherRetour(function () { if (onRetour) { onRetour(); } naviguerVers('les-aides'); });
}
// Chargement à l'avance des fiches d'un rayon (cache) : appelé quand le pointeur ou le clavier arrive sur une carte de « Les aides », pour que la fiche s'ouvre sans attente.

// Point d'entrée public pour arriver directement sur la liste des fiches d'UN rayon depuis un autre module (Qui fait quoi -> Cadre), avec le bouton
// « Revenir à ... » (definirRetourModuleExterne). Même patron que comprendreLeCadreOuvrirFiche().
function comprendreLeCadreOuvrirRayonDepuis(rayon, provenanceLabel, provenanceRoute, provenanceRetour) {
  naviguerVers('comprendre-le-cadre');
  if (typeof historiqueInterneRemplacerProchain === 'function') { historiqueInterneRemplacerProchain(); }
  var onRetourRayon = function () { _comprendreLeCadreEtat.ecran = 'accueil'; pageComprendreLeCadre(); };
  _comprendreLeCadreAfficherTransitoire(
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') + '<p class="text-muted">Chargement...</p>', onRetourRayon, 'accueil');
  _comprendreLeCadreChargerRayon(rayon, function (fiches) {
    _comprendreLeCadreEtat.ecran = 'rayon';
    _comprendreLeCadreEtat.rayon = rayon;
    _comprendreLeCadreEtat.fiches = fiches;
    pageComprendreLeCadre();
    if (provenanceLabel && typeof definirRetourModuleExterne === 'function') {
      definirRetourModuleExterne(provenanceLabel, provenanceRetour, provenanceRoute, 'comprendre-le-cadre');
    }
  }, function () {
    _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduErreurChargement(), onRetourRayon, 'accueil');
  });
}

// Bascule le trimestre affiché sans nouveau fetch (tous les digests
// candidats sont déjà en mémoire, _comprendreLeCadreEtat.digests) - même
// principe que _comprendreLeCadreOrienteurMettreAJour(), un ré-rendu
// complet de l'écran plutôt qu'une mise à jour ciblée, ce qui reste bon
// marché pour un contenu de cette taille.
function _comprendreLeCadreBrancherDigest() {
  // « Tout déplier / Tout replier » : ouvre ou ferme tous les domaines.
  var btnTout = document.querySelector('[data-comprendre-le-cadre-digest-tout]');
  if (btnTout) {
    btnTout.addEventListener('click', function () {
      var ouvrir = this.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll('.comprendre-le-cadre-digest-panneau, .comprendre-le-cadre-chg').forEach(function (p) { p.open = ouvrir; });
      this.setAttribute('aria-pressed', ouvrir ? 'true' : 'false');
      this.innerHTML = ouvrir ? '<i class="bi bi-arrows-collapse"></i> Tout replier' : '<i class="bi bi-arrows-expand"></i> Tout déplier';
    });
  }
  // Onglets « Récemment » / « Par trimestre » et choix du trimestre : tout est déjà en mémoire, on redessine l'écran.
  document.querySelectorAll('[data-comprendre-le-cadre-digest-vue]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreEtat.digestVue = this.dataset.comprendreLeCadreDigestVue === 'trimestre' ? 'trimestre' : 'recent';
      pageComprendreLeCadre();
      window.scrollTo(0, 0);
    });
  });
  document.querySelectorAll('[data-comprendre-le-cadre-fiche-recente]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      comprendreLeCadreOuvrirFiche(this.dataset.comprendreLeCadreFicheRecenteRayon, this.dataset.comprendreLeCadreFicheRecente);
    });
  });
  document.querySelectorAll('[data-comprendre-le-cadre-digest-trimestre]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      _comprendreLeCadreEtat.digestVue = 'trimestre';
      _comprendreLeCadreEtat.digestTrimestre = this.dataset.comprendreLeCadreDigestTrimestre;
      pageComprendreLeCadre();
    });
  });
}

// Ouvre un outil « digest » (Balayage ou Chiffres, étape 6) : `dossier`
// est à la fois le sous-dossier de contenu et la valeur d'écran (voir
// COMPRENDRE_LE_CADRE_OUTILS) - même état de chargement immédiat et même
// tolérance à l'échec que _comprendreLeCadreOuvrirRayon(), mais un
// message différent quand la vraie raison est « rien publié pour
// l'instant » plutôt qu'un incident réseau (voir
// _comprendreLeCadreRenduDigestAbsent()).
function _comprendreLeCadreOuvrirDigest(dossier) {
  var onRetourDigest = function () { _comprendreLeCadreEtat.ecran = 'accueil'; pageComprendreLeCadre(); };
  if (_comprendreLeCadreDigestAccueilEtat === 'ok' && _comprendreLeCadreDigestAccueil) {
    // Déjà lu pour la carte de l'accueil : pas de nouvelle lecture.
    _comprendreLeCadreEtat.ecran = dossier;
    _comprendreLeCadreEtat.digests = _comprendreLeCadreDigestAccueil;
    _comprendreLeCadreEtat.digestVue = 'recent';
    _comprendreLeCadreEtat.digestTrimestre = null;
    _comprendreLeCadreChargerFichesRecentes(function () { pageComprendreLeCadre(); });
    return;
  }
  _comprendreLeCadreAfficherTransitoire(
    _comprendreLeCadreRenduBoutonRetour('Tous les rayons') + '<p class="text-muted">Chargement...</p>', onRetourDigest, 'accueil');
  _comprendreLeCadreChargerDigests(dossier, function (digests) {
    _comprendreLeCadreEtat.ecran = dossier;
    _comprendreLeCadreEtat.digests = digests;
    _comprendreLeCadreEtat.digestVue = 'recent';
    _comprendreLeCadreEtat.digestTrimestre = null;
    _comprendreLeCadreChargerFichesRecentes(function () { pageComprendreLeCadre(); });
  }, function () {
    _comprendreLeCadreAfficherTransitoire(_comprendreLeCadreRenduDigestAbsent(), onRetourDigest, 'accueil');
  });
}

// ============================================================
// FAÇADE
// ============================================================

// Point d'entrée unique, appelé par la table `routes` de js/app.js sur
// la clé 'comprendre-le-cadre' (voir ARCHITECTURE_TECHNIQUE.md, "Points
// de contact"). Dessine l'écran courant selon l'état interne de
// navigation - jamais une route par écran (même patron que
// pageComparerPistes()).
function pageComprendreLeCadre() {
  // De retour dans le module : le détour vers la présentation, s'il y en
  // avait un, est terminé.
  _comprendreLeCadreDetourPresentation = false;
  _comprendreLeCadreInscrireHistorique();
  // Une recherche effacée (« Nouvelle recherche ») puis la flèche « Précédent » : on repart de la page de recherche.
  if (!_comprendreLeCadreRecherche && String(_comprendreLeCadreEtat.ecran).indexOf('recherche-') === 0) { _comprendreLeCadreEtat.ecran = 'orienteur'; }
  var corpsHTML, brancherCorps, evenement, evenementDonnees;
  var outilCourant = COMPRENDRE_LE_CADRE_OUTILS.filter(function (o) { return o.dossier === _comprendreLeCadreEtat.ecran; })[0];

  if (_comprendreLeCadreEtat.ecran === 'rayon') {
    corpsHTML = _comprendreLeCadreRenduListeFiches(_comprendreLeCadreEtat.rayon, _comprendreLeCadreEtat.fiches);
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherListeFiches();
    };
    evenement = 'comprendre_le_cadre_rayon_affiche'; evenementDonnees = { rayon: _comprendreLeCadreEtat.rayon };
  } else if (_comprendreLeCadreEtat.ecran === 'fiche') {
    var fiche = (_comprendreLeCadreEtat.fiches || []).filter(function (f) { return f.id === _comprendreLeCadreEtat.ficheId; })[0];
    if (!fiche) { _comprendreLeCadreEtat.ecran = 'rayon'; pageComprendreLeCadre(); return; }
    corpsHTML = _comprendreLeCadreRenduFiche(fiche);
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      // Les renvois vers le Lexique (voir_aussi_lexique) passent par « Mots de cette page expliqués dans le Lexique », en bas de la page (retour Denis 2026-12-16).
      // TACHE (extension Comprendre les chiffres, 2026-09-12) : meme
      // principe que le lien Lexique ci-dessus, mais vers l'accueil de
      // Comprendre les chiffres (pas de fiche individuelle adressable
      // dans ce module).
      if (_comprendreLeCadreEstFicheAide(fiche.corps)) { _comprendreLeCadreCompleterOuDemander(fiche); }
      var btnVoirAussiChiffres = document.querySelector('[data-voir-aussi-chiffres]');
      if (btnVoirAussiChiffres) {
        btnVoirAussiChiffres.addEventListener('click', function () {
          var ecranActuel = _comprendreLeCadreEtat.ecran;
          var ficheActuelle = _comprendreLeCadreEtat.ficheId;
          if (typeof definirRetourModuleExterne === 'function') {
            definirRetourModuleExterne('Comprendre le cadre', function () {
              _comprendreLeCadreEtat.ecran = ecranActuel;
              _comprendreLeCadreEtat.ficheId = ficheActuelle;
              naviguerVers('comprendre-le-cadre');
            }, 'comprendre-le-cadre', 'comprendre-les-chiffres');
          }
          naviguerVers('comprendre-les-chiffres');
        });
      }
    };
    evenement = 'comprendre_le_cadre_fiche_affichee'; evenementDonnees = { fiche: fiche.id };
  } else if (_comprendreLeCadreEtat.ecran === 'orienteur') {
    corpsHTML = _comprendreLeCadreRenduOrienteur();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherOrienteur();
    };
    evenement = 'comprendre_le_cadre_orienteur_affiche';
  } else if (_comprendreLeCadreEtat.ecran === 'recherche-prompt1') {
    corpsHTML = _comprendreLeCadreRenduRecherchePrompt1();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherRecherchePrompt1();
    };
    evenement = 'comprendre_le_cadre_recherche_prompt1_affiche';
  } else if (_comprendreLeCadreEtat.ecran === 'recherche-sujets') {
    corpsHTML = _comprendreLeCadreRenduRechercheSujets();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherRechercheSujets();
    };
    evenement = 'comprendre_le_cadre_recherche_sujets_affiche';
    evenementDonnees = { sujets: (_comprendreLeCadreRecherche && _comprendreLeCadreRecherche.sujets.length) || 0 };
  } else if (_comprendreLeCadreEtat.ecran === 'recherche-questions') {
    corpsHTML = _comprendreLeCadreRenduRechercheQuestions();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherRechercheQuestions();
    };
    evenement = 'comprendre_le_cadre_recherche_questions_affiche';
  } else if (_comprendreLeCadreEtat.ecran === 'recherche-prompt2') {
    corpsHTML = _comprendreLeCadreRenduRecherchePrompt2();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherRecherchePrompt2();
    };
    evenement = 'comprendre_le_cadre_recherche_prompt2_texte_affiche';
  } else if (_comprendreLeCadreEtat.ecran === 'recherche-resultat') {
    corpsHTML = _comprendreLeCadreRenduRechercheResultat();
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherRechercheResultat();
    };
    evenement = 'comprendre_le_cadre_recherche_resultat_vu';
  } else if (_comprendreLeCadreEtat.ecran === 'structures') {
    corpsHTML = _comprendreLeCadreRenduStructures(_comprendreLeCadreEtat.rayon, _comprendreLeCadreEtat.structures);
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      var lienAnnuaire = document.querySelector('[data-comprendre-le-cadre-annuaire]');
      if (lienAnnuaire && typeof ouvrirRenvoiAnnuaire === 'function') {
        lienAnnuaire.addEventListener('click', function (e) { e.preventDefault(); ouvrirRenvoiAnnuaire(); });
      }
      var versMonTerritoire = document.querySelector('[data-comprendre-le-cadre-mon-territoire]');
      if (versMonTerritoire && typeof monTerritoireOuvrirDepuisCadre === 'function') {
        versMonTerritoire.addEventListener('click', function () { monTerritoireOuvrirDepuisCadre(_comprendreLeCadreEtat.rayon); });
      }
    };
    evenement = 'comprendre_le_cadre_structures_affichees'; evenementDonnees = { rayon: _comprendreLeCadreEtat.rayon };
  } else if (_comprendreLeCadreEtat.ecran === 'delais' || _comprendreLeCadreEtat.ecran === 'arnaques') {
    var pnrr = COMPRENDRE_LE_CADRE_POUR_NE_RIEN_RATER.filter(function (x) { return x.ecran === _comprendreLeCadreEtat.ecran; })[0];
    if (_comprendreLeCadrePnrrEtat !== 'ok') {
      // Reprise directe sur cet écran (historique du navigateur) : les fichiers ne sont pas encore lus.
      var ecranAttendu = _comprendreLeCadreEtat.ecran;
      corpsHTML = _comprendreLeCadreRenduBoutonRetour('Tous les rayons') + '<p class="text-muted">Chargement...</p>';
      brancherCorps = function () {
        _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
        _comprendreLeCadreChargerPourNeRienRater(function () { if (_comprendreLeCadreEtat.ecran === ecranAttendu) { pageComprendreLeCadre(); } });
      };
    } else if (_comprendreLeCadreEtat.ecran === 'delais') {
      corpsHTML = _comprendreLeCadreRenduDelais(pnrr);
      brancherCorps = _comprendreLeCadreBrancherDelais;
    } else {
      corpsHTML = _comprendreLeCadreRenduArnaques(pnrr);
      brancherCorps = _comprendreLeCadreBrancherArnaques;
    }
    evenement = 'comprendre_le_cadre_' + _comprendreLeCadreEtat.ecran + '_affiche';
  } else if (outilCourant) {
    corpsHTML = '<div id="comprendreLeCadreDigestZone">' + _comprendreLeCadreRenduDigest(outilCourant, _comprendreLeCadreEtat.digests, _comprendreLeCadreEtat.digestVue, _comprendreLeCadreEtat.digestTrimestre) + '</div>';
    brancherCorps = function () {
      _comprendreLeCadreBrancherRetour(_comprendreLeCadreAllerVersPrecedent);
      _comprendreLeCadreBrancherDigest();
      comprendreLeCadreBrancherElements(document.getElementById('comprendreLeCadreDigestZone'), { label: 'Ce qui a changé', route: 'comprendre-le-cadre', retour: function () {
        _comprendreLeCadreEtat.ecran = outilCourant.dossier;
        naviguerVers('comprendre-le-cadre');
      } });
    };
    evenement = 'comprendre_le_cadre_digest_affiche'; evenementDonnees = { outil: outilCourant.dossier };
  } else if (!_comprendreLeCadreTerritoireConnu()) {
    // Porte : aucun territoire connu -> on ne rend PAS l'accueil, mais
    // l'écran de choix bloquant (décision Denis 2026-09-05).
    corpsHTML = _comprendreLeCadreRenduChoixTerritoire();
    brancherCorps = _comprendreLeCadreBrancherChoixTerritoire;
    evenement = 'comprendre_le_cadre_territoire_demande';
  } else {
    if (_comprendreLeCadreAccueilExtraEtat === 'inactif') { _comprendreLeCadreChargerAccueilExtra(); }
    _comprendreLeCadreChargerDigestAccueil();
    _comprendreLeCadreChargerPourNeRienRaterAccueil();
    corpsHTML = _comprendreLeCadreRenduAccueil();
    brancherCorps = _comprendreLeCadreBrancherAccueil;
    evenement = 'comprendre_le_cadre_accueil_affiche';
  }

  // En-tête (bouton « Revoir la présentation » + fil d'Ariane) et pied
  // (barre-navigation-fixe, « Retour » vers la présentation) communs à
  // tous les écrans - jamais recopiés dans chaque _comprendreLeCadreRendu*(),
  // un seul endroit à faire évoluer. Le corps est enveloppé dans
  // .page-catalogue-contenu (css/style.css) : c'est lui qui réserve le
  // padding-bas pour que la barre fixe ne recouvre jamais les dernières
  // cartes (retour Denis 2026-09-05) - même enveloppe que Carnet/Lexique.
  app.innerHTML = '<div class="page-catalogue-contenu">' + _comprendreLeCadreRenduEnTete() + corpsHTML + '</div>' + _comprendreLeCadreRenduPiedFixe();
  _comprendreLeCadreSynchroniserHistorique();
  brancherCorps();
  var btnRevoir = document.getElementById('btnComprendreLeCadreRevoirIntro');
  if (btnRevoir) { btnRevoir.addEventListener('click', _comprendreLeCadreRevoirPresentation); }
  if (typeof trackEvenement === 'function') { trackEvenement(evenement, evenementDonnees); }
}

// Vrai dès qu'un territoire est enregistré quelque part dans
// l'application (pas seulement via ce module) : la brique partagée
// departementRessourcesMemorise() (js/app.js).
function _comprendreLeCadreTerritoireConnu() {
  return typeof departementRessourcesMemorise === 'function' && !!departementRessourcesMemorise();
}

function _comprendreLeCadreBrancherChoixTerritoire() {
  if (typeof demanderDepartementSiInconnu !== 'function') { return; }
  var declencher = function () {
    demanderDepartementSiInconnu(function () { pageComprendreLeCadre(); });
  };
  var btn = document.querySelector('[data-comprendre-le-cadre-choisir-territoire]');
  if (btn) { btn.addEventListener('click', declencher); }
  // L'aperçu verrouillé sous l'encart : un clic ou une touche Entrée /
  // Espace n'importe où dedans rouvre la fenêtre de choix du territoire
  // (décision Denis 2026-09-09 : "dès que je l'ai choisi, tout ça se
  // débloque"). Le contenu interne est `inert`, donc c'est bien le
  // conteneur qui reçoit l'événement.
  var apercu = document.querySelector('[data-comprendre-le-cadre-apercu]');
  if (apercu) {
    apercu.addEventListener('click', declencher);
    apercu.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        declencher();
      }
    });
  }
}

// Aucune autre fonction publique tant qu'aucun appelant réel n'existe,
// même règle que Carnet, Repères et Regard extérieur.
window.pageComprendreLeCadre = pageComprendreLeCadre;
// Utilisés par la page « Nouveautés » (modules/nouveautes/index.js).
window.comprendreLeCadreLireRecent = comprendreLeCadreLireRecent;
window.comprendreLeCadreLireElements = comprendreLeCadreLireElements;
window.comprendreLeCadreInfosRayon = comprendreLeCadreInfosRayon;
window.comprendreLeCadreIdsRayons = comprendreLeCadreIdsRayons;
window.comprendreLeCadreRenduElement = comprendreLeCadreRenduElement;
window.comprendreLeCadreRenduLegende = _comprendreLeCadreRenduLegende;
window.comprendreLeCadreAujourdhui = comprendreLeCadreAujourdhui;
window.comprendreLeCadreBoutonReplierHtml = comprendreLeCadreBoutonReplierHtml;
window.comprendreLeCadreBrancherReplier = comprendreLeCadreBrancherReplier;
window.comprendreLeCadreEncartSource = comprendreLeCadreEncartSource;
window.comprendreLeCadreRenduRecent = comprendreLeCadreRenduRecent;
window.comprendreLeCadreBrancherRecent = comprendreLeCadreBrancherRecent;
window.comprendreLeCadreBrancherElements = comprendreLeCadreBrancherElements;
window.comprendreLeCadreRenduBoutonSignaler = comprendreLeCadreRenduBoutonSignaler;
window.comprendreLeCadreOuvrirAccueil = comprendreLeCadreOuvrirAccueil;

// Export CommonJS protege -- tests/comprendreLeCadreLogique.test.js (Node),
// aucun effet sur le chargement navigateur classique (balise <script>,
// ou `module` n'est jamais defini).
if (typeof module !== 'undefined') {
  module.exports = {
    _comprendreLeCadreSocleRecherche: _comprendreLeCadreSocleRecherche,
    _comprendreLeCadreEstFicheAide: _comprendreLeCadreEstFicheAide,
    _comprendreLeCadreRenduBlocsAide: _comprendreLeCadreRenduBlocsAide,
    _comprendreLeCadreRenduVerifierAdresse: _comprendreLeCadreRenduVerifierAdresse,
    _comprendreLeCadreClicVerifierAdresse: _comprendreLeCadreClicVerifierAdresse,
    _comprendreLeCadreRenduQuestionAide: _comprendreLeCadreRenduQuestionAide,
    _comprendreLeCadreParserFiche: _comprendreLeCadreParserFiche,
    _comprendreLeCadreParserDigest: _comprendreLeCadreParserDigest,
    _comprendreLeCadreDateChangement: _comprendreLeCadreDateChangement,
    _comprendreLeCadreDatesEnChiffres: _comprendreLeCadreDatesEnChiffres,
    _comprendreLeCadreDatesDuType: _comprendreLeCadreDatesDuType,
    _comprendreLeCadreRenduLegende: _comprendreLeCadreRenduLegende,
    _comprendreLeCadreTitreSource: _comprendreLeCadreTitreSource,
    _comprendreLeCadreAplatirChangements: _comprendreLeCadreAplatirChangements,
    _comprendreLeCadreFicheLiee: _comprendreLeCadreFicheLiee,
    _comprendreLeCadreDetailsDuChangement: _comprendreLeCadreDetailsDuChangement,
    _comprendreLeCadreRenduDetail: _comprendreLeCadreRenduDetail,
    _comprendreLeCadreRenduCarteChangement: _comprendreLeCadreRenduCarteChangement, _comprendreLeCadreRenduChangementsParDomaine: _comprendreLeCadreRenduChangementsParDomaine,
    _comprendreLeCadreFichesRecentesVue: _comprendreLeCadreFichesRecentesVue,
    _comprendreLeCadreDateMoinsJours: _comprendreLeCadreDateMoinsJours,
    _comprendreLeCadreEstNouveau: _comprendreLeCadreEstNouveau, _comprendreLeCadreAttendDate: _comprendreLeCadreAttendDate,
    _comprendreLeCadreVueRecente: _comprendreLeCadreVueRecente,
    _comprendreLeCadreTrimestres: _comprendreLeCadreTrimestres,
    _comprendreLeCadreMoisRecents: _comprendreLeCadreMoisRecents,
    _comprendreLeCadreDerniereMiseAJour: _comprendreLeCadreDerniereMiseAJour,
    _comprendreLeCadreParserLiensVerifies: _comprendreLeCadreParserLiensVerifies,
    _comprendreLeCadreParserLigneStructure: _comprendreLeCadreParserLigneStructure,
    _comprendreLeCadreDateFr: _comprendreLeCadreDateFr,
    _comprendreLeCadreFichePerimee: _comprendreLeCadreFichePerimee,
    _comprendreLeCadreCiteDesChiffres: _comprendreLeCadreCiteDesChiffres,
    COMPRENDRE_LE_CADRE_MOTIF_CHIFFRES: COMPRENDRE_LE_CADRE_MOTIF_CHIFFRES,
    _comprendreLeCadreCorpsAffiche: _comprendreLeCadreCorpsAffiche,
    _comprendreLeCadreAvertissementPerime: _comprendreLeCadreAvertissementPerime,
    COMPRENDRE_LE_CADRE_PHRASE_COMMUNE_PERIMEE: COMPRENDRE_LE_CADRE_PHRASE_COMMUNE_PERIMEE,
    _comprendreLeCadreAgeEnMois: _comprendreLeCadreAgeEnMois,
    _comprendreLeCadreGrouperDelais: _comprendreLeCadreGrouperDelais,
    _comprendreLeCadreParserArnaques: _comprendreLeCadreParserArnaques,
    _comprendreLeCadreArnaquesAffichables: _comprendreLeCadreArnaquesAffichables,
    _comprendreLeCadreRenduListeArnaques: _comprendreLeCadreRenduListeArnaques,
    _comprendreLeCadreLireQuand: _comprendreLeCadreLireQuand,
    _comprendreLeCadreUrgence: _comprendreLeCadreUrgence,
    _comprendreLeCadreJoursRestants: _comprendreLeCadreJoursRestants,
    _comprendreLeCadreDatesAffichables: _comprendreLeCadreDatesAffichables,
    _comprendreLeCadreRenduFiche: _comprendreLeCadreRenduFiche,
    _comprendreLeCadreBandeauAbandon: _comprendreLeCadreBandeauAbandon,
    _comprendreLeCadreRenduResumeFiche: _comprendreLeCadreRenduResumeFiche,
    _comprendreLeCadreTexteCeQuiChange: _comprendreLeCadreTexteCeQuiChange,
    _comprendreLeCadreRenduCarteFiche: _comprendreLeCadreRenduCarteFiche
  };
}
