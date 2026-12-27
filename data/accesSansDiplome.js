/* Métiers dont la fiche officielle n’exige aucun diplôme scolaire, mais demande autre chose (consigne 1162, 27/12/2026, maquette validée par Denis).
   Lu dans le texte officiel « accès au métier » de chaque fiche (ROME 62). Par code du ROME : [sorte, ce qu’il faut].
   « a » : un permis, un agrément, une carte ou un certificat de conduite : rangé dans « Accessibles avec votre niveau ».
   « f » : un certificat ou un titre obtenu après une formation : rangé dans « Avec une formation ».
   Un texte peut conseiller un diplôme (cariste) : d’où « pas de diplôme scolaire obligatoire », jamais « aucun diplôme cité ».
   Les autres métiers sans niveau (militaires, diplôme exigé, texte peu clair) restent « Niveau à vérifier ».
   Ne vaut que pour un métier sans niveau d’accès : un niveau connu passe toujours avant. */
var ACCES_SANS_DIPLOME = {
  K1310: ['a', 'un agrément du Département, avec une formation de 120 heures (sauf exceptions)'],
  K1309: ['a', 'un agrément, délivré après 60 heures de formation'],
  K1312: ['a', 'un agrément du Département'],
  N4102: ['a', 'le permis B'],
  N4131: ['a', 'le permis B depuis 3 ans, une attestation de la préfecture et la carte professionnelle de taxi'],
  N4112: ['a', 'le permis B depuis 3 ans, un casier judiciaire vierge et l’avis favorable d’un médecin'],
  N4124: ['a', 'le permis A (moto) depuis 3 ans, une attestation de la préfecture et une carte professionnelle'],
  N4128: ['a', 'le permis B et une attestation de la préfecture après une visite médicale'],
  N4108: ['a', 'le permis B, une attestation de la préfecture et une formation dans les deux mois après l’embauche'],
  N4130: ['a', 'le permis B avec au moins 10 points et un casier judiciaire vierge'],
  N4134: ['a', 'le permis B (hors période probatoire) et une formation obligatoire, à renouveler tous les 5 ans'],
  N4109: ['a', 'le permis D (autocar) et la carte de qualification de conducteur'],
  N4127: ['a', 'la carte de qualification de conducteur de car, à renouveler tous les 5 ans'],
  N4114: ['a', 'le permis C ou CE (poids lourd), la formation obligatoire des conducteurs et des certificats pour les matières dangereuses'],
  N1101: ['a', 'un certificat de conduite en sécurité (CACES), ou une autorisation donnée par l’employeur après une formation'],
  N1111: ['a', 'un certificat de conduite en sécurité (CACES) pour pont roulant'],
  N1114: ['a', 'un certificat de conduite en sécurité (CACES) pour engins de chantier'],
  N2203: ['a', 'un certificat de conduite en sécurité (CACES) pour les engins de piste'],
  N3204: ['a', 'un certificat de conduite en sécurité (CACES)'],
  N4403: ['a', 'une formation à la sécurité ferroviaire, une visite médicale et des tests'],
  K2504: ['f', 'une qualification, la carte professionnelle de sécurité et un casier judiciaire vierge'],
  K2506: ['f', 'une formation certifiante, la carte professionnelle de sécurité, un casier judiciaire vierge et l’aptitude au port d’arme'],
  N1208: ['f', 'une formation certifiante, la carte professionnelle de sécurité et un casier judiciaire vierge'],
  I1322: ['f', 'une formation certifiante, la carte professionnelle de sécurité et un casier judiciaire vierge'],
  K2507: ['f', 'le titre d’agent de sûreté aéroportuaire, la carte professionnelle, et être européen avec un casier judiciaire vierge'],
  K2510: ['f', 'un titre d’agent de sécurité, un titre d’agent cynophile et la carte professionnelle'],
  K2512: ['f', 'le certificat de qualification d’agent de sûreté portuaire'],
  H2703: ['f', 'un certificat de qualification (CQP) et une habilitation électrique'],
  H2704: ['f', 'un certificat de qualification (CQP) et une habilitation électrique'],
  G1232: ['f', 'le certificat de qualification (CQP) de parcours en hauteur et une formation aux premiers secours'],
  G1230: ['f', 'un certificat ou un brevet de tourisme équestre'],
  G1234: ['f', 'un certificat d’attelage de chiens, une formation aux soins des chiens et aux premiers secours'],
  I1211: ['f', 'un certificat de qualification (CQP) d’agent de stationnement'],
  I1408: ['f', 'un certificat de qualification (CQP) de réparation'],
  I1506: ['f', 'une formation de travaux sur cordes, niveau superviseur'],
  I1511: ['f', 'une formation de travaux sur cordes, niveau technicien'],
  I1512: ['f', 'une formation de travaux sur cordes, niveau programmateur'],
  I1502: ['f', 'un certificat de travail sous pression et un titre professionnel de scaphandrier'],
  I1508: ['f', 'une formation sur l’amiante et un certificat de désamiantage, parfois proposés par l’entreprise'],
  I1619: ['f', 'un titre à finalité professionnelle de mécanicien cycles'],
  I1625: ['f', 'un titre professionnel de carrossier réparateur'],
  I1628: ['f', 'un titre à finalité professionnelle'],
  I1629: ['f', 'un certificat de qualification professionnelle (CQP)'],
  I1632: ['f', 'un certificat de qualification professionnelle (CQP)'],
  I1617: ['f', 'un titre ou certificat de contrôleur technique et un agrément de la préfecture'],
  J1312: ['f', 'le titre d’assistant dentaire, préparé en alternance'],
  K2110: ['f', 'le titre professionnel d’enseignant de la conduite et une autorisation de la préfecture'],
  K2602: ['f', 'la formation de conseiller funéraire'],
  K2605: ['f', 'une formation aux cérémonies funéraires'],
  K1726: ['f', 'le brevet de pisteur secouriste, après une épreuve de ski et un certificat de secourisme'],
  L1523: ['f', 'une certification d’artificier et une autorisation de la préfecture'],
  N3208: ['f', 'des certificats de manutention ou un certificat de qualification (CQP)'],
  N3102: ['f', 'des brevets maritimes obligatoires'],
  N3117: ['f', 'des certificats maritimes obligatoires et des visites médicales'],
  N4301: ['f', 'la formation obligatoire de conducteur de train (niveau collège ou lycée), une visite médicale et des tests'],
  I1111: ['f', 'un certificat de qualification (CQP) de responsable d’atelier'],
  I1115: ['f', 'un certificat de qualification professionnelle (CQP)'],
  I1116: ['f', 'un certificat de qualification (CQP) de responsable de stationnement'],
  I1117: ['f', 'un certificat de qualification (CQP) de chef d’atelier cycles'],
  I1118: ['f', 'un certificat de qualification (CQP) de responsable de site'],
  I1119: ['f', 'un certificat de qualification (CQP) de responsable de centre de recyclage']
};
function accesSansDiplome(code) { return (code && ACCES_SANS_DIPLOME[code]) || null; }
// La ligne des cartes ('' quand le métier n’est pas dans la liste).
function accesSansDiplomePhrase(code) {
  var a = accesSansDiplome(code);
  return a ? 'Pas de diplôme scolaire obligatoire. ' + (a[0] === 'a' ? 'Il faut aussi : ' : 'Il faut : ') + a[1] + '.' : '';
}
// La version courte, pour les étiquettes et les listes.
function accesSansDiplomeLibelle(code) {
  var a = accesSansDiplome(code);
  return a ? (a[0] === 'a' ? 'Pas de diplôme scolaire obligatoire (permis, agrément ou certificat)' : 'Pas de diplôme scolaire obligatoire (formation à suivre)') : '';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ACCES_SANS_DIPLOME: ACCES_SANS_DIPLOME, accesSansDiplome: accesSansDiplome, accesSansDiplomePhrase: accesSansDiplomePhrase, accesSansDiplomeLibelle: accesSansDiplomeLibelle };
}
