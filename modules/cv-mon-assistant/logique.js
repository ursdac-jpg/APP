/* ============================================================
   Entrée à part de « Mes documents » : « Candidature express » (ancien nom « Directement aux modèles de CV » ; consigne 639, refonte minimale du 01/12/2026, consigne 650). LOGIQUE PURE (testée par `npm test`).
   Cahier : docs/TACHES_VALIDEES.md (section « Chemin mon JSON et fusion de plusieurs CV »).

   Principe : le chemin le plus court vers les modèles de CV, pour des personnes autonomes. On donne son CV (déposé en fichier ou en texte collé, avec l'aide au masquage ; un ou plusieurs),
   ou on apporte directement son JSON. Un seul aller-retour avec l'assistant (consigne prompts/extraction-cv.md, jamais modifiée ; pour plusieurs CV, le préambule
   prompts/extraction-cv-preambule.md placé avant, qui sert pour un ou plusieurs CV, des lettres et une offre). Puis on arrive DIRECTEMENT sur « Vos documents » : aucune saisie ni relecture par rubrique. Le module ne travaille que sur la
   forme, jamais sur le fond.
   Ce fichier ne lit ni le DOM ni « dossier » : il reçoit l'état et rend du texte ou des décisions.
   ============================================================ */

var CMA_OUVERT = true;
// Au plus six documents à empiler (CV et lettres ; au-delà, la consigne devient trop longue pour un assistant en ligne).
var CMA_NB_DOCS_MAX = 6;

var CMA_FACONS = [
  { id: 'depot', icone: 'bi-shield-check', titre: 'Je dépose mes documents',
    phrase: 'L’application s’occupe de tout : elle prépare le message et ouvre l’assistant en ligne pour vous.',
    points: [
      'Vous déposez votre CV (un fichier ou un texte copié) et l’offre d’emploi visée, qui sont indispensables, puis, si vous en avez, vos lettres de recommandation ou de motivation.',
      'L’application vous aide à masquer vos coordonnées avant l’envoi.',
      'Vous n’avez qu’à coller (Ctrl + V) dans l’assistant, à envoyer, puis à revenir coller sa réponse ici.'
    ] },
  { id: 'json', icone: 'bi-chat-left-text', titre: 'Je fais la demande moi-même',
    phrase: 'Vous gardez la main : l’application vous donne seulement la consigne à copier.',
    points: [
      'Vous collez la consigne dans l’assistant en ligne que vous utilisez déjà, avec vos documents (CV, lettres, offre d’emploi).',
      'Rien n’est déposé ici : c’est vous qui décidez de ce que vous envoyez.',
      'Vous revenez ensuite coller la réponse de l’assistant ici.'
    ] }
];

// Les documents qu'on peut empiler dans le dépôt : le CV, puis des lettres. Elles complètent le CV, elles ne s'y ajoutent pas telles quelles.
var CMA_TYPES_DOC = {
  'cv': { titre: 'CV', repere: 'CV' },
  'lettre-motivation': { titre: 'Lettre de motivation', repere: 'LETTRE DE MOTIVATION' },
  'lettre-recommandation': { titre: 'Lettre de recommandation', repere: 'LETTRE DE RECOMMANDATION' }
};
function cmaTypeDoc(d) { return (d && CMA_TYPES_DOC[d.type]) ? d.type : 'cv'; }

// Repères des documents dans le message copié pour l'assistant (la consigne prompts/extraction-cv-preambule.md les connaît).
var CMA_REPERE_OFFRE = "=== OFFRE D'EMPLOI ===";

function cmaFacon(id) {
  for (var i = 0; i < CMA_FACONS.length; i++) { if (CMA_FACONS[i].id === id) { return CMA_FACONS[i]; } }
  return null;
}

function _cmaPropre(t) { return String(t === undefined || t === null ? '' : t).trim(); }

