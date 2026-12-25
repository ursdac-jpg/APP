/* ============================================================
   modules/aide-fenetre/aideFenetre.js
   La fenêtre UNIQUE derrière l'ampoule d'aide (chantier « Aide sur cette page », lot 2, maquette validée par Denis le 04/12/2026 :
   docs/MAQUETTE_AIDE_AMPOULE_FENETRE_UNIQUE_2026-12-04.html).
   Elle remplace le petit panneau à deux boutons de l'accueil et le lancement direct de la visite des autres pages. Rien n'est affiché en permanence : tout vit derrière l'ampoule.
   Contenu (consigne 717, maquette validée par Denis le 06/12/2026 : docs/MAQUETTE_AIDE_AMPOULE_CONTEXTE_2026-12-06.html) : le film de la page (filmsParPage.js), « À quoi sert cette page » (une phrase), les passages du film d'un module,
   puis UN SEUL guide (« Me guider » : la visite dans l'ordre, ou un point à choisir dans la liste numérotée, texte complet et « Me le montrer »), et « Un mot que je ne comprends pas » (ouvre le Lexique).
   Trois situations : l'accueil (toute l'information), la fenêtre d'une carte de l'accueil (seulement les modules de la carte, à choisir : vue « carte » puis vue « module »), un module (son film, ses passages, son guide).
   Les six cartes de l'accueil sont des FENÊTRES (ouvrirCarteAccueil, data/metiers.js), pas des pages : l'aide les reconnaît (afCarteOuverte) et prend leur place, au lieu de la visite générique d'une fenêtre.
   Source unique : les étapes de la visite sont celles d'AIDE_PAGES / AIDE_FENETRES (js/app.js), les phrases des outils sont celles de l'infobulle « i » de l'accueil (INFOS_CARTE_ACCUEIL, data/metiers.js).
   Quand une AUTRE fenêtre est déjà ouverte (Découverte, grand aperçu du CV...), l'ampoule garde son geste d'avant (la visite de cette fenêtre) : une seule fenêtre à la fois, jamais détruire celle de la personne.
   Tous les noms commencent par af / AF (scripts classiques).
   ============================================================ */

// Pour les pages qui sont un outil de l'accueil : la phrase est LUE dans l'infobulle « i » de la carte (même source), jamais recopiée. [carte de l'accueil, titre de l'outil]
var AF_OUTIL_PAR_PAGE = {
  'creer-cv': ['mesdocuments', 'Créer un nouveau CV'],
  'reprendre-cv': ['mesdocuments', 'Reprendre mon CV'],
  'cv-mon-assistant-intro': ['mesdocuments', 'Candidature express'],
  'cv-mon-assistant': ['mesdocuments', 'Candidature express'],
  'preparer-lettre-entretien': ['mesdocuments', 'Lettre et entretien en version rapide'],
  'co-lettre': ['preparer', 'Ma lettre de motivation'],
  'prepa-entretien': ['preparer', 'M’entraîner à l’entretien'],
  'employeurs-intro': ['preparer', 'Employeurs près de chez moi'],
  'reperes': ['boiteaoutils', 'Mes Repères'],
  'carnet': ['boiteaoutils', 'Mon Carnet'],
  'lexique': ['boiteaoutils', 'Lexique'],
  'mes-competences-intro': ['boiteaoutils', 'Découvrir mes compétences'],
  'mes-competences': ['boiteaoutils', 'Découvrir mes compétences'],
  'ce-qui-compte-intro': ['boiteaoutils', 'Ce qui compte pour moi'],
  'ce-qui-compte': ['boiteaoutils', 'Ce qui compte pour moi'],
  'bien-utiliser-ia-intro': ['boiteaoutils', 'Bien utiliser l’IA'],
  'bien-utiliser-ia': ['boiteaoutils', 'Bien utiliser l’IA'],
  'bilan': ['analyse', 'Analyser ma candidature'],
  'regard-recruteur-intro': ['analyse', 'Un regard sur mon CV'],
  'regard-recruteur': ['analyse', 'Un regard sur mon CV'],
  'ats-intro': ['analyse', 'Les mots de votre CV (ATS)'],
  'ats': ['analyse', 'Les mots de votre CV (ATS)'],
  'coherence-transversale': ['analyse', 'Cohérence de mon dossier'],
  'les-aides': ['informe', 'Les aides'],
  'les-aides-intro': ['informe', 'Les aides'],
  'comprendre-le-cadre': ['informe', 'Comprendre le cadre'],
  'se-tenir-informe-intro': ['informe', 'Comprendre le cadre'],
  'comprendre-les-chiffres-intro': ['informe', 'Comprendre les chiffres'],
  'comprendre-les-chiffres': ['informe', 'Comprendre les chiffres'],
  'mon-territoire-intro': ['informe', 'Qui fait quoi'],
  'mon-territoire': ['informe', 'Qui fait quoi'],
  'aide-decision-intro': ['orientation', 'Comparer mes pistes'],
  'comparer-pistes': ['orientation', 'Comparer mes pistes'],
  'un-cv-plusieurs-metiers-intro': ['orientation', 'Un CV, plusieurs métiers'],
  'un-cv-plusieurs-metiers': ['orientation', 'Un CV, plusieurs métiers'],
  'comprendre-les-metiers-intro': ['orientation', 'Explorer les métiers'],
  'comprendre-les-metiers': ['orientation', 'Explorer les métiers']
};

