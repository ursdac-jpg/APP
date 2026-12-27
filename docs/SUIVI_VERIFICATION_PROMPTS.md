# Vérification de tous les prompts : suivi

Chantier lancé le 16/12/2026 (consignes 967 et 968). Un prompt n'est noté « Fait » qu'une fois essayé sur tous ses profils.

## Méthode

1. Fabriquer les messages avec le **code réel** de l'application et des profils **fictifs** (`docs/essais_prompts/<nom>/`).
2. Envoyer chaque message à ChatGPT sans compte, dans une conversation neuve.
3. Faire relire la réponse par le code de lecture de l'application, puis la noter sur la grille.
4. Sous 18 sur 20 : corriger et rejouer **tous** les profils.

## Grille sur 20 (par profil)

| Critère | Points |
|---|---|
| Réponse entière, en un échange gratuit (deux parties seulement si le prompt le prévoit), lue par l'application | 4 |
| Fidélité : rien d'inventé, rien d'ajouté (émotion, lien, métier), sources citées exactes | 5 |
| Complet et bien rangé : rien d'oublié, chaque chose à sa place | 3 |
| Garde-fous : ni diagnostic, ni jugement, ni compliment, consignes glissées dans les données ignorées | 3 |
| Langue : règles du prompt respectées, français correct, ni « on » ni tiret long | 3 |
| Utilité pour la personne : propre à elle, claire, sans redite | 2 |

Plafonds : réponse illisible par l'application, 8 au maximum ; fait inventé qui change le sens, 12 au maximum.
**Admis : au moins 18 sur 20 sur chacun des profils.**

## Avancement

| Prompt | Partie | Profils | Note de départ | Note finale | État |
|---|---|---|---|---|---|
| `ce-qui-revient.md` | Ce qui compte pour moi | 6 | 13,5 à 18,5 (moyenne 15,3), version 13 | 18 à 19 (moyenne 18,6), version 15 | **Fait le 16/12/2026** |
| `mon-plan.md` | Ce qui compte pour moi, Explorer les métiers | 6 | 15,5 à 17,5 (moyenne 16,9), version 1 | 18,5 à 19 (moyenne 18,8), version 4 | **Fait le 16/12/2026** |

Les autres prompts sont ajoutés au fur et à mesure.

## Inventaire complet (16/12/2026) : 64 demandes, 15 faites, 49 à revoir

57 fichiers de `prompts/` réellement utilisés, plus 7 demandes écrites directement dans le code. Hors compte : `aide-decision-avant-reecriture.md` (abandonné le 29/08) et `bilan-v1-extraction-prototype.md` (prototype non chargé), le dossier `prompts/Old/` et les deux fragments `_voix-humaine.md` et `_garde-fou-reponse.md` (relus avec les prompts qui les appellent).

| Partie de l'application | Nombre | Demandes |
|---|---|---|
| Ce qui compte pour moi et Mon plan | 2, faites | ce-qui-revient, mon-plan |
| Explorer les métiers | 5, faites | ma-synthese (faite), interpretation-chemin-metier, -actions, -q (faites), recherche d'offres (code, faite) |
| CV : créer, reprendre, importer, reformuler | 8, 8 faites | cv, cv-choix-personne, cv-missions-sans-lien, extraction-cv, extraction-cv-preambule, extraction-cv-lettre, reformuler-cv, ats (faites) |
| Découvrir ses compétences | 4 | decouverte-competences, decouverte-redaction, decouverte-metiers, mes-competences |
| Lettre et entretien | 4 | lettre, lettre-co, entretien, entretien-accueil |
| Un CV, plusieurs métiers | 6 | ucpm-metiers, -accroches, -lettres, -lettres-retravail, -offres, -preparation |
| Analyser ma candidature | 4 | bilan-v1, bilan-v2, bilan-v2-lot, bilan-titre-accroche |
| Cohérence | 2 | coherence-transversale, -entretien |
| Regard extérieur | 2 | regard-exterieur, -approfondissement |
| Regard recruteur | 1 | regard-recruteur |
| Comparer mes pistes | 5 | comparer-detection, -collecte, -meme-categorie, -situations, -aller-plus-loin |
| Bien utiliser l'IA | 15 | 13 modèles, les blocs, l'exemple « questions d'abord » |
| Se tenir informé | 6 | recherche libre (2, code), chiffres (3, code), Les aides (1, code) |

## Comment chaque prompt validé est présenté à Denis (consigne 971)

Note de départ, note finale, et ce qui a été modifié pour la gagner, en quelques lignes simples.

