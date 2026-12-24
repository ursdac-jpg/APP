# Chantier : mettre en page les documents remis (consignes 1051 et 1054)

Ouvert le 24/12/2026. Demande de Denis : des documents plus clairs, plus faciles à lire et à retenir, attirants et cohérents entre eux. **Les demandes à l’assistant ne changent pas** : seule la présentation change. Maquette avant tout code, puis enchaîner sur les documents suivants.

## Où nous en sommes

- **1. « Mes compétences »** : cinq présentations codées le 24/12/2026 (consigne 1056), dans `modules/mes-competences/feuille.js` (un seul dessin pour l’écran et le PDF, liste `MESCOMP_PRESENTATIONS`). La présentation choisie est gardée dans `options.presentation`. Maquette de départ : `MAQUETTE_DOCUMENT_MES_COMPETENCES_2026-12-24.html`.
  - Cinquième présentation : la carte en branches (maquette `MAQUETTE_MES_COMPETENCES_CINQUIEME_2026-12-24.html`, choix A de Denis). Elle tient en 2 pages (3 avec 18 compétences) et ne montre pas les phrases des documents.
  - Le Word (`exportDocx.js`) reste en liste simple sauf demande : le PDF est la référence.
  - Pour les documents suivants : partir de ce dessin (bandeaux de famille, pictogrammes, pages), et proposer un choix de présentations quand le document est pour la personne.

## Les autres documents, dans l’ordre proposé

Pas encore regardés un par un (sauf mention) : chacun sera regardé avec un exemple avant sa maquette.

1. « Mes compétences » (fait).
2. La préparation à l’entretien : la fiche en PDF et Word (les schémas sont faits depuis le 24/12/2026), « Mon entretien avancé » (« Cohérence de mon dossier »), les fiches de « Un CV, plusieurs métiers ».
   - La fiche : maquette `MAQUETTE_FICHE_ENTRETIEN_2026-12-24.html` (le chemin, l’antisèche, les cartes à découper, en grands caractères). **Branché le 2026-12-24** (consigne 1057) : la personne choisit dans « La mise en page » la présentation (`modules/entretien-editor/presentationsEntretien.js`), le papier et la couleur ; le Word n’existe que pour « La fiche simple ». **Terminé, fermé par Denis** (« Oui, fermée »). Avant ce travail, pour mémoire : le PDF de la fiche est une longue liste serrée, et le PDF des schémas ne reprend ni les points à préparer ni les questions à poser.
   - « Mon entretien avancé » (24/12/2026) : maquette `MAQUETTE_ENTRETIEN_AVANCE_2026-12-24.html` (« Je garde, je travaille », les cartes d’entraînement, en grands caractères, le compte rendu complet), choix dans la page à la place de la fenêtre d’aperçu. **Codé le 2026-12-24** (« Oui, coder ») : `modules/coherence-transversale/presentationsAvance.js`, le choix est celui de la fiche rapide (partagé). **Terminé, fermé par Denis** (« Oui, fermée »).
   - « Un CV, plusieurs métiers » (24/12/2026) : maquette `MAQUETTE_ENTRETIEN_PAR_METIER_2026-12-24.html` (l’essentiel à relire, les cartes d’entraînement, en grands caractères, la feuille complète ; un même choix pour tous les métiers). **Codé le 2026-12-24** (« Oui, coder ») : `modules/un-cv-plusieurs-metiers/presentationsPreparation.js`, page 8 ; les boutons de la page 7 mènent au choix tant qu’il n’est pas fait. **Terminé, fermé par Denis** (« Oui, fermée »).
   - À garder au codage : le Word ; la fiche PDF actuelle (avec le choix de la couleur) comme un choix de plus ; les schémas à l’écran.
3. « Mes résultats » (ne jamais dire « sur moi » ni « sur soi », trop intrusif, consigne 1061) : « Ma synthèse » (Explorer les métiers), « Mon plan », « Ce qui compte pour moi » (deux feuilles).
   - Maquette du 24/12/2026 : `MAQUETTE_MES_RESULTATS_2026-12-24.html` (une couleur par partie, chaque partie dans son cadre, en grands caractères, la feuille simple ; « L’essentiel d’abord » pour la synthèse). Le contenu des feuilles ne change pas. Codée le 24/12/2026 (accord de Denis « Oui, coder ») ; la feuille simple reste celle d’avant. Le choix dure le temps de la visite (pas dans la disquette). **Terminé, fermé par Denis** (« Oui, fermée »).
4. Les avis sur la candidature : la fiche résumé d’« Analyser ma candidature », « Point sur ma situation » (Regard extérieur), « Un regard sur mon CV : ma fiche ».
   - Maquette du 24/12/2026 : `MAQUETTE_MES_AVIS_2026-12-24.html` (l’essentiel d’abord, une couleur par partie, en grands caractères, la feuille simple ; choix dans la page, à la place des fenêtres d’aperçu). Le contenu ne change pas. **Codé le 24/12/2026** (« Oui, coder ») : le bloc « La mise en page » remplace les deux fenêtres d’aperçu et le bouton « Imprimer mes conseils » (`presentationsFeuilles.js`). **Terminé, fermé par Denis** (« Oui, fermée »).
   - Corrigé le même jour sans attendre : les feuilles imprimaient des boutons et des phrases de l’écran.
5. Les aide-mémoire : « Les mots de mon CV », les impressions des chiffres (« Ma fiche de chiffres », la vue d’ensemble).
   - Maquette du 24/12/2026 : `MAQUETTE_MES_AIDE_MEMOIRE_2026-12-24.html`. **Codé et fermé le 24/12/2026** (« Oui, coder », puis « Oui, fermée ») : le bloc « La mise en page » sur « Ce que vous emportez » (à la place du bouton « Imprimer »), sous « Ma fiche de chiffres » et sous la vue d’ensemble (le bouton l’ouvre et la referme). Quand la vue d’ensemble montre des écarts entre territoires, « L’essentiel d’abord » les laisse de côté.
   - Corrigé avant : la règle d’impression qui rendait les pages blanches (`ERREURS_ET_BUGS.md`).

Hors sujet ici : le CV et la lettre, déjà riches en modèles.
