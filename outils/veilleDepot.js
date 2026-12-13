/* ============================================================
   veilleDepot.js  --  « Publier » : ecrire, verifier et enregistrer (Git local) les fichiers prepares par l'outil de veille
   ------------------------------------------------------------
   Utilise par outils/serveur_veille.js. Aucune dependance. PAS de push (jamais) : seulement un enregistrement Git local, annulable.
   Garde-fous : liste FERMEE de destinations (par type), noms controles, taille limitee, aucun tiret cadratin, identifiant de fiche egal au nom ;
   aucune commande n'est construite a partir d'un texte recu (arguments fixes, pas de shell) ; sauvegarde avant ecriture et retour en arriere si les
   tests echouent ; chemins explicites pour Git (jamais « git add -A »).
   ============================================================ */
'use strict';
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { spawnSync } = require('child_process');
const lexique = require('./veilleLexique.js');
const motsLexique = require('./veilleMots.js');
const reperesChiffres = require('../scripts/reperesChiffres.js');
const reglesLexique = require('../scripts/checkLexique.js');
const ideesLexique = require('./veilleIdees.js');
const liens = require('./veilleLiens.js');
const liensSas = require('./veilleLiensSas.js');   // les corrections de liens attendent dans leur sas (consigne 845)
const territoire = require('./veilleTerritoire.js');
const controle = require('./veilleControle.js');
const sas = require('./veilleSas.js');
const prevalidees = require('./veillePrevalidees.js');
const regardees = require('./veilleRegardees.js');
const { creerPont, FICHIERS: pontFichiers } = require('./veillePont.js');
const chg = require('./veilleChangements.js');
const verif = require('./veilleVerification.js');
const ficheChamps = require('./veilleFiche.js');
const veilleTournee = require('./veilleTournee.js');
const fichesSas = require('./veilleFichesSas.js');
const ecartes = require('./veilleEcartes.js');
const choix = require('./veilleChoix.js');
const chiffres = require('./veilleChiffres.js');
const appuis = require('./veilleAppuis.js');
const sansNumero = require('./veilleSansNumero.js');
const sansSite = require('./veilleSansSite.js');
const attente = require('./veilleAttente.js');
const motsVerifies = require('./veilleMotsVerifies.js');
const chiffresFiches = require('./veilleChiffresFiches.js');   // Une seule source pour les chiffres (consigne 682) : la fiche écrit, le mot est recopié
const motsFiches = require('./veilleMotsFiches.js');   // Lexique et fiches liés (consigne 660) : compare, ne réécrit rien
const logiqueTerritoire = require('../modules/mon-territoire/logique.js');
const RE_TERRITOIRE_CHIFFRES = /^(departements-region|regions-france|zones-emploi|entreprises-departements|salaires-insee|salaires-france-insee|niveau-de-vie-insee|age-insee|formation-insee|secteurs-insee|temps-partiel-insee|generalistes-insee|demandeurs-dares|portrait-chiffres|europe-eurostat|europe-economie-eurostat|smic-dares|pouvoir-achat-insee|(medecins|dentistes|pharmaciens|specialistes)-(departements-region|regions-france))\.md$/;

// Les fichiers de chiffres que l'outil sait modifier : digest trimestriel, fiches de territoire, documents annuels (portrait, Europe) et fiches methode
// (celles de « Comprendre les chiffres » : « methode/<id>.md » ; celles de « Comprendre le cadre » : « cadre-methode/<id>.md »). Rend { forme, chemin: [...] } ou null.
function cibleChiffres(nom) {
  const n = String(nom || '');
  if (RE_MOIS.test(n)) { return { forme: 'digest', chemin: DOSSIER_CHIFFRES.concat([n]) }; }
  if (RE_TERRITOIRE_CHIFFRES.test(n)) { return { forme: 'territoire', chemin: DOSSIER_CHIFFRES.concat([n]) }; }
  if (/^(portrait|ue)-\d{4}\.md$/.test(n)) { return { forme: 'annuel', chemin: DOSSIER_CHIFFRES.concat([n]) }; }
  let m = /^methode\/([a-z0-9-]+\.md)$/.exec(n);
  if (m) { return { forme: 'methode', chemin: DOSSIER_CHIFFRES.concat(['methode', m[1]]) }; }
  m = /^cadre-methode\/([a-z0-9-]+\.md)$/.exec(n);
  if (m) { return { forme: 'methode', chemin: DOSSIER_CADRE.concat(['methode', m[1]]) }; }
  return null;
}
// La modification d'une forme : rend { ok, texte, resume } (ou { ok: false, erreur }).
function appliquerChiffres(forme, texte, demande, contexte) {
  if (forme === 'digest') { return chiffres.modifierDigest(texte, demande, contexte); }
  if (forme === 'territoire') { return chiffres.modifierTerritoire(texte, demande, contexte); }
  if (forme === 'annuel') { return chiffres.modifierAnnuel(texte, demande, contexte); }
  return chiffres.modifierMethode(texte, demande);
}
// Ce qui designe la ligne modifiee dans le journal.
function cibleDeDemande(forme, demande) {
  if (forme === 'digest' || forme === 'annuel') { return String(demande.ref || ''); }
  if (forme === 'territoire') { return String(demande.lieu || ''); }
  return '';
}

const TAILLE_MAX = 200000;
const TIRET_COURT = String.fromCharCode(0x2013);
const TIRET_LONG = String.fromCharCode(0x2014);
const RE_FICHE = /^[a-z0-9][a-z0-9-]{0,100}\.md$/;
const RE_MOIS = /^\d{4}-(0[1-9]|1[0-2])\.md$/;
const RE_LEXIQUE = /^lexique-candidats-\d{4}-(0[1-9]|1[0-2])\.js$/;
const CHEMIN_LEXIQUE = 'data/lexique.js';
const RAYONS_HORS_FICHES = ['balayage', 'methode'];
const DOSSIER_CADRE = ['modules', 'comprendre-le-cadre', 'contenu'];
const DOSSIER_CHIFFRES = ['modules', 'comprendre-les-chiffres', 'contenu'];
// Tous les fichiers que « genererBaseVeille.js » réécrit : sauvegardés avant, remis en cas d'échec, enregistrés avec la publication (leçon 9.122 : l'index de la recherche et les délais manquaient, un échec les laissait modifiés).
const FICHIERS_GENERES = [['outils', 'base_fiches.js'], ['data', 'lexique-renvois-cadre.js'], ['data', 'lexique.js'], ['data', 'indexFichesCadre.js'], ['modules', 'comprendre-le-cadre', 'donnees', 'delais.json'], ['modules', 'comprendre-le-cadre', 'donnees', 'fiches-recentes.json'], ['modules', 'comprendre-le-cadre', 'contenu', 'balayage', 'digests.json'], ['modules', 'comprendre-les-chiffres', 'contenu', 'digests.json']];

// Lance une commande avec des arguments fixes (jamais un shell). Rend { code, sortie }.
function lancerCommande(racine, programme, args, options) {
  // Environnement propre : la variable du lanceur de tests de Node ferait croire a un sous-processus qu'il est un sous-test (il ne pourrait plus echouer).
  const env = Object.assign({}, process.env); delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(programme, args, Object.assign({ cwd: racine, env: env, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 }, options || {}));
  return { code: (r.status === null ? -1 : r.status), sortie: String(r.stdout || '') + String(r.stderr || ''), erreur: r.error || null };
}

function contientTiret(t) { return String(t).indexOf(TIRET_COURT) !== -1 || String(t).indexOf(TIRET_LONG) !== -1; }

function rayonsExistants(racine) {
  const d = path.join(racine, ...DOSSIER_CADRE);
  try {
    return fs.readdirSync(d).filter(function (n) {
      return RAYONS_HORS_FICHES.indexOf(n) === -1 && fs.statSync(path.join(d, n)).isDirectory();
    });
  } catch (e) { return []; }
}

// ---------- Lexique : entrees candidates preparees par l'outil ----------
// Le format est celui que l'outil ecrit (construireLexiqueSortie). On ne l'EXECUTE jamais (ni eval, ni Function) : chaque ligne doit correspondre a un modele
// ferme, sinon refus avec le numero de la ligne. Les lignes de commentaire (« // ... ») sont retirees avant l'insertion.
const CH = '"(?:[^"\\\\\\n]|\\\\.)*"';
const LEX = {
  id: /^  id: '([a-z0-9][a-z0-9-]*)',$/,
  titre: new RegExp('^  titre: ' + CH + ',$'),
  tri: new RegExp('^  titreDeTri: ' + CH + ", type: '(terme|notion)',$"),
  gabarit: /^  gabarit: '[a-z0-9-]+',$/,
  univers: /^  univers: '[a-z0-9-]*',$/,
  registres: /^  registres: \[('[a-z0-9-]+'(, '[a-z0-9-]+')*)?\],$/,
  variantes: new RegExp('^  variantesRecherche: \\[(' + CH + '(, ' + CH + ')*)?\\],$'),
  corps: new RegExp('^  corps: ' + CH + ',?$'),
  relOuvre: /^  relations: \[$/,
  relVide: /^  relations: \[\]$/,
  relItem: /^    \{ ficheId: '[a-z0-9-]+', type: '(voir-aussi|a-ne-pas-confondre)' \},?$/,
  relFerme: /^  \]$/
};
// Rend { ok, ids, texte (sans commentaires) } ou { ok:false, erreur }.
function analyserCandidatsLexique(brut) {
  const lignes = String(brut).replace(/\r\n/g, '\n').split('\n');
  const gardees = [], ids = [];
  let etat = 'dehors', champs = null;
  const ordre = ['id', 'titre', 'tri', 'gabarit', 'univers', 'registres', 'variantes', 'corps'];
  const requis = ['id', 'titre', 'tri', 'univers', 'registres', 'variantes', 'corps'];
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i], n = i + 1;
    if (/^\s*\/\//.test(l)) { continue; }   // commentaire de l'outil : retire
    if (!l.trim()) {
      if (etat === 'dehors') { continue; }
      return { ok: false, erreur: 'Ligne ' + n + ' : ligne vide a l\'interieur d\'une entree.' };
    }
    if (etat === 'dehors') {
      if (l !== '{') { return { ok: false, erreur: 'Ligne ' + n + ' : attendu « { » (debut d\'une entree).' }; }
      etat = 'champs'; champs = { dernier: -1, vus: {} }; gardees.push(l); continue;
    }
    if (etat === 'champs') {
      if (l === '},') {
        const manque = requis.filter(function (k) { return !champs.vus[k]; });
        if (manque.length) { return { ok: false, erreur: 'Ligne ' + n + ' : entree incomplete (manque : ' + manque.join(', ') + ').' }; }
        etat = 'dehors'; gardees.push(l); gardees.push(''); continue;
      }
      if (LEX.relVide.test(l)) {
        if (!champs.vus.corps) { return { ok: false, erreur: 'Ligne ' + n + ' : « relations » avant « corps ».' }; }
        champs.dernier = ordre.length; gardees.push(l); continue;
      }
      if (LEX.relOuvre.test(l)) {
        if (!champs.vus.corps) { return { ok: false, erreur: 'Ligne ' + n + ' : « relations » avant « corps ».' }; }
        etat = 'relations'; gardees.push(l); continue;
      }
      let trouve = -1;
      for (let k = champs.dernier + 1; k < ordre.length; k++) { if (LEX[ordre[k]].test(l)) { trouve = k; break; } }
      if (trouve < 0) { return { ok: false, erreur: 'Ligne ' + n + ' : format non reconnu ou champ hors ordre : ' + l.slice(0, 70) }; }
      champs.dernier = trouve; champs.vus[ordre[trouve]] = true;
      if (ordre[trouve] === 'id') { ids.push(LEX.id.exec(l)[1]); }
      gardees.push(l); continue;
    }
    if (etat === 'relations') {
      if (LEX.relItem.test(l)) { gardees.push(l); continue; }
      if (LEX.relFerme.test(l)) { etat = 'champs'; champs.dernier = ordre.length; gardees.push(l); continue; }
      return { ok: false, erreur: 'Ligne ' + n + ' : relation non reconnue : ' + l.slice(0, 70) };
    }
  }
  if (etat !== 'dehors') { return { ok: false, erreur: 'Le texte se termine au milieu d\'une entree.' }; }
  if (!ids.length) { return { ok: false, erreur: 'Aucune entree trouvee.' }; }
  const doublons = ids.filter(function (x, i) { return ids.indexOf(x) !== i; });
  if (doublons.length) { return { ok: false, erreur: 'Identifiant present deux fois : ' + doublons[0] + '.' }; }
  // Les entrees une par une (blocs « { ... }, »), pour pouvoir remplacer un mot existant.
  const entrees = []; let courante = null;
  gardees.forEach(function (l) {
    if (l === '{') { courante = { id: '', lignes: [l] }; return; }
    if (!courante) { return; }
    courante.lignes.push(l);
    const m = LEX.id.exec(l); if (m) { courante.id = m[1]; }
    if (l === '},') { entrees.push(courante); courante = null; }
  });
  return { ok: true, ids: ids, texte: gardees.join('\n').replace(/\n+$/, '\n'), entrees: entrees };
}

// Insere les entrees NOUVELLES a la FIN de la liste LEXIQUE_FICHES et, si options.remplacerExistants, REMPLACE les mots qui existent deja (les champs que
// l'outil ne produit pas sont recopies de l'ancienne entree). Sans cette option, un mot existant arrete tout (code « lexique-existant », pour demander confirmation).
// Rend { ok, texte, ajoutes, remplaces, conserves } ou { ok:false, erreur, code?, ids? }.
function integrerCandidatsLexique(contenu, candidats, mois, options) {
  const opt = options || {};
  const existants = lexique.identifiantsExistants(contenu);
  if (!existants) { return { ok: false, erreur: 'data/lexique.js : liste LEXIQUE_FICHES introuvable.' }; }
  const entrees = candidats.entrees || [];
  const dejaLa = entrees.filter(function (e) { return existants.indexOf(e.id) !== -1; });
  const nouvelles = entrees.filter(function (e) { return existants.indexOf(e.id) === -1; });
  if (dejaLa.length && !opt.remplacerExistants) {
    return { ok: false, code: 'lexique-existant', ids: dejaLa.map(function (e) { return e.id; }), erreur: 'Ce mot existe deja dans le Lexique : ' + dejaLa.map(function (e) { return e.id; }).join(', ') + '. Voulez-vous le REMPLACER par votre version ? (les champs que l\'outil ne gere pas sont conserves ; « Annuler cette publication » remet tout comme avant)' };
  }
  let texte = contenu;
  const remplaces = [], conserves = {};
  for (const e of dejaLa) {
    const r = lexique.remplacerEntree(texte, e);
    if (!r.ok) { return { ok: false, erreur: r.erreur }; }
    texte = r.texte; remplaces.push(e.id); conserves[e.id] = r.conserves;
  }
  if (nouvelles.length) {
    const fin = lexique.objetsDeLaListe(texte).finListe;
    let avant = texte.slice(0, fin).replace(/\s+$/, '');
    if (!/,$/.test(avant)) { avant += ','; }
    const titreBloc = '// -- Ajouts de la veille ' + String(mois || '') + ' --';
    // Un deuxieme ajout du meme mois s'ajoute a la suite du premier, sans repeter le titre du bloc.
    const entete = texte.indexOf(titreBloc) !== -1 ? '\n\n' : '\n\n  ' + titreBloc + '\n\n';
    const corps = nouvelles.map(function (e) {
      return e.lignes.map(function (l) { return '  ' + l; }).join('\n');
    }).join('\n\n');
    texte = avant + entete + corps + '\n' + texte.slice(fin);
  }
  return { ok: true, texte: texte, ajoutes: nouvelles.map(function (e) { return e.id; }), remplaces: remplaces, conserves: conserves };
}

