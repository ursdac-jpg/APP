# Métiers : le quotidien, le pont avec les choix, des propositions à portée (24/12/2026)

Mode A, effort haut. **Avis rendu, rien codé, en attente des décisions de Denis** (consigne 1070).

## Demande

Éviter les propositions tranchées à partir de goûts vagues ; montrer le quotidien réel de chaque métier ; relier ce quotidien aux choix de la personne ; inviter à rencontrer un professionnel ; ne pas proposer un métier sur la base d'un loisir débutant ou très au-dessus du niveau, sans jamais inhiber ; rassurer sur le titre professionnel.

## Ce que fait le code aujourd'hui (audit du 24/12/2026)

- Fiche métier : missions, tâches par familles, conditions (14), savoirs, métiers proches, niveau d'accès. Pas de rubrique sur le quotidien.
- Rencontrer un professionnel : seulement dans « Ma lecture » et sa feuille imprimée (`modules/comprendre-les-metiers/syntheseLecture.js`), pas sur la fiche ni sur les cartes.
- Niveau d'études : demandé par « Chercher un métier » (pénalise, n'exclut jamais) et par « Ma synthèse » ; pas demandé par « Partir de vos envies » ni par le questionnaire.
- Niveau d'accès : 135 métiers sur 1 925 n'en ont aucun, dont « Chef d'orchestre » (le texte officiel demande un diplôme d'études musicales) et « Conducteur de train ».
- « Sans diplôme » ne veut pas dire accessible sans pratique : Chanteur, Humoriste, Mannequin sont « Sans diplôme » et sortent en tête avec la seule lettre A.
- Questionnaire : avec les lettres R et C, 274 métiers sont à égalité en tête.
- La pratique (depuis combien de temps) n'est jamais demandée.

## Données disponibles (paquet ROME v62, sur le poste)

`unix_referentiel_contexte_travail` relié par `unix_liens_rome_referentiels` : les 1 923 codes ont des contextes (médiane 9). Horaires : 1 727 ; conditions : 1 898 ; types de structures : 1 380 ; publics : 807 ; lieux et déplacements : 442. L'application n'en utilise que 14 conditions.

Aucune donnée ne donne un déroulé heure par heure : ne pas en inventer, nommer la rubrique « Au quotidien ».

## Propositions

1. **Au quotidien** sur la fiche : ce que vous faites, avec qui, où, quand, ce qui peut peser, avec quoi. Effort haut (maquette, générateur).
2. **Le pont** : sur chaque ligne « ça me va », « à vérifier », « pas pour moi » ; les lignes à vérifier deviennent les questions à poser à un professionnel. Effort haut.
3. **Rencontrer quelqu'un qui fait ce métier** : un seul bloc partagé, partout où un métier est proposé. Effort moyen.
4. **Demande des années de pratique** : liste écrite à la main, mention sur la carte et la fiche, jamais en première proposition sans cette pratique. Effort haut.
5. **Niveau** : compléter les 135 niveaux ; demander le niveau (facultatif à répondre) aux deux chemins qui ne le demandent pas, et ranger « à votre portée », « avec une formation », « études longues », sans rien exclure. Effort moyen à haut.
6. **Demandes à l'assistant** : une règle sur les loisirs débutants. Seulement avec l'accord de Denis.
7. **Titre professionnel** : texte rassurant mais exact (pratique et stages ; des horaires à tenir, des évaluations, un dossier à écrire, un jury). Ne pas écrire « pas de devoirs » ni « plus de liberté ».

Ordre conseillé : maquette des points 1 et 2 ; puis 3 et les 135 niveaux ; puis 4 et 5.

## Sites vérifiés le 24/12/2026 (à revérifier avant affichage)

- https://www.ambassadeursmetiers.fr : en service, Nouvelle-Aquitaine ; gratuité non indiquée.
- https://explorjob.com : en service ; gratuit (indiqué sur la page) ; territoire non précisé.
- https://www.myjobglasses.com : en service, France et Europe ; gratuité non indiquée.

## Maquette (24/12/2026) : `docs/MAQUETTE_AU_QUOTIDIEN_METIERS_2026-12-24.html`

Fichier autonome, vraies données du ROME, vraies feuilles de style. Trois métiers : Conducteur de train, Aide-soignant, Chef d’orchestre. Essayée sur ordinateur, téléphone et mode sombre.

À trancher par Denis :
1. Trois boutons par ligne (A) ou un seul « J’ai une question » (B).
2. « Les conditions de travail » et « Ce que fait ce métier » réunis dans « Au quotidien » ; liste répétée de « À savoir sur ce métier » retirée.
3. Mention « années de pratique » (proposition 4).

