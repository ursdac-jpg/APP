/* ============================================================
   Module « Qui fait quoi » : LOGIQUE PURE (aucun DOM).
   Chargé avant modules/mon-territoire/index.js. Testé par
   tests/monTerritoire.test.js (Node), qui vérifie aussi les fichiers de
   données réels (contenu/*.txt) : un fichier de données invalide fait
   échouer `npm test`.
   Plan : docs/PLAN_MON_TERRITOIRE_PREMICES_2026-10-12.md ; audit :
   docs/AUDIT_MON_TERRITOIRE_AVANT_CODE_2026-10-12.md ; seconde passe :
   docs/SECONDE_PASSE_CRITIQUE_MON_TERRITOIRE_2026-10-12.md.

   Règles propres à ce module (décisions de Denis, 2026-10-12) :
   - un seul répertoire local, plusieurs domaines ; branche « Emploi » = les employeurs ;
   - une coordonnée n'est affichée que si sa ligne est datée de moins de 12 mois ;
   - jamais le nom d'une personne, seulement des coordonnées d'organisme ;
   - aucun appel en ligne à l'usage : tout vient de fichiers texte statiques.
   ============================================================ */

// Interrupteur d'ouverture du module au public (décision D11) : tant qu'il est faux, la tuile et la recherche de l'accueil le cachent.
// Pour l'essayer sans l'ouvrir au public : dans la console du navigateur, localStorage.setItem('erip_mon_territoire_apercu', '1') puis recharger.
// OUVERT au public le 2026-11-05, sur le feu vert écrit de Denis (il était fermé depuis le 2026-10-18, visible seulement sur son poste, voir mtEstEnLocal ci-dessous).
// Retour arrière (docs/LISTE_CONTROLE_OUVERTURE_MON_TERRITOIRE_2026-10-12.md, section 6) : le repasser à false et adapter tests/monTerritoire.test.js.
var MT_OUVERT = true;
var MT_CLE_APERCU = 'erip_mon_territoire_apercu';
var MT_CLE_COMMUNE = 'erip_mon_territoire_commune';
var MT_CLE_COMMUNE_INFO = 'erip_mon_territoire_commune_info';   // { code, nom, epci } : la commune choisie, lisible par les autres modules sans recharger les 503 communes
var MT_VALIDITE_MOIS = 12;
var MT_PAGE_TAILLE = 12;   // 12 se range en 1, 2, 3 ou 4 colonnes sans dernière ligne incomplète

// Décision de Denis (2026-10-16) : il travaille sur son serveur interne (localhost, VS Code) et ne met rien en ligne avant que tout soit au point.
// Le module est donc visible sur cette machine (localhost, 127.0.0.1, [::1], *.localhost) pour voir le rendu, et reste FERME partout ailleurs
// (site en ligne, partenaire) tant que MT_OUVERT est faux : mettre le dossier en ligne n'ouvre pas le module au public.
function mtEstEnLocal() {
  try { return typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\]|[^.]+\.localhost)$/.test(String(location.hostname || '')); } catch (e) { return false; }
}
function mtOuvert() {
  if (MT_OUVERT || mtEstEnLocal()) { return true; }
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(MT_CLE_APERCU) === '1'; } catch (e) { return false; }
}

// Les étapes visibles de la barre (seulement visuelle).
var MT_ETAPES = [
  { label: 'Accueil', icone: '&#127968;' },
  { label: 'Un domaine', icone: '&#128203;' },
  { label: 'Une fiche', icone: '&#128205;' }
];

// Types de structure (liste fermée, 28). Les six premiers reprennent les identifiants du Lexique. On ajoute, on ne renomme jamais.
var MT_TYPES = {
  'france-travail': 'France Travail', 'mission-locale': 'Mission locale', 'cap-emploi': 'Cap emploi', 'plie': 'Plan local pour l’insertion et l’emploi',
  'siae': 'Insertion par l’activité économique', 'caf': 'Caisse d’allocations familiales', 'caisse-assurance-maladie-retraite': 'Assurance maladie et retraite',
  'ccas': 'Centre communal d’action sociale', 'service-social-secteur': 'Service social de secteur', 'france-services': 'France Services',
  'inclusion-numerique': 'Aide au numérique', 'creation-activite': 'Création d’activité', 'formation-orientation': 'Formation et orientation',
  'formation-jeunes': 'Formation pour les jeunes', 'logement-hebergement': 'Logement et hébergement', 'mobilite-solidaire': 'Mobilité solidaire',
  'aide-alimentaire-materielle': 'Aide alimentaire et matérielle', 'budget-endettement': 'Budget et endettement', 'acces-au-droit': 'Accès au droit',
  'justice-insertion': 'Justice et insertion', 'handicap': 'Handicap', 'sante-soins-addictions': 'Santé, soins et addictions',
  'soutien-aux-familles': 'Soutien aux familles', 'petite-enfance': 'Petite enfance', 'accueil-etrangers': 'Accueil des étrangers',
  'francais-langue': 'Apprendre le français', 'appui-aux-employeurs': 'Appui aux employeurs', 'collectivite-etat': 'Collectivités et État'
};

// Modes de candidature d'un employeur (pastilles d'information, jamais des cases à cocher).
var MT_MODES = {
  'spontanee': 'Candidature spontanée',
  'concours': 'Concours',
  'portail': 'Portail du recruteur',
  'interim': 'Intérim',
  'prescripteur': 'Par un conseiller',
  'non-indique': 'Non indiqué par l’entreprise'
};

// Icône (Bootstrap Icons, objet concret, jamais un visage) et exemples de métiers de chaque secteur. Les clés sont celles de data/secteurs.js.
var MT_SECTEURS_AFFICHAGE = {
  'commerce-vente': { icone: 'bi-cart3', exemples: 'caissier, vendeur, employé libre-service' },
  'btp': { icone: 'bi-bricks', exemples: 'maçon, électricien, plombier' },
  'industrie': { icone: 'bi-gear-wide-connected', exemples: 'opérateur, soudeur, cariste' },
  'hotellerie-restauration': { icone: 'bi-cup-hot', exemples: 'serveur, cuisinier, employé d’étage' },
  'agriculture-nature': { icone: 'bi-flower2', exemples: 'ouvrier agricole, jardinier, paysagiste' },
  'transport-logistique': { icone: 'bi-truck', exemples: 'chauffeur, préparateur de commandes' },
  'sante': { icone: 'bi-heart-pulse', exemples: 'aide-soignant, infirmier, ambulancier' },
  'social-personne': { icone: 'bi-house-heart', exemples: 'aide à domicile, auxiliaire de vie' },
  'administration': { icone: 'bi-folder2', exemples: 'secrétaire, agent d’accueil, comptable' },
  'communication-culture': { icone: 'bi-megaphone', exemples: 'chargé de communication, technicien son' },
  'animalier': { icone: 'bi-feather', exemples: 'soigneur, toiletteur, éleveur' },
  'proprete': { icone: 'bi-recycle', exemples: 'agent d’entretien, agent de collecte' },
  'sport-animation': { icone: 'bi-trophy', exemples: 'animateur, éducateur sportif' },
  'numerique': { icone: 'bi-laptop', exemples: 'développeur, technicien de maintenance' },
  'banque-assurance-immobilier': { icone: 'bi-piggy-bank', exemples: 'conseiller clientèle, agent immobilier' },
  'artisanat': { icone: 'bi-tools', exemples: 'menuisier, couturier, céramiste' },
  'artisanat-bouche': { icone: 'bi-egg-fried', exemples: 'boulanger, boucher, pâtissier' },
  'education-formation': { icone: 'bi-book', exemples: 'formateur, assistant d’éducation' },
  'automobile': { icone: 'bi-wrench', exemples: 'mécanicien, carrossier' },
  'securite': { icone: 'bi-shield-check', exemples: 'agent de sécurité, télésurveillance' },
  'coiffure-esthetique': { icone: 'bi-scissors', exemples: 'coiffeur, esthéticien' }
};

// La Bonne Boîte (maquette du 29/12/2026) : le site cherche par métier et par commune, pas par secteur. Trois métiers au plus par secteur, [libellé du bouton, code ROME].
var MT_METIERS_BONNE_BOITE = {
  'commerce-vente': [['Caissier', 'D1505'], ['Employé de libre-service', 'D1507'], ['Vendeur en alimentation', 'D1106']],
  'btp': [['Maçon', 'F1703'], ['Électricien', 'F1602'], ['Plombier', 'F1603']],
  'industrie': [['Opérateur de fabrication', 'H2906'], ['Soudeur', 'H2913'], ['Cariste', 'N1101']],
  'hotellerie-restauration': [['Serveur', 'G1803'], ['Cuisinier', 'G1609'], ['Employé d’étage', 'G1501']],
  'agriculture-nature': [['Ouvrier agricole', 'A1419'], ['Jardinier paysagiste', 'A1208']],
  'transport-logistique': [['Chauffeur poids lourd', 'N4101'], ['Préparateur de commandes', 'N1103'], ['Conducteur-livreur', 'N4105']],
  'sante': [['Aide-soignant', 'J1501'], ['Infirmier', 'J1506'], ['Ambulancier', 'J1305']],
  'social-personne': [['Aide à domicile', 'K1304'], ['Auxiliaire de vie', 'K1311'], ['Garde d’enfant', 'K1303']],
  'administration': [['Secrétaire', 'M1607'], ['Agent d’accueil', 'M1601'], ['Comptable', 'M1203']],
  'communication-culture': [['Chargé de communication', 'E1112'], ['Graphiste', 'E1205']],
  'animalier': [['Soigneur animalier', 'A1506'], ['Toiletteur', 'A1503']],
  'proprete': [['Agent d’entretien', 'K2205'], ['Agent de propreté urbaine', 'K2307'], ['Agent de collecte', 'K2303']],
  'sport-animation': [['Animateur de loisirs', 'G1202'], ['Éducateur sportif', 'G1204']],
  'numerique': [['Développeur web', 'M1855'], ['Technicien informatique', 'M1810']],
  'banque-assurance-immobilier': [['Conseiller en assurance', 'C1102'], ['Conseiller immobilier', 'C1504']],
  'artisanat': [['Menuisier', 'H2206'], ['Couturier', 'B1803']],
  'artisanat-bouche': [['Boulanger', 'D1102'], ['Boucher', 'D1101'], ['Pâtissier', 'D1104']],
  'education-formation': [['Formateur', 'K2111'], ['Surveillant', 'K2104']],
  'automobile': [['Mécanicien', 'I1604'], ['Carrossier', 'I1606']],
  'securite': [['Agent de sécurité', 'K2503']],
  'coiffure-esthetique': [['Coiffeur', 'D1202'], ['Esthéticien', 'D1208']]
};
// Adresse des résultats pour un métier autour d'une commune (code INSEE). `base` vient du registre des liens vérifiés ; chaîne vide si un renseignement manque.
function mtUrlBonneBoite(base, rome, codeCommune) {
  if (!base || !/^[A-N]\d{4}$/.test(String(rome || '')) || !/^\d[0-9AB]\d{3}$/.test(String(codeCommune || ''))) { return ''; }
  return String(base).replace(/\/+$/, '') + '/public/recherche?rome=' + rome + '&citycode=' + codeCommune;
}

// Colonnes des fichiers de données.
var MT_COLONNES_EMPLOYEURS = ['id', 'nature', 'nom', 'secteur', 'etablissements', 'telephone', 'site', 'recrutement', 'modes', 'source', 'date'];
var MT_COLONNES_ZONES = ['zone', 'libelle', 'contenu', 'source', 'date'];
var MT_COLONNES_LIEUX = ['id', 'type', 'nom', 'description', 'commune', 'zone', 'telephone', 'site', 'portee', 'rayons', 'source', 'date', 'mail', 'adresse'];
// Colonnes que les anciennes lignes n'ont pas : les dernières colonnes « mail » et « adresse » peuvent manquer (elles sont alors vides) et ne sont écrites que si elles servent.
var MT_COLONNES_FACULTATIVES_FIN = ['mail', 'adresse'];
function mtNbFacultativesFin(colonnes) { var n = 0; while (n < colonnes.length && MT_COLONNES_FACULTATIVES_FIN.indexOf(colonnes[colonnes.length - 1 - n]) !== -1) { n++; } return n; }
// Complète une ligne lue à qui il manque ses dernières colonnes facultatives.
function mtCompleterFin(parts, colonnes) {
  var n = mtNbFacultativesFin(colonnes);
  while (n && parts.length < colonnes.length && parts.length >= colonnes.length - n) { parts.push(''); }
  return parts;
}
// Les colonnes à écrire : les dernières colonnes facultatives vides sont omises (une ligne sans mail ni adresse garde ses 12 colonnes d'origine).
function mtColonnesAEcrire(colonnes, valeurs) {
  var k = colonnes.length, n = mtNbFacultativesFin(colonnes);
  while (n && k > colonnes.length - n && !String(valeurs[colonnes[k - 1]] == null ? '' : valeurs[colonnes[k - 1]]).trim()) { k--; }
  return colonnes.slice(0, k);
}

