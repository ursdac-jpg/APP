/* ============================================================
   cvPdfTemplateA5.js
   ------------------------------------------------------------
   Moteur "CV design (PDF)" -- rendu HTML/CSS du Mini CV A5
   (Portrait et Paysage), miroir de cvPdfTemplateA4.js pour ce
   format. Isolation : ne depend QUE de la composition retournee
   par composeurComposerA5Portrait() (modules/cv-composeur/
   composeurComposition.js, routee automatiquement par
   composeurComposer() quand formatPage='A5-portrait'/'A5-paysage',
   voir cvPdfDonnees.js) -- AUCUNE re-decision de contenu ici,
   uniquement la mise en forme HTML/CSS.

   Forme de `compositionA5` : PLATE, differente de la composition
   A4 (pas de contenuRetenu/strategieCV) --
   { competences, experiences, formations, loisirs, langues,
     engagements, certifications, competencesPersonnelles,
     colonneGauche, colonneDroite, formatPage }. colonneGauche/
   colonneDroite = tableaux de CLES de rubrique deja reparties par
   composeurComposerA5Portrait (budget de hauteur estime), jamais
   recalculees ici.

   Reutilise (meme fichier HTML, meme scope global -- charge APRES
   cvPdfTemplateA4.js dans index.html) : _pdfEscaperHtml,
   _pdfTitreH2, _pdfLignesMissions, _pdfDecouperMissions,
   _PDF_POLICES -- jamais une 2e copie de ces petits utilitaires.
   ============================================================ */

var _PDF_A5_TITRES_RUBRIQUES = {
  experiences: 'Expériences professionnelles', competences: 'Compétences', formations: 'Formations et diplômes',
  loisirs: 'Centres d’intérêt', langues: 'Langues', engagements: 'Engagements',
  certifications: 'Certifications', competencesPersonnelles: 'Compétences personnelles',
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28).
  logiciels: 'Logiciels et outils'
};
// Intitulés choisis par la personne (retour Denis 2026-10-03) : clé A5 -> nom d'origine (A4) de la rubrique ; le texte choisi remplace le titre A5,
// sans choix le titre A5 habituel reste (data-rub = nom d'origine, pour que le panneau sache quelles rubriques sont sur le CV).
var _PDF_A5_CLE_INTITULE = { experiences: 'experience', competences: 'competencesPro', formations: 'formations', loisirs: 'loisirs', langues: 'langues',
  engagements: 'experiencePerso', certifications: 'certifications', competencesPersonnelles: 'competencesComp', logiciels: 'logiciels', atouts: 'competencesComp' };
// TACHE (memes pictogrammes "trait fin" que l'A4 -- _PDF_ICONES_SVG,
// cvPdfTemplateA4.js, meme scope global) : cles au lieu d'emoji, meme
// principe. competencesPersonnelles ('✨' avant -- aussi vague que l'etoile
// deja rejetee pour les competences cles) reprend l'icone "bulle" deja
// utilisee cote A4 pour les competences comportementales (meme famille de
// sens -- savoir-etre/qualites personnelles), jamais un pictogramme dedie
// invente en double pour un champ qui n'existe qu'ici.
var _PDF_A5_ICONES_RUBRIQUES = {
  experiences: 'experience', competences: 'competences', formations: 'formations', loisirs: 'loisirs',
  langues: 'langues', engagements: 'engagements', certifications: 'certifications', competencesPersonnelles: 'competencesComportementales',
  // TACHE (rubrique « Logiciels et outils » dédiée) : icône réutilisée
  // ('competences', liste), jamais un pictogramme dessiné en double.
  logiciels: 'competences',
  // Rubriques propres aux modèles du Mini CV (cvPdfModelesA5.js).
  atouts: 'competencesComportementales', pratique: 'localisation', autres: 'loisirs'
};

// Port de texteEngagementA5/texteCompetencePersoA5 (composeurRender.js:706-707) :
// ces listes contiennent parfois des chaines brutes, parfois des objets
// {texte:...}/{competence:...} selon la rubrique -- jamais une 2e forme de
// donnees inventee ici, juste la meme tolerance que le Word.
function _pdfA5TexteItem(item) {
  return (typeof item === 'string') ? item : ((item && (item.texte || item.competence)) || '');
}

// ---- Mini CV A5 : les reglages des experiences du panneau (2026-09-26, demande de Denis « le Mini CV A5 complet et fonctionnel ») ----
// Meme source que l'A4 (_pdfPreparerContenuExperiences, cvPdfTemplateA4.js) : choix des experiences, « Mon ordre », nombre ou choix des
// missions ; puis lieu, style du lieu, position des dates et mois. Tant que la personne n'a rien regle, le Mini CV garde la composition
// automatique de d'origine (2 experiences, 2 missions : voir CAPACITES_A5_PORTRAIT_CV).
var _pdfA5OptionsExp = {};
function _pdfA5Vide(o) { return !o || !Object.keys(o).some(function (k) { return o[k] !== null && o[k] !== undefined && !(Array.isArray(o[k]) && !o[k].length); }); }
function _pdfA5ReglageManuelExperiences(opts) {
  return (opts.experiencesTout === 'pertinentes' && !!opts.experiencesChoisies) || !!opts.missionsGlobal || !_pdfA5Vide(opts.missionsParExperience) || !_pdfA5Vide(opts.missionsChoisies) ||
    (opts.ordreExperiences === 'mien' && !!opts.ordreExperiencesMien);
}
function _pdfA5ExperiencesReglees(objetCV, opts) {
  var brutes = (objetCV.experiences || []).map(function (e, i) {
    var c = {};
    Object.keys(e).forEach(function (k) { c[k] = e[k]; });
    c.__idxBrut = i;
    return c;
  });
  var prepare = _pdfPreparerContenuExperiences({ experiences: brutes }, objetCV, opts);
  var capMissions = (typeof CAPACITES_A5_PORTRAIT_CV !== 'undefined' && CAPACITES_A5_PORTRAIT_CV.missionsParExperience) || 2;
  return (prepare.experiences || []).map(function (e) {
    var i = e.__idxBrut;
    var fixe = (opts.missionsChoisies && opts.missionsChoisies[i]) || (opts.missionsParExperience && opts.missionsParExperience[i] != null) || opts.missionsGlobal;
    if (fixe) { return e; }
    var segments = _pdfDecouperMissions(e.missions);
    if (segments.length <= capMissions) { return e; }
    var copie = {};
    Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
    copie.missions = segments.slice(0, capMissions).join('\n');
    return copie;
  });
}

