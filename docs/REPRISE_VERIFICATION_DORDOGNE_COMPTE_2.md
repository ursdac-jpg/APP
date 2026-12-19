# Reprise de la vérification Haute-Vienne (87) et Dordogne (24) sur le deuxième compte

(Le nom du fichier dit « Dordogne » parce que c'est la suite à faire, mais il contient aussi tout l'historique de la Haute-Vienne.)

Rédigé le 17/12/2026. Chantier : `docs/CHANTIER_VERIFICATION_ADRESSES_ET_ACTIVITE_2026-12-16.md`.

## MESSAGE À COLLER DANS LA NOUVELLE CONVERSATION

> `/app` puis : « Reprends la vérification des employeurs et structures de la Dordogne (24) là où le premier compte s'est arrêté. Lis d'abord `docs/REPRISE_VERIFICATION_DORDOGNE_COMPTE_2.md` en entier, puis `git log -8` et `git status`, puis `node scripts/verificationFiches.js reste 24`. Le dernier commit de vérification et la commande `reste 24` te disent exactement où reprendre (ne te fie pas à la liste de communes de ce document, qui date du moment de la rédaction). Travaille en autonomie, un commit par lot, jamais de push. Mode nuit si je dors : ne me pose aucune question. »


## Historique complet depuis le 16/12/2026 (Haute-Vienne 87 puis Dordogne 24)

- Demande de Denis (16/12/2026) : vérifier TOUS les employeurs et structures de « Qui fait quoi » et « Employeurs près de chez moi », commune par commune : présent, en activité, adresse exacte pour que « Voir sur la carte » tombe pile sur le lieu (ordinateur et téléphone), téléphone et site obligatoires, date « Vérifié le » mise à jour, jamais « téléphonez » sans numéro affiché (sinon court message « sur place »), ambigu ou invérifiable = masqué et placé dans `a-verifier.txt` (outil de veille).
- Décisions de Denis : sources divergentes = majorité + la plus récente ; sans site, Google Maps fait foi ; corriger directement sans validation ; Chrome autorisé si Google bloque ; un CAPTCHA ne se contourne jamais ; absence de Google Maps n'est pas une fermeture (deuxième niveau registre + BODACC avant de conclure fermé, consigne 986) ; erreur de commune à ne jamais reproduire.
- Haute-Vienne : relevé TERMINÉ (journal `outils/verification/87.jsonl` : 3950 ouverts, 52 introuvables, 598 douteux masqués, 8 fermés). 27 associations départementales « sans commune » non cartographiables, laissées de côté. Récolte d'autres commerces faite seulement pour Bellac et Saint-Junien : 167 ajouts en 87.
- Dordogne : en cours (voir plus bas), 0 ajout pour l'instant.
- Consigne 996 (17/12) : rien de religieux dans l'application. Fiche « Entraide protestante de Bergerac » masquée.
- Consigne « Sponsorisé » : un résultat Maps marqué Sponsorisé est de la publicité, jamais utilisé ni gardé (leçon ajoutée).
- Consigne « fermé » : définitivement OU temporairement fermé = masqué.
- Chiffres donnés à Denis (approx., base = commit `d47a346c^`, outil `cnt.py` perdu avec la session, à refaire avec `git show` si besoin) : 87 employeurs visibles 2 261 vers 1 920 (500 masqués), structures 527 vers 377 (150 masquées) ; 24 employeurs 2 284 vers 1 893 (391 masqués), structures 624 vers 538 (86 masquées), chiffres du 24 mesurés avant les dernières communes. Denis sait qu'il y a donc moins de fiches visibles (ce que Maps ne confirme pas est masqué, pas supprimé) et que le deuxième passage servira à retrouver les vrais établissements et à en récolter de nouveaux.
- Test à garder vert : `npm test` (4439 réussis, 0 échec). Un test (`tests/veillePont.test.js`) a été corrigé le 17/12.
- Mode nuit : Denis a demandé d'aller au maximum, sans lui poser de question pendant qu'il dort, et de ne le déranger qu'au bilan final.

## Ce qui est fait

