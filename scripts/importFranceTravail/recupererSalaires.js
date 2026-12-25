/* Va chercher chez France Travail (API « Marché du travail », francetravail.io), pour chaque métier de l'application : la fourchette et le nombre des offres,
   les salaires des personnes en poste par âge et la difficulté à recruter. C'est DENIS qui lance ce programme : il lit l'identifiant et la clé dans un fichier
   rangé HORS du dépôt, ne les écrit nulle part et ne les envoie qu'au service de connexion de France Travail.
   Usage : node scripts/importFranceTravail/recupererSalaires.js
   Résultat : Documents\FRANCETRAVAIL_donnees\metiers.json (hors du dépôt). Arrêté en route, relancé, il reprend où il en était.
   Pour tout rafraîchir plus tard : effacer ce fichier, puis relancer. */
const fs = require('fs');
const path = require('path');
const { ouvrirAcces, lireCle, DOSSIER } = require('./acces.js');

const FICHIER = path.join(DOSSIER, 'metiers.json');
const BASE = 'https://api.francetravail.io/partenaire/stats-offres-demandes-emploi/v1';
const DROITS = 'api_stats-offres-demandes-emploiv1 offresetdemandesemploi';

/* ---------------- Ce qui est gardé de chaque réponse ---------------- */
// Salaires en poste : [famille de métiers, année, moins de 35 ans, 35 ans et plus, tous âges].
function enPoste(rep) {
  return ((rep && rep.valeursParPeriode) || []).map((v) => {
    const m = {};
    (v.salaireValeurMontant || []).forEach((s) => { m[s.codeNomenclature] = s.valeurPrincipaleMontant; });
    return [v.libActivite, v.codePeriode, m.SAL1 || 0, m.SAL2 || 0, m.SAL3 || 0];
  });
}
// Offres France Travail du dernier trimestre : nombre, et fourchette brute de 8 offres sur 10.
function offres(rep) {
  const v = ((rep && rep.listeValeursParPeriode) || []).filter((x) => x.codeNomenclature === 'PE')[0];
  if (!v) { return null; }
  const d = {};
  (v.listeValeurParCaract || []).forEach((c) => { if (c.codeTypeCaract === 'SALAIRE' && c.nombre) { d[c.codeCaract] = c.nombre; } });
  return { periode: v.codePeriode, nombre: v.valeurPrincipaleNombre || 0, bas: d.SAL_D10 || 0, haut: d.SAL_D90 || 0 };
}
// Difficulté à recruter : les valeurs telles que France Travail les donne, sans les détails.
function tension(rep) {
  return ((rep && rep.listeValeursParPeriode) || []).map((v) => {
    const g = {};
    Object.keys(v).forEach((k) => { if (k === 'codeNomenclature' || k === 'codePeriode' || /^valeur/.test(k)) { g[k] = v[k]; } });
    return g;
  });
}

async function recuperer(options) {
  const { fichier = FICHIER, ecrire = console.log, codes } = options || {};
  const demander = await ouvrirAcces(Object.assign({ base: BASE, droits: DROITS, api: 'Marché du travail', ecrire }, options));
  if (!demander) { return false; }

  const critere = (code, nomenclature, periode) => ({ codeTypeTerritoire: 'NAT', codeTerritoire: 'FR', codeTypeActivite: 'ROME', codeActivite: code,
    codeTypePeriode: periode, codeTypeNomenclature: nomenclature, dernierePeriode: true });

  const liste = codes || Object.keys(require('../../data/contextesRome.js').CONTEXTES_ROME.parCode).sort();
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  const donnees = fs.existsSync(fichier) ? JSON.parse(fs.readFileSync(fichier, 'utf8')) : { releve: '', parCode: {} };
  const reste = liste.filter((c) => !donnees.parCode[c]);
  ecrire(liste.length + ' métiers, ' + reste.length + ' à récupérer. Laissez cette fenêtre ouverte.');

  // La difficulté à recruter se demande à l'année ou au trimestre : on regarde une fois laquelle des deux est acceptée.
  let periodeTension = null;
  for (const periode of ['ANNEE', 'TRIMESTRE']) {
    // Métier témoin très courant : une réponse vide voudrait dire « pas sous cette forme ».
    const r = reste.length ? await demander('/indicateur/stat-perspective-employeur', critere('J1501', 'TYPE_TENSION', periode)) : null;
    if (r && r.rep && tension(r.rep).length) { periodeTension = periode; break; }
  }
  if (reste.length && !periodeTension) { ecrire('La difficulté à recruter n’est pas donnée sous cette forme : elle est laissée de côté.'); }

  const depart = Date.now();
  const sauver = () => { donnees.releve = new Date().toISOString().slice(0, 10); fs.writeFileSync(fichier, JSON.stringify(donnees), 'utf8'); };
  let echecs = 0, faits = 0;
  for (const code of reste) {
    const s = await demander('/indicateur/salaire-rome-fap/NAT/FR?codeRome=' + code);
    const o = s && await demander('/indicateur/stat-offres', critere(code, 'ORIGINEOFF', 'TRIMESTRE'));
    const t = o && periodeTension ? await demander('/indicateur/stat-perspective-employeur', critere(code, 'TYPE_TENSION', periodeTension)) : { rep: null };
    faits += 1;
    if (s && o && t) { donnees.parCode[code] = { poste: enPoste(s.rep), offres: offres(o.rep), tension: tension(t.rep) }; echecs = 0; } else { echecs += 1; }
    if (faits % 25 === 0) { sauver(); }
    if (faits % 100 === 0) {
      ecrire(faits + ' sur ' + reste.length + '. Encore environ ' + Math.max(1, Math.round((Date.now() - depart) / faits * (reste.length - faits) / 60000)) + ' min.');
    }
    if (echecs >= 15) { sauver(); ecrire('France Travail ne répond plus. Ce qui est reçu est gardé : relancez le programme plus tard.'); return false; }
  }
  sauver();
  const manquants = liste.filter((c) => !donnees.parCode[c]).length;
  ecrire('Terminé : ' + (liste.length - manquants) + ' métiers sur ' + liste.length + (manquants ? '. Relancez pour les ' + manquants + ' restants.' : '. Vous pouvez le dire à Claude.'));
  return true;
}

if (require.main === module) {
  recuperer().catch((e) => { console.log('Le programme s’est arrêté : ' + e.message + (e.cause ? ' (' + e.cause.code + ')' : '')); process.exitCode = 1; });
}

module.exports = { recuperer, lireCle, enPoste, offres, tension };
