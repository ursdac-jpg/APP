# Message de reprise pour l'autre compte (écrit le 05/12/2026, en fin de séance)

> À coller en premier dans la conversation du second compte, ou à lui dire de lire : « Lis `docs/MESSAGE_DE_REPRISE_AUTRE_COMPTE_2026-12-05.md` puis `/app` ».
> Ce message décrit l'état RÉEL du dépôt relevé le 05/12/2026 vers 17 h (git, fichiers, tests), pas la mémoire. Si le dépôt a bougé depuis, c'est le dépôt qui fait foi : commencer par `git log -15 --format="%h %ad %s" --date=short` et `git status`.

## 1. Ce que Denis veut

Denis (conseiller en insertion, pas programmeur) a quatre axes ouverts autour de l'application APP, et une exigence qui les traverse :

1. **Le bouton d'aide (ampoule) : « Aide sur cette page »** : qu'il soit fonctionnel, à jour, qu'il couvre toutes les pages, simple et clair, avec le guidage pas à pas, les vidéos et les textes.
2. **Le panneau d'affichage « Mon affichage » (roue dentée)** : refonte pour les petits écrans, réglages visibles et compréhensibles.
3. **Les films** : (a) richesse des modèles et réglages du CV, grand aperçu et lettre ; (b) films complémentaires (suite d'une réponse coupée, complément du CV, offres d'emploi) ; (c) le film de l'aide elle-même. **Voix Kokoro (`ff_siwis`) obligatoire pour tout film, jamais une autre** (consigne 709, suite 10).
4. **Cohérence entre tous ces chantiers**, en particulier (consigne de Denis du 05/12/2026, à ne pas oublier) : **toutes les fenêtres et tous les films faits ici doivent être compatibles avec le téléphone portable ET avec les options de « Mon affichage »** (taille du texte, police, couleur, mode sombre, daltonien, confort de lecture, espace entre les lignes, mouvements réduits, cartes compactes). Voir la section 5.

Règles de fond à relire dans `CLAUDE.md` : français impeccable, jamais de tiret cadratin ni demi-cadratin, jamais le mot « IA » visible (dire « l'assistant en ligne »), mode sombre pour toute couleur, une seule source de vérité (grep de tout le dépôt avant de toucher à une fonction partagée), un commit par sous-étape, `npm test` vert avant tout commit, jamais de push sans demande de Denis, jamais `git add -A`, vérifier la date système.

## 2. Comment le travail s'est passé (et pourquoi il y a un risque d'incohérence)

Du 04 au 05/12/2026, une conversation principale a lancé **quatre sessions en parallèle sur le MÊME dossier** : refonte du panneau d'affichage, films richesse des modèles CV et lettre (puis film de l'aide), audit puis code de l'aide, films complémentaires (suite, offres d'emploi). Denis donnait parfois ses consignes directement dans une session, parfois dans la principale. Conséquences constatées :

- Un commit a embarqué par erreur des fichiers d'une autre session (`400e8bfd` : films des réglages du CV avec le lot « Où j'en suis »). Contenu intact, aucune perte, mais c'est le signe du risque. Denis a dit que ce n'était pas grave (même compte).
- Plusieurs sessions modifient les mêmes fichiers partagés : `js/app.js`, `modules/video-presentation/videoPresentation.js`, `docs/video_presentation/films_sources.json`, `docs/JOURNAL_DES_CHANGEMENTS.md`, `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`, `docs/ETAT_DES_CHANTIERS.md`.
- **Règle pour la reprise : une seule session à la fois, un seul compte à la fois.** Ne pas relancer de sessions parallèles sans l'accord de Denis.

## 3. État réel du dépôt au 05/12/2026 vers 17 h

