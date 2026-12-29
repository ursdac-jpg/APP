# Chantier : des employeurs dans les communes qui n’en ont aucun (24 et 87)

Demande de Denis (consigne 1187, 28/12/2026). **Dordogne (24) et Haute-Vienne (87) seulement.** Les départements limitrophes viendront plus tard (consigne 1188).

## Où on en est

| Étape | Communes | Fiches ajoutées | Date |
|---|---|---|---|
| Essai | 20 (10 en 24, 10 en 87) | 66 | 28/12/2026 |
| Lots 1 et 2 | Le Lardin-Saint-Lazare, Mensignac, Montcaret, Vicq-sur-Breuilh, Saint-Paul, Cognac-la-Forêt, Jumilhac-le-Grand (en partie) : entreprises numéros 0 à 99 | 49 | 28/12/2026 |
| Lots 3 à 7 | entreprises numéros 100 à 399 (registre complet : 423 communes, 1 267 entreprises à confirmer) | 162 | 28/12/2026 |
| Lots 8 et 9 | numéros 400 à 519 | 59 | 28/12/2026 |
| Lots 10 à 14 | numéros 520 à 819 | 131 | 28/12/2026 |
| Lots 15 à 21 | numéros 820 à 1 266 (fin du lot principal) | 165 | 28/12/2026 |
| **Total du lot principal, essai compris** | | **632** | |
| Lots 22 et 23 | noms aperçus en passant | 39 | 28/12/2026 |

**Mis en ligne le 28/12/2026** (accord de Denis) : les 671 fiches des lots ci-dessus, vérifiées identiques sur le site.

## Élargissement à tout le 24 et le 87 (consigne 1191, commencé le 28/12/2026)

Entreprises d’au moins 10 salariés d’abord (les petites : décision de Denis à venir). Relevé terminé : 275 communes, 1 325 entreprises de cette taille, dont environ 600 déjà au registre. **Terminé le 29/12/2026** (lots 24 à 64, 542 fiches ajoutées). Pas encore en ligne.

Reprendre : `node outils/verification/communes-sans-employeur/tri-reste.js 11 0 18` (la liste restante ; `releve.js reste` refait `releve-reste.json` s’il manque). Lots `lot-024.json` et suivants (le premier champ est le SIRET) ; chaque entreprise vue est inscrite dans `reste-vus.txt`. Après chaque lot : `npm test` entier, puis un commit. Entreprises aperçues hors 24 et 87 : `apercus-hors-24-87.txt`.

## Liste des tâches (à relire après un compactage de la conversation)

1. [fait] Lot principal : les 1 267 entreprises passées en revue (lots 1 à 21).
2. [fait] Lot à part (consigne 1189) : les noms aperçus en passant (`apercus.js` puis `apercus-registre.js`), lots 22 et 23, 39 fiches. Les noms restés sans correspondance au registre seront repris par le balayage du point 3. Règles de Denis : un employeur hors secteur se rattache à un secteur existant ; s’ils sont plusieurs à n’entrer nulle part, proposer d’en créer un avant de le faire. Doublons : une seule fiche. « Définitivement fermé » : jamais dans le registre.
3. [fait le 29/12/2026] Ensuite (consigne 1190) : élargir à tout le 24 et tout le 87 (les communes qui ont déjà des employeurs comprises).
4. [en cours] Relevé officiel : `node outils/verification/communes-sans-employeur/releve-voisins.js` (757 communes à 20 km au plus, dont 396 à 10 km ; résultat dans `releve-voisins.json`). Puis les départements limitrophes (16, 17, 19, 23, 33, 36, 46, 47, 86), employeurs seulement, **20 km au maximum** de la limite du 24 et du 87 : bande de 0 à 10 km, puis de 10 à 20 km (consignes 1188 et 1190).
5. [à faire] Fin : `npm test` complet, contrôle dans le navigateur, ce tableau, une ligne dans `data/nouveautes.js`, bilan. Aucune mise en ligne sans demande de Denis.

Seuil de l’essai : au moins 30 fiches utiles. Résultat : 66. On continue.

## Départements voisins : où reprendre (29/12/2026)

