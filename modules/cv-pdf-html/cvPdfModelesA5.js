/* ============================================================
   cvPdfModelesA5.js (19/12/2026 ; six modèles de plus le 20/12/2026)
   ------------------------------------------------------------
   Les 16 modèles du Mini CV A5 (debout et couché). Les dix premiers viennent
   de la maquette docs/MAQUETTE_MINI_CV_A5_2026-12-19.html ; les six suivants
   (Grand titre, Cartes, Initiales, Titres à gauche, Arche, Disponible) des
   planches montrées à Denis le 20/12/2026.

   Ce fichier ne fait QUE la mise en forme : le contenu vient de la composition
   A5 (composeurComposerA5Portrait), chaque rubrique est fabriquée par
   _pdfA5ConstruireRubrique (cvPdfTemplateA5.js), la seule source des textes,
   des intitulés choisis et des réglages des expériences. L'ancienne
   présentation reste disponible sous le nom « Classique ».

   Chaque modèle a une ou deux zones .colonne-a5 (le glisser-déposer des
   rubriques y fonctionne), et les mêmes classes que le Classique pour le
   métier (.objectif-a5), le nom (.nom-a5) et les coordonnées (.coord-a5).
   Les aplats sont de vrais éléments découpés en polygone, et les teintes sont
   calculées ici (pas de color-mix) : l'export Word sait les lire.
   ============================================================ */

var _PDF_MODELES_A5 = [
  { id: 'bandeau', nom: 'Bandeau', couleur: '#2f6690' },
  { id: 'colonne', nom: 'Colonne colorée', couleur: '#1f2a44' },
  { id: 'rectangles', nom: 'Rectangles arrondis', couleur: '#2f5597' },
  { id: 'epure', nom: 'Épuré noir et blanc', couleur: '#111111' },
  { id: 'vague', nom: 'Colonne à vague', couleur: '#3b2e5c' },
  { id: 'diagonales', nom: 'Diagonales', couleur: '#0f6e56' },
  { id: 'ovales', nom: 'Ovales', couleur: '#2f6690' },
  { id: 'frise', nom: 'Frise', couleur: '#1f4e9c' },
  { id: 'pictos', nom: 'Pictogrammes', couleur: '#7d2e43' },
  { id: 'cadre', nom: 'Cadre et barre', couleur: '#1c3d52' },
  { id: 'grandtitre', nom: 'Grand titre', couleur: '#b2482b' },
  { id: 'cartes', nom: 'Cartes', couleur: '#1f5f8b' },
  { id: 'initiales', nom: 'Initiales', couleur: '#2d6a4f' },
  { id: 'marge', nom: 'Titres à gauche', couleur: '#4338a0' },
  { id: 'arche', nom: 'Arche', couleur: '#8a4f2a' },
  { id: 'disponible', nom: 'Disponible', couleur: '#14213d' },
  // Cinq modèles « PDF seulement » (consigne 1030) : dégradés, ombres, courbes et très grands caractères. Jamais proposés en Word, rien n'est bridé pour qu'ils s'y convertissent.
  { id: 'journal', nom: 'Une de journal', couleur: '#26457a', pdfSeulement: true },
  { id: 'bento', nom: 'Bento', couleur: '#2f5597', pdfSeulement: true },
  { id: 'affiche', nom: 'Affiche', couleur: '#c2571a', pdfSeulement: true },
  { id: 'riviere', nom: 'Rivière', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'metro', nom: 'Plan de métro', couleur: '#2f6690', pdfSeulement: true },
  // Cinq de plus (consigne 1050), mise en forme dans cvPdfModelesA5Idees.js.
  { id: 'ticket', nom: 'Ticket de caisse', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'menu', nom: 'Carte de menu', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'embarquement', nom: 'Billet de voyage', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'retro', nom: 'Années 70', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'etoiles', nom: 'Nuit étoilée', couleur: '#0b6e8a', pdfSeulement: true },
  { id: 'classique', nom: 'Classique', couleur: '#2f6690' }
];
// Sous Node (tests), les mises en forme à part sont chargées ici ; dans la page, par leur balise script.
if (typeof module !== 'undefined' && typeof require === 'function' && typeof _PDF_A5_PROPRES === 'undefined') { var _PDF_A5_PROPRES = require('./cvPdfModelesA5Idees.js')._PDF_A5_PROPRES; }
function _pdfA5Propre(id) { return (typeof _PDF_A5_PROPRES !== 'undefined' && _PDF_A5_PROPRES[id]) || null; }
var _PDF_MODELE_A5_DEFAUT = 'bandeau';

// Un modèle « PDF seulement » ne se convertit pas en Word : le bloc « Exporter » le dit au lieu de proposer un fichier qui ne lui ressemblerait pas.
function _pdfModeleA5SeulementPdf(id) {
  return _PDF_MODELES_A5.some(function (m) { return m.id === id && m.pdfSeulement === true; });
}

// Taille (en em) d'un grand nom : le plus long mot doit tenir dans la largeur donnée (en pixels), sans jamais passer sous le minimum ni dépasser le maximum.
function _pdfA5TailleNomEm(texte, largeurPx, basePx, coef, mini, maxi) {
  var mots = String(texte || '').split(/\s+/).filter(Boolean);
  var long = mots.reduce(function (m, x) { return Math.max(m, x.length); }, 0);
  if (!long) { return maxi; }
  return Math.round(Math.min(maxi, Math.max(mini, largeurPx / (long * coef * basePx))) * 100) / 100;
}
// Le nom sur deux lignes : le prénom, puis le nom en capitales.
function _pdfA5NomDeuxLignes(objetCV, em) {
  var identite = objetCV.identite || {};
  var prenom = identite.prenom || '', nom = (identite.nom || '').toUpperCase();
  if (!prenom && !nom) { return ''; }
  return '<p class="nom-a5"' + (em ? ' style="font-size:' + em + 'em"' : '') + '>' + _pdfEscaperHtml(prenom) + (prenom && nom ? '<br>' : '') + _pdfEscaperHtml(nom) + '</p>';
}
// Les coordonnées seules, dans leur propre bloc (alignées à droite par certains modèles).
function _pdfA5BlocCoordonnees(objetCV, ctx) { return '<div class="coord-bloc-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div>'; }

// La couleur d'un modèle A5 : la sienne, sauf si la personne en a choisi une ; « Épuré noir et blanc » reste noir. Sert au rendu ET à la pastille « Couleur ».
function _pdfA5Couleur(modele, choisie) {
  return modele.id === 'epure' ? '#111111' : String(choisie || modele.couleur).toLowerCase();
}
function _pdfModeleA5(id) {
  var trouve = _PDF_MODELES_A5.filter(function (m) { return m.id === id; })[0];
  return trouve || _PDF_MODELES_A5[0];
}

// Titres des rubriques sur les nouveaux modèles (un intitulé choisi par la personne reste prioritaire).
var _PDF_A5_TITRES_MODELES = {
  experiences: 'Mon expérience', competences: 'Mes compétences', formations: 'Ma formation', atouts: 'Mes atouts', pratique: 'En pratique',
  autres: 'Et aussi'
};

// ---------- contenu ajouté par ces modèles : atouts et « En pratique » ----------
function _pdfA5DisponibiliteEnClair(liste) {
  var clairs = { 'Immédiatement': 'Disponible dès maintenant', 'Sous 15 jours': 'Disponible sous 15 jours', 'Dans un mois': 'Disponible dans un mois' };
  return (liste || []).map(function (d) { return clairs[d] || ''; }).filter(Boolean)[0] || '';
}
function _pdfA5LignesPratique(objetCV, composition, opts) {
  var lignes = [];
  var dispo = _pdfA5DisponibiliteEnClair(composition.disponibilites);
  if (dispo) { lignes.push(dispo); }
  var permis = objetCV.permis || {};
  if (permis.possede) { lignes.push(libellePermis(permis.categories, '/') + (permis.vehicule ? ' et véhicule' : '')); }
  (composition.langues || []).forEach(function (l) { lignes.push(l.langue + (l.niveau ? (/^(notions|langue maternelle|bilingue)/i.test(l.niveau) ? ' : ' : ' : niveau ') + l.niveau : '')); });
  if (opts.a5Habilitations) {
    (composition.habilitations || []).forEach(function (h) { var t = _pdfA5TexteItem(h) || (h && h.nom) || ''; if (t) { lignes.push('Habilitation : ' + t); } });
  }
  return lignes;
}
// Rubriques secondaires (case « Mes autres rubriques ») : une ligne chacune, réunies pour tenir sur la demi-page.
function _pdfA5LignesAutres(composition) {
  var liste = function (t) { return (t || []).map(function (x) { return (x && x.intitule) || _pdfA5TexteItem(x); }).filter(Boolean).join(', '); };
  return [['Centres d’intérêt', composition.loisirs], ['Logiciels', composition.logiciels], ['Engagements', composition.engagements]]
    .filter(function (r) { return liste(r[1]); }).map(function (r) { return r[0] + ' : ' + liste(r[1]); });
}
function _pdfA5Recherche(composition) {
  var contrat = (composition.contrat || []).join(' ou ');
  var temps = (composition.tempsTravail || []).join(' ou ').toLowerCase();
  return [contrat, temps].filter(Boolean).join(', ');
}

// ---------- couleurs ----------
function _pdfA5Teinte(hex, part) {
  var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
  if (!m) { return '#eef2f6'; }
  return '#' + [1, 2, 3].map(function (i) {
    var v = Math.round(255 + (parseInt(m[i], 16) - 255) * part);
    return (v < 16 ? '0' : '') + v.toString(16);
  }).join('');
}

// ---------- zones de rubriques ----------
// Ordre par défaut des deux zones ; « gauche » est la première dans la page, « droite » la seconde.
function _pdfA5ZonesModele(id, paysage) {
  if (_pdfA5Propre(id)) { return _pdfA5Propre(id).zones(paysage); }
  if (id === 'journal') { return { gauche: ['experiences', 'formations'], droite: ['competences', 'atouts', 'pratique'] }; }
  if (id === 'affiche') { return { gauche: ['pratique', 'atouts'], droite: ['competences', 'experiences', 'formations'] }; }
  if (id === 'bento') { return { gauche: ['competences', 'atouts', 'experiences', 'formations', 'pratique'], droite: [] }; }
  if (id === 'riviere') {
    if (paysage) { return { gauche: ['competences', 'atouts', 'formations', 'pratique'], droite: ['experiences'] }; }
    return { gauche: ['competences', 'atouts', 'experiences', 'formations', 'pratique'], droite: [] };
  }
  if (id === 'metro') { return { gauche: ['experiences', 'formations', 'competences', 'atouts', 'pratique'], droite: [] }; }
  if (id === 'colonne') { return { gauche: ['pratique', 'atouts'], droite: paysage ? ['experiences', 'competences', 'formations'] : ['competences', 'experiences', 'formations'] }; }
  if (id === 'vague') { return { gauche: paysage ? ['experiences', 'competences', 'formations'] : ['competences', 'experiences', 'formations'], droite: ['pratique', 'atouts'] }; }
  if (id === 'rectangles' && paysage) { return { gauche: ['competences', 'experiences', 'atouts', 'formations', 'pratique'], droite: [] }; }
  if (id === 'epure') {
    if (paysage) { return { gauche: ['competences', 'experiences', 'pratique', 'atouts', 'formations'], droite: [] }; }
    return { gauche: ['competences', 'experiences', 'formations', 'atouts', 'pratique'], droite: [] };
  }
  if (id === 'grandtitre' || id === 'initiales') { return { gauche: ['experiences', 'formations'], droite: ['competences', 'atouts', 'pratique'] }; }
  if (id === 'disponible') { return { gauche: ['experiences', 'formations'], droite: ['competences', 'atouts'] }; }   // « En pratique » est dans le bas de page
  if (id === 'arche') { return { gauche: ['pratique'], droite: ['experiences', 'formations', 'competences', 'atouts'] }; }
  if (id === 'cartes') { return { gauche: ['competences', 'atouts', 'experiences', 'formations', 'pratique'], droite: [] }; }
  if (id === 'marge') {
    if (paysage) { return { gauche: ['experiences', 'pratique'], droite: ['formations', 'competences', 'atouts'] }; }
    return { gauche: ['experiences', 'formations', 'competences', 'atouts', 'pratique'], droite: [] };
  }
  if (paysage) { return { gauche: ['experiences', 'formations'], droite: ['competences', 'atouts', 'pratique'] }; }
  return { gauche: ['competences', 'atouts', 'experiences', 'formations', 'pratique'], droite: [] };
}