// Les textes d'un type de document réellement donnés : déposés (fichier ou texte collé) ET relus, jamais un texte vide. Rien pour « Je fais la demande moi-même ».
function _cmaDocsRelus(e, type) {
  if (e.facon !== 'depot') { return []; }
  return (e.docs || []).filter(function (d) { return d && d.relu && _cmaPropre(d.texte) && cmaTypeDoc(d) === type; }).map(function (d) { return _cmaPropre(d.texte); });
}
function cmaCvDonnes(etat) { return _cmaDocsRelus(etat || {}, 'cv'); }
function cmaLettresDonnees(etat) {
  var e = etat || {};
  var liste = [];
  ['lettre-motivation', 'lettre-recommandation'].forEach(function (type) {
    _cmaDocsRelus(e, type).forEach(function (t) { liste.push({ type: type, texte: t }); });
  });
  return liste;
}

// Les trois sortes de documents du dépôt, dans l'ordre des rectangles : nom au singulier et au pluriel, texte d'information affiché en haut du rectangle ouvert (consigne 651).
// Poids pour l'assistant : le CV d'abord, la lettre de recommandation presque autant, la lettre de motivation le moins (dit aussi dans prompts/extraction-cv-preambule.md).
var CMA_RECTANGLES = [
  { type: 'cv', icone: 'bi-file-earmark-person', titre: 'CV', vide: 'À compléter : indispensable', unite: ['CV', 'CV'], nom: 'CV', ajouter: 'Ajouter un autre CV',
    info: [
      '<strong>Déposez ici le ou les CV qui se rapprochent le plus du métier ou de l’offre que vous visez.</strong>',
      '<ul><li><strong>Un fichier</strong> : l’application le lit, puis vous aide à masquer ce que vous ne voulez pas transmettre (par exemple vos coordonnées).</li>' +
      '<li><strong>Du texte copié</strong> : vous copiez le texte depuis votre CV et vous le collez. Vous pouvez le nettoyer vous-même avant de valider.</li>' +
      '<li><strong>Plusieurs CV</strong> : deux, trois ou plus, en mélangeant comme vous voulez fichiers et textes collés. Chaque CV a sa propre zone.</li></ul>',
      'Plus l’assistant a d’informations liées au métier visé, mieux il choisit : c’est lui qui fait le tri entre ce qui est utile pour ce métier et ce qui l’est moins. <strong>Le CV est le document qui compte le plus.</strong>'
    ] },
  { type: 'lettre-recommandation', icone: 'bi-patch-check', titre: 'Lettre de recommandation', vide: 'Aucune', unite: ['lettre de recommandation', 'lettres de recommandation'], nom: 'lettre de recommandation', ajouter: 'Ajouter une autre lettre de recommandation',
    info: [
      '<strong>Une lettre de recommandation est écrite par une autre personne</strong> (ancien employeur, tuteur, collègue, client...). Déposez celles qui sont liées au métier ou à l’expérience que vous visez.',
      'L’assistant s’appuie à fond dessus : <strong>ce qu’un tiers dit de vous, vos compétences et vos qualités, compte comme une preuve</strong>. Après le CV, c’est le document qui pèse le plus.',
      'Fichier ou texte collé, comme pour le CV, et vous pouvez en mettre plusieurs.'
    ] },
  { type: 'lettre-motivation', icone: 'bi-envelope-paper', titre: 'Lettre de motivation', vide: 'Aucune', unite: ['lettre de motivation', 'lettres de motivation'], nom: 'lettre de motivation', ajouter: 'Ajouter une autre lettre de motivation',
    info: [
      '<strong>Une lettre de motivation a un poids plus léger.</strong> Elle est souvent écrite avec l’aide d’un assistant ou d’un modèle, et elle peut contenir des éléments qui ne sont pas exacts : l’assistant s’en sert seulement pour repérer des éléments à faire ressortir sur votre CV.',
      'Ce n’est pas forcément la lettre de ce poste : une lettre proche, ou une lettre écrite pour ce poste, conviennent. Fichier ou texte collé, et vous pouvez en mettre plusieurs.'
    ] }
];
var CMA_INFO_OFFRE = [
  '<strong>Collez ici le texte de l’offre.</strong> Elle est indispensable : sans elle, l’assistant ne peut pas adapter vos documents à un poste précis.',
  'L’assistant relève dans l’offre les compétences que l’employeur attend. Quand elles figurent dans vos documents, il les <strong>met en avant en premier</strong> sur votre CV. Rien n’est inventé.',
  'Si votre CV n’a pas de titre, il reprend <strong>le nom du poste écrit dans l’offre</strong> : relisez-le.'
];
var CMA_PHRASE_FOND = 'Cette partie travaille la forme : elle range et met en page ce que vous lui donnez. Si vous avez le temps de peaufiner le contenu de vos documents, faites ensuite un autre parcours, qui travaille sur le fond.';

