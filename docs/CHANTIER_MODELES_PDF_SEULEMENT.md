# Chantier : cinq modèles de CV « PDF seulement » (consignes 1030 et 1031)

> **CLOS (relevé du 24/12/2026)** : les modèles gardés sont codés. Reste seulement la consigne 1031 (tirage selon le CV), suivie dans `docs/RESTE_A_FAIRE_2026-12-24.md`.

Passation écrite le 22/12/2026 au soir, à la demande de Denis (fatigué, reprise possible sur un autre compte). Lire d'abord `docs/VERIFICATION_LECTURE_PDF_2026-12-22.md`.

## Ce qui est fait (tout sur master, rien envoyé à distance)

Les cinq modèles Une de journal, Bento, Affiche, Rivière, Plan de métro existent en PDF seulement (jamais en Word, le bouton Word est masqué avec explication) dans les trois formats : A4 complet, A4 une page, Mini CV A5 (debout et couché). Denis les a vus et les trouve « vraiment très bien » : **aucun changement d'apparence ne doit être fait**.

| Commit | Contenu |
|---|---|
| `921f8d16`, `aeaf841f`, `6ddd18ce`, `0ddcdac4` | Phases 1 à 3 : les modèles dans les trois formats ; correction d'un ancien défaut (expériences disparues du Mini CV après un modèle Créatif) |
| `fd389aa3` | Vérification de lecture des PDF, trois défauts corrigés (Affiche A5 sans coordonnées, courriel coupé sur le Journal A5, page blanche en A4 une page pour Bento et Plan de métro), outil `scripts/rendu/verifierLecturePdf.js` |
| `4ba3092b` | Ordre du texte dans le PDF remis dans l'ordre de la page, **A4 seulement** (règles `_PDF_COMPLET_ORDRE` dans `modules/cv-pdf-html/cvPdfCompletModeles.js`), outil `scripts/rendu/essaiOrdreTextePdf.js` |

## État au 22/12/2026 (reprise de l'après-midi)

Fait depuis la passation : ordre du texte du PDF en A5 (`a40d353f`), petites images du CV complet refaites (`1f00d351`), mention « courriel ou main propre » pour Journal, Bento, Affiche, Rivière (liste `_PDF_MODELES_LECTURE_FRAGILE`, `cvPdfCompletModeles.js`). Les anciens modèles du CV complet ont été contrôlés à l'impression : aucune page poussée.

## Ce qui reste à faire

