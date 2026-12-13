# Passage F : structures, employeurs, adresses

`node scripts/tournee.js passage F en-cours`

**Une adresse n'est testée qu'une fois**, même si plusieurs registres la citent.

1. **Les deux tests d'adresses** : `node scripts/tournee.js tester-adresses` (long : plusieurs minutes, en arrière-plan). Il ouvre chaque adresse citée par l'application et par « Qui fait quoi », et met les dates de l'outil à jour.
2. **Ce qu'il signale** : ouvre chaque adresse dans le navigateur de l'application. Disparue ou déplacée : cherche la nouvelle adresse officielle et propose la correction. Fermée aux robots mais lisible dans le navigateur : ce n'est pas une panne. Illisible : `point ... bloque <lien> "..."`. Une page qui répond ne prouve pas que son contenu est juste : cela, c'est le passage C. **Aucune adresse « la page n'existe plus » ne reste de côté** : elle se corrige dans le même passage, ou se note `bloque` avec son lien ; le point ne se note jamais `rien` tant qu'il en reste une. Quand un site officiel a changé la forme de ses adresses, revérifie **toutes** ses adresses, et celles du site voisin (Dordogne et Haute-Vienne).
3. **Qui fait quoi**, un point chacun : structures, employeurs et intérim, pages d'offres, téléphones (registres à revérifier tous les 6 mois ; liste ce qui est dû avant d'ouvrir quoi que ce soit), sas et fiches mises de côté.
4. **Prospection rapide** (point `F.prospection-rapide`, à chaque tournée) : les structures et entreprises apparues ou oubliées en Dordogne et en Haute-Vienne, avec un site, une adresse ou un téléphone lus sur une page officielle. Cherche les doublons et les écartées, puis dépose-les : `node scripts/tournee.js sas employeurs <lignes.txt>` (ou `lieux`), au format des registres. **Prospection approfondie** (`F.prospection`, tous les six mois seulement) : data.inclusion et FINESS (`outils/veilleProspection.js`), sans ce qui est écarté (`scripts/employeurEcarte.js`).

   **Ce qu'on garde (consigne 864, Denis, 13/12/2026)** : une structure ou un employeur seulement avec une **adresse fixe et un téléphone** (un site si possible) et un **nombre de salariés**, lu sur l'Annuaire des entreprises (au moins 10 sur place en priorité ; en dessous, dis pourquoi il mérite d'être proposé). La recherche de l'outil écarte d'elle-même les fiches sans adresse ou sans téléphone et affiche l'effectif. La prospection plus poussée est celle de l'outil privé de prospection de Denis, pas la tournée.

   **Sites en attente** (`F.sites-attente`) : ceux de l'écran « À faire maintenant » (`outils/veilleAttente.js`) : revenus, toujours fermés, à retirer ; dis-le au bilan, Denis décide.
5. **Numéros d'urgence** (`data/urgences.js`) et **répertoires** des freins, des métiers et des niveaux d'accès.
6. **Personne ne publie un numéro ou un employeur sans page officielle** : ces points ne vont jamais dans la pile « avec preuve ». Tu proposes, Denis valide dans « Qui fait quoi ».

`node scripts/tournee.js passage F fait "<en une ligne>"`

**Enchaîne avec le bilan** : `docs/tournee/G-bilan.md`.

## Une adresse a bougé : son sas

Une adresse trouvée ailleurs ne se remplace jamais à la main dans les fichiers : elle entre dans le sas des corrections de liens, avec la raison, puis Denis valide (écran « Lire et valider » ou « Les adresses »). Le clic la remplace partout.

```
node scripts/tournee.js liens <fichier.json>   # [{ "ancienne": "https://…", "nouvelle": "https://…", "pourquoi": "Le site a changé de nom de domaine." }]
```

La commande donne l'identifiant à reprendre dans `resultats` (`"rubrique": "liens", "cle": "…"`).

## Quand une page ne répond pas (méthode de Denis, 13/12/2026)

Jamais « injoignable, je laisse » sans avoir fait, dans l'ordre :

1. **A-t-elle déménagé ?** Chercher l'organisme par son nom sur Internet (recherche web) : nouvelle adresse, nouveau domaine (exemple vécu : `.com` devenu `.fr`), page renommée. Ne retenir qu'un site qui est bien le sien (même nom, même activité, même territoire).
2. **L'organisme est-il encore en activité ?** Source officielle : Annuaire des entreprises (annuaire-entreprises.data.gouv.fr), Journal officiel, Assemblée nationale, BODACC. Une liquidation ou une fermeture se propose au retrait ; la page citée comme source se remplace par le texte officiel.
3. **Recouper avec ChatGPT sans compte** (navigateur de l'application, aucune donnée personnelle) : « cet organisme existe-t-il toujours, quelle est l'adresse actuelle de son site ». Sa réponse est une piste : la page trouvée s'ouvre avant d'être écrite.
4. **La page résiste au navigateur de l'application** : essayer le Chrome de Denis (Claude dans Chrome) s'il est relié, sans jamais passer un contrôle anti-robot à sa place.
5. **Le site est le bon, l'organisme est actif, mais la page reste inaccessible** : le mettre en attente, et donner à Denis le lien exact et la question précise.
6. **Indices à relever** : le certificat d’un site en « erreur de confidentialité » nomme souvent le nouveau propriétaire ou le nouveau domaine (`openssl s_client`, sans jamais passer outre) ; une page d’attente ou « site non installé » veut dire domaine abandonné ; à défaut de site propre, la page officielle du groupe ou du réseau remplace. Essayer **chaque** site, et laisser aux sites lents le temps de charger.
