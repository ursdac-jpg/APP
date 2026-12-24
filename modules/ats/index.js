/* ============================================================
   modules/ats/index.js
   ------------------------------------------------------------
   Module « Les mots de votre CV » (anciennement « ATS »).

   Compare le VOCABULAIRE du CV avec celui d'une reference (offre ou
   fiche metier). Jamais un score, jamais une analyse d'adequation :
   ca, c'est « Analyser ma candidature », un module separe.

   Maquette de reference (a suivre a la lettre) :
     docs/MAQUETTE_ATS_PARCOURS_2026-09-03.html
   Conception : docs/CHANTIER_ATS.md. Plan : docs/PLAN_ATS_2026-09-03.md.

   PAGE ROUTEE, meme patron que « Comparer mes pistes » / « Decouvrir mes
   competences » : l'etat de session vit dans la closure (_atsEtat) ;
   pageAts() (route 'ats', js/app.js) redessine l'ecran courant, ou
   renvoie a la presentation (route 'ats-intro') si aucune session.
   Point d'entree : le CTA de pageIntroAts (data/metiers.js) -> ouvrirAts()
   + naviguerVers('ats').

   FAMILLE 2 (depot de document + passage assistant, LANGAGE_VISUEL_COMMUN
   5bis) : bouton « Revoir la presentation » + note ; encart « Continuer /
   Recommencer » + gel + pulse a la reprise ; « Retour » ne saute jamais
   la presentation.

   Briques partagees appelees, jamais recopiees :
     htmlDepotCVEnPage / cablerDepotCVEnPage, htmlVerificationDocument, bilanCorpsCiblageOffreHTML,
     htmlChoixAssistantBilanCorps, htmlCollageUniquePage / brancherCollageUniquePage,
     reperesBoutonAncre, _introBlocReprise (bloc de reprise de la presentation),
     barreEtapesModule, barreNavigation, extraireBlocJSONDepuisTexte.
   Logique pure (testee) : modules/ats/detectionTexteCache.js,
   modules/ats/resultatParser.js.
   ============================================================ */

// -- Suivi d'usage (compteurs et libelles d'etape seulement, jamais de
// contenu personnel). Silencieux si le traqueur est absent.
function _atsTrack(nom, props) {
  if (typeof trackEvenement === 'function') {
    try { trackEvenement(nom, props || undefined); } catch (e) { /* jamais bloquant */ }
  }
}

// -- Les 4 « temps » decrits sur l'ecran « Choisir l'assistant » (brique
// partagee htmlChoixAssistantBilanCorps). Propres a ce module.
var ATS_ETAPES_CHOIX_IA = [
  { titre: 'Copie', detail: 'Le texte de votre CV anonymisé et les mots-clés de la référence sont copiés automatiquement, rien à écrire.' },
  { titre: 'Comparaison', detail: 'L’assistant repère les mots de la référence déjà présents dans votre CV, et ceux qui pourraient y être formulés autrement.' },
  { titre: 'Quatre listes', detail: 'Vous recevez quatre listes de même importance, plus quelques changements précis à faire vous-même.' },
  { titre: 'Votre choix', detail: 'Rien n’est appliqué : vous décidez quels mots reprendre, à partir de votre expérience réelle.' }
];

// -- Titre des pages de travail : le nom du module, l'etape en sous-titre (decision de Denis, 27/10/2026 ; brique htmlTitreEtapeModule).
function _atsTitre(etape, phrase) { return htmlTitreEtapeModule('bi-card-checklist', 'Les mots de votre CV (ATS)', etape, phrase); }

// -- Barre d'etapes : 4 pastilles (maquette).
var ATS_ETAPES = [
  { id: 'preparer', icone: '&#128221;', label: 'Préparer' },
  { id: 'envoyer', icone: '&#128228;&#65039;', label: 'Assistant' },
  { id: 'resultat', icone: '&#128196;', label: 'Résultat' },
  { id: 'fiche', icone: '&#9989;', label: 'Terminé' }
];
// Ecran de session -> index d'etape dans ATS_ETAPES. « Relire et masquer »
// n'est pas un ecran a part : la brique htmlDepotCVEnPage l'inclut
// dans le depot du CV (decision Denis 2026-09-08, option B).
var ATS_ECRAN_VERS_ETAPE = {
  preparer: 0,
  'choix-assistant': 1, coller: 1,
  resultat: 2,
  emporter: 3
};

// -- Etat de session. Objet de donnees pures, serialisable tel quel
// (pont disquette, LECONS 7ter). null = aucune comparaison en cours.
var _atsEtat = null;

function atsEtatNeuf() {
  return {
    ecran: 'preparer',
    cvTexte: '',             // texte du CV, deja relu et masque (sortie de htmlDepotCVEnPage)
    cvNom: '',               // nom de fichier affiche, si depot fichier
    cvRelu: false,           // le wizard de depot (qui inclut relire / masquer) a ete mene a son terme
    modeReference: 'offre',  // 'offre' | 'metier'
    ciblage: null,           // sortie de bilanLireCiblageOffre (mode offre)
    metier: null,            // { nom, rome, vocabulaire } (mode metier)
    assistant: null,         // id de l'assistant choisi
    reponseCollee: '',       // texte brut colle par la personne
    resultat: null,          // sortie de parserResultatAts
    detectionLocale: null,   // sortie de detecterTexteCache (au collage)
    fiche: {},               // cases cochees de "Ma fiche"
    envoi: null,             // { empreinte, mode } de la derniere demande envoyee (consigne 728)
    empreinteReponse: '',    // empreinte de la demande qui a donne la reponse affichee
    nouvelleDemande: false,  // la personne a demande a recommencer alors qu'une reponse existe
    attente: null,           // nouvelle reponse arrivee alors que des mots etaient coches
    echecNouvelle: false     // la nouvelle reponse n'a rien donne : l'ancienne est gardee
  };
}

// Detour de consultation de la presentation (« Revoir la presentation »). La reprise, elle, vit sur la presentation (consigne 258).
var _atsDetourPresentation = false;

// -- Route 'ats'. Le session persiste : on rouvre des qu'elle existe.
function pageAts() {
  if (_atsEtat) { ouvrirAts(); return; }
  if (typeof naviguerVers === 'function') { naviguerVers('ats-intro'); }
}

// « Revoir la presentation » / « Retour » d'un ecran de travail ->
// presentation du module, jamais l'accueil. Non destructif.
function atsRetourVersPresentation() {
  _atsDetourPresentation = true;
  if (typeof naviguerVers === 'function') { naviguerVers('ats-intro'); }
}
// « Revenir au module » depuis la presentation en detour.
function atsRevenirDeLaPresentation() {
  _atsDetourPresentation = false;
  if (typeof naviguerVers === 'function') { naviguerVers('ats'); }
}
// « Reprendre » du bloc de la presentation -> retour a la page de travail, garde tout l'etat.
function atsRepriseContinuer() {
  if (typeof naviguerVers === 'function') { naviguerVers('ats'); }
}
// « Recommencer » : detruit la comparaison (seul endroit qui remet a null).
function atsReinitialiser() {
  _atsEtat = null;
  if (typeof _barreEtapesMaxAtteint !== 'undefined') { _barreEtapesMaxAtteint.delete(ATS_ETAPES); }
  if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('ats'); }
  _atsDetourPresentation = false;
}
// Une comparaison est-elle commencee ? (meme regle que la sauvegarde : une session sans CV, sans reponse et sans resultat ne compte pas.) Lu par pageIntroAts pour proposer « Reprendre / Recommencer » sur la presentation.
function atsTravailEnCours() {
  if (!_atsEtat) { return false; }
  var e = _atsEtat;
  return !!((e.cvTexte || '').trim() || e.resultat || e.reponseCollee);
}

// -- Pont disquette. _atsEtat EST l'etat a sauvegarder.
function atsExporterEtatPourSauvegarde() {
  if (!_atsEtat) { return null; }
  var e = _atsEtat;
  var vide = !(e.cvTexte || '').trim() && !e.resultat && !e.reponseCollee;
  if (vide) { return null; }
  try { return JSON.parse(JSON.stringify(e)); } catch (err) { return null; }
}
function atsRestaurerEtatDepuisSauvegarde(snap) {
  if (snap && typeof snap === 'object' && typeof snap.ecran === 'string') {
    _atsEtat = Object.assign(atsEtatNeuf(), snap);
  } else {
    _atsEtat = null;
  }
  _atsDetourPresentation = false;
}

// ============================================================
//  RENDU
// ============================================================

