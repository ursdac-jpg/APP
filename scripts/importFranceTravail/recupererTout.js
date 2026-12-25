/* UN SEUL programme pour tout ce qui reste à aller chercher chez France Travail (consigne 1076) : retour à l'emploi par métier, marché du travail par
   département, et chiffres du territoire. C'est DENIS qui le lance : la clé est lue hors du dépôt par acces.js et n'est écrite nulle part.
   Usage : node scripts/importFranceTravail/recupererTout.js
   - Pour chaque série, il essaie d'abord une ou deux formes de demande sur des exemples : sans réponse, la série est notée « rien » et passée.
   - Coupé en route, relancé avec la même commande, il reprend où il en était.
   Résultat : Documents\FRANCETRAVAIL_donnees\tout (hors du dépôt) : un fichier .jsonl par série, « etat.txt » (avancement) et « termine.txt » à la fin. */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, DOSSIER } = require('./acces.js');
const { TYPES } = require('../importRome/genererSecteursEmploi.js');

const API = {
  retour: { nom: 'Accès à l’emploi des demandeurs d’emploi', base: 'https://api.francetravail.io/partenaire/stats-perspectives-retour-emploi/v1', droits: 'api_stats-perspectives-retour-emploiv1 retouremploi' },
  marche: { nom: 'Marché du travail', base: 'https://api.francetravail.io/partenaire/stats-offres-demandes-emploi/v1', droits: 'api_stats-offres-demandes-emploiv1 offresetdemandesemploi' },
  territoire: { nom: 'Informations sur un territoire', base: 'https://api.francetravail.io/partenaire/stats-informations-territoire/v1', droits: 'api_stats-informations-territoirev1 infosterritoire' }
};

const DEPARTEMENTS = [['DEP', '24'], ['DEP', '87']];
const AVEC_REGION_ET_FRANCE = [['NAT', 'FR'], ['REG', '75']].concat(DEPARTEMENTS);
const trimestre = (...n) => n.map((x) => ({ periode: 'TRIMESTRE', nomenclature: x }));
const annee = (...n) => n.map((x) => ({ periode: 'ANNEE', nomenclature: x }));
const PERIODES = [{ periode: 'ANNEE' }, { periode: 'TRIMESTRE' }];

// Les séries, les plus utiles d'abord : si la nuit est trop courte, ce qui compte est déjà là.
// activite : 'ROME' (chaque métier), 'CUMUL' (toutes activités), 'NAF88' (chaque type d'entreprise), 'MOYENNE'.
const SERIES = [
  { nom: 'retour_metier', api: 'retour', chemin: '/indicateur/stat-acces-emploi', territoires: AVEC_REGION_ET_FRANCE, activite: 'ROME', formes: trimestre('DUREEEMP', 'CATCAND') },
  { nom: 'retour_total', api: 'retour', chemin: '/indicateur/stat-acces-emploi', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: trimestre('DUREEEMP', 'CATCAND') },
  { nom: 'offres_metier', api: 'marche', chemin: '/indicateur/stat-offres', territoires: DEPARTEMENTS, activite: 'ROME', formes: trimestre('ORIGINEOFF') },
  { nom: 'difficulte_metier', api: 'marche', chemin: '/indicateur/stat-perspective-employeur', territoires: [['REG', '75']].concat(DEPARTEMENTS), activite: 'ROME', formes: annee('TYPE_TENSION').concat(trimestre('TYPE_TENSION')) },
  { nom: 'embauches_metier', api: 'marche', chemin: '/indicateur/stat-embauches', territoires: DEPARTEMENTS, activite: 'ROME', formes: trimestre('CATCANDxDUREEEMP', 'CATCAND') },
  { nom: 'demandeurs_metier', api: 'marche', chemin: '/indicateur/stat-demandeurs', territoires: DEPARTEMENTS, activite: 'ROME', formes: trimestre('CATCAND') },
  { nom: 'offres_total', api: 'marche', chemin: '/indicateur/stat-offres', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: trimestre('ORIGINEOFF') },
  { nom: 'embauches_total', api: 'marche', chemin: '/indicateur/stat-embauches', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: trimestre('CATCANDxDUREEEMP', 'CATCAND') },
  { nom: 'demandeurs_total', api: 'marche', chemin: '/indicateur/stat-demandeurs', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: trimestre('CATCAND') },
  { nom: 'salaires_territoire', api: 'marche', chemin: '/indicateur/salaire-rome-fap/{type}/{code}', territoires: [['REG', '75']].concat(DEPARTEMENTS), activite: 'AUCUNE', formes: [{}] },
  { nom: 'population', api: 'territoire', chemin: '/indicateur/stat-population', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: PERIODES },
  { nom: 'population_active', api: 'territoire', chemin: '/indicateur/stat-population-active', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: PERIODES },
  { nom: 'salaries', api: 'territoire', chemin: '/indicateur/stat-salaries', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: PERIODES },
  { nom: 'etablissements', api: 'territoire', chemin: '/indicateur/stat-etablissements', territoires: AVEC_REGION_ET_FRANCE, activite: 'CUMUL', formes: PERIODES },
  { nom: 'etablissements_par_type', api: 'territoire', chemin: '/indicateur/stat-etablissements', territoires: DEPARTEMENTS, activite: 'NAF88', formes: PERIODES },
  { nom: 'salaries_par_type', api: 'territoire', chemin: '/indicateur/stat-salaries', territoires: DEPARTEMENTS, activite: 'NAF88', formes: PERIODES },
  { nom: 'dynamique', api: 'territoire', chemin: '/indicateur/stat-dynamique-emploi', territoires: [['REG', '75']].concat(DEPARTEMENTS), activite: 'MOYENNE', formes: [{ periode: 'TRIMESTRE' }, { periode: 'ANNEE' }] }
];