// Les rayons de « Comprendre le cadre » qui ont des structures dans « Qui fait quoi » (identifiants des dossiers modules/comprendre-le-cadre/contenu/<rayon>/).
// « fonction-publique » y est depuis le 2026-11-05 : sa tuile de l'accueil a deux choix (les offres publiques, ou les structures qui aident).
var MT_RAYONS = ['accompagnement', 'agriculture', 'armees', 'budget', 'creer', 'emploi', 'employeurs', 'etranger', 'fonction-publique', 'former', 'francais', 'garde', 'handicap', 'jeunes', 'juridique', 'justice', 'logement', 'mobilite', 'parents-separes', 'sante', 'seniors'];
// Rayons dont les structures de la Dordogne sont lues dans contenu/lieux.txt (migration un rayon à la fois, décision de Denis 2026-10-12). Les autres départements
// et les autres rayons gardent la lecture d'origine (collecte du rayon) jusqu'à leur propre migration.
var MT_RAYONS_MIGRES = ['logement', 'accompagnement', 'mobilite', 'budget', 'jeunes', 'garde', 'handicap', 'former', 'emploi', 'juridique', 'justice', 'sante', 'seniors', 'creer', 'francais', 'etranger', 'employeurs', 'armees', 'agriculture', 'parents-separes', 'fonction-publique'];
var MT_PORTEES = ['national', 'region', '24', '87'];

// LES DÉPARTEMENTS DU MODULE : la SEULE source de leurs noms et de leurs formes grammaticales. Aucun texte de l'interface n'écrit « Dordogne » ou « Haute-Vienne » en dur :
// tout est construit à partir de cette table et du département choisi par la personne. Ajouter un département = ajouter une ligne ici, un fichier communes-XX.txt et ses structures.
//   nom : le nom ; code : le numéro ; le : « la Dordogne » ; en : « en Dordogne » (titres, messages) ; dans : « dans la Dordogne » (phrases) ; exemple : un exemple pour le champ commune ;
//   communes : le fichier de ses communes ; ouvert : false tant que ses listes ne sont pas prêtes (la personne voit alors la phrase « pas encore de liste », qui dit où elles existent).
var MT_DEPARTEMENTS = {
  '24': { code: '24', nom: 'Dordogne', le: 'la Dordogne', en: 'en Dordogne', dans: 'dans la Dordogne', exemple: 'Bergerac ou 24100', communes: 'communes-24.txt', ouvert: true },
  '87': { code: '87', nom: 'Haute-Vienne', le: 'la Haute-Vienne', en: 'dans la Haute-Vienne', dans: 'dans la Haute-Vienne', exemple: 'Limoges ou 87000', communes: 'communes-87.txt', ouvert: true }
};
var MT_DEPARTEMENT_PAR_DEFAUT = '24';

function mtDepartement(dep) { return MT_DEPARTEMENTS[dep] || null; }
function mtDepartementOuvert(dep) { var d = mtDepartement(dep); return !!(d && d.ouvert); }
// Par ordre alphabétique des noms (jamais selon l'ordre des numéros : une liste ne doit pas avoir l'air d'un classement).
function mtDepartementsOuverts() { return Object.keys(MT_DEPARTEMENTS).map(function (k) { return MT_DEPARTEMENTS[k]; }).filter(function (d) { return d.ouvert; }).sort(function (x, y) { return x.nom.localeCompare(y.nom, 'fr'); }); }
function mtMajuscule(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
// « la Dordogne », « la Dordogne et la Haute-Vienne », « la Dordogne, la Haute-Vienne et la Creuse ».
function mtNomsDesDepartementsOuverts() {
  var l = mtDepartementsOuverts().map(function (d) { return d.le; });
  return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : (l[0] || '');
}
// Ce que voit une personne dont le département n'a pas (encore) de liste : jamais une impasse, toujours où les listes existent.
function mtPhraseTerritoireNonCouvert(dep) {
  var d = mtDepartement(dep), ou = mtNomsDesDepartementsOuverts();
  return 'Nous n’avons pas encore de liste pour ' + (d ? d.le : 'votre territoire') + '.' + (ou ? ' Elle existe pour ' + ou + ', et s’étend petit à petit.' : ' Elle s’étend petit à petit.');
}
// Une commune appartient au département dont le numéro commence son code INSEE.
function mtCommunesDuDepartement(communes, dep) {
  return communes.filter(function (c) { return String(c.code || '').indexOf(String(dep)) === 0; });
}
// Les employeurs qui ont au moins un établissement dans ce département, avec SEULEMENT leurs établissements de ce département (une enseigne présente dans deux départements
// apparaît dans les deux listes, avec les communes de chacun). Une commune est retrouvée par son nom (aucun nom n'est commun aux départements du module : un test le vérifie).
function mtEmployeursDuDepartement(employeurs, communes, dep) {
  var dans = {};
  mtCommunesDuDepartement(communes, dep).forEach(function (c) { dans[c.cle] = true; });
  var sortie = [];
  employeurs.forEach(function (e) {
    var ici = e.etablissementsListe.filter(function (x) { return dans[mtNormaliser(x.commune)]; });
    if (ici.length) { var copie = Object.assign({}, e); copie.etablissementsListe = ici; sortie.push(copie); }
  });
  return sortie;
}

// ---------- Employeurs des départements voisins (consigne 1191) ----------
var MT_RAYON_VOISINS_KM = 20;
var MT_NOMS_DEPARTEMENTS_VOISINS = { '16': 'Charente', '17': 'Charente-Maritime', '19': 'Corrèze', '23': 'Creuse', '24': 'Dordogne', '33': 'Gironde', '36': 'Indre', '46': 'Lot', '47': 'Lot-et-Garonne', '86': 'Vienne', '87': 'Haute-Vienne' };

// Fichier des positions : « code INSEE | commune | codes postaux | latitude | longitude ».
function mtParserPositions(texte) {
  var lignes = mtParserRegistre(texte, ['code', 'nom', 'cp', 'lat', 'lon']).lignes;
  lignes.forEach(function (c) { c.codesPostaux = c.cp.split(/\s+/).filter(Boolean); c.cle = mtNormaliser(c.nom); c.lat = parseFloat(c.lat); c.lon = parseFloat(c.lon); });
  return lignes;
}
// Distance à vol d'oiseau entre deux positions, en kilomètres.
function mtDistanceKm(a, b) {
  var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  var h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.pow(Math.sin(dLon / 2), 2);
  return 12742 * Math.asin(Math.sqrt(h));
}
// La commune d'un établissement. Deux communes voisines peuvent porter le même nom : le code postal de l'adresse tranche, sinon la plus proche est gardée.
function mtPositionDe(parCle, etablissement, depuis) {
  var candidates = parCle[mtNormaliser(etablissement.commune)] || [];
  var cp = /\b\d{5}\b/.exec(etablissement.adresse || '');
  if (cp) {
    var exactes = candidates.filter(function (c) { return c.codesPostaux.indexOf(cp[0]) !== -1; });
    if (exactes.length) { candidates = exactes; }
  }
  return candidates.slice().sort(function (a, b) { return mtDistanceKm(depuis, a) - mtDistanceKm(depuis, b); })[0] || null;
}
// Les employeurs à 20 km au plus de la commune de la personne, hors de son département. Rend des copies (établissements proches seulement, avec km, département et code postal), les plus proches d'abord.
function mtEmployeursVoisins(employeurs, positions, codeCommune, dep, rayonKm) {
  var parCle = {}, depuis = null;
  (positions || []).forEach(function (c) { (parCle[c.cle] = parCle[c.cle] || []).push(c); if (c.code === codeCommune) { depuis = c; } });
  if (!depuis) { return []; }
  var rayon = rayonKm || MT_RAYON_VOISINS_KM, vus = {}, sortie = [];
  (employeurs || []).forEach(function (e) {
    if (vus[e.id]) { return; }
    var proches = [];
    e.etablissementsListe.forEach(function (x) {
      var c = mtPositionDe(parCle, x, depuis);
      if (!c || c.code.indexOf(String(dep)) === 0) { return; }
      var km = mtDistanceKm(depuis, c);
      if (km <= rayon) { proches.push({ commune: c.nom, km: km, dep: c.code.slice(0, 2), cp: c.codesPostaux[0] || '' }); }
    });
    if (!proches.length) { return; }
    proches.sort(function (a, b) { return a.km - b.km; });
    vus[e.id] = true;
    sortie.push({ employeur: e, km: proches[0].km, commune: proches[0].commune, dep: proches[0].dep, cp: proches[0].cp });
  });
  return sortie.sort(function (a, b) { return a.km - b.km || a.employeur.nom.localeCompare(b.employeur.nom, 'fr', { sensitivity: 'base' }); });
}
function mtDistanceAffichee(km) { return km < 1.5 ? 'à 1 km environ ou moins' : 'à ' + Math.round(km) + ' km environ'; }

// Sous-branches de « Social » dans le module (chacune lit les structures d'un rayon de « Comprendre le cadre »).
var MT_SOUS_BRANCHES = {
  social: [
    { id: 'logement', libelle: 'Logement', icone: 'bi-house', rayon: 'logement', sousTitre: 'Hébergement, aides, garanties' },
    { id: 'mobilite', libelle: 'Mobilité', icone: 'bi-car-front', rayon: 'mobilite', sousTitre: 'Permis, garage solidaire, transports' },
    { id: 'accompagnement', libelle: 'Accompagnement', icone: 'bi-signpost-split', rayon: 'accompagnement', sousTitre: 'France Travail, Mission locale, insertion' },
    { id: 'budget', libelle: 'Budget et aides', icone: 'bi-cash-coin', rayon: 'budget', sousTitre: 'Dettes, droits, aide alimentaire' },
    { id: 'handicap', libelle: 'Handicap', icone: 'bi-universal-access-circle', rayon: 'handicap', sousTitre: 'MDPH, Cap emploi, aides' },
    { id: 'emploi', libelle: 'Contrats et droit du travail', icone: 'bi-briefcase', rayon: 'emploi', sousTitre: 'Inspection du travail, prud’hommes' }
  ],
  formation: [
    { id: 'former', libelle: 'Se former et se reconvertir', icone: 'bi-mortarboard', rayon: 'former', sousTitre: 'Conseil, VAE, formations pour adultes' },
    { id: 'jeunes', libelle: 'Moins de 26 ans', icone: 'bi-person-walking', rayon: 'jeunes', sousTitre: 'Écoles, parcours, information jeunesse' }
  ],
  'accueil-langue': [
    { id: 'francais', libelle: 'Apprendre le français', icone: 'bi-chat-left-text', rayon: 'francais', sousTitre: 'Ateliers, cours, savoirs de base' },
    { id: 'etranger', libelle: 'Venir de l\u2019étranger', icone: 'bi-file-earmark-person', rayon: 'etranger', sousTitre: 'Titre de séjour, asile, diplômes' }
  ],
  'appui-employeurs': [
    { id: 'employeurs', libelle: 'Appui aux employeurs', icone: 'bi-building', rayon: 'employeurs', sousTitre: 'Cotisations, santé au travail, aides à l\u2019embauche' }
  ],
  creer: [
    { id: 'creer', libelle: 'Créer son activité', icone: 'bi-rocket-takeoff', rayon: 'creer', sousTitre: 'Chambres consulaires, microcrédit, coopératives' },
    { id: 'agriculture', libelle: 'S’installer en agriculture', icone: 'bi-flower2', rayon: 'agriculture', sousTitre: 'Chambre d’agriculture, MSA, aides à l’installation' }
  ],
  // Fonction publique : un écran à deux choix (décision de Denis 2026-11-05, maquette docs/MAQUETTE_FONCTION_PUBLIQUE_QUI_FAIT_QUOI_2026-11-05.html).
  // « versOffres » : la tuile ouvre l'écran des offres publiques d'avant, sans rayon ni compteur.
  'fonction-publique': [
    { id: 'offres-publiques', libelle: 'Les offres des employeurs publics', icone: 'bi-briefcase', versOffres: true, sousTitre: 'Mairies, hôpitaux, État, collectivités : leurs offres d’emploi' },
    { id: 'fonction-publique', libelle: 'Qui peut m’aider', titre: 'Fonction publique : qui peut m’aider', libelleCadre: 'Fonction publique', icone: 'bi-signpost-split', rayon: 'fonction-publique', sousTitre: 'Centres de gestion, concours, conseillers carrière' }
  ],
  armees: [
    { id: 'armees', libelle: 'Armées', icone: 'bi-shield', rayon: 'armees', sousTitre: 'Centres d’information et de recrutement' }
  ],
  'droits-justice': [
    { id: 'juridique', libelle: 'Questions juridiques', icone: 'bi-file-earmark-text', rayon: 'juridique', sousTitre: 'Accès au droit, avocats, victimes' },
    { id: 'justice', libelle: 'Sortie de détention et justice', icone: 'bi-door-open', rayon: 'justice', sousTitre: 'SPIP, casier, hébergement' }
  ],
  'vie-pratique': [
    { id: 'garde', libelle: 'Garde d\u2019enfant', icone: 'bi-balloon', rayon: 'garde', sousTitre: 'Crèches, PMI, aides à la garde' },
    { id: 'sante', libelle: 'Santé', icone: 'bi-bandaid', rayon: 'sante', sousTitre: 'Assurance maladie, médecin traitant' },
    { id: 'seniors', libelle: 'Retraite et seniors', icone: 'bi-sunset', rayon: 'seniors', sousTitre: 'Relevé de carrière, demande de retraite' },
    { id: 'parents-separes', libelle: 'Parents séparés', icone: 'bi-people', rayon: 'parents-separes', sousTitre: 'Pension alimentaire, impayés, aides de la Caf' }
  ]
};

// ------------------------------------------------------------
// Texte et dates
// ------------------------------------------------------------

function mtNormaliser(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

var MT_RE_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// Nombre de mois entiers écoulés entre deux dates AAAA-MM-JJ (null si l'une est invalide).
function mtMoisEcoules(dateIso, aujourdhuiIso) {
  if (!MT_RE_DATE.test(dateIso || '') || !MT_RE_DATE.test(aujourdhuiIso || '')) { return null; }
  var a = dateIso.split('-').map(Number), b = aujourdhuiIso.split('-').map(Number);
  var mois = (b[0] - a[0]) * 12 + (b[1] - a[1]);
  if (b[2] < a[2]) { mois -= 1; }
  return mois;
}

// 'sans-date' | 'recente' | 'a-reverifier' (plus de 12 mois) | 'future' (date après aujourd'hui : donnée invalide)
function mtFraicheur(dateIso, aujourdhuiIso) {
  var m = mtMoisEcoules(dateIso, aujourdhuiIso);
  if (m === null) { return 'sans-date'; }
  if (m < 0) { return 'future'; }
  return (m >= MT_VALIDITE_MOIS) ? 'a-reverifier' : 'recente';
}

// Un site cliquable ne s'affiche que si la ligne est datée de moins de 12 mois. Un numéro de téléphone que nous avons s'affiche toujours, sans limite de durée
// (consigne 833, Denis, 12/12/2026 : « si on a le numéro, on l'affiche » ; le bouton « Signaler une erreur ou un changement » est le recours).
function mtContactAffichable(ligne, aujourdhuiIso) {
  var ok = mtFraicheur(ligne && ligne.date, aujourdhuiIso) === 'recente';
  return { site: ok && !!(ligne && ligne.site), telephone: !!(ligne && ligne.telephone), recrutement: ok && !!(ligne && ligne.recrutement) };
}

// ------------------------------------------------------------
// Lecture des fichiers texte (une ligne = une fiche, colonnes séparées par « | », commentaires « # »)
// ------------------------------------------------------------

function mtParserRegistre(texte, colonnes) {
  var lignes = [], erreurs = [];
  String(texte || '').split(/\r?\n/).forEach(function (brut, i) {
    var l = brut.trim();
    if (!l || l.charAt(0) === '#') { return; }
    // Une colonne vide s'écrit « | | » ; la dernière colonne peut aussi rester vide (« ... | »).
    var parts = l.split(/\s*\|\s*/).map(function (p) { return p.trim(); });
    // Anciennes lignes des structures : les colonnes « mail » et « adresse » (les dernières) peuvent manquer, elles sont alors vides.
    mtCompleterFin(parts, colonnes);
    if (parts.length !== colonnes.length) {
      erreurs.push('ligne ' + (i + 1) + ' : ' + parts.length + ' colonnes au lieu de ' + colonnes.length);
      return;
    }
    var o = { _ligne: i + 1 };
    colonnes.forEach(function (c, k) { o[c] = parts[k]; });
    lignes.push(o);
  });
  return { lignes: lignes, erreurs: erreurs };
}

// Établissements d'un employeur : « Commune:adresse ; Commune:adresse », chacun avec un numéro facultatif à la fin : « Commune:adresse:05 53 00 00 00 ».
// Le dernier morceau après un « : » est un numéro quand il ne contient que des chiffres, des espaces, des points ou un « + » ; sinon il fait partie de l'adresse.
var MT_RE_TELEPHONE_BRUT = /^\+?\d[\d .]*$/;
function mtParserEtablissements(champ) {
  return String(champ || '').split(';').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
    var k = x.indexOf(':');
    if (k < 0) { return { commune: x, adresse: '', telephone: '' }; }
    var commune = x.slice(0, k).trim(), reste = x.slice(k + 1), telephone = '', dernier = reste.lastIndexOf(':');
    if (dernier >= 0 && MT_RE_TELEPHONE_BRUT.test(reste.slice(dernier + 1).trim())) { telephone = reste.slice(dernier + 1).trim(); reste = reste.slice(0, dernier); }
    return { commune: commune, adresse: reste.trim(), telephone: telephone };
  });
}
// L'inverse : la liste d'établissements ({ commune, adresse, telephone }) écrite comme dans le fichier.
function mtEtablissementsEnTexte(liste) {
  return (liste || []).map(function (e) { return e.commune + ':' + (e.adresse || '') + (e.telephone ? ':' + e.telephone : ''); }).join(' ; ');
}

