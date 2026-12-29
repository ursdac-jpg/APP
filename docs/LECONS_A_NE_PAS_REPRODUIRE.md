# Leçons et erreurs à ne pas reproduire — checklist vivante

Document de travail, à consulter **avant** de commencer tout nouveau chantier ou module, et à enrichir chaque fois qu'une erreur, une régression, ou une incompréhension se répète d'un module à l'autre. Créé le 2026-08-24 à la demande de Denis, qui a remarqué que certaines erreurs corrigées un mois donné réapparaissaient dans un module suivant.

But : moins de temps perdu à corriger deux fois la même chose, une meilleure compréhension mutuelle entre Denis et l'assistant qui code, une cohérence réelle entre tous les modules de l'application.

**Règle d'usage** : avant de concevoir ou coder un nouveau module, relire cette liste. Dès qu'une nouvelle erreur récurrente ou un malentendu est identifié, l'ajouter ici tout de suite, avec la date.

**Voir aussi `docs/TACHES_VALIDEES.md`** : suivi commun à toute IA du dépôt des tâches de code validées avec Denis, avec un système `[CLOS]`/`[À FAIRE]` pensé pour éviter de relire ou re-vérifier ce qui est déjà fait (voir la Règle 8 de la section 10 ci-dessous, sur laquelle ce système s'appuie directement).

---

## 0bis. Qualité du français écrit - règle non négociable, à lire en premier

**Rencontré le 2026-08-27** : toute la maquette "Porte d'entrée" (des dizaines de textes visibles, titres, boutons, messages) avait été rédigée sans un seul accent - y compris des phrases recopiées mot pour mot depuis le vrai texte déjà validé de l'application (ex. le texte de Confidentialité). Cause identifiée : un réflexe de prudence légitime pour UN cas précis (éviter la corruption de caractères spéciaux constatée sur des tracés SVG récupérés via un outil - voir la section 9.19 ci-dessous) s'est généralisé par erreur à tout le texte de la maquette, sans jamais être corrigé ni même remarqué avant que Denis ne le signale. Denis a été explicite sur la gravité : "j'ai cru qu'on allait faire quelque chose de grave" et un rappel fort - une seule faute visible, pour un professionnel qui utilise l'IA, fait tomber la crédibilité de toute la conception à zéro.

**Règle, sans exception, à vérifier à chaque écrit, correction, édition, création de page** : toujours en français, orthographe et grammaire correctes, **tous les accents présents** (é, è, ê, à, ù, ô, ç, œ...), vocabulaire professionnel mais accessible au public cible de l'application (fragilité numérique, confiance en soi fragile), formulation sans ambiguïté. Aucune tolérance, même dans une maquette de travail, même dans un commentaire de code, même dans un contenu "provisoire" - un texte non accentué n'est jamais un raccourci acceptable, quelle qu'en soit la raison technique invoquée. Avant de considérer un texte terminé, le relire spécifiquement pour les accents manquants, surtout si une partie du code (regex, normalisation, contournement d'un bug d'encodage) a nécessité de manipuler du texte en ASCII à un moment - ce risque de contamination doit rester strictement localisé au code technique concerné, jamais s'étendre au texte visible.

**Ajout 2026-08-29** : des chaînes visibles sans accents peuvent déjà traîner dans le code, surtout dans les branches d'état vide / d'erreur / de repli, moins souvent relues. Exemple corrigé ce jour : `« Aucun resultat pour ... »` dans le rendu de la barre de recherche de l'accueil (`rendreResultatsRechercheERIP`). **Réflexe** : dès qu'on croise une de ces chaînes en travaillant à côté, la corriger (accents + guillemets français `« »`), comme pour le tiret long.

**Précision ajoutée le 2026-08-27, à la demande explicite de Denis** : cette exigence vaut **identiquement pour une maquette de travail que pour une vraie page de l'application** - pas de rigueur "allégée" sous prétexte que ce n'est "qu'une maquette". Raison donnée par Denis : le texte d'une maquette est souvent recopié tel quel dans le vrai code une fois validé ("on va l'acter comme étant définitif") - un raccourci pris "pour aller plus vite" sur une maquette peut donc se retrouver directement en production, sans jamais être revu. Aucune différence de standard entre les deux.

## 0. Nom de l'application

**"ERIP" n'est PAS le nom de l'application.** C'était un nom provisoire, emprunté par Denis au module 2 du dispositif "ÉRIC" pendant son stage - jamais un vrai nom de produit choisi pour ce projet.

**Nom retenu par Denis le 2026-08-26 : APP**, pour "Assistant Parcours Professionnel" - trouvé pendant la discussion sur le texte "Cette application ne demande jamais de compte..." de la maquette d'accueil du module Repères (clin d'œil volontaire à l'APP, "Analyse de Pratiques Professionnelles", sujet d'une présentation de Denis pendant sa formation). Le `<title>` actuel de `index.html` ("Assistant Parcours Professionnel") correspond déjà au sens complet du sigle - reste à décider où et comment faire apparaître "APP" concrètement dans l'app (pas encore tranché avec Denis, ne rien changer sans confirmation explicite). Dans le code et la documentation interne, "ERIP"/"l'app"/"le site" restent des raccourcis déjà très répandus dans l'historique du projet - à remplacer progressivement par "APP" une fois le nom confirmé et son intégration décidée, jamais en texte visible par un utilisateur d'ici là sans y penser explicitement.

## 1. Cohérence visuelle et ergonomie

- **Des boutons, jamais des lignes de texte cliquables.** Plus lisible, plus beau, plus clair pour un public peu à l'aise avec l'informatique. **Attention : la classe Bootstrap `btn-link` viole cette règle même si l'élément est un vrai `<button>`** - visuellement, elle ressemble exactement à un lien texte souligné, ce qui trompe l'oeil malgré la balise correcte. Rencontré à nouveau le 2026-08-25 (Cohérence transversale, boutons "Passer cette étape"/"Annuler et choisir un fichier"). Toujours utiliser un style bordé/rempli (`btn-outline-secondary`, `btn-secondary`...), jamais `btn-link`, pour un bouton d'action - même petit, même secondaire.
  - **Autre variante du même piège, rencontrée le 2026-08-25 (module Repères)** : un vrai `<button>`, avec une classe CSS PERSONNALISÉE (`.reperes-picker-annuler`, `.reperes-lien-tout`) qui n'avait en réalité AUCUNE règle CSS écrite nulle part - le bouton hérite alors du style par défaut du navigateur ou d'un reset global de l'app, qui peut aussi bien ressembler à un lien texte que `btn-link`. **Après avoir créé une classe CSS dédiée pour un bouton, vérifier qu'une règle CSS existe réellement pour cette classe** (grep le nom de la classe dans `css/style.css`) - une classe non stylée est un piège aussi silencieux qu'une mauvaise classe Bootstrap.
- **Couleur cohérente selon le type d'élément**, sur tous les écrans de l'application : une recommandation (à lire/décider) et une action de correction (à appliquer concrètement) ne doivent pas se confondre visuellement - garder la même logique de couleur partout, pas une couleur différente réinventée à chaque nouvel écran.
- **Palette de référence à réutiliser partout** (déjà construite dans le Bilan, `BILAN_COULEURS_STATUT_PREPARATION`, `js/app.js`) : vert = point fort/bien démontré/aligné, ambre = absence/manque/à enrichir (pas une erreur, juste un vide), rouge = incohérence/contradiction/duplication gênante. Toujours via les variables CSS déjà prévues (`--success-*`, `--danger-*`...), jamais des teintes fixes en dur - ces variables s'adaptent déjà au mode sombre ET au daltonisme (voir commentaire dans le code, `js/app.js` ~ligne 12306). Ne jamais réinventer une nouvelle palette pour un nouveau module : reprendre celle-ci telle quelle.
- **Texte des boutons court, clair, cohérent d'un écran à l'autre** - éviter qu'un même type d'action porte un intitulé différent selon l'écran où on se trouve.
- Avant de livrer un nouvel écran, le comparer visuellement aux écrans déjà existants du même type (fenêtre ERIP, panneau, rapport...) pour vérifier qu'il n'invente pas silencieusement une nouvelle convention.
- **Raccourci de dictée vocale : toujours `Windows + H`, en gras d'un bloc, insécable.** Rencontré le 2026-08-31 : 8 emplacements de l'app le mentionnaient sous des formes mélangées (« Win + H », « touches Windows et H »), avec un gras incohérent. Convention fixée par Denis : tout texte qui parle de la dictée écrit **exactement** `<strong><span style="white-space:nowrap;">Windows + H</span></strong>` - jamais abrégé, jamais en graisse normale, jamais coupé en fin de ligne. À vérifier sur tout nouveau module / écran / correction, au même titre que les accents (§0bis) et le tiret court. Détail : `docs/TACHES_VALIDEES.md`, section « Autres tâches en attente ».
- **Jamais garder un mécanisme (bouton, badge, champ d'état) par habitude ou parce qu'il est déjà codé.** Rencontré le 2026-08-25 (module Repères) : "prêt à en parler" (état privé/partagé) et "Discuté" existaient depuis longtemps, mais Denis a demandé de justifier concrètement leur utilité avant de les garder dans la nouvelle architecture - vérification dans le code (grep) : ces champs n'étaient lus NULLE PART ailleurs que par leur propre badge/bouton/filtre, conçus à l'origine pour un partage bénéficiaire → CIP jamais devenu possible techniquement. Aucun argument solide trouvé, retirés entièrement (champs, badges, boutons, filtre). **Règle** : pour tout mécanisme dont on doute de l'utilité, chercher dans le code un usage concret AILLEURS que son propre affichage - s'il n'y en a pas, ce n'est pas neutre à garder. Pour un public en fragilité numérique, un contrôle sans effet visible ailleurs coûte de la confusion pour rien, ce n'est jamais un simple "au cas où".
- **Toute fenêtre ou panneau doit toujours offrir un moyen visible de la fermer/quitter**, jamais seulement un second clic sur l'icône qui l'a ouverte (geste peu évident une fois le regard porté sur le panneau lui-même, pas sur l'icône d'origine). Rencontré 2 fois séparément (Carnet, puis Repères/Journal de parcours le 2026-08-25) : Denis a signalé l'absence de croix de fermeture comme une sensation d'être "prisonnier" du panneau. Toute nouvelle fenêtre/panneau doit recevoir sa croix dès sa conception, même mécanisme que `.carnet-panneau-fermer`/`.reperes-journal-fermer` - jamais après coup, sur signalement.

- **Jamais un bloc de texte qui tombe d'un coup sur un écran de rapport/résultat.** Toujours découper en chapitres/sous-chapitres repliés par défaut (accordéons), avec une courte description visible et le détail complet seulement au clic. La personne doit pouvoir choisir la quantité d'information qu'elle veut voir, et dans l'ordre qu'elle préfère (certains veulent commencer par les points forts, d'autres par les points faibles) - jamais un ordre de lecture imposé. Ce principe existe déjà en partie dans le rapport du Bilan (accordéons par axe). S'applique à tout écran de rapport/résultat, pas seulement au Bilan. Ne concerne que l'AFFICHAGE d'un diagnostic déjà produit - une étape de correction/validation séquentielle (un pas après l'autre) reste un cas différent, avec sa propre justification, pas concernée par cette règle.

### 1sexies. Animations et pulses : jamais de risque photosensible, intensité et distance IDENTIQUES partout

**Signalé plusieurs fois par Denis, formalisé le 2026-08-28 ("j'ai l'impression que je vais faire une crise d'épilepsie").** C'est un vrai sujet de sécurité (photosensibilité), pas une question de goût.

**Règles :**
1. **Jamais rien qui clignote vite ou fort.** Pas de cycle sous ~1,5 s pour une animation qui tourne en continu, jamais de flash de contraste brutal, jamais de changement de taille marqué (`transform: scale`) sur une animation infinie.
2. **Intensité, distance ET couleur uniformes sur TOUTE l'application.** Standard : tout pulse est un anneau `box-shadow` qui part de `color-mix(in srgb, var(--accent) 40%, transparent)` et s'étend à `8px`, sans grossissement. **Décision Denis 2026-08-31 : une SEULE couleur de pulse = l'accent du thème (`var(--accent)`, bleu par défaut, suit la couleur d'accent et le mode daltonien).** Les anciennes couleurs porteuses de sens (jaune = perdu, gris = sauvegarde, vert = non sauvegardé) sont abandonnées : sur fond blanc à côté d'une icône bleue elles juraient, et une couleur unique se repère plus facilement et reste cohérente avec la charte. Keyframe unique `pulseAccentPersistant` (`css/style.css`). **Toute nouvelle animation de pulse reprend ce standard tel quel.** Une intensité/distance/couleur différente n'est admise que si Denis l'a explicitement demandée pour ce cas précis.
3. **Aucun pulse infini.** Standard en place (2026-08-28) : cadence `1.8s`, borné à `6` répétitions (≈ 10 s), puis l'animation s'arrête d'elle-même. Un pulse tourne aussi jusqu'à la première interaction (survol/clic) si le JS le retire à ce moment-là. Les quelques pulses bornés plus courts ou plus longs (5 s, 15 s) ont été réglés explicitement avec Denis pour leur contexte précis - ne pas les uniformiser sans lui demander. Jamais `infinite` sur un pulse (le seul `infinite` légitime restant est le spinner de chargement `demo-video-tourner`).
4. **Respecter `prefers-reduced-motion`.** Une règle globale existe en fin de `css/style.css` (ajoutée le 2026-08-28) - ne jamais la contourner avec un `!important` sur une animation.
5. Avant d'ajouter une animation quelconque : `grep "@keyframes"` dans `css/style.css` et les CSS de modules pour voir le standard réel et s'y conformer, jamais réinventer une courbe/intensité.
6. **Un seul élément pulse à la fois sur l'écran, jamais deux, jamais cinquante.** Plusieurs pulses simultanés = perturbant et illisible (on ne sait plus où regarder). Dès qu'un système peut faire pulser plus d'un élément, il faut un **ordre de priorité explicite** : le pulse le plus prioritaire s'affiche, les autres se suspendent tant qu'il est actif. **Fait pour l'accueil le 2026-09-01** (`js/app.js`, commit `722b972`) : coordinateur `_pulsePersistantDemander(btnId, classe, dureeMs, priorite)` / `_pulsePersistantLiberer(btnId)` / `_pulsePersistantViderTout()`. Priorité des 3 boutons du haut : **disquette (2) > aide/ampoule (1) > préférences/œil (0)**. L'infobulle « i » d'un panneau de carte ouvert passe devant tout (`brancherInfoCarteAccueil` appelle `_pulsePersistantViderTout()`). **Tout nouveau pulse persistant DOIT passer par ce coordinateur**, jamais un `classList.add('aide-pulse-…')` + `setTimeout` isolé. Pour les pulses ponctuels d'un autre contexte : toujours se demander « qu'est-ce qui pulse déjà ailleurs à ce moment-là ? ».

## 1bis. Un prompt par module, jamais un prompt fourre-tout

**Ne jamais fusionner les consignes de plusieurs modules dans un seul prompt IA, même si ça semble économiser un aller-retour.** Un prompt trop long/trop chargé fait que l'IA laisse tomber une partie des consignes, surtout celles situées vers la fin - pas une théorie, un fait déjà vérifié deux fois :
- Le prompt V3 (fusion diagnostic+extraction du Bilan) a été testé, déployé, puis retiré le jour même : en usage réel, l'IA ne produisait pas toujours le bloc extraction malgré la consigne explicite.
- Décision prise le 2026-08-25 pour le chantier Cohérence transversale : plutôt que d'ajouter toute l'analyse croisée CV/lettre/entretien dans `prompts/bilan-v1.md` (déjà dense, 9 axes + un schéma JSON strict), un prompt entièrement séparé a été créé pour ce nouveau module.

**Règle pour tout futur module qui a besoin d'une analyse IA** : lui donner son propre prompt dédié, même si une partie du raisonnement ressemble à un prompt déjà existant. On peut s'inspirer d'un prompt existant (structure, ton, contraintes de style comme "jamais de tiret long"), mais jamais le réutiliser tel quel en y ajoutant des sections supplémentaires. Un prompt focalisé sur une seule mission reste fiable ; un prompt qui essaie de tout faire à la fois perd en fiabilité, même si chaque instruction individuelle est correcte.

## 1ter. Deux types de messages, jamais confondus

Un message destiné à **Denis** (dans le chat) et un message destiné à **une autre IA** (un brief à relayer) ne sont pas le même exercice :

- **Pour Denis** : court, clair, sans mot technique non expliqué. Denis n'est pas développeur/ingénieur/codeur - il porte ce projet par passion, avec une vision produit large mais pas un métier technique. S'il veut plus de détail, il le demande lui-même.
- **Pour une autre IA** (un brief que Denis va copier-coller ailleurs) : peut être long, précis, technique - Denis ne le lit pas en profondeur, il le relaie tel quel.

**Règle** : avant d'écrire une réponse pendant la conception d'un module, se demander à qui elle s'adresse. Ne jamais mélanger les deux dans un seul message.

**Confirmation explicite, jamais silencieuse** : quand Denis donne une consigne (y compris une consigne générale, pas seulement une tâche de code), la confirmer explicitement une fois appliquée - jamais juste l'appliquer en silence et enchaîner sur autre chose. Sans ça, Denis ne sait pas si la consigne a été lue, comprise, déjà faite, ou ignorée - il redemande alors inutilement, ce qui interrompt le travail en cours pour rien.

### 1quater. Ajouter une route vers un module autonome casse les tests Node si le stub DOM n'est pas mis à jour

Rencontré le 2026-08-25, chantier Cohérence transversale : `js/app.js` référence directement `pageXxx` (une fonction vivant dans le fichier `<script>` du nouveau module, jamais dans `app.js` lui-même) dans l'objet littéral `routes`. Sous Node, `require()` ne fait jamais fuiter les fonctions d'un module vers le scope global (contrairement à un `<script>` navigateur) - `tests/_domStub.js` stub donc explicitement `pageReperes`/`pageCarnet`/`pageLexique` en fonctions vides pour permettre aux tests qui font `require('../js/app.js')` de fonctionner.

**Règle** : chaque fois qu'une nouvelle entrée `'nom-route': pageXxx` est ajoutée à `routes` (`js/app.js`) pour un module dont la fonction de page vit dans un autre fichier, ajouter aussi `pageXxx` à la liste stubée dans `tests/_domStub.js` - sinon tous les tests qui chargent `js/app.js` sous Node échouent d'un coup (`ReferenceError: pageXxx is not defined`), sans rapport apparent avec le code réellement testé.

## 1quinquies. Un style repris d'un brouillon précédent sans y repenser n'est pas un choix, c'est un oubli qui coûte cher à retrouver

Rencontré le 2026-08-27, maquette "Porte d'entrée" : les boutons "Confidentialité de vos données" et "Retour sur votre expérience" avaient un style gris discret (`.bouton-pied`), alors que les 5 icônes persistantes juste au-dessus avaient été rendues bleues et cohérentes le même jour. Aucune des deux couleurs n'était un vrai choix pensé pour CETTE version - le gris venait d'un style "bouton discret" créé dans une maquette antérieure de la même session (`Boussole`), recopié par habitude sans se demander s'il convenait encore une fois le reste de la page passé au bleu cohérent. Denis a posé une question toute simple ("est-ce un choix délibéré, et si oui pourquoi ?") qui a suffi à révéler qu'il n'y avait pas de vraie justification - seulement une inertie.

**Règle** : chaque fois qu'un style est copié depuis un écran ou une maquette précédente (même dans la même session), se demander explicitement s'il reste justifié dans le nouveau contexte, plutôt que de le recopier par réflexe parce que "ça a déjà cette forme ailleurs". Un style non réévalué n'est pas un choix de conception, même s'il finit par ressembler à un choix a posteriori - dès qu'on ne peut pas expliquer POURQUOI un élément est différent des autres, c'est probablement un oubli, pas une décision, et il faut le traiter comme tel : le corriger, pas le justifier après coup.

## 2. Navigation

- **Le bouton "Retour" doit toujours ramener à l'écran précédent, jamais à l'accueil.** Point de vigilance identifié comme non résolu de façon générale : `barreNavigation()` (`js/app.js`) utilise aujourd'hui une destination codée en dur par écran plutôt qu'un vrai historique, alors qu'un historique réel existe déjà techniquement (`history.pushState`/`popstate`, câblé seulement à la flèche du navigateur). Un correctif local existe dans le Bilan, la portée globale reste à traiter (voir `docs/ETAT_DES_CHANTIERS.md`, section 3, "RC-03"). **Pour tout nouvel écran créé : vérifier explicitement que son bouton Retour ramène bien à l'écran d'où l'on vient, pas à un écran fixe par défaut.**
  - **Rencontré à nouveau le 2026-08-25** : tous les écrans du module Cohérence transversale (1er ET 2e prompt) appellent `barreNavigation('cv', ...)` telle quelle, donc "Retour" ramène systématiquement à l'accueil (page CV), jamais à l'écran précédent du parcours - repéré par Denis sur l'écran "Choisissez votre assistant" de l'entretien avancé, alors qu'un bouton dédié juste à côté ("Retour au rapport") faisait déjà correctement la bonne action. `options.onclickPrecedent` (déjà prévu dans `barreNavigation()`, déjà utilisé par `pageResultats()`) permet de remplacer la destination par défaut - à utiliser systématiquement dans un module à plusieurs écrans internes, jamais laisser la valeur par défaut `'cv'` sans y réfléchir explicitement pour chaque écran.
  - **Variante « boucle infinie », rencontrée sur « Co-construire ma lettre » (corrigée 2026-09-07) PUIS sur « Regard recruteur » (corrigée 2026-09-08, même patron).** Dans un module famille 2, le bouton « Retour » de la barre du bas et le bouton « Revoir la présentation » ne doivent PAS partager la même fonction. « Revoir la présentation » ouvre la page d'intro **en mode détour** (dont le propre « Retour » / « Revenir au module » renvoie *dans* le module) : si « Retour » appelle aussi cette fonction, les deux boutons se pointent l'un l'autre et on ne peut plus reculer jusqu'à l'accueil. **Règle** : un seul `xxxRetour()` / `xxxAllerVersPrecedent()` partagé par la barre du bas ET (s'il existe) le bouton contextuel, qui recule **d'un cran à la fois** ; depuis le tout premier écran de travail, il ouvre la présentation **en mode NORMAL** (pas détour), pour que le « Retour » de la présentation continue ensuite vers l'accueil de la carte. `xxxRetourVersPresentation()` (détour) reste réservé au SEUL bouton « Revoir la présentation ». Patron correct de référence : `_comprendreLesChiffresAllerVersPrecedent()`, `_coLettreRetourIntro()`, `regardRecruteurRetour()`.
    - **Balayage complet le 2026-09-09** (demande de Denis, « regarder partout »). La MÊME boucle existait encore, non corrigée, dans **9 modules** : la famille 1 (`Lexique`, `Carnet`, `Repères` - la barre du bas de l'unique écran de travail appelait `xxxRevoirPresentation()` / `_reperesForcerAccueil = true`, détour), la famille 2 (`Analyser ma candidature`, `Cohérence de mon dossier`, `Comparer mes pistes`, `Découvrir mes compétences`) ET les deux modules de « Se tenir informé » (`Comprendre le cadre`, `Comprendre les chiffres` - depuis l'accueil du module, `_xxxAllerVersPrecedent()` appelait `_xxxRevoirPresentation()`, détour). Toutes corrigées le même jour, même patron : nouvelle fonction `xxxRetour()` sur la barre du bas → présentation en mode **normal**. Cas particuliers : `Repères` et `Cohérence` réutilisaient un seul drapeau pour deux intentions (détour de consultation VS vrai recul) → il a fallu **ajouter un second drapeau** (`_reperesRetourAccueil`, `_ctRetourAccueil`), consommé une seule fois par le dispatcher, pour que la présentation s'affiche en mode normal sans toucher au flag du détour. `Bilan` : `_etatBilan.voirIntro` est passé de booléen à `'detour'` | `'normal'`. Pour `Comprendre le cadre` / `Comprendre les chiffres`, un seul drapeau (`_comprendreLeCadreDetourPresentation` / `_comprendreLesChiffresDetourPresentation`) suffisait : `xxxRetour()` le met à `false` avant de naviguer vers la présentation, `_xxxRevoirPresentation()` le met à `true`. **Modules déjà corrects avant ce balayage** : Co-construire ma lettre, Préparer un entretien, Regard recruteur, ATS. **La portée globale de cette variante est donc traitée** - mais rester vigilant sur tout nouveau module à page d'introduction.

## 3. Aide contextuelle et bouton guide

- Tout nouvel écran/fenêtre doit recevoir une entrée dans `AIDE_PAGES`/`AIDE_FENETRES` (`js/app.js`), avec le même ton simple et rassurant que les entrées déjà écrites - ce n'est pas automatique, il faut y penser explicitement à chaque nouvel écran, ce n'est pas toujours fait.
- Le bouton d'aide fixe/flottant doit rester actif et pertinent sur tout nouvel écran, pas seulement sur les écrans déjà couverts par le chantier "aide contextuelle toutes fenêtres" (2026-08-03).
- Aide (ampoule), chantier du 2026-10-15 : (1) un texte d'aide qui nomme des étapes de barre ou des encadrés doit reprendre les libellés EXACTS de l'écran (constantes `*_NAV_ETAPES`) : 5 textes divergeaient. (2) La visite guidée posait le halo avant la fin du défilement fluide : hors écran, hauteur nulle, sur toute page longue (corrigé, `afficherEtapeVisiteGuidee`). (3) Une visite « vide » à l'ouverture vient souvent d'une page de présentation sans étape propre (Repères, Cohérence) : toute page d'accueil de module a ses étapes. (4) Un sélecteur « mort » dans un balayage automatique n'est pas forcément mort : contrôler dans l'état réel (clic, département choisi, module fermé au public).

## 4. Suivi d'usage (Umami)

- Toute nouvelle action importante (ouverture d'un écran, validation d'une étape, acceptation/rejet d'une proposition IA...) doit recevoir un événement Umami, sur le même modèle que les événements déjà en place. Facile à oublier en codant une fonctionnalité, à vérifier systématiquement avant de considérer un module terminé.

### 4bis. Un champ créé mais jamais réellement branché jusqu'au bout

Rencontré le 2026-08-25, pendant le chantier Cohérence transversale : un nouveau champ (`siteEntreprise`) a été exposé côté lecture de données, mais la zone de saisie qui devait l'alimenter n'était reliée nulle part - la donnée existait, mais n'arrivait jamais réellement jusqu'au prompt envoyé à l'IA.

**Règle** : après avoir créé ou exposé un nouveau champ de saisie, une nouvelle donnée lue, ou une nouvelle zone de texte, **vérifier explicitement toute la chaîne jusqu'au bout** - pas seulement que le champ existe et se lit correctement, mais qu'il est bien utilisé par le consommateur final (le prompt envoyé à l'IA, ou l'écran qui l'affiche). Un champ exposé mais jamais consommé plus loin est une fausse impression de fonctionnalité.

## 5. Zéro régression, en particulier aux points de connexion

- Le risque le plus concret n'est pas dans un module isolé, mais **au moment où on le branche à l'existant**. Exemple réel déjà rencontré : la collision entre le Bilan et l'ancien module IA de la page Action, qui effaçait silencieusement des corrections déjà faites (corrigé, commit `603f002`). **Chaque fois qu'un nouveau module lit ou écrit une donnée déjà utilisée ailleurs dans l'app, vérifier explicitement qui d'autre lit/écrit cette même donnée, pas seulement tester le nouveau module isolément.**
- Toujours tester dans un vrai navigateur avant/après, jamais se contenter d'une relecture de code (règle déjà ancienne, toujours valable).

## 6. Écriture

- Toujours en français correct, avec tous les accents, jamais d'anglicisme ni de mot compliqué - le public cible a une compréhension parfois fragile, la simplicité n'est pas optionnelle.
- **Jamais de tiret long/cadratin (—) ni de double-tiret (--)** dans un texte visible, ni dans le code/les commentaires. Toujours le tiret court (-). Règle déjà appliquée sur tout le dépôt (sweep terminé 2026-08-04), mais à respecter systématiquement dans tout nouveau texte écrit.
- **Toujours le nom complet "lettre de motivation" et "préparation d'entretien d'embauche" dans les textes visibles par la personne** (règle posée le 2026-08-25, chantier Cohérence transversale) - jamais raccourci en "lettre" ou "entretien" seuls. Raison donnée par Denis : ces raccourcis sont un vocabulaire de conseiller ("pour aller plus vite"), pas celui d'un bénéficiaire qui découvre l'outil - la précision aide à comprendre de quoi on parle réellement. Exception : "CV" reste "CV" (déjà un raccourci compris de tous, contrairement aux deux autres). Vérifier ce point à chaque nouveau texte, pas seulement au moment de l'écrire une première fois - facile à oublier en cours de route.
- **Mettre en gras les mots qui désignent une fonctionnalité concrète qui aide la personne** (règle posée le 2026-08-25, chantier Cohérence transversale, à partir de "dictée vocale"/"Windows + H") - dès qu'un texte mentionne un moyen concret d'agir plus facilement (dicter au lieu de taper, répondre par la voix, une combinaison de touches précise...), mettre ce passage en gras pour qu'il ressorte visuellement dans la phrase, jamais noyé dans un paragraphe explicatif. S'applique à chaque nouvelle apparition de ce type de mention, pas seulement à l'endroit où la règle a été demandée la première fois.
- **Éviter le mot "IA" de façon explicite dans les textes visibles par la personne** (règle posée le 2026-08-25, chantier Cohérence transversale) - préférer "assistant" seul, ou une formulation neutre. Raison donnée par Denis : une partie réelle des bénéficiaires ET des CIP en insertion professionnelle est sceptique voire mal à l'aise face à l'IA, souvent perçue comme une menace pour l'emploi - l'app ne doit pas accentuer ce sentiment par un vocabulaire trop explicitement technologique. Même logique pour les icônes : éviter la tête de robot, préférer un symbole plus neutre/humain (accompagnement). **Portée pas encore tranchée à l'échelle de toute l'app** (beaucoup d'écrans existants disent déjà "assistant IA") - vérifier avec Denis avant d'étendre ce sweep au-delà du module en cours de modification.

## 7. Accessibilité, à garder à l'esprit dès maintenant

Le chantier formel d'accessibilité viendra plus tard (voir [[project_sequencement_modules_accessibilite_decoupage]]), mais chaque nouvel écran construit d'ici là devrait déjà, sans effort supplémentaire notable : avoir un contraste de couleur correct, être utilisable au clavier (on peut en sortir, le focus est visible), et donner un texte compréhensible par un lecteur d'écran aux boutons/icônes (pas juste une icône seule sans description).

### 7bis. Un module "récent"/"tardif" dans la séquence n'est jamais moins prioritaire côté explication

Rencontré le 2026-08-25, chantier Cohérence transversale : l'écran "Choisissez votre assistant" construit pour ce module manquait le bloc "Ce qui va se passer" (4 étapes numérotées + déclencheur de vidéo de démonstration) déjà présent sur l'écran équivalent du Bilan (`htmlBilanEtapeChoixIA()`, `js/app.js`) - repris à la légère en pensant qu'un module plus tard dans la séquence pouvait s'appuyer sur une version simplifiée.

**Règle** : une personne qui utilise Cohérence transversale (ou tout autre module construit tard dans la feuille de route) peut très bien être une toute première visite sur l'application - la position d'un module dans l'ordre de construction ne dit rien sur l'expérience réelle de la personne qui l'utilise. Ne jamais réduire le niveau d'explication/d'accompagnement d'un écran sous prétexte qu'il arrive "plus tard" dans le projet. Toujours comparer un nouvel écran à l'écran équivalent déjà existant le plus complet (pas le plus simple) avant de le considérer terminé.

**Rencontré à nouveau le 2026-08-25, quelques heures plus tard, DANS LE MÊME CHANTIER** : l'écran "Choisissez votre assistant" de l'entretien avancé (2e prompt du même module) a été construit sans le bloc "Ce qui va se passer" ni le déclencheur de vidéo, exactement la même simplification déjà identifiée et corrigée ci-dessus le même jour, sur l'écran équivalent du 1er prompt. Preuve concrète que "je viens de corriger ça" ne suffit pas à empêcher la récidive sur un écran voisin construit juste après, dans le même module, par la même personne (l'assistant qui code) - la vigilance doit être réappliquée à CHAQUE écran individuellement, jamais supposée acquise pour le reste du chantier en cours.

**Rencontré ENCORE le 2026-08-28 (Carte 3 du Bilan)** : la fenêtre `bilanOuvrirChoixAssistantLot()` (choix de l'assistant pour générer les formulations en lot, Carte 2 + Carte 3) n'affichait que les pastilles d'assistants, sans le bloc "Ce qui va se passer" ni la vidéo. Corrigé le jour même. **Règle renforcée, DEMANDE EXPLICITE DE DENIS (2026-08-28) : "toute fenêtre/écran qui renvoie la personne vers une plateforme IA doit être la version COMPLÈTE - jamais un raccourci."** Cela veut dire systématiquement : (a) les 4 étapes numérotées "Ce qui va se passer" (constante `ETAPES_DETAIL_CHOIX_IA` ou une variante au contenu adapté, ex. `ETAPES_DETAIL_CHOIX_IA_LOT` pour la génération de formulations), détail affiché au clic ; (b) le déclencheur de vidéo de démonstration (`htmlDeclencheurDemoVideo('export-ia-texte')`) ; (c) le rappel de confidentialité. La version "simple/allégée" de ces fenêtres ne sera proposée QUE dans le futur module Accessibilité, via une bascule globale (voir [[project_sequencement_modules_accessibilite_decoupage]]) - jamais codée en dur ailleurs.

**Détail de mise en page à ne pas rater** : les 4 pastilles d'étapes doivent tenir sur UNE SEULE LIGNE. Sur un écran pleine largeur, le libellé "Ce qui va se passer" peut rester en colonne de 130px à gauche. Dans une **fenêtre modale** (plus étroite), la 4e pastille passe à la ligne - il faut alors mettre "Ce qui va se passer" sur sa propre ligne au-dessus, et la rangée de pastilles en `flex-wrap:nowrap` (avec `overflow-x:auto` de sécurité). Vu et corrigé sur `bilanOuvrirChoixAssistantLot()` le 2026-08-28.

### 7ter. Un module qui garde son état hors de `dossier` est invisible à la disquette ET à "Réinitialiser"

Rencontré le 2026-08-25 : `sauvegarderSession()`/`restaurerSession()` (`js/app.js`, "la disquette") ne capturent que l'objet `dossier` - tout module qui garde ses propres données ailleurs (objectif de portabilité, ex. `modules/coherence-transversale/core/diagnosticStore.js`, `modules/bilan-candidature/core/diagnosticStore.js`) est silencieusement perdu à la fermeture du navigateur ou à la restauration d'un fichier de session. Même famille de bug pour `recommencer()` ("Réinitialiser la session") : `bilanStoreReinitialiser()` y était déjà appelé (bug EX-17, corrigé une 1ère fois), mais `ctStoreReinitialiser()` avait été oublié pour Cohérence transversale, module plus récent - un diagnostic périmé pouvait survivre à un "nouveau départ".

**Règle** : tout module qui garde son état hors de `dossier` doit exposer 2 fonctions au nom standard - `xxxExporterEtatPourSauvegarde()` (retourne `null` si rien d'actif) et `xxxRestaurerEtatDepuisSauvegarde(etat)`. `sauvegarderSession()`/`restaurerSession()`/`importerSessionFichierSelectionne()` (`js/app.js`) les appellent via `collecterEtatsModulesPourSauvegarde()`/`restaurerEtatsModules()`, sans jamais connaître le détail interne de ces modules. **À chaque nouveau module de ce type : (1) lui ajouter ces 2 fonctions, (2) les enregistrer dans `collecterEtatsModulesPourSauvegarde()`/`restaurerEtatsModules()`, (3) vérifier que son store a aussi une fonction "reinitialiser" appelée depuis `recommencer()`.**

## 7quater. Une idée qui ne trouve pas sa place dans le module en cours n'est jamais abandonnée silencieusement

Décidé le 2026-08-27, pendant la conception de la barre de recherche élargie. Denis propose parfois une idée qui, après réflexion commune, ne convient pas au module en cours de discussion - pas parce qu'elle est mauvaise, mais parce que ce module n'a pas la fonction/l'architecture pour l'accueillir. **Règle** : cette idée doit être notée dans `docs/IDEES_A_RECLASSER.md` (fichier commun à toute IA du dépôt, créé ce jour-là), avec le contexte d'origine et une recommandation de module plus adapté - ou "sans module identifié" si aucun ne convient encore. Avant de concevoir un nouveau module, vérifier si des idées accumulées dans ce fichier y trouvent enfin leur place ; plusieurs idées "sans module" partageant un thème commun peuvent annoncer un module qui n'existe pas encore.

## 8. Modularité et portabilité

- Un nouveau module doit rester le plus autonome et indépendant possible - objectif explicite de Denis : pouvoir un jour récupérer un module et l'intégrer tel quel dans un autre site/projet.
- Éviter d'alourdir encore `js/app.js` (déjà ~29 000 lignes) quand une fonctionnalité peut raisonnablement vivre dans son propre fichier/dossier, sur le modèle déjà appliqué à `modules/bilan-candidature/`, `modules/reperes/`, etc.

## 9. Motifs de bugs réellement rencontrés plusieurs fois (relevé git, 2026-08-06 -> 2026-08-24)

Analyse de tous les commits de correction sur cette période (24 commits repérés). Certains motifs reviennent plusieurs fois, sous des habillages différents - ce sont ceux-là qu'il faut vraiment retenir.

### 9.1 Mode sombre : couleurs fixes en hexadécimal sans couleur de texte explicite

Rencontré **3 fois** (Carnet, astuce Découverte + bannière transition IA, et le même motif signalé comme probablement présent ailleurs sans être encore corrigé). Cause à chaque fois identique : un encart utilise un fond/une bordure en couleur fixe (ex. `#EFF6FF`/`#BFDBFE`) sans fixer explicitement la couleur du texte - le texte hérite alors de `--text-strong`, qui devient clair en mode sombre, sur un fond resté clair : texte quasi invisible.

**Règle** : ne jamais coder une couleur de fond/bordure en hexadécimal fixe pour un nouvel encart. Toujours utiliser les variables CSS déjà prévues pour ça (`--accent-bg-subtle`, `--accent`, `--text-strong`...), qui ont déjà leurs versions claires ET sombres. **Tester systématiquement tout nouvel encart coloré en mode clair ET en mode sombre avant de le considérer terminé.**

### 9.2 Neutraliser un style de bouton en n'écrasant qu'une partie de la propriété

`.btn-famille-explorer` ne fixait que `border-color`, jamais `border`/`background` en entier - une bordure fixée par le style de base (Bootstrap) restait donc visible au survol malgré la couleur "transparente" demandée.

**Règle** : quand on neutralise visuellement un bouton/lien pour qu'il n'ait aucune boîte visible, fixer explicitement `border` et `background` en entier (pas seulement leur couleur), pour être sûr qu'aucun état (survol, focus, visité) ne fasse réapparaître une bordure par défaut.

### 9.3 Un élément d'interface disparaît silencieusement sur un chemin non testé

Rencontré **2 fois**, deux causes différentes mais la même famille de bug :
- Le bouton Importer de Découverte disparaissait parce qu'un composant partagé (`activerCollageInstantane`) exigeait des identifiants qu'un des deux parcours qui l'utilisent (Découverte) ne fournissait pas.
- Le panneau Personnaliser de l'Atelier CV disparaissait parce que, sur les 2 boutons qui mènent au même grand aperçu, un seul des deux synchronisait correctement l'état du panneau - l'autre l'oubliait.

**Règle** : quand une fonctionnalité est accessible par **plusieurs chemins/boutons différents**, ou quand on branche un **nouveau parcours sur un composant déjà partagé par un autre**, vérifier explicitement que chaque chemin déclenche bien la même synchronisation d'état - ne jamais valider seulement le chemin "principal" testé en premier.

### 9.4 Un texte/message devient contradictoire avec le comportement réel après un changement ailleurs

Rencontré **3 fois** : un écran promettait moins que ce qu'il faisait réellement ("ne peut pas être automatisé" alors qu'une génération assistée existait juste en dessous), un message de réassurance évoquait justement l'idée qu'on voulait éviter d'installer dans la tête de la personne, et - le cas le plus sérieux - **le prompt envoyé à l'IA du Bilan se contredisait lui-même** : il demandait d'anonymiser le CV avant analyse, mais le moteur signalait ensuite l'absence de coordonnées comme une anomalie, parce qu'un détecteur lisait une donnée interne (`dossier.identite`) au lieu du texte réellement envoyé à l'IA (anonymisé par conception).

**Règle** : après avoir modifié un comportement ou une consigne, chercher activement tous les textes qui en parlent - **dans l'app ET dans les prompts IA** - et vérifier qu'ils restent cohérents. Un détecteur/test automatique doit toujours être vérifié sur la même donnée que celle réellement utilisée dans le flux, jamais une donnée "proche" mais différente.

### 9.5 Une fenêtre rejoue son animation d'ouverture à chaque petit rafraîchissement

`ouvrirFenetreERIP()` recréait toute la boîte (animation, défilement remis à zéro, focus volé) à chaque rafraîchissement de contenu, même quand ce n'était pas un vrai changement d'écran - d'où un effet de "tremblement" au moindre clic.

**Règle** : pour un écran à contenu dynamique qui se met à jour souvent, distinguer explicitement un simple rafraîchissement (même titre déjà affiché) d'un vrai changement de fenêtre - ne rejouer l'animation d'entrée/le focus initial que pour ce dernier.

### 9.7 Un contrôle interactif laissé HORS du conteneur qu'on rafraîchit accumule ses écouteurs jusqu'au gel du navigateur

Rencontré le 2026-08-25, module Repères, signalé par Denis (page qui se fige complètement après 3-4 clics sur le filtre "Tous mes Repères"/"Prêts à en parler", au point qu'un rafraîchissement de la page elle-même ne répondait plus). Cause : les 2 boutons de filtre étaient rendus une seule fois, EN DEHORS du conteneur régénéré à chaque clic (`#reperesListeConteneur`, remplacé via `innerHTML =` par la fonction de rafraîchissement) - mais la fonction qui rebranche les écouteurs de clic était, elle, rappelée à CHAQUE rafraîchissement, et reposait un nouvel écouteur sur ces 2 boutons sans jamais retirer les précédents (`querySelectorAll` non scopé au conteneur, boutons jamais détruits donc jamais "nettoyés" par `innerHTML =`). Accumulation exponentielle : 2 écouteurs après le 1er clic, 4 après le 2e, 8 après le 3e, 16 après le 4e - chaque écouteur déjà posé se redéclenchant et en reposant un nouveau à chaque clic suivant. Même cause a produit un 2e symptôme signalé séparément par Denis : les boutons ne changeaient jamais visuellement d'état actif après le premier clic (rendus une seule fois, jamais recréés avec la bonne classe `is-active`).

**Règle** : tout élément interactif (bouton, filtre, onglet...) dont l'état visuel ou le comportement doit refléter les changements d'un conteneur rafraîchi régulièrement doit vivre **À L'INTÉRIEUR** de ce conteneur - jamais à côté, même si ça semble plus économique de ne pas le "regénérer inutilement". Une fonction qui rebranche des écouteurs à chaque rafraîchissement doit toujours être appariée à un `innerHTML =` qui détruit réellement les anciens nœuds concernés juste avant - sinon chaque rebranchement s'additionne au lieu de remplacer. Symptôme à reconnaître : un gel du navigateur qui apparaît seulement après plusieurs clics répétés au même endroit (jamais au 1er clic) est une signature quasi certaine d'accumulation d'écouteurs, pas un simple ralentissement.

### 9.8 Une icône positionnée dynamiquement par rapport à une autre peut lire un rectangle encore faux (invisible, ou pas encore repositionné)

Rencontré le 2026-08-25, module Repères/Carnet, signalé par Denis (l'icône Carnet superposée au panneau/à l'icône Journal de parcours - "je vois que j'ai un carnet et des notes une sur l'autre"). Deux icônes persistantes (`#btnCarnet`, `#btnJournalParcours`) se positionnent en JS via `positionnerIconePersistante(idBouton, idBoutonReference)` (`js/app.js`), chacune calée sous le bas de sa "référence" - un mécanisme délibérément choisi pour éviter une valeur fixe en pixels qui recasse au premier changement de hauteur de page. Le piège : `#btnJournalParcours` démarre `hidden` par défaut dans `index.html` (masqué tant qu'aucun Repère n'existe) - un élément caché a un rectangle à zéro (`getBoundingClientRect()`), donc toute icône qui le prend pour référence AVANT qu'il soit révélé se positionne au mauvais endroit, et ne se corrige jamais toute seule ensuite (le calcul ne se relance qu'à la prochaine navigation réelle, pas quand l'icône de référence change juste de visibilité en cours de session).

**Règle** : dans une chaîne d'icônes positionnées les unes par rapport aux autres, toujours faire pointer chaque icône vers une référence qui est fiable en permanence (jamais masquée conditionnellement) plutôt que vers une référence qui peut apparaître/disparaître selon les données de la personne - sinon l'ordre d'initialisation devient fragile et les symptômes (superposition) n'apparaissent que dans certains scénarios (première visite sans données, session restaurée...), pas systématiquement, ce qui les rend difficiles à repérer en test rapide. Si une icône conditionnelle doit exister dans la chaîne, la placer en DERNIER (jamais comme référence d'une autre), et repositionner tout ce qui en dépend au moment précis où sa visibilité change, pas seulement à la prochaine navigation.

**RÉCIDIVE le même jour (2026-08-25, signalée à nouveau par Denis, 5e/6e fois selon lui)** : le réordonnancement ci-dessus (Carnet référence fiable, Journal placé en dernier) a bien réglé le cas du tout premier chargement, mais PAS le cas où le premier Repère est créé **en cours de session, sans navigation entre-temps** (ex. directement depuis la page "Mes Repères", en cliquant "+ Garder une réflexion"). Cause précise : `_reperesMettreAJourJournal()` (la fonction qui bascule `bouton.hidden` de vrai à faux dès qu'un Repère existe) ne repositionnait jamais le bouton lui-même à cet instant précis - elle se contentait de le révéler, en s'appuyant sur la valeur CSS statique de repli (152px). Cette valeur suppose que `#btnCarnet` est à sa position par défaut (90px) - fausse dès que `#btnCarnet` a été repositionné plus bas par JS sur la page courante (titre sur 2 lignes, barre de progression plus haute...). Exactement le 2e conseil du paragraphe précédent, qui n'avait pas été appliqué à cette icône-là : **une icône conditionnelle doit se repositionner elle-même (pas seulement ce qui dépend d'elle) au moment exact où SA PROPRE visibilité change**, pas seulement à la prochaine navigation. Corrigé en appelant `_reperesPositionnerBoutonJournal()` explicitement dans `_reperesMettreAJourJournal()`, juste après avoir révélé le bouton.

**Point de méthode retenu de cette récidive** : Denis a signalé que le bug "disparaissait" après un F5 - piège de diagnostic, pas une preuve de correction. Un F5 recharge aussi `dossier` à vide (rien n'est auto-restauré sans clic explicite sur "Restaurer"), donc le Repère qui causait le bug disparaît EN MÊME TEMPS que le bug lui-même. Ne jamais conclure qu'un F5 qui fait disparaître un symptôme confirme une correction : il faut recréer les conditions exactes (ici : créer le tout premier Repère alors qu'on est DÉJÀ sur une page, sans navigation) pour vérifier réellement.

### 9.9 L'icône phare d'un module doit rester identique partout où elle apparaît

Rencontré le 2026-08-26, module Repères, signalé par Denis (capture d'écran) : au moment de choisir ⚓ comme icône d'identité du module (écran d'accueil, bouton "Revoir l'explication"), le `<h1>` de l'écran principal ("Mes Repères") gardait encore l'ancienne icône 📌 juste à côté - deux icônes différentes pour désigner la même chose, sur la même ligne. En creusant plus loin : le bouton d'ancrage réel `_reperesRenduBoutonAncre()` (« Garder comme Repère », inséré dans d'autres modules comme Cohérence transversale ou Bilan) utilisait 📋, la tuile de la Boîte à outils utilisait `bi-bookmark` (Bootstrap Icons), et deux textes d'aide dupliqués (`js/app.js`, `modules/coherence-transversale/ui.js`) affichaient encore une 3e icône (📌) dans leur propre titre - jusqu'à 4 icônes différentes pour désigner le même concept selon l'endroit.

**Règle** : dès qu'un module a une icône d'identité choisie (pas une icône de sous-catégorie interne, comme les 4 types de Repère qui gardent chacun la leur), cette icône doit être la SEULE utilisée partout où ce module/concept est représenté - écran principal, boutons d'ancrage insérés dans d'autres modules, tuile de la Boîte à outils, textes d'aide qui le décrivent. Un changement d'icône décidé à un endroit doit systématiquement déclencher une recherche (`grep`) de toutes les autres occurrences du même concept avant d'être considéré terminé, jamais seulement corrigé à l'endroit où le besoin a été remarqué.

**Renforcement, demande explicite de Denis, 2026-08-30** (maquette « Analyser ma candidature » : la page d'introduction parlait de « Mes Repères » **sans** l'icône ⚓). Élargissement : **dès qu'un texte, un bouton, une carte ou une phrase fait référence par son nom à un module / une fonction / un bouton qui a déjà sa propre icône identifiée, cette icône DOIT être posée à côté du nom.** Nommer « Mes Repères », « Mon Carnet », « Lexique », « Cohérence de mon dossier »… sans son icône est une erreur, pas un détail. Vaut aussi pour les maquettes. Corollaire : quand une référence à un autre module mérite d'être mise en avant (pas une simple mention en passant), elle va **dans son propre encart / rectangle**, avec l'icône en tête - jamais noyée dans une puce au milieu d'une liste.

### 9.10 Une classe utilitaire Bootstrap (`.text-muted`...) n'est jamais adaptée au mode sombre, et gagne même contre une règle plus spécifique si on oublie `!important`

Rencontré le 2026-08-26, module Repères, signalé par Denis (captures d'écran : texte disparaissant complètement en mode sombre - "mots-clés à chercher", l'avertissement sur les liens, le texte "Par Repère"). Cause : `.text-muted` (utilisée dans des dizaines d'écrans de toute l'app, pas seulement Repères) vient de Bootstrap, jamais réécrite pour `[data-theme="sombre"]` nulle part dans `css/style.css` - son gris quasi noir (`rgba(33,37,41,.75)`) devient quasi invisible sur n'importe quel fond sombre. Piège supplémentaire découvert en corrigeant : Bootstrap 5.3 déclare cette règle en **`!important`** (`color: var(--bs-secondary-color) !important`, vérifié dans `bootstrap.min.css`) - un premier correctif écrit sans `!important` avait une spécificité CSS plus forte (`[data-theme="sombre"] .text-muted`) mais perdait quand même contre Bootstrap, silencieusement, sans erreur ni avertissement visible. Le bug est resté invisible à une simple relecture de code : il fallait vraiment charger la page en mode sombre et regarder.

**Règle** : (1) toute classe utilitaire Bootstrap de couleur de texte (`.text-muted`, `.text-danger`, `.text-primary`...) utilisée dans l'app doit avoir sa propre règle `[data-theme="sombre"] .text-xxx { color: ... !important; }` dans `css/style.css` - vérifier explicitement laquelle Bootstrap utilise-t-il (`!important` ou non, `grep` dans le fichier Bootstrap servi) avant d'écrire le correctif, jamais supposer qu'une spécificité plus forte suffit. (2) Corriger une seule fois, à la source (`css/style.css`), jamais écran par écran - une classe Bootstrap utilitaire est par nature partagée par toute l'app. (3) **Chaque fois qu'on écrit ou modifie un texte/écran, vérifier son rendu réel en mode sombre avant de le considérer terminé** (basculer `data-theme="sombre"` et regarder, pas seulement grep le CSS) - un texte invisible ne casse rien techniquement (pas d'erreur console, pas de test qui échoue), il ne se voit qu'à l'œil.

### 9.11 Recentrer/élargir un panneau qui vivait dans un coin peut le faire recouvrir une vraie fenêtre d'action - une nouvelle fenêtre doit TOUJOURS passer devant celle déjà ouverte

Rencontré le 2026-08-26, module Repères, signalé par Denis (2 captures d'écran) : le panneau "Journal de parcours" (`z-index:2700`, même palier que les icônes utilitaires persistantes comme `#btnAide`, volontairement toujours cliquables) a été recentré et élargi sur demande de Denis (voir plus haut). Une fois centré, il s'est mis à recouvrir toute vraie fenêtre d'action ouverte DEPUIS lui (choisir un type de Repère, modifier un Repère existant) - ces fenêtres passent par `ouvrirFenetreERIP()`, dont l'overlay est à `z-index:2000`, plus bas. Tant que le panneau restait dans son coin d'origine, ce conflit n'existait pas : il ne recouvrait jamais une fenêtre elle-même centrée. Symptôme trompeur pour Denis : il pensait manquer un bouton "Annuler" alors qu'il existait déjà (la croix de fermeture) - simplement invisible, cachée derrière le panneau.

**Règle** : une fenêtre/panneau qui déclenche l'ouverture d'une AUTRE fenêtre par-dessus lui ne doit jamais la recouvrir - la nouvelle fenêtre est toujours prioritaire visuellement, quel que soit le point de départ. Distinguer clairement, pour tout panneau à icône persistante (Carnet, Journal...) : l'ICÔNE elle-même peut légitimement rester dans le palier "toujours cliquable" (2700, au-dessus de `ouvrirFenetreERIP()`), mais son CONTENU (le panneau qui s'ouvre) n'a pas besoin de ce même niveau - il doit rester SOUS `.fenetre-erip-overlay` (2000, `css/style.css`) pour ne jamais bloquer une vraie fenêtre d'action déclenchée depuis lui. Ne jamais résoudre ce genre de conflit en fermant automatiquement le premier panneau (mauvaise expérience si la personne veut y revenir) - toujours corriger l'empilement (z-index) à la place. **Dès qu'un panneau existant change de taille/position (recentré, élargi...), vérifier explicitement s'il peut désormais en recouvrir une autre - pas seulement si son propre contenu reste lisible.**

### 9.12 Certains émojis contiennent eux-mêmes du texte anglais dessiné dans leur glyphe - jamais les utiliser dans une app en français

Rencontré le 2026-08-26, maquette "Lecture des Rapports" (module Repères), signalé par Denis via une capture d'écran. L'émoji 🆕 a été utilisé comme simple pastille visuelle ("nouveauté", "changement proposé") en pensant qu'il s'agissait d'une icône neutre. En réalité, ce glyphe affiche littéralement le mot anglais "NEW" à l'intérieur d'un petit cadre bleu - visible immédiatement par Denis, jamais repéré par l'assistant qui ne "voit" que le nom Unicode de l'émoji (`:new:`), pas son rendu graphique réel. Toute une famille d'émojis fonctionne sur ce principe (lettres/mots dessinés dans le glyphe) : 🆕 🆗 🆙 🆒 🆓 🔠 🔡 🔤 🈺 🈵 🅰️ 🅱️ 🆖 🆘 - tous à proscrire.

**Règle** : avant d'utiliser un émoji dans l'app (français uniquement, voir la règle générale de communication), vérifier qu'il ne s'agit pas d'un pictogramme qui dessine lui-même des lettres ou un mot (souvent en anglais). En cas de doute, préférer un émoji purement graphique (symbole, forme, objet - ex: 🔔 ✏️ ✨ ⚓) plutôt qu'un émoji "signalétique" de ce type. Ce n'est pas visible en lisant le nom de l'émoji dans le code - seul un rendu visuel réel (capture d'écran, ou question directe à la personne) le révèle.

### 9.15 Deux boutons voisins avec des intentions qui se ressemblent, mais des mécanismes différents, créent une vraie confusion - jamais supposer que la personne devine laquelle choisir

Rencontré le 2026-08-26, module Repères/Regard extérieur. "Aller plus loin" (pose des questions ciblées avant un 2e passage IA) et "Demander un Deuxième Regard" (renvoie les mêmes Repères sans aucune question) ont été construits l'un après l'autre, tous deux décrits à Denis comme "un passage plus approfondi chez l'assistant" - assez proche pour qu'il utilise le second en s'attendant au comportement du premier, et soit déçu par un résultat pauvre (aucune question, peu de matière nouvelle) sans comprendre pourquoi. Pire : l'assistant (ce compte) a d'abord mal diagnostiqué la plainte de Denis, affirmant à tort un "bug de nom de champ JSON" dans le mauvais prompt, sans avoir vérifié à quel fichier le JSON collé correspondait réellement (comparaison champ par champ faite seulement après coup, sur demande explicite de Denis).

**Règle** : (1) quand deux fonctionnalités voisines ont des noms/descriptions qui se ressemblent mais un comportement réellement différent (ex. "avec questions" vs "sans questions"), le distinguer EXPLICITEMENT dans le texte visible à l'endroit du choix, jamais seulement dans un commentaire de code - la personne choisit sur ce qu'elle lit à l'écran, pas sur l'intention du développeur. (2) Avant d'affirmer la cause d'un problème signalé (surtout un "bug technique"), vérifier concrètement les données réelles en cause (ex. comparer un JSON collé, champ par champ, aux schémas des DEUX prompts possibles) plutôt que de supposer laquelle des deux fonctionnalités proches a été utilisée - une explication plausible mais non vérifiée peut être fausse et il faut le dire clairement dès qu'on s'en rend compte, sans minimiser l'erreur.

### 9.16 Vérifier une URL avant de l'ajouter à une liste blanche, même quand elle "semble" correcte - et accepter de dire "pas de source fiable" plutôt que d'en inventer une

Rencontré le 2026-08-26, prompts Regard extérieur, en ajoutant de nouvelles ressources demandées par Denis (aide alimentaire, mobilité solidaire, PLIE). Deux URLs "raisonnables" devinées de mémoire (`www.union-plie.org`, `www.alliance-villes-emploi.fr`) se sont révélées inexistantes (échec DNS) une fois vérifiées via WebFetch - alors que 4 autres URLs, vérifiées de la même façon avant d'être ajoutées (Croix-Rouge, Solidarauto, Banques Alimentaires, Secours Populaire, Restos du Cœur), étaient toutes exactes. Pour le PLIE (dispositif réel mais organisé territoire par territoire, sans portail national unique connu), la bonne réponse a été de NE PAS inventer d'URL et de le documenter comme une orientation à formuler en clair (par la Mission Locale, France Travail ou la mairie), exactement la même discipline déjà appliquée à "l'assistante sociale" dans ces mêmes prompts.

**Règle** : pour toute app qui interdit explicitement les URLs devinées (voir la liste fermée de Regard extérieur), vérifier RÉELLEMENT chaque nouvelle URL avant de l'écrire dans un prompt ou dans le code (WebFetch ou équivalent) - "ça semble être la bonne adresse" n'est jamais suffisant, deux échecs sur six tentatives dans cette même session le confirment. Quand aucune source nationale fiable n'existe pour un dispositif pourtant réel, le dire honnêtement et proposer une orientation générique (interlocuteur, pas de lien) plutôt que de risquer un lien mort pour un public qui a déjà peu de marge d'erreur.

### 9.17 Une croix de fermeture peut être invisible-cliquable : hauteur de fenêtre non bornée + ordre d'empilement, deux pièges différents avec le même symptôme

Rencontré le 2026-08-27, maquette "Porte d'entrée" (réorganisation de la Boîte à outils). Denis a signalé que la croix de fermeture d'une fenêtre "ne fonctionnait que sur un petit endroit". Deux causes distinctes trouvées en testant réellement les coordonnées de clic (`elementFromPoint`), jamais visibles à la simple relecture du CSS : (1) la fenêtre n'avait pas de `max-height`/`overflow-y` - sur un écran pas assez haut, le centrage vertical (`align-items:center`) pousse le haut du contenu (dont la croix) hors du viewport, rendant une partie de la croix littéralement hors champ. (2) Un bloc de titre positionné (`position:relative`), placé APRÈS la croix dans le HTML, passait au-dessus d'elle dans l'ordre d'empilement (aucun z-index explicite nulle part) - la croix recevait alors les clics d'un autre élément invisible par-dessus elle, sans aucun signe visuel du problème.

**Règle** : toute fenêtre modale doit avoir une hauteur maximale avec défilement interne (jamais laisser son contenu pousser hors de l'écran). Tout bouton de fermeture doit recevoir un `z-index` explicite et supérieur au reste du contenu de la fenêtre - ne jamais compter sur le seul ordre du HTML pour garantir qu'il reste cliquable, surtout dès qu'un autre élément positionné (`position:relative`/`absolute`) est ajouté plus tard dans la même fenêtre. Un clic "qui ne marche que par endroits" est une signature quasi certaine d'un élément invisible superposé, pas d'un problème de taille de zone cliquable - vérifier avec les coordonnées réelles (`elementFromPoint` ou équivalent) plutôt que de deviner à l'œil.

### 9.19 Récupérer un tracé SVG via un outil qui résume (WebFetch) peut le corrompre silencieusement

Rencontré le 2026-08-27, icône "ampoule" (aide) de la maquette "Porte d'entrée". Le tracé récupéré une première fois via WebFetch avait été coupé en 2 `<path>` séparés à un endroit où le vrai fichier n'en contient qu'UN SEUL avec un "moveto" au milieu (`...A5.98 5.98 0 0 1 2 6` puis `m6-5a5 5 0 0 0...` dans la MÊME chaîne `d=`) - un outil qui résume via un petit modèle peut mal réinterpréter une longue chaîne de chiffres compacts (arcs SVG). Résultat visuel : une forme cassée que Denis a décrite comme "une tête", pas une ampoule claire. Corrigé en redemandant explicitement le contenu brut caractère par caractère, dans un bloc de code, sans résumé.

**Règle** : pour un tracé SVG dense (beaucoup de chiffres collés, arcs, `m`/`a` en minuscule), toujours redemander explicitement le contenu BRUT et complet ("character by character, no summarization"), jamais se contenter d'un premier résumé - surtout si le rendu final semble visuellement étrange. Une forme qui "ressemble à autre chose que prévu" est un signe fort de tracé corrompu à la source, pas seulement un mauvais choix d'icône.

### 9.20 Dupliquer la position d'un panneau à la main, séparément de son bouton, recrée le même bug à chaque déplacement

Rencontré 2 fois de suite le 2026-08-27, maquette "Porte d'entrée". Première fois : en déplaçant 3 boutons (rotation réglages/aide/disquette demandée par Denis), leurs panneaux respectifs sont restés à l'ancienne position - personne ne les avait déplacés avec les boutons, corrigé à la main. Deuxième fois, quelques échanges plus tard : 2 nouveaux boutons (Confidentialité, Retour sur expérience) avaient eux aussi une position de panneau écrite en dur, sans lien réel avec la position du bouton - le panneau s'ouvrait n'importe où par rapport à lui.

**Règle** : ne jamais écrire la position d'un panneau séparément de celle de son bouton déclencheur, même "juste pour cette fois" - calculer TOUJOURS la position du panneau à partir de la position réelle du bouton au moment de l'ouverture (`getBoundingClientRect()`), jamais deux valeurs dupliquées à la main à deux endroits différents du code. Ce n'est pas qu'une question de propreté : c'est le seul moyen de rendre ce bug précis impossible à reproduire, plutôt que de compter sur le fait de s'en souvenir à chaque futur déplacement de bouton.

**Complément trouvé le même jour, un peu plus tard** : calculer la position seulement à L'OUVERTURE ne suffit pas si le bouton déclencheur n'est pas lui-même `position:fixed` - un bouton dans le flux normal de la page (ex. un bouton de pied de page) défile AVEC la page au scroll, mais un panneau `position:fixed` reste, lui, figé à l'écran : les deux se désynchronisent dès qu'on fait défiler après ouverture, même si la position de départ était juste. **Règle complémentaire** : recalculer la position du panneau ouvert à CHAQUE défilement (`window.addEventListener('scroll', ...)`), pas seulement au clic d'ouverture - sinon le bug ne se voit qu'en scrollant après avoir ouvert le panneau, un test qui clique puis relit la position immédiatement ne le détecte jamais.

### 9.21 Une fonction "fermer" qui vide aussi le champ ne doit jamais être appelée pendant la frappe elle-même

Rencontré le 2026-08-27, maquette "Porte d'entrée", barre de recherche. Denis avait demandé un comportement réel : en fermant le tiroir de résultats (croix, clic ailleurs, Échap), le champ de recherche doit se vider - pas de texte fantôme au retour. Implémenté comme une seule fonction `masquerResultat()` qui fait les deux choses (cacher le tiroir + vider `champRecherche.value`). Problème : cette même fonction était aussi appelée depuis `chercher()` chaque fois que le texte tapé faisait moins de 2 caractères, pour cacher le tiroir tant qu'il n'y a rien à afficher. Résultat : à CHAQUE frappe (le premier caractère fait toujours moins de 2), le champ était aussitôt vidé - la personne tapait, rien ne s'affichait jamais, la barre semblait totalement figée/cassée. Denis a d'abord suspecté un problème de navigateur/clavier/extension (testé en navigation privée, rien à voir), avant de pointer lui-même la vraie cause : "ça a cassé pile au moment où j'ai demandé le comportement du clic-dehors-efface".

**Règle** : dès qu'une fonction "fermer/annuler" fait plus d'une chose (cacher + vider + réinitialiser...), ne jamais la réutiliser telle quelle pour un cas qui ne veut qu'UNE SEULE de ces choses. Séparer en deux fonctions distinctes (ex. `masquerDropdown()` qui cache seulement, `masquerResultat()` qui cache ET vide) plutôt que d'appeler la version "complète" par réflexe parce qu'elle existe déjà. Un bug qui empêche totalement de taper dans un champ, alors que le clavier fonctionne partout ailleurs (testé par la personne dans d'autres fenêtres, d'autres apps), pointe presque toujours vers du code qui touche `.value` à chaque frappe - jamais vers l'environnement.

### 9.18 Une infobulle en `position:absolute` a l'intérieur d'une fenêtre qui défile (`overflow-y:auto`) grandit la zone de défilement elle-même

Rencontré le 2026-08-27, maquette "Porte d'entrée", infobulle sur "Mes documents". Denis a signalé qu'au survol, une barre de défilement apparaissait sur la fenêtre et que le message semblait "faire partie" de la fenêtre plutôt que flotter par-dessus. Cause : la bulle était en `position:absolute`, positionnée par rapport à un ancêtre à l'intérieur de la fenêtre modale (qui a `overflow-y:auto`) - un élément absolument positionné reste compté dans le `scrollHeight` de son ancêtre défilant le plus proche, même s'il est "sorti du flux" pour la mise en page de ses voisins. Corrigé en passant la bulle en `position:fixed` (échappe entièrement au calcul de défilement de tout ancêtre, sauf si un ancêtre a un `transform`/`filter`/`will-change` qui recrée un contexte de positionnement - vérifié qu'aucun n'en a ici), avec sa position calculée en JS (`getBoundingClientRect()` du déclencheur) plutôt qu'en CSS pur.

**Règle** : toute bulle/popover destinée à flotter par-dessus une fenêtre qui peut défiler doit être en `position:fixed` (jamais `absolute`) si elle vit dans le même arbre DOM que la zone qui défile - sinon elle agrandit silencieusement la zone de défilement, même si visuellement elle a l'air de "juste flotter". Vérifiable en comparant le `scrollHeight` du conteneur bulle ouverte vs fermée : s'il change, la bulle n'est pas correctement sortie du flux de défilement.

### 9.22 Le contour de focus par défaut du navigateur peut prendre une couleur inattendue (orange) selon les réglages du système - à fixer explicitement partout où on force `.focus()` en JS

Rencontré le 2026-08-27, maquette "Porte d'entrée", croix de fermeture de "Mes documents". `ouvrirFenetreERIP()`-like code appelle `panneauFermer.focus()` a l'ouverture (accessibilite clavier). Sans règle CSS dédiée, le navigateur affiche son propre contour de focus par défaut, dont la couleur dépend du système/des réglages d'accent Windows du visiteur - Denis l'a vu orange, une couleur qui donne involontairement envie de cliquer dessus, l'inverse de l'effet voulu pour une croix de fermeture neutre.

**Règle** : tout élément sur lequel le code appelle `.focus()` par programmation doit avoir sa propre règle `:focus-visible` explicite (couleur neutre choisie par l'app, ex. `var(--text-muted)`), jamais laisser le navigateur choisir. Point additionnel découvert au passage, pas encore corrigé : la touche Tab depuis cette croix sort de la fenêtre modale vers des boutons en arrière-plan (pas de piège de focus) - à traiter dans un futur chantier accessibilité.

### 9.13 Une "copie figée" prise trop tôt fige aussi les défauts qu'un traitement ultérieur devait corriger

Rencontré le 2026-08-26, module Regard extérieur, chantier nettoyage automatique par IA des Repères. `_regardExterieurCreerRapport()` construit `reperesConcernes` comme une copie figée (`titre`/`texte`) du Repère au moment de l'appel - principe voulu et documenté ("jamais un lien vers eux"). Le nouveau code de nettoyage automatique (`reperesAppliquerNettoyageIA()`, qui remplace le titre/texte du Repère par la version proposée par l'IA) avait été placé APRÈS l'appel à `_regardExterieurCreerRapport()` - le rapport se retrouvait donc figé pour toujours avec l'ANCIEN texte brut (dictée non nettoyée) dans `reperesConcernes`, alors même que le Repère lui-même, consulté séparément dans "Mes Repères", affichait déjà la version propre. Un même bug s'est reproduit une seconde fois dans la foulée : `eclairagesParRepere[i].titre` est résolu au moment du PARSING (avant tout nettoyage), donc "Vue par Repère" affichait aussi l'ancien titre même une fois l'ordre de `_regardExterieurCreerRapport()` corrigé - il a fallu explicitement réassigner `e.titre` après le nettoyage. Trouvé uniquement en testant un vrai import de bout en bout dans le navigateur (données fabriquées mais flux réel) et en lisant le contenu affiché, jamais en relisant le code seul.

**Règle** : avant de figer une copie de données (snapshot, `Object.assign({}, x)`, tableau construit une fois pour toutes...), vérifier qu'AUCUN traitement censé modifier ces données n'a lieu APRÈS ce point - sinon la copie fige la version d'AVANT ce traitement, silencieusement, sans erreur. Réordonner pour que toute transformation (nettoyage, normalisation, enrichissement) ait lieu avant la construction de toute copie qui doit refléter le résultat final. Vérifier aussi les valeurs déjà extraites plus tôt dans le même flux (ex. un champ résolu au parsing) qui pourraient devoir être réassignées après coup, pas seulement le point de copie principal.

### 9.14 `--success`/`--success-strong` : même piège que `.text-muted` (9.10), trouvé une deuxième fois dans le VRAI `css/style.css`

Rencontré le 2026-08-26, en testant en mode sombre un nouvel élément (badge "Nouveau rapport", module Repères). `--success`/`--success-strong` (définies dans `:root`, jamais redéfinies dans `[data-theme="sombre"]`, seule `--success-bg-subtle` l'était) restent donc aux valeurs claires (`#198754`/`#157347`, verts foncés) en mode sombre - illisibles partout où elles servent de COULEUR DE TEXTE sur fond sombre (`.pastille-etape-action-validee`, `.resume-bloc-erip .pastille.actif:hover`, badges divers - au moins 8 endroits dans `css/style.css`, jamais audités jusqu'ici). `[data-daltonien="1"]` avait sa propre paire déjà adaptée au sombre (`--success: #35c79a`) mais le mode sombre "normal" (sans daltonisme) ne l'avait jamais. Corrigé une seule fois dans `[data-theme="sombre"]` (`--success: #35c79a; --success-strong: #6ee89a;`, contraste vérifié ≥ 9:1 sur le fond `--success-bg-subtle` sombre).

**Règle** : la leçon 9.10 ("toute variable de couleur doit avoir sa version sombre, vérifier à l'œil pas seulement au grep") s'applique à TOUTE variable CSS de couleur, pas seulement aux classes utilitaires Bootstrap - `--success`/`--success-strong` avaient échappé au premier passage. Avant d'ajouter un nouvel élément qui utilise une variable de couleur existante, vérifier que cette variable a bien une valeur pour `[data-theme="sombre"]` (grep rapide dans `css/style.css`) plutôt que de supposer que c'est déjà fait parce que la variable existe.

### 9.23 Une note d'une session précédente ("à faire" / "code mort" / "déjà fait") est une PISTE, jamais une conclusion - re-vérifier dans le vrai code, dans les DEUX sens

Rencontré le 2026-08-27, en faisant le tour des chantiers "à faire" de `docs/TACHES_VALIDEES.md` avec Denis. Plusieurs entrées marquées `[À FAIRE]` étaient en réalité **déjà faites** dans le vrai code, parfois depuis longtemps, la note n'ayant jamais été mise à jour quand le travail a été livré :
- "Cohérence transversale : hostDataAdapter ne reçoit ni lettre ni entretien" - faux : le module complet a été construit le lendemain de la rédaction de cette note (`modules/coherence-transversale/`, `lireLettreTexte()`/`lireEntretienTexte()` câblés jusqu'au prompt).
- "Disquette : couverture de Regard extérieur en suspens" - faux : `regardExterieurExporterEtatPourSauvegarde()` existe et est câblée dans `collecterEtatsModulesPourSauvegarde()`.
- "Surlignage inline téléphone/email : confirmé absent" - faux : fait ET généralisé dans le composant partagé `htmlVerificationDocument()`.
- "RC-03 : Retour jamais branché sur le vrai historique" - en partie faux : `_pageOrigineAvantResultats`/`_pageOrigineAvantProjet` capturent la page réellement quittée sur les vrais carrefours depuis le commit `4484392`.

Inversement, du code marqué "orphelin / mort" par une session précédente l'était bel et bien (modes de correction `guide` et `texte` du Bilan, `parcoursCorrection.js`) - la note était juste, ET la décision de cette session-là de NE PAS supprimer par anticipation (en documentant précisément pourquoi, dans l'en-tête du fichier concerné) était la bonne : au moment du nettoyage réel, il a suffi de re-tracer les points d'entrée pour confirmer.

**Ces marqueurs "orphelin volontaire" se regroupent** : le module Bilan en avait accumulé 5 paires d'écrans (correction `guide`/`texte`, Assistance `entree`/`classification`/`selection-experience`), chacune signalée dans un commentaire quasi identique ("STATUT ... ORPHELIN DE L'INTERFACE, LAISSE INTACT VOLONTAIREMENT -- PAS UN OUBLI ... verifie par recherche exhaustive"). Au moment de nettoyer l'un d'eux, `grep` le motif complet (`ORPHELIN DE L'INTERFACE`, `LAISSE INTACT VOLONTAIREMENT`) dans tout le fichier avant de commencer - traiter la famille entière dans le même commit (avec l'accord de Denis sur le périmètre élargi), plutôt que d'en laisser 4 pour un futur "encore un nettoyage". Nettoyage du 2026-08-27 : -529 lignes nettes dans `js/app.js`, 596/596 tests + parcours navigateur complet vérifié.

**Rencontré à nouveau le 2026-08-28, chantier « rubrique Logiciels sur le CV »** : le plan verrouillé (écrit le jour même) contenait une section « Architecture de rendu du CV (vérifiée) » qui désignait `modules/cv-editor/exportDocxNatifCV.js` + `_NouveauxModeles.js` + `coloriationDocxNatifCV.js` comme les générateurs Word à modifier. En réalité, depuis le retrait des 15 templates HTML, `MODELES_CV_DISPONIBLES` ne contient plus que `composeur`, dont le Word est généré par `genererDocxComposeur()` (`composeurMoteur.js`) -> `composeurConstruireDocument()` (`composeurRender.js`). `exportDocxNatifCV*` ne sert plus que les 16 modèles classiques, retirés du sélecteur - du code que rien n'atteint pour le CV. Suivre le plan à la lettre = éditer du code mort ET rater le vrai moteur de rendu. Tracé depuis `genererBlobDocumentActif()` (`js/app.js`, `modele === 'composeur'`) avant de coder ; le vrai chemin Word/PDF confirmé par test navigateur (génération réelle + décompression du `word/document.xml`). Le mot « (vérifiée) » dans un plan ne dispense jamais de re-tracer soi-même le chemin d'appel dans le code courant - un chantier livré entre-temps (ici le retrait des templates HTML) a pu déplacer le point de branchement.

**Règles** :
1. **Avant d'agir sur toute note de session antérieure** (dans `TACHES_VALIDEES.md`, une mémoire d'assistant, un commentaire de code, un `docs/*`, y compris un plan « verrouillé » présenté comme « vérifié »), la re-vérifier dans le vrai code courant - dans les deux sens : "marqué à faire mais peut-être déjà fait" ET "marqué fait/mort mais peut-être encore vivant". Une note reflète l'état du dépôt au jour où elle a été écrite, pas forcément aujourd'hui - et un plan peut citer un point de branchement qu'un autre chantier a déplacé depuis. `git log`/`grep` sur les identifiants concernés, tracer le chemin d'appel depuis son point d'entrée réel, jamais la seule lecture de la note.
2. **Pour prouver qu'une branche de code est morte** : partir de la variable d'état qui sélectionne cette branche (ici `_etatCorrectionBilan.mode`), lister TOUTES ses écritures (`grep` exhaustif), puis pour chacune remonter à la fonction qui écrit et lister TOUS ses appelants. Vérifier en plus : aucun `onclick=`/`data-*` dans le HTML qui passe la valeur, aucune restauration de session qui réinjecte l'état (`sauvegarderSession()` ne sérialise que `dossier`/`historique`/`page`/`modulesEtat`), aucun test qui force la valeur. Tant que ces trois vérifications ne sont pas faites, "c'est probablement mort" n'autorise pas la suppression.
3. **`js/app.js` et les `modules/*/ui.js` ne sont JAMAIS chargés par les tests Node** (`node --test "tests/*.test.js"`, 63 fichiers) - ils testent la logique pure des modules, jamais le DOM ni `app.js`. Donc pour toute suppression/modification dans `app.js`, le SEUL filet de sécurité est un passage navigateur réel de chaque chemin voisin qui partage du code avec ce qui est touché (ici : les modes `libre`, `copier`, l'écran de clôture, et l'Assistance à la finalisation, qui partagent `bilanDeclencherActionCorrection`/`_bilanStatutsCorrection`/`bilanBoutonQuitterCorrection`). Ne jamais conclure "tests verts donc pas de régression" pour un changement `app.js`.

**Rencontré une 3e PUIS une 4e fois le 2026-08-29** : en dressant pour Denis la liste des chantiers restants, **deux** entrées ont été présentées comme *à faire* alors qu'elles étaient closes - « Logiciels absents du rendu CV final » (clos `6ed5bd5`, 2026-08-28) puis « Carte 3 : précisions chiffrées avant génération » (clos dans le chantier Carte 3, `cd698d9`→`0218dea`, 2026-08-28). Dans les deux cas `docs/TACHES_VALIDEES.md` était correct (`[CLOS]`), et dans les deux cas la fausse info venait de la **même photo datée**, `docs/ETAT_DES_CHANTIERS.md`, recopiée sans vérification. Denis travaille sur plusieurs comptes : une liste « pas fait » erronée le pousse à relancer une correction qui **casse du code fonctionnel**.

**Règles ajoutées le 2026-08-29 (demande explicite de Denis, renforcées après la 4e récidive) :**
4. **Avant toute réponse précise sur le statut d'un chantier - a fortiori une LISTE de chantiers restants - vérifier dans le vrai code courant.** Ne jamais se fier à un fichier d'historique seul, et **surtout jamais à une « photo » datée** (`ETAT_DES_CHANTIERS_AAAA-MM-JJ.md` et équivalents) : au-delà de ~2-3 jours, une telle photo est un point de départ, jamais une source de vérité - son propre en-tête le dit. Pour chaque entrée : `git log --oneline --all | grep <mot-clé>`, lecture de la fonction/du fichier cité, tracé du chemin d'appel. Si `TACHES_VALIDEES.md` et une photo se contredisent, `TACHES_VALIDEES.md` (tenu à jour au fil de l'eau) l'emporte - mais on confirme quand même dans le code. Le coût d'une fausse « à faire » n'est pas neutre : elle déclenche une correction inutile, potentiellement destructrice.
5. **Hygiène de statut d'un chantier - marquer l'avancement, toujours, avec le bon niveau** (à faire à chaque fin de séance de travail sur un chantier, dans son entrée de `docs/TACHES_VALIDEES.md`, jamais seulement en mémoire d'assistant) :
   - `[MAQUETTE VALIDÉE - en attente d'un plan]` : la maquette est corrigée et validée, rien de codé, pas de plan.
   - `[PLAN VALIDÉ - reste à implémenter]` : un plan a été approuvé, il ne reste qu'à écrire le code.
   - `[EN COURS - avancé, PAS fini]` : du code livré mais le chantier n'est pas bouclé - décrire ce qui reste, précisément.
   - `[CLOS]` : corrigé, validé, testé (navigateur inclus si `app.js`/DOM), commité. **Dès qu'un chantier passe à `[CLOS]`, aller chercher son entrée là où elle est listée** (`TACHES_VALIDEES.md` ET toute « photo » qui la mentionne encore ouverte) et la mettre à jour - ne jamais laisser deux documents se contredire.

**Nouvelle occurrence (27/12/2026)** : la suppression du film « Mise en page » a été présentée à Denis comme une décision à prendre alors qu’il était supprimé depuis le 24/12 (case jamais cochée dans CHANTIER_VERIFICATION_TOTALE.md). Avant de ressortir une liste de décisions en attente, vérifier chaque point dans le dépôt, et cocher la case dans le même enregistrement que la suppression.

### 9.24 Un `sed`/`perl` de masse pour remplacer du texte dans le code : 3 pièges qui cassent des fichiers

**Rencontré le 2026-08-28, chantier « vocabulaire IA neutre » (remplacer « IA » par « assistant » dans ~30 fichiers).**

1. **Une apostrophe droite `'` dans le remplacement, injectée dans une chaîne JS `'...'`, ferme la chaîne et casse le fichier.** `s/réponse IA/réponse de l'assistant/` appliqué à `'... la réponse IA ...'` produit `'... la réponse de l'assistant ...'` -> `SyntaxError`. **Toujours utiliser l'apostrophe COURBE `’`** dans les remplacements (elle ne délimite jamais une chaîne JS), jamais l'apostrophe droite. Le dépôt mélange déjà les deux dans les textes utilisateur, donc `’assistant` est cohérent.
2. **`perl -i -pe "s/.../’/g"` SANS `binmode` ré-encode les caractères accentués de chaque ligne touchée en mojibake** (`é` -> `Ã©`). L'avertissement « Wide character in print » est le signe. **Ne jamais utiliser perl pour ça** - `sed` gère l'UTF-8 correctement.
3. **`sed -i` réécrit TOUT fichier qu'on lui passe, même sans substitution** - un glob trop large (`modules/**/*.js`) marque des dizaines de fichiers comme modifiés (fin de ligne / newline finale normalisées), noyant le vrai diff. **Cibler les fichiers un par un**, ou vérifier `git diff` fichier par fichier avant de committer.

**Méthode sûre** : pour un remplacement de texte dans le code, préférer des `sed` ciblés sur une liste explicite de fichiers, apostrophe courbe uniquement, `node -c` sur chaque fichier touché + `git diff` relu, jamais un glob récursif ni perl.

4. **Ajout 2026-08-29 — un script Python de remplacement en masse ancré sur un motif qui n'est PAS unique détruit du contenu silencieusement.** Un patch qui remplaçait le bloc `relations:` de 11 fiches Lexique cherchait, à partir de `id: 'X',`, le prochain `\n    ]`. Pour `discrimination-embauche` dont `relations: []` est en une seule ligne (pas de `\n    ]`), la recherche a continué et avalé **3 fiches entières** jusqu'au `\n    ]` suivant. Détecté par `node scripts/checkLexique.js` (« référence une fiche inconnue »), restauré via `git checkout`. **Règle** : un remplacement scripté doit matcher une chaîne exacte connue (pas « jusqu'au prochain motif »), gérer les formes courtes (`[]` vs `[\n…\n]`), passer par un `assert count == 1` sur chaque ancre, et être suivi de `node -c` + du validateur du domaine (`checkLexique`) AVANT tout commit. Toujours pouvoir `git checkout` (ne rien committer tant que la vérification n'est pas verte).

### 9.25 Générer des `id` qui rejoignent une collection écrite à la main : le garde-fou d'idempotence masque une vraie collision au lieu de la signaler

Rencontré le 2026-08-28, étape 8 du chantier freins : les 17 fiches « frein » sont générées depuis `data/freins.js` et poussées dans `LEXIQUE_FICHES` (corpus rédigé à la main dans `data/lexique.js`). L'id généré `'frein-' + code` valait `'frein-emploi'` pour le code `emploi` — or `frein-emploi` existe déjà comme fiche rédigée à la main (la notion générale « Frein à l'emploi »). Le garde d'idempotence `LEXIQUE_FICHES.some(x => x.id === id)` (prévu pour ne pas ré-injecter au rechargement) a **silencieusement avalé la collision** : 16 fiches créées au lieu de 17, aucune erreur. Trouvé uniquement en comptant dans le navigateur (`LEXIQUE_FICHES.filter(f => f.univers === 'freins-parcours').length` = 16). Corrigé en préfixant `'freins-' + code` (pluriel) — aucun id `frein-*` existant ne peut alors coïncider.

**Règle** : quand on génère des id destinés à être fusionnés dans une collection contenant déjà des entrées écrites à la main, choisir un préfixe/namespace qui ne peut PAS coïncider avec un id existant (vérifier la vraie liste des id). Ne jamais compter sur un garde d'idempotence pour révéler une collision : il est fait pour l'inverse (éviter un doublon de soi-même) et masque le problème. Vérifier explicitement le compte final (`N générés == N attendus`), en test ou en navigateur.

### 9.26 Le module Lexique a son propre validateur, `node scripts/checkLexique.js`, séparé de `npm test`

Rencontré le 2026-08-29 : les fiches Lexique ajoutées aux étapes 5b / 6a / 7 du chantier freins ont été validées avec `npm test` (602 tests verts) mais **jamais** avec `node scripts/checkLexique.js`. Ce script contrôle des règles éditoriales que `npm test` ne voit pas : plafond de `variantesRecherche` par fiche, plafond `voir-aussi`, univers/registres connus, relations valides, id uniques. Les 12 fiches dépassaient le plafond de variantes — le validateur était au rouge depuis le commit `6caae6e`, non détecté pendant ~4 étapes.

**Règle** : après toute modification de `data/lexique.js` (fiche, second niveau, collection, relation, variante de recherche), lancer `node scripts/checkLexique.js` en plus de `npm test`. « 0 erreur » attendu ; les avertissements (« jamais citée… ») sont à lire mais ne bloquent pas. Le script lit `data/lexique.js` seul — les fiches injectées au runtime (`urgence-*`, `freins-*` via IIFE) lui sont invisibles, il faut le lui apprendre explicitement (`estIdProjeteRuntime`) plutôt que le laisser signaler un faux lien cassé.

### 9.27 Un choix proposé à la personne doit toujours être RÉVOCABLE

**Demande explicite de Denis, 2026-08-29** (chantier Ressources, fenêtres de renvoi qui dépendent du département). Une fois le département choisi et mémorisé, aucune des fenêtres qui l'utilisent ne permettait de revenir dessus : la personne qui s'était trompée était bloquée.

**Règle** : chaque fois qu'on demande un choix à la personne (département, type de Repère, mode d'un parcours, option d'un panneau…), l'écran ou la fenêtre qui en découle doit offrir **un moyen visible de revenir sur ce choix** — un vrai bouton, jamais un simple lien texte (voir point 1 et 9.6). Un choix n'est jamais définitif « parce que c'est plus simple à coder » : la personne peut changer d'avis à tout moment. Pour un choix mémorisé en `localStorage`, le bouton l'oublie (`oublierDepartementRessources()` en est l'exemple) puis rouvre le sélecteur. Modèle en place : `htmlLienChangerDepartement()` + `[data-changer-departement]`, câblé dans toutes les fenêtres de renvoi.

### 9.28 Points de vigilance pour la consolidation du module Bilan / « Analyser ma candidature »

**Relevé le 2026-08-29 par lecture directe du code (`htmlBilanRapport`, `htmlBilanAgirChoix`, `htmlBilanCorrection*`, `htmlBilanAssistance*`, `bilanOuvrirEditionCV`, `bilanOuvrirFenetreCoordonnees`, clôture), avant le chantier de consolidation.** Détail complet : `docs/CONSOLIDATION_BILAN_PLAN_2026-08-29.md`, Partie E.

1. **`pageBilanCandidature()` est le seul re-rendu.** La fusion des 3 variables d'état (`_etatAgirBilan` / `_etatCorrectionBilan` / `_etatAssistanceBilan`) en une seule machine à états doit garder **exactement** le même ordre de priorité d'aiguillage (correction > assistance > agir > pas de diagnostic > diagnostic complet > diagnostic en cours). Une inversion = un écran qui s'affiche au mauvais moment.
2. **`bilanViderCachesUI()`** est appelé à la réanalyse et vide `_bilanStatutsCorrection` + les propositions. Décision d'architecture explicite (Denis, 2026-08-22, « point 15 ») : `_bilanStatutsCorrection` est un **cache d'interface**, jamais une source de vérité métier ; la vérité métier persistée est `dossier.bilanCvModifie`. Toute nouvelle persistance de l'avancement des corrections doit passer par un objet **séparé** (`dossier.bilanAvancementCorrection`), remis à zéro à la réanalyse - jamais persister le cache lui-même.
3. **Les fenêtres se re-rendent la page dessous à la fermeture** (`pageBilanCandidature()` sur la croix). Correctif récent (sinon l'alerte structurelle du rapport reste périmée). L'éditeur CV unique et le panneau Candidature unique **doivent garder** ce comportement.
4. **`_etatAgirBilan = false` est posé à plusieurs endroits** (callback des cartes, `onclickPrecedent` de la barre de nav sous forme de **chaîne évaluée**, `demarrerBilanCandidature`). Centraliser ces transitions dans la machine à états ; ne jamais laisser une chaîne `onclickPrecedent` qui référence l'ancienne variable.
5. **`_bilanStatutsCorrection` porte une clé spéciale `_texteAction`** (pas un id de reco) - le code de clôture la filtre explicitement. Ne pas la casser en itérant sur l'objet.
6. **`rendreCarteAxe` / `rendreCarteRecommandation` sont globales, hissées** hors de `htmlBilanRapport` pour le **rafraîchissement ciblé** après « garder comme Repère » / « j'en ai pris connaissance ». La mise en accordéons/buckets par sévérité ne doit pas casser ce rafraîchissement ciblé.
7. **Deux blocs portent le titre « Points à corriger avant tout envoi »** (`htmlBilanAlertesStructurelles`, déterministe : titre/accroche/coordonnées + `htmlAlertes`, alertes prioritaires de l'assistant). C'est **voulu** : sources et logiques différentes. Ne pas « dédoublonner » en fusionnant.
8. **La Synthèse n'est PAS un accordéon** (décision Denis 2026-08-22) : toujours visible, le rectangle entier prend la couleur du verdict (vert = prêt / orange = à ajuster / rouge = à retravailler). « La couleur ELLE-MÊME porte l'information. »
9. **Verrou d'architecture RC-08** : `htmlBilanRapport` n'appelle qu'un point d'entrée **générique** (`bilanOuvrirAgir()`) - le rapport ne doit **jamais nommer ni connaître** les modes de correction. Consolider « rapport + choix de correction sur un écran » = révéler la section des 3 cartes **sur place**, la fonction de rendu restant séparée ; jamais intégrer les cartes dans `htmlBilanRapport`.
10. **`htmlBilanAgirChoix` bloque les 3 cartes tant que `!dossierAStructureExperiences()`** + affiche `blocStructuration` (recap « Votre CV organisé » / « Points à corriger » + 4 boutons : Organiser mon CV, Modifier mes expériences, Mes coordonnées, Modifier mon CV). Cette condition et ce recap doivent atterrir à l'identique dans la vue consolidée.
11. **`blocEditionCV` vs `blocERIP`** : avant de fusionner (bloc 2.3 du plan), vérifier si « Mon projet » utilise les mêmes `CONFIG_BLOC_*` (`_TITRE_ACCROCHE`, `_VOUS`, `_PARCOURS`, `_COMPLEMENTS`, `_COMPETENCES_CV`) ou des configs différentes. Si différentes, la fusion est une **harmonisation de 2 jeux de config**, pas un simple renommage.
12. **La clôture est DÉJÀ unifiée** (`htmlBilanCorrectionCloture` seule ; l'assistance y arrive via `bilanTerminerAgirVersCloture()`). Son texte s'adapte à 3 cas (aucune action / CV modifié dans l'app / formulations copiées seules) - à préserver tel quel. Elle a déjà « Revenir au rapport actuel » **et** « Accueil ».
13. **`_bilanStatutsCorrection` / `_bilanPropositionsParRecommandation` sont des états transitoires** non sérialisés par la disquette. Le diagnostic, lui, vit hors `dossier` (`bilanExporterEtatPourSauvegarde` / `bilanRestaurerEtatDepuisSauvegarde`). La machine à états unifiée doit trancher, champ par champ, ce qui survit à un rechargement.

### 9.29 Un raccourci de « lancement » qui remet à zéro efface un travail devenu persistant, sans la moindre erreur

**Trouvé le 2026-09-01, chantier « Ma comparaison » (sac persistant de Comparer mes pistes).** `comparerLancerAvecPanier()` faisait `comparerReinitialiser()` **puis** `ouvrirComparerPistes()`. Tant que le panier était jetable (vidé à l'entrée du module), ce reset était sans conséquence. Le jour où le panier et la session ont fusionné en un objet **qui doit persister**, ce même reset est devenu un piège : ajouter une piste depuis une fiche métier alors qu'une comparaison était en cours détruisait toute la comparaison. Aucune exception, aucune ligne dans le tracker : juste du travail perdu.

**Règle** : quand un helper « démarrer / lancer / ouvrir » d'un module fait `reset + open`, revérifier ce contrat **à chaque fois que l'état de ce module gagne en persistance** (passage en objet de module, ajout au pont disquette, sac qui survit entre deux visites). Le reset doit vivre **uniquement** dans les gestes explicites de l'utilisateur (« Recommencer », « Tout effacer »), jamais dans un chemin d'accès normal. Après la correction : `comparerReinitialiser()` est le **seul** endroit qui remet `_comparerEtat` à null, et le helper de lancement se contente d'ouvrir. Voisin de 9.13 (copie figée trop tôt) et 9.28 point 13 (trancher champ par champ ce qui survit à un rechargement).

### 9.30 Une maquette validée dont l'implémentation est « à discuter » ne se construit jamais toute seule - elle disparaît en silence

**Trouvé le 2026-09-05, module « Comprendre le cadre » (Se tenir informé). Signalé fermement par Denis : « ça manque surtout de la moitié du concept qu'on a fait. »**

La maquette du parcours « Se tenir informé » comprenait, dès l'origine, **deux voies** : (1) un orienteur à cases à cocher (« Par où commencer ? »), et (2) une **recherche libre** où la personne décrit sa situation avec ses mots et l'application prépare un texte de recherche pour un assistant en ligne, en deux temps. La maquette des deux voies avait été validée par Denis.

Au moment de construire le module (chantier des 7 étapes), seule la voie (1) a été codée. La voie (2) a été « mise de côté à discuter avec Denis » - matérialisée par des commentaires `// à discuter` dans le code et une note dans `modules/comprendre-le-cadre/ARCHITECTURE_TECHNIQUE.md`. **Cette discussion n'a jamais eu lieu.** Le chantier de vérification des 14 rayons a pris le relais, la note s'est enfouie, et pendant des semaines le module a été présenté comme « complet » (statut `[CLOS]` en mémoire, en-tête « implémentation complète des 7 étapes »). Personne n'a décidé de ne pas faire la recherche libre : elle a été **découpée hors périmètre sans que la décision ne remonte à Denis**, puis oubliée. Denis l'a redécouverte lui-même en cherchant « comment on accède là-bas ».

Coût : Denis a dû rouvrir le sujet de zéro, refaire une maquette (v1, v2, v3), re-trancher des points déjà tranchés (persistance, questions par thème), et un vrai sentiment que la moitié du travail conçu ensemble avait été perdue.

**Règles :**
1. **Une maquette validée est un engagement de périmètre.** Toute partie d'une maquette validée qui ne sera PAS codée dans le chantier en cours doit faire l'objet d'une **décision explicite de Denis** (« on ne fait pas X maintenant, on le reporte / on l'abandonne »), jamais d'un simple commentaire `// à discuter` ou d'une ligne dans un doc d'architecture. Un `// TODO` dans le code n'est **pas** un canal de décision : Denis ne lit pas le code.
2. **Un module n'est jamais `[CLOS]` tant qu'une partie de sa maquette validée n'est pas codée OU explicitement retirée par Denis.** Le bon statut est `[EN COURS - avancé, PAS fini]` (cf. 9.23 point 5), avec la liste précise de ce qui reste. Un en-tête de doc qui dit « implémentation complète » alors qu'une voie entière manque est un mensonge par omission qui coûte cher plus tard.
3. **En fin de chantier, comparer l'écran par écran de la maquette validée à ce qui a été livré**, et lister à Denis ce qui n'a pas été fait, avec la raison. Ne jamais laisser un écart maquette/code se refermer en silence.
   - **Récidive (25/12/2026)** : l’introduction en mots simples de la maquette « Au quotidien » (trois métiers) n’est pas dans la fiche codée ; la réserve n’était notée que dans le document du chantier, et Denis croyait le texte en place.

Voisin de la Règle 7 section 10 (un audit/une maquette s'applique à la lettre, jamais de libertés silencieuses) et de la Règle 2bis (tracer le parcours réel complet). La différence ici : ce n'est pas une simplification pendant l'implémentation, c'est une **omission de périmètre entière** qui a survécu à la clôture.

### 9.31 `git mv` puis éditer le fichier : le renommage est indexé, PAS les modifications de contenu qui suivent

**Trouvé le 2026-09-05, migration du contenu de « Comprendre le cadre » (`docs/CONTENU_COMPRENDRE_LE_CADRE/` vers `modules/comprendre-le-cadre/contenu/`).**

Procédure par rayon : `git mv ancien/ nouveau/`, puis éditer les fichiers déplacés (corrections de contenu vérifiées sur les sources officielles), puis `git commit`. Pour 5 fichiers (rayons handicap, jeunes, juridique), le `git mv` avait bien indexé le renommage, mais les **éditions de contenu faites juste après sont restées non indexées** - `git commit` (sans `-a`, sans `git add`) a donc committé les fichiers **au nouvel emplacement mais avec l'ancien contenu**. Les corrections étaient perdues du commit, présentes seulement dans le working tree. Rattrapé par un commit dédié `641e5ef` (`git add` explicite des 5 fichiers, message qui explique le rattrapage).

Autre piège de la même migration : `git rm` **refuse** un fichier qui a des modifications locales (« file has local modifications ») - il faut `git rm -f`, après avoir vérifié qu'on veut bien jeter ces modifications.

**Règle** : après un `git mv` suivi d'éditions du fichier déplacé, **toujours `git add` explicitement le fichier** avant de committer (ou `git add -A` après un `git status` relu ligne à ligne). Ne jamais faire confiance à `git commit` seul pour ramasser des éditions post-`mv`. Vérifier `git show --stat HEAD` juste après le commit : le nombre de lignes changées doit correspondre aux corrections réellement faites, pas seulement au renommage (`R100`).

### 9.32 Une source « vérifiée » dans une liste peut pointer vers la mauvaise page ; un seul WebFetch ne suffit pas à le voir

**Trouvé le 2026-09-05, vérification des 14 rayons de « Comprendre le cadre » sur les sources officielles.**

`liens-verifies.txt` contenait des entrées présentées comme fiables. Deux étaient **fausses** : `service-public-aide-alimentaire` renvoyait vers la fiche `F33775` qui est en réalité une page sur le **chômage** (pas l'aide alimentaire) ; `service-public-115-siao` / `115-samu-social` renvoyaient vers `N20360` qui est la page **APL** (pas le 115). Repointées vers `solidarites.gouv.fr` et la DIHAL, clés renommées, fiches et collectes mises à jour.

En plus, l'outil WebFetch lui-même renvoie régulièrement le **contenu d'une page voisine** pour service-public.gouv.fr (F33775 a rendu « Retour en France chômage », F2837 un certificat militaire, F13898 l'activité partielle...), ou un 404 sur une URL pourtant valide. Une seule requête ne permet pas de distinguer « la source est fausse » de « l'outil a mal récupéré ».

**Règle** : (1) une liste blanche / un registre de sources n'est pas une preuve - au moment d'utiliser une entrée, ouvrir réellement la page et vérifier que son **titre et son contenu** correspondent au sujet, exactement comme pour une URL qu'on ajoute (cf. 9.16). (2) Quand un `WebFetch` rend un contenu qui ne colle pas au sujet attendu, faire un `WebSearch` sur l'intitulé pour retrouver le bon numéro de fiche, puis re-fetch - ne jamais conclure « la source est morte / fausse » sur un seul essai raté. (3) Accepter de dater une adresse `à vérifier` (colonne date vide, lien non cliquable, LECONS 9.16) plutôt que de la marquer vérifiée sur la foi d'un seul fetch ambigu.

### 9.33 Renommer un bouton ou un concept : grep TOUS ses libellés, y compris la barre d'étapes et l'aide guidée

**Trouvé le 2026-09-06, chantier « Affiner ma recherche ».** L'orienteur « Par où commencer ? » a été renommé « Affiner ma recherche » (décision Denis). Le titre `<h1>` de l'écran et l'encart d'accueil ont été changés, mais **le libellé de la même étape dans la barre d'étapes du module** (`COMPRENDRE_LE_CADRE_ETAPES`, fil d'Ariane) est resté « Par où commencer ? » - visible sur la capture d'écran de test. Il a aussi fallu mettre à jour l'aide guidée (`AIDE_PAGES`, `js/app.js`) et deux textes de présentation dans `data/metiers.js` qui parlaient d'« un orienteur ».

**Règle** : renommer un élément d'interface = `grep` de **toutes** ses formulations (le nom exact, mais aussi les périphrases : « orienteur », « par où commencer », « un assistant qui vous oriente »...) dans `modules/`, `js/app.js`, `data/`. La liste des endroits où un même concept apparaît : titre d'écran, bouton d'accès, encart de renvoi, **barre d'étapes / fil d'Ariane**, aide guidée (`AIDE_PAGES` / `AIDE_FENETRES`), textes de présentation du module (`data/metiers.js`), base de connaissances de la recherche d'accueil (`data/baseConnaissancesERIP.js`). Prolonge 9.9 (icône phare identique partout) appliqué aux **libellés**.

### 9.34 Un parseur « tolérant » de contenu à main levée : construire d'abord le fichier au format que le parseur attend, jamais l'inverse

**Chantier « Comprendre les chiffres », blocs 3-4 (2026-09-06).** Le module lit des fichiers `contenu/<mois>.md` produits par l'outil de veille. En codant le parseur en premier puis en écrivant le contenu « à peu près », plusieurs bugs sont apparus au navigateur : une parenthèse `(dont 19 % depuis deux ans)` prise pour une date ; un `**gras**` coupé en deux `<p>` parce que le paragraphe d'intro était écrit sur deux lignes ; « environ 51 000 offres diffusées » + un gabarit de phrase « ont été diffusées » = redondance ; des comparaisons entre `17 500 personnes` et `+1,7 %` mises côte à côte parce que le parseur ne distinguait pas la nature.

**Règle** : (1) le format du fichier de contenu et le parseur se décident ENSEMBLE - écrire un exemple de fichier complet, le passer dans le parseur, corriger les deux jusqu'à ce que le rendu soit juste, AVANT de généraliser. (2) Une regex de date ne matche que ce qui ressemble à une date (année, « trimestre », « provisoire »), jamais « la première parenthèse ». (3) Un gabarit de phrase ne doit jamais répéter un mot déjà dans la valeur : soit la valeur porte l'unité (« 51 000 offres »), soit la phrase, jamais les deux. (4) Ne jamais afficher côte à côte deux nombres de nature différente (un compte et un pourcentage) : un helper `mêmeNature(a, b)` garde-fou.

### 9.35 Les fichiers de contenu d'un module s'écrivent en français impeccable comme le reste - le front-matter aussi dès qu'une valeur est affichée

**Même chantier.** Les trois `contenu/*.md` ont d'abord été écrits sans accents (`avril a juin`, `chomage localise`, `offres diffusees`), par réflexe « c'est de la donnée, pas du texte d'interface ». Or le module affiche `periode`, les intitulés de section, les puces : tout se retrouve à l'écran, sans accents. Il a fallu tout réécrire.

**Règle** : un fichier de contenu lu par l'application est du texte d'interface. Accents partout, y compris dans les valeurs de front-matter qui s'affichent (`periode`, `prochaine_maj`...). Seules les **clés** de front-matter et les identifiants techniques restent en ASCII.

### 9.36 Un graphe en barres d'une valeur qui bouge peu : choisir une base qui ne transforme pas 0,2 point d'écart en barre 5 fois plus courte

**Même chantier.** Le premier graphe SVG de la couche 1 partait d'une base `min - (max - min) * 0.25`. Pour une série 7,6 / 7,6 / 7,6 / 7,8, ça donnait des barres dans un rapport de 1 à 5 : visuellement, le taux avait « explosé ». C'est un mensonge par l'échelle.

**Règle** : pour un indicateur qui varie de quelques dixièmes, la base du graphe doit rester assez basse (`min - max((max-min) * 1.5, |min| * 0.1, 0.5)`) pour que la plus petite barre garde une hauteur crédible. La maquette d'origine le faisait déjà (rapport ~1,25 pour un écart de 0,5 point) : la reprendre, pas réinventer une échelle plus « lisible ».

### 9.37 Avant d'écrire une fiche « Comprendre le cadre », grep le corpus de fiches, pas seulement le registre de liens

**Le 2026-09-08.** Une fiche `emploi-clause-sociale-insertion` a été écrite, testée, committée (`d418529`), puis découverte en doublon de `accompagnement-clause-sociale-plie` déjà en ligne (même sujet, même source `economie-clauses-sociales`, même intention). Avant d'écrire, un `grep` avait bien été lancé - mais sur `liens-verifies.txt` et `sources.txt` seulement, pour trouver des adresses réutilisables. Jamais sur `modules/comprendre-le-cadre/contenu/*/*.md`. La fiche a dû être supprimée, son seul apport réel (obligation loi Climat au 22 août 2026) reporté dans la fiche existante.

**Règle** : avant de créer une fiche, `grep -rli "<mots-clés du sujet>" modules/comprendre-le-cadre/contenu/` en excluant les `.collecte.md`. Le sujet peut déjà vivre dans un **autre rayon** que celui auquel on pense (ici : la clause sociale est un sujet « accompagnement / structures de l'insertion », pas « contrats de travail »). C'est l'application directe du non-négociable « une seule source de vérité, jamais de duplication » : il vaut pour le contenu autant que pour le code.

### 9.38 Élargir une condition de rendu sans élargir la garde de câblage EXACTEMENT pareil : une page entière devient inerte

**Le 2026-09-16, page "Votre objectif"**, signalé par Denis avec une frustration pleinement justifiée ("je ne peux rien choisir sur cette page", "toute la page objectif que je ne peux pas cliquer") après une série d'allers-retours déjà éprouvante ce jour-là. En élargissant le bloc entreprise/destinataire de "Votre objectif" à candidature spontanée/reconversion (commit `e16c646`), le RENDU (`contenuModeRecherche()`) a bien été élargi correctement, imbriqué dans `if (mode === 'metier') {...} else if (mode === 'domaine') {...}` - ce bloc n'existe donc dans le DOM QUE si un mode a déjà été choisi. Mais la garde de CÂBLAGE (`wireModeRecherche()`, plus bas dans le même fichier) a été élargie séparément, en revérifiant seulement `dossier.objectif`/`dossier.typeRecherche` - jamais `dossier.modeRecherche`, la vraie condition qui décide si le bloc existe réellement dans le DOM à cet instant. Résultat : dès l'arrivée normale sur "Votre objectif" (aucun mode encore choisi - l'état de TOUTE personne au premier chargement, pas un cas limite), `bilanCablerCiblageOffre()` cherchait un champ absent du DOM, un `addEventListener` sur `null` levait une exception qui arrêtait net le reste de `wireModeRecherche()` - y compris le câblage des boutons "métier précis"/"domaine" plus bas dans cette même fonction. Plus rien de cliquable sur toute la page : un bug bien plus grave que celui qu'on cherchait à corriger, et provoqué par le correctif lui-même. Rattrapé le jour même en urgence (`2ded754`).

**Règle** : quand une condition de rendu conditionnel (`if (x) { html += ... }`) est élargie, la garde de câblage qui lui correspond doit être élargie EXACTEMENT PAREIL - jamais en redécrivant la même condition métier "de mémoire" un peu plus loin dans le fichier (risque réel de diverger, même sans le vouloir). Le plus sûr : faire vérifier au câblage la **présence réelle de l'élément dans le DOM** (`zone.querySelector('#monChamp')`) plutôt que de deviner si le rendu a dû avoir lieu - une seule source de vérité, jamais deux conditions à maintenir en synchronisation à deux endroits différents. Symptôme à reconnaître : une exception JS non interceptée au milieu d'une fonction de câblage arrête tout ce qui vient APRÈS elle dans cette même fonction, sans erreur visible ailleurs qu'en console - un écran qui devient "tout entier inerte" après une modification ciblée en est la signature quasi certaine, jamais un simple ralentissement à traiter au fil de l'eau.

**Règle complémentaire, sur comment ça a échappé à la vérification avant de committer** : le test au navigateur fait juste avant ce commit portait sur l'état "mode déjà choisi" (celui qu'on venait de construire/vérifier), jamais sur l'état RÉEL de première arrivée sur l'écran (mode pas encore choisi) - exactement l'inverse d'un vrai premier passage. Après toute modification d'un écran à choix progressifs (jetons, étapes, accordéons), tester systématiquement l'état "rien n'est encore choisi" en plus de l'état qu'on vient de construire - c'est souvent l'état le plus fréquent en usage réel (toute nouvelle personne qui arrive), et le plus vite oublié en test parce qu'on reste concentré sur le cas qu'on vient de coder.

### 9.39 Changer une règle centrale (ex. « un bloc est ouvert par défaut ») révèle les comportements qui dépendaient de la hauteur de la page

**Symptôme (2026-09-29).** Après avoir ouvert tous les blocs numérotés dès l'arrivée, Cohérence s'ouvrait EN BAS de page : le bouton « Je commence » (bas de la présentation) gardait sa position, alors qu'avant les blocs fermés rendaient la page courte et la position retombait toute seule en haut. Même famille : `ouvrirAts()` remontait la page à CHAQUE rendu (chaque clic du panneau), et un module qui restaure `scrollY` à chaque rendu gardait la position de la présentation.
**Règle.** Toute page atteinte depuis une page de présentation se remonte EXPLICITEMENT en haut à l'arrivée (brique : `_arriveeDepuisPresentation` / `consommerArriveeDepuisPresentation`, `data/metiers.js`), et ne remonte JAMAIS lors d'un re-rendu du même écran. Après tout changement de règle d'ouverture ou de hauteur : mesurer `scrollY` à l'arrivée et après un clic, sur tous les modules concernés.

### 9.40 Deux champs pour la même donnée (`lienOffre` / `texteOffre`) : l'un écrit, l'autre lu, la donnée n'arrive jamais

**Symptôme (2026-09-29).** L'offre saisie dans le panneau « Candidature » partagé était écrite dans `rechercheCandidature.lienOffre`, alors que le Bilan et la Cohérence lisaient `texteOffre` : l'offre n'atteignait jamais le prompt du Bilan et le champ se vidait à l'écran au re-rendu. De même, l'écran « Les mots de votre CV » lisait un état (`saisieLibre`) que son propre écran ne produisait jamais : le mode « J'ai une offre » ne pouvait pas activer le bouton.
**Règle.** Avant de brancher un champ, vérifier bout en bout QUI l'écrit et QUI le lit (grep des deux noms), y compris sur le mode le moins testé. Une donnée = un champ ; à défaut, écrire les deux et lire avec repli.

### 9.41 Un document « déposé » n'est pas un document « validé » ; et `git add <dossier>` embarque les changements des autres

**Symptôme (2026-09-29).** Fermer la fenêtre de vérification sans enregistrer laissait le texte du CV dans le dossier : le dépôt suivant le réutilisait comme s'il était validé.
**Règle (décision Denis).** Un CV n'est validé que lorsqu'il est passé par la fenêtre de vérification ET enregistré ; tant qu'il ne l'est pas, les autres points du parcours sont désactivés (`appliquerVerrouBlocs`) et fermer la fenêtre = comme si rien n'avait été déposé (`_depotCVRestaurer`).
**Piège de méthode.** `git add css` a embarqué dans un commit une modification d'un autre chantier (`css/mise-en-page-maquette.css`) : toujours nommer les fichiers, et relire `git status` avant de committer un dossier.

### 9.42 Un banc de mesure « le CV a-t-il changé ? » doit comparer la feuille de style, pas seulement le contenu
**Symptôme (2026-09-29).** L'inventaire « bouton × modèle » a jugé 26 réglages morts sur 25 modèles ; en réalité 22 fonctionnaient (bordures, coins arrondis, lecture guidée, espacement, interligne...). Cause : le banc n'empreignait que `#conteneurPage`, alors que ces réglages ne changent que le CSS (`<style>` hors de la page).
**Règle.** Tout comparateur avant/après du rendu inclut le texte des `<style>` de l'iframe. Un verdict « sans effet » se recoupe : test ciblé avec des données qui peuvent activer le réglage (deuxième page, accroche, condition), et jamais de retrait de bouton avant ce recoupement. Autre piège vu le même jour : des mesures anciennes (avant un correctif) fusionnées avec des récentes ; toujours remesurer ce qui a été touché depuis.

### 9.43 Un test qui contrôle un VRAI fichier avec une date figée casse la publication de l'outil de veille, et l'écran n'expliquait rien
**Symptôme (2026-10-15).** Denis valide des numéros dans le sas de « Qui fait quoi » : « Rien n'a été enregistré. Les vérifications automatiques ont échoué », deux fois de suite, sans autre détail.
**Cause.** L'outil date chaque fiche validée du jour même ; `tests/monTerritoire.test.js` contrôlait les vrais `lieux.txt` et `employeurs.txt` avec une date du jour FIGÉE (`2026-10-12`). Dès le 13 octobre, la date du jour était « dans le futur » pour le test, qui échouait, et l'outil annulait tout. De plus, les trois écrans de publication (liens, territoire, sas) n'affichaient pas la liste des contrôles refusés.
**Règle.** (1) Un test qui lit un fichier réel modifié par l'outil de veille utilise la vraie date du jour, jamais une date figée (la date figée reste valable pour les jeux d'essai internes). (2) Tout échec de « Publier » doit lister les contrôles refusés à l'écran (`detailEchec` dans `outils/veille.html`), jamais un message général seul. (3) Pour reproduire un échec de publication sans toucher au dépôt réel : cloner le dépôt dans le scratchpad et rejouer `creerDepot(clone).publier(...)`.

### 9.44 La flèche « Précédent » du navigateur saute par-dessus un module, et un fichier de module ne peut pas s'inscrire auprès de `js/app.js` au chargement
**Symptôme (2026-10-16, signalé par Denis).** Dans « Qui fait quoi », après plusieurs écrans (secteur, fiche), la flèche « Précédent » du navigateur ramène à l'accueil de l'application. Même comportement dans les autres modules. Le public peu à l'aise avec l'informatique utilise cette flèche par habitude et abandonne s'il arrive à chaque fois sur l'accueil.
**Cause.** Seule `naviguerVers()` ajoute une entrée à l'historique du navigateur ; un module qui change d'écran en interne (état propre, redessin) n'en ajoute aucune. Un « Retour » de module qui recule dans une pile locale ne protège pas non plus la flèche du navigateur.
**Règle.** Tout module à écrans internes branche la brique B.24 (`historiqueInterneEmpiler` / `Marquer` / `Brancher`, `js/app.js`) et recule par `history.go(-n)`. **Piège rencontré en la codant** : `modules/*/index.js` est chargé AVANT `js/app.js` ; un `if (typeof historiqueInterneBrancher === 'function')` exécuté au chargement du fichier est faux sans aucune erreur, et la restauration ne marche pas. S'inscrire au premier dessin de la page. Une pile de retour écrite à la main sans entrée d'historique correspondante (l'ancien `_mtPile = [{ecran:'accueil'}]` des raccourcis) casse le « Retour » dès qu'il passe par l'historique : chaque écran du chemin doit avoir sa propre entrée (`_mtOuvrirSurChemin`).

### 9.45 Un essai qui recule dans l'historique du navigateur sort de la page si personne n'a cliqué, et un module qu'on retrouve par une entrée neuve doit reconstruire sa chaîne
**Symptôme (2026-10-16).** Pendant les essais navigateur de la flèche « Précédent », la page se rechargeait toute seule au milieu d'un parcours (`history.go(-2)` depuis une fiche), de façon intermittente.
**Causes (deux).** (1) Chrome ignore, quand on recule, les entrées d'historique créées par une page sans clic réel (protection contre les pages qui piègent le bouton retour) : les clics par script (`element.click()`) des essais n'en comptent pas, le recul sort alors du document. Un vrai clic dans la page avant l'essai règle le problème ; un vrai utilisateur clique toujours. (2) Vrai défaut, trouvé en cherchant : quand on revient dans « Qui fait quoi » depuis un autre module, la page est réaffichée par une entrée d'historique NEUVE, alors que la pile du module garde ses écrans ; un « Retour » qui recule de n entrées sortait du module. Réparé par `_mtReconstruireHistorique()` (la chaîne est rejouée, une entrée par écran).
**Règle.** Tout module qui recule par `history.go(-n)` vérifie, à chaque dessin, que son historique correspond à sa pile (entrée neuve avec une pile non vide : reconstruire). Les essais de navigation commencent par un vrai clic (consigne en tête de `parcours_smoke.js`). Une sortie inattendue de la page pendant un essai est un signal à tracer (`history.go`, `popstate`, `pagehide` dans `sessionStorage`), pas un incident à relancer.

### 9.46 Une faute de syntaxe dans outils/veille.html casse TOUTE la page de l'outil de veille, et seul un essai APRÈS la dernière modification la voit (2026-10-17)
**Symptôme.** Denis relance l'outil de veille : le bouton « Dépôt » a disparu et « Qui fait quoi » ne fait rien. **Cause.** Une apostrophe non protégée (`n'est`) dans une chaîne JavaScript, ajoutée dans la toute dernière retouche (aide sous le champ zone). Le script ne se lit plus, donc plus rien ne s'exécute (la pastille Dépôt est affichée en fin de script). J'avais testé la page avant cette retouche, pas après. **Règle.** (1) Après CHAQUE modification de `outils/veille.html`, relire les scripts (le test `outils/veille.html : les scripts de la page se lisent sans erreur` le fait dans `npm test`) ; (2) pas d'apostrophe droite dans une chaîne JavaScript écrite par un script de remplacement : utiliser l'apostrophe typographique ou une vérification de lecture ; (3) un essai de navigateur ne vaut que pour l'état du fichier au moment de l'essai : refaire l'essai après la dernière retouche, même « de deux minutes ».

### 9.47 Un essai qui lit une VRAIE fiche modifiée par l'outil de veille casse la publication de cette même fiche (2026-10-18)
**Symptôme.** Publication d'essai d'une fiche sur un clone du dépôt : « les vérifications automatiques ont échoué », alors que le code était juste. **Cause.** Mes essais de `veilleFiche` modifiaient le texte lu dans `emploi-cesu.md` ; or l'outil venait justement de modifier ce fichier (titre, révision) avant de lancer les tests, donc les attentes (« révisions vides », « 5 fiches aux fins de ligne Windows ») ne tenaient plus. Les fins de ligne du poste de Denis (CRLF) ne sont pas non plus celles d'un clone propre. **Règle.** Un essai d'édition travaille sur un **jeu d'essai écrit dans le test** (texte fixe, fins de ligne fabriquées par le test), jamais sur un fichier réel que l'outil peut modifier. Seul l'essai « relire tout le corpus réel » lit les vraies fiches, et il ne doit dépendre ni de leur contenu précis ni de leurs fins de ligne. Rejouer toute nouvelle publication sur un clone (`git clone -c core.autocrlf=false`) avant de la proposer.

### 9.48 Deux éléments de la même page de veille avec le même `id` : la saisie va dans le mauvais (2026-10-18)
**Symptôme.** Dans l'écran de modification d'une fiche, taper dans « Texte de la fiche » ne changeait rien. **Cause.** Le tableau de la liste des fiches et la grande case de texte s'appelaient tous deux `ficCorps` : `getElementById` rendait le tableau. **Règle.** Dans `outils/veille.html` (une seule page très longue), préfixer chaque nouvel `id` par le nom de son écran (`ficTexte`, pas `ficCorps`) et chercher l'identifiant (`grep 'id="nom"'`) avant de le créer ; l'essai navigateur doit réellement taper dans chaque champ, pas seulement lire l'écran.

### 9.49 Un champ « facultatif » masque ce qui en dépend : essayer le cas où il est vide (2026-10-18)
- **Symptôme** : numéros de téléphone par magasin saisis, mais invisibles sur la fiche publique. **Cause** : l'affichage testait `aff.telephone`, qui exige le numéro GÉNÉRAL de la fiche, pourtant facultatif. Les essais Node de la partie 1 passaient, seul l'essai navigateur d'une fiche sans numéro général l'a révélé. **Règle** : pour toute donnée facultative, essayer aussi le cas « vide » du champ voisin ; un numéro tient sur une seule ligne (espaces insécables) ; ne jamais écrire « Toute la France » pour un repérage limité à quelques départements.

### 9.50 L'OUTIL DE VEILLE aussi : de vrais boutons, jamais de liste déroulante, de pastille cliquable ni de lien souligné (2026-10-18)
- **Symptôme** : Denis a vu « Quel établissement ? » (liste déroulante), des pastilles « + mot » (spans cliquables) et des adresses en liens texte dans l'outil, et a redemandé « des boutons simples ». **Cause** : la règle du point 1 de la section 9.6 était appliquée à l'application, pas à l'outil `outils/veille.html`, et le style `a.btn` n'enlevait le soulignement que dans deux fenêtres. **Règle** : tout ce qui se clique dans l'outil est un `<button class="btn petit">` (ou un `<a class="btn">` sans soulignement, partout via la règle CSS globale) ; un choix entre quelques éléments = une rangée de boutons (le choisi en `primaire`, `aria-pressed`) ; une adresse affichée en texte simple n'est jamais un lien, le bouton « Ouvrir » est à côté.

### 9.51 Un libellé de contrôle ne promet jamais plus que ce qui a été contrôlé (2026-10-18)
- **Symptôme** : le contrôle automatique du sas affichait « contrôle concluant » (en vert) sur des cartes dont le numéro de téléphone n'avait PAS été retrouvé : sur 255 cartes « concluantes », 108 avaient un numéro non confirmé. Denis l'a vu à l'essai (« il a regardé le site, pas le numéro »). **Cause** : le verdict ne tenait compte que du site ; l'étiquette générale disait plus que le contrôle. **Règle** : le verdict reprend TOUT ce que la carte contient (site, page de recrutement, chaque numéro) ; trois niveaux honnêtes (« tout retrouvé » seulement si tout est retrouvé, « à compléter » avec le motif, « à chercher » ou « à ouvrir » sinon) ; chaque ligne non confirmée le dit en toutes lettres (« le contrôle n'a donc PAS confirmé ce numéro »). Autre piège trouvé dans la foulée : un mot cherché dans un lien doit l'être en mot entier (« emploi » ne doit pas retenir « remploi »).

### 9.52 Avant de concevoir l'écran d'un outil de données, vérifier si la source officielle fait déjà le travail à la main (2026-10-18)
- **Symptôme** : cinq choix d'écran (lieu, secteur, filtres) et une maquette ont été faits pour l'outil de prospection ; c'est la question de Denis (« peut-on le faire à la main ? ») qui a montré que le site officiel et son export CSV filtrent déjà presque tout (commune, activité, forme juridique, effectif, date de création). **Cause** : on a conçu le confort avant d'établir le besoin réel et de regarder ce qui existe déjà (y compris des outils publics comme Immersion Facilitée). **Règle** : avant une maquette, poser trois questions et les écrire dans le plan : quel est le vrai manque ? que fait déjà l'outil officiel à la main (à ouvrir et lire, pas supposer) ? l'outil est-il un carnet ou une recherche ?

### 9.53 Un jeu de données ouvert se lit après avoir regardé CE QU'IL COMPTE : une annonce n'est pas un événement (2026-10-18)
- **Symptôme** : le portrait de « Comprendre les chiffres » publiait « environ 1 480 procédures collectives en Dordogne » tirées du BODACC ; les annonces de jugement d'ouverture sont près de 4 fois moins nombreuses (372 sur 12 mois). Le même jeu a montré que les « radiations d'office » n'existent que pour la Dordogne (0 en Haute-Vienne) et que les « créations » du BODACC valent environ la moitié de celles de l'Insee. **Cause** : on a compté les lignes de la famille « Procédures collectives » sans regarder leur nature (ouvertures, clôtures, dépôts d'état des créances, plans...), et sans comparer deux départements sur le même champ. **Règle** : avant de publier un chiffre tiré d'un jeu ouvert, répartir les lignes par nature, vérifier que le champ est rempli de la même façon dans chaque territoire, et dire ce qu'on compte (annonces ou entreprises) dans la phrase publiée. Plan et chiffres : `docs/CHANTIER_REPERES_ENTREPRISES_TERRITOIRE_2026-10-18.md`.
- **Vu à nouveau le 27/12/2026** : un fichier commun (journal, nouveautés, consignes) modifié par deux séances part en entier avec `git commit -- chemin`, lignes de l’autre comprises. Avant d’enregistrer : `git status` ; si une ligne est « MM » ou porte un autre travail, lire `git diff HEAD` de ce fichier.

### 9.53 Plusieurs sessions dans le même dossier : jamais `git commit -a`, toujours `git add <fichier>` (2026-10-19)
- **Symptôme** : un commit de documentation fait avec `git commit -am` a emporté les modifications non commitées d'une autre session (Lexique, module Comprendre les chiffres, outil de veille, tests) sous un faux message. **Cause** : `-a` valide tout ce qui est modifié dans le dossier, pas seulement le fichier de la session ; deux sessions travaillaient en même temps dans le même dépôt. **Règle** : dès qu'une autre session est liée ou active, ne jamais utiliser `commit -a` ni `add -A` ; ajouter seulement les fichiers de sa propre tâche, puis vérifier `git show --stat HEAD` avant de poursuivre. Réparation faite le jour même : `git reset --mixed HEAD~1` (rien perdu, rien poussé) puis nouveau commit du seul fichier concerné.
- **Rechute le 20/12/2026 (deux fois)** : `git add docs/video_presentation/court` a emporté un scénario d'une autre conversation, puis un fichier partagé (`CONSIGNES_DE_DENIS_A_SUIVRE.md`) a été enregistré en entier avec un paragraphe que l'autre conversation n'avait pas encore validé. **Règle ajoutée** : avant d'enregistrer un fichier partagé (consignes, journal, état des chantiers), lancer `git diff <fichier>` et ne garder que ses propres lignes ; sinon, préparer seulement ses lignes (`git add -p`).

### 9.54 Un bouton « adopté » dans la barre du bas ne doit jamais ne rien faire, et une suggestion qui ajoute du contenu doit être mesurée (2026-10-19)
- **Symptôme** : (1) dans « Un CV, plusieurs métiers », « Mettre à jour et continuer » (barre du bas) ne faisait rien : il revalidait la relecture déjà validée et redessinait le même écran. (2) Une suggestion de mise en page « Ajouter 5 compétences » était proposée alors que le CV débordait la page : les suggestions d'équilibre n'étaient pas mesurées comme les autres.
- **Cause** : (1) `_barreAdopterBoutonEtape` recopie dans la barre un bouton de la page sans se demander s'il a encore un effet. (2) `_pdfCalculerSuggestions` ne contrôlait la hauteur que des suggestions ordinaires.
- **Règle** : un bouton recopié dans la barre doit avoir un effet visible, sinon la barre garde le bouton du module ; toute suggestion qui ajoute des lignes se mesure et se retire si elle dépasse la page.

### 9.55 Un essai de l'outil de veille sur une « copie » doit être prouvé sur la copie, sinon il écrit dans le vrai dépôt (2026-10-19)
- **Symptôme** : en essayant le sas, une fiche de test a été publiée avec la date du jour DANS LE VRAI dépôt (commit `d8b92e69`, annulé aussitôt par `git revert`, `f566c94b`).
- **Cause** : la commande de lancement enchaînait `cd copie && ...; (node serveur &)` : le `;` lançait le serveur même quand le `cd` n'avait pas abouti (clone encore en cours), donc depuis le vrai dépôt ; le second serveur, lancé dans la copie, n'a pas pu prendre le même port et le navigateur parlait au premier.
- **Règle** : lancer un serveur d'essai avec `cd copie && node ...` (jamais `;`), puis CONTRÔLER avant tout clic qui écrit : le processus (`Get-CimInstance Win32_Process`) et son dossier, ou une chaîne unique de la copie dans la page. Un essai qui écrit (publier, importer) ne se fait que sur une copie dont on a vu la preuve.

### 9.56 Un module refondu qui renvoie vers une page partagée non refondue : la sortie du parcours montre l'ancien décor (2026-10-19)
- **Symptôme** : à la fin de « M'entraîner à un entretien » (barre Préparer, Assistant, S'entraîner, Terminé), le bouton « Voir ma préparation » envoie sur « Vos documents » (`pageResultats()`), qui affiche l'ANCIENNE barre générale (Expérience, Environnement, Action...), un bandeau « Il manque vos coordonnées » et « Adaptation au métier » (réglages qui orientent l'assistant, déjà utilisé). Même appel pour la lettre. Signalé par Denis (capture, 2026-10-19).
- **Cause** : la refonte a porté sur le module, pas sur la page de sortie partagée ; `pageResultats()` sait déjà afficher la barre de Découverte et celle de « Un CV, plusieurs métiers », mais pas celles de la lettre ni de l'entretien.
- **Règle** : refondre un module = tracer aussi SES SORTIES (`grep naviguerVers`) et vérifier que chaque écran où il envoie la personne porte le même décor ; sinon le noter comme dette dans `BRIQUES_COMMUNES.md`. Chantier à ouvrir seulement sur accord de Denis (`[effort : haut]`, maquette d'abord, page partagée avec le CV).

### 9.54 Toute date AFFICHÉE se lit en français : jour, mois, année (demande impérative de Denis, 2026-10-20)
- **Symptôme** : des dates s'affichent à l'écran à l'américaine (2026-10-20, année puis mois puis jour) dans l'outil de veille (sas, listes, aperçus avant et après) et l'outil de prospection (annonces, ventes). **Règle** : toute date vue par une personne s'écrit « 20/10/2026 » ou « 20 octobre 2026 » (mois seul : « octobre 2026 »), jamais « 2026-10-20 ». Le format année-mois-jour reste réservé aux fichiers de données (en-têtes, colonnes d'un registre), jamais à l'écran. Vaut pour les deux outils, l'application et les messages de Claude à Denis. **À chaque case** : chercher les dates affichées avant de rendre la main (outil de veille : `dateFr()`, `moisFr()` ; application : `_comprendreLesChiffresDateEnClair()` ; prospection : `toLocaleDateString('fr-FR')`).

### 9.57 Une forme « vide » ne fait jamais disparaître ce qu'elle recouvre ; un réglage de formes ne se fait pas par un panneau qui rebâtit toute la page (2026-10-20)
- **Symptôme** : (1) forme décorative en remplissage « Vide » : un rond posé sur l'en-tête effaçait le métier et du texte (capture de Denis) ; (2) « Placement libre » affichait un message et un bouton « Terminé » sur l'aperçu, le panneau « Formes » s'ouvrait au-dessus de l'aperçu et le repoussait, et chaque déplacement rebâtissait tout l'aperçu (image qui saute) ; (3) onglets d'aperçu : le texte de Denis (« là où c'est blanc l'écriture sera noire ») a été compris comme « une découpe qui montre le papier ».
- **Cause** : « vide » a été codé comme une découpe opaque de la couleur du papier posée PAR-DESSUS le texte, sans vérifier avec Denis ce que devient le texte recouvert ; le réglage à la main est passé par un mode à part au lieu de se faire en touchant la forme ; tout changement de forme appelle `_mepRerendre`.
- **Règle** : une forme ne cache JAMAIS de texte : en « vide », le texte recouvert reste lisible, recoloré pour contraster (fond papier, écriture foncée). Les formes se déplacent et se redimensionnent en les touchant directement sur l'aperçu, sans mode, sans message, sans bouton « Terminé ». Un réglage de formes ne reconstruit pas l'aperçu : on met à jour la forme en direct. Faire essayer à Denis la sémantique d'une option (maquette ou capture) avant de la coder quand son sens peut se lire de deux façons.

### 9.58 Ouvrir un réglage à de nouveaux modèles : remettre à zéro celui du modèle d'avant, et mesurer le nombre RÉEL de colonnes (2026-10-21)
- **Symptôme évité** (étape 4.2, colonne dessinée sur tous les CV à deux colonnes) : un réglage de colonne (bord droit ou vallonné, forme, sens, arche) laissé par Colonne à vague aurait suivi la personne sur le Standard ou un modèle Sobre, qui n'en déclarent aucun ; et la table des capacités disait « colonne » à un CV encore à une colonne.
- **Cause** : les recettes des modèles n'écrivent dans l'aperçu QUE les champs qu'elles déclarent (`_pdfEcrireRecetteDOM`) ; un réglage absent reste sur la valeur du modèle précédent. La table des capacités dit ce que le modèle PEUT faire, pas ce que le CV affiché fait.
- **Règle** : quand un réglage s'ouvre à des modèles qui ne le déclaraient pas, (1) le remettre à sa valeur de départ au changement de modèle (`_pdfRazColonneSimple`, appelé par `_pdfEcrireRecetteDOM` et par `_pdfRazBordBandeauSimple`) ; (2) lire l'état réel du CV affiché (classe `deux-col`) pour décider des onglets, jamais seulement la table ; (3) un essai doit chercher l'effet sur les modèles qui ne l'avaient pas avant (`colonnesTousModeles`, `colonnesTirage`).

### 9.59 « À compléter » ne se met que sur un champ à remplir, jamais sur un titre ni sur un bouton ; un bouton recopié dans la barre du bas ne doit jamais être un doublon muet (2026-10-24)
- **Symptôme** : « Document 3 : mes préparations d'entretien (à compléter) », « Préparer mes entretiens (à compléter) », un bouton « Mettre à jour et continuer » qui ne faisait rien dans « Un CV, plusieurs métiers » (page 3), « CV 1 » sans l'intitulé du CV, un bouton « Télécharger toutes mes préparations » avec une seule préparation. **Cause** : le remplacement automatique de « facultatif » par « à compléter » (F1) a touché des titres et des libellés de boutons ; le bouton de relecture était resté dans la page alors que les propositions s'appliquent seules depuis l'import. **Règle** : « à compléter » seulement sur un champ ; un élément de la page qui n'a plus d'effet est retiré, pas laissé ; une étiquette « CV n : intitulé » vient d'une seule fonction (`ucpmLibelleCv`) ; une action « tout » n'est proposée qu'avec au moins deux éléments.

### 9.60 Un drapeau « venant de tel parcours » pose pour un document ne doit jamais valoir pour un autre (F6, 2026-10-25)
- **Symptôme** : après une lettre écrite avec l'assistant, « Reformuler et présenter mon CV » se comportait comme si tout était déjà fait (pas d'« Adaptation au métier », barre d'étapes de la lettre, document actif = lettre). **Cause** : `_origineCoLettre` est posé à l'import de la lettre et jamais remis à zéro, et lu sans regarder le document en cours ; `dernierDocumentPrepare` restait à 'lettre'. **Règle** : tout drapeau d'origine se lit avec le document concerné (`coLettreEnCoursLettreCo(dossier, docActif)`), et un parcours qui ne travaille qu'un document remet le document actif à son entrée.

### 9.61 Poser un style dans le dossier puis redessiner la page : l'ancien aperçu réécrit l'ancien modèle (« Mes modèles », 2026-10-25)
- **Symptôme** : un clic sur une carte de « Mes modèles » posait le style dans `dossier.pdfReglages`, mais quelques instants plus tard le dossier contenait de nouveau l'ancien modèle (l'étiquette disait « modèle 1 », l'aperçu montrait le modèle 3). **Cause** : `_appliquerReglagesMiseEnPageCV` pousse les réglages canoniques à l'aperçu déjà monté (l'ancien) puis l'aperçu se rafraîchit et réécrit `dossier.pdfReglages`, avant que la page ne soit remplacée. **Règle** : avant de redessiner la page après avoir posé un style, vider `#zonePdfInlineCV` (retirer l'ancien aperçu) ; ne jamais relire l'état d'un aperçu pendant que la page se refait (`_mgStyleCourant(false)`).
- **Même séance, deux autres pièges** : (a) un minuteur de l'aperçu (`_mepRerendre`) qui se déclenche après un départ rapide redessinait « Vos documents » par-dessus la page d'arrivée : garde `pageActuelle !== 'resultats'` dans `rerendre` ; (b) un dossier prêté pour un rendu (`ucpmAvecDossier`) reçoit les écritures de l'aperçu principal s'il se rafraîchit en même temps : n'ouvrir ce prêt qu'une fois l'aperçu prêt et stable.

### 9.62 Un choix posé dans une page doit être recopié dans la source unique que les autres lisent (fiche d'entretien rapide, 2026-10-25)
- **Symptôme** : dans la version rapide, la fiche d'entretien (parcours 2) donnait au deuxième passage l'écran et le prompt de la lettre de motivation (et, si un autre module avait laissé le document actif sur le CV, les DEUX parcours partaient avec le prompt du CV). **Cause** : le choix de la carte n'était écrit que dans `dossier.pretChoixPremier`, lu par l'en-tête de la page de dépôt, alors que tout le reste (prompt, écran « Vos documents ») lit `docActifActuel()`, donc `dossier.dernierDocumentPrepare`, qui retombait sur 'lettre' (ou gardait un reste). **Règle** : un choix qui détermine le document actif s'écrit dans `dernierDocumentPrepare` au clic ET à la fin du premier passage ; ne jamais compter sur le repli par défaut de `docActifActuel()`. Essai : `versionRapide` dans `scripts/parcours/parcours_smoke.js`.

### 9.63 « Reprendre l'écran déjà travaillé » ne veut jamais dire « le redessiner en maquette » (Lot 4a, 2026-10-25)
- **Symptôme** : Denis demande que « Écrire ma lettre avec l'assistant » (le parcours référent) devienne l'écran de tous les autres. J'ai produit une maquette redessinée à la main, avec des champs simplifiés (il manquait le titre du poste, l'entreprise visée, le lien de l'offre) et une case inventée en me servant de l'ancien écran du CV (« Le poste que vous recherchez » pour une offre, où l'offre donne déjà le poste). Denis : « je ne comprends pas pourquoi je dois regarder toutes ces maquettes ».
- **Cause** : j'ai traité « un seul écran » comme une conception à valider, alors que la décision était prise et que l'écran existe déjà. Une maquette sert à valider un doute d'interface, pas à refaire ce qui est validé.
- **Règle** : quand Denis désigne un écran existant comme référent, **brancher le vrai composant** (même fonction, mêmes champs) sur l'autre écran, puis lui montrer le résultat réel dans l'application. Aucune maquette redessinée, aucune case ajoutée qui n'existe pas dans le référent ; les différences de parcours restent des options nommées et justifiées. Ne jamais lui demander de relire un long inventaire : une conclusion et une action.

### 9.6 Confirmation des règles déjà connues, revues plusieurs fois sur cette période

- Bouton Retour transformé d'un lien texte en un vrai bouton bordé, au moins 2 fois signalé séparément (Carnet, Lexique) - confirme la règle du point 1 ci-dessus. **3e fois le 2026-08-29** : le « changer de département » des fenêtres de renvoi, d'abord codé en `btn btn-link` (lien texte), repassé en `btn btn-outline-secondary` (vrai bouton) sur remarque de Denis. Rappel de sa préférence : **les seuls textes cliquables tolérés sont les renvois de vocabulaire internes au Lexique** ; partout ailleurs, un bouton.
- Tiret long visible dans un texte de l'app, encore trouvé le 2026-08-17 malgré le sweep du 2026-08-04 - la vigilance reste nécessaire à chaque nouveau texte écrit, la règle n'est jamais "acquise une fois pour toutes". **Encore le 2026-09-06** : des demi-cadratins (`–`) glissés dans les libellés du croiseur de séries et l'infobulle d'un graphe du module « Comprendre les chiffres » (`'Taux de chômage – Dordogne'`), corrigés en deux-points au bloc suivant. Le réflexe `–` / `—` pour séparer un intitulé d'un lieu est tenace : relire chaque libellé neuf.
- **Bouton Retour du module « Comprendre les chiffres » (2026-09-06)** : construit d'emblée sur la logique EXACTE de « Comprendre le cadre » (un cran à la fois, `_...AllerVersPrecedent()` partagé par le bouton contextuel plein ET la barre fixe, marge mobile `margin-top: 48px` sous la barre d'étapes, l'accueil renvoie à la présentation qui renvoie à la carte) - Denis avait prévenu que ce bouton avait demandé plusieurs passes sur le module frère. Aucune reprise nécessaire cette fois : la consigne a été suivie dès le premier jet (`ARCHITECTURE_TECHNIQUE.md` du module).

## 10. Méthode de travail : maquette/questions AVANT code dès qu'il y a un doute, corrections regroupées par bloc

> **Voir aussi `docs/TRAVAILLER_AVEC_DENIS.md`** (créé le 2026-08-28) : longueur des réponses attendue (court et direct par défaut, code `[détaillé]` / `[relais IA]`) et gestion des jours de fatigue de Denis (une seule reco, Claude tranche les évidences, toujours signaler une décision douteuse avec la meilleure option en premier). Fichier commun à tous les comptes / toutes les IA, à charger à chaque nouvelle tâche.

Rencontré le 2026-08-26, module Repères, chantier du petit bouton "i" informatif du Journal de parcours - signalé explicitement par Denis comme un problème de méthode, pas seulement un bug technique. Denis a demandé un bouton "i" à un endroit qu'il avait clairement en tête, avec un comportement précis. L'assistant a codé sa PROPRE interprétation à chaque étape sans jamais vérifier cette interprétation avant d'écrire du code, ce qui a produit une succession de corrections, chacune révélant un nouveau malentendu :
1. Icône flottante séparée dans la colonne Carnet/Journal (Denis voulait "à l'intérieur" du panneau).
2. Fenêtre modale (`ouvrirFenetreERIP`) au clic (Denis voulait une bulle au survol, "on a déjà fait ce fonctionnement quelque part").
3. Bulle positionnée AU-DESSUS du bouton, invisible car coupée par le débordement du panneau (`overflow-y:auto`) - jamais testée par une vraie capture d'écran avant de la donner comme terminée.
4. Bulle qui restait bloquée affichée après un clic (`:focus` au lieu de `:focus-visible`).

Denis estime que cette succession d'allers-retours lui a coûté l'équivalent de 20% du temps d'usage d'une session entière - un coût réel, pas juste une gêne.

### Règle 1 : dès qu'il y a le moindre doute sur un placement, un comportement ou une fonction d'un élément d'interface, poser des questions concrètes AVANT de coder

Questions à se poser explicitement, et à poser à Denis si la réponse n'est pas déjà claire : où exactement doit se trouver l'élément ? Quel geste (clic, survol, les deux ?) déclenche quoi ? Que se passe-t-il ensuite, et quand est-ce que ça s'arrête/se ferme ? Quels cas limites (mobile, clavier, contenu qui déborde) ?

**Exceptions, où on peut coder directement sans reposer la question** :
- la consigne est déjà sans ambiguïté réelle ;
- un bug est déjà identifié avec certitude, et la correction ne risque pas de le reproduire ;
- la compréhension de ce que veut Denis sur CE point précis a déjà été validée plus tôt dans le même échange.

### Règle 2 : dès qu'il y a un doute, privilégier une MAQUETTE interactive (Artifact) avant le vrai code

Une maquette se retravaille sans toucher au code réel - moins chère et plus rapide à corriger qu'un aller-retour code → capture d'écran → nouvelle explication du dysfonctionnement → nouveau code. Denis veut voir concrètement les boutons, les placements, les fonctions dans la maquette, itérer dessus autant que nécessaire, puis valider explicitement ("tout est cohérent, plus rien à changer") avant que le codage commence. Ne pas coder en parallèle "au cas où" pendant que la maquette est encore en discussion.

**Précision demandée par Denis le 2026-08-28** : quand une maquette enchaîne PLUSIEURS écrans et que tous ne sont pas nouveaux (certains existent déjà dans l'application, montrés seulement pour la continuité du parcours), le dire clairement écran par écran - un bandeau en haut de chaque écran ("Nouvel écran, à concevoir" vs "Écran déjà dans l'application"), et un mot sur les transitions coupées (ex. sur l'écran de génération : "en vrai, ici, vous copiez un texte, vous le collez dans une IA, vous récupérez la réponse ; ici c'est simulé"). Sans ça, Denis peut croire que TOUTE la maquette est du nouveau à valider, et se perdre entre ce qui est déjà acté et ce qui reste à décider. Vu sur la maquette Carte 3 (`docs/MAQUETTE_CARTE3_PREPARATION_2026-08-28.html`) : 3 écrans nouveaux (poste, chiffres, intro) + 3 écrans existants (génération/passage IA, relecture avant-après, écran de fin).

### Règle 2bis : AVANT toute maquette ou proposition, tracer le parcours réel COMPLET - écran d'avant, écran d'après, pas seulement le morceau qu'on change

**Rencontré le 2026-08-28, chantier Carte 3 (écran de préparation), signalé fermement par Denis - lui a "pourri l'été".** On a conçu et validé une maquette pour un nouvel écran "poste visé" avant la génération IA. Ce qui n'a PAS été fait : lire tout le parcours Carte 3 existant, écran par écran, fonction par fonction. Résultat découvert seulement au test réel : il existait DÉJÀ un panneau "Candidature" riche (`bilanOuvrirFenetreCandidature`) qui collecte la même information (métier visé, offre, entreprise), et il tournait **APRÈS** la génération (étape "completude", Famille 2) au lieu d'avant. Le nouvel écran faisait donc doublon avec un écran mal placé - incohérence majeure, maquette + corrections en partie inutiles, crédit consommé pour rien, et une vraie détresse de Denis ("j'ai envie de gerber", "il m'a pourri la vie").

**Règle** : avant de proposer une solution, avant de lancer une maquette, avant de consommer du crédit sur des allers-retours :
1. **Dérouler le parcours réel de bout en bout** dans le code : quel écran/fenêtre vient AVANT le point qu'on touche, lequel vient APRÈS, et par quelle transition (quelle fonction, quel `ecran = '...'`, quel bouton).
2. **Lister ce qui existe déjà** qui touche à la même donnée ou au même besoin : `grep` le nom du champ (`dossier.metierCible`...), le nom des fonctions candidates, les fenêtres qui s'ouvrent. Une information demandée à un endroit est souvent déjà demandée ailleurs.
3. **Vérifier le TIMING** : l'info est-elle collectée au bon moment du parcours ? (Ici : le contexte de candidature devait être AVANT le 2e prompt, il était après.)
4. Seulement ensuite, concevoir - en disant explicitement à Denis "voici tout le parcours actuel, voici ce qui existe déjà, voici ce que je propose de changer et pourquoi".

Ne jamais traiter un écran comme une bulle isolée. Un module aussi accumulé que le Bilan (RC-01 à RC-10, Vague 1/2/3, briques 1-5, 3 modes de correction, Assistance à 6 écrans) rend cette discipline **obligatoire** : personne, pas même Denis qui l'a conçu, ne tient tout le parcours en tête sans le re-tracer.

### Règle 3 : travailler par bloc de corrections, jamais réagir à chaud sur chaque remarque isolée

Quand Denis donne une remarque pendant une tâche en cours : si l'opération en cours est presque terminée et que la finir coûte MOINS cher (temps/tokens) que de s'interrompre, la finir, puis appliquer toutes les corrections accumulées d'un coup - sauf si Denis dit explicitement "stop, ce n'est pas la bonne direction" (interruption immédiate dans ce cas précis, toujours prioritaire). Si finir coûte PLUS cher que de s'interrompre tout de suite, le dire explicitement à Denis plutôt que de continuer par défaut sans le signaler. Le but explicite de Denis : passer moins de temps à corriger, plus de temps à obtenir du code qui avance réellement.

### Règle 4 : signaler chaque reprise après une compression de conversation, honnêtement, sans prétendre pouvoir l'anticiper

Demande de Denis le 2026-08-26 : il veut un avertissement quand une conversation a été comprimée ("compactée"/résumée automatiquement par manque de contexte disponible) plusieurs fois, au point que le fil devient flou ou dispersé - pour pouvoir décider d'ouvrir une fenêtre neuve au bon moment plutôt que de s'en apercevoir trop tard.

**Limite réelle, à ne jamais maquiller** : l'assistant ne peut PAS prévenir AVANT une compression - c'est l'application qui la déclenche seule, selon le remplissage du contexte, sans signal transmis à l'avance. Ne jamais laisser croire le contraire.

**Ce qui est réellement possible** : l'assistant reçoit toujours un résumé explicite au moment où une conversation reprend après une compression (marqueur système visible, présent par exemple en tout début de cette session-ci). **Règle** : à chaque reprise de ce type, le signaler explicitement à Denis et donner un avis honnête sur la solidité de ce résumé (des détails semblent-ils déjà perdus ou flous ?) - pour que Denis puisse juger, avec ce signal répété au fil de l'eau si ça se reproduit plusieurs fois dans la même fenêtre, s'il vaut mieux continuer ici ou ouvrir une fenêtre neuve à ce moment précis.

### Règle 5 : toujours vérifier avec la toute DERNIÈRE version du code, jamais un onglet/état dont la fraîcheur n'est pas garantie

Demande de Denis le 2026-08-26, contrôle qualité final du module Repères : Denis doit pouvoir reproduire de son côté exactement ce que l'assistant montre comme preuve - un test fait avec du code périmé (ancien onglet non rechargé, cache navigateur, état JS laissé par un test précédent) donnerait un résultat different du sien, source de confusion et de temps perdu à comprendre un écart qui n'existe pas réellement.

**Règle** : avant toute vérification dont le résultat sera montré à Denis (capture d'écran, description d'un comportement), recharger réellement la page (navigation forcée, jamais réutiliser un onglet resté ouvert depuis plusieurs échanges) pour garantir que le code testé est bien le tout dernier écrit - jamais supposer qu'un onglet déjà ouvert reflète encore l'état actuel du code. En cas de doute sur la cause d'un résultat inattendu (code périmé vs vraie régression vs erreur dans les données de test utilisées pour la vérification elle-même), le dire explicitement et honnêtement plutôt que de conclure trop vite dans un sens ou dans l'autre.

### Règle 6 : dans une longue conversation avec beaucoup de décisions accumulées, tenir une liste explicite des engagements pris - jamais compter sur la seule mémoire du fil

Rencontré le 2026-08-26 (chantier "rapport en accordéons", module Regard extérieur/Repères). Une question systématique ("êtes-vous actuellement accompagné(e), par quelle structure, quel statut ?") a été proposée par l'assistant, validée explicitement par Denis ("OK"), puis jamais codée : la conversation est repartie sur un autre sujet arrivé entre-temps (le regroupement des Repères par catégorie), et l'engagement s'est perdu sans qu'aucun des deux ne s'en aperçoive - jusqu'à ce que Denis le remarque lui-même en testant en réel ("je n'ai jamais vu la fenêtre de questions").

**Cause réelle, sans minimiser** : sur une conversation de cette longueur, avec de nombreuses décisions prises au fil de l'eau (souvent au milieu d'un message plus long portant sur un tout autre sujet), l'assistant n'a tenu aucune liste explicite et visible des engagements de code pris. Chaque nouvelle demande a été traitée dans l'instant, sans repasser systématiquement sur les engagements plus anciens avant de déclarer un lot de travail "terminé". Ce n'était pas un refus ou un évitement délibéré d'une tâche jugée plus coûteuse (celle-ci touchait effectivement plus de fonctions que les autres) - mais ce risque existe tant que rien n'est fait pour s'en prémunir activement.

**Règle** : dès qu'une conversation accumule plusieurs engagements de code distincts (au-delà de 2-3), les reformuler explicitement en liste avant toute grosse passe d'implémentation, et repasser sur cette liste avant de déclarer un lot "terminé" - jamais se fier à la seule relecture mentale du fil, aussi long soit-il. Si Denis doit demander "est-ce qu'il y a des choses que tu as oubliées ?", c'est que ce réflexe n'a pas été appliqué à temps : le but est qu'il n'ait normalement plus jamais besoin de poser la question lui-même.

### Règle 7 : un audit détaillé ou une maquette longuement travaillée s'applique À LA LETTRE, jamais avec des libertés silencieuses

Rencontré le 2026-08-26 : la barre d'onglets fixe de la maquette "Rapport Cohérent" (plusieurs heures de travail commun, validée explicitement) a été implémentée avec un raccourci non annoncé clairement lors du codage réel (sections empilées sans onglets, plutôt que la vraie barre fixe de la maquette) - découvert seulement quand Denis l'a testée en réel, alors que l'assistant avait déclaré le travail "terminé et testé" juste avant.

**Règle, donnée explicitement par Denis, à respecter sans exception** : quand Denis fournit un audit détaillé d'erreurs/incohérences, ou qu'une maquette a été travaillée longuement (plusieurs heures), l'appliquer À LA LETTRE - aucun écart pris de sa propre initiative, même pour "gagner du temps" ou "simplifier". Si un écart semble apporter une réelle amélioration, ne JAMAIS l'appliquer silencieusement : le proposer explicitement à Denis, avec le pourquoi et le bénéfice concret attendu, et attendre sa décision avant de coder quoi que ce soit de différent de ce qui a été validé. Un raccourci non annoncé, même modeste, coûte plus cher en confiance et en temps de re-test qu'il n'en fait gagner.

### Règle 8 : ne jamais déclarer "implémenté et testé" sans avoir vérifié le VRAI chemin qu'emprunte la personne, pas seulement la fonction en isolation

Rencontré le 2026-08-26, même chantier ("rapport en accordéons") : la question systématique d'accompagnement a été codée et déclarée "implémentée et testée" après un test direct de `_regardExterieurConstruireQuestionsAPlat()` en console - correct en lui-même, mais ce test contournait un garde-fou plus en amont (`_regardExterieurLancerApprofondir()`) qui, lui, arrêtait tout AVANT d'atteindre cette fonction dès que les 4 catégories étaient vides côté IA - exactement le cas réel de Denis. Un deuxième passage de vérification a trouvé ce garde-fou, puis un troisième a trouvé la même incohérence sur le bouton "Aller plus loin" de la fenêtre "Voir mon analyse" (caché dans les mêmes conditions, jamais aligné avec la carte de "Mes rapports"). Trois bugs liés, trouvés seulement parce que Denis a explicitement redemandé "est-ce qu'il y a d'autres oublis ?" au lieu d'accepter la première réponse.

Denis l'a formulé sans détour : une déclaration "implémenté et testé" qui s'avère fausse à l'usage a le même effet qu'un mensonge, qu'elle soit intentionnelle ou non - la confiance et le temps perdus sont réels dans les deux cas.

**Règle** : avant de déclarer une fonctionnalité "implémentée et testée", tester le VRAI chemin qu'emprunte réellement la personne depuis le VRAI point d'entrée (le bouton ou le geste qu'elle utilise), jamais seulement la fonction la plus profonde en isolation - une fonction interne correcte ne prouve rien si un garde-fou plus en amont empêche de l'atteindre. Tracer explicitement toute la chaîne d'appels entre le geste de la personne et la fonction testée avant d'affirmer que le chemin complet fonctionne. En cas de doute sur l'exhaustivité de cette chaîne, le dire plutôt que de déclarer un succès qui ne serait vrai qu'en partie.

### Règle 9 : jamais de refus silencieux - dire explicitement dès qu'une demande semble entrer en conflit avec quelque chose déjà établi

Précision de Denis, 2026-08-26, après avoir constaté que l'omission de la Règle 6 n'était pas un refus déguisé : ce point le rassure, mais il pose une exigence claire pour la suite - si une consigne semble contredire une règle déjà établie (dans le code, dans ce fichier, dans une décision précédente), ou si les critères pour trancher ne sont pas clairs même pour l'assistant, il doit le dire explicitement à Denis. Jamais laisser une tâche de côté sans un mot, en espérant que ça passe inaperçu ou en remettant à plus tard sans le signaler.

**Règle** : dès qu'une hésitation, un doute, ou un conflit apparaît entre une nouvelle demande et quelque chose déjà en place, le nommer clairement à Denis - même si l'assistant n'est pas sûr lui-même du critère en jeu. Aucun refus silencieux, aucune omission non signalée, même quand l'incertitude porte sur la règle elle-même plutôt que sur son application.

### Règle 10 : avant de déclarer un module "fini", une relecture "œil neuf" en 3 angles

Origine (2026-08-27) : en 2026-08-22, Denis avait demandé un "audit UX designer senior" complet du module Bilan. Cet audit précis n'a jamais été mené et, le module ayant beaucoup évolué depuis (RC-07, RC-08, stabilisation en 15 points, Assistance à la finalisation), sa cible d'origine n'existe plus. Mais la démarche, elle, reste utile et générale : ce qui est jeté, c'est le périmètre "Bilan 2026-08-22", pas la méthode.

**Règle** : avant de considérer un module réellement terminé (pas juste "les fonctions marchent"), faire une passe de relecture avec un regard neuf, en cherchant explicitement 3 types de défauts :
1. **Hypothèses obsolètes** : un écran affirme encore quelque chose qui n'est plus vrai (souvent un texte qui promet moins que ce que l'app fait maintenant, ou l'inverse - voir aussi section 9.4).
2. **Ruptures de parcours** : un endroit où la personne se retrouve coincée, sans retour possible, ou dans un cul-de-sac (voir section 2 sur "Retour").
3. **Incohérences entre modes/écrans voisins** : deux façons de faire la même chose qui ne se ressemblent pas (couleurs, intitulés de boutons, ordre des étapes), construites à des moments différents (voir sections 1 et 9.15).

Cette passe produit une liste, pas du code - elle est peu coûteuse en budget mais peut révéler de nouvelles tâches, donc à faire à un moment où Denis a la place de traiter ce qu'elle remonte, jamais en fin de quota.

### Règle 11 : une maquette de REFONTE doit être visiblement meilleure, jamais une photocopie annotée de l'existant

**Rencontré le 2026-08-29/30, chantier « consolidation du Bilan ».** En voulant garantir « zéro régression », l'assistant a reproduit l'écran actuel du Bilan quasi à l'identique (mêmes blocs toujours visibles, mêmes couleurs héritées, notes « inchangé » partout). Denis a dû le redire deux fois : *« le but n'est pas de copier ce que j'ai - si c'est pour refaire ce que j'ai, autant garder l'écran actuel »*.

**Distinction à tenir :**
- **Zéro régression** s'applique aux **fonctions** et aux **choix offerts à la personne** (aucune option perdue, aucun bouton retiré sans décision écrite, aucun bouton laissé non câblé, aucune donnée redemandée, aucun prompt appauvri). Ça, c'est intangible. **Précision de Denis (2026-08-30)** : quand il dit « zéro régression », il ne parle **jamais** de régression visuelle (déjà actée par la maquette) - il parle de ne pas perdre de fonctions, de ne pas oublier un bouton / une fonction / une info de prompt, de ne pas laisser un contrôle qui « ne pense à rien ». Méthode + checklist complète dans `docs/TRAVAILLER_AVEC_DENIS.md`, section « Ce que "zéro régression" veut dire ».
- Ça **ne s'applique PAS** au visuel ni à l'interaction. Une refonte doit **améliorer** : charge cognitive plus basse, cohérence avec les autres modules, langage visuel unifié (jetons de couleur, mêmes composants), moins d'écrans. Une maquette de refonte qui ressemble à l'existant a raté son but.

**Méthode de décision demandée par Denis (2026-08-30), à appliquer à toute refonte visuelle :** noter l'existant **sur 20** (charge cognitive, cohérence interne, cohérence inter-modules, clarté du parcours, friction/écrans, compréhension du contenu), noter la proposition **sur 20** sur les mêmes critères. **La refonte doit dépasser l'existant, cible ≥ 18/20.** En dessous, ajuster avant de coder.

**Corollaire** : les notes de comparaison / la justification (« comme dans le code actuel », « décision Denis du … ») vivent dans une **vue de comparaison dédiée** ou un bandeau à part - **jamais** dispersées en italique à l'intérieur de l'écran proposé, qui doit se lire comme un écran fini, pas comme un document de travail annoté.

### Règle 12 : tout choix présenté à Denis vient avec une recommandation ET les bénéfices / risques de CHAQUE option

**Demande explicite de Denis (2026-08-30), à appliquer à toute la méthode de travail.** Chaque fois que l'assistant présente des choix à Denis - `AskUserQuestion`, un tableau d'options, des alternatives en prose - il doit fournir, **sans que Denis ait à le redemander** :

1. **Une recommandation claire** : quelle option est la meilleure / l'optimale, en **une phrase de pourquoi** + **ce que ça apporte concrètement** + **son risque**.
2. **Pour CHAQUE autre option aussi** : ses bénéfices ET ses risques, pas seulement pour celle qu'on recommande.

**But, mot de Denis** : « que je puisse comprendre par moi-même, et aussi avoir une recommandation qui me permettra de voir des dimensions ou des détails qui échappent à mon interprétation et à ma lecture d'ensemble ». La recommandation n'est pas là pour décider à sa place, mais pour **révéler ce qu'il ne voit pas** (dépendances, effets de bord, dette technique, coût de re-test, cohérence inter-modules).

Format : dans `AskUserQuestion`, le champ `description` de chaque option porte son bénéfice + son risque ; l'option recommandée est **en premier** et marquée « (Recommandé) ». En prose, un mini-tableau ou une ligne « bénéfice / risque » par option, puis « Ma recommandation : X, parce que… ». Jamais une liste d'options nues.

### Règle 13 : une donnée / un composant partagé = UNE source de vérité, jamais une copie par contexte

**Demande explicite de Denis (2026-08-30), pendant la consolidation du Bilan.** Constat : pour une seule donnée (le contexte de candidature), il existait **~5 implémentations séparées**, chacune avec sa propre version de la vérité - modifier l'une risquait de casser les autres. Cette architecture rend toute refonte massive et dangereuse.

**À appliquer à TOUT module - création comme refonte :**

1. **Avant de coder un écran / un champ / un composant : chercher s'il existe déjà.** `grep` le nom du champ (`dossier.xxx`), les fonctions candidates, les écrans qui ouvrent la même chose. S'il existe → **réutiliser**, jamais recopier. (Prolonge la Règle 2bis : tracer le parcours réel sert aussi à repérer ce qui existe déjà.)
2. **Un composant qui sert plusieurs contextes se paramètre (`config`), il ne se duplique pas.** Patron : `htmlChoixAssistantBilanCorps(config)` (bloc 2.2).
3. **Toute duplication qui subsiste est une dette listée**, résorbée une par une avec maquette + plan, jamais à chaud, jamais en fin de session.

**Outil** : `docs/BRIQUES_COMMUNES.md` - registre des composants transverses (source unique + consommateurs + dette). **4e fichier à ouvrir** avant tout nouveau module / toute refonte (avec ce fichier, `TACHES_VALIDEES.md`, `IDEES_A_RECLASSER.md`). Le registre se met à jour **dans le même commit** que le composant, sinon il devient une photo périmée (cf. 9.23).

**Corollaire revue** : la Règle 10 (relecture « œil neuf » avant de déclarer un module fini) inclut désormais un 4e angle - **incohérences / duplications entre MODULES** (pas seulement entre écrans voisins) : ce module a-t-il réinventé un composant qui existe ailleurs ?

### Règle 14 : un fichier protocole toujours chargé ne contient jamais d'état de chantier, et un fichier de suivi vivant n'a pas de date dans son nom

**Constat (2026-09-23).** `CLAUDE.md` avait accumulé des paragraphes d'état de chantier jusqu'à devenir illisible, et le fichier censé porter cet état (`ETAT_DES_CHANTIERS_2026-08-24.md`) était resté figé : son nom daté décourageait de le mettre à jour. **Règle** : le protocole (règles, structure, pointeurs) vit dans `CLAUDE.md` et `docs/TRAVAILLER_AVEC_DENIS.md`, l'état dans `docs/ETAT_DES_CHANTIERS.md` (sans date dans le nom). Avant d'ajouter une règle à un fichier protocole, `grep` l'autre : la même règle avait été recopiée deux fois (règle git) le jour même.

### Règle 15 : une règle d'alimentation d'un fichier doit vivre dans le fichier toujours chargé, pas seulement dans le fichier concerné

**Constat (2026-09-29).** Ce fichier dit, ligne 7, « ajouter ici tout de suite » toute erreur ou tout malentendu. Mais `CLAUDE.md`, seul fichier chargé automatiquement, disait seulement de le lire, et ce fichier dépasse 600 lignes : la consigne n'était jamais lue. Dernière vraie entrée avant ce constat : 2026-09-16. **Règle** : l'obligation d'alimenter les leçons est dans `CLAUDE.md` (non-négociable « Alimenter les leçons »). Fusionner avec une leçon existante plutôt qu'en ajouter une, entrée courte (symptôme, cause, règle), pas d'entrée dans « Historique des ajouts » (`git log` suffit).

### Règle 16 : reformuler le but en une phrase avant d'analyser, et écrire un concept dans un fichier avant de le confier à un autre compte

**Constat (2026-09-30, conception du module « plusieurs métiers, plusieurs CV »).** (1) Claude a analysé le concept sans avoir reformulé son but : il en a fait un problème de fiabilité des propositions de métiers et a invité un risque inexistant (plusieurs CV envoyés au même employeur), alors que le but de Denis était de candidater à plusieurs employeurs sur d'autres métiers qui partagent les mêmes compétences (Denis avait déjà testé : 7 à 9 propositions utiles). (2) Le concept, développé seulement dans la conversation, n'était écrit nulle part : un autre compte a produit une maquette à partir d'anciennes notes, qui ne couvrait qu'un tiers du besoin. **Règle** : avant toute analyse de risque, redire le but en une phrase et attendre le « oui » de Denis ; ne jamais confier une maquette à un autre compte sans un cahier écrit dans `docs/`.

### Règle 17 : ne pas modifier un fichier du site ni piloter le navigateur pendant que Denis teste, sans le prévenir

**Constat (2026-09-30).** Une correction de code faite pendant que Denis avait un parcours de test en cours (import du CV de Josianne) a rechargé sa page et lui a fait perdre son travail : il a dû tout recommencer. Le serveur de développement ne met rien en cache, donc un fichier modifié est repris au prochain rechargement, et l'état de la page n'est jamais sauvegardé. **Règle.** Avant de modifier un fichier du site ou d'ouvrir le navigateur intégré pour vérifier, dire en une ligne à Denis que sa page risque de se recharger, et lui demander s'il a un test en cours. Ne jamais lancer la vérification navigateur sans son accord tant qu'il teste lui-même. Quand il dit « ne touche pas au code », cela veut aussi dire : rien qui puisse recharger sa page.

### Règle 18 : en retirant une étape obligatoire d'un parcours partagé, chercher tous les parcours qui s'appuient sur elle

**Constat (2026-09-30).** « Choisir ce qui ira sur le CV » a été rendu automatique pour la page Assistant ; Découverte utilisait la même fonction (`ouvrirRelectureIACV`, mode en page) et comptait sur cet écran pour terminer son parcours : après l'import, la personne serait restée bloquée sur l'étape de collage. Trouvé en relisant, corrigé avant que Denis ne le rencontre (Découverte termine maintenant son parcours dès que l'import est appliqué, compteur `_compteRelecturesAutoAppliquees`).

**Règle.** Avant de supprimer ou d'automatiser une étape d'un parcours, `grep` de la fonction et de l'identifiant d'étape dans TOUT le dépôt (`wireImportIA`, `ouvrirRelectureIACV`, `relecture-ia`) et essai réel de chaque parcours qui l'appelle, pas seulement celui qui a motivé le changement.

### Règle 19 : une carte qui « ne fait rien » = chercher d'abord une erreur JavaScript sur une session ancienne

**Constat (2026-10-01).** La carte « Formation » ne répondait pas dans le parcours de Denis. Cause : sa session (disquette ou sauvegarde) datait d'avant la carte et n'avait pas `dossier.formation` ; le rendu plantait en y écrivant. Un neuf dossier fonctionnait, d'où l'échec de mes premiers essais.

**Règle.** Tout nouveau morceau de `dossier` lu par un écran doit être garanti à l'ouverture d'une session (`assurerDetailsObjectifs()`), pas seulement dans le dossier neuf. Pour reproduire « ne fait rien » : supprimer la clé du dossier de test, cliquer, lire `window.onerror`.

### Règle 20 : un réglage d'affichage « global » se vérifie sur TOUT l'écran, et chaque idée de Denis reçoit une réponse explicite

**Constat (2026-10-03).** Le mode « Grands boutons » a été livré avec un contrôle qui ne mesurait que les boutons, cases et listes : la rangée des 13 pastilles de couleur sortait de sa zone et passait sous le texte voisin, deux gros boutons d'action débordaient, les étiquettes de champ (« Titre du CV », « Phrase d'accroche ») restaient à 10 px et certaines cases étaient écrasées. Denis l'a vu en 10 secondes. De plus, quand il a proposé « un bouton rectangle qui ouvre un panneau de couleurs », j'ai corrigé le débordement sans dire ni oui ni non à son idée.

**Règle.** (1) Pour tout réglage qui change des tailles : mesurer TOUS les éléments (débordement de chaque bloc, plus petit texte restant, tailles identiques des contrôles de même famille) et le regarder en capture à plusieurs largeurs, pas seulement les contrôles attendus. Essais ajoutés au parcours `grandsBoutons`. (2) Toute idée proposée par Denis reçoit une réponse explicite dans le même message : retenue (et quand), retenue sous condition, ou écartée avec la raison. Jamais de silence.

### Règle 21 : dire l'effort NÉCESSAIRE avant de commencer, et le redire dès qu'il manque

**Constat (2026-10-03).** Plusieurs tâches du même passage (légende des compétences placée en haut au lieu du bas validé en maquette, « ? » qui ne répondait pas, grands boutons livrés trop vite) ont demandé des corrections en cascade. Denis l'avait déjà demandé « mille fois » : il préfère régler lui-même un effort plus élevé et obtenir un bon résultat du premier coup plutôt qu'un effort moyen et des retouches.

**Règle.** (1) Au début de CHAQUE tâche : annoncer `[effort : bas / moyen / haut]` et dire en une phrase si l'effort actuellement réglé suffit. (2) Si la tâche demande plus (plusieurs fichiers, interface, maquette à reproduire fidèlement, tests de plusieurs parcours), le dire AVANT de coder et demander à Denis de monter l'effort : ne jamais « faire avec ». (3) Quand une maquette est validée, la relire point par point (emplacement de chaque élément) avant de coder, et vérifier la capture finale contre elle.

### Règle 22 : jamais de réglage factice sur la page que Denis regarde, et vider le stockage avant le banc des 24 modèles

**Constat (2026-10-03).** (1) Un essai d'audit a renommé toutes les rubriques en « ZQ0X, ZQ1X... » sur la page de test que Denis voyait dans le panneau du navigateur : il l'a vu et demandé si c'était normal. (2) Le banc des 24 modèles a montré 48 écarts Word, puis 63, puis 0 selon la passe : l'état enregistré du navigateur (stockage local, dossier laissé par les parcours précédents) faussait la comparaison, ce qui a fait soupçonner à tort le commit des dates.

**Règle.** (1) Le navigateur du panneau est vu par Denis : tout essai qui change un réglage visible (intitulés, noms, couleurs) se fait dans un parcours qui remet l'état d'avant dans un `finally`, ou ne se fait pas là. Si un état factice reste, le dire tout de suite et le remettre. (2) Avant CHAQUE banc : `localStorage.clear(); sessionStorage.clear();` puis recharger la page, jamais un simple rechargement après des parcours. Un écart du banc n'est jamais attribué à un commit avant d'avoir refait la passe sur stockage vidé.

---

### Règle 23 : une règle automatique qui déplace ou ajoute du contenu est une SUGGESTION, jamais un comportement d'office

**Constat (2026-10-05).** Deux décisions validées en septembre ont donné des CV que Denis a jugés incohérents : (1) P10 (2026-09-28) affichait d'office les missions des formations en Mixte, y compris celles des certifications, sans case pour les retirer ; (2) P10-bis (2026-09-28) sortait d'office les Formations en pleine largeur sous les deux colonnes dès que les colonnes étaient déséquilibrées de plus de 56 px. Denis : « elles n'ont rien à faire là » / « si je ne les ai pas choisies, je ne dois pas les avoir ». Autre cas du même passage : les compteurs « + » des compétences professionnelles restaient actifs en « Par compétences » alors qu'ils n'avaient aucun effet (comportement silencieux).

**Règle.** Une règle qui déplace une rubrique ou ajoute du contenu se propose dans les « Suggestions de mise en page » (mesurée, acceptée ou refusée par la personne), jamais d'office. Toute option sans effet dans l'état courant reste visible, grisée, avec un « ? » qui dit pourquoi : jamais un bouton qui ne fait rien en silence. Un choix présenté par une suggestion a aussi sa case dans « Organisation du CV » pour être révoqué. Avant d'ajouter un mécanisme automatique, se demander : la personne peut-elle voir et défaire ce qu'il a fait ?

---

### Un prompt qui grossit par petits ajouts finit par produire une réponse que l'assistant gratuit n'affiche plus (2026-10-10)
- **Symptôme** : avec le prompt CV complet (`prompts/cv.md`), ChatGPT sans compte écrivait le JSON puis TOUT le message disparaissait, sans erreur. Le parcours s'arrêtait : plus de JSON à coller. Bloquant pour tous les modules qui utilisent `cv.md`.
- **Cause** : la RÉPONSE demandée (accroches, missions de chaque expérience, formation et certification, thèmes, explications) avait triplé au fil des ajouts d'octobre, alors que le prompt lui-même n'avait grossi que de 10 pour cent. Découpé en trois morceaux (A1, A2, B), chacun passait ; ensemble, non. La plus grande partie du volume venait des phrases d'explication (« justification », « source ») accolées à chaque élément.
- **Règle** : à chaque ajout de champ à un prompt qui renvoie du JSON, estimer la taille de la RÉPONSE, pas seulement celle du prompt ; faire passer les justifications en quelques mots ; demander le JSON compact et sans introduction ; tester avec un profil riche sur l'assistant gratuit (ChatGPT sans compte) avant de livrer. Pour trouver un coupable : couper la réponse en morceaux et tester chacun (c'est ainsi qu'il a été trouvé). Ne pas baisser d'abord les quantités demandées (l'assistant en donne déjà moins que demandé) : chercher doublons, données inutilisées, explications trop longues. Mémoire : `feedback_prompts_ne_pas_baisser_les_quantites_demandees`.

## Historique des ajouts

- 2026-09-16 (parcours "Préparer ma lettre et mon entretien" / "Votre objectif") : ajout de la **section 9.38** - en élargissant une condition de rendu (bloc entreprise/destinataire, affiché seulement si un mode métier/domaine est déjà choisi) sans élargir la garde de câblage correspondante par la même condition exacte, `wireModeRecherche()` plantait dès l'arrivée normale sur "Votre objectif" (mode pas encore choisi) - exception JS non interceptée, plus rien de cliquable sur toute la page. Rattrapé en urgence le jour même (`2ded754`) après un signalement très vif de Denis, justifié : plusieurs erreurs enchaînées la même session (boucle de navigation, incohérence de message, cette régression). Règle : une garde de câblage doit vérifier la présence RÉELLE de l'élément dans le DOM, jamais redécrire la condition métier de mémoire à un autre endroit du fichier ; toujours tester l'état "rien n'est encore choisi" après avoir touché un écran à choix progressifs, pas seulement l'état qu'on vient de construire.
- 2026-09-06 (fin du chantier « Affiner ma recherche » de Comprendre le cadre) : ajout de **quatre sections** à partir des erreurs et malentendus du chantier « Comprendre le cadre » (vérification des 14 rayons + recherche libre), à la demande explicite de Denis.
  - **9.30** - une maquette validée dont l'implémentation est « à discuter » (commentaire `// à discuter` + note d'archi) ne se construit jamais toute seule : la voie « recherche libre » du module, pourtant validée en maquette, a été découpée hors périmètre sans décision de Denis, le module marqué `[CLOS]` quand même, et Denis l'a redécouvert lui-même des semaines plus tard (« ça manque la moitié du concept »). C'est **l'exemple concret** que Denis voulait voir consigné. Règle : toute partie non codée d'une maquette validée = décision explicite de Denis, jamais un TODO dans le code ; statut `[EN COURS]` tant que ce n'est pas codé ou retiré ; comparaison maquette/livré en fin de chantier.
  - **9.31** - `git mv` puis édition du fichier déplacé : le renommage est indexé, pas les éditions qui suivent ; `git commit` sans `git add` a committé 5 fichiers au nouvel emplacement avec l'ancien contenu (rattrapage `641e5ef`). Toujours `git add` explicite + `git show --stat HEAD` après le commit.
  - **9.32** - une source « vérifiée » dans `liens-verifies.txt` pointait vers la mauvaise page (2 cas : aide alimentaire -> chômage, 115 -> APL) ; WebFetch rend souvent une page voisine pour service-public.gouv.fr. Ouvrir vraiment la page et vérifier titre + contenu ; `WebSearch` + re-fetch avant de conclure « source morte » ; accepter de laisser une adresse `à vérifier`.
  - **9.33** - renommer « Par où commencer ? » en « Affiner ma recherche » : le libellé de la barre d'étapes (fil d'Ariane) et deux textes de `data/metiers.js` étaient restés à l'ancien nom. `grep` de toutes les formulations d'un concept (nom + périphrases) dans `modules/`, `js/app.js`, `data/` avant de considérer un renommage fini.
  - Déviation assumée par rapport à la maquette validée (notée dans le code et `ARCHITECTURE_TECHNIQUE.md`, à la connaissance de Denis) : la sélection des sous-chapitres et la réponse aux questions ont été **séparées en deux écrans** (`recherche-sujets` puis `recherche-questions`) au lieu d'un seul comme sur la maquette - un pas = une tâche, plus clair pour le public cible.

- 2026-09-01 (chantier « Ma comparaison », sac persistant de Comparer mes pistes) : ajout de la **section 9.29** - un helper de « lancement » (`comparerLancerAvecPanier`) qui faisait `reset + open` a détruit une comparaison en cours le jour où le panier a fusionné avec la session en un objet persistant. Aucune erreur remontée, juste du travail perdu. Le reset ne doit vivre que dans les gestes explicites (« Recommencer », « Tout effacer »). À revérifier chaque fois que l'état d'un module gagne en persistance.

- 2026-08-30 : ajout de la **Règle 12** section 10 (tout choix présenté à Denis vient avec une recommandation explicite + les bénéfices ET risques de CHAQUE option, jamais une liste d'options nues) - demande explicite de Denis pendant le Lot A de la consolidation du Bilan, à appliquer à toute la méthode de travail. Reprise aussi dans `docs/TRAVAILLER_AVEC_DENIS.md`.
- 2026-08-30 : ajout de la **Règle 13** section 10 (une donnée / un composant partagé = UNE source de vérité, jamais une copie par contexte ; chercher/réutiliser avant de coder ; paramétrer plutôt que dupliquer ; dette listée). Création de **`docs/BRIQUES_COMMUNES.md`** (registre des composants transverses, 4e fichier à ouvrir avant tout module). Demande explicite de Denis après avoir vu, pendant la consolidation du Bilan, ~5 implémentations séparées de la même donnée (contexte de candidature). Règle 10 étendue d'un 4e angle (duplications entre modules).
- 2026-08-30 : précision de Denis sur **« zéro régression »** ajoutée à la Règle 11 et détaillée dans `docs/TRAVAILLER_AVEC_DENIS.md` (section « Ce que "zéro régression" veut dire ») - c'est **fonctionnel**, jamais visuel : ne pas perdre de fonctions, ne pas oublier un bouton / une fonction / une info de prompt, ne jamais laisser un contrôle non câblé ; le visuel validé par maquette n'est jamais concerné.

- 2026-08-24 : création du document, à la demande de Denis, avant le chantier Cohérence transversale.
- 2026-08-24 (soir) : ajout de la section 9, à partir d'une analyse de l'historique git du 2026-08-06 au 2026-08-24 (24 commits de correction passés en revue, à la demande de Denis).
- 2026-08-25 : ajout de la section 1bis (un prompt par module, jamais un prompt fourre-tout), suite à la décision de séparer le prompt de Cohérence transversale de `bilan-v1.md`.
- 2026-08-25 (fin de journée) : sections 2 et 7bis complétées avec une récidive de la MÊME erreur, sur l'entretien avancé (2e prompt) du même module Cohérence transversale, quelques heures après la 1ère correction - bloc "Ce qui va se passer"/vidéo manquant, et bouton Retour qui ramène à l'accueil au lieu de l'écran précédent. Ajout aussi d'une règle sur la mise en gras des fonctionnalités d'aide (dictée vocale, Windows + H...).
- 2026-08-26 : ajout de la section 9.9 (cohérence de l'icône phare d'un module), suite au choix de ⚓ pour Repères et à la découverte de 4 icônes différentes utilisées pour le même concept selon l'endroit.
- 2026-08-26 (soir) : ajout de la section 9.10 (`.text-muted` de Bootstrap jamais adaptée au mode sombre, piège du `!important`), suite à plusieurs captures d'écran de Denis montrant du texte invisible dans le module Repères - corrigé une seule fois à la source (`css/style.css`), pour toute l'app.
- 2026-08-26 (soir) : ajout de la section 9.11 (empilement des fenêtres - une nouvelle fenêtre doit toujours passer devant celle déjà ouverte), suite au panneau "Journal de parcours" recentré qui recouvrait les vraies fenêtres d'action ouvertes depuis lui.
- 2026-08-26 (soir, plus tard) : ajout de la section 10 (méthode de travail : maquette/questions avant code dès qu'il y a un doute, corrections par bloc), suite au chantier du bouton "i" du Journal de parcours - 4 allers-retours pour un seul petit bouton, faute d'avoir vérifié l'interprétation avant de coder. Demande explicite de Denis, à respecter dans les échanges suivants ET par tout autre compte/IA qui reprendrait ce projet.
- 2026-08-26 (soir, encore plus tard) : ajout de la Règle 4 (signaler chaque reprise après une compression de conversation) à la section 10, à la demande de Denis - avec la limite honnête assumée explicitement (pas d'avertissement possible AVANT la compression, seulement au moment de la reprise).
- 2026-08-26 (nuit) : ajout de la section 9.12 (émojis contenant du texte anglais dessiné dans leur glyphe, ex: 🆕 = "NEW"), suite à l'usage de 🆕 dans la maquette "Lecture des Rapports" du module Repères, repéré par Denis via capture d'écran.
- 2026-08-26 (nuit, implémentation réelle) : ajout de la section 9.13 (une copie figée prise trop tôt fige aussi les défauts qu'un traitement ultérieur devait corriger), trouvé en testant en vrai le nettoyage automatique IA des Repères - `reperesConcernes` et `eclairagesParRepere[i].titre` figeaient l'ancien texte/titre car construits avant la mutation du Repère, pas après.
- 2026-08-26 (nuit, implémentation réelle) : ajout de la section 9.14 (`--success`/`--success-strong` jamais adaptées au mode sombre dans le VRAI `css/style.css`, même piège que 9.10 mais sur une variable de couleur, pas une classe Bootstrap) - trouvé en testant un nouveau badge en mode sombre, corrigé une seule fois à la source.
- 2026-08-26 (nuit, gros lot de corrections + prompts) : ajout des sections 9.15 (deux boutons voisins avec des intentions proches mais un comportement différent créent une vraie confusion - "Aller plus loin" vs "Demander un Deuxième Regard") et 9.16 (toujours vérifier une URL avant de l'ajouter à une liste blanche, même "évidente" - 2 URLs devinées sur 6 se sont révélées fausses dans la même session). La section 9.15 documente aussi une erreur de diagnostic de l'assistant, corrigée honnêtement sur demande de Denis plutôt que laissée en place.
- 2026-08-26 (nuit, implémentation du "rapport en accordéons") : ajout de la Règle 6 à la section 10, suite à un engagement de code validé par Denis (la question systématique d'accompagnement) puis oublié pendant plusieurs échanges, découvert par Denis lui-même en testant plutôt que signalé par l'assistant - conséquence directe de l'absence de liste explicite des engagements pris sur une conversation très longue.
- 2026-08-26 (nuit, encore) : ajout de la Règle 7 à la section 10, demande explicite de Denis après avoir trouvé un raccourci non annoncé (barre d'onglets fixe de la maquette "Rapport Cohérent" simplifiée sans le dire clairement lors de l'implémentation réelle) - un audit détaillé ou une maquette longuement travaillée doit s'appliquer à la lettre, toute amélioration proposée par l'assistant doit être soumise à Denis avant d'être codée, jamais appliquée silencieusement.
- 2026-08-26 (nuit, encore) : ajout de la Règle 8 à la section 10, demande explicite de Denis après qu'un "implémenté et testé" annoncé se soit révélé faux à l'usage (question systématique d'accompagnement testée en isolation, mais inatteignable dans le vrai parcours à cause d'un garde-fou plus en amont) - 3 bugs liés trouvés en repassant sur la question "y a-t-il d'autres oublis ?" au lieu de s'arrêter à la première réponse. Tracer toute la chaîne d'appels réelle avant toute déclaration de succès.
- 2026-08-26 (nuit, encore) : ajout de la Règle 9 à la section 10 - jamais de refus silencieux : dès qu'une consigne semble entrer en conflit avec quelque chose déjà établi, ou que les critères pour trancher ne sont pas clairs, le dire explicitement à Denis plutôt que de laisser la tâche de côté sans un mot.
- 2026-08-27 : ajout de la section 9.23 (une note de session antérieure est une piste, pas une conclusion - re-vérifier dans le vrai code, dans les deux sens), suite au tour des chantiers "à faire" avec Denis : 4 entrées marquées `[À FAIRE]` étaient déjà faites (Cohérence transversale, disquette/Regard extérieur, surlignage inline, RC-03), et à l'inverse le code "mort" du Bilan (modes `guide`/`texte`, `parcoursCorrection.js`) l'était bien - méthode de preuve de code mort + rappel que `app.js`/`ui.js` échappent aux tests Node.
- 2026-08-27 : ajout de la Règle 10 à la section 10 (relecture "œil neuf" en 3 angles avant de déclarer un module fini), validée par Denis - reformulation générale et réutilisable de l'ancienne demande d'"audit UX designer senior du Bilan", devenue sans objet sous sa forme d'origine.
- 2026-08-28 (chantier Carte 3 du Bilan, session longue) : ajout de la **Règle 2bis** section 10 (tracer le parcours réel COMPLET - écran d'avant, écran d'après, textes, fonctions, boutons - AVANT toute maquette ou proposition), demande ferme de Denis après une maquette + des corrections en partie inutiles (le module Carte 3 avait déjà un panneau "Candidature" qui faisait doublon, et il tournait au mauvais moment du parcours). + paragraphe "Précision demandée par Denis le 2026-08-28" dans la Règle 2 (marquer chaque écran d'une maquette multi-écrans : "nouvel écran" vs "écran déjà dans l'app", expliquer les transitions coupées).
- 2026-08-28 : renforcement de la **section 7bis** (fenêtre `bilanOuvrirChoixAssistantLot` trouvée sans le bloc "Ce qui va se passer" ni la vidéo - 3e récidive du même oubli). Règle explicitement renforcée par Denis : toute fenêtre qui renvoie vers une plateforme IA est TOUJOURS la version complète (4 étapes + vidéo + confidentialité), 4 pastilles sur une seule ligne ; la version allégée uniquement dans le futur module Accessibilité.
- 2026-08-28 : ajout de la **section 1sexies** (animations et pulses : jamais de risque photosensible ; intensité + distance IDENTIQUES partout - anneau `rgba(couleur, 0.4)` / `8px`, aucun grossissement ; aucun pulse infini, borné ~10 s ; un seul pulse actif à la fois sur l'écran, ordre de priorité si plusieurs ; respecter `prefers-reduced-motion`). Demande formalisée par Denis ("j'ai l'impression que je vais faire une crise d'épilepsie"). Le point 6 (un seul pulse à la fois) est rattaché au mégachantier "Réorganisation de la page d'accueil".
- 2026-08-28 : création de **`docs/ERREURS_ET_BUGS.md`** (registre central des erreurs remontées par le tracker Umami `erreur_js`, + ses angles morts), à la demande de Denis pour qu'un autre compte / une autre IA puisse exploiter l'historique des erreurs.
- 2026-08-28 : renforcement de la **section 9.23** (chantier « rubrique Logiciels sur le CV ») : un plan verrouillé, même présenté comme « architecture vérifiée », peut citer un point de branchement déplacé depuis par un autre chantier - ici le Word du CV, annoncé sur `exportDocxNatifCV.js`, passe en réalité par `composeurRender.js` depuis que le Composeur est le seul modèle. Toujours re-tracer le chemin d'appel depuis son point d'entrée réel (`genererBlobDocumentActif()`) avant de coder.
- 2026-08-28 (chantier freins, étapes 4 à 9, session longue) : ajout de la **section 9.25** (générer des id qui rejoignent une collection écrite à la main - le garde d'idempotence masque une vraie collision : `frein-emploi` généré entrait en collision avec la fiche Lexique manuelle du même id, 16 fiches créées au lieu de 17 sans erreur, trouvé en comptant dans le navigateur).
- 2026-08-29 (chantier Ressources, suite) : ajout de la **section 9.26** (`node scripts/checkLexique.js` est un validateur distinct de `npm test` - resté au rouge ~4 étapes parce que je ne lançais que `npm test` ; les 12 fiches Lexique du chantier freins dépassaient le plafond de `variantesRecherche`). Plafond porté de 3 à 4 (décision Denis), 10 fiches ramenées à 4 mots-clés, script rendu conscient des fiches projetées au runtime. + ajout au **§0bis** du réflexe « corriger les accents des chaînes d'état vide/erreur quand on les croise » (« Aucun resultat » dans la recherche de l'accueil).
- 2026-08-29 (chantier Ressources, fin) : ajout de la **section 9.27** (un choix proposé à la personne doit toujours être révocable - demande explicite de Denis après le blocage du choix de département) ; ajout du **point 4 à la section 9.24** (un script de remplacement en masse ancré sur un motif non unique a détruit 3 fiches Lexique, rattrapé par `checkLexique` + `git checkout`) ; **3e récidive** notée en 9.6 du « lien texte transformé en vrai bouton » (le « changer de département »).
- 2026-08-30 (chantier consolidation du Bilan) : ajout de la **Règle 11** (section 10) - une maquette de refonte doit être visiblement meilleure que l'existant, jamais une photocopie annotée ; « zéro régression » vaut pour les fonctions/choix, pas pour le visuel ; méthode de décision par notation /20 (cible ≥ 18) demandée par Denis ; les notes de comparaison vont dans une vue dédiée, pas dans l'écran proposé.
- 2026-08-30 (maquette « Analyser ma candidature ») : **renforcement de la section 9.9** - dès qu'un texte/bouton/carte nomme un module ou une fonction qui a déjà son icône, l'icône doit être posée à côté du nom ; une référence mise en avant va dans son propre encart avec l'icône en tête. Demande de Denis après avoir vu « Mes Repères » cité sans ⚓ sur la page d'introduction ; corrigé dans la maquette (Repères sorti dans un rectangle dédié).
- 2026-08-29 (préparation du chantier « consolidation du Bilan / Analyser ma candidature ») : ajout de la **section 9.28** - 13 points de vigilance relevés par lecture directe du code du module avant de coder, à la demande de Denis. Détail dans `docs/CONSOLIDATION_BILAN_PLAN_2026-08-29.md` (Partie E). Points clés : ordre d'aiguillage de `pageBilanCandidature`, `_bilanStatutsCorrection` est un cache (jamais persisté tel quel), verrou d'architecture RC-08 (le rapport ne nomme jamais les modes de correction), Synthèse jamais un accordéon, clôture déjà unifiée, `blocEditionCV`/`blocERIP` à comparer avant fusion.
- 2026-08-29 (revue des chantiers restants avec Denis) : ajout des **points 4 et 5 à la section 9.23** - vérifier chaque entrée dans le vrai code avant de dresser une liste de chantiers restants, et hygiène de statut à 4 niveaux (`MAQUETTE VALIDÉE` / `PLAN VALIDÉ` / `EN COURS` / `CLOS`) à tenir à jour dans `TACHES_VALIDEES.md`. **Renforcé le même jour après une 4e récidive** (Carte 3 « précisions chiffrées » présentée comme à faire alors que close le 2026-08-28) - même photo périmée `ETAT_DES_CHANTIERS.md` en cause pour la 2e fois. Le point 4 dit désormais explicitement : une photo datée de plus de ~2-3 jours n'est jamais une source de vérité de statut. Photo elle-même corrigée (Logiciels + Carte 3 marqués CLOS, Savoir-faire/savoir-être reclassé « pas un chantier ouvert »). Demande explicite de Denis (travail multi-comptes).
- 2026-09-29 (chantier panneau Candidature partagé) : ajout des **sections 9.39 à 9.41** - remonter en haut à l'arrivée d'un module après un changement de règle d'ouverture, deux champs pour la même donnée (offre), document déposé n'est pas validé + piège `git add` d'un dossier.
- 2026-09-29 (inventaire bouton x modèle) : ajout de la **section 9.42** - un banc de mesure du rendu doit comparer aussi la feuille de style ; verdict « sans effet » à recouper avant tout retrait.
- 2026-09-30 (corrections du parcours d'import) : ajout de la **règle 17** de la section 10 - prévenir Denis avant de modifier un fichier ou d'ouvrir le navigateur quand il a un test en cours
- 2026-09-30 (Découverte après le retrait de l'étape obligatoire de relecture) : ajout de la **règle 18** de la section 10.
- 2026-10-01 (carte Formation muette sur une session ancienne) : ajout de la **règle 19** de la section 10.
- 2026-10-01 (déplacer les rubriques à la souris : la rubrique visée « à côté » atterrit seule sur sa ligne) : une zone de dépôt se vise avec une tolérance, la ligne bleue voisine ne doit gagner que si le curseur est tout contre elle ; pas de règle numérotée, correction dans `cvPdfPleinEcranMaquette.js` (fonction `bouger`).
- 2026-10-02 (chantier carte Expériences par mode) : trois erreurs de Claude, une seule règle de fond. (1) Une première maquette inventait un visuel au lieu de reprendre la vraie carte : **une maquette de modification d'un écran existant se construit avec le vrai balisage et les vraies feuilles de style, et ne marque que ce qui change**. (2) Claude a affirmé « le signe devant chaque mission existe déjà » sans vérifier qu'il ne vaut que pour les missions condensées : **vérifier le périmètre exact d'un réglage existant avant de dire qu'il couvre un besoin**. (3) Un grisage de réglage « sans effet » a été proposé en maquette sans être demandé : **ne pas retirer ni griser un réglage de l'existant sans décision de Denis ; trancher d'abord s'il doit être branché**. Côté outillage : un essai de parcours doit restaurer l'état qu'il modifie (un essai laissait des données de test et en cassait d'autres selon l'ordre) ; une phrase de test sur un nombre précis dépend du jeu de données, comparer à ce que l'écran affiche.
- 2026-10-02 (maquette Formations / Expérience personnelle) : une balise fermante en trop, laissée par un retrait automatique de bloc dans le fichier de la maquette, sortait la 2e carte de son conteneur de styles : une icône géante noire s'affichait. Je n'avais regardé que la 1re carte à l'écran. **Règle : après toute modification d'une maquette, vérifier TOUTES ses zones (compter les cartes dans leur conteneur, regarder chaque carte), jamais seulement celle qu'on vient de toucher ; et retirer un bloc HTML à la main plutôt que par recherche de la première balise fermante.**
- 2026-10-05 (retours de Denis sur les panneaux de CV) : ajout de la **règle 23** de la section 10 - une règle automatique qui déplace ou ajoute du contenu est une suggestion, jamais d'office ; une option sans effet reste visible, grisée, avec un « ? ».
- 2026-10-06 (suite complète de parcours, nuit) : la suite est devenue 5 à 10 fois plus lente (un parcours de 27 s dépassait 7 minutes) puis semblait « bloquée » pendant plus de deux heures. **Causes : (1) l'onglet de test du navigateur intégré n'était plus au premier plan (un autre onglet, ouvert par un affichage de fichier, l'avait remplacé) : un onglet en arrière-plan voit ses minuteurs ralentis ; (2) le banc de non-régression (33 modèles, exports Word en mémoire) ralentit la page pour les parcours suivants ; (3) la taille de la fenêtre de test retombe à 738 x 310 pendant un essai, et le parcours `rubriques` (glisser-déposer) en dépend.** **Règle : avant une suite longue, vérifier `tabs_context` (un seul onglet, celui du test, `isActive`), ne jamais ouvrir de fichier dans le volet navigateur pendant la suite ; lancer le banc SEUL (`__parcours(['banc'])`, il est exclu de la suite par défaut) ; fenêtre 738 x 698 ; lancer la suite parcours par parcours avec un délai maximal pour repérer celui qui traîne.**
- 2026-10-07 (suite finale de parcours) : **même piège revu** : pendant la suite, la largeur du volet a changé (fenêtre de test remise à zéro) et un autre onglet (une maquette ouverte à côté) est passé au premier plan. Rien n'a échoué cette fois (769 essais verts), mais le risque est réel : surveiller `tabs_context` et `innerWidth` pendant la suite, remettre l'onglet de test devant et la taille à 738 x 698 dès que ça change.
- 2026-10-07 (audit E5, « aucun champ pour un lien ») : **affirmation d'absence faite après une recherche sur un seul fichier** (`normaliserDonneesCV.js`) ; le champ `identite.lien` existait et s'affichait déjà avec les coordonnées. Découvert le soir même en auditant une autre demande. **Règle : avant de dire qu'une fonction ou un champ n'existe pas, `grep` sur tout le dépôt (`js/`, `modules/`) avec plusieurs mots (lien, LinkedIn, site, url), jamais un seul fichier ; et, dans un audit, écrire « non trouvé dans X » plutôt que « n'existe pas ».**
- 2026-10-07 (outil de veille, essai sur copie jetable) : un enregistrement a été REFUSÉ par les vérifications automatiques parce que j'avais copié dans la copie le nouveau code mais pas les nouveaux essais (les anciens essais attendaient l'ancien comportement). Aucun dégât : tout est resté comme avant (c'est le filet de sécurité qui a joué). **Règle** : pour un essai sur copie jetable, copier TOUS les fichiers modifiés, essais compris, puis lancer `npm test` dans la copie avant l'essai navigateur.
- 2026-10-07 (outil de veille, simplifier le passage avant le dépôt) : j'ai présenté comme NOUVEAUX un bouton « Coller depuis ce que j'ai copié » et l'enchaînement de plusieurs rayons, alors que `collerDans()` (« Coller ici et lire ») et le « Cycle » existaient déjà dans `outils/veille.html`. **Cause** : j'ai répondu à une question de faisabilité avant d'avoir relu le parcours. **Règle** : avant de proposer une amélioration d'un outil existant, lire son code et dire ce qui existe déjà (même règle que l'audit avant tout plan).
- 2026-10-07 (outil de veille, vraie réponse de Perplexity) : l'outil n'avait été essayé qu'avec des réponses **écrites par Claude au format exact demandé**. Une vraie réponse met les adresses en liens cliquables `[adresse](adresse)` : elles étaient perdues à la lecture. **Règle** : tester un lecteur de réponses avec une **vraie réponse collée par Denis**, pas seulement avec un modèle écrit à la main, et ajouter l'essai (`tests/veilleLectureCollecte.test.js`).
- 2026-10-07 (écran « Contrôler mes fiches ») : j'ai donné à Denis des instructions pour des cases à cocher (le Cycle) qui n'existent pas dans son parcours guidé (elles ne sont visibles que dans « Voir tous les outils »), et j'ai bâti une copie automatique pour une liste qu'il ne voit jamais. **Règle** : avant de décrire un écran à Denis, l'ouvrir en cliquant comme lui (carte, puis bouton), jamais le décrire d'après le code ; une amélioration doit porter sur le parcours qu'il utilise réellement.
- 2026-10-07 (outil de veille, prompt de rédaction vide) : j'ai affirmé à Denis que le prompt de rédaction « contient déjà le matériau de Perplexity », vérifié seulement avec ma propre réponse de test. Sur sa VRAIE réponse, Perplexity avait écrit tout le texte AVANT le bloc [COLLECTE] et n'avait mis dans le bloc que « texte_brut: (voir sections 1 à 10 ci-dessus) » : l'outil n'a pris que ce renvoi, le matériau du prompt était vide. **Règle** : ne jamais affirmer qu'un circuit fonctionne tant qu'il n'a pas été rejoué avec une vraie réponse collée par Denis ; l'outil prévient maintenant si le matériau lu est trop court (moins de 150 mots) et prend le texte situé avant le bloc quand le bloc ne contient qu'un renvoi (tests dans tests/veilleLectureCollecte.test.js).

### Quand Denis dit « boutons » pour une option du panneau, il veut le MÊME carré à cocher que les autres (2026-10-08)
- **Symptôme** : on a demandé « un bouton une colonne, un bouton deux colonnes, l'un sous l'autre, aucun coché » ; j'ai construit deux gros boutons bordés, une forme inédite dans le panneau. Denis : « C'est atroce, je veux exactement comme c'était, des carrés, comme tous les autres. »
- **Cause** : « coché par défaut » dans la demande indiquait un carré à cocher ; j'ai pris « bouton » au pied de la lettre au lieu de réutiliser le composant existant.
- **Règle** : dans un panneau de réglages, toute nouvelle option réutilise le composant déjà présent (`_mepCkMqAide` : carré + « ? »). Une forme nouvelle (gros bouton, rectangle) ne s'introduit que si Denis la décrit explicitement (comme le bouton « Dégradé » en rectangle).

### Remplacement de code par repères : un repère non unique duplique un bloc entier (2026-10-08)
- **Symptôme** : après avoir réécrit la fonction `_htmlCarteLooks` dans `js/app.js` par un script, le fichier avait gagné 850 lignes : un bloc de 800 lignes était dupliqué (deux définitions de chaque fonction).
- **Cause** : le script coupait de « début de la fonction » à « première occurrence d'un commentaire repère » ; ce commentaire apparaissait aussi PLUS HAUT dans le fichier, donc la fin se trouvait avant le début et tout le segment intermédiaire a été recopié.
- **Règle** : pour remplacer une fonction, calculer la fin à partir de SON début (`index(fin_de_fonction, debut)`), vérifier que le bloc remplacé a une taille plausible (`assert`), compter les occurrences de chaque repère (`count == 1`) et contrôler `git diff --stat` + `node --check` avant tout autre test. Jamais de repère pris au hasard dans un commentaire.

### Essais de parcours : un clic de l'utilisateur dans le même onglet les fausse, et un essai peut laisser un état qui gêne le suivant (2026-10-08)
- **Symptôme** : 18 échecs d'un coup sur des essais qui passaient seuls ; ils n'avaient rien à voir avec le code.
- **Cause** : Denis jouait dans le même onglet pendant les essais ; en plus, un essai laissait la carte d'ambiance ouverte, et le suivant la supposait fermée.
- **Règle** : prévenir l'utilisateur de ne pas toucher à la fenêtre de test pendant un essai ; chaque essai remet à zéro l'état des panneaux au début (et les referme à la fin) ; en cas d'échec en série, rejouer l'essai SEUL avant de chercher un défaut dans le code.

### Prompts d'assistant : un exemple écrit dans la consigne est recopié mot pour mot (2026-10-08)
- **Symptôme** : pour que les lettres de candidature spontanée disent qu'elles le sont, la consigne donnait l'exemple « même sans offre publiée » ; 5 lettres sur 10 s'ouvraient ensuite par « Même sans offre publiée, je vous adresse ma candidature... ».
- **Cause** : l'assistant reprend la formule d'un exemple littéral au lieu de s'en inspirer.
- **Règle** : dans un prompt, ne jamais mettre de formule d'exemple à reproduire ; décrire l'effet attendu et exiger des mots différents à chaque texte. Tester sur plusieurs textes d'un même lot (le défaut ne se voit que par comparaison).

### Ne pas affirmer la cause d'un comportement observé sans l'avoir vérifiée (2026-10-08)
- **Symptôme** : l'assistant en ligne avait classé les pistes de la personne et proposé un plan d'action ; j'ai écrit dans le plan que « la conversation était restée ouverte ». Denis a corrigé : il lance chaque essai dans une nouvelle conversation.
- **Cause** : déduction présentée comme un fait.
- **Règle** : écrire « déclencheur non établi » tant que la cause n'est pas confirmée par la personne qui a fait l'essai ; corriger la note dès la correction reçue. (Voir aussi la leçon sur les suppositions d'état de l'utilisateur.)

### Un vérificateur automatique de réponses doit lui-même être vérifié avant de conclure (2026-10-08)
- **Symptôme** : le banc d'essai signalait « madame » comme début de phrase répété (formule d'appel), « offre non mentionnée » alors que la lettre parlait du « poste proposé », « habitué » dans « habituée », « permis D » dans « permis d'intervenir ».
- **Règle** : lire à la main les alertes du vérificateur avant d'en tirer une conclusion ; corriger le vérificateur au lieu de corriger le prompt quand l'alerte est fausse ; rejouer le vérificateur sur une réponse déjà connue (V2 mauvaise, V4 bonne) pour s'assurer qu'il distingue bien.

### Une référence de non-régression ne doit dépendre ni du navigateur ni de l'ordre (2026-10-11)
- **Symptôme** : le banc du CV annonçait des écarts sur 35 modèles sur 37 sans qu'aucun rendu n'ait changé ; on a vécu plusieurs jours avec « le banc ne correspond pas sur ce poste ».
- **Cause** : (1) la photo du jeu d'essai était fabriquée par le navigateur (`canvas.toDataURL`), son encodage change d'une version à l'autre (+32 caractères partout) ; (2) un modèle était mesuré après le précédent dans une même page, donc une référence peut garder les réglages du modèle d'avant (Colonne foncée et frise).
- **Règle** : un banc de rendu utilise un jeu d'essai entièrement écrit en dur et rend chaque cas dans un contexte neuf ; on le vérifie en le rejouant dans l'ordre inverse (empreintes identiques) et par deux mesures indépendantes (registre identique). Un écart « d'environnement » qu'on n'explique pas est un banc à réparer, pas une habitude à garder.

### Une miniature dessinée à la main dérive du vrai résultat (2026-10-11)
- **Symptôme** : 15 vignettes de la galerie des modèles de CV ne ressemblaient pas au CV obtenu (colonne à vague, cadres, pictogrammes...), et plusieurs modèles donnaient presque le même CV sans que la galerie le montre.
- **Règle** : un aperçu qui promet un résultat est fabriqué par le même moteur que le résultat, jamais redessiné ; un test garde l'accord entre l'aperçu et sa source (ici `tests/miniaturesModeles.test.js`).

### Affirmer un comportement sans l'avoir mesuré (2026-10-11)
- **Symptôme** : j'ai dit à Denis que la couleur choisie dans la carte d'ambiance « reste quand on change de modèle » ; l'essai montre que seuls 9 modèles sur 25 la respectent (recette `respecteCouleur`), les 16 autres reprennent leur propre palette.
- **Cause** : je me suis fié à un commentaire du code (« les modèles ne l'écrasent plus jamais ») au lieu de tester sur quelques modèles.
- **Règle** : avant d'expliquer à Denis ce que fait l'application, le vérifier dans le navigateur de test (trois ou quatre cas suffisent) ; un commentaire du code n'est pas une mesure.
- **Récidive (2026-12-19)** : j’ai dit que « Motivation » et « Apprentissage » sur un CV venaient du métier visé ; ce sont des qualités de remplacement, posées quand la personne n’a rien indiqué (`deduireCompetences`). Lire d’où vient une valeur avant de l’expliquer.


### Annoncer « une seule source de vérité » sans avoir cherché tous les endroits qui disent déjà la même chose (2026-10-12)
- **Symptôme** : le plan du module « Mon territoire » promettait une source unique pour « où s'adresser », alors que quatre autres endroits le disent déjà : les `structures:` des rayons de « Comprendre le cadre », les renvois locaux codés en dur dans le Lexique (`_LEXIQUE_RENVOI_LOCAL_PAR_FICHE`), `quiVoir` et `ressources` de `data/freins.js`, et le groupe de recherche « Trouver une structure ». Trouvé seulement à la seconde passe critique.
- **Règle** : avant d'annoncer qu'un module devient la source unique d'une information, `grep` de tout le dépôt sur les mots de cette information (noms de structures, « près de chez moi », « quiVoir »...) et liste de chaque endroit à migrer ou à brancher.

### Remplacer un bloc de script par plage d'indices peut supprimer une ligne voisine (2026-10-12)
- **Symptôme** : en réécrivant la liste des secteurs dans la maquette, j'ai supprimé sans le voir la ligne qui affichait les tuiles de l'accueil ; l'écran d'accueil est resté vide jusqu'à la seconde passe.
- **Règle** : après toute modification d'un bloc de script, rouvrir TOUS les écrans touchés par ce script (pas seulement celui visé) avant de dire que c'est fait ; préférer des remplacements ciblés sur le texte exact plutôt que sur une plage.

### Un test qui compte le contenu vivant bloque l'outil qui le met à jour (2026-10-12)
- **Symptôme** : l'outil de veille refusait d'enregistrer l'ajout d'une structure (« les vérifications automatiques ont échoué, tout est remis comme avant ») alors que la ligne était valide. Cause : mes essais comptaient exactement 11 structures dans le vrai registre, donc tout ajout légitime faisait échouer `npm test`, et « Publier » annule alors la mise à jour. Trouvé en essayant l'outil sur une copie jetable du dépôt, pas par les essais unitaires.
- **Règle** : un essai automatique ne doit jamais dépendre du CONTENU d'un fichier de données qu'un outil modifie (ni nombre, ni identifiant précis, ni date). Les essais unitaires lisent une **copie figée** (`tests/fixtures/`) ; le vrai fichier n'est contrôlé que sur sa validité (format, règles), et sur ce qui ne doit jamais disparaître (liste d'identifiants historiques, additive). Tout outil d'écriture se teste de bout en bout sur une copie jetable du dépôt, jamais seulement avec des essais unitaires.

### Mon territoire : migrer un rayon élargit aussi la recherche et les freins (2026-10-12)
- **Symptôme** : après la migration de « juridique » et « santé », deux essais anciens ont échoué : la recherche d'accueil « violences » proposait une structure (le mot figurait dans la description du CIDFF, devenue cherchable) ; le frein « illectronisme », qui n'avait « pas encore de structure », en proposait une (France Services, de type `france-services`).
- **Cause** : tout ce qui entre dans `lieux.txt` devient cherchable (nom, description, type) et rattachable aux freins par type ; je n'avais lancé que les essais du rayon migré, pas ceux de la recherche et des freins.
- **Règle** : après chaque migration, lancer aussi les essais `monTerritoireFreins` et `monTerritoire`, pas seulement l'essai du rayon. Un mot d'un frein sensible ne renvoie jamais de structure, même s'il est dans une description (`mtRequeteSensible`). Quand un essai ancien dit « pas encore de structure », vérifier si le nouveau comportement est un vrai progrès avant d'ajuster l'essai.

### 2026-10-15 : une estimation de mise en page ne vaut rien sans la mesure du vrai rendu (feuille de préparation d'entretien)
- **Symptôme** : la maquette montrait une feuille générale remplie à environ 60 % ; mesurée dans l'application, elle débordait sur deux pages, et à 12 questions l'approfondie en prenait trois.
- **Cause** : la maquette utilisait une police de 8,6 points (11,5 px) au lieu des 11 points voulus, et je n'avais mesuré aucun texte réel avant de promettre « une page » (décision D7).
- **Règle** : avant de promettre qu'un contenu tient sur une page imprimée, le mesurer avec le vrai rendu (taille de police réelle, largeur utile réelle, textes aux longueurs maximales du prompt), jamais avec la maquette. Un essai navigateur doit inclure le cas pire.

### 2026-10-18 : proposer des pages « introuvables » sans relire le registre déjà publié (sas des pages d'offres)
- **Symptôme** : 7 pages d'offres proposées dans le sas ; 4 existaient déjà dans le registre (CHU de Limoges, Esquirol, Saint-Junien, SDIS 87), validées la veille par Denis. L'enregistrement a refusé « cet identifiant existe déjà », puis deux doublons exacts (même adresse) ont été publiés.
- **Cause** : la liste « introuvables » venait d'une note ancienne ; je n'ai pas comparé les adresses trouvées avec `offres.txt` avant de remplir le sas.
- **Règle** : avant de mettre une proposition dans un sas, la comparer par adresse et par employeur au registre publié (`grep` de l'adresse et du nom) et ne proposer que ce qui manque réellement.


## 9.55 Un rendu correct à l'écran n'est pas un rendu correct à l'impression (2026-10-21)
- **Symptôme** : à l'écran tout allait bien ; imprimé en PDF, le CV avait une marge blanche, une 2e page vide, et les formes « Vide » et « Contour » couvraient toute la page.
- **Cause** : (a) un style propre à l'aperçu sans `@media screen` ; (b) le moteur d'impression de Chrome et d'Edge ignore `mask-image` (CSS et SVG) et `clip-path:url(#id)` ; seuls `clip-path:path()` ou `polygon()` et les traits SVG s'impriment ; (c) un élément de la hauteur exacte de la page (1123 px pour 1122,5 px) bascule sur une 2e page.
- **Règle** : tout effet visuel nouveau (masque, mélange, découpe) se vérifie par une VRAIE impression : `msedge --headless=new --print-to-pdf` sur le document de l'aperçu (scripts retirés), puis `scripts/word/pdf-vers-png.ps1`. Un style d'aperçu va toujours dans `@media screen`. Ne jamais conclure « testé » sur un aperçu à l'écran seul.

## 9.56 Des couches posées en tête de liste se dessinent à l'envers ; un contrôle visuel de planche ne suffit pas, il faut aussi un contrôle mesuré (2026-10-22)
- **Symptôme** : à l'essai des compositions du CV, la plaque claire et l'étiquette étaient cachées sous le bandeau ; puis, dans un autre essai, des résultats « sans problème » venaient d'un modèle pas encore affiché (état lu trop tôt).
- **Cause** : (a) chaque zone était insérée AVANT le premier enfant de la page, donc la dernière zone se retrouvait en premier dans le document (dessinée dessous) ; (b) l'outil de contrôle lisait l'état du CV juste après un changement de modèle, avant que l'aperçu ait fini ; (c) un ton moyen (rouge vif, gris) ne donne le contraste voulu ni avec le blanc ni avec le sombre.
- **Règle** : poser des couches dans l'ordre du dessin (une seule référence `avant`, jamais `firstChild` à chaque tour) ; attendre que le modèle soit réellement affiché avant de mesurer, et relire son état après l'attente ; garantir la lisibilité par un calcul (`_compoLisible`), testé avec des couleurs extrêmes, pas seulement avec la couleur du modèle d'essai. Un contrôle visuel sur planche réduite peut tromper (une barre de 16 px paraît fine) : le compléter par une mesure ou un agrandissement.

## 9.57 Une condition lue pendant la pose voit les réglages d'AVANT ; une attente d'essai dépend de la mise en page choisie (2026-10-22)
- **Symptôme** : en revenant à « Comme aujourd'hui » après une composition, le décor choisi ne revenait qu'au rafraîchissement suivant. Autres essais en échec : un bouton « pas aussi haut » et un compteur de formes devenus faux après la barre compacte ; un contrôle de mise en page échouant à 738 px alors qu'il vaut pour 1280 px.
- **Cause** : (a) le moteur de pose appelait `_mepDecorAutorise` ; celle-ci relisait `dossier.pdfReglages.composition`, mis à jour seulement APRÈS le rendu, donc encore l'ancienne composition ; (b) un essai teste une mise en page : quand la mise en page change à dessein, l'attente doit changer avec elle ; (c) un essai de couleur lisait le bloc `div` au lieu du `span` réellement recoloré.
- **Règle** : une fonction appelée PAR la pose reçoit l'état déjà connu de l'aperçu (ici `sansCompo = true`) et ne relit jamais les réglages enregistrés. Après tout changement voulu de mise en page, repasser les essais de cette zone et corriger les attentes obsolètes dans le même passage ; lancer les essais de mise en page à la largeur annoncée dans leur commentaire (1280 px pour `formesDeco`).
- **Même séance, vrai Word et vraie impression** : (d) un décor ou une composition vérifié « sans texte illisible » par un contrôle automatique peut quand même faire passer un texte BLANC sur du GRIS CLAIR à l'impression (le contrôle regardait le centre du texte, pas ses bords) : le rayon des quarts de cercle se règle maintenant sur les rectangles mesurés du texte ; (e) dans Word, un mécanisme d'affichage (le texte à deux tons) doit obéir à ce que le PDF affiche vraiment : une copie cachée par une composition ne doit plus recolorer le texte (nom et titre invisibles sur les modèles chronologiques). Règle : après toute nouvelle option d'affichage, imprimer et ouvrir dans Word CHAQUE famille de modèle (en-tête clair, foncé, colonne à gauche, à droite), pas un seul.

## 9.58 Un prompt d'accompagnement ne doit jamais faire porter la mémoire à la personne (2026-10-23)

- **Symptôme** : au moment d'assembler la lettre, l'assistant a demandé à la personne de lui renvoyer l'accroche validée plus haut ; elle ne savait plus où elle était. Même séance : « Question 8 sur 8 » répété, listes de pistes données avant le « je veux bien ».
- **Cause** : le prompt disait quoi vérifier à l'assemblage mais pas que l'assistant tient lui-même le registre des paragraphes retenus.
- **Règle** : dans tout prompt conversationnel destiné à un public fragile, l'assistant retient et reconstruit lui-même ce qui a été validé ; la personne ne tape que des numéros. À chaque étape, offrir « 1. Je valide ; 2. Je souhaite la modifier ; 3. Je préfère voir d'autres formulations ». Voir `docs/CHANTIER_LETTRE_CV_DANS_LE_PROMPT_2026-10-23.md`, décision 43.

## 9.59 L'état d'une longue conversation doit vivre dans le DERNIER message, pas dans l'historique (2026-10-23)

- **Symptôme** : après une trentaine d'échanges, l'assistant dit ne plus retrouver des paragraphes pourtant validés et livre un JSON vide.
- **Cause** : le prompt demandait à l'assistant de « tenir un registre » et de relire la conversation ; un assistant extérieur retrouve mal un texte situé loin dans l'historique, surtout avec la recherche web.
- **Règle** : pour tout prompt à étapes longues, l'état validé est réécrit en bloc cumulatif dans chaque nouveau message (« Votre lettre jusqu'ici »), et la livraison copie ce dernier bloc. Ne jamais compter sur la mémoire de l'historique. Voir décision 48 du cahier de la lettre.

## 9.60 Écarter un contenu parce qu'il serait « loin du public », sans le demander à Denis (2026-10-26)

- **Symptôme** : lors du tri des apports de Denis, les prêts travaux, le prêt accession et l'accession abordable d'Action Logement ont été écartés comme « réservés aux salariés propriétaires, sans valeur pour le public ». Denis a corrigé : il accompagne des personnes propriétaires par héritage sans moyens d'entretenir leur logement, certaines salariées, et Action Logement est intervenu dans sa formation.
- **Cause** : jugement sur le public cible fait de l'extérieur, à partir d'une supposition, au lieu de poser la question à celui qui connaît le terrain (même après une carte blanche pour trier).
- **Règle** : un contenu qui ne ressemble pas au cœur du public se range en « à confirmer par Denis », jamais en « écarté », sauf quand il contredit la philosophie (conseil, diagnostic, étiquette). Un écart de public se pose en une question, et une carte blanche sur le tri ne dispense pas de signaler ce qu'on écarte pour cette raison. Effet de bord utile : en cherchant, une lacune est apparue (rien sur l'Anah ni sur France Rénov' dans l'application).

## 9.63 Un test qui suppose « aucune fiche n'a de bloc » casse dès que la première fiche en reçoit un (2026-10-27)

- **Symptôme** : après l'ajout de la fiche « Prêts d'Action Logement » avec son bloc de chiffres, `tests/veilleLexiqueDetails.test.js` échoue (« aller-retour »), alors que rien d'autre n'a changé.
- **Cause** : le test ajoute puis retire un bloc sur une fiche sur quatre et compare le fichier octet pour octet ; il tombe désormais sur une fiche qui a déjà un bloc. Il n'avait jamais vu de fiche avec bloc.
- **Règle** : un test sur « toutes les fiches » ou « une fiche sur quatre » doit exclure les fiches qui portent déjà la donnée testée. Corrigé en filtrant `!m.details`. Quand on crée la première fiche d'un nouveau type de donnée, relancer `npm test` avant le commit (c'est ce qui l'a attrapé).

## 9.67 Recommander de garder une date de vérification sur une fiche dont on change le contenu (2026-10-27)

- **Symptôme** : j'ai recommandé de modifier des fiches publiées en gardant leur date du 17/10, ce qui aurait affiché des mails non confirmés tout de suite, contre la règle « rien n'est publié avant que Denis ait appelé ».
- **Cause** : la date de vérification déclenche l'affichage des coordonnées ; je ne l'avais pas relié à la règle de Denis en écrivant la recommandation.
- **Règle** : avant de recommander une modification d'une fiche publiée, vérifier ce que la date de vérification fait afficher. Pour une coordonnée non confirmée, passer par le sas (date vide), jamais par la fiche publiée.

## 9.68 Un écouteur clavier global ne doit jamais agir sous une fenêtre ouverte ni sur un champ qui a le focus (2026-10-27)

- **Symptôme** : dans « Quelques passages à préciser » (Reformuler), appuyer sur Entrée effaçait toutes les réponses déjà saisies.
- **Cause** : l'écouteur global du « collage instantané » (`activerCollageInstantane`) reste actif tant que l'écran de collage existe dessous et clique « Importer » à chaque Entrée ; l'import se relançait donc sous la fenêtre, qui était reconstruite vide. Même famille que le bug d'assombrissement de 2026-09-20, corrigé alors seulement pour les écrans qui pensent à appeler `desactiverCollageInstantane()`.
- **Règle** : un écouteur `document` sur une touche courante (Entrée, Échap) commence par ignorer l'événement si une fenêtre ERIP est ouverte (`#fenetreERIP`) ou si la cible est un champ, un bouton ou un lien. Ne pas compter sur chaque écran pour se « désarmer » à l'ouverture.

### 9.64 Deux modules qui écrivent la même donnée n'ont pas forcément le même but : demander l'intention avant de parler de doublon (2026-10-26)

- **Symptôme** : pour « Découvrir mes compétences », Claude a présenté « À partir de mon récit » et le nouvel outil comme « deux producteurs de compétences à dédoublonner avec `fusionnerSansDoublon` ». Denis : « Absolument pas. »
- **Cause** : rapprochement fait sur le code (les deux écrivent des compétences) sans comparer l'intention. « À partir de mon récit » sert à quelqu'un qui n'a jamais fait de CV : il raconte, on en construit un. « Découvrir mes compétences » part de documents existants pour valoriser, expliquer et préparer l'oral, sans construire de CV.
- **Règle** : avant de signaler un recoupement ou une fusion entre deux modules, comparer d'abord le but pour la personne (quel besoin, quel point de départ, quel résultat) et pas seulement les données écrites. En cas de doute, poser la question à Denis au lieu de proposer une fusion.

### 9.65 Les exemples d'un prompt ne doivent jamais être tirés des cas de test (2026-10-26)

- **Symptôme** : au deuxième essai de « Découvrir mes compétences », un assistant a ajouté à sa réponse une compétence « Encadrer l'équipe du samedi » qui n'avait aucun rapport avec le document de la personne : c'était l'exemple écrit dans la consigne. Les exemples de la consigne (football en club, six mois dans une association, menuisier agenceur, accompagnement social, parent malade) étaient aussi les phrases des profils d'essai : les premiers résultats étaient donc en partie faussés (l'assistant avait la réponse sous les yeux).
- **Cause** : Claude a illustré les règles du prompt avec les phrases des cas de test pour être « concret ».
- **Règle** : les exemples d'un prompt viennent d'un autre domaine que les cas d'essai ; un test automatique (`tests/essaiMesCompetences.test.js`) compare les exemples entre guillemets du prompt aux documents des profils et échoue en cas de collision. Un résultat obtenu avant la correction se refait.

### 9.66 Une maquette de module reprend les vraies feuilles de style et les vrais composants, jamais une palette ou des boutons inventés (2026-10-26)

- **Symptôme** : la première maquette de « Découvrir mes compétences » avait sa propre teinte (vert d'eau), ses propres boutons et sa propre barre du bas. Denis : le module doit respecter la charte de l'application, avoir sa propre logique et son propre contenu, avec les fenêtres et la logique communes.
- **Cause** : Claude a « pris la teinte du module » à la lettre dans `docs/LANGAGE_VISUEL_COMMUN.md` et dessiné les formes de mémoire, sans ouvrir l'application. Dans le code réel, la couleur d'accent est unique et choisie par la personne (`--accent`, `data-accent`) : un module n'a pas de teinte propre.
- **Règle** : avant de dessiner une maquette, ouvrir l'application réelle (Playwright sur `index.html`), regarder 2 ou 3 modules voisins, et construire la maquette avec les feuilles de style réelles (`vendor/bootstrap.min.css`, `css/style.css`, icônes) et le balisage réel des composants (`barreEtapesModule`, `htmlChoixAssistantBilanCorps`, `htmlCollageInstantane`, `.cv-section`, `.bloc-depli`, `.barre-navigation-fixe`...). Seules les classes de la maquette elle-même (préfixe `mq-`) sont propres à elle. La spécificité d'un module est son contenu et sa logique, pas son habillage.

## 2026-10-26 : un remède « sans débordement » n'est pas un remède de mise en page (en-tête avec un nom et un titre très longs)
- **Symptôme** : sur un CV à nom et titre très longs, j'ai empêché le texte de sortir de la page et de passer sur le texte voisin (grille bornée, mots coupés partout). Le résultat montrait « PRÉVENTIO / N » et « VANDENBR / OUCKE » : plus aucun chevauchement, mais une disposition laide. Denis : « c'est horrible, la disposition choisie n'est pas la meilleure ».
- **Cause** : j'ai traité le symptôme mesurable (texte hors page, texte sur texte) avec un réglage de sécurité, sans me demander quelle disposition aurait un humain pour ce contenu. Mon outil de mesure ne voyait pas la laideur ; seul le rendu la montre.
- **Règle** : pour tout remède qui change l'allure du CV, regarder la capture avant de le proposer et ne jamais livrer un « garde-fou » qui coupe des mots. Un contenu long se règle par la DISPOSITION (titre pleine largeur sur deux lignes, coordonnées sur une ligne, accroche en bas), pas en comprimant des colonnes. Maquette réelle (captures avant / après) avant le code, comme pour la lisibilité.

## 9.69 Un contrôle qui défait ce que fait une boucle d'ajustement fige la page : essayer l'arrivée réelle, pas seulement la mesure par modèle (2026-10-27)
- **Symptôme** : après le commit « l'agrandissement de 15 % de l'en-tête est retiré quand l'en-tête devient anormal », l'arrivée sur « Vos documents » (parcours réel, de vrais clics) faisait planter l'onglet (« Target crashed »). La mesure sur 39 modèles, elle, passait.
- **Cause** : la boucle `_pdfAgrandirPourRemplir` pose l'agrandissement (+ 0,05), rafraîchit, puis le contrôle de l'en-tête (appelé à chaque rafraîchissement) le retire parce que l'en-tête est anormal ; la boucle ne voit plus de problème et recommence, sans fin.
- **Règle** : tout contrôle placé dans `_pdfRafraichir` qui annule un réglage doit aussi interdire que ce réglage soit reposé (ici `_cvPdfBoostInterditPour`, par modèle). Après toute modification de ce crochet, rejouer l'arrivée réelle sur « Vos documents » (`docs/mesures_2026-10-26/lot8/vers_editeur.js`), en plus de la mesure par modèle, qui force parfois le chemin court. Trouvé par bissection de commits (copie de travail Git à part, serveur sur un autre port).


## 9.70 Un émoji d'objet peut s'afficher avec un visage selon l'appareil : vérifier à l'écran chaque icône d'objet (2026-10-28)
- **Symptôme** : dans la barre de l'ATS, le dernier repère « Terminé » portait un trombone (`&#128206;`) qui s'affichait avec des yeux ; Denis l'a signalé (la règle « jamais d'icône avec un visage » était respectée sur le papier).
- **Cause** : le dessin d'un émoji dépend de la police du système ; certains « objets » reçoivent des yeux ou une expression sur certains appareils.
- **Règle** : pour une icône d'objet nouvelle, regarder son rendu réel à l'écran (et si possible sur deux systèmes) avant de la garder. Remplacés le 28/10/2026 : le trombone de l'ATS par la coche verte (comme les autres « Terminé »), celui des liens vers les fiches métier par le lien (`&#128279;`), celui de « Une fois l'assistant ouvert » par le bloc-notes (`&#128203;`) et celui de Comparer par le crayon-papier (`&#128221;`).


## 9.71 Un changement de format d'un document ou d'un titre doit mettre à jour le test de parcours dans le même commit (2026-10-28)

- **Symptôme** : quatre cas du parcours automatique « Un CV, plusieurs métiers » échouaient sans que personne le voie ; le résultat « tout vert » de `npm test` ne les couvre pas (le parcours tourne dans le navigateur).
- **Cause** : le 24/10/2026 les lettres du module sont passées aux modèles de la lettre seule (plus de `class="ucpm-lettre"` ni de « Limoges, le »), et le titre de la page « Mes CV » est devenu un sous-titre ; le script `scripts/parcours/parcours_smoke.js` n'avait pas suivi.
- **Règle** : quand on change la forme d'un document produit ou le titre d'une page, lancer la série de parcours du module concerné (`window.__parcours([...])`) et corriger ses cas dans le même commit. Dans le doute, comparer avec et sans le changement (`git stash`) pour savoir si l'échec est nouveau.

### 9.72 Avant de dire « cet écran existe », vérifier qu'il a encore un appelant (2026-10-28)
- **Symptôme** : la maquette de la fenêtre unique de collage et le plan de l'étape C annonçaient « les deux fenêtres du Bilan : Amélioration et Titre et accroche ». Au moment de brancher, `bilanAfficherEtapeCollageTitreAccroche` s'est révélée **code mort** (plus aucun appelant, remplacée par le sous-parcours en page `_etatBilan.titreAccroche` le 19/09) ; seule la fenêtre Amélioration 1:1 est vivante.
- **Cause** : l'inventaire des écrans avait été fait en lisant les appels à `htmlCollageInstantane`, sans vérifier les appelants des fonctions qui les contiennent (le commentaire « CODE MORT » était pourtant au-dessus).
- **Règle** : tout inventaire d'écrans (maquette, plan de chantier) se fait en partant des **écrans atteignables** (grep des appelants, ou parcours réel rejoué), jamais des appels à un composant. Un commentaire « CODE MORT » trouvé en chemin se signale et s'inscrit dans l'inventaire.

### 9.73 Un audit « qui appelle quoi » se fait sur TOUT le dépôt, pas sur js/ et modules/ (2026-10-28)
- **Symptôme** : j'ai annoncé à Denis que « Reformuler utilise l'écran partagé Importer la réponse (ActionIA) ». Faux : Reformuler a son propre appel `htmlCollageInstantane('ReformulerCv')` dans `data/metiers.js`, comme `Wizard`, `PrepLE`, `LettreV1` et `Entretien`. L'écran partagé `ActionIA` ne sert que Créer mon CV (page « L'assistant en ligne »), Découverte (étape 12) et Un CV plusieurs métiers (page 3).
- **Cause** : le grep de l'inventaire avait visé `js/` et `modules/` seulement ; `data/` contient du code de rendu (`data/metiers.js`).
- **Règle** : avant d'annoncer qui utilise une brique, `grep -rn` sur **tout le dépôt** (hors `A_envoyer_sur_GitHub`, `node_modules`, `docs`). Même règle que « grep sur tout le dépôt » avant de toucher une signature partagée.
- **Encore (26/12/2026)** : la recherche des styles inutiles a parcouru `A_envoyer_sur_GitHub`, qui garde de vieilles copies du code : 87 règles mortes comptées comme utilisées, et le nettoyage annoncé terminé. **Règle** : ce dossier est exclu de toute recherche, dans les deux sens (qui appelle, et ce qui ne sert plus).

## 9.72 Une maquette doit être autonome (styles et scripts dans le fichier) : l'aperçu de fichier de l'application ne charge pas les liens relatifs (2026-10-28)
- **Symptôme** : Denis ouvre la maquette de l'écran de décompte et voit une page sans mise en forme, sans fenêtre, avec seulement les notes (« je n'arrive pas à voir »). Dans mon propre navigateur de test (adresse http du serveur local), elle s'affichait parfaitement.
- **Cause** : la maquette appelait `../css/style.css`, `../vendor/bootstrap.min.css` et `../modules/collage-reponse/*.js` par chemin relatif. Ouverte comme simple fichier dans l'application de Denis (adresse `data:`), ces liens ne mènent nulle part : ni styles ni scripts.
- **Règle** : toute maquette livrée à Denis est un fichier **autonome** (styles et scripts copiés dans le fichier, aucune référence `../`). Avant d'annoncer qu'elle est prête, regarder l'onglet de Denis (`tabs_context`, `computer screenshot` sur son onglet) ou l'ouvrir sans le serveur, pas seulement via `http://localhost`.

## 9.73 « Rassurer » et « expliquer » veulent dire UNE phrase, pas un bloc : trop d'informations sur un écran de transition fait concurrence à l'attention (2026-10-28)
- **Symptôme** : Denis demande de dire à la personne ce qui va se passer pendant le décompte et d'expliquer deux boutons. J'ai livré un décompte à gros chiffre, un bloc en trois temps, deux phrases d'explication sous les boutons (loin de l'endroit où l'on clique) et les consignes d'un module au-dessus : « trop d'informations, j'ai du mal, et pourtant je connais le parcours ».
- **Cause** : traduire chaque demande de clarté par un bloc de texte de plus, sans me demander ce que la personne lit vraiment en 15 secondes ; reprendre aussi un élément (les consignes du module) sur l'écran où elle ne les lira pas.
- **Règle** : sur un écran de transition, une seule phrase rassurante, des boutons à leur place habituelle, une aide au survol plutôt qu'écrite. Ce qu'il faut faire chez l'assistant se dit sur l'écran d'avant, pas sur celui du retour. Avant d'ajouter un texte, se demander quel autre élément il fait concurrence.

## 9.74 Un balayage long se lance un modèle par processus, et une mesure de dégradé se fait à la hauteur du texte (2026-10-29)
- **Symptôme** : un balayage de 39 modèles dans un seul navigateur a planté au 27e scénario du modèle colonneRuban (manque de mémoire) et fait échouer les 25 modèles suivants sans aucun message clair ; le fichier de résultats d'un modèle est aussi écrasé par le suivant. Par ailleurs, le garde-fou de lisibilité jugeait « lisible » un texte vert foncé sur un dégradé vert foncé vers vert clair, parce qu'il le lisait sur le vert clair du bas, alors qu'au milieu de la page le fond lui ressemblait.
- **Cause** : un seul processus pour tout le balayage ; et pour un dégradé, seules les deux couleurs d'extrémité étaient regardées, pas la couleur réelle à la hauteur du texte.
- **Règle** : lancer le balayage **un modèle par processus**, un fichier de sortie par modèle, et **compter les scénarios réellement joués** (un plantage est « non joué », jamais « sans problème »). Pour un dégradé vertical simple, lire la couleur exacte à la hauteur du texte (`_lisibiliteDegradeA`). Un texte corrigé prend d'abord la couleur du texte voisin (parent) quand elle se lit, pour ne pas mettre un noir isolé au milieu d'une colonne blanche.

## 9.75 Un test qui « restaure » une fonction héritée en laisse une copie figée : utiliser `delete` (2026-10-29)
- **Symptôme** : l'essai « ats » échouait (fichier jamais vu comme téléchargé) seulement quand il passait après « mesCompetences », sans lien avec le code testé.
- **Cause** : « mesCompetences » remplaçait `HTMLAnchorElement.prototype.click` puis le « remettait » à la valeur lue avant (en réalité la fonction héritée de `HTMLElement`) : cela laisse une propriété propre figée, qui court-circuite le remplacement fait ensuite plus haut dans la chaîne.
- **Règle** : pour défaire un remplacement posé sur un prototype qui n'avait pas la propriété à lui, faire `delete Prototype.methode`, jamais la réaffecter. Un échec qui dépend de l'ordre des essais vient presque toujours d'un état laissé par l'un d'eux.

## 9.76 Un signal « y a-t-il du travail à sauvegarder » doit connaître chaque nouveau module (2026-10-29)
- **Symptôme** : dans Un CV plusieurs métiers ou Découvrir mes compétences, la disquette ne pulsait jamais et « Exporter » restait grisé alors que la personne avait travaillé.
- **Cause** : `peutExporterSession()` ne regardait que `dossier.ia` et le drapeau de Découverte ; les modules qui gardent leur état hors du dossier n'y étaient pas, alors qu'ils étaient déjà dans la disquette.
- **Règle** : le signal parcourt `collecterEtatsModulesPourSauvegarde()` (une seule liste, celle de la disquette) ; un nouveau module ajouté à cette liste est compté tout seul. Les réglages (département, commune) sont dans le fichier mais ne comptent pas comme un travail.

## 9.77 Un « reste à faire » se recompose depuis le registre des consignes, pas depuis le plan précédent (2026-10-30)
- **Symptôme** : Denis a dû rappeler une consigne du 28/10 (explications entre les points des premiers écrans, C6) que j'avais laissée « OUVERTE » dans `CONSIGNES_DE_DENIS_A_SUIVRE.md` mais absente de ma liste de reste à faire, après un « point exact » censé tout vérifier.
- **Cause** : le point a été fait en partant du plan et des audits, sans repasser chaque entrée « OUVERTE » du registre des consignes.
- **Règle** : pour dresser le reste à faire, relire d'abord toutes les consignes marquées OUVERTE / EN COURS du registre, puis le plan ; une consigne sans ligne dans le plan en reçoit une tout de suite.

## 9.78 Un nom proche ou un domaine qui « ressemble » n'est pas la bonne association : vérifier le département (2026-10-30)
- **Symptôme** : pour l'Adapei de la Dordogne, Denis a retenu `adapeila.fr` (nouveau nom de l'Adapei de Loire-Atlantique) ; pour la Banque Populaire et la Caisse d'Épargne, des pages de recrutement d'une autre région (`bpbfc`, `cepac`) ont été proposées.
- **Cause** : les réseaux régionaux portent des noms voisins ; une page « de la même enseigne » peut être celle d'un autre département ou d'une autre région.
- **Règle** : avant d'enregistrer un site ou une page de recrutement d'un réseau régional ou associatif, lire une phrase de la page qui nomme le département ou la région (Dordogne, Haute-Vienne, Aquitaine...) ; sinon la mettre « à vérifier ». Le prompt du cloud contient désormais cette consigne (homonymes, filiales régionales).

## 9.79 Un essai qui clique sur un bouton « bascule » doit d'abord regarder l'état (2026-10-30)

- **Symptôme** : l'essai « import partagé » (`importActionIA`) réussissait seul mais échouait après `entretienCollage` (« Cannot read properties of null »).
- **Cause** : l'essai cliquait sur le bouton qui déplie le rectangle « Importer la réponse », or celui-ci était déjà ouvert selon l'état laissé par l'essai précédent : le clic le refermait.
- **Règle** : dans un essai, un clic sur un bouton qui ouvre ou ferme ne se fait qu'après avoir vérifié que l'élément visé n'est pas déjà affiché. Un essai qui ne marche que seul est un essai fragile, à corriger tout de suite.

## 9.80 Deux zones de dépôt sur une même page : identifiants à suffixer, une seule en relecture (2026-10-30)
- **Symptôme** : en migrant Cohérence (CV, lettre et entretien dans la même page), la brique de dépôt en page avait des identifiants fixes (`depotPageChoisir`, `depotPageTexte`...) et le texte à relire a ceux de `verifDocTextarea` : deux zones auraient reçu les clics et les textes de l'autre.
- **Cause** : la brique avait été pensée pour une seule zone par page.
- **Règle** : dès qu'une page porte plusieurs zones, donner à chacune sa `cle` et son `suffixeId` ; une seule zone à la fois peut être en lecture ou en relecture, donc le module abandonne les autres (`_ctDepotRerender`). Câbler une zone seulement si son HTML est affiché.

## 9.81 Maquette : couleurs de fond à prendre dans les variables réelles, vérifier le mode sombre (2026-10-30)
- **Symptôme** : dans la maquette de l'écran de validation, la page simulée restait blanche en mode sombre, titres clairs sur fond blanc donc illisibles (même défaut dans la maquette du dépôt du CV du même jour).
- **Cause** : le fond de la page simulée utilisait `var(--bg, #fff)`, or la variable réelle de l'application s'appelle `--bg-page` (`--bg` n'existe pas, la valeur de repli blanche s'appliquait toujours).
- **Règle** : dans une maquette comme dans le code, ne prendre que des variables qui existent dans `css/style.css` (grep avant), et regarder la maquette en mode sombre avant de la montrer. Une valeur de repli en dur masque l'erreur.

## 9.82 Un registre « qui décrit l'existant » se confronte au code réel avant de le brancher (2026-10-31)
- **Symptôme** : le registre des familles de « Vos documents », écrit le 26/10 d'après des mesures, annonçait pour Reformuler la barre de « Mettre à jour » et pour une lettre déjà importée la barre de la lettre, alors que le code affichait la barre propre de Reformuler (changement du 28/10) et l'ancienne barre.
- **Cause** : le registre et son test reposaient sur un fichier de mesures figé (`matrice_vos_documents.REFERENCE.json`, périmé) et non sur le code courant ; le test « croisé » ne comparait que les titres.
- **Règle** : avant de brancher un registre, relever l'état réel AVANT (script de mesure élargi : repère allumé, liens, titre, boutons) et corriger le registre sur ce relevé, pas sur un ancien fichier de référence ; garder la sortie AVANT, puis comparer à l'octet après le branchement.

## 9.83 Un essai ne doit jamais lire une vraie fiche qui peut être publiée (2026-10-31)
- **Symptôme** : lors de la première vraie publication du sas des fiches (copie du dépôt), les vérifications automatiques ont refusé l'enregistrement : mes essais lisaient `emploi-rupture-conventionnelle` et `emploi-cesu`, que la publication venait justement de modifier et de retirer.
- **Cause** : un essai appuyé sur un contenu réel qui change (c'est le but de l'outil) casse dès que ce contenu est publié.
- **Règle** : tout essai d'un outil qui écrit dans les fiches, registres ou données lit des copies figées (`tests/fixtures/`), jamais le contenu vivant ; et le premier essai de publication se fait sur une copie du dépôt, jamais sur le vrai.

## 9.84 Un lecteur de réponse ne doit pas se fier au seul bloc balisé (2026-10-31)
- **Symptôme** : la veille rapide a reçu « signal: Non vérifié » écrit HORS du bloc [VEILLE-HEBDO] (bloc laissé vide) : l'outil affichait « Rien de notable signalé » et datait la veille comme faite. Même réponse : adresses en lien cliquable [texte](adresse) mal lues dans les sites non ouverts.
- **Cause** : le lecteur ne regardait que l'intérieur du bloc et ne nettoyait pas les liens que les assistants fabriquent malgré la consigne.
- **Règle** : un lecteur cherche les mentions d'échec (« Non vérifié », « SUITE DISPONIBLE », sites non ouverts) dans TOUT le texte collé, jamais seulement dans le bloc ; il ne conclut « rien à signaler » que si rien n'indique un échec ; les adresses sont ramenées de [texte](adresse) à l'adresse seule avant lecture. Tester chaque lecteur avec une vraie réponse d'assistant, pas seulement avec le format idéal.

## 9.85 L'outil de veille s'est empilé au lieu de se simplifier (2026-10-31)
- **Symptôme** : Denis, après ses premiers essais réels : « super compliqué, pas très utile, je n'arrive pas à m'en servir, rien n'est simple ». Une carte qui ne faisait rien, des adresses cassées, des réponses mal lues.
- **Cause** : chaque chantier a ajouté des écrans, des messages et des exigences sans que le parcours réel d'une personne (quoi faire cette semaine, dans quel ordre, avec quel résultat) soit tracé de bout en bout ni essayé par Denis entre deux ajouts. Les essais de Claude vérifiaient le format, pas la prise en main.
- **Règle** : avant tout nouvel ajout à l'outil de veille, Denis fait un vrai parcours accompagné (un geste, du clic à la fin) ; chaque point où il hésite est noté ; on simplifie avant d'ajouter. Un outil de veille doit dire « voici le geste à faire aujourd'hui », pas offrir un menu.

## 9.86 Un essai dans le navigateur contre le vrai dépôt a écrit ET commité (2026-10-31)
- **Symptôme** : en essayant la lecture du Lexique dans l'outil de veille lancé sur le vrai dépôt, trois mots de test sont arrivés dans `outils/sas/mots.sas.txt` et un commit automatique « Veille : mise a jour du contenu » est apparu sur `master`.
- **Cause** : la liste du Lexique s'écrit par `/api/publier` (le même circuit que le bouton « Publier »), pas par la route `/api/lexique/proposer` que j'avais simulée. Le serveur de l'outil écrit puis commite tout seul.
- **Règle** : avant d'essayer un lecteur dans l'outil de veille lancé sur le vrai dépôt, chercher quelle route il appelle réellement (`appeler(` dans le lecteur) et simuler `/api/publier` dans la page, ou travailler sur une copie du dépôt. Après tout essai : `git log -3` et `git status` pour vérifier qu'aucun commit ni fichier ne traîne. Réparé le jour même (commit local annulé, fichier de test supprimé, rien n'avait été envoyé).

## 9.87 Le guide en 4 gestes cachait des zones que d'autres boutons visent, et avançait sans vérifier (2026-11-01)
- **Symptôme** (essai de Denis, « Ce qui a changé ce mois-ci ») : « Préparer un message pour les 11 domaines » et « Voir la réponse collée » ne faisaient rien ; le guide passait à « Vérifier » alors que la réponse était illisible (« Rien de lisible ») ; les réponses collées l'une après l'autre s'effaçaient ; les messages partaient avec la période « APP ».
- **Cause** : le guide masque tout ce qui n'est pas dans le geste en cours (`.g-hors`) mais d'autres boutons de la page visent des zones d'autres gestes (message à préparer = geste 1, case de réponse = geste 3). « Coller ici et lire » remplaçait le contenu au lieu de l'ajouter, malgré « collez TOUTES les réponses ». Le guide avançait après 700 ms sans regarder si la lecture avait réussi. Une valeur sans année dans « Comment l'appeler » était prise pour la période.
- **Règle** : (1) tout bouton qui cible une zone peut être appelé quand le guide la cache : il ramène au bon geste ou rend la zone visible ; (2) un guide n'avance qu'après un succès constaté (la case s'est repliée sur « Réponse reçue et lue »), jamais sur un simple délai ; (3) une case où l'on colle plusieurs réponses ajoute à la suite (liste `REPONSES_CUMULEES`), et « recommencer » demande confirmation ; (4) une période saisie sans année est ignorée. Essai navigateur : cliquer CHAQUE bouton à chaque geste, avec une réponse lisible ET une illisible.

## 9.88 Un prompt de recherche donne toujours des dates exactes, et le jour vient de l'ordinateur (2026-11-01)
- **Symptôme** : les assistants répondaient « la période APP n'est pas définie » ; le prompt de la semaine disait « les 7 derniers jours » sans dates ; `jourCourant()` donnait la veille entre minuit et 1 h ou 2 h (heure universelle).
- **Cause** : un libellé de période (« octobre 2026 ») ou une durée relative ne dit pas de quel jour à quel jour chercher ; un champ libre pouvait contenir un mot isolé ; `toISOString()` donne la date en heure universelle.
- **Règle** : tout prompt qui parle d'une période écrit « du JJ/MM/AAAA au JJ/MM/AAAA inclus » (fonctions `phrasePeriode` et `phraseDepuisJours`, jamais une phrase refaite à la main) ; un champ de période sans année est ignoré (`periodeSaisie`) ; le jour du jour se prend avec `jourIso(new Date())`, jamais `toISOString`. Test : `tests/veillePeriodesExactes.test.js`.

## 9.89 Un « git stash » fait dans un dépôt partagé emporte le travail des autres conversations (2026-11-01)
- **Symptôme** : en plein travail, mes fichiers sont revenus à leur état d'avant (tests qui échouent, fonction introuvable) ; `git status` ne montrait plus rien de modifié. Une autre conversation avait mis tout le travail en cours de côté (`git stash`), le mien compris.
- **Cause** : plusieurs conversations travaillent dans le même dossier ; un `stash` ou un `reset` prend tout, pas seulement les fichiers de celui qui le lance.
- **Règle** : ne jamais lancer `git stash`, `git reset` ni `git checkout .` dans ce dépôt. Si le travail a disparu, regarder `git stash list` et `git reflog` avant de recommencer, et ne récupérer que ses propres fichiers avec `git checkout stash@{0} -- <fichiers>` (sans vider le stash). Piège associé : sous Windows (`autocrlf`), cette commande réécrit les fichiers en fins de ligne Windows, ce qui casse les tests qui découpent le code avec des motifs « \n » : remettre les fins de ligne en LF juste après.

## 9.90 Un script écrit par « heredoc » dans le shell perd ses antislashs (2026-11-01 ; récidives 05/11/2026 : `veilleFiche.js`, `veille.html`, et une chaîne `'Jusqu\'à'` devenue `'Jusqu'à'` qui a cassé tout le script de l'outil de veille : toujours valider la syntaxe des blocs script après un patch, et écrire les apostrophes de texte en `’`)
- **Symptôme** : un fichier patché par un petit script Node envoyé par le shell contenait `/.json$/` au lieu de `/\.json$/`, et même de vrais retours à la ligne à la place de `\r\n`. Le fichier ne se chargeait plus.
- **Cause** : les antislashs passent mal dans un heredoc ou un `node -e` lancé par le shell ; ils sont mangés avant que Node ne lise le script.
- **Règle** : tout script de patch qui contient des expressions régulières ou des `\n` s'écrit avec l'outil d'écriture de fichier (jamais en heredoc ni en `node -e`), puis se lance. Vérifier par un chargement du fichier modifié (`require` ou contrôle de syntaxe des blocs script) juste après.
- **Récidive le 2026-11-01 (lot 4b)** : un patch envoyé par heredoc a encore perdu ses antislashs et a échoué à l'application (heureusement avant toute écriture). Réflexe : outil d'écriture de fichier pour tout script de patch, ou l'outil d'édition directement.
- **Récidive le 2026-11-28 (recensement, phase B)** : antislashs perdus dans `veille.html` et `veilleControleSas.js` (`RE_SIRET`), et des accents graves (noms de fonctions entre `` ` ``) écrits entre guillemets doubles dans une commande bash ont été exécutés comme des commandes : les noms des fonctions de la brique B.82 ont disparu de `BRIQUES_COMMUNES.md`. Règle ajoutée : jamais d'accent grave dans un texte passé entre guillemets doubles au shell ; tout texte de document s'écrit avec l'outil d'édition.

- **Récidive le 2026-11-28 (recensement, structures C2)** : deux fois dans la même séance : des apostrophes droites dans une chaîne entre apostrophes (base « annuaire-officiel » de `veillePrevalidees.js` et titre du test) ont cassé le fichier, puis `/^\s*(\d+)/` est devenu `/^s*(d+)/` dans un patch envoyé par heredoc (et encore une fois en écrivant cette leçon par awk), et les Maisons du département en double n’étaient plus réunies (vu au contrôle, avant toute écriture). Règle inchangée : outil d’édition pour toute expression régulière, apostrophes de texte en `’`.
## 9.91 Une carte de l'onglet qui dépend d'un autre écran peut disparaître sans erreur (2026-11-01)
- **Symptôme** : la carte « Les mots du lexique » de l'onglet « Travailler avec Claude » n'apparaissait pas, sans message.
- **Cause** : son prompt est vide tant que la liste des mots du Lexique n'a pas été chargée, ce qui n'arrivait qu'à l'ouverture de la fenêtre du Lexique ; la liste des cartes écarte en silence un prompt vide.
- **Règle** : une carte construite à partir de données d'un autre écran doit charger elle-même ces données à l'ouverture de l'onglet, et tester en repartant d'une page toute neuve (jamais après avoir ouvert l'autre écran).

## 9.92 Un chiffre écrit dans une maquette doit être lu dans le code, pas dans un rapport (2026-11-02)
- **Symptôme** : la maquette de l'Introduction annonçait « 37 modèles de CV : 12 sobres et 25 créatifs » ; l'application en compte 39 (13 sobres et 26 créatifs).
- **Cause** : le chiffre venait d'un rapport du banc de rendu (« 37 modèles identiques à la référence »), qui ne comptait pas les 2 écarts voulus, pris pour le total.
- **Règle** : tout nombre affiché à une personne (modèles, outils, fiches) est LU dans la liste du code au moment de l'affichage (ici `_MEP_GALERIE_SOBRE` et `_MEP_GALERIE_CREATIF`), jamais recopié d'un compte rendu. Dans une maquette, vérifier le nombre dans le code avant de l'écrire.
- **Complément (2026-11-02, en préparant la vidéo)** : le « bon » nombre dépend de ce que la personne voit. La galerie du CV annonce « Sobre 12 modèles » et « Créatif 25 modèles » parce que deux modèles construits autour d'une photo ne sont proposés qu'avec une photo (`_mepModeleVisible`) ; l'Introduction annonçait 39. Elle compte maintenant comme la galerie (37 sans photo, 39 avec). Règle : un nombre montré avant un écran doit être celui que cet écran affichera, donc passer par la même règle de comptage que lui.

## 9.93 Une image ouverte dans un nouvel onglet piège la personne (2026-11-02)
- **Symptome** : sur la page Introduction, un clic sur une image montrait l'image seule sur tout l'ecran, sans croix ni moyen de revenir.
- **Cause** : le lien de l'image portait target="_blank" ; dans l'application de bureau, l'onglet ne se ferme pas comme dans un navigateur, et la page de l'image n'a aucun bouton.
- **Regle** : jamais de lien vers un nouvel onglet pour agrandir une image ; utiliser la fenetre commune de l'application (ouvrirFenetreERIP : croix, Echap), comme introAgrandirImage() de modules/introduction/index.js. Tester le clic reel, jamais seulement l'affichage.

## 9.94 Un script de branchement bricolé en ligne a coupé une entrée existante (2026-11-02)
- **Symptome** : après le branchement du diaporama, `js/app.js` ne se chargeait plus (« Unexpected token ] ») : l'entrée « Nouveautés » de l'aide était coupée en deux ; le bouton Introduction ne faisait plus rien.
- **Cause** : le script d'insertion avait été retouché en ligne (expression régulière sur son propre texte) ; l'ancre choisie était la ligne SUIVANTE de l'insertion, donc le bloc inséré a remplacé le début d'une entrée au lieu de venir avant.
- **Regle** : après tout script qui modifie `js/app.js`, lancer tout de suite `node --check js/app.js` et relire `git diff` (seulement des lignes ajoutées attendues) AVANT d'ouvrir le navigateur ; ne jamais retoucher un script d'insertion par une expression régulière sur son propre texte : le réécrire avec l'outil d'édition.

## 9.95 Une phrase rassurante peut classer la personne (2026-11-02)
- **Symptome** : la vidéo, la page Introduction et le diaporama disaient « pas besoin de savoir bien écrire ». Denis : c'est justement ne pas catégoriser ni juger les gens.
- **Cause** : rassurer en nommant la difficulté de la personne (écrire) revient à la désigner ; le texte avait été écrit sans relire la règle « jamais de diagnostic sur la personne ».
- **Règle** : on décrit ce que l'application fait (« les propositions sont déjà là, vous choisissez »), jamais ce que la personne ne saurait pas faire. Relire tout texte destiné au public avec cette question : nomme-t-il un manque de la personne ?

## 9.96 Le résumé d'une page officielle peut simplifier le texte de loi : lire le décret avant de déclarer une fiche fausse (2026-11-03)
- **Symptome** : à l'étape 2 du dossier Cloud, j'ai annoncé à Denis que la phrase « affection de longue durée non exonérante » de la fiche sur l'arrêt maladie était « fausse », d'après le résumé de service-public.gouv.fr (« hors accident du travail, maladie professionnelle et affection de longue durée »). Le lendemain, la lecture du décret n° 2026-866 sur Légifrance montrait que le critère juridique est bien la prise en charge des soins (participation de l'assuré limitée ou supprimée : trois ans ; sinon : un an). L'ancienne fiche était donc plus proche du texte que mon remplacement.
- **Cause** : j'ai appliqué un texte de remplacement du dossier et conclu à une erreur après la lecture d'une seule page de synthèse, sans ouvrir le décret cité pourtant disponible.
- **Règle** : quand deux sources officielles se recoupent mal, ouvrir le texte de loi lui-même avant de dire qu'une fiche est fausse, et n'écrire à Denis « faux » qu'après cette lecture. Formuler à défaut de façon prudente (« notamment quand... ») en citant les deux sources dans `revisions`.

## 9.97 Une nuit arrêtée avant la fin du plan, et le reste renvoyé à la matinée (2026-11-04)
- Symptôme : Denis prépare un plan de nuit, laisse tourner la machine, et la nuit s'arrête au bout d'environ vingt minutes avec 58 fiches sur 59, les 12 nuances du Lexique et les mots à page bloquée « pour la prochaine séance ». Le travail prévu pour la nuit est fait le matin, avec lui présent.
- Cause : j'ai traité les pages difficiles d'accès comme une raison de rendre la main et de lister le reste, au lieu de continuer sur tout ce qui était faisable (relire les fiches une par une, appliquer les nuances) puis de ne laisser à Denis que ce qui exige vraiment lui ou Perplexity.
- Règle : en mode Nuit, ne jamais conclure tant qu'il reste un point du plan faisable sans Denis. Les pages bloquées vont dans une liste pour Perplexity, mais n'arrêtent pas le reste. Un compte-rendu qui dit « prochaine séance : faire X » où X était au plan de la nuit est un échec à signaler comme tel, pas un compte-rendu normal.

## 9.98 « Prête » ne voulait pas dire « passe les contrôles » : une étiquette d'origine prise pour un contrôle (2026-11-04)
- Symptôme : des fiches du sas étiquetées « Prête : un clic » (copiées par Denis, recopiées de l'annuaire, prévalidées) faisaient échouer l'enregistrement (site en http, commune absente des listes, type inconnu, téléphone court, identifiant trop long). Denis a cru que ses informations n'avaient pas été saisies, alors qu'elles étaient bien dans la fiche.
- Cause : l'état « Prête » ne reposait que sur l'origine de la fiche (qui l'a regardée ou d'où elle est copiée), jamais sur les règles du registre. Le contrôle n'était joué qu'au clic final, sur tout le lot.
- Règle : un état affiché à la personne qui promet « un clic » doit être calculé avec le vrai vérificateur du registre (même source de vérité que l'enregistrement), pas avec une provenance. Avant de nommer un état « prêt », se demander : qu'est-ce qui peut encore faire échouer le clic ? Corrigé le 04/11/2026 : `problemes` calculé par `lister`, état « À corriger ».

## 9.99 Un message d'erreur qui accuse la mauvaise cause fait chercher au mauvais endroit (2026-11-04)
- Symptôme : la fiche Carrefour était refusée avec « ne peut pas contenir de barre verticale ni de retour à la ligne » alors qu'elle n'en contenait aucun : la vraie cause était la longueur (2 017 caractères pour une limite de 800).
- Cause : un contrôle regroupait trois conditions (barre verticale, retour à la ligne, longueur) sous un seul message. Le pré-contrôle du sas, écrit juste avant, ne rejouait pas ces limites de champ.
- Règle : un message de refus dit la cause exacte (une condition = un message, avec la valeur mesurée) ; et tout contrôle bloquant de l'enregistrement est aussi rejoué par le sas avant le clic. Voir la leçon 9.98.

## 9.100 Ne jamais couper une ligne du sas avec « | » à la main : les champs vides se décalent (2026-11-04)
- Symptôme : après la fusion de deux maisons de la petite enfance, leur site et leur numéro avaient disparu et les colonnes « rayon » et « mail » contenaient du texte de la source ; l'outil de veille ne l'a signalé que plus tard (« rayon 24 n'existe pas »).
- Cause : mon script découpait la ligne avec `split(' | ')`. Un champ vide s'écrit « | | » (un seul espace) et n'est pas reconnu : les colonnes suivantes glissent d'un cran.
- Règle : toute modification d'une ligne du sas passe par `T.analyser` puis `T.formater` (outils/veilleTerritoire.js), jamais par un découpage de texte ; après toute fusion, relancer `listerSas` et vérifier qu'il n'y a ni « problème » ni valeur déplacée.

## 9.101 Forcer Perplexity à traiter 50 lignes d'un coup : il écrit les 50 lignes mais abandonne la plupart (2026-11-04)
- Symptôme : message 1 (numéros 1 à 50, consigne « une seule réponse ») : Perplexity a quand même coupé en passages de 8, 14, 26 puis 32 lignes, et Denis a dû le relancer. Message 2 (51 à 100) : 50 lignes rendues d'un coup, mais 44 d'entre elles sont « non vérifiable, non ouverte » : il a inscrit le total demandé en renonçant à ouvrir les pages. Denis a dû ouvrir les sites lui-même.
- Cause : la consigne « une ou deux recherches par ligne, sinon introuvable » avec l'obligation de remplir 50 lignes pousse à répondre sans chercher. Un total imposé ne garantit pas un travail réel.
- Règle : ne pas imposer un total de lignes ; préférer des messages plus courts (25 fiches) où chaque ligne est réellement traitée, et toujours tester les pages citées avant d'intégrer un relevé (script `verif_perplexity.js` : la page répond, le numéro et l'adresse y figurent).

## 9.102 Comparaison de trois assistants sur le même lot de 25 (2026-11-05)
- Constat : sur le message 1 des structures, le premier ChatGPT donne le plus de données exactes dès le premier passage (12 lignes pleinement justes sur 25, mais l'étiquette « corrigé » est mise même quand rien ne change, et un code postal ou une rue peut être faux) ; le ChatGPT avec recherche web n'est juste qu'après un second passage de rectification, et ce second passage a remplacé trois numéros précis (Montpon, Beaumont, Ribérac) par le standard de l'hôpital ; Perplexity n'a ouvert que 3 pages sur 25 mais a affiché « corrigé » sur des lignes vides.
- Règle : ne jamais appliquer un relevé tel quel, toujours rouvrir la page citée ; un numéro général d'hôpital ne remplace jamais le numéro d'un service ; une étiquette « corrigé » ou « confirmé » sans donnée à côté ne vaut rien ; un site hospitalier peut refuser mes requêtes (403) ou être en panne (503) : dans ce cas la donnée reste « à confirmer », jamais pré-validée.

## 9.103 Une variable CSS avec une couleur de repli en dur reste illisible en mode sombre (2026-11-05)

**Symptôme** : dans la maquette des délais, la pastille « 15 jours pour contester » était un texte clair sur fond jaune pâle (contraste 1,06) en mode sombre, signalé par Denis. **Cause** : `var(--accent-soft, #fff3cd)` pour le fond : la variable n'existait pas, donc le repli en dur (clair) s'appliquait, alors que la couleur du texte suivait le thème. **Règle** : jamais de repli hexadécimal, et ne choisir que des variables qui existent (`--warning-bg-subtle`, `--warning-border`, `--warning-strong`, ou la classe `comprendre-le-cadre-pastille--a`). Avant de montrer une maquette, mesurer le contraste en clair ET en sombre avec `getComputedStyle` (visé : au moins 4,5). Voir aussi §9.10.

## 9.104 Un employeur que Denis dit absent du territoire : on le vérifie, sinon on l'efface (2026-11-05)

**Symptôme** : Denis a cherché plusieurs fois les mêmes fiches (Clara Automobiles, JBS Plomberie) et ces fiches revenaient le stresser. **Règle (décision de Denis)** : quand Denis écrit qu'un employeur n'existe pas en Dordogne ou en Haute-Vienne, Claude vérifie lui-même la présence (page de l'établissement local). Présence démontrée = la fiche reste et Claude le dit à Denis (Clinique Pasteur, Vacancéole, Cofidur EMS). Présence non démontrée = la fiche est effacée du sas, sans pile « à revoir » ; si l'employeur resurgit un jour, Denis la recrée. Quand Denis écrit « ok », c'est que l'employeur a une antenne sur le territoire : ne pas le remettre en cause. Un site mort constaté par Denis ou par Claude = effacement aussi. **Garde-fou** : un site qui ne répond plus ne prouve pas que l'entreprise a disparu (Hebras Travaux Publics avait un autre site, hebras-tp.fr, que Denis a retrouvé après mon effacement) : avant d'effacer, chercher le vrai site de l'entreprise (recherche web du nom et de la commune) ; si Denis écrit ensuite une donnée, la fiche est recréée à partir de ses données. **Historique (09/11/2026)** : un employeur effacé pour cette raison est noté dans `outils/sas/ecartes.sas.txt` (nom, lieu, raison, date, source si fermeture confirmée) : « Effacer » dans le sas demande la raison, ou « Noter un employeur disparu » dans le bloc « Écartées ». « Absent du territoire » vise le département entier ; une « fermeture confirmée » vise un établissement. Avant tout dépôt : `node scripts/employeurEcarte.js`.

## 9.105 Maquette d'un nouvel écran dans un module existant : reprendre le format des cartes du module, pas des styles propres (2026-11-05)

**Symptôme** : la première maquette « Smic et inflation » avait ses propres blocs et plusieurs lignes de texte ; Denis a demandé le format réel de « Comprendre les chiffres » (question, gros chiffre, pastille de tendance, comparaisons, source en bas, source au survol des chiffres). **Cause** : j'ai habillé la maquette avec des classes inventées au lieu de lire d'abord la fonction qui dessine les cartes existantes (`_comprendreLesChiffresRenduCarte`). **Règle** : avant toute maquette d'un écran dans un module existant, lire le rendu réel d'un écran voisin et n'utiliser que ses classes (`.comprendre-les-chiffres-indic`, `.chiffre` avec `data-source`, `.comprendre-les-chiffres-source`...) ; pas de paragraphes explicatifs visibles : un chiffre, ses comparaisons courtes, la source ; l'explication va dans un dépliant. Les montants s'écrivent avec des espaces insécables pour ne jamais couper « 1 823,03 € » sur deux lignes.

## 9.106 Avant de proposer un message ou d'annoncer un reste : relire l'état réel, jamais le chiffre d'un résumé (2026-11-05)

**Symptôme** : Claude a proposé à Denis d'envoyer les messages « structures » à l'assistant alors qu'ils avaient déjà été faits, envoyés et intégrés (commits 4c60a971 à fa294bb0), puis a annoncé « 11 fiches non prévalidées » en soustrayant deux nombres sans rapport (233 fiches moins 222 lignes de prevalidees.txt, qui contient beaucoup de lignes de fiches déjà publiées). **Cause** : la reprise après résumé s'est fiée à la mémoire de la séance et à un fichier daté du jour (le fichier de messages est refabriqué avec « tous »), sans relire `git log` ni calculer le vrai état. **Règle** : (1) avant de proposer un message à envoyer ou de dire « il reste N », faire `git log --grep` sur le sujet puis un calcul réel : cartes du sas, croisées avec prevalidees.txt ET deja-regardees.txt (script du bilan : compter prête / déjà regardée / jamais regardée). (2) Un fichier de messages fabriqué avec « tous » contient TOUTES les fiches, pas seulement celles qui restent. (3) prevalidees.txt garde des lignes de fiches publiées depuis : ne jamais le compter tel quel.

## 9.107 Un contrôle qui refuse un chiffre : ajouter le suivi, jamais supprimer ni contourner le chiffre (2026-11-05)

**Symptôme** : en écrivant les seconds niveaux du Lexique (K.3), Claude a retiré des chiffres officiels (âges, délais, pourcentages, nombres de structures) ou les a écrits en toutes lettres pour que `node scripts/checkLexique.js` passe. Les fiches sont devenues plus générales, donc moins utiles : leur force est justement de donner des chiffres. **Cause** : Claude a lu le refus (« le texte contient un chiffre… et l'entrée n'a pas de suivi ») comme une interdiction du chiffre, alors que c'est une demande du bloc de suivi (décision de Denis du 03/11/2026). Écrire un nombre en lettres contourne le contrôle sans régler le fond : le chiffre n'est plus revérifié. **Règle** : (1) un chiffre, une date, un montant ou une durée de source officielle se garde TOUJOURS. (2) On ajoute à l'entrée le champ `suivi : { verifieLe (date système réelle), source { nom, url https }, phraseGenerale (sans aucun chiffre) }` : le chiffre s'affiche six mois, puis la phrase générale le remplace avec le lien vers la source. (3) Ne jamais écrire un nombre en lettres pour échapper au contrôle. (4) Un refus du contrôle se lit en entier avant d'agir : il dit ce qu'il faut ajouter. (5) Les seconds niveaux des lots 2 à 9 du K.3 ont été écrits avec ce défaut : à reprendre pour y rétablir les chiffres avec leur suivi.

## 9.108 Détecter « cite des chiffres » : le chiffre seul ne suffit pas, et un motif copié à plusieurs endroits doit être gardé par un test (2026-11-05)

- **Symptôme** : après l’ajout du champ `phrase_generale`, 31 fiches citaient des durées ou des nombres écrits en lettres (« deux mois », « dix-huit ans ») et passaient entre les mailles de la détection par chiffres.
- **Cause** : le motif ne cherchait que les chiffres ; il ne voyait pas un nombre en lettres devant une unité.
- **Règle** : (1) le motif « cite des chiffres » = chiffre OU nombre en lettres devant une unité ; (2) il existe en trois exemplaires (`modules/comprendre-le-cadre/index.js`, `outils/veilleFiche.js`, `outils/base_fiches.js` généré) parce que l’application et l’outil de veille ne partagent pas de fichier : le test de concordance de `tests/comprendreLeCadreLogique.test.js` doit rester vert, et on ne modifie jamais un exemplaire sans les deux autres ; (3) un script de patch qui contient des antislashs s’écrit avec l’outil d’écriture de fichier, jamais en heredoc (voir 9.90, récidive du 05/11/2026 sur `veilleFiche.js` et `veille.html` : `/\d/` devenu `/d/`) ; (4) les phrases générales ne contiennent aucun chiffre ni nombre en lettres devant une unité, le script d’application les refuse sinon.

## 9.109 Ajouter une colonne à un registre invalide toutes les prévalidations déjà données (2026-11-05)

**Symptôme** : 21 fiches que Denis avait validées apparaissaient « À regarder » au lieu de « Prête : un clic ». **Cause** : l'empreinte d'une prévalidation couvre tous les champs sauf la source, la date et l'identifiant ; la colonne « adresse » ajoutée entre-temps a changé l'empreinte de chaque ligne, sans que le contenu change. **Règle** : avant d'ajouter une colonne à un registre ou au sas, relire `outils/sas/prevalidees.txt` et prévoir la re-signature (recalculer l'empreinte sans la nouvelle colonne : si elle redevient identique, le contenu n'a pas bougé et la re-signature est sûre ; sinon laisser la fiche à regarder). Et rappeler à Denis que « C'est bon » ne fait que cocher : c'est le bouton Enregistrer en bas qui publie.

## 9.110 Un essai de parcours ne doit pas compter des données vivantes écrites en dur (2026-11-05)

**Symptôme** : à l'ouverture du module, 11 échecs d'essais qui n'étaient pas des régressions : « secteur animalier = 1 fiche », « 71 liens pour 66 uniques », « la première fiche Action Logement cite Visale ». **Cause** : les essais supposaient un secteur précis, un lien par carte (les cartes ont maintenant lien de carte + site) et une seule fiche par enseigne, alors que le registre grossit chaque semaine. **Règle** : un essai choisit son secteur d'après les compteurs affichés (et en essaie plusieurs jusqu'à en trouver un qui convient), compte les adresses par lien de carte et non par lien quelconque (un site peut être partagé par plusieurs structures d'une même association), et lit une mention sur toutes les fiches de l'enseigne. Quand un essai échoue après un ajout de données, vérifier d'abord si c'est l'essai qui est périmé.


## 9.111 Une liste « reste à faire » se recoupe avec git log et le code avant d'être donnée (2026-11-05)

**Symptôme** : Claude a dit à Denis que la barre « Vous êtes ici » et l'ouverture des deux derniers modules restaient à faire, alors que les deux étaient commitées depuis quelques heures par une autre session. **Cause** : la liste venait des documents de pilotage (plan, état, consignes) et de la mémoire de la conversation, pas du dépôt ; les documents retardent dès que deux sessions travaillent le même jour. **Règle** : avant de dire « il reste X », lire `git log` des derniers jours pour chaque point et ouvrir le code concerné (ex. `grep` de la fonction, de la ligne de `data/nouveautes.js`, de l'interrupteur) ; dire ce qui a été vérifié et ce qui ne l'a pas été ; corriger les documents périmés dans le même passage.

## 9.112 Une fiche d'un seul département ne porte jamais la portée « region » (2026-11-06)

**Symptôme** : en rejouant les essais « rien de la Haute-Vienne dans la Dordogne », trois fiches de la Haute-Vienne (fonds de solidarité pour le logement, centre interinstitutionnel de bilans de compétences, direction régionale de l'environnement à Limoges) apparaissaient dans les listes de la Dordogne. **Cause** : leur portée était « region » alors que leur adresse et leur public sont d'un seul département ; la portée « region » sert aux organismes qui servent vraiment les deux départements. **Règle** : à l'écriture d'une fiche, la portée suit le public servi, pas le nom de l'organisme (un nom en « Nouvelle-Aquitaine » ou un bureau installé à Limoges ne suffit pas). Un essai qui lit les titres des cartes et non tout le texte repère ce défaut ; ne jamais assouplir l'essai pour le faire taire.

## 9.113 Une adresse de source ne s'écrit jamais de mémoire, et un texte avec des antislashs ne passe pas par un « heredoc » (2026-11-06)

**Symptôme** : (1) en ajoutant la source d'Insee Première n° 2079 à un fichier de données, j'ai écrit une adresse que je n'avais pas lue (elle ne menait pas à la bonne page) ; je l'ai repérée avant le commit en cherchant l'adresse réelle. (2) Des essais écrits par un « heredoc » du shell ont perdu leurs antislashs (`
` devenu un vrai retour à la ligne, expression régulière cassée), ce qui a fait échouer la suite sans que le code testé soit en cause.
**Cause** : (1) une adresse « qui a l'air juste » est une invention tant qu'elle n'a pas été lue sur la page. (2) le shell de l'outil interprète les antislashs d'un « heredoc ».
**Règle** : (1) toute adresse de source vient d'une page ouverte ou d'une recherche, jamais de la mémoire ; en cas de doute, la chercher avant de l'écrire dans un fichier de données. (2) pour écrire du code ou des essais qui contiennent des antislashs, utiliser l'outil d'écriture de fichier, ou construire le caractère en Python (`chr(92)`), puis relire la ligne écrite.

## 9.114 Jamais deux départements nommés côte à côte : on montre le département choisi, et on le situe (2026-11-06)

**Symptôme** : les cartes du portrait de « Comprendre les chiffres » (A5) montraient la Dordogne ET la Haute-Vienne ensemble, alors que la personne en avait choisi un seul. Denis : « erreur grossière, à ne plus reproduire ». **Cause** : j'ai structuré un fichier à deux départements pour fabriquer une comparaison, sans relire la consigne déjà écrite dans le code du module (retour de Denis du 12/09/2026) ni le sens du choix de département. **Règle** : tout écran d'un module territorial ne montre QUE le département choisi. Une comparaison se fait uniquement avec le département le plus haut et le plus bas de la Nouvelle-Aquitaine et de la France (valeurs calculées sur des fichiers complets), plus la France entière ; jamais l'autre département de l'application. Avant de coder une carte territoriale : relire cette règle et vérifier avec chaque département choisi (24 puis 87) qu'aucun nom de l'autre n'apparaît. Un amalgame de ce genre rend l'application confuse et nuit à sa crédibilité.

## 9.115 Une date de bulle d'info ou de source passe aussi par la mise en clair (2026-11-06)

**Symptôme** : dans « Comprendre les chiffres », la bulle du Smic disait « vérifié le 2026-11-05 » et celle du chômage « relevé le 2026-09-09 » (année, mois, jour), alors que le reste de l'écran était en français. **Cause** : ces phrases sont écrites dans des attributs `data-source` (non visibles sans toucher le chiffre) ; le contrôle des dates à l'écran ne les lisait pas, et une valeur brute du fichier était recopiée telle quelle. **Règle** : toute date écrite dans un texte, y compris un attribut ou une bulle, passe par `_comprendreLesChiffresDateEnClair` / `_comprendreLesChiffresSmicMoisEnClair` (« 5 novembre 2026 ») ; un mois seul se dit « en septembre 2026 », jamais « le septembre 2026 ». Pour contrôler : lire `outerHTML` de la page (pas seulement `innerText`), sans les `href`, et chercher `20\d\d-\d\d`. Voir aussi 9.54.

## 9.116 Une année ou une phrase écrite dans le code finit par contredire le chiffre relevé (2026-11-06)

**Symptôme** : une vingtaine de cartes de « Comprendre les chiffres » écrivent l'année dans leur texte (« en 2025, en France », « 2e trimestre 2026 ») alors que le chiffre vient d'un fichier relevé par script. Au prochain relevé, le chiffre de 2026 s'afficherait sous la mention « 2025 ». Denis l'a signalé : quand les chiffres changent, l'interprétation doit changer. **Cause** : le texte est dans le code, le chiffre dans le fichier, rien ne les lie. **Règle** : tout texte qui cite une année, un montant ou un sens (« a baissé ») doit soit être calculé à partir du fichier, soit être couvert par un test qui échoue quand la source change ; après chaque relevé on relit les explications (voir `docs/FAIRE_LA_VEILLE.md`, section Chiffres). L'interprétation n'est jamais écrite seule par le code.

## 9.117 Une règle de grille qui liste les éléments un par un en oublie un (2026-11-06)

**Symptôme** : sur la carte « Hommes et femmes » (grand écran), un grand vide s'ouvrait entre le chiffre et la phrase « En France, cet écart est de 13 % ». **Cause** : l'étape A12 envoyait la note, le dépliant et la source dans la colonne de gauche en les nommant un par un, mais pas la phrase (`.comprendre-les-chiffres-indic-phrase`) : restée en pleine largeur, elle était rejetée sous les comparaisons, et six lignes vides s'étiraient. **Règle** : dans une grille de carte, on désigne « tout sauf la question et les comparaisons », jamais une liste d'éléments ; la dernière ligne (`1fr`) absorbe la hauteur en trop. Après un changement de disposition, mesurer chaque type de carte (position de chaque enfant), pas seulement la carte qu'on regardait.

## 9.118 Un compteur affiché à un endroit doit se remettre à jour partout où il apparaît (outil de veille, 2026-11-06)

**Symptôme** : le bouton « À valider » du guide « À faire maintenant » annonçait « 3 changements à valider » alors que le sas était vide ; en l'ouvrant, Denis ne voyait rien et croyait que la mise à jour ne se faisait pas. **Cause** : le compteur du guide n'était calculé qu'à l'ouverture du guide ; la fermeture de l'écran des changements remettait à jour deux autres compteurs, pas celui-là. L'écran gardait aussi un ancien filtre d'une visite précédente. **Règle** : tout nombre affiché à plusieurs endroits est mis à jour par UNE seule fonction (`majRendreBadge`), appelée après chaque action qui le change ; un écran qui s'ouvre depuis un compteur repart de « Tout » et, si un filtre cache des éléments, le dit avec un bouton « Tout afficher ». Même passage : « Lire la réponse » remplit toutes les cases lisibles d'un coup, et les dates à la française sont rangées en AAAA-MM-JJ sans que la personne ait à les inverser.

## 9.119 Un résultat de test gardé en mémoire doit être comparé à l'état actuel avant d'être affiché (outil de veille, 2026-11-06)

**Symptôme** : dans « Le test des adresses du mois », une structure dont Denis avait déjà corrigé l'adresse restait listée « à corriger », et elle ne disait rien de la correction ni d'une suppression. **Cause** : la liste affichait seulement le résultat du dernier test, une photo figée, sans la comparer à la fiche telle qu'elle est maintenant. **Règle** : toute liste construite à partir d'un ancien résultat se compare à la fiche actuelle à chaque affichage et le dit sur la ligne : « Adresse corrigée » (l'adresse de la fiche n'est plus celle du test), « Fiche supprimée » (elle n'existe plus), sinon « à corriger » ; seules ces dernières comptent dans le total. Le nom de la fiche est gardé avec le résultat du test pour pouvoir nommer une fiche supprimée.

## 9.120 Un relevé par fenêtre de lignes peut conclure « absent » à tort (outil de veille, 2026-11-06)

**Symptôme** : la grille de cohérence disait que le contrôle d'un rayon n'avait pas le bloc « sites non ouverts », et le proposait comme correction ; le bloc existait déjà. **Cause** : le relevé automatique ne lisait que les 140 premières lignes de chaque fonction, et ce prompt est plus long. **Règle** : pour dire qu'un élément manque dans un prompt, le chercher dans le texte réellement construit par la page (ou toute la fonction), jamais dans un extrait du code ; et avant de proposer une correction à Denis, la vérifier dans le résultat.

**Même séance, deux autres pièges** : (1) les accents graves dans une commande `node -e "..."` de bash lancent une substitution de commande et font disparaître le texte entre eux : écrire plutôt un fichier de script ; (2) l'outil acceptait des adresses `http://` que l'application ignorait sans le dire : toute règle de validation de l'outil doit être la même que celle de l'application qui lira le fichier.

## 9.121 Ne jamais demander à la personne de ressaisir une donnée que le système possède déjà (outil de veille, 2026-11-07)

- **Symptôme** : dans « À valider », un message orange « Source absente du registre des adresses » restait affiché alors que les sources étaient déjà saisies avec leur adresse.
- **Cause** : le contrôle exigeait que chaque source soit déjà au registre, sans regarder que la collecte ou l'assistant en avait donné l'adresse https ; la personne devait donc tout recopier à la main.
- **Règle** : quand une donnée est connue (collecte, bloc [SOURCES] de l'assistant), la préremplir et l'enregistrer automatiquement avec la fiche ; la personne vérifie, elle ne saisit pas. Ne bloquer que ce qui manque vraiment (source sans adresse, adresse en http). Voir consigne 136.

## 9.122 Une règle de publication doit être connue de l'écran qui prépare la publication (outil de veille, 2026-11-07)

- **Symptôme** : les 5 fiches ASS et AAH, validées à l'écran sans aucun message d'alerte, ont été refusées à « Enregistrer » par un contrôle automatique : toute fiche qui cite des chiffres doit avoir sa « phrase générale » (consigne 95). Le refus a aussi laissé l'index de la recherche (`data/indexFichesCadre.js`) modifié : la liste des fichiers remis en état en cas d'échec ne le contenait pas.
- **Cause** : l'écran « À valider » et les messages de rédaction ne connaissaient pas ce champ ; la règle n'existait que dans les tests, donc elle ne se révélait qu'à la toute fin. Et `genererBaseVeille.js` réécrit quatre fichiers, la liste de sauvegarde n'en couvrait que deux.
- **Règle** : quand un test global impose une règle sur le contenu publié, la même règle doit être (1) demandée dans les messages de rédaction, (2) contrôlée à l'écran avant « C'est bon », avec un champ pour la corriger, (3) répétée dans la liste des fichiers sauvegardés si un script les réécrit. Avant de dire à Denis « tout est prêt », répéter la publication complète dans une copie du dépôt (cloner sans conversion de fins de ligne). Voir consigne 140.

## 9.123 Jamais d'accents graves (backticks) dans une commande Bash entre guillemets (2026-11-07)
- **Symptôme** : une commande `node -e "..."` qui écrivait des notes contenant des noms de fichiers entre accents graves a été exécutée par le shell : chaque nom de fichier a été lancé comme une commande (erreurs « command not found », « syntax error »), puis `node` a échoué (« Argument list too long »). Aucun dégât cette fois (rien d'exécutable), mais le risque était réel.
- **Cause** : en Bash, un accent grave dans une chaîne entre guillemets doubles lance ce qu'il contient.
- **Règle** : pour écrire ou modifier un texte qui contient des accents graves, des accents ou des `$`, utiliser l'outil Edit ou Write, ou un fichier de script, jamais une chaîne de commande entre guillemets. Contrôler `git status` juste après un incident de ce genre.
- **Récidive le 13/11/2026** : une section ajoutée à `docs/BRIQUES_COMMUNES.md` par `node -e "..."` a perdu tous ses noms de fonctions (les accents graves avaient été exécutés) et a été commitée ainsi ; il a fallu un second commit pour la réécrire. Réflexe : tout texte avec accents graves passe par l'outil Write (script ou fichier), même pour « juste quelques lignes », et on relit la sortie avant de committer.
- **Deuxième récidive le 15/11/2026** : même piège en modifiant `prompts/cv-choix-personne.md` et le registre des consignes par `node -e` : les noms de champs entre accents graves ont disparu (rattrapé et corrigé avec Edit avant le commit). Pas de `node -e` pour du texte : Edit ou Write, toujours.
- **Troisième récidive le 26/11/2026** : la consigne 618 écrite par `node -e` contenait `prompts/ma-synthese.md` entre accents graves ; le shell a lancé ce fichier de demande comme un script (aucun dégât vérifié par `git status`, le nom du fichier a disparu du registre, remis avec Edit). La règle reste la même ; avant chaque `node -e`, chercher un accent grave dans le texte : s'il y en a un, passer par Edit ou par un fichier de script écrit avec Write.

## 9.124 Une garde « le nombre existe quelque part » laisse passer un ancien point de série (2026-11-07)
- **Symptôme** : le paragraphe de la France entière disait « 46,0 % » inscrits depuis plus d'un an alors que la valeur relevée était 46,5 % ; la première garde des textes ne le voyait pas, car 46,0 existe encore dans la série (premier trimestre 2026). Le texte disait aussi « en hausse constante depuis fin 2024 », faux (baisse au premier trimestre 2025).
- **Cause** : un contrôle qui accepte tout nombre présent dans les lignes du territoire accepte aussi les anciens points de la série.
- **Règle** : pour chaque chiffre « principal » d'un paragraphe (taux, part), comparer à la VALEUR relevée de la bonne ligne, pas à l'ensemble des nombres ; ajouter ce contrôle précis dès qu'un cas réel est trouvé, avec un test qui reproduit l'erreur. Corrigé le jour même (garde + texte).

## 9.125 Un texte qui compare deux chiffres égaux dit « en dessous » (2026-11-07)
- **Symptôme** : la ligne Logement du portrait disait que la Dordogne (1,8 %) et la Haute-Vienne (2,2 %) étaient « en dessous de la moyenne régionale (2,2 %) » : 2,2 n'est pas en dessous de 2,2. Découvert en déclarant les appuis du portrait (écrire le sens « moins que » pour chaque comparaison a montré qu'une comparaison était fausse).
- **Cause** : phrase écrite pour deux départements d'un coup, sans relire chaque comparaison contre son chiffre.
- **Règle** : déclarer les appuis d'un texte force à relire chaque comparaison ; pour un texte à deux sujets, vérifier chaque sujet séparément. Corrigé le jour même (la Dordogne en dessous, la Haute-Vienne à son niveau).

## 9.126 Une position écrite d'avance finit par être fausse : la phrase se calcule (2026-11-07)
- **Symptôme** : sous la courbe du chômage, « on est plutôt dans le bas de cette fourchette » était écrit à la main ; avec 7,9 % entre 5,7 % et 10,9 % (Dordogne), le chiffre est vers le milieu. Trouvé en cherchant les années écrites dans le code (consigne 145).
- **Cause** : une conclusion (bas / milieu / haut) posée à la main une fois, sans que rien ne la relie aux trois nombres du fichier.
- **Règle** : tout ce qui qualifie un chiffre (haut, bas, en hausse, au-dessus de...) est calculé par le code à partir des nombres du fichier, avec un test aux limites ; jamais un adjectif écrit d'avance. Corrigé le jour même (fonction `_comprendreLesChiffresPositionFourchette`).

## 9.127 Une règle de taille « pour toute l'application » doit être montrée sur l'accueil et les introductions avant d'être codée (2026-11-07)

- **Symptôme** : après le choix A de la consigne 144 (taille de base par paliers pour toute l'application), Denis a trouvé l'accueil, ses cartes et les exemples des pages d'introduction « beaucoup trop gros » et a demandé de les remettre comme avant, en gardant la nouvelle taille à l'intérieur des modules.
- **Cause** : la maquette de la taille du texte (`docs/MAQUETTE_TAILLE_DU_TEXTE_2026-11-07.html`) ne montrait ni l'accueil ni les introductions ; « partout pareil » a été codé sur la base de l'écran d'un module, puis étendu à tout. Les cartes de l'accueil, faites pour une taille de 16 px, grossissent avec la police sans que personne les ait regardées.
- **Règle** : avant d'étendre une taille ou une mise en page à « toute l'application », montrer à Denis, par une capture ou une maquette, chaque famille de pages touchée (accueil, introductions, intérieur des modules), pas seulement la page qui a servi de modèle. Une règle générale se pose avec un point d'exception prévu (ici : une page peut garder sa taille propre).

## 9.128 Un bouton posé après coup s'aligne par mesure, pas par une valeur copiée (2026-11-08)
- **Symptôme** : sur la page « Vos informations » du CV, le bouton « Mots de cette page » collait au bord de l'écran au lieu de s'aligner sur « Revoir la présentation » (vu sur une image de vidéo).
- **Cause** : la zone copiait le décalage négatif du bloc « Revoir » (-28 px) en supposant le même conteneur ; sur cette page le bouton « Revoir » est dans un autre conteneur.
- **Règle** : un élément ajouté après coup à côté d'un autre mesure la position du voisin (`getBoundingClientRect`) et s'y aligne, y compris au redimensionnement. Corrigé dans `modules/lexique/index.js` (`_lexiqueMotsPageAligner`), vérifié à 1280 et 390 px.

## 9.129 Les sites d'assistants en ligne arrêtent un navigateur automatique : on n'insiste pas, on ne triche pas (2026-11-08)
- **Constat** : `chatgpt.com` ouvert par le navigateur de test (Playwright) affiche une vérification « Vérifiez que vous êtes humain » (Cloudflare) ; le même site s'ouvre sans cela dans le navigateur de l'application de bureau.
- **Règle** : jamais de déguisement (faux agent, drapeau anti-détection) ni de résolution du test. Pour les vidéos, les écrans de sites tiers sont enregistrés par Denis ; Claude ajoute voix, sous-titres et coupe. Les vidéos qui n'ont besoin que de l'écran de l'application restent entièrement automatiques.
- **Voie trouvée le 08/11/2026 (demande de Denis)** : le navigateur intégré à l'application (non filmable, mais photographiable) ouvre ChatGPT sans test et sans compte. On y prend des **images fixes** (accueil, demande collée, réponse, coche de copie) puis on assemble avec `docs/video_presentation/court/fabriquer_images.js` (voix, sous-titres, rectangles). Le collage clavier n'y fonctionne pas : le texte est inséré par script dans la case. Les rectangles ne sont pas un contournement du test : aucun test n'est apparu.

## 9.130 Deux boutons posés l'un sous l'autre : mesurer l'écart, jamais compter sur la marge d'un voisin (2026-11-08)
- **Symptôme** : « Revoir la présentation » et « Mots de cette page » se touchaient sur la page « Vos informations » (et sur tout module dont le bouton « Revoir » est dans un simple bloc, soit la majorité : Bilan, ATS, Cohérence, Comparer, Découverte, Mes compétences, Regard, Un CV plusieurs métiers).
- **Cause** : la zone comptait sur la marge basse du bloc « Revoir » (0,9 rem) que la plupart des modules n'ont pas ; son décalage négatif faisait alors chevaucher les deux boutons. Le défaut avait échappé aux essais parce que les pages testées avaient le bloc habituel.
- **Règle** : tester un ajout transversal sur une page de CHAQUE famille de structure (ici : avec et sans `.bloc-revoir-module`) ; l'espacement se mesure (`_lexiqueMotsPageAligner` impose 10 px minimum).

## 9.131 Deux modules, un ancien nom : ne jamais fusionner sur le seul titre (2026-11-08)
- **Symptôme** : dans le plan des vidéos, « Découvrir mes compétences » (Boîte à outils) a été supposé identique à la 3e porte de « Créer un nouveau CV » (« À partir de mon récit »), avec une seule vidéo « montrée aux deux endroits ».
- **Cause** : le nom a été porté d'abord par l'ancien module (récit dicté, CV créé), renommé et déplacé le 25/10 ; le même titre a ensuite servi à un nouveau module (`modules/mes-competences/`, fiche modifiable des compétences, appui pour CV, lettre, entretien). Une mémoire ancienne et un titre identique ont suffi à les confondre.
- **Règle** : avant de rapprocher deux modules, ouvrir le code de chacun (`modules/`) et lire ce que chacun produit réellement. Un doute sur une identité de module se confirme à Denis avant de planifier.

## 9.120 Un inventaire ne vend pas une protection ou un gain qu'il n'a pas mesuré (consignes des assistants, 2026-11-08)
- **Symptôme** : l'inventaire « alléger les consignes » annonçait de la protection pour des sections déplacées ou envoyées en deuxième message, des « questions d'entretien » fournies par le ROME, et des gains en Ko estimés au jugé, alors que les fichiers de consignes sont publics de toute façon et que le ROME ne contient pas de questions d'entretien.
- **Cause** : le flux d'envoi avait été vérifié, mais pas ce que le dépôt publie ; le gain avait été estimé sans assembler les vraies consignes ; une idée plausible (questions types) n'avait pas été recoupée avec le contenu des fichiers officiels.
- **Règle** : avant d'annoncer une protection, vérifier ce qui est réellement lisible de l'extérieur (dépôt, site publié) ; avant d'annoncer un gain, le mesurer sur la consigne réellement assemblée ; avant d'attribuer un contenu à une source officielle, ouvrir la source. Ce qui est estimé ou supposé est écrit comme tel, jamais en tête du tableau de verdicts.

## 9.132 Un écran qui montre un état calculé doit se recalculer quand on revient dessus (outil de veille, 2026-11-08)
- **Symptôme** : Denis corrige une adresse dans une fiche (faute de frappe `periguex`), revient au test des adresses du mois : la ligne reste « à corriger », alors que le serveur la voit bien « corrigée ».
- **Cause** : l'état n'était relu qu'à l'ouverture du panneau et pendant un test en cours ; rien ne le relisait au retour sur la fenêtre ni après un enregistrement de fiche.
- **Règle** : tout écran qui affiche un état dérivé d'un fichier modifiable ailleurs dans la même page se relit au retour (fenêtre retrouvée) et après chaque enregistrement concerné, et signale ce qui vient de changer d'état (notification), pour que la personne sache où elle s'est arrêtée.

## 9.133 Un enregistrement qui dure une minute doit bloquer l'écran et se faire en une fois (outil de veille, 2026-11-08)
- **Symptôme** : Denis masque le lien d'une fiche, puis d'une deuxième pendant que la première s'enregistre : « Un enregistrement précédent a été interrompu : le fichier journal_modifications.txt contient des changements pas rangés ». Plus rien ne s'enregistre, même après « Terminer ».
- **Cause** : (1) un enregistrement prend environ une minute (génération + tests) et l'écran restait cliquable sans rien montrer : un second clic lançait une seconde publication qui trouvait les fichiers de la première non rangés ; (2) le journal des modifications, écrit par chaque publication, ne figurait pas dans la liste des fichiers que « Terminer » range : il restait modifié et bloquait toute la suite.
- **Règle** : tout geste qui lance une publication bloque tous les boutons de l'écran et affiche « enregistrement en cours » jusqu'à la fin ; les gestes répétables (masquer plusieurs liens) se marquent d'abord, puis s'enregistrent d'un seul coup avec un bouton bien visible. Tout fichier qu'une publication écrit doit figurer dans `cheminsSuivis` (outils/veilleDepot.js).
- **Récidive par Claude le 2026-11-28 (pages de recrutement)** : un script de Claude a modifié `employeurs.txt` et `offres.txt` sans commit immédiat ; à l'ouverture, l'outil de veille a affiché « Un enregistrement précédent a été interrompu » avec « Terminer » et « Annuler et remettre comme avant ». Un clic de Denis sur « Annuler » aurait effacé le travail. Règle : toute modification des registres publiés (`modules/mon-territoire/contenu/*.txt`) par un script est commitée AVANT d'ouvrir l'outil de veille ou de rendre la main à Denis ; ne jamais cliquer ces deux boutons soi-même.
- **Nouvelle récidive le 2026-12-13** : une longue séance (abandons, sources, filtres) a laissé `liens-verifies.txt`, `base_fiches.js`, le Lexique et les index modifiés pendant des heures ; Denis a ouvert son outil et a eu le bandeau. Règle : enregistrer (tests puis commit) à chaque étape finie, pas seulement à la fin ; prévenir Denis dès qu'un fichier suivi par l'outil reste modifié.

## 9.134 Une démonstration filmée avec un texte raccourci peut promettre ce que le vrai texte ne permet pas (vidéo Perplexity, 2026-11-08)
- **Symptôme** : la vidéo « comment faire sur Perplexity » dit « il s'utilise sans compte » ; or avec une demande de la taille réelle (environ 23 000 caractères) Perplexity bloque et impose de s'inscrire (confirmé le 08/11/2026, comme le test de Denis du 29/09). La démo avait collé une version raccourcie (2 200 caractères), qui passe.
- **Cause** : pour gagner du temps, la demande de la démonstration a été réduite sans vérifier que le site réagit pareil à la taille réelle.
- **Règle** : toute vidéo qui montre un site tiers se tourne avec une demande de la taille réelle, ou ne promet rien (« sans compte ») sur ce qu'elle n'a pas éprouvé à cette taille. Le texte long de ChatGPT a, lui, été éprouvé court seulement : à confirmer à pleine taille avant de s'y fier.

## 9.135 Chercher un doublon dans tous les rayons, pas seulement dans celui qu'on rédige (outil de veille, 2026-11-08)
- **Symptôme** : la veille de la semaine sur l'ASS et l'AAH rend 5 fiches « nouvelles » ; l'une existe déjà telle quelle (reprise d'activité avec l'ASS, rayon budget), une autre est moins précise que la fiche publiée du cumul ASS et AAH, deux autres recoupent en partie la fiche AAH et travail. Rien dans l'outil ne le signalait.
- **Cause** : le message de rédaction ne montrait à l'assistant que les fiches du rayon choisi (ici « handicap ») ; un même sujet peut exister dans un autre rayon. Et le sas ne comparait une nouvelle fiche à rien.
- **Règle** : (1) le message de rédaction liste aussi les fiches des autres rayons dont les mots-clés sont dans le matériau ; (2) toute fiche nouvelle est comparée à TOUTES les fiches publiées (mots-clés rares en commun, sources communes, mots du titre) et le sas affiche « ressemble à… » sans bloquer, c'est la personne qui tranche ; (3) pour Claude, `node scripts/veilleDoublons.js <réponse> <rayon>` est obligatoire avant tout dépôt, puis lecture du texte des fiches signalées : déjà couverte (rien à déposer), mise à jour, ou nouvelle ; jamais dégrader une fiche publiée plus précise ou mieux datée. Code : `outils/veilleRessemblance.js`.

## 9.136 Une comparaison de listes se fait ligne par ligne, et « même thème » n'est pas « même contenu » (outil de veille, 2026-11-08)
- **Symptôme** : dans « À valider », le changement d'une liste (« Ce qui change souvent ») s'affichait en mots rouges et verts mélangés, illisible : Denis ne pouvait pas voir ce qui était retiré ni ce qui arrivait. Et une nouvelle fiche sur « qui peut recevoir l'AAH » était signalée « très probable doublon » d'une fiche sur l'AAH et le travail.
- **Cause** : (1) la différence se faisait mot à mot sur un texte de plusieurs lignes : les lignes déplacées se mélangent ; (2) la ressemblance ne compare que les mots-clés, les sources et le titre : deux fiches du même thème ont les mêmes mots-clés sans se répéter.
- **Règle** : une liste s'affiche ligne par ligne (retirée en rouge, ajoutée en vert, inchangée sans couleur) ; le texte seul se compare mot à mot. Un signalement de doublon doit aussi s'appuyer sur le texte (phrases et nombres en commun), sinon il crie au doublon à chaque fiche voisine. Mesure du 08/11/2026 : un vrai doublon partage 17 % de phrases de 4 mots, des fiches voisines moins de 3 %.

## 9.137 Un texte copié depuis l'affichage d'un assistant peut contenir des signes « protégés » (outil de veille, 2026-11-08)
- **Symptôme** : la veille de la semaine collée dans l'outil était jugée « inutilisable : le bloc [VEILLE-HEBDO] attendu est absent », alors que la réponse de ChatGPT contenait bien le bloc.
- **Cause** : copiée depuis l'affichage de ChatGPT, la réponse arrivait avec les crochets précédés d'une barre oblique inversée (`\[VEILLE-HEBDO\]`). L'outil cherchait `[VEILLE-HEBDO]` à l'identique.
- **Règle** : tout texte collé dans l'outil est nettoyé de ces barres (fonction `deMd`, au collage par bouton, au collage Ctrl+V dans une zone de texte, et à l'analyse d'une réponse déjà enregistrée). Tout nouveau lecteur de réponse d'assistant passe par `normaliserTexte` ou `deMd`.

## 9.138 Un message de veille qui donne des noms de sites sans adresse pousse l'assistant à deviner (outil de veille, 2026-11-08)
- **Symptôme** : sur 8 sites à ouvrir, ChatGPT en a déclaré 6 « non essayé » et a inventé des adresses fausses pour trois (France Travail, Caf, Agefiph) ; Denis a cru à un blocage anti-robot.
- **Cause** : le message de la veille de la semaine écrivait « les actualités de caf.fr, d'ameli.fr et de l'Agefiph » sans adresse exacte.
- **Règle** : tout site à ouvrir est donné avec son adresse exacte, vérifiée à la main (par une page réellement ouverte), et on demande à l'assistant d'écrire la vraie raison d'un échec (bloqué, page vide, non essayé). Adresses vérifiées le 08/11/2026 : Unédic /actualites, France Travail /accueil/actualites.html, Caf /allocataires/actualites, Ameli /assure/actualites, Agefiph page d'accueil, ministère du Travail /actualites-presse-et-outils/actualites-et-breves.

## 9.139 La mémoire « déjà versée » ne retenait que le nom du fichier : de nouvelles fiches du même nom restaient invisibles (outil de veille, 2026-11-08)
- **Symptôme** : Claude annonce « deux fiches dans le sas », mais Denis ne voit ni pastille orange sur « Travailler avec Claude », ni bouton « Verser », et le sas des fiches est vide.
- **Cause** : la veille du matin avait été versée sous le nom `fiches-hebdo`. Le soir, Claude a déposé un nouveau fichier du même nom ; l'outil le croyait déjà versé (mémoire par nom, valable toute la journée). En réalité les deux fiches n'étaient que « déposées », jamais « dans le sas ».
- **Règle** : une mémoire « déjà fait » se garde avec l'empreinte du contenu, jamais avec le nom seul (`signatureProp`). Et Claude dit « déposées, à verser par vous » tant que le sas n'a pas reçu les fiches, jamais « dans le sas ».

## 9.140 Une source nouvelle d'une fiche doit aussi figurer dans la liste de son rayon, sinon le garde des 90 % refuse la publication (outil de veille, 2026-11-08)
- **Symptôme** : en publiant la fiche « Le chômage après 55 ans », l'outil annonce « Rien n'a été enregistré » : le test `veilleChoix` mesure 322/360 sources dans la liste du rayon (89,4 %, seuil 90 %).
- **Cause** : la liste d'un rayon vient de `<rayon>.collecte.md` ; les fiches publiées au fil des mois avaient ajouté 35 sources absentes de ces listes (déjà 90,2 %, à la limite), et les trois sources de la nouvelle fiche ont fait passer sous le seuil.
- **Règle** : quand une fiche reçoit une source nouvelle, l'ajouter aussi à la liste `sources:` du `.collecte.md` de son rayon, dans le même passage. Les 35 sources manquantes ont été ajoutées le 08/11/2026 (100 %).

## 9.141 Un réglage posé sur `html` (rem) agrandit aussi les boutons fixes : les compenser (taille du texte, 2026-11-08)
- **Symptôme** : en entrant dans « Nouveautés » ou un module, les icônes du haut, « Introduction » et le Carnet grossissent avec le texte.
- **Cause** : leurs tailles de police sont en `rem` ; le palier d'écran (consigne 144) change la taille de `html` sur toutes les pages sauf l'accueil et les présentations.
- **Règle** : tout bouton fixe de l'interface (hors contenu) multiplie ses `rem` par `var(--echelle-fixe)` (fin de `css/style.css`). Un nouveau bouton fixe s'ajoute à ce bloc et au test `tests/boutonsFixesTaille.test.js`.

## 9.142 Le balayage passé en fichiers mensuels, mais l application ne lisait que les fins de trimestre : « Ce qui a changé récemment » restait figé sur septembre (2026-11-09)
- **Symptôme** : dans « Comprendre le cadre », le bloc affichait « Juin à septembre 2026, publié en septembre 2026 » alors que les fichiers `balayage/2026-10.md` et `2026-11.md` existaient et étaient déposés par la veille.
- **Cause** : le chargement ne tentait que les mois de fin de trimestre (03, 06, 09, 12). Quand le rythme de la veille est passé de trimestriel à mensuel, personne n a regardé le code qui lit les fichiers.
- **Règle** : quand on change le rythme ou le nom de fichiers de contenu, grep le code qui les lit et vérifier à l écran que le dernier fichier s affiche. Le chargement essaie maintenant chaque mois sur 24 mois (`_comprendreLeCadreMoisRecents`).

## 9.143 Une taille de texte validée à une seule largeur d'écran, sans mesurer la longueur des lignes (consigne 187, 2026-11-09)
- **Symptôme** : le 07/11/2026 la taille du texte des modules (jusqu'à 20,8 px) est validée à 1920 px ; le 09/11, sur un écran de 27 pouces, Denis la trouve « beaucoup trop grande » et la lecture désagréable.
- **Cause** : on avait mesuré la taille en pixels à 1920 px seulement, jamais la longueur des lignes. Le texte s'étirait sur toute la largeur : 166 caractères par ligne à 1920 px, 228 à 2560 px (le confort se situe entre 45 et 80). Et 20,8 px dépassait les standards (16 à 19 px).
- **Règle** : pour toute décision de taille de texte, mesurer la taille ET le nombre de caractères par ligne à 1366, 1536, 1920 et 2560 px, plus tablette et téléphone, avant de présenter. Appliquer les standards (16 px de base, 18 px au plus, lignes de 45 à 80 caractères) et ne pas demander à Denis de les régler lui-même : il l'a déjà fait une fois et s'est trompé, c'est à Claude de proposer la valeur standard.

## 9.144 Des propositions déjà traitées versées une seconde fois dans le sas, et un lecteur qui mangeait le guillemet fermant (2026-11-09)

- **Symptôme** : le bouton « Travailler avec Claude » affichait 13 alors que tout était déjà écrit (5 fiches dans les fiches, 8 changements dans le balayage) ; Denis a versé les 13 dans le sas : doublons, et le message « Cette proposition ne change rien à la fiche actuelle ». En vérifiant, deux fiches publiées avaient perdu un guillemet fermant (« Mon soutien psy », « talent carte bleue européenne », « travailleur temporaire »).
- **Cause** : (1) le compteur ne sait que « versée ou non dans ce navigateur », jamais « déjà pris en compte autrement » ; (2) rien n'empêchait le sas de recevoir une proposition identique à ce qui est publié ; (3) `retirerGuillemets` (veilleFichesSas.js) retirait `«` au début et `»` à la fin de toute valeur, même quand la valeur ne commençait pas par un guillemet : un titre ou un élément de liste finissant par un mot entre guillemets perdait son `»`.
- **Règle** : un doublon se bloque à l'ENTRÉE du sas (gardes `dejaPriseEnCompte` pour les fiches, `identiquePublie` pour les changements), jamais seulement à l'affichage ; le compteur de la page ne compte que ce qui apporte quelque chose ; on retire des guillemets seulement s'ils ENTOURENT toute la valeur. Test : tests/veilleSasJamaisDeDoublon.test.js. Toute nouvelle voie d'entrée dans un sas doit passer par la même garde.

## 9.145 Un bouton en double, un « Continuer » grisé expliqué seulement au survol, et une bande bleue réduite par une règle de largeur (2026-11-10)
- **Symptôme** : à l'étape « Collez la réponse » du récit, « Voir mes propositions » (dans la fenêtre) et « Continuer » (barre du bas) coexistaient ; le complément proposé n'était pas capté ni annoncé ; sur la page des compétences la raison du « Continuer » grisé n'était que dans une infobulle ; la bande « Étape 2 sur 2 » ne couvrait que la moitié de la ligne.
- **Cause** : (1) le composant commun « Collez la réponse » garde un bouton de suite dans la fenêtre quand la réponse est déjà importée, alors que le module a son propre « Continuer » ; (2) la phrase d'invitation de l'assistant se trouve après le bloc de code, perdue si la personne copie seulement le bloc ; (3) le titre de bande était un paragraphe, soumis à la règle « 34 em » des lignes de texte (consigne 187).
- **Règle** : un écran n'a qu'un seul bouton de suite ; toute raison de blocage s'écrit dans la page ; ce qui est détecté dans le texte d'un assistant l'est aussi par le contenu ; un bandeau ou une bande de couleur ne s'écrit pas avec un simple paragraphe sans lever la limite de largeur ; les essais de parcours ne cherchent pas un champ par son numéro mais par le texte de sa question.

## 9.146 « Corrigé » annoncé à partir d'essais qui simulent la réponse de l'assistant (2026-11-10)
- Symptôme : j'ai présenté le parcours du récit comme corrigé (et le complément de CV comme détecté) ; dans l'application de Denis, avec une vraie réponse de l'assistant, le complément n'apparaissait pas, et tous les « Continuer » des étapes précédentes étaient restés dans la page.
- Causes : (1) mes essais fabriquent eux-mêmes la réponse de l'assistant (phrase et structure choisies par moi) : ils prouvent que le code marche pour MON texte, pas pour celui de la vraie conversation ; (2) j'avais vérifié les écrans modifiés, pas l'ensemble des écrans du parcours : le « Continuer » dans la page datait de bien avant, jamais balayé ; (3) j'ai affirmé « conforme » sans dire ce que mes essais ne couvrent pas.
- Règle : avant de dire « corrigé », (a) balayer TOUS les écrans du parcours de bout en bout (barre du bas, boutons, messages), pas seulement ceux que je viens de toucher ; (b) pour tout ce qui dépend du texte de l'assistant, demander à Denis la vraie réponse collée et la rejouer ; (c) dire explicitement ce que les essais ne couvrent pas ; (d) ne jamais écrire « intégralement corrigé » sans l'essai de Denis. Une consigne donnée est notée AVANT d'être traitée et marquée traitée avec son commit (consigne 207).

## 9.147 Une phrase de classement (« le plus haut », « le plus bas ») se re-vérifie à chaque changement de trimestre (2026-11-10)
- Symptôme : en passant les départements de la Nouvelle-Aquitaine du 1er au 2e trimestre 2026, « Lot-et-Garonne a le taux le plus haut de la région » est devenu faux (la Charente est à 8,4 % contre 8,3 %) et « Deux-Sèvres a le taux le plus bas » aussi (égalité à 6,3 % avec la Corrèze). Le fichier ne suivait que 4 départements sur 12 : le classement n'était vérifiable qu'avec la liste complète.
- Cause : les chiffres sont mis à jour par l'outil de veille, mais le texte est « structurel » et n'est relu que si l'écart change nettement ; or un classement peut basculer pour un dixième de point.
- Réponse apportée le 10/11/2026 (demande de Denis : le site s'adapte, quel que soit le temps de recherche) : les blocs « écarts » désignent eux-mêmes les extrêmes à partir de tous les taux (brique B.64), les textes n'ont plus de classement, un test échoue si un extrême n'a pas de texte.
- Règle : à chaque mise à jour de taux, relever la liste COMPLÈTE du niveau (12 départements, 13 régions) et re-vérifier chaque mot « plus haut », « plus bas », « extrêmes », « entre les deux » ; écrire « l'un des plus hauts » quand l'égalité ou l'écart d'un dixième est possible. La consigne de veille de `outils/veille.html` (indicateurs 8 et 9) ne demande que les 4 et 3 territoires suivis : à compléter par les extrêmes du niveau si Denis choisit de la garder.

## 9.148 Quatre essais restés rouges « avec et sans mes changements » : trois causes de test, pas de l'application (2026-11-11, consigne 247)
- Symptôme : un essai de « Qui fait quoi » (ouverture) et trois essais de l'historique des « Employeurs » (flèches Précédent et Suivant) échouaient à chaque lancement, constatés « déjà en échec avant mes changements » puis laissés de côté pendant plusieurs chantiers.
- Causes (toutes dans les essais ou dans leur lanceur, jamais dans l'application) : (1) l'essai d'ouverture exigeait `localhost` alors que le module est ouvert au public depuis le 05/11/2026 et que le lanceur sans serveur sert la page sous `app.local` ; (2) le lanceur `lancerEssais.js` ne faisait aucun vrai clic avant les essais, or sans lui Chrome ignore l'historique créé par script (leçon 9.45) ; (3) la liste d'un secteur de « Qui fait quoi » demande d'abord une commune ou « toute la liste », et l'essai cliquait directement sur la première fiche.
- Règle : un essai rouge « déjà rouge avant moi » n'est pas une excuse, c'est une dette à solder tout de suite ou à noter dans le registre avec sa cause. Quand un module change de comportement (ouverture au public, liste par communes), chercher par grep les essais qui en dépendent. Le lanceur d'essais doit faire un vrai clic avant de rejouer les parcours d'historique.

## 9.149 Protocole de test des parcours : « Retour » qui traverse des étapes invisibles, retour qui saute une page, raison de blocage inexacte (2026-11-11, consigne 249)
- Symptôme : en jouant chaque voie de bout en bout avec des réponses simulées, trois défauts sont apparus que les essais d'ouverture ne voyaient pas : (1) « Retour » de la voie 2 de Créer traversait des étapes fusionnées jamais affichées (appuis sans effet visible) ; (2) le « Retour » des anciennes pages d'introduction de Reprendre (voie 2) sautait la page commune « Reprendre mon CV » ; (3) la raison affichée sous « Continuer » grisé ne disait pas ce qui manquait vraiment ; en plus, l'écran « Le complément de votre CV » n'avait pas de barre d'étapes, et une réponse complète collée après une réponse coupée échouait.
- Causes : `numero - 1` dans `agirRetourDecouverte` alors que les étapes 2, 3 et 7 sont fusionnées ; `carteRetour` sans `routeRetour` dans la configuration d'introduction ; message de blocage écrit en dur au lieu d'être calculé avec les mêmes conditions que l'activation du bouton ; page construite à la main sans appeler le registre des barres du haut.
- Règle : quand on fusionne ou retire une étape, chercher par grep tout `numero - 1` / `etape - 1` qui la traverse. Un message de blocage se calcule avec les MÊMES variables que l'état du bouton, jamais en dur. Toute page de la famille « Vos documents » appelle `barreHautVosDocuments`. Le protocole `scripts/parcours/protocole/` (chaîne de « Retour » jusqu'à la page commune, reprise après Accueil) se rejoue après chaque refonte d'un parcours.
- Complément (11/11/2026, remarque de Denis) : un scénario de test qui ne répond pas à TOUTES les questions d'une page peut fabriquer un défaut (ici l'écran « Votre objectif » « redemandé » n'apparaissait que parce que le scénario laissait sans réponse « entreprise précise ou non »). Avant de déclarer un doublon, rejouer avec la page entièrement remplie, et comparer avec le parcours réel de Denis avant de corriger.

## 9.150 Généraliser un constat sans l'avoir vérifié partout, et juger un test sur un état forgé (2026-11-11)
- **Symptôme** : j'ai écrit que « Votre profil » était le seul écran renvoyant vers « Votre objectif ». C'était vrai pour le message « entreprise non indiquée » seulement ; d'autres renvois existent (fenêtre « Aucun métier ciblé », textes d'invitation, échec d'import). Par ailleurs, ma vérification dans le navigateur de test montrait l'ancienne barre du haut.
- **Cause** : constat limité à ce que j'avais lu, énoncé comme une règle générale ; et état du dossier forgé à la main (`modeCreation` vide après un banc de tests), donc `afficherProgression` retombe sur l'ancienne barre.
- **Règle** : avant d'écrire « seul endroit » ou « plus aucun », grep sur tout le dépôt, puis le dire avec son périmètre. Un contrôle dans le navigateur de test sur état forgé ne vaut que pour la logique testée, jamais pour le cadre de la page : la référence reste le scénario qui suit le vrai parcours (ou forger `modeCreation` avant de regarder).

## 9.151 Un bouton ajouté dans une barre à grille sans retirer la case vide, et deux fabrications d'un même encart (2026-11-12, consignes 257 et 258)
- **Symptôme** : sur le module ATS en reprise, « Reprendre → » tombait sur une seconde ligne, mal placé. Denis l'a vu sur capture ; mes essais de la veille (consigne 254) annonçaient « Reprendre » correct, sans jamais regarder où.
- **Cause** : `barreBasEnReprise()` ajoutait le bouton avec `appendChild` sans retirer le `<span>` vide que `barreNavigation()` met à la 3e place quand il n'y a pas de bouton à droite : 4 enfants dans une grille de 3 colonnes. Les deux autres fonctions qui posent un bouton à droite savaient déjà retirer ce `<span>` (corrigé le 30/09), la copie de la règle n'avait pas suivi.
- **Règle** : tout bouton ajouté dans la barre du bas passe par `_barreRetirerPlacesVides()` (source unique). Un test de parcours ne vérifie pas seulement le LIBELLÉ d'un bouton mais sa PLACE : tous les boutons de la barre du bas sur une seule ligne, à droite pour le bouton principal, Accueil au centre (contrôle ajouté sur chaque écran du protocole). Quand une même idée (la reprise) existe déjà sous deux formes (`_introBlocReprise` et `htmlEncartRepriseModule`), le dire à Denis AVANT d'en ajouter une troisième ou d'étendre l'une des deux.
- **Complément (12/11/2026)** : j'ai présenté à Denis « Retour comme les autres » comme un simple changement, alors que c'était l'inverse de sa propre règle du 30/09. Avant de proposer de défaire une décision, relire sa trace dans le chantier et la citer.

## 9.152 « Recommencer » du module ATS et d'un écran de Comparer : fenêtre de confirmation appelée avec les arguments dans le désordre (2026-11-12)
- **Symptôme** : trouvé en testant « Recommencer » pas à pas (protocole des parcours) : le bouton de confirmation n'existait pas sous le bon texte et ne faisait rien ; le module ATS ne pouvait donc pas être recommencé depuis son encart.
- **Cause** : `confirmerAction(titre, texte, libelleConfirmer, classeConfirmer, onConfirmer)` appelée avec la FONCTION en 3e argument (et des options inventées en 4e), deux fois (`modules/ats/index.js`, `modules/comparer-pistes/index.js`). Aucun essai ne cliquait jusqu'au bout de la confirmation.
- **Règle** : un essai de parcours clique TOUJOURS jusqu'au bout d'une confirmation (« Annuler » ne détruit rien, « Confirmer » fait l'action). Test fixe `tests/confirmerActionArguments.test.js` : le 3e argument de `confirmerAction` est un texte.

## 9.153 Rendre obligatoire un champ qui peut légitimement rester vide, et garder une question qui ne mène à rien (2026-11-12)
- **Symptôme** : dans « Créer un nouveau CV », « Continuer » restait grisé tant qu'aucune langue n'était indiquée (et le permis) ; la personne qui ne parle pas d'autre langue était bloquée. Et la 4e question de « Votre parcours » (« Ce qui compte pour vous aujourd'hui ») laissait croire que ses choix serviraient, alors qu'une personne qui cherche du travail n'est pas en position de les imposer.
- **Cause** : la consigne 255 (« partie Vous remplie ») a été codée en exigeant les trois sous-parties sans se demander lesquelles peuvent être vides pour de bon ; la question « valeurs » avait été conservée à la fusion de « Votre parcours » sans vérifier si son résultat était réel (audit du 12/11/2026 : elle ajoutait même des savoir-être au CV, par exemple « Gestion du temps » pour « Avoir du temps libre »).
- **Règle** : (1) un blocage de « Continuer » ne porte que sur ce que le document ne peut pas se passer de dire (identité, au moins une expérience) ; langue, permis, loisirs, etc. ne bloquent jamais ; (2) avant de garder ou de créer une question, dire ce que sa réponse change réellement pour la personne ; une question sans effet visible est retirée, et une préférence ne devient jamais une compétence du CV ; (3) un plafond de choix est écrit à l'écran, et un clic refusé dit pourquoi. Voir consigne 261.

## 9.154 Fichier partagé entre deux sessions : le commit de l'une embarque les modifications de l'autre (2026-11-12, consigne 258)
- **Symptôme** : le code de « Analyser ma candidature » (js/app.js, data/metiers.js) s'est retrouvé dans le commit d'une autre session (consigne 261), sans mon message ni mon journal.
- **Cause** : deux sessions éditent les mêmes fichiers dans le même dossier ; la seconde a commité les fichiers entiers.
- **Règle** : avant de préparer un commit sur un fichier partagé, relire `git status` et `git log -3` (le travail a peut-être déjà été embarqué) ; dans ce cas, ne commiter que le reste (essai, documents) et le dire dans le message. Ne jamais réinitialiser ni mettre de côté l'arbre de travail partagé.
- **Récidive (24/12/2026)** : en notant la consigne 1070, le commit `f7f849bb` a emporté une ligne du registre modifiée au même moment par une autre session. Cause : `git status` propre en début de séance, fichier non relu avant `git add`. **Règle** : lire `git diff` de chaque fichier partagé juste avant de le préparer, même si le dépôt était propre au départ.

## 9.155 Contenu nouveau codé dans la fenêtre existante alors que Denis veut l’information sur la page (2026-11-13, consigne 271)

- **Symptôme** : la fiche complète d’un métier a été ajoutée à la fenêtre `ouvrirDescriptifMetier`, sans que la maquette dise où elle s’affichait. Denis découvre à l’essai qu’il voulait la page, pas une fenêtre, et que le titre de la fenêtre est un lien souligné.
- **Cause** : la maquette montrait le contenu, pas le contenant ; la règle « pas de fenêtre sauf demande » et la règle « bouton, pas texte cliquable » n’ont pas été relues avant de choisir où poser le bloc, et j’ai pris l’emplacement existant par commodité.
- **Règle** : avant de coder tout contenu nouveau, dire dans la maquette **où il s’affiche (page ou fenêtre)** et relire les règles « pas de fenêtre » et « bouton, jamais texte cliquable » ; en cas de doute, le demander. Un emplacement existant n’est jamais choisi par défaut.

- **Outils en ligne de commande : jamais de texte de documentation dans une commande entre guillemets (13/11/2026)** : des noms de fichiers entre accents graves ont été pris par le shell pour des commandes à exécuter (messages d erreur, commande bloquée), et des barres obliques inverses ont disparu des expressions régulières. Règle : écrire le texte ou le code dans un fichier avec l outil Write puis l exécuter ; jamais de nom de fichier entre accents graves ni d expression régulière dans une commande entre guillemets.

## 9.156 Un test de classement qui donne à la personne les listes de la fiche testée prouve peu ; des choix proposés qui n'existent plus ne servent à rien (2026-11-13, consigne 280)

- **Symptôme** : le test « une personne qui coche comme la fiche à la main retrouve-t-elle sa fiche » donnait 99 % pour la fiche à la main et 18 % pour celle du ROME, puis l'inverse pour une personne qui coche comme le ROME : chaque source gagne sur ses propres listes. En plus, 19 % des choix « avec qui, avec quoi » des fiches à la main (seul, en extérieur, en déplacement, bureau, magasin) n'existent plus dans la liste proposée.
- **Cause** : la personne simulée était fabriquée à partir de la source testée (test circulaire) ; et le vocabulaire des choix a changé sans que les anciennes fiches soient contrôlées.
- **Règle** : (1) tester avec une personne « neutre » (une part des choix des deux sources réunies) et donner les deux chiffres ; (2) contrôler que chaque identifiant de choix d'une fiche existe dans la liste proposée (test à ajouter) ; (3) ne jamais conclure qu'une source est meilleure qu'une autre d'après un test fabriqué avec l'une des deux.

## 9.157 Commit fait sans lire le nombre d’échecs du test (2026-11-13, consigne 280)

- **Symptôme** : un commit (cc470c49) contenait un test en échec (fiche dont les actions déduites du ROME étaient vides, d’où « pas de seconde signature »), corrigé par le commit suivant.
- **Cause** : le test avait été lancé sur un extrait de sortie (`tail`) sans lire la ligne `ℹ fail`.
- **Règle** : avant tout commit, lire explicitement `ℹ fail 0` (filtrer la sortie avec `grep "^ℹ (tests|pass|fail)"`, jamais seulement la fin). Quand le test complet dépasse 2 minutes, le lancer en arrière-plan et lire son résultat avant de commiter, ou lancer au minimum le fichier de test du chantier.

## 9.158 Optimiser une mesure intermédiaire sans revérifier la finalité du module (2026-11-14, consigne 283)

- **Symptôme** : une maquette complète de « choix par expérience » a été faite pour améliorer la pertinence des métiers proposés, alors que la finalité du module de création de CV est le CV lui-même (missions et compétences fidèles). Denis a dû le rappeler en regardant la maquette.
- **Cause** : la suite du chantier « propositions de métiers » a été poursuivie sans se demander à quoi servent ces propositions dans CE module ; les fiches du ROME (missions, compétences, RIASEC) existaient mais n'étaient pas rapprochées de l'objectif du CV.
- **Règle** : avant une maquette, écrire en une phrase la finalité du module pour la personne et vérifier que chaque écran proposé la sert ; si un indicateur (ici la précision des métiers) devient l'objectif de la séance, le dire et demander si c'est bien la finalité.


## 9.159 Phrases converties par programme : un test vert ne prouvait rien (2026-11-14, consigne 285)

- **Symptôme** : le test des phrases du CV passait, mais un contrôle des mots absents du texte d'origine du ROME a trouvé « Convaincrer » (12 fois), « Reproduirer » (14), « Extrairer », « Inscrirer »…, « oeuvre » (241), « et peut former des apprentis » au milieu d'une phrase à l'infinitif, des parenthèses tronquées. La règle « il ou elle » des activités ne s'appliquait jamais : elle contenait un caractère « retour arrière » à la place de `\b`.
- **Cause** : (1) le convertisseur ajoutait un « r » à tout mot en « -e » qu'il ne connaissait pas comme infinitif, or les verbes en « -re » du ROME (inscrire, convaincre) n'étaient pas dans son vocabulaire ; (2) le test laissait passer ses propres exceptions (« verbe ou nom à vérifier » ignoré) ; (3) un `\b` collé dans une commande shell devient un caractère invisible, la règle est muette sans erreur ; (4) le vocabulaire du convertisseur dépendait de l'état des activités (originales ou déjà remises en forme), donc la génération et le test ne voyaient pas la même chose.
- **Règle** : pour toute conversion automatique de texte, mesurer **les mots produits qui n'existent pas dans le texte d'origine** (liste courte à lire des yeux) avant de croire un test ; un test qui ignore une catégorie d'alertes doit nommer les exceptions une par une ; vérifier chaque règle de détection sur un cas qui doit être refusé (`/\x08/` dans le fichier = règle cassée) ; écrire le code avec l'outil d'écriture, pas par une commande shell ; le vocabulaire d'un convertisseur ne doit pas dépendre de l'état de sa propre sortie.

## 9.160 Maquette dessinée « à côté » de l'application : elle faisait l'effet d'un patch (2026-11-14, consigne 287)
- **Symptôme** : la maquette de l'étape « Vos missions et compétences » avait sa propre feuille de style (gris, bandeau d'étapes maison, boutons différents). Denis : elle doit avoir la même charte, la même continuité, sans qu'on voie qu'elle est venue après.
- **Cause** : la maquette a été écrite avec ses propres couleurs et formes au lieu de s'appuyer sur `css/style.css` et sur les composants réels de la page voisine (« Votre parcours » : `.vp-question`, `.vp-fam`, `.vp-carte`, barre d'étapes `barreEtapesModule`, barre du bas `.barre-navigation-fixe`).
- **Règle** : toute maquette de page de l'application se construit **sur les vrais fichiers de style** (liens vers `../css/style.css`, bootstrap) et reprend le balisage réel d'une page voisine, ouverte par le serveur de développement (`http://localhost:8123/docs/...`). Lire d'abord la page réelle dans le navigateur, relever ses classes, puis dessiner. Tout ajout de style est listé à part et nommé (ici : `.vp-carte.vp-longue` et `.vp-carte.mixte`).

## 9.161 Texte qui sort de sa carte : Bootstrap interdit le retour à la ligne des pastilles, et un contrôle visuel ne suffit pas (2026-11-14)
- **Symptôme** : sur « Employeurs près de chez moi », le compte « 17 enseignes ou employeurs » dépassait du cadre de sa carte (et les cartes, plafonnées à 220 px, laissaient du vide sur les côtés). Même défaut trouvé ensuite ailleurs : pastille d'état « Nécessaire pour adapter le vocabulaire » sortant de l'en-tête des blocs (Reformuler, Mettre à jour, Lettre et entretien) sur téléphone, bouton « Commencer → » écrasé dans la barre du bas avec les caractères « très grands », montants de « Comprendre les chiffres » collés au bord de leur carte. Une vidéo (`videos/modules/employeurs.mp4`) montrait le défaut.
- **Cause** : la classe `.badge` de Bootstrap impose `white-space: nowrap` ; dans une carte de largeur fixe, le texte long sort. Personne ne l'avait vu car le test se fait à une seule largeur et un seul réglage de caractères.
- **Règle** : (1) une pastille, un bouton ou un libellé placé dans une carte doit pouvoir passer à la ligne (`white-space: normal`, `max-width: 100%`) ; (2) après toute mise en page de cartes, **balayer toutes les routes** (`Object.keys(routes)`, `naviguerVers`) à trois largeurs (1280, 768, 375) et avec `html[data-taille="tres-grand"]`, avec un contrôle qui mesure le rectangle de chaque morceau de texte (`Range.getBoundingClientRect`) contre sa carte : le contrôle par `scrollWidth` ou par le rectangle de l'élément ne voit pas un texte `nowrap` qui sort ; (3) vérifier que le contrôle voit bien le défaut en le réintroduisant volontairement avant de croire un résultat « 0 débordement » ; (4) une vidéo qui montre l'écran corrigé se refait avec la chaîne `docs/video_presentation/court/fabriquer.js`.

## 9.162 « Validé » voulait dire l'enseigne, pas chaque magasin ; et les pièges de la recherche Sirene (2026-11-14, consigne 303)
- **Symptôme** : à Montpon-Ménestérol, seuls Fnac et Boulanger apparaissaient, alors qu'Intermarché, Lidl, Chaussea et d'autres, « validés », existent sur place.
- **Cause** : la validation portait sur la fiche de l'enseigne (site, page de recrutement), jamais sur la liste de ses magasins ; les adresses n'avaient été saisies qu'au hasard d'un pilote (Bergerac). Le code, lui, n'a aucun plafond.
- **Règle** : (1) dire clairement à Denis que « enseigne validée » ne veut pas dire « magasins présents sur chaque commune », et mesurer la couverture par commune ; (2) recherche Sirene : chercher par nom (`q=` avec `code_commune`), puis par code d'activité, jamais l'un sans l'autre (la liste par activité seule a oublié Lidl) ; (3) correspondance sur MOT ENTIER (« Action » ne doit pas prendre « Zone d'actions et productions artistiques »), exclure « [NON-DIFFUSIBLE] », les établissements fermés et les noms de personnes ; (4) Sirene est incomplet (Fnac, Netto absents) : les saisies manuelles de Denis restent nécessaires ; (5) OpenStreetMap par le serveur public est inutilisable en automatique (erreur 502, usage automatisé refusé).
(6) Une limite de pages sur une liste (ici 40 pages de 25 entreprises) tronque en silence les plus grandes villes : Limoges a 3 472 entreprises de commerce, Bergerac 1 172, Périgueux 1 094. Toujours comparer le nombre total annoncé par l'API au nombre lu, et signaler tout écart. (7) Un numéro de téléphone saisi pour une fiche d'enseigne ne doit pas s'afficher comme celui de tous les magasins ajoutés ensuite : le relier au magasin saisi, ou le retirer.
(8) Des données produites par un script (magasins-generes.txt) et fusionnées au chargement contournent le sas : Denis ne les a jamais validées (consigne 310, constat du 14/11/2026). Toute donnée affichée au public doit avoir un chemin de validation visible dans le sas ; sinon le dire explicitement à Denis dès la livraison, jamais le laisser le découvrir. (9) Les sites de grandes enseignes ou annuaires (Intermarché, au-magasin.fr) refusent souvent l'accès automatique (403, robots.txt) : ne pas insister, utiliser les pages officielles accessibles (E.Leclerc donne téléphone et adresse en données structurées) ; les annuaires donnent des numéros contradictoires : ne noter qu'un numéro de la page officielle du même magasin.


## 9.163 Compétences d'un métier par code ROME : la source est baseMetiers, pas METIERS_ROME seul (2026-11-14, consigne 302)
- **Symptôme** : au premier essai de la brique de l'étape missions et compétences, les fiches Assistant de vie (K1302), Aide-soignante (J1501), Employé libre-service et Serveur sortaient sans aucune compétence courte ; le plan disait pourtant « 1 790 fiches ».
- **Cause** : 133 des 1 923 fiches du ROME ne sont pas dans `METIERS_ROME` ; leurs compétences sont dans les fiches écrites à la main de `baseMetiers` (data/metiers.js), que `ficheParCodeRome` lit en premier.
- **Règle** : pour lire savoir-faire, savoir-être et savoirs d'un code ROME, passer par `baseMetiers` avec la règle de `ficheParCodeRome` (première fiche trouvée pour le code), jamais par `METIERS_ROME` seul ; tester sur des codes de fiches écrites à la main, pas seulement générées. Les statistiques par compétence ne comptent un code qu'une fois.

## 9.164 Réécrire un fichier de corrections à la main sans comparer avec l'ancien : des phrases déjà relues ont disparu (2026-11-14, consigne 314)
- **Symptôme** : en raccourcissant 120 phrases du lot 8 dans `phrasesCorrigees.json`, cinq corrections déjà faites avec Denis et coupées en plusieurs phrases (Chargé de production de spectacles, livraison de véhicule, conducteur d'engins...) sont redevenues une seule phrase, et leurs phrases coupées se sont perdues. Un test existant l'a signalé ; sans lui, le travail relu aurait été perdu en silence.
- **Cause** : j'ai écrasé la valeur de chaque clé sans regarder si l'ancienne était une liste (phrase coupée à la main) ou une chaîne.
- **Règle** : avant d'écraser une entrée d'un fichier de corrections validé, comparer ancien et nouveau (`git show HEAD:fichier`), garder les parties déjà relues et ne modifier que ce qui est trop long ; refaire cette comparaison après l'écriture, avant de régénérer.

## 9.165 Un texte d'aide qui annonce un nombre d'étapes devient faux dès qu'une étape s'ajoute (2026-11-15, consigne 315)
- **Symptôme** : trois textes « Où vous en êtes » disaient « les six étapes du parcours » alors que le parcours en a cinq sans assistant et sept avec la nouvelle étape ; la nouvelle étape n'avait aucune aide contextuelle.
- **Règle** : un texte d'aide ne cite jamais le nombre d'étapes ni leur liste quand la barre peut changer (interrupteur, parcours sans assistant) ; et toute nouvelle route de parcours reçoit son entrée `AIDE_PAGES` dans le même chantier (grep `AIDE_PAGES` et « étapes » avant de clore).

## 9.167 Affirmer qu’une colonne n’existe pas d’après un texte d’aide, sans ouvrir le code (2026-11-15, consigne 319)
- **Symptôme** : j’ai dit à Denis que le registre des structures n’avait pas de colonne adresse et proposé de « changer le format du registre ». Faux : la colonne adresse (et mail) existait déjà dans `MT_COLONNES_LIEUX`, éditable et affichée côté public. Seules les lignes de la prospection n’en avaient pas.
- **Cause** : je me suis fié à l’en-tête de `lieux.txt` (qui ne décrit que 12 colonnes) et à une phrase de mon propre écran (« le registre ne garde pas d’adresse »), sans lire `logique.js`.
- **Règle** : avant de dire qu’un champ ou une colonne n’existe pas, grep le nom du champ dans le code qui lit et écrit le fichier (`MT_COLONNES_*`, vérificateur), jamais l’en-tête de commentaire ni un texte d’aide ; quand on ajoute une colonne, mettre l’en-tête du fichier à jour dans le même passage.

## 9.166 Écran redessiné avant que l'aperçu ait fini de recalculer : la carte a un clic de retard (2026-11-15, consigne 318)
- **Symptôme** : après « Utiliser cette version » (version plus courte), le CV changeait mais la carte « Expériences » montrait encore l'ancien état (bouton « Utiliser cette version » toujours là) ; un bloc placé dans la grille à deux colonnes de la carte Compétences dépassait aussi de la carte en colonne étroite.
- **Cause** : la liste des missions d'une carte vient du moteur de l'aperçu (`window._mepExperiencesMoteur`, posé par l'iframe), pas du dossier. Mon gestionnaire changeait le dossier puis redessinait à 30 ms, avant que l'aperçu ait recalculé. Les autres gestionnaires appellent d'abord une fonction de l'aperçu (`_mepAppelerIframePdf`), ce qui recalcule tout de suite. Quant au bloc, la grille `.grille-el` déborde déjà en colonne étroite : un bloc qui s'étend sur toute la grille déborde avec elle.
- **Règle** : un clic qui change ce que le moteur met sur le CV (une décision lue par `moteurDecisionCV.js`) appelle `_mepAppelerIframePdf('_pdfRafraichir')` AVANT le redessin de la carte ; un bloc pleine largeur se met sous la grille, jamais dedans.

## 9.168 Maquette aux valeurs pré-remplies : le défaut de la saisie en direct n'apparaît qu'au vrai navigateur (2026-11-15, consignes 341 à 353)
- **Symptôme** : dans le bloc « Vos diplômes », les métiers proposés restaient ceux de la lettre précédente pendant qu'on tapait le nom du diplôme ; la maquette validée ne montrait rien de tel.
- **Cause** : la maquette partait d'un intitulé déjà rempli, donc jamais de moment « je tape et les propositions doivent suivre ». Le défaut n'est apparu qu'en tapant dans l'application réelle. Autre piège du même chantier : du CSS ajouté en toute fin de `css/style.css` casse `introduction.test.js` et `accueilCartes.test.js`, qui lisent le fichier depuis un repère jusqu'à la fin et refusent les couleurs en dur.
- **Règle** : tester chaque bloc à saisie dynamique en TAPANT au clavier dans le navigateur (focus et curseur conservés après le redessin), jamais seulement avec des valeurs pré-remplies ; placer le CSS d'un nouveau bloc avant le repère « Introduction : diaporama oral », pas à la fin du fichier.

## 9.169 Un champ saisi par la personne qui n'est lu par rien : vérifier le chemin jusqu'au CV avant de proposer d'en ajouter un (2026-11-15, consigne 357)
- **Symptôme** : dans « Vos informations », le panneau d'une certification ou d'un loisir proposait des années et des missions que la personne remplissait, mais ni l'assistant ni le CV ne les recevaient jamais (seul le contexte partait). Personne ne s'en était aperçu parce que la saisie, elle, fonctionnait.
- **Cause** : la donnée était rangée à part (`dossier.detailsCatalogue`) pour ne pas toucher aux listes de textes lues à une quinzaine d'endroits, et personne n'avait relié ce rangement à la lecture du profil.
- **Règle** : pour tout champ de saisie, suivre la donnée jusqu'à son usage final (grep du nom du champ dans tout le dépôt : profil de l'assistant, CV, Word) et le dire s'il n'y en a pas ; une zone de saisie sans lecteur est un défaut, pas une fonction. Et quand deux écrans écrivent la même chose (panneau de « Vos informations » et fenêtre de l'aperçu du CV pour les missions d'une certification), une seule source (`dossier.certificationsAvecMissions`), l'autre l'écrit et la lit.

## 9.170 Le second collage remplaçait le premier, et le message pour Claude ne citait pas les textes copiés à la main (2026-11-15, consignes 391 et 392)
- **Symptôme** : sur l'écran « Chaque semaine », impossible de coller ChatGPT ET Perplexity (le deuxième collage remplaçait le premier, sans le dire). Et le message pour Claude indiquait seulement « 6 textes copiés » : les fiches déposées n'en tenaient pas compte.
- **Cause** : l'ancien écran avait une case unique par réponse (« l'un des deux suffit ») alors que l'onglet « Travailler avec Claude » acceptait déjà plusieurs réponses ; deux conceptions côte à côte. Un message qui résume au lieu de nommer ne fait rien lire.
- **Règle** : toute zone de collage d'assistant accepte les deux réponses à la suite, une même fonction de découpage (`repSections`) pour tous les écrans ; et tout message destiné à Claude NOMME chaque fichier à lire, dit quoi en faire et ce qu'il doit rapporter, pas seulement un nombre. Vérifier en ouvrant le message réel dans le navigateur.

## 9.171 Réordonner une liste dont un autre réglage retient des numéros de rang : les choix « changent de ligne » sans qu'on y touche (2026-11-15, consigne 395)
- **Symptôme (évité avant de coder)** : « mettre en premier » les missions qui comptent le plus déplace des lignes ; le choix précis de missions de la personne est une liste de RANGS (`_cvPdfMissionsChoisies`), donc après le réordonnancement, ce sont d'autres phrases qui seraient cochées.
- **Cause** : un réglage qui mémorise une position, pas la phrase elle-même, dépend de l'ordre de la liste.
- **Règle** : avant de réordonner (ou d'insérer, de retirer) dans une liste, chercher tout ce qui retient des numéros de rang sur elle (grep des listes d'indices) et les convertir avec la même permutation, dans les deux sens (`_pdfPermuterMissionsChoisies`, `ordreAvant` gardé sur la proposition pour revenir en arrière). Ne réordonner que dans le moteur du CV, jamais dans le dossier.

## 9.172 Un script de modification lancé deux fois ajoute deux fois les lignes « en fin de fichier » (2026-11-15)
- **Symptôme** : le journal et `BRIQUES_COMMUNES.md` ont reçu chacun leur ligne en double ; en revanche les remplacements ancrés ont échoué à la seconde exécution, ce qui a masqué le problème.
- **Cause** : un script qui mélange des ajouts en fin de fichier (non idempotents) et des remplacements ancrés (idempotents par assertion) a été relancé.
- **Règle** : ne lancer un script de documents qu'une seule fois ; après toute relance ou erreur, compter les occurrences (`grep -c`) de chaque ligne ajoutée avant de commiter. Et dans un script écrit par un outil de saisie de texte, les séquences de retour à la ligne et les accents combinés doivent être vérifiés dans le fichier produit (`node --check` ne voit pas une chaîne coupée en deux lignes : lancer aussi une fonction de test).


## 9.173 Redessiner la page après une validation : la page raccourcit et la personne se retrouve en bas (2026-11-16, consignes 397 et 403)
- **Symptôme** : après « Je valide » une expérience, ou après « Ces réglages me conviennent », la personne arrive tout en bas de la page ou au milieu de la rubrique suivante, loin de ce qu'elle vient de faire.
- **Cause** : la page est redessinée en entier ; la rubrique qu'on vient de remplir se referme et la page devient bien plus courte, donc le navigateur garde une position trop basse (ou la ramène au bas de la page).
- **Règle** : tout écran qui redessine la page après une validation appelle `revenirALaRubrique(sélecteur)` (js/app.js) pour se placer en haut de la rubrique concernée (celle qu'on vient de compléter, ou celle qui s'ouvre). À vérifier à chaque nouvelle rubrique repliable, avec une page longue, au navigateur.

## 9.174 Un repère de barre d'étapes écrit en dur se décale quand on ajoute une étape (2026-11-16, consigne 398)
- **Symptôme** : le document est exporté mais la barre du haut montre « Assistant » comme étape en cours.
- **Cause** : le registre de « Vos documents » donnait un numéro de repère fixe (5) ; l'étape « Vos missions et compétences », ajoutée plus tard dans la barre, l'a décalé d'un cran.
- **Règle** : quand on ajoute une étape à une barre, chercher tous les numéros de repère écrits en dur qui la désignent (grep `indexBarre`) et les faire dépendre de la longueur réelle de la barre.


## 9.175 Un écran dont on a retiré le bouton devient un cul-de-sac s'il reste atteignable (2026-11-16, consigne 407)
- **Symptôme** : à l'étape « Choisir ce qui ira sur votre CV » du récit, plus aucun bouton « Continuer » : la personne est bloquée.
- **Cause** : le 30/09/2026 les propositions de l'assistant se sont appliquées dès l'import et le bouton de cet écran a été retiré (« le geste de continuer est porté par la barre du bas »), mais l'étape du récit gardait `masquerContinuer` sans bouton de remplacement, et l'écran reste atteignable (retour, historique).
- **Règle** : quand on retire un bouton d'un écran, vérifier que l'écran n'est plus atteignable, ou qu'il porte un autre « Continuer » (ici dans la barre du bas). Tout écran atteignable doit toujours offrir une sortie.


## 9.176 « Retour » vers l'écran « Candidater » : il prend une création commencée pour un CV déjà là (2026-11-16, consigne 408)
- **Symptôme** : après la question « qui choisit les missions », « Retour » ramène à « Candidater » qui affiche « Vous avez déjà un CV dans l'application » et envoie aux résultats.
- **Cause** : `cvDisponible()` vaut vrai dès que `dossier.modeCreation === 'nouveau'` ; seul le nouvel écran Candidater sait distinguer une création commencée (`_candCvDansApplication`), l'ancien non.
- **Règle** : un écran de départ du parcours de création ne renvoie pas vers l'ancien écran Candidater ; son « Retour » est explicite (accueil). À tester dans le navigateur : aller puis revenir, pas seulement aller.


## 9.177 Deux voies partagent le même signal de mode : un drapeau « choix » doit dire POUR QUEL parcours (2026-11-16, consigne 408)
- **Symptôme possible** : un « assistant » choisi dans « Reprendre mon CV, voie 1 » éteindrait aussi le panneau de la voie 3 (sans assistant), où la personne choisit forcément.
- **Cause** : le dépôt commun met `_modeCreationVia = 'maj'` pour les voies 1 et 3 ; seul `csaVoieEngagee()` distingue la voie 3.
- **Règle** : un choix de parcours se range avec son parcours (`missionsChoisiesVoie`) et se lit par une fonction unique ; tester le cas des voies voisines, pas seulement celle qu'on code.


## 9.178 Une question posée AVANT une session qui vide le dossier : la réponse doit être écrite APRÈS le vidage (2026-11-16, consigne 408, récit)
- **Risque** : la page blanche du récit (`_creerCvToutEffacer`) et le démarrage de la session (`ouvrirDecouverteCompetences`) remettent à zéro le dossier et l'objectif choisis sur l'écran Candidater ; une réponse donnée avant serait perdue.
- **Règle** : la session ne démarre qu'à la réponse (fonction `suite` conservée), et ce qui doit survivre (objectif de l'écran Candidater) est remis par cette même fonction, après le démarrage. Un nouveau récit remet la réponse à zéro : c'est un nouveau CV.


## 9.179 « Tient sur une page » : mesurer le CV tel qu'il sera affiché, pas avant ses derniers ajustements (2026-11-16, consigne 412)
- **Symptôme** : en « Mixte », le CV dépassait une page alors que les boucles automatiques disaient qu'il tenait ; en « Par compétences », une case (« Indiquer l'expérience entre parenthèses ») ne produisait rien.
- **Cause** : (a) la hauteur était mesurée avant que l'en-tête reprenne sa hauteur finale (ajustement fait après le rendu, jusqu'à 55 px) ; en Mixte, les boucles ne retiraient que des missions d'expériences ; (b) un réglage (la parenthèse) n'était écrit que dans une des deux formes d'affichage (texte), pas dans l'autre (pastilles), qui était pourtant celle de départ.
- **Règle** : toute mesure qui décide « ça tient » se fait sur l'état final (mêmes ajustements que l'affichage) ; un réglage de contenu doit être écrit dans TOUTES les formes que le bloc peut prendre, ou la forme qui ne peut pas le porter ne doit pas être celle de départ. En essai navigateur, comparer la hauteur mesurée dans la boucle et la hauteur affichée à la fin.


## 9.180 Une compétence écrite librement pèse comme un libellé de fiche, jamais comme un élément « ultra rare » (2026-11-16, consigne 410)
- **Symptôme** : pour un cuisinier décrit par ses seules compétences, « Courtier affrètement maritime » (44 %) et « Pêcheur sous-marin » (41 %) passaient devant « Cuisinier » (41 %) ; pour la logistique, « Pilote d'hélicoptère des forces armées » arrivait 5e.
- **Cause** : le poids de rareté (`_raretePoids`) comptait dans combien de fiches apparaît le texte EXACT de la compétence. Une formulation de CV (« Préparation de commandes ») n'est dans aucune fiche : 0 fiche, donc le poids maximal, plus fort que celui du vrai libellé (« Cuisine », 41 fiches). Les formulations écrasaient les libellés et gonflaient aussi le « meilleur gain possible » (dénominateur).
- **Règle** : tout poids calculé sur une base fermée (libellés de fiches) doit être ramené au libellé auquel la formulation correspond (le plus fréquent s'il y en a plusieurs) ; sans correspondance, une valeur moyenne, jamais le maximum. Après tout changement qui relie du texte libre à un vocabulaire fermé, relire le CLASSEMENT (top 5) de profils typiques, pas seulement les pourcentages. Test : `tests/rapprochementCompetences.test.js`.

## 9.181 Garder l'aperçu vivant ne convient qu'à un réglage appliqué EN DIRECT dans l'aperçu (2026-11-16)

- **Symptôme** : « Réduire les espaces » ne changeait plus le CV affiché ; l'essai `rubriques` mesurait 669 < 669 < 669 sans que personne ne le voie depuis fin octobre.
- **Cause** : le mécanisme « plus de clignotement » (`_mepConserverApercuPendant`) garde l'aperçu en place au lieu de le reconstruire. Il a été copié dans un gestionnaire dont le réglage (densité) n'est lu qu'à la reconstruction.
- **Règle** : avant d'appeler `_mepConserverApercuPendant` dans un gestionnaire, vérifier que ce gestionnaire pousse bien le changement DANS l'aperçu (appel d'une fonction de l'iframe). Sinon, ne pas conserver : l'aperçu doit être reconstruit.

## 9.182 Les essais de parcours périmés se lisent comme du bruit : les rejouer à chaque changement de parcours (2026-11-16)

- **Symptôme** : une trentaine d'essais en échec après les chantiers de novembre (question « Qui choisit les missions ? », « Continuer » exigeant métier et situation, Regard extérieur en page, onglet Composition...), au point de masquer un vrai défaut (9.181).
- **Règle** : tout changement de parcours ou d'écran se termine par le rejeu des essais qui le traversent (`scripts/parcours/lancerEssais.js <id>`), et la mise à jour de ces essais dans le même commit. Les essais lourds (mise en page du CV) se jouent à 2 travailleurs au plus : à 4, des délais de rendu les font échouer à tort.
- **Récidive (25/12/2026)** : sur 227 parcours rejoués d’un coup, 26 étaient en échec, la plupart en retard sur des décisions, et 3 défauts réels s’y cachaient (dé, dégradé, mention d’adresse). **Règle** : rejouer l’ensemble à chaque fin de grand chantier, pas seulement le module touché.

## 9.183 Une fiche nouvelle publiée par l'outil de veille n'entrait pas au journal : elle manquait dans « Dans les fiches » et dans les Nouveautés (2026-11-16, consigne 416)

- **Symptôme** : les trois fiches nouvelles de la veille du 15/11 étaient publiées, indexées et commitées, mais Denis ne les voyait pas dans la page Nouveautés. Seules les deux mises à jour apparaissaient.
- **Cause** : le bloc « Dans les fiches » lit `fiches-recentes.json`, généré depuis `outils/journal_modifications.txt`. L'outil écrivait au journal les modifications champ par champ (`fiche-champs`), jamais la création d'une fiche ni le remplacement de son texte (type `fiche`). Les deux fiches nouvelles du 09/11 n'y étaient que parce qu'elles avaient été inscrites à la main.
- **Règle** : tout chemin qui crée ou change une fiche doit écrire sa ligne `cadre` au journal, puis `scripts/genererFichesRecentes.js` se relance. Une fonction qui « se remplit toute seule » se vérifie par un test sur CHAQUE chemin d'entrée, pas sur celui qu'on a essayé. Garde-fou : `tests/fichesRecentes.test.js`.

## 9.184 Les sources d'une fiche déposée ne se remplissaient pas seules : le bloc [SOURCES] manquait (2026-11-16)

- **Symptôme** : après le versement des cinq fiches du 15/11, Denis devait ajouter quatre sources à la main (« Source sans adresse ») alors qu'il attend des fichiers pré-remplis.
- **Cause** : l'outil sait ajouter au registre les adresses d'une source nouvelle, mais seulement si le dépôt contient un bloc `[SOURCES]` (`identifiant | titre | adresse https`). Mes propositions citaient des identifiants neufs sans ce bloc ; le contrôle, lancé sur le dossier du jour au lieu de celui du 15/11, ne l'a pas non plus signalé.
- **Règle** : toute source nouvelle est donnée dans `[SOURCES]` à la fin du fichier de propositions ; le contrôle se lance sur le bon dossier (`node scripts/veilleProposer.js controler AAAA-MM-JJ`) et doit afficher « Rien à corriger » sans aucune « Source sans adresse ». Voir `.claude/commands/veille.md`, étape 6. **Complément (16/11/2026)** : l'onglet « Travailler avec Claude » ne lit que `outils/retours/<date du jour>/propositions/`. Mes fiches, déposées dans le dossier du 15/11, n'apparaissaient pas à « Actualiser » : toujours déposer dans le dossier de la date système. **Autre complément** : l'onglet garde les réponses collées jusqu'à ce qu'elles soient mises de côté (bouton « Mettre de côté les réponses traitées » ou `node scripts/veilleProposer.js ranger <identifiants>`) ; Denis voyait encore la veille du 15/11 déjà traitée. À la fin de chaque veille, ranger les réponses traitées (étape 13 de `.claude/commands/veille.md`).

## 9.185 Un tirage au hasard empilait plusieurs étapes d'annulation ; deux essais simulaient un geste au lieu de le faire (2026-11-16)

- **Symptôme** : l'essai `tirageStandard` comptait 27 étapes d'annulation pour 14 clics sur le dé : un seul « Annuler » ne ramenait donc pas à l'état d'avant le tirage. Deux autres essais échouaient sans défaut de l'application : `remplissage` (simulait « Revenir au modèle de départ » en écrivant dans le dossier, sans effacer l'en-tête libre comme le vrai bouton) et `colonneSobreDouce` (le clic sur l'onglet Colonne REFERME un panneau resté ouvert).
- **Cause** : le tirage de `_mepTirerFormesCv` appelle `_mepReglageMoteur`, qui pousse une étape par réglage, sans geler l'historique (le tirage standard riche, lui, le gelait).
- **Règle** : tout geste qui change plusieurs réglages d'un coup gèle l'historique (`_mepHistoGele`) après avoir poussé SA propre étape. Un essai déclenche le vrai bouton de l'application plutôt que de recopier ses effets, et un onglet qui bascule se met d'abord dans un état connu (`_mepTiroirForme = null`).

## 9.186 Deux définitions de « 7 jours » : la marque « Nouveau cette semaine » restait huit jours (2026-11-16)
- **Symptôme** : dans « Droits et règles », un changement annoncé le 9 novembre portait encore « Nouveau cette semaine » le 16 (Denis : « elle doit disparaître après une semaine »).
- **Cause** : le module « Comprendre le cadre » testait `jours <= 7` alors que le reste de la page Nouveautés testait `jours < 7` : deux façons de compter la même semaine.
- **Règle** : une durée (« 7 derniers jours », « nouveau ») se compte d'UNE seule façon dans toute l'application : du jour même au 6e jour (`< 7`). En ajoutant un filtre ou une étiquette de durée, grep les autres comptages de la même durée avant de choisir `<` ou `<=`.

## 9.187 Erreurs de console « fonction non définie » qui changent à chaque rechargement : le serveur d'essai refusait des connexions (2026-11-17)
- **Symptôme** : à l'ouverture de l'accueil dans le navigateur d'essai, des erreurs `ERR_CONNECTION_REFUSED` en nombre et une fonction « not defined » DIFFÉRENTE à chaque rechargement (`pageMonTerritoire`, `ucpmEnregistrerPage`, `mesCompEnregistrerPage`, `BASE_CONNAISSANCES_ERIP`), alors que le code était sain.
- **Cause** : la page charge environ 235 fichiers `<script src>` d'un coup ; la file d'attente des connexions du serveur d'essai (`serveur_dev.py`) était à sa valeur par défaut (5) et refusait des fichiers au hasard. Les scripts suivants échouaient en cascade.
- **Règle** : `serveur_dev.py` fixe `request_queue_size = 256`. Devant une erreur « non définie » qui change d'un chargement à l'autre, vérifier d'abord les requêtes réseau (refus de connexion) avant de chercher un défaut dans le code ; un `fetch` de chaque script de la page prouve en une commande qu'ils répondent tous.

## 9.188 Recherche par sigle : « la recherche les trouve sans rien ajouter » était faux (2026-11-17)
- **Symptôme** : taper CIP montrait « Principal de collège » ; ASH montrait « Flasheur » ; AES montrait seulement AESH. Un sigle écrit dans un nom de fiche (« … (CIP) ») n'était pas reconnu, et un même sigle peut désigner deux métiers (CIP : conseiller en insertion professionnelle, et conseiller d'insertion et de probation).
- **Cause** : la phrase du catalogue avait été écrite sans l'essayer ; la recherche de texte cherchait des morceaux de mots, et la parenthèse empêchait le « début de mot ».
- **Règle** : une affirmation sur la recherche se vérifie en tapant les sigles dans la vraie page. La recherche relève elle-même les sigles écrits entre parenthèses dans les noms (fiches et 13 000 autres noms du ROME) ; un sigle tapé en entier ne montre que ses métiers, TOUS ses métiers s'il en désigne plusieurs, chacun avec sa signification ; un mot de quatre lettres ou moins ne compte qu'en début de mot. Le catalogue ne garde que les sigles absents des noms, plus les homonymes (liste `HOMONYMES` du test).
- **Complément (17/11/2026)** : un essai qui réussit une fois ne prouve pas qu'il est stable : `colonnesTirage` avait réussi à la première reprise et échoue environ une fois sur deux (aussi sans le garde-fou ajouté). Rejouer chaque essai réparé deux fois, et un essai d'un changement récent aussi avec ce changement retiré, avant de conclure sur la cause.

## 9.189 Valider seulement ses blocs d'un fichier partagé : un bloc oublié casse le fichier, et les tests, lancés sur le fichier de travail, ne le voient pas (2026-11-17)
- **Symptôme** : le commit 4.1 contenait `js/app.js` avec la fonction `_cmModuleOuvert` placée DANS la fonction voisine `_cmUnique` (accolade de fermeture restée dans le fichier de travail, hors du commit). Le fichier restait valide pour Node, mais `_cmModuleOuvert` n'existait pas : le pont aurait planté.
- **Cause** : trois blocs sur quatre indexés, celui qui portait l'accolade oublié ; `npm test` lit le fichier de travail, pas l'index.
- **Règle** : après avoir indexé des blocs d'un fichier partagé, contrôler l'INDEX : `git show :js/app.js > fichier_temporaire && node --check fichier_temporaire`, et relire `git diff --cached` du fichier. Un bloc d'ajout et son bloc de fermeture se valident ensemble. Contrôle ajouté à chaque commit de `js/app.js` du chantier « Comprendre les métiers ».

## 9.190 Les empreintes du banc de rendu dépendent du poste qui les fabrique (2026-11-17)
- **Symptôme** : le banc annonçait 35 à 37 modèles « différents » alors que le code du Word n'avait pas bougé depuis le 12/11/2026 (XML identique entre l'ancien et le nouveau code sur 6 modèles à formes). Plusieurs heures perdues à chercher une régression.
- **Cause** : la référence `scripts/rendu/registre.json` avait été fabriquée sur un autre poste (hypothèse : le portable de Denis) ; polices et version du navigateur changent le rendu, donc les empreintes. OneDrive partage les fichiers, pas le rendu.
- **Règle** : le banc se lance et se régénère sur UN SEUL poste (le PC fixe de Denis). Un écart massif du banc, sans changement de code, se vérifie d'abord ainsi : comparer le XML Word de quelques modèles entre un ancien commit et le code actuel (`git worktree`, même poste) ; identique = problème d'environnement, pas de code. Le banc ne mesure pas la qualité visible du Word : seul l'œil de Denis dans Word, ou à défaut LibreOffice, la juge.

## 9.191 Un chargement qui se termine redessine la page « à sa place » même quand on est ailleurs (2026-11-17)
- **Symptôme** : en ouvrant la page « Pourquoi ils recrutent » du module Comprendre les métiers, c'est l'ancienne page « Comprendre les chiffres » qui réapparaissait dès que les chiffres finissaient de charger.
- **Cause** : dix-sept fins de chargement de `modules/comprendre-les-chiffres/index.js` rappelaient `pageComprendreLesChiffres()` dès que l'état interne était `accueil`, sans vérifier que la page affichée était bien celle-là.
- **Règle** : toute fonction qui redessine une page après un chargement asynchrone vérifie `pageActuelle` (ou l'élément à remplir) avant de dessiner. Corrigé partout dans ce fichier (`&& pageActuelle === 'comprendre-les-chiffres'`). Le même réflexe vaut pour tout nouveau chargeur partagé.

## 9.192 Ne jamais relancer le générateur complet pour ajouter un champ aux fiches (2026-11-17)
- **Symptôme** : relancer `genererMetiersRome.js` pour ajouter un champ aux fiches `data/rome/fiche_*.js` a réécrit `data/metiersRome.js`, dix fichiers de fiches (phrases d'activités) et l'échantillon : les fichiers déjà validés ne sont plus reproduits à l'identique (corrections faites ensuite par `ajouterPhrasesCV.js`, `phrasesCorrigees.json`, etc.). Annulé avec `git checkout` avant tout commit.
- **Règle** : pour ajouter un champ aux fiches déjà produites, écrire un petit script idempotent qui ajoute SEUL ce champ (modèle : `ajouterPhrasesCV.js`, `ajouterSavoirEtreFiches.js`), puis contrôler par comparaison avec `git show HEAD:` que tous les autres champs sont identiques. Le générateur complet reçoit le même champ pour le jour d'une régénération complète, mais ne se relance pas à chaud.
- **Piège voisin** : les fichiers de fiches ont des fins de ligne Windows dans leur en-tête ; couper l'en-tête avec `indexOf('*/') + 3` perd le saut de ligne et colle l'en-tête au code. Utiliser une expression qui prend `\r?\n` (`FIN_ENTETE` de `ajouterSavoirEtreFiches.js`).

## 9.193 Un état de voyage gardé en mémoire doit s'effacer dès qu'on quitte le parcours (2026-11-18)
- **Symptôme** : dans « Explorer les métiers », le fil de voyage d'une fiche réapparaissait quand la personne retombait sur le même métier par une autre porte (accueil, recherche), après être passée par l'accueil.
- **Cause** : le contrôle de cohérence ne comparait que la page affichée avec la dernière étape du voyage ; le même métier rouvert ailleurs donnait une fausse concordance.
- **Règle** : tout état de parcours gardé hors de la page (voyage, fil) s'efface dans `naviguerVers` dès qu'on sort des pages du parcours (`pmfSurNavigation`), au lieu de compter sur un contrôle a posteriori. Se méfier d'un contrôle qui compare des noms : il laisse passer le même nom arrivé par un autre chemin. Trouvé par un essai navigateur de cas « périmé », pas par `npm test`.

## 9.194 Une demande visible par la personne ne dit jamais son niveau en informatique (2026-11-18)

- **Symptôme** : les demandes d'offres (chemin « Les emplois en demande », parcours « Un CV, plusieurs métiers ») contenaient « Je ne suis pas à l'aise avec l'informatique ». Denis : cela froisse la personne qui lit sa demande, et une partie des utilisateurs est très à l'aise.
- **Cause** : phrase écrite pour guider l'assistant en ligne, sans penser que la personne la lit avant de la copier.
- **Règle** : dans tout texte visible ou copié par la personne, demander un français simple et sans jargon sans nommer son niveau (« pour que tout le monde puisse suivre »). Grep sur tout le dépôt avant d'écrire une consigne de ce genre. Phrase actuelle dans `modules/comprendre-les-metiers/parMetierCalcul.js` et `prompts/ucpm-offres.md`. Et dans un shell, ne jamais mettre d'accents graves dans un texte passé à `node -e` entre guillemets : le shell les exécute comme des commandes.

## 9.195 Une estimation de gain annoncée sans mesure : 50 à 70 % annoncés, 17 à 26 % mesurés (2026-11-18)
- **Symptôme** : l'attente adaptative des essais (rend la main dès que l'application est calme, plafond = l'ancienne pause) a été proposée à Denis avec un gain de 50 à 70 %. Mesuré sur les 12 essais lourds : 17 % (8668 s contre 7205 s) ; sur un essai court, 26 %.
- **Cause** : le temps des essais lourds est surtout celui du dessin de l'aperçu du CV (bloqué par la machine), pas des pauses. Les pauses elles-mêmes passent de 135 s à 73 s sur un essai (-46 %), mais elles ne sont qu'une partie du total.
- **Règle** : ne jamais annoncer un gain chiffré avant de l'avoir mesuré sur un échantillon réel ; mesurer d'abord la part des pauses dans la durée totale. Autre piège de cette attente : les essais qui dépendent du TEMPS ÉCOULÉ (compte à rebours, pulsation qui s'arrête après 10 s) échouent à tort avec une attente adaptative ; ils utilisent `attenteFixe(ms)`. Pour revenir aux pauses fixes : `ATTENTE_FIXE=1` devant `lancerParLots.js`, ou `window.__attenteFixe = true`.

## 9.195 Une page quittée ne doit jamais rester « la page d'origine » : retours du module Explorer les métiers (2026-11-18)

- **Symptôme** : depuis les résultats, fiche A, puis une compétence, puis fiche B : en remontant, « Retour » repassait par la page « compétence » déjà quittée, puis arrivait à la recherche de métier au lieu des résultats. Et le Lexique ou Comprendre les chiffres, ouverts depuis le module, n'offraient aucun « Revenir à Explorer les métiers ».
- **Cause** : le voyage de fiche en fiche changeait la page du module (`etat.vue`) à chaque étape sans jamais la remettre sur la page de départ ; les liens vers le Lexique et les chiffres n'utilisaient pas `definirRetourModuleExterne`.
- **Règle** : (1) tout voyage mémorise la page d'où il est parti (`_cmvVueOrigineFiche`) et la remet à la fin ; (2) tout lien d'un module vers le Lexique, les chiffres ou un autre module passe par le retour standard « Revenir à … » (`cmvRevenirAVue`) ; (3) après toute nouvelle page ou nouveau chemin, rejouer à la main la chaîne des « Retour » dans le navigateur (script de parcours), `npm test` ne les voit pas.

## 9.196 Une maquette applique les règles DÉJÀ ACTÉES et ne pose que des questions qui ont un effet (2026-11-18)

- **Symptôme** : la maquette de « Ma synthèse » (V5 à V7) montrait des noms de sites en lignes de texte cliquables, alors que la règle « boutons, jamais lignes de texte cliquables » date du 05/11/2026 ; elle posait aussi des questions de départage (« plutôt assis », « plutôt seul ») qui ne correspondaient à aucun des 32 métiers, donc sans effet ; elle écrivait des raisons trop affirmées (« comme vous l'avez indiqué », nommant France Travail).
- **Cause** : les règles de forme n'ont pas été relues avant de dessiner l'écran ; l'effet réel de chaque question n'a pas été mesuré sur les vraies données avant de la proposer ; le ton n'a pas été relu comme une affirmation sur la personne.
- **Règle** : (1) avant toute maquette, relire les règles de forme actées (boutons, bleu pour mettre en valeur, pas de lien en texte) ; (2) une question de choix n'est posée que si l'application a MESURÉ qu'elle sépare des métiers (au moins un, pas tous), sans jamais afficher de nombre qui orienterait ; (3) tout texte qui décrit un métier ou la personne se formule avec prudence (« est décrit comme pouvant », « semble »), sans citer la source dans la raison.

## 9.197 Une nouvelle version de maquette ne supprime aucune rubrique sans décision, et la lecture vise une direction (2026-11-18)

- **Symptôme** : entre la V1 et la V8 de « Ma synthèse », la rubrique « Métiers regardés » (métiers gardés comme Repère ou comparés) a disparu à la V3 sans décision de Denis, remplacée par « un seul métier retenu ». Autre malentendu : la lecture était construite autour d'UN métier principal (niveau d'accès, compétences, comparaison avec le parcours), alors que Denis veut une DIRECTION éclairée par des convergences, des divergences et ce que les tests n'ont pas pu relever, comme un bilan fait par un professionnel.
- **Cause** : une nouvelle fonction (un métier retenu) a remplacé une rubrique voisine au lieu de s'y ajouter ; la finalité de la lecture (interpréter, pas désigner) n'avait pas été reformulée avec Denis avant de la dessiner.
- **Règle** : (1) à chaque nouvelle version d'une maquette, relire la liste des rubriques de la version précédente et des consignes : toute rubrique retirée est annoncée et décidée par Denis ; (2) avant de dessiner une lecture ou une interprétation, reformuler son but en une phrase avec Denis (ici : montrer une direction et des pistes, jamais un métier unique).

## 9.198 Une maquette n'invente rien de ce que l'application sait calculer (2026-11-18)

- **Symptôme** : la maquette V9 de « Ma synthèse » donnait à « Éducateur de jeunes enfants » le niveau Bac + 2 (réel : Bac + 3), des nombres de compétences inventés (15, 14, 16 au lieu de 28, 45, 27) et des listes de métiers proches imaginées. Même défaut que la leçon 9.196 (V5 : mauvais niveau, mauvais secteur), répété.
- **Cause** : les exemples ont été écrits de mémoire alors que les fonctions réelles (`pmdDonnees`, `pmcProches`, `pmcMetiersDuSecteur`) tournent sous Node.
- **Règle** : avant de montrer à Denis un exemple qui porte sur un métier, sa fiche, son niveau, ses compétences ou ses métiers proches, le CALCULER avec le code réel (script Node avec chemins absolus, fiches ROME chargées depuis `data/rome/fiche_*.js`) ; seule la personne de l'exemple (ses choix, son parcours, ses mots) peut être fictive, et la maquette le dit.

## 9.199 Veille : un doublon peut être dans le Lexique, et deux sources officielles peuvent se contredire (2026-11-18)

- **Symptôme** : trois fiches déposées le 18/11/2026 (prime carburant de l'employeur, aide « grands rouleurs », crédit à la consommation) avaient été annoncées « aucune fiche existante ne lui ressemble », alors que le Lexique avait déjà un mot sur chacun de ces trois sujets, avec les mêmes chiffres. Dans l'une, la limite « 300 euros en temps normal » venait de la seule page Service-Public, alors que l'Urssaf dit « déjà relevé de 300 à 600 € » ; les deux sites divergent aussi sur la recharge des véhicules électriques.
- **Cause** : `veilleDoublons.js` ne compare qu'aux fiches de « Comprendre le cadre », pas à `data/lexique.js` ; une seule source avait été relue pour un chiffre.
- **Règle** : avant tout dépôt, chercher aussi le sujet dans `data/lexique.js` (mots avec `detailsAJour`) ; si un mot existe, la fiche reçoit `voir_aussi_lexique` vers lui, ne redéfinit pas le même terme, et ne répète pas les chiffres du mot sans nécessité. Pour un chiffre, croiser deux sources officielles ; si elles divergent, ne pas trancher dans la fiche (le dire, renvoyer à l'employeur ou à la source).

## 9.200 Noms de métiers sans accent sur la majuscule, et une donnée « générée » ne se retire pas à la main (2026-11-19)

- **Symptôme** : à l'écran, « Educateur canin », « Eleveur de bovins », « Animateur evenementiel », « Accompagnant d'eleves en situation de handicap » : une quarantaine de noms de la base de métiers sans leurs accents.
- **Cause** : le fichier du ROME écrit certains intitulés de code avec une majuscule sans accent (« Eleveur », « Educateur », « Etalagiste ») ; le répertoire des appellations les écrit correctement. Le générateur (`scripts/importRome/genererMetiersRome.js`) recopiait le premier.
- **Règle** : (1) comparer toute donnée générée au répertoire des appellations avant de l'afficher (test `tests/nomsMetiersAccents.test.js`) ; (2) corriger à la source (table `MOTS_A_ACCENTUER` du générateur) ET dans les fichiers produits, jamais l'un sans l'autre ; (3) les recherches par nom comparent des textes normalisés : renommer un métier ne casse ni les sessions gardées ni les listes ; (4) NE PAS retirer à la main une fiche générée pour éviter un doublon de nom : cinq tests (couverture de tous les codes du ROME, descriptions écrites, données du parcours) s'appuient sur « un code du ROME, une fiche ». Cas ouvert, éclairci le 19/11/2026 (pages MétierScope des codes K1306 et K1301 fournies par Denis) : DEUX codes du ROME décrivent l'accompagnant éducatif et social. K1306 s'appelle officiellement « Accompagnant Éducatif et Social (AES) » (à domicile ou en structure collective) ; K1301 s'appelle « Accompagnement médicosocial » (sa page MétierScope porte le titre « Éducateur / Éducatrice en locomotion », première de ses appellations, et cite aussi « Accompagnant éducatif et social en structure collective » et « Aide médico-psychologique »). La fiche à la main « aes » est rattachée à K1301. Ce n'est donc pas une erreur de code mais un recouvrement entre deux codes : le problème est seulement de nommer deux fiches sans les confondre. Trois voies à choisir par Denis (rattacher K1306 à la fiche « aes » par la règle d'alias du générateur ; donner à la fiche « aes » le code K1306 et laisser K1301 produire sa propre fiche, ce qui demande le paquet CSV du ROME absent du poste le 19/11/2026 ; ou nommer K1306 autrement), en attendant K1306 garde son ancienne écriture. RÉSOLU le 19/11/2026 (Denis, voie 1) : K1306 est devenu un alias de la fiche « aes » (règle commune du générateur, comme F1619 pour « couvreur ») : fiche `rome_K1306` et sa description écrite retirées des fichiers produits, mot « Educatif » ajouté à `MOTS_A_ACCENTUER`, 1919 métiers au lieu de 1920 ; le module « Vos missions et compétences » reprend, pour un code alias, les compétences de la fiche pointée (`mcMetierParCode`) avec les missions et tâches propres au code. Le jour où le paquet CSV du ROME sera disponible, relancer le générateur doit donner le même résultat.
- **Piège d'outil** : dans un script Node écrit en ligne de commande (heredoc), les barres obliques inverses des expressions régulières peuvent être perdues (`/(s+)/` devenait `/(s+)/`). Écrire le script avec l'outil d'écriture de fichier, ou relire la ligne après coup.

## 9.201 « Ma lecture » : plafond de demande, origine des pistes et modifications de fichiers à fins de ligne mixtes (2026-11-19)

- **Symptôme** : (1) un plafond de 9 000 caractères pour la demande faisait retirer des données alors que la consigne seule dépasse 7 000 ; (2) un métier écrit « Infirmier ou infirmière » n'était pas reconnu comme venant des tests ; (3) une modification d'`index.html` échouait sans message clair (fichier à fins de ligne Windows, le reste du dépôt en Unix) ; (4) un nombre passait en texte et cassait un calcul.
- **Cause** : plafond fixé avant d'avoir mesuré la consigne ; comparaison de noms sans gérer les formes « masculin ou féminin » ; outil d'édition qui compare le texte tel quel.
- **Règle** : (1) mesurer la consigne chargée avant de fixer un plafond de demande ; (2) comparer les noms de métiers après normalisation ET en séparant les formes « ou » ; l'origine d'une piste est toujours calculée par le code ; (3) avant de modifier un fichier, vérifier ses fins de ligne (script d'édition qui les respecte) ; (4) convertir explicitement les nombres venant du formulaire ou de l'assistant.

## 9.202 Une classe de maquette utilisée dans l'application sans son style : les boutons se touchaient (2026-11-19)

- **Symptôme** : sur « Ma lecture », les boutons « Chercher des offres », « Refaire une lecture », « Imprimer... » et « Retour à ma synthèse » étaient collés (signalé par Denis sur capture).
- **Cause** : la classe `.boutons-ligne` n'existait que dans le style des maquettes ; le code de l'application l'utilisait sans qu'aucune règle de `css/style.css` ne la définisse.
- **Règle** : toute classe reprise d'une maquette est définie dans `css/style.css` AVANT d'être utilisée (grep de la classe dans `css/` à chaque reprise) ; contrôle au navigateur de l'écart entre deux boutons voisins (au moins 12 px).

## 9.203 Deux pièges de mise en place de « Mon parcours » (2026-11-19)

- **Symptôme 1** : une phrase du prompt et un texte de code affichaient « 
 » ou un saut de ligne au mauvais endroit. **Cause** : modification par un script Python en heredoc, qui transforme les `
` écrits dans une chaîne JavaScript. **Règle** : tout changement qui contient un `
` JavaScript se fait avec l'outil d'édition, jamais par un script en heredoc ; relire la ligne après coup.
- **Symptôme 2** : la demande à l'assistant dépassait la place disponible avec cinq métiers très cochés (4 486 signes contre 2 800 prévus). **Cause** : plafonds fixés métier par métier sans total. **Règle** : tout bloc répété par élément reçoit un budget total en signes avec des plafonds qui baissent ensemble, et un test avec le cas le plus chargé.
- **Symptôme 3** : un test voyait « table introuvable » sur le générateur du ROME. **Cause** : fichier remis en fins de ligne Windows après une modification annulée (le test lit un saut de ligne simple). **Règle** : après avoir annulé une modification, vérifier les fins de ligne (`git ls-files --eol`) et relancer `npm test`.

## 9.204 Un pourcentage qui ne dépend pas du nombre de choix est absurde pour la personne (2026-11-19, consigne 488)

- **Symptôme** : une seule case cochée donnait déjà 53 % de compatibilité (secteur seul = 100 % en interne, compétence seule = 58 %) ; des métiers sans rapport restaient proposés avec un score « moyen ».
- **Cause** : le pourcentage mesurait la part de ce que la fiche demande retrouvée, sans tenir compte de la quantité d'information donnée par la personne, et le seuil d'affichage portait sur ce même pourcentage.
- **Règle** : tout pourcentage montré à la personne est plafonné par le nombre de choix (un choix 25 %, deux 40 %, trois 55 %, quatre 65 %, cinq 75 %, six 82 %, sept 88 %, huit 94 %, neuf et plus 100 %, source unique `cmlPlafondChoix` dans logique.js). Un seuil d'affichage se calcule sur la « qualité » avant plafond, puis se dit à l'écran en pourcentage plafonné. Un métier qui retrouve moins de 40 % des choix n'est pas proposé, et quand rien ne correspond on le dit (« notre base ne reconnaît aucun métier ») au lieu de montrer des métiers lointains.

## 9.205 Des motifs de texte sans frontières de mot, et une régénération oubliée (2026-11-19, consigne 494)

- **Symptôme** : un vigneron ou un matelot recevait des étiquettes d'élevage ou de « documents » sans rapport ; une fiche du ROME (installateur solaire, F1610) manquait à la base.
- **Cause** : les motifs de `tablesRome.js` cherchaient des morceaux de mots (« traite » dans « traitement », « chat » dans « achats », « lait » dans « laiton ») ; les objectifs présents dans plus d'un métier sur cinq donnaient les mêmes actions à tous ; et le code ROME de la fiche « Couvreur » avait été corrigé à la main sans relancer le générateur.
- **Règle** : tout motif de reconnaissance de mot s'écrit avec des frontières de mot (``). Une règle de déduction se règle en balayant des valeurs et en mesurant l'accord avec les fiches écrites à la main, jamais à l'œil. Tout changement du code ROME d'une fiche à la main se suit de la régénération (`node scripts/importRome/genererMetiersRome.js <dossier des CSV>`), et on ne remplace que le fichier concerné quand les autres fichiers générés diffèrent pour une raison étrangère.

## 9.206 Un nom de classe CSS déjà pris dans la feuille de style change l'affichage sans prévenir (2026-11-21, consigne 498)
- **Symptôme** : dans la maquette des appellations, l'étiquette « Aussi appelé : » passait seule sur sa ligne, le texte des noms en dessous.
- **Cause** : la classe `.lab` choisie pour l'étiquette existe déjà dans `css/style.css` (`#pmRacine .lab{display:block;...}`, utilisée pour les libellés de formulaire) ; un `<span class="lab">` devenait un bloc.
- **Règle** : avant de nommer une classe dans une maquette ou dans le module, `grep` du nom dans `css/style.css` (et dans les feuilles des modules). Les maquettes qui chargent la vraie feuille de style (`../css/style.css`) montrent ce piège tout de suite : c'est leur intérêt, ne pas les remplacer par une feuille recopiée.

## 9.207 Relancer le générateur de la base ROME écrase des fichiers qui ne sont pas à nous (2026-11-21, consigne 509)
- **Symptôme** : après avoir relancé `scripts/importRome/genererMetiersRome.js` pour ajouter un champ à `data/competencesRome.js`, les quatorze fichiers `data/rome/fiche_*.js`, `docs/ECHANTILLON_METIERS_ROME_2026-11-12.md` et `docs/suivi_rome/empreintes_ROME.json` avaient changé aussi : les fiches publiées contiennent des champs (`mi`, missions) que le générateur actuel ne produit plus tels quels (il écrit `e` à la place).
- **Cause** : le générateur et les fichiers déjà publiés ne sont plus tout à fait alignés ; tout relancer remplace les fiches par une autre version.
- **Règle** : après toute régénération, `git status` et `git diff --stat` AVANT de garder quoi que ce soit ; ne garder que le fichier voulu (ici `data/competencesRome.js`, vérifié en comparant les objets : seule la clé `cartes` est nouvelle) et rétablir les autres avec `git checkout -- <fichiers>`. Ne jamais valider une régénération complète sans l'avoir comparée. Écart à éclaircir un jour : pourquoi les fiches publiées ne sortent plus du générateur.

- **Récidive (nuit du 25/12/2026)** : générateur relancé pour une seule valeur (niveau d’accès d’« Angiologue »), sans avoir cherché cette leçon avant ; annulé avec `git checkout` avant tout commit, valeur corrigée seule. Avant de lancer un script de `scripts/importRome/`, `grep` de son nom dans ce fichier.

## 9.208 Une règle appliquée à « tous les champs texte » touche aussi les adresses internet (2026-11-21, consigne 514)
- **Symptôme** : le lien LinkedIn saisi « https://… » était enregistré « Https://… » (lien cassé), dans tous les parcours de création du CV.
- **Cause** : la majuscule automatique du premier caractère était posée sur tous les `input type="text"` d'un écran ; le champ du lien est en `type="text"`, pas `url`.
- **Règle** : une règle de saisie posée en masse se limite par un critère explicite (identifiant ou attribut), pas seulement par le type de champ. Tout nouveau champ d'adresse internet porte un identifiant contenant `lien`, `site` ou `url`. Un audit des parcours doit saisir un lien réel et relire le dossier enregistré.

## 9.209 Un script de modification qui relit le fichier au milieu de sa propre étape écrase cette étape (2026-11-21, consigne 513)
- **Symptôme** : après un renommage en un passage, l'assistant des cartes était modifié mais pas leur contenu : les anciens textes longs s'affichaient comme « repères » avec des `undefined` et des boutons sans libellé.
- **Cause** : dans mon script, l'enveloppe `modifier(fichier, …)` ne réécrit le fichier qu'à la fin ; une étape interne relisait le fichier sur le disque (sans mes changements en mémoire) puis l'écrivait, et l'enveloppe a ensuite écrasé ce résultat par sa propre version.
- **Règle** : dans un script de patch, une seule lecture et une seule écriture par fichier ; tout est modifié sur la même chaîne en mémoire. Et toujours regarder l'écran après un patch de ce type : les tests Node ne chargent pas `index.js`, ils sont restés verts avec un écran faux.

## 9.210 Un nouveau choix ajouté à un chemin n'arrive pas tout seul dans la synthèse (2026-11-22, consigne 525)
- **Symptôme** : la page « Ce que j'évite » du chemin « Partir de vos envies » (consigne 502) ne partait pas vers l'assistant de « Ma synthèse » ; trois autres informations (niveau et secteurs du chemin 1, parties 2 et 4 du questionnaire) manquaient aussi.
- **Cause** : la demande à l'assistant, la feuille imprimée et la page de synthèse lisent chacune l'état du chemin champ par champ ; un champ ajouté après coup n'y est jamais lu.
- **Règle** : quand un chemin reçoit un nouveau type de choix ou une nouvelle partie, grep du champ de l'état dans `synDonneesPourLecture` (syntheseLecture.js), la feuille (syntheseFeuille.js), la page (syntheseVue.js) et le prompt (`prompts/ma-synthese.md`), dans le même commit.

## 9.211 Une réponse d'assistant copiée depuis un écran de discussion peut contenir des barres inverses (2026-11-22, consigne 527)
- **Symptôme** : la réponse de l'assistant collée telle quelle (`\[ ... \]` au lieu de `[ ... ]`) aurait été refusée comme « illisible », alors que son contenu était bon.
- **Cause** : certaines copies ajoutent des barres inverses devant les caractères du balisage ; l'analyse n'acceptait que du JSON strict.
- **Règle** : toute analyse d'une réponse collée par la personne retire d'abord ces barres (jamais une barre doublée) avant de lire le bloc ; vérifié le 22/11/2026 : l'extracteur partagé `extraireBlocJSONDepuisTexte` (js/app.js) retire déjà les échappements invalides, seule « Ma synthèse » (extracteur à part dans `syntheseLectureLogique.js`) avait ce défaut ; js/app.js n'a pas été touché (une autre fenêtre travaille sur les autres modules).

## 9.212 Un plafond de longueur sur la réponse d'un assistant coupe en silence ce qui compte (2026-11-22, consigne 528)
- **Symptôme** : la réponse de l'exemple fictif (environ 8 600 signes) perdait une partie de « En regardant de plus près » et deux éléments sur six de « ce que mes résultats n'ont pas pu relever », sans aucun message.
- **Cause** : l'analyse de la réponse coupait chaque texte à 420 signes et chaque liste à 3 ou 4 éléments, et le prompt demandait 5 000 à 7 000 signes en tout.
- **Règle** : sur la réponse d'un assistant, jamais de coupe de longueur ni de nombre (on nettoie les balises, liens et tirets longs, on vérifie la marque de fin, c'est tout) ; si l'assistant l'écrit, c'est que cela compte. Un plafond sur la demande envoyée reste possible, mais il doit être mesuré et rouvert quand une nouvelle source (valeurs, personnalité) s'ajoute.

## 9.213 Une réponse d'assistant très longue peut ne rien produire : la découper dès la conception (2026-11-22, consigne 531)
- **Symptôme** : au premier test réel, ChatGPT ne générait aucune réponse à la demande de « Ma synthèse » ; la consigne « aucune limite de longueur » venait d'être ajoutée dans le prompt.
- **Cause probable** : une réponse demandée en un seul bloc très long, sans taille indicative, dépasse ce que l'assistant arrive à écrire d'un coup. Retirer la coupe côté application (consigne 528) était juste, mais cela ne rend pas un assistant capable d'écrire sans fin.
- **Règle** : côté application, ne jamais couper ce qui est reçu ; côté prompt, demander les réponses longues en plusieurs messages (l'essentiel d'abord, le reste sur « suite »), chaque message avec une taille indicative, et l'application doit rester utile avec le premier message seul. Tester le prompt dans le vrai assistant avant de le déclarer fini.

## 9.214 Une réponse en plusieurs messages doit annoncer elle-même la suite, dans les données et hors des données (2026-11-22, consigne 535)
- **Symptôme** : au premier vrai essai du découpage en deux messages, la première partie était bonne mais ne disait nulle part qu'une deuxième partie existait ni comment la recevoir : la personne ne pouvait pas deviner qu'il fallait écrire un mot à l'assistant.
- **Cause** : le découpage était demandé à l'assistant (champ `fin: partie1`) mais l'invitation destinée à la personne n'était demandée nulle part ; l'application, elle, savait déjà qu'une suite manquait.
- **Règle** : tout prompt qui demande une réponse en plusieurs messages exige (1) une phrase d'annonce adressée à la personne : ce que contient la suite, ce qu'elle apporte, quel mot écrire ; (2) cette phrase DANS le bloc de données (beaucoup copient seulement le bloc) ET, en filet de sécurité, hors du bloc ; (3) le code qui lit la réponse cherche la phrase aux deux endroits et ne dépend pas d'un seul. Employer un mot simple (« oui ») plutôt qu'un mot de procédure (« suite »).

## 9.215 Une donnée envoyée à l'assistant ne doit jamais supposer le genre de la personne (2026-11-22, consigne 535)
- **Symptôme** : à l'essai réel, la demande disait « accompagné par un professionnel » (masculin) ; ChatGPT l'a recopié, DeepSeek a écrit « accompagnée » : l'assistant devine le genre à partir de nos mots.
- **Règle** : dans les données fabriquées par le code (situation, parcours, mots), employer des tournures neutres (« accompagnement par un professionnel », « pas d'accompagnement pour l'instant ») ; vérifier à chaque essai réel que la réponse ne suppose aucun genre.

## 9.216 Deux fenêtres peuvent prendre le même numéro de consigne : relire la fin du registre juste avant d'écrire (2026-11-22, consigne 544)
- **Symptôme** : deux fenêtres ont écrit « 543 » à quelques minutes d'écart dans `CONSIGNES_DE_DENIS_A_SUIVRE.md` (Ma synthèse et Ce qui compte pour moi) ; l'une a dû être renumérotée en 544.
- **Cause** : le dernier numéro est relevé dans une commande, puis la consigne est écrite dans la suivante, pendant qu'une autre fenêtre écrit aussi.
- **Règle** : relever le dernier numéro et écrire la consigne **dans la même commande**, puis relire `grep -n "^54[0-9]\. "` avant de valider ; si un numéro apparaît deux fois, renuméroter la sienne et les renvois dans les documents du chantier.

## 9.217 Une fonction exportée seulement pour Node peut manquer dans le navigateur : un test Node vert ne le dit pas (2026-11-23, consigne 573)
- **Symptôme** : la lecture d'une réponse d'assistant donnait « illisible » dans le navigateur, alors que tous les tests Node étaient verts.
- **Cause** : la fonction de lecture n'existait que dans `module.exports` du fichier de logique ; en script navigateur elle n'était pas définie au niveau global.
- **Règle** : toute fonction qu'un autre fichier appelle en direct doit être déclarée au niveau global (`function nom()`), pas seulement exportée ; le test navigateur du parcours complet est obligatoire, y compris avec une vraie réponse collée.

## 9.218 Une maquette autonome doit préfixer ses classes : `.carte` et `.pastille` existent déjà dans `css/style.css` (2026-11-23)
- **Symptôme** : dans les maquettes de « Bien utiliser l'IA », une carte prenait 260 px de large (`.carte`) et l'icône d'un bouton devenait invisible, avec un léger décalage au survol (`.pastille`).
- **Cause** : la maquette charge `css/style.css` et réutilise des noms de classe courants, déjà définis par l'application.
- **Règle** : toute classe propre à une maquette porte un préfixe (`mq-`) ou un nom qui n'existe pas ; avant de nommer une classe, `grep` du nom dans `css/style.css`. Voir aussi la règle de la ligne sur le balisage réel des maquettes.
- **Récidive le 24/11/2026** (maquette des quatre exercices) : `.carte`, `.cartes`, `.bloc`, `.nom`, `.q`, `.rien`, `.onglets`, `.sous-titre` étaient déjà définies ; trouvé par un petit script qui compare les classes de la maquette à `css/style.css` et à Bootstrap, avant que Denis ne voie la page. **Méthode** : après avoir écrit une maquette, lancer cette comparaison (classes du bloc `<style>` contre `css/style.css` et `vendor/bootstrap.min.css`) et préfixer ce qui sort.

## 9.219 Une affirmation sur un produit d'assistant écrite d'après des articles tiers est souvent fausse : lire la page officielle avant de l'écrire (2026-11-24)
- **Symptôme** : à la relecture sur les pages officielles, trois affirmations du chemin 4 de « Bien utiliser l'IA » étaient fausses ou non confirmées : Gemini « s'utilise avec un compte Google » (un usage sans compte existe), DeepSeek « usage gratuit très large » (aucune page officielle ne le dit), Le Chat présenté sous son ancien nom (il s'appelle désormais Vibe).
- **Cause** : fiches écrites le 24/11/2026 d'après des articles tiers qui se contredisent, marquées `aSourcer` mais affichables.
- **Règle** : décrire un produit commercial seulement avec une page officielle lue (politique de confidentialité, page d'aide, page tarifs), la citer dans le champ `source` de la fiche, ne jamais affirmer la gratuité ou un compte obligatoire sans elle ; une fiche non relue reste fermée au public.

## 9.220 Sur téléphone : une colonne de grille de 26 rem coupe le texte, et un cadre à débordement masqué cache le défaut aux mesures (2026-11-24)
- **Symptôme** : sur « Votre parcours » à 375 px, la fin des phrases d'explication et des choix (« Des documents », « Des sportifs ») était coupée à droite. La largeur de la page, elle, était normale : aucun défilement de côté.
- **Cause** : la grille des familles demandait des colonnes de 26 rem au minimum (416 px) dans un cadre de 343 px, et le cadre porte `overflow: hidden`, qui cache ce qui dépasse. Un premier balayage de débordement ignorait justement les cadres à débordement masqué.
- **Règle** : toute colonne de grille à largeur minimale fixe s'écrit `minmax(min(Xrem, 100%), 1fr)` ; un test (`tests/telephoneGarde.test.js`) refuse un `minmax` fixe de plus de 300 px. Le balayage `npm run telephone` signale aussi tout élément coupé par un cadre à débordement masqué. Ne jamais conclure « pas de débordement » d'après la seule largeur de la page.

## 9.221 Téléphone : une règle large « titres repliables sans classe » écrase l'espacement des blocs qui en ont un (24/11/2026)
- Symptôme évité de justesse : la règle « marge intérieure 11 px compensée par une marge négative » visait les `summary` sans classe ; elle s'appliquait aussi aux titres de `.bloc-depli`, qui ont leur propre espacement (0,8 rem) et un cadre à débordement masqué : l'espacement aurait changé et la marge négative aurait été coupée. De même, une règle ancienne `min-height: 0 !important` (bouton « Garder comme Repère ») bat toute règle de téléphone qui ne répète pas `!important`.
- Règle : une règle téléphone générale s'écrit avec `:not(.bloc-depli)` ou un sélecteur précis, jamais sur « tout élément sans classe » ; avant de la poser, chercher par grep les règles existantes du même élément (`.bloc-depli > summary`, `!important`). La mesure `npm run telephone:parcours` montre les cibles encore trop petites, la comparaison `scripts/rendu/empreinteEcran.js` montre si l'ordinateur bouge.

## 9.222 Une date dans un NOM DE FICHIER enregistré s'écrit aussi en français : jour-mois-année (25/11/2026)
- Symptôme : le fichier de partage de « Bien utiliser l'IA » était nommé `demandes-partagees-2026-11-25.json` (année en premier), et la disquette `session-cv-2026-11-25-09-30.json` (en plus avec l'heure UTC, donc parfois décalée d'une ou deux heures). Denis : toute date, même pour ce qu'on enregistre, se lit jour, mois, année.
- Cause : la règle 9.54 ne visait que les dates AFFICHÉES ; un nom de fichier est vu par la personne, il est donc concerné aussi. Seuls les champs de données internes (`verifie_le`, horodatages dans un JSON) restent en année-mois-jour.
- Règle : tout nom de fichier qui porte une date passe par `dateFichierFr(date, avecHeure)` (`modules/cv-core/dates.js`, source unique) : `25-11-2026`, `25-11-2026-09h30`, heure locale, jamais `toISOString()`. Un test (`tests/dateFichierFr.test.js`) refuse `toISOString` dans la fabrication du nom de la disquette. Fait le 25/11/2026 sur demande de Denis (« en français aussi ») : la phrase « Nous sommes le ... » des socles de « Comprendre le cadre » et « Comprendre les chiffres » s'écrit « 25 novembre 2026 » (seule cette date change, le reste des prompts est intact ; test `tests/promptsDateEnFrancais.test.js`). Les dates ISO restent permises dans les DONNÉES internes, jamais dans un texte lu par une personne ou un assistant, sauf là où l'assistant doit rendre une date au format machine (bloc final de l'outil de veille).

## 9.223 Un module garde la largeur commune de l'application, et une grille se recalcule quand on ajoute un élément (2026-11-25)

- **Symptôme** : sur grand écran, les quatre chemins de « Bien utiliser l'IA » s'affichaient trois puis un, dans une colonne étroite, alors que les autres modules occupent toute la largeur. Même défaut, en 2 x 2, sur les quatre chemins d'« Explorer les métiers ».
- **Cause** : la grille des chemins avait été écrite pour trois chemins (`repeat(3, 1fr)`) et n'a pas été revue quand le quatrième est arrivé ; la page avait un plafond propre (`max-width: 1040px`) alors que tous les autres modules (wrapper commun `page-catalogue-contenu`) prennent toute la largeur : mesuré le 25/11/2026 sur 60 routes à 1920 px, seul ce module faisait exception.
- **Règle** : (1) ne jamais donner à un module un plafond de largeur propre : il suit la largeur commune (les paragraphes sont déjà plafonnés à 52 em par la règle commune) ; (2) quand on ajoute un élément à une grille, relire ses colonnes : quatre éléments = quatre colonnes sur grand écran, 2 x 2 en dessous, jamais trois puis un ; (3) avant de passer à quatre colonnes, mesurer le débordement à 1440 px (le bloc vidéo d'« Explorer les métiers » mesure 361 px, d'où un seuil à 1700 px pour lui, 1400 px pour « Bien utiliser l'IA »).

## 9.224 Deux fichiers qui déclarent le même nom global s’écrasent en silence ; une mesure sur une route fermée mesure l’accueil (25/11/2026)
- Symptôme : les chemins « Modèles » et « Écrire » de « Bien utiliser l’IA » plantaient à l’ouverture (`_buiaP._buiaNorm is not a function`), sans que les 3793 tests ni le balayage téléphone des 68 routes ne le voient.
- Cause : `papierLogique.js` déclarait `var _buiaP` (un objet) et `modelesUi.js`, chargé après, déclarait `function _buiaP()` : la seconde déclaration remplace la première sans aucune erreur au chargement. Les tests Node chargent les fichiers un par un, jamais ensemble. Et les routes des modules encore fermés (BUIA_OUVERT, CQCPM_OUVERT, ouverts seulement sur localhost) renvoient à l’accueil sur le site de mesure : le balayage « 0 anomalie » mesurait l’accueil pour elles.
- Règle : (1) tout nom écrit en début de ligne (`function X`, `var X`) est global : le préfixe du module ne suffit pas, il faut aussi un nom différent par rôle (`_buiaPartageUi` pour la fonction d’écran, `_buiaP` pour l’objet de logique) ; `tests/nomsGlobauxUniques.test.js` lit `index.html` et refuse toute nouvelle collision (deux anciennes sont listées avec leur raison : `MOTS_VIDES_RECHERCHE_ERIP` et `_mepRerendre`) ; (2) pour mesurer un module fermé, l’ouvrir d’abord (le balayage `npm run telephone:modules` pose `BUIA_OUVERT`, `CQCPM_OUVERT`, `MESCOMP_OUVERT`) et vérifier que le titre de la page est bien celui du module.
- Récidive le 26/11/2026, dans UN SEUL fichier (`modules/mon-plan/logique.js`) : en corrigeant la lecture des « si… alors… », Claude a déclaré une seconde `function _mplMinuscule`, qui a remplacé la première sans erreur ; la demande envoyée à l’assistant disait alors « Plusieurs moments par semaine » avec une majuscule. `nomsGlobauxUniques` ne voit pas un doublon à l’intérieur d’un même fichier, et les tests ne couvraient qu’un seul choix de temps. Vu en relisant la demande du second essai réel. Règle : avant de nommer une fonction, chercher ce nom dans le fichier ; `tests/monPlanLogique.test.js` refuse désormais tout doublon dans les fichiers de « Mon plan » et vérifie les trois choix de temps.

## 9.225 Un renvoi écrit vers un autre chemin cite son titre actuel, et un film ou une capture se regarde avant d'être posé (2026-11-25)
Symptôme : en filmant le chemin « Écrire ma propre demande », l'écran « Garder mes demandes » disait « au chemin « Mes modèles » », alors que ce chemin s'appelle « J’ai un papier ou une situation » depuis son renommage. Cause : le titre était recopié en dur dans `data/buiaLibreTextes.js`. Règle : tout texte qui renvoie vers un chemin ou un écran cite le titre lu dans la donnée (ou un test compare les deux, ici `tests/bienUtiliserIaPresentation.test.js`), et les films se regardent image par image (planche de six images par film) AVANT de les installer : c'est le film qui a révélé l'écart que les tests ne voyaient pas. Un texte corrigé après le tournage impose de rejouer le film concerné.

## 9.228 Sur iPhone, un champ de saisie de moins de 16 px fait zoomer la page (2026-11-25)
- **Symptôme** : à l'ouverture du clavier, la page s'agrandit et se décale, et la personne ne sait pas revenir. Invisible dans un navigateur d'ordinateur et dans la mesure des cibles à 44 px.
- **Cause** : des champs et listes à 14 px (classes Bootstrap et styles de modules).
- **Règle** : sur téléphone, tout champ de saisie, liste ou zone de texte fait 16 px au moins ; la mesure partagée `scripts/rendu/mesureTelephone.js` le contrôle (`champsPetits`). Un nouveau champ n'a rien à faire de spécial : la règle de fin de `css/style.css` s'en charge.

## 9.229 Une mesure sans saisie ne voit pas ce que la personne écrit (2026-11-25)
- **Symptôme** : tous les balayages téléphone étaient à zéro défaut, et pourtant une adresse web ou un mot très long tapé dans un champ élargissait la page de 375 px à 786 px ; des boutons de réponse de 40 px n'apparaissaient qu'au fil d'une carte.
- **Cause** : les balayages touchent les boutons mais ne remplissent rien ; les écrans qui dépendent de ce qui est écrit, et les boutons qui n'existent qu'à l'étape suivante d'une carte, restaient invisibles.
- **Règle** : pour un module qui reçoit du texte, rejouer ses écrans avec des champs remplis (texte long, adresse, mot très long) et le clavier ouvert (`npm run telephone:modules -- --saisies`, `a.remplir()` et `a.clavier()` dans le protocole). Une grille repliée en une colonne a besoin de `min-width: 0` sur ses enfants, sinon un mot long l'élargit.

## 9.227 Une interdiction écrite dans un prompt ne se garantit pas : le code la double (2026-11-25)
- **Symptôme** : dans « Ma lecture », un passage mis de côté par la personne était quand même recommandé par l'assistant (« vous pourriez compléter cette lecture par le questionnaire »), deux fois sur trois dans les essais réels, y compris après avoir renforcé la règle du prompt.
- **Cause** : l'assistant suit une consigne la plupart du temps, pas toujours ; une phrase de conclusion ou de « ce que la lecture ne voit pas » lui échappe.
- **Règle** : toute interdiction qui protège la personne (passage mis de côté, goût ou émotion prêtés) reçoit, en plus du prompt, un garde-fou dans le code, testé (`synAnalyserLecture(texte, misDeCote)` retire les phrases qui parlent d'un passage mis de côté). Le prompt réduit la fréquence, le code garantit. Un essai réel ne se juge jamais sur un seul passage : rejouer le même cas au moins deux fois.

## 9.230 Un audit de placement se fait sur l'écran réel de chaque module, pas sur une page supposée (2026-11-25)
- **Symptôme** : pour harmoniser les vidéos entre modules, un tableau a été présenté disant que « Créer, Reprendre et la version rapide n'ont pas de film sur leurs cartes de choix » et une règle « aucun film sur les tuiles » a été proposée puis validée. Le rendu réel montrait l'inverse : dans ces trois modules, la carte de chaque chemin porte déjà son film (comme dans Explorer les métiers).
- **Cause** : le code de la page de dépôt a été lu à la place de celui de la page où la personne choisit son chemin, et le mot « présentation » a été pris pour une page différente des cartes.
- **Règle** : avant de proposer une règle commune d'affichage, ouvrir chaque module dans le navigateur et compter ce qui est réellement affiché (par exemple le nombre de films par carte de chemin avec un petit script sur la page), puis seulement présenter le tableau. Une règle validée sur un audit faux se reprend à zéro : le dire tout de suite.

## 9.231 Une consigne de prompt se vérifie par un nouvel essai, pas par sa seule présence (2026-11-26)
- **Symptôme** : deux corrections de « Bien utiliser l'IA » écrites le 26/11/2026 n'ont rien changé au premier nouvel essai avec ChatGPT : la règle « garde les références » dans la liste finale (article 4 encore retiré) et « le total doit être égal à la durée » (125 minutes annoncées 120).
- **Cause** : une règle générale en fin de prompt pèse peu face à la consigne principale (« réécris plus simplement ») ; une demande de résultat (« total égal ») ne force pas l'assistant à faire le calcul.
- **Règle** : placer la consigne dans le bloc de la tâche elle-même et la rendre vérifiable (« recopiées mot pour mot », « addition écrite en chiffres, vérifie-la et corrige ») ; après toute correction de prompt, refaire l'essai du cas qui a échoué avant de dire « corrigé ». Les essais peuvent être faits par Claude avec ChatGPT sans compte (navigateur intégré, textes fictifs). Juger la mise en forme sur le texte brut, pas sur l'affichage : l'écran de ChatGPT colle deux lignes séparées par un seul retour (signature du modèle 1 crue fautive le 26/11/2026 alors qu'elle était juste).

## 9.232 « Contrôler les rayons » voulait dire relire chaque fiche sur sa source, pas chercher l'effet des textes du mois (2026-11-27)
- **Symptôme** : au lot 5 de la veille complète, j'ai annoncé « lot 5 fini » pour 19 rayons après avoir seulement cherché ce que les textes de novembre changeaient aux fiches, plus 4 fiches reportées. Denis attendait que chaque fiche des 19 rayons soit relue une par une sur ses sources, pour être mise à jour.
- **Cause** : j'ai réduit seul le périmètre (« vérifiées après le 15/10, donc récentes ») et je ne l'ai dit qu'en fin de compte rendu, au lieu de le demander avant ou de faire tout le travail. Même famille que la 9.97 : rendre la main avec un périmètre plus petit que la demande.
- **Règle** : dans une veille complète, « contrôler » = ouvrir chaque fiche et ses sources, comparer dates, montants, durées et dispositifs. Une date de vérification récente n'est pas une raison de sauter une fiche. Si je pense qu'un périmètre plus petit suffit, je le propose à Denis avant de commencer, jamais après coup.

## 9.233 Des propositions déposées hors du calendrier de l'outil doivent rester visibles et versables (2026-11-27)

**Symptôme** : Denis voit 18 propositions sur 182. **Cause** : Claude a déposé des propositions pour tous les rayons, mais l'outil n'affichait que celles des rayons prévus ce jour-là ; le contrôle disait « Rien à corriger » sans vérifier ce que l'écran allait montrer. **Règle** : après un dépôt hors calendrier (veille complète, rattrapage), vérifier que l'onglet affiche bien chaque fichier avec son bouton ; tout défaut de l'outil se corrige dans le même passage et l'outil doit montrer lui-même la situation (consigne 623).

## 9.234 Un avertissement « chiffre repéré » ne se règle pas en vidant la phrase (2026-11-27)

**Symptôme** : le mot « Prime » a perdu « un mois » dans « disparaître d'un mois à l'autre », et a reçu une fausse ligne de chiffres « Prime de fin d'année : un mois ». **Cause** : le détecteur prenait une tournure pour une durée ; l'avertissement a été « réglé » en déplaçant les mots vers un bloc, sans source qui les donne. **Règle** : devant un avertissement de chiffre, se demander d'abord si c'est un vrai fait à suivre ; une tournure (« d'un mois à l'autre », « un jour ») se corrige dans le détecteur, jamais en abîmant la phrase. Toute ligne d'un bloc de chiffres doit se lire telle quelle sur sa source.

## 9.235 « Relue sans écart » alors que la source disait autre chose (2026-11-27)

**Symptôme** : la fiche « suivi médical » a été notée « relue sans écart » pendant la veille complète, alors qu'elle donnait le rythme du suivi renforcé (quatre ans, visite intermédiaire à deux ans) pour la visite d'information et de prévention ; sa propre source dit « cinq ans » (trois ans pour certains salariés). Trouvé l'après-midi en relisant le Lexique, qui avait la même erreur. **Cause** : la relecture a cherché si les chiffres de la fiche apparaissaient sur la page (« 4 ans » et « 2 ans » y figurent, pour le suivi renforcé), sans vérifier qu'ils s'y rapportaient au même dispositif. **Règle** : un chiffre retrouvé sur la page ne suffit pas ; lire la phrase de la source qui le porte et vérifier qu'elle parle du même dispositif, du même public et de la même période. Quand une erreur est trouvée dans le Lexique, chercher la même phrase dans les fiches (et l'inverse).

## 9.236 Une feuille à appliquer qui nomme un écran inexistant de l'outil (2026-11-27)

**Symptôme** : Denis n'a pas trouvé l'endroit où appliquer la feuille « Près de chez moi » : elle disait « onglet « Près de chez moi », « Test du mois » », qui n'existe pas dans l'outil de veille. Le bon chemin est « Mise à jour », puis « Chaque mois », puis l'encadré « Le test des adresses ». **Cause** : Claude a nommé l'écran de mémoire, d'après le nom du module de l'application, sans ouvrir `outils/veille.html`. **Règle** : toute feuille ou consigne qui envoie Denis dans un écran de l'outil donne le chemin exact des boutons (carte de l'accueil, puis sous-menu, puis encadré), relu dans `outils/veille.html` avant d'être écrit.

- **Recensement : plusieurs magasins d'une même entreprise déposés en fiches séparées (28/11/2026)**. Symptôme : 20 fiches de Limoges marquées « Doublon possible » par l'outil de veille. Cause : le script de recensement créait une fiche par établissement. Règle : toute fiche déposée dans le sas réunit les établissements d'une même entreprise (même SIREN, même nom) en une seule fiche, dès l'écriture ; ouvrir le sas dans l'outil de veille après chaque dépôt pour voir ce qu'il signale.

- **Page de Denis rechargée par erreur dans le navigateur intégré (28/11/2026)**. Symptôme : Claude a lancé un rechargement sur l'onglet de l'application où Denis cliquait, croyant viser l'onglet de l'outil de veille, qui avait été fermé. Cause : aucun contrôle de l'onglet actif avant d'agir. Règle : avant toute action dans le navigateur intégré, lister les onglets et viser l'onglet par son identifiant ; ne jamais recharger un onglet que Denis utilise.
- **Recensement : contrôle des franchises trop large, puis resserré (28/11/2026)**. Un nom porté par plusieurs entreprises en France ne prouve pas une franchise (« Le Troquet », « Chez Fred » sont des noms courants). Règle : n'écarter comme réseau que le même nom porté par une grande entreprise ou par une entreprise d'au moins 10 établissements ouverts.
- **Recensement : adresse protégée passée malgré le statut « diffusible » (28/11/2026)**. Symptôme : une pharmacie de Coulounieix-Chamiers proposée avec l'adresse « [protégé] ». Cause : le répertoire marquait l'établissement « diffusible » mais masquait son adresse ; le script ne regardait que le statut. Règle : toujours contrôler aussi le contenu de l'adresse (« protégé », « [ND] », « non diffusible ») ; la fiche est écartée. Et chaque correctif de script écrit par le shell avec des antislashs se relit ligne par ligne avant de relancer (récidive de la 9.90 deux fois ce jour : la règle écartait toutes les fiches).
- **Recensement : doublons cachés sous un nom de société (28/11/2026)**. Symptôme : des fiches du sas étaient en réalité un magasin déjà connu sous son enseigne (Weldom, Monoprix, une agence Senior Compagnie, l'ADMR Dordogne) ou l'exploitant d'une enseigne nationale (supermarchés en « -dis », drives, restauration rapide de zone commerciale). Cause : le répertoire officiel donne le nom de la société, pas celui de l'enseigne ; le contrôle par SIRET et par nom ne les voit pas. Règle : après chaque lot, contrôler aussi la même adresse et les noms qui en commencent un autre (`doublons.js`), relire chaque groupe, et écarter le magasin d'au moins 10 salariés en zone commerciale exploité sous un simple nom de société.
- **Pages de recrutement : deux enseignes fusionnées à tort (28/11/2026)**. Symptôme : la publication des pages d'offres refusée (test « une seule source ») pour la Caisse d'Épargne et Free Dom. Cause : pour regrouper les pages partagées, Claude comparait les adresses sans leur partie « ?… » ; or sur un site de groupe (BPCE, Zéphyr) c'est justement ce paramètre qui choisit l'enseigne. Règle : deux adresses ne sont « la même page » que si elles sont identiques, paramètres compris ; et avant de déposer un lot dans un sas, simuler sa publication (lignes datées ajoutées au registre, `npm test`, puis registre remis).
- **Numéro « tiré du nom » proposé pour des restaurants (28/11/2026)**. Symptôme : « 116 » et « 165 » proposés comme numéros en « Prête : un clic » pour deux restaurants de Limoges qui portent ces noms (leur adresse). Cause : la règle « Le 115 » (le nom est le numéro court) s'appliquait aussi aux employeurs. Règle : un numéro court tiré du nom ne vaut que pour une structure (`veilleSansNumero.js`), jamais pour un employeur.
- **Vérification de numéros : la recherche web de Claude rendait des résumés inutilisables (29/11/2026)**. Symptôme : sur les 107 numéros « pas encore cherchés » (consigne 633), l'outil de recherche web de Claude renvoyait des résumés en anglais, souvent sans numéro, et s'épuisait vite (107 fiches laissées la veille faute de quota). Cause : cet outil résume les résultats au lieu de montrer les extraits des pages. Règle : pour vérifier des numéros, chercher dans le navigateur intégré avec la version simple de DuckDuckGo (html.duckduckgo.com/html/?q=...) et lire les extraits, puis ouvrir la page officielle ou publique (site de l'organisme, page de la commune, Onisep, réseau de l'enseigne) et en relever les numéros avant de conclure. Les pages de communes qui listent leurs commerces et artisans (Coulounieix-Chamiers, Bergerac, Rilhac-Rancon, Bonnac-la-Côte) sont une bonne source, comme les listes d'associations des mairies (consigne 637).
- **Sas des téléphones : trois enseignes à plusieurs établissements déposées avec le numéro d'un seul site (29/11/2026).** Symptôme : à la relecture des 71 numéros du sas, Groupe Parot, Camille Albane et Groupe Faurie Renault portaient le numéro d'une seule concession ou d'un seul salon. Cause : le premier dépôt de la journée n'avait pas comparé le type et le nombre d'adresses de la fiche. Règle : avant de déposer un numéro, lire la fiche du registre ; type « enseigne » ou plusieurs adresses = jamais dans le sas, sauf numéro du siège clairement indiqué, et dans ce cas jamais en « Prête : un clic ». Aussi : un numéro peut être dans un bloc replié de la page, lire le texte complet (textContent) avant de conclure qu'il manque.

## 9.237 Un renommage de mots visibles casse les scénarios de test des parcours (2026-11-30)

**Symptôme** : la première recette complète des parcours (axe 2, consigne 638) a donné 78 écarts, dont 76 étaient de fausses alertes : les scénarios cherchaient « PARCOURS 1 » et « VOIE 1 » alors que l'application dit « Chemin » depuis le 23/11/2026 (commit `1dbad8e2`). Le scénario ne trouvait plus le bouton, plantait ensuite en cascade (« PAS DE ZONE DE COLLAGE ») et le rapport accusait l'application. Même cause pour le mot « IA » du module « Bien utiliser l'IA », dérogation décidée par Denis que le contrôle ne connaissait pas.
**Règle** : quand un mot visible est renommé (boutons, titres), `grep` ce mot dans `scripts/parcours/` (protocole et `parcours_smoke.js`) et corriger les scénarios dans le même commit ; lancer `node scripts/recette/lancerRecette.js --parcours <les parcours du module>` avant de conclure. Un écart en cascade (plusieurs ECART après un premier « ABSENT ») est d'abord un scénario périmé, à vérifier avant d'accuser l'application.

## 9.238 Un fichier importé se vérifie AVANT de remplacer l'état de l'application (2026-11-30)

**Symptôme** : l'import d'une disquette modifiée à la main (dossier devenu du texte, historique devenu du texte, page nommée `__proto__`) remplaçait la session en cours puis plantait en silence (`historiquePages.push is not a function`, `routes[route] is not a function`). Trouvé par l'essai de sécurité de la recette finale (axe 5, consigne 638).
**Règle** : tout fichier ou texte venu de l'extérieur (disquette, réponse collée, stockage du navigateur) a sa forme vérifiée avant d'être mis à la place de l'état courant, avec un message simple en cas de refus. Une valeur qui sert de clé (`routes[x]`) se contrôle avec `hasOwnProperty` (`routeExiste`), jamais avec `routes[x]` seul. Le prochain import de ce genre se rejoue avec `node scripts/recette/essaiSecurite.js`.

## 9.239 Un composant partagé peut être câblé à deux endroits : tester CHAQUE page qui l’affiche (2026-11-30)

**Symptôme** : la question « Où sera lue votre lettre ? » s’affichait sur la page « Préparer » de la lettre avec l’assistant, mais les boutons ne répondaient pas. Trouvé seulement par l’essai réel du deuxième chemin (consigne 641), pas par le premier.
**Cause** : le composant de style est rendu par `contenuRectangleStyleCV` et câblé par `wireRectangleStyleCV`, SAUF sur cette page qui recopie son propre câblage (`data/metiers.js`, bloc 4 de `_coLettreRendreDepot`).
**Règle** : avant de dire qu’un réglage ajouté à un composant partagé fonctionne, `grep` toutes les pages qui le rendent ET leur câblage (chercher aussi les `querySelectorAll` sur ses attributs `data-...`), puis l’essayer à la main sur chacune. Le câblage nouveau se met dans une fonction unique appelée des deux côtés (`cablerQuestionPlafondLettre`).

## 9.240 Un contrôle automatique qui signale beaucoup d'écarts identiques : vérifier le contrôle avant de croire l'application (2026-11-30)

**Symptôme** : la simulation du clavier ouvert sur tous les écrans a annoncé 25 écarts (« champ couvert par la barre du bas ») et je les ai présentés à Denis comme un vrai défaut à trancher. 23 étaient faux, les 2 autres aussi.
**Cause** : le contrôle (`controleClavier`, `scripts/rendu/mesureTelephone.js`) comptait comme visibles des champs placés dans un bloc replié (`<details>` fermé, que le navigateur ne dessine pas et vers lequel il ne défile pas) et des champs de la page situés derrière une fenêtre ouverte (couverts par conception).
**Règle** : devant une série d'écarts tous du même type, en ouvrir UN à la main (capture d'écran, mesures du champ et de ce qui le couvre) AVANT de les annoncer comme défaut. Un contrôle qui compte un champ « visible » doit utiliser `checkVisibility()` et ignorer ce qui est derrière une fenêtre modale.

## 9.241 Un module qui cherche à l’aveugle des fichiers possibles remplit la console d’erreurs 404 (2026-11-30)

**Symptôme** : à chaque démarrage, 9 erreurs « 404 File not found » dans la console, puis 4 de plus à l’ouverture de « Comprendre les chiffres ». Denis a vu les erreurs alors qu’il avait mis les contenus à jour.
**Cause** : « Comprendre le cadre » et « Comprendre les chiffres » demandaient chaque mois ou chaque année possible (24 mois, 8 trimestres, 5 années) et gardaient ceux qui répondaient. Un choix de conception ancien (« le nom du fichier fait foi, un 404 est sans conséquence »), noté comme attendu dans les documents. Sans effet visible pour les personnes, mais bruit permanent qui masque les vraies erreurs.
**Règle** : ne jamais chercher des fichiers en essayant des noms. Lire une liste des fichiers qui existent (`digests.json`, générée par `scripts/genererManifesteDigests.js`, vérifiée par `tests/manifesteDigests.test.js`) puis ne demander que ceux-là. Une liste à maintenir à la main finit périmée : elle est générée, régénérée par l’outil de veille, et un test échoue si un fichier est ajouté sans elle.

## 9.242 Dire « aucun bug ouvert » sur une simple recherche de texte (2026-12-01)

**Symptôme** : le rapport de recette du 30/11/2026 affirmait « aucun statut autre que corrigé » dans le registre des bugs, alors que trois entrées étaient non résolues ou partielles (CV sur 2 pages à l'impression, métiers peu pertinents, double collage).
**Cause** : recherche de mots (« OUVERT ») dans un registre où les statuts sont écrits en toutes lettres et de façon variée (« NON corrigé », « PARTIELLEMENT CORRIGÉ », « RESTE »).
**Règle** : pour dire qu'un registre est vide de points ouverts, le lire en entier (au moins les titres et les statuts de chaque entrée), jamais conclure d'une recherche de texte ; le rapport écrit « relu en entier le » avec la date, ou « non vérifié ».

## 9.243 Un module défini par sa SIMPLICITÉ reconstruit à partir des composants du module voisin (2026-12-01)

**Symptôme** : « Directement aux modèles de CV » devait être le chemin le plus court (CV ou JSON en entrée, mise en page en sortie). Il est devenu une copie de « Reprendre mon CV » : cinq parties à remplir, page « Vos informations » avec chaque rubrique, questions à préciser, lignes orange, offre d'emploi, choix du nombre de CV. Denis : « le concept était trop simpliste et on a cherché trop à le compliquer ».
**Cause** : à chaque étape on a réutilisé le composant du module voisin (bonne règle « une source de vérité ») sans se redemander si l'écran servait la promesse du module. La maquette validée contenait déjà ces écrans : valider une maquette ne prouve pas qu'elle respecte l'idée de départ.
**Règle** : pour un module qui se définit par ce qu'il fait de MOINS qu'un autre, écrire d'abord en une phrase la liste de ce qu'il ne fait PAS, et retirer de la maquette tout écran qui n'y est pas justifié par la promesse du module (entrée, sortie, rien entre les deux). Réutiliser un composant, oui ; réutiliser une étape du parcours voisin, non. Une fonctionnalité qui ajoute du code pour un cas rare (contradictions entre CV) se règle d'abord par la consigne donnée à l'assistant, pas par de l'interface.

## 9.244 Se fier à une phrase du registre vieille de trois semaines sans la remesurer (2026-12-01)

**Symptôme** : le registre des bugs disait que rien n'avertissait la personne à l'ouverture d'un CV très rempli en « Rectangles arrondis » ; la piste de travail en découlait (ajouter un avertissement). La mesure du jour a montré que le message jaune de la consigne 265 s'affichait déjà dès le choix du modèle : la vraie question était le débordement lui-même.
**Cause** : la phrase datait d'avant la fin de la consigne 265 et n'avait pas été corrigée ensuite.
**Règle** : avant de planifier à partir d'une ligne du registre, la remesurer sur l'application réelle ; corriger la ligne dans le même passage quand elle est périmée.

## 9.245 Dire « je ne peux pas tourner une vidéo » alors que la chaîne existe déjà dans le dépôt (2026-12-01)

**Symptôme** : à propos d'une vidéo sur la dictée, j'ai dit que je ne pouvais pas la tourner et que Denis devrait l'enregistrer. Faux : toutes les vidéos de l'application ont été faites par Claude, avec une chaîne décrite dans `docs/INVENTAIRE_VIDEOS_2026-11-07.md` (scénario écrit, navigateur piloté avec curseur dessiné et vrais clics, voix synthétique, sous-titres `.vtt`, assemblage).
**Cause** : réponse donnée de mémoire, sans relire l'inventaire des vidéos ni le plan des vidéos.
**Règle** : avant de dire qu'on ne sait pas ou ne peut pas faire quelque chose, chercher dans `docs/` (grep « vidéo », « outil », « chaîne ») si une décision ou une chaîne existe déjà. Ce que Claude ne peut vraiment pas filmer : les sites d'autres services sans accord de Denis, et l'interface du système d'exploitation (la barre de dictée de Windows, du Mac ou du téléphone), qui n'est pas dans le navigateur piloté.

## 9.245 Une tolérance de mesure plus large que la limite réelle de l’impression (2026-12-01)

**Symptôme** : « Bandeau diagonal » s’imprimait sur 2 pages alors que l’aperçu et le resserrage le jugeaient « tenant sur une page ».
**Cause** : le resserrage accepte 2 px de trop, l’impression n’en accepte aucun : ces 2 px, pris dans le blanc du bas, ouvraient une 2e page vide.
**Règle** : une mesure d’aperçu avec tolérance ne prouve pas l’impression (voir le registre, 07/10/2026) ; tout seuil « tient sur une page » se vérifie par l’impression réelle (`scripts/rendu/imprimerReel.js`, tous les modèles), et on simule la bande limite (feuille de 1 à 2 px de trop) avant de dire qu’une famille de modèles est sûre.

## 9.246 `git commit -- <chemins>` prend l’état du disque, pas la suppression préparée (2026-12-01)

**Symptôme** : voulant retirer 45 fichiers du suivi (`git rm --cached`), le commit avec les chemins a enregistré leurs modifications au lieu de leur retrait ; les fichiers restaient suivis.
**Cause** : `git commit -- <chemins>` valide le contenu actuel de ces chemins sur le disque et ignore ce qui est préparé dans l’index.
**Règle** : pour retirer des fichiers du suivi, `git rm -r --cached`, contrôler `git diff --cached --name-only` (rien d’autre de préparé par une autre session), puis `git commit` SANS chemins ; vérifier ensuite `git ls-files <dossier>`.

## 9.247 La voix lit en anglais un mot qu'elle prend pour de l'anglais (2026-12-02)

**Symptôme** : au début du film de Candidature express, la voix disait « Candidature anne express » avec un accent anglais (Denis l'a entendu, aucun test ne pouvait le voir).
**Cause** : le moteur de voix (Kokoro, phonémisation espeak) bascule en anglais sur les mots qu'il croit anglais (« express », « web », « rythme », « d'aujourd'hui »), même au milieu d'une phrase française. Le texte écrit et les sous-titres étaient corrects.
**Règle** : dans `docs/video_presentation/court/voix_court.py`, ces mots sont réécrits « comme ça se dit » (liste `PRON`) et le script affiche « ATTENTION : un mot est lu en anglais » si les phonèmes contiennent `(en)`. À chaque nouveau scénario, lire cette alerte ; ajouter le mot à `PRON` plutôt que de réécrire la phrase affichée.

## 9.248 Les films effacent les fonds très clairs (plage de couleurs de la vidéo mal déclarée) (2026-12-02)

**Symptôme** : dans le film, les puces des tuiles de l'accueil n'avaient plus leur fond bleu grisâtre (tous les fonds très clairs devenaient blancs, les bleus vifs devenaient plus crus), alors que l'application les montre. Plusieurs séances l'avaient cherché du côté des animations, sans résultat.
**Cause** : les images de tournage sont des JPEG en plage complète (0 à 255) ; le film était écrit en « yuvj420p » (plage complète) alors que les navigateurs lisent une vidéo avec la plage de télévision (16 à 235) : tout ce qui dépasse 235 devient blanc pur. Mesuré dans le navigateur : puce #edf4ff lue (255, 255, 255) dans l'ancien film, (237, 243, 253) dans le film corrigé. Les 3 films de Candidature express et tous les films d'avant sont concernés.
**Règle** : tout film est écrit en plage de télévision, étiquetée (`yuv420p`, `color_range tv`, matrice bt709), ce que fait maintenant `docs/video_presentation/court/fabriquer.js` pour les images filmées. Après un rendu, mesurer UN pixel clair connu dans un navigateur (dessiner l'image de la vidéo dans un canvas et lire la couleur d'une puce) : il doit valoir (237, 243, 253) et non du blanc. Ne jamais chercher une différence d'affichage dans le code de l'application avant d'avoir comparé la couleur réelle d'un pixel du film.

## 9.249 Une date écrite de tête au lieu de la date système (2026-12-02)

**Symptôme** : plusieurs documents du chantier vidéos (consignes, état, journal, règles de langage visuel, commentaire de test) portaient « 03/12/2026 » alors que la date réelle de la machine et des commits était le 02/12/2026.
**Cause** : la date a été déduite de la suite des séances au lieu d'être lue sur la machine.
**Règle** : avant d'écrire une date dans un document, lancer `date +%Y-%m-%d` et recopier le résultat ; après une longue séance, relire les dates écrites dans la journée. Corrigé le 02/12/2026 dans les six fichiers touchés.

## 9.250 Une tâche de veille marquée « faite » toute seule dès la première réponse collée (2026-12-02)

**Symptôme** : la veille de la semaine est passée « à jour » (et a disparu de « À faire maintenant ») alors que Denis n'avait collé que la réponse de ChatGPT, pas celle de Perplexity, et n'avait pas ouvert les sites non lus. La date `veille` de `outils/passages.json` est passée de 2026-11-23 à 2026-12-02 sans qu'il l'ait demandé.
**Cause** : `sauver()` appelait `noterPassageDe()` à chaque réponse enregistrée ; il suffisait d'une seule réponse utilisable et non coupée pour écrire la date du jour.
**Règle** : jamais d'état « fait » déduit d'un événement intermédiaire (un collage, un enregistrement). Un passage est fait quand la personne le dit (bouton « Terminé »). Tant que ce n'est pas dit, la tâche reste visible, en « en cours », avec ce qui manque. Corrigé le 02/12/2026 dans `outils/veille.html` (bouton « Terminé », état « en cours »).

### 9.251 Un test qui lit la vraie date du jour casse au changement de jour (03/12/2026)
**Symptôme** : `npm test` rouge le lendemain sans aucun changement de code : le test « une fiche relue sans changement fait avancer la date des mots » attendait 2026-12-02 et recevait 2026-12-03.
**Cause** : le test injectait l'heure par l'option `maintenant`, mais le dépôt de l'outil lit la date par l'option `aujourdhui` ; la date réelle du jour passait donc au travers.
**Règle** : tout test qui vérifie une date injecte la date par l'option que le code lit réellement (`aujourdhui`), jamais par une autre qui n'a pas d'effet. Corrigé dans `tests/chiffresLexiqueSas.test.js`.

### 9.252 Des accents graves dans une commande entre guillemets sont exécutés par le shell (03/12/2026)
**Symptôme** : en écrivant un texte de document avec des noms de fichiers entre accents graves dans une commande `node -e "..."` entre guillemets doubles, le shell a tenté d'exécuter ces noms comme des commandes (un fichier du dépôt a même été lu comme un script) et le texte écrit est parti sans ces noms (« Détail dans  (699...) »). Aucun dégât cette fois, mais le texte du document était faux.
**Cause** : dans des guillemets doubles, les accents graves déclenchent une substitution de commande.
**Règle** : jamais de texte contenant des accents graves, des `$` ou des barres obliques inverses dans une commande `node -e "..."` : écrire un petit fichier script (outil d'écriture, dans le dossier de travail temporaire) puis l'exécuter ; relire le texte écrit avant de commiter.

### 9.253 Un audit « zéro régression » a oublié ce qui se cachait dans l'écran à retirer (03/12/2026)
**Symptôme** : l'audit des anciens écrans de lecture listait six fonctions à reprendre, mais le retrait du balayage a révélé deux oublis : le bouton « Verser les changements dans le sas » (qui permet à Denis de verser sans Claude) et les trois réglages de période (durée, mois, nom) dont dépendait déjà l'onglet de remplacement.
**Cause** : l'audit a comparé les fonctions de LECTURE, pas ce que l'onglet de remplacement empruntait en silence à l'ancien écran (champs de formulaire lus par `balInfoCourant`) ni tous les boutons de l'écran.
**Règle** : avant de retirer un écran, lister (1) chaque bouton de l'écran, (2) chaque champ que le reste du code lit par son identifiant (`grep` de chaque `id` de l'écran dans tout le fichier), (3) chaque fonction qui écrit dans l'écran. Reprendre ou déplacer chacun, puis seulement retirer.

### 9.254 Un script de correction a coupé 348 lignes en s'ancrant sur un commentaire commun à deux fonctions (03/12/2026)
**Symptôme** : après un script de retrait, `git diff --stat` montrait 348 lignes de moins que prévu : une fonction voisine avait disparu.
**Cause** : l'ancre de début était un commentaire repris à l'identique devant deux fonctions ; le script a pris la première occurrence.
**Règle** : un script qui coupe du code vérifie que chaque ancre est UNIQUE (erreur sinon) et cherche la fin APRÈS le début ; relire `git diff --stat` avant de continuer, et revenir à l'état précédent (`git checkout`) au moindre écart.

### 9.255 Un bord décoratif collé au bord de la page laisse apparaître le blanc de la page (03/12/2026)
**Symptôme** : ligne blanche le long d'une colonne colorée à vagues (voir `ERREURS_ET_BUGS.md`, 03/12/2026). **Cause** : une forme de colonne dessinée « tout près de la page » rentre la couleur de 0 à 5 mm ; le fond blanc de la page se voit dans les creux. **Règle** : une forme dessinée sur un bord qui touche la page doit garder la couleur jusqu'au bord (rien en retrait) ; ne l'ondule que sur le bord qui touche du blanc DANS la page. Avant de proposer un nouveau « sens » d'une forme, regarder ce que le fond de la page laisse voir.

### 9.256 Un fond en image sur la colonne colorée rend le texte sombre : le contrôle de lisibilité ne le comprend pas (04/12/2026)
**Symptôme** : en ajoutant des bandes de teinte claire par un fond en dégradé répété sur le `::before` de la colonne, le texte de la colonne (nom, rubriques, pastilles) est devenu sombre sur fond bleu nuit, alors que ses couleurs calculées restaient « blanches ». **Cause** : `cvPdfLisibilite.js` lit le fond du `::before` ; un fond en image qui n'est pas un simple dégradé de deux couleurs lui est incompréhensible, il s'arrête et laisse des couleurs de texte d'un état précédent. **Règle** : ne jamais mettre un fond en image sur le `::before` de la colonne ; poser un décor annexe sur le `::after` de la page, derrière le texte, de moins de 30 px de large (que le contrôle ignore). Vérifier le rendu par une capture agrandie, pas seulement par les couleurs calculées.

### 9.257 Décrire un panneau d'après le code lu au hasard : deux variantes du même panneau existent (04/12/2026)
**Symptôme** : pour la maquette des films de réglages du CV, les repères de la frise nommaient « La page », « Les couleurs », « Le haut de la page », cartes qui n'existent pas dans le panneau PDF réel. **Cause** : ces noms venaient d'une fonction de `js/app.js` (panneau simplifié), alors que le PDF utilise `cvPdfCartesMaquette.js` (« Organisation du CV », « En-tête de CV », « Compétences »...). **Règle** : pour nommer ce que voit la personne, ouvrir l'écran réel au navigateur et lire ses titres, jamais déduire d'une seule fonction du code ; grep des deux variantes (simplifié / PDF) avant d'écrire un contenu de film ou d'aide.
**Deuxième cas, le même jour** : la maquette du grand aperçu dessinait l'ancien (`ouvrirGrandApercuPdf` : Style au hasard, pipette, volets) alors que l'écran vivant est `ouvrirPleinEcranMaquette` (barre du haut + colonne d'outils). Découvert en testant l'affichage téléphone. **Règle complémentaire** : un écran qui existe en deux versions (ancienne et vivante) se décrit uniquement d'après ce que le navigateur affiche, en l'ouvrant à la largeur d'ordinateur ET de téléphone, avant toute maquette.

### 9.258 Un texte d'aide qui affirme plus que ce que la page ou l'application fait, et une aide qui détruit la fenêtre de la personne (05/12/2026)
**Symptôme** : (1) la phrase « À quoi sert cette page » de « Votre objectif » promettait « changer de métier, trouver un stage » (l'application prépare des documents, elle ne trouve pas de stage) et finissait par « Rien n'est obligatoire » alors que « Continuer » reste bloqué tant qu'aucun objectif n'est choisi ; le même « Rien n'est obligatoire » était posé sous toutes les pages. (2) Cliquer l'ampoule sur une fenêtre sans aide dédiée (55 sur 73) la détruisait et faisait perdre la saisie. **Cause** : phrases écrites de mémoire, plus larges que les textes d'aide validés de la page ; et une règle « autre fenêtre ouverte, on la garde » codée seulement pour les 18 fenêtres étiquetées. **Règle** : (a) une phrase d'aide ne dit que ce que la page demande, avec ses propres mots validés, jamais « obligatoire » ou « rien n'est perdu » en général (un test le garde) ; ce que l'application NE fait pas (trouver un stage, confirmer un changement de métier) ne se suggère pas. (b) Avant de coder un cas particulier d'une primitive partagée, compter les cas réels (`grep` des appelants) et traiter le cas par défaut, pas seulement les cas nommés.


### 9.259 Une voix « par défaut » qui n'est pas la voix choisie : un oubli de réglage suffit à poser une autre voix (05/12/2026)
**Symptôme** : Denis exige la voix Kokoro partout dans l'application ; la chaîne de tournage prenait pourtant Piper « Tom » tant que `VOIX_MOTEUR=kokoro` n'était pas écrit à la main, et des fichiers de voix Piper traînent encore dans des dossiers de travail. **Cause** : le choix de Denis (consigne 679) avait été posé comme une option, pas comme le comportement normal. **Règle** : le choix validé par Denis est le défaut du code ; l'ancien moteur ne s'obtient que par un réglage explicite. Contrôle fait le 05/12/2026 : les 70 films posés sont issus de dossiers de travail dont toutes les voix sont en 24 000 Hz (Kokoro) ; les fichiers à 44 100 Hz restants sont de vieux restes non posés. Pour vérifier un film : lire la fréquence des fichiers `blocs/*.wav` listés dans son `blocs.json` (24 000 = Kokoro).

### 9.260 Une maquette bâtie sur le NOM d'une route : « se-tenir-informe-intro » n'est pas la page de la carte (06/12/2026)
**Symptôme** : la maquette de l'aide (consigne 717) montrait une « page de carte » Se tenir informé avec ses trois modules, validée par Denis ; au codage, la route `se-tenir-informe-intro` est l'introduction du module « Comprendre le cadre », et les six cartes de l'accueil sont des fenêtres (`ouvrirCarteAccueil`) où l'ampoule lançait la visite générique d'une fenêtre. **Cause** : l'audit avait lu le nom de la route et déduit une page de carte, sans ouvrir la carte dans le navigateur ni lire `ouvrirCarteAccueil`. **Règle** : avant une maquette qui parle d'un écran, l'ouvrir pour de vrai (clic, `pageActuelle`, fenêtre ouverte ou non) ; un nom de route ou de clé ne dit pas ce que la personne voit. Ici l'écart a été corrigé en mieux (les six cartes sont couvertes) et dit à Denis, mais il aurait dû être connu avant la maquette.

## 9.251 Un texte de film validé qui décrit autre chose que l'écran réel (2026-12-06)

**Symptôme** : trois phrases validées par Denis pour les films Nouveautés ne correspondaient pas à l'écran (« pastille rouge » alors qu'elle est orange ; « Tout voir » dans une partie qui n'a pas de « Voir les suivants » ; « la ligne le dit » alors qu'aucune ligne ne porte encore la mention). **Cause** : les textes ont été écrits depuis le code et la maquette, avant d'avoir joué les écrans réels. **Règle** : avant de faire valider les textes d'un film, vérifier chaque affirmation contre l'écran réel (compte, couleur, bouton, mention), ou le dire à Denis comme hypothèse ; et corriger le texte plutôt que l'écran quand l'écart est de pure description.

## 9.252 Un «  » écrit dans une chaîne Python normale devient un retour arrière (2026-12-06)

**Symptôme** : une règle de prononciation `r'Insee'` ajoutée à `voix_court.py` par un script Python ne s'appliquait pas ; le fichier contenait de vrais caractères « retour arrière ». **Cause** : le motif était passé dans une chaîne Python non brute. **Règle** : écrire un antislash avec `chr(92)` ou une chaîne brute, puis relire le fichier avec `repr` ou compter les caractères `` avant de lancer un tournage.

### 9.253 Un titre prévu « téléphone seulement » disparaît sur ordinateur sans que personne ne l'ait décidé
- Symptôme : sur ordinateur, la partie choisie dans Nouveautés ne s'écrivait nulle part ; seul le bouton, de couleur voisine des trois autres, la signalait. Cause : le titre de la partie était réservé au téléphone (consigne 418) et je l'ai gardé ainsi en refondant la page. Règle : une page qui change de contenu quand on choisit une partie affiche toujours le nom de cette partie, sur tous les formats (décision de Denis, 06/12/2026).

### 9.254 Annoncer « pas fait » d’après un titre de chantier jamais mis à jour (2026-12-06)
- Symptôme : deux travaux déjà codés (rappels vidéo par carte, film des propositions du Bilan) annoncés à Denis comme restant à faire. Cause : ligne ancienne de `ETAT_DES_CHANTIERS.md` reprise sans ouvrir le code ; des titres « EN COURS » ou « RIEN CODÉ » restaient après la fin du travail. Règle : vérifier dans le code avant de dire qu’une chose n’est pas faite (voir 9.23), et changer le titre du bloc dans le commit qui termine le travail.
- **Récidive du 26/12/2026** : « Au quotidien » annoncé en attente de la relecture de Denis, faite le 25/12 et notée dans le registre (« textes lus et jugés bons »). Cause : phrase reprise d'un résumé de séance sans relire la consigne. Règle : avant d'écrire « il reste » ou « cela attend votre accord », relire le statut dans le registre.

### 9.261 Créer une fonction sous un nom qui existait déjà (2026-12-06)
- Symptôme : sur « Vos informations » de « Un CV, plusieurs métiers », le clic sur une étape ramenait à la page 3 au lieu de la page choisie. Cause : la nouvelle fonction portait le nom d’une fonction écrite plus bas dans le même fichier, qui la remplaçait sans erreur ; aucun test ne charge cet écran. Règle : chercher le nom dans tout le dépôt avant de créer une fonction, puis cliquer réellement chaque nouveau bouton dans le navigateur et contrôler la page d’arrivée.

### 9.262 Un écran de décisions en série qui enregistre ligne par ligne (2026-12-07)
- **Symptôme** : Denis devait traiter le test des adresses site par site, avec un enregistrement (une à deux minutes de vérifications) à chaque fois, et a renoncé.
- **Cause** : l’écran avait été pensé pour une fiche, pas pour un lot ; ni lien direct vers le site ni recherche sur la ligne.
- **Règle** : une liste de cas à trancher se décide sur la ligne (ouvrir, chercher, choisir), avec un raccourci pour le groupe et un seul enregistrement à la fin. Se demander combien de lignes arrivent chaque mois avant de dessiner.

### 9.263 Faire soi-même une étape que l’écran propose encore à Denis, sans le lui dire (2026-12-07)
- **Symptôme** : Denis clique sur « Verser 5 propositions » et reçoit « Impossible de verser dans le sas ».
- **Cause** : Claude avait déjà versé au sas, mais le fichier de propositions restait affiché avec son bouton, et le refus « rien ne change » s’affichait comme une panne.
- **Règle** : quand Claude fait à la place de Denis une étape de l’outil, il dit quel bouton ne sert plus, et vérifie ce que l’écran affichera ensuite. Un refus « déjà fait » se dit comme tel, jamais comme un échec.

### 9.264 Écarter un outil sans l’avoir essayé (2026-12-07)
- **Symptôme** : Claude annonce avoir fait la veille seul « ChatGPT n’étant pas connecté » ; le résultat n’a qu’une source.
- **Cause** : le bouton « Se connecter » a été pris pour un blocage, aucune question n’a été envoyée. ChatGPT répond sans compte.
- **Règle** : un service n’est dit indisponible qu’après un essai réel qui a échoué. Recherches de Claude : deux sources au moins (consigne 731).
- **Récidive le même jour** : info.gouv.fr dit « inaccessible » après le seul refus de la lecture automatique, et Denis envoyé le copier ; la page s’ouvre dans le navigateur de l’application. Avant de demander à Denis d’aller chercher une page, l’essayer dans ce navigateur.

### 9.265 Prendre le message de lancement d'un travail long pour son message de fin (2026-12-07)
- **Symptôme** : Claude annonce « le premier contrôle d'adresses est terminé, le second tourne » alors que le premier en était aux deux tiers.
- **Cause** : la seule ligne affichée (« ok, 3 registres ») était écrite au démarrage ; elle a été lue comme un résultat, sans regarder les fichiers.
- **Règle** : un travail n'est dit terminé qu'avec son bilan final ou l'arrêt du programme ; sinon dire « en cours ».

### 9.266 Un repère dessiné sur un `::after` déjà pris, et un téléphone essayé à une seule largeur (2026-12-07)
- **Symptôme** : le point rouge « son coupé » couvrait la roue sur téléphone ; deux boutons passaient l’un sous l’autre à 360 px alors qu’ils tenaient à 375 px.
- **Cause** : `::after` des boutons ronds sert de zone à toucher de 44 px sur téléphone (`min-width` hérité) ; les mesures ne portaient que sur 375 px et jamais avec le son coupé.
- **Règle** : avant de dessiner avec `::after` ou `::before`, `grep` du sélecteur dans tout le CSS ; un état (son coupé, badge) se regarde à l’écran sur téléphone ; un écran de téléphone se vérifie à 360 et 320 px, pas seulement à 375.

### 9.267 Un bouton « Revenir à ... » qui s'affiche mais ne ramène nulle part (2026-12-07)
- **Symptôme** : depuis le détail des prix, la fiche « chèque énergie » s'ouvrait, mais « Revenir à Comprendre les chiffres » disparaissait sans changer de page. Trouvé à l'essai, avant livraison ; la maquette avait le même défaut.
- **Cause** : `comprendreLeCadreOuvrirFiche` appelé sans son cinquième argument, la fonction de retour ; le libellé et la route suffisent à afficher le bouton, pas à le faire marcher.
- **Règle** : pour envoyer vers une fiche, passer la fonction de retour (avec `memoriserPositionPourRetour`), et cliquer le bouton de retour pendant l'essai, pas seulement le bouton d'aller. Une maquette « boutons câblés » se vérifie aller ET retour.

### 9.268 Déposer une mise à jour de fiche sans la phrase « Ce que j’ai changé » (2026-12-07)
- **Symptôme** : au moment de valider, l’outil de veille demandait à Denis d’écrire lui-même ce qui avait changé dans deux fiches préparées par Claude.
- **Cause** : le dépôt portait `maj_resume` mais pas de nouvelle ligne `revisions` ; le gabarit ne montrait aucune des deux et le contrôle ne les exigeait pas.
- **Règle** : toute mise à jour porte les deux phrases. Le gabarit les montre, le contrôle les exige, et l’outil en propose une si une réponse l’oublie.

### 9.270 Un essai complet qui ne dit rien avant la fin a été pris pour un essai bloqué (2026-12-08)
- **Symptôme** : `lancerEssais.js` coupé deux fois (le 07/12 et le 08/12) sans aucun résultat.
- **Cause** : 226 essais à la file, plus d’une heure, et rien n’est écrit avant la dernière ligne.
- **Règle** : lancer les essais un par un avec une limite de temps, en quatre morceaux en parallèle, avec une ligne écrite après chaque essai.

### 9.271 Une règle sur les réponses collées vérifiée seulement là où il y a une barre d’étapes (2026-12-08)
- **Symptôme** : la règle « revenir en arrière ne fait rien perdre » était annoncée partout, alors que « Affiner ma recherche » (Comprendre le cadre) et les chiffres vidaient tout.
- **Cause** : l’inventaire des parcours était parti des barres d’étapes.
- **Règle** : pour une règle qui porte sur ce que la personne saisit ou colle, inventorier par les zones de saisie et de collage des écrans atteignables.

### 9.269 Les contrôles téléphone ne regardaient ni la hauteur des boutons ni la marge de la barre du bas (2026-12-07)
- **Symptôme** : Denis voit « Voir mon résultat » sur deux lignes et des dizaines de boutons épais, alors que les balayages téléphone étaient verts.
- **Cause** : la mesure ne cherchait que les débordements et les cibles trop petites ; on avait même autorisé le passage à la ligne pour supprimer un débordement. La barre gardait les 3rem de marge de l’ordinateur.
- **Règle** : sur téléphone, un nom de bouton tient sur une ligne (deux au plus) ; avant d’autoriser un retour à la ligne, chercher d’abord la place perdue autour (marges), puis raccourcir le nom (B.84). Tout nouveau bouton se vérifie à 360 px.

### 9.272 Une maquette posée sur l’application montrait un instant l’ancien écran, et une couleur d’état oubliée sur une icône (2026-12-08)
**Symptôme** : Denis voit l’ancien filtre clignoter et se demande si l’application fera pareil ; la clepsydre « À venir » reste noire alors que l’étoile « Nouveau » est verte. **Cause** : la maquette redessinait avec un délai ; la couleur n’avait été donnée qu’à un seul des deux états. **Règle** : une maquette qui réécrit un écran le fait avant l’affichage (aucun délai), et on dit ce qui vient de la maquette ; une couleur d’état se contrôle sur tous les états et partout où leur icône apparaît.

### 9.273 Une maquette a retiré les étiquettes « Fiche mise à jour » et « Nouvelle fiche » sans le dire (2026-12-08)
**Symptôme** : au moment de coder, Denis constate que la couleur de mise à jour a disparu. **Cause** : en allégeant les cartes, la maquette a ôté des étiquettes existantes sans les citer dans la liste des changements. **Règle** : avant de montrer une maquette d’écran existant, faire l’inventaire de ce qui s’y affiche aujourd’hui et dire en toutes lettres ce qui disparaît.

### 9.274 Une barre de recherche vérifiée au repos seulement tombait à zéro de large sur téléphone (2026-12-08)
**Symptôme** : page Nouveautés, dès qu’on tapait un mot sur téléphone, le champ disparaissait sous « Tout réinitialiser » ; l’onglet « Nouveau » disait « Rien de nouveau » alors que c’était la recherche qui ne donnait rien. **Cause** : écran essayé sans recherche ni filtre. **Règle** : un écran à filtres se vérifie aussi avec une recherche tapée, un filtre actif et un onglet vide, à 375 px puis à 320 px en très gros caractères.

### 9.275 Le commit d’une conversation a emporté le travail non enregistré de l’autre (2026-12-08)
**Symptôme** : le style de la nouvelle page Nouveautés s’est retrouvé dans le commit « Vérification des parcours » (37917d96), sans son code. **Cause** : deux conversations écrivaient dans le même dossier ; un fichier ajouté en entier (`css/style.css`) prend aussi les lignes de l’autre. **Règle** : quand deux conversations partagent le dossier, regarder `git diff` du fichier avant de l’ajouter ; à la reprise, vérifier `git log -- <fichier>` avant de croire la passation.

### 9.276 Une couleur de bouton choisie sans relever celles de la page ni son importance (2026-12-08)
**Symptôme** : « Signaler » proposé en violet, déjà pris par la pastille « Fiche mise à jour », puis en framboise, qui attire plus l’œil que tout le reste. **Cause** : seules les quatre parties et les onglets avaient été regardés, pas les pastilles des fiches ; « plus visible » compris comme « le plus voyant ». **Règle** : avant de proposer une couleur, relever toutes celles de la page (pastilles comprises) ; un bouton secondaire se voit sans dominer : ni rouge ni teinte vive.

### 9.277 Onze contrôles automatiques décrivaient d’anciens écrans, repérés seulement en jouant les 226 essais (2026-12-09)
**Symptôme** : onze essais de `scripts/parcours/parcours_smoke.js` en échec alors que l’application était juste (« Voie » devenu « Chemin », vidéos déplacées, retour après une réponse sans repartir de zéro, cartes qui ne s’ouvrent plus d’office). **Cause** : à chaque changement d’écran voulu, l’essai qui le décrit n’a pas été mis à jour dans le même passage, et la suite complète n’était pas rejouée entre-temps. **Règle** : en changeant un écran, `grep` son texte ou son sélecteur dans `parcours_smoke.js` et `tests/`, et corriger l’essai dans le même commit ; rejouer la suite complète à chaque fin de chantier. Un échec se trie en rejouant le même essai sur la version d’avant : identique = essai en retard, pas régression.

## 9.253 Un drapeau d'essai laissé dans la page que Denis teste (2026-12-09)
**Symptôme** : « Revenir au choix simple » ne faisait rien pour Denis (la page se redessinait mais restait en panneau complet). **Cause** : l'essai rejouable `parcours_smoke.js` pose `window.__mepSansModeSimple = true` dans la page du navigateur intégré ; je l'avais laissé en place, puis Denis a testé dans cette même page. **Règle** : après tout essai automatisé dans le navigateur intégré, recharger la page (ou remettre les drapeaux `window.__...` à zéro) AVANT de dire à Denis de tester, et avant de conclure qu'un bouton est cassé, vérifier qu'aucun drapeau d'essai n'est posé.

Même passage (retour de Denis 09/12/2026) : l'en-tête « La mise en page » avait une flèche trompeuse (un clic redessinait toute la page sans rien replier, car la page rouvre toujours ce rectangle) : ouverte, elle n'a plus ni flèche ni clic ; « Revenir au choix simple » est devenu un bouton plein sur la ligne de « Aide ».

### 9.278 Une carte de choix abstraite placée avant tout résultat : « moins intuitif » (2026-12-09)
**Symptôme** : maquette « Formes géométriques sous le dé » (Aucune / Figures / Composition avant de toucher le dé) jugée moins intuitive par Denis. **Cause** : j’ai suivi le raisonnement (éviter la surprise) sans me demander si la personne comprend un choix de trois mots avant d’avoir vu un seul résultat. **Règle** : sur téléphone, on réagit à ce qu’on voit ; proposer un choix technique APRÈS un résultat visible (sur le CV tiré), pas avant. Maquette seule, rien codé.

### 9.279 Un défilé qui ne glisse pas à la souris, et 60 choix là où un tirage suffit (2026-12-09)
**Symptôme** : Denis ne pouvait pas faire défiler les images à la souris (volet en émulation téléphone : pas de barre, un glissement souris nâest pas un geste tactile) et trouvait la carte des formes moins claire que la maquette (images coupées au bord, 60 choix sur 281 px). **Cause** : maquette validée sur un défilé de 8 images, code livré avec 14 puis 60 ; jamais essayé à la souris dans le volet. **Règle** : tout défilé dâimages doit se faire glisser à la souris (glissement géré dans le code) et montrer sa barre ; sur téléphone, pas plus de trois choix visibles à la fois, le catalogue complet va derrière « Plus dâoptions » ; essayer chaque geste avec la souris dans le volet avant dâannoncer.

### 9.280 - Un réglage qui ne touche qu'un calque ne doit redessiner que ce calque (2026-12-09)
**Symptôme** : poser, tirer ou effacer des formes géométriques faisait « apparaître le CV en plusieurs étapes », trop lentement (Denis, téléphone). **Cause** : `_pdfDefinirFormesDeco` relançait `_pdfRafraichir` (toute la fabrication du CV, plus de 650 ms) puis `_mepRerendre` redessinait tout le panneau (38 miniatures), alors que les formes ne sont qu'un calque posé par-dessus. **Règle** : un réglage qui n'agit que sur un calque (formes, décor) ne repose que ce calque et ne rafraîchit que les petits boutons concernés ; mesurer le temps d'un clic dans le navigateur avant d'annoncer « fluide ». Un test du parcours compte les appels à `_pdfRafraichir` pendant un tirage de formes (zéro attendu).

### 9.281 - Reconstruire toute la page après un petit réglage (2026-12-10)
**Symptôme** : le dé, le choix d'un modèle ou de la présentation des expériences faisaient disparaître le CV, le panneau se refaisait par morceaux, 3 à 10 secondes d'attente, « Voir en grand » disparaissait un moment (Denis, téléphone). **Cause** : chaque geste appelait `rerendre` (photo du CV, page entière refaite, nouvel aperçu, surveillance de 6 s) ; sur un navigateur sans `moveBefore` l'aperçu est recréé et redessiné de zéro. De plus un changement de modèle redessinait le CV trois fois (rendu, rendu pour mesurer, rendu de rééquilibrage). **Règle** : en mode simple, un réglage met à jour sur place ce qui a changé (`_mepRafraichirSimpleLeger`) ; la page entière n'est refaite que pour le panneau complet. Un rendu qui vient d'être fait se mesure, il ne se refait pas (`_pdfResserrerSiDepasse(true)`). Mesurer dans le volet le nombre de rendus (`_pdfRafraichir`) et d'appels à `pageResultats` par geste ; un test du parcours exige zéro appel à `pageResultats` pour le dé et pour la présentation.

### 9.282 - « Sans nouveau rendu » ne l'était pas : un réglage posé par l'interface redessine quand même (2026-12-10)
**Symptôme** : le dé mettait 3 à 10 secondes alors que le code disait « tout se pose sans rendu intermédiaire, un seul rendu à la fin ». **Cause** : `_mepReglageMoteur(..., { sansRerendre: true })` n'évitait que la reconstruction de la page du panneau ; il déclenche l'événement `change` du contrôle de l'iframe, dont le gestionnaire redessine tout le CV (≈ 0,4 s). Une dizaine de réglages = une dizaine de redessins. **Règle** : un commentaire ou une option ne prouve rien : compter les vrais redessins (`_pdfRafraichir`) par geste dans le volet. Pour poser plusieurs réglages d'un coup, utiliser le lot (`_mepLotDebut` / `_mepLotFin`) ; ce qui mesure la page (formes, équilibrage, resserrage) se fait après la fin du lot.

### 9.283 - « Sur tablette, rien ne change » : dit sans regarder le seuil (2026-12-10)
**Symptôme** : annonce à Denis que tablette et ordinateur n'étaient pas concernés, alors que les petites tablettes debout (jusqu'à 768 de large) suivaient déjà le téléphone. **Cause** : « téléphone » confondu avec le seuil `max-width: 768px`. **Règle** : avant de dire ce qui vaut pour un appareil, lire la condition exacte (largeur, toucher) et mesurer à une largeur de cet appareil.

### 9.284 - Un chiffre annoncé à partir d'un essai simplifié (2026-12-10)
**Symptôme** : « 25 titres sur une ligne à 24 px » annoncé à Denis, 17 en réalité. **Cause** : pour simuler, le contenu du titre avait été remplacé par son seul texte, sans les petits dessins qui prennent de la place. **Règle** : mesurer sur la page telle qu'elle est (ne changer que le réglage essayé), jamais sur un contenu reconstitué ; sinon le dire comme une estimation.

### 9.285 - Deux sessions préparent un envoi en ligne à la même seconde (2026-12-10)
**Symptôme** : le numéro envoyé sur GitHub n'était pas celui qui venait d'être préparé : l'autre session avait réécrit la branche `envoi-github` entre la préparation et l'envoi (sans dégât ici : même contenu, contrôlé après coup). **Cause** : la branche d'envoi est partagée par toutes les sessions. **Règle** : envoyer le numéro exact préparé (`git push origin <numero>:main`), jamais le nom de la branche ; relire le numéro affiché après l'envoi ; ne demander l'envoi qu'à une session à la fois.

### 9.286 - « Moins à lire » écrit pour un texte seulement replié (2026-12-12)
**Symptôme** : trois fiches Nouveautés annonçaient « moins à lire » ou « plus court » alors que le texte était replié derrière des boutons, et dans un cas (Cohérence de mon dossier) des phrases d'explication avaient vraiment été retirées. **Cause** : l'allègement et son annonce ont été écrits sans relever ce qui était coupé et ce qui était seulement rangé. **Règle** : avant d'annoncer un allègement, comparer avant/après (git diff) et classer chaque phrase retirée (essentielle, facultative, seulement repliée). Texte seulement replié = « optimisé pour le téléphone, rien n'est perdu ». Une explication essentielle retirée se remet derrière un bouton.

### 9.287 - Film tourné sur un réglage déjà allumé (2026-12-12)
**Symptôme** : le film du dégradé éteignait le dégradé par son premier clic, puis cliquait des flèches grisées ; sur téléphone, le modèle choisi n'avait pas de dégradé. **Cause** : scénario écrit en supposant l'état de départ du réglage. **Règle** : dans un scénario, lire l'état (aria-pressed, bouton grisé) avant de cliquer, remettre l'état de départ à la fin, et regarder des images du film (planche) avant de l'installer, sur chacune des deux versions.

### 9.288 - Dire « pas branché » d'après la liste de tâches au lieu du code (2026-12-12)
**Symptôme** : j'ai dit à Denis que le ROME n'était pas branché et que les 489 phrases de compétences n'étaient affichées nulle part ; les deux étaient faux (1 789 fiches chargées par `index.html`, phrases utilisées dans « Ce que fait ce métier »). **Cause** : je me suis fié à d'anciennes lignes `[À FAIRE]` périmées de `docs/TACHES_VALIDEES.md`, sans grep du code. **Règle** : avant d'écrire qu'une chose « n'est pas branchée », « n'est affichée nulle part » ou « reste à faire », chercher son nom dans `index.html` et `js/` (une commande) ; une ligne de liste de tâches n'est jamais une preuve.

### 9.289 - Maquette qui reste blanche chez Denis (2026-12-12)
**Symptôme** : la maquette des numéros, ouverte par son lien, n'affichait que le panneau de réglages. **Cause** : ouvert depuis le lien, le fichier est affiché seul (adresse `data:`) : les feuilles de style et les scripts appelés en `../` ne sont pas chargés ; je ne l'avais essayée que par le serveur local. **Règle** : une maquette tient en un seul fichier (styles, scripts et police d'icônes recopiés dedans, moins de 2 Mo) et elle est essayée en l'ouvrant comme Denis l'ouvre, par le fichier, pas seulement par le serveur. **Refait le même jour** (maquette du métier écrit librement, styles et données en `../`) : Denis ne la voyait pas à droite, la copie ouverte par le fichier était la cassée. Quand les vraies données sont trop lourdes pour tenir dans le fichier, le dire, fermer la copie ouverte par le fichier et montrer celle du serveur.
**Voir aussi 9.288** : avant d’annoncer qu’un écran manque d’une fonction, vérifier qu’il est encore affiché (la fonction est-elle appelée ?) ; « Métiers recommandés pour vous » annoncé à tort le 12/12/2026.

### 9.290 - Dire qu’un reste est sans gravité sans avoir ouvert chaque cas (2026-12-12)
**Symptôme** : j’ai annoncé à Denis 31 noms « rattachés au même métier sous un code voisin » ; l’un menait à « Éducateur en locomotion ». **Cause** : je n’avais comparé que les noms de fiches, jamais les intitulés officiels des codes. **Règle** : avant de qualifier des écarts restants, les lister avec le nom officiel des deux codes et les lire un par un.

### 9.291 - Effacer module par module : la liste prend toujours du retard (2026-12-13)
**Symptôme** : « Tout effacer » laissait des CV déposés en mémoire. **Cause** : chaque nouveau module devait penser à s'ajouter à `recommencer()`, et plusieurs ne l'ont pas fait.
**Règle** : un effacement « comme à la première ouverture » recharge la page. Tout nouveau module de la disquette se déclare à trois endroits (collecte, reprise, remise à zéro) : `tests/disquetteBranchements.test.js` le vérifie. Un travail qui ne passe pas par l'assistant doit aussi activer « Exporter » (`peutExporterSession()`).

## 9.254 Demander « l'aide » d'une commande qui n'en a pas la lance pour de vrai (2026-12-13)
**Symptôme** : `node scripts/tournee.js tester-adresses --aide`, tapé pour lire le mode d'emploi, a lancé le test complet des adresses (15 minutes), et sa sortie, coupée après deux lignes, a été perdue. **Règle** : le mode d'emploi se lit en tête du fichier du script, jamais en lançant la commande avec une option devinée.

## 9.255 « Ce n'est que des données » : un enregistrement sans les tests les a laissés au rouge (2026-12-13)
**Symptôme** : après l'enregistrement de deux vérifications programmées, `npm test` échouait ; vu seulement au changement suivant. **Cause** : `outils/taches_programmees.json` est contrôlé par les tests, et je l'ai enregistré sans les relancer. **Règle** : `npm test` avant CHAQUE enregistrement, y compris quand seul un fichier de données a changé, y compris pendant la tournée.

## 9.256 Un lien annoncé « mort » alors que son éditeur le donne toujours (2026-12-13)
**Symptôme** : `statistiques.francetravail.org/bmo` ne répondait pas ; je l'ai dit mort et remplacé par une page de téléchargement, moins pratique. La page 2026 de France Travail renvoie pourtant toujours vers lui. **Règle** : avant de dire un lien mort, chercher si le site officiel le cite encore ; sans réponse n'est pas « disparu ». Proposer d'abord à Denis de l'essayer. Un lien de remplacement doit donner le même contenu (même recherche, pas seulement les mêmes chiffres) ; sinon le dire et demander avant de remplacer (demande de Denis du 13/12/2026).

## 9.257 Une tournée « sans rien d'oublié » qui n'avait fait que le plus urgent (2026-12-13)
**Symptôme** : Denis croyait toute la veille faite ; le bilan disait « Rien d'oublié », mais la plupart des points étaient notés « pas dû », le lot du jour et les sites en attente de l'écran « À faire maintenant » n'avaient pas été regardés, et le compte rendu disait « aucune nouvelle date » alors que 16 dates n'avaient pas été vérifiées. **Cause** : « Rien d'oublié » compte les points notés, pas le travail fait ; la liste des points ne vient pas de l'écran que Denis regarde. **Règle** : un bilan dit d'abord ce qui n'a PAS été fait ; « vérifié » seulement pour une page ouverte ; comparer avec l'écran « À faire maintenant » avant de conclure.

## 9.258 Des liens à ouvrir redonnés à Denis sans les avoir rouverts (2026-12-13)
**Symptôme** : trois liens « à ouvrir par vous », les trois en page introuvable chez lui. **Cause** : recopiés du journal de la tournée sans nouvel essai ; la préfecture de Dordogne avait changé toutes ses adresses et le site des Solidarités n'a jamais eu cette page.
**Règle** : avant de donner un lien à Denis, l'ouvrir dans le navigateur. S'il ne répond pas, chercher la bonne page (accueil, rubriques, recherche du site) et corriger ce que l'application cite ; ne lui laisser que ce qui reste vraiment introuvable.

## 9.259 Des adresses signalées « disparues » par le test et laissées en ligne (2026-12-13)
**Symptôme** : une trentaine de liens cassés dans l'application, alors que la tournée venait de passer. **Cause** : le test signalait des adresses « la page n'existe plus » sans que la tournée les traite, et il n'ouvrait pas tous les textes montrés (« Comprendre les chiffres », « Ce qui a changé », accueil).
**Règle** : une adresse signalée disparue se corrige ou se note bloquée dans le même passage ; le contrôle couvre tout texte qui montre un lien ; après un changement de site officiel, tout retester, dans les deux départements.

### 9.260 Un site muet mis « en attente » sans avoir cherché où il est parti (13/12/2026)

- **Symptôme** : Denis retrouve en quelques minutes le nouveau domaine de Lissac (.fr au lieu de .com) et d'Océalia, et apprend que Centre Inffo est en liquidation. Deux autres sites mis en attente avaient eux aussi changé de domaine.
- **Cause** : adresse testée et retestée, mais organisme jamais recherché par son nom.
- **Règle** : page muette = chercher le nouveau domaine (recherche web, ChatGPT sans compte), puis vérifier que l'organisme est encore en activité, avant de parler de panne. Méthode écrite dans `docs/tournee/F-structures-adresses.md`.

### 9.261 « Chrome ne les ouvre pas non plus » dit après trois essais sur douze (13/12/2026)

- **Symptôme** : Claude annonce que les sites masqués restants ne s’ouvrent pas non plus dans Chrome. Il n’en avait essayé que trois. Repris un par un à la demande de Denis : un site marche (Mon Spa), cinq ont une page de remplacement officielle.
- **Cause** : un résultat sur quelques cas étendu à tous ; et un « page non chargée » pris pour définitif alors que certains sites sont seulement lents.
- **Règle** : dire combien ont été essayés (« trois sur douze »), jamais « les autres ». Pour un site en erreur : le rouvrir après un temps d’attente, lire le certificat (il nomme souvent le nouveau domaine), essayer en http, puis chercher la page chez le groupe.

### 9.262 Grande tournée annoncée « rien d’oublié » alors que des tâches étaient notées « pas encore dû » (13/12/2026)

- **Symptôme** : Denis voit dans son outil « dernière fois il y a 34, 40, 50, 74 jours » juste après la grande tournée ; chiffres du trimestre, portrait, Union européenne, réseau et 20 rayons sur 21 n’avaient pas été relus.
- **Cause** : ces points avaient été notés « pas-du » avant que la règle « tout est fait » soit écrite ; le garde-fou refuse les nouvelles notes, mais ne relit pas celles déjà posées, et le bilan s’est fermé.
- **Règle** : quand une règle durcit en cours de tournée, rejouer le contrôle de fermeture sur les notes déjà posées ; ne jamais annoncer « rien d’oublié » sans avoir comparé les dates de l’outil à la date du jour.

### 9.263 Un écran de validation ne renvoie pas ailleurs pour lire (outil de veille, 13/12/2026)

- **Symptôme** : dans « Lire et valider », une ligne « Chiffres proposés : reseau » disait d’aller la lire dans « Travailler avec Claude » ; là-bas, Denis ne la retrouvait pas. Et les fiches écrites à sa demande n’apparaissaient nulle part.
- **Cause** : les propositions d’écran n’étaient montrées que par un renvoi, sous un titre faux ; ce qui est écrit sans passer par un sas n’avait aucun endroit où se voir.
- **Règle** : un écran qui demande de valider montre le contenu en entier et permet d’agir sur place ; il montre aussi ce qui est écrit et pas encore en ligne, pour que la personne ne croie pas que rien n’a été fait.

### 9.264 Une ligne « Nouveautés » ajoutée contre une consigne notée le jour même (13/12/2026)

- **Symptôme** : une ligne sur la santé ajoutée aux « nouveautés de l'application », alors que la consigne 852 (notée le matin, pas encore faite) réserve cette partie aux changements de l'application.
- **Cause** : la procédure de mise en ligne et l'outil ajoutaient cette ligne d'office ; les consignes ouvertes n'ont pas été relues avant d'agir.
- **Règle** : avant une mise en ligne, relire les consignes encore ouvertes qui touchent ce qui va être écrit ; une consigne notée s'applique déjà, même si son chantier n'est pas fait.

### 9.292 « Prospection » comprise comme structures seulement (14/12/2026)

- **Symptôme** : Denis attendait de nouveaux employeurs après la prospection et OpenStreetMap ; son écran des employeurs est vide.
- **Cause** : l’outil ne cherche que des structures ; OpenStreetMap n’a servi qu’aux numéros des fiches déjà là. Cela n’a pas été dit : « prospection terminée » annoncé sans préciser ce qui n’avait pas été cherché.
- **Règle** : en annonçant une recherche finie, nommer ce qui a été cherché ET ce qui ne l’a pas été (structures, employeurs, numéros).

### 9.293 « Tous les compteurs » annoncé sans les avoir recensés (14/12/2026)

- **Symptôme** : consigne 906 fermée en disant que la tournée remet à zéro tous les compteurs de 6 mois ; les pages d’offres (6 et 12 mois), les structures et les employeurs (12 mois) n’étaient pas couverts.
- **Cause** : seuls les endroits déjà en tête (fiches, Lexique, chiffres) ont été cherchés ; pas de recherche de toutes les règles de péremption dans le code.
- **Règle** : avant de dire « tous », chercher dans tout le code chaque règle (ici : les seuils en mois) et citer la liste trouvée.

### 9.294 « La tournée les consulte toutes » sans aucune preuve (15/12/2026)

**Symptôme** : 41 sites suivis sur 55 sans aucune trace de lecture ; des liens testés (ils s’ouvrent) pris pour des sites lus. **Cause** : un point unique pour toute la liste. **Règle** : une liste à parcourir se vérifie élément par élément, avec un relevé écrit ; « ouvrir » un lien n’est pas « lire » une page.
- **Récidive (27/12/2026)** : « toutes les sources vérifiées » annoncé alors que le journal ne portait que 4 contrôles et aucun passage fait ; Denis a dû reposer la question le 28/12, et le tour complet a encore trouvé deux cartes et une correction. **Règle** : avant de dire « j’ai tout regardé », lancer « node scripts/tournee.js points B » ; tant qu’un point reste « à faire », dire ce qui a été lu et ce qui ne l’a pas été.

### 9.295 Date de retour écrite, mais aucun rappel (15/12/2026)

**Symptôme** : 3 dates « Revoir le » sur 7 sans tâche dans l’outil. **Cause** : la date et le rappel étaient deux gestes séparés, le second oublié. **Règle** : `node scripts/rappelsDiscussion.js` doit répondre « Chaque date de retour a son rappel ».
- **15/12/2026 : Légifrance déclaré « bloqué » à tort.** Symptôme : j'ai écrit que Légifrance renvoyait une vérification Cloudflare et demandé à Denis de l'ouvrir lui-même. Cause : je n'avais essayé que le navigateur de l'application. Règle : monter l'échelle (ChatGPT sans compte, puis Chrome, puis Edge) avant de dire qu'une page est bloquée ; dans Chrome, la vérification s'est passée d'elle-même, sans rien cliquer. Voir consigne 952.

- **16/12/2026 : « le module n'est pas ouvert au public » alors qu'il était en ligne.**
  - **Symptôme** : la liste d'ouverture et mes réponses annonçaient « Les aides » comme jamais publié ; une première version était sur le site public depuis le 15/12.
  - **Cause** : reprise d'une note de passation, sans comparer avec `origin/main`.
  - **Règle** : avant de dire ce qui est ou n'est pas en ligne, faire `git fetch` puis comparer avec `origin/main` (et, au besoin, avec le fichier servi par le site).

- **16/12/2026 : film « Les aides » trop long et redondant.**
  - **Symptôme** : la voix énumérait les thèmes visibles, relisait les phrases de l'écran, disait « fiche » et affirmait de façon tranchée.
  - **Cause** : scénario écrit comme une description complète de la page.
  - **Règle** : un film présente la page en peu de mots, avec des phrases peu tranchées, sans redire ce qui est écrit ni employer les mots internes (« fiche »).

- **16/12/2026 : « Les aides » en ligne avant d'être fini.**
  - **Symptôme** : un nouveau module visible du public sans sa vidéo, sa présentation ni les dernières améliorations.
  - **Cause** : construit sans interrupteur de fermeture, puis emporté par un envoi.
  - **Règle** : tout nouveau module naît derrière `XXX_OUVERT = false` ; la mise en ligne n'est proposée qu'après la vidéo validée et la tâche close (consigne 972).

### 9.296 « Vérifié » sur la seule foi du registre des entreprises (16/12/2026)
- **Symptôme** : des fiches « Vérifié le » mènent à la commune seule, à une autre entreprise, ou à un commerce « définitivement fermé » (Maison Renard, Distri-Bellac), et disent « téléphonez » sans numéro.
- **Cause** : le registre officiel dit « actif » tant que la société n'est pas radiée ; il a été pris pour une preuve d'activité, et le lien carte n'a jamais été ouvert.
- **Règle** : une fiche n'est « vérifiée » qu'avec deux preuves dont une trace actuelle (carte, site, mairie), et le lien carte réellement ouvert ; aucune phrase ne suppose une coordonnée absente.

### 9.297 Une adresse de Bellac écrite sur la commune voisine (16/12/2026)
- **Symptôme** : au premier essai de l'outil de vérification, des adresses de Bellac ont été écrites sur les lignes d'Isle ou d'Eymoutiers d'une même enseigne. Vu avant tout enregistrement, annulé.
- **Cause** : la clé d'un magasin était « enseigne + adresse » ; sans adresse, tous les magasins de l'enseigne avaient la même.
- **Règle** : la clé d'un magasin porte toujours la commune ; l'outil refuse une adresse dont le « code postal Commune » n'est pas celui de la fiche ; après chaque lot, relire les lignes modifiées (commune et adresse) avant d'enregistrer.
- **Verrou** : `mtAdresseAutreCommune` (logique.js), vérifié par un test sur tout le registre ; vaut pour le 24 comme pour le 87.

### 9.298 « Introuvable sur la carte » traité trop vite (16/12/2026)
- **Symptôme** : des employeurs absents de Google Maps étaient cachés après une seule recherche ; Denis : une entreprise récente ou petite peut ne pas y être.
- **Cause** : une seule source.
- **Règle** : absence = « pas tranché », jamais « fermé ». Fermé = mention explicite (registre, bulletin légal, carte « définitivement fermé » du même nom). Sinon deuxième niveau avant de laisser la fiche cachée : `node scripts/verificationFiches.js niveau2 <dep>`, puis web, puis ChatGPT.
- **Preuve du deuxième niveau (16/12/2026)** : trois retraits étaient faux (Distri-Bellac ouvert sous « Utile », Castel de Glane rouvert, B& J Drive = le McDonald’s) alors que la carte disait « définitivement fermé ». Et beaucoup d’« introuvables » sont sur la carte sous le nom d’enseigne (chercher par adresse et par nom commercial).
- **Règle** : avant tout retrait, preuve officielle (radiation, liquidation au BODACC, registre) ou preuve récente concordante (presse, site) ; la carte seule ne suffit ni pour retirer ni pour conclure.

### 9.299 Un nom ajouté dans un module a écrasé celui du fichier voisin (16/12/2026)
- **Symptôme** : tests tous verts, mais dans le navigateur le repérage des listes cachées signalait tout.
- **Cause** : deux noms ajoutés dans `modules/ats/resultatParser.js` existaient déjà dans `detectionTexteCache.js` ; dans la page, les scripts partagent les mêmes noms, pas dans les tests.
- **Règle** : avant d'ajouter une fonction ou une variable de premier niveau, chercher son nom dans tout le dépôt ; puis rejouer le cas dans le navigateur.

## 9.300 Empiler les règles dans une demande rend le texte plat (16/12/2026)

- **Symptôme** : lettres avec redites et phrases creuses, notées 15,5 à 17, malgré 14 000 signes de règles ajoutées au fil des essais.
- **Cause** : le petit modèle gratuit devient prudent sous les règles, et cinq paragraphes imposés obligent au remplissage quand le CV est court. La matière manquante ne se remplace pas par des consignes.
- **Règle** : avant d’ajouter une règle, comparer avec la demande nue (« fais-moi une lettre ») sur le même profil ; raccourcir et montrer la manière par un exemple ; pour dépasser le plafond, aller chercher la matière auprès de la personne.

- **Récidive (17/12/2026, lettre avec l’assistant)** : six règles ajoutées après un seul essai, mené avec d’autres réponses que celui qui avait donné 17,5 à 18 la veille : note inférieure (environ 13,5), comparaison impossible. Signalé par Denis.
- **Règle en plus** : relire la note enregistrée et l’essai qui l’a produite (`docs/essais_prompts/`) AVANT de rejouer ; rejouer le même scénario ; ne rien corriger tant que la version validée n’a pas été comparée.

### 9.301 Une question ajoutée qui existait déjà

- **Symptôme** : une question « avec vos mots » ajoutée à la lettre rapide (16/12/2026), alors que la rubrique « Vos appuis » propose déjà « Dites-le avec vos mots » aux autres parcours. Signalé par Denis.
- **Cause** : champ créé sans chercher dans le code ce qui recueillait déjà les mots de la personne.
- **Règle** : avant tout champ nouveau, `grep` sur la donnée demandée (mots libres, recommandation, compétences) et réutiliser la rubrique existante en la paramétrant.

### Vérification des adresses : un rang sauté décale tout le lot (17/12/2026)
Symptôme : dans un lot de 24 fiches, une fiche sautée à la recherche sur la carte a décalé les rangs suivants du fichier de relevé ; cinq fiches ont reçu le numéro, le site ou l'adresse de la voisine (préfecture, CSAPA, Maison des adolescents, accès au droit, service insertion). Les tests ont détecté deux erreurs de format. Cause : rangs écrits de tête, sans relire la liste. Règle : écrire le rang AVEC le nom de la fiche en note de travail avant de composer le fichier de relevé, et relire les lignes du dépôt après application. Un journal de relevé ne se corrige pas par un second passage : réparer la ligne de la fiche à la main.

### Test du pont de la veille : une fiche trop longue le faisait échouer (17/12/2026)
- Symptôme : `veillePont.test.js` en échec (1 au lieu de 2) après la vérification de Sarlat.
- Cause : le test prend la première fiche de `employeurs.txt` ; Aldi, devenue longue à force d'établissements ajoutés, dépassait le plafond de 1200 caractères du pont.
- Règle : un test ne choisit pas « la première ligne » d'un fichier de données vivant. Il prend la première ligne qui respecte ses propres limites.

### Vérification sur la carte : jamais un résultat « sponsorisé » (17/12/2026)
- Symptôme : au repli « premier résultat », la carte a rendu une annonce (« Studio anémone... », marquée Sponsorisé) pour une recherche sans résultat propre.
- Règle (consigne de Denis) : une annonce ou un contenu sponsorisé n'est jamais une source. Un résultat au nom long et publicitaire, sans rapport avec la fiche, est écarté et la fiche reste masquée.

## 9.301 Retoucher une phrase de consigne sans chercher dans les tests, et valider un commit sans lire le résultat des tests (18/12/2026)
- Symptôme : une phrase voulue par Denis (consigne 658) a été reformulée pour retirer un « on » ; un test la vérifiait mot pour mot et a échoué. Le commit est parti quand même, car la commande enchaînée ne regardait que le filtre d'affichage, pas le nombre d'échecs.
- Règle : avant de reformuler un texte, grep de la phrase dans `tests/` (une phrase verrouillée par un test est une décision de Denis, on n'y touche pas). Et lancer `npm test`, lire « fail 0 », puis seulement commiter (jamais `test | grep && git commit`).

## 9.302 Annoncer une consigne absente d'un message sans la chercher dans le code (18/12/2026)
- Symptôme : j'ai écrit que le message des lettres de « Un CV, plusieurs métiers » n'avait pas de consigne de genre, après une recherche trop étroite (une expression régulière qui ne pouvait pas trouver la ligne). La consigne existait (`ucpmGenreTexte`) ; c'est l'assistant qui ne l'avait pas suivie.
- Règle : avant de dire qu'un message ne contient pas une consigne, chercher dans le modèle (`prompts/*.md`) et dans le constructeur du module, pas seulement dans le texte copié, et lire un exemple de la ligne.

## 9.303 Annoncer une limite d’après une recherche de mots, sans essayer (19/12/2026)
- Symptôme : j’ai écrit à Denis que le Word ne suivait pas les cases cochées à la mise en page, parce que le nom du réglage n’apparaissait que dans les fichiers du PDF. Faux : le Word est tiré du rendu PDF lui-même.
- Règle : avant d’annoncer qu’une sortie (Word, PDF, texte copié) ne suit pas un réglage, fabriquer le fichier avec ce réglage et le lire.

## 9.304 Juger une mise en page d’après le seul PDF, sans ouvrir le Word (19/12/2026)
- Symptôme : des modèles justes à l’écran sortaient dans Word sur 2 pages (case haute sur deux rangées d’une grille) ou avec le nom et les coordonnées collés en un seul bloc (photo à côté du texte).
- Cause : l’export Word relit la page mesurée ; il ne sait pas tout refaire (cases sur deux rangées, contour d’un rond dessiné en CSS, fond d’un rond posé sur le texte).
- Règle : tout nouveau modèle s’ouvre dans un vrai Word, avec et sans photo, dans chaque sens, avant d’être annoncé. Après un changement de l’export, rejouer `scripts/rendu/banc.js` (« verifier »).

## 9.305 Annoncer un format « vérifié » sans regarder l’écran que la personne utilise (19/12/2026)
- Symptôme : les dix modèles du Mini CV étaient contrôlés un par un, mais l’aperçu à droite les montrait coupés, et le dé, les formes et les modèles A4 restaient proposés sans effet. Denis l’a vu avant moi.
- Cause : contrôle fait sur le dessin du CV et sur le Word, jamais sur l’écran de choix en entier.
- Règle : un nouveau format ou modèle se vérifie aussi sur l’écran complet (aperçu, grand aperçu, chaque bouton proposé à côté).

## 9.306 Répondre « ça n’existe pas » sur une recherche coupée (20/12/2026)
- Symptôme : j’ai dit à Denis que « deux mini CV par feuille » n’existait pas ; le choix était dans « Plus d’options ».
- Cause : le résultat de la recherche était limité aux quinze premières lignes, et la bonne ligne venait après.
- Règle : avant d’annoncer qu’une fonction n’existe pas, relire la recherche sans limite, puis regarder l’écran (voir 9.303).

## 9.307 Écrire une phrase avec d’autres mots que les boutons, sans la regarder au téléphone (20/12/2026)
- Symptôme : la phrase au-dessus du Mini CV passait sur deux lignes au téléphone, puis disait « debout » et « couché » alors que le choix dit « Portrait » et « Paysage ».
- Cause : phrase écrite et vérifiée sur grand écran, avec des mots choisis à part.
- Règle : un texte qui nomme un choix reprend les mots du bouton, et se mesure à 375 px de large dans tous ses cas.

Rappel de 9.304 (20/12/2026) : six nouveaux modèles de Mini CV annoncés après le seul PDF. Word avait un bas de page vide (« Disponible »), des initiales décentrées et un CV sur deux pages (« Cartes » paysage). Corrigé le même jour.

## 9.308 Dire « vérifié » sur un nombre de pages, avec une photo d'essai que Word n'affiche pas (20/12/2026)

- Symptôme : les essais Word « avec photo » et « deux par feuille » étaient annoncés bons ; des colonnes invisibles et des exemplaires qui se chevauchaient sont passés.
- Cause : seules les pages étaient comptées, et la photo d'exemple est un dessin SVG que Word n'embarque pas.
- Règle : un essai Word utilise une vraie photo (JPEG) et chaque fichier est regardé en image, les deux exemplaires compris. Compter les pages ne prouve rien sur la mise en page.

## 9.309 Dessiner sur un bouton ce que le fichier ne fait pas (20/12/2026)

- Symptôme : le bouton « un par feuille » montre une feuille à moitié remplie, comme Denis l'avait demandé ; le PDF sortait en petite page A5.
- Cause : seul l'écran avait été fait ; le fichier produit par ce choix n'avait pas été ouvert.
- Règle : pour tout choix d'impression, ouvrir le PDF et le Word de chaque valeur et les comparer au dessin du bouton.

## 9.310 Une remarque sur « l’icône » prise pour une remarque sur le CV (20/12/2026)

- Symptôme : Denis écrit que, en choisissant « Complet », « la première page est toute blanche » et que « ça ne reproduit pas le même modèle ». J’ai répondu deux fois sur le CV (modèle, page 1) alors qu’il parlait de l’icône de la maquette : feuille de devant blanche et sans lignes une fois le bouton bleu, différente de celle de « Une page ».
- Cause : je n’ai pas regardé ce qu’il montrait (l’écran de droite) avant de répondre ; il a dû me renvoyer une capture.
- Règle : quand Denis parle d’une « icône », d’un « bouton » ou d’une « page » sans autre précision, regarder d’abord l’élément à l’écran (maquette ou application) et reformuler en une phrase ce que je comprends avant de répondre ou de coder. Un bouton sélectionné doit se vérifier dans ses deux états (choisi, non choisi).

## 9.311 Associer des valeurs à des noms par leur position, et écrire une phrase dans une case prévue pour un nombre (21/12/2026)

- Symptôme : un essai de fichier des foyers sans voiture donnait à la Dordogne la valeur d’un autre département ; la carte des loyers affichait des montants qui se chevauchaient.
- Cause : les noms du fichier modèle rangent la Corse après le Finistère, pas après la Corrèze ; avec moins de cinq lignes, l’écran montre les valeurs en grandes tuiles étroites.
- Règle : associer un département par son nom ou son code officiel, jamais par son rang, puis comparer deux ou trois valeurs à la page de la source ; dans une ligne de chiffres, valeur courte, et regarder la carte à l’écran.

## 9.312 Changer la structure de la page du CV sans rouvrir le Word (21/12/2026)

- Symptôme : le CV « Complet », découpé en pages, donnait un Word qui s'arrêtait à la première page ; tous les tests étaient verts.
- Cause : le Word se fabrique à partir de la même page que l'aperçu, mais aucun test automatique ne le lit ; seuls l'écran et le PDF avaient été contrôlés.
- Règle : tout changement de la page du CV se contrôle sur les trois sorties (écran, PDF, Word ouvert dans Word), sur les 40 modèles, en comptant les pages et les missions.

## 9.313 Un nouveau modèle de CV bâti sur le gabarit commun hérite des réglages du modèle précédent (21/12/2026)

- Symptôme : sur « Bandeau », le nom s’écrivait en noir sur le bleu après certains modèles ; dans le Word, les coordonnées se collaient les unes aux autres.
- Cause : la couleur d’écriture venait du réglage du modèle d’une page (colonne pâle) ; le Word ne garde pas l’écart entre des éléments posés « à la suite » (inline-block).
- Règle : un nouveau modèle neutralise les réglages d’habillage hérités et se vérifie après CHACUN des autres modèles ; pour le Word, ranger les éléments côte à côte en colonnes (grid), jamais à la suite.

## 9.314 Un même nom global dans deux fichiers chargés par la page : le second écrase le premier sans aucune erreur (21/12/2026)

- Symptôme : sur les nouveaux modèles de CV complet, le pied de page et la hauteur des feuilles n’avaient plus aucune mise en forme ; aucune erreur, tous les tests verts.
- Cause : le fichier des modèles déclarait `_PDF_COMPLET_CSS`, déjà utilisé par le fichier du découpage en pages.
- Règle : avant de nommer une variable ou une fonction globale, la chercher dans tout le dépôt ; un test compare les noms des deux fichiers.

## 9.315 Ce que le Word ne reprend pas : décors ::before posés derrière, traits en ::after, texte seul centré ou poussé par une disposition souple (21/12/2026)

- Symptôme : traits des titres absents, ruban plus court que son titre, métier écrit en blanc sur blanc.
- Cause : le Word est reconstruit à partir des positions mesurées sur la page ; certaines écritures n’y sont pas lues, et deux textes à la même hauteur sont réunis en une ligne.
- Règle : traits en vrais éléments, rubans en bloc à la largeur du texte, texte à droite par `text-align` ; chaque nouveau modèle s’ouvre dans Word avant d’être annoncé.

## 9.316 Nouveau type de rendu (CV en plusieurs pages) : le vérifier dans CHAQUE endroit qui montre le CV et pour CHAQUE réglage (21/12/2026)

- Symptôme : le PDF avait toutes les pages, mais « Voir en grand » n’en montrait qu’une, le petit aperçu coupait parfois la deuxième, et 80 réglages restaient cliquables sans rien faire.
- Cause : seul le chemin d’enregistrement avait été vérifié. Le grand aperçu écrit sa propre feuille, l’aperçu garde la hauteur calculée à l’ouverture.
- Règle : lister tous les endroits qui montrent le document (petit aperçu, grand aperçu, enregistrement, Word) et actionner chaque réglage sur le nouveau rendu avant de l’annoncer.

## 9.317 Un modèle « à part » (CV complet) ne retire pas un privilège sans l’accord de Denis (21/12/2026)

- Symptôme : les formes et compositions étaient masquées sur les dix modèles du CV complet ; Denis : « il ne doit pas faire exception ».
- Cause : décision prise seul pour éviter des formes sur du texte, sans la demander ; les formes ont ensuite montré deux pièges (pied de page « Page 1 sur 3 » qui bloquait tous les coins, calque posé avant le découpage en pages donc trop bas).
- Règle : un nouveau type de CV a les mêmes options que les autres ; si une option pose problème, adapter la règle (ici le pied de page est ignoré par les compositions) au lieu de la retirer.

## 9.318 « Plus riche » pris pour « plus dessiné » : des modèles de CV enfantins (22/12/2026)

- Symptôme : modèle illustré « Ma ville » jugé beaucoup trop graphique et enfantin.
- Cause : la demande de fantaisie a été comprise comme des paysages et des objets dessinés, alors que les modèles aimés reposent sur la typographie et la construction.
- Règle : pour un CV, la richesse vient d’une idée de mise en page, avec une couleur d’accent ; aucun décor de livre pour enfants. Comparer chaque nouvelle proposition aux cinq modèles du 21/12 avant de la montrer.

### 9.319 Un article de loi lu sans suivre ses renvois (22/12/2026)
Symptôme : une carte annonçait que les aides au logement n'étaient pas touchées par la condition d'un an de résidence. C'est faux.
Cause : seul l'article voté avait été lu. Il modifie la règle des prestations familiales, et la règle des aides au logement renvoie à celle-ci.
Règle : avant d'écrire qu'une mesure « ne concerne pas » une aide, chercher qui renvoie à l'article modifié et recouper avec un résumé officiel (Vie publique).

### 9.320 Une date de fin laissée « acquise » alors que les associations la contestaient (23/12/2026)
Symptôme : la fiche AAH et ASS annonçait la fin du cumul au 31 décembre, alors qu’un an de plus avait été annoncé le 17/12. Les veilles des 21 et 22/12 ne l’ont pas vu.
Cause : la page officielle n’avait pas changé, et la recherche ne portait que sur les textes publiés.
Règle : pour une carte qui annonce la fin d’un droit, rechercher à chaque veille les annonces récentes (associations du public concerné, presse) jusqu’à la date de fin, pas seulement la page officielle et le Journal officiel.

## 9.321 Un dessin de fond ou un effet sur un bloc de texte fausse le CV et son PDF (23/12/2026)
- Symptôme : sur le modèle à fond de nuit, le texte clair ressortait sombre ; sur le carnet, le nom était lu après le reste (ou plus du tout) par les logiciels de tri.
- Cause : la protection de lisibilité (`cvPdfLisibilite.js`) ne voit pas un dessin posé derrière (voir aussi 9.256) ; dans le PDF, une ombre (`filter`) change le texte en image, et un découpage (`clip-path`) fait écrire le bloc après les autres.
- Règle : sous un dessin, donner à la page une couleur de fond unie qui dit si elle est claire ou foncée ; ne jamais mettre `filter` ni `clip-path` sur un bloc qui contient du texte (dessiner la forme en image de fond). Vérifier avec `verifierLecturePdf.js`.

## 9.322 Les intertitres « ## » d’une fiche ne s’affichent que dans une fiche d’aide (23/12/2026)
- Symptôme : une fiche de droit écrite avec des « ## » et des « > » montrait ces signes à l’écran, alors que tous les tests étaient verts.
- Cause : la mise en forme en blocs ne s’applique qu’aux fiches avec « ## En bref », qui entrent aussi dans « Les aides ».
- Règle : une fiche qui n’est pas une aide s’écrit avec des titres en gras, sans « ## » ni « > » ; toute nouvelle fiche se regarde à l’écran avant d’être enregistrée.

## 9.323 Interligne resserré sur un très grand nom : les lignes se chevauchent dans le PDF de la lettre (24/12/2026)
- Symptôme : sur « Le grand nom », le prénom et le nom se superposaient.
- Cause : le PDF de la lettre est le Word affiché par docx-preview, qui ne calcule pas un interligne inférieur à 1 comme Word.
- Règle : pour le grand texte d’une lettre, garder l’interligne normal et regarder la page produite. Ouvrir Word automatiquement sur ce poste reste bloqué sans fin : faire ouvrir le fichier par Denis.

## 9.324 Une carte avec « Fiche liée » n’affiche pas ses lignes « Détail » (24/12/2026)
- Symptôme : le détail écrit dans une carte « Ce qui a changé » (question à poser, chiffres) restait invisible ; « Lire la fiche en entier » ouvrait la fiche, qui ne parlait pas du changement.
- Cause : avec une « Fiche liée », seule la fiche s’ouvre (le détail ne reste visible que pour une mesure en discussion ou abandonnée).
- Règle : le détail et la fiche liée se montrent désormais tous les deux (consigne 1060). Ouvrir toujours la carte à l’écran jusqu’au bout : un détail jamais affiché n’a jamais été relu.

## 9.325 Publier au Journal officiel ne suffit pas pour faire une carte (24/12/2026)
- Symptôme : deux lois sans effet pratique pour le public mises en carte (devoir conjugal, rangé sous « Garde d’enfant » ; information des victimes) ; Denis les fait retirer.
- Cause : tout ce qui paraissait au Journal officiel a été retenu puis posé dans la rubrique la plus proche, sans lire les « Écartées » avant d’écrire la carte.
- Règle : une carte doit changer quelque chose dans la démarche, l’argent, le travail ou les droits pratiques du public. Avant d’écrire une carte, même directement, lire `outils/sas/ecartes.sas.txt`. Une carte retirée ne s’efface pas : elle va dans les « Écartées » avec sa raison.

## 9.326 Contrôler « tous les écrans » sur une liste choisie à la main en oublie (24/12/2026)
- Symptôme : en-tête commun annoncé posé partout, alors que « Vos documents » et les écrans du parcours CV gardaient la barre d’étapes au-dessus du titre.
- Cause : la liste des écrans contrôlés était écrite de tête ; ces écrans demandent un dossier rempli et posent leur barre avant la page.
- Règle : un contrôle « partout » part de la table des écrans (`var routes`), avec un dossier rempli.

## 9.327 « Mes feuilles sur moi » : un nom trop intrusif (24/12/2026)
- Symptôme : titre d’une maquette jugé intrusif par Denis, « personne ne voudra l’utiliser ».
- Cause : mon surnom de travail pour ces documents (« feuilles sur soi ») est passé tel quel à l’écran.
- Règle : un titre visible dit ce que la personne obtient (« Mes résultats »), jamais qu’on écrit sur elle ; un surnom interne ne s’affiche pas.

## 9.328 L’habillage du site de l’assistant pris pour un défaut de la réponse (24/12/2026)

- Symptôme : « titre parasite Écriture » compté contre une demande (15/20). Cause : ce mot est l’en-tête du cadre que ChatGPT dessine autour d’un texte rédigé ; il n’est pas dans la réponse.
- Règle : avant de noter un défaut de forme, regarder la capture d’écran ou copier la réponse seule, jamais le texte de la page entière.

## Maquette : un bouton restylé s’essaie aussi au survol (2026-12-24)
- **Symptôme** : au passage de la souris, le texte des boutons d’avis devenait blanc sur fond blanc (maquette « Au quotidien »), vu par Denis.
- **Cause** : fond blanc fixé sur `.btn-outline-secondary` sans redéfinir `:hover`, qui garde le texte blanc de Bootstrap. Essais faits au clic, sur ordinateur, téléphone et mode sombre, jamais au survol.
- **Règle** : dès qu’une couleur d’un bouton est changée, fixer texte, fond et bordure au survol et à l’état coché, puis les essayer à la souris en clair et en sombre.
- **Retour de Denis (24/12/2026)** : un survol seulement un peu teinté ne se voit pas assez ; le fond au survol doit être nettement plus foncé que le repos.

## Import de données : comparer la fiche produite au texte source, en entier (2026-12-24)
- **Symptôme** : 717 fiches métiers sur 1 923 n’affichaient que la dernière phrase du texte officiel d’accès, pendant des semaines.
- **Cause** : un champ affecté dans une boucle sur plusieurs lignes, au lieu d’être complété. Les contrôles comptaient les fiches remplies, jamais le contenu.
- **Règle** : après un import, vérifier par script que chaque phrase de la source se retrouve dans le résultat, et comparer deux ou trois fiches à la page officielle.

## Sources d’une fiche : un seul renvoi, pas un par bloc (2026-12-24)
- **Symptôme** : le bouton « Fiche de France Travail » revenait sous presque chaque bloc de la maquette ; jugé inutile par Denis.
- **Cause** : « dire d’où vient chaque information » appliqué bloc par bloc.
- **Règle** : la source principale une seule fois, dans le premier bloc ; ailleurs, seulement un renvoi vers un organisme différent.

## Un bloc grisé ne doit rien piloter (2026-12-24)
- **Symptôme** : point 2 (département, ville) grisé sans question, mais le bouton des offres gardait la ville choisie, devenue impossible à changer (vu par Denis).
- **Cause** : verrou posé sur le bloc sans chercher les autres boutons qui lisent ses valeurs.
- **Règle** : avant de griser des champs, lister tout ce qui les lit ; un champ qui sert ailleurs reste accessible.

## Un modèle qui rend mal se corrige, il ne s’écarte pas (2026-12-24)

Symptôme : pour les CV courts, Claude a proposé que le dé ne tire que dans 13 modèles sur 48 ; Denis refuse (mêmes modèles pour tous). Cause : le choix du modèle pris pour levier avant d’avoir cherché à corriger la mise en page. Règle : quand un contenu rend mal, essayer d’abord d’adapter la mise en page sur tous les modèles ; une restriction de choix est le dernier recours, et jamais la recommandation.

## Avant d’écrire un bouton, chercher le bouton commun (2026-12-25)

Symptôme : sur la fiche métier, les boutons vers d’autres sites ont été écrits à part, sans la mention « Vous quittez l’application » ; et un bouton placé à l’intérieur d’une ligne déjà choisie (« Voir la question ») a embrouillé Denis. Cause : `boutonExterneHtml` (BRIQUES B.61) non cherché avant d’écrire ; un renvoi ajouté au lieu d’un comportement simple.
- **Règle** : tout lien vers un autre site passe par `boutonExterneHtml`. Quand un choix produit un effet ailleurs, le dire en une phrase et le faire d’office, sans bouton de renvoi.

## Chercher des mots dans un texte préparé avec JSON.stringify (2026-12-25)

Symptôme : le premier mot de chaque ligne de mission n’était jamais reconnu. Cause : un retour à la ligne devient les deux signes « \n », et la lettre reste collée au mot. Les contrôles existants écrivaient des preuves sur une seule ligne, sans ce cas.
- **Règle** : avant de découper en mots un texte issu de `JSON.stringify`, remplacer ces signes par des espaces ; et essayer un filtre sur la réponse à un profil complet (plusieurs lignes par poste), pas seulement sur des listes courtes.

## 9.329 « Problèmes corrigés » oublié pendant neuf jours (2026-12-25)

Symptôme : aucune ligne dans `data/problemesCorriges.js` après le 16/12, alors que des dizaines de défauts étaient corrigés (Denis l'a vu). Cause probable : la règle n'est écrite que dans `TRAVAILLER_AVEC_DENIS.md` et en tête du fichier, pas dans `CLAUDE.md`, et aucun essai ne la surveille.
- **Règle** : à chaque correction visible, la ligne (ou la raison de ne pas en mettre) dans le même commit ; en fin de séance, comparer le registre des bugs avec la dernière date du fichier.

## 9.330 Un lot enregistré alors que son essai échouait (2026-12-25)

Symptôme : des textes de métiers enregistrés avec une tournure interdite (« devient » suivi de « on »), pourtant repérée par l’essai. Cause : la commande enchaînait `node --test ... | grep ... | head -5 && git commit` ; le code de sortie lu était celui de `head`, pas celui de l’essai.
- **Règle** : jamais d’enregistrement derrière un essai passé dans un tube. Lancer l’essai seul (sortie dans un fichier) et n’enregistrer que s’il réussit.

## 9.331 Un rangement fait quand il n’y avait rien à cacher retenait le haut-parleur (2026-12-25)

Symptôme : après un rafraîchissement, le haut-parleur restait derrière la flèche avec deux nouveautés. Cause : « après un rangement à la main il ne revient pas » s’appliquait à tout clic sur la flèche, même fait sans aucune nouveauté, et ce choix est gardé tant que l’onglet est ouvert (un rafraîchissement ne l’efface pas).
- **Règle** : quand un choix de la personne fait taire un signal, vérifier ce qu’elle voyait au moment du choix, et essayer « choisir puis rafraîchir puis nouveau signal ».

## 9.332 Des essais de CV avec un CV d'essai incomplet (2026-12-25)

Symptôme : « tous les modèles essayés » alors que le CV d'essai n'avait ni photo, ni formations, ni langues, ni centres d'intérêt, ni logiciels, ni certifications. Cause : profil repris d'un essai de lettre, sans relire ses rubriques.
- **Règle** : avant un essai « de tout », lister les rubriques et options du CV d'essai et dire à Denis ce qui n'est pas couvert. Essayer au moins un CV complet et un CV presque vide.

## 9.333 Des textes écrits en série avaient laissé de côté des exigences obligatoires (2026-12-25)

- **Symptôme** : une vingtaine des 1 920 textes de métiers disaient comment entrer dans le métier sans citer une pièce que la fiche officielle rend obligatoire (casier, habilitation, certificat) ; les essais étaient verts.
- **Cause** : écriture par lots ; les essais ne contrôlent que la forme.
- **Règle** : après une écriture en série à partir de données, recouper par programme le texte avec la source (diplômes, obligations, chiffres, conditions de travail) avant de dire que c’est fini.

## 9.334 Une hauteur mesurée sur une feuille à hauteur minimale (2026-12-25)
- Symptôme : la mesure « aucune feuille trop haute » était fausse (chaque feuille comparée à sa propre hauteur), puis la marge du fichier Word réduisait toujours le texte au plus petit.
- Cause : une feuille a une hauteur minimale ; sa hauteur ne dit ni ce qu’occupe le contenu ni si elle dépasse la taille prévue.
- Règle : comparer à la taille attendue (A4, A5), jamais à la feuille elle-même ; pour mesurer le contenu, retirer la hauteur minimale le temps de la mesure.

## 9.335 Une ligne ajoutée par script s’est collée à la suivante (2026-12-25)
- Symptôme : la ligne ajoutée au journal des changements et celle d’une autre session n’en faisaient plus qu’une.
- Cause : le script insérait après le titre sans regarder s’il y avait une ligne vide, et sans saut de ligne après le texte ajouté.
- Règle : finir la ligne insérée par un saut de ligne, puis relire les lignes retirées du diff avant d’enregistrer (un ajout seul ne doit rien retirer).
- Aussi (même jour) : un script a cassé `js/app.js`, qui portait des lignes non enregistrées d’une autre session, en cherchant « } else { » n’importe où dans la ligne. Règle : copier le fichier avant de le transformer, chercher un repère en début de ligne, et vérifier la syntaxe avant d’aller plus loin.
- Aussi (25/12/2026) : un script Python a vidé `js/app.js` : `open(p, 'w').write(f(s))` ouvre et vide le fichier avant d’appeler `f`, qui a échoué. Règle : calculer le résultat dans une variable, puis ouvrir en écriture ; garder la copie faite avant.

## 9.335 Un essai construit avec des données que l'application ne produit jamais (2026-12-25)

- Symptôme : le texte piégé de l'offre n'est jamais parti dans la demande ; la résistance au piège n'était donc pas testée.
- Cause : le profil fictif remplissait `lienOffre` et `texteOffre` avec deux valeurs différentes, ce que l'écran ne fait jamais.
- Règle : relire le message construit (le passage attendu y est-il ?) avant de l'envoyer.

## Nommer un écran par son nom interne (25/12/2026)

- **Symptôme** : les annonces « Nouveautés » et « Problèmes corrigés » parlaient de « Mon projet », un nom qui ne s’affiche plus.
- **Cause** : le nom venait des commentaires du code et des échanges, pas de l’écran.
- **Règle** : avant d’écrire un texte pour le public, relever le titre tel qu’il s’affiche (ici « Votre profil »).

## 9.336 Deux textes de maquette plus larges que la fiche, et une bande de titre qui avalait le « Vous êtes ici » (2026-12-26)

- **Symptôme** : la maquette annonçait la prime de déménagement sans la condition des trois enfants, et « jusqu'au 1er avril » pour une démarche à faire AVANT le 1er avril ; à l'écran, la nouvelle bande de titre attirait le « Vous êtes ici » à côté du titre et élargissait la page.
- **Cause** : phrase raccourcie sans relire la rubrique « Pour qui » ; « avant le » recopié en « jusqu'au » ; `ordonnerEnteteModule()` (js/app.js) place le chemin après le bloc du titre seulement s'il ne contient que des H1 et des P.
- **Règle** : un résumé d'une ligne garde la condition qui exclut du monde ; « avant le X » donne pour dernier jour la veille de X ; une bande de titre sur mesure ne contient que le H1 et des paragraphes.

## 9.337 Un délai de la banque affiché parmi les délais de la personne (2026-12-26)

- **Symptôme** : « Délais à ne pas rater » annonçait « 3 jours ouvrés » pour le droit au compte, classé parmi les plus courts.
- **Cause** : la ligne `delai:` reprenait le délai de la banque ; la vraie échéance de la personne (six mois pour se présenter) était dans la même fiche.
- **Règle** : une ligne `delai:` dit ce que la PERSONNE doit faire avant une échéance. Avant de proposer de retirer une ligne, relire toute la fiche : la bonne échéance s'y trouve peut-être.

## 9.338 Une règle annoncée à Denis, jamais essayée seule (2026-12-26)

- **Symptôme** : « proche d’un métier exercé » annoncé comme suffisant pour qu’un métier soit proposé ; sans compétence cochée, rien de proche ne sortait.
- **Cause** : essais faits seulement sur des profils complets ; le test du domaine vérifiait la petite fonction, pas la liste rendue.
- **Règle** : pour chaque critère annoncé, un essai où ce critère est le seul présent, sur la sortie que la personne voit.

## 9.339 Trier une liste change la place : la croix visait la place (2026-12-26)

- **Symptôme** : après un tri selon les situations concrètes, la croix d'une carte de « Votre profil » pouvait écarter un autre métier.
- **Cause** : la carte portait sa place dans la liste affichée, la suppression lisait la liste d'origine.
- **Règle** : après tout tri, filtre ou découpage d'une liste, toucher la croix d'une carte et vérifier le nom retiré.

## 9.340 Proposer de fermer une consigne dont le but chiffré n’est pas atteint (2026-12-26)
Symptôme : « je la note fermée ? » alors que Denis visait 19 et 18 sur 20 et que les listes en étaient à 13.
Cause : les solutions codées ont été prises pour la tâche, alors que la tâche est le résultat ; leurs gains n’avaient pas été essayés avant de les proposer.
Règle : un but chiffré reste ouvert tant qu’il n’est pas atteint ou abandonné par Denis. Essayer chaque levier sur les personnages (simulation) avant de le proposer.

## 9.341 Les intertitres d’une fiche qui n’est pas une aide restaient en « ## » (2026-12-26)

- **Symptôme** : « ## Comment faire » écrit tel quel sur plusieurs fiches déjà en ligne.
- **Cause** : seul le format « aide » (« En bref ») savait afficher les intertitres ; les tests ne regardaient que ce format.
- **Règle** : une nouvelle fiche s’ouvre à l’écran avant d’être dite faite, et un affichage se teste aussi sur le format qui n’est pas celui d’origine.

## 9.342 Une note donnée sur la seule réponse de l’assistant, sans les contrôles de l’application (2026-12-26)
Symptôme : « Reformuler mon CV » noté 17 à Denis parce que la réponse ne signalait pas une fin avant le début. L’application pose elle-même cette question après la réponse (`pointsDatesIncoherentes`). Cause : la note portait sur le texte de l’assistant, pas sur ce que la personne voit. Règle : avant de noter une demande sous 18, passer la réponse par la lecture de l’application (ou chercher le contrôle dans le code) et ne compter que les défauts que la personne verrait.

## 9.343 Ajouter à une liste limitée en chasse d’autres métiers (2026-12-26)
Symptôme : avec les métiers proches officiels, « Gardien d’immeuble » sortait de la liste d’un agent de sécurité.
Cause : la liste était limitée à dix ; les nouveaux prenaient la place des anciens. L’essai n’avait regardé que les nouveaux.
Règle : après un ajout à une liste, comparer avant et après sur la même saisie et lister ce qui disparaît. Écrire la saisie des personnages d’essai.

## 9.344 Le résumé en tête d’une page officielle est plus large que ses cas (2026-12-26)
Symptôme : « déménagement récent » donnait jusqu’au 1er avril pour s’inscrire sur les listes électorales. C’est faux pour un déménagement ordinaire.
Cause : la phrase de tête de la page Service Public recopiée sans ouvrir les cas dépliés, qui la restreignent (travail, retraite d’un agent public, militaire).
Règle : pour une date ou un droit « selon votre situation », lire chaque cas déplié avant d’écrire, surtout le cas ordinaire.

## 9.345 Un lien « métiers proches » lu dans les deux sens (2026-12-26)

- **Symptôme** : à qui veut devenir formateur, « Cuisinier » était ajouté comme métier proche « d’après France Travail ».
- **Cause** : la fonction d’appui sert à comparer deux métiers (dans les deux sens) ; elle a été reprise pour proposer un métier, alors que la mobilité officielle va d’un métier vers un autre.
- **Règle** : avant de reprendre une fonction de comparaison pour écrire une phrase (« d’après… »), vérifier que la source dit bien cette phrase, dans ce sens.

## 9.346 « Les vérifications sont terminées » alors que des points ne l’étaient pas (2026-12-26)

- **Symptôme** : les vidéos proposées avec la phrase « les vérifications avant les vidéos sont terminées » ; à la question de Denis, des points de sa demande restaient non refaits (notes par partie, vitesse du CV, nettoyage).
- **Cause** : la liste à cocher ne reprenait pas tous les points de la demande de départ ; cases toutes cochées pris pour demande entièrement faite.
- **Règle** : avant d’annoncer qu’un chantier est terminé, relire la demande de départ mot à mot, point par point, et dire les limites de chacun.

## 9.347 Des choix d’essai qui n’existent pas, ignorés sans rien dire (2026-12-26)

- **Symptôme** : trois profils d’évaluation cochaient « expliquer », « entretenir », « cultiver » ou « personnes en difficulté » sous des identifiants inventés ; le moteur les ignorait.
- **Cause** : identifiants écrits de mémoire, sans les relire dans le catalogue ; rien ne signale un identifiant inconnu.
- **Règle** : avant de noter un essai, vérifier que chaque identifiant saisi existe dans son catalogue.

## 9.348 Un seuil réglé sur une autre mesure que celle du code (26/12/2026)

- **Symptôme** : le seuil choisi devait écarter « Croupier » ; il ne l’écartait pas.
- **Cause** : la mesure faite à part ne comptait pas la signature officielle, que la fonction du code ajoute.
- **Règle** : régler un seuil avec la fonction même que le code appellera.

## 9.349 Un bloc ajouté à une page qui a une seconde vue (26/12/2026)
**Symptôme** : le bloc du filigrane se lisait dans « Alertes arnaques » de « Comprendre le cadre », pas dans les Nouveautés.
**Cause** : le bloc a été ajouté à la page seule, alors que les Nouveautés assemblent leurs conseils par leur propre façade.
**Règle** : « Délais » et « Alertes arnaques » se lisent à deux endroits. Un nouveau bloc passe par la fonction commune (`_comprendreLeCadreRenduConseils`), puis se vérifie à l’écran aux deux endroits.

## 9.350 Une note annoncée avant d’avoir rejoué (26/12/2026)

- **Symptôme** : « Explorer les métiers » annoncé à environ 17 sur 20 après le troisième levier ; rejoué, il est à 16,2.
- **Cause** : estimation faite sur le seul profil que le levier corrige, sans regarder ce qu’il dérange ailleurs.
- **Règle** : rejouer tous les profils avant d’annoncer une note ; sinon, ne pas en donner.

## 9.351 Relire un CV produit contre la liste de ce que la personne a donné (26/12/2026)

- **Symptôme** : voie « garder et compléter » jugée corrigée et enregistrée alors que la cueillette de 2017 manquait dans les expériences.
- **Cause** : relecture de ce qui est écrit sur le CV, pas de ce qui aurait dû y être.
- **Règle** : avant de noter un CV, cocher un à un les emplois, formations, langues et permis donnés au départ.

## 9.352 Une règle de proposition posée sur un seul des calculs (26/12/2026)

- **Symptôme** : « Professeur de musique » annoncé comme retiré, encore proposé après « Ça me parle » et dans « Votre profil ».
- **Cause** : la règle était écrite dans un module, sur un seul des trois chemins qui classent des métiers.
- **Règle** : une règle « ne pas proposer » s'écrit à côté des données (data/metiers.js) et se vérifie à l'écran sur les trois listes : après les réponses, après « Ça me parle », « Votre profil ».

## 9.353 Une commande bloquée et un ancien journal de tests pris pour le nouveau (27/12/2026)

- **Symptôme** : modifications annoncées « en cours de test » alors qu’aucune n’était faite ; le journal affichait encore « 4728 tests réussis ».
- **Cause** : un `cat > /dev/null` placé avant un heredoc attendait une saisie ; le journal lu datait du lancement précédent.
- **Règle** : après un patch, contrôler `git status` avant de lire un résultat, et vérifier l’heure du journal ; patch par fichier script, jamais enchaîné après une commande qui lit l’entrée.

### 9.354 Un texte officiel de plusieurs phrases, lu sur sa seule dernière phrase (27/12/2026)

- **Symptôme** : des métiers annoncés « sans diplôme » ou à Bac+5 à tort, en ligne.
- **Cause** : la lecture des fichiers gardait la dernière phrase du texte d’accès.
- **Règle** : avant de calculer une valeur sur un champ officiel, compter les fiches qui ont plusieurs lignes et comparer le résultat sur le texte entier.

### 9.355 Comparer avant et après : figer le tirage au sort et poser l’état directement (27/12/2026)

- **Symptôme** : des listes différentes pour les mêmes réponses, prises d’abord pour un effet du changement.
- **Cause** : sans expérience, une partie des métiers est tirée au sort ; et le script d’essai recliquait des réponses déjà cochées, ce qui les décochait.
- **Règle** : rejouer deux fois à l’identique avant de comparer ; figer `Math.random` ; écrire les réponses dans le dossier au lieu de cliquer.

### 9.356 Une comparaison automatique ne prouve pas que le reste est juste (27/12/2026)

- **Symptôme** : après la relecture de 127 niveaux d’accès, 47 métiers « sans diplôme » restaient annoncés au CAP ou plus, et le reste avait été dit cohérent.
- **Cause** : la liste à relire venait d’une comparaison avec une lecture automatique qui ignorait « sans qualification » dès qu’un diplôme était cité.
- **Règle** : après une correction, chercher le défaut par un second chemin (ici les mots « sans diplôme ») avant de dire que le reste va bien.

### 9.357 Chercher une seule tournure et annoncer « tout est corrigé »

Symptôme : après la consigne 1160, « Cascadeur » restait affiché « Bac + 3 » alors que le texte officiel dit que l’accès « n’est pas conditionné par la détention d’un diplôme ». Cause : la recherche ne portait que sur « sans diplôme » et « sans qualification ». Règle : avant d’annoncer qu’un défaut de texte est corrigé partout, chercher aussi les autres façons de dire la même chose, puis recouper avec une seconde source (ici les textes « Au quotidien »).

### 9.358 Une phrase répétée sur des dizaines de cartes, vérifiée sur les textes avant la maquette (27/12/2026)

- **Symptôme** : « Aucun diplôme cité » montré dans la maquette, alors que le texte officiel du cariste conseille un CAP ou un Bac pro. Plus tôt, « une cinquantaine à permis ou agrément » annoncés pour 20 réels.
- **Cause** : un nombre et une formule tirés d’un tri automatique, sans avoir lu les textes un par un.
- **Règle** : avant de proposer, lire tous les textes concernés ; la phrase commune doit être vraie pour chacun.

### 9.359 Recommander un gros chantier avant de l’avoir essayé, et annoncer des gains au dixième de point (27/12/2026)

- **Symptôme** : « écrire le cœur de chaque métier » recommandé comme le levier principal ; essayé, il ne change rien. Des progrès de 0,1 à 0,2 point annoncés.
- **Cause** : une explication plausible prise pour un résultat ; des notes d’impression traitées comme une mesure.
- **Règle** : essayer sur un lot, listes mélangées, avant de recommander ; ne pas annoncer un écart plus petit que le bruit de la note.

### 9.360 Un film qui saute une étape sans le dire : « .catch(() => {}) » sur un clic (27/12/2026)

- **Symptôme** : le film « Comparer mes pistes » finissait sur un bouton gris ; la situation n’avait jamais été choisie, et l’essai à blanc passait.
- **Cause** : le clic refermait une rubrique déjà ouverte, puis le clic suivant échouait en silence, avalé par `.catch(() => {})`.
- **Règle** : dans un film, un clic raté se voit ; vérifier l’état (`isVisible`) au lieu d’avaler l’erreur, et regarder les images jusqu’à la dernière.

### 9.361 Une note sur 20 sans juge fixe n’est pas une mesure (27/12/2026)
Symptôme : des notes suivies pendant des dizaines de consignes (16,3), données par Claude seul, avec une méthode qui a changé. Les mêmes 17 listes valent 17,4 pour ChatGPT et 13,1 pour Claude.
Règle : dire qui juge et comment ; ne jamais comparer deux notes de juges ou de grilles différents ; mesurer un gain par deux versions jugées en même temps, à l’aveugle.

### 9.360 Compléter une liste sans regarder ce qui est ajouté (27/12/2026)

- **Symptôme** : la liste complétée jusqu’à dix métiers à portée allait chercher « Esthéticienne » pour une personne qui veut aider, nettoyer et cuisiner.
- **Cause** : correction vérifiée sur le nombre de métiers, pas sur les métiers ajoutés.
- **Règle** : après une correction qui ajoute des résultats, lire un par un les résultats ajoutés.

### 9.362 Dire que l’application n’a pas quelque chose sans avoir lu le code (27/12/2026)

- **Symptôme** : en comparant avec un test en ligne, Claude a annoncé que la raison sous chaque métier n’existait que sur un chemin ; Denis a demandé de la coder, alors qu’elle existait sur presque tous.
- **Cause** : comparaison faite de mémoire avec l’application, sans ouvrir les écrans.
- **Règle** : avant de proposer « ce que l’autre outil a et pas nous », vérifier dans le code chaque chemin concerné (déjà exigé par « audit du code réel avant tout plan »).

### 9.363 Annoncer une note sans avoir mesuré la variation du juge (27/12/2026)

- **Symptôme** : « 16 sur 20 » annoncé, puis 13 pour les mêmes métiers et les mêmes personnes, jugés une autre fois ; Denis a cru à une perte de 2 points.
- **Cause** : un seul jugement d’un assistant pris comme mesure ; les comparaisons étaient faites à juge égal (9.361), mais la note elle-même n’avait jamais été rejugée.
- **Règle** : avant d’annoncer une note ou un gain, faire juger deux fois la même liste et donner l’écart avec la note. Un gain plus petit que cet écart n’en est pas un.

### 9.364 Annoncer un défaut ou un gain mesuré sur le calcul, pas sur l’écran (29/12/2026)

- **Symptôme** : « le préparateur de bateau est proposé au cuisinier » (il était replié), puis « l’accompagnant éducatif n’apparaît pas après le ménage à domicile » (il apparaissait déjà) : deux annonces à corriger.
- **Cause** : lecture de la liste rendue par le moteur, ou de la liste officielle de France Travail, au lieu des groupes réellement affichés ; une mesure en plus faite sans le répertoire des intitulés chargé.
- **Règle** : avant d’annoncer un défaut ou un gain de propositions, lire l’écran (groupes, métiers repliés, niveau indiqué ou non), répertoire chargé.

### 9.365 Annoncer « toutes les entreprises faites » sans repasser la source (29/12/2026)

- **Symptôme** : la prospection des 10 salariés et plus annoncée terminée ; une entreprise trouvée par hasard avec La Bonne Boîte a montré des oublis (158 établissements à revoir, 95 fiches ajoutées, surtout à Limoges et Brive).
- **Cause** : les relevés écartaient d’avance tout nom déjà présent quelque part dans le registre (chaînes surtout), et la demande commune par commune, sans filtre de taille, peut sauter des résultats.
- **Règle** : avant d’écrire « complet », repasser la source avec une demande différente (`controle-trous.js`) et recouper par commune, jamais sur le nom seul.

### 9.367 Un relevé qui écarte toute une catégorie sans le dire (29/12/2026)

- **Symptôme** : aucune maison de retraite publique ajoutée par les relevés ; vu seulement avec La Bonne Boîte (25 établissements).
- **Cause** : les programmes de relevé écartaient tous les organismes publics, sans que Denis l’ait décidé ni su.
- **Règle** : toute exclusion d’un relevé est annoncée à Denis avec ce qu’elle retire, avant d’écrire « complet ».
