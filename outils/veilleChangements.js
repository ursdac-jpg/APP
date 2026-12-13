/* ============================================================
   veilleChangements.js  --  le « sas des changements » : les changements du balayage trimestriel, valides UN PAR UN avant d'etre publies
   ------------------------------------------------------------
   Utilise par outils/veilleDepot.js. Aucune dependance.
   Regle (decision de Denis, 2026-10-15) : rien n'est publie dans le digest « Ce qui a change recemment » sans validation. Tout ce que le balayage
   ramene est range dans un fichier que l'APPLICATION NE LIT JAMAIS (outils/sas/changements.sas.txt) ; un changement ne devient public que quand
   la personne a ouvert la source, rempli ce qui manquait et clique « C'est bon ». Il entre alors dans contenu/balayage/<mois>.md avec la ligne
   « Verifie le : <date du jour> » (marque verte dans l'application). Une information « a verifier » ne peut JAMAIS etre validee.
   Format du sas (une ligne = un changement, colonnes separees par « | ») :
     id | mois | domaine | intitule | nature | en_vigueur | concerne | ce_qui_change | source_titre | source_url | origine | periode | fiche_liee | detail
   fiche_liee (facultatif, consigne 425) : « rayon/identifiant » de la fiche qui developpe ce changement ; detail (facultatif, consigne 426) : le texte complet lu dans
   « Lire plus d'informations », un element par « ¶ » (« # » intertitre, « > libelle = valeur » rappel, « ! » note datee, rien = paragraphe). Les sas ecrits avant (12 colonnes) restent lisibles.
   origine : « balayage » (propose par l'assistant) ou « reprise » (deja publie avant la regle, a reconfirmer).
   ============================================================ */
'use strict';
const crypto = require('crypto');
const ecartes = require('./veilleEcartes.js');
const CHEMIN_SAS = 'outils/sas/changements.sas.txt';
const DOSSIER_DIGESTS = 'modules/comprendre-le-cadre/contenu/balayage';
const COLONNES = ['id', 'mois', 'domaine', 'intitule', 'nature', 'en_vigueur', 'concerne', 'ce_qui_change', 'source_titre', 'source_url', 'origine', 'periode', 'fiche_liee', 'detail'];
const NB_COLONNES_ANCIENNES = 12;   // un sas ecrit avant « fiche_liee » et « detail » reste lisible
const LONGUEUR_MAX_DETAIL = 3000, LONGUEUR_MAX_ELEMENT_DETAIL = 700;
const RE_FICHE_LIEE = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
// Mots qui n'ont rien a faire dans un texte lu par les personnes : le mot « IA » et les noms des assistants en ligne.
const MOTS_INTERDITS_PUBLIC = /\bIA\b|ChatGPT|Perplexity|Claude|Gemini|Copilot|Mistral|OpenAI|Anthropic/i;
const RE_MOIS = /^\d{4}-(0[1-9]|1[0-2])$/;
const RE_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIRET_LONG = new RegExp(String.fromCharCode(0x2013) + '|' + String.fromCharCode(0x2014));
const EN_TETE = ['# Sas des changements : changements du balayage PROPOSES, pas encore verifies. L\'application NE LIT PAS ce fichier.',
  '# Format : id | mois | domaine | intitule | nature | en_vigueur | concerne | ce_qui_change | source_titre | source_url | origine | periode | fiche_liee | detail',
  '# Un changement sort d\'ici quand il est valide (outil de veille, bouton « C\'est bon ») : il entre alors dans contenu/balayage/<mois>.md avec « Verifie le ».', ''].join('\n');

