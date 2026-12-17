/* ============================================================
   Module « Un CV, plusieurs métiers » : PAGE 1 « Mon CV ».
   Déposer le CV EN PAGE avec la brique commune htmlDepotCVEnPage (data/metiers.js : dépôt, lecture, relecture et masquage dans le point 1, plus aucune fenêtre, consigne 28),
   puis premier passage avec l'assistant : les métiers proches (prompt prompts/ucpm-metiers.md, version 5, testée).
   Règle de Denis (2026-10-10), remplacée le 2026-10-30 par la consigne 28 : plus aucune fenêtre, tout se fait dans la page. Si la personne change de CV sans valider le nouveau, le dernier CV validé reste en place (l'état n'est changé qu'à la validation).
   La page se termine quand la réponse est lue : on passe à la page 2 (la synthèse et le choix des métiers).
   Composants communs réutilisés : voir passageAssistant.js.
   ============================================================ */

// Les quatre temps expliqués dans le choix de l'assistant, pour ce passage.
var UCPM_ETAPES_CHOIX_METIERS = [
  { titre: 'Copie', detail: 'Le texte de votre CV, une fois masqué, est copié automatiquement avec la demande. Vous n’avez rien à écrire.' },
  { titre: 'Propositions', detail: 'L’assistant résume votre CV, propose d’autres noms pour votre métier et d’autres métiers qui utilisent les mêmes compétences.' },
  { titre: 'Vous collez', detail: 'Vous copiez sa réponse avec son bouton « Copier » et vous la collez ici, en une seule fois.' },
  { titre: 'Votre choix', detail: 'Vous cochez les métiers qui vous intéressent. Rien n’est ajouté à votre CV : ce sont seulement des pistes.' }
];

// Charge un des prompts du module : celui que l'application a déjà chargé au démarrage, sinon un chargement direct (ouverture rapide de la page).
function ucpmChargerPrompt(cle, fichier) {
  var deja = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges) ? promptsExternesCharges[cle] : null;
  if (deja) { return Promise.resolve(deja); }
  if (typeof fetch !== 'function') { return Promise.reject(new Error('chargement du prompt indisponible')); }
  return fetch('prompts/' + fichier, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) { throw new Error('prompt introuvable : ' + fichier); }
    return r.text();
  }).then(function (t) {
    var texte = String(t || '');
    if (typeof sansNotesDeVersion === 'function') { texte = sansNotesDeVersion(texte); }
    texte = texte.trim();
    if (!texte) { throw new Error('prompt vide : ' + fichier); }
    if (texte.indexOf('{{VOIX_HUMAINE}}') === -1) { return texte; }
    // Fragment commun « voix humaine » (prompts/_voix-humaine.md) : celui déjà chargé par l'application, sinon chargé ici ; s'il manque, le repère disparaît.
    var fragment = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges) ? promptsExternesCharges['voix-humaine'] : '';
    var pret = fragment ? Promise.resolve(fragment) : fetch('prompts/_voix-humaine.md', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
    return pret.then(function (f) { return texte.replace(/\{\{VOIX_HUMAINE\}\}/g, function () { return String(f || '').trim(); }); });
  });
}

// Empreinte du CV envoyé : la réponse gardée date-t-elle d'avant un changement du CV ? (consigne 728)
function _ucpmP1Empreinte(etat) {
  return (typeof retourReponseEmpreinte === 'function') ? retourReponseEmpreinte([etat.texteCV]) : '';
}
function ucpmP1Situation(etat) {
  return (typeof retourReponseSituation === 'function') ? retourReponseSituation(!!etat.reponseMetiers, etat.metiersEmpreinte, _ucpmP1Empreinte(etat)) : '';
}