// Port de construireRubriqueA5 (composeurRender.js:708-744), en HTML.
// TACHE (retour utilisateur : "souligner le poste, les dates,
// l'entreprise... et pareil pour l'italique") : `styleParties` (optionnel,
// { poste, dates, entreprise }, meme forme que l'A4 -- cvPdfTemplateA4.js/
// _pdfSpanStylePartie) applique aux experiences et formations, memes 3
// reglages GLOBAUX partages avec l'A4 (jamais un 2e systeme invente pour
// ce format).
// TACHE (retour utilisateur : "le mode Sobre doit s'appliquer aussi au
// Mini CV A5 -- je vois encore des pastilles") : `styleCompetences`
// (optionnel, meme convention que l'A4 -- 'texte' = pas de pastille du
// tout) ajoute ICI -- jusque-la, .puce-competence-a5 etait un style de
// pastille EN DUR, jamais controle par le reglage "Style des competences"
// ni par le filtre Sobre (qui force ce reglage a 'texte' -- voir
// _pdfLireOptions()/cvPdfPanneauReglages.js -- mais que ce fichier
// ignorait completement, un 2e systeme de rendu jamais branche sur le 1er).
// `presentation` (facultatif, cvPdfModelesA5.js) : { titres, listes, deuxLignes, pratique } pour les modèles du Mini CV ; sans lui, rendu « Classique » inchangé.
// « Compétences » sur le Mini CV (20/12/2026) : les phrases du A4 « Par compétences » (sans la réserve ni celles retirées par la personne), 5 au plus sur une demi-feuille.
var _PDF_A5_MAXI_ACTIONS = 5;
function _pdfA5TeteItem(titreHtml, datesHtml) {
  return '<div class="tete-item-a5"><strong>' + titreHtml + '</strong><i></i>' + (datesHtml ? '<span class="dates-a5">' + datesHtml + '</span>' : '') + '</div>';
}
function _pdfA5Actions(composition, opts) {
  if (!opts || opts.modePresentation !== 'C') { return []; }
  var retirees = opts.competencesRetirees || [], textes = [];
  ((composition && composition.competencesEnAction) || []).forEach(function (g) {
    (g.items || []).forEach(function (it) {
      var t = String((it && it.texte) || '').trim();
      if (t && !it.reserve && retirees.indexOf(t) === -1 && textes.indexOf(t) === -1) { textes.push(t); }
    });
  });
  return textes.slice(0, _PDF_A5_MAXI_ACTIONS);
}
function _pdfA5ConstruireRubrique(cle, compositionA5, iconesActives, styleParties, styleCompetences, presentation) {
  var origineIntitule = (typeof _PDF_INTITULES !== 'undefined') ? _PDF_INTITULES[_PDF_A5_CLE_INTITULE[cle]] : '';
  var titreOrigine = (presentation && presentation.titres && presentation.titres[cle]) || _PDF_A5_TITRES_RUBRIQUES[cle];
  var titre = (origineIntitule && typeof _pdfLibelle === 'function' && _pdfLibelle(origineIntitule) !== (_PDF_LIBELLES_DEFAUT[origineIntitule] || origineIntitule)) ? _pdfLibelle(origineIntitule) : titreOrigine;
  var icone = _PDF_A5_ICONES_RUBRIQUES[cle] || '';
  var enListe = function (textes) { return textes.length ? '<ul class="liste-a5">' + textes.map(function (t) { return '<li>' + _pdfEscaperHtml(t) + '</li>'; }).join('') + '</ul>' : ''; };
  var stylePoste = styleParties && styleParties.poste;
  var styleDates = styleParties && styleParties.dates;
  var styleEntreprise = styleParties && styleParties.entreprise;
  var corpsHtml = '';
  var actions = compositionA5.actionsA5 || [];
  if (cle === 'competences' && actions.length) {
    origineIntitule = (typeof _PDF_INTITULES !== 'undefined') ? _PDF_INTITULES.competencesEnAction : origineIntitule;
    titre = (origineIntitule && typeof _pdfLibelle === 'function') ? _pdfLibelle(origineIntitule) : 'Compétences en action';
    corpsHtml = enListe(actions);
  } else if (cle === 'experiences') {
    corpsHtml = (compositionA5.experiences || []).map(function (e) {
      // En « Compétences », les missions sont déjà dites plus haut : l'expérience tient en une ligne.
      if (actions.length) { e = Object.assign({}, e, { missions: '' }); }
      var periode = _pdfFormaterPeriode(e.dateDebut, e.dateFin);
      // TACHE (retour utilisateur : "Carrelage : 2017-2022", pas de
      // parentheses) : meme convention deux-points que l'A4.
      // TACHE (phase 3.4, 2026-09-22) : meme correctif que l'A4 -- e.lieu
      // etait capture mais jamais affiche ici non plus (_pdfEntrepriseAvecLieu
      // definie dans cvPdfTemplateA4.js, charge avant ce fichier).
      var oe = _pdfA5OptionsExp || {};
      var titreHtml = [_pdfSpanStylePartie(e.poste, stylePoste), _pdfLigneEntrepriseLieu(e.entreprise, e.lieu, styleEntreprise, oe.afficherLieu, oe.styleLieu)].filter(Boolean).join(' - ');
      var datesHtml = periode ? _pdfSpanStylePartie(periode, styleDates) : '';
      // Modèles du Mini CV : le poste, puis en dessous l'entreprise et les dates (sauf si une position des dates est choisie).
      // « datesAPart » (modèles du Mini CV qui posent les dates à part : au bout d'un pointillé, ou à gauche d'un fil).
      if (presentation && presentation.datesAPart && !oe.positionDates) {
        var entrepriseSeule = _pdfLigneEntrepriseLieu(e.entreprise, e.lieu, styleEntreprise, oe.afficherLieu, oe.styleLieu);
        return '<div class="item-a5">' + _pdfA5TeteItem(_pdfSpanStylePartie(e.poste, stylePoste), datesHtml) + (entrepriseSeule ? '<span class="item-a5-secondaire">' + entrepriseSeule + '</span>' : '') + _pdfLignesMissions(e.missions) + '</div>';
      }
      if (presentation && presentation.deuxLignes && !oe.positionDates) {
        var sousTitre = [_pdfLigneEntrepriseLieu(e.entreprise, e.lieu, styleEntreprise, oe.afficherLieu, oe.styleLieu), datesHtml].filter(Boolean).join(' · ');
        return '<div class="item-a5"><strong>' + _pdfSpanStylePartie(e.poste, stylePoste) + '</strong>' + (sousTitre ? '<span class="item-a5-secondaire">' + sousTitre + '</span>' : '') + _pdfLignesMissions(e.missions) + '</div>';
      }
      // Position des dates (reglage du panneau) : « sous » le poste, « avant » le poste, « a droite » (au bout de la ligne) ; sans choix, comme avant.
      if (oe.positionDates === 'sous') { return '<div class="item-a5"><strong>' + titreHtml + '</strong>' + (datesHtml ? '<div class="item-a5-secondaire">' + datesHtml + '</div>' : '') + _pdfLignesMissions(e.missions) + '</div>'; }
      if (oe.positionDates === 'avant') { return '<div class="item-a5"><strong>' + (datesHtml ? datesHtml + ' : ' : '') + titreHtml + '</strong>' + _pdfLignesMissions(e.missions) + '</div>'; }
      if (oe.positionDates === 'droite') { return '<div class="item-a5"><div style="display:flex;justify-content:space-between;gap:6px"><strong>' + titreHtml + '</strong>' + (datesHtml ? '<span style="white-space:nowrap">' + datesHtml + '</span>' : '') + '</div>' + _pdfLignesMissions(e.missions) + '</div>'; }
      return '<div class="item-a5"><strong>' + titreHtml + (datesHtml ? ' : ' + datesHtml : '') + '</strong>' + _pdfLignesMissions(e.missions) + '</div>';
    }).join('');
  } else if (cle === 'pratique') {
    corpsHtml = enListe((presentation && presentation.pratique) || []);
  } else if (cle === 'autres') {
    corpsHtml = enListe((presentation && presentation.autres) || []);
  } else if (cle === 'atouts') {
    corpsHtml = enListe((compositionA5.atouts || []).map(_pdfA5TexteItem).filter(Boolean));
  } else if (cle === 'competences' && presentation && presentation.listes && (styleCompetences !== 'texte' || presentation.competencesEnListe)) {
    corpsHtml = enListe((compositionA5.competences || []).map(_pdfA5TexteItem).filter(Boolean));
  } else if (cle === 'competences') {
    corpsHtml = (styleCompetences === 'texte')
      ? '<p class="texte-competences-a5">' + (compositionA5.competences || []).map(function (c) { return _pdfEscaperHtml(_pdfA5TexteItem(c)); }).join(' • ') + '</p>'
      : (compositionA5.competences || []).map(function (c) {
        return '<span class="puce-competence-a5">' + _pdfEscaperHtml(_pdfA5TexteItem(c)) + '</span>';
      }).join('');
  } else if (cle === 'formations') {
    corpsHtml = (compositionA5.formations || []).map(function (f) {
      // TACHE (retour utilisateur : "jamais BTS (2015) mais plutot
      // BTS - 2015") : tiret simple au lieu de parentheses.
      var diplomeTexte = _pdfTexteDiplome(f);
      var ligne = _pdfSpanStylePartie(diplomeTexte, stylePoste) + (f.annee ? ' - ' + _pdfSpanStylePartie(f.annee, styleDates) : '');
      // Une seule mission par défaut ; toutes celles gardées quand la personne a réglé cette formation.
      var missions = _pdfDecouperMissions(f.missions);
      if (!f.__missionsReglees) { missions = missions.slice(0, 1); }
      if (presentation && presentation.datesAPart && (diplomeTexte || f.annee)) { ligne = _pdfA5TeteItem(_pdfSpanStylePartie(diplomeTexte, stylePoste), f.annee ? _pdfSpanStylePartie(f.annee, styleDates) : ''); }
      return '<div class="item-a5">' + (diplomeTexte || f.annee ? ligne : '') +
        missions.map(function (m) { return '<div class="item-a5-secondaire">' + _pdfEscaperHtml(m) + '</div>'; }).join('') + '</div>';
    }).join('');
  } else if (cle === 'loisirs') {
    corpsHtml = (compositionA5.loisirs || []).map(function (l) {
      var texte = String(l || '');
      return '<div class="item-a5">' + _pdfEscaperHtml(texte.charAt(0).toUpperCase() + texte.slice(1)) + '</div>';
    }).join('');
  } else if (cle === 'langues') {
    corpsHtml = (compositionA5.langues || []).map(function (l) {
      return '<div class="item-a5">' + _pdfEscaperHtml(l.langue + ' - ' + l.niveau) + '</div>';
    }).join('');
  } else if (cle === 'logiciels') {
    // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
    // une ligne par logiciel, même rendu que 'langues'. corpsHtml vide si la
    // liste est vide -> _pdfA5ConstruireRubrique retourne '' (rien affiché).
    corpsHtml = (compositionA5.logiciels || []).map(function (l) {
      return '<div class="item-a5">' + _pdfEscaperHtml(String(l || '')) + '</div>';
    }).join('');
  } else if (cle === 'engagements') {
    corpsHtml = (compositionA5.engagements || []).map(function (e) {
      if (typeof e === 'string' || !e || (!e.intitule && !e.texte)) { return '<div class="item-a5">' + _pdfEscaperHtml(_pdfA5TexteItem(e)) + '</div>'; }
      var periodeEng = _pdfFormaterPeriode(e.dateDebut, e.dateFin);
      var titreEng = _pdfSpanStylePartie(e.intitule || e.texte, stylePoste);
      return '<div class="item-a5">' + titreEng + (periodeEng ? ' : ' + _pdfSpanStylePartie(periodeEng, styleDates) : '') + '</div>';
    }).join('');
  } else if (cle === 'certifications') {
    var certifsTexte = (compositionA5.certifications || []).join(', ');
    corpsHtml = certifsTexte ? '<div class="item-a5">' + _pdfEscaperHtml(certifsTexte) + '</div>' : '';
  } else if (cle === 'competencesPersonnelles') {
    corpsHtml = (compositionA5.competencesPersonnelles || []).map(function (c) {
      return '<div class="item-a5">' + _pdfEscaperHtml(_pdfA5TexteItem(c)) + '</div>';
    }).join('');
  }
  if (!corpsHtml) { return ''; }
  // TACHE (retour utilisateur : "les mêmes options que l'A4 -- déplacer
  // les rubriques, les redimensionner, éditer le texte à la main") :
  // _pdfEnvelopperRubriqueDrag (cvPdfTemplateA4.js, meme scope global --
  // charge avant ce fichier) ajoute data-rubrique/draggable, la SEULE
  // chose qui manquait pour que TOUT le reste marche gratuitement --
  // glisser-deposer, mini-barre flottante (agrandir/police/style de
  // puce) ET edition de texte directe (_pdfAssignerIdentifiantsEdition,
  // cvPdfPanneauReglages.js) ciblent tous generiquement [data-rubrique],
  // jamais un attribut different pour l'A5.
  return _pdfEnvelopperRubriqueDrag('<div class="rubrique-a5"' + (origineIntitule ? ' data-rub="' + _pdfEscaperHtml(origineIntitule) + '"' : '') + '>' + _pdfTitreH2(icone, titre, iconesActives) + corpsHtml + '</div>', cle);
}

