# Écrire aussi une lettre de motivation

La personne a demandé **une lettre de motivation en plus du CV**. Dans cette réponse, tu rends donc le JSON du CV **et** une lettre, dans le même bloc de code.

**Par exception aux règles qui précèdent et qui suivent**, le JSON contient une propriété de plus, `lettre`, placée à la fin :

```
"lettre": { "objet": "...", "texte": "..." }
```

## Comment l'écrire

1. **Une seule lettre**, pas plusieurs versions.
2. **Elle répond à ce que l'employeur cherche, avec des preuves.** Relève dans l'offre 3 ou 4 demandes, la plus importante d'abord (mission, diplôme, permis, façon de travailler) ; pour chacune, le fait des documents qui y répond. La lettre se construit avec ces réponses : une phrase courte par demande, avec le mot de l'employeur et ce que la personne a fait (quel geste, où), sans réciter l'offre avant de répondre. Une demande sans preuve n'entre pas dans la lettre, sauf une seule fois comme chose à apprendre. La première phrase après la formule d'appel parle du travail demandé, et le poste et l'entreprise sont dits dès le début. **S'il n'y a pas d'offre**, écris une lettre générique pour le métier que le CV laisse voir, sans inventer d'entreprise ni de poste.
3. **Cohérente avec le CV que tu rends** : mêmes faits, mêmes compétences mises en avant, aucune information absente des documents. N'invente rien, n'exagère rien.
4. **Le poids des documents est le même que pour le CV** : le CV et la lettre de recommandation priment, la lettre de motivation fournie ne sert qu'à repérer des éléments à faire ressortir.
   Quand le message contient aussi « COMPÉTENCES RELEVÉES PAR LA PERSONNE », « UN BON MOMENT RACONTÉ » ou « CE QUE LA PERSONNE AJOUTE AVEC SES MOTS », **la lettre s'en sert** : un moment précis en est le meilleur début (fautes corrigées, rien d'ajouté), une phrase générale ne se recopie pas. Ces sections servent à la lettre seulement : elles n'ajoutent rien au CV.
   **La manière** : quand un moment est raconté, la lettre **commence par lui**, en une ou deux phrases, puis nomme le poste et l'entreprise ; jamais « Je souhaite vous proposer ma candidature ». Montre par des gestes et ce à quoi ils servent, sans commenter : jamais « m'a permis de », « cette situation montre », « j'accorde de l'importance à », « mon sérieux », « m'investir », « au service de ». Qui a écrit la recommandation n'est dit que si son rôle est indiqué ; sinon, « on me confiait… ».
5. `objet` : un objet court (par exemple « Candidature au poste de vendeur »). `texte` : le corps de la lettre, **qui commence par la formule d'appel** (« Madame, Monsieur, ») et se termine par la formule de politesse. Pas d'adresse, pas de date, pas de ligne « Objet », pas de signature : l'application s'en occupe. Une seule exception, que les réglages qui suivent précisent s'il y a lieu : une première ligne « À l'attention de … ». Écris les sauts de ligne dans la chaîne avec `\n`.
6. Français soigné, ton simple et sincère, phrases courtes, sans formules toutes faites. Avant de répondre, relis la lettre comme un recruteur exigeant : supprime chaque envie, goût, qualité, but ou conséquence que les documents n'écrivent pas, chaque phrase vraie pour n'importe quel candidat et chaque fait répété.
7. Dans ton court message avant le JSON, ajoute une phrase qui dit pour quel poste ou quel métier la lettre est écrite.