- Fait : lots `lots/voisins-001.json` à `voisins-060.json` dans `modules/mon-territoire/contenu/employeurs-voisins.txt` (lu par l’application, pas en ligne).
- **Terminé : les 20 salariés et plus, de 0 à 10 km puis de 10 à 20 km** (460 et 453 entreprises passées en revue). **Terminé aussi : les 10 à 19 salariés, de 0 à 20 km.** Maisons de retraite et hébergements publics voisins ajoutés le 29/12/2026 (lot voisins-063). Restent : les autres organismes publics (collèges, lycées...) et les moins de 10 salariés (décision de Denis).
- Les entreprises non confirmées (introuvables, fermées, portable seul) sont notées comme vues dans `reste-vus.txt` : elles ne reviennent pas dans les listes.
- Ordre : ajouter `20` en dernier pour ne voir que les 20 salariés et plus : `tri-reste.js voisins 10 20 0 36 20`.
- Liste suivante : `node outils/verification/communes-sans-employeur/tri-reste.js voisins 10 20 0 36`.
- Enregistrer un lot : `node .../ajout.js .../lots/voisins-NNN.json AAAA-MM-JJ voisins`, ajouter les SIRET vus à `reste-vus.txt`, `npm test`, commit.
- **Affichage validé par Denis le 29/12/2026 et branché** (pas en ligne) : rubrique à part sous la liste d’un secteur et dans les deux recherches. Maquette : `MAQUETTE_EMPLOYEURS_VOISINS_2026-12-29.html`. Positions des communes : `node scripts/genererPositionsCommunes.js`.
- Les adresses des fiches voisines sont ouvertes par « Les adresses de l’application » (outil de veille, famille « Tous les autres liens »), chaque fiche nommée. Elles n’ont pas le test mensuel fiche par fiche de « Qui fait quoi » (mise de côté automatique) : une fiche voisine au site mort se corrige à la main.
- **29/12/2026, contrôle des oublis** (`controle-trous.js`, résultat `trous.json`) : 158 établissements de 10 salariés et plus à revoir, 95 fiches ajoutées (`lot-066`, `voisins-062`). Le recoupement avec le registre se fait par nom et commune : il reste approximatif.
- **29/12/2026, consigne 1194 faite** : 52 agences d’intérim (dans `employeurs-voisins.txt`) et 39 structures d’insertion (`structures-voisins.txt`, script `siae-voisins.js`, source « Les emplois de l’inclusion »).
- Liens des fiches voisines contrôlés une fois le 29/12/2026 (1 157 adresses, aucun site mort ; les pages Facebook refusent le contrôle).

## La méthode (à garder telle quelle)

1. **Partir du registre officiel des entreprises** (recherche-entreprises.api.gouv.fr), commune par commune : établissements ouverts avec au moins un salarié déclaré, hors administrations, sociétés sans local (holdings, loueurs), associations de loisirs.
2. **Trier** : retirer les cabinets médicaux, les très petites exploitations, les noms de personnes.
3. **Confirmer une par une sur la carte** (Google Maps) : même commune, non fermé, numéro ou site. Deux preuves concordantes (registre et carte, ou site de l’entreprise).
4. **Créer les fiches.** En cas de doute, pas de fiche.

## Reprendre (même pour l’autre compte)

1. `node outils/verification/communes-sans-employeur/releve.js` : relevé du registre, reprend où il en était (releve.json, hors Git).
2. `node outils/verification/communes-sans-employeur/tri.js 100 160` : les entreprises à chercher sur la carte, numérotées.
3. Les confirmées vont dans `lots/lot-NNN.json` (format en tête de ajout.js), puis `node .../ajout.js lots/lot-NNN.json AAAA-MM-JJ`, `npm test`, commit.

## Ce qui est écarté

- Fermé d’après la carte, et toujours quand il est marqué « définitivement fermé » (consigne 1189).
- Numéro de portable seul et pas de site (un portable n’est jamais affiché).
- Ni numéro ni site.
- Adresse trouvée dans une autre commune que celle du registre.
- Introuvable sur la carte.
- Nom de personne (entrepreneur individuel sans enseigne).
- Lieu sans personne sur place (supérette automatique).
- Numéro surtaxé. Doublon.

## Détails d’écriture

- Fiche « local », source « Registre des entreprises (Sirene), découverte du JJ/MM/AAAA ; adresse et téléphone relevés sur Google Maps ; activité constatée le JJ/MM/AAAA ».
- Petit commerce ou artisan sans site : la marque « Petit employeur local ; » au début de la source, avec le SIRET, la date d’ouverture et la taille (convention du 28/11/2026, `CHANTIER_RECENSEMENT_PAR_COMMUNE.md`).
- Un site n’est noté que s’il répond en https.

## Essai du 28/12/2026 : 98 entreprises à confirmer, 66 gardées

Écartées (32) :
- fermées : Verger de Fougeras, Boucherie de la Gare (Saint-Sulpice-Laurière) ;
- portable seul, sans site : Taxi Bergeracois, Baylet et fils, Dordogne Cars, R’Froid, Le Fromager Neuvicois ;
- ni numéro ni site utilisable : Primagaz, Ineo Réseaux, Milky Up, Bouillon Malherbe, Oenofiltration (site en maintenance) ;
- adresse ailleurs : DF Clim (Prigonrieux), Scierie Mazé (Segonzac), Pif et Paf (Lubersac, en Corrèze), Sirena Piscines (Bergerac) ;
- introuvables ou non confirmées : Righetti, Centre équestre du Grand Vignoble, GPF, Fourneau, Groupement d’employeurs Les Merlots, Dubois et fils, Les Saveurs du Terroir, Scierie de la Veytizou, SCEA La Chassagne, L’Auventais, Dakana Services, Les Experts Pâtissiers ;
- nom de personne : tabac-presse Frichet, Ets Salesse ;
- sans personne sur place : supérette Api d’Eyraud ;
- réunie avec une autre fiche : Du Gouyat (avec Vignobles Dubard).