// ---------- Magasins générés (consigne 303) ----------
// Le fichier contenu/magasins-generes.txt est PRODUIT par scripts/genererMagasinsSirene.js (jamais écrit à la main) : « identifiant de l'enseigne | Commune:adresse ; Commune:adresse ».
// Il complète les établissements saisis à la main dans employeurs.txt : la saisie manuelle l'emporte toujours, sans doublon.
var MT_MOTS_VOIE_NEUTRES = { rue: 1, avenue: 1, av: 1, ave: 1, route: 1, rte: 1, chemin: 1, che: 1, boulevard: 1, bd: 1, place: 1, pl: 1, impasse: 1, allee: 1, de: 1, du: 1, des: 1, la: 1, le: 1, les: 1, l: 1, d: 1, et: 1, en: 1, sur: 1,
  cedex: 1, centre: 1, commercial: 1, cc: 1, c: 1, cial: 1, ccial: 1, zone: 1, za: 1, zi: 1, zac: 1, lieu: 1, dit: 1, lieudit: 1, ld: 1, bp: 1 };
function _mtCleAdresse(adresse, commune) {
  var mots = mtNormaliser(adresse).split(' ').filter(Boolean), nomsCommune = {};
  mtNormaliser(commune).split(' ').forEach(function (m) { if (m) { nomsCommune[m] = true; } });
  var nombres = [], noms = [];
  mots.forEach(function (m) {
    if (/^\d{5}$/.test(m) || MT_MOTS_VOIE_NEUTRES[m] || nomsCommune[m]) { return; }
    if (/^\d+$/.test(m)) { nombres.push(m); } else { noms.push(m); }
  });
  return { nombres: nombres, noms: noms };
}
// Deux adresses désignent-elles le même magasin ? Mêmes numéros s'il y en a des deux côtés, et assez de mots de rue en commun (ni l'un ni l'autre ne doit être vide de mots).
function mtMemeAdresse(a, b, commune) {
  var x = _mtCleAdresse(a, commune), y = _mtCleAdresse(b, commune);
  if (!x.noms.length && !x.nombres.length) { return false; }
  if (!y.noms.length && !y.nombres.length) { return false; }
  if (x.nombres.length && y.nombres.length && !x.nombres.some(function (n) { return y.nombres.indexOf(n) !== -1; })) { return false; }
  if (!x.noms.length || !y.noms.length) { return x.nombres.length > 0 && y.nombres.length > 0; }
  var commun = x.noms.filter(function (m) { return y.noms.indexOf(m) !== -1; }).length;
  return commun / Math.min(x.noms.length, y.noms.length) >= 0.6;
}
function mtParserMagasinsGeneres(texte) {
  var parId = {};
  String(texte || '').split(/\r?\n/).forEach(function (ligne) {
    if (!ligne.trim() || ligne.charAt(0) === '#') { return; }
    var k = ligne.indexOf(' | ');
    if (k < 0) { return; }
    var id = ligne.slice(0, k).trim();
    if (id) { parId[id] = mtParserEtablissements(ligne.slice(k + 3)); }
  });
  return parId;
}
// Date du relevé (AAAA-MM-JJ), lue dans l'en-tête du fichier « Relevé du AAAA-MM-JJ » ; vide si absente.
function mtDateReleveMagasins(texte) {
  var m = /Relevé du (\d{4}-\d{2}-\d{2})/.exec(String(texte || ''));
  return m ? m[1] : '';
}
// Deux écritures d’une même adresse dans la même commune : le numéro local du magasin le dit. Les numéros nationaux (08, 09) ne prouvent rien.
function mtMemeNumeroDeMagasin(a, b) {
  var x = String(a || '').replace(/\D/g, ''), y = String(b || '').replace(/\D/g, '');
  return x.length === 10 && x === y && !/^0[89]/.test(x);
}
// Ajoute les magasins générés aux enseignes du registre (mêmes objets, établissements complétés). Retourne le nombre de magasins ajoutés.
function mtFusionnerMagasins(employeurs, parId) {
  var ajoutes = 0;
  (employeurs || []).forEach(function (e) {
    var gen = parId && parId[e.id];
    if (!gen || !gen.length || e.nature !== 'enseigne') { return; }
    var liste = (e.etablissementsListe || []).slice(), communesGen = {};
    gen.forEach(function (g) { communesGen[mtNormaliser(g.commune)] = true; });
    // Une commune connue sans adresse ni numéro est remplacée par les adresses trouvées ; avec un numéro, elle reste.
    liste = liste.filter(function (x) { return !(communesGen[mtNormaliser(x.commune)] && !String(x.adresse || '').trim() && !String(x.telephone || '').trim()); });
    var ajoutesFiche = 0;
    gen.forEach(function (g) {
      var cle = mtNormaliser(g.commune);
      var connu = liste.filter(function (x) { return mtNormaliser(x.commune) === cle && (mtMemeAdresse(x.adresse, g.adresse, g.commune) || mtMemeNumeroDeMagasin(x.telephone, g.telephone)); })[0];
      var deja = !!connu;
      // Un magasin saisi à la main sans numéro reçoit celui du relevé ; un numéro saisi à la main n'est jamais remplacé.
      if (connu && !connu.telephone && g.telephone) { connu.telephone = g.telephone; connu.telephoneReleve = true; }
      if (!deja) { liste.push({ commune: g.commune, adresse: g.adresse, telephone: g.telephone || '', genere: true }); ajoutes++; ajoutesFiche++; }
    });
    if (ajoutesFiche) {
      // Le numéro de la fiche est celui du ou des magasins saisis à la main : il ne doit pas passer pour celui de tous les magasins ajoutés.
      var manuels = liste.filter(function (x) { return !x.genere; });
      if (e.telephone) {
        // Un seul magasin saisi : le numéro lui revient. Plusieurs : le numéro reste sur la fiche, présenté comme celui d'UN magasin (jamais de tous).
        if (manuels.length === 1 && !manuels[0].telephone) { manuels[0].telephone = e.telephone; e.telephone = ''; }
        else { e.telephoneUnMagasin = true; }
      }
      e.nbMagasinsGeneres = ajoutesFiche;
    }
    e.etablissementsListe = liste;
  });
  return ajoutes;
}

