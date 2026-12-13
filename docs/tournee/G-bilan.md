# Passage G : le bilan (toujours)

`node scripts/tournee.js passage G en-cours`

1. `node scripts/veilleProposer.js controler` : « Rien à corriger ».
2. **Les preuves** : écris un fichier d'avis (dans le dossier de travail temporaire), une entrée par proposition déposée :
   ```json
   [{ "fiche": "identifiant-de-la-fiche", "page": "https://page-officielle-lue", "passage_lu": "phrase recopiée de cette page", "chatgpt": "accord", "attente": "" },
    { "intitule": "intitulé exact du changement", "page": "https://...", "passage_lu": "...", "chatgpt": "desaccord", "attente": "question posée à Perplexity" }]
   ```
   puis `node scripts/tournee.js avis <fichier>`. **Sois exact** : « accord » seulement si ChatGPT a dit la même chose ; le passage est recopié d'une page réellement ouverte. C'est ce qui autorise la validation en un clic : au moindre doute, ne mets pas « accord ».
**La dernière phrase de la tournée, toujours**, quand toutes les tâches sont finies : « Quand vous avez tout lu et validé, dites-le-moi ici (« fin ») : je mettrai en ligne. » Jamais de mise en ligne avant ce mot de Denis.

3. `node scripts/tournee.js verser` : les fiches et les changements entrent seuls dans les sas, sans que Denis les verse carte par carte. **Toujours après `avis`** : c'est lui qui pose les preuves. Puis `node scripts/tournee.js bilan`.
4. Fiches et Nouveautés : étape 12 de `.claude/commands/veille.md`. Réponses traitées : étape 13 (les ranger).
5. **Les dates** : chaque parution annoncée repérée a sa tâche (`programmer`). Puis `node scripts/tournee.js marquer`, et enregistre `outils/passages.json` et `outils/taches_programmees.json` s'ils ont changé (commit).
6. **Les résultats que Denis lit et valide** (écran « Lire et valider », consigne 844) : écris un fichier (dans le dossier de travail temporaire) avec **une entrée par décision** de la tournée, puis `node scripts/tournee.js resultats <fichier.json>`.
   ```json
   [{ "rubrique": "fiches", "genre": "maj", "titre": "Titre tel qu'il est proposé", "phrase": "Ce que cela change, en une phrase simple.",
      "raison": "Pourquoi cette décision, en mots simples, avec la source (« la page officielle annonce ... »).",
      "avant": "Le texte d'avant (mise à jour seulement)", "apres": "Le texte proposé",
      "premier": "argent", "limite": "2026-12-15", "nouveaute": "La ligne que les personnes liront dans Nouveautés" },
    { "rubrique": "fiches", "genre": "sorti", "etiquette": "laissé de côté", "titre": "...", "raison": "..." }]
   ```
   - **Une seule source (consigne 845)** : ce qui attend une validation se lit dans les sas, jamais dans un second texte. Avant `resultats`, tout ce qui doit être validé est **dans son sas** (`verser`, `mots`, `sas`). Son entrée donne alors `cle`, l'identifiant dans le sas (fiche : son identifiant ; changement : son `id` ; mot : sa clé de « Ma liste » ; employeur, lieu, offre : son `id` ; lien : l’identifiant donné par la commande `liens` ; chiffres : l’identifiant de la proposition), la `raison`, et s'il y a lieu `premier`, `limite`, `nouveaute` : **pas de `phrase`, `avant` ni `apres`**. Un élément préparé hors tournée apparaît de lui-même à l'écran.
   - `rubrique` : `fiches`, `changements`, `chiffres`, `mots`, `qui`, `liens`. `genre` : `neuf`, `maj`, ou `sorti` (rien ne sera publié ; `etiquette` : « laissé de côté », « réuni » ou « pas fait »). **Tout ce que tu as laissé de côté, réuni ou pas pu faire y figure aussi, avec la raison.**
   - `premier` (seulement ce qui touche l'argent, une date limite ou les droits : `argent`, `date limite`, `droits`) ; `limite` (AAAA-MM-JJ) seulement si la mise en ligne est pressée ; `nouveaute` seulement si les personnes le verront dans Nouveautés.
   - Aucun identifiant, nom de passage ni jargon : Denis lit ces textes tels quels. Un titre repris remplace l'ancienne entrée.
7. **Le bilan en bref** : 3 à 6 lignes avec `node scripts/tournee.js resume "..."` (en grandes lignes, sans jargon ni nom de passage : ce qui a été mis à jour, ce qui reste, ce qui n'a pas pu être fait). Les sources et les pages refusées aux robots s'y ajoutent toutes seules (`avis`, `controle`, `ouvrir`).
8. `node scripts/tournee.js oublis` : il doit répondre « Rien d'oublié ». Alors seulement `node scripts/tournee.js passage G fait`, puis rends compte. Les points bloqués qu'il liste vont dans « à ouvrir par vous ».
9. **Dans la conversation**, court, toujours dans cet ordre :
   - **d'abord ce qui n'a pas été fait** (points non lus, pages fermées, tâches restées ouvertes) ; « vérifié » seulement pour une page ouverte ; compare avec l'écran « À faire maintenant » de l'outil avant de conclure ;
   - en une phrase, ce qui a été fait ;
   - à lire : combien de créations, de mises à jour et d'éléments laissés de côté ;
   - à ouvrir par vous : chaque lien exact, ce qu'il faut y relever, et quelle tâche reste ouverte à cause de lui (dont les sites nouveaux qui pourraient compléter une fiche) ;
   - les tâches mises à jour, celles qui restent ouvertes et les nouvelles dates programmées ;
   - le message pour Perplexity, dans un bloc à copier ;
   - les écarts entre assistants qui comptent ;
   Puis : dans l'outil, « La tournée de Claude », « Lire et valider les résultats ». Termine par la phrase d'attente ci-dessus.

**La mise en ligne reste à la demande de Denis** (son second message, « fin »).
