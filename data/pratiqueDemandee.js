/* Métiers qui demandent plus qu’un diplôme (consigne 1104, 25/12/2026), par code du ROME.
   « experience » : le texte d’accès officiel de la fiche parle d’une expérience à avoir avant ce poste (relevé le 25/12/2026).
   « pratique » : liste écrite à la main (arts de la scène, cascade et sport de métier), où une longue pratique est nécessaire même sans diplôme obligatoire.
   Effet : une ligne sur la carte, le métier passe après les autres de son groupe et n’est jamais la première proposition, sauf s’il a déjà été exercé. */
var PRATIQUE_DEMANDEE = {
  experience: 'A1406 A1512 B1609 B1808 B1816 C1205 C1505 D1417 E1105 E1107 E1132 E1408 E1412 F1205 G1204 G1208 G1219 G1221 G1244 G1405 G1414 J1105 K1218 K1703 K1725 K1731 K1734 K1738 K1740 K1744 K1816 K2102 K2121 K2417 K2502 L1310 L1512 L1520 L1526 M1303 M1613 N1106 N1201 N1207 N2217 N4122',
  pratique: 'L1201 L1202 L1203 L1204 L1205 L1206 L1207 L1212 L1213 L1214 L1215 L1401'
};
function pratiqueDemandee(code) {
  if (!code) { return null; }
  if (PRATIQUE_DEMANDEE.pratique.indexOf(code) !== -1) { return 'pratique'; }
  return PRATIQUE_DEMANDEE.experience.indexOf(code) !== -1 ? 'experience' : null;
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { PRATIQUE_DEMANDEE: PRATIQUE_DEMANDEE, pratiqueDemandee: pratiqueDemandee }; }