function _pdfA5ConstruireColonne(cles, compositionA5, iconesActives, styleParties, styleCompetences) {
  return (cles || []).map(function (cle) { return _pdfA5ConstruireRubrique(cle, compositionA5, iconesActives, styleParties, styleCompetences); }).join('');
}

// ---- Bloc identite : 3 primitives partagees, composees differemment en
// Portrait (2 zones permutables, SANS objectif dans la zone identite --
// port de construireZoneIdentiteA5Portrait/construireZoneObjectifA5Portrait,
// composeurRender.js:659-692) et en Paysage (1 seul bloc regroupant tout
// dans l'ordre photo -> objectif -> nom -> coordonnees -> permis, port de
// construireBlocIdentiteA5, composeurRender.js:617-650).
function _pdfA5Photo(objetCV, anneauPhoto) {
  var photoUrl = (objetCV.photo && objetCV.photo.url) || null;
  return photoUrl
    ? '<div class="photo-conteneur-a5' + (anneauPhoto ? ' avec-anneau' : '') + '"><img class="photo-a5" src="' + _pdfEscaperHtml(photoUrl) + '" alt="Photo"></div>'
    : '';
}
function _pdfA5NomCoordPermis(objetCV, iconesCoordonnees) {
  var identite = objetCV.identite || {};
  var permis = objetCV.permis || {};
  // TACHE (retour utilisateur : "pour la ville, que la 1ere lettre en
  // majuscule, les autres en minuscule") : _pdfFormaterVille, deja
  // definie dans cvPdfTemplateA4.js -- toujours charge avec ce fichier
  // (meme scope global), jamais une 2e copie de cette fonction.
  var villeCp = [_pdfFormaterVille(identite.ville), identite.codePostal ? '(' + identite.codePostal + ')' : ''].filter(Boolean).join(' ');
  // TACHE (retour utilisateur : "le nom de famille toujours en
  // majuscules") : meme convention que l'A4 (cvPdfTemplateA4.js).
  var nomComplet = [identite.prenom, (identite.nom || '').toUpperCase()].filter(Boolean).join(' ');
  var nomHtml = nomComplet ? '<p class="nom-a5">' + _pdfEscaperHtml(nomComplet) + '</p>' : '';
  var coordHtml = [
    { texte: identite.email, icone: 'email' },
    { texte: identite.telephone, icone: 'telephone' },
    { texte: villeCp, icone: 'localisation' }
  ].filter(function (l) { return l.texte; })
    .map(function (l) { return '<p class="coord-a5">' + (iconesCoordonnees ? _pdfIconeSvg(l.icone) : '') + _pdfEscaperHtml(l.texte) + '</p>'; }).join('');
  var permisHtml = permis.possede
    ? '<p class="coord-a5">' + (iconesCoordonnees ? _pdfIconeSvg('permis') : '') + 'Permis ' + _pdfEscaperHtml((permis.categories || []).join('/') || 'B') + (permis.vehicule ? ' + véhicule' : '') + '</p>'
    : '';
  return nomHtml + coordHtml + permisHtml;
}
function _pdfA5Objectif(objetCV, casseNormale) {
  return objetCV.objectifProfessionnel
    ? '<p class="objectif-a5">' + _pdfEscaperHtml(casseNormale ? objetCV.objectifProfessionnel : objetCV.objectifProfessionnel.toUpperCase()) + '</p>'
    : '';
}
function _pdfA5ZoneIdentitePortrait(objetCV, anneauPhoto, iconesCoordonnees) {
  return '<div class="zone-a5">' + _pdfA5Photo(objetCV, anneauPhoto) + _pdfA5NomCoordPermis(objetCV, iconesCoordonnees) + '</div>';
}
function _pdfA5ZoneObjectifPortrait(objetCV) {
  return '<div class="zone-a5">' + _pdfA5Objectif(objetCV) + '</div>';
}
function _pdfA5BlocIdentitePaysage(objetCV, anneauPhoto, iconesCoordonnees) {
  return '<div class="bloc-identite-a5">' + _pdfA5Photo(objetCV, anneauPhoto) + _pdfA5Objectif(objetCV) + _pdfA5NomCoordPermis(objetCV, iconesCoordonnees) + '</div>';
}