// L'ordre choisi à la main (glisser-déposer) est gardé ; une rubrique qu'il ne cite pas reprend sa place par défaut.
function _pdfA5OrdreZones(defaut, ordre, blocs) {
  var cites = [];
  if (ordre && (ordre.gauche || ordre.droite)) { cites = (ordre.gauche || []).concat(ordre.droite || []); }
  var rendus = defaut.gauche.concat(defaut.droite);
  function zone(cote) {
    if (cote === 'droite' && !defaut.droite.length) { return []; }
    var source = (ordre && ordre[cote]) || [];
    // Modèle à une seule zone : un ordre venu d'un modèle à deux zones (ou du CV A4) range aussi les rubriques de « droite » ; sans cela elles disparaissaient.
    if (cote === 'gauche' && !defaut.droite.length) { source = source.concat((ordre && ordre.droite) || []); }
    var choisies = source.filter(function (c, i) { return rendus.indexOf(c) !== -1 && source.indexOf(c) === i; });
    var restantes = defaut[cote].filter(function (c) { return cites.indexOf(c) === -1; });
    return choisies.concat(restantes).filter(function (c) { return blocs[c]; });
  }
  return { gauche: zone('gauche'), droite: zone('droite') };
}

// ---------- en-tête ----------
function _pdfA5EnTeteTexte(objetCV, composition, ctx) {
  return _pdfA5Objectif(objetCV) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5Nom(objetCV) + _pdfA5Coordonnees(objetCV, ctx);
}
// Les morceaux de l'en-tête : les modèles qui les rangent autrement les prennent un par un.
function _pdfA5Nom(objetCV) {
  var identite = objetCV.identite || {};
  var nom = [identite.prenom, (identite.nom || '').toUpperCase()].filter(Boolean).join(' ');
  return nom ? '<p class="nom-a5">' + _pdfEscaperHtml(nom) + '</p>' : '';
}
function _pdfA5LigneRecherche(composition, ctx) {
  var recherche = ctx.opts.a5Recherche ? _pdfA5Recherche(composition) : '';
  return recherche ? '<p class="recherche-a5">Je recherche : ' + _pdfEscaperHtml(recherche) + '</p>' : '';
}
function _pdfA5Coordonnees(objetCV, ctx) {
  var identite = objetCV.identite || {};
  var ville = [_pdfFormaterVille(identite.ville), identite.codePostal ? '(' + identite.codePostal + ')' : ''].filter(Boolean).join(' ');
  var icone = function (n) { return ctx.iconesCoordonnees ? _pdfIconeSvg(n) : ''; };
  return (identite.telephone ? '<p class="coord-a5 tel-a5">' + icone('telephone') + _pdfEscaperHtml(identite.telephone) + '</p>' : '') +
    (identite.email ? '<p class="coord-a5 mail-a5">' + icone('email') + _pdfEscaperHtml(identite.email).replace('@', '@<wbr>') + '</p>' : '') +
    (ville ? '<p class="coord-a5">' + icone('localisation') + _pdfEscaperHtml(ville) + '</p>' : '');
}
function _pdfA5Identite(objetCV) { return objetCV.identite || {}; }
function _pdfA5Initiales(objetCV) {
  var identite = objetCV.identite || {};
  var lettres = ((identite.prenom || '').charAt(0) + (identite.nom || '').charAt(0)).toUpperCase();
  // Le rond est un décor à part : c'est ainsi que le Word le dessine.
  return lettres ? '<div class="initiales-a5"><div class="rond-a5"></div>' + _pdfEscaperHtml(lettres) + '</div>' : '';
}

// ---------- la page ----------
function _pdfA5Zone(nom, cles, blocs) {
  // « paire » : les deux rubriques courtes tiennent côte à côte quand elles sont toutes les deux là.
  var paire = (cles.indexOf('competences') !== -1 && cles.indexOf('atouts') !== -1) ? ' paire-comp' : '';
  var paireFin = (cles.indexOf('atouts') !== -1 && cles.indexOf('pratique') !== -1) ? ' paire-fin' : '';
  return '<div class="colonne-a5 ' + nom + paire + paireFin + '">' + cles.map(function (c) { return blocs[c]; }).join('') + '</div>';
}

function _pdfA5ModeleConstruire(objetCV, composition, ctx) {
  var m = ctx.modele, id = m.id, paysage = ctx.paysage, opts = ctx.opts;
  var cv = ctx.couleur;

  // Rubriques : le même fabricant que le Classique, avec les titres, les listes et les pictogrammes du modèle.
  var propre = _pdfA5Propre(id), titres = _PDF_A5_TITRES_MODELES;
  if (propre && propre.titres) { titres = Object.assign({}, titres, propre.titres); }
  var presentation = { titres: titres, listes: true, deuxLignes: true, datesAPart: !!propre, competencesEnListe: !!(propre && propre.competencesEnListe), pratique: _pdfA5LignesPratique(objetCV, composition, opts), autres: _pdfA5LignesAutres(composition) };
  var contenu = {};
  Object.keys(composition).forEach(function (k) { contenu[k] = composition[k]; });
  contenu.competences = composition.competencesPro || composition.competences;
  var icones = ctx.icones || id === 'pictos';
  var cles = ['competences', 'atouts', 'experiences', 'formations', 'pratique'].concat(opts.a5AutresRubriques ? ['autres'] : []);
  var blocs = {};
  cles.forEach(function (c) { blocs[c] = _pdfA5ConstruireRubrique(c, contenu, icones, ctx.styleParties, ctx.styleCompetences, presentation); });

  var defaut = _pdfA5ZonesModele(id, paysage);
  if (opts.a5AutresRubriques) {
    var cible = (id === 'colonne' || id === 'arche') ? 'droite' : (id === 'vague' ? 'gauche' : (defaut.droite.length ? 'droite' : 'gauche'));
    if (propre && propre.cibleAutres) { cible = propre.cibleAutres; }
    defaut[cible] = defaut[cible].concat(['autres']);
  }
  var zones = _pdfA5OrdreZones(defaut, opts.ordrePersonnalise, blocs);
  var zoneG = _pdfA5Zone('zg', zones.gauche, blocs);
  var zoneD = defaut.droite.length ? _pdfA5Zone('zd', zones.droite, blocs) : '';
  var notes = opts.a5Notes ? '<div class="notes-a5">Notes du recruteur :</div>' : '';

  var photo = _pdfA5Photo(objetCV, ctx.anneauPhoto);
  var texte = _pdfA5EnTeteTexte(objetCV, composition, ctx);
  var corps = '<div class="corps-a5' + (defaut.droite.length ? ' deux-zones' : ' une-zone') + '">' + zoneG + zoneD + '</div>';
  var infos = '<div class="infos-a5">' + texte + '</div>';
  var interieur = '';
  if (propre) {
    interieur = propre.assembler({ objetCV: objetCV, composition: composition, ctx: ctx, paysage: paysage, photo: photo, zoneG: zoneG, zoneD: zoneD, notes: notes });
  } else if (id === 'colonne' || id === 'vague' || id === 'arche') {
    var coteEstGauche = id !== 'vague';
    var metierHtml = id === 'arche' ? _pdfA5Objectif(objetCV, true) : _pdfA5Objectif(objetCV);
    var recherche = opts.a5Recherche ? _pdfA5Recherche(composition) : '';
    var tete = '<div class="titre-a5">' + metierHtml + (recherche ? '<p class="recherche-a5">Je recherche : ' + _pdfEscaperHtml(recherche) + '</p>' : '') + '</div>';
    // Dans la colonne colorée : la photo, le nom et les coordonnées (le métier reste en tête de la partie blanche).
    var coordonnees = _pdfA5Nom(objetCV) + _pdfA5Coordonnees(objetCV, ctx);
    var cote = '<div class="cote-a5"><div class="fond-a5"></div>' + (id === 'arche' ? (photo || _pdfA5Initiales(objetCV)) : photo) + '<div class="infos-a5">' + coordonnees + '</div>' + (coteEstGauche ? zoneG : zoneD) + '</div>';
    var principal = '<div class="principal-a5">' + tete + (coteEstGauche ? zoneD : zoneG) + notes + '</div>';
    interieur = coteEstGauche ? cote + principal : principal + cote;
  } else {
    var avant = '', enTete = '';
    // Photo à côté du texte : deux cases de même hauteur (le Word en fait deux colonnes).
    var porte = photo ? '<div class="porte-a5">' + photo + '</div>' : '';
    if (id === 'bandeau') { enTete = '<div class="tete-a5"><div class="fond-a5"></div>' + infos + porte + '</div>'; }
    else if (id === 'diagonales') { enTete = '<div class="tete-a5"><div class="lisere-a5"></div><div class="fond-a5"></div>' + infos + porte + '</div>'; avant = '<div class="coin-a5"></div>'; }
    else if (id === 'ovales') { enTete = '<div class="tete-a5">' + porte + infos + '</div>'; avant = '<div class="ovale-a5 o2"></div><div class="ovale-a5 o1"></div><div class="ovale-a5 o4"></div><div class="ovale-a5 o3"></div>'; }
    else if (id === 'frise') { enTete = '<div class="tete-a5"><div class="bloc-a5">' + texte + '</div><div class="joue-a5"><div class="fond-a5"></div>' + (photo || _pdfA5Initiales(objetCV)) + '</div></div>'; }
    else if (id === 'pictos') { enTete = '<div class="tete-a5"><div class="porte-a5">' + (photo || _pdfA5Initiales(objetCV)) + '</div>' + infos + '</div>'; }
    else if (id === 'epure') { enTete = '<div class="tete-a5">' + porte + infos + '</div>'; }
    else if (id === 'grandtitre') {
      enTete = '<div class="tete-a5"><div class="infos-a5">' + _pdfA5Objectif(objetCV) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5Nom(objetCV) + '</div>' + porte + '</div>' +
        '<div class="ligne-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div>';
    }
    else if (id === 'initiales') {
      enTete = '<div class="tete-a5"><div class="porte-a5">' + (photo || _pdfA5Initiales(objetCV)) + '</div><div class="infos-a5">' + _pdfA5Nom(objetCV) + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + '</div></div>' +
        '<div class="ligne-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div>';
    }
    else if (id === 'cartes') {
      enTete = '<div class="tete-a5">' + porte + '<div class="infos-a5">' + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5Nom(objetCV) + '<div class="rang-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div></div></div>';
    }
    else if (id === 'marge') {
      enTete = '<div class="tete-a5"><div class="infos-a5">' + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5Nom(objetCV) + '<div class="rang-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div></div>' + porte + '</div>';
    }
    else if (id === 'disponible') {
      var dispo = _pdfA5DisponibiliteEnClair(composition.disponibilites);
      enTete = '<div class="tete-a5"><div class="infos-a5">' + _pdfA5Nom(objetCV) + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) +
        (dispo ? '<p class="pastille-a5">' + _pdfEscaperHtml(dispo) + '</p>' : '') + '</div>' + porte + '</div>';
    }
    else if (id === 'journal') {
      var emJ = _pdfA5TailleNomEm([_pdfA5Identite(objetCV).prenom, _pdfA5Identite(objetCV).nom].join(' ').replace(/\s+/g, ''), paysage ? 690 : 470, paysage ? 13.3 : 14, 0.66, 1.2, paysage ? 2.3 : 2.7);
      var nomJ = _pdfA5Nom(objetCV).replace('<p class="nom-a5">', '<p class="nom-a5" style="font-size:' + emJ + 'em">');
      enTete = '<div class="tete-a5">' + nomJ + '<div class="une-a5"><div class="infos-a5">' + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + '</div><div class="droite-a5">' + photo + _pdfA5BlocCoordonnees(objetCV, ctx) + '</div></div></div>';
    }
    else if (id === 'affiche') {
      var emA = _pdfA5TailleNomEm([_pdfA5Identite(objetCV).prenom, _pdfA5Identite(objetCV).nom].join(' '), paysage ? 600 : 440, paysage ? 13.3 : 14, 0.7, 1.5, paysage ? 3.2 : 3.7);
      avant = '<div class="disque-a5"></div>';
      enTete = '<div class="tete-a5"><div class="infos-a5">' + _pdfA5NomDeuxLignes(objetCV, emA) + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5BlocCoordonnees(objetCV, ctx) + '</div>' + porte + '</div>';
    }
    else if (id === 'bento') {
      enTete = '<div class="tete-a5"><div class="nom-tuile-a5">' + _pdfA5Nom(objetCV) + _pdfA5LigneRecherche(composition, ctx) + _pdfA5Objectif(objetCV, true) + photo + '</div><div class="coord-tuile-a5">' + _pdfA5Coordonnees(objetCV, ctx) + '</div></div>';
    }
    else if (id === 'riviere' || id === 'metro') {
      enTete = '<div class="tete-a5">' + porte + '<div class="infos-a5">' + _pdfA5Nom(objetCV) + _pdfA5Objectif(objetCV, true) + _pdfA5LigneRecherche(composition, ctx) + '</div>' + _pdfA5BlocCoordonnees(objetCV, ctx) + '</div>';
    }
    else if (id === 'cadre') { avant = '<div class="cadre-a5"></div><div class="cadre-a5 interieur"></div>'; enTete = '<div class="tete-a5">' + infos + porte + '</div>'; }
    else { enTete = '<div class="tete-a5">' + infos + porte + '</div>'; }
    interieur = avant + enTete + corps + (notes ? '<div class="pied-a5">' + notes + '</div>' : '');
    if (id === 'disponible') {
      // Bas de page : le téléphone en grand, puis la ville, le permis et les langues (la disponibilité est déjà en haut).
      var pratique = presentation.pratique.filter(function (l) { return l !== _pdfA5DisponibiliteEnClair(composition.disponibilites); });
      var identite = objetCV.identite || {};
      var ville = [_pdfFormaterVille(identite.ville), identite.codePostal ? '(' + identite.codePostal + ')' : ''].filter(Boolean).join(' ');
      var lignes = (ville ? ['<p class="coord-a5">' + _pdfEscaperHtml(ville) + '</p>'] : []).concat(pratique.map(function (l) { return '<p>' + _pdfEscaperHtml(l) + '</p>'; }));
      interieur += '<div class="bas-a5"><div class="bas-g">' + (identite.telephone ? '<p class="coord-a5 tel-a5">' + _pdfEscaperHtml(identite.telephone) + '</p>' : '') +
        (identite.email ? '<p class="coord-a5 mail-a5">' + _pdfEscaperHtml(identite.email).replace('@', '@<wbr>') + '</p>' : '') + '</div><div class="bas-d">' + lignes.join('') + '</div></div>';
    }
  }

  var bord = id === 'bandeau' ? _pdfA5BordBandeau(opts.bordBandeau) : '';
  // Les modèles à part ont leurs propres titres : ils ne prennent des rubans ou des pastilles que si la personne les a choisis elle-même.
  var styleTitres = ctx.styleTitres;
  if (propre) {
    var choix = (typeof dossier !== 'undefined' && dossier && dossier.reglagesMiseEnPageCV) || {};
    styleTitres = choix._titresChoisis ? choix.styleTitres : '';
  }
  var classes = 'page-a5 ma5 ma5-' + id + ' ' + (paysage ? 'paysage' : 'portrait') +
    (styleTitres === 'bandeau' ? ' titres-ruban' : styleTitres === 'pastille' ? ' titres-pilule' : styleTitres === 'aucun' ? ' titres-nus' : '') +
    (bord ? ' bord-forme' : '') + (ctx.lectureGuidee ? ' lecture-guidee-a5' : '') + (photo ? ' avec-photo' : '');
  return {
    css: _pdfA5ModelesCss(ctx, cv, bord),
    pageHtml: '<div class="' + classes + '">' + interieur + '</div>'
  };
}

