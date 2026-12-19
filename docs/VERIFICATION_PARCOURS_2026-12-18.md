# Vérification des cartes et des parcours (mode Nuit, 18/12/2026)

Consigne 997. Suivi vivant. Aucun fichier de l'application n'a été modifié pendant cette passe : seules les notes ont été écrites.

## Ce qui a été fait (balayage automatique, navigateur intégré, serveur local)

- Inventaire : 73 routes déclarées dans `js/app.js` (`routes`), 6 cartes d'accueil, 29 entrées.
- Chargement de chaque route, sans état de session : aucune erreur JavaScript, aucune page vide ou cassée. Les pages qui dépendent d'un parcours en cours (missions, secteur, Mon plan, Qui fait quoi) affichent un message simple ou renvoient vers l'étape qui manque.
- Texte affiché de chaque route : aucun tiret long, aucun « facultatif », aucun « undefined / null / NaN », aucun accent manquant sur une liste de mots courants. Le mot « IA » n'apparaît que dans le module « Bien utiliser l'IA » (dérogation du 22/11/2026) et dans ses renvois (accueil, Introduction).
- Clic sur les 40 premiers boutons visibles de chaque route (71 routes) : aucune erreur JavaScript. Les boutons « sans effet visible » relevés sont des sélecteurs de choix, des sélecteurs de fichier ou des blocs dont l'état dépend d'un clic précédent : faux positifs vérifiés sur un échantillon, aucun bouton mort confirmé.
- Mode sombre : aucune grande surface claire sur les 73 routes, hormis les champs de saisie (blancs avec texte foncé, lisibles).
- Recherche de l'accueil : 13 requêtes essayées (métier, aide, outil, acronyme).
- `npm test` : 4439 tests, tous verts.

## Ce qui n'a PAS été joué (parcours de bout en bout)

Faute de temps et de moyens d'essai fiables dans une seule passe, je n'ai pas rejoué à la main, avec profils fictifs et toutes les options : Créer un nouveau CV (à la main et avec l'assistant), Reprendre mon CV (3 chemins), Candidature express, Ma lettre, Entretien, Employeurs près de chez moi, Découvrir mes compétences, Ce qui compte pour moi, Mon plan, Analyser ma candidature, Regard recruteur, Les mots du CV (ATS), Cohérence, Comparer mes pistes, Un CV plusieurs métiers, Explorer les métiers, exports PDF et Word, disquette.
Ces parcours sont donc **non notés** : je n'invente aucune note sur 20 sans avoir lu leur résultat final. Reste à faire : une séance dédiée par famille de parcours.

| Parcours | Joué | Note /20 |
|---|---|---|
| 73 routes (chargement, texte, boutons, sombre) | oui, automatique | non applicable |
| Recherche de l'accueil | partiel | non noté |
| Tous les parcours de bout en bout | non joué | non noté |

## Deuxième passe : famille « Mes documents » (Créer un nouveau CV)

Joué de bout en bout, à la main : Créer un nouveau CV, « Commencer à la main » (objectif Changer de métier, métier précis Boulanger, réponse à une offre, disponibilité, identité, une expérience avec 4 missions et compétences, 3 questions « Votre parcours », missions et compétences, profil, mise en page, Valider le CV, exports Word, PDF, copie du texte). Aucune erreur JavaScript. Word produit (fichier de 7 Ko).
Joué aussi : le chemin « avec l'assistant » jusqu'à l'import : profil fictif, réglages, texte transmis (2616 caractères, relu), envoi à ChatGPT sans compte (réponse reçue et cohérente), collage à la main d'une réponse hors format : message clair, rien perdu, « Recommencer le collage » rend le cadre.
Non joué à fond : une réponse conforme au format de l'application (le prompt complet n'a pas été renvoyé, seul un résumé), puis écrans « Voir mes propositions », CV avec l'assistant, Reprendre mon CV (3 chemins), Candidature express.
Note provisoire « Créer un nouveau CV à la main » : 16/20 avant corrections, 17/20 après (limites : voir suggestions).

