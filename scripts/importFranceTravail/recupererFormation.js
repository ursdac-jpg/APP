/* API « Sortants de formation et accès à l'emploi » de France Travail (consigne 1076). Le premier essai a montré que l'accès à l'emploi n'est PAS donné
   par métier, seulement pour l'ensemble des formations et par domaine de formation (14 grands domaines, 66 champs). Ce programme récupère donc ces
   chiffres, et regarde pour chaque domaine s'il est dit quels métiers cherchent les personnes qui en sortent (ce qui relierait métier et formation).
   Usage : node scripts/importFranceTravail/recupererFormation.js
   Résultat : les réponses brutes dans Documents\FRANCETRAVAIL_donnees\formation (hors du dépôt). */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, DOSSIER } = require('./acces.js');

const BASE = 'https://api.francetravail.io/partenaire/stats-entrees-sorties-formations/v1';
const DROITS = 'api_stats-entrees-sorties-formationsv1 accesemploiDEformes';
const API = 'Sortants de formation et accès à l’emploi';

// La première liste contenue dans une réponse, quel que soit son nom.
const liste = (rep) => (Array.isArray(rep) ? rep : (rep && Object.values(rep).filter(Array.isArray)[0]) || []);

async function essai(options) {
  const { dossier = path.join(DOSSIER, 'formation'), ecrire = console.log } = options || {};
  const demander = await ouvrirAcces(Object.assign({ base: BASE, droits: DROITS, api: API, ecrire }, options));
  if (!demander) { return false; }
  ecrire('Connexion réussie. Récupération en cours, deux à trois minutes...');
  fs.mkdirSync(dossier, { recursive: true });

  const journal = [];
  let n = 0, bonnes = 0, remplies = 0;
  async function voir(nom, chemin, corps) {
    const r = await demander(chemin, corps);
    n += 1;
    const num = String(n).padStart(2, '0');
    if (r && r.rep) { bonnes += 1; if (liste(r.rep).length) { remplies += 1; } }
    fs.writeFileSync(path.join(dossier, num + '_' + nom + '.json'), r ? r.texte : '', 'utf8');
    journal.push(num + ' ' + nom + ' : ' + (r ? r.status : 'pas de réponse') + ' ' + (corps ? JSON.stringify(corps) : chemin));
    return r && r.rep;
  }
  const critere = (type, code, plus) => Object.assign({ codeTypeTerritoire: 'NAT', codeTerritoire: 'FR', codeTypeActivite: type, codeActivite: code,
    codeTypePeriode: 'TRIMESTRE', dernierePeriode: true }, plus);
  const acces = { codeTypeNomenclature: 'ACCESEMP' };

  const activites = liste(await voir('activites', '/referentiel/activites'));
  const domaines = activites.filter((x) => /^(FORM14|FORM65|CUMUL)$/.test(x.codeTypeActivite || '') && x.codeActivite !== 'YYYY');
  for (const d of domaines) {
    const fin = d.codeTypeActivite + '_' + d.codeActivite;
    await voir('acces_' + fin, '/indicateur/stat-acces-emploi-sorties-formation', critere(d.codeTypeActivite, d.codeActivite, acces));
    await voir('sorties_' + fin, '/indicateur/stat-demandeurs-sorties-formation', critere(d.codeTypeActivite, d.codeActivite));
  }

  fs.writeFileSync(path.join(dossier, 'journal.txt'), journal.join('\n') + '\n', 'utf8');
  ecrire('Terminé : ' + bonnes + ' réponses sur ' + n + ', dont ' + remplies + ' avec des chiffres. Vous pouvez le dire à Claude.');
  return true;
}

if (require.main === module) {
  essai().catch((e) => { console.log('Le programme s’est arrêté : ' + e.message + (e.cause ? ' (' + e.cause.code + ')' : '')); process.exitCode = 1; });
}

module.exports = { essai };
