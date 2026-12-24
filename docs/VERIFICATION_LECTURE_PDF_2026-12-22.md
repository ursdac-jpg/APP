# Vérification de la lecture des PDF par les logiciels de tri (22/12/2026)

Demande de Denis : contrôler si les cinq modèles « PDF seulement » (Une de journal, Bento, Affiche, Rivière, Plan de métro) restent lisibles par les logiciels de tri des recruteurs, **sans rien changer à leur apparence**. Pour ceux où le risque est réel, une petite mention déconseillera l'envoi sur un site de candidature (courriel ou main propre à la place).

## Méthode

Outil : `scripts/rendu/verifierLecturePdf.js`. Chaque modèle est rendu comme dans l'application, imprimé en PDF par Chrome, puis le texte est extrait avec pdftotext (deux modes : ordre du fichier, ordre de lecture) et, pour recoupement, avec pypdf. Dossier d'essai : le CV d'exemple. Contrôles : tout le texte est présent, le nom vient avant les coordonnées, chaque expérience reste d'un bloc (poste, entreprise, dates, missions), les titres de rubriques sont lisibles. Comparaison avec des modèles ordinaires (Standard, Bandeau, Colonne, Cartes, Épuré...). 33 PDF : A4 une page, A4 complet, A5 debout, A5 couché.

Limite : aucun logiciel de tri réel n'a été testé (ils sont payants et fermés). Ce sont deux lecteurs de PDF publics qui servent de repère.

## Ce qui est bon partout

Aucune information ne se perd : tout le texte est extrait, y compris pour les cinq modèles. Les expériences restent d'un bloc, les dates restent collées à leur poste. Le Plan de métro est le plus propre : aucun défaut de lecture.

## Défauts réels trouvés et corrigés (sans effet sur l'apparence, sinon pour le mieux)

1. **A5 Affiche : ni téléphone ni courriel** (les coordonnées n'étaient écrites nulle part). Ajoutées sous le métier, sur une ligne.
2. **A5 Journal, debout : l'adresse courriel était coupée en deux** (« camille@exemp / le.fr »). Colonne un peu élargie, courriel un peu réduit.
3. **A4 une page, Bento et Plan de métro : une page blanche à l'impression.** La marge du haut de l'en-tête sortait de la page et la poussait de 26 et 34 pixels. Marge retirée : le dessin de la page ne change pas, la page tient maintenant sur une feuille.

## Ce qui reste (risque moyen, à traiter ensuite)

| Modèle | Titres de rubriques | Titres loin de leur contenu | Nom en tête | Autre |
|---|---|---|---|---|
| Plan de métro | lisibles | non | oui | |
| Une de journal | espacés lettre par lettre | oui (regroupés) | oui | première lettre du profil séparée (lettrine) |
| Bento | espacés | oui (regroupés) | non (le nom vient après les coordonnées) | |
| Affiche | espacés | oui (regroupés) | non (le nom vient après les coordonnées) | dates coupées sur deux lignes (A4) |
| Rivière | espacés | oui (placés après leur contenu) | oui | un intitulé de poste coupé en deux lignes avec la date entre les deux, en ordre de lecture |

- Titres espacés (« E X P É R I E N C E S ») : pdftotext les lit lettre par lettre, pypdf les lit correctement. Dépend donc du logiciel de tri.
- Titres loin de leur contenu : les titres sortent du PDF tous ensemble (ou après le contenu), ce qui peut faire ranger des expériences sous « Formations ». C'est lié à l'ordre de dessin de la page, pas à la vue.

## Suite possible

1. Remettre l'ordre des éléments dans le bon sens dans le PDF **sans changer le dessin** (ordre du texte dans la page, avec positionnement par CSS). À essayer modèle par modèle, en comparant les images avant et après.
2. Pour ce qui ne peut pas être corrigé sans changer le dessin : une petite mention dans le bloc « Exporter », propre à ces modèles, conseillant de les envoyer par courriel ou en main propre plutôt que sur un site de candidature.

## Suite faite le 22/12/2026

1. **Ordre du texte remis dans l'ordre de la page**, en A4 puis en A5, sans changer le dessin (comparaison image contre image avec les mêmes tirages : identique ; Bento : écart de 7/255 au plus en A4 sur les ombres, 1/255 en A5). Le nom est en tête et les titres précèdent leur contenu. Le Plan de métro en A5 avait en réalité aussi ses titres regroupés : corrigé de la même façon.
2. **Mention dans le bloc « Exporter »** pour Une de journal, Bento, Affiche et Rivière (titres espacés lettre par lettre, lus de travers par un des deux lecteurs) : envoyer par courriel ou en main propre ; sur un site de candidature, choisir un modèle simple. Le Plan de métro n'a pas la mention.

Le tableau « Ce qui reste » ci-dessus décrit l'état AVANT ces deux corrections : il ne reste que les titres espacés.
