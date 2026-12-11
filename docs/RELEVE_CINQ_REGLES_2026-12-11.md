# Relevé des cinq règles du mode simple sur toute l'application (11/12/2026)

Consigne 800. Les règles : `docs/LANGAGE_VISUEL_COMMUN.md`, dernière section. Aucun changement n'a été fait dans l'application.

## Ce qui a été regardé

- Les 71 adresses de l'application, à la largeur d'un téléphone (375 px), avec le dossier d'exemple.
- Les écrans de travail atteints en appuyant sur « Commencer ».
- Pour le rechargement : le premier choix cliquable de chaque écran de travail.

**Non regardé** : les écrans qui n'apparaissent qu'après une vraie réponse de l'assistant en ligne, les choix autres que le premier, l'ordinateur et un vrai téléphone.

## Résultat règle par règle

| Règle | État | Ce qui reste |
|---|---|---|
| Titres sur une ou deux lignes | Respectée | rien (aucun titre au-delà de deux lignes) |
| Mots du quotidien | Presque | quatre ou cinq mots |
| Explications rangées | **La moins respectée** | un bloc partagé, puis quelques écrans |
| Longs choix repliés | Un seul cas net | « Comprendre le cadre » |
| Boutons regroupés | Presque | deux ou trois séries de petits boutons |
| Pas de rechargement visible | Respectée sur ce qui a été essayé | rien à faire |

## Détail

### Mots (effort bas)

- « Style rapide » : mise en page du CV.
- « fiche de synthèse » : Préparer ma lettre et mon entretien.
- « module » (**correction** : plus d'une centaine de phrases, pas quatre) : Analyser ma candidature (« Ce que ce module ne fait pas »), Mes Repères, Introduction, Nouveautés.
- « pertinent » : Candidature express, Comparer mes pistes.

### Explications (effort moyen, maquette d'abord)

1. **(FAIT le 11/12/2026) Le dépôt du CV**, partagé par plusieurs écrans (Analyser ma candidature, Cohérence de mon dossier, Lettre, Entretien, Reprendre mon CV, Un CV plusieurs métiers) : six à sept lignes avant le bouton, puis « Ce qui se passe ensuite » qui redit une partie. Proposition : garder visible une seule phrase rassurante (« Votre CV n'est envoyé nulle part. ») et replier le reste derrière « Comment ça marche ? ». Textes : `data/metiers.js` (vers la ligne 3830) et `js/app.js` (`_candLiaison`).
2. (Cohérence de mon dossier : FAIT le 11/12/2026) Écrans les plus chargés ensuite (nombre de caractères visibles dans les paragraphes longs) : Cohérence de mon dossier (1 700), Candidature express (1 600), Comparer mes pistes (1 100), Les mots de votre CV (1 000).
3. **Les pages de présentation** (une trentaine, jusqu'à 20 écrans pour l'Introduction) sont longues par nature : ce sont des explications, lues une fois. Recommandation : ne pas les toucher.

### Longs choix (effort moyen, maquette d'abord)

- « Comprendre le cadre » : une vingtaine de grandes cartes affichées à la suite (8 écrans). Proposition : trois familles repliées.

### Boutons (effort bas)

- « Votre situation » (écran de l'assistant) : six petits boutons, un par ligne.
- Thèmes du Lexique : six boutons, un par ligne.

### Rechargement

Sur les écrans essayés, la page ne bouge pas et rien ne se referme au toucher d'un choix.

## Ordre proposé

1. Mots et petits boutons (effort bas).
2. Bloc de dépôt du CV (maquette, puis code).
3. **(FAIT le 11/12/2026, sur téléphone, quatre familles)** « Comprendre le cadre » (maquette, puis code).
4. Ensuite seulement, le film « Voir les réglages du CV ».
