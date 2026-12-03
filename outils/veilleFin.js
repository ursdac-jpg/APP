/* ============================================================
   veilleFin.js  --  « fin de parcours » de l'onglet « Travailler avec Claude » (outil de veille, consigne 699, amélioration 2)
   ------------------------------------------------------------
   Aide à ne rien oublier à la fin d'un parcours : dit quelles fiches se retrouvent dans « Ce qui a changé récemment » (bloc « Dans les fiches » de Nouveautés)
   et si ce bloc est à jour par rapport au journal des modifications. LECTURE SEULE : un seul fichier lu (modules/comprendre-le-cadre/donnees/fiches-recentes.json,
   chemin fixe), et le journal par le générateur existant. Rien n'est écrit, aucun accès réseau.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

function creerFin(racine) {
  const fichier = path.join(racine, 'modules', 'comprendre-le-cadre', 'donnees', 'fiches-recentes.json');
  // { ok, recentes: { identifiant: 'AAAA-MM-JJ' } (dernière date au journal), aJour: le fichier correspond au journal }
  function etat() {
    let liste;
    try { liste = JSON.parse(fs.readFileSync(fichier, 'utf8')); } catch (e) { return { ok: false, erreur: 'Le fichier des fiches récentes est illisible ou absent.' }; }
    if (!Array.isArray(liste)) { return { ok: false, erreur: 'Le fichier des fiches récentes est illisible.' }; }
    const recentes = {};
    liste.forEach(function (x) { if (x && typeof x.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date || '')) { recentes[x.id] = x.date; } });
    let aJour = null;
    try {
      const G = require(path.join(__dirname, '..', 'scripts', 'genererFichesRecentes.js'));
      aJour = fs.readFileSync(fichier, 'utf8').replace(/\r\n/g, '\n') === G.texteSortie(G.construire());
    } catch (e) { aJour = null; }
    return { ok: true, recentes: recentes, aJour: aJour };
  }
  return { etat: etat };
}

module.exports = { creerFin: creerFin };
