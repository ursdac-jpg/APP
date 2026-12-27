// Lettre écrite avec le CV (« Candidature express ») : demande actuelle (1) contre variante (2). Personnes fictives.
'use strict';
(function () {
  var CAS = {
    F: {
      cv: 'Nadia Robin\nAgente de service hôtelier - EHPAD Les Tilleuls, Tulle (2019 - 2024)\n- Nettoyage des chambres\n- Service des repas\n- Aide au lever avec les aides-soignantes\nServeuse - Brasserie du Marché, Tulle (2016 - 2018)\n- Service en salle\n- Encaissement\nCAP Cuisine, 2015',
      offre: 'Net Service recherche un agent d’entretien (H/F) pour des bureaux à Tulle, le soir de 18 h à 21 h. Nettoyage des bureaux et des sanitaires, vidage des corbeilles, respect des consignes d’utilisation des produits. Travail en autonomie et discrétion attendus.',
      moment: 'un matin jai vu quun produit sur mon chariot netait pas celui pour les sols des chambres, je lai dit a ma responsable avant que quelqun lutilise'
    },
    G: {
      cv: 'Bruno Vidal\nMaçon - BTP Mons, Brive (2008 - 2024)\n- Montage de murs\n- Conduite du camion benne jusqu’aux chantiers\n- Chargement et déchargement du matériel\nCAP Maçonnerie, 2007\nPermis B, véhicule personnel\nPêche',
      offre: 'Transports Valade (Tulle) recherche un chauffeur-livreur (H/F) permis B pour des tournées en Corrèze : chargement du véhicule le matin, livraison chez les particuliers et les artisans, signature des bons, contact avec les clients. Première expérience de conduite souhaitée.',
      moment: ''
    }
  };
  async function construire() {
    var t = await (await fetch('docs/essais_prompts/lettre-methode-2026-12-27/extraction-cv-lettre-variante.md', { cache: 'no-store' })).text();
    var v = sansNotesDeVersion(t).trim(), m = {};
    Object.keys(CAS).forEach(function (k) {
      var c = CAS[k], suite = c.cv + '\n\n' + CMA_REPERE_OFFRE + '\n' + c.offre, ap = sectionMomentRaconte(c.moment);
      if (ap) { suite += '\n\n' + ap; }
      var base = promptCache('extraction-cv', suite);
      m[k + '1'] = promptCache('extraction-cv-preambule', promptCache('extraction-cv-lettre', base));
      m[k + '2'] = promptCache('extraction-cv-preambule', v + '\n\n' + base);
    });
    return m;
  }
  window.ESSAIS_EXPRESS = { construire: construire };
})();
