/* ============================================================
   veilleAnnuaire.js  --  le numéro d'une structure se retrouve-t-il dans l'annuaire officiel de l'administration ? (outil de veille, poste de Denis)
   ------------------------------------------------------------
   Consigne 749 (étape 1). Pour une structure dont le numéro n'est PAS retrouvé sur les pages de son site, on interroge l'annuaire officiel
   (api-lannuaire.service-public.fr, données publiques) pour la commune de la fiche, et on cherche le même numéro.
   Deux niveaux de preuve, jamais plus :
     - « nom »     : le même numéro ET un mot du nom en commun (ou le sigle : CIO, CCAS...) : le numéro est compté comme retrouvé ;
     - « commune » : le même numéro existe dans l'annuaire de la commune, mais sous un autre nom : NON compté, seulement signalé à Denis.
   Ce que cela ne prouve pas : que le numéro est joignable aujourd'hui, ni que la fiche de l'annuaire est à jour.
   Lecture seule : rien n'est écrit dans un registre, aucune fiche n'est datée. Seule l'adresse de l'annuaire officiel est interrogée (jamais une adresse venue d'une fiche).
   ============================================================ */
'use strict';

const normaliser = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
const URL_ANNUAIRE = 'https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records';
const RE_CODE_INSEE = /^[0-9][0-9ab][0-9]{3}$/i;
const PAGE = 100, MAX_PAGES = 6;                      // 600 fiches au plus par commune (Limoges : environ 180)
const ECART = 200;                                    // millisecondes entre deux demandes
const ATTENTES = [1000, 2000, 4000];                  // après un refus (erreur 429), puis on abandonne
// Mots trop courants pour prouver quoi que ce soit.
const MOTS_VIDES = ['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'pour', 'sur', 'sous', 'dans', 'par', 'un', 'une', 'd', 'l', 'a',
  'centre', 'service', 'services', 'association', 'maison', 'point', 'agence', 'mission', 'espace', 'antenne', 'bureau', 'direction', 'departement', 'departementale', 'departemental',
  'haute', 'vienne', 'dordogne', 'france', 'national', 'nationale', 'region', 'regionale', 'nouvelle', 'aquitaine', 'ville', 'mairie', 'communal', 'communale', 'social', 'sociale', 'public', 'publique'];

