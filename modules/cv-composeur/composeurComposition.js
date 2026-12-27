/* ============================================================
   composeurComposition.js
   ------------------------------------------------------------
   Moteur "Composeur (Bêta)" — Couche ③ : Composition Engine.
   Voir architecture-moteur-cv.md §2 (couche ③).

   Applique l'architecture générale (ordre des rubriques, répartition par
   colonne, taille de police) en mettant en œuvre les décisions déjà
   prises par le Rule Engine (②) et par le thème (④) -- cette couche ne
   redéfinit jamais une règle ni une propriété de thème, elle les met en
   œuvre. Le nombre de colonnes lui-même est une propriété du thème
   (composeur-theme-engine-conception.md §1, reçue en paramètre) --
   cette couche décide uniquement, une fois ce nombre connu, quelle
   rubrique va dans quelle colonne (via colonnesCompatibles, voir
   composeurComposants.js).

   TACHE (2 ajustements demandés avant le début du développement) :
   1. Structure PRÊTE pour 1 OU 2 colonnes dès la V1, même si "laterale"
      reste toujours vide pour l'instant (aucun thème à 2 colonnes
      disponible -- voir composeurTheme.js).
   2. Chaque décision (règle ET choix de composant) transporte son
      origine -- {regle: '...'} pour les règles du Rule Engine (déjà le
      cas, voir composeurRegles.js), {regle: 'defaut-v1' | 'choix-
      utilisateur'} pour les choix de composant (aucune vraie règle de
      sélection de variante n'existe encore en V1, une seule option par
      rubrique -- mais la structure ne changera plus le jour où plusieurs
      variantes coexisteront). Rien de tout ça n'est affiché à la
      personne pour l'instant (§7.3) -- seulement transporté, prêt à
      être exploité.
   ============================================================ */

// TACHE (retour utilisateur : "il y a une limite des compétences par
// bloc ?") : investigation a revele que CAPACITES_A4_DETAILLE_CV --
// deja reference par ce fichier (voir plus bas) ET par app.js
// (construireObjetCVPourExport, pipeline des 16 modeles classiques,
// commentaire : "commune a tous les modeles") -- N'EXISTE NULLE PART
// dans toute la base ERIP. Consequence reelle avant ce correctif :
// capacites devenait {} en "A4 Detaille" (repli defensif), donc AUCUNE
// limite de contenu pour les 4 themes du Composeur sur ce format.
// DECISION IMPORTANTE : ne JAMAIS creer une constante nommee
// "CAPACITES_A4_DETAILLE_CV" -- ce nom exact est deja lu par app.js
// pour le pipeline des 16 modeles classiques (construireObjetCVPourExport) ;
// la creer changerait silencieusement leur comportement (actuellement
// replie sur meta.capacites, par modele) sans jamais avoir ete demande
// ni valide pour eux -- violation directe de "zero regression sur les
// 16 modeles". Nom distinct choisi ici, prefixe COMPOSEUR_, lu
// UNIQUEMENT par ce fichier -- corrige le Composeur (ses 4 themes,
// dont Sobre/Institutionnel/Moderne qui etaient eux aussi silencieusement
// sans limite, jamais signale avant, corrige au passage) sans le moindre
// risque d'effet de bord sur le pipeline classique.
// Chiffres discutes et valides explicitement (retour utilisateur) :
// experiences/langues/loisirs = 5, formations/engagements = 3,
// competences = 5 (competences professionnelles ET, par defaut hors
// Projet XXL, le seul bloc "competences" fusionne des 16 modeles/
// Sobre/Institutionnel/Moderne). competencesPersonnelles = 5, LU
// UNIQUEMENT par la branche Projet XXL (separation pro/comportementales,
// plus bas) -- jamais par les 3 autres themes, qui continuent de lire
// capacites.competences pour leur propre bloc "Compétences personnelles"
// (comportement inchange pour eux).
// TACHE (chantier refonte mise en page PDF, phase 3.5, 2026-09-22 -- decision
// Denis : "fin des plafonds... toutes les experiences affichables") : les
// plafonds trop bas coupaient silencieusement le contenu (cas reel :
// M. Doumbouya, 9 experiences, coupe a 5). Leves pour A4 Detaille
// UNIQUEMENT (confirme par Denis : les autres formats -- A4 Essentiel,
// A5, Projet XXL, 16 modeles classiques -- gardent leurs plafonds actuels,
// penses pour un espace plus contraint). experiences : 5 -> 15 (jamais un
// cap bas qui redeviendrait une troncature silencieuse -- la vraie limite
// devient le choix "toutes / pertinentes" de la personne, plus le controle
// de tenue sur une page, pas un nombre arbitraire ici). competences /
// competencesPersonnelles : alignes sur les nouveaux plafonds de la
// maquette (11 et 9, voir MAQUETTE_MISE_EN_PAGE_PDF_2026-09-21.html).
var COMPOSEUR_CAPACITES_A4_DETAILLE_CV = {
  experiences: 15, formations: 3, langues: 5, loisirs: 5, engagements: 3,
  competences: 11, competencesPersonnelles: 9,
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
  // liste courte de noms de logiciels/outils -- plafond volontairement large
  // (jamais une troncature agressive, c'est du contenu bref). Une clé absente
  // de "capacites" (Essentiel/Intégral) laisse .slice(0, undefined) tout garder.
  logiciels: 8,
  // TACHE (retour utilisateur : "CACES/titre pro = certification, doit
  // impérativement apparaître" -- bug réel et sérieux trouvé : le
  // Composeur, ses 4 thèmes confondus, ne lisait JAMAIS objetCV.
  // certifications, contrairement au pipeline des 16 modèles classiques
  // -- perte de contenu silencieuse). Ajouté ici pour corriger ce manque.
  certifications: 3
};

// TACHE (retour utilisateur : "en Essentiel on peut fusionner pro et
// comportementales en 1 bloc de 8, pas en Détaillé") : cap DEDIE à ce cas
// de fusion precis (Projet XXL + A4 Essentiel uniquement) -- jamais tire
// de CAPACITES_A4_ESSENTIEL_CV.competences (6, deja partagee avec les 16
// modeles classiques et les 3 autres themes du Composeur, jamais touchee
// ici) : un chiffre special pour un cas special, sans le moindre risque
// de changer le "6" existant pour qui que ce soit d'autre.
var COMPOSEUR_XXL_CAP_COMPETENCES_ESSENTIEL_FUSIONNE = 8;

// TACHE (chantier Mini CV A5 -- refonte Paysage) : l'ancienne fonction de
// composition dediee au Paysage (contenu FIXE, jamais mobile) a ete
// retiree -- Paysage reutilise desormais EXACTEMENT la meme composition
// que Portrait (composeurComposerA5Portrait ci-dessous, contenu mobile +
// competences fusionnees triees par pertinence), seul l'AGENCEMENT visuel
// change (colonne centrale dediee au bloc identite, voir composeurRender.js)
// -- jamais une 2e logique de composition dupliquee pour le meme contenu.
// TACHE (chantier Mini CV A5 -- refonte Portrait, plan valide avec
// l'utilisateur) : capacites de depart dediees, distinctes de
// CAPACITES_A5_CV (formatA5CV.js, pipeline legacy miniCvA5.js -- jamais
// touchee ici) et de COMPOSEUR_CAPACITES_A4_DETAILLE_CV (page A4 entiere,
// bien plus de place). Chiffres proposes par Claude, a confirmer par
// l'utilisateur une fois vus en vrai (voir memoire projet) : 2
// experiences (2 missions max chacune), 1-2 formations, ~6 competences
// fusionnees, 2-3 loisirs, 2 langues. Engagements/certifications/savoir-
// faire personnel : secondaires, 1 seul chacun, affiches uniquement s'il
// y a du contenu ET si la place le permet (jamais annonces explicitement
// par l'utilisateur dans sa liste de priorite).
var CAPACITES_A5_PORTRAIT_CV = {
  experiences: 2, missionsParExperience: 2, formations: 2, competences: 6,
  loisirs: 3, langues: 2, engagements: 1, certifications: 1, competencesPersonnelles: 1,
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
  // affichée aussi sur le Mini CV A5 (« tous les formats »), mais très
  // resserrée -- demi-page A4, place comptée.
  logiciels: 4
};

// TACHE (chantier Mini CV A5 -- refonte Portrait) : contenu MOBILE (pas
// fixe comme l'ancien code, voir composeurComposerA5PaysageLegacy
// ci-dessus) -- bloc identite (metier/nom/coordonnees/permis) prepare a
// part (jamais dans les colonnes, voir composeurRender.js), puis 5
// rubriques + 3 secondaires repartie librement entre 2 colonnes par un
// budget de hauteur ESTIME (nombre de lignes), dans l'ordre de priorite
// donne par l'utilisateur : Experiences -> Competences -> Formations ->
// Centres d'interet -> Langues -> (secondaires). Contrainte capacite
// stricte : ne jamais depasser une demi-page A4 -- cette premiere passe
// utilise un budget estime a la composition (avant tout rendu reel) ;
// un rééquilibrage sur la HAUTEUR REELLEMENT RENDUE (meme esprit que
// mesurerHauteursColonnesXXL/essayerRequilibrageFormationsAutomatique,
// js/app.js) reste un chantier de suite, pas encore branche ici.
// TACHE (retour utilisateur : "compétences fusionnées, pas séparées,
// triées par pertinence au métier visé") : reutilise
// unifierEtPlafonnerCompetences() (js/app.js, deja existante -- fusionne
// savoirFaire+savoirEtre+savoirs en 1 seul pool, trie par recommandations
// IA puis referentiel metier puis reste du dossier, plafonne) -- jamais
// une 2e logique de fusion/tri ecrite a la main pour ce format.
// Le Mini CV ne garde que quelques experiences et formations : les PLUS RECENTES, jamais les premieres saisies (defaut vu le 25/12 : avec un parcours saisi du plus
// ancien au plus recent, l'emploi actuel disparaissait). Celles qui restent gardent l'ordre de saisie : le reglage d'ordre s'applique ensuite.
// Les positions (dans l'ordre de saisie) des n elements les plus recents : sert aussi aux cases cochees d'office quand le CV passe en Mini CV.
function composeurIndicesRecents(liste, n, nomCle) {
  var l = liste || [];
  var positions = l.map(function (x, i) { return i; });
  if (l.length <= n) { return positions; }
  if (typeof trierDuPlusRecent !== 'function') { return positions.slice(0, n); }
  var cle = nomCle === 'formation' ? cleChronologiqueFormation : cleChronologiqueExperience;
  return trierDuPlusRecent(positions, function (i) { return cle(l[i]); }).slice(0, n).sort(function (a, b) { return a - b; });
}

function _composeurGarderRecentes(liste, n, nomCle) {
  var l = liste || [];
  return composeurIndicesRecents(l, n, nomCle).map(function (i) { return l[i]; });
}