// Construit { css, pageHtml } -- reutilise a la fois par
// construireHtmlPdfA5() (export/impression statique) et par le panneau de
// reglages interactif (cvPdfPanneauReglages.js), meme convention que
// _pdfConstruireStyleEtPage (cvPdfTemplateA4.js). `options` :
//   couleurDebut: couleur d'accent unique (defaut bleu du prototype A4)
//   police: 'segoe' | 'georgia' | 'verdana' | 'garamond' (defaut 'segoe')
//   iconesRubriques: bool (defaut false)
//   iconesCoordonnees: bool (defaut false)
//   texteFondColonnes: 'blanc' | 'noir' (defaut 'blanc')
//   fondColonnesA5: 'aucun' | 'gauche' | 'droite' | 'lesDeux' | 'milieu'
//     (defaut 'droite') -- 'milieu' ignore hors Paysage (pas de colonne
//     centrale en Portrait, port de theme.fondColonnes==='milieu',
//     composeurRender.js:778, EXCLUSIF au Paysage cote Word).
//   separateurColonnes: bool (defaut false)
//   enteteInverseeA5: bool (defaut false) -- permute les 2 zones de l'en-
//     tete Portrait (identite / objectif), port de theme.enteteInversee.
//     Ignore en Paysage (bloc identite toujours au centre, jamais permute
//     cote Word non plus).
//   anneauPhoto: bool (defaut false) -- meme mecanisme que l'A4.
// L'orientation (Portrait/Paysage) est lue sur compositionA5.formatPage
// (deja pose par composeurComposerA5Portrait/composeurComposer, jamais
// redecidee ici).
// Les formations du Mini CV après les choix faits dans « Plus d'options ». Sans réglage : la liste du composeur, inchangée.
// Les certifications sont écartées ici : le Mini CV les range déjà dans leur propre rubrique.
function _pdfA5FormationsReglees(objetCV, formations, opts) {
  var choix = opts.formationsTout === 'pertinentes' && !!opts.formationsChoisies;
  var reglees = [opts.missionsParFormation, opts.missionsChoisiesFormation, opts.texteParFormation]
    .reduce(function (cles, r) { return cles.concat(Object.keys(r || {})); }, []);
  if ((!choix && !reglees.length) || typeof _pdfPreparerContenuFormations !== 'function') { return formations; }
  var liste = _pdfPreparerContenuFormations({ formations: formations }, Object.assign({}, objetCV, { certifications: [] }), opts).formations || [];
  if (!choix) { liste = liste.slice(0, (formations || []).length); }
  return liste.map(function (f) {
    return reglees.indexOf(_pdfCleFormation(f)) === -1 ? f : Object.assign({}, f, { __missionsReglees: true });
  });
}