Encore à étudier avant de coder : garder les réponses dans la sauvegarde de session ; reprendre « Facile / Difficile pour vous » depuis les choix réels ; mêmes libellés que les 14 conditions de l’application ; accents manquants dans les libellés officiels (« Etablissement ») ; faute « et les horaires » répétée dans la mission du conducteur de train (retirée dans la maquette seulement).

## Décisions de Denis sur la maquette (24/12/2026)
- Trois boutons par ligne (A). La variante B est retirée de la maquette.
- Une vraie enquête métier : questionnaire avec les questions de base, les points marqués, et d’office les manques propres au métier ; précédé d’un encouragement (détails, réponses personnelles, parcours de la personne, poids dans la validation du projet). Ajouté à la maquette, bloc 4, avec feuille à imprimer.
- Aucun questionnaire de ce type n’existait dans l’application (seulement des lignes conseillant de rencontrer un professionnel).

## Plan de codage (à valider avant de commencer) : mis à jour le 24/12/2026 sur la sixième maquette
Nouveaux blocs fermés au public par un interrupteur tant que l’ensemble n’est pas fini et essayé. Un commit par étape.

- [x] 1. Lexique : fait le 24/12/2026 (« Métier d’avenir » créée, « Profession réglementée » complétée ; un « \n » dans un second niveau va à la ligne). L’infobulle se fait avec la fiche (étape 3).
- [x] 2. Données : fait le 24/12/2026 (`data/contextesRome.js`, 1 923 métiers, 110 Ko, à charger à la demande ; générateur à part, `genererMetiersRome.js` non relancé).
- [x] 3. Fiche : fait le 24/12/2026 (`modules/au-quotidien/`, interrupteur `AU_QUOTIDIEN_OUVERT`, fermé au public, visible sur localhost et 127.0.0.1). Cinq blocs à la place de ceux qui disaient la même chose ; les autres blocs restent ; marques « facile / difficile » reprises ligne par ligne. Pas de tuiles de salaire ni d’encadré officiel (voir « Points à régler »).
  - Avant d’ouvrir au public : étapes 4 à 6 (le texte des lignes annonce déjà l’enquête et l’assistant).
- [x] 4. Ce métier et vous + Votre enquête métier : fait le 24/12/2026 (« Garder mes avis », disquette, « Tout effacer », « Où j’en suis », impression complète et courte, copie ; fermé au public). Encadré « Métier réglementé » avec l’annuaire de l’INPI (consigne 1074).
- [x] 4 bis. Salaires de la Dares (24/12/2026, 363 métiers) : remplacés le jour même par l’étape 4 quater, fichiers retirés.
- [x] 4 quater. Chiffres de France Travail, API « Marché du travail » : fait (`data/chiffresMetiers.js`, 1 911 métiers sur 1 923 : salaires bruts des offres et des personnes en poste, nombre d’offres, difficulté à recruter ; France entière). **Pour rafraîchir** : effacer `Documents\FRANCETRAVAIL_donnees\metiers.json`, Denis lance `node scripts/importFranceTravail/recupererSalaires.js` (environ 25 minutes ; sa clé est dans `Documents\francetravail_cle.txt`, que Claude ne lit pas), puis `node scripts/importFranceTravail/genererChiffres.js`. Fourchette écartée quand le haut dépasse 3,5 fois le bas (offres mal saisies).
- [x] 4 quinquies. Retour à l’emploi après une formation : fait (`data/formationMetiers.js`, bloc « Comment y accéder »). Donné par DOMAINE de formation (champ du Formacode rattaché au métier par « ROME 4.0 - Métiers »), jamais par métier ; le titre professionnel n’est pas distingué par France Travail. **Pour rafraîchir** : Denis lance `recupererFormation.js` puis `recupererFormacodes.js`, puis `node scripts/importFranceTravail/genererFormation.js`.
- [x] 4 sexies. Chiffres de Dordogne et de Haute-Vienne sur la fiche (25/12/2026) : retour à l’emploi, offres en 12 mois, difficulté à recruter, contrats signés (`data/territoireMetiers.js`). Un pourcentage de retour à l’emploi n’est montré qu’à partir de 30 retours ; sinon la région puis la France. **Pour rafraîchir** : Denis lance `recupererTout.js` après avoir renommé le dossier `FRANCETRAVAIL_donnees\tout` (sinon le programme reprend ce qui est déjà là), puis `node scripts/importFranceTravail/genererTerritoire.js`.
- [ ] 4 ter. Encadrés précis des métiers réglementés (organisme, âge, diplôme, santé), par lots vérifiés, les plus demandés d’abord `[effort : haut]`.
- [x] 5. Assistant : fait le 25/12/2026 (bloc « Demander à l’assistant en ligne », `data/departements.js`, villes reconnues pour les offres en Dordogne et Haute-Vienne seulement, avec les fichiers de « Mon territoire » ; choix gardés le temps de la visite). Cahier d’origine : questions à choisir, champ libre (« ? », majuscule automatique), point 2 toujours libre, département puis ville et périmètre, `lignePastillesAssistantsIA` (vert sans compte, bleu avec compte), offres préremplies. Départements en un seul fichier.
- [ ] 6. `[effort : bas]` : faute « et les horaires » corrigée à l’affichage ; la fiche est déjà atteinte par la recherche des métiers. Restent le journal et la page Nouveautés, **le jour de l’ouverture** (`AU_QUOTIDIEN_OUVERT`).