function cmaRectangle(type) {
  for (var i = 0; i < CMA_RECTANGLES.length; i++) { if (CMA_RECTANGLES[i].type === type) { return CMA_RECTANGLES[i]; } }
  return CMA_RECTANGLES[0];
}
// Les documents réellement donnés d'un type, avec la façon dont chacun est arrivé : 'fichier' (un nom de fichier est connu) ou 'texte' (collé).
function cmaDocsDonnes(etat, type) {
  var e = etat || {};
  if (e.facon !== 'depot') { return []; }
  return (e.docs || []).filter(function (d) { return d && d.relu && _cmaPropre(d.texte) && cmaTypeDoc(d) === type; })
    .map(function (d) { return { via: d.nom ? 'fichier' : 'texte', nom: d.nom ? String(d.nom) : '', texte: _cmaPropre(d.texte) }; });
}
// « 2 CV », « 1 lettre de recommandation », « 3 lettres de motivation ».
function cmaLibelleNombre(type, n) {
  var r = cmaRectangle(type);
  return n + ' ' + r.unite[n > 1 ? 1 : 0];
}
// « 1 fichier, 2 textes collés ».
function cmaResumeVia(liste) {
  var l = liste || [];
  var f = l.filter(function (d) { return d.via === 'fichier'; }).length, t = l.length - f, p = [];
  if (f) { p.push(f + (f > 1 ? ' fichiers' : ' fichier')); }
  if (t) { p.push(t + (t > 1 ? ' textes collés' : ' texte collé')); }
  return p.join(', ');
}

// La lettre de motivation à écrire en même temps que le CV (consigne 651). État : e.lettre = { veut, mode: 'plafond' | 'libre', max }.
var CMA_PLAFOND_DEFAUT = 1500;
function cmaLettreVoulue(etat) { return !!(etat && etat.lettre && etat.lettre.veut); }
// Maximum de caractères choisi, ou 0 (feuille ou courriel, aucun maximum). Les règles du nombre viennent de modules/lettre-core/plafondCaracteresLettre.js (source unique).
function cmaPlafondLettre(etat) {
  if (!cmaLettreVoulue(etat) || etat.lettre.mode !== 'plafond') { return 0; }
  return (typeof plafondCaracteresValide === 'function') ? plafondCaracteresValide(etat.lettre.max) : (etat.lettre.max | 0);
}