function _pdfConstruireStyleEtPageA5(objetCV, compositionA5, options) {
  var opts = options || {};
  var composition = compositionA5 || {};
  _pdfMoisAffiches = !!opts.moisAffiches;
  _pdfIntitulesPerso = (opts.intitulesPerso && typeof opts.intitulesPerso === 'object') ? opts.intitulesPerso : {};
  if (typeof _pdfModeleCompletActif !== 'undefined') { _pdfModeleCompletActif = false; }
  if (typeof _pdfFormatCompletActif !== 'undefined') { _pdfFormatCompletActif = false; }   // les titres du CV « Complet » ne servent jamais au Mini CV
  _pdfA5OptionsExp = { afficherLieu: opts.afficherLieu, styleLieu: opts.styleLieu, positionDates: opts.positionDatesChoisie ? ((opts.positionDates === 'apres' ? 'droite' : opts.positionDates) || 'droite') : '' };
  var manuelExpA5 = _pdfA5ReglageManuelExperiences(opts);
  if (manuelExpA5 && objetCV && (objetCV.experiences || []).length && typeof _pdfPreparerContenuExperiences === 'function') {
    var compositionReglee = {};
    Object.keys(composition).forEach(function (cle) { compositionReglee[cle] = composition[cle]; });
    compositionReglee.experiences = _pdfA5ExperiencesReglees(objetCV, opts);
    composition = compositionReglee;
  }
  // Retour Denis 2026-09-30 : « Mon ordre » des formations aussi pour le Mini CV.
  if (opts.ordreFormationsMien && opts.ordreFormationsMien.length && (composition.formations || []).length > 1 && typeof _pdfOrdonnerFormationsMien === 'function') {
    var compositionFormOrdre = {};
    Object.keys(composition).forEach(function (cle) { compositionFormOrdre[cle] = composition[cle]; });
    compositionFormOrdre.formations = _pdfOrdonnerFormationsMien(composition.formations, opts);
    composition = compositionFormOrdre;
  }
  // Choix des formations, nombre de missions et textes corrigés pour ce CV : même source que le CV A4.
  if (objetCV) {
    var compositionChoix = {};
    Object.keys(composition).forEach(function (cle) { compositionChoix[cle] = composition[cle]; });
    compositionChoix.formations = _pdfA5FormationsReglees(objetCV, composition.formations, opts);
    composition = compositionChoix;
  }
  // TACHE (retour utilisateur : "je veux pouvoir choisir l'ordre
  // d'affichage, par date ou par poste") : meme reglage/logique que l'A4
  // (cvPdfTemplateA4.js) -- "pertinence" (defaut) ne trie pas. Copie de
  // `composition` (jamais de mutation de compositionA5, reutilise tel
  // quel par l'appelant).
  var ordreExperiencesA5 = opts.ordreExperiences || 'pertinence';
  if (!manuelExpA5 && composition.experiences && composition.experiences.length && ordreExperiencesA5 !== 'pertinence') {
    var experiencesA5Triees = composition.experiences.slice();
    var _pdfA5CleDateExperience = function (e) { return (e && (e.dateDebut || e.dateFin)) || ''; };
    if (ordreExperiencesA5 === 'date-desc') { experiencesA5Triees.sort(function (a, b) { return _pdfA5CleDateExperience(b).localeCompare(_pdfA5CleDateExperience(a)); }); }
    else if (ordreExperiencesA5 === 'date-asc') { experiencesA5Triees.sort(function (a, b) { return _pdfA5CleDateExperience(a).localeCompare(_pdfA5CleDateExperience(b)); }); }
    else if (ordreExperiencesA5 === 'poste-asc') { experiencesA5Triees.sort(function (a, b) { return (a.poste || '').localeCompare(b.poste || '', 'fr', { sensitivity: 'base' }); }); }
    else if (ordreExperiencesA5 === 'poste-desc') { experiencesA5Triees.sort(function (a, b) { return (b.poste || '').localeCompare(a.poste || '', 'fr', { sensitivity: 'base' }); }); }
    var compositionA5Triee = {};
    Object.keys(composition).forEach(function (cle) { compositionA5Triee[cle] = composition[cle]; });
    compositionA5Triee.experiences = experiencesA5Triees;
    composition = compositionA5Triee;
  }
  var actionsA5 = _pdfA5Actions(composition, opts);
  if (actionsA5.length) { composition = Object.assign({}, composition, { actionsA5: actionsA5 }); }
  var orientation = (composition.formatPage === 'A5-paysage') ? 'paysage' : 'portrait';
  // Les 10 modèles (cvPdfModelesA5.js). « Classique » garde la présentation écrite plus bas.
  var modeleA5 = (typeof _pdfModeleA5 === 'function') ? _pdfModeleA5(opts.modeleA5) : null;
  if (modeleA5 && modeleA5.id !== 'classique') { return _pdfA5RenduModele(objetCV, composition, opts, modeleA5, orientation); }
  var largeurPage = orientation === 'paysage' ? '210mm' : '148mm';
  var hauteurPage = orientation === 'paysage' ? '148mm' : '210mm';
  var couleurDebut = opts.couleurDebut || '#2f6690';
  var police = _PDF_POLICES[opts.police] || _PDF_POLICES.segoe;
  var icones = !!opts.iconesRubriques;
  var iconesCoordonnees = !!opts.iconesCoordonnees;
  // TACHE (retour utilisateur : "cette limite s'applique aussi à tous les
  // autres CV... il va falloir corriger ça pour que le modèle A5 puisse
  // profiter de la variété et de la richesse de tous les autres modèles") :
  // le panneau masquait TOUT le bloc "Style" en A5 (_PDF_SECTIONS_A4_SEULEMENT,
  // cvPdfPanneauReglages.js) alors que styleCompetences/styleParties
  // (soulignerPoste etc., juste plus bas) etaient DEJA lus par ce fichier --
  // seuls styleTitres/styleBordures/lectureGuidee et les couleurs de
  // pastille (couleurFondCompetences/couleurTextePuces) manquaient
  // reellement d'un equivalent A5. Les 4 ajoutes ici, meme convention que
  // l'A4 (memes noms d'options, jamais un 2e jeu invente) -- le panneau
  // devient donc bien "riche" en A5, plus seulement en A4.
  var styleTitresA5 = opts.styleTitres || 'souligne';
  var styleBorduresA5 = opts.styleBordures || 'fine';
  var lectureGuideeA5 = !!opts.lectureGuidee;
  var couleurFondCompetencesA5 = opts.couleurFondCompetences || '#e9e9e9';
  var couleurTextePucesA5 = opts.couleurTextePuces || '#1b1b1b';
  var texteFondNoir = opts.texteFondColonnes === 'noir';
  // « Texte noir » vient parfois d'un modèle A4 à colonne claire : sur une couleur foncée il serait illisible, le blanc reprend alors.
  if (texteFondNoir && typeof _pdfRatioContraste === 'function') {
    var contrasteNoir = _pdfRatioContraste(couleurDebut, '#1b1b1b');
    if (contrasteNoir !== null && contrasteNoir < 4.5) { texteFondNoir = false; }
  }
  var texteFond = texteFondNoir ? '#1b1b1b' : '#fff';
  var fondColonnesA5 = opts.fondColonnesA5 || 'droite';
  // TACHE (retour utilisateur : "le bouton Mise en page doit aussi
  // fonctionner pour le Mini CV A5") : jusque-la, opts.echelleContenu
  // (curseur manuel + ajustement automatique, deja utilises par l'A4 --
  // cvPdfTemplateA4.js) n'etait jamais lu ici -- aucun des 2 n'avait le
  // moindre effet sur le rendu A5, quelle que soit leur valeur. Applique
  // ci-dessous a chaque taille de police (voir le bloc CSS plus bas,
  // jamais aux marges/paddings -- meme choix que le "tailleBonus" cote
  // Word, une police plus grande suffit a mieux remplir la page sans
  // bouleverser toute la mise en page).
  var echelleA5 = opts.echelleContenu || 1;
  // Reglages du panneau lus aussi en Mini CV (2026-09-26) : interligne, espace entre les blocs (« Reduire les espaces »), marges, taille des
  // titres, « Agrandir les titres ». Sans reglage, tout vaut 1 : rendu identique a avant.
  var interligneA5 = composition.interligneCorps || 1;
  var espacementA5 = composition.espacementExtra || 1;
  var margeA5 = (typeof opts.margePage === 'number' && opts.margePage > 0) ? opts.margePage / 10 : 1;
  var titresA5 = ((typeof opts.tailleTitres === 'number' && opts.tailleTitres > 0) ? opts.tailleTitres / 13 : 1) * (opts.titresAgrandis ? 1.2 : 1);
  var mmA5 = function (v) { return (v * margeA5).toFixed(1) + 'mm'; };
  var separateurColonnes = !!opts.separateurColonnes;
  var enteteInverseeA5 = !!opts.enteteInverseeA5;
  var anneauPhoto = !!opts.anneauPhoto;
  // TACHE (retour utilisateur : "gaspillage des feuilles" -- 2 Mini CV A5
  // sur une seule feuille A4, a decouper) : A5 tient EXACTEMENT 2 fois dans
  // une feuille A4 (dans les 2 orientations, mais pas de la meme facon --
  // 148 x 2 = 296mm) :
  //   - Paysage (page-a5 210x148mm) : empilees (296mm de haut) -> feuille
  //     A4 PORTRAIT (210x297mm).
  //   - Portrait (page-a5 148x210mm) : cote a cote (296mm de large) ->
  //     feuille A4 PAYSAGE (297x210mm).
  // Empiler 2 portraits (ou juxtaposer 2 paysages) depasserait largement
  // du format A4 -- jamais propose, voir le panneau de reglages
  // (regRemplirPageA5, sectionA5Seulement).
  var remplirPageA5 = !!opts.remplirPageA5;
  // TACHE (retour utilisateur : "souligner le poste, les dates,
  // l'entreprise... et pareil pour l'italique") : memes 3 reglages
  // GLOBAUX que l'A4 (cvPdfTemplateA4.js), partages via les memes IDs
  // d'options -- jamais un 2e jeu de reglages A5 duplique.
  var styleParties = {
    poste: { souligne: !!opts.soulignerPoste, italique: !!opts.italiquePoste },
    dates: { souligne: !!opts.soulignerDates, italique: !!opts.italiqueDates },
    entreprise: { souligne: !!opts.soulignerEntreprise, italique: !!opts.italiqueEntreprise }
  };
  // TACHE (retour utilisateur : mode Sobre doit s'appliquer au Mini CV A5
  // aussi) : meme reglage/meme convention que l'A4 (defaut 'pastille',
  // jamais un 2e defaut invente) -- voir _pdfA5ConstruireRubrique plus
  // haut pour le rendu 'texte' qui en decoule.
  var styleCompetencesA5 = opts.styleCompetences || 'pastille';

  // TACHE (retour utilisateur : "les mêmes options que l'A4 -- pouvoir
  // déplacer les rubriques") : opts.ordrePersonnalise (glisser-deposer,
  // pose par _pdfActiverGlisserDeposer -- cvPdfPanneauReglages.js, MEME
  // mecanisme que l'A4) REMPLACE entierement la repartition gauche/droite
  // par defaut de composeurComposerA5Portrait (composition.colonneGauche/
  // colonneDroite, un budget de hauteur ESTIME, jamais un choix manuel)
  // des qu'il est present -- exactement le meme principe que l'A4
  // (cvPdfTemplateA4.js, ~L1085), jamais une 2e logique de repartition
  // ecrite a la main pour ce format. Construit chaque bloc de rubrique
  // UNE SEULE FOIS (blocsA5ParCle), reutilise dans les 2 branches --
  // jamais un rendu different entre "ordre par defaut" et "ordre
  // personnalise" pour une meme rubrique.
  var TOUTES_CLES_A5 = ['experiences', 'competences', 'formations', 'loisirs', 'langues', 'logiciels', 'engagements', 'certifications', 'competencesPersonnelles'];
  var blocsA5ParCle = {};
  TOUTES_CLES_A5.forEach(function (cle) { blocsA5ParCle[cle] = _pdfA5ConstruireRubrique(cle, composition, icones, styleParties, styleCompetencesA5); });
  var ordrePersonnaliseA5 = opts.ordrePersonnalise;
  var colonneGaucheHtml, colonneDroiteHtml;
  if (ordrePersonnaliseA5 && (ordrePersonnaliseA5.gauche || ordrePersonnaliseA5.droite)) {
    colonneGaucheHtml = (ordrePersonnaliseA5.gauche || []).map(function (cle) { return blocsA5ParCle[cle]; }).filter(Boolean).join('');
    colonneDroiteHtml = (ordrePersonnaliseA5.droite || []).map(function (cle) { return blocsA5ParCle[cle]; }).filter(Boolean).join('');
  } else {
    colonneGaucheHtml = (composition.colonneGauche || []).map(function (cle) { return blocsA5ParCle[cle]; }).filter(Boolean).join('');
    colonneDroiteHtml = (composition.colonneDroite || []).map(function (cle) { return blocsA5ParCle[cle]; }).filter(Boolean).join('');
  }

  var appliqueFondGauche = fondColonnesA5 === 'gauche' || fondColonnesA5 === 'lesDeux';
  var appliqueFondDroite = fondColonnesA5 === 'droite' || fondColonnesA5 === 'lesDeux';
  var appliqueFondMilieu = fondColonnesA5 === 'milieu' && orientation === 'paysage';
  var classesGaucheA5 = 'colonne-a5' + (appliqueFondGauche ? ' fond-actif-a5' : '');
  var classesDroiteA5 = 'colonne-a5' + (appliqueFondDroite ? ' fond-actif-a5' : '');
  var classesIdentiteA5 = 'bloc-identite-a5-colonne' + (appliqueFondMilieu ? ' fond-actif-a5' : '');
  // TACHE (richesse A5, meme convention que corpsRubriquesClasse cote A4)
  var classeStyleTitresA5 = (styleTitresA5 === 'bandeau') ? ' style-titres-bandeau'
    : (styleTitresA5 === 'aucun') ? ' style-titres-aucun'
    : (styleTitresA5 === 'pastille') ? ' style-titres-pastille' : '';
  var classePageA5 = classeStyleTitresA5 + (lectureGuideeA5 ? ' lecture-guidee-a5' : '');

  var identite = objetCV.identite || {};
  var nomCompletTitre = [identite.prenom, identite.nom].filter(Boolean).join(' ');

  // Tailles calibrees plus petites que l'A4 (reference Word, demi-points
  // 26/19/17 pour nom/titre/corps -- traduites ici en px, ajustees a l'oeil
  // sur la page A5 reelle, jamais une conversion mecanique demi-point->px).
  var css =
    ':root { --a5-accent: ' + couleurDebut + '; --a5-texte-fond: ' + texteFond + '; }' +
    '* { box-sizing: border-box; }' +
    // TACHE (meme bug reel que cvPdfTemplateA4.js -- couleurs de fond
    // disparues a l'impression sans ce reglage, voir commentaire la-bas).
    '* { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
    '.page-a5 { width: ' + largeurPage + '; min-height: ' + hauteurPage + '; margin: 24px auto; background: #fff; box-shadow: 0 4px 18px rgba(0,0,0,0.25); font-family: ' + police + '; color: #1b1b1b; overflow: hidden; }' +
    '.rubrique-a5 { margin-bottom: ' + Math.max(3, Math.round(9 * espacementA5)) + 'px; }' +
    '.rubrique-a5 h2 { font-size: ' + (10.5 * echelleA5 * titresA5).toFixed(2) + 'px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--a5-accent); border-bottom: ' + (styleBorduresA5 === 'epaisse' ? '4px' : '2px') + ' solid #e0e0e0; padding-bottom: 3px; margin: 0 0 5px 0; }' +
    '.item-a5 { font-size: ' + (9 * echelleA5).toFixed(2) + 'px; line-height: ' + (1.35 * interligneA5).toFixed(3) + '; margin-bottom: ' + Math.max(1, Math.round(4 * espacementA5)) + 'px; }' +
    '.item-a5 strong { display: block; font-size: ' + (9.5 * echelleA5).toFixed(2) + 'px; }' +
    '.item-a5-secondaire { font-style: italic; opacity: 0.85; }' +
    // TACHE (retour utilisateur : "souligner le poste, les dates,
    // l'entreprise... et pareil pour l'italique") : memes noms de classe
    // que l'A4 (cvPdfTemplateA4.js), jamais un 2e nom invente pour ce
    // format.
    '.style-partie-souligne { text-decoration: underline; }' +
    '.style-partie-italique { font-style: italic; }' +
    '.ligne-mission { font-size: ' + (9 * echelleA5).toFixed(2) + 'px; line-height: ' + (1.35 * interligneA5).toFixed(3) + '; }' +
    '.puce-competence-a5 { display: inline-block; background: ' + couleurFondCompetencesA5 + '; color: ' + couleurTextePucesA5 + '; border-radius: 8px; padding: 2px 7px; font-size: ' + (8.5 * echelleA5).toFixed(2) + 'px; margin: 0 3px 3px 0; }' +
    // TACHE (retour utilisateur : mode Sobre sur Mini CV A5) : equivalent
    // A5 de .texte-competences (cvPdfTemplateA4.js) -- aucun fond, jamais
    // un cas particulier de .puce-competence-a5 avec un rayon a 0.
    '.texte-competences-a5 { font-size: ' + (8.5 * echelleA5).toFixed(2) + 'px; line-height: ' + (1.4 * interligneA5).toFixed(3) + '; margin: 0; }' +
    // TACHE (retour utilisateur : "le modèle A5 doit profiter de la
    // richesse des autres modèles") : memes 3 styles de titre que l'A4
    // (cvPdfTemplateA4.js), memes noms de classe portes par .page-a5 --
    // jamais un 2e vocabulaire invente pour ce format.
    '.style-titres-bandeau .rubrique-a5 h2 { background: var(--a5-accent); color: var(--a5-texte-fond); border-bottom: none; padding: 2px 8px; border-radius: 4px; display: inline-block; }' +
    '.style-titres-aucun .rubrique-a5 h2 { border-bottom: none; padding-bottom: 0; }' +
    '.icone-titre { display: contents; }' +
    '.style-titres-pastille .rubrique-a5 h2 { display: flex; align-items: center; border-bottom: none; padding-bottom: 0; color: #1b1b1b; }' +
    '.style-titres-pastille .icone-titre { display: inline-flex; align-items: center; justify-content: center; width: 1.5em; height: 1.5em; border-radius: 50%; background: var(--a5-accent); margin-right: 0.4em; flex: none; }' +
    '.style-titres-pastille .icone-titre .icone-ligne { width: 0.5em; height: 0.5em; margin: 0; stroke: var(--a5-texte-fond); }' +
    // TACHE (meme retour) : "Lecture guidée" (nom assorti au métier visé)
    // -- .objectif-a5 porte déjà l'accent par défaut, seul .nom-a5 (noir
    // par défaut) manquait de son pendant A5.
    '.lecture-guidee-a5 .nom-a5 { color: var(--a5-accent); }' +
    '.fond-actif-a5 { background: var(--a5-accent); color: var(--a5-texte-fond); }' +
    '.fond-actif-a5 .rubrique-a5 h2 { color: var(--a5-texte-fond); border-bottom-color: rgba(255,255,255,0.4); }' +
    '.fond-actif-a5 .puce-competence-a5 { background: rgba(255,255,255,0.25); color: var(--a5-texte-fond); }' +
    '.fond-actif-a5 .texte-competences-a5 { color: var(--a5-texte-fond); }' +
    // TACHE (bug trouve en testant, "Milieu" fond de colonne A5) :
    // .objectif-a5/.nom-a5/.coord-a5 portent chacun leur PROPRE couleur
    // (accent/texte/gris) -- sans cette regle, le `color` herite de
    // .fond-actif-a5 est systematiquement ecrase par ces couleurs
    // specifiques, rendant le texte illisible sur fond colore.
    '.fond-actif-a5 .objectif-a5, .fond-actif-a5 .nom-a5, .fond-actif-a5 .coord-a5 { color: var(--a5-texte-fond); }' +
    '.photo-conteneur-a5 { position: relative; width: 42px; height: 42px; margin: 0 auto 6px auto; }' +
    '.photo-a5 { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 2px solid var(--a5-accent); position: relative; z-index: 1; }' +
    '.photo-conteneur-a5.avec-anneau::before { content: ""; position: absolute; top: 6px; left: 6px; width: 50px; height: 50px; border-radius: 50%; background: var(--a5-accent); opacity: 0.3; z-index: 0; }' +
    '.objectif-a5 { font-weight: bold; font-size: ' + (12 * echelleA5).toFixed(2) + 'px; letter-spacing: 0.06em; color: var(--a5-accent); margin: 0 0 4px 0; }' +
    '.nom-a5 { font-weight: bold; font-size: ' + (11.5 * echelleA5).toFixed(2) + 'px; margin: 0 0 4px 0; }' +
    '.coord-a5 { font-size: ' + (9 * echelleA5).toFixed(2) + 'px; color: #555; margin: 0 0 2px 0; }' +
    // TACHE (memes icones "trait fin" que l'A4, _pdfIconeSvg -- meme nom de
    // classe, mais feuille de style INDEPENDANTE : ce fichier construit son
    // propre `css` complet, jamais un import de celui de l'A4) : taille
    // relative (em), suit la police reduite de ce format.
    '.icone-ligne { width: 0.85em; height: 0.85em; vertical-align: -0.1em; margin-right: 0.3em; flex-shrink: 0; }' +
    _pdfA5CssFeuille() + (typeof _pdfA5CssChoix === 'function' ? _pdfA5CssChoix(opts, '.page-a5') : '');

  var pageHtml;
  if (orientation === 'paysage') {
    css +=
      '.zone-a5, .bloc-identite-a5 { text-align: center; }' +
      '.corps-a5-paysage { display: flex; min-height: ' + hauteurPage + '; }' +
      '.colonne-a5 { flex: 1; min-width: 0; padding: ' + mmA5(8) + ' ' + mmA5(6) + '; }' +
      '.bloc-identite-a5-colonne { flex: 0 0 32mm; display: flex; align-items: center; justify-content: center; padding: ' + mmA5(8) + ' ' + mmA5(4) + '; }' +
      (separateurColonnes
        ? '.corps-a5-paysage > .colonne-a5:first-child, .corps-a5-paysage > .bloc-identite-a5-colonne { border-right: 1px solid rgba(0,0,0,0.15); }'
        : '');
    var blocIdentitePaysage = _pdfA5BlocIdentitePaysage(objetCV, anneauPhoto, iconesCoordonnees);
    pageHtml = '<div class="page-a5' + classePageA5 + '"><div class="corps-a5-paysage">' +
      '<div class="' + classesGaucheA5 + '">' + colonneGaucheHtml + '</div>' +
      '<div class="' + classesIdentiteA5 + '">' + blocIdentitePaysage + '</div>' +
      '<div class="' + classesDroiteA5 + '">' + colonneDroiteHtml + '</div>' +
      '</div></div>';
  } else {
    css +=
      '.zone-a5 { text-align: center; }' +
      '.entete-a5-portrait { display: flex; padding: ' + mmA5(8) + ' ' + mmA5(6) + ' 6px ' + mmA5(6) + '; gap: 8px; align-items: center; }' +
      '.entete-a5-portrait > .zone-a5 { flex: 1; min-width: 0; }' +
      '.corps-a5-portrait { display: flex; gap: 8px; padding: 0 ' + mmA5(6) + ' ' + mmA5(8) + ' ' + mmA5(6) + '; }' +
      '.colonne-a5 { flex: 1; min-width: 0; padding: 6px 8px; border-radius: 4px; }' +
      (separateurColonnes ? '.corps-a5-portrait > .colonne-a5:first-child { border-right: 1px solid rgba(0,0,0,0.15); }' : '');
    var zoneIdentitePortrait = _pdfA5ZoneIdentitePortrait(objetCV, anneauPhoto, iconesCoordonnees);
    var zoneObjectifPortrait = _pdfA5ZoneObjectifPortrait(objetCV);
    var zoneGauche = enteteInverseeA5 ? zoneObjectifPortrait : zoneIdentitePortrait;
    var zoneDroite = enteteInverseeA5 ? zoneIdentitePortrait : zoneObjectifPortrait;
    pageHtml = '<div class="page-a5' + classePageA5 + '">' +
      '<div class="entete-a5-portrait">' + zoneGauche + zoneDroite + '</div>' +
      '<div class="corps-a5-portrait">' +
      '<div class="' + classesGaucheA5 + '">' + colonneGaucheHtml + '</div>' +
      '<div class="' + classesDroiteA5 + '">' + colonneDroiteHtml + '</div>' +
      '</div></div>';
  }

  return _pdfA5Finaliser(css, pageHtml, orientation, remplirPageA5, nomCompletTitre);
}

