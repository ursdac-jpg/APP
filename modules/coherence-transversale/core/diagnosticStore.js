/* ============================================================
   modules/coherence-transversale/core/diagnosticStore.js
   ------------------------------------------------------------
   Etat partage du module (en memoire, une seule session) : le
   DossierTransversal actif et son diagnostic. Copie du meme motif que
   modules/bilan-candidature/core/diagnosticStore.js, en plus simple (pas
   de DemandeAmelioration/PropositionAmelioration -- ce module n'a pas
   (encore) de mecanisme d'amelioration en un aller-retour supplementaire,
   les corrections restent portees par les Recommandation du diagnostic
   lui-meme).

   Invariant : seul core/moduleOrchestrator.js importe ce fichier (jamais
   un acces direct depuis l'exterieur du module).
   ============================================================ */

var _ctDossierActif = null;
var _ctDiagnosticActif = null;
// TACHE (entretien avance, Pass B, 2026-08-25, DECISION DE DENIS) : le 2e
// prompt, son propre etat de cycle de vie -- remis a zero avec le reste
// des qu'un nouveau dossier est depose (ctStoreDefinirDossier) ou que le
// module est reinitialise, jamais conserve d'une analyse a l'autre.
var _ctEntretienAvanceActif = null;
// Consigne 728 (07/12/2026) : une reponse recue n'est jamais effacee par une nouvelle demande. L'analyse mise de cote attend l'arrivee de la
// suivante ; le retour d'entretien avance deja recu aussi.
var _ctPrecedente = null;
var _ctEntretienPrecedent = null;

function ctStoreDefinirDossier(dossier) { _ctDossierActif = dossier; _ctDiagnosticActif = null; _ctEntretienAvanceActif = null; _ctEntretienPrecedent = null; }
function ctStoreObtenirDossier() { return _ctDossierActif; }
function ctStoreDefinirDiagnostic(diagnostic) { _ctDiagnosticActif = diagnostic; }
function ctStoreObtenirDiagnostic() { return _ctDiagnosticActif; }
function ctStoreDefinirEntretienAvance(entretienAvance) {
  var recu = _ctEntretienAvanceActif && _ctEntretienAvanceActif.statut === 'complete';
  if (entretienAvance && entretienAvance.statut !== 'complete' && recu) { _ctEntretienPrecedent = _ctEntretienAvanceActif; }
  if (entretienAvance && entretienAvance.statut === 'complete') { _ctEntretienPrecedent = null; }
  _ctEntretienAvanceActif = entretienAvance;
}
function ctStoreObtenirEntretienPrecedent() { return _ctEntretienPrecedent; }
// Demande d'entretien avance abandonnee avant sa reponse : le retour precedent revient.
function ctStoreAbandonnerDemandeEntretien() {
  if (!_ctEntretienAvanceActif || _ctEntretienAvanceActif.statut === 'complete') { return; }
  _ctEntretienAvanceActif = _ctEntretienPrecedent;
  _ctEntretienPrecedent = null;
}
function ctStoreObtenirEntretienAvance() { return _ctEntretienAvanceActif; }
function ctStoreRetirerDossier() { _ctDossierActif = null; _ctDiagnosticActif = null; _ctEntretienAvanceActif = null; _ctEntretienPrecedent = null; }
function ctStoreReinitialiser() { ctStoreRetirerDossier(); _ctPrecedente = null; }

