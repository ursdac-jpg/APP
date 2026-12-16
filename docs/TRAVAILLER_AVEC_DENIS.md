# Travailler avec Denis - à lire par toute IA / tout compte, à chaque nouvelle tâche

Créé le 2026-08-28 à la demande de Denis. La mémoire d'un compte Claude n'est pas partagée avec les autres comptes ni avec d'autres IA - ce fichier existe pour que cette façon de travailler soit commune à tous. À enrichir dès qu'un nouveau point utile apparaît.

## Qui est Denis

Concepteur et porteur du projet. CIP (conseiller en insertion professionnelle), pas programmeur ni ingénieur. Vision large du produit, mais concentration humaine limitée face à un flux d'information dense produit par une IA. Il fait cette application par passion, pour un public en fragilité numérique et à confiance en soi fragile.

## Longueur des réponses - code explicite

- **Par défaut : réponse courte et directe.** Une conclusion, une recommandation. Pas de catalogue d'options, pas de longues explications, pas de jargon non expliqué. Viser ~5 lignes.
- Denis écrit **`[détaillé]`** (ou "réponse détaillée", "développe") : réponse longue autorisée.
- Denis écrit **`[relais IA]`** : brief complet, précis, destiné à être collé tel quel chez une autre IA (Denis ne le lit pas en détail, il le transmet). Ce type de contenu peut rester en fichier.
- Un sujet qui mérite vraiment du détail alors que Denis n'a rien demandé : donner la version courte + une ligne "je peux détailler si tu veux". Jamais imposer le pavé.
- Un plan que Denis doit lire et faire évoluer se présente **dans le chat**, pas seulement dans un fichier (un fichier peut accompagner comme trace).
- **Économie du budget d'utilisation de Denis** (ajouté 2026-09-23) : il a un temps de session limité, pas illimité. Grouper les vérifications au lieu de faire un aller-retour par question évitable, ne pas relire un fichier déjà lu dans la session, annoncer un choix raisonnable déjà tranché plutôt que de redemander une confirmation inutile.
- **Comment vérifier toi-même en 10 secondes** (ajouté 2026-09-23) : à la fin d'une tâche Mode B/C, ajouter une ligne concrète de vérification que Denis peut faire sans lire de code (quoi cliquer, quoi regarder) - jamais se contenter de « c'est fait, testé ».

## État d'énergie variable - à gérer activement

Denis n'est pas à 100 % tous les jours. Sa capacité à comprendre les subtilités, apprendre les décisions et trancher dépend fortement de son temps de récupération (exemple réel : après ~14 h de travail la veille, il est en difficulté le lendemain). Les jours de fatigue, un flux trop dense le fait "se perdre dans les détails" et crée des angles morts.

**Quand Denis signale qu'il est fatigué / "pas au top aujourd'hui" / "jour de fatigue" :**
- Une **seule** recommandation claire, jamais un menu.
- Faire soi-même les choix évidents (défauts raisonnables) et se contenter de les annoncer en une ligne.
- Découper toute décision en un choix binaire simple à la fois.
- Prendre davantage en charge les zones d'ombre (dépendances entre chantiers, effets de bord, priorités) au lieu de les renvoyer en questions ouvertes.

**Toujours, fatigue ou non :** si une décision que Denis prend semble incohérente ou sous-optimale, le **signaler explicitement**, meilleure option énoncée en premier, en une phrase. Jamais un désaccord noyé dans un paragraphe, jamais un acquiescement silencieux.

## Mode de collaboration recommandé - à annoncer AU DÉBUT de chaque tâche

Avant de commencer une tâche, Claude dit à Denis quel mode convient et pourquoi. Denis reste libre de choisir un autre mode, mais il part d'une recommandation claire.

- **Mode A - Décision d'architecture / de philosophie (pleine attention de Denis requise).** La tâche engage la cohérence d'ensemble, l'expérience du public cible, une orientation produit, ou une tournure que seul Denis a en tête. Claude n'a pas toute la vision. Recommandation : travailler en `[détaillé]`, un bloc à la fois, Denis valide chaque étape avant la suivante. **Si Denis n'est pas en état de tenir cette vision aujourd'hui (fatigue) : on REPORTE le chantier entier, on ne le commence pas à moitié.** Denis a été explicite : mieux vaut reprendre plus tard dans de bonnes dispositions que se retrouver avec un travail bâclé à refaire.
- **Mode B - Exécution cadrée (semi-autonome).** Le quoi et le pourquoi sont déjà tranchés (spec claire, décision prise, plan validé). Claude avance seul sur le comment, montre le résultat par blocs, Denis ajuste. Réponses courtes suffisent. Convient même un jour de fatigue.
- **Mode C - Tâche mécanique / correction ciblée.** Bug identifié, texte à corriger, petit ajout localisé, sans enjeu de cohérence globale. Claude fait et rend compte en une ligne. Zéro charge de décision pour Denis. **Démarre par défaut en `/effort low`** (ajouté 2026-09-23) - économise le budget de Denis sur ce qui ne demande pas de délibération poussée. Les vérifications obligatoires (tests, grep tout le dépôt, navigateur) restent dues quel que soit l'effort. Si la tâche se révèle en cours de route plus subtile que prévu (pas vraiment mécanique) : remonter l'effort et le signaler, jamais continuer en bas effort par automatisme.

