/* ============================================================
   Entrée à part de « Mes documents » : « Candidature express » (ancien nom : « Directement aux modèles de CV » ; consigne 639, refonte minimale du 01/12/2026, consigne 650 ; nouveau nom, consigne 658). INTERFACE (pas de test Node : test navigateur obligatoire).
   Logique pure : logique.js (testée par `npm test`).

   Parcours MINIMAL : présentation, puis UNE page (donner son CV : déposé en fichier ou en texte collé, avec l'aide au masquage, un ou plusieurs, ou « J'ai déjà mon JSON » ; choisir l'assistant ; coller sa réponse),
   puis « Vos documents » DIRECTEMENT (mode fidèle : rien n'est ajouté ni déduit, pas de second passage, pas de page « Vos informations »). Sur « Vos documents », un bloc rappelle que le
   module travaille la forme et non le fond, permet de réimporter un nouveau JSON, et propose « Corriger à la main » (page « Vos informations » existante, simple filet de secours).
   La consigne n'est JAMAIS affichée : elle est copiée pour l'assistant choisi.
   Briques réutilisées : htmlDepotCVEnPage (dépôt, relecture, masquage), htmlChoixAssistantBilanCorps, ouvrirFenetreAssistantIA, brancherCollageUniquePage
   (fenêtre « Collez la réponse »), analyserReponseImport / comparerDonnees / fusionnerDonnees, barreEtapesModule, barreNavigation.
   ============================================================ */

// État du chemin (en mémoire, comme le dépôt des autres modules de « Mes documents »).
var _cmaEtat = null;
var _cmaSession = 1;
var _cmaDepotVu = null;

function _cmaDocVide(type) { return { type: type || 'cv', texte: '', nom: '', relu: false }; }
function _cmaAssurerEtat() {
  if (!_cmaEtat) {
    _cmaEtat = { facon: null, docs: [_cmaDocVide('cv')], ouvert: 'cv', lettre: { veut: null, mode: 'plafond', max: CMA_PLAFOND_DEFAUT }, offre: '', assistantId: '', assistantNom: '', assistantUrl: '', reponse: '', nouvelle: null, reimportFait: '', guidage: 'direct' };
  }
  return _cmaEtat;
}
function _cmaEchap(t) {
  return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// Le chemin est-il celui du CV en cours ? Posé à l'import de la réponse (dossier._modeCreationVia vaut 'cma'), effacé par tout autre chemin qui dépose un CV (_prepLERendreDepot).
function cmaVoieEngagee() {
  return !!(typeof dossier !== 'undefined' && dossier && dossier.modeCreation === 'maj' && dossier._modeCreationVia === 'cma');
}
function cmaDesengager() {
  if (typeof dossier !== 'undefined' && dossier && dossier._modeCreationVia === 'cma') { dossier._modeCreationVia = null; dossier.modeFidele = false; dossier._cmaLettreRecue = false; }
}
function cmaReinitialiser() {
  _cmaEtat = null; _cmaSession++; _cmaDepotVu = null;
  if (typeof _barreEtapesMaxAtteint !== 'undefined') { _barreEtapesMaxAtteint.delete(CMA_NAV_ETAPES); }
  if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('cma*'); }
}

/* ---------- Disquette (contrat standard, js/app.js : collecterEtatsModulesPourSauvegarde / restaurerEtatsModules) ---------- */
function cmaExporterEtatPourSauvegarde() { return cmaExporterEtat(_cmaEtat, !!window._cmaVersResultats); }
function cmaRestaurerEtatDepuisSauvegarde(brut) {
  cmaReinitialiser();   // un nouveau travail : les zones de dépôt repartent de zéro
  if (!brut) { return; }
  var n = cmaNormaliserEtat(brut);
  _cmaEtat = n.etat;
  window._cmaVersResultats = n.versResultats;
}

/* ---------- Navigation ---------- */
// « Retour » de la page du chemin : le panneau « Mes documents » d'où la personne est partie (le chemin est une entrée à part, pas une voie de « Reprendre mon CV »).
function cmaRetourMesDocuments() {
  _prepLEDetour = false;
  if (typeof retourVersCarteAccueil === 'function') { retourVersCarteAccueil('mesdocuments'); } else { naviguerVers('cv'); }
}
function cmaVoirPresentation() {
  _prepLEMode = 'maj'; _reprendreCvActif = false; _prepLEDetour = true;
  _prepLEDetourRetourRoute = 'cv-mon-assistant';
  naviguerVers('cv-mon-assistant-intro');
}
// Repartir d'une page blanche : le CV rangé et l'état du chemin sont effacés (comme « Recommencer » des autres modules de « Mes documents »).
function _cmaRecommencerVraiment() {
  if (typeof _oublierRouteRepriseParcours === 'function') { _oublierRouteRepriseParcours(); }
  if (typeof viderContenuCVDossier === 'function') { viderContenuCVDossier(); }
  _prepLEEtat = null; _prepLEEcran = 'intro'; _prepLEDetour = false; _reprendreCvDepuis = false;
  if (typeof dossier !== 'undefined' && dossier) { dossier._modeCreationVia = null; dossier.modeFidele = false; }
  cmaReinitialiser();
  naviguerVers('cv-mon-assistant-intro');
}
function cmaRecommencer() {
  if (typeof confirmerAction !== 'function') { _cmaRecommencerVraiment(); return; }
  confirmerAction('Recommencer depuis le début ?', 'Vous allez repartir d’une page blanche. Ce que vous avez déjà donné et rangé dans ce chemin sera perdu.', 'Recommencer', 'btn-danger', _cmaRecommencerVraiment);
}
// Direct vers « Vos documents » : la réponse est rangée, rien n'est ajouté ni déduit (mode fidèle), pas de second passage chez l'assistant.
function cmaVersLesModeles() {
  var reglagesAvant = dossier.pdfReglages;
  dossier.modeCreation = 'maj'; dossier._modeCreationVia = 'cma'; dossier.dernierDocumentPrepare = 'cv';
  dossier.modeFidele = true;
  if (typeof cvReglagesToutApparait === 'function') { dossier.pdfReglages = cvReglagesToutApparait(reglagesAvant, dossier); }
  window._cmaVersResultats = true;
  if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_vers_documents'); }
  naviguerVers('resultats');
}

/* ---------- Étapes cliquables et retour après la réponse (consignes 725 et 728) ---------- */
function cmaRouteEtape(i) {
  if (i === 0) { return 'cv-mon-assistant'; }
  return cmaVoieEngagee() ? 'js:cmaVersLesModeles()' : null;
}
function _cmaEmpreinteDemande(e) {
  var docs = e.docs.map(function (d) { return cmaTypeDoc(d) + ':' + (d.texte || ''); }).filter(function (t) { return !/:$/.test(t); }).sort();
  return retourReponseEmpreinte([docs.join('|'), e.offre, e.lettre.veut ? 'lettre:' + _cmaPlafondActuel() : '']);
}
function _cmaSituation(e) {
  var s = retourReponseSituation(cmaVoieEngagee(), e.empreinteRecue, _cmaEmpreinteDemande(e));
  return (s === 'perimee' && e.facon === 'json') ? 'la' : s;   // « json » : rien ne part de l'application
}

/* ---------- Page de présentation du chemin ---------- */
function pageCvMonAssistantIntro() {
  var enDetour = !!_prepLEDetour;
  var engagee = cmaVoieEngagee();
  var syntheseHTML = '';
  var actionsSynthese = [];
  if (!enDetour && engagee) {
    syntheseHTML = _introBlocReprise('Vous avez déjà rangé votre CV avec votre assistant.', 'btnCmaReprendre', 'btnCmaRecommencer', 'Reprendre');
    actionsSynthese.push({ id: 'btnCmaReprendre', action: cmaVersLesModeles });
    actionsSynthese.push({ id: 'btnCmaRecommencer', action: cmaRecommencer });
  }
  var ul = '<ul class="mb-0" style="padding-left:1.25rem;">';
  var config = {
    carteRetour: 'mesdocuments',
    detour: enDetour,
    detourLogo: 'bi-lightning-charge',
    detourBoutonId: 'btnCmaRevenirModuleHaut',
    detourCtaId: 'btnCmaRevenirModuleBas',
    onRevenir: _prepLERevenirModule,
    onRevenirExpr: '_prepLERevenirModule()',
    titre: '<i class="bi bi-lightning-charge"></i> Candidature express',
    temps: 'cma',
    video: 'cma',
    sousTitre: 'Votre CV mis en page et, si vous le voulez, votre lettre de motivation prête à coller : le chemin le plus court pour candidater.',
    etapes: CMA_NAV_ETAPES,
    ctaId: 'btnCmaCommencer',
    ctaLabel: 'Commencer &#8594;',
    ctaMasque: (!enDetour && engagee),
    syntheseHTML: syntheseHTML,
    actionsSynthese: actionsSynthese,
    onCta: function () { naviguerVers('cv-mon-assistant'); },
    blocsHTML:
      _introBlocAccroche('<strong>Vous avez déjà un assistant en ligne et vous savez ce que vous voulez lui demander ? Ce chemin vous mène directement à votre CV mis en page et à votre lettre de motivation.</strong> Il demande de l’autonomie.') +
      _introBlocSection('&#127919; À quoi ça sert',
        '<p class="mb-2">Obtenir très vite un CV dans un modèle et, si vous le souhaitez, une lettre de motivation qui tient dans le nombre de caractères du formulaire où vous postulez.</p>' +
        _introBlocEncart('&#9888;&#65039;', '<strong>Ici, on ne travaille pas le fond, seulement la forme.</strong> L’application adapte au plus vite vos documents à la candidature visée : elle range et met en page ce que vous lui donnez, sans rien ajouter. Pour changer le contenu (un manque, une compétence, une tournure), vous retournez voir votre assistant, puis vous importez sa nouvelle réponse.')) +
      _introBlocChoixCV() +
      _introBlocSection('&#128203; Comment ça se passe',
        ul +
        '<li><strong>Vous donnez vos documents.</strong> Votre CV (un ou plusieurs) et l’offre d’emploi que vous visez sont indispensables ; vos lettres de recommandation ou de motivation sont un plus, si vous en avez : elles complètent votre CV, sans s’y ajouter telles quelles. L’application vous aide à masquer vos coordonnées (si votre texte est déjà nettoyé, il suffit d’accepter). Avec plusieurs CV, l’assistant les réunit en une seule version et vous dit ce qui ne concordait pas.</li>' +
        '<li><strong>Vous choisissez si vous voulez aussi une lettre de motivation.</strong> Si oui, vous dites sous quelle forme : un texte à coller dans le formulaire du site où vous postulez, avec un maximum de caractères (par exemple 1 500), ou une lettre sur une feuille ou dans un courriel. L’assistant l’écrit en la collant à votre CV et à l’offre, à la bonne longueur, dans la même réponse. Si vous ne la demandez pas à ce moment-là, il faudra recommencer pour en avoir une.</li>' +
        '<li><strong>Vous faites la demande à votre assistant, puis vous collez sa réponse ici.</strong> L’application copie la consigne pour l’assistant que vous choisissez, ou vous la copiez et vous la donnez à celui que vous utilisez déjà. Tout se passe sur la même page.</li>' +
        '<li><strong>Vous arrivez sur « Vos documents ».</strong> Deux onglets : « Voir mon CV » (les modèles de CV) et « Voir ma lettre » (le texte à coller avec son compteur de caractères, ou la lettre mise en page).</li>' +
        '<li><strong>Pour changer quelque chose</strong> dans le CV ou dans la lettre, vous importez une autre réponse de votre assistant : tout de suite si vous savez quoi lui demander, ou pas à pas si vous voulez des explications. Vous pouvez changer la lettre sans toucher au CV.</li>' +
        '</ul>') +
      _introBlocSection('&#128172; Ce qui reste à vous',
        ul +
        '<li><strong>Vos demandes.</strong> Après la consigne de l’application, ajoutez les vôtres dans la conversation : par exemple « mets en avant plus de compétences ».</li>' +
        '<li><strong>L’offre d’emploi.</strong> Elle est indispensable : l’assistant met en avant, parmi vos missions et vos compétences, ce qui lui correspond. Rien n’est retiré ni inventé.</li>' +
        '<li><strong>Le nombre de caractères de la lettre.</strong> Celui que demande le formulaire où vous postulez.</li>' +
        '</ul>') +
      _introBlocSection('&#128683; Pour qui, et pour qui ce n’est pas',
        '<p class="mb-1"><strong>Pour vous, si :</strong></p>' +
        ul +
        '<li><strong>Vous êtes autonome avec un assistant en ligne :</strong> vous savez <strong>quoi lui demander</strong> et <strong>comment le lui demander</strong> pour obtenir ce que vous voulez.</li>' +
        '<li>Vous avez déjà votre CV et l’offre d’emploi que vous visez (et peut-être des lettres), et vous voulez surtout les adapter vite à cette candidature.</li>' +
        '</ul>' +
        '<p class="mb-1 mt-3"><strong>Pas pour vous, si :</strong></p>' +
        ul +
        '<li><strong>Pour le CV :</strong> vous voulez l’étoffer ou l’enrichir, ou être accompagné pour le retravailler : choisissez plutôt « Reprendre mon CV ». Vous n’avez pas encore de CV, ou vous préférez le construire en choisissant vos compétences : choisissez plutôt « Créer un nouveau CV ».</li>' +
        '<li><strong>Vous n’avez pas d’offre d’emploi en vue</strong> (candidature spontanée) : ici, l’offre est indispensable pour adapter vos documents à un poste précis. Choisissez plutôt « Reprendre mon CV » ou « Ma lettre de motivation ».</li>' +
        '<li><strong>Pour la lettre de motivation :</strong> vous voulez être accompagné pour l’écrire ou la travailler en profondeur : choisissez plutôt « Ma lettre de motivation », dans « Me préparer à candidater ».</li>' +
        '</ul>')
  };
  app.innerHTML = htmlPageIntroModuleParcours(config);
  brancherPageIntroModuleParcours(config);
  if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_intro_affichee'); }
}

