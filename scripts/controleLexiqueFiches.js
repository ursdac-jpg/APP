/* ============================================================
   scripts/controleLexiqueFiches.js : « chaque mot du Lexique dit-il la même chose que les fiches qui le citent ? » (consigne 660, 01/12/2026)
   Compare le bloc « Les chiffres à jour » de chaque mot (data/lexique.js) aux fiches de « Comprendre le cadre » qui le citent (index data/lexique-renvois-cadre.js) :
   fiche vérifiée APRÈS le mot, ou chiffre du mot absent de la fiche. Ne réécrit rien, ne bloque rien : le code de sortie est toujours 0 (les signaux sont « à revoir », pas des erreurs).
   La même vérification est visible dans l'outil de veille (section « Le Lexique », filtre « Mots dont une fiche liée est plus récente, ou dit autre chose »).
   Utilisation : npm run lexique:fiches            (résumé et liste des mots à revoir)
                 node scripts/controleLexiqueFiches.js --tout   (liste complète, avec les phrases)
   ============================================================ */
const fs = require('fs');
const path = require('path');
const lexique = require('../outils/veilleLexique.js');
const mf = require('../outils/veilleMotsFiches.js');

const racine = path.join(__dirname, '..');
const lire = (c) => { try { return fs.readFileSync(path.join(racine, c), 'utf8'); } catch (e) { return ''; } };
const mots = lexique.lireMots(lire('data/lexique.js'));
if (!mots) { console.log('data/lexique.js : liste LEXIQUE_FICHES illisible.'); process.exit(0); }
const renvois = mf.lireRenvois(lire('data/lexique-renvois-cadre.js'));
const recoupes = lire('outils/lexique_chiffres_recoupees.txt').split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
const r = mf.controler(mots, renvois, (rayon, id) => {
  if (!/^[a-z0-9-]+$/.test(String(rayon)) || !/^[a-z0-9-]+$/.test(String(id))) { return null; }
  const t = lire('modules/comprendre-le-cadre/contenu/' + rayon + '/' + id + '.md');
  return t ? mf.lireFicheMarkdown(t) : null;
}, recoupes);
const s = r.resume;
console.log('Mots du Lexique avec un bloc de chiffres : ' + s.avecBloc);
console.log('  citant au moins une fiche du cadre : ' + s.avecFiche + ' (sans fiche liée, aucun recoupement possible : ' + s.sansFiche + ')');
console.log('  dont une fiche liée est plus récente que le mot : ' + s.plusRecentes);
console.log('  dont un chiffre du mot est absent de la fiche : ' + s.chiffresAbsents);
console.log('  déjà relus à la main sur la source officielle (non signalés) : ' + s.relus);
console.log('  à revoir au total : ' + s.aRevoir + ' = ' + s.aRevoirFort + ' à revoir (montant, taux, durée ou plafond absent de la fiche) + ' + s.aRegarder + ' à regarder (seulement des âges, des années, ou une fiche plus récente dont les chiffres concordent)');
const tout = process.argv.includes('--tout');
const montrer = (niveau, titre) => {
  const ids = Object.keys(r.parMot).filter((id) => mf.niveauMot(r.parMot[id]) === niveau);
  const liste = tout ? ids : ids.slice(0, 15);
  if (liste.length) { console.log('\n' + titre + (tout ? '' : ' (15 premiers, --tout pour tous)') + ' :'); }
  liste.forEach((id) => { console.log(' - ' + id + (tout ? ' : ' + mf.phrase(r.parMot[id]) : '')); });
};
montrer('fort', 'Mots à revoir');
montrer('faible', 'Mots à regarder, moins urgents');
console.log('\nRien n\'a été modifié. Ces signaux sont à regarder, jamais bloquants : la valeur juste se lit sur la source officielle, pas dans une fiche.');
