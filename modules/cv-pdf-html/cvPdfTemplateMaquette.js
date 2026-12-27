// ============================================================
// Rendu « page de la maquette » du CV en PDF (A4)
//
// TACHE (Denis, 2026-09-25, tranche 2 « la feuille et les modeles » de la
// refonte de « La mise en page » du CV en PDF, plan
// docs/PLAN_TRANCHE2_FEUILLE_ET_MODELES_2026-09-25.md) : la maquette
// docs/MAQUETTE_MISE_EN_PAGE_PDF_2026-09-21.html est la SOURCE DE VERITE.
// Cette fonction reprend, sur les VRAIES donnees, le composer() de la
// maquette (une page, 1 colonne par defaut, bandeau de competences sur 2
// colonnes, experiences en pleine largeur, dates a droite, formations,
// puis Logiciels / Centres d'interet sur 2 colonnes) et le CSS de sa
// feuille (.cv ...), pour les 3 allures et leurs modeles :
//   gabarit ''              Standard (page blanche neutre)
//   'sobre-bandeau'         Sobre, bandeau pale
//   'sobre-fond'            Sobre, fond pale
//   'sobre-epure'           Sobre, epure
//   'bandeau'               Creatif, bandeau entier
//   'diagonale'             Creatif, bandeau diagonal
//   'colonne'               Creatif, colonne coloree (2 colonnes)
//   'cadre'                 Creatif, cadre de page
//   'picto'                 Creatif, titres a pictogrammes
// (« Colonne et frise » a sa propre fonction : _pdfConstruireFrise,
// cvPdfTemplateA4.js.)
//
// Meme patron que _pdfConstruireFrise : appelee EN TOUT PREMIER par
// _pdfConstruireStyleEtPage(), jamais tissee dans son corps. Reutilise les
// aides de cvPdfTemplateA4.js (chargé avant ce fichier) et la preparation
// des experiences partagee avec l'ancien rendu (_pdfPreparerContenuExperiences).
//
// Reglages lus dans `opts` (tous optionnels, valeurs par defaut = celles de
// la maquette) : colonnes (1|2), blocsCourts ('cote'|'dessous'),
// competencesEnHaut (null/undefined = oui), formationsAvantExp,
// organisationPerso + ordrePersoRubriques, titresAgrandis, iconesRubriques,
// iconesCoordonnees, petitsCarresCoordonnees, styleCompetences,
// fondColonnes, separateurColonnes, positionDates, afficherLieu, styleLieu,
// styleProfessionnel, soulignerX/italiqueX, afficherMissionsFormation,
// espacementFormations, styleTitreFormation, competences*Max, sansAccroche,
// couleurDebut, degradeColonnes, police, echelleContenu, tailleTitres,
// margePage. Ces noms sont deja produits par _pdfLireOptions
// (cvPdfPanneauReglages.js) ou seront branches par les cartes de la
// tranche 3 sans rien changer ici.
// ============================================================

// Intitules choisis par la personne (retour Denis 2026-10-03) : { 'Nom d'origine': 'Son intitule' }. La CLE d'une rubrique reste TOUJOURS son nom d'origine
// (data-rub, reglages par rubrique, retraits, deplacements, ordre) ; seul le TEXTE AFFICHE change, ici et nulle part ailleurs. Lu dans opts.intitulesPerso.
var _pdfIntitulesPerso = {};
// Texte AFFICHÉ par défaut quand il diffère de la clé (décision de Denis 2026-10-03 : « Expériences professionnelles » au pluriel). La clé reste inchangée.
var _PDF_LIBELLES_DEFAUT = { 'Expérience professionnelle': 'Expériences professionnelles' };
// Luminance relative (WCAG) d'une couleur [r, g, b], et « couleur claire » : en dessous de 0,203 le texte blanc est plus lisible que le texte foncé, au-dessus c'est l'inverse.
function _pdfLumRelRgb(rgb) {
  var lin = function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
}
function _pdfCouleurClaire(hex) {
  var m = /^#([0-9a-fA-F]{6})$/.exec(String(hex || '').trim());
  if (!m) { return false; }
  var n = parseInt(m[1], 16);
  return _pdfLumRelRgb([(n >> 16) & 255, (n >> 8) & 255, n & 255]) > 0.203;
}
// Teinte de fin d'un dégradé « souple » (Denis, 11/12/2026) : jamais vers le blanc, le texte posé dessus reste lisible aux deux bouts.
// Fond foncé (texte blanc) : on éclaircit au plus de 30 % tant que le blanc garde un contraste d'au moins 4,5 ; sinon on fonce de 28 %.
// Fond clair (texte foncé) : on fonce de 10 %, jamais vers le blanc. Partagée par le rendu du CV et par le raccourci « Dégradé » du choix simple.
function _pdfFinDegradeSouple(hex) {
  var m = /^#([0-9a-fA-F]{6})$/.exec(String(hex || '').trim());
  if (!m) { return 'color-mix(in srgb, ' + (hex || 'currentColor') + ' 80%, #000000)'; }
  var n = parseInt(m[1], 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  var mix = function (vers, part) { return '#' + c.map(function (x) { return ('0' + Math.round(x + (vers - x) * part).toString(16)).slice(-2); }).join(''); };
  var lumRel = _pdfLumRelRgb;
  var texteBlanc = lumRel(c) <= 0.203;   // en dessous : le blanc est plus lisible que le texte foncé (à 0,203 les deux contrastes sont égaux)
  if (!texteBlanc) { return mix(0, 0.10); }
  for (var part = 0.30; part >= 0.12; part -= 0.02) {
    var q = c.map(function (x) { return x + (255 - x) * part; });
    if (1.05 / (lumRel(q) + 0.05) >= 4.5) { return mix(255, part); }
  }
  return mix(0, 0.28);
}
// Teinte de fin d'un modèle (« couleurFin » de sa recette ou de la palette) ramenée à la même douceur : on garde celle du modèle si elle est plus proche du départ que la teinte souple, sinon la teinte souple.
function _pdfFinDegradeBornee(hexDebut, hexFin) {
  var souple = _pdfFinDegradeSouple(hexDebut);
  if (!/^#[0-9a-fA-F]{6}$/.test(hexFin || '') || !/^#[0-9a-fA-F]{6}$/.test(souple)) { return souple; }
  var l = function (h) { var n = parseInt(h.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  var d0 = l(hexDebut), dF = l(hexFin) - d0, dS = l(souple) - d0;
  if (dF * dS <= 0) { return souple; }   // le modèle va dans l'autre sens que la teinte souple (ou n'a pas de dégradé) : on suit la teinte souple
  return Math.abs(dF) <= Math.abs(dS) ? hexFin : souple;
}
// CV « Complet » (décision de Denis 20/12/2026, consigne 1020) : ses deux grandes rubriques portent ses propres titres. Un intitulé choisi par la personne reste prioritaire.
var _PDF_LIBELLES_MODELE_COMPLET = { 'Compétences comportementales': 'Mes qualités' };   // titres de la maquette des modeles « Complet »
var _pdfModeleCompletActif = false;
var _PDF_LIBELLES_COMPLET = { 'Expérience professionnelle': 'Mon parcours professionnel', 'Compétences professionnelles': 'Mes compétences' };
var _pdfFormatCompletActif = false;
function _pdfLibelle(origine) {
  var v = _pdfIntitulesPerso && _pdfIntitulesPerso[origine];
  v = (typeof v === 'string') ? v.replace(/\s+/g, ' ').trim() : '';
  return v ? v.slice(0, 40) : ((_pdfModeleCompletActif && _PDF_LIBELLES_MODELE_COMPLET[origine]) || (_pdfFormatCompletActif && _PDF_LIBELLES_COMPLET[origine]) || _PDF_LIBELLES_DEFAUT[origine] || origine);
}
// Stage (décision de Denis 2026-10-03) : une expérience est un stage quand la personne l'a coché (dossier.experiences[i].stage = true / false), sinon quand son poste le dit
// déjà (« Stage ... », « Stagiaire ... » : reconnu dans le CV d'origine). Le CV écrit alors « (stage) » après le poste, sauf si le poste le dit déjà.
function _pdfCleExperienceStage(e) { return String((e && e.poste) || '').trim().toLowerCase() + '|' + String((e && e.entreprise) || '').trim().toLowerCase() + '|' + String((e && e.dateDebut) || ''); }
function _pdfEstStage(e) {
  var ds = (typeof dossier !== 'undefined' && dossier && dossier.experiences) || [];
  for (var k = 0; k < ds.length; k++) {
    if (ds[k] && _pdfCleExperienceStage(ds[k]) === _pdfCleExperienceStage(e)) { if (typeof ds[k].stage === 'boolean') { return ds[k].stage; } break; }
  }
  return /\bstag(e|es|iaire|iaires)\b/i.test(String((e && e.poste) || ''));
}
function _pdfPosteAvecStage(e) {
  var p = (e && e.poste) || '';
  return (_pdfEstStage(e) && !/\bstag/i.test(p)) ? (p + ' (stage)') : p;
}
function _pdfMqTitreH2(texte, cle, icone) {
  return '<h2 data-rub="' + _pdfEscaperHtml(cle || texte) + '">' + (icone ? '<span class="icone-titre">' + _pdfIconeSvg(icone) + '</span>' : '') + '<span>' + _pdfEscaperHtml(_pdfLibelle(texte)) + '</span></h2>';
}
// Intitules des rubriques : UNE SEULE source, lue par tous les rendus (2026-09-26, point 17 de Denis : les noms des rubriques ne changent
// jamais d'un modele a l'autre). Ne jamais ecrire un intitule de rubrique en dur dans un rendu : le lire ici.
var _PDF_INTITULES = {
  competencesPro: 'Compétences professionnelles',
  competencesComp: 'Compétences comportementales',
  // TACHE (retour Denis 2026-09-27) : n'existe QUE dans les CV en mode "Mixte" (jamais en "Par competences" ni "Chronologique") --
  // n'enfreint pas la regle "un nom de rubrique ne change jamais selon le mode" (point 17 ci-dessus) : ce n'est pas la MEME
  // rubrique qui changerait de nom, c'est une rubrique DISTINCTE qui n'existe que dans ce mode precis, comme "Formations" n'existe
  // que si la personne a des formations.
  competencesEnAction: 'Compétences en action',
  competences: 'Compétences',
  savoirs: 'Savoirs',
  experience: 'Expérience professionnelle',
  experiencePerso: 'Expérience personnelle',
  formations: 'Formations',
  logiciels: 'Logiciels et outils',
  langues: 'Langues',
  certifications: 'Certifications',
  loisirs: 'Centres d’intérêt',
  infos: 'Informations complémentaires'
};

// Rubriques que « Retirer une rubrique ou une mission » sait retirer : intitulé -> listes du contenu vidées. UNE SEULE source, lue par le filtre de
// la feuille (plus bas) ET par le plein écran, qui ne pose la croix que sur ces titres (2026-11-25 : la croix des compétences, de Savoirs et des
// Informations complémentaires ne faisait rien, elle n'est plus affichée ; les compétences se retirent une par une).
var _PDF_RUBRIQUE_VERS_CONTENU = {};
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.experience] = ['experiences'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.experiencePerso] = ['experiencesPersonnelles', 'engagements'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.formations] = ['formations'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.logiciels] = ['logiciels'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.langues] = ['langues'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.certifications] = ['certifications'];
_PDF_RUBRIQUE_VERS_CONTENU[_PDF_INTITULES.loisirs] = ['loisirs'];

// Icone de chaque rubrique (titres « pastille » : pictogramme dans un rond de couleur). Memes pictogrammes que l'ancien rendu.

// ---------- Disposition PERSONNALISEE en 2 colonnes (lot 5, 2026-09-26) ----------
// Chaque colonne est une liste de LIGNES de 1 ou 2 blocs : { gauche: [['pro'], ['comp'], ['langues', 'centres']], droite: [['exp'], ['form']] }.
// Regles : « exp » (experience professionnelle) reste TOUJOURS a droite et seule sur sa ligne ; deux blocs cote a cote seulement dans la
// colonne LARGE (la colonne de gauche est etroite : deux blocs y seraient illisibles).
// TACHE (retour Denis 2026-09-28, point 14) : "langues"/"centres" retires -- ne sont plus
// personnalisables (toujours en pleine largeur en bas de page, voir langCentresBasDePage
// plus bas) ; une disposition sauvegardee avant ce correctif qui les citait encore les ignore
// desormais silencieusement ici (filtre de _pdfNormaliserDispositionColonnes).
// TACHE (retour Denis 2026-09-28, chantier "Formations regroupent tout") : "certifs" retire --
// les certifications sont fusionnees dans "form" desormais (_pdfFormationsEtCertifications,
// cvPdfTemplateA4.js), contenu.certifications toujours vide, plus rien a positionner ici.
// Denis, 2026-09-29 : « Langues » et « Centres d'intérêt » sont de nouveau des blocs personnalisables (par défaut dans la colonne de gauche).
// Denis, 2026-10-01 : « certifs » (rubrique Certifications) se place comme Langues : colonne de gauche par defaut, deplacable, empilable.
var _PDF_BLOCS_COLONNES = ['pro', 'comp', 'logi', 'langues', 'certifs', 'centres', 'infos', 'perso', 'exp', 'form'];
// TACHE (P10-bis, retour Denis 2026-09-28, maquette docs/MAQUETTE_RUBRIQUES_DEBORDANTES_2026-09-28.html,
// "Proposition B" validee) : rubriques qui ont le droit de partir en pleine largeur sous les 2 colonnes
// quand elles debordent (mesure reelle cote iframe, voir _pdfEquilibrerColonnes, cvPdfPanneauReglages.js).
// Jamais "exp" (Expérience professionnelle, reste toujours a droite, regle deja actee) ni les blocs de
// competences (pro/comp, deja regles a part par P10). "centres" n'y figure plus (retour Denis
// 2026-09-28, point 14) : Langues + Centres d'interet sont desormais TOUJOURS en pleine largeur en
// bas de page, ensemble, peu importe le debordement -- jamais une rubrique de plus a equilibrer ici.
// "certifs" retire (voir _PDF_BLOCS_COLONNES juste au-dessus).
var _PDF_RUBRIQUES_PLEINE_LARGEUR = ['perso', 'form'];
// Disposition de depart = celle que le rendu produit sans personnalisation (rien ne bouge quand la personne clique sur Personnaliser).
function _pdfDispositionDepartColonnes(compHaut, formGauche, formAvant) {
  var g = [], d = [];
  if (compHaut) { g.push('pro', 'comp'); }
  if (formGauche) { g.push('form'); }
  // TACHE (retour Denis 2026-09-28, point 14) : "langues"/"centres" retires -- toujours rendus a
  // part, en pleine largeur en bas de page (voir langCentresBasDePage), jamais personnalisables ici.
  // Denis, 2026-09-29 : l'expérience personnelle est dans la colonne de DROITE, juste après les formations (Langues et Centres d'intérêt
  // sont dans la colonne de gauche, ajoutés après les blocs personnalisables : voir _pdfConstruireMaquette).
  g.push('logi', 'langues', 'certifs', 'centres', 'infos');
  if (!compHaut) { g.push('pro', 'comp'); }
  if (formAvant && !formGauche) { d.push('form'); }
  d.push('exp');
  if (!formGauche && !formAvant) { d.push('form'); }
  d.push('perso');
  var lignes = function (l) { return l.map(function (k) { return [k]; }); };
  return { gauche: lignes(g), droite: lignes(d) };
}
function _pdfColonneLarge(largeurGauche) { return (Number(largeurGauche) >= 50) ? 'gauche' : 'droite'; }
// Rend la disposition saisie sure : blocs connus, chacun une seule fois, « exp » a droite et seul, paires seulement dans la colonne large.
function _pdfNormaliserDispositionColonnes(dispo, depart, largeurGauche) {
  var large = _pdfColonneLarge(largeurGauche);
  var vus = {};
  var propre = { gauche: [], droite: [] };
  ['gauche', 'droite'].forEach(function (col) {
    ((dispo && dispo[col]) || []).forEach(function (ligne) {
      var ks = (ligne || []).filter(function (k) { return _PDF_BLOCS_COLONNES.indexOf(k) !== -1 && !vus[k] && !(k === 'exp' && col !== 'droite'); });
      ks.forEach(function (k) { vus[k] = true; });
      if (!ks.length) { return; }
      if (ks.indexOf('exp') !== -1 || col !== large) { ks.forEach(function (k) { propre[col].push([k]); }); }
      else if (ks.length > 2) { propre[col].push(ks.slice(0, 2)); ks.slice(2).forEach(function (k) { propre[col].push([k]); }); }
      else { propre[col].push(ks); }
    });
  });
  ['gauche', 'droite'].forEach(function (col) {
    depart[col].forEach(function (ligne) { ligne.forEach(function (k) { if (!vus[k]) { vus[k] = true; propre[col].push([k]); } }); });
  });
  return propre;
}

var _PDF_MQ_ICONES_RUBRIQUES = {};
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.competencesPro] = 'competences';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.competencesComp] = 'competencesComportementales';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.experience] = 'experience';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.competencesEnAction] = 'competences';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.formations] = 'formations';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.logiciels] = 'competences';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.langues] = 'langues';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.certifications] = 'certifications';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.loisirs] = 'loisirs';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.experiencePerso] = 'engagements';
_PDF_MQ_ICONES_RUBRIQUES[_PDF_INTITULES.infos] = 'infos';

// Experience personnelle CITEE (liste d'intitules) : { titre, details } ; details = periode et lieu quand ils sont connus (retour Denis 2026-10-01 : « si on a les
// infos, il faut les afficher »). Une date de fin vide veut dire « en cours » (meme regle que partout) ; une annee seule a recu la meme annee a l'import.
function _pdfPersoCiteeLigne(item) {
  if (typeof item === 'string') { return { titre: item, details: '' }; }
  var titre = (item && (item.intitule || item.texte)) || '';
  var periode = (item && item.dateDebut) ? _pdfFormaterPeriode(item.dateDebut, item.dateFin, 'perso', true) : '';
  return { titre: titre, details: [periode, (item && item.entreprise) || '', (item && item.lieu) || ''].filter(Boolean).join(', ') };
}
// Lot N1 (2026-10-04) : structure et lieu d'une experience personnelle, une ligne sous le titre quand elles sont renseignees (jamais inventees).
function _pdfPersoEndroitHtml(item) {
  var e = (typeof item === 'string') ? '' : [item && item.entreprise, item && item.lieu].filter(Boolean).join(', ');
  return e ? '<div class="meta">' + _pdfEscaperHtml(e) + '</div>' : '';
}

function _pdfMqCoordonnees(objetCV, composition, opts, ed) {
  var identite = objetCV.identite || {};
  var permis = objetCV.permis || {};
  var villeCodePostal = [_pdfFormaterVille(identite.ville), identite.codePostal].filter(Boolean).join(', ');
  var permisTexte = (permis.possede && !(composition && composition.permisMasque))
    ? (libellePermis(permis.categories, ', ') + (permis.vehicule ? ' (véhiculé)' : ''))
    : '';
  var iconesCoord = !!opts.iconesCoordonnees;
  var gras = opts.coordGras || {};   // « Telephone en gras », « E-mail en gras » (carte « En-tete de CV », retour Denis 2026-10-01)
  return [
    { texte: identite.telephone, icone: 'telephone' },
    { texte: identite.email, icone: 'email' },
    { texte: villeCodePostal, icone: 'localisation' },
    { texte: permisTexte, icone: 'permis' },
    { texte: (identite.lien && opts.afficherLien !== false) ? String(identite.lien).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') : '', icone: 'lien' }
  ].filter(function (l) { return l.texte; }).map(function (l) {
    var texteCoord = ed ? ed('co:' + l.icone, l.texte) : _pdfEscaperHtml(l.texte);
    // Une adresse trop longue pour sa colonne passe à la ligne avant le « @ », jamais au milieu d'un mot (21/12/2026).
    if (l.icone === 'email') { texteCoord = texteCoord.replace(/@(?=[^"<>]*(<|$))/, '<wbr>@'); }   // dans le texte affiché, jamais dans l'attribut qui le recopie
    if ((l.icone === 'telephone' && gras.telephone) || (l.icone === 'email' && gras.email)) { texteCoord = '<b>' + texteCoord + '</b>'; }
    return '<div>' + (iconesCoord ? _pdfIconeSvg(l.icone) : '') + texteCoord + '</div>';
  }).join('');
}

// Nom ou metier sur DEUX lignes dans l'en-tete libre (panneau « Regler l'en-tete » de l'apercu, 2026-10-21) : la coupe est faite par un bloc, pas par un
// saut de ligne, pour que le texte lu (corrections de texte) garde son espace. `prenom` : le nom est coupe apres le prenom ; sinon, a l'espace le plus proche du milieu.
function _pdfMqDeuxLignes(texte, prenom) {
  var t = String(texte === null || texte === undefined ? '' : texte), i = -1;
  if (prenom && t.indexOf(prenom + ' ') === 0) { i = prenom.length; }
  else {
    var milieu = t.length / 2, ecart = Infinity;
    for (var k = 1; k < t.length - 1; k++) { if (t.charAt(k) === ' ' && Math.abs(k - milieu) < ecart) { ecart = Math.abs(k - milieu); i = k; } }
  }
  if (i < 1) { return _pdfEscaperHtml(t); }
  return '<span style="display:block">' + _pdfEscaperHtml(t.slice(0, i + 1)) + '</span>' + _pdfEscaperHtml(t.slice(i + 1));
}
// Coordonnees de l'en-tete libre : 'col' (une par ligne, d'office), '1' (toutes sur une ligne, separees par un point) ou '2' (deux lignes).
function _pdfMqCoordonneesMise(html, mode, avecIcones) {
  if (mode !== '1' && mode !== '2') { return html; }
  var items = (String(html).match(/<div>[\s\S]*?<\/div>/g) || []).map(function (d) { return d.slice(5, -6); });
  if (items.length < 2) { return html; }
  var sep = avecIcones ? '<span style="display:inline-block;width:12px"></span>' : '<span> · </span>';
  var moitie = Math.ceil(items.length / 2);
  var lignes = mode === '1' ? [items] : [items.slice(0, moitie), items.slice(moitie)];
  return lignes.map(function (l) { return '<div>' + l.join(sep) + '</div>'; }).join('');
}

function _pdfConstruireMaquette(objetCV, composition, opts, gabarit) {
  _pdfMoisAffiches = !!opts.moisAffiches;
  _pdfDatesParRub = (opts && opts.datesParRubrique) || {};
  gabarit = gabarit || '';
  opts = opts || {};
  // Modele fait pour le CV « Complet » (cvPdfCompletModeles.js) : le contenu est prepare ici comme pour le Standard, la disposition est la sienne.
  var modeleComplet = /^complet-/.test(gabarit) ? gabarit.slice(8) : '';
  if (modeleComplet) { gabarit = ''; opts = _pdfCompletModeleOptions(opts, modeleComplet); }
  _pdfModeleCompletActif = !!modeleComplet;
  _pdfIntitulesPerso = (opts.intitulesPerso && typeof opts.intitulesPerso === 'object') ? opts.intitulesPerso : {};
  _pdfFormatCompletActif = !!(composition && composition.formatPage === 'A4-integral');
  var identite = objetCV.identite || {};
  var contenu = _pdfPreparerContenuExperiences((composition && composition.contenuRetenu) || {}, objetCV, opts);
  // TACHE (chantier "Experience personnelle", 2026-09-27) : meme principe que
  // la ligne juste au-dessus, pour experiencesPersonnelles/engagements.
  contenu = _pdfPreparerContenuExperiencePerso(contenu, objetCV, opts);
  // TACHE (chantier "Formations", 2026-09-28) : meme principe, pour formations.
  contenu = _pdfPreparerContenuFormations(contenu, objetCV, opts);
  // Certifications structurees (2026-09-26) : « Intitule (organisme, lieu, date) » devient une ligne comme celles des formations, date en
  // tete pour les modeles a date en tete. Sans information captee, seul l'intitule est affiche ; rien n'est invente.
  if ((contenu.certifications || []).length && typeof afficherCertification === 'function') {
    var certifsDateEnTete = ['rectangles', 'sobre-rectangles', 'frise', 'sobre-frise', 'photo', 'sobre-photo'].indexOf(gabarit) !== -1;
    var contenuAvecCertifs = {};
    Object.keys(contenu).forEach(function (cle) { contenuAvecCertifs[cle] = contenu[cle]; });
    contenuAvecCertifs.certificationsBrutes = contenu.certifications.slice();
    contenuAvecCertifs.certifications = contenu.certifications.map(function (c) { return afficherCertification(c, certifsDateEnTete); });
    contenu = contenuAvecCertifs;
  }
  // TACHE (J4, 2026-09-28, apercu plein ecran "Retirer une rubrique ou une mission") : une rubrique
  // entiere retiree a la main devient juste une liste vide ICI, avant la repartition par modele --
  // chaque modele de la galerie sait deja ne rien afficher pour une rubrique vide (meme mecanisme
  // que les rubriques masquees par l'assistant), un seul point de filtre pour tous les modeles.
  // Limite volontaire (voir docs) : couvre les rubriques a liste simple (table _PDF_RUBRIQUE_VERS_CONTENU, plus haut) -- pas les competences pro/
  // comportementales (deja retirables une par une, forme de donnees differente) : le plein ecran n'y pose donc pas de croix.
  var rubriquesRetireesMain = opts.rubriquesRetirees || [];
  if (rubriquesRetireesMain.length) {
    var contenuSansRubriques = {};
    Object.keys(contenu).forEach(function (cle) { contenuSansRubriques[cle] = contenu[cle]; });
    rubriquesRetireesMain.forEach(function (rub) {
      (_PDF_RUBRIQUE_VERS_CONTENU[rub] || []).forEach(function (cle) { contenuSansRubriques[cle] = []; });
    });
    contenu = contenuSansRubriques;
  }
  var esp = (composition && composition.espacementExtra) || 1;
  var espItems = esp;   // (l'espacement des paragraphes du reglage supplementaire s'y ajoute plus bas)

  // ---------- reglages (valeurs par defaut = maquette) ----------
  var allure = /^sobre-/.test(gabarit) ? 'sobre' : (gabarit ? 'creatif' : 'standard');
  var deux = (gabarit === 'colonne') ? true : (Number(opts.colonnes) === 2);
  var cote = opts.blocsCourts === 'dessous' ? 'dessous' : 'cote';
  var compHaut = !(opts.competencesEnHaut === false);
  var formAvant = !!opts.formationsAvantExp;
  // Retour Denis 2026-10-02 : « Standard » ne change plus la disposition affichée. Dès qu'une disposition a été choisie (Personnaliser, ou geste à la souris),
  // elle reste appliquée au retour sur « Standard », qui masque seulement les réglages manuels ; « Disposition automatique » la supprime.
  var perso = !!opts.ordrePersoRubriques;
  var pill = opts.styleCompetences === 'rectangle' ? 'rect' : (opts.styleCompetences === 'texte' ? 'texte' : 'pastille');
  // Modeles de la maquette (Créatif) : petits carres devant les titres ; modeles de l'application : ils suivent leur propre reglage « icones ».
  var modeleApplication = !!(opts.creatifVariante && !/^mq/.test(opts.creatifVariante) && opts.creatifVariante !== 'frise');
  var icones = (opts.iconesRubriques === undefined || opts.iconesRubriques === null) ? (allure === 'creatif' && !modeleApplication) : !!opts.iconesRubriques;
  var iconesCoord = !!opts.iconesCoordonnees;
  var petitsCarres = opts.petitsCarresCoordonnees !== false;
  var degr = (opts.degradeColonnes !== 'aucun') && allure !== 'sobre';
  var fond = opts.fondColonnes || 'aucun';
  // TACHE (Denis, 2026-09-25, « les Reglages supplementaires agissent aussi sur les modeles de la maquette ») :
  // marges (etroites / normales / larges : composition.margesTwips, 560 = 10 mm), espacement des paragraphes
  // (composition.espacementParasMult), largeur de la colonne de gauche, colonnes inversees, forme des colonnes,
  // effet du fond (fond seul / titres seuls), texte noir ou blanc sur fond colore, degrades, bandeau d'en-tete,
  // disposition de l'en-tete, coordonnees a part, anneau de la photo, style des titres, lecture guidee,
  // bordures, coins arrondis, bandeau « Competences cles ».
  var marge = (typeof opts.margePage === 'number') ? opts.margePage
    : ((composition && composition.margesTwips) ? Math.max(6, Math.min(16, Math.round(composition.margesTwips / 56))) : 10);
  var multParas = (composition && composition.espacementParasMult) || 1;
  var largeurGauche = (opts.largeurColonneGauche === undefined || opts.largeurColonneGauche === null || Number(opts.largeurColonneGauche) === 35) ? 36 : Number(opts.largeurColonneGauche);
  var inversees = !!opts.colonnesInversees;
  var colonnesDiagonales = opts.formeColonnes === 'diagonale';
  var effetTitres = opts.fondColonnesEffet === 'titres';
  var texteSurFond = opts.texteFondColonnes === 'noir' ? '#1b1b1b' : '#ffffff';
  // Texte du bandeau d'en-tete : suit celui des colonnes, sauf si le modele le fixe (Colonne et bandeau : bandeau fonce, colonne pale a texte noir).
  var texteSurBandeau = opts.texteBandeau === 'blanc' ? '#ffffff' : texteSurFond;
  // Couleur PROPRE de la colonne pleine hauteur (modele « Colonne claire ») : la colonne reste pale, l'accent (titres, filets) garde la couleur choisie.
  // Choix de la personne depuis la carte d'ambiance (_pdfMqChoix) ou couleur du modele ; jamais en dehors des modeles Creatif (un choix fait en Creatif ne colore pas un modele Sobre).
  var couleurColonne = (opts.creatifActif && /^#[0-9a-fA-F]{6}$/.test(opts.couleurColonne || '')) ? opts.couleurColonne : '';
  // Jamais de texte BLANC sur une couleur claire (ocre, gris clair, jaune...) : le texte passe en foncé, que le réglage soit « Blanc » ou « Automatique » (Denis, 12/12/2026).
  // La surface des colonnes est la couleur choisie, ou la teinte propre de la colonne (modèle à colonne pâle) ; celle du bandeau est toujours la couleur choisie.
  if (texteSurFond === '#ffffff' && _pdfCouleurClaire(couleurColonne || opts.couleurDebut || '#2f6690')) { texteSurFond = '#1b1b1b'; }
  texteSurBandeau = (opts.texteBandeau === 'blanc') ? (_pdfCouleurClaire(opts.couleurDebut || '#2f6690') ? '#1b1b1b' : '#ffffff') : texteSurFond;
  var degradeInverse = opts.degradeColonnes === 'clair-fonce';
  var degradeBandeau = opts.degradeBandeau || 'fonce-clair';
  var bandeauCouleur = !!opts.bandeauEnTete;
  var entete2Colonnes = false;   // (la disposition de l'en-tete est un reglage du plein ecran, en-tete libre : « Disposition de depart »)
  var coordonneesAPart = !!opts.bandeauDisponibilite;
  var anneauPhoto = !!opts.anneauPhoto;
  var styleTitres = opts.styleTitres || 'souligne';
  var lectureGuidee = !!opts.lectureGuidee;
  var bordureEpaisse = opts.styleBordures === 'epaisse';
  var coinsArrondis = !!opts.coinsArrondis;
  // Options de style des modeles de l'application, rendues ici sur la page de la maquette (lot 1) : titres en pastille
  // (pictogramme dans un rond), experiences en « pilule », filet en haut de page, cadre de page, en-tete centre.
  var titresPastille = opts.styleTitres === 'pastille';
  var pilluleExp = !!opts.pilluleExperiences && opts.formatExperiences === 'ameliore';
  var filetHaut = !!opts.filetHaut;
  var cadrePage = !!opts.cadrePage;
  var enteteCentree = !!opts.enteteCentree;
  // Lot 3 : en-tete a bord ondule (Vague marine), colonne coloree pleine hauteur a bord ondule (Colonne a vague),
  // bande verticale du nom (Bandeau vertical).
  // BORD DU BANDEAU au choix (recette `bordBandeauChoix` : Bandeau entier, Duo ovale, Vague marine, et depuis le 2026-10-20 les modeles a colonne quand leur bandeau est la) : 'droit', 'arrondi', 'vallonne' ou 'pointe'. Sans ce choix, rien ne change.
  // « En pointe » et « Vallonne » partagent le meme mecanisme (pseudo-element decoupe par `polyHaut`, classe `tete-vague`) : seule la decoupe change.
  // Depuis le 2026-10-20 : douze formes de plus, toutes sur le meme mecanisme du pseudo-element (`tete-vague`) ; trois familles : DECOUPEES (diagonale, diagonaleInv, coin, demiovale, vague2, creneaux : polygone sur `polyHaut`),
  // DETACHEES (carte, pilule, ruban : le fond ne touche pas les bords de la page) et VIDES (contour, contourRond, filets : un trait de la couleur du CV, le nom passe en couleur foncee comme sans bandeau).
  var bordBandeau = (/^(droit|arrondi|vallonne|pointe|diagonale|diagonaleInv|coin|demiovale|vague2|creneaux|carte|pilule|ruban|rubanCourt|contour|contourRond|filets)$/.test(opts.bordBandeau || '')) ? opts.bordBandeau : '';
  // Epaisseur du bandeau reglee a la main sur l'apercu (poignee ronde, 2026-10-20) : hauteur MINIMALE en px ; 0 = d'office (le contenu fait la hauteur). Sans effet en en-tete libre (la hauteur y est celle du grand apercu).
  var enteteMin = Math.max(0, Math.min(420, parseInt(opts.enteteMin, 10) || 0));
  // TEXTE A DEUX TONS (2026-10-20, cvPdfTexteHors.js) : le texte du bandeau qui sort de la forme prend `texteHors` (couleur du bandeau par defaut). Le gabarit ne fait que DIRE la forme (--clip-bandeau), la couleur
  // (--hors) et si c'est actif (--hors-actif) ; la copie du texte est posee apres le rendu. Sans forme connue (bandeau vide, autre en-tete), rien n'est emis.
  var texteHors = /^(dessous|fonce|gris|perso|aucun)$/.test(opts.texteHors || '') ? opts.texteHors : 'dessous';
  var couleurHors = texteHors === 'fonce' ? '#1f2933' : (texteHors === 'gris' ? '#6b7686' : ((texteHors === 'perso' && /^#[0-9a-fA-F]{6}$/.test(opts.texteHorsPerso || '')) ? opts.texteHorsPerso : 'var(--cv)'));
  // SENS de la forme (2026-10-20, maquette docs/MAQUETTE_SENS_DES_FORMES_2026-10-20.html) : 0 = la forme d'origine, 1 = l'autre sens, 2 = le bord du haut (double vague et creneaux seulement). L'ancienne forme « diagonaleInv » est le sens 1 de « diagonale » :
  // les choix deja enregistres continuent de fonctionner.
  var bandeauSens = Math.max(0, Math.min(2, parseInt(opts.bordBandeauSens, 10) || 0));
  if (bordBandeau === 'diagonaleInv') { bordBandeau = 'diagonale'; bandeauSens = 1; }
  if (!/^(vague2|creneaux|arrondi)$/.test(bordBandeau)) { bandeauSens = Math.min(bandeauSens, 1); }   // arrondi : 0 en bas, 1 en haut, 2 en haut et en bas
  if (/^(carte|pilule|contour|contourRond|filets|droit|vallonne)$/.test(bordBandeau)) { bandeauSens = 0; }
  var bandeauDecoupe = /^(diagonale|diagonaleInv|coin|demiovale|vague2|creneaux)$/.test(bordBandeau);
  var bandeauDetache = /^(carte|pilule|ruban|rubanCourt)$/.test(bordBandeau);
  var bandeauVide = /^(contour|contourRond|filets)$/.test(bordBandeau);
  var enteteVague = bordBandeau ? (bordBandeau === 'vallonne' || bordBandeau === 'pointe' || bandeauDecoupe || bandeauDetache || bandeauVide) : !!opts.enteteVague;
  var nomVert = !!opts.nomVertical;
  // COLONNE DESSINEE pleine hauteur (etape 4.2, 2026-10-21, maquette docs/MAQUETTE_COLONNES_TOUS_MODELES_2026-10-21.html) : tout CV a DEUX colonnes dont une colonne est coloree (fond a gauche ou a droite, effet « fond plein »)
  // a sa colonne dessinee comme sur « Colonne foncee » (les recettes de Colonne foncee et des modeles voisins ecrivent `colonneVague` d'office), ce qui ouvre le bord, les formes et les sens de colonne a TOUS les modeles, Standard et Sobre compris.
  // Hors de ce mecanisme : les structures propres (frise, photo, rectangles, chrono, lateral) et l'effet « titres seulement » (pas de fond plein).
  var colonneAuto = !opts.colonneVague && !effetTitres && ['frise', 'sobre-frise', 'photo', 'sobre-photo', 'rectangles', 'sobre-rectangles', 'sobre-chrono', 'chrono-fonce', 'lateral'].indexOf(gabarit) === -1;
  var colVague = (!!opts.colonneVague || colonneAuto) && deux && (fond === 'gauche' || fond === 'droite');
  var colVagueDroite = colVague && (fond === 'gauche' ? inversees : !inversees);
  var colVagueMm = 0;
  // Largeur du FOND de la colonne : 1,9 mm de moins que la zone reservee a la colonne, pour laisser de l'air entre le fond et le texte de l'autre colonne (retour de Denis, 2026-10-11 : texte colle au fond, 1 px d'air).
  // Tout le reste de la mise en page garde colVagueMm : seule la couleur de fond rentre un peu.
  var colFondRentre = 1.9;
  // « Colonne claire » : sa colonne en CARTE est, depuis l'etape 4.2, la forme « Carte flottante » (reglage `colonneForme`, valeur de depart de la recette) : plus de mecanisme a part, toutes les autres formes sont derriere.
  if (colVague) {
    var largInterieure = 210 - 2 * marge, partGauche = largeurGauche / 100;
    colVagueMm = Math.round((marge + ((fond === 'gauche') ? partGauche * largInterieure : largInterieure * (1 - partGauche) - 4.2) + 4) * 10) / 10;
  }
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var polyHaut = '', polyColG = '', polyColD = '';
  var bandeauAvant = '';   // reglages propres au pseudo-element des formes detachees et vides (position, rayon, trait)
  if (enteteVague && bordBandeau === 'pointe') {
    polyHaut = bandeauSens ? 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 74%, 50% 100%, 0 74%)';
  } else if (enteteVague && bandeauDecoupe) {
    if (bordBandeau === 'diagonale') { polyHaut = bandeauSens ? 'polygon(0 0, 100% 0, 100% 100%, 0 74%)' : 'polygon(0 0, 100% 0, 100% 74%, 0 100%)'; }
    else if (bordBandeau === 'coin') { polyHaut = bandeauSens ? 'polygon(0 0, 100% 0, 100% 74%, 86% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%, 14% 100%, 0 74%)'; }
    else if (bordBandeau === 'demiovale') {
      // Deux grands coins elliptiques en bas (rayon vertical 36 % de la hauteur : le texte du haut ne sort jamais de la forme)
      var po = ['0 0', '100% 0'];
      for (var io = 0; io <= 40; io++) { var xo = 100 - io / 40 * 100, ko = 1 - Math.pow((xo - 50) / 50, 2); po.push(r2(xo) + '% ' + r2(bandeauSens ? 100 - 36 * Math.sqrt(Math.max(0, ko)) : 64 + 36 * Math.sqrt(Math.max(0, ko))) + '%'); }   // sens 1 : creuse vers le haut
      polyHaut = 'polygon(' + po.join(', ') + ')';
    } else if (bordBandeau === 'vague2') {
      var pw;
      if (bandeauSens === 2) {   // bord du HAUT ondule : le haut du bandeau descend un peu sous le haut de la page
        pw = [];
        for (var ih = 0; ih <= 6; ih++) { pw.push(r2(ih * 100 / 6) + '% ' + (ih % 2 ? 3 : 9) + '%'); }
        pw.push('100% 100%'); pw.push('0 100%');
      } else {
        pw = ['0 0', '100% 0', '100% ' + (bandeauSens ? 96 : 82) + '%'];
        for (var iw = 1; iw <= 6; iw++) { pw.push(r2(100 - iw * 100 / 6) + '% ' + ((iw % 2) === (bandeauSens ? 0 : 1) ? 96 : 82) + '%'); }
      }
      polyHaut = 'polygon(' + pw.join(', ') + ')';
    } else {
      var pc;
      if (bandeauSens === 2) {   // « chateau » : creneaux sur le bord du HAUT, le bandeau descend un peu sous le haut de la page
        pc = ['0 100%', '0 9%'];
        for (var ic2 = 0; ic2 < 12; ic2++) { var xc = r2(ic2 * 100 / 12), xd2 = r2((ic2 + 1) * 100 / 12); pc.push(xc + '% ' + (ic2 % 2 ? 3 : 9) + '%'); pc.push(xd2 + '% ' + (ic2 % 2 ? 3 : 9) + '%'); }
        pc.push('100% 100%');
      } else {
        pc = ['0 0', '100% 0', '100% ' + (bandeauSens ? 100 : 80) + '%'];
        for (var ik = 0; ik < 12; ik++) { var xa = r2(100 - ik * 100 / 12), xb = r2(100 - (ik + 1) * 100 / 12), niv = bandeauSens ? (ik % 2 ? 100 : 80) : (ik % 2 ? 80 : 100); pc.push(xa + '% ' + niv + '%'); pc.push(xb + '% ' + niv + '%'); }
      }
      polyHaut = 'polygon(' + pc.join(', ') + ')';
    }
  } else if (enteteVague && bandeauDetache) {
    polyHaut = bordBandeau === 'ruban' ? (bandeauSens ? 'polygon(0 0, 100% 0, 100% 100%, 10% 100%)' : 'polygon(0 0, 100% 0, 90% 100%, 0 100%)')
      : (bordBandeau === 'rubanCourt' ? (bandeauSens ? 'polygon(34% 0, 100% 0, 100% 100%, 44% 100%)' : 'polygon(0 0, 66% 0, 56% 100%, 0 100%)') : 'none');
    if (bordBandeau === 'carte') { bandeauAvant = 'inset: 8px 28px 6px; border-radius: 16px;'; }
    else if (bordBandeau === 'pilule') { bandeauAvant = 'inset: 8px 22px 6px; border-radius: 60px;'; }
  } else if (enteteVague && bandeauVide) {
    polyHaut = 'none';
    bandeauAvant = 'box-sizing: border-box; background: none !important; ' + (bordBandeau === 'filets' ? 'inset: 6px 0 4px; border-top: 5px solid var(--cv); border-bottom: 2px solid var(--cv);' : 'inset: 8px 24px 6px; border: 3px solid var(--cv);' + (bordBandeau === 'contourRond' ? ' border-radius: 16px;' : ''));
  } else if (enteteVague) {
    var pv = ['0 0', '100% 0'];
    for (var iv = 36; iv >= 0; iv--) { pv.push(r2(iv / 36 * 100) + '% calc(100% - ' + r2(16 - 14 * Math.sin(iv / 36 * Math.PI * 6)) + 'px)'); }   // creux fixes (30 px au plus, sous les 34 px de marge) : en % de la hauteur, un grand en-tête montait sur son texte
    polyHaut = 'polygon(' + pv.join(', ') + ')';
  }
  if (colVague) {
    var pg = ['0 0'], pd = ['100% 0'];
    for (var ic = 0; ic <= 60; ic++) {
      // Bord droit (modeles Colonne foncee / claire) : meme colonne pleine hauteur que « Colonne a vague », sans l'ondulation.
      var dx = opts.colonneBordDroit ? 0 : r2(1.5 - 1.5 * Math.sin(ic / 60 * Math.PI * 6));
      pg.push('calc(100% - ' + dx + 'mm) ' + r2(ic / 60 * 100) + '%');
      pd.push(dx + 'mm ' + r2(ic / 60 * 100) + '%');
    }
    pg.push('0 100%'); pd.push('100% 100%');
    polyColG = 'polygon(' + pg.join(', ') + ')'; polyColD = 'polygon(' + pd.join(', ') + ')';
  }
  var clipTexte = '';
  if (bordBandeau && !bandeauVide) {
    if (bordBandeau === 'droit') { clipTexte = 'inset(0)'; }
    else if (bordBandeau === 'arrondi') { clipTexte = 'inset(0 round ' + (bandeauSens === 2 ? '26px' : (bandeauSens === 1 ? '26px 26px 0 0' : '0 0 26px 26px')) + ')'; }
    else if (bordBandeau === 'carte') { clipTexte = 'inset(8px 28px 6px round 16px)'; }
    else if (bordBandeau === 'pilule') { clipTexte = 'inset(8px 22px 6px round 60px)'; }
    else if (polyHaut && polyHaut !== 'none') { clipTexte = polyHaut; }
  }
  var competencesEncadrees = !!opts.blocsCompetencesEncadres;
  function encadre(html) { return (competencesEncadrees && html) ? '<div class="bloc-encadre">' + html + '</div>' : html; }
  // Petits reglages de titres (plan 2026-10-07, exemples 1, 6, 14, 17) : « Filet prolonge » (un filet fin continue le titre jusqu'au bout de la ligne) et « Souligne court »
  // (une courte barre sous le titre). Choix de la personne (styleTitres = 'filet' ou 'court'), jamais d'office ; sans lui le titre est inchange. Un VRAI element (pas un
  // pseudo-element) que l'export Word lit comme un petit rectangle ; ignore par les constructions propres (Frise, Photo, Rectangles).
  var titresFilet = ((opts.styleTitres === 'filet' || opts.styleTitres === 'court') && ['frise', 'sobre-frise', 'photo', 'sobre-photo', 'rectangles', 'sobre-rectangles'].indexOf(gabarit) === -1) ? opts.styleTitres : '';
  function titreH2(texte, cle) {
    var h2 = _pdfMqTitreH2(texte, cle, titresPastille ? (_PDF_MQ_ICONES_RUBRIQUES[texte] || '') : '');
    return titresFilet ? h2.replace(/<\/h2>$/, '<span class="filet-' + titresFilet + '"></span></h2>') : h2;
  }
  var competencesCles = (opts.competencesCles || []).map(function (c) { return (typeof c === 'string') ? c : ((c && c.competence) || ''); }).filter(Boolean);
  var bandeauCles = !!opts.bandeauCompetencesCles && competencesCles.length > 0;
  // TACHE (Denis, 2026-09-25, tranche 4 « plein ecran de la maquette ») : competences retirees, reglages d'une
  // rubrique, en-tete libre, textes corriges. Voir cvPdfPleinEcranMaquette.js (cote parent) et _pdfMq* (panneau).
  var retirees = opts.competencesRetirees || [];
  var stylesRub = opts.reglagesRubriques || {};
  var ent = opts.enteteLibre || {};
  var enteteLibre = !!(ent.libre || ent.modif);
  var metierDansColonne = false;   // en-tete libre, colonne coloree a droite : le titre du CV est dans la colonne (voir plus bas)
  var enteteEmpile = enteteLibre && ent.disp === '5';   // disposition « empilee » : ses regles de style ne sont emises que dans ce cas (les autres CV restent strictement identiques)
  var textesEdites = opts.textesEdites || {};
  var pleineHauteur = !!opts.fondColonnePleineHauteur;
  var eviterTitreSeul = !(composition && composition.controleVeuvesOrphelines === false);
  var experiencesAmeliorees = opts.formatExperiences === 'ameliore';
  var fondPuces = opts.couleurFondCompetences && opts.couleurFondCompetences !== '#e9e9e9' ? opts.couleurFondCompetences : '';
  var textePuces = opts.couleurTextePuces && opts.couleurTextePuces !== '#1b1b1b' ? opts.couleurTextePuces : '';
  var couleur = opts.couleurDebut || '#2f6690';
  var couleurFinModele = (opts.creatifVariante && !/^mq/.test(opts.creatifVariante) && opts.creatifVariante !== 'frise' && /^#[0-9a-fA-F]{6}$/.test(opts.couleurFin || '')) ? opts.couleurFin : '';
  var police = _PDF_POLICES[opts.police] || _PDF_POLICES.arial || _PDF_POLICES.segoe;
  var echelleAuto = (composition && composition.taillePoliceCorps) ? (composition.taillePoliceCorps / 11) : 1;
  var tailleTexte = 12.5 * (opts.echelleContenu || 1) * echelleAuto;
  // Echelle automatique du moteur, exposee pour que le curseur de taille du panneau affiche la taille REELLE du texte.
  if (typeof window !== 'undefined') { window._pdfMqEchelleAuto = echelleAuto; }
  // L'en-tete (nom, metier, coordonnees, accroche) suit la taille du texte choisie par la personne, dans la meme proportion, sauf
  // si elle demande de le garder a taille fixe (opts.enteteTailleFixe).
  // enteteBoost (2026-10-07) : agrandissement de l'en-tete pilote par le calcul « Mise en page » (1 = taille d'origine, absent des anciens dossiers).
  var kh = opts.enteteTailleFixe ? 1 : (opts.echelleContenu || 1) * (opts.enteteBoost || 1);
  var tailleTitres = (typeof opts.tailleTitres === 'number') ? opts.tailleTitres : 13;
  var interligne = 1.38 * ((composition && composition.interligneCorps) || 1);
  var serre = esp < 0.95;
  var justifie = !!(composition && composition.alignementCorps === 'justifie');
  var lieuStyle = opts.styleLieu || 'italique';
  var afficherLieu = opts.afficherLieu !== false;
  // Position des dates des experiences : le choix de la personne, sinon le placement d'origine du modele (colonne de dates : « avant » ;
  // frise de la maquette : « sous »). Meme regle pour tous les modeles (decision de Denis, 2026-09-26).
  var positionDates = opts.positionDatesChoisie ? (opts.positionDates || 'droite')
    : ((gabarit === 'photo' || gabarit === 'sobre-photo' || gabarit === 'rectangles' || gabarit === 'sobre-rectangles' || gabarit === 'sobre-chrono' || gabarit === 'chrono-fonce') ? 'avant' : (gabarit === 'frise' ? 'sous' : 'droite'));
  // Retour Denis 2026-09-30 : position des dates des formations et de l'experience personnelle (par defaut, celle des experiences).
  // Par defaut (case « dates a la meme place dans toutes les rubriques » cochee), les formations et l'experience personnelle prennent la position EFFECTIVE
  // des experiences, y compris celle d'origine du modele (retour Denis 2026-09-30 : les dates des formations n'etaient pas du tout placees comme
  // celles des experiences tant que la personne n'avait rien choisi). Decochee sans position propre : placement d'origine du modele.
  // « Juste apres le titre » (reglage Dates) n'existe pas dans les modeles a disposition propre (photo, rectangles, frise) : ils gardent leur placement.
  var gabaritDatesPropre = ['photo', 'sobre-photo', 'rectangles', 'sobre-rectangles', 'sobre-chrono', 'chrono-fonce', 'frise', 'sobre-frise'].indexOf(gabarit) !== -1;
  if (positionDates === 'apres' && gabaritDatesPropre) { positionDates = 'droite'; }
  // Adaptation des dates (decision de Denis, 2026-10-04) : une rubrique placee avec une autre sur la MEME ligne (Formations et Certifications cote a cote, Logiciels a droite des
  // Formations, lignes composees dans l'ordre personnalise) ecrit sa date juste apres le titre, entre parentheses, pour tenir sur sa moitie de ligne. Un choix fait a la main
  // dans la boite « Dates » de la rubrique (suit = faux) reste prioritaire ; case « Adapter les dates... » decochee = rien n'est adapte.
  if (opts.adapterDatesCote !== false && !gabaritDatesPropre) {
    var surLigne = {};
    if (opts.formCertifsCoteACote) { surLigne.form = true; surLigne.cert = true; }
    if (opts.logicielsAcoteFormations === true) { surLigne.form = true; }
    if (perso && Array.isArray(opts.lignesUneColonne)) {
      var cleDate = { exp: 'exp', form: 'form', certifs: 'cert', perso: 'perso' };
      opts.lignesUneColonne.forEach(function (l) {
        var ks = (l || []).slice(0, 3);
        if (ks.length > 1) { ks.forEach(function (k) { if (cleDate[k]) { surLigne[cleDate[k]] = true; } }); }
      });
    }
    var copieDates = Object.assign({}, _pdfDatesParRub);
    Object.keys(surLigne).forEach(function (r) {
      var cur = copieDates[r];
      if (cur && cur.suit === false) { return; }
      // la suggestion « dates juste apres le titre » (datesApresTitre) garde son ecriture d'origine (« ..., 2026 ») : pas d'adaptation par-dessus
      if ((r === 'form' && (opts.datesApresTitre || []).indexOf(_PDF_INTITULES.formations) !== -1) || (r === 'cert' && (opts.datesApresTitre || []).indexOf(_PDF_INTITULES.certifications) !== -1)) { return; }
      if (r === 'exp') { if (!opts.positionDatesChoisie) { positionDates = 'apres'; copieDates.exp = { suit: false, pos: '', forme: 'parentheses', mois: !!opts.moisAffiches }; } return; }
      copieDates[r] = { suit: false, pos: 'apres', forme: 'parentheses', mois: !!opts.moisAffiches };
    });
    _pdfDatesParRub = copieDates;
  }
  var posChoisieRub = function (rub) {
    var r = _pdfReglageDatesRub(rub);
    return (r && ['droite', 'sous', 'avant', 'apres'].indexOf(r.pos) !== -1 && !(r.pos === 'apres' && gabaritDatesPropre)) ? r.pos : '';
  };
  var posDefautRubriques = (opts.datesAlignees === false) ? '' : positionDates;
  // Suggestion de mise en page « dates juste après le titre » (retour Denis 2026-10-03) : choix PAR RUBRIQUE (opts.datesApresTitre = ['Formations', 'Certifications']),
  // qui l'emporte sur « Dates alignées » pour ces rubriques seulement ; les autres gardent leur place.
  var datesApres = function (titre) { return (opts.datesApresTitre || []).indexOf(titre) !== -1; };
  var posDatesForm = posChoisieRub('form') || (datesApres(_PDF_INTITULES.formations) ? 'apres' : (['droite', 'sous', 'avant'].indexOf(opts.positionDatesFormations) !== -1) ? opts.positionDatesFormations : posDefautRubriques);
  var posDatesPerso = posChoisieRub('perso') || ((['droite', 'sous', 'avant'].indexOf(opts.positionDatesPerso) !== -1) ? opts.positionDatesPerso : posDefautRubriques);
  // Modele « Chronologique » (Sobre, 2026-10-06) : dates dans la marge a gauche de chaque experience, formation et experience personnelle. Sans cette place,
  // le modele n'aurait plus de sens : la position des dates est donc imposee (« avant », que le CSS met en marge), quel que soit le reglage « Dates ».
  var chrono = (gabarit === 'sobre-chrono' || gabarit === 'chrono-fonce');   // « chrono-fonce » : meme mise en page, version Creatif a colonne foncee
  // Modele Sobre « Editorial » (2026-10-06) : grand nom (en pile quand la colonne est etroite), police a empattement au choix, trait entre les deux colonnes.
  var editoLarge = (gabarit === 'sobre-editorial-large');   // variante B : nom et titre sur toute la largeur
  var edito = (gabarit === 'sobre-editorial' || editoLarge);
  // Modeles Sobre « Cartes » (colonne etroite en cartes pales a etiquette blanche, exemples 13 et 15) et « Grille » (rubriques separees par des filets, exemples 8 et 15 bis), 2026-10-06.
  var cartesCouleurs = (gabarit === 'sobre-cartes-couleurs');   // plan 2026-10-07, E3 (exemples 15 et 5)
  var cartes = (gabarit === 'sobre-cartes' || cartesCouleurs);
  var grille = (gabarit === 'sobre-grille');
  // Modele Sobre « Technique » (plan 2026-10-07, E2 ; exemples 9, 1, 7, 10 : developpeur, ingenieur, consultant) : une page dense, titres en barres pleines, filets entre les experiences, competences en badges a contour.
  var technique = (gabarit === 'sobre-technique');
  // Variete (plan docs/PLAN_VARIETE_MODELES_CV_2026-10-11.md, paire 2) : « Epure » devient vraiment epure : aucun filet sous les titres, titres en petites capitales tres espacees et grises, nom fin et plus grand, plus d'air entre les rubriques.
  var epure = (gabarit === 'sobre-epure');
  // Les certifications (colonne etroite) gardent leurs dates a droite : une date « avant » y serait collee au titre dans Word.
  if (chrono) { positionDates = 'avant'; posDatesForm = 'avant'; posDatesPerso = 'avant'; posDefautRubriques = 'droite'; }
  var styleParties = {
    poste: { souligne: !!opts.soulignerPoste, italique: !!opts.italiquePoste },
    dates: { souligne: !!opts.soulignerDates, italique: !!opts.italiqueDates },
    entreprise: { souligne: !!opts.soulignerEntreprise, italique: !!opts.italiqueEntreprise }
  };
  var styleMissions = opts.styleProfessionnel === 'condense' ? 'condense' : 'epure';
  // TACHE (chantier "style des missions etendu", 2026-09-29, DECISION DE DENIS) : chaque rubrique a missions a SON propre
  // reglage epure / condense (experiences, experience personnelle, formations) -- avant, l'experience personnelle suivait
  // en silence celui des experiences et les formations n'avaient que la liste, sans choix.
  var styleMissionsPerso = opts.stylePersonnel === 'condense' ? 'condense' : 'epure';
  var styleMissionsFormations = opts.styleFormations === 'condense' ? 'condense' : 'epure';
  // Signe entre les missions condensees (DECISION DE DENIS 2026-09-29 : 6 signes, un seul choix pour les 3 rubriques). Seul le
  // point-virgule garde un point final ; les autres signes terminent la liste sans point.
  var _SIGNES_MISSIONS = { pointvirgule: ' ; ', pointmedian: ' \u00b7 ', rond: ' \u25cf ', carre: ' \u25a0 ', losange: ' \u25c6 ', barre: ' | ' };
  var signeMissions = _SIGNES_MISSIONS[opts.separateurMissions] ? opts.separateurMissions : 'pointvirgule';
  // Forme des puces (retour Denis 2026-10-02) : UN seul choix pour toutes les listes a puces du CV (missions epurees des experiences, des formations, de l'experience
  // personnelle, listes de competences). Valeurs natives (rond = disque, carre = carre) ou signe ecrit ; le Word lit la meme valeur (wordExtracteur.js). Les modeles qui
  // dessinent leurs propres puces (Rectangles, Photo) gardent les leurs.
  var _FORMES_PUCES = { carre: 'square', triangle: '"\u25B8 "', losange: '"\u25C6 "', tiret: '"\u2013 "', creux: 'circle' };
  // Forme de puce rubrique par rubrique (retour Denis 2026-10-03, case « Mêmes puces partout » décochée) : opts.formesPuces = { exp, form, perso, comp } ; sans lui, UNE forme pour tout le CV (opts.formePuce).
  // Le Word lit le list-style-type de chaque ligne : il reprend donc ces formes sans rien de plus.
  var _formesRub = (opts.formesPuces && typeof opts.formesPuces === 'object') ? opts.formesPuces : null;
  var _SELECTEURS_PUCES = { exp: [_PDF_INTITULES.experience], form: [_PDF_INTITULES.formations], perso: [_PDF_INTITULES.experiencePerso], comp: [_PDF_INTITULES.competencesPro, _PDF_INTITULES.competencesComp, _PDF_INTITULES.competencesEnAction] };
  function _formePuceRub(k) { return (_formesRub && _formesRub[k]) ? _formesRub[k] : opts.formePuce; }
  var cssPuces = '';
  if (_formesRub) {
    var _CSS_PUCE_RUB = { rond: 'disc', carre: _FORMES_PUCES.carre, triangle: _FORMES_PUCES.triangle, losange: _FORMES_PUCES.losange, tiret: _FORMES_PUCES.tiret };
    Object.keys(_SELECTEURS_PUCES).forEach(function (k) {
      var v = _CSS_PUCE_RUB[_formesRub[k]];
      if (!v) { return; }
      cssPuces += '  ' + _SELECTEURS_PUCES[k].map(function (n) { return '.cv .rub-sec[data-rub="' + n + '"] ul'; }).join(', ') + ' { list-style-type: ' + v + '; }';
      if (k === 'comp') { cssPuces += '  .cv .themes-2col ul { list-style-type: ' + v + '; }'; }
    });
  } else if (_FORMES_PUCES[opts.formePuce]) {
    cssPuces = '  .cv ul { list-style-type: ' + _FORMES_PUCES[opts.formePuce] + '; }  .cv .themes-2col ul { list-style-type: ' + _FORMES_PUCES[opts.formePuce] + '; }';
  }
  function missionsALaSuite(segments) { return segments.map(function (s) { return s.texte; }).join(_SIGNES_MISSIONS[signeMissions]) + (signeMissions === 'pointvirgule' ? '.' : ''); }
  // Style d'ecriture COMMUN (retour Denis 2026-10-02, option « Meme style d'ecriture dans toutes les rubriques », Organisation du CV) : coche, les formations et l'experience personnelle
  // s'ecrivent comme les experiences professionnelles (la reference) : style des missions, titre (gras / italique / souligne du poste) et style du lieu. Seul un choix EXPLICITE
  // (opts.styleCommun === true) change le rendu : sans choix, ou decoche, chaque rubrique garde ses propres reglages (rendu d'avant).
  var styleCommun = opts.styleCommun === true;
  if (styleCommun) { styleMissionsPerso = styleMissions; styleMissionsFormations = styleMissions; }
  var titreFormation = styleCommun ? { italique: !!opts.italiquePoste, souligne: !!opts.soulignerPoste } : (opts.styleTitreFormation || {});
  var espForm = (typeof opts.espacementFormations === 'number') ? opts.espacementFormations : 4;
  if (serre) { espForm = Math.min(espForm, 3); }
  // Style commun des blocs « formation » : espace du reglage ; a 0 le texte est aussi resserre (interligne) pour que la difference se voie.
  var espFormStyle = 'margin-bottom:' + espForm + 'px' + (espForm <= 0 ? ';line-height:1.15' : '');
  // Choix de la personne : informations d'une formation (annee, diplome, centre, lieu) sur UNE ligne ou en dessous ; sinon celui du modele.
  var formLigne = (opts.formationsLigne === 'ligne' || opts.formationsLigne === 'dessous') ? opts.formationsLigne : '';

  // ---------- contenu ----------
  var nomComplet = [identite.prenom, (identite.nom || '').toUpperCase()].filter(Boolean).join(' ');
  var metier = objetCV.objectifProfessionnel || '';
  var accroche = opts.sansAccroche ? '' : ((objetCV.profil && (objetCV.profil.profilIA || objetCV.profil.profilUtilisateur)) || '');
  // Listes de competences : par defaut celles decidees par l'assistant (ordre de pertinence). « − n + » garde les n premieres
  // (ou en ajoute, prises dans le reservoir complet du dossier) ; « Choisir » = la personne coche elle-meme (choix personnel).
  function versTextes(liste) { return (liste || []).map(function (c) { return (typeof c === 'string') ? c : ((c && c.competence) || ''); }).filter(Boolean); }
  function cleTexte(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  // Ordre choisi par la personne (retour Denis 2026-10-03, fleches « monter / descendre » des listes de competences) : opts.ordreMotsCles = { pro: [textes], comp: [textes] }.
  // Une competence absente de cette liste garde sa place d'origine, apres celles qui y figurent.
  function appliquerOrdreCompetences(l, ordre) {
    if (!ordre || !ordre.length) { return l; }
    return l.map(function (x, k) { var r = ordre.indexOf(x); return { x: x, r: r === -1 ? 100000 + k : r }; }).sort(function (a, b) { return a.r - b.r; }).map(function (o) { return o.x; });
  }
  // Competences ajoutees a la main (carte Competences, « Editer les competences », 2026-10-04) : opts.competencesAjoutees = { pro: [...], comp: [...] }, pour CE CV seulement ;
  // elles s'ajoutent toujours a la suite de la liste (choisie ou automatique), sans doublon, et se retirent comme les autres.
  function avecAjoutees(liste, ajoutees) {
    var l = liste.slice(), deja = l.map(cleTexte);
    (ajoutees || []).forEach(function (x) { if (x && deja.indexOf(cleTexte(x)) === -1) { l.push(x); deja.push(cleTexte(x)); } });
    return l;
  }
  function listeCompetences(auto, reservoir, max, choisies, ordre, ajoutees, attendues) {
    if (choisies) {
      var base = reservoir.slice();
      auto.forEach(function (x) { if (base.indexOf(x) === -1) { base.push(x); } });
      return appliquerOrdreCompetences(avecAjoutees(base.filter(function (x) { return choisies.indexOf(x) !== -1; }), ajoutees), ordre);
    }
    var l = auto.slice();
    if (typeof max === 'number') {
      if (max <= l.length) { l = l.slice(0, max); }
      else {
        var deja = l.map(cleTexte);
        // Une competence attendue (fiche, secteur, assistant) ne comble jamais une place : elle ne s'affiche que cochee (decision Denis 19/12/2026).
        var clesAttendues = (attendues || []).map(cleTexte);
        reservoir.forEach(function (x) { if (l.length < max && deja.indexOf(cleTexte(x)) === -1 && clesAttendues.indexOf(cleTexte(x)) === -1) { l.push(x); deja.push(cleTexte(x)); } });
      }
    }
    return appliquerOrdreCompetences(avecAjoutees(l, ajoutees), ordre);
  }
  var reservoir = opts.reservoirCompetences || {};
  var competencesPro = listeCompetences(versTextes(opts.competencesProfessionnelles || contenu.competences), versTextes(reservoir.pro), opts.competencesProfessionnellesMax, opts.competencesProChoisies, (opts.ordreMotsCles || {}).pro, (opts.competencesAjoutees || {}).pro, versTextes(opts.competencesProAttendues));
  var autoComp = versTextes(opts.competencesComportementales);
  var reservoirComp = versTextes(reservoir.comportementales);
  var competencesComp = listeCompetences(autoComp, reservoirComp, opts.competencesComportementalesMax, opts.competencesCompChoisies, (opts.ordreMotsCles || {}).comp, (opts.competencesAjoutees || {}).comp, versTextes(opts.qualitesAttenduesMetier));
  // Ce qui est reellement affiche + le reservoir complet : lus par la carte « Elements supplementaires » (js/app.js,
  // _mepMajCompetencesMq) pour les compteurs et les listes « Choisir ». (Ecrit seulement dans un navigateur.)
  if (typeof window !== 'undefined' && !opts.__sansEtatPanneau) {
    var reunir = function (auto, res) {
      var pool = res.slice(); var deja = pool.map(cleTexte);
      auto.forEach(function (x) { if (deja.indexOf(cleTexte(x)) === -1) { pool.push(x); deja.push(cleTexte(x)); } });
      return pool;
    };
    window._mepCompetencesAffichees = {
      signature: (typeof _cvSignatureCompetences === 'function') ? _cvSignatureCompetences() : '',
      pro: competencesPro.filter(function (x) { return retirees.indexOf(x) === -1; }),
      comp: competencesComp.filter(function (x) { return retirees.indexOf(x) === -1; }),
      poolPro: avecAjoutees(reunir(versTextes(opts.competencesProfessionnelles || contenu.competences), versTextes(reservoir.pro)), (opts.competencesAjoutees || {}).pro),
      poolComp: avecAjoutees(reunir(versTextes(opts.competencesComportementales), versTextes(reservoir.comportementales)), (opts.competencesAjoutees || {}).comp)
    };
  }
  var photoUrl = (objetCV.photo && objetCV.photo.url) || null;

  // ---------- briques ----------
  // ed(id, texte, rendu) : un texte que la personne peut corriger dans le plein ecran (« Modifier le texte »). Identifiant
  // STABLE (semantique, jamais un compteur) ; la correction n'est reappliquee que si le texte d'origine n'a pas change.
  function ed(id, texte, rendu) {
    var t = (texte === null || texte === undefined) ? '' : String(texte);
    if (!t) { return rendu ? rendu('') : ''; }
    var e = textesEdites[id];
    var affiche = (e && e.t === t) ? e.x : t;
    return '<span data-ed="' + _pdfEscaperHtml(id) + '" data-t="' + _pdfEscaperHtml(t) + '">' + (rendu ? rendu(affiche) : _pdfEscaperHtml(affiche)) + '</span>';
  }
  // Une date ou une periode modifiable sur le CV (« Modifier le texte ») : texte libre pour CE CV, le dossier n'est pas modifie.
  function edDate(id, texte) {
    return texte ? ed(id, texte, function (x) { return _pdfSpanStylePartie(x, styleParties.dates); }) : '';
  }
  // sec(cle, html) : une rubrique (titre + contenu) dont la personne peut regler la taille et l'interligne seule.
  function sec(cle, html) {
    if (!html) { return ''; }
    var st = stylesRub[cle];
    var style = st ? ((st.t && st.t !== 1 ? 'zoom:' + st.t + ';' : '') + (st.il ? 'line-height:' + st.il + ';' : '')) : '';
    // Espace AU-DESSUS de la rubrique (px, retour Denis 2026-10-01) : « Espacer les rubriques » (automatique) et crans a la main. Padding (pas margin) : il s'ajoute
    // au retrait du titre au lieu de fusionner avec lui ; divise par le zoom pour que 12 px restent 12 px sur la page.
    if (st && st.esp > 0) { style += 'padding-top:' + (Math.round(st.esp / (st.t && st.t !== 1 ? st.t : 1) * 10) / 10) + 'px;'; }
    return '<div class="rub-sec" data-rub="' + _pdfEscaperHtml(cle) + '"' + (style ? ' style="' + style + '"' : '') + '>' + html + '</div>';
  }
  // Style propre a une famille de competences (retour Denis 2026-10-02, carte « Competences ») : opts.styleCompetencesFamille.pro / .comp = 'pastille' | 'rect' | 'texte' ;
  // sans choix (« Comme le style general »), le style general de « Mise en page et texte » (variable pill) s'applique, comme avant.
  function pillDe(famille) {
    var f = (opts.styleCompetencesFamille || {})[famille];
    return (f === 'pastille' || f === 'rect' || f === 'texte') ? f : pill;
  }
  function pills(liste, famille) {
    var pillCourant = famille ? pillDe(famille) : pill;
    return liste.filter(function (x) { return retirees.indexOf(x) === -1; }).map(function (x) {
      return '<span class="pill ' + pillCourant + '">' + ed('k:' + x, x) + '<button type="button" class="x" data-ret="' + _pdfEscaperHtml(x) + '" title="Retirer">×</button></span>';
    }).join('');
  }
  // TACHE (P10, retour Denis 2026-09-28) : meme forcage qu'au-dessus (blocThemes)
  // pour "Competences professionnelles" en Mixte -- toujours 2 colonnes, jamais
  // un choix de la personne, en plus du reglage listesDeuxColonnes (qui reste
  // disponible pour les autres modes/rubriques).
  // Deux colonnes qui se remplissent de haut en bas (retour Denis 2026-09-30) : DEUX blocs explicites dans une grille. Des colonnes CSS
  // (column-count) sortaient le texte de sa place dans le Word (l'extracteur ne sait pas lire les fragments de colonnes).
  function pillsEnDeuxColonnes(liste, famille) {
    var vraies = liste.filter(function (x) { return retirees.indexOf(x) === -1; });
    if (vraies.length < 2) { return '<div>' + pills(vraies, famille) + '</div>'; }   // une seule : elle prend toute la largeur
    var moitie = Math.ceil(vraies.length / 2);
    return '<div>' + pills(vraies.slice(0, moitie), famille) + '</div><div>' + pills(vraies.slice(moitie), famille) + '</div>';
  }
  // Disposition des competences (retour Denis 2026-10-02, carte « Competences ») : « suite » (en continu, comme avant), « une » colonne, « deux » colonnes. Le choix explicite de la
  // personne (opts.dispositionCompetences.pro / .comp) prime ; sans choix, rien ne change : les professionnelles gardent leur regle d'avant (2 colonnes si la case 2 colonnes
  // d'un ancien CV est cochee, en Mixte et en style « Texte »), les comportementales restent a la suite.
  var dispoCompChoisie = opts.dispositionCompetences || {};
  function dispositionComp(famille) {
    var d = dispoCompChoisie[famille];
    if (d === 'suite' || d === 'une' || d === 'deux') { return d; }
    if (famille === 'pro') { return (modeMixteB || (opts.listesDeuxColonnes || []).indexOf(_PDF_INTITULES.competencesPro) !== -1 || pillDe('pro') === 'texte') ? 'deux' : 'suite'; }
    return ((opts.listesDeuxColonnes || []).indexOf(_PDF_INTITULES.competencesComp) !== -1) ? 'deux' : 'suite';
  }
  // Signe entre les competences en style « Texte » a la suite (opts.separateurCompetences.pro / .comp) et forme des puces en colonnes (opts.formePuce, un seul choix pour toutes les
  // listes). Variables CSS posees sur le conteneur : sans choix, aucune variable, le rendu d'avant (rond) est inchange.
  var _SIGNES_COMP = { median: ' \u00b7 ', carre: ' \u25a0 ', losange: ' \u25c6 ', barre: ' | ' };
  var _PUCES_TXT = { carre: '\u25aa ', triangle: '\u25b8 ', losange: '\u25c6 ', tiret: '\u2013 ', creux: '◦ ' };
  function pillsSelonDisposition(liste, dispo, nom) {
    var texte = pillDe(nom) === 'texte', explicite = !!dispoCompChoisie[nom];
    var puce = (texte && explicite && _PUCES_TXT[_formePuceRub('comp')]) ? ' style="--puce:\'' + _PUCES_TXT[_formePuceRub('comp')] + '\'"' : '';
    var classePuces = (texte && explicite) ? ' pills-puces' : '';
    if (dispo === 'deux') {
      // 2 colonnes imposees par le style « Texte » seul (aucun choix, ni Mixte, ni ancienne case) : meme balisage qu'avant (classe pills-auto), pour que rien ne change sans choix.
      var imposeeParTexte = nom === 'pro' && texte && !dispoCompChoisie.pro && !modeMixteB && (opts.listesDeuxColonnes || []).indexOf(_PDF_INTITULES.competencesPro) === -1;
      return '<div class="' + (imposeeParTexte ? 'pills-auto' : 'pills-2col') + classePuces + '"' + puce + '>' + pillsEnDeuxColonnes(liste, nom) + '</div>';
    }
    if (dispo === 'une') { return '<div class="pills-1col' + classePuces + '"' + puce + '>' + pills(liste, nom) + '</div>'; }
    var sep = (texte && _SIGNES_COMP[(opts.separateurCompetences || {})[nom]]) ? ' style="--sep:\'' + _SIGNES_COMP[opts.separateurCompetences[nom]] + '\'"' : '';
    return '<div' + (nom === 'pro' && texte && !dispoCompChoisie.pro ? ' class="pills-auto"' : '') + sep + '>' + pills(liste, nom) + '</div>';
  }
  // Mixte : une competence deja ecrite dans « Competences en action » (le bloc est complete par les competences professionnelles quand l'assistant en regroupe moins de 4)
  // n'est pas repetee en pastilles juste au-dessus : meme information deux fois, et de la hauteur perdue (consigne 414).
  function competencesProSansDoublonAction() {
    if (!modeMixteB) { return competencesPro; }
    var dejaEcrites = {};
    groupesAffiches().forEach(function (g) { g.items.forEach(function (it) { dejaEcrites[cleTexte(it.texte)] = true; }); });
    return competencesPro.filter(function (x) { return !dejaEcrites[cleTexte(x)]; });
  }
  function blocPro() {
    var liste = competencesProSansDoublonAction();
    return (!bandeauCles && !modeParCompC && liste.length) ? encadre(sec(_PDF_INTITULES.competencesPro, titreH2(_PDF_INTITULES.competencesPro) + pillsSelonDisposition(liste, dispositionComp('pro'), 'pro'))) : '';
  }
  function blocComp() { return (!bandeauCles && competencesComp.length) ? encadre(sec(_PDF_INTITULES.competencesComp, titreH2(_PDF_INTITULES.competencesComp) + pillsSelonDisposition(competencesComp, dispositionComp('comp'), 'comp'))) : ''; }
  function blocListe(titre, items) {
    if (!items || !items.length) { return ''; }
    var deuxCol = (opts.listesDeuxColonnes || []).indexOf(titre) !== -1;
    var lignes = items.map(function (x, i) { return '<div>' + ed('li:' + titre + ':' + i, x) + '</div>'; });
    // Deux colonnes qui se remplissent de haut en bas (retour Denis 2026-09-30) : DEUX blocs explicites dans une grille, comme pour les competences.
    // Des colonnes CSS (column-count) decalaient la 2e colonne dans le Word (l'extracteur ne sait pas lire les fragments de colonnes).
    var moitieListe = Math.ceil(lignes.length / 2);
    return sec(titre, titreH2(titre) + '<div' + (deuxCol ? ' class="liste-2col"' : '') + '>' +
      (deuxCol ? '<div>' + lignes.slice(0, moitieListe).join('') + '</div><div>' + lignes.slice(moitieListe).join('') + '</div>' : lignes.join('')) + '</div>');
  }
  function blocLogi() { return blocListe(_PDF_INTITULES.logiciels, contenu.logiciels); }
  function libellesLangues() {
    return (contenu.langues || []).map(function (l) { return (l && l.langue) ? (l.langue + (l.niveau ? (/^(notions|langue maternelle|bilingue)/i.test(l.niveau) ? ' - ' : ' - niveau ') + String(l.niveau).replace(/^[A-ZÉ](?=[a-zé])/, function (c) { return c.toLowerCase(); }) : '')) : String(l); });
  }
  function blocLangues() { return blocListe(_PDF_INTITULES.langues, libellesLangues()); }
  // Certifications (retour Denis 2026-10-03) : quand « Dates alignées » est cochée (par défaut), chaque certification est une vraie ligne datée, placée comme celles des
  // formations et des expériences (à droite, sous le titre ou avant). Décochée, ou sans date, ou sans position : le texte d'avant, inchangé.
  function ligneCertifDatee(brut, i) {
    var titreRub = _PDF_INTITULES.certifications;
    var c = (typeof separerCertification === 'function') ? separerCertification(brut) : { intitule: String(brut), organisme: '', lieu: '', date: '' };
    var corps = [c.intitule, [c.organisme, c.lieu].filter(Boolean).join(', ')].filter(Boolean).join(' - ');
    var tEd = ed('li:' + titreRub + ':' + i, corps);
    var rgCert = _pdfReglageDatesRub('cert');
    var dEd = c.date ? ed('lc:' + i, _pdfFormeDate(rgCert ? _pdfAnneeFormationMois(c.date, 'cert') : c.date, 'cert')) : '';
    var missionsC = missionsCertifHtml(brut, i);
    if (!dEd) { return '<div class="item" style="margin-bottom:4px">' + tEd + missionsC + '</div>'; }
    var posCert = posChoisieRub('cert') || (datesApres(titreRub) ? 'apres' : posDefautRubriques) || 'droite';
    var corpsHtml = (posCert === 'apres')
      ? '<div>' + tEd + ', ' + dEd + '</div>'
      : (posCert === 'droite')
      ? '<div class="ligne"><span>' + tEd + '</span><span class="dates">' + dEd + '</span></div>'
      : (posCert === 'sous')
        ? '<div>' + tEd + '</div><div class="meta">' + dEd + '</div>'
        : '<div><span class="dates" style="display:inline-block;min-width:74px">' + dEd + '</span>' + tEd + '</div>';
    return '<div class="item" style="margin-bottom:4px">' + corpsHtml + missionsC + '</div>';
  }
  // Missions d'une certification (lot 2026-10-04) : seulement si la personne ou l'assistant en a ecrit ; une certification sans mission reste une ligne simple.
  function missionsCertifHtml(brut, i) {
    if (!opts.afficherMissionsFormation) { return ''; }
    var entree = (objetCV.certificationsAvecMissions || []).filter(function (e) { return e && e.certification === brut; })[0];
    return (entree && entree.missions) ? missionsHtml(entree.missions, 'cm:' + i) : '';
  }
  function certifsAvecMissions() {
    return (contenu.certificationsBrutes || []).some(function (b, i) { return !!missionsCertifHtml(b, i); });
  }
  function blocCertifs() {
    var brutes = contenu.certificationsBrutes || [];
    var titreRub = _PDF_INTITULES.certifications;
    if (!brutes.length || !(posDefautRubriques || datesApres(titreRub) || posChoisieRub('cert') || certifsAvecMissions()) || (contenu.certifications || []).length !== brutes.length) { return blocListe(titreRub, contenu.certifications); }
    var deuxCol = (opts.listesDeuxColonnes || []).indexOf(titreRub) !== -1;
    var lignes = brutes.map(ligneCertifDatee);
    var moitie = Math.ceil(lignes.length / 2);
    return sec(titreRub, titreH2(titreRub) + '<div' + (deuxCol ? ' class="liste-2col"' : '') + '>' +
      (deuxCol ? '<div>' + lignes.slice(0, moitie).join('') + '</div><div>' + lignes.slice(moitie).join('') + '</div>' : lignes.join('')) + '</div>');
  }
  function blocCentres() { return blocListe(_PDF_INTITULES.loisirs, (contenu.loisirs || []).map(_pdfPremiereMajuscule)); }
  // Informations complementaires : seulement les lignes que la personne a cochees (jamais affichees d'office).
  var infosCompAff = (opts.infosCompAffichees || []).filter(function (x) { return (objetCV.informationsComplementaires || []).indexOf(x) !== -1; });
  // Lot I3 (plan 2026-10-07) : « Presentation » propre a cette rubrique (opts.infosPresentation, choisie dans sa barre du plein ecran) : 'ligne' = les informations a la suite,
  // separees par des points ; 'pastilles' = une pastille par information. Sans choix : la liste d'avant, inchangee (meme appel, meme rendu).
  function blocInfos() {
    var presInfos = opts.infosPresentation;
    if ((presInfos === 'ligne' || presInfos === 'pastilles') && infosCompAff.length) {
      var titreI = _PDF_INTITULES.infos;
      var itemsI = infosCompAff.map(function (x, i) { return ed('li:' + titreI + ':' + i, x); });
      return sec(titreI, titreH2(titreI) + '<div>' + (presInfos === 'ligne' ? itemsI.join('<span class="sep-infos"> \u00b7 </span>')
        : itemsI.map(function (h) { return '<span class="pill pastille">' + h + '</span>'; }).join('')) + '</div>');
    }
    return blocListe(_PDF_INTITULES.infos, infosCompAff);
  }
  function lieuHtml(e) {
    var lieu = afficherLieu ? e.lieu : '';
    return lieu ? ', <span class="lieu lieu-' + lieuStyle + '">' + _pdfEscaperHtml(lieu) + '</span>' : '';
  }
  // TACHE (J4, 2026-09-28, apercu plein ecran "Retirer une rubrique ou une mission") : filtre UNIQUE,
  // fonction PARTAGEE par toutes les sources de missions (experiences, formations, engagements/exp
  // perso -- voir ses appelants plus bas) et par tous les modeles de la galerie (aucune copie
  // separee de cette fonction ailleurs). La cle (prefixe + index D'ORIGINE, jamais renumerotee
  // apres un retrait) est la MEME que celle deja utilisee par "Modifier le texte" (data-ed) --
  // aucune nouvelle convention, juste une nouvelle lecture de cette cle existante.
  // R13 : `dejaAffichees` (facultatif) = phrases deja montrees ailleurs (bloc « Competences en action » du mode Mixte) ; une mission
  // identique ou quasi identique n'est pas repetee. Le filtre passe APRES la numerotation : les cles « retirer une mission »
  // gardent leur index d'origine.
  function missionsHtml(texteMissions, prefixe, dejaAffichees) {
    var missionsRetireesMain = opts.missionsRetirees || [];
    var segments = _pdfDecouperMissions(texteMissions).map(_pdfSansPonctuationFinale).filter(Boolean)
      .map(function (m, k) { return { texte: m, cle: prefixe + ':' + k }; })
      .filter(function (s) { return missionsRetireesMain.indexOf(s.cle) === -1; })
      .filter(function (s) {
        return !(dejaAffichees && dejaAffichees.length && typeof _cvMissionsSimilaires === 'function' &&
          dejaAffichees.some(function (t) { return _cvMissionsSimilaires(s.texte, t); }));
      });
    if (!segments.length) { return ''; }
    segments = _pdfOrdonnerMissionsMien(segments, prefixe, opts);
    var styleRubrique = /^em:/.test(prefixe) ? styleMissionsPerso : styleMissions;
    if (styleRubrique === 'condense') { return '<div class="meta" style="margin-top:2px">' + ed(prefixe + ':c', missionsALaSuite(segments)) + '</div>'; }
    return '<ul>' + segments.map(function (s) { return '<li>' + ed(s.cle, s.texte + '.') + '</li>'; }).join('') + '</ul>';
  }
  // TACHE (J4, 2026-09-28) : les missions d'une formation avaient leur PROPRE implementation (4 copies
  // identiques dans ce fichier, une par modele de galerie) plutot que de passer par missionsHtml() --
  // regroupees ici en une seule fonction PARTAGEE (une seule source de verite, filtre "retirer une
  // mission" applique une seule fois pour tous les modeles au lieu de 4 fois separement).
  function missionsFormationHtml(f, fi) {
    if (!opts.afficherMissionsFormation || !f.missions) { return ''; }
    var missionsRetireesMain = opts.missionsRetirees || [];
    var segments = _pdfDecouperMissions(f.missions).map(_pdfSansPonctuationFinale).filter(Boolean)
      .map(function (m, k) { return { texte: m, cle: 'fm:' + fi + ':' + k }; })
      .filter(function (s) { return missionsRetireesMain.indexOf(s.cle) === -1; });
    if (!segments.length) { return ''; }
    segments = _pdfOrdonnerMissionsMien(segments, 'fm:' + fi, opts);
    if (styleMissionsFormations === 'condense') { return '<div class="meta" style="margin-top:2px">' + ed('fm:' + fi + ':c', missionsALaSuite(segments)) + '</div>'; }
    return '<ul>' + segments.map(function (s) { return '<li>' + ed(s.cle, s.texte + '.') + '</li>'; }).join('') + '</ul>';
  }
  var ctl = '<span class="ctl-exp"><button type="button" data-mv="-1" title="Monter">▲</button><button type="button" data-mv="1" title="Descendre">▼</button></span>';
  // Retour Denis 2026-09-30 : fleches ▲ ▼ des formations (visibles seulement en mode « Deplacer » du plein ecran), avec la cle de la formation.
  function attrFormation(f) { return ' data-form="' + _pdfEscaperHtml(String((f && f.__cleForm !== undefined) ? f.__cleForm : _pdfCleFormation(f))) + '"'; }
  // Modele « Chronologique » : chaque experience / formation / experience personnelle est UNE ligne a deux cellules (dates dans la marge | contenu).
  // Une grille (comme .ph-item du modele « Photo ») plutot qu'une date flottante : l'export Word lit la geometrie et en fait un tableau.
  function itemChrono(attrs, ctlHtml, datesHtml, corpsHtml) {
    return '<div class="item item-chrono"' + attrs + '><div class="cdates">' + datesHtml + '</div><div class="ccorps">' + ctlHtml + corpsHtml + '</div></div>';
  }
  function enteteExpChrono(e, index) {
    var periode = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
    var dates = edDate('da:' + index, periode);
    var entreprise = ed('en:' + index, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); });
    var poste = ed('po:' + index, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); });
    // le lieu descend dans la marge, sous les dates, si la personne le demande
    var lieuMarge = (opts.lieuDansMarge && afficherLieu && e.lieu) ? '<span class="lieu-marge">' + _pdfEscaperHtml(e.lieu) + '</span>' : '';
    var entLieu = entreprise + (lieuMarge ? '' : lieuHtml(e));
    if (!entreprise) { entLieu = entLieu.replace(/^, /, ''); }
    // duree en italique : seulement si les DEUX dates ont un mois (jamais deduite d'une annee seule, ni d'un poste « en cours »)
    var dureeTxt = (opts.afficherDuree !== false && typeof dureeEntreDates === 'function') ? dureeEntreDates(e.dateDebut, e.dateFin) : '';
    return { dates: (dates || '') + lieuMarge,
      corps: '<div><b class="gras">' + poste + '</b>' + (entLieu ? ' - ' + entLieu : '') + '</div>' + (dureeTxt ? '<div class="duree-exp">' + dureeTxt + '</div>' : '') };
  }
  function enteteExp(e, index) {
    var periode = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
    var dates = edDate('da:' + index, periode);
    var entreprise = ed('en:' + index, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); });
    var poste = ed('po:' + index, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); });
    var entLieu = entreprise + lieuHtml(e);
    // Sans entreprise (ex. experience personnelle remontee en professionnel, R8-3) : pas de virgule orpheline devant le lieu.
    if (!entreprise) { entLieu = entLieu.replace(/^, /, ''); }
    if (positionDates === 'apres') {
      if (experiencesAmeliorees) {
        return '<div class="ligne"><span><b class="gras">' + poste + '</b>' + (dates ? ' <span class="dates">' + dates + '</span>' : '') + '</span></div>' +
          (entLieu ? '<div class="ent-ameliore">' + entLieu.replace(/^, /, '') + '</div>' : '');
      }
      return '<div><b class="gras">' + poste + '</b>' + (dates ? ' <span class="dates">' + dates + '</span>' : '') + (entLieu ? ' - ' + entLieu : '') + '</div>';
    }
    if (experiencesAmeliorees) {
      if (positionDates === 'avant') {
        return '<div class="ligne"><span>' + (dates ? '<span class="dates" style="margin-right:10px">' + dates + '</span>' : '') + '<b class="gras">' + poste + '</b></span></div>' +
          (entLieu ? '<div class="ent-ameliore">' + entLieu.replace(/^, /, '') + '</div>' : '');
      }
      if (positionDates === 'sous') {
        var lieuEnt = entLieu ? entLieu.replace(/^, /, '') : '';
        return '<div class="ligne"><span><b class="gras">' + poste + '</b></span></div>' +
          ((lieuEnt || dates) ? '<div class="ent-ameliore">' + lieuEnt + (dates ? ((lieuEnt ? ' : ' : '') + '<span class="dates-sous">' + dates + '</span>') : '') + '</div>' : '');
      }
      return '<div class="ligne"><span><b class="gras">' + poste + '</b></span>' + (dates ? '<span class="dates">' + dates + '</span>' : '') + '</div>' +
        (entLieu ? '<div class="ent-ameliore">' + entLieu.replace(/^, /, '') + '</div>' : '');
    }
    if (positionDates === 'droite') {
      return '<div class="ligne"><span><b class="gras">' + poste + '</b>' + (entLieu ? ' - ' + entLieu : '') + '</span>' + (dates ? '<span class="dates">' + dates + '</span>' : '') + '</div>';
    }
    if (positionDates === 'sous') {
      return '<div><b class="gras">' + poste + '</b></div>' + ((entLieu || dates) ? '<div class="meta">' + entLieu + (dates ? ' : ' + dates : '') + '</div>' : '');
    }
    return '<div>' + (dates ? '<span class="dates" style="display:inline-block;min-width:74px">' + dates + '</span>' : '') + '<b class="gras">' + poste + '</b>' + (entLieu ? ' - ' + entLieu : '') + '</div>';
  }
  // « Par competences » (C) / « Mixte » (B) : un bloc « Competences en action » (competences regroupees par theme, avec, si la
  // personne le demande, l'experience qui les illustre) puis « Parcours professionnel » (historique : poste, entreprise, lieu,
  // dates ; sur une seule ligne en « Par competences »). Les themes viennent du Composeur (contenuRetenu.competencesGroupees) :
  // rien n'est invente ici.
  var groupesCompetences = (composition && composition.contenuRetenu && composition.contenuRetenu.competencesGroupees) || [];
  if (typeof window !== 'undefined' && !opts.__sansEtatPanneau) {
    // Competences professionnelles proposees a l'outil « Relier mes competences a mes experiences » : celles du CV (liste ou themes).
    window._mepCompetencesPourLiens = competencesPro.filter(function (x) { return retirees.indexOf(x) === -1; }).slice();
  }
  if (typeof window !== 'undefined' && !opts.__sansEtatPanneau) {
    window._mepRubriquesTronquees = (composition && composition.rubriquesTronquees) || [];
    window._mepRubriquesMasquees = (objetCV && objetCV.rubriquesMasqueesParAssistant) || [];
    window._mepGroupesCompetences = groupesCompetences.length;
    // Missions de certifications / de formations qui EXISTENT (ecrites par l'assistant ou la personne) : le panneau les signale sous l'aperçu tant que l'option « Afficher les missions
    // des formations et des certifications » est fermee (elle l'est par defaut : tres peu de personnes valorisent leurs certifications, consigne 414).
    window._mepMissionsFormationDispo = {
      certifs: (contenu.certificationsBrutes || []).filter(function (b) {
        var e = (objetCV.certificationsAvecMissions || []).filter(function (x) { return x && x.certification === b; })[0];
        return !!(e && (Array.isArray(e.missions) ? e.missions.length : String(e.missions || '').trim()));
      }).length,
      formations: (contenu.formations || []).filter(function (f) { return f && String(f.missions || '').trim(); }).length,
      affichees: !!opts.afficherMissionsFormation
    };
    window._mepLiensCompetences = groupesCompetences.reduce(function (t, g) {
      return t + (g.items || []).filter(function (it) { return it.illustrePar && it.illustrePar.length; }).length;
    }, 0);
  }
  // « Competences professionnelles » et « Competences en action » ne faisaient plus qu'UN bloc (2026-09-26, point 4 de Denis) :
  // en modes « Par competences » et « Mixte », le bloc regroupe par theme remplacait la liste de gauche. TACHE (retour Denis
  // 2026-09-27, precision suite au chantier "Mode de presentation") : DISTINCTION reintroduite pour Mixte -- "Par competences"
  // (C) reste un remplacement complet (une seule rubrique "Competences professionnelles", jamais de rubrique "Competences en
  // action"), mais "Mixte" (B) garde desormais les 2 : les competences les plus importantes, developpees en missions, sous
  // "Competences en action" (voir blocThemes()), ET les autres (secondaires) en simples pastilles sous "Competences
  // professionnelles" (blocPro(), plus jamais supprime en mode B). Jamais de rubrique qui change de nom selon le mode : ce sont
  // 2 rubriques FIXES qui coexistent en Mixte, "Competences en action" n'existant JAMAIS dans les 2 autres modes.
  // Cases « Afficher les competences professionnelles / comportementales » (decision Denis 2026-09-29) : cochees par defaut ; decochee, la
  // rubrique disparait du CV, recochee elle revient. Sans les professionnelles, les modes « Par competences » et « Mixte » retombent sur
  // l'affichage chronologique : les missions restent dans les experiences, jamais retirees avec la rubrique.
  var proVisible = opts.afficherCompetencesPro !== false;
  var compVisible = opts.afficherCompetencesComportementales !== false;
  var parComp = (opts.modePresentation === 'B' || opts.modePresentation === 'C') && groupesCompetences.length && proVisible;
  var modeParCompC = opts.modePresentation === 'C' && groupesCompetences.length && proVisible;
  var modeMixteB = opts.modePresentation === 'B' && groupesCompetences.length && proVisible;
  // Lu par la carte « Competences » du panneau : en « Par competences », la liste des professionnelles n'agit que si elle recoupe les missions rangees (voir groupesAffiches).
  if (typeof window !== 'undefined' && !opts.__sansEtatPanneau) {
    var _clesProVues = competencesPro.filter(function (x) { return retirees.indexOf(x) === -1; }).map(cleTexte);
    window._mepProSansEffetC = !!(modeParCompC && !groupesCompetences.some(function (g) { return (g.items || []).some(function (it) { return _clesProVues.indexOf(cleTexte(it.texte)) !== -1; }); }));
  }
  // « Par competences » : les missions de « Competences en action » sont ecrites en lignes, sur toute la largeur, au-dessus des experiences (decision Denis 2026-11-16 :
  // des pastilles les faisaient ressembler a des mots-cles et ne laissaient pas de place a l'experience entre parentheses). Le choix « A cote des comportementales »
  // (opts.actionCote vrai) reste possible, toujours en texte. Plus de placement automatique en pastilles.
  if (!proVisible) { competencesPro = []; }
  if (!compVisible) { competencesComp = []; }
  function groupesAffiches() {
    var autorisees = competencesPro.filter(function (x) { return retirees.indexOf(x) === -1; }).map(cleTexte);
    var recoupe = groupesCompetences.some(function (g) { return (g.items || []).some(function (it) { return autorisees.indexOf(cleTexte(it.texte)) !== -1; }); });
    var vues = [];
    // Cles d'edition STABLES (retour Denis 2026-10-02, chantier carte Experiences P3) : fondees sur le TEXTE de la mission, plus sur sa position (« gi:0:1 »).
    // Avec une position, monter ou descendre une mission, ou en retirer une avant elle, decalait ses corrections : elles n'etaient plus reappliquees
    // (ed() ne rend une correction que si le texte d'origine correspond). Une cle d'avant (positionnelle) reste lue si son texte d'origine correspond,
    // sans toucher aux reglages enregistres.
    var clesVues = {};
    function cleStable(prefixe, texte) {
      var base = prefixe + ':' + cleTexte(texte).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
      clesVues[base] = (clesVues[base] || 0) + 1;
      return clesVues[base] > 1 ? base + '~' + clesVues[base] : base;
    }
    // TOUS les groupes et toutes les missions (meme retirees ou ecartees) : la liste de la carte « Experiences » du panneau les montre toutes, cochees ou non.
    var tous = groupesCompetences.map(function (g, gi) {
      var items = (g.items || []).map(function (it, ii) {
        var cle = cleStable('gi', it.texte), ancienne = textesEdites['gi:' + gi + ':' + ii];
        if (!textesEdites[cle] && ancienne && ancienne.t === it.texte) { textesEdites = Object.assign({}, textesEdites); textesEdites[cle] = ancienne; }
        return { texte: it.texte, illustrePar: it.illustrePar, cle: cle, reserve: !!it.reserve, proposition: !!it.proposition, etiquette: it.etiquette || '',
          retiree: retirees.indexOf(it.texte) !== -1 || (!!it.reserve && (opts.reservesChoisies || []).indexOf(it.texte) === -1 && (opts.reservesAuto || []).indexOf(it.texte) === -1),
          ecartee: !!(recoupe && autorisees.indexOf(cleTexte(it.texte)) === -1) };
      });
      var cleTheme = g.theme ? cleStable('th', g.theme) : 'th:' + gi, ancienneTheme = textesEdites['th:' + gi];
      if (g.theme && !textesEdites[cleTheme] && ancienneTheme && ancienneTheme.t === g.theme) { textesEdites = Object.assign({}, textesEdites); textesEdites[cleTheme] = ancienneTheme; }
      return { theme: g.theme, gi: gi, cleTheme: cleTheme, items: items };
    });
    // Ordre choisi par la personne (carte « Experiences », monter / descendre) : opts.ordreCompetences = { themes: [cleTheme...], items: { cleTheme: [cle...] } }.
    // Une mission ou un theme qui n'y figure pas (nouveau) garde sa place d'origine, apres ceux qui y figurent.
    var ordreC = opts.ordreCompetences || {};
    function trier(liste, ordre, cleDe) {
      if (!ordre || !ordre.length) { return liste; }
      return liste.map(function (x, k) { var r = ordre.indexOf(cleDe(x)); return { x: x, r: r === -1 ? 100000 + k : r }; })
        .sort(function (a, b) { return a.r - b.r; }).map(function (o) { return o.x; });
    }
    tous = trier(tous, ordreC.themes, function (g) { return g.cleTheme; });
    tous.forEach(function (g) { g.items = trier(g.items, (ordreC.items || {})[g.cleTheme], function (it) { return it.cle; }); });
    var groupes = tous.map(function (g) {
      var items = g.items.filter(function (it) { return !it.retiree && !it.ecartee; });
      items.forEach(function (it) { vues.push(cleTexte(it.texte)); });
      return { theme: g.theme, gi: g.gi, cleTheme: g.cleTheme, items: items };
    }).filter(function (g) { return g.items.length; });
    // Niveau de detail (retour Denis 2026-10-02), Par competences et Mixte : « Resume » ne garde que les 3 premieres missions de la liste ; en « Automatique » et Par competences,
    // opts.compCoupe missions sont retirees EN BAS de la liste (calcule par le panneau pour que le CV tienne sur une page). « Complet » garde tout ce qui est propose.
    function plafonner(liste, limite, raison) {
      var reste = limite;
      liste.forEach(function (g) { g.items = g.items.filter(function (it) { if (reste > 0) { reste--; return true; } it.coupe = raison; return false; }); });
      return liste.filter(function (g) { return g.items.length; });
    }
    if (opts.niveauDetail === 'resume' && (modeParCompC || modeMixteB)) { groupes = plafonner(groupes, 3, 'resume'); }
    if ((modeParCompC || modeMixteB) && opts.niveauDetail !== 'complet' && opts.compCoupe > 0) {
      var totalAvantCoupe = groupes.reduce(function (t, g) { return t + g.items.length; }, 0);
      groupes = plafonner(groupes, Math.max(1, totalAvantCoupe - opts.compCoupe), 'auto');
    }
    // R13 : en Mixte, sans regroupement de l'assistant (un seul groupe sans nom = les missions elles-memes, repli du Composeur),
    // le bloc « Competences en action » ne garde que les plus utiles (la moitie des missions par defaut, sans maximum depuis le 2026-10-02 ; deja classees par pertinence) ; les autres
    // restent dans les experiences. Sinon le bloc reprendrait toutes les missions et les experiences se videraient.
    if (modeMixteB && groupes.length === 1 && !groupes[0].theme) {
      var missionsDuBloc = groupes[0].items.filter(function (it) { return it.cle.indexOf('gi:') === 0; });
      // Par defaut : la moitie des missions (au moins 2, sans maximum : retour Denis 2026-10-02), pour que les experiences gardent aussi leur contenu.
      var maxAction = (typeof opts.nbCompetencesEnAction === 'number' && opts.nbCompetencesEnAction > 0)
        ? opts.nbCompetencesEnAction : Math.max(2, Math.ceil(missionsDuBloc.length / 2));
      groupes[0].items = missionsDuBloc.slice(0, maxAction)
        .concat(groupes[0].items.filter(function (it) { return it.cle.indexOf('gi:') !== 0; }));
    }
    if (recoupe) {
      // Competences ajoutees par « + » ou « Choisir » qui ne figurent dans aucun theme : rangees a la suite, jamais perdues.
      var extras = competencesPro.filter(function (x) { return retirees.indexOf(x) === -1 && vues.indexOf(cleTexte(x)) === -1; })
        .map(function (x, k) { return { texte: x, illustrePar: [], cle: 'ex:' + k }; });
      if (extras.length) {
        if (groupes.length) { groupes[groupes.length - 1].items = groupes[groupes.length - 1].items.concat(extras); }
        else { groupes.push({ theme: '', gi: 0, items: extras }); }
      }
    }
    // Etat lu par la carte « Experiences » du panneau (zone « Modifier mes competences et leurs missions ») : ce qui est reellement affiche et ce qui ne l'est pas.
    if (typeof window !== 'undefined' && !opts.__sansEtatPanneau) {
      var affichees = {}; groupes.forEach(function (g) { g.items.forEach(function (it) { affichees[it.cle] = true; }); });
      window._mepGroupesCompTous = tous.map(function (g) {
        return { theme: g.theme || '', cleTheme: g.cleTheme, items: g.items.map(function (it) {
          var e = textesEdites[it.cle];
          return { cle: it.cle, texte: it.texte, texteAffiche: (e && e.t === it.texte) ? e.x : it.texte, source: (it.illustrePar || []).join(', '),
            affichee: !!affichees[it.cle], retiree: it.retiree, ecartee: it.ecartee, reserve: !!it.reserve, proposition: !!it.proposition, etiquette: it.etiquette || '', coupe: it.coupe || '' };
        }) };
      });
    }
    return groupes;
  }
  // Missions de « Competences en action » (retour Denis 2026-10-03) : une par ligne ou a la suite avec un signe. Choix propre au bloc (opts.styleMissionsAction), sinon le style des
  // missions des experiences ; le signe est celui des experiences (un seul reglage).
  var styleAction = (opts.styleMissionsAction === 'condense' || opts.styleMissionsAction === 'epure') ? opts.styleMissionsAction : styleMissions;
  function themesHtml() {
    var groupes = groupesAffiches();
    return groupes.map(function (g) {
      // Un seul theme : son nom ferait doublon avec le titre « Competences professionnelles », il n'est pas affiche.
      var etiquette = (groupes.length > 1 && g.theme) ? '<div class="theme">' + ed(g.cleTheme || ('th:' + g.gi), g.theme) + '</div>' : '';
      // « Condensees » (retour Denis 2026-10-02) : le style des missions choisi pour les experiences vaut aussi pour les listes de competences ; les missions
      // se suivent, separees par le signe choisi (comme dans les experiences). Chaque mission reste corrigeable ; on les retire dans la carte Experiences.
      if (styleAction === 'condense') {
        var textes = g.items.map(function (it) {
          var src = (opts.sourceExperience && it.illustrePar && it.illustrePar.length) ? ' <span class="src">(' + it.illustrePar.map(_pdfEscaperHtml).join(', ') + ')</span>' : '';
          return ed(it.cle, it.texte) + src;
        });
        return etiquette + '<div class="meta" style="margin-top:2px">' + textes.join(_pdfEscaperHtml(_SIGNES_MISSIONS[signeMissions])) + (signeMissions === 'pointvirgule' ? '.' : '') + '</div>';
      }
      return etiquette + '<ul>' + g.items.map(function (it) {
        var src = (opts.sourceExperience && it.illustrePar && it.illustrePar.length)
          ? ' <span class="src">(' + it.illustrePar.map(_pdfEscaperHtml).join(', ') + ')</span>' : '';
        return '<li>' + ed(it.cle, it.texte) + src + '<button type="button" class="x" data-ret="' + _pdfEscaperHtml(it.texte) + '" title="Retirer">×</button></li>';
      }).join('') + '</ul>';
    }).join('');
  }
  // TACHE (retour Denis 2026-09-27) : titre distinct selon le mode -- "Competences en action" en Mixte (coexiste avec
  // blocPro(), voir plus haut), "Competences professionnelles" en Par competences (remplace entierement blocPro(), supprime).
  // TACHE (P10, retour Denis 2026-09-28 : "les experiences en mode mixte ont
  // un enorme espace vide... je veux que les competences soient identifiees
  // mais seront toujours sur deux colonnes" -- confirme ensuite : "non c'est
  // pas modifiable, toujours sur 2 colonnes") : en Mixte, "Competences en
  // action" passe TOUJOURS sur 2 colonnes -- jamais un reglage de
  // listesDeuxColonnes (qui reste, lui, un choix de la personne pour les
  // autres rubriques). Classe dediee (themes-2col) plutot que liste-2col,
  // qui attend des <div> (blocListe) et non des <ul>/<li> par theme.
  function blocThemes() {
    // Retour Denis 2026-10-03 : la rubrique des missions rangees par competence s'appelle « Competences en action » en « Par competences » comme en Mixte ;
    // « Competences professionnelles » ne designe plus que les mots-cles (pastilles), qui existent en Chronologique et en Mixte.
    var intitule = (modeMixteB || modeParCompC) ? _PDF_INTITULES.competencesEnAction : _PDF_INTITULES.competencesPro;
    var html = themesHtml();
    // Deux colonnes seulement quand la liste est assez longue pour les remplir (5 lignes ou plus) ; sinon pleine largeur, une ligne
    // par competence (retour Denis 2026-09-29 : le bloc n'occupait que la moitie gauche alors que la place existait).
    var nbLignes = groupesAffiches().reduce(function (t, g) { return t + g.items.length; }, 0);
    return sec(intitule, titreH2(intitule) + ((modeMixteB && nbLignes >= 5) ? '<div class="themes-2col">' + html + '</div>' : html));
  }
  var actionCoteC = !!(modeParCompC && opts.actionCote === true && !deux);
  function blocParCompetences(exps, ligneUnique) {
    // « A cote des comportementales » (retour Denis 2026-10-03) : le bloc est alors place sur la ligne des competences comportementales (voir blocs.comp), pas au-dessus des experiences.
    var themes = actionCoteC ? '' : blocThemes();
    var histo = sec(_PDF_INTITULES.experience, titreH2(_PDF_INTITULES.experience) + exps.map(function (e) {
      var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (objetCV.experiences || []).indexOf(e);
      if (ligneUnique) {
        var per = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
        return '<div class="item" data-exp="' + i + '"><b>' + ed('po:' + i, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); }) + '</b>' + ((e.entreprise || (afficherLieu && e.lieu)) ? ' - ' : '') + ed('en:' + i, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); }) + (e.entreprise ? lieuHtml(e) : lieuHtml(e).replace(/^, /, '')) + (per ? ' : ' + edDate('da:' + i, per) : '') + '</div>';
      }
      if (chrono) { var cx1 = enteteExpChrono(e, i); return itemChrono(' data-exp="' + i + '"', ctl, cx1.dates, cx1.corps); }
      return '<div class="item" data-exp="' + i + '">' + ctl + enteteExp(e, i) + '</div>';
    }).join(''));
    return themes + histo;
  }
  function blocExperiences() {
    var exps = contenu.experiences || [];
    if (!exps.length) { return ''; }
    if (parComp && opts.modePresentation === 'C') { return blocParCompetences(exps, true); }
    var compact = !!(composition && composition.formatEssentiel);
    // Mixte (B) : le bloc des competences regroupees, puis les experiences chronologiques COMPLETES (missions comprises), sauf les
    // phrases deja montrees dans « Competences en action » : jamais deux fois la meme phrase (R13).
    var dejaEnAction = modeMixteB ? groupesAffiches().reduce(function (tous, g) { return tous.concat(g.items.map(function (it) { return it.texte; })); }, []) : null;
    return (parComp ? blocThemes() : '') + sec(_PDF_INTITULES.experience, titreH2(_PDF_INTITULES.experience, _PDF_INTITULES.experience) + exps.map(function (e) {
      var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (objetCV.experiences || []).indexOf(e);
      if (compact) {
        var per = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
        return '<div class="item" data-exp="' + i + '"><b>' + ed('po:' + i, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); }) + '</b>' + ((e.entreprise || (afficherLieu && e.lieu)) ? ' - ' : '') + ed('en:' + i, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); }) + (e.entreprise ? lieuHtml(e) : lieuHtml(e).replace(/^, /, '')) + (per ? ' : ' + edDate('da:' + i, per) : '') + '</div>';
      }
      if (chrono) { var cx2 = enteteExpChrono(e, i); return itemChrono(' data-exp="' + i + '"', ctl, cx2.dates, cx2.corps + missionsHtml(e.missions, 'mi:' + i, dejaEnAction)); }
      return '<div class="item" data-exp="' + i + '">' + ctl + enteteExp(e, i) + missionsHtml(e.missions, 'mi:' + i, dejaEnAction) + '</div>';
    }).join(''));
  }
  function styleTitreFormation(item) {
    // Titre des formations en gras par defaut, comme le poste des experiences et le titre de l'experience personnelle (retour Denis 2026-09-30 :
    // meme affichage dans les trois rubriques) ; la personne peut toujours le retirer (G). Une CERTIFICATION (une seule ligne, sans diplome ni
    // detail) reste en poids normal : quatre lignes entierement en gras faisaient un bloc lourd (retour Denis 2026-09-30) ; en gras seulement si la
    // personne l'a demande expressement.
    var estCertif = !!(item && item.__certifOriginale);
    var gras = estCertif ? (titreFormation.gras === true) : (titreFormation.gras !== false);
    return 'font-weight:' + (gras ? '700' : '400') + ';font-style:' + (titreFormation.italique ? 'italic' : 'normal') + ';text-decoration:' + (titreFormation.souligne ? 'underline' : 'none') + ';';
  }
  function blocForm() {
    var lst = contenu.formations || [];
    if (!lst.length) { return ''; }
    return blocFormSeules(lst);
  }
  // Style du lieu des formations (style commun seulement) : le lieu d'une formation suit « Style du lieu » des experiences (normal / italique / gris). Le texte reste modifiable d'un bloc
  // (« Modifier le texte ») : seul l'affichage entoure la partie « lieu » de sa mise en forme.
  function renduLieuFormation(f) {
    var aff = opts.formationAffiche || {};
    var lieu = (aff.lieu !== false) ? String(f.lieu || '') : '';
    if (!styleCommun || !lieu || lieuStyle === 'normal') { return undefined; }
    var lieuEchappe = _pdfEscaperHtml(lieu);
    return function (x) {
      var h = _pdfEscaperHtml(x), i = h.lastIndexOf(lieuEchappe);
      return (i === -1) ? h : h.slice(0, i) + '<span class="lieu lieu-' + lieuStyle + '">' + lieuEchappe + '</span>' + h.slice(i + lieuEchappe.length);
    };
  }
  function blocFormSeules(lst) {
    return sec(_PDF_INTITULES.formations, titreH2(_PDF_INTITULES.formations) + lst.map(function (f, fiPos) {
      var fi = _pdfIdxFormation(f, fiPos);
      var diplome = _pdfTexteDiplome(f);
      var detailsFormation = _pdfFormationDetails(f, opts.formationAffiche);
      var resteTexte = [detailsFormation.endroit, detailsFormation.annee].filter(Boolean).join(' - ');
      var missions = missionsFormationHtml(f, fi);
      if (posDatesForm) {
        var dAnnee = detailsFormation.annee ? ed('fa:' + fi, detailsFormation.annee) : '';
        var endroitF = detailsFormation.endroit ? ed('fr:' + fi, detailsFormation.endroit, renduLieuFormation(f)) : '';
        var titreF = '<span style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + '</span>';
        var enLigneF = (endroitF && formLigne !== 'dessous') ? ' - ' + endroitF : '';
        var dessousF = (endroitF && formLigne === 'dessous');
        if (chrono) { return itemChrono(attrFormation(f) + ' style="' + espFormStyle + '"', ctl, dAnnee, '<div>' + titreF + enLigneF + '</div>' + (dessousF ? '<div class="meta">' + endroitF + '</div>' : '') + missions); }
        var corpsF = (posDatesForm === 'apres')
          ? '<div>' + titreF + enLigneF + (dAnnee ? ', ' + dAnnee : '') + '</div>' + (dessousF ? '<div class="meta">' + endroitF + '</div>' : '')
          : (posDatesForm === 'droite')
          ? '<div class="ligne"><span>' + titreF + enLigneF + '</span>' + (dAnnee ? '<span class="dates">' + dAnnee + '</span>' : '') + '</div>' + (dessousF ? '<div class="meta">' + endroitF + '</div>' : '')
          : (posDatesForm === 'sous')
            ? '<div>' + titreF + enLigneF + '</div>' + ((dAnnee || dessousF) ? '<div class="meta">' + (dessousF ? endroitF + (dAnnee ? ' : ' : '') : '') + dAnnee + '</div>' : '')
            : '<div>' + (dAnnee ? '<span class="dates" style="display:inline-block;min-width:74px">' + dAnnee + '</span>' : '') + titreF + enLigneF + '</div>' + (dessousF ? '<div class="meta">' + endroitF + '</div>' : '');
        return '<div class="item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + corpsF + missions + '</div>';
      }
      return '<div class="item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + '<div><span style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + '</span>' + ((resteTexte && formLigne !== 'dessous') ? ' - ' + ed('fr:' + fi, resteTexte, renduLieuFormation(f)) : '') + '</div>' + ((resteTexte && formLigne === 'dessous') ? '<div class="meta">' + ed('fr:' + fi, resteTexte, renduLieuFormation(f)) + '</div>' : '') + missions + '</div>';
    }).join(''));
  }
  // TACHE (retour Denis 2026-09-28, point 12, chantier "Citer / Developper") : "Citer seulement"
  // -- une simple enumeration des titres, sur une ligne, jamais les missions -- au lieu du bloc
  // habituel titre+missions par entree. Meme rubrique, meme titre de section, seul le contenu
  // change. "Developper" (par defaut, zero regression) garde le comportement exact d'avant.
  // Reglages propres a l'experience personnelle (retour Denis 2026-10-02, carte « Experience personnelle ») : titre en gras / italique / souligne (opts.styleTitrePerso) et espace
  // entre les entrees (opts.espacementPerso). Sans choix, aucun style n'est ecrit : le rendu d'avant (titre suivant le style du poste des experiences) est inchange.
  var stPerso = styleCommun ? null : (opts.styleTitrePerso || null);
  var stylePersoTitre = stPerso ? ('font-weight:' + (stPerso.gras !== false ? '700' : '400') + ';font-style:' + (stPerso.italique ? 'italic' : 'normal') + ';text-decoration:' + (stPerso.souligne ? 'underline' : 'none') + ';') : '';
  var espPerso = (typeof opts.espacementPerso === 'number') ? (serre ? Math.min(opts.espacementPerso, 3) : opts.espacementPerso) : null;
  var attrItemPerso = (espPerso !== null) ? ' style="margin-bottom:' + espPerso + 'px' + (espPerso <= 0 ? ';line-height:1.15' : '') + '"' : '';
  function titrePersoHtml(cle, titre) {
    if (stylePersoTitre) { return '<span style="' + stylePersoTitre + '">' + ed(cle, titre) + '</span>'; }
    return '<b class="gras">' + ed(cle, titre, function (x) { return _pdfSpanStylePartie(x, styleParties.poste); }) + '</b>';
  }
  function blocEngagements() {
    var items = (contenu.experiencesPersonnelles || []).concat(contenu.engagements || []);
    if (!items.length) { return ''; }
    if (opts.expPersoModeAffichage !== 'developper') {   // defaut « Citer seulement » (decision Denis 2026-09-29)
      var titres = items.map(function (item) { return (typeof item === 'string') ? item : ((item && (item.intitule || item.texte)) || ''); }).filter(Boolean);
      if (!titres.length) { return ''; }
      // Retour Denis 2026-10-01 : « si on a les infos, il faut les afficher ». Une experience citee garde ses dates et son lieu quand ils sont connus
      // (une ligne par experience, « Bricolage (2019 - 2021, Limoges) ») ; sans aucune de ces informations, la liste reste sur une seule ligne, comme avant.
      var lignesCitees = items.map(function (item) { return _pdfPersoCiteeLigne(item); }).filter(function (l) { return l.titre; });
      if (lignesCitees.some(function (l) { return l.details; })) {
        return sec(_PDF_INTITULES.experiencePerso, titreH2(_PDF_INTITULES.experiencePerso) + lignesCitees.map(function (l, i) {
          return '<div class="item">' + ed('epc:' + i, l.titre + (l.details ? ' (' + l.details + ')' : '')) + '</div>';
        }).join(''));
      }
      return sec(_PDF_INTITULES.experiencePerso, titreH2(_PDF_INTITULES.experiencePerso) +
        '<div class="item">' + ed('ep:citer', titres.join(', ')) + '</div>');
    }
    return sec(_PDF_INTITULES.experiencePerso, titreH2(_PDF_INTITULES.experiencePerso) + items.map(function (item, pi) {
      if (typeof item === 'string') { return '<div class="item">' + ed('ep:' + pi, item) + '</div>'; }
      var titre = (item && (item.intitule || item.texte)) || '';
      var periode = _pdfFormaterPeriode(item && item.dateDebut, item && item.dateFin, 'perso');
      var detail = (item && item.detail) || '';
      if (posDatesPerso) {
        var dPe = periode ? edDate('dp:' + pi, periode) : '';
        var tPe = titrePersoHtml('ep:' + pi, titre);
        if (chrono) { return itemChrono(attrItemPerso, '', dPe, '<div>' + tPe + '</div>' + _pdfPersoEndroitHtml(item) + (detail ? '<div class="meta">' + ed('ed:' + pi, detail) + '</div>' : '') + missionsHtml(item && item.missions, 'em:' + pi)); }
        var cPe = (posDatesPerso === 'apres')
          ? '<div>' + tPe + (dPe ? ' ' + dPe : '') + '</div>'
          : (posDatesPerso === 'droite')
          ? '<div class="ligne"><span>' + tPe + '</span>' + (dPe ? '<span class="dates">' + dPe + '</span>' : '') + '</div>'
          : (posDatesPerso === 'sous')
            ? '<div>' + tPe + '</div>' + (dPe ? '<div class="meta">' + dPe + '</div>' : '')
            : '<div>' + (dPe ? '<span class="dates" style="display:inline-block;min-width:74px">' + dPe + '</span>' : '') + tPe + '</div>';
        return '<div class="item"' + attrItemPerso + '>' + cPe + _pdfPersoEndroitHtml(item) + (detail ? '<div class="meta">' + ed('ed:' + pi, detail) + '</div>' : '') + missionsHtml(item && item.missions, 'em:' + pi) + '</div>';
      }
      return '<div class="item"' + attrItemPerso + '><div>' + titrePersoHtml('ep:' + pi, titre) + (periode ? ' : ' + edDate('dp:' + pi, periode) : '') + '</div>' +
        _pdfPersoEndroitHtml(item) + (detail ? '<div class="meta">' + ed('ed:' + pi, detail) + '</div>' : '') + missionsHtml(item && item.missions, 'em:' + pi) + '</div>';
    }).join(''));
  }
  // Professionnelles a gauche, comportementales a droite (retour Denis 2026-10-03) : choix explicite (opts.proCompDispo = 'ligne' | 'sous'), sinon « Blocs courts ».
  function paireCompetences(a, b) {
    if (!a && !b) { return ''; }
    if (opts.proCompDispo === 'ligne') { return '<div class="paire"><div>' + a + '</div><div>' + b + '</div></div>'; }
    if (opts.proCompDispo === 'sous') { return '<div>' + a + '</div><div>' + b + '</div>'; }
    return paire(a, b);
  }
  function paire(a, b) {
    if (!a && !b) { return ''; }
    if (cote === 'cote') { return '<div class="paire"><div>' + a + '</div><div>' + b + '</div></div>'; }
    return '<div>' + a + '</div><div>' + b + '</div>';
  }

  // ---------- assemblage (composer() de la maquette) ----------
  var g = gabarit;
  var friseFam = (g === 'frise' || g === 'sobre-frise');   // « Colonne et frise » et sa version Sobre (etape 7, 2026-10-21) : meme construction, la Sobre sans coins colores et avec le nom dans un bandeau
  // BANDEAU SOBRE DOUX (etape suivante de 4.3, maquette validee par Denis le 2026-10-21) : en mode Sobre, tout bandeau est d'abord une TEINTE CLAIRE de la couleur du CV (texte sombre, filet), comme le modele « Bandeau pale » ;
  // la personne peut passer a la couleur PLEINE (reglage `bandeauTeinte`, rangee « Teinte » du panneau Bandeau). Hors Sobre, rien ne change.
  var teintePleine = allure === 'sobre' && opts.bandeauTeinte === 'pleine' && g !== 'sobre-rectangles';   // Sobre rectangles : teinte douce seulement (ses rectangles sont des contours de la couleur du CV)
  var entetePale = allure === 'sobre' && !teintePleine && (g === 'sobre-bandeau' || bandeauCouleur);
  var enteteFond = !friseFam && ((g === 'bandeau' || g === 'diagonale') || ((bandeauCouleur || (teintePleine && g === 'sobre-bandeau')) && !entetePale));
  var pad = marge + 'mm';
  var classes = ['page-a4', 'cv'];
  if (allure === 'sobre') { classes.push('sobre'); }
  if (allure === 'sobre' && opts.sobreCouleurs) { classes.push('sobre-couleur'); }
  if (opts.titresAgrandis) { classes.push('agrandir'); }
  if (icones) { classes.push('ico'); }
  if (serre) { classes.push('serre'); }
  if (degr) { classes.push('degr'); }
  if (g === 'cadre') { classes.push('cadre'); }
  if (g === 'picto') { classes.push('picto'); }
  if (justifie) { classes.push('justif'); }
  if (titresPastille) { classes.push('titres-pastille'); }
  if (modeleApplication) { classes.push('modele-app'); }
  if (pilluleExp) { classes.push('pille'); }
  if (filetHaut) { classes.push('filet'); }
  if (cadrePage) { classes.push('cadre-page'); }
  if (colVague) { classes.push(colVagueDroite ? 'col-vague-d' : 'col-vague-g'); }
  // Le CV affiche a DEUX colonnes (coloree ou non) : l'onglet « Colonne » de l'apercu suit ce nombre reel de colonnes, pas seulement le modele (regle 2 de Denis, 2026-10-21).
  if (deux) { classes.push('deux-col'); }
  // Le panneau propose « Bord de la colonne : droit ou vallonne » a tout CV a deux colonnes dont une colonne est coloree (etape 4.2 : Standard et Sobre compris ; la carte de « Colonne claire » est une forme comme les autres).
  if (colVague) { classes.push('bord-choix'); }
  // ARCHE (2026-10-20, Denis, exemple 2) : le haut de la colonne coloree est une arche (demi-cercle) et l'en-tete du nom (photo, coordonnees) se range dedans. Impossible quand l'en-tete est un bandeau colore
  // (il cache le haut de la colonne) : le bandeau gagne, la colonne garde son bord. Le panneau ne propose pas l'arche dans ces cas.
  var colSens = Math.max(0, Math.min(4, parseInt(opts.colonneSens, 10) || 0));   // sens de la forme de la colonne (maquette docs/MAQUETTE_SENS_DES_FORMES_2026-10-20.html) : 0 = d'origine
  var archeColonne = !!opts.colonneArche && colVague && !enteteFond;
  if (archeColonne) {
    classes.push('col-arche'); if (colSens === 1) { classes.push('col-arche-bas'); }
    var largArche = r2(colVagueMm - colFondRentre), rayonArche = r2(largArche / 2), hautArche = 12, parche = [];
    for (var ia = 0; ia <= 48; ia++) {
      var ang = Math.PI - ia / 48 * Math.PI;
      parche.push(r2(rayonArche * (1 + Math.cos(ang))) + 'mm ' + r2(hautArche + rayonArche - rayonArche * Math.sin(ang)) + 'mm');
    }
    parche.push(largArche + 'mm 100%'); parche.push('0 100%');
    polyColG = 'polygon(' + parche.join(', ') + ')'; polyColD = polyColG;
    if (colSens === 1) {   // arche EN BAS : la colonne descend droite puis se termine en demi-cercle
      var pab = ['0 0', largArche + 'mm 0'];
      for (var ib = 0; ib <= 48; ib++) { var angb = ib / 48 * Math.PI; pab.push(r2(rayonArche * (1 + Math.cos(angb))) + 'mm calc(100% - ' + r2(hautArche + rayonArche - rayonArche * Math.sin(angb)) + 'mm)'); }
      polyColG = 'polygon(' + pab.join(', ') + ')'; polyColD = polyColG;
    }
  }
  // FORMES DE COLONNE (2026-10-20, Denis) : onze formes de plus, sur le meme principe que l'arche (la forme se dessine dans `clip-path` ou dans le cadre du pseudo-element de fond). Regle de securite : le TEXTE ne sort jamais de la couleur,
  // donc une forme qui mord sur le bord interieur ajoute un retrait au texte de la colonne (`colPad`, en mm), et les formes de haut et de bas restent dans la marge de la page (10 mm).
  //   decoupees : diagonale, pointeBas, coin, demiovale, vague2, creneaux ; detachees : carte, pilule ; vides (trait de la couleur du CV, texte fonce) : contour, contourRond, filets.
  var colForme = (opts.colonneForme && /^(diagonale|pointeBas|coin|demiovale|vague2|creneaux|carte|pilule|contour|contourRond|filets)$/.test(opts.colonneForme)) ? opts.colonneForme : '';
  // Formes internes des SENS (sens 1 ou 2) : pointe vers le haut, diagonale etroite en haut, coin du haut, creneaux et vagues sur le bord EXTERIEUR (tout pres du bord de la page, entre 0 et 9 mm : le texte, qui commence a 10 mm, reste dans la couleur).
  var colFormeSens = '';
  if (colVague && !archeColonne && colSens >= 1) {
    if (colForme === 'pointeBas') { colFormeSens = 'pointeHaut'; } else if (colForme === 'diagonale') { colFormeSens = 'diagonaleHaut'; } else if (colForme === 'coin') { colFormeSens = 'coinHaut'; }
    else if (colForme === 'creneaux') { colFormeSens = (colSens === 2) ? 'creneauxPetits' : ((colSens === 3) ? 'creneauxTimbre' : 'creneauxExt'); }   // sens 1 : grandes entailles ; 2 : petits creneaux reguliers ; 3 : bord de timbre-poste ; 4 : memes grandes entailles que le sens 1, remplies d'une teinte claire (bandes `::after` de la page, voir plus bas) (planche docs/MAQUETTE_BORD_CRENEAUX_2026-12-03.html, choix de Denis 03/12/2026)
    // Colonne vallonnée simple : plus de sens 1 ni 2 (le bord extérieur ondulé laissait une ligne blanche le long de la page, 03/12/2026) ; un ancien réglage enregistré retombe sur le bord d'origine.
  }
  var cf = colFormeSens || colForme;
  var colFormeActive = !!cf && colVague && !archeColonne;
  var colPad = 0, colAvant = '', colVide = false;
  var colTeinte = (colForme === 'creneaux' && colSens === 4 && !!colFormeSens);   // sens 4 de « Créneaux » : le dessin du sens 1 + des bandes de teinte claire dans les entailles
  if (colFormeActive) {
    classes.push('col-forme');
    var xg = function (frac, mm) { return 'calc(' + r2(frac * 100) + '% ' + (mm < 0 ? '- ' : '+ ') + r2(Math.abs(mm)) + 'mm)'; };       // colonne a gauche : x mesure depuis le bord de page
    var xd = function (frac, mm) { return 'calc(' + r2(100 - frac * 100) + '% ' + (mm < 0 ? '+ ' : '- ') + r2(Math.abs(mm)) + 'mm)'; };   // colonne a droite : meme forme retournee
    var bas = function (mm) { return mm ? 'calc(100% - ' + mm + 'mm)' : '100%'; };
    var pts = null;   // [fraction de la largeur, decalage en mm, y] ; fraction 1 = bord interieur
    if (cf === 'diagonale') { colPad = 8; pts = [[0, 0, '0'], [1, 0, '0'], [1, -8, '100%'], [0, 0, '100%']]; }
    else if (cf === 'pointeBas') { pts = [[0, 0, '0'], [1, 0, '0'], [1, 0, bas(12)], [0.5, 0, '100%'], [0, 0, bas(12)]]; }
    else if (cf === 'coin') { pts = [[0, 0, '0'], [1, 0, '0'], [1, 0, bas(12)], [1, -16, '100%'], [0, 0, '100%']]; }
    else if (cf === 'demiovale') {
      pts = [[0, 0, '0']];
      var rx = 16, ry = 11, nO = 14, ko;
      for (ko = 0; ko <= nO; ko++) { var ph = Math.PI / 2 - ko / nO * Math.PI / 2; pts.push([1, -r2(rx * (1 - Math.cos(ph))), r2(ry * (1 - Math.sin(ph))) + 'mm']); }
      for (ko = 0; ko <= nO; ko++) { var ph2 = ko / nO * Math.PI / 2; pts.push([1, -r2(rx * (1 - Math.cos(ph2))), bas(r2(ry * (1 - Math.sin(ph2))))]); }
      pts.push([0, 0, '100%']);
    }
    else if (cf === 'vague2') {
      colPad = 3.5; pts = [[0, 0, '0'], [1, 0, '0']];
      for (var iz = 1; iz <= 18; iz++) { pts.push([1, (iz % 2) ? -3.5 : 0, r2(iz * 100 / 18) + '%']); }
      pts.push([0, 0, '100%']);
    }
    else if (cf === 'creneaux') {
      colPad = 3.5; pts = [[0, 0, '0']];
      for (var ir = 0; ir < 12; ir++) { var dd = (ir % 2) ? -3.5 : 0; pts.push([1, dd, r2(ir * 100 / 12) + '%']); pts.push([1, dd, r2((ir + 1) * 100 / 12) + '%']); }
      pts.push([0, 0, '100%']);
    }
    else if (cf === 'pointeHaut') { pts = [[0, 0, '12mm'], [0.5, 0, '0'], [1, 0, '12mm'], [1, 0, '100%'], [0, 0, '100%']]; }
    else if (cf === 'diagonaleHaut') { colPad = 8; pts = [[0, 0, '0'], [1, -8, '0'], [1, 0, '100%'], [0, 0, '100%']]; }
    else if (cf === 'coinHaut') { pts = [[0, 0, '0'], [1, -16, '0'], [1, 0, '12mm'], [1, 0, '100%'], [0, 0, '100%']]; }
    else if (cf === 'creneauxPetits') {   // 25 entailles carrees de 2 mm sur 5 mm, une tous les 11 mm de la page (297 mm), jamais dans les coins ; positions en % de la hauteur
      pts = [[1, 0, '0'], [1, 0, '100%'], [0, 0, '100%']];
      for (var icp = 24; icp >= 0; icp--) { var ycb = r2((14 + icp * 11 + 5) / 2.97), ych = r2((14 + icp * 11) / 2.97); pts.push([0, 0, ycb + '%']); pts.push([0, 2, ycb + '%']); pts.push([0, 2, ych + '%']); pts.push([0, 0, ych + '%']); }
      pts.push([0, 0, '0']);
    }
    else if (cf === 'creneauxTimbre') {   // bord de timbre-poste : 35 demi-ronds de 1,8 mm de rayon, un tous les 8 mm de la page, jamais dans les coins (le plus profond reste a 1,8 mm du bord de la page, loin des 10 mm du texte)
      pts = [[1, 0, '0'], [1, 0, '100%'], [0, 0, '100%']];
      for (var itb = 34; itb >= 0; itb--) {
        var yct = (14 + itb * 8) / 2.97;
        for (var iat = 0; iat <= 8; iat++) { var pht = Math.PI / 2 - iat * Math.PI / 8, dyt = r2(1.8 * Math.sin(pht)); pts.push([0, r2(1.8 * Math.cos(pht)), 'calc(' + r2(yct) + '% ' + (dyt < 0 ? '- ' : '+ ') + r2(Math.abs(dyt)) + 'mm)']); }
      }
      pts.push([0, 0, '0']);
    }
    else if (cf === 'creneauxExt') {
      pts = [[1, 0, '0'], [1, 0, '100%']];
      for (var ice = 11; ice >= 0; ice--) { var nv = (ice % 2) ? 0 : 2.6; pts.push([0, nv, r2((ice + 1) * 100 / 12) + '%']); pts.push([0, nv, r2(ice * 100 / 12) + '%']); }
    }
    else if (cf === 'carte') { colPad = 1.5; colAvant = 'top: 6mm; bottom: 6mm; box-sizing: border-box; border-radius: 6mm; box-shadow: 0 1px 5px rgba(0,0,0,.16); border-%COTE%: 1.2mm solid var(--cv);'; }   // carte detachee de la page, filet de la couleur d accent sur le bord interieur (look de « Colonne claire »)
    else if (cf === 'pilule') { colPad = 4; colAvant = 'top: 5mm; bottom: 5mm; box-sizing: border-box; border-radius: 14mm;'; }
    else if (cf === 'filets') { colVide = true; colPad = 3; colAvant = 'box-sizing: border-box; background: none !important; border-%COTE%: 2mm double var(--cv);'; }
    else { colVide = true; colPad = cf === 'contour' ? 3 : 4; colAvant = 'top: 6mm; bottom: 6mm; box-sizing: border-box; background: none !important; border: 0.9mm solid var(--cv);' + (cf === 'contourRond' ? ' border-radius: 6mm;' : ''); }
    if (pts) {
      polyColG = 'polygon(' + pts.map(function (q) { return xg(q[0], q[1]) + ' ' + q[2]; }).join(', ') + ')';
      polyColD = 'polygon(' + pts.map(function (q) { return xd(q[0], q[1]) + ' ' + q[2]; }).join(', ') + ')';
    } else { polyColG = polyColD = 'none'; }
    if (colVide) { classes.push('col-vide'); }
  }
  // Meme idee pour le bandeau d'en-tete : le panneau propose « Bord du bandeau » aux modeles Creatif qui le declarent.
  if (nomVert) { classes.push('nom-vert'); }
  if (chrono) { classes.push('chrono'); }
  // Coin colore en haut a gauche (plan 2026-10-07, exemples 6 et 11) : un triangle en teinte claire de la couleur du CV (le texte sombre reste lisible dessus), au-dessus des fonds mais SANS cacher le texte (z-index positif, que l'export Word sait ordonner comme le coin de la Frise ; mélange « multiplier » : le texte reste lisible a l'ecran ; aucun clic capte). Choix de la personne, jamais d'office. Sans effet (aucun element) quand le coin est deja pris : en-tete en bandeau colore, ou colonne FONCEE a gauche pleine hauteur.
  var coinCouleur = !!opts.coinCouleur && !enteteFond && !entetePale && !(colVague && !colVagueDroite && opts.texteFondColonnes !== 'noir');
  if (coinCouleur) { classes.push('coin-actif'); }
  if (opts.titresRuban) { classes.push('titres-ruban'); }   // plan 2026-10-07, E6 : reserve a la recette « Colonne foncee et rubans »
  if (cartes) { classes.push('cartes'); }
  if (epure) { classes.push('epure'); }
  if (cartesCouleurs) { classes.push('cartes-couleurs'); }
  if (grille) { classes.push('grille'); }
  if (technique) { classes.push('technique'); }
  if (edito) { classes.push('edito'); if (editoLarge) { classes.push('edito-large'); if (inversees && deux) { classes.push('edito-inv'); } } if (opts.nomEmpattement !== false) { classes.push('edito-serif'); } }
  if (pleineHauteur && deux && !colVague) { classes.push('pleine'); }
  if (opts.separateurColonnes && deux) { classes.push('sepcol'); }
  if (!(petitsCarres && !iconesCoord)) { classes.push('sans-icoc'); }
  // Lot 4 : photo « medaillon » (ronde, a cheval sur le bord bas du bandeau) et photo en losange.
  var photoMed = !!(opts.photoMedaillon && photoUrl && enteteFond);
  // Formes du bandeau sur TOUS les modeles a bandeau colore ordinaire (Standard et Sobre compris, audit docs/AUDIT_FORMES_SUR_TOUS_LES_MODELES_2026-10-21.md, etape 4.1) : jamais sur une diagonale, un nom vertical,
  // une photo en medaillon ni un bandeau pale, qui dessinent deja leur propre bord. Sans choix de la personne (valeur vide), le bord reste celui du modele (arrondi quand les coins le sont).
  // Etape 4.3 (2026-10-21, maquette validee par Denis) : les modeles a en-tete particulier (diagonales, nom vertical, medaillon) ont AUSSI le bandeau au choix ; leur dessin d'origine reste le point de depart (valeur vide), la forme choisie le remplace.
  if (entetePale) { classes.push('bandeau-pale'); }
  if (enteteFond || entetePale) { classes.push('bord-bandeau-choix'); if (!bordBandeau && g === 'diagonale') { classes.push('bandeau-diagonal-origine'); } else if (!bordBandeau && coinsArrondis) { classes.push('bandeau-arrondi-origine'); } }
  if (!bordBandeau && g === 'diagonale' && enteteFond) { clipTexte = 'polygon(0 0, 100% 0, 100% 74%, 0 100%)'; }
  // Texte a deux tons, cas de la COLONNE coloree sans bandeau colore : la forme de la colonne (polygone du fond) sert de decoupe au texte blanc de l'en-tete qui en sortirait.
  var colonneClipTexte = (colVague && !enteteFond && /^polygon\(/.test(colVagueDroite ? polyColD : polyColG)) ? (colVagueDroite ? polyColD : polyColG) : '';
  // En-tete EMPILE (disposition 5) sur une colonne coloree (meme a bord droit) : le texte pleine largeur passe de la colonne au papier ; la decoupe est alors la boite de la colonne, le texte y reste blanc et la copie de dessous prend la couleur du CV.
  var enteteEmpileSurColonne = !!(colVague && !enteteFond && !colVide && enteteLibre && ent.disp === '5');
  if (!colonneClipTexte && enteteEmpileSurColonne) { colonneClipTexte = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'; }
  // Frise sobre : le nom est dans un bandeau sombre pleine largeur, qui prend les formes de bandeau comme les autres (meme pseudo-element) ; les formes vides (le texte blanc n'y serait plus sur fond sombre) ne sont pas proposees.
  var frBandeauCls = (g === 'sobre-frise') ? (' tete tete-fond' + (enteteVague ? ' tete-vague' : '') + ((enteteVague && (bordBandeau === 'diagonale' || bordBandeau === 'diagonaleInv' || bordBandeau === 'coin')) ? ' tete-zone76' : '')) : '';
  var teteCls = 'tete' + (enteteFond ? ' tete-fond' : '') + ((g === 'diagonale' && !bordBandeau) ? ' tete-diag' : '') + (((enteteFond || (entetePale && bordBandeau)) && enteteVague) ? ' tete-vague' : '') + ((enteteFond && enteteVague && bandeauVide) ? ' tete-vide' : '') + ((enteteFond && enteteVague && (bordBandeau === 'diagonale' || bordBandeau === 'diagonaleInv' || bordBandeau === 'coin')) ? ' tete-zone76' : '') + (entetePale ? ' tete-pale' : '') + ((g === 'cadre' || enteteCentree) ? ' tete-centree' : '') +
    (entete2Colonnes ? ' tete-2c' : '') + ((enteteFond && (degradeBandeau === 'aucun' || degradeBandeau === 'uni')) ? ' tete-plat' : '') + ((enteteFond && degradeBandeau === 'clair-fonce') ? ' tete-inv' : '') + (photoMed ? ' tete-med' : '');
  var trait = (enteteFond || entetePale) ? '' : '<div class="trait" style="margin:0 ' + pad + ' 4px' + (allure === 'sobre' ? ';height:2px;background:var(--cv)' : '') + '"></div>';
  var photo = photoUrl ? '<img class="photo-mq' + (anneauPhoto ? ' anneau' : '') + (opts.photoForme === 'losange' ? ' photo-losange' : '') + (photoMed ? ' medaillon' : '') + '" src="' + _pdfEscaperHtml(photoUrl) + '" alt="Photo">' : '';
  var coordHtml = _pdfMqCoordonnees(objetCV, composition, opts, ed);
  // Lot I2 (plan 2026-10-07, decision de Denis) : « Informations complementaires » DANS L'EN-TETE, comme des lignes de plus sous les coordonnees (3 lignes au plus ; les suivantes
  // restent dans la rubrique, rien ne se perd). Un seul point d'entree : coordHtml est lu par tous les en-tetes du gabarit principal (coordonnees, bande des coordonnees, bloc libre
  // du plein ecran), et Word lit deja ces lignes. Reglage ETEINT par defaut ; les modeles a disposition propre (Frise, Photo, Rectangles) gardent la rubrique a sa place.
  if (opts.infosPlace === 'entete' && infosCompAff.length && ['frise', 'sobre-frise', 'photo', 'sobre-photo', 'rectangles', 'sobre-rectangles'].indexOf(gabarit) === -1) {
    var titreInfosE = _PDF_INTITULES.infos, nbInfosE = Math.min(3, infosCompAff.length);
    var itemsInfosE = infosCompAff.slice(0, nbInfosE).map(function (x, i) { return ed('li:' + titreInfosE + ':' + i, x); });
    coordHtml += (opts.infosPresentation === 'ligne') ? '<div>' + itemsInfosE.join(' \u00b7 ') + '</div>' : itemsInfosE.map(function (h) { return '<div>' + h + '</div>'; }).join('');
    var resteInfosE = infosCompAff.slice(nbInfosE);
    blocInfos = function () {
      return resteInfosE.length ? sec(titreInfosE, titreH2(titreInfosE) + '<div>' + resteInfosE.map(function (x, j) { return '<div>' + ed('li:' + titreInfosE + ':' + (nbInfosE + j), x) + '</div>'; }).join('') + '</div>') : '';
    };
  }
  // Bande des coordonnees (coordonnees en ligne) : les coordonnees seulement. Les langues restent dans leur rubrique (le moteur de composition ne les retire plus pour le PDF,
  // voir _pdfConstruireResultatCourant dans cvPdfPanneauReglages.js).
  var coordBande = function () { return coordHtml; };
  var blocMetierAccroche = '<div class="metier">' + ed('metier', metier) + '</div>' + (accroche ? '<div class="accroche">' + ed('accroche', accroche) + '</div>' : '');
  var tete;
  var posE = ent.pos || {}, largE = ent.larg || {}, echE = ent.ech || {}, styE = ent.sty || {}, ligE = ent.lig || {};   // ligE : nom, metier, coord sur 1 ou 2 lignes (panneau de l'apercu)
  var styBl = function (bl) {
    var st = styE[bl] || {}, o = '';
    if (st.c) { o += 'color:' + st.c + ';'; }
    if (st.g !== undefined) { o += 'font-weight:' + (st.g ? 700 : 400) + ';'; }
    if (st.i !== undefined) { o += 'font-style:' + (st.i ? 'italic' : 'normal') + ';'; }
    if (st.il) { o += 'line-height:' + st.il + ';'; }   // interligne du bloc (retour Denis 2026-10-01 : taille ET interligne partout)
    return o;
  };
  var attrBl = function (bl) { return ' data-bl="' + bl + '" style="--k:' + (echE[bl] || 1) + ';' + styBl(bl) + '"'; };
  if (enteteLibre) {
    // En-tete LIBRE (plein ecran, « Regler l'en-tete ») : quatre blocs (nom, coordonnees, titre du CV, accroche) que la
    // personne deplace, elargit et stylise un par un. Port de teteLibreHtml() de la maquette ; positions en % de la
    // largeur (x, largeur) et en px (y).
    var disp = ent.disp || (String(metier).length > 42 ? '2' : '3');
    var d2 = (disp === '2');
    // Coordonnees EN LIGNE sous l'en-tete (decision de Denis, 2026-10-07) : seulement quand la ligne de separation est droite (ni diagonale, ni vague, ni photo en medaillon, ni nom
    // vertical). L'en-tete libre n'affiche alors pas le bloc des coordonnees : elles sont dans la bande qui suit (meme bande que l'en-tete d'origine).
    var coordEnLigne = !!(coordonneesAPart && !friseFam && g !== 'diagonale' && !(enteteFond && enteteVague) && !photoMed && !nomVert);
    var d5 = (disp === '5');   // « empilee » (Denis, 26/10/2026, maquette sur captures) : photo et nom sur une ligne, titre pleine largeur sur deux lignes au plus, coordonnees sur une ligne, accroche en bas, pleine largeur ; hauteurs et positions recalculees apres le rendu (_pdfMqApresRenduEntete)
    var d4 = (disp === '4');   // « decalee » (2026-10-07, maquette de Denis) : nom et coordonnees a gauche, titre en haut sur une ligne et accroche dessous, a droite, en large
    var mpx = Math.round(marge * 3.78), mx = Math.round(mpx / 794 * 1000) / 10;
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    var xt = photoMed ? r1(32 / 210 * 100) : mx;
    var xm3 = (colVague && !colVagueDroite) ? r1(colVagueMm / 210 * 100 + 1.5) : 35.5;
    // Disposition decalee : colonne gauche etroite, colonne droite large (titre et accroche partagent le meme bord gauche). Position de l'accroche et des
    // coordonnees recalculee apres le rendu (_pdfMqApresRendu) : sous le titre et sous le nom, quel que soit le nombre de lignes.
    var gaucheW4 = 30, droiteX4 = r1(xt + gaucheW4 + 3);
    // Modeles a colonne coloree a gauche : le nom et les coordonnees restent dans la colonne, le titre commence apres elle (meme repere que la disposition 3 colonnes).
    if (colVague && !colVagueDroite) { gaucheW4 = r1(Math.max(12, colVagueMm / 210 * 100 - xt - 1.5)); droiteX4 = r1(colVagueMm / 210 * 100 + 1.5); }
    // Modeles a colonne coloree a DROITE : le titre et l'accroche s'arretent AVANT la colonne (sinon le titre, de la couleur de la colonne, disparaissait dessus : « AGENTE ET DE SE... » ; defaut vu le 2026-10-22).
    var largeurD4 = r1(100 - mx - droiteX4);
    if (colVague && colVagueDroite) { largeurD4 = r1(Math.max(16, (100 - colVagueMm / 210 * 100) - droiteX4 - 1.5)); }   // 16 % au moins : « AGENT DE » puis « SECURITE » sur deux lignes, jamais un mot par ligne (retour de Denis, 09/12/2026)
    var defs4 = { nom: { x: xt, y: mpx, w: gaucheW4 }, coord: { x: xt, y: mpx + 36, w: gaucheW4 }, metier: { x: droiteX4, y: mpx, w: largeurD4 }, accroche: { x: droiteX4, y: mpx + 60, w: largeurD4 } };
    var largPleine5 = r1(100 - 2 * mx);
    var defs5 = { nom: { x: mx, y: mpx, w: largPleine5 }, coord: { x: mx, y: mpx + 80, w: largPleine5 }, metier: { x: mx, y: mpx + 80, w: largPleine5 }, accroche: { x: mx, y: mpx + 130, w: largPleine5 } };
    var ligCoord = ligE.coord || (d5 ? '1' : ligE.coord);   // empilee : coordonnees sur une seule ligne d'office
    var defs = d5 ? defs5 : d4 ? defs4 : (g === 'sobre-frise') ? { nom: { x: 34.3, y: 12, w: 36 }, coord: { x: 71, y: 12, w: 26 }, metier: { x: 34.3, y: 52, w: 36 }, accroche: { x: 34.3, y: 84, w: 62 } } : friseFam ? { nom: { x: 31, y: 0, w: 48 }, coord: { x: 31, y: 34, w: 41 }, metier: { x: 31, y: 122, w: 55 }, accroche: { x: 31, y: 154, w: 59 } } : {
      nom: { x: xt, y: mpx, w: r1(Math.min(30, 35 - xt)) },
      // Colonne colorée à gauche : les coordonnées s'arrêtent 3 % avant son bord (la fin de l'adresse électronique passait en blanc sur blanc).
      coord: { x: xt, y: mpx + 30, w: r1(Math.min(30, 35 - xt, (colVague && !colVagueDroite) ? Math.max(16, colVagueMm / 210 * 100 - xt - 3) : 30)) },
      metier: d2 ? { x: 55, y: mpx, w: r1(Math.min(40, 100 - mx - 55)) } : { x: xm3, y: mpx + 6, w: r1(Math.min(25, 61.5 - xm3)) },
      accroche: d2 ? { x: 55, y: mpx + 52, w: r1(Math.min(40, 100 - mx - 55)) } : { x: 62, y: mpx, w: r1(Math.min(33, 100 - mx - 62)) }
    };
    // Colonne coloree a DROITE, en-tete libre : le titre du CV (couleur du CV, faite pour le papier) ne doit jamais se lire bleu sur la colonne bleue (retour de Denis, 09/12/2026 :
    // « sur le fond blanc le texte en bleu, sur le fond bleu le texte en blanc », « jamais la meme couleur que le fond de la colonne »).
    //  - titre entierement dans la colonne : il passe en blanc (couleur du texte de la colonne) ;
    //  - titre a cheval sur le bord de la colonne : texte a deux tons, blanc DANS la colonne et couleur du CV SUR le papier (meme mecanisme que le bandeau : cvPdfTexteHors.js) ;
    //  - titre hors de la colonne : rien ne change.
    var colDebutPct = (colVague && colVagueDroite) ? r1(100 - (colVagueMm - colFondRentre) / 210 * 100) : 0;
    if (colDebutPct && !enteteFond) {
      var mPos = posE.metier || defs.metier, mLarg = largE.metier || defs.metier.w;
      if (mPos.x >= colDebutPct - 0.5) { metierDansColonne = true; }
      else if (mPos.x + mLarg > colDebutPct) {
        metierDansColonne = true;
        if (!colonneClipTexte) { colonneClipTexte = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'; }   // colonne rectangulaire : la forme de decoupe est la colonne entiere
      }
    }
    var blc = function (bl, inner) {
      var d = defs[bl], pp = posE[bl] || d, w = largE[bl] || d.w;
      // Coordonnees sur une ou deux lignes sans largeur reglee : le bloc prend la place disponible a droite de son bord gauche (la personne l'ajuste ensuite).
      if (bl === 'coord' && !largE.coord && (ligCoord === '1' || ligCoord === '2')) { w = r1(Math.max(d.w, (ligCoord === '1' ? 100 - mx - pp.x : Math.min(100 - mx - pp.x, 46)))); }
      return '<div class="blc" data-bl="' + bl + '" style="left:' + pp.x + '%;top:' + pp.y + 'px;width:' + w + '%;--k:' + (echE[bl] || 1) + '">' + inner +
        '<span class="poi-l" title="Tirer pour élargir ou rétrécir : la phrase passe sur plus ou moins de lignes"></span></div>';
    };
    var haut = ent.haut || (d5 ? 150 : d4 ? (g === 'diagonale' ? 225 : (friseFam ? 150 : 110)) : (g === 'sobre-frise' ? (accroche ? 122 : 100) : friseFam ? (235 + (accroche ? 0 : -80)) : ((g === 'diagonale' ? 225 : 172) + (d2 ? 32 : 0))));
    tete = '<div class="' + teteCls + ' libre' + (friseFam ? ' large' : '') + (g === 'sobre-frise' ? ' fr-bandeau' + frBandeauCls : '') + '" style="height:' + haut + 'px" data-h0="' + haut + '" data-disp="' + disp + '" data-posc="' + (posE.coord ? 1 : 0) + '" data-posa="' + (posE.accroche ? 1 : 0) + '" data-posm="' + (posE.metier ? 1 : 0) + '" data-hfixe="' + (ent.haut ? 1 : 0) + '">' +
      (photoMed ? photo : '') + blc('nom', (function () {
        var nomDiv = '<div class="nom" style="' + styBl('nom') + '">' + (nomVert ? '' : ed('nom', nomComplet, ligE.nom === '2' ? function (x) { return _pdfMqDeuxLignes(x, identite.prenom); } : undefined)) + '</div>';
        if (friseFam || photoMed) { return nomDiv; }
        // Disposition decalee : le nom d'abord, puis la photo dessous, puis les coordonnees (ordre voulu par Denis, 2026-10-07)
        return d4 ? nomDiv + photo : photo + nomDiv;
      })()) +
      (coordEnLigne ? '' : blc('coord', '<div class="coord" style="' + styBl('coord') + '">' + _pdfMqCoordonneesMise(coordHtml, ligCoord, !!opts.iconesCoordonnees) + '</div>')) +
      blc('metier', '<div class="metier" style="' + styBl('metier') + '">' + ed('metier', metier, ligE.metier === '2' ? function (x) { return _pdfMqDeuxLignes(x, ''); } : undefined) + '</div>') +
      (accroche ? blc('accroche', '<div class="accroche" style="' + styBl('accroche') + '">' + ed('accroche', accroche) + '</div>') : '') +
      '<span class="poi-h" title="Tirer pour changer la hauteur de l’en-tête"></span></div>' + (friseFam ? '' : trait +
      (coordEnLigne ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
      (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : ''));
  } else if (technique) {
    // En-tete « Technique » : nom et titre a gauche (phrase d'accroche dessous), photo et coordonnees alignees a droite.
    tete = '<div class="' + teteCls + ' tete-technique" style="padding:' + pad + ' ' + pad + ' 9px;grid-template-columns:1fr auto"><div><div class="nom">' + ed('nom', nomComplet) + '</div><div class="metier">' + ed('metier', metier) + '</div>' +
      (accroche ? '<div class="accroche">' + ed('accroche', accroche) + '</div>' : '') + '</div>' +
      '<div class="infos-tech">' + photo + (coordonneesAPart ? '' : '<div class="coord">' + coordHtml + '</div>') + '</div></div>' + trait +
      (coordonneesAPart ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
      (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : '');
  } else if (editoLarge) {
    // Variante B : nom (leger, majuscules) et titre (couleur d'accent) sur toute la largeur, coordonnees a droite, phrase d'accroche sous le filet.
    tete = '<div class="' + teteCls + ' tete-edito-large" style="padding:' + pad + ' ' + pad + ' 9px;grid-template-columns:1fr auto"><div><div class="nom">' + ed('nom', nomComplet) + '</div><div class="metier">' + ed('metier', metier) + '</div></div>' +
      '<div class="infos-large">' + photo + (coordonneesAPart ? '' : '<div class="coord">' + coordHtml + '</div>') + '</div></div>' + trait +
      (accroche ? '<div class="accroche-large" style="padding:0 ' + pad + '">' + ed('accroche', accroche) + '</div>' : '') +
      (coordonneesAPart ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
      (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : '');
  } else if (edito) {
    var cellNom = '<div>' + photo + '<div class="nom">' + ed('nom', nomComplet) + '</div><div class="metier">' + ed('metier', metier) + '</div></div>';
    var cellInfos = '<div>' + (coordonneesAPart ? '' : '<div class="coord">' + coordHtml + '</div>') + (accroche ? '<div class="accroche">' + ed('accroche', accroche) + '</div>' : '') + '</div>';
    tete = '<div class="' + teteCls + ' tete-edito" style="padding:' + pad + ' ' + pad + ' 9px;grid-template-columns:' + ((deux && inversees) ? '1fr ' + largeurGauche + '%' : (deux ? largeurGauche + '% 1fr' : '1fr')) + '">' +
      ((deux && inversees) ? cellInfos + cellNom : cellNom + cellInfos) + '</div>' + trait +
      (coordonneesAPart ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
      (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : '');
  } else if (chrono) {
    var photoCol = (colVague && colVagueDroite && photo) ? '<div class="photo-col">' + photo + '</div>' : '';
    tete = '<div class="' + teteCls + ' tete-chrono" style="padding:' + pad + ' ' + pad + ' 9px;grid-template-columns:' + ((colVague && colVagueDroite) ? '1fr ' + r2(colVagueMm - marge - 3.5) + 'mm' : '1fr') + '"><div>' + (photoCol ? '' : photo) +
      '<div class="nom">' + ed('nom', nomComplet) + '</div>' + blocMetierAccroche + (coordonneesAPart ? '' : '<div class="coord">' + coordHtml + '</div>') + '</div>' + photoCol + '</div>' + trait +
      (coordonneesAPart ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
      (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : '');
  } else {
    // Sans phrase d'accroche, pas de troisième colonne vide : le nom et les coordonnées prennent la place (adresse électronique coupée en deux, 24/12/2026).
    tete = '<div class="' + teteCls + '" style="padding:' + pad + ' ' + pad + ' 9px' + (colVague ? ';grid-template-columns:' + (colVagueDroite ? '1.15fr 1fr ' + r2(colVagueMm - marge - 3.5) + 'mm' : r2(colVagueMm - marge - 3.5) + 'mm 1fr 1.3fr') : ((!accroche && !photoMed && !enteteLibre) ? ';grid-template-columns:1.4fr 1fr' : '')) + '">' +
    (photoMed ? photo : '') + '<div>' + (photoMed ? '' : photo) + '<div class="nom">' + (nomVert ? '' : ed('nom', nomComplet)) + '</div>' + (coordonneesAPart ? '' : '<div class="coord">' + coordHtml + '</div>') + '</div>' +
    blocMetierAccroche + '</div>' + trait +
    (coordonneesAPart ? '<div class="bande-coord" style="margin:0 ' + pad + '">' + coordBande().replace(/<div>/g, '<span>').replace(/<\/div>/g, '</span>') + '</div>' : '') +
    (bandeauCles ? '<div class="bande-cles" style="margin:6px ' + pad + ' 0">' + pills(competencesCles) + '</div>' : '');
  }

  // ---------- « Colonne et frise » (composerFrise() de la maquette) ----------
  // Colonne laterale (coordonnees, atouts, informatique, langues, certifications, centres d'interet) + colonne principale (en-tete,
  // competences, experiences et formations sur une frise). En-tete libre et plein ecran = ceux des autres modeles de la maquette.
  var parCompR = parComp;
  var languesTxtR = function (l) { return (l || []).map(function (x) { return (x && x.langue) ? (x.langue + (x.niveau ? ' (' + x.niveau + ')' : '')) : String(x); }); };
  // ---------- « Rectangles arrondis » (modele du CV de stage de Denis, 2026-09-25) : nom et titre dans des rectangles pleins, coordonnees et
  // accroche dans des rectangles a contour, barres de rubrique pleines, competences en trois rectangles qui se chevauchent
  // (savoir-faire, savoir-etre, savoirs), experiences et formations en lignes datees, centres d'interet en losanges.
  if (g === 'rectangles' || g === 'sobre-rectangles') {
    var sobreR = (g === 'sobre-rectangles');
    var srR = function (l) { return l.filter(function (x) { return retirees.indexOf(x) === -1; }); };
    var escR = _pdfEscaperHtml;
    var savoirsR = srR(versTextes((objetCV.competences && objetCV.competences.savoirs) || []));
    // Denis, 2026-09-29 (« Rectangles arrondis ») : style des PUCES et nombre de COLONNES choisis rectangle par rectangle (styE[bl].pu / .co, panneau du rectangle) ;
    // sans choix, on garde le reglage global « sur 2 colonnes » de la carte des rubriques.
    var listeR = function (liste, prefixe, titre, bl) {
      var stR = (bl && styE[bl]) || {};
      var deuxR = stR.co === 2 || (stR.co !== 1 && (opts.listesDeuxColonnes || []).indexOf(titre) !== -1);
      return '<ul class="rc-fl' + (deuxR ? ' rc-2col' : '') + (stR.pu ? ' rc-pu-' + stR.pu : '') + '">' + liste.map(function (x) { return '<li>' + ed(prefixe + x, x) + '</li>'; }).join('') + '</ul>'; };
    // TACHE (J4, 2026-09-28) : data-rub ajoute ici (pur additif, ne change rien au rendu visuel) --
    // seul moyen d'identifier UNE rubrique cliquee pour le retrait, meme mecanisme que h2[data-rub]
    // ailleurs dans ce fichier (_pdfMqTitreH2) : jamais un intitule ecrit en dur, jamais 2 conventions.
    var barreR = function (t, ico) { return '<div class="rc-barre" data-rub="' + escR(t) + '">' + ((ico && icones) ? '<span class="rc-ico">' + _pdfIconeSvg(ico) + '</span>' : '') + escR(_pdfLibelle(t)) + '</div>'; };
    var faireR = srR(competencesPro), etreR = srR(competencesComp);
    // Chaque rectangle porte son petit titre (les memes intitules que partout) ; la barre s'appelle « Competences ».
    var titreBoite = function (t) { return '<div class="rc-boxt">' + escR(_pdfLibelle(t)) + '</div>'; };
    var blocsCompR = ((faireR.length && !parCompR) ? '<div class="rc-box rc-b1" data-rub="' + escR(_PDF_INTITULES.competencesPro) + '">' + titreBoite(_PDF_INTITULES.competencesPro) + listeR(faireR, 'k:', _PDF_INTITULES.competencesPro, 'b1') + '</div>' : '') +
      (etreR.length ? '<div class="rc-box rc-b2" data-rub="' + escR(_PDF_INTITULES.competencesComp) + '">' + titreBoite(_PDF_INTITULES.competencesComp) + listeR(etreR, 'k:', _PDF_INTITULES.competencesComp, 'b2') + '</div>' : '') +
      (savoirsR.length ? '<div class="rc-box rc-b3" data-rub="' + escR(_PDF_INTITULES.savoirs) + '">' + titreBoite(_PDF_INTITULES.savoirs) + listeR(savoirsR, 'sv:', _PDF_INTITULES.savoirs, 'b3') + '</div>' : '');
    // ----- Disposition LIBRE (plein ecran, « Regler l'en-tete et les rectangles ») : les quatre blocs de l'en-tete et les trois rectangles de competences se
    // deplacent, s'elargissent et se stylisent un par un, comme l'en-tete libre des autres modeles (memes gestes, memes cadres rouges).
    // Positions en % de la largeur (x, largeur) et en px (y).
    var defsR = { nom: { x: 0, y: 0, w: 40 }, coord: { x: 0, y: 44, w: 40 }, metier: { x: 46, y: 0, w: 54 }, accroche: { x: 46, y: 46, w: 54 } };
    var poiL = '<span class="poi-l" title="Tirer pour élargir ou rétrécir"></span>';
    var blcR = function (bl, inner, z, extra) {
      var dd = defsR[bl] || defsB[bl], pp = posE[bl] || dd, w = largE[bl] || dd.w;
      return '<div class="blc" data-bl="' + bl + '" style="left:' + pp.x + '%;top:' + pp.y + 'px;width:' + w + '%;--k:' + (echE[bl] || 1) + (z ? ';z-index:' + z : '') + '">' + inner + poiL + (extra || '') + '</div>';
    };
    var poiB = '<span class="poi-b" title="Tirer pour changer la hauteur de ce rectangle"></span>';
    var hautBlE = ent.hautBl || {};
    var defsB = { b1: { x: 0, y: 0, w: 62 }, b2: { x: 48, y: 28, w: 52 }, b3: { x: 12, y: 0, w: 66 } };
    var hautR = ent.haut || (accroche ? 150 : 110);
    // Bandeau doux derriere l'en-tete de Sobre rectangles (etape 4.4, famille 3) : la teinte et la forme sont dessinees par un pseudo-element qui deborde de l'en-tete (jusqu'au bord de la page), la mise en page de l'en-tete ne bouge pas.
    var rcBandeau = sobreR && entetePale;
    var rcBandeauCls = rcBandeau ? ' rc-bandeau tete-pale' + (enteteVague ? ' tete-vague' : '') : '';
    var teteR = '<div class="tete libre rc-tete' + rcBandeauCls + '" style="height:' + hautR + 'px" data-h0="' + hautR + '" data-disp="2" data-posc="' + (posE.coord ? 1 : 0) + '" data-posa="' + (posE.accroche ? 1 : 0) + '" data-hfixe="' + (ent.haut ? 1 : 0) + '">' +
      blcR('nom', '<div class="rc-plein rc-nom" style="width:100%;' + styBl('nom') + '">' + ed('nom', nomComplet) + '</div>') +
      blcR('coord', '<div class="rc-contour rc-coord" style="margin-top:0"><div class="coord" style="' + styBl('coord') + '">' + coordHtml + '</div></div>') +
      blcR('metier', '<div class="rc-plein rc-metier" style="width:100%;' + styBl('metier') + '">' + ed('metier', metier) + '</div>') +
      (accroche ? blcR('accroche', '<div class="rc-contour rc-accroche" style="margin:0;' + styBl('accroche') + '">' + ed('accroche', accroche) + '</div>') : '') +
      '<span class="poi-h" title="Tirer pour changer la hauteur de l’en-tête"></span></div>';
    var boiteLibre = function (bl, cls, titre, liste, prefixe, z) {
      // Hauteur choisie par la personne = hauteur MINIMALE : le rectangle grandit tout seul si son texte en a besoin (jamais de texte coupe).
      return blcR(bl, '<div class="rc-box ' + cls + '" data-rub="' + escR(titre) + '" data-mh="' + (hautBlE[bl] || 0) + '" style="' + (hautBlE[bl] ? 'min-height:' + hautBlE[bl] + 'px;' : '') + styBl(bl) + '">' + titreBoite(titre) + listeR(liste, prefixe, titre, bl) + '</div>', z, poiB);
    };
    // TACHE (P11, audit "La mise en page" 2026-09-28, retour Denis : "pouvoir poser
    // rectangle sur rectangle mais sans cacher le texte -- il faut rajouter quel
    // est le plan, 1er, 2e ou 3e") : z-index choisi par la personne (ent.plan[bl],
    // plein ecran de la maquette) -- reprend le rang naturel (b1=1, b2=2, b3=3) tant
    // qu'elle n'a jamais touche ce reglage, zero regression.
    var planE = ent.plan || {};
    var boxesLibre = ((faireR.length && !parCompR) ? boiteLibre('b1', 'rc-b1', _PDF_INTITULES.competencesPro, faireR, 'k:', planE.b1 || 1) : '') +
      (etreR.length ? boiteLibre('b2', 'rc-b2', _PDF_INTITULES.competencesComp, etreR, 'k:', planE.b2 || 2) : '') +
      (savoirsR.length ? boiteLibre('b3', 'rc-b3', _PDF_INTITULES.savoirs, savoirsR, 'sv:', planE.b3 || 3) : '');
    var hautB = ent.hautB || 200;
    var zoneBoxesLibre = boxesLibre ? '<div class="rc-boxes libre" style="height:' + hautB + 'px" data-h0="' + hautB + '" data-posb3="' + (posE.b3 ? 1 : 0) + '" data-posb2="' + ((posE.b2 || largE.b2) ? 1 : 0) + '" data-hfixe="' + (ent.hautB ? 1 : 0) + '">' + boxesLibre +
      '<span class="poi-h" title="Tirer pour changer la hauteur de la zone des rectangles"></span></div>' : '';
    var expR = (contenu.experiences || []).map(function (e) {
      var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (objetCV.experiences || []).indexOf(e);
      var per = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
      var lieuR = (afficherLieu && e.lieu) ? ' - <span class="lieu lieu-' + lieuStyle + '">' + escR(e.lieu) + '</span>' : '';
      var dR = per ? edDate('da:' + i, per) : '';
      var pR = '<b>' + ed('po:' + i, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); }) + '</b>' +
        (e.entreprise ? ' - ' + ed('en:' + i, e.entreprise, function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); }) : '') + lieuR;
      var ligneR = (positionDates === 'droite') ? '<div class="rc-ligne rc-flex"><span>' + pR + '</span>' + (dR ? '<span class="rc-date">' + dR + '</span>' : '') + '</div>'
        : (positionDates === 'sous') ? '<div class="rc-ligne">' + pR + '</div>' + (dR ? '<div class="rc-ligne rc-sous"><span class="rc-date">' + dR + '</span></div>' : '')
        : '<div class="rc-ligne"><span class="rc-date">' + dR + ' :</span> ' + pR + '</div>';
      return '<div class="fr-item rc-item" data-exp="' + i + '">' + ctl + ligneR +
        (sansMissionsFr ? '' : missionsHtml(e.missions, 'mi:' + i)) + '</div>';
    }).join('');
    var formR = (contenu.formations || []).map(function (f, fiPos) {
      var fi = _pdfIdxFormation(f, fiPos);
      var diplome = _pdfTexteDiplome(f);
      var det = _pdfFormationDetails(f, opts.formationAffiche);
      var missionsF = missionsFormationHtml(f, fi);
      if (posDatesForm === 'droite' || posDatesForm === 'sous') {
        var dRF = det.annee ? ed('fa:' + fi, det.annee) : '';
        var tRF = '<span style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + '</span>';
        var eRF = det.endroit ? ed('fr:' + fi, det.endroit) : '';
        var enLigneRF = (eRF && formLigne !== 'dessous') ? ' - ' + eRF : '';
        var dessousRF = (eRF && formLigne === 'dessous');
        var ligneRF = (posDatesForm === 'droite')
          ? '<div class="rc-ligne rc-flex"><span>' + tRF + enLigneRF + '</span>' + (dRF ? '<span class="rc-date">' + dRF + '</span>' : '') + '</div>' + (dessousRF ? '<div class="rc-ligne rc-sous">' + eRF + '</div>' : '')
          : '<div class="rc-ligne">' + tRF + enLigneRF + '</div>' + ((dRF || dessousRF) ? '<div class="rc-ligne rc-sous">' + (dessousRF ? eRF + (dRF ? ' : ' : '') : '') + '<span class="rc-date">' + dRF + '</span></div>' : '');
        return '<div class="rc-item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + ligneRF + missionsF + '</div>';
      }
      return '<div class="rc-item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + '<div class="rc-ligne">' + (det.annee ? '<span class="rc-date">' + ed('fa:' + fi, det.annee) + ' :</span> ' : '') +
        '<span style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + '</span>' + ((det.endroit && formLigne !== 'dessous') ? ' - ' + ed('fr:' + fi, det.endroit) : '') + '</div>' + ((det.endroit && formLigne === 'dessous') ? '<div class="rc-ligne rc-sous">' + ed('fr:' + fi, det.endroit) + '</div>' : '') + missionsF + '</div>';
    }).join('');
    var lgR = languesTxtR(contenu.langues);
    // Chaque rubrique a sa propre barre (elles n'etaient plus melangees sous « Centres d'interet »).
    var loisirsR = (contenu.loisirs || []).map(_pdfPremiereMajuscule);
    // Listes courtes (logiciels, langues, certifications, centres d'interet, informations) : sur DEUX colonnes quand la personne le demande (ou
    // que le bouton « Mise en page » le propose) pour gagner de la place ; chaque rubrique porte son data-rub (mesure des suggestions).
    var deuxColR = function (titre) { return (opts.listesDeuxColonnes || []).indexOf(titre) !== -1 ? ' rc-2col' : ''; };
    // sec() : chaque rubrique est une « rubrique reglable » (.rub-sec) : taille, interligne, espace et DEPLACEMENT a la souris dans le grand apercu (retour Denis 2026-10-01).
    var listeLosanges = function (titre, items) {
      return (items && items.length) ? sec(titre, barreR(titre, ({ 'Logiciels et outils': 'competences', 'Langues': 'langues', 'Certifications': 'certifications', 'Informations complémentaires': 'infos' })[titre] || null) +
        '<ul class="rc-lo' + deuxColR(titre) + '">' + items.map(function (x, k) { return '<li>' + ed('li:' + titre + ':' + k, x) + '</li>'; }).join('') + '</ul>') : '';
    };
    var persoR = (contenu.experiencesPersonnelles || []).concat(contenu.engagements || []).map(function (item) { var l = _pdfPersoCiteeLigne(item); return l.titre ? (l.titre + (l.details ? ' (' + l.details + ')' : '')) : ''; }).filter(Boolean);
    var secExpR = expR ? barreR(_PDF_INTITULES.experience, 'experience') + '<div class="rc-lignes">' + expR + '</div>' : '';
    var secFormR = formR ? barreR(_PDF_INTITULES.formations, 'formations') + '<div class="rc-lignes">' + formR + '</div>' : '';
    // Le bas du CV (experiences, formations, rubriques courtes) est compose en LIGNES de 1 a 3 rubriques, comme les autres modeles a une colonne : la personne peut
    // deplacer toutes ces rubriques a la souris et en mettre deux ou trois sur la meme ligne (retour Denis 2026-10-01 : « je ne dois pas etre limite »).
    // L'ordre de depart est celui d'avant (experiences, formations, certifications, experience personnelle, logiciels, langues, centres d'interet, informations).
    var rubR = {
      exp: function () { return secExpR ? sec(_PDF_INTITULES.experience, secExpR) : ''; },
      form: function () { return secFormR ? sec(_PDF_INTITULES.formations, secFormR) : ''; },
      certifs: function () { return listeLosanges(_PDF_INTITULES.certifications, contenu.certifications); },
      perso: function () { return persoR.length ? sec(_PDF_INTITULES.experiencePerso, barreR(_PDF_INTITULES.experiencePerso, 'engagements') + '<ul class="rc-lo">' + persoR.map(function (x, k) { return '<li>' + ed('ep:' + k, x) + '</li>'; }).join('') + '</ul>') : ''; },
      logi: function () { return listeLosanges(_PDF_INTITULES.logiciels, contenu.logiciels); },
      langues: function () { return listeLosanges(_PDF_INTITULES.langues, lgR); },
      centres: function () { return loisirsR.length ? sec(_PDF_INTITULES.loisirs, barreR(_PDF_INTITULES.loisirs, 'loisirs') + '<ul class="rc-lo' + deuxColR(_PDF_INTITULES.loisirs) + '">' + loisirsR.map(function (x, k) { return '<li>' + ed('li:Centres d’intérêt:' + k, x) + '</li>'; }).join('') + '</ul>') : ''; },
      infos: function () { return listeLosanges(_PDF_INTITULES.infos, infosCompAff); }
    };
    var corpsLignesR = function () {
      var lignesR = (formAvant ? ['form', 'exp'] : ['exp', 'form']).concat(['certifs', 'perso', 'logi', 'langues', 'centres', 'infos']).map(function (k) { return [k]; });
      if (perso && Array.isArray(opts.lignesUneColonne) && opts.lignesUneColonne.length) {
        var vusR = {}; lignesR = [];
        opts.lignesUneColonne.forEach(function (l) {
          var ks = (l || []).filter(function (k) { return rubR[k] && !vusR[k]; });
          ks.forEach(function (k) { vusR[k] = true; });
          if (ks.length) { lignesR.push(ks.slice(0, 3)); }
        });
        ['exp', 'form', 'certifs', 'perso', 'logi', 'langues', 'centres', 'infos'].forEach(function (k) { if (!vusR[k]) { vusR[k] = true; lignesR.push([k]); } });
      }
      return '<div class="corps">' + lignesR.map(function (ks) {
        var ksExp = (ks.length === 2 && ks.indexOf('exp') !== -1);
        if (ksExp) { ks = ['exp', ks[0] === 'exp' ? ks[1] : ks[0]]; }   // l'experience a gauche, sur 60 % de la ligne
        var htmls = ks.map(function (k) { return rubR[k](); }).filter(Boolean);
        if (!htmls.length) { return ''; }
        var contenuLigne = htmls.length === 1 ? htmls[0] : '<div class="paire' + (htmls.length === 3 ? ' trois' : '') + '"' + ((ksExp && htmls.length === 2) ? ' style="grid-template-columns:3fr 2fr"' : '') + '>' + htmls.map(function (h) { return '<div>' + h + '</div>'; }).join('') + '</div>';
        return '<div class="rub-l rub-' + ks[0] + '">' + contenuLigne + '</div>';
      }).join('') + '</div>';
    };
    var corpsR =
      (enteteLibre ? teteR : (      '<div class="rc-haut' + rcBandeauCls + '">' +
        '<div class="rc-col"><div class="rc-plein rc-nom"' + attrBl('nom') + '>' + ed('nom', nomComplet) + '</div>' +
        '<div class="rc-contour rc-coord"><div class="coord"' + attrBl('coord') + '>' + coordHtml + '</div></div></div>' +
        '<div class="rc-col rc-col-d"><div class="rc-plein rc-metier"' + attrBl('metier') + '>' + ed('metier', metier) + '</div>' +
        (accroche ? '<div class="rc-contour rc-accroche"' + attrBl('accroche') + '>' + ed('accroche', accroche) + '</div>' : '') + '</div>' +
      '</div>')) +
      (blocsCompR ? barreR(_PDF_INTITULES.competences, 'competences') + (enteteLibre ? zoneBoxesLibre : '<div class="rc-boxes">' + blocsCompR + '</div>') : '') +
      (parCompR ? barreR(_PDF_INTITULES.competencesEnAction, 'competences') + themesHtml() : '') +
      corpsLignesR();
    var cssR =
'  :root { --kh: ' + kh + '; --cv: ' + (sobreR ? (opts.sobreCouleurs ? 'color-mix(in srgb, ' + couleur + ' 80%, #20262e)' : 'color-mix(in srgb, ' + couleur + ' 40%, #20262e)') : couleur) + '; --tt: ' + tailleTitres + 'px; }' +
'  * { box-sizing: border-box; }' +
'  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
'  .page-a4.cv { position: relative; width: 210mm; min-height: 297mm; margin: 24px auto; background: #fff; color: #1c2430; box-shadow: 0 2px 10px rgba(0,0,0,.18); font-family: ' + police + '; font-size: ' + tailleTexte.toFixed(2) + 'px; line-height: ' + interligne.toFixed(3) + '; padding: ' + pad + '; }' +
'  .cv-rect .rc-haut { display: grid; grid-template-columns: 1fr 1.25fr; gap: 14px 24px; align-items: start; margin-bottom: 14px; }' +
(rcBandeau ? '  .cv-rect.sobre { --pale: color-mix(in srgb, var(--cv) 14%, #ffffff); }  .cv-rect.sobre.sobre-couleur { --pale: color-mix(in srgb, var(--cv) 24%, #ffffff); }' +
  '  .cv-rect .rc-bandeau { position: relative; }  .cv-rect .rc-bandeau > * { position: relative; z-index: 1; }' +
  '  .cv-rect .rc-bandeau::before { content: ""; position: absolute; z-index: 0; top: -' + pad + '; left: -' + pad + '; right: -' + pad + '; bottom: -10px; background: var(--pale) !important; ' + (enteteVague ? (polyHaut ? 'clip-path: ' + polyHaut + '; ' : '') + bandeauAvant : 'border-bottom: 1px solid var(--cv);') + ' }' : '') +
'  .cv-rect .rc-plein { background: var(--cv); color: #fff; font-weight: 700; text-align: center; border-radius: 12px; padding: 6px 12px; }' +
'  .cv-rect .rc-contour { border: 1.5px solid var(--cv); border-radius: 16px; padding: 10px 14px; margin-top: 12px; }' +
'  .cv-rect .rc-nom { font-size: calc(17px * var(--k, 1) * var(--kh, 1)); width: 78%; }' +
'  .cv-rect .rc-metier { font-size: calc(15px * var(--k, 1) * var(--kh, 1)); }' +
'  .cv-rect .rc-col-d .rc-contour { margin-left: 4%; margin-right: 4%; text-align: center; }' +
'  .cv-rect .rc-accroche { font-size: calc(12.5px * var(--k, 1) * var(--kh, 1)); }' +
'  .cv-rect .coord { font-size: calc(12px * var(--k, 1) * var(--kh, 1)); line-height: 1.55; word-break: break-word; }' +
'  .cv .coord div::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 2px; background: var(--cv); opacity: .8; }' +
// Retour de Denis (2026-10-10) : un courriel long ne doit pas laisser le carré seul sur sa ligne ni dépasser de la colonne : il se coupe à la largeur, à côté du carré.
'  .cv .coord div { overflow-wrap: anywhere; } .cv .coord [data-ed="co:email"] { word-break: normal; overflow-wrap: anywhere; }' +
'  .cv.sans-icoc .coord div::before { display: none; }' +
'  .cv .icone-ligne { width: 0.85em; height: 0.85em; vertical-align: -0.1em; margin-right: 0.32em; flex-shrink: 0; }' +
'  .cv-rect .rc-ico .icone-ligne { width: 1.1em; height: 1.1em; margin: 0 8px 0 0; vertical-align: -0.2em; }' +
'  .cv-rect.agrandir .rc-barre { font-size: calc(var(--tt, 13px) * 1.27 * 1.2); }' +
'  .cv-rect.justif .rc-item li, .cv-rect.justif .rc-accroche { text-align: justify; }' +
'  .cv-rect .rc-barre { background: var(--cv); color: #fff; font-weight: 700; text-align: center; font-size: calc(var(--tt, 13px) * 1.2); border-radius: 12px; padding: ' + (opts.barresFines ? '4px' : '5px') + ' 12px; margin: ' + (opts.barresFines ? Math.min(9, Math.max(8, Math.round(16 * esp * multParas))) : Math.max(8, Math.round(16 * esp * multParas))) + 'px 0 ' + (opts.barresFines ? Math.min(6, Math.max(6, Math.round(12 * esp))) : Math.max(6, Math.round(12 * esp))) + 'px; }' +
'  .cv-rect .rc-boxes { display: grid; grid-template-columns: 100%; padding: 4px 0 6px; }' +
'  .cv-rect .paire { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }' +
'  .cv-rect .paire.trois { grid-template-columns: 1fr 1fr 1fr; gap: 14px; }' +
'  .cv-rect .paire > div, .cv-rect .rub-sec { min-width: 0; }' +
'  .cv-rect .rc-box { background: #fff; border: 1.5px solid var(--cv); border-radius: 18px; padding: 10px 16px 10px 14px; position: relative; }' +
'  .cv-rect .rc-b1 { grid-column: 1; grid-row: 1; width: 62%; justify-self: start; align-self: start; z-index: 1; }' +
'  .cv-rect .rc-b2 { grid-column: 1; grid-row: 1; width: 52%; justify-self: end; align-self: start; margin-top: 28px; z-index: 2; }' +
'  .cv-rect .rc-b3 { grid-column: 1; grid-row: 2; width: 66%; justify-self: start; margin-left: 12%; margin-top: -16px; z-index: 3; }' +
'  .cv-rect .rc-b1:only-child, .cv-rect .rc-b2:only-child, .cv-rect .rc-b3:only-child { grid-row: auto; margin: 0; }' +
'  .cv-rect .rc-boxt { font-weight: 700; font-size: .92em; color: var(--cv); margin-bottom: 3px; }' +
'  .cv-rect .rc-fl { list-style: none; margin: 0; padding: 0; }' +
'  .cv-rect .rc-fl li { padding-left: 22px; text-indent: -22px; margin-bottom: 1px; }' +
'  .cv-rect .rc-fl li::before { content: "\\27A2"; display: inline-block; width: 22px; text-indent: 0; padding-left: 4px; }' +
'  .cv-rect .rc-lignes { padding: 0 4px; }' +
'  .cv-rect .rc-item { margin-bottom: ' + Math.max(2, Math.round(5 * esp * multParas)) + 'px; position: relative; }' +
'  .cv-rect .rc-date { font-weight: 400; }' +
'  .cv-rect .rc-flex { display: flex; justify-content: space-between; gap: 12px; }' +
'  .cv-rect .rc-flex .rc-date { white-space: nowrap; }' +
'  .cv-rect .rc-sous { font-size: .92em; }' +
'  .cv-rect .rc-item ul { margin: 2px 0 0 0; padding-left: 28px; font-size: .92em; }' +
'  .cv-rect .rc-lo { list-style: none; margin: 0; padding: 0 4px; }' +
'  .cv-rect .rc-lo li { padding-left: 24px; text-indent: -24px; margin-bottom: 3px; }' +
'  .cv-rect .rc-lo li::before { content: "\\2756"; display: inline-block; width: 24px; text-indent: 0; padding-left: 6px; }' +
'  .cv-rect .rc-lo.rc-2col, .cv-rect .rc-fl.rc-2col { column-count: 2; column-gap: 14px; }' +
'  .cv-rect .rc-fl.rc-2col li { break-inside: avoid; }' +
'  .cv-rect .rc-fl.rc-pu-rond li::before { content: "\\25CF"; }' +
'  .cv-rect .rc-fl.rc-pu-carre li::before { content: "\\25A0"; }' +
'  .cv-rect .rc-fl.rc-pu-coche li::before { content: "\\2713"; }' +
'  .cv-rect .rc-fl.rc-pu-losange li::before { content: "\\25C6"; }' +
'  .cv-rect .rc-fl.rc-pu-aucune li { padding-left: 0; text-indent: 0; }' +
'  .cv-rect .rc-fl.rc-pu-aucune li::before { content: none; display: none; }' +
'  .cv-rect .rc-lo.rc-2col li { break-inside: avoid; }' +
'  .cv .theme { font-weight: 700; margin: 6px 0 1px; }' +
'  .cv .src { color: #4b5866; font-size: .88em; }' +
'  .cv .meta { color: #4b5866; }' +
'  .cv b, .cv .gras { font-weight: 700; }' +
'  .cv .lieu-italique { font-style: italic; }' +
'  .cv .lieu-gris { color: #6b7684; }' +
'  .cv .ctl-exp { position: absolute; right: -2px; top: -3px; display: none; gap: 2px; z-index: 4; }' +
'  .cv .pill .x, .cv li .x { display: none; }' +
(enteteLibre ? '  .cv .tete.libre { display: block; position: relative; padding: 0 !important; }' +
'  .cv .tete.libre[data-disp="4"] .metier, .cv .tete.libre[data-disp="4"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="4"] .nom, .cv .tete.libre[data-disp="4"] .metier { font-weight: 700; }' +
'  .cv .tete.libre[data-disp="4"] .photo-mq { width: 84px; height: 84px; margin: 6px 0 4px 0; }' +
(enteteEmpile ? ('  .cv .tete.libre[data-disp="5"] .metier, .cv .tete.libre[data-disp="5"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"], .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] { display: flex; align-items: center; gap: 16px; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"] .nom, .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] .nom { margin: 0; text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .photo-mq { width: 64px; height: 64px; margin: 0; flex: none; }') : '') +
'  .cv-rect .tete.libre { margin-bottom: 14px; }' +
'  .cv .tete.libre > .blc, .cv-rect .rc-boxes.libre > .blc { position: absolute; }' +
'  .cv-rect .rc-boxes.libre { display: block; position: relative; padding: 0; margin-bottom: 8px; }' +
'  .cv-rect .rc-boxes.libre .rc-box { width: 100%; margin: 0; }' +
'  .cv-rect .tete.libre .rc-nom, .cv-rect .tete.libre .rc-metier { width: 100%; }' +
'  .cv .poi-l, .cv .poi-h { display: none; position: absolute; z-index: 6; touch-action: none; }' +
'  .cv .poi-l { top: 0; right: -16px; bottom: 0; width: 32px; cursor: ew-resize; border-radius: 8px; }' +
'  .cv .poi-l::after { content: ""; position: absolute; top: 50%; right: 11px; transform: translateY(-50%); width: 7px; height: 44px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px #fff; }' +
'  .cv .poi-h { left: 0; right: 0; bottom: -16px; height: 32px; cursor: ns-resize; border-radius: 8px; }' +
'  .cv .poi-h::after { content: ""; position: absolute; left: 50%; bottom: 11px; transform: translateX(-50%); height: 7px; width: 56px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px #fff; }' +
'  .cv .poi-l:hover, .cv .poi-h:hover { background: rgba(31,90,168,.12); }' +
'  .cv .poi-l:hover::after, .cv .poi-h:hover::after, .cv .poi-l:active::after, .cv .poi-h:active::after { background: #1f5aa8; }' +
'  .cv .poi-b { display: none; position: absolute; left: 0; right: 0; bottom: -14px; height: 28px; z-index: 6; cursor: ns-resize; border-radius: 8px; touch-action: none; }' +
'  .cv .poi-b::after { content: ""; position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); height: 7px; width: 44px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px #fff; }' +
'  .cv .poi-b:hover::after, .cv .poi-b:active::after { background: #1f5aa8; }' +
'  @media print { .cv .poi-l, .cv .poi-h, .cv .poi-b { display: none !important; } .cv [data-bl] { outline: none !important; background: none !important; } }' : '') +
(sobreR ? '  .cv-rect.sobre .rc-plein { background: transparent; color: var(--cv); border: 1.5px solid var(--cv); }' +
'  .cv-rect.sobre .rc-barre { background: transparent; color: var(--cv); text-align: left; border-radius: 0; padding: 2px 2px 3px; border-bottom: 1.5px solid var(--cv); }' +
'  .cv-rect.sobre .rc-contour, .cv-rect.sobre .rc-box { border-width: 1px; }' +
'  .cv-rect.sobre .rc-boxt { color: #20262e; }' +
'  .cv-rect.sobre .rc-lo li::before, .cv-rect.sobre .rc-fl li::before { color: var(--cv); }' : '') +
(eviterTitreSeul ? '  .cv-rect .rc-barre { break-after: avoid; }' : '') +
'  @media print { .page-a4.cv { margin: 0 auto; box-shadow: none; } .cv .rc-item, .cv .rc-box { break-inside: avoid; } }' +
'';
    var classesR = ['page-a4', 'cv', 'cv-rect'];
    if (sobreR) { classesR.push('sobre'); }
    if (sobreR && opts.sobreCouleurs) { classesR.push('sobre-couleur'); }
    if (rcBandeau) { classesR.push('bandeau-pale', 'bord-bandeau-choix'); }
    if (opts.titresAgrandis) { classesR.push('agrandir'); }
    if (justifie) { classesR.push('justif'); }
    if (!(petitsCarres && !iconesCoord)) { classesR.push('sans-icoc'); }
    return { css: cssR + _pdfCssCouleursZones(opts.couleursZones, opts.zonesLiees) + _pdfCssTypoCommune(opts), pageHtml: '<div class="' + classesR.join(' ') + '">' + corpsR + '</div>', nomComplet: nomComplet, largeurPage: '210mm', hauteurPage: '297mm' };
  }

  if (friseFam || g === 'photo' || g === 'sobre-photo') {
    var sansRetiree = function (l) { return l.filter(function (x) { return retirees.indexOf(x) === -1; }); };
    var ligneFr = function (id, t) { return '<div class="fr-b">' + ed(id, t) + '</div>'; };
    var lignesFr = function (prefixe, liste) { return liste.map(function (x, i) { return ligneFr(prefixe + i, x); }).join(''); };
    var lignesComp = function (liste) { return liste.map(function (x) { return ligneFr('k:' + x, x); }).join(''); };
    var languesTxt = (contenu.langues || []).map(function (l) { return (l && l.langue) ? (l.langue + (l.niveau ? ' - ' + l.niveau : '')) : String(l); });
    var latFr = (photoUrl ? '<img class="fr-photo" src="' + _pdfEscaperHtml(photoUrl) + '" alt="Photo">' : '') + (enteteLibre ? '' : '<div class="coord"' + attrBl('coord') + '>' + coordHtml + '</div>') +
      // TACHE (J4, 2026-09-28) : data-rub ajoute a chaque <h3>, meme raison que barreR()/phH() plus haut.
      (sansRetiree(competencesComp).length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.competencesComp) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.competencesComp)) + '</h3>' + lignesComp(sansRetiree(competencesComp)) : '') +
      ((contenu.logiciels || []).length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.logiciels) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.logiciels)) + '</h3>' + lignesFr('li:Logiciels et outils:', contenu.logiciels) : '') +
      (languesTxt.length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.langues) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.langues)) + '</h3>' + lignesFr('li:Langues:', languesTxt) : '') +
      ((contenu.certifications || []).length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.certifications) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.certifications)) + '</h3>' + lignesFr('li:Certifications:', contenu.certifications) : '') +
      ((contenu.loisirs || []).length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.loisirs) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.loisirs)) + '</h3>' + lignesFr('li:Centres d’intérêt:', (contenu.loisirs || []).map(_pdfPremiereMajuscule)) : '') +
      (infosCompAff.length ? '<h3 data-rub="' + _pdfEscaperHtml(_PDF_INTITULES.infos) + '">' + _pdfEscaperHtml(_pdfLibelle(_PDF_INTITULES.infos)) + '</h3>' + lignesFr('li:Informations complémentaires:', infosCompAff) : '');
    var nomMetierFr = '<div class="fr-nom"' + attrBl('nom') + '>' + ed('nom', nomComplet) + '</div><div class="fr-metier"' + attrBl('metier') + '>' + ed('metier', metier) + '</div>';
    var accrocheFr = accroche ? '<p class="fr-accroche"' + attrBl('accroche') + '>' + ed('accroche', accroche) + '</p>' : '';
    var enteteFr = enteteLibre ? tete : ((g === 'sobre-frise') ? ('<div class="fr-bandeau large' + frBandeauCls + '">' + nomMetierFr + '</div>' + accrocheFr) : (nomMetierFr + accrocheFr));
    var parCompFr = parComp;
    var sansMissionsFr = parComp && opts.modePresentation === 'C';
    var lieuFr = function (e) { var l = afficherLieu ? e.lieu : ''; return l ? ' <span class="lieu lieu-' + lieuStyle + '">' + _pdfEscaperHtml(l) + '</span>' : ''; };
    var itemsExpFr = (contenu.experiences || []).map(function (e) {
      var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (objetCV.experiences || []).indexOf(e);
      var per = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
      var dFr = per ? edDate('da:' + i, per) : '';
      var pFr = ed('po:' + i, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); });
      var eFr = '<span class="fr-ent">' + ed('en:' + i, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); }) + '</span>' + lieuFr(e);
      var teteFr = (positionDates === 'avant') ? '<div class="fr-poste">' + (dFr ? '<span class="fr-d">' + dFr + '</span> ' : '') + pFr + '</div><div class="fr-meta">' + eFr + '</div>'
        : (positionDates === 'droite') ? '<div class="fr-poste fr-flex"><span>' + pFr + '</span>' + (dFr ? '<span class="fr-d">' + dFr + '</span>' : '') + '</div><div class="fr-meta">' + eFr + '</div>'
        : '<div class="fr-poste">' + pFr + '</div><div class="fr-meta">' + dFr + ' ' + eFr + '</div>';
      return '<div class="fr-item" data-exp="' + i + '">' + ctl + teteFr +
        (sansMissionsFr ? '' : missionsHtml(e.missions, 'mi:' + i)) + '</div>';
    }).join('');
    var itemsFormFr = (contenu.formations || []).map(function (f, fiPos) {
      var fi = _pdfIdxFormation(f, fiPos);
      var diplome = _pdfTexteDiplome(f);
      var det = _pdfFormationDetails(f, opts.formationAffiche);
      var missionsF = missionsFormationHtml(f, fi);
      if (posDatesForm === 'avant' || posDatesForm === 'droite') {
        var dFF = det.annee ? ed('fa:' + fi, det.annee) : '';
        var eFF = det.endroit ? '<span class="fr-ent">' + ed('fr:' + fi, det.endroit) + '</span>' : '';
        var tFF = ed('fd:' + fi, diplome);
        var teteFF = (posDatesForm === 'avant')
          ? '<div class="fr-poste" style="' + styleTitreFormation(f) + '">' + (dFF ? '<span class="fr-d">' + dFF + '</span> ' : '') + tFF + '</div>' + (eFF ? '<div class="fr-meta">' + eFF + '</div>' : '')
          : '<div class="fr-poste fr-flex" style="' + styleTitreFormation(f) + '"><span>' + tFF + '</span>' + (dFF ? '<span class="fr-d">' + dFF + '</span>' : '') + '</div>' + (eFF ? '<div class="fr-meta">' + eFF + '</div>' : '');
        return '<div class="fr-item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + teteFF + missionsF + '</div>';
      }
      return '<div class="fr-item"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + '<div class="fr-poste" style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + (formLigne === 'ligne' ? ' <span style="font-weight:400">- ' + ed('fa:' + fi, det.annee) + (det.endroit ? ', ' + ed('fr:' + fi, det.endroit) : '') + '</span>' : '') + '</div>' +
        (formLigne === 'ligne' ? '' : '<div class="fr-meta"><span>' + ed('fa:' + fi, det.annee) + '</span> <span class="fr-ent">' + (det.endroit ? ed('fr:' + fi, det.endroit) : '') + '</span></div>') + missionsF + '</div>';
    }).join('');
    var persoItems = (contenu.experiencesPersonnelles || []).concat(contenu.engagements || []);
    var itemsPersoFr = persoItems.map(function (item, pi) {
      if (typeof item === 'string') { return '<div class="fr-item"><div class="fr-poste">' + ed('ep:' + pi, item) + '</div></div>'; }
      var titrePerso = (item && (item.intitule || item.texte)) || '';
      var periodePerso = _pdfFormaterPeriode(item && item.dateDebut, item && item.dateFin, 'perso');
      if (posDatesPerso === 'avant' || posDatesPerso === 'droite') {
        var dPF2 = periodePerso ? edDate('dp:' + pi, periodePerso) : '';
        var tPF2 = ed('ep:' + pi, titrePerso, function (x) { return _pdfSpanStylePartie(x, styleParties.poste); });
        var tetePF = (posDatesPerso === 'avant')
          ? '<div class="fr-poste">' + (dPF2 ? '<span class="fr-d">' + dPF2 + '</span> ' : '') + tPF2 + '</div>'
          : '<div class="fr-poste fr-flex"><span>' + tPF2 + '</span>' + (dPF2 ? '<span class="fr-d">' + dPF2 + '</span>' : '') + '</div>';
        return '<div class="fr-item">' + tetePF + _pdfPersoEndroitHtml(item) + ((item && item.detail) ? '<div class="meta">' + ed('ed:' + pi, item.detail) + '</div>' : '') + missionsHtml(item && item.missions, 'em:' + pi) + '</div>';
      }
      return '<div class="fr-item"><div class="fr-poste">' + ed('ep:' + pi, titrePerso, function (x) { return _pdfSpanStylePartie(x, styleParties.poste); }) + '</div>' +
        (periodePerso ? '<div class="fr-meta">' + edDate('dp:' + pi, periodePerso) + '</div>' : '') + _pdfPersoEndroitHtml(item) +
        ((item && item.detail) ? '<div class="meta">' + ed('ed:' + pi, item.detail) + '</div>' : '') + missionsHtml(item && item.missions, 'em:' + pi) + '</div>';
    }).join('');
    // ---------- « Photo et frise » (modele du CV de Denis, 2026-09-25) : colonne de gauche avec la photo et, juste dessous, le nom ;
    // colonne de droite : titre du CV centre, rubriques a pictogramme, experiences sur une frise (dates a gauche du trait).
    // Existe en Créatif (gabarit « photo ») et en Sobre (« sobre-photo », teinte assombrie). Meme contenu que « Colonne et frise ».
    if (!friseFam) {
      var escPh = _pdfEscaperHtml;
      // TACHE (J4, 2026-09-28) : data-rub ajoute ici, meme raison que barreR() plus haut.
      var phLh = function (cle) { return '<div class="ph-lh" data-rub="' + escPh(cle) + '">' + escPh(_pdfLibelle(cle)) + '</div>'; };
      var phH = function (cle, ico) { return '<div class="ph-h" data-rub="' + escPh(cle) + '">' + ((ico && icones) ? '<span class="ph-ico">' + _pdfIconeSvg(ico) + '</span>' : '') + '<span>' + escPh(_pdfLibelle(cle)) + '</span></div>'; };
      var phListe = function (prefixe, liste) { return liste.map(function (x, i) { return '<div class="ph-li">' + ed(prefixe + i, x) + '</div>'; }).join(''); };
      var phDates = function (per, id) {
        if (!per) { return ''; }
        return ed(id, per, function (x) {
          var p = String(x).split(' - '), sd = function (y) { return _pdfSpanStylePartie(y, styleParties.dates); };
          return p.length === 2 ? sd(p[0]) + '<br>' + sd('à ' + p[1]) : sd(x);
        });
      };
      var phPhoto = photoUrl ? '<img class="ph-photo" src="' + escPh(photoUrl) + '" alt="Photo">' : '';
      var phComp = sansRetiree(competencesPro), phAtouts = sansRetiree(competencesComp);
      var latPh = phPhoto + '<div class="ph-nom"' + attrBl('nom') + '>' + ed('nom', nomComplet) + '</div>' +
        '<div class="ph-lat-corps">' +
        phLh('Contact') + '<div class="coord"' + attrBl('coord') + '>' + coordHtml + '</div>' +
        ((phComp.length && !parCompFr) ? phLh(_PDF_INTITULES.competencesPro) + phComp.map(function (x) { return '<div class="ph-li">' + ed('k:' + x, x) + '</div>'; }).join('') : '') +
        (phAtouts.length ? phLh(_PDF_INTITULES.competencesComp) + phAtouts.map(function (x) { return '<div class="ph-li">' + ed('k:' + x, x) + '</div>'; }).join('') : '') +
        ((contenu.logiciels || []).length ? phLh(_PDF_INTITULES.logiciels) + '<div class="ph-li">' + ed('li:Logiciels et outils:tous', contenu.logiciels.join(', ')) + '</div>' : '') +
        (languesTxt.length ? phLh(_PDF_INTITULES.langues) + phListe('li:Langues:', languesTxt) : '') +
        ((contenu.certifications || []).length ? phLh(_PDF_INTITULES.certifications) + phListe('li:Certifications:', contenu.certifications) : '') +
        ((contenu.loisirs || []).length ? phLh(_PDF_INTITULES.loisirs) + phListe('li:Centres d’intérêt:', (contenu.loisirs || []).map(_pdfPremiereMajuscule)) : '') +
        (infosCompAff.length ? phLh(_PDF_INTITULES.infos) + phListe('li:Informations complémentaires:', infosCompAff) : '') +
        '</div>';
      var itemsExpPh = (contenu.experiences || []).map(function (e) {
        var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (objetCV.experiences || []).indexOf(e);
        var per = _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp');
        var pPh = ed('po:' + i, _pdfPosteAvecStage(e), function (x) { return _pdfSpanStylePartie(x, styleParties.poste); });
        var ePh = ed('en:' + i, e.entreprise || '', function (x) { return _pdfSpanStylePartie(x, styleParties.entreprise); }) + lieuFr(e);
        var dUne = per ? edDate('da:' + i, per) : '';
        if (positionDates === 'avant') {
          return '<div class="fr-item ph-item" data-exp="' + i + '">' + ctl +
            '<div class="ph-dates">' + phDates(per, 'da:' + i) + '</div>' +
            '<div class="ph-corps"><div class="ph-poste">' + pPh + '</div><div class="ph-ent">' + ePh + '</div>' +
            (sansMissionsFr ? '' : missionsHtml(e.missions, 'mi:' + i)) + '</div></div>';
        }
        return '<div class="fr-item ph-item ph-plat" data-exp="' + i + '">' + ctl +
          '<div class="ph-corps">' +
          ((positionDates === 'droite')
            ? '<div class="ph-ligne"><div class="ph-poste">' + pPh + '</div>' + (dUne ? '<span class="ph-dd">' + dUne + '</span>' : '') + '</div><div class="ph-ent">' + ePh + '</div>'
            : '<div class="ph-poste">' + pPh + '</div><div class="ph-ent">' + ePh + '</div>' + (dUne ? '<div class="ph-dd ph-dd-sous">' + dUne + '</div>' : '')) +
          (sansMissionsFr ? '' : missionsHtml(e.missions, 'mi:' + i)) + '</div></div>';
      }).join('');
      var itemsFormPh = (contenu.formations || []).map(function (f, fiPos) {
        var fi = _pdfIdxFormation(f, fiPos);
        var diplome = _pdfTexteDiplome(f);
        var det = _pdfFormationDetails(f, opts.formationAffiche);
        var missionsF = missionsFormationHtml(f, fi);
        if (posDatesForm === 'droite' || posDatesForm === 'sous') {
          var dPF = det.annee ? ed('fa:' + fi, det.annee) : '';
          var ePF = det.endroit ? ed('fr:' + fi, det.endroit) : '';
          var tPF = '<div class="ph-poste" style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + '</div>';
          var cPF = (posDatesForm === 'droite')
            ? '<div class="ph-ligne">' + tPF + (dPF ? '<span class="ph-dd">' + dPF + '</span>' : '') + '</div>' + (ePF ? '<div class="ph-ent">' + ePF + '</div>' : '')
            : tPF + (ePF ? '<div class="ph-ent">' + ePF + '</div>' : '') + (dPF ? '<div class="ph-dd ph-dd-sous">' + dPF + '</div>' : '');
          return '<div class="ph-item ph-form ph-plat"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + '<div class="ph-corps">' + cPF + missionsF + '</div></div>';
        }
        return '<div class="ph-item ph-form"' + attrFormation(f) + ' style="' + espFormStyle + '">' + ctl + '<div class="ph-dates">' + ed('fa:' + fi, det.annee) + '</div>' +
          '<div class="ph-corps ph-sans-ligne"><div class="ph-poste" style="' + styleTitreFormation(f) + '">' + ed('fd:' + fi, diplome) + ((det.endroit && formLigne === 'ligne') ? ' <span style="font-weight:400">- ' + ed('fr:' + fi, det.endroit) + '</span>' : '') + '</div>' +
          ((det.endroit && formLigne !== 'ligne') ? '<div class="ph-ent">' + ed('fr:' + fi, det.endroit) + '</div>' : '') + missionsF + '</div></div>';
      }).join('');
      var secExpPh = itemsExpPh ? phH(_PDF_INTITULES.experience, 'experience') + '<div class="ph-frise">' + itemsExpPh + '</div>' : '';
      var secFormPh = itemsFormPh ? phH(_PDF_INTITULES.formations, 'formations') + '<div class="ph-frise">' + itemsFormPh + '</div>' : '';
      var mainPh = '<div class="ph-metier"' + attrBl('metier') + '>' + ed('metier', metier) + '</div>' +
        (accroche ? '<p class="ph-accroche"' + attrBl('accroche') + '>' + ed('accroche', accroche) + '</p>' : '') +
        (parCompFr ? phH(_PDF_INTITULES.competencesEnAction, 'competences') + themesHtml() : '') +
        (formAvant ? secFormPh + secExpPh : secExpPh + secFormPh) +
        (itemsPersoFr ? phH(_PDF_INTITULES.experiencePerso, 'engagements') + '<div class="ph-perso">' + itemsPersoFr + '</div>' : '');
      var accentPh = (g === 'sobre-photo') ? (opts.sobreCouleurs ? 'color-mix(in srgb, var(--cv) 80%, #20262e)' : 'color-mix(in srgb, var(--cv) 40%, #20262e)') : 'var(--cv)';
      var cssPh =
'  :root { --kh: ' + kh + '; --cv: ' + couleur + '; --tt: ' + tailleTitres + 'px; }' +
'  * { box-sizing: border-box; }' +
'  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
'  .page-a4.cv { position: relative; width: 210mm; min-height: 297mm; margin: 24px auto; background: #fff; color: #1c2430; box-shadow: 0 2px 10px rgba(0,0,0,.18); font-family: ' + police + '; font-size: ' + tailleTexte.toFixed(2) + 'px; line-height: ' + interligne.toFixed(3) + '; padding-bottom: 0; }' +
'  .cv-photo { --ph-a: ' + accentPh + '; --ph-a2: color-mix(in srgb, var(--ph-a) 78%, #000); }' +
'  .cv-photo .ph-grille { display: grid; grid-template-columns: 32% 1fr; min-height: 296.5mm; }' +
'  .cv-photo .ph-lat, .cv-photo .ph-main { min-width: 0; }' +
'  .cv-photo .ph-lat { ' + (g === 'sobre-photo' ? 'background: #f1f2f4; ' : '') + 'border-right: 2px solid var(--ph-a); padding-bottom: 20px; }' +
'  .cv-photo .ph-photo { display: block; width: 68%; height: 136px; object-fit: cover; object-position: center 20%; margin: 0 auto; }' +
'  .cv-photo .ph-nom { text-align: center; font-weight: 700; font-size: calc(16px * var(--k, 1) * var(--kh, 1)); color: var(--ph-a); padding: 8px 10px 4px; }' +
'  .cv-photo .ph-lat { font-size: .86em; line-height: 1.28; }' +
'  .cv-photo .ph-lat-corps { padding: 4px 8px 0 12px; }' +
'  .cv-photo .ph-lh { display: flex; align-items: center; gap: 6px; text-transform: uppercase; font-weight: 700; letter-spacing: .04em; font-size: calc(var(--tt, 13px) * 1.12); color: var(--ph-a); margin: 12px 0 4px; }' +
'  .cv-photo .ph-lh::before { content: ""; width: 16px; height: 2px; background: var(--ph-a); flex: none; }' +
'  .cv-photo .ph-li { padding-left: 10px; text-indent: -10px; margin-bottom: 2px; overflow-wrap: break-word; }' +
'  .cv-photo .ph-li::before { content: "• "; }' +
'  .cv-photo .coord { margin: 0; font-size: calc(11.5px * var(--k, 1) * var(--kh, 1)); line-height: 1.7; word-break: break-word; }' +
'  .cv .coord div::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 2px; background: var(--ph-a, var(--cv)); opacity: .8; }' +
// Retour de Denis (2026-10-10) : un courriel long ne doit pas laisser le carré seul sur sa ligne ni dépasser de la colonne : il se coupe à la largeur, à côté du carré.
'  .cv .coord div { overflow-wrap: anywhere; } .cv .coord [data-ed="co:email"] { word-break: normal; overflow-wrap: anywhere; }' +
'  .cv.sans-icoc .coord div::before { display: none; }' +
'  .cv .icone-ligne { width: 0.85em; height: 0.85em; vertical-align: -0.1em; margin-right: 0.32em; flex-shrink: 0; }' +
'  .cv-photo .ph-main { padding: 26px 24px 22px 22px; }' +
'  .cv-photo .ph-metier { text-align: center; font-weight: 700; font-size: calc(19px * var(--k, 1) * var(--kh, 1)); color: #4a4f57; margin: 0 0 6px; }' +
'  .cv-photo .ph-accroche { text-align: center; font-style: italic; font-size: calc(11.5px * var(--k, 1) * var(--kh, 1)); margin: 0 0 4px; }' +
'  .cv-photo .ph-h { display: flex; align-items: center; gap: 8px; text-transform: uppercase; font-weight: 700; letter-spacing: .03em; font-size: calc(var(--tt, 13px) * 1.08); color: var(--ph-a); margin: 18px 0 10px; }' +
'  .cv-photo.agrandir .ph-h, .cv-photo.agrandir .ph-lh { font-size: calc(var(--tt, 13px) * 1.27 * 1.1); }' +
'  .cv-photo.justif .ph-corps li, .cv-photo.justif .ph-accroche { text-align: justify; }' +
'  .cv-photo .ph-ico .icone-ligne { width: 1.25em; height: 1.25em; margin: 0; stroke: var(--ph-a); vertical-align: middle; }' +
'  .cv-photo .ph-item { display: grid; grid-template-columns: 22mm 1fr; column-gap: 14px; position: relative; }' +
'  .cv-photo .ph-dates { font-weight: 700; font-size: .93em; line-height: 1.3; color: #3a3f47; padding-top: 1px; }' +
'  .cv-photo .ph-plat { grid-template-columns: 1fr; }' +
'  .cv-photo .ph-ligne { display: flex; justify-content: space-between; gap: 10px; }' +
'  .cv-photo .ph-dd { white-space: nowrap; font-weight: 700; font-size: .93em; color: #3a3f47; }' +
'  .cv-photo .ph-dd-sous { white-space: normal; }' +
'  .cv-photo .ph-corps { min-width: 0; border-left: 2px solid var(--ph-a); padding: 0 0 12px 12px; position: relative; }' +
'  .cv-photo .ph-corps::before { content: ""; position: absolute; left: -6px; top: 3px; width: 10px; height: 10px; border-radius: 50%; background: var(--ph-a); }' +
'  .cv-photo .ph-item:last-child .ph-corps { padding-bottom: 0; }' +
'  .cv-photo .ph-sans-ligne { border-left: 0; padding-left: 0; }' +
'  .cv-photo .ph-sans-ligne::before { display: none; }' +
'  .cv-photo .ph-form { margin-bottom: 6px; }' +
'  .cv-photo .ph-poste { font-weight: 700; color: var(--ph-a); }' +
'  .cv-photo .ph-form .ph-poste { color: #1c2430; }' +
'  .cv-photo .ph-ent { font-weight: 700; color: var(--ph-a2); }' +
'  .cv-photo .ph-form .ph-ent { font-weight: 400; color: #4b5866; }' +
'  .cv-photo .ph-ent .lieu::before { content: "– "; }' +
'  .cv-photo .ph-corps ul { list-style: none; margin: 2px 0 0 0; padding-left: 8px; }' +
'  .cv-photo .ph-corps li { margin-bottom: 1px; }' +
'  .cv-photo .ph-perso .fr-poste { font-weight: 700; color: var(--ph-a); }' +
'  .cv-photo .ph-perso .fr-meta { color: #4b5866; }' +
'  .cv-photo .theme { font-weight: 700; margin: 6px 0 1px; }' +
'  .cv .src { color: #4b5866; font-size: .88em; }' +
'  .cv .meta { color: #4b5866; }' +
'  .cv b, .cv .gras { font-weight: 700; }' +
'  .cv .lieu-italique { font-style: italic; }' +
'  .cv .lieu-gris { color: #6b7684; }' +
'  .cv .ctl-exp { position: absolute; right: -2px; top: -3px; display: none; gap: 2px; z-index: 4; }' +
'  .cv .pill .x, .cv li .x { display: none; }' +
(eviterTitreSeul ? '  .cv-photo .ph-h { break-after: avoid; }' : '') +
'  @media print { .page-a4.cv { margin: 0 auto; box-shadow: none; } .cv .ph-item { break-inside: avoid; } }' +
'';
      var classesPh = ['page-a4', 'cv', 'cv-photo'];
      if (opts.titresAgrandis) { classesPh.push('agrandir'); }
      if (justifie) { classesPh.push('justif'); }
      if (g === 'sobre-photo') { classesPh.push('sobre'); }
      if (g === 'sobre-photo' && opts.sobreCouleurs) { classesPh.push('sobre-couleur'); }
      if (!(petitsCarres && !iconesCoord)) { classesPh.push('sans-icoc'); }
      return {
        css: cssPh + _pdfCssCouleursZones(opts.couleursZones, opts.zonesLiees) + _pdfCssTypoCommune(opts),
        pageHtml: '<div class="' + classesPh.join(' ') + '"><div class="ph-grille"><aside class="ph-lat">' + latPh + '</aside><main class="ph-main">' + mainPh + '</main></div></div>',
        nomComplet: nomComplet, largeurPage: '210mm', hauteurPage: '297mm'
      };
    }
    // meme nom de rubrique que les autres modeles (nom choisi par la personne, titres du CV « Complet »)
    var frHt = function (t, ico) { return '<div class="fr-h">' + ((icones && ico) ? '<span class="fr-ico">' + _pdfIconeSvg(ico) + '</span>' : '') + _pdfEscaperHtml(_pdfLibelle(t)) + '</div>'; };
    var secExpFr = itemsExpFr ? frHt(_PDF_INTITULES.experience, 'experience') + '<div class="fr-frise">' + itemsExpFr + '</div>' : '';
    var secFormFr = itemsFormFr ? frHt(_PDF_INTITULES.formations, 'formations') + '<div class="fr-frise">' + itemsFormFr + '</div>' : '';
    var mainFr = enteteFr +
      ((sansRetiree(competencesPro).length && !parCompFr) ? frHt(_PDF_INTITULES.competencesPro, 'competences') + lignesComp(sansRetiree(competencesPro)) : '') +
      (parCompFr ? frHt(_PDF_INTITULES.competencesEnAction, 'competences') + themesHtml() : '') +
      (formAvant ? secFormFr + secExpFr : secExpFr + secFormFr) +
      (itemsPersoFr ? frHt(_PDF_INTITULES.experiencePerso, 'engagements') + '<div class="fr-frise">' + itemsPersoFr + '</div>' : '');
    var cssFr =
'  :root { --kh: ' + kh + '; --cv: ' + couleur + '; --tt: ' + tailleTitres + 'px; }' +
'  * { box-sizing: border-box; }' +
'  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
'  .page-a4.cv { position: relative; width: 210mm; min-height: 297mm; margin: 24px auto; background: #fff; color: #1c2430; box-shadow: 0 2px 10px rgba(0,0,0,.18); font-family: ' + police + '; font-size: ' + tailleTexte.toFixed(2) + 'px; line-height: ' + interligne.toFixed(3) + '; }' +
'  .page-a4.cv.cv-frise { padding-bottom: 0; overflow: hidden; }' +
'  .cv-frise .fr-coin { position: absolute; top: 0; right: 0; width: 76%; height: 118px; background: var(--cv); clip-path: polygon(34% 0, 100% 0, 100% 86%); z-index: 0; }' +
'  .cv-frise.degr .fr-coin { background: linear-gradient(120deg, var(--cv), ' + _pdfFinDegradeSouple(couleur) + '); }' +
(degradeInverse ? '  .cv-frise.degr .fr-coin { background: linear-gradient(120deg, ' + _pdfFinDegradeSouple(couleur) + ', var(--cv)); }' : '') +
'  .cv-frise .fr-coin2 { position: absolute; top: 0; left: 0; width: 31%; height: 58px; background: #5f7288; clip-path: polygon(0 0, 100% 0, 0 100%); z-index: 3; }' +
'  .cv-frise .fr-grille { display: grid; grid-template-columns: 31% 1fr; min-height: 296.5mm; position: relative; z-index: 1; }' +
'  .cv-frise .fr-lat, .cv-frise .fr-main { min-width: 0; }' +
'  .cv-frise .fr-lat { background: #93aac6; padding: 96px 16px 22px 22px; }' +
'  .cv-frise .fr-photo { display: block; width: 92px; height: 92px; border-radius: 50%; object-fit: cover; margin: -8px 0 14px 0; border: 3px solid #fff; }' +
'  .cv-frise .fr-lat .coord { margin: 0 0 6px; font-size: calc(11.5px * var(--k, 1) * var(--kh, 1)); line-height: 1.7; color: #14202e; word-break: break-word; }' +
'  .cv .coord div::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 2px; background: var(--cv); opacity: .8; }' +
// Retour de Denis (2026-10-10) : un courriel long ne doit pas laisser le carré seul sur sa ligne ni dépasser de la colonne : il se coupe à la largeur, à côté du carré.
'  .cv .coord div { overflow-wrap: anywhere; } .cv .coord [data-ed="co:email"] { word-break: normal; overflow-wrap: anywhere; }' +
'  .cv.sans-icoc .coord div::before { display: none; }' +
'  .cv .icone-ligne { width: 0.85em; height: 0.85em; vertical-align: -0.1em; margin-right: 0.32em; flex-shrink: 0; }' +
'  .cv-frise .fr-lat h3 { font-size: calc(var(--tt, 13px) * 1.15); color: #5f7288; margin: 18px 0 6px; font-weight: 700; overflow-wrap: break-word; }' +
'  .cv-frise .fr-lat .fr-b { font-weight: 700; margin-bottom: 5px; color: #0f1720; }' +
'  .cv-frise .fr-main { padding: 30px 26px 22px 26px; }' +
'  .cv-frise .fr-nom { font-size: calc(20px * var(--k, 1) * var(--kh, 1)); font-weight: 400; color: #222; }' +
'  .cv-frise .fr-metier { font-size: calc(21px * var(--k, 1) * var(--kh, 1)); color: var(--cv); font-weight: 600; margin: 2px 0 8px; }' +
'  .cv-frise .fr-accroche { font-size: calc(12px * var(--k, 1) * var(--kh, 1)); margin: 0 0 6px; }' +
'  .cv-frise .fr-h { font-size: calc(var(--tt, 13px) * 1.3); color: var(--cv); margin: 16px 0 6px; font-weight: 600; overflow-wrap: break-word; }' +
'  .cv-frise .fr-b { font-weight: 700; margin-bottom: 4px; }' +
'  .cv-frise .fr-flex { display: flex; justify-content: space-between; gap: 10px; }' +
'  .cv-frise .fr-d { white-space: nowrap; font-weight: 400; color: #555; }' +
'  .cv-frise .fr-ico .icone-ligne { width: 1.05em; height: 1.05em; margin: 0 6px 0 0; vertical-align: -0.15em; stroke: var(--cv); }' +
'  .cv-frise.agrandir .fr-h { font-size: calc(var(--tt, 13px) * 1.3 * 1.27); }' +
'  .cv-frise.agrandir .fr-lat h3 { font-size: calc(var(--tt, 13px) * 1.15 * 1.27); }' +
'  .cv-frise.justif .fr-item li, .cv-frise.justif .fr-accroche { text-align: justify; }' +
'  .cv-frise .fr-frise { border-left: 2px solid #2c3038; margin-left: 5px; padding-left: 16px; }' +
'  .cv-frise .fr-item { position: relative; margin-bottom: 9px; }' +
'  .cv-frise .fr-item::before { content: ""; position: absolute; left: -23px; top: 4px; width: 10px; height: 10px; border-radius: 50%; background: #111; }' +
'  .cv-frise .fr-poste { font-weight: 700; }' +
'  .cv-frise .fr-meta { color: #555; }' +
'  .cv-frise .fr-ent { color: var(--cv); }' +
// « Colonne foncee et frise » (2026-10-07, E1 du plan) : meme rendu que « Colonne et frise », colonne laterale de la couleur choisie (foncee) a texte clair.
(opts.friseFoncee ? '  .cv-frise.frise-foncee .fr-lat { background: var(--cv); }' +
  '  .cv-frise.frise-foncee .fr-lat .coord, .cv-frise.frise-foncee .fr-lat .fr-b { color: #ffffff; }' +
  '  .cv-frise.frise-foncee .fr-lat h3 { color: rgba(255,255,255,.72); }' +
  '  .cv-frise.frise-foncee .fr-coin2 { background: color-mix(in srgb, var(--cv) 62%, #ffffff); }' +
  // Variete (paire 4, 2026-10-11) : la frise de « Colonne foncee et frise » est dans la couleur d'accent : trait plus epais, reperes CARRES (et non ronds), dates en couleur ; « Colonne et frise » garde son trait noir et ses ronds.
  '  .cv-frise.frise-foncee .fr-frise { border-left: 3px solid var(--cv); }' +
  '  .cv-frise.frise-foncee .fr-item::before { border-radius: 2px; width: 11px; height: 11px; left: -23px; background: var(--cv); box-shadow: 0 0 0 2px #ffffff; }' +
  '  .cv-frise.frise-foncee .fr-d { color: var(--cv); font-weight: 700; }' : '') +
'  .cv-frise .fr-item ul { margin: 3px 0 0 0; padding-left: 16px; }' +
'  .cv-frise .theme { font-weight: 700; margin: 6px 0 1px; }' +
'  .cv .src { color: #4b5866; font-size: .88em; }' +
'  .cv .meta { color: #4b5866; }' +
'  .cv b, .cv .gras { font-weight: 700; }' +
'  .cv ul { margin: 2px 0 0 0; padding-left: 16px; }' +
'  .cv .liste-2col { display: grid; grid-template-columns: 1fr 1fr; column-gap: 14px; align-items: start; }  .cv .liste-2col > div { break-inside: avoid; }' +
'  .cv .pills-2col, .cv .pills-auto { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6px; }  .cv .pills-2col .pill, .cv .pills-auto .pill { display: block; margin: 0 0 4px 0; }' +
'  .cv .pills-2col > div:only-child, .cv .pills-auto > div:only-child { grid-column: 1 / -1; }' +
'  .cv .pills-1col .pill { display: block; width: max-content; max-width: 100%; margin: 0 0 4px 0; }  .cv .pills-1col .pill.texte::after { content: ""; }' +
'  .cv .pills-2col .pill.texte::after, .cv .pills-auto .pill.texte::after { content: ""; }' +   // une compétence par ligne : pas de point de séparation en fin de ligne
'  .cv .pills-puces .pill.texte::after { content: ""; }  .cv .pills-puces .pill.texte::before { content: var(--puce, "\\2022 "); }' +
// TACHE (P10, retour Denis 2026-09-28) : "Competences en action" force 2 colonnes en Mixte (voir blocThemes) -- classe
// dediee, differente de liste-2col qui attend des <div> (blocListe) et non des <ul>/<li> groupes par theme.
'  .cv .themes-2col { column-count: 2; column-gap: 14px; }  .cv .themes-2col ul { break-inside: auto; margin: 2px 0 6px; }  .cv .themes-2col li { break-inside: avoid; }  .cv .themes-2col .theme { break-after: avoid; }' +
'  .cv li { margin-bottom: 1px; }' +
cssPuces +
'  .cv .lieu-italique { font-style: italic; }' +
'  .cv .lieu-gris { color: #6b7684; }' +
'  .cv .tete.libre { display: block; position: relative; padding: 0 !important; }' +
'  .cv .tete.libre[data-disp="4"] .metier, .cv .tete.libre[data-disp="4"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="4"] .nom, .cv .tete.libre[data-disp="4"] .metier { font-weight: 700; }' +
'  .cv .tete.libre[data-disp="4"] .photo-mq { width: 84px; height: 84px; margin: 6px 0 4px 0; }' +
(enteteEmpile ? ('  .cv .tete.libre[data-disp="5"] .metier, .cv .tete.libre[data-disp="5"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"], .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] { display: flex; align-items: center; gap: 16px; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"] .nom, .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] .nom { margin: 0; text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .photo-mq { width: 64px; height: 64px; margin: 0; flex: none; }') : '') +
'  .cv-frise .tete.libre.large { width: 144.93%; margin-left: -44.93%; }' +
'  .cv .tete.libre > .blc { position: absolute; }' +
'  .cv .blc .nom { font-size: calc(20px * var(--k, 1) * var(--kh, 1)); font-weight: 400; color: #222; }' +
'  .cv .blc .coord { margin-top: 0; font-size: calc(11.5px * var(--k, 1) * var(--kh, 1)); color: #14202e; line-height: 1.7; }' +
'  .cv .blc .metier { font-size: calc(21px * var(--k, 1) * var(--kh, 1)); color: var(--cv); font-weight: 600; text-transform: none; text-align: left; padding-top: 0; line-height: 1.15; }' +
'  .cv .blc .accroche { font-size: calc(12px * var(--k, 1) * var(--kh, 1)); font-style: normal; border-left: 0; padding-left: 0; color: #1c2430; }' +
'  .cv .poi-l, .cv .poi-h { display: none; position: absolute; z-index: 6; touch-action: none; }' +
'  .cv .poi-l { top: 0; right: -16px; bottom: 0; width: 32px; cursor: ew-resize; border-radius: 8px; }' +
'  .cv .poi-l::after { content: ""; position: absolute; top: 50%; right: 11px; transform: translateY(-50%); width: 7px; height: 44px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }' +
'  .cv .poi-h { left: 0; right: 0; bottom: -16px; height: 32px; cursor: ns-resize; border-radius: 8px; }' +
'  .cv .poi-h::after { content: ""; position: absolute; left: 50%; bottom: 11px; transform: translateX(-50%); height: 7px; width: 56px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }' +
'  .cv .poi-l:hover, .cv .poi-h:hover { background: rgba(31,90,168,.12); }' +
'  .cv .poi-l:hover::after, .cv .poi-h:hover::after, .cv .poi-l:active::after, .cv .poi-h:active::after { background: #1f5aa8; }' +
'  .cv .ctl-exp { position: absolute; right: -2px; top: -3px; display: none; gap: 2px; z-index: 4; }' +
'  .cv .pill .x, .cv li .x { display: none; }' +
// FRISE SOBRE (etape 7, 2026-10-21, exemples 5 et 7 de Denis) : fond blanc, une couleur, pas de coins colores, colonne gris clair, nom dans un bandeau sombre pleine largeur (formes de bandeau comme les autres : meme pseudo-element), puces rondes, dates en italique.
(g === 'sobre-frise' ?
  '  .cv-frise.frise-sobre { --bn: color-mix(in srgb, var(--cv) 22%, #20262e); }' +
  '  .frise-sobre .fr-lat { background: #eceef2; padding-top: max(112px, calc(var(--tete-bas, 0px) + 12px)); }' +   // jamais sous le bandeau : grand titre ou CV court, il descend bien plus bas que 112px
  '  .frise-sobre .fr-lat h3 { color: #3a4452; }  .frise-sobre .fr-lat .coord, .frise-sobre .fr-lat .fr-b { color: #1f2933; }' +
  '  .frise-sobre .fr-photo { margin-top: 0; }' +
  '  .frise-sobre .fr-main { padding-top: 0; }' +
  (enteteLibre ? '  .frise-sobre.frise-libre .fr-lat { padding-top: max(138px, calc(var(--tete-bas, 0px) + 12px)); }' : '') +   // en-tete libre : le bandeau est plus haut (et reglable), la photo commence dessous
  '  .cv-frise.frise-sobre .fr-bandeau.large { width: 210mm; margin-left: calc(-65.1mm - 26px); }' +   // pleine largeur de la page (210 mm), la colonne de droite commençant à 31 % + 26 px de marge
  '  .frise-sobre .fr-bandeau { position: relative; z-index: 2; background: var(--bn); color: #ffffff; padding: 18px 26px 14px calc(65.1mm + 26px); margin-bottom: 16px; min-height: 90px; }' +
  '  .frise-sobre .fr-bandeau.libre { padding: 0 !important; margin-bottom: 16px; }' +
  '  .frise-sobre .fr-bandeau .fr-nom { color: #ffffff; font-size: calc(26px * var(--k, 1) * var(--kh, 1)); font-weight: 600; }' +
  '  .frise-sobre .fr-bandeau .fr-metier { color: #d6dbe3; margin: 2px 0 0; }' +
  '  .frise-sobre .fr-bandeau .blc .nom, .frise-sobre .fr-bandeau .blc .coord, .frise-sobre .fr-bandeau .blc .metier, .frise-sobre .fr-bandeau .blc .accroche { color: #ffffff; }' +
  '  .frise-sobre .fr-bandeau .blc .metier { color: #d6dbe3; }  .frise-sobre .fr-bandeau .blc .accroche { border-left: 0; }' +
  '  .frise-sobre .fr-bandeau .coord div::before { background: #ffffff; }' +
  (enteteVague ? '  .frise-sobre .fr-bandeau.tete-vague { background: none; padding-bottom: 34px; }  .frise-sobre .fr-bandeau.tete-vague.libre { padding-bottom: 0 !important; }' +
    '  .frise-sobre .fr-bandeau.tete-vague::before { content: ""; position: absolute; inset: 0; z-index: 0; background: var(--bn); ' + (polyHaut ? 'clip-path: ' + polyHaut + '; ' : '') + bandeauAvant + ' }' +
    '  .frise-sobre .fr-bandeau.tete-vague > :not(.blc):not(.poi-h):not(.poi-l) { position: relative; z-index: 1; }' : '') +
  (bordBandeau === 'arrondi' ? '  .frise-sobre .fr-bandeau:not(.tete-vague) { border-radius: ' + (bandeauSens === 2 ? '26px' : (bandeauSens === 1 ? '26px 26px 0 0' : '0 0 26px 26px')) + '; }' : '') +
  '  .frise-sobre .fr-d { font-style: italic; color: #4a5565; }' +
  '  .frise-sobre .fr-item::before { background: #20262e; }' +
  '  .frise-sobre .fr-frise { border-left-color: #20262e; }' : '') +
(eviterTitreSeul ? '  .cv-frise .fr-h { break-after: avoid; }' : '') +
'  @media print { .page-a4.cv { margin: 0 auto; box-shadow: none; } .cv .fr-item { break-inside: avoid; } .cv .poi-l, .cv .poi-h { display: none !important; } .cv [data-bl] { outline: none !important; background: none !important; } }' +
'';
    var classesFr = ['page-a4', 'cv', 'cv-frise'];
    if (g === 'sobre-frise') { classesFr.push('frise-sobre', 'sobre', 'bord-bandeau-choix', 'bandeau-sans-vide'); if (enteteLibre) { classesFr.push('frise-libre'); } }
    if (opts.titresAgrandis) { classesFr.push('agrandir'); }
    if (justifie) { classesFr.push('justif'); }
    if (degr) { classesFr.push('degr'); }
    if (!(petitsCarres && !iconesCoord)) { classesFr.push('sans-icoc'); }
    if (opts.friseFoncee) { classesFr.push('frise-foncee'); }
    return {
      // Texte a deux tons du bandeau de la frise sobre (bug du 2026-10-30 : le bandeau en ruban court laissait le debut du nom et du titre blancs sur la colonne claire). Ce modele sort ici, avant le bloc
      // generique de la fin du gabarit : il ecrit donc lui-meme la forme (--clip-bandeau), la couleur (--hors) et les regles de la copie, les memes que le bloc generique (bandeau seulement, pas de colonne).
      css: cssFr + ((g === 'sobre-frise' && texteHors !== 'aucun' && clipTexte) ?
        ('  .cv { --clip-bandeau: ' + clipTexte + '; --hors: ' + couleurHors + '; --hors-actif: 1; }' +
         '  .cv .tete-hors { background: none !important; box-shadow: none !important; pointer-events: none; user-select: none; z-index: 4; }  .cv .tete-hors::before { display: none !important; }' +
         '  .cv .tete-hors, .cv .tete-hors * { color: var(--hors) !important; pointer-events: none !important; }  .cv .tete-hors .coord div::before { background: var(--hors) !important; }  .cv .tete-hors .accroche { border-left-color: var(--hors) !important; }' +
         '') : '') + _pdfCssCouleursZones(opts.couleursZones, opts.zonesLiees) + _pdfCssTypoCommune(opts),
      pageHtml: '<div class="' + classesFr.join(' ') + '">' + (g === 'sobre-frise' ? '' : '<div class="fr-coin"></div><div class="fr-coin2"></div>') + '<div class="fr-grille"><aside class="fr-lat">' + latFr + '</aside><main class="fr-main">' + mainFr + '</main></div></div>',
      nomComplet: nomComplet, largeurPage: '210mm', hauteurPage: '297mm'
    };
  }

  var corps;
  // Lot I1 (plan 2026-10-07, decision de Denis) : « Informations complementaires » peut quitter les colonnes pour un BANDEAU pleine largeur, en haut (sous l'en-tete)
  // ou en bas, eventuellement a cote d'une rubrique courte (Logiciels, Langues, Certifications, Centres d'interet). Reglage ETEINT par defaut (opts.infosPlace absent)
  // et lu seulement ici, apres les constructions propres (Frise, Photo, Rectangles) qui gardent leur disposition : les autres modeles restent identiques.
  var bandeInfosHaut = '', bandeInfosBas = '';
  var placeInfos = (opts.infosPlace === 'haut' || opts.infosPlace === 'bas') ? opts.infosPlace : '';
  if (placeInfos && infosCompAff.length) {
    var cleCoteInfos = ({ logi: 1, langues: 1, certifs: 1, centres: 1 })[opts.infosCote] ? opts.infosCote : '';
    var htmlCoteInfos = '';
    if (cleCoteInfos === 'logi') { htmlCoteInfos = blocLogi(); blocLogi = function () { return ''; }; }
    else if (cleCoteInfos === 'langues') { htmlCoteInfos = blocLangues(); blocLangues = function () { return ''; }; }
    else if (cleCoteInfos === 'certifs') { htmlCoteInfos = blocCertifs(); blocCertifs = function () { return ''; }; }
    else if (cleCoteInfos === 'centres') { htmlCoteInfos = blocCentres(); blocCentres = function () { return ''; }; }
    var htmlInfosBande;
    if (htmlCoteInfos) { htmlInfosBande = '<div class="paire"><div>' + blocInfos() + '</div><div>' + htmlCoteInfos + '</div></div>'; }
    else if (opts.infosPresentation === 'ligne' || opts.infosPresentation === 'pastilles') { htmlInfosBande = blocInfos(); }
    else {
      // Seule, la rubrique se repartit en 1 a 3 colonnes de lignes (blocs explicites, que Word lit comme les autres grilles) pour ne pas laisser une longue liste verticale.
      var titreInfosB = _PDF_INTITULES.infos;
      var nbColInfos = Math.min(3, infosCompAff.length), parColInfos = Math.ceil(infosCompAff.length / nbColInfos), colsInfos = [];
      for (var ci = 0; ci < nbColInfos; ci++) { if (infosCompAff.slice(ci * parColInfos, (ci + 1) * parColInfos).length) { colsInfos.push(ci); } }
      var lignesInfosB = function (debut, fin) { return infosCompAff.slice(debut, fin).map(function (x, j) { return '<div>' + ed('li:' + titreInfosB + ':' + (debut + j), x) + '</div>'; }).join(''); };
      htmlInfosBande = sec(titreInfosB, titreH2(titreInfosB) + (colsInfos.length === 1 ? lignesInfosB(0, infosCompAff.length)
        : '<div class="paire' + (colsInfos.length === 3 ? ' trois' : '') + '">' + colsInfos.map(function (c) { return '<div>' + lignesInfosB(c * parColInfos, (c + 1) * parColInfos) + '</div>'; }).join('') + '</div>'));
    }
    var divBandeInfos = '<div class="corps-pleine-largeur bande-infos" style="padding:0 ' + pad + '">' + htmlInfosBande + '</div>';
    if (placeInfos === 'haut') { bandeInfosHaut = divBandeInfos; } else { bandeInfosBas = divBandeInfos; }
    blocInfos = function () { return ''; };
  }
  var bloEngagements = blocEngagements();
  if (deux) {
    var gauche = '', droite = '';
    // Les formations sont TOUJOURS dans la colonne de droite (avec les experiences) ; elles ne passent a gauche que si la personne le demande
    // (decision de Denis, 2026-09-26 : plus de deplacement automatique quand la colonne de droite est chargee).
    var formGauche = !!opts.formationsAGauche;
    var blocsComp = blocPro() + blocComp();
    // TACHE (P10-bis, retour Denis 2026-09-28, maquette docs/MAQUETTE_RUBRIQUES_DEBORDANTES_2026-09-28.html,
    // "Proposition B" validee) : blocsParCle deplace ICI (hoiste hors du bloc "Personnaliser" juste en dessous)
    // pour servir aux DEUX branches (Personnaliser ET disposition par defaut) -- une rubrique choisie par
    // opts.rubriquePleineLargeur (mesuree cote iframe, voir _pdfEquilibrerColonnes) est retiree de sa colonne
    // normale, quelle que soit la branche qui l'y aurait placee, et rendue a part en pleine largeur sous les
    // 2 colonnes (jamais un reglage pour la personne : recalcule a chaque rafraichissement).
    var blocsParCle = { pro: blocPro, comp: blocComp, logi: blocLogi, langues: blocLangues, certifs: blocCertifs, centres: blocCentres, infos: blocInfos,
      perso: function () { return bloEngagements; }, exp: blocExperiences, form: blocForm };
    // Formations toujours dans la colonne de droite (decision Denis 2026-10-05) : elles ne passent en pleine largeur que si la personne le choisit (case « Organisation du CV » ou suggestion).
    var rubriquePL = opts.rubriquePleineLargeur || ((opts.formationsPleineLargeur && !opts.formationsAGauche) ? 'form' : null);
    var candidatPL = (rubriquePL && _PDF_RUBRIQUES_PLEINE_LARGEUR.indexOf(rubriquePL) !== -1) ? rubriquePL : null;
    var contenuPleineLargeur = candidatPL ? blocsParCle[candidatPL]() : '';
    function blocOuPleineLargeur(cle, html) { return (candidatPL === cle) ? '' : html; }
    if (opts.ordreColonnes) {
      // Disposition choisie par la personne (Organisation du CV > Personnaliser, 2 colonnes).
      var depart = _pdfDispositionDepartColonnes(compHaut, formGauche, formAvant);
      var dispo = _pdfNormaliserDispositionColonnes(opts.ordreColonnes, depart, largeurGauche);
      var appelerBloc = function (cle) { return blocOuPleineLargeur(cle, blocsParCle[cle]()); };
      var rendreLignes = function (lignes) {
        return lignes.map(function (ligne) {
          if (ligne.length === 2) {
            var a = appelerBloc(ligne[0]), b = appelerBloc(ligne[1]);
            if (a && b) { return '<div class="paire"><div>' + a + '</div><div>' + b + '</div></div>'; }
            return a + b;
          }
          return appelerBloc(ligne[0]);
        }).join('');
      };
      gauche += rendreLignes(dispo.gauche);
      droite += rendreLignes(dispo.droite);
    } else {
      // TACHE (retour Denis 2026-09-28, point 14 : "Langues et Centres d'interet toujours en bas
      // de page, sur la meme ligne") : retires d'ici, rendus a part plus bas (langCentresBasDePage).
      // Denis, 2026-09-29 : Langues et Centres d'intérêt dans la colonne de GAUCHE (avec Logiciels) ; l'expérience personnelle dans la colonne
      // de DROITE, juste après les formations. (Avant : Langues + Centres en pleine largeur en bas, expérience personnelle à gauche.)
      // Denis, 2026-09-29 : s'il y a de la place (mesure du rendu, voir _pdfEssayerCompProDroite), les compétences PROFESSIONNELLES passent
      // en tête de la colonne de droite, avant les expériences ; sinon elles restent en tête de la colonne de gauche.
      var proDroite = compHaut && !!blocPro() && (opts.compProDroite === true || (opts.compProDroite !== false && opts.compProDroiteAuto === true));
      // Faute de place apres les formations (mesure, _pdfEquilibrerColonnes), l'experience personnelle (citee ou developpee) passe ENTIEREMENT dans la colonne
      // de gauche, AVANT Logiciels, Langues et Centres d'interet (Denis, 2026-09-29).
      var persoGauche = opts.persoGaucheAuto === true && !!bloEngagements;
      gauche += (compHaut ? (proDroite ? blocComp() : blocsComp) : '') + (formGauche ? blocOuPleineLargeur('form', blocForm()) : '') + (persoGauche ? bloEngagements : '') + blocLogi() + blocLangues() + blocCertifs() + blocCentres() + blocInfos() + (compHaut ? '' : blocsComp);
      droite += (proDroite ? blocPro() : '') + ((formAvant && !formGauche) ? blocOuPleineLargeur('form', blocForm()) : '') + blocExperiences() + ((!formGauche && !formAvant) ? blocOuPleineLargeur('form', blocForm()) : '') + (persoGauche ? '' : blocOuPleineLargeur('perso', bloEngagements));
    }
    // TACHE (retour Denis 2026-09-28, point 14 : "Langues et Centres d'interet toujours en bas de
    // page, sur la meme ligne, peu importe le debordement") : rendus ENSEMBLE, en pleine largeur,
    // sous les 2 colonnes -- jamais dans "Personnaliser" (retires de _pdfDispositionDepartColonnes/
    // _PDF_BLOCS_COLONNES plus haut) ni dans le mecanisme de debordement (retires de
    // _PDF_RUBRIQUES_PLEINE_LARGEUR) : une regle fixe, pas un reglage de plus.
    // Denis, 2026-09-29 : plus de ligne « Langues + Centres » en bas de page à deux colonnes : ils sont dans la colonne de gauche (ci-dessus).
    var langCentresBasDePage = '';
    var colFondDroite = (fond === 'droite' || fond === 'lesDeux' || g === 'colonne');
    var colFondGauche = ((fond === 'gauche' || fond === 'lesDeux') && g !== 'colonne');
    var classeFond = function (actif, cotePropre) {
      if (!actif) { return ''; }
      return 'col-fond' + (effetTitres ? ' col-titres' : '') + (colonnesDiagonales ? (cotePropre === 'gauche' ? ' col-diag-g' : ' col-diag-d') : '');
    };
    var htmlG = '<div class="' + classeFond(colFondGauche, 'gauche') + (cartes ? ' col-cartes' : '') + '">' + gauche + '</div>';
    var htmlD = '<div class="' + (colFondDroite ? classeFond(true, 'droite') : (g === 'sobre-fond' ? 'col-pale' : '')) + '">' + droite + '</div>';
    corps = '<div class="corps deux" style="padding:0 ' + pad + ';grid-template-columns:' + (inversees ? '1fr ' + largeurGauche + '%' : largeurGauche + '% 1fr') + '">' +
      (inversees ? htmlD + htmlG : htmlG + htmlD) + '</div>' +
      (contenuPleineLargeur ? '<div class="corps-pleine-largeur" style="padding:0 ' + pad + '">' + contenuPleineLargeur + '</div>' : '') +
      (langCentresBasDePage ? '<div class="corps-pleine-largeur" style="padding:0 ' + pad + '">' + langCentresBasDePage + '</div>' : '');
  } else {
    var blocs = {
      // Retour Denis 2026-10-01 : en « Par competences », les competences professionnelles sont deja dans le bloc des experiences (blocThemes) ;
      // les competences comportementales prennent alors TOUTE la largeur (plus de demi-colonne vide a gauche).
      comp: actionCoteC ? ((blocComp() && blocThemes()) ? '<div class="paire"><div>' + blocThemes() + '</div><div>' + blocComp() + '</div></div>' : blocThemes() + blocComp())
        : (blocPro() ? paireCompetences(blocPro(), blocComp()) : blocComp()),
      exp: blocExperiences(),
      // Decision Denis 2026-10-01 : sur une colonne, Certifications vient TOUJOURS juste apres les Formations (« ce point est important »).
      form: (opts.formCertifsCoteACote && blocForm() && blocCertifs()) ? '<div class="paire"><div>' + blocForm() + '</div><div>' + blocCertifs() + '</div></div>' : blocForm() + blocCertifs(),
      // TACHE (retour Denis 2026-09-28, point 20 : "pourquoi c'est aussi bordelique") : meme
      // correctif que le point 14 (modele 2 colonnes), applique ici au modele 1 colonne --
      // Centres d'interet n'est plus couple a Logiciels (souvent vide) ni Langues a
      // Certifications (TOUJOURS vide depuis la fusion Certifications->Formations,
      // contenu.certifications neutralise) : Langues + Centres d'interet vont TOUJOURS
      // ensemble desormais, Logiciels sur sa propre ligne. paire() renvoie deja '' si les
      // 2 cotes sont vides, jamais besoin d'un test en plus ici.
      bas: blocLogi() + paire(blocLangues(), blocCentres()) + blocInfos() + bloEngagements
    };
    // DISPOSITION PAR DEFAUT (Denis, 2026-09-29, cahier docs/CHANTIER_DISPOSITION_PAR_DEFAUT_2026-09-29.md) : Standard sur une colonne
    // seulement (premiere tranche). Jamais appliquee par-dessus un ordre choisi par la personne (perso).
    //  - Experience personnelle DEVELOPPEE (avec missions) : juste apres les formations. CITEE (liste d'intitules) : avant Logiciels, Langues, Centres.
    //  - Logiciels + Langues + Centres d'interet sur UNE ligne quand chacun tient dans un tiers de la largeur ; sinon disposition d'avant.
    // Tous les modèles qui passent par ce gabarit commun sur une colonne (Standard, Sobre, créatifs de la maquette) ; « Colonne et frise »,
    // « Rectangles » et « Photo » ont leur propre construction, plus haut.
    var dispoDefaut = !perso;
    var persoDeveloppee = dispoDefaut && opts.expPersoModeAffichage === 'developper' && !!bloEngagements;
    if (dispoDefaut) {
      var plusLong = function (l) { return (l || []).reduce(function (m, x) { return Math.max(m, String(x && x.langue ? x.langue : x).length); }, 0); };
      var enDeuxCol = opts.listesDeuxColonnes || [];
      var tientDansUnTiers = function (titre, libelles) {
        return plusLong(libelles) <= 30 && enDeuxCol.indexOf(titre) === -1;
      };
      var logiH = blocLogi(), langH = blocLangues(), centH = blocCentres();
      // opts.petitesUneLigne (propose par « Mise en page » apres mesure) force la ligne de trois meme si un libelle depasse le seuil.
      var troisSurUneLigne = cote === 'cote' && logiH && langH && centH &&
        (opts.petitesUneLigne === true || (tientDansUnTiers(_PDF_INTITULES.logiciels, contenu.logiciels) && tientDansUnTiers(_PDF_INTITULES.langues, libellesLangues()) &&
        tientDansUnTiers(_PDF_INTITULES.loisirs, contenu.loisirs)));
      // opts.logicielsAcoteFormations (propose par « Mise en page » apres mesure) : Logiciels a droite des Formations, quand la ligne de trois n'est pas retenue.
      var logiAcoteForm = opts.logicielsAcoteFormations === true && !troisSurUneLigne && !!logiH && !!blocForm();
      var petites = troisSurUneLigne
        ? '<div class="paire trois"><div>' + logiH + '</div><div>' + langH + '</div><div>' + centH + '</div></div>'
        : (logiAcoteForm ? '' : logiH) + paire(langH, centH);
      if (logiAcoteForm) { blocs.form = '<div class="paire"><div>' + blocForm() + '</div><div>' + logiH + '</div></div>' + blocCertifs(); }
      blocs.bas = (persoDeveloppee ? '' : bloEngagements) + petites + blocInfos();
      blocs.perso = bloEngagements;
    }
    // Retour Denis 2026-10-01 : sur une colonne, le bloc des competences vient par defaut juste apres les formations (« Competences en haut » reste cochable ;
    // le defaut est calcule par _pdfCompetencesEnHautParDefaut, cvPdfTemplateA4.js).
    var ordre = perso ? opts.ordrePersoRubriques.slice() : (compHaut ? ['comp', 'exp', 'form', 'bas'] : ['exp', 'form', 'comp', 'bas']);
    if (!perso && formAvant) { ordre = ordre.filter(function (k) { return k !== 'form'; }); ordre.splice(ordre.indexOf('exp'), 0, 'form'); }
    if (persoDeveloppee) {
      var apresCle = Math.max(ordre.indexOf('form'), ordre.indexOf('exp'));
      ordre.splice(apresCle + 1, 0, 'perso');
    }
    corps = '<div class="corps" style="padding:0 ' + pad + '">' + ordre.map(function (k) {
      return '<div class="rub-' + k + ((g === 'sobre-fond' && (k === 'comp' || k === 'bas')) ? ' bloc-pale' : '') + '">' + (blocs[k] || '') + '</div>';
    }).join('') + '</div>';
    // DEUXIEME VERSION du deplacement a la souris (Denis, 2026-09-29) : a UNE colonne, la personne compose ses LIGNES dans le grand apercu ; une ligne porte
    // de 1 a 3 rubriques cote a cote (opts.lignesUneColonne = [['pro','comp'], ['exp'], ['logi','langues','centres'], ...]). Les rubriques oubliees sont ajoutees
    // a la fin, dans l'ordre de depart. Ne s'applique que dans l'ordre PERSONNALISE (jamais par-dessus le rendu automatique).
    if (perso && Array.isArray(opts.lignesUneColonne) && opts.lignesUneColonne.length) {
      var parCle1 = { pro: blocPro, comp: blocComp, exp: blocExperiences, form: blocForm, perso: function () { return bloEngagements; }, logi: blocLogi, langues: blocLangues, certifs: blocCertifs, centres: blocCentres, infos: blocInfos };
      var vus1 = {}, lignes1 = [];
      opts.lignesUneColonne.forEach(function (l) {
        var ks = (l || []).filter(function (k) { return parCle1[k] && !vus1[k]; });
        ks.forEach(function (k) { vus1[k] = true; });
        if (ks.length) { lignes1.push(ks.slice(0, 3)); }
      });
      ['pro', 'comp', 'exp', 'form', 'perso', 'logi', 'langues', 'certifs', 'centres', 'infos'].forEach(function (k) { if (!vus1[k]) { vus1[k] = true; lignes1.push([k]); } });
      corps = '<div class="corps" style="padding:0 ' + pad + '">' + lignes1.map(function (ks) {
        // Experience + une rubrique courte sur la meme ligne (retour Denis 2026-10-01) : l'experience a gauche, sur 60 % ; la rubrique courte a droite, sur 40 %.
        var ksExp = (ks.length === 2 && ks.indexOf('exp') !== -1);
        if (ksExp) { ks = ['exp', ks[0] === 'exp' ? ks[1] : ks[0]]; }
        var htmls = ks.map(function (k) { return parCle1[k](); }).filter(Boolean);
        if (!htmls.length) { return ''; }
        var pale = (g === 'sobre-fond' && ks.some(function (k) { return ['pro', 'comp', 'logi', 'langues', 'certifs', 'centres', 'infos'].indexOf(k) !== -1; })) ? ' bloc-pale' : '';
        var contenu = htmls.length === 1 ? htmls[0] : '<div class="paire' + (htmls.length === 3 ? ' trois' : '') + '"' + ((ksExp && htmls.length === 2) ? ' style="grid-template-columns:3fr 2fr"' : '') + '>' + htmls.map(function (h) { return '<div>' + h + '</div>'; }).join('') + '</div>';
        return '<div class="rub-l rub-' + ks[0] + pale + '">' + contenu + '</div>';
      }).join('') + '</div>';
    }
  }

  // ---------- feuille de style (port de la feuille .cv de la maquette) ----------
  var largeurPage = '210mm';
  var hauteurPage = '297mm';
  var css =
'  :root { --kh: ' + kh + '; --cv: ' + couleur + '; --col: ' + (couleurColonne || couleur) + '; --cv2: ' + (/^#[0-9a-fA-F]{6}$/.test(opts.couleurSecondaire || '') ? opts.couleurSecondaire : (couleurFinModele ? _pdfFinDegradeBornee(couleur, couleurFinModele) : _pdfFinDegradeSouple(couleur))) + '; --tt: ' + tailleTitres + 'px; }' +
'  * { box-sizing: border-box; }' +
'  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
'  .page-a4.cv { position: relative; width: ' + largeurPage + '; min-height: ' + hauteurPage + '; margin: 24px auto; background: #fff; color: #1c2430; box-shadow: 0 2px 10px rgba(0,0,0,.18); padding-bottom: 8mm; font-family: ' + police + '; font-size: ' + tailleTexte.toFixed(2) + 'px; line-height: ' + interligne.toFixed(3) + '; }' +
'  .cv .tete { display: grid; grid-template-columns: 1.15fr 1fr 1.5fr; gap: 14px; padding: 10mm 10mm 9px; align-items: start; }' +
'  .cv .nom { font-size: calc(21px * var(--kh, 1)); font-weight: 700; color: var(--cv); }' +
'  .cv .coord { margin-top: 8px; font-size: calc(11.5px * var(--kh, 1)); line-height: 1.7; }' +
'  .cv .coord div::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 2px; background: var(--cv); opacity: .8; }' +
// Retour de Denis (2026-10-10) : un courriel long ne doit pas laisser le carré seul sur sa ligne ni dépasser de la colonne : il se coupe à la largeur, à côté du carré.
'  .cv .coord div { overflow-wrap: anywhere; } .cv .coord [data-ed="co:email"] { word-break: normal; overflow-wrap: anywhere; }' +
// En-tête en colonnes : la colonne des coordonnées s'élargit jusqu'à la longueur de l'adresse électronique ; « break-word » ne la coupe que si la page ne suffit pas (24/12/2026).
'  .cv .tete .coord [data-ed="co:email"], .cv-rect .rc-haut .coord [data-ed="co:email"] { overflow-wrap: break-word; }' +
'  .cv .metier { font-size: calc(19px * var(--kh, 1)); text-transform: uppercase; color: var(--cv); text-align: center; padding-top: 6px; line-height: 1.15; letter-spacing: .01em; }' +
'  .cv .accroche { font-style: italic; font-size: calc(11px * var(--kh, 1)); line-height: 1.4; }' +
// Barre verticale a gauche du texte de profil : facultative (retour Denis 2026-10-19), absente par defaut, a la couleur d'accent du CV (decision de Denis, 2026-10-19) ; les modeles qui la retirent d'eux-memes gardent leur regle plus bas.
(opts.barreProfil === true ? '  .cv .accroche { border-left: 2px solid var(--cv); padding-left: 12px; }' : '') +
'  .cv .photo-mq { display: block; width: 64px; height: 64px; border-radius: 50%; object-fit: cover; margin: 0 0 6px 0; }' +
'  .cv .trait { height: 4px; background: var(--cv); margin: 0 10mm 4px; border-radius: 2px; }' +
// Colonne pleine hauteur a bord droit : le trait de l'en-tete ne traverse pas la colonne (visible sur une colonne claire).
(colVague && opts.colonneBordDroit ? '  .cv .trait { margin-' + (colVagueDroite ? 'right' : 'left') + ': ' + r2(colVagueMm + 3) + 'mm !important; }' : '') +
'  .cv .corps { padding: 0 10mm; }' +
'  .cv .corps.deux { display: grid; grid-template-columns: 36% 1fr; gap: 16px; align-items: start; }' +
'  .cv .corps.deux > div { min-width: 0; }' +
// TACHE (P10-bis, retour Denis 2026-09-28) : rubrique qui deborde une colonne -- rendue sous les 2 colonnes,
// pleine largeur (Proposition B de la maquette, validee). L'espacement vient deja du h2 de la rubrique (margin-top).
'  .cv .corps-pleine-largeur { min-width: 0; }' +
// Lot I1 : un bandeau d'informations complementaires traverse la page ; devant une colonne pleine hauteur, il prend la couleur de la page (sinon son texte, sombre, passerait sur la colonne foncee).
((bandeInfosHaut || bandeInfosBas) && (colVague || pleineHauteur) ? '  .cv .bande-infos { position: relative; background: #ffffff; }' : '') +
'  .cv h2 { font-size: var(--tt, 13px); text-transform: uppercase; letter-spacing: .03em; color: var(--cv); margin: ' + Math.max(12, Math.round(13 * esp)) + 'px 0 ' + Math.max(5, Math.round(5 * esp)) + 'px; padding-bottom: 3px; border-bottom: 1px solid #b9c4d2; display: flex; align-items: center; gap: 6px; }' +
'  .cv h2 span { min-width: 0; overflow-wrap: break-word; }' +
'  .cv.agrandir h2 { font-size: calc(var(--tt, 13px) * 1.27); }' +
'  .cv.ico h2::before { content: ""; width: 11px; height: 11px; border-radius: 3px; background: var(--cv); flex: 0 0 auto; }' +
'  .cv.ico.sobre h2::before { border-radius: 0; background: #20262e; }' +
'  .cv.serre .item { margin-bottom: 3px; }' +
'  .cv.serre li { margin-bottom: 0; }' +
'  .cv.serre h2 { margin: 12px 0 5px; }' +
'  .cv.serre .theme { margin: 3px 0 0; }' +
'  .cv.serre .tete { padding-bottom: 4px !important; }' +
'  .cv .item { margin-bottom: ' + Math.round(8 * esp * multParas) + 'px; position: relative; }' +
'  .cv .ligne { display: flex; justify-content: space-between; gap: 10px; }' +
'  .cv .ligne .dates { white-space: nowrap; font-weight: 400; }' +
'  .cv b, .cv .gras { font-weight: 700; }' +
'  .cv .meta { color: #4b5866; }' +
'  .cv ul { margin: 2px 0 0 0; padding-left: 16px; }' +
'  .cv .liste-2col { display: grid; grid-template-columns: 1fr 1fr; column-gap: 14px; align-items: start; }  .cv .liste-2col > div { break-inside: avoid; }' +
'  .cv .pills-2col, .cv .pills-auto { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6px; }  .cv .pills-2col .pill, .cv .pills-auto .pill { display: block; margin: 0 0 4px 0; }' +
'  .cv .pills-2col > div:only-child, .cv .pills-auto > div:only-child { grid-column: 1 / -1; }' +
'  .cv .pills-1col .pill { display: block; width: max-content; max-width: 100%; margin: 0 0 4px 0; }  .cv .pills-1col .pill.texte::after { content: ""; }' +
'  .cv .pills-2col .pill.texte::after, .cv .pills-auto .pill.texte::after { content: ""; }' +   // une compétence par ligne : pas de point de séparation en fin de ligne
'  .cv .pills-puces .pill.texte::after { content: ""; }  .cv .pills-puces .pill.texte::before { content: var(--puce, "\\2022 "); }' +
// TACHE (P10, retour Denis 2026-09-28) : "Competences en action" force 2 colonnes en Mixte (voir blocThemes) -- classe
// dediee, differente de liste-2col qui attend des <div> (blocListe) et non des <ul>/<li> groupes par theme.
'  .cv .themes-2col { column-count: 2; column-gap: 14px; }  .cv .themes-2col ul { break-inside: auto; margin: 2px 0 6px; }  .cv .themes-2col li { break-inside: avoid; }  .cv .themes-2col .theme { break-after: avoid; }' +
'  .cv li { margin-bottom: 1px; }' +
cssPuces +
'  .cv .pill { display: inline-block; background: #e9ecf0; border-radius: 12px; padding: 2px 9px; margin: 0 4px 4px 0; font-size: .92em; position: relative; }' +
'  .cv .pill.rect { border-radius: 4px; }' +
'  .cv .pill.texte { background: none; padding: 0; margin: 0 .3em 0 0; }' +
'  .cv .pill.texte::after { content: var(--sep, " • "); }' +
'  .cv .pill.texte:last-child::after { content: ""; }' +
'  .cv .paire { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }' +
'  .cv .paire.trois { grid-template-columns: 1fr 1fr 1fr; gap: 14px; }' +
'  .cv .paire div:not([style*="--sep"]) > .pill.texte { display: block; }  .cv .paire div:not([style*="--sep"]) > .pill.texte::after { content: ""; }' +   // bloc étroit côte à côte : une compétence par ligne, sans point qui reste en fin de ligne ; un signe choisi à la main reste affiché (25/12/2026)
'  .cv .bloc-fond { background: var(--cv); color: #fff; border-radius: 6px; padding: 2px 12px 10px; margin-top: 13px; }' +
'  .cv.degr .bloc-fond { background: linear-gradient(135deg, var(--cv), var(--cv2)); }' +
'  .cv .bloc-fond h2 { color: #fff; border-bottom-color: rgba(255,255,255,.4); margin-top: 8px; }' +
'  .cv .bloc-fond .meta { color: rgba(255,255,255,.85); }' +
'  .cv .bloc-fond .dates { color: #fff; }' +
'  .cv .col-fond { background: var(--cv); color: #fff; padding: 2px 10px 12px; border-radius: 6px; }' +
'  .cv.degr .col-fond { background: linear-gradient(165deg, var(--cv), var(--cv2)); }' +
'  .cv .col-fond h2 { color: #fff; border-bottom-color: rgba(255,255,255,.4); }' +
'  .cv .col-fond .pill { background: rgba(255,255,255,.2); color: #fff; }' +
'  .cv .col-fond .pill.texte { padding: 1px 7px; margin-bottom: 4px; }  .cv .col-fond .pill.texte::after { content: ""; }' +   // en pastille grisée dans la colonne : pas de point de séparation à l\'intérieur
'  .cv .col-fond .meta { color: rgba(255,255,255,.85); }' +
'  .cv .tete-fond { background: var(--cv); color: #fff; }' +
'  .cv.degr .tete-fond { background: linear-gradient(135deg, var(--cv), var(--cv2)); }' +
'  .cv .tete-fond .nom, .cv .tete-fond .metier { color: #fff; }' +
'  .cv .tete-fond .accroche { border-left-color: rgba(255,255,255,.5); }' +
'  .cv .tete-fond.tete-diag { background: none; position: relative; padding-bottom: 40px !important; }' +
'  .cv .tete-diag::before { content: ""; position: absolute; inset: 0; background: var(--cv); clip-path: polygon(0 0, 100% 0, 100% 74%, 0 100%); z-index: 0; }' +
'  .cv.degr .tete-diag::before { background: linear-gradient(160deg, var(--cv), var(--cv2)); }' +
'  .cv .tete-diag > div { position: relative; z-index: 1; }' +
'  .cv .tete-fond .coord div::before { background: #fff; }' +
'  .cv .theme { font-weight: 700; margin: 6px 0 1px; }' +
'  .cv .src { color: #4b5866; font-size: .88em; }' +
'  .cv.sobre { --pale: color-mix(in srgb, var(--cv) 14%, #ffffff); }' +
'  .cv.sobre h2 { color: #20262e; border-bottom: 2px solid var(--cv); letter-spacing: .04em; }' +
'  .cv.sobre .nom, .cv.sobre .metier { color: #20262e; }' +
'  .cv.sobre .coord div::before { display: none; }' +
'  .cv.sobre .trait { height: 1px; background: #20262e; }' +
'  .cv.sobre.sobre-couleur { --pale: color-mix(in srgb, var(--cv) 24%, #ffffff); }' +
'  .cv.sobre.sobre-couleur h2 { color: color-mix(in srgb, var(--cv) 82%, #20262e); }' +
'  .cv.sobre.sobre-couleur .nom, .cv.sobre.sobre-couleur .metier { color: color-mix(in srgb, var(--cv) 82%, #20262e); }' +
'  .cv.sobre.sobre-couleur .trait { height: 2px; background: var(--cv); }' +
'  .cv .tete-pale { background: var(--pale); border-bottom: 1px solid var(--cv); margin-bottom: 4px; }' +
'  .cv .col-pale { background: var(--pale); padding: 2px 12px 12px; }' +
'  .cv .bloc-pale { background: var(--pale); padding: 4px 12px 8px; margin-top: 8px; }' +
'  .cv.cadre { box-shadow: inset 0 0 0 3px var(--cv), 0 2px 10px rgba(0,0,0,.18); }' +
// Variete (paire 6, 2026-10-11) : « Cadre de page » devient un DOUBLE cadre (trait de 3 px, espace blanc, filet fin de la meme couleur) ; « Cadre et barre » (cadre-page) garde son cadre simple.
(g === 'cadre' && !cadrePage ? '  .cv.cadre { box-shadow: inset 0 0 0 3px var(--cv), inset 0 0 0 6px #ffffff, inset 0 0 0 7px var(--cv), 0 2px 10px rgba(0,0,0,.18); }' : '') +
'  .cv.cadre .tete-centree { justify-items: center; text-align: center; }' +
'  .cv.cadre .tete-centree .coord { align-items: center; }' +
'  .cv.cadre .corps.deux > div:first-child { border-right: 1px solid var(--cv); padding-right: 10px; }' +
'  .cv.picto { border-top: 5px solid var(--cv); }' +
'  .cv.picto.ico h2::before { border-radius: 50%; width: 13px; height: 13px; }' +
// TACHE (Denis, 2026-09-25) : reglages supplementaires sur les modeles de la maquette (voir cvPdfTemplateMaquette.js, tete de fichier).
'  .cv .rub-sec { min-width: 0; }' +
'  .cv .tete.libre { display: block; position: relative; padding: 0 !important; }' +
'  .cv .tete.libre[data-disp="4"] .metier, .cv .tete.libre[data-disp="4"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="4"] .nom, .cv .tete.libre[data-disp="4"] .metier { font-weight: 700; }' +
'  .cv .tete.libre[data-disp="4"] .photo-mq { width: 84px; height: 84px; margin: 6px 0 4px 0; }' +
(enteteEmpile ? ('  .cv .tete.libre[data-disp="5"] .metier, .cv .tete.libre[data-disp="5"] .accroche { text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"], .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] { display: flex; align-items: center; gap: 16px; }' +
'  .cv .tete.libre[data-disp="5"] .blc[data-bl="nom"] .nom, .cv .tete.libre[data-disp="5"] .blc[data-bl-h="nom"] .nom { margin: 0; text-align: left; }' +
'  .cv .tete.libre[data-disp="5"] .photo-mq { width: 64px; height: 64px; margin: 0; flex: none; }') : '') +
'  .cv .tete.libre > .blc { position: absolute; }' +
'  .cv .blc .nom { font-size: calc(21px * var(--k, 1) * var(--kh, 1)); }' +
'  .cv .blc .coord { margin-top: 0; font-size: calc(11.5px * var(--k, 1) * var(--kh, 1)); }' +
'  .cv .blc .metier { font-size: calc(19px * var(--k, 1) * var(--kh, 1)); padding-top: 0; text-wrap: balance; }' +   // titre sur deux lignes de longueur proche (« AGENT DE » / « SECURITE »), jamais « AGENT » / « DE » / « SECURITE »
'  .cv .blc .accroche { font-size: calc(11px * var(--k, 1) * var(--kh, 1)); }' +
'  .cv .poi-l, .cv .poi-h { display: none; position: absolute; z-index: 6; touch-action: none; }' +
'  .cv .poi-l { top: 0; right: -16px; bottom: 0; width: 32px; cursor: ew-resize; border-radius: 8px; }' +
'  .cv .poi-l::after { content: ""; position: absolute; top: 50%; right: 11px; transform: translateY(-50%); width: 7px; height: 44px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }' +
'  .cv .poi-h { left: 0; right: 0; bottom: -16px; height: 32px; cursor: ns-resize; border-radius: 8px; }' +
'  .cv .poi-h::after { content: ""; position: absolute; left: 50%; bottom: 11px; transform: translateX(-50%); height: 7px; width: 56px; border-radius: 4px; background: #5d6875; box-shadow: 0 0 0 2px rgba(255,255,255,.85); }' +
'  .cv .poi-l:hover, .cv .poi-h:hover { background: rgba(31,90,168,.12); }' +
'  .cv .poi-l:hover::after, .cv .poi-h:hover::after, .cv .poi-l:active::after, .cv .poi-h:active::after { background: #1f5aa8; }' +
'  @media print { .cv .poi-l, .cv .poi-h { display: none !important; } .cv [data-bl] { outline: none !important; background: none !important; } }' +
'  .cv .tete-plat, .cv.degr .tete-plat { background: var(--cv); }' +
'  .cv.degr .tete-inv:not(.tete-diag):not(.tete-vague) { background: linear-gradient(135deg, var(--cv2), var(--cv)); }' +
// Sens du dégradé du bandeau (raccourci « Dégradé » du choix simple, 11/12/2026) : les bandeaux en diagonale et en vague suivent aussi le sens inverse ;
// SANS colonne de page, le dégradé du bandeau va de gauche à droite (sens inverse : de droite à gauche). Avec une colonne, il reste vertical comme elle.
'  .cv.degr .tete-inv.tete-diag::before, .cv.degr .tete-inv.tete-vague:not(.tete-plat)::before { background: linear-gradient(160deg, var(--cv2), var(--cv)); }' +
'  .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-fond:not(.tete-diag):not(.tete-vague):not(.tete-plat):not(.tete-inv) { background: linear-gradient(90deg, var(--cv), var(--cv2)); }' +
'  .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-inv:not(.tete-diag):not(.tete-vague):not(.tete-plat) { background: linear-gradient(90deg, var(--cv2), var(--cv)); }' +
'  .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-diag::before, .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-vague:not(.tete-plat)::before { background: linear-gradient(90deg, var(--cv), var(--cv2)); }' +
'  .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-inv.tete-diag::before, .cv.degr:not(.col-vague-g):not(.col-vague-d) .tete-inv.tete-vague:not(.tete-plat)::before { background: linear-gradient(90deg, var(--cv2), var(--cv)); }' +
// Colonne de page ET bandeau : le bandeau prend la tranche du haut du MEME dégradé que la colonne (même hauteur de page), donc même couleur au croisement, sans ligne de séparation (consigne 811).
(['g', 'd'].map(function (c) {
  var p = '.cv.degr.col-vague-' + c, g = 'linear-gradient(' + (degradeInverse ? '0deg' : '180deg') + ', var(--cv), var(--cv2)) 0 0 / 100% 297mm no-repeat';
  // Bandeau d'une seule couleur (« Couleur unie ») au-dessus d'une colonne en dégradé : la colonne reste de la même couleur que le bandeau jusqu'au bas du bandeau, PUIS le dégradé commence
  // (retour de Denis 20/12/2026 : une ligne droite apparaissait au croisement). --tete-bas (hauteur du bandeau) est posé après le rendu par _pdfInjecterResultat (cvPdfPanneauReglages.js).
  var colSansRupture = degradeInverse ? '' : '  ' + p + ':has(.tete-plat)::before { background: linear-gradient(180deg, var(--cv) 0, var(--cv) var(--tete-bas, 0px), var(--cv2) 297mm); }';
  return '  ' + p + ' .tete-fond:not(.tete-plat):not(.tete-diag):not(.tete-vague) { background: ' + g + '; }' +
    '  ' + p + ' .tete-diag::before, ' + p + ' .tete-vague:not(.tete-plat)::before { background: ' + g + '; }' + colSansRupture;
}).join('')) +
'  .cv .tete-2c { grid-template-columns: 1fr 1.7fr; }' +
'  .cv .tete-fond .nom, .cv .tete-fond .metier, .cv .tete-fond { color: ' + texteSurBandeau + '; }' +
'  .cv .col-fond, .cv .bloc-fond { color: ' + texteSurFond + '; }' +
'  .cv .col-fond h2, .cv .bloc-fond h2 { color: ' + texteSurFond + '; }' +
'  .cv .col-fond .pill { color: ' + texteSurFond + '; }' +
(opts.texteFondColonnes === 'noir' ? '  .cv .col-fond .pill { background: rgba(0,0,0,.08); }  .cv .col-fond h2 { border-bottom-color: rgba(0,0,0,.28); }  .cv .col-fond .meta, .cv .col-fond .lieu-gris { color: rgba(0,0,0,.7); }' : '') +
'  .cv .tete-fond .coord div::before { background: ' + texteSurBandeau + '; }' +
(degradeInverse ? '  .cv.degr .col-fond { background: linear-gradient(165deg, var(--cv2), var(--cv)); }' : '') +
'  .cv .col-titres { background: none !important; color: inherit; padding: 0; }' +
'  .cv .col-titres h2 { background: var(--cv); color: ' + texteSurFond + '; border-bottom: 0; padding: 3px 8px; border-radius: 4px; }' +
'  .cv .col-diag-d { clip-path: polygon(0 0, 100% 0, 100% 100%, 12% 100%); padding-left: 22px; }' +
'  .cv .col-diag-g { clip-path: polygon(0 0, 88% 0, 100% 100%, 0 100%); padding-right: 22px; }' +
'  .cv .bande-coord { display: flex; flex-wrap: wrap; gap: 4px 14px; padding: 5px 12px; background: var(--cv); color: ' + texteSurFond + '; border-radius: ' + (coinsArrondis ? '14px' : '6px') + '; font-size: calc(11.5px * var(--kh, 1)); margin-top: 4px; }' +
'  .cv .bande-coord .icone-ligne { margin-right: 4px; }' +
'  .cv .bande-cles { padding-top: 2px; }' +
'  .cv .photo-mq.anneau { box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--cv); }' +
(lectureGuidee ? '  .cv:not(.sobre) .tete:not(.tete-fond) .nom { text-transform: uppercase; letter-spacing: .04em; }' : '') +
((styleTitres === 'sans-decor' || styleTitres === 'aucun') ? '  .cv h2 { border-bottom: 0; }' : '') +
(titresFilet === 'filet' ? '  .cv h2 { border-bottom: 0; }  .cv h2 .filet-filet { flex: 1 1 auto; min-width: 14px; height: 1px; background: currentColor; align-self: center; }' : '') +
(titresFilet === 'court' ? '  .cv h2 { border-bottom: 0; display: block; }  .cv h2 .filet-court { display: block; width: 26px; height: 3px; background: currentColor; margin-top: 3px; }' : '') +
(styleTitres === 'bandeau' ? '  .cv h2 { background: var(--cv); color: #fff; border-bottom: 0; padding: 3px 10px; border-radius: ' + (coinsArrondis ? '10px' : '4px') + '; display: inline-flex; max-width: 100%; }  .cv .col-fond h2, .cv .bloc-fond h2 { background: rgba(255,255,255,.22); }  .cv.ico h2::before { background: #fff; }' : '') +
'  .cv .icone-titre { display: inline-flex; align-items: center; justify-content: center; width: 1.7em; height: 1.7em; border-radius: 50%; background: var(--cv); flex: none; }' +
'  .cv .icone-titre .icone-ligne { width: 0.55em; height: 0.55em; margin: 0; stroke: #fff; }' +
'  .cv.titres-pastille h2 { border-bottom: 0; padding-bottom: 0; color: #1b1b1b; }' +
'  .cv.titres-pastille h2::before { display: none; }' +
'  .cv.pille .item > .ligne { background: var(--cv); border-radius: 15px; padding: 4px 14px; align-items: center; color: #fff; }' +
'  .cv.pille .item > .ligne .dates { color: rgba(255,255,255,.85); }' +
'  .cv.pille .col-fond .item > .ligne { background: rgba(255,255,255,.22); }' +
'  .cv .ent-ameliore { font-weight: 600; }' +
'  .cv.modele-app .pill.texte { display: inline; }' +
'  .cv .bloc-encadre { border: 1px solid var(--cv); border-radius: 16px; padding: 2px 10px 8px; margin-top: 10px; }' +
'  .cv .bloc-encadre h2 { margin-top: 8px; }' +
((bordBandeau ? (bordBandeau === 'arrondi' || (bordBandeau === 'vallonne' && coinsArrondis)) : coinsArrondis) ? '  .cv .tete-fond:not(.tete-diag):not(.tete-vague) { border-radius: ' + (bordBandeau === 'arrondi' ? (bandeauSens === 2 ? '26px' : (bandeauSens === 1 ? '26px 26px 0 0' : '0 0 26px 26px')) : '0 0 26px 26px') + '; }' : '') +
'  .page-a4.cv.filet { border-top: 6px solid var(--cv); }' +
'  .page-a4.cv.cadre-page { border: 5px solid var(--cv); }' +
(enteteMin ? '  .cv .tete-fond:not(.libre) { min-height: ' + enteteMin + 'px; box-sizing: border-box; }' : '') +
'  .cv .tete-fond.tete-vague { background: none; position: relative; padding-bottom: 34px !important; }' +
'  .cv .tete-plat.tete-vague, .cv.degr .tete-plat.tete-vague { background: none; }' +
'  .cv .tete-vague::before { content: ""; position: absolute; inset: 0; background: var(--cv); clip-path: ' + polyHaut + '; z-index: 0; ' + bandeauAvant + ' }' +
'  .cv.degr .tete-vague:not(.tete-plat)::before { background: linear-gradient(160deg, var(--cv), var(--cv2)); }' +
'  .cv .tete-vague > div { position: relative; z-index: 1; }' +
// Bandeau PALE du Sobre : la forme choisie est dessinee dans la teinte pale (texte sombre, pas de texte a deux tons)
'  .cv .tete-pale.tete-vague { background: none; position: relative; padding-bottom: 34px !important; border-bottom: 0; }  .cv .tete-pale.tete-vague::before { background: var(--pale) !important; }' +
(clipTexte ? '  .cv { --clip-bandeau: ' + clipTexte + '; }' : '') +
(enteteFond && colVague && !colVide && texteSurFond === '#ffffff' && /^polygon\(/.test(colVagueDroite ? polyColD : polyColG) ? '  .cv { --clip-colonne-sous: ' + (colVagueDroite ? polyColD : polyColG) + '; }' : '') +
(texteHors !== 'aucun' && (clipTexte || colonneClipTexte) ? (
    (clipTexte ? '  .cv { --clip-bandeau: ' + clipTexte + '; --hors: ' + couleurHors + '; --hors-actif: 1; }' : '') +
    (colonneClipTexte ? '  .cv { --clip-colonne: ' + colonneClipTexte + '; --hors: ' + couleurHors + '; --hors-actif-col: 1; }' : '') +
    '  .cv .tete-hors { background: none !important; box-shadow: none !important; pointer-events: none; user-select: none; z-index: 4; }  .cv .tete-hors::before { display: none !important; }' +
    '  .cv .tete-hors, .cv .tete-hors * { color: var(--hors) !important; pointer-events: none !important; }  .cv .tete-hors .coord div::before { background: var(--hors) !important; }  .cv .tete-hors .accroche { border-left-color: var(--hors) !important; }' +
    // le titre du metier est repris des deux cotes (colonnes inversees : un titre a cheval sur le bord de la colonne restait blanc sur le papier, 04/12/2026)
    // dans le cas de la COLONNE, seuls les textes blancs (nom et coordonnees a gauche, accroche a droite) sont dans la colonne : tout le reste de l'en-tete reste invisible dans la copie
    (enteteEmpile ? '  .cv .tete-hors-colonne[data-disp="5"] * { visibility: visible !important; }' : '') +
    '  .cv .tete-hors-colonne * { visibility: hidden; }  .cv.col-vague-g .tete-hors-colonne .nom, .cv.col-vague-g .tete-hors-colonne .coord, .cv.col-vague-g .tete-hors-colonne .coord *, .cv.col-vague-d .tete-hors-colonne .accroche, .cv.col-vague-d .tete-hors-colonne .accroche *, .cv .tete-hors-colonne .metier, .cv .tete-hors-colonne .metier * { visibility: visible; }' +
    '  .cv.col-vague-g .tete-hors-colonne .blc[data-bl-h="nom"] *, .cv.col-vague-g .tete-hors-colonne .blc[data-bl-h="coord"] *, .cv.col-vague-d .tete-hors-colonne .blc[data-bl-h="accroche"] *, .cv .tete-hors-colonne .blc[data-bl-h="metier"] * { visibility: visible; }' +
    '') : '') +
(bandeauVide ? '  .cv .tete-vide, .cv .tete-vide .nom, .cv .tete-vide .metier { color: #1f2933; }  .cv .tete-vide .coord div::before { background: #1f2933; }  .cv .tete-vide .accroche { border-left-color: var(--cv); }' : '') +
'  .cv.col-vague-g, .cv.col-vague-d { isolation: isolate; }' +
'  .cv.col-vague-g::before, .cv.col-vague-d::before { content: ""; position: absolute; top: 0; bottom: 0; width: ' + (colVague ? r2(colVagueMm - colFondRentre) : colVagueMm) + 'mm; background: var(--col, var(--cv)); z-index: -1; }' +
'  .cv.degr.col-vague-g::before, .cv.degr.col-vague-d::before { background: linear-gradient(' + (degradeInverse ? '0deg' : '180deg') + ', var(--cv), var(--cv2)); }' +
'  .cv.col-vague-g::before { left: 0; clip-path: ' + polyColG + '; }' +
'  .cv.col-vague-d::before { right: 0; clip-path: ' + polyColD + '; }' +
(colTeinte ? (function () {
  // Les entailles du bord (sens 4) : six bandes de 2,6 mm, une sur deux, dans une teinte claire de la couleur de la colonne. Dessinees par le ::after de la page (derriere le texte, loin des 10 mm du texte) ;
  // pas de fond en image sur le ::before : le controle de lisibilite du texte (cvPdfLisibilite.js) ne comprend pas ce cas et laisserait un texte sombre sur la colonne.
  var cote = colVagueDroite ? 'right' : 'left';
  var bandes = function (couleur) { return 'repeating-linear-gradient(180deg, ' + couleur + ' 0, ' + couleur + ' 8.3333%, transparent 8.3333%, transparent 16.6667%)'; };
  var teinte = function (c) { return 'color-mix(in srgb, ' + c + ' 40%, white)'; };
  return '  .cv.col-vague-g::after, .cv.col-vague-d::after { content: ""; position: absolute; top: 0; bottom: 0; ' + cote + ': 0; width: 2.6mm; z-index: -1; pointer-events: none; background: ' + bandes('#c5cbd8') + '; background: ' + bandes(teinte('var(--col, var(--cv))')) + '; }' +
    '  .cv.degr.col-vague-g::after, .cv.degr.col-vague-d::after { background: ' + bandes('#c5cbd8') + '; background: ' + bandes(teinte('var(--cv)')) + '; }';
})() : '') +
(colFormeActive ? '  .cv.col-forme.col-vague-g::before { clip-path: ' + polyColG + '; }  .cv.col-forme.col-vague-d::before { clip-path: ' + polyColD + '; }' +
  (colAvant ? '  .cv.col-forme.col-vague-g::before { ' + ((colForme === 'filets') ? '' : 'left: 6mm; width: ' + r2(colVagueMm - colFondRentre - 6) + 'mm; ') + colAvant.replace('%COTE%', 'right') + ' }' +
    '  .cv.col-forme.col-vague-d::before { ' + ((colForme === 'filets') ? '' : 'right: 6mm; width: ' + r2(colVagueMm - colFondRentre - 6) + 'mm; ') + colAvant.replace('%COTE%', 'left') + ' }' : '') +
  (colPad ? '  .cv.col-forme.col-vague-g .col-fond { padding-right: ' + colPad + 'mm !important; }  .cv.col-forme.col-vague-d .col-fond { padding-left: ' + colPad + 'mm !important; }' : '') +
  (colVide ? '  .cv.col-vide .col-fond, .cv.col-vide .bloc-fond, .cv.col-vide .col-fond h2, .cv.col-vide .bloc-fond h2, .cv.col-vide .col-fond .pill { color: #1f2933; }' +
    '  .cv.col-vide .col-fond .pill { background: rgba(0,0,0,.08); }  .cv.col-vide .col-fond h2 { border-bottom-color: rgba(0,0,0,.28); }  .cv.col-vide .col-fond .meta, .cv.col-vide .col-fond .lieu-gris { color: rgba(0,0,0,.7); }' +
    (enteteFond ? '' : '  .cv.col-vide.col-vague-g .tete:not(.libre) > div:first-child .nom, .cv.col-vide.col-vague-g .tete:not(.libre) > div:first-child .coord, .cv.col-vide.col-vague-g .blc[data-bl="nom"] .nom, .cv.col-vide.col-vague-g .blc[data-bl="coord"] .coord, .cv.col-vide.col-vague-d .tete:not(.libre) > .accroche, .cv.col-vide.col-vague-d .blc[data-bl="accroche"] .accroche { color: #1f2933; }  .cv.col-vide.col-vague-g .tete .coord div::before { background: #1f2933; }  .cv.col-vide.col-vague-d .tete .accroche { border-left-color: rgba(0,0,0,.35); }') : '') : '') +
// Nom en vertical (bande de 12 mm a gauche) : tout le contenu est decale de 12 mm, la colonne reelle l'est donc aussi (12 x (1 - part de la colonne) mm de plus que prevu). Sans cette rallonge, le bord ondule du fond passait SOUS le texte de la colonne (« 2026 » blanc sur page blanche, mesure du 29/10/2026).
(nomVert && colVague && !colVagueDroite ? '  .cv.nom-vert.col-vague-g::before { width: ' + r2(colVagueMm - colFondRentre + 12 * (1 - largeurGauche / 100) - ((colAvant && colForme !== 'filets') ? 6 : 0)) + 'mm; }' : '') +
// Bord vallonne (par defaut) de la colonne coloree : le bord interieur ondule de 0 a 3 mm, le texte de la colonne commençait pile sur ce bord et se retrouvait par endroits sur le papier (titre gris sur blanc d'un cote, sur bleu de l'autre, illisible ; mq-epure, colonne a droite, mesure du 29/10/2026). 3 mm de marge interieure du cote du bord.
(colVague && !opts.colonneBordDroit && !colFormeActive ? '  .cv.col-vague-g:not(.col-forme) .col-fond { padding-right: 3mm !important; }  .cv.col-vague-d:not(.col-forme) .col-fond { padding-left: 3mm !important; }' : '') +
// Arche (haut de la colonne en demi-cercle) : a hauteur du premier titre de rubrique, la courbe est encore a environ 6 mm du bord de la colonne, le texte commençait en deçà et ses premieres lettres se retrouvaient sur le papier (titre gris sur blanc puis sur bleu, illisible ; mq-epure, colonne a droite, arche, mesure du 29/10/2026). 7 mm de marge interieure du cote de l'arche.
(archeColonne && colSens !== 1 ? '  .cv.col-arche.col-vague-g .col-fond { padding-right: 7mm !important; }  .cv.col-arche.col-vague-d .col-fond { padding-left: 7mm !important; }' : '') +
// Colonne DOUCE des modeles Sobre (etape 4.4, maquette validee par Denis le 2026-10-21) : teinte claire de la couleur du CV (le texte est passe en sombre par le panneau) ; « pleine » reprend la couleur du CV.
(colVague && allure === 'sobre' && opts.colonneTeinte === 'douce' ? '  .cv.col-vague-g::before, .cv.col-vague-d::before { background: var(--pale); }' : '') +
'  .cv.col-vague-g .col-fond, .cv.col-vague-d .col-fond { background: none !important; border-radius: 0; padding-left: 0; padding-right: 0; }' +
(enteteEmpileSurColonne ? '  .cv.col-vague-g .tete.libre[data-disp="5"] .nom, .cv.col-vague-g .tete.libre[data-disp="5"] .coord, .cv.col-vague-g .tete.libre[data-disp="5"] .metier, .cv.col-vague-g .tete.libre[data-disp="5"] .accroche, .cv.col-vague-d .tete.libre[data-disp="5"] .nom, .cv.col-vague-d .tete.libre[data-disp="5"] .coord, .cv.col-vague-d .tete.libre[data-disp="5"] .metier, .cv.col-vague-d .tete.libre[data-disp="5"] .accroche { color: ' + texteSurBandeau + '; }  .cv .tete.libre[data-disp="5"] .coord div::before { background: ' + texteSurBandeau + '; }' : '') +
'  .cv.col-vague-g .tete:not(.libre) > div:first-child .nom, .cv.col-vague-g .tete:not(.libre) > div:first-child .coord, .cv.col-vague-g .blc[data-bl="nom"] .nom, .cv.col-vague-g .blc[data-bl="coord"] .coord, .cv.col-vague-d .tete:not(.libre) > .accroche, .cv.col-vague-d .blc[data-bl="accroche"] .accroche { color: ' + texteSurBandeau + '; }' +
'  .cv.col-vague-g .tete .coord div::before { background: ' + texteSurBandeau + '; }' +
(archeColonne && colSens !== 1 ? '  .cv.col-arche .tete:not(.libre) > div:first-child { padding: 22mm 2mm 0 12mm; }' : '') +
'  .cv.col-vague-d .tete .accroche { border-left-color: rgba(255,255,255,.5); }' +
(metierDansColonne ? '  .cv.col-vague-d .blc[data-bl="metier"] .metier { color: ' + texteSurFond + '; }' : '') +
// « Chronologique » : colonne pale (teinte du Sobre), dates dans la marge, duree en italique, photo ronde en haut de la colonne.
(edito ? '  .cv.edito .tete-edito .nom { font-size: 46px; line-height: 1; font-weight: 700; color: var(--cv); letter-spacing: -.5px; overflow-wrap: anywhere; }' +
  '  .cv.edito.edito-serif .tete-edito .nom { font-family: Georgia, "Times New Roman", serif; }' +
  '  .cv.edito .tete-edito .metier { font-size: 19px; text-align: left; margin-top: 10px; line-height: 1.15; }' +
  '  .cv.edito .tete-edito .accroche { border-left: 0; padding-left: 0; margin-top: 8px; text-align: left; }' +
  '  .cv.edito .tete-edito .coord { margin-bottom: 4px; }' +
  '  .cv.edito.sepcol .corps.deux > div:first-child { border-right: 1.5px solid var(--cv); }' : '') +
(cartesCouleurs ? '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+2) { border-top-color: hsl(from var(--cv) calc(h + 40) s l); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+3) { border-top-color: hsl(from var(--cv) calc(h + 80) s l); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+4) { border-top-color: hsl(from var(--cv) calc(h + 160) s l); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+5) { border-top-color: hsl(from var(--cv) calc(h + 240) s l); }' +
  // Variete (paire 5, 2026-10-11) : chaque carte prend AUSSI un fond tres pale de sa propre teinte (comme son filet), ce qui distingue vraiment « Cartes colorees » de « Cartes » (cartes toutes de la meme teinte). Fonds tres clairs : lisibles en noir et blanc.
  '  .cv.cartes-couleurs .col-cartes .rub-sec { background: hsl(from var(--cv) h 45% 95%); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+2) { background: hsl(from var(--cv) calc(h + 40) 45% 95%); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+3) { background: hsl(from var(--cv) calc(h + 80) 45% 95%); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+4) { background: hsl(from var(--cv) calc(h + 160) 45% 95%); }' +
  '  .cv.cartes-couleurs .col-cartes .rub-sec:nth-child(5n+5) { background: hsl(from var(--cv) calc(h + 240) 45% 95%); }' +
  '  .cv.cartes-couleurs .tete .accroche { border: 1.5px solid var(--cv); background: var(--pale); }' : '') +
(opts.titresRuban ? '  .cv.titres-ruban h2 { display: flex; max-width: 100%; background: var(--cv); color: #ffffff; border-bottom: 0; padding: 3px 18px 3px 10px; border-radius: 0; clip-path: polygon(0 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 0 100%); }' +
  '  .cv.titres-ruban .col-fond h2 { background: #ffffff; color: var(--cv); }' : '') +
(coinCouleur ? '  .cv.coin-actif { isolation: isolate; }  .cv .coin-couleur { position: absolute; top: 0; left: 0; width: 38mm; height: 38mm; background: color-mix(in srgb, var(--cv) 38%, #ffffff); clip-path: polygon(0 0, 100% 0, 0 100%); z-index: 1; mix-blend-mode: multiply; pointer-events: none; }' : '') +
(epure ? '  .cv.epure .nom { font-weight: 300; font-size: calc(26px * var(--kh, 1)); letter-spacing: .05em; }' +
  '  .cv.epure h2 { border-bottom: 0; letter-spacing: .24em; font-weight: 600; color: #7a8696; margin-top: 18px; }' : '') +
(technique ? '  .cv.technique .tete-technique .nom { font-size: 30px; font-weight: 800; color: var(--cv); line-height: 1.05; }' +
  '  .cv.technique .tete-technique .metier { font-size: 17px; text-align: left; margin-top: 3px; }' +
  '  .cv.technique .tete-technique .accroche { border-left: 0; padding-left: 0; margin-top: 6px; text-align: left; }' +
  '  .cv.technique .tete-technique .infos-tech { text-align: right; }' +
  '  .cv.technique .tete-technique .infos-tech .photo-mq { margin-left: auto; }' +
  '  .cv.technique h2 { background: var(--cv); color: #ffffff; padding: 2px 10px; margin-top: 8px; margin-bottom: 6px; border-bottom: 0 !important; text-transform: uppercase; letter-spacing: .6px; }' +
  '  .cv.technique .item + .item { border-top: 1px solid #8a93a0; padding-top: 7px; margin-top: 7px; }' +
  '' : '') +
(cartes ? '  .cv.cartes .col-cartes .rub-sec { background: var(--pale); border-top: 3px solid var(--cv); border-radius: 6px; padding: 6px 10px 8px; margin-bottom: 10px; }' +
  '  .cv.cartes .col-cartes .rub-sec h2 { display: inline-block; background: #ffffff; padding: 2px 10px; margin: 0 0 6px; border: 0 !important; border-radius: 4px; }' +
  '  .cv.cartes .tete .accroche { background: var(--pale); padding: 8px 10px; border-radius: 6px; border-left: 0; }' : '') +
(grille ? '  .cv.grille h2 { text-transform: uppercase; letter-spacing: 2px; color: var(--cv); border-bottom: 0 !important; }' +
  '  .cv.grille .rub-sec { border-bottom: 1.5px solid var(--cv); padding-bottom: 8px; margin-bottom: 8px; }' +
  '  .cv.grille .rub-sec:last-child { border-bottom: 0; }' +
  '  .cv.grille.sepcol .corps.deux > div:first-child { border-right: 1.5px solid var(--cv); }' : '') +
(editoLarge ? '  .cv.edito-large .tete-edito-large .nom { font-size: 40px; font-weight: 300; letter-spacing: 1px; text-transform: uppercase; line-height: 1.05; color: #1c2430; }' +
  '  .cv.edito-large .tete-edito-large .metier { font-size: 30px; font-weight: 300; letter-spacing: 1px; text-transform: uppercase; color: var(--cv); text-align: left; margin-top: 2px; line-height: 1.05; }' +
  '  .cv.edito-large .tete-edito-large .infos-large { text-align: right; }' +
  '  .cv.edito-large .tete-edito-large .infos-large .photo-mq { margin-left: auto; }' +
  '  .cv.edito-large .accroche-large { margin: 6px 0 10px; }' +
  '  .cv.edito-large h2 { text-transform: uppercase; font-weight: 400; font-size: 1.45em; letter-spacing: .5px; color: var(--cv); border-bottom: 0 !important; }' +
  '  .cv.edito-large.edito-serif h2 { font-family: Georgia, "Times New Roman", serif; }' +
  '  .cv.edito-large .corps.deux > div:first-child h2 { font-size: min(1.05em, 18px); letter-spacing: 0; }' +
  '  .cv.edito-large.edito-inv .corps.deux > div:first-child h2 { font-size: 1.45em; letter-spacing: .5px; }' +
  '  .cv.edito-large.edito-inv .corps.deux > div:last-child h2 { font-size: min(1.05em, 18px); letter-spacing: 0; }' : '') +
(chrono ? (allure === 'sobre' ? '  .cv.chrono.col-vague-g::before, .cv.chrono.col-vague-d::before { background: var(--pale); }' : '') +
  '  .cv.chrono .item-chrono { display: grid; grid-template-columns: 25mm 1fr; column-gap: 3mm; position: relative; }' +
  '  .cv.chrono .cdates { text-align: right; color: var(--cv); font-size: .92em; line-height: 1.3; }' +
  '  .cv.chrono .cdates .lieu-marge { display: block; color: #4b5563; }' +
  '  .cv.chrono .item:not(.item-chrono) { margin-left: 28mm; }' +
  '  .cv.chrono .col-fond .item:not(.item-chrono) { margin-left: 0; }' +
  '  .cv.chrono .duree-exp { font-style: italic; color: #374151; font-size: .92em; }' +
  '  .cv.chrono .tete-chrono .accroche { border-left: 0; padding-left: 0; }' +
  '  .cv.chrono .tete-chrono .nom { color: var(--cv); }' +
  '  .cv.chrono .tete-chrono .metier, .cv.chrono .tete-chrono .accroche { text-align: left; }' +
  '  .cv.chrono .photo-col { display: flex; justify-content: center; padding-top: 2mm; }' +
  '  .cv.chrono .photo-col .photo-mq { width: 34mm; height: 34mm; border-radius: 50%; object-fit: cover; }' : '') +
'  .cv.nom-vert { padding-left: 12mm; }' +
'  .cv .bande-nom-vert { position: absolute; top: 0; left: 0; width: 12mm; height: 100%; background: var(--cv); display: flex; align-items: center; justify-content: center; z-index: 3; }' +
'  .cv .bande-nom-vert > span { writing-mode: vertical-rl; transform: rotate(180deg); color: ' + texteSurFond + '; font-weight: 700; font-size: calc(14px * var(--kh, 1)); letter-spacing: .05em; white-space: nowrap; }' +
'  .cv .photo-mq.photo-losange { width: 84px; height: 84px; border-radius: 0; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); box-shadow: none; }' +
'  .cv .tete-med { position: relative; margin-bottom: 38px; }' +
'  .cv .tete-med:not(.libre) { grid-template-columns: 1.6fr 1fr 1.5fr; }' +
'  .cv .tete-med:not(.libre) > div:first-of-type { padding-left: 22mm; }' +
'  .cv .photo-mq.medaillon { position: absolute; left: ' + pad + '; bottom: 0; transform: translateY(50%); width: 72px; height: 72px; margin: 0; z-index: 4; box-shadow: 0 0 0 4px #fff; }' +
'  .cv .tete-centree { justify-items: center; text-align: center; }' +
'  .cv .tete-centree .coord { align-items: center; }' +
(styleTitres === 'pastille' ? '  .cv.ico h2::before { border-radius: 50%; width: 13px; height: 13px; }' : '') +
(bordureEpaisse ? '  .cv h2 { border-bottom-width: 2px; }  .cv .trait { height: 6px; }  .cv .accroche { border-left-width: 3px; }' : '') +
(coinsArrondis ? '  .cv .pill { border-radius: 14px; }  .cv .pill.rect { border-radius: 8px; }  .cv .col-fond, .cv .bloc-fond { border-radius: 14px; }' : '') +
(eviterTitreSeul ? '  .cv h2 { break-after: avoid; }' : '') +
'  .cv .ent-ameliore { color: var(--cv); }' +
'  .cv.pleine { display: flex; flex-direction: column; padding-bottom: 0; }' +
'  .cv.pleine .corps { flex: 1; display: grid; align-items: stretch; }' +
'  .cv.pleine .col-fond { border-bottom-left-radius: 0; border-bottom-right-radius: 0; }' +
(fondPuces ? '  .cv .pill { background: ' + fondPuces + '; }' : '') +
(textePuces ? '  .cv .pill { color: ' + textePuces + '; }' : '') +
'  .cv .lieu-italique { font-style: italic; }' +
'  .cv .lieu-gris { color: #6b7684; }' +
'  .cv .col-fond .lieu-gris, .cv .bloc-fond .lieu-gris { color: rgba(255,255,255,.78); }' +
'  .cv .ctl-exp { position: absolute; right: -2px; top: -3px; display: none; gap: 2px; z-index: 4; }' +
'  .cv .pill .x, .cv li .x { display: none; }' +
'  .cv.justif .item li, .cv.justif .accroche { text-align: justify; }' +
'  .cv.sepcol .corps.deux > div:first-child { border-right: 1px solid #d5dbe4; padding-right: 8px; }' +
'  .cv.sans-icoc .coord div::before { display: none; }' +
'  .cv .icone-ligne { width: 0.85em; height: 0.85em; vertical-align: -0.1em; margin-right: 0.32em; flex-shrink: 0; }' +
// Consigne 669 (01/12/2026) : le resserrage accepte jusqu'à 2 px de trop (HAUTEUR_CIBLE_PX + 2) ; à l'impression ces 2 px, pris dans le blanc du bas de la feuille, ouvraient une 2e page vide.
// On retire donc 2 px de ce blanc (8 mm) à l'impression seulement : rien ne bouge à l'écran, rien ne change pour un CV qui tient déjà.
'  @media print { .page-a4.cv { margin: 0 auto; box-shadow: none; padding-bottom: calc(8mm - 2px); } .cv .item { break-inside: avoid; } }' +
'';

  var bandeNom = nomVert ? '<div class="bande-nom-vert"><span>' + ed('nom', nomComplet) + '</span></div>' : '';
  // Aucune teinte sur toute la page (decision de Denis, 2026-10-11 : une page entierement colorée coute de l'encre, photocopie en gris) : seules une colonne, un bandeau ou un coin se colorent.
  var pageHtml = '<div class="' + classes.join(' ') + '">' + (coinCouleur ? '<div class="coin-couleur"></div>' : '') + bandeNom + tete + bandeInfosHaut + corps + bandeInfosBas + '</div>';
  if (modeleComplet) {
    var rendu = _pdfCompletModeleAssembler(modeleComplet, {
      classes: classes, corps: corps, photo: photo, nomComplet: nomComplet, metier: metier, accroche: accroche, coordHtml: coordHtml, ed: ed, titreH2: titreH2,
      compHaut: compHaut, formAvant: formAvant, texteSurCouleur: texteSurBandeau, echapper: _pdfEscaperHtml, intitulesPerso: _pdfIntitulesPerso,
      periodes: _pdfCompletPeriodes(contenu.experiences || [], objetCV.experiences || [], function (e) { return _pdfFormaterPeriode(e.dateDebut, e.dateFin, 'exp'); }, opts.afficherDuree !== false),
      blocs: { pro: blocPro, comp: blocComp, exp: blocExperiences, form: blocForm, certifs: blocCertifs, engagements: blocEngagements, logi: blocLogi, langues: blocLangues, centres: blocCentres, infos: blocInfos }
    });
    css += rendu.css; pageHtml = rendu.pageHtml;
  }
  return { css: css + _pdfCssCouleursZones(opts.couleursZones, opts.zonesLiees) + _pdfCssTypoCommune(opts), pageHtml: pageHtml, nomComplet: nomComplet, largeurPage: largeurPage, hauteurPage: hauteurPage };
}

// TACHE (Denis, 2026-09-25, tranche 4) : port de ajusterHauteurTete() de la maquette. Appelee apres CHAQUE rendu (petit
// apercu dans le panneau, plein ecran) sur l'element de la feuille : place « coordonnees » juste sous le nom, « accroche »
// sous le titre en disposition 2 colonnes, et, tant que la personne n'a pas fixe la hauteur, adapte la hauteur de
// l'en-tete libre a son contenu.
// Zone libre des trois rectangles de competences (Rectangles arrondis) : le rectangle « Savoirs » se place, tant que la personne ne l'a pas deplace, juste
// sous les deux autres (avec le leger chevauchement du modele), et la zone prend la hauteur de son contenu tant que la personne ne l'a pas fixee.
// Options simples de typographie et de rythme, communes a TOUS les modeles (lot du 2026-10-21 : casse des titres, lettres espacees, separateur entre les experiences) ; rien n'est ecrit sans choix de la personne.
function _pdfCssTypoCommune(opts) {
  var titres = '.cv h2, .cv h3, .cv .fr-h, .cv .ph-h, .cv .ph-lh, .cv .rc-barre', css = '';
  var casse = ({ maj: 'uppercase', min: 'lowercase', normale: 'none' })[opts.titresCasse];
  if (casse) { css += '  ' + titres + ' { text-transform: ' + casse + ' !important; }'; }
  if (opts.titresEspaces) { css += '  ' + titres + ', .cv .metier, .cv .fr-metier { letter-spacing: 0.1em !important; }'; }
  if (opts.separateurExp === 'filet') { css += '  .cv .item + .item, .cv .rc-item + .rc-item, .cv .ph-item + .ph-item { border-top: 1px solid #d3d8df; padding-top: 6px; margin-top: 6px; }'; }
  if (opts.separateurExp === 'espace') { css += '  .cv .item + .item, .cv .rc-item + .rc-item, .cv .ph-item + .ph-item, .cv .fr-item + .fr-item { margin-top: 14px; }'; }
  return css;
}
// ============================================================
// Rectangles arrondis, zone libre (consigne 265, Denis, 12/11/2026 ; demonstration validee :
// docs/maquettes/maquette-rectangles-deplacables-texte-qui-se-pousse-2026-11-12.html).
// Les trois rectangles de competences se deplacent et se chevauchent librement ; mais le TEXTE d'un rectangle recouvert par un autre
// n'est jamais cache : il se pousse tout seul vers la partie libre du rectangle (en haut, a gauche, a droite ou en bas du recouvrement),
// en une a trois colonnes, et le rectangle grandit au besoin. Rien n'est enregistre : tout est recalcule a chaque rendu et a chaque geste.
// Ordre de preference : texte qui tient sans retour a la ligne > texte qui tient en agrandissant le rectangle (jamais « en haut », qui ne peut
// pas grandir sans passer sous le recouvrement) > texte avec lignes repliees > moindre depassement. Un rectangle recouvert a plus de 90 %
// reste a sa place et recoit data-couvert="1" (le cadre rouge du plein ecran previent deja la personne).
// Utilise seulement des mesures du DOM (offset*, plages de texte) : marche telle quelle dans l'apercu, le plein ecran et l'impression.
// ============================================================
function _pdfRectanglesPousserTexte(zb) {
  if (!zb) { return 0; }
  var doc = zb.ownerDocument, boites = [], BASE = { t: 10, r: 16, b: 10, l: 14 }, P = 12, T = 8;
  Array.prototype.forEach.call(zb.children, function (blc, i) {
    if (!blc.classList || !blc.classList.contains('blc')) { return; }
    var box = blc.querySelector('.rc-box'), ul = box && box.querySelector('ul.rc-fl');
    if (!box || !ul) { return; }
    boites.push({ blc: blc, box: box, ul: ul, idx: i, z: parseInt(blc.style.zIndex, 10) || 0, mh: parseFloat(box.getAttribute('data-mh')) || 0,
      kmin: ul.classList.contains('rc-2col') ? 2 : 1, base: [], pousse: false });
  });
  if (boites.length < 2) { return 0; }
  var remettre = function (o) {
    var s = o.box.style;
    s.paddingTop = s.paddingRight = s.paddingBottom = s.paddingLeft = '';
    s.minHeight = o.mh ? o.mh + 'px' : '';
    o.ul.style.columnCount = ''; o.ul.style.columnGap = '';
    Array.prototype.forEach.call(o.ul.children, function (li) { li.style.breakInside = ''; });
  };
  var rang = function (a, b) { return a.z !== b.z ? a.z - b.z : a.idx - b.idx; };
  var inter = function (a, b) {   // intersection de b avec a, en coordonnees locales de a
    var x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
    return (x2 > x1 + 1 && y2 > y1 + 1) ? { x: x1 - a.x, y: y1 - a.y, w: x2 - x1, h: y2 - y1 } : null;
  };
  var rectDe = function (o) { return { x: o.blc.offsetLeft, y: o.blc.offsetTop, w: o.blc.offsetWidth, h: o.blc.offsetHeight }; };
  var texteCouvert = function (o, couv) {
    var zr = o.blc.getBoundingClientRect(), k = zr.width / (o.blc.offsetWidth || 1) || 1, trouve = false;
    Array.prototype.forEach.call(o.box.querySelectorAll('.rc-boxt, li'), function (el) {
      if (trouve) { return; }
      var plage = doc.createRange(); plage.selectNodeContents(el);
      Array.prototype.forEach.call(plage.getClientRects(), function (q) {
        if (trouve || q.width <= 0) { return; }
        var l = (q.left - zr.left) / k, h = (q.top - zr.top) / k, r = (q.right - zr.left) / k, b = (q.bottom - zr.top) / k;
        couv.forEach(function (c) { if (!(r <= c.x + 1 || l >= c.x + c.w - 1 || b <= c.y + 1 || h >= c.y + c.h - 1)) { trouve = true; } });
      });
    });
    return trouve;
  };
  var poser = function (o, bande, k) {
    var W = o.W, H = o.H, bw = o.bw, s = o.box.style;
    var l = Math.max(BASE.l, Math.round(bande.x - bw)), r = Math.max(BASE.r, Math.round(W - (bande.x + bande.w) - bw));
    var t = Math.max(BASE.t, Math.round(bande.y - bw)), b = Math.max(BASE.b, Math.round(H - (bande.y + bande.h) - bw));
    s.paddingLeft = l + 'px'; s.paddingRight = r + 'px'; s.paddingTop = t + 'px'; s.paddingBottom = b + 'px'; s.minHeight = '0';
    o.ul.style.columnCount = k; o.ul.style.columnGap = '14px';
    Array.prototype.forEach.call(o.ul.children, function (li) { li.style.breakInside = k > 1 ? 'avoid' : ''; });
    var contenu = o.box.clientHeight - t - b, extra = 0;
    Array.prototype.forEach.call(o.ul.children, function (li, i) { extra += Math.max(0, li.offsetHeight - (o.base[i] || 0)); });   // hauteur ajoutee par les lignes qui se replient
    return { ch: contenu, def: Math.max(0, contenu - bande.h), replie: extra > 3, extra: extra };
  };
  var placer = function (o) {
    o.pousse = false;
    var moi = rectDe(o), couv = [];
    boites.forEach(function (a) { if (a !== o && rang(a, o) > 0) { var ra = rectDe(a), c = inter(moi, ra); if (c) { c.bas = ra.y + ra.h - moi.y; couv.push(c); } } });   // c.bas : vrai bas du rectangle qui couvre (meme s'il depasse le notre)
    o.blc.removeAttribute('data-couvert');
    if (!couv.length || !texteCouvert(o, couv)) { return; }
    var W = moi.w, H = moi.h;
    o.W = W; o.H = H; o.bw = o.box.clientLeft || 1;
    var cx1 = Math.min.apply(null, couv.map(function (c) { return c.x; })), cy1 = Math.min.apply(null, couv.map(function (c) { return c.y; }));
    var cx2 = Math.max.apply(null, couv.map(function (c) { return c.x + c.w; })), cy2 = Math.max.apply(null, couv.map(function (c) { return c.y + c.h; }));
    var cyBas = Math.max.apply(null, couv.map(function (c) { return c.bas; }));
    var aire = 0; couv.forEach(function (c) { aire += c.w * c.h; });
    if (aire / (W * H) > 0.9) { o.blc.setAttribute('data-couvert', '1'); }   // presque entierement couvert : le texte passe quand meme dessous (le rectangle grandit), le cadre rouge previent
    var bandes = [];
    // La bande « en bas » existe toujours, meme etroite : c'est la garantie que le texte trouve une place visible (le rectangle grandit vers le bas).
    var ajouter = function (nom, x, y, w, h, toujours) { if (w >= 100 && (h >= 44 || toujours)) { bandes.push({ nom: nom, x: x + P, y: y + T, w: w - 2 * P, h: Math.max(0, h - 2 * T), aire: w * h }); } };
    if (aire / (W * H) <= 0.9) { ajouter('haut', 0, 0, W, cy1); ajouter('gauche', 0, 0, cx1, H); ajouter('droite', cx2, 0, W - cx2, H); }
    ajouter('bas', 0, cyBas, W, H - cyBas, true);
    bandes.sort(function (a, b) { return b.aire - a.aire; });
    var cands = [], choix = null;
    for (var k = o.kmin; k <= 3 && !choix; k++) {
      for (var i = 0; i < bandes.length && !choix; i++) {
        // Une colonne de moins de 125 px (une quinzaine de lettres) casserait les mots : jamais proposee (sauf le nombre de colonnes de depart).
        if (k > o.kmin && (bandes[i].w - 14 * (k - 1)) / k < 125) { continue; }
        var m = poser(o, bandes[i], k), c = { bande: bandes[i], k: k, def: m.def, replie: m.replie, extra: m.extra, grandit: bandes[i].nom !== 'haut' };
        cands.push(c);
        if (c.def === 0 && !c.replie) { choix = c; }
      }
    }
    if (!choix) {
      // Rien ne tient tel quel. On garde ce qui peut se faire (le texte tient sans grandir, ou la bande peut grandir : jamais « en haut », qui ne peut pas grandir sans passer
      // sous le recouvrement) et on prend le moins couteux : la croissance du rectangle en pixels + deux fois la hauteur ajoutee par les lignes qui se replient. Eviter une grande
      // croissance evite qu'un rectangle qui en couvre un autre fasse grandir toute la zone de proche en proche (essai reel au pointeur du 12/11/2026 : 939 px de haut).
      var cout = function (c) { return c.def + 2 * c.extra; };
      choix = cands.filter(function (c) { return c.def === 0 || c.grandit; }).sort(function (a, b) { return cout(a) - cout(b) || a.k - b.k; })[0] || cands[0];
    }
    poser(o, choix.bande, choix.k);
    (zb.__rcInfo = zb.__rcInfo || {})[o.blc.getAttribute('data-bl')] = { bande: choix.bande.nom, k: choix.k, def: choix.def, replie: choix.replie, W: W, H: H, cands: cands.map(function (c) { return c.bande.nom + '/' + c.k + '/d' + c.def + '/x' + c.extra + '/h' + Math.round(c.bande.h) + '/w' + Math.round(c.bande.w); }), couv: couv.map(function (c) { return [Math.round(c.x), Math.round(c.y), Math.round(c.w), Math.round(c.h), Math.round(c.bas)]; }) };   // trace de diagnostic (propriete JS, jamais ecrite dans le document)
    o.box.style.minHeight = Math.round(H) + 'px';   // le rectangle garde sa hauteur de depart et grandit seulement si son texte en a besoin
    o.pousse = true;
  };
  var signature = function () { return boites.map(function (o) { return o.box.style.cssText + '|' + o.blc.offsetHeight + '|' + o.ul.style.columnCount; }).join(';'); };
  boites.forEach(remettre);
  var avant = '';
  for (var passe = 0; passe < 6; passe++) {
    boites.forEach(function (o) {
      remettre(o);
      Array.prototype.forEach.call(o.ul.children, function (li, i) { o.base[i] = li.offsetHeight; });
      placer(o);
    });
    var apres = signature();
    if (apres === avant) { break; }
    avant = apres;
  }
  if (zb.getAttribute('data-hfixe') !== '1') {
    var maxB = 0;
    boites.forEach(function (o) { maxB = Math.max(maxB, o.blc.offsetTop + o.blc.offsetHeight); });
    zb.style.height = (maxB + 8) + 'px';
  }
  return boites.filter(function (o) { return o.pousse; }).length;
}
// Disposition de depart des trois rectangles (grille « en escalier », avant que la personne les deplace) : meme regle que la zone libre, texte jamais cache (consigne 265).
// Le deuxieme rectangle (a droite) ne doit pas cacher le texte du premier : il se retrecit par la gauche s'il le faut ; le troisieme (« Savoirs »), qui recouvre
// un peu le bas des deux autres, descend juste assez pour ne cacher aucune ligne. Rien ne bouge quand rien n'est cache (les CV deja corrects restent identiques).
function _pdfRectanglesGrilleSansCacher(feuille) {
  var g = feuille.querySelector('.rc-boxes:not(.libre)');
  if (!g) { return; }
  var b1 = g.querySelector('.rc-b1'), b2 = g.querySelector('.rc-b2'), b3 = g.querySelector('.rc-b3');
  var rectsTexte = function (bloc) {
    var liste = [];
    Array.prototype.forEach.call(bloc.querySelectorAll('.rc-boxt, li'), function (el) {
      var plage = el.ownerDocument.createRange(); plage.selectNodeContents(el);
      Array.prototype.forEach.call(plage.getClientRects(), function (q) { if (q.width > 0) { liste.push(q); } });
    });
    return liste;
  };
  var gr = g.getBoundingClientRect(), k = gr.width / (g.offsetWidth || 1) || 1;
  if (b1 && b2) {
    var r2 = b2.getBoundingClientRect(), fin = 0, cache = false;
    rectsTexte(b1).forEach(function (q) { if (q.right > r2.left + 1 && q.bottom > r2.top + 1 && q.top < r2.bottom - 1) { cache = true; } fin = Math.max(fin, q.right - gr.left); });
    var largeurMin = 150, nouvelle = g.offsetWidth - (fin / k + 14);
    if (cache && nouvelle >= largeurMin) { b2.style.width = (Math.round(nouvelle / g.offsetWidth * 1000) / 10) + '%'; }
  }
  if (b3) {
    var r3 = b3.getBoundingClientRect(), delta = 0;
    [b1, b2].forEach(function (b) {
      if (!b) { return; }
      rectsTexte(b).forEach(function (q) {
        if (q.right > r3.left + 1 && q.left < r3.right - 1 && q.bottom > r3.top + 1 && q.top < r3.bottom - 1) { delta = Math.max(delta, q.bottom + 3 - r3.top); }
      });
    });
    if (delta > 0) { b3.style.marginTop = (-16 + Math.ceil(delta / k)) + 'px'; }
  }
}
function _pdfMqApresRenduRectangles(feuille) {
  var zb = feuille.querySelector('.rc-boxes.libre');
  if (!zb) { try { _pdfRectanglesGrilleSansCacher(feuille); } catch (e) { /* un plus : jamais bloquer le rendu */ } return; }
  var qz = function (k) { return zb.querySelector('.blc[data-bl="' + k + '"]'); };
  // Disposition de depart : le rectangle des competences comportementales (a droite) ne doit jamais cacher le texte du premier. S'il le
  // ferait, il commence juste apres la fin de ce texte (et se rétrécit d'autant) ; tant que la personne ne l'a pas place ou elargi elle-meme.
  if (zb.getAttribute('data-posb2') !== '1' && qz('b1') && qz('b2')) {
    var zr = zb.getBoundingClientRect(), finTexte = 0;
    Array.prototype.forEach.call(qz('b1').querySelectorAll('.rc-boxt, li'), function (t) {
      var plage = t.ownerDocument.createRange();
      plage.selectNodeContents(t);
      Array.prototype.forEach.call(plage.getClientRects(), function (q) { if (q.width > 0) { finTexte = Math.max(finTexte, q.right - zr.left); } });
    });
    var gauche = qz('b2').offsetLeft;
    if (finTexte + 14 > gauche && zb.offsetWidth - (finTexte + 14) >= 150) {
      qz('b2').style.left = (Math.round((finTexte + 14) / zb.offsetWidth * 1000) / 10) + '%';
      qz('b2').style.width = (Math.round((zb.offsetWidth - (finTexte + 14)) / zb.offsetWidth * 1000) / 10) + '%';
    }
  }
  if (zb.getAttribute('data-posb3') !== '1' && qz('b3')) {
    var bas = 0;
    ['b1', 'b2'].forEach(function (k) { var e = qz(k); if (e) { bas = Math.max(bas, e.offsetTop + e.offsetHeight); } });
    qz('b3').style.top = Math.max(0, bas - 8) + 'px';
  }
  // Le texte d'un rectangle recouvert par un autre se pousse vers sa partie libre (consigne 265). Si le troisieme rectangle n'a jamais ete deplace
  // et qu'un des deux autres a grandi, il se replace sous eux, puis on recalcule une derniere fois.
  try {
    _pdfRectanglesPousserTexte(zb);
    if (zb.getAttribute('data-posb3') !== '1' && qz('b3')) {
      var bas2 = 0, avant3 = qz('b3').offsetTop;
      ['b1', 'b2'].forEach(function (k) { var e = qz(k); if (e) { bas2 = Math.max(bas2, e.offsetTop + e.offsetHeight); } });
      if (Math.max(0, bas2 - 8) !== avant3) { qz('b3').style.top = Math.max(0, bas2 - 8) + 'px'; _pdfRectanglesPousserTexte(zb); }
    }
  } catch (e) { /* le texte pousse est un plus : jamais bloquer le rendu */ }
  if (zb.getAttribute('data-hfixe') === '1') { return; }
  var maxB = 0;
  Array.prototype.forEach.call(zb.querySelectorAll('.blc'), function (b) { maxB = Math.max(maxB, b.offsetTop + b.offsetHeight); });
  zb.style.height = (maxB + 8) + 'px';
}
function _pdfMqApresRendu(feuille) {
  if (!feuille) { return; }
  _pdfMqApresRenduRectangles(feuille);
  try { _pdfMqApresRenduEntete(feuille); } finally { try { if (typeof _texteHorsPoser === 'function') { _texteHorsPoser(feuille); } } catch (e) { /* le texte a deux tons est un plus : jamais bloquer le rendu */ }
    try { if (typeof _lisibiliteGarder === 'function') { _lisibiliteGarder(feuille); } } catch (e2) { /* le garde-fou de lisibilite est un plus */ } }
}
function _pdfMqApresRenduEntete(feuille) {
  var t = feuille.querySelector('.tete.libre');
  if (!t) { return; }
  var qb = function (k) { return t.querySelector('.blc[data-bl="' + k + '"]'); };
  if (t.getAttribute('data-posc') !== '1' && qb('nom') && qb('coord')) { qb('coord').style.top = (qb('nom').offsetTop + qb('nom').offsetHeight + 4) + 'px'; }
  if ((t.getAttribute('data-disp') === '2' || t.getAttribute('data-disp') === '4') && t.getAttribute('data-posa') !== '1' && qb('metier') && qb('accroche')) { qb('accroche').style.top = (qb('metier').offsetTop + qb('metier').offsetHeight + 8) + 'px'; }
  if (t.getAttribute('data-disp') === '5') {
    // Empilee : titre sur deux lignes au plus (taille reduite d'un cran a la fois, jamais sous 70 %), puis nom, titre, coordonnees, accroche l'un sous l'autre ; un bloc que la personne a deplace garde sa place.
    var nomB5 = qb('nom'), metB5 = qb('metier'), cooB5 = qb('coord'), accB5 = qb('accroche');
    if (metB5 && t.getAttribute('data-posm') !== '1') {
      var metTxt = metB5.querySelector('.metier') || metB5, k5 = parseFloat(metB5.style.getPropertyValue('--k')) || 1, lh5 = function () { return parseFloat(getComputedStyle(metTxt).lineHeight) || (parseFloat(getComputedStyle(metTxt).fontSize) * 1.2); };
      for (var i5 = 0; i5 < 12 && metTxt.offsetHeight > 2.15 * lh5() && k5 > 0.7; i5++) { k5 = Math.round((k5 - 0.05) * 100) / 100; metB5.style.setProperty('--k', k5); }
    }
    var y5 = nomB5 ? nomB5.offsetTop + nomB5.offsetHeight + 8 : 0;
    if (metB5) { if (t.getAttribute('data-posm') !== '1') { metB5.style.top = y5 + 'px'; } y5 = Math.max(y5, metB5.offsetTop + metB5.offsetHeight + 4); }
    if (cooB5) { if (t.getAttribute('data-posc') !== '1') { cooB5.style.top = y5 + 'px'; } y5 = Math.max(y5, cooB5.offsetTop + cooB5.offsetHeight + 8); }
    if (accB5 && t.getAttribute('data-posa') !== '1') { accB5.style.top = y5 + 'px'; }
  }
  // Titre trop large pour sa place (colonne elargie au maximum) : la taille baisse d'un cran a la fois, pour qu'aucun mot ne sorte de la feuille (vu le 25/12 : « BOULANG... »).
  var metB = qb('metier');
  if (metB) {
    var metT = metB.querySelector('.metier') || metB, k = parseFloat(metB.style.getPropertyValue('--k')) || 1;
    for (var i = 0; i < 14 && metT.clientWidth > 0 && metT.scrollWidth > metT.clientWidth + 1 && k > 0.4; i++) { k = Math.round((k - 0.05) * 100) / 100; metB.style.setProperty('--k', k); }
  }
  if (t.getAttribute('data-hfixe') === '1') { _pdfMqColonneSousEntete(feuille, t); return; }
  var maxB = 0;
  Array.prototype.forEach.call(t.querySelectorAll('.blc'), function (b) { maxB = Math.max(maxB, b.offsetTop + b.offsetHeight); });
  var besoin = maxB + 12;
  if (t.classList.contains('tete-diag')) { besoin = Math.max(besoin, Math.ceil(maxB / 0.74) + 4); }
  if (t.classList.contains('tete-vague')) { besoin = Math.max(besoin, maxB + 34, Math.ceil(maxB / (t.classList.contains('tete-zone76') ? 0.76 : 0.8)) + 4); }
  t.style.height = Math.max(parseInt(t.getAttribute('data-h0'), 10) || 172, besoin) + 'px';
  _pdfMqColonneSousEntete(feuille, t);
}
// Frise sobre en en-tete libre : le bandeau court sur toute la largeur et recouvre le haut de la colonne grise. Le haut de la colonne etait fige a 138 px ; des que le bandeau
// etait plus haut (nom sur deux lignes, coordonnees dessous, bandeau agrandi), « Competences comportementales » passait sous le bandeau, melangee au nom et a la ville
// (retour de Denis, 09/12/2026, vu sur telephone mais present sur tous les formats). La colonne commence maintenant toujours sous le bandeau.
function _pdfMqColonneSousEntete(feuille, t) {
  if (!feuille || !t || !feuille.classList || !feuille.classList.contains('frise-libre')) { return; }
  var lat = feuille.querySelector('.fr-lat');
  if (!lat) { return; }
  lat.style.paddingTop = Math.max(138, t.offsetHeight + 16) + 'px';
}