/* ---------- Le dépôt des CV (brique commune, une zone par CV : clés « cma_1 », « cma_2 »...) ---------- */
// Seul le premier CV capte l'identité (même personne) et écrit dans le dossier.
function _cmaDepotCfg(i) {
  var e = _cmaEtat;
  if (_cmaDepotVu !== e) { _cmaDepotVu = e; if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('cma*'); } }
  var c = e.docs[i];
  var type = cmaTypeDoc(c);
  return {
    cle: 'cma_' + (i + 1),
    suffixeId: 'P' + (i + 1),
    titreDocument: CMA_TYPES_DOC[type].titre,
    avecIdentite: i === 0,
    ecrireCV: i === 0,
    fait: !!(c.texte && c.relu),
    libelleFait: _cmaLibelleFait(c),
    nomFait: '',
    texteFait: c.texte || '',
    texteARelire: '',
    nomARelire: '',
    raccourciTexte: '',
    rerender: function () { _cmaRendre(); },
    onDocumentPrepare: function (res) {
      var valeur = res && (res.valeur != null ? res.valeur : res.texte);
      if (typeof valeur === 'string' && valeur.trim()) {
        c.texte = valeur;
        c.nom = (res && res.nomFichier) ? String(res.nomFichier) : '';
        c.relu = true;
      }
      _cmaRendre();
    }
  };
}
// Ce qui a été fait pour ce document, dit clairement (fichier déposé ou texte collé par la personne, relu, validé).
function _cmaLibelleFait(c) {
  var qui = c.nom ? 'Fichier « ' + _cmaEchap(c.nom) + ' » déposé par vous' : 'Texte collé par vous';
  return qui + ' : relu et validé';
}
// Le nom de la zone : « CV 2 », « Lettre de motivation 1 » (numéro par type de document).
function _cmaLibelleZone(e, i) {
  var type = cmaTypeDoc(e.docs[i]), n = 0;
  for (var k = 0; k <= i; k++) { if (cmaTypeDoc(e.docs[k]) === type) { n++; } }
  return CMA_TYPES_DOC[type].titre + ' ' + n;
}
// Les zones affichées pour un type de document : celles des documents déjà déposés, plus au plus UNE zone en cours (la relecture d'un document a des identifiants uniques : jamais deux relectures à la fois).
function _cmaZonesAffichees(e, type) {
  var liste = [], enCours = false;
  for (var i = 0; i < e.docs.length; i++) {
    var c = e.docs[i];
    if (cmaTypeDoc(c) !== type) { continue; }
    var fait = !!(c.texte && c.relu);
    var brique = (typeof _depotPages !== 'undefined') ? _depotPages['cma_' + (i + 1)] : null;
    var occupee = !fait || !!(brique && brique.phase);
    if (occupee && enCours) { if (fait) { liste.push(i); } continue; }
    if (occupee) { enCours = true; }
    liste.push(i);
  }
  return liste;
}
// Au moins une zone vide pour le type ouvert (sans dépasser le maximum de documents).
function _cmaAssurerZone(e, type) {
  var a = e.docs.some(function (c) { return cmaTypeDoc(c) === type; });
  if (!a && e.docs.length < CMA_NB_DOCS_MAX) { e.docs.push(_cmaDocVide(type)); }
}
// La consigne complète à copier pour l'assistant : consigne(s) de l'application, puis ce que la personne donne (ou rien, pour « Copier la consigne »).
function _cmaPromptComplet(suite) {
  var texte = suite || '';
  // Consigne 995 : les appuis de la lettre (« Mes compétences », mots de la personne) suivent ses documents.
  if (cmaLettreVoulue(_cmaEtat) && _cmaEtat.facon === 'depot' && typeof sectionAppuisLettreCourte === 'function') {
    var appuis = sectionAppuisLettreCourte(true);
    if (appuis) { texte = (texte ? texte + '\n\n' : '') + appuis; }
  }
  var ids = cmaConsignes(_cmaEtat);
  for (var i = ids.length - 1; i >= 0; i--) {
    // La lettre demandée : le maximum de caractères choisi (même ligne que la lettre rapide) suit la consigne de la lettre.
    if (ids[i] === 'extraction-cv-lettre') {
      _cmaSyncLettre(_cmaEtat);
      var max = (typeof consigneMaximumCaracteres === 'function') ? consigneMaximumCaracteres(cmaPlafondLettre(_cmaEtat)) : '';
      var dest = cmaConsigneDestinataire(cmaPlafondLettre(_cmaEtat));
      texte = promptCache(ids[i], (max ? max + '\n\n' : '') + (dest ? dest + '\n\n' : '') + texte);
    } else { texte = promptCache(ids[i], texte); }
  }
  return texte;
}

/* ---------- La page du chemin ---------- */
function pageCvMonAssistant() {
  _prepLEMode = 'maj';
  _cmaAssurerEtat();
  // Un reste d'un autre module (assistant choisi ailleurs) ne doit pas faire croire que l'assistant est choisi ici.
  if (typeof _etatTransitionIA !== 'undefined' && _etatTransitionIA && !_cmaEtat.assistantId && _cmaEtat.facon !== 'json') { _etatTransitionIA = null; }
  // « Je fais la demande moi-même » : pas d'assistant à choisir, la zone de collage doit toujours être là. En revenant des modèles, l'état de transition a été effacé : on le repose (sinon la page montrait « Choisissez d'abord un assistant » sans aucune zone de collage).
  if (_cmaEtat.facon === 'json' && typeof _etatTransitionIA !== 'undefined' && !_etatTransitionIA && (!cmaVoieEngagee() || _cmaEtat.nouvelleDemande)) {
    _etatTransitionIA = { urlAssistant: '', nomAssistant: 'votre assistant', phase: 'revenu' };
  }
  _cmaRendre();
}

function _cmaBoutonRetirer(e, i) {
  var type = cmaTypeDoc(e.docs[i]);
  var memeType = e.docs.filter(function (c) { return cmaTypeDoc(c) === type; }).length;
  return (i >= 1 && memeType > 1) ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-cma-retirer="' + i + '">Retirer</button>' : '';
}

/* ---------- Les trois rectangles, l'offre et le récapitulatif (consigne 651) ---------- */
function _cmaHtmlTuile(e, r) {
  var f = cmaDocsDonnes(e, r.type), n = f.length, fait = n > 0, ouvert = e.ouvert === r.type;
  return '<button type="button" class="cma-tuile' + (fait ? ' cma-tuile--fait' : '') + (ouvert ? ' cma-tuile--ouvert' : '') + '" data-cma-tuile="' + r.type + '" aria-expanded="' + ouvert + '">' +
    '<i class="bi ' + (fait ? 'bi-check-circle-fill' : r.icone) + ' cma-tuile-icone" aria-hidden="true"></i>' +
    '<span class="cma-tuile-corps"><strong>' + r.titre + '</strong><span class="cma-tuile-etat">' +
    (fait ? '&#10003; ' + cmaLibelleNombre(r.type, n) + '<br><span class="cma-tuile-via">' + _cmaEchap(cmaResumeVia(f)) + '</span>' : r.vide) + '</span></span>' +
    (fait ? '<span class="cma-tuile-nb" aria-hidden="true">' + n + '</span>' : '') +
    '<i class="bi ' + (ouvert ? 'bi-chevron-up' : 'bi-chevron-down') + ' cma-tuile-fleche" aria-hidden="true"></i></button>';
}
function _cmaHtmlTuileOffre(e) {
  var fait = !!_cmaOffrePresente(e), ouvert = e.ouvert === 'offre';
  return '<button type="button" class="cma-tuile' + (fait ? ' cma-tuile--fait' : '') + (ouvert ? ' cma-tuile--ouvert' : '') + '" id="cmaTuileOffre" data-cma-tuile="offre" aria-expanded="' + ouvert + '">' +
    '<i class="bi ' + (fait ? 'bi-check-circle-fill' : 'bi-briefcase') + ' cma-tuile-icone" aria-hidden="true"></i>' +
    '<span class="cma-tuile-corps"><strong>Offre d’emploi visée</strong><span class="cma-tuile-etat">' + (fait ? '&#10003; Offre d’emploi renseignée' : 'À compléter : indispensable') + '</span></span>' +
    '<i class="bi ' + (ouvert ? 'bi-chevron-up' : 'bi-chevron-down') + ' cma-tuile-fleche" aria-hidden="true"></i></button>';
}
function _cmaOffrePresente(e) { return !!(e.offre && e.offre.trim()); }
function _cmaHtmlInfo(paragraphes) {
  return '<div class="cma-info">' + paragraphes.map(function (x) { return x.indexOf('<ul') === 0 ? x : '<p>' + x + '</p>'; }).join('') + '</div>';
}
// Un panneau par groupe de rectangles (le panneau s'ouvre juste sous le groupe où la personne a cliqué) : « indispensables » = CV et offre ; « un plus » = les lettres.
var CMA_GROUPE_INDISPENSABLE = ['cv', 'offre'];
function _cmaHtmlPanneau(e, indispensable) {
  if (e.ouvert && (CMA_GROUPE_INDISPENSABLE.indexOf(e.ouvert) !== -1) !== !!indispensable) { return ''; }
  if (e.ouvert === 'offre') {
    return '<div class="cma-panneau" role="region" aria-label="Offre d’emploi visée">' + _cmaHtmlInfo(CMA_INFO_OFFRE) +
      '<textarea class="form-control" rows="6" id="cmaOffre" aria-label="Texte de l’offre d’emploi" placeholder="Collez ici le texte de l’offre d’emploi...">' + _cmaEchap(e.offre) + '</textarea></div>';
  }
  var r = e.ouvert ? cmaRectangle(e.ouvert) : null;
  if (!r || r.type !== e.ouvert) { return ''; }
  _cmaAssurerZone(e, r.type);
  var h = '<div class="cma-panneau" role="region" aria-label="' + _cmaEchap(r.titre) + '"><h3 class="cma-panneau-titre"><i class="bi ' + r.icone + '" aria-hidden="true"></i> ' + r.titre + '</h3>' + _cmaHtmlInfo(r.info);
  _cmaZonesAffichees(e, r.type).forEach(function (i) {
    h += '<div class="cma-zone" id="cmaZone' + (i + 1) + '"><div class="d-flex justify-content-between align-items-center mb-2"><strong>' + _cmaEchap(_cmaLibelleZone(e, i)) + '</strong>' + _cmaBoutonRetirer(e, i) + '</div>' +
      (typeof htmlDepotCVEnPage === 'function' ? htmlDepotCVEnPage(_cmaDepotCfg(i)) : '') + '</div>';
  });
  var memes = e.docs.filter(function (c) { return cmaTypeDoc(c) === r.type; });
  if (memes.every(function (c) { return c.texte && c.relu; })) {
    h += (e.docs.length < CMA_NB_DOCS_MAX)
      ? '<div class="cma-ajouts mt-3"><button type="button" class="btn btn-primary" data-cma-ajouter="' + r.type + '"><i class="bi bi-plus-circle" aria-hidden="true"></i> ' + r.ajouter + '</button></div>'
      : '<p class="preparer-detail mt-3 mb-0">Six documents au maximum en tout : retirez-en un pour en ajouter un autre.</p>';
  }
  return h + '</div>';
}
function _cmaHtmlRecap(e) {
  var ok = '<span class="cma-recap-ok">&#10003;</span> ', non = '<span class="text-muted">&#9675;</span> ';
  var ligne = function (r) {
    var f = cmaDocsDonnes(e, r.type), n = f.length;
    if (!n) { return '<li>' + non + '<span class="text-muted">' + (r.type === 'cv' ? 'CV : à compléter (indispensable)' : r.titre + ' : aucune') + '</span></li>'; }
    var sous = (n > 1 || r.type === 'cv') ? '<ul>' + f.map(function (d, i) { return '<li>' + (r.type === 'cv' ? 'CV' : 'Lettre') + ' ' + (i + 1) + ' : ' + (d.via === 'fichier' ? 'fichier « ' + _cmaEchap(d.nom) + ' »' : 'texte collé') + '</li>'; }).join('') + '</ul>' : '';
    return '<li>' + ok + '<strong>' + cmaLibelleNombre(r.type, n) + '</strong> (' + _cmaEchap(cmaResumeVia(f)) + ')' + sous + '</li>';
  };
  var manque = [];
  if (!cmaCvDonnes(e).length) { manque.push('votre CV'); }
  if (!cmaOffreDonnee(e)) { manque.push('l’offre d’emploi'); }
  return '<strong>Ce qui partira à l’assistant</strong><ul>' + CMA_RECTANGLES.map(ligne).join('') +
    '<li>' + (_cmaOffrePresente(e) ? ok + '<strong>Offre d’emploi</strong>' : non + '<span class="text-muted">Offre d’emploi : à compléter (indispensable)</span>') + '</li></ul>' +
    '<p class="preparer-detail mb-0">' + (manque.length ? 'Il manque : <strong>' + manque.join(' et ') + '</strong>. Sans eux, la suite reste fermée : l’offre permet d’adapter vos documents à un poste précis, sans rien inventer.' : 'Le CV et l’offre sont là : vous pouvez passer au point suivant.') +
    ' Poids pour l’assistant : le CV d’abord, la lettre de recommandation presque autant, la lettre de motivation le moins.</p>';
}