function mtParserModes(champ) {
  return String(champ || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}

function mtParserEmployeurs(texte) {
  var r = mtParserRegistre(texte, MT_COLONNES_EMPLOYEURS);
  r.lignes.forEach(function (e) { e.etablissementsListe = mtParserEtablissements(e.etablissements); e.modesListe = mtParserModes(e.modes); });
  return r;
}

// Marque « Via prospection » (décisions de Denis, 2026-10-19) : une fiche venue de l'outil de prospection porte « Via prospection ; » au DÉBUT de sa colonne source.
// C'est l'UNIQUE façon de la reconnaître (aucune colonne en plus). Ces fiches ne se mélangent jamais aux autres : rubrique à part (mtSeparerProspection).
var MT_MARQUE_PROSPECTION = 'Via prospection';
var MT_RE_MARQUE_PROSPECTION = /^Via prospection ;/;
// Message « agences nombreuses » (décision de Denis, 2026-10-30, maquette docs/MAQUETTE_MESSAGE_AGENCES_NOMBREUSES_2026-10-30.html, formulation A) : une enseigne de banque, d'assurance ou d'immobilier
// n'a pas ses agences listées ; la personne est renvoyée vers le site de l'enseigne. Les magasins gardent leurs adresses. Règle par secteur, aucune colonne en plus dans les fichiers.
var MT_SECTEURS_AGENCES_NOMBREUSES = ['banque-assurance-immobilier'];
var MT_MESSAGE_AGENCES_NOMBREUSES = 'Cette enseigne a beaucoup d’agences dans nos deux départements. Pour trouver la plus proche de chez vous, cherchez-la sur le site de l’enseigne, puis contactez-la directement.';
function mtMessageAgencesNombreuses(employeur) {
  return (employeur && employeur.nature === 'enseigne' && MT_SECTEURS_AGENCES_NOMBREUSES.indexOf(employeur.secteur) !== -1) ? MT_MESSAGE_AGENCES_NOMBREUSES : '';
}
function mtViaProspection(employeur) { return MT_RE_MARQUE_PROSPECTION.test(String((employeur && employeur.source) || '').trim()); }
// Marque « Petit employeur local » (recensement par commune, décisions 3, 4 et 6 de Denis du 28/11/2026, maquette docs/MAQUETTE_PETITS_EMPLOYEURS_LOCAUX_2026-11-28.html) :
// une petite entreprise de proximité sans site internet, relevée dans le répertoire officiel des entreprises, porte « Petit employeur local ; » au DÉBUT de sa colonne source.
// Elle reste dans les listes habituelles (pas de rubrique à part) ; la carte et la fiche montrent une pastille et l'encart « Petite entreprise sans site internet ».
var MT_MARQUE_PETIT_EMPLOYEUR = 'Petit employeur local';
var MT_RE_MARQUE_PETIT_EMPLOYEUR = /^Petit employeur local ;/;
function mtPetitEmployeur(employeur) { return MT_RE_MARQUE_PETIT_EMPLOYEUR.test(String((employeur && employeur.source) || '').trim()); }
// { normaux, prospection } : chaque fiche est dans UNE SEULE des deux listes.
function mtSeparerProspection(employeurs) {
  var r = { normaux: [], prospection: [] };
  (employeurs || []).forEach(function (e) { (mtViaProspection(e) ? r.prospection : r.normaux).push(e); });
  return r;
}

// Fichier des communes : « code INSEE | commune | codes postaux | code intercommunalité | intercommunalité ».
function mtParserCommunes(texte) {
  var r = mtParserRegistre(texte, ['code', 'nom', 'cp', 'epci', 'epciNom']);
  r.lignes.forEach(function (c) { c.codesPostaux = c.cp.split(/\s+/).filter(Boolean); c.cle = mtNormaliser(c.nom); });
  return r;
}

// ------------------------------------------------------------
// Commune de la personne (décision D9 : un champ sur la page, jamais une fenêtre)
// ------------------------------------------------------------

// Cherche une commune par son nom (sans accents ni majuscules) ou par un code postal. Rend { statut: 'trouvee' | 'plusieurs' | 'inconnue', communes }.
function mtTrouverCommune(communes, saisie) {
  var q = mtNormaliser(saisie);
  if (!q) { return { statut: 'inconnue', communes: [] }; }
  var exactes = communes.filter(function (c) { return c.cle === q; });
  if (exactes.length === 1) { return { statut: 'trouvee', communes: exactes }; }
  if (/^\d{5}$/.test(q)) {
    var parCp = communes.filter(function (c) { return c.codesPostaux.indexOf(q) !== -1; });
    if (parCp.length === 1) { return { statut: 'trouvee', communes: parCp }; }
    if (parCp.length > 1) { return { statut: 'plusieurs', communes: parCp }; }
    return { statut: 'inconnue', communes: [] };
  }
  var debut = communes.filter(function (c) { return c.cle.indexOf(q) === 0; });
  if (debut.length === 1) { return { statut: 'trouvee', communes: debut }; }
  if (debut.length > 1 && debut.length <= 8) { return { statut: 'plusieurs', communes: debut }; }
  return { statut: 'inconnue', communes: [] };
}

// Vrai si l'un des établissements de l'employeur est dans la même intercommunalité que la personne (information, jamais un classement).
// Recherche d'une commune pendant la saisie : début du nom (l'article « Le, La, Les, L' » peut être omis) ou début du code postal. Saisie vide : rien.
function mtCommuneCorrespond(nom, codesPostaux, saisie) {
  var q = mtNormaliser(saisie), n = mtNormaliser(nom);
  if (!q) { return false; }
  if (/^\d+$/.test(q)) { return (codesPostaux || []).some(function (cp) { return cp.indexOf(q) === 0; }); }
  return n.indexOf(q) === 0 || n.replace(/^(le|la|les|l) /, '').indexOf(q) === 0;
}

function mtDansMonIntercommunalite(employeur, communes, communePersonne) {
  if (!communePersonne || !communePersonne.epci) { return false; }
  return employeur.etablissementsListe.some(function (e) {
    var c = communes.filter(function (x) { return x.cle === mtNormaliser(e.commune); })[0];
    return !!c && c.epci === communePersonne.epci;
  });
}

// ------------------------------------------------------------
// Listes et recherche
// ------------------------------------------------------------

// Tri alphabétique (jamais un classement implicite).
function mtTrierAlphabetique(employeurs) {
  return employeurs.slice().sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }); });
}

function mtEmployeursDuSecteur(employeurs, cleSecteur, nature) {
  return mtTrierAlphabetique(employeurs.filter(function (e) {
    return e.secteur === cleSecteur && (!nature || e.nature === nature);
  }));
}

function mtCompterParSecteur(employeurs) {
  var n = {};
  employeurs.forEach(function (e) { n[e.secteur] = (n[e.secteur] || 0) + 1; });
  return n;
}

// Pagination simple : { page: lignes affichées, total, restants } ; « Afficher les 10 suivants » seulement si restants > 0.
function mtPaginer(liste, nbAffiches) {
  var n = Math.max(MT_PAGE_TAILLE, nbAffiches || MT_PAGE_TAILLE);
  return { page: liste.slice(0, n), total: liste.length, restants: Math.max(0, liste.length - n), nbAffiches: Math.min(n, liste.length) };
}

// Recherche : nom de l'employeur, libellé du secteur, exemples de métiers, communes d'établissement. `secteurs` = [{cle, libelle}].
function mtRechercherEmployeurs(employeurs, secteurs, requete) {
  var q = mtNormaliser(requete);
  if (q.length < 2) { return []; }
  var libelle = {};
  secteurs.forEach(function (s) { libelle[s.cle] = s.libelle; });
  return mtTrierAlphabetique(employeurs.filter(function (e) {
    var affich = MT_SECTEURS_AFFICHAGE[e.secteur] || {};
    var champs = [e.nom, libelle[e.secteur], affich.exemples].concat(e.etablissementsListe.map(function (x) { return x.commune; }));
    return champs.some(function (c) { return mtNormaliser(c).indexOf(q) !== -1; });
  }));
}

// Secteurs dont le libellé ou les exemples de métiers correspondent à la requête (pour « Un secteur ou un métier »).
function mtRechercherSecteurs(secteurs, requete) {
  var q = mtNormaliser(requete);
  if (q.length < 2) { return []; }
  return secteurs.filter(function (s) {
    var affich = MT_SECTEURS_AFFICHAGE[s.cle] || {};
    return mtNormaliser(s.libelle).indexOf(q) !== -1 || mtNormaliser(affich.exemples).indexOf(q) !== -1;
  });
}

// ------------------------------------------------------------
// Structures (lieux) : « id | type | nom | description | commune | zone | téléphone | site | portée | rayons | source | date »
// ------------------------------------------------------------

function mtParserLieux(texte) {
  var r = mtParserRegistre(texte, MT_COLONNES_LIEUX);
  r.lignes.forEach(function (l) { l.rayonsListe = String(l.rayons || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); });
  return r;
}

function mtRayonMigre(rayon) { return MT_RAYONS_MIGRES.indexOf(rayon) !== -1; }

// Marque « Petite structure » (chantier docs/CHANTIER_PETITES_STRUCTURES_2026-10-19.md, décision D3 de Denis) : une structure venue de l'outil de veille, petite et locale,
// porte « Petite structure ; » au DÉBUT de sa colonne source (aucune colonne en plus, même patron que « Via prospection » pour les employeurs).
var MT_MARQUE_PETITE_STRUCTURE = 'Petite structure';
var MT_RE_MARQUE_PETITE_STRUCTURE = /^Petite structure ;/;
function mtPetiteStructure(lieu) { return MT_RE_MARQUE_PETITE_STRUCTURE.test(String((lieu && lieu.source) || '').trim()); }
var MT_RE_MAIL = /^[^\s@|;,]+@[^\s@|;,]+\.[A-Za-z]{2,}$/;

// Les structures qu'affiche un rayon de « Comprendre le cadre » (tri alphabétique par nom : jamais un classement).
function mtLieuxDuRayon(lieux, rayon) {
  return lieux.filter(function (l) { return l.rayonsListe.indexOf(rayon) !== -1; })
    .sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }); });
}

// Même forme que les structures lues dans la collecte d'un rayon : { titre, detail, url, verifie, date, portee }. Le lien n'est cliquable que si la ligne est datée de moins de 12 mois.
function mtLieuEnStructure(lieu, aujourdhuiIso, commune) {
  var ok = mtFraicheur(lieu.date, aujourdhuiIso) === 'recente';
  // Mail et adresse : montrés seulement avec une date de moins de 12 mois. Le téléphone s'affiche toujours (consigne 833).
  return { id: lieu.id, pointCarte: lieu.pointCarte || '', titre: lieu.nom, detail: lieu.description, commune: lieu.commune || '', telephone: lieu.telephone || '', mail: ok ? (lieu.mail || '') : '', adresse: ok ? (lieu.adresse || '') : '', petite: mtPetiteStructure(lieu), enAttente: !!lieu.enAttente, coordonnees: ok && !!(lieu.telephone || lieu.mail || lieu.adresse || lieu.site), url: (ok && lieu.site) ? lieu.site : '', verifie: ok && !!lieu.site, date: ok ? lieu.date : '', portee: lieu.portee, type: lieu.type, couvre: mtZoneCouvre(lieu.zone, commune) };
}

// ------------------------------------------------------------
// CARTE D'UNE STRUCTURE : UNE SEULE pour « Comprendre le cadre » (Près de chez moi) ET « Qui fait quoi » (brique B.31, chantier petites structures, 2026-10-19).
// s = { titre, detail, type, commune, telephone, mail, url, verifie, date, couvre, petite, coordonnees } (voir mtLieuEnStructure). Une structure venue d'une collecte
// (sans téléphone ni mail) est acceptée : seuls les champs présents s'affichent. Mail et site ne sont jamais présents sans une date de moins de 12 mois ; le téléphone reste (consigne 833).
// o = { dateFr: fonction de mise en forme d'une date, communeAffichee: « Bergerac (24100) », texteNonVerifie }
// ------------------------------------------------------------
function mtEchapperHtml(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function mtHrefTelephone(t) { return 'tel:' + String(t || '').replace(/[^\d+]/g, ''); }
// Adresse : un lien qui ouvre la carte (nouvel onglet ; sur un téléphone ou une tablette, l'application de cartes). Seul ce qui est public (nom et adresse de la structure) est transmis.
function mtUrlCarte(adresse) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse); }
// Téléphone : le numéro n'est un lien (il compose) que sur un téléphone portable ; sur tablette et ordinateur, un simple texte, car un clic n'y ouvrirait rien d'utile.
function mtEstTelephone() {
  try { return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches && /iPhone|Mobi/i.test(window.navigator.userAgent || '')); } catch (e) { return false; }
}
// Téléphone et tablette (écran tactile) : seuls appareils où un bouton « Écrire » ouvre en général une messagerie utilisable ; sur ordinateur (souvent partagé) l'adresse reste écrite, à recopier.
function mtEstTactile() {
  try { return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches); } catch (e) { return false; }
}
// Le numéro tient toujours sur UNE seule ligne (espaces insécables). Sur ordinateur et tablette il reste du texte ; sur un téléphone, il est écrit DANS un bouton « Appeler le 05 53 ... » qui compose
// (consigne 146 : plus de ligne de texte cliquable ; précision de Denis du 07/11/2026 : sur portable, un clic sur le numéro appelle). `appel` : true = avec le bouton (défaut : selon l'appareil).
function mtTelephoneAffiche(tel, appel, options) {
  var num = mtEchapperHtml(tel).replace(/ /g, '&nbsp;');
  if (appel === undefined) { appel = mtEstTelephone(); }
  var grand = !!(options && options.grand);   // grand : le numéro d'urgence mis en avant (ex. 3114), bouton grand format
  return appel
    ? '<a class="btn ' + (grand ? 'btn-lg fw-bold' : 'btn-sm') + ' btn-outline-primary" style="white-space:nowrap" href="' + mtEchapperHtml(mtHrefTelephone(tel)) + '"><i class="bi bi-telephone-outbound"></i> Appeler le ' + num + '</a>'
    : '<span style="white-space:nowrap">' + num + '</span>';
}
// L'adresse mail reste écrite ; sur téléphone et tablette, un bouton « Écrire » ouvre la messagerie. `ecrire` : true = avec le bouton (défaut : selon l'appareil).
function mtMailAffiche(mail, ecrire) {
  if (ecrire === undefined) { ecrire = mtEstTactile(); }
  return '<span class="text-break">' + mtEchapperHtml(mail) + '</span>' +
    (ecrire ? ' <a class="btn btn-sm btn-outline-primary ms-1" href="mailto:' + mtEchapperHtml(mail) + '"><i class="bi bi-envelope"></i> Écrire</a>' : '');
}
// Les boutons communs (modules/boutons-communs/logique.js) : script global dans le navigateur, require sous Node (tests).
function _mtBoutons() {
  var b = typeof boutonExterneHtml === 'function' ? null : require('../boutons-communs/logique.js');
  return b
    ? { externe: b.boutonExterneHtml, adresse: b.adresseAvecCarteHtml, libelleSite: b.libelleSiteStructure }
    : { externe: boutonExterneHtml, adresse: adresseAvecCarteHtml, libelleSite: libelleSiteStructure };
}
function mtCarteStructureHtml(s, o) {
  o = o || {};
  var bc = _mtBoutons();
  var e = mtEchapperHtml, dateFr = o.dateFr || function (d) { return d; };
  var coord = s.coordonnees !== undefined ? !!s.coordonnees : !!s.verifie;
  var meta = [];
  if (MT_TYPES[s.type]) { meta.push(MT_TYPES[s.type]); }
  var commune = o.communeAffichee || s.commune; if (commune) { meta.push(commune); }
  var contacts = !!(s.telephone || s.mail || s.adresse);
  var h = '<div class="comprendre-le-cadre-encart mt-fiche-structure mb-2"><span class="d-block fw-semibold">' + e(s.titre) +
    (s.couvre === true ? ' <span class="badge text-bg-primary ms-1">Couvre votre commune</span>' : '') +
    (s.petite ? ' <span class="badge text-bg-secondary ms-1"><i class="bi bi-people"></i> Petite structure locale</span>' : '') + '</span>' +
    (s.detail ? '<span class="d-block small">' + e(s.detail) + '</span>' : '') +
    (meta.length ? '<span class="d-block small text-muted">' + meta.map(e).join(' · ') + '</span>' : '');
  if (s.adresse) { h += '<span class="d-block small mt-1"><i class="bi bi-geo-alt"></i> ' + bc.adresse(s.adresse, mtCarteDe(s.pointCarte, s.titre, s.adresse, '')) + '</span>'; }
  if (s.telephone) { h += '<span class="d-block small mt-1"><i class="bi bi-telephone"></i> <strong>' + mtTelephoneAffiche(s.telephone, o.appel) + '</strong></span>'; }
  if (s.mail) { h += '<span class="d-block small' + (s.telephone ? '' : ' mt-1') + '"><i class="bi bi-envelope"></i> ' + mtMailAffiche(s.mail, o.ecrire) + '</span>'; }
  if (s.verifie) { h += '<span class="d-flex align-items-start gap-2 mt-2"><i class="bi bi-globe2 mt-icone-site mt-2"></i>' + bc.externe(s.url, bc.libelleSite(s.titre), { petit: true }) + '</span>'; }
  // Fiche « inaccessible pour l'instant » : jamais de lien, un message neutre, et le téléphone quand il y en a un (voir mtAppliquerAttente).
  if (s.enAttente) { h += '<span class="d-block small text-muted mt-1"><i class="bi bi-pause-circle"></i> ' + e(MT_MESSAGE_ATTENTE + (s.telephone ? MT_MESSAGE_ATTENTE_TELEPHONE : '')) + '</span>'; }
  else if (coord) { h += '<span class="comprendre-le-cadre-source-date">' + (contacts ? 'coordonnées' : 'adresse') + ' vérifiée' + (contacts ? 's' : '') + ' le ' + e(dateFr(s.date)) + '</span>'; }
  else { h += '<span class="d-block small text-muted mt-1"><i class="bi bi-clock-history"></i> ' + e(o.texteNonVerifie || (s.telephone ? 'Coordonnées à revérifier : appelez avant de vous déplacer.' : (s.petite ? 'Coordonnées pas encore vérifiées ou à revérifier.' : 'Adresse pas encore vérifiée ou à revérifier.'))) + '</span>'; }
  if (s.petite && coord && (s.telephone || s.mail)) { h += '<span class="d-block small text-muted mt-1"><i class="bi bi-info-circle"></i> Une petite structure : ' + (s.telephone ? (s.mail ? 'téléphonez ou écrivez' : 'téléphonez') : 'écrivez') + ' avant de vous déplacer, les horaires peuvent changer.</span>'; }
  // Signalement d'une adresse fermée, d'un numéro faux ou d'un changement (05/11/2026) : le formulaire de retours existant (js/app.js), avec le nom de la structure déjà indiqué. o.signaler === false : sans le bouton.
  if (o.signaler !== false) { h += mtBoutonSignalerCarteHtml('Structure « ' + String(s.titre || '').slice(0, 80) + ' » (qui fait quoi)'); }
  return h + '</div>';
}
// Petit bouton de signalement dans une carte (nom de la page transmis au formulaire : data-signaler-page, lu par js/app.js).
function mtBoutonSignalerCarteHtml(nomPage) {
  return '<button type="button" class="comprendre-le-cadre-signaler-lien" data-signaler-probleme="1" data-signaler-page="' + mtEchapperHtml(nomPage) + '"><i class="bi bi-flag"></i> Signaler une erreur ou un changement</button>';
}