Points à régler :
- **Villes** : codes des communes présents seulement pour la Dordogne et la Haute-Vienne (module Mon territoire). Recommandé : un fichier par département (API Géo, Licence Ouverte), chargé à la demande, sans appel depuis le navigateur de la personne.
- **Salaire et offres pour les 1 923 métiers** : source en bloc **non vérifiée** (relevés à la main pour trois métiers). Tant qu’elle manque, le bloc renvoie vers la page de France Travail.
- **Textes d’introduction et encadrés des métiers réglementés** : écrits pour trois métiers ; les autres affichent la description officielle, puis rédaction par lots.
- Ensuite : pertinence des propositions (section ci-dessous).

## Questionnaire tiré des deux formulaires de Denis (24/12/2026)
- Sources, hors dépôt : `G:\ENQUETE METIER.docx` et `G:\ENQUETE METIER DOC.pdf` (formulaire Afpa). Consigne : le global vient de ces formulaires ; ce que l’application n’a pas devient une question au professionnel.
- Maquette : questions réunies sans doublon, rangées en parties ; étiquette « La fiche ne le dit pas » (aucun métier n’a l’information : journée type, surprise des débuts, salaire, emploi, évolution, stagiaires, POEI ou POEC) ou « Pas dit pour ce métier » (personnes, lieux, horaires ou conditions absents). Feuille imprimée : en-tête complet et case « Ce qui compte pour moi » avant la rencontre.
- Laissé de côté : lien vers l’article d’un site extérieur et logo, présents sur le formulaire Afpa.
- Idée à décider : remplir la case « Ce qui compte pour moi » avec les cartes gardées du module du même nom ; proposer aussi une version courte à imprimer (la version complète fait 3 à 4 pages).

## Troisième version de la maquette (24/12/2026), remplace le plan de blocs ci-dessus
Retour de Denis : ce que la fiche ne dit pas doit se voir (autre couleur) ; lignes plus distinctes ; texte d’introduction (métier, secteur, accès, évolution) ; aucun doublon ; « Comment y accéder » et « Au quotidien » bien plus développés ; fourchette de salaire ; site Parcouréo.

Blocs : 1 Le métier en bref (présentation, secteur, réglementé, cadre, métier d’avenir, Parcouréo) ; 2 Comment y accéder (formation, conditions à remplir) ; 3 Au quotidien (cinq familles en couleurs, tâches en détail repliées, outils et connaissances) ; 4 Salaire et emploi ; 5 Évoluer, et les métiers proches ; 6 Ce métier et vous (« Garder mes avis ») ; 7 Votre enquête métier (questions marquées en ambre, version complète ou courte) ; puis les blocs inchangés.

Décisions de Denis : version courte et complète ; bouton « Garder mes avis » ; mention « années de pratique » plus tard.

Sources vérifiées le 24/12/2026 :
- Fiches MétierScope de France Travail : fourchette de salaire des offres (80 %), offres et demandeurs sur 12 mois, difficulté de recrutement, types de contrats. Relevées à la main pour les trois métiers de la maquette.
- **Non vérifié** : obtenir ces chiffres pour les 1 923 métiers (accès aux données de France Travail, probablement un compte que seul Denis peut créer ; conditions de réutilisation à lire).
- Parcouréo (Fondation JAE) : création de compte seulement avec un code d’inscription donné par un conseiller. Dans l’application, le lien « Explorer d’autres métiers » (`RESSOURCES_NATIONALES`, `js/app.js`) ne le dit pas.
- ROME : drapeaux « emploi réglementé », « emploi cadre », transitions, non utilisés aujourd’hui par l’application.