// Pour les pages qui ne sont pas un outil de l'accueil (étapes du parcours guidé, introduction...) : une phrase écrite ici, tirée des textes d'aide de la page.
var AF_RESUME_LIBRE = {
  'cv': 'C’est votre page de départ : vous choisissez par où commencer, avec une recherche et six cartes. Vous pouvez commencer par ce qui vous parle le plus.',
  'objectif': 'Vous choisissez ici la démarche pour laquelle vous préparez vos documents. Une fois la démarche choisie, deux bandeaux apparaissent pour préciser votre recherche.',
  'votre-parcours': 'Trois questions sur ce que vous avez fait, avec qui et avec quoi, et où vous travailliez. Cochez au moins une carte par question.',
  'projet': 'Vous complétez ici les informations qui serviront à votre CV : expériences, formations, certifications, loisirs... Complétez ce qui vous concerne.',
  'revelation': 'À partir de vos informations, cette page met en avant ce qui fait votre valeur : des compétences repérées et des pistes de métiers à regarder de plus près. Ce sont des pistes, pas des certitudes.',
  'assistant': 'Quatre étapes avec l’assistant en ligne : régler le style, choisir l’assistant, importer sa réponse, puis choisir ce qui ira sur votre CV.',
  'resultats': 'Cette page sert à régler la présentation de votre CV, puis à récupérer le fichier. Chaque réglage se voit tout de suite dans l’aperçu, et votre texte ne change jamais.',
  'introduction': 'Une présentation de l’application en quelques mots et en images.',
  'nouveautes': 'L’historique de ce qui a été ajouté ou amélioré dans l’application, avec des filtres pour retrouver ce qui vous intéresse.',
  // Pages-étapes : les phrases reprennent les sous-titres et les textes d'aide de la page elle-même (déjà validés), jamais une promesse en plus (consigne 714, 05/12/2026). Relues et validées par Denis le 05/12/2026.
  'candidater': 'Cette page prépare vos documents pour le métier ou le secteur que vous venez de choisir : trois petits blocs à remplir, dans l’ordre.',
  'fiche-metier': 'Cette page présente le métier que vous avez choisi : comment y accéder, ce qui s’y fait au quotidien, les qualités et les connaissances demandées.',
  'chercher-metier': 'Tapez le nom du métier : la liste se réduit dès les premières lettres.',
  'changer-secteur': 'Choisissez le secteur qui vous intéresse. Les réponses données sur « Candidater » repartent de zéro.',
  'metiers-du-secteur': 'Voici les métiers rangés dans ce secteur. Cliquez sur un métier pour lire sa fiche.',
  'complement-cv': 'L’assistant propose parfois de compléter votre CV (missions de vos formations, de vos certifications). Vous pouvez importer sa réponse maintenant, ou passer.',
  'creer-cv-main': 'Vous écrivez vous-même vos informations, étape par étape.',
  'creer-cv-assistant': 'Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler.',
  'mettre-a-jour-cv': 'Vous repartez de votre CV existant : vous en récupérez les informations, vous les mettez à jour et les complétez, puis vous choisissez la présentation.',
  'reformuler-cv': 'Votre CV contient tout ce qu’il faut : vos informations restent telles quelles, seules la formulation, l’ordre et la mise en forme sont retravaillées.',
  'choix-missions': 'Une seule question, importante pour la suite de ce CV : pour chaque expérience, vous cochez vous-même ce que vous y faisiez, ou l’assistant vous le propose et vous relisez.',
  'missions-competences': 'Cochez ce que vous avez réellement fait : seul ce que vous cochez est repris.',
  'bien-utiliser-ia-comprendre': 'Les principes pour écrire une bonne demande à un assistant, sur n’importe quel sujet : neuf étapes courtes, dans l’ordre.',
  'bien-utiliser-ia-fonctionne': 'Ce qu’est un assistant, comment il écrit, d’où vient ce qu’il sait, et comment choisir.',
  'bien-utiliser-ia-modeles': 'Choisissez votre situation, complétez quelques lignes, copiez votre demande.',
  'bien-utiliser-ia-ecrire': 'Construisez une demande sur le sujet de votre choix, testez-la, améliorez-la.',
  'comprendre-les-metiers-intro-metier': 'Vous avez un métier en tête, ou vous voulez comprendre un métier que vous connaissez mal.',
  'comprendre-les-metiers-intro-actions': 'Vous ne savez pas encore quel métier choisir, mais vous savez ce qui vous plaît.',
  'comprendre-les-metiers-intro-q': 'Un questionnaire pour voir quels univers de métiers vous attirent.',
  'comprendre-les-metiers-intro-recrute': 'Ici, ce sont les besoins des employeurs qui guident, pas vos envies : voici ce qui recrute près de chez vous.'
};

// Pages dont la phrase est celle de l'entrée de recherche de l'accueil (MODULES_RECHERCHABLES, data/baseConnaissancesERIP.js) : lue là, jamais recopiée. [titre de l'entrée]
var AF_RESUME_PAR_RECHERCHE = {
  'introduction-diaporama': 'Diaporama de présentation',
  'introduction-video': 'Vidéo de présentation',
  'cv-sans-assistant-intro': 'Le refaire moi-même (Reprendre mon CV)',
  'cv-sans-assistant': 'Le refaire moi-même (Reprendre mon CV)',
  'mon-plan': 'Mon plan pour les quatre semaines qui viennent',
  'decouverte-intro': 'À partir de mon récit',
  'decouverte': 'À partir de mon récit'
};

