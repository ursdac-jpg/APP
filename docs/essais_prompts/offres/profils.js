// Essais de la demande de recherche d'offres (chantier consignes 967-968) : profils fictifs, message construit par le code réel.
// Usage : node docs/essais_prompts/offres/profils.js <dossier de sortie>
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('../../../modules/comprendre-les-metiers/parMetierCalcul.js');

const DATE = '16 décembre 2026';
const voisins = (dep, zone, n) => C.pmcDepartementsVoisins(dep, zone).slice(0, n).map((c) => C.PMC_NOMS_DEPARTEMENTS ? C.PMC_NOMS_DEPARTEMENTS[c] : c);
const PROFILS = {
  o1_complet: { metier: 'Aide-soignant', appellations: ['Aide-soignant en gériatrie', 'Aide-soignant à domicile', 'Aide-soignant hospitalier'],
    departement: 'Haute-Vienne (87)', zone: 'Limoges', voisins: ['Corrèze (19)', 'Creuse (23)'], competences: ['Accompagner une personne dans les gestes du quotidien', 'Faire preuve de rigueur'], niveau: 'CAP ou BEP' },
  o2_rare: { metier: 'Réparateur de cycles', appellations: ['Mécanicien cycles', 'Technicien cycles'], departement: 'Dordogne (24)', zone: 'Sarlat-la-Canéda', voisins: ['Lot (46)', 'Corrèze (19)'], competences: [], niveau: '' },
  o3_liste: { metiers: ['Agents d’entretien de locaux', 'Aides à domicile', 'Cuisiniers'], departement: 'Dordogne (24)', zone: 'Périgueux', voisins: ['Charente (16)'], competences: [], niveau: 'sans diplôme', voieFormation: true },
  o4_libre: { metier: 'Plombier', departement: 'Corrèze (19)', zone: '', voisins: [], competences: [], niveau: '' },
  o5_peu_d_offres: { metier: 'Soigneur animalier', appellations: ['Soigneur animalier en parc zoologique', 'Agent animalier'], departement: 'Haute-Vienne (87)', zone: 'Saint-Junien', voisins: ['Charente (16)'], competences: [], niveau: '' },
  o7_pire_cas: { metiers: ['Agents d’entretien de locaux', 'Aides à domicile', 'Cuisiniers', 'Aides-soignants', 'Vendeurs'], departement: 'Dordogne (24)', zone: 'Périgueux',
    voisins: ['Charente (16)', 'Haute-Vienne (87)', 'Corrèze (19)', 'Gironde (33)'], competences: [], niveau: 'sans diplôme', voieFormation: true },
  o6_saisi_a_la_main: { metier: 'Employé libre-service', appellations: ['Employé de rayon', 'Équipier de magasin'], departement: 'la creuse', zone: '', voisins: [], competences: ['Mettre des produits en rayon'], niveau: '' }
};

function messages() {
  const o = {};
  Object.keys(PROFILS).forEach((n) => { o[n] = C.pmcMessageOffres(Object.assign({ dateTexte: DATE }, PROFILS[n])); });
  return o;
}
module.exports = { PROFILS, messages };

if (typeof require !== 'undefined' && require.main === module) {
  const sortie = process.argv[2];
  fs.mkdirSync(sortie, { recursive: true });
  const m = messages();
  Object.keys(m).forEach((n) => { fs.writeFileSync(path.join(sortie, n + '.txt'), m[n], 'utf8'); console.log(n, m[n].length, 'signes'); });
}
