# Passage F : structures, employeurs, adresses

`node scripts/tournee.js passage F en-cours`

**Une adresse n'est testée qu'une fois**, même si plusieurs registres la citent.

1. **Les deux tests d'adresses, à chaque grande tournée, même s'ils ne sont pas « dus »** (Denis, 14/12/2026 : « exactement comme si c'était moi qui faisais le clic ») : `node scripts/tournee.js tester-adresses` (long : une vingtaine de minutes, en arrière-plan). Il ouvre chaque adresse citée par l'application et par « Qui fait quoi », et met les dates de l'outil à jour. Le lancer après la validation du sas quand c'est possible, pour que les fiches nouvelles soient testées aussi.
   **Puis traiter toute la liste affichée**, « à corriger » **et** « sans réponse » : l'organisme est-il encore en activité (méthode plus bas) ? Site déplacé : trouver la nouvelle adresse et proposer le remplacement. Organisme fermé : proposer le retrait. Actif mais page inaccessible : mettre en attente. Aucune ligne ne reste sans proposition, sans mise en attente ou sans lien donné à Denis.
2. **Ce qu'il signale** : ouvre chaque adresse dans le navigateur de l'application. Disparue ou déplacée : cherche la nouvelle adresse officielle et propose la correction. Fermée aux robots mais lisible dans le navigateur : ce n'est pas une panne. Illisible : `point ... bloque <lien> "..."`. Une page qui répond ne prouve pas que son contenu est juste : cela, c'est le passage C. **Aucune adresse « la page n'existe plus » ne reste de côté** : elle se corrige dans le même passage, ou se note `bloque` avec son lien ; le point ne se note jamais `rien` tant qu'il en reste une. Quand un site officiel a changé la forme de ses adresses, revérifie **toutes** ses adresses, et celles du site voisin (Dordogne et Haute-Vienne).
3. **Qui fait quoi**, un point chacun : structures, employeurs et intérim, pages d'offres, téléphones (registres à revérifier tous les 6 mois ; liste ce qui est dû avant d'ouvrir quoi que ce soit), sas et fiches mises de côté.
4. **Prospection rapide** (point `F.prospection-rapide`, à chaque tournée) : les structures et entreprises apparues ou oubliées en Dordogne et en Haute-Vienne, avec un site, une adresse ou un téléphone lus sur une page officielle. Cherche les doublons et les écartées, puis dépose-les : `node scripts/tournee.js sas employeurs <lignes.txt>` (ou `lieux`), au format des registres. **Prospection approfondie** (`F.prospection`, tous les six mois seulement) : data.inclusion et FINESS (`outils/veilleProspection.js`), sans ce qui est écarté (`scripts/employeurEcarte.js`).

   **Les employeurs aussi, à chaque tournée (consigne 904, Denis, 14/12/2026, « très très important »)** : la prospection ne s’arrête pas aux structures.
   - `node scripts/prospectionEmployeurs.js chercher` (en arrière-plan, une dizaine de minutes) : les établissements de 10 salariés et plus de Dordogne et de Haute-Vienne qui manquent, leurs numéros sur bottin.fr, la liste RGE, FINESS et OpenStreetMap ; deux sources d’accord = confirmé.
   - `a-confirmer 40` : les plus gros qui restent. Les chercher sur Google Maps, **un par un**, puis `confirmer <siret> "<numéro>" "Google Maps" ["Nom à afficher"]` seulement si le nom, la commune et le numéro concordent. Jamais un numéro de mobile pour une grande entreprise, jamais « Définitivement fermé ». Pour ceux qui n’ont aucun numéro : lire sur Google Maps numéro et site, les mettre dans un fichier `[{ siret, tel, nom, site }]`, puis `preuves <fichier>` cherche la seconde preuve (annuaire ou site de l’employeur). Sans preuve (numéros différents, rien trouvé, fermé) : `ecarter <siret> "raison"`, pour ne pas le rechercher deux fois.
   - `deposer` (essai), relire les noms, puis `deposer --ecrire` : les fiches arrivent « Prête » au sas des employeurs ; enregistrer `outils/sas/prevalidees.txt`.
   - Une enseigne déjà suivie (Intermarché, Leclerc…) ne fait jamais une fiche de plus : son magasin manquant se signale au bilan.
   - Le bilan dit combien ont été déposés et **combien restent sans confirmation**.

   **Vider la liste de la prospection approfondie, à chaque tournée (consignes 896, 898 et 899, Denis, 14/12/2026)** : même hors des six mois, traite ce que l’écran « Prospection » de l’outil garde en attente (fiches nouvelles et fiches à revoir). Pour chaque fiche, dans cet ordre :
   - **Doublon ?** Même structure déjà chez nous : ne rien créer. Comparer téléphone, adresse et site, garder la bonne donnée, compléter la fiche existante et dater le numéro confirmé. Puis la noter écartée ou revue (`decider` de `scripts/prospectionStructures.js` : `ecarter`, `trancher`, `revu`).
   - **Toujours en activité ?** Base officielle des entreprises ; sans numéro d’établissement : annuaire de l’administration, site de la structure, ou Google Maps à l’unité.
   - **Adresse, téléphone, site** : le numéro se confirme sur une seconde source (site de la structure, annuaire officiel ou Google Maps à l’unité, jamais de relevé en masse). Confirmé : la fiche part au sas. Introuvable : elle reste en attente, et le bilan la nomme.
   - **Jamais** l’adresse d’un abri pour des personnes victimes de violence.
   - **Chercher un numéro, et tout nouvel employeur ou structure (consigne 900, Denis, 14/12/2026)** : d’abord OpenStreetMap (une liste par département, via overpass-api.de ; le téléchargement se demande à Denis), rapprochée par nom ET commune (rue si le nom ne suffit pas) ; puis relire le numéro sur le site de la structure. Écarter les numéros partagés par deux magasins et les numéros d’un siège ou d’une fédération (cas du Secours populaire d’Aixe-sur-Vienne). Le reste : Google Maps à l’unité, jamais en série. Confirmé : le numéro arrive « Prête : un clic » (nouvelle fiche comprise). Seulement sur OpenStreetMap : « À regarder ». Rien : « Jamais vérifiée ». Pour les commerces : l’annuaire bottin.fr commune par commune (une page par métier et par ville : bottin.fr/villes/<commune>-<code INSEE>.htm) confirme la plupart des numéros avant Google Maps (mesuré : 103 sur 140). Toujours regarder la mention « Définitivement fermé » : la fiche passe « À regarder » avec proposition de retrait. Ne pas lire les pages que mappy.com ferme aux robots.

   **Ce qu'on garde (consigne 864, Denis, 13/12/2026)** : une structure ou un employeur seulement avec une **adresse fixe et un téléphone** (un site si possible) et un **nombre de salariés**, lu sur l'Annuaire des entreprises (au moins 10 sur place en priorité ; en dessous, dis pourquoi il mérite d'être proposé). La recherche de l'outil écarte d'elle-même les fiches sans adresse ou sans téléphone et affiche l'effectif. La prospection plus poussée est celle de l'outil privé de prospection de Denis, pas la tournée.

   **Sites en attente** (`F.sites-attente`) : ceux de l'écran « À faire maintenant » (`outils/veilleAttente.js`) : revenus, toujours fermés, à retirer ; dis-le au bilan, Denis décide.
4 bis. **Les départements voisins** (consignes 1188 à 1194 et 1203) : la recherche d'employeurs va jusqu'à 20 km autour de la Dordogne et de la Haute-Vienne (16, 17, 19, 23, 33, 36, 46, 47, 86), avec leurs agences d'intérim et leurs structures d'insertion, mais pas les autres structures. Registres : `employeurs-voisins.txt` et `structures-voisins.txt`. Une fermeture se propose au retrait ; une entreprise voisine qui a sa propre page de recrutement doit l'avoir dans les pages d'offres (au sas, Denis valide).
   Leurs pages de recrutement : `node outils/verification/recrutement-voisins/chercher.js`, puis `trier.js` et `deposer.js` (les pages vont au sas, Denis les ouvre).
4 ter. **Les bases des relevés** (consigne 1201, point `F.sources-releves`) : ouvrir chaque base de « releves » dans `outils/sources_tournee.json` et dire ce qui a changé depuis le dernier relevé (nouveaux établissements, fermetures, mise à jour du jeu de données).
5. **Numéros d'urgence** (`data/urgences.js`) et **répertoires** des freins, des métiers et des niveaux d'accès.
6. **Personne ne publie un numéro ou un employeur sans page officielle** : ces points ne vont jamais dans la pile « avec preuve ». Tu proposes, Denis valide dans « Qui fait quoi ».

**Trier la prospection (consigne 902, Denis, 14/12/2026)** : après la recherche, l’écran Prospection ne doit plus rien contenir à trier. Chaque fiche part au sas (« Prête » ou « À regarder » avec la raison), ou dans « écartées » avec la raison écrite ; les ressemblances sont tranchées. Denis n’a plus qu’à valider. **Rien ne reste « À regarder » (consigne 903)** : chercher une preuve (site de l’organisme, annuaire public, téléphonique, Google Maps) ; prouvé, la fiche passe « Prête » ; sinon elle est mise de côté, avec la raison.

`node scripts/tournee.js passage F fait "<en une ligne>"`

**Enchaîne avec le passage suivant** : `docs/tournee/Aides.md`.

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

## Les compteurs de « Qui fait quoi » repartent de zéro (consigne 909)

Après `tester-adresses` et le traitement des lignes « à corriger » et « sans réponse » : `node scripts/compteursChiffres.js annuaire <début de la tournée>`. Règle validée par Denis : site qui répond et activité ouverte au répertoire officiel ; sans site, le répertoire officiel suffit ; une page d’offres doit répondre. Les fiches non confirmées gardent leur date : essaie de les confirmer (page lue, annuaire officiel), puis `node scripts/compteursChiffres.js relue lieux:<id> employeurs:<id>` ; le reste va au bilan, avec le compte par raison. Le clic de Denis redate.
