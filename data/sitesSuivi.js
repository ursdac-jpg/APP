// Où suivre ce qui se discute (consigne 853, 13/12/2026) : la liste montrée sous « En discussion » (page « Nouveautés », « Droits et règles »)
// et relue par la tournée de Claude. Chaque adresse a été ouverte le 13/12/2026 (ajouts : les 14, 16 et 22, 23 et 29/12/2026). La tournée les consulte toutes (consigne 869). Une seule source : ne pas recopier cette liste ailleurs.
var SITES_DE_SUIVI = [
  { groupe: 'Les textes officiels', aide: 'Pour savoir où en est un texte : c’est là que la décision se prend.', sites: [
    { nom: 'Assemblée nationale', url: 'https://www.assemblee-nationale.fr/dyn/17/dossiers', quoi: 'Les dossiers des lois en cours.' },
    { nom: 'Sénat', url: 'https://www.senat.fr/dossiers-legislatifs/index-general-projets-propositions-de-lois.html', quoi: 'Les projets et propositions de loi.' },
    { nom: 'Vie publique : les lois', url: 'https://www.vie-publique.fr/panorama-des-lois', quoi: 'Les lois expliquées, avec leur avancement.' },
    { nom: 'Vie publique : les consultations', url: 'https://www.vie-publique.fr/consultations', quoi: 'Les sujets sur lesquels le public peut donner son avis.' },
    { nom: 'Service-Public : actualités', url: 'https://www.service-public.gouv.fr/particuliers/actualites', quoi: 'Ce qui change une fois décidé.' },
    { nom: 'Info.gouv', url: 'https://www.info.gouv.fr/', quoi: 'Les annonces du gouvernement.' },
    { nom: 'Légifrance', url: 'https://www.legifrance.gouv.fr/', quoi: 'Les lois et les décrets publiés.' },
    { nom: 'Ministère du Travail', url: 'https://travail-emploi.gouv.fr/', quoi: 'Le travail, l’emploi et la formation.' },
    { nom: 'Pétitions de l’Assemblée nationale', url: 'https://petitions.assemblee-nationale.fr/', quoi: 'Signer une demande adressée aux députés.' },
    { nom: 'Pétitions du Sénat', url: 'https://petitions.senat.fr/', quoi: 'Signer une demande adressée aux sénateurs.' }
  ] },
  { groupe: 'La télévision et l’information publiques', sites: [
    { nom: 'Public Sénat', url: 'https://www.publicsenat.fr/', quoi: 'Les débats expliqués.' },
    { nom: 'LCP', url: 'https://lcp.fr/actualites', quoi: 'La chaîne de l’Assemblée nationale.' },
    { nom: 'franceinfo', url: 'https://www.franceinfo.fr/economie/', quoi: 'L’actualité de l’argent et des mesures.' }
  ] },
  { groupe: 'La défense des consommateurs et des familles', sites: [
    { nom: 'Institut national de la consommation', url: 'https://www.inc-conso.fr/', quoi: 'Vos droits de consommateur.' },
    { nom: '60 Millions de consommateurs', url: 'https://www.60millions-mag.com/', quoi: 'Prix, services, achats.' },
    { nom: 'Que Choisir', url: 'https://www.quechoisir.org/', quoi: 'Association de consommateurs.' },
    { nom: 'CLCV', url: 'https://www.clcv.org/', quoi: 'Association de consommateurs et de locataires.' },
    { nom: 'Unaf', url: 'https://www.unaf.fr/', quoi: 'Ce qui touche les familles.' },
    { nom: 'Caf : actualités', url: 'https://www.caf.fr/allocataires/actualites/actualites-nationales', quoi: 'Les prestations et les dates de paiement.' },
    { nom: 'ANIL', url: 'https://www.anil.org/', quoi: 'Le logement.' },
    { nom: 'Unédic', url: 'https://www.unedic.org/', quoi: 'L’assurance chômage.' }
  ] },
  { groupe: 'Des sites privés, utiles pour être prévenu', aide: 'Ils vont vite, et certains ont de la publicité : vérifiez avec un texte officiel.', sites: [
    { nom: 'MoneyVox', url: 'https://www.moneyvox.fr/', quoi: 'L’argent au quotidien.' },
    { nom: 'BFM : économie', url: 'https://www.bfmtv.com/economie/', quoi: 'L’actualité de l’argent, des entreprises et du logement.' },
    { nom: 'L’Express Éducation', url: 'https://lexpress-education.com/actualites/', quoi: 'La formation, les études et le compte formation.' },
    { nom: 'Tout sur mes finances', url: 'https://www.toutsurmesfinances.com/', quoi: 'Aides, impôts, épargne.' },
    { nom: 'NosParlementaires : le budget', url: 'https://nosparlementaires.fr/budget-2027', quoi: 'Suivi indépendant du budget, mesure par mesure.' }
  ] },
  { groupe: 'Les contrôles et les études', sites: [
    { nom: 'Cour des comptes', url: 'https://www.ccomptes.fr/fr/publications', quoi: 'Comment l’argent public est dépensé.' },
    { nom: 'Défenseur des droits', url: 'https://www.defenseurdesdroits.fr/', quoi: 'Les droits mal appliqués, les alertes.' },
    { nom: 'CNIL : vos informations personnelles', url: 'https://www.cnil.fr/fr/actualites', quoi: 'Fichiers, fuites de données et décisions prises par un logiciel.' },
    { nom: 'Dares', url: 'https://dares.travail-emploi.gouv.fr/', quoi: 'Les chiffres et études sur l’emploi.' },
    { nom: 'Drees', url: 'https://drees.solidarites-sante.gouv.fr/', quoi: 'Les chiffres sur la santé et les aides.' },
    { nom: 'Observatoire des inégalités', url: 'https://www.inegalites.fr/', quoi: 'Les écarts entre les personnes, expliqués.' },
    { nom: 'Conseil économique, social et environnemental', url: 'https://www.lecese.fr/', quoi: 'Les avis des associations, syndicats et employeurs.' }
  ] },
  { groupe: 'L’Europe', sites: [
    { nom: 'Toute l’Europe', url: 'https://www.touteleurope.eu/', quoi: 'Les règles européennes expliquées.' },
    { nom: 'Commission européenne en France', url: 'https://france.representation.ec.europa.eu/index_fr', quoi: 'Les annonces de l’Union européenne.' }
  ] },
  { groupe: 'Des journaux indépendants', aide: 'Certains défendent des idées, et certains articles sont réservés aux abonnés : comparez, et vérifiez avec un texte officiel.', sites: [
    { nom: 'Alternatives Économiques', url: 'https://www.alternatives-economiques.fr/', quoi: 'L’économie et le social.' },
    { nom: 'Basta!', url: 'https://basta.media/', quoi: 'Enquêtes sur le travail et la société.' },
    { nom: 'Projet Arcadie', url: 'https://projetarcadie.com/', quoi: 'Le travail du Parlement suivi de près, par une journaliste.' },
    { nom: 'Les Surligneurs', url: 'https://lessurligneurs.eu/', quoi: 'Vérifie si les annonces sont conformes au droit.' },
    { nom: 'Rue89 Bordeaux', url: 'https://rue89bordeaux.com/', quoi: 'L’actualité en Nouvelle-Aquitaine.' }
  ] },
  { groupe: 'La santé et les mutuelles', aide: 'Les associations et les fédérations donnent leur point de vue : vérifiez avec un texte officiel.', sites: [
    { nom: 'Ameli : actualités', url: 'https://www.ameli.fr/assure/actualites', quoi: 'Les annonces de l’Assurance maladie.' },
    { nom: 'France Assos Santé', url: 'https://france-assos-sante.org/actualites/', quoi: 'Les associations de patients.' },
    { nom: 'Mutualité Française', url: 'https://www.mutualite.fr/', quoi: 'La fédération des mutuelles.' }
  ] },
  { groupe: 'La formation et les jeunes', sites: [
    { nom: 'Cap Métiers Nouvelle-Aquitaine', url: 'https://pro.cap-metiers.fr/', quoi: 'La formation dans la région.' },
    { nom: 'Réseau des Carif-Oref', url: 'https://www.intercariforef.org/', quoi: 'L’information sur les formations, région par région.' },
    { nom: 'Jeunes.gouv', url: 'https://www.jeunes.gouv.fr/', quoi: 'Les annonces du gouvernement pour les jeunes.' },
    { nom: 'CIDJ', url: 'https://www.cidj.com/', quoi: 'Études, métiers et jobs pour les jeunes.' }
  ] },
  { groupe: 'Le handicap', aide: 'Les associations et les fédérations donnent leur point de vue : vérifiez avec un texte officiel.', sites: [
    { nom: 'APF France handicap', url: 'https://www.apf-francehandicap.org/actualites', quoi: 'L’actualité du handicap.' },
    { nom: 'Andicat', url: 'https://andicat.org/', quoi: 'Le travail protégé (ESAT).' }
  ] },
  { groupe: 'Le logement, la retraite et les étrangers', aide: 'Les associations et les fédérations donnent leur point de vue : vérifiez avec un texte officiel.', sites: [
    { nom: 'Fondation pour le Logement', url: 'https://www.fondationpourlelogement.fr/', quoi: 'Le mal-logement et les lois en débat.' },
    { nom: 'Agirc-Arrco', url: 'https://www.agirc-arrco.fr/', quoi: 'La retraite complémentaire.' },
    { nom: 'Gisti', url: 'https://www.gisti.org/', quoi: 'Les droits des personnes étrangères.' }
  ] },
  { groupe: 'Pour les professionnels de l’accompagnement', sites: [
    { nom: 'Localtis (Banque des Territoires)', url: 'https://www.banquedesterritoires.fr/edition-localtis', quoi: 'Ce qui change pour les territoires.' },
    { nom: 'ASH', url: 'https://www.ash.tm.fr/', quoi: 'L’actualité du travail social.' },
    { nom: 'Le Media Social', url: 'https://www.lemediasocial.fr/', quoi: 'Le secteur social et médico-social.' },
    { nom: 'Uniopss', url: 'https://www.uniopss.asso.fr/actualites', quoi: 'Les associations de solidarité.' },
    { nom: 'Fédération des acteurs de la solidarité', url: 'https://www.federationsolidarite.org/actualites/', quoi: 'L’insertion et l’hébergement.' },
    { nom: 'Union des Missions locales', url: 'https://www.unml.info/', quoi: 'Les jeunes et les Missions locales.' },
    { nom: 'Fédération des entreprises d’insertion', url: 'https://www.lesentreprisesdinsertion.org/', quoi: 'L’insertion par le travail.' }
  ] },
  { groupe: 'Près de chez vous', sites: [
    { nom: 'ICI Périgord', url: 'https://www.ici.fr/radio/perigord', quoi: 'La radio publique en Dordogne.' },
    { nom: 'Sud Ouest, Dordogne', url: 'https://www.sudouest.fr/dordogne/', quoi: 'Le journal local.' },
    { nom: 'Le Populaire du Centre', url: 'https://www.lepopulaire.fr/', quoi: 'Le journal en Haute-Vienne.' },
    { nom: 'Département de la Haute-Vienne', url: 'https://www.haute-vienne.fr/tous-les-actualites-et-evenements', quoi: 'Les nouvelles du Département.' },
    { nom: 'Haute-Vienne : les aides aux jeunes', url: 'https://www.haute-vienne.fr/nos-actions/jeunesse/besoin-dun-coup-de-pouce', quoi: 'Permis, BAFA, sport, coups de pouce.' },
    { nom: 'Département de la Dordogne', url: 'https://www.dordogne.fr/information-transversale/actualites', quoi: 'Les nouvelles du Département.' },
    { nom: 'Région Nouvelle-Aquitaine : le budget', url: 'https://www.nouvelle-aquitaine.fr/linstitution/le-budget', quoi: 'Ce que la Région finance cette année.' },
    { nom: 'Région : les aides pour les jeunes', url: 'https://jeunes.nouvelle-aquitaine.fr/formation/scolarite-et-quotidien-les-aides', quoi: 'Études, apprentissage, permis.' },
    { nom: 'Limoges Métropole', url: 'https://www.limoges-metropole.fr/informations-transversales/actualites', quoi: 'Les nouvelles de l’agglomération de Limoges.' },
    { nom: 'Bus de Limoges : titres et tarifs', url: 'https://www.stcl.fr/un-titre-pour-chacun-2/', quoi: 'Les prix et les gratuités.' }
  ] }
];
if (typeof module !== 'undefined') { module.exports = { SITES_DE_SUIVI: SITES_DE_SUIVI }; }
