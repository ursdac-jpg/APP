# Passage G : le bilan (toujours)

`node scripts/tournee.js passage G en-cours`

1. `node scripts/veilleProposer.js controler` : « Rien à corriger ».
2. **Les preuves** : écris un fichier d'avis (dans le dossier de travail temporaire), une entrée par proposition déposée :
   ```json
   [{ "fiche": "identifiant-de-la-fiche", "page": "https://page-officielle-lue", "passage_lu": "phrase recopiée de cette page", "chatgpt": "accord", "attente": "" },
    { "intitule": "intitulé exact du changement", "page": "https://...", "passage_lu": "...", "chatgpt": "desaccord", "attente": "question posée à Perplexity" }]
   ```
   puis `node scripts/tournee.js avis <fichier>`. **Sois exact** : « accord » seulement si ChatGPT a dit la même chose ; le passage est recopié d'une page réellement ouverte. C'est ce qui autorise la validation en un clic : au moindre doute, ne mets pas « accord ».
3. `node scripts/tournee.js bilan`.
4. Fiches et Nouveautés : étape 12 de `.claude/commands/veille.md`. Réponses traitées : étape 13 (les ranger).
5. **Les dates** : chaque parution annoncée repérée a sa tâche (`programmer`). Puis `node scripts/tournee.js marquer`, et enregistre `outils/passages.json` et `outils/taches_programmees.json` s'ils ont changé (commit).
6. **Le bilan que Denis lit dans l'outil** : 3 à 6 lignes avec `node scripts/tournee.js resume "..."` (en grandes lignes, sans jargon ni nom de passage : ce qui a été mis à jour, ce qui reste, ce qui n'a pas pu être fait). Les sources et les pages refusées aux robots s'y ajoutent toutes seules (`avis`, `controle`, `ouvrir`).
7. `node scripts/tournee.js oublis` : il doit répondre « Rien d'oublié ». Alors seulement `node scripts/tournee.js passage G fait`, puis rends compte. Les points bloqués qu'il liste vont dans « à ouvrir par vous ».
8. **Dans la conversation**, court, toujours dans cet ordre :
   - en une phrase, ce qui a été fait ;
   - à valider : combien avec preuve, combien à regarder, combien en attente ;
   - à ouvrir par vous : chaque lien exact, ce qu'il faut y relever, et quelle tâche reste ouverte à cause de lui (dont les sites nouveaux qui pourraient compléter une fiche) ;
   - les tâches mises à jour, celles qui restent ouvertes et les nouvelles dates programmées ;
   - le message pour Perplexity, dans un bloc à copier ;
   - les écarts entre assistants qui comptent ;
   - ce qui n'a pas pu être fait, et pourquoi.
   Puis : dans l'outil, « Travailler avec Claude », « Verser le tout » ; « À valider », « Valider les N avec preuve » ; et pour finir « La tournée », « Copier le message de mise en ligne ».

**La mise en ligne reste à la demande de Denis** (son second message, « fin »).
