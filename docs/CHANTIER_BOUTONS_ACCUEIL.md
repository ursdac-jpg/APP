# Chantier : les boutons de l'accueil se rangent et ressortent un par un (consigne 1017)

Décidé avec Denis le 20/12/2026, sur la maquette `docs/MAQUETTE_BOUTONS_ACCUEIL_2026-12-20.html` (cible à reproduire). **CLOS le 20/12/2026, validé par Denis** après la mise en ligne. Mode A, effort haut.

## Décisions (toutes prises)

### À l'arrivée
- Tout est visible, puis le carnet (avec le Journal et les Pistes de côté) se range à 10 s, « Introduction » à 15 s, les quatre boutons de gauche à 20 s.
- Compte à rebours **une seule fois par visite**. Quitter l'accueil avant la fin range tout.
- Un groupe ne part pas tant que la souris ou le doigt est dessus, ou que son panneau est ouvert.
- La flèche pulse 3 s quand un groupe part seul, jamais après un clic. Elle est pleine et bleue tant que le groupe est rangé (déjà le cas).
- **Première visite sur l'appareil** : « Introduction » pulse une fois et reste tant que la personne est sur l'accueil. La disquette ne pulse plus à l'arrivée.

### Haut-parleur
- Reste dehors **sur l'accueil** tant qu'il y a des nouveautés non lues, sans pulser, avec le **vrai nombre** (pas de plafond : Denis, 20/12/2026).
- Hors accueil : derrière la flèche, qui porte le chiffre.
- Après un rangement à la main : il ne revient pas.

