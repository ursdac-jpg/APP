# Passage F : structures, employeurs, adresses

`node scripts/tournee.js passage F en-cours`

**Une adresse n'est testée qu'une fois**, même si plusieurs registres la citent.

1. **Les deux tests d'adresses** : `node scripts/tournee.js tester-adresses` (long : plusieurs minutes, en arrière-plan). Il ouvre chaque adresse citée par l'application et par « Qui fait quoi », et met les dates de l'outil à jour.
2. **Ce qu'il signale** : ouvre chaque adresse dans le navigateur de l'application. Disparue ou déplacée : cherche la nouvelle adresse officielle et propose la correction. Fermée aux robots mais lisible dans le navigateur : ce n'est pas une panne. Illisible : `point ... bloque <lien> "..."`. Une page qui répond ne prouve pas que son contenu est juste : cela, c'est le passage C.
3. **Qui fait quoi**, un point chacun : structures, employeurs et intérim, pages d'offres, téléphones (registres à revérifier tous les 6 mois ; liste ce qui est dû avant d'ouvrir quoi que ce soit), sas et fiches mises de côté.
4. **Prospection des structures** : data.inclusion et FINESS (`outils/veilleProspection.js`), sans ce qui est écarté (`scripts/employeurEcarte.js`).
5. **Numéros d'urgence** (`data/urgences.js`) et **répertoires** des freins, des métiers et des niveaux d'accès.
6. **Personne ne publie un numéro ou un employeur sans page officielle** : ces points ne vont jamais dans la pile « avec preuve ». Tu proposes, Denis valide dans « Qui fait quoi ».

`node scripts/tournee.js passage F fait "<en une ligne>"`

**Enchaîne avec le bilan** : `docs/tournee/G-bilan.md`.