function ouvrirAts() {
  // Coupe un eventuel decompte en cours : naviguer ailleurs ne doit jamais
  // laisser le minuteur ouvrir un onglet surprise (meme garde-fou que le Bilan).
  if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); _intervalleDecompteIA = null; }

  var premiereFois = !_atsEtat;
  if (premiereFois) { _atsEtat = atsEtatNeuf(); _atsTrack('ats_session_demarree'); }
  var app = document.getElementById('app');
  if (!app) { return; }
  // Position a conserver si l'ecran ne change pas (voir la fin de la fonction).
  var scrollAvant = (typeof window !== 'undefined') ? (window.scrollY || 0) : 0;

  var ecran = _atsEtat.ecran || 'preparer';
  // L'ancien ecran « Chez l'assistant » n'existe plus (decompte et fenetre du retour sont sur « Coller la reponse ») : une session reprise sur cet ecran y va.
  if (ecran === 'chez') { ecran = (typeof _etatTransitionIA !== 'undefined' && _etatTransitionIA) ? 'coller' : 'choix-assistant'; _atsEtat.ecran = ecran; }
  // La reference peut avoir change depuis « Preparer » : on la relit avant de dessiner (« Preparer » le fait lui-meme).
  if (ecran !== 'preparer') { _atsSynchroniserReference(); }
  // Consigne 728 : une reponse deja obtenue reste atteignable depuis la page des assistants, par un « Continuer » jamais bloque.
  var suite = ecran === 'choix-assistant' && _atsAReponse(_atsEtat);
  var rendu = ({
    preparer: _atsRendrePreparer,
    'choix-assistant': _atsRendreChoixAssistant,
    coller: _atsRendreColler,
    resultat: _atsRendreResultat,
    emporter: _atsRendreEmporter
  })[ecran] || _atsRendrePreparer;

  app.innerHTML =
    '<div class="page-catalogue-contenu ats-module">' +
    barreEtapesModule(ATS_ETAPES, ATS_ECRAN_VERS_ETAPE[ecran], { routeParIndex: _atsRouteEtape, aRevoir: _atsEtapeARevoir }) +
    _atsBandeReprise() +
    '<div class="ats-ecran" data-ats-ecran="' + ecran + '">' + rendu() + '</div>' +
    '</div>' +
    '<div class="barre-navigation-fixe">' +
    barreNavigation('cv', suite ? 'ats-suite' : null, suite ? 'Continuer &#8594;' : null, { onclickPrecedent: _atsCibleRetour(ecran), onclickSuivant: suite ? "atsAllerA('resultat')" : undefined, terminerParcours: ecran === 'emporter', onclickTerminer: 'terminerParcoursSansFenetre()' }) +
    '</div>';

  _atsBrancherCommun();
  var brancher = ({
    preparer: _atsBrancherPreparer,
    'choix-assistant': _atsBrancherChoixAssistant,
    coller: _atsBrancherColler,
    resultat: _atsBrancherResultat,
    emporter: _atsBrancherEmporter
  })[ecran];
  if (typeof brancher === 'function') { brancher(); }

  // On ne remonte en haut que pour un VRAI changement d'ecran. Un re-rendu du
  // meme ecran (clic dans le panneau Candidature, bloc replie...) garde la
  // position : avant, chaque clic renvoyait la page en haut.
  var arrivee = (typeof consommerArriveeDepuisPresentation === 'function') && consommerArriveeDepuisPresentation();
  var memeEcran = !arrivee && (ecran === _atsDernierEcranRendu);
  _atsDernierEcranRendu = ecran;
  if (memeEcran && typeof window !== 'undefined' && typeof window.scrollTo === 'function') { window.scrollTo(0, scrollAvant); }
  if (!memeEcran && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
var _atsDernierEcranRendu = null;

// « Retour » de la barre du bas : vers l'ecran REELLEMENT precedent
// (jamais sauter la presentation, jamais l'accueil nu).
function _atsCibleRetour(ecran) {
  var map = {
    preparer: "naviguerVers('ats-intro')",
    'choix-assistant': "atsAllerA('preparer')",
    coller: "atsAllerA('choix-assistant')",
    // Une reponse utilisable est la : « Retour » ramene aux assistants, pas a une fenetre de collage vide (consigne 728).
    resultat: _atsAReponse(_atsEtat) ? "atsAllerA('choix-assistant')" : "atsAllerA('coller')",
    emporter: "atsAllerA('resultat')"
  };
  return map[ecran] || "naviguerVers('ats-intro')";
}

// Barre d'etapes cliquable (consigne 725) : revenir ne vide rien ; une etape plus loin n'est ouverte que si son travail existe.
function _atsRouteEtape(i) {
  var e = _atsEtat;
  if (!e) { return null; }
  var ecran = i === 0 ? 'preparer'
    : (i === 1 && _atsPretPourAssistant(e)) ? 'choix-assistant'
      : (i === 2 && e.resultat) ? 'resultat'
        : (i === 3 && e.resultat) ? 'emporter' : null;
  return ecran ? "js:atsAllerA('" + ecran + "')" : null;
}
function _atsReferencePrete(e) {
  return e.modeReference === 'offre'
    ? !!(e.ciblage && (e.ciblage.saisieLibre || '').trim())
    : !!(e.metier && e.metier.nom);
}
function _atsPretPourAssistant(e) {
  return !!((e.cvTexte || '').trim() && e.cvRelu && _atsReferencePrete(e));
}

// ------------------------------------------------------------
//  Revenir apres une reponse (consigne 728, brique modules/retour-reponse/).
// ------------------------------------------------------------
function _atsResultatUtilisable(r) { return !!(r && r.lisible && !r.analyseImpossible); }
function _atsAReponse(e) { return !!e && _atsResultatUtilisable(e.resultat); }
// Ce qui sert a demander la comparaison : le CV et la reference.
function _atsEmpreinte(e) {
  var c = e.ciblage || {};
  var metier = e.modeReference === 'metier' ? (e.metier && e.metier.nom) : c.metierCible;
  return retourReponseEmpreinte([e.cvTexte, e.modeReference, metier, c.saisieLibre, c.entreprise, c.site, c.typeStructure]);
}
function _atsSituation(e) { return retourReponseSituation(_atsAReponse(e), e.empreinteReponse, _atsEmpreinte(e)); }
// Marque « ! » sur « Resultat » et « Termine » quand les informations ont change depuis la reponse.
function _atsEtapeARevoir(i) { return i >= 2 && !!_atsEtat && _atsSituation(_atsEtat) === 'perimee'; }
function _atsNombreCoches(e) { return Object.keys(e.fiche || {}).filter(function (k) { return e.fiche[k]; }).length; }

// Change d'ecran dans la session et redessine.
function atsAllerA(ecran) {
  if (!_atsEtat) { _atsEtat = atsEtatNeuf(); }
  _atsEtat.ecran = ecran;
  if (ecran !== 'resultat') { _atsEtat.echecNouvelle = false; }
  ouvrirAts();
}

// -- Bande sous la barre d'etapes : le bouton partage « Revoir la presentation » (ou « Revenir au module »).
function _atsBandeReprise() {
  var libelle = _atsDetourPresentation ? 'Revenir à cette partie' : 'Revoir la présentation';
  var texteNote = _atsDetourPresentation
    ? 'Ce bouton vous ramène à l’endroit où vous en étiez dans cette partie. Vous ne perdez rien.'
    : 'Ce bouton vous ramène à la page qui explique cette partie. Vous ne perdez rien.';
  var noteVue = (typeof noteRevoirModuleDejaVue === 'function') ? noteRevoirModuleDejaVue() : true;
  var bouton = '<div><button type="button" id="btnAtsRevoirPresentation" class="btn-revoir-module">' +
    '<i class="bi bi-card-checklist"></i> ' + libelle + '</button></div>' +
    (!noteVue
      ? '<div class="note-revoir-module" id="noteRevoirModule" style="margin-left:0;">' +
        '<span>' + texteNote + '</span>' +
        '<button type="button" aria-label="J’ai compris" data-fermer-note-revoir>&#10005;</button>' +
        '</div>'
      : '');
  return htmlBandeRepriseModule(bouton, '');
}

function _atsBrancherCommun() {
  var b = document.getElementById('btnAtsRevoirPresentation');
  if (b) {
    b.addEventListener('click', _atsDetourPresentation ? atsRevenirDeLaPresentation : atsRetourVersPresentation);
  }
}

function _atsConfirmerRecommencer() {
  var faire = function () { atsReinitialiser(); if (typeof naviguerVers === 'function') { naviguerVers('ats-intro'); } };
  if (typeof confirmerAction === 'function') {
    confirmerAction(
      'Recommencer une comparaison ?',
      'La comparaison en cours sera effacée. Ce que vous avez gardé dans Mes Repères ne bouge pas. Cette action ne s’annule pas.',
      'Recommencer', 'btn-danger', faire
    );
  } else { faire(); }
}

// ============================================================
//  ECRAN 2 -- PREPARER (page depliante : CV, reference, relire et masquer)
//  Option B (Denis 2026-09-08) : la brique htmlDepotCVEnPage fait
//  depot + extraction + relire/masquer d'un bloc. Le bloc 3 en est donc
//  le RECAP (« C'est fait, revoir si besoin »), pas une etape a refaire.
// ============================================================

function _atsRendrePreparer() {
  var e = _atsEtat;
  var cvOk = !!(e.cvTexte || '').trim();
  // Panneau Candidature partage (2026-09-29) : la reference vient des champs
  // globaux (offre collee => mode offre, sinon metier choisi => mode metier).
  _atsSynchroniserReference();
  if (typeof amorcerPanneauCandidaturePartage === 'function') { amorcerPanneauCandidaturePartage(e); }
  var refOk = _atsReferencePrete(e);
  var actif = _atsPretPourAssistant(e);

  // TACHE (retour utilisateur 2026-09-17, coherence inter-modules) : titre
  // centre comme partout ailleurs (co-lettre, prepa-entretien...) -- ce
  // module utilisait un <h1> sans <div class="text-center">, seule
  // divergence trouvee (la taille, elle, etait deja la bonne : 2.8rem
  // global, aucun style inline ici contrairement a d'autres modules).
  return _atsTitre('Préparer', 'Votre CV, puis ce à quoi le comparer.') +

    // -- Bloc 1 : votre CV (depot + relecture EN PAGE, brique partagee htmlDepotCVEnPage : aucune fenetre, consigne 28)
    _atsDetails('atsDep1', '1', 'Votre CV', 'déposer, puis relire et masquer', cvOk ? 'Fait' : '', true,
      (typeof htmlDepotCVEnPage === 'function' ? htmlDepotCVEnPage(_atsDepotCfg()) : '')) +
    _atsLiaison('à quoi comparer votre CV.', 'Ensuite :') +

    // -- Bloc 2 : la reference (panneau Candidature partage, 2026-09-29,
    // DECISION DE DENIS : metier ou domaine, offre, entreprise, site, type de
    // structure ; sans situation, projet, civilite ni couleur, que ce prompt
    // ne lit pas). Le mode « offre » ou « metier » se deduit tout seul :
    // une offre collee => on compare a l'offre, sinon a la fiche du metier.
    _atsDetails('atsDep2', '2', 'La référence', 'à quoi comparer votre vocabulaire', refOk ? 'Choisie' : 'À choisir', true,
      // Allégé (consigne 809, 2026-12-11) : une phrase visible, le reste replié.
      (typeof htmlExplicationRepliee === 'function'
        ? htmlExplicationRepliee('Pourquoi l’un ou l’autre ?',
            '<p>Il faut l’un ou l’autre : collez l’offre, ou choisissez un métier précis. Avec une offre, le métier peut rester vide.</p>' +
            '<p>' + (e.modeReference === 'offre'
              ? 'Les mots-clés seront extraits <strong>strictement</strong> du texte de l’offre. Le type de structure sert à l’assistant : une association et une entreprise privée n’emploient pas toujours les mêmes mots.'
              : 'Sans offre, l’objectif devient : employer le vocabulaire du métier, et clarifier votre projet. Ces termes proviennent d’une fiche générale et peuvent varier selon les employeurs.') + '</p>',
            '<p>Vos mots sont comparés à ceux d’une <strong>offre d’emploi</strong>, sinon à ceux de la <strong>fiche du métier</strong> visé.</p>')
        : '<p>Vos mots sont comparés à ceux d’une <strong>offre d’emploi</strong>, sinon à ceux de la <strong>fiche du métier</strong> visé.</p>') +
      '<div id="atsPanneau">' + (typeof htmlPanneauCandidaturePartage === 'function'
        ? htmlPanneauCandidaturePartage({ projet: false, sansCiviliteCouleur: true, sansSituation: true }) : '') + '</div>') +
    _atsLiaison('vous choisissez votre assistant.', 'Ensuite :') +

    '<div class="text-center" style="margin-top:1.25rem;" data-barre-bas-zone>' +
    '<button type="button" id="btnAtsVersAssistant" class="btn btn-primary btn-lg" data-barre-bas="1" data-barre-bas-message="' + echapperAttribut(actif ? '' : 'Il reste à ' + [(!cvOk ? 'déposer votre CV' : (!e.cvRelu ? 'relire votre CV' : '')), (!refOk ? 'choisir la référence (une offre ou un métier)' : '')].filter(Boolean).join(' et à ') + '.') + '"' + (actif ? '' : ' disabled') + '>Continuer &#8594;</button>' +
    '<p style="margin:.55rem 0 0;color:var(--text-muted);font-size:.9rem;">Actif une fois votre CV déposé (et relu) et la référence choisie.</p>' +
    '</div>';
}

// details/summary a la mode de l'app (bloc-depli n'existe pas partout :
// on rend un <details> simple, style cv-section).
// TACHE (decision Denis 2026-09-29) : bloc toujours ouvert a l'arrivee, seul
// un clic de la personne le referme (ouvertBlocDepliManuel/
// cablerBlocDepliManuel, data/metiers.js) -- le parametre "ouvert" n'est
// plus lu.
function _atsDetails(id, num, titre, gloss, etat, ouvert, corpsHTML) {
  var estOuvert = (typeof ouvertBlocDepliManuel === 'function') ? ouvertBlocDepliManuel(_atsEtat, id, true) : true;
  return '<details class="cv-section ats-depli"' + (estOuvert ? ' open' : '') + ' id="' + id + '">' +
    '<summary style="cursor:pointer;font-weight:600;list-style:none;">' +
    '<span class="ats-num">' + num + '</span> ' + titre +
    (gloss ? ' <span style="font-weight:400;color:var(--text-muted);font-size:.9rem;">(' + gloss + ')</span>' : '') +
    (etat ? ' <span class="badge bg-secondary" style="float:right;">' + etat + '</span>' : '') +
    '</summary>' +
    '<div style="margin-top:.6rem;">' + corpsHTML + '</div>' +
    '</details>';
}

// Depot du CV EN PAGE (brique htmlDepotCVEnPage, data/metiers.js) : depot + relecture + masquage dans le point 1, plus aucune fenetre.
function _atsDepotCfg() {
  var e = _atsEtat;
  return {
    cle: 'ats',
    titreDocument: 'CV',
    avecIdentite: true,
    fait: !!(e.cvTexte || '').trim(),
    nomFait: e.cvNom || '',
    texteFait: e.cvTexte || '',
    rerender: ouvrirAts,
    onDocumentPrepare: function (res) {
      var valeur = res && (res.valeur != null ? res.valeur : res.texte);
      if (typeof valeur === 'string' && valeur.trim()) {
        _atsEtat.cvTexte = valeur;
        _atsEtat.cvNom = (res && res.nomFichier) ? String(res.nomFichier) : '';
        _atsEtat.cvRelu = true;
        _atsTrack('ats_cv_depose');
      }
      ouvrirAts();
    }
  };
}
// Texte entre deux points numerotes (brique htmlLiaisonBlocs, consigne 63).
function _atsLiaison(texte, titre) { return (typeof htmlLiaisonBlocs === 'function') ? htmlLiaisonBlocs(texte, titre) : ''; }

function _atsBrancherPreparer() {
  // Points suivants desactives tant que le CV n'est pas depose et valide
  // (decision Denis 2026-09-29).
  if (typeof appliquerVerrouBlocs === 'function') {
    var _cvValide = !!((_atsEtat.cvTexte || '').trim() && _atsEtat.cvRelu);
    appliquerVerrouBlocs([
      { id: 'atsDep2', actif: _cvValide, message: MSG_VERROU_CV_A_DEPOSER }
    ]);
  }
  var e = _atsEtat;

  if (typeof cablerBlocDepliManuel === 'function') {
    ['atsDep1', 'atsDep2'].forEach(function (idBloc) { cablerBlocDepliManuel(_atsEtat, idBloc, idBloc); });
  }
  if (typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_atsDepotCfg()); }

  // Panneau Candidature partage : ecrit dans les champs globaux, chaque choix
  // re-rend la page.
  if (typeof wirePanneauCandidaturePartage === 'function') {
    wirePanneauCandidaturePartage(ouvrirAts, { projet: false, sansSituation: true });
  }

  var suite = document.getElementById('btnAtsVersAssistant');
  if (suite && !suite.disabled) { suite.addEventListener('click', function () { atsAllerA('choix-assistant'); }); }
}

