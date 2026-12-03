# Garder l'application robuste dans le temps : qui lance quoi, quand

Fichier vivant (sans date dans le nom). Écrit le 30/11/2026 à la fin de la recette finale (`docs/PROTOCOLE_RECETTE_FINALE.md`, `docs/RAPPORT_RECETTE_2026-11-30.md`). Décision de Denis (consigne 643) : Claude pilote, Denis décide et lit les résultats.

Principe : **tout ce qu'une machine peut vérifier se vérifie par une commande, à un rythme fixe ; Denis ne fait que ce qu'une machine ne peut pas faire** (lire Umami, essayer sur son téléphone, dire si c'est clair pour le public).

## 1. Le rythme

| Quand | Quoi | Commande | Durée | Seuil pour continuer |
|---|---|---|---|---|
| Avant chaque commit | Tests automatiques | `npm test` (et `node scripts/checkLexique.js` si le Lexique change) | 1 à 2 min | 0 échec (déjà la règle de `CLAUDE.md`) |
| Après toute correction d'une erreur réelle | Son cas rejoué | `npm run recette:erreurs` (ajouter le cas dans `scripts/recette/essaiErreursReelles.js`, même commit) | 10 s | 0 écart |
| Avant chaque envoi sur le site en ligne | Parcours réels, version rapide | `npm run recette:rapide` | environ 15 min | 0 écart, 0 non joué |
| Si on a touché l'écran « La mise en page » du CV en plein écran | Empreinte avant/après (référence dans `scripts/recette/references/pleinEcranCv_*.json`, `MOTEUR=firefox` ou `webkit` pour les autres moteurs ; `node scripts/recette/essaiPleinEcranCv.js ecrire` seulement quand le changement est voulu) | `npm run recette:cv` | 3 min | PASSE (31 étapes identiques) |
| Après la mise à jour d'une fiche de « Comprendre le cadre » qui cite un mot du Lexique (et une fois par mois) | Le mot du Lexique dit-il la même chose que la fiche ? (fiche plus récente, chiffre absent de la fiche) | `npm run lexique:fiches` (même liste dans l'outil de veille, section « Le Lexique », filtre « Mots dont une fiche liée est plus récente ») | moins d'une minute | ne bloque jamais ; chaque mot signalé se revérifie sur la source officielle puis se met à jour par l'outil |
| Si on a touché une saisie, un import, une sauvegarde | Essai de sécurité | `npm run recette:securite` | quelques min | verdict PASSE |
| Une fois par mois (voir 2) | Recette complète, autres navigateurs, téléphone simulé, accessibilité technique | `npm run recette:complete`, `npm run recette:moteurs`, `npm run recette:telephone`, `npm run recette:accessibilite` | environ 1 h 30 en tout, sans surveillance | 0 écart partout |
| Une fois par mois | Lecture d'Umami (par Denis) | voir 3 | 10 min | voir 3 |
| Quand Denis a le temps | Essai sur un vrai téléphone | fiche `docs/ESSAI_TELEPHONE_2026-11-25.md` | 20 min | rien de bloquant (voir 4) |

Un écart n'est jamais « laissé pour plus tard » en silence : il est corrigé dans le même passage, ou, si c'est un vrai choix, présenté à Denis avec une recommandation (règle de `CLAUDE.md`).

## 2. La recette du mois : une tâche programmée

Une tâche « Recette mensuelle de robustesse » est inscrite dans `outils/taches_programmees.json` (première date : 31/12/2026). La commande `/app` la signale quand la date est atteinte. À chaque passage : lancer les commandes du tableau, lire les rapports écrits dans `docs/RAPPORT_RECETTE_PARCOURS_<date>*.md`, corriger, puis re-programmer la suivante un mois plus tard (modifier la date, jamais supprimer la tâche).

## 3. Lire Umami chaque mois (Denis)

Le suivi ne compte plus les essais faits sur le poste de développement (filtre posé dans `index.html`, 30/11/2026) : ce qui s'affiche vient du site en ligne.

Ouvrir, sur 30 jours, les événements suivants (même filtre que dans Umami : `events?date=30day&event=eq.<nom>`) : `erreur_js`, `erreur_import`, `erreur_generation_document`, `erreur_sauvegarde`, `bilan_depot_erreur`, `bilan_extraction_fusionnee_echec`, `csa_ecriture_erreur`.

