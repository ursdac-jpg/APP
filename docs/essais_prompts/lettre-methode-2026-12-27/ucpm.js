// « Un CV, plusieurs métiers » : demande actuelle (1) contre variante (2). Personne fictive.
'use strict';
(function () {
  var exp = window.ESSAIS_exp;
  var DOSSIER = { identite: { civilite: 'Mme', prenom: 'Nadia' }, titreCV: 'Agente de service',
    ia: { cv: { profil: 'Cinq ans en EHPAD : chambres, repas, aide au lever.' } },
    experiences: [exp('Agente de service hôtelier', 'EHPAD Les Tilleuls', 'Tulle', '2019', '2024', ['Nettoyage des chambres', 'Service des repas', 'Aide au lever avec les aides-soignantes']),
      exp('Serveuse', 'Brasserie du Marché', 'Tulle', '2016', '2018', ['Service en salle', 'Encaissement'])],
    formations: [{ niveau: 'CAP', intitule: 'Cuisine', annee: '2015' }], permis: { possede: true, categories: ['B'], vehicule: true }, loisirs: ['Jardinage'] };
  var ENTREES = [
    { titre: 'Agente de service hospitalier', accroche: '', objectif: { demarche: 'spontanee', contrat: ['CDI'] } },
    { titre: 'Employée polyvalente de restauration', accroche: '', objectif: { demarche: 'reconversion', ancienType: 'metier', ancienValeur: 'agente de service hôtelier' } }
  ];
  async function construire() {
    window.ESSAIS_poser(DOSSIER);
    var lire = async function (f) { return sansNotesDeVersion(await (await fetch(f, { cache: 'no-store' })).text()).trim(); };
    var voix = await chargerFragmentVoixHumaine(), m = {};
    var actuel = await lire('prompts/ucpm-lettres.md'), nouveau = await lire('docs/essais_prompts/lettre-methode-2026-12-27/ucpm-lettres-variante.md');
    var valeurs = { sexe: 'f', profil: ucpmConstruireProfilValide(ucpmDossierVrai()), cvs: ucpmBlocCvLettres(ENTREES) };
    [['H1', actuel], ['H2', nouveau]].forEach(function (p) { m[p[0]] = ucpmConstruirePromptLettres(p[1].replace(/\{\{VOIX_HUMAINE\}\}/g, function () { return voix; }), valeurs); });
    return { m: m, profil: valeurs.profil };
  }
  window.ESSAIS_UCPM_L = { construire: construire };
})();
