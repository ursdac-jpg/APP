# Audit complet avant code : mode simple de la mise en page du CV (2026-12-09)

Maquette auditée : `docs/MAQUETTE_MODE_SIMPLE_CV_2026-12-09.html` (version 2, consignes 751 à 754). Étape 4 de la méthode (`docs/TRAVAILLER_AVEC_DENIS.md`). Code réellement lu : `js/app.js` (panneau « La mise en page », barre du haut, galerie, couleurs, message de « Mise en page », validation), `modules/cv-pdf-html/cvPdfPanneauReglages.js` (le dé, « Mise en page », premier remplissage d'office, choix d'un modèle), `modules/cv-word/limitesWord.js`, `css/mise-en-page-maquette.css`. Rien n'a été modifié dans le code.

## Verdict

**GO.** La maquette est faisable telle quelle, à condition de la réaliser comme **une couche d'affichage posée sur le panneau actuel** (voir « Architecture »). Sept points demandent un mot de Denis avant le code (section « Décisions »), tous avec une proposition par défaut. **NON APTE AU MODE NUIT** tant que ces sept points ne sont pas tranchés.

## Architecture recommandée (ce qui rend le chantier sûr)

Le panneau actuel est un très gros assemblage (une centaine de boutons câblés dans une seule grande fonction de `js/app.js`). Si on construisait un second panneau « simple » séparé, il faudrait recopier cette logique, ou bien un bouton absent ferait planter le câblage de tous les suivants.

**Solution : le panneau actuel reste dans la page, caché, et le mode simple est une fine couche d'affichage dont chaque bouton déclenche le bouton existant** (la page fait déjà exactement cela ailleurs : `_mepClicMoteur`, le bloc `mep-ancien-gauche` caché). Conséquences concrètes :
- aucune logique dupliquée, tous les identifiants (`btnMepDe`, `btnMepMiseEnPage`, `btnMepAnnulerDe`, `btnMepOuvrirGrandApercu`...) restent en place, donc les scripts de vérification (`scripts/parcours/parcours_smoke.js`, mesures de `docs/mesures_2026-10-26/lot8/`) et la pastille qui clignote continuent de marcher ;
- « Plus d'options » ne reconstruit rien : il montre le panneau complet, instantanément, tel qu'il est aujourd'hui (zéro régression fonctionnelle par construction) ;
- le choix « simple ou options » se mémorise dans le dossier (`dossier.reglagesMiseEnPageCV`), donc il survit aux reconstructions du panneau et à la sauvegarde de session.

## Ce qui est simple (reprise de l'existant)

