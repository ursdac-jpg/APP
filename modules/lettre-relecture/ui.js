// « Faire relire ma lettre » : le bouton et le bloc qui s'ouvre dans la page de la lettre (consigne 1044, 23/12/2026).
// Maquette validée : docs/MAQUETTE_RELECTURE_LETTRE_2026-12-23.html. Logique et messages : logique.js. Collage : fenêtre commune (modules/collage-reponse).
// Aucune fenêtre : tout se passe dans la page. Envoi vers ChatGPT, le seul assistant sans compte.

var RELECTURE_URL_ASSISTANT = 'https://chatgpt.com/';
var _relectureLettre = null;

// L'état suit la liste des versions de la lettre : nouvel import, autre dossier ou remise à zéro = bloc refermé.
function _relectureEtat() {
  var l = dossier.ia.lettre;
  if (!l.versions) { l.versions = []; }
  if (!_relectureLettre || _relectureLettre.versions !== l.versions) {
    _relectureLettre = { versions: l.versions, ouverte: false, phase: 'depart', source: null, collage: 'ouvert', bloquee: false, version: null, notes: [], sansRencontre: false };
  }
  return _relectureLettre;
}

// La version affichée en ce moment, avec les corrections de la personne.
function _relectureVersionActive() {
  var l = dossier.ia.lettre;
  var i = l.versionActive || 0;
  var v = l.versions[i] || l.lettre || {};
  return { numero: i + 1, angle: v.angle || '', objet: v.objet || '', texte: v.texte || '', texteCourt: v.texteCourt || '' };
}

// Ce qui ne part jamais : coordonnées repérées dans la lettre, et prénom et nom écrits ensemble.
function _relectureValeursPrivees(lettre) {
  var tout = [lettre.objet, lettre.texte, lettre.texteCourt].join('\n');
  var valeurs = typeof detecterCoordonneesSensibles === 'function' ? detecterCoordonneesSensibles(tout).map(function (c) { return c.valeur; }) : [];
  var i = dossier.identite || {};
  if (i.prenom && i.nom) { [i.prenom + ' ' + i.nom, i.nom + ' ' + i.prenom].forEach(function (n) { valeurs.push(n, n.toUpperCase(), i.prenom + ' ' + i.nom.toUpperCase()); }); }
  return valeurs;
}

// Le nom ou le prénom seul (signature, « Mme Morel ») ne part pas non plus : retiré en mot entier, jamais dans un autre mot.
function _relectureSansNomsSeuls(lettre) {
  if (typeof nomsDeLaPersonneDans !== 'function') { return lettre; }
  var i = dossier.identite || {}, lue = (typeof _identiteCaptee !== 'undefined' && _identiteCaptee && _identiteCaptee.suggestionNom) || {};
  ['objet', 'texte', 'texteCourt'].forEach(function (champ) {
    nomsDeLaPersonneDans(lettre[champ], [i.prenom, i.nom, lue.prenom, lue.nom]).forEach(function (n) { lettre[champ] = retirerDetection(lettre[champ], { icone: '🪪', valeur: n }); });
  });
  return lettre;
}

function htmlRelectureBouton() {
  if (!promptsExternesCharges['lettre-relecture']) { return ''; }
  return '<button type="button" class="btn btn-outline-primary btn-sm" id="btnRelectureLettre" aria-expanded="' + (_relectureEtat().ouverte ? 'true' : 'false') + '">&#128270; Faire relire ma lettre</button>' +
    '<p class="relecture-aide">ChatGPT vous pose trois questions, puis réécrit votre lettre. Rien n’est effacé.</p>';
}

function htmlRelectureBloc() {
  if (!promptsExternesCharges['lettre-relecture']) { return ''; }
  var e = _relectureEtat();
  if (!e.ouverte) { return ''; }
  var h = '<div id="blocRelecture" class="relecture-bloc"><h3>&#128270; Faire relire ma lettre</h3>';
  if (e.phase === 'recue') { return h + _relectureHtmlRecue(e) + '</div>'; }
  var numero = e.phase === 'envoyee' ? e.source.numero : _relectureVersionActive().numero;
  h += '<p>ChatGPT relit <strong>la version ' + numero + '</strong>, vous dit ce qui est bien, puis vous pose <strong>trois questions</strong> sur votre travail. Avec vos réponses, il réécrit la lettre.</p>' +
    '<p class="relecture-aide">Votre lettre actuelle est gardée. La nouvelle s’ajoute à côté, vous choisissez.</p>' +
    '<p class="relecture-etape">1. Envoyer la demande</p>' +
    '<button type="button" class="btn ' + (e.phase === 'envoyee' ? 'btn-outline-primary' : 'btn-primary') + '" id="btnRelectureAller">Aller sur ChatGPT &#8594;</button>' +
    '<p class="relecture-aide">L’application copie la demande pour vous. Sur ChatGPT, collez-la puis envoyez.</p>' +
    (e.bloquee ? '<p class="relecture-note" role="alert">Votre navigateur n’a pas ouvert ChatGPT. La demande est copiée : ' +
      '<a class="btn btn-primary btn-sm" href="' + RELECTURE_URL_ASSISTANT + '" target="_blank" rel="noopener">Ouvrir ChatGPT &#8594;</a></p>' : '') +
    '<p class="relecture-etape">2. Répondre à ChatGPT</p>' +
    '<p>Répondez avec vos mots, même en quelques mots. Si vous ne savez pas, écrivez « je ne sais pas ».</p>' +
    '<div class="relecture-note"><strong>Exemple de questions et de réponses, pour un travail de ménage</strong>' +
    '<p>Quels produits ou matériels utilisiez-vous le plus souvent ?<br><em>« le chariot, les lavettes de couleur, une couleur pour les toilettes et une autre pour le reste »</em></p>' +
    '<p>Comment faisiez-vous pour nettoyer une chambre ?<br><em>« je vidais la poubelle, je fesais le lit propre, je désinfectais les poignées et le sol en dernier »</em></p></div>' +
    '<p class="relecture-aide">Les fautes ne comptent pas : ChatGPT les corrige dans la lettre.</p>' +
    '<p class="relecture-etape">3. Rapporter la lettre</p>' +
    '<p>Quand ChatGPT a écrit la lettre, copiez <strong>toute</strong> sa dernière réponse et revenez ici.</p>' +
    (e.phase === 'envoyee' ? '<div id="fcRacineRelecture"></div>'
      : '<div class="fc"><div class="fc-action"><button type="button" class="fc-gros" disabled>&#128203; Coller la réponse</button><div class="fc-sous">D’abord l’étape 1.</div></div></div>') +
    '<button type="button" class="btn btn-sm btn-outline-secondary" id="btnRelectureFermer">Fermer sans relire</button>';
  return h + '</div>';
}