function composeurComposerA5Portrait(objetCV, theme, dossierSource, recommandationsIACV) {
  var optionDebordementA5 = (theme && theme.optionDebordement) || null;
  // TACHE (retour utilisateur : "débordement -- les 2 options doivent
  // s'appliquer normalement à l'A5") : option B (comme pour le Paysage
  // legacy) réduit ici le NOMBRE d'éléments retenus par rubrique.
  var echelleB = (optionDebordementA5 === 'B' || optionDebordementA5 === 'AB') ? 0.75 : 1;
  function plafond(cle) { return Math.max(1, Math.round(CAPACITES_A5_PORTRAIT_CV[cle] * echelleB)); }

  var recoCompetences = ((recommandationsIACV && recommandationsIACV.competencesAValoriser) || []).map(function (c) {
    return { texte: c.competence, justification: c.justification };
  });
  var metierCible = (dossierSource && dossierSource.metierCible) || '';
  var poolCompetences = (typeof unifierEtPlafonnerCompetences === 'function')
    ? unifierEtPlafonnerCompetences(objetCV.competences, recoCompetences, metierCible, plafond('competences'))
    : { savoirFaire: ([].concat((objetCV.competences && objetCV.competences.savoirFaire) || [], (objetCV.competences && objetCV.competences.savoirEtre) || [])).slice(0, plafond('competences')) };
  var competencesFinales = poolCompetences.savoirFaire || [];

  var experiencesA5 = _composeurGarderRecentes(objetCV.experiences, plafond('experiences'), 'experience').map(function (e) {
    var copie = {};
    Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
    if (copie.missions) {
      var lignesMissions = String(copie.missions).split('\n').filter(Boolean);
      copie.missions = lignesMissions.slice(0, plafond('missionsParExperience')).join('\n');
    }
    return copie;
  });
  var formationsA5 = _composeurGarderRecentes(objetCV.formations, plafond('formations'), 'formation');
  // Rubriques masquees par la personne (case « Afficher ... » de la carte « Elements supplementaires ») : meme source que l'A4
  // (theme.rubriquesMasquees, composeurTheme.js). Mini CV A5 : lues ici depuis le 26/09/2026 (avant, ces cases n'avaient aucun effet en A5).
  var masqueesA5 = (theme && theme.rubriquesMasquees) || {};
  var loisirsA5 = masqueesA5.loisirs ? [] : (objetCV.loisirs || []).slice(0, plafond('loisirs'));
  var languesA5 = masqueesA5.langues ? [] : (objetCV.langues || []).slice(0, plafond('langues'));
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28).
  var logicielsA5 = masqueesA5.logiciels ? [] : (objetCV.logiciels || []).slice(0, plafond('logiciels'));
  // Secondaires : jamais forces par une regle utilisateur explicite --
  // simplement plafonnes tres bas, affiches seulement si du contenu existe.
  // TACHE (audit robustesse, 2026-09-11, defaut reel trouve) : contrairement
  // a l'A4 (cvPdfDonnees.js, meme fusion), objetCV.experiencesPersonnelles
  // (experience personnelle/benevolat, Projet XXL) n'etait jamais lu ici --
  // une personne l'ayant saisie la voyait disparaitre silencieusement sur
  // le Mini CV A5 uniquement. _pdfA5ConstruireRubrique (cvPdfTemplateA5.js)
  // sait deja lire {intitule, dateDebut, dateFin, missions} pour ce bloc
  // (meme forme que "engagements"), fusion directe sans transformation.
  var engagementsA5 = (masqueesA5.engagements ? [] : (objetCV.engagements || [])).concat(masqueesA5.experiencesPersonnelles ? [] : (objetCV.experiencesPersonnelles || [])).slice(0, CAPACITES_A5_PORTRAIT_CV.engagements);
  var certificationsA5 = masqueesA5.certifications ? [] : (objetCV.certifications || []).slice(0, CAPACITES_A5_PORTRAIT_CV.certifications);
  var competencesPersoA5 = (objetCV.competencesPersonnelles || []).slice(0, CAPACITES_A5_PORTRAIT_CV.competencesPersonnelles);

  function nbLignesMissions(e) { return e.missions ? String(e.missions).split('\n').filter(Boolean).length : 0; }
  function hauteurRubrique(cle) {
    switch (cle) {
      case 'experiences': return experiencesA5.length ? 1 + experiencesA5.reduce(function (s, e) { return s + 1 + nbLignesMissions(e); }, 0) : 0;
      case 'competences': return competencesFinales.length ? 1 + competencesFinales.length : 0;
      case 'formations': return formationsA5.length ? 1 + formationsA5.length : 0;
      case 'loisirs': return loisirsA5.length ? 1 + loisirsA5.length : 0;
      case 'langues': return languesA5.length ? 1 + languesA5.length : 0;
      case 'logiciels': return logicielsA5.length ? 1 + logicielsA5.length : 0;
      case 'engagements': return engagementsA5.length ? 1 + engagementsA5.length : 0;
      case 'certifications': return certificationsA5.length ? 1 + certificationsA5.length : 0;
      case 'competencesPersonnelles': return competencesPersoA5.length ? 1 + competencesPersoA5.length : 0;
      default: return 0;
    }
  }

  // TACHE (meme esprit que essayerRequilibrageFormationsAutomatique/
  // essayerRequilibrageLateralAutomatique, js/app.js) : glouton par ordre
  // de priorite, chaque rubrique rejoint la colonne actuellement la plus
  // courte -- jamais un emplacement fixe impose par rubrique.
  var ordrePriorite = ['experiences', 'competences', 'logiciels', 'formations', 'loisirs', 'langues', 'engagements', 'certifications', 'competencesPersonnelles'];
  var hauteurGauche = 0, hauteurDroite = 0;
  var colonneGauche = [], colonneDroite = [];
  ordrePriorite.forEach(function (cle) {
    var h = hauteurRubrique(cle);
    if (h <= 0) { return; }
    if (hauteurGauche <= hauteurDroite) { colonneGauche.push(cle); hauteurGauche += h; }
    else { colonneDroite.push(cle); hauteurDroite += h; }
  });

  // TACHE (retour utilisateur : "le rajustement automatique doit
  // fonctionner pour l'A5, Portrait comme Paysage") : la repartition
  // ci-dessus n'est qu'une ESTIMATION (budget de lignes), avant tout rendu
  // reel -- corrige ici par un deplacement d'appoint decide apres mesure
  // REELLE du rendu (essayerRequilibrageA5Automatique/activerMiseEnFormeUltimeXXL,
  // js/app.js, meme mecanisme que blocDroiteDeplaceGauche/blocLateralDeplaceDroite
  // pour l'A4 -- jamais une 2e logique de deplacement ecrite a la main).
  if (theme && theme.blocA5DeplaceGauche && colonneDroite.indexOf(theme.blocA5DeplaceGauche) !== -1) {
    colonneDroite = colonneDroite.filter(function (r) { return r !== theme.blocA5DeplaceGauche; });
    colonneGauche.push(theme.blocA5DeplaceGauche);
  }
  if (theme && theme.blocA5DeplaceDroite && colonneGauche.indexOf(theme.blocA5DeplaceDroite) !== -1) {
    colonneGauche = colonneGauche.filter(function (r) { return r !== theme.blocA5DeplaceDroite; });
    colonneDroite.push(theme.blocA5DeplaceDroite);
  }

  // Pour les modèles du Mini CV (cvPdfModelesA5.js) : compétences et atouts séparés, et les informations pratiques.
  var competencesObjet = objetCV.competences || {};
  var poolPro = (typeof unifierEtPlafonnerCompetences === 'function')
    ? unifierEtPlafonnerCompetences({ savoirFaire: competencesObjet.savoirFaire || [], savoirEtre: [], savoirs: competencesObjet.savoirs || [] }, recoCompetences, metierCible, plafond('competences')).savoirFaire
    : [].concat(competencesObjet.savoirFaire || [], competencesObjet.savoirs || []).slice(0, plafond('competences'));
  var atoutsVus = {};
  var atoutsA5 = [].concat(competencesObjet.savoirEtre || [], objetCV.competencesPersonnelles || []).filter(function (c) {
    var texte = String((typeof c === 'string') ? c : ((c && (c.texte || c.competence)) || '')).toLowerCase().trim();
    if (!texte || atoutsVus[texte]) { return false; }
    atoutsVus[texte] = true;
    return true;
  }).slice(0, 3);
  var situationA5 = dossierSource || {};
  var objectifA5 = (typeof detailsObjectifDossier === 'function' && situationA5.objectif) ? detailsObjectifDossier(situationA5.objectif) : null;
  var disponibilitesA5 = (objectifA5 && objectifA5.dispo && objectifA5.dispo.length) ? objectifA5.dispo.slice() : [].concat(situationA5.disponibilite || []);

  return {
    competences: competencesFinales,
    competencesPro: poolPro || [],
    atouts: atoutsA5,
    disponibilites: disponibilitesA5,
    contrat: (situationA5.contrat || []).slice(),
    tempsTravail: (situationA5.tempsTravail || []).slice(),
    habilitations: masqueesA5.certifications ? [] : (objetCV.certifications || []).slice(0, 3),
    experiences: experiencesA5,
    formations: formationsA5,
    loisirs: loisirsA5,
    langues: languesA5,
    logiciels: logicielsA5,
    engagements: engagementsA5,
    certifications: certificationsA5,
    competencesPersonnelles: competencesPersoA5,
    colonneGauche: colonneGauche,
    colonneDroite: colonneDroite,
    // Reglages de presentation du panneau, lus par le rendu A5 (cvPdfTemplateA5.js) : interligne, espace entre les blocs.
    interligneCorps: (theme && theme.interligneCorps) || 1,
    // « Reduire les espaces » du panneau = theme.densiteEspacementUtilisateur (0,82 compact, 1,22 aere) ; se cumule avec l'espacement fin.
    espacementExtra: ((theme && theme.espacementParasMult) || 1) * ((theme && theme.densiteEspacementUtilisateur) || 1)
  };
}

// Les compétences que l'assistant a jugées utiles au poste passent devant, dans son ordre ; les autres gardent leur place (26/12/2026 : sur un CV de
// vente, « Cueillette de pommes » passait devant « Encaissement »). Rien n'est ajouté ni retiré.
function _composeurOrdonnerParAssistant(liste, recommandationsIACV) {
  var norme = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };
  var rang = {};
  ((recommandationsIACV && recommandationsIACV.competencesAValoriser) || []).forEach(function (c, i) {
    var cle = norme(c && (c.competence || c.texte || c));
    if (cle && rang[cle] === undefined) { rang[cle] = i; }
  });
  var cles = Object.keys(rang);
  return liste.map(function (x, i) {
    var mot = norme(x), r = rang[mot];
    // « Préparation de commandes au scan » désigne aussi « Préparation de commandes ».
    if (r === undefined && mot) { cles.forEach(function (c) { if (c.indexOf(mot + ' ') === 0 && (r === undefined || rang[c] < r)) { r = rang[c]; } }); }
    return { x: x, r: r === undefined ? 1000 + i : r };
  })
    .sort(function (a, b) { return a.r - b.r; }).map(function (o) { return o.x; });
}

