/* ============================================================
   serveur_veille.js  --  petit serveur LOCAL de l'outil de veille (outils/veille.html)
   ------------------------------------------------------------
   Lance par « Lancer l'outil de veille.bat ». Aucune dependance (Node seul).
   Il est VOLONTAIREMENT tres limite :
     - il n'ecoute que sur 127.0.0.1 (cet ordinateur, jamais le reseau) ;
     - il ne sert que SIX fichiers (veille.html, base_fiches.js, veillePreuve.js, veilleRessemblance.js, veilleTourneeVue.js et veilleChargement.js) et des reponses d'API, rien d'autre : aucun autre fichier du dossier, aucun
       dossier parent, aucune liste de dossier ;
     - GET et HEAD pour les pages ; POST seulement pour /api/..., et seulement avec un JETON secret (tire au sort a chaque lancement, ecrit dans la
       page servie, donc connu de la page ouverte par le lanceur et de personne d'autre), une adresse locale, et une origine locale ;
     - il refuse toute requete dont l'adresse demandee n'est pas 127.0.0.1 ou localhost (protection contre un site web qui chercherait a lui parler) ;
     - sorties vers Internet, en LECTURE : le controle automatique des pages d'offres (/api/territoire/controler) ouvre les adresses https ECRITES
       dans modules/mon-territoire/contenu/offres.txt (jamais une adresse venue de la page) et n'ecrit rien ; le controle des cartes du sas des employeurs
       (/api/sas/controle/...) LIT en plus le texte des pages (500 Ko au plus, redirections verifiees une a une, jamais de site prive ou local), a partir des
       adresses ECRITES dans outils/sas/employeurs.sas.txt (la fenetre n'envoie que des identifiants) ; son seul fichier ecrit est outils/controles/sas_employeurs.json
       (dernier resultat, chemin fixe, ignore par Git) ;
     - le controle des adresses de l'application (/api/adresses/...) ouvre, en lecture, les adresses https ECRITES dans les fichiers du depot (registre des adresses du Cadre,
       Lexique, chiffres, liens des modules) ; ses seuls fichiers ecrits sont outils/controles/adresses.json et outils/controles/adresses_gardees.json (chemins fixes, ignores par Git) ;
     - EXCEPTION ASSUMEE : « Retrouver le passage » (/api/preuve/verifier) ouvre les adresses https citees dans une reponse d'assistant que Denis a collee, apres son clic ; memes
       garde-fous (site public, sans port ni identifiant, 40 pages au plus, 500 Ko, lecture seule, rien n'est garde ni ecrit) ;
     - EXCEPTION ASSUMEE : « Lire le Journal officiel de la semaine » (/api/jorf/lire, veilleJorf.js) lit, apres un clic de Denis, les archives du Journal officiel que la DILA publie en donnees
       ouvertes (UN seul serveur ecrit dans le code : echanges.dila.gouv.fr/OPENDATA/JORF/, 14 archives au plus, 40 Mo au plus chacune, aucune redirection suivie, tout en memoire : rien n'est ecrit
       sur le disque ni execute) ; il remplace la lecture de Legifrance, que son controle anti-robot interdit ;
     - EXCEPTION ASSUMEE : « Lire cette page » (/api/page/lire, veillePage.js) ouvre, apres un clic de Denis, UNE page publique par demande (adresse https sans port ni identifiant, site prive ou local refuse,
       redirections verifiees une a une, 500 Ko au plus, jamais de contournement d'un controle anti-robot) et rend son texte a l'ecran ; rien n'est garde ni ecrit ;
     - la fin de parcours (/api/fin/etat, veilleFin.js) LIT, sans rien ecrire, UN seul fichier de chemin fixe (modules/comprendre-le-cadre/donnees/fiches-recentes.json) et le journal des modifications
       par le generateur existant, pour dire si les fiches versees apparaissent dans « Ce qui a change recemment » ; aucun acces reseau ;
     - lecture d'UN dossier hors depot : le pont depuis l'outil de prospection (/api/pont/...) lit, en LECTURE SEULE, trois fichiers de noms fixes dans le dossier voisin
       PROSPECTION/donnees/pont (chemin fixe calcule a partir du depot, 1 Mo au plus, aucun autre fichier de PROSPECTION, rien n'est ecrit ni supprime) ;
     - EXCEPTION ASSUMEE : les dates de dernier passage (/api/passages/...) lisent et ecrivent UN seul fichier, outils/passages.json (chemin fixe, cles et dates
       validees, une date ne recule jamais, rien n'est ecrit si le fichier est illisible) ; ce fichier est suivi par Git mais jamais enregistre ni envoye par l'outil ;
     - EXCEPTION ASSUMEE : les taches programmees (/api/taches/...) lisent et ecrivent UN seul fichier, outils/taches_programmees.json (chemin fixe, champs valides, adresses https
       seulement, ecriture atomique, rien n'est ecrit si le fichier est illisible) ; il est suivi par Git mais jamais enregistre ni envoye par l'outil, et l'application ne le lit pas ;
     - EXCEPTION ASSUMEE : les reponses collees dans l'onglet « Travailler avec Claude » (/api/retours/...) s'ecrivent dans outils/retours/AAAA-MM-JJ/<identifiant>.md (jour de
       l'ordinateur, identifiants valides, 400 Ko au plus par reponse, 80 fichiers au plus par jour) ; dossier prive, ignore par Git, jamais envoye ; les reponses des jours precedents sont
       DEPLACEES dans le dossier du jour (jamais perdues d'un jour a l'autre) et, une fois traitees, mises de cote dans outils/retours/_traitees/ (/api/retours/archiver), jamais supprimees ;
     - EXCEPTION ASSUMEE : la prospection des structures (/api/prospection/..., veilleProspection.js) ouvre, en lecture et seulement apres un clic, DEUX sites publics fixes (data.gouv.fr pour
       le fichier ouvert data.inclusion, recherche-entreprises.api.gouv.fr pour verifier les SIRET) ; aucune adresse ne vient de la page ; son seul dossier ecrit est outils/prospection_structures/ (resultat, cache et decisions.json : fiches ecartees ou tranchees par la personne, validees par le code, jamais le registre ni le sas)
       (ignore par Git) ; elle n'ecrit jamais le registre ni le sas ;
     - « La tournee de Claude » (/api/tournee/lire, veilleTournee.js) LIT, sans rien ecrire, les journaux outils/tournees/AAAA-MM-JJ/journal.json (noms de jours valides seulement) ;
     - il N'ECRIT RIEN LUI-MEME (a part ce fichier) et ne construit aucune commande a partir d'une requete : l'ecriture, les verifications et Git sont dans
       veilleDepot.js (« Publier ») et veilleEnvoi.js (lots pour GitHub), sur des listes fermees de destinations. JAMAIS DE PUSH.
   ============================================================ */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { creerDepot } = require('./veilleDepot.js');
