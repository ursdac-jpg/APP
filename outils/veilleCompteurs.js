/* veilleCompteurs.js  --  les compteurs des 6 mois (consigne 906 de Denis, 14/12/2026).
   Un chiffre ou un montant non vérifié depuis plus de 6 mois est remplacé, dans l'application, par une phrase générale. À chaque grande tournée, chaque
   compteur repart de zéro : relu sur sa source, puis validé par Denis avec son bouton « C'est bon, je valide ».
   - fiches de « Comprendre le cadre » : « relue » au sas des fiches (les mots du Lexique qui les suivent changent avec elles) ;
   - mots du Lexique qui ont leur propre date, et fichiers de « Comprendre les chiffres » : sas des compteurs (outils/sas/compteurs.sas.txt) ;
   - « Qui fait quoi » (consigne 909, règle validée par Denis le 14/12/2026) : une fiche repart si son site répond et si l'activité est toujours ouverte
     au répertoire officiel (quand elle a un numéro d'entreprise) ; sans site, le répertoire officiel suffit, comme pour le test des adresses. Une page
     d'offres repart si elle répond. Jamais une date posée là où il n'y en avait pas.
   Aucune dépendance (Node seul). L'application ne lit pas le sas. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ficheChamps = require('./veilleFiche.js');
const fichesSas = require('./veilleFichesSas.js');

const SEUIL_MOIS = 6;
const CHEMIN_SAS = 'outils/sas/compteurs.sas.txt';
const CHEMIN_LEXIQUE = 'data/lexique.js';
const DOSSIER_CHIFFRES = 'modules/comprendre-les-chiffres/contenu';
const ENTETE = '# Compteurs des 6 mois relus, à valider par Denis : « lexique | mot » ou « chiffres | fichier ». L\'application NE LIT PAS ce fichier.\n';
const logique = require('../modules/mon-territoire/logique.js');
const controleSas = require('./veilleControleSas.js');
const REGISTRES = { lieux: logique.MT_COLONNES_LIEUX, employeurs: logique.MT_COLONNES_EMPLOYEURS, offres: logique.MT_COLONNES_OFFRES };
const CHEMIN_NON = 'outils/controles/annuaire_non_confirmes.json';
const GROUPES = ['lexique', 'chiffres', 'lieux', 'employeurs', 'offres'];
const cheminRegistre = function (nom) { return 'modules/mon-territoire/contenu/' + nom + '.txt'; };
const RE_CHIFFRES = /^[a-z0-9][a-z0-9-]{0,80}\.md$/;
const RE_VERIFIE_LE = /(["']?verifieLe["']?\s*:\s*["'])(\d{4}-\d{2}-\d{2})(["'])/g;

function lire(p) { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return ''; } }
function champ(entete, nom) { const m = new RegExp('^' + nom + ':\\s*["\']?([0-9]{4}-[0-9]{2}(?:-[0-9]{2})?)', 'm').exec(entete); return m ? m[1] : ''; }
function echeance(date, mois) { const d = new Date((date.length === 7 ? date + '-01' : date) + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + (mois || SEUIL_MOIS)); return d.toISOString().slice(0, 10); }

function fichesDuCadre(racine) {
  const base = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu'), sortie = [];
  let rayons = []; try { rayons = fs.readdirSync(base); } catch (e) { return sortie; }
  rayons.forEach(function (rayon) {
    if (rayon === 'balayage' || rayon === 'methode') { return; }
    let noms = []; try { noms = fs.readdirSync(path.join(base, rayon)); } catch (e) { return; }
    noms.forEach(function (n) {
      if (!/\.md$/.test(n) || /\.collecte\.md$/.test(n) || n.toLowerCase() === 'readme.md') { return; }
      const texte = lire(path.join(base, rayon, n)).replace(/\r\n/g, '\n'), fin = texte.indexOf('\n---', 4), entete = texte.slice(0, fin);
      if (fin < 0 || /^statut:\s*(retire|abandonne)/m.test(entete) || !ficheChamps.aChiffres(texte.slice(fin + 4))) { return; }
      sortie.push({ groupe: 'fiches', id: n.replace(/\.md$/, ''), rayon: rayon, date: champ(entete, 'verifie_le'), titre: (/^titre:\s*(.*)$/m.exec(entete) || [])[1] || '' });
    });
  });
  return sortie;
}

function motsDe(source) {
  const bac = {};
  vm.createContext(bac); vm.runInContext(String(source).replace(/^(const|let) /gm, 'var '), bac);
  return [].concat(bac.LEXIQUE_FICHES || [], bac.LEXIQUE_SECOND_NIVEAU || []);
}
function renvoisVersFiches(racine) {
  const m = {};
  lire(path.join(racine, 'outils', 'lexique_chiffres_depuis_fiches.txt')).split(/\r?\n/).forEach(function (l) { const c = l.split('|').map(function (x) { return x.trim(); }); if (c.length === 2 && l.charAt(0) !== '#') { m[c[0]] = c[1]; } });
  return m;
}
// Une ligne par date portée par un mot. Le bloc « Les chiffres à jour » d'un mot lié suit sa fiche ; son « En savoir plus » garde sa propre date.
function motsDuLexique(racine) {
  const source = lire(path.join(racine, CHEMIN_LEXIQUE)), renvois = renvoisVersFiches(racine), sortie = [];
  if (!source) { return sortie; }
  motsDe(source).forEach(function (mot) {
    (function parcourir(o, cle) {
      if (!o || typeof o !== 'object') { return; }
      if (typeof o.verifieLe === 'string') { sortie.push({ groupe: 'lexique', id: mot.id, date: o.verifieLe, fiche: cle === 'detailsAJour' && renvois[mot.id] ? renvois[mot.id] : '' }); }
      Object.keys(o).forEach(function (k) { parcourir(o[k], k); });
    })(mot, '');
  });
  return sortie;
}

function fichiersChiffres(racine) {
  let noms = []; try { noms = fs.readdirSync(path.join(racine, DOSSIER_CHIFFRES)); } catch (e) { return []; }
  return noms.filter(function (n) { return RE_CHIFFRES.test(n); }).map(function (n) { return { groupe: 'chiffres', id: n, date: champ(lire(path.join(racine, DOSSIER_CHIFFRES, n)), 'verifie_le') }; }).filter(function (x) { return x.date; });
}

// Les lignes datées des registres de « Qui fait quoi ».
function fichesAnnuaire(racine, nom) {
  const colonnes = REGISTRES[nom], sortie = [];
  lire(path.join(racine, cheminRegistre(nom))).split(/\r?\n/).forEach(function (l) {
    if (!l.trim() || l.charAt(0) === '#' || l.indexOf('|') === -1) { return; }
    const c = l.split('|').map(function (x) { return x.trim(); }), v = {};
    colonnes.forEach(function (k, i) { v[k] = c[i] || ''; });
    if (/^\d{4}-\d{2}-\d{2}$/.test(v.date)) { sortie.push({ groupe: nom, id: v.id, date: v.date, valeurs: v }); }
  });
  return sortie;
}
function annuaireComplet(racine) { return Object.keys(REGISTRES).reduce(function (l, nom) { return l.concat(fichesAnnuaire(racine, nom)); }, []); }

// Ce que le test des adresses de la tournée permet de dire d'une fiche : '' (elle repart) ou la raison pour laquelle elle ne repart pas.
function raisonDeNePasRedater(nom, fiche, resultat, etatRepertoire, depuis) {
  if (!resultat || String(resultat.date || '').slice(0, 10) < depuis) { return 'pas testée depuis le début de la tournée'; }
  const siteConfirme = resultat.verdict === 'complet' || resultat.verdict === 'partiel';
  if (nom === 'offres') { return siteConfirme ? '' : 'page non confirmée (' + resultat.motif + ')'; }
  const repertoire = resultat.repertoire ? resultat.repertoire.etat : etatRepertoire;
  if (repertoire && repertoire !== 'ouvert') { return 'activité non confirmée au répertoire officiel (' + repertoire + ')'; }
  if (resultat.repertoire) { return ''; }
  if (/^https:\/\//.test(fiche.site || '')) { return siteConfirme ? '' : 'site non confirmé (' + resultat.motif + ')'; }
  return repertoire === 'ouvert' ? '' : 'ni site ni numéro d’entreprise : à confirmer à la main';
}

// Trie tout l'annuaire d'après le dernier test des adresses (et interroge le répertoire officiel quand le test ne l'a pas fait).
// Rend { redater: { lieux, employeurs, offres }, non: [{ groupe, id, raison }] } ; n'écrit que la liste des non confirmées (fichier de travail, hors Git).
async function examinerAnnuaire(racine, depuis, options) {
  const o = options || {}, redater = { lieux: [], employeurs: [], offres: [] }, non = [];
  for (const nom of Object.keys(REGISTRES)) {
    let resultats = {}; try { resultats = JSON.parse(lire(path.join(racine, 'outils', 'controles', 'registre_' + nom + '.json'))).cartes || {}; } catch (e) { resultats = {}; }
    for (const f of fichesAnnuaire(racine, nom)) {
      if (f.date >= depuis) { continue; }
      const r = resultats[f.id], siret = nom === 'offres' ? '' : (/\b\d{14}\b/.exec(f.valeurs.source || '') || [''])[0];
      let etat = '';
      if (siret && r && !r.repertoire) { etat = (await controleSas.lireRepertoire(siret, o.fetch)).etat; }
      const raison = raisonDeNePasRedater(nom, f.valeurs, r, etat, depuis);
      if (raison) { non.push({ groupe: nom, id: f.id, raison: raison }); } else { redater[nom].push(f.id); }
    }
  }
  const p = path.join(racine, CHEMIN_NON);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify({ depuis: depuis, fiches: non }, null, 1) + '\n');
  return { redater: redater, non: non };
}

function tous(racine) { return fichesDuCadre(racine).concat(motsDuLexique(racine), fichiersChiffres(racine), annuaireComplet(racine)); }

// ---------- le sas ----------
function lireSas(texte) {
  const s = {};
  GROUPES.forEach(function (g) { s[g] = []; });
  String(texte || '').split(/\r?\n/).forEach(function (l) {
    const c = l.split('|').map(function (x) { return x.trim(); });
    if (c.length === 2 && l.charAt(0) !== '#' && s[c[0]] && s[c[0]].indexOf(c[1]) === -1) { s[c[0]].push(c[1]); }
  });
  return s;
}
function ecrireSas(s) { return ENTETE + GROUPES.map(function (g) { return s[g].map(function (i) { return g + ' | ' + i + '\n'; }).join(''); }).join(''); }
function lister(racine) { return lireSas(lire(path.join(racine, CHEMIN_SAS))); }

// Ajoute au sas ce qui a été relu. Seuls les mots qui ont leur propre date et les fichiers de chiffres datés sont acceptés.
function deposer(racine, texteSas, demandes) {
  const s = lireSas(texteSas), mots = motsDuLexique(racine).filter(function (x) { return !x.fiche; }), fichiers = fichiersChiffres(racine);
  const inconnus = [];
  (demandes.lexique || []).forEach(function (i) { if (!mots.some(function (x) { return x.id === i; })) { inconnus.push(i); } else if (s.lexique.indexOf(i) === -1) { s.lexique.push(i); } });
  (demandes.chiffres || []).forEach(function (i) { if (!fichiers.some(function (x) { return x.id === i; })) { inconnus.push(i); } else if (s.chiffres.indexOf(i) === -1) { s.chiffres.push(i); } });
  Object.keys(REGISTRES).forEach(function (nom) {
    if (!(demandes[nom] || []).length) { return; }
    const connus = new Set(fichesAnnuaire(racine, nom).map(function (x) { return x.id; })), deja = new Set(s[nom]);
    demandes[nom].forEach(function (i) { if (!connus.has(i)) { inconnus.push(nom + ':' + i); } else if (!deja.has(i)) { deja.add(i); s[nom].push(i); } });
  });
  if (inconnus.length) { return { ok: false, erreur: 'Sans date à remettre à zéro : ' + inconnus.join(', ') + '.' }; }
  return { ok: true, texte: ecrireSas(s) };
}

// Redate, dans data/lexique.js, les dates propres des mots donnés. Vérifié en relisant : rien d'autre ne change.
function redaterLexique(source, ids, aujourdhui, renvois) {
  const mots = motsDe(source), connus = {};
  mots.forEach(function (m) { connus[m.id] = true; });
  const debuts = [], re = /\bid["']?\s*:\s*["']([a-z0-9-]+)["']/g;
  let m;
  while ((m = re.exec(source))) { if (connus[m[1]] === true) { connus[m[1]] = m.index; debuts.push({ id: m[1], i: m.index }); } }
  let sortie = source.slice(0, debuts.length ? debuts[0].i : source.length);
  debuts.forEach(function (d, n) {
    let bloc = source.slice(d.i, n + 1 < debuts.length ? debuts[n + 1].i : source.length);
    if (ids.indexOf(d.id) !== -1) {
      bloc = bloc.replace(RE_VERIFIE_LE, function (tout, avant, date, apres, position) {
        const suit = renvois[d.id] && bloc.lastIndexOf('detailsAJour', position) > bloc.lastIndexOf('suivi', position);
        return suit ? tout : avant + aujourdhui + apres;
      });
    }
    sortie += bloc;
  });
  const sansDates = function (t) { return JSON.stringify(motsDe(t), function (k, v) { return k === 'verifieLe' ? '' : v; }); };
  if (sansDates(sortie) !== sansDates(source)) { return { ok: false, erreur: 'Le Lexique aurait changé ailleurs que dans les dates : rien n\'est écrit.' }; }
  return { ok: true, texte: sortie };
}
// Le fichier des salaires et les trimestres alimentent les « Nouveautés » par leur date : « donnees_du » garde la date des données, pour qu'une simple
// vérification ne les annonce pas comme une mise à jour.
const RE_ANNONCE = /^(salaires-france-insee|\d{4}-\d{2})\.md$/;
// Seule la date déjà écrite dans la colonne « date » des fiches nommées change.
function redaterRegistre(texte, nom, ids, aujourdhui) {
  const i = REGISTRES[nom].indexOf('date'), voulus = new Set(ids);
  return String(texte).split(/(\r?\n)/).map(function (l) {
    if (l.charAt(0) === '#' || l.indexOf('|') === -1) { return l; }
    const c = l.split('|');
    if (!voulus.has(c[0].trim()) || c.length <= i) { return l; }
    c[i] = c[i].replace(/\d{4}-\d{2}-\d{2}/, aujourdhui);
    return c.join('|');
  }).join('');
}
function redaterFichier(texte, aujourdhui, nom) {
  return String(texte).replace(/^(verifie_le:[ \t]*["']?)(\d{4}-\d{2}(?:-\d{2})?)(["']?)(\r?\n)/m, function (t, a, date, b, fin) {
    const garder = RE_ANNONCE.test(String(nom || '')) && !/^donnees_du:/m.test(texte) ? 'donnees_du: ' + date + fin : '';
    return a + aujourdhui.slice(0, date.length) + b + fin + garder;
  });
}

// Le clic de Denis : { chemin: nouveau texte } pour tout ce qui attend au sas, et le sas vidé.
function valider(racine, aujourdhui) {
  const s = lister(racine), prevus = {};
  const nombre = GROUPES.reduce(function (n, g) { return n + s[g].length; }, 0);
  if (!nombre) { return { ok: false, erreur: 'Aucun compteur en attente.' }; }
  if (s.lexique.length) {
    const r = redaterLexique(lire(path.join(racine, CHEMIN_LEXIQUE)), s.lexique, aujourdhui, renvoisVersFiches(racine));
    if (!r.ok) { return r; }
    prevus[CHEMIN_LEXIQUE] = r.texte;
  }
  s.chiffres.forEach(function (n) {
    const texte = lire(path.join(racine, DOSSIER_CHIFFRES, n));
    if (RE_CHIFFRES.test(n) && texte) { prevus[DOSSIER_CHIFFRES + '/' + n] = redaterFichier(texte, aujourdhui, n); }
  });
  Object.keys(REGISTRES).forEach(function (nom) {
    if (s[nom].length) { prevus[cheminRegistre(nom)] = redaterRegistre(lire(path.join(racine, cheminRegistre(nom))), nom, s[nom], aujourdhui); }
  });
  prevus[CHEMIN_SAS] = ecrireSas(lireSas(''));
  return { ok: true, prevus: prevus, nombre: nombre };
}

// Ce qui n'a pas été revérifié depuis le début de la tournée et n'attend pas encore la validation de Denis.
function pasRevus(racine, depuis) {
  const sas = lister(racine), fiches = new Set();
  fichesSas.parserSas(lire(path.join(racine, fichesSas.CHEMIN_SAS))).forEach(function (r) { if (r.fiche) { fiches.add(r.fiche); } });
  // Les fiches de l'annuaire examinées pendant cette tournée et non confirmées vont au bilan : elles ne bloquent pas la tournée et gardent leur date.
  const vues = new Set();
  try { const n = JSON.parse(lire(path.join(racine, CHEMIN_NON))); if (n.depuis === depuis) { n.fiches.forEach(function (x) { vues.add(x.groupe + ':' + x.id); }); } } catch (e) { /* pas encore examiné */ }
  const attente = {}; GROUPES.forEach(function (g) { attente[g] = new Set(sas[g]); });
  return tous(racine).filter(function (x) {
    if (x.date >= depuis.slice(0, x.date.length)) { return false; }   // une date au mois se compare au mois
    if (x.groupe === 'fiches') { return !fiches.has(x.id); }
    if (x.groupe === 'lexique') { return x.fiche ? !fiches.has(x.fiche) : !attente.lexique.has(x.id); }
    return !attente[x.groupe].has(x.id) && !vues.has(x.groupe + ':' + x.id);
  });
}

