# Code retiré le 24/12/2026

Accord de Denis du 24/12. Aucune de ces fonctions n’était appelée par l’application : ni par le code, ni par un bouton, ni par un texte contenant son nom. Vérifié avec un analyseur de code, les tests, les 71 écrans au navigateur et les exports PDF et Word. Tout reste récupérable dans l’historique Git (avant le commit du lot 1).

Total : 113 fonctions jamais appelées, 2 définitions écrites en double (`_complementFusionnerListe`, `_comprendreLeCadreAujourdhui`, la copie restante est identique), 4 fichiers de demandes non chargés, 1 film non lu.

## `data/metiers.js`

- `couleurBarre`
- `effacerIdentiteCaptee`
- `fermerChoixPreparationAccueil`
- `fermerFenetreCV`
- `fermerRecuperationEntretien`
- `genererHTMLMetiers`
- `metiersPourAffichage`
- `ouvrirBulleAide`
- `retourVersBoiteAOutils`

## `js/app.js`

- `_htmlAnnulerRefaireMiseEnPage`
- `_htmlSecReprendreMiseEnPage`
- `_htmlSecSeparateurSupplementairesMiseEnPage`
- `_mepEtatSupplementaires`
- `_mepLireMessageMiseEnPageIframe`
- `_mepLuminance`
- `_mepMiniMontrerVignette`
- `_mepTirerModeleTous`
- `afficherCompetencesDetectees`
- `banniereJePostuleContenu`
- `bilanAssistanceIdsExcluesEnAttente`
- `bilanSurlignerBloc`
- `bilanViderCachesUI`
- `blocAccordeon`
- `blocCatalogueDirect`
- `blocCatalogueOuiNon`
- `blocFormations`
- `blocMetiersRecommandes`
- `blocMobilite`
- `brouillonExperienceEstValide`
- `cablerFenetreExperiences`
- `chevronEtapeAction`
- `choisirModeleRecommandeCV`
- `classeMemoriseSi`
- `construireCarrouselModelesCV`
- `construireCarteExperience`
- `construireChampsIdentiteFenetre`
- `construireContenuFenetreExperiences`
- `contenuAccepte`
- `contenuAideItem`
- `contenuAjouterMetier`
- `contenuCatalogueDirect`
- `fermerFenetreAssistantIA`
- `fermerFenetreCatalogue`
- `fermerModaleConfidentialite`
- `genererCartesSelecteurCV`
- `htmlBanniereComplementCV`
- `injecterBanniereComplementCV`
- `libelleContinuerComplementCV`
- `ligneEtapesAction`
- `lireChampsIdentiteFenetre`
- `majPulseEtBoutonTermine`
- `metiersProchesDe`
- `metiersRevelation`
- `miniAnimationEtapes`
- `normaliserCouleurHexIA`
- `normaliserObjetRecommandationIA`
- `obtenirMetaModele`
- `ouvrirFenetreExperiences`
- `pageCartes`
- `pastilleEtapeAction`
- `pastillesSelection`
- `positionnerIconePersistante`
- `rafraichirFenetreExperiences`
- `reinitialiserSession`
- `resumePistes`
- `resumeProfil`
- `resynchroniserPistesCache`
- `supprimerSectionDetails`
- `supprimerSectionG`
- `texteCarteExperience`
- `versListe`
- `wireAjouterMetier`
- `wireCatalogueDirect`

## `modules/bilan-candidature/amelioration/titreAccrocheResponseParser.js`

- `_bilanListeDeChainesTARP`

## `modules/coherence-transversale/ui.js`

- `ctRevenirALaPresentation`

## `modules/comprendre-les-chiffres/index.js`

- `_clnNbsp`
- `_comprendreLesChiffresPortraitNombre`
- `_comprendreLesChiffresRenduAVenir`

## `modules/comprendre-les-metiers/interpretation.js`

- `_intSourcesMetier`
- `intDemandeMetier`

## `modules/comprendre-les-metiers/parActions.js`

- `cmaEffetConditions`

## `modules/comprendre-les-metiers/parMetierFiche.js`

- `pmfFinVoyage`

## `modules/cv-composeur/composeurStrategies.js`

- `composeurTesterR005`

## `modules/cv-composeur/composeurTheme.js`

- `composeurCouleursDisponibles`

## `modules/cv-modeles-gardes/modelesGardes.js`

- `_mgRerendre`

## `modules/cv-mon-assistant/index.js`

- `cmaBarreEtapesInfos`

## `modules/cv-pdf-html/cvPdfCartesMaquette.js`

- `_mepDatesPlaceesParLeModele`
- `_mepHtmlPositionDatesRubrique`

## `modules/cv-pdf-html/cvPdfCompositions.js`

- `_croisementNettoyer`

## `modules/cv-pdf-html/cvPdfTemplateA4.js`

- `_pdfBlocCompetences`
- `_pdfBlocExperiencePersonnelle`
- `_pdfBlocExperiences`
- `_pdfBlocFormations`
- `_pdfBlocLangues`
- `_pdfBlocListeSimple`
- `_pdfCalculerTaillesRubrique`
- `_pdfEntrepriseAvecLieu`
- `_pdfEtendreOrdreRubriques`
- `_pdfFabricantsRubriques`
- `_pdfFinDegradeLisible`
- `_pdfHexVersRgb`
- `_pdfLuminanceHexA4`
- `_pdfMelangerHex`
- `_pdfRenduMissions`
- `_pdfRgbVersHex`
- `construireHtmlPdfA4`

## `modules/cv-pdf-html/cvPdfTemplateA5.js`

- `_pdfA5ConstruireColonne`
- `construireHtmlPdfA5`

## `modules/cv-word/wordExtracteur.js`

- `cadreZone`

## `modules/decouverte-competences/decouverteParcours.js`

- `capitaliserPremiereLettre`
- `construireTitreDepuisMetierOuSecteur`

## `modules/un-cv-plusieurs-metiers/logiquePreparation.js`

- `ucpmSignesPreparation`

## `modules/un-cv-plusieurs-metiers/page5MesCv.js`

- `_ucpmP5Numero`

## Fichiers

- `prompts/Old/cv_33.md`
- `prompts/Old/cv_full.md`
- `prompts/aide-decision-avant-reecriture.md`
- `prompts/bilan-v1-extraction-prototype.md`
- `videos/gestes/mise-en-page.mp4`

## Gardées (47)

L’application ne les appelle pas, mais les tests s’en servent (contrôles de forme, calculs vérifiés à part), ou elles sont appelées par celles-là. Les retirer demande de retirer aussi des tests : à décider à part.

## Une chose perdue en route, à décider

`construireTitreDepuisMetierOuSecteur` mettait « Profil polyvalent » devant le titre quand la personne tapait un nom de secteur à la place d’un métier. Elle n’est plus appelée depuis le 18/09/2026 (arrivée de l’écran « Votre objectif ») : ce comportement n’existait déjà plus avant le retrait.
