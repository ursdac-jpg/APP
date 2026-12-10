# Films des réglages (CV, grand aperçu, lettre) : liste des passages à montrer

Créé le 04/12/2026 (consigne 709, suites 2 et 3). Liste de contenu AVANT scénario : rien n'est écrit en scénario ni tourné tant que Denis n'a pas validé. Maquette : `docs/MAQUETTE_PLACEMENT_FILMS_CV_LETTRE_2026-12-04.html`.

Source des listes : le panneau réel de l'application (ouvert au navigateur le 04/12/2026 : « Créer un nouveau CV », « Voir les modèles »), le code du grand aperçu (`js/app.js`, `ouvrirGrandApercuPdf`) et le code de la lettre (`js/app.js`, `htmlCoordonneesDestinataireLettre`, `htmlGabaritCouleurLettre`).

Règles de voix : jamais de chiffre (le nombre de modèles change), jamais le mot « IA », pas de durée annoncée, mots simples, personnage fictif (Camille Martin), « votre texte ne change jamais » dit une fois. Chaque passage = un repère de la frise (`cle` de 40 signes au plus).

Les passages suivent l'ORDRE DE L'ÉCRAN, de haut en bas, pour que la personne retrouve à l'écran ce que le film vient de montrer.

## Film 1. « Voir les réglages du CV » (panneau de création, en haut) : 13 passages, environ 3 à 4 minutes

**Aller vite**
1. **Style rapide** : un clic compose un style complet ; les flèches pour annuler ou revenir. Graine du hasard fixée dans le navigateur de tournage seulement.
2. **Mise en page** : fait tenir sur une page ou remplit l'espace ; la zone « Ce que Mise en page a fait » ; les suggestions de mise en page.
3. **Choisir une ambiance** : sérieux, chaleureux, moderne, discret, nature, affirmé ; un clic règle couleur, titres, compétences, coins, traits, icônes ; « Annuler l'ambiance ».

**Choisir un modèle**
4. **Allure générale** : sobre, standard (la base libre), créatif.
5. **Les modèles** : familles du créatif (colonnes, bandeaux, cadres, formes), colonnes foncées, bandeaux, mélanges ; formes décoratives en transparence ; « Garder ce modèle ». (Matière : le film `richesse-modeles` déjà tourné.)

