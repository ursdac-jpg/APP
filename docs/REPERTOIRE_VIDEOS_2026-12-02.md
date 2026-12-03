# Répertoire des vidéos : état, ce qui est périmé, ce qui manque (02/12/2026)

> Consigne 684. Document de décision pour Denis : rien n'est tourné tant que le feu vert n'est pas donné.
> Voix retenue : Kokoro (consigne 679). Chaîne de fabrication déjà prête : `VOIX_MOTEUR=kokoro node fabriquer.js <nom>` (voir `docs/video_presentation/court/`).

## 1. Candidature express : est-il intégralement fini ? (liste de la consigne 662)

| Point | État | Preuve |
|---|---|---|
| (a) Téléphone et autres tailles | Fait | Contrôlé le 02/12 : 375 px et ordinateur, clair et sombre, aucun débordement, aucune erreur dans la console |
| (b) Disquette | Fait | Documents, offre et réponse sur la lettre enregistrés (commit `25ed43a3`) |
| (c) Ligne Nouveautés | Fait | `data/nouveautes.js`, ligne du 01/12/2026 ; module ouvert (`CMA_OUVERT = true`) |
| (d) Bouton Aide et ampoule | Fait | Textes de la visite guidée écrits pour la page et pour la présentation (`js/app.js`, clés `cv-mon-assistant` et `cv-mon-assistant-intro`) |
| (e) Barre de recherche de l'accueil | Fait | Fiche dans `data/baseConnaissancesERIP.js`, mots-clés, le mot « chemin » ne mène plus au module (consigne 665) |
| (f) Introduction de l'application | Reportée, décision de Denis (02/12) | Elle sera travaillée en tout dernier (consigne 685). La tuile y est déjà citée ; l'explication des repères s'y ajoutera à ce moment-là |
| (g) Infobulle du module | Fait | Tuile de « Mes documents » (`data/metiers.js`) |
| (h) Vidéo du module | **Pas faite** | Aucune entrée pour ce module dans `modules/video-presentation/videoPresentation.js` |
| (i) Repères de temps et d'autonomie | Fait | Page de présentation et cartes des deux chemins, validé par Denis |
| (j) Contrôle de fonctionnement et améliorations | Fait le 02/12 | Parcours réel dans le navigateur : dépôt du CV en texte collé avec masquage, offre, verrous des points, question de la lettre, écran avant l'assistant, chemin « Je fais la demande moi-même », collage, vérification, arrivée sur les modèles, retour. Une faille trouvée et corrigée (zone de collage disparue au retour des modèles). Non simulable ici : le retour réel d'un onglet ChatGPT (bouton de collage qui s'active) |

Autres points d'intégration vérifiés : tests (4008 verts), journal des changements, consignes 663, 664 et 665 encore en attente de votre validation.

**Verdict : Candidature express est fonctionnellement fini.** Il ne manque que sa vidéo (h), qui fait partie du lot de vidéos, et son explication dans l'Introduction de l'application (f), reportée à la toute fin sur votre décision. Amélioration possible, non faite : le lien de ChatGPT utilisé par l'application est l'ancienne adresse (`chat.openai.com`), qui redirige encore vers `chatgpt.com` ; la remplacer par l'adresse directe est sans risque.

## 2. Ce qui existe : 61 vidéos

- **42 vidéos de modules et de chemins** (`videos/modules/`) : tournées entre le 08/11 et le 25/11/2026.
- **16 petits gestes** (`videos/gestes/`) et **3 pilotes** (`videos/pilotes/`) : tournés le 08/11, sauf `affichage` et `masquer-texte` (23/11) et `chatgpt-recherche-web` (12/11).
- Voix actuelle : Piper « Tom », jugée « passable » à l'écoute.

### Ce qui est périmé dans TOUTES les vidéos de module et de chemin

1. La voix (Tom, à remplacer par Kokoro).
2. Aucune ne parle du **temps à prévoir** ni de **l'autonomie**, ni de la légende des repères.
3. Les modules qui ont été modifiés depuis leur tournage (nombre de commits touchant leur dossier depuis la date de la vidéo, signe de dérive possible, à vérifier à l'écran) :

| Module (vidéo) | Tournée le | Commits depuis |
|---|---|---|
| Employeurs près de chez moi | 14/11 | 52 |
| Comprendre le cadre | 12/11 | 39 |
| Explorer les métiers et ses 5 chemins | 21/11 | 31 |
| Découvrir mes compétences | 12/11 | 12 |
| Comprendre les chiffres | 12/11 | 11 |
| Un CV, plusieurs métiers | 08/11 | 7 |
| Mes Repères, Cohérence, Lettre, Pistes, ATS | 08 ou 12/11 | 5 à 6 chacun |
| Créer, Reprendre, Lettre et entretien rapide (et leurs 8 chemins) | 23/11 | 19 (fichier partagé, à relire à l'écran) |
| Bien utiliser l'IA (5 vidéos) | 25/11 | 2, dont un neuvième écran ajouté au chemin « Comprendre » (déjà refait le 02/12 avec Kokoro) |
| Carnet, Lexique, Regard, Bilan | 08 ou 12/11 | 1 à 4 |
| Entretien, Qui fait quoi | 08 et 12/11 | 0 |

Aucune vidéo n'est à jeter : la chaîne refait le film à partir du scénario. Le travail, c'est de **relire chaque scénario contre l'écran actuel** (comme le chemin « Comprendre » qui s'était arrêté sur un écran de moins).

## 3. Ce qui manque

### 3.1. Vidéos de module ou de chemin à créer

- **Candidature express** : la vidéo du module (les deux chemins) + une vidéo par chemin (« déposer ses documents », « faire la demande soi-même », c'est-à-dire ma réponse en JSON). Demandé par la consigne 646.
- **Ce qui compte pour moi** : 8 chemins, 3 vidéos de partie seulement (« aimerais », « compte », « vécu ») : à vérifier carte par carte.

### 3.2. Gestes simples à montrer clairement (le cœur de votre demande : l'autonomie)

Les gestes existants sont rares sur les pages. Constat : `coller-reponse` n'est proposé que dans la fenêtre de collage partagée ; `chatgpt-demande` n'est proposé que dans « Explorer les métiers » (fiche par métier) ; `disquette` que dans la synthèse des métiers. Les pages qui demandent un Ctrl + V sans vidéo à côté : Candidature express, Mots de votre CV (ATS), Regard du recruteur, plusieurs pages de `js/app.js` et `data/metiers.js` (à relever une à une au moment du tournage).

Vidéos de gestes proposées (nouvelles ou à refaire plus clairement) :

| # | Geste | Ce que la vidéo montre | Faisabilité |
|---|---|---|---|
| G1 | Copier la consigne de l'application | Le bouton « Copier », la coche qui confirme | Simple (l'application) |
| G2 | Ouvrir un assistant sans compte | Aller sur le site, fermer ce qui gêne, coller | Images fixes (voir 4) |
| G3 | Coller la consigne avec Ctrl + V (et l'autre moyen : clic droit, appui long sur téléphone) | Le geste lui-même, le clavier à l'écran | Simple |
| G4 | Récupérer le JSON : les petits carrés « Copier » du bloc de code | Descendre au bas du bloc, cliquer l'icône, voir la coche | Images fixes |
| G5 | Faire à la main quand le bouton ne marche pas | Tout sélectionner (Ctrl + A), copier (Ctrl + C), coller (Ctrl + V) | Simple |
| G6 | Coller la réponse et « Importer » dans l'application | Écran de collage de Candidature express, bouton d'import, arrivée sur les modèles | Simple (écran de l'application) |
| G7 | Réimporter un autre JSON (remplacer ou ajouter) | Le choix « remplacer » ou « ajouter » | Simple |
| G8 | Déposer ses documents (CV, offre d'emploi, lettres) | Dépôt en fichier ou en texte collé | Simple |
| G9 | La lettre à nombre de caractères : où et comment la copier | Compteur, copie, où la coller ailleurs | Simple |
| G10 | Réunir plusieurs CV en un seul | Dépôt de plusieurs CV, résultat | Simple |
| G11 | Corriger à la main (page « Vos informations ») | Modifier un champ, revenir aux modèles | Simple |
| G12 | Lire les repères de temps et d'autonomie | Les deux pastilles, le clic vers la légende (consigne 678) | Simple, après la légende |
| G13 | Sauvegarder sa session (disquette) sur la page d'accueil | À quoi sert la disquette, où est le fichier | Simple (existe, à replacer) |
| G14 | Chercher depuis la barre de l'accueil | Taper un mot, ouvrir un résultat | Simple |

Les gestes existants à refaire avec Kokoro (16) : masquer texte, masquer image, coller la réponse, PDF, Word, importer son CV, affichage, aide, deuxième regard, recherche du Lexique, ChatGPT (demande et recherche web), Perplexity, modèle, mise en page, rubriques, projet.

## 4. Franchise sur la faisabilité

- **Tout ce qui se passe dans l'application** (la grande majorité) : GO. Le navigateur automatique filme l'écran réel, avec une souris dessinée qui montre chaque clic.
- **Les sites tiers (ChatGPT sans compte, Perplexity)** : le navigateur automatique est arrêté par un test « êtes-vous humain » (leçon 9.129). Le navigateur intégré à l'application, lui, ouvre ces sites sans test, mais je ne peux en tirer que des **images fixes**, pas un film. La solution déjà utilisée (`chatgpt-demande`) : un film fait d'images fixes prises sur le vrai site, avec des rectangles qui montrent où cliquer, et la voix qui dit le geste. Verdict : **GO en images fixes, NO GO pour un vrai film en direct de ChatGPT**. Pour un rendu en direct, il faudrait filmer ces trois ou quatre passages à la main avec l'enregistreur de Windows (écran seulement, sans voix : la voix Kokoro se pose dessus) ; c'est possible, plus long pour vous, et je ne le recommande pas d'emblée.
- **Le risque** : les sites tiers changent de page sans prévenir ; ces films vieillissent plus vite. Je prévois de les marquer « à revérifier » dans la veille.

## 5. Plan proposé (après votre feu vert)

1. Finir Candidature express : (f) Introduction, (j) contrôle final, légende des repères (consigne 678).
2. Relire chaque scénario contre l'écran actuel, ajouter le passage « temps et autonomie » aux vidéos de module, corriger les écrans changés.
3. Tourner par lots, avec Kokoro : d'abord Candidature express (module, 2 chemins, gestes G1 à G11), puis les gestes existants, puis les modules, puis les chemins.
4. Vous visionnez chaque lot sur une page de contrôle (vignette, durée, lecture), puis je remplace les anciennes vidéos par lot, un commit par lot.
5. Les vignettes (`videos/modules/vignettes/`) sont refaites avec les vidéos.

## 6. Points à trancher par Denis

1. Les gestes G1 à G14 : tous, ou une partie ?
2. Une vidéo de geste est-elle proposée **sur chaque page où le geste est demandé** (plus d'aide, mais plus de lignes à l'écran), ou seulement sur la première page de chaque chemin ?
3. Pour ChatGPT sans compte : images fixes (recommandé) ou vous filmez vous-même ?
4. Ordre : Candidature express d'abord (recommandé), ou tout dans l'ordre des cartes de l'accueil ?

## 7. Avis de Claude sur les vidéos manquantes (02/12/2026, après refonte des 18 gestes)

Les 15 gestes tournés dans l'application sont refaits (3 gestes de sites tiers, ChatGPT et Perplexity, restent des images fixes : ils sont à revérifier à la veille). Voici, pour chaque geste proposé en 3.2, ce qui est déjà couvert et ce qui vaut vraiment une nouvelle vidéo.

| Geste | Déjà couvert ? | Utilité d'une nouvelle vidéo |
|---|---|---|
| G1 Copier la consigne | L'application la copie toute seule en cliquant « Aller sur ChatGPT » | Faible : le bouton se comprend seul |
| G2 Ouvrir un assistant sans compte | Oui : `chatgpt-demande` (images fixes) | Aucune nouvelle |
| G3 Coller avec Ctrl + V | Oui : `chatgpt-demande`, étape 2 | Aucune nouvelle |
| G4 Copier la réponse (petits carrés) | Oui : `chatgpt-demande`, étape 4 | Aucune nouvelle |
| G5 Faire à la main (Ctrl + A, Ctrl + C, Ctrl + V) | Non | **Moyenne** : utile quand le bouton ne marche pas, 25 secondes |
| G6 Coller la réponse dans l'application | Oui : `coller-reponse` (refait) | Aucune nouvelle |
| G7 Réimporter un JSON (remplacer ou ajouter) | Non | Faible : l'écran se lit seul |
| G8 Déposer ses documents | Oui : `importer-cv`, `masquer-texte`, `masquer-image` | Aucune nouvelle |
| G9 Lettre à nombre de caractères | Non | Moyenne, seulement dans Candidature express |
| G10 Réunir plusieurs CV | Non | À décider avec le module concerné |
| G11 Corriger à la main | Oui : `projet` | Aucune nouvelle |
| G12 Lire les repères de temps et d'autonomie | Dit dans chaque film de module et de chemin | À faire dans l'Introduction de l'application (étape finale), pas à part |
| G13 Disquette | Oui : `disquette` (refait) | Aucune nouvelle ; la poser aussi sur l'accueil |
| G14 Chercher depuis la barre de l'accueil | Non | **Haute** : c'est l'entrée de navigation du public, 20 secondes |

**Recommandation** : deux nouveaux gestes (G14, puis G5), et, au lieu de tourner d'autres films, **poser les gestes existants là où un Ctrl + V est demandé sans vidéo à côté** : `coller-reponse` sur Candidature express, Les mots de votre CV et Un regard sur mon CV. Réponses proposées aux quatre points de la section 6 : (1) G14 et G5 seulement ; (2) un geste sur chaque page où l'action est demandée, mais une seule ligne à la fois, jamais trois d'un coup ; (3) images fixes pour ChatGPT ; (4) Candidature express d'abord.

Décision de Denis et suite (03/12/2026) : « Oui » à cet avis. Fait : gestes `chercher-accueil` et `main-ctrl` tournés, geste `coller-reponse` posé sur Candidature express, Les mots de votre CV et Un regard sur mon CV. ChatGPT reste en images fixes. Film de l'Introduction de l'application tourné (`introduction`).
