/* ============================================================
   veilleLiensSas.js  --  le sas des corrections de liens (consigne 845, 13/12/2026)
   ------------------------------------------------------------
   Une correction attend ici : « ancienne adresse | nouvelle adresse | pourquoi ». Rien ne change tant que Denis n'a pas validé.
   Au clic, l'adresse est remplacée partout où l'application la cite (registre des adresses, fiches, registres de « Qui fait quoi », Lexique,
   chiffres, textes affichés), et la ligne quitte le sas. Utilisé par outils/veilleDepot.js (types « liens-sas » et « lien-corriger »).
   Format d'une ligne : « identifiant | ancienne | nouvelle | pourquoi | AAAA-MM-JJ ». Aucune dépendance (Node seul).
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const liens = require('./veilleLiens.js');
const adresses = require('./veilleAdresses.js');

const CHEMIN = 'outils/sas/liens.sas.txt';
const ENTETE = '# Corrections de liens en attente de validation : identifiant | ancienne adresse | nouvelle adresse | pourquoi | date.\n# Un lien sort d\'ici quand Denis valide (il est alors remplacé partout) ou écarte. L\'application ne lit pas ce fichier.\n';
const MAX = 200;
const DOSSIERS = ['modules/mon-territoire/contenu/', 'modules/comprendre-le-cadre/contenu/'];

function identifiant(ancienne) { return 'l' + crypto.createHash('sha1').update(String(ancienne)).digest('hex').slice(0, 10); }
function propre(t) { return String(t || '').replace(/[|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300); }

function lire(texte) {
  return String(texte || '').split(/\r?\n/).filter(function (l) { return l.trim() && l.charAt(0) !== '#'; }).map(function (l) {
    const p = l.split(' | ').map(function (x) { return x.trim(); });
    return p.length === 5 ? { id: p[0], ancienne: p[1], nouvelle: p[2], pourquoi: p[3], date: p[4] } : null;
  }).filter(Boolean);
}
function ecrire(lignes) { return ENTETE + lignes.map(function (l) { return [l.id, l.ancienne, l.nouvelle, l.pourquoi, l.date].join(' | '); }).join('\n') + (lignes.length ? '\n' : ''); }

// L'adresse entière, pas le début d'une plus longue : « https://a.fr » ne touche pas « https://a.fr/page ».
function motif(adresse) {
  const sur = String(adresse).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(sur + '(?![A-Za-z0-9_\\-\\/%?=&#+~@:]|\\.[A-Za-z0-9])', 'g');
}
function remplacer(texte, ancienne, nouvelle) {
  return String(texte).replace(motif(ancienne), function () { return nouvelle; });
}

// Tous les fichiers de l'application qui peuvent citer une adresse.
function fichiers(racine) {
  const liste = [].concat.apply([], adresses.FAMILLES.map(function (f) {
    return [].concat.apply([], f.fichiers.map(function (rel) {
      if (rel.slice(-1) !== '/') { return [rel]; }
      try { return fs.readdirSync(path.join(racine, rel)).filter(function (n) { return /\.md$/.test(n); }).map(function (n) { return rel + n; }); } catch (e) { return []; }
    }));
  }));
  DOSSIERS.forEach(function (d) {
    (function parcourir(rel) {
      let noms = []; try { noms = fs.readdirSync(path.join(racine, rel), { withFileTypes: true }); } catch (e) { return; }
      noms.forEach(function (n) {
        if (n.isDirectory()) { parcourir(rel + n.name + '/'); }
        else if (/\.(txt|md)$/.test(n.name) && n.name !== 'README.md' && !/\.collecte\.md$/.test(n.name)) { liste.push(rel + n.name); }
      });
    })(d);
  });
  return liste.filter(function (x, i) { return liste.indexOf(x) === i; });
}

// Les textes à réécrire pour ces corrections : { textes: { chemin: texte }, introuvables: [ids], registres: { 'employeurs:identifiant': true } }.
function corriger(racine, corrections, aujourdhui, courant) {
  const textes = {}, trouves = {}, registres = {};
  const tous = fichiers(racine);
  corrections.forEach(function (c) {
    const re = motif(c.ancienne);
    tous.forEach(function (rel) {
      let t = textes[rel] !== undefined ? textes[rel] : courant(rel);
      if (t === null || t === undefined) { return; }
      re.lastIndex = 0;
      if (!re.test(t)) { return; }
      trouves[c.id] = true;
      if (rel === liens.CHEMIN_LIENS) {   // le registre des adresses redate la ligne : elle vient d'être vérifiée
        const actions = liens.analyser(t).lignes.filter(function (l) { return l.nom && l.adresse === c.ancienne; }).map(function (l) { return { op: 'modifier', nom: l.nom, adresse: c.nouvelle }; });
        const r = actions.length ? liens.appliquer(t, actions, aujourdhui, {}) : null;
        textes[rel] = r && r.ok ? r.texte : remplacer(t, c.ancienne, c.nouvelle);
        return;
      }
      const registre = /^modules\/mon-territoire\/contenu\/(lieux|employeurs|offres)\.txt$/.exec(rel);
      if (registre) {
        t.split(/\r?\n/).forEach(function (l) { re.lastIndex = 0; if (l.charAt(0) !== '#' && re.test(l)) { registres[registre[1] + ':' + l.split('|')[0].trim()] = true; } });
      }
      textes[rel] = remplacer(t, c.ancienne, c.nouvelle);
    });
  });
  return { textes: textes, introuvables: corrections.filter(function (c) { return !trouves[c.id]; }).map(function (c) { return c.id; }), registres: registres };
}

// Actions sur le sas : { op: 'ajouter', ancienne, nouvelle, pourquoi } | { op: 'retirer', id }.
function appliquer(texte, actions, aujourdhui) {
  if (!Array.isArray(actions) || !actions.length || actions.length > MAX) { return { ok: false, erreur: 'Aucune correction de lien à enregistrer (ou trop d’un coup).' }; }
  let lignes = lire(texte);
  for (const a of actions) {
    if (a && a.op === 'retirer') { lignes = lignes.filter(function (l) { return l.id !== a.id; }); continue; }
    if (!a || a.op !== 'ajouter') { return { ok: false, erreur: 'Action inconnue pour les corrections de liens.' }; }
    const ancienne = String(a.ancienne || '').trim(), nouvelle = String(a.nouvelle || '').trim();
    if (!/^https?:\/\/[^\s|]+$/.test(ancienne)) { return { ok: false, erreur: 'Ancienne adresse illisible : ' + ancienne.slice(0, 80) }; }
    if (!liens.adresseValide(nouvelle)) { return { ok: false, erreur: 'La nouvelle adresse doit commencer par https://, sans espace : ' + nouvelle.slice(0, 80) }; }
    if (ancienne === nouvelle) { return { ok: false, erreur: 'La nouvelle adresse est la même que l’ancienne : ' + ancienne.slice(0, 80) }; }
    const l = { id: identifiant(ancienne), ancienne: ancienne, nouvelle: nouvelle, pourquoi: propre(a.pourquoi), date: aujourdhui };
    lignes = lignes.filter(function (x) { return x.id !== l.id; }).concat(l);
  }
  return { ok: true, texte: ecrire(lignes) };
}

module.exports = { CHEMIN: CHEMIN, identifiant: identifiant, lire: lire, ecrire: ecrire, appliquer: appliquer, remplacer: remplacer, fichiers: fichiers, corriger: corriger };
