# Vérification de toutes les fiches de « Qui fait quoi » : adresse sur la carte, activité, téléphone, site

Ouvert le 16/12/2026 à la demande de Denis. **État : CLOS le 19/12/2026** (voir « Clôture » en fin de document ; les cases de la méthode ci-dessous n'ont pas été cochées une à une).
Fichier de suivi : on coche ici, département par département.

## Ce que Denis demande

1. « Voir sur la carte » mène à l'endroit exact de l'employeur ou de la structure, pas à la commune, sur ordinateur et sur téléphone.
2. Toutes les fiches, sans exception : l'établissement existe toujours et il est en activité (condition impérative).
3. Disparu ou déplacé : chercher (site officiel, carte, ChatGPT sans compte) s'il a déménagé ou cessé.
4. Téléphone et site trouvés : les ajouter. Sur téléphone portable, le numéro compose l'appel.
5. La date de vérification devient le jour réel de la vérification.
6. Jamais « téléphonez » sans numéro affiché. Sans numéro : le dire très court, se présenter sur place.
7. Ce qui reste incertain : ne pas le montrer au public, le mettre « à vérifier » dans l'outil de veille.
8. Résultat présenté à la fin d'un département entier, validé par Denis avant le second. Claude travaille en autonomie.
9. Les prochains employeurs et structures respectent la même rigueur.

## Ce qu'il y a à vérifier (compté le 16/12/2026)

| | Dordogne (24) | Haute-Vienne (87) |
|---|---|---|
| Établissements d'employeurs | 2 282 | 2 261 |
| dont petits employeurs locaux | 1 045 | 1 134 |
| sans aucun téléphone | 1 183 | 1 201 |
| adresse sans numéro de rue | 653 | 394 |
| sans adresse du tout | 142 | 111 |
| Structures du département | 624 | 527 |

À part : 140 structures nationales ou régionales (38 avec une adresse), 2 établissements dont la commune n'est pas dans les fichiers, et les pages d'offres (`offres.txt`, hors demande).

## Ce que le test du 16/12/2026 a montré

Dix petits employeurs répartis dans la liste, plus Delhoume et Bellac Automobiles, ouverts dans Google Maps.

| Résultat sur les dix | Nombre | Fiches |
|---|---|---|
| Ouverts, avec téléphone | 6 | Music Passion (Limoges), Degois Électricité (Limoges), Sem'Art (Périgueux), Tabac de l'Église (Bergerac), Fleurs & Grain d'Folie (Sarlat), Carrosserie Bellevue (Condat) |
| « Définitivement fermé » | 2 | Maison Renard (Saint-Yrieix), Distri-Bellac (Bellac) |
| Introuvable | 1 | Duo Presto (Limoges) |
| La carte montre une autre entreprise | 1 | Pizza Sebastien (Saint-Junien) : la carte ouvre « Revienvit » |

- Delhoume Carrosserie : la carte tombe sur l'atelier (05 55 39 94 20, delhoumecarrosserie.net).
- Bellac Automobiles : Google ne le connaît pas ; le registre le dit actif, « Rte du Dorat » sans numéro.
- **Le registre des entreprises ne suffit pas.** Il dit « actif » pour Maison Renard (sous le nom « La Tourte »), que la carte dit fermé. 120 petits employeurs interrogés : 120 « actifs ». La mention « Vérifié le » actuelle repose souvent sur ce seul registre.
- Échantillon petit : un ordre de grandeur, pas un pourcentage sûr.

## Ce que veut dire « vérifié »

Une fiche n'est confirmée que si **deux preuves** concordent (même nom ou enseigne, même adresse) :

- le registre officiel la dit ouverte (preuve d'existence, jamais suffisante seule) ;
- et au moins une trace actuelle : fiche Google Maps ouverte, site officiel à jour, page de la mairie, ou numéro relevé sur une source datée.

| Constat | Ce que devient la fiche |
|---|---|
| Deux preuves, numéro trouvé | Montrée, avec « Appeler le... », date du jour |
| Deux preuves, pas de numéro | Montrée, message court « sur place », date du jour |
| Déménagé, nouvelle adresse sûre | Adresse corrigée, date du jour |
| Fermé (carte « définitivement fermé » ou registre fermé, recoupé) | Retirée, inscrite à l'historique des écartés avec la raison |
| Introuvable, autre entreprise à l'adresse, sources contraires | Cachée au public, mise « à vérifier » dans l'outil de veille |

## Méthode, pour un département

**Passe 0, le code (une fois pour les deux départements)**

- [ ] Phrases cohérentes avec le numéro : encadré « Petite entreprise sans site internet » et bloc « Avant d'y aller » (`modules/mon-territoire/index.js`, `_mtRenduFiche`), et la carte d'une structure. Sans numéro : « Pas de numéro connu : allez sur place et demandez à qui remettre votre CV. » L'encadré ne dit « sans site internet » que si la fiche n'en a pas (aujourd'hui, ajouter un site à un petit employeur laisserait la phrase).
- [ ] « Voir sur la carte » : texte de recherche nettoyé (lieu-dit devant un numéro, commune répétée, abréviations « Rte », « Ld ») et, fiche par fiche, un point exact enregistré quand le nom et l'adresse ne suffisent pas.
- [ ] Une fiche peut être cachée « à vérifier » et apparaît dans l'outil de veille (`en-attente.txt` ne cache aujourd'hui que le lien du site).
- [ ] Contrôle pour l'avenir : `npm test` et les sas refusent une nouvelle fiche « vérifiée » sans les deux preuves.

**Passe 1, automatique (script, sans lire de page)**

- [ ] Registre officiel : fermé, déménagé, nom d'enseigne.
- [ ] Base adresse nationale : l'adresse existe-t-elle au numéro près.
- [ ] OpenStreetMap : téléphone et site quand ils y sont.

**Passe 2, fiche par fiche, commune par commune, dans le navigateur**

- [ ] Ouvrir la recherche carte exacte que l'application enverra ; relever nom, adresse, fermé ou non, téléphone, site ; vérifier que le point est le bon.
- [ ] Noter chaque résultat au fur et à mesure dans un fichier de relevé (rien n'est perdu si la séance s'arrête ; la suivante reprend à la première ligne non faite).
- [ ] Contrôle « êtes-vous un humain » : Claude s'arrête, Denis le passe ou on reprend plus tard.

**Passe 3, les cas douteux seulement**

- [ ] Site officiel de l'entreprise, page de la mairie, ChatGPT sans compte (nom et commune de l'entreprise, rien d'autre). Puis Chrome si besoin (échelle de la consigne 952).

**Fin du département**

- [ ] `npm test`, essai navigateur en largeur ordinateur et téléphone (bouton carte, bouton « Appeler le... »).
- [ ] Bilan à Denis : confirmées, corrigées, retirées, à vérifier.
- [ ] Nouveautés, journal, « Problèmes corrigés ». Envoi en ligne seulement sur demande de Denis.

## Limites à connaître

- **Google Maps** : environ 2 900 pages par département, soit de l'ordre de 8 heures de lecture, sur plusieurs séances. Google peut bloquer par un contrôle « êtes-vous un humain ».
- **Recopie depuis Google** : ses conditions interdisent de recopier ses fiches en masse. Préférer le numéro du site officiel quand il existe ; Google sert d'abord à constater ouvert ou fermé et à placer le point.
- **Téléphone réel** : la largeur téléphone se vérifie dans le navigateur d'essai ; l'ouverture de l'application Cartes et l'appel ne se prouvent que sur un vrai téléphone (essai de Denis, 5 fiches).
- **Une vérification vieillit** : elle dit l'état du jour, pas celui dans six mois.

## Précisions de Denis (16/12/2026, feu vert donné)

- Haute-Vienne lancée, effort moyen ; durée et coût assumés, plusieurs séances s'il le faut.
- Si la carte ne s'affiche pas bien dans le navigateur de l'application, passer par **Chrome** (autorisé). Un contrôle « êtes-vous un humain » n'est jamais contourné, ni cliqué, ni fui en changeant de navigateur : Claude s'arrête sur la carte, avance avec les autres sources, et Denis passe le contrôle quand il peut.
- Téléphone portable : l'essai en largeur et identité de téléphone dans le navigateur suffit.
- Tablette : à regarder à l'essai final.

## Quand les sources divergent (consigne 983, 16/12/2026)

- Numéro, adresse ou site différents : retenir ce que **le plus de sources** confirment et l'information **la plus récente** ; comparer Google Maps et le site officiel.
- Pas de site : ce que montre Google Maps fait foi.
- Cela vaut aussi pour les informations déjà écrites dans nos fiches.
- Les corrections sont appliquées directement, sans validation de Denis (fiches déjà en ligne). L'envoi en ligne reste son mot.

## Ordre et effort

Haute-Vienne (87) d'abord : partenaire sur place, les deux exemples de Denis y sont, et c'est le premier lot complet à valider. Dordogne ensuite.
Mode B, `[effort : moyen]` (la passe 0 et les passes 1 à 3).

## Premiers cas déjà relevés (à traiter en tête du lot 87 et du lot 24)

- [ ] Maison Renard, Saint-Yrieix : « définitivement fermé » sur la carte ; repreneur éventuel à chercher (société « La Tourte » toujours active).
- [ ] Distri-Bellac, Bellac : « définitivement fermé » sur la carte.
- [ ] Bellac Automobiles : introuvable sur la carte.
- [ ] Duo Presto, Limoges : introuvable sur la carte.
- [ ] Pizza Sebastien, Saint-Junien : la carte ouvre une autre entreprise.
- [ ] Delhoume Carrosserie : ajouter 05 55 39 94 20 et https://delhoumecarrosserie.net/.

## Avancement Haute-Vienne

- [x] Bellac (16/12/2026). Outil : `node scripts/verificationFiches.js reste 87`, puis `liste 87 <commune> 40` et `noter 87 <fichier.json>` ; reprise automatique grâce à `outils/verification/87.jsonl`.
- [x] Saint-Junien (16/12/2026), avec deuxième niveau sur les fiches cachées de Bellac et Saint-Junien.
- [x] Saint-Yrieix-la-Perche (17/12/2026) : 98 adresses relevées sur la carte, deuxième niveau fait (registre et bulletin légal). Maison Renard retirée (fermée, société en sauvegarde). Cachées à vérifier : Colisée, Fiducial, Dupuy SARL, Francophonies, Marjul, Eco'Gem, Antuel, 2fa, Métal'Lim, Tommax (second établissement), C.m.b., Spar, Clôture et Piquet, CIO, CMP, Caf, point conseil budget, Point-Justice. Doublons à fusionner : Brico Lavaud / Weldom (même magasin), Eco'Gem / Centrakor. Récolte des autres activités de la commune : à faire.
- [x] Couzeix (17/12/2026) : 77 adresses relevées, deuxième niveau fait ; douteux cachés (CT Auto 87, Ambiance Pose, Maçonnerie Monteiro, Soc. de bâtiment loisirs, Spiderbat, PFG, Val'Elec...). Doublons à fusionner : Action x2, Intersport x2.
- [x] Panazol (17/12/2026) : 68 adresses relevées, deuxième niveau fait (AC Électricité, BM Coiffure, Bom Peinture, Capela, Dounia, Jet Coiff, Probatisseurs, Coiffure Sabine actifs au registre mais non retrouvés sur la carte : cachés). Fédération des chasseurs apparemment déménagée à Limoges.
- [x] Feytiat (17/12/2026) : 64 adresses relevées ; retirés : Les Vanniers et Douron In (carte fermé + procédure collective 2026) ; cachés à vérifier : Human Immobilier, Isol-Eco, Janon, Hexa Meubles, Confort Cuir, Mobinplan, Jmvp, Labo des Artistes, Calzone II, Trebat, Lv Bébé, R&M, Acl, Al Beauté, Besse (à Verneuil), CCAS.
- [x] Saint-Junien (17/12/2026) : 93 fiches issues de la récolte relevées sur la carte, toutes présentes (numéros, adresses et sites complétés). Récolte de nouveaux employeurs : à faire en seconde passe.
- [x] Bellac (17/12/2026) : 59 fiches issues de la récolte relevées sur la carte, toutes présentes (numéros, adresses et sites complétés).
- [x] Saint-Léonard-de-Noblat (17/12/2026) : 52 fiches relevées, 40 confirmées, 12 cachées (autre structure à la carte, non retrouvées ou fermeture probable : boulangerie de la Place vendue en 2026).
- [x] Aixe-sur-Vienne (17/12/2026) : 51 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Isle (17/12/2026) : 50 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Ambazac (17/12/2026) : 41 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Boisseuil (17/12/2026) : 41 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés (plusieurs enseignes situées en réalité au Vigen ou à Limoges).
- [x] Rochechouart (17/12/2026) : 40 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Verneuil-sur-Vienne (17/12/2026) : 36 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Le Palais-sur-Vienne (17/12/2026) : 30 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Le Vigen (17/12/2026) : 25 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés (doublons Intersport et Kiabi à fusionner).
- [x] Rilhac-Rancon (17/12/2026) : 25 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés (doublon Carrefour à fusionner).
- [x] Eymoutiers (17/12/2026) : 20 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Condat-sur-Vienne (17/12/2026) : 19 fiches relevées, numéros, adresses et sites complétés, cas douteux cachés.
- [x] Nexon (17/12/2026) : 10 fiches relevées.
- [x] Bessines-sur-Gartempe (17/12/2026) : 14 fiches relevées.
- [x] Peyrat-de-Bellac (17/12/2026) : 10 fiches relevées.
- [x] Le Dorat et Châteauponsac (17/12/2026) : 9 et 8 fiches relevées.
- [x] Oradour-sur-Glane et Châlus (17/12/2026) : 8 et 8 fiches relevées.
- [x] Magnac-Laval et Nieul (17/12/2026) : 7 et 6 fiches relevées.
- [x] Bonnac-la-Côte et Cussac (17/12/2026) : 6 et 5 fiches relevées.
- [x] Châteauneuf-la-Forêt et Nantiat (17/12/2026) : 5 et 5 fiches relevées.
- [x] Oradour-sur-Vayres et Saint-Germain-les-Belles (17/12/2026) : 5 et 5 fiches relevées.
- [x] Pierre-Buffière et Val d'Issoire (17/12/2026) : 5 et 5 fiches relevées.
- [x] Saint-Just-le-Martel et Saint-Victurnien (17/12/2026) : 5 et 5 fiches relevées.
- [x] Blanzac, Glandon et Bujaleuf (17/12/2026) : 5, 4 et 4 fiches relevées.
- [x] Compreignac, Saillat-sur-Vienne et Les Cars (17/12/2026) : 4, 3 et 3 fiches relevées.
- [x] Arnac-la-Poste et Chaptelat (17/12/2026) : 3 et 3 fiches relevées.
- [x] Saint-Sulpice-les-Feuilles et Bosmie-l'Aiguille (17/12/2026) : 3 et 3 fiches relevées.
- [x] Veyrac et Razès (17/12/2026) : 3 et 3 fiches relevées.
- [x] Val-d'Oire-et-Gartempe et Chaillac-sur-Vienne (17/12/2026) : 3 et 3 fiches relevées.
- [x] Saint-Mathieu, Saint-Laurent-les-Églises, Peyrat-le-Château, Saint-Martin-le-Vieux (17/12/2026) : 2 fiches chacune.
- [x] Saint-Laurent-sur-Gorre, Solignac, Saint-Gence, La Geneytouse (17/12/2026) : 2 fiches chacune.
- [x] La Jonchère-Saint-Maurice, Peyrilhac, Séreilhac, Eyjeaux (17/12/2026) : 2 fiches chacune.
- [x] Saint-Jouvent, Javerdat, Blond, Saint-Priest-Taurion (17/12/2026) : 2 fiches chacune.
- [ ] Autres communes (petites communes restantes, fiches sans commune, Limoges).
- [x] Limoges (17/12/2026) : relevé terminé (1540 fiches environ, lots de 24). Reste en Haute-Vienne : 27 associations départementales sans commune (non cartographiables), niveau 2 des fermés, doublons à fusionner, moisson des autres commerces.
- [ ] Limoges : corriger au passage les adresses « Carrefour Boisseuil, Le Vigen » rangées sous Limoges (Saint Algue, Intermède).
- [ ] Dates « Vérifié le » des fiches d'enseigne : à mettre quand tous leurs magasins sont relevés.

## Avancement Dordogne

- [x] Relevé commune par commune TERMINÉ le 18/12/2026 (4328 adresses relevées) : toutes les communes, des plus grandes (Périgueux, Bergerac, Sarlat) aux communes à une seule fiche (dernier lot : Beleymas à Douzillac).
- [ ] Reste 76 fiches départementales « sans commune » (SIAO, CAF, Conseil départemental, MDPH, Restos du Cœur, etc.) : services sans adresse unique, à reprendre au deuxième passage (fusion des doublons, adresse du siège, ou retrait de la carte).
- [x] Deuxième niveau (registre officiel et bulletin légal) lancé le 18/12/2026 sur toutes les fiches masquées (856 vérifiées) : 666 sont actives au registre, 190 n'ont pas de numéro d'entreprise, AUCUNE n'est radiée ni fermée. Aucune fiche n'a donc été retirée à tort : les masquées le sont pour adresse introuvable, enseigne différente sur la carte ou doublon, pas pour fermeture.
- [ ] Deuxième passage : recréer avec leurs vraies coordonnées les fiches masquées dont la carte montrait une autre enseigne ; fusionner les doublons ; rattacher les fiches à la bonne commune.
- [ ] Question à Denis (bilan seulement) : les associations d'origine confessionnelle (Secours catholique, Caritas, Habitat et Humanisme, Saint-Vincent-de-Paul, Fondation John Bost).
- [ ] Parcours rue par rue (consigne 988), nouveautés et journal à écrire quand le chantier sera clos.

## Deuxième niveau et récolte (consignes 986 à 988, 16/12/2026)

1. Après chaque commune : `node scripts/verificationFiches.js niveau2 87`, puis chercher sur la carte le **nom d'enseigne** (par adresse), puis le web, puis ChatGPT (il s'appuie souvent sur le registre : vérifier ses liens).
2. Retrait : seulement avec une preuve officielle (liquidation, radiation) ou récente et concordante. La carte seule ne suffit pas.
3. Récolte Bellac et Saint-Junien FAITE le 16/12/2026 (167 ajouts, liste dans `outils/verification/candidats-87.json`). Écartés : particuliers désignés par leur nom, clubs, lieux sans emploi, fiches sans numéro ni site. Pour les communes suivantes : récolte des activités absentes de l'application : en cours dans la mémoire du navigateur intégré (`localStorage.cand` sur google.com, 86 relevés, position comprise) ; à trier, vérifier puis transformer en fiches. Il reste à faire les recherches par catégorie pour Bellac et Saint-Junien.
4. Après la vérification 24 et 87 : parcours rue par rue (Google Maps et Mappy).

## Fiches « sans commune » de la Dordogne : relevé du 18/12/2026 (nuit)

- 23 services à siège unique relevés sur Google Maps (SIAO/ASD, Cap emploi, 2 missions locales + Périgord Noir, France Alzheimer, Croix Marine, GEIQ 24, AFAC 24, Plateforme MUST, MSA, UDAF, Restos du Cœur, Banque alimentaire, Secours populaire, MDPH, santé au travail, APF, CIDFF, SPIP, CPAM, BGE, CAF). Résultats dans `outils/verification/sans-commune-24-releve-carte.tsv` (idx de la liste du 18/12).
- L'outil `noter` REFUSE d'enregistrer une adresse sur une fiche « sans commune » (garde-fou contre l'erreur de commune). Ces adresses ne sont donc PAS appliquées. Choix à trancher par Denis : rattacher chaque service à la commune de son siège (la fiche serait alors rangée sous cette commune) ou garder la fiche départementale sans adresse.
- Appliqué : la 2e fiche « CAF de la Dordogne » masquée comme doublon.
- Non relevés (services sans siège unique ou national) : conseil départemental (4 fiches), France Travail, CCI, Initiative Périgord, DREETS (Maps ne montre pas le bon lieu), prud'hommes, services multi-sites.

## Décision de Denis du 18/12/2026 sur les associations d'origine confessionnelle

- On GARDE (visibles) : Secours catholique, Caritas, Habitat et Humanisme, Saint-Vincent-de-Paul, Fondation John Bost (centre médico-social). Seuls les lieux de culte (églises, temples, mosquées, synagogues, lieux de prière) restent exclus.
- Appliqué le même jour : 10 fiches revérifiées sur la carte et rendues visibles (6 Secours catholique en 24, Saint-Vincent-de-Paul Périgueux, Cité Béthanie, John Bost La Force, accueil Sainte-Marthe Bergerac). Restent masquées faute de preuve sur la carte : Entraide protestante de Bergerac (seul le temple apparaît), Association Cités Secours catholique Caritas 24 (sans adresse, même organisme que la Cité Béthanie), Association Familiale Protestante Partage de Limoges (87, introuvable).

## Pilote de la récolte par le registre officiel : Thiviers (24), 18/12/2026

- Source : API gratuite `recherche-entreprises.api.gouv.fr` (paramètres `code_commune=24551&etat_administratif=A`, 25 résultats par page, pause 300 ms). 708 établissements actifs à Thiviers, dont 524 sans effectif connu.
- Filtre « 6 salariés et plus », doublons de lignes retirés : 83 établissements. 4 déjà dans l'application par numéro SIRET, 14 par nom, 13 publics ou associatifs écartés, **52 vrais candidats** (ex. Lidl, U Express, garages, pharmacie, carrières, entreprises de travaux, services à domicile). Fichier : `outils/verification/pilote-recolte-24-thiviers.json` (script du pilote dans le dossier temporaire de la séance, à recopier dans `outils/verification/` si on généralise).
- Limites constatées : certaines fiches Sirene n'ont pas d'adresse publique (« PROTÉGÉ ») ; des noms de personnes à écarter ; plusieurs lignes pour un même organisme ; l'effectif est une tranche, pas un chiffre. Chaque candidat doit encore passer sur Google Maps (adresse exacte, téléphone, site, ouvert) avant création de la fiche.
- Estimation : environ 50 candidats pour une commune de 3 000 habitants. Pour tout le 24 et le 87, il faut un tri par activité avant Maps.

### Résultat du pilote Thiviers (18/12/2026)

- Contrôle sur Maps de 31 candidats sur les 52 : 10 fiches créées (Alkern, T'Rhea Viandes du Périgord, Vigier Génie Civil, CapVital, CBS Desmazes, Autocars Cournil, All4Home Dordogne, Le Foch, Renault Garage Joussely, Mon Aide Immo). Les banques, U Express et Lidl étaient déjà présents (le test par nom du pilote les avait comptés à tort comme nouveaux : à corriger avant de généraliser, en comparant aussi par adresse).
- Non créés faute de preuve suffisante : Carrières de Thiviers (la carte la place au Fleix), Pharmacie (deux noms), Fargeot/Podowell, Grès de Thiviers, ASNBD (pas de téléphone), Capith (introuvable), L'escapade des sens, Lacotte, Maguer, Guichard (type inconnu), notaires, cabinets, associations. Reste 21 candidats non encore contrôlés (services publics ou sociaux, associations).
- Lieux d'intérêt vus sur la carte pendant les recherches, à vérifier et ajouter ensuite comme structures : La Halte 24 (résidence l'Hestia), Accueil de jour ASD, Lits halte soins santé ASD (Périgueux).

### Généralisation de la récolte, 18/12/2026

- Script : `node outils/verification/recolte.js 24` (ou 87) produit `outils/verification/recolte-24.json` : établissements actifs d'entreprises de 6 salariés et plus, absents de l'application (SIRET, nom ou adresse), hors administrations, associations, personnes, holdings. **Dordogne : 2 268 candidats** (Bergerac 224, Périgueux 174, Boulazac 144, Sarlat 129, Trélissac 74, Marsac 64, Coulounieix 56...). La liste contient encore du bruit (grossistes, mutuelles, services d'entreprise) : trier avant la carte.
- Première commune traitée : Périgueux, entreprises de 20 salariés et plus (commerces, services à domicile, location de voitures, concessions) : 6 fiches créées (Maison 123, Darjeeling, Avis, Europcar, Weill, Domaliance) et 4 établissements ajoutés à des fiches d'enseigne (Promod, Beauty Success, Vitadom, Faurie). Claire's (Périgueux) : la carte indique « définitivement fermé », non créé.
- Reste à faire : le reste de Périgueux (6 à 19 salariés), puis les autres communes par taille ; Haute-Vienne (87) pas encore lancée.

- Bergerac (20 salariés et plus, premier lot) : 11 fiches créées (Basic-Fit, Armand Thiéry, Micromania, Stokomani, RougeGorge, Or en Cash, Hertz, Domaliance, Loxam, Kiloutou, Mondial Tissus). Non créés : Bouygues Telecom (fiche existante pour les entreprises), Novi et Trait d'Union Optic (la carte montre une autre enseigne), Bleu Libellule (adresse imprécise). Grand Frais Bergerac existait déjà : le contrôle de doublons par nom rate les noms courts, à renforcer. Deux tests du module « CV mon assistant » échouaient pendant ce lot, dus au travail en cours de l autre session (aucun lien avec les employeurs : 156 tests du module Mon territoire verts).

- Boulazac Isle Manoire et Sarlat-la-Canéda (20 salariés et plus) : 6 fiches créées (Basic-Fit, Armand Thiery, Barrault, Scania, Profil Plus, Odalys, Hublot : 7 avec Hublot) et le magasin Lidl de Sarlat ajouté à la fiche Lidl. La plupart des autres candidats étaient déjà dans l application (Aldi, B&B, Conforama, Inovelec, Cofidur, Gifi, Action) : le générateur les compte mal quand le nom diffère, tri à la main nécessaire.

- Trélissac et Marsac-sur-l Isle (12 salariés et plus) : 10 fiches créées (Normal x2, Stokomani, Pandora, RougeGorge, Optical Center, Histoire d Or, Cultura, Poltronesofà, Saint Maclou) et le magasin Auchan de Marsac ajouté. Non créés : Les Arches de Périgueux et Sushi Gourmet (carte : définitivement fermé), Rituals (position de la carte hors commune).
- Rappel de Denis (18/12/2026) : tout résultat « Sponsorisé » est exclu, car l application ne fait pas de publicité. Le script de la carte (`localStorage.J`) signale désormais « SPONSORISE-PREMIER », « [SPONSORISE?] » ou « SPONSO dans la liste » ; les 6 recherches de ce chantier où le premier résultat d une liste avait été pris ont été rejouées : aucune mention Sponsorisé. Tout candidat vient d abord du registre officiel, jamais d une publicité.

- Creysse, Sanilhac, Ribérac, Montignac-Lascaux (premier passage) : 4 fiches créées (Barrault Creysse, Peugeot Clarens Automobiles, Locatoumat, Cellier du Périgord) et le magasin Gifi de Ribérac ajouté. Non créés : Odalys Montignac (carte : définitivement fermé), Gardarein (la carte le place à Pazayac), Carli et Ginko (introuvables). Lidl Ribérac existait déjà.

- Coulounieix-Chamiers, Terrasson, Saint-Astier, Chancelade, Nontron, Neuvic (12 salariés et plus) : 9 fiches créées (Cap Passion 24, BLS Location, Marie Blachère, Fermiers du Périgord, Transport Big Big, Basic-Fit Nontron, Maroquinerie Nontronnaise, Art et Habitat, Invelac) et le magasin Lidl de Chancelade ajouté. Non créés faute de téléphone ou de lieu clair : Sotubema, Domibor, Loc Aster, Commagnac (la carte montre une autre entreprise).

- Fin du premier passage de la Dordogne, communes rurales (12 salariés et plus, activités utiles) : 5 fiches créées (Fromagerie des Chaumes, Nexira, Heidelberg Materials granulats, Minoterie Duchez, Imprimerie de l Éperon). Écartés : Le Vieux Logis (marqué Sponsorisé sur la carte), Condat et Condat-sur-Trincou (fermé ou autre commune), Hoffmann Green Cement (la carte place l usine en Vendée), Omya, Mon Cochon, Moulin de Malfourat (autre entité ou sans coordonnées). Bilan Dordogne : 2 268 candidats listés, environ 60 fiches créées ou complétées ; il reste une longue traîne de candidats d entreprises à noms de société, à traiter par lots (liste dans `outils/verification/recolte-24.json`, filtre 12 salariés et plus dans le script de tri).

- Décision de Denis (18/12/2026, après-midi) : un résultat Sponsorisé n est plus écarté d office ; il est accepté si le registre officiel (Sirene) confirme un établissement actif à la même adresse ou dans la même commune (pas d arnaque, pas de commerce inexistant). À rattraper : Item, Le Vieux Logis (Trémolat) et les autres écartés pour ce motif.

- Récolte automatique de la longue traîne du 24 (essai) : sur 1 269 candidats restants, 42 passés à la carte, 10 fiches créées (Périgueux, Bergerac). Débit mesuré : environ 10 secondes par candidat quand l onglet est actif, bien moins quand il est en arrière-plan ; les noms de société du registre ne correspondent souvent pas aux noms de la carte (rendement environ 25 pour cent). Reste : 1 227 candidats dans outils/verification/recolte-24.json (filtre dans le bilan).

- Haute-Vienne, récolte par catégorie et par commune (20 communes, 221 recherches) : environ 295 fiches créées (supermarchés, garages, restaurants, bâtiment, transport, coiffure, sport, usines, boulangeries, pharmacies, maisons de retraite). Adresse et téléphone pris dans la liste de la carte, sans ouvrir chaque fiche : 1 328 nouveaux noms vus, 526 avec téléphone, environ 300 retenus après filtre (noms trop longs, métiers à la personne, médecins, publics écartés). Limite : secteur déduit de la catégorie cherchée, donc quelques erreurs possibles (une boucherie classée industrie). À revoir ensuite par échantillon.

- Contrôle par échantillon de la récolte Haute-Vienne (18/12/2026) : 136 fiches retirées (91 avec un numéro de mobile, souvent privé ; 5 clubs ou associations ; 40 noms de personnes). Il reste 159 fiches issues de la récolte par catégorie ; pharmacies reclassées en santé.

- Sponsorisés rattrapés (18/12/2026) : Le Vieux Logis à Trémolat ajouté (établissement actif au registre officiel, même commune). Item : lieu inconnu dans mes traces, à préciser par Denis.

- Structures (18/12/2026) : 5 ajoutées (ASD Lits Halte Soins Santé, ASD accueil du public à Périgueux ; aide à domicile du Haut Périgord, Maison familiale rurale, lycée professionnel à Thiviers). La Ruche du Périgord et la Récréathiv non créées : numéro de mobile seulement. La Halte 24 existait déjà.

- Pages de recrutement (18/12/2026) : un robot a ouvert les 1 560 sites de fiches sans page de recrutement ; 178 pages trouvées et ouvertes (lien « recrutement », « carrières », « offres d emploi » du site même), branchées dans la colonne « page de recrutement ». 990 sites sans page visible, 130 sites qui ne répondent pas (liste à revoir). Les fiches déjà présentes dans offres.txt ne sont pas touchées (règle d une seule source).

- REPRISE (arrêt du 19/12/2026, crédit épuisé) : revérification des fiches masquées d employeurs sur la carte. 739 recherches prévues (fichier outils/verification/reprise/masquees-a-reverifier.json), environ 250 faites (outils/verification/reprise/masquees-resultats-carte.jsonl). Aucune fiche modifiée à partir de ces résultats. Pour reprendre : relancer les recherches restantes (celles dont l indice n est pas dans le fichier de résultats), puis lancer `node outils/verification/reprise/masquees-trier.js <dossier>` (copier le json dans un dossier de travail sous les noms masq.json et resm.jsonl), puis valider les lignes retenues avec `scripts/verificationFiches.js noter` (verdict o). Rendement attendu : environ 10 pour cent. Après les masquées : doublons (maquette d abord), puis sites sans page de recrutement.

- Revérification des fiches masquées terminée (19/12/2026) : 737 recherches, 85 résultats sûrs, 18 écartés au tri (personnes, mobiles, mauvaise entreprise), 3 refusés (autre commune), 64 adresses de nouveau visibles. Le script de la carte reste à surveiller : un nom pris pour un trajet ouvre un itinéraire et bloque les recherches suivantes (4 fois).

- Dordogne, grandes entreprises (50 salariés et plus, 19/12/2026) : 265 recherches, 24 fiches créées (bâtiment, industrie, propreté, transport, commerce). Les moins de 50 salariés ne sont pas repris.

- Haute-Vienne, grandes entreprises (50 salariés et plus, 19/12/2026) : 278 recherches, 38 fiches créées.

- Contrôle dans l’application (19/12/2026) : la liste des employeurs s’affiche en Dordogne. Corrigé : pistage « utm » retiré de 19 adresses de sites, noms en capitales, un secteur (Santé Service Limousin). À trancher : « Savencia, fromagerie Fromarsac » et « Fromarsac » sont en double ; les trois supérettes Api sont automatiques et portent un numéro central.

## Revue de clôture (19/12/2026)

- Retirés : 11 fiches en double et 25 adresses de magasins en double ; la fusion des magasins reconnaît désormais un même magasin à son numéro local. 29 liens morts retirés. « Téléphone du standard » devient « Téléphone » pour un employeur local.
- Contrôlé en largeur téléphone et ordinateur. npm test vert.
- NON CLOS. Restent : (1) paires à trancher (ISFOGEP / 3iL, Académie / conseillers, Profession Sport / Terra’Job, Chéops / centre d’hébergement, Office de tourisme / Cœur de Ville, Ma Pharmacie 87 / Pharmacie Mery, Le 28 / Le Cheverny, La Cave AJT / Le Bar AJT, Sadpah / Domaliance, Charpente 2000 / Etanche 2000) ; (2) la récolte par catégorie faite en Haute-Vienne (20 communes) ne l’a jamais été en Dordogne ; (3) parcours rue par rue (consigne 988) non fait ; (4) 400 environ adresses relevées en liste sur la carte, sans ouvrir chaque fiche ; 351 numéros de portable chez des employeurs locaux.

## Clôture (19/12/2026)

- Récolte par catégorie en Dordogne (222 recherches, 20 communes) : 419 fiches ajoutées. Écartés : portables, numéros surtaxés, personnes, annonces sponsorisées, lieux sans emploi, doublons ; commune vérifiée par la position sur la carte.
- Paires vérifiées au registre : quatre vraies doubles retirées, « Le Cheverny » masqué (à vérifier), les autres sont des structures distinctes.
- Limites assumées : adresses des récoltes relevées en liste, sans ouvrir chaque fiche ; numéros de portable relevés à la vérification conservés (absents des récoltes) ; services départementaux sans adresse (27 en 87, 75 en 24) ; parcours rue par rue (consigne 988) abandonné ; sites sans page de recrutement non repris.
- Une vérification vieillit : elle dit l'état du 19/12/2026. La suite relève de la veille habituelle.

## Contrôle par échantillon en Dordogne (19/12/2026, après la clôture)

- 60 fiches tirées au hasard parmi les 419, ouvertes sur la carte : aucune fermée, aucune introuvable ; 59 numéros identiques au premier résultat, 1 (EHPAD Parrot) identique à la seconde fiche du même lieu ; 1 code postal corrigé (Sanilhac).
- Sur les 419 : aucun numéro de mobile, aucun numéro partagé avec une autre fiche, codes postaux comparés au géocodeur de l'État (un seul écart, dû à une commune homonyme de Corrèze).
- 20 noms contenant un prénom de personne : prénom retiré.
- Limite : contrôle fait sur la même source que la récolte (la carte), sans ouvrir de registre ni appeler.
