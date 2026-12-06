/* Le SON DES FILMS, un seul réglage pour tous les films de l'application (consigne 718, maquette docs/MAQUETTE_MES_REGLAGES_SON_2026-12-06.html, variante A du rappel choisie le 06/12/2026).
   Tous les films sont créés dans modules/video-presentation/videoPresentation.js (deux endroits : le film d'un module ou d'un geste, et l'extrait) : ils appellent sonFilmsAppliquer(video)
   et posent sonFilmsHtmlRappel() ; aucun module n'a rien à faire.
   Ce que la personne règle ici (bouton « Couper le son », curseur) OU directement sur un film (commandes du lecteur) est retenu et appliqué à tous les films.
   Mémoire : sur l'appareil seulement (clé erip_son_films), comme « Mon affichage » : jamais dans la disquette (session).
   Rappel « Le son est coupé » : une bande dans chaque film, visible quand l'attribut data-son-coupe="1" est posé sur <html>, plus un point sur la roue (modules/panneau-affichage/panneauAffichage.css).
   Sur iPhone le volume réglé par programme est ignoré : seule la coupure agit ; le curseur est alors caché. */

var CLE_SON_FILMS = 'erip_son_films';
var SON_FILMS_DEFAUT = { coupe: false, volume: 100 };

/* Logique pure (testée) : un état propre à partir de n'importe quoi. volume : entier de 5 à 100 (0 n'est jamais gardé : couper le son se dit par « coupe »). */
function sonFilmsNormaliser(o) {
  var v = Math.round(Number(o ? o.volume : NaN));
  if (!isFinite(v) || v <= 0) { v = SON_FILMS_DEFAUT.volume; }   // absent, abîmé ou nul : le volume d'origine (couper le son se dit par « coupe », jamais par un volume nul)
  if (v < 5) { v = 5; }
  if (v > 100) { v = 100; }
  return { coupe: !!(o && o.coupe), volume: v };
}

/* Logique pure (testée) : lecture du texte enregistré ; un texte absent ou abîmé donne le réglage d'origine. */
function sonFilmsLire(texte) {
  if (!texte) { return sonFilmsNormaliser(null); }
  try { return sonFilmsNormaliser(JSON.parse(texte)); } catch (e) { return sonFilmsNormaliser(null); }
}

function sonFilmsEcrire(etat) {
  var e = sonFilmsNormaliser(etat);
  return JSON.stringify({ coupe: e.coupe, volume: e.volume });
}

/* Logique pure (testée) : l'état qui suit d'un réglage fait sur UN film (commandes du lecteur). video : { muted, volume (0 à 1) }.
   Un volume ramené à 0 compte comme « son coupé » et le volume d'avant est gardé. */
function sonFilmsApresFilm(etat, video) {
  var avant = sonFilmsNormaliser(etat);
  if (!video) { return avant; }
  var vol = Math.round(Number(video.volume) * 100);
  if (!isFinite(vol)) { vol = avant.volume; }
  if (video.muted || vol <= 0) { return { coupe: true, volume: avant.volume }; }
  return sonFilmsNormaliser({ coupe: false, volume: vol });
}

function sonFilmsMemeEtat(a, b) {
  var x = sonFilmsNormaliser(a), y = sonFilmsNormaliser(b);
  return x.coupe === y.coupe && x.volume === y.volume;
}

/* Phrase d'état du panneau (testée). */
function sonFilmsPhrase(etat) {
  var e = sonFilmsNormaliser(etat);
  return e.coupe ? 'Le son est coupé : aucun film ne fait de bruit.' : 'Le son est activé (volume ' + e.volume + ' sur 100).';
}

/* ---- Dans la page ---- */
var _sonFilmsEtat = null;

function sonFilmsEtat() {
  if (!_sonFilmsEtat) {
    var texte = null;
    try { texte = localStorage.getItem(CLE_SON_FILMS); } catch (e) { texte = null; }
    _sonFilmsEtat = sonFilmsLire(texte);
  }
  return { coupe: _sonFilmsEtat.coupe, volume: _sonFilmsEtat.volume };
}

/* Le téléphone accepte-t-il un volume réglé par programme ? (iPhone : non, la valeur reste à 1.) */
function sonFilmsVolumeReglable() {
  try { var a = document.createElement('audio'); a.volume = 0.5; return a.volume === 0.5; } catch (e) { return true; }
}

/* Pose le réglage commun sur un film (à sa création) et écoute ses propres commandes : un réglage fait sur ce film devient le réglage de tous. */
function sonFilmsAppliquer(video) {
  if (!video || video.__sonBranche) { return; }
  video.__sonBranche = true;
  var e = sonFilmsEtat();
  try { video.muted = e.coupe; if (sonFilmsVolumeReglable()) { video.volume = e.volume / 100; } } catch (err) { /* le navigateur refuse : sans gravité */ }
  video.addEventListener('volumechange', function () {
    var suite = sonFilmsApresFilm(sonFilmsEtat(), { muted: video.muted, volume: video.volume });
    if (!sonFilmsMemeEtat(suite, sonFilmsEtat())) { sonFilmsChanger(suite); }
  });
}

