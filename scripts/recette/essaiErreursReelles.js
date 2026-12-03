/* ============================================================
   scripts/recette/essaiErreursReelles.js : les erreurs REELLES vues dans Umami (événement `erreur_js`) qui ont été corrigées, rejouées pour qu'elles ne reviennent pas.
   Règle (recette finale, 30/11/2026) : toute erreur réelle corrigée reçoit ici son cas, dans le même commit que la correction.
   Chaque cas : le geste qui a provoqué l'erreur, rejoué dans le navigateur de test ; réussi quand aucune erreur de page n'apparaît ET que le résultat attendu est là.
   Lancement (depuis la racine du dépôt) : node scripts/recette/essaiErreursReelles.js      Jamais chargé par l'application.
   ============================================================ */
const { ouvrirPage } = require('../parcours/protocole/outils.js');
const resultats = [];
const noter = (ok, texte) => { resultats.push(ok); console.log((ok ? 'ok    ' : 'ECART ') + texte); };

(async () => {
  const o = await ouvrirPage(375);

  // 1. Stage d'immersion (objectif « pmsmp ») : cocher une disponibilité plantait « Cannot read properties of undefined (reading 'dispo') » (Umami, 30/11/2026).
  //    Les détails de l'immersion vivent sous la clé « immersion » ; la disponibilité cochée doit s'y retrouver.
  for (const obj of ['offre', 'spontanee', 'reconversion', 'stage', 'alternance', 'pmsmp', 'formation']) {
    const avant = o.erreurs.length;
    const r = await o.p.evaluate((ob) => {
      dossier.objectif = ob; const b = document.createElement('button'); b.setAttribute('data-dispo', 'Immédiatement'); document.body.appendChild(b);
      try { wireDisponibilite(function () {}); b.click(); const d = detailsObjectifDossier(ob); return { ok: true, dispo: d ? d.dispo.slice() : null }; } catch (e) { return { ok: false, message: e.message }; } finally { b.remove(); }
    }, obj);
    noter(r.ok && o.erreurs.length === avant && r.dispo && r.dispo[0] === 'Immédiatement', 'disponibilité cochée pour l’objectif « ' + obj + ' » : ' + (r.ok ? 'enregistrée ' + JSON.stringify(r.dispo) : 'ERREUR ' + r.message));
  }

  // 2. Même source pour tous les accès aux détails de l'objectif : l'immersion et le stage d'immersion donnent le même jeu de détails.
  const idem = await o.p.evaluate(() => detailsObjectifDossier('pmsmp') === dossier.immersion && detailsObjectifDossier('stage') === dossier.stage && detailsObjectifDossier('offre') === dossier.offre && detailsObjectifDossier(null) === undefined);
  noter(idem, 'detailsObjectifDossier : « pmsmp » mène à « immersion », les autres objectifs à leur propre jeu, aucun objectif donne rien');

  // 3. Nouveautés : toute entrée de la liste a son affichage (couleur, titre) ; sinon « Cannot read properties of undefined (reading 'couleur') ».
  const nv = await o.p.evaluate(() => { try { return NV_ENTREES.every(function (cle) { var e = _NV_ENTREES_AFFICHAGE[cle]; return !!(e && e.couleur && e.titre && e.icone && _NV_EXPLICATIONS[cle]); }); } catch (e) { return false; } });
  noter(nv, 'Nouveautés : chacune des entrées de NV_ENTREES a sa couleur, son titre, son icône et sa présentation');

  noter(o.erreurs.length === 0, 'aucune erreur de page pendant l’essai : ' + o.erreurs.length);
  await o.b.close();
  const ecarts = resultats.filter((x) => !x).length;
  console.log('\nVerdict essai des erreurs réelles : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE'));
  process.exit(ecarts ? 1 : 0);
})();