- **« Mise en page »** : le calcul existe (`_pdfAjusterMiseEnPage`). Pour la version simplifiée, on **n'affiche pas** les suggestions de placement : le moteur les calcule et les envoie au panneau (`_mepSuggestionsRecues`), il suffit que la couche simple ne les montre pas. Aucune modification du moteur.
- **« Ce que « Mise en page » a fait »** : le texte réel existe déjà (`_mepDernierMessageMEP`, zone `mepZoneMEP`). Il n'y a qu'à le replier sous le CV.
- **Voir en grand** (`btnMepOuvrirGrandApercu`), **Valider le CV** (`_mepValiderCVEtExporter`), **couleurs** (pastilles et « autre couleur » déjà là), **retour en arrière** (une seule pile d'annulation existe déjà, `_mepPileUndo`, derrière les deux flèches actuelles) : tout est réutilisable tel quel.
- **Miniatures du défilé** : la galerie actuelle dessine déjà des miniatures **réelles** avec le CV de la personne (`data-mini-reel`, `_mepMiniCharger`, mises en cache). Le défilé les réutilise.
- **Word** : l'inquiétude de la maquette est levée. Tous les modèles s'exportent déjà en Word, et le message « Word ne reproduit pas tout » (`limitesWord.js`) s'affiche déjà avant l'export. Rien à faire.
- **Photo** : la règle « pas de modèle à photo sans photo » existe (`_mepModeleVisible`), le tirage la respectera.

## Ce qui est risqué (à faire avec soin)

1. **Le dé « tous les modèles » n'existe pas aujourd'hui (constat important).** Le dé actuel agit **dans l'allure en cours** : en Standard il tire un style au hasard (`_pdfGenererStyleAleatoire`, pas un modèle nommé) ; en Créatif il tire un autre modèle Créatif ; en Sobre un autre modèle Sobre (`_pdfSacStyleRapide` : au hasard, sans répétition, jamais deux mises en page de base voisines). Il ne passe **jamais** d'une allure à l'autre. Pour que le dé « tire parmi tous les modèles » (décision 753), il faut **écrire une nouvelle fonction de tirage** sur la liste réunie Sobre + Créatif. Elle appelle les fonctions existantes `_pdfChoisirModeleCreatif` / `_pdfChoisirVarianteSobre`, qui activent déjà l'allure voulue. Je la placerais dans un petit fichier pur, testable sous Node (comme `cvPdfCompositions.js`). Reste à contrôler au navigateur le passage Sobre vers Créatif et retour.
2. **Premier CV tiré au hasard.** Le bon endroit existe : le « remplissage d'office du premier affichage » (`_pdfRemplissageInitial`, qui ne s'exécute que pour un CV neuf sans réglage enregistré). Le tirage s'y place **juste avant** le remplissage, pour que la page soit remplie sur le modèle tiré. Effet voulu : un CV déjà réglé ne bouge jamais. Risque : dépend du A4 (le A5 est ignoré, comme aujourd'hui).
3. **Miniatures sur téléphone.** Montrer une quarantaine de miniatures réelles d'un coup peut ralentir un téléphone. Mesure à faire ; parade prévue : chargement au fil du défilement (seules les miniatures visibles se dessinent) et rangement par familles sous « Voir tous les modèles » (déjà la logique de la galerie).
4. **Hauteur réelle sur 375 px** : à mesurer avec `scripts/rendu/mesureTelephone.js` (règle brique B.84 : une ligne sur téléphone).

## Points imprévus relevés (corrigés dans la maquette ou à trancher)

- **Le bouton « ⏮ Revenir au modèle de départ » existe** dans la barre du haut actuelle et **n'est pas dans la maquette**. Il serait absent du mode simple (il resterait dans « Plus d'options »). Un oubli à ne pas laisser passer : voir décision 2.
- **Un message d'alerte existe** : « L'assistant a masqué N rubrique(s) pour cette candidature » (rubriques réaffichables dans « Autres rubriques »). La maquette dit « Toutes vos informations sont déjà sur le CV », ce qui est **faux** dans ce cas et pour tout CV dont les réglages par défaut limitent déjà le nombre de compétences ou de missions. Voir décision 3.
- **Les couleurs d'origine** : depuis le 11/10/2026, un modèle arrive **toujours avec ses couleurs d'origine** (sauf case « Garder mes couleurs »). Le dé de la maquette tirait aussi une couleur à part : le vrai dé ne tirera **que le modèle**, et ses couleurs viendront avec lui. À corriger dans la maquette si Denis le souhaite, sinon sans conséquence sur le code.
- **Deux ampoules** : l'aide de toute l'application est déjà une ampoule en haut de page. Le panneau a aussi son propre bouton d'aide, en « ? » (`btnMepAide`). Voir décision 4.
- **Le vestige `aDejaTireModeleAleatoire`** (`js/app.js`) n'est lu nulle part : il n'existe aujourd'hui aucun tirage automatique à l'ouverture. Le nouveau tirage utilisera un drapeau propre dans le dossier.

## Inventaire de l'existant face à la maquette

Étiquettes : GARDÉ (même fonction, même identifiant) / DÉPLACÉ (change de place) / FUSIONNÉ / ENRICHI. Aucun RETIRÉ sans décision.

