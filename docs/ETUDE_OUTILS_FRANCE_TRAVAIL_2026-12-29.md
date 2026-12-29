# Étude : ce que les outils de France Travail peuvent apporter aux employeurs (consigne 1193)

Date : 29/12/2026. Étude seulement : rien n’est codé, aucun compte n’est créé.

## En une phrase

Ces outils peuvent aider à **trouver les employeurs qui nous manquent** et à **dire quels métiers manquent de monde**, mais ils ne remplacent pas nos fiches vérifiées.

## Ce qui existe déjà dans l’application

- L’enquête « Besoins en main-d’œuvre » : dans « Comprendre les chiffres » et « Les emplois en demande ».
- Un bouton vers le site La Bonne Boîte dans « Employeurs près de chez moi ».

## La contrainte qui commande tout

L’application est un site sans serveur. Les API de France Travail demandent une clé secrète, qui ne doit jamais se trouver dans une page publique. Les données seraient donc relevées **sur l’ordinateur de Denis**, rangées dans un fichier, puis publiées. Elles vieillissent entre deux relevés.

Il faut aussi un compte sur francetravail.io (nom, prénom, courriel, mot de passe) : **Denis le crée lui-même**.

## Les outils regardés

| Outil | Accès annoncé | Ce qu’il donne | Intérêt pour nous |
|---|---|---|---|
| La Bonne Boîte (API) | libre, avec compte | entreprises susceptibles d’embaucher dans les 6 mois : nom, SIRET, ville, code postal, position, métier, taille, note de 0 à 100. **Ni téléphone, ni adresse de rue** dans la réponse de recherche | **Fort**, pour repérer ce qui nous manque |
| Marché du travail | libre, avec compte | tension par métier et par territoire, offres, embauches, salaires | **Moyen** : enrichit « Les emplois en demande », pas les fiches d’employeurs |
| Mes évènements emploi | libre, avec compte | salons, rencontres de recrutement, portes ouvertes | **Réel mais fragile** : un évènement passé affiché ferait plus de mal que de bien |
| Synthèse des pages employeurs | libre, sous forme de vignette à insérer | présentation des employeurs qui ont une page sur francetravail.fr | **Faible pour l’instant** : clé nécessaire, à vérifier qu’elle n’apparaît pas dans la page |
| Offres d’emploi | accès conditionné (dossier examiné) | les annonces | **Non** : contraire à la règle du 16/10/2026 (seulement l’espace de recrutement de l’employeur) |
| API « Loi Plein Emploi », France Travail Connect | accès restreint | données sur les personnes | **Non**, jamais |
| Immersion Facilitée (hors France Travail) | clé sur demande à l’équipe | entreprises qui acceptent des immersions | **À creuser** : très adapté à notre public ; conditions de réutilisation non trouvées |

## Avis

**1. Recommandé : un outil de repérage sur l’ordinateur de Denis, avec La Bonne Boîte.**
Il interrogerait La Bonne Boîte pour nos communes et nos secteurs, puis sortirait la liste des entreprises **absentes de notre registre**. Elles passeraient par la même vérification que les autres (existence, téléphone ou site).
- Apport : une deuxième source, indépendante du relevé officiel, et utile aussi pour les entreprises de moins de 10 salariés (décision à venir).
- Risques : compte à créer ; le gain n’est pas connu avant essai (à mesurer sur un seul secteur et un seul bassin) ; la comparaison par SIRET ne vaudra que pour les fiches dont le SIRET a été gardé, les autres se compareront par nom et commune.

**2. Ensuite, si utile : les métiers en tension** dans « Les emplois en demande ».
- Apport : « dans ce métier, on manque de monde près de chez vous ».
- Risques : un indicateur de plus à expliquer simplement ; mise à jour trimestrielle à ne pas oublier.

