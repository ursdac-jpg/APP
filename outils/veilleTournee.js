/* ============================================================
   veilleTournee.js  --  le journal de « La tournée de Claude » (consigne 818, 12/12/2026)
   ------------------------------------------------------------
   Une tournée écrit ce qu'elle a fait dans outils/tournees/AAAA-MM-JJ/journal.json (dossier privé, ignoré par Git).
   Ce module sert au script scripts/tournee.js (qui écrit) et à l'outil de veille (qui LIT seulement) pour :
     - reconnaître, dans le sas, ce qui vient d'une tournée, par une empreinte du texte proposé ;
     - décider si une proposition est « avec preuve » (validable en un clic). C'est ce code qui décide, pas l'avis écrit :
       page officielle en https, passage recopié, ChatGPT d'accord, rien en attente.
   Une proposition modifiée après coup n'a plus la même empreinte : elle redevient « à la main ».
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DOSSIER = ['outils', 'tournees'];
const RE_JOUR = /^\d{4}-\d{2}-\d{2}$/;
const PASSAGES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

function norme(s) { return String(s === undefined || s === null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
function empreinte(s) { return crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16); }

// sorte 'fiche' : { genre: 'maj' | 'nouv' | 'ret', fiche, texte, raison } ; sorte 'changement' : { mois, intitule, ce_qui_change, source_url }
function cle(sorte, o) {
  const x = o || {};
  if (sorte === 'changement') { return 'chg|' + String(x.mois || '') + '|' + empreinte([x.intitule, x.ce_qui_change, x.source_url].map(norme).join('|')); }
  if (x.genre === 'ret') { return 'ret|' + String(x.fiche || '') + '|' + empreinte(norme(x.raison)); }
  return String(x.genre || 'maj') + '|' + String(x.fiche || '') + '|' + empreinte(norme(x.texte));
}

function niveau(avis) {
  const a = avis || {};
  if (String(a.attente || '').trim()) { return 'attente'; }
  const page = /^https:\/\/\S+$/.test(String(a.page || '').trim());
  const lu = String(a.passage_lu || '').trim().length >= 20;
  return page && lu && a.chatgpt === 'accord' ? 'preuve' : 'regarder';
}

function lireJson(chemin) { try { return JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch (e) { return null; } }

// Tous les journaux, du plus ancien au plus récent : pour une même proposition, le dernier avis l'emporte.
function lireJournaux(racine) {
  const base = path.resolve(racine, DOSSIER.join('/'));
  let jours = [];
  try { jours = fs.readdirSync(base).filter(function (n) { return RE_JOUR.test(n); }).sort(); } catch (e) { jours = []; }
  const r = { ok: true, derniere: '', propositions: {}, taches: {}, journaux: [] };
  jours.forEach(function (jour) {
    const j = lireJson(path.join(base, jour, 'journal.json'));
    if (!j || typeof j !== 'object') { return; }
    r.derniere = jour;
    (Array.isArray(j.propositions) ? j.propositions : []).forEach(function (p) {
      if (!p || !p.cle) { return; }
      r.propositions[p.cle] = { date: jour, niveau: niveau(p), controleComplet: /^fiches-rayon-/.test(String(p.fichier || '')), page: String(p.page || ''), passage_lu: String(p.passage_lu || ''), chatgpt: String(p.chatgpt || ''), attente: String(p.attente || '') };
    });
    (Array.isArray(j.taches) ? j.taches : []).forEach(function (id) { r.taches[String(id)] = jour; });
    r.journaux.push({ date: jour, demandes: j.demandes || [], passages: j.passages || {}, ajout: String(j.ajout || ''), perplexity: j.perplexity || [], aOuvrir: j.aOuvrir || [], controles: (j.controles || []).length });
  });
  return r;
}

module.exports = { DOSSIER: DOSSIER, PASSAGES: PASSAGES, cle: cle, niveau: niveau, norme: norme, lireJournaux: lireJournaux };