function finDeLigne(texte) { return String(texte).indexOf('\r\n') !== -1 ? '\r\n' : '\n'; }
function normaliser(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function nettoyerChamp(s) { return String(s === undefined || s === null ? '' : s).replace(/\|/g, '/').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim(); }
// Identifiant stable : le trimestre + l'intitule (tronque) + une courte empreinte du domaine et de l'intitule complets. Deux intitules qui commencent
// pareil, ou le meme intitule dans deux domaines (cas reel : « Annonce, pas encore en vigueur »), restent distincts.
function identifiant(mois, domaine, intitule) {
  const base = normaliser(intitule).replace(/ /g, '-');
  const empreinte = crypto.createHash('sha1').update(normaliser(domaine) + '|' + normaliser(intitule)).digest('hex').slice(0, 6);
  return String(mois) + '-' + base.slice(0, 60).replace(/-+$/, '') + '-' + empreinte;
}
function aVerifier(s) { return /à vérifier|a verifier|à confirmer|a confirmer/i.test(String(s || '')); }

// ---------- le fichier du sas ----------
function parserSas(texte) {
  const lignes = [];
  String(texte || '').split(/\r?\n/).forEach(function (brut) {
    const l = brut.trim();
    if (!l || l.charAt(0) === '#') { return; }
    const c = l.split('|').map(function (x) { return x.trim(); });
    if (c.length < NB_COLONNES_ANCIENNES) { return; }
    const v = {}; COLONNES.forEach(function (nom, i) { v[nom] = c[i] || ''; });
    lignes.push(v);
  });
  return lignes;
}
function formaterLigne(v) {
  return COLONNES.map(function (nom) { return nettoyerChamp(v[nom]); }).join(' | ');
}
function ecrireSas(lignes, fin) {
  return (EN_TETE + lignes.map(formaterLigne).join('\n') + '\n').replace(/\n/g, fin || '\n');
}

// Les elements du texte complet : « un element ¶ un element ». Rend la liste des elements non vides.
function elementsDuDetail(detail) {
  return String(detail || '').split('¶').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
}

// Lie une fiche a un changement DEJA publie (consigne 426, second temps) : insere ou remplace la ligne « Fiche liée : rayon/identifiant » juste apres « Ce qui change »,
// SANS toucher au reste du changement (la date « Vérifié le » n'est pas renouvelee : on n'a rien reverifie). Rend { ok, texte } ou { ok: false, erreur }.
function lierFicheDansDigest(texteDigest, domaine, intitule, ref) {
  const r = String(ref || '').trim();
  if (!RE_FICHE_LIEE.test(r)) { return { ok: false, erreur: 'La fiche liee s\'ecrit « rayon/identifiant ».' }; }
  const texte = String(texteDigest || ''), fin = finDeLigne(texte), lignes = texte.split(/\r?\n/);
  const cleDomaine = normaliser(domaine), cleItem = normaliser(intitule);
  let dom = '', debut = -1;
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i];
    if (/^##\s+/.test(l) && !/^###/.test(l)) { dom = normaliser(l.replace(/^##\s+/, '')); continue; }
    if (/^###\s+/.test(l) && dom === cleDomaine && normaliser(l.replace(/^###\s+/, '')) === cleItem) { debut = i; break; }
  }
  if (debut < 0) { return { ok: false, erreur: 'Changement introuvable dans le digest (« ' + String(intitule).slice(0, 60) + ' »).' }; }
  let fin2 = debut + 1;
  while (fin2 < lignes.length && !/^##/.test(lignes[fin2])) { fin2++; }
  const bloc = lignes.slice(debut, fin2).filter(function (l) { return !/^Fiche li[ée]e\s*:/.test(l); });
  const k = bloc.findIndex(function (l) { return /^Ce qui change\s*:/.test(l); });
  if (k < 0) { return { ok: false, erreur: 'Le changement n\'a pas de ligne « Ce qui change ».' }; }
  bloc.splice(k + 1, 0, 'Fiche liée : ' + r);
  return { ok: true, texte: lignes.slice(0, debut).concat(bloc, lignes.slice(fin2)).join(fin) };
}

// ---------- controle d'un changement avant publication ----------
// Rend la liste des problemes (vide = le changement peut etre valide).
// Controles du texte complet (le detail d'un changement). Une seule source : verifierChangement() et lireTexteComplet() s'en servent toutes les deux.
function problemesDuDetail(detail) {
  const e = [];
  const elements = elementsDuDetail(detail);
  if (elements.length) {
    if (String(detail).length > LONGUEUR_MAX_DETAIL) { e.push('Le texte complet est trop long : ' + String(detail).length + ' caracteres (' + LONGUEUR_MAX_DETAIL + ' au plus).'); }
    elements.forEach(function (el) {
      if (el.length > LONGUEUR_MAX_ELEMENT_DETAIL) { e.push('Une ligne du texte complet est trop longue (' + el.length + ' caracteres, ' + LONGUEUR_MAX_ELEMENT_DETAIL + ' au plus) : coupez-la en deux paragraphes.'); }
      if (/^>/.test(el) && !/^>\s*.+?\s+=\s+.+$/.test(el)) { e.push('Une ligne du rappel doit s\'ecrire « > libelle = valeur » : « ' + el.slice(0, 50) + ' ».'); }
      if (/^#\s*$/.test(el) || /^!\s*$/.test(el)) { e.push('Une ligne du texte complet est vide apres son signe (« # » ou « ! »).'); }
    });
    if (MOTS_INTERDITS_PUBLIC.test(String(detail))) { e.push('Le texte complet ne peut citer ni le mot « IA » ni le nom d\'un assistant en ligne : dites « l\'assistant en ligne ».'); }
    if (/[<]/.test(String(detail))) { e.push('Le texte complet ne peut pas contenir « < ».'); }
  }
  return e;
}

function verifierChangement(v) {
  const e = [];
  const exige = function (cle, libelle) { if (!String(v[cle] || '').trim()) { e.push(libelle + ' : obligatoire.'); } };
  if (!RE_MOIS.test(String(v.mois || ''))) { e.push('Le trimestre (mois du fichier, AAAA-MM) est invalide.'); }
  exige('domaine', 'Le domaine'); exige('intitule', 'L\'intitule'); exige('nature', 'La nature et la date du texte');
  exige('concerne', 'Le public concerne'); exige('ce_qui_change', 'Ce qui change'); exige('source_titre', 'Le titre de la source');
  const ev = String(v.en_vigueur || '').trim();
  if (!ev) { e.push('La date d\'entree en vigueur est obligatoire (AAAA-MM-JJ, « prevu AAAA-MM-JJ » si le texte n\'est pas encore en vigueur, ou « sans objet »).'); }
  else if (!RE_DATE.test(ev) && !/^pr[ée]vu\s+\d{4}-\d{2}-\d{2}$/i.test(ev) && !/^sans objet$/i.test(ev)) {
    e.push('La date d\'entree en vigueur doit s\'ecrire AAAA-MM-JJ (ou « prevu AAAA-MM-JJ », ou « sans objet » pour une information qui n\'est pas un texte).');
  }
  if (!/^https:\/\/[^\s|)\]]+$/.test(String(v.source_url || '').trim())) { e.push('L\'adresse de la source doit commencer par https:// (sans espace).'); }
  const fl = String(v.fiche_liee || '').trim();
  if (fl && !RE_FICHE_LIEE.test(fl)) { e.push('La fiche liee s\'ecrit « rayon/identifiant » (lettres minuscules, chiffres, traits d\'union), ou reste vide.'); }
  problemesDuDetail(v.detail).forEach(function (p) { e.push(p); });
  ['intitule', 'nature', 'en_vigueur', 'concerne', 'ce_qui_change', 'source_titre', 'domaine', 'detail'].forEach(function (cle) {
    if (aVerifier(v[cle])) { e.push('Le champ « ' + cle + ' » contient « a verifier » : une information possiblement fausse ne se valide pas.'); }
    if (TIRET_LONG.test(String(v[cle] || ''))) { e.push('Le champ « ' + cle + ' » contient un tiret cadratin ou demi-cadratin (interdit).'); }
  });
  return e;
}

// ---------- le texte d'un changement dans le digest ----------
function formeVigueur(ev) {
  const t = String(ev).trim();
  if (RE_DATE.test(t)) { return 'en vigueur le ' + t; }
  return 'entrée en vigueur prévue le ' + t.replace(/^pr[ée]vu\s+/i, '');
}
// Consigne 853 : un projet, une proposition ou un texte pas encore adopté porte toujours « Statut : en discussion » (rubrique à part à l’écran).
// La tournée écrit ensuite « confirmé le AAAA-MM-JJ » ou « abandonné le AAAA-MM-JJ ».
function statutDuChangement(v) {
  const s = String(v.statut || '').trim();
  if (s) { return nettoyerChamp(s); }
  return /projet de loi|proposition de loi|pas encore adopté/i.test(String(v.nature || '')) ? 'en discussion' : '';
}
// Consigne 866 : un sujet « En discussion » porte sa date de retour, sinon les contrôles refusent toute la publication.
// La date vient du champ « revoir_le », sinon de la phrase « Nous revérifierons le 19 décembre 2026 » du texte complet, sinon une semaine plus tard.
const MOIS_EN_LETTRES = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateDeRetour(v, date) {
  const champ = String(v.revoir_le || '').trim();
  if (RE_DATE.test(champ)) { return champ; }
  const m = /rev[ée]rifierons le (\d{1,2})(?:er)? ([a-zéû]+) (\d{4})/i.exec(String(v.detail || ''));
  const mois = m ? MOIS_EN_LETTRES.indexOf(m[2].toLowerCase()) + 1 : 0;
  if (mois) { return m[3] + '-' + String(mois).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0'); }
  const d = new Date(String(date) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}
function blocChangement(v, date) {
  const nature = String(v.nature).replace(/[.\s]+$/, '');
  return ['### ' + nettoyerChamp(v.intitule),
    'Type : ' + nettoyerChamp(nature) + (/^sans objet$/i.test(String(v.en_vigueur).trim()) ? '' : ', ' + formeVigueur(v.en_vigueur)) + '.'].concat(
    statutDuChangement(v) ? ['Statut : ' + statutDuChangement(v)] : [], [
    'Concerne : ' + nettoyerChamp(v.concerne),
    'Ce qui change : ' + nettoyerChamp(v.ce_qui_change)], 
    String(v.fiche_liee || '').trim() ? ['Fiche liée : ' + String(v.fiche_liee).trim()] : [],
    elementsDuDetail(v.detail).map(function (el) { return 'Détail : ' + nettoyerChamp(el); }),
    [
    'Source : [' + nettoyerChamp(v.source_titre) + '](' + String(v.source_url).trim() + ')',
    'Vérifié le : ' + date], statutDuChangement(v) === 'en discussion' ? ['Revoir le : ' + dateDeRetour(v, date)] : []);
}
function entreeSource(v, date) {
  let hote = '';
  try { hote = new URL(String(v.source_url).trim()).hostname.replace(/^www\./, ''); } catch (e) { hote = ''; }
  const u = String(v.source_url).trim();
  return '  - "' + nettoyerChamp(hote || v.source_titre).replace(/"/g, '\\"') + ' | ' + nettoyerChamp(v.source_titre).replace(/"/g, '\\"') + ' | [' + u + '](' + u + ') | ' + date + '"';
}

// Digest vide d'un trimestre pas encore cree.
function nouveauDigest(mois, periode) {
  const p = nettoyerChamp(periode || mois).replace(/"/g, '\\"');
  return ['---', 'type: balayage', 'periode: "' + p + '"', 'publie_le: ' + mois, 'territoire: national', 'sources:', '---', '',
    '# Ce qui a changé, ' + nettoyerChamp(periode || mois), '', ''].join('\n');
}

// Ajoute le changement au digest (ou REMPLACE celui de meme intitule dans le meme domaine). Rend { ok, texte, remplace } ou { ok:false, erreur }.
function integrerDansDigest(texteDigest, v, date, periode) {
  const pbs = verifierChangement(v);
  if (pbs.length) { return { ok: false, erreur: pbs[0] }; }
  let texte = String(texteDigest || '');
  const fin = texte ? finDeLigne(texte) : '\n';
  if (!texte.trim()) { texte = nouveauDigest(v.mois, periode); }
  const lignes = texte.split(/\r?\n/);
  const bloc = blocChangement(v, date);
  const cleDomaine = normaliser(v.domaine), cleItem = normaliser(v.intitule);

  // 1. le domaine
  let iDom = lignes.findIndex(function (l) { return /^##\s+/.test(l) && !/^###/.test(l) && normaliser(l.replace(/^##\s+/, '')) === cleDomaine; });
  let remplace = false;
  if (iDom < 0) {
    while (lignes.length && lignes[lignes.length - 1].trim() === '') { lignes.pop(); }
    lignes.push('', '## ' + nettoyerChamp(v.domaine), '');
    iDom = lignes.length - 2;
  }
  let fDom = lignes.length;
  for (let i = iDom + 1; i < lignes.length; i++) { if (/^##\s+/.test(lignes[i]) && !/^###/.test(lignes[i])) { fDom = i; break; } }

  // 2. le changement existant (meme intitule) : remplace
  let iItem = -1;
  for (let i = iDom + 1; i < fDom; i++) { if (/^###\s+/.test(lignes[i]) && normaliser(lignes[i].replace(/^###\s+/, '')) === cleItem) { iItem = i; break; } }
  if (iItem >= 0) {
    let fItem = fDom;
    for (let i = iItem + 1; i < fDom; i++) { if (/^###\s+/.test(lignes[i]) || /^_/.test(lignes[i].trim())) { fItem = i; break; } }
    while (fItem > iItem + 1 && lignes[fItem - 1].trim() === '') { fItem--; }
    lignes.splice(iItem, fItem - iItem, ...bloc);
    remplace = true;
  } else {
    // domaine « rien de nouveau » : la note disparait des qu'un changement arrive
    for (let i = fDom - 1; i > iDom; i--) { if (/^_Rien de nouveau retenu ce trimestre\._$/.test(lignes[i].trim())) { lignes.splice(i, 1); fDom--; } }
    let pos = fDom;
    while (pos > iDom + 1 && lignes[pos - 1].trim() === '') { pos--; }
    const avant = lignes[pos - 1];
    const ajout = (avant !== undefined && avant.trim() !== '' && !/^##\s/.test(avant) ? [''] : []).concat(bloc);
    // une ligne vide entre le domaine et son premier changement
    if (pos === iDom + 1) { ajout.unshift(''); }
    lignes.splice(pos, 0, ...ajout);
    // une ligne vide apres le dernier changement, avant le domaine suivant
    const apres = pos + ajout.length;
    if (apres < lignes.length && lignes[apres].trim() !== '') { lignes.splice(apres, 0, ''); }
  }

  // 3. la liste des sources de l'en-tete
  const u = String(v.source_url).trim();
  const fe = lignes.indexOf('---', 1);
  const entete = fe > 0 ? lignes.slice(0, fe) : [];
  if (!entete.some(function (l) { return l.indexOf(u) !== -1; })) {
    const iSrc = entete.findIndex(function (l) { return /^sources:\s*$/.test(l); });
    if (iSrc >= 0) {
      let derniere = iSrc;
      for (let i = iSrc + 1; i < fe; i++) { if (/^\s+-/.test(lignes[i])) { derniere = i; } else { break; } }
      lignes.splice(derniere + 1, 0, entreeSource(v, date));
    }
  }
  let sortie = lignes.join(fin);
  if (!/\n$/.test(sortie)) { sortie += fin; }
  return { ok: true, texte: sortie, remplace: remplace };
}

// Le changement tel qu'il est deja publie dans un digest (pour dire « deja publie, a reconfirmer » dans le sas). Rend true / false.
function dejaPublie(texteDigest, v) {
  if (!texteDigest) { return false; }
  const cleDomaine = normaliser(v.domaine), cleItem = normaliser(v.intitule);
  const lignes = String(texteDigest).split(/\r?\n/);
  let domaine = '';
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i];
    if (/^##\s+/.test(l) && !/^###/.test(l)) { domaine = normaliser(l.replace(/^##\s+/, '')); continue; }
    if (/^###\s+/.test(l) && domaine === cleDomaine && normaliser(l.replace(/^###\s+/, '')) === cleItem) { return true; }
  }
  return false;
}

// ---------- reprise d'un digest deja publie (avant la regle de validation) ----------
// Lit les changements d'un digest et les rend sous forme de lignes du sas (origine « reprise »). Un changement « a verifier » arrive avec la
// date d'entree en vigueur VIDE : il faut la trouver avant de pouvoir le valider.
function changementsDuDigest(texteDigest, mois) {
  const lignes = String(texteDigest || '').split(/\r?\n/);
  const out = []; let domaine = '', cur = null;
  const pousser = function () { if (cur) { out.push(cur); cur = null; } };
  lignes.forEach(function (l) {
    if (/^##\s+/.test(l) && !/^###/.test(l)) { pousser(); domaine = l.replace(/^##\s+/, '').trim(); return; }
    if (/^###\s+/.test(l)) { pousser(); cur = { mois: mois, domaine: domaine, intitule: l.replace(/^###\s+/, '').trim(), nature: '', en_vigueur: '', concerne: '', ce_qui_change: '', source_titre: '', source_url: '', origine: 'reprise', fiche_liee: '', detail: '' }; return; }
    if (!cur) { return; }
    let m;
    if ((m = /^Type\s*:\s*(.+)$/.exec(l))) {
      let t = m[1].trim().replace(/\.$/, '');
      const mv = /,?\s*(?:en vigueur|entrée en vigueur)(?:\s+à compter du|\s+le|\s+prévue le)?\s+(\d{4}-\d{2}-\d{2})\s*(\([^)]*\))?\s*$/i.exec(t);
      const prevu = /entrée en vigueur prévue/i.test(t);
      if (mv) { cur.en_vigueur = (prevu ? 'prévu ' : '') + mv[1]; t = t.slice(0, mv.index).trim(); }
      else if (/,?\s*en vigueur\s+(?:le\s+)?N\/A\s*$/i.test(t)) { cur.en_vigueur = 'sans objet'; t = t.replace(/,?\s*en vigueur\s+(?:le\s+)?N\/A\s*$/i, '').trim(); }
      else {
        // date absente, incomplete (« 2026-09 », « 2026 »), « en cours » ou « a verifier » : la personne doit la trouver, on ne devine rien
        cur.en_vigueur = '';
        t = t.replace(/,?\s*en vigueur\s*(?::|le|à vérifier)?[^,]*$/i, '').trim();
      }
      cur.nature = t.replace(/,\s*$/, '');
    } else if ((m = /^Concerne\s*:\s*(.+)$/.exec(l))) { cur.concerne = m[1].trim(); }
    else if ((m = /^Statut\s*:\s*(.+)$/.exec(l))) { cur.statut = m[1].trim(); }
    else if ((m = /^Ce qui change\s*:\s*(.+)$/.exec(l))) { cur.ce_qui_change = m[1].trim(); }
    else if ((m = /^Source\s*:\s*\[(.+?)\]\((https?:\/\/[^\s)]+)\)/.exec(l))) { cur.source_titre = m[1].trim(); cur.source_url = m[2].trim(); }
    else if ((m = /^Fiche li[ée]e\s*:\s*(.+)$/.exec(l))) { cur.fiche_liee = m[1].trim(); }
    else if ((m = /^D[ée]tail\s*:\s*(.+)$/.exec(l))) { cur.detail = (cur.detail ? cur.detail + ' ¶ ' : '') + m[1].trim(); }
  });
  pousser();
  out.forEach(function (c) { c.id = identifiant(mois, c.domaine, c.intitule); });
  return out;
}

// ---------- actions du sas (appliquees par le depot) ----------
// actions : { op: 'importer', lignes: [valeurs], forcer? } | { op: 'retirer', id } | { op: 'ecarter', id, motif, precision } | { op: 'valider', id, valeurs? (corrections) }
// ctx.ecartes : l'historique des ecartees (veilleEcartes.js) ; un changement deja ecarte n'est pas importe (sauf « forcer »), il est compte dans resume.ecartes.
// ctx : { digest(mois) -> texte ou '' , aujourdhui, periodes? }
// Rend { ok, texteSas, digests: { 'AAAA-MM': texte }, resume } ou { ok:false, erreur }.
function appliquer(texteSas, actions, ctx) {
  const fin = finDeLigne(texteSas || '\n');
  let lignes = parserSas(texteSas);
  const digests = {}; const resume = { importes: 0, ignores: 0, valides: 0, remplaces: 0, retires: 0, ecartes: [], dejaPublies: [] };
  const sortis = [], touches = [];   // historique des ecartees : ce qui quitte le sas par « ecarter », et les entrees dont une proposition identique vient d'etre ignoree
  const lireDigest = function (mois) { return Object.prototype.hasOwnProperty.call(digests, mois) ? digests[mois] : ctx.digest(mois); };
  for (let a = 0; a < actions.length; a++) {
    const act = actions[a] || {};
    if (act.op === 'importer') {
      const liste = Array.isArray(act.lignes) ? act.lignes : [];
      if (!liste.length) { return { ok: false, erreur: 'Rien a importer dans le sas des changements.' }; }
      for (let i = 0; i < liste.length; i++) {
        const v = {}; COLONNES.forEach(function (c) { v[c] = nettoyerChamp(liste[i] && liste[i][c]); });
        v.origine = v.origine === 'reprise' ? 'reprise' : 'balayage';
        if (!RE_MOIS.test(v.mois) || !v.intitule || !v.domaine) { return { ok: false, erreur: 'Un changement importe n\'a pas de trimestre, de domaine ou d\'intitule.' }; }
        v.id = identifiant(v.mois, v.domaine, v.intitule);
        if (lignes.some(function (x) { return x.id === v.id; })) { resume.ignores++; continue; }
        // Deja publie a l'identique : jamais range dans le sas, on le DIT (sauf « forcer », utilise pour reprendre un changement ecarte).
        if (!act.forcer && typeof ctx.digest === 'function' && identiquePublie(lireDigest(v.mois), v)) { resume.dejaPublies.push({ id: v.id, titre: v.intitule }); continue; }
        // Deja ECARTE par la personne : on ne le repropose pas, mais on le DIT (et le compteur de l'historique monte).
        const dej = (ctx.ecartes && !act.forcer) ? ecartes.trouver(ctx.ecartes, 'changement', v) : null;
        if (dej) { resume.ecartes.push({ id: dej.id, titre: v.intitule, ecarte_le: dej.ecarte_le, motif: dej.motif }); touches.push(dej.id); continue; }
        lignes.push(v); resume.importes++;
      }
    } else if (act.op === 'retirer') {
      const n = lignes.length; lignes = lignes.filter(function (x) { return x.id !== act.id; });
      if (lignes.length === n) { return { ok: false, erreur: 'Changement introuvable dans le sas (« ' + String(act.id).slice(0, 60) + ' »).' }; }
      resume.retires++;
    } else if (act.op === 'ecarter') {
      const i = lignes.findIndex(function (x) { return x.id === act.id; });
      if (i < 0) { return { ok: false, erreur: 'Changement introuvable dans le sas (« ' + String(act.id).slice(0, 60) + ' »).' }; }
      if (ecartes.MOTIFS_INFO.indexOf(act.motif) === -1) { return { ok: false, erreur: 'Dites pourquoi vous écartez « ' + lignes[i].intitule.slice(0, 60) + ' ».' }; }
      if (act.motif === 'autre' && !String(act.precision || '').trim()) { return { ok: false, erreur: 'Écrivez votre raison pour « ' + lignes[i].intitule.slice(0, 60) + ' ».' }; }
      sortis.push({ sorte: 'changement', original: lignes[i], motif: act.motif, precision: act.precision || '' });
      lignes.splice(i, 1); resume.retires++;
    } else if (act.op === 'lier') {
      const ref = String(act.fiche_liee || '').trim();
      if (!RE_MOIS.test(String(act.mois || '')) || !String(act.domaine || '').trim() || !String(act.intitule || '').trim()) { return { ok: false, erreur: 'Le changement a lier n\'est pas bien designe (trimestre, domaine, intitule).' }; }
      if (!RE_FICHE_LIEE.test(ref)) { return { ok: false, erreur: 'La fiche liee s\'ecrit « rayon/identifiant ».' }; }
      const existe = (typeof ctx.ficheExiste === 'function' && ctx.ficheExiste(ref)) || (Array.isArray(ctx.fichesPrevues) && ctx.fichesPrevues.indexOf(ref) !== -1);
      if (!existe) { return { ok: false, erreur: 'La fiche liee « ' + ref + ' » n\'existe pas.' }; }
      const rl = lierFicheDansDigest(lireDigest(act.mois), act.domaine, act.intitule, ref);
      if (!rl.ok) { return { ok: false, erreur: rl.erreur }; }
      digests[act.mois] = rl.texte;
      resume.lies = (resume.lies || 0) + 1;
    } else if (act.op === 'valider') {
      const i = lignes.findIndex(function (x) { return x.id === act.id; });
      if (i < 0) { return { ok: false, erreur: 'Changement introuvable dans le sas (« ' + String(act.id).slice(0, 60) + ' »).' }; }
      const v = Object.assign({}, lignes[i]);
      const corr = act.valeurs || {};
      ['domaine', 'intitule', 'nature', 'en_vigueur', 'concerne', 'ce_qui_change', 'source_titre', 'source_url', 'fiche_liee', 'detail'].forEach(function (c) { if (corr[c] !== undefined) { v[c] = nettoyerChamp(corr[c]); } });
      if (String(v.fiche_liee || '').trim() && typeof ctx.ficheExiste === 'function' && !ctx.ficheExiste(String(v.fiche_liee).trim())) { return { ok: false, erreur: '« ' + v.intitule.slice(0, 60) + ' » : la fiche liee « ' + v.fiche_liee + ' » n\'existe pas.' }; }
      const r = integrerDansDigest(lireDigest(v.mois), v, ctx.aujourdhui, v.periode);
      if (!r.ok) { return { ok: false, erreur: '« ' + v.intitule.slice(0, 60) + ' » : ' + r.erreur }; }
      digests[v.mois] = r.texte;
      lignes.splice(i, 1);
      resume.valides++; if (r.remplace) { resume.remplaces++; }
    } else {
      return { ok: false, erreur: 'Action inconnue sur le sas des changements.' };
    }
  }
  return { ok: true, texteSas: ecrireSas(lignes, fin), digests: digests, resume: resume, ecarts: { sortis: sortis, touches: touches } };
}

// GARDE ANTI-DOUBLON (Denis, 09/11/2026 : 8 changements deja publies avaient ete verses dans le sas) : vrai si le digest publie deja CE changement, mot pour mot
// (meme domaine, meme intitule, memes champs ; la date « Verifie le » ne compte pas). Un changement publie dont le texte differe reste une mise a jour possible, a reconfirmer.
function identiquePublie(texteDigest, v) {
  const publie = blocPublie(texteDigest, v);
  if (!publie) { return false; }
  const sansDate = function (t) { return (Array.isArray(t) ? t.join('\n') : String(t)).split(/\r?\n/).filter(function (l) { return !/^(Vérifié le|Fiche liée|Détail)/.test(l); }).map(function (l) { return l.trim(); }).filter(Boolean).join('\n'); };
  return sansDate(publie) === sansDate(blocChangement(v, ''));
}

// Le texte du changement tel qu'il est publie aujourd'hui dans le digest (de « ### intitule » jusqu'au suivant), ou '' s'il n'y est pas.
function blocPublie(texteDigest, v) {
  if (!texteDigest) { return ''; }
  const cleDomaine = normaliser(v.domaine), cleItem = normaliser(v.intitule);
  const lignes = String(texteDigest).split(/\r?\n/);
  let domaine = '';
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i];
    if (/^##\s+/.test(l) && !/^###/.test(l)) { domaine = normaliser(l.replace(/^##\s+/, '')); continue; }
    if (/^###\s+/.test(l) && domaine === cleDomaine && normaliser(l.replace(/^###\s+/, '')) === cleItem) {
      let f = i + 1;
      while (f < lignes.length && !/^##/.test(lignes[f]) && !/^_/.test(lignes[f].trim())) { f++; }
      while (f > i + 1 && lignes[f - 1].trim() === '') { f--; }
      return lignes.slice(i, f).join('\n');
    }
  }
  return '';
}

// Le contenu du sas pour l'ecran : chaque changement, ses problemes eventuels, et s'il est deja publie.
function lister(texteSas, lireDigest) {
  const lignes = parserSas(texteSas).map(function (v) {
    const bloc = blocPublie(lireDigest(v.mois), v);
    return { id: v.id, valeurs: v, problemes: verifierChangement(v), dejaPublie: !!bloc, publie: bloc };
  });
  return { ok: true, lignes: lignes, total: lignes.length, colonnes: COLONNES };
}

// ---------- « Faire verifier par un assistant » : le prompt et la lecture de sa reponse ----------
// Le prompt reprend le socle de recherche commun de l'outil (passe par l'ecran), le changement tel qu'il est ecrit, trois cartes deja publiees comme
// modeles de style, et impose un bloc de reponse que lireReponse() sait ranger case par case. L'assistant PROPOSE ; la personne confirme a la source.
const CHAMPS_VERIF = ['en_vigueur', 'nature', 'concerne', 'ce_qui_change', 'source_titre', 'source_url'];

// Trois cartes du digest le plus recent, de domaines differents, comme exemples de style (phrases courtes, deja relues par Denis).
function exemplesDeStyle(texteDigest, mois) {
  const out = []; const domaines = {};
  changementsDuDigest(texteDigest, mois || '0000-00').forEach(function (c) {
    if (out.length >= 3 || domaines[c.domaine]) { return; }
    if (!c.ce_qui_change || c.ce_qui_change.length < 50 || c.ce_qui_change.length > 230 || aVerifier([c.concerne, c.ce_qui_change, c.nature].join(' '))) { return; }
    domaines[c.domaine] = true;
    out.push({ intitule: c.intitule, concerne: c.concerne, ce_qui_change: c.ce_qui_change });
  });
  return out;
}

function construirePrompt(v, exemples, socle) {
  const val = function (c) { return String(v[c] || '').trim() || '(vide)'; };
  const ex = (exemples || []).map(function (e, i) {
    return 'Exemple ' + (i + 1) + ' : « ' + e.intitule + ' »\n  Concerne : ' + e.concerne + '\n  Ce qui change : ' + e.ce_qui_change;
  }).join('\n');
  return [
    String(socle || '').trim(),
    '',
    'Je tiens un résumé trimestriel des changements officiels (emploi, formation, droits sociaux, séjour) destiné à des personnes en insertion professionnelle. Je dois contrôler UN changement avant de le publier. Voici ce qui est écrit aujourd\'hui :',
    '',
    'Domaine : ' + val('domaine'),
    'Intitulé : ' + val('intitule'),
    'Nature et date du texte : ' + val('nature'),
    'En vigueur le : ' + val('en_vigueur'),
    'Public concerné : ' + val('concerne'),
    'Ce qui change : ' + val('ce_qui_change'),
    'Source indiquée : ' + val('source_titre') + ', ' + val('source_url'),
    '',
    'Ta mission :',
    '1. Ouvre la source indiquée. Si elle est illisible, trouve la page officielle précise (ou un relais fiable) et dis-le.',
    '2. Pour chacune des cases ci-dessous, dis si ce qui est écrit est confirmé, à corriger, ou introuvable.',
    '3. N\'écris une valeur que si tu l\'as lue sur une page que tu as ouverte, et donne la page (adresse complète) ainsi qu\'une courte citation de ce que tu as lu (15 mots au plus). Ne reformule pas de mémoire.',
    '4. La date « en vigueur le » est la date à partir de laquelle le texte s\'applique. Si le texte s\'applique à partir d\'un événement (par exemple « aux contrats conclus à compter du ... »), écris cette date. Distingue-la de la date de publication. Une circulaire, un discours, un programme d\'accompagnement ou une publication statistique n\'entre pas en vigueur : écris « sans objet ».',
    '5. Si une case est introuvable, écris « non trouvé ». Si une case est déjà exacte, écris « inchangé ». Ne propose jamais de tiret long.',
    '',
    'Style d\'écriture attendu pour « Public concerné » et « Ce qui change » (ce sont des textes lus par le public) : phrases courtes et simples, mots du quotidien, un fait par phrase, pas de jargon sans explication, aucun jugement sur la personne, accents corrects. « Ce qui change » commence par un verbe ou un nom, sans majuscule, comme dans les exemples déjà publiés :',
    ex || '(aucun exemple disponible)',
    '',
    'Réponds UNIQUEMENT par ce bloc, rien avant ni après :',
    '',
    '[VERIFICATION]',
    'statut: confirmé | corrigé | partiel | introuvable',
    'en_vigueur: AAAA-MM-JJ (ou « prévu AAAA-MM-JJ » si pas encore en vigueur, ou « sans objet », ou « non trouvé »)',
    'en_vigueur_page: adresse complète de la page où tu l\'as lu',
    'en_vigueur_citation: courte citation',
    'nature: texte proposé, ou « inchangé »',
    'nature_page: adresse complète',
    'concerne: texte proposé, ou « inchangé »',
    'ce_qui_change: texte proposé (une ou deux phrases), ou « inchangé »',
    'ce_qui_change_page: adresse complète',
    'source_titre: titre exact de la page précise, ou « inchangé »',
    'source_url: adresse complète de la page précise, ou « inchangé »',
    'remarque: une phrase au plus sur ce que tu n\'as pas pu confirmer',
    '[/VERIFICATION]'
  ].join('\n');
}

function nettoyerValeurReponse(s) {
  return String(s || '').replace(/^[\s*_`>-]+|[\s*_`]+$/g, '').replace(/^["«]\s*|\s*["»]$/g, '').replace(/\s+/g, ' ').trim();
}
// Les assistants écrivent souvent la date à la française malgré la consigne : on la range au format de la case (AAAA-MM-JJ) pour que la personne n'ait pas à l'inverser.
const MOIS_FR = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
function dateFrancaiseVersIso(valeur) {
  const v = String(valeur || '');
  if (/\d{4}-\d{2}-\d{2}/.test(v)) { return v; }
  const deux = function (n) { return (n < 10 ? '0' : '') + n; };
  const valide = function (j, m, a) { return a >= 1990 && a <= 2100 && m >= 1 && m <= 12 && j >= 1 && j <= 31; };
  let r = /(\d{1,2})\s*(?:er)?\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{4})/.exec(v);
  if (r && valide(+r[1], +r[2], +r[3])) { return v.replace(r[0], r[3] + '-' + deux(+r[2]) + '-' + deux(+r[1])); }
  r = /(\d{1,2})\s*(?:er)?\s+([A-Za-zÀ-ÿ]+)\.?\s+(\d{4})/.exec(v);
  if (r) {
    const m = MOIS_FR[r[2].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')];
    if (m && valide(+r[1], m, +r[3])) { return v.replace(r[0], r[3] + '-' + deux(m) + '-' + deux(+r[1])); }
  }
  return v;
}
const ABSENT = /^(non trouv[ée]e?|inchang[ée]e?|[àa] v[ée]rifier|aucune?|n\/?a|introuvable|vide|\(vide\))(?![a-zA-Zà-ÿ])|^[-\u2014]+$/i;

// Lit le bloc [VERIFICATION] colle par la personne. actuel = les valeurs de la carte (avec les corrections deja saisies).
// Rend { ok, statut, remarque, propositions: [{ champ, actuel, propose, page, citation, probleme, identique }] } ou { ok:false, erreur }.
function lireReponse(texte, actuel) {
  const t = String(texte || '');
  let corps = null;
  const m = /\[VERIFICATION\]([\s\S]*?)(?:\[\/VERIFICATION\]|$)/i.exec(t);
  if (m) { corps = m[1]; }
  if (corps === null || !/:/.test(corps)) {
    return { ok: false, erreur: 'Je ne trouve pas le bloc [VERIFICATION] dans cette réponse. Redemandez à l\'assistant de répondre UNIQUEMENT par ce bloc, puis collez-le ici.' };
  }
  const brut = {};
  corps.split(/\r?\n/).forEach(function (ligne) {
    const k = /^\s*(?:[-*•]\s*)?\**\s*([a-z_]+)\s*\**\s*:\s*(.*)$/i.exec(ligne);
    if (k) { brut[k[1].toLowerCase()] = nettoyerValeurReponse(k[2]); }
  });
  if (!Object.keys(brut).length) { return { ok: false, erreur: 'Le bloc [VERIFICATION] est vide ou mal écrit : une ligne par case, sous la forme « case: valeur ».' }; }
  const propositions = [];
  const page = function (champ) {
    const p = brut[champ + '_page'] || '';
    const u = /https:\/\/[^\s|)\]>]+/.exec(p);
    return u ? u[0].replace(/[.,;]+$/, '') : '';
  };
  CHAMPS_VERIF.forEach(function (champ) {
    let valeur = brut[champ];
    if (valeur === undefined || valeur === '' || ABSENT.test(valeur)) { return; }
    let probleme = '';
    if (champ === 'en_vigueur') {
      valeur = dateFrancaiseVersIso(valeur);   // « 5 novembre 2026 » ou « 05/11/2026 » deviennent « 2026-11-05 » (la case garde l'ordre AAAA-MM-JJ)
      const d = /\d{4}-\d{2}-\d{2}/.exec(valeur);
      if (/^sans objet/i.test(valeur)) { valeur = 'sans objet'; }
      else if (d && /^pr[ée]vu/i.test(valeur)) { valeur = 'prévu ' + d[0]; }
      else if (d && valeur.replace(d[0], '').replace(/[\s().,:;-]|en vigueur|le|à compter du|application/gi, '') === '') { valeur = d[0]; }
      else if (d) { valeur = d[0]; }
      else { probleme = 'Date mal écrite : il faut AAAA-MM-JJ, « prévu AAAA-MM-JJ » ou « sans objet ».'; }
    } else if (champ === 'source_url') {
      const u = /https:\/\/[^\s|)\]>]+/.exec(valeur);
      if (u) { valeur = u[0].replace(/[.,;]+$/, ''); } else { probleme = 'L\'adresse doit commencer par https://.'; }
    }
    if (!probleme && aVerifier(valeur)) { probleme = 'Contient « à vérifier » : refusé.'; }
    if (!probleme && TIRET_LONG.test(valeur)) { probleme = 'Contient un tiret long : refusé.'; }
    const courant = String((actuel && actuel[champ]) || '').trim();
    const identique = !probleme && normaliser(courant) === normaliser(valeur);
    propositions.push({
      champ: champ, actuel: courant, propose: valeur,
      page: champ === 'source_url' ? valeur : (champ === 'source_titre' ? (brut.source_url && /https:\/\//.test(brut.source_url) ? (/https:\/\/[^\s|)\]>]+/.exec(brut.source_url) || [''])[0] : '') : page(champ)),
      citation: champ === 'en_vigueur' ? (brut.en_vigueur_citation || '') : '',
      probleme: probleme, identique: identique
    });
  });
  return { ok: true, statut: brut.statut || '', remarque: brut.remarque || '', propositions: propositions };
}

// ---------- rediger le texte complet avec un assistant (consigne 426, dernier point) ----------
// Un message A PART de la verification des champs : il demande le texte complet (le detail) d'un changement, partie par partie, avec la page et une
// courte citation pour chaque montant et chaque date. La reponse est lue par lireTexteComplet(), qui applique les memes controles que la publication.
const MOIS_LETTRES = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateEnLettres(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m || +m[2] < 1 || +m[2] > 12) { return String(iso || ''); }
  return (+m[3] === 1 ? '1er' : String(+m[3])) + ' ' + MOIS_LETTRES[+m[2] - 1] + ' ' + m[1];
}
// Un changement est « à venir » quand sa date est annoncée (« prévu ... ») ou encore dans le futur : la règle n'est pas acquise.
function changementAVenir(enVigueur, aujourdhui) {
  const ev = String(enVigueur || '').trim();
  if (/^pr[ée]vu/i.test(ev)) { return true; }
  return /^\d{4}-\d{2}-\d{2}$/.test(ev) && RE_DATE.test(aujourdhui || '') && ev > aujourdhui;
}

function construirePromptTexteComplet(v, aujourdhui, socle) {
  const val = function (c) { return String(v[c] || '').trim() || '(vide)'; };
  const avenir = changementAVenir(v.en_vigueur, aujourdhui);
  const jour = dateEnLettres(aujourdhui);
  const parties = avenir
    ? ['« Ce qui est annoncé »', '« Où on en est aujourd\'hui » (la situation actuelle, à la date d\'aujourd\'hui : ' + jour + ')', '« Ce qui n\'est pas encore décidé »', '« Qui est concerné »', '« Que faire d\'ici là »']
    : ['« Ce qui change »', '« Où on en est aujourd\'hui » (la situation actuelle, à la date d\'aujourd\'hui : ' + jour + ')', '« Qui est concerné »'];
  const lignes = [
    String(socle || '').trim(),
    '',
    'Je tiens une page « Nouveautés » pour des personnes en insertion professionnelle. Un changement officiel ' + (avenir ? 'est annoncé' : 'est en vigueur') + '. Rédige son TEXTE COMPLET, que la personne lira en grand. Voici ce qui est déjà écrit :',
    '',
    'Domaine : ' + val('domaine'),
    'Intitulé : ' + val('intitule'),
    'Nature et date du texte : ' + val('nature'),
    'En vigueur le : ' + val('en_vigueur'),
    'Public concerné : ' + val('concerne'),
    'Ce qui change (résumé déjà écrit) : ' + val('ce_qui_change'),
    'Source : ' + val('source_titre') + ', ' + val('source_url'),
    '',
    'Ta mission :',
    '1. Ouvre la source indiquée (si elle est illisible, trouve la page officielle précise). N\'écris que ce que tu as lu sur une page que tu as ouverte, et donne la page.',
    '2. Écris ces parties, dans cet ordre : ' + parties.join(', ') + '.',
    '3. Phrases courtes, mots du quotidien, un fait par phrase, aucun jugement sur la personne, accents corrects, aucun tiret long, jamais le mot « IA » ni le nom d\'un assistant en ligne (dis « l\'assistant en ligne »).',
    '4. Chaque montant et chaque date vient avec la page où tu l\'as lu (ligne « page: ») et une courte citation de ce que tu as lu (ligne « citation: », 15 mots au plus).',
    '5. Si une information est introuvable, ne l\'invente pas : écris-le dans « remarque: ».',
    '',
    'Écris le texte complet ligne par ligne, avec une ligne « element: » par élément :',
    '- un titre de partie : « element: # Titre de la partie »',
    '- une phrase de texte : « element: la phrase »',
    '- un chiffre à rappeler : « element: > libellé = valeur » (par exemple « element: > Smic horaire brut = 12,31 euros »)',
    '- une note datée : « element: ! Situation vérifiée le ' + jour + ', d\'après le nom du site. »',
    '',
    'Réponds UNIQUEMENT par ce bloc, rien avant ni après :',
    '',
    '[TEXTE_COMPLET]',
    'statut: confirmé | partiel | introuvable',
    'page: adresse complète d\'une page lue (une ligne « page: » par page)',
    'citation: courte citation lue (une ligne « citation: » par citation)',
    'element: # Titre de la première partie',
    'element: première phrase',
    '(... une ligne « element: » par élément ...)',
    'remarque: une phrase au plus sur ce que tu n\'as pas pu confirmer',
    '[/TEXTE_COMPLET]'
  ];
  return lignes.join('\n');
}

// Lit le bloc [TEXTE_COMPLET] colle par la personne. actuel = le texte complet deja ecrit dans la carte (ou vide).
// Rend { ok, statut, remarque, elements, detail, pages, citations, problemes, identique, actuel } ou { ok:false, erreur }.
function lireTexteComplet(texte, actuel) {
  const t = String(texte || '');
  const m = /\[TEXTE_COMPLET\]([\s\S]*?)(?:\[\/TEXTE_COMPLET\]|$)/i.exec(t);
  if (!m || !/:/.test(m[1])) {
    return { ok: false, erreur: 'Je ne trouve pas le bloc [TEXTE_COMPLET] dans cette réponse. Redemandez à l\'assistant de répondre UNIQUEMENT par ce bloc, puis collez-le ici.' };
  }
  const brut = { statut: '', remarque: '' };
  const elements = [], pages = [], citations = [];
  m[1].split(/\r?\n/).forEach(function (ligne) {
    const k = /^\s*(?:[-*•]\s*)?\**\s*(statut|page|citation|element|remarque)\s*\**\s*:\s*(.*)$/i.exec(ligne);
    if (!k) { return; }
    const cle = k[1].toLowerCase(), valeur = k[2].replace(/\s+/g, ' ').trim();
    if (cle === 'element') { if (valeur) { elements.push(valeur.replace(/^`|`$/g, '').trim()); } }
    else if (cle === 'page') { const u = /https:\/\/[^\s|)\]>]+/.exec(valeur); if (u) { pages.push(u[0].replace(/[.,;]+$/, '')); } }
    else if (cle === 'citation') { const c = nettoyerValeurReponse(valeur); if (c) { citations.push(c); } }
    else { brut[cle] = nettoyerValeurReponse(valeur); }
  });
  if (!elements.length) {
    return { ok: false, erreur: 'Le bloc [TEXTE_COMPLET] ne contient aucune ligne « element: ». Redemandez à l\'assistant d\'écrire le texte, une ligne « element: » par élément.' };
  }
  const detail = elements.join(' ¶ ');
  const problemes = problemesDuDetail(detail);
  if (aVerifier(detail)) { problemes.push('Le texte contient « à vérifier » : une information possiblement fausse ne se publie pas.'); }
  if (TIRET_LONG.test(detail)) { problemes.push('Le texte contient un tiret cadratin ou demi-cadratin (interdit).'); }
  // Chaque montant et chaque date doit venir avec sa page et une courte citation (une phrase d'intertitre ou de note n'en demande pas).
  const chiffres = elements.some(function (el) { return !/^[#!]/.test(el) && /\d/.test(el); });
  if (chiffres && !pages.length) { problemes.push('Des montants ou des dates sont donnés, mais l\'assistant n\'indique aucune page lue.'); }
  if (chiffres && !citations.length) { problemes.push('Des montants ou des dates sont donnés, mais l\'assistant ne donne aucune citation.'); }
  citations.forEach(function (c) {
    if (c.split(/\s+/).length > 15) { problemes.push('Une citation dépasse 15 mots : « ' + c.slice(0, 50) + '... ».'); }
  });
  const courant = String(actuel || '').trim();
  return {
    ok: true, statut: brut.statut || '', remarque: brut.remarque || '', elements: elements, detail: detail,
    pages: pages, citations: citations, problemes: problemes,
    identique: !!courant && normaliser(courant) === normaliser(detail), actuel: courant
  };
}

module.exports = {
  CHEMIN_SAS: CHEMIN_SAS, DOSSIER_DIGESTS: DOSSIER_DIGESTS, COLONNES: COLONNES, EN_TETE: EN_TETE,
  parserSas: parserSas, formaterLigne: formaterLigne, ecrireSas: ecrireSas, verifierChangement: verifierChangement,
  integrerDansDigest: integrerDansDigest, changementsDuDigest: changementsDuDigest, appliquer: appliquer, lister: lister,
  exemplesDeStyle: exemplesDeStyle, construirePrompt: construirePrompt, lireReponse: lireReponse, CHAMPS_VERIF: CHAMPS_VERIF,
  construirePromptTexteComplet: construirePromptTexteComplet, lireTexteComplet: lireTexteComplet, problemesDuDetail: problemesDuDetail, changementAVenir: changementAVenir, dateEnLettres: dateEnLettres,
  elementsDuDetail: elementsDuDetail, lierFicheDansDigest: lierFicheDansDigest, MOTS_INTERDITS_PUBLIC: MOTS_INTERDITS_PUBLIC, dejaPublie: dejaPublie, identiquePublie: identiquePublie, blocPublie: blocPublie, identifiant: identifiant, blocChangement: blocChangement, nouveauDigest: nouveauDigest, RE_MOIS: RE_MOIS
};