function _cmaHtmlFaconDetail(e) {
  // Le film du chemin choisi, en tête du détail (bouton fermé, le lecteur se déplie au clic) : consigne 646.
  var h = (e.facon && typeof htmlVideoPresentation === 'function') ? htmlVideoPresentation(e.facon === 'json' ? 'cma-json' : 'cma-depot') : '';
  if (e.facon === 'depot') {
    var rCv = cmaRectangle('cv'), rRec = cmaRectangle('lettre-recommandation'), rMot = cmaRectangle('lettre-motivation');
    h += '<p class="preparer-detail mb-2"><strong>Touchez un rectangle pour déposer vos documents.</strong> Votre CV et l’offre d’emploi sont indispensables : la suite s’ouvre quand ils sont là. Un rectangle est bleu tant qu’il est vide, il devient vert dès qu’il est renseigné, avec le nombre de documents déposés. Si votre texte est déjà nettoyé, il n’y aura rien à masquer : vous validez simplement.</p>' +
      '<div class="cma-separateur">Indispensables</div>' +
      '<div class="cma-tuiles cma-tuiles--deux" role="group" aria-label="Documents indispensables">' + _cmaHtmlTuile(e, rCv) + _cmaHtmlTuileOffre(e) + '</div>' +
      '<div id="cmaPanneau">' + _cmaHtmlPanneau(e, true) + '</div>' +
      '<div class="cma-separateur">Un plus, si vous en avez</div>' +
      '<p class="preparer-detail mb-2">Ces lettres donnent plus d’appui à l’assistant : il formule quelque chose de plus concret et rend votre candidature plus pertinente.</p>' +
      '<div class="cma-tuiles cma-tuiles--deux" role="group" aria-label="Lettres déposées">' + _cmaHtmlTuile(e, rRec) + _cmaHtmlTuile(e, rMot) + '</div>' +
      '<div id="cmaPanneauPlus">' + _cmaHtmlPanneau(e, false) + '</div>' +
      '<div class="cma-recap" id="cmaRecap" aria-live="polite">' + _cmaHtmlRecap(e) + '</div>' +
      '<div class="cma-bas"><i class="bi bi-info-circle" aria-hidden="true"></i> <strong>' + CMA_PHRASE_FOND.split(' : ')[0] + ' :</strong> ' + CMA_PHRASE_FOND.split(' : ').slice(1).join(' : ') + '</div>';
  } else if (e.facon === 'json') {
    h += '<div class="depot-info mb-3" style="font-size:1.05rem;"><p class="mb-1"><strong>Dans la conversation avec l’assistant en ligne, ajoutez à la suite de la consigne :</strong></p>' +
      '<ul class="mb-0"><li><strong>votre CV</strong> (ou vos CV, l’un après l’autre) ;</li>' +
      '<li><strong>l’offre d’emploi</strong> que vous visez ;</li>' +
      '<li><strong>vos lettres, si elles peuvent aider</strong> : lettre de recommandation, lettre de motivation.</li></ul></div>' +
      '<p class="preparer-detail mb-2">Une seule consigne, pour un CV comme pour plusieurs. Quand l’assistant a répondu, copiez sa réponse et collez-la dans le ' + (typeof htmlPastillesPoints === 'function' ? htmlPastillesPoints('point 2') : 'point 2') + '.</p>' +
      '<div class="cma-consigne-centre"><button type="button" class="btn btn-primary btn-lg" id="btnCmaConsigne"><i class="bi bi-clipboard" aria-hidden="true"></i> Copier la consigne</button></div>' +
      '<p class="preparer-detail text-center mb-0" id="cmaMessageConsigne" role="status" aria-live="polite"></p>';
  }
  return h;
}

/* ---------- Partie 2 : « Voulez-vous aussi une lettre de motivation ? » (consigne 651) ---------- */
// La question « Où sera lue votre lettre ? » est celle de la lettre rapide (htmlQuestionPlafondLettre, js/app.js) : source unique, réglage enregistré dans dossier.preferencesIAParType.lettre.
function _cmaSyncLettre(e) {
  var prefs = (dossier.preferencesIAParType && dossier.preferencesIAParType.lettre) || {};
  var max = (typeof plafondCaracteresValide === 'function') ? plafondCaracteresValide(prefs.plafondCaracteres) : 0;
  e.lettre.mode = max ? 'plafond' : 'libre';
  e.lettre.max = max || CMA_PLAFOND_DEFAUT;
}
var _cmaAppuisOuverts = false;   // consigne 995 : le bloc des appuis garde sa position d'un rendu à l'autre
function _cmaHtmlBlocLettre(e) {
  var veut = cmaLettreVoulue(e), repondu = cmaLettreRepondue(e);
  if (veut) { _cmaSyncLettre(e); }
  var plafond = cmaPlafondLettre(e);
  var pilule = !repondu ? 'À choisir' : (veut ? (plafond ? 'Oui : ' + formaterNombreLettre(plafond) + ' caractères' : 'Oui : feuille ou courriel') : 'Non, juste le CV');
  var jeton = function (v, libelle, actif) { return '<button type="button" class="jeton jeton--radio jeton--compact' + (actif ? ' is-actif' : '') + '" data-cma-lettre="' + v + '" aria-pressed="' + actif + '">' + libelle + '</button>'; };
  return '<details class="bloc-depli' + (repondu ? ' bd-ok' : '') + '" open id="cmaBlocLettre"><summary><span class="preparer-num">2</span><span class="preparer-titre">Voulez-vous aussi une lettre de motivation ?</span><span class="pilule-etat ' + (repondu ? 'pe-ok' : 'pe-info') + '" id="cmaPiluleLettre">' + pilule + '</span></summary>' +
    '<div class="bloc-depli-corps">' + htmlExplicationRepliee('Pourquoi maintenant ?', '<p>L’assistant peut écrire en même temps, dans la même réponse, une <strong>lettre de motivation</strong> collée à l’offre d’emploi et cohérente avec votre CV. Une seule version. Vous la retrouverez sur la page « Vos documents ». <strong>Si vous ne la demandez pas maintenant, il faudra recommencer pour en avoir une.</strong></p>', 'C’est le moment de la demander.') +
    '<div class="assistant-jetons">' + jeton('non', 'Non, juste le CV', repondu && !veut) + jeton('oui', 'Oui, écrire aussi ma lettre', veut) + '</div>' +
    (veut && typeof htmlQuestionPlafondLettre === 'function' ? '<div class="mt-3">' + htmlQuestionPlafondLettre((dossier.preferencesIAParType && dossier.preferencesIAParType.lettre) || {}) + '</div>' : '') +
    (veut && typeof _coLettreHtmlAppuis === 'function'
      ? '<details class="bloc-depli mt-3" id="appuisExpress"' + (_cmaAppuisOuverts ? ' open' : '') + '><summary><span class="preparer-titre">Ajouter « Mes compétences » ou des mots à vous</span><span class="pilule-etat pe-info">à compléter</span></summary><div class="bloc-depli-corps">' + _coLettreHtmlAppuis({ pourExpress: true }) + '</div></details>'
      : '') +
    '</div></details>';
}

// Les parties se débloquent dans l'ordre (consigne 663), avec le point désactivé commun à l'application (appliquerVerrouBlocs, data/metiers.js) : visible, grisé, un message qui dit pourquoi.
function _cmaAppliquerVerrous(e) {
  if (typeof appliquerVerrouBlocs !== 'function') { return; }
  var json = e.facon === 'json';
  var regles = [];
  if (!json) {
    regles.push({ id: 'cmaBlocLettre', actif: cmaPartie1Prete(e), message: 'Disponible dès que votre CV et l’offre d’emploi sont renseignés (point 1).' });
    regles.push({ id: 'cmaBloc2', actif: cmaPartie1Prete(e) && cmaLettreRepondue(e), message: 'Disponible dès que vous avez répondu à la question sur la lettre (point 2).' });
    regles.push({ id: 'cmaBloc3', actif: !!_etatTransitionIA, message: 'Disponible dès que vous avez choisi un assistant (point 3).' });
  }
  appliquerVerrouBlocs(regles);
}

function _cmaPhraseDonnees(e) {
  if (e.facon === 'depot') { return 'Vos documents ont été relus et validés par vous au moment du dépôt. Rien d’autre n’est transmis avant que vous choisissiez un assistant.'; }
  return 'Rien n’est transmis avant que vous choisissiez un assistant.';
}

