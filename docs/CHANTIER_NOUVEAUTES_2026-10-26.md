# Chantier « Nouveautés » : un bouton toujours visible et un historique (décisions de Denis, 26/10/2026)

Statut : **CODÉ ET VÉRIFIÉ le 26/10/2026** (maquette validée par Denis : `docs/MAQUETTE_NOUVEAUTES_2026-10-26.html`). Bouton `#btnNouveautes` (4e icône de la ligne du haut), page `nouveautes`, données `data/nouveautes.js` (7 premières lignes tirées de la liste partenaires), recherche de l'accueil, brique B.54. Pour ajouter une nouveauté : une ligne dans `data/nouveautes.js`. Reste : essai réel de Denis, et l'envoi sur GitHub pour que les partenaires la voient.

## Consigne 741 (08/12/2026) : page refaite, FAITE, vérifiée et en ligne (envoi GitHub e97acaf8)

Cible : `docs/MAQUETTE_NOUVEAUTES_CLAIRE_2026-12-08.html` (« Fond pâle », icônes fixes, seul « Lire » réagit au survol, pastilles « Fiche mise à jour » et « Nouvelle fiche » gardées). Vérifiée sur ordinateur, à 375 px, à 320 px en très gros caractères, en mode sombre, en couleurs verte et orange. Le style de la page (`css/style.css`) est parti dans le commit 37917d96 de l'autre conversation ; ses retouches et le reste sont dans le commit suivant de la page.

**Reste** : essai et validation de Denis ; films de la page à refaire (`docs/TACHES_VALIDEES.md`). Points signalés à Denis : « Prochaines dates » des Chiffres ne montre que les vraies données (pas la ligne du 28/01/2027 écrite à la main dans la maquette). La vue « Récemment » de Comprendre le cadre a été alignée sur la même règle le 08/12 (demande de Denis).

**Consignes 870 et 895 (14/12/2026), fermées** : les cinq films de la page sont refaits (nouveaux boutons, « En discussion », « Abandonné », explications sous les changements). Pas en ligne à la clôture.

**Consignes 743 à 745 (08/12/2026), en ligne, films compris (envois a831c174 puis 36d4a773 = master be8af91d)** : « Nouveautés de l’application » montre 3 fiches nouvelles et 5 anciennes, puis « 10 suivantes » et « Tout voir ». Recherche d’un mot ajoutée le 08/12/2026 (champ commun `_nvChampRecherche`, titre + texte + module + carte), en ligne (envoi 251d817b = master 5a89b8e3).

## Décisions
1. **Un bouton « Nouveautés » accessible et visible à tout moment** (pas seulement à la première visite, pas seulement pour les partenaires). Il reste affiché en continu.
2. **Les ajouts récents portent la marque « Nouveau »** (une étiquette sur chaque ligne récente, pendant une durée à fixer, par exemple 30 jours) : la personne voit d'un coup d'oeil ce qui vient d'arriver.
3. **Un historique de tout ce qui s'est passé**, daté en français, du plus récent au plus ancien, rangé par mois.
4. **Premier contenu** : le parcours et tout ce qui a été ajouté depuis la version précédente, tiré de `docs/NOUVEAUTES_POUR_LES_PARTENAIRES_2026-10-26.md` (la version détaillée). Les nouveautés suivantes se rédigent ensuite avec Denis, une ligne à chaque fois.
5. **Le courriel mensuel aux partenaires** est la copie de la liste du mois : un seul texte à écrire pour les deux usages.

## À trancher à la maquette
- Où mettre le bouton pour qu'il reste visible partout (accueil seulement, ou aussi dans l'en-tête de chaque page).
- Durée de l'étiquette « Nouveau ».
- Ne lister que ce qui est ouvert au public (jamais une fonction encore fermée, comme « Mon territoire »).

## Ce qui est prévu côté technique
- Un fichier de données, une ligne par nouveauté : date, titre court, une ou deux phrases simples, étiquette éventuelle, lien vers le module.
- Une page simple (modèle des pages existantes), recherche de l'accueil et mode sombre branchés dès la création.
- Visible pour les partenaires seulement après l'envoi sur GitHub.