function _relectureHtmlRecue(e) {
  return '<div class="fc"><div class="fc-etat fc-recu" role="status"><div class="fc-grand">&#10003; Nouvelle lettre reçue</div>' +
    '<ul class="fc-verifs"><li>&#10003; Elle est ajoutée dans « Versions proposées » et sélectionnée.</li></ul></div>' +
    (e.sansRencontre ? '<div class="fc-averifier" role="alert"><span aria-hidden="true">&#9995;</span> <span><strong>La demande de rencontre a disparu.</strong> Ajoutez-la avec « Modifier le texte », ou gardez votre première lettre.</span></div>' : '') +
    e.notes.map(function (n) { return '<div class="fc-averifier" role="note"><span aria-hidden="true">&#128269;</span> <span>' + n + '</span></div>'; }).join('') +
    '<div class="fc-averifier" role="note"><span aria-hidden="true">&#128269;</span> <span><strong>À vérifier :</strong> tout ce qui est écrit doit être vrai. Comparez avec votre première lettre et gardez celle qui vous ressemble.</span></div></div>';
}

function _relectureRedessiner() {
  pageResultats();
  if (document.getElementById('blocRelecture')) { revenirALaRubrique('#blocRelecture'); }
}

function _relectureEnvoyer() {
  var e = _relectureEtat();
  if (e.phase !== 'envoyee') { e.source = _relectureVersionActive(); }
  var appuis = typeof sectionAppuisLettreCourte === 'function' ? sectionAppuisLettreCourte(false) : '';
  var demande = relectureDemande(promptsExternesCharges['lettre-relecture'], texteProfilEffectif('lettre') + (appuis ? '\n\n' + appuis : ''),
    _relectureSansNomsSeuls(relectureSansCoordonnees(e.source, _relectureValeursPrivees(e.source))));
  copierTexteVersPressePapier(demande, null, function () {
    var fenetre = window.open(RELECTURE_URL_ASSISTANT, '_blank');
    if (fenetre) { try { fenetre.opener = null; } catch (err) { /* sans effet */ } }
    e.bloquee = !fenetre;
    e.phase = 'envoyee';
    e.collage = 'ouvert';
    _relectureRedessiner();
  });
}

function _relectureBrancherCollage(e) {
  var racine = document.getElementById('fcRacineRelecture');
  if (!racine) { return; }
  var verifier = _verifierAvecFilet(function (texte) {
    var verdict = relectureVerdict(texte, e.source.texte, analyserReponseIALettre);
    e.version = verdict.ok ? verdict.version : null;
    return verdict;
  }, false);
  activerFenetreCollage({
    racine: racine, suffixe: 'Relecture', nomAssistant: 'ChatGPT', etatInitial: e.collage,
    continuerVisible: true, continuerAbsentSiInactif: true,
    verifier: verifier,
    echecParDefaut: { texte: RELECTURE_MESSAGES.questions },
    onRetour: function () { e.collage = 'pret'; },
    onRouvrir: _relectureEnvoyer,
    onEtat: function (etat) {
      if (etat === 'pret' || etat === 'main') { e.collage = 'pret'; }
      if (etat !== 'recu' || !e.version) { return; }
      var version = e.version;
      e.version = null;
      relectureAjouterVersion(dossier.ia.lettre, version, e.source);
      e.phase = 'recue';
      e.sansRencontre = !relectureDemandeUneRencontre(version.texte);
      // Les mêmes remarques « à vérifier » qu'à l'import (accords, durées), sur la seule lettre reçue.
      e.notes = _verifierAvecFilet(null, true)(version.texte).notes || [];
      setTimeout(function () { declencherPulseSessionApresImportIA(); _relectureRedessiner(); }, 0);
    }
  });
}

function brancherRelectureLettre() {
  var bouton = document.getElementById('btnRelectureLettre');
  if (!bouton) { return; }
  var e = _relectureEtat();
  bouton.addEventListener('click', function () {
    e.ouverte = !e.ouverte;
    if (e.ouverte && e.phase === 'recue') { e.phase = 'depart'; e.notes = []; e.sansRencontre = false; }
    _relectureRedessiner();
  });
  var fermer = document.getElementById('btnRelectureFermer');
  if (fermer) { fermer.addEventListener('click', function () { e.ouverte = false; e.phase = 'depart'; e.bloquee = false; pageResultats(); revenirALaRubrique('#btnRelectureLettre'); }); }
  var aller = document.getElementById('btnRelectureAller');
  if (aller) { aller.addEventListener('click', _relectureEnvoyer); }
  if (e.phase === 'envoyee') { _relectureBrancherCollage(e); }
}
