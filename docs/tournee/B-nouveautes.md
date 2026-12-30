# Passage B : ce qui a paru

`node scripts/tournee.js passage B en-cours`

**Une seule collecte** depuis la dernière tournée : elle remplace la veille de la semaine, les dix messages du mois et le balayage du trimestre.

1. **Journal officiel** : `outils/veilleJorf.js` (`lire({ jours })`, 14 au plus) lit les données ouvertes. Légifrance est fermé aux robots : le texte des articles se lit dans les mêmes archives.
2. **Actualités officielles** : service-public (particuliers et entreprendre), ministères du Travail, de la Santé, du Logement, de l'Intérieur, France Travail, Caf, ameli, Urssaf, Banque de France, Commission de régulation de l'énergie, CNIL (données personnelles, fichiers, décisions automatisées : `cnil.fr/fr/actualites`), Sénat et Assemblée pour ce qui est annoncé. **Chaque site, un par un** : note la page lue avec `controle B "<quoi>" "<résultat>" <page>` ; le point `B.actualites` est refusé tant qu'il en manque un.
2 bis. **Les sources apportées par Denis** (consigne 1201, point `B.sources-apportees`) : chaque site de « apportees » dans `outils/sources_tournee.json`, ce qu'il a publié depuis la dernière tournée. Noter la page lue avec `controle B`. Un site fermé aux robots monte l'échelle de vérification.
3. **Grille** : parcours les 10 groupes de domaines des messages du mois (l'outil les construit ; les intitulés sont ceux des rubriques `##` du dernier `contenu/balayage/AAAA-MM.md`). Aucun groupe sauté : note chacun avec `controle`, même « rien de nouveau ».
4. **Sites que les assistants ne lisent pas** : la liste `SITES_BLOQUES` de `outils/veille.html`. Essaie ; si la page est fermée, `ouvrir`.
5. **Un seul tri**, pour chaque nouveauté : déjà dite par nos fiches (rien), mise à jour, fiche nouvelle, retrait, changement à annoncer (`balayage.json`), écartée. Tout changement de droit a aussi sa ligne dans `balayage.json`.
6. **Doublons et formats** : étapes 4 et 5 de `.claude/commands/veille.md`, sans exception.
6 bis. **Second niveau de lecture, obligatoire pour CHAQUE changement** (consigne 849). Sans lui, la personne n'a que deux phrases. Deux cas :
   - une fiche publiée couvre vraiment le changement : `fiche_liee` (`rayon/identifiant`), donne « Lire la fiche en entier » ; on ne réécrit pas un deuxième texte ;
   - sinon : `detail`, le texte complet (« Lire plus d'informations »), écrit d'après la page officielle ouverte : « # Ce qui change », « # Où on en est aujourd'hui », « # Qui est concerné », « # Que faire » ; pour une règle pas encore en vigueur, « Ce qui est annoncé » et « Ce qui n'est pas encore décidé ». Phrases courtes, aucun sigle non expliqué, aucun chiffre ni date absent de la page lue, 3 000 signes au plus.
   `controler` refuse un changement qui n'a ni l'un ni l'autre.
6 ter. **Les mesures « En discussion »** (consignes 851 et 853, point `B.en-discussion`), à chaque tournée :
   - **chaque** changement qui porte « Statut : en discussion » (`grep -rn "Statut : en discussion" modules/comprendre-le-cadre/contenu/balayage`) : ouvrir la page officielle et dire où cela en est. Trois issues : toujours en débat (mettre à jour le texte « Où cela en est » et « Vérifié le ») ; **décidé** (texte publié) : réécrire « Type », « Ce qui change » et le « detail » en explication complète, comme les autres changements, et remplacer le statut par « confirmé le AAAA-MM-JJ » ; **voté par le Parlement mais pas encore publié au Journal officiel** : réécrire la carte de la même façon avec « voté le AAAA-MM-JJ » (pastille « Voté »), dire qu’il n’est pas encore officiel, puis passer à « confirmé le » à la publication ; **abandonné** ou retiré du texte voté : « abandonné le AAAA-MM-JJ » et dire en une phrase que la mesure ne s'appliquera pas (jamais effacé : des personnes en ont entendu parler). Dans les trois derniers cas, mettre « Vérifié le » à la date du jour : c’est ce qui place la carte dans « Nouveau » pendant une semaine. Le rangement suit tout seul (tableau « Où va une carte », à la fin de ce fichier) ;
   - **chercher de nouveaux sujets** sur les sites de `data/sitesSuivi.js` (la liste montrée aux personnes) et plus largement : ce qui touche le budget des personnes (prix, aides, impôt, santé, logement, transports). Un média sert à être prévenu ; la carte cite le texte officiel dès qu'il existe, sinon le dit ;
   - « nature » d'une mesure non décidée : écrire « projet de loi », « proposition de loi » ou « pas encore adopté » (le statut « en discussion » est alors ajouté tout seul), « en_vigueur » : « sans objet ».

   - **date de retour** (consigne 866) : chaque sujet « en discussion » porte « Revoir le : AAAA-MM-JJ » ; la mettre à jour à chaque passage, choisie selon la date prévue du vote ou de l’entrée en vigueur, puis lancer `node scripts/rappelsDiscussion.js --creer` (consigne 918). À une date de retour, revoir **tous** les sujets qui la portent. Quand c’est **décidé** : proposer au sas une **fiche nouvelle** si aucune ne couvre le sujet, sinon la **mise à jour** de la fiche existante ; quand c’est **abandonné** : le noter abandonné. Le « detail » dit, en mots simples : qui propose et qui vote, pourquoi et d'après qui, qui y gagne et qui y perd, combien cela coûte ou rapporte, un exemple avant et après, et quand nous revérifierons (consigne 865). Aucun avis de notre part : chaque raison est attribuée ;
   - **toutes les sources suivies** (consigne 869) : lancer `node scripts/sitesSuivis.js <date de la dernière tournée>`, lire le relevé, ouvrir dans Chrome les sites non lus (consigne 916), puis parcourir chaque site de `data/sitesSuivi.js` pour ce qui a paru **entre la date de la dernière tournée et aujourd'hui**.

6 quinquies. **Ce qui est abandonné ou arrêté** (consignes 867 et 873 à 875, avec `B.en-discussion`) : on n'efface jamais.
   - mesure en discussion abandonnée : « abandonné le AAAA-MM-JJ » et un « detail » qui dit pourquoi, par qui, quelle décision ;
   - aide, dispositif ou structure arrêté (repéré dans une fiche, le Lexique ou l'actualité) : fiche gardée en « statut: abandonne » avec `abandonne_le` et `abandon_explication` ; carte dans `balayage/<mois de l'arrêt>.md` avec « Archive : oui » (jamais annoncée comme nouvelle) ; ce que c'était, combien de temps, pourquoi, « Et maintenant » (remplacement ou complément quand il existe) ; liens vers le texte officiel. Les mots du Lexique et les mentions des fiches restent, présentés comme arrêtés, avec le renvoi vers la fiche.

6 quater. **Les règles européennes à appliquer en France** (consigne 856, point `B.europe`), à chaque tournée : chercher les directives et règlements qui touchent le public (emploi, salaire, handicap, logement, consommation, protection sociale, séjour) dont la France doit s'occuper : en retard, avec une échéance à venir, ou tout juste appliqués par une loi, une ordonnance ou un décret. Page officielle ouverte (Journal officiel de l'Union européenne, Sénat, Assemblée nationale, Vie publique, Légifrance). Pas encore appliqué : un changement « Statut : en discussion » dans le balayage du mois, avec la date limite et ce qui reste inchangé pour l'instant ; appliqué : « confirmé le » et report dans les fiches. Chaque date limite à venir se programme (`programmer`). Déjà suivis le 13/12/2026 : transparence des salaires (projet de loi Sénat n° 944), travail de plateforme (échéance du 02/12/2026), carte européenne du handicap (05/06/2027 et 05/06/2028).
6 sexies. **Pas de confirmation officielle = vérification programmée** (consigne 1025). Toute information utile à notre public mais **pas confirmée par un texte officiel** (doute, information incomplète, annonce, article de presse, avis d’un assistant) reçoit, le jour même, une tâche dans `outils/taches_programmees.json` : titre commençant par « À confirmer : », date de vérification à 24 ou 48 heures, ou à la date annoncée si elle est connue, ce qu’il faut chercher et où. On ne l’écrit pas comme un fait dans l’application ; on sait ce qu’on cherche quand le texte paraît. La tâche se ferme quand c’est confirmé (et reporté dans les fiches) ou démenti ; sinon on la reporte.
6 septies. **Répercuter dans les aides** (consigne 1195) : toute information trouvée ici (montant, plafond, date, aide nouvelle, aide arrêtée) se répercute le jour même dans les fiches que montre la page « Les aides » : « node scripts/chercherValeur.js "<ancienne valeur>" » liste les endroits, puis les règles de « Aides.md » (nouvelle, arrêtée, rangement).
7. **Recoupement** avec ChatGPT sans compte, par paquets de trois sujets au plus.
8. Dépôt dans `outils/retours/<jour>/propositions/` (`balayage.json`, `fiches-hebdo.md`), puis `node scripts/veilleProposer.js controler` jusqu'à « Rien à corriger ».

`node scripts/tournee.js passage B fait "<n propositions>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire C : `docs/tournee/C-fiches.md`), sans attendre Denis.

## Où va une carte dans « Nouveautés » (consigne 1010, Denis, 20/12/2026)

| Situation de la mesure | Onglet | Combien de temps | Ce qui la fait changer de place |
|---|---|---|---|
| Pas encore décidée (« Statut : en discussion ») | En discussion | tant que rien n’est décidé | un vote, une publication ou un abandon |
| Votée ou publiée, date à venir | À venir | jusqu’au jour où elle s’applique | la date arrive (toute seule) |
| Votée sans date d’application | À venir, après les dates connues | jusqu’à ce qu’une date soit connue | la date est écrite dans « Type » |
| Commence à s’appliquer | Nouveau | 7 jours | après 7 jours : Tout, à son mois |
| Abandonnée ou retirée | Abandonné, et Nouveau les 7 premiers jours | Abandonné : sans limite | rien |
| Carte ajoutée ou vérifiée ici | Nouveau (en plus de sa place) | 7 jours | la date « Vérifié le » |

« Tout » montre toutes les cartes. Ce que la tournée doit écrire pour que le rangement soit juste :

- la date d’application dans « Type » : « en vigueur le AAAA-MM-JJ » ou « application à compter du AAAA-MM-JJ » ;
- une mesure publiée qui attend sa date : « date pas encore fixée » dans « Type », sinon elle sort de « À venir » ;
- à chaque changement de statut : « Statut » et « Vérifié le » à la date du jour ;
- un « voté » dont la date est passée reste à confirmer au Journal officiel : `node scripts/rappelsDiscussion.js` en donne la liste (« Statuts à confirmer », avec aussi les « en discussion » dont la date est passée). La lancer à chaque tournée et vérifier chaque ligne.

Deux règles de lecture (Denis, 20/12/2026) : **règle absolue (consigne 1022) : partout où la marque « Nouveau » s’affiche (« À venir », « En discussion », « Ce qui a changé récemment »), toutes les cartes « Nouveau » sont en tête**, jamais mélangées aux autres, et tout nouvel affichage de liste suit la même règle (un test de garde le vérifie) ; **« Voté » = adopté par le Parlement, pas encore publié au Journal officiel ; « Confirmé » = publié, c’est officiel** (les deux mots sont dans la légende « Comprendre les cartes »).