// Les consignes de l'application, dans l'ordre : le préambule (un ou plusieurs CV, lettres, offre : une seule consigne pour tous les cas), puis la consigne d'extraction (une seule source pour les règles de lecture).
// Avec une lettre demandée (consigne 651), la consigne qui explique comment l'écrire s'insère entre les deux : elle ajoute la propriété « lettre » au JSON.
function cmaConsignes(etat) {
  return cmaLettreVoulue(etat) && etat.facon === 'depot' ? ['extraction-cv-preambule', 'extraction-cv-lettre', 'extraction-cv'] : ['extraction-cv-preambule', 'extraction-cv'];
}
// « À qui s'adresse la lettre ? » (texte à coller, consigne 652) : avec une offre, l'assistant lit le destinataire dans l'offre et l'écrit lui-même en première ligne.
// Sans offre, la personne peut ajouter la ligne : service recrutement, ressources humaines ou une personne précise. La ligne compte dans le maximum de caractères.
var CMA_CHOIX_DESTINATAIRE = [
  { id: 'recrutement', libelle: 'Service recrutement' },
  { id: 'rh', libelle: 'Ressources humaines' },
  { id: 'personne', libelle: 'Une personne précise' },
  { id: 'aucune', libelle: 'Pas de ligne' }
];
function cmaLigneAttention(choix, nom) {
  if (choix === 'recrutement') { return 'À l’attention du service recrutement,'; }
  if (choix === 'rh') { return 'À l’attention du service des ressources humaines,'; }
  if (choix === 'personne') { var n = _cmaPropre(nom); return n ? 'À l’attention de ' + n + ',' : ''; }
  return '';
}
// Le texte sans sa ligne « À l'attention de ... » (première ligne suivie d'une ligne vide), pour pouvoir la remplacer ou la retirer.
function cmaCorpsSansAttention(texte) {
  var t = String(texte === undefined || texte === null ? '' : texte).replace(/\r\n?/g, '\n');
  return t.replace(/^À l(?:’|')attention[^\n]*\n+/, '');
}
function cmaTexteAvecAttention(texte, ligne) {
  var corps = cmaCorpsSansAttention(texte);
  return ligne ? ligne + '\n\n' + corps : corps;
}
// Ajoutée à la consigne de la lettre seulement pour le texte à coller : sur une feuille, l'application écrit elle-même le bloc du destinataire.
function cmaConsigneDestinataire(plafond) {
  if (!plafond) { return ''; }
  return '- Destinataire : si l’offre d’emploi indique à qui s’adresser (un service, une personne), écris en toute première ligne du texte « À l’attention de … », suivie d’une ligne vide, puis « Madame, Monsieur, » (ou la civilité de la personne). Cette ligne compte dans le maximum de caractères. Si l’offre n’indique personne, ou s’il n’y a pas d’offre, n’écris aucune ligne « À l’attention de » et commence directement par « Madame, Monsieur, ».';
}

// La lettre rendue par l'assistant dans la propriété « lettre » du JSON : { objet, texte } ou null. Les retours à la ligne sont gardés ; une lettre vide n'existe pas.
function cmaLettreDepuisReponse(brut) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) { return null; }
  var texte = typeof brut.texte === 'string' ? brut.texte.replace(/\r\n?/g, '\n').trim() : '';
  if (texte.indexOf('\n') === -1 && texte.indexOf('\\n') !== -1) { texte = texte.replace(/\\n/g, '\n').trim(); }
  if (!texte) { return null; }
  return { objet: typeof brut.objet === 'string' ? brut.objet.replace(/\s+/g, ' ').trim() : '', texte: texte };
}

// Le texte qui suit la consigne dans le message copié pour l'assistant : le CV (ou les CV), les lettres, chacun précédé de son repère dès qu'il y a plus d'un document,
// puis l'offre d'emploi visée si la personne l'a écrite (sinon rien : l'absence d'offre ou de lettre ne change rien).
function cmaTexteApresConsigne(etat) {
  var e = etat || {};
  var cvs = cmaCvDonnes(e), lettres = cmaLettresDonnees(e);
  var seul = (cvs.length + lettres.length) <= 1;
  var blocs = [];
  cvs.forEach(function (t, i) { blocs.push(seul ? t : '=== CV ' + (i + 1) + ' ===\n' + t); });
  var numero = {};
  lettres.forEach(function (l) {
    numero[l.type] = (numero[l.type] || 0) + 1;
    blocs.push('=== ' + CMA_TYPES_DOC[l.type].repere + ' ' + numero[l.type] + ' ===\n' + l.texte);
  });
  var offre = e.facon === 'depot' ? _cmaPropre(e.offre) : '';
  if (offre) { blocs.push(CMA_REPERE_OFFRE + '\n' + offre); }
  return blocs.join('\n\n');
}

