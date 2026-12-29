# Registre des erreurs et bugs - fichier central, commun à toute IA du dépôt

## 29/12/2026 : deux défauts trouvés en rejouant les parcours (CORRIGÉS le 29/12/2026, en ligne)

1. Recherche (accueil et « Chercher un métier ») : « femme de ménage » ramenait tous les « Agent d’entretien de… » (ascenseurs, voie ferrée), car le nom officiel ajouté pour ce mot était cherché comme un début de nom. Il ne vaut plus que pour le nom exact (`rechercherDansRepertoireElargi`). Mesuré sur les 61 intitulés de tous les jours. Effets moins bons, assumés : « ouvrier du bâtiment » ne montre plus les variantes de maçon ni « Coffreur » ; « ménagère » seul fait remonter « Soigneur de ménagerie ».
2. « Explorer les métiers » : « Piste précise, la liste est étroite et bien ciblée » s’affichait avec « Vos choix vont dans plusieurs directions ». Dans ce cas, ni bandeau de niveau ni légende des niveaux.

## 29/12/2026 : « Votre profil », métiers à peu d'offres non filtrés quand on les teste un par un (constaté, sans effet gênant)

`_cmMetiersRares([nom])` rend toujours vide : `cmlMettreAPart` ne met jamais à part le seul métier d'une liste. Les métiers proches **accessibles** à peu d'offres passent donc le filtre de `_cmProchesOfficiels` ; ils restent bien annoncés dans le groupe « Métiers avec peu d'offres ». Laissé tel quel (le corriger retirerait des métiers de la page). Les métiers proches **avec formation** utilisent `cmlPeuOffres` et sont bien filtrés.

## 29/12/2026 : recherche de l'accueil, métiers « par le sens » hors sujet (CORRIGÉ, en ligne)

« Conduire un camion » proposait Grutier et Moniteur auto-école, « aider les gens » un médiateur judiciaire : l'accueil utilisait un ancien moteur (`rechercherMetiersDepuisTexte`), différent de celui de « Chercher un métier ». Correction : un seul moteur, `cmpMetiersParSens` (`modules/comprendre-les-metiers/parMetier.js`). Écartés sur l'accueil : les noms qui contiennent seulement le texte (« sport » dans « transport ») et, quand la recherche a d'autres résultats, les mots pris un par un (« lettre de motivation » donnait « Peintre en bâtiment »). Trois expressions ajoutées (relation client, travail manuel, les chiffres). Comparaison faite sur 50 recherches avant de toucher au code.

## 29/12/2026 : recherche de l'accueil, « femme de ménage » proposait des métiers d'élevage (CORRIGÉ, en ligne)

La tolérance d'une lettre transformait « femme » en « ferme » (concept « animaux d'élevage »). Même chose pour collège/collègue, bâtiment/patient, production/protection, toute/route (mesuré sur 74 recherches courantes). Correction : `MOTS_A_NE_PAS_CONFONDRE_ERIP` (`data/toleranceOrthographiqueERIP.js`). Trouvé en rejouant les essais : un essai des recherches doit passer par la barre de l'accueil, pas seulement par « Chercher un métier ».

## 29/12/2026 : cuisinier qui refuse le week-end et la nuit, pistes étranges (cause trouvée)

- Les refus marchent : 15 métiers de cuisine sont mis à part, car leur fiche officielle dit « week-end possible ». Les places libérées sont prises par des métiers qui ne partagent que des tâches courantes (stocks, hygiène).
- Corrigé : « Cuisinier en industrie chimique » (H3303) recevait « Cuisine » à cause de « composer des arômes » (`SAVOIR_FAIRE_REFUSES`, `scripts/importRome/tablesCompetences.js`).
- Mesuré, non codé : écarter les rapprochements faits seulement sur les stocks ou l’hygiène ne change que ce profil (2 métiers sur 8 profils essayés), tous deux rangés plus bas à l’écran. Gain trop faible.
- À savoir : relancer `genererMetiersRome.js` ne redonne pas exactement les fiches enregistrées (six autres fiches changent un savoir-faire, des retouches du 26/12 ne sont pas dans les tables). Seule la ligne H3303 a été reprise.

## 29/12/2026 : métiers proposés, six défauts constatés en jouant des profils inventés (CORRIGÉS le 29/12/2026)

1. « Ma synthèse » : la demande à l’assistant ne contient pas les « Ça me parle / Pas pour moi » ; elle envoie le classement des seuls choix, différent de la liste vue (« Socio-coiffeur » en tête au lieu d’« Agent d’accueil touristique »). `syntheseLecture.js` ne lit que `_cmaListeMetiers`.
2. « Ma synthèse » : « ces choix ne se retrouvent pas dans le métier » ignore la seconde description de la fiche (`signatureRome`) : « Accueillir » et « Informer » sont dits absents d’« Agent d’accueil ». `synChoixNonRetrouves`.
3. « Partir de vos envies » : avec des choix dans plusieurs directions (bureau, plantes, animaux), la liste des seuls choix est vide mais annoncée « Piste précise, niveau 4 sur 4, liste étroite et bien ciblée ».
4. Parcours CV : « Garde d’enfants », saisi tel quel, n’est pas compté comme métier exercé (« Baby-sitter » et « Garde d’enfants à domicile » le sont). `fichesExercees`.
5. Parcours CV : « ASH en EHPAD » et « AVS » ne sont pas reconnus.
6. Parcours CV : « Négociant en bétail » proposé en troisième à une vendeuse en boulangerie.

Règle : un parcours se vérifie jusqu’à la synthèse et jusqu’à la demande copiée, pas seulement jusqu’à la liste.

Corrections (tests : `tests/defautsMetiersProposes.test.js`) : liste unique `synMetiersEnvies` pour la page, la feuille et la demande ; les deux descriptions de la fiche comparées ; ni bandeau ni légende de niveau sur une liste vide ; intitulés ajoutés à `INTITULES_COURANTS` ; `animauxJamaisMontres` (le « Négociant en bétail » venait des métiers du même domaine officiel).


## 28/12/2026 : « Qui fait quoi » : des structures « à vérifier » restent montrées au public (CORRIGÉ le 28/12/2026)
Symptôme : 278 lignes de `a-verifier.txt` désignent une structure avec son adresse, et l’application la montre quand même (exemple : `aformac-bellac-87`).
Cause : `mtAppliquerVerification` (`modules/mon-territoire/logique.js`) ne cache une structure que si la ligne a une adresse vide ; pour « lieux » l’adresse n’est jamais comparée (depuis le 16/12/2026). Le test ne couvre que le cas sans adresse.
Règle : une règle de masquage écrite pour deux registres s’essaie sur les deux, avec les deux formes de ligne (avec et sans adresse), et se compte sur les vrais fichiers.

- **Correction (28/12/2026)** : à la demande de Denis, les 278 fiches ont été contrôlées une à une avant tout masquage (annuaire de l’administration, annuaires des mairies, pages des réseaux, répertoire des entreprises). 7 restent cachées (6 doubles, 1 injoignable), 271 restent montrées. Une ligne avec adresse cache maintenant la structure (test ajouté). Détail : `docs/VERIFICATION_STRUCTURES_2026-12-28.md`.

## 27/12/2026 : « Comparer mes pistes » : la phrase sous « Continuer » restait en retard (corrigé)
Symptôme : les pistes écrites, le bouton restait gris et la phrase demandait toujours de parler de ses pistes, au lieu de « Indiquez où vous en êtes en ce moment ».
Cause : pendant la frappe, seule l’info-bulle du bouton était mise à jour ; la phrase visible (`definirRaisonSuivantBarre`) ne l’était pas. Même oubli dans `majEtatBoutonRevelation`.
Règle : tout code qui grise ou dégrise « Continuer » sans redessiner la page met aussi à jour la phrase visible.

## 26/12/2026 : outil de veille, les lignes « délai » et « date limite » d’une fiche déposée se perdaient (corrigé)
Symptôme : une fiche versée dans le sas avec une ligne « delai: » ou « date_limite: » ressortait sans elle ; la carte « Les délais » ne pouvait donc rien ajouter.
Cause : le lecteur des blocs [FICHE] ignorait ces deux champs ; la méthode (consignes 1117 et 1128) les demandait sans que le chemin ait été essayé jusqu’au bout.
Règle : une nouvelle ligne demandée dans un dépôt s’essaie avec `node scripts/veilleProposer.js controler` avant d’écrire la méthode qui la demande (`tests/veilleSasDelais.test.js`).

## 26/12/2026 : « Analyser ma candidature » : poste et employeur répétés dans les missions (corrigé)
Symptôme : une proposition de missions commençait par la ligne « Poste - Employeur, ville (années) », écrite dans le CV sous la même ligne déjà affichée.
Cause : seul le poste suivi de deux-points était retiré (retour C6 du 30/09/2026).
Règle : retirer aussi la première ligne quand elle reprend le poste avec l’employeur ou les années.

## 26/12/2026 : « Analyser ma candidature » : des consignes écrites dans le CV (corrigé)
Symptôme : une proposition appliquée pouvait ajouter au CV « Encaissement (à ajouter uniquement si vous avez déjà pratiqué) » ou « Période 2020-2023 : [préciser votre situation] ».
Cause : seuls les crochets contenant « compléter » étaient retirés avant l’écriture (retour C6 du 30/09/2026).
Règle : tout ce que l’assistant adresse à la personne (condition, passage à remplir) est retiré avant d’écrire dans un document ; une ligne sous condition n’est pas un fait, elle part en entier.

## 26/12/2026 : « Mots de cette page » : la liste se refermait aussitôt (corrigé)
Symptôme : au premier appui, la liste s’ouvrait puis disparaissait ; elle ne restait ouverte qu’un appui sur deux.
Cause : la liste ouverte était comptée comme du texte nouveau de la page (le retrait du texte de la zone par `replace` échouait), donc la zone était reconstruite, fermée.
Règle : pour lire le texte d’une page sans un bloc qu’on y a soi-même ajouté, sortir ce bloc de l’affichage pendant la lecture, jamais retirer sa chaîne de texte. Un essai de bouton doit vérifier que l’effet tient encore une seconde après.

## 26/12/2026 : « + Ajouter » sans rien écrit ne faisait rien (corrigé)

- **Symptôme** : clic sur « Ajouter » avec la case vide (missions et compétences, catalogues, listes libres, mise en page du CV, panneau des pistes) : aucune réaction.
- **Cause** : la case vide était ignorée en silence.
- **Règle** : un bouton qui ne peut pas agir dit pourquoi et ramène à la case. Tout nouveau « Ajouter » d’une case libre passe par `caseVideASignaler` (`js/app.js`).

## 26/12/2026 : la flèche « Remonter » posée sur « Accueil » (corrigé)

- **Symptôme** : téléphone 375 px, texte très grand : la flèche recouvre le bas de la barre (bouton « Accueil »).
- **Cause** : hauteur fixe (5,2rem), alors que la barre passe sur deux rangées.
- **Règle** : un élément fixe posé « au-dessus de la barre » mesure la barre ; contrôle par `scripts/rendu/balayageChevauchements.js`.

## 26/12/2026 : « à indiquer » restait affiché après la réponse (corrigé)

- **Symptôme** : lettre et entretien, « Votre situation en ce moment » gardait la pastille « à indiquer » alors qu’un choix était coché.
- **Cause** : la pastille dépendait seulement du caractère obligatoire, jamais de la réponse.
- **Règle** : une pastille d’attente s’écrit avec sa condition « pas encore répondu ».

## 26/12/2026 : « Les mots de votre CV » envoyait les titres de travail du fichier (corrigé)

