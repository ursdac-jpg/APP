# Vérification des numéros de téléphone (consigne 749)

**État au 09/12/2026 : étapes 1, 2 et 3 faites, tests complets des structures et des employeurs faits. Reste : la validation en lot (reportée à mars 2027) et le traitement des numéros à la main.**

## Déjà mesuré

- 2 147 numéros dans les registres : 1 029 pour les structures, 1 118 pour les employeurs (1 879 numéros différents, dont 39 numéros courts), sur 1 934 fiches. Un numéro répété dans une même fiche est compté une fois.
- Dernier test du mois (06 et 07/12/2026), numéros retrouvés automatiquement sur une page : structures 692 sur 1 036 (67 %), employeurs 479 sur 1 049 (46 %). Soit 1 171 sur 2 085 (56 %).
- 35 fiches portent déjà la mention « numéro vérifié à la main » (`outils/controles/test_numeros_verifies.json`).

## Ce que le contrôle actuel lit

- Le site de la fiche, la page de recrutement et au plus 2 pages « contact » (`outils/veilleControle.js`, `outils/veilleControleSas.js`).
- Il ne lit **pas** les adresses écrites dans la colonne « source », ni l'annuaire officiel (api-lannuaire.service-public.fr).
- Les « petits employeurs locaux » : seule l'ouverture de l'entreprise est contrôlée, aucune page n'est lue, donc leur numéro n'est jamais retrouvé.

Le taux de 56 % peut donc sans doute monter : c'est à mesurer.

## Reste à faire

1. Ranger les numéros : page à relire (site ou source), annuaire officiel, annonce ou répertoire seulement, aucune piste.
2. Sur un échantillon des numéros non retrouvés, relire la page source et interroger l'annuaire officiel, puis mesurer le gain.
3. Écrire à Denis la proposition courte : ce qui peut être automatique, ce qui reste à la main (en nombre), ce qu'un contrôle ne prouve pas, une recommandation.

## Mesures du 09/12/2026 (lecture seule, rien modifié)

Rangement des 2 147 numéros par origine, avec ce que le dernier test du mois en a retrouvé :

| Origine | Numéros | Déjà retrouvés | Non retrouvés |
|---|---|---|---|
| Annuaire officiel (Service-Public) | 574 | 378 | 196 |
| Site de la fiche | 1 371 | 793 | 561 (17 jamais testés) |
| Pas de site, une adresse dans la source | 103 | 0 | 101 |
| Petit employeur (répertoire seul) | 50 | 0 | 50 jamais testés |
| Répertoire ou annonce, sans page | 16 | 0 | 14 |
| Aucune piste écrite | 33 | 0 | 33 |

Échantillons (relecture réelle, lecture seule) :
- Annuaire officiel : 37 numéros sur 40 retrouvés en interrogeant l'annuaire de la commune. Preuve faible si on cherche par commune seulement : il faudra aussi comparer le nom.
- Site de la fiche : 3 sur 40 retrouvés de plus en relisant site, page de recrutement et adresses de la source. 18 sur 40 : site qui refuse les robots ou ne répond pas.
- Adresse de la source seule : 0 sur 25 (ce sont des pages de liste générales, pas la page de la structure).