const TEMOINS = { ROME: ['J1501', 'G1602', 'K1302'], CUMUL: ['CUMUL'], NAF88: ['56', '47', '86'], MOYENNE: ['MOYENNE'], AUCUNE: ['-'] };

function activites(type, codes) {
  if (type === 'ROME') { return codes || Object.keys(require('../../data/contextesRome.js').CONTEXTES_ROME.parCode).sort(); }
  if (type === 'NAF88') { return Object.keys(TYPES).filter((c) => c !== '0').map((c) => c.padStart(2, '0')).sort(); }
  return TEMOINS[type];
}
function demande(serie, forme, territoire, code) {
  if (serie.activite === 'AUCUNE') { return { chemin: serie.chemin.replace('{type}', territoire[0]).replace('{code}', territoire[1]) }; }
  const corps = { codeTypeTerritoire: territoire[0], codeTerritoire: territoire[1], codeTypeActivite: serie.activite, codeActivite: code,
    codeTypePeriode: forme.periode, dernierePeriode: true };
  if (forme.nomenclature) { corps.codeTypeNomenclature = forme.nomenclature; }
  return { chemin: serie.chemin, corps };
}
// Une réponse « avec des chiffres » : au moins une liste non vide.
const remplie = (rep) => !!rep && (Array.isArray(rep) ? rep.length > 0 : Object.values(rep).some((v) => Array.isArray(v) && v.length > 0));
// Les dates de mise à jour répétées à chaque ligne ne servent pas : retirées, pour des fichiers plus petits.
const alleger = (rep) => (rep ? JSON.parse(JSON.stringify(rep, (k, v) => (k === 'datMaj' || v === null ? undefined : v))) : null);