// ------------------------------------------------------------
// Ce que les phrases ont le droit de dire (consigne 982, 16/12/2026) : « téléphonez » seulement quand un numéro est affiché.
// ------------------------------------------------------------
// 'tous' (un numéro pour chaque adresse), 'certains' ou 'aucun'.
function mtNumeros(employeur) {
  var e = employeur || {}, liste = e.etablissementsListe || [];
  if (e.telephone) { return 'tous'; }
  var n = liste.filter(function (x) { return x.telephone; }).length;
  return n === 0 ? 'aucun' : (n === liste.length ? 'tous' : 'certains');
}
// La fiche porte la trace d'une activité constatée (deux preuves, voir docs/CHANTIER_VERIFICATION_ADRESSES_ET_ACTIVITE_2026-12-16.md).
var MT_RE_ACTIVITE_CONSTATEE = /activité constatée le \d{2}\/\d{2}\/\d{4}/;
function mtActiviteConstatee(fiche) { return MT_RE_ACTIVITE_CONSTATEE.test(String((fiche && fiche.source) || '')); }
var MT_CONSEILS_CONTACT = {
  tous: ['Téléphonez d’abord pour demander à qui remettre votre candidature.', 'Ayez votre CV à jour sur vous, ou envoyez-le avant.'],
  certains: ['Un numéro est indiqué ? Téléphonez d’abord. Sinon, allez sur place et demandez à qui remettre votre CV.', 'Ayez votre CV à jour sur vous.'],
  aucun: ['Allez sur place et demandez à qui remettre votre CV.', 'Ayez votre CV à jour sur vous.']
};
// L'encart d'un petit employeur, en HTML. `aUnSite` : un site est affiché, l'encart ne dit alors jamais « sans site internet ».
function mtEncartPetitEmployeur(employeur, aUnSite) {
  var numeros = mtNumeros(employeur);
  var titre = aUnSite ? 'Petite entreprise locale' : 'Petite entreprise sans site internet';
  if (numeros !== 'aucun') { return '<strong>' + titre + ' :</strong> présentez-vous sur place ou téléphonez.'; }
  return '<strong>' + titre + '.</strong> ' + (mtActiviteConstatee(employeur) ? 'En activité à la dernière vérification. ' : '') +
    'Nous n’avons pas son numéro : présentez-vous sur place.';
}

// ------------------------------------------------------------
// Ce que « Voir sur la carte » cherche (consigne 981). Le texte du registre officiel est nettoyé : lieu-dit écrit devant un numéro, abréviations, commune répétée.
// ------------------------------------------------------------
var MT_ABREVIATIONS_VOIE = { rte: 'Route', av: 'Avenue', ave: 'Avenue', bd: 'Boulevard', bld: 'Boulevard', pl: 'Place', imp: 'Impasse', che: 'Chemin', chem: 'Chemin', all: 'Allée', fg: 'Faubourg', ld: 'Lieu-dit' };
function mtRequeteCarte(nom, adresse, commune) {
  var a = String(adresse || '').trim();
  // « Ld Cassepierre 75 Avenue Emile Zola » : le numéro et la rue suffisent, le lieu-dit égare la carte.
  a = a.replace(/^(?:ld|lieu[- ]dit)\s+[^,\d]+?\s+(?=\d+\s*(?:bis|ter)?\s+(?:rue|avenue|av\.?|route|rte|boulevard|bd|place|chemin|impasse|all[ée]e)\s)/i, '');
  a = a.split(' ').map(function (mot) { var k = mot.toLowerCase().replace(/\.$/, ''); return Object.prototype.hasOwnProperty.call(MT_ABREVIATIONS_VOIE, k) ? MT_ABREVIATIONS_VOIE[k] : mot; }).join(' ');
  var morceaux = [nom, a].filter(Boolean);
  if (commune && mtNormaliser(a).indexOf(mtNormaliser(commune)) === -1) { morceaux.push(commune); }
  return morceaux.join(', ');
}

// ------------------------------------------------------------
// Point exact de la carte, fiche par fiche (contenu/points-carte.txt), quand le nom et l'adresse ne suffisent pas :
// « registre | identifiant | où (Commune:adresse pour un employeur, adresse pour une structure) | recherche | date ». La recherche est un texte, ou « latitude,longitude ».
// ------------------------------------------------------------
var MT_COLONNES_POINTS = ['registre', 'id', 'adresse', 'recherche', 'date'];
// Fiches ou adresses qu'on ne montre pas au public tant qu'elles ne sont pas vérifiées (contenu/a-verifier.txt) :
// « registre | identifiant | où (Commune:adresse, ou adresse ; vide = toute la fiche) | raison | date ».
var MT_COLONNES_A_VERIFIER = ['registre', 'id', 'adresse', 'raison', 'date'];
// « Où » : « Commune:adresse » pour un employeur (une enseigne a une adresse par magasin), l'adresse seule pour une structure. Vide = toute la fiche.
// Une adresse qui finit par « code postal Commune » doit être sur la fiche de cette commune (16/12/2026, leçon 9.297).
function mtAdresseAutreCommune(adresse, commune) {
  var m = String(adresse || '').replace(/\s*\([^)]*\)\s*$/, '').match(/\b\d{5}\s+([^,0-9]+)$/);
  if (!m) { return false; }
  var net = function (t) { return mtNormaliser(String(t).replace(/\s*cedex.*$/i, '')).replace(/\bste?\b/g, function (a) { return a === 'ste' ? 'sainte' : 'saint'; }).replace(/[-\s]+/g, ' '); };
  return net(commune).indexOf(net(m[1])) !== 0;
}

function mtCleAdresse(registre, id, ou) { return registre + ':' + id + ':' + mtNormaliser(ou || ''); }
function mtOuDe(x) { return x.commune + ':' + (x.adresse || ''); }
function mtPointsParCle(texte) {
  var m = {};
  mtParserRegistre(texte, MT_COLONNES_POINTS).lignes.forEach(function (l) { m[mtCleAdresse(l.registre, l.id, l.adresse)] = l.recherche; });
  return m;
}
// La porte unique de l'application pour ces deux fichiers : retire les fiches (ou les seules adresses d'une enseigne) à vérifier, et pose le point enregistré
// (`pointCarte`) sur les adresses qui en ont un. Une fiche dont toutes les adresses sont retirées disparaît. Les fichiers absents ne changent rien.
function mtAppliquerVerification(registre, lignes, texteAVerifier, textePoints) {
  var caches = {}, points = mtPointsParCle(textePoints || '');
  mtParserRegistre(texteAVerifier || '', MT_COLONNES_A_VERIFIER).lignes.forEach(function (l) { if (l.registre === registre) { caches[mtCleAdresse(registre, l.id, l.adresse)] = true; } });
  return lignes.filter(function (f) {
    if (caches[mtCleAdresse(registre, f.id, '')]) { return false; }
    if (registre !== 'employeurs') {
      // Une ligne qui précise l'adresse cache aussi la structure (28/12/2026) : elle ne doit pas rester à l'écran.
      if (caches[mtCleAdresse(registre, f.id, f.adresse)]) { return false; }
      var p = points[mtCleAdresse(registre, f.id, f.adresse)];
      if (p) { f.pointCarte = p; }
      return true;
    }
    var avant = (f.etablissementsListe || []).length;
    f.etablissementsListe = (f.etablissementsListe || []).filter(function (x) { return !caches[mtCleAdresse(registre, f.id, mtOuDe(x))]; });
    f.etablissementsListe.forEach(function (x) { var q = points[mtCleAdresse(registre, f.id, mtOuDe(x))]; if (q) { x.pointCarte = q; } });
    return !avant || f.etablissementsListe.length > 0;
  });
}
// L'adresse de carte : le point enregistré s'il existe, sinon le texte nettoyé.
function mtCarteDe(point, nom, adresse, commune) { return mtUrlCarte(point || mtRequeteCarte(nom, adresse, commune)); }

// ------------------------------------------------------------
// Zones (décision D12) : « epci:200070647 ; commune:Bergerac ». Vide = zone pas encore relevée : on ne devine JAMAIS.
// ------------------------------------------------------------

function mtParserZone(zone) {
  return String(zone || '').split(';').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
    var k = x.indexOf(':');
    return k < 0 ? { genre: '', valeur: x } : { genre: x.slice(0, k).trim().toLowerCase(), valeur: x.slice(k + 1).trim() };
  });
}

// true / false si la zone est connue et que la commune est connue ; null sinon (zone pas relevée, ou commune pas indiquée).
function mtZoneCouvre(zone, commune) {
  var z = mtParserZone(zone);
  if (!z.length || !commune) { return null; }
  return z.some(function (x) { return x.genre === 'epci' ? String(x.valeur) === String(commune.epci) : mtNormaliser(x.valeur) === (commune.cle || mtNormaliser(commune.nom)); });
}

// Le domaine (« social », « formation ») dont une sous-branche affiche les structures de ce rayon ; chaîne vide si aucun.
function mtDomaineDuRayon(rayon) {
  var domaines = Object.keys(MT_SOUS_BRANCHES);
  for (var i = 0; i < domaines.length; i++) {
    if (MT_SOUS_BRANCHES[domaines[i]].some(function (b) { return b.rayon === rayon; })) { return domaines[i]; }
  }
  return '';
}

// Types de structure qui dépendent de la commune de résidence : plusieurs guichets possibles dans un même département.
var MT_TYPES_SELON_COMMUNE = ['mission-locale', 'plie'];

// Place en premier les structures dont la zone couvre la commune de la personne (sans en retirer aucune). Rend la même liste réordonnée.
function mtOrdonnerParCommune(structures) {
  return structures.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) {
    var ra = a.s.couvre === true ? 0 : 1, rb = b.s.couvre === true ? 0 : 1;
    return ra !== rb ? ra - rb : a.i - b.i;
  }).map(function (x) { return x.s; });
}

