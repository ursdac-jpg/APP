/* ============================================================
   scripts/migrerChiffresMotVersFiche.js : fait passer un mot du Lexique à « une seule source pour les chiffres : la fiche » (consigne 682, 02/12/2026)
   Recopie les lignes du bloc « Les chiffres à jour » du mot dans l'en-tête de la fiche (clé « chiffres », avant « revisions »), puis ajoute le mot au registre
   outils/lexique_chiffres_depuis_fiches.txt. Refuse si un nombre du mot ne figure pas dans la fiche (le garde-fou de la fiche) : rien n'est alors écrit.
   Ensuite : node scripts/genererChiffresLexique.js (recopie le bloc du mot depuis la fiche, avec la date de la fiche) puis node scripts/genererBaseVeille.js.
   Utilisation : node scripts/migrerChiffresMotVersFiche.js <mot> <fiche> [<mot> <fiche> ...]
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const lexique = require('../outils/veilleLexique.js');
const cf = require('../outils/veilleChiffresFiches.js');
const gen = require('./genererChiffresLexique.js');

// Rend { ok, erreur, texteFiche, ligneRegistre }. N'écrit rien.
function preparer(racine, idMot, idFiche) {
  const mot = lexique.lireMots(fs.readFileSync(path.join(racine, 'data/lexique.js'), 'utf8')).filter(function (m) { return m.id === idMot; })[0];
  if (!mot) { return { ok: false, erreur: 'Mot introuvable : « ' + idMot + ' ».' }; }
  if (!mot.details || mot.details.illisible || !mot.details.lignes || !mot.details.lignes.length) { return { ok: false, erreur: 'Le mot « ' + idMot + ' » n\'a pas de bloc de chiffres.' }; }
  if (!mot.details.source) { return { ok: false, erreur: 'Le mot « ' + idMot + ' » n\'a pas de source officielle : écrivez-la d\'abord.' }; }
  const chemin = gen.trouverFiche(racine, idFiche);
  if (!chemin) { return { ok: false, erreur: 'Fiche introuvable : « ' + idFiche + ' ».' }; }
  const brut = fs.readFileSync(chemin, 'utf8'), fin = brut.indexOf('\r\n') !== -1 ? '\r\n' : '\n', texte = brut.replace(/\r\n/g, '\n');
  if (/^chiffres:/m.test(texte)) { return { ok: false, erreur: 'La fiche « ' + idFiche + ' » a déjà une clé « chiffres » : à relire à la main.' }; }
  if (!/^revisions:/m.test(texte)) { return { ok: false, erreur: 'La fiche « ' + idFiche + ' » n\'a pas de clé « revisions » : place d\'insertion introuvable.' }; }
  const lignes = mot.details.lignes.map(function (l) { return cf.ligneEntete({ libelle: l.libelle, valeur: l.valeur, categorie: l.categorie, stable: l.peutChanger === false }); });
  // Un mot relu plus récemment que sa fiche (par exemple daté après une relecture de sa source officielle) garde sa date : elle s'écrit dans la fiche, « chiffres_verifie_le »,
  // et le mot prend la plus récente entre cette date et celle de la fiche. Sans cela, la migration ferait reculer la date affichée.
  const dateFiche = (/^verifie_le:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(texte) || [])[1] || '', dateMot = mot.details.verifieLe || '';
  const datee = dateMot && dateMot > dateFiche ? 'chiffres_verifie_le: ' + dateMot + '\n' : '';
  const nouveau = texte.replace(/^revisions:/m, datee + 'chiffres:\n' + lignes.join('\n') + '\nrevisions:');
  const erreurs = cf.verifierChiffresFiche(nouveau);
  if (erreurs.length) { return { ok: false, erreur: 'La fiche « ' + idFiche + ' » ne peut pas porter les chiffres du mot « ' + idMot + ' » : ' + erreurs.join(' ') }; }
  return { ok: true, chemin: chemin, fiche: idFiche, texteFiche: nouveau.replace(/\n/g, fin), ligneRegistre: idMot + ' | ' + idFiche };
}

function migrer(racine, paires) {
  const faits = [], erreurs = [], registre = path.join(racine, gen.REGISTRE);
  const dejaLies = cf.lireLiens(fs.existsSync(registre) ? fs.readFileSync(registre, 'utf8') : '').map(function (l) { return l.mot; });
  const aEcrire = [];
  paires.forEach(function (p) {
    if (dejaLies.indexOf(p.mot) !== -1) { erreurs.push('Le mot « ' + p.mot + ' » est déjà dans le registre.'); return; }
    // Une fiche n'a qu'une liste « chiffres » et chaque mot lié en recopie TOUTE la liste : deux mots ne peuvent pas partager une fiche (ils afficheraient les mêmes lignes).
    if (aEcrire.some(function (x) { return x.fiche === p.fiche; }) || cf.lireLiens(fs.existsSync(registre) ? fs.readFileSync(registre, 'utf8') : '').some(function (l) { return l.fiche === p.fiche; })) { erreurs.push('La fiche « ' + p.fiche + ' » sert déjà de référence à un autre mot : une fiche ne peut en servir qu\'un seul.'); return; }
    const r = preparer(racine, p.mot, p.fiche);
    if (!r.ok) { erreurs.push(r.erreur); return; }
    aEcrire.push(r);
  });
  if (erreurs.length) { return { ok: false, erreurs: erreurs, faits: faits }; }   // tout ou rien
  aEcrire.forEach(function (r) { fs.writeFileSync(r.chemin, r.texteFiche); faits.push(r.ligneRegistre); });
  if (faits.length) {
    const actuel = fs.readFileSync(registre, 'utf8');
    fs.writeFileSync(registre, actuel + (/\n$/.test(actuel) ? '' : '\n') + faits.join('\n') + '\n');
  }
  return { ok: true, erreurs: [], faits: faits };
}

module.exports = { preparer: preparer, migrer: migrer };

if (require.main === module) {
  const args = process.argv.slice(2), paires = [];
  for (let i = 0; i + 1 < args.length; i += 2) { paires.push({ mot: args[i], fiche: args[i + 1] }); }
  if (!paires.length) { console.error('Utilisation : node scripts/migrerChiffresMotVersFiche.js <mot> <fiche> [<mot> <fiche> ...]'); process.exit(1); }
  const r = migrer(path.join(__dirname, '..'), paires);
  r.erreurs.forEach(function (e) { console.error(' - ' + e); });
  if (!r.ok) { console.error('Rien n\'a été écrit.'); process.exit(1); }
  console.log('Migrés : ' + r.faits.join(' ; ') + '. Lancez maintenant : node scripts/genererChiffresLexique.js puis node scripts/genererBaseVeille.js.');
}