**3. Déconseillé : un repère « recrute » sur les fiches.** La Bonne Boîte donne une prévision, pas un fait. Une personne fragile qui se déplace et entend « nous ne recrutons pas » le vivrait mal. Cela rejoint la règle « jamais “recrute régulièrement” ».

**4. Plus tard : évènements emploi.** Un simple lien vers le site officiel apporte déjà l’essentiel sans risque de date périmée.

## À vérifier avant de coder

- Les limites d’appels et les conditions exactes de La Bonne Boîte une fois le compte créé.
- La licence : les conditions générales de francetravail.io (version du 01/01/2025) imposent pour les données publiques la licence Etalab **avec partage à l’identique** des données modifiées. À lire avant de publier des données reprises. Pour un simple repérage, suivi de notre propre vérification, l’enjeu est faible.
- La réponse détaillée « Entreprise » de La Bonne Boîte : contient-elle un contact ? Non lue.
- La Bonne Boîte : peut-on ouvrir son site déjà réglé sur le secteur et la commune ? Si oui, notre bouton actuel serait bien plus utile, sans compte ni clé. Non vérifié.

## Sources

- [Catalogue des API](https://francetravail.io/produits-partages/catalogue)
- [La Bonne Boîte](https://francetravail.io/produits-partages/catalogue/bonne-boite-v2) et [sa documentation](https://francetravail.io/produits-partages/catalogue/bonne-boite-v2/documentation)
- [Marché du travail](https://francetravail.io/produits-partages/catalogue/marche-travail)
- [Mes évènements emploi](https://francetravail.io/produits-partages/catalogue/evenements-france-travail)
- [Synthèse des pages employeurs](https://francetravail.io/produits-partages/catalogue/synthese-pages-employeurs)
- [Conditions générales d’utilisation](https://francetravail.io/cgu)
- [API Immersion Facilitée sur data.gouv.fr](https://www.data.gouv.fr/dataservices/api-immersion-facilitee) (vue par une recherche, page non ouverte)

## Essai du 29/12/2026 : bâtiment, 30 km autour de Bergerac

Fait sur le site public de La Bonne Boîte, **sans compte**. Métiers relevés : maçon, électricien, plombier, peintre, voirie (la recherche « installateur solaire » n’a rien donné).

| Résultat | Nombre |
|---|---|
| Entreprises différentes proposées | 33 |
| Déjà dans notre registre | 25 |
| Absentes et utilisables : B.Cantiran (Creysse, 05 53 22 35 67), Locadour (Saint-Laurent-des-Vignes, 05 53 57 58 59), Tremblay TP (Pineuilh, 05 57 46 09 40) | 3 |
| Absentes, à confirmer : Echo&Co (site seul, sans adresse), RPCE maçonnerie (portable, site en https) | 2 |
| Absentes et inutilisables : Equans (ni téléphone ni site), deux artisans avec un portable seulement | 3 |

- Cantiran et Locadour ont 6 à 9 salariés d’après le relevé officiel : elles relèvent de la décision à venir sur les moins de 10 salariés.
- Tremblay TP n’est pas dans notre relevé officiel ; la raison n’est pas cherchée.
- Établissement non listé d’une entreprise déjà présente : pompes funèbres Authier, 82 rue de Bergerac à Mussidan.
- La fiche La Bonne Boîte donne le SIRET et la tranche d’effectif, pas de téléphone. L’effectif diffère parfois du relevé officiel.

**Conclusion : gain modeste** (3 fiches sûres sur 33 propositions, aucune de 10 salariés et plus d’après le relevé officiel). Un compte et un outil automatique ne se justifient pas maintenant ; à reprendre si Denis ouvre les moins de 10 salariés.

**Trouvaille utile :** le site s’ouvre déjà réglé sur un métier et une commune, par son adresse (`/public/recherche?rome=F1703&citycode=24037&distance=30`). Le bouton « La Bonne Boîte » de l’application pourrait donc arriver directement sur les résultats. La recherche se fait par métier, pas par secteur : il faudrait choisir un métier par secteur, ou laisser la personne le choisir. Ce format d’adresse n’est pas documenté, il peut changer.

## Complément du 29/12/2026 : qu’apporterait l’API en plus ? (documentation seulement)

| Information complémentaire possible | Ce que dit la documentation | Apport |
|---|---|---|
| Contact d’une entreprise (La Bonne Boîte, fiche « Entreprise ») | Mêmes champs que la recherche : nom, SIRET, taille, activité, position, potentiel. **Ni téléphone, ni courriel, ni rue** | Aucun |
| « Informations sur un territoire » | Population, population active, nombre d’établissements et de salariés par secteur, indicateur de dynamisme calculé automatiquement ; mise à jour annuelle (dynamisme : par trimestre) | Faible : « Comprendre les chiffres » couvre déjà le territoire |
| « Marché du travail » | Tension par métier et territoire, embauches, offres, salaires | Moyen : seul vrai complément, pour « Les emplois en demande » |
| « Mes évènements emploi » | Salons et rencontres de recrutement | Réel, mais à rafraîchir très souvent |
| data·inclusion (structures d’insertion) | API en accès conditionné ; la page n’affiche pas de détail | **Intéressant pour la consigne 1194**, si les mêmes données sont ouvertes sur data.gouv.fr (à vérifier) |

**En bref :** pour nos fiches d’employeurs, l’API n’apporte pas de renseignement de plus. Elle apporterait surtout des chiffres par métier. **Correction** : Denis a déjà un compte sur francetravail.io, utilisé par les programmes de `scripts/importFranceTravail/` (la clé est dans ses Documents, Claude ne la lit pas). Un essai réel est possible : Claude écrit le programme, Denis le lance, après avoir ajouté l’API voulue à son application sur le site.

**Note** : toute mention plus haut d’un compte « à créer » est dépassée (voir la correction ci-dessus). Les chiffres par métier de « Marché du travail » sont déjà dans l’application (`data/chiffresMetiers.js`, `data/territoireMetiers.js`).

## Essai de l'API La Bonne Boîte (29/12/2026, lancé par Denis)

Programme : `scripts/importFranceTravail/essaiBonneBoite.js`, départements 24 et 87, métiers proposés dans « Employeurs près de chez moi ». L'accès a été accepté. Liste reçue : `Documents\FRANCETRAVAIL_donnees\bonne-boite.json` (hors du dépôt).

Comparaison avec nos fiches **approximative** (par nom, commune, enseigne du registre officiel et adresse) :

| Résultat | Nombre |
|---|---|
| Entreprises différentes reçues | 2 868 |
| Reconnues tout de suite dans notre registre | 1 814 |
| Activités que nous écartons (administration, holdings, location de biens...) | 106 |
| Non reconnues | 948, dont 681 de moins de 10 salariés ou sans effectif utile |
| 10 salariés et plus, non reconnues, repassées une à une au registre officiel | 267 |

Sur ces 267 : 4 fermées, 14 retrouvées sous leur enseigne, 39 à la même adresse qu'une fiche, 35 grandes surfaces ou restaurants probablement déjà là sous leur enseigne, 103 déjà examinées pendant les relevés et non retenues, **20 jamais examinées**, et **52 employeurs publics**.

**Constat principal** : mes relevés écartaient tous les organismes publics. Il manque donc des maisons de retraite et établissements d'hébergement publics, des collèges et des lycées. Décision à prendre par Denis. La liste n'est ni vérifiée ni publiée.

**Avis sur l'API** : utile comme contrôle ponctuel (une fois par an), pas comme source directe : ni téléphone ni adresse de rue, et les noms sont souvent les raisons sociales.

**Suite (consigne 1197)** : 42 fiches ajoutées le 29/12/2026. Collèges, lycées et autres organismes publics non ajoutés.