const chiffres = function (s) { return String(s || '').replace(/\D/g, ''); };
// Les neuf derniers chiffres : la même règle que le contrôle des pages (05 53..., +33 5 53..., 0033 5 53...).
function national(n) { const d = chiffres(n); return d.length >= 9 ? d.slice(-9) : ''; }
function patienter(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

let departAnnuaire = 0;
async function attendreSonTour(ecart) {
  const maintenant = Date.now(), depart = Math.max(maintenant, departAnnuaire);
  departAnnuaire = depart + ecart;
  if (depart > maintenant) { await patienter(depart - maintenant); }
}

// Les fiches de l'annuaire officiel pour UNE commune (code INSEE) : [{ nom, tels: [neuf chiffres], url }], ou null si l'annuaire ne répond pas.
// reglages : { fetch, ecart, attentes } (pour les essais).
async function lireCommune(codeInsee, reglages) {
  const rg = reglages || {}, appeler = rg.fetch || fetch;
  const code = String(codeInsee || '').toUpperCase();
  if (!RE_CODE_INSEE.test(code)) { return null; }
  const ecart = rg.ecart === undefined ? (rg.fetch ? 0 : ECART) : rg.ecart, attentes = rg.attentes || ATTENTES;
  const fiches = [];
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const url = URL_ANNUAIRE + '?limit=' + PAGE + '&offset=' + (page * PAGE) + '&select=' + encodeURIComponent('nom,telephone,url_service_public') + '&where=' + encodeURIComponent('code_insee_commune="' + code + '"');
      let r;
      for (let essai = 0; ; essai++) {
        await attendreSonTour(ecart);
        r = await appeler(url, { signal: AbortSignal.timeout(20000) });
        if (r.status !== 429 || essai >= attentes.length) { break; }
        await patienter(rg.fetch ? 0 : attentes[essai]);
      }
      if (!r.ok) { return null; }
      const j = await r.json(), res = Array.isArray(j.results) ? j.results : [];
      res.forEach(function (e) {
        let tels = [];
        try { tels = JSON.parse(e.telephone || '[]').map(function (t) { return national(t && t.valeur); }).filter(Boolean); } catch (x) { tels = []; }
        const u = String(e.url_service_public || '');
        fiches.push({ nom: String(e.nom || ''), tels: tels, url: /^https:\/\/lannuaire\.service-public\.gouv\.fr\//.test(u) ? u : '' });
      });
      if (res.length < PAGE) { break; }
    }
  } catch (e) { return null; }
  return fiches;
}

const MOTS_GEOGRAPHIQUES = ['haute', 'vienne', 'dordogne', 'nouvelle', 'aquitaine', 'limousin'];
const ARTICLES = ['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'pour', 'sur', 'sous', 'dans', 'par', 'une', 'd', 'l'];
// Tous les mots du nom, sauf les articles et ceux de la commune (« France services - Nontron » : france, services).
function motsDuNom(texte, aExclure) {
  // Les noms de département et de région ne comptent pas : « Haute-Vienne » dans deux noms ne prouve rien.
  return normaliser(texte).split(' ').filter(function (m) { return m.length > 2 && ARTICLES.indexOf(m) === -1 && MOTS_GEOGRAPHIQUES.indexOf(m) === -1 && (aExclure || []).indexOf(m) === -1; });
}
function motsSignificatifs(texte, aExclure) {
  const exclus = (aExclure || []).concat(MOTS_VIDES);
  return normaliser(texte).split(' ').filter(function (m) { return m.length > 2 && exclus.indexOf(m) === -1; });
}
// Le sigle d'un nom d'annuaire, avant le tiret qui précède la commune : « Centre d'information et d'orientation - Périgueux » -> « cio ».
function sigle(nomAnnuaire) {
  const m = normaliser(String(nomAnnuaire || '').split(new RegExp('\\s[-' + String.fromCharCode(8211, 8212) + ']\\s'))[0]).split(' ').filter(function (x) { return x && ['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'd', 'l'].indexOf(x) === -1; });
  return m.map(function (x) { return x.charAt(0); }).join('');
}

// carte : { nom, commune } ; numeros : [numéro, ...] ; fiches : ce que lireCommune a rendu.
// Rend, pour chaque numéro, null (absent de l'annuaire de la commune) ou { force: 'nom' | 'commune', nom, url } (la meilleure correspondance).
function preuveAnnuaire(carte, numeros, fiches) {
  const c = carte || {}, liste = fiches || [];
  const exclus = normaliser(c.commune).split(' ');
  const mots = motsSignificatifs(c.nom, exclus), tous = motsDuNom(c.nom, exclus);
  return (numeros || []).map(function (n) {
    const nat = national(n);
    if (!nat) { return null; }
    const memes = liste.filter(function (f) { return f.tels.indexOf(nat) !== -1; });
    if (!memes.length) { return null; }
    const fort = memes.filter(function (f) {
      const mf = motsSignificatifs(f.nom, exclus), tf = motsDuNom(f.nom, exclus);
      // un mot distinctif en commun, OU deux mots en commun même courants (« France services », « Maison du département »), OU le sigle
      return mots.some(function (m) { return mf.indexOf(m) !== -1; }) || tous.filter(function (m, i) { return tf.indexOf(m) !== -1 && tous.indexOf(m) === i; }).length >= 2 || (sigle(f.nom).length >= 3 && mots.indexOf(sigle(f.nom)) !== -1);
    })[0];
    const f = fort || memes[0];
    return { force: fort ? 'nom' : 'commune', nom: f.nom, url: f.url };
  });
}

module.exports = { lireCommune: lireCommune, preuveAnnuaire: preuveAnnuaire, national: national, sigle: sigle, URL_ANNUAIRE: URL_ANNUAIRE };
