# Vérifications à date fixe : le Smic, l'inflation et les métiers qui recrutent

Fichier vivant (sans date dans le nom). Il liste les chiffres de l'application qui changent à un rythme connu, la date de la prochaine vérification et la marche à suivre. Ouvert le 2026-11-05 (consigne 117 de Denis).

Source unique des deux séries : `modules/comprendre-les-chiffres/donnees/smic-inflation.json`. Affichées dans « Comprendre les chiffres » (carte du chômage et vue Union européenne) et citées dans le Lexique (mots « Smic » et « Inflation »).

## Règle « à confirmer » (consigne 1025, 21/12/2026)

Toute information utile à notre public mais **pas confirmée par un texte officiel** (doute, information incomplète, annonce, article de presse, avis d’un assistant) reçoit, le jour même, une tâche dans `outils/taches_programmees.json` : titre commençant par « À confirmer : », date de vérification à 24 ou 48 heures, ou à la date annoncée si elle est connue, ce qu’il faut chercher et où. On ne l’écrit pas comme un fait dans l’application ; on sait ce qu’on cherche quand le texte paraît. La tâche se ferme quand c’est confirmé (et reporté dans les fiches) ou démenti ; sinon on la reporte.

## Règle « un chiffre affiché, une vérification prévue » (consigne 1026, 21/12/2026)

**Chaque chiffre de « ce qui bouge » a sa vérification programmée** (consigne 1026) : quand une vérification de chiffres se ferme, la suivante est programmée le même jour, à la prochaine parution officielle (date estimée si elle n’est pas annoncée). Un changement annoncé sans confirmation reçoit une tâche « À confirmer ». `npm test` refuse un fichier de chiffres montré là sans aucune tâche.

## L'inflation : chaque mois

| Prochaine échéance | Ce qui sort |
|---|---|
| 2026-12-11 | FAIT le 11/12/2026 : résultats définitifs de novembre (2,8 % sur un an au lieu de 2,9 %), détail des prix passé à novembre |
| 2027-01-05 | Estimation provisoire de décembre 2026 |
| Ensuite | Chaque fin de mois (le calendrier de l'Insee donne la date exacte) |

Ce que fait l'application sans intervention : à la date `prochaine_publication` du fichier, la carte retire le vieux chiffre et affiche « Un nouveau chiffre est paru. Voyez le plus récent sur le site de l'Insee », avec le lien vers la source.

À faire à chaque échéance :
1. Ouvrir la page de l'Insee « Informations rapides, prix à la consommation » (lien dans le fichier JSON, `inflation.sources`).
2. Reporter dans le fichier : `dernier` (mois, `sur_un_an`, `sur_un_mois`, `provisoire`, `publie_le`, et les postes : énergie, alimentation, produits frais, autre alimentation, services, produits manufacturés, tabac, prix harmonisés), `precedent` (le mois d'avant, mêmes postes), `il_y_a_un_an` (le même mois un an avant, mêmes postes : colonne de la page Insee « octobre 2025 », qui change chaque mois), `serie_sur_un_an` (ajouter à la fin le chiffre du nouveau mois, pris dans l'onglet « Tableau » de la page Insee ; corriger au passage le mois précédent si l'Insee l'a révisé), `resultats_definitifs_prevus`, `prochaine_publication`, et `verifie_le`. `npm test` contrôle la cohérence (`tests/comprendreLesChiffresInflation.test.js` : la série finit au dernier mois, le mois d'avant et il y a un an sont bien aux bonnes places) : si le test échoue, un chiffre est mal reporté. Sans série valide, le graphique n'est pas affiché.
3. Mettre à jour la ligne « détails à jour » du mot « Inflation » du Lexique (`data/lexique.js`, `detailsAJour`) avec les mêmes valeurs, puis `node scripts/checkLexique.js` et `npm test`.
4. **Le détail des prix** (consigne 733), seulement quand paraissent les résultats **définitifs** (milieu de mois) : dans `inflation.detail`, reporter `mois`, `publie_le`, `source` et le chiffre « sur un an » de chaque ligne, lu dans le texte de la publication (paragraphes sur l'alimentation et sur l'énergie). Ne garder que les lignes déjà suivies ; une ligne que l'Insee ne cite pas ce mois-là est retirée plutôt que gardée avec un vieux chiffre. Vérifier aussi `inflation.annonces` : seulement des changements de prix annoncés officiellement (par exemple le prix repère du gaz, communiqué de la Commission de régulation de l'énergie), avec leur source et une date de fin `jusqu_au`.
5. Jamais de chiffre écrit de mémoire : seulement une page officielle ouverte.

## Le Smic : au 1er janvier, et en cours d'année si une hausse est annoncée

| Prochaine échéance | Pourquoi |
|---|---|
| 2026-12-01 | FAIT le 2026-11-30 (un jour plus tôt, à la demande de Denis) : hausse de 1,6 % (décret n° 2026-1082 paru le 26/11/2026), 12,51 euros de l'heure et 1 897,35 euros par mois appliqués |
| 2027-01-01 | Revalorisation annuelle : à revérifier dès l'annonce (décembre 2026) |
| 2027-06-11 | Limite : six mois après la vérification du 2026-12-11, l'application retire le montant si rien n'a été revérifié |
| Si les prix montent de 2 % ou plus | Revalorisation automatique en cours d'année : à revérifier dès l'annonce |

À faire à chaque échéance :
1. Ouvrir la fiche Service-public « Salaire minimum interprofessionnel de croissance (Smic) » (lien dans le JSON, `smic.sources`).
2. Mettre à jour `smic.en_vigueur` et `smic.precedent`, la liste `regles_qui_gardent_la_valeur_du_1er_janvier` (cumul emploi-retraite, RGDU : vérifier chaque règle, la réforme du cumul emploi-retraite de 2027 est à contrôler) et `verifie_le`.
3. Mettre à jour le mot « Smic » du Lexique, le mot « RGDU » et les autres textes qui citent un montant : `npm test` signale tout montant du Smic absent de la source (`tests/smicSource.test.js`).

## Où signaler que c'est fait

Une ligne datée dans `docs/JOURNAL_DES_CHANGEMENTS.md` à chaque mise à jour, et la date de la prochaine échéance corrigée dans ce fichier.

**Les rappels dans l'outil de veille (10/11/2026, consigne 233)** : ces échéances sont aussi dans le bouton « Tâches programmées » de l'outil (`outils/taches_programmees.json`), qui rappelle à la date et prépare le prompt du cloud. Ce fichier-ci garde la marche à suivre ; l'outil garde la date et l'état. Quand une échéance est faite : marquer la tâche faite (`faite` = date du jour) dans le JSON, corriger la date ici, et pour une tâche à rythme (inflation) ajouter la suivante.

## Les métiers qui recrutent le plus : une fois par an, au printemps

Source unique : `modules/comprendre-les-chiffres/donnees/bmo-metiers.json` (10 métiers par département, Dordogne et Haute-Vienne), produit par `scripts/genereBmoMetiers.js` à partir du fichier ouvert de l'enquête « Besoins en main-d'œuvre » de France Travail. Affiché dans « Comprendre les chiffres », bloc « Ce que les employeurs prévoient d'embaucher cette année ». L'outil de veille l'a déjà dans sa liste de sites à ouvrir (source « Enquête Besoins en Main d'Œuvre (France Travail) »).