// Note : « Relire et masquer » n'est pas un ecran a part : la brique htmlDepotCVEnPage le fait a l'interieur du point 1
// de l'ecran « Preparer » (decision Denis 2026-09-08, puis consigne 28 : en page, sans fenetre).

// ============================================================
//  ECRAN 2c -- CHOISIR L'ASSISTANT (brique partagee htmlChoixAssistantBilanCorps)
// ============================================================

function _atsRendreChoixAssistant() {
  var e = _atsEtat;
  var metierLibelle = e.modeReference === 'metier' && e.metier ? e.metier.nom : (e.ciblage && e.ciblage.metierCible) || 'le métier visé';
  var retour = { situation: _atsSituation(e), nouvelleDemande: e.nouvelleDemande, quoi: 'votre CV ou la référence' };
  var tete = _atsTitre('Choisir l’assistant') + htmlRetourReponseDemande(retour);
  // Rien a refaire : les assistants ne sont montres qu'a la demande.
  if (retourReponseMasqueLesAssistants(retour)) { return tete; }
  return tete +
    '<div class="cv-section">' +
    '<p class="mb-1"><strong>&#128203; Ce qui va être envoyé</strong></p>' +
    '<ul class="mb-1" style="padding-left:1.25rem;">' +
    '<li>Le texte de votre CV, <strong>une fois anonymisé</strong>.</li>' +
    '<li>Les mots-clés de la référence pour « ' + echapperAttribut(metierLibelle) + ' ».</li>' +
    '</ul>' +
    '<p style="color:var(--text-muted);font-size:.9rem;margin:.3rem 0 0;">Ne partent pas : votre nom, votre téléphone, votre adresse. L’assistant ne sait pas qui vous êtes ; rien n’est conservé.</p>' +
    '</div>' +
    '<div class="cv-section ats-choix-ia">' +
    '<h4 class="mb-1">&#128172; Choisissez votre assistant</h4>' +
    '<p style="color:var(--text-muted);font-size:.9rem;" class="mb-2">Cliquez sur un assistant. L’application prépare et copie tout, puis l’ouvre dans un nouvel onglet : <strong>cette page reste ouverte</strong>, vous n’avez rien à taper.</p>' +
    (typeof htmlChoixAssistantBilanCorps === 'function'
      ? htmlChoixAssistantBilanCorps({
          idErreur: 'atsErreurChoixIA',
          attrAssistant: 'data-assistant-ats',
          recapContexte: ['cible', 'offre', 'entreprise', 'structure'],
          etapes: ATS_ETAPES_CHOIX_IA,
          texteConfidentialite: 'Rien n’est envoyé avant que vous ayez relu et masqué votre CV. Votre nom et vos coordonnées ne partent pas.'
        })
      : '<p style="color:var(--text-muted);">Choix de l’assistant (composant partagé).</p>') +
    '</div>';
}

