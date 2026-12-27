# Langage visuel commun des modules

> Référence à citer en tête de **toute nouvelle maquette de module** et à respecter dans le code généré.
> Maquette de référence : **`docs/MAQUETTE_BILAN_PARCOURS_CONSOLIDE_2026-08-29.html`** (module « Analyser ma candidature », consolidé le 2026-08-30). C'est l'exemple vivant : ouvrir cette maquette avant de dessiner une autre.

## RÈGLE DE PROCESS (Denis, 2026-09-01) : toute maquette de placement est ÉDITABLE

Dès qu'une maquette sert à décider **où** va un élément ou **comment** il est dimensionné,
elle doit permettre à Denis de **déplacer ET redimensionner** les boutons / encarts /
rectangles lui-même (plus long, plus large, autre emplacement), puis afficher la **config
résultante en clair** (zone + alignement + dimensions + marges) que Claude recopie tel quel
dans le vrai code. Emplacements par **zones définies** (pas du drag pixel libre : l'appli est
en flux + flexbox + mobile). Position absolue libre seulement pour un vrai élément flottant,
avec avertissement « règle responsive à ajouter ». Un toolkit réutilisable est à construire
(mémoire `feedback_maquettes_placement_glisser_deposer`).

**But** : chaque module garde une **spécificité graphique** (au minimum sa teinte d'accent), mais les **formes**, les **mécanismes** et le **ton** sont les mêmes partout, pour qu'aucun module ne paraisse plus important ou mieux fini qu'un autre.

---

## 1. Le vocabulaire de formes (non négociable)

| Élément | Règle |
|---|---|
| **Boutons** | Rectangle à **coins arrondis** (`border-radius: 12px` pour les gros, `var(--radius)` pour les petits). **Jamais de bouton rond.** Le bouton d'action principal du moment « pousse » (`.bouton-incitation-action`, pulsation bornée, respecte `prefers-reduced-motion`). |
| **Action cliquable** | Toujours un **bouton** (cadre, fond, coins arrondis), **jamais une ligne de texte soulignée** (décision Denis, 05/11/2026 : « beaucoup plus sympa »). Cela vaut aussi pour les petites actions comme « Voir les autres fiches ». Exceptions rares : un lien dans une phrase qui continue (une adresse internet, un renvoi dans un paragraphe). |
| **Fil « Vous êtes ici »** | `barreRepereNavigation` (`js/app.js`) : cadre arrondi, épingle, pastilles. Le lieu courant en bleu plein, les lieux traversés en pastilles claires cliquables. Jamais de numéro, jamais de flèche double (aucune idée d'ordre à suivre). Le nom du module est toujours écrit. Décision Denis, 05/11/2026 (piste 1). |
| **Accordéon** | `<details class="bloc-depli">` : filet gauche coloré selon la valence (`bd-ok` / `bd-warn` / `bd-alert`), fond du `summary` teinté de la même couleur, chevron `::before`. Le corps : `.bloc-depli-corps`. |
| **Encart d'information / de rappel** | Fond teinté (`var(--…-bg-subtle)`) **+ filet gauche accent de 3 px** + une icône objet. Jamais un pavé de gris plat, jamais du `text-muted small` isolé pour une consigne importante. |
| **Verdict / statut** | Pastille **dessinée** (`.pastille-verdict` : `v-ok` / `v-warn` / `v-alert`). **Jamais un émoji rond** 🟢🟡🔴. Les pilules d'état (« Déposé », « À valider »…) : `border-radius: 999px`, petite, à droite du `summary`. |
| **Numéro d'étape** | Rond plein accent, chiffre blanc (`.preparer-num` / `.num-sec` / `.rond`). |
| **Décompte** | « hero » : gros chiffre dans un rond accent + une **piste qui se vide** sous le texte (animation linéaire, `prefers-reduced-motion`). |
| **Jetons de choix** | `border-radius: 999px`, bord + texte teinte de groupe, l'actif est plein. |

## 2. Icônes

- **Un objet ou un symbole concret**, jamais un visage / des yeux / des traits / un cerveau / un émoji d'expression. Silhouette neutre `👤` tolérée.
- **Icône = un sujet à lire.** **Numéro = une étape à faire.** Ne pas mélanger les deux rôles.
- Jamais le mot « IA » visible, jamais d'icône « tête de robot ». Dire « l'assistant en ligne ».

## 3. Couleur et thème

- **Toujours des jetons `var(--…)`**, jamais de hex en dur. Toute couleur a sa valeur claire **et** sombre (`[data-theme="sombre"]`).
- **Spécificité du module = sa teinte `--accent`** (le mécanisme existe déjà dans `css/style.css`, plusieurs `--accent` par contexte). Tout le reste (success / warning / alert / bordures / surfaces) est partagé.
- Rouge dramatique proscrit pour un simple « à revoir » : utiliser `--alert` / `--alert-bg` (rouge brique doux) ou l'ambre `--warning-*`.

## 3 bis. Tailles de texte (décision A bis, 01/11/2026)

- **Cinq tailles seulement**, jetons définis dans `css/style.css` (près de `--accent-texte`) : `--t-petit` (0,875 rem : aides, étiquettes, puces), `--t-moyen` (1 rem : corps, boutons), `--t-grand` (1,25 rem : titre de bloc ou de carte), `--t-tres-grand` (1,5 rem : sous-titre de page), `--t-titre-page` (2,8 rem, 1,5 rem sur téléphone, soit 24 px, décision de Denis du 10/12/2026).
- **Règle pour tout nouveau code** : `font-size: var(--t-…)`, jamais une taille en px ni une valeur intermédiaire isolée. Jamais sous `--t-petit` (14 px minimum, décision lisibilité du 31/10/2026).
- Les règles existantes ne sont PAS réécrites d'un coup (risque de déplacer des mises en page) : elles s'alignent sur l'échelle quand un module est refondu, avec capture avant et après.
- Police : une seule (Segoe UI), rien à harmoniser.

## 4. Ton (public en fragilité numérique, confiance en soi fragile)

- Français impeccable, accents partout, **jamais de tiret cadratin ni de demi-cadratin**.
- Phrases courtes et rassurantes. Jamais poser de diagnostic sur la personne.
- « Zéro régression » = **fonctionnel** : aucune fonction / bouton / info de prompt perdu quand on refait le visuel.
- Nommer ce qui se passe **avant** que ça se passe (« Au clic : … », « cette page reste ouverte »).

## 5. Patron « page d'introduction de module »

Ordre des sections (patron `ctHtmlExplication()` / `htmlBilanIntro()`) :
accroche rassurante → « À quoi ça sert » → « Ce qui va se passer » → « Ce que ce module ne fait pas » → « Ce que vous pourrez faire ensuite » → **Mes Repères** → « quelle que soit la forme du CV » (si import) → « Comment ça se passe » → « Bon à savoir » (disquette / rien n'est conservé).

Chaque page d'intro de module devrait couvrir **à peu près la même quantité d'information** que celle d'« Analyser ma candidature » (voir chantier « Équilibrer les pages d'introduction des modules », `TACHES_VALIDEES.md`).

### 5ter. Le film d'un chemin n'apparaît que sur la page du chemin choisi (Denis, 02/12/2026, consigne 691 ; remplace la règle du 25/11/2026)

Une page qui PROPOSE plusieurs chemins (carte d'accueil de module, page de présentation du module, écran d'entrée) ne montre **aucun film de chemin**, seulement le film du module quand il existe. Le film d'un chemin n'apparaît qu'après le choix, **sur la page du chemin** : sa page de présentation ou, quand il n'en a pas, sa première page de travail. Consigne 698 (Denis, 02/12/2026, option A) : **dès que la personne a choisi un chemin, son film est en haut de la première page où elle arrive**, sans lancer le chemin ni cliquer « Revoir la présentation » (ce bouton reste, et la page de présentation du chemin garde son film : même lecteur, même film).

- Modèle : « Candidature express » (film du module sur la présentation, film du chemin dans le détail du chemin choisi).
- Sur la vignette d'un film de chemin : le rappel du **temps à prévoir et de l'autonomie** du chemin (même source que les cartes, `data/tempsModules.js`, champ `temps: [module, chemin]` de `VIDEOS_PRESENTATION`).
- Où est chaque film de chemin : Créer et Reprendre : en haut de la première page du chemin choisi (« Avant de commencer » quand la question est posée, sinon « Votre objectif », la première étape du récit, la page de dépôt ou la page « Classer les informations »), et sur la page de présentation du chemin (mécanisme `_filmPremierePageDepart` / `htmlFilmPremierePage` de `data/metiers.js`) ; Explorer les métiers : page « Présentation de ce chemin » ; Version rapide (lettre, fiche d'entretien) : dans « Votre objectif », sur la page du choix, dès la carte choisie, puis sur la page d'échange ; Bien utiliser l'IA : première page de travail de chaque chemin (étape 1) ; Candidature express : détail du chemin.
- « Ce qui compte pour moi » : un film par rubrique (clé `ce-qui-compte-<rubrique>`), sous la phrase de la rubrique et avant ses cartes (un film de rubrique n'est pas un film de chemin) ; les cartes n'ont pas de film.
- Dans une page de travail, un geste (`htmlVideoGeste`) ne s'affiche qu'après le choix qui le concerne (ex. le geste de l'assistant choisi pour la demande d'offres).
- Le test `tests/harmonieFilmsCartes.test.js` vérifie cette règle dans chaque module.

### 5bis. Comportements de navigation et d'état (OBLIGATOIRES, Denis 2026-08-30)

**Implémentation de référence depuis le 2026-09-01 : « Cohérence de mon dossier »** (`modules/coherence-transversale/ui.js`, `ctHtmlBandeReprise()`, `_ctVoirIntro` / `_ctReprisePendante`). Le Bilan (`D5a`..`D5d`) a la version antérieure. **Tout module remodelé, retravaillé ou créé à partir de maintenant reprend ce comportement, ces boutons et ces options à l'identique** (décision Denis 2026-09-01). Seule exception connue : les parcours de « Mes documents ».

**Deux familles de modules (Denis 2026-09-01), à trancher pour chaque module futur :**
- **Famille 1 — espace perso / consultation** (Mes Repères, Mon Carnet, Lexique, Se tenir informé) : **bouton « Revoir la présentation » + note, rien de plus.** Aucun encart « Continuer / Recommencer », aucun gel — rien n'est « une analyse en cours » qu'on pourrait perdre.
- **Famille 2 — analyse / dépôt de documents** (Analyser ma candidature, Cohérence, Découvrir mes compétences, Comparer mes pistes, Co-construire ma lettre, Préparer un entretien, ATS, Regard recruteur) : bouton + note **+ bloc « Reprendre / Recommencer » sur la page de présentation** (sans gel, sans pulsation) quand un travail est engagé.

**Depuis le 12/11/2026 (consigne 258), la reprise a UNE seule forme, celle de « Reprendre mon CV »** : un bloc « Vous avez une analyse en cours sur ce module. » avec « Recommencer » à l'intérieur, à gauche et sur toute la largeur de la page de PRÉSENTATION, et « Reprendre » dans la barre du bas, à droite, sur la même ligne que Retour et Accueil. La page de travail n'est jamais grisée. « Recommencer » demande confirmation ; « Annuler » garde le travail, la confirmation efface le travail et la présentation repart à froid. Brique unique : `_introBlocReprise` (`data/metiers.js`). L'ancienne forme (encart en haut à droite d'une page de travail grisée) est supprimée, ne pas la recréer.

**Briques à réutiliser, jamais recopier :** `htmlBoutonRevoirModule(id, logoModule, libelle, surPresentation)` (`js/app.js`) = pilule partagée + note 1re fois (une par personne, `aps_note_revoir_module_vue`, refermable, croix au coin haut droit d'un rectangle compact ; `surPresentation` inverse le texte). CSS partagé (`css/style.css`) : `.btn-revoir-module`, `.bloc-revoir-module` (marge `-28px` / `-8px` : calé au niveau des 3 icônes fixes, jamais dans le flux), `.note-revoir-module`, `.btn-recommencer-module` (fond saumon, jamais rouge).

1. **« Retour » ne saute jamais l'intro.** Écran de travail → « Retour » ramène à la **page d'introduction du module**, jamais droit à l'accueil. Seule l'intro elle-même renvoie « Retour » vers la vraie page précédente.
2. **Bouton permanent, même place / forme / libellé partout** (seule l'icône = logo du module change). Écran de travail : « Revoir la présentation » (ouvre l'intro en **détour non destructif**). Intro en détour : « Revenir au module » (retour exact à l'écran quitté ; **jamais le mot « travail »** = rémunération). Triple retour : ce bouton **+** le CTA du bas **+** le « Retour » de la barre. Le texte de la note d'aide s'adapte au sens du bouton.
3. **Distinguer deux détours.** *Consultation* (`_xxxVoirIntro` : clic « Revoir la présentation » depuis un écran de travail) → intro affichée par-dessus, **pas d'encart**. *Reprise* (retour dans le module depuis l'accueil / un autre module, travail engagé) → on atterrit sur la **page de présentation**, qui porte le bloc « Reprendre / Recommencer » (voir ci-dessus, consigne 258) ; « Reprendre » rouvre le dernier endroit, aucun gel, aucune pulsation. Bloc réservé aux modules qui reçoivent un CV / une lettre / une préparation d'entretien ; les espaces perso (Carnet, Lexique, Repères) n'ont que le bouton + la note.

---

## État du bouton partagé + reprise (chantier "bouton présentation", 2026-09-01)

| Module | Bouton « Revoir la présentation » + note adaptée | Bloc « Reprendre / Recommencer » sur la présentation (consigne 258) |
|---|---|---|
| Cohérence de mon dossier | ✅ `ctHtmlBandeReprise` (référence) | ✅ `ctTravailEnCours` |
| Analyser ma candidature (Bilan) | ✅ `bilanBoutonRevoirPresentation` | ✅ `bilanTravailEnCours` |
| Découvrir mes compétences | ✅ | ✅ `decouverteTravailEnCours` |
| Comparer mes pistes | ✅ | ✅ `comparerTravailEnCours` |
| Mon Carnet / Lexique / Mes Repères / Se tenir informé (Comprendre le cadre) | ✅ (famille 1) | ❌ pas d'analyse — normal |
| Co-construire ma lettre / Préparer un entretien | 🟡 bandeau de reprise `_introBlocReprise` sur la présentation (cascade de fenêtres : pas d'écran de travail routé pour le bouton flip). Bouton flip complet = à la conversion en écrans routés (chantier séparé). | 🟡 « Continuer / Recommencer » sur la présentation |
| ATS / Regard recruteur | ⏳ câblé dans `htmlPageIntroModuleParcours` (`config.detour` / `config.ctaMasque`), invisible tant que le module n'a pas d'écran de travail | ⏳ idem |

Briques : `htmlBoutonRevoirModule`, `htmlBandeRepriseModule` (`js/app.js`) ; `htmlPageIntroModuleParcours` + `config.detour` (`data/metiers.js`) ; `_introBlocReprise` (`data/metiers.js`).

---

## État des maquettes de référence

| Module | Maquette HTML | Page d'intro implémentée dans le code ? |
|---|---|---|
| **Analyser ma candidature** | ✅ `MAQUETTE_BILAN_PARCOURS_CONSOLIDE_2026-08-29.html` | ✅ (`htmlBilanIntro`, patron de référence) |
| **Cohérence de mon dossier** | ❌ briefs texte seulement | ✅ (`ctHtmlExplication`, équilibrée le 2026-08-30) |
| **Repères** | ❌ wireframes texte (`MAQUETTE_REPERES_WIREFRAMES.md`) | ✅ (équilibrée le 2026-08-30) |
| **Mon Carnet** | ✅ `MAQUETTE_INTRO_CARNET.html` | ✅ `_carnetRenduIntro` (2026-08-31) |
| **Lexique** | ✅ `MAQUETTE_INTRO_LEXIQUE.html` | ✅ `_lexiqueRenduIntro` (2026-08-31) |
| **Co-construire ma lettre** | ✅ `MAQUETTE_INTRO_LETTRE.html` | ✅ fenêtre ERIP défilante (`ouvrirIntroModuleParcours`, 2026-08-31) |
| **Préparer un entretien** | ✅ `MAQUETTE_INTRO_ENTRETIEN.html` | ✅ fenêtre ERIP défilante (2026-08-31) |
| **Découvrir mes compétences** | ✅ `MAQUETTE_INTRO_DECOUVERTE.html` + proposition de parcours consolidé (`CONSOLIDATION_DECOUVERTE_PROPOSITION_2026-08-31.md`) | ❌ pas encore (proposition à valider) |
| **ATS** (module non construit) | ✅ `MAQUETTE_INTRO_ATS.html` (validée 2026-08-31, bouton d'entrée désactivé) | ❌ module pas construit |
| **Regard recruteur** (module non construit) | ✅ `MAQUETTE_INTRO_REGARD_RECRUTEUR.html` (validée 2026-08-31, bouton d'entrée désactivé) | ❌ module pas construit |
| **Se tenir informé** (module non construit) | ✅ `MAQUETTE_INTRO_SE_TENIR_INFORME.html` (validée 2026-08-31, bouton d'entrée désactivé) | ❌ module pas construit |
| **Comparer mes pistes** (aide à la décision d'orientation) | ✅ intro `MAQUETTE_INTRO_AIDE_DECISION.html` + flux `MAQUETTE_COMPARER_PISTES_FLUX_2026-08-31.html` (v8) | ✅ implémenté 2026-09-01 (`pageIntroAideDecision` + `modules/comparer-pistes/index.js`, route `comparer-pistes`, CTA actif) |
| **Un CV, plusieurs métiers** | ✅ `MAQUETTE_UN_CV_PLUSIEURS_METIERS_V2_2026-10-08.html` (7 pages) | ✅ implémenté 2026-10-10 (`pageIntroUnCvPlusieursMetiers`, `modules/un-cv-plusieurs-metiers/`) : barre de sept étapes seulement visuelle, aucune fenêtre sauf avertissements et explication du collage, cartes en grille (3, 2 ou 1 par ligne), boutons rectangulaires bordés, mode sombre par jetons, vérifié à 375 px |

Les 3 dernières lignes : maquettes de page de présentation faites **avant** le module, pour préparer
l'organisation de la page d'accueil. Chacune porte, en tête de fichier, ses exigences fonctionnelles
à reprendre le jour où le module sera construit (détection de triche pour l'ATS, avis sur les couleurs
de l'entreprise pour Regard recruteur, fichier texte de base maintenu mensuellement pour Se tenir informé).

Deux formes d'implémentation, selon la nature du module :
- **module = page routée** (Carnet, Lexique, Bilan, Cohérence, Repères) : la présentation est un
  écran rendu par la fonction de page, affiché à l'entrée par la tuile Boîte à outils, sauté sur
  les liens profonds / la reprise en cours.
- **module = cascade de fenêtres** (Lettre, Entretien) : la présentation est rendue dans une
  fenêtre ERIP défilante via `ouvrirIntroModuleParcours()` + `_introBloc*()` (`data/metiers.js`),
  affichée seulement quand l'appelant passe `{ avecIntro: true }` (tuile Boîte à outils).

Reste à faire : les maquettes HTML de référence pour Cohérence et Repères (retrofit, pas urgent) ;
l'implémentation du parcours Découverte consolidé (proposition écrite, à valider par Denis).

## Taille du texte : trois familles de pages (consigne 150, 07/11/2026)

La taille de base suit l'écran par paliers (`--palier-taille`, `css/style.css`) **sauf** sur l'accueil (route `cv`), la page « Introduction » et les présentations de module (routes `...-intro`) : elles restent à la taille d'avant (16 px, 17 px de 1000 à 1600 px). L'attribut `data-route` de `<html>` (posé par `naviguerVers`) porte cette distinction. Toute nouvelle présentation de module dont la route finit par `-intro` en profite sans rien faire.

**Exception : la barre du bas (consigne 158, 07/11/2026).** `.barre-navigation-fixe` (Retour, Accueil, Continuer) a la même taille sur toutes les pages, celle des présentations : elle est ramenée par `zoom: calc(var(--palier-barre) / var(--palier-taille))` à `--palier-barre` (1, ou 1,0625 de 1000 à 1600 px sans « Texte plus grand »). La hauteur tactile de 44 px des boutons est compensée dans la même règle. Ne pas redéfinir la taille de ces boutons en dehors de ce mécanisme.

**Barre du bas : noms des boutons (décisions de Denis, 11/11/2026).** Le bouton de gauche s'appelle toujours « Retour » (jamais « Modifier le CV » ou autre) ; seul le bouton de droite change de nom ou de couleur selon le contexte. Sur une page d'introduction de module déjà commencé, le choix est « Reprendre » (barre du bas ou encart) ou « Recommencer », jamais « Continuer ».

## Règles communes nées du mode simple du CV (décision de Denis du 10/12/2026)

Elles valent pour tout nouvel écran, et pour les écrans existants au fur et à mesure (jamais une copie : le même mécanisme, réutilisé).

1. **Titre de page sur une ligne sur téléphone**, deux au maximum.
2. **Mots du quotidien** : dire ce que la chose est (« modèle, couleur, formes »), pas « style ».
3. **Explications rangées** derrière un « i » ou « Comment ça marche ? » repliable, fermé au départ.
4. **Longs choix repliés** (comme « Les modèles » et « Couleur ») ; sur un nouvel écran, maquette d’abord.
5. **Boutons de même famille** regroupés sur une ou deux lignes, sans devenir trop petits.
6. **Un petit changement ne recharge pas tout l’écran** : rien ne disparaît, les réglages sont posés en une fois.

Ce qui reste propre au CV : les formes, le dé, la tenue sur une page.

## Sortir de l’application (décision de Denis du 25/12/2026)

Un bouton qui ouvre un autre site : contour violet en pointillés, flèche, et la mention « Vous quittez l’application » (`boutonExterneHtml`). Un bouton qui reste dans l’application : contour plein ou fond plein. Exception : les boutons des assistants gardent le vert (sans compte) et le bleu (avec compte).

## Ce qui est ouvert se voit (décision de Denis du 27/12/2026)

Une rubrique ouverte a son bouton en bleu plein et son contenu encadré du même bleu, collé dessous. La flèche seule ne suffit pas. Un bouton qui emmène vers une autre page ne bleuit pas. Posé sur les cartes de métier (`.mc-bas`, `groupes-metiers.css`) ; le reste de l'application reste à faire, s'il le demande.
