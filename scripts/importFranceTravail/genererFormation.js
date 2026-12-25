/* Produit data/formationMetiers.js : pour chaque métier, l'accès à l'emploi après une formation des domaines que France Travail lui rattache.
   Usage : node scripts/importFranceTravail/genererFormation.js
   Lit Documents\FRANCETRAVAIL_donnees (formacodes.json et le dossier « formation »), hors du dépôt. Aucune clé n'est nécessaire. */
const fs = require('fs');
const path = require('path');
const os = require('os');

// Les champs du Formacode, écrits avec leurs accents (France Travail les envoie en majuscules sans accents).
const NOMS = {
  110: 'Mathématiques', 114: 'Physique', 115: 'Chimie', 120: 'Sciences naturelles', 122: 'Sciences de la Terre', 125: 'Environnement et aménagement',
  130: 'Science politique', 131: 'Économie', 132: 'Droit', 133: 'Droit fiscal', 142: 'Sciences humaines', 144: 'Psychologie',
  150: 'Développement professionnel et personnel', 152: 'Langues', 154: 'Activité physique et sportive', 210: 'Agriculture et production végétale',
  213: 'Pêche et aquaculture', 215: 'Agroalimentaire', 216: 'Textile', 217: 'Habillement', 218: 'Cuir et peau', 220: 'Travaux publics',
  222: 'Conception et organisation du bâtiment', 223: 'Bâtiment, gros œuvre', 224: 'Bâtiment, second œuvre', 226: 'Chauffage et climatisation',
  228: 'Matériaux et produits chimiques', 230: 'Travail des matériaux', 235: 'Mécanique théorique', 236: 'Construction et réparation mécanique',
  240: 'Électricité', 241: 'Énergie', 242: 'Télécommunications', 243: 'Électronique', 244: 'Automatismes et informatique industrielle',
  308: 'Langages informatiques', 310: 'Informatique et systèmes d’information', 313: 'Qualité industrielle', 314: 'Gestion de la qualité',
  316: 'Génie industriel', 317: 'Manutention', 318: 'Transport', 320: 'Gestion des organisations', 321: 'Encadrement et management',
  326: 'Gestion financière et comptabilité', 330: 'Ressources humaines', 340: 'Gestion commerciale et achats', 342: 'Commerce international',
  345: 'Commerce', 350: 'Secrétariat et assistanat', 410: 'Banque et assurance', 420: 'Services et commerces de proximité', 421: 'Immobilier',
  426: 'Tourisme', 427: 'Hôtellerie et restauration', 428: 'Prévention et sécurité', 430: 'Médecine', 434: 'Santé', 440: 'Action sociale',
  445: 'Formation et pédagogie', 450: 'Art', 455: 'Artisanat d’art', 460: 'Industrie graphique et imprimerie', 462: 'Audiovisuel et multimédia',
  463: 'Communication et information'
};
// En dessous de ce nombre de personnes sorties de formation, un pourcentage ne veut rien dire : le domaine n'est pas montré.
const MINIMUM = 100;

// acces : { '434': { taux, personnes }, ... } ; metiers : la liste de formacodes.json. Un Formacode commence par les trois chiffres de son champ.
function construire(acces, ensemble, metiers, releve, periode) {
  const domaines = {}, parCode = {};
  Object.keys(acces).sort().forEach((c) => {
    if (NOMS[c] && acces[c].taux && acces[c].personnes >= MINIMUM) { domaines[c] = [NOMS[c], Math.round(acces[c].taux)]; }
  });
  metiers.slice().sort((a, b) => a.code.localeCompare(b.code)).forEach((m) => {
    const vus = [];
    (m.formacodes || []).forEach((f) => {
      const c = String(f.code).slice(0, 3);
      if (!domaines[c]) { return; }
      const x = vus.filter((v) => v.c === c)[0];
      if (x) { x.n += 1; } else { vus.push({ c, n: 1 }); }
    });
    // Le domaine le plus représenté d'abord (le tri garde l'ordre d'arrivée à égalité).
    if (vus.length) { parCode[m.code] = vus.sort((a, b) => b.n - a.n).map((v) => v.c); }
  });
  return { releve, periode, ensemble: Math.round(ensemble), domaines, parCode };
}

if (require.main === module) {
  const racine = path.join(os.homedir(), 'Documents', 'FRANCETRAVAIL_donnees');
  const lire = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const acces = {};
  let ensemble = 0, periode = '';
  fs.readdirSync(path.join(racine, 'formation')).forEach((f) => {
    const m = /^\d+_acces_(FORM65|CUMUL)_(\w+)\.json$/.exec(f);
    if (!m) { return; }
    const v = (lire(path.join(racine, 'formation', f)).listeValeursParPeriode || []).filter((x) => x.codeNomenclature === '6M')[0];
    if (!v) { return; }
    if (m[1] === 'CUMUL') { ensemble = v.valeurSecondaireTaux; periode = v.codePeriode; } else { acces[m[2]] = { taux: v.valeurSecondaireTaux, personnes: v.valeurPrincipaleNombre }; }
  });
  const codes = lire(path.join(racine, 'formacodes.json'));
  const D = construire(acces, ensemble, codes.metiers, codes.releve, periode);
  const lignes = ['/* ============================================================',
    '   data/formationMetiers.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.',
    '   France Travail (API « Sortants de formation et accès à l’emploi » et « ROME 4.0 - Métiers », licence ouverte), France entière.',
    '   Accès à l’emploi : part des demandeurs d’emploi qui ont eu un emploi d’au moins un mois dans les 6 mois après leur formation.',
    '   ensemble = toutes formations ; domaines[champ du Formacode] = [nom, pourcentage] ; parCode[code ROME] = champs rattachés au métier.',
    '   Produit par : node scripts/importFranceTravail/genererFormation.js. Chargé à la demande.',
    '   ============================================================ */',
    'var FORMATION_METIERS = ' + JSON.stringify(D) + ';', '',
    "if (typeof module !== 'undefined' && module.exports) { module.exports = { FORMATION_METIERS: FORMATION_METIERS }; }", ''];
  fs.writeFileSync(path.join(__dirname, '..', '..', 'data', 'formationMetiers.js'), lignes.join('\n'), 'utf8');
  console.log(Object.keys(D.parCode).length + ' métiers, ' + Object.keys(D.domaines).length + ' domaines, ensemble ' + D.ensemble + ' %, ' + D.periode + '.');
}

module.exports = { construire, NOMS };