## Quatrième version de la maquette (24/12/2026) : « le maximum d’informations avant de coder »
Ajouts : introduction développée ; quatre tuiles « l’essentiel » ; définitions « métier réglementé » et « métier d’avenir » ; envies du ROME ; encadré de l’organisme officiel (EPSF, ministère de la Santé) ; « D’où viennent ces informations » dans chaque bloc ; salaire observé par âge, accès à l’emploi, offres ouvertes aux débutants ; bloc « Demander à l’assistant en ligne » (question toute prête, six assistants, lien vers les offres).

Sources vérifiées : Data Emploi (salaires **bruts** mensuels ; salaire observé Insee 2022 par famille professionnelle), guide EPSF version 6 (18 ans, brevet des collèges ou deux ans dans le ferroviaire, aptitudes physique et psychologique), page du ministère de la Santé (sans condition de diplôme, 18 ans au 31/12, dossier et entretien, 1 540 heures).

À faire au codage : entrée du Lexique « Métier d’avenir » (nouvelle) et « Profession réglementée » (à compléter) ; textes d’introduction à rédiger pour chaque métier à partir des données officielles (contrôle par échantillon) ou assemblage automatique.

### Ce qui existe pour les 1 923 métiers (ROME, mesuré)
Personnes rencontrées : 42 % ; lieux : 88 % ; horaires : 90 % ; conditions : 95 %. Métiers réglementés : 286 ; cadres : 631.
Pas en masse aujourd’hui : salaires et chiffres (accès aux données de France Travail non vérifié), encadrés officiels (à vérifier un par un).

## Pertinence des propositions : constats dans le code (24/12/2026)
- `calculerScoreMetier` (`data/metiers.js`) : recoupement des choix, baisse quand le métier demande plus de diplôme, bonus d’expérience professionnelle.
- Loisirs et bénévolat non comptés : `experienceDepuisPostes` ne lit que les postes (`dossier.experiences`).
- « À éviter » et conditions refusées : appliqués seulement dans « Explorer les métiers » (`parActions.js`).
- Niveaux d’accès calculés sur la dernière phrase seulement pour les fiches corrigées, et 135 métiers sans niveau (voir `ERREURS_ET_BUGS.md`).

Recommandation, dans l’ordre, chaque étape mesurée sur des profils d’essai avant et après : 1 niveaux recalculés sur le texte complet (changements relus) ; 2 choix refusés pris en compte partout (« À vérifier », jamais masqués en silence) ; 3 loisirs et bénévolat pratiqués depuis des années ; 4 trois groupes visibles (accessible maintenant, avec une formation, parcours long).

## Cinquième version de la maquette (24/12/2026)
- « Métier réglementé » et « Métier d’avenir » : bouton, infobulle, puis page du Lexique à deux niveaux (textes à valider, à verser dans `data/lexique.js` au codage : « Profession réglementée » existe déjà, « Métier d’avenir » est nouveau ; second niveau par `LEXIQUE_SECOND_NIVEAU`).
- Survol des boutons d’avis plus foncé ; phrase disant que ces boutons sont pour la personne et que rien n’est envoyé ; « À vérifier » et « Pas pour moi » ajoutent la question à l’enquête et à la liste de l’assistant (cochée seulement par la personne).
- Un seul renvoi France Travail, dans le premier bloc.
- Assistant : 16 questions à choisir, champ libre, assistants bloqués sans question, clic = copie et ouverture, format de réponse demandé, mention « la réponse reste sur le site de l’assistant ».
- Offres : `candidat.francetravail.fr/offres/recherche?motsCles=NOM&lieux=24D` préremplit métier et département (essayé le 24/12 : Dordogne, Corse-du-Sud). Liste des départements à créer en un seul fichier de données au codage.
- ROME : les métiers « Emploi Vert » comptent aussi comme métiers d’avenir.
- À essayer par Denis : la question avec un assistant (la présentation de la réponse dépend de lui).

## Sixième version de la maquette (24/12/2026)
- Avertissement : « Sur l’avenir d’un métier, il donne des pistes, pas des réponses sûres. »
- Question libre prise en compte seulement avec « ? » ; point 3 fermé sans question ni département ; point 2 toujours accessible (il sert aussi aux offres) ; première lettre en majuscule pour la ville et les questions.
- Ville non obligatoire, périmètre 10, 30 ou 50 km, repris dans la question et dans le lien des offres (`lieux=24037&rayon=50`, essayé : 218 offres d’aide-soignant à 50 km de Bergerac).
- ChatGPT sur fond vert, les autres sur bleu clair, avec l’explication ; « Lire ce qui sera copié » gardé.