| Élément existant (barre du haut et panneau) | Dans le mode simple | Dans « Plus d'options » | Étiquette |
|---|---|---|---|
| Dé « Style rapide (aléatoire) » (`btnMepDe`) | Icône seule, nouveau tirage de modèle (toutes allures) | Inchangé (tirage dans l'allure en cours) | GARDÉ en options, ENRICHI en simple (décision 1) |
| Flèche « Revenir au tirage précédent » (`btnMepAnnulerDe`) | Une seule flèche « Revenir en arrière » | Inchangé | FUSIONNÉ (même pile derrière) |
| « Mise en page » (`btnMepMiseEnPage`) | Icône équerre seule, sans les suggestions de placement | Inchangé, suggestions comprises | GARDÉ (affichage allégé) |
| Flèche « Revenir à avant la dernière mise en page » (`btnMepAnnulerOptim`) | Même flèche unique | Inchangé | FUSIONNÉ |
| « ⏮ Revenir au modèle de départ » (`btnMepRevenirDefaut`) | Absent de la maquette | Présent | DÉPLACÉ, **à valider** (décision 2) |
| Message « Ce que Mise en page a fait » (`mepZoneMEP`) | Rubrique repliée sous le CV | Inchangé | DÉPLACÉ |
| Suggestions de placement et leur pulsation | Non affichées | Inchangées | GARDÉ (en options) |
| Alerte « rubriques masquées par l'assistant » | À conserver visible | Inchangée | **à décider** (décision 3) |
| « Aperçu en plein écran » (`btnMepOuvrirGrandApercu`) | « Voir en grand » | Inchangé | GARDÉ |
| Choix Sobre / Standard / Créatif + galerie par familles | Défilé de miniatures + « Voir tous les modèles » | Inchangé | ENRICHI (même données, autre présentation) |
| Couleurs (pastilles, « Autre couleur ») | Reprises | Inchangées | GARDÉ |
| « Boutons plus grands » | Non montré (reste dans « Mon affichage » et en options) | Présent | DÉPLACÉ |
| Bouton d'aide du panneau (`btnMepAide`, fenêtre « Aide : La mise en page ») | Ampoule + infobulle courte | Inchangé | GARDÉ + ENRICHI (décision 4) |
| Les neuf cartes (Organisation, En-tête, Compétences, Expériences, Formations, Mise en page et texte, Réglages avancés, Format, Réglages supplémentaires) | Aucune | Toutes, intactes | GARDÉ |
| Retirer ou corriger, compétences attendues, missions complémentaires | Aucune | Dans les cartes existantes (Compétences, Expériences) | GARDÉ |
| Choix du format A4 / A5 | Aucun (A4 par défaut) | Présent | DÉPLACÉ |
| « Valider le CV » (`_mepValiderCVEtExporter`) | Présent, en bas | Présent | GARDÉ |
| Export Word, PDF, avertissement Word | Inchangés | Inchangés | GARDÉ |

Aucune fonction n'est retirée. Après le code, cocher chaque ligne comme retrouvée **et fonctionnelle**.

## Verdict de faisabilité, élément par élément de la maquette

| Élément de la maquette | Verdict |
|---|---|
| Options à gauche, CV à droite ; téléphone : boutons, CV, choix | Faisable tel quel (grille CSS ; la page applique déjà « réglages à gauche, aperçu à droite » et l'empilement sous 900 px) |
| Dé, équerre, retour sur une seule ligne, icônes seules | Faisable tel quel (noms accessibles gardés) |
| Ampoule au niveau du titre, infobulle | Faisable ; ajustement : voir décision 4 |
| Rubrique repliée « Ce que Mise en page a fait » sous le CV | Faisable tel quel (texte réel déjà produit) |
| Voir en grand, Valider, Plus d'options / Revenir au choix simple | Faisable tel quel |
| Défilé de modèles (tous, par familles) | Faisable avec ajustement : chargement des miniatures au fil du défilement |
| Dé qui tire parmi tous les modèles | Faisable avec ajustement : nouvelle fonction de tirage (risque 1) |
| Premier CV tiré au hasard, une seule fois | Faisable avec ajustement : branché sur le remplissage d'office (risque 2) |
| Message « Voici un premier modèle, choisi pour vous » | Faisable tel quel (drapeau dans le dossier) |
| Texte « Toutes vos informations sont déjà sur le CV » | **À corriger** (décision 3) |
| Mode mémorisé, simple par défaut | Faisable (dossier) ; décision 5 pour les CV déjà réglés |

## Décisions à prendre (proposition par défaut pour chacune)

1. **Le dé en options** : garder le dé actuel inchangé dans « Plus d'options » (tirage dans l'allure en cours) et réserver le nouveau tirage « tous les modèles » au mode simple. *Défaut : oui* (aucune régression). Risque : deux dés qui ne font pas tout à fait la même chose.
2. **« Revenir au modèle de départ »** : le laisser dans « Plus d'options » seulement, ou l'ajouter au mode simple. *Défaut : seulement en options* (la flèche de retour couvre le besoin courant).
3. **Phrase d'accueil et rubriques masquées** : remplacer « Toutes vos informations sont déjà sur le CV » par « Voici votre CV. Choisissez un modèle. », et garder une ligne d'alerte quand l'assistant a masqué des rubriques (avec renvoi vers « Plus d'options »). *Défaut : oui.*
4. **Aide** : l'ampoule de la maquette ou le « ? » déjà présent dans le panneau (ce « ? » existe déjà et ouvre la fenêtre d'aide complète). *Défaut : reprendre le « ? » existant pour ne pas avoir deux ampoules*, avec l'infobulle courte sur le même bouton.
5. **CV déjà réglés** : une personne qui a déjà un CV mis en page arrive en mode simple avec son modèle actuel sélectionné (rien ne change sur son CV). *Défaut : oui.*
6. **Standard** : « Standard » est proposé dans le défilé mais **jamais tiré** par le dé ni par le premier CV (le défilé le montre en premier). *Défaut : oui.*
7. **Couleur** : le dé et le premier CV tirent le **modèle seulement** ; il arrive avec ses couleurs d'origine, comme la règle du 11/10/2026. *Défaut : oui.*