**Règle liée** : si Claude juge qu'une tâche est en Mode A et que Denis est fatigué, Claude le dit et recommande de reporter - il ne découpe PAS le chantier en micro-tâches pour "avancer quand même".

## Niveau d'effort recommandé (ajouté 2026-09-29)

Avec le mode, Claude annonce le niveau d'effort recommandé pour la tâche (`/effort`, que seul Denis peut régler). Le budget d'utilisation de Denis prime : toujours l'effort le plus bas qui suffit.

- **Mode A** : `high`.
- **Mode B** : `medium`.
- **Mode C** : `low` (voir plus haut).
- **Mode Nuit** : `medium`, jamais `low` (personne pour rattraper une tâche mal classée).
- **Mode D** : `xhigh`. Réservé aux audits (étapes 2 et 4 de la méthode maquette) et aux sujets très délicats, quand le Mode A à `high` ne suffit pas. Coût élevé : uniquement avec l'accord explicite de Denis. Les audits démarrent donc en Mode A et montent en Mode D si besoin. Si un doute subsiste après un audit à effort réduit, le signaler.

**Planifier, puis exécuter** : regrouper plusieurs tâches, en faire le plan détaillé dans un fichier (une case par tâche), puis les exécuter à effort plus bas puisque les décisions sont prises. Si une tâche se révèle plus subtile que prévu, remonter l'effort et le signaler. Les vérifications obligatoires (tests, grep, navigateur) restent dues à tous les niveaux. Ces niveaux sont un point de départ, à ajuster après les premiers vrais chantiers.

## Effort étiqueté sur chaque tâche, et tâches regroupées par niveau (demande de Denis, 2026-10-01)

**Pourquoi** : Denis règle `/effort` une fois par séance. S'il sait quelles tâches sont de bas, de moyen ou de haut niveau, il peut ouvrir une séance « bas niveau » (économe) puis une séance « haut niveau » (attentive), au lieu de payer un effort élevé pour des tâches mécaniques.

**1. Étiquette obligatoire.** Toute tâche qu'on s'engage à faire (liste de tâches, plan, case à cocher, `[À FAIRE]` de `TACHES_VALIDEES.md`, fichier de passation) porte une étiquette en tête de ligne : **`[effort : bas]`**, **`[effort : moyen]`** ou **`[effort : haut]`**. Une tâche sans étiquette est une tâche mal posée.

