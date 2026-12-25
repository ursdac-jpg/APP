# Des suggestions de métiers réalistes : méthode à valider (25/12/2026)

**La règle proposée n’est pas codée.** Ce document dit ce que l’application fait aujourd’hui, ce qui a été mesuré, ce qui est proposé, et les quatre décisions qui vous reviennent.

## En bref

L’application n’a pas la même règle partout. Sur « Mon projet », le niveau d’études compte. Dans « Partir de vos envies », il ne compte pas : une personne sans diplôme reçoit souvent des métiers à Bac + 5. Et un loisir seul suffit à produire une liste de métiers, parfois absurde.

**Proposition : une seule règle pour tous les chemins**, qui range les métiers selon le chemin à parcourir, sans rien cacher et sans changer les pourcentages.

## 1. Aujourd’hui

| Chemin | Niveau d’études | Expérience | Loisirs | Refus de la personne | « Pourquoi ce métier » |
|---|---|---|---|---|---|
| « Mon projet » (« Proches de votre profil ») | Oui : un métier trop haut descend | Oui | Oui, au même poids qu’une compétence | La croix retire le métier, ici seulement | Oui |
| Explorer, « Chercher un métier » | Seulement si la personne le choisit ; il fait descendre | Non | Non | Conditions difficiles, petit poids | Oui |
| Explorer, « Partir de vos envies » | **Non** (écrit sur la carte ; un bouton « Grouper par niveau d’accès », éteint au départ) | Non | Non | « Ce que je veux éviter » divise le pourcentage par deux | Oui |
| Explorer, questionnaire | Non, choix assumé ; filtre possible dans « Ma synthèse » | Non | Non | Non | Oui |

Deux autres points :
- Les avis « Ça me va / À vérifier / Pas pour moi » de la fiche métier ne jouent sur aucune suggestion.
- 135 métiers sur 1 925 n’ont pas de niveau d’accès connu. Sur « Mon projet », ils ne sont jamais abaissés.

## 2. Ce qui a été mesuré

Mesure refaisable : `node scripts/auditSuggestions/sansDiplomeEtLoisirs.js` (150 personnes simulées sans diplôme, leurs choix pris sur un métier accessible sans diplôme).

**Constat 1 : le niveau, selon le chemin.**

| Personne sans diplôme | « Mon projet » | « Partir de vos envies » |
|---|---|---|
| Propositions à Bac + 2 ou plus, dans les dix premières | 0 % | **19 %** |
| Personnes qui en reçoivent au moins une | 0 % | **59 %** |
| Niveau non précisé | 16 % | 9 % |

Exemple réel : choix « accompagner, conseiller, former, des clients, des familles ». Dans les cinq premières propositions : Sexologue (Bac + 5) et Psychanalyste (Bac + 5).

**Constat 2 : un loisir seul produit une liste.**

| Seul loisir indiqué, sans diplôme | Premières propositions (« Mon projet ») |
|---|---|
| Musique | Acteur de complément 41 %, Auteur-compositeur-interprète 41 %, Humoriste 40 % |
| Arts martiaux | Monteur en orfèvrerie 42 %, Opérateur de traitement thermique 41 %, Polisseur en bijouterie 40 % |
| Dessin | Pâtissier 32 %, Auteur-compositeur-interprète 32 % |

L’application ne sait pas si la personne pratique le loisir depuis dix ans ou depuis deux séances. C’est exactement le cas « chef d’orchestre » que vous avez décrit.

**Constat 3 : un refus ne vaut que là où il a été donné.** Un métier retiré sur « Mon projet » peut revenir dans « Explorer les métiers ».

## 3. La méthode proposée

**Règle 1. Trois groupes, jamais de métier interdit.** Les pourcentages ne changent pas. L’ordre à l’intérieur d’un groupe ne change pas. « Partir de vos envies » a déjà un bouton « Grouper par niveau d’accès » (« Sans diplôme ou formation courte », « Bac à bac + 2 », « Bac + 3 et plus »), mais il est éteint au départ et ne tient pas compte du niveau de la personne. La proposition : partir de cet existant, le rapporter au niveau de la personne, et l’afficher d’office.
- **Accessibles avec votre niveau.**
- **Avec une formation** : un niveau au-dessus du vôtre. Sans diplôme : les métiers au niveau CAP ou Bac, souvent préparés par un titre professionnel.
- **Avec des études plus longues** : replié, à ouvrir si la personne le veut.
- Les métiers sans niveau connu sont dits « niveau à vérifier ».
- Une expérience déjà faite dans le même domaine rapproche le métier d’un groupe.
- Si la personne n’a indiqué aucun niveau, une seule question est posée sur la page. Sans réponse, pas de groupes : le niveau reste écrit sur chaque carte.

**Règle 2. Un loisir ne fait pas un métier.** Un loisir ne compte dans les propositions que si la personne dit le pratiquer régulièrement depuis longtemps. Les métiers qui en viennent sont alors à part, sous « Idées liées à vos loisirs ». Comme dans « Explorer les métiers », pas de liste sous trois choix. Les loisirs restent sur le CV comme aujourd’hui.

**Règle 3. Un refus vaut partout.** Un métier que la personne écarte disparaît des propositions des quatre chemins et se retrouve sous « Écartés par vous », avec un bouton pour le reprendre. Un avis « Pas pour moi » sur une ligne de la fiche (un horaire, une tâche) ne retire aucun métier, comme la fiche le promet. L’application peut seulement proposer d’ajouter ce point à « Ce que je veux éviter ».