function _atsBrancherChoixAssistant() {
  // Revenir sur le choix de l'assistant annule une transition en cours.
  if (typeof _etatTransitionIA !== 'undefined' && _etatTransitionIA) { _etatTransitionIA = null; }
  brancherRetourReponse({
    nouvelle: function () { _atsEtat.nouvelleDemande = true; ouvrirAts(); },
    garder: function () { _atsEtat.nouvelleDemande = false; ouvrirAts(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-assistant-ats]'), function (el) {
    el.addEventListener('click', function () {
      var id = el.getAttribute('data-assistant-ats');
      _atsPreparerEtEnvoyer(id);
    });
  });
}

// -- Assemble le texte a copier (prompts/ats.md rempli) et lance la brique
// partagee « Avant de continuer vers [assistant] ».
function _atsConstruirePrompt(template, etat) {
  var e = etat || _atsEtat || {};
  var mode = e.modeReference === 'metier' ? 'metier' : 'offre';
  var ciblage = e.ciblage || {};
  var valeurs = {
    MODE_REFERENCE: mode,
    CV: (e.cvTexte || '').trim() || 'Non fourni',
    METIER_VISE: mode === 'metier'
      ? ((e.metier && e.metier.nom) || 'Non précisé')
      : (ciblage.metierCible || ciblage.metier || 'Non précisé'),
    CODE_ROME: (mode === 'metier' && e.metier && e.metier.rome) ? e.metier.rome : 'Non fourni',
    VOCABULAIRE_FICHE_METIER: (mode === 'metier' && e.metier && e.metier.vocabulaire) ? e.metier.vocabulaire : 'Non fournie',
    OFFRE_EMPLOI_OU_NON_FOURNIE: mode === 'offre'
      ? ((ciblage.saisieLibre || ciblage.offre || ciblage.texteOffre || '').trim() || 'Non fournie')
      : 'Non fournie',
    ENTREPRISE_CIBLEE_OU_NON_FOURNIE: (ciblage.entreprise || '').trim() || 'Non fournie',
    SITE_ENTREPRISE_OU_NON_FOURNI: (ciblage.site || ciblage.siteEntreprise || '').trim() || 'Non fourni',
    TYPE_STRUCTURE_OU_NON_FOURNI: (ciblage.typeStructure || '').trim() || 'Non fourni'
  };
  if (typeof ctResoudrePlaceholders === 'function') {
    return ctResoudrePlaceholders(template, valeurs).texte;
  }
  // Repli : remplacement direct.
  return String(template || '').replace(/\{([A-Z_]+)\}/g, function (m, nom) {
    return Object.prototype.hasOwnProperty.call(valeurs, nom) ? String(valeurs[nom]) : m;
  });
}

function _atsPreparerEtEnvoyer(assistantId) {
  var assistant = (typeof ASSISTANTS_IA !== 'undefined')
    ? ASSISTANTS_IA.filter(function (a) { return a.id === assistantId; })[0]
    : null;
  if (!assistant) { return; }
  _atsEtat.assistant = assistant.id;
  _atsTrack('ats_assistant_choisi', { assistant: assistant.id });

  var charger = (typeof ctChargerTemplate === 'function')
    ? ctChargerTemplate('prompts/ats.md')
    : (typeof fetch === 'function'
        ? fetch('prompts/ats.md', { cache: 'no-cache' }).then(function (r) { return r.text(); })
        : Promise.reject(new Error('chargement du prompt indisponible')));

  charger.then(function (template) {
    _atsSynchroniserReference();
    var texte = _atsConstruirePrompt(template);
    if (typeof ouvrirFenetreAssistantIA === 'function') {
      ouvrirFenetreAssistantIA({
        nomAssistant: assistant.nom,
        idAssistant: assistant.id,
        urlAssistant: assistant.url,
        etapes: (typeof ETAPES_ASSISTANT_IA_TEXTE !== 'undefined') ? ETAPES_ASSISTANT_IA_TEXTE : undefined,
        construireTexteACopier: function () { return texte; },
        onApresValidation: function (urlAssistant, nomAssistant) {
          _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
          _atsEtat.envoi = { empreinte: _atsEmpreinte(_atsEtat), mode: _atsEtat.modeReference };
          _atsTrack('ats_prompt_envoye');
          atsAllerA('coller');
        }
      });
    }
  }).catch(function () {
    var z = document.getElementById('atsErreurChoixIA');
    if (z) { z.style.display = 'block'; z.textContent = '⚠️ Une erreur est survenue, merci de réessayer.'; }
  });
}

// ============================================================
//  ECRAN 2d -- COLLER LA REPONSE (fenetre unique « Collez la reponse », dette B.17, etape C, 2026-10-28 : voir htmlCollageUniquePage(), js/app.js).
//  Le decompte avant l'ouverture de l'assistant et l'apercu de la fenetre du retour sont dessines ici par la brique (plus d'ecran « Chez l'assistant » a part, 2026-10-28).
// ============================================================

// « Coller la reponse » lit et verifie (parseur pur) sans rien garder ; « Continuer » (barre du bas) lance la lecture et ouvre le resultat.
function _atsRendreColler() {
  // Une reponse existe deja : elle reste gardee, la personne peut y revenir sans rien coller.
  var garde = _atsAReponse(_atsEtat) ? htmlRetourReponseDemande({ situation: 'la', nouvelleDemande: true }) : '';
  return _atsTitre('Coller la réponse') + garde + htmlCollageUniquePage('Ats');
}

function _atsBrancherColler() {
  brancherRetourReponse({
    garder: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      _atsEtat.nouvelleDemande = false;
      atsAllerA('resultat');
    }
  });
  brancherCollageUniquePage({
    suffixe: 'Ats', idAncre: 'fcRacineAts', rerendre: ouvrirAts, evenementBloque: 'ats_popup_bloque',
    module: {
      videoCollage: 'coller-reponse',
      libelleSuite: 'Voir le résultat',
      quoi: 'L’assistant vient de comparer le vocabulaire de votre CV avec celui de la référence : mots déjà présents, mots à faire ressortir.',
      pourquoi: 'Beaucoup d’employeurs cherchent des mots précis dans les CV : savoir lesquels manquent aide à être lu.',
      verif: 'regardez que les mots qu’il dit retrouver sont bien dans votre CV, et que ceux qu’il dit manquer correspondent à ce que vous savez faire. Ce sont des pistes, jamais une note.'
    },
    verifier: function (texte) {
      var deps = (typeof extraireBlocJSONDepuisTexte === 'function') ? { extraireJSON: extraireBlocJSONDepuisTexte } : {};
      var lu = (typeof parserResultatAts === 'function') ? parserResultatAts(texte, _atsEtat.cvTexte || '', deps, (_atsEtat.envoi && _atsEtat.envoi.mode) || _atsEtat.modeReference) : null;
      return { ok: !!(lu && lu.lisible) };
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null;
      atsAllerA('choix-assistant');
    },
    onContinuer: function (texte) {
      _atsImporterReponse(texte);
    }
  });
}

// Lit la reponse collee -> parseur + detection locale -> ecran resultat.
function _atsImporterReponse(texte) {
  var e = _atsEtat;
  var envoi = e.envoi || {};
  var deps = (typeof extraireBlocJSONDepuisTexte === 'function') ? { extraireJSON: extraireBlocJSONDepuisTexte } : {};
  var lu = (typeof parserResultatAts === 'function')
    ? parserResultatAts(texte || '', e.cvTexte || '', deps, envoi.mode || e.modeReference)
    : null;
  var arrivee = {
    texte: texte || '',
    resultat: lu,
    empreinte: envoi.empreinte || _atsEmpreinte(e),
    detectionLocale: (typeof detecterTexteCache === 'function') ? detecterTexteCache(e.cvTexte || '') : { suspect: false, extraits: [] }
  };
  _atsTrack('ats_resultat_importe', {
    lisible: !!(lu && lu.lisible),
    triche: !!((lu && lu.texteCache && lu.texteCache.suspect) || (arrivee.detectionLocale && arrivee.detectionLocale.suspect))
  });
  e.nouvelleDemande = false;
  e.attente = null;
  e.echecNouvelle = false;
  // Consigne 728 : une reponse deja la n'est jamais perdue sans que la personne le sache.
  if (_atsAReponse(e) && arrivee.texte !== e.reponseCollee) {
    if (!_atsResultatUtilisable(lu)) { e.echecNouvelle = true; atsAllerA('resultat'); return; }
    if (_atsNombreCoches(e)) { e.attente = arrivee; atsAllerA('resultat'); return; }
  }
  _atsGarderReponse(arrivee);
  atsAllerA('resultat');
}

// La reponse arrivee devient la reponse affichee ; les coches ne tombent que si la reponse est differente.
function _atsGarderReponse(arrivee) {
  var e = _atsEtat;
  if (arrivee.texte !== e.reponseCollee) { e.fiche = {}; }
  e.reponseCollee = arrivee.texte;
  e.resultat = arrivee.resultat;
  e.empreinteReponse = arrivee.empreinte;
  e.detectionLocale = arrivee.detectionLocale;
  e.attente = null;
}

// ============================================================
//  ECRAN 3 -- LE RESULTAT  (nouvel ecran, coeur du module)
//  Rendu detaille : etape 7. Ici, structure + branchement des donnees.
// ============================================================

function _atsRendreResultat() {
  var e = _atsEtat;
  var r = e.resultat;

  if (!r || !r.lisible) {
    return _atsTitre('Le résultat') +
      '<div class="cv-section" style="border-left:4px solid var(--warning);">' +
      '<p><strong>La réponse n’a pas pu être lue.</strong> Recopiez-la en entier depuis l’assistant, sans rien ajouter avant ni après.</p>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsRecoller">Revenir coller la réponse</button>' +
      '</div>';
  }
  if (r.analyseImpossible) {
    return _atsTitre('Le résultat') +
      '<div class="cv-section">' +
      '<p>' + echapperAttribut(r.messageImpossible || 'La comparaison n’a pas pu se faire.') + '</p>' +
      '<p style="color:var(--text-muted);font-size:.9rem;">Vérifiez que c’est bien le texte de votre CV qui a été envoyé, puis recommencez.</p>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsRecoller">Revenir coller la réponse</button>' +
      '</div>';
  }

  var texteCacheSuspect = (r.texteCache && r.texteCache.suspect) || (e.detectionLocale && e.detectionLocale.suspect);
  var extraitsTriche = (r.texteCache && r.texteCache.extraits && r.texteCache.extraits.length)
    ? r.texteCache.extraits
    : ((e.detectionLocale && e.detectionLocale.extraits) || []);

  // En tete : le choix a faire si une nouvelle reponse attend, sinon ce qu'il faut savoir sur celle qui est affichee.
  var retour = e.attente
    ? htmlRetourReponseArrivee({ nombre: _atsNombreCoches(e), unite: ['mot', 'mots'], lieu: 'Ma fiche' })
    : (e.echecNouvelle ? htmlRetourReponseEchec() : '') + htmlRetourReponseResultat(_atsSituation(e));

  return _atsTitre('Le résultat') + retour +
    _atsEncart('&#9878;&#65039;', '<strong>Ni un test ni une note.</strong> Cette partie n’est pas un logiciel de tri : elle en imite la vérification pour vous montrer, en clair, quels mots attendus sont présents dans votre CV et lesquels faire ressortir. Ce sont des pistes, si vous le souhaitez.', 'ok') +
    (texteCacheSuspect ? _atsEncartTriche(extraitsTriche, r.texteCache && r.texteCache.explication) : '') +
    (r.sansOffre ? _atsBlocSansOffre(r.sansOffre) : _atsBlocMotsReference(r)) +
    _atsBlocsResultat(r) +
    _atsBlocChangements(r.changementsPrioritaires) +
    _atsBonASavoir(r) +
    '<div class="cv-section" style="background:var(--accent-bg-subtle);border-left:4px solid var(--accent);">' +
    '<p class="mb-1"><strong>&#10145;&#65039; Et maintenant ?</strong></p>' +
    '<p class="mb-0">Choisissez <strong>2 ou 3 mots</strong> à travailler, pas plus. La page suivante en fait une fiche à emporter, avec ce dont vous aimeriez parler avec la personne qui vous accompagne.</p>' +
    '</div>' +
    '<div class="text-center" style="margin-top:1rem;" data-barre-bas-zone>' +
    '<button type="button" id="btnAtsVersFiche" class="btn btn-primary btn-lg" data-barre-bas="1">Voir ma fiche &#8594;</button>' +
    '</div>';
}

