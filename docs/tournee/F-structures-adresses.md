# Passage F : structures, employeurs, adresses

`node scripts/tournee.js passage F en-cours`

**Une adresse n'est testée qu'une fois**, même si plusieurs registres la citent.

1. **Les deux tests d'adresses** : `node scripts/tournee.js tester-adresses` (long : plusieurs minutes, en arrière-plan). Il ouvre chaque adresse citée par l'application et par « Qui fait quoi », et met les dates de l'outil à jour.
2. **Ce qu'il signale** : ouvre chaque adresse dans le navigateur de l'application. Disparue ou déplacée : cherche la nouvelle adresse officielle et propose la correction. Fermée aux robots mais lisible dans le navigateur : ce n'est pas une panne. Illisible : `point ... bloque <lien> "..."`. Une page qui répond ne prouve pas que son contenu est juste : cela, c'est le passage C. **Aucune adresse « la page n'existe plus » ne reste de côté** : elle se corrige dans le même passage, ou se note `bloque` avec son lien ; le point ne se note jamais `rien` tant qu'il en reste une. Quand un site officiel a changé la forme de ses adresses, revérifie **toutes** ses adresses, et celles du site voisin (Dordogne et Haute-Vienne).
3. **Qui fait quoi**, un point chacun : structures, employeurs et intérim, pages d'offres, téléphones (registres à revérifier tous les 6 mois ; liste ce qui est dû avant d'ouvrir quoi que ce soit), sas et fiches mises de côté.
4. **Prospection rapide** (point `F.prospection-rapide`, à chaque tournée) : les structures et entreprises apparues ou oubliées en Dordogne et en Haute-Vienne, avec un site, une adresse ou un téléphone lus sur une page officielle. Cherche les doublons et les écartées, puis dépose-les : `node scripts/tournee.js sas employeurs <lignes.txt>` (ou `lieux`), au format des registres. **Prospection approfondie** (`F.prospection`, tous les six mois seulement) : data.inclusion et FINESS (`outils/veilleProspection.js`), sans ce qui est écarté (`scripts/employeurEcarte.js`).

   **Sites en attente** (`F.sites-attente`) : ceux de l'écran « À faire maintenant » (`outils/veilleAttente.js`) : revenus, toujours fermés, à retirer ; dis-le au bilan, Denis décide.
5. **Numéros d'urgence** (`data/urgences.js`) et **répertoires** des freins, des métiers et des niveaux d'accès.
6. **Personne ne publie un numéro ou un employeur sans page officielle** : ces points ne vont jamais dans la pile « avec preuve ». Tu proposes, Denis valide dans « Qui fait quoi ».

`node scripts/tournee.js passage F fait "<en une ligne>"`

**Enchaîne avec le bilan** : `docs/tournee/G-bilan.md`.
