/* Produit data/secteursEmploi.js : pour chaque code ROME, les secteurs d'activité et les types d'employeurs (divisions NAF) que France Travail lui rattache
   (partie « Qui emploie ce métier ? » de la fiche « Au quotidien », docs/CHANTIER_NUIT_2026-12-25.md).
   N'écrit QUE ce fichier. Usage : node scripts/importRome/genererSecteursEmploi.js <dossier CSV ROME> */
const fs = require('fs');
const path = require('path');
const { lireCsv } = require('./lireRome.js');

// La colonne NAF du paquet ROME n'a pas d'accents : les intitulés officiels sont réécrits ici, avec les accents et en mots courants.
// Le code « 0 » veut dire que le métier s'exerce dans toutes sortes d'entreprises.
const TYPES = {
  '0': 'Des entreprises de tous les domaines', '1': 'Agriculture, élevage et chasse', '2': 'Forêt et exploitation du bois', '3': 'Pêche et élevage de poissons',
  '5': 'Mines de charbon', '6': 'Extraction de pétrole et de gaz', '7': 'Mines de métaux', '8': 'Carrières et autres extractions', '9': 'Services aux mines et aux carrières',
  '10': 'Industrie alimentaire', '11': 'Fabrication de boissons', '12': 'Fabrication de produits du tabac', '13': 'Industrie textile', '14': 'Fabrication de vêtements',
  '15': 'Cuir et chaussure', '16': 'Travail du bois (hors meubles) et vannerie', '17': 'Papier et carton', '18': 'Imprimerie', '19': 'Raffinage et cokéfaction',
  '20': 'Industrie chimique', '21': 'Industrie pharmaceutique', '22': 'Caoutchouc et plastique', '23': 'Verre, ciment, céramique et autres matériaux',
  '24': 'Métallurgie', '25': 'Fabrication de produits en métal', '26': 'Informatique, électronique et optique (fabrication)', '27': 'Fabrication d’équipements électriques',
  '28': 'Fabrication de machines', '29': 'Industrie automobile', '30': 'Fabrication de trains, bateaux, avions et autres véhicules', '31': 'Fabrication de meubles',
  '32': 'Autres industries', '33': 'Réparation et installation de machines', '35': 'Électricité, gaz, chauffage et climatisation', '36': 'Traitement et distribution de l’eau',
  '37': 'Traitement des eaux usées', '38': 'Collecte et traitement des déchets, recyclage', '39': 'Dépollution', '41': 'Construction de bâtiments',
  '42': 'Travaux publics (routes, ponts, réseaux)', '43': 'Travaux spécialisés du bâtiment', '45': 'Vente et réparation de voitures et de motos', '46': 'Commerce de gros',
  '47': 'Magasins et commerce de détail', '49': 'Transports routiers et ferroviaires', '50': 'Transports sur l’eau', '51': 'Transports aériens',
  '52': 'Entrepôts et services aux transports', '53': 'Poste et courrier', '55': 'Hôtels et hébergement', '56': 'Restaurants, cafés et restauration collective',
  '58': 'Édition', '59': 'Cinéma, vidéo, télévision et musique (production)', '60': 'Radio et télévision', '61': 'Télécommunications', '62': 'Informatique et conseil informatique',
  '63': 'Services d’information', '64': 'Banques et services financiers', '65': 'Assurances', '66': 'Services aux banques et aux assurances', '68': 'Immobilier',
  '69': 'Droit et comptabilité', '70': 'Sièges d’entreprises et conseil en gestion', '71': 'Architecture, ingénierie et contrôles techniques', '72': 'Recherche scientifique',
  '73': 'Publicité et études de marché', '74': 'Autres activités spécialisées, scientifiques et techniques', '75': 'Cliniques et cabinets vétérinaires',
  '77': 'Location de matériel et de véhicules', '78': 'Agences d’intérim et de placement', '79': 'Agences de voyage et réservations', '80': 'Sécurité et enquêtes',
  '81': 'Nettoyage, entretien des bâtiments et des espaces verts', '82': 'Services administratifs aux entreprises', '84': 'Administration publique, défense et sécurité sociale',
  '85': 'Enseignement et formation', '86': 'Santé (hôpitaux, cliniques, cabinets)', '87': 'Établissements d’accueil avec hébergement (personnes âgées, handicap, social)',
  '88': 'Aide et action sociale, sans hébergement', '90': 'Spectacle et activités artistiques', '91': 'Bibliothèques, archives, musées et culture', '92': 'Jeux de hasard et d’argent',
  '93': 'Sport et loisirs', '94': 'Associations', '95': 'Réparation d’ordinateurs et d’objets du quotidien', '96': 'Autres services aux personnes (coiffure, soins, pressing)',
  '97': 'Particuliers qui emploient à domicile', '98': 'Ménages produisant pour leur propre usage', '99': 'Organisations internationales'
};