function _cmaRendre() {
  if (typeof _intervalleDecompteIA !== 'undefined') { clearInterval(_intervalleDecompteIA); }
  var e = _cmaEtat;
  var json = e.facon === 'json';
  var situation = _cmaSituation(e);
  var dejaLa = retourReponseMasqueLesAssistants({ situation: situation, nouvelleDemande: e.nouvelleDemande });
  var assistantChoisi = !!_etatTransitionIA && !dejaLa;
  var faconFaite = cmaPartie1Prete(e);
  var facons = CMA_FACONS.map(function (f) {
    return '<button type="button" class="carte-objectif' + (e.facon === f.id ? ' carte-objectif--actif' : '') + '" data-cma-facon="' + f.id + '" aria-pressed="' + (e.facon === f.id ? 'true' : 'false') + '">' +
      '<i class="bi ' + f.icone + '" aria-hidden="true"></i>' + (typeof htmlRepereTempsChemin === 'function' ? htmlRepereTempsChemin('cma', f.id, true) : '') + '<span class="carte-objectif-titre">' + f.titre + '</span><span class="cma-carte-resume">' + f.phrase + '</span></button>';
  }).join('');
  // Le détail des deux façons, hors des cartes (consigne 809).
  var difference = htmlExplicationRepliee('Quelle différence ?', CMA_FACONS.map(function (f) {
    return '<p><strong>' + f.titre + '</strong></p><ul>' + f.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join('') + '</ul>';
  }).join(''));

  var bloc1 = '<details class="bloc-depli' + (faconFaite ? ' bd-ok' : '') + '" open id="cmaBloc1"><summary><span class="preparer-num">1</span><span class="preparer-titre">Comment donner vos documents à l’assistant ?</span>' +
    '<span class="pilule-etat ' + (faconFaite ? 'pe-ok' : 'pe-info') + '" id="cmaPilule1">' + (faconFaite ? 'Fait' : 'À choisir') + '</span></summary>' +
    '<div class="bloc-depli-corps"><div class="cma-grille">' + facons + '</div><div class="mt-2">' + difference + '</div><div class="mt-3" id="cmaFaconDetail">' + _cmaHtmlFaconDetail(e) + '</div></div></details>';

  // Partie 2 : l'assistant (pas pour « J'ai déjà mon JSON », qui passe directement au collage).
  var bloc2 = '';
  if (!json) {
    bloc2 = assistantChoisi
      ? '<details class="bloc-depli bd-ok" id="cmaBloc2"><summary><span class="preparer-num">3</span><span class="preparer-titre">Votre assistant</span><span class="pilule-etat pe-ok">' + _cmaEchap(_etatTransitionIA.nomAssistant) + '</span></summary>' +
        '<div class="bloc-depli-corps"><p class="preparer-detail">La consigne a été préparée et copiée pour <strong>' + _cmaEchap(_etatTransitionIA.nomAssistant) + '</strong>. Dans sa conversation, faites <strong>Ctrl + V</strong>, puis envoyez.</p>' +
        '<button type="button" id="btnCmaChangerAssistant" class="btn btn-outline-secondary btn-sm">Choisir un autre assistant</button></div></details>'
      : '<details class="bloc-depli" open id="cmaBloc2"><summary><span class="preparer-num">3</span><span class="preparer-titre">Choisissez votre assistant</span><span class="pilule-etat pe-attente">À choisir</span></summary>' +
        '<div class="bloc-depli-corps">' + htmlExplicationRepliee('Comment ça marche ?', '<p>Cliquez sur un assistant. L’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet. Il vous restera à faire <strong>Ctrl + V</strong> dans sa conversation, puis à envoyer. Vous verrez la consigne là-bas, pas ici.</p>', 'Après le clic : <strong>collez</strong>, puis envoyez.') +
        htmlChoixAssistantBilanCorps({ idErreur: 'cmaErreurChoixIA', attrAssistant: 'data-assistant-cma', etapes: ETAPES_DETAIL_CHOIX_IA, texteConfidentialite: _cmaPhraseDonnees(e) }) + '</div></details>';
  }

  var blocLettre = json ? '' : _cmaHtmlBlocLettre(e);
  var numCollage = json ? '2' : '4';
  var bloc3 = assistantChoisi
    ? '<details class="bloc-depli" open id="cmaBloc3"><summary><span class="preparer-num">' + numCollage + '</span><span class="preparer-titre">Collez la réponse de l’assistant</span><span class="pilule-etat pe-info">À faire</span></summary>' +
      '<div class="bloc-depli-corps">' + htmlCollageUniquePage('Cma') + '</div></details>'
    : '<details class="bloc-depli" open id="cmaBloc3"><summary><span class="preparer-num">' + numCollage + '</span><span class="preparer-titre">Collez la réponse de l’assistant</span><span class="pilule-etat pe-attente">Choisissez d’abord un assistant</span></summary>' +
      '<div class="bloc-depli-corps"><p class="preparer-detail">Vos modèles de CV arrivent ensuite.</p></div></details>';

  var enCours = assistantChoisi && !!situation;   // la fenêtre de collage est ouverte : « Garder ma réponse actuelle » reste à portée
  var blocRetour = htmlRetourReponseDemande({ situation: enCours ? 'la' : situation, nouvelleDemande: enCours || e.nouvelleDemande, quoi: 'vos documents, l’offre ou votre choix de lettre', suite: 'Votre CV actuel est gardé tant que la nouvelle réponse n’est pas arrivée.' });
  if (dejaLa) { bloc2 = ''; bloc3 = ''; }
  app.innerHTML = '<div class="page-catalogue-contenu bilan-preparer cma-parcours">' + barreEtapesModule(CMA_NAV_ETAPES, 0, { routeParIndex: cmaRouteEtape }) +
    _htmlBandeRevoirModule('bi-lightning-charge', 'cmaVoirPresentation()') +
    '<div class="text-center"><h1><i class="bi bi-lightning-charge"></i> Candidature express</h1>' +
    '<p class="sousTitre">' + (assistantChoisi ? (json ? 'Collez ici la réponse de votre assistant. Tout se passe sur cette page.' : SOUS_TITRE_ECHANGE_ASSISTANT_CHOISI) : 'Tout se passe sur cette page.') + '</p></div>' +
    bloc1 + blocLettre + blocRetour + bloc2 + bloc3 + '</div>' +
    '<div class="barre-navigation-fixe">' + ((situation && !assistantChoisi)
      ? barreNavigation('cv', 'resultats', 'Voir les modèles de CV &#8594;', { libelleExact: true, onclickPrecedent: 'cmaRetourMesDocuments()', onclickSuivant: 'cmaVersLesModeles()' })
      : barreNavigation('cv', null, null, { onclickPrecedent: 'cmaRetourMesDocuments()' })) + '</div>';
  if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_affichee', { facon: e.facon || 'aucune', assistantChoisi: assistantChoisi }); }
  _cmaAppliquerVerrous(e);
  _cmaBrancherPage(e, assistantChoisi);
}

function _cmaBrancherPage(e, assistantChoisi) {
  var repartir = function (nouvelle) {
    e.nouvelleDemande = nouvelle; _etatTransitionIA = null; e.assistantId = ''; e.assistantUrl = '';
    if (nouvelle && e.facon === 'json') { _etatTransitionIA = { urlAssistant: '', nomAssistant: 'votre assistant', phase: 'revenu' }; }
    _cmaRendre();
  };
  brancherRetourReponse({ nouvelle: function () { repartir(true); }, garder: function () { repartir(false); } });
  // Façon de donner son CV. « J'ai déjà mon JSON » ouvre directement le collage, sans choisir d'assistant.
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-facon]'), function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-cma-facon');
      if (e.facon === f) { return; }
      var avant = e.facon;
      e.facon = f;
      if (f === 'json') {
        e.assistantId = ''; e.assistantNom = 'votre assistant'; e.assistantUrl = '';
        _etatTransitionIA = { urlAssistant: '', nomAssistant: 'votre assistant', phase: 'revenu' };
      } else if (avant === 'json') {
        _etatTransitionIA = null;
      }
      if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_facon', { facon: f }); }
      _cmaRendre();
    });
  });
  // Dépôt : les zones du rectangle ouvert.
  if (e.facon === 'depot' && typeof cablerDepotCVEnPage === 'function' && e.ouvert && e.ouvert !== 'offre') { _cmaZonesAffichees(e, e.ouvert).forEach(function (i) { cablerDepotCVEnPage(_cmaDepotCfg(i)); }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-tuile]'), function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-cma-tuile');
      e.ouvert = (e.ouvert === c) ? null : c;
      _cmaRendre();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-ajouter]'), function (b) {
    b.addEventListener('click', function () {
      if (e.docs.length < CMA_NB_DOCS_MAX) { e.docs.push(_cmaDocVide(b.getAttribute('data-cma-ajouter'))); }
      _cmaRendre();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-retirer]'), function (b) {
    b.addEventListener('click', function () {
      var i = parseInt(b.getAttribute('data-cma-retirer'), 10);
      e.docs.splice(i, 1);
      if (typeof reinitialiserDepotCVEnPage === 'function') { reinitialiserDepotCVEnPage('cma*'); }
      _cmaRendre();
    });
  });
  // Offre d'emploi visée : gardée dans l'état, sans redessiner la page (la saisie ne doit pas être interrompue) ; le rectangle, le récapitulatif et l'alerte de la lettre suivent.
  var champOffre = document.getElementById('cmaOffre');
  if (champOffre) {
    champOffre.addEventListener('input', function () {
      e.offre = champOffre.value;
      var tuile = document.getElementById('cmaTuileOffre');
      if (tuile) { var np = document.createElement('div'); np.innerHTML = _cmaHtmlTuileOffre(e); tuile.className = np.firstChild.className; tuile.innerHTML = np.firstChild.innerHTML; }
      var recap = document.getElementById('cmaRecap'); if (recap) { recap.innerHTML = _cmaHtmlRecap(e); }
      var pil1 = document.getElementById('cmaPilule1');
      if (pil1) { var pret = cmaPartie1Prete(e); pil1.className = 'pilule-etat ' + (pret ? 'pe-ok' : 'pe-info'); pil1.textContent = pret ? 'Fait' : 'À choisir'; }
      _cmaAppliquerVerrous(e);
    });
  }
  // Question de la lettre : « Non, juste le CV » ou « Oui » (le maximum de caractères est posé comme dans la lettre rapide).
  var blocAppuis = document.getElementById('appuisExpress');
  if (blocAppuis && typeof _coLettreBrancherAppuis === 'function') {
    blocAppuis.addEventListener('toggle', function () { _cmaAppuisOuverts = blocAppuis.open; });
    _coLettreBrancherAppuis(_cmaRendre);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-lettre]'), function (b) {
    b.addEventListener('click', function () {
      var veut = b.getAttribute('data-cma-lettre') === 'oui';
      e.lettre.veut = veut;
      if (!veut && e.assistantId) { e.assistantId = ''; e.assistantNom = ''; e.assistantUrl = ''; _etatTransitionIA = null; }
      var prefs = dossier.preferencesIAParType.lettre;
      if (veut && prefs && !prefs.plafondCaracteres && typeof plafondCaracteresValide === 'function') { prefs.plafondCaracteres = CMA_PLAFOND_DEFAUT; }
      _cmaRendre();
    });
  });
  if (e.lettre.veut && typeof cablerQuestionPlafondLettre === 'function') { cablerQuestionPlafondLettre('lettre', _cmaRendre); }
  // « Je fais la demande moi-même » : la consigne à emporter dans son propre assistant (aucun assistant choisi ici, rien n'est envoyé).
  var btnConsigne = document.getElementById('btnCmaConsigne');
  if (btnConsigne) {
    btnConsigne.addEventListener('click', function () {
      if (typeof copierTexteVersPressePapier === 'function') { copierTexteVersPressePapier(_cmaPromptComplet(''), btnConsigne); }
      e.empreinteEnvoi = _cmaEmpreinteDemande(e);
      var m = document.getElementById('cmaMessageConsigne');
      if (m) { var phrase = 'Consigne copiée. Collez-la dans la conversation avec l’assistant (Ctrl + V), ajoutez à la suite vos CV, vos lettres et l’offre d’emploi, envoyez, puis revenez coller sa réponse dans le point 2.'; if (typeof htmlPastillesPoints === 'function') { m.innerHTML = htmlPastillesPoints(phrase); } else { m.textContent = phrase; } }
      if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_consigne_copiee'); }
    });
  }

  // Choix de l'assistant : la consigne d'extraction, puis ce que la personne a choisi de donner.
  Array.prototype.forEach.call(document.querySelectorAll('[data-assistant-cma]'), function (bouton) {
    bouton.addEventListener('click', function () {
      var assistant = ASSISTANTS_IA.filter(function (a) { return a.id === bouton.getAttribute('data-assistant-cma'); })[0];
      if (!assistant) { return; }
      var peut = cmaPeutChoisirAssistant(e);
      if (!peut.ok) {
        var err = document.getElementById('cmaErreurChoixIA');
        if (err) { err.style.display = 'block'; if (typeof htmlPastillesPoints === 'function') { err.innerHTML = htmlPastillesPoints(peut.raison); } else { err.textContent = peut.raison; } }
        var b1 = document.getElementById('cmaBloc1');
        if (b1 && b1.scrollIntoView) { b1.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        return;
      }
      if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_assistant_choisi', { assistant: assistant.id, facon: e.facon, avecOffre: !!(e.offre && e.offre.trim()) }); }
      if (typeof ouvrirFenetreAssistantIA !== 'function') { return; }
      ouvrirFenetreAssistantIA({
        nomAssistant: assistant.nom,
        idAssistant: assistant.id,
        urlAssistant: assistant.url,
        construireTexteACopier: function () { e.empreinteEnvoi = _cmaEmpreinteDemande(e); return _cmaPromptComplet(cmaTexteApresConsigne(e)); },
        onApresValidation: function (urlAssistant, nomAssistant) {
          e.assistantId = assistant.id; e.assistantNom = nomAssistant; e.assistantUrl = urlAssistant;
          _etatTransitionIA = { urlAssistant: urlAssistant, nomAssistant: nomAssistant, phase: 'decompte', secondesRestantes: DUREE_DECOMPTE_IA_SECONDES };
          _cmaRendre();
        }
      });
    });
  });
  var btnChanger = document.getElementById('btnCmaChangerAssistant');
  if (btnChanger) {
    btnChanger.addEventListener('click', function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      _etatTransitionIA = null; e.assistantId = ''; e.assistantUrl = '';
      _cmaRendre();
    });
  }
  if (!assistantChoisi) { return; }

  // Fenêtre commune « Collez la réponse » : « Continuer » (barre du bas) lit la réponse, la range, puis ouvre DIRECTEMENT « Vos documents ».
  brancherCollageUniquePage({
    redaction: true, suffixe: 'Cma', idAncre: 'fcRacineCma', rerendre: _cmaRendre, evenementBloque: 'cma_popup_bloque',
    module: {
      videoCollage: 'coller-reponse',
      libelleSuite: 'Voir les modèles de CV',
      quoi: 'Votre assistant vient de ranger votre CV : identité, expériences, formations, compétences.',
      pourquoi: 'Vous arrivez directement sur la mise en page : vous choisissez votre modèle.',
      verif: 'regardez que rien n’a été inventé et que rien d’important ne manque.'
    },
    verifier: function (texte) {
      var r = analyserReponseImport(texte, SPECIFICATION_IMPORT);
      if (r.succes) { return { ok: true }; }
      if (typeof trackEvenement === 'function') { trackEvenement('erreur_import', { document: 'cv', contexte: 'cma' }); }
      return { ok: false };
    },
    onChangerAssistant: function () {
      if (typeof _intervalleDecompteIA !== 'undefined' && _intervalleDecompteIA) { clearInterval(_intervalleDecompteIA); }
      if (e.facon !== 'json') { _etatTransitionIA = null; e.assistantId = ''; e.assistantUrl = ''; }
      _cmaRendre();
    },
    onContinuer: function (t) {
      var r = analyserReponseImport(t, SPECIFICATION_IMPORT);
      if (!r.succes) { return; }
      var contenu = (dossier.experiences || []).length || (dossier.formations || []).length;
      var appliquer = function () {
        e.reponse = t; _etatTransitionIA = null;
        e.empreinteRecue = e.empreinteEnvoi || _cmaEmpreinteDemande(e); e.empreinteEnvoi = ''; e.nouvelleDemande = false;
        _cmaAppliquer(r.valeurs);
        if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_import_applique', { facon: e.facon }); }
        cmaVersLesModeles();
      };
      // Un CV est déjà dans l'application : le remplacer sans le dire ferait perdre du travail.
      if (contenu && typeof confirmerAction === 'function') {
        confirmerAction('Remplacer le CV déjà dans l’application ?', 'Votre CV actuel (expériences, formations, compétences) sera remplacé par ce que votre assistant vient de ranger. Votre identité, votre photo et vos réglages de modèle sont gardés.', 'Remplacer', 'btn-primary', appliquer);
        return;
      }
      appliquer();
    }
  });
}