// Règles communes à toutes les présentations (page, deux exemplaires par feuille, impression).
function _pdfA5CssFeuille() {
  return '.feuille-a4-remplie { display: flex; margin: 24px auto; background: #fff; box-shadow: 0 4px 18px rgba(0,0,0,0.25); position: relative; }' +
    '.feuille-a4-remplie .page-a5 { margin: 0; box-shadow: none; flex: none; }' +
    '.feuille-a4-remplie.pile { flex-direction: column; width: 210mm; }' +
    // align-items : chacun garde sa hauteur. Sinon le mini CV pas encore ajusté étirait son voisin, qui écrivait alors en tout petit.
    '.feuille-a4-remplie.rangee { flex-direction: row; width: 297mm; align-items: flex-start; }' +
    '.feuille-a4-remplie.pile .page-a5:last-child { border-top: 1px dashed #9ca3af; }' +
    '.feuille-a4-remplie.rangee .page-a5:last-child { border-left: 1px dashed #9ca3af; }' +
    // Repere de decoupe (ciseaux), pose au milieu de la ligne pointillee --
    // fond blanc pour "casser" le trait, jamais un simple ::after sur le
    // trait lui-meme (invisible, superpose au pointille).
    '.feuille-a4-remplie.pile::after { content: "✂️"; position: absolute; top: 50%; left: 6mm; transform: translateY(-50%); background: #fff; padding: 0 4px; font-size: 11px; line-height: 1; }' +
    '.feuille-a4-remplie.rangee::after { content: "✂️"; position: absolute; left: 50%; top: 6mm; transform: translateX(-50%); background: #fff; padding: 4px 0; font-size: 11px; line-height: 1; }' +
    '@media print { .page-a5, .feuille-a4-remplie { margin: 0 auto; box-shadow: none; } .rubrique-a5, .item-a5 { break-inside: avoid; } ' +
    // Les ciseaux ne sont qu'un repère à l'écran : sur le papier, seule la ligne pointillée à découper reste.
    '.feuille-a4-remplie::after { display: none; } }';
}