**Règle 4. Dire pourquoi, sur chaque carte** : les choix retrouvés, le niveau demandé, la mention « métier réglementé » quand elle s’applique. Jamais la liste de ce qui manque à la personne (vos consignes 448 et 451).

**Règle 5. Une seule fonction pour les quatre chemins**, pour qu’ils ne se contredisent plus.

## 4. Avant et après, sur l’exemple réel

**Aujourd’hui** (« Partir de vos envies ») : Sophrologue 60 %, Graphothérapeute 56 %, Conseiller conjugal et familial 44 %, Sexologue 44 %, Psychanalyste 44 %.

**Avec la règle 1** (mêmes pourcentages) :
- Accessibles avec votre niveau : Sophrologue 60 %, Comportementaliste animalier 33 %.
- Avec une formation : Conseiller conjugal et familial 44 %, Éducateur canin 44 %, Éducateur en locomotion 40 %.
- Avec des études plus longues (replié) : Sexologue, Psychanalyste, Psychologue, Psychiatre.
- Niveau à vérifier : Graphothérapeute, Ministre du culte.

Cet exemple montre aussi ses limites : « Ministre du culte » reste dans la liste. Le rangement par niveau ne corrige pas une proposition mal reliée aux choix. C’est un deuxième travail, à mener après : relire les métiers dont le niveau est inconnu et ceux qui sortent souvent sans raison claire.

## Déjà corrigé la nuit du 25/12/2026 (des erreurs, pas des choix)

- 21 fiches écrites à la main rattachaient mal un métier : vigneron et apiculteur classés « construire », vétérinaire rattaché aux « patients » (humains), infirmier et aide-soignant sans « patients », ouvrier agricole sans la culture des plantes, métiers animaliers sans animaux.
- « Angiologue » (un médecin) était noté au niveau Bac : il est rangé avec les études longues.
- Les explications « Vous vous verriez travailler... » sortaient parfois cassées (« travailler aliments », « reagir urgence »).

Exemples à regarder avant de décider : `docs/EXEMPLES_SUGGESTIONS_2026-12-25.html` (les listes d’aujourd’hui à côté des listes proposées).

**Ce que les exemples montrent aussi** : un loisir ne donne aujourd’hui que des qualités générales (persévérance, sécurité). Même pratiqué dix ans, le judo ne mène jamais à l’encadrement sportif. La décision B demande donc aussi un tableau « loisir vers métiers », à écrire ensemble.

## 5. Vos quatre décisions (validées le 25/12/2026 : les quatre recommandées)

**Décision A : comment tenir compte du niveau ?**
1. **Trois groupes selon le niveau de la personne, affichés d’office (Recommandé).** Apport : la personne voit d’abord ce qui est à sa portée, sans que rien lui soit interdit. Risque : un écran un peu plus long ; il faut demander le niveau ; il faut une maquette.
2. Garder une seule liste et faire descendre les métiers trop hauts, comme sur « Mon projet ». Apport : peu de travail. Risque : la personne ne comprend pas pourquoi un métier est descendu, et les pourcentages changent.
3. Ne rien changer : le niveau reste écrit sur la carte et le bouton de groupes reste à toucher. Apport : aucun travail. Risque : les propositions à Bac + 5 continuent.

**Décision B : les loisirs ?**
1. **Seulement si la pratique est ancienne et régulière, à part (Recommandé).** Apport : le judo depuis dix ans peut mener à l’animation sportive ; deux cours de musique ne mènent à rien. Risque : une question de plus.
2. Les loisirs ne comptent jamais pour les métiers. Apport : le plus simple et le plus sûr. Risque : une personne sans expérience mais passionnée de longue date ne le verra pas reconnu.
3. Ils comptent, mais beaucoup moins. Apport : aucune question en plus. Risque : avec un loisir seul, la liste reste aussi absurde.

**Décision C : le questionnaire aussi ?** Aujourd’hui le niveau n’y joue jamais, et vous l’aviez voulu.
1. **Oui, mais en groupes seulement (Recommandé)** : l’ordre donné par les réponses reste le même dans chaque groupe. Apport : la même règle partout. Risque : revenir sur votre choix précédent.
2. Non. Apport : le questionnaire reste une exploration libre. Risque : il peut proposer d’emblée des métiers très éloignés.

**Décision D : le refus partagé ?**
1. **Oui, partout, avec « Écartés par vous » (Recommandé).** Apport : la personne n’a pas à refuser deux fois. Risque : c’est la partie la plus délicate (plusieurs écrans et la sauvegarde sur disquette).
2. Plus tard. Apport : le reste arrive plus vite. Risque : un métier refusé peut revenir.

## 6. Comment je le ferais

1. Une maquette des trois groupes et de la carte « pourquoi », avant tout code.
2. Règle 1 et règle 4 : les données existent déjà. Simple.
3. Règle 2 : une question nouvelle, donc la sauvegarde à adapter. Moyen.
4. Règle 3 : plusieurs écrans. Délicat, à faire en dernier.
5. À chaque étape : la mesure ci-dessus est relancée et des tests sont ajoutés.

## 7. Ensuite, avec les données de France Travail

- Le retour à l’emploi par métier et par département (en cours de récupération) pourra être **affiché** sur les fiches. Il ne devrait pas servir à classer : il parle des autres, pas de la personne.
- Pour dire quel titre professionnel mène à un métier, la fiche ne suffit pas (43 métiers sur 1 923 en parlent). La liste officielle des titres (répertoire des certifications de France Compétences) le permettrait. Il faudrait la télécharger : je vous le demanderai avant.
