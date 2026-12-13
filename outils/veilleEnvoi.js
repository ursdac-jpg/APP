/* ============================================================
   veilleEnvoi.js  --  preparer les fichiers a envoyer sur GitHub (site web, « Upload files », 100 fichiers au plus a la fois)
   ------------------------------------------------------------
   Utilise par outils/serveur_veille.js. Aucune dependance. NE FAIT JAMAIS DE PUSH et ne contacte aucun site : il fabrique un dossier
   « A_envoyer_sur_GitHub » (ignore par Git) contenant UNIQUEMENT les fichiers modifies depuis le dernier envoi, ranges exactement comme
   dans le depot (modules/comprendre-le-cadre/contenu/emploi/..., modules/comprendre-les-chiffres/..., data/lexique.js...), en lots de 100
   fichiers au plus. En glissant un lot dans GitHub, les fichiers portant le meme nom au meme endroit sont remplaces ; les autres ne sont pas touches.
   Le « dernier envoi » est memorise par une etiquette Git LOCALE (envoye-github), posee quand Denis clique « J'ai tout envoye ».
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const NOM_DOSSIER = 'A_envoyer_sur_GitHub';
const ETIQUETTE = 'envoye-github';
const TAILLE_LOT = 100;
const TAILLE_MAX_FICHIER = 25 * 1024 * 1024;   // limite de GitHub pour un fichier envoye par le site web
const RE_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function git(racine, args, binaire) {
  const env = Object.assign({}, process.env); delete env.NODE_TEST_CONTEXT;
  const r = spawnSync('git', args, { cwd: racine, env: env, encoding: binaire ? 'buffer' : 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
  return { code: (r.status === null ? -1 : r.status), sortie: binaire ? r.stdout : String(r.stdout || ''), erreur: String(r.stderr || '') };
}

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dateFr(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? (m[3] + '/' + m[2] + '/' + m[1]) : ''; }

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Les cartes d'un mois de « Ce qui a changé » : { titre: texte }.
function cartesDe(texte) {
  const m = {};
  String(texte || '').replace(/\r\n/g, '\n').split(/^### /m).slice(1).forEach(function (b) { const lignes = b.split(/^## /m)[0].split('\n'); m[lignes[0].trim()] = lignes.slice(1).join('\n').trim(); });
  return m;
}
// Les cartes nouvelles ou modifiées depuis la version en ligne, en quelques lignes chacune.
function cartesEcrites(avant, apres) {
  const vieux = cartesDe(avant), neufs = cartesDe(apres);
  return Object.keys(neufs).filter(function (t) { return vieux[t] !== neufs[t]; }).map(function (t) {
    const ligne = function (cle) { const x = new RegExp('^' + cle + ' : (.+)$', 'm').exec(neufs[t]); return x ? x[1] : ''; };
    return [(vieux[t] === undefined ? 'Nouvelle : ' : 'Complétée : ') + t, ligne('Statut') && 'Statut : ' + ligne('Statut'), ligne('Ce qui change')].filter(Boolean).join('\n');
  }).join('\n\n').replace(/(\d{4})-(\d{2})-(\d{2})/g, '$3/$2/$1');
}

// Les lignes de chiffres nouvelles ou changées depuis la version en ligne (sans l'en-tête technique).
const NOMS_EUROPE = { 'europe-eurostat.md': 'Les pays d’Europe : salaires et prix', 'europe-economie-eurostat.md': 'Les pays d’Europe : économie et emploi' };
function chiffresEcrits(avant, apres) {
  const corps = function (t) { return String(t || '').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n'); };
  const vieux = new Set(corps(avant));
  // Chaque ligne changée est précédée de son titre de partie (le pays, la section) : sinon le chiffre ne dit rien.
  const neuves = []; let titre = '', dit = '';
  corps(apres).forEach(function (l) {
    const estTitre = /^#+ /.test(l);
    if (estTitre) { titre = l; }
    if (vieux.has(l) || !/[A-Za-zÀ-ÿ0-9]/.test(l) || /^(verifie_le|publie_le)\b/.test(l.trim())) { return; }
    if (!estTitre && titre && titre !== dit) { neuves.push(titre); }
    dit = titre; neuves.push(l);
  });
  return neuves.join('\n').replace(/^#+ |\*\*/gm, '').replace(/^([a-z_]+): /gm, function (m, cle) { return cle.charAt(0).toUpperCase() + cle.slice(1).replace(/_/g, ' ') + ' : '; }).replace(/(\d{4})-(\d{2})-(\d{2})/g, '$3/$2/$1').trim().slice(0, 4000)
    || 'Seules la date de vérification et les sources ont changé.';
}