/* ---------- Ranger la réponse dans le dossier (même moteur que le chemin 1) ---------- */
// La nouvelle version prend toujours la place de tout (décision Denis, consigne 657 : plus de choix « Ajouter », qui ne servait presque jamais après la phrase demandant le CV complet).
function _cmaAppliquer(valeurs) {
  delete dossier.csaRepere;
  cmaViderContenuImporte(dossier);
  var comparaison = comparerDonnees(dossier, valeurs, SPECIFICATION_IMPORT);
  var decisions = _decisionsAccepterTout(comparaison, SPECIFICATION_IMPORT);
  fusionnerDonnees(dossier, decisions, SPECIFICATION_IMPORT);
  dossier.modeCreation = 'maj'; dossier._modeCreationVia = 'cma'; dossier.dernierDocumentPrepare = 'cv';
  // La lettre écrite dans la même réponse (consigne 651) va là où la lettre rapide range la sienne : une seule version, relue sur l'onglet « Voir ma lettre ».
  if (valeurs.lettre && valeurs.lettre.texte) { _cmaRangerLettre(valeurs.lettre); }
}
function _cmaRangerLettre(lettre) {
  if (!dossier.ia) { dossier.ia = creerDossierIAVide(); }
  if (!dossier.ia.lettre) { dossier.ia.lettre = creerDossierIAVide().lettre; }
  var v = { angle: '', objet: lettre.objet || '', texte: lettre.texte, texteCourt: '' };
  dossier.ia.lettre.versions = [v]; dossier.ia.lettre.versionActive = 0;
  dossier.ia.lettre.lettre = { objet: v.objet, texte: v.texte, texteCourt: '' };
  if (typeof retourReponseNoter === 'function') { retourReponseNoter(dossier.ia.lettre, '', retourReponseSignatureLettre(dossier.ia.lettre)); }   // consigne 728
  dossier._cmaLettreRecue = true;
}
/* ---------- La page de la lettre, propre au module (consigne 652) : texte à coller seulement ---------- */
// Cette page remplace la page habituelle de la lettre quand la personne a choisi le texte à coller avec un maximum de caractères : ni modèle, ni feuille A4, ni message par mail,
// ni mise en page, coordonnées, police ou couleur. Sur une feuille ou dans un courriel, la page actuelle de la lettre est gardée telle quelle.
function _cmaPlafondActuel() {
  var p = dossier && dossier.preferencesIAParType && dossier.preferencesIAParType.lettre;
  return (p && typeof plafondCaracteresValide === 'function') ? plafondCaracteresValide(p.plafondCaracteres) : 0;
}
function cmaPageLettreActive(docActif, essaiModeles) {
  if (essaiModeles || docActif !== 'lettre' || !window._cmaVersResultats || !cmaVoieEngagee()) { return false; }
  if (cmaOngletLettreNonDemandee(_cmaAssurerEtat()) && !cmaLettreRecue()) { return true; }   // lettre non demandée : la page qui explique comment en avoir une
  return cmaLettreRecue() && _cmaPlafondActuel() > 0;
}
// Page de l'onglet « Voir ma lettre » quand la personne a répondu « Non » à la question de la lettre (consigne 663) : elle explique et propose de recommencer, en gardant les documents déposés.
function cmaHtmlLettreNonDemandee() {
  return '<div class="cma-lettre-non" id="cmaLettreNonDemandee"><h2><i class="bi bi-envelope-paper" aria-hidden="true"></i> Vous n’avez pas demandé de lettre de motivation</h2>' +
    '<p>Au moment de votre demande, vous avez répondu « Non, juste le CV » : l’assistant n’a donc pas écrit de lettre.</p>' +
    '<p><strong>Pour en avoir une, il faut recommencer.</strong> Vos documents sont gardés : vous répondez « Oui » à la question de la lettre, puis vous refaites la demande à l’assistant.</p>' +
    '<p class="small text-muted">Attention : la nouvelle réponse de l’assistant remplacera le CV que vous voyez actuellement.</p>' +
    '<button type="button" class="btn btn-primary" id="btnCmaRecommencerLettre"><i class="bi bi-arrow-repeat" aria-hidden="true"></i> Recommencer avec une lettre</button></div>';
}
function _cmaRecommencerAvecLettre() {
  var e = _cmaAssurerEtat();
  e.lettre.veut = null; e.assistantId = ''; e.assistantNom = ''; e.assistantUrl = ''; e.reponse = ''; e.ouvert = null;
  e.nouvelleDemande = true;
  _etatTransitionIA = null;
  if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_recommencer_avec_lettre'); }
  naviguerVers('cv-mon-assistant');
}
function _cmaHtmlChoixDestinataire(e) {
  var choix = e.choixDest || 'aucune';
  var jetons = CMA_CHOIX_DESTINATAIRE.map(function (c) {
    return '<button type="button" class="jeton jeton--radio jeton--compact' + (choix === c.id ? ' is-actif' : '') + '" data-cma-dest="' + c.id + '" aria-pressed="' + (choix === c.id) + '">' + c.libelle + '</button>';
  }).join('');
  return '<div class="assistant-groupe mb-3"><p class="assistant-groupe-titre"><span aria-hidden="true">&#128236;</span>À qui s’adresse la lettre ?</p>' +
    '<p class="assistant-groupe-aide">Vous n’avez pas collé d’offre d’emploi : l’assistant ne connaît pas le destinataire. Vous pouvez ajouter une ligne « À l’attention de » en haut du texte. Cette ligne compte dans les caractères.</p>' +
    '<div class="assistant-jetons">' + jetons + '</div>' +
    (choix === 'personne' ? '<div class="mt-2"><input type="text" id="cmaNomDest" class="form-control" style="max-width:22rem;" placeholder="Par exemple : Madame Martin" aria-label="Nom de la personne" value="' + _cmaEchap(e.nomDest || '') + '"></div>' : '') + '</div>';
}
// Étape 1 des blocs d'import : retourner dans la MÊME conversation. L'application ne peut pas la rouvrir (elle ne connaît que l'accueil de l'assistant, jamais l'adresse de la conversation) :
// un bouton de réouverture ouvrirait une conversation vide, qui ne connaîtrait pas les documents (consigne 656). Elle dit donc où la retrouver, avec le nom de l'assistant choisi.
function _cmaEtapeRetourAssistant(e, pourquoi) {
  var nom = (e.assistantNom && e.assistantNom !== 'votre assistant') ? _cmaEchap(e.assistantNom) : 'votre assistant';
  return '<strong>Retournez dans la même conversation avec ' + nom + '</strong>, celle où vous lui avez donné vos documents : ' + pourquoi + ' Cette conversation est restée ouverte dans un autre onglet de votre navigateur. ' +
    'Si vous l’avez fermée, ouvrez ' + nom + ' et cherchez-la dans la liste de vos conversations. <strong>N’en commencez pas une nouvelle</strong> : il ne connaîtrait plus vos documents.';
}
function _cmaHtmlDictee() {
  var systeme = cmaSysteme(typeof navigator !== 'undefined' ? navigator.userAgent : '', typeof navigator !== 'undefined' ? navigator.platform : '', typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0);
  var lignes = CMA_DICTEE.map(function (d) {
    var cet = d.id === systeme;
    return '<li class="cma-dictee-ligne' + (cet ? ' cma-dictee-cet-appareil' : '') + '"><strong>' + d.nom + '</strong>' + (cet ? ' <span class="cma-dictee-pastille">c’est votre appareil</span>' : '') + '<br>' + d.texte + '</li>';
  }).join('');
  return '<div class="cma-dictee"><p class="mb-1"><i class="bi bi-mic" aria-hidden="true"></i> <strong>Vous pouvez aussi dicter votre demande</strong> au lieu de l’écrire : cliquez dans le cadre, activez la dictée de votre appareil, puis parlez. Le passage en bleu (entre crochets) est remplacé dès que vous commencez à dicter.</p>' +
    '<details class="bloc-depli" id="cmaDicteeAide"' + (systeme ? ' open' : '') + '><summary><i class="bi bi-question-circle" aria-hidden="true"></i>&nbsp;<span class="preparer-titre">Comment activer la dictée sur mon appareil ?</span></summary>' +
    '<div class="bloc-depli-corps"><ul class="cma-dictee-liste">' + lignes + '</ul><p class="small text-muted mb-0">' + CMA_DICTEE_REMARQUE + '</p></div></details>' +
    '<p class="small mb-0 mt-2"><i class="bi bi-info-circle" aria-hidden="true"></i> Vous n’êtes pas obligé de garder cette phrase : vous pouvez vous en inspirer, ou demander à votre assistant les consignes qui vous semblent nécessaires.</p></div>';
}
// Bloc commun « demander à l'assistant, puis importer » (CV et lettre, consignes 654 à 658). DEUX choix à l'ouverture (consigne 658) : « Importer tout de suite » (coché d'office, pour la personne
// avertie qui sait quoi demander : directement le bouton) ou « Me guider pas à pas » (trois étapes numérotées, phrase à envoyer MODIFIABLE, écrite ou dictée). Le choix (e.guidage) est gardé
// pendant la séance, commun au CV et à la lettre. Le bouton lit la réponse copiée et la met en place d'un seul clic ; le collage à la main est le secours (s'ouvre et se ferme, rangé à droite).
var _cmaDemandes = {};
function _cmaHtmlLigneImport(ids, libelleColler) {
  return '<div class="cma-ligne-import mt-2"><button type="button" class="btn btn-primary btn-lg" id="' + ids.coller + '"><i class="bi bi-box-arrow-in-down" aria-hidden="true"></i> ' + libelleColler + '</button>' +
    '<div class="cma-colonne-main"><button type="button" class="btn btn-outline-secondary btn-sm cma-btn-coller-main" id="' + ids.main + '" aria-expanded="false" aria-controls="' + ids.blocMain + '"><i class="bi bi-clipboard-plus" aria-hidden="true"></i> <span>Coller à la main</span></button>' +
    '<p class="small text-muted mt-1 mb-0">Si « ' + libelleColler + ' » n’a pas fonctionné, vous pouvez coller la réponse à la main.</p></div></div>' +
    '<p class="small mt-2 mb-2" id="' + ids.message + '" role="status" aria-live="polite" hidden></p>' +
    '<div id="' + ids.blocMain + '" class="mt-2" hidden><label for="' + ids.zone + '" class="visually-hidden">Réponse de l’assistant à coller</label>' +
    '<textarea id="' + ids.zone + '" class="form-control" rows="3" placeholder="Collez ici la réponse de votre assistant : le bouton « Lire cette réponse » apparaît dès que du texte est collé"></textarea>' +
    '<div class="mt-2"><button type="button" class="btn btn-primary btn-sm" id="' + ids.lire + '" hidden>Lire cette réponse</button></div></div>';
}
function _cmaCorpsDemande(ids, e, s) {
  var direct = e.guidage !== 'pas';
  var nom = ids.coller + 'Choix';
  var choix = '<p class="mb-1"><strong>Comment voulez-vous faire ?</strong></p>' +
    '<div class="cma-choix-import" role="radiogroup" aria-label="Comment voulez-vous importer ?">' +
    '<label class="' + (direct ? 'coche' : '') + '"><input type="radio" name="' + nom + '" value="direct"' + (direct ? ' checked' : '') + '> <strong>Importer tout de suite</strong><span class="cma-choix-sous">Je sais quoi demander à mon assistant : je colle simplement sa réponse.</span></label>' +
    '<label class="' + (!direct ? 'coche' : '') + '"><input type="radio" name="' + nom + '" value="pas"' + (!direct ? ' checked' : '') + '> <strong>Me guider pas à pas</strong><span class="cma-choix-sous">Je veux savoir comment faire : trois étapes expliquées, avec la phrase à envoyer.</span></label></div>';
  if (direct) {
    return choix + '<p class="mb-1">Vous avez déjà la réponse de votre assistant ? <strong>Copiez-la (le bloc de code), puis cliquez sur le bouton ci-dessous :</strong> il la lit et la met en place, d’un seul clic.</p>' +
      '<p class="small text-muted mb-0">Vous ne savez plus quoi lui demander ? Choisissez « Me guider pas à pas ».</p>' + (s.aide || '') + _cmaHtmlLigneImport(ids, s.libelle);
  }
  return choix + '<ol class="cma-etapes-import">' +
    '<li>' + s.etape1 + '</li>' +
    '<li>Envoyez-lui cette phrase. <strong>Vous pouvez la modifier directement dans le cadre ci-dessous</strong>, en l’écrivant ou en la dictant : remplacez ce qui est entre crochets par ce que vous voulez, ou inspirez-vous-en pour écrire votre propre message.' +
    '<textarea id="' + ids.phrase + '" class="form-control cma-phrase-envoyer" rows="6" aria-label="Phrase à envoyer à votre assistant (vous pouvez la modifier)">' + _cmaEchap(s.phrase) + '</textarea>' +
    '<div class="d-flex justify-content-between align-items-center gap-2 flex-wrap mt-2"><button type="button" class="btn btn-outline-secondary btn-sm" id="' + ids.remettre + '"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Remettre la phrase d’origine</button>' +
    '<button type="button" class="btn btn-outline-secondary btn-sm" id="' + ids.copier + '"><i class="bi bi-clipboard" aria-hidden="true"></i> Copier cette phrase</button></div>' +
    _cmaHtmlDictee() + '</li>' +
    '<li><strong>Quand il a répondu, copiez sa réponse (le bloc de code), puis cliquez sur le bouton ci-dessous :</strong> il lit la réponse et la met en place, d’un seul clic.' + (s.aide || '') + _cmaHtmlLigneImport(ids, s.libelle) + '</li></ol>';
}
function _cmaHtmlDemandeAssistant(ids, e, etape1, phrase, libelleColler, aideBouton) {
  var s = { ids: ids, etape1: etape1, phrase: phrase, libelle: libelleColler, aide: aideBouton };
  _cmaDemandes[ids.coller] = s;
  return '<div id="' + ids.coller + 'Corps">' + _cmaCorpsDemande(ids, e, s) + '</div>';
}
// Câblage commun : lireTexte(texte) lit ET range la réponse, et dit si elle était lisible. Le bouton principal lit le presse-papiers ; en cas de refus ou de texte illisible, le cadre de collage à la main s'ouvre.
function _cmaBrancherDemandeAssistant(ids, e, phraseOrigine, lireTexte, dire) {
  var corps = document.getElementById(ids.coller + 'Corps');
  var monter = function () {
  var bloc = document.getElementById(ids.blocMain), zone = document.getElementById(ids.zone), main = document.getElementById(ids.main), lire = document.getElementById(ids.lire);
  var phraseZone = document.getElementById(ids.phrase);
  var libelleMain = function (ouvert) { var s = main && main.querySelector('span'); if (s) { s.textContent = ouvert ? 'Fermer le collage à la main' : 'Coller à la main'; } if (main) { main.setAttribute('aria-expanded', ouvert ? 'true' : 'false'); } };
  var majLire = function () { if (lire && zone) { lire.hidden = !zone.value.trim(); } };
  var ouvrirMain = function (texte) { if (bloc) { bloc.hidden = false; } if (zone && texte) { zone.value = texte; } libelleMain(true); majLire(); if (zone) { zone.focus(); } };
  var fermerMain = function () { if (bloc) { bloc.hidden = true; } libelleMain(false); };
  if (zone) { zone.addEventListener('input', majLire); }
  // La phrase se modifie sur place ; au premier clic, le passage à compléter (entre crochets) est sélectionné : il suffit d'écrire pour le remplacer.
  var premiereFois = true;
  var selectionnerCrochets = function () {
    var a = phraseZone.value.indexOf('['), b = phraseZone.value.indexOf(']');
    if (a >= 0 && b > a) { phraseZone.setSelectionRange(a, b + 1); }
  };
  if (phraseZone) {
    phraseZone.addEventListener('focus', function () { if (premiereFois) { premiereFois = false; setTimeout(selectionnerCrochets, 0); } });
    var remettre = document.getElementById(ids.remettre);
    if (remettre) { remettre.addEventListener('click', function () { phraseZone.value = phraseOrigine(); premiereFois = true; dire('La phrase d’origine est revenue.'); }); }
  }
  var copier = document.getElementById(ids.copier);
  if (copier && typeof copierTexteVersPressePapier === 'function') {
    copier.addEventListener('click', function () {
      var texte = phraseZone ? phraseZone.value : phraseOrigine();
      copierTexteVersPressePapier(texte, copier);
      if (/\[[^\]]*\]/.test(texte)) { dire('Phrase copiée, mais il reste un passage entre crochets : remplacez-le par ce que vous voulez changer avant de l’envoyer.', true); }
      else { dire('Phrase copiée. Retournez dans la même conversation avec votre assistant, collez-la, puis envoyez.'); }
    });
  }
  var coller = document.getElementById(ids.coller);
  if (coller) {
    coller.addEventListener('click', function () {
      var promesse;
      try { promesse = (navigator.clipboard && navigator.clipboard.readText) ? Promise.resolve(navigator.clipboard.readText()) : Promise.reject(new Error('presse-papiers indisponible')); } catch (err) { promesse = Promise.reject(err); }
      promesse.then(function (texte) {
        if (!String(texte || '').trim()) { dire('Le presse-papiers est vide : copiez d’abord la réponse de votre assistant, puis cliquez de nouveau.', true); return; }
        if (!lireTexte(String(texte))) { ouvrirMain(String(texte)); }
      }).catch(function () {
        ouvrirMain('');
        dire('Votre navigateur n’a pas autorisé le collage automatique : collez la réponse à la main dans le cadre ci-dessous.', true);
      });
    });
  }
  if (main) { main.addEventListener('click', function () { if (bloc && bloc.hidden) { ouvrirMain(''); } else { fermerMain(); } }); }
  if (lire) { lire.addEventListener('click', function () { if (zone && !zone.value.trim()) { return; } lireTexte(zone ? zone.value : ''); }); }
  // Les deux choix : le contenu est refait, le choix est gardé pour la séance (CV et lettre).
  Array.prototype.forEach.call(document.querySelectorAll('input[name="' + ids.coller + 'Choix"]'), function (r) {
    r.addEventListener('change', function () {
      e.guidage = r.value;
      var s = _cmaDemandes[ids.coller];
      if (corps && s) { corps.innerHTML = _cmaCorpsDemande(s.ids, e, s); monter(); }
      if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_choix_import', { choix: r.value }); }
    });
  });
  };
  monter();
}