function _atsEncart(icone, corpsHTML, variante) {
  var couleur = variante === 'ok' ? 'var(--success)' : (variante === 'warn' ? 'var(--warning)' : 'var(--accent)');
  var fond = variante === 'ok' ? 'var(--success-bg-subtle)' : (variante === 'warn' ? 'var(--warning-bg-subtle)' : 'var(--accent-bg-subtle)');
  return '<div class="cv-section" style="display:flex;gap:.6rem;background:' + fond + ';border-left:4px solid ' + couleur + ';">' +
    '<span>' + icone + '</span><div>' + corpsHTML + '</div></div>';
}

function _atsEncartTriche(extraits, explication) {
  var ex = extraits && extraits[0] ? extraits[0] : null;
  return _atsEncart('&#9888;&#65039;',
    '<p class="mb-1"><strong>Ceci n’est pas une accusation.</strong> Le texte fourni contient un passage qui ressemble à une liste de mots-clés sans contexte :</p>' +
    (ex
      ? '<p style="font-family:monospace;font-size:.85rem;background:var(--bg-subtle);padding:.5rem .7rem;border-radius:6px;margin:.4rem 0;">' +
        (ex.avant ? '<span style="color:var(--text-muted);">' + echapperAttribut(ex.avant) + ' </span>' : '') +
        echapperAttribut(ex.bloc) +
        (ex.apres ? '<span style="color:var(--text-muted);"> ' + echapperAttribut(ex.apres) + '</span>' : '') +
        '</p>'
      : '') +
    '<p class="mb-1">' + (explication ? echapperAttribut(explication) + ' ' : '') +
    'Cela peut venir d’une mise en forme perdue lors du copier / coller, ou d’une technique destinée à influencer un logiciel de tri. Si des mots invisibles ont été ajoutés volontairement, nous vous le déconseillons : cela peut entraîner un rejet, ou un doute sur l’ensemble du CV.</p>' +
    '<p style="color:var(--text-muted);font-size:.85rem;margin:.3rem 0 0;">Repéré par un test au collage et signalé par l’assistant. La couleur et la taille sont perdues au copier / coller : cette vérification reste partielle. Rien n’est bloqué : vous jugez.</p>',
    'warn');
}

// Les 4 blocs qualitatifs, ordre fige (D2).
function _atsBlocsResultat(r) {
  var blocs = [
    { titre: 'Déjà exprimé dans votre CV', gloss: 'ces mots sont déjà là. Rien à faire.', liste: r.dejaExprime, rendreItem: function (it) { return echapperAttribut(it.terme) + _atsSrc(it.origine); } },
    { titre: 'Peut être formulé autrement', gloss: 'vous l’avez sûrement fait, mais avec d’autres mots. Une piste par mot.', liste: r.peutEtreFormuleAutrement,
      // Exemple fixe (chantier docs/CHANTIER_ATS_ET_ENTRETIEN_AMELIORATIONS_2026-10-19.md, B1) : montre le geste avant les pistes de la personne.
      intro: '<p style="background:var(--accent-bg-subtle);border-left:4px solid var(--accent);padding:.5rem .7rem;border-radius:6px;margin:0 0 .6rem;"><strong>Un exemple.</strong> Vous avez tenu les comptes d’une association de quartier. L’offre demande du « suivi budgétaire ». Si c’est bien ce que vous faisiez (suivre les dépenses, tenir un tableau), vous pouvez l’écrire avec ces mots dans votre CV. Si vous ne l’avez pas fait, ne l’ajoutez pas.</p>',
      rendreItem: function (it) {
      return '<strong>' + echapperAttribut(it.terme) + '</strong>' + _atsSrc(it.origine) +
        '<br><span style="color:var(--text-muted);">Votre CV dit : « ' + echapperAttribut(it.extraitCV) + ' ».</span>' +
        '<br>' + echapperAttribut(it.piste) +
        _atsBoutonRepere('reformulation : ' + it.terme);
    } },
    { titre: 'Pas retrouvé dans le texte fourni', gloss: 'pas vu dans le texte. À n’ajouter que si ça correspond à votre expérience.', liste: r.pasRetrouve, rendreItem: function (it) {
      return echapperAttribut(it.terme) + _atsSrc(it.origine) + (it.note ? '<br><span style="color:var(--text-muted);font-size:.9rem;">' + echapperAttribut(it.note) + '</span>' : '');
    } },
    { titre: 'À vérifier', gloss: 'l’assistant hésite. À vous de confirmer.', liste: r.aVerifier, rendreItem: function (it) {
      return '« ' + echapperAttribut(it.termeReference) + ' »' + (it.termeCV ? ' et « ' + echapperAttribut(it.termeCV) + ' »' : '') +
        (it.note ? '<br><span style="color:var(--text-muted);font-size:.9rem;">' + echapperAttribut(it.note) + '</span>' : '') +
        _atsBoutonRepere('à vérifier : ' + it.termeReference);
    } }
  ];
  return blocs.map(function (b) {
    var liste = Array.isArray(b.liste) ? b.liste : [];
    var corps = liste.length
      ? '<ul style="padding-left:1.1rem;">' + liste.map(function (it) { return '<li style="margin:.4rem 0;">' + b.rendreItem(it) + '</li>'; }).join('') + '</ul>'
      : '<p style="color:var(--text-muted);">Rien dans cette liste.</p>';
    return '<details class="cv-section ats-depli"' + (b === blocs[0] ? ' open' : '') + '>' +
      '<summary style="cursor:pointer;list-style:none;"><strong>' + b.titre + '</strong>' +
      '<br><span style="font-weight:400;color:var(--text-muted);font-size:.9rem;">' + b.gloss + '</span></summary>' +
      '<div style="margin-top:.5rem;">' + (b.intro && liste.length ? b.intro : '') + corps + '</div></details>';
  }).join('');
}

function _atsSrc(origine) {
  if (origine === 'offre') { return ' <span style="color:var(--text-muted);font-size:.85rem;">· mot de l’offre</span>'; }
  if (origine === 'fiche-metier') { return ' <span style="color:var(--text-muted);font-size:.85rem;">· fiche métier</span>'; }
  if (origine === 'web') { return ' <span style="color:var(--text-muted);font-size:.85rem;">· source en ligne</span>'; }
  return '';
}

// Geste ancre partage (docs/CONTRAT_ANCRAGE_ERIP.md) : `libelle` decrit le
// MOMENT (« Les mots de mon CV -- ... »), la personne ecrit son texte dans
// le picker. Jamais un contenu deja redige.
function _atsBoutonRepere(libelle) {
  if (typeof reperesBoutonAncre !== 'function') { return ''; }
  try {
    var html = reperesBoutonAncre({ libelle: 'Les mots de mon CV : ' + libelle });
    return html ? '<div style="margin-top:.4rem;">' + html + '</div>' : '';
  } catch (e) { return ''; }
}

// « Les mots que l'offre met en avant » : la reunion des termes des 4
// listes, une liste neutre (jamais une case a cocher ni un compteur).
function _atsBlocMotsReference(r) {
  var termes = [];
  ['dejaExprime', 'peutEtreFormuleAutrement', 'pasRetrouve'].forEach(function (k) {
    (r[k] || []).forEach(function (it) { if (it.terme && termes.indexOf(it.terme) === -1) { termes.push(it.terme); } });
  });
  (r.aVerifier || []).forEach(function (it) { if (it.termeReference && termes.indexOf(it.termeReference) === -1) { termes.push(it.termeReference); } });
  if (!termes.length) { return ''; }
  return '<details class="cv-section ats-depli">' +
    '<summary style="cursor:pointer;list-style:none;font-weight:600;">&#128278; Les mots que l’offre met en avant</summary>' +
    '<div style="margin-top:.5rem;">' +
    '<p style="color:var(--text-muted);font-size:.9rem;">Ce n’est pas une liste à cocher, ni une note. C’est le vocabulaire de l’offre : ce que ce recruteur attend, et souvent ce que son logiciel de tri cherche. Les blocs ci-dessous vous disent, pour chacun, où vous en êtes.</p>' +
    '<p>' + termes.map(function (t) { return '<span class="badge bg-secondary" style="margin:.15rem;font-weight:400;">' + echapperAttribut(t) + '</span>'; }).join('') + '</p>' +
    '<p style="color:var(--text-muted);font-size:.9rem;margin-bottom:0;">Répondre à une offre, c’est reprendre ces mots <strong>quand ils correspondent vraiment à ce que vous avez fait</strong> : dans vos expériences, votre phrase d’accroche, et votre lettre de motivation.</p>' +
    '</div></details>';
}

function _atsBlocSansOffre(so) {
  return '<div class="cv-section" style="background:var(--accent-bg-subtle);border-left:4px solid var(--accent);">' +
    '<p class="mb-1"><strong>&#127919; Sans offre précise</strong></p>' +
    (so.clarificationProjet ? '<p class="mb-1">' + echapperAttribut(so.clarificationProjet) + '</p>' : '') +
    (so.motsPrioritaires && so.motsPrioritaires.length
      ? '<p class="mb-0">Trois mots-clés prioritaires à travailler : ' +
        so.motsPrioritaires.map(function (m) { return '<strong>' + echapperAttribut(m) + '</strong>'; }).join(', ') + '.</p>'
      : '') +
    '</div>';
}