Estimation : environ 1 390 numéros (65 %) pourraient être prouvés automatiquement (1 171 déjà + environ 180 par l'annuaire + environ 40 par relecture), environ 750 resteraient à la main.

Points à trancher : la date de vérification d'une fiche vaut aussi pour son site (une date propre au numéro ?) ; et valider en lot les fiches dont tous les numéros sont prouvés (Denis voit la liste et valide).

Scripts de mesure : dossier de notes de la session (`ranger_numeros_749.js`, `echantillon_numeros_749.js`).

## Audit pour la validation en lot (09/12/2026, lecture seule, rien codé)

- Le test du mois donne « tout retrouvé » (site, nom, page de recrutement, tous les numéros) à 1 137 fiches : 449 employeurs et 688 structures. Toutes sont déjà datées de moins de 6 mois : il n’y a rien à renouveler aujourd’hui.
- Dates des fiches (employeurs et structures) : 265 d’octobre, 3 977 de novembre, 138 de décembre 2026. La règle des 6 mois (plus de pastille verte) ne touche donc les premières qu’en avril 2027.
- Une validation en lot réutilise l’opération « valider » existante (limite de 2 500 fiches par enregistrement) ; il faudrait seulement un bouton et une liste dans le panneau des fiches. Le risque : dater d’aujourd’hui sur la seule preuve d’une relecture automatique ; limite proposée : seulement les fiches au verdict « complet », jamais celles où seul le numéro est prouvé.
- Conclusion : le lot n’est pas utile avant le printemps 2027. À préparer en mars 2027 ; d’ici là, seul le gain de preuves automatiques (annuaire officiel, relecture élargie) réduit le travail à la main.

## Étape 1 faite le 09/12/2026 : l'annuaire officiel dans le test du mois

- Nouveau `outils/veilleAnnuaire.js` (lecture seule) ; branché dans `outils/veilleControleSas.js` pour les **structures seulement** (registre `lieux`, jamais les employeurs). Affichage dans `outils/veille.html` (preuves des numéros). Essais : `tests/veilleAnnuaire.test.js`.
- Un numéro non retrouvé sur les pages est cherché dans l'annuaire de la commune (code INSEE tiré des fichiers `communes-*.txt`). Deux niveaux : « nom » (même numéro et un nom en commun, ou le sigle) = compté retrouvé ; « commune » (même numéro, autre nom) = signalé, jamais compté.
- Mesure sur les 336 numéros de structures non retrouvés au test du 06/12 : 170 deviennent retrouvés, 5 sont signalés, 137 absents de l'annuaire, 24 sans commune connue. La mesure a corrigé la règle de nom (les « France services - Commune » comptent).
- Rien n'est écrit dans un registre, aucune fiche n'est datée. Les nouveaux résultats apparaissent au prochain test du mois (ou au contrôle d'un registre de structures).
- Reste : étape 2 (deux piles « prouvés » et « à la main » dans l'outil), étape 3 (les environ 750 restants avec un assistant), et les deux choix de Denis (date propre au numéro, validation en lot).

## Relecture élargie faite le 09/12/2026 (suite de l'étape 1)

- Pour un numéro encore non retrouvé, le test du mois lit aussi : (1) les adresses https écrites dans la colonne « source » de la fiche (jamais l'annuaire officiel, les répertoires de données ni les réseaux sociaux ; la page doit porter le nom de la fiche) ; (2) quatre autres pages au plus du même site (agences, magasins, mentions légales, adresses et contacts, horaires...). Une page de plus n'est lue qu'une fois, même pour plusieurs fiches. Employeurs et structures. Code : `outils/veilleControle.js` (`liensComplementaires`, `lireUnePageDePlus`), `outils/veilleControleSas.js`, essais `tests/veilleRelectureElargie.test.js`.
- Règle de comparaison de l'annuaire corrigée : les noms de département et de région ne comptent plus comme « un nom en commun » (la Préfecture n'était pas « Direction des sécurités - Haute-Vienne »).
- Affichage dans l'outil vérifié (registre des structures, fiche CIO de Sarlat et fiche BGE Limousin) : la ligne « dans l'annuaire officiel, sous le nom ... » et la ligne « écrit sur la page citée comme source ... » avec leur lien.
- Vrai test sur 60 fiches de structures dont un numéro n'était pas retrouvé au test du 06/12 (résultats gardés sur le poste, dossier ignoré par Git) : 35 numéros sur 60 prouvés en plus (27 par l'annuaire, 7 par une page supplémentaire, 1 par un autre moyen). Sur 20 autres fiches, 10 numéros sur 18.
- Estimation sur l'ensemble : environ 1 460 numéros prouvés sur 2 147 (68 %) au lieu de 1 171 (56 %), environ 690 restent à la main. Le chiffre définitif viendra du prochain test du mois complet.
- Pas fait : la relecture élargie n'a pas été essayée en vrai sur les employeurs (seulement mesurée sur 60 numéros : environ 13 % de gain, sites qui refusent les robots toujours à la main) ; deux piles « prouvés » et « à la main » dans l'outil (étape 2) ; assistant pour les restants (étape 3). Validation en lot : reportée à mars 2027.

## Étapes 2 et 3 faites le 09/12/2026

- **Essai réel sur 50 employeurs** (64 numéros) : 7 numéros prouvés en plus sur 49 non retrouvés (environ 14 %), par une autre page du site (2) ou par la page citée comme source (5). Les sites qui refusent les robots restent à la main.
- **Test complet des 1 223 structures** (lancé et terminé le 09/12, environ une heure) : 875 numéros prouvés sur 1 037, contre 692 au test du 06/12. Gain : 183 (172 par l'annuaire officiel, 13 par une page de plus, 10 d'entre eux par la page de la source). 4 numéros sont dans l'annuaire sous un autre nom : signalés, non comptés.
- **Étape 2** (`outils/veille.html`) : dans « Qui fait quoi », une phrase donne le nombre de numéros prouvés et à regarder à la main (avec la raison : site fermé aux robots ou muet, pas de site, site lu sans le numéro), et deux filtres « Numéros : tous prouvés par le contrôle » et « Numéros : à regarder à la main » séparent les deux piles. Vérifié à l'écran : structures (741 prouvés, 286 à la main avant le test complet) et employeurs (595 et 453).
- **Étape 3** : `node scripts/numerosALaMain.js` écrit `outils/retours/numeros-restants/a-la-main.txt` (dossier ignoré par Git) : les numéros non prouvés, rangés en quatre groupes (A site lu sans le numéro, B site fermé aux robots, C pas de site, D annuaire sous un autre nom), avec nom, commune, numéro, site et identifiant de la fiche. Au 09/12 après le test des structures : 2 181 numéros, 1 524 prouvés (page, annuaire ou vérifié par Denis), 657 à la main : A 343, B 117, C 193, D 4.
- **Gain total** : environ 1 334 prouvés avant (1 171 par le test et environ 163 vérifiés à la main par Denis), 1 524 maintenant (70 %), soit 190 de plus. Un test complet des employeurs devrait ajouter environ 80 (non lancé : il dure plusieurs heures).
- Rien n'est écrit dans un registre, aucune fiche n'est datée. Le traitement des 657 restants se fait par groupes depuis les filtres de l'outil ou la liste ; un assistant n'a pas été sollicité (aucune recherche web).

## Test complet des employeurs fait le 09/12/2026 (chiffres définitifs)

- Lancé à 11 h 53, terminé en 12 minutes (3 157 fiches : beaucoup d'enseignes partagent le même site, lu une seule fois). Aucune erreur.
- Employeurs : 517 numéros prouvés sur 1 119 (avant les vérifications à la main de Denis), dont 39 par une page de plus (13 par la page de la source, 26 par une autre page du site). Au test du 06/12 : 486 sur 1 049. Le registre a gagné 70 numéros depuis (Montpon et autres), d'où un gain net plus faible que l'estimation de 80 : 39 numéros prouvés par la relecture élargie.
- Structures (test complet du matin) : 875 sur 1 037, dont 172 par l'annuaire officiel et 13 par une page de plus.
- **Total au 09/12/2026 après les deux tests complets : 1 555 numéros prouvés sur 2 181 (71 %), 626 à regarder à la main** (prouvés = écrits sur une page, dans l'annuaire officiel ou vérifiés par Denis). Avant ce chantier : environ 1 334 (1 171 par le test et environ 163 vérifiés à la main). Gain : environ 221 numéros (224 par les nouveaux moyens, moins les numéros ajoutés au registre depuis).
- Les 626 restants, par groupe : A site lu sans le numéro 349, B site fermé aux robots 128, C pas de site 145, D annuaire sous un autre nom 4. Liste : `node scripts/numerosALaMain.js`.
- La relecture élargie ne dépasse pas 39 numéros pour les employeurs : les numéros par magasin des grandes enseignes (sites qui refusent les robots, listes de magasins) restent surtout à la main.