function ctStoreMettreDeCote(complements) {
  if (_ctDiagnosticActif && _ctDiagnosticActif.statut === 'complete') {
    var retour = _ctEntretienPrecedent || (_ctEntretienAvanceActif && _ctEntretienAvanceActif.statut === 'complete' ? _ctEntretienAvanceActif : null);
    _ctPrecedente = { dossier: _ctDossierActif, diagnostic: _ctDiagnosticActif, entretienAvance: retour, complements: complements || null };
  }
  _ctDiagnosticActif = null; _ctEntretienAvanceActif = null; _ctEntretienPrecedent = null;
}
function ctStoreReprendrePrecedente() {
  if (!_ctPrecedente) { return null; }
  var p = _ctPrecedente;
  _ctDossierActif = p.dossier; _ctDiagnosticActif = p.diagnostic; _ctEntretienAvanceActif = p.entretienAvance || null;
  _ctPrecedente = null; _ctEntretienPrecedent = null;
  return p.complements || {};
}
// La nouvelle analyse est arrivee : le retour d'entretien deja recu la suit (il reste lisible, signale comme anterieur).
function ctStoreOublierPrecedente() {
  if (_ctPrecedente && _ctPrecedente.entretienAvance && !_ctEntretienAvanceActif) { _ctEntretienAvanceActif = _ctPrecedente.entretienAvance; }
  _ctPrecedente = null;
}
function ctStoreObtenirPrecedente() { return _ctPrecedente; }

// TACHE (disquette -- couverture des modules isoles, 2026-08-25, DECISION
// DE DENIS) : contrat standard "donne tes infos"/"reprends tes infos",
// le meme pour chaque module qui garde son etat hors de `dossier` (voir
// aussi modules/bilan-candidature/core/diagnosticStore.js) -- la
// sauvegarde de session (js/app.js) appelle ces 2 fonctions SANS jamais
// connaitre le detail interne de ce module. null si rien n'est actif
// (jamais un objet vide a restaurer par-dessus une session neuve).
function ctStoreExporterEtat() {
  if (!_ctDossierActif && !_ctPrecedente) { return null; }
  var etat = { dossier: _ctDossierActif, diagnostic: _ctDiagnosticActif, entretienAvance: _ctEntretienAvanceActif };
  if (_ctPrecedente) { etat.precedente = _ctPrecedente; }
  if (_ctEntretienPrecedent) { etat.entretienPrecedent = _ctEntretienPrecedent; }
  return etat;
}
function ctStoreRestaurerEtat(etat) {
  _ctDossierActif = (etat && etat.dossier) || null;
  _ctDiagnosticActif = (etat && etat.diagnostic) || null;
  _ctEntretienAvanceActif = (etat && etat.entretienAvance) || null;
  _ctPrecedente = (etat && etat.precedente) || null;
  _ctEntretienPrecedent = (etat && etat.entretienPrecedent) || null;
  // Sauvegarde faite pendant la modification des documents : l'analyse gardee redevient l'analyse affichee.
  if (!_ctDossierActif && _ctPrecedente) { ctStoreReprendrePrecedente(); }
}

if (typeof module !== 'undefined') {
  module.exports = {
    ctStoreDefinirDossier: ctStoreDefinirDossier,
    ctStoreObtenirDossier: ctStoreObtenirDossier,
    ctStoreDefinirDiagnostic: ctStoreDefinirDiagnostic,
    ctStoreObtenirDiagnostic: ctStoreObtenirDiagnostic,
    ctStoreDefinirEntretienAvance: ctStoreDefinirEntretienAvance,
    ctStoreObtenirEntretienAvance: ctStoreObtenirEntretienAvance,
    ctStoreReinitialiser: ctStoreReinitialiser,
    ctStoreRetirerDossier: ctStoreRetirerDossier,
    ctStoreMettreDeCote: ctStoreMettreDeCote,
    ctStoreReprendrePrecedente: ctStoreReprendrePrecedente,
    ctStoreOublierPrecedente: ctStoreOublierPrecedente,
    ctStoreObtenirPrecedente: ctStoreObtenirPrecedente,
    ctStoreObtenirEntretienPrecedent: ctStoreObtenirEntretienPrecedent,
    ctStoreAbandonnerDemandeEntretien: ctStoreAbandonnerDemandeEntretien,
    ctStoreExporterEtat: ctStoreExporterEtat,
    ctStoreRestaurerEtat: ctStoreRestaurerEtat
  };
}