// Rendu d'un des modèles : mêmes réglages du panneau que le Classique (police, taille, marges, interligne, titres, couleur).
function _pdfA5RenduModele(objetCV, composition, opts, modele, orientation) {
  var paysage = orientation === 'paysage';
  var largeur = paysage ? '210mm' : '148mm';
  var hauteur = paysage ? '148mm' : '210mm';
  var police = _PDF_POLICES[opts.police] || _PDF_POLICES.segoe;
  var choisie = String(opts.couleurDebut || '').toLowerCase();
  // Chaque modèle garde sa couleur (celle de sa vignette), sauf si la personne en a choisi une elle-même.
  var voulue = !!(typeof dossier !== 'undefined' && dossier && dossier.reglagesMiseEnPageCV && dossier.reglagesMiseEnPageCV._couleurChoisie);
  var couleur = _pdfA5Couleur(modele, voulue ? choisie : '');
  var rendu = _pdfA5ModeleConstruire(objetCV, composition, {
    modele: modele, paysage: paysage, opts: opts, couleur: couleur,
    icones: !!opts.iconesRubriques, iconesCoordonnees: !!opts.iconesCoordonnees, anneauPhoto: !!opts.anneauPhoto, lectureGuidee: !!opts.lectureGuidee,
    styleParties: {
      poste: { souligne: !!opts.soulignerPoste, italique: !!opts.italiquePoste },
      dates: { souligne: !!opts.soulignerDates, italique: !!opts.italiqueDates },
      entreprise: { souligne: !!opts.soulignerEntreprise, italique: !!opts.italiqueEntreprise }
    },
    styleCompetences: opts.styleCompetences || 'pastille', styleTitres: opts.styleTitres || 'souligne', bordures: opts.styleBordures || 'fine',
    echelle: opts.echelleContenu || 1,
    interligne: composition.interligneCorps || 1,
    espacement: composition.espacementExtra || 1,
    marge: (typeof opts.margePage === 'number' && opts.margePage > 0) ? opts.margePage / 10 : 1,
    titres: ((typeof opts.tailleTitres === 'number' && opts.tailleTitres > 0) ? opts.tailleTitres / 13 : 1) * (opts.titresAgrandis ? 1.2 : 1)
  });
  var css = '* { box-sizing: border-box; }* { print-color-adjust: exact; -webkit-print-color-adjust: exact; }' +
    '.page-a5 { width: ' + largeur + '; min-height: ' + hauteur + '; margin: 24px auto; background: #fff; box-shadow: 0 4px 18px rgba(0,0,0,0.25); font-family: ' + police + '; color: #1b1b1b; overflow: hidden; }' +
    rendu.css + _pdfA5CssFeuille();
  var identite = objetCV.identite || {};
  return _pdfA5Finaliser(css, rendu.pageHtml, orientation, !!opts.remplirPageA5, [identite.prenom, identite.nom].filter(Boolean).join(' '));
}

