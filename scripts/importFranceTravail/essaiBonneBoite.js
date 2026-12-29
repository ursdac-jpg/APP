/* ESSAI : demande à La Bonne Boîte (API de France Travail) les entreprises de Dordogne et de Haute-Vienne, pour les métiers déjà proposés dans
   « Employeurs près de chez moi ». C'est DENIS qui lance ce programme (la clé est lue hors du dépôt, voir acces.js). Il ne change rien dans l'application :
   il écrit seulement la liste reçue, pour la comparer ensuite avec nos fiches.
   Usage : node scripts/importFranceTravail/essaiBonneBoite.js
   Résultat : Documents\FRANCETRAVAIL_donnees\bonne-boite.json (hors du dépôt). Arrêté en route, relancé, il reprend où il en était. */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, lireCle, DOSSIER } = require('./acces.js');
const { MT_METIERS_BONNE_BOITE } = require('../../modules/mon-territoire/logique.js');

const FICHIER = path.join(DOSSIER, 'bonne-boite.json');
const BASE = 'https://api.francetravail.io/partenaire/labonneboite/v2';
// Selon les comptes, France Travail demande l'une ou l'autre forme des droits : la seconde n'est essayée que si la première est refusée.
const DROITS = ['api_labonneboitev2 search office', 'api_labonneboitev2'];
const DEPARTEMENTS = [24, 87];
const PAR_PAGE = 100;
const PAGES_MAXIMUM = 30;
const GARDE = ['siret', 'company_name', 'office_name', 'headcount_min', 'headcount_max', 'naf', 'naf_label', 'city', 'citycode', 'postcode',
  'department_number', 'hiring_potential', 'is_high_potential'];

async function connexion(options) {
  const messages = [];
  for (const droits of DROITS) {
    messages.length = 0;
    const demander = await ouvrirAcces(Object.assign({ base: BASE, droits, api: 'La Bonne Boîte', pause: 600 }, options, { ecrire: (l) => messages.push(l) }));
    if (demander) { return demander; }
    if (!messages.some((l) => /invalid_scope/i.test(l))) { break; }
  }
  const ecrire = (options && options.ecrire) || console.log;
  messages.forEach((l) => ecrire(l));
  return null;
}

async function essayer(options) {
  const { fichier = FICHIER, ecrire = console.log, metiers = MT_METIERS_BONNE_BOITE, fichierCle } = options || {};
  if (fichierCle && !lireCle(fichierCle)) { ecrire('Il manque l’identifiant ou la clé dans ' + fichierCle + '.'); return false; }
  const demander = await connexion(options);
  if (!demander) { return false; }

  const codes = [...new Set([].concat(...Object.values(metiers)).map((m) => m[1]))];
  const acquis = fs.existsSync(fichier) ? JSON.parse(fs.readFileSync(fichier, 'utf8')) : { faits: {}, entreprises: {} };
  fs.mkdirSync(path.dirname(fichier), { recursive: true });

  for (const departement of DEPARTEMENTS) {
    for (const rome of codes) {
      const cle = departement + ':' + rome;
      if (acquis.faits[cle] !== undefined) { continue; }
      let total = 0, recus = 0;
      for (let page = 1; page <= PAGES_MAXIMUM; page++) {
        const r = await demander('/recherche?department_number=' + departement + '&rome=' + rome + '&page=' + page + '&page_size=' + PAR_PAGE);
        if (!r || r.status >= 400 || (r.status !== 204 && !r.rep)) {
          ecrire('Arrêt : France Travail ' + (r ? 'a répondu ' + r.status + ' ' + String(r.texte || '').slice(0, 300) : 'ne répond pas') + '.');
          if (r && r.status === 403) { ecrire('L’API « La Bonne Boîte » est soumise à un accord de France Travail : voyez son état dans votre application sur francetravail.io.'); }
          ecrire('Ce qui est déjà reçu est gardé. Relancez plus tard pour continuer.');
          return false;
        }
        const liste = (r.rep && r.rep.items) || [];
        total = (r.rep && r.rep.hits) || total;
        liste.forEach((e) => {
          if (!e.siret) { return; }
          const fiche = acquis.entreprises[e.siret] || { romes: [] };
          GARDE.forEach((k) => { if (e[k] !== undefined && e[k] !== null) { fiche[k] = e[k]; } });
          if (!fiche.romes.includes(rome)) { fiche.romes.push(rome); }
          acquis.entreprises[e.siret] = fiche;
        });
        recus += liste.length;
        if (liste.length < PAR_PAGE || recus >= total) { break; }
      }
      acquis.faits[cle] = { annonces: total, recus };
      fs.writeFileSync(fichier, JSON.stringify(acquis));
      ecrire('Département ' + departement + ', métier ' + rome + ' : ' + recus + ' entreprise(s) reçue(s) sur ' + total + '.');
    }
  }
  ecrire('Terminé : ' + Object.keys(acquis.entreprises).length + ' entreprises différentes. Fichier : ' + fichier);
  return true;
}

module.exports = { essayer, DROITS };

if (require.main === module) { essayer().then((ok) => { if (!ok) { process.exitCode = 1; } }); }
