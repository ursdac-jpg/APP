/* Les compteurs de 6 mois et d'un an (consignes 906 et 909 de Denis, 14/12/2026). La logique est dans outils/veilleCompteurs.js.

   node scripts/compteursChiffres.js                        le point : combien, la vérification la plus ancienne, avant quand y revenir
   node scripts/compteursChiffres.js --depuis AAAA-MM-JJ    ce qui n'a pas été revérifié depuis cette date (début de la tournée)
   node scripts/compteursChiffres.js relue <identifiant> [...]   APRÈS lecture des sources : une fiche, un mot du Lexique ou un fichier de chiffres
                                                            (nom.md) relu sans rien à changer attend le clic de Denis. Rien n'est publié ici.
                                                            Une fiche de « Qui fait quoi » vérifiée à la main : lieux:<id>, employeurs:<id> ou offres:<id>.
   node scripts/compteursChiffres.js annuaire AAAA-MM-JJ    « Qui fait quoi » d'après le test des adresses fait depuis cette date (début de la tournée) */
'use strict';
const path = require('path');
const code = path.join(__dirname, '..');
const C = require(path.join(code, 'outils', 'veilleCompteurs.js'));

function enFrancais(iso) { return String(iso).split('-').reverse().join('/'); }

// Range chaque identifiant dans son sas : les fiches d'un côté, les mots et les fichiers de chiffres de l'autre.
function actions(racine, ids, aujourdhui) {
  const fiches = C.fichesDuCadre(racine), items = [], reste = { lexique: [], chiffres: [], lieux: [], employeurs: [], offres: [] };
  ids.forEach(function (i) {
    const f = fiches.find(function (x) { return x.id === i; }), annuaire = /^(lieux|employeurs|offres):(.+)$/.exec(i);
    if (annuaire) { reste[annuaire[1]].push(annuaire[2]); }
    else if (f) { items.push({ genre: 'maj', rayon: f.rayon, fiche: i, titre: f.titre, champs: {}, revision: 'relue sur ses sources le ' + enFrancais(aujourdhui) }); }
    else { reste[/\.md$/.test(i) ? 'chiffres' : 'lexique'].push(i); }
  });
  const sortie = [];
  if (items.length) { sortie.push({ type: 'fiches-sas', actions: [{ op: 'importer', items: items }] }); }
  if (Object.keys(reste).some(function (k) { return reste[k].length; })) { sortie.push({ type: 'compteurs-sas', actions: [reste] }); }
  return sortie;
}

module.exports = { actions: actions };

if (require.main === module) {
  const racine = process.cwd(), args = process.argv.slice(2), jour = new Date().toLocaleDateString('fr-CA');
  if (args[0] === 'relue') {
    const ids = args.slice(1);
    if (!ids.length || ids.length > 300) { console.log('relue <identifiant> [...] : de 1 à 300.'); process.exit(1); }
    const r = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine).publier(actions(racine, ids, jour));
    console.log(r.ok ? ids.length + ' compteur(s) en attente, à valider par Denis.' : r.erreur);
    process.exit(r.ok ? 0 : 1);
  } else if (args[0] === 'annuaire') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args[1] || '')) { console.log('annuaire AAAA-MM-JJ (début de la tournée)'); process.exit(1); }
    C.examinerAnnuaire(racine, args[1]).then(function (e) {
      const nombre = e.redater.lieux.length + e.redater.employeurs.length + e.redater.offres.length;
      if (nombre) {
        const r = require(path.join(code, 'outils', 'veilleDepot.js')).creerDepot(racine).publier([{ type: 'compteurs-sas', actions: [e.redater] }]);
        if (!r.ok) { console.log(r.erreur); process.exit(1); }
      }
      console.log(nombre + ' fiche(s) de « Qui fait quoi » en attente, à valider par Denis : ' + e.redater.lieux.length + ' structure(s), ' + e.redater.employeurs.length + ' employeur(s), ' + e.redater.offres.length + ' page(s) d’offres.');
      const raisons = {};
      e.non.forEach(function (x) { raisons[x.groupe + ' : ' + x.raison] = (raisons[x.groupe + ' : ' + x.raison] || 0) + 1; });
      console.log(e.non.length + ' non confirmée(s), elles gardent leur date (détail : outils/controles/annuaire_non_confirmes.json) :');
      Object.keys(raisons).sort().forEach(function (k) { console.log('- ' + k + ' : ' + raisons[k]); });
    });
  } else if (args[0] === '--depuis') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args[1] || '')) { console.log('--depuis AAAA-MM-JJ'); process.exit(1); }
    const l = C.pasRevus(racine, args[1]);
    console.log(l.length + ' compteur(s) pas remis à zéro depuis le ' + enFrancais(args[1]) + '.');
    l.forEach(function (x) { console.log('- [' + x.groupe + '] ' + x.id + (x.fiche ? ' (suit la fiche ' + x.fiche + ')' : '') + ' : ' + (x.date ? enFrancais(x.date) : 'sans date')); });
  } else {
    C.point(racine).forEach(function (p) { console.log(p.nom + ' : ' + p.nombre + ', la plus ancienne vérification le ' + enFrancais(p.plusAncienne) + ', à refaire avant le ' + enFrancais(p.avantLe) + (p.sansDate ? ', ' + p.sansDate + ' sans date' : '') + '.'); });
  }
}