// Les modules dont la disquette garde un travail (clés de collecterEtatsModulesPourSauvegarde, plus « vosDocuments »), pour la porte « Où j'en suis ».
// route : la page qui rouvre le module ('' : pas de page à rouvrir) ; ouvert : fonction facultative, un module fermé au public n'est jamais cité.
var AF_MODULES_SUIVIS = [
  { cle: 'vosDocuments', nom: 'Vos documents (CV, lettre, entretien)', icone: 'bi-file-earmark-text', route: 'resultats' },
  { cle: 'monPlan', nom: 'Mon plan', icone: 'bi-signpost-split', route: 'mon-plan' },
  { cle: 'mesCompetences', nom: 'Découvrir mes compétences', icone: 'bi-tools', route: 'mes-competences', ouvert: function () { return typeof MESCOMP_OUVERT === 'undefined' || !!MESCOMP_OUVERT; } },
  { cle: 'comprendreLesMetiers', nom: 'Explorer les métiers', icone: 'bi-binoculars', route: 'comprendre-les-metiers', ouvert: function () { return typeof cmvOuvert !== 'function' || cmvOuvert(); } },
  { cle: 'auQuotidien', nom: 'Mes avis sur des métiers', icone: 'bi-bookmark', route: '', ouvert: function () { return typeof auQuotidienOuvert !== 'function' || auQuotidienOuvert(); } },
  { cle: 'ceQuiCompte', nom: 'Ce qui compte pour moi', icone: 'bi-compass', route: 'ce-qui-compte', ouvert: function () { return typeof cqcpmOuvert !== 'function' || cqcpmOuvert(); } },
  { cle: 'candidatureExpress', nom: 'Candidature express', icone: 'bi-lightning-charge', route: 'cv-mon-assistant', ouvert: function () { return typeof CMA_OUVERT === 'undefined' || CMA_OUVERT === true; } },
  { cle: 'cvSansAssistant', nom: 'Le refaire moi-même', icone: 'bi-grid-3x3-gap', route: 'cv-sans-assistant' },
  { cle: 'unCvPlusieursMetiers', nom: 'Un CV, plusieurs métiers', icone: 'bi-files', route: 'un-cv-plusieurs-metiers', ouvert: function () { return typeof UCPM_OUVERT === 'undefined' || !!UCPM_OUVERT; } },
  { cle: 'comparerPistes', nom: 'Comparer mes pistes', icone: 'bi-layout-split', route: 'comparer-pistes' },
  { cle: 'bilanCandidature', nom: 'Analyser ma candidature', icone: 'bi-clipboard-check', route: 'bilan' },
  { cle: 'regardExterieur', nom: 'Regard extérieur', icone: 'bi-binoculars', route: '' },
  { cle: 'coherenceTransversale', nom: 'Cohérence de mon dossier', icone: 'bi-link-45deg', route: 'coherence-transversale' },
  { cle: 'modelesGardes', nom: 'Modèles de CV gardés', icone: 'bi-bookmark', route: '' },
  { cle: 'ats', nom: 'Les mots de votre CV', icone: 'bi-card-checklist', route: 'ats' },
  { cle: 'regardRecruteur', nom: 'Un regard sur mon CV', icone: 'bi-image', route: 'regard-recruteur' },
  { cle: 'bienUtiliserIa', nom: 'Bien utiliser l’IA', icone: 'bi-chat-left-text', route: 'bien-utiliser-ia', ouvert: function () { return typeof buiaOuvert !== 'function' || buiaOuvert(); } }
];

// Pour chaque outil d'une carte de l'accueil (titre lu dans itemsInfoCarteAccueil) : la page qui présente ce module. Elle donne son film, sa phrase et ses passages dans la vue « module » de l'aide (consigne 717).
var AF_ROUTE_PAR_OUTIL = {
  'Les aides': 'les-aides-intro',
  'Créer un nouveau CV': 'creer-cv',
  'Reprendre mon CV': 'reprendre-cv',
  'Candidature express': 'cv-mon-assistant-intro',
  'Lettre et entretien en version rapide': 'preparer-lettre-entretien',
  'Ma lettre de motivation': 'co-lettre',
  'M’entraîner à l’entretien': 'prepa-entretien',
  'Employeurs près de chez moi': 'employeurs-intro',
  'Mes Repères': 'reperes',
  'Mon Carnet': 'carnet',
  'Lexique': 'lexique',
  'Découvrir mes compétences': 'mes-competences-intro',
  'Ce qui compte pour moi': 'ce-qui-compte-intro',
  'Bien utiliser l’IA': 'bien-utiliser-ia-intro',
  'Analyser ma candidature': 'bilan',
  'Un regard sur mon CV': 'regard-recruteur-intro',
  'Les mots de votre CV (ATS)': 'ats-intro',
  'Cohérence de mon dossier': 'coherence-transversale',
  'Comprendre le cadre': 'se-tenir-informe-intro',
  'Comprendre les chiffres': 'comprendre-les-chiffres-intro',
  'Qui fait quoi': 'mon-territoire-intro',
  'Comparer mes pistes': 'aide-decision-intro',
  'Un CV, plusieurs métiers': 'un-cv-plusieurs-metiers-intro',
  'Explorer les métiers': 'comprendre-les-metiers-intro'
};