// Ce qui est écrit dans l'application mais pas encore en ligne, avec des titres lisibles (écran « Lire et valider », consigne 880).
// fichiers : les chemins à envoyer ; ancien(chemin) : son texte en ligne (null s'il n'y est pas) ; lire(chemin) : son texte d'aujourd'hui.
function ecritsDe(fichiers, ancien, lire) {
  const l = [];
  let lexique = false, registres = false;
  (fichiers || []).forEach(function (c) {
    const avant = ancien(c), genre = avant === null ? 'neuf' : 'maj';
    let m = /^modules\/comprendre-le-cadre\/contenu\/balayage\/(\d{4})-(\d{2})\.md$/.exec(c);
    if (m) { l.push({ type: 'changements', genre: genre, titre: 'Ce qui a changé : ' + MOIS[+m[2] - 1] + ' ' + m[1], texte: cartesEcrites(avant, lire(c)) }); return; }
    if (/^modules\/comprendre-le-cadre\/contenu\/[a-z-]+\/(?!README\.md$)[a-z0-9-]+\.md$/.test(c)) {
      const brut = lire(c).replace(/\r\n/g, '\n'), t = /^titre:\s*"?(.+?)"?\s*$/m.exec(brut);
      l.push({ type: 'fiches', genre: genre, titre: (t ? t[1] : c.split('/').pop()) + (/^abandonne_le:/m.test(brut) ? ' (abandonné)' : ''), texte: brut.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^#+ |\*\*/gm, '').trim().slice(0, 6000) }); return;
    }
    if (/^modules\/comprendre-les-chiffres\/contenu\/[^/]+\.md$/.test(c)) {
      const n = c.split('/').pop(), h = /^#\s+(.+?)\s*$/m.exec(lire(c)) || /^titre:\s*"?(.+?)"?\s*$/m.exec(lire(c));
      l.push({ type: 'chiffres', genre: genre, titre: NOMS_EUROPE[n] || (h ? h[1] : 'Chiffres : ' + n.replace(/\.md$/, '')), texte: chiffresEcrits(avant, lire(c)) }); return;
    }
    if (c === 'data/lexique.js') { lexique = true; }
    if (/^modules\/mon-territoire\/contenu\//.test(c)) { registres = true; }
  });
  if (lexique) { l.push({ type: 'mots', genre: 'maj', titre: 'Les mots du Lexique' }); }
  if (registres) { l.push({ type: 'qui', genre: 'maj', titre: 'Employeurs et structures (liens et adresses)' }); }
  const ordre = ['fiches', 'changements', 'chiffres', 'mots', 'qui'];
  return l.sort(function (a, b) { return ordre.indexOf(a.type) - ordre.indexOf(b.type) || (a.genre === b.genre ? 0 : a.genre === 'neuf' ? -1 : 1); });
}

function creerEnvoi(racine) {
  const sortie = path.join(path.resolve(racine), NOM_DOSSIER);

  function etiquette() {
    const r = git(racine, ['rev-parse', '-q', '--verify', 'refs/tags/' + ETIQUETTE + '^{commit}']);
    if (r.code !== 0 || !r.sortie.trim()) { return null; }
    const hash = r.sortie.trim();
    const d = git(racine, ['show', '-s', '--format=%cI', hash]);
    return { hash: hash, date: d.sortie.trim() };
  }

  // La version qui est en ligne, telle que cet ordinateur la connait (mise a jour par chaque envoi ou lecture de GitHub par Git).
  function enLigne() {
    const r = git(racine, ['rev-parse', '-q', '--verify', 'refs/remotes/origin/main^{commit}']);
    if (r.code !== 0 || !r.sortie.trim()) { return null; }
    const hash = r.sortie.trim();
    return { hash: hash, date: git(racine, ['show', '-s', '--format=%cI', hash]).sortie.trim() };
  }

  // Les fichiers qui different entre une version et la version enregistree ici.
  function differents(hash) {
    const r = git(racine, ['diff', '--name-status', '--no-renames', '-z', hash, 'HEAD']);
    if (r.code !== 0) { return { erreur: 'Git n\'a pas pu comparer les versions : ' + r.erreur.trim() }; }
    const jetons = r.sortie.split('\u0000').filter(function (x) { return x !== ''; }), envoi = [], supprime = [];
    for (let i = 0; i + 1 < jetons.length; i += 2) { (jetons[i].charAt(0) === 'D' ? supprime : envoi).push(jetons[i + 1]); }
    return { envoi: envoi, supprime: supprime };
  }

  // Quel est le point de depart ? { hash|null, origine: 'en-ligne'|'etiquette'|'date'|'tout', date? }
  function pointDeDepart(depuis) {
    const l = enLigne();
    if (l) { return { hash: l.hash, origine: 'en-ligne', date: l.date }; }
    const e = etiquette();
    if (e) { return { hash: e.hash, origine: 'etiquette', date: e.date }; }
    if (depuis) {
      if (!RE_DATE.test(String(depuis))) { return { erreur: 'Date invalide (attendu AAAA-MM-JJ).' }; }
      const r = git(racine, ['rev-list', '-1', '--before=' + depuis + ' 23:59:59', 'HEAD']);
      if (r.code === 0 && r.sortie.trim()) { return { hash: r.sortie.trim(), origine: 'date', date: depuis }; }
    }
    return { hash: null, origine: 'tout' };
  }

  // Liste des fichiers a envoyer et a supprimer, sans rien ecrire.
  function prevoir(depuis) {
    const depart = pointDeDepart(depuis);
    if (depart.erreur) { return { ok: false, erreur: depart.erreur }; }
    let aEnvoyer = [], aSupprimer = [];
    if (depart.hash) {
      const d = differents(depart.hash);
      if (d.erreur) { return { ok: false, erreur: d.erreur }; }
      aEnvoyer = d.envoi; aSupprimer = d.supprime;
      // Envoye aussi par les lots ou le bouton de l'outil (etiquette posee) : un fichier identique a cette version-la est deja en ligne.
      const e = depart.origine === 'en-ligne' ? etiquette() : null, t = e ? differents(e.hash) : null;
      if (t && !t.erreur) {
        aEnvoyer = aEnvoyer.filter(function (c) { return t.envoi.indexOf(c) !== -1; });
        aSupprimer = aSupprimer.filter(function (c) { return t.supprime.indexOf(c) !== -1; });
      }
    } else {
      const r = git(racine, ['ls-files', '-z']);
      if (r.code !== 0) { return { ok: false, erreur: 'Git n\'a pas pu lister les fichiers : ' + r.erreur.trim() }; }
      aEnvoyer = r.sortie.split('\u0000').filter(function (x) { return x !== ''; });
    }
    const exclus = function (c) { return c === NOM_DOSSIER || c.indexOf(NOM_DOSSIER + '/') === 0; };
    aEnvoyer = aEnvoyer.filter(function (c) { return !exclus(c); }).sort();
    aSupprimer = aSupprimer.filter(function (c) { return !exclus(c); }).sort();
    const st = git(racine, ['status', '--porcelain']);
    return {
      ok: true, depart: depart, aEnvoyer: aEnvoyer, aSupprimer: aSupprimer,
      lots: Math.ceil(aEnvoyer.length / TAILLE_LOT),
      modificationsNonEnregistrees: st.code === 0 ? st.sortie.split('\n').filter(Boolean).length : 0
    };
  }

  function cheminSur(c) {
    return c && typeof c === 'string' && c.indexOf('\u0000') === -1 && !path.isAbsolute(c) && c.split('/').indexOf('..') === -1 && c.split('\\').indexOf('..') === -1;
  }

  function viderSortie() {
    if (path.resolve(sortie) !== path.join(path.resolve(racine), NOM_DOSSIER)) { throw new Error('dossier de sortie inattendu'); }
    fs.rmSync(sortie, { recursive: true, force: true });
    fs.mkdirSync(sortie, { recursive: true });
  }

  function preparer(depuis) {
    const p = prevoir(depuis);
    if (!p.ok) { return p; }
    const sales = {};
    const st = git(racine, ['status', '--porcelain', '-z']);
    if (st.code === 0) { st.sortie.split('\u0000').filter(Boolean).forEach(function (l) { sales[l.slice(3)] = true; }); }
    viderSortie();
    const tropGros = [], ignores = [];
    const aCopier = [];
    p.aEnvoyer.forEach(function (c) {
      if (!cheminSur(c)) { ignores.push(c); return; }
      let taille = 0;
      try { taille = fs.statSync(path.join(racine, c)).size; } catch (e) { taille = -1; }
      if (taille > TAILLE_MAX_FICHIER) { tropGros.push(c); return; }
      aCopier.push(c);
    });
    const nbLots = Math.ceil(aCopier.length / TAILLE_LOT);
    const largeur = String(nbLots).length < 2 ? 2 : String(nbLots).length;
    const noms = [];
    for (let k = 0; k < nbLots; k++) {
      const nomLot = 'lot-' + String(k + 1).padStart(largeur, '0');
      noms.push(nomLot);
      aCopier.slice(k * TAILLE_LOT, (k + 1) * TAILLE_LOT).forEach(function (c) {
        const dest = path.join(sortie, nomLot, ...c.split('/'));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (sales[c]) {
          // Fichier en cours de travail dans le depot : on envoie la version ENREGISTREE (jamais un brouillon).
          const b = git(racine, ['show', 'HEAD:' + c], true);
          if (b.code === 0) { fs.writeFileSync(dest, b.sortie); } else { ignores.push(c); }
        } else {
          fs.copyFileSync(path.join(racine, c), dest);
        }
      });
    }
    if (p.aSupprimer.length) {
      fs.writeFileSync(path.join(sortie, 'A_SUPPRIMER_sur_GitHub.txt'),
        ['Ces fichiers n\'existent plus dans votre dossier. Supprimez-les sur GitHub (ouvrez le fichier, trois points en haut a droite, « Delete file »), apres avoir envoye les lots.', ''].concat(p.aSupprimer).join('\r\n') + '\r\n', 'utf8');
    }
    const quand = p.depart.origine === 'tout' ? 'depuis le tout debut (aucun envoi precedent connu)'
      : p.depart.origine === 'en-ligne' ? 'qui ne sont pas encore en ligne'
      : (p.depart.origine === 'etiquette' ? 'depuis votre dernier envoi du ' + dateFr(p.depart.date) : 'depuis le ' + dateFr(depuis));
    const lignes = [
      'ENVOI SUR GITHUB : MODE D\'EMPLOI',
      '',
      'Prepare automatiquement. ' + aCopier.length + ' fichier' + (aCopier.length > 1 ? 's' : '') + ' modifie' + (aCopier.length > 1 ? 's' : '') + ' ' + quand + ', en ' + nbLots + ' lot' + (nbLots > 1 ? 's' : '') + ' de ' + TAILLE_LOT + ' fichiers au plus.',
      'Les fichiers qui n\'ont pas change ne sont PAS dans ces lots : sur GitHub, ils restent tels quels.',
      '',
      '1. Ouvrez votre depot sur GitHub, bouton « Add file » puis « Upload files ».',
      '2. Sur cet ordinateur, ouvrez le dossier « ' + (noms[0] || 'lot-01') + ' » (dans ce dossier). Selectionnez TOUT son contenu (Ctrl + A) et glissez-le dans la page GitHub.',
      '   Les dossiers sont deja ranges comme dans le depot : GitHub remplace les fichiers qui portent le meme nom au meme endroit et ne touche pas aux autres.',
      '3. Ecrivez un message (par exemple « Mise a jour du contenu ») puis cliquez « Commit changes ».',
      '4. Recommencez avec le lot suivant, jusqu\'au dernier.',
      p.aSupprimer.length ? '5. Le fichier A_SUPPRIMER_sur_GitHub.txt liste ' + p.aSupprimer.length + ' fichier' + (p.aSupprimer.length > 1 ? 's' : '') + ' a supprimer sur GitHub.' : '5. Aucun fichier a supprimer.',
      '6. Quand tout est envoye : dans l\'outil de veille, cliquez « J\'ai tout envoye », pour que le prochain envoi ne contienne que les nouveautes.'
    ];
    if (tropGros.length) { lignes.push('', 'ATTENTION : ces fichiers depassent 25 Mo, GitHub les refuse par le site web : ' + tropGros.join(', ')); }
    fs.writeFileSync(path.join(sortie, 'LISEZ-MOI.txt'), lignes.join('\r\n') + '\r\n', 'utf8');
    return {
      ok: true, nbFichiers: aCopier.length, nbLots: nbLots, lots: noms, supprimes: p.aSupprimer, tropGros: tropGros, ignores: ignores,
      depart: p.depart, dossier: sortie, modificationsNonEnregistrees: p.modificationsNonEnregistrees
    };
  }

  // « J'ai tout envoye » : le prochain envoi ne contiendra que ce qui change apres maintenant.
  function marquerEnvoye() {
    const r = git(racine, ['tag', '-f', ETIQUETTE, 'HEAD']);
    if (r.code !== 0) { return { ok: false, erreur: 'Git n\'a pas pu noter l\'envoi : ' + r.erreur.trim() }; }
    const h = git(racine, ['rev-parse', 'HEAD']).sortie.trim();
    return { ok: true, commit: h.slice(0, 8) };
  }

  function etat(depuis) {
    const p = prevoir(depuis);
    if (!p.ok) { return p; }
    const suivis = git(racine, ['ls-files', '-z']).sortie.split('\u0000').filter(function (x) { return x !== '' && x.indexOf(NOM_DOSSIER + '/') !== 0; }).length;
    const ecrits = p.depart.hash ? ecritsDe(p.aEnvoyer,
      function (c) { const r = git(racine, ['show', p.depart.hash + ':' + c]); return r.code === 0 ? r.sortie : null; },
      function (c) { try { return fs.readFileSync(path.join(racine, c), 'utf8'); } catch (e) { return ''; } }) : [];
    return { ok: true, ecrits: ecrits, depart: p.depart, nbEnLigne: p.depart.hash ? Math.max(0, suivis - p.aEnvoyer.length) : 0, fichiers: p.aEnvoyer, supprimes: p.aSupprimer, nbFichiers: p.aEnvoyer.length, nbLots: p.lots, nbSupprimes: p.aSupprimer.length, modificationsNonEnregistrees: p.modificationsNonEnregistrees, dossier: sortie, existe: fs.existsSync(sortie) };
  }

  return { etat: etat, preparer: preparer, marquerEnvoye: marquerEnvoye, dossier: function () { return sortie; } };
}

module.exports = { creerEnvoi: creerEnvoi, ecritsDe: ecritsDe, NOM_DOSSIER: NOM_DOSSIER, ETIQUETTE: ETIQUETTE, TAILLE_LOT: TAILLE_LOT };
