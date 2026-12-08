/* scripts/parcours/balayageBarres.js (consigne 740 b). Usage : node scripts/parcours/balayageBarres.js <parcours du protocole> [largeur]. Jamais chargé par l’application. */
/* Balayage de la barre d'étapes (consigne 740 b) : rejoue un parcours du protocole et, à chaque NOUVELLE étape atteinte,
   clique chaque étape passée, revient par la barre, compare les champs, puis essaie « Retour ». Usage : node balayage.js <parcours> [largeur] */
const fs = require('fs');
const path = require('path');
const R = require('path').join(__dirname, 'protocole') + '/';
const { Journal, ouvrirPage, pilote } = require(R + 'outils.js');

const PAGE = `
window.__B = (function () {
  var att = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var vis = function (e) { if (!e) { return false; } var r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  var lib = function (e) { return ((e && (e.innerText || e.textContent)) || '').replace(/\\s+/g, ' ').trim(); };
  var pastilles = function () {
    var barre = [].slice.call(document.querySelectorAll('.barre-etapes-bilan')).filter(function (b) { return b.querySelector('.pastille-etape-action'); })[0];
    return barre ? [].slice.call(barre.querySelectorAll('.pastille-etape-action')) : [];
  };
  var nom = function (e) { var l = e.querySelector('.pastille-etape-action-label'); return (l ? l.textContent : e.textContent).trim(); };
  var fenetre = function () { return [].slice.call(document.querySelectorAll('#fenetreERIP, .fenetre-erip-overlay, .modal.show, [role=dialog]')).filter(vis)[0] || null; };
  var champs = function () {
    var o = {};
    [].slice.call(document.querySelectorAll('#app input, #app textarea, #app select')).filter(function (x) { return x.type !== 'file' && x.type !== 'hidden' && vis(x); }).forEach(function (x, i) {
      o[x.id || x.name || (x.type + '#' + i)] = (x.type === 'checkbox' || x.type === 'radio') ? x.checked : x.value;
    });
    return o;
  };
  var etat = function () {
    var p = pastilles(), c = p.filter(function (e) { return e.classList.contains('pastille-etape-action-courante'); })[0];
    var h = [].slice.call(document.querySelectorAll('#app h1, #app h2')).filter(vis)[0];
    var bas = window.__P.boutonAvant();
    var suite = [].slice.call(document.querySelectorAll('#app button')).filter(function (b) { return vis(b) && !b.disabled && /Continuer|Voir |Suivant|→|Choisir|Reprendre/.test(b.innerText); }).map(lib).slice(0, 5);
    var f = fenetre();
    return {
      noms: p.map(nom), courante: c ? nom(c) : null, index: c ? p.indexOf(c) : -1,
      marques: p.filter(function (e) { return e.classList.contains('pastille-etape-a-revoir'); }).map(nom),
      cliquables: p.map(function (e, i) { return e.tagName === 'A' ? i : -1; }).filter(function (i) { return i >= 0; }),
      h1: h ? lib(h).slice(0, 70) : '', hash: location.hash, avant: bas ? lib(bas) + (bas.disabled ? ' (grisé)' : '') : '', suite: suite,
      champs: champs(), fenetre: f ? lib(f).slice(0, 160) : '',
      texte: (document.getElementById('app').innerText || '').replace(/\\s+/g, ' ').length
    };
  };
  var fermer = async function () {
    var f = fenetre(); if (!f) { return; }
    var b = [].slice.call(f.querySelectorAll('button')).filter(function (x) { return vis(x) && /Annuler|Rester|Fermer|Non|Garder|×/.test(x.innerText + (x.getAttribute('aria-label') || '')); })[0];
    if (b) { b.click(); } else { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
    await att(600);
  };
  var cliquer = async function (i) { var p = pastilles()[i]; if (!p || p.tagName !== 'A') { return false; } p.click(); await att(1300); return true; };
  var cliquerNom = async function (n) { var p = pastilles(); for (var i = 0; i < p.length; i++) { if (nom(p[i]) === n && p[i].tagName === 'A') { return cliquer(i); } } return false; };
  var retour = async function () { var b = window.__P.boutonRetour(); if (!b) { return false; } b.click(); await att(1300); return true; };
  var court = function (e) { return (e.courante ? '[' + e.courante + '] ' : '') + '« ' + e.h1 + ' »'; };
  var diff = function (a, b) {
    var d = [];
    Object.keys(a.champs).forEach(function (k) { if (b.champs[k] !== undefined && b.champs[k] !== a.champs[k]) { d.push(k + ' : ' + JSON.stringify(a.champs[k]).slice(0, 50) + ' -> ' + JSON.stringify(b.champs[k]).slice(0, 50)); } if (b.champs[k] === undefined && a.champs[k] !== '' && a.champs[k] !== false) { d.push(k + ' : champ disparu (valait ' + JSON.stringify(a.champs[k]).slice(0, 40) + ')'); } });
    return d;
  };
  return {
    etat: etat,
    balayer: async function () {
      var dep = etat(), lignes = [], perdu = false;
      for (var k = 0; k < dep.cliquables.length && !perdu; k++) {
        var i = dep.cliquables[k], cible = dep.noms[i];
        if (!(await cliquer(i))) { lignes.push({ g: 'ECART', t: court(dep) + ' : pastille « ' + cible + ' » plus cliquable' }); continue; }
        var arr = etat();
        if (arr.fenetre) { lignes.push({ g: 'fenetre', t: court(dep) + ' -> « ' + cible + ' » ouvre : ' + arr.fenetre }); await fermer(); arr = etat(); }
        var base = court(dep) + ' --' + cible + '--> ' + court(arr);
        var neuves = arr.marques.filter(function (m) { return dep.marques.indexOf(m) === -1; });
        if (neuves.length) { lignes.push({ g: 'A-REVOIR', t: base + ' : « ! » apparaît sur ' + neuves.join(', ') + ' sans rien modifier' }); }
        if (arr.courante && arr.courante !== cible) { lignes.push({ g: 'ECART', t: base + ' : la pastille mène à une autre étape' }); }
        if (arr.h1 === dep.h1 && arr.courante === dep.courante) { lignes.push({ g: 'ECART', t: base + ' : rien ne change' }); continue; }
        var avance = (arr.avant && !/grisé/.test(arr.avant)) || arr.suite.length > 0;
        lignes.push({ g: avance ? 'saut' : 'SANS-SUITE', t: base + ' | bas : ' + (arr.avant || 'aucun') + ' | dans la page : ' + (arr.suite.join(' ; ') || 'aucun') });
        // Retour par la barre à l'étape d'où l'on vient
        if (await cliquerNom(dep.courante)) {
          var rev = etat(); if (rev.fenetre) { lignes.push({ g: 'fenetre', t: base + ' puis barre : ' + rev.fenetre }); await fermer(); rev = etat(); }
          var d = diff(dep, rev);
          if (rev.h1 !== dep.h1) { lignes.push({ g: 'autre-ecran', t: base + ' puis barre « ' + dep.courante + ' » : arrive ' + court(rev) }); }
          else if (d.length) { lignes.push({ g: 'PERTE', t: base + ' puis barre : ' + d.join(' | ') }); }
        } else { lignes.push({ g: 'ECART', t: base + ' : impossible de revenir par la barre à « ' + dep.courante + ' »' }); perdu = true; break; }
        // « Retour » après le saut
        if (await cliquer(i)) {
          if (etat().fenetre) { await fermer(); }
          if (await retour()) {
            var r = etat(); if (r.fenetre) { lignes.push({ g: 'fenetre', t: base + ' puis Retour : ' + r.fenetre }); await fermer(); r = etat(); }
            lignes.push({ g: 'retour', t: base + ' puis Retour -> ' + court(r) + ' ' + r.hash });
            if (r.h1 !== dep.h1 || r.courante !== dep.courante) {
              if (!(await cliquerNom(dep.courante))) { history.back(); await att(1500); if (etat().courante !== dep.courante) { await cliquerNom(dep.courante); } }
              if (etat().courante !== dep.courante && dep.hash) { naviguerVers(dep.hash.slice(1)); await att(1500); if (etat().courante !== dep.courante) { await cliquerNom(dep.courante); } }
              var s = etat();
              if (s.courante !== dep.courante) { lignes.push({ g: 'perdu', t: base + ' : balayage interrompu, resté sur ' + court(s) }); perdu = true; }
            }
          } else { lignes.push({ g: 'ECART', t: base + ' : pas de Retour' }); }
        } else { lignes.push({ g: 'ECART', t: base + ' : second clic impossible' }); }
      }
      return { lignes: lignes, perdu: perdu };
    }
  };
})();
`;

