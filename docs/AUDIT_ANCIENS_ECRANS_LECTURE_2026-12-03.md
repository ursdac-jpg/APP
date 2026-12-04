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

## Mise à jour du 03/12/2026 : fonctions reprises dans l'onglet (rien n'est encore retiré)

Principe tenu : **aucune règle n'a été recopiée**. L'onglet « Travailler avec Claude » appelle désormais les MÊMES fonctions que les anciens écrans (`lireVeilleRapide`, `lireControle`, `balCalculerCouverture`, `coherenceBalayage`, `preuveBlocLot`), paramétrées pour lire le texte enregistré d'une carte. Les messages à copier viennent déjà des mêmes constructeurs que l'ancien chemin (`assemblerVeilleRapide`, `assemblerBalayage`, `texteControle`) : la rédaction des demandes aux assistants est identique, à condition de ne jamais retirer ces constructeurs.

| # | Reprise | État |
|---|---|---|
| G1 | « Retrouver les passages » sur la veille de la semaine, chaque rayon et chaque message du balayage | FAIT, essayé en vrai (trois passages inventés : correctement signalés « contredits », fiche « à jour » rétrogradée en « à vérifier à la main ») |
| G2 | Fiches publiées à lire sous chaque signal | FAIT (carte identique à l'ancien écran, 12 414 signes de part et d'autre sur la vraie veille du 23/11/2026) |
| G3 | Confirmé par les deux assistants / vu par un seul | FAIT (même lecture) |
| G4 | État par fiche (alimente « Ma base »), rapport incomplet, fiches à regarder, nouveaux sujets, boutons « Préparer la mise à jour » et « Retirer cette fiche » | FAIT : l'état par fiche est enregistré comme avant, SANS écrire de date de passage (seul « Terminé » en écrit) ; bouton « Copier le message pour les fiches manquantes » |
| G5 | Couverture du balayage, domaine par domaine (pages ouvertes, « rien trouvé » avec trop peu de pages), plus la reprise des domaines non couverts déjà présente | FAIT |
| G6 | Cohérence du balayage | FAIT (11 points repérés sur la vraie réponse, comme l'ancien écran) ; **digest Markdown du balayage : non repris, décision de Denis attendue** |

Comparaison ancien et nouveau écran, sur le même texte réel : cartes de signaux identiques ; rapport de rayon identique, sauf les deux écarts voulus (bouton de reprise propre à l'onglet, pas de bloc « Et maintenant ? » ni de liste des sites non lus, déjà montrée plus bas par l'onglet) ; balayage identique, sauf « Relisez le digest ci-dessous » qui n'a plus de sens.

### Reste avant tout retrait

1. Essai réel par Denis, sur une vraie veille, de la « Lecture par l'outil » de l'onglet.
2. Décision sur le digest du balayage et la colonne de contrôle de « Ma base » (questions plus haut).
3. Retirer écran par écran, un commit chacun, en gardant les constructeurs de messages et les fonctions de lecture désormais partagées avec l'onglet.

## Décisions de Denis du 03/12/2026

- **Digest Markdown du balayage : inutile.** Il ne sera pas repris dans l'onglet (G6 réduit à la cohérence, déjà reprise).
- **Colonne de contrôle de « Ma base » : inutile.** Elle pourra disparaître avec les anciens écrans.
- **À vérifier avant le retrait** : l'état par fiche (`_controle.rayons[x].parId`) n'alimente pas seulement cette colonne. Il alimente aussi le bloc « En attente de traitement » de l'accueil guidé (`fichesEnAttente`), le détail d'une fiche et les boutons « Préparer la mise à jour » (`traiter`). Avant de retirer quoi que ce soit : regarder ce que montre réellement ce bloc de l'accueil, et demander à Denis s'il le garde.
- Le retrait attend toujours l'essai réel de Denis sur une vraie veille.

## Réalisé le 03/12/2026 ("Go 1 et puis 2")

- **Option 1 faite** : veille de la semaine (suite 18), contrôle d'un rayon (suite 19), balayage et triage du digest (suites 20 et 21) retirés. Les menus ouvrent les cartes de l'onglet. Trou trouvé en route et comblé : le bouton « Verser les changements dans le sas » du balayage (autonomie de Denis sans Claude) est repris dans chaque carte de balayage de l'onglet (`balVerserDansSas`). Les réglages de période du balayage (durée, mois, nom) ont été déplacés dans l'onglet. Le triage du digest, reste de l'ancien parcours par digest, disparaît : le tri contre les fiches se fait par Claude, qui dépose dans le sas.
- **Option 2 faite** (suite 22) : colonne « Contrôle » de Ma base retirée ; liste « En attente de traitement » de l'accueil (signalés, sujets proposés, boutons « Traiter ») et suivi des fiches traitées retirés, remplacés par le compte des propositions du sas (bloc « N propositions attendent votre validation » avec « Ouvrir le sas » et nombre de tâches de l'accueil).
- **Écart assumé** : l'état par fiche n'est PAS supprimé. Il sert encore à la lecture de l'onglet (rapport incomplet, boutons « Préparer la mise à jour », « Retirer cette fiche », « Préparer cette fiche »). Il ne nourrit plus aucun écran d'accueil.
- **Ce que Denis perd, dit clairement** : une fiche signalée « changement » par la lecture d'un rayon n'apparaît plus sur l'accueil tant que Claude n'a pas déposé de proposition ; elle reste visible sur la carte du rayon dans l'onglet (réponse enregistrée) jusqu'à « Terminé ».