/* Change le réglage commun : mémoire, tous les films ouverts, attribut de la page, panneau. */
function sonFilmsChanger(partiel) {
  var courant = sonFilmsEtat();
  var suite = sonFilmsNormaliser({ coupe: partiel && typeof partiel.coupe !== 'undefined' ? partiel.coupe : courant.coupe, volume: partiel && typeof partiel.volume !== 'undefined' ? partiel.volume : courant.volume });
  if (sonFilmsMemeEtat(suite, courant)) { sonFilmsMajPage(); return; }
  _sonFilmsEtat = suite;
  try { localStorage.setItem(CLE_SON_FILMS, sonFilmsEcrire(suite)); } catch (e) { /* valable jusqu'à l'actualisation de la page */ }
  var reglable = sonFilmsVolumeReglable();
  Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
    if (!v.__sonBranche) { return; }
    try { if (v.muted !== suite.coupe) { v.muted = suite.coupe; } if (reglable && Math.round(v.volume * 100) !== suite.volume) { v.volume = suite.volume / 100; } } catch (e) { /* idem */ }
  });
  sonFilmsMajPage();
}

/* Attribut de la page + panneau « Mes réglages » : tout se met à jour d'un coup. */
function sonFilmsMajPage() {
  if (typeof document === 'undefined') { return; }
  var e = sonFilmsEtat();
  var racine = document.documentElement;
  if (e.coupe) { racine.setAttribute('data-son-coupe', '1'); } else { racine.removeAttribute('data-son-coupe'); }
  var roue = document.getElementById('btnPreferencesAffichage');
  if (roue) {
    var nom = e.coupe ? 'Mes réglages : le son des films est coupé' : 'Mes réglages';
    roue.setAttribute('aria-label', nom);
    roue.setAttribute('title', nom);
  }
  var btn = document.getElementById('sonBtn'), txt = document.getElementById('sonBtnTxt'), ic = document.getElementById('sonIcone'), etat = document.getElementById('sonEtat'), rg = document.getElementById('sonRange');
  if (btn) { btn.classList.toggle('coupe', e.coupe); btn.setAttribute('aria-pressed', e.coupe ? 'true' : 'false'); var i = btn.querySelector('i'); if (i) { i.className = 'bi ' + (e.coupe ? 'bi-volume-up-fill' : 'bi-volume-mute-fill'); } }
  if (txt) { txt.textContent = e.coupe ? 'Remettre le son' : 'Couper le son'; }
  if (ic) { ic.className = 'bi ' + (e.coupe ? 'bi-volume-mute-fill' : 'bi-volume-up-fill'); }
  if (etat) { etat.textContent = sonFilmsPhrase(e); }
  if (rg) { rg.value = String(e.volume); rg.disabled = e.coupe; }
}

/* La bande « Le son est coupé · Remettre le son » posée dans chaque film ; cachée tant que le son est activé (règle CSS sur data-son-coupe). */
function sonFilmsHtmlRappel() {
  return '<div class="rappel-son" role="status"><span><i class="bi bi-volume-mute-fill" aria-hidden="true"></i> Le son est coupé.</span> ' +
    '<button type="button" class="rappel-son-bouton" data-son-remettre="1"><i class="bi bi-volume-up-fill" aria-hidden="true"></i> Remettre le son</button></div>';
}

/* Branchement unique du panneau et des bandes de rappel. */
function sonFilmsBrancher() {
  if (typeof document === 'undefined' || document.__sonFilmsBranche) { return; }
  document.__sonFilmsBranche = true;
  var btn = document.getElementById('sonBtn'), rg = document.getElementById('sonRange');
  if (btn) { btn.addEventListener('click', function () { sonFilmsChanger({ coupe: !sonFilmsEtat().coupe }); }); }
  if (rg) { rg.addEventListener('input', function () { sonFilmsChanger({ volume: Number(rg.value) }); }); }
  var reglable = sonFilmsVolumeReglable();
  var zoneVol = document.getElementById('sonVolume'), noteIphone = document.getElementById('sonIphone');
  if (zoneVol) { zoneVol.hidden = !reglable; }
  if (noteIphone) { noteIphone.hidden = reglable; }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-son-remettre]') : null;
    if (b) { sonFilmsChanger({ coupe: false }); }
  });
  sonFilmsMajPage();
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', sonFilmsBrancher); } else { sonFilmsBrancher(); }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CLE_SON_FILMS: CLE_SON_FILMS, SON_FILMS_DEFAUT: SON_FILMS_DEFAUT, sonFilmsNormaliser: sonFilmsNormaliser, sonFilmsLire: sonFilmsLire, sonFilmsEcrire: sonFilmsEcrire, sonFilmsApresFilm: sonFilmsApresFilm, sonFilmsMemeEtat: sonFilmsMemeEtat, sonFilmsPhrase: sonFilmsPhrase };
}
