/* Les fiches d'employeurs publiées SANS aucun numéro (question de Denis, 14/12/2026). Un numéro n'est proposé que s'il est identique dans deux sources
   (mêmes sources que la prospection des employeurs : bottin.fr, OpenStreetMap, liste RGE de l'ADEME, FINESS). Rien n'est publié par ce script.
   node scripts/numerosManquants.js chercher    (une quinzaine de minutes la première fois)
   node scripts/numerosManquants.js deposer     (au sas « Téléphones » : Denis valide) */
'use strict';
const fs = require('fs');
const path = require('path');
const RACINE = path.resolve(__dirname, '..');
const L = require(path.join(RACINE, 'modules/mon-territoire/logique.js'));
const P = require('./prospectionEmployeurs.js');
const FICHIER = path.join(RACINE, 'outils/prospection_structures/employeurs/sans_numero.json');
const attendre = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const lire = function () { try { return JSON.parse(fs.readFileSync(FICHIER, 'utf8')); } catch (e) { return { repertoire: {}, fiches: [] }; } };
const ecrire = function (v) { fs.mkdirSync(path.dirname(FICHIER), { recursive: true }); fs.writeFileSync(FICHIER, JSON.stringify(v)); };
const depot = function () { return require(path.join(RACINE, 'outils/veilleDepot.js')).creerDepot(RACINE); };

async function repertoire(siret) {
  for (let essai = 0; essai < 4; essai++) {
    try {
      const r = await fetch('https://recherche-entreprises.api.gouv.fr/search?q=' + siret, { signal: AbortSignal.timeout(20000) });
      if (r.status === 429) { await attendre(1500 * (essai + 1)); continue; }
      if (!r.ok) { return null; }
      for (const u of (await r.json()).results || []) {
        const e = (u.matching_etablissements || []).find(function (x) { return x.siret === siret; });
        if (e) { return { nom: u.nom_complet, raison: u.nom_raison_sociale, sigle: u.sigle || '', enseignes: (e.liste_enseignes || []).concat(e.nom_commercial ? [e.nom_commercial] : []), insee: e.commune, commune: e.libelle_commune, adresse: e.adresse, ape: e.activite_principale, lat: e.latitude, lon: e.longitude, etat: e.etat_administratif }; }
      }
      return { etat: 'introuvable' };
    } catch (e) { await attendre(1000); }
  }
  return null;
}

/* La règle de Denis (14/12/2026, consigne 913) : un numéro se prend dès que le nom et l'adresse concordent, même sur une seule source. Deux sources d'accord
   suffisent aussi. Jamais un numéro surtaxé (089), et jamais quand les sources se contredisent. */
function retenir(e) {
  const surtaxe = function (t) { return /^089/.test(String(t).replace(/\D/g, '')); };
  const deux = P.recouper(e);
  if (deux) { return surtaxe(deux.tel) ? null : { tel: deux.tel, source: deux.source, base: 'numero-recoupe' }; }
  const s = Object.entries(e.sources);
  if (s.length !== 1 || surtaxe(s[0][1])) { return null; }
  const nom = s[0][0], sur = nom === 'bottin.fr' ? e.memeAdresse : (nom === 'OpenStreetMap' ? e.pres : true);
  if (!sur) { return null; }
  return { tel: s[0][1], source: nom + (nom === 'bottin.fr' || nom === 'OpenStreetMap' ? ', même nom et même adresse' : ', même numéro d’entreprise'), base: 'meme-adresse' };
}

async function chercher() {
  const garde = lire();
  const sansNumero = depot().listerTerritoire('employeurs').lignes.filter(function (l) {
    return l.valeurs.nature === 'local' && !String(l.valeurs.telephone || '').trim() && !L.mtParserEtablissements(l.valeurs.etablissements).some(function (x) { return x.telephone; });
  });
  console.log('employeurs locaux sans numéro :', sansNumero.length);
  const fiches = [], fermes = [];
  let n = 0;
  for (const l of sansNumero) {
    const siret = (/\b\d{14}\b/.exec(l.valeurs.source || '') || [''])[0];
    if (!siret) { continue; }
    let r = garde.repertoire[siret];
    if (!r) { r = await repertoire(siret); if (r) { garde.repertoire[siret] = r; } await attendre(180); if (++n % 200 === 0) { ecrire(garde); console.log('répertoire officiel :', n); } }
    if (!r || r.etat === 'introuvable') { continue; }
    if (r.etat !== 'A') { fermes.push({ id: l.id, nom: l.valeurs.nom, siret: siret }); continue; }
    const e = Object.assign({ id: l.id, siret: siret, sources: {}, site: '' }, r);
    e.noms = [l.valeurs.nom, r.nom, r.raison, r.sigle].concat(r.enseignes).filter(Boolean).map(function (x) { return P.forts(String(x).replace(/\(.*?\)/g, ' ')); }).filter(function (x) { return x.length; });
    fiches.push(e);
  }
  ecrire(garde);
  console.log('actifs :', fiches.length, '; fermés au répertoire :', fermes.length);
  await P.bottin(fiches, true);
  P.carte(fiches);
  await P.fichiersOfficiels(fiches);
  // Un numéro vu pour deux établissements, ou déjà porté par une fiche, ne se propose pas.
  const vus = {}, deja = new Set((fs.readFileSync(path.join(RACINE, 'modules/mon-territoire/contenu/employeurs.txt'), 'utf8').replace(/(\d)[ .](?=\d)/g, '$1').match(/0[1-9]\d{8}/g)) || []);
  fiches.forEach(function (e) { new Set(Object.values(e.sources)).forEach(function (t) { vus[t] = (vus[t] || 0) + 1; }); });
  fiches.forEach(function (e) {
    const partage = Object.values(e.sources).some(function (t) { return vus[t] > 1 || deja.has(t.replace(/ /g, '')); });
    e.confirme = partage ? null : retenir(e);
    e.partage = partage;
  });
  garde.fiches = fiches.map(function (e) { return { id: e.id, siret: e.siret, sources: e.sources, confirme: e.confirme, partage: e.partage }; });
  garde.fermes = fermes;
  ecrire(garde);
  const compte = function (f) { return fiches.filter(f).length; };
  console.log('retenus, deux sources d’accord :', compte(function (e) { return e.confirme && e.confirme.base === 'numero-recoupe'; }));
  console.log('retenus, une source à la même adresse :', compte(function (e) { return e.confirme && e.confirme.base === 'meme-adresse'; }));
  console.log('une source sans adresse concordante :', compte(function (e) { return !e.confirme && !e.partage && Object.keys(e.sources).length === 1; }));
  console.log('sources en désaccord ou numéro partagé :', compte(function (e) { return !e.confirme && (e.partage || Object.keys(e.sources).length > 1); }));
  console.log('rien trouvé :', compte(function (e) { return !Object.keys(e.sources).length; }));
  const par = {};
  fiches.forEach(function (e) { Object.keys(e.sources).forEach(function (s) { par[s] = (par[s] || 0) + 1; }); });
  console.log('par source :', JSON.stringify(par));
}

