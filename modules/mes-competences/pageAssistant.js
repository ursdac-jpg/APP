/* ============================================================
   Module « Découvrir mes compétences » : écran 2, « L'assistant en ligne », (les écrans 3 et 4 sont pageRelecture.js et pageDocument.js).
   Le passage avec l'assistant (choisir, « chez l'assistant », coller la réponse) est celui de modules/un-cv-plusieurs-metiers/passageAssistant.js,
   généralisé le 26/10/2026 (options rerendre, attrAssistant, idErreur, nomSuivi) : AUCUNE copie. La réponse n'est jamais montrée : elle passe par le filet (filet.js).
   ============================================================ */

var MESCOMP_ETAPES_CHOIX = [
  { titre: 'Copie', detail: 'Le message est copié automatiquement : vos documents relus et la consigne de l’outil. Rien à écrire vous-même.' },
  { titre: 'Chez l’assistant', detail: 'Vous collez le message et vous attendez sa réponse.' },
  { titre: 'Retour ici', detail: 'Vous copiez toute sa réponse et vous la collez dans cette page.' },
  { titre: 'Votre relecture', detail: 'Vous relisez chaque ligne. Rien n’est gardé avant que vous le décidiez.' }
];

function _mesCompRecapEnvoi(etat) {
  var c = mesCompDocumentsCompter(etat.documents);
  var morceaux = [];
  if (c.cv) { morceaux.push(c.cv + (c.cv > 1 ? ' CV' : ' CV')); }
  if (c.lettreMotivation) { morceaux.push(c.lettreMotivation + ' lettre' + (c.lettreMotivation > 1 ? 's' : '') + ' de motivation'); }
  if (c.recommandation) { morceaux.push(c.recommandation + ' lettre' + (c.recommandation > 1 ? 's' : '') + ' de recommandation'); }
  var niveau = etat.niveau === 'auto' ? 'l’outil propose' : MESCOMP_NIVEAUX_CHOIX.filter(function (n) { return n.id === etat.niveau; })[0].libelle.toLowerCase();
  return '<div class="small mb-2" style="background:var(--accent-bg-subtle);border-radius:8px;padding:.5rem .8rem;text-align:left;"><strong>Ce qui va partir</strong> : ' +
    morceaux.join(', ') + ' (relus et masqués par vous). Niveau du poste : ' + niveau + '.</div>';
}

function _mesCompDocumentsDEnvoi(etat) { return mesCompDocumentsPourEnvoi(etat.documents); }

// ---------- Revenir après une réponse (consigne 728, brique modules/retour-reponse/) ----------

var _mesCompNouvelleDemande = false;          // la personne a demandé à refaire une demande alors que sa réponse est là
var _mesCompArrivee = null;                   // nouvelle réponse en attente de son accord (état construit à partir d'elle)
var _mesCompColle = { premier: '', second: '' };   // réponse collée et lisible, pas encore validée : remise si la page est quittée

function _mesCompOublierRetour() {
  _mesCompNouvelleDemande = false;
  _mesCompArrivee = null;
  _mesCompColle = { premier: '', second: '' };
}
// Ce qui a servi à demander : les documents envoyés et le niveau choisi.
function _mesCompEmpreinte(etat) { return retourReponseEmpreinte([JSON.stringify(_mesCompDocumentsDEnvoi(etat)), etat.niveau]); }
function _mesCompSituation(etat) { return retourReponseSituation(etat.lignes.length > 0, etat.empreinte, _mesCompEmpreinte(etat)); }
function _mesCompRetour(etat) {
  return { situation: _mesCompSituation(etat), nouvelleDemande: _mesCompNouvelleDemande, quoi: 'vos documents ou le niveau du poste',
    suite: 'Vos choix actuels sont gardés tant que la nouvelle réponse n’est pas arrivée.' };
}
function _mesCompAccepter(neuf) {
  _mesCompEtat = mesCompReprendreChoix(mesCompOuvrir(), neuf).etat;
  _mesCompNouvelleDemande = false;
  _mesCompArrivee = null;
  _mesCompSousOuverts = {};
}

// Le prompt chargé (voix humaine déjà insérée par l'application) devient le message à copier.
function _mesCompConstruireTexte() {
  var etat = mesCompOuvrir();
  var prompt = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges && promptsExternesCharges.mesCompetences) || '';
  if (!prompt) { return Promise.reject(new Error('prompt absent')); }
  etat.empreinteEnvoi = _mesCompEmpreinte(etat);   // notée au moment de la demande
  _mesCompColle.premier = '';
  return Promise.resolve(mesCompConstruireMessage(mesCompNettoyerPrompt(prompt), _mesCompDocumentsDEnvoi(etat), etat.niveau));
}

