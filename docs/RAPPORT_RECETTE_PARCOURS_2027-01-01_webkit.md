# Rapport de recette : parcours réels rejoués (axe 3, moteur webkit, consigne 638), 01/01/2027

Lanceur : `node scripts/recette/lancerRecette.js` (voir son en-tête). Sorties brutes : `scripts/recette/sorties/2027-01-01_webkit/` (hors Git).

## Verdict de l'axe 3, moteur webkit : NE PASSE PAS

- Combinaisons jouées : **44 sur 44** (22 parcours, largeurs 375, 1280, thèmes clair).
- Non jouées (plantage ou délai dépassé) : **0**.
- Écrans contrôlés : 421. Écarts relevés : **29**, dans 9 combinaison(s).
- Seuil : 0 non joué et 0 écart (bouton mort, débordement, impasse, tiret long, mot « IA », contraste faible, mesure téléphone).

## Écarts, regroupés par motif (le plus fréquent d'abord)

- **14 fois** : #ce-qui-compte « Ce qui compte pour moi » : téléphone : 7 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 (par exemple : cqcpmCartes 375 clair ; cqcpmCartes 375 clair ; cqcpmCartes 375 clair)
- **5 fois** : #resultats « 📄 Vos documents » : téléphone : 20 cible(s) de moins de 44 px : 13 x button.sw[data-mep-base] 32x32 ; 2 x button[data-mep-format-simple] 34x44 ; 1 x #msTous 262x42 ; 1 x #msOptions 110x42 (par exemple : creerAssistant 375 clair ; creerAssistant 375 clair ; creerRecit 375 clair)
- **2 fois** : #bilan « Analyser ma candidature » : téléphone : 7 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 (par exemple : analyseBilan 375 clair ; analyseBilan 375 clair)
- **2 fois** : #resultats « 📄 Ma fiche de préparation à l’entretien » : téléphone : 3 cible(s) de moins de 44 px : 3 x button[data-se-question] 32x32 (par exemple : ficheRapide 375 clair ; ficheRapide 375 clair)
- **2 fois** : #resultats « 📄 Votre préparation d’entretien » : téléphone : 2 cible(s) de moins de 44 px : 2 x button[data-se-question] 32x32 (par exemple : preparerEntretien 375 clair ; preparerEntretien 375 clair)
- **1 fois** : #ce-qui-compte « Ce qui compte pour moi » : téléphone : 1 élément(s) coupé(s) à droite, par exemple i.bi coupé par div.cqcpm-theme (dépasse de 16 px) (par exemple : cqcpmCartes 375 clair)
- **1 fois** : CV validé : « Retour » ne ramène pas à l’écran avec « Valider le CV » (bouton : Continuer →) (par exemple : creerAssistant 1280 clair)
- **1 fois** : #resultats « 📄 Ma fiche de préparation à l’entretien » : téléphone : 10 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 ; 3 x button[data-se-question] 32x32 (par exemple : ficheRapide 375 clair)
- **1 fois** : #resultats « 📄 Votre préparation d’entretien » : téléphone : 9 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 ; 2 x button[data-se-question] 32x32 (par exemple : preparerEntretien 375 clair)

## Détail par parcours

| Parcours | Largeur | Thème | Résultat | Écrans | Écarts |
|---|---|---|---|---|---|
| analyseAts | 375 | clair | ok | 4 | 0 |
| analyseAts | 1280 | clair | ok | 4 | 0 |
| analyseBilan | 375 | clair | écarts | 5 | 2 |
| analyseBilan | 1280 | clair | ok | 5 | 0 |
| analyseCoherence | 375 | clair | ok | 2 | 0 |
| analyseCoherence | 1280 | clair | ok | 2 | 0 |
| analyseRegard | 375 | clair | ok | 2 | 0 |
| analyseRegard | 1280 | clair | ok | 2 | 0 |
| boiteCompetences | 375 | clair | ok | 2 | 0 |
| boiteCompetences | 1280 | clair | ok | 2 | 0 |
| boiteOutils | 375 | clair | ok | 0 | 0 |
| boiteOutils | 1280 | clair | ok | 0 | 0 |
| cqcpmCartes | 375 | clair | écarts | 42 | 15 |
| cqcpmCartes | 1280 | clair | ok | 42 | 0 |
| creerAlaMain | 375 | clair | ok | 11 | 0 |
| creerAlaMain | 1280 | clair | ok | 11 | 0 |
| creerAssistant | 375 | clair | écarts | 27 | 2 |
| creerAssistant | 1280 | clair | écarts | 27 | 1 |
| creerRecit | 375 | clair | écarts | 17 | 1 |
| creerRecit | 1280 | clair | ok | 17 | 0 |
| ficheRapide | 375 | clair | écarts | 9 | 3 |
| ficheRapide | 1280 | clair | ok | 9 | 0 |
| informer | 375 | clair | ok | 3 | 0 |
| informer | 1280 | clair | ok | 3 | 0 |
| lettreRapide | 375 | clair | ok | 9 | 0 |
| lettreRapide | 1280 | clair | ok | 9 | 0 |
| orientationComparer | 375 | clair | ok | 3 | 0 |
| orientationComparer | 1280 | clair | ok | 3 | 0 |
| orientationUcpm | 375 | clair | ok | 3 | 0 |
| orientationUcpm | 1280 | clair | ok | 3 | 0 |
| preparerEntretien | 375 | clair | écarts | 6 | 3 |
| preparerEntretien | 1280 | clair | ok | 6 | 0 |
| preparerLettre | 375 | clair | ok | 5 | 0 |
| preparerLettre | 1280 | clair | ok | 5 | 0 |
| reprendreRecit | 375 | clair | ok | 0 | 0 |
| reprendreRecit | 1280 | clair | ok | 0 | 0 |
| reprendreVoie1 | 375 | clair | écarts | 10 | 1 |
| reprendreVoie1 | 1280 | clair | ok | 9 | 0 |
| reprendreVoie2 | 375 | clair | ok | 5 | 0 |
| reprendreVoie2 | 1280 | clair | ok | 5 | 0 |
| reprendreVoie3 | 375 | clair | écarts | 6 | 1 |
| reprendreVoie3 | 1280 | clair | ok | 6 | 0 |
| tourCartes | 375 | clair | ok | 40 | 0 |
| tourCartes | 1280 | clair | ok | 40 | 0 |

