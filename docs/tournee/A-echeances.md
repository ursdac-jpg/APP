# Passage A : les échéances

`node scripts/tournee.js passage A en-cours`

1. **Tâches programmées** : `outils/taches_programmees.json`, celles dont la date est atteinte et `faite` vide. Pour chacune, suis l'étape 11 de `.claude/commands/veille.md` (les « réponses du cloud » : tu fais le relevé toi-même sur les sources de la tâche). Une date « estimée » : vérifie d'abord que la publication a eu lieu ; sinon, note-le et laisse la tâche.
2. **Dates fixes** : `docs/VERIFICATIONS_A_DATE_FIXE.md` (inflation, Smic, métiers qui recrutent, Europe).
3. **Ce qui expire** : fiches et montants qui finissent dans les 30 jours (tâches « fiches qui finissent », chiffres datés de plus de 5 mois).
4. Chaque tâche finie et vérifiée : `faite` à la date réelle dans le même commit, puis `node scripts/tournee.js tache <identifiant>` (c'est ce qui pose la pastille « Tournée » dans l'outil).
5. Un chiffre relevé ici ne se cherche plus au passage D : note-le avec `controle`.

`node scripts/tournee.js passage A fait "<en une ligne>"`

**Enchaîne avec le passage suivant demandé** (d'ordinaire B : `docs/tournee/B-nouveautes.md`), sans attendre Denis.
