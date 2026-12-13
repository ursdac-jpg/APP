# Passage A : les échéances

`node scripts/tournee.js passage A en-cours`

1. **Tâches programmées** : `node scripts/tournee.js points A`. Pour chaque tâche due, suis l'étape 11 de `.claude/commands/veille.md` (tu fais le relevé toi-même sur les sources de la tâche), fais la mise à jour qu'elle demande, puis note le point. Pas encore publié : `redater` avec la date annoncée. Pour les tâches à venir, vérifie la date sur la source.
2. **Dates fixes** : `docs/VERIFICATIONS_A_DATE_FIXE.md` (inflation, Smic, métiers qui recrutent, Europe).
3. **Ce qui expire** : fiches et montants qui finissent dans les 30 jours (tâches « fiches qui finissent », chiffres datés de plus de 5 mois).
4. **Ce qui arrive** (point `A.a-venir`, à chaque tournée) : même quand rien n'est dû, cherche les publications, revalorisations et entrées en vigueur attendues dans les prochaines semaines (calendriers de l'Insee, de la Dares, de France Travail, de la Caf, Journal officiel, actualités de service-public) et crée une tâche (`programmer`) pour chacune, si la date est donnée. Date inconnue : laisse, la tournée suivante la retrouvera.
4 bis. **Chercher à la date de parution seulement** (consigne 872) : tout chiffre ou montant publié à date connue (Union européenne, Insee, Dares, revalorisations annuelles ou tous les six mois) a sa tâche programmée à cette date. La tournée compare les dates : trop tôt, elle ne cherche pas ; date passée ou déplacée par l'organisme, elle cherche ou reprogramme (`redater`). Un chiffre suivi sans tâche à sa date : la créer.
4 ter. **Fiches de métiers du ROME** (consigne 877), à chaque tournée : ouvrir https://www.francetravail.org/opendata/repertoire-operationnel-des-meti.html?type=article et comparer la date « Publié le » avec « Date de publication » en tête de `data/metiersRome.js`. Plus récente : la tâche `rome-veille-semestrielle` devient due (`redater` à la date du jour) et se fait : métiers nouveaux, modifiés, renommés, supprimés, puis propositions à Denis sans jamais écraser une fiche écrite à la main. Pareille : la comparaison complète reste à sa date, tous les six mois, et la suivante se programme dès qu'une est faite.
5. Si la mise à jour d'une tâche se voit dans l'application : une ligne dans `docs/JOURNAL_DES_CHANGEMENTS.md` et dans `data/nouveautes.js`, dans le même commit. Les tâches se marquent faites toutes seules au bilan (`marquer`).
6. Un chiffre relevé ici ne se cherche plus au passage D : note-le avec `controle`.

`node scripts/tournee.js passage A fait "<en une ligne>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire B : `docs/tournee/B-nouveautes.md`), sans attendre Denis.
