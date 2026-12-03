# Audit zéro régression : retirer les anciens écrans de lecture de l'outil de veille

Date : 03/12/2026. Consigne 699, amélioration 4. Audit de lecture du code seulement : rien n'a été modifié ni retiré.

## Verdict

**Ne rien retirer pour l'instant.** Le retrait ferait perdre six fonctions qui n'existent que dans les anciens écrans. Chacune se reprend dans l'onglet « Travailler avec Claude » (travail de moyen à faible) ; une fois reprises, le retrait devient possible, écran par écran.

## Ce qui ne se retire JAMAIS (écrans de travail réutilisés par l'onglet)

Quand Claude a préparé une proposition pour les chiffres, le réseau, le portrait, l'Union européenne ou le Lexique, le bouton de l'onglet remplit **l'ancien écran** et appelle sa lecture (`ouvrirEcran` dans l'onglet : `lireChiffres`, `lireConfronter`, `analyserTexteCollePor`, `analyserTexteColleUe`, `lexPrerempli`). Ces écrans sont la destination de la publication, pas un doublon. Ils restent.

## Ce qui peut se retirer, après reprise des fonctions ci-dessous

1. Veille de la semaine : case « Coller ici et lire » (`lireVeilleRapide`, `rendreVeilleHebdoResultat`).
2. Contrôle d'un rayon : `lireControle` et son rapport.
3. Balayage du mois et du trimestre : `lireBalayage`, carnet, couverture (et le triage).

Les six cartes de création d'une fiche (collecte, rédaction, relecture, ajout au Dépôt) ne sont pas des écrans de lecture : elles restent, c'est la voie manuelle.

## Fonctions perdues si l'on retirait aujourd'hui

| # | Fonction (ancien écran) | Où elle vit | Dans l'onglet ? | Effet concret de la perte |
|---|---|---|---|---|
| G1 | « Retrouver les passages » : l'outil ouvre les pages citées en preuve et cherche le passage recopié (`preuveBlocLot`, route `/api/preuve/verifier`), verdict retrouvé, presque identique, absent, page inexistante | veille de la semaine, contrôle, balayage, réseau, Lexique | **Non** (le bloc n'est affiché par aucun écran de l'onglet) | Une preuve inventée ou mal recopiée ne serait plus détectée par l'outil. Le contrôle de Claude ne vérifie que la forme (adresse, date, passage), il n'ouvre pas la page. |
| G2 | Sous chaque signal, les fiches publiées à lire avant de décider (`veilleHebdoProches`, amélioration 1 du 03/12) | uniquement la carte de signal de la veille de la semaine | **Non** | Le tri des signaux contre les fiches disparaîtrait avec l'écran. |
| G3 | Rapprochement visible des deux assistants : « confirmé par les deux » ou « vu par un seul, à confirmer » (`veilleHebdoRapprocher`) | veille de la semaine | **Non** (Claude le fait à la lecture, rien n'est affiché) | Denis ne verrait plus quel signal repose sur un seul assistant. |
| G4 | État de chaque fiche après contrôle (`_controle.rayons[x].parId`) : alimente la colonne de contrôle de « Ma base » et le détail d'une fiche ; détecte les fiches du rayon absentes du rapport (« rapport incomplet »), le bouton « Retirer cette fiche », « Préparer la mise à jour », les nouveaux sujets | contrôle d'un rayon | **Non** : les dates de passage sont bien notées par « Terminé », mais plus rien n'alimente l'état par fiche | La colonne de contrôle de « Ma base » resterait vide ; un rayon pourrait être déclaré contrôlé alors que des fiches manquent au rapport. |
| G5 | Couverture déclarée : pour chaque domaine, ce qui a été cherché et ce qui ne l'a pas été (`balLireCouverture`, reprise automatique des domaines manquants) | balayage | **Non** | Un domaine sauté en silence ne serait plus signalé : c'est exactement le risque « rater quelque chose ». |
| G6 | Cohérence du balayage (`coherenceBalayage`) et digest du mois en Markdown (`construireBalayageMd`) | balayage | **Non** | Pas de relecture des contradictions entre domaines ; pas de digest écrit. À confirmer avec Denis si le digest est encore utilisé (voir question ci-dessous). |

## Ce qui est déjà couvert par l'onglet (aucune perte)

- Enregistrement des réponses collées, plusieurs assistants côte à côte, qualité (utilisable, attention, inutilisable, coupée, refus, sans source), message de relance.
- Sites que l'assistant n'a pas pu ouvrir, avec « Ouvrir le site », « Essayer de lire cette page » et le Journal officiel lu par l'outil.
- Dates de passage : « Terminé » écrit la date pour la veille de la semaine, chaque rayon, le balayage, les chiffres, le réseau, le Lexique, le portrait et l'Union européenne (`noterPassageDe`).
- Propositions de Claude versées dans les sas (fiches, changements) ; fin de parcours contrôlée.

## Ordre de reprise recommandé (avant tout retrait)

1. G1 : afficher le bloc « Retrouver les passages » sur chaque carte de réponse de l'onglet (le gestionnaire du bouton est déjà global). Travail moyen, risque faible.
2. G2 et G3 : afficher sous chaque réponse de la veille de la semaine les signaux lus, rapprochés entre assistants, avec leurs fiches proches (les fonctions existent, il faut les brancher sur le texte enregistré). Travail moyen.
3. G5 : afficher la couverture déclarée des réponses de balayage. Travail faible à moyen.
4. G4 : décider avec Denis comment alimenter l'état par fiche (par « Terminé », ou par les propositions versées). C'est la seule vraie question de conception.
5. Retirer ensuite écran par écran, un commit chacun, avec contrôle de tous les appels (`grep` sur tout le dépôt).

## Questions pour Denis

- Le digest du mois (fichier Markdown du balayage) sert-il encore à quelque chose ? Sinon G6 se réduit à la cohérence.
- Le détail par fiche dans « Ma base » (colonne de contrôle) vous est-il utile au quotidien ? Sinon G4 est abandonnée.
