# Faire la veille : le rituel, pour Claude (n'importe quel compte)

Créé le 2026-10-05 à la demande de Denis. À lire en entier avant de lancer une veille. Ce fichier est fait pour qu'**un autre compte ou une autre séance reprenne exactement la même méthode**, sans mémoire ni explication.

## Ce que Denis dit

Une phrase suffit :
- « **Fais la veille du mois** » : contrôle des fiches des rayons mensuels (voir plus bas).
- « **Fais la veille du trimestre** » : balayage des changements officiels, triage, mise à jour des fiches, puis les chiffres.
- « **Mets à jour les chiffres** » : seulement « Comprendre les chiffres ».

**Répartition validée (2026-09-06, rappelée 2026-10-05) : Claude opère, Denis décide.** Claude cherche, compare, rédige, corrige, teste et commite. Denis lit, tranche (oui / non / à reprendre) et valide les textes. Il ne fait **ni** recherche sur le web **ni** copier-coller vers un autre assistant **ni** Git.

## Avant de commencer (5 minutes)

1. Lire `docs/ETAT_DES_CHANTIERS.md` partie 0 et `docs/MAJ_CONTENU_2026-10.md` (dernier passage : ce qui est fait, ce qui reste).
2. Vérifier la **date système réelle** (jamais la déduire de la conversation).
3. `git log -1` : contrôler que l'état correspond aux documents.
4. Registre des décisions : `docs/NOUVEAUTES_A_STATUER.md` (une ligne par changement, avec la décision de Denis).

## Veille du mois : contrôle des rayons mensuels

Rayons mensuels : **étranger, budget, emploi, juridique** (voir `docs/VEILLE_PROMPTS.md`, « Cadence par rayon »).
Pour chaque rayon :
1. Lister les points « ce qui change souvent » et les `revisions:` de chaque fiche (commande : lecture des `.md` de `modules/comprendre-le-cadre/contenu/<rayon>/`).
2. Chercher sur les **sources officielles** (service-public.gouv.fr, Légifrance, ministères, Unédic, France Travail, CAF, ameli, INSEE, Banque de France) ce qui a bougé depuis la dernière date.
3. Comparer au texte de la fiche. Corriger ce qui est faux ou périmé. Noter ce qui est confirmé.
4. **Contrôle fiche par fiche** (le seul qui justifie de mettre à jour `verifie_le`) : relire chaque affirmation de la fiche contre sa source. Une fiche seulement comparée aux changements récents **ne change pas** sa date `verifie_le`.

## Veille du trimestre : balayage, triage, mise à jour, chiffres

