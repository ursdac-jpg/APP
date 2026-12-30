# Passage D : les chiffres

`node scripts/tournee.js passage D en-cours`

**Tout se revérifie** (trimestre, portrait, Union européenne, métiers qui recrutent, santé, autres annuels), même sans parution nouvelle : ouvre le fichier officiel, confirme les chiffres en place ou propose les nouveaux. Parution annoncée plus tard : `programmer`. Ce qui a été relevé au passage A ne se refait pas (`deja`).

0. **La dernière valeur connue, partout** (consigne 858) : une valeur plus récente sur la page officielle remplace l'ancienne dans tous les fichiers qui la citent. Un trimestre nouveau est un fichier nouveau : l'ancien reste lisible (consigne 859).
1. **Trimestre** : les 5 chiffres clés et la lecture du territoire, zones d'emploi, demandeurs d'emploi, offres, emploi salarié.
2. **Année** : portrait du territoire, France dans l'Union européenne, profil des découpes, professions de santé, métiers qui recrutent, niveau de vie, pouvoir d'achat, salaires, secteurs, Europe (salaire minimum), et les repères voiture, RSA, prime d’activité et loyers des villes (`voiture-insee.md`, `rsa-drees.md`, `prime-activite-drees.md`, `loyers-anil.md`).
3. Méthode : `docs/FAIRE_LA_VEILLE.md`, section « Chiffres », avec le bloc `periodes:` et les textes d'appui. Fichiers officiels ouverts, jamais recopiés de mémoire.
3 bis. **Les sites des chiffres montrés aux personnes** (consigne 1201, point `D.sources`) : ouvrir chaque site de « chiffres » dans `data/sourcesDelaisArnaques.js` et chercher les études ou chiffres nouveaux utiles à notre public. Un chiffre nouveau sans écran pour l'accueillir se propose à Denis au bilan.
4. Les textes qui commentent un chiffre sont écrits **avec Denis** : liste-les au bilan, propose la phrase, ne la publie pas seul.
5. Propositions : `chiffres.md`, `portrait.md`, `ue.md` , chacun **complet** (toutes les parties de la version actuelle, aucune valeur « à vérifier »). Ils sont publiés par le bouton « C'est bon, je valide » avec le reste.

Chaque fiche « Chiffres » des Nouveautés explique son chiffre (consigne 850) : les phrases sont calculées dans `modules/comprendre-les-chiffres/index.js` (`plus`). Relis-les quand un chiffre change ; `npm test` refuse une fiche sans explication.

**Le compteur des 6 mois repart de zéro** (consigne 906) : chaque fichier de chiffres confirmé sur sa source, sans rien à changer, se dépose avec `node scripts/compteursChiffres.js relue <fichier>.md ...` ; le clic de Denis le redate.

**Chaque chiffre de « ce qui bouge » a sa vérification programmée** (consigne 1026) : quand une vérification de chiffres se ferme, la suivante est programmée le même jour, à la prochaine parution officielle (date estimée si elle n’est pas annoncée). Un changement annoncé sans confirmation reçoit une tâche « À confirmer ». `npm test` refuse un fichier de chiffres montré là sans aucune tâche.

`node scripts/tournee.js passage D fait "<ce qui a bougé>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire E : `docs/tournee/E-lexique-reseau.md`), sans attendre Denis.