// La page à ouvrir pour relire le numéro : la fiche de l'annuaire, le lieu sur la carte, ou le jeu de données officiel.
function pagesDesNumeros() {
  const dossier = path.join(RACINE, 'outils/prospection_structures/employeurs'), chiffres = function (t) { return String(t || '').replace(/\D/g, '').replace(/^(0033|33)(?=\d{9}$)/, '0'); };
  const annuaire = {}, carte = {};
  try { Object.values(JSON.parse(fs.readFileSync(path.join(dossier, 'bottin.json'), 'utf8')).pages).flat().forEach(function (x) { (annuaire[chiffres(x.tel)] = annuaire[chiffres(x.tel)] || []).push(x); }); } catch (e) { /* pas d'annuaire lu */ }
  try { JSON.parse(fs.readFileSync(path.join(dossier, 'osm_24_87.json'), 'utf8')).elements.forEach(function (x) { const t = x.tags.phone || x.tags['contact:phone']; if (t) { carte[chiffres(String(t).split(/[;,\/]/)[0])] = 'https://www.openstreetmap.org/' + x.type + '/' + x.id; } }); } catch (e) { /* pas de carte */ }
  return function (e) {
    const t = chiffres(e.confirme.tel);
    if (e.sources['bottin.fr'] && annuaire[t]) { const x = annuaire[t].find(function (y) { return y.url; }); if (x) { return x.url; } }
    if (e.sources.OpenStreetMap && carte[t]) { return carte[t]; }
    return 'https://data.ademe.fr/datasets/liste-des-entreprises-rge-2';
  };
}

function deposer() {
  const garde = lire(), d = depot(), prev = require(path.join(RACINE, 'outils/veillePrevalidees.js'));
  const cheminSas = path.join(RACINE, 'outils/sas/complements.sas.txt');
  const attendus = new Set(d.listerSas('complements').lignes.filter(function (c) { return !c.generee; }).map(function (c) { return c.valeurs.cible; }));
  const sans = new Set(d.listerTerritoire('employeurs').lignes.filter(function (l) { return !String(l.valeurs.telephone || '').trim(); }).map(function (l) { return l.id; }));
  const bons = (garde.fiches || []).filter(function (e) { return e.confirme && sans.has(e.id) && !attendus.has(e.id); });
  if (!bons.length) { console.log('Rien à déposer.'); return; }
  const page = pagesDesNumeros();
  const lignes = bons.map(function (e) { return [e.id, 'employeurs', e.confirme.tel, page(e)].join(' | '); });
  fs.writeFileSync(cheminSas, fs.readFileSync(cheminSas, 'utf8').replace(/\s*$/, '\n') + lignes.join('\n') + '\n');
  const cartes = d.listerSas('complements').lignes.filter(function (c) { return !c.generee; }), base = {};
  bons.forEach(function (e) { base[e.id] = e.confirme.base; });
  const chemin = path.join(RACINE, prev.CHEMIN.join('/'));
  fs.writeFileSync(chemin, prev.ecrire(fs.readFileSync(chemin, 'utf8'), 'complements', cartes.filter(function (c) { return base[c.valeurs.cible]; }).map(function (c) { return { id: c.id, base: base[c.valeurs.cible], valeurs: c.valeurs }; }), cartes.map(function (c) { return c.id; })));
  console.log(lignes.length, 'numéros au sas « Téléphones » ;', cartes.filter(function (c) { return c.prevalidee || base[c.valeurs.cible]; }).length, 'prêts. Enregistrez les deux fichiers (git commit).');
}

if (require.main === module) {
  if (process.argv[2] === 'chercher') { chercher(); } else if (process.argv[2] === 'deposer') { deposer(); } else { console.log('chercher | deposer'); }
}