const { creerEnvoi } = require('./veilleEnvoi.js');
const { creerGithub } = require('./veilleGithub.js');
const { creerControleSas } = require('./veilleControleSas.js');
const { creerAdresses } = require('./veilleAdresses.js');
const veilleOfficiels = require('./veilleOfficiels.js');
const veillePage = require('./veillePage.js');
const veilleJorf = require('./veilleJorf.js');
const veillePreuveVerif = require('./veillePreuveVerif.js');
const { creerPassages } = require('./veillePassages.js');
const { creerFin } = require('./veilleFin.js');
const { creerTaches } = require('./veilleTaches.js');
const veilleTournee = require('./veilleTournee.js');
const veilleComplements = require('./veilleComplements.js');
const { creerRetours } = require('./veilleRetours.js');
const { creerProspection } = require('./veilleProspection.js');

const DOSSIER = __dirname;
const RACINE_DEPOT = path.resolve(__dirname, '..');
const PORT_DEPART = 8791;
const TAILLE_CORPS_MAX = 6 * 1024 * 1024;
// Seuls fichiers servis : adresse demandee -> nom du fichier dans ce dossier.
const FICHIERS = {
  '/': { nom: 'veille.html', type: 'text/html; charset=utf-8' },
  '/veille.html': { nom: 'veille.html', type: 'text/html; charset=utf-8' },
  '/base_fiches.js': { nom: 'base_fiches.js', type: 'text/javascript; charset=utf-8' },
  '/veilleChargement.js': { nom: 'veilleChargement.js', type: 'text/javascript; charset=utf-8' },
  '/veillePreuve.js': { nom: 'veillePreuve.js', type: 'text/javascript; charset=utf-8' },
  '/veilleRessemblance.js': { nom: 'veilleRessemblance.js', type: 'text/javascript; charset=utf-8' },
  '/veilleTourneeVue.js': { nom: 'veilleTourneeVue.js', type: 'text/javascript; charset=utf-8' }
};
const HOTE_AUTORISE = /^(127\.0\.0\.1|localhost)(:\d{1,5})?$/i;
const ORIGINE_AUTORISEE = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/i;