(async () => {
  const nom = process.argv[2];
  const largeur = Number(process.argv[3]) || 1280;
  const parcours = require(R + nom + '.js');
  const j = new Journal(nom);
  const { b, p, erreurs } = await ouvrirPage(largeur);
  await p.addScriptTag({ content: PAGE });
  const a = pilote(p, j);
  const faits = new Set();
  const sorties = [];
  let stop = false, nbErr = 0;
  const verifier = a.verifier;
  a.verifier = async (attendu) => {
    const e = await verifier(attendu);
    if (!stop) {
      const s = await p.evaluate(() => window.__B && window.__B.etat());
      const cle = s ? s.noms.join('>') + '@' + s.index : '';
      if (s && s.index > 0 && s.cliquables.length && !s.fenetre && !faits.has(cle)) {
        faits.add(cle);
        try {
          const r = await p.evaluate(() => window.__B.balayer());
          r.lignes.forEach((l) => sorties.push(l));
          if (r.perdu) { stop = true; }
        } catch (err) { sorties.push({ g: 'ECART', t: 'balayage en erreur : ' + err.message.slice(0, 200) }); stop = true; }
        erreurs.slice(nbErr).forEach((x) => sorties.push({ g: 'ERREUR', t: x }));
        nbErr = erreurs.length;
      }
    }
    return e;
  };
  try { await parcours.jouer(a, j); } catch (e) { sorties.push({ g: 'arret', t: e.message.slice(0, 200) }); }
  fs.mkdirSync(path.join(__dirname, 'protocole', 'sorties', 'balayage'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'protocole', 'sorties', 'balayage', nom + '_' + largeur + '.json'), JSON.stringify({ etapes: [...faits], sorties, ecarts: j.lignes.filter((l) => l.n === 'ECART').map((l) => l.t), erreurs }, null, 1));
  console.log(nom + ' : ' + faits.size + ' étapes balayées, ' + sorties.filter((l) => /ECART|PERTE|SANS-SUITE|ERREUR|perdu|autre-ecran|A-REVOIR/.test(l.g)).length + ' points à regarder, ' + j.lignes.filter((l) => l.n === 'ECART').length + ' écarts de parcours, ' + erreurs.length + ' erreurs');
  await b.close();
})();
