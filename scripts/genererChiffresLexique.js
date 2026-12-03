/* ============================================================
   scripts/genererChiffresLexique.js : « une seule source pour les chiffres : la fiche » (consigne 682, 01/12/2026)
   Recopie, pour chaque mot du registre outils/lexique_chiffres_depuis_fiches.txt, le bloc « Les chiffres à jour » (data/lexique.js, detailsAJour) depuis la clé « chiffres »
   de la fiche du cadre dont il dépend : les lignes et la date de vérification viennent de la fiche ; la source officielle et la phrase générale restent celles du mot.
   Même esprit que scripts/genererRenvoisCadre.js : la fiche est la seule saisie, le mot n'est qu'une copie générée.
   Utilisation : node scripts/genererChiffresLexique.js            (écrit data/lexique.js s'il y a un écart)
                 node scripts/genererChiffresLexique.js --check    (ne touche à rien ; code 1 s'il y a un écart ou une erreur)
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const lexique = require('../outils/veilleLexique.js');
const cf = require('../outils/veilleChiffresFiches.js');

const REGISTRE = 'outils/lexique_chiffres_depuis_fiches.txt';
const LEXIQUE = 'data/lexique.js';
const CONTENU = 'modules/comprendre-le-cadre/contenu';

// Le chemin d'une fiche d'après son identifiant (le nom du fichier est l'identifiant ; rien à deviner dans les en-têtes).
function trouverFiche(racine, id) {
  if (!/^[a-z0-9-]+$/.test(String(id))) { return ''; }
  const base = path.join(racine, CONTENU);
  if (!fs.existsSync(base)) { return ''; }
  const rayons = fs.readdirSync(base).filter(function (r) { return fs.statSync(path.join(base, r)).isDirectory(); });
  for (let i = 0; i < rayons.length; i++) {
    const p = path.join(base, rayons[i], id + '.md');
    if (fs.existsSync(p)) { return p; }
  }
  return '';
}

// Rend { ok, erreurs: [], modifies: [identifiants des mots dont le bloc change], texte (le nouveau data/lexique.js) }. N'écrit rien.
function calculer(racine) {
  const lire = function (c) { try { return fs.readFileSync(path.join(racine, c), 'utf8'); } catch (e) { return ''; } };
  const original = lire(LEXIQUE), erreurs = [], modifies = [], avertissements = [];
  const liens = cf.lireLiens(lire(REGISTRE));
  let texte = original;
  const vus = {};
  liens.forEach(function (l) {
    if (!l.mot || !l.fiche) { erreurs.push('Ligne du registre incomplète (attendu « mot | fiche ») : « ' + l.mot + ' | ' + l.fiche + ' ».'); return; }
    if (vus[l.mot]) { erreurs.push('Le mot « ' + l.mot + ' » est dans le registre deux fois : il ne peut avoir qu\'une fiche de référence.'); return; }
    vus[l.mot] = true;
    const mot = lexique.lireMots(texte).filter(function (m) { return m.id === l.mot; })[0];
    if (!mot) { erreurs.push('Mot introuvable dans le Lexique : « ' + l.mot + ' ».'); return; }
    if (!mot.details || mot.details.illisible || !mot.details.source) { erreurs.push('Le mot « ' + l.mot + ' » n\'a pas de bloc de chiffres avec sa source officielle : écrivez la source (nom et adresse) avant de le lier à une fiche.'); return; }
    const chemin = trouverFiche(racine, l.fiche);
    if (!chemin) { erreurs.push('Fiche introuvable pour le mot « ' + l.mot + ' » : « ' + l.fiche + ' ».'); return; }
    const md = fs.readFileSync(chemin, 'utf8');
    const f = cf.lireChiffresFiche(md);
    if (!f || !f.chiffres.length) { erreurs.push('La fiche « ' + l.fiche + ' » n\'a aucun chiffre dans son en-tête (clé « chiffres ») : le mot « ' + l.mot + ' » ne peut pas en dépendre.'); return; }
    cf.verifierChiffresFiche(md).forEach(function (m) { erreurs.push('Fiche « ' + l.fiche + ' » : ' + m); });
    const voulu = cf.detailsDepuisFiche(f, mot.details);
    const r = lexique.remplacerChamps(texte, l.mot, { details: voulu });
    if (!r.ok) { erreurs.push('Mot « ' + l.mot + ' » : ' + r.erreur); return; }
    if (r.texte !== texte) { modifies.push(l.mot); texte = r.texte; }
    const enRetard = cf.nombresEnRetard(mot.corps, voulu);
    if (enRetard.length) { avertissements.push('Le texte du mot « ' + l.mot + ' » cite encore ' + enRetard.map(function (n) { return n.replace('.', ','); }).join(', ') + ', qui n\'est plus dans la fiche « ' + l.fiche + ' » : à corriger dans le texte du mot.'); }
  });
  return { ok: !erreurs.length, erreurs: erreurs, avertissements: avertissements, modifies: modifies, texte: texte, original: original, liens: liens };
}

function generer(racine, options) {
  const r = calculer(racine);
  if (r.ok && r.modifies.length && !(options && options.verifierSeulement)) { fs.writeFileSync(path.join(racine, LEXIQUE), r.texte); }
  return r;
}

module.exports = { generer: generer, calculer: calculer, trouverFiche: trouverFiche, REGISTRE: REGISTRE };

if (require.main === module) {
  const verifier = process.argv.includes('--check');
  const r = generer(path.join(__dirname, '..'), { verifierSeulement: verifier });
  r.erreurs.forEach(function (e) { console.error(' - ' + e); });
  r.avertissements.forEach(function (e) { console.log(' - Avertissement : ' + e); });
  if (!r.ok) { console.error('Chiffres du Lexique tirés des fiches : ' + r.erreurs.length + ' erreur(s).'); process.exit(1); }
  if (r.modifies.length) {
    if (verifier) { console.error('Chiffres du Lexique périmés par rapport aux fiches (' + r.modifies.join(', ') + ') : lancez « node scripts/genererChiffresLexique.js ».'); process.exit(1); }
    console.log('Chiffres du Lexique mis à jour depuis les fiches : ' + r.modifies.join(', ') + '.');
  } else { console.log('Chiffres du Lexique tirés des fiches : ' + r.liens.length + ' mot(s), tout est à jour.'); }
}
