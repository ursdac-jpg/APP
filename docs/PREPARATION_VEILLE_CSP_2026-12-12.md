# Préparation de la veille du 15/12/2026 : le CSP après le 31/12/2026 ?

Préparée le 12/12/2026 (tâche `csp-apres-2026` de `outils/taches_programmees.json`, date estimée au 15/12/2026). Rien n'a été modifié dans la fiche.

## Ce qui est déjà établi

- La fiche `modules/comprendre-le-cadre/contenu/emploi/emploi-csp.md` dit : « prolongé, dans les mêmes conditions, jusqu'au 31 décembre 2026 » et renvoie à France Travail ou à l'employeur au-delà.
- Source de cette date : avenant n° 11 du 25/11/2025, agréé par arrêté du 24/12/2025, publié au Journal officiel le 28/12/2025.
- Recherche du 12/12/2026 : aucun avenant, arrêté ni communiqué de l'Unédic ne prolonge le CSP au-delà de 2026. Deux guides datés de novembre 2026 disent la même chose (aucune prolongation annoncée pour les licenciements engagés à partir du 01/01/2027). Aucune source officielle de décembre 2026 n'a été trouvée.

## Ce que ça veut dire pour le 15/12

L'an dernier, l'avenant a été signé le 25 novembre et agréé le 24 décembre. Cette année, rien n'est signé au 12/12. Le 15/12 donnera très probablement « rien de publié » : la réponse sûre n'arrivera qu'entre le 24 et le 31 décembre (arrêté d'agrément).

## Marche à suivre le 15/12 (dix minutes)

1. Ouvrir `https://www.unedic.org/actualites` : chercher « CSP » ou « sécurisation professionnelle ».
2. Ouvrir `https://www.service-public.gouv.fr/particuliers/vosdroits/F13819` : relever la date de vérification et la phrase sur la durée.
3. Chercher dans Légifrance « avenant n° 12 » ou « contrat de sécurisation professionnelle 2027 ».
4. Décider :
   - **Rien de publié (cas le plus probable)** : ne pas toucher le texte de la fiche ; ajouter une ligne dans `revisions` (« 15/12/2026 : aucune prolongation annoncée, à recontrôler après le 24/12 ») ; le contrôle du 29/12/2026 est déjà programmé (tâche `csp-apres-2026-controle-fin-decembre`).
   - **Prolongation publiée** : changer « 31 décembre 2026 » en la nouvelle date dans la phrase de la fiche, dans `revisions`, et dans la source `unedic-csp-prolongation-2026` ; relire le Lexique (mot « csp ») ; `npm test` ; ligne Journal.
   - **Fin du dispositif annoncée** : réécrire le paragraphe « prolongé » en « n'existe plus pour les licenciements engagés à partir du 01/01/2027 », garder la fiche pour les CSP en cours, passer `statut` en attente de décision de Denis.

## Texte prêt à l'emploi si rien n'est publié le 31/12

« Le CSP est prolongé jusqu'au 31 décembre 2026. Au-delà, aucune prolongation n'avait été publiée à la date de la dernière vérification : demandez à France Travail ou à votre employeur si le dispositif existe toujours à la date de votre licenciement. »

## Sources

- Unédic, actualité sur la prolongation jusqu'à fin 2026 : https://www.unedic.org/actualites/le-contrat-de-securisation-professionnelle-csp-prolonge-jusqua-fin-2026
- Unédic, fiche thématique CSP : https://www.unedic.org/la-reglementation/fiches-thematiques/contrat-de-securisation-professionnelle-csp
- Service-Public, F13819 : https://www.service-public.gouv.fr/particuliers/vosdroits/F13819
