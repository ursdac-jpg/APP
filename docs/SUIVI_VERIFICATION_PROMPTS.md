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

## Inventaire complet (16/12/2026) : 64 demandes, 6 faites, 58 à revoir

57 fichiers de `prompts/` réellement utilisés, plus 7 demandes écrites directement dans le code. Hors compte : `aide-decision-avant-reecriture.md` (abandonné le 29/08) et `bilan-v1-extraction-prototype.md` (prototype non chargé), le dossier `prompts/Old/` et les deux fragments `_voix-humaine.md` et `_garde-fou-reponse.md` (relus avec les prompts qui les appellent).

| Partie de l'application | Nombre | Demandes |
|---|---|---|
| Ce qui compte pour moi et Mon plan | 2, faites | ce-qui-revient, mon-plan |
| Explorer les métiers | 5, 4 faites | ma-synthese (faite), interpretation-chemin-metier, -actions, -q (faites), recherche d'offres (code) |
| CV : créer, reprendre, importer, reformuler | 8 | cv, cv-choix-personne, cv-missions-sans-lien, extraction-cv, extraction-cv-preambule, extraction-cv-lettre, reformuler-cv, ats |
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
