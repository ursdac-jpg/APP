# Veille complète demandée par Denis le 27/11/2026

Demande de Denis (27/11/2026) : Claude fait lui-même tous les balayages (législatif du mois, de la semaine, du trimestre), les chiffres, et le contrôle de toutes les fiches (dates, montants, durées, dispositifs), en cherchant sur les sites officiels (navigateur, Chrome pour les sites bloqués). Mode B, effort moyen.

**Règle** : rien n'est écrit dans les fiches publiées ni dans `outils/sas/`. Tout part en propositions dans `outils/retours/AAAA-MM-JJ/propositions/` (dossier privé, jamais commité), contrôlées par `node scripts/veilleProposer.js controler`. Denis verse dans les sas et valide. Exception : la tâche programmée de l'inflation (fichier de données du module, marche à suivre de `docs/VERIFICATIONS_A_DATE_FIXE.md`).

Ce fichier fait foi pour savoir ce qui est fait (protection contre le compactage de la conversation). Une case n'est cochée que quand le travail est réellement joué.

## Lots

- [x] [effort : moyen] Lot 1a : inflation de novembre (tâche programmée du 27/11)
- [x] [effort : moyen] Lot 1b : balayage législatif de novembre (01/11 au 27/11), 10 groupes de domaines, plus l'annoncé pour décembre et janvier
- [x] [effort : moyen] Lot 2 : veille de la semaine
- [x] [effort : moyen] Lot 3 : contrôle des fiches vérifiées avant le 15/10/2026 (une trentaine)
- [x] [effort : moyen] Lot 4 : contrôle des rayons mensuels (étranger, budget, emploi, juridique)
- [x] [effort : moyen] Lot 5 : contrôle des autres rayons, rayon par rayon
- [x] [effort : moyen] Lot 6 : chiffres du trimestre (seulement ce qui est déjà publié)

## Compte rendu par lot

(rempli au fur et à mesure)

**Outils (consigne 621)** : ChatGPT sans compte dans le navigateur peut servir à récupérer des informations ; ce qui reste non vérifié est regroupé en un seul message que Denis pose sur Perplexity.