function _atsBlocChangements(liste) {
  liste = Array.isArray(liste) ? liste : [];
  if (!liste.length) { return ''; }
  return '<div class="cv-section" style="border-left:4px solid var(--accent);">' +
    '<p class="mb-1"><strong>&#127919; Vos changements prioritaires</strong></p>' +
    '<p style="color:var(--text-muted);font-size:.9rem;">Des changements précis, à faire vous-même. Ils ne garantissent rien : ils rapprochent le vocabulaire de votre CV de celui de la référence. On garde le sens et la vérité de ce que vous avez fait.</p>' +
    '<ol style="padding-left:1.2rem;">' +
    liste.map(function (c) {
      return '<li style="margin:.4rem 0;">Dans « ' + echapperAttribut(c.experienceConcernee || 'votre expérience') + ' », écrire <strong>« ' + echapperAttribut(c.motReference) + ' »</strong> là où vous avez mis « ' + echapperAttribut(c.phraseCV) + ' »' + (c.condition ? ', ' + echapperAttribut(c.condition.replace(/[\s.]+$/, '')) : '') + '.</li>';
    }).join('') +
    '</ol>' +
    _atsBoutonRepere('changements prioritaires') +
    '</div>';
}

function _atsBonASavoir(r) {
  return '<details class="cv-section ats-depli">' +
    '<summary style="cursor:pointer;list-style:none;"><strong>&#9989; Bon à savoir sur ce résultat</strong></summary>' +
    '<div style="margin-top:.5rem;">' +
    '<p>L’analyse porte sur le CV que vous avez <strong>anonymisé</strong>. L’absence de nom, de téléphone ou d’adresse est normale : elle n’est <strong>jamais</strong> comptée comme un manque.</p>' +
    '<p>Il n’y a pas de bon ou de mauvais CV. Peu d’entreprises utilisent un logiciel de tri, surtout quand on postule <strong>en ligne</strong>. Ces changements restent utiles même sans logiciel : ils rendent votre CV plus clair pour un recruteur.</p>' +
    (r.referenceFaible ? '<p style="color:var(--text-muted);">La référence fournie était courte : la comparaison est moins précise, on s’en est tenu aux mots réellement présents.</p>' : '') +
    (r.cvPeuFourni ? '<p style="color:var(--text-muted);">Votre CV contient peu de texte : voyez ces mots comme des pistes pour décrire ce que vous avez fait.</p>' : '') +
    '<div class="d-flex gap-2 flex-wrap">' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsFenetreForme">&#128196; Mise en forme et logiciels de tri</button>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsFenetreFaq">&#8505;&#65039; <span class="nom-tel">Les logiciels de tri (ATS)</span><span class="nom-large">Comprendre les logiciels de tri (ATS)</span></button>' +
    '</div></div></details>';
}

function _atsBrancherResultat() {
  brancherRetourReponse({
    nouvelle: function () { _atsEtat.nouvelleDemande = true; atsAllerA('choix-assistant'); },
    prendre: function () { if (_atsEtat.attente) { _atsGarderReponse(_atsEtat.attente); } ouvrirAts(); },
    ancienne: function () { _atsEtat.attente = null; ouvrirAts(); }
  });
  var re = document.getElementById('btnAtsRecoller');
  if (re) { re.addEventListener('click', function () { atsAllerA('coller'); }); }
  var f = document.getElementById('btnAtsVersFiche');
  if (f) { f.addEventListener('click', function () { atsAllerA('emporter'); }); }
  var ff = document.getElementById('btnAtsFenetreForme');
  if (ff) { ff.addEventListener('click', _atsOuvrirFenetreForme); }
  var fq = document.getElementById('btnAtsFenetreFaq');
  if (fq) { fq.addEventListener('click', _atsOuvrirFenetreFaq); }
  if (typeof reperesBrancherBoutonAncre === 'function') {
    try { reperesBrancherBoutonAncre(); } catch (e) { /* no-op */ }
  }
}

// ============================================================
//  ECRAN 4 -- MA FICHE  (nouvel ecran)
// ============================================================

function _atsRendreEmporter() {
  var r = _atsEtat.resultat || {};
  var mots = (Array.isArray(r.peutEtreFormuleAutrement) ? r.peutEtreFormuleAutrement.map(function (x) { return x.terme; }) : [])
    .concat(Array.isArray(r.changementsPrioritaires) ? r.changementsPrioritaires.map(function (x) { return x.motReference; }) : []);
  var motsUniques = [];
  mots.forEach(function (m) { if (m && motsUniques.indexOf(m) === -1) { motsUniques.push(m); } });

  return _atsTitre('Ce que vous emportez', 'Des éléments de travail à relire, jamais un résultat figé. Aucun enregistrement automatique.') +
    '<div class="cv-section">' +
    '<p class="mb-1"><strong>&#128203; Votre aide-mémoire « Vocabulaire et CV »</strong></p>' +
    '<p style="color:var(--text-muted);font-size:.9rem;">Cochez les mots que vous voulez retenir. Il n’est pas nécessaire de tous les utiliser. Vous les remplacez ensuite vous-même dans votre CV.</p>' +
    (motsUniques.length
      ? '<ul style="list-style:none;padding-left:0;">' + motsUniques.map(function (m, i) {
          return '<li><label><input type="checkbox" data-ats-fiche-mot="' + echapperAttribut(m) + '"' + (_atsEtat.fiche[m] ? ' checked' : '') + '> « ' + echapperAttribut(m) + ' »</label></li>';
        }).join('') + '</ul>'
      : '<p style="color:var(--text-muted);">Rien à cocher : la comparaison n’a pas dégagé de mot à travailler.</p>') +
    '<div class="d-flex gap-2 flex-wrap">' +
    '<button type="button" class="btn btn-primary btn-sm" id="btnAtsCopierFiche">&#128203; Copier ma fiche</button>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsEnregistrerFiche">&#128190; Enregistrer en fichier</button>' +
    '</div>' +
    // Retour Denis 2026-09-30 (C12) : « Fiche copiee » ne disait ni ou, ni comment la retrouver.
    '<p id="atsFicheMessage" style="color:var(--text-muted);font-size:.85rem;margin-top:.4rem;">« Copier ma fiche » place le texte dans votre presse-papiers : rien n’est enregistré dans l’application. Collez-le ensuite (Ctrl+V) dans un mail ou un document pour le garder. « Enregistrer en fichier » crée un fichier texte dans le dossier Téléchargements de votre ordinateur. Pour une copie papier ou un fichier PDF, utilisez « La mise en page », plus bas.</p>' +
    '</div>' +

    _atsBlocQuestionsConseiller(r) +
    (typeof pfHtmlBloc === 'function' ? pfHtmlBloc(_atsConfigMiseEnPage(), 'cv-section') : '') +
    htmlRappelSauvegarde() +   // brique commune (consigne 49)

    '<div class="cv-section">' +
    '<p class="mb-1"><strong>&#9999;&#65039; Votre phrase d’accroche et votre lettre</strong></p>' +
    '<p>La phrase d’accroche (le titre ou le court résumé en haut du CV) est l’endroit idéal pour montrer que vous avez compris l’offre : reprenez-y les mots forts de l’annonce, quand ils décrivent vraiment ce que vous savez faire. Votre lettre de motivation gagne à aller dans le même sens.</p>' +
    '<div class="d-flex gap-2 flex-wrap">' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsEditeurCV">Ouvrir l’éditeur de mon CV</button>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsLettre">Ouvrir « Ma lettre de motivation »</button>' +
    '</div>' +
    '<p style="color:var(--text-muted);font-size:.85rem;margin-top:.4rem;">L’application ne réécrit pas votre accroche à votre place : vous gardez la main sur chaque mot. Votre comparaison reste, vous pourrez y revenir.</p>' +
    '</div>' +

    _atsEncart('&#9875;&#65039;', 'Aucun enregistrement automatique. Si un mot ou une reformulation compte pour la suite, gardez-le dans Mes Repères, votre espace de notes personnel, accessible partout dans l’application.') +

    '<div class="cv-section">' +
    '<button type="button" class="btn btn-primary btn-sm" id="btnAtsRefaire">Refaire la comparaison pour une autre offre</button>' +
    '<p style="color:var(--text-muted);font-size:.85rem;margin-top:.3rem;">Cela remplace la comparaison actuelle. Ce que vous avez gardé dans Mes Repères ne bouge pas.</p>' +
    '</div>' +

    '<div class="cv-section">' +
    '<p style="color:var(--text-muted);font-size:.9rem;margin:0 0 .3rem;">Pour aller plus loin, si vous le souhaitez</p>' +
    '<p class="mb-1">Cet outil regarde les <strong>mots</strong>. Pour un regard sur le <strong>fond</strong> de votre candidature, ouvrez « Analyser ma candidature ».</p>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnAtsBilan">Ouvrir « Analyser ma candidature »</button>' +
    '</div>' +

    '<div class="text-center" style="margin-top:1rem;">' +
    '<button type="button" id="btnAtsTerminer" class="btn btn-primary btn-lg">Terminer</button>' +
    '</div>';
}

// Sujets dont la personne aimerait parler avec la personne qui l'accompagne
// (consigne 617, jamais une question qui la met en difficulte), derives du resultat (les « a verifier »
// et les termes non retrouves : c'est la que la personne a besoin d'un avis).
function _atsQuestionsConseiller(r) {
  r = r || {};
  var questions = [];
  (r.aVerifier || []).slice(0, 3).forEach(function (it) {
    questions.push('J’aimerais vérifier que « ' + it.termeReference + ' » décrit bien ce que je faisais' + (it.termeCV ? ' quand j’écris « ' + it.termeCV + ' »' : '') + '.');
  });
  (r.pasRetrouve || []).slice(0, 2).forEach(function (it) {
    questions.push('J’aimerais voir si j’ai déjà fait quelque chose qui correspond à « ' + it.terme + ' ».');
  });
  (r.changementsPrioritaires || []).slice(0, 2).forEach(function (c) {
    questions.push('J’aimerais voir si je peux écrire « ' + c.motReference + ' » pour mon expérience « ' + (c.experienceConcernee || 'ce poste') + ' ».');
  });
  var uniques = [];
  questions.forEach(function (q) { if (uniques.indexOf(q) === -1) { uniques.push(q); } });
  return uniques.slice(0, 4);
}

