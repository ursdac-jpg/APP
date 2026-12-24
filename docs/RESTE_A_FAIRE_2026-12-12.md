# Ce qui reste à faire : liste vérifiée et analysée le 12/12/2026

> **Périmé (24/12/2026)** : la seule liste à jour est `docs/RESTE_A_FAIRE_2026-12-24.md`.

Faite à partir du dépôt (historique Git, code, fichiers de suivi), pas de la mémoire. C'est la seule liste à jour. Elle prime sur les états du registre `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md`.

## 1. Décision de Denis du 12/12/2026 : ce qui est clos

- **Tout ce qui date d'octobre et de novembre 2026 est clos**, définitivement, sauf dysfonctionnement à corriger. Appliqué dans le registre des consignes (505 consignes sans état clair viennent d'être marquées, 101 l'étaient déjà) et dans la liste de tâches validées (33 lignes « à faire » ou « en cours »).
  Exceptions gardées ouvertes parce que ce sont des règles de travail permanentes, pas des tâches : consignes C1, 38, 51 et 207 (noter chaque consigne, corriger tout de suite, tenir les fichiers à jour).
- **Les tâches marquées ouvertes mais déjà réalisées sont closes** (24 consignes, preuves dans le registre : commits, texte absent du code, etc.).
- La clôture vaut décision, pas preuve de réalisation. **Correction du 12/12/2026 après vérification dans le code** : mon premier relevé disait à tort que l'import du ROME n'était pas branché. Il l'est : `data/metiersRome.js` (1 789 fiches) est chargé par l'application et sert à « Explorer les métiers » ; les phases 1 à 4 ont été faites le 12/11/2026 (les anciennes lignes « phase 2 à faire » de la liste de tâches étaient des doublons périmés).
  Closes sans avoir été réalisées, au sens strict (état corrigé le 12/12/2026 après les réponses de Denis) : (a) ROME : la veille semestrielle est maintenant PROGRAMMÉE (tâche du 10/05/2027, consigne 821) ; les 489 phrases de compétences ne sont PAS inutilisées (elles servent déjà dans « Ce que fait ce métier »), reste à voir où les montrer en plus (consigne 822) ; la « phase 5 » (CV sans assistant, consignes allégées, enrichissement à la main) était déjà faite pour l'essentiel (consigne 823) ; (b) « Bien utiliser l'IA » : la saisie par mots existe dans le chemin 2 (« Aucun ne convient » compris) ; ne sont pas faits l'élargissement à huit familles et soixante situations, ni l'essai de reconnaissance sur trente phrases réelles : avis professionnel donné le 12/12/2026, décision de Denis attendue ; (c) Magasins : le filtre « Magasins relevés à valider » existe dans l'outil de veille ; restent la validation des fiches relevées et la découverte de nouvelles enseignes ; (d) étape 2 de la saisie d'un métier hors répertoire, relectures et essais de prompts d'octobre, flèche « Remonter » des pages très longues (vue par Denis, réglée), décisions des consignes 294, 322 et 395.

## 2. Ce qui reste, analysé

Légende : **Nécessaire** = si on ne le fait pas, un défaut ou un manque réel reste pour les personnes. **Nature** = amélioration, correction, régression possible.