## Plan de code (une sous-étape = un commit, `npm test` et test navigateur à chaque fois)

- [ ] `[effort : haut]` Fonction pure de tirage « tous les modèles » (liste Sobre + Créatif sans doublon, sans photo si pas de photo, sans Standard, sans répétition, jamais deux mises en page de base voisines) + tests Node.
- [ ] `[effort : haut]` Câblage du premier tirage dans `_pdfRemplissageInitial` (CV neuf seulement, A4 seulement), drapeau « message du premier modèle vu » dans le dossier.
- [ ] `[effort : haut]` Couche « mode simple » dans `js/app.js` : HTML, CSS (variables avec valeur en mode sombre), boutons qui déclenchent les boutons existants, panneau actuel caché mais présent, mémoire du mode dans le dossier.
- [ ] `[effort : moyen]` Défilé de miniatures réelles (chargement au fil du défilement) + « Voir tous les modèles » par familles.
- [ ] `[effort : moyen]` Rubrique repliée « Ce que Mise en page a fait », alerte des rubriques masquées, infobulle d'aide.
- [ ] `[effort : moyen]` Vérifications : navigateur à 375 px et sur ordinateur, mode sombre, texte très grand, clavier, parcours de `scripts/parcours/`, mesure téléphone (une ligne pour les trois boutons), passage Sobre vers Créatif du nouveau dé.
- [ ] `[effort : bas]` Fin de chantier : ligne `data/nouveautes.js`, ligne du journal des changements, brique dans `docs/BRIQUES_COMMUNES.md`, liste des films et textes d'aide à refaire (film `reglages-cv`, fenêtre d'aide du panneau, introduction) dans `docs/TACHES_VALIDEES.md`.

Grep tout dépôt avant de toucher une fonction partagée : les identifiants du panneau sont aussi lus par `docs/video_presentation/court/scenarios/reglages-cv.js` (film) et par les scripts de mesure ; ils ne changent pas dans cette architecture. Les dossiers `A_envoyer_sur_GitHub/` sont des copies d'envoi : ne pas les modifier.

## Ce qui reste à faire par Denis

Valider ou corriger les sept décisions ci-dessus (une réponse « oui aux défauts » suffit).