// Bord du bas du bandeau : les tracés du A4 (réglage « Bord du bandeau »), en polygone.
function _pdfA5BordBandeau(forme) {
  var p, i;
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  if (forme === 'diagonale') { return 'polygon(0 0, 100% 0, 100% 80%, 0 100%)'; }
  if (forme === 'diagonaleInv') { return 'polygon(0 0, 100% 0, 100% 100%, 0 80%)'; }
  if (forme === 'pointe') { return 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)'; }
  if (forme === 'vallonne' || forme === 'vague2') {
    p = ['0 0', '100% 0'];
    for (i = 36; i >= 0; i--) { p.push(r2(i / 36 * 100) + '% ' + r2(92 + 8 * Math.sin(i / 36 * Math.PI * 6)) + '%'); }
    return 'polygon(' + p.join(', ') + ')';
  }
  if (forme === 'demiovale') {
    p = ['0 0', '100% 0'];
    for (i = 0; i <= 40; i++) { var x = 100 - i / 40 * 100; p.push(r2(x) + '% ' + r2(78 + 22 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 50) / 50, 2)))) + '%'); }
    return 'polygon(' + p.join(', ') + ')';
  }
  return '';
}

function _pdfA5VagueColonne() {
  var p = [], i;
  for (i = 0; i <= 60; i++) { p.push((Math.round((2.2 - 2.2 * Math.sin(i / 60 * Math.PI * 6)) * 100) / 100) + 'mm ' + (Math.round(i / 60 * 10000) / 100) + '%'); }
  p.push('100% 100%', '100% 0');
  return 'polygon(' + p.join(', ') + ')';
}

// Les modèles qui ont un bandeau, une colonne ou des titres sur fond de couleur : les seuls où « Dégradé » change quelque chose.
var _PDF_A5_MODELES_DEGRADE = ['bandeau', 'colonne', 'rectangles', 'vague', 'diagonales', 'ovales', 'frise', 'cadre', 'cartes', 'disponible'];

// Choix de « Plus d'options » valables sur tous les modèles : forme des puces, casse des titres, e-mail en gras.
function _pdfA5CssChoix(opts, P) {
  var formes = {
    rond: 'border-radius: 50%;', creux: 'border-radius: 50%; background: transparent !important; box-shadow: inset 0 0 0 .35mm currentColor;',
    triangle: 'clip-path: polygon(0 0, 100% 50%, 0 100%);', losange: 'transform: rotate(45deg);', tiret: 'height: .45mm; top: .68em;'
  };
  var css = formes[opts.formePuce] ? P + ' .liste-a5 li::before { ' + formes[opts.formePuce] + ' }' : '';
  var casse = { maj: 'uppercase', min: 'lowercase', normale: 'none' }[opts.titresCasse];
  if (casse) { css += P + ' h2 { text-transform: ' + casse + ' !important;' + (casse === 'uppercase' ? '' : ' letter-spacing: 0 !important;') + ' }'; }
  if (opts.coordGras && opts.coordGras.email) { css += P + ' .mail-a5 { font-weight: 700; }'; }
  return css;
}