- Branche `master`. **65 commits locaux non poussés** depuis le dernier envoi (GitHub `main` = commit `105ee81a`, dont l'arbre est celui de `master` au commit `7115651e`). Vérifier avec `git rev-list --count 7115651e..HEAD`. Dernier commit au moment de l'écriture : `9153d615` (consigne 715, texte des offres écrit dans l'application).
- **Fichier modifié non commité au moment de l'écriture** : seulement `docs/JOURNAL_DES_CHANGEMENTS.md` (une session retouche ses propres lignes : durées des films). Le travail « offres d'emploi » est commité (`0970a05f`, `9153d615`). Premier réflexe à la reprise : `git status` ; lire `git diff` d'un fichier modifié avant de le commiter.
- Tests : `npm test` lancé le 05/12/2026 vers 17 h 10 : **4 138 tests, 4 138 réussis, 0 échec**. Les relancer à la reprise (`npm test` entièrement vert avant tout commit ; `node scripts/controlerFilms.js` pour les films).
- GitHub : rien n'est poussé depuis le 04/12/2026. Envoi seulement si Denis dit « mets-le sur Git » (méthode dans la mémoire `reference_mise_sur_github.md` du compte d'origine, résumée : commit `git commit-tree master^{tree} -p origin/main`, vérification d'avance rapide, recherche de secrets, push dans un onglet Terminal, jamais de force).

## 4. Ce qui est FAIT (vérifié dans le dépôt et le registre `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`)

### Bouton d'aide (ampoule), consignes 712, 713, 714
Détail dans `docs/ETAT_DES_CHANTIERS.md` (section « Bouton Aide »). En bref : fenêtre unique `modules/aide-fenetre/` (film de la page, phrase « À quoi sert cette page », trois portes : Me montrer pas à pas en deux choix, Lire l'essentiel, Un mot que je ne comprends pas qui ouvre le Lexique avec retour), porte « Où j'en suis » (après import d'une disquette reconnue, étape x sur y pour 5 modules, dates par module `modules/session-dates/`), aide guidée générique pour les 55 fenêtres sans aide dédiée (l'ampoule ne détruit plus une fenêtre ouverte), phrase « À quoi sert cette page » pour les 71 pages (29 phrases libres et textes génériques relus et validés par Denis le 05/12/2026), mesure d'usage Umami (4 événements, jamais de texte de la personne), « Aide sur cette page » trouvée par la recherche de l'accueil, flèche « Remonter » commune, clavier et lecteur d'écran de la visite (focus gardé, Tab piégé), ancien panneau « Besoin d'aide ? » supprimé, film de l'aide refait (`videos/gestes/aide.mp4`, 1 min, six passages) avec un renvoi par porte (`htmlExtraitVideo`, commit `4ac51144`). Tests de garde : `tests/aideVisiteGarde.test.js`, `tests/aideFenetre.test.js`, `tests/filmsParPage.test.js`. Ligne Nouveautés du 04/12/2026 posée.

### Panneau « Mon affichage » (variante A de la maquette, chantier TERMINÉ le 05/12/2026 sur décision de Denis : « ne plus rien y ajouter »)
`modules/panneau-affichage/`, sept réglages visibles (fond, confort de lecture, daltonien, taille, couleur des boutons, police, cartes) plus « Espace entre les lignes » et « Mouvements à l'écran », bandeau « Choisi », « Tout remettre » avec « Annuler », exemple compact sur téléphone seulement, brique `modules/focus-garde/`, flèche « Remonter » commune. Film `videos/gestes/affichage.mp4` refait (28 s, Kokoro). Ligne Nouveautés du 04/12/2026 posée. Test : `tests/panneauAffichage.test.js`.

### Films (consignes 709 suites 1 à 14, 715)
- Film 1 « Voir les réglages du CV » (`reglages-cv`, 3 min 42 s, 14 passages, frise), posé en haut du panneau de création du CV (commit `f6bfa89d`).
- Film 2 « Voir comment utiliser le grand aperçu » (`grand-apercu`, 1 min 35 s, 8 passages), posé tout en haut de la colonne d'outils et ouvert en grand sur la zone du CV (commit `066b83c6`).
- Film 3 « Voir les réglages de la lettre » (`reglages-lettre`, 1 min 40 s, 8 passages), posé en haut de la carte « La mise en page » de la lettre (commit `b39e0739`).
- Film de l'aide (voir plus haut).
- Films complémentaires : `complement-cv` (23 s, fenêtre « Le complément de votre CV », commit `97b80c50`), `coller-suite` (22 s, écran « Il manque la fin de la réponse », commit `3ff3dc6c`), `offres-demande` (29 s après retournage, fiche d'un métier et chemin « Les emplois en demande », commits `964b47d6` puis `0970a05f` ; Denis a demandé de dire que l'application ne publie ni ne repère d'offres et de rappeler d'activer la recherche web : c'est dans le film ET écrit dans l'application, texte validé par lui le 05/12/2026, fonction commune `pmfLegendeOffres`).
- Frise des films : numéros alignés sur une seule ligne, numéro touché ou survolé grandi, glisser du doigt de l'un à l'autre (consigne 709 suite 7).
- Voix : Kokoro est le moteur PAR DÉFAUT de `fabriquer.js`, `fabriquer_images.js`, `voix_court.py` (Piper seulement avec `VOIX_MOTEUR=piper`, jamais pour un film posé) ; l'ancienne chaîne de l'introduction longue en voix Piper est bloquée et notée abandonnée (`a2df068a`).

### Bords de colonne du CV (04/12/2026, consignes 710 et 711)
Ligne blanche de la colonne vallonnée corrigée, quatre sens ajoutés à « Créneaux » (A conservé, B1 petits créneaux, B2 timbre-poste, C entailles teintées), titre du métier lisible à cheval sur les colonnes inversées, essai de parcours `sensColonne` rejoué 5 sur 5 (`7115651e`). Poussé sur GitHub le 04/12/2026.

## 5. Ce qui RESTE À FAIRE ou N'EST PAS TRANCHÉ

### A. Consigne transversale de Denis (05/12/2026, notée au registre sous le numéro 716) : téléphone et options d'affichage `[effort : haut]`
Denis demande de s'assurer que **toutes les fenêtres et tous les films faits ici sont compatibles avec le téléphone portable et avec toutes les options de « Mon affichage »**, et qu'il y a une cohérence entre ces chantiers. Rien de cela n'est vérifié de bout en bout aujourd'hui. Ce qui est déjà prouvé : le panneau « Mon affichage » a été essayé sur téléphone et ordinateur en clair, en sombre et en texte très grand ; la maquette de l'aide a été essayée en clair, sombre et téléphone ; la frise des films est alignée sur téléphone. **Ce qui n'est PAS prouvé** :
- la fenêtre d'aide réelle (trois portes, pas à pas, « Où j'en suis », renvois du film, aide guidée générique) sur téléphone ;
- les lignes de film posées en haut du panneau de création du CV, du grand aperçu et de la lettre sur téléphone, et la fenêtre du film qui s'ouvre ;
- l'effet de CHAQUE option d'affichage sur ces nouveaux écrans : texte « Très grand », police serif, interligne « très aéré », daltonien, sombre, cartes compactes, mouvements réduits (les films ne doivent pas se lancer ni défiler en mouvement quand la personne a demandé de réduire les mouvements : à vérifier) ;
- l'ordre des couches : l'ampoule dans un panneau latéral (« Mon affichage ») ouvre l'aide de la PAGE, pas du panneau (cas connu, non filmé) ; la flèche « Remonter » ne doit recouvrir aucun bouton (corrigé pour « Annuler », à vérifier ailleurs).
Méthode proposée : outils existants `npm run telephone`, `npm run telephone:parcours`, `npm run telephone:modules` (balayages à 375 px) et `scripts/rendu/mesureTelephone.js`, plus un essai manuel au navigateur avec chaque réglage d'affichage ; ajouter les nouveaux écrans à ces balayages. Maquette seulement si un doute d'interface apparaît.

### B. Films
1. **Versions téléphone des films 1 et 2** (option B de Denis, consigne 709 suite 6) : plan serré, texte plus gros, une idée par passage, même frise. `[effort : haut]`, à tourner en Kokoro.
2. **Rappels par rubrique** (consigne 709 suite 8 c) : idée de Denis de poser dans chaque carte (En-tête, Réglages avancés, etc.) un petit rappel qui rejoue EXACTEMENT le passage correspondant du film général (même mécanisme que `htmlExtraitVideo` de l'aide). **En attente de maquette et de décision** de Denis. `[effort : moyen]`
3. **Offres d'emploi** : film et phrase dans l'application FAITS (voir section 4). **Reste à décider avec Denis : les deux autres endroits qui parlent d'offres** (paragraphe de la fiche, `modules/comprendre-les-metiers/parMetier.js` vers la ligne 318 ; module « Un CV, plusieurs métiers », `page2Metiers.js`), pour qu'aucun écran ne laisse croire que l'application publie ou cherche des offres.
4. **Autres endroits où un petit film aiderait** (consigne 715 b) : inventaire rendu, reste le choix de Denis ; le **Bilan (suggestions d'amélioration)** est le suivant proposé, écran exact à repérer, textes de voix à faire valider avant tournage.
5. **Lettre : couleurs et polices** : le film montre ce qui existe vraiment (six pastilles de couleur, trois polices). Idée de variété de Denis (douze couleurs de base du CV `_MEP_PALETTE_BASES` et dix polices du CV `_MEP_POLICES_DEBUT_PDF`, rangées en classiques et modernes) : **non décidée**, c'est un changement de l'application ET du Word (le Word écrit le nom de la police tel quel), à trancher AVANT de retourner le film de la lettre.
6. **Film `richesse-modeles`** : écarté par Denis (« trop prétentieux »). Il n'est plus déclaré (`VIDEOS_GESTES`, `films_sources.json`), mais `videos/gestes/richesse-modeles.mp4` et `scenarios/richesse-modeles.js` existent encore et `scenarios/reglages-cv.js` y fait référence comme matière. À retirer au passage de ménage, ou à garder comme matière : décision à acter.
7. **Ligne Nouveautés** (`data/nouveautes.js`) : posée pour l'aide et le panneau d'affichage (04/12/2026). **Pas encore posée** pour les films du CV, du grand aperçu, de la lettre, de l'aide, ni pour les films complémentaires : à ajouter à la fin du chantier, une ligne, date système réelle, dans le même commit. La page Nouveautés dit alors où trouver chaque film.
8. **Films à revoir** : `node scripts/controlerFilms.js` (au 05/12/2026 : 71 films, 49 à jour, **16 à revoir**, 6 non suivis) : `cv-pdf`, `pret`, `creer-assistant`, `creer-recit`, `reprendre-reformuler`, `pret-lettre`, `pret-entretien` (écran de collage modifié par le film « suite »), `lexique` (porte « Un mot »), `metiers` et les films de chemin `chemin-actions`, `chemin-questionnaire`, `chemin-recrute` (visite de l'accueil lue dans `data/metiers.js`), `lexique-recherche`, `reglages-cv` (marqué à revoir après le film du grand aperçu), `complement-cv` et d'autres. À chaque fois, vérifier si le changement d'écran est visible dans le film avant de retourner (la plupart des changements sont sans effet sur l'image). Les 6 non suivis : `aide`, `chatgpt-demande`, `chatgpt-recherche-web`, `perplexity-demande`, `disquette`, `chercher-accueil` (écran dans `js/app.js`).
9. **Licence de la voix SIWIS (Kokoro)** à vérifier avant publication large ; en-têtes HTTP Range à vérifier chez l'hébergeur Inkéo pour le placement dans une vidéo (voir `docs/CHANTIER_VIDEOS_REFAITES.md`).

### C. Aide
- **Bouton d'aide dans les autres fenêtres** : écarté volontairement (aide guidée générique à la place, l'ampoule reste la seule entrée). À rouvrir seulement sur retour d'essai.
- **Accessibilité de la fenêtre d'aide** de bout en bout (Tab, Échap, retour du focus sur l'ampoule, lecteur d'écran) : le clavier de la visite a été traité, la fenêtre elle-même n'a pas été éprouvée avec un lecteur d'écran. Rejoint le chantier accessibilité prévu après les modules.
- **« Où j'en suis »** : jamais essayé avec une vraie disquette, seulement avec des données simulées.
- **Mode sombre de la bulle et du panneau d'aide** : rendu correct en maquette et pour « Où j'en suis » (simulé) ; à rejouer sur les écrans réels (rejoint la section A).
- **Retrait de l'ancien code `panneauAide`** : le registre disait que son code restait en repli ; `grep` montre qu'il n'est plus dans `js/app.js` (il reste dans d'anciennes maquettes et dans le dossier `A_envoyer_sur_GitHub/`). Vérifier avec un grep de tout le dépôt avant d'écrire le contraire dans l'état des chantiers.

### D. Panneau d'affichage
Chantier terminé, rien à ajouter (décision de Denis). Reste seulement **l'essai à la main de Denis sur un vrai téléphone** (non écrit) et ce qui est « écarté ou reporté » dans `ETAT_DES_CHANTIERS.md` : contrôle automatique du panneau dans l'audit téléphone, « boutons plus grands » et contraste renforcé (chantier Accessibilité), réglages dans la disquette (poste partagé : décision de ne pas), garde de Tab de la visite guidée (dette dans `BRIQUES_COMMUNES.md`). Attention à la section A : Denis veut que les NOUVEAUX écrans respectent ces réglages.

## 6. Incohérences et dérives relevées pendant ces chantiers (à corriger ou à décider)

1. **`docs/ETAT_DES_CHANTIERS.md` ne parle pas des films des réglages** (CV, grand aperçu, lettre) ni des films complémentaires : `grep` des clés `reglages-cv`, `grand-apercu`, `reglages-lettre` donne 0. L'état vit seulement dans `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md` (709 et 715) et `docs/CHANTIER_FILMS_REGLAGES_CV_LETTRE_2026-12-04.md`. Un bloc de passation a été ajouté en tête de la Partie 0 le 05/12/2026 (résumé et renvoi vers ce message) ; il reste à détailler chaque film dans l'état. La section « Refaire toutes les vidéos » y est encore dite « TERMINÉE le 03/12/2026 », ce qui ne tient plus : des films ont été ajoutés et retournés depuis.
2. **Deux films portent le même libellé** « Voir comment récupérer la suite » (`complement-cv` 23 s dans la fenêtre du complément du CV ; `coller-suite` 22 s sur l'écran « Il manque la fin de la réponse »). Ils sont sur deux écrans différents, mais Denis peut juger la redondance ou le libellé ambigus : lui demander, puis éventuellement distinguer les libellés.
3. **Numérotation du registre** : les suites 10 à 14 de la consigne 709 sont rangées après la consigne 714 (lignes 1309 à 1315), et la 715 entre elles ; l'ordre de lecture n'est pas chronologique. Ne pas renuméroter, mais lire avec `grep -n "^709 (suite\|^71[0-9]"`.
4. **Mots de la consigne** : le registre dit « voix Kokoro (`ff_siwis`) obligatoire » ; la mémoire du compte d'origine (`feedback_voix_kokoro_partout_films.md`) le dit aussi, mais l'autre compte ne la voit pas : la règle est donc dans le registre, `docs/CHANTIER_VIDEOS_REFAITES.md` et `LECONS_A_NE_PAS_REPRODUIRE.md`. Après chaque tournage : lire « ok N kokoro » dans le journal et contrôler que les fichiers de voix de `blocs.json` sont à 24 000 Hz (le taux final du film, 96 000 Hz, est le même pour tous et ne prouve rien).
5. **Maquette de placement obsolète** : `docs/MAQUETTE_PLACEMENT_FILMS_CV_LETTRE_2026-12-04.html` imagine douze couleurs et dix polices pour la lettre et un ancien grand aperçu pour le film 2 ; les consignes 709 suites 5 et 12 le corrigent. Ne pas la prendre pour l'état réel.
6. **Documents de session hors dépôt** : l'audit initial de l'aide (`AUDIT_AIDE_2026-12-04.md`) et l'audit des films (`audit_videos_cv_lettre_2026-12-04.md`) ont été écrits dans le dossier de notes partagé des sessions, pas dans le dépôt. Leur essentiel est repris dans `ETAT_DES_CHANTIERS.md` (aide) et `CHANTIER_FILMS_REGLAGES_CV_LETTRE_2026-12-04.md` (films). Ne pas compter dessus.
7. **En-tête de `docs/ETAT_DES_CHANTIERS.md`** : « Photo actuelle - mise à jour 2026-09-30 » alors que la section a des mises à jour du 05/12/2026 ; corriger l'en-tête à la prochaine mise à jour de l'état.
8. **Faire le point des fichiers de travail** : le dossier `A_envoyer_sur_GitHub/` contient d'anciennes copies par lots (`lot-01` à `lot-09`) qui apparaissent dans les recherches de code ; ne jamais s'y fier pour le code actuel.

## 7. Plan proposé pour la reprise (ordre recommandé)

1. **Contrôle de départ** `[effort : bas]` : lire `CLAUDE.md`, `docs/TRAVAILLER_AVEC_DENIS.md`, partie 0 de `docs/ETAT_DES_CHANTIERS.md`, ce message ; `git log -15`, `git status` ; relancer `npm test` et `node scripts/controlerFilms.js` ; vérifier que les fichiers modifiés non commités de la section 3 sont commités ou compris.
2. **Mettre l'état des chantiers au clair** `[effort : bas]` : reporter dans `ETAT_DES_CHANTIERS.md` les films des réglages et complémentaires, corriger l'en-tête et le statut « terminé » des vidéos (section 6, points 1 et 7).
3. **Cohérence téléphone et affichage** `[effort : haut]` (section 5 A) : balayages à 375 px des nouveaux écrans, essai avec chaque réglage d'affichage, correction des défauts trouvés dans le même passage. C'est la consigne la plus récente de Denis.
4. **Décisions à demander à Denis** (une à la fois, avec recommandation, bénéfices et risques de chaque option) : phrase « pas d'offres publiées » dans l'application ; libellés des deux films « suite » ; couleurs et polices de la lettre ; maquette des rappels par rubrique ; sort de `richesse-modeles` ; prochain film (Bilan) ; versions téléphone des films 1 et 2.
5. **Films à retourner seulement si l'image a changé** (liste des 16) `[effort : moyen]`.
6. **Ligne Nouveautés et journal** pour les films, puis **envoi sur GitHub seulement si Denis le demande**.

## 8. Mode de travail conseillé

Mode A (maquette et questions avant code) pour tout doute d'interface ; mode B pour les corrections techniques sans doute. Annoncer le mode et l'effort au début de chaque tâche, étiqueter chaque tâche `[effort : bas / moyen / haut]`, Denis fatigué = une seule recommandation, réponses courtes et directes en français. Ne jamais écrire dans le dépôt pendant que Denis fait ses essais dans l'application (VS Code recharge la page à chaque fichier modifié) : noter dans le chat, écrire après.
