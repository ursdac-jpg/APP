# Passage A : les échéances

`node scripts/tournee.js passage A en-cours`

1. **Tâches programmées** : `node scripts/tournee.js points A`. Pour chaque tâche due, suis l'étape 11 de `.claude/commands/veille.md` (tu fais le relevé toi-même sur les sources de la tâche), fais la mise à jour qu'elle demande, puis note le point. Pas encore publié : `redater` avec la date annoncée. Pour les tâches à venir, vérifie la date sur la source.
2. **Dates fixes** : `docs/VERIFICATIONS_A_DATE_FIXE.md` (inflation, Smic, métiers qui recrutent, Europe).
3. **Ce qui expire** : fiches et montants qui finissent dans les 30 jours (tâches « fiches qui finissent », chiffres datés de plus de 5 mois).
4. **Ce qui arrive** (point `A.a-venir`, à chaque tournée) : même quand rien n'est dû, cherche les publications, revalorisations et entrées en vigueur attendues dans les prochaines semaines (calendriers de l'Insee, de la Dares, de France Travail, de la Caf, Journal officiel, actualités de service-public) et crée une tâche (`programmer`) pour chacune, si la date est donnée. Date inconnue : laisse, la tournée suivante la retrouvera.
5. Si la mise à jour d'une tâche se voit dans l'application : une ligne dans `docs/JOURNAL_DES_CHANGEMENTS.md` et dans `data/nouveautes.js`, dans le même commit. Les tâches se marquent faites toutes seules au bilan (`marquer`).
6. Un chiffre relevé ici ne se cherche plus au passage D : note-le avec `controle`.

`node scripts/tournee.js passage A fait "<en une ligne>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire B : `docs/tournee/B-nouveautes.md`), sans attendre Denis.
