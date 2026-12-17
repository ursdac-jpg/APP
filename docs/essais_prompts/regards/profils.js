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
  window.ESSAIS_REGARDS = {
    CV: CV, LETTRE: LETTRE, OFFRE: OFFRE,
    coherence: async function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' }, metierCible: 'Agent de service hôtelier' });
      ctReinitialiserPourTests();
      var d = await ctDeposerDossier({ cv: CV, lettre: LETTRE, offreEmploi: OFFRE, questionsPersonne: 'Est-ce que je parle assez de mon expérience avec les personnes âgées ?' }, { collecte: { cvDejaRelu: true, dejaRelu: true } });
      d.confidentialiteValidee = true;
      var diag = await ctDemarrerDiagnostic({});
      return diag.promptTexte;
    },
    recruteur: function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' } });
      return regardRecruteurConstruirePrompt({ modeAnalyse: 'texte', cvTexte: CV, posteVise: 'Agent de service hôtelier', entreprise: 'Résidence Les Chênes', offre: OFFRE }, { template: promptsExternesCharges['regard-recruteur'] }).texte;
    },
    exterieur: function () {
      window.ESSAIS_poser({ identite: { civilite: 'Mme' }, metierCible: 'Agent de service hôtelier' });
      dossier.reperes = REPERES;
      return _regardExterieurConstruirePrompt();
    }
  };
})();
