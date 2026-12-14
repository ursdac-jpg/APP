/* ============================================================
   veilleControleSas.js  --  contrôle AUTOMATIQUE des cartes du sas et des fiches publiées (outil de veille, poste de Denis)
   ------------------------------------------------------------
   Pour chaque carte : le site (ou la page) et la page de recrutement répondent-ils, le nom de l'employeur est-il dans la page, les numéros y figurent-ils, la commune aussi.
   Deux « espaces » : le sas (cartes à vérifier : employeurs, structures, pages d'offres) et le registre publié (fiches à REVÉRIFIER, par exemple tous les six mois).
   Ce que ce contrôle NE FAIT JAMAIS : dater une fiche, écrire dans un registre, valider une carte. Il montre des PREUVES ; la décision (« C'est bon », « Valider ») reste à Denis.
   Les adresses viennent TOUJOURS des fichiers (sas ou registre), jamais de la fenêtre ni d'une page lue : la fenêtre n'envoie que le nom du fichier et des identifiants de cartes.
   Le dernier résultat de chaque carte est gardé dans outils/controles/ (chemins fixes, jamais envoyés sur GitHub : dossier ignoré par Git), avec un résumé du contrôle PRÉCÉDENT pour dire
   « ce qui a changé depuis la dernière fois ». Aucune dépendance (Node seul). Un seul contrôle à la fois ; il tourne en tâche de fond, la page demande l'avancement.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const controle = require('./veilleControle.js');
const annuaire = require('./veilleAnnuaire.js');
const territoire = require('./veilleTerritoire.js');
const logique = require('../modules/mon-territoire/logique.js');

const DOSSIER = ['outils', 'controles'];
const MAX_CARTES = 1000;   // contrôle d'un sas : par paquets
const MAX_CARTES_REGISTRE = 20000;   // registres publiés : TOUTES les fiches (le test du mois s'arrêtait à 1 000 par registre, défaut trouvé le 06/12/2026)
const PARALLELE = 6;
const RE_ID = /^[a-z0-9][a-z0-9-]{0,120}$/;
// Ce qui peut être contrôlé : { genre : [fichiers] } (les compléments de numéros, vides aujourd'hui, ne sont pas pris en charge).
const ORDRE_MENSUEL = ['lieux', 'employeurs', 'offres'];
const JOURS_ENTRE_TESTS = 30;
const RE_PROTECTION_ROBOTS = /^https?:\/\/[^/]*(perfdrive|radware|captcha|datadome|px-cdn|perimeterx|challenges?\.cloudflare|incapsula|imperva|sucuri)/i;
const FICHIERS_CONTROLABLES ={ sas: ['employeurs', 'lieux', 'offres'], registre: ['employeurs', 'lieux', 'offres'] };

// Petit employeur local (brique B.82) : pas de site à lire. Le contrôle demande au répertoire officiel des entreprises si l'établissement (SIRET écrit dans la source
// par le recensement par commune) est toujours ouvert. Seule cette adresse publique est interrogée ; rien n'est écrit.
const RE_PETIT_EMPLOYEUR = /^Petit employeur local ;/;
const RE_SIRET = /SIRET (\d{14})/;
const URL_REPERTOIRE = 'https://recherche-entreprises.api.gouv.fr/search?per_page=5&q=';
function petitEmployeur(v) { return RE_PETIT_EMPLOYEUR.test(String((v && v.source) || '').trim()); }
function siretDe(v) { const m = String((v && v.source) || '').match(RE_SIRET); return m ? m[1] : ''; }
// Rend { etat: 'ouvert' | 'ferme' | 'introuvable' | 'sans-reponse', url } (url : la page publique de l'établissement, à ouvrir à la main).
// « ferme » avec « demenage » : cet établissement est fermé, mais l'entreprise reste ouverte à l'adresse donnée (à corriger, pas à retirer).
// Le répertoire officiel refuse (erreur 429) quand les demandes arrivent trop vite : elles partent donc espacées, et une demande refusée est reposée après une attente.
const ECART_REPERTOIRE = 200;                           // millisecondes entre deux départs
const ATTENTES_REPERTOIRE = [1000, 2000, 4000, 8000];   // après un refus, puis on abandonne
let departRepertoire = 0;
function patienter(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
async function attendreSonTour(ecart) {
  const maintenant = Date.now(), depart = Math.max(maintenant, departRepertoire);
  departRepertoire = depart + ecart;
  if (depart > maintenant) { await patienter(depart - maintenant); }
}
async function lireRepertoire(siret, appeler, reglages) {
  const url = 'https://annuaire-entreprises.data.gouv.fr/etablissement/' + siret;
  const rg = reglages || {};
  const ecart = rg.ecart === undefined ? (appeler ? 0 : ECART_REPERTOIRE) : rg.ecart;
  const attentes = rg.attentes || ATTENTES_REPERTOIRE;
  try {
    let r;
    for (let essai = 0; ; essai++) {
      await attendreSonTour(ecart);
      r = await (appeler || fetch)(URL_REPERTOIRE + siret, { signal: AbortSignal.timeout(20000) });
      if (r.status !== 429 || essai >= attentes.length) { break; }
      await patienter(attentes[essai]);
    }
    if (!r.ok) { return { etat: 'sans-reponse', url: url }; }
    const j = await r.json();
    let trouve = null, entreprise = null;
    (j.results || []).forEach(function (u) { (u.matching_etablissements || []).forEach(function (e) { if (e.siret === siret) { trouve = e; entreprise = u; } }); });
    if (!trouve) { return { etat: 'introuvable', url: url }; }
    if (trouve.etat_administratif === 'A') { return { etat: 'ouvert', url: url }; }
    const siege = entreprise.siege || {};
    const demenage = entreprise.etat_administratif === 'A' && siege.etat_administratif === 'A' && siege.siret !== siret ? String(siege.adresse || '').trim() : '';
    return demenage ? { etat: 'ferme', url: url, demenage: demenage } : { etat: 'ferme', url: url };
  } catch (e) { return { etat: 'sans-reponse', url: url }; }
}

// Les adresses https écrites dans la colonne « source » d'une fiche (au plus 3) : pages où le numéro a été relevé. Ni l'annuaire officiel (interrogé à part), ni les répertoires de données.
const RE_SOURCE_INUTILE = /service-public\.gouv\.fr|api-lannuaire|data\.gouv\.fr|annuaire-entreprises|recherche-entreprises|pagesjaunes|google\.|facebook\./i;
function sourcesDe(v) {
  const brut = String((v && v.source) || '').match(/https:\/\/[^\s;,)"'«»]+/g) || [];
  return brut.filter(function (u, i) { return brut.indexOf(u) === i && !RE_SOURCE_INUTILE.test(u); }).slice(0, 3);
}
function avecSources(tache, v) { const s = sourcesDe(v); if (s.length) { tache.sources = s; } return tache; }

function adresseHttps(v) { const s = String(v || '').trim(); return /^https:\/\/\S+$/.test(s) ? s : ''; }

// Les adresses et les numéros à vérifier d'une carte (ligne rendue par depot.listerSas(fichier) ou depot.listerTerritoire(fichier)).
function tachesDeCarte(l, fichier) {
  const v = l.valeurs || {}, f = fichier || 'employeurs';
  if (f === 'offres') { return { id: l.id, nom: v.employeur || v.nom || l.nom || '', commune: '', site: adresseHttps(v.page), recrutement: '', numeros: [] }; }
  if (f === 'lieux') { return avecSources({ id: l.id, nom: v.nom || l.nom || '', commune: v.commune || '', site: adresseHttps(v.site), recrutement: '', numeros: String(v.telephone || '').trim() ? [String(v.telephone).trim()] : [] }, v); }
  const etabs = l.etabs || [], numeros = [];
  if (String(v.telephone || '').trim()) { numeros.push(String(v.telephone).trim()); }
  etabs.forEach(function (e) { if (e.telephone && numeros.indexOf(e.telephone) === -1) { numeros.push(e.telephone); } });
  return avecSources({ id: l.id, nom: v.nom || l.nom || '', commune: etabs.length ? etabs[0].commune : '', site: adresseHttps(v.site), recrutement: adresseHttps(v.recrutement), numeros: numeros, siret: petitEmployeur(v) ? siretDe(v) : '' }, v);
}

// Le verdict d'une carte, avec son motif. Jamais une décision : un indice pour trier.
//   complet : le site répond avec le nom de l'employeur, la page de recrutement (s'il y en a une) répond, ET chaque numéro de la carte est retrouvé sur une page lue ;
//   partiel : le site est bon mais il reste à compléter à la main (un numéro non retrouvé, ou une page de recrutement qui ne répond pas) ;
//   main    : le site ne peut pas être confirmé (sans site, introuvable, refuse les robots, sans réponse, mène ailleurs, nom non retrouvé).
// Rend { verdict, motif }.
function verdictDe(r) {
  // Petit employeur local : le verdict vient du répertoire officiel (ouvert = confirmé ; fermé = à traiter ; sinon à regarder à la main).
  if (r.repertoire) { return r.repertoire.etat === 'ouvert' ? { verdict: 'complet', motif: '' } : (r.repertoire.etat === 'ferme' ? { verdict: 'main', motif: 'ferme-repertoire' } : { verdict: 'main', motif: 'repertoire-incertain' }); }
  const s = r.site;
  if (!s || !s.url) { return { verdict: 'main', motif: 'sans-site' }; }
  if (s.etat === 'absente') { return { verdict: 'main', motif: 'introuvable' }; }
  if (s.etat === 'refuse') { return { verdict: 'main', motif: 'refuse' }; }
  if (s.etat === 'sans-reponse') { return { verdict: 'main', motif: 'sans-reponse' }; }
  if (s.etat === 'ailleurs') { return { verdict: 'main', motif: 'ailleurs' }; }
  if (s.etat !== 'repond') { return { verdict: 'main', motif: 'sans-reponse' }; }
  if (!(s.nomTitre || s.nomPage)) { return { verdict: 'main', motif: 'nom' }; }
  if (r.recrutement && r.recrutement.etat !== 'repond') { return { verdict: 'partiel', motif: 'recrutement' }; }
  if ((r.numeros || []).some(function (n) { return !n.trouve; })) { return { verdict: 'partiel', motif: 'numero' }; }
  return { verdict: 'complet', motif: '' };
}

// Le résumé d'un résultat, gardé comme « avant » au contrôle suivant.
function resume(r) {
  if (!r) { return null; }
  const nums = r.numeros || [];
  const res = { date: r.date || '', verdict: r.verdict || '', motif: r.motif || '', site: r.site ? r.site.etat : '', recrutement: r.recrutement ? r.recrutement.etat : '', numeros: nums.filter(function (n) { return n.trouve; }).length + '/' + nums.length };
  if (r.repertoire) { res.repertoire = r.repertoire.etat; }   // petit employeur local : ce que disait le répertoire officiel la fois précédente
  return res;
}

function creerControleSas(racine, depot, options) {
  const opt = options || {};
  let travail = { enCours: false, cle: '', fait: 0, total: 0, debut: '', erreur: '' };
  const espaces = {};

  function cleDe(genre, fichier) { return genre + ':' + fichier; }
  function cheminDe(genre, fichier) { return path.resolve(racine, ...DOSSIER, genre + '_' + fichier + '.json'); }
  function espace(genre, fichier) {
    const cle = cleDe(genre, fichier);
    // Un test lancé par un autre programme (la tournée de Claude) est repris : le fichier a changé depuis la dernière lecture.
    const chemin = cheminDe(genre, fichier), ecrit = ecritLe(chemin);
    const garde = espaces[cle];
    if (!garde || (garde.ecrit !== ecrit && !(travail.enCours && travail.cle === cle))) {
      const lus = lireFichier(chemin);
      // Un fichier devenu illisible ne remplace jamais ce qui est déjà en mémoire.
      if (!garde || Object.keys(lus).length) { espaces[cle] = { chemin: chemin, resultats: lus, complet: lireComplet(chemin), ecrit: ecrit }; }
      else { garde.ecrit = ecrit; }
    }
    return espaces[cle];
  }
  function ecritLe(chemin) { try { return fs.statSync(chemin).mtimeMs; } catch (e) { return 0; } }
  // La date du dernier test de TOUT le registre : des fiches ajoutées ensuite ne l'effacent pas (Denis, 14/12/2026 : test fait le matin, « en retard » le soir).
  function lireComplet(chemin) { try { return String(JSON.parse(fs.readFileSync(chemin, 'utf8')).complet || ''); } catch (e) { return ''; } }
  function lireFichier(chemin) {
    try { const j = JSON.parse(fs.readFileSync(chemin, 'utf8')); return (j && j.version === 2 && j.cartes && typeof j.cartes === 'object') ? j.cartes : {}; } catch (e) { return {}; }
  }
  function ecrireFichier(esp) {
    try {
      fs.mkdirSync(path.dirname(esp.chemin), { recursive: true });
      const tmp = esp.chemin + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify({ version: 2, complet: esp.complet || undefined, cartes: esp.resultats }), 'utf8');
      fs.renameSync(tmp, esp.chemin);
      esp.ecrit = ecritLe(esp.chemin);
    } catch (e) { travail.erreur = 'Le résultat n\'a pas pu être gardé sur ce poste : ' + (e && e.message); }
  }

  async function lireUneFois(url, cache) {
    if (!cache.has(url)) { cache.set(url, controle.lireEtClasser(url, { fetch: opt.fetch, resoudre: opt.resoudre })); }
    return cache.get(url);
  }

  // Codes INSEE des communes (fichiers communes-24.txt, communes-87.txt...) : pour interroger l'annuaire officiel. Vide si les fichiers manquent : le contrôle se passe alors de l'annuaire.
  function codesCommunes() {
    try { return territoire.contexteDepuis(racine, String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 10)).communesCodes || {}; } catch (e) { return {}; }
  }

  async function controlerCartes(cartes, esp, fichier) {
    // Structures seulement (l'annuaire officiel de l'administration ne connaît pas les employeurs) : un numéro non retrouvé sur les pages est cherché dans l'annuaire de la commune.
    const codes = fichier === 'lieux' ? codesCommunes() : {}, cacheAnnuaire = new Map();
    const cachePlus = new Map();
    const cache = new Map(), date = String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 16).replace('T', ' ');
    let suivant = 0;
    async function travailleur() {
      while (suivant < cartes.length) {
        const c = cartes[suivant++];
        const sortie = { date: date, nom: c.nom || '' };
        let siteLu = null;
        const numerosTrouves = {};
        c.numeros.forEach(function (n) { numerosTrouves[n] = false; });
        if (c.siret) {
          sortie.repertoire = await lireRepertoire(c.siret, opt.fetch);
          sortie.site = { url: '', etat: 'absente', detail: 'Petit employeur local : pas de site, contrôle par le répertoire officiel des entreprises.' };
        }
        else if (!c.site) { sortie.site = { url: '', etat: 'absente', detail: 'La carte n\'a pas de site : cherchez-le avec « Chercher le site sur le web ».' }; }
        else {
          const s = await lireUneFois(c.site, cache), p = controle.preuvesDePage(s.page, c);
          siteLu = s;
          sortie.site = { url: c.site, etat: s.etat, detail: s.detail, finale: s.finale || '', pagesContact: s.pagesContact || [], recrutementTrouve: s.recrutementTrouve || [] };
          if (p) { Object.assign(sortie.site, { titre: p.titre, nomTitre: p.nomTitre, nomPage: p.nomPage, communeTrouvee: p.communeTrouvee }); p.numeros.forEach(function (x) { if (x.trouve) { numerosTrouves[x.numero] = true; } }); }
        }
        if (c.recrutement) {
          const s = await lireUneFois(c.recrutement, cache), p = controle.preuvesDePage(s.page, c);
          sortie.recrutement = { url: c.recrutement, etat: s.etat, detail: s.detail, finale: s.finale || '' };
          if (p) { Object.assign(sortie.recrutement, { titre: p.titre, nomTitre: p.nomTitre, nomPage: p.nomPage }); p.numeros.forEach(function (x) { if (x.trouve) { numerosTrouves[x.numero] = true; } }); }
        }
        const annuaires = {};
        const codeInsee = c.commune ? codes[logique.mtNormaliser(c.commune)] : '';
        const manquants = c.numeros.filter(function (n) { return !numerosTrouves[n]; });
        if (codeInsee && manquants.length) {
          if (!cacheAnnuaire.has(codeInsee)) { cacheAnnuaire.set(codeInsee, annuaire.lireCommune(codeInsee, { fetch: opt.fetch })); }
          const fiches = await cacheAnnuaire.get(codeInsee);
          if (fiches) { annuaire.preuveAnnuaire({ nom: c.nom, commune: c.commune }, manquants, fiches).forEach(function (p, i) { if (p) { annuaires[manquants[i]] = p; if (p.force === 'nom') { numerosTrouves[manquants[i]] = true; } } }); }
        }
        // Relecture élargie (consigne 749) : pour un numéro encore non retrouvé, les adresses écrites dans la source de la fiche (la page doit porter le nom de la fiche),
        // puis quatre autres pages au plus du même site (agences, magasins, mentions légales...). Une page de plus n'est lue qu'une fois, même pour plusieurs fiches.
        const pagesDePlus = {};
        async function pageDePlus(u) {
          if (!cachePlus.has(u)) { cachePlus.set(u, controle.lireUnePageDePlus(u, { fetch: opt.fetch, resoudre: opt.resoudre })); }
          return cachePlus.get(u);
        }
        function aCompleter() { return c.numeros.some(function (n) { return !numerosTrouves[n]; }); }
        if (aCompleter()) {
          for (const u of (c.sources || [])) {
            if (!aCompleter()) { break; }
            const q = await pageDePlus(u), p = q && controle.preuvesDePage(q.page, c);
            if (p && (p.nomTitre || p.nomPage)) { p.numeros.forEach(function (x) { if (x.trouve && !numerosTrouves[x.numero]) { numerosTrouves[x.numero] = true; pagesDePlus[x.numero] = { url: q.url, genre: 'source' }; } }); }
          }
          for (const u of ((siteLu && siteLu.etat === 'repond' && siteLu.complement) || [])) {
            if (!aCompleter()) { break; }
            const q = await pageDePlus(u), p = q && controle.preuvesDePage(q.page, c);
            if (p) { p.numeros.forEach(function (x) { if (x.trouve && !numerosTrouves[x.numero]) { numerosTrouves[x.numero] = true; pagesDePlus[x.numero] = { url: q.url, genre: 'site' }; } }); }
          }
        }
        sortie.numeros = c.numeros.map(function (n) { const x = { numero: n, trouve: !!numerosTrouves[n] }; if (annuaires[n]) { x.annuaire = annuaires[n]; } if (pagesDePlus[n]) { x.pageDePlus = pagesDePlus[n]; } return x; });
        const vd = verdictDe(sortie); sortie.verdict = vd.verdict; sortie.motif = vd.motif;
        const avant = resume(esp.resultats[c.id]); if (avant) { sortie.avant = avant; }
        esp.resultats[c.id] = sortie;
        travail.fait++;
        if (travail.fait % 25 === 0) { ecrireFichier(esp); }
      }
    }
    await Promise.all(Array.from({ length: Math.min(opt.parallele || PARALLELE, cartes.length) }, travailleur));
  }

  // donnees : { genre: 'sas' | 'registre' (défaut 'sas'), fichier: 'employeurs' | 'lieux' | 'offres' (défaut 'employeurs'), ids: [...] ou tout: true }.
  // Rend tout de suite { ok, total } ; le travail continue en tâche de fond.
  function demarrer(donnees) {
    if (travail.enCours) { return { ok: false, erreur: 'Un contrôle est déjà en cours : attendez sa fin.' }; }
    const d = donnees || {}, genre = d.genre || 'sas', fichier = d.fichier || 'employeurs';
    if (!FICHIERS_CONTROLABLES[genre] || FICHIERS_CONTROLABLES[genre].indexOf(fichier) === -1) { return { ok: false, erreur: 'Ce contrôle ne concerne pas « ' + String(fichier).slice(0, 30) + ' ».' }; }
    const liste = genre === 'sas' ? depot.listerSas(fichier) : depot.listerTerritoire(fichier);
    if (!liste.ok) { return liste; }
    let lignes = liste.lignes;
    if (!d.tout) {
      if (!Array.isArray(d.ids) || !d.ids.length) { return { ok: false, erreur: 'Aucune carte à contrôler.' }; }
      if (d.ids.some(function (i) { return typeof i !== 'string' || !RE_ID.test(i); })) { return { ok: false, erreur: 'Identifiant de carte illisible.' }; }
      const voulus = {}; d.ids.forEach(function (i) { voulus[i] = true; });
      lignes = lignes.filter(function (l) { return voulus[l.id]; });
    }
    lignes = lignes.slice(0, genre === 'registre' ? MAX_CARTES_REGISTRE : MAX_CARTES);
    if (!lignes.length) { return { ok: false, erreur: 'Aucune carte ne correspond.' }; }
    const cartes = lignes.map(function (l) { return tachesDeCarte(l, fichier); }), esp = espace(genre, fichier);
    const lanceLe = String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 16).replace('T', ' ');
    travail = { enCours: true, cle: cleDe(genre, fichier), fait: 0, total: cartes.length, debut: controle.heureDuPoste().slice(0, 16).replace('T', ' '), erreur: '' };
    controlerCartes(cartes, esp, fichier).then(function () { travail.enCours = false; if (d.tout && genre === 'registre') { esp.complet = lanceLe; } ecrireFichier(esp); suiteMensuelle(); }, function (e) { travail.enCours = false; travail.erreur = 'Le contrôle s\'est arrêté : ' + (e && e.message); ecrireFichier(esp); mensuel.enCours = false; mensuel.erreur = travail.erreur; });
    return { ok: true, total: cartes.length };
  }

  // ---------- Le test du mois : les trois registres de « Qui fait quoi », l'un après l'autre, puis un bilan. Rien n'est daté ni modifié : ce sont des PREUVES, la décision reste à Denis. ----------
  let mensuel = { enCours: false, suite: [], erreur: '', debut: '' };
  function suiteMensuelle() {
    if (!mensuel.enCours) { return; }
    if (!mensuel.suite.length) { mensuel.enCours = false; return; }
    const prochain = mensuel.suite.shift(), r = demarrer(typeof prochain === 'string' ? { genre: 'registre', fichier: prochain, tout: true } : { genre: 'registre', fichier: prochain.fichier, ids: prochain.ids });
    if (!r.ok) { mensuel.enCours = false; mensuel.erreur = r.erreur || 'Le test s\'est arrêté.'; }
  }
  function demarrerMensuel() {
    if (travail.enCours) { return { ok: false, erreur: 'Un contrôle est déjà en cours : attendez sa fin.' }; }
    mensuel = { enCours: true, suite: ORDRE_MENSUEL.slice(1), erreur: '', debut: String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 16).replace('T', ' ') };
    const r = demarrer({ genre: 'registre', fichier: ORDRE_MENSUEL[0], tout: true });
    if (!r.ok) { mensuel.enCours = false; return r; }
    return { ok: true, registres: ORDRE_MENSUEL.length };
  }
  // Retester seulement les fiches mises de côté (sites fermés), sans refaire tout le test : les résultats des autres fiches ne bougent pas, et la date du « dernier test complet » non plus.
  function demarrerMisesDeCote() {
    if (travail.enCours) { return { ok: false, erreur: 'Un contrôle est déjà en cours : attendez sa fin.' }; }
    const etapes = [];
    ORDRE_MENSUEL.forEach(function (fichier) {
      const liste = depot.listerTerritoire(fichier), ids = liste && liste.ok ? liste.lignes.filter(function (l) { return l.attente; }).map(function (l) { return l.id; }) : [];
      if (ids.length) { etapes.push({ fichier: fichier, ids: ids }); }
    });
    if (!etapes.length) { return { ok: false, erreur: 'Aucune fiche n’est mise de côté : rien à retester.' }; }
    mensuel = { enCours: true, suite: etapes.slice(1), erreur: '', debut: String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 16).replace('T', ' ') };
    const r = demarrer({ genre: 'registre', fichier: etapes[0].fichier, ids: etapes[0].ids });
    if (!r.ok) { mensuel.enCours = false; return r; }
    return { ok: true, fiches: etapes.reduce(function (n, e) { return n + e.ids.length; }, 0) };
  }
  const MOTIFS_A_TRAITER = ['introuvable', 'ailleurs', 'ferme-repertoire'];
  // Une adresse à traiter : disparue ou menant ailleurs. Une page de protection contre les robots (le site refuse d'être lu) n'est pas une adresse disparue : elle reste « à ouvrir à la main ».
  function problemeDuTest(x) { return MOTIFS_A_TRAITER.indexOf(x.motif) !== -1 && !(x.motif === 'ailleurs' && RE_PROTECTION_ROBOTS.test((x.site && x.site.finale) || '')); }
  function champAdresse(fichier) { return fichier === 'offres' ? 'page' : 'site'; }
  // « Garder telle quelle » : une redirection normale (justice.fr vers justice.gouv.fr) n'est pas à corriger. Le choix est retenu avec l'adresse testée ET l'adresse d'arrivée ;
  // si l'une des deux change, la ligne revient d'elle-même. Fichier à part, sur ce poste seulement (dossier ignoré par Git). Seul le motif « mène ailleurs » peut être gardé.
  const cheminGardees = path.resolve(racine, ...DOSSIER, 'test_mois_gardees.json');
  function lireGardees() { try { const j = JSON.parse(fs.readFileSync(cheminGardees, 'utf8')); return (j && j.gardees && typeof j.gardees === 'object') ? j.gardees : {}; } catch (e) { return {}; } }
  function ecrireGardees(g) {
    try { fs.mkdirSync(path.dirname(cheminGardees), { recursive: true }); const tmp = cheminGardees + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ version: 1, gardees: g }), 'utf8'); fs.renameSync(tmp, cheminGardees); return true; } catch (e) { return false; }
  }
  function jourDuPoste() { return String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 10); }
  function garderTelleQuelle(donnees) {
    const d = donnees || {}, fichier = String(d.fichier || ''), id = String(d.id || '');
    if (ORDRE_MENSUEL.indexOf(fichier) === -1 || !RE_ID.test(id)) { return { ok: false, erreur: 'Cette fiche n’est pas dans le test du mois.' }; }
    const x = espace('registre', fichier).resultats[id];
    if (!x || x.motif !== 'ailleurs' || !problemeDuTest(x)) { return { ok: false, erreur: 'Seule une adresse qui mène vers un autre site peut être gardée telle quelle.' }; }
    const g = lireGardees();
    g[fichier + ':' + id] = { url: (x.site && x.site.url) || '', finale: (x.site && x.site.finale) || '', date: jourDuPoste() };
    return ecrireGardees(g) ? { ok: true } : { ok: false, erreur: 'Le choix n’a pas pu être gardé sur ce poste.' };
  }
  // « Prendre la nouvelle adresse » : le serveur rend l'adresse d'ARRIVÉE du test (jamais une adresse envoyée par la fenêtre) et le champ de la fiche à remplacer.
  // Rien n'est écrit ici : la fenêtre publie ensuite par le circuit du Dépôt (essais, annulation possible), après la confirmation de Denis.
  function nouvelleAdresse(donnees) {
    const d = donnees || {}, fichier = String(d.fichier || ''), id = String(d.id || '');
    if (ORDRE_MENSUEL.indexOf(fichier) === -1 || !RE_ID.test(id)) { return { ok: false, erreur: 'Cette fiche n’est pas dans le test du mois.' }; }
    const x = espace('registre', fichier).resultats[id];
    if (!x || x.motif !== 'ailleurs' || !problemeDuTest(x)) { return { ok: false, erreur: 'Seule une adresse qui mène vers un autre site peut être remplacée par son adresse d’arrivée.' }; }
    const arrivee = adresseHttps(x.site && x.site.finale), testee = (x.site && x.site.url) || '';
    if (!arrivee) { return { ok: false, erreur: 'L’adresse d’arrivée n’est pas une adresse https : ouvrez la fiche et corrigez-la à la main.' }; }
    const liste = depot.listerTerritoire(fichier), ligne = liste && liste.ok ? liste.lignes.filter(function (l) { return l.id === id; })[0] : null;
    if (!ligne) { return { ok: false, erreur: 'Cette fiche n’existe plus dans le registre.' }; }
    const champ = champAdresse(fichier), actuelle = adresseHttps((ligne.valeurs || {})[champ]);
    if (actuelle !== testee) { return { ok: false, erreur: 'L’adresse de la fiche a changé depuis le test : refaites le test.' }; }
    return { ok: true, champ: champ, adresse: arrivee, ancienne: actuelle, nom: (ligne.valeurs && ligne.valeurs.nom) || ligne.nom || id };
  }
  // « J'ai vérifié le numéro de téléphone » : Denis a joint le numéro (ou l'a trouvé sur la page) et il est bon. Le choix est retenu sur ce poste avec les numéros de la fiche à ce moment-là ;
  // tant que les numéros de la fiche sont ceux-là, le test ne les montre plus comme « non retrouvés » (le résultat du test lui-même n'est jamais modifié). Un numéro qui change : la mention tombe d'elle-même.
  const cheminNumeros = path.resolve(racine, ...DOSSIER, 'test_numeros_verifies.json');
  function lireNumeros() { try { const j = JSON.parse(fs.readFileSync(cheminNumeros, 'utf8')); return (j && j.numeros && typeof j.numeros === 'object') ? j.numeros : {}; } catch (e) { return {}; } }
  function ecrireNumeros(n) {
    try { fs.mkdirSync(path.dirname(cheminNumeros), { recursive: true }); const tmp = cheminNumeros + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ version: 1, numeros: n }), 'utf8'); fs.renameSync(tmp, cheminNumeros); return true; } catch (e) { return false; }
  }
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  function numerosDesFiches(fichier) {
    const liste = depot.listerTerritoire(fichier), m = {};
    if (liste && liste.ok) { liste.lignes.forEach(function (l) { m[l.id] = tachesDeCarte(l, fichier).numeros.map(chiffres).filter(Boolean); }); }
    return m;
  }
  // Rend les résultats du test avec les numéros vérifiés à la main comptés comme retrouvés ; le verdict « numéro à compléter » devient « complet » s'il ne restait que cela.
  function avecNumerosVerifies(fichier, res) {
    const ver = lireNumeros(), ids = Object.keys(res || {}).filter(function (id) { return mentionValable(ver[fichier + ':' + id]) && (res[id].numeros || []).some(function (n) { return !n.trouve; }); });
    if (!ids.length) { return res; }
    const courants = numerosDesFiches(fichier), sortie = Object.assign({}, res);
    ids.forEach(function (id) {
      const v = ver[fichier + ':' + id], actuels = courants[id];
      if (!actuels || !actuels.length || !actuels.every(function (n) { return (v.numeros || []).indexOf(n) !== -1; })) { return; }
      const x = Object.assign({}, res[id]);
      x.numeros = x.numeros.map(function (n) { return n.trouve ? n : Object.assign({}, n, { trouve: true, verifieMain: v.date || '' }); });
      if (x.verdict === 'partiel' && x.motif === 'numero') { x.verdict = 'complet'; x.motif = ''; }
      sortie[id] = x;
    });
    return sortie;
  }
  function numeroVerifie(donnees) {
    const d = donnees || {}, fichier = String(d.fichier || ''), id = String(d.id || '');
    if (['lieux', 'employeurs'].indexOf(fichier) === -1 || !RE_ID.test(id)) { return { ok: false, erreur: 'Cette fiche n’a pas de numéro à vérifier ici.' }; }
    const liste = depot.listerTerritoire(fichier), ligne = liste && liste.ok ? liste.lignes.filter(function (l) { return l.id === id; })[0] : null;
    if (!ligne) { return { ok: false, erreur: 'Cette fiche n’existe plus dans le registre.' }; }
    // Le numéro tapé dans la fiche (corrigé ou non) s'ajoute à ceux de la fiche enregistrée : les deux sont reconnus.
    const numeros = tachesDeCarte(ligne, fichier).numeros.map(chiffres);
    String(d.numero || '').split(/[;,\/]/).forEach(function (n) { numeros.push(chiffres(n)); });
    const gardes = numeros.filter(function (n, i) { return n.length >= 9 && numeros.indexOf(n) === i; });
    if (!gardes.length) { return { ok: false, erreur: 'Aucun numéro à vérifier sur cette fiche.' }; }
    const tous = lireNumeros(); tous[fichier + ':' + id] = { numeros: gardes, date: jourDuPoste() };
    return ecrireNumeros(tous) ? { ok: true } : { ok: false, erreur: 'Le choix n’a pas pu être gardé sur ce poste.' };
  }
  // LE TRI DES NUMÉROS (consigne 833, Denis, 12/12/2026), pour l'outil seulement : rien de tout cela n'est lu par l'application ni affiché au public.
  // « Bons » : numéro court (115, 3949...), retrouvé par le contrôle, vérifié par Denis, ou tenu pour bon d'après sa source depuis moins d'un an.
  // « Avec une source » : les autres numéros d'une fiche qui cite une source ; un clic les tient pour bons. « À vérifier » : source non documentée ou papier.
  function mentionValable(v) {
    if (!v) { return false; }
    if (v.origine !== 'source') { return true; }
    const t = jourDuPoste();
    return String(v.date || '') > (Number(t.slice(0, 4)) - 1) + t.slice(4);
  }
  function sourceDocumentee(source) {
    const s = String(source || '').trim();
    return !!s && !/non donn|non document|proposée par un assistant|affiche|papier|flyer|dépliant/i.test(s);
  }
  function fichesANumeros() {
    const sortie = [], ver = lireNumeros();
    ['lieux', 'employeurs'].forEach(function (fichier) {
      const liste = depot.listerTerritoire(fichier), res = espace('registre', fichier).resultats;
      (liste && liste.ok ? liste.lignes : []).forEach(function (l) {
        const numeros = tachesDeCarte(l, fichier).numeros.filter(function (n) { return chiffres(n); });
        if (!numeros.length) { return; }
        const prouves = ((res[l.id] && res[l.id].numeros) || []).filter(function (n) { return n.trouve; }).map(function (n) { return chiffres(n.numero); });
        const v = ver[fichier + ':' + l.id], tenus = mentionValable(v) ? (v.numeros || []) : [];
        const restes = numeros.filter(function (n) { const c = chiffres(n); return c.length > 4 && prouves.indexOf(c) === -1 && tenus.indexOf(c) === -1; });
        sortie.push({ fichier: fichier, id: l.id, numeros: numeros, restes: restes, source: String((l.valeurs || {}).source || '') });
      });
    });
    return sortie;
  }
  function triNumeros() {
    const r = { ok: true, bons: 0, avecSource: 0, aVerifier: 0, fiches: { lieux: {}, employeurs: {} } };
    fichesANumeros().forEach(function (f) {
      r.bons += f.numeros.length - f.restes.length;
      if (!f.restes.length) { return; }
      if (sourceDocumentee(f.source)) { r.avecSource += f.restes.length; return; }
      r.aVerifier += f.restes.length; r.fiches[f.fichier][f.id] = f.restes;
    });
    return r;
  }
  function tenirNumerosPourBons() {
    const tous = lireNumeros(), jour = jourDuPoste();
    let nombre = 0;
    fichesANumeros().forEach(function (f) {
      if (!f.restes.length || !sourceDocumentee(f.source)) { return; }
      nombre += f.restes.length;
      tous[f.fichier + ':' + f.id] = { numeros: f.numeros.map(chiffres), date: jour, origine: 'source' };
    });
    if (!nombre) { return { ok: true, nombre: 0 }; }
    return ecrireNumeros(tous) ? { ok: true, nombre: nombre } : { ok: false, erreur: 'Le choix n’a pas pu être gardé sur ce poste.' };
  }
  function nePlusGarderTelleQuelle(donnees) {
    const d = donnees || {}, cle = String(d.fichier || '') + ':' + String(d.id || ''), g = lireGardees();
    if (!g[cle]) { return { ok: false, erreur: 'Cette adresse n’est pas gardée.' }; }
    delete g[cle];
    return ecrireGardees(g) ? { ok: true } : { ok: false, erreur: 'Le choix n’a pas pu être gardé sur ce poste.' };
  }
  function bilanMensuel() {
    const maintenant = String(opt.maintenant ? opt.maintenant() : controle.heureDuPoste()).slice(0, 10);
    const gardees = lireGardees();
    const registres = ORDRE_MENSUEL.map(function (fichier) {
      const liste = depot.listerTerritoire(fichier), res = avecNumerosVerifies(fichier, espace('registre', fichier).resultats);
      const lignes = liste && liste.ok ? liste.lignes : [];
      const r = { fichier: fichier, cartes: lignes.length, controlees: 0, derniere: '', complet: 0, partiel: 0, main: 0, gardees: 0, motifs: {}, problemes: [], misesDeCote: [], deCoteAProbleme: 0 };
      lignes.forEach(function (l) {
        const x = res[l.id];
        // Une fiche mise de côté (« site momentanément fermé ») n'est plus « à corriger » : elle va dans son propre groupe, avec ce que le dernier test en dit.
        if (l.attente) {
          const site = x && x.site, champ = champAdresse(fichier), actuelle = adresseHttps((l.valeurs || {})[champ]), testee = (site && site.url) || '';
          let test = 'pas-teste';
          if (site) { test = site.etat === 'repond' ? 'revenu' : (site.etat === 'absente' ? 'ferme' : (site.etat === 'ailleurs' && problemeDuTest(x) ? 'ailleurs' : 'incertain')); }
          if (x && problemeDuTest(x)) { r.deCoteAProbleme++; }
          r.misesDeCote.push({ id: l.id, nom: (l.valeurs && l.valeurs.nom) || l.nom || l.id, libelle: l.attente.libelle, motif: l.attente.motif, constat: l.attente.constat, jours: l.attente.jours, arevoir: !!l.attente.arevoir, test: test, testeLe: (x && x.date) || '', url: testee, finale: (site && site.finale) || '', urlActuelle: actuelle, adresseChangee: !!testee && testee !== actuelle });
        }
        if (!x) { return; }
        r.controlees++;
        if (x.date && (!r.derniere || x.date < r.derniere)) { r.derniere = x.date; }   // la plus ancienne : le registre n'est « à jour » que si toutes ses cartes l'ont été
        r[x.verdict] = (r[x.verdict] || 0) + 1;
        if (x.motif) { r.motifs[x.motif] = (r.motifs[x.motif] || 0) + 1; }
        // Une page de protection contre les robots (le site refuse d'être lu) n'est pas une adresse disparue : elle reste « à ouvrir à la main ».
        if (problemeDuTest(x) && !l.attente) {
          // « etat » : a-corriger (la fiche porte toujours l'adresse testée), corrigee (l'adresse de la fiche n'est plus celle du test), supprimee (la fiche n'existe plus).
          const testee = (x.site && x.site.url) || '', actuelle = adresseHttps(((l.valeurs || {})[champAdresse(fichier)]));
          const corrigee = testee !== actuelle, finaleTestee = (x.site && x.site.finale) || '', gd = gardees[fichier + ':' + l.id];
          const gardee = !corrigee && x.motif === 'ailleurs' && gd && gd.url === testee && gd.finale === finaleTestee;
          if (gardee) { r.gardees++; }
          const vl = l.valeurs || {}, lieu = vl.commune || String(vl.etablissements || '').split(';')[0].split(':')[0].trim() || ({ '24': 'Dordogne', '87': 'Haute-Vienne' })[vl.territoire] || '';
          r.problemes.push({ lieu: lieu, id: l.id, nom: (l.valeurs && l.valeurs.nom) || l.nom || l.id, motif: x.motif, url: testee, finale: finaleTestee, etat: corrigee ? 'corrigee' : (gardee ? 'gardee' : 'a-corriger'), urlActuelle: corrigee ? actuelle : '', gardeeLe: gardee ? gd.date || '' : '', repertoire: (x.repertoire && x.repertoire.url) || '', demenage: (x.repertoire && x.repertoire.demenage) || '' });
        }
      });
      // Les fiches supprimées depuis le test : on ne les voit plus dans le registre, mais le résultat du test (du même passage) les garde.
      const vues = {}; lignes.forEach(function (l) { vues[l.id] = true; });
      let passage = ''; Object.keys(res).forEach(function (id) { const d = res[id] && res[id].date; if (d && d > passage) { passage = d; } });
      if (lignes.length) {
        Object.keys(res).forEach(function (id) {
          const x = res[id];
          if (vues[id] || !x || x.date !== passage || !problemeDuTest(x)) { return; }
          r.problemes.push({ id: id, nom: x.nom || id, motif: x.motif, url: (x.site && x.site.url) || '', finale: (x.site && x.site.finale) || '', etat: 'supprimee', urlActuelle: '' });
        });
      }
      // Une fiche ajoutée depuis le dernier test n'efface pas la date du test (14/12/2026 : une seule fiche nouvelle affichait « jamais fait », en retard).
      // Au-delà d'une fiche sur dix sans résultat, le registre n'a pas vraiment été testé.
      r.nouvelles = r.cartes - r.controlees;
      const complet = espace('registre', fichier).complet;
      if (complet) { r.derniere = complet; }
      else if (r.nouvelles * 10 > r.cartes) { r.derniere = ''; }
      return r;
    });
    const datees = registres.map(function (r) { return r.derniere; });
    const derniere = datees.every(Boolean) ? datees.slice().sort()[0] : '';
    const jours = derniere ? Math.floor((Date.parse(maintenant) - Date.parse(derniere.slice(0, 10))) / 86400000) : null;
    const ici = travail.enCours;
    return { ok: true, enCours: mensuel.enCours, registreEnCours: ici ? travail.cle.replace(/^registre:/, '') : '', fait: ici ? travail.fait : 0, total: ici ? travail.total : 0, erreur: mensuel.erreur || (ici ? travail.erreur : ''), registres: registres, derniere: derniere, jours: jours, aFaire: jours === null || jours >= JOURS_ENTRE_TESTS, joursEntreTests: JOURS_ENTRE_TESTS };
  }

  // donnees : { genre, fichier } (mêmes valeurs par défaut). L'avancement n'est rendu que pour le contrôle en cours de CE fichier.
  function etat(donnees) {
    const d = donnees || {}, genre = d.genre || 'sas', fichier = d.fichier || 'employeurs';
    if (!FICHIERS_CONTROLABLES[genre] || FICHIERS_CONTROLABLES[genre].indexOf(fichier) === -1) { return { ok: false, erreur: 'Ce contrôle ne concerne pas « ' + String(fichier).slice(0, 30) + ' ».' }; }
    const ici = travail.cle === cleDe(genre, fichier);
    return { ok: true, enCours: travail.enCours, ailleurs: travail.enCours && !ici, fait: ici ? travail.fait : 0, total: ici ? travail.total : 0, debut: ici ? travail.debut : '', erreur: ici ? travail.erreur : '', resultats: genre === 'registre' ? avecNumerosVerifies(fichier, espace(genre, fichier).resultats) : espace(genre, fichier).resultats };
  }
  // Pour les essais : attend la fin du contrôle en cours.
  function attendre() { return new Promise(function (ok) { (function boucle() { if (!travail.enCours) { ok(); } else { setTimeout(boucle, 5); } })(); }); }

  return { demarrer: demarrer, etat: etat, attendre: attendre, demarrerMensuel: demarrerMensuel, demarrerMisesDeCote: demarrerMisesDeCote, bilanMensuel: bilanMensuel, nouvelleAdresse: nouvelleAdresse, numeroVerifie: numeroVerifie, triNumeros: triNumeros, tenirNumerosPourBons: tenirNumerosPourBons, garderTelleQuelle: garderTelleQuelle, nePlusGarderTelleQuelle: nePlusGarderTelleQuelle, chemin: function (genre, fichier) { return cheminDe(genre || 'sas', fichier || 'employeurs'); } };
}

module.exports = { creerControleSas: creerControleSas, tachesDeCarte: tachesDeCarte, lireRepertoire: lireRepertoire, verdictDe: verdictDe, resume: resume, FICHIERS_CONTROLABLES: FICHIERS_CONTROLABLES, RE_PROTECTION_ROBOTS: RE_PROTECTION_ROBOTS };
