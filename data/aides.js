/* ============================================================
   Réglages de la page « Les aides » (modules/les-aides).
   AUCUN texte d’aide ici : titres, résumés, montants et mots viennent des fiches de « Comprendre le cadre » (source unique, consigne 908).
   - Une fiche au format d’aide (intertitre « En bref ») entre toute seule dans la page : rien à ajouter ici.
   - AIDES_FICHES_ANCIENNES : les fiches d’un autre format qui décrivent aussi une aide.
   - La situation d’une aide vient de son rayon (AIDES_SITUATION_DU_RAYON) ; AIDES_SITUATIONS_PAR_FICHE remplace ce choix quand une aide en concerne plusieurs.
   ============================================================ */
var AIDES_SITUATIONS = [
  ['argent', 'Argent et urgence'],
  ['emploi', 'Chômage et emploi'],
  ['logement', 'Logement et factures'],
  ['deplacer', 'Se déplacer'],
  ['famille', 'Famille et enfants'],
  ['sante', 'Santé et handicap'],
  ['jeunes', 'Jeunes'],
  ['age', 'Retraite et après 55 ans'],
  ['former', 'Se former'],
  ['droit', 'Justice et consommation']
];

var AIDES_SITUATION_DU_RAYON = {
  budget: 'argent', accompagnement: 'emploi', emploi: 'emploi', creer: 'emploi', agriculture: 'emploi',
  logement: 'logement', mobilite: 'deplacer', garde: 'famille', 'parents-separes': 'famille',
  sante: 'sante', handicap: 'sante', seniors: 'age', jeunes: 'jeunes', former: 'former', francais: 'former',
  juridique: 'droit', justice: 'droit', etranger: 'droit'
};

var AIDES_FICHES_ANCIENNES = [
  'accompagnement-a-qui-m-adresser',
  'budget-aide-alimentaire-et-aides-urgence', 'budget-droit-au-compte', 'budget-microcredit-personnel', 'budget-point-conseil-budget',
  'budget-surendettement', 'budget-prime-de-noel', 'budget-rsa-prime-activite-reprise-emploi',
  'budget-l-allocation-de-solidarite-specifique-ass-qui-peut-la-toucher-et-comment-ca-se-passe', 'budget-ass-reprise-d-activite-que-devient-mon-allocation',
  'creer-aides-a-la-creation',
  'emploi-arret-maladie', 'emploi-csp',
  'former-compte-personnel-de-formation', 'former-financer-sa-formation-demandeur-emploi', 'former-aides-moins-connues-financer-formation',
  'former-points-de-penibilite-c2p', 'former-projet-de-transition-professionnelle', 'former-fondation-deuxieme-chance', 'former-validation-des-acquis-vae',
  'francais-apprendre-pres-de-chez-soi',
  'garde-aide-france-travail', 'garde-complement-mode-de-garde-cmg', 'garde-creche-insertion-avip', 'garde-elever-seul-son-enfant', 'garde-horaires-decales-urgence',
  'garde-pension-impayee-asf', 'parents-separes-aripa-intermediation-pension',
  'handicap-qui-peut-recevoir-l-allocation-aux-adultes-handicapes-aah', 'handicap-pension-invalidite', 'handicap-majoration-vie-autonome',
  'handicap-proche-aidant', 'handicap-agefiph', 'handicap-rqth-mdph', 'handicap-cap-emploi-emploi-accompagne',
  'jeunes-aides-financieres', 'jeunes-service-civique',
  'juridique-aide-juridictionnelle', 'juridique-trouver-un-conseil-gratuit', 'justice-sortie-acces-aux-droits',
  'logement-aides-au-logement-caf', 'logement-action-logement', 'logement-cheque-energie-et-factures-impayees', 'logement-demande-de-logement-social',
  'logement-droit-au-logement-opposable', 'logement-expulsion', 'logement-fonds-de-solidarite-logement', 'logement-proprietaire-sans-moyens-travaux',
  'logement-residences-sociales-fjt', 'logement-sans-hebergement-urgence',
  'mobilite-financer-le-permis', 'mobilite-garages-et-locations-solidaires', 'mobilite-leasing-social', 'mobilite-acheter-ou-reparer-un-vehicule',
  'mobilite-se-deplacer-sans-voiture', 'mobilite-aide-carburant-grands-rouleurs-2026',
  'mobilite-aide-permis-france-travail-arretee', 'mobilite-aide-permis-apprentis-arretee',
  'sante-complementaire-sante-solidaire-si-je-touche-l-ass-ou-l-aah', 'sante-mon-soutien-psy-seances-psychologue', 'sante-puma-c2s-et-medecin-traitant'
];

