# Passage C : les fiches

`node scripts/tournee.js passage C en-cours`

0. **Une information, une seule fiche** (consigne 842) : avant d'écrire une fiche nouvelle, cherche le sujet dans les fiches publiées, tous rayons confondus (titre, mots-clés, source). Le sujet existe : **mets à jour cette fiche**, n'en crée pas une seconde. Quand une valeur ou une règle change, cherche partout où elle est répétée (`modules/`, `data/`, Lexique) et propose toutes les corrections ensemble : deux endroits ne se contredisent jamais. `verser` retient une fiche qui ressemble à une autre : compare-les, réunis, ou note `garder <fiche> "<pourquoi elles sont distinctes>"`.
**Un montant non confirmé ne fait jamais disparaître une fiche** (consigne 844) : si une page officielle confirme que l'aide existe et qui elle concerne, publie la fiche **sans le chiffre** et dis à qui le demander. N'écris « selon votre situation » que si une page le dit. On écarte seulement quand l'existence même n'est pas confirmée.

1. **Quels rayons** : **tous**. Commence par les plus anciens. Pour chacun, `node scripts/tournee.js sources <rayon>` liste les pages citées pas encore lues ; lis-les, puis note-les avec `controle C "<quoi>" "<résultat>" <page> <page>` (une page déjà lue ailleurs ne se relit pas). Le point du rayon est refusé tant qu'il en reste.
2. Un rayon à la fois, **une fiche n'est ouverte qu'une fois** : texte, dates, montants, durées, sources, liste `chiffres:` (le Lexique la reprend), bloc « chiffres à jour ».
3. Chaque affirmation se relit sur sa source. Une fiche seulement comparée aux nouveautés **ne change pas** de `verifie_le`.
4. Une source qui ne répond plus : cherche la nouvelle adresse officielle, et note-la pour le passage F (pour qu'elle ne soit pas testée deux fois).
5. Corrections : étapes 4 à 6 de `.claude/commands/veille.md` (`fiches-rayon-<rayon>.md`). Recoupement ChatGPT pour tout fait qui change.
6. Commence par les rayons les plus anciens. Note chaque rayon fini avec `controle` : si la séance s'arrête, la suivante reprend au rayon d'après.

`node scripts/tournee.js passage C fait "<rayons faits>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire D : `docs/tournee/D-chiffres.md`), sans attendre Denis.
