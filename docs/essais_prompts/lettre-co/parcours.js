// Rejoue « Écrire ma lettre de motivation avec l'assistant » dans le navigateur, avec une personne fictive, comme le ferait quelqu'un (vrais clics).
//   const s = document.createElement('script'); s.src = '/docs/essais_prompts/lettre-co/parcours.js'; document.head.appendChild(s);
// Puis : await ESSAIS_LETTRE_CO.preparer()  -> jusqu'au choix de l'assistant
//        await ESSAIS_LETTRE_CO.message()   -> le message copié pour l'assistant
//        await ESSAIS_LETTRE_CO.coller(reponse) -> colle la réponse et ouvre la lettre
(function () {
  var CV = 'Sandrine Morel\n06 12 34 56 78\nsandrine.morel@exemple.fr\n87000 Limoges\n\nEmployée libre service - Carrefour Limoges, 2021-2025\n- mise en rayon, rotation des dates\n- encaissement\n- accueil et renseignement des clients\nAgent de service - EHPAD Les Tilleuls, 2018-2020\n- entretien des chambres\n- distribution des repas\nCAP Vente, 2017\nPermis B';
  var erreurs = [];
  window.addEventListener('error', function (e) { erreurs.push(e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { erreurs.push('promesse : ' + String(e.reason && e.reason.stack || e.reason)); });
  var attendre = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var manques = [];
  async function clic(texte) {
    var b = Array.prototype.filter.call(document.querySelectorAll('button,[role=button],a'), function (x) { return x.offsetParent && x.innerText.trim().replace(/\n/g, ' ').indexOf(texte) !== -1; }).pop();
    if (!b) { manques.push(texte); return false; }
    b.click(); await attendre(900); return true;
  }
  function saisir(id, valeur) {
    var z = document.getElementById(id);
    if (!z) { manques.push('#' + id); return; }
    z.value = valeur; z.dispatchEvent(new Event('input', { bubbles: true })); z.dispatchEvent(new Event('change', { bubbles: true }));
  }
  async function preparer() {
    manques = [];
    naviguerVers('accueil'); await attendre(500); ouvrirModuleCoLettre(); await attendre(800);
    await clic('Écrire ma lettre de motivation'); await clic('Coller le texte'); saisir('depotPageTexte', CV);
    await clic('Relire et masquer'); await clic('Retirer toutes les informations'); await clic('Utiliser ce prénom'); await clic('💾 Enregistrer');
    await clic('Candidature spontanée Préparer'); await clic('Un métier précis'); saisir('rechercheMetierCibleInput', 'Vendeur en magasin'); await attendre(600);
    await clic('Valider « Vendeur'); await clic('Commerce et vente Par'); await clic('Choisir ce domaine');
    await clic('Je m’adresse à une entreprise précise'); saisir('ciblageEntreprise', 'Intersport Limoges');
    await clic('CDI'); await clic('En recherche d’emploi'); await clic('Employé'); await clic('Continuer'); await attendre(1500);
    return { manques: manques, erreurs: erreurs };
  }
  async function message() {
    var copie = null;
    try { navigator.clipboard.writeText = async function (t) { copie = t; }; } catch (e) { /* presse-papiers non modifiable */ }
    window.open = function () { return { focus: function () {}, closed: false }; };
    await clic('Aller sur ChatGPT'); await clic('Je comprends, continuer'); await attendre(13000);
    return copie;
  }
  async function coller(reponse) {
    await clic('Je suis de retour'); await clic('Coller à la main'); await attendre(500);
    var z = Array.prototype.filter.call(document.querySelectorAll('textarea'), function (x) { return x.offsetParent; })[0];
    if (!z) { manques.push('zone de collage'); return { manques: manques, erreurs: erreurs }; }
    z.value = reponse; z.dispatchEvent(new Event('input', { bubbles: true }));
    await clic('Vérifier ce texte'); await clic('Voir ma lettre'); await attendre(2500);
    return { manques: manques, erreurs: erreurs };
  }
  window.ESSAIS_LETTRE_CO = { CV: CV, preparer: preparer, message: message, coller: coller, clic: clic, saisir: saisir, erreurs: erreurs };
})();
