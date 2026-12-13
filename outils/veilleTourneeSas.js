/* ============================================================
   veilleTourneeSas.js  --  ce que la tournée range seule dans les sas (consigne 842, 13/12/2026)
   ------------------------------------------------------------
   verser : les fiches et les changements déposés par la tournée entrent dans les sas, sans que Denis ait à les verser carte par carte.
   deposer : les mots. Chacun arrive avec sa famille, son texte, son « En savoir plus » et, s'il a des chiffres, son bloc daté.
   Il est rangé dans « Ma liste » (outils/sas/mots.sas.txt) en rédaction : Denis le lit et le publie dans « Les mots à valider » du Lexique.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const ideesLexique = require('./veilleIdees.js');
const motsLexique = require('./veilleMots.js');
const lexique = require('./veilleLexique.js');
const ressemblance = require('./veilleRessemblance.js');

// liste : [{ mot, origine, titre, univers, registres, variantes, corps, plus: { titre, corps }, details?, relations?, titreDeTri?, type?, gabarit? }]
// Rend { ok, deposes: [titres], avertissements } ou { ok: false, erreur } : un seul mot à corriger et rien n'est déposé.
function deposer(racine, liste, opt) {
  if (!Array.isArray(liste) || !liste.length) { return { ok: false, erreur: 'Aucun mot à déposer.' }; }
  const lx = fs.readFileSync(path.join(racine, 'data', 'lexique.js'), 'utf8'), existants = lexique.lireMots(lx);
  if (!existants) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
  const depot = (opt && opt.depot) || require('./veilleDepot.js').creerDepot(racine);
  const prets = [], avertissements = [];
  for (const x of liste) {
    const titre = String((x && x.titre) || (x && x.mot) || '').trim();
    if (!titre) { return { ok: false, erreur: 'Un mot sans titre.' }; }
    if (!x.plus || !x.plus.titre || !x.plus.corps) { return { ok: false, erreur: titre + ' : il manque le « En savoir plus » (second niveau).' }; }
    if (ideesLexique.chercherDansLexique(titre, existants).exact) { return { ok: false, erreur: titre + ' : ce mot est déjà dans le Lexique.' }; }
    const champs = { type: x.type === 'notion' ? 'notion' : 'terme', gabarit: x.gabarit || '', titre: titre, titreDeTri: x.titreDeTri || motsLexique.titreDeTriPropose(titre), univers: x.univers, registres: x.registres || [], variantes: x.variantes || [], corps: x.corps || '', relations: x.relations || [], plus: x.plus, details: x.details || null };
    const id = titre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const v = motsLexique.verifierMot(Object.assign({ id: id }, champs), existants, { nouveau: true, transition: [] });
    if (v.erreurs.length) { return { ok: false, erreur: titre + ' : ' + v.erreurs[0] }; }
    if (champs.variantes.length < 2) { return { ok: false, erreur: titre + ' : il faut au moins 2 mots de recherche.' }; }
    const double = v.avertissements.filter(function (a) { return /est déjà un mot de recherche/.test(a); })[0];
    if (double) { return { ok: false, erreur: titre + ' : ' + double + ' Complétez le mot existant au lieu d\'en créer un second.' }; }
    v.avertissements.forEach(function (a) { avertissements.push(titre + ' : ' + a); });
    prets.push({ mot: titre, origine: String(x.origine || ''), champs: champs });
  }
  const connues = () => ideesLexique.parser(fs.existsSync(path.join(racine, ideesLexique.CHEMIN_LISTE)) ? fs.readFileSync(path.join(racine, ideesLexique.CHEMIN_LISTE), 'utf8') : '');
  const nouveaux = prets.filter(function (p) { return !connues().some(function (l) { return motsLexique.norm(l.mot) === motsLexique.norm(p.mot); }); });
  if (nouveaux.length) {
    const a = depot.publier([{ type: 'mots-liste', actions: nouveaux.map(function (p) { return { op: 'ajouter', mot: p.mot, porte: 'assistant', origine: p.origine }; }) }]);
    if (!a.ok) { return { ok: false, erreur: a.erreur }; }
  }
  const lignes = connues(), actions = [];
  for (const p of prets) {
    const l = lignes.filter(function (x) { return motsLexique.norm(x.mot) === motsLexique.norm(p.mot); })[0];
    if (!l) { return { ok: false, erreur: p.mot + ' : introuvable dans « Ma liste » après l\'ajout.' }; }
    if (l.etat === 'ecarte') { return { ok: false, erreur: p.mot + ' : ce mot a été écarté, il n\'est pas reproposé.' }; }
    actions.push({ op: 'brouillon', k: l.k, champs: p.champs });
  }
  const b = depot.publier([{ type: 'mots-liste', actions: actions }]);
  if (!b.ok) { return { ok: false, erreur: b.erreur }; }
  return { ok: true, deposes: prets.map(function (p) { return p.mot; }), avertissements: avertissements };
}

// Verse dans les sas les fiches et les changements déposés du jour « depuis » à « jusqu'a », avec le même versement que le bouton « Verser ».
// deja : les clés déjà versées pendant la tournée (une proposition que Denis a écartée ne revient jamais). Les écrans (chiffres, portrait, Europe, réseau) restent à part.
// Jamais deux fiches pour la même information : une fiche nouvelle qui ressemble à une autre (publiée ou du même lot), ou une seconde mise à jour d'une fiche déjà en attente,
// n'entre pas. La tournée compare, réunit dans la fiche existante, ou déclare la distinction (opt.gardees : identifiants de fiches comparées).
function verser(racine, depuis, jusqua, deja, opt) {
  const { creerRetours } = require('./veilleRetours.js');
  const depot = (opt && opt.depot) || require('./veilleDepot.js').creerDepot(racine);
  const vues = new Set(deja || []), sortie = { ok: true, fiches: 0, changements: 0, restes: [], cles: [] };
  const gardees = new Set((opt && opt.gardees) || []), lot = [];
  const enAttente = () => (depot.listerFichesSas ? (depot.listerFichesSas().lignes || []) : []);
  const deRien = { 'fiches-sas-rien': true, 'fiches-sas-deja': true, 'changements-rien': true };
  for (let t = Date.parse(depuis + 'T12:00:00Z'); t <= Date.parse(jusqua + 'T12:00:00Z'); t += 86400000) {
    const jourLu = new Date(t).toISOString().slice(0, 10), [a, mo, d] = jourLu.split('-').map(Number);
    const retours = creerRetours(racine, { maintenant: () => new Date(a, mo - 1, d, 12, 0) }), ranger = [];
    for (const p of retours.propositions().propositions) {
      if (p.erreur) { sortie.restes.push(p.id + ' : ' + p.erreur); continue; }
      if (p.type === 'ecran') { sortie.restes.push(p.id + ' : à relire sur son écran'); continue; }
      const cleP = jourLu + '/' + p.id + '/' + require('crypto').createHash('sha1').update(p.texte || JSON.stringify(p.lignes || [])).digest('hex').slice(0, 12);
      if (vues.has(cleP)) { continue; }
      let actions, nb = 0;
      if (p.type === 'changements') {
        nb = (p.lignes || []).length;
        actions = [{ type: 'changements', actions: [{ op: 'importer', lignes: (p.lignes || []).map((l) => Object.assign({}, l, { origine: 'balayage' })) }] }];
      } else {
        const rayon = /^fiches-rayon-(.+)$/.exec(p.id), l = depot.lireReponseFichesSas({ texte: p.texte, rayon: rayon ? rayon[1] : '' });
        if (!l.ok) { sortie.restes.push(p.id + ' : ' + l.erreur); continue; }
        const items = [];
        for (const x of l.items) {
          const pb = (x.problemes || []).map((q) => (typeof q === 'string' ? q : (q && (q.message || q.texte)) || ''));
          if (pb.some((q) => /ne change rien à la fiche actuelle/.test(q))) { continue; }
          const pr = x.proposition, c = pr.champs || {}, fiche = String(pr.fiche || '');
          if (fiche && !gardees.has(fiche) && (pr.genre === 'nouv' || pr.genre === 'maj')) {
            let pourquoi = '';
            if (pr.genre === 'nouv') {
              const proches = (x.ressemble || []).concat(ressemblance.chercher({ id: fiche, titre: c.titre, tags: c.tags, sources: c.sources, texte: c.texte }, lot, []));
              if (pb.some((q) => /porte déjà cet identifiant/.test(q))) { pourquoi = 'une fiche publiée porte déjà cet identifiant'; }
              else if (proches.length) { pourquoi = 'ressemble à « ' + proches[0].titre + ' » (' + proches[0].id + ') : la compléter plutôt que créer une seconde fiche'; }
              else if (enAttente().some((a) => a.fiche === fiche)) { pourquoi = 'une proposition pour cette fiche attend déjà dans le sas'; }
            } else if (enAttente().some((a) => a.fiche === fiche)) { pourquoi = 'une mise à jour de cette fiche attend déjà dans le sas : réunir les deux dans une seule'; }
            if (pourquoi) { sortie.restes.push(p.id + ' : « ' + fiche + ' » non versée, ' + pourquoi + '. Après comparaison : node scripts/tournee.js garder ' + fiche + ' "<pourquoi>".'); sortie.retenues = (sortie.retenues || 0) + 1; continue; }
          }
          if (pr.genre === 'nouv') { lot.push({ id: fiche, rayon: pr.rayon || '', titre: String(c.titre || ''), tags: c.tags || [], sources: c.sources || [], texte: String(c.texte || '') }); }
          items.push(pr);
        }
        nb = items.length;
        actions = [{ type: 'fiches-sas', actions: [{ op: 'importer', items: items }] }];
      }
      if (nb) {
        const r = depot.publier(actions);
        if (!r.ok && !deRien[r.code]) { sortie.restes.push(p.id + ' : ' + r.erreur); continue; }
        if (r.ok) { sortie[p.type === 'changements' ? 'changements' : 'fiches'] += nb; }
      }
      if (sortie.restes.some((x) => x.startsWith(p.id + ' : «'))) { continue; }
      sortie.cles.push(cleP); ranger.push(p.id + (p.type === 'changements' ? '.json' : '.md'));
    }
    for (const n of ranger) {
      const source = path.join(racine, 'outils', 'retours', jourLu, 'propositions', n), dest = path.join(racine, 'outils', 'retours', '_traitees', jourLu + '-propositions');
      if (fs.existsSync(source)) { fs.mkdirSync(dest, { recursive: true }); fs.renameSync(source, path.join(dest, Date.now() + '-' + n)); }
    }
  }
  return sortie;
}

module.exports = { deposer: deposer, verser: verser };
