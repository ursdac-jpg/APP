# Rapport de recette : parcours réels rejoués (axe 2, consigne 638), 01/01/2027

**Suite donnée le 01/01/2027** (ce rapport décrit l’état AVANT correction) : boutons agrandis à 44 px et flèche coupée réparée ; parcours rejoués sur téléphone. Reste un seul écart : les 13 pastilles de couleur de « Vos documents » (32 px), tenues sur deux rangées de 7 à la demande de Denis (09/12/2026). « Retour » du CV validé sur le moteur de Safari : raté isolé, réussi au second passage. Essai « glisser au doigt » : il était périmé (ancien nom de bouton), corrigé, réussi. Sécurité et erreurs réelles : réussis. Contrôle du plein écran du CV : référence périmée, tâche inscrite pour le 15/01/2027. Umami : lecture à faire par Denis.

Lanceur : `node scripts/recette/lancerRecette.js` (voir son en-tête). Sorties brutes : `scripts/recette/sorties/2027-01-01/` (hors Git).

## Verdict de l'axe 2 : NE PASSE PAS

- Combinaisons jouées : **132 sur 132** (22 parcours, largeurs 375, 768, 1280, thèmes clair et sombre).
- Non jouées (plantage ou délai dépassé) : **0**.
- Écrans contrôlés : 1264. Écarts relevés : **56**, dans 16 combinaison(s).
- Seuil : 0 non joué et 0 écart (bouton mort, débordement, impasse, tiret long, mot « IA », contraste faible, mesure téléphone).

## Écarts, regroupés par motif (le plus fréquent d'abord)

- **28 fois** : #ce-qui-compte « Ce qui compte pour moi » : téléphone : 7 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 (par exemple : cqcpmCartes 375 clair ; cqcpmCartes 375 clair ; cqcpmCartes 375 clair)
- **10 fois** : #resultats « 📄 Vos documents » : téléphone : 20 cible(s) de moins de 44 px : 13 x button.sw[data-mep-base] 32x32 ; 2 x button[data-mep-format-simple] 34x44 ; 1 x #msTous 262x42 ; 1 x #msOptions 110x42 (par exemple : creerAssistant 375 clair ; creerAssistant 375 clair ; creerAssistant 375 sombre)
- **4 fois** : #bilan « Analyser ma candidature » : téléphone : 7 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 (par exemple : analyseBilan 375 clair ; analyseBilan 375 clair ; analyseBilan 375 sombre)
- **4 fois** : #resultats « 📄 Ma fiche de préparation à l’entretien » : téléphone : 3 cible(s) de moins de 44 px : 3 x button[data-se-question] 32x32 (par exemple : ficheRapide 375 clair ; ficheRapide 375 clair ; ficheRapide 375 sombre)
- **4 fois** : #resultats « 📄 Votre préparation d’entretien » : téléphone : 2 cible(s) de moins de 44 px : 2 x button[data-se-question] 32x32 (par exemple : preparerEntretien 375 clair ; preparerEntretien 375 clair ; preparerEntretien 375 sombre)
- **2 fois** : #ce-qui-compte « Ce qui compte pour moi » : téléphone : 1 élément(s) coupé(s) à droite, par exemple i.bi coupé par div.cqcpm-theme (dépasse de 16 px) (par exemple : cqcpmCartes 375 clair ; cqcpmCartes 375 sombre)
- **2 fois** : #resultats « 📄 Ma fiche de préparation à l’entretien » : téléphone : 10 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 ; 3 x button[data-se-question] 32x32 (par exemple : ficheRapide 375 clair ; ficheRapide 375 sombre)
- **2 fois** : #resultats « 📄 Votre préparation d’entretien » : téléphone : 9 cible(s) de moins de 44 px : 7 x button.pe-pastille[data-pe-couleur] 36x36 ; 2 x button[data-se-question] 32x32 (par exemple : preparerEntretien 375 clair ; preparerEntretien 375 sombre)

## Détail par parcours

