# Audit du code réel : le CV « Complet » (consigne 1020)

Date : 20/12/2026. Rien n'est codé. Maquette : `docs/MAQUETTE_CV_A4_DETAILLE_2026-12-20.html`.

## Ce que j'ai regardé et mesuré

- Le code : formats A4 (`a4-detaille`, `a4-essentiel`, `a4-integral`) dans `js/app.js`, `modules/cv-mise-en-page/`, `modules/cv-pdf-html/`, `modules/cv-composeur/`, `modules/cv-editor/`.
- Des essais réels en navigateur : un CV très chargé (7 expériences de 8 missions), format « A4 intégral » avec le niveau de détail « Complet », sur 8 modèles tirés au hasard (colonne, bandeau, grille, cadre, frise...), PDF produit puis lu page par page.

## Ce qui est simple (reprise de l'existant)

1. **Le nom et le choix.** Le format `a4-integral` existe déjà de bout en bout (réglages, PDF, Word, disquette, 43 endroits dans le code). On garde son identifiant interne, on change seulement le libellé : « Complet ». Aucune sauvegarde existante ne casse.
2. **Les compétences.** Le CV sait déjà afficher « Compétences professionnelles », « Compétences comportementales », logiciels, langues, certifications. « Mes compétences » est donc un regroupement de blocs existants, sans plafond en format intégral. Pas de nouvelle donnée à saisir.
3. **Un seul réglage pour tout montrer.** Aujourd'hui, le format intégral ne montre pas toutes les missions tant que le niveau de détail « Complet » n'est pas aussi choisi ailleurs. Le nouveau bouton « Complet » doit poser les deux d'un coup.
4. **Le panneau rapide.** En revenant au choix simple avec le format intégral, le CV est resserré sur une page (classe « serre ») : le panneau rapide ne tient pas la promesse. À corriger dans le même passage.

## Ce qui est risqué

1. **Les pages 2 et suivantes sont mal gérées par les modèles actuels** (constaté sur les 8 modèles essayés) :
   - la page 2 commence au bord de la feuille, sans aucune marge en haut (la page est réglée « marge 0 » pour la page 1) ;
   - sur les modèles à colonne colorée, la colonne s'arrête à la page 1 (fond absent ou tronqué en page 2) ;
   - page 1 laisse un vide en bas quand une expérience ne tient pas ; à l'aperçu, la ligne de fin de page peut passer au milieu d'une expérience alors que le PDF la repousse : l'aperçu et le PDF ne disent pas la même chose.
2. **Le rappel du nom en haut des pages suivantes** n'existe nulle part. Deux façons de le faire :
   - *laisser le navigateur couper* (marge des pages suivantes, interdiction de couper une expérience, élément répété sur chaque page) : moins de travail, mais l'aperçu et le PDF peuvent différer, et rien n'est encore prouvé sur les modèles à colonne ;
   - *découper nous-mêmes en feuilles* (comme pour le mini CV A5 « deux par feuille ») : l'aperçu montre de vraies feuilles, le PDF est identique, chaque page a son rappel ; c'est plus de travail mais plus sûr.
3. **« Une dizaine de modèles faits pour ce document »** : chaque modèle est une combinaison de réglages pensée pour une page. Les rendre sûrs en plusieurs pages demande un essai et une retouche modèle par modèle.
4. **Word.** Le Word A4 s'écrit déjà sur plusieurs pages, mais sans en-tête répété : le docx natif peut en poser un (page 1 différente), c'est faisable ; le fond de colonne sur plusieurs pages reste le point faible. Le PDF reste la référence.

## Ce qui bloque

Rien de bloquant. Une inconnue : le **regroupement des compétences par domaine de métier** (pour préparer un autre métier) n'existe pas dans le CV. Les trois familles actuelles suffisent pour la première version.

## À trancher avec Denis

- Quoi faire des anciens boutons « A4 essentiel » et « A4 intégral » de « Plus d'options » : les fusionner dans le nouveau choix (reco), ou les garder ?
- La méthode : navigateur d'abord (rapide à essayer) ou feuilles découpées par nous (plus sûr) ? Recommandation : essayer le navigateur sur deux modèles, une colonne et un sans colonne ; si la colonne ne tient pas, passer aux feuilles découpées.

## Résultat de l'essai du navigateur (même jour)

Essai sur 3 modèles (colonne blanche, bandeau sans colonne, colonne colorée), PDF produit par le navigateur, aucun code de l'application modifié : seulement trois règles ajoutées au HTML de l'aperçu.

- **Marge en haut des pages suivantes** (`@page` avec marge, `@page :first` sans marge) : fonctionne. La page 1 reste pleine page.
- **Aucune expérience coupée** (`break-inside: avoid` sur chaque expérience) : fonctionne, l'expérience passe entière à la page suivante.
- **Rappel du nom et du métier en haut, numéro de page en bas, absents de la page 1** (zones de marge `@top-left`, `@top-right`, `@bottom-right`) : fonctionne sur les deux modèles sans colonne colorée. Chrome et Edge récents seulement (Chromium 131 et après) ; ailleurs, le rappel manque mais rien ne casse. L'astuce de l'élément fixe, elle, ne marche pas (le contenu placé dans la marge n'est pas imprimé).
- **Modèle à colonne colorée** : le reste fonctionne, mais la page 2 montre la colonne colorée vide (un grand rectangle sombre sans texte) et le haut de page 2 laisse une bande blanche au-dessus. Ces modèles ne conviennent pas tels quels : pour le CV complet, soit on les évite, soit on les dessine autrement.

Conclusion : la méthode « navigateur » suffit pour les modèles sans colonne colorée. Les modèles à colonne colorée demandent une conception propre (ou les feuilles découpées). Première étape proposée : modèles sans colonne colorée seulement.