- **Symptôme** : la demande commençait par « # PROMPT : ... » et « ### À coller ... sur ChatGPT, Claude, Gemini ».
- **Cause** : ce chemin lit le fichier par un autre chargeur, qui ne retirait pas les titres (le retrait du 17/12 ne l'avait pas couvert).
- **Règle** : un retrait fait à la lecture se met dans tous les chargeurs, pas dans un seul.

## 26/12/2026 : lettre et fiche d'entretien cachées par le CV après « Découvrir mes compétences » (corrigé)

- **Symptôme** : découverte terminée, puis lettre préparée : « Vos documents » montre le CV, la lettre est invisible.
- **Cause** : la marque durable « découverte terminée » forçait le document affiché sur le CV ; les accès à la lettre et à l'entretien par leur module ne l'effaçaient pas.
- **Règle** : une marque qui dit d'où vient le CV ne décide jamais à la place du document que la personne vient de demander (une seule fonction : `vosDocumentsDepuisDecouverte`). Essai ajouté au parcours « modifier sur place ».

## 26/12/2026 : lettre vidée puis enregistrée, elle disparaissait (corrigé)

- **Symptôme** : texte effacé dans « Modifier le texte », « Enregistrer » : la page repartait au début, sans la lettre.
- **Cause** : aucun contrôle du texte vide à l'enregistrement.
- **Règle** : un enregistrement qui ferait disparaître le document est refusé avec une phrase.

## 26/12/2026 : « Ma fiche de chiffres », la tendance des prix se lisait à l'envers (corrigé)

- **Symptôme** : la fiche écrivait « 2,8 % (en baisse) » sous « De combien les prix ont-ils augmenté ».
- **Cause** : la fiche reprenait l'étiquette de tendance seule, sans la phrase de la carte qui l'explique.
- **Règle** : une valeur sortie de sa carte emporte la phrase qui permet de la comprendre.

## 25/12/2026 : CV complet, bloc en pleine largeur coupé en bas de la page 1 (corrigé)

- **Symptôme** : « Formations en bas » sur un CV complet à deux colonnes : formations et certifications hors de la feuille, aucune page suivante (14 modèles).
- **Cause** : `_pdfCompletPaginer` ne répartit que la colonne qui continue ; `.corps-pleine-largeur` restait sur la page 1 et le contrôle final ne la regardait pas.
- **Règle** : un bloc posé hors des colonnes qui dépasse rejoint la fin de la colonne découpée ; tout réglage d'organisation s'essaie aussi en « complet » avec un CV long.

## 25/12/2026 : offre saisie dans la Cohérence absente de la lettre et de l'entretien (corrigé)

- **Symptôme** : après avoir saisi une offre dans la Cohérence, le champ « offre » la montrait partout, mais la demande de lettre ou d'entretien partait sans elle.
- **Cause** : la Cohérence n'écrivait que `texteOffre` ; la demande lit `lienOffre`, le panneau « Votre candidature » écrivant les deux.
- **Règle** : qui écrit l'offre écrit les deux champs ; `lienOffreCibleActuel()` lit `texteOffre` puis `lienOffre`, comme les autres lecteurs (rattrape les fichiers déjà enregistrés).

## 25/12/2026 : écrans qui sortaient du téléphone et textes illisibles en mode sombre (corrigé)

- **Symptôme** : à 375 px en mode sombre : « Vos informations » de Découvrir débordait de 25 px, la liste « Ordre » de 150 px, « Plus d'options » et « Revenir à… » hors écran ; « Modèle 1 » noir sur fond sombre ; encadré « Coordonnées » resté jaune clair.
- **Cause** : lignes et boutons interdits de passer à la ligne, marges de trois cadres empilées, couleur écrite en dur, bouton sans couleur de texte.
- **Règle** : les parcours se rejouent aussi à 375 px en mode sombre (contrôle des débordements et des contrastes), pas seulement en 1 043 px clair.

## 25/12/2026 : CV en PDF relu en un seul bloc, ville lue avec le mot suivant (corrigé)

- **Symptôme** : après le dépôt d'un CV en PDF, le texte à relire et masquer ne faisait qu'une ligne ; la ville repérée pouvait être « Périgueux Tél ».
- **Cause** : la lecture du PDF recollait tous les morceaux avec une espace, sans les retours à la ligne.
- **Règle** : garder l'ordre de lecture (prénom à côté du nom, pour le masquage) et ajouter les retours à la ligne ; toute lecture de fichier se compare sur les CV produits par l'application (mots, noms et coordonnées repérés).

## 25/12/2026 : le signe choisi entre les compétences ne s’affichait pas partout (corrigé)

- Symptôme : quand deux rubriques sont côte à côte, choisir le carré, le losange ou le point entre les compétences ne changeait rien.
- Cause : ces blocs imposaient une compétence par ligne, même après un choix de signe.
- Règle : une présentation par défaut ne doit jamais écraser un réglage choisi par la personne.

## 25/12/2026 : modèle « Affiche », profil et compétences cachés par la photo (corrigé)

- Symptôme : la photo ronde (placée à hauteur fixe) recouvrait le haut du texte, selon la longueur du nom, la police ou l’absence d’accroche.
- Cause : position en points fixes sous un en-tête de hauteur variable.
- Règle : placer un élément par rapport au bas réel de l’en-tête (--tete-bas) et réserver sa place dans le texte.

## 25/12/2026 : CV d’une page imprimé sur deux, Mini CV en Word sur deux, bulle d’aide coupée (corrigé)

- Symptôme : modèles « Plan de métro » et « Rectangles » (A4), « Années 70 » couché (Mini CV) : 2 feuilles dans le PDF ; « Bandeau » couché : 2 pages dans Word ; bulles de l’accueil coupées de 10 points.
- Cause : 2 points de tolérance sur la hauteur (l’impression fait une 2e page dès 1,5) ; ronds de compétences trop larges en 4 colonnes ; Word écrit les lignes plus haut que l’écran ; bulle mesurée avant d’être placée à sa largeur.
- Règle : une tolérance de hauteur de 1 point au plus ; vérifier le nombre de pages du fichier produit (PDF et vrai Word), pas seulement l’écran ; placer un élément avant de le mesurer.

## 25/12/2026 : « Mon Carnet » coupé en « Mon Car… » sur téléphone (corrigé)

- Symptôme : sur un écran de 375 px, le titre dessiné sur la couverture était coupé.
- Cause : la marge latérale commune des titres sur téléphone s’ajoutait dans la couverture, qui a sa propre place.
- Règle : un titre placé dans un dessin ne reprend pas les marges communes ; vérifier les titres à 375 px.

## 25/12/2026 : CV complet, page 2 en blanc sur blanc, « Oblique » et adresse électronique (corrigé)

- Symptôme : avec une composition de formes, des missions invisibles en page 2 ; sur « Oblique », les dernières coordonnées sous le biais ; dans une colonne étroite, la puce seule au-dessus de l’adresse.
- Cause : couleur du texte calculée avant le découpage en feuilles ; bandeau de hauteur fixe ; coupure avant l’arobase insérée dans l’attribut recopiant le texte, pas dans le texte (depuis le 21/12).
- Règle : après le découpage, revoir les couleurs de chaque feuille ; jamais de hauteur fixe autour d’un texte ; ne pas remplacer dans du HTML sans viser le texte affiché.

## 25/12/2026 : Mini CV, phrases dans les ronds, tiret isolé et adresse coupée (corrigé)

- Symptôme : sur « Années 70 » en « Compétences », les phrases débordaient des ronds ; avec les dates à droite sur « Plan de métro », un tiret restait seul sur sa ligne ; sur « Arche », la dernière lettre de l’adresse électronique passait à la ligne.
- Cause : style de pastille appliqué à des phrases ; date impossible à renvoyer à la ligne dans une colonne étroite ; aucun point de coupure dans l’adresse.
- Règle : essayer chaque modèle avec le contenu le plus long (phrases, adresse, colonnes étroites).

## 25/12/2026 : Mini CV, l’emploi le plus récent disparaissait (corrigé)

- Symptôme : avec un parcours saisi du plus ancien au plus récent, le Mini CV montrait les deux emplois les plus anciens ; l’emploi actuel n’y était pas.
- Cause : à deux endroits (composition du Mini CV, cases cochées d’office au passage en A5), « les deux premiers de la liste » au lieu des deux plus récents.
- Règle : quand une liste est raccourcie, choisir d’après les dates, jamais d’après l’ordre de saisie ; essayer avec un parcours saisi à l’envers.

## 25/12/2026 : pied de page, adresse électronique et métier mal placés sur le CV (corrigé)
- Symptôme : avec un décor sur un CV de deux pages, le pied de page remontait sur le texte ; sur les colonnes foncées, la fin de l'adresse électronique sortait en blanc sur blanc ; colonne élargie au maximum, le métier sortait de la feuille.
- Cause : le décor mettait tous les voisins en position relative ; le bloc des coordonnées dépassait la colonne ; la taille du métier ne dépendait pas de la place.
- Règle : après un décor ou un réglage de largeur, vérifier les éléments fixés en bas de page et les textes les plus longs (métier, adresse électronique).

## 25/12/2026 : textes rognés par une forme (corrigé)

- Symptôme : sur « Vague marine », « Permis de conduire » en blanc sur blanc et le début d'un intitulé de poste coupé ; titres coupés sur le Mini CV journal.
- Cause : vague découpée en pourcentage de la hauteur (un grand en-tête fait remonter les creux) ; pastille à bords ronds sur un texte de plusieurs lignes ; grand espacement des lettres dans une colonne étroite.
- Règle : une forme qui borde du texte se règle en pixels, pas en pourcentage ; vérifier les modèles avec un texte long.

## 25/12/2026 : coordonnées cachées sous le bandeau et « Mise en page » à contresens (corrigé)

- Symptôme : sur le modèle à frise sobre avec un CV court, téléphone, adresse électronique et ville invisibles ; « Mise en page » ramenait le texte de 14 à 11 px et vidait la page ; points « • » en fin de ligne dans les compétences.
- Cause : la colonne commençait à 112 px quel que soit le bandeau ; la grille de la frise a la hauteur de la feuille, donc la page paraissait toujours pleine à la mesure ; le bouton repartait du texte normal sans comparer avec la taille d'avant.
- Règle : un bloc placé sous un bandeau se cale sur sa hauteur réelle (`--tete-bas`) ; un contrôle des CV vérifie aussi le texte caché sous un autre bloc, pas seulement le contraste.

## 25/12/2026 : le dé ne posait plus ni composition, ni croisement, ni décor (corrigé)

- Symptôme : sur 32 tirages, aucune composition, aucun décor ne restait sur le CV.
- Cause : ils sont écrits directement dans l’aperçu ; c’est le redessin déclenché par les formes qui les enregistrait. Depuis le 09/12 (« Aucune forme » = le dé n’en pose pas), plus rien ne les enregistrait.
- Règle : ce qui est posé dans l’aperçu s’enregistre par le même geste, jamais grâce à un effet de bord.

## 25/12/2026 : « Mes modèles » oubliait une partie du modèle gardé (corrigé)

- Symptôme : un modèle « complet » gardé revenait comme un autre ; sur un Mini CV, le style des titres choisi n’était pas repris.
- Cause : deux réglages récents (`modeleComplet`, `_titresChoisis`) n’avaient pas été classés comme « style » ; l’essai navigateur le signalait, mais il était lui-même en panne (bouton renommé).
- Règle : un réglage nouveau se classe dans `modules/cv-modeles-gardes/logique.js` ; un essai navigateur en échec se répare tout de suite, sinon il ne protège plus rien.

## 25/12/2026 : « Sobre » sans effet juste après un dessin du CV (corrigé)

- Symptôme : après des modèles créatifs, un clic sur « Sobre » ne changeait rien ; au second clic, tout allait.
- Cause : pour ne pas ouvrir le grand aperçu après un geste sur une forme ou une poignée, l’aperçu ignorait TOUS les clics pendant une demi-seconde après chaque dessin, y compris les commandes cachées pressées par le panneau. Le remplissage du CV court (nouveau) redessinait les poignées et ouvrait cette demi-seconde au mauvais moment.
- Règle : un écouteur qui arrête des clics ne vise que la zone qu’il protège (ici la page du CV), jamais tout le document.

## 24/12/2026 : impressions blanches dans toute l’application (corrigé)

- Symptôme : « Ma fiche de chiffres » sortait en une page blanche, « Imprimer la vue d’ensemble » en 34 pages blanches ; pareil avec Ctrl+P sur n’importe quelle page.
- Cause : `regard-recruteur.css`, chargée par toute l’application depuis le 08/09/2026, masquait `body *` à l’impression.
- Règle : une règle d’impression dit toujours sur quelle page elle s’applique (essai `tests/impressionPage.test.js`) ; une impression se vérifie dans le PDF, avec du texte visible.

## 24/12/2026 : des morceaux d’écran imprimés sur les fiches d’avis (corrigé)

- Symptôme : « Point sur ma situation » sortait sur 3 pages avec « Vous quittez l’application », « En cliquant sur un lien… » et un bouton ; la fiche d’« Un regard sur mon CV » sortait sans titre, avec des ronds blancs et l’encadré de sauvegarde.
- Cause : le papier reprenait tel quel le dessin de l’écran (fiche d’un frein reprise entière ; `window.print()` sur la page).
- Règle : une feuille à imprimer a son propre document ; vérifier le PDF sorti, jamais seulement l’aperçu à l’écran.

## 2026-12-24 : « Reprendre mon CV », trois lectures fausses (corrigées)

- « Limoges, 87000 Permis de conduire » : la ville retenue était « Permis », et « Limoges » partait chez l'assistant. Les deux formes « 87000 Limoges » et « Limoges, 87000 » sont repérées, lues par `communeDepuisDetection` seule.
- CV Word : un retour à la ligne dans un paragraphe collait les mots (« COMPÉTENCESCOMPORTEMENTALES ») ; la lecture passe par le HTML (`texteDepuisHtmlWord`).
- CV en photo : « camille. martin@… » donnait le courriel « martin@… » et perdait le nom ; la lecture d'image recolle les courriels (`recollerCourriels`).

## 2026-12-24 : missions absentes après un changement de modèle, adresse électronique coupée (corrigés)

- Symptôme 1 : après un modèle très encombré (« Magazine »), le modèle suivant ne montrait qu'une mission alors que la page était à moitié vide.
- Cause : la réduction automatique du dessin précédent n'était remise à zéro qu'après avoir dessiné (`_pdfRafraichir`).
- Règle : toute réduction automatique s'efface AVANT de dessiner.
- Symptôme 2 : « prenom.nom@exemple. / fr » sur deux lignes, 3 ouvertures sur 14 avec un CV fait à la main.
- Cause : sans phrase d'accroche, l'en-tête gardait une troisième colonne vide ; « overflow-wrap: anywhere » laissait la colonne écraser l'adresse.
- Règle : dans une grille, l'adresse électronique est en « break-word » ; vérifier les modèles AVEC et SANS accroche.

## 2026-12-24 : « Permis B » écrit sur un CV sans que la personne l'ait dit (corrigé)

- Symptôme : permis coché sans catégorie, le PDF, le Mini CV et « Un CV, plusieurs métiers » écrivaient « Permis B » ; le texte copié écrivait « Permis oui », le Word « Permis » suivi de rien.
- Cause : dix-huit écritures séparées, chacune avec sa valeur de repli.
- Règle : une seule écriture (`libellePermis`, `modules/cv-core/identiteFormat.js`) ; une information absente n'est jamais supposée.

## 2026-12-24 : « caissière » ou « vendeuse » ne proposaient aucun métier (corrigé)

- Symptôme : à l'ajout d'une expérience, un intitulé au féminin affichait « Aucun métier ne ressemble à ce que vous avez écrit ».
- Cause : la fenêtre fouillait le répertoire du ROME avec sa propre comparaison (début de mot), sans les formes au féminin que la page « Votre objectif » connaît déjà.
- Règle : une seule recherche de métier (`rechercherDansRepertoireElargi`) ; jamais une comparaison réécrite dans une fenêtre.

## Confidentialité : une promesse contredite par le comptage des usages (24/12/2026, corrigé)

- **Symptôme** : la fenêtre disait « Rien d'autre n'est jamais envoyé automatiquement » alors que l'application compte les usages (dont les mots tapés dans la recherche).
- **Cause** : le suivi d'usage a changé après la validation du texte, sans relire les promesses affichées.
- **Règle** : tout nouvel envoi (mesure, formulaire, service extérieur) se compare aux phrases de « Confidentialité » et de « Introduction ».

## 2026-12-24 : la session terminée restait dans le navigateur, même après fermeture

- Symptôme : après « J’ai fini » ou « Tout effacer », nom, CV et lettres restaient sur l’appareil ; « Restaurer » les redonnait à la personne suivante d’un poste partagé.
- Cause : la sauvegarde de secours était écrite dans le stockage durable du navigateur, contrairement à ce que dit la page « Confidentialité ».
- Correction : la sauvegarde reste dans l’onglet (`sessionStorage`) ; les anciennes sont effacées au chargement.
- Règle : aucune donnée personnelle dans le stockage durable.

## 2026-12-24 : « femme de ménage » ne montrait pas le ménage à domicile à l’accueil

- Symptôme : la recherche de l’accueil montrait des agents d’entretien (ascenseurs, voirie, piscines), pas « Employé de ménage à domicile » ; le titre « Metiers qui pourraient vous correspondre » était sans accent.
- Cause : le mot du quotidien ne menait qu’à « agent d’entretien ».
- Correction : `ALIAS_METIERS_COURANTS` accepte plusieurs intitulés ; « Femme de ménage » et « Homme de ménage » ajoutés à `NOMS_COURANTS_METIERS`.

## 24/12/2026 : une condition prenait la place d’une piste puis disparaissait (corrigé)

**Symptômes** : « Ne pas travailler la nuit » était comptée parmi les pistes (« 4 pistes en tout ») ; en quatrième position, elle n’arrivait plus dans la demande de comparaison.
**Cause** : les trois places étaient données dans l’ordre d’arrivée, sans regarder l’étiquette ; les conditions n’étaient lues que parmi les trois.
**Règle** : une condition (`frein_ou_etape`) n’est pas une piste : elle passe après, et se lit aussi parmi les pistes de côté (`ecran0bisFreins`).

## 23/12/2026 : « aide à domicile » ne menait qu’au ménage (corrigé)

**Symptômes** : « Chercher un métier » proposait, pour « aide à domicile », un poste de responsable et l’employé de ménage, jamais l’aide aux personnes âgées ; la présentation annonçait que « auxiliaire de vie » et « aide à domicile » menaient au même métier.
**Cause** : le répertoire officiel range « Aide à domicile » avec le ménage et n’a pas « Auxiliaire de vie » seul.
**Règle** : quand une présentation cite des exemples de recherche, les taper. Les mots de tous les jours vont dans `NOMS_COURANTS_METIERS` (data/comprendreMetiersTextes.js).

## 23/12/2026 : numéros de sécurité sociale et d’allocataire jamais masqués (corrigé)

**Symptômes** : « Masquer les numéros et courriels » laissait « Allocataire n° 1234567 B » ; aucun dépôt de document ne proposait de retirer un numéro de sécurité sociale.
**Cause** : les règles ne connaissaient que téléphone, courriel et IBAN.
**Règle** : une seule fonction, `detecterIdentifiants` (data/metiers.js), pour le repérage et le masquage.

## 23/12/2026 : le nom de la personne partait dans une lettre de recommandation (corrigé)

**Symptômes** : après « Retirer toutes les informations sensibles », « Mme Morel » restait dans le message copié pour l’assistant.
**Cause** : le repérage travaille document par document ; un nom de famille seul, sans prénom ni courriel à côté, n’était pas reconnu.
**Règle** : ce que l’application sait déjà de la personne (nom, prénom saisis ou lus sur le CV) se cherche dans tout document déposé ensuite (`nomsDeLaPersonneDans`). Reste non couvert : un document déposé AVANT le CV.

## 23/12/2026 : un frein signalé par l’assistant disparaissait (corrigé)

**Symptômes** : « Aller plus loin » : la garde d’enfant était signalée par l’assistant, aucune ressource ne s’affichait.
**Cause** : code écrit `garde_enfants` au lieu de `gardeEnfants`, rejeté sans rien dire.
**Règle** : un code de liste fermée venant d’un assistant se compare sans tenir compte des majuscules, accents, tirets et espaces.

## 20/12/2026 : en Mini CV (A5), la pastille « Couleur » restait bleue (corrigé)

**Symptômes** : le CV arrivait violet ou vert avec le modèle choisi ou le dé, la pastille à côté de « Couleur » ne changeait pas.
**Cause** : la pastille lisait la couleur sur la page A4 (`.cv`), absente du Mini CV, et retombait sur la couleur enregistrée.
**Règle** : la couleur d’un modèle A5 se demande à `_pdfA5Couleur`, la même fonction pour le rendu et pour le panneau.

## 20/12/2026 : en « Mon style », les onglets « Bandeau », « Colonne », « Composition », « Formes » n'apparaissaient plus (corrigé)

**Symptômes** : dans « Plus d’options », la barre d’onglets sous l’aperçu restait vide quand le modèle affiché était « Mon style ».
**Cause** : `js/app.js` déclarait deux fois `_mepCleModeleActuel` (ajout du 09/12/2026) ; la seconde remplaçait la première en silence et rendait « rien » au lieu de « standard ».
**Règle** : avant d’écrire une fonction, chercher son nom ; un nom déclaré deux fois ne signale aucune erreur.

## 19/12/2026 : aperçu du Mini CV (A5) coupé, avec des barres de défilement (corrigé)

**Symptômes** : en Mini CV, l’aperçu à droite ne montrait qu’un morceau de la page, avec des barres de haut en bas et de droite à gauche dans un cadre presque vide.
**Cause** : la mise à la taille de l’aperçu (`_pdfInlineAjusterEchelle`, et le grand aperçu de `js/app.js`) ne cherchait que `.page-a4` ; le Mini CV gardait un cadre de 4000 points, jamais réduit. Défaut antérieur au chantier des dix modèles.
**Règle** : tout code qui mesure « la page du CV » prend aussi `.page-a5`.

## 19/12/2026 : le texte brut d’un CV déposé pouvait partir à l’assistant (corrigé)

**Symptômes** : la rue et le nom en haut d’un CV n’étaient pas surlignés ; le CV gardé en mémoire après un dépôt de fichier était le texte brut, relu par certains messages (version rapide de l’entretien, cohérence du dossier).
**Causes** : aucune règle pour la rue ni pour un nom seul en première ligne ; `dossier.cvTexte` recevait `texteRaw` au lieu du texte relu.
**Correction** : `_detecterRues` et `_detecterNomEnTete` (data/metiers.js), texte relu gardé. **Règle** : ce qui peut partir à l’assistant vient toujours de la version relue.

## 19/12/2026 : défauts trouvés en jouant les trois derniers modules (corrigés)
**Symptômes** : certification en double sur la lettre ; « Copier le texte » qui téléchargeait un fichier (bloc « Exporter ») ; 1 783 métiers dessinés d'un coup après le questionnaire ; rubrique « Employeurs » absente de la demande d'offres à la première visite ; département de la demande d'offres resté sur l'ancien.
**Causes** : comparaison des certifications avec leur année ; ancien export en fichier texte ; aucun affichage progressif ; bloc dessiné avant l'arrivée des chiffres et jamais redessiné ; choix du formulaire gardé en mémoire à part.
**Règle** : un bloc dessiné avant ses données doit être revu à la première visite (page rechargée), pas après un retour. Détail : `docs/VERIFICATION_PARCOURS_2026-12-18.md`.

## 13/12/2026 : une trentaine d'autres liens cassés ou en panne (corrigé)
**Symptôme** : pages introuvables (France Travail, académies, quelques employeurs et structures), sites en panne ou au certificat périmé.
**Cause** : changements d'adresses et sites arrêtés, non traités par la tournée. **Correction** : bonnes adresses remises après essai de chacune ; les sites en panne passent « en attente » (lien caché, téléphone gardé).

## 13/12/2026 : quatre liens vers la préfecture de Dordogne menaient à une page introuvable (corrigé)
**Symptôme** : « Qui fait quoi » (DDETSPP, sous-préfecture de Nontron, centre de gendarmerie de Saint-Astier) et la source du mot du Lexique sur la sécheresse 2026 : erreur 404.
**Cause** : la préfecture a changé la forme de toutes ses adresses début décembre. **Correction** : nouvelles adresses relues une à une ; pour la DDETSPP, la fiche de l'annuaire de Service Public (la nouvelle page de la préfecture est vide).

## 13/12/2026 : « Tout effacer » laissait des CV déposés en mémoire (corrigé)
**Symptôme** : après « Tout effacer sur cet appareil » (ou « Merci bien, j'ai fini »), « Ma lettre de motivation » affichait encore le CV « Déposé et relu », et « Candidature express » le nom du fichier. Sur un poste partagé, la personne suivante pouvait le lire.
**Cause** : `recommencer()` ne vidait qu'une liste de modules tenue à la main ; lettre, entretien, « CV sans assistant », Candidature express, Mon plan, Ce qui compte pour moi, Explorer les métiers et Bien utiliser l'IA manquaient. **Correction** : `redemarrerPageVierge()` recharge la page après effacement ; `oublierDocumentsEnMemoire()` avant tout import ou restauration ; liste de `recommencer()` complétée et verrouillée par `tests/disquetteBranchements.test.js`.

## 13/12/2026 : « Exporter ma session » grisé alors qu'il y avait du travail (corrigé)
**Symptôme** : une note du Carnet, un Repère, un favori du Lexique, un CV « Le refaire moi-même » ou Reformuler version 1 : bouton grisé, aucun rappel de sauvegarde.
**Cause** : `peutExporterSession()` ne regardait que les modules et les réponses de l'assistant. **Correction** : ces cas sont ajoutés (`js/app.js`).

## 12/12/2026 : des fiches écrites à la main restées sur un ancien code du ROME (corrigé)
**Symptôme** : « Accompagnant éducatif et social » montrait les tâches du code devenu « Éducateur en locomotion » ; « Développeur informatique » celles du développeur web ; sept autres sur un code voisin. **Cause** : le ROME a redécoupé ses codes, les fiches de `data/metiers.js` n’ont pas suivi. **Correction** : neuf codes changés, puis `genererMetiersRome.js`, `genererIndexCompetences.js`, `genererNomsEmploi.js`, `ajouterPhrasesCV.js` ; secondes descriptions déplacées. **Garde-fou** : test « le nom et le code vont ensemble » (`tests/metierParNomFeminin.test.js`), à regarder à chaque nouvelle version du ROME.

## 12/12/2026 : un métier cherché ouvrait la fiche d’un autre métier (corrigé)
**Symptôme** : « caissière » dans la recherche de l’accueil, puis « Voir la fiche du métier » : tâches de travail du bois (fiche « Caissier de l’emballage industriel »). 1 528 noms sur 13 843 de la liste du ROME étaient touchés. **Cause** : notre code, pas le ROME : `metierParNom` (data/metiers.js) préférait un nom qui ressemble au code officiel que la liste venait de donner. **Correction** : le nom exact, puis le métier choisi ou le nom officiel du ROME, puis seulement la ressemblance ; il reste 31 noms rattachés à la fiche du même métier sous un code voisin. **Règle** : une ressemblance de mots ne passe jamais avant un code connu ; essayer la recherche avec un nom court.

## 10/12/2026 : changements officiels datés par le nom du fichier (« Depuis le 1er septembre » pour le Smic du 1er juin) (corrigé)
**Symptôme** : 16 changements du balayage 2026-06 affichaient « Depuis le 1er septembre 2026 ». Repéré en répondant à Denis sur les fiches encore « Nouveau ».
**Cause** : `_comprendreLeCadreDateChangement` ne lisait que les dates AAAA-MM-JJ ; une ligne Type en toutes lettres retombait sur `publie_le` du fichier. **Correction** : `_comprendreLeCadreDatesEnChiffres` + mots « applicable » et « application au » ; essai sur le contenu réel (un changement dont le Type porte une date n’est jamais daté autrement).

## 08/12/2026 : test du mois, une entreprise déménagée annoncée « fermée » (corrigé, outil de veille)
Symptôme : 3 petits employeurs « fermés d’après le répertoire officiel », dont un qui avait seulement changé d’adresse (Alarme & Automatisme du Périgord). Cause : l’outil ne regardait que l’établissement (SIRET), pas l’entreprise. Corrigé : le test annonce « A déménagé » avec la nouvelle adresse, et le retrait en bloc ne la prend pas ; test ajouté. Règle : avant de retirer une fiche « fermée », regarder si l’entreprise est ouverte ailleurs.

## 08/12/2026 : test du mois, 2 017 petits employeurs sur 2 128 jamais contrôlés (corrigé, outil de veille)
Symptôme : motif « répertoire incertain » sur presque tous les petits employeurs locaux. Cause : le répertoire officiel des entreprises refuse (erreur 429) les demandes trop rapprochées ; l’outil en lançait six à la fois sans pause et notait « sans réponse ». Corrigé dans `outils/veilleControleSas.js` : départs espacés de 200 ms, demande refusée reposée après 1, 2, 4 puis 8 s ; test ajouté. Vérifié en vrai sur les 2 128 fiches : 2 125 ouvertes, 3 fermées.

## 08/12/2026 : « Retour » de « Créer un nouveau CV » tournait en boucle après un clic dans la barre (corrigé)
Symptôme : depuis « Vos documents », pastille « Vos informations » puis « Retour » plusieurs fois : aller-retour sans fin entre les deux écrans ; avec d’autres pastilles, « Votre profil » et « Vos missions et compétences » étaient sautés ; « Le complément de votre CV » pouvait ramener à « Votre objectif ». Cause : un « Retour » et un saut par la barre réécrivaient « d’où l’on vient » (`naviguerVers`, `js/app.js`). Corrigé (saut = un seul aller-retour, un « Retour » n’écrit rien) ; vérifié au navigateur (sonde, balayage, parcours du protocole), pas encore la recette complète. Consigne 740.

## 07/12/2026 : sur téléphone, point rouge « son coupé » géant et pied de « Mes réglages » sur deux lignes (corrigé)
Symptôme (Denis) : le point faisait 44 px sur une roue de 38 px ; « Terminé » et « Tout remettre » l’un sous l’autre à 360 px et moins. Cause : le point utilisait `::after`, déjà pris par la zone à toucher de 44 px (`css/style.css`) ; les deux boutons demandaient 334 px pour 328 disponibles (mesure faite à 375 px seulement). Correction : point sur `::before` ; le second bouton prend la place restante.

## 06/12/2026 : quatre boutons « Voir … dans Comprendre les chiffres » (Nouveautés) sans effet de défilement
Symptôme : chômage, inscrits, offres et emploi salarié ouvraient le module sans aller à la carte. Cause : repère `carte-…` alors que ces cartes s'appellent `comprendre-les-chiffres-carte-…`. Corrigé, test ajouté dans `tests/comprendreLesChiffresBlocSmic.test.js`.

Créé le 2026-08-28, à la demande de Denis, pour répertorier au même endroit toutes les erreurs remontées par le tracker Umami (événement `erreur_js`) et les bugs identifiés, avec leur statut.

## Comment marche le tracker (à savoir avant de lire ce registre)

Il n'y a PAS de fichier `erreur_js`. C'est un **événement Umami** nommé `erreur_js`, envoyé par 2 écouteurs globaux dans `js/app.js` (~ligne 36) :
- `window.addEventListener('error', ...)` -> toute erreur JS **non attrapée**, n'importe où dans l'app.
- `window.addEventListener('unhandledrejection', ...)` -> toute **promesse rejetée non gérée**.

Chaque événement envoie : `message` (tronqué à 200 caractères), `fichier` (nom seul), `ligne`, `page` (le `#hash` de l'écran), et pour les promesses `type: 'promesse_non_geree'`.

### Ce que le tracker NE voit PAS (angles morts - le nombre réel d'erreurs est un plancher, pas la vérité)

1. **Les erreurs attrapées par un `try/catch`** qui ne les relance pas - invisibles (il y en a beaucoup dans l'app, dont les librairies docx).
2. **Si Umami ne charge pas** (bloqueur de pub, réseau coupé, `cloud.umami.is` indisponible) : `trackEvenement()` devient un no-op silencieux -> l'erreur arrive mais n'est jamais remontée.
3. **Les `console.error(...)`** qui ne sont pas des erreurs *lancées*.
4. **Les erreurs de scripts d'un autre domaine** (CDN docx, Umami) : le navigateur renvoie un générique « Script error. » sans détail (CORS).
5. **Pas de pile d'appel, message tronqué à 200 caractères** : souvent juste de quoi savoir « où », rarement de quoi reproduire directement.
6. **Les numéros de ligne viennent du fichier déployé**, pas du source - `js/app.js` change de taille entre deux déploiements, donc une même erreur peut « bouger » de ligne (ex. 12523 -> 13013 = du code ajouté au-dessus, même bug).
7. Certains handlers d'événement renvoient le message sans `fichier`/`ligne` (colonnes vides dans Umami).

**Conclusion** : le tracker attrape la majorité des vrais plantages visibles, mais ce n'est pas exhaustif. Ne jamais conclure « aucune erreur » de l'absence de ligne dans Umami.

## Convention d'une entrée

- **Titre** : le message de l'erreur (ou une description courte du bug).
- **Vu** : date de première apparition connue + fréquence / nombre d'occurrences si connu.
- **Fichier / ligne (Umami)** : tels que remontés (en gardant à l'esprit l'angle mort n°6).
- **Cause** : une phrase.
- **Statut** : `OUVERT` | `CORRIGÉ (commit)` | `NE PEUT PLUS SE PRODUIRE` | `PAS REPRODUCTIBLE` | `EXTERNE (librairie/navigateur)`.
- **Notes** : ce qu'il faut faire / ce qu'on attend pour trancher.

---

## Erreurs répertoriées

### « À partir de mon récit » : impossible d'aller vers le CV alors que tout était rempli (étape « Vos informations »)

- **Vu** : 2026-11-10, signalement d'une personne (ordinateur) : « impossible d'aller au CV à partir du récit alors que tout était complété ».
- **Cause** : à l'étape « Vos informations », le bouton « Continuer » restait grisé tant que l'identité n'était pas enregistrée par un clic sur « Enregistrer mon identité », bouton situé plus bas dans le bloc « Vous ». La seule explication était une infobulle au survol du bouton grisé : invisible pour qui ne survole pas. Reproduit dans le navigateur de test (nom, prénom, téléphone saisis, bouton toujours grisé).
- **Statut** : **CORRIGÉ** (2026-11-10, `modules/decouverte-competences/decouverteParcours.js`, `etapeVosInformationsDecouverte`). Le bouton reste cliquable : si l'identité est complète et saisie par la personne, elle est enregistrée au clic et le parcours continue ; sinon un message visible s'affiche dans la page et ramène au bloc « Vous ».
- **Notes** : la même règle « bouton grisé avec infobulle seulement » existe peut-être à d'autres endroits (étape « Compétences » : toutes les expériences doivent être validées). À contrôler lors de la refonte des parcours de « Créer un nouveau CV ».

### Les mots de votre CV : « Imprimer » imprime des pages blanches

- **Vu** : 2026-09-30, retour de Denis sur l'écran « Ma fiche ».
- **Cause** : le bouton appelait `window.print()` sur toute la page de l'application, dont la mise en page (zones défilantes, barre fixe) ne s'imprime pas.
- **Statut** : **CORRIGÉ** (2026-09-30, `modules/ats/index.js`, `_atsImprimerFiche`). La fiche est imprimée seule, dans un cadre invisible.

### Reformuler mon CV : « Gestion du temps ne figure pas dans votre CV. Voulez-vous la retirer ? » (fausse alerte)

- **Vu** : 2026-09-30, premier test réel sur le CV de Josianne (texte lu sur image : « Gestlon du temps »).
- **Cause** : `pointsQualitesAbsentes` (`data/incoherencesImport.js`) comparait chaque qualité renvoyée par l'assistant au texte du CV mot pour mot. L'assistant avait corrigé l'orthographe (« Gestlon » devenu « Gestion »), donc la qualité paraissait inventée.
- **Statut** : **CORRIGÉ** (2026-09-30). Comparaison tolérante mot par mot (une lettre d'écart pour un mot de 4 à 7 lettres, deux au-delà, mot de 3 lettres ou moins identique). Une vraie invention (« Patience » absente du CV) est toujours signalée. Test : `tests/incoherencesImport.test.js`.

### `Cannot read properties of undefined (reading 'texte')` - rendu du rapport du Bilan

- **Vu** : ~2 jours avant le 2026-08-28 (2 occurrences à « app.js:12523 »), puis 1 occurrence dans les 4 h précédant le 2026-08-28 à « app.js:13013 » - **même bug**, la ligne a bougé car du code a été ajouté au-dessus entre deux déploiements.
- **Cause** : `htmlBilanRapport()` lisait `resultat.premiereImpression.texte` (+ `ceQuiDonneEnvie`, `ceQuiPeutFreiner`, `syntheseProjectionRecruteur`, `syntheseGenerale`) sans filet. Un diagnostic **restauré d'une session exportée par une version antérieure de l'app** ne porte pas forcément ces blocs (le parser les garantit aujourd'hui, mais `bilanStoreRestaurerEtat` ne re-parse jamais). -> crash total du rapport.
- **Statut** : **CORRIGÉ** (`cb0a33a`, 2026-08-28). Défense en profondeur en tête de `htmlBilanRapport` : les blocs manquants deviennent `{}`. Un vieux diagnostic affiche maintenant un rapport partiel, la personne peut relancer l'analyse.

### `Failed to execute 'replaceChild' on 'Node': The node to be replaced is not a child of this node` - index.js:858

### `Failed to execute 'remove' on 'Element': ... Perhaps it was moved in a 'blur' event handler?` - :3609

- **Vu** : ~2 jours avant le 2026-08-28. Filename mal résolu par Umami (« index.js » sans chemin, ou vide).
- **Cause (même famille)** : dans **Regard extérieur**, l'édition inline d'un Repère (`_regardExterieurOuvrirEditionSelection` / `_regardExterieurFermerEditionSelection`) faisait `item.replaceChild(...)` sans vérifier que l'ancien nœud est encore enfant de `item`. Si la liste se re-affiche pendant qu'une édition est ouverte, ou double fermeture (bouton « Valider » avec `setTimeout` 900 ms + un `blur`), le nœud visé n'est plus là.
- **Statut** : **CORRIGÉ** (`cb0a33a`, 2026-08-28) - garde `if (contenu.parentNode !== item) return;` aux 2 endroits. Non visible pour l'utilisateur (chemin de nettoyage d'interface). **Si ça revient**, noter ce qui a été cliqué dans Regard extérieur juste avant (les lignes Umami ne correspondent pas au code source, correction faite sur l'endroit le plus probable).

### Import de réponse d'assistant : « Aucun diagnostic en attente de réponse. » qui persiste après un premier échec

- **Vu** : 2026-08-31, reproduit par Denis sur « Analyser ma candidature ». Réponse valide collée, ChatGPT avait donné le bilan sans commentaire. En revenant sur le site : double clic sur « Importer » (ou « Importer » + collage manuel) -> message d'erreur. « Effacer et recoller » puis « Importer » : le message restait, et **le même bilan valide recollé continuait d'échouer**. Seuls F5 + tout recommencer débloquaient.
- **Cause 1 (le vrai blocage)** : `bilanSoumettreReponseDiagnostic` (et les 2 équivalents Cohérence transversale : `ctSoumettreReponseDiagnostic`, `ctSoumettreReponseEntretienAvance`) exigeaient `diagnostic.statut === 'genere'`. Le premier échec de parsing fait passer le diagnostic à `'echec_parsing'` (dans le store). Tout essai suivant, **même avec un JSON parfait**, était alors rejeté en `SequenceInvalide` « Aucun diagnostic en attente de réponse. » L'écran « Collez la réponse » reste pourtant affiché et invite explicitement à réessayer.
- **Cause 2 (l'effet « message collé »)** : les configs `activerCollageInstantane` de ces écrans n'avaient pas de `onEffacer` pour nettoyer `#messageImport*` (seule la page Action l'avait déjà). « Effacer et recoller » et le collage manuel ne touchaient pas au message.
- **Statut** : **CORRIGÉ** (`523e738`, 2026-08-31).
  - Les 3 orchestrateurs acceptent désormais `'echec_parsing'` à la reprise (le contexte d'analyse est conservé par `bilanMarquerDiagnosticEchecParsing` / équivalents). 3 tests ajoutés (`bilanModuleOrchestrator`, `ctModuleOrchestrator`).
  - `onEffacer` + `onCollerManuel` ajoutés aux 7 configs de collage (Bilan diagnostic, Titre/accroche, Amélioration, Amélioration lot, Cohérence, Entretien avancé, Découverte), + remise à blanc du message en tête de chaque handler « Importer ».
- **Notes** : la même famille de code (état-machine `genere -> complete/echec_parsing` copiée d'un module à l'autre) portait le même bug partout -> corrigé partout d'un coup. Reste un cas non traité : un **double collage automatique** peut mettre deux blocs JSON dans la zone de texte ; « Effacer + recoller propre » récupère, mais l'idéal serait que le parser prenne le dernier bloc valide (refinement séparé si ça remonte).
  - **Vérifié 2026-09-10** : toujours non traité. `extraireBlocJSONDepuisTexte()` (`js/app.js:24733`) prend la portion de la **première `{` à la dernière `}`** - avec deux blocs collés, elle engloberait les deux et `JSON.parse` échoue. Bas volume, contournement « Effacer + recoller » suffisant, laissé tel quel. Si ça remonte : itérer sur les blocs `{...}` équilibrés et garder le dernier qui parse.

### « Sans accroche » cochée : l'accroche restait dans le Word et dans le texte copié (trouvé et corrigé le 2026-09-29)
- **Symptôme** : la case de la carte « En-tête de CV » retirait l'accroche du PDF, mais le fichier Word et « Copier le texte » la contenaient encore.
- **Cause** : la case n'écrivait que dans `dossier.reglagesMiseEnPageCV` (lu par le PDF). Le Word et le texte copié lisent `etatApercuInline.cv.sansAccroche`, jamais mis à jour dans l'écran unique. Après un rechargement de session, les deux états pouvaient aussi diverger.
- **Correction** : `_mepDefinirSansAccroche` aligne toujours les deux états ; `_appliquerReglagesMiseEnPageCV` resynchronise à chaque passage ; garde finale `_cvSansAccrocheSiDemande` dans `construireObjetCVPourExport`. Vérifié en lisant le vrai `word/document.xml` (A4 détaillé, complet, essentiel, A5).
- **Règle** : un réglage de contenu doit être vérifié dans TOUTES les sorties (PDF, Word, texte copié), en ouvrant le fichier produit, pas seulement l'aperçu.

### « Choisir ce qui ira sur le CV » disparu après l'import de la réponse de l'assistant (trouvé et corrigé le 2026-09-30)
- **Symptôme** : après le deuxième passage, « Vos documents » n'affichait que « Terminez d'abord l'étape « Choisir ce qui ira sur le CV » ci-dessus » : l'étape en question n'existait plus à l'écran, plus de synthèse de l'import, plus de mise en page. Blocage total du parcours CV.
- **Cause** : le commit `50b6d45f` (2026-09-29) a conditionné l'affichage de ce rectangle à `dossier.ia.cv.recommandations.length`. Pour le CV, `recommandations` est un objet (pas une liste) : `.length` est toujours indéfini, donc le rectangle ne s'affichait jamais. Le libellé « réponse importée » de la page Assistant avait le même défaut, en place avant.
- **Correction** : les 3 endroits de `js/app.js` utilisent `_dossierIaContientDesChoix(docActif)` (la fonction déjà existante qui dit « le deuxième passage est fait »).
- **2e passage du même bug (trouvé le 2026-09-30, tard)** : la première correction ne couvrait que le cas « réponse déjà appliquée au dossier ». Juste après « Importer dans le CV », la réponse n'est qu'en mémoire (`_brouillonRelectureIACV`) et n'est écrite dans le dossier qu'après « Continuer » : le rectangle restait masqué, donc page vide. Corrigé par `reponseIAImportee()` (dossier OU brouillon en attente). Reproduit puis vérifié en rejouant le vrai parcours (Mettre à jour mon CV, collage, Importer, Continuer vers La mise en page).
- **Règle** : ne jamais tester une donnée avec `.length` sans avoir vérifié son type dans `creerDossierIAVide()`. Un changement de condition d'affichage se teste avec un vrai JSON de l'assistant, jusqu'à l'écran final.

### Un CV qui « tient sur une page » à l'écran passe sur 2 pages à l'impression PDF (trouvé le 2026-10-07, MESURÉ le 12/11/2026 : limité à un seul modèle ; « Rectangles arrondis » CORRIGÉ le 01/12/2026, à confirmer par Denis ; « Bandeau diagonal » CORRIGÉ le 01/12/2026, à confirmer par Denis)
- **Symptôme** : dans l'essai de fusion de 5 CV, le CV du métier « Vendeuse » (données de test du banc B7) donne 2 pages imprimées par Chrome, alors que l'aperçu mesure 1 seule page (`nbPages` = 1, aucun débordement mesuré). La 2e page ne contient que « Langues » et « Centres d'intérêt » (bas de la colonne de gauche). Les 4 autres CV de l'essai donnent bien 1 page.
- **Piste** : à l'écran, le bas du contenu de ce CV est à 1089 px sur 1122 (33 px libres, pour 63 px libres sur les autres). L'impression ne retrouve pas exactement les mesures de l'écran : un CV très rempli peut perdre quelques lignes. Ni `padding-bottom: 0` ni `min-height` réduit ne suppriment la 2e page : la cause exacte n'est pas trouvée. Reproduit aussi hors fusion (page réelle de l'application imprimée seule).
- **Mesure du 12/11/2026** (outil `scripts/rendu/imprimerReel.js`, impression réelle par Chrome des 39 modèles de la galerie avec le jeu d'essai du banc, très rempli) : 37 modèles sur 39 s'impriment sur 1 page comme l'aperçu. **Seul « Rectangles arrondis » (versions créative et sobre) passe sur 2 pages** : sa feuille mesure 1 173 px de haut pour 1 123 px (A4), soit environ 50 px de trop, alors que l'aperçu compte 1 page (il compte les feuilles, pas leur débordement). Le défaut du CV « Vendeuse » signalé le 07/10 n'est plus le même : il ne touche plus que ce modèle et ce jeu d'essai. Non corrigé : décision de Denis (voir le plan du 12/11/2026).
- **Cause établie le 12/11/2026 (même séance, pas un défaut du test)** : le CV d'essai est très rempli (3 expériences, 4 certifications, 2 formations, un engagement, des loisirs). Avec ce contenu, « Rectangles arrondis » mesure 1 173 px (sobre) et 1 199 px (créatif) pour 1 123 px, MÊME après le resserrage automatique de l'application, qui s'arrête volontairement à 9 px de texte. Les 4 certifications pèsent le plus : sans elles, ou avec 2 seulement, le modèle tient sur 1 page (1 123 px) ; avec 2 expériences et 4 certifications il dépasse encore (1 131 px sobre). Le bouton « Mise en page » ne retire jamais de contenu (décision du 26/09/2026) et n'affiche son message « le CV dépasse encore un peu la page » qu'APRÈS un clic ; à l'ouverture et au changement de modèle, rien n'avertit la personne. L'aperçu compte 1 feuille, l'impression en donne 2. Les deux outils de mesure : `scripts/rendu/imprimerReel.js` (impression réelle, remplissage de l'application actif par défaut) et l'option `window.__bancRemplissage` de `scripts/rendu/banc.js`.
- **Remesuré le 01/12/2026 (avant toute correction)** : l'impression réelle donne toujours 2 pages pour les deux versions (`scripts/rendu/imprimerReel.js rectangles`). Dans la vraie page de résultats avec le CV d'essai très rempli, le message jaune de la consigne 265 (« Votre CV dépasse un peu la page ») S'AFFICHE bien dès le choix du modèle, sans clic sur « Mise en page » : la phrase « rien n'avertit à l'ouverture » ci-dessus n'est donc plus vraie. Hauteur de la feuille : 1 179 px (sobre) et 1 205 px (créatif) pour 1 123 px. Reste ouvert : le CV déborde réellement pour un contenu très rempli ; le message prévient mais ne résout pas. Décision de Denis du 01/12/2026 : resserrer ce modèle (consigne 658).
- **Corrigé le 01/12/2026, à confirmer par Denis (consigne 668)** : un nouveau levier du resserrage automatique (`barresFines`, `cvPdfPanneauReglages.js` et `cvPdfTemplateMaquette.js`) affine les 7 barres de rubrique de « Rectangles arrondis » (marges 9 et 6 px au plus, remplissage 4 px) UNIQUEMENT quand le CV déborde encore après les autres leviers ; il est remis à zéro à chaque changement de modèle. Avant : texte réduit jusqu'à 9 px et feuille de 1 179 px (sobre) et 1 205 px (créatif). Après : texte à 9,35 px et feuille de 1 123 px, impression réelle sur 1 page pour les deux versions. Un CV qui tient déjà garde exactement ses barres d'avant. Vérifié : impression réelle des 39 modèles (un seul écart, voir plus bas, qui existait déjà sans ce changement), comparaison des 39 modèles au registre (seuls les deux modèles Rectangles changent, comme voulu), `npm test` (3 947), essais propres aux rectangles, empreinte du plein écran (31 étapes identiques). Le registre du banc (`scripts/rendu/registre.json`) et les miniatures de la galerie n'ont PAS été régénérés (rien ne change dans la galerie) : `node scripts/rendu/lancerBanc.js verifier` signale donc, à raison, deux écarts sur `creatif:rectangles` et `sobre:mq-rectangles`.
- **« Bandeau diagonal » : CORRIGÉ le 01/12/2026, à confirmer par Denis (consigne 669)** : il s'imprimait sur 2 pages alors que l'aperçu en comptait 1 (feuille de 1 124,4 px pour 1 122,5 px, texte arrêté à 1 093 px). **Cause** : le resserrage accepte jusqu'à 2 px de trop (`hauteur > hauteurCible + 2`), et ces 2 px, pris dans le blanc du bas de la feuille, ouvraient une 2e page vide à l'impression. **Correction** : dans le gabarit de ce modèle (`cvPdfTemplateMaquette.js`, règle `@media print`), le blanc du bas passe de 8 mm à 8 mm moins 2 px, à l'impression seulement ; rien ne change à l'écran. Vérifié : impression réelle des 39 modèles, 0 écart ; comparaison au registre : seul le CSS change pour cette famille de modèles (la ligne ajoutée), HTML et Word identiques ; simulation d'un CV de 1 124,2 px sur chaque modèle : toute la famille tient sur 1 page.
- **Même faiblesse, non corrigée, jamais vue avec un vrai CV** : dans la simulation, les modèles « Colonne et frise », « Colonne foncée et frise », « Photo et frise » (créatif et sobre), « Frise sobre » et les deux « Rectangles arrondis » passent à 2 pages quand la feuille dépasse de 1 à 2 px. Leur bas de feuille n'a pas de blanc à retrancher (0 ou autre valeur) : le remède de la famille ci-dessus ne s'y applique pas. Piste, seulement si un vrai CV tombe dans ce cas : resserrer la tolérance du resserrage de 2 px à moins d'un pixel pour ces modèles.
- **Règle** : la mesure d'aperçu ne prouve pas le nombre de pages imprimées. Toute promesse « un CV par page » (module « Un CV, plusieurs métiers ») exige une marge de sécurité et une vérification par impression réelle (Chrome sans interface : `--print-to-pdf`).

### Les langues disparaissaient du CV avec l'option « Bandeau séparé » des coordonnées (trouvé et corrigé le 2026-10-08)
- **Symptôme** : cocher « Coordonnées en bandeau séparé » (ancien nom, champ `bandeauDisponibilite`) faisait disparaître la rubrique « Langues » du CV PDF, sans la retrouver ailleurs.
- **Cause** : le moteur de composition (`composeurComposition.js`) vide la liste des langues quand cette option est active, parce que le bandeau du Word les reprenait. La bande du PDF (`.bande-coord`) n'affichait que les coordonnées. Défaut ancien, resté invisible parce que l'option était rarement cochée ; il est apparu quand la case, le tirage au sort et le calcul « Mise en page » l'ont activée plus souvent (essai `tirageStandard`).
- **Correction** (version finale, 2026-10-08) : le PDF ne transmet plus l'option au moteur de composition (`_pdfConstruireResultatCourant`, 3e argument toujours `false`) ; elle ne sert qu'à afficher la bande, qui ne montre que les coordonnées ; les langues restent dans leur rubrique. (Première version, abandonnée : remettre les langues dans la bande.) À vérifier un jour côté Word : le bandeau Word lit `composition.contenuRetenu.langues`, qui est vide dans ce cas (même cause), donc les langues y sont peut-être absentes aussi.
- **Règle** : une option qui retire un contenu d'un endroit doit prouver, par un essai qui compare TOUS les mots du CV avant et après, qu'il apparaît ailleurs.

### Essai de parcours « ucpm p6 : on arrive toujours en haut de la page... » en échec, présent avant les modifications du 2026-10-13 (PASSE depuis : parcours `unCvMetiersPage6` rejoué le 12/11/2026, 27 vérifications, 0 échec ; l'échec venait de la fenêtre étroite du navigateur de test)
- **Symptôme** : dans `scripts/parcours/parcours_smoke.js`, parcours `unCvMetiersPage6`, le cas « on arrive toujours en haut de la page, sur le style d'écriture, même venant d'une page défilée » échoue (« avant 111.2, après 111.2 »). Vérifié en mettant de côté les modifications du jour : l'échec est identique, il ne vient donc pas d'elles.
- **Cause probable (non vérifiée)** : la page n'est pas réellement défilée dans le volet du navigateur intégré (fenêtre étroite), donc la mesure « avant » et « après » est la même. À rejouer dans une fenêtre plus grande avant de toucher au code.

### Carte « Choisir une ambiance » : texte écrasé à 36 px quand elle est ouverte avec les boutons agrandis (CORRIGÉ le 2026-10-20)
- **Symptôme** : essai `grandsBoutons` de `scripts/parcours/parcours_smoke.js` en échec (`amb-txt:72/36`) ; à l'écran, « Choisir une ambiance » écrasé en une colonne étroite entre la palette de couleurs et « Fermer ».
- **Cause (vérifiée)** : reproduit à 1200 px de large avec « Boutons plus grands » et la carte ouverte. La colonne de la mise en page fait 288 px ; moins les marges (2 × 14 px), les écarts (2 × 14 px), la palette (145 px) et « Fermer » (48 px), il restait 36 px au texte. Absent à 738 et 1440 px (colonne plus large) et quand la carte est fermée.
- **Correction** : `css/mise-en-page-maquette.css`, la carte passe à la ligne (`flex-wrap`) et le texte garde au moins 7 rem ; quand la place manque, le texte se met sous la palette. Essai `grandsBoutons` : 17 sur 17.
- **Statut** : CORRIGÉ.

### Boutons agrandis : six boutons de la carte « Compétences » débordaient à 1043 px de fenêtre (CORRIGÉ le 2026-10-20)
- **Symptôme** : à 1043 px de large avec « Boutons plus grands », « Afficher les compétences… », « Les montrer et les choisir », « Deux colonnes », « Pastilles » et « Texte » dépassaient de leur carte ; l'essai `grandsBoutons` échouait à cette largeur et passait à 1200 px.
- **Cause (vérifiée)** : la grille à deux colonnes `.grille-el` gardait deux colonnes de 279 px dans une carte de 497 px ; avec les gros boutons, chaque colonne ne pouvait plus se rétrécir.
- **Correction** : `css/mise-en-page-maquette.css`, en boutons agrandis la grille passe à une colonne dès qu'il n'y a pas la place pour deux (`auto-fit`, 17 rem), et les lignes de boutons passent à la ligne. Essai `grandsBoutons` : 17 sur 17 à 1043 et à 1200 px.
- **Règle** : un essai de mise en page se rejoue à plusieurs largeurs (738, 1043, 1200), pas à une seule.
- **Statut** : CORRIGÉ.

### CV : ruban court sur « Colonne et frise » Sobre, le début du nom et du titre est blanc sur fond clair (CORRIGÉ le 2026-10-30)
- **Symptôme** : modèle `sobre:mq-frise`, bandeau en tête « ruban court » sens 1 : la diagonale du bandeau laisse le début du nom (le « C » de Camille) et le début du titre (« Ag » de Agent de sécurité) sur le fond clair de la colonne, en blanc sur gris clair, donc illisibles. Même famille, constatée une seule fois sur `creatif:colonneBandeau` et `creatif:colonneClaire` (bandeau diagonale sens 1) : une ligne de coordonnées sombre au milieu de lignes blanches ; non reproduite à la relance.
- **Constat** : balayage des 39 modèles le 2026-10-30, mode complet (illisible : 1 cas sur 39 modèles ; mélange de couleurs : 2 cas non reproduits) et options court/moyen (0 anomalie sur les 78 passages). Capture du cas : `C:\tmp\ph1\sobre_mq-frise__bandeau_rubanCourt_1.png` (non gardée dans le dépôt).
- **Cause (vérifiée)** : le modèle `sobre-frise` construit son propre CSS et sort de `cvPdfTemplateMaquette.js` avant le bloc qui écrit la forme du bandeau pour le texte à deux tons (`--clip-bandeau`, `--hors`, `--hors-actif`). La copie `.tete-hors` n'était donc jamais posée : tout bandeau de forme découpée y laissait du texte blanc sur la colonne claire, pas seulement le ruban court.
- **Correction** : `cvPdfTemplateMaquette.js`, la branche frise sobre émet les mêmes variables et règles que le bloc générique (bandeau seulement). Scan de lisibilité `mq-frise` : 0 cas sur 34 scénarios ; `mq-photo`, `mq-rectangles`, `mq-grille` : 0 ; `npm test` : 2193.
- **Statut** : CORRIGÉ. Les deux cas de « mélange de couleurs » sur `colonneBandeau` et `colonneClaire` ne se sont pas reproduits et restent à surveiller.

### Version rapide : la réponse à « Quelques passages à préciser » ne corrigeait pas le dossier (trouvé le 01/11/2026, CORRIGÉ le 01/11/2026)
- **Symptôme** : en version rapide (lettre et entretien), répondre à une question comme « sSsT » devenu « SST » ne changeait rien dans « Vos informations » ; la réponse n'était pas non plus rangée dans les informations non classées : elle était perdue sans message.
- **Cause** : le rangement dans le dossier (`fusionnerDonnees`) se faisait AVANT les questions, puis la réponse était appliquée sur la copie `valeurs`, déjà sans lien avec le dossier ; la fonction renvoyait « appliqué », donc rien n'était gardé ailleurs. Vérifié au navigateur avant la correction (valeurs corrigées, dossier inchangé).
- **Correction** : les questions sont posées dans le bloc en page (`modules/passages-a-preciser/`), qui applique la réponse sur le dossier lui-même ; essai `prepLEPassages`.
- **Statut** : CORRIGÉ (étape 3 du chantier relecture en page).
- **Règle** : une correction doit s'appliquer sur l'objet qui sera réellement lu après, jamais sur une copie ; l'essai doit relire le dossier, pas l'objet corrigé.

### Regard extérieur : « Aller plus loin » ne faisait plus rien après un rechargement (trouvé le 01/11/2026, CORRIGÉ le 01/11/2026)
- **Symptôme** : depuis un ancien rapport rouvert dans « Mes rapports » (session sauvegardée puis rechargée), on répondait à toutes les questions de « Aller plus loin », puis rien ne se passait à la fin : pas de message, pas d'assistant.
- **Cause** : l'assistant choisi (`_regardExterieurDernierAssistant`) n'est pas sauvegardé ; `_regardExterieurLancerApprofondissementFinal` s'arrêtait en silence (`if (!assistant) { return; }`). Trouvé en relisant le code pour la maquette « Regard extérieur sans fenêtres ».
- **Correction** : si aucun assistant n'est retenu, la fenêtre « Choisissez votre assistant » s'ouvre, puis l'envoi continue. Vérifié au navigateur (assistant effacé, fonction appelée : la fenêtre s'ouvre avec les 6 assistants).
- **Statut** : CORRIGÉ. Le déroulé sans fenêtres de la maquette passera toujours par l'étape « Assistant » quand aucun n'est retenu.
- **Règle** : une variable de travail qui n'est pas sauvegardée ne doit jamais conditionner la fin d'un parcours sans solution de repli visible.

## Camembert de « Comprendre les chiffres » : trou blanc dans le disque (2026-11-06)

**Symptôme** : sur « Depuis combien de temps les demandeurs sont inscrits » (Haute-Vienne, 46 % et 54 %), un quart du disque restait blanc. **Cause** : les parts étaient tracées par des tirets d'un trait très épais (`stroke-dasharray` avec `pathLength`), que le navigateur découpe mal. **Correction** : chaque part est maintenant une vraie part de gâteau (chemin SVG), la somme fait le tour complet ; test passé sur `data-pct`. Règle : jamais de tirets pour dessiner une part de disque.

## Visite guidée (ampoule) : bulle coupée en bas de l'écran, bouton « Suivant » inatteignable (2026-11-08)

**Symptôme** : sur un écran de 720 px de haut, à l'étape 2 de la visite de « Reprendre mon CV », le bas de la bulle (boutons « Précédent », « Fermer », « Suivant ») sortait de l'écran. **Cause** : la position de la bulle supposait une hauteur fixe de 170 px, alors que le texte d'une étape en demandait plus de 300. **Correction** : la hauteur réelle de la bulle est mesurée avant de la placer (`positionnerVisiteGuidee`, js/app.js) ; vérifié sur 1280x720, 1024x600 et 390x800, quatre étapes chacune. Trouvé en préparant la vidéo « Besoin d'aide ». Règle : un placement qui dépend d'une hauteur se mesure, il ne s'estime pas.

- 12/11/2026 : « Rectangles arrondis » : texte caché par le rectangle « Savoirs » (disposition de départ) et par les rectangles déplacés ; corrigé (texte poussé, commit ad488afe). Un CV très rempli peut encore passer sur 2 pages : un message jaune le signale maintenant. Limite : un rectangle presque entièrement couvert grandit beaucoup.

## Certifications et loisirs : années et missions saisies dans « Vos informations » jamais utilisées (trouvé le 2026-11-15)

**Symptôme** : dans « Vos informations », cliquer sur une certification ou un loisir ouvre un panneau avec années et « Ce que vous avez fait (une mission par ligne) » ; ce que la personne y écrit n'arrive ni à l'assistant ni sur le CV. **Cause** : ces deux rubriques restent des listes de simples textes (`dossier.certifications`, `dossier.loisirs`) et les détails vivent à part dans `dossier.detailsCatalogue` ; seul le champ « contexte » est lu (`texteContextesCatalogues`, `js/app.js`). Les dates et les missions ne sont lues par rien (vérifié par recherche dans tout le dépôt). Les engagements et les expériences personnelles, eux, transmettent bien leurs missions. **Statut** : CORRIGÉ le 2026-11-15 (chantier « citer ou développer », consignes 355 à 357) : les missions et l'année d'obtention des certifications sont transmises à l'assistant, la zone de missions des loisirs est retirée (leurs années restent transmises).

## « Réduire les espaces » sans effet sur le CV affiché (trouvé et corrigé le 2026-11-16)

**Symptôme** : cocher « Réduire les espaces » dans la carte « Organisation du CV » ne changeait rien à l'aperçu (la hauteur du CV restait identique à celle d'origine). **Cause** : depuis le chantier « plus de clignotement » (Lot 8, fin octobre), ce réglage demandait de conserver l'aperçu vivant pendant 4 secondes ; or la densité n'est lue qu'à la reconstruction du CV, donc l'aperçu conservé n'affichait aucun changement. « Agrandir les espaces » tombait dans la même fenêtre de 4 secondes s'il était cliqué juste après. **Correction** : la demande de conservation est retirée du gestionnaire de « Réduire les espaces » (js/app.js). Vérifié : compact 644 px, normal 669 px, aéré 694 px (essai `rubriques`).

## Un tirage du dé empilait plusieurs étapes d'annulation (trouvé et corrigé le 2026-11-16)

**Symptôme** : après un clic sur le dé (style au hasard), un seul « Annuler » ne ramenait pas le CV à l'état d'avant le tirage (jusqu'à deux étapes par clic mesurées : 27 pour 14 clics). **Cause** : le tirage des formes du bandeau, de la colonne, du croisement et du décor (`_mepTirerFormesCv`, `js/app.js`) passait par `_mepReglageMoteur` sans geler l'historique. **Correction** : l'historique est gelé pendant cet appel, le clic ne pousse que sa propre étape. Vérifié : essai `tirageStandard` 45 sur 45.

## Fiches écrites à la main rattachées au mauvais code du ROME (trouvé le 2026-11-17, CORRIGÉ le 2026-11-25 pour les cinq fiches : Couvreur, Ouvrier agricole, Ouvrier de chai, Auxiliaire petite enfance, Logisticien)

**Symptôme** : en faisant chercher le niveau d'accès des métiers sans niveau par un autre assistant, celui-ci a signalé que notre fiche « Couvreur » porte le code F1610 alors que, dans le ROME, F1610 est « Installateur mainteneur en systèmes solaires » (le couvreur est F1619). Contrôle fait sur les 135 fiches écrites à la main : deux autres noms ne correspondent pas à leur code, « Ouvrier agricole / viticole » (A1405, ROME : Arboriculteur) et « Ouvrier de chai / Agent de cave » (A1413, ROME : Brasseur de bière) ; « Auxiliaire petite enfance » (K1303, ROME : Baby-sitter) et « Logisticien » (N1301, ROME : Analyste logistique) sont à regarder. **Cause probable** : le code a été attribué à la main à l'écriture de la fiche. **Effet** : le niveau d'accès, les lettres RIASEC et les conditions de travail lus par code peuvent décrire un autre métier que celui nommé. **Choix à faire (Denis)** : changer le code de la fiche (F1610 en F1619, par exemple), ou renommer la fiche selon le code. Rien n'est modifié : il faut d'abord vérifier fiche par fiche, car ces données alimentent aussi les propositions de métiers du module « Explorer les métiers ». **Corrigé le 25/11/2026 (choix de Denis, option « corriger le code »)** : Couvreur F1619 (niveau 3, lu sur MétierScope) ; Ouvrier agricole / viticole A1405 vers A1419 ; Ouvrier de chai / Agent de cave A1413 vers A1422. Le générateur ignore tout code déjà pris par une fiche à la main : les fiches générées « Ouvrier agricole polyvalent » et « Caviste de chai » n'existent donc plus (leurs deux secondes descriptions de `data/descriptionsEcrites.js` retirées, les fiches à la main ont les leurs), et « Brasseur de bière » (A1413, niveau 4) devient une fiche générée. Fichiers régénérés : `data/metiersRome.js`, `data/rome/nomsEmploi.js`. **Les deux dernières, corrigées le 25/11/2026 sur le même principe** : « Logisticien » N1301 (ROME : Responsable logistique, niveau 6) vers **N1210** (ROME : Logisticien, niveau 5) ; « Auxiliaire petite enfance » K1303 (ROME : Baby-sitter, déjà porté à juste titre par « Garde d'enfants à domicile ») vers **K1307** (ROME : Animateur petite enfance, accessible avec le CAP Accompagnant éducatif petite enfance, niveau 3 ; le module des formations rattache déjà « petite enfance » et « AEPE » à K1307). « Responsable logistique » (N1301) devient une fiche générée ; « Animateur petite enfance » (K1307) disparaît au profit de « Auxiliaire petite enfance » (sa seconde description de `data/descriptionsEcrites.js` retirée). Le métier « Logisticien » a maintenant une fiche dans « Chercher un métier » (1921 métiers au lieu de 1920). Choix de code à relire par Denis : K1307 plutôt que J1304 (Auxiliaire de puériculture, diplôme d'État du secteur de la santé).

## Graphiques du chemin « Les emplois en demande » : barres écrasées et texte qui débordait sur téléphone (trouvé et corrigé le 2026-11-18)

**Symptôme** : sur téléphone, dans la lecture « Barres » des emplois en demande, la colonne de la barre tombait à 0 pixel et le texte « Au moins 692 projets, dont 610 saisonniers » dépassait de l'écran (page plus large que l'appareil). **Cause** : le composant partagé de « Comprendre les chiffres » interdit le retour à la ligne de la valeur (`white-space: nowrap`) ; ce chemin lui donnait un texte long. **Correction** : dans ce chemin seulement (`#cmrGraphique`, `css/style.css`), le nom, la barre et le texte se rangent l'un sous l'autre sous 640 pixels ; le composant partagé n'est pas touché. Vérifié sur téléphone (375 pixels, aucun débordement).

## Métiers proposés peu pertinents : égalités classées par ordre alphabétique, étiquettes de fiche bruitées (trouvé le 2026-11-19, PARTIELLEMENT CORRIGÉ le 2026-11-19 par la consigne 488 : pourcentage plafonné par le nombre de choix, départage par le contenu, message « aucun métier reconnu » ; RESTE : étiquettes bruitées à la source, option C)

**Symptôme** : dans les chemins « Par ce que vous aimez faire » et « Par un questionnaire », les métiers proposés collent peu aux choix ; la liste de tête ressemble à un tirage au hasard (« Affûteur d'outillage industriel », « Agent d'entretien des piscines »...). **Cause** : (1) des centaines de métiers sont à égalité (45 % avec un seul choix, 100 % pour 280 métiers au code RIA) et l'égalité est départagée par l'ordre alphabétique ; (2) les listes « avec qui ou quoi / ce que je fais / où » des fiches issues du ROME sont déduites par des règles automatiques parfois trop larges (ORL « animaux d'élevage », AES « machines »). **Effet** : mesuré le 19/11/2026, les métiers d'exemple du catalogue ne sont dans les 10 premiers que 16 % du temps pour un choix seul. **État** : analyse faite, rien n'est modifié ; détail, chiffres et options dans `docs/AUDIT_PERTINENCE_METIERS_PROPOSES_2026-11-19.md` (consigne 487).

## « Bien utiliser l’IA » : les chemins Modèles et Écrire plantaient à l’ouverture (trouvé et corrigé le 2026-11-25, module encore fermé au public)

**Symptôme** : `TypeError: _buiaP._buiaNorm is not a function` puis `_buiaP.buiaDateFrancaise is not a function` à l’ouverture des routes `bien-utiliser-ia-modeles` et `bien-utiliser-ia-ecrire`. **Cause** : `modelesUi.js` (ajouté avec le partage entre collègues) déclarait `function _buiaP()`, qui remplaçait l’objet `var _buiaP` de `papierLogique.js`. **Correction** : la fonction d’écran s’appelle `_buiaPartageUi()` ; garde-fou `tests/nomsGlobauxUniques.test.js`. Voir la leçon 9.224. **Reste** : deux anciennes collisions de noms non corrigées, listées dans ce test (`_mepRerendre` : la fonction de `cvPdfCartesMaquette.js` est remplacée par la variable de `js/app.js` ; `MOTS_VIDES_RECHERCHE_ERIP` déclarée dans deux fichiers de données) ; effet réel à vérifier au navigateur avant d’y toucher.

## « Bien utiliser l’IA » : un mot ou une adresse très longue écrit par la personne élargissait la page (trouvé et corrigé le 2026-11-25, sur téléphone et sur ordinateur)

**Symptôme** : dans les chemins « Écrire la mienne » et « Modèles », une adresse web ou un mot sans coupure tapé dans un champ passait dans la demande affichée à côté : la page faisait 786 px de large sur un écran de 375 px, avec défilement sur le côté. **Cause** : la grille en deux colonnes (`.buia-deux-col`), repliée en une colonne sur petit écran, ne laissait pas rétrécir sa colonne (largeur minimale automatique) et le texte de la demande n'avait pas de coupure forcée. **Correction** : `min-width: 0` sur les enfants de la grille et `overflow-wrap: anywhere` sur `.buia-demande-texte` (`modules/bien-utiliser-ia/bienUtiliserIa.css`). Trouvé par le balayage avec saisies (`npm run telephone:modules -- --saisies`), que les balayages sans saisie ne pouvaient pas voir.

## Téléphone : champs de saisie à 14 px qui font zoomer la page sur iPhone (trouvé et corrigé le 2026-11-25)

**Symptôme** : sur iPhone, toucher une zone de saisie (Vos informations, listes du réglage du CV, tableau de bord de Cohérence, réponses ciblées) agrandit toute la page, qui reste zoomée. **Cause** : Safari zoome sur un champ dont l'écriture fait moins de 16 px ; plusieurs champs étaient à 14 px. **Correction** : règle `font-size: max(16px, 1em)` sur écran tactile ou de moins de 768 px (fin de `css/style.css`) et contrôle `champsPetits` dans la mesure partagée `scripts/rendu/mesureTelephone.js`. Leçon 9.228. Ligne dans `data/problemesCorriges.js`.

## Téléphone : phrases et choix coupés dans « Votre parcours » et les Repères, « À compléter » coupé dans les appuis de la lettre (trouvé et corrigé le 2026-11-24)

**Symptôme** : sur téléphone (375 px), la fin des phrases d'explication et certains choix de « Votre parcours » sortaient de l'écran ; même défaut dans la liste des rapports des Repères ; la mention « À compléter » ou « Fait » dépassait du cadre des appuis de la lettre. **Cause** : colonnes de largeur fixe (26 rem dans `_vpStyle`, 380 px dans les Repères) et mention sans retour à la ligne (`.appui-etat`). **Correction** : colonnes qui suivent la largeur de l'écran, mention qui passe à la ligne. Trouvé par le garde-fou `npm run telephone`. Leçon 9.220. Lignes dans `data/problemesCorriges.js`.

## Téléphone : zones à toucher de moins de 44 px (trouvé et corrigé les 2026-11-24 et 2026-11-25)

**Symptôme** : au doigt, des commandes étaient trop petites pour être touchées sans erreur : flèches du haut (18 px), pastilles d'étapes, boutons de retour, cases, titres repliables, réglage du CV, et, le 25/11, le Lexique (chapitres, favori, liens de fiche), les vidéos, Explorer les métiers (puces, filtres), Options d'affichage, filtres des Nouveautés, liens utiles. **Cause** : tailles pensées pour la souris. **Correction** : zone de 44 px sur écran tactile ou étroit seulement (bloc « Écran tactile » de `css/style.css`, `modules/lexique/lexique.css`, `modules/video-presentation/videoPresentation.css`), l'ordinateur ne change pas (empreintes de 204 pages avant et après). Garde-fous : `npm run telephone`, `telephone:parcours`, `telephone:modules`, `tests/telephoneGarde.test.js`. Pas de ligne dans « Problèmes corrigés » : c'est un confort général, annoncé dans les Nouveautés (« Plus simple à utiliser sur un téléphone »).

## Régler le CV : croix de retrait sur des titres que le retrait ne sait pas traiter (corrigé le 2026-11-25)

**Symptôme** : en plein écran, dans « Retirer une rubrique ou une mission », une croix s'affichait sur les titres Compétences (professionnelles, comportementales, en action), Savoirs et Informations complémentaires, que le retrait ne sait pas enlever. **Correction** : table unique `_PDF_RUBRIQUE_VERS_CONTENU` dans `modules/cv-pdf-html/cvPdfTemplateMaquette.js` ; la croix n'apparaît que là où le retrait agit (aussi sur ordinateur, seul changement voulu sur ordinateur). `tests/retirerRubriqueCroix.test.js`. Ligne dans `data/problemesCorriges.js`.

## Disquette : date du nom de fichier avec l'année d'abord et l'heure UTC (corrigé le 2026-11-25, commit 9caf91bb)

**Symptôme** : le nom du fichier enregistré commençait par l'année et son heure pouvait être décalée d'une ou deux heures. **Cause** : date formée à la main en heure UTC à plusieurs endroits. **Correction** : source unique `dateFichierFr` (`modules/cv-core/dates.js`, heure locale, jour-mois-année), par exemple `session-cv-25-11-2026-09h30.json` (consigne de Denis du 25/11/2026). `tests/dateFichierFr.test.js`. Ligne dans `data/problemesCorriges.js` et dans le journal.

## Outil de veille : deux défauts trouvés pendant la veille complète (corrigés le 2026-11-27)

**1. Adresse Cap emploi fausse** : dans le message 4 du balayage (`outils/veille.html`, « Où chercher »), cheops.org mène à un site sur l'Égypte ancienne. Remplacé par cheops-ops.org et capemploi.info (réseau Cap emploi, adresses ouvertes le 27/11/2026). **2. Mise à jour d'un changement déjà publié perdue sans message** : `node scripts/veilleProposer.js controler` comptait seulement les propositions retenues ; une proposition qui reprend l'intitulé d'un changement déjà publié était écartée sans le dire (cas réel : la mise à jour du Smic). Le contrôle annonce désormais combien de propositions sont ignorées pour cette raison et qu'il faut changer l'intitulé.

## Outil de veille : 18 propositions visibles sur 182, les autres rayons sans bouton « Verser » (corrigé le 2026-11-27)

**Symptôme** : après la veille complète (19 rayons relus le même jour), l'onglet ne montrait que 18 propositions à verser. **Cause** : les propositions s'affichent sous la carte de leur rayon, et seules les cartes des rayons prévus ce jour-là dans le calendrier de l'outil sont affichées ; pour les autres, un simple avertissement listait les noms de fichiers, sans bouton. **Correction** (`outils/veille.html`, `rendrePropositions`) : chaque rayon non prévu aujourd'hui a maintenant sa propre carte, sous le titre « Propositions des cartes qui ne sont pas prévues aujourd'hui », avec la liste et le bouton « Verser ». Le résumé en haut de l'onglet donne toujours le total.

**Suite, même jour : les 142 fiches « relue » comptées « déjà prises en compte »**. **Cause** : le serveur de l'outil tournait depuis le 23/11 ; la page est relue à chaque chargement, mais les modules `.js` restent ceux du lancement, donc sans la sorte « relue » ajoutée le 27/11. **Correction** (`outils/serveur_veille.js`) : si un module de l'outil a changé depuis le lancement, la page affiche en haut un bandeau « L'outil a été mis à jour depuis que vous l'avez lancé : fermez la fenêtre noire, puis relancez ». Test dans `tests/serveurVeille.test.js`.

**Ajout, même jour (consigne 624)** : écran « À valider », bouton « Valider un lot de N mises à jour » (50 au plus par clic, l'enregistrement acceptant 60 fichiers au plus). Les mises à jour dont toutes les sources sont déjà au registre sont pré-vérifiées d'office ; les nouvelles fiches et les sources nouvelles gardent la case « J'ai ouvert les sources ». Les mises à jour validées par lot sont redatées. Le bouton « C'est bon pour les pré-vérifiés » est plafonné au même lot.

**Suite, même jour : enregistrement refusé par deux tests**. (1) Trois domaines du balayage (accès au droit, budget et dettes, créer son activité) n'étaient pas rangés dans la table des cadres de « Droits et règles » (`modules/nouveautes/logique.js`, `NV_DOMAINE_CADRE`) : les onze domaines des nouveaux rayons y sont ajoutés, et `tests/nouveautes.test.js` vérifie maintenant chaque domaine de la liste du balayage de l'outil (`BAL_DOMAINES`). (2) Le changement « Smic : 12,51 euros de l'heure » cite 1 897,35 euros, absent de `smic-inflation.json` tant que le nouveau montant n'est pas appliqué (décision de Denis : le 01/12/2026) : ce changement reste dans le sas jusqu'au 01/12, la tâche programmée le rappelle.

**Suite, même jour : « Verser » ne fait rien sur la carte de la semaine**. **Cause** : les deux propositions étaient déjà au sas ; le serveur répondait « Ces modifications ne changent rien au sas des fiches », mais le message s'affichait en haut de l'onglet, loin du bouton, et la carte restait « à verser ». **Correction** (`outils/veille.html`, `verserProp`) : une proposition déjà au sas est comptée comme versée, la carte dit « N propositions attendent encore votre validation dans le sas » ; toute autre erreur de versement s'affiche aussi dans la carte, sous le bouton.

**Suite, même jour : enregistrement des fiches « relue » refusé par le garde-fou « Dans les fiches »**. **Cause** : `tests/fichesRecentes.test.js` exige que toute fiche révisée depuis le 15/11/2026 figure dans « Dans les fiches », alors qu'une fiche « relue sans écart » en est exclue exprès (journal « redatée », décision du 27/11/2026). **Correction** : le garde-fou excepte une fiche dont le journal porte une ligne « redatée » à la date de sa dernière révision ou après. De plus, après « Enregistrer », le message de résultat est amené sous les yeux (il restait en bas de la fenêtre, plusieurs minutes sans rien voir).

**Suite, même jour : les 42 dernières propositions refusées par deux contrôles**. (1) `tests/smicSource.test.js` lisait aussi le balayage, archive datée qui cite légitimement le Smic annoncé (1 897,35 euros au 01/12/2026) : le balayage est exclu de ce contrôle. (2) `tests/veilleChoix.test.js` exigeait que 90 % des sources des fiches soient dans la liste du rayon, faite seulement de la collecte d'origine ; les sources ajoutées par la veille en étaient absentes (85 %). **Correction** (`outils/veilleDepot.js`, `lireFiche`) : la liste du rayon reprend aussi les sources du registre que citent ses fiches (394 sur 394), le seuil du test passe à 97 %.

## Lexique : « d'un mois à l'autre » repéré comme un chiffre, le mot « Prime » abîmé (corrigé le 2026-11-27)

**Symptôme** : en relisant les chiffres du Lexique, la ligne « Prime de fin d'année : un mois » du mot « Prime » ne se trouve sur aucune page officielle, et le texte du mot dit « elle peut varier ou disparaître d' à l'autre ». **Cause** : le détecteur partagé `scripts/reperesChiffres.js` prenait la tournure « d'un mois à l'autre » pour une durée à tenir à jour ; le 29/10/2026, pour satisfaire l'avertissement, « un mois » a été sorti de la phrase et placé dans un bloc de chiffres sous un libellé inventé. Une exception existait déjà pour « un jour » et « un trimestre », pas pour « un mois ». **Correction** : le détecteur ignore toute tournure « d'un … à l'autre » ou « … sur l'autre » (essai dans `tests/reperesChiffres.test.js`) ; deux textes de second niveau (salaire net, bulletin de salaire) qui n'avaient que cette tournure comme « chiffre » sortent de la liste de transition. Le mot « Prime » se répare à l'écran du Lexique par Denis : « Retirer le bloc » et remettre « d'un mois à l'autre ».

## Outil de veille : un site qui ne répond qu'avec « www. » restait « sans réponse » tous les mois (corrigé le 2026-11-27)

**Symptôme** : au test du mois de « Près de chez moi » (27/11/2026), le CFA académique du Limousin, Voyages Duverneuil et le restaurant Hercule Poireau sont « sans réponse », comme au test du 08/11. Leurs sites marchent pourtant. **Cause** : les fiches portent l'adresse sans « www. » (par exemple `https://cfa-academique-du-limousin.fr`), qui refuse la connexion ; seule l'adresse avec « www. » répond. Le contrôle ne réessayait jamais. **Correction** : `outils/veilleControle.js` (`lireEtClasser`, `adresseAvecWww`) réessaie une fois avec « www. » quand le site ne répond pas ; si cette adresse répond sur le même site, la fiche est signalée « mène ailleurs » et le bouton « Prendre la nouvelle adresse » la corrige d'un clic. Essai dans `tests/veilleControleSas.test.js`. **Règle** : un « sans réponse » qui revient deux mois de suite se revérifie à la main (avec et sans « www. ») avant d'être cru.

## Outil de veille : l'enregistrement des choix refusé parce que le sas se vidait (corrigé le 2026-11-29)

**Symptôme** : en validant les fiches « Prête : un clic » du sas des employeurs (29/11/2026), l'enregistrement est refusé : « presence des enseignes » échoue (`listerSas`). **Cause** : l'essai de `tests/veilleChoix.test.js` exigeait au moins 5 enseignes en attente dans le vrai sas ; valider les enseignes prêtes en laissait moins. L'essai dépendait du nombre de fiches en attente, pas de leur qualité. **Correction** : le minimum de 5 ne vaut plus que pour le registre ; chaque enseigne restant dans le sas est toujours contrôlée. **Règle** : un essai qui lit les vrais fichiers du sas ne pose jamais de nombre minimum de fiches en attente, puisque le sas se vide à chaque validation.

## Nouveautés : le clignotement des quatre boutons se décale au bout d'un moment (corrigé le 2026-11-29)

**Symptôme** (signalé par Denis) : sur la page d'arrivée des Nouveautés, les quatre boutons clignotent bien à tour de rôle (bleu, jaune, turquoise, vert) pendant 30 à 40 secondes, puis l'ordre devient désordonné. **Cause** : au survol de la souris (ou au clavier), la règle `animation: none` arrêtait l'animation du bouton ; à la sortie, elle repartait de zéro, décalée des trois autres. Chaque survol ajoutait un décalage. **Correction** : le survol affiche sa couleur par-dessus (`!important`) sans arrêter l'animation, et les quatre boutons gardent le même rythme (vérifié dans le navigateur : mêmes temps d'animation avant et après plusieurs survols). **Règle** : dans une animation à tour de rôle, ne jamais couper l'animation d'un seul élément (`animation: none` ou une nouvelle classe) : la recouvrir, pour que toutes gardent le même départ.

## Stage d'immersion : « Cannot read properties of undefined (reading 'dispo') » (corrigé le 2026-11-30)

**Symptôme** (lu dans Umami, `erreur_js`, `app.js`) : cocher une disponibilité avec l'objectif « stage d'immersion » (valeur interne `pmsmp`) plantait, et plus de vingt écrans ou textes lisaient `dossier[objectif]` sans trouver les informations de l'immersion. **Cause** : pour l'immersion les détails vivent sous la clé `immersion` (`CLE_DETAILS`), pas sous `dossier.pmsmp`. **Correction** : une seule fonction `detailsObjectifDossier(objectif)` (`js/app.js`) ; tous les accès par l'objectif passent par elle. **Règle** : jamais `dossier[dossier.objectif]` en direct, toujours `detailsObjectifDossier`.

## Aperçu du CV : « Cannot set properties of null (setting '__cvPdfDossierSource') » (corrigé le 2026-12-02)

**Symptôme** (vu en filmant le chemin « Je fais la demande moi-même » de Candidature express) : enregistrer ses coordonnées sur la page « Vos documents » inscrivait deux erreurs dans la console (aucun effet visible). **Cause** : le clic sur « Enregistrer mon identité » redessine la page ; le champ qui perd le focus pendant ce dessin relance un deuxième dessin au milieu du premier, et l'aperçu du CV (`ouvrirApercuPdfHtml`, `modules/cv-pdf-html/cvPdfExport.js`) cherchait la fenêtre d'une iframe qui n'était plus dans la page. **Correction** : garde au bon endroit (rien à faire si l'iframe n'a pas de fenêtre, le dessin extérieur refait l'aperçu juste après). **Règle** : tout code qui écrit dans `iframe.contentWindow` juste après un `appendChild` vérifie que la fenêtre existe.

## Bulle d'aide restée collée à l'écran quand le bloc survolé est redessiné (corrigé le 2026-12-02)

**Symptôme** (vu en filmant « Cohérence de mon dossier ») : après avoir déposé un document, une bulle « Déposez d'abord votre lettre de motivation (point 2) : ce point s'active ensuite. » restait affichée sur la page, sans que la souris soit dessus, et le restait jusqu'à un clic. **Cause** : la bulle partagée (`.bulle-info-hover`, `initBulleInfoHoverFlottante`, `js/app.js`) se masque au `mouseout` de l'élément survolé ; quand la page est redessinée sous la souris, cet élément disparaît et le `mouseout` n'arrive jamais. **Correction** : au premier mouvement de la souris ailleurs, la bulle résiduelle est masquée (sauf bulle tenue par le toucher ou par le focus clavier). Vérifié dans le navigateur.

## Colonne vallonnée : une ligne blanche le long du bord de la page (corrigé le 2026-12-03)
**Symptôme** : sur une colonne à vagues, une ligne blanche longeait le bord de la page (à l'écran, donc aussi à l'impression). Signalée par Denis sur une capture du « Style rapide ». **Cause** : les sens 2 et 3 de la forme « Vallonnée » (« bord extérieur ondulé, tout près de la page » et « les deux bords ondulés ») dessinaient une vague sur le bord de la colonne collé à la page, entre 0 et 5 mm ; le fond de la page, blanc, apparaissait dans les creux. Le « Style rapide » tirait ces sens au hasard. **Correction** : ces deux sens sont retirés (`_MEP_SENS.colonne` dans `js/app.js`, `colFormeSens` dans `cvPdfTemplateMaquette.js`) : la couleur va toujours jusqu'au bord de la page, seul le bord intérieur ondule ; un ancien réglage enregistré (sens 1 ou 2) retombe sur le bord d'origine. Vérifié dans le navigateur avec un sens 2 forcé : plus de rangée « Sens », forme tracée dès le bord de la page. Les créneaux « tout près de la page » (sens 2 des créneaux) ont le même principe et restent à trancher par Denis.

## Colonnes inversées : le titre du métier déborde sur la colonne et devient illisible (constaté et corrigé le 2026-12-04)
**Symptôme** : modèle Créatif « Colonne foncée », bouton « Colonnes inversées » (Organisation du CV) : le titre du métier (« Agent polyvalent ») est écrit en blanc sur le papier blanc et seul un bout (la dernière lettre) se voit, là où il touche la colonne bleue. Reproduit avec le vrai bouton, sans aucune forme de colonne choisie : ce n'est pas dû aux bords en créneaux. **Constat** : le bloc du titre garde sa position d'origine (à 37,8 % de la largeur, 21,5 % de large, échelle 1,6, police de 30 px) alors que la colonne est passée à droite ; le mot « polyvalent » est plus large que le bloc (202 px pour 171 px), déborde de 13 px sur la colonne, et le contrôle de lisibilité (`cvPdfLisibilite.js`) choisit alors le blanc pour tout le texte. La copie « texte hors forme » ne reprend que le nom, les coordonnées (colonne à gauche) ou l'accroche (colonne à droite), pas le titre. **Pistes** : (1) le bloc d'en-tête devrait se placer en miroir avec la colonne ; (2) ou le titre doit tenir dans son bloc ; (3) ou la copie « hors forme » doit aussi reprendre le titre. **Correction (piste 3, choix de Denis)** : la copie « texte hors forme » reprend aussi le titre du métier, des deux côtés (`cvPdfTemplateMaquette.js`) : la partie sur le papier est en couleur du CV, la partie sur la colonne reste blanche (même technique que le nom). Vérifié dans le navigateur avec le vrai bouton ; cas normal (colonne à gauche) inchangé. Reste vrai : le bloc du titre ne se place toujours pas en miroir quand les colonnes sont inversées (piste 1, non faite).

## Téléphone : quatre défauts trouvés en mesurant les vues de l’aide, le film de la lettre et les parcours (constatés et corrigés le 2026-12-05)
**Symptôme** : à 375 px, (1) dans l’aide, « Revenir aux choix » (34 px), « Me le montrer » et « Rouvrir » (33 px) et les liens du plan de l’accueil (43,6 px) étaient sous les 44 px à toucher ; (2) les repères « Temps » et « Autonomie » du haut des pages (cliquables depuis la consigne 678) faisaient 25 px ; (3) en « Texte très grand », le bloc « Le bas de la page » de l’aide de l’accueil était coupé à droite (une ligne flex sans `min-width: 0`) ; (4) dans « Reprendre mon CV », la grille des trois voies passait à deux colonnes plus larges que l’écran et coupait la deuxième voie (défaut présent depuis le 25/10/2026, jamais mesuré avant le balayage des parcours).
**Cause** : des règles de taille et de grille écrites pour l’ordinateur, jamais mesurées sur les écrans internes. **Statut** : CORRIGÉ (`modules/aide-fenetre/aideFenetre.css`, `css/style.css`). Gardé par `npm run telephone:affichage` (vues de l’aide, bulle de la visite, film de la lettre) et `npm run telephone:parcours`. **Leçon** : un écran ouvert par un clic (vue d’une fenêtre, bulle, film) n’est vu que si le balayage l’ouvre vraiment.

## Téléphone : croix des fenêtres recouverte et flèches hors de l’écran en « Texte très grand » (constaté et corrigé le 2026-12-05)
**Symptôme** : à 375 px, la croix de la fenêtre d’aide était recouverte par le bouton « Introduction » puis par le bouton « Carnet » (boutons fixes en z-index 2700, volontairement au-dessus des fenêtres) ; en « Texte très grand », les flèches fixes de droite sortaient de 20 px sur les pages Bilan, Créer un CV et Lettre ; trois boutons du bas de l’aide faisaient 36 px. **Cause** : la fenêtre commençait sous le haut de l’écran sans tenir compte de la rangée de boutons fixes ; le texte des lignes de légende (.leg-ligne) ne passait pas à la ligne, élargissait la page et repoussait les éléments fixes ; aucun balayage téléphone ne testait ni les fenêtres ouvertes ni les réglages d’affichage. **Règle** : une fenêtre ouverte sur téléphone se mesure avec chaque réglage de « Mon affichage » ; tout élément fixe d’un bord doit être pris en compte dans la place de la fenêtre. Corrigé dans css/style.css et modules/aide-fenetre/aideFenetre.css.

## Outil de veille : le test mensuel des adresses ne lisait que les 1 000 premières fiches de chaque registre (constaté et corrigé le 2026-12-07)
**Symptôme** : 1 000 structures testées sur 1 229 et 1 000 employeurs sur 3 109 ; la date du « dernier test complet » restait vide. **Cause** : le plafond prévu pour un paquet du sas (1 000 cartes) s’appliquait aussi aux registres publiés. **Règle** : un contrôle qui se dit complet compare le nombre contrôlé au nombre total, et un plafond ne se partage pas entre deux usages. Corrigé dans `outils/veilleControleSas.js`, gardé par `tests/veilleControleSas.test.js`.

## Comprendre le cadre et les chiffres : « Retour » vidait toute la recherche (constaté à l’écran et corrigé le 2026-12-08)

- **Symptômes** : dans « Affiner ma recherche », chaque « Retour » vidait le texte, les réponses collées, les sujets cochés et les précisions ; même chose pour les deux « autres questions » des chiffres.
- **Cause** : les écrans étaient redessinés vides, et « Préparer ma recherche » repartait d’une recherche neuve.
- **Correction** : tout est gardé en mémoire de page (jamais enregistré) et remis à l’écran ; « Votre réponse est déjà là » permet de continuer ; seul « Nouvelle recherche » efface.

## CV sans assistant et Candidature express : corrections effacées, ou plus de « Continuer » (constaté à la lecture du code et corrigé le 2026-12-08)

- **Symptômes** : dans le CV sans assistant, revenir changer le classement effaçait sans un mot tout ce qui avait été corrigé dans les fiches ; repasser vers « Vos documents » effaçait les corrections faites là-bas. Dans Candidature express, revenir après la réponse ne proposait plus aucun « Continuer ».
- **Cause** : les fiches et le CV étaient reconstruits à zéro à chaque passage ; la page ne regardait pas si une réponse était déjà là.
- **Correction** : les corrections sont reportées sur les nouvelles fiches ; le CV n’est réécrit que s’il n’a pas été corrigé, sinon la personne choisit ; Candidature express dit que la réponse est là.
- **Règle** : reconstruire un écran à partir de sa source ne doit jamais écraser ce que la personne a tapé ensuite.

## À partir de mon récit : bloqué à « Assistant », et des changements ignorés sans le dire (constaté à la lecture du code et corrigé le 2026-12-08)

- **Symptômes** : revenue à l’étape « Assistant » après la réponse, la personne n’avait aucun « Continuer ». Une nouvelle réponse effaçait les expériences validées et les réponses aux questions. Après l’étape « Compétences », une formulation ou une réponse changée en revenant en arrière n’était jamais reportée dans le CV, sans aucun message.
- **Cause** : la page ne regardait pas si une réponse était déjà là ; le report dans le dossier ne se faisait qu’une seule fois, pour éviter les doublons.
- **Correction** : la page dit que la réponse est là et propose « Continuer » ; ce qui serait perdu est demandé avant ; le dossier suit les changements sans doublon, en gardant ce que la personne a saisi elle-même.
- **Règle** : un garde-fou contre les doublons ne doit jamais ignorer en silence ce que la personne corrige.

## Découvrir mes compétences : une nouvelle réponse effaçait la relecture (constaté à la lecture du code et corrigé le 2026-12-08)

- **Symptômes** : une personne qui revenait à l’étape « Assistant » retrouvait la page des assistants comme si rien n’avait été fait. Si elle recollait une réponse, ses lignes gardées ou retirées, ses phrases écrites avec ses mots et ses réponses aux questions étaient effacées sans un mot. Une réponse collée mais pas encore validée disparaissait en changeant d’étape.
- **Cause** : la nouvelle réponse remplaçait toute la liste, et la page ne regardait pas si une réponse était déjà là.
- **Correction** : la page dit que la réponse est là ; les lignes qui reviennent avec le même nom gardent le travail fait ; si quelque chose serait perdu, la personne choisit ; la réponse collée est remise dans la fenêtre.
- **Règle** : jamais remplacer sans accord ce que la personne a fait.

## Comparer mes pistes : des pistes et des réponses disparaissaient ou restaient ignorées (constaté à la lecture du code et corrigé le 2026-12-08)

- **Symptômes** : « Coller une autre réponse » effaçait l’ancienne avant l’arrivée de la nouvelle. La lecture du récit par l’assistant effaçait les pistes mises de côté depuis les fiches métiers. Une piste nommée après être revenu au premier écran n’était pas prise en compte. « + Ajouter une piste » avec trois pistes en créait une quatrième invisible. Après une nouvelle recherche, les chiffres de l’ancienne restaient placés sur les échelles.
- **Cause** : la liste des pistes était construite une seule fois, en remplaçant ce qui était là ; la réponse était vidée au moment de redemander.
- **Correction** : la liste est complétée, jamais remplacée ; au-delà de trois, les pistes sont mises de côté (cases à cocher au premier écran) ; l’ancienne réponse reste jusqu’à la suivante ; les chiffres dérivés sont retirés quand la recherche change.
- **Règle** : ce qu’une personne a ajouté à une liste ne disparaît que si elle le retire elle-même.

## Un regard extérieur : revenir en arrière effaçait les réponses aux questions (constaté à la lecture du code et corrigé le 2026-12-07)

- **Symptômes** : « Retour » puis « Oui, répondre à quelques questions » (ou « Continuer » après les catégories) vidait toutes les réponses déjà écrites. Quitter le déroulé perdait tout, y compris une réponse déjà collée et pas encore enregistrée.
- **Cause** : la liste des réponses était remise à zéro à chaque passage sur ces boutons ; le déroulé était jeté en quittant.
- **Correction** : plus de remise à zéro ; saisie gardée à la frappe ; brouillon repris au déroulé suivant, effacé dès que le rapport est enregistré ou que la session change.
- **Règle** : un bouton qu’une personne peut revoir après un retour en arrière ne vide jamais ce qu’elle a saisi.

## Cohérence de mon dossier : relancer l’analyse effaçait le rapport, et la relance n’envoyait pas la lettre corrigée (constaté à la lecture du code et corrigé le 2026-12-07)

- **Symptômes** : « Relancer l’analyse » effaçait le rapport, le retour d’entretien et les réponses écrites avant la nouvelle réponse. La page annonçait une relance « avec la recommandation appliquée à votre lettre », mais c’est l’ancienne lettre qui partait. « Retour » effaçait les réponses aux questions ; une retouche dans l’aperçu de la lettre disparaissait à la fermeture ; les champs « Ce que vous visez » se vidaient quand la page se redessinait.
- **Cause** : un nouveau dépôt remettait tout à zéro ; la correction était écrite dans la lettre de l’application, pas dans celle déposée pour l’analyse ; la saisie n’était lue qu’au moment du clic.
- **Correction** : analyse mise de côté jusqu’à la suivante ; la lettre envoyée reçoit les recommandations appliquées (texte déposé, déjà masqué) ; saisie gardée à la frappe.
- **Règle** : quand un écran annonce ce qui va être envoyé, vérifier dans le code que c’est bien ce texte-là qui part.

## Un CV, plusieurs métiers : « Refaire la demande » effaçait les métiers cochés, et les lettres pouvaient changer de métier (constaté à la lecture du code et corrigé le 2026-12-07)

- **Symptômes** : à la page 1, « Refaire la demande » effaçait tout de suite les métiers reçus, les coches, les noms écrits et les objectifs, avant même la nouvelle réponse ; changer une ligne du CV faisait pareil. La nouvelle liste reprenait les mêmes numéros internes : une accroche, une lettre ou une préparation déjà reçue pouvait se retrouver sous un autre métier.
- **Cause** : la liste était reconstruite de zéro, avec des identifiants repartant de 1, alors que les documents sont rangés sous ces identifiants.
- **Correction** : `ucpmCompleterListes` garde ce que la personne a coché, écrit ou rempli et ne redonne jamais un identifiant.
- **Règle** : un identifiant qui sert de rangement à des documents ne se recalcule jamais à partir de la position dans une liste.
- **Reste à trancher avec Denis** : un CV changé à la page 1 après la page 3 n’est pas rangé à nouveau en rubriques (comportement antérieur, non modifié).

## Un regard sur mon CV : une nouvelle lecture reprenait les réponses écrites de l’ancienne (constaté à la lecture du code et corrigé le 2026-12-07)
**Symptôme** : après une seconde lecture, la réponse écrite sous la première question tirée du CV s’affichait sous une autre question ; un collage illisible pouvait aussi effacer la lecture reçue. **Cause** : les réponses étaient rangées par numéro de question, et l’échec vidait la lecture. **Règle** : ce qui est rattaché à une réponse de l’assistant part avec elle, avec l’accord de la personne.

## Reformuler : une nouvelle réponse gardait le texte retouché de l’ancienne (constaté à la lecture du code et corrigé le 2026-12-07)
**Symptôme** : après avoir réécrit le texte puis collé une autre réponse, l’ancien texte réapparaissait à l’étape « Vérifier ». **Cause** : le collage remplaçait la réponse sans remettre à zéro le choix et le texte retouché. **Règle** : remplacer une réponse, c’est aussi décider du sort de tout ce qui en a été tiré.

## Analyser ma candidature : « Revenir au dépôt du CV » ne ramenait pas au dépôt (constaté à la lecture du code et corrigé le 2026-12-07)
**Symptôme** : quand l’assistant répondait que le texte n’était pas un CV, le bouton réaffichait l’écran de collage. **Cause** : la demande en attente restait enregistrée, et l’écran « Préparer » ne s’affiche que sans demande. **Règle** : un bouton qui renvoie à une étape précédente se vérifie en cliquant dessus, pas seulement à son libellé.

## Outil de veille : « rien n’a été enregistré » pendant qu’une autre conversation travaille dans le projet (constaté le 2026-12-06)
**Symptôme** : un enregistrement du test des adresses refusé, alors que les mêmes décisions passent sur une copie propre. **Cause la plus probable (non prouvée)** : l’outil lance tous les tests sur le dossier entier ; des fichiers à moitié modifiés par une autre session les font échouer. **Fait** : le message le dit désormais et garde les choix à l’écran.

## Comprendre le cadre et Nouveautés : « 1 janv. 2027 » au lieu de « 1er janv. 2027 » (constaté à l’écran et corrigé le 2026-12-08)
**Symptôme** : le premier jour du mois s’affichait « 1 » sur les cartes de changements et de fiches. **Cause** : une fonction de date à part, sans la règle du « 1er » déjà appliquée ailleurs. **Règle** : toute mise en forme d’une date écrit « 1er » pour le premier du mois, avec un essai sur ce jour-là.

## Nouveautés : deux croix dans la barre de recherche (constaté à l’écran et corrigé le 2026-12-08)
**Symptôme** : après un mot tapé, deux croix côte à côte. **Cause** : un champ `type="search"` affiche la croix du navigateur, et la page ajoute son propre bouton d’effacement. **Règle** : un champ de recherche qui a son bouton « effacer » masque celui du navigateur.

## Nouveautés : les fiches dépliées se repliaient en demandant la suite (constaté à l’essai et corrigé le 2026-12-08)
**Symptôme** : après « Voir les N autres », un clic sur « Voir les suivants » repliait la zone « Nouveau » ou « À venir ». **Cause** : la liste est redessinée sans retenir ce qui était déplié. **Règle** : avant de redessiner une liste, retenir ce que la personne a ouvert et le rouvrir.

## Outil de veille : valider des pages d’offres refusait tout l’enregistrement (signalé par Denis et corrigé le 2026-12-09)
**Symptôme** : « Rien n’a été enregistré », test « une seule source » rouge (Eiffage). **Cause** : une page d’offres ajoutée à une fiche d’employeur qui gardait une autre adresse de recrutement ; 9 des 27 pages déposées étaient dans ce cas, et l’assistant ne l’avait pas contrôlé avant le dépôt. **Règle** : l’enregistrement d’une page d’offres vide l’ancienne adresse de la fiche (`retirerPagesRemplacees`) ; avant tout dépôt dans un sas, simuler sa validation complète.

## 2026-12-09 : « le CV occupe environ 3 pages » et « votre CV dépasse la page » sur un CV presque vide
**Symptôme** : après un tirage au hasard qui pose une forme géométrique « vide » ou « contour », le panneau annonçait 2 à 4 pages et proposait de resserrer un CV d'une demi-page (12 tirages sur 30 dans l'essai). **Cause** : ces formes portent des copies de la page (`.vide-copie`) qui ont aussi la classe `.page-a4` ; le panneau comptait toutes les `.page-a4`. Défaut ancien, rendu visible par le dé du mode simple. **Correction** : `_cvPagesA4(doc)` (`cvPdfFormesDeco.js`) ne garde que les vraies pages ; utilisée par le panneau, l'ajustement de l'aperçu, « Un CV, plusieurs métiers ». **Règle** : compter les pages par `_cvPagesA4`, jamais par `querySelectorAll('.page-a4')`.

## 2026-12-09 : « Compétences comportementales » mélangées au nom et à la ville sur le CV Frise (Sobre)
**Symptôme** : sur le modèle Sobre « Frise » avec un en-tête libre dont le bandeau est haut (nom sur deux lignes, coordonnées dessous), le haut de la colonne grise passait sous le bandeau et se mélangeait au nom et à « Limoges ». Vu sur téléphone, mais défaut du CV lui-même (la feuille est calculée à largeur fixe), donc présent sur tous les formats. **Cause** : le haut de la colonne était figé à 138 px alors que le bandeau, recalculé après le rendu, pouvait atteindre 226 px. **Correction** : `_pdfMqColonneSousEntete` (cvPdfTemplateMaquette.js) place la colonne sous le bandeau, au minimum 138 px. Contrôle de 38 modèles : seul cet endroit chevauchait.

## 2026-12-09 : titre du CV de la couleur du fond de la colonne, et texte illisible à la jonction bandeau / colonne
**Symptôme** : modèles à colonne colorée à droite, le titre (couleur du CV) se lisait bleu sur la colonne bleue. Modèles à bandeau coloré et colonne foncée : la partie du texte (nom, ville) qui sortait du bandeau tout en restant dans la colonne passait en couleur du CV, donc invisible sur la colonne. **Cause** : le titre n'avait pas de règle pour passer en blanc dans une colonne à droite ; la copie à deux tons du texte (cvPdfTexteHors.js) n'excluait que la forme du bandeau, jamais la colonne. **Correction** : titre blanc ou à deux tons selon sa position (cvPdfTemplateMaquette.js, `metierDansColonne`) ; seconde découpe sur une enveloppe `.tete-hors-env` qui retire la colonne de la copie (variable `--clip-colonne-sous`). **Règle** : tout texte coloré qui change de couleur selon le fond doit être contrôlé sur les trois fonds : bandeau, colonne, papier.

## Tournée reprise le lendemain : « avis » ne trouvait aucune proposition (constaté le 2026-12-13, corrigé le 13/12/2026 : « avis » lit du jour de départ à aujourd'hui)
**Symptôme** : « Aucune proposition déposée ne correspond ». **Cause** : une tournée reprise garde sa date de départ (12/12) et `scripts/tournee.js avis` lit ce dossier-là, alors que les propositions du jour sont déposées dans le dossier du jour (13/12). **Contournement** : avis notés à la main dans le journal avec les fonctions du dépôt.

## Tournée : « programmer » crée des tâches que les tests refusent (constaté le 2026-12-13, corrigé le même jour : identifiant « tour- » et module « à préciser avec Denis » par défaut)
**Symptôme** : `npm test` en échec après `scripts/tournee.js programmer`. **Cause** : la tâche créée n'a pas de rubrique « mise à jour » (module à nourrir), et son identifiant `perso-...` est pris par un essai pour la tâche ajoutée à la main. **Contournement** : compléter la tâche et lui donner un identifiant qui dit son sujet.

## 2026-12-13 : « Droits et règles », le nombre sortait du bouton « En discussion »

- **Symptôme** (signalé par Denis) : avec cinq onglets de même largeur, le texte et le nombre débordaient du bouton.
- **Cause** : colonnes égales, texte sur une seule ligne.
- **Correction** : boutons à la largeur de leur contenu, retour à la ligne permis ; vérifié aux largeurs 320, 375, 620, 768 et 850. Règle : ajouter un onglet impose de mesurer débordement sur téléphone, tablette et ordinateur.

## 2026-12-13 : une carte « En discussion » venue du sas bloquait toute la validation

- **Symptôme** : « C'est bon, je valide » refusait les six éléments (« Les vérifications automatiques ont échoué »), fiches comprises. Deux « [object Object] » s'affichaient aussi à la place du texte des fiches.
- **Cause** : l'outil écrivait la carte sans la ligne « Revoir le », que les contrôles exigent ; une seule carte refusée annule toute la publication. La fenêtre affichait le corps d'une fiche sans le mettre en texte.
- **Correction** : la date de retour est écrite avec la carte (date annoncée dans le texte, sinon une semaine plus tard) ; le texte des fiches s'affiche avant et après. Règle : un nouveau type de contenu se teste jusqu'à la publication, pas seulement jusqu'au sas.


## Nouveautés, « Droits et règles » : les anciens éléments disparaissaient à la seconde visite (14/12/2026)

- **Symptôme** : « Abandonné » montrait six mesures, puis zéro avec le filtre grisé après un passage par une autre partie (20 éléments perdus en tout).
- **Cause** : `_nvBrancherRegles` relisait les six derniers mois à chaque visite, mais ne relisait les mois anciens qu’à la première.
- **Correction** : une fois tous les mois lus, ils sont tous redemandés (`modules/nouveautes/index.js`), avec un test.
- **Leçon** : tester un écran à sa seconde visite, pas seulement à la première. Une cause annoncée doit avoir été reproduite : la première réponse (« mis en ligne seulement ce soir ») était une supposition.

## Outil de veille : test des adresses « en retard » et liens jamais ouverts (14/12/2026)

- **Symptôme** : « Le test des adresses : aucune date de passage notée » alors qu’il avait été fait la veille ; la liste « Où suivre ce qui se discute » n’était contrôlée par aucun des deux tests.
- **Cause** : une fiche sans résultat effaçait la date de tout le registre ; le contrôle des adresses de l’application lisait une liste de fichiers écrite à la main.
- **Correction** : la date reste tant que neuf fiches sur dix ont un résultat (les nouvelles sont comptées à part) ; un filet cherche les liens dans tous les fichiers de l’application.
- **Leçon** : un contrôle « de tout » ne doit pas reposer sur une liste à tenir à la main.

## Outil de veille : un nom de domaine à vendre compté comme un site qui répond (14/12/2026)

- **Symptôme** : une fiche mise de côté annoncée « Le site répond de nouveau », alors que la page était un nom de domaine à vendre.
- **Cause** : le test ne regardait que la réponse du serveur.
- **Correction** : un titre de page « domaine à vendre ou parqué » vaut « le site n’existe plus ».
- **Encore à faire** : une page qui renvoie vers l’accueil du même site n’est pas signalée (vu sur deux pages d’offres).

## 14/12/2026 : prospection, une fiche à revoir restait comptée pour toujours

- **Symptôme** : le compteur de la prospection ne descendait pas, même après comparaison et mise à jour des fiches existantes.
- **Cause** : la liste « à revoir » n’avait aucune décision « traitée ».
- **Corrigé** : décision `revu` (la fiche revient seulement si la source dit autre chose). Test ajouté. Reste : aucun bouton à l’écran pour la donner soi-même.

## 14/12/2026 : repères des téléphones mal appliqués (outil de veille)

- **Symptôme** : une ligne du sas « Téléphones » notée « À regarder » restait « Jamais vérifiée » ; 42 structures aux numéros vérifiés restaient aussi « Jamais vérifiée ».
- **Cause** : la liste des fiches déjà regardées n’était lue que pour les structures et les employeurs ; au dépôt, aucun repère « vérifié » n’avait été posé.
- **Corrigé** : liste lue aussi pour les téléphones ; base « numero-recoupe » ajoutée et posée sur les 42 fiches. **Règle** : après un dépôt au sas, compter les trois cases à l’écran avant d’annoncer un résultat.

### « Mots de cette page » caché par la barre du bas dans Les aides (15/12/2026)
**Symptôme** : le bouton tout en bas passait sous « Retour / Accueil » (signalé par Denis). **Cause** : la zone est rangée dans le dernier bloc de la page seulement s'il fait partie d'une liste de conteneurs connus ; la page des aides n'y était pas, la zone restait directement dans la page, sans place réservée. **Corrigé** : `#app > .mots-page-zone { margin-bottom: 6rem; }` (css/style.css). **Règle** : tout élément ajouté en bas de page par un composant partagé doit réserver la place de la barre fixe, quelle que soit la racine du module.

## 16/12/2026 : « Ce qui revient dans mes cartes » recevait des cartes coupées

- **Symptôme** : au premier essai avec un profil bien rempli, la carte « Comment je veux travailler » s'arrêtait à « Quand… » : salaire minimum absent de la demande.
- **Cause** : plafonds de 900 signes par carte et 300 par texte, posés pour l'ancien envoi direct vers « Ma synthèse », gardés quand seul le papier a utilisé ces lignes.
- **Corrigé** : plus de coupe dans la demande (les champs sont déjà limités à la saisie). Test ajouté. **Règle** : avant de juger une réponse, lire le message réellement envoyé.

## 16/12/2026 : le papier « Ce qui revient » arrivait coupé dans « Mon plan » et « Ma synthèse »

- **Symptôme** : repéré à la lecture du code : chaque partie du papier était coupée à 900 signes vers « Mon plan » ; vers « Ma synthèse », au-delà de 2 500 signes, les parties de fin étaient retirées, « Ce qui revient » compris.
- **Cause** : plafonds posés quand le papier était court. La version 15 du prompt l'allonge.
- **Corrigé** : plus de coupe vers « Mon plan » ; 4 000 signes vers « Ma synthèse », et l'ouverture part la première, « Ce qui revient » reste. Tests ajoutés. **Règle** : après un prompt qui allonge une réponse, vérifier chaque endroit qui la reprend ensuite.

## 16/12/2026 : les notes de version des prompts partaient chez l'assistant

- **Symptôme** : la demande de « Ma synthèse » commençait par dix lignes « ### VERSION ... » (environ 3 200 signes), dont le récit d'essais passés.
- **Cause** : le fichier du prompt est envoyé tel quel ; seuls deux modules retiraient leurs notes.
- **Corrigé** : `sansNotesDeVersion` au chargement (js/app.js). **Règle** : les notes restent en tête de fichier, sous la forme « ### VERSION n » ; tout autre commentaire doit être vérifié dans la demande affichée.

## 16/12/2026 : « Qui fait quoi » montrait des employeurs fermés ou introuvables, et disait « téléphonez » sans numéro

- **Symptôme** : signalé par Denis (Bellac Automobiles, carte sur la commune seule). Test de dix petits employeurs : deux fermés, un introuvable, un remplacé par une autre entreprise sur la carte.
- **Cause** : voir leçon 9.296.
- **État** : **ouvert**, chantier `docs/CHANTIER_VERIFICATION_ADRESSES_ET_ACTIVITE_2026-12-16.md`.

## 16/12/2026 : au retour de la réponse du CV, chaque emploi apparaissait deux fois

- **Symptôme** : sur l'écran des choix, « Aide à domicile, ADMR, Périgueux » puis « Aide à domicile, ADMR ». Dès qu'un lieu était renseigné. Avec deux emplois au même intitulé, les missions de l'un pouvaient passer à l'autre.
- **Cause** : la demande écrit « (ADMR, Périgueux, 2019 à 2024) » ; l'assistant recopie « ADMR, Périgueux » ; la comparaison exigeait « ADMR ».
- **Corrigé** : `modules/cv-core/rattacherEmployeursIA.js` (à la lecture des deux parties) et repli sur l'intitulé limité au même employeur. **Règle** : ce qu'un assistant recopie du message n'est jamais comparé mot pour mot à la fiche.

## 16/12/2026 : la demande présentait les savoirs d'un métier comme ceux de la personne

- **Symptôme** : une jeune bachelière « connaissait » le merchandising des plantes et la gestion des inventaires, « appris » à son bac.
- **Cause** : la ligne « Savoirs » mêlait les siens et ceux de la fiche du métier visé.
- **Corrigé** : deux lignes distinctes dans le message (`savoirsDeLaPersonne`, js/app.js) et une règle dans `prompts/cv.md`. La liste affichée sur le CV ne change pas (décision du 29/09).

## 16/12/2026 : sur le CV, durée fausse et doublons non signalés quand la personne a choisi ses missions

- **Symptôme** : accroche annonçant « six ans » pour une expérience de 2019 à 2024 ; sur une fiche chargée, deux lignes de même sens non signalées, ligne de plus de 140 signes sans version courte, compétences proposées qui répétaient des lignes choisies.
- **Cause** : consignes présentes mais trop générales, noyées dans une demande de 55 000 signes.
- **Correction** : calcul de durée précisé dans `prompts/cv.md` ; trois vérifications avant réponse dans `prompts/cv-choix-personne.md`.
- **État** : corrigé et vérifié sur ChatGPT.

## 16/12/2026 : lecture d'un ancien CV (affirmations non vérifiées, fautes recopiées, diplôme en double)

- **Symptôme** : ce qu'une ancienne lettre de motivation affirmait sans preuve (logiciel, encadrement) était rangé dans les informations de la personne ; fautes, prénom en minuscules et « je faisait » recopiés ; certification « SST (Croix-Rouge, , 2022) » ; « CAP - CAP cuisine » sur le CV ; 40 savoir-faire recopiant les missions d'un CV long.
- **Cause** : le préambule envoyait ces affirmations dans `informationsNonClassees` ; la consigne de lecture interdisait toute correction, contre la consigne 362 ; le libellé de diplôme ne retirait le niveau que s'il était identique à l'intitulé.
- **Correction** : `prompts/extraction-cv.md`, `prompts/extraction-cv-preambule.md`, `libelleFormation` (`js/app.js`) et `_pdfTexteDiplome`.
- **État** : corrigé et vérifié sur ChatGPT (cinq messages).

## 16/12/2026 : « Reformuler mon CV » (geste inventé, « mon père malade », « Aujourd'hui » sans date)

- **Symptôme** : « Préparer et donner les médicaments à mon père » pour une ligne « medicaments » ; bénévolat sans date affiché « (Aujourd'hui) » ; année seule affichée « 2021 - 2021 ».
- **Cause** : consigne muette sur la première personne et sur les gestes non écrits ; texte final qui écrivait « Aujourd'hui » dès que la date de fin manquait.
- **Correction** : `prompts/reformuler-cv.md`, `_reformulerCvTexteFinalProposition` (`data/metiers.js`) et son test.
- **État** : corrigé et vérifié sur ChatGPT (trois profils).

## 16/12/2026 : « Les mots de votre CV » (fausse alerte de liste cachée, mot absent annoncé présent)

- **Symptôme** : « Préparateur de commandes - LogiSud, 2019-2024 » signalé comme passage suspect ; « cariste » annoncé « déjà exprimé » pour un CV qui disait « chariot élévateur ».
- **Cause** : le seuil large du repérage local, prévu pour un passage isolé par un grand écart d'espaces, s'appliquait à toutes les lignes ; la liste « déjà exprimé » n'était pas vérifiée contre le CV.
- **Correction** : `modules/ats/detectionTexteCache.js`, `modules/ats/resultatParser.js`, `prompts/ats.md` et leurs tests.
- **État** : corrigé et vérifié (trois profils sur ChatGPT, lecture dans le navigateur).

## 16/12/2026 : lettre avec l'assistant (message par mail coupé, réponse dite périmée à tort)

- **Symptôme** : « Message par mail » = les 900 premiers signes de la lettre, « … » en fin, annoncé « jamais une coupure » ; juste après l'import, « Cette réponse date d'avant votre dernière modification » ; fichier Word nommé « lettre.docx ».
- **Cause** : cette lettre n'a pas de version courte dans la réponse, l'application coupait le texte ; la civilité choisie sur l'écran des coordonnées changeait l'empreinte de la demande.
- **Correction** : `messageCourtDepuisLettre` (`modules/cv-editor/formatsLettreEntretien.js`), `_retourSansCivilite` (`data/metiers.js`, lettre et entretien), libellé et nom du Word.
- **État** : corrigé et vérifié dans le navigateur avec une lettre réelle obtenue sur ChatGPT.

## 16/12/2026 : nom accentué non repéré à la relecture du CV

- **Symptôme** : « Karim Bensaïd » avec « karim.bensaid@… » : le nom n'était pas proposé au masquage et partait vers l'assistant.
- **Cause** : comparaison lettre à lettre entre le courriel (sans accents) et le texte (accentué), avec `\b` qui ignore les lettres accentuées.
- **Correction** : `detecterCoordonneesSensibles` (`data/metiers.js`) accepte les accents ; deux tests.
- **Non traité, choix existant** : la rue (« 12 rue des Tilleuls ») n'est pas repérée (décision du 17/09/2026, tenue par un test) ; l'écran le dit.

## 16/12/2026 : fenêtre de collage, deux titres identiques l’un sous l’autre

- **Symptôme** (signalé par Denis) : « Importer la réponse » puis « Collez la réponse de l’assistant », avec la même icône (lettre rapide, Candidature express, Découvrir, Un CV plusieurs métiers).
- **Cause** : la fenêtre commune de collage porte son titre, et ces écrans en mettent déjà un au-dessus.
- **Correction** : `css/style.css`, titre de la fenêtre masqué pour `#fcRacineActionIA`, `#fcRacineCma`, `#fcRacineDecouverte` (déjà fait pour deux autres). Tout nouvel écran qui titre la fenêtre doit s’ajouter à cette règle.

## 16/12/2026 : lettre rapide, une mission de l’annonce écrite comme déjà faite

- **Symptôme** : « la préparation à la voix [...] fait partie du travail que j’ai déjà réalisé », alors que seule l’offre la mentionne ; une version ouverte par « Monsieur, Madame ».
- **Correction** : `prompts/lettre.md` (l’annonce n’est pas le vécu, ordre de l’appel, profil court, plus de récitation de l’offre). Essayé cinq fois sur ChatGPT sans compte.

## 18/12/2026 : nouveau CV après « Réinitialiser », propositions de l'ancien CV encore affichées

- **Symptôme** : après une réinitialisation, « Créer un nouveau CV » avec l'assistant montrait déjà « Ce que l'assistant a préparé » (titre, accroche, points forts) de l'ancien CV, sans demander de réponse à l'assistant.
- **Cause** : `recommencer()` (`js/app.js`) ne vidait pas `_relectureIAValideeParType` ni `_brouillonRelectureIACV`.
- **Correction** : les deux variables sont remises à zéro dans `recommencer()`. Vérifié dans le navigateur.

## 18/12/2026 : entretien, qualités transmises sans que la personne les ait choisies

- **Symptôme** : le message de « M'entraîner à l'entretien » contenait « Savoir-être : Motivation, Apprentissage » pour un CV déposé tel quel.
- **Cause** : filet de secours interne (`deduireCompetences`), conçu pour un parcours sans compétences, repris par le profil transmis.
- **Correction** : avec un CV déposé tel quel, ce filet n'est plus transmis (`js/app.js`, section « Compétences et atouts »).

## 19/12/2026 : recherche de l'accueil et « Créer un nouveau CV »

- **Sigles** : « RSA » sortait des modules sans rapport (les trois lettres étaient trouvées au milieu de « conversation »). À 3 lettres ou moins, la saisie doit commencer un mot (`contientRechercheERIP`, `data/baseConnaissancesERIP.js`).
- **Nom du métier** : la page « Missions et compétences » affichait le nom de la fiche, pas celui cliqué. Le nom cliqué est retenu (`etat.panneau[id].noms`).
- **Missions** : trois conseils différents (« 5 à 8 », « 4 à 6 », 3 affichées). Une seule phrase (`MC_CONSIGNE_MISSIONS`).

## 19/12/2026 : compétence retirée sur « Votre profil » encore présente dans le CV (corrigé)

- **Symptôme** : la personne retire une compétence (croix) ; elle disparaît du message à l'assistant mais reste dans les données du CV, alors que le bouton « Remettre cette compétence dans votre CV » laisse penser qu'elle en était sortie.
- **Cause** : `extraireDonneesCV()` (`modules/cv-core/extraireDonneesCV.js`) ne lit pas `dossier.competencesProfilRetirees`.
- **Correction** : `cvSansCompetencesRetirees()` appliquée aux données du CV et aux compétences proposées d'après le métier ou le secteur (`cvPdfDonnees.js`), pour qu'elles ne reviennent pas. Vérifié dans le navigateur sur les trois formats.

## 19/12/2026 : « 7 intitulés rapprochés » alors qu'ils sont identiques (Reformuler mon CV)

Cause : l'assistant recopie l'intitulé d'origine à l'identique et toute valeur présente comptait comme un changement. Corrigé : `_reformulerCvIntituleChange` (data/metiers.js), test ajouté.

## 19/12/2026 : en Mini CV (A5), le Word de secours ne fabriquait rien

Symptôme : si la fabrication principale du Word échouait en Mini CV, le secours s’arrêtait sur « Modele non couvert ». Cause : les modèles « portrait » et « paysage » n’étaient pas renvoyés vers le moteur qui les dessine (`genererBlobDocumentActif`, js/app.js). Corrigé ; vérifié dans le navigateur en forçant l’échec.

## 19/12/2026 : le même changement écrit dans deux trimestres de « Droits et règles »

Symptôme : la fin de l’aide au permis de France Travail et le plafond du chômage après une rupture conventionnelle apparaissaient deux fois. Cause : le remplacement d’une carte ne compare que le même trimestre et le même titre ; une collecte ultérieure avec un autre titre ajoutait une seconde carte. Corrigé : une carte de chaque paire retirée. Règle : avant d’ajouter une carte, chercher le sujet dans **tous** les trimestres.


## 20/12/2026 : deux Mini CV par feuille différents l'un de l'autre, à l'écran et dans Word

Symptômes : côte à côte, celui de gauche écrit bien plus petit (modèles Épuré, Ovales) ; dans Word, colonne de couleur et nom invisibles (Colonne), second exemplaire remonté sur le premier (Rectangles couché), ronds à cheval sur la ligne de coupe (Ovales), petit carré blanc des ciseaux, fond gris perdu à un par feuille (Cartes).
Causes : la ligne côte à côte donnait à chacun la hauteur du voisin pendant l'ajustement du texte ; l'export Word prenait la mini page pour un bloc ordinaire (fond posé par-dessus les formes, formes non coupées au bord, rangée sans hauteur, faux élément des ciseaux exporté).
Corrigé : `align-items: flex-start` (cvPdfTemplateA5.js) et règles propres à la mini page (wordExtracteur.js). Vérifié sur les 17 modèles, debout et couché, un et deux par feuille, avec et sans photo, fichiers ouverts dans Word et regardés.

## 21/12/2026 : modèle à colonne colorée, texte écrit deux fois dans le PDF

Symptôme : sur « Colonne » (Créatif), le titre et la phrase d’accroche réapparaissaient plus bas dans le PDF, pas à l’écran.
Cause : la copie qui sert au texte à deux tons était forcée en « display: block » à l’impression, alors que l’en-tête est rangé en colonnes.
Corrigé : règle retirée (cvPdfTemplateMaquette.js, deux endroits) ; test de garde dans tests/texteHors.test.js. Règle : tout changement d’en-tête se contrôle aussi sur le PDF, pas seulement à l’écran.

## 21/12/2026 : Word du CV « Complet » réduit à la première page

Symptôme : le fichier Word ne contenait que les premières expériences (jamais mis en ligne).
Cause : le découpage en pages ajouté la veille crée plusieurs feuilles, et l'export Word ne lisait que la première.
Corrigé : une page Word par feuille (wordExtracteur.js, wordPaquet.js) ; contrôlé sur les 40 modèles, fichiers ouverts dans Word.

## 21/12/2026 : Word différent de l'aperçu sur trois modèles (défauts plus anciens)

Symptômes : modèle « Colonne » (Créatif), métier coupé (« POLYVALEN / T ») ; « Frise » (Sobre), grand blanc sous l'en-tête ; « Photo et frise », points de frise posés sur les formations.
Causes : la largeur de colonne (curseur) n'était pas mémorisée, le Word et un aperçu rouvert repartaient de 35 % ; l'en-tête placé à la page restait dans une case de tableau et sa place comptait deux fois ; le Word dessinait un point que la page cache.
Corrigé : largeur mémorisée (cvPdfPanneauReglages.js) ; en-tête sorti du tableau et points cachés ignorés (wordExtracteur.js).

## 21/12/2026 : CV « Complet » incomplet

Symptômes : 10 compétences affichées sur 24 ; missions des formations et certifications absentes ; avec beaucoup de compétences, le bas de la colonne étroite coupé (jamais mis en ligne).
Cause : limite héritée de l’ancien « CV Intégral » sur 2 pages ; option pensée pour le CV d’une page ; seule la partie large était découpée en pages.
Corrigé : plus de limite (composeurComposition.js), missions montrées par défaut (cvPdfPanneauReglages.js), trop-plein de la colonne reporté dans la partie large (cvPdfCompletPages.js). Règle : un CV « complet » se contrôle avec un dossier très rempli, tout élément saisi recherché sur la page.

## 22/12/2026 : Mini CV, expériences et formations disparues après un modèle Créatif

Symptômes : après avoir choisi un modèle Créatif (« Colonne à vague ») en A4, puis le Mini CV, les modèles A5 à une seule zone (Cartes, Épuré, Rectangles...) n'affichaient plus ni les expériences ni les formations.
Cause : l'ordre des rubriques gardé du modèle A4 range expériences et formations dans la zone « droite » ; un modèle A5 à une seule zone n'a pas de zone « droite », elles n'étaient donc posées nulle part.
Corrigé : pour un modèle à une seule zone, l'ordre de « droite » est ajouté à « gauche » (_pdfA5OrdreZones, cvPdfModelesA5.js), test dans modelesMiniCv.test.js. Règle : un réglage gardé d'un modèle à l'autre se contrôle sur un modèle à une zone ET sur un modèle à deux zones.

## 22/12/2026 : modèles PDF seulement, coordonnées absentes, adresse coupée et page blanche

Symptômes : en A5, l'Affiche n'avait ni téléphone ni courriel ; en A5 debout, l'adresse courriel du Journal était coupée en deux ; en A4 une page, Bento et Plan de métro imprimaient une 2e page blanche.
Causes : coordonnées oubliées dans l'en-tête sur mesure de l'Affiche A5 ; colonne trop étroite ; marge du haut de l'en-tête qui sortait de la page (fusion des marges) et la poussait de 26 et 34 px.
Corrigé : cvPdfModelesA5.js et cvPdfCompletModeles.js. Trouvé par la vérification de lecture des PDF (scripts/rendu/verifierLecturePdf.js). Règle : tout en-tête dessiné sur mesure se contrôle sur le texte extrait du PDF (coordonnées présentes) et sur le nombre de pages imprimées.

## 24/12/2026 : Mini CV « Classique », texte noir illisible sur une colonne foncée

Symptômes : après un modèle A4, le Mini CV « Classique » montrait une colonne bleu nuit avec un texte presque noir (vu pendant la préparation d'une maquette, pas à chaque fois).
Cause : le réglage « texte noir » gardé d'un modèle A4 à colonne claire s'appliquait à la couleur foncée du Mini CV.
Corrigé : `cvPdfTemplateA5.js` ne garde le noir que s'il se lit sur la couleur (contraste d'au moins 4,5), sinon le texte est blanc.

## 24/12/2026 : CV « Billet de voyage », une page blanche en plus dans le PDF

Symptômes : en « une page », le PDF du Billet de voyage comptait une deuxième page vide, et le billet touchait le haut de la feuille.
Cause : la marge du haut du billet sortait de la page (fusion des marges) et la poussait.
Corrigé : `display: flow-root` sur la page de ce modèle (cvPdfCompletModelesIdees.js). Même piège que le 22/12 (Bento, Plan de métro) : un en-tête avec une marge haute se contrôle sur le nombre de pages du PDF.

## 24/12/2026 : Mini CV, une deuxième page dans le PDF pour moins d'un pixel

Symptômes : certains Mini CV bien remplis donnaient un PDF de deux pages, alors que la feuille paraissait entière à l'écran.
Cause : l'ajustement du texte tolérait un dépassement d'un pixel ; à l'impression, moins d'un pixel suffit à passer à la page suivante.
Corrigé : `_pdfA5AjusterALaPage` mesure la hauteur au dixième de pixel (tolérance 0,25). Règle : un ajustement à la feuille se contrôle sur le nombre de pages du PDF, pas seulement à l'écran.

## 24/12/2026 : Analyser ma candidature, consignes affichées à la place du CV, et « Organiser mon CV » sans fin

Symptômes : avec un CV créé dans l'application, le texte « à relire » montrait des consignes de rédaction (accord au féminin, liste des secteurs) et le bilan les analysait avec le CV. Après « Organiser mon CV », le même bouton revenait (personne passée par « J'ai déjà un CV », ou CV sans expérience).
Cause : les outils d'analyse lisaient `texteProfilEffectif('cv')`, prévu pour fabriquer un CV ; la condition « CV rangé » exigeait une expérience et un mode autre que « prêt ».
Corrigé : `texteCvDuDossier()` (parcours seul, avec le titre) pour le Bilan, la Cohérence et la version rapide ; le rangement validé marque `dossier.cvOrganise`. Règle : un texte montré ou analysé comme « votre CV » ne contient aucune consigne.

## 24/12/2026 : Comparer mes pistes, « 1 an » placé comme 1 mois

Cause : quand la réponse ne précise pas l'unité, seule celle de la ligne était contrôlée. Corrigé : l'unité de l'échelle fait foi (`comparerUniteIncoherente`). Au passage : question sur un « écart » quand les valeurs sont égales, et le mot « prompt » (avec des messages sans accents) affiché à l'écran.

## 24/12/2026 : « Qui fait quoi » bloqué sur « Chargement... », et « Regard Extérieur » absent après « Je commence »

« Qui fait quoi » : ouvert pendant le préchargement fait par l'accueil, la page n'était jamais redessinée (`_mtCharger` ignorait le deuxième demandeur). Corrigé : tous les demandeurs attendent dans une liste. Mes Repères : le bouton du Regard extérieur n'était posé qu'à un changement de page ; il l'est maintenant aussi à l'affichage de l'écran. Règle : une fonction « déjà en cours » garde la demande, elle ne l'abandonne jamais.

## 24/12/2026 : lettre, noms des modèles illisibles en mode sombre

Les cartes de modèle sont des boutons sans couleur de texte : le navigateur écrivait les noms en noir sur fond foncé. Corrigé dans `htmlGabaritCouleurLettre` (couleur du thème). Règle : un `<button>` à fond de thème écrit en `style` précise toujours sa couleur de texte.

## 24/12/2026 : « Mise en page », page figée plusieurs secondes sans rien dire

Le calcul du CV complet bloque la page 3 à 8 secondes : la personne pouvait croire le clic perdu. Corrigé : message d’attente affiché avant le calcul, double clic ignoré (`_mepLancerMiseEnPageAnnoncee`). Le calcul lui-même reste aussi long.

## 24/12/2026 : en-tête écrit deux fois dans le PDF

Sur onze modèles à bandeau de couleur, la copie du texte posée par-dessus la forme était imprimée en entier : nom et courriel lus deux fois par un logiciel. Corrigé dans `cvPdfTexteHors.js` : la copie cache le texte entièrement dans la forme. Règle : tout calque qui recopie du texte se vérifie avec `pdftotext`, pas seulement à l’œil.

## 24/12/2026 : CV en photo, métier sur un bandeau devenu illisible

La lecture de contrôle passe en noir et blanc : le texte blanc sur couleur restait blanc sur noir, et le métier posé à côté des coordonnées était mélangé à elles. Corrigé : zones foncées inversées, lecture « en une seule colonne ».

## 24/12/2026 : couleurs appelées sous un nom qui n’existe pas

Dans « Un CV, plusieurs métiers », la présentation de lettre choisie n’avait aucun contour (`--primary`), et le fond des cartes retombait sur le gris du navigateur (`--bg-surface`), illisible en mode sombre. Même erreur, sans gravité, sur deux cases à cocher, un survol et les contours de « Mes Repères ». Corrigé. Règle : avant d’écrire `var(--nom)`, vérifier que le nom est défini dans `css/style.css`.

## 24/12/2026 : fiche « Conducteur de train », mots répétés dans la première mission
- Symptôme : « selon les horaires et les règles de sécurité établies et les horaires ».
- Cause : faute dans le texte officiel du ROME, reprise telle quelle par le générateur des fiches.
- Correction : à faire dans le générateur avec le chantier « Au quotidien » (les fichiers générés ne se corrigent pas à la main). Pas encore corrigé dans l’application.

## 24/12/2026 : « Comment y accéder » réduit à sa dernière phrase sur 717 fiches métiers
- Symptôme : Conducteur de train n’affichait que « être véhiculé, permis B », sans la formation obligatoire ni la licence. Vu en préparant la maquette « Au quotidien » (Denis : « il faut développer davantage »).
- Cause : `scripts/importRome/lireRome.js` écrasait chaque phrase officielle par la suivante. Aucun contrôle ne comparait la fiche au texte source.
- Correction : toutes les phrases gardées ; `scripts/importRome/completerAccesFiches.js` complète les fiches déjà produites (717), seul le champ « a » change. 10 majuscules sans accent corrigées.
- Reste à voir : les niveaux d’accès (`niveauxAcces.js`) et les empreintes de veille lisent toujours la seule dernière phrase ; les passer au texte complet changerait des niveaux (135 métiers sans niveau aujourd’hui) : à faire avec relecture.

## 24/12/2026 : après un modèle « PDF seulement », tous les suivants restaient resserrés

Symptôme : après un tirage du dé (ou un choix) tombé sur l’Arbre ou un autre modèle « PDF seulement », les CV suivants gardaient le texte à 82 %, les marges serrées et les missions à la suite, avec le bas de page vide (jusqu’à 18 tirages sur 24). Cause : le resserrage qui fait tenir ce modèle sur une page n’était jamais rendu. Corrigé : ce qui est pris est noté, puis rendu en le quittant. Limite restante : si la page est rechargée pendant qu’un tel modèle est affiché, le resserrage reste. Règle : un ajustement automatique fait pour un modèle ne doit jamais lui survivre.

## 24/12/2026 : le bouton des Nouveautés, sorti seul, recouvre « Retour à la recherche » du Lexique
- Symptôme : sur une fiche du Lexique, tant que des nouveautés ne sont pas lues, le bouton porte-voix cache le début de « Retour à la recherche » (ordinateur en fenêtre moyenne et téléphone).
- Cause : un bouton rangé qui a quelque chose à dire sort par-dessus la page (`br-sorti`, chantier du 20/12/2026, qui ne déplace pas la page), à l’endroit où la fiche place son retour.
- Correction (décision de Denis, 24/12/2026) : ce qui est à sa place passe en dessous. Règle unique dans `css/style.css` : « Retour » du Lexique, fil de parcours d’une fiche métier et bandeau « Votre département » de « Qui fait quoi ». Toutes les pages et une partie des écrans intérieurs passés en revue à 375 px ; un nouvel endroit s’ajoute à la même règle.

## 24/12/2026 : « COMPORTEMENTALES » coupé en deux dans « Éditorial large »

Symptôme : sur un CV court (texte au plus grand), l’intitulé de la colonne étroite passait à la ligne au milieu du mot. Corrigé : la taille de ces intitulés est plafonnée. Les 48 modèles vérifiés : plus aucun mot coupé.

## 25/12/2026 : « Dégradé » actif mais sans effet sur un modèle sans colonne ni bandeau (corrigé)
- Symptôme : dans la carte d’ambiance, le bouton « Dégradé » se cliquait et rien ne changeait.
- Cause : la règle « rien à dégrader = grisé » n’existait que pour le bouton du mode simple.
- Correction : même règle dans la carte d’ambiance, avec la raison écrite.

## 25/12/2026 : « Adresse, jamais repérée automatiquement » alors qu’elle l’est (corrigé)
- Symptôme : au dépôt d’un CV, la rue était déjà remplie sous la mention « jamais repérée automatiquement ».
- Cause : la détection de la rue a été ajoutée le 19/12 (consigne 1001) sans relire la phrase de l’écran.
- Correction : « repérée dans votre CV, à vérifier » ou « à compléter » selon le cas, et « Remplace ce qui est enregistré » comme pour les autres champs.

## 25/12/2026 : le remplissage d’un CV court écrasait les espaces réglés à la main (corrigé avant mise en ligne)
- Symptôme : « Réduire les espaces » ou le curseur d’espace d’une rubrique ne se voyaient plus sur un CV court.
- Cause : le remplissage réécrivait ces espaces après le réglage.
- Correction : « Réduire les espaces » désactive le remplissage ; un espace déjà posé sur une rubrique ou une ligne est gardé.

## 25/12/2026 : un savoir-faire écrit par la personne était retiré de son CV
- Symptôme : après avoir collé la réponse, « Retiré : Encaissement. Le métier le demande souvent, mais vous ne l’avez pas indiqué », alors que les missions disaient « Encaisser les achats ».
- Cause : le filtre contre les ajouts de l’assistant comparait les mots à la lettre près (« encaisser » et « encaissement » différaient), et lisait « nencaisser » au début d’une ligne de mission (retour à la ligne du texte préparé pour la comparaison).
- Correction : le verbe et le nom sont rapprochés, et les retours à la ligne sont lus comme des espaces (`modules/cv-core/filetInventions.js`, deux contrôles ajoutés).

## 25/12/2026 : un métier exercé écrit au féminin n’était pas reconnu, « Maçon » était lu « Maçon du paysage »
- Symptôme : sur un CV avec « Hôtesse de caisse », « Assistante maternelle » ou « Employée libre-service », aucun métier proposé ne tenait compte de cette expérience ; un maçon était rapproché du paysage.
- Cause : la lecture de l’expérience ne connaissait que le masculin, et prenait le nom de fiche le plus long parmi ceux qui contenaient le poste, avant le nom exact. La mise au masculin coupait aussi des mots (« caisse » devenait « caiss »).
- Correction : nom exact d’abord (au féminin aussi), puis liste officielle des intitulés, puis mots entiers ; un intitulé trop large ne désigne rien (`data/metiers.js`, `_ficheDuPoste`, essai dans `tests/pertinenceMetiers.test.js`).
- Leçon : un essai sur des métiers doit comporter des intitulés écrits au féminin.

## 25/12/2026 : des expériences saisies à la main étaient ignorées, une liste tirée au sort s’affichait
- Symptôme : sans choix coché et sans CV déposé, « Votre profil » montrait des métiers « débutants » au hasard, quelles que soient les expériences et les compétences saisies.
- Cause : « rien n’a été choisi » ne regardait ni les expériences ni les compétences de CV (`rienEteChoisi`).
- Correction : « Votre profil » vérifie aussi ces deux listes (`js/app.js`, `_cmRienDuTout`).
- Leçon : un essai de propositions saisit un profil comme le ferait la personne, pas en appelant le seul moteur.

## 25/12/2026 : « Agent d’entretien » montrait le métier de nettoyage industriel

- **Symptôme** : sur la fiche « Agent d’entretien » (bureaux, domicile), la description, les tâches et les offres étaient celles du nettoyage en usine.
- **Cause** : la fiche écrite à la main portait le code K2204 (nettoyage industriel) au lieu de K2205 (propreté de locaux).
- **Correction** : code K2205 ; l’ancienne fiche « Agent de propreté de locaux » est fondue dans « Agent d’entretien » (son ancien nom la retrouve) ; le nettoyage industriel a sa fiche.
- **Règle** : quand une fiche à la main reçoit un code, relire la description officielle de ce code avant de s’y fier.

## 25/12/2026 : une carte « Confirmé » à venir annonçait un texte officiel pas encore paru

- **Symptôme** : sous « Lire plus d’informations », une carte dont le texte est publié affichait « Il peut changer quand le texte officiel paraîtra ».
- **Cause** : un seul bandeau pour toutes les règles à venir, sans regarder le statut de la carte.
- **Correction** : pour le statut « Confirmé », le bandeau dit que le texte officiel est paru (`modules/comprendre-le-cadre/index.js`, test ajouté).
- **Règle** : relire à l’écran le détail déplié d’une carte, pas seulement son résumé.

## 25/12/2026 : le haut-parleur restait caché derrière la flèche alors qu’il y avait des nouveautés

- **Symptôme** : après un rafraîchissement forcé, le chiffre 2 sur la flèche de gauche et pas de haut-parleur.
- **Cause** : un ancien clic sur la flèche (ouvrir puis refermer) était gardé pour tout l’onglet et bloquait la sortie du haut-parleur.
- **Correction** : seul un rangement fait avec des nouveautés à lire le garde derrière la flèche, et seulement jusqu’au prochain rafraîchissement (`modules/boutons-repliables/`, essais ajoutés).

## 25/12/2026 : la carte de la présidentielle avancée disait « le texte officiel est paru »

- **Symptôme** : carte marquée « Confirmé » avec le bandeau « Le texte officiel est paru », alors que le décret qui fixe les dates n’est pas encore au Journal officiel.
- **Cause** : statut « confirmé » posé sur une annonce de l’Élysée, puis bandeau des cartes confirmées changé le même jour sans relire les cartes qui portent ce statut.
- **Correction** : ligne « Statut » retirée de la carte (le bandeau redit « annoncé ») ; la tâche du 01/02/2027 rappelle de la remettre à la parution du décret.
- **Règle** : « Confirmé » seulement quand le texte est paru ; après un changement de bandeau, relire toutes les cartes du statut concerné.

## 25/12/2026 : des fiches écrites à la main affichaient le contenu d’un autre métier (consigne 1090)

- **Symptôme** : « Animateur » décrivait les ateliers artistiques, « Conseiller de vente » la vente de vêtements, « Agent de tri » le préparateur de commandes ; des noms à deux moitiés (« / Aide de cuisine », « / Ripeur ») couvraient deux métiers.
- **Cause** : un nom général choisi à la main, rattaché à la fiche officielle la plus proche, dont le contenu est plus étroit que le nom.
- **Correction** : rattachements refaits, noms raccourcis, anciens noms reconnus (`_ANCIENS_NOMS_FICHES`), phrase sur la fiche quand on y entre par un autre nom.
- **Règle** : avant de nommer une fiche, lire le libellé officiel du code ; s’il est plus étroit que le nom, renommer ou laisser la fiche sans code.

## « Mon projet » : des métiers annoncés « du même domaine » sans l’être (corrigé le 25/12/2026)

La seconde liste était simplement la suite du classement, sans filtre de domaine ; son titre, son bouton, son explication et la phrase d’introduction disaient le contraire. Les quatre textes sont remis d’accord avec le calcul.

## « Mon projet » : métiers sans rapport et compétences ignorées (corrigé le 25/12/2026)

- **Symptôme** : perceur corporel pour une aide à domicile, skipper pour un cariste, officier de port avec seulement des qualités ; « Encaissement » et « Mise en rayon » sans effet.
- **Cause** : tout score positif suffisait, même sur un mot très répandu ; les compétences rangées en « Savoirs » n’entraient dans aucune liste du profil.
- **Correction** : `metiersProposes` (data/metiers.js) et ajout des connaissances écrites dans `construireProfil`. Mesure : `node scripts/auditSuggestions/monProjet.js`.
- **Règle** : après tout réglage du classement, mesurer aussi que le métier de départ reste proposé, pas seulement que les intrus disparaissent.

## Intitulés et mots de tous les jours non compris (corrigé le 25/12/2026)

- **Symptôme** : « Mécanicien » compris comme mécanicien avion, « Vendeuse en boulangerie » comme boulanger ; 24 phrases de CV courantes sur 35 sans aucun métier.
- **Cause** : les intitulés inconnus étaient rapprochés par ressemblance de nom ; la table des mots de CV ne couvrait que des formulations professionnelles.
- **Correction** : table `INTITULES_COURANTS` (data/metiers.js, lue aussi par la recherche), mots ajoutés à data/motsTaches.js. Liste à relire : docs/LISTE_MOTS_COURANTS_2026-12-25.md.
- **Règle** : un intitulé qui peut désigner plusieurs métiers ouvre leurs domaines, sans en présenter un comme exercé.
- **Suite (25/12/2026, avant mise en ligne)** : « Repasser le linge » proposait « Préparateur en tôlerie automobile » (tâche « finitions » commune à toute la fabrication). Les mots de couture et de repassage ne valent plus que pour les métiers du textile et du linge (`MOTS_TACHES_RESERVES`). Règle : un mot relié à une tâche très partagée se réserve à ses domaines.

## « Mon projet » : un métier exercé sans compétence cochée donnait des métiers au hasard (corrigé le 26/12/2026)

- **Symptôme** : avec des expériences « Cariste » et aucune compétence, la liste proposait des métiers pour débutants tirés au sort (« Vendeur en alimentation », « Plongeur »).
- **Cause** : la règle « même domaine qu’un métier exercé » n’était appliquée qu’aux métiers ayant déjà des points communs (score non nul).
- **Correction** : les métiers du même domaine sont ajoutés après les métiers à points communs, sans niveau hors de portée (`_voisinsDuDomaine`, data/metiers.js).
- **Règle** : essayer une règle de proposition sur un profil réduit à un seul de ses critères.
- **Suite (26/12/2026)** : un intitulé large (« Vendeur ») ouvrait des domaines entiers (boulanger, coiffeur). Le domaine entier ne vaut plus que pour un métier précis.

## « Votre profil » : après un tri, la croix pouvait retirer un autre métier (corrigé le 26/12/2026)

- **Symptôme** : avec des réponses aux situations concrètes et sans niveau indiqué, la croix d'une carte écartait le métier situé à la même place avant le tri. Jamais mis en ligne.
- **Correction** : la carte porte la place du métier dans la liste d'origine (`_cmGroupeHTML`, js/app.js).

## Métiers décrits avec « préparer des commandes », « livrer », « entrepôt » à tort (corrigé le 26/12/2026)

- **Symptôme** : « Conseiller funéraire », « Galeriste », « Chanteur » ou « Maraîcher » portaient ces étiquettes et sortaient pour elles.
- **Cause** : le générateur traduisait la rubrique officielle 3I1, « Gérer la logistique » (organiser un évènement, un transport), par la préparation de commandes et la livraison.
- **Correction** : la rubrique ne compte que dans le secteur « Transport et logistique », avec quatre exceptions (`OBJECTIFS_LIMITES_AU_SECTEUR`, scripts/importRome/tablesRome.js). Seules les lignes changées ont été reportées dans data/metiersRome.js : une nouvelle génération complète efface des retouches faites après coup.
- **Règle** : quand un métier surprend, lire ses étiquettes avant de régler le calcul ; une traduction de rubrique se vérifie sur son nom officiel.

## « Pourquoi ce métier » disait « ouvert aux débutants » sur un métier ajouté (26/12/2026)

- **Symptôme** : sur un métier ajouté par « Ça me parle », le volet annonçait que ce qui était indiqué ne permettait pas de choisir et que le métier était ouvert aux débutants.
- **Cause** : la carte était dessinée sans note ; le volet prend alors le texte des listes pour débutants.
- **Correction** : les métiers ajoutés reçoivent leur note (`_cmScoreAjoute`, js/app.js). Jamais en ligne.
- **Règle** : quand une carte est réutilisée pour une nouvelle liste, ouvrir chacun de ses boutons sur cette liste.

## « Mise en page » lente, CV qui blanchit, recherche muette sur une faute (26/12/2026)

- **Symptôme** : 8 s d’attente sur ordinateur et plus de 15 s sur téléphone simulé après « Mise en page » ; CV blanc un instant (couleur, format, « Annuler ») ; « Aucun résultat » pour « boulanjer ».
- **Cause** : le contrôle des couleurs de secours, le texte à deux tons et les propositions étaient refaits à chaque essai de taille, avant l’affichage ; la copie d’attente ne visait que le format A4 ; la recherche ne corrigeait aucun mot.
- **Correction** : ces étapes attendent la fin du calcul (`_pdfPendantUnCalcul`), les propositions viennent après l’affichage, les noms de métiers sont indexés ; résultat comparé sur les 62 modèles, identique. Recherche : `corrigerMotsERIP`.
- **Règle** : un calcul qui essaie dix tailles ne doit refaire à chaque essai que ce qui change une hauteur ; mesurer sur un téléphone ralenti, pas seulement sur l’ordinateur.

## Reprendre mon CV : compétences perdues, « [object Object] », « en cours » absent (26/12/2026)

- **Symptôme** : au rejeu de la voie 1 avec ChatGPT, « Mise en rayon » et « Encaissement » absents du CV ; « [object Object] » dans le texte copié ; « 2021 » seul dans le Word ; « niveau un peu » ; « 2 missions par emploi » annoncé pour 3 affichées.
- **Cause** : les éléments écrits mais rangés « Savoirs » n'étaient repris ni par les savoir-faire ni par les savoirs ; les engagements sont des objets ; les exports joignaient les dates sans règle ; la phrase comptait toutes les expériences.
- **Correction** : `savoirsDeLaPersonne`, `_dnTexteJointEngagements`, `_dnPeriode`, `niveauLangueImporte`, ordre des compétences donné par l'assistant (`_composeurOrdonnerParAssistant`).
- **Règle** : un parcours se juge sur le CV produit ET sur ses exports, avec une vraie réponse ; les réponses simulées n'avaient ni engagement ni connaissance écrite.

## Reprendre mon CV, voie « reformuler » : « Été 2017 » devenait « Été » (26/12/2026)

- **Symptôme** : au rejeu avec ChatGPT, la cueillette d'été 2017 s'affichait « Été » et passait avant l'emploi actuel ; « (Été 2017 - Été 2017) » et « (aujourd'hui) » sans date sur l'écran des deux versions.
- **Cause** : les dates de la réponse n'étaient pas ramenées au format du dossier sur cette voie.
- **Correction** : `_reformulerCvDate` (data/metiers.js) et affichage des dates de l'écran des versions.

## CV avec l'assistant : des emplois disparaissaient (26/12/2026)

- **Symptôme** : sur trois emplois, un seul sur le CV (plongeur 2019-2021 et vendanges retirés) ; même chose pour la cueillette d'un CV repris.
- **Cause** : la réponse s'applique toute seule ; les emplois non « mis en avant » par l'assistant arrivaient décochés, alors que la consigne envoyée promet qu'ils restent cités.
- **Correction** : au premier passage ils sont cochés (cités) ; seul un retrait fait par la personne les enlève. Les lecteurs de « mises en avant » ne prennent que les expériences justifiées.

## Métiers de la beauté rangés avec la vente (26/12/2026)

- **Symptôme** : « Prothésiste ongulaire » proposé à une personne de la vente ; « Barbier » ou « Tatoueur » affichés « Commerce et vente ».
- **Cause** : la famille D12 du ROME mêle vente et soins du corps ; le secteur venait de cette famille, la rubrique « Mode, textile et accessoires » ajoutait « tissus et vêtements », et la même famille suffisait à proposer un métier.
- **Correction** : tables du générateur (secteur de 12 métiers, pas de « tissus et vêtements » en coiffure et esthétique sauf le conseiller en image) et `_autreCoteDeD12` (data/metiers.js).

## La liste des métiers ne se régénère pas à l’identique (26/12/2026, à voir)

- **Symptôme** : relancer `genererMetiersRome.js` sans rien changer modifie 6 fiches de data/metiersRome.js (D1402, D1405, D1443, K1418, M1707, N1106) et les fiches détaillées data/rome/fiche_*.js.
- **Cause** : non recherchée ; le fichier et les tables ne disent plus tout à fait la même chose.
- **En attendant** : reprendre de la liste régénérée seulement les fiches voulues, comme fait pour la consigne 1148.

## Professeur de musique ou moniteur d'auto-école proposés pour « Former » (26/12/2026)

- **Symptôme** : une comptable qui veut former des adolescents et des salariés voyait professeur de musique, d'arts et moniteur d'auto-école.
- **Cause** : le calcul compte les gestes et les publics en commun, sans regarder la matière enseignée.
- **Correction** : `matiereAbsente` (data/metiers.js), une seule règle pour les listes d'« Explorer les métiers », les trois questions et la liste de « Votre profil » (étendue le même jour, consigne 1153 : elle ne valait d'abord que pour une partie).

## « Cuisiner » désigné comme comptant le plus, aucun métier de cuisine devant (26/12/2026)

- **Symptôme** : enfants, cuisiner, accompagner désignés ; les dix métiers montrés étaient tous des métiers auprès d'enfants ou de personnes âgées.
- **Cause** : les métiers étaient rangés au nombre de priorités retrouvées ; un métier qui en retrouve deux passait toujours devant un métier de cuisine qui n'en retrouve qu'une.
- **Correction** : `cmlTrierParPriorites` donne à chaque priorité des métiers en tête, dont elle est le cœur.

## Niveaux d’accès calculés sur la seule dernière phrase du texte officiel (27/12/2026, corrigé)

- **Symptôme** : « Agent immobilier » annoncé accessible sans diplôme ; « Assistant maîtrise d’œuvre en architecture » annoncé à Bac+5 alors que le texte dit « Bac à BTS ».
- **Cause** : `scripts/importRome/lireRome.js` garde dans `acces` la dernière phrase seulement (717 métiers en ont plusieurs) ; les niveaux sont calculés dessus.
- **Étendue mesurée** : 127 métiers ont un niveau différent de celui que donne le texte entier (69 plus bas chez nous, 54 plus haut, dont 4 sans niveau). Une lecture automatique du texte entier se trompe aussi (« Artiste peintre » : aucun diplôme obligatoire, mais « Licence » citée) : les textes sont à relire un par un.

- **Correction (consigne 1159)** : 127 textes relus, 76 niveaux changés (32 relevés, 44 abaissés), liste dans `docs/NIVEAUX_CORRIGES_2026-12-27.md`. Table `docs/NIVEAUX_RELUS_2026-12-27.json`, écrite dans `data/niveauxAccesVerifies.js` et lue avant les autres. Règle : le plus bas diplôme qui permet d’entrer sans avoir déjà exercé.
- **Reste** : `lireRome.js` ne garde toujours que la dernière phrase dans `acces`.
- **Complément (consigne 1160)** : la comparaison automatique ne voyait pas les textes « accessible sans qualification, un CAP peut aider » (le CAP cité l’emportait). 57 textes relus, 47 métiers passent à « sans diplôme ». La phrase « les niveaux non relus donnent le même résultat sur le texte entier » était donc trompeuse.

## Une partie des métiers tirée au sort pour une personne sans expérience (27/12/2026, corrigé)

- **Symptôme** : avec les mêmes réponses, « Votre profil » montrait des métiers différents d’une visite à l’autre.
- **Cause** : la liste « ouverts aux débutants » était mélangée au hasard, même quand la personne avait répondu.
- **Correction (consigne 1160)** : `rechercherMetiersDebutants` les range d’après les réponses (dont les trois questions), puis les offres ; le hasard ne reste que lorsqu’il n’y a rien à comparer.

## 27/12/2026 : Cascadeur et Bagagiste affichés avec un diplôme non demandé (consigne 1161)

Constat : « Bac + 3 » et « CAP ou BEP » sur la carte, alors que le texte officiel et la fiche « Au quotidien » disent qu’aucun diplôme n’est obligatoire. Corrigé : niveau « Sans diplôme » ; le cascadeur passe dans la liste « longue pratique ». Restent à confirmer : Barista, Brasseur de bière, Responsable de secteur d’aide à domicile.

## Métiers proches : des métiers rangés à part prenaient les dix places (27/12/2026, consigne 1165)

- **Symptôme** : après « Ça me parle », deux à six métiers à portée seulement, les autres sous « Avec des études plus longues » ou « Postes de chef ».
- **Cause** : la liste était coupée à dix AVANT le rangement par niveau.
- **Correction** : `cmrDepartager` complète la liste jusqu’à dix métiers à portée. **Règle** : couper une liste après l’avoir rangée, jamais avant.
- **Complément (même jour)** : un métier ajouté doit reprendre au moins une action choisie, sinon la liste se remplissait de métiers sans rapport.

## « Éducateur en locomotion » annoncé en CAP (27/12/2026, consigne 1167)

- **Symptôme** : proposé à des personnes sans diplôme ou en CAP.
- **Cause** : le texte d’accès du ROME dit « CAP/BEP jusqu’au bac » ; l’Onisep (instructeur en locomotion) exige un diplôme d’État puis un certificat.
- **Correction** : niveau Bac + 3 dans les niveaux relus, texte simple de la fiche réécrit. **Règle** : un métier de rééducation annoncé au niveau CAP se recoupe avec une seconde source.

## Huit niveaux de diplôme trop bas (27/12/2026, consigne 1168)

- **Symptôme** : la carte annonçait moins que la fiche du même métier (« Chef des ventes » sans diplôme, la fiche disant Bac + 3 à Bac + 5).
- **Cause** : niveaux lus métier par métier ; « aucune certification obligatoire » pris pour « sans diplôme » alors que dix ans d’expérience sont exigés.
- **Correction** : niveaux relus. **Règle** : après tout changement de niveaux, comparer la carte au texte d’accès et à la phrase « Pour y entrer » sur tous les métiers.