**Régler le contenu**
6. **Organisation du CV** : les options rapides (une ou deux colonnes, espaces, icônes, compétences en pastilles, couleurs liées).
7. **En-tête de CV** : titre sous le nom, phrase d'accroche (ou sans), coordonnées en ligne, photo (inclure, changer, retirer), « Régler l'en-tête » (taille, gras, italique).
8. **Compétences** : professionnelles et comportementales, lesquelles montrer, disposition, style, qualités attendues pour le poste.
9. **Expériences** : chronologique, par compétences ou mixte ; toutes ou les plus pertinentes ; niveau de détail ; place des dates.
10. **Formations et autres rubriques** : quelles formations montrer ; rubriques à afficher (logiciels, centres d'intérêt, langues, certifications, informations complémentaires).

**Régler la présentation**
11. **Mise en page et texte** : police, taille, espacements, marges, forme des compétences (pastilles, rectangles, texte), casse des titres, fond de la colonne.
12. **Format** : A4 une page, A4 complet, A4 essentiel, mini CV A5 portrait et paysage.
13. **Réglages avancés** : texte justifié, trait entre colonnes, coin coloré, petits carrés devant les coordonnées ; « Revenir au modèle de départ ». Fin : renvoi au grand aperçu (son propre film).

**Volontairement laissé de côté** : les détails de chaque carte (éditer une expérience mot à mot), « Boutons plus grands », le contenu de « Réglages supplémentaires » (il reprend les mêmes cartes). Les films « choisir un modèle » et « choisir ses rubriques » existent déjà : le film des réglages les touche en une phrase et ne les refait pas.

## Film 2. « Voir comment utiliser le grand aperçu » (tout en haut de la colonne d'outils) : 8 passages, environ 2 minutes

Corrigé le 04/12/2026 : la première liste décrivait l'ancien grand aperçu. L'écran réel (`ouvrirPleinEcranMaquette`, `modules/cv-pdf-html/cvPdfPleinEcranMaquette.js`) a une barre du haut et une colonne d'outils. « Style rapide » et « Mise en page » n'y sont plus : ils restent dans les réglages.

1. **Le CV en grand** : outils à gauche, CV entier à droite ; bouton « Revenir aux réglages » ; estimation du nombre de pages.
2. **Modifier le texte** : cliquer dans le CV et écrire.
3. **Régler l'en-tête** : glisser un bloc, tirer ses poignées, choisir une disposition de départ.
4. **Modifier les couleurs** : un clic sur un fond coloré du CV.
5. **Déplacer expériences et formations** : les glisser à la place voulue (missions comprises).
6. **Régler le corps du CV** : un clic sur le titre d'une rubrique ouvre ses réglages ; annuler le dernier réglage ; disposition automatique.
7. **Espacer les rubriques** : les deux colonnes, celle de gauche ou celle de droite ; remettre les espaces.
8. **Retirer** : missions, compétences, une rubrique ; annuler le dernier retrait ; tout remettre.

Mention d'une phrase : le Word n'a rien de tout cela (mise en page fixe). Le film `cv-pdf` (« enregistrer en PDF ») n'est pas dans cet écran. Sur téléphone, la même colonne s'ouvre par le bouton « Outils » : voir la section « Téléphone » ci-dessous.

## Film 3. « Voir les réglages de la lettre » (en haut du panneau de la lettre) : 8 passages, environ 2 minutes

1. **Le format** : feuille A4, ou message pour un courriel ; « texte à coller » quand un maximum de signes a été choisi.
2. **« Mise en page »** : fait tenir la lettre sur une page, ni trop petite ni trop serrée.
3. **Les gabarits** : sobre, en-tête et filet, colonne colorée, bandeau coloré, titre et informations.
4. **La couleur** : une pastille, « Par défaut », « Reprendre la couleur de mon CV ».
5. **Les options du gabarit** : avec « En-tête et filet », avec ou sans icônes, coordonnées en colonne ou en ligne.
6. **La police** : classique ou moderne (selon la décision sur la liste des polices).
7. **Vos coordonnées et le destinataire** : ce qui est imprimé en haut, à qui s'adresse la lettre.
8. **Word ou PDF** : avec la colonne colorée, le Word peut s'écarter du PDF ; l'enregistrement en PDF est recommandé.

## Points à trancher par Denis avant les scénarios
- Film 1 : un seul film de 13 passages avec frise (recommandé : la frise évite de tout regarder), ou deux films (« aller vite et choisir un modèle » / « régler le contenu et la présentation »).
- Film 2 : confirmer la mention du Word (la pipette n'existe plus dans cet écran).
- Film 3 : couleurs et polices de la lettre (idées de la maquette : les douze couleurs et les dix polices du CV) décidées avant le tournage, pour ne pas le refaire.

## Téléphone (mesures du 04/12/2026) : option B décidée par Denis le 04/12/2026
Décision : films 1 et 2 en deux versions (ordinateur et téléphone, même frise) ; lettre en une seule version. Réorganisation de l’écran du téléphone : chantier à part.

- Largeur 375 px : le panneau des réglages est une seule colonne d'environ 1450 px de haut, l'aperçu du CV vient dessous (environ 700 px), non collé à l'écran. Quand on touche un réglage, le résultat est hors de l'écran.
- Les films actuels se jouent à environ 309 x 224 px, soit environ 19 % de la surface d'un écran d'ordinateur : les textes du film sont illisibles.
- Le grand aperçu réel sur téléphone : « Agrandir le CV » et « Outils » dans la barre du haut.
- Le film unique à frise reste valable sur téléphone (la frise sert de sommaire), mais demande une version pensée pour le téléphone (plan serré, texte plus gros).

## État d'avancement (04/12/2026)
- Film 1 : scénario écrit, `docs/video_presentation/court/scenarios/reglages-cv.js` (clé `reglages-cv`, treize passages dans l'ordre de l'écran), essai à blanc passé sans erreur. Il part d'un dossier d'exemple rempli (comme le film « enregistrer en PDF ») : avec le CV d'exemple de « Nos modèles », les cartes Organisation, Compétences, Expériences, Formations et Autres rubriques sont cachées. Le passage « modèles » ne contient plus « Gardez-le » : « Garder ce modèle » n'existe que dans « Nos modèles de CV », pas dans le panneau de « Valider mon CV ». Pas encore tourné : voix à valider par Denis d'abord (une fois filmée, la voix ne se change plus sans tout refaire).
- Reste : scénarios films 2 (grand aperçu) et 3 (lettre), versions téléphone des films 1 et 2, tournage, installation, tests, ligne Nouveautés.
- Film 1 TOURNÉ et POSÉ le 04/12/2026 (3 min 02 s, treize repères) : `videos/gestes/reglages-cv.mp4`, entrée `reglages-cv` de `VIDEOS_GESTES`, posé dans `js/app.js` à la place de l'ancien film `mise-en-page` (même emplacement, en haut du panneau). Déclarations des anciens films `mise-en-page` et `richesse-modeles` retirées (fichiers mp4 et scénarios gardés pour l'instant : la maquette de l'aide `MAQUETTE_AIDE_AMPOULE_FENETRE_UNIQUE_2026-12-04.html` pointe encore vers `mise-en-page.mp4`). Pas de ligne Nouveautés : chantier pas terminé (films 2 et 3, versions téléphone).
- Frise (décision de Denis, 04/12/2026) : tous les numéros sur UNE seule ligne alignée, ordinateur et téléphone ; serrés ils se chevauchent, le numéro survolé ou touché grandit et passe devant ; au doigt, glisser le long de la ligne choisit le numéro le plus proche (relever le doigt l'ouvre). Plus de deuxième rangée. Le film lui-même reste trop petit sur téléphone (309 x 224 px) : version téléphone à faire (option B).
- Film 1, deuxième version du scénario (04/12/2026, suite 8 de la consigne 709) : quatorze passages (Formations et Autres rubriques séparés), infobulle expliquée dans Organisation, changement du nom de rubrique montré dans Compétences, options de chaque carte énumérées. Essai à blanc passé. À retourner après validation des textes par Denis ; le film posé actuellement est la première version (treize passages).
- Idée à étudier (consigne 709 suite 8, point c) : rappel vidéo dans chaque carte = extrait du film général (de l'instant du passage à celui du passage suivant), sans refilmer ; maquette avant code.
- Film 1, deuxième version TOURNÉE et POSÉE le 05/12/2026 : 3 min 42 s, quatorze repères (fichier videos/gestes/reglages-cv.mp4, libellé « 3 min 40 s »), tests verts. Remplace la première version (treize passages).
- Film 2, scénario écrit le 05/12/2026 : `docs/video_presentation/court/scenarios/grand-apercu.js` (clé `grand-apercu`, huit passages : Le CV en grand, Modifier le texte, Régler l’en-tête, Modifier les couleurs, Déplacer, Régler le corps du CV, Espacer les rubriques, Retirer). « Déplacer » montre un vrai glisser-déposer (message « Ordre modifié »). Essai à blanc passé sans erreur. Pas encore tourné : voix à valider par Denis. Reste ensuite : pose en haut de la colonne d’outils du grand aperçu (`modules/cv-pdf-html/cvPdfPleinEcranMaquette.js`), déclaration dans `VIDEOS_GESTES` et `films_sources.json`, tests.
- Film 2 TOURNÉ et POSÉ le 05/12/2026 (1 min 35 s, huit repères, voix Kokoro vérifiée : les huit fichiers de voix sont à 24 000 Hz) : `videos/gestes/grand-apercu.mp4`, entrée `grand-apercu` de `VIDEOS_GESTES`, ligne « Voir comment utiliser le grand aperçu » tout en haut de la colonne d'outils (`modules/cv-pdf-html/cvPdfPleinEcranMaquette.js`). Écart avec la maquette : la colonne d'outils ne fait que 300 px, le film y serait illisible ; une fois ouverte, la vidéo s'étale donc sur la zone du CV (règle CSS dans `css/mise-en-page-maquette.css`), la même ligne la referme (« Fermer la vidéo »). Sur téléphone (une colonne) elle reste sous la ligne, petite : version téléphone à faire (option B). Pas de ligne Nouveautés : chantier pas terminé (lettre, versions téléphone).
- Film 3, scénario écrit le 05/12/2026 : `docs/video_presentation/court/scenarios/reglages-lettre.js` (clé `reglages-lettre`, huit passages, essai à blanc passé). Lu dans le code réel (`js/app.js` `htmlGabaritCouleurLettre`, `htmlCoordonneesDestinataireLettre`, `modules/lettre-core/destinataireLettreCo.js`) : cinq gabarits (Sobre, En-tête et filet, Colonne colorée, Bandeau coloré, Titre et informations), six pastilles de couleur, trois polices. Emplacement prévu pour la ligne du film : tout en haut de la carte « La mise en page » de la lettre, avant la phrase « Choisissez la version du texte et le format » (`rectDoc('mise-en-page', …)`, js/app.js vers la ligne 26693, seulement pour la lettre). Pas encore tourné : voix à valider par Denis.
- Film 3 RETOURNÉ le 05/12/2026 (soir) après la décision 3 de Denis : la lettre passe à douze couleurs (six d'origine + Violet, Turquoise, Ocre, Prune, Brun, Olive), trois polices gardées ; la voix du passage « La couleur » dit « douze » (voix Kokoro vérifiée, huit fichiers à 24 000 Hz). Le texte ci-dessous décrit le tournage du matin (six pastilles).
- Film 3 TOURNÉ et POSÉ le 05/12/2026 (1 min 40 s, huit repères, voix Kokoro vérifiée : les huit fichiers de voix sont à 24 000 Hz) : `videos/gestes/reglages-lettre.mp4`, entrée `reglages-lettre` de `VIDEOS_GESTES`, ligne « Voir les réglages de la lettre » tout en haut de la carte « La mise en page » de la lettre seulement (js/app.js, `rectDoc('mise-en-page', …)`), vérifiée au navigateur (lettre : présente, entretien : absente), 4135 tests verts. Le film montre l'existant (cinq gabarits, six couleurs, trois polices). Reste dans ce chantier : versions téléphone des films 1 et 2, maquette des rappels par rubrique (question de Denis sans réponse), ligne Nouveautés quand tout sera fini.
- **Film 4, « Modèle, couleur, formes » (mode simple), TERMINÉ le 10/12/2026** : deux versions (ordinateur et téléphone) posées en haut du panneau ; phrase partagée sur les neuf pages de présentation, introduction et diaporama ; aide de l'ampoule à jour ; ligne dans les Nouveautés. Scénarios : `scenarios/choix-simple-cv.js` et `choix-simple-cv-tel.js`.