### Boutons qui sortent seuls
- Seul le bouton concerné sort, contre la flèche, à la place de la roue (le haut-parleur d'abord, le suivant à côté). Quand le groupe revient, chacun reprend sa place.
- Disquette : quand il y a du neuf à sauvegarder (premier travail à garder, retour réussi de l'assistant, bloc de rappel en fin de parcours). Pulse environ 10 s puis repart. Reste tant que son panneau est ouvert.
- Carnet : après l'ajout d'une note, pulse 10 s puis repart.
- **Ampoule** : après **1 min 30** sans clic, frappe, défilement ni toucher sur une page hors accueil (la souris qui bouge ne compte pas). Jamais pendant un film ni quand l'application n'est pas à l'écran. Pulse 10 s, reste sans pulser jusqu'à l'action suivante, une fois par page. Aucun message sur la personne.
- **Supprimés** : les rappels à chaque page (ampoule 30 s, roue 3 s, disquette).

### Son des films coupé
- Le point rouge de la roue est repris en bas de la flèche de gauche quand les boutons sont rangés.

### Le texte ne bouge jamais
- L'accueil garde toujours sa rangée en haut.
- Les autres pages n'en ont aucune (téléphone et ordinateur) : les boutons passent par-dessus, avec une ombre.
- Remplace la remontée de page demandée le 09/12/2026 (et rejoint la règle du 15/11 : « par-dessus, jamais pousser »). La règle du 15/11 « ranger est toujours le choix de la personne » est abandonnée.

## Inventaire de l'existant (aucun bouton ni fonction retiré)

| Élément | Sort |
|---|---|
| Huit boutons fixes et trois flèches | GARDÉS |
| Choix de ranger ou de sortir par la flèche | GARDÉ (il passe avant l'automatique) |
| Visite guidée et fenêtre d'aide qui sortent les boutons | GARDÉES (le compte à rebours attend leur fin) |
| Messages de sauvegarde du panneau et des fins de parcours | GARDÉS |
| Rappels pulsés à chaque page (ampoule, roue, disquette) | RETIRÉS (validé) |
| Pulsation de découverte de la disquette à la première visite | RETIRÉE (validé) |
| Remontée de la page sur téléphone quand tout est rangé | RETIRÉE (validé) |

## Tâches

- [x] `[effort : haut]` 1. Logique pure (`modules/boutons-repliables/logique.js`) : états « rangé seul » et « rangé à la main », qui sort, dans quel ordre, à quelle place ; tests Node.
- [x] `[effort : haut]` 2. Interface : compte à rebours, flèches, sortie d'un bouton seul ; retrait des rappels à chaque page (`js/app.js`) ; disquette, carnet, haut-parleur. La sortie ne dépend pas de l'animation (réglage « mouvements arrêtés ») ; ranger un groupe ne ferme pas le panneau d'un autre.
- [x] `[effort : haut]` 3. Haut de page fixe : plus de rangée hors accueil ; bouton « Revenir à ... » (`_ajusterBoutonRetourModuleExterne`), barre des étapes, tablette ; mise à jour de `tests/hautDePageTactile.test.js`.
- [x] `[effort : moyen]` 4. Point rouge sur la flèche ; ampoule après 1 min 30.
- [x] `[effort : moyen]` 5. Textes : aide de l'accueil (« Les boutons du haut » dit « Ils restent là sur toutes les pages »), visite guidée, message « Envie de lire plus confortablement ? » (les boutons de gauche attendent sa fermeture) ; scripts `scripts/rendu/` et `scripts/recette/essaiTelephoneAuto.js` qui cliquent ces boutons.
- [x] `[effort : moyen]` 6. Journal des changements, ligne dans `data/nouveautes.js`.
- [x] `[effort : moyen]` 7. Films et présentation : contrôler ceux qui montrent les boutons (scénarios `affichage.js`, `disquette.js`, `nouveautes*.js`, `module-reperes.js`, `module-ce-qui-compte.js`) ; les scénarios doivent ouvrir la flèche avant de cliquer. Noter dans `TACHES_VALIDEES.md` ce qui reste à refaire.

Un commit par tâche, `npm test` et essai dans le navigateur (ordinateur et 375 px) avant la suivante.

## Ce qui a été vérifié (20/12/2026)

Tests Node tous verts ; dans le navigateur, ordinateur et 375 px : ordre et délais, clic sur les flèches, disquette et carnet qui sortent seuls, ampoule après un moment sans action puis clic qui ouvre l'aide, point rouge du son, page intérieure sans rangée, bouton « Revenir à ... », visite guidée, première visite avec le message « Envie de lire plus confortablement ? ». Rangée de boutons sur téléphone : 56 combinaisons sans défaut (`scripts/rendu/balayageBoutonsHaut.js`). Film de la disquette rejoué à blanc.

**Essai de Denis** : validé le 20/12/2026. **Non vérifié** : les autres films à blanc (tâche « Films » dans `TACHES_VALIDEES.md`).

## Précisions apportées en codant

- Les pistes de côté n'avaient pas de clignotement : une piste de plus fait désormais sortir leur bouton 10 s (sinon il serait resté invisible derrière la flèche).
- Le bouton « Revenir à ... » garde la rangée en haut tant qu'il est affiché.
- Quand un bouton est sorti à la main par sa flèche, il reste visible sur les pages suivantes, par-dessus le texte, jusqu'au clic suivant sur la flèche.

## Ajout après la clôture (consigne 1021, 20/12/2026)

- Les 5 dernières secondes, les boutons se remplissent de bleu (couleur douce) vers le côté où ils partent ; le compte à rebours s'arrête tant que la souris est sur un bouton du groupe, qu'un panneau est ouvert ou que le message de lecture confortable occupe la place. Rien sur les appareils qui limitent les animations.
- Un bouton sorti seul n'a plus de contour ajouté : même taille et même aspect qu'avec les autres.
- Vérifié au navigateur (ordinateur, 375 px, mode sombre, souris posée). Mis en ligne et validé par Denis le 20/12/2026.

## Consigne 1023 (21/12/2026) : le haut-parleur ne se cache plus pendant qu'on lit les nouveautés

- Règle : visible sur toutes les pages tant que le chiffre n'est pas à zéro, et sur la page des nouveautés même à zéro ; rangé par la personne, il ne revient pas. Remplace « seulement sur l'accueil ».
- Sur les pages, les éléments qu'il recouvrait se poussent sur le côté (css/style.css). Toute nouvelle page dont le haut à gauche est occupé doit entrer dans cette règle.
- Vérifié au navigateur : 72 pages sans recouvrement (ordinateur et 375 px), trajet accueil, nouveautés, accueil. Non vérifié : les pages qui demandent un CV déjà rempli. Mis en ligne et validé par Denis le 21/12/2026.