async function toutRecuperer(options) {
  const { dossier = path.join(DOSSIER, 'tout'), ecrire = console.log, codes, series = SERIES } = options || {};
  fs.mkdirSync(dossier, { recursive: true });
  const fin = path.join(dossier, 'termine.txt');
  if (fs.existsSync(fin)) { fs.unlinkSync(fin); }
  const connexions = {}, bilan = [];
  const noter = (ligne) => { ecrire(ligne); fs.appendFileSync(path.join(dossier, 'etat.txt'), new Date().toISOString() + ' ' + ligne + '\n', 'utf8'); };
  noter('Démarrage : ' + series.length + ' séries. Laissez cette fenêtre ouverte.');

  for (let i = 0; i < series.length; i++) {
    const serie = series[i], titre = '[' + (i + 1) + '/' + series.length + '] ' + serie.nom;
    if (!(serie.api in connexions)) {
      const s = API[serie.api];
      connexions[serie.api] = await ouvrirAcces(Object.assign({ base: s.base, droits: s.droits, api: s.nom, ecrire }, options));
    }
    const demander = connexions[serie.api];
    if (!demander) { bilan.push(serie.nom + ' : connexion refusée'); noter(titre + ' : connexion refusée'); continue; }

    const fichier = path.join(dossier, serie.nom + '.jsonl');
    const faits = new Set();
    if (fs.existsSync(fichier)) {
      fs.readFileSync(fichier, 'utf8').split('\n').forEach((l) => { try { faits.add(JSON.parse(l).k); } catch (e) { /* dernière ligne coupée : redemandée */ } });
    }

    // Quelle forme de demande répond ? Essayée sur des exemples très courants.
    let forme = null;
    const refus = [];
    // Sur un département, puis sur le territoire le plus large : certains chiffres n'existent qu'à l'échelle de la France ou de la région.
    const ouEssayer = Array.from(new Set([serie.territoires[serie.territoires.length - 1], serie.territoires[0]]));
    for (const f of serie.formes) {
      for (const t of ouEssayer) {
        for (const code of TEMOINS[serie.activite]) {
          const d = demande(serie, f, t, code);
          const r = await demander(d.chemin, d.corps);
          if (r && remplie(r.rep)) { forme = f; break; }
          refus.push((r ? r.status : 'pas de réponse') + ' ' + (d.corps ? JSON.stringify(d.corps) : d.chemin) + (r && r.status >= 400 ? ' ' + String(r.texte).slice(0, 200) : ''));
        }
        if (forme) { break; }
      }
      if (forme) { break; }
    }
    if (!forme) {
      fs.writeFileSync(path.join(dossier, serie.nom + '.rien.txt'), refus.join('\n') + '\n', 'utf8');
      bilan.push(serie.nom + ' : rien'); noter(titre + ' : France Travail ne donne rien sous cette forme, série passée'); continue;
    }

    const liste = activites(serie.activite, codes), total = liste.length * serie.territoires.length;
    let fait = 0, avec = 0, manques = 0, deSuite = 0;
    noter(titre + ' : ' + total + ' demandes');
    for (const t of serie.territoires) {
      for (const code of liste) {
        const k = t[0] + ':' + t[1] + ':' + code;
        fait += 1;
        if (faits.has(k)) { continue; }
        const d = demande(serie, forme, t, code);
        const r = await demander(d.chemin, d.corps);
        // Pas de réponse (coupure) : rien n'est noté, la demande sera refaite au prochain lancement.
        if (!r) {
          manques += 1; deSuite += 1;
          if (deSuite >= 20) { noter('Trop d’échecs à la suite : la connexion à internet est sans doute coupée. Relancez la même commande plus tard.'); return false; }
          continue;
        }
        deSuite = 0;
        if (remplie(r.rep)) { avec += 1; }
        fs.appendFileSync(fichier, JSON.stringify({ k, p: forme.periode, n: forme.nomenclature, s: r.status, r: alleger(r.rep) }) + '\n', 'utf8');
        if (fait % 500 === 0) { noter(titre + ' : ' + fait + ' sur ' + total); }
      }
    }
    bilan.push(serie.nom + ' : ' + avec + ' réponses avec chiffres' + (manques ? ', ' + manques + ' à refaire' : ''));
    noter(titre + ' : terminé');
  }
  fs.writeFileSync(fin, bilan.join('\n') + '\n', 'utf8');
  noter('TERMINÉ. Vous pouvez fermer cette fenêtre : Claude lira les résultats.');
  return true;
}

if (require.main === module) {
  toutRecuperer().catch((e) => { console.log('Le programme s’est arrêté : ' + e.message + (e.cause ? ' (' + e.cause.code + ')' : '') + '. Relancez la même commande : il reprendra.'); process.exitCode = 1; });
}

module.exports = { toutRecuperer, SERIES, API, demande, activites };
