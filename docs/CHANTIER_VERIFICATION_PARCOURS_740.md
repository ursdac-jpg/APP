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

## Point 1 : corrigé le 08/12/2026
Le « Retour » de « Créer un nouveau CV », plus grave que noté (boucle sans fin entre « Vos informations » et « Vos documents »). Règle dans `js/app.js` : un saut par la barre est un aller-retour (une fois), et un « Retour » ou la flèche du navigateur n’écrivent jamais « d’où l’on vient » (`_capturerOrigineAvantSautBarre`, `retourVers`, `naviguerVers`). « Le complément de votre CV » suit le « Retour » de « Vos documents ».

## Reste à faire, dans cet ordre
2. **Choix à présenter à Denis** (recommandation, bénéfices et risques de chaque option) : après un saut par la barre, « Retour » ramène tantôt là d’où l’on vient (pastilles qui sont des pages : Créer un nouveau CV), tantôt à l’étape d’avant celle où l’on a sauté (Les mots de votre CV, Cohérence, etc.). Même famille : dans « Créer un nouveau CV », « Votre objectif » ramène toujours à la présentation, même atteint par la barre.
3. **Essai à l’écran** de « Ce qui compte pour moi » : refaire le papier doit afficher « Nouvelle demande » (code posé, pas encore vu avec un vrai papier). Voir aussi les trois autres blocs « Nouvelle demande » à l’écran.
4. **Rejouer** la recette (clair et sombre) et le balayage après les corrections.
5. **À regarder, mineur** : le balayage signale des pastilles « Préparer » / « Déposer » sans suite dans « Reprendre mon CV » (voies 1 à 3) et un retour à « Vos expériences » dans la découverte par le récit (identique avant la correction du point 1) ; version rapide et « Reformuler », cliquer « Réponse » affiche la page avec « Assistant » allumé ; « Orientation : comparer », « Reprendre : récit », « Boîte à outils » n’ont eu aucune étape balayée ; Bien utiliser l’IA, CV sans assistant hors « Reprendre », Candidature express et Candidater n’ont pas de parcours de protocole : à essayer à la main.
6. Jamais joués ce jour : les 226 essais de `scripts/parcours/lancerParLots.js` (3 travailleurs, délai 2400).

## Comment garder la même rigueur
- Recette : `node scripts/recette/lancerRecette.js --rapide --travailleurs 3 --dossier <nom>` (le rapport créé dans `docs/` n’a pas à être enregistré).
- Balayage : `node scripts/parcours/balayageBarres.js <parcours> 1280` ; résultats dans `scripts/parcours/protocole/sorties/balayage/`. Lire les lignes `ECART`, `PERTE`, `SANS-SUITE`, `A-REVOIR`, `autre-ecran`. Une ligne `perdu` juste après un « Retour » vers la présentation est une limite de l’outil, pas un défaut.
- Voir un point précis : `node scripts/parcours/sondeParcours.js creerAlaMain 5 "pastille:Votre parcours;retour;retour;retour"`.
- Un écart n’est un défaut qu’après l’avoir vu à l’écran avec ces outils. Tout défaut net se corrige dans le même passage ; un vrai choix se présente à Denis.
- Ne pas modifier l’application pendant que des essais tournent. `npm test` entièrement vert avant tout enregistrement ; jamais `git add -A` ; jamais d’envoi sur GitHub sans demande de Denis ; une autre session travaille parfois dans le même dossier (maquette Nouveautés, consigne 741 : ne pas y toucher).
- À chaque correction visible : une ligne dans `docs/JOURNAL_DES_CHANGEMENTS.md` ; bug dans `docs/ERREURS_ET_BUGS.md` ; consignes 728 et 740 à mettre à jour.