// ---------- la feuille de style ----------
function _pdfA5ModelesCss(ctx, cv, bordPoly) {
  var id = ctx.modele.id, paysage = ctx.paysage;
  var base = (paysage ? 10 : 10.5) * ctx.echelle;
  var mm = function (v) { return (Math.round(v * ctx.marge * 100) / 100) + 'mm'; };
  var gap = function (v) { return (Math.round(v * ctx.espacement * 100) / 100) + 'mm'; };
  var lh = Math.round((paysage ? 1.26 : 1.32) * ctx.interligne * 1000) / 1000;
  var titre = Math.round((paysage ? 1.05 : 1.1) * ctx.titres * 1000) / 1000;
  var clair = _pdfA5Teinte(cv, 0.14);
  // « Dégradé » : les bandeaux et colonnes de couleur passent en douceur d'une teinte à une autre (mêmes deux sens que sur le CV A4).
  // Réglage propre au Mini CV : absent = couleur unie, sinon le sens choisi ('fonce-clair' ou 'clair-fonce').
  var degrade = !!ctx.opts.degradeA5, teintes = ctx.opts.degradeA5 === 'clair-fonce' ? _pdfA5Teinte(cv, 0.62) + ', ' + cv : cv + ', ' + _pdfA5Teinte(cv, 0.62);
  var fdH = degrade ? 'linear-gradient(90deg, ' + teintes + ')' : cv, fdV = degrade ? 'linear-gradient(180deg, ' + teintes + ')' : cv;
  var P = '.page-a5.ma5';
  var G = P + ' .corps-a5.une-zone > .colonne-a5';   // la zone en grille : ses règles de place l'emportent sur « toute la largeur »
  var css =
    P + ' { position: relative; isolation: isolate; display: flex; flex-direction: column; font-size: ' + base.toFixed(2) + 'pt; line-height: ' + lh + '; }' +
    P + ' * { margin: 0; padding: 0; }' +
    P + ' .groupe-rubrique { min-width: 0; }' +
    P + '.mesure-a5 * { overflow-wrap: normal !important; word-break: normal !important; }' +
    P + ' h2 { font-size: ' + titre + 'em; line-height: 1.25; text-transform: uppercase; letter-spacing: .04em; color: ' + cv + '; border-bottom: ' + (ctx.bordures === 'epaisse' ? '1mm' : '.6mm') + ' solid ' + cv + '; padding-bottom: .8mm; margin-bottom: ' + (paysage ? '1mm' : '1.5mm') + '; }' +
    P + ' .icone-titre { display: inline-flex; align-items: center; justify-content: center; margin-right: 1.5mm; }' +
    P + ' .icone-titre .icone-ligne { width: 1em; height: 1em; margin: 0; }' +
    P + ' .icone-ligne { width: .85em; height: .85em; vertical-align: -.1em; margin-right: .3em; }' +
    P + ' .liste-a5 { list-style: none; }' +
    P + ' .liste-a5 li { position: relative; padding-left: 3.5mm; }' +
    P + ' .liste-a5 li::before { content: ""; position: absolute; left: 0; top: .5em; width: 1.6mm; height: 1.6mm; background: ' + cv + '; }' +
    P + ' .item-a5 { margin-bottom: ' + gap(paysage ? 1.2 : 2) + '; }' +
    P + ' .item-a5 strong { display: block; }' +
    P + ' .item-a5-secondaire { display: block; font-size: .9em; color: #444; }' +
    P + ' .style-partie-souligne { text-decoration: underline; }' +
    P + ' .style-partie-italique { font-style: italic; }' +
    P + ' .objectif-a5 { font-size: ' + (paysage ? '1.6em' : '1.7em') + '; font-weight: 700; line-height: 1.1; text-transform: uppercase; letter-spacing: .02em; }' +
    P + ' .recherche-a5 { font-size: .95em; font-weight: 600; margin-top: 1mm; }' +
    P + ' .nom-a5 { font-size: 1.25em; font-weight: 600; margin-top: ' + (paysage ? '.5mm' : '1.5mm') + '; }' +
    P + ' .tel-a5 { font-size: 1.22em; font-weight: 700; }' +
    P + ' .coord-a5 { overflow-wrap: anywhere; }' +
    // Photo et initiales
    P + ' .photo-conteneur-a5, ' + P + ' .initiales-a5 { width: ' + (paysage ? '22mm' : '26mm') + '; height: ' + (paysage ? '22mm' : '26mm') + '; border-radius: 50%; flex: none; position: relative; }' +
    P + ' .photo-a5 { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: .8mm solid #fff; position: relative; z-index: 1; }' +
    P + ' .photo-conteneur-a5.avec-anneau::before { content: ""; position: absolute; top: 2mm; left: 2mm; width: 100%; height: 100%; border-radius: 50%; background: ' + cv + '; opacity: .3; }' +
    P + ' .initiales-a5 { display: flex; align-items: center; justify-content: center; text-align: center; font-size: 2.1em; font-weight: 700; color: #fff; z-index: 0; }' +
    P + ' .initiales-a5 > .rond-a5 { position: absolute; inset: 0; z-index: -1; border-radius: 50%; background: ' + cv + '; }' +
    P + ' .tete-a5 > .porte-a5 { display: flex; align-items: center; justify-content: center; align-self: stretch; flex: none; }' +
    P + ' .tete-a5 > .infos-a5 { display: grid; align-content: center; align-self: stretch; }' +
    // Corps : une zone en grille (debout) ou deux colonnes (couché)
    P + ' .tete-a5, ' + P + ' .corps-a5, ' + P + ' .pied-a5 { position: relative; z-index: 1; }' +
    P + ' .infos-a5 { flex: 1; min-width: 0; }' +
    P + ' .corps-a5 { flex: 1; display: flex; gap: ' + mm(6) + '; padding: ' + mm(paysage ? 3.5 : 5) + ' ' + mm(9) + ' ' + mm(paysage ? 4 : 6) + '; }' +
    P + ' .corps-a5 > .colonne-a5 { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + gap(paysage ? 2.5 : 4) + '; }' +
    P + ' .corps-a5.deux-zones > .zg { flex: 1.25; }' +
    P + ' .corps-a5.une-zone > .colonne-a5 { display: grid; grid-template-columns: 1fr 1fr; column-gap: ' + mm(6) + '; row-gap: ' + gap(3.5) + '; align-content: ' + (paysage ? 'start' : 'space-evenly') + '; }' +
    P + ' .corps-a5.une-zone > .colonne-a5 > .groupe-rubrique { grid-column: 1 / -1; }' +
    G + '.paire-comp > [data-rubrique="competences"], ' + G + '.paire-comp > [data-rubrique="atouts"] { grid-column: auto; }' +
    P + ' .pied-a5 { padding: 0 ' + mm(9) + ' ' + mm(5) + '; }' +
    P + ' .notes-a5 { border: .4mm dashed #777; border-radius: 2mm; min-height: ' + (paysage ? '9mm' : '14mm') + '; padding: 1.5mm 2.5mm; font-size: .85em; color: #555; }' +
    // Titres choisis par la personne
    P + '.titres-ruban .corps-a5 h2, ' + P + '.titres-ruban .principal-a5 h2 { background: ' + fdH + '; color: #fff; border: 0; letter-spacing: .02em; overflow-wrap: anywhere; padding: .7mm 6mm .7mm 3mm; width: fit-content; max-width: 100%; clip-path: polygon(0 0, 100% 0, calc(100% - 3mm) 50%, 100% 100%, 0 100%); }' +
    P + '.titres-pilule .corps-a5 h2, ' + P + '.titres-pilule .principal-a5 h2 { background: ' + clair + '; color: ' + cv + '; border: 0; letter-spacing: .02em; overflow-wrap: anywhere; border-radius: 8mm; padding: .7mm 4mm; width: fit-content; max-width: 100%; }' +
    P + '.titres-nus h2 { border-bottom: 0; }' +
    P + '.lecture-guidee-a5 .nom-a5 { color: ' + cv + '; }';

  if (id === 'bandeau') {
    css += P + ' .tete-a5 { display: flex; gap: ' + mm(6) + '; align-items: center; color: #fff; padding: ' + mm(paysage ? 5 : 7) + ' ' + mm(9) + ' ' + mm(paysage ? 4 : 5) + '; }' +
      P + ' .fond-a5 { position: absolute; inset: 0; z-index: -1; background: ' + fdH + '; ' + (bordPoly ? 'clip-path: ' + bordPoly + ';' : '') + ' }' +
      P + '.bord-forme .tete-a5 { padding-bottom: ' + mm(paysage ? 9 : 11) + '; }' +
      P + '.lecture-guidee-a5 .nom-a5 { color: #fff; }';
  }
  if (id === 'colonne' || id === 'vague') {
    var largeur = id === 'vague' ? (paysage ? '60mm' : '54mm') : '50mm';
    css += P + ' { flex-direction: row; }' +
      P + ' .cote-a5 { position: relative; z-index: 1; flex: none; width: ' + largeur + '; color: #fff; padding: ' + mm(paysage ? 5 : 8) + ' ' + mm(5) + (id === 'vague' ? '; padding-left: ' + mm(8) : '') + '; display: flex; flex-direction: column; gap: ' + gap(paysage ? 3 : 6) + '; }' +
      P + ' .cote-a5 .infos-a5 { flex: none; }' +
      P + ' .cote-a5 .fond-a5 { position: absolute; inset: 0; z-index: -1; background: ' + fdV + '; ' + (id === 'vague' ? 'clip-path: ' + _pdfA5VagueColonne() + ';' : '') + ' }' +
      P + ' .cote-a5 .colonne-a5 { display: flex; flex-direction: column; gap: ' + gap(paysage ? 3 : 6) + '; }' +
      P + ' .cote-a5 h2 { color: #fff; border-bottom: .3mm solid #ffffff; }' +
      P + ' .cote-a5 .liste-a5 li::before { background: #fff; }' +
      P + ' .cote-a5 .item-a5-secondaire { color: #fff; }' +
      P + ' .cote-a5 .coord-a5 { font-size: min(.9em, 10pt); }' +
      P + ' .cote-a5 .tel-a5 { font-size: min(1.15em, 12.5pt); }' +
      P + ' .cote-a5 .photo-conteneur-a5 { align-self: center; }' +
      P + '.lecture-guidee-a5 .cote-a5 .nom-a5 { color: #fff; }' +
      P + ' .principal-a5 { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + gap(paysage ? 2.5 : 4) + '; padding: ' + mm(paysage ? 5 : 8) + ' ' + mm(6) + ' ' + mm(paysage ? 4 : 6) + '; }' +
      P + ' .titre-a5 .objectif-a5 { color: ' + cv + '; }' +
      (paysage
        ? P + ' .principal-a5 > .colonne-a5 { display: grid; grid-template-columns: 1.2fr 1fr; grid-auto-rows: min-content; column-gap: ' + mm(6) + '; row-gap: ' + gap(2.5) + '; }' +
          P + ' .principal-a5 > .colonne-a5 > [data-rubrique="experiences"] { grid-column: 1; grid-row: 1 / span 4; }'
        : P + ' .principal-a5 > .colonne-a5 { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: ' + gap(4) + '; }');
  }
  if (id === 'rectangles') {
    css += P + ' { padding: ' + mm(6) + '; gap: ' + gap(3) + '; }' +
      P + ' .tete-a5 { display: flex; gap: ' + mm(5) + '; align-items: center; border: .5mm solid ' + cv + '; border-radius: 4mm; padding: 3.5mm 5mm; }' +
      P + ' .objectif-a5 { color: ' + cv + '; }' +
      P + ' .corps-a5 { padding: 0; }' +
      P + ' .rubrique-a5 { border: .4mm solid ' + cv + '; border-radius: 3.5mm; overflow: hidden; height: 100%; }' +
      P + ' .rubrique-a5 > h2 { background: ' + fdH + '; color: #fff; border: 0; padding: 1.2mm 3mm; margin: 0; text-align: center; }' +
      P + ' .corps-a5 .rubrique-a5 > h2 { width: auto; clip-path: none; border-radius: 0; }' +
      P + ' .rubrique-a5 > :not(h2) { padding-left: 3mm; padding-right: 3mm; }' +
      P + ' .rubrique-a5 > h2 + * { margin-top: 2mm; }' +
      P + ' .rubrique-a5 > :last-child { margin-bottom: 2mm; }' +
      P + ' .liste-a5 li { padding-left: 6.5mm; }' +
      P + ' .liste-a5 li::before { left: 3mm; }' +
      P + ' .corps-a5 { gap: ' + mm(3) + '; }' +
      P + ' .corps-a5 > .colonne-a5 { gap: ' + gap(3) + '; }' +
      P + ' .corps-a5.une-zone > .colonne-a5 { column-gap: ' + mm(3) + '; row-gap: ' + gap(3) + '; align-content: ' + (paysage ? 'stretch' : 'space-between') + '; }' +
      (paysage
        ? P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1fr 1.35fr 1fr; grid-template-rows: auto 1fr; }' +
          G + ' > [data-rubrique="competences"] { grid-column: 1; grid-row: 1; }' +
          G + ' > [data-rubrique="formations"] { grid-column: 1; grid-row: 2; }' +
          G + ' > [data-rubrique="experiences"] { grid-column: 2; grid-row: 1 / 3; }' +
          G + ' > [data-rubrique="atouts"] { grid-column: 3; grid-row: 1; }' +
          G + ' > [data-rubrique="pratique"] { grid-column: 3; grid-row: 2; }' +
          G + ' > [data-rubrique="autres"] { grid-column: 1 / -1; }'
        : '') +
      P + ' .pied-a5 { padding: 0; }';
  }
  if (id === 'epure') {
    css += P + ' h2 { color: #111; border-bottom: .3mm solid #111; }' +
      P + ' .liste-a5 li::before { background: #111; }' +
      P + ' .tete-a5 { display: flex; flex-direction: ' + (paysage ? 'row' : 'column') + '; justify-content: center; align-items: center; gap: ' + (paysage ? mm(5) : '.8mm') + '; text-align: center; border-bottom: .7mm solid #111; margin: ' + mm(paysage ? 5 : 8) + ' ' + mm(10) + ' 0; padding-bottom: ' + mm(paysage ? 2 : 3.5) + '; }' +
      P + ' .infos-a5 { flex: ' + (paysage ? '0 1 auto' : 'none') + '; }' +
      P + ' .photo-a5 { border-color: #111; }' +
      P + ' .corps-a5 { padding: ' + mm(paysage ? 3.5 : 4) + ' ' + mm(10) + ' ' + mm(paysage ? 4 : 7) + '; }' +
      (paysage
        ? P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1fr 1.35fr 1fr; grid-template-rows: auto 1fr; column-gap: ' + mm(5.5) + '; }' +
          G + ' > [data-rubrique="competences"] { grid-column: 1; grid-row: 1; }' +
          G + ' > [data-rubrique="atouts"] { grid-column: 1; grid-row: 2; }' +
          G + ' > [data-rubrique="experiences"] { grid-column: 2; grid-row: 1; }' +
          G + ' > [data-rubrique="formations"] { grid-column: 2; grid-row: 2; }' +
          G + ' > [data-rubrique="pratique"] { grid-column: 3; grid-row: 1 / 3; }' +
          G + ' > [data-rubrique="autres"] { grid-column: 1 / -1; }'
        : G + '.paire-fin > [data-rubrique="atouts"], ' + G + '.paire-fin > [data-rubrique="pratique"] { grid-column: auto; }' +
          G + '.paire-comp > [data-rubrique="competences"] { grid-column: 1 / -1; }');
  }
  if (id === 'diagonales') {
    css += P + ' .tete-a5 { display: flex; gap: ' + mm(6) + '; align-items: center; color: #fff; padding: ' + mm(paysage ? 4.5 : 7) + ' ' + mm(9) + ' ' + mm(paysage ? 9 : 13) + '; }' +
      P + ' .fond-a5 { position: absolute; inset: 0; z-index: -1; background: ' + fdH + '; clip-path: polygon(0 0, 100% 0, 100% 62%, 0 100%); }' +
      P + ' .lisere-a5 { position: absolute; inset: 0; z-index: -2; background: ' + _pdfA5Teinte(cv, 0.3) + '; clip-path: polygon(0 100%, 100% 62%, 100% 74%, 12% 100%); }' +
      P + ' .coin-a5 { position: absolute; right: 0; bottom: 0; width: 34mm; height: 22mm; background: ' + cv + '; clip-path: polygon(100% 0, 100% 100%, 0 100%); }' +
      P + ' .corps-a5 h2 { border-bottom: 0; border-left: 2mm solid ' + cv + '; padding: 0 0 0 2mm; }' +
      P + '.lecture-guidee-a5 .nom-a5 { color: #fff; }';
  }
  if (id === 'ovales') {
    css += P + ' .ovale-a5 { position: absolute; border-radius: 50%; background: ' + cv + '; z-index: 0; }' +
      P + ' .o1 { width: 66mm; height: 38mm; left: -28mm; top: -20mm; }' +
      P + ' .o2 { width: 50mm; height: 30mm; left: -6mm; top: -22mm; background: ' + _pdfA5Teinte(cv, 0.3) + '; }' +
      P + ' .o3 { width: 70mm; height: 34mm; right: -32mm; bottom: -23mm; }' +
      P + ' .o4 { width: 46mm; height: 26mm; right: 14mm; bottom: -20mm; background: ' + _pdfA5Teinte(cv, 0.3) + '; }' +
      P + ' .tete-a5 { display: flex; flex-direction: ' + (paysage ? 'row' : 'column') + '; justify-content: center; align-items: center; gap: ' + (paysage ? mm(6) : '1mm') + '; text-align: ' + (paysage ? 'left' : 'center') + '; padding: ' + mm(paysage ? 6 : 11) + ' ' + mm(12) + ' 0; }' +
      P + ' .infos-a5 { flex: ' + (paysage ? '0 1 auto' : 'none') + '; }' +
      P + ' .objectif-a5 { display: inline-block; background: ' + fdH + '; color: #fff; border-radius: 12mm; padding: ' + (paysage ? '1.2mm 5mm' : '1.8mm 7mm') + '; font-size: ' + (paysage ? '1.35em' : '1.48em') + '; }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' .corps-a5 { padding: ' + mm(3) + ' ' + mm(11) + ' ' + mm(paysage ? 6 : 9) + '; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; background: ' + clair + '; border-radius: 6mm; padding: .6mm 4mm; }';
  }
  if (id === 'frise') {
    css += P + ' .tete-a5 { display: flex; align-items: stretch; border-bottom: 1.2mm solid ' + cv + '; }' +
      P + ' .bloc-a5 { flex: 1; min-width: 0; background: ' + fdV + '; color: #fff; padding: ' + mm(paysage ? 4 : 6) + ' ' + mm(6) + ' ' + mm(paysage ? 3.5 : 5) + ' ' + mm(9) + '; }' +
      P + ' .joue-a5 { position: relative; z-index: 0; display: flex; align-items: center; justify-content: center; padding: ' + mm(paysage ? 2 : 4) + ' ' + mm(7) + ' ' + mm(paysage ? 2 : 4) + ' ' + mm(12) + '; }' +
      P + ' .joue-a5 .fond-a5 { position: absolute; inset: 0; z-index: -1; background: ' + _pdfA5Teinte(cv, 0.16) + '; clip-path: polygon(22% 0, 100% 0, 100% 100%, 0 100%); }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' [data-rubrique="experiences"] .item-a5, ' + P + ' [data-rubrique="formations"] .item-a5 { position: relative; border-left: .6mm solid ' + cv + '; margin-left: 1.5mm; padding-left: 4mm; margin-bottom: 0; padding-bottom: ' + gap(paysage ? 1.2 : 2) + '; }' +
      P + ' [data-rubrique="experiences"] .item-a5::before, ' + P + ' [data-rubrique="formations"] .item-a5::before { content: ""; position: absolute; left: -1.8mm; top: 1.2mm; width: 3mm; height: 3mm; border-radius: 50%; background: ' + cv + '; }' +
      // Le cœur blanc du point est posé à part : le Word ne dessine pas le contour d’un rond.
      P + ' [data-rubrique="experiences"] .item-a5::after, ' + P + ' [data-rubrique="formations"] .item-a5::after { content: ""; position: absolute; left: -1.1mm; top: 1.9mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #fff; }' +
      P + '.lecture-guidee-a5 .nom-a5 { color: #fff; }';
  }
  if (id === 'pictos') {
    css += P + ' .tete-a5 { display: flex; gap: ' + mm(6) + '; align-items: center; margin: ' + mm(paysage ? 4 : 7) + ' ' + mm(9) + ' 0; padding: ' + mm(paysage ? 2.5 : 4) + ' ' + mm(6) + '; border-radius: 18mm; background: ' + clair + '; }' +
      P + ' .objectif-a5 { color: ' + cv + '; font-size: ' + (paysage ? '1.5em' : '1.52em') + '; }' +
      P + ' .corps-a5 h2 { display: flex; align-items: center; border-bottom: 0; }' +
      P + ' h2 .icone-titre { width: 6.6mm; height: 6.6mm; border-radius: 50%; background: ' + cv + '; color: #fff; flex: none; margin-right: 2mm; }' +
      P + ' h2 .icone-titre .icone-ligne { width: 4.2mm; height: 4.2mm; stroke: #fff; }';
  }
  if (id === 'cadre') {
    css += P + ' .cadre-a5 { position: absolute; inset: 4mm; border: .6mm solid ' + cv + '; pointer-events: none; z-index: 0; }' +
      P + ' .cadre-a5.interieur { inset: 5.6mm; border-width: .25mm; }' +
      P + ' .tete-a5 { display: flex; gap: ' + mm(5) + '; align-items: center; margin: ' + mm(paysage ? 7 : 9) + ' ' + mm(10) + ' 0; }' +
      P + ' .tete-a5 .infos-a5 { border-left: 3mm solid ' + cv + '; padding-left: 4mm; }' +
      P + ' .objectif-a5 { color: ' + cv + '; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; background: ' + fdH + '; color: #fff; padding: .6mm 2.5mm; }' +
      P + ' .corps-a5 { padding: ' + mm(paysage ? 3 : 4) + ' ' + mm(10) + ' ' + mm(paysage ? 7 : 8) + '; }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' .pied-a5 { padding: 0 ' + mm(10) + ' ' + mm(8) + '; }';
  }
  var tete = P + ' .tete-a5', infosTete = P + ' .tete-a5 > .infos-a5', casse = P + ' .objectif-a5 { text-transform: none; letter-spacing: 0; }';
  var rub = function (c) { return G + ' > [data-rubrique="' + c + '"]'; };
  if (id === 'grandtitre') {
    css += tete + ' { display: flex; gap: ' + mm(5) + '; align-items: flex-start; padding: ' + mm(paysage ? 4.5 : 8) + ' ' + mm(9) + ' ' + mm(paysage ? 1.5 : 3) + '; }' +
      infosTete + ' { align-content: start; }' +
      P + ' .objectif-a5 { color: ' + cv + '; font-size: ' + (paysage ? '2.1em' : '2.55em') + '; font-weight: 800; line-height: 1; letter-spacing: 0; }' +
      P + ' .objectif-a5::after { content: ""; display: block; width: 14mm; height: 1.8mm; background: ' + cv + '; margin-top: ' + (paysage ? '1.5mm' : '2.5mm') + '; }' +
      P + ' .ligne-a5 { position: relative; z-index: 1; display: flex; flex-wrap: wrap; column-gap: ' + mm(5) + '; margin: 0 ' + mm(9) + '; padding: ' + mm(1.5) + ' 0; border-top: .3mm solid #1d2330; border-bottom: .3mm solid #1d2330; font-weight: 600; }' +
      P + ' .ligne-a5 .tel-a5 { font-size: 1em; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; letter-spacing: 0; }' +
      P + ' .corps-a5.deux-zones > .zg { flex: 1.25; }';
  }
  if (id === 'initiales') {
    css += tete + ' { display: flex; gap: ' + mm(5) + '; align-items: center; padding: ' + mm(paysage ? 4.5 : 8) + ' ' + mm(9) + ' ' + mm(paysage ? 2.5 : 4) + '; }' +
      casse +
      P + ' .nom-a5 { font-size: ' + (paysage ? '1.7em' : '1.85em') + '; font-weight: 700; margin-top: 0; line-height: 1.15; }' +
      P + ' .objectif-a5 { color: ' + cv + '; font-size: 1.5em; font-weight: 600; }' +
      P + ' .initiales-a5 { font-size: 2.6em; font-weight: 800; }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' .ligne-a5 { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: ' + mm(4) + '; padding: ' + mm(paysage ? 1.5 : 2.2) + ' ' + mm(9) + '; background: ' + _pdfA5Teinte(cv, 0.11) + '; font-weight: 600; }' +
      P + ' .ligne-a5 .tel-a5 { font-size: 1em; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; letter-spacing: 0; }' +
      P + ' .corps-a5.deux-zones > .zg { flex: 1.25; }';
  }
  if (id === 'cartes') {
    css += P + ' { padding: ' + mm(paysage ? 4 : 5) + '; gap: ' + gap(paysage ? 2.5 : 3) + '; background: ' + _pdfA5Teinte(cv, 0.08) + '; }' +
      tete + ' { display: flex; gap: ' + mm(5) + '; align-items: center; background: ' + fdH + '; color: #fff; border-radius: 4mm; padding: ' + mm(paysage ? 3 : 4) + ' ' + mm(5) + '; }' +
      casse +
      P + ' .rang-a5 { display: flex; flex-wrap: wrap; column-gap: ' + mm(3.5) + '; font-size: .92em; }' +
      P + ' .rang-a5 .tel-a5 { font-size: 1.1em; }' +
      P + '.lecture-guidee-a5 .nom-a5 { color: #fff; }' +
      P + ' .corps-a5 { padding: 0; }' +
      P + ' .corps-a5.une-zone > .colonne-a5 { column-gap: ' + mm(3) + '; row-gap: ' + gap(paysage ? 2.5 : 3) + '; align-content: start; }' +
      P + ' .corps-a5 .rubrique-a5 { box-sizing: border-box; height: 100%; background: #fff; border-radius: 3.5mm; padding: ' + mm(paysage ? 2.2 : 3) + ' ' + mm(3.5) + '; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; padding-bottom: .4mm; }' +
      (paysage
        ? P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1.6fr 1fr 1fr; }' +
          rub('experiences') + ' { grid-column: 1; grid-row: 1 / span 2; }' +
          rub('competences') + ' { grid-column: 2; grid-row: 1; }' +
          rub('atouts') + ' { grid-column: 3; grid-row: 1; }' +
          rub('formations') + ' { grid-column: 2 / span 2; grid-row: 2; }' +
          rub('pratique') + ' { grid-column: 1 / -1; grid-row: 3; }' +
          rub('autres') + ' { grid-column: 1 / -1; }'
        : '') +
      P + ' .pied-a5 { padding: 0; }' +
      P + ' .notes-a5 { background: #fff; }';
  }
  if (id === 'marge') {
    css += tete + ' { display: flex; gap: ' + mm(5) + '; align-items: center; margin: 0 ' + mm(9) + '; padding: ' + mm(paysage ? 4.5 : 8) + ' 0 ' + mm(paysage ? 2.5 : 4) + '; border-bottom: 1mm solid ' + cv + '; }' +
      casse +
      P + ' .objectif-a5 { color: ' + cv + '; font-size: ' + (paysage ? '1.7em' : '1.85em') + '; }' +
      P + ' .rang-a5 { display: flex; flex-wrap: wrap; column-gap: ' + mm(3.5) + '; }' +
      P + ' .rang-a5 .tel-a5 { font-size: 1em; }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' .corps-a5 { padding: ' + mm(paysage ? 3 : 4) + ' ' + mm(9) + ' ' + mm(paysage ? 4 : 6) + '; }' +
      (paysage
        ? P + ' .corps-a5 h2 { border-bottom: 0; }' + P + ' .corps-a5.deux-zones > .zg { flex: 1.35; }'
        : P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1fr; align-content: start; row-gap: ' + gap(3) + '; }' +
          P + ' .corps-a5 .rubrique-a5 { display: grid; grid-template-columns: 10em 1fr; column-gap: ' + mm(3) + '; align-content: start; border-bottom: .2mm solid #d5d9e4; padding-bottom: ' + gap(1) + '; }' +
          // Le titre occupe la marge sur toute la hauteur de la rubrique ; chaque ligne du contenu reste dans la colonne de droite.
          P + ' .corps-a5 .rubrique-a5 > h2 { grid-column: 1; grid-row: 1 / span 12; align-self: start; border: 0; font-size: .95em; letter-spacing: 0; overflow-wrap: anywhere; }' +
          P + ' .corps-a5 .rubrique-a5 > :not(h2) { grid-column: 2; }');
  }
  if (id === 'arche') {
    var larg = paysage ? '52mm' : '48mm', ph = paysage ? '30mm' : '37mm', ht = paysage ? '35mm' : '46mm';
    var arc = (paysage ? '15mm 15mm' : '18.5mm 18.5mm') + ' 3mm 3mm';
    css += P + ' { flex-direction: row; }' +
      casse +
      P + ' .cote-a5 { position: relative; z-index: 1; flex: none; width: ' + larg + '; padding: ' + mm(paysage ? 4 : 6) + ' ' + mm(5) + '; display: flex; flex-direction: column; gap: ' + gap(paysage ? 2.5 : 4) + '; }' +
      P + ' .cote-a5 .fond-a5 { position: absolute; inset: 0; z-index: -1; background: ' + _pdfA5Teinte(cv, 0.13) + '; }' +
      P + ' .cote-a5 .infos-a5 { flex: none; }' +
      P + ' .cote-a5 .colonne-a5 { display: flex; flex-direction: column; gap: ' + gap(3) + '; }' +
      P + ' .cote-a5 .photo-conteneur-a5, ' + P + ' .cote-a5 .initiales-a5 { align-self: center; width: ' + ph + '; height: ' + ht + '; border-radius: ' + arc + '; }' +
      P + ' .cote-a5 .photo-a5 { border-radius: ' + arc + '; border: 0; }' +
      P + ' .cote-a5 .initiales-a5 > .rond-a5 { border-radius: ' + arc + '; }' +
      P + ' .cote-a5 .photo-conteneur-a5.avec-anneau::before { border-radius: ' + arc + '; }' +
      P + ' .cote-a5 .nom-a5 { color: ' + cv + '; font-size: 1.45em; font-weight: 700; line-height: 1.15; margin-bottom: 1.5mm; overflow-wrap: anywhere; }' +
      P + ' .cote-a5 .coord-a5 { font-size: min(.9em, 10pt); }' +
      P + ' .cote-a5 .tel-a5 { font-size: min(1.1em, 12.5pt); }' +
      P + ' .principal-a5 { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + gap(paysage ? 2.5 : 4) + '; padding: ' + mm(paysage ? 5 : 8) + ' ' + mm(6) + ' ' + mm(paysage ? 4 : 6) + '; }' +
      P + ' .titre-a5 .objectif-a5 { color: ' + cv + '; font-size: ' + (paysage ? '1.7em' : '1.8em') + '; }' +
      P + ' .principal-a5 h2 { border-bottom: 0; letter-spacing: 0; overflow-wrap: anywhere; }' +
      P + ' .principal-a5 > .colonne-a5.paire-comp [data-rubrique="competences"] h2 { font-size: .95em; }' +
      P + ' .principal-a5 > .colonne-a5 { display: grid; grid-template-columns: 1.15fr 1fr; column-gap: ' + mm(4) + '; row-gap: ' + gap(paysage ? 2.2 : 3.5) + '; align-content: start; }' +
      P + ' .principal-a5 > .colonne-a5 > .groupe-rubrique { grid-column: 1 / -1; }' +
      P + ' .principal-a5 > .colonne-a5.paire-comp > [data-rubrique="competences"], ' + P + ' .principal-a5 > .colonne-a5.paire-comp > [data-rubrique="atouts"] { grid-column: auto; }';
  }
  if (id === 'disponible') {
    css += tete + ' { display: flex; gap: ' + mm(5) + '; align-items: center; padding: ' + mm(paysage ? 4.5 : 8) + ' ' + mm(9) + ' ' + mm(paysage ? 2 : 4) + '; }' +
      casse +
      P + ' .nom-a5 { color: ' + cv + '; font-size: ' + (paysage ? '1.8em' : '2em') + '; font-weight: 700; margin-top: 0; line-height: 1.15; }' +
      P + ' .objectif-a5 { font-size: 1.4em; font-weight: 600; }' +
      P + ' .pastille-a5 { display: inline-block; justify-self: start; background: #ffd23f; color: #14213d; font-weight: 800; padding: .8mm 3.5mm; margin-top: 1.5mm; border-radius: 8mm; }' +
      P + ' .photo-a5 { border-color: ' + cv + '; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; letter-spacing: 0; }' +
      P + ' .corps-a5.deux-zones > .zg { flex: 1.25; }' +
      P + ' .bas-a5 { position: relative; z-index: 1; display: flex; justify-content: space-between; gap: ' + mm(5) + '; background: ' + fdH + '; color: #fff; padding: ' + mm(paysage ? 2.5 : 4) + ' ' + mm(9) + '; }' +
      P + ' .bas-a5 .bas-g .tel-a5 { font-size: 1.65em; }' +
      P + ' .bas-a5 .bas-d { text-align: right; font-size: .95em; }' +
      P + ' .pied-a5 { padding-bottom: ' + mm(2.5) + '; }';
  }
  if (id === 'journal') {
    var encreJ = '#1d1d1f';
    css += P + ' { font-family: Georgia, "Times New Roman", serif; }' +
      P + ' .tete-a5 { display: block; margin: ' + mm(paysage ? 4 : 7) + ' ' + mm(9) + ' 0; padding: 0; border-top: 1.2mm solid ' + encreJ + '; }' +
      P + ' .tete-a5 .nom-a5 { text-align: center; text-transform: uppercase; font-weight: 700; line-height: 1.05; letter-spacing: -.01em; margin: 0; padding: 1.5mm 0; color: ' + encreJ + '; border-bottom: 1.2mm double ' + encreJ + '; }' +
      P + ' .une-a5 { display: grid; grid-template-columns: ' + (paysage ? '1.5fr 1fr' : '1.2fr 1fr') + '; gap: ' + mm(4) + '; align-items: center; padding: ' + mm(2) + ' 0 ' + mm(2.5) + '; border-bottom: .3mm solid ' + encreJ + '; }' +
      P + ' .une-a5 .infos-a5 { display: block; }' +
      P + ' .une-a5 .objectif-a5 { color: ' + encreJ + '; font-size: ' + (paysage ? '1.7em' : '1.9em') + '; font-weight: 700; text-transform: none; letter-spacing: 0; line-height: 1.05; }' +
      P + ' .droite-a5 { display: flex; align-items: center; gap: ' + mm(3) + '; border-left: .8mm solid ' + cv + '; padding-left: ' + mm(3) + '; font-family: Arial, sans-serif; font-size: .9em; }' +
      P + ' .droite-a5 .photo-conteneur-a5 { width: ' + (paysage ? '15mm' : '18mm') + '; height: ' + (paysage ? '15mm' : '18mm') + '; }' +
      P + ' .droite-a5 .tel-a5 { font-size: 1.05em; }' +
      P + ' .droite-a5 .mail-a5 { font-size: ' + (paysage ? '1em' : '.84em') + '; }' +
      P + ' .corps-a5 h2 { font-family: Arial, sans-serif; font-size: .72em; letter-spacing: .1em; border-bottom: .4mm solid ' + cv + '; }' +
      P + ' .corps-a5 > .zd h2 { font-size: .66em; letter-spacing: 0; }' + P + '.remplie-a5 .corps-a5 > .zd h2 { font-size: min(.95em, 5.2mm); }' +   // colonne étroite : « MES COMPÉTENCES » doit y tenir en entier
      P + ' .corps-a5.deux-zones > .zg { flex: 1.45; }' +
      P + ' .corps-a5.deux-zones > .zd { flex: 1; background: ' + _pdfA5Teinte(cv, 0.11) + '; padding: ' + mm(3) + '; align-self: flex-start; }' +
      P + ' .item-a5-secondaire { font-style: italic; color: ' + cv + '; }' +
      P + ' .liste-a5 li::before { background: ' + encreJ + '; }';
  }
  if (id === 'affiche') {
    var noirA = '#0d0f12';
    css += P + ' { overflow: hidden; }' +
      P + ' .infos-a5 .coord-bloc-a5 { display: flex; flex-wrap: wrap; gap: ' + mm(0.6) + ' ' + mm(4) + '; margin-top: ' + mm(2.2) + '; font-size: .92em; font-weight: 600; }' +
      P + ' .infos-a5 .coord-bloc-a5 .coord-a5 { margin: 0; }' +
      P + ' .disque-a5 { position: absolute; z-index: 0; right: -22mm; top: -26mm; width: ' + (paysage ? '80mm' : '96mm') + '; height: ' + (paysage ? '80mm' : '96mm') + '; border-radius: 50%; background: radial-gradient(circle at 30% 28%, ' + _pdfA5Teinte(cv, 0.45) + ', ' + cv + '); }' +
      P + ' .tete-a5 { display: flex; justify-content: space-between; align-items: flex-end; gap: ' + mm(4) + '; padding: ' + mm(paysage ? 5 : 8) + ' ' + mm(9) + ' ' + mm(paysage ? 2 : 3) + '; }' +
      P + ' .tete-a5 .nom-a5 { color: ' + noirA + '; font-weight: 900; text-transform: uppercase; line-height: .92; letter-spacing: -.035em; margin: 0; }' +
      P + ' .objectif-a5 { color: ' + cv + '; font-size: 1.5em; font-weight: 300; text-transform: none; letter-spacing: 0; margin-top: ' + mm(2) + '; }' +
      P + ' .photo-a5 { border-color: #fff; box-shadow: 0 1mm 3mm rgba(0,0,0,.3); }' +
      P + ' .corps-a5 { padding-top: ' + mm(paysage ? 3 : 5) + '; }' +
      P + ' .corps-a5.deux-zones > .zg { flex: 0 0 ' + (paysage ? '46mm' : '38mm') + '; }' +
      P + ' .corps-a5.deux-zones > .zd { flex: 1; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; border-top: .9mm solid ' + noirA + '; padding: 1mm 0 0; color: ' + noirA + '; font-size: .72em; letter-spacing: .2em; }' +
      P + ' .item-a5-secondaire { color: ' + cv + '; font-weight: 700; }';
  }
  if (id === 'bento') {
    var ombreB = '0 1.6mm 4.5mm rgba(35,50,90,.13)';
    css += P + ' { padding: ' + mm(paysage ? 4 : 5) + '; gap: ' + gap(paysage ? 2.5 : 3) + '; background: linear-gradient(135deg, #eef1f7, #e3e8f2); }' +
      P + ' .tete-a5 { display: grid; grid-template-columns: 1.7fr 1fr; gap: ' + mm(3) + '; align-items: stretch; padding: 0; }' +
      P + ' .nom-tuile-a5 { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: .5mm; padding: ' + mm(paysage ? 3.5 : 5) + ' ' + mm(5) + '; border-radius: 5mm; color: #fff; background: linear-gradient(140deg, ' + cv + ', color-mix(in srgb, ' + cv + ' 55%, #1b1b3a)); box-shadow: ' + ombreB + '; }' +
      P + ' .nom-tuile-a5::after { content: ""; position: absolute; right: -12mm; top: -12mm; width: 38mm; height: 38mm; border-radius: 50%; background: rgba(255,255,255,.14); }' +
      P + ' .nom-tuile-a5 > * { position: relative; z-index: 1; }' +
      P + ' .nom-tuile-a5 .photo-conteneur-a5 { width: ' + (paysage ? '14mm' : '17mm') + '; height: ' + (paysage ? '14mm' : '17mm') + '; margin-bottom: ' + mm(2) + '; }' +
      P + ' .nom-tuile-a5 .photo-a5 { border-color: rgba(255,255,255,.85); }' +
      P + ' .nom-tuile-a5 .objectif-a5 { font-size: 1.3em; font-weight: 300; text-transform: none; letter-spacing: 0; }' +
      P + ' .nom-tuile-a5 .nom-a5 { font-size: 1.45em; font-weight: 800; letter-spacing: -.02em; margin-top: 0; }' +
      // Le nom est écrit en premier (lecture du PDF) et la tuile se remplit de bas en haut : le dessin garde la photo en haut et le nom en bas.
      P + ' .nom-tuile-a5 { flex-direction: column-reverse; justify-content: flex-start; }' +
      P + ' .coord-tuile-a5 { display: flex; flex-direction: column; justify-content: center; gap: .6mm; padding: ' + mm(3) + ' ' + mm(4) + '; border-radius: 5mm; background: #fff; box-shadow: ' + ombreB + '; font-size: .9em; }' +
      P + ' .corps-a5 { padding: 0; }' +
      P + ' .corps-a5.une-zone > .colonne-a5 { column-gap: ' + mm(3) + '; row-gap: ' + gap(paysage ? 2.5 : 3) + '; align-content: start; }' +
      P + ' .corps-a5 .rubrique-a5 { box-sizing: border-box; height: 100%; background: #fff; border-radius: 4.5mm; padding: ' + mm(paysage ? 2.2 : 3) + ' ' + mm(3.5) + '; box-shadow: ' + ombreB + '; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; font-size: .75em; letter-spacing: .16em; }' +
      P + ' [data-rubrique="experiences"] .item-a5 { border-left: 1mm solid ' + cv + '; padding-left: ' + mm(2.5) + '; }' +
      (paysage
        ? P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1.6fr 1fr 1fr; }' +
          rub('experiences') + ' { grid-column: 1; grid-row: 1 / span 2; }' +
          rub('competences') + ' { grid-column: 2; grid-row: 1; }' +
          rub('atouts') + ' { grid-column: 3; grid-row: 1; }' +
          rub('formations') + ' { grid-column: 2 / span 2; grid-row: 2; }' +
          rub('pratique') + ' { grid-column: 1 / -1; grid-row: 3; }' +
          rub('autres') + ' { grid-column: 1 / -1; }'
        : '') +
      P + ' .pied-a5 { padding: 0; }' +
      P + ' .notes-a5 { background: #fff; }';
  }
  if (id === 'riviere') {
    var chemin = 'M30,-100 C14,-50 14,-50 30,0 C46,50 46,50 30,100 C14,150 14,150 30,200 C46,250 46,250 30,300';
    var onde = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'200\' viewBox=\'0 0 60 200\'%3E%3Cpath d=\'' + chemin + '\' fill=\'none\' stroke=\'%23000\' stroke-opacity=\'.2\' stroke-width=\'34\'/%3E%3Cpath d=\'' + chemin + '\' fill=\'none\' stroke=\'%23000\' stroke-width=\'6\'/%3E%3C/svg%3E")';
    var ombreR = '0 1.4mm 4mm color-mix(in srgb, ' + cv + ' 28%, transparent)';
    var encreR = 'color-mix(in srgb, ' + cv + ' 55%, #000)';
    var exp = P + ' [data-rubrique="experiences"] .rubrique-a5';
    css += P + ' { background: linear-gradient(180deg, #f6fbfd 0%, color-mix(in srgb, ' + cv + ' 11%, #fff) 100%); }' +
      P + ' .tete-a5 { display: flex; justify-content: space-between; align-items: center; gap: ' + mm(4) + '; padding: ' + mm(paysage ? 4 : 7) + ' ' + mm(9) + ' ' + mm(2) + '; }' +
      P + ' .tete-a5 .nom-a5 { color: ' + encreR + '; font-size: ' + (paysage ? '1.9em' : '2.1em') + '; font-weight: 800; letter-spacing: -.03em; line-height: 1; margin-top: 0; }' +
      P + ' .tete-a5 .objectif-a5 { color: #1d2433; font-size: 1.05em; font-weight: 300; letter-spacing: .07em; margin-top: ' + mm(1.5) + '; text-transform: uppercase; }' +
      P + ' .photo-a5 { border-color: #fff; box-shadow: ' + ombreR + '; }' +
      P + ' .coord-bloc-a5 { flex: none; max-width: 42%; text-align: right; font-size: .92em; }' +
      P + ' .corps-a5 h2 { border-bottom: 0; color: ' + encreR + '; font-size: .75em; letter-spacing: .18em; }' +
      // Les compétences sont des galets au bord de l'eau.
      P + ' [data-rubrique="competences"] .liste-a5, ' + P + ' [data-rubrique="atouts"] .liste-a5 { display: flex; flex-wrap: wrap; gap: ' + mm(1.5) + '; }' +
      P + ' [data-rubrique="competences"] .liste-a5 li, ' + P + ' [data-rubrique="atouts"] .liste-a5 li { padding: .3mm ' + mm(2.5) + '; background: #fff; border: .5mm solid ' + cv + '; border-radius: 6mm; font-weight: 600; box-shadow: 0 .6mm 1.6mm color-mix(in srgb, ' + cv + ' 22%, transparent); }' +
      P + ' [data-rubrique="competences"] .liste-a5 li::before, ' + P + ' [data-rubrique="atouts"] .liste-a5 li::before { display: none; }' +
      // Les expériences : une carte à gauche, la suivante à droite, de part et d'autre de la rivière.
      exp + ' { position: relative; display: grid; grid-template-columns: 1fr 1fr; column-gap: 14mm; align-items: start; isolation: isolate; }' +
      exp + ' > h2 { grid-column: 1 / -1; }' +
      exp + '::before { content: ""; position: absolute; left: 50%; margin-left: -30px; width: 60px; top: 7mm; bottom: 1mm; z-index: -1; background: ' + cv + '; -webkit-mask-image: ' + onde + '; mask-image: ' + onde + '; -webkit-mask-size: 60px 200px; mask-size: 60px 200px; -webkit-mask-repeat: repeat-y; mask-repeat: repeat-y; }' +
      exp + ' > .item-a5 { position: relative; min-width: 0; box-sizing: border-box; margin: 0 0 ' + mm(2.5) + '; padding: ' + mm(2.2) + ' ' + mm(3) + '; background: rgba(255,255,255,.93); border-radius: 3.5mm; border-top: 1.2mm solid ' + cv + '; box-shadow: ' + ombreR + '; }' +
      exp + ' > .item-a5:nth-of-type(even) { margin-top: ' + mm(7) + '; }' +
      exp + ' > .item-a5::before { content: ""; position: absolute; top: 4.5mm; right: -26px; width: 26px; height: .8mm; background: ' + cv + '; }' +
      exp + ' > .item-a5:nth-of-type(even)::before { right: auto; left: -26px; }' +
      exp + ' > .item-a5::after { content: ""; position: absolute; top: 3mm; right: -35px; width: 18px; height: 18px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 4px solid ' + cv + '; }' +
      exp + ' > .item-a5:nth-of-type(even)::after { right: auto; left: -35px; }' +
      P + ' .item-a5-secondaire { color: ' + cv + '; font-weight: 600; }' +
      P + ' [data-rubrique="formations"] .rubrique-a5, ' + P + ' [data-rubrique="pratique"] .rubrique-a5 { background: rgba(255,255,255,.75); border-radius: 3.5mm; padding: ' + mm(2) + ' ' + mm(3) + '; }' +
      (paysage ? P + ' .corps-a5.deux-zones > .zg { flex: .8; }' + P + ' .corps-a5.deux-zones > .zd { flex: 1.3; }' : '');
  }
  if (id === 'metro') {
    var noirM = '#1d1d1f';
    var st = function (suite) { return P + ' [data-rubrique="experiences"] .rubrique-a5' + suite + ', ' + P + ' [data-rubrique="formations"] .rubrique-a5' + suite; };
    css += P + ' [data-rubrique] { --lg: #444; }' +
      P + ' [data-rubrique="experiences"] { --lg: ' + cv + '; }' +
      P + ' [data-rubrique="formations"] { --lg: color-mix(in srgb, ' + cv + ' 50%, #b86e00); }' +
      P + ' [data-rubrique="competences"] { --lg: color-mix(in srgb, ' + cv + ' 55%, #222); }' +
      P + ' [data-rubrique="atouts"] { --lg: color-mix(in srgb, ' + cv + ' 45%, #6b2d7a); }' +
      P + ' .tete-a5 { display: flex; justify-content: space-between; align-items: flex-end; gap: ' + mm(4) + '; margin: ' + mm(paysage ? 4 : 7) + ' ' + mm(9) + ' 0; padding: 0 0 ' + mm(2) + '; border-bottom: 1.6mm solid ' + noirM + '; }' +
      P + ' .tete-a5 .nom-a5 { color: ' + noirM + '; font-size: ' + (paysage ? '1.9em' : '2.05em') + '; font-weight: 800; letter-spacing: -.03em; line-height: 1; margin-top: 0; }' +
      P + ' .tete-a5 .objectif-a5 { color: ' + noirM + '; font-size: 1.1em; font-weight: 400; letter-spacing: .03em; text-transform: none; margin-top: ' + mm(1) + '; }' +
      P + ' .tete-a5 > .porte-a5 { align-self: center; }' +
      P + ' .coord-bloc-a5 { flex: none; max-width: 42%; text-align: right; font-size: .92em; }' +
      P + ' .corps-a5 { padding-top: ' + mm(paysage ? 2.5 : 4) + '; }' +
      P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1fr 1fr; row-gap: ' + gap(paysage ? 2.5 : 3.5) + '; align-content: start; }' +
      P + ' .corps-a5 h2 { display: inline-flex; align-items: center; gap: ' + mm(1.5) + '; padding: .6mm ' + mm(3) + ' .6mm ' + mm(1) + '; border: 0; border-radius: 6mm; background: var(--lg); color: #fff; font-size: .74em; font-weight: 800; letter-spacing: .12em; margin-bottom: ' + mm(2.5) + '; }' +
      P + ' .corps-a5 h2::before { content: ""; flex: none; width: 4mm; height: 4mm; border-radius: 50%; background: #fff; }' +
      P + ' [data-rubrique="experiences"] h2 { color: ' + (cv === '#111111' ? '#fff' : '#fff') + '; }' +
      // Les stations : trois par rangée, le rail passe derrière.
      st('') + ' { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; }' +
      st(' > h2') + ' { grid-column: 1 / -1; justify-self: start; }' +
      st(' > .item-a5') + ' { position: relative; min-width: 0; margin: 0; padding: ' + mm(7) + ' ' + mm(3) + ' ' + mm(1) + ' 0; }' +
      st(' > .item-a5::before') + ' { content: ""; position: absolute; left: 0; right: 0; top: 2.1mm; height: 1.5mm; background: var(--lg); }' +
      st(' > .item-a5::after') + ' { content: ""; position: absolute; left: 0; top: 0; width: 5.5mm; height: 5.5mm; box-sizing: border-box; border-radius: 50%; background: #fff; border: 1.4mm solid var(--lg); }' +
      P + ' .item-a5-secondaire { color: color-mix(in srgb, var(--lg) 70%, #000); font-weight: 700; }' +
      // Les savoir-être : des stations sur un rail.
      P + ' [data-rubrique="competences"] .liste-a5, ' + P + ' [data-rubrique="atouts"] .liste-a5 { display: flex; flex-wrap: wrap; gap: 0 ' + mm(4) + '; }' +
      P + ' [data-rubrique="competences"] .liste-a5 li, ' + P + ' [data-rubrique="atouts"] .liste-a5 li { position: relative; padding: ' + mm(6.5) + ' 0 ' + mm(1) + ' 0; font-weight: 700; }' +
      P + ' [data-rubrique="competences"] .liste-a5 li::before, ' + P + ' [data-rubrique="atouts"] .liste-a5 li::before { left: 0; right: -' + mm(4) + '; top: 2.1mm; width: auto; height: 1.5mm; border-radius: 0; background: var(--lg); }' +
      P + ' [data-rubrique="competences"] .liste-a5 li::after, ' + P + ' [data-rubrique="atouts"] .liste-a5 li::after { content: ""; position: absolute; left: 0; top: 1mm; width: 3.7mm; height: 3.7mm; box-sizing: border-box; border-radius: 50%; background: #fff; border: 1mm solid var(--lg); }' +
      // « En pratique » : un encadré, comme une correspondance.
      P + ' [data-rubrique="pratique"] .rubrique-a5 { border: .8mm solid ' + noirM + '; border-radius: 3.5mm; padding: ' + mm(2) + ' ' + mm(3.5) + '; }' +
      P + ' [data-rubrique="pratique"] h2 { padding: 0; background: none; color: ' + noirM + '; margin-bottom: ' + mm(1) + '; }' +
      P + ' [data-rubrique="pratique"] h2::before { display: none; }' +
      P + ' [data-rubrique="pratique"] .liste-a5 li::before { background: ' + noirM + '; }';
  }
  if (_pdfA5Propre(id)) {
    css += _pdfA5Propre(id).css({ P: P + '.ma5-' + id, paysage: paysage, cv: cv, mm: mm, gap: gap });
    // Couché, l'en-tête est rangé dans un côté : sans plan à part, pour que le nom soit écrit en premier dans le PDF.
    css += P + '.ma5-' + id + ' .cote-a5 > .tete-a5, ' + P + '.ma5-' + id + ' .principal-a5 > .tete-a5 { position: static; z-index: auto; }';
  }
  // En-tête centré : une adresse e-mail très longue reste dans la feuille.
  if (id === 'epure' || id === 'ovales') { css += P + ' .tete-a5 > .infos-a5 { max-width: 100%; }'; }
  // Colonnes étroites : la liste et le titre gardent une taille contenue, même quand le reste grandit.
  css += _pdfA5CssChoix(ctx.opts, P);
  if (id === 'colonne' || id === 'vague' || id === 'arche') { css += P + ' .cote-a5 .liste-a5 li { font-size: min(1em, 10.5pt); }' + P + ' .cote-a5 .rubrique-a5 h2 { font-size: min(1.1em, 11.5pt); }'; }
  // Après « Mise en page » (classe `remplie-a5`) : titres un peu plus grands, rubriques réparties du haut au bas de la feuille.
  css += P + '.remplie-a5 h2 { font-size: ' + (Math.round(titre * 1.15 * 1000) / 1000) + 'em; }' +
    P + '.remplie-a5 .corps-a5 > .colonne-a5, ' + P + '.remplie-a5 .principal-a5 > .colonne-a5 { justify-content: space-between; align-content: space-between; }';
  if ((id === 'epure' || id === 'ovales') && !paysage) {
    css += P + '.photo-a-cote.avec-photo .tete-a5 { flex-direction: row; gap: ' + mm(6) + '; text-align: left; }';
    css += P + '.photo-a-cote.avec-photo .tete-a5 > .infos-a5 { flex: 0 1 auto; }';
  }
  // Dernier recours quand la feuille déborde encore au plus petit texte (classe `serre-a5`, posée par _pdfA5AjusterALaPage) : lignes et blancs resserrés,
  // photo un peu plus petite (« Ticket de caisse » et « Plan de métro » passaient sur 2 pages avec un CV bien rempli, 25/12/2026).
  css += P + '.serre-a5 p, ' + P + '.serre-a5 li { line-height: 1.14 !important; }' +
    P + '.serre-a5 h2 { margin-bottom: ' + mm(0.6) + ' !important; }' +
    P + '.serre-a5 .rubrique-a5 { padding-top: ' + mm(0.8) + ' !important; }' +
    P + '.serre-a5 .item-a5 { margin-bottom: ' + mm(0.6) + ' !important; }' +
    P + '.serre-a5 .colonne-a5 { row-gap: ' + mm(1) + ' !important; }' +
    P + '.serre-a5 .photo-conteneur-a5 { width: 15mm !important; height: 15mm !important; }';
  // Ordre du texte dans le PDF (lecture par les logiciels de tri), sans changer le dessin : même principe que _PDF_COMPLET_ORDRE (cvPdfCompletModeles.js).
  if (_pdfModeleA5SeulementPdf(id)) { css += P + ' .groupe-rubrique { isolation: isolate; }'; }
  if (id === 'bento') {
    css += P + ' .nom-tuile-a5 { isolation: isolate; }' + P + ' .nom-tuile-a5::after { z-index: -1; }' +
      P + ' .nom-tuile-a5 > *:not(.photo-conteneur-a5) { position: static; }' + P + ' .coord-tuile-a5 { isolation: isolate; }';
  }
  return css;
}

