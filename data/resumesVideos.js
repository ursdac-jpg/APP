/* Résumés lus sous les vidéos (consignes 687 à 689) : l'essentiel en une phrase, puis un point par passage (accroche, ligne, synthèse, instant dans la vidéo).
   FICHIER ÉCRIT PAR docs/video_presentation/court/resume.js à chaque tournage, à partir du scénario de la vidéo : ne pas le modifier à la main, modifier le scénario puis relancer `node fabriquer.js <id> resume`. */
(function (racine) {
  'use strict';
  var RESUMES_VIDEOS = {
    "aide": {
      "essentiel": "L’ampoule ouvre une fenêtre d’aide pour l’endroit où vous êtes : un guide pas à pas sur la vraie page, et le Lexique pour un mot que vous ne comprenez pas.",
      "duree": 71.5,
      "points": [
        {
          "t": 0.4,
          "cle": "L’ampoule",
          "ligne": "L’ampoule ouvre l’aide de la page où vous êtes.",
          "synthese": "L’ampoule, en haut à gauche, ouvre l’aide de la page où vous êtes. Une fenêtre s’ouvre : elle rappelle où vous êtes, propose le film de la page, et explique à quoi sert cette page."
        },
        {
          "t": 10.9,
          "cle": "Me guider",
          "ligne": "« Me guider » : la visite dans l’ordre, ou un point au choix.",
          "synthese": "Le bloc « Me guider » vous propose deux façons. « Lancer la visite dans l’ordre » vous guide du début à la fin, et vous arrêtez quand vous voulez. Ou vous ouvrez la liste des points : chaque point s’ouvre avec son texte complet, et « Me le montrer » le met en lumière sur la page. « Revenir à l’aide » vous ramène ici."
        },
        {
          "t": 27.6,
          "cle": "Un mot que je ne comprends pas",
          "ligne": "« Un mot que je ne comprends pas » ouvre le Lexique.",
          "synthese": "« Un mot que je ne comprends pas » ouvre le Lexique, pour chercher le sens d’un mot. Le bouton Retour vous ramène sur la page où vous étiez."
        },
        {
          "t": 35.4,
          "cle": "Selon l’endroit",
          "ligne": "L’aide s’adapte à l’endroit : une carte, une partie.",
          "synthese": "L’aide s’adapte à l’endroit où vous êtes. Quand une carte de l’accueil est ouverte, elle ne présente que les parties de cette carte : vous choisissez celle qui vous intéresse, avec sa vidéo et ses passages. Dans une partie, elle propose le guide de cette partie."
        },
        {
          "t": 51.3,
          "cle": "En bas de la fenêtre",
          "ligne": "En bas : signaler un problème, revoir l’introduction, fermer.",
          "synthese": "En bas de la fenêtre, « Signaler un problème » vous permet de dire ce qui ne va pas. « Revoir l’introduction » rouvre la présentation de l’application. Et « Fermer » ferme l’aide."
        },
        {
          "t": 61.6,
          "cle": "Une autre façon",
          "ligne": "Sur l’accueil, écrivez « ampoule » dans la recherche.",
          "synthese": "Il existe une autre façon d’ouvrir l’aide. Sur l’accueil, écrivez « ampoule » ou « besoin d’aide » dans la recherche : la même aide vous est proposée."
        }
      ]
    },
    "aides": {
      "essentiel": "Des aides qui existent, chacune avec ses conditions, classées par thèmes, à trouver avec la recherche ou le filtre, avec des adresses et des structures pour se renseigner.",
      "duree": 106.1,
      "points": [
        {
          "t": 0.4,
          "cle": "Des aides qui existent",
          "ligne": "Des aides qui existent, chacune avec ses conditions.",
          "synthese": "Les aides rassemble des aides qui existent, chacune avec ses conditions."
        },
        {
          "t": 4.7,
          "cle": "Deux repères",
          "ligne": "Rapide, avec quelques choix à faire.",
          "synthese": "C’est rapide, avec quelques choix à faire."
        },
        {
          "t": 9.2,
          "cle": "Mon département",
          "ligne": "Vous commencez par votre département.",
          "synthese": "Vous commencez par votre département."
        },
        {
          "t": 18.6,
          "cle": "La barre de recherche",
          "ligne": "La recherche donne accès à toutes les aides.",
          "synthese": "La barre de recherche donne accès à toutes les aides."
        },
        {
          "t": 25.8,
          "cle": "Les thèmes",
          "ligne": "Des aides classées par thèmes.",
          "synthese": "Elles sont aussi classées par thèmes."
        },
        {
          "t": 30.6,
          "cle": "Le filtre",
          "ligne": "Le filtre : votre situation, puis votre besoin.",
          "synthese": "Un filtre aide à les repérer : votre situation, puis votre besoin."
        },
        {
          "t": 39.7,
          "cle": "Pour affiner",
          "ligne": "Le nombre d’aides change selon vos choix.",
          "synthese": "Quelques questions permettent d’affiner. Le nombre d’aides change selon vos choix."
        },
        {
          "t": 50.9,
          "cle": "Le détail d’une aide",
          "ligne": "D’abord les questions courantes et le fonctionnement.",
          "synthese": "Une aide ouverte répond d’abord aux questions courantes et explique comment cela fonctionne."
        },
        {
          "t": 66.4,
          "cle": "Les informations utiles",
          "ligne": "Plus bas : les informations utiles et les structures répertoriées.",
          "synthese": "Plus bas, les informations utiles, comme des adresses et des numéros de téléphone, avec les structures que nous avons répertoriées. Il en existe sans doute d’autres."
        },
        {
          "t": 76.2,
          "cle": "Décrire ma situation",
          "ligne": "Un message préparé pour un assistant en ligne.",
          "synthese": "Vous ne trouvez pas votre cas ? Décrire ma situation prépare un message pour un assistant en ligne, en dehors de l’application."
        },
        {
          "t": 95.2,
          "cle": "Estimer mes droits",
          "ligne": "Pour estimer vos droits : le site officiel.",
          "synthese": "Et pour estimer vos droits, un bouton mène au site officiel."
        }
      ]
    },
    "ats": {
      "essentiel": "Une partie qui compare le vocabulaire de votre CV avec celui d’une offre ou d’un métier, pour mieux faire ressortir votre parcours : des mots, jamais une note.",
      "duree": 65.5,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Les mots de votre CV : le vocabulaire de votre CV face à celui d’une offre ou d’un métier.",
          "synthese": "Les mots de votre CV compare le vocabulaire de votre CV avec celui d’une offre ou d’un métier, pour mieux faire ressortir votre parcours."
        },
        {
          "t": 9.1,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 15.2,
          "cle": "Des mots, pas une note",
          "ligne": "Il compare des mots, jamais votre valeur. Ni une note, ni un verdict.",
          "synthese": "Beaucoup d’entreprises trient les CV avec un logiciel qui cherche des mots. Cette partie compare des mots, jamais votre valeur : ni note, ni verdict."
        },
        {
          "t": 24.4,
          "cle": "Les étapes",
          "ligne": "Votre CV masqué, une référence : l’offre ou une fiche métier. L’assistant compare les mots.",
          "synthese": "Vous déposez votre CV, vous masquez vos coordonnées, vous choisissez l’offre ou une fiche métier. Un assistant en ligne compare les mots, et vous collez sa réponse."
        },
        {
          "t": 38.1,
          "cle": "Mots déjà dans le CV",
          "ligne": "Quatre listes. D’abord les mots déjà dans votre CV : rien à faire.",
          "synthese": "Le résultat se lit en quatre listes de même importance. D’abord, les mots de l’offre qui sont déjà dans votre CV : rien à faire."
        },
        {
          "t": 46.4,
          "cle": "Mots écrits autrement",
          "ligne": "Les mots écrits autrement : une piste, à n’utiliser que si c’est vrai. À garder comme Repère.",
          "synthese": "Ensuite, les mots que vous avez sûrement écrits autrement, avec une piste pour chacun, à n’utiliser que si c’est vrai. Vous pouvez en garder un comme Repère."
        },
        {
          "t": 55.6,
          "cle": "Changements et fiche",
          "ligne": "Des changements précis, une fiche à emporter. Un complément d’« Analyser ma candidature ».",
          "synthese": "Puis des changements précis, et une fiche à emporter. Cette partie complète Analyser ma candidature, qui regarde le fond : ici, seulement les mots."
        }
      ]
    },
    "bien-utiliser-ia": {
      "essentiel": "Une partie pour apprendre à écrire une demande claire à un assistant en ligne, et à vérifier sa réponse : quatre chemins au choix, ni test, ni note.",
      "duree": 71,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Bien utiliser l’IA : écrire une demande claire, vérifier la réponse. Ni test, ni note.",
          "synthese": "Bien utiliser l’IA vous apprend à écrire une demande claire à un assistant en ligne, et à vérifier sa réponse. Ni test, ni note : vous avancez à votre rythme."
        },
        {
          "t": 10.7,
          "cle": "Deux repères",
          "ligne": "La partie : à votre rythme, des choix à faire. Chaque chemin a ses repères.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Chaque chemin a ensuite ses propres repères."
        },
        {
          "t": 20.1,
          "cle": "Quatre chemins",
          "ligne": "Quatre chemins, selon ce que vous voulez faire.",
          "synthese": "Il y a quatre chemins : comprendre, savoir comment l’assistant fonctionne, partir d’un papier ou d’une situation, ou écrire votre propre demande."
        },
        {
          "t": 29,
          "cle": "Ce que vous y trouvez",
          "ligne": "Des exercices, des modèles écrits, un coup de pouce pour protéger votre papier.",
          "synthese": "Vous y trouvez des exercices courts avec des cas inventés, des modèles déjà écrits, et un coup de pouce pour protéger votre papier avant de le copier."
        },
        {
          "t": 37.8,
          "cle": "Ce que vous gardez",
          "ligne": "Vous gardez ce qui marche sur votre disquette. Rien ne quitte votre appareil.",
          "synthese": "Quand une demande marche bien, vous pouvez la garder sur votre disquette. Rien d’autre n’est enregistré, et rien ne quitte votre appareil, sauf ce que vous copiez vous-même."
        },
        {
          "t": 47.8,
          "cle": "Pour les professionnels",
          "ligne": "Une partie pour les professionnels. Les informations sont relues régulièrement.",
          "synthese": "Un passage est écrit pour les professionnels qui accompagnent des personnes. Et ce qui est dit des assistants est relu régulièrement."
        },
        {
          "t": 55.5,
          "cle": "L’écran de départ",
          "ligne": "Chaque chemin dit son temps, son autonomie, et dans quel cas le choisir. Aucun n’est imposé.",
          "synthese": "Sur l’écran de départ, chaque chemin affiche ses deux repères, puis une phrase : choisissez ce chemin si, et la situation. Vous vous reconnaissez, et vous choisissez le vôtre. Aucun chemin n’est imposé."
        }
      ]
    },
    "bien-utiliser-ia-comprendre": {
      "essentiel": "Vous comprenez pourquoi une demande claire change la réponse de l’assistant, sans rien écrire : vous lisez et vous essayez de petits exercices.",
      "etapes": true,
      "duree": 88.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Je veux comprendre : pourquoi une demande claire change la réponse. Rien à écrire.",
          "synthese": "Je veux comprendre. Ce chemin explique pourquoi une demande claire change la réponse de l’assistant. Rien à écrire : vous lisez, et vous essayez de petits exercices, avec des cas inventés."
        },
        {
          "t": 11.6,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas. Neuf étapes, en haut de la page.",
          "synthese": "Sous le titre, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. En haut de la page, la barre montre les neuf étapes du chemin."
        },
        {
          "t": 20.8,
          "cle": "Ce qu’il sait",
          "ligne": "Ce qu’un assistant sait, et ce qu’il ne sait pas. Deux niveaux : les bases, ou pour aller plus loin.",
          "synthese": "Le premier écran dit ce qu’un assistant sait, et ce qu’il ne sait pas. Un bouton règle le niveau : les bases, ou pour aller plus loin."
        },
        {
          "t": 29.5,
          "cle": "Deux demandes",
          "ligne": "Une même demande, vague puis précise. Vous changez de sujet.",
          "synthese": "Ensuite, une même demande est écrite de deux façons, vague puis précise. Vous changez de sujet pour comparer."
        },
        {
          "t": 39.3,
          "cle": "Six éléments",
          "ligne": "Les six éléments d’une bonne demande, et un exercice avec un cas inventé.",
          "synthese": "Puis les six éléments d’une bonne demande, expliqués un par un. Un petit exercice, avec un cas inventé, vous laisse réparer une demande."
        },
        {
          "t": 60,
          "cle": "Vérifier",
          "ligne": "Vérifier une réponse : écrire, lire, vérifier, corriger.",
          "synthese": "Plus loin, vous apprenez à vérifier une réponse : écrire, lire, vérifier, corriger. Avec les sujets où il faut redoubler de prudence."
        },
        {
          "t": 73,
          "cle": "La fiche à retenir",
          "ligne": "Laisser l’assistant poser ses questions. Puis une fiche à retenir.",
          "synthese": "Avant la fin, un écran explique comment laisser l’assistant poser ses questions d’abord. Puis une fiche résume ce qu’il faut retenir, et vous propose de passer à un papier ou à votre propre demande."
        }
      ]
    },
    "bien-utiliser-ia-ecrire": {
      "essentiel": "Quand aucun modèle ne correspond, vous construisez votre propre demande, vous la copiez, vous lisez la réponse et vous l’améliorez.",
      "etapes": true,
      "duree": 61.2,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Aucun modèle ne correspond ? Vous construisez votre demande.",
          "synthese": "Écrire ma propre demande. Ce chemin sert quand aucun modèle ne correspond : une lettre à une ambassade, un rendez-vous à l’hôpital, un voyage. Vous construisez votre propre demande."
        },
        {
          "t": 11.8,
          "cle": "Deux repères",
          "ligne": "Temps : à votre rythme. Autonomie : vous menez. Trois étapes.",
          "synthese": "Sous le titre, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, vous menez : c’est vous qui formulez. La barre montre trois étapes : écrire, améliorer, garder."
        },
        {
          "t": 22.9,
          "cle": "Votre but",
          "ligne": "Votre but, votre situation, et un texte si vous en avez un.",
          "synthese": "Vous écrivez votre but en une phrase, puis votre situation. Le texte à traiter, vous l’ajoutez seulement si vous en avez un."
        },
        {
          "t": 35.6,
          "cle": "Les réglages",
          "ligne": "La demande se compose en direct. Vous réglez la longueur, le langage, la prudence.",
          "synthese": "La demande se compose en direct. Des boutons règlent la longueur, le langage, et des consignes de prudence."
        },
        {
          "t": 45.5,
          "cle": "Copier, puis améliorer",
          "ligne": "Vous copiez la demande. Puis vous lisez la réponse et vous l’améliorez.",
          "synthese": "Puis vous copiez la demande et vous la collez dans l’assistant de votre choix. À l’étape suivante, vous lisez la réponse et vous améliorez votre demande."
        },
        {
          "t": 54.6,
          "cle": "Vos demandes",
          "ligne": "Vous gardez vos demandes sur la disquette.",
          "synthese": "Enfin, vous pouvez garder vos demandes sur la disquette, pour les retrouver plus tard."
        }
      ]
    },
    "bien-utiliser-ia-fonctionne": {
      "essentiel": "Vous comprenez, sans jargon, ce qu’est un assistant en ligne, d’où vient ce qu’il sait et quand s’en passer. Rien à écrire.",
      "etapes": true,
      "duree": 69,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Comment fonctionne un assistant, sans jargon. Rien à écrire.",
          "synthese": "Je veux savoir comment il fonctionne. Ce chemin explique, sans jargon, ce qu’est un assistant en ligne et d’où vient ce qu’il sait. Rien à écrire : vous lisez."
        },
        {
          "t": 9.6,
          "cle": "Deux repères",
          "ligne": "Temps : un peu plus long. Autonomie : pas à pas. Huit étapes, deux niveaux.",
          "synthese": "Sous le titre, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas. La barre montre les huit étapes, et un bouton règle le niveau de lecture : les bases, ou pour aller plus loin."
        },
        {
          "t": 22,
          "cle": "Ses phrases",
          "ligne": "Ce qu’est un assistant, et comment il construit ses phrases.",
          "synthese": "D’abord, ce qu’est un assistant, et comment il construit ses phrases : vous voyez, mot après mot, ce qui lui paraît le plus vraisemblable."
        },
        {
          "t": 29.8,
          "cle": "Le contexte",
          "ligne": "Avec du contexte, les mots les plus vraisemblables changent.",
          "synthese": "Un bouton ajoute du contexte, et vous voyez les mots les plus vraisemblables changer."
        },
        {
          "t": 34.9,
          "cle": "Son savoir et le web",
          "ligne": "D’où vient son savoir. La recherche web, et les sources à ouvrir.",
          "synthese": "Puis d’où vient ce qu’il sait, et ce qu’il ne peut pas savoir. Ensuite la recherche web : quand l’activer, et pourquoi il faut quand même ouvrir les sources."
        },
        {
          "t": 47.4,
          "cle": "Les assistants",
          "ligne": "Ce qui distingue les assistants. Les projets et la mémoire.",
          "synthese": "Vous voyez aussi ce qui distingue les différents assistants, puis ce que sont les projets et la mémoire."
        },
        {
          "t": 56.5,
          "cle": "S’en passer",
          "ligne": "Quand s’en passer. Une fiche termine le chemin.",
          "synthese": "Un écran dit enfin quand s’en passer, par exemple pour une urgence ou une grande décision. Une fiche termine le chemin."
        }
      ]
    },
    "bien-utiliser-ia-modeles": {
      "essentiel": "Vous partez d’un papier ou d’une situation, vous choisissez un modèle déjà écrit, vous le complétez, puis vous copiez la demande.",
      "etapes": true,
      "duree": 65.3,
      "points": [
        {
          "t": 0.3,
          "cle": "Le chemin",
          "ligne": "Un papier ou une situation : un modèle déjà écrit, que vous complétez.",
          "synthese": "J’ai un papier ou une situation. Vous partez d’un papier ou d’une situation, vous choisissez un modèle déjà écrit, vous le complétez, puis vous copiez la demande."
        },
        {
          "t": 10.1,
          "cle": "Deux repères",
          "ligne": "Temps : un peu plus long. Autonomie : des choix à faire. Trois étapes.",
          "synthese": "Sous le titre, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire : c’est vous qui choisissez le modèle et qui le complétez. La barre montre trois étapes : choisir, compléter, après la réponse."
        },
        {
          "t": 24,
          "cle": "Coller un papier",
          "ligne": "Vous collez un papier. L’application repère les modèles proches.",
          "synthese": "Vous pouvez coller un papier, ici un courrier inventé. L’application repère les modèles qui peuvent convenir."
        },
        {
          "t": 31.1,
          "cle": "Masquer les numéros",
          "ligne": "Un bouton masque les numéros et les courriels. Les noms et adresses : à vous.",
          "synthese": "Un bouton masque les numéros et les courriels. Les noms et les adresses, vous les masquez vous-même."
        },
        {
          "t": 36.7,
          "cle": "Vous choisissez",
          "ligne": "C’est vous qui choisissez le modèle.",
          "synthese": "Vous choisissez toujours vous-même : l’application compare des mots, elle ne comprend pas votre texte."
        },
        {
          "t": 42.4,
          "cle": "La demande se compose",
          "ligne": "Vous complétez, la demande se compose en direct, puis vous copiez.",
          "synthese": "Vous complétez ensuite la demande, qui se compose en direct. Quand elle vous convient, vous la copiez et vous la collez dans l’assistant."
        },
        {
          "t": 57.8,
          "cle": "Après la réponse",
          "ligne": "Vous pouvez garder la demande sur votre disquette.",
          "synthese": "Après la réponse, vous pouvez garder cette demande sur votre disquette, pour la retrouver dans Mes demandes."
        }
      ]
    },
    "bilan": {
      "essentiel": "L’état des lieux de votre CV : ce qui est solide, ce qui peut faire hésiter un recruteur, ce qui peut s’améliorer. Ni une note, ni un jugement.",
      "duree": 73,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Analyser ma candidature : ce qui est solide, ce qui peut faire hésiter, ce qui peut s’améliorer.",
          "synthese": "Analyser ma candidature fait l’état des lieux de votre CV : ce qui est solide, ce qui peut faire hésiter un recruteur, ce qui peut s’améliorer."
        },
        {
          "t": 9.1,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 15.2,
          "cle": "Les étapes",
          "ligne": "Ni une note, ni un jugement. Votre CV masqué, l’offre visée, la réponse de l’assistant.",
          "synthese": "Votre CV n’est pas vous : ce n’est ni une note, ni un jugement. Vous déposez votre CV, vous masquez vos coordonnées, vous indiquez l’offre visée si vous en avez une. Un assistant en ligne le lit, et vous collez sa réponse."
        },
        {
          "t": 32.3,
          "cle": "Le rapport",
          "ligne": "Le rapport : une synthèse, puis la première lecture du recruteur.",
          "synthese": "Le rapport commence par une synthèse, puis la première lecture du recruteur : ce qu’il perçoit en quelques secondes."
        },
        {
          "t": 39.1,
          "cle": "Point par point",
          "ligne": "Chaque point : à garder comme Repère, « pris connaissance » ou « pas d’accord ». Rien n’est effacé.",
          "synthese": "Chaque dimension est classée : convaincante, ou à ajuster. Pour chaque point, vous pouvez le garder comme Repère, dire que vous en avez pris connaissance, ou que vous n’êtes pas d’accord. Rien n’est effacé."
        },
        {
          "t": 50.8,
          "cle": "Les recommandations",
          "ligne": "Des recommandations concrètes. Corriger dans l’application, ou imprimer une fiche de synthèse.",
          "synthese": "Les recommandations sont concrètes, de la plus importante à la moindre. Vous corrigez dans l’application, ou vous imprimez une fiche de synthèse."
        },
        {
          "t": 62.4,
          "cle": "Les autres parties",
          "ligne": "Ici, l’état du CV. Le regard d’un recruteur et les mots du CV sont d’autres parties.",
          "synthese": "Cette partie regarde l’état du CV. Un regard sur mon CV imagine la lecture d’un recruteur, et Les mots de votre CV compare le vocabulaire."
        }
      ]
    },
    "cadre": {
      "essentiel": "Des fiches courtes sur les règles et les droits liés à l’emploi, à la formation et aux aides, en langage simple, avec la source officielle et la date.",
      "duree": 59.3,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Comprendre le cadre : les règles et les droits, en langage simple.",
          "synthese": "Comprendre le cadre vous explique les règles et les droits qui touchent à l’emploi, à la formation et aux aides, en langage simple."
        },
        {
          "t": 8.2,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 14.1,
          "cle": "Département et rubriques",
          "ligne": "Votre département, puis des rubriques : emploi, formation, logement, mobilité…",
          "synthese": "Vous choisissez votre département, parce que certaines aides changent d’un territoire à l’autre. Puis vous voyez des rubriques : emploi et contrats, se former, handicap, logement, mobilité."
        },
        {
          "t": 32.8,
          "cle": "Sources et dates",
          "ligne": "Sources officielles et dates. Ce qui a changé, les délais, les alertes arnaques.",
          "synthese": "Chaque fiche renvoie vers la source officielle et indique sa date. Vous pouvez aussi voir ce qui a changé récemment, les délais à ne pas rater, et les alertes contre les arnaques."
        },
        {
          "t": 45.4,
          "cle": "Pas un avis juridique",
          "ligne": "Pas un avis juridique : pour votre situation, un professionnel.",
          "synthese": "Ce n’est pas un avis juridique : pour votre situation précise, la bonne personne reste un professionnel."
        },
        {
          "t": 51.9,
          "cle": "Pour la suite",
          "ligne": "Les chiffres : « Comprendre les chiffres ». Les adresses : « Qui fait quoi ».",
          "synthese": "Les chiffres se lisent dans Comprendre les chiffres. Les adresses près de chez vous se trouvent dans Qui fait quoi."
        }
      ]
    },
    "carnet": {
      "essentiel": "Un espace à vous pour poser ce qui vous vient : une idée, un souvenir de travail, un numéro, une offre repérée. Sans forme imposée.",
      "duree": 57.6,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Mon Carnet : un espace à vous pour poser ce qui vous vient. Ni forme imposée, ni catégorie à choisir.",
          "synthese": "Mon Carnet est un espace à vous, pour poser ce qui vous vient : une idée, un souvenir de travail, un numéro, une offre repérée. Pas de forme imposée, pas de catégorie à choisir."
        },
        {
          "t": 11,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 17.3,
          "cle": "Une note",
          "ligne": "Écrivez votre note, puis « Noter ». Elle s’ajoute en haut de la liste, avec un titre court proposé.",
          "synthese": "Écrivez votre note, puis cliquez sur Noter. Elle s’ajoute en haut de la liste, avec un titre court proposé à partir de vos premiers mots."
        },
        {
          "t": 30.3,
          "cle": "La dictée",
          "ligne": "Astuce : la dictée vocale de votre appareil permet de parler au lieu d’écrire.",
          "synthese": "Astuce : la dictée vocale de votre appareil permet de parler au lieu d’écrire."
        },
        {
          "t": 35.1,
          "cle": "Relire, modifier",
          "ligne": "Relire, modifier, supprimer, quand vous voulez. Le Carnet ne corrige rien et ne lit rien de lui-même.",
          "synthese": "Vous pouvez relire une note, la modifier ou la supprimer quand vous voulez. Le Carnet ne corrige rien, et ne lit jamais vos notes de lui-même."
        },
        {
          "t": 43.4,
          "cle": "Un Repère",
          "ligne": "Une note peut devenir un Repère : elle rejoint Mes Repères, au moment que vous choisissez.",
          "synthese": "Une note peut aussi devenir un Repère : elle rejoint alors Mes Repères. Vous choisissez le moment."
        },
        {
          "t": 49.2,
          "cle": "L’icône du Carnet",
          "ligne": "L’icône du Carnet l’ouvre depuis n’importe quelle page : vous notez sans quitter ce que vous faisiez.",
          "synthese": "Et l’icône du Carnet, sur le côté de l’écran, l’ouvre depuis n’importe quelle page : vous notez sans quitter ce que vous faisiez."
        }
      ]
    },
    "ce-qui-compte": {
      "essentiel": "Un espace pour mettre des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail et sur ce que vous avez vécu : huit cartes indépendantes, ni test, ni note.",
      "duree": 114.2,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Ce qui compte pour moi : mettre des mots sur vos envies, ce qui compte pour vous, votre vécu.",
          "synthese": "Ce qui compte pour moi est un espace pour mettre des mots sur ce que vous aimeriez, sur ce qui compte pour vous dans un travail, et sur ce que vous avez vécu. Ni test, ni note."
        },
        {
          "t": 10.6,
          "cle": "Deux repères",
          "ligne": "La partie : à votre rythme, des choix à faire. Chaque carte a ses repères.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Chaque carte a ensuite ses propres repères."
        },
        {
          "t": 20,
          "cle": "Huit cartes, quatre thèmes",
          "ligne": "Huit cartes, quatre thèmes. Vous commencez par celle que vous voulez.",
          "synthese": "La présentation range huit cartes en quatre thèmes : ce que vous aimeriez, ce qui compte, ce que vous avez vécu, et la suite. Chaque carte est indépendante : vous commencez par celle que vous voulez, dans l’ordre que vous voulez, ou vous n’en faites qu’une."
        },
        {
          "t": 34.2,
          "cle": "Repères et vidéos",
          "ligne": "Chaque carte a ses repères. Les trois premiers thèmes ont leur vidéo.",
          "synthese": "Sur l’accueil, chaque carte affiche ses propres repères de temps et d’autonomie, et chacun des trois premiers thèmes a sa vidéo."
        },
        {
          "t": 47.2,
          "cle": "La fin d’un thème",
          "ligne": "À la fin de chaque thème : ce qu’il cherche, et « Plus d’informations ».",
          "synthese": "À la fin de chaque thème, un court texte dit ce qu’il cherche. Le bouton Plus d’informations explique à quoi il sert, et détaille chaque carte."
        },
        {
          "t": 61.5,
          "cle": "Une carte",
          "ligne": "Une carte : l’invitation, puis vos réponses, à votre rythme. Vous pouvez passer une question.",
          "synthese": "Dans une carte, une page d’invitation dit ce que vous allez faire. Ensuite, vous écrivez ou vous choisissez, à votre rythme. Vous pouvez aussi passer une question."
        },
        {
          "t": 79.2,
          "cle": "Votre résultat",
          "ligne": "Votre résultat, avec vos mots. Vous le gardez, ou non.",
          "synthese": "À la fin, vous voyez votre résultat, avec vos mots. Vous choisissez de le garder, ou non. Rien n’est enregistré sans votre accord."
        },
        {
          "t": 86.8,
          "cle": "La suite",
          "ligne": "La suite : un petit pas, votre papier, votre plan. Rien n’est obligatoire.",
          "synthese": "Après les trois premiers thèmes, la suite. Mon prochain petit pas vous aide à choisir une action toute petite, pour cette semaine. Mon papier rassemble ce qui revient dans vos cartes, à partir de deux cartes gardées. Et Mon plan pour les quatre semaines qui viennent n’est jamais obligatoire."
        },
        {
          "t": 102.6,
          "cle": "Ce que j’ai gardé",
          "ligne": "Les résultats gardés partent avec la disquette. Vous pouvez les imprimer.",
          "synthese": "Vos résultats gardés restent dans Ce que j’ai gardé, et partent avec la disquette, votre sauvegarde personnelle. Vous pouvez aussi les imprimer, pour les apporter à un conseiller."
        }
      ]
    },
    "ce-qui-compte-aimerais": {
      "essentiel": "Trois cartes pour mettre des mots sur vos envies : ce que vous voudriez vivre, apprendre ou créer, les personnes qui vous inspirent, votre journée idéale de travail.",
      "duree": 48.7,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Ce que j’aimerais : trois cartes pour mettre des mots sur vos envies.",
          "synthese": "Cette partie s’appelle Ce que j’aimerais. Elle contient trois cartes pour mettre des mots sur vos envies : si tout était possible, qu’est-ce que vous voudriez vivre, apprendre ou créer ?"
        },
        {
          "t": 10.1,
          "cle": "Les trois cartes",
          "ligne": "Des envies, des personnes qui vous inspirent, une journée idéale de travail.",
          "synthese": "Si rien ne m’arrêtait vous invite à écrire quelques envies, puis à en retenir trois. Ceux qui m’inspirent parle d’une personne, d’un personnage ou d’une œuvre qui vous marque. Ma journée idéale de travail décrit une journée qui vous ferait du bien, du réveil jusqu’au soir."
        },
        {
          "t": 25.6,
          "cle": "Les repères des cartes",
          "ligne": "Chaque carte : temps un peu plus long, autonomie des choix à faire.",
          "synthese": "Sur chaque carte, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut."
        },
        {
          "t": 35.4,
          "cle": "Une carte s’ouvre",
          "ligne": "Ni bonne ni mauvaise réponse, rien n’est noté.",
          "synthese": "Il n’y a ni bonne ni mauvaise réponse, et rien n’est noté. Vous commencez par la carte que vous voulez. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez."
        }
      ]
    },
    "ce-qui-compte-compte": {
      "essentiel": "Deux cartes pour dire ce qui compte pour vous dans un travail : dix-neuf repères à ranger, et vos conditions de travail.",
      "duree": 47.6,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Ce qui compte : ce que vous attendez d’un travail, et dans quelles conditions.",
          "synthese": "Cette partie s’appelle Ce qui compte. Elle contient deux cartes : ce que vous attendez d’un travail, et les conditions dans lesquelles vous vous sentez bien."
        },
        {
          "t": 8.9,
          "cle": "Les deux cartes",
          "ligne": "Dix-neuf repères à ranger en trois piles, puis vos conditions de travail.",
          "synthese": "Ce qui compte au travail propose dix-neuf repères à ranger en trois piles : essentiel, important, moins important pour l’instant. Comment je veux travailler passe en revue le lieu, le rythme, les horaires, le contact, le cadre et les déplacements : ce que vous voulez, ce à quoi vous pouvez vous adapter, ce que vous préférez éviter."
        },
        {
          "t": 26.4,
          "cle": "Les repères des cartes",
          "ligne": "Chaque carte : temps un peu plus long, autonomie des choix à faire.",
          "synthese": "Sur chaque carte, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut."
        },
        {
          "t": 34.6,
          "cle": "Une carte s’ouvre",
          "ligne": "Vos choix restent les vôtres. L’application ne note rien.",
          "synthese": "Vos choix restent les vôtres. L’application ne note rien et ne tire aucune conclusion sur vous. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez."
        }
      ]
    },
    "ce-qui-compte-vecu": {
      "essentiel": "Deux cartes pour parler de ce que vous avez vécu : vos expériences côté ressenti, et ce qui vous a aidé dans les moments difficiles.",
      "duree": 46.5,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Ce que j’ai vécu : vos expériences, et ce qui vous a aidé.",
          "synthese": "Cette partie s’appelle Ce que j’ai vécu. Elle contient deux cartes : vos expériences, et ce qui vous a aidé."
        },
        {
          "t": 6.6,
          "cle": "Les deux cartes",
          "ligne": "Ce que vous avez aimé, ce qui a pesé, et les appuis qui vous ont aidé.",
          "synthese": "Mes expériences, côté ressenti vous demande, pour un emploi, un stage, un bénévolat ou une activité, ce que vous avez aimé, ce qui a pesé, et comment vous en sortiez. Ce qui m’a aidé quand c’était difficile liste des appuis, des habitudes, des personnes. Cette carte ne cherche pas à expliquer vos difficultés."
        },
        {
          "t": 24.2,
          "cle": "Les repères des cartes",
          "ligne": "Chaque carte : temps à votre rythme, autonomie des choix à faire.",
          "synthese": "Sur chaque carte, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Prévoyez le temps qu’il faut."
        },
        {
          "t": 32.4,
          "cle": "Une carte s’ouvre",
          "ligne": "Vos mots, à votre rythme. Rien n’est enregistré sans votre accord.",
          "synthese": "Vous écrivez avec vos mots, à votre rythme, et vous pouvez passer une question. Rien n’est enregistré sans votre accord. La page d’invitation de la carte rappelle ses deux repères, ce que vous faites et ce que vous obtenez."
        }
      ]
    },
    "chemin-actions": {
      "essentiel": "Vous ne savez pas encore quel métier choisir, mais vous savez ce qui vous plaît : vos envies deviennent des métiers à explorer.",
      "etapes": true,
      "duree": 94.7,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Partir de vos envies : vous savez ce qui vous plaît, pas encore quel métier.",
          "synthese": "Partir de vos envies, c’est pour vous si vous ne savez pas encore quel métier choisir, mais que vous savez ce qui vous plaît, ou ce que vous ne voulez surtout pas. Ce chemin transforme vos envies en métiers à explorer."
        },
        {
          "t": 12.9,
          "cle": "Deux repères",
          "ligne": "Temps : un peu plus long. Autonomie : des choix à faire. Choix limités par page.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire. Le nombre de choix est limité sur chaque page : mieux vaut choisir ce qui vous attire le plus."
        },
        {
          "t": 25,
          "cle": "Cinq pages",
          "ligne": "Cinq pages : avec qui, quelles actions, quels lieux, ce que vous évitez, facile ou difficile.",
          "synthese": "Il y a cinq pages : avec qui ou avec quoi vous vous verriez travailler, quelles actions, quels lieux, ce que vous voulez éviter, puis ce qui serait facile ou difficile pour vous. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 37.1,
          "cle": "Vos envies",
          "ligne": "Avec qui, avec quoi, quelles actions, quels lieux. Sans vous demander si vous en êtes capable.",
          "synthese": "Vous choisissez ce qui vous attire : avec qui ou avec quoi vous vous verriez travailler, quelles actions, quels lieux. Sans vous demander si vous en êtes capable."
        },
        {
          "t": 62.8,
          "cle": "Éviter, facile ou difficile",
          "ligne": "Ce que vous évitez, facile ou difficile : le classement s’ajuste, rien n’est retiré en silence.",
          "synthese": "Vous pouvez dire ce que vous voulez éviter, puis ce qui serait facile ou difficile pour vous. Cela ajuste le classement, mais aucun métier n’est retiré sans que vous le sachiez."
        },
        {
          "t": 76.7,
          "cle": "La liste de métiers",
          "ligne": "La liste porte un nom, de piste éloignée à piste précise. Le pourcentage est une évaluation.",
          "synthese": "Des métiers vous sont alors proposés, dans une liste qui porte un nom : plus vous faites de choix, plus elle se précise. Le pourcentage est une évaluation, jamais une mesure, et vous pouvez modifier vos choix à tout moment."
        }
      ]
    },
    "chemin-metier": {
      "essentiel": "Vous avez un métier en tête, ou vous voulez comprendre un métier que vous connaissez mal : ce chemin vous mène à sa fiche.",
      "etapes": true,
      "duree": 93.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Chercher un métier : vous avez un métier en tête, ou vous voulez le comprendre.",
          "synthese": "Chercher un métier, c’est pour vous si vous avez un métier en tête, ou si vous voulez mieux comprendre un métier que vous connaissez mal. Ce chemin vous mène à sa fiche, pour que vous lisiez ce que fait le métier avant de décider quoi que ce soit."
        },
        {
          "t": 13.9,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 20.2,
          "cle": "Quatre façons de le trouver",
          "ligne": "Par son nom, un autre nom, un sigle, un secteur, ou vos compétences.",
          "synthese": "Il y a quatre façons de trouver un métier : par son nom, par un autre nom, par un sigle, ou par un secteur. Vous pouvez aussi partir de ce que vous savez faire. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 31.6,
          "cle": "La recherche",
          "ligne": "Un nom, un sigle, un mot, ou vos compétences, votre niveau, un secteur.",
          "synthese": "Vous tapez le nom du métier, un autre nom, un sigle, ou un simple mot. Vous pouvez aussi partir de ce que vous savez faire, de votre niveau d’études ou d’un secteur."
        },
        {
          "t": 56.6,
          "cle": "La liste",
          "ligne": "La liste porte un nom qui dit sa précision. Chaque carte : ce que vous y feriez, à savoir.",
          "synthese": "Plus vous faites de choix, plus la liste se précise, et elle porte un nom, de piste éloignée à piste précise. Chaque carte montre ce que vous y feriez et ce qu’il faut savoir du métier."
        },
        {
          "t": 67.4,
          "cle": "La fiche du métier",
          "ligne": "La fiche : savoir-être, savoir-faire, savoirs, niveau, conditions de travail.",
          "synthese": "La fiche du métier dit ce qu’il demande : les savoir-être, les savoir-faire et les savoirs. Elle donne aussi le niveau pour y accéder et ses conditions de travail."
        },
        {
          "t": 81.1,
          "cle": "Métiers proches et offres",
          "ligne": "Des métiers proches, des offres. Un pourcentage ne dit jamais si vous êtes fait pour un métier.",
          "synthese": "Dans la fiche, vous trouvez aussi des métiers proches, et vous pouvez chercher des offres. Un pourcentage ne dit jamais si vous êtes fait pour un métier."
        }
      ]
    },
    "chemin-questionnaire": {
      "essentiel": "Un questionnaire pour voir quels univers de métiers vous attirent : quatre parties, sans bonne ni mauvaise réponse, un résultat à la fin.",
      "etapes": true,
      "duree": 88.2,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Répondre à un questionnaire : voir quels univers de métiers vous attirent.",
          "synthese": "Répondre à un questionnaire, c’est pour vous si vous préférez répondre à des questions plutôt que choisir vous-même, et voir quels univers de métiers vous attirent. Il repose sur un modèle connu, qui range les métiers en six types, selon l’activité qui y tient le plus de place."
        },
        {
          "t": 15.8,
          "cle": "Deux repères",
          "ligne": "Temps : à votre rythme. Autonomie : pas à pas. 300 questions : prévoyez le temps qu’il faut.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, pas à pas. Il y a trois cents questions : c’est beaucoup, parce que plus vos réponses sont nombreuses, plus les métiers proposés vous correspondent. Prévoyez le temps qu’il faut, dans un endroit calme."
        },
        {
          "t": 31.7,
          "cle": "Comment ça se passe",
          "ligne": "Quatre parties, d’une traite. Pas de bonne réponse. Le résultat apparaît à la fin.",
          "synthese": "Il y a quatre parties : des activités, des métiers, ce que vous savez faire aujourd’hui, votre façon d’être. Il n’y a pas de bonne ou de mauvaise réponse, et ce n’est pas un examen. Les quatre parties se font d’une traite, et le résultat n’apparaît qu’à la fin. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 48.2,
          "cle": "La première partie",
          "ligne": "Quatre parties, sans minuteur, sans bonne réponse. Le résultat apparaît à la fin.",
          "synthese": "Il y a quatre parties, sans minuteur et sans bonne réponse. Aucune réponse n’est obligatoire. Le résultat n’apparaît qu’à la fin : prévoyez le temps qu’il faut."
        },
        {
          "t": 58.8,
          "cle": "Vos réponses",
          "ligne": "Ça me plairait, ça ne me plairait pas, ou je ne sais pas. Continuer est toujours possible.",
          "synthese": "Pour chaque ligne, vous choisissez : ça me plairait, ça ne me plairait pas, ou je ne sais pas. Vous pouvez continuer à tout moment."
        },
        {
          "t": 73.2,
          "cle": "Le résultat",
          "ligne": "Un résultat avec un niveau : plus vous répondez, plus il est stable. Ce n’est pas un diagnostic.",
          "synthese": "À la fin, votre résultat montre vos préférences d’aujourd’hui, avec des métiers qui leur correspondent. Il porte un niveau : plus vous avez répondu, plus il est stable. Ce n’est pas un diagnostic. Vous pouvez le garder dans la disquette."
        }
      ]
    },
    "chemin-recrute": {
      "essentiel": "Ici, ce sont les besoins des employeurs qui guident : vous voyez ce qui recrute près de chez vous, puis vous préparez votre demande d’offres.",
      "etapes": true,
      "duree": 70.8,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Les emplois en demande : ce sont les besoins des employeurs qui guident.",
          "synthese": "Les emplois en demande, c’est pour vous si vous cherchez surtout un emploi. Ici, ce sont les besoins des employeurs qui guident, pas vos envies : aucune question, vous voyez du concret, ce que les employeurs de votre département disent vouloir embaucher."
        },
        {
          "t": 14.8,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 20.7,
          "cle": "D’où viennent les chiffres",
          "ligne": "Des intentions d’employeurs, pas des embauches. Dordogne et Haute-Vienne pour l’instant.",
          "synthese": "Les nombres viennent de l’enquête Besoins en main-d’œuvre de France Travail, que les employeurs remplissent chaque année : ce sont des intentions d’employeurs, pas des embauches garanties. Pour l’instant, ce chemin ne couvre que la Dordogne et la Haute-Vienne. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 36.4,
          "cle": "Votre département",
          "ligne": "Votre département : ce que les employeurs prévoient de recruter, en graphiques.",
          "synthese": "Vous choisissez votre département. Vous voyez ce que les employeurs prévoient de recruter, avec des graphiques que vous pouvez masquer."
        },
        {
          "t": 49.3,
          "cle": "Les rubriques",
          "ligne": "Métiers saisonniers, difficiles à pourvoir, recrutement en continu.",
          "synthese": "Les métiers saisonniers, ceux qui sont difficiles à pourvoir, et les endroits où l’on recrute en continu ont chacun leur rubrique."
        },
        {
          "t": 57.3,
          "cle": "Votre demande d’offres",
          "ligne": "Jusqu’à cinq métiers, une demande à copier. Des intentions d’employeurs, pas des embauches.",
          "synthese": "Puis vous cochez jusqu’à cinq métiers, vous préparez une demande, et vous la copiez dans l’assistant en ligne de votre choix. Les nombres sont des intentions d’employeurs, jamais des embauches garanties."
        }
      ]
    },
    "chiffres": {
      "essentiel": "L’état de l’emploi près de chez vous en chiffres officiels, datés et expliqués en une phrase, du département à l’Union européenne, avec une fiche à garder.",
      "duree": 56,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Comprendre les chiffres : l’emploi près de chez vous, expliqué simplement.",
          "synthese": "Comprendre les chiffres vous montre l’état de l’emploi près de chez vous, avec des chiffres officiels, expliqués simplement."
        },
        {
          "t": 7.5,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 13.4,
          "cle": "Un territoire",
          "ligne": "Votre département, votre région, la France ou l’Union européenne.",
          "synthese": "Vous choisissez un territoire : votre département, votre région, la France entière, ou l’Union européenne."
        },
        {
          "t": 33.6,
          "cle": "Un chiffre expliqué",
          "ligne": "Chaque chiffre : en gros, expliqué, daté et comparé.",
          "synthese": "Chaque chiffre est écrit en gros, expliqué en une phrase, daté, et comparé au trimestre précédent. Vous trouvez le chômage, le Smic, les prix."
        },
        {
          "t": 42.3,
          "cle": "Votre fiche",
          "ligne": "Vous ajoutez un chiffre à votre fiche, pour la garder.",
          "synthese": "Et vous pouvez ajouter un chiffre à votre fiche, pour la garder ou la montrer à un conseiller."
        },
        {
          "t": 47.8,
          "cle": "Pour la suite",
          "ligne": "Des chiffres, pas des conseils. Règles : « Comprendre le cadre ». Adresses : « Qui fait quoi ».",
          "synthese": "Ce sont des chiffres, pas des conseils. Les règles se trouvent dans Comprendre le cadre, et les adresses dans Qui fait quoi."
        }
      ]
    },
    "choix-simple-cv": {
      "essentiel": "Le modèle, la couleur et les formes de votre CV en quelques gestes. Vos informations sont déjà sur le CV et votre texte ne change jamais.",
      "duree": 225,
      "points": [
        {
          "t": 0.4,
          "cle": "Votre CV est déjà rempli",
          "ligne": "Vos informations sont déjà sur le CV : vous ne choisissez que la présentation.",
          "synthese": "Toutes vos informations sont déjà sur le CV. Ici, vous ne choisissez que la présentation : un modèle, une couleur, des formes. Votre texte ne change jamais."
        },
        {
          "t": 10.5,
          "cle": "Le dé : tout change au hasard",
          "ligne": "Le dé : tout change au hasard. La flèche revient en arrière.",
          "synthese": "Le dé change tout d’un seul coup : un autre modèle, d’autres couleurs, et des formes si vous en avez choisi. Relancez-le : voici une autre présentation. Et la flèche permet de revenir en arrière."
        },
        {
          "t": 22.2,
          "cle": "Mise en page",
          "ligne": "Mise en page (le journal) : le CV tient sur une page.",
          "synthese": "Le bouton mise en page, celui qui porte un journal, fait tenir le CV sur une page, ou remplit l’espace libre."
        },
        {
          "t": 29.4,
          "cle": "Les quatre boutons de formes",
          "ligne": "Formes du dé : aucune, figures, composition. Les deux dés : seulement les formes.",
          "synthese": "Juste en dessous, quatre boutons règlent les formes géométriques du dé : aucune forme, des figures, une composition, ou les deux dés. Ce dernier ne relance que les formes, et garde votre modèle."
        },
        {
          "t": 46.6,
          "cle": "Voir en grand",
          "ligne": "Voir en grand : le CV sur toute la page, pour le retoucher.",
          "synthese": "Voir en grand ouvre le CV sur toute la page, pour le lire en détail et le retoucher. Les outils de cet écran ont leur propre film."
        },
        {
          "t": 55.7,
          "cle": "Présentation des expériences",
          "ligne": "Expériences : chronologique, par compétences, ou mixte.",
          "synthese": "Voir vos expériences : dans l’ordre du temps, par compétences, ou un mélange des deux. Le CV se met à jour tout de suite."
        },
        {
          "t": 66.6,
          "cle": "Les modèles",
          "ligne": "Les modèles : faites glisser, puis choisissez. Vos formes restent.",
          "synthese": "Les modèles sont rangés derrière ce bouton. Faites glisser pour les voir, puis choisissez-en un : le CV change aussitôt, et les formes que vous avez posées restent en place. Vous pouvez toujours revenir en arrière."
        },
        {
          "t": 91.3,
          "cle": "La couleur",
          "ligne": "La couleur : une pastille, une autre couleur, ou le dégradé.",
          "synthese": "La couleur : une pastille pour la choisir, ou la dernière pour en prendre une autre. Le bouton dégradé donne aux bandeaux et aux colonnes de couleur un fond qui passe en douceur d’une teinte à l’autre. Les deux flèches à côté choisissent le sens. Elles sont grisées tant que le dégradé est éteint, ou si le modèle n’a ni bandeau ni colonne de couleur."
        },
        {
          "t": 115.5,
          "cle": "Les formes géométriques",
          "ligne": "Formes : figures ou composition, couleur, coins. Déplacez, tournez, retirez.",
          "synthese": "Les formes géométriques : des figures ou une composition, leur couleur, des coins. Sur le CV, vous pouvez déplacer une forme, la tourner, l’agrandir ou la retirer. Une forme qui dépasse de la page reste coupée : le CV garde une seule page."
        },
        {
          "t": 137.2,
          "cle": "Le résumé du CV",
          "ligne": "Résumé : ce qui est affiché, et le nombre de pages.",
          "synthese": "Le résumé du CV rappelle ce qui est affiché, et si le CV tient bien sur une page. Le fichier enregistré sera identique à l’aperçu."
        },
        {
          "t": 146.2,
          "cle": "La feuille : A4 ou A5",
          "ligne": "La feuille : A4, ou A5 pour un mini CV. Un ou deux par feuille.",
          "synthese": "En bas, choisissez la taille de la feuille : A4, la feuille habituelle, ou A5, la moitié, pour un mini CV à donner en main propre. En A5, choisissez la feuille debout ou couchée, puis un ou deux CV par feuille. Avec deux, il ne reste qu’à couper. Les boutons en gris ne servent qu’au CV en A4."
        },
        {
          "t": 171.9,
          "cle": "Une page, ou complet",
          "ligne": "Une page, ou Complet : tout votre parcours, avec ses propres modèles.",
          "synthese": "Juste à côté, deux boutons choisissent la longueur. Une page : un CV d’une seule feuille. Complet : tout votre parcours, sur plusieurs pages. Avec Complet, la liste des modèles devient celle du CV complet : faites glisser les petites images, puis choisissez-en une."
        },
        {
          "t": 209.2,
          "cle": "Plus d’options",
          "ligne": "Plus d’options : tous les réglages détaillés.",
          "synthese": "Pour aller plus loin, plus d’options ouvre tous les réglages détaillés : en-tête, compétences, expériences, police, format. Le film de ces réglages se trouve en haut de ce panneau."
        },
        {
          "t": 219.4,
          "cle": "Valider le CV",
          "ligne": "Quand votre CV vous plaît : Valider le CV.",
          "synthese": "Quand votre CV vous plaît, validez-le avec le bouton du bas de l’écran."
        }
      ]
    },
    "choix-simple-cv-tel": {
      "essentiel": "Le modèle, la couleur et les formes de votre CV en quelques gestes. Vos informations sont déjà sur le CV et votre texte ne change jamais.",
      "duree": 238.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Votre CV est déjà rempli",
          "ligne": "Vos informations sont déjà sur le CV : vous ne choisissez que la présentation.",
          "synthese": "Toutes vos informations sont déjà sur le CV. Ici, vous ne choisissez que la présentation : un modèle, une couleur, des formes. Votre texte ne change jamais."
        },
        {
          "t": 10.5,
          "cle": "Le dé : tout change au hasard",
          "ligne": "Le dé : tout change au hasard. La flèche revient en arrière.",
          "synthese": "Le dé change tout d’un seul coup : un autre modèle, d’autres couleurs, et des formes si vous en avez choisi. Relancez-le : voici une autre présentation. Et la flèche permet de revenir en arrière."
        },
        {
          "t": 22.2,
          "cle": "Mise en page",
          "ligne": "Mise en page (le journal) : le CV tient sur une page.",
          "synthese": "Le bouton mise en page, celui qui porte un journal, fait tenir le CV sur une page, ou remplit l’espace libre."
        },
        {
          "t": 29.4,
          "cle": "Les quatre boutons de formes",
          "ligne": "Formes du dé : aucune, figures, composition. Les deux dés : seulement les formes.",
          "synthese": "Juste en dessous, quatre boutons règlent les formes géométriques du dé : aucune forme, des figures, une composition, ou les deux dés. Ce dernier ne relance que les formes, et garde votre modèle."
        },
        {
          "t": 46.1,
          "cle": "Voir en grand",
          "ligne": "Voir en grand : le CV sur toute la page, pour le retoucher.",
          "synthese": "Voir en grand ouvre le CV sur toute la page, pour le lire en détail et le retoucher. Les outils de cet écran ont leur propre film."
        },
        {
          "t": 55.5,
          "cle": "Présentation des expériences",
          "ligne": "Expériences : chronologique, par compétences, ou mixte.",
          "synthese": "Voir vos expériences : dans l’ordre du temps, par compétences, ou un mélange des deux. Le CV se met à jour tout de suite."
        },
        {
          "t": 66.5,
          "cle": "Les modèles",
          "ligne": "Les modèles : faites glisser, puis choisissez. Vos formes restent.",
          "synthese": "Les modèles sont rangés derrière ce bouton. Faites glisser pour les voir, puis choisissez-en un : le CV change aussitôt, et les formes que vous avez posées restent en place. Vous pouvez toujours revenir en arrière."
        },
        {
          "t": 91.6,
          "cle": "La couleur",
          "ligne": "La couleur : une pastille, une autre couleur, ou le dégradé.",
          "synthese": "La couleur : une pastille pour la choisir, ou la dernière pour en prendre une autre. Le bouton dégradé donne aux bandeaux et aux colonnes de couleur un fond qui passe en douceur d’une teinte à l’autre. Les deux flèches à côté choisissent le sens. Elles sont grisées tant que le dégradé est éteint, ou si le modèle n’a ni bandeau ni colonne de couleur."
        },
        {
          "t": 116.4,
          "cle": "Les formes géométriques",
          "ligne": "Formes : figures ou composition, couleur, coins. Déplacez, tournez, retirez.",
          "synthese": "Les formes géométriques : des figures ou une composition, leur couleur, des coins. Sur le CV, vous pouvez déplacer une forme, la tourner, l’agrandir ou la retirer. Une forme qui dépasse de la page reste coupée : le CV garde une seule page."
        },
        {
          "t": 138.2,
          "cle": "Le résumé du CV",
          "ligne": "Résumé : ce qui est affiché, et le nombre de pages.",
          "synthese": "Le résumé du CV rappelle ce qui est affiché, et si le CV tient bien sur une page. Le fichier enregistré sera identique à l’aperçu."
        },
        {
          "t": 147.2,
          "cle": "La feuille : A4 ou A5",
          "ligne": "La feuille : A4, ou A5 pour un mini CV. Un ou deux par feuille.",
          "synthese": "En bas, choisissez la taille de la feuille : A4, la feuille habituelle, ou A5, la moitié, pour un mini CV à donner en main propre. En A5, choisissez la feuille debout ou couchée, puis un ou deux CV par feuille. Avec deux, il ne reste qu’à couper. Les boutons en gris ne servent qu’au CV en A4."
        },
        {
          "t": 179.9,
          "cle": "Une page, ou complet",
          "ligne": "Une page, ou Complet : tout votre parcours, avec ses propres modèles.",
          "synthese": "Juste à côté, deux boutons choisissent la longueur. Une page : un CV d’une seule feuille. Complet : tout votre parcours, sur plusieurs pages. Avec Complet, la liste des modèles devient celle du CV complet : faites glisser les petites images, puis choisissez-en une."
        },
        {
          "t": 222.5,
          "cle": "Plus d’options",
          "ligne": "Plus d’options : tous les réglages détaillés.",
          "synthese": "Pour aller plus loin, plus d’options ouvre tous les réglages détaillés : en-tête, compétences, expériences, police, format. Le film de ces réglages se trouve en haut de ce panneau."
        },
        {
          "t": 232.8,
          "cle": "Valider le CV",
          "ligne": "Quand votre CV vous plaît : Valider le CV.",
          "synthese": "Quand votre CV vous plaît, validez-le avec le bouton du bas de l’écran."
        }
      ]
    },
    "cma": {
      "essentiel": "Avec votre propre assistant, vous obtenez vite votre CV mis en page et, si vous le voulez, votre lettre.",
      "duree": 53.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Pour qui",
          "ligne": "Le chemin le plus court pour candidater, avec votre propre assistant.",
          "synthese": "Candidature express est le chemin le plus court pour candidater. Il s’adresse à vous si vous avez déjà un assistant en ligne, et si vous savez ce que vous voulez lui demander."
        },
        {
          "t": 10.8,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : vous menez.",
          "synthese": "Sous le titre, deux repères vous préviennent. Le temps à prévoir : rapide. Et l’autonomie demandée : vous menez. L’application vous laisse la main."
        },
        {
          "t": 19.2,
          "cle": "Le fond reste le vôtre",
          "ligne": "Le fond reste le vôtre : l’application travaille la forme.",
          "synthese": "Ici, l’application ne travaille pas le fond de votre CV, seulement la forme. Elle range vos informations et les met dans un modèle."
        },
        {
          "t": 27.3,
          "cle": "Ce que vous donnez",
          "ligne": "Vous donnez votre CV et l’offre d’emploi visée.",
          "synthese": "Vous donnez votre CV et l’offre d’emploi visée. Vous pouvez ajouter des lettres de recommandation ou de motivation, si vous en avez."
        },
        {
          "t": 35.7,
          "cle": "Ce que vous obtenez",
          "ligne": "Vous collez la réponse : vos modèles de CV, et votre lettre.",
          "synthese": "Votre assistant fait le travail, vous collez sa réponse, et vous arrivez directement sur vos modèles de CV, et sur votre lettre si vous l’avez demandée."
        },
        {
          "t": 44.9,
          "cle": "Deux chemins",
          "ligne": "Deux chemins : déposer vos documents, ou faire la demande vous-même.",
          "synthese": "Il y a deux chemins : déposer vos documents, ou faire la demande vous-même. Chacun a sa propre vidéo."
        }
      ]
    },
    "cma-depot": {
      "essentiel": "Vous déposez vos documents, l’application prépare la demande, puis vous collez la réponse de l’assistant.",
      "etapes": true,
      "duree": 79.1,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Je dépose mes documents. Temps : un peu plus long. Autonomie : des choix à faire.",
          "synthese": "Je dépose mes documents. L’application prépare la demande et ouvre l’assistant pour vous. Temps à prévoir : un peu plus long. Autonomie : des choix à faire."
        },
        {
          "t": 9.4,
          "cle": "Votre CV",
          "ligne": "Votre CV : un fichier, ou son texte. Les coordonnées peuvent être masquées.",
          "synthese": "Première chose : votre CV. Vous déposez un fichier, ou vous collez le texte. L’application repère vos coordonnées, et vous pouvez les masquer avant l’envoi."
        },
        {
          "t": 18.9,
          "cle": "L’offre d’emploi",
          "ligne": "L’offre d’emploi : collez son texte. Le CV et l’offre sont indispensables.",
          "synthese": "Ensuite, l’offre d’emploi que vous visez : collez simplement son texte. Le CV et l’offre sont indispensables. Sans eux, la suite reste fermée."
        },
        {
          "t": 30.1,
          "cle": "La lettre",
          "ligne": "Voulez-vous aussi une lettre de motivation ? Ici : non.",
          "synthese": "Vous dites si vous voulez aussi une lettre de motivation. Ici, la réponse est non."
        },
        {
          "t": 35,
          "cle": "Votre assistant",
          "ligne": "Votre assistant : l’application copie la consigne et explique la suite.",
          "synthese": "Puis vous choisissez votre assistant. L’application copie la consigne, et vous explique ce qui va se passer : coller avec Ctrl + V, envoyer, copier la réponse entière avec l’icône de copie, puis revenir ici."
        },
        {
          "t": 56.3,
          "cle": "La réponse",
          "ligne": "« Je suis de retour », puis « Coller la réponse ».",
          "synthese": "À votre retour, vous cliquez sur « Je suis de retour », puis sur « Coller la réponse ». L’application lit la réponse et vérifie qu’elle est complète."
        },
        {
          "t": 64.8,
          "cle": "Votre CV mis en page",
          "ligne": "« Vos documents » : votre CV, et votre lettre. Choisissez votre modèle.",
          "synthese": "Il ne reste qu’à continuer : vous arrivez sur « Vos documents » : votre CV et, si vous l’avez demandée, votre lettre, chacun dans son onglet. Vous choisissez votre modèle, puis vous cliquez sur « Valider le CV »."
        }
      ]
    },
    "cma-json": {
      "essentiel": "Vous copiez la consigne, vous la donnez à votre assistant, puis vous collez sa réponse ici.",
      "etapes": true,
      "duree": 73.8,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Je fais la demande moi-même. Temps : rapide. Autonomie : vous menez.",
          "synthese": "Je fais la demande moi-même. Vous gardez la main : l’application vous donne seulement la consigne à copier. Temps à prévoir : rapide. Autonomie : vous menez."
        },
        {
          "t": 9.7,
          "cle": "Copier la consigne",
          "ligne": "Cliquez sur « Copier la consigne ».",
          "synthese": "Cliquez sur « Copier la consigne ». Une coche confirme que la consigne est copiée."
        },
        {
          "t": 16,
          "cle": "Chez l’assistant",
          "ligne": "Chez votre assistant : collez avec Ctrl + V, envoyez, puis copiez toute la réponse.",
          "synthese": "Ouvrez votre assistant, collez la consigne avec Ctrl + V, ajoutez votre CV et l’offre, puis envoyez. Quand la réponse est terminée, copiez-la en entier, avec l’icône de copie."
        },
        {
          "t": 27.6,
          "cle": "Coller la réponse",
          "ligne": "Revenez ici : « Coller la réponse », ou collez à la main.",
          "synthese": "Revenez ici et cliquez sur « Coller la réponse ». Si le bouton ne marche pas, vous pouvez coller à la main."
        },
        {
          "t": 34.7,
          "cle": "Vérification",
          "ligne": "« Voir les modèles de CV ».",
          "synthese": "L’application vérifie que la réponse est complète. Il ne reste qu’à cliquer sur « Voir les modèles de CV »."
        },
        {
          "t": 41.3,
          "cle": "Vos coordonnées",
          "ligne": "Vos coordonnées restent chez vous : remplissez les cadres orange.",
          "synthese": "Votre assistant n’a jamais reçu vos coordonnées : l’application vous les demande ici. Remplissez les cadres orange, puis enregistrez."
        },
        {
          "t": 62.6,
          "cle": "Votre CV mis en page",
          "ligne": "Votre CV est prêt : corriger, choisir votre modèle, « Valider le CV ».",
          "synthese": "Votre CV est prêt. Vous arrivez sur la mise en page : vous pouvez le corriger à la main, choisir votre modèle, puis cliquer sur « Valider le CV »."
        }
      ]
    },
    "coherence": {
      "essentiel": "Une vérification que votre CV, votre lettre et votre préparation d’entretien racontent la même histoire : on repère des écarts, jamais des fautes.",
      "duree": 66.4,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Cohérence de mon dossier : le CV, la lettre et l’entretien racontent la même histoire.",
          "synthese": "Cohérence de mon dossier vérifie que votre CV, votre lettre et votre préparation d’entretien racontent la même histoire."
        },
        {
          "t": 7.8,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 13.9,
          "cle": "Les étapes",
          "ligne": "On repère des écarts, pas des fautes. Vos documents, un assistant les compare.",
          "synthese": "On ne cherche pas une faute : on repère des écarts, et vous gardez la main. Vous déposez votre CV et votre lettre, votre préparation d’entretien si vous en avez une. Un assistant en ligne les compare, et vous collez sa réponse."
        },
        {
          "t": 31.3,
          "cle": "Le rapport",
          "ligne": "Le rapport : une synthèse, ce qui concorde, ce qui peut s’enrichir.",
          "synthese": "Le rapport s’ouvre sur une synthèse, puis sur ce qui concorde et ce qui peut s’enrichir, entre vos documents."
        },
        {
          "t": 40.8,
          "cle": "Les recommandations",
          "ligne": "Des recommandations à appliquer à la lettre ou au CV. À garder comme Repère.",
          "synthese": "Les recommandations s’appliquent directement : à la lettre, ou au CV. Chaque point peut aussi se garder comme Repère."
        },
        {
          "t": 47.8,
          "cle": "Vos documents",
          "ligne": "Chaque document modifiable. Relancer l’analyse, ou aller plus loin avec l’entretien.",
          "synthese": "Chaque document se retrouve sur une page, modifiable. Vous pouvez relancer l’analyse, ou aller plus loin avec votre entretien."
        },
        {
          "t": 55.4,
          "cle": "Les autres parties",
          "ligne": "Ici, les documents entre eux. Le CV seul et le regard d’un recruteur sont d’autres parties.",
          "synthese": "Cette partie compare les documents entre eux. Analyser ma candidature regarde le CV seul, et Un regard sur mon CV imagine la lecture d’un recruteur."
        }
      ]
    },
    "competences": {
      "essentiel": "Une partie qui repère ce que vous savez déjà faire dans vos documents, une compétence après l’autre, avec la phrase qui le prouve, et en tire un document « Mes compétences ».",
      "duree": 65.2,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Découvrir mes compétences : repérées dans vos documents, avec la phrase qui le prouve.",
          "synthese": "Découvrir mes compétences part de vos documents : un CV, une lettre, une recommandation. Il y repère ce que vous savez déjà faire, une compétence après l’autre, avec la phrase qui le prouve."
        },
        {
          "t": 12,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 18.5,
          "cle": "Déposer vos documents",
          "ligne": "Vous déposez vos documents, vous masquez le personnel, l’assistant les lit.",
          "synthese": "Vous déposez un ou plusieurs documents. Vous masquez ce qui est personnel. Puis un assistant en ligne les lit : vous copiez un message, et vous collez sa réponse dans la page."
        },
        {
          "t": 28.9,
          "cle": "Rien n’est inventé",
          "ligne": "Rien n’est inventé. « C’est exact », « En partie exact » ou « Je retire » : vous décidez.",
          "synthese": "Vous relisez ensuite chaque ligne. Rien n’est inventé : sans phrase de vos documents, pas de ligne. C’est exact, en partie exact, ou je retire : c’est vous qui décidez."
        },
        {
          "t": 38.9,
          "cle": "Pour le CV et à l’oral",
          "ligne": "Chaque ligne se dit pour le CV, et à l’oral.",
          "synthese": "Chaque ligne se dit pour votre CV, et à l’oral, avec d’autres façons de la dire."
        },
        {
          "t": 45.1,
          "cle": "Le document final",
          "ligne": "Le document « Mes compétences » : PDF, Word ou copie. Il nourrit le CV et prépare l’entretien.",
          "synthese": "Vous repartez avec votre document Mes compétences : à télécharger en PDF ou en Word, ou à copier. Il nourrit votre CV, et prépare vos entretiens."
        },
        {
          "t": 54.8,
          "cle": "Documents ou récit",
          "ligne": "Ici, on part de documents. « À partir de mon récit » part de ce que vous racontez.",
          "synthese": "Ici, on part de documents que vous avez déjà. Si vous préférez raconter, À partir de mon récit, dans Créer un nouveau CV, part de ce que vous dites."
        }
      ]
    },
    "creer": {
      "essentiel": "Créer un CV à partir d’une page blanche, par l’un de trois chemins : avec l’assistant, à partir de votre récit, ou à la main.",
      "duree": 101.6,
      "points": [
        {
          "t": 0.4,
          "cle": "Pour qui",
          "ligne": "Une page blanche, trois chemins : vous choisissez le vôtre.",
          "synthese": "Créer un nouveau CV : vous n’avez pas encore de CV, ou vous voulez repartir d’une page blanche. Il y a trois chemins, et vous choisissez celui qui vous convient."
        },
        {
          "t": 10.1,
          "cle": "Deux repères",
          "ligne": "Temps : un peu plus long. Autonomie : des choix à faire. Chaque chemin a les siens.",
          "synthese": "Sous le titre, deux repères vous préviennent. Le temps à prévoir : un peu plus long. Et l’autonomie demandée : des choix à faire. Chaque chemin a ensuite ses propres repères."
        },
        {
          "t": 19.8,
          "cle": "Chemin 1 : l’assistant",
          "ligne": "Chemin 1 : avec l’assistant en ligne. Rapide, des choix à faire.",
          "synthese": "Premier chemin : avec l’assistant en ligne. Vous remplissez vos informations, puis l’assistant vous aide à les formuler : une phrase d’accroche, des missions bien dites. Temps : rapide. Autonomie : des choix à faire."
        },
        {
          "t": 32,
          "cle": "Chemin 2 : mon récit",
          "ligne": "Chemin 2 : à partir de mon récit. Rapide, des choix à faire.",
          "synthese": "Deuxième chemin : à partir de votre récit. Vous racontez ce que vous avez vécu, avec vos mots, et l’assistant en tire vos expériences et vos compétences. Il n’invente rien. Temps : rapide. Autonomie : des choix à faire."
        },
        {
          "t": 45.4,
          "cle": "Chemin 3 : à la main",
          "ligne": "Chemin 3 : à la main, sans assistant. À votre rythme, vous menez.",
          "synthese": "Troisième chemin : à la main, sans assistant. Vous écrivez tout vous-même, étape par étape, et rien n’est envoyé nulle part. C’est le chemin le plus long. Temps : à votre rythme. Autonomie : vous menez."
        },
        {
          "t": 57.2,
          "cle": "Les modèles de CV",
          "ligne": "Voir les modèles avant de commencer : jusqu’à cinq gardés.",
          "synthese": "Plus bas, vous pouvez regarder les modèles de mise en page avant de remplir quoi que ce soit, et en garder jusqu’à cinq. Vous les retrouverez avec votre texte, au moment de choisir la mise en page."
        },
        {
          "t": 68.7,
          "cle": "À quoi ça sert",
          "ligne": "La fiche « À quoi ça sert » : un CV complet, en PDF ou en Word.",
          "synthese": "Plus bas, des fiches se déplient quand vous cliquez sur « Lire ». La fiche « À quoi ça sert » dit : construire un CV complet à partir d’une page blanche, avec vos expériences, vos compétences et votre projet. À la fin, vous obtenez un CV prêt à enregistrer en PDF ou en Word."
        },
        {
          "t": 84.6,
          "cle": "Ce que la partie ne fait pas",
          "ligne": "Pas de CV existant ici : voir « Reprendre mon CV ». Une vidéo par chemin.",
          "synthese": "Cette partie ne part pas d’un CV que vous avez déjà : pour cela, il y a Reprendre mon CV. Elle ne rédige pas votre lettre à votre place. Rien n’est envoyé sans votre accord, et vous pouvez toujours recommencer autrement. Chaque chemin a sa propre vidéo, sur sa page."
        }
      ]
    },
    "creer-assistant": {
      "essentiel": "Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler : une phrase d’accroche, des missions bien dites.",
      "etapes": true,
      "duree": 140.2,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Avec l’assistant en ligne : vous remplissez, il aide à formuler.",
          "synthese": "Créer mon CV avec l’assistant en ligne. Vous remplissez vos informations, puis un assistant en ligne vous aide à les formuler : une phrase d’accroche, des missions bien dites."
        },
        {
          "t": 10.6,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : des choix à faire. Vous validez chaque étape.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire. L’application ne remplit rien toute seule : vous validez chaque étape."
        },
        {
          "t": 21.1,
          "cle": "Ce qui va se passer",
          "ligne": "Objectif, parcours, projet, aide à formuler, mise en forme, export PDF ou Word.",
          "synthese": "Ce qui va se passer : vous indiquez votre objectif, vous racontez votre parcours et vous précisez votre projet. L’assistant vous aide ensuite à formuler tout cela, puis vous choisissez la mise en forme et vous exportez votre CV, en PDF ou en Word."
        },
        {
          "t": 36.6,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Pas de CV existant ici : voir « Reprendre mon CV ». Pas de lettre rédigée à votre place.",
          "synthese": "Ce chemin ne part pas d’un CV que vous avez déjà : pour cela, il y a Reprendre mon CV. Il ne rédige pas non plus votre lettre à votre place. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 51.1,
          "cle": "Avant de commencer",
          "ligne": "Une question : vous choisissez les missions et compétences, ou l’assistant les propose. Choix définitif pour ce CV.",
          "synthese": "Avant de commencer, une seule question : qui choisit les missions et les compétences de vos expériences ? Vous les choisissez vous-même, ou l’assistant vous les propose. Il n’y a pas de mauvais choix. Une fois confirmé, il ne change plus pour ce CV."
        },
        {
          "t": 68,
          "cle": "Votre objectif",
          "ligne": "D’abord votre objectif, puis le métier visé.",
          "synthese": "Vous commencez par votre objectif : répondre à une offre, une candidature spontanée, un changement de métier, un stage, une alternance ou une formation. Puis vous indiquez le métier que vous visez."
        },
        {
          "t": 79.8,
          "cle": "Vos informations",
          "ligne": "Le poste, le métier, ce que vous avez vraiment fait. Rien n’est ajouté avant « Je valide ».",
          "synthese": "Dans Vos informations, pour chaque expérience, vous tapez le poste, vous choisissez le métier, puis vous cochez les missions et les compétences que vous avez vraiment. Rien n’est ajouté avant Je valide. Votre nom et vos coordonnées ne sont jamais transmis à l’assistant."
        },
        {
          "t": 120.1,
          "cle": "Les étapes suivantes",
          "ligne": "Parcours, profil, Assistant, documents. Vous relisez et vous modifiez. Rien n’est envoyé sans votre accord.",
          "synthese": "Viennent ensuite trois questions courtes sur votre parcours, puis votre profil. À l’étape Assistant, l’application prépare un message à copier chez l’assistant en ligne, dans un nouvel onglet, et vous rapportez sa réponse ici. Vous relisez tout, vous gardez ce qui vous va, et vous modifiez ce que vous voulez. Rien n’est envoyé sans votre accord."
        }
      ]
    },
    "creer-main": {
      "essentiel": "Vous écrivez tout vous-même, étape par étape, sans assistant : rien n’est envoyé nulle part.",
      "etapes": true,
      "duree": 114.8,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "À la main, sans assistant : vous écrivez vous-même. Rien n’est envoyé.",
          "synthese": "Créer mon CV à la main, sans assistant. Vous écrivez vous-même vos informations, étape par étape. Rien n’est envoyé nulle part."
        },
        {
          "t": 8.8,
          "cle": "Deux repères",
          "ligne": "Temps : à votre rythme. Autonomie : vous menez. Le chemin le plus long.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, vous menez. C’est le chemin le plus long, mais c’est vous qui choisissez chaque mot."
        },
        {
          "t": 18.6,
          "cle": "Ce qui va se passer",
          "ligne": "Objectif, parcours, projet, tout à la main, mise en forme, export PDF ou Word.",
          "synthese": "Ce qui va se passer : vous indiquez votre objectif, vous racontez votre parcours et vous précisez votre projet. Vous écrivez tout à la main, puis vous choisissez la mise en forme et vous exportez votre CV, en PDF ou en Word."
        },
        {
          "t": 32.8,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Pas de phrase toute faite, pas de lettre rédigée à votre place.",
          "synthese": "Ce chemin ne propose pas de phrase d’accroche toute faite : vous l’écrivez, ou vous vous en passez. Il ne rédige pas non plus votre lettre à votre place. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 47,
          "cle": "Votre objectif",
          "ligne": "D’abord votre objectif, puis le métier visé.",
          "synthese": "Vous commencez par votre objectif : répondre à une offre, une candidature spontanée, un changement de métier, un stage, une alternance ou une formation. Puis vous indiquez le métier que vous visez."
        },
        {
          "t": 58.8,
          "cle": "Vos informations",
          "ligne": "Le poste, le métier, ce que vous avez vraiment fait. Rien n’est ajouté avant « Je valide ».",
          "synthese": "Dans Vos informations, pour chaque expérience, vous tapez le poste, vous choisissez le métier, puis vous cochez les missions et les compétences que vous avez vraiment. Rien n’est ajouté avant Je valide."
        },
        {
          "t": 98.6,
          "cle": "Les étapes suivantes",
          "ligne": "Parcours, profil, documents. Personne ne reformule : le CV reste le vôtre.",
          "synthese": "Viennent ensuite trois questions courtes sur votre parcours, puis votre profil : ce que demande le métier que vous visez. Personne ne reformule à votre place : le CV reste le vôtre. À la fin, vous choisissez un modèle et vous enregistrez votre CV."
        }
      ]
    },
    "creer-recit": {
      "essentiel": "Vous racontez ce que vous avez vécu et fait, avec vos mots, et un assistant en ligne en tire vos expériences et vos compétences.",
      "etapes": true,
      "duree": 101.1,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "À partir de mon récit : vous racontez, un CV en sort.",
          "synthese": "À partir de mon récit. Vous partez de ce que vous avez vécu et fait, pour en tirer un CV, même si vous n’en avez jamais eu."
        },
        {
          "t": 8,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : des choix à faire. Vous retenez ou vous écartez.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire. Vous gardez la main : c’est vous qui retenez, ou qui écartez, ce que l’assistant propose."
        },
        {
          "t": 19.3,
          "cle": "Pas de parcours classique",
          "ligne": "Pas de parcours classique requis. Au clavier ou à la voix, sans forme imposée.",
          "synthese": "Vous n’avez pas besoin d’un parcours classique pour commencer : un métier, l’aide à des proches, du bénévolat, une passion suivie longtemps, tout cela contient des compétences. Vous racontez au clavier ou à la voix, sans forme imposée."
        },
        {
          "t": 32.7,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Ni test, ni note, ni métier imposé. Une compétence vient toujours de votre récit.",
          "synthese": "Ce n’est pas un test de personnalité ni un bilan de compétences officiel. Il ne vous met aucune note, il ne décide pas du métier à viser, et il n’invente rien : une compétence n’apparaît que si elle vient de votre récit. Voyons maintenant le chemin lui-même, avec le bouton Raconter mon parcours."
        },
        {
          "t": 52.9,
          "cle": "Avant de commencer",
          "ligne": "Une question : vous choisissez les missions et compétences, ou l’assistant les propose.",
          "synthese": "Avant votre récit, une seule question : qui choisit les missions et les compétences de vos expériences ? Vous les choisissez vous-même, ou l’assistant vous les propose. Une fois confirmé, ce choix ne change plus pour ce CV."
        },
        {
          "t": 68.5,
          "cle": "Votre récit",
          "ligne": "Vos mots, au clavier ou à la voix. Ce que vous visez : à compléter.",
          "synthese": "Vous écrivez avec vos mots, au clavier ou à la voix. Aucune forme imposée. Vous pouvez dire ce que vous visez, mais ce n’est pas obligatoire."
        },
        {
          "t": 78.5,
          "cle": "L’assistant et la suite",
          "ligne": "L’assistant reçoit votre texte, sans votre nom. Vous choisissez les formulations. Il n’invente rien.",
          "synthese": "Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application lui transmet votre texte à votre place, sans votre nom ni vos coordonnées. Vous rapportez sa réponse ici. Il en tire des expériences et des compétences ; pour chacune, vous choisissez la formulation qui vous ressemble. Vous vérifiez les expériences retrouvées, vous pouvez en retirer ou en ajouter. Il n’invente rien."
        }
      ]
    },
    "employeurs": {
      "essentiel": "Des adresses d’employeurs de votre département, rangées par secteur, pour candidater même quand il n’y a pas d’annonce.",
      "duree": 68.8,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Employeurs près de chez moi : des adresses, même sans annonce.",
          "synthese": "Employeurs près de chez moi vous donne des adresses d’employeurs de votre département, pour candidater même quand il n’y a pas d’annonce."
        },
        {
          "t": 8,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 13.9,
          "cle": "Département et secteur",
          "ligne": "Votre département, puis un secteur ou un métier. Trois autres entrées : offres publiées, intérim, insertion.",
          "synthese": "Beaucoup d’emplois ne sont jamais annoncés. Vous choisissez votre département, puis un des vingt et un secteurs, ou vous tapez un métier. Trois entrées sont aussi proposées : les employeurs qui publient leurs offres, les agences d’intérim, et l’insertion par l’activité économique."
        },
        {
          "t": 30.5,
          "cle": "La liste et une fiche",
          "ligne": "Des communes, ou toute la liste. Chaque fiche : les coordonnées, le site et les offres s’il y en a.",
          "synthese": "Vous choisissez une ou plusieurs communes, ou toute la liste. Chaque fiche donne les coordonnées, et, quand l’employeur en a, son site et la page de ses offres."
        },
        {
          "t": 49.1,
          "cle": "Ce que ce n’est pas",
          "ligne": "Pas une liste d’offres, ni une recommandation. Une erreur peut se signaler.",
          "synthese": "Ce n’est pas une liste d’offres, ni une recommandation : les listes ne sont pas complètes, et une erreur peut être signalée. Les offres publiées se trouvent sur les pages des employeurs eux-mêmes."
        },
        {
          "t": 60.1,
          "cle": "Pour la suite",
          "ligne": "CV et lettre : « Me préparer à candidater ». Autres besoins : « Qui fait quoi ».",
          "synthese": "Votre CV et votre lettre se préparent dans Me préparer à candidater. Pour le logement ou les déplacements, c’est Qui fait quoi."
        }
      ]
    },
    "entretien": {
      "essentiel": "Un entraînement à l’entretien avec un assistant en ligne, à partir de votre CV et du poste visé : sans note, sans texte à réciter, et une préparation qui revient dans la page.",
      "duree": 95.8,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "M’entraîner à l’entretien : des questions à partir de votre CV et du poste visé.",
          "synthese": "M’entraîner à l’entretien vous prépare au dialogue. Un assistant en ligne vous pose des questions à partir de votre CV et du poste visé, puis il s’ajuste à vos réponses."
        },
        {
          "t": 11,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 17.5,
          "cle": "Votre CV et le poste",
          "ligne": "Pas de texte à réciter, pas de note. Votre CV masqué, le poste visé.",
          "synthese": "Ce n’est pas un texte à réciter, ni une simulation notée : personne ne vous juge. Vous déposez votre CV, vous masquez vos coordonnées, vous indiquez le poste visé."
        },
        {
          "t": 44.5,
          "cle": "Répondre à l’assistant",
          "ligne": "Vous répondez, au clavier ou à voix haute, puis vous collez ici la préparation.",
          "synthese": "Vous répondez aux questions, au clavier ou à voix haute avec un assistant qui le permet. Puis vous collez ici la préparation."
        },
        {
          "t": 66.4,
          "cle": "Votre préparation",
          "ligne": "Votre présentation, les points à préparer, les questions probables, celles à poser.",
          "synthese": "Vous obtenez votre présentation, les points à préparer, les questions probables, et celles à poser au recruteur. Vous pouvez la modifier, puis choisir la présentation, le papier et la couleur de votre fiche."
        },
        {
          "t": 85.5,
          "cle": "Ensuite",
          "ligne": "La lettre : « Ma lettre de motivation ». Et « Cohérence de mon dossier » pour vérifier vos documents.",
          "synthese": "La partie Ma lettre de motivation vous aide pour la lettre. Et pour vérifier que ce que vous direz va avec vos documents, il y a Cohérence de mon dossier."
        }
      ]
    },
    "grand-apercu": {
      "essentiel": "Le CV en grand : vous le retouchez directement dessus, avec les outils à gauche, un outil à la fois.",
      "duree": 94.5,
      "points": [
        {
          "t": 0.4,
          "cle": "Le CV en grand",
          "ligne": "Outils à gauche, CV à droite. Un bouton pour revenir aux réglages.",
          "synthese": "Voici le CV en grand : les outils sont à gauche, votre CV est à droite. Vous agissez directement dessus. Le bouton en haut à gauche vous ramène aux réglages, et le bouton Aide explique chaque outil."
        },
        {
          "t": 12.7,
          "cle": "Modifier le texte",
          "ligne": "« Modifier le texte » : cliquez dans le CV et écrivez.",
          "synthese": "Avec « Modifier le texte », cliquez dans le CV et écrivez : un mot à corriger, une date, une phrase."
        },
        {
          "t": 19.6,
          "cle": "Régler l’en-tête",
          "ligne": "« Régler l’en-tête » : glissez un bloc, tirez ses poignées.",
          "synthese": "Avec « Régler l’en-tête », glissez un bloc, le nom, le métier ou l’accroche, pour le déplacer. Tirez sa poignée grise pour l’agrandir. Un clic sur un bloc ouvre ses réglages."
        },
        {
          "t": 32.3,
          "cle": "Modifier les couleurs",
          "ligne": "« Modifier les couleurs » : cliquez sur une zone colorée.",
          "synthese": "« Modifier les couleurs » entoure toutes les zones colorées. Cliquez sur celle dont vous voulez changer la couleur."
        },
        {
          "t": 39.5,
          "cle": "Déplacer expériences et formations",
          "ligne": "« Déplacer » : prenez par la poignée, une ligne bleue montre où ça ira.",
          "synthese": "Avec « Déplacer », prenez une expérience, une formation ou une mission par sa poignée, et déposez-la à sa nouvelle place : une ligne bleue montre où elle ira."
        },
        {
          "t": 48.8,
          "cle": "Régler le corps du CV",
          "ligne": "« Régler le corps du CV » : un clic sur un titre ouvre ses réglages.",
          "synthese": "« Régler le corps du CV » : cliquez sur le titre d’une rubrique pour régler sa taille, son interligne et son espace. Une rubrique entière se déplace aussi par sa poignée. Vous pouvez annuler le dernier réglage, ou revenir à la disposition automatique."
        },
        {
          "t": 64,
          "cle": "Espacer les rubriques",
          "ligne": "« Espacer les rubriques » : l’espace au choix. Un bouton les remet.",
          "synthese": "« Espacer les rubriques » aère le CV : vous réglez l’espace entre les rubriques, dans les deux colonnes, ou dans celle de gauche, ou de droite. Un bouton remet les espaces."
        },
        {
          "t": 74.1,
          "cle": "Retirer",
          "ligne": "Retirer : croix rouge. Annuler le dernier retrait, ou tout remettre.",
          "synthese": "Pour alléger, retirez une compétence, une mission, ou une rubrique entière, avec sa croix rouge. Vous pouvez annuler le dernier retrait, ou tout remettre."
        }
      ]
    },
    "grand-apercu-tel": {
      "essentiel": "Le CV en grand : vous le retouchez directement dessus, avec les outils en haut, un outil à la fois.",
      "duree": 106.9,
      "points": [
        {
          "t": 0.4,
          "cle": "Le CV en grand",
          "ligne": "Outils en haut, CV dessous. « Revenir aux réglages » ramène en arrière.",
          "synthese": "Voici le CV en grand : les outils sont en haut, votre CV est juste dessous. Vous agissez directement dessus. Le bouton « Revenir aux réglages » vous ramène en arrière, « Agrandir le CV » le montre plus gros, et le bouton Aide explique chaque outil."
        },
        {
          "t": 15.2,
          "cle": "Modifier le texte",
          "ligne": "« Modifier le texte » : touchez dans le CV et écrivez.",
          "synthese": "Avec « Modifier le texte », touchez dans le CV et écrivez : un mot à corriger, une date, une phrase."
        },
        {
          "t": 21.6,
          "cle": "Régler l’en-tête",
          "ligne": "« Régler l’en-tête » : glissez un bloc, tirez ses poignées.",
          "synthese": "Avec « Régler l’en-tête », glissez un bloc, le nom, le métier ou l’accroche, pour le déplacer. Tirez sa poignée grise pour l’agrandir. Un toucher sur un bloc ouvre ses réglages."
        },
        {
          "t": 33.6,
          "cle": "Modifier les couleurs",
          "ligne": "« Modifier les couleurs » : touchez une zone colorée.",
          "synthese": "« Modifier les couleurs » entoure toutes les zones colorées. Touchez celle dont vous voulez changer la couleur."
        },
        {
          "t": 40.4,
          "cle": "Déplacer expériences et formations",
          "ligne": "« Déplacer » : « Agrandir le CV », puis la poignée. Une ligne bleue montre où ça ira.",
          "synthese": "Avec « Déplacer », touchez d’abord « Agrandir le CV » pour attraper facilement les poignées. Prenez une expérience, une formation ou une mission par sa poignée, et déposez-la à sa nouvelle place : une ligne bleue montre où elle ira."
        },
        {
          "t": 53.7,
          "cle": "Régler le corps du CV",
          "ligne": "« Régler le corps du CV » : un toucher sur un titre ouvre ses réglages.",
          "synthese": "« Régler le corps du CV » : touchez le titre d’une rubrique pour régler sa taille, son interligne et son espace. Une rubrique entière se déplace aussi par sa poignée. Vous pouvez annuler le dernier réglage, ou revenir à la disposition automatique."
        },
        {
          "t": 69.9,
          "cle": "Espacer les rubriques",
          "ligne": "« Espacer les rubriques » : l’espace au choix. Un bouton les remet.",
          "synthese": "« Espacer les rubriques » aère le CV : vous réglez l’espace entre les rubriques, dans les deux colonnes, ou dans celle de gauche, ou de droite. Un bouton remet les espaces."
        },
        {
          "t": 80,
          "cle": "Retirer",
          "ligne": "Retirer : croix rouge. Annuler le dernier retrait, ou tout remettre.",
          "synthese": "Pour alléger, touchez d’abord « Agrandir le CV », puis retirez une compétence, une mission, ou une rubrique entière, avec sa croix rouge. Vous pouvez annuler le dernier retrait, ou tout remettre."
        }
      ]
    },
    "introduction": {
      "essentiel": "Une application pour avancer dans votre recherche d’emploi à votre rythme : vous choisissez ce qui vous est utile, deux repères vous aident à choisir, et vous gardez toujours la main.",
      "duree": 286.2,
      "points": [
        {
          "t": 0.3,
          "cle": "Bienvenue",
          "ligne": "APP : Accompagnement de Parcours Professionnel. À votre rythme.",
          "synthese": "Bienvenue. Cette application s’appelle APP : Accompagnement de Parcours Professionnel. Elle vous aide à avancer dans votre recherche d’emploi, à votre rythme. Cette vidéo vous la fait découvrir. Vous pouvez l’arrêter et la reprendre quand vous voulez."
        },
        {
          "t": 15,
          "cle": "Sans jugement",
          "ligne": "Personne ne vous juge. Aucun compte, rien à installer, rien d’obligatoire.",
          "synthese": "Chercher un emploi n’est pas facile. Ici, personne ne vous juge : l’application ne vous note pas et ne dit rien de vous. Vous n’avez aucun compte à créer, rien à installer. Vous choisissez ce qui vous est utile, et rien n’est obligatoire."
        },
        {
          "t": 28.8,
          "cle": "L’accueil",
          "ligne": "L’accueil : six cartes. Vous choisissez par laquelle commencer.",
          "synthese": "Voici l’accueil. Six grandes cartes : Mes documents, Me préparer à candidater, la Boîte à outils, les Outils d’analyse, Se tenir informé, et Vous hésitez encore. Vous choisissez celle par laquelle commencer. Les autres restent là, pour plus tard."
        },
        {
          "t": 46.9,
          "cle": "La recherche",
          "ligne": "La barre de recherche : l’application, les métiers, les mots du Lexique.",
          "synthese": "En haut de l’accueil, une barre de recherche. Tapez quelques lettres, par exemple « lettre » : la liste apparaît pendant que vous écrivez, avec les parties de l’application, les métiers, et les mots du Lexique."
        },
        {
          "t": 60.1,
          "cle": "Les boutons du haut",
          "ligne": "Les boutons du haut. S’ils sont rangés, touchez la petite flèche.",
          "synthese": "En haut de l’écran, quelques boutons ronds. Mes réglages, pour agrandir le texte et régler le son des films. L’aide, qui vous guide sur la page. La disquette, pour enregistrer votre travail. Les nouveautés. Et à droite, le bouton Introduction, qui vous ramène à cette présentation. Après un moment, ils se rangent derrière les petites flèches, au bord de l’écran : touchez une flèche pour les revoir."
        },
        {
          "t": 89.3,
          "cle": "Deux repères",
          "ligne": "Deux repères : le temps à prévoir et l’autonomie demandée. Jamais une note.",
          "synthese": "Sous le titre de chaque partie et de chaque chemin, deux repères vous aident à choisir. Le temps à prévoir : rapide, un peu plus long, ou à votre rythme, sans aucune minute annoncée. Et l’autonomie demandée : pas à pas, des choix à faire, ou vous menez. Ce n’est jamais une note : c’est ce que le chemin vous demande."
        },
        {
          "t": 106.3,
          "cle": "La légende des repères",
          "ligne": "Un clic sur un repère : l’explication de chaque niveau, en bas de la page.",
          "synthese": "Un clic sur un repère descend directement à son explication, en bas de la page : ce que veut dire chaque niveau. Vous pouvez ainsi choisir sans mauvaise surprise."
        },
        {
          "t": 118.7,
          "cle": "Votre CV, masqué",
          "ligne": "Un exemple avec Camille : elle dépose son CV et masque ce qui est personnel.",
          "synthese": "Prenons un exemple, avec Camille, un personnage inventé. Elle écrit sa lettre de motivation. Elle dépose son CV, puis elle masque ce qui est personnel : son nom, son adresse, son téléphone. Rien de cela n’est envoyé à l’assistant."
        },
        {
          "t": 133.8,
          "cle": "La demande toute prête",
          "ligne": "L’application prépare et copie la demande. Camille la colle chez l’assistant.",
          "synthese": "Elle dit à qui elle écrit. L’application prépare une demande toute prête, et la copie. Elle choisit l’assistant en ligne qu’elle préfère, puis elle colle la demande dans sa conversation. L’application n’envoie rien : c’est elle qui garde la main."
        },
        {
          "t": 165.3,
          "cle": "Coller la réponse",
          "ligne": "Camille revient, colle la réponse. L’application la vérifie.",
          "synthese": "Quand l’assistant a répondu, Camille copie toute sa réponse et revient dans l’application. Elle clique sur « Je suis de retour », puis sur « Coller la réponse ». L’application vérifie que tout est lisible, et la lettre apparaît."
        },
        {
          "t": 177.9,
          "cle": "Relire, modifier",
          "ligne": "La lettre est mise en page. Elle relit, modifie, télécharge.",
          "synthese": "La lettre est mise en page, et elle est à Camille : elle relit, elle modifie ce qu’elle veut, elle choisit le format, puis elle la télécharge. L’assistant propose, elle décide."
        },
        {
          "t": 193.7,
          "cle": "Vos informations",
          "ligne": "Rien n’est gardé. La disquette enregistre votre travail dans un fichier, chez vous.",
          "synthese": "Vos documents restent sur votre appareil, tant que la page est ouverte. Quand vous fermez la page, tout disparaît. Pour retrouver votre travail, la disquette l’enregistre dans un fichier, chez vous. Vous choisissez où."
        },
        {
          "t": 208,
          "cle": "Les autres outils",
          "ligne": "La Boîte à outils : Repères, Carnet, Lexique, compétences, et plus.",
          "synthese": "L’application propose aussi d’autres outils. Dans la Boîte à outils : vos Repères, un Carnet, le Lexique, la découverte de vos compétences, et deux outils pour dire ce qui compte pour vous et apprendre à bien demander à un assistant. Vous les ouvrez quand vous en avez besoin."
        },
        {
          "t": 228.6,
          "cle": "Vérifier, hésiter, s’informer",
          "ligne": "Analyser, comparer, explorer, s’informer près de chez vous.",
          "synthese": "Les Outils d’analyse regardent votre candidature avant que vous postuliez. Si vous hésitez sur la direction, vous pouvez comparer vos pistes et explorer des métiers. Et Se tenir informé vous donne des repères sur les règles, les chiffres et les adresses utiles près de chez vous."
        },
        {
          "t": 268.3,
          "cle": "À votre rythme",
          "ligne": "Aucun outil n’est obligatoire. Vous avancez à votre rythme.",
          "synthese": "Aucun outil n’est obligatoire. S’il y en a trop pour vous, laissez de côté ceux qui ne vous servent pas. Vous avancez à votre rythme, et vous revenez quand vous voulez. Pour revoir cette présentation, le bouton Introduction est en haut, à droite. S’il est rangé, touchez la petite flèche."
        }
      ]
    },
    "lettre": {
      "essentiel": "Une lettre de motivation écrite avec un assistant en ligne : vous n’écrivez pas seul, l’assistant propose et vous gardez la main sur chaque phrase.",
      "duree": 95.8,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Ma lettre de motivation : pas de page blanche, vous gardez la main sur chaque phrase.",
          "synthese": "Ma lettre de motivation vous évite la page blanche. Vous n’écrivez pas seul : l’assistant propose, et vous gardez la main sur chaque phrase."
        },
        {
          "t": 9.1,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 15.6,
          "cle": "Votre CV et le poste",
          "ligne": "Votre CV masqué, le poste visé. Rien n’est écrit sans votre accord.",
          "synthese": "Rien n’est écrit sans que vous le validiez. Vous déposez votre CV, vous masquez vos coordonnées, puis vous dites quel poste vous visez."
        },
        {
          "t": 40.1,
          "cle": "L’échange avec l’assistant",
          "ligne": "Vous échangez avec l’assistant, puis vous collez ici la lettre écrite ensemble.",
          "synthese": "Un assistant en ligne échange avec vous, au clavier ou à la voix. Vous reprenez, modifiez, coupez, autant de fois qu’il le faut. Puis vous collez ici la lettre écrite ensemble."
        },
        {
          "t": 62.3,
          "cle": "La lettre mise en page",
          "ligne": "Feuille A4 ou message court, présentation au choix. « Faire relire ma lettre » : trois questions, une nouvelle version.",
          "synthese": "Votre lettre apparaît mise en page, modifiable. Vous choisissez la feuille A4 ou un message court, et la présentation qui vous plaît, puis vous validez. Avec « Faire relire ma lettre », ChatGPT vous pose trois questions et propose une nouvelle version. La vôtre est gardée."
        },
        {
          "t": 89.3,
          "cle": "Ensuite",
          "ligne": "Ensuite, « Cohérence de mon dossier » vérifie que la lettre va avec votre CV.",
          "synthese": "Pour vérifier que cette lettre va bien avec votre CV, il y a Cohérence de mon dossier."
        }
      ]
    },
    "lexique": {
      "essentiel": "Un Lexique pour comprendre les mots du monde du travail : contrats, sigles, dispositifs, questions d’entretien. On cherche un mot, ou on parcourt par thème.",
      "duree": 62.5,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Le Lexique explique les mots du monde du travail : contrats, sigles, dispositifs.",
          "synthese": "Le Lexique explique les mots du monde du travail : contrats, sigles, dispositifs, questions d’entretien. Des mots qu’on est censé connaître, sans qu’on nous les ait jamais expliqués."
        },
        {
          "t": 10.9,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 16.8,
          "cle": "Chercher un mot",
          "ligne": "Tapez un mot, un sigle ou une question : les fiches s’affichent.",
          "synthese": "Tapez un mot, un sigle ou une question. Les fiches qui correspondent s’affichent tout de suite."
        },
        {
          "t": 25.7,
          "cle": "Une fiche",
          "ligne": "Une fiche : une définition claire, et les chiffres à jour.",
          "synthese": "Chaque fiche donne une définition courte et claire, et les chiffres à jour quand il y en a."
        },
        {
          "t": 34.1,
          "cle": "Fiches voisines",
          "ligne": "« À ne pas confondre avec » et « Voir aussi » renvoient vers les fiches voisines.",
          "synthese": "Plus bas, À ne pas confondre avec, et Voir aussi, renvoient vers les fiches voisines."
        },
        {
          "t": 39,
          "cle": "Favoris et Repère",
          "ligne": "« Ajouter aux favoris » et « Garder comme Repère » (dans Mes Repères).",
          "synthese": "Ajouter aux favoris garde la fiche dans Mes favoris. Garder comme Repère la met de côté dans Mes Repères."
        },
        {
          "t": 45.5,
          "cle": "Parcourir",
          "ligne": "Par thème, par domaine, ou de A à Z avec le Mode Livre.",
          "synthese": "Sans mot précis, parcourez les fiches par thème, par domaine, ou de A à Z avec le Mode Livre."
        },
        {
          "t": 53.4,
          "cle": "Partout dans l’application",
          "ligne": "Partout : « Mots de cette page » et la barre de recherche de l’accueil.",
          "synthese": "Le Lexique est aussi partout : le bouton Mots de cette page, et la barre de recherche de l’accueil, ouvrent directement la bonne fiche."
        }
      ]
    },
    "metiers": {
      "essentiel": "Une partie pour découvrir des métiers, ou mieux comprendre ceux que vous connaissez mal : quatre chemins au choix, et une synthèse pour tout rassembler.",
      "duree": 67.8,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Explorer les métiers : découvrir des métiers, ou mieux comprendre ceux que vous connaissez.",
          "synthese": "Explorer les métiers vous aide à découvrir des métiers, ou à mieux comprendre ceux que vous connaissez mal. Rien n’est obligatoire, et aucune réponse n’est mauvaise."
        },
        {
          "t": 9.9,
          "cle": "Deux repères",
          "ligne": "La partie : à votre rythme, des choix à faire. Chaque chemin a ses repères.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Chaque chemin a ensuite ses propres repères, que vous verrez sur sa carte."
        },
        {
          "t": 20.8,
          "cle": "Les quatre chemins",
          "ligne": "Quatre chemins : un métier, vos envies, un questionnaire, les emplois en demande.",
          "synthese": "Il y a quatre chemins. Chercher un métier, rapide, avec des choix à faire. Partir de vos envies, un peu plus long. Répondre à un questionnaire, à votre rythme, pas à pas : il y a trois cents questions. Et les emplois en demande, ce que les employeurs de votre département veulent embaucher, rapide et pas à pas."
        },
        {
          "t": 38.2,
          "cle": "Un chemin, puis un autre",
          "ligne": "Essayez-en un, puis un autre. Chaque chemin a sa présentation et sa vidéo.",
          "synthese": "Vous pouvez en essayer un, puis un autre. Chaque chemin a sa propre présentation, avec une vidéo, sur sa carte."
        },
        {
          "t": 45.8,
          "cle": "Ma synthèse",
          "ligne": "Ma synthèse : vos résultats, votre parcours, des pistes de réflexion. Jamais une note.",
          "synthese": "Quand vous avez fait un passage, Ma synthèse rassemble vos résultats sur une seule page. Vous y ajoutez les métiers que vous avez exercés. Vous pouvez demander à l’assistant en ligne de proposer des pistes de réflexion, jamais une note."
        },
        {
          "t": 59.7,
          "cle": "La disquette",
          "ligne": "Rien n’est conservé sans votre accord : la disquette garde votre synthèse.",
          "synthese": "Rien n’est conservé sans votre accord. Pour garder votre synthèse, vous utilisez la disquette de l’application."
        }
      ]
    },
    "nouveautes": {
      "essentiel": "Quatre parties, chacune avec son film ; rien ne disparaît d’ici, et vous pouvez signaler tout ce qui ne va pas.",
      "duree": 84.8,
      "points": [
        {
          "t": 0.4,
          "cle": "Où ouvrir les nouveautés",
          "ligne": "Le porte-voix ouvre les nouveautés. Sa pastille compte celles que vous n’avez pas encore regardées.",
          "synthese": "Le porte-voix, en haut à gauche, ouvre les nouveautés. Sa pastille indique combien de nouveautés vous n’avez pas encore regardées, toutes les parties réunies."
        },
        {
          "t": 9.4,
          "cle": "Les quatre parties",
          "ligne": "Quatre parties, chacune avec son film, sous la ligne Nouveautés.",
          "synthese": "La page a quatre parties : les nouveautés de l’application, les droits et les règles, les chiffres, et les problèmes corrigés. Chacune a son propre film, juste sous la ligne Nouveautés."
        },
        {
          "t": 19.9,
          "cle": "Les boutons du choix",
          "ligne": "Tout, Nouveau, À venir. Pour les droits aussi : En discussion et Abandonné.",
          "synthese": "Dans une liste, la page demande : que voulez-vous voir ? Tout montre la liste entière. Nouveau réunit ce qui est arrivé depuis moins de 7 jours. Pour les droits et les chiffres, À venir montre ce qui est déjà annoncé. Pour les droits, En discussion montre ce qui n’est pas décidé, et Abandonné ce qui s’est arrêté."
        },
        {
          "t": 44.6,
          "cle": "Le nombre du porte-voix",
          "ligne": "Ouvrir une partie fait baisser le nombre. « Tout remettre à neuf » le redonne.",
          "synthese": "Quand vous ouvrez une partie, le nombre du porte-voix baisse. Le bouton Tout remettre à neuf vous redonne ces nombres, comme à votre première visite."
        },
        {
          "t": 53.3,
          "cle": "Rien ne disparaît",
          "ligne": "Rien ne disparaît : c’est une trace. Les filtres aident à retrouver.",
          "synthese": "Rien ne disparaît d’ici : une fiche créée ou mise à jour reste toujours dans la page. C’est une trace. Les filtres servent à retrouver ce que vous cherchez."
        },
        {
          "t": 63.9,
          "cle": "Vérifié, mais pas parfait",
          "ligne": "Vérifié et testé régulièrement, mais pas parfait : une erreur peut rester.",
          "synthese": "Ces informations sont vérifiées, mises à jour et testées régulièrement. Mais l’application n’est pas parfaite : une erreur ou une incohérence peut rester."
        },
        {
          "t": 72.7,
          "cle": "Signaler",
          "ligne": "Une erreur, une incohérence, un oubli, une idée : « Signaler une erreur ». Votre nom n’est pas demandé.",
          "synthese": "Si vous voyez une erreur, une incohérence, une information qui manque, ou si vous avez une idée, utilisez le bouton Signaler une erreur. Vous n’avez pas besoin de donner votre nom."
        }
      ]
    },
    "nouveautes-appli": {
      "essentiel": "Ici, tout ce qui a été ajouté ou amélioré dans l’application, avec un bouton pour l’essayer pendant 7 jours, puis l’endroit où le retrouver.",
      "duree": 71.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Ce que contient cette partie",
          "ligne": "Ce qui a été ajouté ou amélioré dans l’application.",
          "synthese": "Cette partie montre ce qui a été ajouté ou amélioré dans l’application : une nouvelle partie, une nouvelle fonction, une amélioration importante."
        },
        {
          "t": 9.3,
          "cle": "Les plus récentes en haut",
          "ligne": "En haut, « Nouveau ». Puis mois par mois. « Voir les suivantes » ou « Tout voir ».",
          "synthese": "Les plus récentes sont réunies en haut, sous Nouveau. Les autres sont rangées mois par mois. Quelques fiches s’affichent d’abord : les boutons Voir les suivantes et Tout voir montrent le reste."
        },
        {
          "t": 20,
          "cle": "Ouvrir une fiche",
          "ligne": "Une fiche : date, carte de l’accueil, titre. « Lire » ouvre le texte.",
          "synthese": "Chaque nouveauté est une fiche. Vous voyez la date, la carte de l’accueil où se trouve la fonction, et le titre. Le bouton Lire ouvre le texte."
        },
        {
          "t": 28.8,
          "cle": "Essayer tout de suite",
          "ligne": "Pendant 7 jours : « Essayer ». Ensuite, la fiche dit où retrouver la fonction.",
          "synthese": "Pendant 7 jours, un bouton Essayer vous emmène directement à la fonction, ou ouvre le réglage concerné. Ensuite, la fiche vous dit où la retrouver."
        },
        {
          "t": 46,
          "cle": "Retrouver ce qui manque",
          "ligne": "Filtres : pas encore vu, période, carte.",
          "synthese": "Les filtres vous aident à retrouver : ce que vous n’avez pas encore vu, une période, ou la carte où se trouve la fonction."
        },
        {
          "t": 60.4,
          "cle": "D’où viennent les idées",
          "ligne": "Une partie vient d’idées de personnes qui utilisent l’application. Merci à elles.",
          "synthese": "Une partie de ces ajouts vient d’idées et de remarques de personnes qui utilisent l’application. Elles sont lues, et celles qui aident vraiment sont reprises. Merci à elles."
        }
      ]
    },
    "nouveautes-chiffres": {
      "essentiel": "Un chiffre est une photo à une date : regardez sa source et sa date ; il aide à situer un territoire, il ne dit rien de vous.",
      "duree": 67.1,
      "points": [
        {
          "t": 0.4,
          "cle": "D’où viennent les chiffres",
          "ligne": "D’organismes publics : Insee, France Travail, Banque de France. Chaque fiche nomme sa source.",
          "synthese": "Ces chiffres viennent d’organismes publics : les statistiques de l’Insee, celles de France Travail, la Banque de France. Chaque fiche nomme sa source et donne un bouton pour l’ouvrir."
        },
        {
          "t": 11,
          "cle": "Choisir son territoire",
          "ligne": "Votre département, la région ou la France : un clic change toutes les fiches.",
          "synthese": "Vous pouvez regarder les chiffres de votre département, de la région ou de la France. Un clic sur un territoire change les chiffres de toutes les fiches."
        },
        {
          "t": 19.8,
          "cle": "Les trois boutons",
          "ligne": "« Tout », « Nouveau » ou « À venir » : les prochains chiffres annoncés.",
          "synthese": "Là aussi, choisissez : Tout, Nouveau ou À venir. À venir montre les prochains chiffres déjà annoncés."
        },
        {
          "t": 30.5,
          "cle": "À quoi ils servent",
          "ligne": "Prix, salaires, chômage, emploi. « Lire la fiche en entier » explique comment lire le chiffre.",
          "synthese": "Ils servent à comprendre comment évoluent les prix, les salaires, le chômage et l’emploi, et à mieux situer ce que vous voyez autour de vous. Dans une fiche, le bouton Lire la fiche en entier explique le chiffre : comment le lire et ce qu’il veut dire."
        },
        {
          "t": 45.2,
          "cle": "Ils ne disent rien de vous",
          "ligne": "Un chiffre décrit un territoire. Il ne dit rien de vous.",
          "synthese": "Un chiffre décrit un territoire, jamais une personne. Il ne dit rien de vous."
        },
        {
          "t": 49.9,
          "cle": "Une photo à une date",
          "ligne": "Un chiffre est une photo à une date. Vérifiez la date et la source.",
          "synthese": "Un chiffre est une photo à une date. Vérifiez la date et la source. Nous pouvons nous tromper ou en oublier : si cela vous donne une vision plus juste, allez voir d’autres sites."
        },
        {
          "t": 60.1,
          "cle": "Comparer plus loin",
          "ligne": "Pour comparer : la partie « Comprendre les chiffres ».",
          "synthese": "Pour comparer ou approfondir, la partie Comprendre les chiffres vous attend, en bas de la page."
        }
      ]
    },
    "nouveautes-corriges": {
      "essentiel": "Tous les problèmes trouvés sont publiés en toute transparence, avec ce qui a été corrigé ; merci à celles et ceux qui les signalent.",
      "duree": 41.3,
      "points": [
        {
          "t": 0.4,
          "cle": "Ce que contient cette partie",
          "ligne": "Les problèmes trouvés, puis corrigés.",
          "synthese": "Cette partie montre tous les problèmes trouvés, puis corrigés : un défaut du logiciel, une information qui avait changé, un chiffre mal lu."
        },
        {
          "t": 8.7,
          "cle": "Pourquoi tout est publié",
          "ligne": "Tout est publié, en toute transparence.",
          "synthese": "Tout est publié en toute transparence. Ainsi, vous voyez que chaque signalement est pris en compte et corrigé."
        },
        {
          "t": 15.1,
          "cle": "Voir la suite",
          "ligne": "Les plus récents d’abord. « Voir les suivants » ou « Tout voir ».",
          "synthese": "La liste montre d’abord les plus récents. Les boutons Voir les suivants et Tout voir affichent le reste."
        },
        {
          "t": 22.8,
          "cle": "Lire une fiche",
          "ligne": "Ce qui avait été constaté ou signalé, puis ce qui a été corrigé.",
          "synthese": "Pour chaque problème, vous lisez ce qui avait été constaté ou signalé, puis ce qui a été corrigé. Une mention indique quand c’est une personne qui l’a signalé."
        },
        {
          "t": 32,
          "cle": "Merci, et comment signaler",
          "ligne": "Merci à celles et ceux qui signalent. Votre nom n’est pas demandé.",
          "synthese": "Merci aux personnes qui prennent la peine de nous signaler un problème : chaque signalement est lu. Vous n’avez pas besoin de donner votre nom."
        }
      ]
    },
    "nouveautes-regles": {
      "essentiel": "Une fiche dit ce qui change, à partir de quand et pour qui, avec ses sources officielles ; ce n’est pas un avis sur votre situation, alors vérifiez toujours.",
      "duree": 169.7,
      "points": [
        {
          "t": 0.4,
          "cle": "D’où viennent les fiches",
          "ligne": "Lues sur des sites officiels : service-public.fr, France Travail, Légifrance, la CAF, l’Assurance maladie...",
          "synthese": "Ces fiches sont lues sur des sites officiels : les textes de loi, les sites de l’administration et des organismes publics, comme service-public.fr, France Travail, le ministère du Travail, Légifrance, la CAF, l’Assurance maladie ou l’Urssaf."
        },
        {
          "t": 15.5,
          "cle": "Vérifiées chaque semaine",
          "ligne": "Une vérification chaque semaine.",
          "synthese": "Une vérification est faite chaque semaine pour repérer ce qui a changé."
        },
        {
          "t": 19.8,
          "cle": "Les boutons du choix",
          "ligne": "Tout, Nouveau, À venir, En discussion, Abandonné. Le bouton choisi se remplit de sa couleur.",
          "synthese": "Choisissez ce que vous voulez voir : Tout, Nouveau, À venir, En discussion ou Abandonné. Chaque bouton a son dessin et un contour de sa couleur, et il se remplit quand vous le choisissez. Dans Tout, les nouveautés viennent d’abord, puis ce qui va changer, puis ce qui est en discussion, et le reste mois par mois."
        },
        {
          "t": 36.5,
          "cle": "En discussion",
          "ligne": "En rose : pas encore décidé. Cela peut changer ou être abandonné.",
          "synthese": "En discussion réunit les mesures dont il est question, mais qui ne sont pas décidées. Elles peuvent encore changer, ou être abandonnées. Elles sont en rose. La source peut aussi être un média."
        },
        {
          "t": 47.5,
          "cle": "Où suivre ces sujets",
          "ligne": "« Où suivre ces sujets » : une liste de sites. Comparez avec un texte officiel.",
          "synthese": "Sous ces mesures, le bouton Où suivre ces sujets ouvre une liste de sites : des textes officiels, des chaînes publiques, des associations, des journaux. Certains défendent des idées ou ont de la publicité : comparez avec un texte officiel."
        },
        {
          "t": 61.7,
          "cle": "Abandonné",
          "ligne": "En gris : ce qui s’est arrêté. La fiche reste, avec sa date.",
          "synthese": "Abandonné réunit les aides et les mesures arrêtées. Rien n’est effacé : la fiche reste, en gris. Vous voyez depuis quand cela s’est arrêté, et ce qui existe aujourd’hui quand il y a un remplacement."
        },
        {
          "t": 76.8,
          "cle": "Comprendre les cartes",
          "ligne": "Bleu foncé : déjà appliqué. Orange : plus tard. Turquoise : sortie du texte. Rose : en discussion. Gris : abandonné.",
          "synthese": "Le bouton Comprendre les cartes explique les couleurs. Bleu foncé : la règle s’applique déjà. Orange : ce sera pour plus tard. Turquoise : la sortie du texte. Rose : pas encore décidé. Gris : abandonné. Et sur le bord des cartes : vert pour le nouveau, orange pour ce qui arrive, rose, gris, et bleu pour les autres."
        },
        {
          "t": 104.8,
          "cle": "Une carte ouverte",
          "ligne": "Carte ouverte : les dates en entier, la nature du texte et la source.",
          "synthese": "Ouvrez une carte : les dates sont écrites en entier, avec la nature du texte et sa source."
        },
        {
          "t": 115.8,
          "cle": "Des explications en plus",
          "ligne": "Sous un changement : une explication complète, ou la fiche sur le sujet.",
          "synthese": "Sous un changement, un bouton ouvre soit une explication complète, avec qui est concerné et que faire, soit la fiche sur le sujet."
        },
        {
          "t": 125.6,
          "cle": "Lire une fiche",
          "ligne": "Ce qui change, à partir de quand, pour qui. « Lire la fiche en entier » ouvre le détail.",
          "synthese": "Chaque fiche dit ce qui change, à partir de quand et pour qui. Le bouton Lire la fiche en entier ouvre le détail."
        },
        {
          "t": 132.3,
          "cle": "Les sources",
          "ligne": "En bas de la fiche : les sources, avec un bouton pour ouvrir la page.",
          "synthese": "Plus bas, les sources renvoient au texte d’origine. Un bouton ouvre la page officielle."
        },
        {
          "t": 137.6,
          "cle": "Retrouver une fiche",
          "ligne": "Les étiquettes servent de filtres. Vous pouvez aussi chercher un mot.",
          "synthese": "Les petites étiquettes d’une fiche, la date, le cadre, le type, servent de filtres. Vous pouvez aussi chercher un mot."
        },
        {
          "t": 146.6,
          "cle": "Pas un avis sur votre situation",
          "ligne": "Une information générale, pas un avis sur votre cas. Une personne qui vous accompagne peut vous aider.",
          "synthese": "Une fiche n’est pas un avis sur votre situation : c’est une information générale. Pour votre cas précis, une personne qui vous accompagne peut vous aider à la vérifier."
        },
        {
          "t": 156.5,
          "cle": "Vérifiez",
          "ligne": "Nous pouvons nous tromper ou en oublier. Ouvrez les sources, allez voir ailleurs.",
          "synthese": "Nous essayons de réunir le plus d’informations possible, mais nous pouvons nous tromper ou en oublier. Ouvrez les sources, et si cela vous donne une vision plus juste, allez voir d’autres sites. Il y en a toujours."
        }
      ]
    },
    "pistes": {
      "essentiel": "Deux ou trois pistes mises côte à côte, avec la même structure, sans note ni gagnant : vous décidez vous-même.",
      "duree": 56.6,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Comparer mes pistes : vous hésitez entre deux ou trois pistes.",
          "synthese": "Comparer mes pistes vous aide quand vous hésitez entre deux ou trois pistes : des métiers, des formations, des projets."
        },
        {
          "t": 7,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 13.5,
          "cle": "Ni note ni gagnant",
          "ligne": "Ni note, ni gagnant : chaque piste est présentée de la même façon.",
          "synthese": "Cette comparaison ne désigne pas une meilleure option. Il n’y a ni note, ni gagnant : chaque piste est présentée de la même façon, et vous décidez vous-même."
        },
        {
          "t": 22.6,
          "cle": "Ajouter vos pistes",
          "ligne": "Vous racontez, vous nommez vos pistes, ou vous collez un texte. Où vous en êtes.",
          "synthese": "Vous ajoutez vos pistes comme vous voulez : en racontant ce qui vous fait hésiter, en les nommant, ou en collant un texte utile. Puis vous dites où vous en êtes."
        },
        {
          "t": 38.9,
          "cle": "Une fiche par piste",
          "ligne": "Une fiche par piste : ce qu’elle demande, ouvre, à vérifier, des questions.",
          "synthese": "Pour chaque piste, une fiche avec la même structure : ce qu’elle demande, ce qu’elle ouvre, ce qui est à vérifier aujourd’hui, avec la date et la source, et des questions à vous poser."
        },
        {
          "t": 49.5,
          "cle": "Ensuite",
          "ligne": "Métiers choisis : « Un CV, plusieurs métiers » prépare CV et lettres.",
          "synthese": "Quand vos métiers sont choisis, Un CV, plusieurs métiers prépare un CV et une lettre pour chacun."
        }
      ]
    },
    "pret": {
      "essentiel": "À partir de votre CV seul : deux lettres de motivation au choix, ou une fiche de préparation à l’entretien, en une seule réponse de l’assistant.",
      "duree": 80.1,
      "points": [
        {
          "t": 0.4,
          "cle": "Pour qui",
          "ligne": "Un CV déposé une fois, deux chemins indépendants.",
          "synthese": "Lettre et entretien en version rapide : vous avez un CV, et une candidature à envoyer vite. Vous déposez votre CV une seule fois, puis vous faites l’un des deux chemins, ou les deux. Ils sont indépendants."
        },
        {
          "t": 12.9,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas.",
          "synthese": "Sous le titre, deux repères vous préviennent. Le temps à prévoir : rapide. Et l’autonomie demandée : pas à pas. L’application vous guide d’écran en écran."
        },
        {
          "t": 22,
          "cle": "À quoi ça sert",
          "ligne": "Deux lettres au choix, une fiche d’entretien. Une seule réponse.",
          "synthese": "À partir de votre CV seul, l’application prépare deux lettres de motivation entre lesquelles vous choisissez, et une fiche de préparation à l’entretien. Votre CV n’est pas modifié : il sert de base. C’est le chemin rapide : une seule réponse de l’assistant, sans échange."
        },
        {
          "t": 38.2,
          "cle": "Chemin 1 : la lettre",
          "ligne": "Chemin 1 : deux lettres, vous choisissez. Rapide, pas à pas.",
          "synthese": "Premier chemin : ma lettre de motivation rapide. L’assistant en ligne vous propose deux lettres, vous choisissez : le papier tout de suite. Elle ne s’appuie pas sur une lettre de recommandation. Temps : rapide. Autonomie : pas à pas."
        },
        {
          "t": 51.6,
          "cle": "Chemin 2 : la fiche",
          "ligne": "Chemin 2 : présentation, questions probables, questions à poser. Rapide, pas à pas.",
          "synthese": "Deuxième chemin : ma fiche de préparation à l’entretien. Une fiche de synthèse : votre présentation, les questions probables, un cas pratique et les questions à poser. Temps : rapide. Autonomie : pas à pas."
        },
        {
          "t": 64.2,
          "cle": "Aller plus loin",
          "ligne": "Votre CV reste tel quel. Plus approfondi : « Me préparer à candidater ».",
          "synthese": "Cette partie ne réécrit pas votre CV et ne change pas sa mise en page. Pour une lettre plus poussée, ou pour vous entraîner à l’entretien, la version approfondie se trouve dans Me préparer à candidater. Chaque chemin a sa propre vidéo, sur sa page."
        }
      ]
    },
    "pret-entretien": {
      "essentiel": "À partir de votre CV seul, une fiche de synthèse en une seule réponse de l’assistant : votre présentation, les questions probables, un cas pratique, les questions à poser.",
      "etapes": true,
      "duree": 59.4,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Ma fiche d’entretien : une synthèse, en une seule réponse.",
          "synthese": "Ma fiche de préparation à l’entretien. Votre CV est déjà déposé et votre objectif choisi : à partir de votre CV seul, un assistant en ligne prépare une fiche de synthèse, en une seule réponse."
        },
        {
          "t": 13.1,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas.",
          "synthese": "Sur la vidéo, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran."
        },
        {
          "t": 21.3,
          "cle": "L’étape Assistant",
          "ligne": "Vous choisissez un assistant. L’application prépare et copie tout pour vous.",
          "synthese": "Vous êtes à l’étape Assistant. Vous choisissez un assistant en ligne : l’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet. Vous n’avez rien à taper."
        },
        {
          "t": 31.4,
          "cle": "Coller sa réponse",
          "ligne": "Vous collez sa réponse ici. Une fiche : présentation, questions probables, cas pratique, questions à poser.",
          "synthese": "Vous revenez ensuite coller sa réponse ici, dans le deuxième bloc. Vous obtenez une fiche : votre présentation, les questions probables, un cas pratique et les questions à poser. Votre CV n’est pas modifié."
        },
        {
          "t": 44.1,
          "cle": "Aller plus loin",
          "ligne": "Pas d’échange. S’entraîner : « M’entraîner à l’entretien ». La lettre : la lettre rapide.",
          "synthese": "C’est une fiche pour se faire une première idée de l’entretien : pas d’échange, et pas de retour sur vos réponses. Pour vous entraîner, choisissez M’entraîner à l’entretien, dans Me préparer à candidater. Et pour la lettre, il y a la lettre rapide."
        }
      ]
    },
    "pret-lettre": {
      "essentiel": "À partir de votre CV seul, un assistant en ligne vous propose deux lettres de motivation et vous choisissez : le papier tout de suite.",
      "etapes": true,
      "duree": 58.1,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Ma lettre rapide : deux lettres proposées, vous choisissez.",
          "synthese": "Ma lettre de motivation rapide. Votre CV est déjà déposé et votre objectif choisi : à partir de votre CV seul, un assistant en ligne vous propose deux lettres de motivation, et vous choisissez celle qui vous convient."
        },
        {
          "t": 14.2,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas.",
          "synthese": "Sur la vidéo, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran."
        },
        {
          "t": 22.4,
          "cle": "L’étape Assistant",
          "ligne": "Vous choisissez un assistant. L’application prépare et copie tout pour vous.",
          "synthese": "Vous êtes à l’étape Assistant. Vous choisissez un assistant en ligne : l’application prépare et copie tout pour vous, puis l’ouvre dans un nouvel onglet. Vous n’avez rien à taper."
        },
        {
          "t": 32.5,
          "cle": "Coller sa réponse",
          "ligne": "Vous collez sa réponse ici. Deux lettres au choix. Votre CV n’est pas modifié.",
          "synthese": "Vous revenez ensuite coller sa réponse ici, dans le deuxième bloc. L’application en tire les deux lettres, et vous choisissez celle qui vous convient. Votre CV n’est pas modifié : il sert de base."
        },
        {
          "t": 44.5,
          "cle": "Aller plus loin",
          "ligne": "Plus poussée : « Ma lettre de motivation ». Entretien : la fiche rapide.",
          "synthese": "Cette lettre rapide ne s’appuie pas sur une lettre de recommandation. Pour une lettre plus poussée, choisissez Ma lettre de motivation, dans Me préparer à candidater. Et pour l’entretien, il y a la fiche rapide."
        }
      ]
    },
    "quifaitquoi": {
      "essentiel": "À qui s’adresser dans votre département pour l’emploi, la formation, le logement ou les déplacements : des adresses rassemblées par territoire et par domaine.",
      "duree": 59.3,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Qui fait quoi : à qui s’adresser dans votre département.",
          "synthese": "Qui fait quoi vous montre à qui vous adresser dans votre département, pour l’emploi, la formation, le logement ou les déplacements."
        },
        {
          "t": 7.5,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 13.5,
          "cle": "Département et commune",
          "ligne": "Des adresses rassemblées par territoire. Votre département, et votre commune.",
          "synthese": "Les adresses utiles existent, mais elles sont dispersées. Ici, elles sont rassemblées par territoire. Vous choisissez votre département, et si vous le souhaitez, votre commune."
        },
        {
          "t": 27.7,
          "cle": "Un domaine, une fiche",
          "ligne": "Un domaine, ou un mot. Chaque fiche : où c’est, comment joindre.",
          "synthese": "Puis vous choisissez un domaine, ou vous tapez ce que vous cherchez. Vous voyez une liste, et chaque fiche dit où c’est et comment joindre la structure."
        },
        {
          "t": 43,
          "cle": "Ce que ce n’est pas",
          "ligne": "Pas d’offres d’emploi, pas de recommandation. Rien n’est enregistré ailleurs.",
          "synthese": "Ce n’est pas une liste d’offres d’emploi, et personne n’y est recommandé. Rien n’est enregistré ailleurs que sur votre appareil."
        },
        {
          "t": 50.4,
          "cle": "Pour la suite",
          "ligne": "Vos droits : « Comprendre le cadre ». Candidater : « Employeurs près de chez moi ».",
          "synthese": "Pour comprendre vos droits, voyez Comprendre le cadre. Pour candidater chez un employeur, voyez Employeurs près de chez moi."
        }
      ]
    },
    "regard": {
      "essentiel": "Une simulation du regard qu’un recruteur porterait sur votre CV : ce qui ressort, ce qui peut faire hésiter, les questions probables. Jamais un verdict.",
      "duree": 66.7,
      "points": [
        {
          "t": 0.3,
          "cle": "La partie",
          "ligne": "Un regard sur mon CV : ce qui ressort, ce qui peut faire hésiter, les questions probables.",
          "synthese": "Un regard sur mon CV vous prépare au regard qu’un recruteur porte sur votre dossier : ce qui ressort, ce qui peut faire hésiter, les questions probables."
        },
        {
          "t": 9.7,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, pas à pas.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas."
        },
        {
          "t": 15.8,
          "cle": "Une simulation",
          "ligne": "Une simulation, pas un verdict. Chaque doute est une question à vérifier.",
          "synthese": "C’est une simulation, pas le verdict d’un vrai recruteur. Chaque doute est une question à vérifier, jamais une vérité sur vous."
        },
        {
          "t": 23.4,
          "cle": "Les étapes",
          "ligne": "Votre CV, vos informations masquées, le poste visé : un assistant le lit comme un recruteur.",
          "synthese": "Vous préparez votre CV, en image ou en texte. Vous masquez votre nom et vos coordonnées, vous indiquez le poste visé. Un assistant en ligne le lit comme le ferait un recruteur."
        },
        {
          "t": 38.2,
          "cle": "Ce qui se voit d’abord",
          "ligne": "Le résultat : d’abord ce qu’un recruteur voit en premier.",
          "synthese": "Le résultat commence par une phrase générale : ce qu’un recruteur voit d’abord."
        },
        {
          "t": 42.9,
          "cle": "Points forts et doutes",
          "ligne": "Chaque point : ce qui se voit, ce que cela peut dire, une piste. À garder comme Repère.",
          "synthese": "Puis viennent les points forts et les doutes possibles. Chacun dit ce qui se voit, ce que cela peut dire, et une piste. Ce qui vous parle, vous le gardez comme Repère."
        },
        {
          "t": 52.4,
          "cle": "Questions probables",
          "ligne": "Plus bas : les questions probables. Un complément d’« Analyser ma candidature » et des mots du CV.",
          "synthese": "Plus bas, les questions qu’un recruteur pourrait poser, avec de l’aide pour y répondre. Cette partie complète Analyser ma candidature, qui regarde l’état du CV, et Les mots de votre CV, qui compare le vocabulaire."
        }
      ]
    },
    "reglages-cv": {
      "essentiel": "Tous les réglages du CV, du plus rapide au plus précis : vous les parcourez dans l’ordre de l’écran, et votre texte ne change jamais, seule la présentation.",
      "duree": 194.6,
      "points": [
        {
          "t": 0.3,
          "cle": "Au hasard",
          "ligne": "Au hasard : un clic, un CV complet. Les flèches reviennent en arrière.",
          "synthese": "Ces réglages changent la présentation de votre CV, jamais votre texte. Pour aller vite, le bouton « Au hasard » compose un CV complet en un clic. Un autre clic, un autre résultat, et les flèches permettent de revenir en arrière."
        },
        {
          "t": 14.3,
          "cle": "Mise en page",
          "ligne": "Mise en page : le CV tient sur une page. Des suggestions en plus.",
          "synthese": "Le bouton mise en page fait tenir le CV sur une page, ou remplit l’espace libre. En dessous, des suggestions disent ce qui peut encore être gagné."
        },
        {
          "t": 23.6,
          "cle": "Choisir une ambiance",
          "ligne": "Une ambiance règle couleur, titres et icônes. Un clic pour l’annuler.",
          "synthese": "Une ambiance règle d’un coup la couleur, les titres, les coins et les icônes : sérieux, chaleureux, moderne, et d’autres. Un clic pour l’annuler."
        },
        {
          "t": 37.8,
          "cle": "Allure générale",
          "ligne": "Allure : sobre, standard ou créatif. Le standard ouvre les réglages détaillés.",
          "synthese": "L’allure générale : sobre, standard ou créatif. Le standard est une base libre : c’est lui qui ouvre tous les réglages détaillés, plus bas."
        },
        {
          "t": 46.2,
          "cle": "Les modèles",
          "ligne": "Les modèles créatifs, en familles. Des formes décoratives en transparence.",
          "synthese": "Les modèles créatifs sont rangés en familles : colonnes, bandeaux, cadres et formes. Les formes décoratives se posent en transparence, même derrière le texte."
        },
        {
          "t": 65.6,
          "cle": "Organisation du CV",
          "ligne": "Organisation : blocs, options rapides. Le « ? » donne un complément d’information.",
          "synthese": "Organisation du CV : standard, ou personnalisée. Les petits blocs se placent côte à côte ou l’un sous l’autre. Puis des options rapides : dates alignées, mois affichés, compétences en haut ou en pastilles, une ou deux colonnes, icônes. Et partout, les points d’interrogation sont des infobulles : passez dessus, ou touchez-les, pour lire un complément d’information."
        },
        {
          "t": 84.5,
          "cle": "En-tête de CV",
          "ligne": "En-tête : titre, accroche, coordonnées, photo. Le détail dans le grand aperçu.",
          "synthese": "L’en-tête : le titre sous votre nom, que vous choisissez ou modifiez ; la phrase d’accroche, ou pas d’accroche ; les coordonnées, en ligne ou en colonne ; la photo, à ajouter, changer ou retirer. Le bouton « Régler l’en-tête » ouvre le détail dans le grand aperçu."
        },
        {
          "t": 99.2,
          "cle": "Compétences",
          "ligne": "Compétences : lesquelles, disposition, style. Le nom de chaque rubrique se change.",
          "synthese": "Les compétences, professionnelles et comportementales : vous choisissez lesquelles montrer, leur disposition, à la suite ou sur une ou deux colonnes, et leur style, pastilles, rectangles ou texte. Vous pouvez aussi changer le nom de la rubrique : compétences clés, savoir-faire. C’est vrai pour toutes les rubriques du CV."
        },
        {
          "t": 116.9,
          "cle": "Expériences",
          "ligne": "Expériences : ordre, lesquelles, niveau de détail, place des dates.",
          "synthese": "Les expériences : dans l’ordre du temps, par compétences, ou un mélange des deux ; toutes, ou seulement les plus utiles ; un niveau de détail automatique, complet ou résumé ; et la place des dates, à droite, sous, avant ou juste après le poste."
        },
        {
          "t": 130.7,
          "cle": "Formations",
          "ligne": "Formations : lesquelles, version complète ou optimisée.",
          "synthese": "Les formations : toutes, ou seulement les plus utiles ; en version complète, ou optimisée pour tenir sur la page. Là aussi, vous pouvez changer le nom de la rubrique."
        },
        {
          "t": 140.8,
          "cle": "Autres rubriques",
          "ligne": "Autres rubriques : vous affichez ce qui vous sert.",
          "synthese": "Les autres rubriques : logiciels et outils, centres d’intérêt, langues, certifications, informations complémentaires. Vous affichez ce qui vous sert, et vous pouvez ranger les listes courtes sur deux colonnes."
        },
        {
          "t": 153.3,
          "cle": "Mise en page et texte",
          "ligne": "Police, taille, interligne, marges, forme des puces, casse des titres.",
          "synthese": "Mise en page et texte : la police et sa taille, pour le texte ou pour les titres, l’espace entre les lignes, les marges de la page, la forme des compétences et des puces, la casse des titres, le trait entre les expériences."
        },
        {
          "t": 166.4,
          "cle": "Format",
          "ligne": "Format : A4 sur une page, complet, ou mini CV A5.",
          "synthese": "Le format : l’A4 sur une page, l’A4 complet, ou un mini CV en A5, à la verticale ou à l’horizontale."
        },
        {
          "t": 174,
          "cle": "Réglages avancés",
          "ligne": "Réglages avancés. « Revenir au modèle de départ » annule vos réglages.",
          "synthese": "Et les réglages avancés, pour aller plus loin : texte justifié, trait entre les deux colonnes, coin coloré en haut à gauche, petits carrés devant les coordonnées. Le bouton « Revenir au modèle de départ » annule vos réglages, et « Revenir au choix simple » ramène aux réglages simples. Et pour retoucher directement sur le CV en grand, le grand aperçu a son propre film."
        }
      ]
    },
    "reglages-cv-tel": {
      "essentiel": "Tous les réglages du CV, du plus rapide au plus précis : vous les parcourez dans l’ordre de l’écran, et votre texte ne change jamais, seule la présentation.",
      "duree": 191.7,
      "points": [
        {
          "t": 0.3,
          "cle": "Au hasard",
          "ligne": "Au hasard : un toucher, un CV complet. Les flèches reviennent en arrière.",
          "synthese": "Ces réglages changent la présentation de votre CV, jamais votre texte. Pour aller vite, le bouton « Au hasard » compose un CV complet en un toucher. Un autre toucher, un autre résultat, et les flèches permettent de revenir en arrière."
        },
        {
          "t": 14.3,
          "cle": "Mise en page",
          "ligne": "Mise en page : le CV tient sur une page. Des suggestions en plus.",
          "synthese": "Le bouton mise en page fait tenir le CV sur une page, ou remplit l’espace libre. En dessous, des suggestions disent ce qui peut encore être gagné."
        },
        {
          "t": 23.6,
          "cle": "Choisir une ambiance",
          "ligne": "Une ambiance règle couleur, titres et icônes. Un toucher pour l’annuler.",
          "synthese": "Une ambiance règle d’un coup la couleur, les titres, les coins et les icônes : sérieux, chaleureux, moderne, et d’autres. Un toucher pour l’annuler."
        },
        {
          "t": 37,
          "cle": "Allure générale",
          "ligne": "Allure : sobre, standard ou créatif. Le standard ouvre les réglages détaillés.",
          "synthese": "L’allure générale : sobre, standard ou créatif. Le standard est une base libre : c’est lui qui ouvre tous les réglages détaillés, plus bas."
        },
        {
          "t": 45.4,
          "cle": "Les modèles",
          "ligne": "Les modèles créatifs, en familles. Des formes décoratives en transparence.",
          "synthese": "Les modèles créatifs sont rangés en familles : colonnes, bandeaux, cadres et formes. Les formes décoratives se posent en transparence, même derrière le texte."
        },
        {
          "t": 63.4,
          "cle": "Organisation du CV",
          "ligne": "Organisation : blocs, options rapides. Le « ? » donne un complément d’information.",
          "synthese": "Organisation du CV : standard, ou personnalisée. Les petits blocs se placent côte à côte ou l’un sous l’autre. Puis des options rapides : dates alignées, mois affichés, compétences en haut ou en pastilles, une ou deux colonnes, icônes. Et partout, les points d’interrogation sont des infobulles : touchez-les, pour lire un complément d’information."
        },
        {
          "t": 81.6,
          "cle": "En-tête de CV",
          "ligne": "En-tête : titre, accroche, coordonnées, photo. Le détail dans le grand aperçu.",
          "synthese": "L’en-tête : le titre sous votre nom, que vous choisissez ou modifiez ; la phrase d’accroche, ou pas d’accroche ; les coordonnées, en ligne ou en colonne ; la photo, à ajouter, changer ou retirer. Le bouton « Régler l’en-tête » ouvre le détail dans le grand aperçu."
        },
        {
          "t": 96.3,
          "cle": "Compétences",
          "ligne": "Compétences : lesquelles, disposition, style. Le nom de chaque rubrique se change.",
          "synthese": "Les compétences, professionnelles et comportementales : vous choisissez lesquelles montrer, leur disposition, à la suite ou sur une ou deux colonnes, et leur style, pastilles, rectangles ou texte. Vous pouvez aussi changer le nom de la rubrique : compétences clés, savoir-faire. C’est vrai pour toutes les rubriques du CV."
        },
        {
          "t": 114,
          "cle": "Expériences",
          "ligne": "Expériences : ordre, lesquelles, niveau de détail, place des dates.",
          "synthese": "Les expériences : dans l’ordre du temps, par compétences, ou un mélange des deux ; toutes, ou seulement les plus utiles ; un niveau de détail automatique, complet ou résumé ; et la place des dates, à droite, sous, avant ou juste après le poste."
        },
        {
          "t": 127.8,
          "cle": "Formations",
          "ligne": "Formations : lesquelles, version complète ou optimisée.",
          "synthese": "Les formations : toutes, ou seulement les plus utiles ; en version complète, ou optimisée pour tenir sur la page. Là aussi, vous pouvez changer le nom de la rubrique."
        },
        {
          "t": 137.9,
          "cle": "Autres rubriques",
          "ligne": "Autres rubriques : vous affichez ce qui vous sert.",
          "synthese": "Les autres rubriques : logiciels et outils, centres d’intérêt, langues, certifications, informations complémentaires. Vous affichez ce qui vous sert, et vous pouvez ranger les listes courtes sur deux colonnes."
        },
        {
          "t": 150.3,
          "cle": "Mise en page et texte",
          "ligne": "Police, taille, interligne, marges, forme des puces, casse des titres.",
          "synthese": "Mise en page et texte : la police et sa taille, pour le texte ou pour les titres, l’espace entre les lignes, les marges de la page, la forme des compétences et des puces, la casse des titres, le trait entre les expériences."
        },
        {
          "t": 163.4,
          "cle": "Format",
          "ligne": "Format : A4 sur une page, complet, ou mini CV A5.",
          "synthese": "Le format : l’A4 sur une page, l’A4 complet, ou un mini CV en A5, à la verticale ou à l’horizontale."
        },
        {
          "t": 171,
          "cle": "Réglages avancés",
          "ligne": "Réglages avancés. « Revenir au modèle de départ » annule vos réglages.",
          "synthese": "Et les réglages avancés, pour aller plus loin : texte justifié, trait entre les deux colonnes, coin coloré en haut à gauche, petits carrés devant les coordonnées. Le bouton « Revenir au modèle de départ » annule vos réglages, et « Revenir au choix simple » ramène aux réglages simples. Et pour retoucher directement sur le CV en grand, le grand aperçu a son propre film."
        }
      ]
    },
    "reglages-lettre": {
      "essentiel": "Les réglages de la lettre : le format, la mise en page, la présentation, la couleur, la police, vos coordonnées et le destinataire.",
      "duree": 100.6,
      "points": [
        {
          "t": 0.4,
          "cle": "Le format",
          "ligne": "Le format : feuille A4, ou message par mail.",
          "synthese": "Voici les réglages de la lettre. En haut, vous choisissez le format : la feuille A4, ou le message par mail, un texte plus court à copier dans un courriel. Le bouton « Modifier le texte » vous laisse retoucher les phrases."
        },
        {
          "t": 13.5,
          "cle": "Mise en page",
          "ligne": "« Mise en page » : la lettre tient sur une page.",
          "synthese": "Le bouton « Mise en page » fait tenir la lettre sur une page, ni trop petite, ni trop serrée. Vous pouvez le relancer chaque fois que vous changez de présentation."
        },
        {
          "t": 23.2,
          "cle": "Les présentations",
          "ligne": "Plusieurs présentations : cliquez, la lettre change tout de suite.",
          "synthese": "Plusieurs présentations vous sont proposées. Cliquez sur l’une d’elles : la lettre change tout de suite."
        },
        {
          "t": 38.7,
          "cle": "Les options proposées",
          "ligne": "« En-tête et filet » : avec ou sans icônes, coordonnées en colonne ou en ligne.",
          "synthese": "Avec « En-tête et filet », vous choisissez des icônes devant vos coordonnées, ou pas, et vos coordonnées en colonne, ou en ligne sous le filet."
        },
        {
          "t": 54.5,
          "cle": "La couleur",
          "ligne": "La couleur : douze pastilles, « Par défaut », ou celle de votre CV.",
          "synthese": "Pour la couleur, vous prenez une pastille parmi douze, ou « Par défaut ». Le bouton « Reprendre la couleur de mon CV » donne à vos deux documents la même allure."
        },
        {
          "t": 67.3,
          "cle": "La police",
          "ligne": "La police : Georgia, Arial ou Times New Roman.",
          "synthese": "La police d’écriture se choisit parmi trois : Georgia, Arial ou Times New Roman."
        },
        {
          "t": 76.4,
          "cle": "Vos coordonnées et le destinataire",
          "ligne": "Vos coordonnées, puis à qui s’adresse la lettre.",
          "synthese": "Plus bas, vous voyez les coordonnées imprimées en haut à gauche, et vous pouvez ajouter votre rue. Puis vous dites à qui s’adresse la lettre : le service recrutement, les ressources humaines, la direction, ou quelqu’un d’autre. La ligne imprimée se met à jour."
        },
        {
          "t": 91,
          "cle": "Word ou PDF",
          "ligne": "Colonne colorée : enregistrez plutôt en PDF.",
          "synthese": "Un dernier conseil : avec la colonne colorée, le Word peut s’écarter du PDF. Dans ce cas, enregistrez plutôt en PDF."
        }
      ]
    },
    "reperes": {
      "essentiel": "Un endroit pour poser une réflexion en quelques mots et la retrouver plus tard, avec, si vous le voulez, le regard d’un assistant sur ce que vous choisissez.",
      "duree": 66.1,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Mes Repères : poser une réflexion en quelques mots, pour la retrouver plus tard.",
          "synthese": "Mes Repères est l’endroit où poser une réflexion, en quelques mots, pour la retrouver quand vous en aurez besoin."
        },
        {
          "t": 6.7,
          "cle": "Deux repères",
          "ligne": "Deux repères : rapide, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 12.9,
          "cle": "Garder une réflexion",
          "ligne": "« Garder une réflexion » : question, idée, sujet à approfondir ou à discuter.",
          "synthese": "Cliquez sur Garder une réflexion. Vous pouvez choisir un type : une question, une idée, un sujet à approfondir, un sujet à discuter."
        },
        {
          "t": 25.8,
          "cle": "La liste",
          "ligne": "Vos Repères restent rangés ici : relire, modifier, supprimer, quand vous voulez.",
          "synthese": "Vos Repères restent rangés sur cette page, du plus récent au plus ancien. Vous les relisez, les modifiez ou les supprimez quand vous voulez."
        },
        {
          "t": 33.8,
          "cle": "Ailleurs dans l’application",
          "ligne": "Ailleurs, « Garder comme Repère » met une information de côté, ici une fiche du Lexique.",
          "synthese": "Ailleurs dans l’application, le bouton Garder comme Repère met de côté une information, ici une fiche du Lexique, pour y revenir."
        },
        {
          "t": 41.5,
          "cle": "Le Regard Extérieur",
          "ligne": "« Demander un Regard Extérieur » : l’avis d’un assistant sur les Repères choisis.",
          "synthese": "Quand vous avez quelques Repères, Demander un Regard Extérieur vous donne l’avis d’un assistant sur ceux que vous choisissez."
        },
        {
          "t": 48.6,
          "cle": "Deuxième Regard",
          "ligne": "« Déjà analysés », puis « Deuxième Regard » : aller plus loin sur ce qui vous intéresse.",
          "synthese": "L’onglet Déjà analysés réunit ce que l’assistant a lu. Le Deuxième Regard va plus loin, seulement sur les points qui vous intéressent."
        },
        {
          "t": 56.8,
          "cle": "La disquette",
          "ligne": "Rien n’est lu automatiquement. L’icône disquette sauvegarde vos Repères.",
          "synthese": "Rien n’est lu automatiquement. Et pensez à l’icône disquette : l’application ne garde pas de compte, c’est elle qui sauvegarde vos Repères."
        }
      ]
    },
    "reprendre": {
      "essentiel": "Vous déposez votre CV une seule fois, puis vous choisissez : le garder et le compléter, le reformuler, ou le refaire vous-même dans un modèle.",
      "duree": 108.6,
      "points": [
        {
          "t": 0.4,
          "cle": "Pour qui",
          "ligne": "Un CV déposé une seule fois, trois chemins.",
          "synthese": "Reprendre mon CV : vous avez déjà un CV. Vous le déposez une seule fois, puis vous choisissez parmi trois chemins ce que vous voulez en faire."
        },
        {
          "t": 9.3,
          "cle": "Deux repères",
          "ligne": "Temps : un peu plus long. Autonomie : pas à pas, l’application vous guide.",
          "synthese": "Sous le titre, deux repères vous préviennent. Le temps à prévoir : un peu plus long. Et l’autonomie demandée : pas à pas. L’application vous guide d’écran en écran, et vous suivez."
        },
        {
          "t": 19.6,
          "cle": "À quoi ça sert",
          "ligne": "Partir de votre CV : le compléter, le reformuler, ou refaire sa mise en page.",
          "synthese": "À quoi ça sert : partir d’un CV que vous avez déjà, pour le compléter, le reformuler, ou en refaire seulement la mise en page. La mise en page d’origine n’est pas conservée : l’application récupère les informations, puis vous les propose dans l’un de ses modèles."
        },
        {
          "t": 35.2,
          "cle": "Chemin 1 : le compléter",
          "ligne": "Chemin 1 : le garder et le compléter. Rapide, pas à pas.",
          "synthese": "Premier chemin : le garder et le compléter. Un assistant en ligne ressort vos informations, puis vous les corrigez et vous les complétez, champ par champ. Vous gardez la main sur chaque correction. Temps : rapide. Autonomie : pas à pas."
        },
        {
          "t": 48.7,
          "cle": "Chemin 2 : le reformuler",
          "ligne": "Chemin 2 : le reformuler, sans rien ajouter. Rapide, pas à pas.",
          "synthese": "Deuxième chemin : le reformuler et le présenter. Vous indiquez le poste visé, l’assistant reformule votre CV et vous renvoie deux versions entre lesquelles vous choisissez. Il n’ajoute rien : ni expérience, ni diplôme, ni compétence. Temps : rapide. Autonomie : pas à pas."
        },
        {
          "t": 65.3,
          "cle": "Chemin 3 : le refaire",
          "ligne": "Chemin 3 : le refaire vous-même, sans assistant. À votre rythme, des choix à faire.",
          "synthese": "Troisième chemin : le refaire vous-même dans un modèle, sans assistant. Vous classez et vous vérifiez vos informations, puis vous choisissez un modèle et vous exportez. Vos mots restent les vôtres. Temps : à votre rythme. Autonomie : des choix à faire."
        },
        {
          "t": 79.8,
          "cle": "Ce qui va se passer",
          "ligne": "Dépôt, relecture, masquage. Changer de chemin sans redéposer.",
          "synthese": "Vous déposez votre CV : un fichier, un texte collé, une photo ou un scan. Vous le relisez et vous masquez ce que vous ne voulez pas transmettre. Vous pouvez changer de chemin sans jamais redéposer votre CV. Rien n’est envoyé sans votre accord."
        },
        {
          "t": 94.7,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Pas de CV à partir de rien : voir « Créer un nouveau CV ». Une vidéo par chemin.",
          "synthese": "Cette partie ne crée pas de CV à partir de rien : pour cela, il y a Créer un nouveau CV. Elle ne garde pas non plus la mise en page de votre CV d’origine. Chaque chemin a sa propre vidéo, sur sa page."
        }
      ]
    },
    "reprendre-garder": {
      "essentiel": "Votre CV est à mettre à jour : un assistant en ligne en ressort vos informations, puis vous corrigez et complétez champ par champ.",
      "etapes": true,
      "duree": 106,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Le garder et le compléter : un CV à mettre à jour.",
          "synthese": "Le garder et le compléter. Vous avez déjà un CV, il est à mettre à jour : l’application repart de votre CV, en récupère les informations, et vous les mettez à jour et les complétez."
        },
        {
          "t": 12.2,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas. L’application vous guide.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran."
        },
        {
          "t": 20.7,
          "cle": "Ce qui va se passer",
          "ligne": "CV déposé une fois. Votre objectif, l’assistant, la correction champ par champ, l’export.",
          "synthese": "Ce qui va se passer : votre CV est déposé une seule fois, et vous masquez ce que vous ne voulez pas transmettre. Vous dites pourquoi vous faites ce CV, puis un assistant en ligne en ressort vos informations. Vous arrivez directement à l’étape de correction, champ par champ, puis vous choisissez la mise en forme et vous exportez."
        },
        {
          "t": 38.8,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Pas de CV à partir de rien. Vous gardez la main sur chaque correction.",
          "synthese": "Ce chemin ne crée pas de CV à partir de rien, et il ne porte pas de regard critique sur votre CV. Il ne réécrit pas tout à votre place : vous gardez la main sur chaque correction. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 55.4,
          "cle": "Avant de commencer",
          "ligne": "Une question : vous choisissez les missions et compétences, ou l’assistant les propose.",
          "synthese": "Avant de commencer, une seule question : vous choisissez vous-même les missions et les compétences de vos expériences, ou l’assistant vous les propose. Une fois confirmé, ce choix ne change plus pour ce CV."
        },
        {
          "t": 72.1,
          "cle": "Votre objectif",
          "ligne": "Pourquoi ce CV : cela adapte le vocabulaire de vos compétences.",
          "synthese": "Vous dites pourquoi vous faites ce CV : répondre à une offre, une candidature spontanée, un stage. Cela permet d’adapter le vocabulaire de vos compétences."
        },
        {
          "t": 83.3,
          "cle": "L’assistant, puis la correction",
          "ligne": "L’assistant ressort vos informations. Vous corrigez expérience par expérience.",
          "synthese": "Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application prépare et copie tout pour vous. Il ressort vos informations : expériences, compétences, formations. Vous rapportez sa réponse ici, puis vous les corrigez et vous les complétez expérience par expérience : le panneau vous propose le métier, ses missions et ses compétences, et votre texte d’origine est conservé."
        }
      ]
    },
    "reprendre-reformuler": {
      "essentiel": "Votre contenu est bon : un assistant en ligne reformule votre CV et vous renvoie deux versions, sans rien ajouter.",
      "etapes": true,
      "duree": 85.9,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Le reformuler et le présenter : une meilleure présentation.",
          "synthese": "Le reformuler et le présenter. Votre CV contient tout ce qu’il faut : on garde vos informations telles quelles, et on retravaille seulement la formulation, l’ordre et la mise en forme."
        },
        {
          "t": 11.9,
          "cle": "Deux repères",
          "ligne": "Temps : rapide. Autonomie : pas à pas. L’application vous guide.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, rapide, et l’autonomie demandée, pas à pas. L’application vous guide d’écran en écran."
        },
        {
          "t": 20.3,
          "cle": "Ce qui va se passer",
          "ligne": "Le poste visé. Deux versions au choix. Vous comparez, puis la sortie : modèle ou texte.",
          "synthese": "Ce qui va se passer : votre CV est déposé une seule fois. Vous indiquez le poste ou le domaine que vous visez, ce qui permet d’adapter le vocabulaire. Un assistant en ligne vous renvoie deux versions de votre CV, une très proche du vôtre, une autre un peu différente, et vous choisissez. Vous relisez la version choisie, en la comparant avec votre CV d’origine, puis vous choisissez la sortie : un de nos modèles, en PDF ou en Word, ou le texte à copier ailleurs."
        },
        {
          "t": 42.3,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Rien n’est ajouté : ni expérience, ni diplôme, ni compétence, ni date.",
          "synthese": "Ce chemin n’ajoute rien à votre CV : ni expérience, ni diplôme, ni compétence, ni date. Il ne corrige pas non plus le contenu en profondeur. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 57.2,
          "cle": "Le poste visé",
          "ligne": "Le poste ou le domaine visé : pour adapter le vocabulaire.",
          "synthese": "Vous indiquez le poste ou le domaine que vous visez : c’est ce qui permet d’adapter le vocabulaire de votre CV."
        },
        {
          "t": 68.3,
          "cle": "L’assistant et les deux versions",
          "ligne": "L’assistant reformule et renvoie deux versions. Vous choisissez. Rien n’est ajouté.",
          "synthese": "Vous passez ensuite à l’étape Assistant : vous choisissez un assistant en ligne, et l’application prépare et copie tout pour vous. Il reformule votre CV et vous renvoie deux versions, entre lesquelles vous choisissez. Il n’ajoute ni expérience, ni diplôme, ni compétence, ni date."
        }
      ]
    },
    "reprendre-sans": {
      "essentiel": "Sans assistant, vous classez et vous vérifiez vous-même les informations de votre CV, puis vous choisissez un modèle ; rien n’est reformulé.",
      "etapes": true,
      "duree": 77.8,
      "points": [
        {
          "t": 0.4,
          "cle": "Le chemin",
          "ligne": "Le refaire moi-même : la mise en page seule, sans assistant.",
          "synthese": "Le refaire moi-même. Votre CV est déjà complet : vous en refaites seulement la mise en page, sans assistant en ligne."
        },
        {
          "t": 7.5,
          "cle": "Deux repères",
          "ligne": "Temps : à votre rythme. Autonomie : des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, à votre rythme, et l’autonomie demandée, des choix à faire. Vous classez et vous vérifiez tout vous-même."
        },
        {
          "t": 16.7,
          "cle": "Ce qui va se passer",
          "ligne": "Classer, vérifier, choisir un modèle, exporter en PDF ou en Word.",
          "synthese": "Ce qui va se passer : votre CV est déposé une seule fois. Vous le classez : il est découpé en blocs, ce qui est sûr est déjà classé, et pour le reste, vous choisissez la rubrique. Vous le vérifiez : une fiche par rubrique, déjà remplie. Puis vous choisissez l’un de nos modèles et vous exportez, en PDF ou en Word."
        },
        {
          "t": 34.7,
          "cle": "Ce que ça ne fait pas",
          "ligne": "Rien n’est reformulé ni ajouté. Aucun assistant : tout se passe ici.",
          "synthese": "Ce chemin ne reformule rien et ne corrige rien à votre place : vos mots restent les vôtres. Il n’ajoute rien à votre CV. Tout se passe ici, sans copier-coller chez un assistant. Voyons maintenant le chemin lui-même."
        },
        {
          "t": 51,
          "cle": "Classer",
          "ligne": "Votre CV en blocs. Ce qui est sûr est classé. Le reste : vous choisissez la rubrique.",
          "synthese": "Votre CV est découpé en blocs. Ce qui est sûr est déjà classé. Pour le reste, c’est vous qui choisissez la rubrique, en touchant la pastille du bloc. Les ciseaux coupent un bloc après une ligne."
        },
        {
          "t": 62.8,
          "cle": "Vérifier, puis le modèle",
          "ligne": "Une fiche par rubrique, à vérifier. Puis un modèle, et l’export.",
          "synthese": "Vous passez ensuite à la vérification : une fiche par rubrique, déjà remplie. Les cases marquées à vérifier ont été lues d’après leur place dans votre CV : vous les corrigez si besoin. Puis vous choisissez un modèle et vous exportez."
        }
      ]
    },
    "synthese": {
      "essentiel": "Une seule page pour rassembler ce que vous avez trouvé dans Explorer les métiers : vos résultats, votre parcours, des pistes de réflexion.",
      "duree": 73.3,
      "points": [
        {
          "t": 0.4,
          "cle": "La synthèse",
          "ligne": "Ma synthèse : vos résultats rassemblés sur une seule page.",
          "synthese": "Ma synthèse rassemble, sur une seule page, ce que vous avez trouvé dans Explorer les métiers : le métier retenu, vos envies, vos résultats."
        },
        {
          "t": 8.9,
          "cle": "Ce que les tests ne disent pas",
          "ligne": "Ce que les tests ne disent pas : niveau d’études, ce qui compte pour vous, vos mots.",
          "synthese": "Vous pouvez y ajouter ce que les tests ne disent pas : votre niveau d’études, ce qui compte pour vous en ce moment, vos propres mots."
        },
        {
          "t": 16.3,
          "cle": "Mon parcours",
          "ligne": "Mon parcours : jusqu’à cinq métiers exercés, et ce que vous y avez pratiqué.",
          "synthese": "Dans Mon parcours, vous ajoutez les métiers que vous avez déjà exercés, jusqu’à cinq. Pour chacun, vous cochez ce que vous avez vraiment pratiqué."
        },
        {
          "t": 35.3,
          "cle": "Ce qui vous servirait déjà",
          "ligne": "Ce qui vous servirait déjà, ce qui resterait à construire. Ce n’est pas un CV.",
          "synthese": "L’application montre alors ce qui vous servirait déjà pour une piste, et ce qui resterait à construire. Ce n’est pas un CV : seuls des noms de métiers et de compétences peuvent être lus."
        },
        {
          "t": 46.2,
          "cle": "L’assistant en ligne",
          "ligne": "L’assistant en ligne lit l’ensemble : vous relisez la demande, puis vous collez sa réponse.",
          "synthese": "Si vous le souhaitez, vous demandez à l’assistant en ligne de lire l’ensemble. Vous relisez la demande avant qu’elle parte, puis vous revenez coller sa réponse. Il propose des pistes de réflexion, jamais une note."
        },
        {
          "t": 65.6,
          "cle": "La disquette",
          "ligne": "Garder la synthèse dans la disquette, ou l’imprimer.",
          "synthese": "Enfin, vous pouvez garder votre synthèse dans la disquette, ou l’imprimer. Rien n’est conservé sans votre accord."
        }
      ]
    },
    "ucpm": {
      "essentiel": "Un seul CV de départ, jusqu’à dix métiers visés : un CV, une phrase d’accroche et une lettre pour chacun, sans rien inventer.",
      "duree": 62.1,
      "points": [
        {
          "t": 0.4,
          "cle": "La partie",
          "ligne": "Un CV, plusieurs métiers : un seul CV de départ.",
          "synthese": "Un CV, plusieurs métiers : vous pouvez viser plusieurs métiers, et vous partez d’un seul CV."
        },
        {
          "t": 6,
          "cle": "Deux repères",
          "ligne": "Deux repères : un peu plus long, des choix à faire.",
          "synthese": "En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire."
        },
        {
          "t": 12.5,
          "cle": "Rien n’est inventé",
          "ligne": "Rien n’est inventé : seuls le titre, l’accroche et la lettre changent.",
          "synthese": "Ces propositions n’ajoutent aucune expérience à votre CV. Vos expériences, vos formations et vos compétences restent les mêmes : seuls le titre, l’accroche et la lettre changent d’un métier à l’autre."
        },
        {
          "t": 24.6,
          "cle": "Déposer votre CV",
          "ligne": "Vous déposez votre CV, le personnel masqué. D’autres intitulés, d’autres métiers.",
          "synthese": "Vous déposez votre CV et vous masquez ce qui est personnel. Un assistant en ligne vous propose d’autres intitulés pour votre métier, et d’autres métiers qui utilisent les mêmes compétences."
        },
        {
          "t": 38.4,
          "cle": "Dix métiers au plus",
          "ligne": "Dix métiers au plus. Un CV, une accroche et une lettre par métier.",
          "synthese": "Vous cochez les métiers qui vous intéressent, dix au plus. Puis vous obtenez un CV, une phrase d’accroche et une lettre de motivation pour chacun, côte à côte."
        },
        {
          "t": 49.5,
          "cle": "Avant ou à côté",
          "ligne": "Vous décidez. Pour hésiter d’abord : « Comparer mes pistes ». Sans CV : « Créer un nouveau CV ».",
          "synthese": "Cette partie ne choisit pas un métier à votre place : vous décidez. Si vous hésitez encore entre vos métiers, commencez par Comparer mes pistes. Sans CV, voyez Créer un nouveau CV."
        }
      ]
    }
  };
  racine.RESUMES_VIDEOS = RESUMES_VIDEOS;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { RESUMES_VIDEOS: RESUMES_VIDEOS }; }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