const NOMS = { fiches: 'Fiches de « Comprendre le cadre » avec des chiffres', lexique: 'Dates des mots du Lexique', chiffres: 'Fichiers de « Comprendre les chiffres »', lieux: 'Structures de « Qui fait quoi »', employeurs: 'Employeurs', offres: 'Pages d’offres' };
const ANS = { lieux: 12, employeurs: 12 };   // les pages d'offres sont signalées à 6 mois (masquées à 12)
function point(racine) {
  const liste = tous(racine);
  return Object.keys(NOMS).map(function (g) {
    const l = liste.filter(function (x) { return x.groupe === g; }), dates = l.map(function (x) { return x.date; }).filter(Boolean).sort();
    return { groupe: g, nom: NOMS[g], nombre: l.length, sansDate: l.length - dates.length, plusAncienne: dates[0] || '', avantLe: dates[0] ? echeance(dates[0], ANS[g]) : '' };
  });
}

module.exports = { CHEMIN_SAS: CHEMIN_SAS, tous: tous, point: point, pasRevus: pasRevus, echeance: echeance, lister: lister, deposer: deposer, valider: valider, redaterLexique: redaterLexique, redaterFichier: redaterFichier, redaterRegistre: redaterRegistre, raisonDeNePasRedater: raisonDeNePasRedater, examinerAnnuaire: examinerAnnuaire, fichesDuCadre: fichesDuCadre };
