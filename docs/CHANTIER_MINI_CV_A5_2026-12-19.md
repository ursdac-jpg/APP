# Chantier : le mini CV (A5) à distribuer en forum (ouvert le 19/12/2026)

**État au 19/12/2026** : les 10 modèles sont codés (feu vert de Denis : « Oui, les 10 »). Reste : le raccourci A4 / A5 dans le panneau rapide (à proposer à Denis avant tout code), puis la ligne « Nouveautés ».
Maquette : `docs/MAQUETTE_MINI_CV_A5_2026-12-19.html` (20 feuilles en taille réelle ; à ouvrir par le serveur de développement, elle charge `cvPdfFormesDeco.js`).

**Ce qui est en place**
- `modules/cv-pdf-html/cvPdfModelesA5.js` : les 10 modèles (Bandeau, Colonne colorée, Rectangles arrondis, Épuré, Colonne à vague, Diagonales, Ovales, Frise, Pictogrammes, Cadre et barre), dans les deux sens. L'ancien rendu reste sous le nom « Classique ».
- Choix en image dans la carte « Format » du panneau complet ; réglages « Je recherche », habilitations, notes du recruteur, autres rubriques (une seule rubrique « Et aussi ») et bord du bandeau.
- Couleur : chaque modèle garde la sienne, sauf si la personne en a choisi une.
- Page trop pleine : le texte se resserre seul (jamais sous 8,5 points) ; Épuré et Ovales debout passent d'abord la photo à côté du texte.
- Word : 40 cas (10 modèles, 2 sens, avec et sans photo) ouverts dans Word, une page chacun. Les formes décoratives de l'application ne sont pas reproduites en Word. Deux corrections dans `wordExtracteur.js` (case haute sur deux rangées ; photo à côté d'un bloc de texte), sans changement sur les 39 modèles A4 du banc.

## Demande de Denis

Moitié d'un A4 ; 5 à 6 rubriques importantes mises en évidence ; clair et lisible ; portrait et paysage au choix ; modèles inspirés du CV A4 ; avec ou sans photo, priorité au sans photo ; s'inspirer de modèles trouvés en ligne sans les copier. Le PDF est la référence.

## Audit du code réel

**Existe**
- Rendu : `modules/cv-pdf-html/cvPdfTemplateA5.js` (une disposition debout, une couchée, même contenu).
- Contenu : `composeurComposerA5Portrait` et `CAPACITES_A5_PORTRAIT_CV` (`modules/cv-composeur/composeurComposition.js`).
- Réglages du panneau : couleurs, police, icônes, style des titres, fond des colonnes, choix des expériences, deux par feuille A4.
- Word repris du PDF (`modules/cv-word/`).

**Constaté à l'écran (dossier d'exemple, sans photo)**
- Aucun modèle au sens du A4 : les deux « modèles » sont les deux sens.
- Environ la moitié de la feuille reste vide.
- Texte en 9 px (environ 7 points), coordonnées grises et plus petites à lire.
- Métier visé peu visible (en couché, coincé dans une colonne étroite où le courriel passe à la ligne).
- La disponibilité n'est pas affichée.

**À nettoyer au passage** : `construireHtmlPdfA5` affiche « Aperçu Mini CV A5 (PDF -- nouveau, bêta) » (chemin à vérifier : est-il encore vu par quelqu'un ?) ; `miniCvA5.js` et `CAPACITES_A5_CV` sont d'anciens restes.

## Recherche de modèles

Peu de sources propres à l'A5. Le Forem et le CDG AuRA présentent le mini CV comme une grande carte de visite pour les salons ; cv-market.fr (« exemples mini CV ») montre surtout des CV complets rétrécis, avec photo, jauges et très petits caractères : à ne pas suivre.

## Simple, moyen, risqué

- Simple : nouveaux modèles choisis dans `cvPdfTemplateA5.js` (mêmes données, mêmes rubriques), couleurs, taille du texte, disponibilité.
- Moyen : galerie de choix du modèle A5 dans le panneau ; vérifier dans le vrai Word chaque modèle dans les deux sens ; revoir la liste des réglages grisés en A5 (`_MEP_SANS_EFFET_A5`).
- Risqué : brancher le moteur A4 (`cvPdfTemplateMaquette.js`), pensé pour 210 mm de large. Recommandation : redessiner les formes dans le rendu A5, avec les mêmes couleurs, noms et icônes.

## Reste à faire

1. Raccourci A4 / A5 dans le panneau rapide (mode simple) : aujourd'hui les modèles A5 ne se choisissent que dans « Plus d'options ». Proposition montrée à Denis le 19/12/2026, en attente : deux boutons « CV (A4) » / « Mini CV (A5) » en haut, puis « Debout » / « Couché », « Les modèles (10) », « Couleur ». À vérifier au code : dé, formes et « Garder ce modèle » en Mini CV.
   Non essayé à ce jour : déplacement des rubriques à la souris et formes décoratives sur les nouveaux modèles.
2. Ligne dans `data/nouveautes.js` quand ce raccourci est en place.

## Vidéo du Mini CV (tout dernier pas, à discuter)

Demande de Denis, 19/12/2026. Une vidéo à part de celle du CV A4, plus courte (les réglages communs ne sont pas repris) : ce qu'est un CV A5, sur quoi il se concentre, portrait ou paysage. À faire seulement à la toute fin du chantier. Denis n'est pas sûr qu'elle soit utile : en discuter avec Denis avant de tourner quoi que ce soit.

## Marche à suivre proposée à Denis (20/12/2026), maquette version 3 validée

Maquette version 3 : « A4 | A5 » avec icône sur la ligne de « Plus d’options » ; en A5, icônes portrait | paysage ; une ligne dans l’aide de l’ampoule. Principe : le panneau suit le format, aucun bouton sans effet.

1. La ligne, les 10 modèles dans « Les modèles », le dé parmi les 10, griser ce qui n’agit pas encore.
2. Chronologique / Compétences en A5 (un seul bloc commun aux 10 modèles : `_pdfA5ConstruireRubrique`), bouton « Mise en page », « Garder ce modèle ». Mixte grisé (place).
3. Tri de « Plus d’options » ; formes seulement si Denis les veut.
