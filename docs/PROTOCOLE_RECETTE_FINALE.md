# Protocole de recette finale de l'application (cadrage du 30/11/2026, consigne 638)

Mode A, `[effort : haut]`. Document de cadrage : rien n'est codé ni lancé. Il répond à la question de Denis : « comment s'assurer que tout va bien, qu'il n'y a pas de bugs, et quel est le protocole de fin d'application ? »

## 0. Franchise

Aucun protocole ne garantit « zéro bug ». Il garantit que ce qu'on a pensé à vérifier est vérifié, avec des preuves, et que ce qui reste est connu et écrit. Le verdict final est donc « prêt » ou « pas prêt, pour ces raisons », jamais « sans défaut ».

## 1. Ce qui existe déjà (relevé du code réel le 30/11/2026)

| Axe | Existant | Limite connue |
|---|---|---|
| Tests automatiques | `npm test` : 345 fichiers dans `tests/`, 3 313 verts au dernier relevé ; `node scripts/checkLexique.js` | `js/app.js` (44 321 lignes) et les `modules/*/ui.js` ne sont pas chargés par les tests Node |
| Parcours réels | `scripts/parcours/` (essais de parcours, protocole par carte), rapports du 11/11/2026 | Pas de rejeu complet unique de toutes les cartes à la suite |
| Téléphone | `npm run telephone`, `telephone:parcours`, `telephone:modules` ; audit du 24/11 | Essai sur un vrai téléphone non fait (lot 4, décision de Denis) |
| Contenu et chiffres | Veille, test des adresses du mois, `docs/VERIFICATIONS_A_DATE_FIXE.md`, `outils/taches_programmees.json` | Dépend de la discipline de passage ; aucune synthèse « tout est à jour » |
| Erreurs réelles | Événement Umami `erreur_js` (`js/app.js` lignes 44 et 54) | Un événement n'est lu que si quelqu'un le regarde : aucune routine de lecture |
| Sécurité du texte saisi | `echapperAttribut` (380 usages), 126 `innerHTML` dans `app.js` | Aucun test dédié (aucun fichier `tests/` sur l'échappement) ; non contrôlé systématiquement |
| Accessibilité | 52 `role=`, 68 `aria-label`, 2 `aria-live` ; chantier mis en pause le 11/09/2026 | Pas de lien d'évitement, pas de test clavier ni lecteur d'écran |
| Autres navigateurs | Playwright (navigateur sans fenêtre) | Un seul moteur testé ; Safari et Firefox jamais joués |

## 2. Le protocole proposé : six axes, un verdict

Chaque axe a une commande ou un geste, un seuil, et un résultat écrit dans `docs/RAPPORT_RECETTE_<date>.md`. Verdict global : « prêt » seulement si les six axes passent leur seuil ; sinon « pas prêt », avec la liste précise des points bloquants.

1. **Tests automatiques** : `npm test` et `node scripts/checkLexique.js`. Seuil : 0 échec, 0 erreur, 0 avertissement. Preuve : sortie collée dans le rapport. `[effort : bas]`, existe déjà.
2. **Parcours réels rejoués (FAIT le 30/11/2026, lanceur `node scripts/recette/lancerRecette.js`, `--rapide` pour 375 et 1280 en clair seulement)** : lancer tous les parcours de toutes les cartes de l'accueil avec de vrais clics, aux largeurs 375, 768 et 1280, en mode clair et sombre, avec les contrôles automatiques de `docs/CHANTIER_AUDIT_TOUTES_CARTES_2026-10-26.md` (tiret cadratin, mot « IA », visage, débordement, contraste). Seuil : 0 bouton mort, 0 débordement, 0 impasse. À faire : un lanceur unique qui enchaîne l'existant. `[effort : moyen]`.
3. **Appareils et navigateurs (partie automatique FAITE le 30/11/2026 : Firefox et WebKit via `--moteur`, 44 sur 44 chacun ; reste le vrai téléphone par Denis)** : Chrome et Edge (déjà couverts), plus Firefox et un moteur de type Safari via Playwright (installation à vérifier), plus un vrai téléphone par Denis (liste de dix gestes, `[effort : bas]` pour lui). Seuil : les parcours clés (CV, lettre, disquette, recherche) passent partout. `[effort : moyen]`.
4. **Accessibilité de base** : clavier seul (tabulation, ordre, focus visible), un lecteur d'écran sur trois parcours, contrastes, zoom à 200 %, lien d'évitement. Seuil : chaque parcours clé est faisable au clavier, aucun bouton sans nom accessible. C'est la reprise du chantier en pause : décision de Denis requise (voir D3). `[effort : haut]`.
5. **Sécurité des saisies et des fichiers (FAIT le 30/11/2026, `node scripts/recette/essaiSecurite.js`)** : un jeu de textes piégés (balises, guillemets, très longs, accents, émojis) saisi dans chaque champ libre ; dépôt de fichiers de mauvais format, vides, énormes, corrompus ; relecture d'une disquette modifiée à la main ; liens externes (avertissement « vous quittez l'application », `noopener`). Seuil : aucun texte saisi n'est interprété comme du code, aucun fichier mauvais ne fige l'écran, message simple et rassurant à chaque refus. Un test automatique d'échappement reste à écrire. `[effort : haut]`.
6. **Exactitude des contenus** : tâches programmées toutes à jour ou datées ; test des adresses du mois lancé depuis moins de 31 jours ; chiffres datés (Smic, inflation) vérifiés ; relecture des erreurs `erreur_js` des 30 derniers jours (Umami) ; registre `docs/ERREURS_ET_BUGS.md` sans bug ouvert bloquant. `[effort : bas]`, mécanique.

