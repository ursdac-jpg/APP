/* Produit data/chiffresMetiers.js à partir de ce que recupererSalaires.js a rapporté de chez France Travail (bloc « Salaire et emploi » de la fiche métier).
   Usage : node scripts/importFranceTravail/genererChiffres.js
   Lit Documents\FRANCETRAVAIL_donnees\metiers.json (hors du dépôt). Aucune clé n'est nécessaire. */
const fs = require('fs');
const path = require('path');
const os = require('os');

// Une offre saisie « par an » au lieu de « par mois » donne des fourchettes comme 1 810 à 30 000 € : au-delà de ce rapport, elle n'est pas gardée.
const RAPPORT_MAX = 3.5;

// France Travail envoie certains « œ » sous forme d’un caractère illisible (ancien codage Windows) : il est rétabli.
const propre = (t) => String(t).replace(/\u009c/g, 'œ').replace(/\u008c/g, 'Œ').replace(/'|\u0092/g, '’').replace(/\s*[\u2013\u2014]\s*/g, ' - ').replace(/\s+/g, ' ').trim();

// Renvoie le contenu du fichier de l'application. parCode[code] = { p: [[rang de la famille, moins de 35 ans, 35 ans et plus, tous âges]],
// o: [nombre d'offres, bas, haut] (bas et haut seulement quand la fourchette est publiée), t: difficulté à recruter de 1 à 5 }.
function construire(recu) {
  const familles = [], parCode = {}, periodes = { poste: {}, offres: {}, tension: {} };
  const noter = (quoi, p) => { periodes[quoi][p] = (periodes[quoi][p] || 0) + 1; };
  Object.keys(recu.parCode).sort().forEach((code) => {
    const r = recu.parCode[code], garde = {};
    const poste = (r.poste || []).filter((x) => x[2] || x[3] || x[4]).map((x) => {
      const nom = propre(x[0]);
      if (familles.indexOf(nom) < 0) { familles.push(nom); }
      noter('poste', x[1]);
      return [familles.indexOf(nom), Math.round(x[2]), Math.round(x[3]), Math.round(x[4])];
    });
    if (poste.length) { garde.p = poste; }
    const o = r.offres;
    const fourchette = o && o.bas && o.haut && o.haut >= o.bas && o.haut <= o.bas * RAPPORT_MAX;
    if (o && (o.nombre || fourchette)) {
      noter('offres', o.periode);
      garde.o = fourchette ? [o.nombre, Math.round(o.bas), Math.round(o.haut)] : [o.nombre];
    }
    const t = (r.tension || []).filter((x) => x.codeNomenclature === 'PERSPECTIVE')[0];
    if (t && t.valeurPrincipaleNombre >= 1 && t.valeurPrincipaleNombre <= 5) { noter('tension', t.codePeriode); garde.t = t.valeurPrincipaleNombre; }
    if (Object.keys(garde).length) { parCode[code] = garde; }
  });
  // La période la plus fréquente : elles sont identiques d'un métier à l'autre, et un écart se verrait ici.
  const periode = (quoi) => Object.keys(periodes[quoi]).sort((a, b) => periodes[quoi][b] - periodes[quoi][a])[0] || '';
  ['poste', 'offres', 'tension'].forEach((q) => { if (Object.keys(periodes[q]).length > 1) { console.log('Attention, plusieurs périodes pour « ' + q + ' » : ' + JSON.stringify(periodes[q])); } });
  return { releve: recu.releve, poste: periode('poste'), offres: periode('offres'), tension: periode('tension'), familles, parCode };
}

if (require.main === module) {
  const recu = JSON.parse(fs.readFileSync(path.join(os.homedir(), 'Documents', 'FRANCETRAVAIL_donnees', 'metiers.json'), 'utf8'));
  const D = construire(recu);
  const lignes = ['/* ============================================================',
    '   data/chiffresMetiers.js -- FICHIER GÉNÉRÉ, NE JAMAIS LE MODIFIER À LA MAIN.',
    '   Chiffres de France Travail (API « Marché du travail », licence ouverte), France entière, salaires BRUTS par mois.',
    '   parCode[code ROME] : p = salaire médian à temps plein des personnes en poste, par famille de métiers [rang dans « familles », moins de 35 ans,',
    '   35 ans et plus, tous âges] ; o = [offres du trimestre, bas, haut de 8 offres sur 10] ; t = difficulté à recruter, de 1 (très faible) à 5 (très élevée).',
    '   Produit par : node scripts/importFranceTravail/genererChiffres.js (après recupererSalaires.js). Chargé à la demande.',
    '   ============================================================ */',
    'var CHIFFRES_METIERS = ' + JSON.stringify(D) + ';', '',
    "if (typeof module !== 'undefined' && module.exports) { module.exports = { CHIFFRES_METIERS: CHIFFRES_METIERS }; }", ''];
  fs.writeFileSync(path.join(__dirname, '..', '..', 'data', 'chiffresMetiers.js'), lignes.join('\n'), 'utf8');
  console.log(Object.keys(D.parCode).length + ' métiers, ' + D.familles.length + ' familles.');
  require('./genererOffres.js');   // le nombre d'offres sert aussi à départager les métiers proposés
}

module.exports = { construire };