var AIDES_SITUATIONS_PAR_FICHE = {
  'budget-aide-allocation-chomage': ['emploi', 'argent'],
  'budget-aide-de-fin-de-droits': ['emploi', 'argent'],
  'budget-l-allocation-de-solidarite-specifique-ass-qui-peut-la-toucher-et-comment-ca-se-passe': ['emploi', 'argent'],
  'budget-ass-reprise-d-activite-que-devient-mon-allocation': ['emploi', 'argent'],
  'budget-aide-rsa': ['argent', 'emploi'],
  'budget-aide-prime-activite': ['argent', 'emploi'],
  'budget-rsa-prime-activite-reprise-emploi': ['argent', 'emploi'],
  'budget-aide-insertion-dordogne': ['argent', 'emploi', 'deplacer'],
  'budget-aide-allocations-familiales': ['famille', 'argent'],
  'budget-aide-prime-de-naissance': ['famille', 'argent'],
  'budget-aide-rentree-scolaire': ['famille', 'argent'],
  'budget-aide-bourses-college-lycee': ['famille', 'former'],
  'budget-aide-capital-deces': ['famille', 'argent'],
  'budget-aide-factures-eau-telephone': ['logement', 'argent'],
  'budget-aide-passeau-haute-vienne': ['logement', 'argent'],
  'emploi-aide-interimaires-fastt': ['emploi', 'deplacer', 'famille'],
  'jeunes-aide-faj-haute-vienne': ['jeunes', 'argent'],
  'jeunes-aides-financieres': ['jeunes', 'argent'],
  'logement-aide-mobili-jeune': ['logement', 'jeunes'],
  'logement-sans-hebergement-urgence': ['logement', 'argent'],
  'mobilite-aide-permis-region': ['deplacer', 'jeunes'],
  'mobilite-aide-permis-haute-vienne': ['deplacer', 'jeunes'],
  'mobilite-aide-permis-apprentis-arretee': ['deplacer', 'jeunes'],
  'mobilite-aide-mobilite-france-travail': ['deplacer', 'emploi'],
  'garde-aide-france-travail': ['famille', 'emploi'],
  'garde-pension-impayee-asf': ['famille', 'argent'],
  'handicap-agefiph': ['sante', 'emploi'],
  'handicap-cap-emploi-emploi-accompagne': ['sante', 'emploi'],
  'seniors-aide-pension-de-reversion': ['age', 'argent'],
  'seniors-aide-apa': ['age', 'sante'],
  'seniors-aspa-minimum-vieillesse': ['age', 'argent'],
  'seniors-aide-retraite-anticipee-handicap-travail': ['age', 'sante'],
  'armees-aide-anciens-militaires-et-familles': ['emploi', 'argent'],
  'jeunes-mission-locale-cej': ['jeunes', 'emploi'],
  'jeunes-e2c-epide': ['jeunes', 'former'],
  'garde-aide-pass-sport': ['famille', 'jeunes'],
  'sante-aide-cure-thermale': ['sante', 'age'],
  'handicap-aide-remuneration-esat': ['sante', 'emploi'],
  'emploi-arret-maladie': ['sante', 'emploi'],
  'former-financer-sa-formation-demandeur-emploi': ['former', 'emploi']
};

// Mots de tous les jours : si l’un d’eux est tapé, les autres du même groupe comptent aussi.
var AIDES_SYNONYMES = [
  ['essence', 'carburant', 'gazole', 'plein'],
  ['voiture', 'vehicule', 'auto'],
  ['loyer', 'logement'],
  ['electricite', 'gaz', 'energie', 'chauffage'],
  ['manger', 'nourriture', 'alimentaire', 'faim', 'repas'],
  ['nounou', 'creche', 'garde'],
  ['dette', 'impaye', 'surendettement', 'huissier'],
  ['chomage', 'emploi'],
  ['argent', 'ressources', 'revenu', 'sous'],
  ['dentiste', 'dentaire', 'dent'],
  ['lunettes', 'optique', 'opticien'],
  ['handicap', 'invalidite'],
  ['deces', 'obseques', 'mort'],
  ['bebe', 'naissance', 'grossesse'],
  ['ecole', 'rentree', 'scolaire'],
  ['arnaque', 'escroquerie'],
  ['violences', 'victime'],
  ['bus', 'train', 'transport', 'deplacement'],
  ['retraite', 'vieillesse']
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AIDES_SITUATIONS: AIDES_SITUATIONS, AIDES_SITUATION_DU_RAYON: AIDES_SITUATION_DU_RAYON, AIDES_FICHES_ANCIENNES: AIDES_FICHES_ANCIENNES, AIDES_SITUATIONS_PAR_FICHE: AIDES_SITUATIONS_PAR_FICHE, AIDES_SYNONYMES: AIDES_SYNONYMES };
}