// Page finie : un exemplaire ou deux, toujours imprimés sur une feuille A4 à découper.
function _pdfA5Finaliser(css, pageHtml, orientation, remplirPageA5, nomCompletTitre) {
  var largeurPage = orientation === 'paysage' ? '210mm' : '148mm';
  var hauteurPage = orientation === 'paysage' ? '148mm' : '210mm';

  // TACHE (2 Mini CV A5 par feuille A4) : 2 exemplaires STRICTEMENT
  // identiques (memes reglages, meme contenu) cote a cote/empiles -- jamais
  // un 2e CV different, juste une mise en page d'impression econome en
  // papier (voir regRemplirPageA5, sectionA5Seulement du panneau). La page
  // resultante devient la feuille A4 entiere : largeurPage/hauteurPage
  // (lus par #stylePage/@page, cvPdfPanneauReglages.js) doivent donc
  // refleter la feuille, pas le Mini CV seul, sous peine d'imprimer une
  // feuille A5 alors que le contenu visuel occupe une A4 complete.
  if (remplirPageA5) {
    var modeRemplissage = orientation === 'paysage' ? 'pile' : 'rangee';
    pageHtml = '<div class="feuille-a4-remplie ' + modeRemplissage + '">' + pageHtml + pageHtml + '</div>';
    largeurPage = orientation === 'paysage' ? '210mm' : '297mm';
    hauteurPage = orientation === 'paysage' ? '297mm' : '210mm';
  } else {
    // « Un seul » (consigne 1018) : la feuille imprimée est une A4, le Mini CV sur une moitié, l'autre blanche, avec le trait
    // de coupe. À l'écran, le Mini CV reste affiché seul, en grand.
    css += '@media print { .page-a5 { margin: 0; } body::after { content: ""; position: absolute; border: 0 dashed #9ca3af; ' +
      (orientation === 'paysage' ? 'top: 148mm; left: 5mm; width: 200mm; border-top-width: 1px; } }' : 'left: 148mm; top: 5mm; height: 200mm; border-left-width: 1px; } }');
    largeurPage = orientation === 'paysage' ? '210mm' : '297mm';
    hauteurPage = orientation === 'paysage' ? '297mm' : '210mm';
  }

  return { css: css, pageHtml: pageHtml, nomComplet: nomCompletTitre, largeurPage: largeurPage, hauteurPage: hauteurPage };
}

// Construit le document HTML COMPLET et autonome (export/impression
// statique, sans panneau de reglages) -- reutilise _pdfConstruireStyleEtPageA5
// pour ne jamais dupliquer la logique de rendu, meme convention que
// construireHtmlPdfA4 (cvPdfTemplateA4.js).
function construireHtmlPdfA5(objetCV, compositionA5, options) {
  var resultat = _pdfConstruireStyleEtPageA5(objetCV, compositionA5, options);
  return '<!DOCTYPE html>' +
'<html lang="fr"><head><meta charset="UTF-8"><title>' + _pdfEscaperHtml((typeof nomFichierCV === 'function') ? nomFichierCV((typeof dossier !== 'undefined' && dossier) ? dossier : objetCV) : ('CV -- ' + resultat.nomComplet)) + '</title><style>' +
'  body { margin: 0; background: #e9e9e9; }' +
'  .barre-outils { padding: 12px 16px; background: #222; color: #fff; display: flex; gap: 12px; align-items: center; font-size: 14px; }' +
'  .barre-outils button { padding: 8px 14px; border: none; border-radius: 6px; background: #2f6690; color: #fff; cursor: pointer; font-size: 14px; }' +
resultat.css +
'  @media print { @page { size: ' + resultat.largeurPage + ' ' + resultat.hauteurPage + '; margin: 0; } body { background: #fff; } .barre-outils { display: none; } }' +
'</style></head><body>' +
'<div class="barre-outils"><strong>Aperçu Mini CV A5 (PDF -- nouveau, bêta)</strong><button onclick="window.print()">Imprimer / Enregistrer en PDF</button></div>' +
resultat.pageHtml +
'</body></html>';
}