// « Changer ma lettre » : petites corrections à la main, ou retour à l'assistant pour obtenir seulement la lettre, importée ici (consignes 653 à 655).
function _cmaHtmlCorrigerLettre(e, max) {
  var fait = !!e.lettreReimportFait;
  return '<div class="cv-section" id="cmaCorrigerLettre"><h3 class="cma-panneau-titre">&#9998;&#65039; Changer ma lettre</h3>' +
    '<p class="mb-2"><strong>Une petite correction ?</strong> Modifiez le texte directement dans la case plus bas : le compteur de caractères suit.</p>' +
    '<p class="mb-2"><strong>Une tournure qui ne vous plaît pas, un aspect sur lequel vous voulez insister ?</strong> Retournez voir votre assistant, dites-lui clairement ce que vous voulez changer et demandez-lui <strong>seulement la lettre de motivation</strong>. Vous avez ensuite deux possibilités : importer sa réponse ici, et vous verrez la nouvelle lettre dans la case plus bas ; ou la prendre directement chez votre assistant et l’emporter là où vous en avez besoin.</p>' +
    '<p class="mb-2">Votre CV ne bouge pas : seule la lettre est changée.</p>' +
    '<details class="bloc-depli" id="cmaReimportLettre"' + (e.lettrePrecedente || fait ? ' open' : '') + '><summary><i class="bi bi-lightning-charge" aria-hidden="true"></i>&nbsp;<span class="preparer-titre">Importer une autre lettre</span>' +
    '<span class="pilule-etat ' + (fait ? 'pe-ok' : 'pe-info') + '">' + (fait ? 'Nouvelle lettre appliquée' : 'À votre convenance') + '</span></summary>' +
    '<div class="bloc-depli-corps">' + _cmaHtmlDemandeAssistant({ phrase: 'cmaPhraseLettre', remettre: 'btnCmaRemettreLettre', copier: 'btnCmaCopierPhraseLettre', coller: 'btnCmaCollerLettre', message: 'cmaMessageLettre', main: 'btnCmaMainLettre', blocMain: 'cmaMainLettre', zone: 'cmaZoneLettre', lire: 'btnCmaLireLettre' }, e,
      _cmaEtapeRetourAssistant(e, 'il garde ainsi en mémoire votre CV, votre lettre et l’offre.'), cmaPhraseLettre(max), 'Importer la nouvelle lettre') +
    (e.lettrePrecedente ? '<div class="depot-info mt-2"><p class="mb-2">La nouvelle lettre est en place, dans la case plus bas.</p><button type="button" class="btn btn-outline-secondary btn-sm" id="btnCmaAnnulerLettre"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Revenir à la lettre d’avant</button></div>' : '') +
    '</div></details></div>';
}