1. **Balayage** : changements officiels des trois derniers mois, par domaine (voir `docs/VEILLE_PROMPTS.md` § 5bis). Fichier produit : `modules/comprendre-le-cadre/contenu/balayage/AAAA-MM.md`. Règles : un changement n'apparaît **qu'une fois** ; ce qui est déjà en vigueur ne va jamais dans « Annoncé, pas encore en vigueur » ; jamais « en vigueur : à vérifier » sans le dire clairement.
2. **Triage** : pour chaque changement, la fiche concernée (ou « sujet nouveau ») et la décision : MISE À JOUR / NOUVELLE FICHE / ÉCARTÉ (actualité seulement). Une ligne par changement dans `docs/NOUVEAUTES_A_STATUER.md`.
3. **Mise à jour des fiches** (voir « Règles d'écriture »).
4. **Chiffres** : `modules/comprendre-les-chiffres/contenu/` (voir plus bas).
5. **Lexique** si un terme change : `data/lexique.js` puis `node scripts/checkLexique.js` (0 erreur, 0 avertissement).

## Règles d'écriture des fiches (rappel des règles du module)

- **Aucun montant ni date figée** dans le corps d'une fiche : les montants changent (la fiche dit où les trouver). Les durées et dates de mise en application d'une règle, oui.
- Français impeccable, accents, **jamais de tiret cadratin**, jamais le mot « IA », ton simple et rassurant, jamais de diagnostic sur la personne.
- Chaque fait important vient d'une **source officielle ouverte pendant la séance** (ouvrir la page, pas seulement lire un résultat de recherche). Ajouter l'adresse à `modules/comprendre-le-cadre/liens-verifies.txt` avec la date du jour, sous la forme `nom-court | adresse | AAAA-MM-JJ | national`.
- Une ligne `revisions:` datée dans la fiche pour chaque changement, avec la source et la date de vérification. Mettre `verifie_le: AAAA-MM`.
- Nouvelle fiche : fichier dans le bon rayon, ligne dans le `README.md` du rayon (tableau « Les N fiches »), entrée dans `<rayon>.collecte.md` (sources et matériau), `voir_aussi_lexique` avec des identifiants qui existent. Puis `node scripts/genererRenvoisCadre.js`.
- Un résumé automatique d'une page web dynamique (par exemple Data Emploi) peut être faux : **lire la page dans le navigateur intégré**.

## Chiffres

- Chômage localisé et emploi salarié : INSEE, fichiers Excel de la série longue (région et département), publiés environ 2,5 mois après la fin du trimestre. Lire le fichier avec Excel en lecture seule (PowerShell, objet COM) ou autre outil, jamais en recopiant à la main.
- Offres d'emploi, embauches : Data Emploi (France Travail), pages « Panorama », à lire dans le navigateur. Les embauches ont un retard d'environ six mois.
- Demandeurs d'emploi : **ne jamais mélanger** la mesure de la Dares (corrigée des variations saisonnières) et celle de Data Emploi : elles donnent des nombres différents.
- Après modification : vérifier que le module lit bien le fichier (fonction d'analyse du module dans le navigateur).
- **Quand un chiffre change, relire les textes qui l'expliquent (consigne 134 de Denis, 2026-11-06).** Une phrase comme « un peu en dessous de la moyenne », « a baissé », « en 2025 » peut devenir fausse dès que le chiffre bouge. Après chaque relevé : (1) lancer `npm test` : le garde-fou casse si l'année écrite dans le texte d'une carte n'est plus celle de la source ; (2) relire à la main les textes qui commentent le chiffre (« En quelques mots » et « Lecture du territoire » des fichiers trimestriels, notes et dépliants des cartes dans `modules/comprendre-les-chiffres/index.js`) ; (3) le texte d'explication est écrit par Denis ou avec lui, jamais par l'outil ; (4) dans le compte rendu à Denis, lister les textes relus ou à réécrire. **Deux aides automatiques (consignes 134 et 143, 07/11/2026)** : (a) `npm test` refuse un paragraphe « Lecture du territoire » qui cite un chiffre absent des lignes du même territoire, un taux ou une part qui n'est plus la valeur relevée, ou un trimestre qui n'est pas celui du fichier (`outils/veilleGardeTextes.js`) ; (b) dans l'outil de veille, en ouvrant un fichier trimestriel (section « Les chiffres »), le bloc « Textes écrits à la main » compare les phrases (« en dessous de la moyenne », « en hausse sur un an ») aux chiffres actuels d'après la liste `outils/appuis/<AAAA-MM>.appuis.txt` (même bloc dans l'écran du portrait et de l'Europe, listes `portrait-AAAA.appuis.txt` et `ue-AAAA.appuis.txt` ; chaque nouvelle année : copier la liste de l'année précédente sous le nouveau nom et lancer l'outil) : alerte forte quand un sens s'inverse, légère quand seul un chiffre bouge. Deux boutons par texte : « Modifier le texte » (synthèses courtes ; les paragraphes de lecture se modifient avec Claude) et « J'ai relu, le texte reste juste » (met à jour la liste d'appuis, jamais le texte). **À chaque nouveau fichier trimestriel**, copier le fichier d'appuis de la période précédente sous le nouveau nom et lancer l'outil : tout ce qui est à relire s'affiche.
- **Périodes structurées (consigne 145, 07/11/2026)** : dans l'en-tête d'un fichier de données, le bloc `periodes:` donne pour chaque source la période du chiffre (`2025`, `T2 2026`, `S2 2025`, ou un intervalle `2024 > 2025`). Les phrases des cartes (« en 2025 », « entre 2024 et 2025 », « au 2e trimestre 2026 ») sont écrites par l'application d'après ce bloc, jamais d'après une année écrite dans le code. **À chaque relevé : mettre à jour le bloc `periodes:` en même temps que les chiffres** (le script `scripts/releveEuropeEconomieEurostat.py` l'écrit tout seul) ; une période absente fait disparaître la carte concernée, et `npm test` refuse un titre de source qui ne dit pas la même année que sa période. Fichiers déjà passés à ce système : `europe-economie-eurostat.md` ; `pouvoir-achat-insee.md` lit ses années dans les noms de champs (`pouvoir_achat_2026` ajouté = la carte passe à 2026). Aussi passés au système : les sept fichiers du portrait (`age-insee`, `formation-insee`, `secteurs-insee`, `temps-partiel-insee`, `generalistes-insee`, `demandeurs-dares`, `portrait-chiffres`) et `zones-emploi.md` (ligne `chomage_recensement | 2023` : mettre à jour l'année quand le recensement change) et `smic-dares.md` (périodes en mois `2025-12` ou en jour `2026-01-01` ; les montants du Smic sont des champs du fichier, à relever avec les pourcentages). **Depuis la consigne 146, l'outil de veille sait aussi modifier ce bloc** : dans l'écran d'un lieu des fichiers de territoire (dont les sept fichiers du portrait, désormais pris en charge), une ligne « Période de chaque source » permet de changer la période ; le changement exige la même case « j'ai ouvert la source » qu'un chiffre, date la source dans l'en-tête et se voit dans l'aperçu des lignes écrites.

## Après chaque modification de fiche (obligatoire)

1. `node scripts/genererBaseVeille.js` : régénère `outils/base_fiches.js`, la copie lue par l'outil de veille (sinon `npm test` échoue, test `tests/baseVeille.test.js`).
2. `node scripts/genererRenvoisCadre.js` si une fiche a changé ses `voir_aussi_lexique`.
3. `node scripts/genererManifesteDigests.js` si un digest (balayage ou chiffres, mensuel, trimestriel ou annuel) a été ajouté ou renommé à la main. Par l'outil de veille, c'est automatique. Sans cela, le digest n'est pas lu par l'application et `tests/manifesteDigests.test.js` échoue.
4. `node scripts/checkLexique.js` si le Lexique a changé.
5. `npm test` entièrement vert.
6. Vérifier une fiche modifiée dans l'application (module « Comprendre le cadre »).
6. Commit sur `master` avec **chemins explicites** (jamais `git add -A`), message en français. **Jamais de push** sans demande de Denis.
7. Mettre à jour `docs/MAJ_CONTENU_<date>.md` et la partie 0 de `docs/ETAT_DES_CHANTIERS.md`.

## Ce qu'on rend à Denis à la fin

Une liste **courte** : ce qui a été modifié (fiche, une ligne), ce qui demande sa décision (avec la recommandation de Claude et les bénéfices / risques de chaque option), et la façon de vérifier en 10 secondes. Jamais le détail du travail.

## Les tâches programmées (bouton en bas à gauche de l'outil de veille, depuis le 10/11/2026)

Quand l'outil est ouvert avec « Lancer l'outil de veille », le bouton **Tâches programmées** est tout en bas à gauche, sur la même ligne que « Dépôt ». Il affiche le nombre de tâches « à faire » (à leur date ou en retard) et pulse tant qu'il en reste. Chaque carte donne le pourquoi, ce qu'il faut relever, les fichiers que Claude mettra à jour et les sources officielles. Deux sortes de tâches : **relevé** (bouton « Copier le prompt pour le cloud », puis « Coller la réponse du cloud », rangée par le module des retours sous `tache-<identifiant>`) et **reprise** (bouton « Copier la phrase de reprise » à coller au début d'une fenêtre de travail avec Claude, exemple : « Reprendre à la deuxième étape »). Une date « estimée, à confirmer » se confirme d'un clic ; « Reporter » change la date ; « C'est fait » range la tâche dans « Faites ». La liste vit dans **un seul fichier**, `outils/taches_programmees.json` (suivi par Git, jamais lu par l'application) : pour une tâche de plus, soit le bouton « Ajouter une tâche », soit demander à Claude. **Quand Claude reprend une tâche**, il lit le fichier, fait le relevé ou reprend le chantier, puis la marque faite (`faite` : date du jour) dans le même commit. Limite : le rappel ne se voit que quand l'outil est ouvert.

**Le résultat doit nourrir les modules (10/11/2026, consigne 234).** Chaque carte dit quel module le résultat nourrit et quelles rubriques mettre à jour ou créer (« Module à nourrir », « Rubriques à mettre à jour ou à créer »). Après l'enregistrement de la réponse du cloud, le bouton **« Consigne pour Claude »** copie le texte à coller dans une fenêtre de travail avec Claude : il lui demande de mettre à jour ou créer ces rubriques, puis d'ajouter la ligne du journal et de la page « Nouveautés » si le changement se voit, et de marquer la tâche faite. Pour une tâche de reprise, la phrase de reprise contient déjà cette consigne.

## L'outil de veille (`outils/veille.html`)

Denis l'ouvre par un raccourci sur son bureau (fichier local, sans serveur). Depuis le 2026-10-05, il charge sa base tout seul (`outils/base_fiches.js`), affiche l'état réel des rayons d'après les `verifie_le` des fiches, et propose trois gestes. Il reste utile pour regarder l'état des fiches. La **recherche** elle-même, le **triage**, la **rédaction** et le **dépôt** se font ici, avec Claude, pas dans l'outil.

## Pages d'offres des employeurs : la liste « à revérifier » (une fois par mois)

Rubrique « Employeurs qui publient leurs offres » (fichier `modules/mon-territoire/contenu/offres.txt`). Une page porte la pastille verte « Vérifié le [date] » pendant 6 mois ; de 6 à 12 mois elle reste visible « à revérifier » ; au-delà, elle disparaît de l'application.
1. Outil de veille, fenêtre « Qui fait quoi », registre **« Les pages d'offres des employeurs »**, filtre **« À revérifier »**.
2. Facultatif : bouton **« Contrôler les adresses (automatique) »** (une à deux minutes). Il dit pour chaque page si elle répond, mène ailleurs, refuse les robots ou n'existe plus. Il ne modifie rien et ne prouve pas qu'une liste d'offres y figure : une page « refuse les robots » (beaucoup d'employeurs) est simplement à ouvrir à la main.
3. Ouvrir chaque page, vérifier qu'une liste d'offres y figure, puis **« Valider »** (date du jour). Si l'adresse a changé : **« Modifier »**, coller la nouvelle adresse et cocher « J'ai ouvert la page ». Une page qui n'existe plus : **« Supprimer »**.
4. **« Enregistrer les modifications »** (l'outil contrôle tout avec les règles de l'application avant d'écrire).

## Où trouver quoi dans l'outil de veille (module « Qui fait quoi »), mis à jour le 2026-10-17
- Fenêtre « Qui fait quoi » (registres publiés, avec « à revérifier ») : structures, employeurs (dont les agences d'intérim), **pages d'offres des employeurs**.
- Bouton **« Le sas »** (fiches proposées à vérifier une par une, « C'est bon, publier » pose la date du jour) : structures, employeurs, téléphones, **pages d'offres**. Dans le sas des employeurs, le filtre « Tous les types » propose « Agence d'intérim », « Enseigne », « Employeur local ». Dans le sas des **pages d'offres**, le même filtre propose **« Fonction publique »**, « Employeur privé ou association », « Groupement d'employeurs », « Chambre ou fédération » ; les autres filtres : territoire et secteur.
- Fenêtre « Les adresses » (registre des adresses) : tous les liens du module écrits à un seul endroit (liens de l'écran Insertion, La Bonne Boîte...), à rouvrir tous les 12 mois.
- Importer des pages proposées par un assistant : « Importer plusieurs fiches », choisir « des pages d'offres des employeurs », coller les lignes au format `id | famille | nom | secteur | territoire | page | employeur | source | date | contrôle | stages`.
