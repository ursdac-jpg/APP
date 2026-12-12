# Passage C : les fiches

`node scripts/tournee.js passage C en-cours`

1. **Quels rayons** : ceux dont le rythme est dépassé (étranger, budget, emploi, juridique : chaque mois ; les autres d'après leurs `verifie_le` et `docs/VEILLE_PROMPTS.md`, « Cadence par rayon »). « Tout » demandé : tous les rayons.
2. Un rayon à la fois, **une fiche n'est ouverte qu'une fois** : texte, dates, montants, durées, sources, liste `chiffres:` (le Lexique la reprend), bloc « chiffres à jour ».
3. Chaque affirmation se relit sur sa source. Une fiche seulement comparée aux nouveautés **ne change pas** de `verifie_le`.
4. Une source qui ne répond plus : cherche la nouvelle adresse officielle, et note-la pour le passage F (pour qu'elle ne soit pas testée deux fois).
5. Corrections : étapes 4 à 6 de `.claude/commands/veille.md` (`fiches-rayon-<rayon>.md`). Recoupement ChatGPT pour tout fait qui change.
6. Commence par les rayons les plus anciens. Note chaque rayon fini avec `controle` : si la séance s'arrête, la suivante reprend au rayon d'après.

`node scripts/tournee.js passage C fait "<rayons faits>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire D : `docs/tournee/D-chiffres.md`), sans attendre Denis.
