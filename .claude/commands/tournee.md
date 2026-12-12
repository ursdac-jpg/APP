---
description: La tournée de Claude : toute la veille, passage par passage (A à G), en autonomie jusqu'à la validation par Denis
---

**La tournée de Claude** (consigne 818 de Denis, 12/12/2026). Demande de Denis : « $ARGUMENTS ».

Denis demande que tu fasses toute la veille à sa place, le plus loin possible en autonomie, jusqu'au moment où il ne lui reste qu'à valider puis mettre en ligne.

## Comment avancer

1. Lis `docs/tournee/0-depart.md` et fais-le.
2. Puis, **pour chaque passage demandé, dans l'ordre** : ouvre SON fichier, fais tout ce qu'il dit, note le passage fait, puis ouvre le suivant. Ne lis pas les fichiers des passages à venir à l'avance.
3. Termine toujours par `docs/tournee/G-bilan.md`.

| Passage | Fichier | Quoi |
|---|---|---|
| A | `docs/tournee/A-echeances.md` | les échéances |
| B | `docs/tournee/B-nouveautes.md` | ce qui a paru |
| C | `docs/tournee/C-fiches.md` | les fiches |
| D | `docs/tournee/D-chiffres.md` | les chiffres |
| E | `docs/tournee/E-lexique-reseau.md` | les mots et le réseau |
| F | `docs/tournee/F-structures-adresses.md` | structures, employeurs, adresses |
| G | `docs/tournee/G-bilan.md` | le bilan |

Sans passage précisé : A, B, puis les autres seulement s'ils ont quelque chose de dû.

## Règles de toute la tournée

- **N'attends pas Denis entre deux passages.** Ce qui demande son avis se note (journal) et attend le bilan. Ne t'arrête que si continuer risquerait d'abîmer quelque chose, ou si une autorisation de l'application est nécessaire.
- **Une chose n'est contrôlée qu'une fois.** Avant de contrôler : `node scripts/tournee.js deja "<mot>"`. Après : `node scripts/tournee.js controle <passage> "<quoi>" "<résultat>" <page>`.
- **Reprise** : `node scripts/tournee.js etat` dit où reprendre. Après un résumé de conversation, recommence par là.
- **Rien n'est publié par toi** : ni fiche, ni `outils/sas/`, ni mise en ligne. Tout part en propositions (étapes 4 à 6 de `.claude/commands/veille.md`, qui font foi pour les formats, les doublons et les informations écartées).
- **Recoupement** : page officielle lue, puis ChatGPT sans compte dans le navigateur de l'application (cookies non indispensables refusés, jamais de nom ni de donnée personnelle). Désaccord non tranché : une question pour Perplexity. Page fermée aux robots : jamais de contournement, `ouvrir` pour Denis.
- **Jamais de chiffre de mémoire.** Une valeur sans page lue n'est pas déposée.
- Les non-négociables de `CLAUDE.md` s'appliquent (français, dates en français à l'écran, jamais de tiret long, jamais le mot « IA » dans l'application). Commits avec chemins explicites, jamais `git add -A`, jamais `git stash`, aucun `push`.
- Ne modifie et n'efface jamais un fichier en cours de modification par une autre séance (`git status` avant d'écrire).