**Lot 1a, FAIT le 27/11/2026** : Insee, Informations rapides n° 295 (https://www.insee.fr/fr/statistiques/9161375, parue le 27/11/2026, relue ce jour) : novembre 2026 provisoire 2,9 % sur un an, -0,7 % sur un mois ; énergie 19,2 %, alimentation 1,3 %, services 2,3 %, harmonisé 3,2 %. Série identique à celle déjà relevée, 2,9 ajouté. Données, Lexique et tests figés sur octobre mis à jour ; tâche marquée faite ; tâche suivante « chiffre définitif de novembre » ajoutée au 11/12/2026. Défaut corrigé au passage : les tâches de l'inflation pointaient vers une page Insee sans rapport (niveaux de vie 2014). Seuil de 2 % du Smic : sur l'indice d'ensemble, la hausse cumulée depuis juin 2026 reste d'environ 0,4 %, loin des 2 % (l'indice officiel du Smic est celui des ménages modestes hors tabac, non publié sur cette page : indication, pas une certitude).

**Lot 1b, FAIT le 27/11/2026** : les 10 messages du balayage de novembre envoyés à ChatGPT sans compte (Haute-Vienne ajoutée au message 10), chaque piste vérifiée sur la page officielle avant dépôt. **16 propositions** dans `outils/retours/2026-11-27/propositions/balayage.json` (contrôle : « Rien à corriger ») : Smic au 01/12 (décret paru, 12,51 euros de l'heure, 1 897,35 euros par mois) ; décret demandeurs d'emploi du 24/11 ; cumul emploi-retraite 2027 ; plafond des indemnités AT/MP ; Qualiopi (arrêté du 28/10) ; certification maître d'apprentissage ; Passeport de prévention ; Défenseur des droits et discriminations ; encadrement des loyers ; crédit à la consommation ; aide carburant des aides à domicile ; appli carte Vitale et FranceConnect ; micro-entrepreneurs et plateformes (2027) ; prime de Noël ; label ERIP prolongé jusqu'en 2028 ; convention métallurgie Nouvelle-Aquitaine.
- **Smic, décision de Denis à prendre** : l'entrée publiée « Hausse du Smic de 1,6 % annoncée » reste dans le balayage de novembre ; la nouvelle entrée a un autre intitulé (le contrôle ignore un intitulé déjà publié). Retirer l'ancienne entrée et mettre à jour `smic-inflation.json` et les textes qui citent 1 867,02 euros : maintenant ou le 01/12.
- **Écartés** (hors public ou sans effet concret) : concours d'ingénieurs de l'armement et de la défense, dossier électronique des agents publics, direction des victimes et des usagers, avenant n° 3 de l'annexe VIII (intermittents), DORA (outil des professionnels).
- **Non vérifiés, pour Perplexity** : instruction France Travail sur l'aide à la mobilité (Bulletin officiel n° 2026-62, page introuvable) ; accord-cadre 2026-2029 sur l'insertion des jeunes suivis par la justice (communiqué en PDF seulement) ; liste France compétences des métiers en émergence.
- **Défauts corrigés** : adresse Cap emploi fausse dans le message 4 de l'outil ; contrôle des propositions muet sur les intitulés déjà publiés (voir `ERREURS_ET_BUGS.md`).

**Demande de Denis du 27/11/2026 (article du Gref Bretagne sur le projet de transition professionnelle), FAIT** : mise à jour proposée de la fiche `former/former-projet-de-transition-professionnelle` dans `outils/retours/2026-11-27/propositions/fiches-rayon-former.md` (contrôle : « Rien à corriger ») : nouveau circuit de financement par Certif Pro à partir de 2027 (décret n° 2026-1027, relu sur Légifrance), priorités de classement des demandes, mot « Certif Pro » ajouté au lexique de la fiche. **Pour Perplexity** : le référentiel des dix priorités adopté par Certif Pro le 30/09/2026 n'a pas de page officielle trouvée (source : Gref Bretagne d'après l'AEF ; certif-pro.fr sans publication).

**Smic, décision de Denis du 27/11/2026** : le nouveau montant s'applique dans l'application le 01/12/2026, pas avant. Tâche programmée « Smic : appliquer le nouveau montant du 1er décembre 2026 » (outils/taches_programmees.json) et calendrier de VERIFICATIONS_A_DATE_FIXE.md à jour.

**Lot 2, FAIT le 27/11/2026** (semaine du 21/11 au 27/11) : demande de l'outil envoyée à ChatGPT sans compte (2 changements trouvés : Smic, calendrier de la Caf ; Légifrance, ministère du Travail, France Travail et Vie publique non ouverts de son côté) ; relevé fait aussi par Claude sur les actualités de Service-Public et le Journal officiel (déjà couvert par le lot 1b). **2 propositions** dans `outils/retours/2026-11-27/propositions/fiches-hebdo.md` (contrôle : « Rien à corriger ») : nouvelle fiche `budget/budget-dates-de-versement-caf` ; mise à jour de `etranger/etranger-comparabilite-diplome` (légalisation, apostille, simulateur de Service-Public). Pistes hors semaine gardées pour le lot 4 (rayons) : arrêt de la Cour de justice de l'Union européenne sur le remboursement des fraudes bancaires (Service-Public A19102, rayon budget) ; téléphone portable interdit au travail (A19129, rayon emploi). **À ouvrir à la main** : les actualités de France Travail (https://www.francetravail.org/accueil/actualites.html) répondent « page introuvable » au navigateur de Claude et à ChatGPT ; le site entier refuse le navigateur intégré, donc l'adresse n'est pas corrigée tant qu'elle n'est pas vérifiée dans un navigateur ordinaire.

**Lot 3, FAIT le 27/11/2026** : 32 fiches vérifiées avant le 15/10/2026 relues ; leurs chiffres, durées et conditions comparés aux pages officielles relues ce jour (23 pages Service-Public, plus ameli, Urssaf, pour-les-personnes-agees, sengager, Région Nouvelle-Aquitaine, Code du travail numérique). **3 propositions** (contrôle : « Rien à corriger ») : `former/former-compte-personnel-de-formation` et `francais/francais-se-former-pour-le-travail` (le projet de loi de finances pour 2027 prévoit de relever la participation de 150 euros au CPF, y compris pour certaines demandes validées depuis le 02/10/2026) ; `juridique/juridique-aide-juridictionnelle` (« timbre fiscal » corrigé en « contribution pour l'aide juridique de 50 euros »). **Sans écart** (pas de proposition, leur date de vérification n'avance donc pas) : FICP, microcrédit, saisie sur salaire, surendettement (2 fiches), aides à la création, demandeur d'asile, naturalisation, permis étranger, inaptitude, installation en agriculture (âge de la DNJA : 18 à 54 ans, conforme), armées (17 ans et demi, 29 et 32 ans), coût du travail (3 Smic du 1er janvier, conforme), lourdeur du handicap (6 770,50 et 13 479,45 euros), pension d'invalidité (moins de 62 ans), proche aidant (66 et 264 jours), RQTH, aides des jeunes et CEJ (566,17 euros), apprentissage, service civique, aménagement de peine, casier judiciaire, aide à la mobilité, financement du permis. Non relus sur leurs sources (à reprendre au lot 5) : régime micro au quotidien (page Urssaf vide pour le navigateur), suivi médical, régularisation par le travail, AGEFIPH.
**À suivre** : quand la loi de finances pour 2027 sera votée, mettre à jour la participation du CPF dans les deux fiches.

**Ordre de fin (consigne 622, Denis, 27/11/2026)** : après le dernier lot, (1) liste des sites que ni Claude ni ChatGPT n'ont pu ouvrir, Denis recopie leur contenu ; (2) Claude signale les articles intéressants, Denis les recopie, on fait les fiches ; (3) seulement alors, le message Perplexity, limité à ce qui reste non vérifié (quota gratuit).

**Lot 4, FAIT le 27/11/2026** (rayons étranger, budget, emploi, juridique : les 30 fiches non vues au lot 3, presque toutes vérifiées début novembre) : recherche des effets des textes parus depuis leur vérification. **2 propositions** (contrôle : « Rien à corriger ») : `juridique/juridique-discrimination-a-l-embauche` (ce que le Défenseur des droits doit expliquer, décret n° 2026-1092) dans `fiches-rayon-juridique.md` ; `budget/budget-rsa-prime-activite-reprise-emploi` (adresse déclarée une seule fois à la Caf, décret n° 2026-1090) dans `fiches-rayon-budget.md`. **CSP** : la fiche dit « prolongé jusqu'au 31/12/2026 » ; aucune annonce pour 2027 trouvée (Service-Public, Unédic) : tâche programmée « CSP : prolongé après le 31/12/2026 ? » au 15/12/2026, et point pour Perplexity. Pistes gardées pour plus tard : arrêt européen sur le remboursement des fraudes bancaires (Service-Public A19102, fiche `budget-fausses-aides-reseaux-sociaux`) ; téléphone portable interdit au travail (A19129, une décision de justice dans la fonction publique territoriale, intérêt faible).
**Lot 5, rouvert puis REFAIT le 27/11/2026 (demande de Denis : « Tout doit être vérifié pour être mis à jour », choix « Oui, avec trace »)** : toutes les fiches des 21 rayons relues une par une sur leurs sources (Service-Public, ameli, Caf, Urssaf, Unédic, ministères ; Chrome pour travail-emploi.gouv.fr, que le navigateur intégré refuse). Chaque fiche relue reçoit une proposition, pour que sa date de vérification avance. Résultat dans `outils/retours/2026-11-27/propositions/fiches-rayon-*.md` (contrôle : « Rien à corriger », 177 fiches, aucun doublon, aucun tiret long) :
- **142 « relue sans écart »** : seules la ligne de révision (sources relues, avec leur date) et la date de vérification sont écrites. Denis les valide sans case à cocher.
- **35 avec un changement** (texte ou sources). Principaux : mise à la retraite (exception du contrat de valorisation de l'expérience, loi n° 2025-989) ; index de l'égalité professionnelle maintenu en 2027 ; timbre du permis étranger (40 euros, 20 en Guyane) ; fonds d'aide aux jeunes « 18 à 25 ans » (2 fiches) ; garde en horaires décalés (seuil « dix heures » retiré) ; ASF à 200,78 euros ; plafond de 25 000 euros retiré de l'achat de véhicule (il ne vaut que pour les aides à domicile) ; clause sociale des marchés en vigueur le 22/08/2026 (2 fiches) ; montants de l'AGE ; sources mortes de France Travail remplacées ; sources officielles ajoutées à une quinzaine de fiches dont le texte était juste. Pour les vraies mises à jour, cocher « Redater » si toute la fiche a été relue.
- **Pas de proposition** : les 2 fiches « méthode » (ni source ni chiffre daté) et les 7 fiches de la liste « non vérifiées » ci-dessous.
- **Non vérifiées (pour Denis ou Perplexity)** : mutuelle obligatoire (ANI du 17/11/2017, 1,50 % des cadres : aucune source trouvée) ; apprendre le français près de chez soi (phrase sur Poitiers, « plus de 18 ans » ; l'OEPRE est confirmé) ; résidences sociales et FJT (18 mois ; seule source, une instruction de 2018) ; clause sociale (« 26 ans », guide de la DAJ en PDF refusé) ; métiers et intelligence artificielle, se former avant l'embauche (25 %), l'art d'accéder à l'emploi (francetravail.org inaccessible) ; garages et locations solidaires (page mes-aides vide).
- **Constat** : coquille sur Service-Public F815, un titre dit 201,78 euros, le corps du texte 200,78 euros (la fiche suit le corps du texte).
- **Méthode** : les preuves ont d'abord recopié des bandeaux de page (menus, « favoris ») ; toutes ont été remplacées par une phrase de la source qui porte un chiffre ou une date de la fiche (outil de travail, hors dépôt).

Premier passage du lot 5 (conservé pour mémoire) : le contrôle avait porté seulement sur l'effet des textes de novembre et sur les 4 fiches reportées du lot 3. **1 proposition** (contrôle : « Rien à corriger ») : `mobilite/mobilite-aide-carburant-grands-rouleurs-2026` (aide de 100 euros ouverte aux aides à domicile dès 30 km par jour en moyenne, page du ministère du Travail et des Solidarités du 05/11/2026) dans `fiches-rayon-mobilite.md`. **Fiches reportées, relues et sans écart** : régime micro au quotidien (Urssaf, bascule au réel après deux années de dépassement ; aucune actualité nouvelle sur l'ACRE), suivi médical (Service-Public A18964, dispense de visite de reprise depuis le 15/06/2026), AGEFIPH (aucun montant figé dans la fiche, liste des aides relue), régularisation par le travail (la voie « métiers en tension » finit le 31/12/2026 ; aucune prolongation trouvée, Légifrance bloqué par un contrôle anti-robots : tâche programmée au 05/01/2027 et point pour Perplexity). **Déjà à jour** : cumul emploi-retraite (décrets du 02/11/2026) et passeport de prévention. Les autres textes de novembre (indemnités d'accident du travail, encadrement des loyers, justificatif des micro-entrepreneurs des plateformes, carte Vitale et FranceConnect, label des ERIP) n'ont pas de fiche liée : ils restent dans le balayage. **Aide carburant** : les seuils de salaire sont formulés différemment selon Service-Public, solidarites.gouv.fr et info.gouv.fr ; la fiche suit Service-Public, point pour Perplexity.

**Lot 6, FAIT le 27/11/2026** : les chiffres du 3e trimestre déjà publiés sont déjà dans « Comprendre les chiffres » (chômage national à 8,2 %, Insee n° 270 du 10/11/2026 ; demandeurs d'emploi de la Dares). Les taux de chômage par région et département s'arrêtent encore au 2e trimestre sur le site de l'Insee : rien de neuf à proposer. Les autres chiffres attendus (taux localisés, offres d'emploi, emploi salarié, salaires par département, établissements) ont leur tâche programmée en décembre.

## Ordre de fin (consigne 622)

**Étape 1, sites que ni Claude ni ChatGPT n'ont pu ouvrir (Denis recopie leur contenu)** :
- Légifrance (contrôle anti-robots) : prolongation de la voie « métiers en tension » après le 31/12/2026 ; date du Journal officiel du titre de séjour (29/10/2026).
- francetravail.org (page introuvable) : actualités ; fiches « métiers et intelligence artificielle », « se former avant l'embauche » (25 %), « l'art d'accéder à l'emploi ».
- Bulletin officiel de France Travail n° 2026-62 : instruction sur l'aide à la mobilité.
- Bulletin officiel de l'Éducation nationale (contrôle anti-robots).
- Guide de la DAJ sur la clause sociale, en PDF (refusé) : âge de « 26 ans ».
- mes-aides.francetravail.fr, transport (page vide) : garages et locations solidaires.
- urssaf.fr, page DPAE (aucune réponse).

**Étape 2, articles intéressants (Denis les recopie, puis les fiches)** :
- Service-Public A19102 : arrêt de la Cour de justice de l'Union européenne sur le remboursement des fraudes bancaires (fiche `budget-fausses-aides-reseaux-sociaux`).
- Service-Public A19129 : téléphone portable interdit au travail (intérêt faible, fonction publique territoriale).

**Étape 3, message Perplexity** : seulement après les étapes 1 et 2, limité à ce qui reste non vérifié (points listés aux lots 1b, 4 et 5).

**Étapes 1 et 2, FAITES le 27/11/2026 (pages copiées par Denis)** : 6 propositions de plus dans `outils/retours/2026-11-27/propositions/` (contrôle : « Rien à corriger », 180 fiches en tout) :
- `etranger-regularisation-par-le-travail` : article L435-4 du Ceseda relu (version au 27/11/2026) : voie « métiers en tension » applicable jusqu'au 31/12/2026, pas de prolongation à cette date (tâche du 05/01/2027 maintenue).
- `etranger-titre-de-sejour-et-travail` : décret n° 2026-308 relu (Journal officiel du 25/04/2026) ; la date du 29/10/2026 concerne le décret n° 2026-1001, déjà relu le 08/11.
- `former-metiers-et-intelligence-artificielle-vision-des-employeurs` : chiffres confirmés sur l'article de francetravail.fr (nouvelle source) ; paragraphe ajouté sur la façon de se préparer. L'adresse de l'étude sur francetravail.org est gardée : l'article de France Travail y renvoie lui-même.
- `mobilite-garages-et-locations-solidaires` : page « Réparer votre véhicule » en Nouvelle-Aquitaine (nouvelle source), paragraphe ajouté.
- `francais-apprendre-pres-de-chez-soi` : ateliers OEPRE corrigés d'après la circulaire du 04/09/2025 (12 à 15 parents, 60 à 100 heures, au lieu de 8 à 15 et 60 à 120).
- `budget-fausses-aides-reseaux-sociaux` : paragraphe ajouté sur le remboursement par la banque (Service-Public A19102, arrêt européen du 15/10/2026).
- **Sans proposition** : « se former avant l'embauche » (25 %), confirmé par Denis, qui l'a relu lui-même (la fiche avait été relue le 18/11) ; téléphone portable au travail (A19129) : un seul jugement de tribunal administratif dans la fonction publique, pas de fiche ; Bulletin officiel de France Travail n° 2026-66 : seulement des délégations de signature, rien pour le public. Le guide de la DAJ en PDF refuse toujours l'accès (erreur 403).
- **Pas encore copiés** : l'art d'accéder à l'emploi, les actualités de France Travail.

**Étape 3, message Perplexity (préparé le 27/11/2026, à coller par Denis, réponse à recoller à Claude)** :

```
@Recherche sur le Web

Je vais te donner une liste de 11 points à vérifier, au 27 novembre 2026, pour la France.

Tu dois vérifier UNIQUEMENT sur des sites OFFICIELS : service-public.gouv.fr, legifrance.gouv.fr, travail-emploi.gouv.fr, francetravail.fr, francetravail.org, francecompetences.fr, economie.gouv.fr, justice.gouv.fr, ecologie.gouv.fr, solidarites.gouv.fr, info.gouv.fr, unedic.org, certif-pro.fr, le site du ministère concerné.

Tu privilégies toujours la fiabilité plutôt que la quantité.

Pour chaque point :
1. Ouvre la page officielle qui répond.
2. Lis uniquement ce qui est affiché sur cette page.
3. N'utilise aucun blog, site d'avocat, site d'actualité, comparateur ou forum.
4. N'invente jamais une information.
5. Si tu ne trouves pas de page officielle, indique « non vérifiable ».
6. Si la page dit autre chose que ce que j'écris, indique « corrigé » et donne ce que dit la page.
7. Si tout correspond exactement, indique « confirmé ».

Réponds uniquement sous cette forme, une ligne par point :

numéro | statut | URL de la page officielle | date affichée sur la page | passage recopié mot pour mot (une ou deux phrases)

Ne fais aucun commentaire. Si tout ne tient pas dans une réponse, continue avec PARTIE 2.

1. Le contrat de sécurisation professionnelle (CSP), prolongé jusqu'au 31 décembre 2026 : est-il prolongé en 2027 ?
2. La régularisation par le travail dans les métiers en tension (article L435-4 du Ceseda), applicable jusqu'au 31 décembre 2026 : un texte paru la prolonge-t-il ?
3. L'accord national interprofessionnel du 17 novembre 2017 sur la prévoyance des cadres : cotisation à la charge de l'employeur égale à 1,50 % de la tranche de rémunération inférieure au plafond de la Sécurité sociale ?
4. Résidences sociales : occupation d'un mois renouvelable, accueil d'un mois à deux ans au maximum ?
5. Clause sociale d'insertion dans les marchés publics : les jeunes de moins de 26 ans sans qualification font-ils partie des publics visés (guide de la direction des affaires juridiques sur les aspects sociaux de la commande publique) ?
6. Aide au carburant pour les aides à domicile (2026) : quelle est exactement la condition de salaire, et la condition de 30 km par jour en moyenne ?
7. France Travail : instruction sur l'aide à la mobilité publiée au Bulletin officiel n° 2026-62 : que change-t-elle (montants, conditions) ?
8. Accord-cadre 2026-2029 sur l'insertion professionnelle des jeunes suivis par la justice : date de signature et contenu principal.
9. France compétences : liste 2026 des métiers en émergence ou en particulière évolution : date de publication.
10. Certif Pro : référentiel des priorités de financement du projet de transition professionnelle adopté le 30 septembre 2026 : quelles sont ces priorités ?
11. France Travail, dispositif « L'art d'accéder à l'emploi » (avec le ministère de la Culture) : lancé au niveau national en novembre 2026 ?
```

**Réponse de Perplexity reçue le 27/11/2026, PAS ENCORE TRAITÉE (pause demandée par Denis)** :
- Confirmés sans changement : CSP jusqu'au 31/12/2026 (Légifrance JORFTEXT000053019730, rien pour 2027) ; L435-4 jusqu'au 31/12/2026 (rien pour 2027) ; ANI du 17/11/2017, 1,50 % (Légifrance KALIARTI000036732016 : à ouvrir pour la preuve, puis proposition « relue » de `employeurs-mutuelle-obligatoire`).
- Résidences sociales : Légifrance LEGIARTI000053561389 (01/08/2026) confirme « un mois renouvelable par tacite reconduction », pas la durée « d'un mois à deux ans » : à vérifier sur la page, puis corriger ou nuancer `logement-residences-sociales-fjt`.
- France compétences : liste des métiers en particulière évolution ou en émergence actualisée le 29/10/2026 (page du 10/11/2026, francecompetences.fr/fiche/metiers-en-particuliere-evolution-ou-en-emergence-la-liste-est-actualisee/). Aucune fiche n'en parle : voir si une fiche du rayon « former » doit l'ajouter.
- Non vérifiables : clause sociale (26 ans), aide carburant des aides à domicile, BO France Travail 2026-62, accord-cadre justice 2026-2029, priorités Certif Pro, « L'art d'accéder à l'emploi ». Rien à proposer, les fiches restent telles quelles.

**Réponse de Perplexity TRAITÉE le 27/11/2026** (pages rouvertes par Claude sur Légifrance et France compétences) : 2 propositions de plus (contrôle : « Rien à corriger », 182 fiches en tout).
- `logement-residences-sociales-fjt` : « d'un mois à deux ans au maximum » retiré (absent de la convention type en vigueur depuis le 01/08/2026) ; ajouté : contrat d'un mois renouvelé tant que le résident le souhaite, préavis d'un mois ramené à huit jours (emploi trouvé, mutation, perte d'emploi, offre de logement). Source Légifrance ajoutée.
- `employeurs-mutuelle-obligatoire` : relue, 1,50 % confirmé ; page Légifrance de l'accord ajoutée aux sources.
- France compétences, liste actualisée le 29/10/2026 : écartée (deux métiers d'ingénieur en intelligence artificielle, procédure réservée aux organismes de certification).
- CSP et L435-4 : rien pour 2027, tâches programmées inchangées. Les 6 points « non vérifiables » restent tels quels.
- **Reste** : Denis verse les propositions dans les sas et valide (« relue » sans case ; cocher « Redater » pour les vraies mises à jour).

**Validation par Denis, 27/11/2026** : 155 mises à jour publiées en 4 lots (commits b060bc7d, 59a04864, ab1a05c0, 7d6722a0). Les 42 restantes (26 fiches dont la nouvelle fiche Caf, 16 changements du balayage dont le Smic) étaient refusées par deux contrôles, corrigés au commit 8c10a119 ; essai complet réussi sur une copie du dépôt. **Reste** : Denis relance « Enregistrer » pour ces 42.
**Hors de cette veille** (pas dans les lots) : les chiffres des mots du Lexique, les fiches « Près de chez moi » (lieux, employeurs). **Restent non vérifiables** (ni Claude, ni ChatGPT, ni Perplexity n'ont trouvé de page officielle) : clause sociale (moins de 26 ans), aide carburant des aides à domicile, Bulletin officiel France Travail n° 2026-62, accord-cadre justice 2026-2029, priorités Certif Pro, « L'art d'accéder à l'emploi » ; les fiches gardent leur texte déjà vérifié.

**CLOS le 27/11/2026** : les 42 dernières propositions publiées par Denis (commit 033db30e) ; sas des fiches et des changements vides. Le changement du Smic est publié comme annonce ; le montant du bloc « Le Smic et l'inflation » s'applique le 01/12/2026 (tâche programmée).