// Partie 1 prête ? « Déposer mes documents » : au moins un CV ET l'offre d'emploi (consigne 663). « Je fais la demande moi-même » : rien à vérifier ici. Pas de façon choisie : non.
function cmaOffreDonnee(etat) { return !!(etat && _cmaPropre(etat.offre)); }
function cmaPartie1Prete(etat) {
  var e = etat || {};
  if (e.facon === 'json') { return true; }
  if (e.facon === 'depot') { return cmaCvDonnes(e).length > 0 && cmaOffreDonnee(e); }
  return false;
}
// La question « Voulez-vous aussi une lettre ? » a-t-elle reçu une réponse (oui ou non, aucun choix coché d'office) ?
function cmaLettreRepondue(etat) { return !!(etat && etat.lettre && (etat.lettre.veut === true || etat.lettre.veut === false)); }
// Les parties se débloquent dans l'ordre (consigne 663) : documents (CV + offre), puis la lettre, puis l'assistant. « Je fais la demande moi-même » n'a pas la question de la lettre.
function cmaPeutChoisirAssistant(etat) {
  var e = etat || {};
  if (e.facon === 'json') { return { ok: true, raison: '' }; }
  if (e.facon === 'depot') {
    if (!cmaCvDonnes(e).length) { return { ok: false, raison: 'Déposez et relisez d’abord votre CV (point 1).' }; }
    if (!cmaOffreDonnee(e)) { return { ok: false, raison: 'Renseignez d’abord l’offre d’emploi visée (point 1).' }; }
    if (!cmaLettreRepondue(e)) { return { ok: false, raison: 'Répondez d’abord à la question sur la lettre de motivation (point 2).' }; }
    return { ok: true, raison: '' };
  }
  return { ok: false, raison: 'Choisissez d’abord comment donner votre CV (point 1).' };
}
// L'onglet « Voir ma lettre » existe quand une lettre a été écrite, ou quand la personne a répondu « Non » à la question (la page explique alors comment en avoir une).
function cmaOngletLettreNonDemandee(etat) {
  var e = etat || {};
  return e.facon === 'depot' && !!e.lettre && e.lettre.veut === false;
}

// Le texte de ce que l'application a reconnu dans la réponse lue (une phrase, sans jargon).
function cmaResumeLecture(valeurs) {
  var v = valeurs || {};
  var n = function (x) { return Array.isArray(x) ? x.length : 0; };
  var c = v.competences || {};
  var nbComp = n(c.savoirFaire) + n(c.savoirEtre) + n(c.savoirs);
  var exp = n(v.experiences) + n(v.experiencesPerso);
  return [exp + ' expérience' + (exp > 1 ? 's' : ''), n(v.formations) + ' formation' + (n(v.formations) > 1 ? 's' : ''), nbComp + ' compétence' + (nbComp > 1 ? 's' : '')].join(', ');
}

// « Remplacer » au réimport : vide ce que l'import écrit dans le dossier (jamais l'identité, le permis, la photo ni les réglages de la personne), pour que la nouvelle version
// prenne la place de tout. Les clés sont celles de fusionnerDonnees (js/app.js, SPECIFICATION_IMPORT).
var CMA_LISTES_IMPORTEES = ['experiences', 'experiencesPerso', 'formations', 'langues', 'certifications', 'logiciels', 'loisirs', 'engagements',
  'competencesCV', 'savoirEtreCV', 'savoirsCV', 'informationsNonClassees'];
function cmaViderContenuImporte(d) {
  if (!d) { return d; }
  CMA_LISTES_IMPORTEES.forEach(function (k) { d[k] = []; });
  d.titreCV = '';
  if (d.ia && d.ia.cv) { d.ia.cv.profil = ''; }
  return d;
}

// Libellés de la barre d'étapes du chemin (barreEtapesModule) : la page du chemin, puis « Vos documents ».
var CMA_NAV_ETAPES = [
  { label: 'Mon assistant', icone: '&#128172;' },
  { label: 'Vos documents', icone: '&#128196;' }
];