function cmaHtmlPageLettre() {
  var e = _cmaAssurerEtat();
  if (!cmaLettreRecue() && cmaOngletLettreNonDemandee(e)) { return cmaHtmlLettreNonDemandee(); }
  var max = _cmaPlafondActuel();
  var texte = _texteLettreACollerActuel();
  var avecOffre = _cmaOffrePresente(e);
  var maxTxt = formaterNombreLettre(max);
  return _cmaHtmlCorrigerLettre(e, max) + (avecOffre ? '' : _cmaHtmlChoixDestinataire(e)) +
    '<div class="cma-carte-lettre" id="cmaPageLettre"><h3 class="cma-panneau-titre">&#128203; Votre lettre de motivation : texte à coller dans le formulaire</h3>' +
    '<p class="cma-rappel-max" id="cmaRappelMax"><i class="bi bi-rulers" aria-hidden="true"></i> <strong>Vous avez choisi : ' + maxTxt + ' caractères au plus</strong>, espaces compris. La barre ci-dessous compte les caractères de votre texte sur ces ' + maxTxt + '.</p>' +
    (avecOffre ? '<p class="small text-muted mb-2">L’assistant a lu dans votre offre à qui la lettre s’adresse et l’a écrit en première ligne.</p>' : '') +
    '<p class="small text-muted mb-2">Seulement la lettre, de la première ligne à la formule de politesse : sans adresses ni date, que le formulaire ne demande pas. Vous pouvez la corriger ici, le compteur suit.</p>' +
    _htmlCompteurLettre(texte, max) +
    '<textarea id="texteLettreColler" class="form-control" rows="16" aria-label="Texte de la lettre à coller" style="line-height:1.5;">' + _cmaEchap(texte) + '</textarea>' +
    '<div class="d-flex flex-wrap gap-2 align-items-center mt-2"><button type="button" class="btn btn-primary btn-lg" id="btnCopierTexteColler">&#128203; Copier le texte</button></div>' +
    '<p class="small mt-2 mb-0" id="messageCopieColler" role="status" style="font-weight:600;"></p></div>';
}
function cmaBrancherPageLettre() {
  var e = _cmaAssurerEtat();
  var btnRecommencer = document.getElementById('btnCmaRecommencerLettre');
  if (btnRecommencer) { btnRecommencer.addEventListener('click', _cmaRecommencerAvecLettre); return; }
  var zone = document.getElementById('texteLettreColler');
  if (!zone) { return; }
  var max = _cmaPlafondActuel();
  var objet = function () { return (normaliserDonneesLettre(dossier) || {}).objet || ''; };
  var majCompteur = function () { var c = document.getElementById('compteurLettreColler'); if (c) { c.outerHTML = _htmlCompteurLettre(zone.value, max); } };
  zone.addEventListener('input', function () { enregistrerTexteLettreModifie(objet(), zone.value); majCompteur(); });
  var btn = document.getElementById('btnCopierTexteColler');
  if (btn) {
    btn.addEventListener('click', function () {
      copierTexteVersPressePapier(zone.value, btn);
      marquerDocumentEnregistre('lettre');
      trackEvenement('lettre_telecharge', { format: 'texte-colle' });
      var msg = document.getElementById('messageCopieColler');
      if (msg) { msg.style.color = 'var(--success-strong)'; msg.textContent = '✓ Le texte de la lettre est copié (' + formaterNombreLettre(zone.value.length) + ' caractères) : collez-le dans le formulaire avec Ctrl + V.'; }
    });
  }
  // Sans offre : la ligne « À l'attention de » est posée tout en haut du texte, ou retirée.
  var poser = function () { zone.value = cmaTexteAvecAttention(zone.value, cmaLigneAttention(e.choixDest, e.nomDest)); enregistrerTexteLettreModifie(objet(), zone.value); majCompteur(); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-dest]'), function (b) {
    b.addEventListener('click', function () {
      e.choixDest = b.getAttribute('data-cma-dest');
      poser();
      var y = window.scrollY; pageResultats(); window.scrollTo(0, y);
    });
  });
  var nom = document.getElementById('cmaNomDest');
  if (nom) { nom.addEventListener('input', function () { e.nomDest = nom.value; poser(); }); }
  // Import d'une réponse qui ne concerne que la lettre : lue directement depuis le presse-papiers, la lettre est mise en place tout de suite (on peut revenir à la précédente).
  var dire = function (t, erreur) { var msg = document.getElementById('cmaMessageLettre'); if (!msg) { return; } msg.hidden = !t; msg.textContent = t || ''; msg.style.color = erreur ? 'var(--danger)' : ''; };
  var lireLettre = function (texteColle) {
    var objetJson = (typeof extraireBlocJSONDepuisTexte === 'function') ? extraireBlocJSONDepuisTexte(texteColle) : null;
    var lettre = cmaLettreSeuleDepuisObjet(objetJson);
    if (!lettre) {
      dire('Je n’ai pas pu lire une lettre dans cette réponse. Vérifiez que vous avez copié tout le bloc de code. Vous pouvez demander à votre assistant : « Redonne-moi uniquement le bloc de code de la lettre, avec « objet » et « texte ». »', true);
      if (typeof trackEvenement === 'function') { trackEvenement('erreur_import', { document: 'lettre', contexte: 'cma-lettre' }); }
      return false;
    }
    var avant = (dossier.ia && dossier.ia.lettre && dossier.ia.lettre.lettre) || {};
    e.lettrePrecedente = { objet: avant.objet || '', texte: avant.texte || '' };
    var texteNouveau = lettre.texte;
    if (!_cmaOffrePresente(e)) { texteNouveau = cmaTexteAvecAttention(texteNouveau, cmaLigneAttention(e.choixDest, e.nomDest)); }
    _cmaRangerLettre({ objet: lettre.objet, texte: texteNouveau });
    e.lettreReimportFait = true;
    if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_lettre_reimport', {}); }
    var y = window.scrollY; pageResultats(); window.scrollTo(0, y);
    return true;
  };
  _cmaBrancherDemandeAssistant({ phrase: 'cmaPhraseLettre', remettre: 'btnCmaRemettreLettre', copier: 'btnCmaCopierPhraseLettre', coller: 'btnCmaCollerLettre', main: 'btnCmaMainLettre', blocMain: 'cmaMainLettre', zone: 'cmaZoneLettre', lire: 'btnCmaLireLettre' }, e, function () { return cmaPhraseLettre(max); }, lireLettre, dire);
  var annuler = document.getElementById('btnCmaAnnulerLettre');
  if (annuler) {
    annuler.addEventListener('click', function () {
      var avant = e.lettrePrecedente; if (!avant) { return; }
      _cmaRangerLettre(avant); e.lettrePrecedente = null; e.lettreReimportFait = false;
      var y = window.scrollY; pageResultats(); window.scrollTo(0, y);
    });
  }
}

// Une lettre écrite par l'assistant avec le CV est-elle présente (onglet « Voir ma lettre ») ?
function cmaLettreRecue() { return !!(typeof dossier !== 'undefined' && dossier && dossier._cmaLettreRecue && typeof lettreDejaImportee === 'function' && lettreDejaImportee('lettre')); }

/* ---------- « Vos informations » (filet de secours, bouton « Corriger à la main ») : barre du bas ---------- */
function cmaBarreEtapesInfos() { return ''; }
// Sans aucune modification de la personne, rien n'est à vérifier : « Revenir aux modèles de CV » est toujours possible (consigne 653). Une fois quelque chose modifié,
// le bouton devient « Valider mes corrections » et reste bloqué tant que les informations ne sont pas valables.
function _cmaEmpreinteDossier() {
  try {
    var copie = {};
    Object.keys(dossier).forEach(function (k) { if (k.charAt(0) !== '_' && k !== 'ia' && k !== 'documentsEnregistres' && k !== 'dernierDocumentPrepare') { copie[k] = dossier[k]; } });
    return JSON.stringify(copie);
  } catch (err) { return ''; }
}
function cmaInfosModifiees() { var e = _cmaAssurerEtat(); return !e.empreinteInfos || _cmaEmpreinteDossier() !== e.empreinteInfos; }
var CMA_LIBELLE_RETOUR_INFOS = 'Revenir aux modèles de CV &#8594;';
var CMA_LIBELLE_VALIDER_INFOS = 'Valider mes corrections &#8594;';
function cmaBarreDepuisInfos(raisons) {
  var r = raisons || [];
  var modifie = cmaInfosModifiees();
  var bloque = modifie && r.length > 0;
  return barreNavigation('cv-mon-assistant', 'resultats', modifie ? CMA_LIBELLE_VALIDER_INFOS : CMA_LIBELLE_RETOUR_INFOS, {
    libelleExact: true,
    onclickPrecedent: 'cmaVersLesModeles()',
    onclickSuivant: 'cmaVersLesModeles()',
    suivantDesactive: bloque,
    suivantDesactiveMessage: (bloque && typeof phraseBlocageLettreCo === 'function') ? phraseBlocageLettreCo(r) : ''
  });
}
// Le bouton du bas suit les corrections en direct (certaines ne redessinent pas la page).
function cmaBrancherInfos() {
  var bouton = document.getElementById('btnSuivantNavigation');
  var grille = document.querySelector('.grille-mon-projet');
  if (!bouton || !grille) { return; }
  var maj = function () {
    var modifie = cmaInfosModifiees();
    var raisons = raisonsBlocageVosInformations();
    var bloque = modifie && raisons.length > 0;
    bouton.disabled = bloque;
    bouton.innerHTML = modifie ? CMA_LIBELLE_VALIDER_INFOS : CMA_LIBELLE_RETOUR_INFOS;
    var phrase = bloque && typeof phraseBlocageLettreCo === 'function' ? phraseBlocageLettreCo(raisons) : '';
    if (phrase) { bouton.setAttribute('title', phrase); } else { bouton.removeAttribute('title'); }
    if (typeof definirRaisonSuivantBarre === 'function') { definirRaisonSuivantBarre(bouton, phrase); }
  };
  ['input', 'change', 'click'].forEach(function (nom) { grille.addEventListener(nom, function () { setTimeout(maj, 0); }); });
}

