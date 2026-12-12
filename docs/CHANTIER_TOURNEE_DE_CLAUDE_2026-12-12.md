# La tournée de Claude : toute la veille en une seule demande

Consigne 818 de Denis (12/12/2026). **État (12/12/2026) : plan validé et construit** (écran « La tournée de Claude », pastille, « Valider les N avec preuve », « Verser le tout »), essayé sur une copie du projet. **Reste** : la première vraie tournée sur les passages A et B, comparée avec Denis avant C à F. **Revu le 12/12/2026 (consigne 825)** : une seule tâche, un seul message, une ligne et un bilan court par tournée ; bouton fixe « La tournée » et carte en haut de l'accueil. L'écran à passages cochés du plan et de la maquette est abandonné. **Consigne 826** : liste de contrôle tenue par le script (un passage ne se ferme pas s'il manque un point), règles de qualité et « à ne jamais faire » dans `.claude/commands/tournee.md`, second message « mise en ligne » (`docs/tournee/H-mise-en-ligne.md`). **Consigne 829** : statuts par point (rien, proposé, pas dû, bloqué), `marquer` date les tâches de l'outil et les tâches programmées, `programmer` et `redater`, `tester-adresses`, reprise sur plusieurs jours. Maquette : `docs/MAQUETTE_TOURNEE_DE_CLAUDE_2026-12-12.html`.

## 1. Principe

- **Une seule méthode, dans un seul fichier** (`.claude/commands/tournee.md`, à écrire après validation). Deux façons de la lancer : le bouton de l'outil de veille copie un message court, ou Denis tape `/tournee` dans la conversation. Rien n'est recopié ailleurs.
- **Passages A à G, dans l'ordre.** Un passage ne fait que ce qui est **dû** (date ou rythme atteint). « Tout faire » force le reste.
- **Une chose n'est contrôlée qu'une fois.** Un journal de tournée liste chaque fiche, chiffre, adresse et structure déjà traités ; un passage suivant s'y réfère au lieu de recommencer.
- **Reprise possible.** Le journal est écrit au fur et à mesure (`outils/tournees/AAAA-MM-JJ/journal.md`) : une tournée coupée reprend à la ligne suivante.
- **Rien n'est publié seul.** La tournée dépose des propositions ; Denis valide ; la mise en ligne reste à sa demande.

## 2. Les passages

| Passage | Contenu | Quand |
|---|---|---|
| **Départ** | Date réelle, état du dépôt, ce qui est dû, réponses déjà collées en attente, informations écartées, mot de Denis | à chaque fois |
| **A. Les échéances** | Tâches programmées dues ou en retard ; dates fixes (inflation, Smic) ; fiches et montants qui expirent | à chaque fois |
| **B. Ce qui a paru** | Une **seule** collecte depuis le dernier passage : Journal officiel, actualités officielles, ministères, 10 groupes de domaines, sites bloqués. Puis un **seul** tri : mise à jour, fiche nouvelle, retrait, annonce pour Nouveautés, rien | à chaque fois |
| **C. Les fiches** | Rayons dus selon leur rythme : texte, dates, montants, sources, chiffres du Lexique et bloc « chiffres à jour », **en une seule ouverture par fiche** | selon rythme |
| **D. Les chiffres** | Trimestre : 5 chiffres et lecture du territoire, zones d'emploi, demandeurs, salaires. Année : portrait, Union européenne, profil des découpes, médecins, métiers qui recrutent, niveau de vie, pouvoir d'achat. Relecture des phrases qui commentent les chiffres | seulement ce qui a une parution nouvelle |
| **E. Les mots et le réseau** | Mots nouveaux ou changés ; ce qui circule chez les professionnels, confronté à l'officiel | chaque trimestre |
| **F. Structures, employeurs, adresses** | Test des adresses (chaque adresse une fois) ; pages d'offres et registres à revérifier ; prospection des structures ; propositions en attente dans les sas | chaque mois ; registres tous les 6 mois |
| **G. Bilan** | Compte rendu, message pour Perplexity, pages à ouvrir par Denis, propositions contrôlées, tâches marquées faites, dates de dernier passage | à chaque fois |

## 3. Recensement : chaque fonction de l'outil, un seul passage

| Fonction actuelle de l'outil | Passage | Doublon évité |
|---|---|---|
| Tâches programmées (33, dont 25 à venir) | A | un chiffre qui a sa tâche n'est pas recherché de nouveau en D |
| Vérifications à date fixe (inflation, Smic, métiers qui recrutent) | A | idem |
| La veille de la semaine | B | fondue dans la collecte unique |
| Ce qui a changé ce mois-ci (10 messages), balayage du trimestre | B | les 10 groupes de domaines servent de grille à la collecte unique |
| Complément manuel du balayage, « Les sites à ouvrir à la main » | B | une seule liste de sites bloqués |
| Lire le Journal officiel | B | |
| Coller un texte trouvé à la main | Départ puis B | |
| Faire vérifier un changement, retrouver le passage | B | |
| Contrôler un rayon, fiches non vérifiées, collecte et rédaction d'une fiche, ajouter, mettre à jour, retirer | C (et B pour les nouveautés) | contrôle des doublons obligatoire avant tout dépôt |
| Les chiffres à jour d'une fiche, revérifier les chiffres des fiches (6 mois) | C | même ouverture que le contrôle de la fiche |
| Les 5 chiffres clés, lecture du territoire, textes écrits à la main | D | |
| Portrait, Union européenne, profil des découpes, professions de santé | D | |
| Mots du Lexique, ajouter un mot précis | E | |
| À confronter (le non officiel, recoupé), « Ce qui circule dans le réseau » | E | un fait officiel trouvé ici renvoie à B, pas de seconde fiche |
| Un lien ne répond plus, adresses de l'application, registre des adresses vérifiées | F | une adresse testée une fois |
| Test des adresses des structures, employeurs, pages d'offres | F | |
| Qui fait quoi (structures, employeurs, intérim, offres, téléphones) et ses sas | F | |
| Prospection des structures | F | les écartés ne reviennent pas |
| Idées, informations écartées, déjà regardées, pas des doublons | Départ (lues) et G | |
| Fiches récentes, Nouveautés, journal des changements | G | |
| Dépôt, publication, envoi sur GitHub, base de l'outil | G (préparé), **lancé par Denis** | |

**Hors tournée** : l'outil de prospection privé (dossier `PROSPECTION`, ventes et carnet) n'est pas de la veille. À ajouter seulement si Denis le demande.

## 4. Recoupement

1. Claude lit la page officielle et note l'adresse et le passage.
2. Il demande à ChatGPT sans compte, sans aucun nom ni donnée personnelle.
3. **D'accord** : proposition « avec preuve ». **Pas d'accord** : Claude relit la source ; sans réponse nette, le point va dans le message pour Perplexity.
4. Site bloqué aux robots : adresse, ce qu'il faut y relever, fiche concernée. Jamais de contournement.
5. ChatGPT coupé ou refusé : noté tel quel ; la proposition reste « un seul avis ».

## 5. Dans l'outil

- **Un signe à part** sur tout ce qui vient d'une tournée : pastille « ⟳ Tournée du JJ/MM » (bordure en tirets). Ce que Denis fait à la main ne change pas d'aspect.
- **Trois piles dans le sas** : « Avec preuve » (un clic pour toutes), « À regarder » (une par une, comme aujourd'hui), « En attente d'une réponse » (Perplexity ou page à ouvrir).
- **Condition pour la pile « Avec preuve »** : page officielle réellement ouverte et passage recopié, pas de désaccord, contrôles de l'outil au vert, pas un doublon. La fiche est notée « vérifiée par la tournée » (et non par Denis) dans son historique.
- **Retour arrière** : un lot validé en un clic est un seul enregistrement, donc annulable en bloc.
- **Journal consultable** : pour chaque point, ce qui a été contrôlé, la page ouverte, l'avis de ChatGPT, le résultat. C'est lui qui permet à Denis de comparer avec son propre travail.

## 6. Limites (dites d'avance)

- Le bouton **ne lance rien tout seul** : il copie un message que Denis colle dans Claude.
- L'application de Claude peut demander des autorisations en route (site à autoriser) : la tournée s'arrête alors jusqu'au clic.
- Une grande tournée **consomme beaucoup de crédit** et peut dépasser une séance : d'où le journal et la reprise. Les passages A et B passent avant tout.
- Perplexity reste à Denis. Certains sites resteront fermés aux robots.
- Un numéro de téléphone ou l'existence d'un employeur ne se prouvent pas toujours en ligne : ils ne vont jamais dans la pile à un clic sans page officielle.
- Deux sources d'accord peuvent se tromper ensemble : la pile à un clic réduit le risque, elle ne le supprime pas.

## 7. Étapes après validation

1. [effort : moyen] La méthode `/tournee` et le journal de tournée.
2. [effort : haut] Dans l'outil : bouton, écran de la tournée, pastille.
3. [effort : haut] Dans le sas : les trois piles et la validation en un clic, avec ses tests et le retour arrière.
4. [effort : moyen] Première tournée sur les seuls passages A et B, comparée avec Denis avant d'ouvrir C à F.