// Phrases « laquelle est la vôtre dépend de votre commune » : une par type concerné, seulement s'il y a plusieurs structures de ce type
// et qu'aucune n'est reconnue comme couvrant la commune de la personne (option C : jamais un mauvais guichet affirmé).
function mtNotesSelonCommune(structures) {
  // UN seul message pour tous les types concernés (missions locales, PLIE...), jamais le même texte répété une fois par type.
  var NOMS = { 'mission-locale': ['mission locale', 'missions locales'], 'plie': ['structure « PLIE »', 'structures « PLIE »'] };
  var morceaux = [];
  MT_TYPES_SELON_COMMUNE.forEach(function (t) {
    var duType = structures.filter(function (s) { return s.type === t && s.portee !== 'national' && s.portee !== 'region'; });
    if (duType.length >= 2 && !duType.some(function (s) { return s.couvre === true; })) { morceaux.push((NOMS[t] || ['structure', 'structures'])[1] + ' (' + duType.length + ')'); }
  });
  if (!morceaux.length) { return []; }
  return ['Plusieurs ' + morceaux.join(' et plusieurs ') + ' existent dans le département : celle qui vous concerne dépend de votre commune de résidence. Appelez-les ou ouvrez leur site pour le confirmer.'];
}

// La commune choisie dans « Qui fait quoi », lue par les autres modules ({ code, nom, cle, epci } ou null).
function mtCommuneInfoMemorisee() {
  try {
    var t = typeof localStorage !== 'undefined' ? localStorage.getItem(MT_CLE_COMMUNE_INFO) : null;
    var o = t ? JSON.parse(t) : null;
    return (o && o.code && o.epci) ? { code: o.code, nom: o.nom, cle: mtNormaliser(o.nom), epci: o.epci } : null;
  } catch (e) { return null; }
}


// Recherche : nom, description, libellé du type. Deux lettres minimum.
// Vrai si les mots tapés sont ceux d'un frein SENSIBLE (violences, addiction) : la recherche ne propose alors aucune structure, même si le mot figure dans la description d'une fiche.
function mtRequeteSensible(freins, requete) {
  var q = mtNormaliser(requete);
  if (q.length < 4) { return false; }
  return Object.keys(freins || {}).some(function (code) {
    var f = freins[code];
    if (!f || f.sensible !== true) { return false; }
    return [f.titre].concat(f.synonymes || []).some(function (m) {
      var t = mtNormaliser(m);
      return !!t && (t.indexOf(q) !== -1 || (t.length >= 4 && q.indexOf(t) !== -1));
    });
  });
}

// Les structures qu'une personne peut voir : celles de toute la France, de toute la région et de SON département. Jamais celles d'un autre département (la Haute-Vienne ne s'affiche pas
// à une personne de la Dordogne, ni l'inverse). Un département non renseigné, fermé ou inconnu est traité comme le département par défaut (le premier territoire du module).
function mtLieuxVisibles(lieux, dep) {
  var d = mtDepartementOuvert(dep) ? dep : MT_DEPARTEMENT_PAR_DEFAUT;
  return lieux.filter(function (l) { return l.portee === 'national' || l.portee === 'region' || l.portee === d; });
}

function mtRechercherLieux(lieux, requete, freins) {
  var q = mtNormaliser(requete);
  if (q.length < 2 || (freins && mtRequeteSensible(freins, requete))) { return []; }
  return lieux.filter(function (l) {
    return [l.nom, l.description, MT_TYPES[l.type]].some(function (c) { return mtNormaliser(c).indexOf(q) !== -1; });
  }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }); });
}

// ------------------------------------------------------------
// Freins et types : les structures du répertoire liées à un frein (data/freins.js : champs `types` et `rayons`)
// ------------------------------------------------------------

// Les freins SENSIBLES (violences, addiction) ne sont jamais proposés ici : mêmes règles que dans le fichier des freins.
function mtFreinsCorrespondants(freins, requete) {
  var q = mtNormaliser(requete);
  if (q.length < 2) { return []; }
  return Object.keys(freins || {}).filter(function (code) {
    var f = freins[code];
    if (!f || f.sensible === true) { return false; }
    if (mtNormaliser(f.titre).indexOf(q) !== -1) { return true; }
    return (f.synonymes || []).some(function (syn) {
      var s = mtNormaliser(syn);
      if (!s) { return false; }
      return s.indexOf(q) !== -1 || (s.length >= 4 && q.indexOf(s) !== -1);
    });
  }).map(function (code) { return { code: code, titre: freins[code].titre || code }; });
}

function mtFreinParTitre(freins, titre) {
  var codes = Object.keys(freins || {});
  for (var i = 0; i < codes.length; i++) { if (freins[codes[i]] && freins[codes[i]].titre === titre) { return { code: codes[i], frein: freins[codes[i]] }; } }
  return null;
}

// Les structures d'un frein : type listé OU rayon listé. Jamais pour un frein sensible.
function mtLieuxPourFrein(lieux, frein) {
  if (!frein || frein.sensible === true) { return []; }
  var types = frein.types || [], rayons = frein.rayons || [];
  return lieux.filter(function (l) {
    return types.indexOf(l.type) !== -1 || l.rayonsListe.some(function (r) { return rayons.indexOf(r) !== -1; });
  }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }); });
}

// Fiches « type de structure » du Lexique : mêmes identifiants que les types du répertoire (iae est l'autre nom de siae).
function mtTypeDeFicheLexique(idFiche) {
  var t = idFiche === 'iae' ? 'siae' : idFiche;
  return MT_TYPES[t] ? t : '';
}

function mtLieuxDuType(lieux, type) {
  return lieux.filter(function (l) { return l.type === type; }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }); });
}

// ------------------------------------------------------------
// Vérificateur de données (appelé par tests/monTerritoire.test.js sur les fichiers réels)
// ------------------------------------------------------------

