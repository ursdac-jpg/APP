# Passage Aides : la page « Les aides » (consigne 908)

`node scripts/tournee.js passage AIDES en-cours`

La page « Les aides » ne contient aucun texte à elle : elle montre les fiches. **Tenir les aides à jour, c'est tenir les fiches à jour.** Les sources de chaque fiche sont déjà relues au passage C : ici, on ne les relit pas (`deja`). Ce passage fait ce que le C ne fait pas.

1. **Ce qui manquait** (point `AIDES.suivi`) : lis `docs/tournee/aides-a-trouver.md`. Chaque ligne se retente avec toutes les méthodes (lecture directe, navigateur de l'application, Chrome, ChatGPT sans compte). Trouvé sur une page officielle : fiche ou structure au sas, et la ligne s'efface. Toujours introuvable : la ligne reste, avec la date de l'essai, et Denis reçoit un message prêt pour Perplexity.
2. **Les aides nouvelles** (`AIDES.nouvelles`) : chercher les aides parues ou pas encore couvertes : État et organismes (service-public, France Travail, Caf, Ameli, MSA, caisses de retraite, Agefiph, FIPHFP), Région Nouvelle-Aquitaine, départements de la Dordogne et de la Haute-Vienne, grandes villes, fondations et associations. Les annuaires de PCGI 87 (https://sites.google.com/view/inkeocc/pcgi-87) donnent des idées : tout se vérifie ensuite sur la page de l'organisme. Avant d'écrire, chercher le sujet dans les fiches et les sas : jamais deux fiches.
3. **Les aides arrêtées ou remplacées** (`AIDES.arretees`) : la fiche n'est jamais effacée. Une proposition de mise à jour porte la date de l'arrêt et l'explication, et la page l'affiche « Abandonné » :
   ```
   [FICHE]
   id: identifiant-de-la-fiche
   abandonne_le: 2026-12-31
   abandon_explication: Ce qu'était l'aide, pourquoi elle s'arrête, et ce qui la remplace.
   sources:
     - nom-de-la-page-officielle
   [/FICHE]
   ```
   Puis la carte du mois dans `balayage/` avec « Archive : oui » (passage B, point 6 quinquies).
4. **Les valeurs reprises ailleurs** (`AIDES.partout`) : pour chaque montant, plafond, âge, durée ou nom de dispositif changé pendant la tournée, `node scripts/chercherValeur.js "<ancienne valeur>"` liste tous les endroits qui la portent encore (fiches, modules, Lexique). Chacun se corrige avec la même source, ou reste parce qu'il raconte l'histoire (nouveautés d'un mois passé). `node scripts/chercherValeur.js --montants` montre les montants écrits dans plusieurs fiches d'aide : s'ils parlent de la même chose, ils doivent dire la même chose.
5. **Le rangement** (`AIDES.classement`) : une fiche neuve qui commence par un bloc « En bref » arrive seule dans la page, classée d'après son rayon. Porte-t-elle le bon département (`territoire: 24`, `87` ou `national`) ? Une aide mal rangée ou une fiche ancienne à faire entrer demande une retouche de `data/aides.js` : note-le au bilan, ne modifie pas le code pendant la tournée.

## La forme d'une fiche d'aide

Ouvre deux fiches d'aide voisines et reprends leur plan : une introduction, `## En bref` (lignes `- Libellé : valeur`), `## Pour qui ?`, `## Les papiers à préparer`, `## Comment ça se passe`, `## Où s'adresser`, `## Avec quoi ça se cumule`, et toujours un lien officiel. Un montant non confirmé ne fait pas écarter la fiche : elle dit à qui le demander. Jamais de calcul maison : un lien vers le simulateur officiel.

`node scripts/tournee.js passage AIDES fait "<en une ligne>"`

**Enchaîne avec le bilan** : `docs/tournee/G-bilan.md`.
