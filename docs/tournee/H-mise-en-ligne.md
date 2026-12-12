# Fin de tournée : vérifier, puis mettre en ligne

Seulement quand Denis l'a demandé avec le message « fin ». Ce message est son autorisation de mettre en ligne ce jour-là, rien de plus.

## 1. Rien ne manque

1. `git status` et `git log -8` : un fichier modifié par une autre séance ou par l'outil de Denis ne se touche pas. S'il y en a, dis-le-lui avant d'envoyer.
2. `node scripts/tournee.js oublis` : s'il manque des points, fais-les ou dis pourquoi ils restent.
3. `node scripts/tournee.js restes` : ce qui attend encore dans les sas **ne part pas en ligne**. Dis à Denis quoi, en une ligne chacun.
4. Les propositions déposées qui n'ont jamais été versées (`outils/retours/<jour>/propositions/`) : signale-les.
5. Vérifie que ce qui a été validé est bien dans les fichiers, puis `node scripts/tournee.js marquer --valide` (ajoute `--sauf identifiant1,identifiant2` pour les tâches dont une proposition n'a pas été appliquée). Les tâches dont il reste un point bloqué restent ouvertes : redonne les liens à Denis.

## 2. Tout ce qui se rapporte à ce qui a été fait

1. Fiches validées : `node scripts/genererFichesRecentes.js --verifier` (elles doivent apparaître dans Nouveautés).
2. **La ligne de Nouveautés** : si quelque chose de visible a changé, une entrée dans `data/nouveautes.js` (date système réelle, titre court, une ou deux phrases simples, `route`, `icone`, `module`, `carte`) qui résume la mise à jour, jamais une fonction encore fermée au public.
3. `docs/JOURNAL_DES_CHANGEMENTS.md` : une ligne, dans le même commit.
4. Tâches programmées à rythme (mensuelles, annuelles) : la suivante est programmée (`programmer`). `docs/VERIFICATIONS_A_DATE_FIXE.md` à jour. `outils/passages.json` et `outils/taches_programmees.json` sont dans le commit.
5. `docs/CONSIGNES_DE_DENIS_A_SUIVRE.md` et `docs/ETAT_DES_CHANTIERS.md` si leur état a changé.

## 3. Contrôles (tous, sinon rien ne part)

- `npm test` entièrement vert.
- `node scripts/checkLexique.js` : 0 erreur.
- `node scripts/genererDelais.js --verifier`, `genererFichesRecentes.js --verifier`, `genererChiffresLexique.js --check`, `genererManifesteDigests.js --check`, `genererRenvoisCadre.js --check`.
- Aucun secret ni donnée personnelle dans la différence avec ce qui est en ligne.

Commit avec des chemins explicites (jamais `git add -A`).

## 4. Envoyer (dépôt `origin`, branche `main`)

Les historiques local et en ligne n'ont pas d'ancêtre commun : un seul enregistrement par envoi, jamais de force.

1. `git fetch origin`, puis vérifie que l'arbre de `origin/main` est celui d'un commit déjà dans `master` (`git rev-parse "origin/main^{tree}"` comparé à `git log --format='%h %T'`). Sinon : arrête et dis-le, quelque chose a été envoyé par ailleurs.
2. `git commit-tree "HEAD^{tree}" -p origin/main -m "Mise à jour du JJ/MM/AAAA : ..."`, puis `git push origin <numéro obtenu>:main`, dans un onglet Terminal visible.
3. Attends que le site public `https://ursdac-jpg.github.io/APP/` serve les fichiers changés (compare leur contenu ; la fabrication peut prendre plusieurs minutes).

## 5. Rendre compte

En quelques lignes : ce qui est en ligne et vérifié, ce qui est resté dans les sas, et le rappel de recharger la page (Ctrl+F5).