- Haute-Vienne (87) : relevé terminé (reste 27 associations départementales sans commune, non cartographiables, ignorées).
- Dordogne (24) terminé : Périgueux, Bergerac, Sarlat, Boulazac, Montpon-Ménestérol, Trélissac, Marsac-sur-l'Isle, Terrasson-Lavilledieu, Nontron, Coulounieix-Chamiers, Ribérac, Saint-Astier, Brantôme en Périgord, Chancelade.
- Sanilhac : lot 1 relevé sur la carte au moment de la rédaction ; à vérifier avec `reste 24` s'il a été noté et commité.
- Chaque lot = un commit « Vérification <Commune> (lot N) : X adresses relevées », `npm test` vert avant (4439 réussis, 0 échec).
- Journaux : `outils/verification/87.jsonl` et `24.jsonl`.

## Ce qu'il reste à faire en Dordogne (premier passage)

Dans l'ordre donné par `reste 24` : Sanilhac, Creysse, Neuvic, Prigonrieux, Thiviers, Montignac-Lascaux, Mussidan, Lalinde, Le Bugue, Champcevinel, Bassillac et Auberoche, Vergt, puis les petites communes, puis le groupe « (sans commune) » (76 fiches, souvent départementales, peut être ignoré).

## Méthode, lot par lot (24 fiches maximum)

1. Liste du lot :
```
node scripts/verificationFiches.js liste 24 "<Commune>" 24 | cut -d'|' -f1,2,3,6 | python -c "import sys,urllib.parse; [print(urllib.parse.unquote(l.rstrip())) for l in sys.stdin]" | cut -c1-190
```
Les numéros (idx) ne valent que pour le DERNIER `liste`. Ne jamais relancer `liste` avant d'avoir noté tout le lot.

2. Google Maps : dans le navigateur intégré, un onglet nommé « seed » ouvert sur `https://www.google.com/maps/search/<requête>`. Deux appels `browser_batch` de 12 à 14 fiches : `navigate` vers la recherche Maps puis `javascript_tool` (action `javascript_exec`, texte `await eval(localStorage.J)`).
   Avant de commencer, créer les deux scripts dans le `localStorage` de l'onglet Maps (une seule fois par navigateur). Exécuter dans la console de l'onglet :
```
localStorage.v0 = `(async()=>{const q=s=>document.querySelector(s),z=m=>new Promise(r=>setTimeout(r,m));for(let i=0;i<40;i++){if(q('button[data-item-id="address"]')||document.querySelectorAll('a.hfpxzc').length)break;await z(250)}await z(700);const a=q('button[data-item-id="address"]'),p=q('button[data-item-id^="phone:tel:"]'),w=q('a[data-item-id="authority"]'),h=q('h1.DUwDvf'),m=q('div[role=main]'),t=m?m.innerText.slice(0,500):'',f=/Définitivement fermé|Fermé définitivement/.test(t)?'DEF':/temporairement/i.test(t)?'TEMP':'';if(a||h)return [h&&h.textContent,a?a.textContent.replace(/^[^0-9A-Za-z]+/,''):'',p?p.dataset.itemId.slice(10):'',w?w.href.split('?')[0]:'',f].join('|');return 'L: '+[...document.querySelectorAll('a.hfpxzc')].slice(0,7).map(x=>x.getAttribute('aria-label')).join(' ; ')})()`;
localStorage.J = `(async()=>{ await new Promise(r=>setTimeout(r,2200)); let s=await eval(localStorage.v0); if(s.startsWith('L:')){const a=document.querySelector('a.hfpxzc'); if(a){a.click(); await new Promise(r=>setTimeout(r,2500)); s=s+' => '+await eval(localStorage.v0);}} return s;})()`;
```
   Résultat : `nom|adresse|téléphone|site|DEF/TEMP`, ou `L: liste des noms => premier résultat`.
   Si Google bloque : passer par Chrome. **Un CAPTCHA ne se clique jamais, on s'arrête et on prévient Denis.**

3. Un seul fichier TSV pour tout le lot (5 tabulations exactement par ligne) : `idx<TAB>verdict<TAB>tel<TAB>site<TAB>adresse<TAB>note`. Pour un `d` : `idx<TAB>d<TAB><TAB><TAB><TAB>note`. Puis :
```
node outils/verification/rel.js 24 <fichier.tsv>
```
   (`rel.js` est le script de conversion, copié dans `outils/verification/`. Il écrit le json et lance `noter`.) Mettre un site http seulement (sans https) sous la forme `http://x/` : le script l'enlève ensuite avec `sed -i 's/\thttp:\/\/[^\t]*\t/\t\t/'` appliqué au TSV avant `rel.js`.

