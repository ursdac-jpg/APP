# Contrôle de la pertinence des métiers proposés (25/12/2026, consigne 1089)

Essais faits avec le code de l’application, sur six CV d’exemple et huit séries de choix. Ce ne sont pas des personnes réelles.

## Ce qui tient

- « Partir de vos envies » : commerce, cuisine, entrepôt, aide à la personne et animaux donnent en tête des métiers cohérents.
- CV de préparateur de commandes et cariste, et de secrétaire : bons.
- « Chercher un métier » par le nom : bon pour la plupart des mots essayés (AS, ATSEM, femme de ménage, aide à domicile, nounou, cariste, maçon...).

## Corrigé (une erreur, pas un choix)

- Un métier exercé écrit au féminin n’était pas reconnu ; « Maçon » était lu « Maçon du paysage ».

## Corrigé le 25/12/2026, après accord (les points 1, 2 et 3)

| N° | Constat de départ | Correction | Résultat sur les mêmes essais |
|---|---|---|---|
| 1 | Le métier déjà exercé n’était pas en tête, ou manquait (« Hôte de caisse » absent, « Maçon » 21e, « Assistant maternel » 45e) | « Votre profil » : les métiers exercés d’abord (cinq au plus), avec la mention, sans pourcentage | Les six CV commencent par les métiers exercés |
| 2 | À pourcentage égal, des métiers rares passaient devant | Le métier qui a le plus d’offres d’emploi d’abord (quatre classements). Les pourcentages ne changent pas | Choix de bureau : « Agent de conservation des hypothèques » n’est plus en tête ; questionnaire : plus d’ordre alphabétique |
| 3 | Des fiches trop courtes ne reconnaissaient pas les mots d’un CV | Les compétences du CV sont aussi comparées aux tâches officielles du métier (59 tâches reliées à des mots courants, `data/motsTaches.js`) ; « Encaisser les achats » n’est plus lu « Achats » | « Hôte de caisse » : d’absent au 4e rang à 42 % ; « Tonnelier » disparaît |

Trouvé en passant et corrigé : sans choix coché, des expériences saisies à la main étaient ignorées et une liste « débutants » tirée au sort s’affichait sur « Votre profil ».

## Ce qui reste imparfait

- **Partir de vos envies, bâtiment** : corrigé le 25/12/2026 (« réparer » ajouté au maçon, « matériaux » au couvreur, plaquiste, carreleur et manœuvre, d’après leurs tâches officielles) ; « Maçon » arrive en tête. « Peintre en bâtiment » reste plus loin quand les choix portent sur les matériaux de construction.
- **Questionnaire A, S, E** : « Mascotte-personnage » et « DJ » en tête (lettres officielles identiques, la règle d’indice passe avant les offres).
- **Quasi-doublons** et **recherche par le nom** : corrigés le 25/12/2026 (les cinq fiches à nom double sont raccourcies : « Cuisinier », « Préparateur de commandes », « Comptable », « Ouvrier horticole », « Ambulancier » ; « cantinière » trouvée ; à raison égale, le métier qui recrute le plus d’abord).
- La table des mots de CV (`data/motsTaches.js`) couvre les métiers courants seulement ; à compléter au fil des retours.

## Non contrôlé

- Les conditions de travail cochées et « ce que je veux éviter ».
- Le choix de compétences dans « Chercher un métier » : un seul essai.
- La réponse à un CV réellement déposé (les six CV ont été saisis directement).
