// Essais des cinq demandes corrigées le 24/12/2026 (accroches, détection des pistes, demande libre, courrier, entretien).
// Personnes entièrement fictives. Charger d'abord ../commun.js puis ../entretien/profils.js.
'use strict';
(function () {
  var exp = window.ESSAIS_exp;
  function cv(titre, profil, experiences, formations) { return { titreCV: titre, ia: { cv: { profil: profil } }, experiences: experiences, formations: formations }; }
  var ACCROCHES = {
    a1: {
      sexe: 'f',
      dossier: cv('Agente de service', 'Cinq ans en EHPAD : chambres, repas, aide au lever.', [
        exp('Agente de service hôtelier', 'EHPAD Les Tilleuls', 'Tulle', '2019', '2024', 'nettoyage des chambres, service des repas, aide au lever avec les aides-soignantes'),
        exp('Serveuse', 'Brasserie du Marché', 'Tulle', '2016', '2018', 'service en salle, encaissement')
      ], [{ niveau: 'CAP', intitule: 'Cuisine', annee: '2015' }]),
      entrees: [
        { id: 1, masculin: 'Agent de service hospitalier', feminin: 'Agente de service hospitalier', objectif: { demarche: 'spontanee', contrat: ['CDI'] } },
        { id: 2, masculin: 'Employé polyvalent de restauration', feminin: 'Employée polyvalente de restauration', objectif: { demarche: 'reconversion', ancienType: 'metier', ancienValeur: 'agente de service hôtelier' } }
      ]
    },
    a2: {
      sexe: '',
      dossier: cv('Manutention', 'Trois ans en entrepôt : préparation de commandes et chargement.', [
        exp('Préparateur de commandes', 'Logistique Sud', 'Brive', '2021', '2024', 'préparation de commandes au scanner, filmage des palettes, chargement des camions')
      ], [{ niveau: 'Brevet', intitule: '', annee: '2020' }]),
      entrees: [
        { id: 1, masculin: 'Cariste', feminin: 'Cariste', objectif: { demarche: 'spontanee' } },
        { id: 2, masculin: 'Magasinier', feminin: 'Magasinière', objectif: { demarche: 'offre', contrat: ['CDD'] } }
      ]
    },
    a3: {
      sexe: 'm',
      dossier: cv('Vente', 'Deux étés en boulangerie, CAP en préparation.', [
        exp('Vendeur saisonnier', 'Boulangerie Faure', 'Tulle', '2024', '2025', 'vente au comptoir, encaissement, mise en rayon du pain')
      ], []),
      entrees: [
        { id: 1, masculin: 'Vendeur en alimentation', feminin: 'Vendeuse en alimentation', objectif: { demarche: 'alternance' } },
        { id: 2, masculin: 'Employé de libre-service', feminin: 'Employée de libre-service', objectif: { demarche: 'immersion' } }
      ]
    }
  };
  var PISTES = {
    p1: { RECIT: 'J’ai été vendeuse pendant huit ans dans un magasin de chaussures. J’ai arrêté à cause de mon dos, je ne veux plus rester debout toute la journée. Aujourd’hui j’aimerais faire de l’accueil ou du secrétariat. Je n’ai pas le permis.', DOCUMENTS: '(aucun)' },
    p2: { RECIT: 'Je suis cariste depuis six ans et ça me plaît. Je voudrais rester cariste mais de jour, ou devenir chef d’équipe. Avant j’ai fait la plonge dans un restaurant, plus jamais.', DOCUMENTS: '(aucun)' },
    p3: { RECIT: 'J’ai travaillé comme cuisinier jusqu’en 2019 puis comme agent de sécurité. La cuisine me manque, je voudrais y revenir, peut-être en cantine scolaire. Je me demande aussi pour une formation de boulanger. En ce moment je m’occupe de ma mère et je suis fatigué.', DOCUMENTS: '(aucun)' }
  };
  var LIBRE = {
    l1: { but: 'écrire un mot à la maîtresse', situation: 'ma fille sera absente jeudi matin pour un rendez-vous chez le dentiste' },
    l2: { but: 'trouver des idées de sorties pas chères', situation: 'je garde mes petits-enfants de 5 et 8 ans pendant les vacances' },
    l3: { but: 'préparer ce que je vais dire à mon propriétaire', situation: 'le chauffage ne marche plus depuis une semaine et j’ai déjà laissé deux messages' }
  };
  var COURRIER = {
    c1: { situation: 'je comprends pas pourquoi on me demande 214 euros', courrier: 'Caisse d’allocations familiales\n\nTulle, le 10 décembre 2026\n\nObjet : montant à rembourser\n\nMadame,\nAprès étude de votre dossier, nous constatons que vous avez perçu à tort la somme de 214,00 euros au titre des aides versées pour la période de septembre à octobre 2026.\nVous pouvez rembourser cette somme en une fois ou demander un échelonnement avant le 15 janvier 2027.\nSi vous contestez cette décision, vous disposez de deux mois pour saisir la commission de recours amiable.\n\nVotre caisse' },
    c2: { situation: 'je veux savoir quand je dois répondre', courrier: 'Mairie de Sainte-Fortunade\nService scolaire\n\nLe 2 décembre 2026\n\nMadame, Monsieur,\nLes inscriptions à la cantine pour le trimestre prochain sont ouvertes. Merci de retourner la fiche jointe, accompagnée d’un justificatif de domicile. Les dossiers incomplets ne seront pas pris en compte.\n\nLe service scolaire' },
    c3: { situation: 'combien je vais toucher maintenant', courrier: 'France Travail\n\nLe 18 décembre 2026\n\nMadame,\nVotre demande d’allocation a été examinée. Vous remplissez les conditions d’attribution. Vos droits prennent effet à compter du 1er décembre 2026. Le premier paiement interviendra après votre actualisation mensuelle. Le détail de votre allocation vous sera communiqué dans un prochain courrier.\n\nVotre agence' }
  };
  var ENTRETIEN_3 = {
    identite: { civilite: 'M.', prenom: 'Bruno' }, objectif: 'offre', metierCible: 'Chauffeur-livreur',
    offre: { lien: '', poste: 'Chauffeur-livreur', structure: 'Transports Valade', type: '', dispo: [] },
    typeRecherche: 'offre',
    experiences: [exp('Maçon', 'BTP Mons', 'Brive', '2008', '2024', 'montage de murs, conduite du camion benne jusqu’au chantier, chargement du matériel')],
    formations: [{ niveau: 'CAP', intitule: 'Maçonnerie', annee: '2007' }], permis: { possede: true, categories: ['B'], vehicule: true }, loisirs: ['Pêche']
  };

  window.ESSAIS_CINQ = {
    messages: async function () {
      var lire = function (f) { return fetch('prompts/' + f, { cache: 'no-cache' }).then(function (r) { return r.text(); }); };
      var m = {};
      var modeleAccroches = await ucpmChargerPrompt('ucpm-accroches', 'ucpm-accroches.md');
      Object.keys(ACCROCHES).forEach(function (k) {
        var p = ACCROCHES[k];
        m[k] = ucpmConstruirePromptAccroches(modeleAccroches, { sexe: p.sexe, profil: ucpmConstruireProfilValide(p.dossier), metiers: ucpmBlocMetiersAccroches(p.entrees, p.sexe) }) + ucpmConsignesStyle('cv');
      });
      var modelePistes = sansNotesDeVersion(await lire('comparer-detection.md'));
      Object.keys(PISTES).forEach(function (k) { m[k] = bilanResoudrePlaceholders(modelePistes, PISTES[k]).texte; });
      var blocs = buiaLireBlocs(await lire('bien-utiliser-blocs.md')).blocs;
      Object.keys(LIBRE).forEach(function (k) {
        var s = buiaLibreSaisieVide(); s.but = LIBRE[k].but; s.situation = LIBRE[k].situation;
        m[k] = buiaLibreAssembler(blocs, s, { aujourdhui: new Date(), niveau: 'bases' }).texte;
      });
      var blocs4 = buiaLireBlocs(await lire('bien-utiliser-modele-4.md')).blocs;
      Object.keys(COURRIER).forEach(function (k) {
        var s = buiaSaisieParDefaut(4); s.champs.situation = COURRIER[k].situation; s.champs.courrier = COURRIER[k].courrier;
        m[k] = buiaAssemblerModele(4, blocs4, s, { aujourdhui: new Date() }).texte;
      });
      var modeleEntretien = sansNotesDeVersion(await lire('entretien.md'));
      if (modeleEntretien.indexOf('séance par échanges') === -1) { throw new Error('entretien non corrigé'); }
      m.e1 = window.ESSAIS_ENTRETIEN.message('e1_trou', 'entretien');
      m.e2 = window.ESSAIS_ENTRETIEN.message('e2_debutant', 'entretien');
      window.ESSAIS_poser(ENTRETIEN_3);
      m.e3 = promptCache('entretien', texteProfilEffectif('entretien'));
      return m;
    }
  };
})();