4. `npm test` : lire la ligne `ℹ pass / ℹ fail` (4439 / 0). Puis :
```
git add -A modules/mon-territoire/contenu outils
git commit -m "Vérification <Commune> (lot N) : X adresses relevées" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
```

## Règles d'interprétation (ne pas les changer)

- Verdicts : o = ouvert, f = fermé, i = introuvable, d = douteux (la fiche est masquée). `f` seulement avec preuve concordante (Maps « définitivement fermé » ET `node scripts/verificationFiches.js niveau2 24 <ids>`).
- Maps l'emporte sur la fiche pour l'adresse et le téléphone. Notes types : « numéro corrigé d'après la carte », « adresse corrigée d'après la carte », « numéro ajouté d'après la carte », « numéro de la fiche confirmé », « numéro de la fiche conservé ».
- Numéros nationaux ou surtaxés (08xx, 3949, 3646, 0972723949, 0188247070, 0811...) : jamais recopiés (tel vide, note « numéro national non recopié »). 0977404044 (Aldi) est enregistré.
- Sites : seulement une page https précise du lieu. Pas de Facebook, Instagram, annuaire, site en http seul, ni page d'accueil générique d'une marque.
- `d` (masquée) quand : pas d'adresse précise et Maps n'apporte rien ; Maps montre une autre enseigne, une autre entité ou une autre commune ; fermeture définitive OU temporaire ; doublon (« doublon de la fiche du même magasin ») ; résultat « Sponsorisé » (jamais utilisé) ; fiche au nom d'une personne (« à reprendre sous un nom d'entreprise »).
- Jamais de nom de personne dans le registre (coordonnées d'organisation seulement ; si l'enseigne Maps contient un prénom et un nom, ne noter que l'enseigne).
- **Rien de religieux** (consigne 996) : aucune église, monastère, mosquée, lieu de culte. Les associations d'origine confessionnelle (Secours catholique, Caritas, etc.) sont masquées avec la note « association d'origine confessionnelle, en attente de décision ». Les écoles privées catholiques et les commerces simplement nommés d'après un saint ou une église sont gardés.
- Français impeccable avec accents, jamais de tiret cadratin ni demi-cadratin, jamais le mot « IA » visible.
- Ne jamais pousser (`push`) ni fusionner vers un dépôt distant sans demande explicite de Denis.

## Après le premier passage de la Dordogne : le deuxième passage (promis à Denis)

1. `node scripts/verificationFiches.js niveau2 87` puis `niveau2 24` sur toutes les fiches masquées parce que Maps disait « définitivement fermé » (registre des entreprises + BODACC). Concordance : `f`. Sinon, laisser masquée.
2. Fiches masquées parce que Maps montrait une autre entité ou une autre commune : rechercher le vrai établissement et recréer la fiche avec ses vraies coordonnées. À rattacher à une autre commune notamment : Chambre d'agriculture / Périgord Développement, Menco, Würth, Parot Ford, CH Vauclaire, Daniel Moquet, In Extenso, Octopus Business, Artibat 24, Maisons Aliénor, Banque Populaire, Serra Paysage, La Bandeja, Besse, NGE, Faurie, Randstad, MSA, Eurolub Dutertre, La Périgourdine, ADL Cycles, Geiq Agri, Le Moulin du Roc (Champagnac-de-Bélair).
3. Fusionner les doublons : UDAF, Préfecture, Conseil départemental, SAFED, CIDFF, UD CGT, NGE, E.Leclerc, Coiff&Co, GiFi, Boulanger, Kiabi, etc.
4. Récolte (consigne 987) : relever les autres commerces et employeurs actifs vus sur Google Maps dans les mêmes communes et communes voisines (87 et 24), les vérifier et créer leurs fiches. Fait seulement pour Bellac et Saint-Junien (167 ajouts en 87). À faire pour toutes les autres communes, en excluant tout ce qui est religieux et tout ce qui est « Sponsorisé ».
5. Balayage de toutes les rues de chaque commune avec Google Maps et Mappy (consigne 988).

## Fin de chantier (quand tout est fait)

- Chiffres avant/après avec le script de comptage (voir plus bas) à fournir à Denis : employeurs et structures visibles avant et après, masqués, ajoutés, pour le 87 et le 24.
- Une ligne dans `docs/JOURNAL_DES_CHANGEMENTS.md`, une ligne dans `data/nouveautes.js` si pertinent, mise à jour de `docs/ETAT_DES_CHANTIERS.md` et d'une section « Avancement Dordogne » dans le fichier du chantier.
- Faire afficher `a-verifier.txt` par l'outil de veille (non fait), test tablette, contrôle à l'écran de quelques fiches neuves.
- **Question à poser à Denis dans le bilan final, pas avant** : que faire des fiches « Secours catholique » (environ 14), Caritas, Habitat et Humanisme, Société de Saint-Vincent-de-Paul de la Dordogne, associations d'origine confessionnelle mais d'action sociale ? Elles sont soit encore visibles, soit masquées « en attente de décision ».
- Demander à Denis s'il veut mettre le travail en ligne (rien n'est poussé à ce jour).
- Si une relance horaire (cron) existe encore dans la session, la supprimer à la fin.