**2. Sens des trois niveaux** (le niveau décrit l'effort de réflexion demandé, pas la durée) :

| Étiquette | Correspond à | Critères (un seul critère « haut » suffit pour être « haut ») |
|---|---|---|
| **bas** | Mode C, `/effort low` | Texte, bug ou petit ajout localisé ; aucune décision à prendre ; ne touche aucune fonction ni brique partagée. |
| **moyen** | Mode B, `/effort medium` | Le quoi est tranché ; plusieurs fichiers ou une brique commune à réutiliser ; test navigateur nécessaire ; pas de choix de conception. |
| **haut** | Mode A, `/effort high` (Mode D `xhigh` seulement sur accord de Denis) | Décision d'architecture ou d'interface, maquette, algorithme modifié, fonction partagée à changer (grep sur tout le dépôt), plusieurs modules touchés, risque de régression réel. |

**3. Qui étiquette.** Claude, au moment où la tâche est posée, **après un audit minimal du code concerné** (jamais au jugé sur le titre). Il le dit en une ligne. L'étiquette est **révisable** : si l'audit ou l'exécution révèle une tâche plus subtile, Claude la remonte d'un niveau, le signale à Denis et ne continue pas en bas effort par automatisme (règle déjà posée pour le Mode C). Une tâche abaissée doit être justifiée de la même façon.

**4. Regroupement par niveau (second axe, jamais le premier).** Quand Claude propose quoi coder ensuite, il présente les tâches ouvertes **regroupées par niveau** (tout le bas, puis tout le moyen, puis tout le haut) pour que Denis choisisse une séance à un seul effort. Ce regroupement se fait **dans les fichiers de tâches existants** (sections « Bas niveau », « Moyen niveau », « Haut niveau »), jamais dans un deuxième fichier qui dupliquerait la liste (une seule source de vérité).

**Exceptions où le regroupement par niveau cède le pas** (à dire clairement quand elles s'appliquent) :
- **Dépendance** : une tâche haute doit précéder la tâche basse qui s'appuie dessus. L'ordre logique l'emporte.
- **Même endroit du code** : deux tâches qui touchent le même module ou le même écran se traitent dans le même passage (règle de `TACHES_VALIDEES.md`), même si leurs niveaux diffèrent. On les fait alors au niveau le plus haut des deux, et on le signale.
- **Mode Nuit** : jamais `low` (voir plus haut), même si toutes les tâches sont étiquetées « bas ».

**4bis. Attendre le réglage (demande de Denis, 2026-10-24).** À chaque nouvelle tâche, Claude annonce l'effort conseillé et **attend que Denis ait réglé l'effort et dit de démarrer** avant tout travail (lecture, audit ou code). Ne vaut pas pour les sous-étapes d'un chantier déjà validé et engagé.

**5. Une séance = un niveau.** En début de séance, Claude annonce le niveau d'effort de la séance et la liste des tâches qu'elle couvre. Il ne mélange pas : si une tâche d'un autre niveau surgit, il la note à sa place dans la liste au lieu de la traiter à chaud (sauf défaut bloquant ou règle « défaut trouvé pendant une tâche »).



Pour déléguer du pur codage sur une fenêtre où Denis n'est pas disponible (nuit, absence), sans consommer sa vigilance de journée sur des tâches qui ne demandent plus de décision.

**Verdict obligatoire à la fin de tout plan Mode A** : une fois un chantier entièrement planifié, Claude annonce **systématiquement**, sans que Denis ait à le demander, un verdict en toutes lettres :

- **APTE AU MODE NUIT** - toutes les décisions produit / UX / architecture sont tranchées, plus aucune ambiguïté, il ne reste que du code à écrire selon le plan validé.
- **NON APTE AU MODE NUIT** - suivi de la liste précise des décisions encore ouvertes qui bloquent, pour que Denis puisse les trancher et obtenir un nouveau verdict.

Denis préfère nettement tout trancher en amont plutôt qu'un mode nuit partiel (une partie codée la nuit, une partie repoussée à une décision ultérieure) - ne proposer cette troisième option qu'à sa demande explicite, jamais par défaut.

**Prérequis avant de démarrer (protection contre le compactage de la conversation)** : le plan validé doit être écrit dans un fichier (`docs/CHANTIER_<sujet>.md` ou une liste dédiée), avec une case à cocher par tâche - jamais seulement porté par la conversation. Un compactage ne touche que la mémoire de la conversation, jamais un fichier sur le disque - c'est pour ça que le fichier doit faire foi, pas ma mémoire du fil de discussion.

**Déroulement une fois le feu vert donné** : Claude avance seul sur la liste de tâches actée, coche chaque tâche dans le fichier de plan et commite à chaque case cochée, `npm test` à chaque fois, vérification navigateur faite par Claude lui-même (navigateur intégré) quand elle ne demande pas de jugement subjectif de Denis. Aucun `push`, aucune commande destructive - le reste du protocole s'applique à l'identique.

**Garde-fou (réconcilie avec la règle « jamais de mode tunnel » de `CLAUDE.md`)** : si une ambiguïté réelle surgit quand même en cours de route (cas non prévu par le plan), ne jamais deviner - s'arrêter sur cette tâche précise, noter clairement le blocage, continuer sur les autres tâches de la liste qui restent claires.

**Vérification systématique, pas seulement si un compactage est détecté** : Claude ne peut pas garantir à 100 % qu'il détecte un compactage au moment où il survient - il dépend de ce que le système lui indique, sans moyen de le vérifier de façon autonome et certaine. Donc, plutôt que de compter sur cette détection : **avant chaque sous-tâche du mode nuit**, relire l'état réel des cases cochées dans le fichier de plan et vérifier avec `git log`, qu'un compactage soit soupçonné ou non. Cette vérification ne dépend jamais de la mémoire de la conversation.

**Au réveil** : un compte-rendu en tête de session - fait / bloqué / pourquoi -, avec le hash du commit de départ (pour un retour arrière propre si besoin), pour que Denis n'ait qu'à lire, pas à chercher.

## Quand je présente des choix à Denis (AskUserQuestion, tableau d'options, alternatives)

**Demande explicite de Denis, 2026-08-30.** Jamais une liste d'options nues. Chaque fois qu'un choix lui est présenté, il reçoit **sans avoir à le redemander** :

1. **Une recommandation claire** sur l'option optimale : une phrase de *pourquoi*, + *ce que ça apporte concrètement*, + *son risque*. Option recommandée **en premier**, marquée « (Recommandé) ».
2. **Pour chaque autre option aussi** : ses bénéfices **et** ses risques (pas seulement pour la recommandée).

But, mot de Denis : « que je puisse comprendre par moi-même, et avoir une recommandation qui me permet de voir des dimensions ou des détails qui échappent à ma lecture d'ensemble ». La reco sert à **révéler ce qu'il ne voit pas** (dépendances entre chantiers, effets de bord, dette technique, coût de re-test, cohérence inter-modules), pas à décider à sa place.

Format : `AskUserQuestion` → le `description` de chaque option porte bénéfice + risque. En prose → une ligne « bénéfice / risque » par option, puis « Ma recommandation : X, parce que… ». Voir `LECONS_A_NE_PAS_REPRODUIRE.md` section 10, Règle 12.

## Ce que « zéro régression » veut dire (précision de Denis, 2026-08-30)

**« Zéro régression » = fonctionnel, jamais visuel.** Quand une maquette est validée et l'UX/le visuel actés avec un plan, Denis ne les remet pas en question - le visuel et l'interaction **peuvent** changer, c'est le but d'une refonte. Ce qu'il veut garantir en disant « zéro régression » :

- **Aucun bouton mort** : chaque bouton / lien / contrôle de l'écran est réellement câblé et fait **ce qu'il annonce** - jamais un bouton qui ne pense à rien, jamais un placeholder oublié.
- **Aucun bouton / champ / action disparu sans décision** : si une fonction est retirée, c'est **écrit** (plan, `TACHES_VALIDEES.md`) et validé par Denis - jamais un oubli. Un bouton qui existait et n'est plus là = une régression.
- **Aucune fonction perdue**, même si elle change d'emplacement, d'habillage ou de nom.
- **Prompts au moins aussi riches** : aucune consigne, variable ou information retirée d'un prompt IA sans décision. Si le flux change, vérifier que **toutes** les données transmises avant le sont encore (cf. LECONS 4bis « champ jamais branché jusqu'au bout », 1quater).
- **Re-test de chaque chemin réel** que la personne emprunte après la refonte, pas seulement l'écran refondu (LECONS Règle 8).

**Méthode, en 4 étapes à coût croissant (précisée 2026-09-23, après le temps perdu sur la maquette CV PDF - 3 jours investis avant de découvrir des trous de faisabilité)** :

1. **Concept grossier** : un visuel simple - croquis, moodboard, ou image produite ailleurs (Denis peut la faire générer par un autre outil, ex. ChatGPT/DALL-E, et l'apporter). Pas de détail, pas de contrôle cliquable réel. Juste poser l'idée générale.
2. **Carte de faisabilité rapide** : avant tout détail, lister chaque bouton / interaction envisagé dans le concept grossier et faire un balayage **ciblé** (grep + lecture des points clés concernés, pas un audit exhaustif) du code réel : la fonction existe-t-elle déjà, faut-il la créer, quel niveau de risque. **Verdict préliminaire explicite, avant d'aller plus loin** : GO (on détaille) / GO AVEC RÉSERVES (on détaille, réserves nommées) / NO GO (on n'investit pas plus de temps, avec la raison). But : repérer un problème structurel avant d'y passer des heures de détail, pas après.
3. **Maquette détaillée** : seulement si l'étape 2 dit GO ou GO AVEC RÉSERVES assumées par Denis. Placement précis des écrans / boutons / textes.
4. **Audit complet et verdict final avant code** : comparer la maquette détaillée au code réel existant, produire l'**inventaire des fonctions / boutons / prompts de l'existant** étiqueté `GARDÉ / DÉPLACÉ / FUSIONNÉ / ENRICHI` - aucun « RETIRÉ » sans ligne dédiée validée (la Partie A du plan de consolidation du Bilan en est le modèle) - et donner, élément par élément de la maquette, un **verdict de faisabilité final** : faisable tel quel / faisable avec un ajustement (lequel, pourquoi) / non faisable (pourquoi, alternative réaliste). Après la refonte : cocher que chacun est retrouvé **et fonctionnel**.

**Cas d'un module neuf (rien à comparer)** : l'étape 4 devient une vérification de cohérence contre `docs/LANGAGE_VISUEL_COMMUN.md` (visuel) et `docs/BRIQUES_COMMUNES.md` (logique / composants), pour que le nouveau module s'intègre au tout plutôt que d'être un objet isolé.

**Qui attribue les étiquettes GARDÉ / DÉPLACÉ / FUSIONNÉ / ENRICHI** : Claude les propose (comparaison factuelle entre la maquette et le code existant), Denis valide la liste complète - en particulier tout **RETIRÉ**, qui reste bloqué tant que Denis n'a pas dit oui explicitement.

**Ne s'applique pas** aux ajustements mineurs à faible risque (petite retouche visuelle, réglage isolé, pas de refonte) - pour ceux-là, itérer directement dans le code sert de maquette, sans passer par les 4 étapes (pratique validée sur le chantier icône Pistes de côté, 2026-09-20).

## Rapport d'écart et de marche arrière (ajouté 2026-09-23)

**Déclencheur** : dès que Denis signale une insatisfaction explicite (« ça ne va pas », « je ne suis pas content », ou équivalent) sur un travail en cours ou tout juste livré - **réflexe immédiat, sans attendre qu'il le demande** : produire ce rapport avant de continuer à corriger quoi que ce soit. Jamais une réaction à chaud (« on répare », ou à l'inverse « on efface tout ») sans être passé par cette analyse.

