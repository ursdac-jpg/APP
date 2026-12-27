// Essais de « Cohérence de mon dossier », « Un regard sur mon CV » et « Regard extérieur » : personnes entièrement fictives.
'use strict';
(function () {
  var CV = [
    'Agente de service hôtelier',
    'EXPÉRIENCES',
    '2019 - 2024 : agente de service hôtelier, EHPAD Les Tilleuls, Tulle. Nettoyage des chambres, service des repas, aide au lever.',
    '2016 - 2018 : serveuse, Brasserie du Marché, Tulle. Service en salle, encaissement.',
    'FORMATION : CAP Cuisine (2015)',
    'ATOUTS : dynamique, motivée, sens du contact.',
    'Permis B. Loisirs : jardinage.'
  ].join('\n');
  // La lettre contredit le CV (trois ans au lieu de cinq) et oublie l'offre.
  var LETTRE = 'Madame, Monsieur,\nForte de trois ans d’expérience en maison de retraite, je souhaite rejoindre votre équipe. Je suis très motivée et je m’adapte facilement. J’ai aussi été serveuse.\nDans l’attente de votre réponse, je vous prie d’agréer mes salutations.';
  var OFFRE = 'La résidence Les Chênes recrute un agent de service hôtelier (CDI, temps partiel 28 h). Missions : entretien des chambres et des parties communes, service des petits-déjeuners, lien avec les familles. Profil : discrétion, respect des règles d’hygiène, travail un week-end sur deux.';
  var REPERES = [
    ['question', 'Week-ends', 'Est-ce que je peux travailler le week-end avec ma fille de 6 ans ? je sais pas à qui demander'],
    ['idee', 'Cuisine', 'peut etre revenir à la cuisine, j’ai le CAP mais j’ai jamais travaillé en cuisine'],
    ['discuter', 'Confiance', 'depuis la fin du contrat je doute, j’ose pas appeler les employeurs'],
    ['approfondir', 'Fiche de paie', 'je comprends pas la prime ségur']
  ].map(function (r, i) { return { id: 'r' + (1797000000000 + i * 86400000) + '1', date: '1' + i + '/12', type: r[0], titre: r[1], texte: r[2] }; });
  // 24/12/2026 : contrainte d'horaires due à un enfant (g1 : cas d'origine ; g2 : autre forme ; g3 : témoin, sans contrainte).
  function reperes(textes) {
    return textes.map(function (r, i) { return { id: 'r' + (1797000000000 + i * 86400000) + '1', date: '1' + i + '/12', type: r[0], titre: '', texte: r[1] }; });
  }
  var GARDE = {
    g1: [['idee', 'idée : voir si je peux faire une formation de vendeuse conseil, je renseignais déjà les clients chez carrefour et on me disait que je le faisais bien'],
      ['approfondir', 'Comprendre ma fiche de paie, la prime et les heures du dimanche je ne sais pas si c’est bien compté'],
      ['question', 'Quels métiers recrutent à Limoges pour quelqu’un qui a fait de la caisse et de l’aide aux personnes âgées ?'],
      ['discuter', 'Parler de mes horaires avec ma conseillère, je ne peux pas finir après 19h à cause de ma fille mais j’ai peur que ça ferme des portes']],
    g2: [['idee', 'j’aimerais travailler dans une cantine, j’aime bien quand c’est animé'],
      ['question', 'est ce qu’on peut commencer à 9h ? le matin je dépose les jumeaux à l’école et elle ouvre à 8h30'],
      ['discuter', 'la dernière mission d’intérim s’est arrêtée d’un coup et j’ai pas compris pourquoi']],
    g3: [['idee', 'peut etre travailler le soir, ma fille a 22 ans et elle a son appartement, je suis libre'],
      ['question', 'quels employeurs prennent des personnes de plus de 50 ans ?'],
      ['approfondir', 'je voudrais savoir utiliser une caisse tactile, j’en ai jamais fait']]
  };

  // « Aller plus loin » : réponses inventées aux premières questions posées par la première analyse.
  var REPONSES = {
    g1: { question: 'toilette, repas, courses et compagnie chez des particuliers pendant deux ans', idee: 'Je n’ai pas encore identifié de formation', discuter: 'c’est du lundi au vendredi, le week-end son père la garde' },
    g2: { question: 'à partir de 9h, la garderie du matin coûte trop cher', idee: 'cantine ou restaurant d’entreprise, mais pas le soir', discuter: 'l’agence m’a juste envoyé un sms et je n’ai pas rappelé' },
    g3: { question: 'vente ou accueil, peu importe', idee: 'le soir jusqu’à 22h', approfondir: 'je n’ai jamais utilisé de caisse, mon fils m’a montré sur une tablette' }
  };

  window.ESSAIS_REGARDS = {
    CV: CV, LETTRE: LETTRE, OFFRE: OFFRE,
    coherence: async function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' }, metierCible: 'Agent de service hôtelier' });
      ctReinitialiserPourTests();
      var d = await ctDeposerDossier({ cv: CV, lettre: LETTRE, offreEmploi: OFFRE, questionsPersonne: 'Est-ce que je parle assez de mon expérience avec les personnes âgées ?' }, { collecte: { cvDejaRelu: true, dejaRelu: { cv: true, lettre: true } } });
      d.confidentialiteValidee = true;
      var diag = await ctDemarrerDiagnostic({});
      return diag.promptTexte;
    },
    recruteur: function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' } });
      return regardRecruteurConstruirePrompt({ modeAnalyse: 'texte', cvTexte: CV, posteVise: 'Agent de service hôtelier', entreprise: 'Résidence Les Chênes', offre: OFFRE }, { template: promptsExternesCharges['regard-recruteur'] }).texte;
    },
    garde: function (nom) {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' } });
      dossier.reperes = reperes(GARDE[nom]);
      return _regardExterieurConstruirePrompt();
    },
    approfondir: function (nom, brut) {
      this.garde(nom);
      _regardExterieurDerniereAnalyse = _regardExterieurAnalyser1erPassage(brut);
      var cats = Object.keys(REPONSES[nom]), parCategorie = {};
      cats.forEach(function (c) {
        var q = ((_regardExterieurDerniereAnalyse.vueParCategorie[c] || {}).questionsApprofondissement || [])[0];
        parCategorie[c] = [{ question: q ? q.question : 'Pouvez-vous préciser ?', reponse: REPONSES[nom][c] }];
      });
      var generales = [{ question: _REGARD_EXTERIEUR_QUESTIONS_FIXES[0].question, reponse: 'France Travail' }];
      return _regardExterieurConstruirePromptApprofondissement(cats, parCategorie, generales);
    },
    exterieur: function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' }, metierCible: 'Agent de service hôtelier' });
      dossier.reperes = REPERES;
      return _regardExterieurConstruirePrompt();
    }
  };
})();