// ---------- tout tient sur une feuille ----------
// Trop de contenu : le texte des modèles rapetisse un peu (leurs tailles sont relatives à celle de la page), jamais sous 8,5 pt (11,3 px).
// Au-delà, le bouton « Mise en page » prévient qu'il faut alléger le contenu.
// Après un clic sur « Mise en page » (réglage `ajusteA5`), il fait aussi l'inverse : tant qu'il reste de la place, le texte grandit (au plus de 45 %),
// puis les rubriques se répartissent sur toute la hauteur.
var _PDF_A5_AGRANDIR_MAXI = 1.45;
// Les mots (ou numéros, adresses) plus larges que leur case, mesurés sans la coupure de secours (classe `mesure-a5`).
function _pdfA5MotsTropLarges(page) {
  page.classList.add('mesure-a5');
  var liste = Array.prototype.filter.call(page.querySelectorAll('h2, p, li'), function (e) { return e.clientWidth && e.scrollWidth > e.clientWidth + 1; });
  page.classList.remove('mesure-a5');
  return liste;
}
// La plus grande place vide en bas d'une zone de rubriques, en part de la hauteur de la feuille.
function _pdfA5PlaceVide(page) {
  var haut = page.getBoundingClientRect().height, vide = 0;
  Array.prototype.forEach.call(page.querySelectorAll('.corps-a5 > .colonne-a5, .principal-a5 > .colonne-a5'), function (zone) {
    var bas = 0;
    Array.prototype.forEach.call(zone.children, function (c) { bas = Math.max(bas, c.getBoundingClientRect().bottom); });
    if (bas && haut) { vide = Math.max(vide, (zone.getBoundingClientRect().bottom - bas) / haut); }
  });
  return vide;
}
function _pdfA5AjusterALaPage(racine) {
  var agrandir = !!(typeof dossier !== 'undefined' && dossier && dossier.reglagesMiseEnPageCV && dossier.reglagesMiseEnPageCV.ajusteA5);
  var bilan = null;
  Array.prototype.forEach.call(racine.querySelectorAll('.page-a5.ma5'), function (page) {
    var vue = page.ownerDocument.defaultView;
    page.style.fontSize = '';
    page.classList.remove('photo-a-cote', 'remplie-a5', 'serre-a5');
    var vide = agrandir ? _pdfA5PlaceVide(page) : 0;
    if (agrandir) { page.classList.add('remplie-a5'); }
    var maxi = parseFloat(vue.getComputedStyle(page).minHeight);
    var taille = parseFloat(vue.getComputedStyle(page).fontSize);
    var depart = taille;
    // Hauteur au dixième de pixel près : un dépassement de moins d'un pixel suffisait à ajouter une page au PDF.
    var depasse = function () { return parseFloat(vue.getComputedStyle(page).height) > maxi + 0.25; };
    var serrer = function (plancher) {
      while (maxi > 0 && depasse() && taille > plancher) {
        taille = Math.max(plancher, taille - 0.25);
        page.style.fontSize = taille + 'px';
      }
    };
    // Épuré et Ovales debout ont la photo au-dessus du texte : avant d'écrire trop petit, elle passe à côté.
    var photoDessus = page.classList.contains('portrait') && page.classList.contains('avec-photo') &&
      (page.classList.contains('ma5-epure') || page.classList.contains('ma5-ovales'));
    serrer(photoDessus ? 12.6 : 11.3);
    if (photoDessus && depasse()) {
      page.classList.add('photo-a-cote');
      taille = depart;
      page.style.fontSize = '';
      serrer(11.3);
    }
    // Toujours trop haut : on resserre les lignes et les blancs, puis on reprend la plus grande taille de texte qui tient.
    if (depasse()) { page.classList.add('serre-a5'); taille = depart; page.style.fontSize = ''; serrer(11.3); }
    // Place libre : le texte grandit par petits pas, jusqu'à toucher le bas (ou un bord : un mot long ne doit jamais sortir de la feuille).
    var avant = parseFloat(vue.getComputedStyle(page).fontSize), courante = avant;
    if (agrandir && maxi > 0 && !depasse()) {
      var largeurOccupee = page.scrollWidth, plafond = depart * _PDF_A5_AGRANDIR_MAXI;
      var dejaLarges = _pdfA5MotsTropLarges(page);
      while (courante + 0.25 <= plafond) {
        page.style.fontSize = (courante + 0.25) + 'px';
        // Le texte ne grandit pas au prix d'un mot, d'un numéro ou d'une adresse coupés en deux.
        if (depasse() || page.scrollWidth > largeurOccupee + 1 ||
          _pdfA5MotsTropLarges(page).some(function (e) { return dejaLarges.indexOf(e) === -1; })) { page.style.fontSize = courante + 'px'; break; }
        courante += 0.25;
      }
    }
    if (!bilan) { bilan = { base: depart, ajustee: avant, finale: courante, repartie: vide > 0.06, deborde: maxi > 0 && page.offsetHeight > maxi + 1 }; }
  });
  return bilan;
}

