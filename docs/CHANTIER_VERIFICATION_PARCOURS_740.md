# Vérification d’ensemble des parcours (consigne 740 b) : reprise

Écrit le 08/12/2026, à la limite d’utilisation d’un compte. Effort : haut, mode B.

## La demande de Denis (consigne 740)
Vérification très précise et très rigoureuse de tous les parcours : incohérences, régressions, clics qui ne marchent pas ; ce que fait « Retour » après un saut par la barre ; s’il y a un « Continuer » et ce qu’il fait. Les fonctions nouvelles ne doivent pas gêner l’usage général. (a) est tranché : le chemin « Vous êtes ici » reste tel quel, ne pas reproposer.

## Fait
- Recette complète (22 parcours, 375 et 1280, clair) : 40 passages sur 44 sans écart ; les 4 autres venaient d’un seul bouton de 36 px (corrigé).
- Balayage des barres d’étapes sur les parcours du protocole (1280) : aucune erreur de page, rechoisir un chemin de « Reprendre mon CV » redonne tout le travail.
- Corrigé : bouton « Voir le texte envoyé » à 44 px sur téléphone ; faux « ! à revoir » dans « Cohérence de mon dossier » quand on revient à « Préparer » ; « Vos documents » cliquable depuis « Préparer » et « Assistant » (version rapide, Mettre à jour) ; « Mon plan » refait garde les actions cochées reprises mot pour mot ; « Mon plan », lecture et interprétation d’Explorer les métiers disent « Nouvelle demande » avec « Garder ma réponse actuelle ».
- Vidéo de présentation : aucune réponse à coller, rien à vérifier.
- Plus tôt le même jour : « Affiner ma recherche » et les deux « autres questions » des chiffres ne se vident plus au retour.

## Point 1 : corrigé et en ligne le 08/12/2026 (envoi GitHub a831c174)
Le « Retour » de « Créer un nouveau CV », plus grave que noté (boucle sans fin entre « Vos informations » et « Vos documents »). Règle dans `js/app.js` : un saut par la barre est un aller-retour (une fois), et un « Retour » ou la flèche du navigateur n’écrivent jamais « d’où l’on vient » (`_capturerOrigineAvantSautBarre`, `retourVers`, `naviguerVers`). « Le complément de votre CV » suit le « Retour » de « Vos documents ».

## Fin de la vérification : 09/12/2026 (consigne 740 b)
- Points 1 à 5 faits. Recette rejouée sur le code final, clair et sombre, 375 et 1280 px : 88/88, 0 écart (le rapport reste hors dépôt, voulu).
- Point 6 : 226 essais joués. 214 réussis, 11 en échec, 1 trop long. Les 11 échouaient pareil sur la version d’avant (b1ce36a7) : contrôles en retard sur des changements voulus, aucun défaut de l’application. Ils sont remis à jour (leçon 9.277) et rejoués : 11 sur 11.
- `enteteDecale` (en-têtes de CV décalés, deux passes sur une quarantaine de modèles) dépasse 3 600 s même seul : non rejoué en entier, comme déjà noté dans `ETAT_DES_CHANTIERS.md` (à jouer en deux moitiés). Il ne touche rien de ce qui a changé ici (navigation, barre du haut, « Bien utiliser l’IA »).
- Envoi GitHub 0d649eb8 le 09/12/2026 (arbre = master 9ee38f95).
- Corrections de l’application faites pendant cette vérification : « Retour » de « Créer un nouveau CV » (boucle, « Votre objectif »), barre « Réponse » allumée (reprise, version rapide), « Continuer » de « Mes modèles à compléter » qui montre son message.

## Reste à faire, dans cet ordre
2. **Fait le 08/12/2026** (choix de Denis, option 1) : on garde les deux règles de « Retour » après un clic dans la barre (« Créer un nouveau CV » : là d’où l’on vient ; ailleurs : l’étape d’avant). Seul « Votre objectif » est aligné. Ne pas reproposer.
3. **Fait le 08/12/2026** : les quatre blocs « Nouvelle demande » (papier de « Ce qui compte pour moi », « Mon plan », lecture et interprétation d’« Explorer les métiers ») vus à 1280 et 375 px avec des réponses simulées ; « Garder ma réponse actuelle » revient au résultat. Rien à corriger.
4. **Rejouer** la recette (clair et sombre) et le balayage après les corrections.
5. **Fait le 08/12/2026.** Corrigés : « Réponse » allumée quand la réponse est gardée (reprise, version rapide) ; « Mes modèles à compléter », « Continuer » sans modèle choisi fait défiler jusqu’au message. Sans défaut : pastilles « Préparer » / « Déposer » de la reprise (la page « Reprendre votre CV » propose les trois chemins) ; « Rédiger mon CV » du récit mène au premier écran de son étape ; comparer, récit et boîte à outils se jouent avec 0 écart ; Bien utiliser l’IA, Candidater et Candidature express parcourus à l’aller et au retour sans boucle ni erreur (Candidater : seulement jusqu’au premier choix). CV à la main : couvert par le parcours « creerAlaMain ».
6. Jamais joués ce jour : les 226 essais de `scripts/parcours/lancerParLots.js` (3 travailleurs, délai 2400).

## Comment garder la même rigueur
- Recette : `node scripts/recette/lancerRecette.js --rapide --travailleurs 3 --dossier <nom>` (le rapport créé dans `docs/` n’a pas à être enregistré).
- Balayage : `node scripts/parcours/balayageBarres.js <parcours> 1280` ; résultats dans `scripts/parcours/protocole/sorties/balayage/`. Lire les lignes `ECART`, `PERTE`, `SANS-SUITE`, `A-REVOIR`, `autre-ecran`. Une ligne `perdu` juste après un « Retour » vers la présentation est une limite de l’outil, pas un défaut.
- Voir un point précis : `node scripts/parcours/sondeParcours.js creerAlaMain 5 "pastille:Votre parcours;retour;retour;retour"`.
- Un écart n’est un défaut qu’après l’avoir vu à l’écran avec ces outils. Tout défaut net se corrige dans le même passage ; un vrai choix se présente à Denis.
- Ne pas modifier l’application pendant que des essais tournent. `npm test` entièrement vert avant tout enregistrement ; jamais `git add -A` ; jamais d’envoi sur GitHub sans demande de Denis ; une autre session travaille parfois dans le même dossier (maquette Nouveautés, consigne 741 : ne pas y toucher).
- À chaque correction visible : une ligne dans `docs/JOURNAL_DES_CHANGEMENTS.md` ; bug dans `docs/ERREURS_ET_BUGS.md` ; consignes 728 et 740 à mettre à jour.
