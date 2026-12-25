/* Pour chaque métier, les codes de formation officiels (Formacode) que France Travail lui rattache : c'est le lien entre une fiche métier et les chiffres
   de retour à l'emploi, donnés par domaine de formation (consigne 1076). API « ROME 4.0 - Métiers », un seul appel.
   Usage : node scripts/importFranceTravail/recupererFormacodes.js
   Résultat : Documents\FRANCETRAVAIL_donnees\formacodes.json (hors du dépôt). */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, DOSSIER } = require('./acces.js');

const BASE = 'https://api.francetravail.io/partenaire/rome-metiers/v1';
const DROITS = 'api_rome-metiersv1 nomenclatureRome';
const API = 'ROME 4.0 - Métiers';

async function recuperer(options) {
  const { fichier = path.join(DOSSIER, 'formacodes.json'), ecrire = console.log } = options || {};
  const demander = await ouvrirAcces(Object.assign({ base: BASE, droits: DROITS, api: API, ecrire }, options));
  if (!demander) { return false; }
  ecrire('Connexion réussie. Récupération en cours, moins d’une minute...');
  const r = await demander('/metiers/metier?champs=code,formacodes(code,libelle)');
  if (!r || !Array.isArray(r.rep)) {
    ecrire('France Travail n’a pas donné la liste (réponse ' + (r ? r.status + ' : ' + r.texte.slice(0, 300) : 'aucune') + '). Vous pouvez le dire à Claude.');
    return false;
  }
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, JSON.stringify({ releve: new Date().toISOString().slice(0, 10), metiers: r.rep }), 'utf8');
  ecrire('Terminé : ' + r.rep.length + ' métiers, dont ' + r.rep.filter((m) => m.formacodes && m.formacodes.length).length + ' avec des codes de formation. Vous pouvez le dire à Claude.');
  return true;
}

if (require.main === module) {
  recuperer().catch((e) => { console.log('Le programme s’est arrêté : ' + e.message + (e.cause ? ' (' + e.cause.code + ')' : '')); process.exitCode = 1; });
}

module.exports = { recuperer };
