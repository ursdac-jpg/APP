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
5. `node scripts/tournee.js passage G fait`.
6. **Compte rendu à Denis**, court et sans jargon : combien de propositions par pile ; ce qui reste à regarder et pourquoi ; le message pour Perplexity (dans un bloc à copier) ; les pages à ouvrir avec ce qu'il faut y relever ; les textes à réécrire avec lui ; ce qui n'a pas pu être fait. Puis : dans l'outil, « Travailler avec Claude », « Verser le tout » ; ensuite « À valider », bloc « Tournée de Claude », « Valider les N avec preuve ».

**La mise en ligne reste à la demande de Denis.**
