/* Essai de trois services de France Travail (consigne 1076, parties 2 et 3), en une seule fois : « Informations sur un territoire », « Marché du travail »
   par département et « Accès à l'emploi des demandeurs d'emploi ». Le but est de voir ce qui est vraiment donné (par département ? par métier ?) avant
   d'écrire les programmes complets. C'est DENIS qui le lance : la clé est lue hors du dépôt par acces.js et n'est écrite nulle part.
   Usage : node scripts/importFranceTravail/essaiTerritoireRetour.js
   Résultat : les réponses brutes dans Documents\FRANCETRAVAIL_donnees\essai_territoire (hors du dépôt). */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, DOSSIER } = require('./acces.js');

const API = {
  territoire: {
    nom: 'Informations sur un territoire', base: 'https://api.francetravail.io/partenaire/stats-informations-territoire/v1',
    droits: 'api_stats-informations-territoirev1 infosterritoire'
  },
  marche: {
    nom: 'Marché du travail', base: 'https://api.francetravail.io/partenaire/stats-offres-demandes-emploi/v1',
    droits: 'api_stats-offres-demandes-emploiv1 offresetdemandesemploi'
  },
  retour: {
    nom: 'Accès à l’emploi des demandeurs d’emploi', base: 'https://api.francetravail.io/partenaire/stats-perspectives-retour-emploi/v1',
    droits: 'api_stats-perspectives-retour-emploiv1 retouremploi'
  }
};
const DEPARTEMENTS = ['24', '87'];
const METIERS = ['J1501', 'G1602'];   // deux métiers très courants : une réponse vide voudrait dire « pas sous cette forme »

const critere = (typeTerritoire, territoire, typeActivite, activite, periode, plus) => Object.assign({ codeTypeTerritoire: typeTerritoire, codeTerritoire: territoire,
  codeTypeActivite: typeActivite, codeActivite: activite, codeTypePeriode: periode, dernierePeriode: true }, plus);

// Les demandes à faire, par service : [nom du fichier, chemin, corps].
function demandes() {
  const referentiels = [['types_activites', '/referentiel/type-activites'], ['types_periodes', '/referentiel/type-periodes'],
    ['types_territoires', '/referentiel/type-territoires'], ['types_nomenclatures', '/referentiel/type-nomenclatures'], ['details_indicateurs', '/referentiel/details-indicateurs']];
  const l = { territoire: referentiels.slice(), marche: [], retour: referentiels.slice() };
  DEPARTEMENTS.forEach((d) => {
    ['ANNEE', 'TRIMESTRE'].forEach((p) => {
      ['stat-population', 'stat-population-active', 'stat-salaries', 'stat-etablissements'].forEach((i) =>
        l.territoire.push([i.replace('stat-', '') + '_' + d + '_' + p, '/indicateur/' + i, critere('DEP', d, 'CUMUL', 'CUMUL', p)]));
    });
    l.territoire.push(['etablissements_naf_' + d, '/indicateur/stat-etablissements', critere('DEP', d, 'NAF88', '56', 'ANNEE')]);
    l.territoire.push(['dynamique_' + d, '/indicateur/stat-dynamique-emploi', critere('DEP', d, 'MOYENNE', 'MOYENNE', 'TRIMESTRE')]);
    l.marche.push(['demandeurs_' + d, '/indicateur/stat-demandeurs', critere('DEP', d, 'CUMUL', 'CUMUL', 'TRIMESTRE', { codeTypeNomenclature: 'CATCAND' })]);
    l.marche.push(['embauches_' + d, '/indicateur/stat-embauches', critere('DEP', d, 'CUMUL', 'CUMUL', 'TRIMESTRE', { codeTypeNomenclature: 'CATCANDxDUREEEMP' })]);
    l.marche.push(['offres_' + d, '/indicateur/stat-offres', critere('DEP', d, 'CUMUL', 'CUMUL', 'TRIMESTRE', { codeTypeNomenclature: 'ORIGINEOFF' })]);
    METIERS.forEach((m) => {
      l.marche.push(['demandeurs_' + d + '_' + m, '/indicateur/stat-demandeurs', critere('DEP', d, 'ROME', m, 'TRIMESTRE', { codeTypeNomenclature: 'CATCAND' })]);
      l.marche.push(['offres_' + d + '_' + m, '/indicateur/stat-offres', critere('DEP', d, 'ROME', m, 'TRIMESTRE', { codeTypeNomenclature: 'ORIGINEOFF' })]);
      l.marche.push(['embauches_' + d + '_' + m, '/indicateur/stat-embauches', critere('DEP', d, 'ROME', m, 'TRIMESTRE', { codeTypeNomenclature: 'CATCANDxDUREEEMP' })]);
      l.marche.push(['tension_' + d + '_' + m, '/indicateur/stat-perspective-employeur', critere('DEP', d, 'ROME', m, 'ANNEE', { codeTypeNomenclature: 'TYPE_TENSION' })]);
    });
  });
  [['NAT', 'FR'], ['DEP', '24'], ['DEP', '87']].forEach((t) => {
    METIERS.forEach((m) => {
      ['DUREEEMP', 'CATCAND'].forEach((n) =>
        l.retour.push(['acces_' + t[1] + '_' + m + '_' + n, '/indicateur/stat-acces-emploi', critere(t[0], t[1], 'ROME', m, 'TRIMESTRE', { codeTypeNomenclature: n })]));
    });
    l.retour.push(['acces_' + t[1] + '_tous', '/indicateur/stat-acces-emploi', critere(t[0], t[1], 'CUMUL', 'CUMUL', 'TRIMESTRE', { codeTypeNomenclature: 'DUREEEMP' })]);
  });
  return l;
}

