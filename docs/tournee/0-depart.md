# Départ de la tournée

1. Date système réelle. `CLAUDE.md`, puis `git log -5` et `git status`.
2. `node scripts/tournee.js demarrer A,B,C,D,E,F,G "<mot de Denis, s'il y en a un>"`. Si une tournée est déjà ouverte (même d'un jour précédent), `demarrer` la reprend : `etat` et `points` disent où tu en es. Reprends là, ne refais rien, et commence par ce que Denis a apporté pour les points bloqués.
3. Lis les réponses déjà collées et en attente : `outils/retours/<jour>/_index.md` (étape 2 de `.claude/commands/veille.md`). Elles seront traitées dans le passage qui les concerne.
4. Lis ce qu'il ne faut pas reproposer : `outils/sas/ecartes.sas.txt`.
5. Lis la date de la dernière tournée (dossier précédent dans `outils/tournees/`) ; à défaut, `outils/passages.json`. C'est le point de départ du passage B.
6. Le mot de Denis s'ajoute au passage qu'il concerne.

**Ensuite** : enchaîne avec le passage A (voir le tableau de `.claude/commands/tournee.md`).
