# Chantier : des chiffres à jour dans le Lexique, revérifiés tous les 6 mois (créé le 20 octobre 2026)

> **Changement de règle du 03/11/2026 (Denis, consigne 94)** : un chiffre peut rester dans la phrase d'un mot, à condition que le mot ait son bloc « Les chiffres à jour » (date et source). Le contrôle `scripts/checkLexique.js` et la vérification de l'outil de veille (`outils/veilleMots.js`) ne refusent plus un chiffre du texte quand le bloc existe ; sans bloc, la règle d'origine et la liste de transition s'appliquent encore. Le masquage après 6 mois, lui, a été étendu le même jour (consigne 95) : le bloc porte une `phraseGenerale` sans chiffre, affichée à la place du texte précis passé 6 mois (voir `docs/DOCTRINE_LEXIQUE.md`, principe 1). Les sections ci-dessous décrivent le plan d'origine du 20/10/2026.

> Mode A, `[effort : haut]` pour la conception (H1 à H3), puis `[effort : moyen]` pour le codage. **PRÉPARATION SEULEMENT : rien n'est codé, aucun fichier de l'application ni de l'outil n'est modifié.** Ce fichier fait foi pour le plan (une case par tâche, section 8). Toutes les cases sont décochées : le plan est une PROPOSITION tant que Denis n'a pas tranché les décisions de la section 6 et validé la maquette.
> Maquette cliquable (vraies fiches du Lexique, détecteur en direct, boutons câblés, mode sombre, largeur téléphone) : `docs/MAQUETTE_LEXIQUE_CHIFFRES_A_JOUR_2026-10-20.html` (double-clic depuis le dossier `docs`). Rien n'est écrit sur le disque par la maquette.
> Origine : demande de Denis du 20 octobre 2026, à la suite du chantier `docs/CHANTIER_MODERNISATION_LEXIQUE_VEILLE_2026-10-20.md` (64 fiches du Lexique contiennent un chiffre ou une date, ce que la doctrine du Lexique interdit).
> **Les deux choses à penser dans la maquette** (Denis, 20 octobre 2026) : (1) retrouver toutes les fiches avec dates, montants, durées, existantes et futures (section 4) ; (2) **les fiches que Denis crée à la main ou saisit avec l'outil bénéficient exactement des mêmes améliorations** (bloc de chiffres à jour, règle des 6 mois, repérage, revérification), sans rien de spécial à faire. Sa formulation de la seconde est une reconstitution validée par Denis (le message d'origine s'était coupé).

## 1. Ce qui est demandé (vision de Denis, ses mots résumés)

1. **Ne pas niveler par le bas.** Plutôt que d'enlever les chiffres et de renvoyer vers les sites officiels, **donner l'information à jour, avec un maximum de détails utiles** (dates, montants, durées, conditions).
2. **Revérifier tous les 6 mois** toutes les fiches où apparaissent des dates, des montants, des durées. Denis cherche lui-même, ou donne la matière à Claude qui fait la vérification (« Claude opère, Denis décide »).
3. **Règle de fraîcheur** : si la dernière vérification a **moins de 6 mois**, la personne voit les détails à jour ; si elle a **plus de 6 mois**, la personne voit **un message général** à la place des chiffres (jamais un chiffre peut-être faux).
4. **Retrouver toutes ces fiches** : celles déjà reconnues (64) et **toutes celles qui seront ajoutées plus tard**, qu'elles soient écrites à la main ou repérées par l'outil de veille.
5. **Aucun bouton de modification dans l'application.** Tout se modifie dans le module « Le Lexique » de l'outil de veille (décision de Denis, 20 octobre 2026).

## 2. Constats (mesures réelles du 20 octobre 2026, lecture seule)

**Constat A : le contenu actuel contredit la doctrine.** `docs/DOCTRINE_LEXIQUE.md`, principe 1 : « le module explique des concepts, jamais des règles susceptibles de devenir fausses ». Sur les 408 fiches de `data/lexique.js`, **64 textes contiennent un chiffre** : 29 une année, 31 une durée, 9 un montant en euros, une trentaine une référence de loi, de décret ou d'article (repérage large), 1 un pourcentage, 9 seulement un chiffre qui fait partie d'un nom (SIAO 115, bulletin 2 ou 3) et ne pose pas de problème. Les fiches concernées sont presque toutes des **dispositifs ou des règles qui changent** (CPF, ACRE, emploi franc, arrêt de travail, aide à la mobilité...), deux ont l'année dans leur titre (`cpf-plafonds-2026`, `credit-conso-nouvelles-regles-2026`). Les mots stables (CDI, salaire brut) n'en ont pas.

**Constat B : la décision de Denis modifie la doctrine.** Le principe 1 devient : « une fiche peut porter des chiffres à condition qu'ils soient dans un bloc à part, daté, vérifié au plus tard il y a 6 mois, sinon masqué ». Cette modification doit être **écrite dans la doctrine avec sa date** (case H3). La décision antérieure « pas de date de vérification sur le Lexique » (chantier du 20 octobre 2026, cahier précédent, décision 2) est **levée pour les fiches avec bloc de chiffres seulement**.