// Phrase courte à envoyer à son assistant, dans la même conversation, pour obtenir un fichier complet après des changements (bouton « Copier la phrase »).
var CMA_PHRASE_REIMPORT = 'Redonne-moi le bloc de code complet de mon CV, au format de l’application, avec ces changements.';
// Quand une lettre de motivation a déjà été écrite avec le CV : la nouvelle réponse ne doit pas la défaire (consigne 653).
var CMA_PHRASE_GARDER_LETTRE = 'Garde ma lettre de motivation telle qu’elle est : ne me donne que le bloc de code du CV, sans la propriété « lettre ».';
// La phrase est modifiable par la personne (consigne 655) : une première ligne à compléter (entre crochets), puis une ligne fixe qui dit ce que l'assistant doit rendre.
var CMA_A_COMPLETER_CV = '[écrivez ici ce que vous voulez changer ou ajouter dans votre CV]';
function cmaPhraseReimport(avecLettre) {
  return 'Voici ce que je voudrais changer ou ajouter dans mon CV : ' + CMA_A_COMPLETER_CV + '.\n' + CMA_PHRASE_REIMPORT + (avecLettre ? '\n' + CMA_PHRASE_GARDER_LETTRE : '');
}
// Phrase à envoyer à l'assistant pour ne changer QUE la lettre : le maximum de caractères choisi est rappelé s'il y en a un.
function cmaPhraseLettre(plafond) {
  return 'Je voudrais changer seulement ma lettre de motivation : [écrivez ici ce que vous voulez changer, par exemple une tournure de phrase ou un aspect à mettre davantage en avant].\n' +
    'Redonne-moi uniquement un bloc de code avec la propriété « lettre » (« objet » et « texte »), sans le CV' +
    (plafond ? ', et sans dépasser ' + String(plafond).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' caractères, espaces compris' : '') + '.';
}
// La dictée vocale (consigne 657) : la personne peut dicter sa demande au lieu de l'écrire. Le système de l'appareil est reconnu pour mettre sa ligne en avant ; les autres restent visibles.
function cmaSysteme(agent, plateforme, pointsTactiles) {
  var u = String(agent || ''), p = String(plateforme || ''), tout = u + ' ' + p;
  if (/iPhone|iPod/.test(u)) { return 'iphone'; }
  if (/iPad/.test(u) || (/Mac/.test(p) && Number(pointsTactiles) > 1)) { return 'iphone'; }
  if (/Android/.test(u)) { return 'android'; }
  if (/Windows|Win32|Win64/.test(tout)) { return 'windows'; }
  if (/Mac/.test(tout)) { return 'mac'; }
  if (/Linux|X11/.test(tout)) { return 'linux'; }
  return '';
}
var CMA_DICTEE = [
  { id: 'windows', nom: 'Ordinateur Windows', texte: 'Cliquez dans le cadre, puis appuyez en même temps sur la touche Windows et sur la lettre H. Une petite barre avec un micro apparaît : parlez. Pour arrêter, appuyez de nouveau sur Windows + H.' },
  { id: 'mac', nom: 'Ordinateur Mac', texte: 'Cliquez dans le cadre, puis appuyez deux fois, rapidement, sur la touche Fn (ou sur la touche micro, en haut du clavier, sur certains Mac). Si rien ne se passe : menu « Édition », puis « Démarrer la dictée ». La dictée doit être activée dans les réglages du Mac, rubrique « Clavier ».' },
  { id: 'linux', nom: 'Ordinateur Linux', texte: 'La plupart des versions de Linux n’ont pas de dictée intégrée. Le plus simple : écrire votre demande, ou la dicter directement dans l’assistant s’il propose un bouton micro.' },
  { id: 'iphone', nom: 'iPhone et iPad', texte: 'Touchez le cadre pour faire apparaître le clavier, puis touchez le petit micro situé en bas du clavier, près de la barre d’espace. S’il n’y est pas : Réglages, Général, Clavier, puis activez « Activer la dictée ».' },
  { id: 'android', nom: 'Téléphone ou tablette Android (Samsung, Xiaomi, Google Pixel...)', texte: 'Touchez le cadre pour faire apparaître le clavier, puis touchez le petit micro du clavier : sur le clavier Google, il est en haut à droite ; sur un Samsung, il est dans la barre au-dessus des touches ou près de la barre d’espace. Sa place change selon la marque.' }
];
var CMA_DICTEE_REMARQUE = 'Les noms et les touches peuvent changer d’une version à l’autre. Si vous ne trouvez pas la dictée, écrivez simplement votre demande.';

