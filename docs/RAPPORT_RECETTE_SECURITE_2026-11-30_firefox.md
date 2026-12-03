# Rapport de recette : sécurité des saisies et des fichiers (axe 5, moteur firefox, consigne 638), 30/11/2026

Essai : `node scripts/recette/essaiSecurite.js` (voir son en-tête pour la liste des essais T1 à T9). Navigateur de test sans serveur ni assistant en ligne. Sortie brute : `scripts/recette/sorties/2026-11-30/securite.json` (hors Git).

## Verdict de l'axe 5 : PASSE

- Seuil : aucun code piégé exécuté ni posé dans la page ; aucune disquette ou fichier mauvais qui fige l'écran, le vide ou pollue l'application ; un message simple à chaque refus quand c'est possible.
- Limite : jeu de codes piégés fixe (9 formes), navigateur Chrome sans fenêtre, réponses d'assistant simulées. Cela montre l'absence des défauts testés, jamais l'absence de tout défaut.

| Essai | Résultat | Détail |
|---|---|---|
| Préparation | info | session de départ obtenue (7612 caractères), clés du stockage :  |
| T0 témoin positif du détecteur | ok | codes injectés exprès dans la page : 1:vu, 2:vu, 4:vu, 5:vu, 6:vu, 8:vu |
| T1 disquette piégée, textes : session chargée | ok | la session piégée est bien dans l’application (l’essai est valable) |
| T1 disquette piégée, textes : code piégé | ok | aucun code exécuté ni posé sur 69 pages |
| T1 disquette piégée, textes : erreurs JS | ok | 0 erreur(s) JS pendant la visite de 69 pages |
| T1 disquette piégée, textes : application debout | ok | la page répond encore |
| T2 disquette piégée, toutes valeurs : session chargée | ok | la session piégée est bien dans l’application (l’essai est valable) |
| T2 disquette piégée, toutes valeurs : code piégé | ok | aucun code exécuté ni posé sur 69 pages |
| T2 disquette piégée, toutes valeurs : erreurs JS | ok | 0 erreur(s) JS pendant la visite de 69 pages |
| T2 disquette piégée, toutes valeurs : application debout | ok | la page répond encore |
| T3 réponse d’assistant piégée : code piégé | ok | aucun code exécuté ni posé (parcours joué jusqu’aux lettres, puis 69 pages) |
| T4 champs de saisie : code piégé | ok | aucun code exécuté ni posé après saisie dans les champs de 69 pages |
| T4 champs de saisie : erreurs JS | ok | 0 erreur(s) JS (premières : ) |
| T5 adresse de la page | ok | 7 adresses piégées : aucune exécution, l’accueil s’affiche à chaque fois |
| T6 disquette abîmée : fichier vide | ok | message : « Fichier invalide : ce n'est pas un fichier de session JSON valide. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : pas du JSON | ok | message : « Fichier invalide : ce n'est pas un fichier de session JSON valide. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : null | ok | message : « Fichier invalide : aucune session reconnue dans ce fichier. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : liste vide | ok | message : « Fichier invalide : aucune session reconnue dans ce fichier. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : objet vide | ok | message : « Fichier invalide : aucune session reconnue dans ce fichier. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : dossier = texte | ok | message : « Fichier invalide : la session de ce fichier est abîmée (les informations du dossier n’ont pas la bonne forme). » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : dossier = liste | ok | message : « Fichier invalide : la session de ce fichier est abîmée (les informations du dossier n’ont pas la bonne forme). » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : historique = texte | ok | message : « Fichier invalide : la session de ce fichier est abîmée (l’historique des pages n’a pas la bonne forme). » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : page = __proto__ | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : page = constructor | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : page = toString | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : pollution du prototype (racine) | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : pollution du prototype (dossier) | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : modulesEtat = texte | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : modulesEtat = liste | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : accordéons = texte | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : page = nombre | ok | message : « Fichier invalide : la session de ce fichier est abîmée (la page de reprise n’a pas la bonne forme). » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : historique = liste de mauvais types | ok | message : « Fichier invalide : la session de ce fichier est abîmée (l’historique des pages n’a pas la bonne forme). » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : marque d’ordre d’octets (BOM) devant le JSON | ok | aucun message / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : JSON imbriqué sur 20 000 niveaux | ok | message : « Fichier invalide : ce n'est pas un fichier de session JSON valide. » / 2 s / erreurs JS : 0 |
| T6 disquette abîmée : très gros fichier (30 Mo) | ok | aucun message / 3 s / erreurs JS : 0 |
| T6 disquette abîmée : contenu binaire | ok | message : « Fichier invalide : ce n'est pas un fichier de session JSON valide. » / 2 s / erreurs JS : 0 |
| T7 photo : faux fichier image (du texte nommé .png) | ok | message : « Impossible de lire cette image, essayez-en une autre. » |
| T7 photo : image vide (0 octet) | ok | message : « Impossible de lire cette image, essayez-en une autre. » |
| T7 photo : PDF au lieu d’une image | ok | message : « Merci de choisir un fichier image (JPG, PNG...). » |
| T7 photo : image SVG avec un script | ok | fenêtre de cadrage ouverte ou aucune réponse |
| T7 photo : image énorme (40 Mo d’octets au hasard) | ok | message : « Impossible de lire cette image, essayez-en une autre. » |
| T7 fichier de partage « Bien utiliser l’IA » (8 contenus) | ok | erreur « illisible » ; erreur « illisible » ; erreur « autre » ; erreur « illisible » ; erreur « autre » ; erreur « illisible » ; erreur « autre » ; erreur « autre » |
| T8 stockage piégé : session sauvegardée piégée (11 clés) | ok | erreurs JS au chargement : 0 |
| T8 stockage piégé : codes piégés (11 clés) | ok | erreurs JS au chargement : 0 |
| T8 stockage piégé : texte quelconque (11 clés) | ok | erreurs JS au chargement : 0 |
| T8 stockage piégé : valeurs de mauvais type (11 clés) | ok | erreurs JS au chargement : 0 |
| T8 stockage piégé : très long (11 clés) | ok | erreurs JS au chargement : 0 |
| T9 lien externe dans app.js | info | 17 liens « _blank », 17 « noopener », 3 ligne(s) « _blank » sans « noopener » sur la même ligne (ce sont des window.open d’assistant, suivis de opener = null ; le balayage des pages T1 et T4 contrôle les liens réellement affichés) ; eval( : 0, new Function( : 0, document.write : 1, innerHTML : 128 |