**Constat C : le mécanisme voisin existe déjà ailleurs.** « Comprendre le cadre » a un champ `verifie_le` par fiche, un contrôle mensuel, des prompts de vérification, la comparaison avant et après, l'annulation et une règle d'affichage conditionnée par l'âge d'une date (liens : affichés seulement s'ils sont datés de moins de 12 mois, brique B.26). On **réutilise ces patrons**, on ne reconstruit pas.

**Constat D : où vit un chiffre périmé qu'on masque ?** Il est aujourd'hui noyé dans la phrase (`corps`). Pour le masquer automatiquement, il doit être **séparé du texte de fond**. C'est la contrainte technique centrale du chantier : sans bloc à part, l'application ne peut rien cacher proprement.

**Constat E : l'application affiche ce qu'elle lit.** `modules/lexique/index.js` (rendu d'une fiche, vers la ligne 895) écrit `fiche.corps` tel quel. Ce module est utilisé par le public et **n'est pas chargé par les tests Node** : essai navigateur obligatoire, avec horloge simulée pour la règle des 6 mois.

## 3. Le concept proposé

**Une fiche = un texte de fond durable (`corps`, sans chiffre qui vieillit) + un bloc facultatif « Les chiffres à jour ».**

Le bloc d'une fiche (champ proposé `detailsAJour`) contient :
- une **date de vérification** (`verifieLe`) ;
- une **source officielle** (nom et adresse), obligatoire ;
- des **lignes** : un libellé et une valeur, par exemple « Plafond annuel » et « 1 500 euros », ou « Durée maximale » et « 24 mois » ;
- une catégorie par ligne (date, montant, durée, pourcentage, référence de texte), qui sert au repérage et aux filtres.

**Ce que voit la personne.**
- Bloc vérifié **il y a moins de 6 mois** : « Les chiffres à jour » avec les lignes, la source et « Vérifié le 20 octobre 2026 ».
- Bloc vérifié **il y a plus de 6 mois** : un message général, le même pour toutes les fiches, avec le lien de la source officielle de la fiche (texte à valider avec Denis, ton simple et rassurant, jamais de diagnostic).
- **Fiche sans bloc** : rien ne change.

**Ce que fait Denis dans l'outil.** Une vue « À revérifier » trie les fiches avec bloc par ancienneté (à jour, bientôt à revérifier, périmée), un prompt de vérification par lot (la matière est préparée, la décision reste à Denis), l'écran avant et après existant, une case « j'ai ouvert la source », puis l'enregistrement avec contrôles et annulation.

## 4. Retrouver les fiches avec dates, montants, durées (première des deux choses demandées)

**Un seul détecteur, une seule source de vérité.** Aujourd'hui `extraitChiffre()` de `outils/veilleMots.js` ne repère que « un chiffre quelque part ». Il est remplacé par un détecteur typé (`reperesChiffres`) qui rend, pour un texte, la liste des repères avec leur catégorie : **année ou date, montant, durée, pourcentage, référence de texte (loi, décret, article), âge ou seuil**, en écartant les noms qui portent un chiffre (115, bulletin 2). Il est **mesuré sur les 408 fiches** avant d'être utilisé (taux de faux positifs relevé, liste d'exceptions courte et écrite).

**Où il agit, pour couvrir toutes les façons dont une fiche peut arriver :**
1. **Dans le formulaire de l'outil**, en direct pendant la rédaction (déjà vrai pour l'avertissement, qui devient précis : « ce texte contient un montant : placez-le dans le bloc Les chiffres à jour »).
2. **Dans `scripts/checkLexique.js`**, donc pour **toute fiche, quelle que soit la route** (écrite à la main dans `data/lexique.js`, créée par une des portes A, B, C, D, ou modifiée par Claude) : un chiffre dans le `corps` d'une fiche qui n'est pas sur la liste de transition est une **erreur**. La liste de transition contient les fiches non encore migrées ; elle ne peut que rétrécir et arrive à zéro à la fin de la migration.
3. **Dans les essais automatiques** (`npm test`) : un essai relit tout le Lexique avec le détecteur et refuse qu'une fiche hors liste de transition ait un chiffre dans son texte (le contrôle de l'outil ne suffit pas si on modifie le fichier à la main).
4. **Dans la liste des mots de l'outil** : le filtre actuel « avec un chiffre ou une date » devient « chiffres » avec les catégories (dates, montants, durées, pourcentages, références) et les états du bloc (sans bloc, à jour, bientôt à revérifier, périmé).

## 5. Audit du code réel (ce qui existe, lecture seule)

| Sujet | Constat |
|---|---|
| Modèle d'une fiche | Champs lus par `lireMots` (`outils/veilleLexique.js`) : `id`, `titre`, `titreDeTri`, `type`, `gabarit`, `univers`, `registres`, `variantesRecherche`, `corps`, `relations`, plus `voirAussiChiffres` conservé tel quel. **Un champ objet imbriqué est nouveau** : lecture, écriture ciblée (`remplacerChamps`) et contrôle d'aller-retour sont à étendre. Risque moyen, protégé par l'essai d'aller-retour sur les 408 fiches. |
| Rendu dans l'application | `modules/lexique/index.js` : à étendre pour le bloc. Mode sombre, mobile, recherche (le bloc n'entre pas dans la recherche, ou seulement ses libellés : à décider). Hors tests Node. |
| `scripts/checkLexique.js` | À étendre : forme du bloc, date valide, source obligatoire, catégories connues, règle « pas de chiffre dans le texte hors liste de transition ». Sa sortie actuelle (0 erreur, 0 avertissement) ne doit pas changer pour les fiches existantes tant que la liste de transition les couvre. |
| Outil de veille | Réutilisables : `ficCarte`, `ficLcs` (comparaison), `lxEnregistrer` (enregistrement avec contrôles et retour en arrière), `evolution_lexique.txt` (avant et après), journal, vue « Historique », patron de revérification de « Comprendre le cadre » (`veilleFiche.js`, prompts `[CONTROLE]`). À créer : vue « À revérifier », prompt de vérification des chiffres du Lexique, lecture de la réponse, case « source ouverte ». |
| Règle des 6 mois | S'appuie sur l'horloge de l'appareil de la personne : un appareil mal réglé peut afficher ou masquer un bloc à tort. Conséquence limitée (au pire un détail masqué ou affiché trop longtemps). Une valeur de garde (« jamais plus de 6 mois et 15 jours même si l'horloge recule ») est possible. |
| Recherche (accueil et Lexique) | Une fiche reste trouvable par son titre et ses variantes. Décider si les libellés du bloc sont indexés. |

