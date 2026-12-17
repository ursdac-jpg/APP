// Aide commune aux essais des demandes (chantier consignes 967-968) : personnes entièrement fictives.
// Se charge dans la page de l'application (balise script) : les messages sont construits par le code réel.
'use strict';
(function () {
  // La fiche vierge est gardée sur la page : chaque profil repart de zéro.
  window.ESSAIS_FICHE_VIERGE = window.ESSAIS_FICHE_VIERGE || JSON.stringify(dossier);
  window.ESSAIS_poser = function (profil) {
    var vierge = JSON.parse(window.ESSAIS_FICHE_VIERGE);
    Object.keys(dossier).forEach(function (k) { if (!(k in vierge)) { delete dossier[k]; } });
    Object.keys(vierge).forEach(function (k) { dossier[k] = vierge[k]; });
    Object.keys(profil).forEach(function (k) {
      dossier[k] = (k === 'identite') ? Object.assign({}, vierge.identite, profil.identite) : JSON.parse(JSON.stringify(profil[k]));
    });
    return dossier;
  };
  window.ESSAIS_exp = function (poste, entreprise, lieu, dateDebut, dateFin, missions) {
    return { poste: poste, entreprise: entreprise, lieu: lieu, dateDebut: dateDebut, dateFin: dateFin, missions: missions };
  };
  // Envoie les messages vers la page de l'assistant (ils y sont rangés dans localStorage).
  window.ESSAIS_partir = function (messages) {
    location.href = 'https://chatgpt.com/robots.txt#essais=' + encodeURIComponent(JSON.stringify(messages));
  };
})();