// ---- Disquette (consigne 663) : ce que « Candidature express » garde pour retrouver son travail ----
// Seulement le travail de la personne : les documents déposés (déjà relus, coordonnées masquées par elle), l'offre, la réponse à la question de la lettre et le dernier choix de destinataire.
// Jamais ce qui est propre à la séance : assistant choisi, réponse collée, retour en arrière. Rien à garder (état jamais touché) : null. Le CV rangé, lui, vit déjà dans le dossier.
function cmaExporterEtat(etat, versResultats) {
  var e = etat || null;
  if (!e) { return null; }
  var docs = (e.docs || []).filter(function (d) { return d && _cmaPropre(d.texte); }).map(function (d) {
    return { type: cmaTypeDoc(d), texte: String(d.texte), nom: d.nom ? String(d.nom) : '', relu: !!d.relu };
  });
  var offre = String(e.offre === undefined || e.offre === null ? '' : e.offre);
  var repondu = cmaLettreRepondue(e);
  if (!docs.length && !_cmaPropre(offre) && !repondu && !versResultats) { return null; }
  var l = e.lettre || {};
  var sortie = {
    facon: (e.facon === 'depot' || e.facon === 'json') ? e.facon : null,
    docs: docs,
    offre: offre,
    lettre: { veut: repondu ? !!l.veut : null, mode: l.mode === 'libre' ? 'libre' : 'plafond', max: (l.max | 0) > 0 ? (l.max | 0) : CMA_PLAFOND_DEFAUT },
    choixDest: (CMA_CHOIX_DESTINATAIRE.some(function (c) { return c.id === e.choixDest; })) ? e.choixDest : '',
    nomDest: typeof e.nomDest === 'string' ? e.nomDest : '',
    versResultats: !!versResultats
  };
  if (e.empreinteRecue) { sortie.empreinteRecue = String(e.empreinteRecue); }
  return sortie;
}
// L'état de travail à partir de ce qu'un fichier contient (n'importe quoi, jamais de plantage) : { etat, versResultats }. Le premier document est toujours un CV.
function cmaNormaliserEtat(brut) {
  var b = (brut && typeof brut === 'object' && !Array.isArray(brut)) ? brut : {};
  var docs = (Array.isArray(b.docs) ? b.docs : []).filter(function (d) { return d && typeof d.texte === 'string' && _cmaPropre(d.texte); }).map(function (d) {
    return { type: cmaTypeDoc(d), texte: d.texte, nom: typeof d.nom === 'string' ? d.nom : '', relu: d.relu === true };
  }).slice(0, CMA_NB_DOCS_MAX);
  var cvs = docs.filter(function (d) { return d.type === 'cv'; }), autres = docs.filter(function (d) { return d.type !== 'cv'; });
  docs = cvs.concat(autres);
  if (!cvs.length) { docs.unshift({ type: 'cv', texte: '', nom: '', relu: false }); docs = docs.slice(0, CMA_NB_DOCS_MAX); }
  var l = (b.lettre && typeof b.lettre === 'object') ? b.lettre : {};
  var max = (typeof l.max === 'number' && l.max > 0) ? Math.floor(l.max) : CMA_PLAFOND_DEFAUT;
  return {
    etat: {
      facon: (b.facon === 'depot' || b.facon === 'json') ? b.facon : null,
      docs: docs, ouvert: null,
      lettre: { veut: (l.veut === true || l.veut === false) ? l.veut : null, mode: l.mode === 'libre' ? 'libre' : 'plafond', max: max },
      offre: typeof b.offre === 'string' ? b.offre : '',
      assistantId: '', assistantNom: '', assistantUrl: '', reponse: '', nouvelle: null, reimportFait: '', guidage: 'direct',
      choixDest: CMA_CHOIX_DESTINATAIRE.some(function (c) { return c.id === b.choixDest; }) ? b.choixDest : '',
      nomDest: typeof b.nomDest === 'string' ? b.nomDest : '',
      empreinteRecue: typeof b.empreinteRecue === 'string' ? b.empreinteRecue : ''
    },
    versResultats: b.versResultats === true
  };
}

