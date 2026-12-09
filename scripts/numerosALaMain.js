'use strict';
// Consigne 749, étape 3 : la liste des numéros que le contrôle n'a PAS prouvés, rangés par raison, pour les traiter par groupes.
// Lecture seule : lit le dernier test gardé sur ce poste (outils/controles/registre_lieux.json et registre_employeurs.json) et les deux registres ; écrit seulement outils/retours/numeros-restants/a-la-main.txt (dossier ignoré par Git).
// Usage : node scripts/numerosALaMain.js
const fs = require('fs');
const path = require('path');
const racine = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const L = require(path.join(racine, 'modules', 'mon-territoire', 'logique.js'));
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8');
const chiffres = (n) => String(n || '').replace(/\D/g, '');
const nat = (n) => { const d = chiffres(n); return d.length >= 9 ? d.slice(-9) : d; };
const verifies = (() => { try { return require(path.join(racine, 'outils', 'controles', 'test_numeros_verifies.json')).numeros || {}; } catch (e) { return {}; } })();

const registres = [
  { f: 'lieux', lignes: L.mtParserRegistre(lire('modules/mon-territoire/contenu/lieux.txt'), L.MT_COLONNES_LIEUX).lignes, adresse: (l) => l.site },
  { f: 'employeurs', lignes: L.mtParserEmployeurs(lire('modules/mon-territoire/contenu/employeurs.txt')).lignes, adresse: (l) => l.site }
];
const GROUPES = {
  absent: 'A. Le site a été lu mais le numéro n’y est pas : ouvrez la page « Contact » ou « Nous trouver » du site',
  ferme: 'B. Le site refuse les robots ou ne répond pas : ouvrez-le vous-même et cherchez le numéro',
  sanssite: 'C. Pas de site (ou site disparu) : cherchez le site ou le numéro, ou confirmez qu’il n’y en a pas',
  faible: 'D. Le même numéro est dans l’annuaire officiel sous un autre nom : à confirmer'
};
const sortie = { absent: [], ferme: [], sanssite: [], faible: [] };
let prouves = 0, total = 0, fichesSansTest = 0;
registres.forEach((reg) => {
  let res = {};
  try { res = require(path.join(racine, 'outils', 'controles', 'registre_' + reg.f + '.json')).cartes || {}; } catch (e) { res = {}; }
  reg.lignes.forEach((l) => {
    const r = res[l.id], ver = verifies[reg.f + ':' + l.id];
    const nums = [];
    if (reg.f === 'employeurs') { (l.etablissementsListe || []).forEach((e) => { if (e.telephone) { nums.push({ n: e.telephone, ou: e.commune }); } }); if (l.telephone) { nums.unshift({ n: l.telephone, ou: 'standard' }); } }
    else if (l.telephone) { nums.push({ n: l.telephone, ou: l.commune || '' }); }
    if (!nums.length) { return; }
    if (!r) { fichesSansTest++; }
    nums.forEach((x) => {
      total++;
      const t = r && (r.numeros || []).find((m) => nat(m.numero) === nat(x.n));
      const prouve = (t && t.trouve) || (ver && (ver.numeros || []).indexOf(chiffres(x.n)) !== -1);
      if (prouve) { prouves++; return; }
      let g = 'absent';
      if (t && t.annuaire && !t.trouve) { g = 'faible'; }
      else if (!r) { g = 'sanssite'; }
      else if (r.motif === 'refuse' || r.motif === 'sans-reponse') { g = 'ferme'; }
      else if (r.motif === 'sans-site' || r.motif === 'introuvable') { g = 'sanssite'; }
      sortie[g].push({ reg: reg.f, id: l.id, nom: l.nom, ou: x.ou, numero: x.n, site: reg.adresse(l) || '', annuaire: t && t.annuaire ? t.annuaire.nom : '' });
    });
  });
});
const lignes = ['Numéros que le contrôle n’a pas prouvés (liste faite le ' + new Date().toISOString().slice(0, 10) + ', d’après le dernier test gardé sur ce poste).',
  'Total : ' + total + ' numéros, ' + prouves + ' prouvés (page, annuaire officiel ou vérifié par vous), ' + (total - prouves) + ' à regarder à la main.', ''];
Object.keys(GROUPES).forEach((g) => {
  lignes.push(GROUPES[g] + ' (' + sortie[g].length + ')');
  sortie[g].sort((a, b) => (a.reg + a.nom).localeCompare(b.reg + b.nom, 'fr')).forEach((x) => {
    lignes.push('  ' + (x.reg === 'lieux' ? 'structure' : 'employeur') + ' | ' + x.nom + ' | ' + x.ou + ' | ' + x.numero + (x.site ? ' | ' + x.site : '') + (x.annuaire ? ' | annuaire : ' + x.annuaire : '') + ' | ' + x.id);
  });
  lignes.push('');
});
const dossierSortie = path.join(racine, 'outils', 'retours', 'numeros-restants');
fs.mkdirSync(dossierSortie, { recursive: true });
fs.writeFileSync(path.join(dossierSortie, 'a-la-main.txt'), lignes.join('\n'), 'utf8');
console.log(lignes.slice(0, 3).join('\n'));
Object.keys(GROUPES).forEach((g) => console.log(g, sortie[g].length));