// Ce que la disquette a gardé, module par module : { faits: [ { ...module, date } ] (les plus récents d'abord), autres: [ ... ] }. Les dates sont celles de la brique modules/session-dates ;
// une date absente veut dire « date non connue » (ancienne disquette) : jamais inventée. L'étape « x sur y » vient de modules/aide-fenetre/avancement.js, lue dans l'état que le module a gardé (l'écran où la personne s'est arrêtée).
function afAvancement() {
  if (typeof majDatesModules === 'function') { majDatesModules(); }
  var etats = {};
  try { etats = (typeof collecterEtatsModulesPourSauvegarde === 'function' && collecterEtatsModulesPourSauvegarde()) || {}; } catch (err) { etats = {}; }
  var etat = (typeof _datesModulesEtat !== 'undefined' && _datesModulesEtat) ? _datesModulesEtat : { dates: {}, empreintes: {} };
  var faits = [], autres = [];
  AF_MODULES_SUIVIS.forEach(function (m) {
    if (typeof m.ouvert === 'function' && !m.ouvert()) { return; }
    if (Object.prototype.hasOwnProperty.call(etat.empreintes || {}, m.cle)) {
      var avance = (typeof avEtapeDepuisEtat === 'function') ? avEtapeDepuisEtat(m.cle, etats[m.cle]) : { pas: null, detail: '' };
      faits.push({ cle: m.cle, nom: m.nom, icone: m.icone, route: m.route, date: (etat.dates || {})[m.cle] || '', pas: avance.pas, detail: avance.detail });
    } else { autres.push(m); }
  });
  // Les plus récents d'abord (AAAA-MM-JJ se trie comme du texte) ; sans date, à la fin, dans l'ordre de la table.
  faits = faits.map(function (m, i) { m.rang = i; return m; }).sort(function (a, b) {
    if (a.date && b.date) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : a.rang - b.rang); }
    if (a.date) { return -1; }
    if (b.date) { return 1; }
    return a.rang - b.rang;
  });
  return { faits: faits, autres: autres };
}
// La porte n'existe que pour une personne dont la disquette a été importée et reconnue, et qui a déjà du travail gardé.
function afPorteAvancementVisible() {
  return typeof _sessionImporteeReconnue !== 'undefined' && _sessionImporteeReconnue === true && afAvancement().faits.length > 0;
}