| Prochaine échéance | Ce qui sort |
|---|---|
| Printemps 2027 (l'enquête 2026 a été publiée le 21 avril 2026) | Nouvelle enquête, nouveau fichier .xlsx |
| 2027-05-21 | Limite : treize mois après la publication, l'application retire la liste et affiche « Les résultats datent de plus d'un an » si rien n'a été renouvelé |

Ce que fait l'application sans intervention : treize mois après `publie_le`, la liste disparaît (plus aucun chiffre périmé), le message explique que la nouvelle enquête paraît chaque printemps.

À faire à chaque parution :
1. Ouvrir le site de l'enquête depuis l'outil de veille (source « bmo-francetravail ») et télécharger le fichier ouvert (.xlsx) de la nouvelle année.
2. Le déposer dans `PROSPECTION/donnees_externes/bmo` (le plus récent est lu).
3. Double-cliquer sur `outils/Mettre a jour les metiers qui recrutent.bat` (ou `node scripts/genereBmoMetiers.js --xlsx AAAA-MM-JJ`) et donner la date de publication de l'enquête. Cela refait `bmo-metiers.json` et rafraîchit la copie lue par l'outil de prospection.
4. `npm test`, regarder la carte dans « Comprendre les chiffres » pour les deux départements, une ligne datée dans `docs/JOURNAL_DES_CHANGEMENTS.md`, puis commit.
4 bis. **Mettre à jour aussi le chemin « Les emplois en demande » du module « Explorer les métiers »** (il lit le même `bmo-metiers.json`) : `npm test` échoue sur `tests/recrute.test.js` si un métier de l'enquête n'a pas ses fiches. Ajouter alors ce métier dans `CMR_FICHES_ENQUETE` (`modules/comprendre-les-metiers/recrute.js`, nom du métier, puis les identifiants de fiches de la base), et regarder le chemin pour les deux départements (graphiques, fiches, métiers saisonniers). Décision Denis 18/11/2026.
5. Si le fichier change de forme (colonnes renommées), la conversion s'arrête avec « Colonne introuvable » : le dire à Claude, ne rien inventer.

Jamais de chiffre écrit de mémoire : seulement le fichier officiel. Les nombres masqués par France Travail (secret statistique) sont ignorés : tous les chiffres affichés sont des minimums, et l'écran l'annonce.

## Chaque année : l'Union européenne et la zone euro (chômage)

Les lignes « Union européenne » et « Zone euro » du chômage (`modules/comprendre-les-chiffres/contenu/2026-06.md`) sont des moyennes annuelles d'Eurostat (jeu `une_rt_a`, âge 15 à 74 ans, tous sexes, pourcentage de la population active). À renouveler une fois par an, quand Eurostat publie l'année écoulée (début d'année) : relever les deux lignes ensemble (la zone euro est comptée à 21 pays depuis 2026, et Eurostat applique cette composition à tout le passé), mettre la valeur, « il y a un an » et la série annuelle, puis `npm test`.
