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

**Le compteur des 6 mois repart de zéro** (consigne 906) : chaque fiche à chiffres relue sur ses sources et sans rien à changer se dépose avec `node scripts/compteursChiffres.js relue <fiche> <fiche>...` ; le clic de Denis la redate. Jamais une fiche dont les sources n'ont pas été lues : elle reste au bilan avec son lien.

`node scripts/tournee.js passage C fait "<rayons faits>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire D : `docs/tournee/D-chiffres.md`), sans attendre Denis.

## Arnaques et délais (consigne 1128, points `C.arnaques` et `C.delais`)

À chaque tournée, ouvrir les sites de `data/sourcesDelaisArnaques.js`, puis appliquer la section « Délais et arnaques » de `.claude/commands/tournee.md` :

- `C.arnaques` : pièges nouveaux ou revenus depuis la dernière tournée (lignes `a-valider`), et alertes de plus de 11 mois à rouvrir ;
- `C.delais` : délais nouveaux ou changés, dates limites des six prochains mois, dates passées dont il faut chercher la suivante. Le point se note après les fiches : un délai vit sur sa fiche.

## Dispositifs, conditions et financements (consigne 861, point `C.financements`)

À chaque grande tournée, pour les personnes ET pour les professionnels :

- chercher ce qui change : dispositifs créés, modifiés ou arrêtés ; conditions d'accès ; argent (budget voté ou en projet, qui paie, à quel niveau cela se décide : Europe, État, région, département, commune ou intercommunalité) ;
- sujets à suivre : Missions locales, France Travail, insertion par l'activité économique, clauses sociales et PLIE, Fonds social européen (conditions, part payée), formation, handicap, budget de l'année (projet de loi de finances, votes, loi publiée) ;
- mettre à jour les fiches qui en parlent, avec **l'année de chaque montant** ; l'ancien montant reste cité pour montrer l'évolution ;
- **un sujet d'utilité publique qu'aucune fiche ne couvre : rédiger la fiche et la proposer** (Denis valide avant la mise en ligne) ;
- ne jamais présenter une hausse ou une baisse de budget comme un présage de reprise ou de crise : dire ce que cela change, sans prévision.

## Aucun doublon, une seule source (consigne 862)

Avant d'écrire une fiche, un chiffre ou un mot, dans cet ordre :

1. chercher le sujet dans ce qui est publié (tous les rayons, les chiffres, le Lexique) : `grep`, puis `node scripts/veilleDoublons.js <réponse.md>` sur le texte proposé ;
2. chercher dans ce qui attend déjà : `node scripts/tournee.js restes` (les sas) ;
3. le sujet existe : **compléter la fiche ou le mot qui existe**, ou renvoyer vers lui en une phrase. La même information n'est écrite qu'à un seul endroit ;
4. une valeur ou une règle qui change se corrige à sa source, et l'application la relit partout (consigne 858).

## Contrôle des rayons (13/12/2026)

Chaque page source de chaque fiche est rouverte (lecture directe, puis navigateur, puis Chrome) ; les montants, pourcentages et durées de la fiche sont comparés au texte de ces pages ; chaque écart est lu et corrigé. La page est notée par `controle C`, puis le rayon par `point C.<rayon>`, ce qui le date du jour.
