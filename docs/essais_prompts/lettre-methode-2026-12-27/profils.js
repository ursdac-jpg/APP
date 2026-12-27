// Compare la demande actuelle de la lettre rapide et la variante « réponses aux demandes de l'employeur » (27/12/2026).
// Personnes entièrement fictives. Charger ../commun.js puis ce fichier dans l'application, puis await ESSAIS_LETTRE_M.construire().
'use strict';
(function () {
  var exp = window.ESSAIS_exp;
  var CAS = {
    A: {
      dossier: { identite: { civilite: 'M.', prenom: 'Karim' }, objectif: 'offre', metierCible: 'Préparateur de commandes',
        offre: {}, rechercheCandidature: { entreprise: 'Lidl', texteOffre: 'Lidl recrute un préparateur de commandes (H/F) pour son entrepôt de Limoges. Missions : préparer les commandes à la voix, filmer les palettes, contrôler les références, respecter les règles de sécurité. CACES 1 exigé. CDD de 6 mois évolutif vers un CDI.' },
        experiences: [exp('Préparateur de commandes', 'Entrepôt Leclerc', 'Limoges', '2022', '2026', ['Préparation de commandes avec scanner', 'Filmage et étiquetage des palettes', 'Contrôle des colis avant expédition']), exp('Manutentionnaire', 'Intérim', '', '2020', '2021', ['Déchargement de camions', 'Rangement en réserve'])],
        formations: [{ niveau: 'CAP', intitule: 'Opérateur logistique', annee: '2019' }], certifications: ['CACES R489 catégorie 1 (2022)'], loisirs: ['Football en club', 'Bricolage'] },
      moment: ''
    },
    B: {
      dossier: { identite: { civilite: 'Mme', prenom: 'Nadia' }, objectif: 'offre', metierCible: 'Agent d’entretien',
        offre: {}, rechercheCandidature: { entreprise: 'Net Service', texteOffre: 'Net Service recherche un agent d’entretien (H/F) pour des bureaux à Tulle, le soir de 18 h à 21 h. Nettoyage des bureaux et des sanitaires, vidage des corbeilles, respect des consignes d’utilisation des produits. Travail en autonomie et discrétion attendus.' },
        experiences: [exp('Agente de service hôtelier', 'EHPAD Les Tilleuls', 'Tulle', '2019', '2024', ['Nettoyage des chambres', 'Service des repas', 'Aide au lever avec les aides-soignantes']), exp('Serveuse', 'Brasserie du Marché', 'Tulle', '2016', '2018', ['Service en salle', 'Encaissement'])],
        formations: [{ niveau: 'CAP', intitule: 'Cuisine', annee: '2015' }] },
      moment: 'un matin jai vu quun produit sur mon chariot netait pas celui pour les sols des chambres, je lai dit a ma responsable avant que quelqun lutilise'
    },
    C: {
      dossier: { identite: { civilite: '', prenom: 'Sacha' }, objectif: 'spontanee', metierCible: 'Employé de libre-service',
        spontanee: {}, rechercheCandidature: { entreprise: 'Intermarché d’Uzerche' },
        experiences: [exp('Vendeur en boulangerie', 'Boulangerie Faure', 'Uzerche', '2014', '2017', ['Vente au comptoir', 'Encaissement', 'Mise en place de la vitrine'])],
        formations: [], loisirs: ['Jardinage'], permis: { possede: true, categories: ['B'], vehicule: true } },
      moment: ''
    },
    D: {
      dossier: { identite: { civilite: 'Mme', prenom: 'Céline' }, objectif: 'offre', metierCible: 'Aide à domicile',
        offre: {}, rechercheCandidature: { entreprise: 'ADMR de Brive', texteOffre: 'L’ADMR de Brive recrute une aide à domicile (H/F) à temps partiel. Missions : aide à la toilette et au lever, préparation des repas, entretien du logement, courses. Permis B et véhicule indispensables. Patience, discrétion et ponctualité attendues. Formation interne proposée.' },
        experiences: [exp('Aide à domicile', 'Particuliers employeurs', 'Brive', '2020', '2026', ['Aide au lever et à la toilette', 'Préparation des repas selon les régimes', 'Courses et entretien du logement', 'Tenue du cahier de liaison pour la famille']), exp('Agente de service', 'Clinique Saint-Germain', 'Brive', '2017', '2020', ['Distribution des repas', 'Désinfection des chambres'])],
        formations: [{ niveau: 'Titre professionnel', intitule: 'Assistant de vie aux familles', annee: '2020' }], permis: { possede: true, categories: ['B'], vehicule: true } },
      moment: 'une dame que jaidais ne voulait plus manger. jai pris le temps de cuisiner avec elle une soupe comme sa mere la faisait, elle en a repris deux fois et sa fille ma remercie dans le cahier',
      mots: 'jaime quand les gens restent chez eux le plus longtemps possible'
    },
    E: {
      dossier: { identite: { civilite: 'M.', prenom: 'Bruno' }, objectif: 'offre', metierCible: 'Chauffeur-livreur',
        offre: {}, rechercheCandidature: { entreprise: 'Transports Valade', texteOffre: 'Transports Valade (Tulle) recherche un chauffeur-livreur (H/F) permis B pour des tournées en Corrèze : chargement du véhicule le matin, livraison chez les particuliers et les artisans, signature des bons, contact avec les clients. Première expérience de conduite souhaitée.' },
        experiences: [exp('Maçon', 'BTP Mons', 'Brive', '2008', '2024', ['Montage de murs', 'Conduite du camion benne jusqu’aux chantiers', 'Chargement et déchargement du matériel'])],
        formations: [{ niveau: 'CAP', intitule: 'Maçonnerie', annee: '2007' }], permis: { possede: true, categories: ['B'], vehicule: true }, loisirs: ['Pêche'] },
      moment: ''
    }
  };
  async function variante() {
    var t = await (await fetch('docs/essais_prompts/lettre-methode-2026-12-27/lettre-variante.md', { cache: 'no-store' })).text();
    var voix = await chargerFragmentVoixHumaine();
    return sansNotesDeVersion(t).trim().replace(/\{\{VOIX_HUMAINE\}\}/g, function () { return voix; });
  }
  async function construire() {
    var v = await variante(), messages = {}, profils = {};
    Object.keys(CAS).forEach(function (k) {
      window.ESSAIS_poser(CAS[k].dossier);
      var p = texteProfil('lettre'), m = sectionMomentRaconte(CAS[k].moment), mots = sectionTexteLibreLettreCo(CAS[k].mots || '');
      if (mots) { p += '\n\n' + mots; }
      if (m) { p += '\n\n' + m; }
      profils[k] = p; messages[k + '1'] = promptCache('lettre', p); messages[k + '2'] = v + '\n\n' + p;
    });
    window.ESSAIS_LETTRE_M.messages = messages; window.ESSAIS_LETTRE_M.profils = profils;
    return profils;
  }
  async function construire3(n) {
    n = n || 3;
    await construire();
    var t3 = await (await fetch('docs/essais_prompts/lettre-methode-2026-12-27/lettre-variante-' + n + '.md', { cache: 'no-store' })).text();
    var voix = await chargerFragmentVoixHumaine(), v3 = sansNotesDeVersion(t3).trim().replace(/\{\{VOIX_HUMAINE\}\}/g, function () { return voix; }), m = {};
    Object.keys(CAS).forEach(function (k) { m[k + n] = v3 + '\n\n' + window.ESSAIS_LETTRE_M.profils[k]; });
    return m;
  }
  window.ESSAIS_LETTRE_M = { construire: construire, construire3: construire3, CAS: CAS };
})();