function repondre(res, code, type, corps, extra) {
  const entetes = Object.assign({
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  }, extra || {});
  res.writeHead(code, entetes);
  res.end(corps);
}
function json(res, code, objet) { repondre(res, code, 'application/json; charset=utf-8', JSON.stringify(objet)); }

// Ouvre une adresse web ou un dossier dans Windows (arguments fixes, jamais une valeur venue d'une requete : l'appelant ne passe que l'adresse du
// serveur ou le dossier de sortie du depot).
function ouvrirParDefaut(cible) {
  try { spawn('cmd.exe', ['/c', 'start', '', cible], { detached: true, stdio: 'ignore' }).unref(); } catch (e) { /* on affiche l'adresse : ouvrez-la a la main */ }
}

function jetonValide(attendu, recu) {
  const a = Buffer.from(String(attendu)), b = Buffer.from(String(recu || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function lireCorps(req, rappel) {
  const morceaux = []; let total = 0, fini = false;
  req.on('data', function (c) {
    if (fini) { return; }
    total += c.length;
    if (total > TAILLE_CORPS_MAX) { fini = true; rappel({ trop: true }); req.destroy(); return; }
    morceaux.push(c);
  });
  req.on('end', function () { if (fini) { return; } fini = true; rappel(null, Buffer.concat(morceaux).toString('utf8')); });
  req.on('error', function () { if (!fini) { fini = true; rappel({ erreur: true }); } });
}

function creerServeur(options) {
  const opt = options || {};
  const racine = opt.racine || RACINE_DEPOT;
  const depot = opt.depot || creerDepot(racine);
  const envoi = opt.envoi || creerEnvoi(racine);
  const github = opt.github || creerGithub(racine);
  const controleSas = opt.controleSas || creerControleSas(racine, depot, { fetch: opt.fetchControle, resoudre: opt.resoudreControle });
  const adresses = opt.adresses || creerAdresses(racine, { fetch: opt.fetchControle, controleSas: controleSas });
  const passages = opt.passages || creerPassages(racine);
  const fin = opt.fin || creerFin(racine);
  const taches = opt.taches || creerTaches(racine);
  const retours = opt.retours || creerRetours(racine);
  const prospection = opt.prospection || creerProspection(racine, { fetch: opt.fetchControle });
  const ouvrir = opt.ouvrir || ouvrirParDefaut;
  const jeton = opt.jeton || crypto.randomBytes(24).toString('hex');
  // Code modifié depuis le lancement (consigne 623, Denis, 27/11/2026 : serveur lancé le 23/11, les fiches « relue » du 27/11 comptées « déjà prises en compte ») :
  // la page est relue à chaque chargement, mais les modules .js restent ceux du lancement. La page le dit alors elle-même, avec la marche à suivre.
  const lanceLe = Date.now();
  function codePerime() {
    if (typeof opt.codePerime === 'function') { return !!opt.codePerime(); }
    try { return fs.readdirSync(DOSSIER).some(function (n) { return /\.js$/.test(n) && fs.statSync(path.join(DOSSIER, n)).mtimeMs > lanceLe; }); } catch (e) { return false; }
  }
  const BANDEAU_PERIME = '<div class="note warn" role="alert" style="margin:.8rem"><span>&#9888;&#65039;</span><span><strong>L\'outil a été mis à jour depuis que vous l\'avez lancé.</strong> Fermez la fenêtre noire, puis relancez « Lancer l\'outil de veille ». Sans cela, certaines propositions de Claude peuvent être mal comptées ou mal affichées.</span></div>';

  // Rend la valeur (ou la promesse) du module au navigateur ; une erreur interne devient une reponse 500 propre.
  function repondreResultat(res, valeur) {
    Promise.resolve(valeur).then(function (r) { json(res, 200, r); }, function (e) { json(res, 500, { ok: false, erreur: 'Erreur interne : ' + (e && e.message) }); });
  }
  function api(req, res, chemin, donnees) {
    switch (chemin) {
      case '/api/publier': {
        const options = { remplacerExistants: !!(donnees && donnees.remplacerExistants) };
        if (donnees && donnees.sansPerte === true) { options.sansPerte = true; }
        const r = depot.publier(donnees && donnees.fichiers, options);
        if (r.ok && donnees && donnees.proposition) { retours.marquerPubliee(donnees.proposition); }
        return repondreResultat(res, r);
      }
      case '/api/tournee/valider': {
        const r = veilleTournee.fermerApresValidation(racine, depot);
        if (r.ok) { depot.enregistrer(['outils/passages.json', 'outils/taches_programmees.json'].filter(function (c) { return fs.existsSync(path.join(racine, c)); }), 'Tournée validée : tâches datées'); }
        return repondreResultat(res, r);
      }
      // Les compléments d'information (consigne 884) : déposés dans « Lire et valider », lus ensuite par la tournée. Dossier privé, rien n'est publié.
      case '/api/compteurs/lister': return repondreResultat(res, { ok: true, compteurs: require('./veilleCompteurs.js').lister(racine) });
      case '/api/complements/lister': return repondreResultat(res, { ok: true, complements: veilleComplements.lister(racine) });
      case '/api/complements/ajouter': {
        const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
        return repondreResultat(res, veilleComplements.ajouter(racine, donnees && donnees.texte, d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())));
      }
      case '/api/complements/retirer': return repondreResultat(res, veilleComplements.retirer(racine, donnees && donnees.id));
      case '/api/ecartes/lister': return repondreResultat(res, depot.listerEcartes());
      case '/api/liens/lister': return repondreResultat(res, depot.listerLiens());
      case '/api/liens/corrections': return repondreResultat(res, depot.listerCorrections());
      case '/api/territoire/lister': return repondreResultat(res, depot.listerTerritoire(donnees && donnees.fichier));
      case '/api/territoire/controler': return repondreResultat(res, depot.controlerTerritoire(donnees && donnees.fichier));
      case '/api/sas/analyser': return repondreResultat(res, depot.analyserLot(donnees && donnees.fichier, donnees && donnees.texte));
      case '/api/sas/lister': return repondreResultat(res, depot.listerSas(donnees && donnees.fichier, !!(donnees && donnees.doublons)));
      // Le pont depuis l'outil de prospection : lecture seule d'un fichier a chemin fixe (veillePont.js), sans les lignes que la veille connait deja.
      case '/api/pont/etat': return repondreResultat(res, depot.etatPont());
      case '/api/pont/lire': return repondreResultat(res, depot.lirePont(donnees && donnees.fichier));
      // Contrôle automatique des cartes du sas des employeurs : la fenêtre n'envoie que des identifiants de cartes ; les adresses viennent des fichiers du sas.
      case '/api/sas/controle/demarrer': return repondreResultat(res, controleSas.demarrer(Object.assign({}, donnees, { genre: 'sas' })));
      case '/api/sas/controle/etat': return repondreResultat(res, controleSas.etat(Object.assign({}, donnees, { genre: 'sas' })));
      // Revérification des fiches PUBLIÉES (même contrôle, mêmes preuves, comparaison avec le dernier contrôle) : lecture seule, rien n'est modifié ni daté.
      // « Retrouver le passage » : l'outil ouvre les pages citees par l'assistant (https public, 40 au plus, lecture seule, rien n'est garde) et rend un verdict par ligne.
      case '/api/passages/lire': return repondreResultat(res, passages.lire());
      case '/api/passages/noter': return repondreResultat(res, passages.noter(donnees));
      // Les tâches programmées (consigne 233) : lecture et actions sur UN seul fichier, outils/taches_programmees.json (veilleTaches.js).
      case '/api/taches/lire': return repondreResultat(res, taches.lire());
      case '/api/tournee/lire': return repondreResultat(res, veilleTournee.lireJournaux(racine));
      case '/api/taches/agir': return repondreResultat(res, taches.agir(donnees));
      // La prospection des structures (consigne 270) : chercher (clic), avancement, dernier résultat (veilleProspection.js).
      case '/api/prospection/chercher': return repondreResultat(res, prospection.chercher(donnees));
      case '/api/prospection/etat': return repondreResultat(res, prospection.etat());
      case '/api/prospection/lire': return repondreResultat(res, prospection.lire());
      case '/api/prospection/decider': return repondreResultat(res, prospection.decider(donnees));
      case '/api/prospection/verifier': return repondreResultat(res, prospection.verifier(donnees));
      case '/api/retours/lister': return repondreResultat(res, retours.lister());
      case '/api/retours/enregistrer': return repondreResultat(res, retours.enregistrer(donnees));
      case '/api/retours/archiver': return repondreResultat(res, retours.archiver());
      // Les propositions que Claude a déposées aujourd'hui (outils/retours/<jour>/propositions/, noms de fichier fermés) : lecture seule.
      case '/api/jorf/lire': return repondreResultat(res, veilleJorf.lire(donnees, { fetch: opt.fetchJorf || opt.fetchControle, aujourdhui: opt.aujourdhui }));
      case '/api/page/lire': return repondreResultat(res, veillePage.lire(donnees, { fetch: opt.fetchControle, resoudre: opt.resoudreControle }));
      case '/api/fin/etat': return repondreResultat(res, fin.etat());
      case '/api/propositions/lister': return repondreResultat(res, retours.propositions());
      case '/api/preuve/verifier': return repondreResultat(res, veillePreuveVerif.verifier(donnees && donnees.lignes, { fetch: opt.fetchControle, resoudre: opt.resoudreControle }));
      // Les adresses de l'application (consigne 92) : ouvre les adresses ECRITES dans les fichiers du depot, en lecture ; ecrit seulement outils/controles/adresses*.json.
      case '/api/adresses/apercu': return repondreResultat(res, adresses.apercu());
      case '/api/adresses/demarrer': return repondreResultat(res, adresses.demarrer(donnees));
      case '/api/adresses/etat': return repondreResultat(res, adresses.etat());
      case '/api/adresses/garder': return repondreResultat(res, adresses.garder(donnees));
      case '/api/adresses/ne-plus-garder': return repondreResultat(res, adresses.nePlusGarder(donnees));
      case '/api/adresses/marquer': return repondreResultat(res, adresses.marquer(donnees));
      case '/api/registre/controle/demarrer': return repondreResultat(res, controleSas.demarrer(Object.assign({}, donnees, { genre: 'registre' })));
      case '/api/registre/controle/mensuel/demarrer': return repondreResultat(res, controleSas.demarrerMensuel());
      case '/api/registre/controle/mensuel/mises-de-cote': return repondreResultat(res, controleSas.demarrerMisesDeCote());
      case '/api/registre/controle/mensuel/etat': return repondreResultat(res, controleSas.bilanMensuel());
      case '/api/registre/controle/mensuel/nouvelle-adresse': return repondreResultat(res, controleSas.nouvelleAdresse(donnees));
      case '/api/registre/controle/numero-verifie': return repondreResultat(res, controleSas.numeroVerifie(donnees));
      // Le tri des numéros (consigne 833) : lecture, puis le clic « tenir pour bons » qui n'écrit que la mention locale, jamais une fiche.
      case '/api/registre/numeros/tri': return repondreResultat(res, controleSas.triNumeros());
      case '/api/registre/numeros/tenir-pour-bons': return repondreResultat(res, controleSas.tenirNumerosPourBons());
      case '/api/registre/controle/mensuel/garder': return repondreResultat(res, controleSas.garderTelleQuelle(donnees));
      case '/api/registre/controle/mensuel/ne-plus-garder': return repondreResultat(res, controleSas.nePlusGarderTelleQuelle(donnees));
      case '/api/registre/controle/etat': return repondreResultat(res, controleSas.etat(Object.assign({}, donnees, { genre: 'registre' })));
      // Magasins officiels d'une enseigne (fichier local ecrit par Claude apres lecture des pages officielles) : lecture seule, rien n'est ecrit.
      case '/api/sas/officiels': return repondreResultat(res, opt.officiels ? opt.officiels() : veilleOfficiels.lire(racine));
      case '/api/fiches/lister': return repondreResultat(res, depot.listerFiches());
      // Le Lexique (data/lexique.js lu comme du texte) : la liste des mots, et les controles d'un mot pendant la saisie. Lecture seule : l'ecriture passe par /api/publier.
      case '/api/lexique/lister': return repondreResultat(res, depot.listerMots());
      case '/api/lexique/verifier': return repondreResultat(res, depot.verifierMotLexique(donnees));
      case '/api/lexique/liste': return repondreResultat(res, depot.listerListe());
      case '/api/lexique/idees': return repondreResultat(res, depot.idees());
      case '/api/lexique/chercher': return repondreResultat(res, depot.chercherMot(donnees));
      case '/api/lexique/verification-prompt': return repondreResultat(res, depot.promptVerificationChiffres(donnees));
      case '/api/lexique/verification-lire': return repondreResultat(res, depot.lireVerificationChiffres(donnees));
      case '/api/lexique/recherches': return repondreResultat(res, depot.recherchesSansResultat(donnees));
      case '/api/lexique/proposer': return repondreResultat(res, depot.proposerMot(donnees));
      case '/api/fiches/historique': return repondreResultat(res, depot.listerHistorique());
      case '/api/chiffres/lister': return repondreResultat(res, depot.listerChiffres());
      case '/api/chiffres/verifier': return repondreResultat(res, depot.verifierChiffres(donnees && donnees.fichier, donnees && donnees.demande));
      case '/api/chiffres/lire': return repondreResultat(res, depot.lireChiffres(donnees && donnees.fichier));
      case '/api/chiffres/appuis': return repondreResultat(res, depot.controlerAppuis(donnees && donnees.fichier));
      case '/api/chiffres/appuis-relu': return repondreResultat(res, depot.relireAppuis(donnees && donnees.fichier, donnees && donnees.texte));
      case '/api/fiches/lire': return repondreResultat(res, depot.lireFiche(donnees && donnees.rayon, donnees && donnees.id));
      case '/api/fichessas/lister': return repondreResultat(res, depot.listerFichesSas());
      case '/api/fichessas/lire': return repondreResultat(res, depot.lireReponseFichesSas(donnees));
      case '/api/fichessas/prev': return repondreResultat(res, depot.marquerPrevFichesSas(donnees));
      case '/api/fichessas/prompt': return repondreResultat(res, depot.promptFicheSas(donnees));
      case '/api/changements/lister': return repondreResultat(res, depot.listerChangements());
      case '/api/changements/prompt': return repondreResultat(res, depot.promptChangement(donnees));
      case '/api/verification/prompt': return repondreResultat(res, depot.promptVerification(donnees));
      case '/api/verification/lire': return repondreResultat(res, depot.lireVerification(donnees));
      case '/api/changements/lire': return repondreResultat(res, depot.lireReponseChangement(donnees));
      case '/api/changements/prompt-texte': return repondreResultat(res, depot.promptTexteComplet(donnees));
      case '/api/changements/lire-texte': return repondreResultat(res, depot.lireTexteCompletChangement(donnees));
      case '/api/annuler': return repondreResultat(res, depot.annuler());
      case '/api/depot/reprendre': return repondreResultat(res, depot.reprendre(donnees && donnees.action));
      case '/api/depot/etat': return repondreResultat(res, Object.assign({ ok: true }, depot.etat()));
      case '/api/envoi/etat': return repondreResultat(res, envoi.etat(donnees && donnees.depuis));
      case '/api/envoi/preparer': return repondreResultat(res, envoi.preparer(donnees && donnees.depuis));
      case '/api/envoi/marquer': return repondreResultat(res, envoi.marquerEnvoye());
      case '/api/envoi/ouvrir': ouvrir(envoi.dossier()); return json(res, 200, { ok: true });
      // Envoi direct sur GitHub : le jeton entre par /api/github/config et ne ressort JAMAIS (seulement ses 4 derniers caracteres).
      case '/api/github/etat': return repondreResultat(res, github.etatConfig());
      case '/api/github/config': return repondreResultat(res, github.ecrireConfig(donnees));
      case '/api/github/tester': return repondreResultat(res, github.tester());
      case '/api/github/comparer': return repondreResultat(res, github.comparer(donnees && donnees.groupes));
      case '/api/github/envoyer': {
        // Tout est parti (aucune partie ecartee) : on le note, sinon « Il reste a envoyer » garderait ces fichiers.
        const partie = donnees && donnees.groupes && donnees.groupes.length && donnees.groupes.length < 4;
        return repondreResultat(res, Promise.resolve(github.envoyer(donnees && donnees.groupes, donnees && donnees.message, !!(donnees && donnees.confirmerTerritoire))).then(function (r) { if (r && r.ok && !r.rien && !partie) { envoi.marquerEnvoye(); } return r; }));
      }
      default: return json(res, 404, { ok: false, erreur: 'Introuvable.' });   // l'écran (appeler, veille.html) traduit ce mot : un serveur plus ancien que la page ne connaît pas la fonction
    }
  }

  function gestionnaire(req, res) {
    if (!HOTE_AUTORISE.test(String(req.headers.host || ''))) {
      return repondre(res, 403, 'text/plain; charset=utf-8', 'Adresse refusee.');
    }
    const chemin = String(req.url || '/').split('?')[0].split('#')[0];
    if (req.method === 'POST') {
      if (chemin.indexOf('/api/') !== 0) { return repondre(res, 405, 'text/plain; charset=utf-8', 'Methode non autorisee.', { Allow: 'GET, HEAD' }); }
      const origine = req.headers.origin;
      if (origine !== undefined && !ORIGINE_AUTORISEE.test(String(origine))) { return json(res, 403, { ok: false, erreur: 'Origine refusee.' }); }
      if (!jetonValide(jeton, req.headers['x-veille-jeton'])) { return json(res, 403, { ok: false, erreur: 'Jeton absent ou invalide : rechargez la page depuis le lanceur.' }); }
      if (!/^application\/json(\s*;|$)/i.test(String(req.headers['content-type'] || ''))) { return json(res, 415, { ok: false, erreur: 'Format attendu : JSON.' }); }
      return lireCorps(req, function (erreur, texte) {
        if (erreur) { return json(res, erreur.trop ? 413 : 400, { ok: false, erreur: erreur.trop ? 'Envoi trop volumineux.' : 'Requete illisible.' }); }
        let donnees = {};
        if (texte.trim()) { try { donnees = JSON.parse(texte); } catch (e) { return json(res, 400, { ok: false, erreur: 'JSON invalide.' }); } }
        try { api(req, res, chemin, donnees); } catch (e) { json(res, 500, { ok: false, erreur: 'Erreur interne : ' + (e && e.message) }); }
      });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return repondre(res, 405, 'text/plain; charset=utf-8', 'Methode non autorisee.', { Allow: 'GET, HEAD' });
    }
    // Seul le chemin compte : la requete (apres « ? ») est ignoree, aucune partie de l'adresse n'est jamais utilisee pour construire un chemin de fichier.
    if (chemin === '/api/etat') {
      return json(res, 200, { serveur: true, version: 2 });
    }
    const f = Object.prototype.hasOwnProperty.call(FICHIERS, chemin) ? FICHIERS[chemin] : null;
    if (!f) { return repondre(res, 404, 'text/plain; charset=utf-8', 'Introuvable.'); }
    fs.readFile(path.join(DOSSIER, f.nom), function (erreur, contenu) {
      if (erreur) { return repondre(res, 500, 'text/plain; charset=utf-8', 'Fichier illisible : ' + f.nom); }
      let corps = contenu;
      if (f.nom === 'veille.html') {
        // Le jeton est ecrit dans la page : seule la page servie par ce serveur le connait (un autre site ne peut pas la lire).
        let page = contenu.toString('utf8').replace('<head>', '<head><meta name="veille-jeton" content="' + jeton + '">');
        if (codePerime()) { page = page.replace(/^<body>/m, function () { return '<body>' + BANDEAU_PERIME; }); }
        corps = Buffer.from(page, 'utf8');
      }
      repondre(res, 200, f.type, req.method === 'HEAD' ? '' : corps);
    });
  }

  const serveur = http.createServer(gestionnaire);
  serveur.jetonDeLancement = jeton;
  return serveur;
}

// Ecoute sur 127.0.0.1 seulement ; si le port est pris, essaie les suivants (10 essais au plus). port 0 = port libre choisi par le systeme (essais).
function demarrer(port, rappel, essaisRestants, options) {
  const serveur = creerServeur(options);
  const restants = (essaisRestants === undefined) ? 10 : essaisRestants;
  serveur.once('error', function (erreur) {
    if (erreur && erreur.code === 'EADDRINUSE' && restants > 0 && port !== 0) { demarrer(port + 1, rappel, restants - 1, options); } else { rappel(erreur); }
  });
  serveur.listen(port, '127.0.0.1', function () { rappel(null, serveur); });
}

if (require.main === module) {
  demarrer(PORT_DEPART, function (erreur, serveur) {
    if (erreur) {
      console.log('');
      console.log('Impossible de demarrer le serveur local : ' + (erreur.message || erreur));
      console.log('Fermez cette fenetre et reessayez. Si cela recommence, prevenez Claude.');
      process.exit(1);
    }
    const adresse = 'http://127.0.0.1:' + serveur.address().port + '/veille.html';
    console.log('');
    console.log('L\'outil de veille est lance sur cet ordinateur.');
    console.log('Adresse : ' + adresse);
    console.log('');
    console.log('Il s\'ouvre dans votre navigateur. Pour l\'arreter, fermez cette fenetre.');
    ouvrirParDefaut(adresse);
  });
}

module.exports = { creerServeur: creerServeur, demarrer: demarrer, FICHIERS: FICHIERS };