| # | Tâche | Nécessaire ? | Déjà fait ? | Nature et risque | Recommandation |
|---|---|---|---|---|---|
| 1 | Essai réel du mode simple du CV par Denis (ordinateur et téléphone) | Oui : valide trois jours de code et débloque les films et l'aide | Non (code et tests faits) | Validation, aucun risque | **Le faire en premier.** |
| 2 | Refaire le film « Voir les réglages du CV » (il ne vaut plus que pour « Plus d'options »), l'aide « La mise en page », l'introduction du mode simple (consignes 762, 775 b et c) | Oui : sinon l'aide et le film décrivent un écran qui a changé | Non | Mise à jour, aucun risque pour l'application | Après l'essai (#1). Je prépare la liste exacte des phrases d'aide à corriger avant de tourner. |
| 3 | Le mot « module » dans les films et leurs résumés (52 occurrences dans `data/resumesVideos.js`, plus la voix) (consigne 803) | En partie : c'est un mot technique pour votre public, mais ce n'est pas un défaut bloquant | Non | Cohérence de vocabulaire ; changer seulement le texte afficherait une phrase différente de la voix | **Ne pas refaire 91 films pour un mot.** Corriger texte et voix ensemble chaque fois qu'un film est de toute façon refait (#2), sans y revenir en lot. |
| 4 | Cohérence d'ensemble sur téléphone dans tous les modules (consigne 775 e) | Utile, pas urgent : le travail fait couvre les écrans les plus chargés | Partiellement (dépôt, « Comprendre le cadre », trois écrans, Cohérence) | Amélioration large ; risque de régression moyen car elle touche des mécanismes partagés | Seulement après #1 et #2, par petits lots (un module à la fois, même mécanisme, jamais une copie), avec test à 375 px. |
| 5 | Rendu Word des modèles tirés (liste de tâches validées) | Peu : le PDF est la référence et l'avertissement « Word ne reproduit pas tout » existe | Avertissement oui, contrôle non | Vérification ; aucun gain pour la majorité | **Ne pas faire un contrôle complet.** Si vous le souhaitez : un échantillon de cinq modèles. |
| 6 | Rendre « Plus d'options » plus visible | Probablement non : le bouton est plein et bleu sur les images du film | Oui (bouton plein) | Amélioration facultative | Attendre votre essai (#1) ; ne rien changer avant. |
| 7 | « Mise en page » du mode simple sans calcul des suggestions de placement | Non : aucun effet visible | Non | Optimisation interne ; risque de régression réel dans le calcul de mise en page | **Abandonner.** Gain nul, risque non nul. |
| 8 | Flèche « Remonter » qui ne doit pas masquer « Valider le CV » sur téléphone | Oui, c'était une vérification | **Oui, vérifié** sur les images du film téléphone du 12/12 : la flèche est au-dessus de la barre du bas | Vérification terminée | **Clore.** |
| 9 | Compositions de formes : « une trentaine, un seul objet, foncer, poubelle » (consigne 767) | Non, déjà couvert | **Oui** : ligne Nouveautés du 09/12 « 60 compositions », outil « Foncer » | Terminé | **Clore.** |
| 10 | Vérifier les 2 400 numéros de téléphone du sas (consigne 749) | Oui sur le fond : un faux numéro fait perdre du temps à une personne fragile | Règle déjà posée pour Montpon : information d'annonce de moins d'un an tenue pour fiable, entreprise fermée jamais reprise | Qualité des données ; pas de régression | Pas de contrôle un par un. **Recommandation : ne montrer « Appeler » que pour un numéro daté de moins d'un an ou venu d'une source officielle**, les autres restent sans bouton. Constat dans le code : le bouton « Appeler » (`modules/mon-territoire/logique.js`, ligne 540) s'affiche pour tout numéro saisi, sans condition de date : ce n'est donc pas encore le cas. |
| 11 | Questionnaire « Retour sur votre expérience » (Google Forms ancien, d'août) | Oui si vous attendez des retours de testeurs : il ne parle pas des modules actuels | Non | Amélioration ; sans risque pour l'application | Le refaire ensemble, **après** l'essai du mode simple, en une séance. |
| 12 | Piste `data.inclusion` pour « Près de chez moi » (septembre) | Non : piste jamais cadrée, dépendance à un service externe dans une application statique | Non | Nouveau chantier, risque élevé | **Abandonner** (garder l'idée dans le fichier d'idées). |
| 13 | Mode « accompagné » ou « autonome » (août) | Non à court terme | Non | Gros chantier d'accessibilité ; le projet est en mode entretien | **Laisser en réserve**, comme décidé le 30/11. |
| 14 | Découpage de `js/app.js` | Non | Clos par décision de Denis le 01/12/2026 (le fichier fait 45 765 lignes, sans conséquence visible) | Risque de régression très élevé, aucun gain visible | **Ne pas rouvrir.** |
| 15 | Tâches datées : CSP (15/12 puis 29/12), chiffres (vers le 18/12), budget 2027 (vers le 21/12), recette du 31/12, fiches du 05/01, CPF du 08/01, puis janvier à octobre | Oui : ce sont des contenus légaux et chiffrés qui vieillissent | Préparées pour le CSP | Maintenance | **Les garder**, une par une aux dates (liste complète dans `outils/taches_programmees.json`). |

## 3. Ce qui n'est PAS une régression

Rien de ce qui reste ne repose sur un défaut constaté dans l'application. Les seuls risques de régression viennent de trois éléments à ne pas lancer : #4 sans précaution, #7 et le découpage (#14).

## 4. Réponses de Denis du 12/12/2026 (consignes 819 à 823)

Points 1 à 15 : voir la consigne 819. Suites : numéros de téléphone du sas (consigne 820, tâche du 15/09/2027) ; veille du ROME tous les six mois (821, tâche du 10/05/2027) ; phrases de compétences (822, audit puis maquette) ; phase 5 du ROME périmée (823).

## 5. Suite du 12/12/2026 au soir (ordre des priorités, consignes 827 et 828)

- **Film « Voir les réglages du CV » : contrôlé, à refaire** (priorité 3). Le film du 05/12 dit « Style rapide » (devenu « Au hasard »), montre « Composition » (devenu « En-tête ») et « Les plus pertinentes » (devenu « Les plus utiles »), et ne montre ni le passage par « Plus d'options » ni les boutons « Voir cette partie en vidéo » (extraits de ce même film). Le scénario se rejoue en entier après un clic sur « Plus d'options » : reprise simple (ordinateur et téléphone).
- **Priorité 1** : aucune tâche à date n'est encore échue. Dates estimées corrigées : chiffres localisés au 08/01/2027, salaires par département au 27/08/2027. Métiers en tension : annonce du 19/11/2026 notée dans la tâche du 05/01.
- **Sas** : validé par Denis ; vérifié (ce qui reste dans les fichiers est déjà publié ou sert de trace).
- **Deux mesures de « Bien utiliser l'IA »** : CLOS, en ligne le 12/12/2026 (consigne 830) ; bilan programmé le 12/03/2027.
- **Restent** : 489 phrases (audit puis maquette), numéros « vérifiés » (plan et maquette), film à refaire, points facultatifs de la priorité 4, premier lancement de la tournée de Claude (Denis, sur l'autre compte ; la construction est close depuis le 12/12/2026).
- **Mise à jour** : le film « Voir les réglages du CV » est refait, mis en ligne et CLOS le 12/12/2026 (consigne 831).
- **Mise à jour** : entrée en structure d'insertion (prescription) corrigée, mise en ligne et CLOSE le 12/12/2026 (consigne 832). Numéros : signe public abandonné, tri dans l'outil de veille à valider (consigne 833).
- **Mise à jour** : numéros de téléphone (consignes 820 et 833) : tri construit dans l'outil de veille, mis en ligne et CLOS le 12/12/2026 ; reste à Denis de cliquer « Tenir pour bons » dans son outil.