// ---------- vignettes de la carte « Format » : le vrai moteur, avec un CV d'exemple fixe ----------
function _pdfA5ExempleMiniature(sens) {
  var objetCV = {
    identite: { prenom: 'Camille', nom: 'Martin', telephone: '06 12 34 56 78', email: 'camille.martin@exemple.fr', ville: 'Périgueux', codePostal: '24000' },
    objectifProfessionnel: 'Agent de service hôtelier', permis: { possede: true, categories: ['B'], vehicule: true }
  };
  var composition = {
    formatPage: sens === 'paysage' ? 'A5-paysage' : 'A5-portrait',
    experiences: [
      { poste: 'Agent d’entretien', entreprise: 'Clinique du Parc', lieu: 'Périgueux', dateDebut: '2021', dateFin: '2024', missions: 'Nettoyage des chambres et des parties communes' },
      { poste: 'Employée de restauration', entreprise: 'Lycée Bertran', lieu: 'Bergerac', dateDebut: '2019', dateFin: '2021', missions: 'Service au self, plonge' }
    ],
    formations: [{ intitule: 'CAP Agent de propreté et d’hygiène', annee: '2017' }],
    competences: ['Entretien des locaux', 'Service en salle', 'Gestion du linge', 'Règles d’hygiène'],
    atouts: ['Ponctualité', 'Discrétion', 'Travail en équipe'],
    disponibilites: ['Immédiatement'], langues: [{ langue: 'Portugais', niveau: 'B1' }],
    colonneGauche: ['experiences', 'formations'], colonneDroite: ['competences']
  };
  return { objetCV: objetCV, composition: composition };
}
function _pdfA5MiniMontrer(el, sens, modele, couleur) {
  var largeur = el.clientWidth;
  if (!largeur) { return false; }
  try {
    var ex = _pdfA5ExempleMiniature(sens);
    var rendu = _pdfConstruireStyleEtPageA5(ex.objetCV, ex.composition, { modeleA5: modele, couleurDebut: couleur || undefined });
    var pagePx = sens === 'paysage' ? 794 : 559;
    var racine = el.shadowRoot || el.attachShadow({ mode: 'open' });
    racine.innerHTML = '<style>:host{all:initial;display:block;position:relative;overflow:hidden;}.mini-ech{position:absolute;top:0;left:0;width:' + pagePx + 'px;transform-origin:0 0;transform:scale(' + (largeur / pagePx) + ');}.mini-ech *{pointer-events:none;}' + rendu.css + '.page-a5{margin:0;box-shadow:none;}</style>' +
      '<div class="mini-ech">' + rendu.pageHtml + '</div>';
    return true;
  } catch (e) { return false; }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _PDF_MODELES_A5: _PDF_MODELES_A5, _pdfModeleA5SeulementPdf: _pdfModeleA5SeulementPdf, _pdfA5TailleNomEm: _pdfA5TailleNomEm, _pdfModeleA5: _pdfModeleA5, _pdfA5OrdreZones: _pdfA5OrdreZones, _pdfA5ZonesModele: _pdfA5ZonesModele,
    _pdfA5Teinte: _pdfA5Teinte, _pdfA5DisponibiliteEnClair: _pdfA5DisponibiliteEnClair, _pdfA5Recherche: _pdfA5Recherche, _pdfA5BordBandeau: _pdfA5BordBandeau };
}
