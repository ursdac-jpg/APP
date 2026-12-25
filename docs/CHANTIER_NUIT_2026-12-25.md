# Nuit du 24 au 25/12/2026 (plan accepté par Denis : « D’accord »)

**Point de départ pour un retour en arrière** : commit `70bfd1c1`.

## Cadre
- La fiche « Au quotidien » reste **fermée au public** (`AU_QUOTIDIEN_OUVERT = false`).
- Aucun envoi en ligne. Un commit par tâche, `npm test` avant chaque commit.
- Les programmes qui utilisent la clé France Travail sont lancés par Denis, jamais par Claude.
- Les fichiers en cours d’une autre session (mise en page du CV, `js/app.js` non enregistré, etc.) ne sont pas touchés.
- Aucune ambiguïté devinée : une tâche bloquée est notée ici, les autres continuent.

## Tâches
- [x] 1. Types d’entreprises et secteurs qui emploient chaque métier, sur la fiche : partie « Qui emploie ce métier ? » du bloc « Salaire et emploi » (`data/secteursEmploi.js`, produit par `scripts/importRome/genererSecteursEmploi.js`). **À relire par Denis** : les 86 intitulés de types d’employeurs sont réécrits en mots courants avec accents (table dans le générateur).
- [x] Ajouté en cours de nuit (demande de Denis) : un seul programme `scripts/importFranceTravail/recupererTout.js` pour toutes les données restantes, à lancer par Denis. Puis lecture des résultats et enrichissement des fiches.
- [x] 2. Territoire (Dordogne et Haute-Vienne) : programme d’essai `essaiTerritoireRetour.js` écrit et répété à blanc ; à lancer par Denis.
- [x] 3. Retour à l’emploi par métier recherché : dans le même programme d’essai que la tâche 2.
- [x] 4. Suggestions de métiers : `docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md` (constats mesurés, méthode, avant et après, quatre décisions A à D). **Rien changé** au fonctionnement. Mesure refaisable : `scripts/auditSuggestions/`.
- [x] 5. Compte rendu du matin.

## Compte rendu
Point de départ de la nuit, pour revenir en arrière si besoin : commit `70bfd1c1`. Rien n’est envoyé en ligne.

**Fait**
- Récupération France Travail terminée : 17 séries sur 17 (lancée par Denis).
- Fiche métier (toujours fermée au public) : « Qui emploie ce métier ? », puis les chiffres de Dordogne et de Haute-Vienne (retour à l’emploi, offres sur 12 mois, difficulté à recruter, contrats signés). Vérifié à l’écran, au téléphone et en mode sombre.
- Suggestions de métiers, **visible par le public dès la prochaine mise en ligne** : 21 fiches écrites à la main corrigées (vigneron, apiculteur, vétérinaire, infirmier, aide-soignant, ouvrier agricole, métiers animaliers, soudeur...), « Angiologue » n’est plus noté au niveau Bac, explications écrites en phrases complètes.
- Méthode des suggestions et exemples avant et après : `docs/METHODE_SUGGESTIONS_METIERS_2026-12-25.md`, `docs/EXEMPLES_SUGGESTIONS_2026-12-25.html`.

**Ce que les chiffres ne disent pas**
- Le retour à l’emploi par département n’est montré que s’il repose sur assez de personnes : 188 métiers sur 1 923 ; ailleurs, la Nouvelle-Aquitaine et la France.
- Il compte les personnes qui cherchaient le métier, même si l’emploi retrouvé est un autre métier.
- Les chiffres généraux des territoires (population, entreprises, salariés) et les salaires par famille (2022) sont reçus mais non affichés : ils ne parlent pas d’un métier précis.

**En attente de Denis**
- Les quatre décisions A à D (la règle de niveau et de loisirs n’est pas codée).
- Relecture des intitulés de types d’employeurs.
- Ouvrir ou non la fiche au public.

**À signaler**
- Deux fiches du ROME restent douteuses sur le niveau : « Chargé de matériovigilance » (le texte dit docteur en pharmacie obligatoire, puis cite une licence) et les 135 métiers sans niveau connu.
- Une autre session travaillait dans le même dossier pendant la nuit (ses commits et ses fichiers n’ont pas été touchés).