// Intitulés des secteurs d'activité : accents déjà présents, seule l'apostrophe typographique est posée.
const propre = (l) => String(l).replace(/'/g, '’').replace(/\s*[\u2013\u2014]\s*/g, ', ').trim();

function construire(naf, activites) {
  const secteurs = [], rang = {}, parCode = {};
  const fiche = (code) => parCode[code] || (parCode[code] = { s: [], t: [] });
  // Le secteur principal du métier d'abord, puis les autres par ordre alphabétique.
  activites.slice().sort((a, b) => (a.principal === 'oui' ? 0 : 1) - (b.principal === 'oui' ? 0 : 1) || propre(a.libelle_sect_activite).localeCompare(propre(b.libelle_sect_activite), 'fr'))
    .forEach((r) => {
      const l = propre(r.libelle_sect_activite);
      if (rang[l] === undefined) { rang[l] = secteurs.length; secteurs.push(l); }
      const f = fiche(r.code_rome);
      if (f.s.indexOf(rang[l]) === -1) { f.s.push(rang[l]); }
    });
  naf.slice().sort((a, b) => Number(a.code_secteur_naf) - Number(b.code_secteur_naf)).forEach((r) => {
    const c = String(r.code_secteur_naf);
    if (!TYPES[c]) { throw new Error('Type d’employeur sans intitulé : code NAF ' + c + ' (« ' + r.libelle_secteur_naf + ' »).'); }
    const f = fiche(r.code_rome);
    if (f.t.indexOf(c) === -1) { f.t.push(c); }
  });
  const types = {};
  Object.keys(parCode).forEach((code) => parCode[code].t.forEach((c) => { types[c] = TYPES[c]; }));
  return { secteurs, types, parCode };
}

if (require.main === module) {
  const dossier = process.argv[2];
  if (!dossier) { console.error('Indiquez le dossier du paquet CSV du ROME.'); process.exit(1); }
  const table = construire(lireCsv(dossier, 'unix_arborescence_secteur_naf_v462_utf8.csv'), lireCsv(dossier, 'unix_arborescence_secteur_activite_v462_utf8.csv'));
  const tri = {};
  Object.keys(table.parCode).sort().forEach((c) => { tri[c] = table.parCode[c]; });
  const entete = '/* ============================================================\n' +
    '   data/secteursEmploi.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.\n' +
    '   Qui emploie chaque métier (ROME, France Travail) : s = secteurs d’activité (indices dans « secteurs », le principal d’abord), t = types d’employeurs (clés de « types »).\n' +
    '   Produit par : node scripts/importRome/genererSecteursEmploi.js <dossier CSV ROME>\n' +
    '   ============================================================ */\n';
  const sortie = path.join(__dirname, '..', '..', 'data', 'secteursEmploi.js');
  fs.writeFileSync(sortie, entete + 'var SECTEURS_EMPLOI = ' + JSON.stringify({ secteurs: table.secteurs, types: table.types, parCode: tri }) + ';\n\n' +
    'if (typeof module !== "undefined" && module.exports) { module.exports = { SECTEURS_EMPLOI: SECTEURS_EMPLOI }; }\n');
  console.log('Qui emploie : ' + Object.keys(tri).length + ' métiers, ' + table.secteurs.length + ' secteurs, ' + Object.keys(table.types).length + ' types d’employeurs, ' + Math.round(fs.statSync(sortie).size / 1024) + ' Ko');
}

module.exports = { construire, TYPES };