## 6. Décisions à prendre, UNE À LA FOIS (recommandation, bénéfices et risques de chaque option)

**Décision 1 : où vit le chiffre à jour ?** **TRANCHÉE le 20 octobre 2026 par Denis : option A (« je préfère donner plus d'informations à jour plutôt qu'une fiche universelle »).**
- **A. Dans un bloc à part de la fiche du Lexique (Recommandé, c'est la vision de Denis)** : bénéfice : une fiche donne tout au même endroit, détails précis, disparition automatique quand c'est périmé. Risque : on touche le modèle de données, le module Lexique du public et la doctrine ; chantier de niveau haut.
- **B. Retirer les chiffres du Lexique et renvoyer vers une fiche datée de « Comprendre le cadre » ou « Comprendre les chiffres »** : bénéfice : ces modules ont déjà la revérification, aucun changement du modèle du Lexique. Risque : c'est exactement le « nivellement » que Denis refuse (le Lexique n'apporte plus le détail) ; double lecture pour la personne.
- **C. Garder les chiffres dans le texte et revérifier à la main tous les 6 mois** : bénéfice : rien à coder. Risque : un chiffre périmé reste affiché tant que personne n'a revu la fiche ; aucune protection de la personne.

**Décision 2 : montrer « Vérifié le [date] » à la personne ?** **TRANCHÉE le 20 octobre 2026 par Denis : oui.** Recommandé : oui (rassure, honnête, jour/mois/année). Risque : une date ancienne peut inquiéter, c'est justement le rôle du seuil de 6 mois. Alternative : ne pas l'afficher (plus simple, moins transparent).

**Décision 9 (nouvelle, issue de la maquette) : les faits qui ne changent pas.** Un fait passé (« fin du dispositif le 31 décembre 2024 », « décret du 26 février 2026 ») ne se périme pas. **Recommandé :** chaque ligne du bloc a une case « peut changer » ; un bloc dont aucune ligne ne peut changer n'est jamais masqué et n'est pas à revérifier (essai : « Emploi franc » dans la maquette). Bénéfice : moins de revérifications inutiles. Risque : une case mal décochée laisse vivre un chiffre qui change.

**Décision 3 : le seuil de 6 mois.** (Défaut retenu en attendant la maquette : constante unique.) Recommandé : une constante unique dans le code de l'application, réglable plus tard sans toucher aux fiches. Alternative : seuil par fiche (plus fin, plus lourd à tenir : à éviter au départ).

**Décision 4 : le message général quand le bloc est périmé.** (Défaut retenu : texte unique + lien de la source ; le texte se valide dans la maquette.) Recommandé : un seul texte pour toutes les fiches + le lien de la source officielle de la fiche (la source est obligatoire dans le bloc). Texte à rédiger et à valider avec Denis dans la maquette (ton simple, rassurant, sans diagnostic).

**Décision 5 : les fiches « tout est dans le chiffre »** **TRANCHÉE le 20 octobre 2026 par Denis : recommandation retenue (les garder dans le Lexique avec le bloc, année retirée du titre).** (`cpf-plafonds-2026`, `credit-conso-nouvelles-regles-2026`). Recommandé : les garder dans le Lexique avec le mécanisme (cohérent avec la vision de Denis) et retirer l'année du titre. Alternative : les déplacer vers « Comprendre les chiffres », déjà daté (moins de travail, mais sort du Lexique).

**Décision 6 : migration des 64 fiches.** **TRANCHÉE le 20 octobre 2026 par Denis : recommandation retenue (lots de 10, propositions de Claude, validation une à une).** Recommandé : par lots de 10, par famille, avec la liste de transition qui rétrécit à chaque lot ; Claude prépare la proposition (le chiffre, sa catégorie, la ligne du bloc, une reformulation du texte de fond), Denis relit et tranche une fiche à la fois, jamais d'écriture automatique. Alternative : tout d'un coup (plus rapide, risque d'erreurs non relues).

**Décision 7 : qui fait la revérification tous les 6 mois ?** (Défaut retenu : Claude prépare, Denis ouvre la source et valide.) Recommandé : Claude prépare et vérifie les sources avec l'outil, Denis ouvre la source et valide (case « source ouverte » obligatoire, comme pour les fiches du cadre). Un prompt pour un assistant en ligne reste possible mais ne remplace jamais la validation de Denis.

**Décision 8 : le rappel.** (Défaut retenu : ligne dans la liste du trimestre.) Recommandé : une ligne « Lexique : chiffres à revérifier » dans la liste du trimestre de l'outil, avec le nombre de fiches périmées ou bientôt périmées. Alternative : rien (risque réel d'oubli, donc de masquage progressif de tout le détail).

## 7. Carte de faisabilité (étape 2 de la méthode) et verdict

