# Chantier : Introduction de l'application (page, diaporama, vidéo), dernier chantier des vidéos (consigne 685)

> Rédigé le 03/12/2026, à la fin des étapes 1 à 5 de `docs/CHANTIER_VIDEOS_REFAITES.md`. État : **préparé, rien codé**. Bloqué sur un point qui est à Denis : la validation des textes de la légende des repères (consigne 678).

## 1. Ce qui est demandé (consignes 678, 685, 693)

- L'Introduction de l'application (bouton « Introduction » en haut à droite : page, diaporama, vidéo) est travaillée en tout dernier.
- Elle doit présenter le principe des deux repères (temps à prévoir, autonomie demandée) et leur légende.
- Vidéo de 5 à 10 minutes si utile, avec la même frise de repères que les autres vidéos ; textes écrits relus ; diaporama complété.

## 2. État réel du code (audité le 03/12/2026)

- Fichiers : `modules/introduction/index.js` (page), `diaporama.js` (diaporama), `video.js` (vidéo), `logique.js`. Images dans `images/introduction/`.
- La page et le diaporama citent déjà « Explorer les métiers », « Ce qui compte pour moi », « Bien utiliser l'IA » et « Candidature express » (lignes lues sur l'accueil, jamais recopiées).
- **Aucune mention des repères de temps et d'autonomie** dans `modules/introduction/`.
- La légende des repères n'est pas encore branchée : `LEGENDE_REPERES` existe dans `data/tempsModules.js` (source unique prévue), maquette `docs/MAQUETTE_LEGENDE_REPERES_2026-12-01.html`, mais aucune page ne la lit (seul le test `tests/tempsModules.test.js` la connaît).
- La vidéo d'introduction (`video/presentation.mp4`) date du 12/11/2026, voix Piper, ancien format (pas de frise, pas de lecteur B.63).
- Images de la page et du diaporama encore à refaire (état des lieux du 23/11, `docs/ETAT_DES_LIEUX_INTRODUCTION_2026-11-23.md`) : `i_cv_3_parcours`, `i_cv_4_profil` (parcours « Créer » changé), puis comparaison de toutes les autres captures à l'application actuelle.

## 3. Textes de la légende à valider par Denis (déjà dans `data/tempsModules.js`)

Titre : « Comment lire ces deux repères ».

- Temps : « Une idée de la durée, sans aucune minute annoncée : vous avancez à votre façon, et vous pouvez vous arrêter et reprendre. » ; Rapide : « Une séance courte suffit pour aller au bout. » ; Un peu plus long : « Prévoyez une séance plus longue, ou deux courtes. » ; À votre rythme : « Prenez le temps qu'il faut, en plusieurs fois si vous voulez : rien n'est chronométré. »
- Autonomie : « Ce que ce chemin vous demande, jamais ce que vous valez : aucun niveau n'est meilleur qu'un autre. » ; Pas à pas : « L'application vous guide d'écran en écran : vous suivez. » ; Des choix à faire : « Vous choisissez, et vous écrivez quelques lignes sur vous. » ; Vous menez : « Vous formulez vous-même, ou vous utilisez votre assistant en ligne sans que l'application vous guide. »

## 4. Plan en cinq étapes (après validation des textes)

1. **Légende (consigne 678)** : un bloc en bas de chaque page de présentation de module (et de chemin), lu dans `LEGENDE_REPERES` ; un clic sur un repère descend à ce bloc ; mode sombre, téléphone ; test de non-régression. Effort moyen. Risque : toucher la page commune de présentation (B.63 et `_htmlBandeRevoirModule`), grep sur tout le dépôt avant.
2. **Page et diaporama** : une rubrique « Deux repères pour choisir » (même source), textes relus (moins de « on », jamais « aimer travailler »), captures refaites en vue publique (`http://Pc-Denis:8123`). Effort moyen.
3. **Scénario de la vidéo** : texte validé par Denis (5 à 10 minutes, même frise), nouveau format (`cleApp`, `essentiel`, blocs avec `cle`). Effort haut (rédaction).
4. **Tournage** : chaîne `docs/video_presentation/court`, voix Kokoro, essai à blanc, vérification de l'ancienne barre (détecteur intégré), vignette, résumé, entrée dans `VIDEOS_PRESENTATION`. Effort moyen.
5. **Fin** : ligne Nouveautés, journal, `BRIQUES_COMMUNES.md`, `ETAT_DES_CHANTIERS.md`.

## 5. Autre décision en attente de Denis (avis de Claude en section 7 de `docs/REPERTOIRE_VIDEOS_2026-12-02.md`)

Vidéos manquantes : recommandation de deux nouveaux gestes seulement (chercher depuis l'accueil, faire à la main) et de poser les gestes existants sur les pages qui demandent un Ctrl + V sans vidéo (Candidature express, Les mots de votre CV, Un regard sur mon CV).

## 6. Fin du chantier (03/12/2026)

FAIT : légende des repères validée et posée, page Introduction (rubrique « Deux repères pour choisir »), diaporama, 13 images refaites en vue publique, film `introduction` (4 min 34 s, 15 passages, frise et résumé), page `introduction-video` sur le lecteur B.63, ancien `video/presentation.mp4` et `.vtt` supprimés (test et aide contextuelle adaptés). Réserves : film un peu sous les 5 minutes demandées (la voix dit tout ce que montre l'écran, rien n'a été étiré), captures lettre, entretien, bilan, chiffres, employeurs et modèles non rapprochées une à une de l'application actuelle, lecteur non essayé sur un vrai téléphone.