## 3. Rythme

- **Recette complète** : avant chaque ouverture d'un nouveau module au public, et une fois avant la « version finale ».
- **Recette allégée** (axes 1, 2 pour les cartes touchées, 6) : à chaque fin de chantier.
- **Routine** : lecture mensuelle des erreurs réelles, avec le test des adresses du mois.

## 4. Ce que Claude fait, ce que Denis fait

- **Claude opère** : lanceur, rapport, tests, parcours, corrections des défauts trouvés (règle « un défaut trouvé se corrige dans le même passage »).
- **Denis décide et essaie** : le vrai téléphone, un lecteur d'écran si possible, lecture du verdict, arbitrage des points bloquants.

## 5. Ce qui est simple, risqué, imprévu

- **Simple** : axes 1 et 6 (déjà outillés), lanceur unique de l'axe 2 (reprise de l'existant).
- **Risqué** : axe 4 (le correctif peut toucher beaucoup d'écrans dans `app.js`, risque de régression ; grep sur tout le dépôt obligatoire) et axe 5 (un défaut trouvé peut imposer de reprendre l'échappement à plusieurs endroits).
- **Imprévu possible** : moteurs Firefox et Safari non installables sur le poste ; dans ce cas, le dire et garder Chrome et Edge plus le vrai téléphone.

## 6. Décisions à trancher par Denis

- **D1** : cadre retenu en six axes, ou on retire un axe ?
- **D2** : ordre de réalisation. Recommandation : 1 et 6 (documenter, déjà outillé), puis 2 (lanceur unique), puis 5 (sécurité), puis 3, puis 4.
- **D3 (TRANCHÉE par Denis le 30/11/2026 : pause + petit lot)** : l'accessibilité technique reste en pause (aucune demande du terrain). Le confort visuel (roue : thème, daltonien, confort de lecture, taille, police) existe déjà. Petit lot fait le même jour sur la roue seulement (états annoncés `aria-pressed`, panneau nommé, `aria-expanded`, touche Échap). L'axe 4 se réduit donc à : vérifier la roue au clavier et à l'écran. **Mise à jour du 30/11/2026 (décision de Denis, consigne 643)** : l'accessibilité technique de base devient une vérification automatique de routine (`npm run recette:accessibilite`, voir `docs/PROTOCOLE_ROBUSTESSE_DANS_LE_TEMPS.md` §5) ; premier passage fait, défauts réels corrigés, une seule réserve écrite (sauts de niveau de titres).
- **D4** : disponibilité de Denis pour le vrai téléphone et une relecture de verdict.

## 7. Verdict de ce cadrage

NON APTE AU MODE NUIT : D1 à D4 ne sont pas tranchées. Les axes 1, 2 et 6 pourraient être codés sans autre décision une fois D1 et D2 validées.