// Configuration du premier passage (passageAssistant.js).
function _ucpmConfigPassageMetiers(etat) {
  return {
    dejaRecu: etat.reponseMetiers ? {
      suite: 'Vos métiers actuels sont gardés. La nouvelle réponse ajoute ses propositions : ceux que vous avez cochés ou écrits restent.',
      garder: function () { etat.p1Vue = 'depot'; ucpmRendrePage(); }
    } : null,
    idSuffixe: 'UcpmMetiers',
    etapes: UCPM_ETAPES_CHOIX_METIERS,
    texteConfidentialite: 'Seul le texte de votre CV, une fois masqué, est envoyé : votre nom, votre téléphone et votre adresse ne partent pas.',
    recapHtml:
      '<div class="cv-section recap-contexte-envoi mb-3">' +
      '<p class="mb-1"><strong>&#128203; Ce qui va être envoyé</strong></p>' +
      '<ul class="mb-0" style="padding-left:1.25rem;"><li>Le texte de votre CV, <strong>relu et masqué</strong>.</li>' +
      '<li>La demande : résumer votre CV et proposer d’autres noms pour votre métier et d’autres métiers proches.</li></ul></div>',
    construireTexte: function () {
      etat.metiersEmpreinteEnvoi = _ucpmP1Empreinte(etat);
      return ucpmChargerPrompt('ucpm-metiers', 'ucpm-metiers.md').then(function (modele) {
        return ucpmConstruirePromptMetiers(modele, { cv: etat.texteCV });
      });
    },
    module: { libelleSuite: 'Voir les métiers', quoi: 'L’assistant vient de lire votre CV et de proposer des intitulés et des métiers proches.',
      pourquoi: 'Un même CV peut mener à plusieurs métiers : vous voyez ceux qui vous ressemblent.', verif: 'regardez que les métiers proposés vous ressemblent. Vous pourrez en retirer ou en ajouter à l’étape suivante.' },
    verifier: function (texte) { return !!ucpmLireReponseMetiers(texte).succes; },
    importer: function (texte) {
      var r = ucpmLireReponseMetiers(texte);
      if (r.succes) {
        ucpmCompleterListes(etat, r.valeurs);   // les choix déjà faits à la page 2 restent
        etat.reponseMetiers = r.valeurs;
        etat.metiersEmpreinte = etat.metiersEmpreinteEnvoi || _ucpmP1Empreinte(etat);
        if (typeof trackEvenement === 'function') {
          trackEvenement('ucpm_metiers_lus', { intitules: r.valeurs.intitulesMemeMetier.length, metiers: r.valeurs.autresMetiers.length });
        }
      }
      return r;
    },
    apresSucces: function () { etat.p1Vue = 'depot'; ucpmAllerPage(2); }
  };
}