| Élément | Existe / à créer | Risque | Verdict |
|---|---|---|---|
| Détecteur typé de chiffres (`reperesChiffres`) mesuré sur les 408 fiches | Remplace `extraitChiffre` ; script de mesure | Faible à moyen (faux positifs) | **GO** |
| Contrôle dans `checkLexique` et dans les essais, avec liste de transition | Extension | Faible | **GO** |
| Champ `detailsAJour` : lecture, écriture ciblée, aller-retour sur 408 fiches | Extension de `veilleLexique.js` | **Moyen** (champ objet imbriqué) | **GO AVEC RÉSERVES** |
| Rendu dans l'application avec la règle des 6 mois, mode sombre, mobile | Extension de `modules/lexique/index.js` | **Moyen à élevé** (public, hors tests Node, horloge) | **GO AVEC RÉSERVES** (essai navigateur avec horloge simulée) |
| Vue « À revérifier », prompt de vérification, lecture de la réponse, case « source ouverte » | Patron des fiches du cadre | Moyen | **GO** |
| Migration des 64 fiches | Travail éditorial par lots | Moyen (relecture de Denis) | **GO AVEC RÉSERVES** |
| Mise à jour de la doctrine (principe 1) | Texte | Faible | **GO**, après décision 1 |

**Verdict global : GO AVEC RÉSERVES. NON APTE AU MODE NUIT** : les décisions 1 à 8 sont ouvertes et la maquette des deux écrans (personne, outil) n'est pas faite. Rien de bloquant côté code ; les réserves sont le modèle de données (objet imbriqué), le rendu public et la charge éditoriale (64 fiches, puis environ 40 fiches revérifiées tous les 6 mois).

## 7 bis. AUDIT FINAL AVANT CODE (20 octobre 2026) : maquette contre code réel

**Ce qui a été relu pour cet audit** : `modules/lexique/index.js` (rendu d'une fiche, recherche, exports de test), `data/baseConnaissancesERIP.js` (recherche de l'accueil), `js/app.js` (carte « Dans le Lexique »), `modules/ats/index.js`, `outils/veilleLexique.js`, `outils/veilleMots.js`, `scripts/checkLexique.js`, `tests/lexiqueLogique.test.js`, `docs/DOCTRINE_LEXIQUE.md`, `docs/CONSTITUTION_ERIP.md` (aucune contradiction : elle ne parle pas de chiffres).