function _atsBlocQuestionsConseiller(r) {
  var qs = _atsQuestionsConseiller(r);
  if (!qs.length) { return ''; }
  return '<div class="cv-section">' +
    '<p class="mb-1"><strong>&#128172; Ce dont j’aimerais parler avec la personne qui m’accompagne</strong></p>' +
    '<ul style="padding-left:1.2rem;">' + qs.map(function (q) { return '<li>' + echapperAttribut(q) + '</li>'; }).join('') + '</ul>' +
    '<p style="color:var(--text-muted);font-size:.85rem;margin-bottom:0;">Ces sujets se copient et s’impriment avec la fiche.</p>' +
    '</div>';
}

function _atsBrancherEmporter() {
  Array.prototype.forEach.call(document.querySelectorAll('[data-ats-fiche-mot]'), function (cb) {
    cb.addEventListener('change', function () {
      _atsEtat.fiche[cb.getAttribute('data-ats-fiche-mot')] = cb.checked;
      if (typeof peRafraichir === 'function' && typeof pfConfig === 'function') { peRafraichir(_atsConfigMiseEnPage()); }   // l'aperçu suit les mots cochés
    });
  });
  if (typeof pfConfig === 'function') { peBrancher(_atsConfigMiseEnPage()); }
  var cop = document.getElementById('btnAtsCopierFiche');
  if (cop) { cop.addEventListener('click', _atsCopierFiche); }
  var enr = document.getElementById('btnAtsEnregistrerFiche');
  if (enr) { enr.addEventListener('click', _atsEnregistrerFiche); }
  var ed = document.getElementById('btnAtsEditeurCV');
  // TACHE (retour Denis 2026-09-27, P1) : l'ancienne fenetre "Atelier CV"
  // (ouvrirAtelierCV/htmlAtelierCV) gardait son propre choix Word/PDF perime
  // -- l'ecran unique "La mise en page" (Vos documents -> resultats) fait
  // desormais tout ce qu'elle faisait, seul appelant restant de l'ancienne
  // fenetre dans tout le depot (docs/PLAN_PANNEAU_UNIQUE_WORD_PDF_2026-09-27.md).
  // Meme chemin que "Voir mon CV" ailleurs dans l'app.
  if (ed) { ed.addEventListener('click', function () { dossier.dernierDocumentPrepare = 'cv'; if (typeof naviguerVers === 'function') { naviguerVers('resultats'); } }); }
  var le = document.getElementById('btnAtsLettre');
  if (le) { le.addEventListener('click', function () { if (typeof naviguerVers === 'function') { naviguerVers('co-lettre'); } }); }
  var bi = document.getElementById('btnAtsBilan');
  if (bi) { bi.addEventListener('click', function () { if (typeof naviguerVers === 'function') { naviguerVers('bilan'); } }); }
  var rf = document.getElementById('btnAtsRefaire');
  if (rf) { rf.addEventListener('click', function () { _atsEtat.resultat = null; _atsEtat.reponseCollee = ''; atsAllerA('preparer'); }); }
  var t = document.getElementById('btnAtsTerminer');
  if (t) { t.addEventListener('click', function () { if (typeof naviguerVers === 'function') { naviguerVers('ats-intro'); } }); }
}

function _atsFicheTexte() {
  var r = _atsEtat.resultat || {};
  var lignes = ['Aide-mémoire : les mots de mon CV', ''];
  var choisis = Object.keys(_atsEtat.fiche).filter(function (k) { return _atsEtat.fiche[k]; });
  if (choisis.length) {
    lignes.push('Mots à reprendre dans mon CV :');
    choisis.forEach(function (m) { lignes.push('- ' + m); });
    lignes.push('');
  }
  if (Array.isArray(r.changementsPrioritaires) && r.changementsPrioritaires.length) {
    lignes.push('Changements précis :');
    r.changementsPrioritaires.forEach(function (c) {
      lignes.push('- « ' + c.motReference +' » à la place de « ' + c.phraseCV + ' » (' + (c.experienceConcernee || '') + ')' + (c.condition ? ', ' + c.condition : ''));
    });
    lignes.push('');
  }
  var qs = _atsQuestionsConseiller(r);
  if (qs.length) {
    lignes.push('Ce dont j’aimerais parler avec la personne qui m’accompagne :');
    qs.forEach(function (q) { lignes.push('- ' + q); });
    lignes.push('');
  }
  lignes.push('Il n’est pas nécessaire de tous les utiliser.');
  return lignes.join('\n');
}

function _atsMessageFiche(html, ok) {
  var zone = document.getElementById('atsFicheMessage');
  if (!zone) { return; }
  zone.style.color = ok ? 'var(--success-strong)' : 'var(--danger)';
  zone.innerHTML = html;
}

function _atsCopierFiche() {
  var texte = _atsFicheTexte();
  var pasCopie = '&#9888;&#65039; La copie n’a pas pu se faire automatiquement. Utilisez « La mise en page », plus bas, pour garder une copie de votre fiche.';
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texte).then(function () {
      if (typeof afficherToast === 'function') { afficherToast('Fiche copiée dans le presse-papiers.'); }
      _atsMessageFiche('&#9989; <strong>Fiche copiée dans votre presse-papiers.</strong> Elle n’est enregistrée nulle part dans l’application : collez-la maintenant (Ctrl+V) dans un mail ou un document pour la garder.', true);
    }, function () { _atsMessageFiche(pasCopie, false); });
  } else {
    _atsMessageFiche(pasCopie, false);
  }
}

// Enregistrement de la fiche dans un fichier texte (retour Denis 2026-09-30, C12) : le fichier arrive dans le dossier « Téléchargements »
// de l'ordinateur. Marque UTF-8 et fins de ligne Windows pour que les accents s'affichent correctement dans le Bloc-notes.
function _atsEnregistrerFiche() {
  var contenu = '\uFEFF' + _atsFicheTexte().replace(/\n/g, '\r\n');
  if (typeof telechargerFichierTexte !== 'function') {
    _atsMessageFiche('&#9888;&#65039; L’enregistrement n’a pas pu se faire. Utilisez « Copier ma fiche » puis collez-la dans un document.', false);
    return;
  }
  try {
    telechargerFichierTexte('aide-memoire-mots-du-cv.txt', contenu, 'text/plain;charset=utf-8');
    _atsMessageFiche('&#9989; <strong>Fiche enregistrée dans un fichier</strong> nommé « aide-memoire-mots-du-cv.txt ». Il se trouve dans le dossier « Téléchargements » de votre ordinateur (ou là où votre navigateur range ses téléchargements). Double-cliquez dessus pour l’ouvrir.', true);
  } catch (e) {
    _atsMessageFiche('&#9888;&#65039; L’enregistrement n’a pas pu se faire. Utilisez « Copier ma fiche » puis collez-la dans un document.', false);
  }
}

// La feuille à imprimer : les mêmes parties que la fiche copiée, mises en page au choix (consigne 1054, presentationsFeuilles.js).
// Elle est écrite dans un document à part (retour Denis 2026-09-30, C13 : imprimer la page de l'application donnait des pages blanches).
function _atsHtmlFeuille() {
  var r = _atsEtat.resultat || {}, e = echapperAttribut, parties = [];
  var choisis = Object.keys(_atsEtat.fiche).filter(function (k) { return _atsEtat.fiche[k]; });
  if (choisis.length) {
    parties.push({ titre: 'Mots à reprendre dans mon CV', corps: '<ul class="cocher-texte">' + choisis.map(function (m) { return '<li>☐ ' + e(m) + '</li>'; }).join('') + '</ul>' });
  }
  if (Array.isArray(r.changementsPrioritaires) && r.changementsPrioritaires.length) {
    parties.push({ titre: 'Changements précis', corps: r.changementsPrioritaires.map(function (c) {
      var exp = c.experienceConcernee || '', condition = String(c.condition || '').trim();
      var avant = c.phraseCV ? 'Au lieu de « ' + e(c.phraseCV) + ' »' + (exp ? ' (' + e(exp) + ')' : '') : (exp ? 'Pour mon expérience « ' + e(exp) + ' »' : '');
      if (condition) { condition = condition.charAt(0).toUpperCase() + condition.slice(1) + (/[.!?…]$/.test(condition) ? '' : '.'); }
      return '<div class="avant">' + (avant ? '<p>' + avant + '</p>' : '') + '<p class="apres">J’écris « <b>' + e(c.motReference) + '</b> »</p>' + (condition ? '<p class="src">' + e(condition) + '</p>' : '') + '</div>';
    }).join('') });
  }
  var qs = _atsQuestionsConseiller(r);
  if (qs.length) {
    parties.push({ titre: 'Ce dont j’aimerais parler avec la personne qui m’accompagne', corps: '<ul>' + qs.map(function (q) { return '<li>' + e(q) + '</li>'; }).join('') + '</ul>' });
  }
  return pfFeuille({ titre: 'Aide-mémoire : les mots de mon CV', debut: parties.length ? '' : '<p>Cochez les mots que vous voulez retenir : ils apparaîtront ici.</p>',
    parties: parties, pied: 'Il n’est pas nécessaire de tous les utiliser.' });
}

function _atsConfigMiseEnPage() {
  return pfConfig({ cle: 'miseEnPageMots', depot: function () { return _atsEtat; }, source: _atsHtmlFeuille, fichier: 'aide-memoire-mots-du-cv', styles: PF_CSS_AIDE });
}

// ============================================================
//  FENETRES
// ============================================================