| Parcours | Largeur | Thème | Résultat | Écrans | Écarts |
|---|---|---|---|---|---|
| analyseAts | 375 | clair | ok | 4 | 0 |
| analyseAts | 375 | sombre | ok | 4 | 0 |
| analyseAts | 768 | clair | ok | 4 | 0 |
| analyseAts | 768 | sombre | ok | 4 | 0 |
| analyseAts | 1280 | clair | ok | 4 | 0 |
| analyseAts | 1280 | sombre | ok | 4 | 0 |
| analyseBilan | 375 | clair | écarts | 5 | 2 |
| analyseBilan | 375 | sombre | écarts | 5 | 2 |
| analyseBilan | 768 | clair | ok | 5 | 0 |
| analyseBilan | 768 | sombre | ok | 5 | 0 |
| analyseBilan | 1280 | clair | ok | 5 | 0 |
| analyseBilan | 1280 | sombre | ok | 5 | 0 |
| analyseCoherence | 375 | clair | ok | 2 | 0 |
| analyseCoherence | 375 | sombre | ok | 2 | 0 |
| analyseCoherence | 768 | clair | ok | 2 | 0 |
| analyseCoherence | 768 | sombre | ok | 2 | 0 |
| analyseCoherence | 1280 | clair | ok | 2 | 0 |
| analyseCoherence | 1280 | sombre | ok | 2 | 0 |
| analyseRegard | 375 | clair | ok | 2 | 0 |
| analyseRegard | 375 | sombre | ok | 2 | 0 |
| analyseRegard | 768 | clair | ok | 2 | 0 |
| analyseRegard | 768 | sombre | ok | 2 | 0 |
| analyseRegard | 1280 | clair | ok | 2 | 0 |
| analyseRegard | 1280 | sombre | ok | 2 | 0 |
| boiteCompetences | 375 | clair | ok | 2 | 0 |
| boiteCompetences | 375 | sombre | ok | 2 | 0 |
| boiteCompetences | 768 | clair | ok | 2 | 0 |
| boiteCompetences | 768 | sombre | ok | 2 | 0 |
| boiteCompetences | 1280 | clair | ok | 2 | 0 |
| boiteCompetences | 1280 | sombre | ok | 2 | 0 |
| boiteOutils | 375 | clair | ok | 0 | 0 |
| boiteOutils | 375 | sombre | ok | 0 | 0 |
| boiteOutils | 768 | clair | ok | 0 | 0 |
| boiteOutils | 768 | sombre | ok | 0 | 0 |
| boiteOutils | 1280 | clair | ok | 0 | 0 |
| boiteOutils | 1280 | sombre | ok | 0 | 0 |
| cqcpmCartes | 375 | clair | écarts | 42 | 15 |
| cqcpmCartes | 375 | sombre | écarts | 42 | 15 |
| cqcpmCartes | 768 | clair | ok | 42 | 0 |
| cqcpmCartes | 768 | sombre | ok | 42 | 0 |
| cqcpmCartes | 1280 | clair | ok | 42 | 0 |
| cqcpmCartes | 1280 | sombre | ok | 42 | 0 |
| creerAlaMain | 375 | clair | ok | 11 | 0 |
| creerAlaMain | 375 | sombre | ok | 11 | 0 |
| creerAlaMain | 768 | clair | ok | 11 | 0 |
| creerAlaMain | 768 | sombre | ok | 11 | 0 |
| creerAlaMain | 1280 | clair | ok | 11 | 0 |
| creerAlaMain | 1280 | sombre | ok | 11 | 0 |
| creerAssistant | 375 | clair | écarts | 27 | 2 |
| creerAssistant | 375 | sombre | écarts | 27 | 2 |
| creerAssistant | 768 | clair | ok | 27 | 0 |
| creerAssistant | 768 | sombre | ok | 27 | 0 |
| creerAssistant | 1280 | clair | ok | 27 | 0 |
| creerAssistant | 1280 | sombre | ok | 27 | 0 |
| creerRecit | 375 | clair | écarts | 17 | 1 |
| creerRecit | 375 | sombre | écarts | 17 | 1 |
| creerRecit | 768 | clair | ok | 17 | 0 |
| creerRecit | 768 | sombre | ok | 16 | 0 |
| creerRecit | 1280 | clair | ok | 16 | 0 |
| creerRecit | 1280 | sombre | ok | 17 | 0 |
| ficheRapide | 375 | clair | écarts | 9 | 3 |
| ficheRapide | 375 | sombre | écarts | 9 | 3 |
| ficheRapide | 768 | clair | ok | 9 | 0 |
| ficheRapide | 768 | sombre | ok | 9 | 0 |
| ficheRapide | 1280 | clair | ok | 9 | 0 |
| ficheRapide | 1280 | sombre | ok | 9 | 0 |
| informer | 375 | clair | ok | 3 | 0 |
| informer | 375 | sombre | ok | 3 | 0 |
| informer | 768 | clair | ok | 3 | 0 |
| informer | 768 | sombre | ok | 3 | 0 |
| informer | 1280 | clair | ok | 3 | 0 |
| informer | 1280 | sombre | ok | 3 | 0 |
| lettreRapide | 375 | clair | ok | 9 | 0 |
| lettreRapide | 375 | sombre | ok | 9 | 0 |
| lettreRapide | 768 | clair | ok | 9 | 0 |
| lettreRapide | 768 | sombre | ok | 9 | 0 |
| lettreRapide | 1280 | clair | ok | 9 | 0 |
| lettreRapide | 1280 | sombre | ok | 9 | 0 |
| orientationComparer | 375 | clair | ok | 3 | 0 |
| orientationComparer | 375 | sombre | ok | 3 | 0 |
| orientationComparer | 768 | clair | ok | 3 | 0 |
| orientationComparer | 768 | sombre | ok | 3 | 0 |
| orientationComparer | 1280 | clair | ok | 3 | 0 |
| orientationComparer | 1280 | sombre | ok | 3 | 0 |
| orientationUcpm | 375 | clair | ok | 3 | 0 |
| orientationUcpm | 375 | sombre | ok | 3 | 0 |
| orientationUcpm | 768 | clair | ok | 3 | 0 |
| orientationUcpm | 768 | sombre | ok | 3 | 0 |
| orientationUcpm | 1280 | clair | ok | 3 | 0 |
| orientationUcpm | 1280 | sombre | ok | 3 | 0 |
| preparerEntretien | 375 | clair | écarts | 6 | 3 |
| preparerEntretien | 375 | sombre | écarts | 6 | 3 |
| preparerEntretien | 768 | clair | ok | 6 | 0 |
| preparerEntretien | 768 | sombre | ok | 6 | 0 |
| preparerEntretien | 1280 | clair | ok | 6 | 0 |
| preparerEntretien | 1280 | sombre | ok | 6 | 0 |
| preparerLettre | 375 | clair | ok | 5 | 0 |
| preparerLettre | 375 | sombre | ok | 5 | 0 |
| preparerLettre | 768 | clair | ok | 5 | 0 |
| preparerLettre | 768 | sombre | ok | 5 | 0 |
| preparerLettre | 1280 | clair | ok | 5 | 0 |
| preparerLettre | 1280 | sombre | ok | 5 | 0 |
| reprendreRecit | 375 | clair | ok | 0 | 0 |
| reprendreRecit | 375 | sombre | ok | 0 | 0 |
| reprendreRecit | 768 | clair | ok | 0 | 0 |
| reprendreRecit | 768 | sombre | ok | 0 | 0 |
| reprendreRecit | 1280 | clair | ok | 0 | 0 |
| reprendreRecit | 1280 | sombre | ok | 0 | 0 |
| reprendreVoie1 | 375 | clair | écarts | 10 | 1 |
| reprendreVoie1 | 375 | sombre | écarts | 10 | 1 |
| reprendreVoie1 | 768 | clair | ok | 10 | 0 |
| reprendreVoie1 | 768 | sombre | ok | 10 | 0 |
| reprendreVoie1 | 1280 | clair | ok | 10 | 0 |
| reprendreVoie1 | 1280 | sombre | ok | 10 | 0 |
| reprendreVoie2 | 375 | clair | ok | 5 | 0 |
| reprendreVoie2 | 375 | sombre | ok | 5 | 0 |
| reprendreVoie2 | 768 | clair | ok | 5 | 0 |
| reprendreVoie2 | 768 | sombre | ok | 5 | 0 |
| reprendreVoie2 | 1280 | clair | ok | 5 | 0 |
| reprendreVoie2 | 1280 | sombre | ok | 5 | 0 |
| reprendreVoie3 | 375 | clair | écarts | 6 | 1 |
| reprendreVoie3 | 375 | sombre | écarts | 6 | 1 |
| reprendreVoie3 | 768 | clair | ok | 6 | 0 |
| reprendreVoie3 | 768 | sombre | ok | 6 | 0 |
| reprendreVoie3 | 1280 | clair | ok | 6 | 0 |
| reprendreVoie3 | 1280 | sombre | ok | 6 | 0 |
| tourCartes | 375 | clair | ok | 40 | 0 |
| tourCartes | 375 | sombre | ok | 40 | 0 |
| tourCartes | 768 | clair | ok | 40 | 0 |
| tourCartes | 768 | sombre | ok | 40 | 0 |
| tourCartes | 1280 | clair | ok | 40 | 0 |
| tourCartes | 1280 | sombre | ok | 40 | 0 |