function afEchapper(t) {
  return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// La phrase « À quoi sert cette page » : celle de l'outil de l'accueil si la page en est un, sinon la phrase écrite ci-dessus, sinon celle de l'entrée de recherche, sinon rien (jamais une phrase inventée).
function afResumeDePage(route) {
  var o = Object.prototype.hasOwnProperty.call(AF_OUTIL_PAR_PAGE, route) ? AF_OUTIL_PAR_PAGE[route] : null;
  if (o && typeof itemsInfoCarteAccueil === 'function') {
    var trouve = itemsInfoCarteAccueil(o[0]).filter(function (it) { return it[0] === o[1]; })[0];
    if (trouve) { return trouve[2]; }
  }
  if (Object.prototype.hasOwnProperty.call(AF_RESUME_LIBRE, route)) { return AF_RESUME_LIBRE[route]; }
  if (Object.prototype.hasOwnProperty.call(AF_RESUME_PAR_RECHERCHE, route) && typeof MODULES_RECHERCHABLES !== 'undefined') {
    var entree = MODULES_RECHERCHABLES.filter(function (m) { return m.titre === AF_RESUME_PAR_RECHERCHE[route]; })[0];
    if (entree && entree.desc) { return entree.desc; }
  }
  return '';
}

// Le nom de la page, tel qu'il s'affiche en grand sur elle (même lecture que le signalement d'un problème).
function afNomDePage() {
  var h1 = document.querySelector('#app h1');
  var t = h1 ? String(h1.textContent || '').replace(/\s+/g, ' ').trim() : '';
  return t || 'cette page';
}

// Les étapes de la visite de cette page qui existent à l'écran maintenant (même filtre que la visite complète).
function afEtapesPresentes() {
  return (AIDE_PAGES[pageActuelle] || []).filter(function (e) { return e.selecteur && document.querySelector(e.selecteur); });
}

function afPastille(icone) { return '<span class="afw-pastille" aria-hidden="true">' + icone + '</span>'; }
// Les icônes de la table d'aide sont soit une balise (<i class="bi ...">), soit un symbole HTML (&#129517;) : les deux se posent telles quelles.

function afEntete() {
  return '<p class="afw-ou">Vous êtes sur : <strong>' + afEchapper(afNomDePage()) + '</strong></p>';
}
function afPied() {
  return '<div class="afw-pied">' +
    '<button type="button" data-af-act="signaler"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i> Signaler un problème</button>' +
    '<button type="button" data-af-act="introduction"><i class="bi bi-compass" aria-hidden="true"></i> Revoir l’introduction</button>' +
    '<button type="button" class="afw-fermer" data-af-act="fermer">Fermer</button></div>';
}

function afPorte(vue, icone, titre, detail, ext) {
  return '<button type="button" class="afw-porte" ' + vue + '>' + afPastille(icone) +
    '<span><strong>' + titre + '</strong><span class="afw-det">' + detail + '</span>' + (ext ? '<span class="afw-ext">' + ext + '</span>' : '') + '</span></button>';
}

// État de la fenêtre pendant qu'elle est ouverte : la carte de l'accueil dont la fenêtre était ouverte (consigne 717), le module choisi dans cette carte, la liste des points dépliée au retour d'une visite d'un seul point.
var _afCarte = '', _afNomCarte = '', _afModule = -1, _afPointsOuverts = false;

// Les six cartes de l'accueil sont des fenêtres (ouvrirCarteAccueil, data/metiers.js) : celle qui est ouverte maintenant, ou null. La fenêtre de l'aide elle-même n'en est jamais une.
function afCarteOuverte() {
  if (typeof document === 'undefined') { return null; }
  var f = document.getElementById('fenetreERIP');
  if (!f || document.getElementById('afFenetre') || !f.dataset || !f.dataset.carteAccueil) { return null; }
  if (typeof itemsInfoCarteAccueil !== 'function' || !itemsInfoCarteAccueil(f.dataset.carteAccueil).length) { return null; }
  var titre = f.querySelector('.fenetre-erip-titre'), copie = titre ? titre.cloneNode(true) : null;
  if (copie) { Array.prototype.forEach.call(copie.querySelectorAll('button'), function (b) { b.parentNode.removeChild(b); }); }
  var nom = copie ? String(copie.textContent || '').replace(/\s+/g, ' ').trim() : '';
  return { id: f.dataset.carteAccueil, nom: nom || 'Cette carte' };
}

// Une page « module » : un outil de l'accueil, jamais l'accueil lui-même ni une étape d'un parcours.
function afPageEstModule() {
  return pageActuelle !== 'cv' && Object.prototype.hasOwnProperty.call(AF_OUTIL_PAR_PAGE, pageActuelle);
}

// Les passages du film d'un module, un bouton par passage avec sa durée réelle (data/resumesVideos.js, via htmlExtraitVideo). Chaîne vide sans film ou sans résumé : jamais un bouton mort.
function afPassages(route) {
  if (typeof filmDeLaPage !== 'function' || typeof resumeDe !== 'function' || typeof htmlExtraitVideo !== 'function') { return ''; }
  var f = filmDeLaPage(route);
  var r = f ? resumeDe(f.cle) : null;
  if (!r) { return ''; }
  var lignes = r.points.map(function (p) { return htmlExtraitVideo(f.cle, p.cle, p.cle); }).join('');
  return lignes ? '<div class="afw-passages"><p class="afw-portes-titre">Les passages de la vidéo, un par un :</p>' + lignes + '</div>' : '';
}

// Le guide UNIQUE (consigne 717) : la visite dans l'ordre, ou un point à choisir dans la liste numérotée (repliée), chaque point s'ouvrant avec son texte complet et « Me le montrer ».
// Les points sont ceux de la visite (AIDE_PAGES, js/app.js) : une seule source, jamais recopiée.
function afGuide() {
  var etapes = afEtapesPresentes(), n = etapes.length;
  if (!n) { return ''; }
  var titre = afPageEstModule() ? 'Me guider dans cette partie' : 'Me guider sur cette page';
  var ouvert = _afPointsOuverts;
  _afPointsOuverts = false;
  var h = '<section class="afg" aria-labelledby="afGuideT"><h3 id="afGuideT"><i class="bi bi-map" aria-hidden="true"></i> ' + titre + '</h3>' +
    '<p>Deux façons : je vous guide dans l’ordre, du début à la fin, ou vous choisissez un point précis. Vous pouvez arrêter quand vous voulez.</p>' +
    '<button type="button" class="afw-grand afg-lancer" data-af-act="visite"><i class="bi bi-play-fill" aria-hidden="true"></i> <span class="nom-tel">Visite guidée</span><span class="nom-large">Lancer la visite dans l’ordre</span> (' + n + (n > 1 ? ' points' : ' point') + ')</button>';
  if (pageActuelle === 'cv') {
    h += '<button type="button" class="afw-montrer afg-resume" data-af-vue="essentiel"><i class="bi bi-card-text" aria-hidden="true"></i> Lire le résumé de l’accueil</button>';
  }
  h += '<details class="afg-points"' + (ouvert ? ' open' : '') + '><summary><i class="bi bi-list-ol" aria-hidden="true"></i> ' + (n > 1 ? 'Voir les ' + n + ' points et en choisir un' : 'Voir le point') + '</summary><ol class="afg-liste">';
  etapes.forEach(function (e, i) {
    h += '<li><button type="button" class="afg-point" aria-expanded="false" aria-controls="afPt' + i + '" data-af-pt="' + i + '"><span class="afg-num">' + (i + 1) + '</span><span class="afg-nom">' + e.titre + '</span><i class="bi bi-chevron-down afg-chev" aria-hidden="true"></i></button>' +
      '<div class="afg-corps" id="afPt' + i + '" hidden><p>' + aideTexte(e) + '</p>' +
      '<button type="button" class="afw-montrer" data-af-montre="' + i + '"><i class="bi bi-cursor" aria-hidden="true"></i> Me le montrer</button></div></li>';
  });
  return h + '</ol></details></section>';
}

// Un seul point ouvert à la fois dans la liste du guide.
function afBasculerPoint(overlay, bouton) {
  var etaitOuvert = bouton.getAttribute('aria-expanded') === 'true';
  Array.prototype.forEach.call(overlay.querySelectorAll('.afg-point'), function (b) { b.setAttribute('aria-expanded', 'false'); });
  Array.prototype.forEach.call(overlay.querySelectorAll('.afg-corps'), function (c) { c.hidden = true; });
  if (etaitOuvert) { return; }
  bouton.setAttribute('aria-expanded', 'true');
  var corps = overlay.querySelector('#' + bouton.getAttribute('aria-controls'));
  if (corps) { corps.hidden = false; }
}

function afPorteMot() {
  return '<div class="afw-portes">' + afPorte('data-af-act="mot"', '<i class="bi bi-book"></i>', 'Un mot que je ne comprends pas', 'Chercher son sens dans le Lexique.', 'Ouvre le Lexique') + '</div>';
}

function afVueChoix() {
  var estModule = afPageEstModule();
  var h = afEntete();
  h += (typeof htmlFilmDeLaPage === 'function') ? htmlFilmDeLaPage(pageActuelle, estModule ? 'Voir la vidéo de cette partie' : undefined) : '';
  var resume = afResumeDePage(pageActuelle);
  if (resume) {
    h += '<div class="afw-resume"><h3>' + (estModule ? 'À quoi sert cette partie' : 'À quoi sert cette page') + '</h3><p>' + resume + '</p><p>Prenez le temps qu’il vous faut.</p></div>';
  }
  if (estModule) { h += afPassages(pageActuelle); }
  if (afPorteAvancementVisible()) {
    var av = afAvancement(), total = av.faits.length + av.autres.length;
    h += '<p class="afw-portes-titre">Votre profil a été reconnu :</p>' +
      '<button type="button" class="afw-porte afw-porte-large" data-af-vue="avance">' + afPastille('<i class="bi bi-clipboard-check"></i>') +
      '<span><strong>Où j’en suis</strong><span class="afw-det">Ce que vous avez déjà fait : ' + av.faits.length + (av.faits.length > 1 ? ' modules' : ' module') + ' sur ' + total + ', avec les dates.</span></span>' +
      '<span class="afw-ext">Voir mon avancement</span></button>';
  }
  h += afGuide() + afPorteMot();
  // Un seul film pour tout le bouton Aide : le renvoi de la porte « Un mot » (cette porte ouvre le Lexique : pas de vue à elle), puis le film entier avec sa frise.
  if (typeof htmlExtraitVideo === 'function') { h += htmlExtraitVideo('aide', 'Un mot que je ne comprends pas', 'Voir comment chercher un mot (extrait du film)'); }
  if (typeof htmlVideoGeste === 'function') { h += htmlVideoGeste('aide'); }
  return h;
}

function afRetour(titre, icone) {
  return '<button type="button" class="afw-retour" data-af-vue="choix"><i class="bi bi-arrow-left" aria-hidden="true"></i> Revenir aux choix</button>' +
    '<h3 class="afw-vue-titre">' + afPastille('<i class="bi ' + icone + '"></i>') + titre + '</h3>';
}

// Les modules de la carte ouverte (même lecture que l'infobulle « i » de l'accueil : titre, icône, phrase).
function afModulesDeLaCarte() {
  return (_afCarte && typeof itemsInfoCarteAccueil === 'function') ? itemsInfoCarteAccueil(_afCarte) : [];
}

// Vue « carte » (consigne 717) : la fenêtre d'une carte de l'accueil était ouverte. Seulement les modules de cette carte, à choisir : aucune information générale de l'accueil.
function afVueCarte() {
  var items = afModulesDeLaCarte(), n = items.length;
  var h = '<p class="afw-ou">Vous êtes sur : <strong>' + afEchapper(_afNomCarte) + '</strong></p>';
  h += '<div class="afw-resume"><h3>Cette carte regroupe ' + n + (n > 1 ? ' modules' : ' module') + '</h3><p>Lequel voulez-vous voir ? Chacun a sa propre aide.</p></div>';
  h += '<div class="afw-portes">' + items.map(function (it, i) {
    var icone = String(it[1] || '').indexOf('bi-') === 0 ? '<i class="bi ' + it[1] + '"></i>' : (it[1] || '');
    return afPorte('data-af-module="' + i + '"', icone, afEchapper(it[0]), it[2], 'Voir l’aide de cette partie');
  }).join('') + '</div>';
  return h + afPorteMot();
}

// Vue « module » depuis une carte : le film du module, sa phrase, ses passages, puis « Ouvrir ce module ». Le guide pas à pas du module se lance depuis le module lui-même (l'ampoule y est aussi).
function afVueModule() {
  var it = afModulesDeLaCarte()[_afModule];
  if (!it) { return afVueCarte(); }
  var route = Object.prototype.hasOwnProperty.call(AF_ROUTE_PAR_OUTIL, it[0]) ? AF_ROUTE_PAR_OUTIL[it[0]] : '';
  var h = '<button type="button" class="afw-retour" data-af-vue="carte"><i class="bi bi-arrow-left" aria-hidden="true"></i> Revenir aux parties de la carte</button>';
  h += '<p class="afw-ou">Module : <strong>' + afEchapper(it[0]) + '</strong></p>';
  if (route && typeof htmlFilmDeLaPage === 'function') { h += htmlFilmDeLaPage(route, 'Voir la vidéo de cette partie'); }
  h += '<div class="afw-resume"><h3>À quoi sert cette partie</h3><p>' + ((route && afResumeDePage(route)) || it[2]) + '</p></div>';
  if (route) { h += afPassages(route); }
  h += '<button type="button" class="afw-grand afw-ouvrir" data-af-ouvrir="' + _afModule + '"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Ouvrir cette partie</button>';
  h += '<p class="afw-aide-suite">Une fois dans cette partie, l’ampoule vous guide pas à pas sur sa page.</p>';
  return h;
}

// Ouvre le vrai module : la fenêtre de l'aide se ferme, puis le vrai bouton du module est déclenché (aideAccueilAller, js/app.js : la même voie que « Lire le résumé de l'accueil »).
function afOuvrirModule(index) {
  var it = afModulesDeLaCarte()[index];
  if (!it || typeof aideAccueilAller !== 'function') { return; }
  var route = Object.prototype.hasOwnProperty.call(AF_ROUTE_PAR_OUTIL, it[0]) ? AF_ROUTE_PAR_OUTIL[it[0]] : it[0];
  afSuivre('ampoule_rouvrir', { module: route });
  aideAccueilAller('carte:' + _afCarte + ':' + it[0]);
}

// Le résumé de l'accueil (les quatre blocs validés le 29/10/2026, htmlAideAccueil), sous « Lire le résumé de l'accueil » dans le guide. Puis le bloc rassurant.
function afVueEssentiel() {
  var h = afEntete() + afRetour('Le résumé de l’accueil', 'bi-card-text') + '<div class="afw-essentiel">';
  if (typeof htmlAideAccueil === 'function') { h += htmlAideAccueil(); }
  h += '<div class="afw-calme"><p><strong>Si vous êtes bloqué(e) :</strong> prenez votre temps. Essayez « Me guider sur cette page », ou dites-nous ce qui ne va pas avec « Signaler un problème ».</p></div></div>';
  return h;
}

var _afAutres = false;   // « Voir les modules pas encore commencés » est-il déplié ?
// Les pastilles d'une suite d'étapes : les étapes déjà atteintes sont pleines. Décoratives : la phrase juste à côté dit la même chose.
function afPastillesPas(pas) {
  var h = '<span class="afw-av-pas" aria-hidden="true">';
  for (var i = 1; i <= pas[1]; i++) { h += '<i' + (i <= pas[0] ? ' class="f"' : '') + '></i>'; }
  return h + '</span>';
}
function afLigneModule(m) {
  var date = m.date && typeof dmDateFrancaise === 'function' ? dmDateFrancaise(m.date) : '';
  var pas = (m.pas && m.pas.length === 2) ? m.pas : null;
  var etape = pas ? '<div class="afw-av-etape">' + afPastillesPas(pas) + '<span>Vous vous étiez arrêté(e) à l’étape <strong>' + pas[0] + ' sur ' + pas[1] + '</strong></span></div>' : '';
  var detail = m.detail ? '<span class="afw-av-detail">' + afEchapper(m.detail) + '</span>' : '';
  return '<div class="afw-av-mod">' + afPastille('<i class="bi ' + m.icone + '"></i>') + '<div class="afw-av-corps"><strong>' + afEchapper(m.nom) + '</strong>' +
    '<div class="afw-av-ligne"><span class="afw-av-etat"><i class="bi bi-bookmark-check" aria-hidden="true"></i>Travail gardé</span>' + detail +
    '<span>' + (date ? 'Enregistré le ' + date : 'Date non connue (ancienne disquette)') + '</span></div>' + etape + '</div>' +
    (m.route ? '<button type="button" class="afw-av-aller" data-af-aller="' + afEchapper(m.route) + '"><i class="bi bi-arrow-right-circle" aria-hidden="true"></i> Rouvrir</button>' : '') + '</div>';
}
// « Où j'en suis » : seulement ce que la disquette a gardé, dans le même ordre que les dates. Rien n'est modifié ici.
function afVueAvance() {
  var av = afAvancement(), total = av.faits.length + av.autres.length;
  var h = afEntete() + afRetour('Où j’en suis', 'bi-clipboard-check');
  h += '<p class="afw-av-intro">Votre profil a été reconnu. Voici ce qui est déjà gardé. Rien n’est modifié ici : c’est seulement pour vous repérer.</p>';
  h += '<div class="afw-av-total">' + afPastille('<i class="bi bi-list-check"></i>') + '<div><strong>' + av.faits.length + (av.faits.length > 1 ? ' modules' : ' module') + ' sur ' + total + ' ont du travail gardé</strong><small>Les plus récents sont en haut.</small></div></div>';
  h += '<div class="afw-av-liste">' + av.faits.map(afLigneModule).join('') + '</div>';
  if (av.autres.length) {
    h += '<button type="button" class="afw-av-autres" data-af-act="autres" aria-expanded="' + _afAutres + '">' + (_afAutres ? 'Cacher les parties pas encore commencées' : 'Voir les ' + av.autres.length + ' parties pas encore commencées') + '</button>';
    if (_afAutres) { h += '<ul class="afw-av-vide">' + av.autres.map(function (m) { return '<li>' + afEchapper(m.nom) + '</li>'; }).join('') + '</ul>'; }
  }
  h += '<div class="afw-calme"><p>Cette liste vient du fichier de votre session, sur cet appareil. Rien n’est envoyé ailleurs. Pensez à sauvegarder votre session pour la retrouver plus tard.</p></div>';
  return h;
}

var _afVue = 'choix';
function afContenuVue(vue) {
  var c = vue === 'essentiel' ? afVueEssentiel() : (vue === 'avance' ? afVueAvance() : (vue === 'carte' ? afVueCarte() : (vue === 'module' ? afVueModule() : afVueChoix())));
  return c + afPied();
}

// Mesure d'usage (Umami, jamais bloquante) : seulement le NOM de la page ou du module et le choix fait, jamais un texte de la personne.
function afSuivre(nom, donnees) {
  try { if (typeof trackEvenement === 'function') { trackEvenement(nom, donnees); } } catch (e) { /* le suivi ne doit jamais gêner l'aide */ }
}

function afOuvrirAide() {
  afSuivre('ampoule_ouverte', { page: pageActuelle });
  // La carte ouverte est lue AVANT d'ouvrir la fenêtre de l'aide (qui prend sa place).
  var carte = afCarteOuverte();
  _afCarte = carte ? carte.id : '';
  _afNomCarte = carte ? carte.nom : '';
  _afModule = -1;
  _afAutres = false;
  _afVue = _afCarte ? 'carte' : 'choix';
  var overlay = ouvrirFenetreERIP({
    titre: '<i class="bi bi-lightbulb titre-icone-accent"></i> Aide pour cette page',
    taille: 'large',
    contenuHTML: '<div class="afw" id="afFenetre">' + afContenuVue(_afVue) + '</div>'
  });
  if (overlay) { overlay.classList.add('afw-overlay'); afBrancher(overlay); afPoserFlecheRemonter(overlay); }
  return overlay;
}

// La flèche « Remonter » COMMUNE (modules/remonter/index.js, remonterBrancherConteneur), jamais recopiée : posée dans une ancre collante au bas de la boîte qui défile.
// Quand le contenu est long (Lire l'essentiel, Me montrer pas à pas), elle ramène en haut de la fenêtre.
function afPoserFlecheRemonter(overlay) {
  var boite = overlay.querySelector('.fenetre-erip-boite');
  if (!boite || typeof remonterBrancherConteneur !== 'function' || boite.querySelector('.afw-remonter-ancre')) { return; }
  var ancre = document.createElement('div');
  ancre.className = 'afw-remonter-ancre';
  boite.appendChild(ancre);
  var fleche = remonterBrancherConteneur(boite, ancre, '');
  if (!fleche) { return; }
  fleche.setAttribute('aria-label', 'Remonter en haut de l’aide');
  fleche.title = 'Remonter en haut de l’aide';
  fleche.addEventListener('click', function () {
    var premier = boite.querySelector('.fenetre-erip-corps .afw-retour, .fenetre-erip-corps .vp-bouton, .fenetre-erip-corps .afw-porte');
    if (premier) { premier.focus({ preventScroll: true }); }
  });
}

// Change de vue SANS refermer la fenêtre (la primitive ne réécrit que le corps) ; le focus va au premier élément de la nouvelle vue.
function afAllerVue(vue) {
  if (vue !== 'choix') { afSuivre('ampoule_porte', { porte: vue, page: pageActuelle }); }
  _afVue = vue;
  var overlay = document.getElementById('fenetreERIP');
  if (!overlay) { return; }
  mettreAJourContenuFenetreERIP({ contenuHTML: '<div class="afw" id="afFenetre">' + afContenuVue(vue) + '</div>' });
  var corps = overlay.querySelector('.fenetre-erip-corps');
  if (corps) { corps.scrollTop = 0; }
  if (vue === 'essentiel' && typeof brancherRecapAccueil === 'function') { brancherRecapAccueil(overlay); }
}

// Ferme la fenêtre, puis (la fermeture dure 200 ms) lance l'action : jamais deux fenêtres ni deux couches en même temps.
function afFermerPuis(action) {
  fermerFenetreERIP();
  setTimeout(action, 260);
}

function afMontrerUn(index) {
  var etape = afEtapesPresentes()[index];
  if (!etape) { return; }
  afSuivre('ampoule_visite', { mode: 'un', page: pageActuelle });
  afFermerPuis(function () {
    if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); }
    _visiteGuideeEtapes = [etape];
    _visiteGuideeAuRetour = function () { _afPointsOuverts = true; afOuvrirAide(); };
    construireOverlayVisiteGuidee();
    afficherEtapeVisiteGuidee(0);
  });
}