// FAQ des 9 questions -- propre au module (D10 revisee). La 1re reutilise
// le corps de la fiche Lexique « ats » (une seule source pour la definition).
function _atsFaqDefinition() {
  if (typeof LEXIQUE_FICHES !== 'undefined' && Array.isArray(LEXIQUE_FICHES)) {
    var f = LEXIQUE_FICHES.filter(function (x) { return x.id === 'ats'; })[0];
    if (f && f.corps) { return f.corps; }
  }
  return 'Un ATS (Applicant Tracking System, logiciel de suivi des candidatures) est un outil utilisé par de nombreux recruteurs pour trier automatiquement les CV reçus, souvent avant qu’une personne ne les lise.';
}

function _atsFaq() {
  return [
    { q: 'Qu’est-ce qu’un logiciel de tri ?', r: _atsFaqDefinition() },
    { q: 'Cette partie est-elle un logiciel de tri ?', r: 'Non. Cette partie n’est pas un logiciel de tri et n’a aucun accès à celui d’un employeur. Elle en reproduit la vérification principale : elle regarde, comme le ferait un logiciel de tri, si les mots attendus pour le poste sont présents dans votre CV, et vous montre en clair lesquels vous pourriez faire ressortir. Elle ne classe rien, elle ne note rien.' },
    { q: 'Est-ce qu’il rejette mon CV tout seul ?', r: 'Non. Il classe les candidatures pour que le recruteur regarde d’abord les plus proches du poste. C’est une personne qui décide. L’idée qu’un robot rejette 75 % des CV vient d’un argument commercial de 2012, jamais vérifié.' },
    { q: 'Comment savoir si l’entreprise en utilise un ?', r: 'On ne peut pas le savoir à coup sûr. Indice : si vous postulez en remplissant un formulaire en ligne, il y a plus de chances qu’un logiciel de tri soit derrière. Par courriel ou en main propre, c’est rare. Dans le doute, un CV clair avec les bons mots est utile de toute façon.' },
    { q: 'L’offre d’emploi est déjà pleine de mots-clés', r: 'Quand il y a une annonce, elle contient presque toujours les mots que le logiciel de tri va chercher : l’intitulé du poste, les compétences demandées, les outils, le vocabulaire du métier. Répondre à cette offre, c’est faire en sorte que votre CV parle la même langue, quand ces mots décrivent ce que vous avez réellement fait.' },
    { q: 'Comment lit-il mon CV ?', r: 'Il range le texte dans des cases : nom, coordonnées, expériences, formations, compétences, dates. Il ne comprend pas les phrases. Repères utiles : des titres de rubriques classiques, les sigles écrits en entier une fois, des dates lisibles.' },
    { q: 'Les mots-clés, les « quotas »', r: 'Le logiciel compare les mots de l’offre avec ceux de votre CV et fait remonter les CV les plus proches. Ce n’est pas un quota à atteindre : c’est un classement. Un recruteur peut aussi chercher un mot précis ; si le mot n’est nulle part dans votre CV, votre CV ne ressort pas de cette recherche.' },
    { q: 'Les questions éliminatoires au moment de postuler', r: 'Beaucoup de formulaires posent des questions fermées : autorisation de travailler, permis obligatoire, années d’expérience, mobilité. Une réponse « non » à une question obligatoire peut écarter la candidature automatiquement. Ce n’est pas votre CV, c’est le formulaire. Répondez honnêtement ; notez toute condition floue, pour en parler avec la personne qui vous accompagne.' },
    { q: 'Et les techniques pour « tromper » le logiciel ?', r: 'Écrire des mots-clés en blanc, en tout petit, dans les marges, ou remplir le CV d’une liste de mots : ça se voit. Le logiciel lit le texte blanc comme le texte noir, et beaucoup d’outils montrent au recruteur le contenu extrait à côté du CV. Une candidature repérée ainsi est souvent écartée. La seule chose qui aide vraiment : décrire vos expériences réelles avec les bons mots.' },
    { q: 'Pourquoi cette partie ne donne pas de score', r: 'Les « scores de compatibilité » affichés par certains sites sont des estimations faites par ces sites. Ce n’est pas le classement du logiciel de l’employeur, que vous ne voyez pas. Un score rassure ou inquiète pour rien. Ici, on vous montre du vocabulaire à ajuster, pas une note.' }
  ];
}

function _atsOuvrirFenetreFaq() {
  var corps = '<p style="color:var(--text-muted);">Quelques repères, en langage simple. Ouvrez seulement ce qui vous intéresse.</p>' +
    _atsFaq().map(function (item) {
      return '<details class="cv-section ats-depli"><summary style="cursor:pointer;list-style:none;font-weight:600;">' +
        echapperAttribut(item.q) + '</summary><p style="margin-top:.5rem;">' + echapperAttribut(item.r) + '</p></details>';
    }).join('') +
    '<p style="color:var(--text-muted);font-size:.85rem;">Sources : France Travail, APEC, guides publics. À revérifier tous les 6 à 12 mois.</p>';
  _atsOuvrirFenetre('Comprendre les logiciels de tri (ATS)', corps);
}

function _atsOuvrirFenetreForme() {
  var corps = '<p>Cette partie ne voit que le <strong>texte</strong> de votre CV, pas sa mise en page. Voici des repères généraux, valables pour la plupart des logiciels de tri :</p>' +
    '<ul style="padding-left:1.25rem;">' +
    '<li>Un texte sélectionnable (pas une image de CV).</li>' +
    '<li>Éviter les tableaux complexes et les colonnes multiples, qui cassent l’ordre de lecture.</li>' +
    '<li>Éviter les images qui contiennent du texte.</li>' +
    '<li>Éviter de mettre une information importante dans l’en-tête ou le pied de page.</li>' +
    '<li>Une police classique.</li>' +
    '<li>Écrire le titre du poste comme dans les offres (par exemple « chargé de recrutement »), pas un titre imaginé.</li>' +
    '<li>Vérifier le rendu après l’export en PDF.</li>' +
    '</ul>' +
    _atsEncart('&#128161;', '<strong>Test simple :</strong> si votre texte apparaît mélangé ou incompréhensible quand vous le collez dans la comparaison, le logiciel du recruteur le lira de la même façon.') +
    '<p style="color:var(--text-muted);font-size:.85rem;">Guides utiles (vous quittez l’application) : la page de France Travail sur la lecture des CV par les logiciels. Ces liens sont vérifiés tous les 6 à 12 mois.</p>';
  _atsOuvrirFenetre('Mise en forme et logiciels de tri', corps);
}

// Deduit la reference de comparaison des champs du panneau Candidature partage :
// offre collee => mode 'offre' ; sinon metier choisi => mode 'metier' (fiche
// officielle si le metier est dans le repertoire). Renseigne aussi
// e.ciblage dans la forme lue par _atsConstruirePrompt().
function _atsSynchroniserReference(etat) {
  var e = etat || _atsEtat;
  if (!e || typeof dossier === 'undefined' || !dossier) { return; }
  var rc = dossier.rechercheCandidature || {};
  var offre = String(rc.texteOffre || rc.lienOffre || '').trim();
  var metierNom = String(dossier.metierCible || '').trim();
  e.ciblage = {
    metierCible: metierNom || null,
    entreprise: String(rc.entreprise || '').trim(),
    site: String(rc.site || '').trim(),
    saisieLibre: offre,
    typeStructure: String(rc.typeStructure || '').trim()
  };
  var fiche = null;
  if (metierNom) {
    var cle = metierNom.toLowerCase();
    fiche = _atsMetiersBase().filter(function (m) { return String(m.nom).toLowerCase() === cle; })[0] || null;
    if (!fiche && typeof metierParNom === 'function') {
      var f = metierParNom(metierNom);
      if (f) {
        fiche = { nom: f.nom, rome: f.rome || '', vocabulaire: [].concat(f.savoirFaire || [], f.savoirEtre || [], f.savoirs || []).join(', ') };
      }
    }
    if (!fiche) { fiche = { nom: metierNom, rome: '', vocabulaire: '' }; }
  }
  e.metier = fiche;
  e.modeReference = offre ? 'offre' : 'metier';
}

// Amorce de vocabulaire tiree de data/metiers.js (baseMetiers). Pas de
// duplication : on lit la base existante.
function _atsMetiersBase() {
  if (typeof baseMetiers === 'undefined' || !Array.isArray(baseMetiers)) { return []; }
  return baseMetiers.map(function (m) {
    var voc = [].concat(m.savoirFaire || [], m.savoirEtre || [], m.savoirs || []);
    return { id: m.id, nom: m.nom, rome: m.rome || '', vocabulaire: voc.join(', ') };
  });
}

function _atsOuvrirFenetre(titre, corpsHTML) {
  if (typeof ouvrirFenetreERIP === 'function') {
    ouvrirFenetreERIP({ titre: titre, contenuHTML: corpsHTML });
  }
}

// ============================================================
//  ENREGISTREMENT DES FONCTIONS GLOBALES
// ============================================================

if (typeof window !== 'undefined') {
  window.pageAts = pageAts;
  window.ouvrirAts = ouvrirAts;
  window.atsAllerA = atsAllerA;
  window.atsRetourVersPresentation = atsRetourVersPresentation;
  window.atsRevenirDeLaPresentation = atsRevenirDeLaPresentation;
  window.atsRepriseContinuer = atsRepriseContinuer;
  window.atsReinitialiser = atsReinitialiser;
  window.atsTravailEnCours = atsTravailEnCours;
  window.atsConfirmerRecommencer = _atsConfirmerRecommencer;
  window.atsExporterEtatPourSauvegarde = atsExporterEtatPourSauvegarde;
  window.atsRestaurerEtatDepuisSauvegarde = atsRestaurerEtatDepuisSauvegarde;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    atsEtatNeuf: atsEtatNeuf,
    _atsFaq: _atsFaq,
    _atsMetiersBase: _atsMetiersBase,
    _atsConstruirePrompt: _atsConstruirePrompt,
    _atsSynchroniserReference: _atsSynchroniserReference,
    ATS_ETAPES: ATS_ETAPES
  };
}
