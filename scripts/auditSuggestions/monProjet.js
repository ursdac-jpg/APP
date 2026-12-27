/* Mesure de la règle des propositions de « Mon projet » (consigne 1105). Ne change rien à l'application.
   Usage : node scripts/auditSuggestions/monProjet.js
   150 personnes simulées à partir de la fiche d'un métier (aucun métier exercé), avec l'ancienne façon (le classement seul) puis la règle :
   le métier de départ est-il encore proposé, et combien de propositions ne reposent sur rien de concret ? */
const M = require('../../data/metiers.js');
let graine = 7;
const alea = () => (graine = (graine * 48271) % 2147483647) / 2147483647;
const tirer = (l, k) => { const c = (l || []).slice(), o = []; while (c.length && o.length < k) { o.push(c.splice(Math.floor(alea() * c.length), 1)[0]); } return o; };
function mesurer(titre, departs, profilDe) {
  let avant = 0, apres = 0, faibles = 0, total = 0, taille = 0;
  const degres = {};
  departs.forEach((m) => {
    const p = profilDe(m);
    const a = M.rechercherMetiers(p, 15), r = M.metiersProposes(p, 15);
    avant += a.some((x) => x.nom === m.nom) ? 1 : 0;
    apres += r.liste.some((x) => x.nom === m.nom) ? 1 : 0;
    faibles += a.filter((x) => M.degreDeProposition(x, []) < 2).length;
    total += a.length;
    taille += r.liste.length;
    degres[r.degre] = (degres[r.degre] || 0) + 1;
  });
  console.log(titre + ' (' + departs.length + ' personnes)');
  console.log('  métier de départ dans les 15 premiers : ' + avant + ' avant, ' + apres + ' avec la règle');
  console.log('  propositions d’avant que la règle n’aurait pas retenues : ' + Math.round(100 * faibles / total) + ' %');
  console.log('  longueur moyenne de la liste : ' + (taille / departs.length).toFixed(1) + ' ; ' + JSON.stringify(degres));
}
const B = M.baseMetiers;
mesurer('Trois compétences écrites', tirer(B.filter((m) => (m.savoirFaire || []).length >= 3), 150), (m) => ({ savoirFaire: tirer(m.savoirFaire, 3), niveauPersonne: 2 }));
mesurer('Six compétences écrites', tirer(B.filter((m) => (m.savoirFaire || []).length >= 6), 150), (m) => ({ savoirFaire: tirer(m.savoirFaire, 6), niveauPersonne: 2 }));
mesurer('Choix seuls (3 actions, 2 « avec qui »)', tirer(B.filter((m) => (m.actions || []).length >= 3 && (m.activites || []).length >= 2), 150),
  (m) => ({ actions: tirer(m.actions, 3), activites: tirer(m.activites, 2), niveauPersonne: 2 }));