**Constats du code réel**
- **Les fiches sont lues telles quelles** (objets JavaScript bruts, aucune liste de champs autorisés) : un champ facultatif `detailsAJour` traverse l'application sans rien casser. Les fiches sans bloc ne changent pas d'un octet.
- **La recherche ne lit pas le texte** : la barre du Lexique et celle de l'accueil cherchent seulement dans le titre et les mots de recherche. Le bloc n'est donc jamais indexé, sans rien à faire.
- **Trois autres endroits lisent `corps`** : la carte « Dans le Lexique » de l'accueil (extrait de 220 caractères, `carteLexiqueHTML`, `js/app.js`), la FAQ du module ATS (fiche `ats`, qui ne contient pas de chiffre) et la page de la fiche. Après migration, les deux premiers montrent le texte de fond (sans chiffre), ce qui est voulu : la fiche complète montre le bloc.
- **« Garder comme Repère »** retrouve la fiche par son identifiant (`lexiqueFicheParId`) : aucune copie du texte, donc aucun chiffre périmé gardé ailleurs.
- **Le dossier `A_envoyer_sur_GitHub/`** contient des copies de fichiers mais il est ignoré par Git : hors périmètre, à ne pas modifier.
- **Testable sans navigateur** : `modules/lexique/index.js` exporte déjà ses fonctions pures pour les essais (`tests/lexiqueLogique.test.js`). La règle des 6 mois s'écrit donc comme **fonction pure** (`_lexiqueEtatDetails(bloc, aujourdhui, seuilEnMois)`), exportée et testée avec des dates simulées ; seul l'affichage demande l'essai navigateur.
- **Le lecteur de l'outil** (`veilleLexique.js`) lit un fichier JavaScript comme du texte, jamais exécuté. Un champ objet imbriqué demande un lecteur d'objet restreint (chaînes, booléens, tableaux, objets), jamais `eval`, et un écrivain au même format que le fichier. `scripts/checkLexique.js` charge le fichier pour de vrai (`new Function`) : il voit directement l'objet et peut le contrôler.
- **Le détecteur** vit en Node (`scripts/reperesChiffres.js`, partagé par `checkLexique`, l'outil et les essais) : l'écran de l'outil l'appelle par une route du serveur, comme il appelle déjà `verifierMot`. **Aucune copie** dans `outils/veille.html` (la maquette en a une seulement parce qu'elle est un fichier isolé).

**Inventaire de l'existant : GARDÉ / DÉPLACÉ / FUSIONNÉ / ENRICHI**

| Existant | Devient | Étiquette |
|---|---|---|
| `corps` des fiches (texte de fond) | Sans chiffre qui vieillit ; chiffre déplacé dans le bloc | ENRICHI |
| Chiffres noyés dans le texte (67 fiches repérées) | Lignes du bloc `detailsAJour` | DÉPLACÉ |
| Avertissement « chiffre ou date » de l'outil (`extraitChiffre`) | Détecteur typé par catégorie, proposition de placer dans le bloc, refus à la publication d'un mot neuf | ENRICHI |
| Filtre « avec un chiffre ou une date » et résumé « À regarder » | Filtres par catégorie et par état du bloc | ENRICHI |
| Enregistrement avec contrôles, retour en arrière, évolution des mots, avant et après | Réutilisés pour la revérification | GARDÉ |
| Boutons de la fiche (favori, « Garder comme Repère », renvois, ateliers, bouton vers Comprendre les chiffres) | Inchangés | GARDÉ |
| Recherche (titre, mots de recherche) | Inchangée | GARDÉ |
| Décision « pas de date de vérification pour le Lexique » | Levée pour les fiches qui ont un bloc | ENRICHI (validé par Denis) |
| **Rien n'est RETIRÉ.** | | |

**Verdict élément par élément de la maquette**

| Élément de la maquette | Verdict |
|---|---|
| 1. Fiche vue par la personne : bloc, message général, « Vérifié le », sans bloc, mode sombre, téléphone | **Faisable tel quel** ; lien de la source avec le même avertissement « vous quittez l'application » que les autres liens externes ; couleurs du bloc avec valeur sombre ; libellé et valeur l'un sous l'autre (déjà fait dans la maquette) |
| 1. Règle des 6 mois, état « bientôt » | **Faisable avec un ajustement** : l'état « bientôt » n'existe que dans l'outil ; la personne voit « à jour » ou le message général. Valeur de garde si l'horloge de l'appareil est antérieure à la date de vérification (bloc affiché, jamais masqué à tort) |
| 2. Détecteur et liste filtrable | **Faisable tel quel** (Node, route du serveur) ; mesure de faux positifs à la première case de codage |
| 3. Écrire un mot : repérage en direct, « placer dans le bloc », contrôles | **Faisable tel quel** ; l'outil ne réécrit pas la phrase du texte de fond à la place de Denis (dit à l'écran) |
| 4. Revérifier : liste par ancienneté, valeurs, case « source ouverte », annulation | **Faisable avec un ajustement** : l'enregistrement passe par le circuit existant (`lexique-champs`) étendu au champ objet ; la date de vérification n'est écrite que si la case est cochée |
| 4. Prompt de vérification (copie) | **Faisable tel quel** ; la lecture de la réponse est reportée (hors maquette, on s'en passe au début) |
| 5. Migration par lots de 10, liste de transition, « défaire » | **Faisable avec un ajustement** : la liste de transition est un petit fichier de l'outil lu par `checkLexique` ; une fiche migrée sort de la liste dans le même enregistrement |
| 6. Réglages (6 mois, message général, « Vérifié le ») | **Faisable avec un ajustement** : le seuil et le message sont dans l'application (une constante et un texte) ; l'écran de l'outil ne fait que les montrer, la modification se fait dans le code et se reteste |
| Décision 9 : case « peut changer » par ligne | **Faisable tel quel** (booléen de la ligne) |
| Rappel dans la liste du trimestre | **Faisable tel quel** |

**Risques nommés avant de coder**
1. **Champ objet imbriqué** (lecture et écriture ciblées) : protégé par l'essai d'aller-retour octet pour octet sur les 408 fiches, étendu aux fiches avec bloc.
2. **Affichage public** : protégé par la fonction pure testée en Node (dates simulées, horloge antérieure, bloc sans date, bloc sans source) et par un essai navigateur (clair, sombre, 375 px).
3. **Migration** : 67 fiches à relire une à une par Denis ; le détecteur peut se tromper (faux positifs) : liste d'exceptions courte, écrite, relue.
4. **Sécurité de l'affichage** : les valeurs du bloc sont affichées échappées (jamais du HTML brut), la source n'est un lien que si elle commence par `https://`.

**Verdict final : GO. Plus aucune décision ouverte ; APTE AU MODE NUIT pour M1 à M6** (le détecteur, le modèle de données, la règle d'affichage, les écrans de l'outil sont du code selon le plan validé). **M7 (migration) n'est PAS apte au mode nuit** : elle demande la relecture de Denis, fiche par fiche.

## 8. Plan en cases (PROPOSÉ, rien n'est coché)

**Haut niveau (conception, séance à effort haut)**
- [x] **H1. `[effort : haut]`** (**FAITE le 20 octobre 2026** : décisions 1, 2, 5, 6 tranchées par Denis ; 3, 4, 7, 8 prennent le défaut recommandé et se revoient dans la maquette ; seconde « chose » précisée) Denis tranche les décisions 1 à 8 et donne la seconde « chose » annoncée.
- [x] **H2. `[effort : haut]`** (**AUDIT FINAL FAIT le 20 octobre 2026 : voir la section 7 bis ; maquette et plan validés par Denis le 20 octobre 2026.** Maquette faite le 20 octobre 2026 et vérifiée au navigateur ; reste la validation de Denis, puis l'audit final avant code.** Constat de la maquette : le détecteur typé trouve 67 fiches avec repères, contre 64 au simple repérage d'un chiffre, parce qu'il ajoute les durées écrites en lettres) Maquette cliquable : (a) la fiche vue par la personne (à jour, périmée, sans bloc, mode sombre, mobile), (b) l'écran « À revérifier » et la fiche en revérification dans l'outil, (c) le filtre de repérage par catégories ; texte du message général. Puis audit final avant code (inventaire GARDÉ / DÉPLACÉ / ENRICHI) et verdict élément par élément.
- [x] **H3. `[effort : haut]`** (**FAITE le 20 octobre 2026** : `docs/DOCTRINE_LEXIQUE.md`, paragraphe d'ouverture et principe 1 réécrits avec la décision datée ; `docs/BRIQUES_COMMUNES.md` : à compléter à la fin du codage avec les briques réellement créées) Doctrine : réécrire le principe 1 de `docs/DOCTRINE_LEXIQUE.md` avec la décision datée ; `docs/BRIQUES_COMMUNES.md` (pas de duplication : mécanisme de revérification partagé avec « Comprendre le cadre » où possible).

**Moyen niveau (codage, après validation de la maquette)**
- [x] **M1. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : `scripts/reperesChiffres.js` (source unique, six catégories, exceptions pour les noms à chiffre), mesuré sur les 408 fiches : 70 fiches avec repères contre 64 au simple repérage ; 11 fiches avec un chiffre mais aucun repère, toutes des noms ou numéros (115, 3919, bulletin n° 3, A1 à C2...), listées et verrouillées par un essai ; 17 fiches nouvelles trouvées grâce aux durées écrites en lettres (« six semaines », « un an ») et aux tranches d'âge, kilomètres, effectifs ; `veilleMots.js` et la liste de l'outil (`reperes` envoyé par le serveur) utilisent ce détecteur, plus aucune copie ; 14 essais de plus, 1763 verts) Détecteur typé `reperesChiffres` : mesure sur les 408 fiches (faux positifs listés), remplacement de `extraitChiffre`, essais.
- [x] **M2. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : champ facultatif `detailsAJour` = `{ verifieLe, source: { nom, url https }, lignes: [{ libelle, valeur, categorie, peutChanger }] }`, 8 lignes au plus ; lecteur d'objet restreint (jamais `eval`, clés dangereuses refusées) dans `outils/veilleLexique.js`, écriture ciblée (ajouter après le texte, remplacer, retirer) par `remplacerChamps` avec contrôle de relecture ; `verifierDetails` dans `scripts/checkLexique.js` (une seule fonction, appelée par l'outil et par la vérification du fichier) ; avant et après décrits en clair ; essai d'aller-retour octet pour octet sur une fiche sur quatre, chargement réel du fichier modifié comparé au lecteur de l'outil ; 7 essais, 1770 verts ; aucun bloc n'existe encore dans `data/lexique.js`. Hors M2, noté pour M5 : la création d'un mot neuf avec bloc passe par un mot puis une modification) Modèle de données : `detailsAJour` dans `lireMots`, `remplacerChamps`, `checkLexique` (forme, date, source, catégories) ; essai d'aller-retour octet pour octet ; liste de transition.
- [x] **M3. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : liste de transition `outils/lexique_transition_chiffres.txt` (70 fiches, triée, une par ligne, l'application ne la lit jamais) ; `scripts/checkLexique.js` refuse (1) un chiffre dans le texte d'une fiche absente de la liste, (2) une fiche listée qui n'a plus de chiffre, (3) un identifiant inconnu dans la liste ; le formulaire de l'outil applique la même règle en direct : erreur pour un mot neuf ou une fiche hors liste, avertissement pour une fiche encore listée ; 4 essais de plus sur le vrai fichier (dont : ajouter un chiffre à une fiche propre fait échouer la règle), 1775 verts) Contrôle « pas de chiffre dans le texte hors liste de transition » dans `checkLexique` et dans un essai automatique.
- [x] **M4. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : `modules/lexique/index.js` : `_lexiqueEtatDetails` (fonction pure : absent, stable, à jour, message ; seuil `LEXIQUE_SEUIL_MOIS_DETAILS` = 6 ; horloge en retard : jamais masqué à tort ; bloc mal formé : rien), `_lexiqueRenduDetails` (tout échappé, lien de la source seulement en https, « vous quittez l'application »), appelé sous le texte de la fiche ; `modules/lexique/lexique.css` (jetons de thème : mode sombre automatique) ; 3 essais Node avec dates simulées ; essai navigateur sur la vraie page avec des blocs injectés (à jour, message, faits stables, sans bloc) : clair, sombre, 375 px, aucune erreur console ; aucun bloc n'existe encore dans `data/lexique.js` : rien ne change pour la personne tant qu'une fiche n'est pas migrée ; 1778 verts) Application : rendu du bloc (à jour, périmé, absent), message général, constante des 6 mois, mode sombre, mobile, recherche ; essai navigateur avec horloge simulée.
- [x] **M5. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : dans « Le Lexique » de l'outil : bloc « Les chiffres à jour » dans le formulaire d'un mot (lignes libellé / valeur / catégorie / « peut changer », source, case « j'ai ouvert la source » + « Marquer comme vérifié le … » : la date ne change jamais toute seule, copie du prompt de vérification, retrait du bloc), panneau « placer dans le bloc » alimenté par le détecteur (positions données par le serveur), avant et après du bloc, un mot neuf peut naître avec son bloc, état du bloc (à jour, bientôt, périmé, jamais vérifié, faits qui ne changent pas) calculé côté outil avec le seuil LU dans le module de l'application et un essai de parité jour par jour avec la règle de l'application, filtres par catégorie et par état, résumé « chiffres à revérifier », pastille d'état dans la liste, carte « Revérifier les chiffres des fiches » (rythme « Tous les 6 mois ») dans le menu Lexique et badge de l'accueil de l'outil (les panneaux de la liste du trimestre n'existent plus : le rappel est là) ; migration d'une fiche : elle sort de la liste de transition dans le MÊME enregistrement. Essayé au navigateur sur une copie jetable du dépôt : parcours complet (placer les chiffres, libeller, source, vérifier, voir les changements, enregistrer avec les vraies vérifications), mode sombre, aucune erreur console. Écart avec la maquette : le rappel est dans le menu Lexique et le badge, pas dans la liste du trimestre (supprimée de la page le 26/09/2026). 1806 essais verts) Outil : champ « Les chiffres à jour » dans le formulaire d'un mot, filtres par catégories et par état du bloc, vue « À revérifier », rappel dans la liste du trimestre.
- [x] **M6. `[effort : moyen]`** (**FAIT le 20 octobre 2026** : dans la liste des mots, filtre « chiffres à revérifier » : bouton « Préparer la vérification de ces fiches » (huit fiches au plus par lot, les plus en retard d'abord), prompt construit sur la structure du complément qui marche (recherche web, sites officiels seulement, règle par cas confirmé / corrigé / non vérifiable, forums et blogs interdits, PARTIE 2, aucun commentaire, marqueurs `[LEXIQUE-CHIFFRES]`), copie et ouverture de Perplexity ou ChatGPT, zone « Coller ici et lire » conforme à la convention des autres zones ; la réponse est lue contre les vrais blocs (fiche par identifiant ou titre, libellé exact, tableau markdown toléré, adresse https seulement, tiret long refusé, « corrigé » sans changement = confirmé) et montrée en propositions ; « Ouvrir la fiche avec les valeurs proposées » met les valeurs dans le bloc SANS rien enregistrer : la date ne change que par la case « j'ai ouvert la source » puis « Marquer comme vérifié », puis l'enregistrement habituel (contrôles, annulation, journal, évolution). Routes `/api/lexique/verification-prompt` et `/api/lexique/verification-lire`, 4 essais, parcours essayé au navigateur sur une copie jetable, aucune erreur console, 1810 verts) Outil : prompt de vérification par lot, lecture de la réponse, avant et après, case « j'ai ouvert la source », enregistrement avec contrôles, annulation, journal et évolution.
- [ ] **M7. `[effort : moyen]`** (**EN COURS, lot 1 PRÉPARÉ le 21 octobre 2026 : 10 propositions dans `outils/sas/migration_chiffres.sas.txt` (cpf, cpf-plafonds-2026, bprea, diplomes-de-francais, aide-carburant-grands-rouleurs, credit-conso-nouvelles-regles-2026, permis-a-1-euro-par-jour, aide-a-la-mobilite, aides-garde-enfants, surendettement), validées par essai (texte de fond sans chiffre, blocs conformes, application de tout le lot : le Lexique passe la règle, la liste de transition rétrécit) ; bouton « Proposition de migration (lot N) » dans la liste des mots : la proposition est mise à l'écran sans rien enregistrer, Denis relit, corrige, « Voir les changements », enregistre (essayé au navigateur sur une copie : enregistrement complet avec les vraies vérifications, la fiche sort de la liste de transition). **Lot 2 PRÉPARÉ le 21 octobre 2026 : 10 fiches de la famille « dispositifs »** (mobilite-internationale, dnja, fondation-2eme-chance, csp, service-civique, suspension-reforme-retraites-2026 avec titre sans années, entretien-information-retraite, contrat-d-engagement, fonds-d-aide-aux-jeunes, liberation-sous-contrainte), mêmes contrôles ; adresse de la Fondation de la 2ème Chance trouvée par recherche web (deuxiemechance.org), à confirmer à la première vérification. **Lot 3 PRÉPARÉ le 21 octobre 2026 : 10 fiches (droit du travail et travail de nuit)** : abandon-de-poste, conge-maternite-paternite, saisie-sur-salaire, obligation-de-formation (titre sans l'âge), cumul-emploi-retraite, indemnite-legale-de-licenciement, homologation-rupture-conventionnelle, delegue-syndical, prescription-delai, travail-de-nuit. **Lot 4 PRÉPARÉ le 21 octobre 2026 : 10 fiches (structures et organismes, et l'index de l'égalité professionnelle)** : francetravail-missionlocale-capemploi, erip, conseil-de-prud-hommes, foyer-jeunes-travailleurs, guichet-unique-entreprises, ecole-2e-chance, epide, ecole-de-production, psad, index-egalite-professionnelle. **Lot 5 PRÉPARÉ le 21 octobre 2026 : 9 fiches (emploi et recrutement, arrêt de travail, proche aidant, RSA)** : frr, emploi-franc, inscription-automatique-france-travail-2025 (titre sans l'année), demandeur-emploi-longue-duree, neet, taux-d-emploi, arret-de-travail-indemnites-journalieres, proche-aidant, rsa. **Le détecteur a été affiné au passage** : « un jour » et « un trimestre » en tournure (« relancé un jour », « d'un trimestre à l'autre ») ne sont plus des durées ; la fiche correction-variations-saisonnieres n'avait que ce faux repère : elle sort d'elle-même de la liste de transition (69 fiches) sans migration. Les propositions peuvent maintenant être SANS bloc quand une fiche n'a plus aucun vrai chiffre. **Lot 6 PRÉPARÉ le 21 octobre 2026 : 10 fiches (démarches administratives et entrepreneuriat)** : radiation, primo-arrivant, attestation-de-demande-d-asile, examen-civique, commandement-de-payer, acre, creations-entreprises-micro-entrepreneurs et radiation-d-office-entreprise (ces deux-là SANS bloc : reformulées, elles n'avaient que des tournures), defaillance-entreprise, cape. **Lot 7 PRÉPARÉ le 21 octobre 2026 : les 10 dernières fiches** (accident-travail-maladie-professionnelle, clause-sociale, complementaire-sante-collective, contrat-emploi-penitentiaire, contrat-valorisation-experience, desert-medical, prime-activite, primes (sans bloc), visite-d-information-et-de-prevention, visite-de-reprise). **COUVERTURE COMPLÈTE : les 69 fiches de la liste de transition ont leur proposition** (7 lots, dont 3 sans bloc), un essai le garantit. RESTE : la relecture et la validation de Denis, fiche par fiche (aucune fiche n'est encore migrée), puis la première vérification réelle des chiffres de chaque fiche migrée (B2) ; puis la première vérification réelle des chiffres (B2). Les fiches migrées s'affichent avec le message général jusqu'à cette vérification.**) Migration des 64 fiches par lots de 10 (propositions préparées par Claude, validées une à une par Denis), la liste de transition rétrécit à chaque lot jusqu'à zéro.

**Bas niveau**
- [x] **B1. `[effort : bas]`** (**FAIT le 21 octobre 2026** : `docs/VEILLE_PROMPTS.md` § 5quater.2, `docs/BRIQUES_COMMUNES.md` B.41 et B.42, `docs/TACHES_VALIDEES.md`, `docs/ETAT_DES_CHANTIERS.md`, doctrine déjà réécrite en H3) Documents : `docs/VEILLE_PROMPTS.md`, `docs/ETAT_DES_CHANTIERS.md`, `docs/TACHES_VALIDEES.md`, `docs/BRIQUES_COMMUNES.md`, aide de l'outil.
- [ ] **B2. `[effort : bas]`** Par Denis : première revérification réelle des chiffres d'un lot, puis la suivante 6 mois plus tard.

Ordre conseillé : H1, H2, H3, M1, M2, M3, M4, M5, M6, M7 (lots), B1, B2. Un commit par case, `npm test` et `node scripts/checkLexique.js` à chaque fois, jamais de `push`.

## 9. Règles à respecter à chaque case (rappel)

Français impeccable, accents partout, toute date affichée à l'écran en jour/mois/année (leçon 9.54), aucun tiret cadratin ni demi-cadratin, jamais le mot « IA » (dire « un assistant en ligne »), aucune icône à visage, mode sombre, ton simple et rassurant, jamais de diagnostic sur la personne, aucun bouton de modification dans l'application, `js/app.js` et `modules/*/index.js` non testés par Node donc essai navigateur obligatoire, choix présentés avec recommandation et bénéfices et risques de chaque option, jamais de `push`.

## 10. Ce qui a été consulté pour cette préparation (20 octobre 2026)

`CLAUDE.md`, `docs/TRAVAILLER_AVEC_DENIS.md`, `docs/CHANTIER_MODERNISATION_LEXIQUE_VEILLE_2026-10-20.md`, `docs/DOCTRINE_LEXIQUE.md` (principes), `outils/veilleMots.js` (`extraitChiffre`), `outils/veilleLexique.js`, `modules/lexique/index.js` (rendu d'une fiche), `modules/comprendre-le-cadre/index.js` (`verifie_le`), `data/lexique.js` (mesures des 64 fiches). Mesures faites par des scripts de lecture seule hors dépôt.

---

## Règle commune de recoupement des chiffres (décision Denis, 01/12/2026)

Objectif : que toutes les fiches du Lexique reçoivent le même niveau de preuve avant que leurs chiffres soient datés, sans que Denis rouvre chaque fiche. Une fiche n'entre dans `outils/lexique_chiffres_recoupees.txt` (celle que l'outil propose de cocher d'un coup) que si **toutes ses lignes** remplissent la règle.

**Le standard, pour chaque ligne du bloc « Les chiffres à jour » :**
1. La valeur exacte est lue sur **une page officielle précise** (service-public, Légifrance, Urssaf, France Travail, CAF, Ameli, Banque de France, ministère, texte du décret...), jamais sur un site d'information ou un forum.
2. La lecture vient d'**une de ces trois origines** : un assistant en ligne qui cite la phrase de la page ; Claude qui lit la page ; Denis qui colle le texte de la page (cas des sites qui bloquent les robots : Urssaf, Légifrance, ministère du Travail, captcha).
3. La source du bloc est la **page précise** qui contient la valeur, pas le nom du site.
4. Les deux assistants (ChatGPT, Perplexity) sont demandés pour recouper. Si l'un échoue et que l'autre cite la page, la ligne passe. Si les deux échouent, ou s'ils se contredisent, Claude cherche et lit lui-même ; sinon Denis colle la page.

**Une ligne qui ne passe pas la règle** ne reste jamais telle quelle : elle est (a) corrigée sur la valeur lue, (b) reformulée pour ne dire que ce que la page dit vraiment, ou (c) retirée du bloc. Une fiche avec une ligne « non vérifiable » n'est jamais inscrite dans la liste des fiches recoupées.

**Pièges déjà rencontrés (à ne pas reproduire) :**
- Un assistant « corrige » à tort : il confond une durée de contrat avec une durée de séjour, ou une limite extrême avec la règle par défaut (travail de nuit 21 h à 7 h au lieu de 21 h à 6 h). Toujours relire la correction proposée avant de l'appliquer.
- Une ancienne page officielle donne encore une valeur périmée (délai de l'aide à la garde : un mois, alors que la page actuelle dit trois mois).
- Un chiffre au futur dans le texte alors que la date est passée (les règles du crédit à la consommation sont en vigueur depuis le 20 novembre 2026).
- Une mention « jamais écrite » sur la page : on reformule sur ce que la page affirme (« seules ces trois catégories sont plafonnées » plutôt que « aucun plafond »).

**Lots faits au 01/12/2026 :** lots 1 à 8 (61 fiches recoupées selon cette règle, plus « primo-arrivant » dont la ligne « moins de cinq ans » a été retirée : aucune page officielle actuelle ne la donne, le critère officiel est la première admission au séjour). Plus aucune fiche à passer en lot : le recoupement des 62 fiches migrées est terminé. Reste à Denis de cocher les fiches recoupées et de dater leurs chiffres dans l'outil de veille.