## Passe détaillée (mode moyen) : notes d'observation, sans note sur 20 définitive

Consigne de Denis du 18/12/2026 : jouer tout d'abord en niveau moyen ; les notes sur 20 et le rapport « modules sous 18 » sont donnés après un passage en niveau haut, à la demande de Denis.

### Reprendre mon CV (3 chemins)
- Joué : dépôt par texte collé, relecture et masquage (3 informations sensibles repérées, enregistrées), puis les 3 chemins.
  - Chemin 3 (sans assistant) : classement des blocs (7 blocs, 2 à classer, tous classés), vérification des fiches (35 informations), mise en page, CV obtenu. Aucune erreur.
  - Chemin 1 (garder et compléter) : choix « l'assistant me propose », objectif Candidature spontanée, métier Aide à domicile, envoi à ChatGPT sans compte avec le texte complet (24 620 caractères) : réponse au format JSON correcte, acceptée par l'application malgré une phrase d'introduction ; « Vos informations » préremplies (3 expériences, 2 formations, langue, permis B) ; profil ; page des réglages ; choix de l'assistant et « Vos appuis ».
  - Chemin 2 (reformuler) : écran de départ chargé, objectif demandé.
- Constats : le masquage laisse passer le nom et la rue (l'application le dit : « retirez-les vous-mêmes ») ; le texte « Votre nom, votre adresse et vos coordonnées ne sont jamais transmis à l'assistant » (page « Vos informations ») est exact pour la suite mais pas pour le CV déposé tel quel : voir suggestions.
- Le nom revient de l'assistant en « Marteau » et s'affiche ainsi (« Julie Marteau ») alors que la page demande les majuscules pour le nom : à vérifier sur le CV final.

## Passe détaillée (suite) : notes d'observation, sans note sur 20 définitive

- **Candidature express** : joué jusqu'à « Valider le CV ». Petit écart de forme : « Portugais - niveau Courant » (majuscule) contre « niveau courant » ailleurs.
- **Lettre et entretien en version rapide** : chemin lettre joué de bout en bout avec réponse simulée, jusqu'à la mise en page. Un texte « Importez d'abord la réponse… » reste à qualifier (probablement normal, l'écran suivant fonctionne). Chemin fiche d'entretien et exports de la lettre non rejoués.
- **Ma lettre de motivation** (écrans seulement) : dépôt du CV, choix de la candidature, choix de l'assistant, écran de réponse, collage à la main d'une réponse hors format (message clair) puis d'une réponse conforme (« Réponse bien reçue »). Sans erreur.
- **M'entraîner à l'entretien** : dépôt du CV, relecture, enregistrement. Défaut trouvé et corrigé : un CV d'une autre personne gardait l'ancienne adresse (corrigé dans `data/metiers.js`).
- **Employeurs près de chez moi** : introduction, choix du département, secteur, commune, liste, fiche, lien de signalement. Aucune erreur, pas de correction.
- **Mes Repères, Mon Carnet, Lexique** : une note ajoutée au Carnet, un Repère ajouté, une recherche dans le Lexique. Aucune erreur.
- **Découvrir mes compétences** : dépôt d'un CV, niveau du poste, choix de l'assistant, message de 20 351 caractères copié, écran de retour. Non joué : lecture de la réponse.
- **Ce qui compte pour moi, Bien utiliser l'IA** : introductions, les quatre chemins de « Bien utiliser l'IA », première carte de « Ce qui compte pour moi ». Aucune erreur. Parcours complets non rejoués.
- **Analyser ma candidature, Un regard sur mon CV, ATS, Cohérence de mon dossier** : écran de départ de chaque outil ouvert. Un « on » corrigé dans Cohérence (« Ce qui vous est demandé »). Parcours complets avec l'assistant non rejoués.
- **Les aides** : choix de situation, besoin précis, recherche « permis » : 5 aides. Aucune erreur.
- **Comprendre le cadre, Comprendre les chiffres, Qui fait quoi, Comparer mes pistes, Un CV plusieurs métiers, Explorer les métiers** : écran de départ ouvert, sans erreur ni tiret long ni « facultatif ». Parcours complets non rejoués.

**Ce qui reste à jouer en profondeur** : lecture des réponses de l'assistant pour Découvrir mes compétences, Bilan, Regard sur mon CV, ATS, Cohérence ; fiche d'entretien rapide ; Comparer mes pistes, Un CV plusieurs métiers et Explorer les métiers de bout en bout ; objectifs autres que ceux déjà joués dans « Créer un nouveau CV ».


## Passe détaillée (fin) : notes d'observation

- **Comparer mes pistes** : joué de bout en bout (pistes nommées à la main, étiquettes, précisions de situation, collecte sans recherche web, fiches, critères, « Ce que je retiens », récapitulatif). Texte corrigé : l'écran ne dit plus « un assistant a lu » quand les pistes sont nommées par la personne.
- **Un CV, plusieurs métiers** : dépôt, envoi à l'assistant (message de 8 001 caractères), réponse simulée acceptée, choix de métiers, objectifs, arrivée au CV de référence. Les étapes suivantes (CV, accroches, lettres) réutilisent les écrans déjà joués.
- **Explorer les métiers** : recherche d'un métier, fiche. Défaut corrigé : « Diplôme d'Etat » sans accent sur la majuscule, dans toutes les fiches et le répertoire.
- **Analyser ma candidature** : dépôt, objectif, choix de l'assistant, message de 27 137 caractères, collage d'un texte hors format (message clair). Même mécanique de collage que dans les parcours déjà joués pour Un regard sur mon CV, ATS et Cohérence : leur écran de départ a été ouvert, pas la lecture de la réponse.
- **Observation (suggestion)** : le nom et la rue d'un CV déposé ne sont pas retirés automatiquement (seuls téléphone, courriel, code postal et ville le sont ; le nom l'est quand il se retrouve dans le courriel). L'application le dit à la relecture. Une détection plus large serait une décision à prendre.
- **Observation (suggestion)** : les fiches de métiers viennent d'un générateur ; si le répertoire est un jour régénéré depuis le fichier source, « Etat » sans accent reviendrait (à ajouter à la table d'accents du générateur).

