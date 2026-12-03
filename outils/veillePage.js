/* ============================================================
   veillePage.js  --  « Lire cette page » : l'outil ouvre UNE page publique que l'assistant n'a pas pu lire et en donne le texte (outil de veille, consigne 699, amélioration 5)
   ------------------------------------------------------------
   Pour Denis : au lieu d'ouvrir la page, de tout sélectionner et de coller, il clique et reçoit le texte à relire. Beaucoup de sites officiels refusent la lecture
   automatique (contrôle anti-robot de Légifrance, Vie publique, travail-emploi.gouv.fr) : dans ce cas l'outil le dit simplement et Denis ouvre la page lui-même.
   Jamais de contournement de ces contrôles. Garde-fous identiques à « Retrouver le passage » : adresse https de site public, sans port ni identifiant, jamais un site
   privé ou local, redirections vérifiées une à une, 500 Ko au plus, UNE page par clic, lecture seule, rien n'est gardé ni écrit (le texte revient à l'écran).
   L'adresse vient d'un site listé par l'assistant dans « Sites non ouverts » ou saisie par Denis, qui clique lui-même.
   ============================================================ */
'use strict';
const controle = require('./veilleControle.js');
const { adresseAcceptable } = require('./veillePreuveVerif.js');

const TEXTE_MIN = 300;       // en dessous, la page s'affiche par script ou le site a bloqué : on ne prétend pas l'avoir lue
const TEXTE_PLAFOND = 60000; // texte rendu à l'écran, au plus

// HTML -> texte lisible, avec des retours à la ligne aux endroits où le texte change de paragraphe.
function enTexte(html) {
  const brut = String(html || '').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|ul|ol|h[1-6]|tr|table|section|article|header|footer|nav|blockquote)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ');
  return controle.decoderEntites(brut).split('\n').map(function (l) { return l.replace(/[ \t\u00a0]+/g, ' ').trim(); }).filter(Boolean).join('\n');
}

// donnees : { adresse }. Rend { ok, etat: 'lue' | 'a-ouvrir', adresse, titre, texte, tronque, detail }.
async function lire(donnees, opt) {
  const adresse = String((donnees && donnees.adresse) || '').trim();
  if (!adresseAcceptable(adresse)) { return { ok: false, erreur: 'Seules les adresses https de sites publics, sans numéro de port, peuvent être ouvertes.' }; }
  let lue;
  try { lue = await controle.lirePage(adresse, { fetch: opt && opt.fetch, resoudre: opt && opt.resoudre }); }
  catch (e) { return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: 'Le site n’a pas répondu (ou n’existe pas) : ouvrez la page vous-même.' }; }
  if (lue.etat) { return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: lue.detail || 'Page non lisible : ouvrez-la vous-même.' }; }
  if (lue.statut === 403 || lue.statut === 401 || lue.statut === 429 || lue.statut === 503) { return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: 'Le site refuse la lecture automatique (contrôle anti-robot) : ouvrez la page vous-même.' }; }
  if (lue.statut === 404 || lue.statut === 410) { return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: 'La page n’existe pas à cette adresse (erreur ' + lue.statut + ') : vérifiez l’adresse.' }; }
  if (!(lue.statut >= 200 && lue.statut < 300) || !lue.html) { return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: 'Le site n’a pas donné la page (réponse ' + lue.statut + ') : ouvrez-la vous-même.' }; }
  const texte = enTexte(lue.html);
  if (texte.length < TEXTE_MIN || (texte.length < 1500 && /enable javascript|activer javascript|javascript est (d[ée]sactiv|requis)|just a moment|requires js enabled/i.test(texte.slice(0, 600)))) {
    return { ok: true, etat: 'a-ouvrir', adresse: adresse, detail: 'La page s’affiche par script ou demande une vérification : l’outil ne peut pas la lire. Ouvrez-la vous-même.' };
  }
  const titre = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(lue.html) || [])[1] || '';
  return { ok: true, etat: 'lue', adresse: lue.finale || adresse, titre: controle.decoderEntites(titre).replace(/\s+/g, ' ').trim().slice(0, 200), texte: texte.slice(0, TEXTE_PLAFOND), tronque: texte.length > TEXTE_PLAFOND };
}

module.exports = { lire: lire, enTexte: enTexte };