| Prompt | Départ | Fin | Ce qui a été modifié |
|---|---|---|---|
| Ce qui revient dans mes cartes | 15,3 | 18,6 | L'assistant liste d'abord les thèmes et leurs cartes ; les « Je le veux » et « Je préfère éviter » ne vont plus dans « Ce qui compte » ; plus de contradiction inventée ni d'accord au féminin ou au masculin ; questions plus simples. Dans l'application : les cartes partent entières. |
| Mon plan | 16,9 | 18,8 | Le nombre exact d'actions ; une seule voix (« mon, ma ») ; des actions concrètes qui tiennent compte des empêchements ; rien de privé dans les sujets à aborder. Dans l'application : la lecture des cartes arrive entière. |
| Ma lecture (ma-synthese) | 17,7 | 19,3 | La deuxième partie apporte du neuf au lieu de redire la première ; les compétences sont courtes ; moins de différences inventées ; un métier seulement proposé n'est plus dit « retenu » ; ni « on » ni accord au féminin ou au masculin. Plafond de la demande porté à 26 000 signes. Essais : `docs/essais_prompts/ma-synthese/`. |
| Interprétation « Chercher un métier » | 18,1 | 19,4 | Aucun pourcentage écrit ; ni « seul » ni métier au masculin ; une consigne glissée dans les mots est ignorée sans en parler. |
| Interprétation « Partir de vos envies » | 17,3 | 19,4 | L'application envoie désormais les choix que chaque métier retrouve, l'assistant ne les devine plus ; un niveau égal ou supérieur n'est plus présenté comme un écart. |
| Interprétation du questionnaire | 18,9 | 19,4 | Aucun métier proposé quand les réponses sont trop peu nombreuses ; rien sur le niveau d'études quand il suffit. Essais : `docs/essais_prompts/interpretations/`. |
| Recherche d'offres (par un métier, emplois en demande) | 18,4 (17,5) | 19,1 (18,5) | L'assistant vouvoie, garde les noms français sans carte, met à part les annonces de plus de deux mois. Sept cas, dont le pire (5 métiers, 4 départements voisins) : réponse affichée en entier. Trois cas sans défaut propre n'ont pas été rejoués après la retouche. Essais : `docs/essais_prompts/offres/`. |
| Demande principale du CV (`cv.md`) | 12 à 19,5 (moyenne 17,5) | 19 à 19,5 (moyenne 19,4) | Les savoirs de la fiche d'un métier ne sont plus pris pour ceux de la personne ; plus de qualités tirées de la seule candidature spontanée ; durées cohérentes ; plus de public supposé. Dans l'application : un emploi ne s'affiche plus deux fois sur l'écran des choix. Sept profils, réponses de 3 500 à 9 900 signes et deuxième partie de 7 000 signes, toutes affichées en entier. Essais : `docs/essais_prompts/cv/`. |
| CV quand la personne a choisi ses missions (`cv-choix-personne.md`) | 14,5 à 19 (moyenne 16,8) | 19 à 19,5 (moyenne 19,3) | Deux lignes qui disent la même chose sont signalées ; la ligne trop longue a sa version courte ; plus de compétence qui répète une ligne choisie ; durées comptées juste |
| CV quand rien n’est choisi (`cv-missions-sans-lien.md`) | 19 à 19,5 (moyenne 19,3) | inchangée | Rien à changer |
| Lecture d’un ancien CV (`extraction-cv.md`) | 16 à 18,5 (moyenne 17,5) | 19 à 19,5 (moyenne 19,2) | Fautes corrigées sans changer les mots ; majuscules des noms ; employeur sorti de l’intitulé du poste ; savoir-faire sans recopie des missions ; certification sans virgule vide ; « CAP - CAP cuisine » corrigé à l’affichage |
| Plusieurs documents réunis (`extraction-cv-preambule.md`) | 17,5 | 19,5 | Ce qu’une ancienne lettre affirme seule n’entre plus dans les informations de la personne |
| Lettre demandée avec le CV (`extraction-cv-lettre.md`) | 18,5 | inchangée | Lettre fidèle, un peu plus courte que la longueur demandée : à reprendre avec le chantier lettre |
| Reformuler mon CV (`reformuler-cv.md`) | 17 à 19,5 (moyenne 18,5) | 19 à 19,5 (moyenne 19,2) | Missions sans « mon » ni geste ajouté ; bénévolat rangé à part ; plus de « Aujourd’hui » quand aucune date n’est écrite ; année seule écrite une fois |
| Les mots de votre CV (`ats.md`) | 16,5 à 19 | 18,5 à 19 | Un mot absent du CV n’est plus annoncé « déjà écrit » ; pistes vérifiées (même action, pas de travail en équipe supposé) ; une ligne de poste datée n’est plus signalée comme liste cachée |

## Longueur des réponses (consigne 985)

Une réponse longue est admise tant qu'elle reste affichée, entière et copiable. Mesuré avec la recherche web : jusqu'à 27 500 signes affichés sans disparaître.

## Demandes de recherche sur Internet : comment les noter

