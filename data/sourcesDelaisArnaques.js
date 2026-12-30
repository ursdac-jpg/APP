// Les sites officiels des « Alertes arnaques » et des « Délais à ne pas rater » (consigne 1128, 26/12/2026). UNE SEULE SOURCE, lue par :
//   - les deux pages (bloc « Où aller lire », en bas), dans « Comprendre le cadre » et dans « Nouveautés » ;
//   - l'outil de veille (cartes « Les arnaques » et « Les délais », via outils/base_fiches.js, écrit par scripts/genererBaseVeille.js) ;
//   - la tournée de Claude (points C.arnaques et C.delais : chaque page doit être lue).
// `quoi` : ce que la personne y trouve. `aussi: true` : suivi à la veille seulement, pas montré à l'écran.
// Adresses ouvertes le 26/12/2026. Ne pas recopier cette liste ailleurs.
var SITES_DELAIS_ARNAQUES = {
  arnaques: [
    { nom: 'Cybermalveillance.gouv.fr', url: 'https://www.cybermalveillance.gouv.fr/', quoi: 'Les pièges sur internet et au téléphone, et comment réagir.' },
    { nom: '17Cyber', url: 'https://17cyber.gouv.fr/', quoi: 'De l’aide en ligne si vous pensez être victime.' },
    { nom: 'Service-Public : arnaques sur internet', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/N31138', quoi: 'Vos recours : signaler, porter plainte.' },
    { nom: 'Ma Sécurité (ministère de l’Intérieur)', url: 'https://www.masecurite.interieur.gouv.fr/fr/actualites', quoi: 'Les conseils de la police et de la gendarmerie.' },
    { nom: 'SignalConso', url: 'https://signal.conso.gouv.fr/fr', quoi: 'Signaler un problème avec une entreprise ou un démarchage.' },
    { nom: 'France Travail : soyez vigilants', url: 'https://www.francetravail.fr/candidat/soyez-vigilants.html', quoi: 'Les fausses offres d’emploi et les faux messages.' },
    { nom: 'Ameli : messages et appels frauduleux', url: 'https://www.ameli.fr/assure/droits-demarches/principes/attention-courrier-appels-courriels-sms-frauduleux', quoi: 'Les faux messages au nom de l’Assurance maladie.' },
    { nom: 'Assurance Banque Épargne Info Service', url: 'https://www.abe-infoservice.fr/fr', quoi: 'Les faux placements et les faux crédits.' },
    { nom: 'Caf : actualités', url: 'https://www.caf.fr/allocataires/actualites/actualites-nationales', quoi: 'Pour vérifier qu’une aide annoncée existe.' },
    { nom: 'Gendarmerie nationale', url: 'https://www.gendarmerie.interieur.gouv.fr/', quoi: 'Les arnaques à domicile et sur la route.' },
    { nom: 'Répression des fraudes (DGCCRF)', url: 'https://www.economie.gouv.fr/dgccrf', quoi: 'Les abus des vendeurs et des dépanneurs.' },
    { nom: 'Banque de France', url: 'https://www.banque-france.fr/fr', quoi: 'Les arnaques autour de l’argent et de la location.' },
    { nom: 'Mon compte formation : les bons réflexes', url: 'https://www.moncompteformation.gouv.fr/espace-public/adoptez-les-bons-reflexes-face-aux-tentatives-de-fraudes', quoi: 'Les fraudes au compte formation.' },
    { nom: 'France compétences : votre diplôme est-il reconnu ?', url: 'https://www.francecompetences.fr/fiche/votre-futur-diplome-est-il-reconnu-par-letat-2/', quoi: 'Vérifier une école avant de payer.' },
    { nom: 'Cybermalveillance : flux des alertes', url: 'https://www.cybermalveillance.gouv.fr/feed/atom-flux-alertes', quoi: 'Les alertes dans l’ordre de parution.', aussi: true },
    { nom: 'Cybermalveillance : flux des actualités', url: 'https://www.cybermalveillance.gouv.fr/feed/atom-flux-actualites', quoi: 'Les articles dans l’ordre de parution.', aussi: true },
    { nom: 'Autorité des marchés financiers : listes noires', url: 'https://www.amf-france.org/fr/espace-epargnants/proteger-son-epargne/listes-noires-et-mises-en-garde', quoi: 'Les sites de placement à éviter.', aussi: true },
    { nom: 'CNIL : actualités', url: 'https://www.cnil.fr/fr/actualites', quoi: 'Les vols de données qui servent aux arnaques.', aussi: true },
    { nom: 'ANTAI', url: 'https://www.antai.gouv.fr/', quoi: 'Les faux messages d’amende.', aussi: true }
  ],
  // Sous « Chiffres : ce qui bouge » (page « Nouveautés »), demandé par Denis le 30/12/2026.
  chiffres: [
    { nom: 'Insee', url: 'https://www.insee.fr/fr/accueil', quoi: 'Les prix, l’emploi, les salaires et la population.' },
    { nom: 'Dares (ministère du Travail)', url: 'https://dares.travail-emploi.gouv.fr/', quoi: 'Le chômage, le Smic et le travail.' },
    { nom: 'France Travail : les données sur l’emploi', url: 'https://dataemploi.francetravail.fr/', quoi: 'Les métiers et les recrutements près de chez vous.' },
    { nom: 'France Travail : statistiques', url: 'https://www.francetravail.org/statistiques-analyses/', quoi: 'Les inscrits et les enquêtes sur les recrutements.' },
    { nom: 'Drees (santé et solidarités)', url: 'https://drees.solidarites-sante.gouv.fr/', quoi: 'La santé, le RSA et la prime d’activité.' },
    { nom: 'Caf : les données', url: 'https://data.caf.fr/', quoi: 'Les aides versées, commune par commune.' },
    { nom: 'Assurance maladie : les données', url: 'https://data.ameli.fr/', quoi: 'Les médecins et les soignants par département.' },
    { nom: 'ANIL (information sur le logement)', url: 'https://www.anil.org/', quoi: 'Les loyers et le logement.' },
    { nom: 'Commission de régulation de l’énergie', url: 'https://www.cre.fr/', quoi: 'Les prix de l’électricité et du gaz.' },
    { nom: 'Eurostat (Union européenne)', url: 'https://ec.europa.eu/eurostat/fr/', quoi: 'Comparer avec les autres pays d’Europe.' },
    { nom: 'data.gouv.fr', url: 'https://www.data.gouv.fr/', quoi: 'Les données publiques à télécharger.' }
  ],
  delais: [
    { nom: 'Service-Public : actualités', url: 'https://www.service-public.gouv.fr/particuliers/actualites', quoi: 'Les nouvelles règles et les nouvelles dates.' },
    { nom: 'Impôt : la déclaration de revenus', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F358', quoi: 'Comment et quand déclarer.' },
    { nom: 'France Travail : l’actualisation chaque mois', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1637', quoi: 'Les dates à respecter pour rester inscrit.' },
    { nom: 'Listes électorales : présidentielle 2027', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34240', quoi: 'Jusqu’à quand s’inscrire pour voter.' },
    { nom: 'Parcoursup : le calendrier', url: 'https://www.parcoursup.gouv.fr/calendrier', quoi: 'Les dates pour les études après le bac.' },
    { nom: 'Mon Master', url: 'https://www.monmaster.gouv.fr/', quoi: 'Les candidatures en master.' },
    { nom: 'Chèque énergie', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33667', quoi: 'Jusqu’à quand l’utiliser.' },
    { nom: 'ANTAI : les amendes', url: 'https://www.antai.gouv.fr/', quoi: 'Payer ou contester une amende.' },
    { nom: 'Caf : actualités', url: 'https://www.caf.fr/allocataires/actualites/actualites-nationales', quoi: 'Les démarches à faire avant une date.' },
    { nom: 'Info Retraite', url: 'https://www.info-retraite.fr/portail-info/home', quoi: 'Préparer sa demande de retraite.' },
    { nom: 'France Travail', url: 'https://www.francetravail.fr/accueil/', quoi: 'L’inscription, l’allocation et les aides.' },
    { nom: 'Code du travail numérique', url: 'https://code.travail.gouv.fr/', quoi: 'Vos droits au travail, expliqués.' },
    { nom: 'Ministère du Travail', url: 'https://travail-emploi.gouv.fr/', quoi: 'Contrat de travail, santé au travail, retraite.' },
    { nom: 'Unédic', url: 'https://www.unedic.org/', quoi: 'Les règles de l’assurance chômage.' },
    { nom: 'Légifrance (Journal officiel)', url: 'https://www.legifrance.gouv.fr/', quoi: 'Les textes de loi.' },
    { nom: 'Vie publique', url: 'https://www.vie-publique.fr/', quoi: 'Les nouvelles lois, expliquées.' },
    { nom: 'Service-Public Entreprendre', url: 'https://entreprendre.service-public.gouv.fr/', quoi: 'Créer ou arrêter son activité.' },
    { nom: 'Transitions Pro', url: 'https://www.transitionspro.fr/', quoi: 'Se former pour changer de métier.' },
    { nom: 'Banque de France', url: 'https://www.banque-france.fr/fr', quoi: 'Surendettement et droit au compte.' },
    { nom: 'Assurance Banque Épargne Info Service', url: 'https://www.abe-infoservice.fr/fr', quoi: 'Assurances, sinistres et crédits.' },
    { nom: 'Action Logement', url: 'https://www.actionlogement.fr/', quoi: 'Les aides pour se loger quand on travaille.' },
    { nom: 'Chèque énergie : le site officiel', url: 'https://chequeenergie.gouv.fr/', quoi: 'Vérifier ses droits et utiliser son chèque.' },
    { nom: 'Énergie-Info', url: 'https://www.energie-info.fr/', quoi: 'Factures d’électricité et de gaz.' },
    { nom: 'Sécurité routière', url: 'https://www.securite-routiere.gouv.fr/', quoi: 'Amendes et permis de conduire.' },
    { nom: 'Étrangers en France (ministère de l’Intérieur)', url: 'https://www.immigration.interieur.gouv.fr/', quoi: 'Visa et titre de séjour.' },
    { nom: 'Ministère des Solidarités', url: 'https://solidarites.gouv.fr/', quoi: 'Aides aux familles et aux métiers de l’aide à domicile.' },
    { nom: 'Ministère de l’Économie', url: 'https://www.economie.gouv.fr/', quoi: 'Titres-restaurant et droits des consommateurs.' },
    { nom: 'Département de la Haute-Vienne', url: 'https://www.haute-vienne.fr/accueil', quoi: 'Les aides du département.' },
    { nom: 'Ameli : actualités', url: 'https://www.ameli.fr/assure/actualites', quoi: 'Les délais de l’Assurance maladie.', aussi: true },
    { nom: 'Trêve hivernale (ministère de l’Écologie)', url: 'https://www.ecologie.gouv.fr/actualites/treve-hivernale-2026-quand-commence-t-elle-que-prevoit-loi', quoi: 'Les dates de la trêve.' },
    { nom: 'Impôts : calendrier fiscal', url: 'https://www.impots.gouv.fr/particulier/calendrier-fiscal', quoi: 'Les dates limites des impôts.', aussi: true }
  ]
};
if (typeof module !== 'undefined') { module.exports = { SITES_DELAIS_ARNAQUES: SITES_DELAIS_ARNAQUES }; }
