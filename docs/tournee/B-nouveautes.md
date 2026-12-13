# Passage B : ce qui a paru

`node scripts/tournee.js passage B en-cours`

**Une seule collecte** depuis la dernière tournée : elle remplace la veille de la semaine, les dix messages du mois et le balayage du trimestre.

1. **Journal officiel** : `outils/veilleJorf.js` (`lire({ jours })`, 14 au plus) lit les données ouvertes. Légifrance est fermé aux robots : le texte des articles se lit dans les mêmes archives.
2. **Actualités officielles** : service-public (particuliers et entreprendre), ministères du Travail, de la Santé, du Logement, de l'Intérieur, France Travail, Caf, ameli, Urssaf, Banque de France, Commission de régulation de l'énergie, Sénat et Assemblée pour ce qui est annoncé. **Chaque site, un par un** : note la page lue avec `controle B "<quoi>" "<résultat>" <page>` ; le point `B.actualites` est refusé tant qu'il en manque un.
3. **Grille** : parcours les 10 groupes de domaines des messages du mois (l'outil les construit ; les intitulés sont ceux des rubriques `##` du dernier `contenu/balayage/AAAA-MM.md`). Aucun groupe sauté : note chacun avec `controle`, même « rien de nouveau ».
4. **Sites que les assistants ne lisent pas** : la liste `SITES_BLOQUES` de `outils/veille.html`. Essaie ; si la page est fermée, `ouvrir`.
5. **Un seul tri**, pour chaque nouveauté : déjà dite par nos fiches (rien), mise à jour, fiche nouvelle, retrait, changement à annoncer (`balayage.json`), écartée. Tout changement de droit a aussi sa ligne dans `balayage.json`.
6. **Doublons et formats** : étapes 4 et 5 de `.claude/commands/veille.md`, sans exception.
7. **Recoupement** avec ChatGPT sans compte, par paquets de trois sujets au plus.
8. Dépôt dans `outils/retours/<jour>/propositions/` (`balayage.json`, `fiches-hebdo.md`), puis `node scripts/veilleProposer.js controler` jusqu'à « Rien à corriger ».

`node scripts/tournee.js passage B fait "<n propositions>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire C : `docs/tournee/C-fiches.md`), sans attendre Denis.