/* ---------- « Vos documents » : le bloc propre au chemin (appelé par pageResultats, js/app.js) ---------- */
// Dit que le module travaille la forme, permet de réimporter un nouveau JSON (remplacer ou ajouter), et propose « Corriger à la main ».
// Les deux onglets « Voir mon CV » / « Voir ma lettre » (seulement si l'assistant a écrit une lettre avec le CV) : le même bloc reste en haut, la page dessous change de document.
function _cmaHtmlOnglets(docActif) {
  if (!cmaLettreRecue() && !cmaOngletLettreNonDemandee(_cmaAssurerEtat())) { return ''; }
  var on = function (doc, icone, texte) { return '<button type="button" class="cma-onglet" role="tab" data-cma-onglet="' + doc + '" aria-selected="' + (docActif === doc) + '"><i class="bi ' + icone + '" aria-hidden="true"></i> ' + texte + '</button>'; };
  // Chaque page dit où cliquer pour aller à l'autre (consigne 652).
  var renvoi = docActif === 'lettre'
    ? 'Vous êtes sur votre <strong>lettre</strong>. Pour revenir au CV, cliquez sur l’onglet <strong>« Voir mon CV »</strong>.'
    : 'Vous êtes sur votre <strong>CV</strong>. Pour voir et récupérer votre lettre de motivation, cliquez sur l’onglet <strong>« Voir ma lettre »</strong>.';
  return '<div class="cma-onglets" role="tablist" aria-label="Vos documents">' + on('cv', 'bi-file-earmark-person', 'Voir mon CV') + on('lettre', 'bi-envelope-paper', 'Voir ma lettre') + '</div>' +
    '<p class="cma-onglets-renvoi"><i class="bi bi-arrow-up-circle" aria-hidden="true"></i> ' + renvoi + ' Relisez les deux avant de terminer : le CV et la lettre racontent la même histoire.</p>';
}
/* ---------- Les coordonnées de la personne, en résumé (consigne 659) ---------- */
// Les six informations qui seront sur le CV, rien d'autre, lisibles d'un coup d'œil : une ligne par information, avec un objet (pas un visage), le libellé en clair et la valeur en gras.
// Tout est là : la personne n'a rien à faire. Il manque quelque chose : « à compléter » en orange et un bouton qui ouvre le grand rectangle (js/app.js, pageResultats), où elle corrige puis enregistre.
// Après l'enregistrement, le résumé REMPLACE le rectangle et reste en place (décision de Denis) : la personne voit ce qu'elle vient de corriger.
function cmaHtmlResumeCoordonnees() {
  var id = (typeof dossier !== 'undefined' && dossier && dossier.identite) || {};
  var tel = (typeof formaterTelephone === 'function') ? formaterTelephone(id.telephone) : (id.telephone || '');
  var lignes = [
    ['bi-person-vcard', 'Prénom', id.prenom], ['bi-person-vcard', 'Nom', id.nom], ['bi-telephone', 'Téléphone', tel],
    ['bi-envelope', 'E-mail', id.email], ['bi-geo-alt', 'Code postal', id.codePostal], ['bi-geo-alt', 'Ville', id.ville]
  ];
  var tout = lignes.every(function (l) { return !!l[2]; });
  var enregistre = !!dossier.identiteEnregistree;
  var titre = enregistre ? '&#10003; Vos coordonnées sont enregistrées'
    : (tout ? '&#10003; Voici vos coordonnées, telles qu’elles apparaîtront sur le CV' : '&#9888;&#65039; Il manque une information sur vos coordonnées');
  var rangees = lignes.map(function (l) {
    return '<li class="cma-coord-ligne"><i class="bi ' + l[0] + '" aria-hidden="true"></i><span class="cma-coord-lib">' + l[1] + '</span>' +
      (l[2] ? '<strong class="cma-coord-val">' + _cmaEchap(l[2]) + '</strong>' : '<strong class="cma-coord-val cma-coord-vide">à compléter</strong>') + '</li>';
  }).join('');
  return '<div class="cma-coord' + (tout ? '' : ' cma-coord--manque') + '" id="cmaCoordonnees"><h2 class="cma-coord-titre">' + titre + '</h2>' +
    '<ul class="cma-coord-liste">' + rangees + '</ul>' +
    '<div class="cma-coord-actions">' + (enregistre ? '' : (tout ? '<span>Elles sont justes ? <strong>Vous n’avez rien à faire.</strong> Sinon :</span>' : '<span>Complétez-les pour qu’elles apparaissent sur le CV :</span>')) +
    '<button type="button" class="btn ' + (tout ? 'btn-outline-secondary' : 'btn-primary') + '" id="btnCmaModifierCoordonnees">' + (tout ? '<i class="bi bi-pencil" aria-hidden="true"></i> Modifier' : '&#8594; Compléter mes coordonnées') + '</button></div></div>';
}

function cmaHtmlVosDocuments(docActif) {
  var e = _cmaAssurerEtat();
  var fait = !!e.reimportFait;
  var onglets = _cmaHtmlOnglets(docActif || 'cv');
  if (docActif === 'lettre') { return '<div class="cv-section" id="cmaVosDocuments">' + onglets + '</div>'; }
  var aideRemplacer = '<p class="small text-muted mt-1 mb-0">Votre CV prend exactement le contenu de la réponse. Si le résultat ne vous convient pas, un bouton « Revenir à la version d’avant » apparaît juste après.</p>';
  return '<div class="cv-section" id="cmaVosDocuments">' + onglets +
    '<p class="mb-2"><strong>Cette partie travaille la forme, pas le fond.</strong> Pour une correction plus profonde (des compétences, du contenu, un manque à combler), retournez voir votre assistant : dites-lui clairement ce que vous voulez qu’il vous apporte de plus, demandez-lui la réponse complète au format de l’application, puis importez-la ici. Pour une petite correction (une coquille, un chiffre), utilisez « Corriger à la main ».</p>' +
    (cmaLettreRecue() ? '<p class="mb-2"><i class="bi bi-envelope-paper" aria-hidden="true"></i> <strong>Votre lettre vous plaît ?</strong> Demandez à votre assistant de la garder telle qu’elle a été écrite et de ne vous donner que les corrections du CV. Votre lettre ne sera pas touchée. La phrase proposée ci-dessous le dit déjà pour vous.</p>' : '') +
    '<details class="bloc-depli" id="cmaReimport"' + (e.cvPrecedent || fait ? ' open' : '') + '><summary><i class="bi bi-lightning-charge" aria-hidden="true"></i>&nbsp;<span class="preparer-titre">Importer une autre réponse de l’assistant</span>' +
    '<span class="pilule-etat ' + (fait ? 'pe-ok' : 'pe-info') + '" id="cmaPiluleReimport">' + (fait ? 'Nouvelle version appliquée' : 'À votre convenance') + '</span></summary>' +
    '<div class="bloc-depli-corps">' + _cmaHtmlDemandeAssistant({ phrase: 'cmaPhraseCv', remettre: 'btnCmaRemettreCv', copier: 'btnCmaCopierPhrase', coller: 'btnCmaCollerReimport', message: 'cmaMessageReimport', main: 'btnCmaMainReimport', blocMain: 'cmaMainReimport', zone: 'cmaZoneReimport', lire: 'btnCmaLireReimport' }, e,
      _cmaEtapeRetourAssistant(e, 'il garde ainsi en mémoire tout ce que vous lui avez déjà donné.'), cmaPhraseReimport(cmaLettreRecue()), 'Importer la nouvelle réponse', aideRemplacer) +
    (e.cvPrecedent ? '<div class="depot-info mt-2"><p class="mb-2">La nouvelle version est en place' + (e.cvResume ? ' : ' + _cmaEchap(e.cvResume) : '') + '.</p><button type="button" class="btn btn-outline-secondary btn-sm" id="btnCmaAnnulerCv"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Revenir à la version d’avant</button></div>' : '') +
    '</div></details>' +
    '<div class="cma-corriger-main"><button type="button" class="btn cma-btn-corriger" id="btnCmaCorrigerMain"><i class="bi bi-pencil-square" aria-hidden="true"></i> Corriger à la main</button> ' +
    '<span class="preparer-detail">Pour une coquille ou un chiffre : vous modifiez la ligne vous-même, puis vous revenez ici. Rien n’est perdu si vous changez d’avis : le bouton du bas vous ramène aux modèles.</span></div></div>';
}

function cmaBrancherVosDocuments() {
  var e = _cmaAssurerEtat();
  Array.prototype.forEach.call(document.querySelectorAll('[data-cma-onglet]'), function (b) {
    b.addEventListener('click', function () {
      var doc = b.getAttribute('data-cma-onglet');
      if (doc === (dossier.dernierDocumentPrepare || 'cv')) { return; }
      dossier.dernierDocumentPrepare = doc;
      if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_onglet', { onglet: doc }); }
      pageResultats();
      window.scrollTo(0, 0);
    });
  });
  function dire(t, erreur) { var msg = document.getElementById('cmaMessageReimport'); if (!msg) { return; } msg.hidden = !t; msg.textContent = t || ''; msg.style.color = erreur ? 'var(--danger)' : ''; }
  var modifierCoord = document.getElementById('btnCmaModifierCoordonnees');
  if (modifierCoord) {
    modifierCoord.addEventListener('click', function () {
      _coordonneesRectangleOuvert = true; dossier.identiteEnregistree = false;
      var y = window.scrollY; pageResultats(); window.scrollTo(0, y);
    });
  }
  var main = document.getElementById('btnCmaCorrigerMain');
  if (main) { main.addEventListener('click', function () { e.empreinteInfos = _cmaEmpreinteDossier(); naviguerVers('projet'); }); }
  var lireCv = function (texteColle) {
    var r = analyserReponseImport(texteColle, SPECIFICATION_IMPORT);
    if (!r.succes) {
      dire('Je n’ai pas pu lire cette réponse. Vérifiez que vous avez copié tout le bloc de code. Vous pouvez demander à votre assistant : « Redonne-moi uniquement le bloc de code. »', true);
      if (typeof trackEvenement === 'function') { trackEvenement('erreur_import', { document: 'cv', contexte: 'cma-reimport' }); }
      return false;
    }
    try { e.cvPrecedent = JSON.stringify(dossier); } catch (err) { e.cvPrecedent = ''; }
    _cmaAppliquer(r.valeurs);
    e.cvResume = cmaResumeLecture(r.valeurs); e.reimportFait = true;
    if (typeof trackEvenement === 'function') { trackEvenement('reprendre_mon_assistant_reimport', { mode: 'remplacer' }); }
    var scrollY = window.scrollY;
    pageResultats();
    window.scrollTo(0, scrollY);
    return true;
  };
  _cmaBrancherDemandeAssistant({ phrase: 'cmaPhraseCv', remettre: 'btnCmaRemettreCv', copier: 'btnCmaCopierPhrase', coller: 'btnCmaCollerReimport', main: 'btnCmaMainReimport', blocMain: 'cmaMainReimport', zone: 'cmaZoneReimport', lire: 'btnCmaLireReimport' }, e, function () { return cmaPhraseReimport(cmaLettreRecue()); }, lireCv, dire);
  var annulerCv = document.getElementById('btnCmaAnnulerCv');
  if (annulerCv) {
    annulerCv.addEventListener('click', function () {
      if (!e.cvPrecedent) { return; }
      try {
        var avant = JSON.parse(e.cvPrecedent);
        Object.keys(dossier).forEach(function (k) { delete dossier[k]; });
        Object.keys(avant).forEach(function (k) { dossier[k] = avant[k]; });
      } catch (err) { dire('Je n’ai pas pu revenir à la version d’avant.', true); return; }
      e.cvPrecedent = ''; e.cvResume = ''; e.reimportFait = '';
      var scrollY = window.scrollY;
      pageResultats();
      window.scrollTo(0, scrollY);
    });
  }
}