function afBrancher(overlay) {
  overlay.addEventListener('click', function (ev) {
    var cible = ev.target && ev.target.closest ? ev.target.closest('[data-af-vue],[data-af-act],[data-af-montre],[data-af-aller],[data-af-pt],[data-af-module],[data-af-ouvrir]') : null;
    if (!cible || !overlay.contains(cible)) { return; }
    if (cible.hasAttribute('data-af-pt')) { afBasculerPoint(overlay, cible); return; }
    if (cible.hasAttribute('data-af-module')) { _afModule = parseInt(cible.getAttribute('data-af-module'), 10); afAllerVue('module'); return; }
    if (cible.hasAttribute('data-af-ouvrir')) { afOuvrirModule(parseInt(cible.getAttribute('data-af-ouvrir'), 10)); return; }
    if (cible.hasAttribute('data-af-vue')) { afAllerVue(cible.getAttribute('data-af-vue')); return; }
    if (cible.hasAttribute('data-af-montre')) { afMontrerUn(parseInt(cible.getAttribute('data-af-montre'), 10)); return; }
    if (cible.hasAttribute('data-af-aller')) { var route = cible.getAttribute('data-af-aller'); afSuivre('ampoule_rouvrir', { module: route }); afFermerPuis(function () { naviguerVers(route); }); return; }
    var act = cible.getAttribute('data-af-act');
    if (act === 'fermer') { fermerFenetreERIP(); }
    else if (act === 'autres') { var boiteDefile = overlay.querySelector('.fenetre-erip-boite'), haut = boiteDefile ? boiteDefile.scrollTop : 0; _afAutres = !_afAutres; afAllerVue('avance'); if (boiteDefile) { boiteDefile.scrollTop = haut; } }
    else if (act === 'visite') { afSuivre('ampoule_visite', { mode: 'tout', page: pageActuelle }); afFermerPuis(demarrerVisiteGuideePage); }
    else if (act === 'mot') { afSuivre('ampoule_porte', { porte: 'mot', page: pageActuelle }); afFermerPuis(function () { if (typeof lexiqueOuvrirDepuisAide === 'function') { lexiqueOuvrirDepuisAide(pageActuelle); } }); }
    else if (act === 'signaler') { if (typeof ouvrirFenetreSignalement === 'function') { ouvrirFenetreSignalement(); } }
    else if (act === 'introduction') { afFermerPuis(function () { naviguerVers('introduction'); }); }
  });
}