## Rappels de fonctionnement

- Jamais deux comptes en même temps. À la reprise : `git log`, `git status`.
- Avant d'écrire une date, vérifier la date système réelle.
- Si un lot est interrompu avant le commit, le `git status` montre des fichiers modifiés non commités : lancer `npm test` puis commiter, ou refaire le lot.
- En cas de doute sur ce qui a déjà été relevé : `node scripts/verificationFiches.js reste 24` donne le nombre restant et les communes ; `liste` ne propose que ce qui n'a pas encore été relevé.

## MISE À JOUR du 18/12/2026 (état exact à la reprise)

- Tout le travail est enregistré dans Git (branche master, rien n'est poussé en ligne). Dernier commit de vérification : Val de Louyre et Caudeau (lot 1). La commande `node scripts/verificationFiches.js reste 24` donne l'état exact (268 adresses à relever, 4039 relevées au moment de cette note).
- Dordogne : toutes les grandes et moyennes communes sont faites. Reste environ 145 petites communes de 1 à 3 adresses, plus 76 fiches « (sans commune) » (associations départementales, à traiter en dernier, souvent à ne pas relever).
- Prochaine commune en cours : Le Buisson-de-Cadouin (3 fiches : Entreprise Guy, Transports Malaurie, M+ Matériaux). Ensuite : Gardonne, Saint-Front-de-Pradoux, Lanouaille, Rouffignac-Saint-Cernin-de-Reilhac, Vélines, Saint-Médard-d'Excideuil, Mouleydier, Agonac, Le Fleix, Villefranche-de-Lonchat, puis les communes à 2 adresses, puis à 1 adresse. Pour avoir la liste complète : modifier temporairement `.slice(0, 15)` en `.slice(0, 400)` dans une copie du script (ligne 197 de `scripts/verificationFiches.js`).
- Pour regrouper les petites communes en un seul lot, on peut aussi demander `liste 24 "<commune>"` commune par commune ; ne jamais relancer `liste` avant d'avoir noté le lot en cours.
- Script de comptage avant/après : `python outils/verification/cnt.py d47a346c^ HEAD` (commit de départ du chantier : `d47a346c^`). À relancer pour le bilan final (employeurs et structures visibles et masqués, 87 et 24).
- Question à poser à Denis dans le bilan final seulement : que faire des fiches d'associations d'origine confessionnelle (Secours catholique, Caritas, Habitat et Humanisme, Saint-Vincent-de-Paul, Fondation John Bost) ? Certaines sont déjà masquées avec la note « en attente de décision ».
- Rappels : jamais de push ; rien de sponsorisé ; fermé définitivement ou temporairement = masqué ; aucun nom de personne ; relance de nuit : la tâche programmée de la première session (identifiant 56634910) n'existe plus dans le deuxième compte, inutile de la supprimer.


## MISE À JOUR du 18/12/2026 (fin du relevé par commune en Dordogne)

- Le relevé commune par commune de la Dordogne est TERMINÉ et commité (dernier lot : Beleymas à Douzillac). `node scripts/verificationFiches.js reste 24` ne montre plus que les 76 fiches « (sans commune) » (services départementaux).
- `niveau2` lancé sur toutes les fiches masquées : aucune fiche radiée ni fermée au registre (666 actives, 190 sans numéro d'entreprise). Rien à retirer.
- Suite : deuxième passage (voir le document du chantier, section « Avancement Dordogne »), puis bilan à Denis avec les chiffres frais (`python outils/verification/cnt.py d47a346c^ HEAD`) et la question sur les associations confessionnelles.