function composeurComposer(objetCV, profil, decisions, variantesChoisies, formatPage, theme, dossierSource, recommandationsIACV) {
  variantesChoisies = variantesChoisies || {};
  // TACHE (format Mini CV A5 -- Portrait, refonte) : branchement précoce,
  // avant toute la logique de stratégie/capacités/débordement A4 -- ce
  // format a ses propres capacites et sa propre repartition en colonnes
  // (composeurComposerA5Portrait ci-dessus), jamais celles d'A4.
  // TACHE (format Mini CV A5 -- Paysage, refonte) : reutilise desormais la
  // MEME composition que Portrait (contenu mobile, competences fusionnees
  // triees par pertinence) -- seul l'agencement (colonne centrale dediee
  // au bloc identite au lieu d'un bandeau) differe cote rendu.
  if (formatPage === 'A5-portrait' || formatPage === 'A5-paysage') {
    var compositionA5 = composeurComposerA5Portrait(objetCV, theme, dossierSource, recommandationsIACV);
    compositionA5.formatPage = formatPage;
    return compositionA5;
  }
  // TACHE (retour utilisateur : "A4 Détaillé et A4 Essentiel sont
  // identiques pour ce modèle") : formatPage n'etait jamais pris en
  // compte ici -- desormais, les capacites ET la longueur des missions
  // different reellement selon le format, meme principe que les 16
  // modeles existants (CAPACITES_A4_ESSENTIEL_CV, deja global, deja LA
  // reference partagee).
  var formatEssentiel = (formatPage === 'A4-essentiel');
  // TACHE (Projet XXL, "CV Intégral") : format nouveau, seul autorisant
  // 2 pages -- "aucune réduction A/B ne s'y applique" (doc Projet XXL).
  var estFormatIntegral = (formatPage === 'A4-integral');
  // TACHE (Projet XXL) : conditionne toute la logique spécifique à ce
  // thème plus bas (bloc mis en avant, séparation compétences
  // pro/comportementales, mécanisme A/B) -- theme.id n'est jamais
  // 'projetxxl' pour Sobre/Institutionnel/Moderne, donc ces branches
  // sont structurellement inatteignables pour eux.
  var estProjetXXL = !!(theme && theme.id === 'projetxxl');
  // TACHE (Projet XXL, mécanisme A/B/C) : réponse de la personne au
  // constat de dépassement -- n'existe que sur le thème Projet XXL
  // (theme.optionDebordement), donc toujours null pour les 3 autres
  // thèmes.
  var optionDebordement = (theme && theme.optionDebordement) || null;
  // TACHE (bouton ultime "1 page, lisible" -- levier "plus d'informations
  // s'il reste de la place") : INDEPENDANT de R005 (qui se base sur une
  // classification a priori du volume de texte, jamais une mesure du vide
  // reellement laisse sur la page rendue). Ce levier n'est jamais decide
  // par une regle du Rule Engine -- uniquement par le bouton ultime
  // (app.js), qui l'active, mesure REELLEMENT si le CV tient toujours sur
  // 1 page une fois la police agrandie, et revient en arriere sinon.
  // Jamais applique en CV Integral (deja son propre mecanisme dedie, R005
  // + bonus ligne plus bas).
  var tailleBonusActif = !!(theme && theme.tailleBonus);

  // Choisit une variante pour une rubrique, et trace TOUJOURS son origine
  // (contrat §5) : 'choix-utilisateur' si la personne l'a explicitement
  // demandée (mode avancé, pas encore construit), 'defaut-v1' sinon.
  function choisirVariante(rubrique, defaut) {
    var idChoisi = variantesChoisies[rubrique];
    var composant = composeurObtenirComposant(rubrique, idChoisi) || composeurObtenirComposant(rubrique, defaut);
    return { composant: composant, regle: idChoisi ? 'choix-utilisateur' : 'defaut-v1' };
  }

  var composantEnTete = choisirVariante('enTete', 'classique');
  // TACHE (composeur-theme-engine-conception.md §1, décision tranchée) :
  // "1 ou 2 colonnes" passe le test d'architecture (§0) -- s'applique à
  // l'identique quel que soit le contenu du CV, donc une propriété de
  // thème. L'en-tête ne porte plus cette responsabilité, il ne gère
  // désormais que sa propre présentation (photo, nom, coordonnées).
  // Repli sur 1 colonne si aucun thème n'est fourni (tests isolés,
  // filet de sécurité -- jamais un plantage).
  var nombreColonnes = (theme && theme.colonnes) || 1;

  // TACHE (contrat composeur-strategies-cv-v2.md, étape 3 + garde-fou
  // posé avant l'étape 3 : "les objets Strategie deviennent la source
  // unique de vérité") : R005 (composeurStrategies.js) decide desormais
  // l'ordre des rubriques -- R004 reste calculee dans `decisions`
  // (tracabilite complete, §7.3), mais n'est PLUS consultee ici pour
  // construire l'ordre. Ne jamais reconstruire ordreRubriques localement
  // -- toujours lire strategie.ordreRubriques tel quel.
  var decisionStrategie = (typeof COMPOSEUR_REGLE_R005 !== 'undefined') ? COMPOSEUR_REGLE_R005.appliquer(profil) : null;
  var strategieCV = (decisionStrategie && decisionStrategie.valeur) ||
    ((typeof strategieParId === 'function') ? strategieParId('chronologique') : null);

  // TACHE (Projet XXL, doc de conception : "garder l'existant du
  // Composeur tel quel... juste a integrer dans le panneau de reglages") :
  // theme.strategieForcee (Projet XXL uniquement -- undefined/falsy pour
  // les 3 autres themes, donc sans le moindre effet sur eux) permet a la
  // personne d'imposer une strategie precise, PAR-DESSUS la recommandation
  // automatique de R005 -- jamais a la place de son calcul (decisionStrategie
  // reste calculee normalement juste au-dessus, tracee telle quelle dans
  // `explications` plus bas : "le moteur conseille, la personne decide").
  // Garde-fou : strategieParId() retourne null pour un id inconnu -- dans
  // ce cas (ne devrait jamais arriver, deja valide en amont par
  // composeurAppliquerReglagesProjetXXL(), mais verifie ici aussi par
  // prudence), on retombe silencieusement sur la recommandation de R005,
  // jamais un plantage.
  if (estProjetXXL && theme.strategieForcee && typeof strategieParId === 'function') {
    var strategieImposee = strategieParId(theme.strategieForcee);
    if (strategieImposee) { strategieCV = strategieImposee; }
  }

  // 'enTete' est toujours dessine separement, en premier, par le Render
  // Engine (jamais dans la liste "principale") -- filtre ici. Les
  // rubriques dont aucun composant n'existe encore (ex. 'competencesCles'
  // du Mixte, etape 4, pas encore construite) sont egalement filtrees --
  // jamais un plantage, jamais un encart vide pour une rubrique non geree.
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
  // 'logiciels' ajouté aux rubriques supportées ET au repli sans stratégie --
  // sans ça, le filtre ci-dessous le retirerait de l'ordre décidé par R005.
  var RUBRIQUES_SUPPORTEES = ['profil', 'experiences', 'formations', 'competences', 'logiciels', 'competencesCles', 'langues', 'loisirsEngagements', 'competencesPersonnelles'];
  var ordreRubriquesPrincipales = strategieCV
    ? strategieCV.ordreRubriques.filter(function (r) { return RUBRIQUES_SUPPORTEES.indexOf(r) !== -1; })
    : ['profil', 'experiences', 'formations', 'competences', 'logiciels', 'langues', 'loisirsEngagements'];

  // TACHE (retour utilisateur : "profil et phrase d'accroche pourquoi sont
  // les memes ? j'ai le meme texte en double") : bug reel trouve -- la
  // phrase d'accroche de l'en-tete Projet XXL (_projetxxlConstruireEnTete,
  // composeurRender.js) et le bloc "Profil" du corps lisent tous les deux
  // EXACTEMENT le meme champ (objetCV.profil.profilIA/profilUtilisateur) --
  // aucune donnee ERIP ne distingue une "accroche courte" d'un "profil
  // complet". Plutot que d'afficher deux fois le meme texte, la rubrique
  // "profil" est retiree du corps UNIQUEMENT pour Projet XXL -- le texte
  // ne s'affiche alors qu'une seule fois, dans l'en-tete. Si une lettre de
  // motivation accompagne le CV (theme.lettreJointe), objetCV.profil est
  // deja vide a ce stade (voir composeurMoteur.js) : la rubrique aurait de
  // toute facon ete vide ici, ce retrait ne change donc rien dans ce cas
  // precis. Sobre/Institutionnel/Moderne, qui n'ont pas d'en-tete a
  // accroche, gardent leur bloc "Profil" intact -- comportement inchange.
  if (estProjetXXL) {
    ordreRubriquesPrincipales = ordreRubriquesPrincipales.filter(function (r) { return r !== 'profil'; });
  }

  // TACHE (retour utilisateur, revirement assume : "en 'Par competences'
  // je n'ai plus du tout le bloc Experience personnelle, meme avec de la
  // place disponible -- je dois les avoir") : "Centre d'interet" (loisirs)
  // et "Experience personnelle" (engagements + experiencesPersonnelles)
  // etaient jusqu'ici couples via une variable unique
  // (loisirsEngagementsPresent = 'loisirsEngagements' present dans
  // ordreRubriques de la strategie) -- la strategie "Par competences"
  // (STRATEGIES_CV, composeurStrategies.js) ne liste pas
  // 'loisirsEngagements' (pensee avant l'existence du bloc Projet XXL
  // "Experience personnelle", jamais connu de la strategie de contenu),
  // ce qui supprimait a tort les 2 blocs a la fois pour cette strategie.
  // Decision explicitement inversee ici : "Experience personnelle" ne
  // depend plus QUE du contenu reel (voir plus bas), plus de cette
  // variable -- supprimee, devenue inutile. "Centre d'interet" continue
  // de dependre naturellement de la presence de 'loisirsEngagements' dans
  // ordreRubriquesPrincipales/laterale (filtre plus haut), sans variable
  // separee necessaire.

  // TACHE (retour utilisateur : "le document fait 4 pages" -- bug reel,
  // pas une question de style) : les fonctions hauteurLignesEstimee()
  // existaient deja dans le registre (composeurComposants.js) mais
  // n'etaient JAMAIS appelees nulle part -- aucun plafond ne s'appliquait
  // donc reellement au contenu, contrairement au systeme des 16 modeles
  // (deja plafonne, ex. 5 experiences). Reutilise CAPACITES_A4_DETAILLE_CV
  // (formatA5CV.js, deja global, deja LA reference partagee pour ce
  // meme plafonnage ailleurs dans l'appli) plutot que d'inventer un
  // nouveau jeu de plafonds propre au Composeur.
  //
  // TACHE (Projet XXL, "CV Intégral") : quasiment aucun plafonnement --
  // 2 pages sont explicitement autorisées, "aucune réduction A/B ne s'y
  // applique" (doc Projet XXL). Une clé ABSENTE de "capacites" fait que
  // tout .slice(0, capacites.xxx) reçoit "undefined" comme borne, ce qui
  // renvoie le tableau COMPLET (comportement JS volontaire, pas un
  // oubli) -- vrai pour experiences/formations/langues/loisirs/
  // certifications/engagements, gardés intégralement.
  // TACHE (retour utilisateur : "compétences professionnelles et
  // comportementales, on s'arrête à 10 chacune -- le but c'est de
  // remplir un maximum, mais pas les compétences au-delà de ça") : SEULE
  // exception à "aucun plafonnement" -- competences/competencesPersonnelles
  // ont ici leur propre plafond FIXE, distinct de
  // COMPOSEUR_CAPACITES_A4_DETAILLE_CV (5/5) et de CAPACITES_A4_ESSENTIEL_CV
  // (6, fusionné) -- jamais relié au mécanisme de bonus (js/app.js,
  // essayerToutesRubriquesBonusSiPossible() l'exclut explicitement pour
  // ce format), une limite ferme, pas un point de départ à dépasser.
  // TACHE (retour utilisateur : "il y a une limite des compétences par
  // bloc ?") : CAPACITES_A4_DETAILLE_CV n'existe nulle part dans la base
  // ERIP (verifie) -- capacites devenait {} ici, donc SANS AUCUNE limite
  // en "A4 Détaillé" pour les 4 themes du Composeur. Corrige avec
  // COMPOSEUR_CAPACITES_A4_DETAILLE_CV (voir en tete de fichier -- nom
  // volontairement DISTINCT pour ne jamais interferer avec le pipeline
  // des 16 modeles classiques, qui reference le nom original ailleurs).
  // Mode fidele (voie 3 de « Reprendre mon CV ») : aucun plafond, tout ce que la personne a ecrit est place.
  var modeFidele = !!(objetCV && objetCV.meta && objetCV.meta.modeFidele);
  // CV « Complet » (decision de Denis, 20/12/2026) : TOUTES les competences, comme le mode fidele. L'ancienne limite de 10 datait du « CV Integral » sur 2 pages.
  var capacites = (modeFidele || estFormatIntegral)
    ? { competences: 99, competencesPersonnelles: 99 }
    : formatEssentiel
      ? ((typeof CAPACITES_A4_ESSENTIEL_CV !== 'undefined') ? CAPACITES_A4_ESSENTIEL_CV : {})
      : COMPOSEUR_CAPACITES_A4_DETAILLE_CV;
  // TACHE (bouton ultime, levier "expériences supplémentaires écartées
  // par la capacité") : clone AVANT toute modification -- capacites
  // reference un objet PARTAGE (COMPOSEUR_CAPACITES_A4_DETAILLE_CV /
  // CAPACITES_A4_ESSENTIEL_CV), jamais mute directement (corromprait
  // tous les CV generes ensuite, meme pour d'autres personnes). N'ajoute
  // le cout du clonage que si un bonus est reellement demande.
  // TACHE (retour utilisateur : "priorité à développer du contenu réel
  // non affiché avant de toucher au style -- savoir-être, loisirs,
  // certifications, formations, langues, engagements") : même clonage
  // defensif que capaciteExperiencesBonus, étendu à theme.bonusCapacites
  // (objet { rubrique: bonus }, voir composeurTheme.js) -- un seul bonus
  // par rubrique suffit à justifier le clonage, jamais recalculé sinon.
  var unBonusCapaciteActif = theme.bonusCapacites && Object.keys(theme.bonusCapacites).some(function (k) { return theme.bonusCapacites[k]; });
  if (estProjetXXL && (theme.capaciteExperiencesBonus || unBonusCapaciteActif)) {
    var capacitesEtendues = {};
    Object.keys(capacites).forEach(function (k) { capacitesEtendues[k] = capacites[k]; });
    capacitesEtendues.experiences = (capacitesEtendues.experiences || 0) + (theme.capaciteExperiencesBonus || 0);
    if (theme.bonusCapacites) {
      Object.keys(theme.bonusCapacites).forEach(function (cle) {
        if (theme.bonusCapacites[cle]) { capacitesEtendues[cle] = (capacitesEtendues[cle] || 0) + theme.bonusCapacites[cle]; }
      });
    }
    capacites = capacitesEtendues;
  }
  var competencesBrutes = objetCV.competences || {};
  var experiencesRetenues = (objetCV.experiences || []).slice(0, capacites.experiences);

  // TACHE (retour utilisateur : "le CV dépasse une page, adapter les
  // missions") : meme budget que celui applique aux 16 modeles existants
  // (voir construireObjetCVPourExport(), app.js) -- coherence entre les
  // deux systemes, meme raisonnement : plafonner le NOMBRE d'experiences
  // ne suffit pas si chaque mission est tres longue.
  // TACHE (retour utilisateur : "à nouveau trop grand", test réel converti
  // en PDF -- 1632 caractères de missions donnaient encore 2 pages) :
  // budget resserré. Le premier chiffre (1800) ne tenait pas assez
  // compte de l'espace pris par les AUTRES rubriques (en-tête, profil,
  // formations, compétences, langues, loisirs, engagements) sur la même
  // page -- les missions n'ont jamais toute la page pour elles seules.
  // TACHE (retour utilisateur : "A4 Essentiel identique à A4 Détaillé") :
  // budget nettement plus serre en Essentiel (une seule ligne resumee
  // par experience, meme esprit que les 16 modeles existants), pour une
  // vraie difference visible entre les deux formats.
  // TACHE (Projet XXL, "CV Intégral") : tout ce mécanisme de troncature
  // par caractères est désactivé -- aucune réduction n'a de sens sur un
  // format qui autorise justement le débordement sur 2 pages.
  // TACHE (retour utilisateur : "5-6 lignes par expérience, s'adapter au
  // nombre d'expériences, développer si la personne n'en a qu'une seule")
  // : pour Projet XXL UNIQUEMENT, remplace la troncature par CARACTERES
  // (bloc ci-dessous, désormais réservé aux 3 autres thèmes) par un
  // plafond en NOMBRE DE LIGNES de missions -- une phrase entière par
  // ligne (peut déborder sur 2 lignes physiques dans Word si elle est
  // longue, jamais coupée en plein mot comme le faisait _dnTronquerTexte).
  // "Peu d'expériences" compte le TOTAL pro + perso (Expérience
  // personnelle rivalise pour la même colonne principale) : seuils
  // retenus après discussion -- 1 au total = illimité, 2 = 6 lignes/exp,
  // 3+ = 5 lignes/exp (Détaillé) ; 1 = 3 lignes, 2+ = 1 ligne (Essentiel) ;
  // CV Intégral = 10 lignes fixes, jamais d'adaptation (page 2 déjà
  // autorisée explicitement pour ce format).
  if (estProjetXXL && !objetCV._regroupementExperiencesApplique) {
    var nombreExperiencesProBrutes = (objetCV.experiences || []).length;
    var nombreExperiencesPersoBrutes = (objetCV.experiencesPersonnelles || []).length + (objetCV.engagements || []).length;
    var totalExperiencesToutesConfondues = nombreExperiencesProBrutes + nombreExperiencesPersoBrutes;

    var lignesMaxParExperience;
    if (modeFidele) {
      lignesMaxParExperience = 99;
    } else if (estFormatIntegral) {
      lignesMaxParExperience = 10;
    } else if (formatEssentiel) {
      lignesMaxParExperience = (totalExperiencesToutesConfondues <= 1) ? 3 : 1;
    } else {
      // TACHE (retour utilisateur : "je manque de place depuis que j'ai
      // le bloc formation et expérience personnelle... on va réduire au
      // niveau des expériences professionnelles : 1 expérience = 5
      // missions, 2 expériences = 3 missions chacune, 3 expériences = 2
      // chacune, 4 expériences = 1 la plus importante") : basé
      // UNIQUEMENT sur le nombre d'expériences PROFESSIONNELLES (jamais
      // mélangé au personnel, qui suit sa propre logique ailleurs) --
      // remplace l'ancien calcul (mélangeant pro+perso, avec un cas
      // "illimité" pour 1 seule expérience au total) par cette
      // proportionnalité stricte, y compris pour une seule expérience
      // (5 missions maximum désormais, plus jamais illimité).
      // DECISION DE DENIS (2026-09-29, « oui, supprime la coupe fixe ») : plus AUCUNE coupe fixe en A4 Detaille. Cette regle
      // (1 = 5, 2 = 3, 3 = 2, 4+ = 1) datait de l'epoque du Word ; elle supprimait en silence des missions saisies (7 saisies,
      // 5 affichees) et le reglage « Missions par experience » ne pouvait pas les recuperer. Toutes les missions sont donc
      // gardees ; le CV n'est reduit ensuite QUE si la personne le demande (compteur, « Choisir ») ou si la mise en page
      // automatique (missionsAuto) constate un debordement. A4 Essentiel et Integral gardent leurs regles, plus haut.
      lignesMaxParExperience = Infinity;
      // TACHE (bouton ultime, levier "développer les missions tronquées") :
      // bonus independant, ajoute APRES le calcul normal par nombre
      // d'experiences -- jamais une nouvelle regle de proportionnalite,
      // juste un supplement teste reellement (app.js, test-et-repli) une
      // fois qu'il reste de la place. N'a de sens qu'en A4 Detaille
      // (Essentiel/Integral suivent leur propre logique fixe ci-dessus,
      // jamais concernee par ce bonus).
      lignesMaxParExperience += theme.missionsBonus || 0;
    }

    if (lignesMaxParExperience !== Infinity) {
      experiencesRetenues = experiencesRetenues.map(function (e) {
        if (!e.missions) { return e; }
        var lignesMission = e.missions.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
        if (lignesMission.length <= lignesMaxParExperience) { return e; }
        var copie = {};
        Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
        copie.missions = lignesMission.slice(0, lignesMaxParExperience).join('\n');
        return copie;
      });
    }
  } else if (!estFormatIntegral) {
    var BUDGET_MISSIONS_DETAILLE = formatEssentiel ? 90 : 1300;
    var totalMissions = experiencesRetenues.reduce(function (total, e) { return total + (e.missions ? e.missions.length : 0); }, 0);
    if (totalMissions > 0 && (formatEssentiel || totalMissions > BUDGET_MISSIONS_DETAILLE)) {
      var facteurReduction = formatEssentiel ? null : (BUDGET_MISSIONS_DETAILLE / totalMissions);
      experiencesRetenues = experiencesRetenues.map(function (e) {
        if (!e.missions) { return e; }
        // TACHE (retour utilisateur, format Essentiel) : chaque mission
        // tronquee a une longueur FIXE et courte (independante des autres
        // experiences) plutot qu'une repartition proportionnelle -- coherent
        // avec l'esprit "une ligne par experience" du format Essentiel.
        var longueurCible = formatEssentiel ? BUDGET_MISSIONS_DETAILLE : Math.max(100, Math.round(e.missions.length * facteurReduction));
        if (longueurCible >= e.missions.length) { return e; }
        var copie = {};
        Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
        copie.missions = (typeof _dnTronquerTexte === 'function') ? _dnTronquerTexte(e.missions, longueurCible) : e.missions.slice(0, longueurCible) + '…';
        return copie;
      });
    }
  }

  // TACHE (Projet XXL, mécanisme A/B/C, option B) : retire 1 ligne de
  // mission sur 3, jamais en coupant en plein milieu d'une ligne -- les
  // missions sont donc réduites par LIGNE (séparateur \n), pas par
  // caractère (contrairement à la troncature ci-dessus, qui reste le
  // filet de secours par défaut hors Projet XXL).
  //
  // TACHE (correction demandée : épargner la vraie expérience "mise en
  // avant", pas une réduction uniforme) : aucun champ explicite
  // "prioritaire" n'existe sur une expérience de l'objet CV normalisé
  // (vérifié dans app.js -- experiencesAMettreEnAvant ne sert qu'à
  // reporter une date confirmée par l'IA, jamais à marquer une priorité
  // d'affichage). En revanche, objetDecide.experiences (construit par
  // appliquerMoteurDecisionCV(), app.js) est rebâti dans l'ORDRE de
  // recommandationsGenerique.experiences -- lui-même dans l'ordre validé
  // par la personne à l'écran "Choisissez ce que l'IA propose" (voir
  // deciderListeObjets(), app.js : les éléments recommandés/choisis
  // sont toujours placés AVANT le reste du dossier, dans l'ordre de la
  // recommandation). La PREMIÈRE expérience du tableau est donc, par
  // construction du pipeline existant, la plus mise en avant -- c'est le
  // seul signal de priorité réellement disponible à cette couche, exploité
  // ici plutôt qu'une réduction uniforme : experiencesRetenues[0] (avant
  // toute troncature) est épargnée, la réduction porte uniquement sur
  // les suivantes.
  if (estProjetXXL && (optionDebordement === 'B' || optionDebordement === 'AB') && !estFormatIntegral) {
    // TACHE (retour utilisateur : "je clique sur Retirer des missions, je
    // compare 2 exports, absolument rien ne change" -- bug réel confirmé
    // en comparant 2 .docx réels au caractère près) : cause trouvée -- dès
    // que 3 expériences professionnelles ou plus existent, le plafond
    // appliqué PLUS HAUT (lignesMaxParExperience, ligne ~458) réduit déjà
    // chaque expérience à 1 seule ligne de mission AVANT que ce bloc ne
    // s'exécute. "Retirer 1 ligne sur 3" n'a alors plus rien à retirer
    // (lignes.length < 2, garde ci-dessous) -- un CV avec 4 expériences
    // (le cas exact signalé) retombe donc TOUJOURS sur ce no-op, quel que
    // soit le contenu réel. Ne remplace pas le retrait "1 sur 3" (toujours
    // tenté en premier, inchangé si suffisant) -- ajoute un 2e palier,
    // déclenché UNIQUEMENT quand le premier n'a rien pu retirer : retire
    // alors la ligne de mission restante EN ENTIER (garde le titre/dates,
    // seule la ligne de détail disparaît) -- même garde "jamais l'expérience
    // la plus mise en avant" (index === 0) que ci-dessus.
    experiencesRetenues = experiencesRetenues.map(function (e, index) {
      if (index === 0) { return e; } // experience la plus mise en avant, jamais reduite
      if (!e.missions) { return e; }
      var lignes = e.missions.split('\n').filter(function (l) { return l.trim(); });
      if (lignes.length < 2) {
        if (lignes.length === 0) { return e; } // deja vide, rien a faire
        var copieVidee = {};
        Object.keys(e).forEach(function (k) { copieVidee[k] = e[k]; });
        copieVidee.missions = '';
        return copieVidee;
      }
      var conservees = lignes.filter(function (_, i) { return (i + 1) % 3 !== 0; });
      var copie = {};
      Object.keys(e).forEach(function (k) { copie[k] = e[k]; });
      copie.missions = conservees.join('\n');
      return copie;
    });
  }

  // TACHE (retour utilisateur : "en Essentiel on peut fusionner pro et
  // comportementales en 1 bloc de 8, pas en Détaillé") : la fusion ne
  // s'applique QU'en A4 Essentiel, uniquement pour Projet XXL -- jamais
  // pour A4 Détaillé/CV Intégral (2 blocs séparés, comme construit
  // précédemment), jamais pour les 3 autres thèmes (qui n'ont de toute
  // façon jamais eu de séparation pro/comportementales à fusionner).
  var fusionnerCompetencesXXL = estProjetXXL && formatEssentiel;

  // TACHE (retour terrain de Denis 2026-09-21 : « Esprit d'équipe » deux fois
  // dans « Compétences comportementales ») : les listes de compétences
  // ci-dessous sont mises bout à bout depuis plusieurs sources (savoir-être
  // du dossier, compétences personnelles du module Découverte...) sans
  // jamais l'avoir été dédoublonnées, et le doublon prenait aussi une des
  // places du plafond. Dédoublonnage AVANT la coupe au plafond, dans
  // composeurDedoublonnage.js (brique commune, testée en Node). Repli sans
  // effet si ce fichier n'est pas chargé (comportement d'avant, jamais un
  // plantage).
  var dedoublonner = (typeof composeurDedoublonnerListe === 'function')
    ? composeurDedoublonnerListe
    : function (liste) { return liste; };

  var contenuRetenu = {
    experiences: experiencesRetenues,
    formations: (objetCV.formations || []).slice(0, capacites.formations),
    // TACHE (retour utilisateur : "bandeau de disponibilité -- retirer
    // permis/langues de leur emplacement habituel pour éviter le
    // doublon") : vide ici si le bandeau est actif -- suffit à faire
    // disparaître la rubrique "Langues" de son emplacement normal
    // (colonne latérale ou bloc combiné Formation+Langues en 1 colonne),
    // sans toucher composeurRender.js (même principe "vide = jamais
    // affiché" déjà en place partout ailleurs). Le permis, lui, est géré
    // séparément dans l'en-tête (composeurRender.js, _projetxxlConstruireEnTete).
    langues: theme.bandeauDisponibilite ? [] : (objetCV.langues || []).slice(0, capacites.langues),
    // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
    // dossier.logiciels (tableau de chaînes) est déjà normalisé dans
    // objetCV.logiciels (normaliserDonneesCV.js) -- simple passe-plat plafonné
    // ici, jamais une relecture de dossier en aval. Rubrique jamais affichée si
    // la liste est vide (garde-fou dans composeurRender.js, comme certifications).
    logiciels: (objetCV.logiciels || []).slice(0, capacites.logiciels),
    loisirs: (objetCV.loisirs || []).slice(0, capacites.loisirs),
    // TACHE (missions de loisir, retour utilisateur : "un centre d'intérêt
    // mis en avant... il faut aussi lui donner des missions") : simple
    // passage direct -- deja calcule par js/app.js (appliquerMoteurDecisionCV),
    // jamais recalcule ici. null si aucun loisir retenu (repli silencieux
    // sur l'affichage habituel, voir composeurRender.js).
    loisirRetenu: objetCV.loisirRetenu || null,
    engagements: (objetCV.engagements || []).slice(0, capacites.engagements),
    // TACHE (retour utilisateur : "CACES/titre pro = certification, doit
    // impérativement apparaître" -- bug réel, corrigé) : objetCV.
    // certifications n'était lu NULLE PART dans le Composeur (aucun des 4
    // thèmes) -- perte de contenu silencieuse, jamais signalée avant
    // aujourd'hui. Corrigé pour TOUS les thèmes (voir répartition plus
    // bas : intégré à "Formation" pour Projet XXL, section séparée pour
    // les 3 autres, comme le fait déjà le pipeline classique).
    certifications: (objetCV.certifications || []).slice(0, capacites.certifications),
    // TACHE (retour utilisateur : "compétences personnelles" -- bloc
    // additif, voir cv.md point 10) : déjà décidé et construit par
    // appliquerMoteurDecisionCV() (app.js), transmis tel quel ici --
    // jamais une seconde logique de déclenchement dans le Composeur.
    // TACHE (retour utilisateur : fusion en Essentiel pour Projet XXL) :
    // si fusionnerCompetencesXXL, ce contenu rejoint le bloc "competences"
    // fusionné plus bas (voir texte explicatif) -- reste vide ici pour
    // eviter tout doublon (jamais affiché deux fois).
    competencesPersonnelles: fusionnerCompetencesXXL
      ? []
      : dedoublonner(objetCV.competencesPersonnelles || []).slice(0, capacites.competences),
    // TACHE (Projet XXL, renommage + séparation actés dans le document
    // de conception) : "Compétences professionnelles" = savoir-faire +
    // savoirs UNIQUEMENT pour ce thème (savoir-être en est retiré, il
    // rejoint "Compétences comportementales" plus bas) -- les 16 modèles
    // classiques et Sobre/Institutionnel/Moderne continuent de fusionner
    // les 3 listes exactement comme avant, comportement inchangé.
    // TACHE (retour utilisateur : "8 en tout, pas 8 par bloc, pour
    // Essentiel") : cas fusionnerCompetencesXXL -- les 4 sources
    // (savoirFaire, savoirEtre, savoirs, competencesPersonnelles/
    // Découverte) rejoignent une SEULE liste, plafonnée par
    // COMPOSEUR_XXL_CAP_COMPETENCES_ESSENTIEL_FUSIONNE (8, dédié à ce cas
    // précis -- jamais CAPACITES_A4_ESSENTIEL_CV.competences, qui reste à
    // 6 pour tout le reste de l'application, jamais touché).
    // TACHE (retour utilisateur : "je veux quand même que ce bloc fusionné
    // puisse s'étendre s'il reste de la place, comme les autres rubriques") :
    // réutilise TEL QUEL le bonus "competencesPersonnelles" (theme.bonusCapacites,
    // voir essayerToutesRubriquesBonusSiPossible(), js/app.js) -- jamais
    // un 2e mécanisme de bonus dédié, juste une lecture supplémentaire de
    // celui qui existe déjà.
    competences: fusionnerCompetencesXXL
      ? dedoublonner((competencesBrutes.savoirFaire || []).concat(
          competencesBrutes.savoirEtre || [], competencesBrutes.savoirs || [], objetCV.competencesPersonnelles || []
        )).slice(0, COMPOSEUR_XXL_CAP_COMPETENCES_ESSENTIEL_FUSIONNE + ((theme.bonusCapacites && theme.bonusCapacites.competencesPersonnelles) || 0))
      : estProjetXXL
        ? _composeurOrdonnerParAssistant(dedoublonner((competencesBrutes.savoirFaire || []).concat(competencesBrutes.savoirs || [])), recommandationsIACV).slice(0, capacites.competences)
        : dedoublonner((competencesBrutes.savoirFaire || []).concat(competencesBrutes.savoirEtre || [], competencesBrutes.savoirs || [])).slice(0, capacites.competences),
    // TACHE (retour utilisateur : "combiner experiencesPersonnelles ET
    // engagements dans le bloc Expérience personnelle") : objetCV.
    // experiencesPersonnelles (dossier.experiencesPerso, SCHEMA_CV.md --
    // "bénévolat, entraide familiale, gestion du foyer", structuré
    // {intitule, detail}) est le VRAI champ dédié -- distinct
    // d'"engagements" (simple liste de phrases, "engagements associatifs/
    // citoyens"). Les deux alimentent desormais ensemble le bloc
    // "Expérience personnelle" (voir plus bas et composeurRender.js),
    // UNIQUEMENT pour Projet XXL -- les 16 modèles classiques et
    // Sobre/Institutionnel/Moderne ne lisent jamais ce champ ici.
    // Réutilise capacites.engagements comme budget commun aux 2 sources
    // fusionnées dans le même bloc visuel, à défaut d'une constante
    // dédiée à ce couple précis.
    experiencesPersonnelles: estProjetXXL
      ? (objetCV.experiencesPersonnelles || []).slice(0, capacites.engagements)
      : []
  };

  // TACHE (Projet XXL) : "Compétences comportementales" (renommage acté
  // de "Compétences personnelles") = savoir-être + le bloc "Compétences
  // personnelles" existant (objetCV.competencesPersonnelles, module
  // Découverte) -- fusionnés UNIQUEMENT pour ce thème. Les entrées
  // savoir-être sont ramenées à la même forme {competence} que celles du
  // module Découverte pour que composeurRender.js les dessine de façon
  // strictement identique, sans code de rendu dupliqué.
  // TACHE (retour utilisateur : "5 pro / 5 comportementales pour
  // Détaillé") : capacites.competencesPersonnelles (nouvelle clé, voir
  // COMPOSEUR_CAPACITES_A4_DETAILLE_CV en tête de fichier) remplace
  // capacites.competences ici -- les 2 blocs ont désormais chacun leur
  // propre plafond, jamais un total combiné. Cette branche ne s'exécute
  // plus du tout si fusionnerCompetencesXXL (Essentiel) : dans ce cas,
  // tout est déjà fusionné dans "competences" ci-dessus, ce bloc reste
  // vide (voir contenuRetenu.competencesPersonnelles plus haut).
  if (estProjetXXL && !fusionnerCompetencesXXL) {
    contenuRetenu.competencesPersonnelles = dedoublonner(
      (competencesBrutes.savoirEtre || [])
        .map(function (texte) { return { competence: texte }; })
        .concat(objetCV.competencesPersonnelles || [])
    ).slice(0, capacites.competencesPersonnelles);
  }

  // TACHE (lot moteur "La mise en page", sous-lot 4 -- Rubriques a afficher /
  // masquer) : point de centralisation unique. theme.rubriquesMasquees vient
  // de composeurAppliquerReglagesProjetXXL (reglagesProjetXXL.rubriques). On
  // vide la liste concernee : "vide = jamais affichee" est deja le contrat
  // (langues via bandeau, certifications, logiciels...). Le rendu et la
  // repartition en colonnes (plus bas) sont deja gardes par des tests
  // `.length`, rien d'autre a toucher. Le permis (en-tete) est gere par
  // theme.permisMasque, propage dans composition.permisMasque.
  var _rubMasq = (theme && theme.rubriquesMasquees) || {};
  if (_rubMasq.langues) { contenuRetenu.langues = []; }
  if (_rubMasq.certifications) { contenuRetenu.certifications = []; }
  if (_rubMasq.logiciels) { contenuRetenu.logiciels = []; }
  if (_rubMasq.loisirs) { contenuRetenu.loisirs = []; contenuRetenu.loisirRetenu = null; }
  if (_rubMasq.engagements) { contenuRetenu.engagements = []; }
  if (_rubMasq.experiencesPersonnelles) { contenuRetenu.experiencesPersonnelles = []; }

  // TACHE (chantier "stratégie 3 branches", cv.md point 15) : le vrai
  // regroupement thematique ("Accompagnement socio-professionnel",
  // "Animation de groupe"...) est desormais propose par l'IA elle-meme
  // (cv.md) et deja VALIDE en amont (appliquerMoteurDecisionCV, app.js --
  // chaque illustrePar y est deja verifie contre une experience reelle du
  // dossier). Ce fichier ne fait QUE dessiner ce qui lui est donne,
  // jamais de rapprochement par mots-clés ici (§3.1 du contrat, toujours
  // respecte). Re-filtre neanmoins illustrePar contre experiencesRetenues
  // (celles reellement affichees sur CE CV, deja plafonnees par
  // capacites plus haut) : une experience validee au niveau du dossier
  // entier pourrait avoir ete exclue de CE CV precis par la capacite.
  if (strategieCV && strategieCV.id === 'parCompetences' && (objetCV.competencesGroupeesParTheme || []).length) {
    function nomCorrespondAUneExperienceRetenue(nom) {
      return experiencesRetenues.some(function (e) {
        return (e.poste && correspond(e.poste, nom)) || (e.entreprise && correspond(e.entreprise, nom));
      });
    }
    var groupesRestants = capacites.competences;
    contenuRetenu.competencesGroupees = objetCV.competencesGroupeesParTheme.map(function (groupe) {
      if (groupesRestants <= 0) { return null; }
      var itemsRetenus = (groupe.items || []).slice(0, groupesRestants);
      groupesRestants -= itemsRetenus.length;
      return {
        theme: groupe.theme,
        items: itemsRetenus.map(function (item) {
          // Les experiences que L'ASSISTANT a associees a la competence, plus celles que LA PERSONNE a reliees elle-meme
          // (« Relier mes competences a mes experiences » : experience.competencesDemontrees, lu via experiencesQuiDemontrent()).
          var illustre = (item.illustrePar || []).filter(nomCorrespondAUneExperienceRetenue);
          if (typeof experiencesQuiDemontrent === 'function') {
            experiencesQuiDemontrent(item.texte, experiencesRetenues).forEach(function (e) {
              var nom = e.entreprise || e.poste;
              if (nom && illustre.indexOf(nom) === -1) { illustre.push(nom); }
            });
          }
          return {
            texte: item.texte,
            illustrePar: illustre
          };
        })
      };
    }).filter(function (g) { return g && g.items.length > 0; });
  }

  // TACHE (étape 3, contrat §3.1 -- décision tranchée : mode dégradé pour
  // tous les dossiers en V1, "Illustré par" réservé à l'étape 5 pour les
  // dossiers Découverte uniquement) : regroupement par nature
  // (technique/savoir-être) plutôt qu'une liste plate -- pas encore le
  // regroupement thématique fin ("Accompagnement socio-professionnel",
  // "Animation de groupe") qui demanderait le lien compétence↔expérience,
  // volontairement pas construit ici. Un vrai regroupement fonctionnel,
  // pas une promesse plus large que ce que les données permettent.
  //
  // TACHE (chantier "stratégie 3 branches", cv.md point 15) : REPLI
  // uniquement -- ce bloc ne s'exécute plus que si le bloc ci-dessus n'a
  // rien produit (objetCV.competencesGroupeesParTheme vide ou absent :
  // dossier généré avant ce chantier, ou IA n'ayant rien proposé
  // d'exploitable pour ce profil précis). Ancienne interaction non
  // tranchée (2 groupes fixes ne respectant pas les colonnes Pro/
  // Comportementales de Projet XXL) : concerne désormais uniquement ce
  // mode dégradé, plus le cas normal.
  // TACHE (retour Denis 2026-09-27, chantier "Mode de presentation" --
  // Phase 1) : ce mode degrade n'affichait jusqu'ici que les MOTS de
  // competence deja disponibles (Planification, Gestion de projet...),
  // jamais les missions -- aucune vraie difference avec la liste plate du
  // mode Chronologique. Denis : "il faut recuperer les missions qui sont
  // normalement source et base d'une competence pro et l'afficher... a la
  // place des simples mots... garder que les propositions les plus
  // pertinentes avec le poste vise et/ou l'experience vecue, aucun
  // doublon". Remplace l'ancien regroupement par nature (technique/savoir-
  // etre, simples mots) par une extraction des MISSIONS reelles des
  // experiences retenues -- dedupliquees (comparaison normalisee, sans
  // accents/casse/ponctuation) et classees par pertinence avec le metier
  // vise (meme mecanisme que COMPOSEUR_REGLE_R006 : metierParNom()/
  // correspond(), composeurStrategies.js), jamais un rapprochement par
  // mots-cles invente ici. Une seule liste (pas de sous-themes : aucune
  // donnee ne permet de les nommer correctement sans invention -- le
  // regroupement thematique fin reste reserve a l'IA elle-meme,
  // objetCV.competencesGroupeesParTheme, bloc juste au-dessus). Le
  // savoir-etre n'a jamais sa place ici (deja sa propre rubrique
  // "Competences comportementales", meme raison qu'avant ce chantier).
  if (strategieCV && strategieCV.id === 'parCompetences' && !(contenuRetenu.competencesGroupees && contenuRetenu.competencesGroupees.length)) {
    function normaliseeSansAccents(s) {
      return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var missionsBrutes = [];
    var vuesMissions = {};
    experiencesRetenues.forEach(function (exp) {
      String(exp.missions || '').split('\n').map(function (m) { return m.trim(); }).filter(Boolean).forEach(function (texte) {
        var cle = normaliseeSansAccents(texte);
        if (!cle || vuesMissions[cle]) { return; }
        vuesMissions[cle] = true;
        missionsBrutes.push({ texte: texte, exp: exp });
      });
    });
    var metierViseNomC15 = dossierSource && dossierSource.metierCible;
    var ficheMetierC15 = (metierViseNomC15 && typeof metierParNom === 'function') ? metierParNom(metierViseNomC15) : null;
    var motsCleFicheC15 = ficheMetierC15
      ? [].concat(ficheMetierC15.savoirFaire || [], ficheMetierC15.savoirEtre || [], ficheMetierC15.savoirs || [])
      : [];
    function pertinenteC15(item) {
      return motsCleFicheC15.length && typeof correspond === 'function' && motsCleFicheC15.some(function (m) { return correspond(item.texte, m); });
    }
    var pertinentesC15 = missionsBrutes.filter(pertinenteC15);
    var autresC15 = missionsBrutes.filter(function (x) { return pertinentesC15.indexOf(x) === -1; });
    var itemsMissions = pertinentesC15.concat(autresC15).slice(0, capacites.competences).map(function (x) {
      return { texte: x.texte, illustrePar: [x.exp.entreprise || x.exp.poste].filter(Boolean) };
    });
    contenuRetenu.competencesGroupees = itemsMissions.length ? [{ theme: '', items: itemsMissions }] : [];
  }

  // TACHE (étape 4, contrat §4) : bandeau "Compétences clés" de la
  // stratégie Mixte -- construit ICI (Composition Engine), via R006
  // (composeurStrategies.js), jamais recalculé dans le Render Engine.
  // objetCV.objectifProfessionnel sert de proxy pour le métier visé
  // (déjà la même valeur que dossier.metierCible dans la plupart des cas
  // -- le module Découverte l'y fait explicitement correspondre) --
  // reste une approximation assumée, pas un nouveau champ à faire
  // transiter jusqu'ici.
  if (strategieCV && strategieCV.id === 'mixte' && typeof COMPOSEUR_REGLE_R006 !== 'undefined') {
    var decisionCompetencesCles = COMPOSEUR_REGLE_R006.appliquer(competencesBrutes, objetCV.objectifProfessionnel);
    contenuRetenu.competencesCles = decisionCompetencesCles.valeur;
  }

  // TACHE (étape B2, "2 colonnes" -- chantier séparé du Theme Engine,
  // comme convenu) : "laterale" reste vide si nombreColonnes === 1
  // (comportement V1 inchangé, aucune régression). Sinon, répartit les
  // rubriques compatibles ('laterale' dans colonnesCompatibles, voir
  // composeurComposants.js -- jamais une rubrique qui ne le supporte pas,
  // comme 'profil'/'experiences') selon une préférence simple, cohérente
  // avec la convention déjà établie côté 16 modèles classiques : les
  // listes compactes (compétences, langues, loisirs) vont en colonne
  // latérale, le contenu qui a besoin de largeur (profil, expériences,
  // formations, bandeau de compétences clés) reste en colonne principale.
  //
  // TACHE (Projet XXL) : cette même liste de préférence sert aussi pour
  // Projet XXL -- correspond exactement à sa colonne latérale documentée
  // (Compétences professionnelles, Compétences comportementales, Centre
  // d'intérêt = 'competences', 'competencesPersonnelles',
  // 'loisirsEngagements'). 'langues' y reste également inclus par
  // cohérence avec le reste de l'app -- le document Projet XXL ne le
  // mentionne pas explicitement, ni pour l'inclure ni pour l'exclure ;
  // à confirmer si une exclusion était en réalité voulue.
  // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
  // 'logiciels' = liste compacte de mots -> colonne latérale, juste après
  // 'competences' et avant 'langues' (position validée avec Denis).
  var RUBRIQUES_PREFEREES_LATERALE = ['competences', 'logiciels', 'langues', 'loisirsEngagements', 'competencesPersonnelles'];
  var ordreRubriquesLaterales = [];
  if (nombreColonnes === 2) {
    ordreRubriquesPrincipales = ordreRubriquesPrincipales.filter(function (r) {
      var estPrefereeLaterale = RUBRIQUES_PREFEREES_LATERALE.indexOf(r) !== -1;
      var estCompatible = typeof composeurRubriqueCompatibleColonne === 'function'
        ? composeurRubriqueCompatibleColonne(r, 'laterale')
        : estPrefereeLaterale; // filet de securite si le registre n'est pas charge, jamais un plantage
      if (estPrefereeLaterale && estCompatible) { ordreRubriquesLaterales.push(r); return false; }
      return true;
    });
  }

  // TACHE (retour utilisateur : "compétences comportementales passent
  // avant centre d'intérêt... ordre : compétences pro > compétences
  // comportementales > centre d'intérêt") : l'ordre ci-dessus suit celui
  // de la stratégie de contenu (strategieCV.ordreRubriques,
  // composeurStrategies.js) -- jamais pensé pour respecter un ordre fixe
  // de colonne latérale. Pour Projet XXL uniquement, réordonne selon la
  // séquence fixe demandée -- un simple filtre sur une séquence de
  // référence (jamais une liste écrite en dur qui pourrait faire
  // apparaître une rubrique absente : seules celles réellement présentes
  // dans ordreRubriquesLaterales sont conservées, dans cet ordre).
  // L'effet "si aucune compétence pro, les comportementales remontent
  // naturellement en haut" découle directement de cet ordre fixe, sans
  // logique supplémentaire : dessinerRubrique() (composeurRender.js) ne
  // pousse aucun paragraphe pour une rubrique vide, le contenu suivant
  // dans la liste occupe donc naturellement la première place visible.
  // 'langues' n'apparaît dans aucune des 3 stratégies actuelles
  // (composeurStrategies.js) -- jamais présent dans la pratique
  // aujourd'hui, mais positionné ici par prudence si ça change un jour.
  if (estProjetXXL) {
    var ORDRE_LATERALE_XXL = ['competences', 'logiciels', 'langues', 'competencesPersonnelles', 'loisirsEngagements'];
    ordreRubriquesLaterales = ORDRE_LATERALE_XXL.filter(function (r) { return ordreRubriquesLaterales.indexOf(r) !== -1; });
  }

  // Ajustement 1 : repartition EXPLICITE par colonne. "laterale" reste
  // vide en V1 (nombreColonnes === 1) -- cette forme ne changera plus
  // quand une variante d'en-tete a sidebar sera ajoutee, seule la
  // logique qui REMPLIT "laterale" evoluera alors.
  var repartitionColonnes = {
    principale: ordreRubriquesPrincipales,
    laterale: ordreRubriquesLaterales
  };

  // TACHE (retour utilisateur : "mélange entre loisirs et centre
  // d'intérêt, j'ai des savoir-être/engagements qui apparaissent dans
  // centre d'intérêt") : bug/confusion reel -- 'loisirsEngagements'
  // (positionne ci-dessus, comportement INCHANGE pour Sobre/
  // Institutionnel/Moderne) melangeait Loisirs ET Engagements sous un
  // meme slot, parfois en colonne laterale. Pour Projet XXL uniquement,
  // ce slot ne porte desormais QUE les loisirs (voir composeurRender.js,
  // titre "Centre d'intérêt", TOUJOURS en colonne laterale en 2 colonnes
  // -- jamais deplacable via "mis en avant", conformement a la demande
  // "le bloc centre d'intérêt restera à gauche"). Les engagements
  // rejoignent un NOUVEAU slot 'experiencesPersonnelles' ("Expérience
  // personnelle"), ajoute ici manuellement (jamais connu de la strategie
  // de contenu/composeurStrategies.js, qui ignore cet id) -- TOUJOURS en
  // colonne PRINCIPALE, jamais laterale, et eligible au bloc mis en avant
  // comme n'importe quelle autre rubrique de cette colonne (voir plus
  // bas) : "si quelque chose d'exceptionnel", la personne peut le faire
  // remonter en tete.
  // TACHE (bug corrige, voir commentaire plus haut) : depend desormais
  // UNIQUEMENT du contenu reel, jamais de la presence d'un autre slot
  // ('loisirsEngagements') dans une strategie qui l'ignore.
  if (estProjetXXL &&
    (contenuRetenu.engagements.length || contenuRetenu.experiencesPersonnelles.length)) {
    repartitionColonnes.principale.push('experiencesPersonnelles');
  }

  // TACHE (retour utilisateur : "CACES/titre pro = certification, doit
  // impérativement apparaître") : POUR PROJET XXL, les certifications
  // sont intégrées DIRECTEMENT dans le rendu de la rubrique 'formations'
  // (voir composeurRender.js) -- jamais une rubrique séparée ici, comme
  // demandé explicitement ("intégrer la partie Formation"). Pour les 3
  // AUTRES thèmes (Sobre/Institutionnel/Moderne), en revanche, une
  // rubrique 'certifications' à part est injectée ici -- jamais connue de
  // la stratégie de contenu (composeurStrategies.js, qui ignore cet id,
  // comme 'experiencesPersonnelles' ci-dessus), positionnée juste après
  // 'formations' pour rester logiquement groupée, cohérent avec la
  // convention déjà utilisée par le pipeline des 16 modèles classiques
  // (section "Certifications" séparée).
  if (!estProjetXXL && contenuRetenu.certifications.length) {
    var indexFormationsPourCertifs = repartitionColonnes.principale.indexOf('formations');
    if (indexFormationsPourCertifs !== -1) {
      repartitionColonnes.principale.splice(indexFormationsPourCertifs + 1, 0, 'certifications');
    } else {
      repartitionColonnes.principale.push('certifications');
    }
  }

  // TACHE (retour utilisateur : "on va travailler l'option 1 colonne...
  // ordre absolu : compétences, expériences pro, expérience
  // personnelle, formation+langues, centre d'intérêt") : pour Projet XXL
  // en 1 colonne UNIQUEMENT, remplace ENTIÈREMENT l'ordre issu de la
  // stratégie de contenu (composeurStrategies.js, pensé pour la
  // répartition 2 colonnes) par cet ordre fixe explicitement validé --
  // jamais pour les 3 autres thèmes (qui gardent leur propre logique 1
  // colonne existante, inchangée), jamais pour Projet XXL en 2 colonnes
  // (tout ce qui précède reste la seule logique utilisée dans ce cas).
  // 'competencesCombinees' et 'formationLangues' sont 2 NOUVELLES
  // rubriques synthétiques (jamais connues de la stratégie de contenu,
  // même principe que 'experiencesPersonnelles'/'certifications' plus
  // haut) -- dessinées côte à côte par composeurRender.js (tableau à 2
  // cellules), avec repli automatique en bloc plein-largeur si un seul
  // des deux côtés a du contenu (voir composeurRender.js -- "si un bloc
  // est vide, on ne le met pas, optimiser l'espace").
  if (estProjetXXL && nombreColonnes === 1) {
    var ordre1Colonne = [];
    if (contenuRetenu.competences.length || (contenuRetenu.competencesPersonnelles && contenuRetenu.competencesPersonnelles.length)) {
      ordre1Colonne.push('competencesCombinees');
    }
    // TACHE (rubrique « Logiciels et outils » dédiée, décision Denis 2026-08-28) :
    // en 1 colonne, juste après le bloc compétences combiné, avant les
    // expériences -- rubrique à part entière (jamais fondue dans les compétences).
    if (contenuRetenu.logiciels && contenuRetenu.logiciels.length) { ordre1Colonne.push('logiciels'); }
    if (contenuRetenu.experiences.length) { ordre1Colonne.push('experiences'); }
    if (contenuRetenu.experiencesPersonnelles.length || contenuRetenu.engagements.length) { ordre1Colonne.push('experiencesPersonnelles'); }
    if (contenuRetenu.formations.length || contenuRetenu.certifications.length || contenuRetenu.langues.length) { ordre1Colonne.push('formationLangues'); }
    if (contenuRetenu.loisirs.length) { ordre1Colonne.push('loisirsEngagements'); }
    repartitionColonnes.principale = ordre1Colonne;
    repartitionColonnes.laterale = [];
  }

  // TACHE (retour utilisateur : "l'engagement/le savoir-faire non retenu
  // se retrouve collé après les missions détaillées de l'autre, sans
  // rapport visible") : sépare l'élément CHOISI par l'IA
  // (`retenuMiseEnAvant`, posé par js/app.js) des éléments NON retenus --
  // désormais commun aux 2 modes de colonnes (extrait ici, avant la
  // branche 2 colonnes qui suit plus bas, pour ne jamais dupliquer cette
  // logique). En 2 colonnes, les non-retenus partent à gauche (voir plus
  // bas, repartitionColonnes.laterale) ; en 1 colonne (pas de colonne
  // latérale où les envoyer), ils restent dans le même bloc mais
  // composeurRender.js leur donne chacun un petit sous-titre par type
  // ("Engagement"/"Savoir-faire personnel") pour ne pas les confondre
  // avec l'élément développé -- voir sa propre documentation. Uniquement
  // si le bloc "Expérience personnelle" est bien présent -- sinon rien à
  // séparer, repli sur le comportement fusionné existant, inchangé
  // (dossiers sans cette recommandation IA, ou aucun élément retenu).
  if (estProjetXXL && repartitionColonnes.principale.indexOf('experiencesPersonnelles') !== -1) {
    var expPersoPourSplit = contenuRetenu.experiencesPersonnelles || [];
    var engagementsPourSplit = contenuRetenu.engagements || [];
    var estRetenu = function (e) { return !!(e && typeof e === 'object' && e.retenuMiseEnAvant); };
    var uneRetenueExiste = expPersoPourSplit.some(estRetenu) || engagementsPourSplit.some(estRetenu);
    if (uneRetenueExiste) {
      var expPersoNonRetenues = expPersoPourSplit.filter(function (e) { return !estRetenu(e); });
      var engagementsNonRetenus = engagementsPourSplit.filter(function (e) { return !estRetenu(e); });
      contenuRetenu.experiencesPersonnelles = expPersoPourSplit.filter(estRetenu);
      contenuRetenu.engagements = engagementsPourSplit.filter(estRetenu);
      contenuRetenu.savoirFairePersonnelNonRetenu = expPersoNonRetenues;
      contenuRetenu.engagementNonRetenu = engagementsNonRetenus;
      // TACHE : uniquement en 2 colonnes -- ces 2 rubriques ne sont
      // poussées en colonne latérale que là où une colonne latérale
      // existe reellement (voir plus bas). En 1 colonne, ces memes
      // listes restent lues directement par composeurRender.js pour un
      // rendu INLINE (sous-titres), jamais en rubrique separee.
      if (nombreColonnes === 2) {
        if (expPersoNonRetenues.length) { repartitionColonnes.laterale.push('savoirFairePersonnelNonRetenu'); }
        if (engagementsNonRetenus.length) { repartitionColonnes.laterale.push('engagementNonRetenu'); }
      }
    }
  }

  // TACHE (Projet XXL, "Mise en avant") : mécanisme HISTORIQUE (un seul
  // bloc, toujours vers la colonne principale) -- conservé TEL QUEL mais
  // désormais réservé au mode 1 COLONNE uniquement (là où "colonne
  // principale" et "la page entière" sont la même chose, voir plus haut
  // -- ordre1Colonne). Pas d'agrandissement de taille (décision finale
  // actée dans le document -- le simple fait d'être premier suffit).
  // GARDE-FOU testé et exigé : un bloc VIDE ne peut jamais être
  // sélectionné -- vérifié ici contre le contenu réel déjà plafonné
  // (contenuRetenu), jamais contre objetCV brut. Si le bloc est vide,
  // ignoré silencieusement (le CV garde son ordre normal), jamais une
  // exception.
  if (estProjetXXL && nombreColonnes === 1 && theme.blocMisEnAvant) {
    var blocMisEnAvant = theme.blocMisEnAvant;
    var blocEstVide = true;
    if (blocMisEnAvant === 'experiences') { blocEstVide = !contenuRetenu.experiences.length; }
    else if (blocMisEnAvant === 'formations') { blocEstVide = !contenuRetenu.formations.length; }
    else if (blocMisEnAvant === 'langues') { blocEstVide = !contenuRetenu.langues.length; }
    else if (blocMisEnAvant === 'competencesCles') { blocEstVide = !(contenuRetenu.competencesCles && contenuRetenu.competencesCles.length); }
    else if (blocMisEnAvant === 'competencesPersonnelles') { blocEstVide = !(contenuRetenu.competencesPersonnelles && contenuRetenu.competencesPersonnelles.length); }
    else if (blocMisEnAvant === 'experiencesPersonnelles') {
      blocEstVide = !(contenuRetenu.engagements.length || contenuRetenu.experiencesPersonnelles.length);
    }
    else if (blocMisEnAvant === 'competences') {
      blocEstVide = !(contenuRetenu.competences.length || (contenuRetenu.competencesGroupees && contenuRetenu.competencesGroupees.length));
    } else if (blocMisEnAvant === 'profil') {
      blocEstVide = !((objetCV.profil && (objetCV.profil.profilIA || objetCV.profil.profilUtilisateur)));
    }
    // TACHE (retour utilisateur : "1 colonne -- je vais les appeler
    // simplement des compétences") : bloc combiné pro+comportementales,
    // UNIQUEMENT proposable/pertinent en 1 colonne -- vide seulement si
    // les DEUX côtés sont vides.
    else if (blocMisEnAvant === 'competencesCombinees') {
      blocEstVide = !(contenuRetenu.competences.length || (contenuRetenu.competencesPersonnelles && contenuRetenu.competencesPersonnelles.length));
    }
    // TACHE (retour utilisateur : "1 colonne -- Formation+Langues côte à
    // côte") : bloc combiné, UNIQUEMENT proposable en 1 colonne -- vide
    // seulement si Formation ET Langues sont vides.
    else if (blocMisEnAvant === 'formationLangues') {
      blocEstVide = !((contenuRetenu.formations && contenuRetenu.formations.length) ||
        (contenuRetenu.certifications && contenuRetenu.certifications.length) ||
        (contenuRetenu.langues && contenuRetenu.langues.length));
    }

    if (!blocEstVide) {
      repartitionColonnes.principale = repartitionColonnes.principale.filter(function (r) { return r !== blocMisEnAvant; });
      repartitionColonnes.laterale = repartitionColonnes.laterale.filter(function (r) { return r !== blocMisEnAvant; });
      repartitionColonnes.principale.unshift(blocMisEnAvant);
    }
  }

  // TACHE (retour utilisateur : "je ne pense pas que remonter le bloc
  // compétences comportementales [vers la colonne principale] soit une
  // bonne idée... la chose la plus simple c'est d'avoir la possibilité
  // de mettre en avant les blocs souhaités sur les DEUX colonnes") :
  // revient sur le mécanisme précédent (traversée systématique vers la
  // colonne principale) -- pour le mode 2 COLONNES uniquement, DEUX
  // sélecteurs INDÉPENDANTS, un par colonne, qui ne font QUE réordonner
  // à l'intérieur de leur PROPRE colonne -- plus jamais de traversée
  // gauche/droite. "Si vide = pas d'option" découle directement du test
  // d'appartenance à la liste réelle de la colonne (déjà filtrée sur du
  // contenu non-vide plus haut) -- jamais besoin d'un garde-fou séparé
  // par identifiant comme l'ancien mécanisme.
  if (estProjetXXL && nombreColonnes === 2) {
    // TACHE (retour utilisateur : "certaines informations courtes de la
    // colonne de droite puissent passer à gauche, pour un visuel plus
    // équilibré") : déplacement RÉEL entre colonnes -- contrairement à
    // blocMisEnAvantGauche/Droite plus bas (qui ne font que réordonner
    // À L'INTÉRIEUR d'une colonne déjà fixée, jamais entre les 2, voir
    // leur .indexOf() qui exige la présence PRÉALABLE dans cette même
    // colonne). Fait AVANT ce passage-là exprès, pour que
    // blocMisEnAvantDroite==='formations' (si jamais actif en même
    // temps) retombe silencieusement en no-op plutôt que de planter --
    // le déplacement automatique l'emporte, cas limite jugé acceptable
    // (theme.formationsDeplaceesGauche n'est de toute façon jamais
    // activé par une vraie personne, seulement par le bouton "1 page,
    // lisible"). dessinerRubrique() (composeurRender.js) accepte déjà
    // "colonne" en paramètre pour CHAQUE rubrique, "formations" y
    // compris -- aucun nouveau rendu à écrire, seul le déplacement dans
    // repartitionColonnes suffit.
    // TACHE (retour utilisateur : "formation, certification, engagements
    // -- les petites rubriques doivent pouvoir passer a gauche, pas
    // seulement Formations") : generalise -- theme.blocDroiteDeplaceGauche
    // porte desormais le NOM de la rubrique a deplacer (candidat unique a
    // la fois, choisi par essayerRequilibrageFormationsAutomatique/
    // essayerRequilibrageColonnesSiPossible parmi CANDIDATS_DROITE_VERS_GAUCHE_XXL,
    // js/app.js), jamais seulement 'formations' en dur.
    if (theme.blocDroiteDeplaceGauche && repartitionColonnes.principale.indexOf(theme.blocDroiteDeplaceGauche) !== -1) {
      repartitionColonnes.principale = repartitionColonnes.principale.filter(function (r) { return r !== theme.blocDroiteDeplaceGauche; });
      repartitionColonnes.laterale.push(theme.blocDroiteDeplaceGauche);
    }
    // TACHE (retour utilisateur : "la colonne de gauche est trop dense,
    // ça laisse un trou considérable à droite") : mécanisme INVERSE du
    // précédent -- déplacement réel d'un bloc de compétences depuis la
    // colonne latérale vers la principale (jamais 'loisirsEngagements',
    // qui reste toujours à gauche, voir plus haut). Même position dans
    // le fichier, pour la même raison (retombe en no-op silencieux si
    // blocMisEnAvantGauche visait ce même bloc, jamais un plantage).
    if (theme.blocLateralDeplaceDroite && repartitionColonnes.laterale.indexOf(theme.blocLateralDeplaceDroite) !== -1) {
      repartitionColonnes.laterale = repartitionColonnes.laterale.filter(function (r) { return r !== theme.blocLateralDeplaceDroite; });
      repartitionColonnes.principale.push(theme.blocLateralDeplaceDroite);
    }
    // TACHE (retour utilisateur : "si les compétences comportementales
    // passent à droite, je veux compétences professionnelles en 1er,
    // suivi des formations et diplômes à condition qu'elles soient
    // développées (avec missions), suivies par Engagement et Centre
    // d'intérêt en dernier") : les deux ajustements ci-dessus ajoutent
    // 'formations' (via .push, donc toujours en dernière position) ou
    // retirent une rubrique de la latérale -- sans jamais reconsidérer
    // l'ORDRE final. Réordonne ici une dernière fois selon une séquence
    // fixe, un simple filtre sur ce qui est réellement présent (jamais
    // une liste écrite en dur qui ferait apparaître une rubrique absente),
    // pour que 'formations' ne se retrouve jamais après 'loisirsEngagements'
    // (Centre d'intérêt) juste parce qu'il a été ajouté après coup.
    // 'experiencesPersonnelles' (Engagement) est TOUJOURS en colonne
    // principale à ce jour (voir plus bas) -- inclus ici par prudence,
    // sans effet tant qu'aucun mécanisme ne le fait passer en latérale.
    if (estProjetXXL) {
      var formationDeveloppee = (theme.blocMisEnAvant === 'formations') ||
        (theme.blocMisEnAvantGauche === 'formations') || (theme.blocMisEnAvantDroite === 'formations');
      var ORDRE_LATERALE_FINAL_XXL = formationDeveloppee
        ? ['competences', 'logiciels', 'langues', 'formations', 'competencesPersonnelles', 'experiencesPersonnelles', 'loisirsEngagements']
        : ['competences', 'logiciels', 'langues', 'competencesPersonnelles', 'experiencesPersonnelles', 'formations', 'loisirsEngagements'];
      repartitionColonnes.laterale = ORDRE_LATERALE_FINAL_XXL.filter(function (r) { return repartitionColonnes.laterale.indexOf(r) !== -1; });
    }
    // TACHE : présence dans repartitionColonnes.laterale/.principale ne
    // suffit PAS à garantir un contenu réel (la stratégie de contenu,
    // composeurStrategies.js, peut lister une rubrique même vide) --
    // vérification explicite du contenu réel en plus, même esprit que
    // l'ancien garde-fou par identifiant.
    var blocGaucheAContenuReel = function (id) {
      if (id === 'competences') { return !!contenuRetenu.competences.length; }
      if (id === 'competencesPersonnelles') { return !!(contenuRetenu.competencesPersonnelles && contenuRetenu.competencesPersonnelles.length); }
      if (id === 'loisirsEngagements') { return !!contenuRetenu.loisirs.length; }
      return false;
    }
    var blocDroiteAContenuReel = function (id) {
      if (id === 'experiences') { return !!contenuRetenu.experiences.length; }
      if (id === 'formations') { return !!(contenuRetenu.formations.length || contenuRetenu.certifications.length); }
      if (id === 'experiencesPersonnelles') { return !!(contenuRetenu.experiencesPersonnelles.length || contenuRetenu.engagements.length); }
      return false;
    }
    // TACHE (retour utilisateur : "si je mets en avant les compétences
    // comportementales, le texte déplacé à droite par le réequilibrage
    // automatique doit revenir à gauche tout en haut -- et ce qui occupe
    // la gauche à sa place [Formations] doit repartir à droite") : la
    // mise en avant EXPLICITE de la personne l'emporte toujours sur le
    // réequilibrage automatique (blocLateralDeplaceDroite, juste
    // au-dessus) -- jamais l'inverse. Fusionne les 2 cas (bloc déjà à
    // gauche : simple réordonnancement ; bloc renvoyé à droite par
    // l'automatisme : rapatriement + échange avec Formations) en un seul
    // mécanisme, plutôt que 2 vérifications séparées comme avant --
    // 'loisirsEngagements' n'est de toute façon jamais déplacé vers la
    // droite (exclu de CANDIDATS_LATERAL_VERS_DROITE_XXL, js/app.js),
    // donc pour lui ce n'est jamais qu'un simple réordonnancement.
    if (theme.blocMisEnAvantGauche && blocGaucheAContenuReel(theme.blocMisEnAvantGauche)) {
      var blocGaucheVoulu = theme.blocMisEnAvantGauche;
      var blocGaucheEtaitADroite = repartitionColonnes.principale.indexOf(blocGaucheVoulu) !== -1;
      if (blocGaucheEtaitADroite || repartitionColonnes.laterale.indexOf(blocGaucheVoulu) !== -1) {
        repartitionColonnes.principale = repartitionColonnes.principale.filter(function (r) { return r !== blocGaucheVoulu; });
        repartitionColonnes.laterale = repartitionColonnes.laterale.filter(function (r) { return r !== blocGaucheVoulu; });
        repartitionColonnes.laterale.unshift(blocGaucheVoulu);
        // Libère de la place à gauche : "Formations" (seul contenu que le
        // mécanisme symétrique formationsDeplaceesGauche peut avoir fait
        // migrer vers la gauche) repart à droite, jamais gardé à côté du
        // bloc mis en avant.
        if (blocGaucheEtaitADroite && repartitionColonnes.laterale.indexOf('formations') !== -1) {
          repartitionColonnes.laterale = repartitionColonnes.laterale.filter(function (r) { return r !== 'formations'; });
          repartitionColonnes.principale.push('formations');
        }
      }
    }
    if (theme.blocMisEnAvantDroite && repartitionColonnes.principale.indexOf(theme.blocMisEnAvantDroite) !== -1 && blocDroiteAContenuReel(theme.blocMisEnAvantDroite)) {
      repartitionColonnes.principale = repartitionColonnes.principale.filter(function (r) { return r !== theme.blocMisEnAvantDroite; });
      repartitionColonnes.principale.unshift(theme.blocMisEnAvantDroite);
    }
  }

  // R007 (echelle) + R003 (plancher dur, jamais contourne).
  var echelle = decisions.echelleTaillePolice.valeur;
  // TACHE (Projet XXL, mécanisme A/B/C, option A) : réduction modeste
  // (~17%) validée empiriquement par le document de conception comme
  // suffisante sur le cas-limite testé (réduction ~5% jugée
  // insuffisante). Jamais appliquée en CV Intégral (aucune réduction
  // n'y a de sens).
  // TACHE (retour utilisateur : "je clique sur Réduire la police, je
  // compare 2 exports, absolument rien ne change" -- bug réel confirmé en
  // comparant 2 .docx réels au caractère près) : le calcul ci-dessous
  // (Math.max(decisions.tailleMinPolice.valeur, Math.round(11 * echelle)))
  // clampe DÉJÀ 11 * 1 (echelle neutre, cas courant -- aucun bonus densité
  // "faible") à 12pt (R003) AVANT toute réduction -- 11 * 0.83 ≈ 9pt
  // retombe ENCORE sur ce même plancher de 12pt une fois clampé : les deux
  // calculs donnent exactement 12pt, aucune différence visible, quel que
  // soit le contenu. R003 reste un plancher dur pour toute génération
  // AUTOMATIQUE (jamais touché ici) -- mais un clic EXPLICITE sur ce
  // bouton doit avoir un effet réel (accord explicite de l'utilisateur) :
  // plancher distinct, plus bas, réservé à ce seul cas.
  var reductionPoliceExplicite = estProjetXXL && (optionDebordement === 'A' || optionDebordement === 'AB') && !estFormatIntegral;
  if (reductionPoliceExplicite) { echelle = echelle * 0.83; }
  // TACHE (bouton ultime, levier "plus d'informations") : +8%, modeste et
  // volontairement independant du -17% de l'option A ci-dessus (les deux
  // pourraient en theorie coexister si un futur usage le justifie, mais
  // en pratique le bouton ultime ne les active jamais ensemble -- voir
  // app.js, activerMiseEnFormeUltimeXXL). Jamais en dessous du plancher
  // R003 (verifie plus loin, inchange).
  if (estProjetXXL && tailleBonusActif && !estFormatIntegral) { echelle = echelle * 1.08; }
  // TACHE (Projet XXL, "CV Intégral", règle NON CALIBRÉE EMPIRIQUEMENT --
  // le document de conception le précise explicitement) : première
  // version prudente -- si le contenu est notablement léger (densité
  // "faible", déjà calculée en couche ①, voir composeurProfil.js),
  // agrandit légèrement la police plutôt que laisser un grand vide en
  // page 2. Coefficient volontairement modeste (sous le +15% déjà
  // utilisé par R007 pour un contenu "faible" en 1 page) tant qu'aucun
  // test réel n'a calibré cette règle -- À AJUSTER dès que des cas
  // réels auront été vérifiés, comme le reste du mécanisme A/B/C.
  if (estProjetXXL && estFormatIntegral && profil.densite === 'faible') { echelle = echelle * 1.1; }
  // TACHE (retour utilisateur : "trop d'espace... si peu de contenu,
  // agrandir la police et mieux agencer le contenu dans la page") :
  // R007 (composeurRegles.js) applique déjà un bonus GÉNÉRIQUE de +15%
  // pour une densité "faible", partagé par les 4 thèmes -- mais mesuré
  // empiriquement (PDF réel, LibreOffice, pdftotext -bbox) sur un cas
  // clairsemé réaliste : même avec ce bonus (13pt au lieu de 11), le
  // contenu ne remplissait que la moitié de la page (y≈420 sur ~786pt
  // utiles). Bonus ADDITIONNEL, exclusif à Projet XXL en A4 Détaillé
  // (jamais pour les 3 autres thèmes, qui gardent le seul bonus
  // générique de R007, ni pour Essentiel/Intégral qui ont leurs propres
  // règles) -- calibré empiriquement (voir tests) à +15% supplémentaire
  // (compose avec R007 : 1.15 × 1.15 ≈ 1.32 au total), au-delà duquel le
  // texte devenait visuellement trop gros pour un CV professionnel.
  var estDetaille = estProjetXXL && !estFormatIntegral && !formatEssentiel;
  // TACHE : calibrage empirique (PDF réel, LibreOffice, pdftotext -bbox) --
  // 1.15 supplémentaire (échelle totale ≈1.32, police ≈15pt) fait passer
  // le remplissage d'un cas clairsemé réaliste de 50% à 59% de la zone
  // utile. Testé aussi à 1.3 (échelle ≈1.5, police ≈16pt) : seulement
  // 63%, un gain marginal de 4 points pour une police déjà disproportionnée
  // pour un CV professionnel (le corps de texte standard reste 10-12pt) --
  // limite réelle de ce levier a elle seule, retenue ici. Le reste du
  // remplissage passe par espacementExtra ci-dessous, pas par une police
  // encore plus grande.
  if (estDetaille && profil.densite === 'faible') { echelle = echelle * 1.15; }
  // TACHE (retour utilisateur, suite du plancher R003 ci-dessus) : 10.5pt
  // choisi avec l'utilisateur (fourchette 10.5-11pt proposée, validée) --
  // reste raisonnablement lisible (à peine sous le standard 11-12pt), tout
  // en garantissant un vrai effet visuel au clic. Ne s'applique QUE sur
  // demande explicite (reductionPoliceExplicite) -- toute génération
  // automatique/par défaut garde R003 (12pt) intact, inchangé.
  var PLANCHER_POLICE_REDUCTION_EXPLICITE = 10.5;
  var plancherPoliceActif = reductionPoliceExplicite ? PLANCHER_POLICE_REDUCTION_EXPLICITE : decisions.tailleMinPolice.valeur;
  var taillePoliceCorps = Math.max(plancherPoliceActif, Math.round(11 * echelle));

  // TACHE (retour utilisateur, suite) : la seule taille de police ne
  // suffit pas a bien "remplir" une page clairsemee sans devenir
  // excessive (voir plafond de la police ci-dessus) -- complete avec un
  // espacement vertical PROPORTIONNEL entre les elements (missions,
  // puces, entre les blocs), DECOUPLE de l'echelle de police.
  // TACHE (retour utilisateur, port PDF puis capture d'ecran reelle a
  // l'appui : "espace considérable entre Compétences comportementales et
  // Expérience professionnelle... je veux que le texte soit davantage
  // agrandi plutôt que d'avoir des espaces comme ça") : 1.8 (valeur
  // d'origine) produisait un espacement disproportionne une fois visible
  // sur un vrai rendu -- ramene a 1.3, un gain plus modeste mais moins
  // "vide qui saute aux yeux" entre les rubriques. Le levier "police"
  // n'est PAS augmente en compensation : deja teste au-dela (voir plus
  // haut, echelle 1.3 -> ~16pt jugee "disproportionnee pour un CV
  // professionnel") -- mieux vaut une page pas totalement remplie qu'une
  // police trop grande OU des espaces trop larges.
  // Base : remplissage AUTO d'une page clairsemee (densite de CONTENU faible).
  // x le choix DENSITE de la personne (theme.densiteEspacementUtilisateur,
  // 1 = normal, ~1.22 = aere, ~0.82 = compact -- chantier "La mise en page",
  // lot moteur sous-lot 1). Les 2 leviers se composent : un CV leger regle
  // sur "compact" reste plus aere qu'un CV plein regle sur "compact".
  // x le reglage FIN "Espacement des paragraphes" (theme.espacementParasMult,
  // lot moteur sous-lot 2) : se compose avec les 2 leviers ci-dessus.
  var espacementExtra = ((estDetaille && profil.densite === 'faible') ? 1.3 : 1)
    * ((theme && theme.densiteEspacementUtilisateur) || 1)
    * ((theme && theme.espacementParasMult) || 1);

  return {
    colonnes: nombreColonnes,
    repartitionColonnes: repartitionColonnes,
    taillePoliceCorps: taillePoliceCorps,
    // TACHE (format Mini CV A5) : transmis pour que composeurRender.js
    // puisse détecter ce format et basculer vers sa mise en page dédiée
    // (composeurConstruireDocumentA5Portrait), entièrement différente de
    // la logique 1/2 colonnes habituelle -- jamais lu ailleurs, jamais
    // utilisé pour influencer la composition A4/Intégral existante.
    formatPage: formatPage,
    // TACHE (retour utilisateur : "mieux exploiter l'espace si peu de
    // contenu") : multiplicateur applique aux espacements verticaux du
    // corps (composeurRender.js) -- 1 (aucun effet) hors du cas ciblé.
    espacementExtra: espacementExtra,
    // TACHE (lot moteur "La mise en page", sous-lot 3) : alignement du corps
    // (gauche / justifie), lu par composeurRender (Word) et cvPdfTemplateA4
    // (PDF). Vient de theme.alignementCorps (composeurTheme.js).
    alignementCorps: (theme && theme.alignementCorps) || 'gauche',
    // Lot moteur sous-lot 6 : un "non" explicite de la personne
    // (theme.veuvesUtilisateur === false) desactive le controle ; sinon
    // l'auto (decisions) decide, comme avant.
    controleVeuvesOrphelines: (theme && theme.veuvesUtilisateur === false)
      ? false
      : decisions.controleVeuvesOrphelines.valeur,
    // Lot moteur sous-lot 2 : reglages fins interligne + marges de page.
    // interligneCorps (ratio, 1 = neutre) -> line spacing des paragraphes de
    // corps Word + line-height PDF. margesTwips -> marges de section Word (A4
    // Projet XXL). margeLateralePdf -> padding lateral des conteneurs PDF.
    interligneCorps: (theme && theme.interligneCorps) || 1,
    margesTwips: (theme && theme.margesTwips) || 560,
    margeLateralePdf: (theme && theme.margeLateralePdf) || '14mm',
    // Lot moteur sous-lot 4 : le permis se masque via l'en-tete (les 2
    // moteurs lisent objetCV.permis directement, jamais contenuRetenu).
    permisMasque: !!(theme && theme.permisMasque),
    // TACHE (retour utilisateur : "A4 Essentiel identique à A4 Détaillé") :
    // transmis au Render Engine pour un rendu compact des experiences
    // (une ligne chacune) en Essentiel -- meme esprit que les 16 modeles
    // existants, voir composeurRender.js.
    formatEssentiel: formatEssentiel,
    // TACHE (étape 3) : la stratégie choisie, transportée telle quelle --
    // le Render Engine lit strategieCV.id pour adapter son affichage
    // (compétences groupées, expériences compactes), il ne la
    // redétermine jamais lui-même (source unique de vérité).
    strategieCV: strategieCV,
    composants: {
      enTete: composantEnTete,
      profil: choisirVariante('profil', 'paragraphe'),
      experiences: choisirVariante('experiences', 'standard'),
      formations: choisirVariante('formations', 'standard'),
      competences: choisirVariante('competences', 'liste'),
      langues: choisirVariante('langues', 'liste'),
      loisirsEngagements: choisirVariante('loisirsEngagements', 'liste')
    },
    // TACHE ("le document fait 4 pages") : contenu REELLEMENT plafonne --
    // c'est desormais CECI (et non plus objetCV directement) que
    // composeurRender.js doit dessiner.
    contenuRetenu: contenuRetenu,
    // Ajustement 2 : tracabilite COMPLETE des decisions du Rule Engine,
    // conservee telle quelle (y compris celles non explicables pour
    // l'instant, §7.3) -- la future couche d'explication filtrera,
    // celle-ci ne perd aucune information en amont.
    decisionsTracees: decisions,
    explications: [decisions.rubriquePrioritaire.texteExplication, decisionStrategie && decisionStrategie.texteExplication].filter(Boolean)
  };
}
