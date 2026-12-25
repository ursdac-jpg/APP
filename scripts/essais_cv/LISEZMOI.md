# Essais des modèles de CV

Essais automatiques, dans un navigateur de test, sans serveur. Profils fictifs seulement (`profil.json`). Chantier : `docs/CHANTIER_VERIFICATION_TOTALE.md`, bloc 1.

Il faut Playwright dans le `node_modules` du dossier au-dessus du dépôt. Les résultats s'écrivent hors du dépôt (`CV_ESSAIS`, sinon le dossier temporaire du poste). `CV_APP` essaie une copie figée de l'application au lieu du dépôt (utile quand une autre fenêtre travaille).

- `node essaiModeles.js <court|moyen|charge|plein> 0 1 <une|complet|a5portrait|a5paysage> [modeles,separes] [maximum]` : chaque réglage de chaque modèle ; `-1` au maximum : la page de départ seulement. `MEP=1` essaie « Mise en page ».
- `node essaiCaches.js` (mêmes paramètres) : texte caché ou hors de la feuille.
- `node essaiGeste.js` : rejoue un seul réglage et photographie la page (`NOM`, `CLIC`, `VAL`).
- `node grandEssai.js 6` : tout, avec le CV moyen. `node grandPlein.js` : tous les modèles avec un CV complet (photo, formations, langues, loisirs, logiciels, certifications).
- `node tri.js <dossier de résultats> [combien]` : résume les signalements. « sans effet » et « absent » sont le plus souvent attendus ; « illisible » sur une colonne foncée se vérifie sur image.