// Échappement du contenu d'un <textarea> (pas d'attribut).
function echapperTexteUcpm(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Dépôt du CV EN PAGE (brique htmlDepotCVEnPage) : le texte n'est gardé qu'une fois relu et enregistré ; tant que la personne n'a pas enregistré,
// le CV précédent reste en place avec tout ce qui en découle.
function _ucpmDepotCfg(etat) {
  return {
    cle: 'ucpm',
    titreDocument: 'CV',
    avecIdentite: true,
    fait: !!(etat.cvRelu && String(etat.texteCV || '').trim()),
    nomFait: etat.cvNom || '',
    texteFait: etat.texteCV || '',
    intro: etat.reponseMetiers
      ? 'Si vous enregistrez un autre CV, les métiers déjà reçus restent : vous pourrez en demander de nouveaux. Tant que vous n’enregistrez pas, votre CV actuel reste en place.'
      : '',
    rerender: ucpmRendrePage,
    onDocumentPrepare: function (res) {
      var valeur = res && (res.valeur != null ? res.valeur : res.texte);
      if (typeof valeur === 'string' && valeur.trim()) {
        var change = valeur !== etat.texteCV;
        // La réponse déjà reçue reste ; elle sera seulement signalée comme datant d'avant ce changement.
        if (change && etat.reponseMetiers && !etat.metiersEmpreinte) { etat.metiersEmpreinte = _ucpmP1Empreinte(etat); }
        etat.texteCV = valeur;
        etat.cvNom = (res && res.nomFichier) ? String(res.nomFichier) : '';
        etat.cvRelu = true;
        if (change) { ucpmPassageReinitialiser(etat, 'metiers'); }
        if (typeof trackEvenement === 'function') { trackEvenement('ucpm_cv_depose'); }
      }
      ucpmRendrePage();
    }
  };
}

// ---------------- Vue 'depot' : les deux cartes ----------------

function _ucpmHtmlP1Depot(etat) {
  var pret = !!(etat.cvRelu && String(etat.texteCV || '').trim());
  var carte1 = (typeof htmlDepotCVEnPage === 'function') ? htmlDepotCVEnPage(_ucpmDepotCfg(etat)) : '';
  var recu = !!etat.reponseMetiers;
  var situation = ucpmP1Situation(etat);
  var carte2 = (situation === 'perimee' ? htmlRetourReponseDemande({ situation: 'perimee', quoi: 'votre CV' }) : '') +
    '<p>L’assistant lit votre CV masqué. Il vous propose d’autres noms pour votre métier, et d’autres métiers qui utilisent les mêmes compétences. Vous choisirez ensuite : il ne décide rien à votre place.</p>' +
    (recu
      ? '<p class="mb-2"><strong>&#9989; Les métiers sont reçus.</strong> Cliquez sur « Continuer » en bas de page, ou refaites la demande.</p>' +
        '<button type="button" class="btn btn-outline-secondary" id="btnUcpmRefaireMetiers">Refaire la demande</button>'
      // Un seul « Continuer » : celui de la barre du bas (règle du 19/10/2026, demande de Denis le 26/10/2026). Pas de bouton dans la page.
      : (pret ? '<p class="mb-0 text-muted">Cliquez sur « Continuer » en bas de page pour envoyer votre CV masqué à l’assistant.</p>'
              : '<p class="mb-0 text-muted">Déposez d’abord votre CV : le bouton « Continuer » en bas de page s’activera.</p>'));
  return '<div class="cv-section"><h4>&#128196; 1. Déposer mon CV</h4>' + carte1 + '</div>' +
    '<div class="cv-section"><h4>&#129517; 2. Demander à l’assistant les métiers proches</h4>' + carte2 + '</div>';
}

ucpmEnregistrerPage(1, {
  rendre: function (etat) {
    if (etat.p1Vue === 'passage') { return ucpmPassageRendre(etat, 'metiers', _ucpmConfigPassageMetiers(etat)); }
    return _ucpmHtmlP1Depot(etat);
  },
  cabler: function (etat) {
    if (etat.p1Vue === 'passage') { ucpmPassageCabler(etat, 'metiers', _ucpmConfigPassageMetiers(etat)); return; }
    if (typeof cablerDepotCVEnPage === 'function') { cablerDepotCVEnPage(_ucpmDepotCfg(etat)); }
    var refaire = document.getElementById('btnUcpmRefaireMetiers');
    if (refaire) {
      refaire.addEventListener('click', function () {
        etat.p1Vue = 'passage'; ucpmPassageReinitialiser(etat, 'metiers'); ucpmRendrePage();   // rien n'est effacé : pas de fenêtre à confirmer
      });
    }
  },
  // « Retour » : recule d'une vue du passage ; au début du passage, revient au dépôt ; au dépôt, quitte vers la présentation (géré par index.js).
  retour: function (etat) {
    if (etat.p1Vue !== 'passage') { return false; }
    if (ucpmPassageRetour(etat, 'metiers')) { return true; }
    etat.p1Vue = 'depot';
    ucpmRendrePage();
    return true;
  },
  // « Continuer » de la barre du bas : CV prêt et métiers pas encore reçus = envoyer le CV à l'assistant (ouvre le passage) ; métiers reçus = page 2. « Refaire la demande » reste dans la page.
  // Métiers déjà reçus : « Continuer » reste ouvert même pendant une nouvelle demande (consigne 728).
  peutContinuer: function (etat) {
    if (etat.p1Vue === 'passage') { return !!etat.reponseMetiers && ucpmPassageVue(etat, 'metiers') === 'choix'; }
    return !!etat.reponseMetiers || !!(etat.cvRelu && String(etat.texteCV || '').trim());
  },
  raisonBlocage: function (etat) {
    if (!(etat.cvRelu && String(etat.texteCV || '').trim())) { return 'Déposez votre CV pour continuer.'; }
    return 'Demandez les métiers à l’assistant et collez sa réponse pour continuer.';
  },
  continuer: function (etat) {
    if (etat.reponseMetiers) { etat.p1Vue = 'depot'; ucpmPassageReinitialiser(etat, 'metiers'); ucpmAllerPage(2); return; }
    etat.p1Vue = 'passage'; ucpmPassageReinitialiser(etat, 'metiers'); ucpmRendrePage();
  }
});