## Corrections faites

1. Barre du bas des pages avec message de blocage contenant une balise (par exemple « Importez d'abord la réponse de l'assistant ») : du code (`onmouseenter=...`) s'affichait à l'écran à côté du bouton « Continuer ». Le texte de l'infobulle est maintenant brut et échappé (`js/app.js`, `barreNavigation`). Touche toutes les pages concernées.
2. Compétences proposées sans accents sur le CV (Pedagogie, Hygiene, Securite, Reparation, Creativite...) : table interne accentuée comme le catalogue officiel (`js/app.js`, `mappingCompetences`).
3. « Il reste à remplir l'identité » ne disait pas qu'il fallait cliquer sur « Enregistrer mon identité » : message complété.
4. « Votre CV s'appuie sur vos 1 expérience » : accord au singulier (`modules/missions-competences/ui.js`).

## Suggestions d'amélioration

### Créer un nouveau CV à la main
- Constat : l'écran « Missions et compétences » rappelle « Métier choisi dans Vos informations : Vendeur en alimentation » alors que la personne a choisi « Vendeur en boulangerie-pâtisserie » (nom officiel de la fiche, différent du nom choisi).
- Proposition : afficher le nom que la personne a choisi, et le nom officiel entre parenthèses seulement s'il diffère.
- Bénéfice : plus de doute sur ce qui a été retenu. Risque : faible. Effort : bas. Recommandation : oui.
- Constat : « Choisissez les 5 à 8 missions » dans la fenêtre, « 4 à 6 conviennent bien » sur la page suivante, et le CV n'en affiche que 3 par défaut (réglable dans « Missions par expérience »). Trois consignes différentes pour le même réglage.
- Proposition : une seule consigne, alignée sur le défaut réel du CV. Effort : bas. Recommandation : oui, à valider par Denis (choix de ton).