async function essai(options) {
  const { dossier = path.join(DOSSIER, 'essai_territoire'), ecrire = console.log } = options || {};
  const toutes = demandes(), journal = [], bilan = [];
  fs.mkdirSync(dossier, { recursive: true });
  let n = 0;
  for (const cle of Object.keys(API)) {
    const s = API[cle];
    ecrire('Service « ' + s.nom + ' » : ' + toutes[cle].length + ' demandes...');
    const demander = await ouvrirAcces(Object.assign({ base: s.base, droits: s.droits, api: s.nom, ecrire }, options));
    if (!demander) { journal.push(s.nom + ' : connexion refusée'); bilan.push('« ' + s.nom + ' » : connexion refusée'); continue; }
    let bonnes = 0;
    for (const [nom, chemin, corps] of toutes[cle]) {
      const r = await demander(chemin, corps);
      n += 1;
      const fichier = String(n).padStart(3, '0') + '_' + cle + '_' + nom;
      if (r && r.rep) { bonnes += 1; }
      fs.writeFileSync(path.join(dossier, fichier + '.json'), r ? r.texte : '', 'utf8');
      journal.push(fichier + ' : ' + (r ? r.status : 'pas de réponse') + ' ' + (corps ? JSON.stringify(corps) : chemin));
    }
    bilan.push('« ' + s.nom + ' » : ' + bonnes + ' réponses sur ' + toutes[cle].length);
  }
  fs.writeFileSync(path.join(dossier, 'journal.txt'), journal.join('\n') + '\n', 'utf8');
  ecrire('Terminé. ' + bilan.join(' ; ') + '.');
  ecrire('Des réponses en moins sont normales : le but est de voir ce qui existe. Vous pouvez dire à Claude que c’est terminé.');
  return true;
}

if (require.main === module) {
  essai().catch((e) => { console.log('Le programme s’est arrêté : ' + e.message + (e.cause ? ' (' + e.cause.code + ')' : '')); process.exitCode = 1; });
}

module.exports = { essai, demandes, API };