- **Vide** : rien à faire.
- **Des occurrences** : relever la date de la dernière, le nombre, et pour `erreur_js` le message, le fichier, la ligne et la page. Les transmettre à Claude, qui reproduit, corrige et ajoute le cas à `essaiErreursReelles.js`.
- Une erreur dont la dernière occurrence est ancienne et qui ne revient pas est classée « ancienne version », sans action.
- `erreur_import` (réponse de l'assistant illisible) n'est pas un bug de l'application : c'est un indicateur. Si le nombre monte, le prompt concerné est à revoir (par Denis).

Lecture faite le 30/11/2026 : voir `docs/RAPPORT_RECETTE_2026-11-30.md`.

## 4. Ce qui n'est vérifié que par Denis, et comment on le tient

- **Vrai téléphone** : décision de Denis le 30/11/2026 : on part du principe que ça fonctionne ; les points non vérifiés (vrai clavier, coller depuis une autre application, rangement du fichier de la disquette, ouverture d'un PDF dans la visionneuse, onglet déchargé pendant l'absence chez l'assistant) sont des **réserves écrites**, pas des conditions. Un retour d'utilisateur ou un essai de Denis qui en infirme une est traité comme n'importe quelle erreur réelle (cas ajouté à `essaiErreursReelles.js`).
- **Clarté pour le public** : ton, mots, lisibilité. Aucun outil ne la mesure ; Denis l'essaie à chaque module, comme aujourd'hui.

## 5. Accessibilité : ce que nous entendons par là, et ce que nous ne faisons pas

Le mot recouvre trois choses différentes ; le malentendu venait de là.

1. **Simple et rassurant pour un public fragile** (c'est ce que Denis veut dire) : mots simples, un geste à la fois, jamais de jargon, jamais de diagnostic sur la personne, grands boutons, rien qui fait peur. C'est la règle de tous les jours de `CLAUDE.md`. **Il n'y a pas de chantier à ouvrir** : cela se contrôle à chaque module, par Denis.
2. **Accessibilité technique de base** (ce dont un lecteur d'écran et le clavier ont besoin pour fonctionner) : chaque bouton et chaque champ a un nom, la langue est déclarée, les titres se suivent, le focus se voit, le contraste est suffisant, les cibles tactiles font 44 px. **C'est automatisable et c'est fait** : `npm run recette:accessibilite` (écrans des parcours réels) plus le contraste et les mesures du téléphone déjà joués à chaque écran. Seuil : 0 écart sur N1 à N4, N6 à N9, rejoué chaque mois. Ce n'est plus un chantier mais une vérification de routine ; un écart se corrige dans le passage.

   **État mesuré le 30/11/2026 (179 écrans, 14 parcours)** : premier passage avec 82 champs sans nom, 463 éléments cliquables sans accès clavier, 168 focus invisibles. Corrigés le jour même : contour de focus visible sur les boutons, les champs et les cartes d'accueil ; en-têtes de blocs repliables, cartes à cocher, cartes de versions de la lettre, croix et pastilles modifiables atteignables au clavier (Tab, puis Entrée ou Espace) ; chaque champ sans étiquette reçoit un nom (`nommerChampsSansEtiquette`) ; zones de toucher de 44 px sur téléphone. **Réserve écrite, connue et acceptée : N5, sauts de niveau de titres** (par exemple un titre de niveau 1 suivi d'un niveau 4) sur environ 75 écrans. Cela ne gêne que la navigation par titres d'un lecteur d'écran ; le corriger change la taille des titres, donc demande un accord de Denis et une maquette. À traiter seulement si un retour d'utilisateur ou un partenaire le demande.
3. **Conformité formelle** (audit RGAA ou WCAG complet avec lecteur d'écran réel, déclaration d'accessibilité) : **hors périmètre**, sauf si un partenaire l'exige par écrit. Dans ce cas : un audit unique, confié à une personne qui utilise un lecteur d'écran, avec Claude pour corriger ce qu'elle relève.

Le « Mode navigation accompagné ou autonome » reste une idée de produit (couche 1), dans `docs/IDEES_A_RECLASSER.md`, hors robustesse.

## 6. Mise en ligne : un point à connaître

Le site est servi par GitHub Pages (`https://ursdac-jpg.github.io/APP/`). Après un envoi, pendant une dizaine de minutes un navigateur peut garder d'anciens fichiers et en recevoir de nouveaux : c'est la cause probable de deux erreurs vues dans Umami sur la page Nouveautés (« reading 'couleur' », « g is not defined »), dont la dernière date de plus de deux jours. Rien à faire pour l'instant ; si de telles erreurs reviennent juste après un envoi, la correction est de numéroter les adresses des fichiers dans `index.html` (décision de Denis à ce moment-là).

## 7. Si on veut aller plus loin (non fait, à décider)

- **Lancer `npm test` automatiquement à chaque envoi sur GitHub** (fichier de workflow). Seuls les tests Node s'y exécutent (les parcours réels demandent Playwright, installé sur le poste de Denis). Gain : une alerte si un envoi casse un test. Demande un accord de Denis (c'est un ajout au dépôt distant).