var MT_RE_TELEPHONE = /^(0\d( ?\d\d){4}|\+33 ?[1-9]( ?\d\d){4})$/;
// Numéros COURTS nationaux (urgences, écoute, aide) : 15, 17, 18, trois chiffres commençant par 1 (112, 115, 119...), « 116 006 » (six chiffres), « 3919 » (quatre chiffres commençant par 3).
var MT_RE_TELEPHONE_COURT = /^(1[578]|1\d\d|116 \d{3}|3\d{3})$/;
function mtTelephoneValide(t) { return MT_RE_TELEPHONE.test(t) || MT_RE_TELEPHONE_COURT.test(t); }
// Met un numéro à la forme attendue : « 05 53 00 00 00 » (10 chiffres, ou +33), « 116 006 », « 3919 », « 115 » ; null si ce n'est aucun de ces formats.
function mtFormaterTelephone(x) {
  var t = String(x || '').replace(/[().\-\s]/g, '');
  if (/^(\+33|0033)/.test(t)) { t = '0' + t.replace(/^(\+33|0033)0?/, ''); }
  if (/^116\d{3}$/.test(t)) { return t.replace(/^(\d{3})(\d{3})$/, '$1 $2'); }
  if (/^(1[578]|1\d\d|3\d{3})$/.test(t)) { return t; }
  if (/^0[1-9]\d{8}$/.test(t)) { return t.replace(/^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5'); }
  return null;
}
var MT_RE_ID = /^[a-z0-9][a-z0-9-]{1,80}$/;
var MT_RE_TIRET_LONG = new RegExp(String.fromCharCode(0x2013) + '|' + String.fromCharCode(0x2014));
// Sites d'intermédiaires, d'agrégateurs et d'agences d'intérim : jamais dans la rubrique (règle de Denis, 2026-10-16).
var MT_ADRESSES_INTERDITES_OFFRES = /^https:\/\/([a-z0-9-]+\.)*(indeed|jobijoba|hellowork|regionsjob|monster|meteojob|linkedin|glassdoor|jooble|adzuna|optioncarriere|cadremploi|apec|francetravail|pole-emploi|adecco|manpower|randstad|synergie|crit-job|proman|samsic|supplay|partnaire)\./i;

// Rend la liste des erreurs (vide = données valides). `contexte` = { secteurs: [cles], communes: [cle normalisée], aujourdhui: 'AAAA-MM-JJ' }.
function mtVerifierEmployeurs(texte, contexte) {
  var r = mtParserEmployeurs(texte);
  var erreurs = r.erreurs.slice();
  var vus = {};
  r.lignes.forEach(function (e) {
    var ou = 'ligne ' + e._ligne + ' (' + e.id + ') : ';
    if (!MT_RE_ID.test(e.id)) { erreurs.push(ou + 'identifiant invalide'); }
    if (vus[e.id]) { erreurs.push(ou + 'identifiant en double'); }
    vus[e.id] = true;
    if (e.nature !== 'enseigne' && e.nature !== 'local' && e.nature !== 'interim') { erreurs.push(ou + 'nature inconnue (enseigne, local ou interim)'); }
    if (!e.nom) { erreurs.push(ou + 'nom vide'); }
    if (/^(m\.|mme|monsieur|madame|mlle)\b/i.test(e.nom)) { erreurs.push(ou + 'le nom ressemble à celui d’une personne : seulement des organismes'); }
    // Une agence d'intérim (nature « interim ») n'a pas de secteur : elle recrute dans tous. Les autres natures ont un des 21 secteurs.
    if (contexte.secteurs && !(e.nature === 'interim' && !e.secteur) && contexte.secteurs.indexOf(e.secteur) === -1) { erreurs.push(ou + 'secteur inconnu : ' + e.secteur); }
    if (!e.etablissementsListe.length) { erreurs.push(ou + 'au moins un établissement (Commune:adresse)'); }
    e.etablissementsListe.forEach(function (x) {
      if (contexte.communes && contexte.communes.indexOf(mtNormaliser(x.commune)) === -1) { erreurs.push(ou + 'commune inconnue : ' + x.commune); }
      if (x.telephone && !mtTelephoneValide(x.telephone)) { erreurs.push(ou + 'téléphone mal écrit pour le magasin de ' + x.commune); }
    });
    var telsMagasins = e.etablissementsListe.some(function (x) { return x.telephone; });
    if (!e.modesListe.length) { erreurs.push(ou + 'modes de candidature vides (utiliser non-indique)'); }
    e.modesListe.forEach(function (m) { if (!MT_MODES[m]) { erreurs.push(ou + 'mode inconnu : ' + m); } });
    if (e.date && !MT_RE_DATE.test(e.date)) { erreurs.push(ou + 'date invalide (AAAA-MM-JJ)'); }
    if (e.date && contexte.aujourdhui && mtFraicheur(e.date, contexte.aujourdhui) === 'future') { erreurs.push(ou + 'date dans le futur'); }
    if ((e.telephone || telsMagasins || e.site || e.recrutement) && !e.date) { erreurs.push(ou + 'téléphone, site ou page de recrutement sans date de vérification'); }
    if (e.telephone && !mtTelephoneValide(e.telephone)) { erreurs.push(ou + 'téléphone mal écrit'); }
    if (e.site && !/^https:\/\/\S+$/.test(e.site)) { erreurs.push(ou + 'site : une adresse https est attendue'); }
    if (e.recrutement && !/^https:\/\/\S+$/.test(e.recrutement)) { erreurs.push(ou + 'page de recrutement : une adresse https est attendue'); }
    if (!e.source) { erreurs.push(ou + 'source vide'); }
    // La marque ne se devine pas : forme exacte au début de la source, sinon la fiche passerait en silence dans les listes habituelles.
    if (!mtViaProspection(e) && /prospection/i.test(e.source || '')) { erreurs.push(ou + 'la marque doit s’écrire exactement « Via prospection ; » au début de la source (le mot « prospection » ne doit pas apparaître ailleurs)'); }
    if (mtViaProspection(e) && e.nature !== 'local') { erreurs.push(ou + 'une fiche « Via prospection » est un employeur local (nature « local »)'); }
    if (!mtPetitEmployeur(e) && /petit employeur local/i.test(e.source || '')) { erreurs.push(ou + 'la marque doit s’écrire exactement « Petit employeur local ; » au début de la source'); }
    if (mtPetitEmployeur(e) && e.nature !== 'local') { erreurs.push(ou + 'une fiche « Petit employeur local » est un employeur local (nature « local »)'); }
    if (mtPetitEmployeur(e) && (e.site || e.recrutement)) { erreurs.push(ou + 'une fiche « Petit employeur local » n’a ni site ni page de recrutement (sinon, retirer la marque)'); }
    MT_COLONNES_EMPLOYEURS.forEach(function (c) { if (MT_RE_TIRET_LONG.test(e[c] || '')) { erreurs.push(ou + 'tiret long interdit (' + c + ')'); } });
  });
  return erreurs;
}

// Rend la liste des erreurs (vide = données valides). `contexte` = { aujourdhui: 'AAAA-MM-JJ', communes: [clés normalisées] }.
function mtVerifierLieux(texte, contexte) {
  var r = mtParserLieux(texte);
  var erreurs = r.erreurs.slice();
  var vus = {};
  r.lignes.forEach(function (l) {
    var ou = 'ligne ' + l._ligne + ' (' + l.id + ') : ';
    if (!MT_RE_ID.test(l.id)) { erreurs.push(ou + 'identifiant invalide'); }
    if (vus[l.id]) { erreurs.push(ou + 'identifiant en double'); }
    vus[l.id] = true;
    if (!MT_TYPES[l.type]) { erreurs.push(ou + 'type inconnu : ' + l.type); }
    if (!l.nom) { erreurs.push(ou + 'nom vide'); }
    if (/^(m\.|mme|monsieur|madame|mlle)\b/i.test(l.nom)) { erreurs.push(ou + 'le nom ressemble à celui d’une personne : seulement des organismes'); }
    if (MT_PORTEES.indexOf(l.portee) === -1) { erreurs.push(ou + 'portée inconnue : ' + l.portee); }
    if (!l.rayonsListe.length) { erreurs.push(ou + 'au moins un rayon'); }
    l.rayonsListe.forEach(function (x) { if (MT_RAYONS.indexOf(x) === -1) { erreurs.push(ou + 'rayon inconnu : ' + x); } });
    if (l.commune && contexte.communes && contexte.communes.indexOf(mtNormaliser(l.commune)) === -1) { erreurs.push(ou + 'commune inconnue : ' + l.commune); }
    if (l.date && !MT_RE_DATE.test(l.date)) { erreurs.push(ou + 'date invalide (AAAA-MM-JJ)'); }
    if (l.date && contexte.aujourdhui && mtFraicheur(l.date, contexte.aujourdhui) === 'future') { erreurs.push(ou + 'date dans le futur'); }
    if ((l.telephone || l.site || l.mail || l.adresse) && !l.date) { erreurs.push(ou + 'téléphone, mail, adresse ou site sans date de vérification'); }
    if (l.mail && !MT_RE_MAIL.test(l.mail)) { erreurs.push(ou + 'mail mal écrit'); }
    if (!mtPetiteStructure(l) && /petite structure/i.test(l.source || '')) { erreurs.push(ou + 'la marque doit s’écrire exactement « Petite structure ; » au début de la source (le mot « petite structure » ailleurs dans la source est refusé)'); }
    if (mtPetiteStructure(l) && !l.telephone && !l.mail) { erreurs.push(ou + 'une petite structure a au moins un téléphone ou un mail'); }
    if (l.telephone && !mtTelephoneValide(l.telephone)) { erreurs.push(ou + 'téléphone mal écrit'); }
    if (l.site && !/^https:\/\/\S+$/.test(l.site)) { erreurs.push(ou + 'site : une adresse https est attendue'); }
    if (l.zone) {
      mtParserZone(l.zone).forEach(function (x) {
        if (x.genre === 'epci') { if (contexte.epci && contexte.epci.indexOf(x.valeur) === -1) { erreurs.push(ou + 'intercommunalité inconnue dans la zone : ' + x.valeur); } }
        else if (x.genre === 'commune') { if (contexte.communes && contexte.communes.indexOf(mtNormaliser(x.valeur)) === -1) { erreurs.push(ou + 'commune inconnue dans la zone : ' + x.valeur); } }
        else { erreurs.push(ou + 'zone mal écrite (epci:code ou commune:nom) : ' + x.valeur); }
      });
    }
    if (!l.source) { erreurs.push(ou + 'source vide'); }
    MT_COLONNES_LIEUX.forEach(function (c) { if (MT_RE_TIRET_LONG.test(l[c] || '')) { erreurs.push(ou + 'tiret long interdit (' + c + ')'); } });
  });
  return erreurs;
}

// ------------------------------------------------------------
// Rubrique « Employeurs qui publient leurs offres » (contenu/offres.txt) : l'adresse de la page où l'employeur publie lui-même ses offres.
// Jamais une offre recopiée. Une ligne sans date de vérification à la main n'existe pas pour la personne.
// ------------------------------------------------------------

var MT_COLONNES_OFFRES = ['id', 'famille', 'nom', 'secteur', 'territoire', 'page', 'employeur', 'source', 'date', 'controle', 'stages'];
var MT_FAMILLES_OFFRES = ['employeur', 'portail-officiel', 'groupement', 'federation'];
// Départements voisins (consigne 1203) : leurs noms, et ceux qui touchent chacun des deux départements de l'application.
var MT_NOMS_VOISINS = { '16': 'Charente', '17': 'Charente-Maritime', '19': 'Corrèze', '23': 'Creuse', '33': 'Gironde', '36': 'Indre', '46': 'Lot', '47': 'Lot-et-Garonne', '86': 'Vienne' };
var MT_LIMITROPHES = { '24': ['16', '17', '19', '33', '46', '47'], '87': ['16', '19', '23', '36', '86'] };
var MT_TERRITOIRES_OFFRES = ['24', '87', 'region', 'national'].concat(Object.keys(MT_NOMS_VOISINS));
// Une page vérifiée à la main depuis moins de 6 mois porte la pastille « Vérifié le » ; de 6 à 12 mois elle reste visible « à revérifier » ; au-delà elle disparaît.
var MT_VALIDITE_OFFRES_MOIS = 6;
// Les quatre groupes de l'écran, dans l'ordre d'affichage (décision de Denis, 2026-10-17).
var MT_GROUPES_OFFRES = ['pres', 'voisins', 'grands', 'public', 'groupements'];

function mtParserOffres(texte) { return mtParserRegistre(texte, MT_COLONNES_OFFRES); }

// 'recente' | 'a-reverifier' | 'masquee' (sans date, date future, ou plus de 12 mois)
function mtFraicheurOffre(dateIso, aujourdhuiIso) {
  var m = mtMoisEcoules(dateIso, aujourdhuiIso);
  if (m === null || m < 0 || m >= MT_VALIDITE_MOIS) { return 'masquee'; }
  return m >= MT_VALIDITE_OFFRES_MOIS ? 'a-reverifier' : 'recente';
}

// Le groupe d'une page d'après sa famille (le code lit la famille notée dans le fichier, il ne devine pas).
function mtGroupeOffre(o) {
  if (o.famille === 'portail-officiel') { return 'public'; }
  if (o.famille === 'groupement' || o.famille === 'federation') { return 'groupements'; }
  if (MT_NOMS_VOISINS[o.territoire]) { return 'voisins'; }
  return (o.territoire === '24' || o.territoire === '87') ? 'pres' : 'grands';
}

// Les pages visibles pour un département : celles de ce département, de la région et de toute la France, datées et pas trop anciennes.
function mtOffresVisibles(offres, dep, aujourdhuiIso) {
  return offres.filter(function (o) {
    var ici = o.territoire === String(dep) || o.territoire === 'region' || o.territoire === 'national' || (MT_LIMITROPHES[dep] || []).indexOf(o.territoire) !== -1;
    return ici && mtFraicheurOffre(o.date, aujourdhuiIso) !== 'masquee';
  });
}

// { pres: [...], grands: [...], public: [...], groupements: [...] }, chaque groupe par ordre alphabétique ; un secteur peut réduire la liste.
function mtOffresParGroupe(offres, dep, aujourdhuiIso, cleSecteur) {
  var r = { pres: [], voisins: [], grands: [], public: [], groupements: [] };
  mtOffresVisibles(offres, dep, aujourdhuiIso).forEach(function (o) {
    if (!cleSecteur || o.secteur === cleSecteur) { r[mtGroupeOffre(o)].push(o); }
  });
  MT_GROUPES_OFFRES.forEach(function (g) { r[g] = mtTrierAlphabetique(r[g]); });
  return r;
}

// Les fiches d'employeurs liées à une page d'offres : la colonne « employeur » peut en nommer plusieurs, séparées par des virgules (une page de groupe partagée par plusieurs enseignes, décision de Denis 28/11/2026 : une seule ligne, jamais de doublon).
function mtEmployeursDeLOffre(o) { return String((o && o.employeur) || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }

// La page d'offres d'un employeur qui a une fiche (bouton « Ses offres publiées »), ou null.
function mtOffreDeLEmployeur(offres, idEmployeur, aujourdhuiIso) {
  var l = offres.filter(function (o) { return mtEmployeursDeLOffre(o).indexOf(idEmployeur) !== -1 && mtFraicheurOffre(o.date, aujourdhuiIso) !== 'masquee'; });
  return l.length ? l[0] : null;
}

// Les liens de l'écran « Insertion par l'activité économique » vivent dans le registre des adresses (modules/comprendre-le-cadre/liens-verifies.txt, « nom | adresse | date | portée ») :
// UNE source, revérifiée par l'outil de veille. Un lien ne s'affiche que si sa ligne est datée de moins de 12 mois.
function mtLiensDepuisRegistre(texte) {
  var liens = {};
  String(texte || '').split(/\r?\n/).forEach(function (l) {
    if (!l.trim() || l.trim().charAt(0) === '#') { return; }
    var c = l.split('|').map(function (x) { return x.trim(); });
    if (c.length >= 3 && c[0] && /^https:\/\/\S+$/.test(c[1])) { liens[c[0]] = { adresse: c[1], date: c[2] }; }
  });
  return liens;
}
function mtLienAffichable(liens, nom, aujourdhuiIso) {
  var l = liens && liens[nom];
  return (l && mtFraicheur(l.date, aujourdhuiIso) === 'recente') ? l.adresse : '';
}

// Recherche de l'accueil : un mot comme « offres » ou « recrutement » (motCle) propose la rubrique ; le nom d'un employeur de la liste (trois lettres au moins) aussi.
var MT_MOTS_OFFRES = ['offre', 'offres', 'recrutement', 'recrute', 'recruter', 'annonce', 'annonces'];
function mtRechercherOffres(offres, dep, aujourdhuiIso, requete) {
  var q = mtNormaliser(requete);
  if (q.length < 3) { return { motCle: false, pages: [] }; }
  var motCle = q.split(' ').some(function (m) { return MT_MOTS_OFFRES.indexOf(m) !== -1; });
  var pages = mtTrierAlphabetique(mtOffresVisibles(offres, dep, aujourdhuiIso).filter(function (o) { return mtNormaliser(o.nom).indexOf(q) !== -1; }));
  return { motCle: motCle, pages: pages };
}

// Rend la liste des erreurs. `contexte` = { secteurs: [cles], aujourdhui: 'AAAA-MM-JJ', employeurs: [identifiants des fiches] }.
function mtVerifierOffres(texte, contexte) {
  var r = mtParserOffres(texte);
  var erreurs = r.erreurs.slice();
  var vus = {};
  r.lignes.forEach(function (o) {
    var ou = 'ligne ' + o._ligne + ' (' + o.id + ') : ';
    if (!MT_RE_ID.test(o.id)) { erreurs.push(ou + 'identifiant invalide'); }
    if (vus[o.id]) { erreurs.push(ou + 'identifiant en double'); }
    vus[o.id] = true;
    if (MT_FAMILLES_OFFRES.indexOf(o.famille) === -1) { erreurs.push(ou + 'famille inconnue : ' + o.famille); }
    if (!o.nom) { erreurs.push(ou + 'nom vide'); }
    if (/^(m\.|mme|monsieur|madame|mlle)\b/i.test(o.nom)) { erreurs.push(ou + 'le nom ressemble à celui d’une personne : seulement des organismes'); }
    if (contexte.secteurs && contexte.secteurs.indexOf(o.secteur) === -1) { erreurs.push(ou + 'secteur inconnu : ' + o.secteur); }
    if (MT_TERRITOIRES_OFFRES.indexOf(o.territoire) === -1) { erreurs.push(ou + 'territoire inconnu : ' + o.territoire); }
    if (!/^https:\/\/\S+$/.test(o.page)) { erreurs.push(ou + 'page : une adresse https est attendue'); }
    if (MT_ADRESSES_INTERDITES_OFFRES.test(o.page)) { erreurs.push(ou + 'page d’un intermédiaire ou d’un site qui recopie des offres : interdit'); }
    var liees = mtEmployeursDeLOffre(o);
    liees.forEach(function (x, i) {
      if (contexte.employeurs && contexte.employeurs.indexOf(x) === -1) { erreurs.push(ou + 'fiche d’employeur inconnue : ' + x); }
      if (liees.indexOf(x) !== i) { erreurs.push(ou + 'fiche d’employeur nommée deux fois : ' + x); }
    });
    if (!o.date) { erreurs.push(ou + 'sans date de vérification à la main : la ligne ne doit pas exister'); }
    else if (!MT_RE_DATE.test(o.date)) { erreurs.push(ou + 'date invalide (AAAA-MM-JJ)'); }
    else if (contexte.aujourdhui && mtFraicheur(o.date, contexte.aujourdhui) === 'future') { erreurs.push(ou + 'date dans le futur'); }
    if (o.controle && !MT_RE_DATE.test(o.controle)) { erreurs.push(ou + 'date de contrôle invalide (AAAA-MM-JJ)'); }
    if (!o.source) { erreurs.push(ou + 'source vide'); }
    MT_COLONNES_OFFRES.forEach(function (c) { if (MT_RE_TIRET_LONG.test(o[c] || '')) { erreurs.push(ou + 'tiret long interdit (' + c + ')'); } });
  });
  return erreurs;
}

// ------------------------------------------------------------
// FICHES « INACCESSIBLES POUR L'INSTANT » (décision de Denis, 2026-10-31, maquette docs/MAQUETTE_A_FAIRE_MAINTENANT_2026-10-31.html) : un site fermé quelque temps (maintenance, sécurité, panne)
// garde sa fiche, mais son lien n'est plus montré au public (message neutre, téléphone conservé). Aucune colonne en plus dans les trois registres : un fichier à part, contenu/en-attente.txt,
// « registre | identifiant | raison | constat | dernier avis » (UNE source : l'application et l'outil de veille lisent ce même format, ici).
// ------------------------------------------------------------
var MT_ATTENTE_REGISTRES = ['lieux', 'employeurs', 'offres'];
var MT_ATTENTE_MOTIFS = { maintenance: 'maintenance', securite: 'fermé pour raison de sécurité', panne: 'panne', autre: 'autre raison' };
var MT_ATTENTE_JOURS_RAPPEL = 90;
var MT_MESSAGE_ATTENTE = 'Ce site est momentanément fermé.';
var MT_MESSAGE_ATTENTE_TELEPHONE = ' Vous pouvez joindre l’organisme par téléphone.';
var MT_COLONNES_ATTENTE = ['registre', 'id', 'motif', 'constat', 'avis'];

// Texte du fichier -> { lignes: [{ registre, id, motif, constat, avis }], erreurs }. Une ligne mal écrite est signalée, jamais ignorée en silence (et n'entre pas dans la liste).
function mtParserAttente(texte) {
  var r = mtParserRegistre(texte, MT_COLONNES_ATTENTE), lignes = [], vus = {};
  r.lignes.forEach(function (l) {
    var ou = 'ligne ' + l._ligne + ' : ';
    if (MT_ATTENTE_REGISTRES.indexOf(l.registre) === -1) { r.erreurs.push(ou + 'registre inconnu (« ' + l.registre + ' »)'); return; }
    if (!MT_RE_ID.test(l.id)) { r.erreurs.push(ou + 'identifiant illisible'); return; }
    if (!MT_ATTENTE_MOTIFS[l.motif]) { r.erreurs.push(ou + 'raison inconnue (« ' + l.motif + ' »)'); return; }
    if (!MT_RE_DATE.test(l.constat) || !MT_RE_DATE.test(l.avis)) { r.erreurs.push(ou + 'date illisible (AAAA-MM-JJ)'); return; }
    if (vus[l.registre + ':' + l.id]) { r.erreurs.push(ou + 'fiche déjà en attente'); return; }
    vus[l.registre + ':' + l.id] = true;
    lignes.push({ registre: l.registre, id: l.id, motif: l.motif, constat: l.constat, avis: l.avis });
  });
  return { lignes: lignes, erreurs: r.erreurs };
}

// { 'lieux:identifiant': ligne } : la recherche d'une fiche en attente.
function mtAttenteParCle(lignes) {
  var m = {};
  (lignes || []).forEach(function (l) { m[l.registre + ':' + l.id] = l; });
  return m;
}

// Nombre de jours entiers entre deux dates AAAA-MM-JJ (null si l'une est invalide).
function mtJoursEntre(depuisIso, jusquaIso) {
  if (!MT_RE_DATE.test(depuisIso || '') || !MT_RE_DATE.test(jusquaIso || '')) { return null; }
  var a = depuisIso.split('-').map(Number), b = jusquaIso.split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
}

// Vrai quand une fiche attend depuis plus de 90 jours sans qu'on ait dit « garder en attente » : l'outil demande alors de garder ou de retirer (jamais d'effacement tout seul).
function mtAttenteARevoir(ligne, aujourdhuiIso) {
  var j = mtJoursEntre(ligne && ligne.avis, aujourdhuiIso);
  return j !== null && j >= MT_ATTENTE_JOURS_RAPPEL;
}

// Applique les fiches en attente aux lignes lues d'un registre (par la même porte pour toute l'application) :
// structures et employeurs gardent leur fiche et leur téléphone mais perdent le lien (site, page de recrutement) et portent `enAttente` ; une page d'offres en attente n'est plus montrée.
// attente : le résultat de mtAttenteParCle (ou rien : les lignes sont rendues telles quelles).
function mtAppliquerAttente(registre, lignes, attente) {
  if (!attente) { return lignes; }
  if (registre === 'offres') { return lignes.filter(function (o) { return !attente[registre + ':' + o.id]; }); }
  lignes.forEach(function (l) {
    var a = attente[registre + ':' + l.id];
    if (!a) { return; }
    l.enAttente = a.motif; l.site = '';
    if (registre === 'employeurs') { l.recrutement = ''; }
  });
  return lignes;
}

// Contrôle du fichier : format, dates, et chaque fiche existe encore dans son registre. ctx = { ids: { lieux: [...], employeurs: [...], offres: [...] }, aujourdhui }. Rend la liste des erreurs (vide = bon).
function mtVerifierAttente(texte, ctx) {
  ctx = ctx || {};
  var r = mtParserAttente(texte), erreurs = r.erreurs.slice();
  r.lignes.forEach(function (l) {
    var ou = l.registre + ' « ' + l.id + ' » : ';
    if (ctx.ids && ctx.ids[l.registre] && ctx.ids[l.registre].indexOf(l.id) === -1) { erreurs.push(ou + 'cette fiche n’existe pas dans le registre'); }
    if (ctx.aujourdhui && (l.constat > ctx.aujourdhui || l.avis > ctx.aujourdhui)) { erreurs.push(ou + 'date dans le futur'); }
    if (l.avis < l.constat) { erreurs.push(ou + 'le dernier avis est avant le constat'); }
  });
  return erreurs;
}

if (typeof module !== 'undefined') {
  module.exports = {
    MT_ATTENTE_REGISTRES: MT_ATTENTE_REGISTRES, MT_ATTENTE_MOTIFS: MT_ATTENTE_MOTIFS, MT_ATTENTE_JOURS_RAPPEL: MT_ATTENTE_JOURS_RAPPEL, MT_MESSAGE_ATTENTE: MT_MESSAGE_ATTENTE, MT_MESSAGE_ATTENTE_TELEPHONE: MT_MESSAGE_ATTENTE_TELEPHONE, MT_COLONNES_ATTENTE: MT_COLONNES_ATTENTE,
    mtParserAttente: mtParserAttente, mtAttenteParCle: mtAttenteParCle, mtJoursEntre: mtJoursEntre, mtAttenteARevoir: mtAttenteARevoir, mtAppliquerAttente: mtAppliquerAttente, mtVerifierAttente: mtVerifierAttente,
    MT_OUVERT: MT_OUVERT, mtOuvert: mtOuvert, mtEstEnLocal: mtEstEnLocal, MT_TYPES: MT_TYPES, MT_MODES: MT_MODES, MT_SECTEURS_AFFICHAGE: MT_SECTEURS_AFFICHAGE, MT_METIERS_BONNE_BOITE: MT_METIERS_BONNE_BOITE, mtUrlBonneBoite: mtUrlBonneBoite, MT_COLONNES_EMPLOYEURS: MT_COLONNES_EMPLOYEURS,
    MT_VALIDITE_MOIS: MT_VALIDITE_MOIS, MT_PAGE_TAILLE: MT_PAGE_TAILLE,
    mtNormaliser: mtNormaliser, mtCommuneCorrespond: mtCommuneCorrespond, mtMoisEcoules: mtMoisEcoules, mtFraicheur: mtFraicheur, mtContactAffichable: mtContactAffichable,
    mtParserRegistre: mtParserRegistre, mtParserEtablissements: mtParserEtablissements, mtEtablissementsEnTexte: mtEtablissementsEnTexte, mtParserModes: mtParserModes, mtParserEmployeurs: mtParserEmployeurs,
    mtMemeAdresse: mtMemeAdresse, mtParserMagasinsGeneres: mtParserMagasinsGeneres, mtFusionnerMagasins: mtFusionnerMagasins, mtDateReleveMagasins: mtDateReleveMagasins,
    mtParserPositions: mtParserPositions, mtDistanceKm: mtDistanceKm, mtEmployeursVoisins: mtEmployeursVoisins, mtDistanceAffichee: mtDistanceAffichee, MT_RAYON_VOISINS_KM: MT_RAYON_VOISINS_KM, mtParserCommunes: mtParserCommunes, mtTrouverCommune: mtTrouverCommune, mtDansMonIntercommunalite: mtDansMonIntercommunalite,
    mtTrierAlphabetique: mtTrierAlphabetique, mtEmployeursDuSecteur: mtEmployeursDuSecteur, mtCompterParSecteur: mtCompterParSecteur, mtPaginer: mtPaginer,
    MT_RAYONS: MT_RAYONS, MT_PORTEES: MT_PORTEES, MT_RAYONS_MIGRES: MT_RAYONS_MIGRES, MT_SOUS_BRANCHES: MT_SOUS_BRANCHES, MT_COLONNES_LIEUX: MT_COLONNES_LIEUX,
    mtDomaineDuRayon: mtDomaineDuRayon, MT_TYPES_SELON_COMMUNE: MT_TYPES_SELON_COMMUNE, MT_CLE_COMMUNE_INFO: MT_CLE_COMMUNE_INFO, mtParserZone: mtParserZone, mtZoneCouvre: mtZoneCouvre, mtOrdonnerParCommune: mtOrdonnerParCommune, mtNotesSelonCommune: mtNotesSelonCommune, mtCommuneInfoMemorisee: mtCommuneInfoMemorisee,
    mtNbFacultativesFin: mtNbFacultativesFin, mtCompleterFin: mtCompleterFin, mtColonnesAEcrire: mtColonnesAEcrire, MT_COLONNES_FACULTATIVES_FIN: MT_COLONNES_FACULTATIVES_FIN, mtUrlCarte: mtUrlCarte, mtNumeros: mtNumeros, mtActiviteConstatee: mtActiviteConstatee, MT_CONSEILS_CONTACT: MT_CONSEILS_CONTACT, mtEncartPetitEmployeur: mtEncartPetitEmployeur, mtRequeteCarte: mtRequeteCarte, MT_COLONNES_POINTS: MT_COLONNES_POINTS, MT_COLONNES_A_VERIFIER: MT_COLONNES_A_VERIFIER, mtCleAdresse: mtCleAdresse, mtPointsParCle: mtPointsParCle, mtCarteDe: mtCarteDe, mtAppliquerVerification: mtAppliquerVerification, mtAdresseAutreCommune, mtEstTelephone: mtEstTelephone, mtTelephoneAffiche: mtTelephoneAffiche, mtMailAffiche: mtMailAffiche, mtEstTactile: mtEstTactile,
    mtParserLieux: mtParserLieux, MT_MARQUE_PETITE_STRUCTURE: MT_MARQUE_PETITE_STRUCTURE, mtPetiteStructure: mtPetiteStructure, MT_RE_MAIL: MT_RE_MAIL, mtRayonMigre: mtRayonMigre, mtLieuxDuRayon: mtLieuxDuRayon, mtLieuEnStructure: mtLieuEnStructure, mtCarteStructureHtml: mtCarteStructureHtml, mtBoutonSignalerCarteHtml: mtBoutonSignalerCarteHtml, mtHrefTelephone: mtHrefTelephone, mtEchapperHtml: mtEchapperHtml, mtRechercherLieux: mtRechercherLieux, mtLieuxVisibles: mtLieuxVisibles, MT_DEPARTEMENTS: MT_DEPARTEMENTS, MT_DEPARTEMENT_PAR_DEFAUT: MT_DEPARTEMENT_PAR_DEFAUT, mtDepartement: mtDepartement, mtDepartementOuvert: mtDepartementOuvert, mtDepartementsOuverts: mtDepartementsOuverts, mtMajuscule: mtMajuscule, mtNomsDesDepartementsOuverts: mtNomsDesDepartementsOuverts, mtPhraseTerritoireNonCouvert: mtPhraseTerritoireNonCouvert, mtCommunesDuDepartement: mtCommunesDuDepartement, mtEmployeursDuDepartement: mtEmployeursDuDepartement, mtRequeteSensible: mtRequeteSensible, mtVerifierLieux: mtVerifierLieux,
    mtFreinsCorrespondants: mtFreinsCorrespondants, mtFreinParTitre: mtFreinParTitre, mtLieuxPourFrein: mtLieuxPourFrein, mtTypeDeFicheLexique: mtTypeDeFicheLexique, mtLieuxDuType: mtLieuxDuType,
    MT_MARQUE_PROSPECTION: MT_MARQUE_PROSPECTION, mtViaProspection: mtViaProspection, MT_MARQUE_PETIT_EMPLOYEUR: MT_MARQUE_PETIT_EMPLOYEUR, mtPetitEmployeur: mtPetitEmployeur, mtMessageAgencesNombreuses: mtMessageAgencesNombreuses, mtSeparerProspection: mtSeparerProspection,
    mtRechercherEmployeurs: mtRechercherEmployeurs, mtRechercherSecteurs: mtRechercherSecteurs, mtVerifierEmployeurs: mtVerifierEmployeurs,
    MT_COLONNES_OFFRES: MT_COLONNES_OFFRES, MT_GROUPES_OFFRES: MT_GROUPES_OFFRES, MT_VALIDITE_OFFRES_MOIS: MT_VALIDITE_OFFRES_MOIS, mtParserOffres: mtParserOffres, mtFraicheurOffre: mtFraicheurOffre, mtGroupeOffre: mtGroupeOffre,
    MT_ADRESSES_INTERDITES_OFFRES: MT_ADRESSES_INTERDITES_OFFRES, MT_NOMS_VOISINS: MT_NOMS_VOISINS, MT_LIMITROPHES: MT_LIMITROPHES, mtOffresVisibles: mtOffresVisibles, mtOffresParGroupe: mtOffresParGroupe, mtEmployeursDeLOffre: mtEmployeursDeLOffre, mtOffreDeLEmployeur: mtOffreDeLEmployeur, mtVerifierOffres: mtVerifierOffres, mtRechercherOffres: mtRechercherOffres, mtTelephoneValide: mtTelephoneValide, mtFormaterTelephone: mtFormaterTelephone, mtLiensDepuisRegistre: mtLiensDepuisRegistre, mtLienAffichable: mtLienAffichable
  };
}
