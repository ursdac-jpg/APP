# Passage E : les mots et le réseau

`node scripts/tournee.js passage E en-cours`

1. **Lexique** : mots, sigles et dispositifs apparus ou changés depuis la dernière fois (cherche-les dans ce que les passages B, C et D ont lu). Pas de doublon avec `data/lexique.js` (cherche le mot et ses variantes). **Chaque mot se rédige en entier**, à deux niveaux, dans la bonne famille : fichier JSON puis `node scripts/tournee.js mots <fichier>` : `[{ "titre", "univers" (famille), "registres", "variantes", "corps" (2 à 4 phrases, sans chiffre), "plus": { "titre": "Précisions", "corps" }, "details" (chiffres datés avec leur source, s'il y en a), "relations", "origine" (la page lue) }]`. Au moins deux mots de recherche (variantes), quatre au plus. Il arrive dans « Les mots à valider » (écran du Lexique), prêt à publier. Ouvre deux mots voisins avant d'écrire.
2. **Réseau** : ce que disent les professionnels de l'insertion, confronté à l'information officielle. Dépôt dans `reseau.md` (`[CONFRONTER]`), « Rien retenu » si rien de solide.
3. Un fait officiel découvert ici retourne au tri du passage B : pas de seconde fiche.

`node scripts/tournee.js passage E fait "<n mots, n signaux>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire F : `docs/tournee/F-structures-adresses.md`), sans attendre Denis.

## Le compteur des 6 mois des mots (consigne 906)

`node scripts/compteursChiffres.js --depuis <début de la tournée>` donne les mots dont la date n'est pas repartie. Un mot qui suit une fiche repart avec elle. Les autres : relis la source du mot, puis `node scripts/compteursChiffres.js relue <mot> <mot>...` ; une valeur qui a changé se propose comme d'habitude. La tournée n'est finie que quand `oublis` ne signale plus aucun compteur.
