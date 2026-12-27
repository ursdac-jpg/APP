# Chantier : « Délais à ne pas rater » et « Alertes arnaques » (Comprendre le cadre)

Demande de Denis du 25/12/2026 : enrichir les deux pages et leur donner un visuel différent des autres cartes.
`[effort : haut]` - **état : codé et vérifié le 26/12/2026 (maquette validée par Denis). 6 alertes nouvelles validées par Denis le 26/12/2026 (« C'est bon »). En ligne le 26/12/2026 (envoi partiel fe29a404).**

Maquette : `docs/maquettes/maquette-delais-arnaques-v2-2026-12-25.html`

## Fait le 26/12/2026
- 27 délais (ligne `delai:` des fiches, 5e partie facultative : « compté à partir de ») et 4 dates à venir (nouvelle ligne `date_limite:`, fichier généré `donnees/dates-limites.json`, sortie automatique après la date, date locale montrée au seul département).
- Nouvelle présentation des deux pages et des deux cartes de l'accueil du module (styles `cc-` dans `comprendre-le-cadre.css`).
- 6 alertes écrites d'après des pages officielles, passées en `valide` dans `donnees/arnaques.txt` le 26/12/2026 (une future alerte reste `a-valider`, visible sur localhost seulement, jusqu'à la relecture de Denis). Deux colonnes ajoutées : famille et message d'exemple inventé.

- Droit au compte : « 3 jours ouvrés » (délai de la banque) remplacé par les six mois pour se présenter à la banque désignée (décision de Denis, 26/12/2026).

## À faire
- [ ] Gestes « J'ai déjà donné » : recopiés de la fiche `juridique-aide-escroquerie` ; les changer aux deux endroits.

## À trancher ou à chercher
- Actualisation mensuelle France Travail : nos fiches la citent sans les dates.
- Sinistre d'assurance, contestation d'une amende : aucun délai dans nos fiches.
- Recoupement avec ChatGPT sans compte non fait (page bloquée le 25/12/2026).
- La page « faux courriels de l'administration » d'economie.gouv.fr refuse la lecture automatique ; impots.gouv.fr était en maintenance : les alertes santé et impôts s'appuient sur cybermalveillance.gouv.fr.

## Alerte « ligne à copier » (consigne 1112)
Validée par Denis le 26/12/2026 (« Ajouter et publier ») et ajoutée à `arnaques.txt`. Le faux site à l’origine du signalement n’est pas nommé.
Sources : cybermalveillance.gouv.fr (virus informatique : quoi faire) et ANSSI, CERTFR-2026-CTI-002, page 31 (la technique « ClickFix »).

## Ajout du 26/12/2026 (décision de Denis : « Tout mettre en ligne »)
Six alertes et cinq délais (voir `docs/PROPOSITION_ARNAQUES_ET_DELAIS_2026-12-26.md`), limite de la page relevée de 10 à 20. Pas d’entrée à part pour les professionnels.

À relire : la délibération France Travail du 28/05/2026 (aide à la mobilité) répond en erreur 404 à son adresse ; la phrase sur le concours suit désormais Service Public F1011.

## Encore manquant (noté le 26/12/2026, à proposer à Denis, rien ajouté)
- Arnaques : les quatre relevées (webcam, démarches payantes, placements, sentimentale) ajoutées le 26/12/2026 sur décision de Denis ; textes dans `docs/PROPOSITION_COMPLEMENT_ARNAQUES_ET_DELAIS_2026-12-26.md`.
- Délais : actualisation mensuelle France Travail (avec ses dates), déclaration d’un sinistre à l’assurance, contestation d’une amende. Absents de nos fiches : une source officielle par délai.

## Actualisation France Travail (26/12/2026)
Ajoutée sur décision de Denis : partie dans la fiche `accompagnement-contrat-d-engagement`, délai « 15 de chaque mois » (source Service Public F1637). Le calendrier 2027 n’est pas encore publié sur les pages lues ; aucun délai de rattrapage trouvé. Restent proposés : sinistre d’assurance et contestation d’amende (deux fiches à écrire).

## Sinistre et amende de la route (26/12/2026)
Deux fiches ajoutées sur décision de Denis (`budget-sinistre-prevenir-son-assurance`, `mobilite-amende-de-la-route-payer-ou-contester`), quatre délais, 37 en tout. Titre « L’essentiel » et non « En bref » : elles n’entrent pas dans la page « Les aides ». Recoupé avec ChatGPT sans compte le 26/12/2026 : mêmes délais (une nuance de formulation sur l’amende majorée, la fiche suit Service Public).

Tâche programmée le 26/12/2026 : vérifier le calendrier 2027 de l’actualisation France Travail vers le 05/01/2027 (date estimée), dans `outils/taches_programmees.json`.

## Dates de début 2027 trouvées le 26/12/2026 (proposées à Denis, pas encore ajoutées)

| Date limite | Quoi | Source ouverte | Fiche porteuse |
|---|---|---|---|
| 31/01/2027 | Chèques emploi service préfinancés de 2026 à utiliser (sauf autre date imprimée) | service-public.gouv.fr/particuliers/vosdroits/F18675 | `emploi-cesu` |
| 28/02/2027 | Titres-restaurant de 2026 à utiliser | economie.gouv.fr/particuliers/vie-en-entreprise/ce-quil-faut-savoir-sur-les-titres-restaurant-en-tant-que-salarie | `emploi-titres-restaurant` |
| 05/03/2027 | Inscription sur les listes électorales (1er avril dans certains cas) | service-public.gouv.fr/particuliers/vosdroits/F34240, vérifiée le 23/12/2026 (info.gouv.fr affiche encore 12 mars : ne pas reprendre) | `juridique-inscription-listes-electorales` |
| 11/03/2027 | Vœux Parcoursup (confirmation avant le 1er avril) | education.gouv.fr, communiqué du 16/12/2026 (article 507411) | `jeunes-parcoursup-2027` |
| 31/03/2027 | Congé supplémentaire de naissance à commencer, enfants nés du 1er janvier au 30 juin 2026 | service-public.gouv.fr/particuliers/actualites/A18939 | `garde-conge-supplementaire-de-naissance` |
| 31/03/2027 | Chèque énergie à utiliser (date imprimée dessus) | confirmé sur energie-info.fr (médiateur national de l’énergie), lu le 26/12/2026 | `logement-cheque-energie-et-factures-impayees` |
| 31/03/2027 | Fin de la trêve hivernale | service-public.gouv.fr/particuliers/vosdroits/F31272 et ecologie.gouv.fr | `logement-expulsion` |

Ajouté le 26/12/2026 (consigne 1126) : les sept dates et les trois fiches, lues par Denis, sont **en ligne** (envoi partiel e5e7699f). Point corrigé à l’écriture : un déménagement ordinaire ne donne pas jusqu’au 1er avril pour s’inscrire, seuls des cas précis (travail, 18 ans, nationalité, etc.).

## Sources et suivi (consigne 1128, 26/12/2026)
Liste unique des sites : `data/sourcesDelaisArnaques.js`, lue par les deux pages (« Où aller lire »), les cartes « Les arnaques » et « Les délais et dates limites » de l’outil, et les points `C.arnaques` / `C.delais` de la tournée. Tâches : `delais-apres-les-dates-de-mars-2027`, `delais-dates-de-rentree-2027`, `arnaques-relire-apres-11-mois`. Le 26/12/2026, l’Autorité des marchés financiers était en maintenance jusqu’au 28/12 et le site des impôts aussi.
