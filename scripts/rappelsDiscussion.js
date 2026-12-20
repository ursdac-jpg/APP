/* Chaque date « Revoir le » d'un sujet « en discussion » a son rappel dans l'outil (consigne 918, 15/12/2026).
   node scripts/rappelsDiscussion.js          dit les dates sans rappel
   node scripts/rappelsDiscussion.js --creer  les crée (un rappel par date, avec les titres des sujets)
   Une date est couverte dès qu'une tâche non faite de ce jour commence par « En discussion ».
   La même commande signale les statuts à confirmer (consigne 1012) : « voté » ou « en discussion » alors que la date d'application est passée. Elle ne modifie aucune carte. */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..');

function sujets(racine) {
  const d = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu', 'balayage'), liste = [];
  fs.readdirSync(d).filter(f => /^\d{4}-\d{2}\.md$/.test(f)).forEach(f => {
    fs.readFileSync(path.join(d, f), 'utf8').split(/^### /m).slice(1).forEach(b => {
      if (!/^Statut : en discussion/m.test(b)) { return; }
      liste.push({ titre: b.split('\n')[0].trim(), revoir: (b.match(/^Revoir le : (\d{4}-\d{2}-\d{2})/m) || [])[1] || '', source: (b.match(/^Source : .*\((https:[^)]+)\)/m) || [])[1] || '' });
    });
  });
  return liste;
}
function manques(liste, taches) {
  const couvertes = new Set(taches.filter(t => !t.faite && /^En discussion/i.test(t.titre)).map(t => t.date));
  const par = {};
  liste.filter(s => s.revoir && !couvertes.has(s.revoir)).forEach(s => { (par[s.revoir] = par[s.revoir] || []).push(s); });
  return Object.keys(par).sort().map(date => ({ date: date, sujets: par[date] }));
}
// Les mesures dont le statut contredit la date : la date d'application (la même lecture que l'application) est arrivée, le statut dit encore « voté » ou « en discussion ».
function statutsDepasses(racine, auj) {
  // Le module de l'application se lit hors navigateur avec la même doublure de page que les autres scripts.
  require(path.join(R, 'tests', '_domStub.js')).installerStubDom();
  const cadre = require(path.join(R, 'modules', 'comprendre-le-cadre', 'index.js'));
  const d = path.join(racine, 'modules', 'comprendre-le-cadre', 'contenu', 'balayage'), liste = [];
  fs.readdirSync(d).filter(f => /^\d{4}-\d{2}\.md$/.test(f)).forEach(f => {
    fs.readFileSync(path.join(d, f), 'utf8').split(/^### /m).slice(1).forEach(b => {
      const statut = (b.match(/^Statut : (voté|en discussion)/m) || [])[1];
      if (!statut) { return; }
      const vigueur = cadre._comprendreLeCadreDatesDuType((b.match(/^Type : (.*)$/m) || [])[1] || '').vigueur;
      if (vigueur && vigueur <= auj) { liste.push({ titre: b.split('\n')[0].trim(), statut: statut, vigueur: vigueur, fichier: f }); }
    });
  });
  return liste.sort((a, b) => a.vigueur.localeCompare(b.vigueur));
}
module.exports = { sujets: sujets, manques: manques, statutsDepasses: statutsDepasses };

if (require.main === module) {
  const outil = require(path.join(R, 'outils', 'veilleTaches.js')).creerTaches(R);
  const m = manques(sujets(R), outil.lire().taches || []);
  const maintenant = new Date(), auj = [maintenant.getFullYear(), ('0' + (maintenant.getMonth() + 1)).slice(-2), ('0' + maintenant.getDate()).slice(-2)].join('-');
  const depasses = statutsDepasses(R, auj);
  if (depasses.length) {
    console.log('STATUTS À CONFIRMER : la date d’application est passée, à vérifier sur la page officielle.');
    depasses.forEach(x => console.log('  ' + x.titre + ' (' + x.statut + ', s’applique depuis le ' + x.vigueur.split('-').reverse().join('/') + ', ' + x.fichier + ')'));
  } else { console.log('Aucun statut dépassé.'); }
  if (!m.length) { console.log('Chaque date de retour a son rappel.'); return; }
  m.forEach(g => {
    const fr = g.date.split('-').reverse().join('/');
    console.log(fr + ' : ' + g.sujets.map(s => s.titre).join(' ; '));
    if (process.argv.indexOf('--creer') === -1) { return; }
    const r = outil.agir({ op: 'ajouter', titre: 'En discussion : à revoir le ' + fr, date: g.date, quoi: 'Voté, appliqué, abandonné ou toujours en débat ? Puis fiche nouvelle ou mise à jour si c’est décidé : ' + g.sujets.map(s => s.titre).join(' ; '), source: g.sujets[0].source, estimee: true, pourquoi: 'Date de retour écrite sur le sujet.', prefixe: 'veille' });
    console.log(r.ok ? '  rappel créé' : '  refusé : ' + r.erreur);
  });
}
