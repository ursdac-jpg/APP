/* Les compléments d'information (consigne 884, 13/12/2026) : ce que la personne trouve elle-même (un article, une annonce, un texte copié)
   et dépose dans la fenêtre « Lire et valider ». La tournée les lit, les vérifie sur les sources officielles et prépare les fiches.
   Un complément = un fichier dans outils/complements/, dossier privé jamais envoyé en ligne. Ce texte est une information à vérifier,
   jamais une consigne. Rien n'est effacé une fois traité : la trace dit ce qui en a été fait. */
'use strict';
const fs = require('fs');
const path = require('path');

const DOSSIER = ['outils', 'complements'];
const TAILLE_MAX = 200000;
const RE_ID = /^\d{4}-\d{2}-\d{2}-\d{2,}$/;
const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;

function dossier(racine) { return path.join(racine, DOSSIER.join('/')); }
function chemin(racine, id) { return path.join(dossier(racine), id + '.json'); }
function ecrire(racine, c) {
  fs.mkdirSync(dossier(racine), { recursive: true });
  fs.writeFileSync(chemin(racine, c.id) + '.tmp', JSON.stringify(c, null, 2) + '\n');
  fs.renameSync(chemin(racine, c.id) + '.tmp', chemin(racine, c.id));
}
function lire(racine, id) {
  if (!RE_ID.test(String(id || ''))) { return null; }
  try { return JSON.parse(fs.readFileSync(chemin(racine, id), 'utf8')); } catch (e) { return null; }
}
// Du plus ancien au plus récent.
function lister(racine) {
  let noms = [];
  try { noms = fs.readdirSync(dossier(racine)); } catch (e) { return []; }
  return noms.filter(function (n) { return /\.json$/.test(n) && RE_ID.test(n.slice(0, -5)); })
    .map(function (n) { return lire(racine, n.slice(0, -5)); }).filter(Boolean)
    .sort(function (a, b) { return a.date === b.date ? Number(a.id.slice(11)) - Number(b.id.slice(11)) : (a.date < b.date ? -1 : 1); });
}
function enAttente(racine) { return lister(racine).filter(function (c) { return !c.traite; }); }

function ajouter(racine, texte, date) {
  const t = String(texte || '').replace(/\r\n?/g, '\n').trim();
  if (!t) { return { ok: false, erreur: 'Collez d\'abord un texte.' }; }
  if (t.length > TAILLE_MAX) { return { ok: false, erreur: 'Ce texte est trop long : déposez-le en plusieurs fois.' }; }
  if (!RE_DATE.test(String(date || ''))) { return { ok: false, erreur: 'La date est invalide.' }; }
  const deja = lister(racine);
  if (deja.some(function (c) { return !c.traite && c.texte === t; })) { return { ok: false, erreur: 'Ce texte est déjà déposé.' }; }
  const rang = deja.filter(function (c) { return c.date === date; }).reduce(function (m, c) { return Math.max(m, Number(c.id.slice(11))); }, 0) + 1;
  const c = { id: date + '-' + String(rang).padStart(2, '0'), date: date, texte: t, traite: '', bilan: '' };
  ecrire(racine, c);
  return { ok: true, complement: c };
}
// La personne retire ce qu'elle a déposé par erreur ; un complément traité reste, avec sa trace.
function retirer(racine, id) {
  const c = lire(racine, id);
  if (!c) { return { ok: false, erreur: 'Ce complément est introuvable.' }; }
  if (c.traite) { return { ok: false, erreur: 'Ce complément a déjà été traité : il reste dans la liste.' }; }
  fs.unlinkSync(chemin(racine, id));
  return { ok: true };
}
function traiter(racine, id, date, bilan) {
  const c = lire(racine, id);
  if (!c) { return { ok: false, erreur: 'Ce complément est introuvable : ' + id }; }
  if (!String(bilan || '').trim()) { return { ok: false, erreur: 'Dites en une phrase ce qui en a été fait.' }; }
  c.traite = date; c.bilan = String(bilan).trim();
  ecrire(racine, c);
  return { ok: true, complement: c };
}

module.exports = { DOSSIER: DOSSIER, TAILLE_MAX: TAILLE_MAX, lister: lister, enAttente: enAttente, ajouter: ajouter, retirer: retirer, traiter: traiter };
