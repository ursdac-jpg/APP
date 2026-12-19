// Rejoue « Lettre et entretien en version rapide » avec une personne fictive (Karim Bensaïd, préparateur de commandes, réponse à une offre Lidl).
// Dans l'application : charger ce fichier, puis await ESSAIS_LETTRE_R.preparer() ; await ESSAIS_LETTRE_R.lireCv() ; la suite se lit à l'écran.
(function () {
  var absents = [];
  function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function clic(debut) {
    var e = Array.prototype.filter.call(document.querySelectorAll('button,[role=button],label,a,h2,h3,span,div'), function (x) { return x.offsetParent && x.innerText && x.innerText.trim().replace(/\s+/g, ' ').indexOf(debut) === 0; });
    if (!e.length) { absents.push(debut); return false; }
    e[e.length - 1].click(); await attendre(1200); return true;
  }
  function saisir(id, v) { var e = document.getElementById(id); if (!e) { absents.push(id); return; } e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
  function zone() { var z = Array.prototype.filter.call(document.querySelectorAll('textarea'), function (x) { return x.offsetParent; }); return z[z.length - 1]; }
  var CV = ['Karim Bensaïd', '12 rue des Tilleuls, 87000 Limoges', '06 98 76 54 32', 'karim.bensaid@exemple.fr', '', 'PROFIL', 'Préparateur de commandes, titulaire du CACES 1, à la recherche d’un poste en logistique.', '', 'EXPÉRIENCE', 'Préparateur de commandes - Entrepôt Leclerc, Limoges (2022 - 2026)', '- Préparation de commandes avec scanner', '- Filmage et étiquetage des palettes', '- Contrôle des colis avant expédition', 'Manutentionnaire - Intérim (2020 - 2021)', '- Déchargement de camions', '- Rangement en réserve', '', 'FORMATION', 'CAP Opérateur logistique (2019)', 'CACES R489 catégorie 1 (2022)', '', 'CENTRES D’INTÉRÊT', 'Football en club, bricolage'].join('\n');
  var OFFRE = 'Lidl recrute un préparateur de commandes (H/F) pour son entrepôt de Limoges. Missions : préparer les commandes à la voix, filmer les palettes, contrôler les références, respecter les règles de sécurité. CACES 1 exigé. CDD de 6 mois évolutif vers un CDI. Horaires en 2x8. Poste à pourvoir rapidement.';
  var LECTURE = { identite: {}, experiences: [
    { poste: 'Préparateur de commandes', entreprise: 'Entrepôt Leclerc', lieu: 'Limoges', dateDebut: '2022', dateFin: '2026', missions: ['Préparation de commandes avec scanner', 'Filmage et étiquetage des palettes', 'Contrôle des colis avant expédition'] },
    { poste: 'Manutentionnaire', entreprise: 'Intérim', dateDebut: '2020', dateFin: '2021', missions: ['Déchargement de camions', 'Rangement en réserve'] }],
    formations: [{ intitule: 'CAP Opérateur logistique', annee: '2019' }], certifications: ['CACES R489 catégorie 1 (2022)'], loisirs: ['Football en club', 'Bricolage'] };
  async function preparer() {
    await clic('Mes documents'); await clic('Lettre et entretien en version rapide'); await clic('Déposer mon CV'); await clic('Coller le texte');
    var z = zone(); z.value = CV; z.dispatchEvent(new Event('input', { bubbles: true })); await clic('Relire et masquer ce texte');
    await clic('✕ Retirer toutes les informations sensibles'); z = zone(); z.value = z.value.replace(/^Karim Bensaïd\n12 rue des Tilleuls, *\n/, ''); z.dispatchEvent(new Event('input', { bubbles: true }));
    await clic('💾 Enregistrer'); await clic('CHEMIN 1'); await clic('Répondre à une offre');
    saisir('rechercheMetierCibleInput', 'Préparateur de commandes'); await attendre(900);
    var p = Array.prototype.filter.call(document.querySelectorAll('[data-metier-cible-direct]'), function (x) { return x.offsetParent && x.getAttribute('data-metier-cible-direct') === 'Préparateur de commandes'; })[0];
    if (p) { p.click(); await attendre(900); } else { absents.push('métier'); }
    saisir('ciblageEntreprise', 'Lidl'); saisir('ciblageOffre', OFFRE); await attendre(900); await clic('Continuer →');
    return absents;
  }
  async function lireCv() {
    navigator.clipboard.writeText = async function () {}; window.open = function () { return { focus: function () {}, closed: false }; };
    await clic('Aller sur ChatGPT'); await clic('Je comprends, continuer'); await attendre(13000);
    await clic('Je suis de retour'); await clic('✍ Coller à la main'); await attendre(500);
    var z = zone(); z.value = '```json\n' + JSON.stringify(LECTURE) + '\n```'; z.dispatchEvent(new Event('input', { bubbles: true }));
    await clic('Vérifier ce texte'); await clic('Vérifier mes informations'); await attendre(2500);
    return absents;
  }
  window.ESSAIS_LETTRE_R = { preparer: preparer, lireCv: lireCv, clic: clic, saisir: saisir, zone: zone, absents: absents };
})();