1. ~~Film du choix simple du CV~~ : refait le 22/12/2026 (ordinateur et téléphone, voix Kokoro, quinze modèles).
2. Six nouveaux modèles : maquette prête, `docs/MAQUETTE_SIX_MODELES_PAR_METIER_2026-12-22.html` (Ticket de caisse, Carte d'embarquement, Plan technique, Carte de menu, Classeur à onglets, Planning des années). **Denis garde les six (22/12/2026), à coder.** Il a demandé des modèles plus riches : `docs/MAQUETTE_SIX_MODELES_ILLUSTRES_2026-12-22.html` (Arbre, Ville, Sentier, Nuit étoilée, Carnet de collage, Années soixante-dix), **en attente de son choix**.
3. Pas de ligne dans `data/nouveautes.js` tant que ces modèles ne sont pas annoncés au public (décision à prendre avec Denis).

## Idées notées, à faire plus tard

- **Consigne 1031** (`docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`) : le dé, les figures géométriques et les compositions tirés **selon le CV** (nombre d'expériences, longueur des textes, photo, métier visé, couleur), pas au hasard pur ; écarter ce qui convient mal. En deuxième temps : auditer le tirage actuel, maquette et questions à Denis avant de coder.
- **6 à 8 modèles de plus, très différents, en PDF seulement, rattachés à des métiers** (avis de Claude, non validé) : Ticket de caisse (commerce, restauration), Carte d'embarquement (transport, logistique), Plan technique (bâtiment, industrie), Carte de menu (cuisine, hôtellerie), Fiche de soin (santé, social), Semaine type (métiers à horaires). Maquette d'abord. Chaque modèle dirait « pour qui il est fait ». Les modèles sobres restent proposés en premier.
- **Fonctionner sans assistant en ligne** : l'application n'a pas d'assistant intégré (elle prépare une demande que la personne colle ailleurs). Faisable par règles et modèles de texte : lettre à trous guidée, comparaison offre / CV par mots-clés, contrôle des dates, questions d'entretien avec grille d'auto-évaluation. Pas faisable au même niveau : comprendre et reformuler un récit libre (un modèle dans le navigateur est trop lourd et mauvais en français ; un service payant casse « statique, gratuit »).
- **Bonus d'usage** : accessibilité puis découpage de `js/app.js` (environ 30 900 lignes, filet de 4 502 tests) ; contrôles de nuit (ouvrir chaque modèle avec un dossier très rempli, signaler débordements, liens cassés, chiffres périmés) ; trier `docs/IDEES_A_RECLASSER.md` (environ 960 lignes) ; essai sur un vrai téléphone (noté « non fait » depuis novembre).

## À savoir pour reprendre

- Serveur de développement : outil de prévisualisation, configuration `site-v2-python-server`, port 8123. Jamais de serveur lancé avec Bash.
- `outils/verification/recolte-87.json` (non suivi) n'est pas à moi : ne pas le toucher ni le committer. Ne pas toucher non plus à `outils/verification/*` ni à `modules/mon-territoire/contenu/*`.
- Date système vérifiée le 22/12/2026. Jamais de push sans demande de Denis.

## Choix de Denis au 22/12/2026 (à coder, PDF seulement)

- **Par métier (six, tous gardés)** : `docs/MAQUETTE_SIX_MODELES_PAR_METIER_2026-12-22.html`.
- **Illustrés** (`docs/MAQUETTE_SIX_MODELES_ILLUSTRES_2026-12-22.html`) : L'arbre, Le sentier, La nuit étoilée, Le carnet de collage, Les années soixante-dix gardés ; « Ma ville, mes années » abandonné (consigne 1038).
- Avant de coder : audit du code des cinq modèles PDF déjà en place et plan à proposer.

- **Sobres** (`docs/MAQUETTE_SEPT_MODELES_SOBRES_2026-12-22.html`, consigne 1036) : Le cadran, Les strates, La table des éléments, La page du dictionnaire, Face A / face B, La salle d'exposition. **En attente du choix de Denis.**

- **Choix sur les sobres (consigne 1037)** : Le cadran, Les strates, Face A / face B, La salle d'exposition gardés ; table des éléments et dictionnaire redessinés, à confirmer ; « Ma ville, mes années » abandonné dans toutes ses versions (consigne 1038), ne pas le coder.
- **Point du 22/12/2026 au soir (consignes 1039 et 1040)** : Le cadran et La page du dictionnaire gardés ; strates, table, face A / face B et salle d'exposition redessinées sur fond blanc, à choisir. Idées repérées sur Internet, proposées à Denis : grandes durées devant chaque expérience (conseillée), couverture de magazine avec photo ; écartées : grille à libellés en marge (proche de « Titres à gauche »), étiquette d'envoi (décor).
- **Consigne 1041** : la maquette `MAQUETTE_SEPT_MODELES_SOBRES` est devenue la page « modèles à choisir » (grandes durées, couverture de magazine avec et sans photo, puis les quatre redessinés). **En attente du choix de Denis**, avant le plan d'ajout dans l'application.

## Plan d'ajout des 19 modèles (23/12/2026, à valider par Denis)

**Audit du code réel** : la liste est `_PDF_MODELES_COMPLET` (`cvPdfCompletModeles.js`), un bloc de style et au besoin un assemblage par modèle ; la liste « Une page » reprend tous les « PDF seulement » (`_htmlSimpleVignettesComplet(true)`, `js/app.js`) ; le Mini CV A5 a sa propre liste et ses propres styles (`cvPdfModelesA5.js`) ; le dé tire les « PDF seulement » avec une chance égale à leur nombre divisé par 45 (à corriger avant d'en ajouter) ; l'ordre du texte du PDF se règle par modèle (`_PDF_COMPLET_ORDRE`) ; tests à étendre : `tests/cvPdfCompletModeles.test.js`, `tests/miniaturesModeles.test.js`.

**Point le plus risqué** : les maquettes sont dessinées pour trois expériences et un nom court. Les modèles dont le contenu s'enchaîne s'adaptent seuls ; ceux à positions fixes (dessins, cadran) demandent une règle pour 1, 2, 4 expériences et plus, avec la suite en page 2 ou le modèle non proposé.

**Étape 0 (effort haut)** : ranger la liste en familles, ajuster le dé, poser la règle du nombre d'expériences.

1. Groupe 1 (le plus sûr) : grandes durées, dictionnaire, table des éléments, Face A / face B, salle d'exposition.
2. Groupe 2 : couverture de magazine (une seule entrée : avec photo s'il y en a une, sinon l'encadré), strates, cadran, ticket de caisse, carte de menu.
3. Groupe 3 : carte d'embarquement, plan technique, classeur à onglets, planning des années.
4. Groupe 4 (le plus délicat) : arbre, sentier, nuit étoilée, carnet de collage, années soixante-dix.

Chaque groupe est essayé par Denis avant le suivant. **À décider** : Mini CV A5 ou non (conseil : non, A4 une page et complet seulement).

## Étape 0 et groupe 1 faits (23/12/2026), à essayer par Denis

- **Codé** : Grandes durées, Dictionnaire, Table des éléments, Face A / face B, Salle d'exposition (`modules/cv-pdf-html/cvPdfCompletModelesIdees.js`), en A4 « Complet » et « Une page ». Pas en Mini CV A5.
- **Étape 0** : « voir tous » du CV complet rangé en « PDF et Word » et « PDF seulement » (familles plus fines à revoir avec les groupes suivants) ; le dé garde une part fixe de modèles sans Word (un sur trois en « Complet », un sur neuf en « Une page ») ; règle du nombre d'expériences : la suite passe en page 2 (essayé avec 1 et 7 expériences).
- **Durées** : écrites seulement si les deux dates ont un mois ; sinon l'année de début ; le temps total disparaît si une durée manque ou si deux expériences se chevauchent.
- **Lecture par les logiciels de tri** : les cinq reçoivent le conseil « courriel ou main propre » (titres espacés ; le Dictionnaire renomme aussi des rubriques).
- **Reste** : essai de Denis, puis groupe 2. Pas de ligne dans `data/nouveautes.js` avant sa décision.

## Groupe 2 fait (23/12/2026), à essayer par Denis

Groupe 1 accepté (« Oui, groupe 2 »).

- **Codé** : Magazine, Strates, Cadran, Ticket de caisse, Carte de menu (A4 « Complet » et « Une page »).
- **Magazine** : avec photo ; sans photo, un encadré avec le temps total (seulement s'il est sûr) et les compétences.
- **Cadran** : les arcs sont posés bout à bout, sans échelle de dates (aucun trou visible). Les trois expériences les plus récentes entourent le cercle, les autres suivent sous « Auparavant ». Textes longs : le cercle seul, puis les expériences l'une sous l'autre.
- **Ticket** : le code-barres disparaît plutôt que de partir seul sur une deuxième page.
- **Lecture par les logiciels de tri** (`verifierLecturePdf.js`, 23/12) : Ticket et Carte de menu sont bien lus, donc pas de conseil « courriel ou main propre » ; Magazine, Strates et Cadran le reçoivent.
- **Reste** : essai de Denis, puis groupes 3 et 4.

## Groupe 3 fait (23/12/2026), à essayer par Denis

Groupe 2 accepté (« Oui, groupe 3 »).

- **Codé** : Billet de voyage (la « carte d'embarquement » de la maquette, renommée pour tenir sur la vignette), Plan technique, Classeur, Planning.
- **Plan technique** : le cartouche des coordonnées est en haut (en bas, il aurait chevauché le texte d'une page pleine). La cote va de la première année à la dernière, ou « aujourd'hui ».
- **Planning** : une barre par expérience, à sa place sur les années ; une expérience sans date n'a pas de barre ; les périodes sans travail se voient (dit dans la maquette).
- **Classeur** : le parcours passe en trois colonnes dès trois expériences.
- **Lecture par les logiciels de tri** (23/12) : les quatre sont lus dans l'ordre. Seul le Billet de voyage garde le conseil « courriel ou main propre » (le parcours s'y intitule « Mes escales »).
- **Taille du texte** : avec de grands caractères, la dernière case d'un modèle peut passer en page 2, comme sur les modèles plus anciens.
- **Reste** : essai de Denis, puis groupe 4 (arbre, sentier, nuit étoilée, carnet de collage, années soixante-dix).

## Groupe 4 fait (23/12/2026), à essayer par Denis

Groupe 3 accepté (« Oui, groupe 4 »). C'est le dernier groupe de la liste.

- **Codé** dans `modules/cv-pdf-html/cvPdfCompletModelesIllustres.js` : L'arbre, Le sentier, Nuit étoilée, Carnet collé, Années 70.
- **Différence avec la maquette** : le texte n'est plus posé à une place fixe sur le dessin. Il est dans des cartes qui grandissent avec lui ; le dessin reste au fond de la première page, les pages suivantes sont simples. Les compétences dessinées une à une dans la maquette (constellation, pommes, fleur) suivent le nombre réel.
- **Retiré** : les constellations reliées, les tickets et les tourne-disques en gros dessins, qui ne tenaient pas avec un vrai CV.
- **Essais** : 1, 3, 4 et 7 expériences, nom très long, avec et sans photo. Avec l'exemple (3 expériences), chacun tient sur une page.
- **Lecture par les logiciels de tri** : Le sentier, Nuit étoilée, Carnet collé et Années 70 sont lus dans l'ordre ; L'arbre inverse l'ordre des expériences à la lecture (deux colonnes en quinconce). Les cinq gardent le conseil « courriel ou main propre ».
- **À savoir** : Nuit étoilée demande beaucoup d'encre ; les lettres « écrites à la main » (Carnet) et rondes (Années 70) sont des polices de Windows, remplacées ailleurs.
- **Piège rencontré** : la protection de lisibilité ne voit pas un dessin de fond ; sur une page foncée, il faut donner une couleur de fond unie, sinon le texte clair est repassé en sombre. Dans un PDF, une ombre ou un découpage posé sur un bloc de texte le change en image ou le fait lire après le reste.
- **Accepté par Denis le 23/12** (« Oui, ils me vont ») : les dix-neuf modèles sont annoncés sur la page « Nouveautés ». Essayés aussi sur « A4 une page » (1 page même avec sept expériences). Liste terminée.

## Mini CV A5 : cinq de plus (24/12/2026), acceptés

- **Codé** dans `modules/cv-pdf-html/cvPdfModelesA5Idees.js` (consigne 1050) : Ticket de caisse, Carte de menu, Billet de voyage, Années 70, Nuit étoilée, debout et couché. Commit `595ed96c`.
- **Accepté par Denis le 24/12** (« Ils me vont ») : partie fermée.