// La réponse de l'assistant quand elle ne contient que la lettre : { "lettre": { objet, texte } } ou directement { objet, texte }.
function cmaLettreSeuleDepuisObjet(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) { return null; }
  return cmaLettreDepuisReponse(o.lettre) || cmaLettreDepuisReponse(o);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CMA_OUVERT: CMA_OUVERT, CMA_NB_DOCS_MAX: CMA_NB_DOCS_MAX, CMA_TYPES_DOC: CMA_TYPES_DOC, CMA_FACONS: CMA_FACONS, CMA_REPERE_OFFRE: CMA_REPERE_OFFRE,
    CMA_LISTES_IMPORTEES: CMA_LISTES_IMPORTEES, CMA_NAV_ETAPES: CMA_NAV_ETAPES,
    CMA_PHRASE_REIMPORT: CMA_PHRASE_REIMPORT, CMA_PHRASE_GARDER_LETTRE: CMA_PHRASE_GARDER_LETTRE, cmaPhraseReimport: cmaPhraseReimport, cmaPhraseLettre: cmaPhraseLettre, cmaLettreSeuleDepuisObjet: cmaLettreSeuleDepuisObjet, cmaSysteme: cmaSysteme, CMA_DICTEE: CMA_DICTEE, CMA_DICTEE_REMARQUE: CMA_DICTEE_REMARQUE,
    cmaFacon: cmaFacon, cmaTypeDoc: cmaTypeDoc, cmaCvDonnes: cmaCvDonnes, cmaLettresDonnees: cmaLettresDonnees, cmaConsignes: cmaConsignes, cmaTexteApresConsigne: cmaTexteApresConsigne,
    cmaPeutChoisirAssistant: cmaPeutChoisirAssistant, cmaPartie1Prete: cmaPartie1Prete, cmaLettreRepondue: cmaLettreRepondue, cmaOffreDonnee: cmaOffreDonnee, cmaOngletLettreNonDemandee: cmaOngletLettreNonDemandee, CMA_RECTANGLES: CMA_RECTANGLES, CMA_INFO_OFFRE: CMA_INFO_OFFRE, CMA_PHRASE_FOND: CMA_PHRASE_FOND, CMA_PLAFOND_DEFAUT: CMA_PLAFOND_DEFAUT,
    cmaExporterEtat: cmaExporterEtat, cmaNormaliserEtat: cmaNormaliserEtat,
    cmaRectangle: cmaRectangle, CMA_CHOIX_DESTINATAIRE: CMA_CHOIX_DESTINATAIRE, cmaLigneAttention: cmaLigneAttention, cmaCorpsSansAttention: cmaCorpsSansAttention, cmaTexteAvecAttention: cmaTexteAvecAttention, cmaConsigneDestinataire: cmaConsigneDestinataire, cmaLettreDepuisReponse: cmaLettreDepuisReponse, cmaDocsDonnes: cmaDocsDonnes, cmaLibelleNombre: cmaLibelleNombre, cmaResumeVia: cmaResumeVia, cmaLettreVoulue: cmaLettreVoulue, cmaPlafondLettre: cmaPlafondLettre, cmaResumeLecture: cmaResumeLecture, cmaViderContenuImporte: cmaViderContenuImporte
  };
}
