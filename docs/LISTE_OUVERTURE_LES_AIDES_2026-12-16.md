# Les aides : liste de contrôle avant l'ouverture au public

**Chantier clos par Denis le 16/12/2026 (consigne 973).** La liste ci-dessous reste comme trace ; et la version complète est **en ligne** depuis le 16/12/2026 (envoi `fda0bbaa`).

Préparée le 16/12/2026 à la demande de Denis. État du dépôt : dernier commit `c7f59d6e`, rien n'est poussé. Cette liste vient des notes du chantier (`docs/CHANTIER_GUIDE_DES_AIDES_2026-12-14.md`) ; chaque point marqué « à vérifier » n'a pas été revérifié le 16/12/2026.

## A. Ce que vous faites (Denis)

1. **Écouter le film** une fois tourné (textes validés le 16/12/2026, consignes 957 à 961).
2. **Relire les guichets de chaque aide** (`AIDES_GUICHETS` dans `data/aides.js`) : pour chaque fiche, les structures proposées dans « Où faire la demande » sont-elles les bonnes ? Rien n'indique que cette relecture soit faite.
3. **Relire tout dans le navigateur** : accès depuis l'accueil (carte « Se tenir informé », tuile « Les aides »), département, recherche, thèmes, filtre, « Pour affiner », une fiche, « Décrire ma situation », ordinateur, téléphone, mode sombre.
4. ~~Consigne 935~~ : **sans objet**. Denis a précisé le 16/12/2026 que « Mes repères » et « Comparer mes pistes » n'existent pas dans ce module : il les citait pour qu'ils n'apparaissent pas sur la page de présentation, et ils n'y apparaissent pas (vérifié le 15/12/2026).

## B. Ce que je fais (Claude)

1. Tourner le film, le brancher, relancer `npm test` et `node scripts/checkLexique.js`, commiter.
2. Lexique : **ZFRR existe déjà** (entrée `frr`, vérifiée le 02/12/2026) ; il ne manque que **BER**. Texte à valider dans `docs/LEXIQUE_BER_A_VALIDER_2026-12-16.md`.
3. Chercher si des fiches disent encore « Cette page ne calcule pas vos droits » en deux phrases séparées (une recherche du 16/12/2026 ne trouve plus cette expression : à confirmer pendant la relecture).
4. Au moment de l'ouverture : revoir la ligne `data/nouveautes.js` (elle est datée du 14/12/2026), la ligne de `docs/JOURNAL_DES_CHANGEMENTS.md`, puis vérifier à nouveau l'accès depuis l'accueil.

## C. Ce qui est déjà en ligne, et ce qui ne l'est pas (corrigé le 16/12/2026)

Une première version de « Les aides » est **déjà sur le site public** (envoi du 15/12/2026) : la tuile de l'accueil, la page et la ligne Nouveautés du 14/12. Vérifié le 16/12/2026 en comparant les fichiers servis avec le dernier envoi. La première rédaction de cette section, qui disait le module pas encore ouvert, était fausse.

Ne sont **pas** en ligne : le film, « Décrire ma situation », l'ouverture rapide des fiches, la fiche « Aide alimentaire » adoucie et les autres changements faits depuis cet envoi.

Un nouvel envoi emporte tout ce qui est enregistré sur `master`, y compris le travail des autres sessions : le faire quand elles ont fini et enregistré, avec les essais verts sur une copie propre. Il se fait sur votre demande.

## D. Limites connues : ce que je recommande

| Limite | Recommandation | Pourquoi | Risque |
|---|---|---|---|
| Taux de l'aide PEC 2026 (Nouvelle-Aquitaine) absent | **Laisser** (votre décision), et prévoir un recontrôle quand l'arrêté préfectoral 2026 paraît | Le PDF de la Dreets ne contient que 2025 ; deux recherches n'ont rien trouvé de 2026 ; recopier un taux 2025 comme actuel serait faux | Faible : la fiche ne donne pas de taux, elle ne trompe pas |
| Conditions à « ou » (Visale, Loca-Pass, tarifs solidaires) | **Laisser**, à reprendre après l'ouverture si des retours le demandent | Ces aides restent visibles pour tout le monde : rien n'est caché à tort, et leur « Pour qui ? » explique les cas. Les resserrer demande de modifier l'algorithme du filtre | Faible en laissant ; moyen si on modifie le filtre (risque de cacher une aide à tort) |
| RSA (18 ans et plus) et alternance (moins de 30 ans) non reliés à l'âge choisi | **Laisser**, en vérifiant que l'âge est écrit dans « Pour qui ? » | Relier l'âge cache des aides à certaines personnes, or il y a des exceptions (RSA : conditions particulières avant 25 ans ; alternance : exceptions au-delà de 29 ans). Mieux vaut montrer une aide de trop que cacher une aide utile | Faible : une personne de moins de 18 ans peut voir le RSA, la fiche dit l'âge |
| Deux phrases « ne calcule pas vos droits » | **Corriger tout de suite** s'il en reste (consigne 950) | Retouche de texte, sans risque | Aucun |
| Entrée Lexique BER absente (ZFRR existe déjà) | **Faire si vous validez le texte** : utile mais secondaire | Les deux zones sont loin de la Dordogne et de la Haute-Vienne | Faible : texte sans chiffre ni date |
| Contrôle CSP du 29/12/2026 (prolongation au-delà du 31/12/2026) | **Garder la tâche programmée** ; ouvrir avant n'est pas un problème | La fiche dit qu'aucune prolongation n'est publiée à ce jour ; elle devient datée après le 31/12 | Faible si le contrôle est fait le 29/12 |

## E. Ordre conseillé

1. Film tourné et écouté (A1, B1).
2. Lexique BER, recherche de la phrase « ne calcule pas » (B2, B3), pendant que vous écoutez le film.
3. Votre relecture des guichets, puis votre relecture complète dans le navigateur (A2, A3), avec la réponse à la consigne 935 (A4).
4. Ouverture : mise en ligne par vos soins, après la ligne Nouveautés et la ligne du journal (B4).
5. Recontrôle du 29/12/2026 (CSP), puis recontrôle de l'aide PEC quand l'arrêté 2026 paraît.