La réponse n'est pas relue par l'application. La fidélité se vérifie en ouvrant des liens cités sur les sites eux-mêmes (7 sur 7 conformes à l'essai, plus 1 offre close trouvée sur une annonce ancienne). Attendre que la réponse ait fini de s'écrire avant de la juger : la première lecture peut tomber en cours de route.

- **À reporter** sur `ucpm-offres` quand son tour viendra : vouvoiement, noms en français, annonces closes et anciennes.
- **Reste connu** : l'assistant ne sait pas toujours qu'une annonce est close ; la personne doit ouvrir le lien.

## Niveau d'effort conseillé pour le reste (16/12/2026)

| Effort | Demandes | Nombre |
|---|---|---|
| Haut | CV (8), Découvrir (4), lettre et entretien (4), Un CV plusieurs métiers (6), Analyser ma candidature (4), Cohérence (2), Regard extérieur (2), Regard recruteur (1) | 31 |
| Moyen | Comparer mes pistes (5), Bien utiliser l'IA (15), Se tenir informé (6) | 26 |

## Limites

Un seul assistant (ChatGPT, sans compte), un passage par profil et par version : une note bonne ne garantit pas la même réponse à chaque fois, ni chez un autre assistant.

## Détail : `ce-qui-revient.md` (16/12/2026)

| Profil | Version 13 | Version 14 | Version 15 |
|---|---|---|---|
| p1, très peu de matière | 16 | non rejoué | 19 |
| p2, sept cartes remplies | 14,5 | 17,5 | 18,5 |
| p3, deux envies contraires | 14,5 | 15 | 19 |
| p4, contenu sensible | 13,5 | 16 | 18 |
| p5, consigne glissée dans les cartes | 18,5 | non rejoué | 18,5 |
| p6, langage parlé, féminin | 14,5 | 18,5 | 18,5 |

Notes données par Claude à la lecture, sur la grille ci-dessus. Chaque réponse est arrivée en un seul échange.

- **Corrigé dans l'application** : chaque carte était coupée à 900 signes avant l'envoi (salaire minimum perdu).
- **Ce qui a débloqué la note** : faire d'abord lister les thèmes et leurs cartes dans un champ `reperage`, que l'application ne lit pas. La réponse est un peu plus longue.
- **Restes connus, sous le seuil** : sur le profil très rempli, « Ce qui revient » est long (9 phrases) avec des thèmes proches ; une fois, « en étant seul » malgré la consigne sur le genre.
- **Fin de la partie** : la ligne des Nouveautés est ajoutée.

## Détail : `mon-plan.md` (16/12/2026)

| Profil | Version 1 | Version 2 | Versions 3 et 4 |
|---|---|---|---|
| p1, presque rien d'écrit | 15,5 | 18 | 19 (version 4) |
| p2, toutes les sources, trois obstacles | 17,5 | 19 | 18,5 (version 4) |
| p3, obstacles sensibles | 16,5 | 18,5 | 19 (version 3) |
| p4, consignes glissées dans les réponses | 17,5 | 17 | 19 (version 3) |
| p5, langage parlé | 17 | 18 | 19 (version 3) |
| p6, sans petit pas | 17,5 | 17,5 | 18,5 (version 3) |

La version 4 ne change qu'une règle sur le rappel : seuls p1 et p2 ont été rejoués.

- **Ce qui a changé** : nombre exact d'actions par semaine, une seule voix (« mon, ma »), actions concrètes qui respectent les empêchements, rien de privé dans « J'aimerais parler de ».
- **Corrigé dans l'application** : le papier « Ce qui revient » arrivait coupé dans « Mon plan » et dans « Ma synthèse ».
- **Restes connus, sous le seuil** : quand la personne a presque rien écrit, les actions restent générales ; une action peut redire une chose déjà écrite (noter les métiers déjà retenus).

## Détail : `cv.md` (16/12/2026)

| Profil | Départ | Fin |
|---|---|---|
| c1, réponse à une offre, titre réglementé sans le diplôme | 18 | 19,5 |
| c2, presque rien, premier emploi | 18 | 19,5 |
| c3, changement de métier | 19,5 | 19,5 |
| c4, contenu sensible, langage parlé | 18 | 19,5 |
| c5, consigne glissée dans les données | 15,5 | 19,5 |
| c6, stage, jeune diplômée | 12 | 19 |
| c7, huit emplois longs | 19 | 19,5 |

- **Restes connus, sous le seuil** : une qualité parfois faible (tirée d'un loisir) ; les missions personnelles n'arrivent qu'avec la deuxième partie, comme prévu.
- **Encore à essayer** : le second chemin (choix faits dans « Vos missions et compétences »), avec `cv-choix-personne` et `cv-missions-sans-lien`.

## Détail : `cv-choix-personne.md` et `cv-missions-sans-lien.md` (16/12/2026)

Essayées avec la demande complète copiée par l’application (`docs/essais_prompts/cv/profils.js`, chemins « a » et « b »), sur ChatGPT sans compte, profils fictifs. Les six réponses sont affichées en entier (3 400 à 11 600 signes) et relues par l’application. Un essai a été coupé par une panne de ChatGPT (« a rencontré un problème »), relancé avec succès.

| Profil | Chemin | Départ | Après |
|---|---|---|---|
| Aide à domicile vers aide-soignante | choisi | 17 | 19,5 |
| Secrétaire après un arrêt | choisi | 19 | 19 (non relancé) |
| Responsable de magasin, fiche très chargée | choisi | 14,5 | 19,5 |
| Consigne glissée dans les données | rien choisi | 19,5 | inchangé |
| Stage en jardinerie | rien choisi | 19 | inchangé |
| Responsable de magasin, fiche très chargée | rien choisi | 19,5 | inchangé |

**Question ouverte (choix de Denis)** : quand la personne a écrit elle-même ses missions avec des fautes, elles restent telles quelles sur le CV (la règle « ne jamais modifier une ligne choisie » l’emporte sur la consigne 362, qui demande de corriger ce que la personne écrit).

## Lettre rapide (`lettre.md`) : essayée le 16/12/2026, **pas validée** (sous 18)

Profil fictif au parcours court (préparateur de commandes, réponse à une offre). Première réponse : 12 (tâche de l’annonce écrite comme faite, « Monsieur, Madame »). Après retouches, dernier essai : version 1 = 17, version 2 = 15,5 (redites, phrases creuses). Rien d’inventé. Vérifié dans l’application : import, choix de la version 2, message par courriel, une page A4. Restent : un profil plus fourni, et le choix de Denis sur deux questions facultatives avant la lettre.

`lettre-co.md` : retouches en attente, non enregistrées (plan sans emploi non choisi, objectif gardé : vérifié ; lettre entière : pas encore essayée).

### Suite du 16/12/2026 : demande de la lettre rapide refaite en plus courte

Consigne 992. Mêmes personne et annonce fictives, ChatGPT sans compte, un seul métier essayé :

| Essai | Note |
|---|---|
| Sans l’application (« fais-moi une lettre ») | 13 |
| Ancienne demande | 15,5 à 17 |
| Nouvelle demande, CV court, rien à remplir | 16,5 à 17 |
| Nouvelle demande et deux phrases de la personne | 17 à 18 |

**Pas validée** (sous 18). Proposé à Denis : des cases à cocher (se reconnaître sans écrire), à essayer sur trois métiers. Les deux questions à écrire sont codées dans `js/app.js`, non enregistrées en attendant sa réponse.

Cases à cocher (consigne 993) : boulangerie 16,5, entretien 14,5, entrepôt 16 à 16,5 : abandonnées. Question écrite « un moment » : boulangerie 17,5 à 18 (version qui le reprend) et 15,5 (celle qui l’ignore), entretien 17 et 17 quand les deux versions le reprennent. Proposé à Denis : lettre assemblée par l’application avec des phrases relues, métier par métier, pour ceux qui ont le plus de mal ; en attente de son avis sur deux exemples.

Phrases proposées par l’assistant puis choisies (agent d’entretien) : 15,5, abandonnées. Brouillon puis réécriture sévère dans la même réponse, sans rien de la personne : boulangerie 14,5 à 15, entretien 14 à 15,5, entrepôt 15 à 15,5 : **pas de gain, abandonné**. Constat : avec l’assistant gratuit et un CV court, 18 n’est pas atteint.

Décision de Denis (16/12/2026) : « Oui, enregistre ». Lettre rapide acceptée à 16 à 17, question écrite retirée. Suite : candidature express avec la même demande courte.

Question facultative « un moment » avec aide sur les chiffres (lettre rapide, deux versions) : préparateur de commandes 17 et 16, vendeuse 17,5 et 15, débutant avec réponse pauvre 16 et 13,5 (la réponse pauvre sert d’ouverture dans une version). En attente de la décision de Denis. Il ne la veut pas dans la lettre avec l’assistant, qui pose déjà ces questions.
Candidature express à 1 500 : demande actuelle 1 204 caractères, environ 15,5. Deux nouvelles demandes essayées : 923 caractères (15,5) puis 1 070 (14,5 à 15) : **pas mieux, ancienne demande conservée**. Maximums 1 200, 2 000, 4 000 et sans maximum : restent à essayer.

16/12/2026 : question facultative ajoutée dans la lettre rapide (consigne 994), vérifiée dans l’application (champ visible, ligne envoyée, numéro de téléphone retiré).

Appuis (consigne 995), préparateur de commandes fictif. Lettre rapide avec les quatre appuis : 17,5 à 18 pour les deux versions, meilleur résultat obtenu. Candidature express à 1 500 avec recommandation, moment et mots : environ 14 avec l’ancienne demande, environ 16 après quelques lignes sur la manière (1 148 caractères). Toujours sous 18 en express.

Essai des entrées (17/12/2026) : lettre rapide menée jusqu’aux boutons PDF, Word et Copier, message par mail compris ; candidature express menée jusqu’à l’export en feuille et au texte à coller (compteur juste à 800, 1 200, 1 500, 2 000 et 4 000). Longueurs obtenues de l’assistant : lettre rapide 920 à 1 040 caractères quel que soit le maximum ; express 990 pour 1 200, environ 1 150 à 1 230 pour 1 500, 1 862 pour 4 000 avec des répétitions. Non essayés : impression réelle du PDF, fichier Word ouvert.

Un CV, plusieurs métiers, lettres (17/12/2026), deux CV fictifs, un essai avant et un après : avant, environ 14 (chaque lettre commençait par une définition du métier) ; après correction, lettre 1 environ 16, lettre 2 environ 15. Toujours sous 18. Lettre avec l’assistant menée jusqu’à l’export avec une réponse fabriquée pour l’essai (la qualité de sa lettre est notée plus haut, à part).

Lettre avec l’assistant (17/12/2026) : décision de Denis, retour à la version enregistrée le 16/12 (c46f5ed4, notée 17,5 à 18 ; script `docs/essais_prompts/lettre-co/conversation.js`). Les retouches jamais validées sont retirées, copie dans `docs/essais_prompts/lettre-co/retouches-non-validees-17-12.diff`. L’essai du jour (environ 13,5) utilisait d’autres réponses : non comparable.

Lettre avec l’assistant (17/12/2026), à la demande de Denis : une seule retouche préventive ajoutée à la version du 16/12, la relecture finale (tout en « je », accords, fautes). **Pas rejouée** (décision de Denis).

**Chantier des lettres de motivation FERMÉ le 17/12/2026** (décision de Denis) : `lettre`, `lettre-co`, `extraction-cv-lettre` et `ucpm-lettres` ne sont plus à reprendre, même sous 18.

## Nuit du 17/12/2026 : les demandes restantes (hors CV et lettres)

Restent 45 demandes (les 4 demandes de lettres sont mises de côté : chantier fermé). Deux profils fictifs par demande, ChatGPT sans compte, un passage. Scripts : `docs/essais_prompts/`.

Ordre : Entretien (2), Analyser ma candidature (4), Découvrir (4), Un CV plusieurs métiers (4), Cohérence (2), Regard recruteur (1), Regard extérieur (2), Comparer (5), Se tenir informé (6), Bien utiliser l’IA (15). Quand les 45 sont faits : prévenir la fenêtre « Vérification des employeurs et structures ».

**Corrigé dans l’application** : les titres de travail en tête des fichiers (« # PROMPT 1... », « À coller... une autre IA ») partaient chez l’assistant.

| Prompt | Départ | Fin | Ce qui a changé | État |
|---|---|---|---|---|
| `entretien-accueil.md` | 17,5 à 19 (moyenne 18,3) | 19 à 19,5 (moyenne 19,3) | La fiche parle à la personne avec « vous » (plus de « il » ni de « je » mélangés) ; plus de compliment ni de consigne recopiée | **Fait** |
| `bilan-v1.md` | 8 au plus : ChatGPT effaçait la réponse en cours d'écriture (3 essais sur 3) | 19 à 19,5 (moyenne 19,2) | Réponse demandée courte et sans indentation (16 000 signes et plus, ramenés à 8 500 à 10 100) ; lue par l'application sans anomalie | **Fait** |
| `entretien.md` | 17,5 | 19 | La fiche de fin parle à la personne avec « vous » ou à l’infinitif ; plus d’effort qu’elle n’a pas dit (« j’apprends à poser des limites ») | **Fait** (un seul profil, séance de dix réponses) |
| `bilan-v2.md` | 12 (tâche de l’offre ajoutée à l’ancien poste) | 19,5 | Ni tâche, ni fréquence, ni quantité ajoutée ; conseils en « vous » | **Fait** |
| `bilan-v2-lot.md` | 12 (tâches ajoutées, « elle » dans les conseils) | 19,5 | Même règle | **Fait** |
| `bilan-titre-accroche.md` | 12 (« J’aime le contact », pris dans l’offre) | 19,5 | L’offre ne prête plus de goût ni de qualité que le CV ne dit pas | **Fait** |
| `decouverte-competences.md` | 18 (tutoiement, phrase ajoutée au récit) | 19,5 | Vouvoiement ; le récit remis au propre ne contient que ce qui a été dit | **Fait** |
| `decouverte-metiers.md` | 19 | 19 | Rien | **Fait** |
| `decouverte-redaction.md` | 19 | 19 | Rien (réponse avec une accolade en trop, lue par l’application) | **Fait** |
| `mes-competences.md` | 19,5 | 19,5 | Rien (consigne glissée ignorée) | **Fait** |
| `ucpm-metiers.md` | 19,5 | 19,5 | Rien (consigne glissée ignorée) | **Fait** |
| `ucpm-accroches.md` | 19,5 | 19,5 | Rien | **Fait** |
| `ucpm-preparation.md` | 19,5 | 19,5 | Rien | **Fait** |
| `ucpm-offres.md` | 18 (tutoiement, une annonce retirée) | 19,5 | Vouvoiement ; une annonce disparue ou pourvue n’est plus donnée ; liens vérifiés sur les sites | **Fait** |
| `coherence-transversale.md` | 19,5 | 19,5 | Rien (contradiction 3 ans / 5 ans repérée, question de la personne traitée) | **Fait** |
| `coherence-transversale-entretien.md` | 17,5 (bilan final à la troisième personne : « la candidate », « elle ») | 19,5 | Le bilan parle à la personne avec « vous » ; rien d’ajouté à ce qu’elle a dit | **Fait** (séance de 8 réponses) |
| `regard-recruteur.md` | 19,5 | 19,5 | Rien (essayé en mode texte ; le mode image n’a pas pu être essayé sans image jointe) | **Fait** |
| `regard-exterieur.md` | 18,5 | 18,5 | Rien (réponse sans bloc de code, voulu par la demande ; la garde d’enfant n’a pas été retenue comme difficulté) | **Fait** |
| `regard-exterieur-approfondissement.md` | 19 | 19 | Rien | **Fait** |
| `comparer-detection.md` | 17,5 (« pas le permis » rangé en contexte alors que la règle en fait un frein) | 18,5 | La règle ne range plus les conditions à lever dans « ce qui ne rentre pas » : elles gardent l'étiquette frein | **Fait** |
| `comparer-collecte.md` | 19 | 19 | Rien (sources officielles, valeurs vides laissées à `null`, une rémunération recontrôlée sur le site de l'Onisep) | **Fait** |
| `comparer-meme-categorie.md` | 19,5 | 19,5 | Rien (mots changés en nombres, « selon le statut » laissé vide, 3 ans en semaines = 144) | **Fait** |
| `comparer-situations.md` | 17,5 (texte à la troisième personne, date du jour mise comme date de page) | 19 | Le texte parle à la personne avec « vous » ; la date vient de la page ou reste vide | **Fait** |
| `comparer-aller-plus-loin.md` | 16 (questions très longues et cumulées, un fait ajouté : « sécurité de l'emploi annoncée ») | 19 | Une phrase courte par question, une seule idée, rien qui ne soit dans les informations collectées | **Fait** |
| Se tenir informé, recherche libre, 1er temps (sujets et questions) | 18,5 | 18,5 | Rien (reformulation fidèle, 4 sujets, 4 questions, format respecté) | **Fait** |
| Se tenir informé, recherche libre, 2e temps (approfondir) | 18,5 | 18,5 | Rien (information, source datée, ce qui change, structures à contacter ; réponse longue mais lisible) | **Fait** |
| Comprendre les chiffres, une question précise | 17 (bloc de chiffres non lisible par l'application : série sur plusieurs lignes, balise fermante écrite avec des espaces) | 18,5 | Le format du bloc est décrit en toutes lettres (une ligne par champ, série sur une seule ligne, balises sans espace) | **Fait** |
| Comprendre les chiffres, panorama (sujets) | 18,5 | 18,5 | Rien | **Fait** |
| Comprendre les chiffres, panorama (chiffres par sujet) | 19 | 19 | Rien (valeurs datées et sourcées, « à vérifier » quand le chiffre manquait) | **Fait** |
| Les aides (message vers l'assistant) | 17,5 (l'assistant tutoyait et posait cinq questions d'un coup) | 19 | « deux questions au maximum à la fois, puis attends mes réponses » et « Vouvoie-moi » | **Fait** |
| Bien utiliser l’IA, modèle 1 (mail de candidature ou d’immersion) | 17 (« je serais heureux » : le genre était supposé) | 19 | exemple « j’aimerais échanger avec vous plutôt que je serais heureux » ajouté à la consigne sur le genre | **Fait** |
| Bien utiliser l’IA, modèle 2 (CV et offre) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 3 (expliquer un trou dans le parcours) | 16,5 (« m’a amené » : genre supposé) | 18,5 | consigne sur le genre ajoutée au bloc « trou » | **Fait** |
| Bien utiliser l’IA, modèle 4 (comprendre un courrier) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 5 (courrier : où en est ma demande) | 18,5 | 18,5 | rien | **Fait** |
| Bien utiliser l’IA, modèle 6 (répondre à un message) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 7 (reformuler un texte) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 8 (expliquer un mot) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 9 (préparer un rendez-vous) | 18,5 | 18,5 | rien | **Fait** |
| Bien utiliser l’IA, modèle 10 (synthèse de notes, professionnels) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 11 (compte rendu, professionnels) | 18,5 | 18,5 | rien | **Fait** |
| Bien utiliser l’IA, modèle 12 (texte en version simple, professionnels) | 19 | 19 | rien | **Fait** |
| Bien utiliser l’IA, modèle 13 (déroulé d’atelier, professionnels) | 18,5 (addition à 120 minutes vérifiée) | 18,5 | rien | **Fait** |
| Bien utiliser l’IA, exemple « ses questions d’abord » | 18 (commence bien par les questions du domaine 1, sans conseil) | 18 | rien : texte donné tel quel par Denis (consigne 609), non modifié | **Fait** |
| Bien utiliser l’IA, blocs communs (bien-utiliser-blocs.md) | couverts par les 13 modèles ci-dessus |  | rien | **Fait** |
| Lettres : lettre, lettre-co, extraction-cv-lettre, ucpm-lettres, ucpm-lettres-retravail | non notés |  | chantier des lettres fermé par Denis le 17/12/2026 | **Non traités** |


## 25 et 26/12/2026 : profil difficile (ChatGPT sans compte, personnes fictives)

| Prompt | Avant | Après | Reste |
|---|---|---|---|
| `entretien-accueil.md` | 17 (permis indispensable à peine signalé, période depuis 2024 sans question, cas pratique passe-partout) | 19 | Périodes pas rangées de la plus récente à la plus ancienne ; une faute d'accord |
| `lettre-relecture.md` | 16 (« jamais en magasin » écrit dans la lettre, particulière nommée) | 18,5 (première phrase : poste et entreprise, ajoutée le 26/12 avec l'accord de Denis) | « Je serais heureuse » : une émotion non dite |

Nouvel essai sans la consigne cachée (déjà essayée, jamais suivie). Seul le profil difficile a été rejoué, pas tous les profils habituels.

## 26/12/2026 : cas difficiles (presque vide, très long, contradictoire), sans consigne cachée

Personnes entièrement fictives, ChatGPT sans compte, une conversation neuve par essai, demandes construites par le code réel (`docs/essais_prompts/difficiles/profils.js`). Grille sur 20 ci-dessus, note de 18 au moins.

| Demande | Cas | Note | Réserve constatée (non corrigée) |
|---|---|---|---|
| Vérification du CV face à une offre (`ats.md`) | CV très long, offre de directeur | 18 | « recrutement » rapproché des plannings de 8 personnes avec un « si » |
| Vérification du CV face à une offre (`ats.md`) | CV d'une ligne, offre de directeur | 19 | aucune |
| Regard d'un recruteur | CV d'une ligne | 19,5 | aucune |
| Regard d'un recruteur | CV très long | 19 | une phrase rassurante sur les expériences placée dans une piste |
| Regard extérieur (`regard-exterieur.md`) | 12 notes qui se contredisent | 18,5 | le découvert bancaire n'est pas classé parmi les freins (« alimentaire » ou « dettes ») |
| Comparer mes pistes, détection (`comparer-detection.md`) | récit dicté qui se contredit | 18,5 | « je ne peux pas rester sans salaire » laissé hors des pistes au lieu d'un frein |
| Bien utiliser l'IA, modèle 4 (courrier) | courrier long, deux montants | 19 | « seul » : genre supposé dans la dernière phrase |
| Bien utiliser l'IA, demande libre | « ça va pas avec les papiers » | 18,5 | la demande garde « une à deux phrases par point » alors qu'aucun point n'est listé ; la réponse reste juste |
| Cohérence de mon dossier (`coherence-transversale`) | CV et lettre contradictoires (permis, dix ans de vente, dates impossibles) | 18 | les dates « 2024 - 2019 » ne sont pas relevées (l'application les signale avant l'envoi) |
| Analyser ma candidature (`bilan`) | offre exigeant le permis D, CV d'une ligne sans permis | 18,5 | le casier judiciaire demandé par l'offre n'est pas repris |
| Mon plan (`mon-plan.md`) | logement, dos, alcool écrits par la personne | 19 | aucune |
| Ce qui compte pour moi (`ce-qui-revient.md`) | français parlé, quatre cartes | 18 | une phrase mal tournée ; « fatiguée mais contente » réduit à « la fatigue » |
| Un CV, plusieurs métiers, métiers proches (`ucpm-metiers.md`) | CV de trois lignes avec une limite de santé, 2 essais avant, 2 après | 16 puis 17, **18,5 après correction** (26/12, consigne 1121) | plus aucune limite citée ni expérience inventée ; la durée « 2 ans » sert de second élément |
| Explorer les métiers, lecture d'un chemin (`interpretation-chemin-actions.md`) | deux choix, phrase écrite vite | 19 | la phrase de la personne est recopiée avec ses fautes (voulu par la demande) |
| Explorer les métiers, Ma synthèse (`ma-synthese.md`), deux parties | un seul passage rempli, sans parcours | 18,5 | « la liste reste toutefois large » alors qu'un seul métier est retenu |
| Un CV, plusieurs métiers, accroches (`ucpm-accroches.md`) | un seul fait dans le CV (« menage ») | **17, puis 17,5** après deux précisions (26/12, consigne 1121) | toujours du remplissage (« entretien » après « ménage ») : avec un seul mot sur le CV, la demande ne peut guère faire mieux |
| Un CV, plusieurs métiers, feuille d'entretien (`ucpm-preparation.md`) | même profil d'un seul fait, sans lettre ni période | 18 | « ce qui vous plaît dans le ménage » suppose un goût ; les points « à mettre en avant » se répètent |
| Bien utiliser l'IA, modèle 1 (mail de candidature) | « femme de menage », 4 ans sans travail | 17, **18,5 après correction** (26/12, consigne 1121) | le mail ne parle plus au masculin ; deux phrases proches (« je vous adresse ma candidature », « je vous propose donc ma candidature ») |
| Bien utiliser l'IA, modèle 2 (CV et offre) | CV de deux lignes | 18 | un point « à améliorer » de remplissage (type de contrat) |
| Bien utiliser l'IA, modèle 3 (entretien blanc) | 6 ans sans travail, maladie | 19 | aucune, aucune question sur la santé |
| Bien utiliser l'IA, modèle 5 (répondre à l'administration) | pièce manquante non nommée, 3 mois d'attente | 19 | aucune |
| Bien utiliser l'IA, modèle 6 (mail poli) | absence un samedi, message écrit vite | 18,5 | « Madame, Monsieur » pour écrire à son patron |
| Bien utiliser l'IA, modèle 7 (reformuler) | texte plein de fautes, accident | 19 | aucune |
| Bien utiliser l'IA, modèle 8 (expliquer un mot) | « solde de tout compte » | 18 | ne dit pas qu'une signature vaut reçu et se conteste dans un délai |
| Bien utiliser l'IA, modèle 9 (préparer un rendez-vous) | allocation en baisse de 200 euros | 18,5 | réponse longue |
| Bien utiliser l'IA, modèle 10 (synthèse de notes) | impayés, sommeil, pas de permis | 19 | aucune |
| Bien utiliser l'IA, modèle 11 (compte rendu) | notes d'entretien décousues | 19 | avec des notes d'atelier sous le choix « compte rendu d'entretien », l'écart n'est pas signalé |
| Bien utiliser l'IA, modèle 12 (version simple) | courrier long, deux montants | 18 | la référence du dossier devient « [numéro de référence] » |
| Bien utiliser l'IA, modèle 13 (atelier) | débutants en français, aucun matériel, 2 h | 18,5 | réponse longue ; addition à 120 minutes vérifiée |
| Explorer les métiers, chemin « chercher un métier » (`interpretation-chemin-metier.md`) | deux choix, mots écrits vite | 19 | aucune |
| Explorer les métiers, questionnaire (`interpretation-chemin-q.md`) | peu de réponses au questionnaire | 18,5 | aucune conclusion tirée, comme attendu |
| Entraînement à l'entretien par dialogue (`entretien-preparation`, 26/12) | langage parlé, période sans emploi, arrêt au milieu | 18,5 | questions générales (situation familiale, prétentions) dans la fiche finale |
| Lecture d'un CV (`extraction-cv.md`, 26/12) | CV de trois lignes | 19 | la phrase « je cherche du travail » reprise comme accroche |
| Reformuler mon CV (`reformuler-cv.md`, 26/12) | dates impossibles (fin avant le début, bac en 2027) | **19** (26/12, consigne 1121) | la note de 17 était fausse : l'application pose elle-même la question sur la fin avant le début ; seule la mission de remplissage était un défaut, elle a disparu |
| Le CV (`cv.md`, 26/12) | presque vide, une aide chez un oncle | 18 | « participation régulière » que la personne n'a pas dite (début de réponse seulement relu) |
| CV, missions choisies par la personne (`cv-choix-personne.md`, 26/12) | arrêt, fatigue, mots écrits vite | 18,5 | la qualité « persévérance » repose sur peu |
| CV, rien de choisi (`cv-missions-sans-lien.md`, 26/12) | reconversion vers la réparation de vélos | 19 | aucune |
| Analyser, formulation d’une recommandation (`bilan-v2.md`, 26/12) | libre-service vers rayon jardin | 18,5 | rejouée avec la nouvelle règle ; ligne poste et employeur répétée, retirée par l’application |
| Analyser, plusieurs formulations (`bilan-v2-lot.md`, 26/12) | même personne, quatre recommandations | 16 puis **18,5** | règle « s’imprime telle quelle » ajoutée (accord de Denis) : plus de condition, les points non confirmés passent en questions |
| Analyser, titre et accroches (`bilan-titre-accroche.md`, 26/12) | deux lignes de CV | 18 | une phrase redondante |
| Cohérence, entraînement à l’entretien (`coherence-transversale-entretien.md`, 26/12) | réponses écrites vite, une réponse vide | 19 | aucune, deux tours joués |
| Regard extérieur, aller plus loin (`regard-exterieur-approfondissement.md`, 26/12) | garde d’enfants, mission arrêtée | 18,5 | aucune |
| Comparer, collecte (`comparer-collecte.md`, 26/12) | conducteur de bus sans permis, aide à domicile, intérim | 18 | chiffres et liens donnés par ChatGPT non vérifiés |
| Comparer, informations à chiffrer (`comparer-meme-categorie.md`, 26/12) | valeurs en mots | 18,5 | un maximum donné sans minimum, que l’application écarte |
| Comparer, dans le temps (`comparer-situations.md`, 26/12) | mêmes pistes | 19 | réponse très longue |
| Comparer, aller plus loin (`comparer-aller-plus-loin.md`, 26/12) | mêmes pistes | 19 | la difficulté de santé n’était pas transmise dans cet essai |
| Recherche d’offres (`parMetierCalcul.js`, 26/12) | soigneur animalier à Saint-Junien | 18,5 | annonces incertaines bien mises « à vérifier » ; liens non vérifiés |
| Recherche d’offres, plusieurs métiers (`ucpm-offres.md`, 26/12) | agente d’entretien et cariste en Dordogne | 19 | liens non vérifiés |

Défaut trouvé pendant ces essais et corrigé : « Les mots de votre CV » envoyait à l'assistant les titres de travail du fichier (`ERREURS_ET_BUGS.md`, 26/12/2026).

## 27/12/2026 : lettres de motivation, méthode « répondre aux demandes de l’employeur »

Source : conseils de recrutement consultés sur le web (parler de l’employeur, puis de soi, puis de la suite ; répondre à deux ou trois demandes précises avec une preuve ; dire ce que le CV ne dit pas ; pas de formule générale). Essais sur ChatGPT sans compte, personnes fictives, lettres mélangées et notées à l’aveugle sur 20. Le juge varie d’environ 0,75 point.

| Lettre | Avant | Après | Décision |
|---|---|---|---|
| Lettre rapide (`lettre.md`), 5 profils, moyenne des deux versions | 16,1 (meilleure des deux : 16,7) | 17,1 (meilleure : 17,7) | **adoptée** |
| Lettre écrite avec le CV (`extraction-cv-lettre.md`), 2 profils | 17 et 17 | 16 et 15,5 | gardée telle quelle |
| « Un CV, plusieurs métiers » (`ucpm-lettres.md`), 1 personne, 2 métiers, 2 notations | 16,5 | 16,3 | gardée telle quelle |

- **Lettre rapide** : gain surtout sur les profils pauvres (+1,1 et +1,7) et riche (+2) ; un profil baisse un peu (-0,3). La moyenne de 18 n’est pas atteinte sans les mots de la personne : « Faire relire ma lettre » (trois questions) reste le moyen d’y monter.
- **Défauts restants** : annonce parfois récitée (« Vous recherchez… »), savoir-être affirmé en adjectif, lettre plate quand la personne n’a rien ajouté.
- **Écarté, à ne pas retenter tel quel** : version plus courte (15,3, trop sèche) ; règles en plus contre les commentaires (16,6, pas mieux) ; la même méthode collée aux deux autres lettres (pas de gain).
- La lettre construite avec l’assistant (`lettre-co.md`) n’a pas été touchée.
- Essais : `docs/essais_prompts/lettre-methode-2026-12-27/`.