// Valide UN fichier de la publication. Rend { ok, erreur } ou { ok, chemin (relatif, avec /), sousDossier }.
function validerFichier(racine, f, rayons) {
  if (!f || typeof f !== 'object') { return { ok: false, erreur: 'Fichier mal forme.' }; }
  const type = String(f.type || ''), nom = String(f.nom || ''), texte = f.texte;
  if (type === 'territoire') {
    // Registres du module « Qui fait quoi » (structures, employeurs) : pas de texte envoye, des ACTIONS que veilleTerritoire.js applique ligne par ligne.
    const fichier = String(f.fichier || '');
    if (!territoire.FICHIERS[fichier]) { return { ok: false, erreur: 'Registre du module Qui fait quoi inconnu (« ' + fichier.slice(0, 30) + ' »).' }; }
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification a enregistrer.' }; }
    const cheminT = territoire.FICHIERS[fichier].chemin;
    return { ok: true, chemin: cheminT, type: 'territoire', fichier: fichier, rayon: '', nom: path.basename(cheminT), texte: '', actions: f.actions };
  }
  if (type === 'sas') {
    // Sas du module « Qui fait quoi » (fiches proposees, pas encore verifiees, jamais lues par l'application) : des ACTIONS que veilleSas.js applique.
    const fichierS = String(f.fichier || '');
    if (!sas.CHEMINS[fichierS]) { return { ok: false, erreur: 'Sas inconnu (« ' + fichierS.slice(0, 30) + ' »).' }; }
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification du sas a enregistrer.' }; }
    return { ok: true, chemin: sas.CHEMINS[fichierS], type: 'sas', fichier: fichierS, rayon: '', nom: path.basename(sas.CHEMINS[fichierS]), texte: '', actions: f.actions };
  }
  if (type === 'attente') {
    // « Inaccessible pour l'instant » : la liste des fiches dont le lien est caché au public (fichier lu par l'application, suivi par Git).
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune fiche à mettre en attente.' }; }
    const cheminA = attente.CHEMIN.join('/');
    return { ok: true, chemin: cheminA, type: 'attente', fichier: '', rayon: '', nom: path.basename(cheminA), texte: '', actions: f.actions };
  }
  if (type === 'sans-numero') {
    // « Cette fiche n'a pas de numéro » : la confirmation de Denis (date du jour) est gardée dans un petit fichier suivi par Git, que l'application ne lit pas.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune fiche à marquer « sans numéro ».' }; }
    const cheminN = sansNumero.CHEMIN.join('/');
    return { ok: true, chemin: cheminN, type: 'sans-numero', fichier: '', rayon: '', nom: path.basename(cheminN), texte: '', actions: f.actions };
  }
  if (type === 'sans-site') {
    // « Pas de site, c'est normal » ou « site à chercher » : la décision de Denis (date du jour) est gardée dans un petit fichier suivi par Git, que l'application ne lit pas (29/11/2026).
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune fiche à marquer « sans site ».' }; }
    const cheminS = sansSite.CHEMIN.join('/');
    return { ok: true, chemin: cheminS, type: 'sans-site', fichier: '', rayon: '', nom: path.basename(cheminS), texte: '', actions: f.actions };
  }
  if (type === 'mots-verifies') {
    // « Ce mot du Lexique a été revérifié aujourd'hui » : la date est gardée dans un petit fichier de l'outil, que l'application ne lit pas.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucun mot à marquer comme vérifié.' }; }
    const cheminV = motsVerifies.CHEMIN.join('/');
    return { ok: true, chemin: cheminV, type: 'mots-verifies', fichier: '', rayon: '', nom: path.basename(cheminV), texte: '', actions: f.actions };
  }
  if (type === 'ecartes') {
    // Historique de ce que Denis a ecarte (jamais lu par l'application) : « remettre » une proposition dans son sas, ou completer la raison.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification de l\'historique des écartées à enregistrer.' }; }
    return { ok: true, chemin: ecartes.CHEMIN, type: 'ecartes', fichier: '', rayon: '', nom: path.basename(ecartes.CHEMIN), texte: '', actions: f.actions };
  }
  if (type === 'changements') {
    // Sas des changements du balayage (jamais lu par l'application) : des ACTIONS (importer, retirer, valider) que veilleChangements.js applique ;
    // « valider » ecrit le changement dans contenu/balayage/<mois>.md avec « Verifie le ».
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification du sas des changements a enregistrer.' }; }
    return { ok: true, chemin: chg.CHEMIN_SAS, type: 'changements', fichier: '', rayon: '', nom: path.basename(chg.CHEMIN_SAS), texte: '', actions: f.actions };
  }
  if (type === 'fiches-sas') {
    // Sas des fiches du cadre (propositions de l'assistant, jamais lues par l'application) : des ACTIONS (importer, retirer, prevalider) que veilleFichesSas.js applique. Rien n'est publie.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification du sas des fiches a enregistrer.' }; }
    if (f.actions.length > 100) { return { ok: false, erreur: 'Trop d\'actions d\'un coup (100 au plus).' }; }
    return { ok: true, chemin: fichesSas.CHEMIN_SAS, type: 'fiches-sas', fichier: '', rayon: '', nom: path.basename(fichesSas.CHEMIN_SAS), texte: '', actions: f.actions };
  }
  if (type === 'fiche-champs') {
    // Une fiche EXISTANTE du cadre modifiee champ par champ : pas de texte envoye, des changements que veilleFiche.js applique (jamais une creation).
    const rayonF = String(f.rayon || '');
    if (rayons.indexOf(rayonF) === -1) { return { ok: false, erreur: nom + ' : rayon inconnu (« ' + rayonF + ' »).' }; }
    if (!RE_FICHE.test(nom) || /\.collecte\.md$/.test(nom) || nom === 'readme.md') { return { ok: false, erreur: 'Nom de fiche refuse : ' + nom + '.' }; }
    if (!f.changements || typeof f.changements !== 'object' || Array.isArray(f.changements)) { return { ok: false, erreur: nom + ' : aucune modification a enregistrer.' }; }
    const cheminF = DOSSIER_CADRE.concat([rayonF, nom]).join('/');
    if (path.resolve(racine, cheminF).indexOf(path.resolve(racine) + path.sep) !== 0) { return { ok: false, erreur: nom + ' : destination refusee.' }; }
    return { ok: true, chemin: cheminF, type: 'fiche-champs', rayon: rayonF, nom: nom, texte: '', changements: f.changements, revision: String(f.revision || ''), formeSeule: !!f.formeSeule, datation: f.datation === 'redater' ? 'redater' : 'garder' };
  }
  if (type === 'chiffres-champs') {
    // Un fichier existant de « Comprendre les chiffres » (ou une fiche methode) modifie par ses champs : pas de texte envoye.
    const cib = cibleChiffres(nom);
    if (!cib) { return { ok: false, erreur: 'Fichier de chiffres non pris en charge : ' + nom.slice(0, 50) + '.' }; }
    if (!f.demande || typeof f.demande !== 'object' || Array.isArray(f.demande)) { return { ok: false, erreur: nom + ' : aucune modification a enregistrer.' }; }
    return { ok: true, chemin: cib.chemin.join('/'), type: 'chiffres-champs', rayon: '', nom: nom, texte: '', demande: f.demande, phrase: String(f.phrase || ''), forme: cib.forme };
  }
  if (type === 'mots-liste') {
    // « Ma liste » du Lexique (mots proposes, jamais lus par l'application) : des ACTIONS (ajouter, changer l'etat, ecrire un brouillon) que veilleIdees.js applique.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification de la liste des mots a enregistrer.' }; }
    if (f.actions.length > 100) { return { ok: false, erreur: 'Trop d\'actions d\'un coup (100 au plus).' }; }
    return { ok: true, chemin: ideesLexique.CHEMIN_LISTE, type: 'mots-liste', fichier: '', rayon: '', nom: path.basename(ideesLexique.CHEMIN_LISTE), texte: '', actions: f.actions };
  }
  if (type === 'lexique-champs') {
    // Un mot EXISTANT du Lexique modifie champ par champ : pas de texte envoye, des champs que veilleLexique.remplacerChamps applique (jamais une creation).
    const idM = String(f.id || '');
    if (!/^[a-z0-9][a-z0-9-]{0,100}$/.test(idM)) { return { ok: false, erreur: 'Identifiant de mot refuse.' }; }
    if (!f.champs || typeof f.champs !== 'object' || Array.isArray(f.champs) || !Object.keys(f.champs).length) { return { ok: false, erreur: idM + ' : aucune modification a enregistrer.' }; }
    return { ok: true, chemin: CHEMIN_LEXIQUE, type: 'lexique-champs', rayon: '', nom: idM, texte: '', champs: f.champs, phrase: String(f.phrase || '') };
  }
  if (type === 'lexique-nouveau') {
    // Un mot NEUF, ecrit dans l'ecran « Le Lexique » (jamais un fichier de candidats a recopier) : ses champs, que veilleMots.js controle puis ecrit dans la forme stricte.
    if (!f.mot || typeof f.mot !== 'object' || Array.isArray(f.mot)) { return { ok: false, erreur: 'Mot neuf mal forme.' }; }
    return { ok: true, chemin: CHEMIN_LEXIQUE, type: 'lexique-nouveau', rayon: '', nom: String(f.mot.id || ''), texte: '', mot: f.mot, origine: String(f.origine || ''), sasId: String(f.sasId || '') };
  }
  if (type === 'liens-sas' || type === 'lien-corriger') {
    // Corrections de liens : « liens-sas » les range ou les écarte, « lien-corriger » (le clic de Denis) remplace l'adresse partout et les sort du sas.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune correction de lien à enregistrer.' }; }
    return { ok: true, chemin: liensSas.CHEMIN, type: type, fichier: '', rayon: '', nom: path.basename(liensSas.CHEMIN), texte: '', actions: f.actions };
  }
  if (type === 'liens') {
    // Registre des adresses : pas de texte envoye, des ACTIONS (valider, modifier, supprimer, ajouter) que veilleLiens.js applique ligne par ligne.
    if (!Array.isArray(f.actions) || !f.actions.length) { return { ok: false, erreur: 'Aucune modification d\'adresse a enregistrer.' }; }
    return { ok: true, chemin: liens.CHEMIN_LIENS, type: 'liens', rayon: '', nom: 'liens-verifies.txt', texte: '', actions: f.actions };
  }
  if (typeof texte !== 'string' || !texte.length) { return { ok: false, erreur: nom + ' : contenu vide.' }; }
  if (texte.length > TAILLE_MAX) { return { ok: false, erreur: nom + ' : trop long (' + TAILLE_MAX + ' caracteres au plus).' }; }
  if (texte.indexOf('\u0000') !== -1) { return { ok: false, erreur: nom + ' : contenu illisible.' }; }
  // (Lexique : le texte de l'outil porte des commentaires avec des tirets ; ils sont retires, le controle porte sur les entrees elles-memes.)
  if (type !== 'lexique' && contientTiret(texte)) { return { ok: false, erreur: nom + ' : contient un tiret cadratin ou demi-cadratin (interdit dans l\'application).' }; }
  let chemin = '';
  if (type === 'nouveaute' || type === 'journal-nouveaute') {
    const l = ligneNouveaute(racine, type, texte);
    return l.ok ? { ok: true, chemin: l.chemin, type: type, rayon: '', nom: path.basename(l.chemin), texte: l.texte } : l;
  }
  if (type === 'fiche') {
    const rayon = String(f.rayon || '');
    if (rayons.indexOf(rayon) === -1) { return { ok: false, erreur: nom + ' : rayon inconnu (« ' + rayon + ' »).' }; }
    if (!RE_FICHE.test(nom) || /\.collecte\.md$/.test(nom) || nom === 'readme.md') { return { ok: false, erreur: 'Nom de fiche refuse : ' + nom + '.' }; }
    if (!/^---\s*\n/.test(texte)) { return { ok: false, erreur: nom + ' : la fiche doit commencer par son en-tete (---).' }; }
    const m = /^id:\s*(.+?)\s*$/m.exec(texte);
    if (!m || m[1].replace(/^["']|["']$/g, '') !== nom.replace(/\.md$/, '')) { return { ok: false, erreur: nom + ' : l\'identifiant de la fiche (id:) doit etre egal au nom du fichier.' }; }
    chemin = DOSSIER_CADRE.concat([rayon, nom]).join('/');
  } else if (type === 'collecte') {
    const rayon = String(f.rayon || '');
    if (rayons.indexOf(rayon) === -1) { return { ok: false, erreur: nom + ' : rayon inconnu (« ' + rayon + ' »).' }; }
    if (nom !== rayon + '.collecte.md') { return { ok: false, erreur: 'Nom de collecte refuse : ' + nom + ' (attendu ' + rayon + '.collecte.md).' }; }
    chemin = DOSSIER_CADRE.concat([rayon, nom]).join('/');
  } else if (type === 'balayage') {
    if (!RE_MOIS.test(nom)) { return { ok: false, erreur: 'Nom de digest refuse : ' + nom + ' (attendu AAAA-MM.md).' }; }
    chemin = DOSSIER_CADRE.concat(['balayage', nom]).join('/');
  } else if (type === 'chiffres') {
    if (!RE_MOIS.test(nom)) { return { ok: false, erreur: 'Nom de digest refuse : ' + nom + ' (attendu AAAA-MM.md).' }; }
    chemin = DOSSIER_CHIFFRES.concat([nom]).join('/');
  } else if (type === 'portrait' || type === 'ue') {
    // Digests ANNUELS : l'outil donne la reponse BRUTE de l'assistant ; elle doit d'abord etre mise en forme (en-tete du module). On refuse tant que ce n'est pas fait.
    const mm = (type === 'portrait' ? /^portrait-(\d{4})\.md$/ : /^ue-(\d{4})\.md$/).exec(nom);
    if (!mm) { return { ok: false, erreur: 'Nom de digest annuel refuse : ' + nom + ' (attendu ' + (type === 'portrait' ? 'portrait-AAAA.md' : 'ue-AAAA.md') + ').' }; }
    const attendu = type === 'portrait' ? 'portrait' : 'chiffres-ue';
    const t = /^type:\s*(.+?)\s*$/m.exec(texte), an = /^annee:\s*(\d{4})\s*$/m.exec(texte);
    if (!/^---\s*\n/.test(texte) || !t || !an) { return { ok: false, erreur: nom + ' : ce fichier n\'est pas encore au format du module (en-tete « --- » avec type: et annee: manquant). Mettez-le en forme selon docs/VEILLE_PROMPTS.md (5ter) avant de le publier.' }; }
    if (t[1].replace(/^["']|["']$/g, '') !== attendu) { return { ok: false, erreur: nom + ' : type: devrait valoir « ' + attendu + ' ».' }; }
    if (an[1] !== mm[1]) { return { ok: false, erreur: nom + ' : annee: (' + an[1] + ') differente de celle du nom du fichier (' + mm[1] + ').' }; }
    chemin = DOSSIER_CHIFFRES.concat([nom]).join('/');
  } else if (type === 'confronter') {
    // « A confronter » : archive de la veille (l'application ne le lit pas), rangee hors du code de l'application.
    if (!RE_MOIS.test(nom)) { return { ok: false, erreur: 'Nom de digest refuse : ' + nom + ' (attendu AAAA-MM.md).' }; }
    chemin = ['docs', 'veille', 'a-confronter', nom].join('/');
  } else if (type === 'lexique') {
    if (!RE_LEXIQUE.test(nom)) { return { ok: false, erreur: 'Nom de fichier du Lexique refuse : ' + nom + ' (attendu lexique-candidats-AAAA-MM.js).' }; }
    const a = analyserCandidatsLexique(texte);
    if (!a.ok) { return { ok: false, erreur: nom + ' : ' + a.erreur }; }
    if (contientTiret(a.texte)) { return { ok: false, erreur: nom + ' : une entree contient un tiret cadratin ou demi-cadratin (interdit dans l\'application).' }; }
    return { ok: true, chemin: CHEMIN_LEXIQUE, type: 'lexique', rayon: '', nom: nom, texte: a.texte, ids: a.ids, entrees: a.entrees, mois: /(\d{4}-\d{2})/.exec(nom)[1] };
  } else {
    return { ok: false, erreur: nom + ' : ce type de fichier n\'est pas pris en charge par « Publier » (type « ' + type + ' »).' };
  }
  // Dernier controle : le chemin resolu doit rester DANS le depot, sans detour.
  const absolu = path.resolve(racine, chemin);
  if (absolu.indexOf(path.resolve(racine) + path.sep) !== 0 || chemin.indexOf('..') !== -1) { return { ok: false, erreur: nom + ' : destination refusee.' }; }
  return { ok: true, chemin: chemin, type: type, rayon: String(f.rayon || ''), nom: nom, texte: texte };
}

// La ligne « Nouveautés » ajoutée par le bouton « Je valide » (et sa trace au journal des changements) : une seule ligne par jour.
const TITRE_MAJ = 'Informations mises à jour';
function ligneNouveaute(racine, type, texte) {
  const d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }, jour = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  const propre = texte.replace(/\s+/g, ' ').trim();
  const chemin = type === 'nouveaute' ? 'data/nouveautes.js' : 'docs/JOURNAL_DES_CHANGEMENTS.md';
  const avant = fs.readFileSync(path.resolve(racine, chemin), 'utf8'), fin = avant.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
  const q = function (x) { return '\'' + x.replace(/\\/g, '\\\\').replace(/'/g, '\\\'') + '\''; };
  if (type === 'journal-nouveaute') {
    const i = avant.search(/^- \d{4}-\d{2}-\d{2}/m), ligne = '- ' + jour + ' : ' + propre + ' (passé dans les Nouveautés)' + fin;
    return { ok: true, chemin: chemin, texte: i < 0 ? avant + ligne : avant.slice(0, i) + ligne + avant.slice(i) };
  }
  const debut = 'var NOUVEAUTES = [', k = avant.indexOf(debut);
  if (k < 0) { return { ok: false, erreur: 'data/nouveautes.js : la liste est introuvable.' }; }
  const entree = '  { date: ' + q(jour) + ', titre: ' + q(TITRE_MAJ) + ', texte: ' + q(propre) + ', route: \'nouveautes\', icone: \'bi-megaphone\', module: \'Nouveautés\', carte: \'\', lieu: \'avec le bouton en forme de haut-parleur, en haut à gauche de chaque page\' },';
  // Le même jour, la ligne est remplacée : jamais deux « Informations mises à jour » à la même date.
  const reste = avant.slice(k + debut.length).split(fin).filter(function (l) { return !(l.indexOf('date: ' + q(jour) + ', titre: ' + q(TITRE_MAJ)) !== -1); }).join(fin);
  return { ok: true, chemin: chemin, texte: avant.slice(0, k + debut.length) + fin + entree + reste };
}

// Publication depuis le seul bouton « Je valide » (options.sansPerte) : un fichier de chiffres ou une note ne doit rien perdre par rapport à la version
// en place (ou, pour un nouveau trimestre ou une nouvelle année, à la précédente). Renvoie '' ou la raison du refus.
const SERIES = { chiffres: /^\d{4}-\d{2}\.md$/, portrait: /^portrait-\d{4}\.md$/, ue: /^ue-\d{4}\.md$/, confronter: /^\d{4}-\d{2}\.md$/ };
function perteDe(racine, v) {
  const serie = SERIES[v.type];
  if (!serie) { return ''; }
  const absolu = path.resolve(racine, v.chemin), dossier = path.dirname(absolu);
  let reference = fs.existsSync(absolu) ? absolu : '';
  if (!reference && v.type !== 'confronter' && fs.existsSync(dossier)) {
    const avant = fs.readdirSync(dossier).filter(function (n) { return serie.test(n) && n < v.nom; }).sort().pop();
    if (avant) { reference = path.join(dossier, avant); }
  }
  if (!reference) { return ''; }
  const ancien = fs.readFileSync(reference, 'utf8').replace(/\r\n/g, '\n'), neuf = v.texte.replace(/\r\n/g, '\n');
  const titres = function (t) { return (t.match(v.type === 'confronter' ? /^### .+$/gm : /^## .+$/gm) || []).map(function (x) { return x.replace(/^#+ /, '').trim(); }); };
  const presents = titres(neuf), manquent = titres(ancien).filter(function (x) { return presents.indexOf(x) === -1; });
  if (manquent.length) { return 'la nouvelle version perdrait « ' + manquent.slice(0, 3).join(' », « ') + ' ». Demandez à Claude de la compléter.'; }
  if (v.type === 'confronter') { return ''; }
  const trous = function (t) { return (t.match(/\[[àa] v[ée]rifier\]|non trouv[ée]/gi) || []).length; };
  if (trous(neuf) > trous(ancien)) { return 'des valeurs restent « à vérifier » ou « non trouvées ». Demandez à Claude de les compléter.'; }
  return '';
}

// Ajoute la ligne d'une fiche NOUVELLE au tableau « Les N fiches » du README du rayon (et met le nombre a jour). Rend { ok, texte } ou { ok:false, erreur }.
function ajouterLigneReadme(texteReadme, id, titre) {
  const fin = texteReadme.indexOf('\r\n') !== -1 ? '\r\n' : '\n';
  const lignes = texteReadme.split(/\r?\n/);
  const iTitre = lignes.findIndex(function (l) { return /^##\s+Les\s+\d+\s+fiches?\s*$/.test(l); });
  if (iTitre < 0) { return { ok: false, erreur: 'Le README du rayon n\'a pas de tableau « Les N fiches ».' }; }
  let i = iTitre + 1;
  while (i < lignes.length && !/^\|/.test(lignes[i])) { i++; }
  if (i >= lignes.length) { return { ok: false, erreur: 'Tableau « Les N fiches » introuvable dans le README.' }; }
  let dernier = i;
  while (dernier + 1 < lignes.length && /^\|/.test(lignes[dernier + 1])) { dernier++; }
  const dejaLa = lignes.slice(i, dernier + 1).some(function (l) { return l.indexOf('`' + id + '`') !== -1; });
  if (dejaLa) { return { ok: true, texte: texteReadme, ajoutee: false }; }
  const proprete = String(titre || id).replace(/\|/g, '/').trim();
  lignes.splice(dernier + 1, 0, '| `' + id + '` | ' + proprete + ' |');
  const n = parseInt(/\d+/.exec(lignes[iTitre])[0], 10) + 1;
  lignes[iTitre] = '## Les ' + n + (n > 1 ? ' fiches' : ' fiche');
  return { ok: true, texte: lignes.join(fin), ajoutee: true };
}

function titreDeFiche(texte, id) {
  const m = /^titre:\s*(.+?)\s*$/m.exec(texte);
  return m ? m[1].replace(/^["']|["']$/g, '') : id;
}

function lireOuNull(chemin) { try { return fs.readFileSync(chemin); } catch (e) { return null; } }

function creerDepot(racine, options) {
  const opt = options || {};
  const lancer = opt.lancerCommande || function (prog, args) { return lancerCommande(racine, prog, args); };
  const git = function (args) { return lancer('git', args); };
  let derniere = null;   // { hash, chemins } : la derniere publication de cette seance (la seule annulable)
  // La liste de transition des chiffres du Lexique (fichier lu aussi par scripts/checkLexique.js, qui en est l'autorite) : les fiches dont le texte garde un chiffre.
  // Les fichiers de tests qui parlent du Lexique (leur texte contient « lexique »), en chemins explicites : la suite complète reste celle de l'application.
  // Ces trois fichiers essaient la machinerie de l'outil (dépôt jetable, envoi) : un mot du Lexique ne peut pas les casser, et ils prennent à eux seuls la moitié du temps. La suite complète les lance toujours.
  const TESTS_DE_LA_MACHINERIE = ['veilleDepot.test.js', 'veilleGithub.test.js', 'veilleEnvoi.test.js'];
  function testsDuLexique() {
    const dossier = path.join(racine, 'tests');
    try {
      return fs.readdirSync(dossier).filter(function (n) { return /\.test\.js$/.test(n) && TESTS_DE_LA_MACHINERIE.indexOf(n) === -1 && /lexique/i.test(fs.readFileSync(path.join(dossier, n), 'utf8')); }).sort().map(function (n) { return 'tests/' + n; });
    } catch (e) { return ['tests/*.test.js']; }
  }
  function transitionIds() { const b = lireOuNull(path.resolve(racine, 'outils/lexique_transition_chiffres.txt')); return b === null ? [] : reglesLexique.lireTransition(b.toString('utf8')); }

  // Les lignes d'etat « XY chemin » d'un `git status --porcelain` (git peut y mele des avertissements, par exemple pour un dossier qui n'existe pas encore : ce ne sont pas des modifications).
  // REPÈRE D'ENREGISTREMENT : posé juste avant d'écrire les fichiers, retiré quand tout est fini. S'il reste, l'enregistrement a été interrompu (page ou fenêtre fermée, programme arrêté).
  // Il vit dans le dossier temporaire du poste, jamais dans le dépôt (il ne doit pas apparaître comme une modification).
  const cheminRepere = path.join(os.tmpdir(), 'veille_enregistrement_en_cours_' + crypto.createHash('sha1').update(path.resolve(racine)).digest('hex').slice(0, 12) + '.json');
  function poserRepere(chemins) { try { fs.writeFileSync(cheminRepere, JSON.stringify({ debut: new Date().toISOString(), chemins: chemins })); } catch (e) { /* tant pis : le contrôle des fichiers modifiés prendra le relais */ } }
  function retirerRepere() { try { fs.rmSync(cheminRepere, { force: true }); } catch (e) { /* rien */ } }
  function lireRepere() { try { return JSON.parse(fs.readFileSync(cheminRepere, 'utf8')); } catch (e) { return null; } }
  // Registres que l'outil modifie (suivis par Git) : un de ces fichiers modifié sans enregistrement = travail à reprendre ou à annuler.
  function cheminsSuivis() {
    // Le journal des modifications en fait partie : une publication l'écrit en même temps que les registres, et un journal laissé modifié bloquerait tous les enregistrements suivants.
    const l = [territoire.FICHIERS.lieux.chemin, territoire.FICHIERS.employeurs.chemin, territoire.FICHIERS.offres.chemin, attente.CHEMIN.join('/'), 'modules/comprendre-le-cadre/liens-verifies.txt', 'outils/journal_modifications.txt'];
    return l.concat(FICHIERS_GENERES.map(function (c) { return c.join('/'); }));
  }
  // Ce qui est resté en suspens : { chemins, resume, debut } ou null.
  function interrompue() {
    const repere = lireRepere();
    const st = git(['status', '--porcelain', '--'].concat(cheminsSuivis()));
    const modifies = st.code === 0 ? lignesModifiees(st).map(function (l) { return l.slice(3).trim(); }) : [];
    if (!repere && !modifies.length) { return null; }
    const chemins = modifies.length ? modifies : (repere.chemins || []);
    if (!chemins.length) { retirerRepere(); return null; }
    const d = git(['diff', '--unified=0', '--no-color', '--ignore-space-at-eol', '--'].concat(chemins));
    const lignes = d.code === 0 ? d.sortie.split('\n').filter(function (l) { return /^[-+]/.test(l) && !/^(---|\+\+\+)/.test(l); }).slice(0, 40).map(function (l) { return l.slice(0, 220); }) : [];
    return { chemins: chemins, resume: lignes, debut: repere ? repere.debut : null, repere: !!repere };
  }
  function lignesModifiees(st) { return st.sortie.split('\n').filter(function (l) { return /^[ MADRCTU?!]{2} \S/.test(l); }); }

  function branche() { const r = git(['rev-parse', '--abbrev-ref', 'HEAD']); return r.code === 0 ? r.sortie.trim() : ''; }

  function listerCorrections() {
    const t = lireOuNull(path.resolve(racine, liensSas.CHEMIN));
    return { ok: true, lignes: liensSas.lire(t ? t.toString('utf8') : '') };
  }

  function etat() {
    const st = git(['status', '--porcelain']);
    return {
      branche: branche(),
      modifications: st.code === 0 ? st.sortie.split('\n').filter(Boolean).length : -1,
      annulable: !!derniere,
      derniere: derniere ? { quand: derniere.quand || '', chemins: derniere.chemins.slice(0, 12), nb: derniere.chemins.length } : null,
      interrompue: interrompue()
    };
  }

  function aujourdhui() {
    if (opt.aujourdhui) { return opt.aujourdhui(); }
    const d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  // Journal des modifications des registres Qui fait quoi : date ET heure de chaque fiche ajoutée ou modifiée (les registres, eux, ne portent que la date). L'application NE LIT PAS ce fichier.
  const JOURNAL = 'outils/journal_modifications.txt';
  function maintenant() {
    if (opt.maintenant) { return opt.maintenant(); }
    const d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function fichesTouchees(fichier, avant, apres) {
    const cols = territoire.FICHIERS[fichier].colonnes, vus = {};
    territoire.analyser(avant, cols).lignes.forEach(function (l) { if (l.id) { vus[l.id] = JSON.stringify(l.valeurs); } });
    const sortie = [];
    territoire.analyser(apres, cols).lignes.forEach(function (l) { if (l.id && vus[l.id] !== JSON.stringify(l.valeurs)) { sortie.push({ id: l.id, nouvelle: vus[l.id] === undefined }); } });
    return sortie;
  }
  function liensTouches(avant, apres) {
    const vus = {};
    liens.analyser(avant).lignes.forEach(function (l) { if (l.nom) { vus[l.nom] = l.adresse + '|' + l.date + '|' + l.portee; } });
    const sortie = [];
    liens.analyser(apres).lignes.forEach(function (l) { if (l.nom && vus[l.nom] !== l.adresse + '|' + l.date + '|' + l.portee) { sortie.push({ id: l.nom, nouvelle: vus[l.nom] === undefined }); } });
    return sortie;
  }
  function dernieresModifications(fichier) {
    const t = lireOuNull(path.resolve(racine, JOURNAL)), m = {};
    if (!t) { return m; }
    t.toString('utf8').split('\n').forEach(function (ligne) {
      const c = ligne.split('|').map(function (x) { return x.trim(); });
      if (c.length >= 3 && c[1] === fichier && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(c[0])) { m[c[2]] = c[0]; }
    });
    return m;
  }

  // Le repère est retiré à la sortie de chaque enregistrement, sauf si les fichiers restent écrits sans être rangés (échec de Git) : il reste alors pour proposer la reprise.
  let garderRepere = false;
  function publier(fichiers, options) {
    garderRepere = false;
    try { return publierInterne(fichiers, options); }
    finally { if (!garderRepere) { retirerRepere(); } }
  }

  function publierInterne(fichiers, options) {
    if (!Array.isArray(fichiers) || !fichiers.length) { return { ok: false, code: 'vide', erreur: 'Aucun fichier a publier.' }; }
    if (fichiers.length > 100) { return { ok: false, code: 'trop', erreur: 'Trop de fichiers d\'un coup (100 au plus).' }; }
    if (branche() !== 'master') { return { ok: false, code: 'branche', erreur: 'Le depot n\'est pas sur la branche principale (master) : changez de branche avant de publier.' }; }
    const rayons = rayonsExistants(racine);
    const valides = [], erreurs = [], vus = {};
    fichiers.forEach(function (f) {
      const v = validerFichier(racine, f, rayons);
      if (!v.ok) { erreurs.push(v.erreur); return; }
      const cleVue = v.type === 'lexique-champs' ? v.chemin + '#' + v.nom : v.chemin;   // plusieurs mots du Lexique peuvent partir d'un seul enregistrement (un mot une seule fois)
      if (vus[cleVue] || (v.type === 'lexique-champs' && vus[v.chemin] === 'autre') || (vus[v.chemin] === 'champs' && v.type !== 'lexique-champs')) { erreurs.push(v.nom + ' : present deux fois dans la publication.'); return; }
      vus[cleVue] = true; vus[v.chemin] = v.type === 'lexique-champs' ? 'champs' : 'autre'; valides.push(v);
    });
    if (erreurs.length) { return { ok: false, code: 'invalide', erreur: erreurs[0], erreurs: erreurs }; }
    if (options && options.sansPerte) {
      for (let i = 0; i < valides.length; i++) {
        const perte = perteDe(racine, valides[i]);
        if (perte) { return { ok: false, code: 'perte', erreur: perte }; }
      }
    }

    // README : une fiche NOUVELLE (fichier absent du depot) doit etre ajoutee au tableau de son rayon.
    const prevus = {};   // chemin -> nouveau contenu (Buffer)
    const courantDe = function (chemin) { return prevus[chemin] || lireOuNull(path.resolve(racine, chemin)); };   // plusieurs mots d'un coup : chacun repart du résultat du précédent
    const nouvelles = [];
    const journalAjouts = [];
    let resumeListe = null, motsAjoutes = [], motsRemplaces = [], resumeLiens = null, resumeTerritoire = null, resumeSas = null, resumeSansNumero = null, resumeSansSite = null, resumeAttente = null, resumeChangements = null, resumeFichesSas = null;
    const resumeEcartes = { remis: [] };
    // Historique des ecartees (jamais lu par l'application) : lu tel qu'il est AU MOMENT de chaque etape de cette publication.
    const ecartesCourants = function () { const b = courantDe(ecartes.CHEMIN); return b ? ecartes.parser(b.toString('utf8')) : []; };
    const noterEcarts = function (ec) {
      if (!ec || (!ec.sortis.length && !ec.touches.length)) { return; }
      const acts = ec.sortis.map(function (x) { return { op: 'ajouter', entree: x.entree || ecartes.creerEntree(x.sorte, x.original, x.motif, x.precision, aujourdhui()) }; })
        .concat(ec.touches.map(function (id) { return { op: 'toucher', id: id, date: aujourdhui() }; }));
      const rE = ecartes.appliquer((courantDe(ecartes.CHEMIN) || Buffer.from('')).toString('utf8'), acts);
      if (rE.ok) { prevus[ecartes.CHEMIN] = Buffer.from(rE.texte, 'utf8'); }
    };
    const adresseChangee = {};   // « registre:identifiant » des fiches dont l'adresse du site change dans cette publication (elles sortent de la mise de côté)
    const resumeFiches = [], resumeChiffres = [], resumeLexique = [];
    for (const v of valides) {
      if (v.type === 'lexique') {
        const courant = (lireOuNull(path.resolve(racine, CHEMIN_LEXIQUE)) || Buffer.from('')).toString('utf8');
        const r = integrerCandidatsLexique(courant, { ids: v.ids, texte: v.texte, entrees: v.entrees }, v.mois, options);
        if (!r.ok) { return { ok: false, code: r.code || 'lexique', ids: r.ids, erreur: v.nom + ' : ' + r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8');
        motsAjoutes = motsAjoutes.concat(r.ajoutes); motsRemplaces = motsRemplaces.concat(r.remplaces);
        continue;
      }
      if (v.type === 'mots-liste') {
        const courantM = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const lxM = lireOuNull(path.resolve(racine, CHEMIN_LEXIQUE)), tousM = lxM ? lexique.lireMots(lxM.toString('utf8')) : null;
        if (!tousM) { return { ok: false, code: 'lexique', erreur: 'data/lexique.js : liste LEXIQUE_FICHES introuvable.' }; }
        const r = ideesLexique.appliquer(courantM, v.actions, { existants: tousM, aujourdhui: aujourdhui() });
        if (!r.ok) { return { ok: false, code: 'mots-liste', erreur: r.erreur }; }
        if (!r.resume.ajoutees.length && !r.resume.changees && !r.resume.brouillons) { return { ok: false, code: 'mots-liste-rien', erreur: r.resume.ignorees.length ? 'Rien à ajouter : ' + r.resume.ignorees.map(function (x) { return '« ' + x.mot + ' » ' + (x.raison === 'existe' ? 'existe déjà dans le Lexique' : 'est déjà dans votre liste'); }).join(' ; ') + '.' : 'Ces modifications ne changent rien à la liste.' }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeListe = r.resume;
        continue;
      }
      if (v.type === 'lexique-champs' || v.type === 'lexique-nouveau') {
        const courantLx = (courantDe(CHEMIN_LEXIQUE) || Buffer.from('')).toString('utf8');
        const tousLx = lexique.lireMots(courantLx);
        if (!tousLx) { return { ok: false, code: 'lexique', erreur: 'data/lexique.js : liste LEXIQUE_FICHES introuvable.' }; }
        const quand = maintenant();
        const vide = { titre: '', titreDeTri: '', univers: '', registres: [], variantes: [], corps: '', relations: [] };
        if (v.type === 'lexique-champs') {
          const original = tousLx.filter(function (x) { return x.id === v.nom; })[0];
          if (!original) { return { ok: false, code: 'mot-absent', erreur: v.nom + ' : ce mot n\'existe pas dans le Lexique (la creation d\'un mot ne passe pas par cette voie).' }; }
          // Les chiffres d'un mot lié à une fiche ne se saisissent pas ici (consigne 682) : seules la source officielle et la phrase générale du bloc restent modifiables.
          const lie = motsDepuisFiches(motsFiches.lireRenvois(lireTexteDepot('data/lexique-renvois-cadre.js') || ''))[v.nom];
          if (lie && v.champs && v.champs.details && original.details && (JSON.stringify(v.champs.details.lignes) !== JSON.stringify(original.details.lignes) || v.champs.details.verifieLe !== original.details.verifieLe)) {
            return { ok: false, code: 'chiffres-de-la-fiche', erreur: v.nom + ' : ses chiffres sont lus dans la fiche « ' + lie.titre + ' ». Pour les changer, modifiez la fiche : le mot est mis à jour tout seul à l\'enregistrement.' };
          }
          const mot = Object.assign({}, original, v.champs);
          const verif = motsLexique.verifierMot(mot, tousLx.filter(function (x) { return x.id !== v.nom; }), { original: original, phrase: v.phrase, transition: transitionIds() });
          if (verif.erreurs.length) { return { ok: false, code: 'lexique-mot', erreur: v.nom + ' : ' + verif.erreurs[0], erreurs: verif.erreurs }; }
          if (!verif.modifies.length) { return { ok: false, code: 'lexique-rien', erreur: v.nom + ' : ces modifications ne changent rien au mot.' }; }
          const aEcrire = {};
          verif.modifies.forEach(function (c) {
            aEcrire[c] = (c === 'titre' || c === 'corps') ? String(mot[c]).trim() : (c === 'variantes' ? mot[c].map(function (x) { return String(x).trim(); }).filter(Boolean) : mot[c]);
          });
          const r = lexique.remplacerChamps(courantLx, v.nom, aEcrire);
          if (!r.ok) { return { ok: false, code: 'lexique-ecriture', erreur: v.nom + ' : ' + r.erreur }; }
          prevus[v.chemin] = Buffer.from(r.texte, 'utf8');
          const apresMot = Object.assign({}, mot, aEcrire);
          // Migration : si le texte du mot n'a plus aucun chiffre et que la fiche etait sur la liste de transition, elle en sort DANS LE MEME enregistrement
          // (sinon la verification du Lexique refuserait : une fiche listee doit encore avoir un chiffre).
          if (transitionIds().indexOf(v.nom) !== -1 && !reperesChiffres.reperes(String(apresMot.corps || '')).length) {
            const cheminT = 'outils/lexique_transition_chiffres.txt', brutT = (courantDe(cheminT) || Buffer.from('')).toString('utf8');
            prevus[cheminT] = Buffer.from(brutT.split('\n').filter(function (l) { return l.replace(/#.*$/, '').trim() !== v.nom; }).join('\n'), 'utf8');
          }
          const diffs = motsLexique.differences(original, apresMot);
          const ancienEvo = (courantDe(motsLexique.CHEMIN_EVOLUTION) || Buffer.from('')).toString('utf8');
          prevus[motsLexique.CHEMIN_EVOLUTION] = Buffer.from(motsLexique.ajouterEvolution(ancienEvo, motsLexique.lignesEvolution(quand, v.nom, apresMot.titre, 'modifié', v.phrase, diffs)), 'utf8');
          journalAjouts.push(quand + ' | lexique | ' + v.nom + ' | modifiée | ' + String(v.phrase || '').replace(/\|/g, '/'));
          resumeLexique.push({ mot: v.nom, titre: apresMot.titre, action: 'modifié', champs: verif.modifies, avertissements: verif.avertissements });
          motsRemplaces.push(v.nom);
        } else {
          const mot = {
            id: String(v.mot.id || '').trim(), titre: String(v.mot.titre || '').trim(), titreDeTri: String(v.mot.titreDeTri || '').trim(), type: v.mot.type === 'notion' ? 'notion' : 'terme', gabarit: v.mot.type === 'notion' ? String(v.mot.gabarit || '') : '', univers: String(v.mot.univers || ''),
            registres: Array.isArray(v.mot.registres) ? v.mot.registres : [], variantes: (Array.isArray(v.mot.variantes) ? v.mot.variantes : []).map(function (x) { return String(x).trim(); }).filter(Boolean),
            corps: String(v.mot.corps || '').trim(), relations: Array.isArray(v.mot.relations) ? v.mot.relations : [], chiffres: '', details: v.mot.details || null, plus: v.mot.plus || null
          };
          const verif = motsLexique.verifierMot(mot, tousLx, { nouveau: true, transition: transitionIds() });
          if (verif.erreurs.length) { return { ok: false, code: 'lexique-mot', erreur: (mot.id || 'mot neuf') + ' : ' + verif.erreurs[0], erreurs: verif.erreurs }; }
          const cand = analyserCandidatsLexique(motsLexique.lignesPourInsertion(mot).join('\n') + '\n');
          if (!cand.ok) { return { ok: false, code: 'lexique-ecriture', erreur: mot.id + ' : ' + cand.erreur }; }
          const r = integrerCandidatsLexique(courantLx, { ids: cand.ids, texte: cand.texte, entrees: cand.entrees }, quand.slice(0, 7), {});
          if (!r.ok) { return { ok: false, code: r.code || 'lexique', ids: r.ids, erreur: mot.id + ' : ' + r.erreur }; }
          let texteNeuf = r.texte;
          if (mot.details) {   // un mot neuf peut naitre avec son bloc « Les chiffres a jour » : insere dans le meme enregistrement
            const rd = lexique.remplacerChamps(texteNeuf, mot.id, { details: mot.details });
            if (!rd.ok) { return { ok: false, code: 'lexique-ecriture', erreur: mot.id + ' : ' + rd.erreur }; }
            texteNeuf = rd.texte;
          }
          if (mot.plus) {   // et avec son « En savoir plus »
            const rp = lexique.ajouterSecondNiveau(texteNeuf, mot.id, mot.plus);
            if (!rp.ok) { return { ok: false, code: 'lexique-ecriture', erreur: mot.id + ' : ' + rp.erreur }; }
            texteNeuf = rp.texte;
          }
          prevus[v.chemin] = Buffer.from(texteNeuf, 'utf8');
          const ancienEvo = (courantDe(motsLexique.CHEMIN_EVOLUTION) || Buffer.from('')).toString('utf8');
          prevus[motsLexique.CHEMIN_EVOLUTION] = Buffer.from(motsLexique.ajouterEvolution(ancienEvo, motsLexique.lignesEvolution(quand, mot.id, mot.titre, 'créé', v.origine, motsLexique.differences(vide, mot))), 'utf8');
          journalAjouts.push(quand + ' | lexique | ' + mot.id + ' | ajoutée | ' + String(v.origine || '').replace(/\|/g, '/'));
          resumeLexique.push({ mot: mot.id, titre: mot.titre, action: 'créé', champs: motsLexique.CHAMPS, avertissements: verif.avertissements });
          motsAjoutes.push(mot.id);
          if (v.sasId) {
            const cheminL = ideesLexique.CHEMIN_LISTE, courantL2 = prevus[cheminL] ? prevus[cheminL].toString('utf8') : (lireOuNull(path.resolve(racine, cheminL)) || Buffer.from('')).toString('utf8');
            const rl = ideesLexique.appliquer(courantL2, [{ op: 'publie', k: v.sasId }], { existants: tousLx, aujourdhui: aujourdhui() });
            if (!rl.ok) { return { ok: false, code: 'mots-liste', erreur: rl.erreur }; }
            prevus[cheminL] = Buffer.from(rl.texte, 'utf8');
          }
        }
        continue;
      }
      if (v.type === 'chiffres-champs') {
        const courantCh = lireOuNull(path.resolve(racine, v.chemin));
        if (courantCh === null) { return { ok: false, code: 'chiffres-absent', erreur: v.nom + ' : ce fichier n\'existe pas.' }; }
        const rc = appliquerChiffres(v.forme, courantCh.toString('utf8'), v.demande, { aujourdhui: aujourdhui() });
        if (!rc.ok) { return { ok: false, code: 'chiffres-champs', erreur: v.nom + ' : ' + rc.erreur, bloquants: rc.bloquants }; }
        prevus[v.chemin] = Buffer.from(rc.texte, 'utf8');
        const cibleCh = cibleDeDemande(v.forme, v.demande);
        resumeChiffres.push({ fichier: v.nom, cible: cibleCh, action: rc.resume.action, champs: rc.resume.champs, alertes: rc.resume.alertes || [] });
        journalAjouts.push(maintenant() + ' | chiffres | ' + v.nom + (cibleCh ? ' : ' + cibleCh.replace(/\|/g, '/') : '') + ' | ' + rc.resume.action + ' | ' + String(v.phrase || '').replace(/\|/g, '/'));
        continue;
      }
      if (v.type === 'fiche-champs') {
        const courantF = lireOuNull(path.resolve(racine, v.chemin));
        if (courantF === null) { return { ok: false, code: 'fiche-absente', erreur: v.nom + ' : cette fiche n\'existe pas (la creation d\'une fiche ne passe pas par cet ecran).' }; }
        // Le registre à jour de CET enregistrement : les sources ajoutées au registre en même temps que la fiche (fichier « liens » placé avant) sont déjà connues.
        const tRegistre = prevus[liens.CHEMIN_LIENS] || lireOuNull(path.resolve(racine, liens.CHEMIN_LIENS)), tLexique = lireOuNull(path.resolve(racine, CHEMIN_LEXIQUE));
        const ids = tLexique ? lexique.identifiantsExistants(tLexique.toString('utf8')) : null;
        const r = ficheChamps.appliquerModification(courantF.toString('utf8'), { changements: v.changements, revision: v.revision, formeSeule: v.formeSeule, datation: v.datation }, {
          aujourdhui: aujourdhui(),
          sourcesConnues: tRegistre ? liens.analyser(tRegistre.toString('utf8')).lignes.map(function (l) { return l.nom; }).filter(Boolean) : null,
          lexiqueIds: ids
        });
        if (!r.ok) { return { ok: false, code: 'fiche-champs', erreur: v.nom + ' : ' + r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeFiches.push({ fiche: v.nom.replace(/\.md$/, ''), rayon: v.rayon, action: r.resume.action, champs: r.resume.champs, phrase: r.resume.phrase });
        journalAjouts.push(maintenant() + ' | cadre | ' + v.nom.replace(/\.md$/, '') + ' | ' + r.resume.action + ' | ' + String(r.resume.phrase || '').replace(/\|/g, '/'));
        continue;
      }
      if (v.type === 'liens') {
        const courantL = (prevus[v.chemin] || lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const r = liens.appliquer(courantL, v.actions, aujourdhui(), liens.usagesDesLiens(racine));
        if (!r.ok) { return { ok: false, code: 'liens', erreur: r.erreur }; }
        if (r.texte === courantL) { return { ok: false, code: 'liens-rien', erreur: 'Ces modifications ne changent rien au registre des adresses.' }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeLiens = r.resume;
        liensTouches(courantL, r.texte).forEach(function (x) { journalAjouts.push(maintenant() + ' | liens | ' + x.id + ' | ' + (x.nouvelle ? 'ajoutée' : 'modifiée')); });
        continue;
      }
      if (v.type === 'liens-sas' || v.type === 'lien-corriger') {
        const courantS = (prevus[v.chemin] || lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        let actionsS = v.actions;
        if (v.type === 'lien-corriger') {
          const demandes = v.actions.map(function (a) { return String(a && a.id); });
          const choisies = liensSas.lire(courantS).filter(function (l) { return demandes.indexOf(l.id) !== -1; });
          if (!choisies.length) { return { ok: false, code: 'lien-absent', erreur: 'Cette correction n\'est plus dans le sas (déjà validée ou écartée).' }; }
          const c = liensSas.corriger(racine, choisies, aujourdhui(), function (rel) { const t = prevus[rel] || lireOuNull(path.resolve(racine, rel)); return t === null ? null : t.toString('utf8'); });
          if (c.introuvables.length) { return { ok: false, code: 'lien-introuvable', erreur: 'Adresse introuvable dans l\'application (déjà remplacée ?) : ' + choisies.filter(function (l) { return l.id === c.introuvables[0]; })[0].ancienne }; }
          Object.keys(c.textes).forEach(function (rel) { prevus[rel] = Buffer.from(c.textes[rel], 'utf8'); });
          Object.assign(adresseChangee, c.registres);
          choisies.forEach(function (l) { journalAjouts.push(maintenant() + ' | liens | ' + l.ancienne + ' | remplacée par ' + l.nouvelle); });
          actionsS = choisies.map(function (l) { return { op: 'retirer', id: l.id }; });
        }
        const r = liensSas.appliquer(courantS, actionsS, aujourdhui());
        if (!r.ok) { return { ok: false, code: 'liens-sas', erreur: r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8');
        continue;
      }
      if (v.type === 'sas') {
        const courantS = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const r = sas.appliquer(v.fichier, courantS, v.actions, registresDuDepot(), Object.assign(territoire.contexteDepuis(racine, aujourdhui()), { ecartes: ecartesCourants() }), aujourdhui());
        if (!r.ok) { return { ok: false, code: 'sas', erreur: r.erreur }; }
        if (r.texte === courantS && !(r.resume.ecartes || []).length) { return { ok: false, code: 'sas-rien', erreur: 'Ces modifications ne changent rien au sas.' }; }
        noterEcarts(r.ecarts);
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeSas = r.resume;
        // Les fiches déposées par la prospection avec « coordonnées vérifiées à la main le … » arrivent déjà pré-validées (fichier à part, avec l'empreinte de la fiche telle qu'elle est écrite dans le sas).
        if ((r.resume.idsImportes || []).length && prevalidees.SAS.indexOf(v.fichier) !== -1) {
          const cartesApres = sas.lister(v.fichier, r.texte, {}).lignes, demandes = [];
          cartesApres.forEach(function (c) { if (r.resume.idsImportes.indexOf(c.id) !== -1) { const b = prevalidees.baseDepuisSource(c.valeurs); if (b) { demandes.push({ id: c.id, base: b, valeurs: c.valeurs }); } } });
          if (demandes.length) {
            const cheminP = prevalidees.CHEMIN.join('/'), courantP = (prevus[cheminP] || lireOuNull(path.resolve(racine, cheminP)) || Buffer.from('')).toString('utf8');
            try { prevus[cheminP] = Buffer.from(prevalidees.ecrire(courantP, v.fichier, demandes, cartesApres.map(function (c) { return c.id; })), 'utf8'); } catch (e) { return { ok: false, code: 'prevalidees', erreur: 'Fichier des fiches pré-validées : ' + e.message }; }
            resumeSas.etoilees = demandes.length;
          }
        }
        continue;
      }
      if (v.type === 'attente') {
        const courantA = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const regsA = registresDuDepot(), idsA = {};
        ['lieux', 'employeurs', 'offres'].forEach(function (k) { idsA[k] = territoire.analyser(regsA[k], territoire.FICHIERS[k].colonnes).lignes.map(function (x) { return x.id; }).filter(Boolean); });
        const r = attente.appliquer(courantA, v.actions, aujourdhui(), idsA);
        if (!r.ok) { return { ok: false, code: 'attente', erreur: r.erreur }; }
        if (r.texte === courantA) { return { ok: false, code: 'attente-rien', erreur: 'Ces modifications ne changent rien aux fiches en attente.' }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeAttente = r.resume;
        v.actions.forEach(function (a) { journalAjouts.push(maintenant() + ' | ' + a.registre + ' | ' + a.id + ' | ' + ({ mettre: 'mise en attente', garder: 'gardée en attente', retirer: 'réaffichée' })[a.op]); });
        continue;
      }
      if (v.type === 'sans-numero') {
        const courantN = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const regs = registresDuDepot(), ids = {};
        ['lieux', 'employeurs'].forEach(function (k) { ids[k] = territoire.analyser(regs[k], territoire.FICHIERS[k].colonnes).lignes.map(function (x) { return x.id; }); });
        const r = sansNumero.appliquer(courantN, v.actions, aujourdhui(), ids);
        if (!r.ok) { return { ok: false, code: 'sans-numero', erreur: r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeSansNumero = r.resume;
        v.actions.forEach(function (a) { journalAjouts.push(maintenant() + ' | sans-numero | ' + a.registre + ' : ' + a.id + ' | confirmée'); });
        continue;
      }
      if (v.type === 'sans-site') {
        const courantS = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        // La fiche doit exister : au registre (fiche publiée) ou dans son sas (fiche pas encore publiée).
        const regsS = registresDuDepot(), idsS = {};
        ['lieux', 'employeurs'].forEach(function (k) {
          idsS[k] = territoire.analyser(regsS[k], territoire.FICHIERS[k].colonnes).lignes.map(function (x) { return x.id; });
          const ts = lireOuNull(path.resolve(racine, sas.CHEMINS[k]));
          if (ts) { ts.toString('utf8').split(/\r?\n/).forEach(function (l) { if (l.trim() && l.trim()[0] !== '#') { idsS[k].push(l.split('|')[0].trim()); } }); }
        });
        const r = sansSite.appliquer(courantS, v.actions, aujourdhui(), idsS);
        if (!r.ok) { return { ok: false, code: 'sans-site', erreur: r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeSansSite = r.resume;
        v.actions.forEach(function (a) { journalAjouts.push(maintenant() + ' | sans-site | ' + a.registre + ' : ' + a.id + ' | ' + (a.op === 'normal' ? 'pas de site, normal' : 'site à chercher')); });
        continue;
      }
      if (v.type === 'mots-verifies') {
        const courantV = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const tLex = lireTexteDepot(CHEMIN_LEXIQUE), motsLex = tLex === null ? null : lexique.lireMots(tLex);
        const r = motsVerifies.appliquer(courantV, v.actions, aujourdhui(), motsLex ? motsLex.map(function (m) { return m.id; }) : []);
        if (!r.ok) { return { ok: false, code: 'mots-verifies', erreur: r.erreur }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8');
        v.actions.forEach(function (a) { journalAjouts.push(maintenant() + ' | mots-verifies | ' + a.id + ' | revérifié'); });
        continue;
      }
      if (v.type === 'fiches-sas') {
        const courantFS = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        let cxFS = null;   // le contexte de lecture des fiches, construit une seule fois : il sert à refuser les propositions déjà prises en compte (jamais de doublon dans le sas)
        const rFS = fichesSas.appliquer(courantFS, v.actions, { aujourdhui: aujourdhui(), ecartes: ecartesCourants(), contexteEvaluation: function () { if (!cxFS) { cxFS = contexteFichesSas(''); } return cxFS; } });
        if (!rFS.ok) { return { ok: false, code: 'fiches-sas', erreur: rFS.erreur }; }
        noterEcarts(rFS.ecarts);
        if (rFS.texte === courantFS && (rFS.resume.dejaPrises || []).length && !(rFS.resume.ecartes || []).length) { return { ok: false, code: 'fiches-sas-deja', erreur: 'Rien à verser : ' + rFS.resume.dejaPrises.length + ' proposition' + (rFS.resume.dejaPrises.length > 1 ? 's sont déjà prises en compte' : ' est déjà prise en compte') + ' (' + rFS.resume.dejaPrises.map(function (d) { return d.raison; }).filter(function (x, i, t) { return t.indexOf(x) === i; }).join(', ') + '). Le sas n’en reçoit pas pour ne pas créer de doublon.' }; }
        if (rFS.texte === courantFS && !(rFS.resume.ecartes || []).length) { return { ok: false, code: 'fiches-sas-rien', erreur: 'Ces modifications ne changent rien au sas des fiches.' }; }
        prevus[v.chemin] = Buffer.from(rFS.texte, 'utf8'); resumeFichesSas = rFS.resume;
        continue;
      }
      if (v.type === 'ecartes') {
        for (const a of v.actions) {
          if (a && a.op === 'remettre') {
            // Remettre : l'entree quitte l'historique et la proposition d'origine retourne dans son sas, a l'identique, SANS filtre.
            const rE = ecartes.appliquer((courantDe(ecartes.CHEMIN) || Buffer.from('')).toString('utf8'), [{ op: 'retirer', id: a.id }]);
            if (!rE.ok) { return { ok: false, code: 'ecartes', erreur: rE.erreur }; }
            prevus[ecartes.CHEMIN] = Buffer.from(rE.texte, 'utf8');
            const e = rE.remis[0];
            if (e.sorte === 'employeur' || e.sorte === 'structure') {
              // Une fiche ecartee depuis le sas retourne dans son sas, a l'identique ; une note faite a la main (sans fiche) sort seulement de l'historique.
              if (e.original && e.original.ligne && sas.CHEMINS[e.original.fichier]) {
                const cheminSE = sas.CHEMINS[e.original.fichier];
                const rse = sas.appliquer(e.original.fichier, (courantDe(cheminSE) || Buffer.from('')).toString('utf8'), [{ op: 'retablir', valeurs: e.original.ligne }], registresDuDepot(), territoire.contexteDepuis(racine, aujourdhui()), aujourdhui());
                if (!rse.ok) { return { ok: false, code: 'ecartes', erreur: rse.erreur }; }
                prevus[cheminSE] = Buffer.from(rse.texte, 'utf8');
              }
            } else if (e.sorte === 'changement') {
              const rc = chg.appliquer((courantDe(chg.CHEMIN_SAS) || Buffer.from('')).toString('utf8'), [{ op: 'importer', lignes: [e.original], forcer: true }], { aujourdhui: aujourdhui(), digest: function () { return ''; } });
              if (!rc.ok) { return { ok: false, code: 'ecartes', erreur: rc.erreur }; }
              prevus[chg.CHEMIN_SAS] = Buffer.from(rc.texteSas, 'utf8');
            } else {
              const rf = fichesSas.appliquer((courantDe(fichesSas.CHEMIN_SAS) || Buffer.from('')).toString('utf8'), [{ op: 'retablir', rec: e.original }], { aujourdhui: aujourdhui() });
              if (!rf.ok) { return { ok: false, code: 'ecartes', erreur: rf.erreur }; }
              prevus[fichesSas.CHEMIN_SAS] = Buffer.from(rf.texte, 'utf8');
            }
            resumeEcartes.remis.push({ id: e.id, titre: e.titre });
          } else if (a && a.op === 'noter') {
            // « Noter un employeur disparu » : sans carte du sas (un employeur dont on ne veut plus entendre parler, ou deja effacé).
            const nomN = String(a.nom || '').replace(/\s+/g, ' ').trim(), dep = String(a.dep || '').trim(), listeCommunes = String(a.communes || '').split(/[;,]/).map(function (x) { return x.trim(); }).filter(Boolean);
            if (!nomN) { return { ok: false, code: 'ecartes', erreur: 'Écrivez le nom de l\'employeur.' }; }
            if (ecartes.MOTIFS_EMPLOYEUR.indexOf(a.motif) === -1) { return { ok: false, code: 'ecartes', erreur: 'Dites pourquoi : fermeture d’établissement, absent du territoire, site disparu ou autre raison.' }; }
            if (a.motif === 'autre' && !String(a.precision || '').trim()) { return { ok: false, code: 'ecartes', erreur: 'Écrivez votre raison.' }; }
            if (!dep && !listeCommunes.length) { return { ok: false, code: 'ecartes', erreur: 'Dites dans quel territoire : le département (24 ou 87) ou la commune.' }; }
            const infoN = sas.infoEmployeur({ nom: nomN, etablissements: listeCommunes.join(' ; '), portee: dep, site: a.site || '' }, territoire.contexteDepuis(racine, aujourdhui()));
            const entreeN = ecartes.creerEmployeur({ fichier: 'employeurs', original: null, nom: nomN, info: infoN, lieu: sas.lieuEmployeur(infoN), motif: a.motif, precision: a.precision, date: aujourdhui() });
            const rN = ecartes.appliquer((courantDe(ecartes.CHEMIN) || Buffer.from('')).toString('utf8'), [{ op: 'ajouter', entree: entreeN }]);
            if (!rN.ok) { return { ok: false, code: 'ecartes', erreur: rN.erreur }; }
            prevus[ecartes.CHEMIN] = Buffer.from(rN.texte, 'utf8');
          } else if (a && a.op === 'precision') {
            const rE = ecartes.appliquer((courantDe(ecartes.CHEMIN) || Buffer.from('')).toString('utf8'), [{ op: 'precision', id: a.id, motif: a.motif, precision: a.precision }]);
            if (!rE.ok) { return { ok: false, code: 'ecartes', erreur: rE.erreur }; }
            prevus[ecartes.CHEMIN] = Buffer.from(rE.texte, 'utf8');
          } else { return { ok: false, code: 'ecartes', erreur: 'Action inconnue sur l\'historique des écartées.' }; }
        }
        continue;
      }
      if (v.type === 'changements') {
        const courantC = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        const r = chg.appliquer(courantC, v.actions, {
          aujourdhui: aujourdhui(), ecartes: ecartesCourants(),
          // la fiche liee d'un changement (« rayon/identifiant ») doit exister dans le depot
          fichesPrevues: valides.filter(function (x) { return x.type === 'fiche'; }).map(function (x) { return x.chemin.split('/').slice(-2).join('/').replace(/\.md$/, ''); }),
          ficheExiste: function (ref) { const p = String(ref).split('/'); return p.length === 2 && /^[a-z0-9-]+$/.test(p[0]) && /^[a-z0-9-]+$/.test(p[1]) && !!lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, p[0], p[1] + '.md')); },
          digest: function (mois) { return (lireOuNull(path.resolve(racine, chg.DOSSIER_DIGESTS, mois + '.md')) || Buffer.from('')).toString('utf8'); }
        });
        if (!r.ok) { return { ok: false, code: 'changements', erreur: r.erreur }; }
        if (r.texteSas === courantC && !Object.keys(r.digests).length && !(r.resume.ecartes || []).length && (r.resume.dejaPublies || []).length) { return { ok: false, code: 'changements-deja', erreur: 'Rien à verser : ' + r.resume.dejaPublies.length + ' changement' + (r.resume.dejaPublies.length > 1 ? 's sont déjà publiés' : ' est déjà publié') + ' à l’identique dans « Ce qui a changé récemment ». Le sas n’en reçoit pas pour ne pas créer de doublon.' }; }
        if (r.texteSas === courantC && !Object.keys(r.digests).length && !(r.resume.ecartes || []).length) { return { ok: false, code: 'changements-rien', erreur: 'Ces modifications ne changent rien au sas des changements.' }; }
        noterEcarts(r.ecarts);
        prevus[v.chemin] = Buffer.from(r.texteSas, 'utf8');
        Object.keys(r.digests).forEach(function (mois) { prevus[chg.DOSSIER_DIGESTS + '/' + mois + '.md'] = Buffer.from(r.digests[mois], 'utf8'); });
        resumeChangements = r.resume;
        continue;
      }
      if (v.type === 'territoire') {
        const courantT = (lireOuNull(path.resolve(racine, v.chemin)) || Buffer.from('')).toString('utf8');
        // Une fiche mise de côté (« site momentanément fermé ») dont l'adresse du site change retrouve son lien : elle sort de la mise de côté dans la même publication.
        const champAdr = v.fichier === 'offres' ? 'page' : 'site', avantT = {};
        territoire.analyser(courantT, territoire.FICHIERS[v.fichier].colonnes).lignes.forEach(function (x) { if (x.id) { avantT[x.id] = x.valeurs; } });
        v.actions.forEach(function (a) { if (a && a.op === 'modifier' && a.valeurs && typeof a.valeurs[champAdr] === 'string' && avantT[a.id] && String(avantT[a.id][champAdr] || '').trim() !== a.valeurs[champAdr].trim()) { adresseChangee[v.fichier + ':' + a.id] = true; } });
        const r = territoire.appliquer(v.fichier, courantT, v.actions, aujourdhui(), territoire.contexteDepuis(racine, aujourdhui()));
        if (!r.ok) { return { ok: false, code: 'territoire', erreur: r.erreur }; }
        if (r.texte === courantT) { return { ok: false, code: 'territoire-rien', erreur: 'Rien à enregistrer : ces fiches sont déjà à jour (déjà vérifiées aujourd\'hui, ou aucun changement fait). Ce n\'est pas une erreur.' }; }
        prevus[v.chemin] = Buffer.from(r.texte, 'utf8'); resumeTerritoire = r.resume;
        // Fiche retirée AVEC sa raison (consigne 727) : gardée dans l'historique (nom, date, raison, ligne d'origine pour la remettre), dans la même publication.
        for (const a of v.actions) {
          if (!a || a.op !== 'supprimer' || !a.motif || !avantT[a.id]) { continue; }
          if (ecartes.MOTIFS_EMPLOYEUR.indexOf(a.motif) === -1) { return { ok: false, code: 'territoire', erreur: 'Raison du retrait inconnue.' }; }
          if (a.motif === 'autre' && !String(a.precision || '').trim()) { return { ok: false, code: 'territoire', erreur: 'Écrivez la raison du retrait.' }; }
          const infoR = sas.infoEmployeur(avantT[a.id], territoire.contexteDepuis(racine, aujourdhui()));
          noterEcarts({ touches: [], sortis: [{ entree: ecartes.creerEmployeur({ fichier: v.fichier, original: avantT[a.id], nom: avantT[a.id].nom, info: infoR, lieu: sas.lieuEmployeur(infoR), motif: a.motif, precision: a.precision, date: aujourdhui(), sorte: v.fichier === 'lieux' ? 'structure' : 'employeur', retiree: true }) }] });
          journalAjouts.push(maintenant() + ' | ' + v.fichier + ' | ' + a.id + ' | retirée (' + ecartes.LIBELLES_MOTIFS[a.motif] + ')');
        }
        fichesTouchees(v.fichier, courantT, r.texte).forEach(function (x) { journalAjouts.push(maintenant() + ' | ' + v.fichier + ' | ' + x.id + ' | ' + (x.nouvelle ? 'ajoutée' : 'modifiée')); });
        continue;
      }
      // Une fiche du cadre créée ou changée par ce chemin entre au journal, comme celles de « fiche-champs » : c'est le journal qui alimente le bloc « Dans les fiches »
      // de « Ce qui a changé récemment » et de la page Nouveautés (consigne 416 : une fiche créée ou mise à jour doit TOUJOURS y apparaître).
      if (v.type === 'fiche') {
        const avantF = lireOuNull(path.resolve(racine, v.chemin));
        const idF = v.nom.replace(/\.md$/, '');
        if (avantF === null) { journalAjouts.push(maintenant() + ' | cadre | ' + idF + ' | ajoutée | nouvelle fiche'); }
        else if (avantF.toString('utf8').replace(/\r\n/g, '\n') !== String(v.texte).replace(/\r\n/g, '\n')) { journalAjouts.push(maintenant() + ' | cadre | ' + idF + ' | modifiée | fiche mise à jour'); }
      }
      prevus[v.chemin] = Buffer.from(v.texte, 'utf8');
      if (v.type === 'fiche' && !fs.existsSync(path.resolve(racine, v.chemin))) { nouvelles.push(v); }
    }
    // Une fiche retirée d'un registre quitte aussi la liste des fiches en attente (sinon une ligne orpheline resterait).
    const retirees = {};
    valides.forEach(function (v) { if (v.type === 'territoire') { v.actions.forEach(function (a) { if (a && a.op === 'supprimer') { retirees[v.fichier + ':' + a.id] = true; } }); } });
    if (Object.keys(retirees).length || Object.keys(adresseChangee).length) {
      const cheminAtt = attente.CHEMIN.join('/'), courantAtt = courantDe(cheminAtt);
      if (courantAtt) {
        // Si la même publication met une fiche de côté ET change son adresse, la mise de côté explicite reste (on ne la défait pas dans le dos de la personne).
        const dejaMises = {}; valides.forEach(function (v) { if (v.type === 'attente') { v.actions.forEach(function (a) { if (a && a.op === 'mettre') { dejaMises[a.registre + ':' + a.id] = true; } }); } });
        const sorties = Object.assign({}, retirees), textePrevu = (prevus[cheminAtt] || courantAtt).toString('utf8');
        const presentes = {}; logiqueTerritoire.mtParserAttente(textePrevu).lignes.forEach(function (x) { presentes[x.registre + ':' + x.id] = true; });
        Object.keys(adresseChangee).forEach(function (k) { if (presentes[k] && !dejaMises[k]) { sorties[k] = true; journalAjouts.push(maintenant() + ' | ' + k.split(':')[0] + ' | ' + k.split(':')[1] + ' | réaffichée (nouvelle adresse du site)'); } });
        const rAtt = attente.appliquer(textePrevu, [], aujourdhui(), null, sorties);
        if (rAtt.ok && rAtt.texte !== textePrevu) { prevus[cheminAtt] = Buffer.from(rAtt.texte, 'utf8'); }
      }
    }
    // Une page d'offres enregistrée remplace l'ancienne adresse de recrutement des fiches concernées, dans la même publication (sinon les contrôles refusent tout).
    const cheminOffres = territoire.FICHIERS.offres.chemin;
    if (prevus[cheminOffres]) {
      const cheminEmp = territoire.FICHIERS.employeurs.chemin, courantEmp = courantDe(cheminEmp);
      if (courantEmp) {
        const rPages = territoire.retirerPagesRemplacees((lireOuNull(path.resolve(racine, cheminOffres)) || Buffer.from('')).toString('utf8'), prevus[cheminOffres].toString('utf8'), courantEmp.toString('utf8'));
        if (rPages.retirees.length) {
          prevus[cheminEmp] = Buffer.from(rPages.texte, 'utf8');
          rPages.retirees.forEach(function (id) { journalAjouts.push(maintenant() + ' | employeurs | ' + id + ' | modifiée (ancienne page de recrutement remplacée par la page d’offres)'); });
        }
      }
    }
    if (journalAjouts.length) {
      const ancien =(lireOuNull(path.resolve(racine, JOURNAL)) || Buffer.from('# Journal des modifications des registres Qui fait quoi : date, heure | registre | fiche | action. L’application NE LIT PAS ce fichier.\n')).toString('utf8');
      prevus[JOURNAL] = Buffer.from(ancien.replace(/\s*$/, '\n') + journalAjouts.join('\n') + '\n', 'utf8');
    }
    for (const v of nouvelles) {
      const cheminReadme = DOSSIER_CADRE.concat([v.rayon, 'README.md']).join('/');
      const courant = prevus[cheminReadme] ? prevus[cheminReadme].toString('utf8') : (lireOuNull(path.resolve(racine, cheminReadme)) || Buffer.from('')).toString('utf8');
      const r = ajouterLigneReadme(courant, v.nom.replace(/\.md$/, ''), titreDeFiche(v.texte, v.nom.replace(/\.md$/, '')));
      if (!r.ok) { return { ok: false, code: 'readme', erreur: v.nom + ' : ' + r.erreur }; }
      prevus[cheminReadme] = Buffer.from(r.texte, 'utf8');
    }

    // Ne jamais ecraser un travail en cours : un fichier cible deja modifie et non enregistre arrete tout.
    const cibles = Object.keys(prevus);
    // Fichiers EXISTANTS qui vont etre remplaces (une fiche mise a jour, un digest refait) : signales dans le bilan.
    const remplaces = valides.filter(function (v) { return v.type !== 'lexique' && v.type !== 'lexique-champs' && v.type !== 'lexique-nouveau' && v.type !== 'liens' && v.type !== 'territoire' && v.type !== 'attente' && v.type !== 'sas' && v.type !== 'changements' && v.type !== 'fiches-sas' && v.type !== 'ecartes' && fs.existsSync(path.resolve(racine, v.chemin)); }).map(function (v) { return v.chemin; });
    const st = git(['status', '--porcelain', '--'].concat(cibles));
    if (st.code === 0 && lignesModifiees(st).length) {
      return { ok: false, code: 'travail-en-cours', erreur: 'Un enregistrement précédent a été interrompu : le fichier ' + lignesModifiees(st)[0].slice(3).trim() + ' contient des changements qui ne sont pas rangés dans l\'historique. Par prudence, rien n\'a été écrit. Un bandeau en haut de la page vous propose de terminer cet enregistrement ou de le défaire.' };
    }

    // Sauvegarde, ecriture.
    const sauvegarde = {};
    const aSauver = cibles.concat(FICHIERS_GENERES.map(function (p) { return p.join('/'); }));
    aSauver.forEach(function (c) { sauvegarde[c] = lireOuNull(path.resolve(racine, c)); });
    const restaurer = function () {
      Object.keys(sauvegarde).forEach(function (c) {
        const p = path.resolve(racine, c);
        try { if (sauvegarde[c] === null) { fs.rmSync(p, { force: true }); } else { fs.writeFileSync(p, sauvegarde[c]); } } catch (e) { /* on continue la restauration */ }
      });
    };
    poserRepere(cibles.concat(FICHIERS_GENERES.map(function (p) { return p.join('/'); })));
    try {
      cibles.forEach(function (c) { const p = path.resolve(racine, c); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, prevus[c]); });
    } catch (e) { restaurer(); return { ok: false, code: 'ecriture', erreur: 'Ecriture impossible : ' + (e && e.message) }; }

    // Regeneration des copies derivees, puis tests.
    const seulementSas = valides.every(function (v) { return v.type === 'sas' || v.type === 'liens-sas' || v.type === 'fiches-sas' || v.type === 'ecartes' || v.type === 'mots-liste' || v.type === 'sans-numero' || v.type === 'sans-site' || v.type === 'mots-verifies' || (v.type === 'changements' && !v.actions.some(function (a) { return a && (a.op === 'valider' || a.op === 'lier'); })); });   // le sas n'est pas lu par l'application : rien a regenerer, rien a tester
    const etapes = [];
    const base = path.join(racine, 'scripts', 'genererBaseVeille.js');
    if (!seulementSas && fs.existsSync(base)) { etapes.push(lancer(process.execPath, ['scripts/genererBaseVeille.js'])); }
    const renvois = path.join(racine, 'scripts', 'genererRenvoisCadre.js');
    if (!seulementSas && fs.existsSync(renvois)) { etapes.push(lancer(process.execPath, ['scripts/genererRenvoisCadre.js'])); }
    // Les chiffres des mots du Lexique lus dans une fiche (consigne 682) : la fiche vient de changer, le mot est recopié depuis elle dans le même enregistrement.
    const chiffresMots = path.join(racine, 'scripts', 'genererChiffresLexique.js');
    if (!seulementSas && fs.existsSync(chiffresMots)) { etapes.push(lancer(process.execPath, ['scripts/genererChiffresLexique.js'])); }
    // La liste des mois de digest publiés (balayage et chiffres) : un nouveau digest entre dans l'application sans erreur 404 et sans geste de plus.
    const moisDigests = path.join(racine, 'scripts', 'genererManifesteDigests.js');
    if (!seulementSas && fs.existsSync(moisDigests)) { etapes.push(lancer(process.execPath, ['scripts/genererManifesteDigests.js'])); }
    const echecGen = etapes.find(function (r) { return r.code !== 0; });
    if (echecGen) { restaurer(); return { ok: false, code: 'generation', erreur: 'La mise a jour des copies de l\'outil a echoue : rien n\'est publie.', details: echecGen.sortie.split('\n').slice(-15).join('\n') }; }
    let avertissementsLexique = [];
    if (prevus[CHEMIN_LEXIQUE] && !seulementSas) {
      const verif = lancer(process.execPath, ['scripts/checkLexique.js']);
      if (verif.code !== 0) { restaurer(); return { ok: false, code: 'lexique-verification', erreur: 'La verification du Lexique (checkLexique) a echoue : rien n\'est publie, tout est remis comme avant.', details: verif.sortie.split('\n').slice(-25).join('\n') }; }
      // Avertissements : non bloquants mais montres (par exemple un mot jamais cite par un autre).
      avertissementsLexique = verif.sortie.split('\n').filter(function (l) { return /^\s*-?\s*(Fiche|Parcours|Collection|")/.test(l) || /avertissement/i.test(l); }).slice(0, 20);
    }
    // Une publication qui ne touche que le Lexique (mots, liste, dates de vérification) lance les tests qui parlent du Lexique, pas les 200 fichiers de l'application : l'attente passe de plusieurs minutes à quelques secondes.
    const seulementLexique = valides.every(function (v) { return ['lexique', 'lexique-champs', 'lexique-nouveau', 'mots-liste', 'mots-verifies', 'sans-numero'].indexOf(v.type) !== -1; });
    const tests = seulementSas ? { code: 0, sortie: '' } : lancer(process.execPath, ['--test'].concat(seulementLexique ? testsDuLexique() : ['tests/*.test.js']));
    if (tests.code !== 0) {
      restaurer();
      const echecs = tests.sortie.split('\n').filter(function (l) { return /^\s*(not ok|✖)/.test(l); }).slice(0, 8).map(function (l) { return l.trim(); });
      const autres = lignesModifiees(git(['status', '--porcelain'])).map(function (l) { return l.slice(3).trim(); }).filter(function (c) { return cibles.indexOf(c) === -1 && !/^docs\//.test(c); });
      return { ok: false, code: 'tests', erreur: 'Les verifications automatiques ont echoue : rien n\'est publie, tout est remis comme avant.' + (autres.length ? ' Un autre travail est en cours dans le projet (' + autres.length + ' fichier' + (autres.length > 1 ? 's' : '') + ' pas encore rangé' + (autres.length > 1 ? 's' : '') + ') : c\'est probablement la cause. Reessayez quand il est termine.' : ''), echecs: echecs, autresEnCours: autres, details: tests.sortie.split('\n').slice(-25).join('\n') };
    }

    // Enregistrement Git local, uniquement sur les chemins de cette publication.
    const chemins = cibles.concat(FICHIERS_GENERES.map(function (p) { return p.join('/'); }).filter(function (c) { return fs.existsSync(path.resolve(racine, c)); }));
    const ajout = git(['add', '--'].concat(chemins));
    if (ajout.code !== 0) { garderRepere = true; return { ok: false, code: 'git', erreur: 'Git n\'a pas pu preparer l\'enregistrement (les fichiers restent ecrits, rien n\'est enregistre).', details: ajout.sortie }; }
    const nb = valides.length;
    const message = 'Veille : mise a jour du contenu (' + nb + ' fichier' + (nb > 1 ? 's' : '') + ')\n\n' + valides.map(function (v) { return '- ' + v.chemin + (v.type === 'lexique-champs' ? ' (' + v.nom + ')' : ''); }).join('\n');
    const commit = git(['commit', '-m', message, '--'].concat(chemins));
    if (commit.code !== 0) {
      git(['reset', '-q', '--'].concat(chemins));
      garderRepere = true;
      return { ok: false, code: 'git', erreur: 'Git n\'a pas pu enregistrer (les fichiers restent ecrits, rien n\'est enregistre). Prevenez Claude.', details: commit.sortie };
    }
    const hash = git(['rev-parse', 'HEAD']).sortie.trim();
    derniere = { hash: hash, chemins: chemins, quand: maintenant() };
    return {
      ok: true, commit: hash.slice(0, 8), fichiers: valides.map(function (v) { return v.chemin; }),
      nouvelles: nouvelles.map(function (v) { return v.nom.replace(/\.md$/, ''); }),
      nouveauxMots: motsAjoutes, motsRemplaces: motsRemplaces, resumeLiens: resumeLiens, resumeTerritoire: resumeTerritoire, resumeSas: resumeSas, resumeSansNumero: resumeSansNumero, resumeSansSite: resumeSansSite, resumeAttente: resumeAttente, resumeChangements: resumeChangements, resumeFichesSas: resumeFichesSas, resumeEcartes: resumeEcartes, resumeFiches: resumeFiches, resumeChiffres: resumeChiffres,
      avertissementsLexique: avertissementsLexique, resumeLexique: resumeLexique, resumeListe: resumeListe, remplaces: remplaces,
      resteAFaire: valides.some(function (v) { return v.type === 'fiche'; }) && !valides.some(function (v) { return v.type === 'liens'; }) ? ['Dater les nouvelles adresses : ouvrez « Les adresses » dans le panneau Dépôt, cliquez chaque lien, puis « Valider » (il faut ouvrir et juger chaque page).'] : []
    };
  }

  // Reprise d'un enregistrement interrompu : 'terminer' (contrôles, puis rangement dans l'historique) ou 'annuler' (les fichiers redeviennent comme au dernier enregistrement).
  function reprendre(action) {
    const i = interrompue();
    if (!i) { return { ok: false, code: 'rien', erreur: 'Aucun enregistrement interrompu : rien à reprendre.' }; }
    if (action === 'annuler') {
      const r = git(['checkout', '-q', '--'].concat(i.chemins));
      if (r.code !== 0) { return { ok: false, code: 'git', erreur: 'Git n\'a pas pu remettre les fichiers comme avant. Prévenez Claude.', details: r.sortie }; }
      retirerRepere();
      return { ok: true, action: 'annule', chemins: i.chemins };
    }
    if (action === 'terminer') {
      const tests = lancer(process.execPath, ['--test', 'tests/*.test.js']);
      if (tests.code !== 0) {
        const echecs = tests.sortie.split('\n').filter(function (l) { return /^\s*(not ok|✖)/.test(l); }).slice(0, 8).map(function (l) { return l.trim(); });
        return { ok: false, code: 'tests', erreur: 'Les vérifications automatiques ont échoué : rien n\'est rangé. Vous pouvez défaire cet enregistrement, ou prévenir Claude.', echecs: echecs };
      }
      const ajout = git(['add', '--'].concat(i.chemins));
      if (ajout.code !== 0) { return { ok: false, code: 'git', erreur: 'Git n\'a pas pu préparer le rangement. Prévenez Claude.', details: ajout.sortie }; }
      const commit = git(['commit', '-m', 'Veille : enregistrement interrompu repris et rangé\n\n' + i.chemins.map(function (c) { return '- ' + c; }).join('\n'), '--'].concat(i.chemins));
      if (commit.code !== 0) { git(['reset', '-q', '--'].concat(i.chemins)); return { ok: false, code: 'git', erreur: 'Git n\'a pas pu ranger. Prévenez Claude.', details: commit.sortie }; }
      retirerRepere();
      const hash = git(['rev-parse', 'HEAD']).sortie.trim();
      derniere = { hash: hash, chemins: i.chemins, quand: maintenant() };
      return { ok: true, action: 'termine', commit: hash.slice(0, 8), chemins: i.chemins };
    }
    return { ok: false, code: 'action', erreur: 'Action inconnue.' };
  }

  // Annule la derniere publication de la seance, par un nouvel enregistrement qui la defait (jamais de reecriture de l'historique).
  function annuler() {
    if (!derniere) { return { ok: false, code: 'rien', erreur: 'Aucune publication a annuler dans cette seance.' }; }
    const tete = git(['rev-parse', 'HEAD']).sortie.trim();
    if (tete !== derniere.hash) { return { ok: false, code: 'plus-recente', erreur: 'Un autre enregistrement a ete fait depuis : annulation refusee pour ne rien casser. Demandez a Claude.' }; }
    const st = git(['status', '--porcelain', '--'].concat(derniere.chemins));
    if (st.code === 0 && lignesModifiees(st).length) { return { ok: false, code: 'travail-en-cours', erreur: 'Ces fichiers ont des modifications non enregistrees : annulation refusee.' }; }
    const r = git(['revert', '--no-edit', derniere.hash]);
    if (r.code !== 0) { git(['revert', '--abort']); return { ok: false, code: 'git', erreur: 'Git n\'a pas pu annuler. Prevenez Claude.', details: r.sortie }; }
    derniere = null;
    return { ok: true, commit: git(['rev-parse', 'HEAD']).sortie.trim().slice(0, 8) };
  }

  // Les adresses du registre avec leur etat et le nombre de fiches qui s'en servent (pour l'ecran des liens).
  function listerLiens() {
    const t = lireOuNull(path.resolve(racine, liens.CHEMIN_LIENS));
    if (!t) { return { ok: false, erreur: 'Registre des adresses introuvable (' + liens.CHEMIN_LIENS + ').' }; }
    const m = dernieresModifications('liens');
    return { ok: true, liens: liens.lister(t.toString('utf8'), liens.usagesDesLiens(racine)).map(function (l) { if (m[l.nom]) { l.modifieLe = m[l.nom]; } return l; }), aujourdhui: aujourdhui() };
  }

  // Le texte des deux registres publics (structures, employeurs), pour controler ce qu'on propose d'y ajouter.
  function registresDuDepot() {
    const lire = function (chemin) { return (lireOuNull(path.resolve(racine, chemin)) || Buffer.from('')).toString('utf8'); };
    return { lieux: lire(territoire.FICHIERS.lieux.chemin), employeurs: lire(territoire.FICHIERS.employeurs.chemin), offres: lire(territoire.FICHIERS.offres.chemin) };
  }

  // Le contexte des controles du module « Qui fait quoi », avec l'historique des employeurs ecartes (jamais lu par l'application).
  function contexteAvecEcartes() {
    const t = lireOuNull(path.resolve(racine, ecartes.CHEMIN));
    return Object.assign(territoire.contexteDepuis(racine, aujourdhui()), { ecartes: ecartes.parser(t ? t.toString('utf8') : '') });
  }

  // Analyse un lot colle (aucune ecriture) : ligne par ligne, prete / deja connue / a corriger.
  function analyserLot(fichier, texte) {
    const f = String(fichier || '');
    if (!sas.CHEMINS[f]) { return { ok: false, erreur: 'Registre inconnu.' }; }
    if (typeof texte !== 'string' || !texte.trim()) { return { ok: false, erreur: 'Aucun texte colle.' }; }
    if (texte.length > 200000) { return { ok: false, erreur: 'Texte trop long.' }; }
    const t = lireOuNull(path.resolve(racine, sas.CHEMINS[f]));
    return sas.analyserLot(f, texte, registresDuDepot(), t ? t.toString('utf8') : '', contexteAvecEcartes(), aujourdhui());
  }

  // ---------- Le pont depuis la prospection : lignes deposees par l'outil de prospection (lecture seule), sans celles que la veille connait deja ----------
  const pont = opt.pont || creerPont(racine);
  function inconnuesDuPont(f) {
    const r = pont.lire(f);
    if (!r.ok) { return r; }
    const t = lireOuNull(path.resolve(racine, sas.CHEMINS[f])), texteSas = t ? t.toString('utf8') : '';
    const regs = registresDuDepot(), ctx = contexteAvecEcartes();
    const connues = {}; let nbConnues = 0;
    for (let i = 0; i < r.lignes.length; i += sas.MAX_LIGNES) {
      const paquet = r.lignes.slice(i, i + sas.MAX_LIGNES);
      const a = sas.analyserLot(f, paquet.join('\n'), regs, texteSas, ctx, aujourdhui());
      if (!a.ok) { continue; }
      a.lignes.forEach(function (l) { if (l.statut === 'connue' || l.statut === 'rien' || l.statut === 'ecartee') { connues[i + l.numero - 1] = true; nbConnues++; } });
    }
    return { ok: true, deposeLe: r.deposeLe, total: r.lignes.length, connues: nbConnues, inconnues: r.lignes.filter(function (l, k) { return !connues[k]; }) };
  }
  // Rend au plus 100 lignes que la veille ne connait pas encore (le plafond d'un import) et dit combien restent.
  function lirePont(fichier) {
    const f = String(fichier || '');
    if (!sas.CHEMINS[f] || f === 'complements') { return { ok: false, erreur: 'Destination inconnue.' }; }
    const r = inconnuesDuPont(f);
    if (!r.ok) { return r; }
    return { ok: true, deposeLe: r.deposeLe, total: r.total, connues: r.connues, lignes: r.inconnues.slice(0, sas.MAX_LIGNES), restantes: Math.max(0, r.inconnues.length - sas.MAX_LIGNES) };
  }
  // Combien de lignes nouvelles attendent dans chaque fichier du pont (le bouton n'apparait que s'il y en a).
  function etatPont() {
    const o = {};
    Object.keys(pontFichiers).forEach(function (f) { const r = inconnuesDuPont(f); o[f] = r.ok ? r.inconnues.length : 0; });
    return { ok: true, nouvelles: o };
  }

  // Le contenu du sas (fiches proposees en attente de verification).
  // Paires de fiches jugées distinctes (outils/sas/pas-doublons.txt : « idA | idB | raison ») : le sas ne les signale plus comme doublons.
  function lirePasDoublons() {
    const o = {}, t = lireOuNull(path.resolve(racine, 'outils/sas/pas-doublons.txt'));
    if (t) { t.toString('utf8').split('\n').forEach(function (l) { l = l.replace(String.fromCharCode(13), ''); if (!l.trim() || l.trim()[0] === '#') { return; } const c = l.split('|').map(function (x) { return x.trim(); }); if (c[0] && c[1]) { o[c[0] < c[1] ? c[0] + '|' + c[1] : c[1] + '|' + c[0]] = true; } }); }
    return o;
  }
  function listerSas(fichier, avecDoublons) {
    const f = String(fichier || '');
    if (!sas.CHEMINS[f]) { return { ok: false, erreur: 'Sas inconnu.' }; }
    const t = lireOuNull(path.resolve(racine, sas.CHEMINS[f]));
    const regs = registresDuDepot(), r = sas.lister(f, t ? t.toString('utf8') : '', regs, (f === 'complements' || !avecDoublons) ? null : Object.assign({}, contexteAvecEcartes(), { aujourdhui: aujourdhui(), pasDoublons: lirePasDoublons() }));   // les doublons coûtent quelques secondes : demandés seulement par la fenêtre du sas, pas par les compteurs
    if (r.ok && f === 'complements') {
      // Toutes les fiches publiées sans numéro rejoignent le sas (sauf celles déjà proposées ou confirmées « sans numéro » depuis moins de six mois).
      const tn = lireOuNull(path.resolve(racine, sansNumero.CHEMIN.join('/')));
      sansNumero.cartesSansNumero(regs, tn ? tn.toString('utf8') : '', aujourdhui(), r.lignes.map(function (x) { return x.valeurs.cible; })).forEach(function (c) { r.lignes.push(c); });
    }
    if (r.ok) { r.aujourdhui = aujourdhui(); annoterEtablissements(r.lignes); if (f === 'employeurs') { annoterPresenceEnseignes(r.lignes); } const tp = lireOuNull(path.resolve(racine, prevalidees.CHEMIN.join('/'))); prevalidees.annoter(f, r.lignes, tp ? tp.toString('utf8') : ''); if (f === 'employeurs' || f === 'lieux') { const tr = lireOuNull(path.resolve(racine, regardees.CHEMIN.join('/'))); regardees.annoter(r.lignes, tr ? tr.toString('utf8') : ''); const tss = lireOuNull(path.resolve(racine, sansSite.CHEMIN.join('/'))); sansSite.annoter(f, r.lignes, tss ? tss.toString('utf8') : '', aujourdhui()); } }
    return r;
  }

  // ---------- Le Lexique : la liste des mots lue dans le depot, et les controles d'un mot (lecture seule) ----------
  function lireTexteDepot(chemin) { const b = lireOuNull(path.resolve(racine, chemin)); return b ? b.toString('utf8') : null; }
  function listerMots() {
    const t = lireTexteDepot(CHEMIN_LEXIQUE);
    if (t === null) { return { ok: false, erreur: 'data/lexique.js introuvable.' }; }
    const mots = lexique.lireMots(t);
    if (!mots) { return { ok: false, erreur: 'data/lexique.js : liste LEXIQUE_FICHES introuvable.' }; }
    const verifs = motsVerifies.dates(lireTexteDepot(motsVerifies.CHEMIN.join('/')) || '');
    const cols = lexique.lireCollections(t), citations = motsLexique.citationsDuCadre(lireTexteDepot('data/lexique-renvois-cadre.js') || ''), modifs = dernieresModifications('lexique');
    const entrants = {}, parColl = {};
    mots.forEach(function (m) { m.relations.forEach(function (r) { entrants[r[0]] = (entrants[r[0]] || 0) + 1; }); });
    cols.forEach(function (c) { c.fiches.forEach(function (id) { (parColl[id] = parColl[id] || []).push(c.titre); }); });
    const module_ = lireTexteDepot('modules/lexique/index.js') || '', R = motsLexique.REGLES, seuilDetails = motsLexique.lireSeuilDetails(module_);
    // Lexique et fiches liés (consigne 660) : pour chaque mot à bloc de chiffres, les fiches du cadre qui le citent, plus récentes que lui ou sans l'un de ses chiffres (lecture seule).
    const liens = motsFiches.controler(mots, motsFiches.lireRenvois(lireTexteDepot('data/lexique-renvois-cadre.js') || ''), function (rayon, id) {
      if (!/^[a-z0-9-]+$/.test(String(rayon)) || !/^[a-z0-9-]+$/.test(String(id))) { return null; }
      return motsFiches.lireFicheMarkdown(lireTexteDepot('modules/comprendre-le-cadre/contenu/' + rayon + '/' + id + '.md'));
    }, idsRecoupes());   // les mots relus sur leur source officielle (registre existant) ne sont plus signalés tant qu'aucune fiche liée n'est plus récente qu'eux (consigne 667)
    // Une seule source pour les chiffres (consigne 682) : les mots dont le bloc est recopié depuis une fiche (registre), avec le titre et la date de cette fiche (lecture seule dans l'écran).
    const depuisFiche = motsDepuisFiches(motsFiches.lireRenvois(lireTexteDepot('data/lexique-renvois-cadre.js') || ''));
    mots.forEach(function (m) { if (depuisFiche[m.id]) { depuisFiche[m.id].corpsEnRetard = chiffresFiches.nombresEnRetard(m.corps, m.details).map(function (n) { return n.replace('.', ','); }); } });   // les chiffres que la phrase du mot cite encore alors que sa fiche ne les porte plus
    const parSecond = {};   // le second niveau (« En savoir plus ») de chaque mot : lecture seule, avec ses chiffres et l'etat de son suivi (consigne 95 etendue)
    lexique.lireSecondNiveau(t).forEach(function (e) {
      const x = { id: e.id, titre: e.titre, chiffres: reperesChiffres.categoriesDe(e.corps).length > 0, suiviEtat: motsLexique.etatSuivi(e.suivi, aujourdhui(), seuilDetails), verifieLe: (e.suivi && e.suivi.verifieLe) || '' };
      e.fiches.forEach(function (id) { (parSecond[id] = parSecond[id] || []).push(x); });
    });
    return {
      ok: true, aujourdhui: aujourdhui(),
      seuilMois: seuilDetails, migrations: propositionsMigration(), recoupees: idsRecoupes(), categories: reperesChiffres.CATEGORIES, mots: mots.map(function (m) { return Object.assign({}, m, { chiffresDepuisFiche: depuisFiche[m.id] || null, detailsEtat: motsLexique.etatDetails(m.details, aujourdhui(), seuilDetails), secondNiveau: parSecond[m.id] || [], collections: parColl[m.id] || [], entrants: entrants[m.id] || 0, citeParCadre: citations[m.id] || 0, reperes: reperesChiffres.categoriesDe(m.corps), modifieLe: modifs[m.id] || '', verifieLe: verifs[m.id] || '', verifEtat: motsVerifies.etat(verifs[m.id], aujourdhui(), motsVerifies.SEUIL_MOIS), fichesRelues: !!(liens.parMot[m.id] && liens.parMot[m.id].relu), fichesARevoir: liens.parMot[m.id] && motsFiches.niveauMot(liens.parMot[m.id]) ? { phrase: motsFiches.phrase(liens.parMot[m.id]), plusRecentes: liens.parMot[m.id].plusRecentes.length, chiffresAbsents: liens.parMot[m.id].chiffresAbsents.length, niveau: motsFiches.niveauMot(liens.parMot[m.id]) } : null, fichesLiees: liens.parMot[m.id] ? liens.parMot[m.id].liees.length : 0 }); }),
      univers: motsLexique.libellesDepuis(module_, '_LEXIQUE_LIBELLES_UNIVERS', R.UNIVERS_CONNUS), registres: motsLexique.libellesDepuis(module_, '_LEXIQUE_LIBELLES_REGISTRES', R.REGISTRES_CONNUS), aideRegistres: motsLexique.AIDE_REGISTRES,
      regles: { maxVariantes: R.MAX_VARIANTES, maxVoirAussi: R.MAX_VOIR_AUSSI, maxNePasConfondre: R.MAX_A_NE_PAS_CONFONDRE, gabarits: R.GABARITS_CONNUS, maxLignesDetails: R.MAX_LIGNES_DETAILS },
      evolution: motsLexique.lireEvolution(lireTexteDepot(motsLexique.CHEMIN_EVOLUTION) || '').slice(0, 3000)
    };
  }
  // Les controles d'un mot (bloquants et avertissements), demandes par l'ecran pendant la saisie : l'ecran n'en recopie aucun.
  // « Ma liste » : les idees de mots, avec leur etat (lecture seule).
  function listerListe() {
    const lx = lireTexteDepot(CHEMIN_LEXIQUE), tous = lx === null ? null : lexique.lireMots(lx);
    if (!tous) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const lignes = ideesLexique.parser(lireTexteDepot(ideesLexique.CHEMIN_LISTE) || '').map(ideesLexique.versObjet);
    const nb = {}; ideesLexique.ETATS.forEach(function (e) { nb[e] = 0; }); lignes.forEach(function (l) { nb[l.etat] = (nb[l.etat] || 0) + 1; });
    const module_ = lireTexteDepot('modules/lexique/index.js') || '';
    return { ok: true, lignes: lignes, nb: nb, motifs: ideesLexique.MOTIFS, aujourdhui: aujourdhui(),
      familles: motsLexique.libellesDepuis(module_, '_LEXIQUE_LIBELLES_UNIVERS', reglesLexique.UNIVERS_CONNUS), registres: motsLexique.libellesDepuis(module_, '_LEXIQUE_LIBELLES_REGISTRES', reglesLexique.REGISTRES_CONNUS), motifs: ideesLexique.MOTIFS };
  }
  // Porte A : les mots qui reviennent dans l'application sans fiche du Lexique (lecture seule, rien n'est ecrit).
  function idees() {
    const lx = lireTexteDepot(CHEMIN_LEXIQUE), tous = lx === null ? null : lexique.lireMots(lx);
    if (!tous) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const vus = ideesLexique.parser(lireTexteDepot(ideesLexique.CHEMIN_LISTE) || '').map(function (l) { return l.mot; });
    const r = ideesLexique.repererIdees(racine, tous, vus, {});
    return { ok: true, idees: r.idees, total: r.total, lus: r.lus };
  }
  // Fiches dont les chiffres ont ete recoupes (outils/lexique_chiffres_recoupees.txt) : l'outil propose de les cocher d'un coup pour dater leurs chiffres.
  // Les mots dont les chiffres sont lus dans une fiche (outils/lexique_chiffres_depuis_fiches.txt) : { idMot: { fiche, rayon, titre, verifieLe } }.
  function motsDepuisFiches(renvois) {
    const sortie = {};
    chiffresFiches.lireLiens(lireTexteDepot('outils/lexique_chiffres_depuis_fiches.txt') || '').forEach(function (l) {
      if (!l.mot || !l.fiche) { return; }
      const r = ((renvois || {})[l.mot] || []).filter(function (x) { return x.ficheId === l.fiche; })[0] || {};
      let verifieLe = '';
      if (r.rayon && /^[a-z0-9-]+$/.test(String(r.rayon))) { const lue = chiffresFiches.lireChiffresFiche(lireTexteDepot('modules/comprendre-le-cadre/contenu/' + r.rayon + '/' + l.fiche + '.md') || ''); verifieLe = lue ? lue.verifieLe : ''; }   // la date que prend le mot : la plus récente entre la fiche et la relecture de ses chiffres
      sortie[l.mot] = { fiche: l.fiche, rayon: r.rayon || '', titre: r.titre || l.fiche, verifieLe: verifieLe };
    });
    return sortie;
  }
  function idsRecoupes() {
    const brut = lireTexteDepot('outils/lexique_chiffres_recoupees.txt');
    return brut ? brut.split(String.fromCharCode(10)).map(function (l) { return l.replace(/#.*$/, '').trim(); }).filter(Boolean) : [];
  }
  // Les propositions de migration des chiffres (case M7) : outils/sas/migration_chiffres.sas.txt, une ligne JSON par fiche. Seules celles dont la fiche est ENCORE sur la liste de transition sont proposees.
  function propositionsMigration() {
    const brut = lireTexteDepot('outils/sas/migration_chiffres.sas.txt'), sortie = {};
    if (!brut) { return sortie; }
    const encore = transitionIds();
    brut.split(/\r?\n/).forEach(function (l) {
      if (!l.trim() || l.trim().charAt(0) === '#') { return; }
      try { const p = JSON.parse(l); if (p && p.id && encore.indexOf(p.id) !== -1 && typeof p.fond === 'string' && p.source && Array.isArray(p.lignes)) { sortie[p.id] = p; } } catch (e) { /* ligne illisible : ignoree */ }
    });
    return sortie;
  }
  // Verification des chiffres du Lexique par lots (case M6) : le prompt pour un assistant en ligne, puis la lecture de sa reponse. Rien n'est ecrit : ce sont des propositions.
  const MAX_FICHES_PAR_LOT = 8;
  function fichesAvecBloc() {
    const lx = lireTexteDepot(CHEMIN_LEXIQUE), tous = lx === null ? null : lexique.lireMots(lx);
    if (!tous) { return null; }
    const seuil = motsLexique.lireSeuilDetails(lireTexteDepot('modules/lexique/index.js') || '');
    return tous.filter(function (m) { return m.details && !m.details.illisible && Array.isArray(m.details.lignes) && m.details.lignes.length; })
      .map(function (m) { return { id: m.id, titre: m.titre, details: m.details, etat: motsLexique.etatDetails(m.details, aujourdhui(), seuil) }; });
  }
  function promptVerificationChiffres(d) {
    const fiches = fichesAvecBloc();
    if (!fiches) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const demandes = d && Array.isArray(d.ids) && d.ids.length ? d.ids : null;
    const ordre = { perime: 0, jamais: 1, bientot: 2, ajour: 3 };
    let choix = fiches.filter(function (f) { return demandes ? demandes.indexOf(f.id) !== -1 : (f.etat === 'perime' || f.etat === 'jamais' || f.etat === 'bientot'); })
      .sort(function (a, b) { return (ordre[a.etat] - ordre[b.etat]) || (a.details.verifieLe < b.details.verifieLe ? -1 : 1); });
    if (!choix.length) { return { ok: false, erreur: 'Aucune fiche à revérifier : tous les blocs sont à jour (ou n\'ont que des faits qui ne changent pas).' }; }
    const reste = Math.max(0, choix.length - MAX_FICHES_PAR_LOT);
    choix = choix.slice(0, MAX_FICHES_PAR_LOT);
    return { ok: true, prompt: motsLexique.promptVerificationChiffres(choix, aujourdhui()), fiches: choix.map(function (f) { return { id: f.id, titre: f.titre, etat: f.etat, nbLignes: f.details.lignes.length }; }), reste: reste, plafond: MAX_FICHES_PAR_LOT };
  }
  function lireVerificationChiffres(d) {
    const fiches = fichesAvecBloc();
    if (!fiches) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const texte = String((d && d.texte) || '');
    if (!texte.trim()) { return { ok: false, erreur: 'Rien à lire : collez d\'abord la réponse de l\'assistant.' }; }
    const r = motsLexique.lireVerificationChiffres(texte, fiches);
    if (!r.fiches.length) { return { ok: false, erreur: 'Aucune ligne reconnue dans cette réponse. Elle doit reprendre le format demandé : identifiant de la fiche | libellé | statut | valeur lue | adresse | ce qui a été lu.', inconnues: r.inconnues.slice(0, 10) }; }
    return { ok: true, fiches: r.fiches, inconnues: r.inconnues.slice(0, 20) };
  }
  // Porte B : les recherches sans resultat collees depuis Umami (rien n'est ecrit ici : l'ecran montre les idees, Denis agit).
  function recherchesSansResultat(d) {
    const lx = lireTexteDepot(CHEMIN_LEXIQUE), tous = lx === null ? null : lexique.lireMots(lx);
    if (!tous) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const texte = String((d && d.texte) || '');
    if (!texte.trim()) { return { ok: false, erreur: 'Rien à lire : collez d\'abord ce que vous avez copié dans Umami.' }; }
    const vus = ideesLexique.parser(lireTexteDepot(ideesLexique.CHEMIN_LISTE) || '').map(function (l) { return l.mot; });
    return ideesLexique.lireRecherches(texte, tous, vus, {});
  }
  // Porte D : ce mot existe-t-il deja, ou est-il proche d'un mot existant, ou deja dans la liste ?
  function chercherMot(d) {
    const lx = lireTexteDepot(CHEMIN_LEXIQUE), tous = lx === null ? null : lexique.lireMots(lx);
    if (!tous) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    const mot = String((d && d.mot) || '').trim();
    const r = ideesLexique.chercherDansLexique(mot, tous);
    const deja = ideesLexique.parser(lireTexteDepot(ideesLexique.CHEMIN_LISTE) || '').filter(function (l) { return motsLexique.norm(l.mot) === motsLexique.norm(mot); })[0];
    return { ok: true, exact: r.exact, proche: r.proche, dansLaListe: deja ? { k: deja.k, etat: deja.etat } : null };
  }
  // Ce que l'outil propose pour un mot neuf (jamais impose) : son identifiant et son titre de tri.
  function proposerMot(d) {
    const mot = String((d && d.mot) || '').trim();
    if (!mot) { return { ok: false, erreur: 'Le mot est vide.' }; }
    return { ok: true, id: motsLexique.idPropose(mot), titreDeTri: motsLexique.titreDeTriPropose(mot) };
  }
  function verifierMotLexique(d) {
    const t = lireTexteDepot(CHEMIN_LEXIQUE), tous = t === null ? null : lexique.lireMots(t);
    if (!tous) { return { ok: false, erreur: 'data/lexique.js illisible.' }; }
    if (!d || typeof d.mot !== 'object' || !d.mot) { return { ok: false, erreur: 'Mot mal forme.' }; }
    const original = d.nouveau ? null : (tous.filter(function (x) { return x.id === String(d.mot.id || ''); })[0] || null);
    if (!d.nouveau && !original) { return { ok: false, erreur: 'Ce mot n\'existe pas dans le Lexique.' }; }
    const mot = Object.assign({}, original || {}, d.mot);
    const v = motsLexique.verifierMot(mot, tous.filter(function (x) { return x.id !== mot.id; }), { nouveau: !!d.nouveau, original: original, phrase: String(d.phrase || ''), transition: transitionIds() });
    return { ok: true, erreurs: v.erreurs, avertissements: v.avertissements, modifies: v.modifies, corpsVerifie: String(mot.corps || ''), reperes: reperesChiffres.reperes(String(mot.corps || '')) };
  }

  // Les fiches du cadre (une ligne par fiche, sans leur texte) pour la liste de l'ecran « Modifier une fiche » ; lecture seule.
  // Les deux fiches « methode » (forme a part) ne sont pas proposees : elles ne se modifient pas depuis l'outil.
  function listerFiches() {
    const dernieres = dernieresModifications('cadre'), fiches = [], rayons = {};
    rayonsExistants(racine).sort().forEach(function (rayon) {
      if (rayon === 'methode') { return; }
      const dossier = path.resolve(racine, ...DOSSIER_CADRE, rayon);
      fs.readdirSync(dossier).filter(function (n) { return RE_FICHE.test(n) && !/\.collecte\.md$/.test(n) && n !== 'readme.md'; }).sort().forEach(function (n) {
        const brut = lireOuNull(path.join(dossier, n)), id = n.replace(/\.md$/, '');
        const fi = brut ? ficheChamps.lire(brut.toString('utf8')) : { ok: false };
        if (!fi.ok) { fiches.push({ rayon: rayon, id: id, titre: id, verifieLe: '', statut: '', illisible: true, modifieLe: dernieres[id] || '' }); }
        else {
          const c = ficheChamps.champs(fi);
          fiches.push({ rayon: rayon, id: id, titre: typeof c.titre === 'string' ? c.titre : id, verifieLe: typeof c.verifie_le === 'string' ? c.verifie_le : '', statut: typeof c.statut === 'string' ? c.statut : 'actif', modifieLe: dernieres[id] || '',
            // Consigne 95 : la fiche cite-t-elle des chiffres (alors elle a besoin d'une phrase generale) et en a-t-elle une ?
            aChiffres: ficheChamps.aChiffres(ficheChamps.corpsDe(fi)), phraseGenerale: typeof c.phrase_generale === 'string' && c.phrase_generale.trim() !== '' });
        }
        rayons[rayon] = (rayons[rayon] || 0) + 1;
      });
    });
    return { ok: true, fiches: fiches, rayons: rayons, aujourdhui: aujourdhui() };
  }

  // Le journal des modifications (date, heure, registre, fiche, action, phrase), du plus recent au plus ancien ; lecture seule. Pour les fiches du cadre, le rayon est ajoute.
  function listerHistorique() {
    const brut = lireOuNull(path.resolve(racine, JOURNAL));
    if (!brut) { return { ok: true, entrees: [], rayons: [], aujourdhui: aujourdhui() }; }
    const rayonDe = {};
    rayonsExistants(racine).forEach(function (rayon) {
      try { fs.readdirSync(path.resolve(racine, ...DOSSIER_CADRE, rayon)).forEach(function (n) { if (/\.md$/.test(n)) { rayonDe[n.replace(/\.md$/, '')] = rayon; } }); } catch (e) { /* rayon illisible : sans rayon */ }
    });
    const entrees = [];
    brut.toString('utf8').split('\n').forEach(function (ligne, i) {
      const c = ligne.split('|').map(function (x) { return x.trim(); });
      if (c.length < 4 || !/^\d{4}-\d\d-\d\d( \d\d:\d\d)?$/.test(c[0])) { return; }
      entrees.push({ n: i, quand: c[0], registre: c[1], fiche: c[2], action: c[3], phrase: c.slice(4).join(' | '), rayon: c[1] === 'cadre' ? (rayonDe[c[2]] || '') : '' });
    });
    entrees.sort(function (a, b) { return a.quand < b.quand ? 1 : (a.quand > b.quand ? -1 : b.n - a.n); });
    return { ok: true, entrees: entrees.slice(0, 3000).map(function (e) { delete e.n; return e; }), total: entrees.length, aujourdhui: aujourdhui() };
  }

  // Les « appuis » des textes écrits à la main (consigne 143, option 3 de A13) : fichier à part outils/appuis/<AAAA-MM | portrait-AAAA | ue-AAAA>.appuis.txt, jamais lu par l'application.
  function cheminAppuis(nom) { return /^(\d{4}-(0[1-9]|1[0-2])|(portrait|ue)-\d{4})\.md$/.test(nom) ? path.resolve(racine, 'outils', 'appuis', nom.replace(/\.md$/, '') + '.appuis.txt') : null; }
  // Lecture seule : compare les appuis déclarés aux chiffres actuels. Un fichier sans appuis déclarés rend { existe: false }.
  function controlerAppuis(fichier) {
    const nom = String(fichier || ''), cib = cibleChiffres(nom), chemin = cheminAppuis(nom);
    if (!cib || (cib.forme !== 'digest' && cib.forme !== 'annuel') || !chemin) { return { ok: false, erreur: 'Les appuis ne sont déclarés que pour les fichiers trimestriels, le portrait et l\'Europe.' }; }
    const brutDigest = lireOuNull(path.resolve(racine, ...cib.chemin)), brutAppuis = lireOuNull(chemin);
    if (!brutDigest) { return { ok: false, erreur: 'Fichier introuvable.' }; }
    if (!brutAppuis) { return { ok: true, fichier: nom, existe: false, textes: [], problemes: [], nbAppuis: 0 }; }
    const r = appuis.controlerAppuis(brutDigest.toString('utf8'), brutAppuis.toString('utf8'), cib.forme);
    if (!r.ok) { return { ok: false, erreur: r.erreur }; }
    const relus = {};
    appuis.lireAppuis(brutAppuis.toString('utf8')).textes.forEach(function (t) { const l = t.lignes.filter(function (x) { return x.type === 'relu_le'; })[0]; relus[t.cle] = l ? l.champs[0] : ''; });
    return { ok: true, fichier: nom, existe: true, textes: r.textes.map(function (t) { return { cle: t.cle, alertes: t.alertes, nbAppuis: t.nbAppuis, reluLe: relus[t.cle] || '' }; }), problemes: r.problemes, nbAppuis: r.nbAppuis };
  }
  // « J'ai relu, le texte reste juste » : met à jour la déclaration du seul texte choisi (jamais le texte de l'application).
  function relireAppuis(fichier, cleTexte) {
    const nom = String(fichier || ''), cib = cibleChiffres(nom), chemin = cheminAppuis(nom);
    if (!cib || (cib.forme !== 'digest' && cib.forme !== 'annuel') || !chemin) { return { ok: false, erreur: 'Les appuis ne sont déclarés que pour les fichiers trimestriels, le portrait et l\'Europe.' }; }
    const brutDigest = lireOuNull(path.resolve(racine, ...cib.chemin)), brutAppuis = lireOuNull(chemin);
    if (!brutDigest || !brutAppuis) { return { ok: false, erreur: 'Fichier introuvable.' }; }
    const r = appuis.alignerAppuis(brutDigest.toString('utf8'), brutAppuis.toString('utf8'), String(cleTexte || ''), aujourdhui(), cib.forme);
    if (!r.ok) { return r; }
    try { fs.writeFileSync(chemin + '.tmp', r.texte, 'utf8'); fs.renameSync(chemin + '.tmp', chemin); } catch (e) { return { ok: false, erreur: 'Écriture impossible : ' + (e && e.message) }; }
    return Object.assign({ ok: true, modifies: r.modifies }, { controle: controlerAppuis(nom) });
  }

  // Les fichiers de « Comprendre les chiffres » que l'outil sait modifier (digests, fiches de territoire, portrait, Europe, fiches methode) ; lecture seule.
  function listerChiffres() {
    const dernieres = dernieresModifications('chiffres'), fichiers = [];
    const dossierChiffres = path.resolve(racine, ...DOSSIER_CHIFFRES), dossierMethodeCadre = path.resolve(racine, ...DOSSIER_CADRE, 'methode');
    let noms = [];
    try { noms = fs.readdirSync(dossierChiffres).sort(); } catch (e) { return { ok: false, erreur: 'Dossier des chiffres introuvable.' }; }
    try { fs.readdirSync(path.join(dossierChiffres, 'methode')).sort().forEach(function (n) { if (/\.md$/.test(n)) { noms.push('methode/' + n); } }); } catch (e) { /* pas de dossier */ }
    try { fs.readdirSync(dossierMethodeCadre).sort().forEach(function (n) { if (/\.md$/.test(n) && !/^README/i.test(n)) { noms.push('cadre-methode/' + n); } }); } catch (e) { /* pas de dossier */ }
    noms.forEach(function (nom) {
      const cib = cibleChiffres(nom);
      if (!cib) { return; }
      const brut = lireOuNull(path.resolve(racine, ...cib.chemin));
      if (!brut) { return; }
      const texte = brut.toString('utf8');
      const lu = cib.forme === 'digest' ? chiffres.lireDigest(texte) : (cib.forme === 'territoire' ? chiffres.lireTerritoire(texte) : (cib.forme === 'annuel' ? chiffres.lireAnnuel(texte) : chiffres.lireMethode(texte)));
      if (!lu.ok) { fichiers.push({ fichier: nom, forme: cib.forme, illisible: true, modifieLe: '' }); return; }
      const modif = Object.keys(dernieres).filter(function (k) { return k.indexOf(nom + ' : ') === 0 || k === nom; }).map(function (k) { return dernieres[k]; }).sort().pop() || '';
      const entete = lu.entete || '';
      const periode = /^(?:periode|annee):\s*"?([^"\n]+?)"?\s*$/m.exec(entete);
      fichiers.push({
        fichier: nom, forme: cib.forme, periode: periode ? periode[1] : '', titre: cib.forme === 'methode' ? lu.champs.titre : '', verifieLe: entete ? chiffres.verifieDe(entete) : '', modifieLe: modif,
        nb: cib.forme === 'digest' ? lu.entrees.filter(function (e) { return e.entree; }).length : (cib.forme === 'territoire' ? lu.blocs.length : (cib.forme === 'annuel' ? lu.puces.length : 1)),
        aCompleter: (texte.match(/\[[^\]]*(?:à vérifier|a verifier)[^\]]*\]/gi) || []).length
      });
    });
    return { ok: true, fichiers: fichiers, aujourdhui: aujourdhui() };
  }
  // Un fichier de chiffres lu champ par champ.
  function lireChiffres(fichier) {
    const nom = String(fichier || ''), cib = cibleChiffres(nom);
    if (!cib) { return { ok: false, erreur: 'Fichier de chiffres non pris en charge.' }; }
    const brut = lireOuNull(path.resolve(racine, ...cib.chemin));
    if (!brut) { return { ok: false, erreur: 'Fichier introuvable.' }; }
    const texte = brut.toString('utf8'), forme = cib.forme;
    const lu = forme === 'digest' ? chiffres.lireDigest(texte) : (forme === 'territoire' ? chiffres.lireTerritoire(texte) : (forme === 'annuel' ? chiffres.lireAnnuel(texte) : chiffres.lireMethode(texte)));
    if (!lu.ok) { return { ok: false, erreur: 'Fichier illisible : ' + lu.erreur }; }
    const base = { ok: true, fichier: nom, forme: forme, aujourdhui: aujourdhui() };
    if (forme === 'methode') {
      base.champs = { titre: lu.champs.titre, pour_qui: lu.champs.pour_qui, tags: lu.champs.tags }; base.verrouilles = { id: lu.champs.id, type: lu.champs.type }; base.corps = lu.corps; base.verifieLe = '';
      return base;
    }
    base.verifieLe = chiffres.verifieDe(lu.entete);
    base.sources = lu.sources.map(function (s) { return { id: s.id, titre: s.titre, url: s.url, date: s.date }; });
    if (forme === 'territoire') { base.periodes = chiffres.periodesDeLEntete(lu.entete).map(function (p) { return { id: p.id, valeur: p.valeur }; }); }
    if (forme === 'digest') {
      base.entrees = lu.entrees.map(function (e) {
        const x = e.entree;
        return x ? { ref: e.ref, section: e.section, label: e.label, modifiable: true, valeur: x.valeur, periode: x.periode, precedent: x.precedent, anPrecedent: x.anPrecedent, sourceNom: x.sourceNom, sourceUrl: x.sourceUrl, serie: x.serie, annuelle: x.annuelle, histoH: x.histoH, histoB: x.histoB, repere: x.repere,
          aPrecedent: /;\s*précédent\s*:/.test(x.apres), aAn: /;\s*il y a un an\s*:/.test(x.apres), aPeriode: /^\s*\(/.test(x.apres), aSerie: x.ordre.indexOf('serie') !== -1, aAnnuelle: x.ordre.indexOf('annuelle') !== -1, aHisto: x.ordre.indexOf('histo') !== -1, aRepere: x.ordre.indexOf('repere') !== -1 }
          : (function () { const ml = /^(- .+? : )(.*)$/.exec(e.brutes[0]); return { ref: e.ref, section: e.section, label: e.label, modifiable: false, libre: !!ml && e.brutes.length === 1, texte: ml ? ml[2] : e.brutes[0].slice(0, 200) }; })();
      });
    } else if (forme === 'territoire') {
      base.lieux = lu.blocs.map(function (b) {
        return { lieu: b.nom, groupe: b.groupe, champs: b.champs.filter(function (c) { return c.cle !== 'sources'; }).map(function (c) { return { cle: c.cle, valeur: c.valeur, forme: chiffres.formeDuChamp(c.cle) || 'txt' }; }), sources: b.sources, prose: b.prose };
      });
      base.formes = chiffres.AIDE_FORME; base.champsPossibles = Object.keys(chiffres.FORMES_CHAMP);
    } else {
      // Les lignes chiffrées ET les paragraphes de texte (introductions, notes), dans l'ordre du fichier ; un paragraphe n'a jamais de source propre.
      const lignesPuces = lu.puces.map(function (p) { return { pos: p.ligne, ref: p.ref, section: p.section, rang: p.rang, genre: 'ligne', texte: p.avant, source: p.source, aVerifier: p.aVerifier, modifiable: p.modifiable }; });
      const lignesParagraphes = lu.paragraphes.map(function (p) { return { pos: p.debut, ref: p.ref, section: p.section, rang: p.rang, genre: p.genre, texte: p.avant, source: { type: 'aucune', nom: '', url: '', brut: '' }, aVerifier: false, modifiable: true }; });
      base.puces = lignesPuces.concat(lignesParagraphes).sort(function (a, b) { return a.pos - b.pos; });
    }
    return base;
  }

  // Verifie une modification de chiffres SANS rien ecrire : les controles entre chiffres, les erreurs et les lignes qui seraient ecrites (le meme code que l'enregistrement).
  function verifierChiffres(fichier, demande) {
    const nom = String(fichier || ''), cib = cibleChiffres(nom);
    if (!cib) { return { ok: false, erreur: 'Fichier de chiffres non pris en charge.' }; }
    const brut = lireOuNull(path.resolve(racine, ...cib.chemin));
    if (!brut) { return { ok: false, erreur: 'Fichier introuvable.' }; }
    if (!demande || typeof demande !== 'object' || Array.isArray(demande)) { return { ok: false, erreur: 'Demande illisible.' }; }
    const texte = brut.toString('utf8'), dem = Object.assign({}, demande, { confirmeSource: true });
    const r = appliquerChiffres(cib.forme, texte, dem, { aujourdhui: aujourdhui() });
    if (!r.ok) { return { ok: true, valide: false, erreur: r.erreur, bloquants: r.bloquants || [], alertes: r.alertes || [] }; }
    let lignes = '';
    if (cib.forme === 'digest') { const e = chiffres.lireDigest(r.texte).entrees.filter(function (x) { return x.ref === demande.ref; })[0]; lignes = e ? e.brutes.join('\n') : ''; }
    else if (cib.forme === 'territoire') { const b = chiffres.lireTerritoire(r.texte).blocs.filter(function (x) { return x.nom === demande.lieu && (!demande.groupe || x.groupe === demande.groupe); })[0]; lignes = b ? b.lignesBrutes.join('\n') : '';
      // les périodes changées s'écrivent dans l'en-tête du fichier : on les montre aussi
      const idsPeriodes = demande.periodes && typeof demande.periodes === 'object' ? Object.keys(demande.periodes) : [];
      const periodesEcrites = chiffres.periodesDeLEntete(chiffres.lireTerritoire(r.texte).entete).filter(function (x) { return idsPeriodes.indexOf(x.id) !== -1; });
      if (periodesEcrites.length) { lignes += '\n\nEn-tête du fichier, périodes :\n' + periodesEcrites.map(function (x) { return '  - "' + x.id + ' | ' + x.valeur + '"'; }).join('\n'); }
    }
    else if (cib.forme === 'annuel' && chiffres.lireAnnuel(texte).paragraphes.some(function (y) { return y.ref === demande.ref; })) {
      const ancien = chiffres.lireAnnuel(texte).paragraphes.filter(function (y) { return y.ref === demande.ref; })[0], nouveau = chiffres.lireAnnuel(r.texte);
      const q = nouveau.paragraphes.filter(function (x) { return x.section === ancien.section && x.rang === ancien.rang; })[0];
      lignes = q ? nouveau.lignes.slice(q.debut, q.fin + 1).join('\n') : '';
    }
    else if (cib.forme === 'annuel') { const p = chiffres.lireAnnuel(r.texte).puces.filter(function (x) { return x.rang === (chiffres.lireAnnuel(texte).puces.filter(function (y) { return y.ref === demande.ref; })[0] || {}).rang && x.section === (chiffres.lireAnnuel(texte).puces.filter(function (y) { return y.ref === demande.ref; })[0] || {}).section; })[0]; lignes = p ? p.brute : ''; }
    else { lignes = r.texte.split('\n').slice(0, 8).join('\n') + '\n...'; }
    return { ok: true, valide: true, alertes: r.resume.alertes || [], champs: r.resume.champs, action: r.resume.action, lignes: lignes };
  }

  // Une fiche du cadre, champ par champ, avec de quoi remplir l'ecran (adresses du registre, derniere modification). Lecture seule.
  function lireFiche(rayon, id) {
    const r = String(rayon || ''), n = String(id || '') + '.md';
    if (rayonsExistants(racine).indexOf(r) === -1 || r === 'methode') { return { ok: false, erreur: 'Rayon inconnu.' }; }
    if (!RE_FICHE.test(n) || /\.collecte\.md$/.test(n) || n === 'readme.md') { return { ok: false, erreur: 'Nom de fiche refuse.' }; }
    const brut = lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, r, n));
    if (!brut) { return { ok: false, erreur: 'Fiche introuvable.' }; }
    const fi = ficheChamps.lire(brut.toString('utf8'));
    if (!fi.ok) { return { ok: false, erreur: 'Fiche illisible : ' + fi.erreur }; }
    const c = ficheChamps.champs(fi);
    // Un champ dont la forme n'est pas reconnue (valeur nulle) n'est jamais propose a la modification : il reste tel quel dans le fichier.
    const nonModifiables = Object.keys(c).filter(function (k) { return c[k] === null; });
    const champsSortie = {};
    Object.keys(c).forEach(function (k) { if (c[k] !== null) { champsSortie[k] = c[k]; } });
    const tRegistre = lireOuNull(path.resolve(racine, liens.CHEMIN_LIENS));
    const registre = tRegistre ? liens.analyser(tRegistre.toString('utf8')).lignes.filter(function (l) { return l.nom; }).map(function (l) { return { nom: l.nom, date: l.date || '' }; }) : [];
    // Les CHOIX proposés à l'ecran (sources du rayon, mots du Lexique lies, mots de recherche du rayon) : calcules ici, jamais devines par l'ecran.
    const autres = [], sourcesFichesRayon = (Array.isArray(c.sources) ? c.sources : []).slice();
    try {
      fs.readdirSync(path.resolve(racine, ...DOSSIER_CADRE, r)).forEach(function (nom) {
        if (nom === n || !RE_FICHE.test(nom) || /.collecte.md$/.test(nom) || nom === 'readme.md') { return; }
        const b = lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, r, nom)), x = b ? ficheChamps.lire(b.toString('utf8')) : null;
        if (x && x.ok) { const cx = ficheChamps.champs(x); if (Array.isArray(cx.sources)) { cx.sources.forEach(function (s) { sourcesFichesRayon.push(s); }); } autres.push({ voir_aussi: Array.isArray(cx.voir_aussi_lexique) ? cx.voir_aussi_lexique : [], tags: Array.isArray(cx.tags) ? cx.tags : [] }); }
      });
    } catch (e) { /* rayon illisible : pas de suggestions */ }
    // Les phrases du bouton « vers Comprendre les chiffres » deja utilisees par des fiches de TOUS les rayons (proposees en un clic, jamais ecrites toutes seules).
    const phrasesChiffres = {};
    try {
      rayonsExistants(racine).filter(function (rr) { return rr !== 'methode'; }).forEach(function (rr) {
        fs.readdirSync(path.resolve(racine, ...DOSSIER_CADRE, rr)).forEach(function (nom) {
          if (!RE_FICHE.test(nom) || /\.collecte\.md$/.test(nom) || nom === 'readme.md') { return; }
          const b = lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, rr, nom)), x = b ? ficheChamps.lire(b.toString('utf8')) : null;
          const ph = x && x.ok ? ficheChamps.champs(x).voir_aussi_chiffres : '';
          if (typeof ph === 'string' && ph.trim()) { phrasesChiffres[ph] = (phrasesChiffres[ph] || 0) + 1; }
        });
      });
    } catch (e) { /* illisible : pas de propositions */ }
    const tCollecte = lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, r, r + '.collecte.md')), tLex = lireOuNull(path.resolve(racine, CHEMIN_LEXIQUE));
    const entrees = (tLex && lexique.lireEntrees(tLex.toString('utf8'))) || [];
    const sourcesRayon = choix.sourcesDuRayon(tCollecte ? tCollecte.toString('utf8') : '', registre);
    // Les sources ajoutées par la veille (registre des adresses) n'entrent pas dans la collecte d'origine du rayon : celles que citent les fiches du rayon
    // sont proposées aussi (27/11/2026 : après la veille complète, 62 sources sur 422 manquaient aux choix, et l'enregistrement de Denis était refusé).
    const dateReg = {}; registre.forEach(function (x) { dateReg[x.nom] = x.date; });
    sourcesFichesRayon.forEach(function (s) { if (typeof s === 'string' && dateReg[s] !== undefined && !sourcesRayon.some(function (x) { return x.nom === s; })) { sourcesRayon.push({ nom: s, titre: s, date: dateReg[s] }); } });
    const choixSortie = {
      sourcesRayon: sourcesRayon, lexique: choix.motsDuLexique(entrees), nbFichesRayon: autres.length + 1,
      propositions: choix.propositionsVoirAussi({ id: String(id), titre: champsSortie.titre || '', pour_qui: champsSortie.pour_qui || '', corps: ficheChamps.corpsDe(fi), voir_aussi: champsSortie.voir_aussi_lexique || [] }, autres, entrees),
      motsRecherche: choix.motsDeRechercheDuRayon(autres),
      phrasesChiffres: Object.keys(phrasesChiffres).sort(function (a, b) { return (phrasesChiffres[b] - phrasesChiffres[a]) || a.localeCompare(b, 'fr'); }).map(function (p) { return { phrase: p, nb: phrasesChiffres[p] }; }),
      longueurMaxPhraseChiffres: ficheChamps.LONGUEUR_MAX_PHRASE_CHIFFRES
    };
    return {
      ok: true, rayon: r, id: String(id), champs: champsSortie, choix: choixSortie, corps: ficheChamps.corpsDe(fi), nonModifiables: nonModifiables,
      verrouilles: ficheChamps.CLES_VERROUILLEES.filter(function (k) { return c[k] !== undefined; }).map(function (k) { return { cle: k, valeur: c[k] }; }),
      // Champs montres mais jamais modifiables (decision de Denis, 2026-10-18) : sans effet sur le site aujourd'hui.
      lectureSeule: { frein: c.frein === 'true' ? 'oui' : (c.frein === 'false' ? 'non' : ''), structures: Array.isArray(c.structures) ? c.structures : [] },
      registre: registre, territoires: ficheChamps.TERRITOIRES, modifieLe: dernieresModifications('cadre')[String(id)] || '', aujourdhui: aujourdhui()
    };
  }

  // L'historique de ce que Denis a ecarte (nom, date, raison, nombre de fois ou la recherche l'a reproposé), du plus recent au plus ancien.
  function listerEcartes() {
    const t = lireOuNull(path.resolve(racine, ecartes.CHEMIN));
    const liste = ecartes.parser(t ? t.toString('utf8') : '').map(function (e) {
      return { id: e.id, sorte: e.sorte, titre: e.titre, ecarteLe: e.ecarte_le, motif: e.motif, motifLibelle: ecartes.LIBELLES_MOTIFS[e.motif] || ecartes.LIBELLES_MOTIFS.inconnu, precision: e.precision || '',
        reproposee: e.reproposee || { nb: 0, derniere: '' }, lieu: e.lieu || '', peutRemettre: (e.sorte !== 'employeur' && e.sorte !== 'structure') || !!(e.original && e.original.ligne),
        retiree: !!e.retiree, fichier: (e.original && e.original.fichier) || '', ficheId: (e.original && e.original.ligne && e.original.ligne.id) || '',
        source: e.sorte === 'changement' ? String((e.original && e.original.source_url) || '') : ((e.sorte === 'employeur' || e.sorte === 'structure') ? String((e.original && e.original.ligne && (e.original.ligne.site || e.original.ligne.page)) || '') : '') };
    }).sort(function (a, b) { return String(b.ecarteLe).localeCompare(String(a.ecarteLe)); });
    return { ok: true, lignes: liste, total: liste.length, motifs: ecartes.LIBELLES_MOTIFS };
  }
  // Le sas des changements du balayage (proposes, pas encore verifies), avec ce qui est deja publie.
  function listerChangements() {
    const t = lireOuNull(path.resolve(racine, chg.CHEMIN_SAS));
    const r = chg.lister(t ? t.toString('utf8') : '', function (mois) { return (lireOuNull(path.resolve(racine, chg.DOSSIER_DIGESTS, mois + '.md')) || Buffer.from('')).toString('utf8'); });
    r.aujourdhui = aujourdhui();
    // trois cartes deja publiees (digest le plus recent) : modeles de style du prompt « Faire verifier »
    try {
      const dossier = path.resolve(racine, chg.DOSSIER_DIGESTS);
      const noms = fs.readdirSync(dossier).filter(function (f) { return /^\d{4}-\d{2}\.md$/.test(f); }).sort();
      const dernier = noms[noms.length - 1];
      r.exemples = dernier ? chg.exemplesDeStyle(fs.readFileSync(path.join(dossier, dernier), 'utf8'), dernier.replace(/\.md$/, '')) : [];
    } catch (e) { r.exemples = []; }
    // Ce qui vient de « La tournée de Claude » (consigne 818) est reconnu à l'empreinte de son texte et marqué pour l'écran. Lecture seule.
    const journal = veilleTournee.lireJournaux(racine).propositions;
    (r.lignes || []).forEach(function (l) { const t2 = journal[veilleTournee.cle('changement', l.valeurs || {})]; if (t2) { l.tournee = t2; } });
    return r;
  }

  // Le prompt « Faire verifier par un assistant » d'une carte (le socle de recherche vient de l'ecran : une seule source de verite).
  function promptChangement(d) {
    const v = (d && d.valeurs) || {};
    const l = listerChangements();
    return { ok: true, prompt: chg.construirePrompt(v, l.exemples || [], d && d.socle) };
  }
  // « Rédiger le texte complet avec l'assistant » (consigne 426) : un message à part, avec la date d'aujourd'hui pour le rappel daté. Rien n'est écrit.
  function promptTexteComplet(d) {
    const v = (d && d.valeurs) || {};
    return { ok: true, prompt: chg.construirePromptTexteComplet(v, aujourdhui(), d && d.socle), aVenir: chg.changementAVenir(v.en_vigueur, aujourdhui()) };
  }
  // « Faire vérifier par un assistant » (Qui fait quoi) : le prompt d'UNE fiche ou d'un GROUPE, et la lecture de la réponse. Rien n'est écrit, rien n'est daté.
  // Une fiche d'information du cadre, lue dans le dépôt (jamais envoyée par l'écran) : { rayon, id, titre, verifieLe, territoire, corps, change, sources }.
  function ficheDuCadre(rayon, id) {
    const r = lireFiche(rayon, id);
    if (!r.ok) { return null; }
    const c = r.champs || {};
    return { rayon: String(rayon), id: String(id), titre: c.titre || '', verifieLe: c.verifie_le || '', territoire: c.territoire || '', corps: r.corps || '', change: c.ce_qui_change_souvent || [], sources: c.sources || [] };
  }
  // Un mot du Lexique, lu dans le dépôt (jamais envoyé par l'écran) : { id, titre, corps, variantes, verifieLe }.
  function motDuLexique(id) {
    const t = lireTexteDepot(CHEMIN_LEXIQUE), mots = t === null ? null : lexique.lireMots(t);
    const m = mots && mots.filter(function (x) { return x.id === String(id); })[0];
    if (!m) { return null; }
    return { id: m.id, titre: m.titre, corps: m.corps, variantes: m.variantes || [], verifieLe: motsVerifies.dates(lireTexteDepot(motsVerifies.CHEMIN.join('/')) || '')[m.id] || '' };
  }
  // Une adresse du registre des liens, lue dans le dépôt : { nom, adresse, date, portee, fiches }.
  function lienDuRegistre(nom) {
    const t = lireTexteDepot(liens.CHEMIN_LIENS);
    return t === null ? null : (liens.lister(t, liens.usagesDesLiens(racine)).filter(function (x) { return x.nom === String(nom); })[0] || null);
  }
  function promptVerification(d) {
    if (d && d.mode === 'groupe') {
      const fiches = ((d && d.fiches) || []).slice(0, verif.MAX_GROUPE).map(function (f) {
        if (!f || f.fichier !== 'fiches') { return f; }
        const x = ficheDuCadre(f.rayon, String(f.id || '').split(':').pop());
        return x ? { fichier: 'fiches', id: f.rayon + ':' + x.id, nom: x.titre, verifieLe: x.verifieLe, corps: x.corps } : null;
      });
      return verif.construireGroupe(fiches);
    }
    if (d && d.fichier === 'chiffres') { return verif.construireChiffre({ nom: d.nom, valeurs: d.valeurs, verifieLe: d.verifieLe }); }
    if (d && d.fichier === 'liens') {
      const x = lienDuRegistre(d.id);
      return x ? verif.construireAdresse(x) : { ok: false, erreur: 'Adresse introuvable dans le registre.' };
    }
    if (d && d.fichier === 'mots') {
      const x = motDuLexique(d.id);
      return x ? verif.construireMot(x) : { ok: false, erreur: 'Mot introuvable dans le Lexique.' };
    }
    if (d && d.fichier === 'fiches') {
      const x = ficheDuCadre(d.rayon, d.id);
      return x ? verif.construireFiche(x) : { ok: false, erreur: 'Fiche introuvable.' };
    }
    return verif.construireIndividuel(d);
  }
  function lireVerification(d) {
    if (d && d.mode === 'groupe') { return verif.lireGroupe(d.texte, d.fiches); }
    if (d && d.fichier === 'liens') { const x = lienDuRegistre(d.id); return verif.lireAdresse(d.texte, x ? x.adresse : ''); }
    if (d && (d.fichier === 'fiches' || d.fichier === 'mots' || d.fichier === 'chiffres')) { return verif.lireFiche(d.texte); }
    const c = verif.construireIndividuel(d);
    return c.ok ? verif.lireIndividuel(d.texte, c.champs) : c;
  }
  function lireReponseChangement(d) {
    return chg.lireReponse(d && d.texte, d && d.actuel);
  }
  function lireTexteCompletChangement(d) {
    return chg.lireTexteComplet(d && d.texte, d && d.actuel);
  }

  // Les fiches d'un registre du module « Qui fait quoi » avec leur fraicheur (pour l'ecran de mise a jour).
  // Pour chaque ligne qui a des etablissements (« Commune:adresse ; Commune:adresse »), ajoute l.etabs = [{ commune, adresse, dep }] : le departement vient du code de la commune.
  // Pour chaque ENSEIGNE, les départements où une fiche du même nom existe (registre publié ET sas confondus) : l.depsEnseigne = ['24', '87'] ou ['24']. Calculé à chaque lecture
  // d'après le nom et la commune des magasins : aucune mention à saisir à la main, une fiche ajoutée à la main ou arrivée par un balayage compte pareil.
  function annoterPresenceEnseignes(lignes) {
    const parNom = {};
    function ramasser(liste) {
      (liste || []).forEach(function (l) {
        const v = l.valeurs || {};
        if (v.nature !== 'enseigne' || !v.nom || !l.etabs) { return; }
        const k = logiqueTerritoire.mtNormaliser(v.nom);
        parNom[k] = parNom[k] || {};
        l.etabs.forEach(function (e) { if (e.dep) { parNom[k][e.dep] = true; } });
      });
    }
    try {
      const f = territoire.FICHIERS.employeurs, t = lireOuNull(path.resolve(racine, f.chemin));
      if (t) { const r = territoire.lister('employeurs', t.toString('utf8'), aujourdhui(), territoire.contexteDepuis(racine, aujourdhui())); if (r.ok) { annoterEtablissements(r.lignes); ramasser(r.lignes); } }
    } catch (e) { /* registre illisible : on continue avec le sas seul */ }
    try {
      const ts = lireOuNull(path.resolve(racine, sas.CHEMINS.employeurs));
      if (ts) { const r = sas.lister('employeurs', ts.toString('utf8'), registresDuDepot()); if (r.ok) { annoterEtablissements(r.lignes); ramasser(r.lignes); } }
    } catch (e) { /* sas illisible : on continue avec le registre seul */ }
    (lignes || []).forEach(function (l) {
      const v = l.valeurs || {};
      if (v.nature === 'enseigne' && v.nom) { l.depsEnseigne = Object.keys(parNom[logiqueTerritoire.mtNormaliser(v.nom)] || {}).sort(); }
    });
  }
  // Magasins relevés dans le registre officiel des entreprises (magasins-generes.txt) que la fiche publiée n'a pas encore : l.magasinsReleves = { nouveaux, complements }.
  // Lecture seule : l'outil les montre dans la fenêtre « Modifier » de la fiche ; ils ne deviennent des magasins validés que quand la personne clique « OK » (consigne 310).
  function annoterMagasinsReleves(lignes) {
    let parId = {};
    try { const t = lireOuNull(path.resolve(racine, 'modules', 'mon-territoire', 'contenu', 'magasins-generes.txt')); if (t) { parId = logiqueTerritoire.mtParserMagasinsGeneres(t.toString('utf8')); } } catch (e) { parId = {}; }
    (lignes || []).forEach(function (l) {
      const r = territoire.magasinsReleves(l.valeurs, parId[l.id]);
      if (r.nouveaux.length || r.complements.length) { l.magasinsReleves = r; }
    });
  }
  function annoterEtablissements(lignes) {
    let codes = {};
    try { codes = territoire.contexteDepuis(racine, aujourdhui()).communesCodes || {}; } catch (e) { codes = {}; }
    (lignes || []).forEach(function (l) {
      const brut = l && l.valeurs && l.valeurs.etablissements;
      if (!brut) { return; }
      l.etabs = logiqueTerritoire.mtParserEtablissements(brut).map(function (e) { const c = codes[logiqueTerritoire.mtNormaliser(e.commune)]; return { commune: e.commune, adresse: e.adresse, telephone: e.telephone || '', dep: c ? String(c).slice(0, 2) : '' }; });
    });
  }

  // Les fiches « inaccessibles pour l'instant » (contenu/en-attente.txt) : { motif, constat, avis, jours (depuis le constat), arevoir (90 jours sans nouvel avis) } sur chaque ligne concernée.
  function annoterAttente(fichier, lignes) {
    const t = lireOuNull(path.resolve(racine, attente.CHEMIN.join('/')));
    if (!t) { return; }
    const m = logiqueTerritoire.mtAttenteParCle(logiqueTerritoire.mtParserAttente(t.toString('utf8')).lignes);
    lignes.forEach(function (l) {
      const a = m[fichier + ':' + l.id]; if (!a) { return; }
      l.attente = { motif: a.motif, libelle: logiqueTerritoire.MT_ATTENTE_MOTIFS[a.motif], constat: a.constat, avis: a.avis, jours: logiqueTerritoire.mtJoursEntre(a.constat, aujourdhui()), arevoir: logiqueTerritoire.mtAttenteARevoir(a, aujourdhui()) };
    });
  }

  function listerTerritoire(fichier) {
    const f = territoire.FICHIERS[String(fichier || '')];
    if (!f) { return { ok: false, erreur: 'Registre du module Qui fait quoi inconnu.' }; }
    const t = lireOuNull(path.resolve(racine, f.chemin));
    if (!t) { return { ok: false, erreur: 'Registre introuvable (' + f.chemin + ').' }; }
    const r = territoire.lister(String(fichier), t.toString('utf8'), aujourdhui(), territoire.contexteDepuis(racine, aujourdhui()));
    if (r.ok) { const m = dernieresModifications(String(fichier)); r.lignes.forEach(function (l) { if (m[l.id]) { l.modifieLe = m[l.id]; } }); annoterEtablissements(r.lignes); if (String(fichier) === 'employeurs') { annoterPresenceEnseignes(r.lignes); annoterMagasinsReleves(r.lignes); } annoterAttente(String(fichier), r.lignes); if (String(fichier) === 'employeurs' || String(fichier) === 'lieux') { const tss = lireOuNull(path.resolve(racine, sansSite.CHEMIN.join('/'))); sansSite.annoter(String(fichier), r.lignes, tss ? tss.toString('utf8') : '', aujourdhui()); } }
    return r;
  }

  // Contrôle automatique des adresses d'un registre (pages d'offres seulement) : n'écrit RIEN, rend un état par adresse. Les adresses viennent du registre, jamais de la fenêtre.
  function controlerTerritoire(fichier) {
    if (String(fichier || '') !== 'offres') { return { ok: false, erreur: 'Le contrôle automatique ne concerne que les pages d\'offres.' }; }
    const l = listerTerritoire('offres');
    if (!l.ok) { return l; }
    const adresses = l.lignes.map(function (x) { return { id: x.id, url: x.valeurs.page }; });
    return controle.controler(adresses).then(function (resultats) { return { ok: true, resultats: resultats, date: aujourdhui() }; });
  }

  // ---------- Le sas des fiches du cadre : ce que l'assistant propose (mise a jour, nouvelle fiche, retrait), a valider une par une. Lecture seule : l'ecriture passe par /api/publier. ----------
  function fichesPourRessemblance(rayons) {
    const sortie = [];
    rayons.forEach(function (rayon) {
      const dossier = path.resolve(racine, ...DOSSIER_CADRE, rayon);
      let noms = []; try { noms = fs.readdirSync(dossier); } catch (e) { return; }
      noms.filter(function (n) { return RE_FICHE.test(n) && !/\.collecte\.md$/.test(n) && n !== 'readme.md'; }).forEach(function (n) {
        const brut = lireOuNull(path.join(dossier, n)), fi = brut ? ficheChamps.lire(brut.toString('utf8')) : { ok: false };
        if (!fi.ok) { return; }
        const c = ficheChamps.champs(fi);
        sortie.push({ id: n.replace(/\.md$/, ''), rayon: rayon, titre: typeof c.titre === 'string' ? c.titre : '', tags: Array.isArray(c.tags) ? c.tags : [], sources: Array.isArray(c.sources) ? c.sources : [], statut: typeof c.statut === 'string' ? c.statut : 'actif', texte: ficheChamps.corpsDe(fi) });
      });
    });
    return sortie;
  }
  function contexteFichesSas(rayonChoisi) {
    let cacheExistantes = null;
    const rayons = rayonsExistants(racine).filter(function (r) { return r !== 'methode'; });
    const tRegistre = lireOuNull(path.resolve(racine, liens.CHEMIN_LIENS)), tLexique = lireOuNull(path.resolve(racine, CHEMIN_LEXIQUE));
    const registre = tRegistre ? liens.analyser(tRegistre.toString('utf8')).lignes.filter(function (l) { return l.nom; }) : null;
    return {
      aujourdhui: aujourdhui(), rayon: rayons.indexOf(rayonChoisi) !== -1 ? rayonChoisi : '', rayons: rayons,
      trouverFiche: function (id) {
        if (!RE_FICHE.test(String(id) + '.md')) { return null; }
        for (const r of rayons) { const t = lireOuNull(path.resolve(racine, ...DOSSIER_CADRE, r, id + '.md')); if (t) { return { rayon: r, texte: t.toString('utf8') }; } }
        return null;
      },
      // Toutes les fiches publiées (tous rayons), pour dire si une nouvelle proposition ressemble à l'une d'elles (lues une seule fois par contexte).
      fichesExistantes: function () { if (!cacheExistantes) { cacheExistantes = fichesPourRessemblance(rayons); } return cacheExistantes; },
      sourcesConnues: registre ? registre.map(function (l) { return l.nom; }) : null,
      lexiqueIds: tLexique ? lexique.identifiantsExistants(tLexique.toString('utf8')) : null,
      adresseDe: function (nom) { const l = registre && registre.filter(function (x) { return x.nom === nom; })[0]; return l ? l.adresse : ''; },
      // Source unique des chiffres (consigne 682) : ce que la fiche proposée (texte complet après application) changerait dans les mots du Lexique qui lisent leurs chiffres chez elle.
      chiffresLexique: function (ficheId, texteFiche) {
        const f = chiffresFiches.lireChiffresFiche(texteFiche);
        const liens = chiffresFiches.lireLiens(lireTexteDepot('outils/lexique_chiffres_depuis_fiches.txt') || '').filter(function (l) { return l.fiche === ficheId; });
        const erreurs = chiffresFiches.verifierChiffresFiche(texteFiche), mots = [];
        if (!liens.length) { return { erreurs: erreurs, mots: mots }; }
        const motsLx = tLexique ? lexique.lireMots(tLexique.toString('utf8')) : [];
        liens.forEach(function (l) {
          const m = motsLx.filter(function (x) { return x.id === l.mot; })[0];
          if (!m || !m.details || m.details.illisible) { return; }
          const voulu = chiffresFiches.detailsDepuisFiche(f, m.details);
          if (!voulu) { erreurs.push('Le mot « ' + (m.titre || l.mot) + ' » du Lexique lit ses chiffres dans cette fiche : elle ne peut pas rester sans chiffres dans son en-tête (clé « chiffres »).'); return; }
          const texteLigne = function (x) { return x.libelle + ' : ' + x.valeur; };
          const avant = (m.details.lignes || []).map(texteLigne), apres = voulu.lignes.map(texteLigne);
          if (JSON.stringify(avant) === JSON.stringify(apres) && m.details.verifieLe === voulu.verifieLe) { return; }
          mots.push({ id: l.mot, titre: m.titre || l.mot, avant: avant, apres: apres, avantDate: m.details.verifieLe || '', apresDate: voulu.verifieLe, corpsEnRetard: chiffresFiches.nombresEnRetard(m.corps, voulu).map(function (n) { return n.replace('.', ','); }) });
        });
        return { erreurs: erreurs, mots: mots };
      }
    };
  }
  // Le repere « pre-verifie » : un petit fichier LOCAL (outils/controles/, ignore par Git), { id: { emp, date } }. Il ne vaut que pour la version de la proposition qu'il a vue.
  function lirePrevFichesSas() { try { return JSON.parse(fs.readFileSync(path.resolve(racine, 'outils', 'controles', 'fiches_prev.json'), 'utf8')) || {}; } catch (e) { return {}; } }
  function listerFichesSas() {
    const t = lireOuNull(path.resolve(racine, fichesSas.CHEMIN_SAS)), prevs = lirePrevFichesSas();
    const r = fichesSas.lister(t ? t.toString('utf8') : '', Object.assign(contexteFichesSas(''), { prevDe: function (rec) { const p = prevs[rec.id]; return p && p.emp === fichesSas.empreinteProposition(rec) ? p.date : ''; } }));
    const journal = veilleTournee.lireJournaux(racine).propositions, parId = {};
    fichesSas.parserSas(t ? t.toString('utf8') : '').forEach(function (rec) { const t2 = journal[veilleTournee.cle('fiche', { genre: rec.genre, fiche: rec.fiche, texte: rec.champs && rec.champs.texte, raison: rec.champs && rec.champs.raison })]; if (t2) { parId[rec.id] = t2; } });
    (r.lignes || []).forEach(function (l) { if (parId[l.id]) { l.tournee = parId[l.id]; } });
    r.aujourdhui = aujourdhui();
    return r;
  }
  // Pre-verifier (ou non) une proposition : l'ecriture est locale, aucun enregistrement Git, aucune publication.
  function marquerPrevFichesSas(d) {
    const t = lireOuNull(path.resolve(racine, fichesSas.CHEMIN_SAS));
    const rec = fichesSas.parserSas(t ? t.toString('utf8') : '').filter(function (x) { return x.id === String(d && d.id); })[0];
    if (!rec) { return { ok: false, erreur: 'Proposition introuvable dans le sas des fiches.' }; }
    const prevs = lirePrevFichesSas();
    if (d.prev) { prevs[rec.id] = { emp: fichesSas.empreinteProposition(rec), date: aujourdhui() }; } else { delete prevs[rec.id]; }
    try { fs.mkdirSync(path.resolve(racine, 'outils', 'controles'), { recursive: true }); fs.writeFileSync(path.resolve(racine, 'outils', 'controles', 'fiches_prev.json'), JSON.stringify(prevs, null, 1), 'utf8'); } catch (e) { return { ok: false, erreur: 'Écriture impossible : ' + (e && e.message) }; }
    return { ok: true, prev: d.prev ? prevs[rec.id].date : '' };
  }
  // Lit ce que la personne a colle (reponse de l'assistant) et dit ce qui est reconnu, SANS rien ecrire : l'ecran envoie ensuite les propositions gardees a /api/publier.
  function lireReponseFichesSas(d) {
    const cx = contexteFichesSas(d && d.rayon);
    const r = fichesSas.lireReponse(d && d.texte, cx);
    if (!r.ok) { return r; }
    r.items = r.items.map(function (it) {
      if (d && d.fiche && it.genre !== 'brut') { /* une reponse collee DANS une carte remplace la proposition de cette fiche */ if (it.fiche !== d.fiche) { r.notes.push('La fiche « ' + it.fiche + ' » n\'est pas celle de cette carte (« ' + d.fiche + ' ») : gardée telle quelle, à part.'); } }
      // Les adresses données par le bloc [SOURCES] de la réponse comptent déjà à la lecture (elles sont gardées avec la proposition à l'import) : pas de fausse alerte « source sans adresse ».
      const ev = fichesSas.evaluer(Object.assign({}, it, { sources_detail: it.sourcesDetail || [] }), cx);
      return { proposition: it, problemes: ev.problemes, ressemble: ev.ressemble || [], exigeRevision: ev.exigeRevision, relue: !!ev.relue, champsChanges: ev.champsChanges, effetLexique: ev.effetLexique || [], corps: ev.corps, id: fichesSas.idDe(it.genre, it.fiche, it.champs && it.champs.texte) };
    });
    r.aujourdhui = aujourdhui();
    return r;
  }
  // « Faire verifier par un assistant » une proposition du sas (le socle de recherche vient de l'ecran : une seule source de verite).
  function promptFicheSas(d) {
    const t = lireOuNull(path.resolve(racine, fichesSas.CHEMIN_SAS));
    const rec = fichesSas.parserSas(t ? t.toString('utf8') : '').filter(function (x) { return x.id === String(d && d.id); })[0];
    if (!rec) { return { ok: false, erreur: 'Proposition introuvable dans le sas des fiches.' }; }
    return { ok: true, prompt: fichesSas.construirePrompt(rec, contexteFichesSas(rec.rayon), d && d.socle) };
  }

  // Des fichiers de suivi déjà écrits (dates des tâches) : enregistrés tels quels, sur ces seuls chemins.
  function enregistrer(chemins, message) {
    const st = git(['status', '--porcelain', '--'].concat(chemins));
    if (st.code !== 0 || !lignesModifiees(st).length) { return { ok: st.code === 0 }; }
    const a = git(['add', '--'].concat(chemins));
    if (a.code !== 0) { return { ok: false, erreur: 'Git n\'a pas pu preparer l\'enregistrement.' }; }
    const c = git(['commit', '-m', message, '--'].concat(chemins));
    return c.code === 0 ? { ok: true } : { ok: false, erreur: 'Git n\'a pas pu enregistrer.' };
  }

  return { enregistrer: enregistrer, listerEcartes: listerEcartes, marquerPrevFichesSas: marquerPrevFichesSas, listerFichesSas: listerFichesSas, lireReponseFichesSas: lireReponseFichesSas, promptFicheSas: promptFicheSas, promptVerification: promptVerification, lireVerification: lireVerification, etat: etat, publier: publier, annuler: annuler, listerLiens: listerLiens, listerCorrections: listerCorrections, listerTerritoire: listerTerritoire, controlerTerritoire: controlerTerritoire, reprendre: reprendre, analyserLot: analyserLot, lirePont: lirePont, etatPont: etatPont, listerSas: listerSas, listerChangements: listerChangements, listerFiches: listerFiches, listerMots: listerMots, verifierMotLexique: verifierMotLexique, proposerMot: proposerMot, listerListe: listerListe, idees: idees, chercherMot: chercherMot, recherchesSansResultat: recherchesSansResultat, promptVerificationChiffres: promptVerificationChiffres, lireVerificationChiffres: lireVerificationChiffres, listerChiffres: listerChiffres, controlerAppuis: controlerAppuis, relireAppuis: relireAppuis, verifierChiffres: verifierChiffres, lireChiffres: lireChiffres, lireFiche: lireFiche, listerHistorique: listerHistorique, promptChangement: promptChangement, lireReponseChangement: lireReponseChangement, promptTexteComplet: promptTexteComplet, lireTexteCompletChangement: lireTexteCompletChangement };
}

module.exports = { perteDe: perteDe, analyserCandidatsLexique: analyserCandidatsLexique, integrerCandidatsLexique: integrerCandidatsLexique, creerDepot: creerDepot, validerFichier: validerFichier, ajouterLigneReadme: ajouterLigneReadme, rayonsExistants: rayonsExistants, lancerCommande: lancerCommande, TAILLE_MAX: TAILLE_MAX };