// Lecture de la réponse collée : jamais affichée telle quelle, seul le filet décide de ce qui est gardé.
function _mesCompImporter(texte) {
  var etat = mesCompOuvrir();
  var f = MesCompFilet.filtrerReponse(texte, _mesCompDocumentsDEnvoi(etat));
  if (!f.ok) {
    return { succes: false, coupe: f.fatale === 'coupee', erreur: f.fatale === 'coupee' ? 'La réponse s’arrête avant la fin.' : 'Cette réponse n’a pas pu être lue.' };
  }
  if (f.vide) { return { succes: false, erreur: 'Ces documents ne permettent pas encore de relever une compétence. Essayez avec un autre document, ou « À partir de mon récit ».' }; }
  if (!f.competences.length) { return { succes: false, erreur: 'Aucune ligne n’a pu être gardée avec certitude.' }; }
  var neuf = mesCompIntegrerPremierPassage(etat, f);
  neuf.empreinte = etat.empreinteEnvoi || _mesCompEmpreinte(etat);
  _mesCompColle.premier = '';
  // Jamais remplacer sans accord ce que la personne avait fait : on demande seulement si quelque chose serait perdu.
  if (mesCompReprendreChoix(etat, neuf).perdus) { _mesCompArrivee = neuf; } else { _mesCompAccepter(neuf); }
  return { succes: true };
}

function _mesCompConfigPassage() {
  var etat = mesCompOuvrir();
  return {
    idSuffixe: 'McPremier',
    rerendre: mesCompRendrePage,
    attrAssistant: 'data-assistant-mc',
    idErreur: 'mcErreurChoixIA',
    nomSuivi: 'mes_competences',
    recapHtml: _mesCompRecapEnvoi(etat),
    etapes: MESCOMP_ETAPES_CHOIX,
    texteConfidentialite: 'Seuls vos documents relus et masqués partent chez l’assistant : ni votre nom, ni votre adresse, ni votre téléphone.',
    avantEnvoi: function () {
      var prompt = (typeof promptsExternesCharges !== 'undefined' && promptsExternesCharges && promptsExternesCharges.mesCompetences) || '';
      if (!prompt) { return ''; }
      return mesCompMessageTropLong(mesCompConstruireMessage(mesCompNettoyerPrompt(prompt), _mesCompDocumentsDEnvoi(etat), etat.niveau))
        ? 'Vos documents sont trop longs pour un seul envoi. Retirez un document (revenez à « Mes documents ») puis réessayez.' : '';
    },
    construireTexte: _mesCompConstruireTexte,
    module: { libelleSuite: 'Voir mes compétences', quoi: 'L’assistant vient de relever des compétences dans vos documents.',
      pourquoi: 'Vous découvrez ce que vos documents montrent déjà de vous.', verif: 'regardez que chaque compétence correspond bien à ce que vous savez faire. À l’étape suivante, vous garderez ou retirerez chaque ligne.' },
    verifier: function (texte) {
      var f = MesCompFilet.filtrerReponse(texte, _mesCompDocumentsDEnvoi(etat));
      var lisible = !!(f.ok && !f.vide && f.competences && f.competences.length);
      if (lisible) { _mesCompColle.premier = texte; }
      return lisible;
    },
    importer: _mesCompImporter,
    apresSucces: function () { if (_mesCompArrivee) { mesCompRendrePage(); } else { mesCompAllerEcran('relecture'); } }
  };
}

// Vrai quand les choix d'assistant ne sont pas montrés : réponse déjà là, ou nouvelle réponse à accepter.
function _mesCompSansPassage(etat) { return !!_mesCompArrivee || retourReponseMasqueLesAssistants(_mesCompRetour(etat)); }

mesCompEnregistrerPage('assistant', {
  rendre: function (etat) {
    if (_mesCompArrivee) {
      var bilan = mesCompReprendreChoix(etat, _mesCompArrivee);
      return htmlRetourReponseArrivee({ perdus: bilan.perdus, repris: bilan.repris });
    }
    var bloc = htmlRetourReponseDemande(_mesCompRetour(etat));
    return _mesCompSansPassage(etat) ? bloc : bloc + ucpmPassageRendre(etat, 'premier', _mesCompConfigPassage());
  },
  cabler: function (etat) {
    brancherRetourReponse({
      nouvelle: function () { _mesCompNouvelleDemande = true; ucpmPassageReinitialiser(etat, 'premier'); mesCompRendrePage(); },
      garder: function () { _mesCompNouvelleDemande = false; _mesCompColle.premier = ''; ucpmPassageReinitialiser(etat, 'premier'); mesCompRendrePage(); },
      prendre: function () { _mesCompAccepter(_mesCompArrivee); mesCompAllerEcran('relecture'); },
      ancienne: function () { _mesCompArrivee = null; _mesCompNouvelleDemande = false; mesCompAllerEcran('relecture'); }
    });
    if (_mesCompSansPassage(etat)) { return; }
    var garde = _mesCompColle.premier;
    var fenetre = ucpmPassageCabler(etat, 'premier', _mesCompConfigPassage());
    if (fenetre && garde) { fenetre.coller(garde); }
  },
  retour: function (etat) { return !_mesCompSansPassage(etat) && ucpmPassageRetour(etat, 'premier', mesCompRendrePage); },
  // Réponse déjà reçue : « Continuer » reste ouvert, sauf pendant le collage d'une nouvelle (son bouton prend alors la barre).
  peutContinuer: function (etat) {
    if (_mesCompArrivee || !etat.lignes.length) { return false; }
    return _mesCompSansPassage(etat) || ucpmPassageVue(etat, 'premier') === 'choix';
  },
  franchie: function (etat) { return etat.lignes.length > 0; },
  raisonBlocage: function () {
    return _mesCompArrivee ? 'Choisissez d’abord : prendre la nouvelle réponse, ou garder l’ancienne.' : 'Collez la réponse de l’assistant pour continuer.';
  },
  libelleContinuer: 'Continuer &#8594;'
});