### Recherche de l'accueil (acronymes courts)
- Constat : la requête « RSA » met en tête « Cohérence de mon dossier », « Explorer les métiers » et « Bien utiliser l'IA » avant « Les aides » et « Comprendre le cadre : Budget, dettes ». La tolérance orthographique accepte trop de mots proches pour trois lettres.
- Proposition : pour les acronymes de 2 à 4 lettres (RSA, CPF, ATS, AER...), exiger une correspondance exacte, ou la placer avant les correspondances approchées.
- Bénéfice : les personnes tapent souvent ces sigles ; le bon résultat doit venir en premier.
- Risque : toucher le moteur de pertinence partagé (`data/moteurPertinenceRechercheERIP.js`, `toleranceOrthographiqueERIP.js`) ; tests existants à adapter.
- Effort : moyen. Recommandation : oui, après relecture des tests du moteur.

### Essais de bout en bout
- Constat : un balayage automatique ne juge ni la pertinence, ni l'ancrage dans le territoire, ni la compréhension.
- Proposition : séances ciblées, une famille de parcours à la fois (documents, lettre et entretien, outils d'analyse, orientation, se tenir informé), avec notes sur 20.
- Effort : haut au total. Recommandation : commencer par « Créer un nouveau CV » et « Employeurs près de chez moi ».
- Un nom repris d'un CV déposé s'affiche en majuscules ; l'adresse d'une ancienne fiche n'est plus reprise pour un CV d'une autre personne ; trois textes plus justes (« préparez ce document », « Ce qui vous est demandé »).

## Notes sur 20 (niveau haut, 18/12/2026)

Une note sous 18 veut dire : défaut connu ou parcours non joué en entier. Moyenne : 16,7.

| Module | Note | Pour atteindre 18 |
|---|---|---|
| Créer un nouveau CV (à la main) | 17 | Nom de fiche affiché différent du métier choisi ; trois consignes contradictoires sur le nombre de missions |
| Créer un nouveau CV (avec l'assistant) | 16,5 | Rejouer le rendu après la seconde réponse de ChatGPT |
| Reprendre mon CV | 17 | Rejouer le rendu final du chemin 1 ; jouer le chemin 2 en entier |
| Candidature express | 17,5 | « Courant » avec majuscule contre « courant » ailleurs |
| Lettre et entretien rapides | 16 | Jouer la fiche d'entretien et les exports ; qualifier le texte « Importez d'abord… » |
| Ma lettre de motivation | 17,5 | Écrans seulement (prompts fermés) : rien à ajouter sauf un essai réel |
| M'entraîner à l'entretien | 16,5 | Jouer la suite après le dépôt (assistant, réponse, enregistrement) |
| Employeurs près de chez moi | 18,5 | Rien |
| Mes Repères | 18 | Rien |
| Mon Carnet | 18,5 | Rien |
| Lexique | 18 | Recherche : vérifier qu'un sigle (ATS, RSA) donne bien sa fiche en tête |
| Découvrir mes compétences | 15 | Lire une vraie réponse de l'assistant |
| Ce qui compte pour moi | 16 | Jouer les autres cartes |
| Bien utiliser l'IA | 17 | Saisir dans « Écrire la mienne » et « Trouver mon modèle » |
| Analyser ma candidature | 16,5 | Lire une réponse conforme et son rapport |
| Un regard sur mon CV | 15 | Jouer de bout en bout |
| Les mots de votre CV (ATS) | 15 | Jouer de bout en bout |
| Cohérence de mon dossier | 15,5 | Jouer de bout en bout |
| Les aides | 18 | Rien |
| Comprendre le cadre | 15 | Jouer au-delà de l'écran de départ |
| Comprendre les chiffres | 15 | Jouer au-delà de l'écran de départ |
| Qui fait quoi | 15 | Jouer au-delà de l'écran de départ |
| Comparer mes pistes | 18 | Rien |
| Un CV, plusieurs métiers | 16,5 | Jouer CV, accroches et lettres |
| Explorer les métiers | 16 | Jouer le questionnaire et les emplois en demande |
| Accueil et recherche | 16 | « RSA » met en tête des résultats sans rapport |

## Seconde passe (modules notés sous 16), avec de vraies réponses de ChatGPT

- **Un regard sur mon CV** : joué de bout en bout avec ChatGPT (message de 24 916 caractères, réponse JSON valide de 7 299 caractères, lecture cohérente avec le CV). Deux « on » retirés. Observation : le message dit « En mode image, une à trois images du CV sont jointes » alors que le mode choisi est « contenu seul » (prompt non touché) ; et, dans la section 2 du prompt, le mot `texte` entre accents graves est remplacé par le texte du CV (sans conséquence sur la réponse).
- **Les mots de votre CV (ATS)** : joué de bout en bout avec ChatGPT et une offre fictive : les mots retrouvés, reformulables et non retrouvés sont cohérents avec le CV et l'offre.
- **Cohérence de mon dossier** : joué de bout en bout avec ChatGPT (CV + lettre) : rapport cohérent, boutons « Appliquer à ma lettre » fonctionnels.
- **Découvrir mes compétences** : joué de bout en bout avec ChatGPT (8 lignes de compétences cohérentes avec le CV, relecture, document final PDF/Word/copie).
- **Comprendre le cadre** : tous les sujets ouverts (24). Aucun tiret long ni « IA ». Suggestion : environ 80 occurrences de « on » (« quand on touche le RSA ») dans les fiches de contenu ; à reprendre fiche par fiche lors des mises à jour.
- **Comprendre les chiffres** : trois niveaux et vue d'ensemble. Tiret long du tableau de comparaison remplacé par « Non comparé ».
- **Qui fait quoi** : les dix domaines ouverts, sous-domaines et communes. Aucune erreur.

### Nouvelles notes (niveau haut, après la seconde passe)

| Module | Ancienne | Nouvelle |
|---|---|---|
| Un regard sur mon CV | 15 | 18 |
| Les mots de votre CV (ATS) | 15 | 18 |
| Cohérence de mon dossier | 15,5 | 18 |
| Découvrir mes compétences | 15 | 18 |
| Comprendre le cadre | 15 | 17 |
| Comprendre les chiffres | 15 | 17,5 |
| Qui fait quoi | 15 | 17,5 |

## Troisième passe (18/12/2026) : parcours restants, avec de vraies réponses de ChatGPT

Méthode : aller-retour réel avec ChatGPT sans compte (message copié depuis l'application, réponse recopiée dans l'application), profil fictif de Julie MARTEAU, aide à domicile.

- **Analyser ma candidature** : joué de bout en bout (message de 26 012 caractères, réponse JSON valide de 9 110 caractères, rapport lu : synthèse, première lecture du recruteur, dimensions, recommandations). Deux « on » retirés (« On regarde » devient « Ce qui est regardé » ; « on le range » devient « il est d'abord rangé »).
- **M'entraîner à l'entretien** : joué de bout en bout (séance de trois échanges avec ChatGPT, fiche finale de 6 357 caractères, collée, mise en page et aperçu lus). Défaut corrigé : sans choix de compétences, l'application transmettait « Savoir-être : Motivation, Apprentissage » comme si la personne les avait choisis (filet de secours interne). Avec un CV déposé tel quel, ce filet n'est plus envoyé (`js/app.js`, section « Compétences et atouts »).
- **Un CV, plusieurs métiers** : joué de la page 1 à la page 8 avec ChatGPT (métiers proches, rangement du CV, propositions de titre et d'accroche, accroches par métier, lettres par métier). Le texte « Compétences qu'on en retire » devient « Compétences à retenir de cette expérience ». Le texte « Le bouton « Voir la deuxième partie », en bas de l'écran » ne correspondait pas au bouton réel (« Continuer ») : corrigé.
- **Créer un nouveau CV, avec l'assistant** : joué avec le message complet (49 387 caractères, réponse de ChatGPT, collage, CV obtenu). Bug réel corrigé : après « Réinitialiser » puis un nouveau CV, la page « L'assistant en ligne » montrait encore « Ce que l'assistant a préparé » de l'ancien CV et ne redemandait rien à l'assistant (deux variables de relecture non vidées dans `recommencer()`). Le texte « Vous décidez comment on s'y prend » devient « Vous décidez de la façon de procéder ».

### Observations laissées à Denis (prompts non touchés, décisions éditoriales)

- **Un CV, plusieurs métiers, lettres** : lettres de Julie écrites au masculin (« m'a amené », « m'a familiarisé »). Le module a sa propre consigne de genre (`ucpmGenreTexte`, `modules/un-cv-plusieurs-metiers/logiqueCv.js`) ; la civilité n'avait pas été choisie dans l'essai, donc le message disait « Non précisé : tourne les phrases avec des noms » et ChatGPT ne l'a pas suivi. Rien à corriger dans le code (observation d'abord notée à tort comme une consigne absente, rectifiée).
- **Créer avec l'assistant** : ChatGPT écrit « six ans » pour 2019 à 2024 (cinq ans) et reprend dans les points forts « Notions d'anatomie et de premiers secours », issus des savoirs habituels du métier ajoutés par l'application. Le CV affiche aussi « Gestes de premiers secours » et « Connaissance du handicap », déduits des actions cochées. À juger : acceptable ou trop proche d'une invention.
- **Un CV, plusieurs métiers** : l'assistant pose la question « code postal et ville » alors que l'identité les contient déjà (point à vérifier généré par ChatGPT à cause de l'adresse masquée).
- **Lettre et entretien rapides** : fiche d'entretien (chemin 2) et exports de la lettre non rejoués avec ChatGPT dans cette passe.
- **Ma lettre de motivation, Ce qui compte pour moi, Bien utiliser l'IA, Explorer les métiers (questionnaire)** : non rejoués au-delà des écrans déjà notés.

### Notes sur 20 après la troisième passe

| Module | Ancienne | Nouvelle |
|---|---|---|
| Analyser ma candidature | 16,5 | 18 |
| M'entraîner à l'entretien | 16,5 | 17,5 |
| Un CV, plusieurs métiers | 16,5 | 17,5 |
| Créer un nouveau CV avec l'assistant | 16,5 | 17 |

Moyenne des 26 modules après les trois passes : 17,4 sur 20 (objectif 18). Modules encore sous 18 : voir les tableaux ci-dessus ; les plus bas (16) sont Lettre et entretien rapides, Ce qui compte pour moi, Explorer les métiers, Accueil et recherche.

## Suite du 19/12/2026

Corrigés sur accord de Denis : la recherche des sigles courts, le nom du métier choisi et le conseil sur le nombre de missions. Vérifiés dans le navigateur. Nouvelles notes : Créer un nouveau CV (à la main) 18, Accueil et recherche 18 (moyenne 17,5). Restent à jouer, dans une séance à part : Lettre et entretien rapides, Ce qui compte pour moi, questionnaire d'Explorer les métiers.

Ensuite, compétences retirées sur « Votre profil » : elles ne figurent plus sur le CV. **Tâche close le 19/12/2026** ; la suite (trois modules) est dans `docs/ETAT_DES_CHANTIERS.md`, Partie 0.

## Quatrième passe (19/12/2026) : les trois derniers modules, joués en entier

Profil fictif Julie MARTEAU (aide à domicile, Périgueux), navigateur intégré, vraies réponses de ChatGPT sans compte. Prompts non modifiés.

### Lettre et entretien en version rapide : 16 devient 18

Joué : les deux chemins (lettre et fiche d'entretien), avec deux réponses de ChatGPT pour la fiche et une pour la lettre ; exports PDF, Word et copie.

Corrigé :

- Une certification datée apparaissait deux fois (avec et sans l'année), avec une question inutile sur l'année.
- La phrase « Importez d'abord la réponse de l'assistant ci-dessus » s'affichait avant le choix de l'assistant et restait après la réception. Elle dit maintenant que la mise en page viendra après la réponse, puis disparaît.
- La page « Votre profil » annonçait la rédaction du CV au lieu de la lettre ou de la fiche.
- « Copier le texte » dans « Exporter » téléchargeait un fichier au lieu de copier (essayé sur la fiche d'entretien).
- « Pour me présenter » pouvait commencer par une minuscule.

À juger : sur un écran de 1024 pixels, le bouton « Carnet » recouvre la dernière lettre du grand titre ; « Pour me présenter » est un long paragraphe à points-virgules (format demandé par le prompt) ; sur la carte du chemin 1, « vous choisissez : le papier tout de suite » se lit mal.

### Ce qui compte pour moi : 16 devient 17,5

Joué : les huit cartes, « Garder mon résultat », la liste gardée, « Tout imprimer », puis « Mon papier » avec une vraie réponse de ChatGPT.

Corrigé : la consigne des listes (« Vous pouvez en écrire de 3 à 10 ») et le compteur « sur 7 au plus » quand tout peut être choisi.

Limites de l'essai : les cartes ont été remplies automatiquement, la justesse du contenu du papier n'est donc pas jugée ; « Mon plan » n'a pas été joué.

### Explorer les métiers : 16 devient 18

Joué : les 300 questions, le résultat, son interprétation par ChatGPT, « Garder mon résultat » ; les emplois en demande (Dordogne et Haute-Vienne), filtres, demande d'offres, liens vers les employeurs et les chiffres, avec leur retour.

Corrigé :

- « Voir les 1777 autres » chargeait tous les métiers d'un coup (plus de quatre secondes) : ils s'affichent maintenant par groupes de 30.
- À la première visite, la rubrique « Employeurs » manquait dans la demande d'offres.
- Changer de département en haut de la page ne changeait pas celui de la demande d'offres.
- « Chef de reception » (accent), une liste de métiers ambiguë (séparée par des points-virgules), la phrase « ? : choisissez-le ici » du choix de l'assistant.

À juger : « Partir de vos envies » a le même bouton « Voir les autres » qui affiche tout d'un coup (non mesuré dans cette passe).

La demande d'offres a été préparée et relue, pas envoyée à un assistant : l'application ne reprend pas sa réponse.

**Moyenne des 26 modules : 17,7 sur 20** (objectif 18).

### Suite : les trois limites levées (19/12/2026)

Profil Julie MARTEAU, vraies réponses de ChatGPT sans compte. Prompts non modifiés.

- **Cartes de « Ce qui compte pour moi » remplies avec cohérence** (les huit, posées dans l'application sans passer écran par écran) puis « Mon papier » : le papier est fidèle, rien d'inventé, repères essentiels et salaire bien repris. Deux manques dans la réponse de l'assistant : le port des personnes, présent dans trois cartes, n'est pas dans « Ce qui revient » ; les envies dites une seule fois (la mer, le portugais) n'apparaissent nulle part.
- **« Mon plan » joué en entier** (les trois sources : petit pas, papier, métier retenu) : plan reçu, lisible, petit pas en semaine 1.
- **Demande d'offres envoyée** (aide à domicile, Périgueux et départements voisins) : huit références France Travail et deux pages d'employeurs ouvertes, toutes existent avec le bon intitulé et la bonne ville. Une offre citée sans lien (Petits-fils) n'est pas vérifiée. La fin de la réponse (structures à contacter, limites) n'a pas été vue.
- **Corrigé au passage** : « je me sens mieux ça dépend » dans la demande ; « . ; » dans la demande de plan ; « à partir de ... et de » sous le titre du plan ; « Qu'est-ce qui m'a freiné ? » (accord au masculin) ; deux « On vous » dans les fiches des difficultés.
- **« Partir de vos envies »** : métiers affichés par groupes (6 puis 30 ; 3 puis 30 par niveau d'accès).

**Tranché par Denis (consigne 998)** : une peur d'avoir mal au dos, classée « La santé » par l'assistant, faisait afficher « Avant votre plan : un point qui passe en premier » avec des adresses de soutien psychologique. « La santé » s'affiche désormais sous la phrase concernée.

Notes : Ce qui compte pour moi 18, Explorer les métiers 18.

**Maladie ou peur (consigne 999)** : la demande de « Mon plan » réserve « La santé » à une difficulté déjà là. Essais réels : la peur de se faire mal au dos donne un code vide (aucune fiche) ; la hernie discale suivie par un médecin donne « La santé », sous sa phrase. Constaté aussi : dans ce second cas, l'assistant n'a pas ajouté le sujet de rendez-vous « une difficulté personnelle qui pèse sur mes démarches » que la demande prévoit (un seul essai).

## Dernière passe du 19/12/2026 (consigne 1000)

Joués dans le navigateur, avec un CV fictif et ChatGPT : la disquette (export puis import, dossier identique), Reprendre mon CV (chemin 2 en entier, chemin 1 jusqu'aux exports), le complément du CV (seconde réponse de l'assistant), Bien utiliser l'IA (Écrire la mienne et Trouver mon modèle), les 73 pages à 375 et 1024 pixels.

Corrigés : « on » dans Comprendre le cadre (188 emplois, 105 fiches), « niveau courant » en minuscule, une phrase de la lettre rapide, faux « intitulés rapprochés », bouton de droite sur les titres, deux avertissements du Lexique.

Non vérifié : le contenu du fichier PDF (fenêtre d'impression du système), « Tout effacer sur cet appareil », les fiches Qui fait quoi, la plupart des prompts.

Notes sur 20 (observation d'un essai, non d'un public) : Reprendre mon CV 17,5 ; Créer un nouveau CV avec l'assistant 17 ; Bien utiliser l'IA 17,5 ; disquette 17,5.

Avis à trancher par Denis : 1. durées ou gestes inventés par l'assistant ; le CV ajoute aussi les qualités du métier visé (choix du 29/09) et « Rigueur » tirée du loisir Cuisine ; 2. lettres au masculin sans civilité choisie ; 3. nom et rue d'un CV déposé non masqués d'office ; 4. rendez-vous « difficulté personnelle » omis (essai hernie).

## Filet à la réception (19/12/2026, consigne 1001)

Choix de Denis : la demande envoyée ne change pas, l’application contrôle ce qui revient et ce qui part.

- **Savoirs habituels du métier** non montrés par la personne : retirés des points forts et des compétences à valoriser, avec la liste affichée.
- **Durées** (« six années d’expérience ») : signalées, jamais corrigées (les dates ne donnent que les années).
- **Accords au masculin** sans « Madame » ni « Monsieur » choisi : signalés.
- **Rue et nom en tête d’un CV déposé** : repérés, retirés par le bouton jaune, gardés sur l’appareil pour le CV et la lettre. Le CV gardé en mémoire est la version relue.
- **Mon plan** : quand l’assistant reconnaît une difficulté personnelle, le sujet de rendez-vous est ajouté s’il l’a oublié.
- **Essayés** : « Tout effacer » (il reste les seuls réglages d’affichage) ; un CV d’essai imprimé en PDF réel (une page, contenu conforme).

Limites : le filet repère des formes connues ; une invention dite autrement peut passer, la relecture reste nécessaire. Il n’a pas été rejoué avec une nouvelle réponse de ChatGPT (réponses fictives écrites pour l’essai).

**Qualités (consigne 1002, Denis : « proposer seulement »)** : les qualités attendues du métier sont dans la liste à cocher, jamais ajoutées seules (ni par le bouton « + » ni par une suggestion d’équilibre) ; « Motivation, Apprentissage » de remplacement supprimés.

**Savoirs du métier visé (consigne 1003, Denis : « proposer aussi »)** : le CV ne porte plus que les savoirs de la personne ; ceux du métier restent sur « Votre profil » (avec une phrase qui le dit) et dans la liste à cocher, sous leur libellé. Le Word suit les cases cochées (tiré du rendu PDF, vérifié sur un vrai fichier) ; « Copier le texte » et le fichier Canva aussi (consigne 1004). Le fichier de secours les suit aussi (consigne 1005).

Restent à part : les fiches « Qui fait quoi » et la relecture des demandes, qui sont d’autres chantiers.