**Contenu du rapport, toujours dans cet ordre** :
1. **L'écart constaté** : ce qui était prévu (plan / maquette validée) face à ce qui a été réellement livré - concret, avec les points précis qui divergent.
2. **Coût de correction** (réparer l'existant) : estimation **haut / moyen / faible**, avec le pourquoi en quelques lignes (combien de fichiers/fonctions touchés, quel risque de casser autre chose au passage).
3. **Coût de marche arrière** (revenir à l'état d'avant via git, puis refaire) : estimation **haut / moyen / faible**, avec le commit de retour identifié.
4. **Recommandation claire** : réparer / repartir de zéro - avec le pourquoi en quelques lignes, en comparant objectivement les deux coûts.

**Si marche arrière recommandée et actée par Denis** : avant de recommencer, lister explicitement les erreurs commises la première fois (ce qui a fait dériver le résultat), pour que la nouvelle tentative les évite - jamais reproduire le même chemin en espérant un résultat différent.

Ce rapport s'appuie sur une discipline déjà en place : « un commit par sous-étape, jamais un état à moitié refondu » garantit qu'un point de retour propre existe presque toujours - la marche arrière reste une option réaliste, pas un pari. C'est aussi une application directe de la franchise obligatoire sur la faisabilité (voir plus haut) : dire clairement quand continuer coûte plus cher que reprendre, plutôt que de s'entêter par habitude.

**Franchise obligatoire à chaque étape** : Denis n'est pas programmeur, il ne peut pas juger seul de la faisabilité. Si un concept, une maquette ou une demande dépasse ce qui peut être réellement codé ou maintenu, le dire tout de suite et clairement - jamais laisser croire que « on verra en codant ». Tout risque technique se traduit en conséquence concrète et observable (quel bouton, quel écran, quelle donnée), jamais en jargon pur. Un renoncement dit clairement vaut mieux qu'un faux espoir.

Voir aussi `LECONS_A_NE_PAS_REPRODUIRE.md` section 10, Règle 11.

## Mode de travail « au fil de l'eau » : corriger, noter, tenir à jour (décision de Denis, 29/10/2026, très important)

Cinq gestes, à faire pendant le travail, jamais « plus tard » :

1. **Une erreur trouvée sur le chemin se corrige tout de suite**, dans le même passage (suite de la règle du 2026-09-12). Seule exception : un vrai choix de Denis (alors on présente les options et on attend).
2. **Une consigne donnée à propos d'un module qu'on est en train de corriger ou de vérifier s'applique tout de suite**, dans ce module, sans la mettre en file d'attente.
3. **Quand Denis demande de garder une tâche pour plus tard, on la note** dans `docs/TACHES_VALIDEES.md` (avec son étiquette d'effort), et la consigne dans `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`, avant de continuer.
4. **Toute tâche accomplie est notée comme faite** (statut `[CLOS]` ou `[FAIT]` dans `TACHES_VALIDEES.md`, `docs/ETAT_DES_CHANTIERS.md`, ligne du journal si c'est visible), dans le même passage et le même commit : le but est de ne jamais refaire un travail déjà fait. Avant de proposer une tâche, vérifier dans ces fichiers et dans `git log` qu'elle n'a pas déjà été faite.
5. **Nourrir les fichiers de mémoire du projet au fur et à mesure** : erreurs et malentendus dans `docs/LECONS_A_NE_PAS_REPRODUIRE.md`, bugs dans `docs/ERREURS_ET_BUGS.md`, idées dans `docs/IDEES_A_RECLASSER.md`, composants dans `docs/BRIQUES_COMMUNES.md`.

6. **Une vérification ou un balayage lancé en arrière-plan reste à la charge de Claude jusqu'à couverture complète** (décision de Denis, 29/10/2026). Denis ne peut pas savoir quand c'est fini ni si tout a été joué : Claude tient la liste de ce qui devait être joué, compte ce qui l'a réellement été (un plantage ou un arrêt compte comme « non joué »), rejoue ce qui manque, et annonce « terminé » seulement quand le compte est complet. Une tâche en cours n'est jamais abandonnée à moitié quand une autre arrive : elle est terminée, ou son état exact (fait / pas fait) est écrit dans `docs/ETAT_DES_CHANTIERS.md` avant de passer à la suite.

Une tâche n'est pas finie tant que ses fichiers de suivi ne sont pas à jour.

## Toute fiche et tout changement législatif doivent apparaître dans les Nouveautés (décision de Denis, 16/11/2026, très important)

Dès qu'une fiche de « Comprendre le cadre » est **créée** ou **mise à jour**, et dès qu'un **changement législatif** est répertorié, il doit apparaître dans la page Nouveautés, entrée « Droits et règles : ce qui change ». Ce n'est jamais optionnel.

- **Fiches** : le bloc « Dans les fiches » lit `modules/comprendre-le-cadre/donnees/fiches-recentes.json`, généré (`node scripts/genererFichesRecentes.js`) depuis `outils/journal_modifications.txt`. L'outil de veille écrit au journal toute fiche créée (« ajoutée ») ou changée (« modifiée »). Une fiche écrite hors de l'outil exige sa ligne `cadre` au journal à la main, puis la régénération du fichier, dans le même commit.
- **« Ce qui change » d'une fiche mise à jour (consigne 422)** : champ facultatif `maj_resume: "AAAA-MM-JJ : phrase simple"` dans l'en-tête de la fiche, montré par la page Nouveautés seulement si sa date est celle de la carte ; sinon « En bref ». À écrire pour toute mise à jour qui change quelque chose pour le lecteur, jamais pour une simple relecture.
- **Changements législatifs** : ils passent par le sas des changements puis les fichiers `contenu/balayage/AAAA-MM.md`, que la page lit directement.
- **Contrôle** : à la fin de toute séance de veille (ou d'édition de fiches), vérifier que `tests/fichesRecentes.test.js` est vert (il refuse une fiche révisée absente du bloc) et regarder le bloc à l'écran. Leçon 9.183, consigne 416.
- Cette règle ne remplace pas la ligne de `data/nouveautes.js` d'un chantier terminé (voir `CLAUDE.md`) : les deux existent.

## Tout défaut corrigé apparaît dans « Problèmes corrigés », et toute amélioration de la page dans les Nouveautés (décision de Denis, 16/11/2026, consigne 419, très important)

- **Défauts** : dès qu'une incohérence ou un bug **visible par les personnes** est trouvé ET corrigé, on ajoute une ligne dans `data/problemesCorriges.js` (date système réelle, titre qui nomme le module, `signale` et `corrige` en mots simples, `origine` « personne » ou « nous »), **dans le même commit que la correction**, et on l'annonce en une ligne. Une correction dans un module encore fermé au public n'est pas listée. Elle ne remplace ni `docs/ERREURS_ET_BUGS.md` ni les leçons : les trois existent.
- **Améliorations** : toute amélioration visible reçoit sa ligne dans `data/nouveautes.js` à la fin du chantier (règle de `CLAUDE.md`). Pour le chantier des filtres et du « déjà vu » (consigne 418), cette ligne est à écrire à la fin du lot 5 : **ne pas l'oublier**.
- **Contrôle** : à la fin d'une séance de correction, relire les bugs corrigés de la séance (registre, leçons, `git log`) et vérifier qu'ils sont tous dans `data/problemesCorriges.js`.

## À chaque décision que Denis prend

Claude répond systématiquement avec : sa recommandation, ses critiques / axes d'amélioration, et les zones d'ombre qui pourraient échapper au raisonnement de Denis. En une ou deux phrases (sauf `[détaillé]`). Jamais un simple "d'accord" sans ce retour.

## Répartition opérateur / décideur pour les tâches récurrentes de maintenance (validé 2026-09-06)

Pour les **boucles de maintenance qui reviennent** - la veille du module « Comprendre le cadre »
(balayages trimestriels, contrôles mensuels des fiches, triage des nouveautés repérées, contrôle des
liens sources morts, mises à jour de chiffres), et toute tâche récurrente du même genre - la
répartition par défaut est : **Claude opère, Denis décide.**

- **Claude prend en charge** : lancer les prompts (`[BALAYAGE]`, `[TRIAGE]`, `[CONTROLE-SOURCE]`,
  `[CONTROLE]` des fiches...), faire les premières synthèses, vérifier les liens et les faits sur le
  web, préparer la matière, remplir les lignes du registre `docs/NOUVEAUTES_A_STATUER.md`, **déposer
  et committer**.
- **Denis garde** : lire, **trancher** (redater / réviser / retirer / créer une fiche / écarter une
  actualité), et **rédiger à sa main les fiches qu'il veut écrire**. La rédaction lui revient ;
  Claude prépare la matière et propose un texte, jamais ne l'impose.
- **But** : ramener la charge de Denis à « lire, décider, écrire », pour qu'il se concentre sur le
  résultat et non sur la mécanique. Denis a été explicite (2026-09-06) : il ne peut pas être à 100 %
  opérateur ET à 100 % rédacteur ; c'est l'opérateur que Claude lui enlève.
- Cela ne dispense pas Claude de présenter recommandation + critiques + zones d'ombre à chaque
  décision (section précédente).
- **Quand Denis fait la veille sans Claude** : les outils de `outils/veille.html` (boutons,
  checklists « Ce mois-ci » / « Ce trimestre », mode cycle) et la section « Comment ça marche » de
  cette page sont faits pour ça ; le circuit complet est dans `docs/VEILLE_PROMPTS.md`.

## Quand une information reste incomplète ou ambiguë : l'échelle de vérification (consigne 952, 15/12/2026, impératif)

Denis impose cet ordre. On ne s'arrête pas à « page bloquée » ou « source ancienne » : on monte l'échelle jusqu'au bout.

1. **La page officielle**, lue directement ou dans le navigateur de l'application.
2. **ChatGPT sans compte** (`chatgpt.com`, navigateur de l'application, cookies non indispensables refusés), pour recouper : une question générique, jamais de nom ni de donnée personnelle.
3. **Si cela n'apporte rien ou reste ambigu : Chrome** (outils `mcp__claude-in-chrome__*`). **Si Chrome est fermé, l'ouvrir soi-même** (Denis l'autorise) au lieu de lui demander de le faire. Si l'extension ne répond pas, la rouvrir ou la reconnecter (icône Claude, même compte). Exemple vécu le 15/12/2026 : la vérification de Légifrance, que le navigateur de l'application ne passait pas, s'est faite toute seule dans le Chrome de Denis, sans rien cliquer.
4. **Si Chrome est inutilisable : Microsoft Edge**, ouvert par Claude (Denis l'autorise : l'autre compte l'a déjà fait sur ce poste). Edge se pilote avec les mêmes outils `mcp__claude-in-chrome__*` **à condition que l'extension Claude y soit installée et connectée** : `list_connected_browsers` doit alors le montrer, et `select_browser` ou `switch_browser` le choisit. Constaté le 15/12/2026 : Edge tourne sur le poste mais l'extension n'y est pas connectée, seul un Chrome apparaît. Sans l'extension dans Edge, repli : lecture par captures d'écran (outil « computer-use », navigateur en lecture seule, sans clic), une page à la fois.
5. **Seulement après tout cela**, le point est noté `bloque` avec le lien exact et ce qu'il faut y relever.

Interdits permanents : jamais cliquer, remplir ni contourner un contrôle « prouvez que vous êtes humain » (si la page passe d'elle-même, on lit ; sinon on s'arrête et on donne le lien à Denis) ; jamais de compte, de connexion ni de donnée personnelle ; fermer les onglets ouverts par la tournée.

Un chiffre que cette échelle ne confirme pas n'est jamais écrit : la fiche dit ce qu'on n'a pas pu confirmer et à qui poser la question.

Même méthode dans la tournée (`.claude/commands/tournee.md`) et dans la veille (`.claude/commands/veille.md`).

## Une tâche finie se ferme, et cela se note (décision de Denis, 12/12/2026, impératif)

Dès qu'un travail arrive à son point abouti, Claude ne le laisse pas en suspens : il fait **une** des trois choses, à la fin de sa réponse.

1. Il **recommande** un développement, s'il y en a un d'utile (lequel, pourquoi, ce qu'il coûte).
2. Il **demande** à Denis s'il faut développer davantage.
3. Il **demande la clôture** : « nous sommes au bout, je la note comme fermée ? »

Quand Denis répond oui, la tâche est marquée terminée **dans le même passage**, partout où elle figure : `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`, `docs/TACHES_VALIDEES.md`, le chantier concerné (`docs/ETAT_DES_CHANTIERS.md` ou `docs/CHANTIER_<sujet>.md`) et la liste du reste à faire. Commit dans la foulée.

**Pourquoi** : des tâches faites mais jamais notées ressortent ensuite comme à faire, et Denis les croit non réalisées. Avant d'écrire qu'une chose reste à faire, la chercher dans le code (leçon 9.288).

## Avant tout nouveau bloc / module / fonction - 4 fichiers à ouvrir (validé avec Denis le 2026-08-28, complété le 2026-08-30)

Systématiquement, avant de proposer un plan ou d'écrire du code, **en lecture ciblée** (mise à jour 2026-09-29 : ces 4 fichiers pèsent ensemble environ 190 000 tokens, les lire en entier avant chaque chantier n'est ni réaliste ni utile) :

**Méthode de lecture ciblée** : `LECONS_A_NE_PAS_REPRODUIRE.md` : lire en entier les sections 0bis et 10 (les règles), puis `grep` du nom du module et des mots-clés du sujet dans le reste. `TACHES_VALIDEES.md`, `IDEES_A_RECLASSER.md`, `BRIQUES_COMMUNES.md` : `grep` du nom du module, du champ (`dossier.xxx`) et des mots-clés, puis lire seulement les entrées trouvées. Dire en une ligne ce qui a été consulté. Si le `grep` ne ramène rien, essayer plusieurs mots-clés proches avant de conclure qu'il n'existe rien.

1. **`docs/LECONS_A_NE_PAS_REPRODUIRE.md`** - les erreurs à ne pas refaire (mode sombre, points de connexion, URL à vérifier avant liste blanche, copie figée trop tôt, français impeccable...).
2. **`docs/TACHES_VALIDEES.md`** - chercher les autres tâches qui touchent **le même module / bloc / endroit**. Soit les traiter dans le même passage, soit au minimum en tenir compte pour ne pas coder quelque chose qui devra être défait.
3. **`docs/IDEES_A_RECLASSER.md`** - regarder s'il y a des idées, des phrases, des mécanismes à piocher qui enrichiraient ce qu'on est en train de faire (souvent des apports qu'on n'aurait pas retrouvés autrement).
4. **`docs/BRIQUES_COMMUNES.md`** - le registre des composants transverses (source unique + qui l'utilise + dette). Avant de créer un écran / un champ / un composant, vérifier ici s'il existe déjà : si oui, **réutiliser** (le paramétrer au besoin), jamais recopier. Toute duplication qui subsiste est une dette listée, résorbée avec maquette + plan, jamais à chaud. (LECONS section 10, Règle 13.)

Et, s'il existe un doc de conception dédié pour ce chantier (`docs/CHANTIER_*.md`), le lire aussi.

## Vérifications systématiques à chaque nouveau bloc / module / contenu (comme le mode sombre et les accents)

À se poser AU MOMENT de créer le bloc, jamais en re-câblant après coup :

- **Barre de recherche** : ce contenu (fiche, notion, frein, structure, module...) doit-il être trouvable en tapant un mot ? Si oui, ajouter la catégorie **tout de suite** dans `rechercherBaseConnaissances()` (barre de l'accueil, `data/baseConnaissancesERIP.js`) **et** dans `_lexiqueRechercher()` (barre du Lexique) si c'est une fiche Lexique. Décision de Denis (2026-08-29) : on ne veut pas d'un « gros chantier recherche universelle » plus tard — chaque chantier branche sa propre recherche, une fois pour toutes. Le patron « une catégorie = une fonction courte » existe déjà (fait pour les freins à l'étape 6 du chantier freins). **État au 2026-08-29 (étape 16 du chantier Ressources)** : l'accueil fait remonter en direct les freins, les fiches Urgences, les fiches « type de structure » **et tout le reste du corpus Lexique** (groupe `« Dans le Lexique »`, plafond 5, dédoublonné). Donc une nouvelle fiche Lexique ressort **automatiquement** de l'accueil dès qu'elle a un `titre` et des `variantesRecherche` — plus rien à câbler pour ça. Un nouveau type de contenu **non-Lexique** (un module, un catalogue...) a toujours besoin de son propre groupe.
- **Choix révocable** : ce bloc demande-t-il un choix à la personne (département, type, mode, option) ? L'écran/fenêtre qui suit doit offrir **un vrai bouton** pour revenir sur ce choix. Un choix n'est jamais définitif. (LECONS 9.27 ; modèle : `htmlLienChangerDepartement()` + `[data-changer-departement]`)
- **Bouton, pas lien texte** : toute action est un vrai bouton bordé. Les seuls textes cliquables tolérés sont les renvois de vocabulaire internes au Lexique. (LECONS 9.6, 3 récidives)
- **Lexique modifié → `node scripts/checkLexique.js`** en plus de `npm test` : 0 erreur ET 0 avertissement attendus. (LECONS 9.26)
- **Mode sombre** : toute variable de couleur a-t-elle sa valeur `[data-theme="sombre"]` ? (voir LECONS 9.10 / 9.14)
- **Dates affichées en français** (demande impérative de Denis, 2026-10-20) : jour, mois, année (« 20/10/2026 » ou « 20 octobre 2026 »), jamais « 2026-10-20 » à l'écran, dans l'application comme dans l'outil de veille et l'outil de prospection. Le format année-mois-jour reste réservé aux fichiers de données. (LECONS 9.54)
- **Français impeccable** : accents partout, aucun tiret long. (LECONS 0bis)
- **`tel:` / liens externes** : un numéro affiché est-il cliquable sur mobile ? un lien externe prévient-il « vous quittez l'application » ?
- **Territoire** : l'explication dépend-elle du département ? Si oui, filtrer via `demanderDepartementSiInconnu(cb)` (`js/app.js`), jamais un contenu 87 montré à quelqu'un du 24.
- **Présentations, vidéos et diaporama** (décision de Denis, 12/11/2026) : quand un écran, un texte ou un comportement visible change, se demander à la fin du chantier si une capture, une vidéo ou une phrase d'introduction le montre ou en parle : vidéo d'introduction (`video/presentation.mp4` et `.vtt`), diaporama et page d'introduction (`modules/introduction/`, `images/introduction/`), vidéos des modules (`videos/modules/`, scénarios dans `docs/video_presentation/court/scenarios/`), textes d'aide et visite guidée. Si oui, la corriger dans le même chantier ou la noter dans `docs/TACHES_VALIDEES.md` avec la liste de ce qui est touché. Méthode d'audit : extraire des images des vidéos avec ffmpeg et les comparer à l'écran actuel. Cas d'origine : `docs/PLAN_MISE_A_JOUR_PRESENTATIONS_ET_VIDEOS_2026-11-12.md`.
- **Node vs navigateur** : `js/app.js` et les `modules/*/index.js` (DOM) ne passent pas les tests Node → test navigateur obligatoire. (LECONS 9.23)

## Git - workflow de ce dépôt (validé avec Denis le 2026-08-28)

Denis travaille seul sur ce dépôt et veut le travail terminé directement sur `master`.

- Une tâche **terminée ET vérifiée par un vrai test** (pas « ça devrait marcher ») se commit **directement sur `master`**, sans branche, **sans redemander l'autorisation à chaque fois**.
- Créer une branche, ou demander avant de fusionner, **uniquement** si : le changement est gros ou risqué, il n'est pas encore vérifié, c'est un travail en cours que Denis veut relire avant qu'il n'atterrisse, ou Denis le demande explicitement.
- **Ne jamais `push` ni fusionner vers un dépôt distant sans que Denis le demande.**
- Ne pas transformer la question du branchement en friction récurrente : la règle ci-dessus tranche par défaut.

## Nouveau module : ouvert au public seulement quand il est clôturé (décision de Denis, 16/12/2026, consigne 972)

- **Ouvert au public** quand tout est fini et validé, dans cet ordre : les constructions et améliorations, la page de présentation, puis **la vidéo en dernier**. Vidéo jugée bonne, tâche marquée close : alors seulement Claude **propose** la mise en ligne.
- **Avant cela**, le travail peut partir sur GitHub avec d'autres envois, mais le module reste **fermé au public** : tout nouveau module naît derrière un interrupteur (`XXX_OUVERT = false`), sans tuile, sans recherche, sans ligne Nouveautés. Un envoi emporte tout `master` : c'est l'interrupteur qui protège, pas l'attente.
- **Module déjà en ligne** qui reçoit des corrections ou des améliorations : il reste ouvert, les changements sont apportés puis notés (journal, Nouveautés).

## Autres repères déjà établis (voir `docs/LECONS_A_NE_PAS_REPRODUIRE.md`, section 10)

- Après une compression de la conversation, le signaler à la reprise **et relire `CLAUDE.md` + `docs/TRAVAILLER_AVEC_DENIS.md` + le fichier de plan actif** avant de continuer - jamais se fier au seul résumé de compactage (règle 4).
- Jamais de refus silencieux : dire quand une consigne semble entrer en conflit avec l'existant (règle 9).
