/* ============================================================
   modules/entretien-editor/schemasEntretien.js (24/12/2026, consigne 1045)
   ------------------------------------------------------------
   La fiche d'entretien vue d'un coup d'œil : « Une question, une carte »,
   « Me présenter en cinq temps » et « Le jour J » (maquette
   docs/MAQUETTE_LETTRES_ET_FICHES_ENTRETIEN_2026-12-23.html, B2 à B4).
   Les schémas reprennent ce que la fiche contient déjà
   (normaliserDonneesEntretien) : ils s'ajoutent à la fiche et au Word,
   ils ne remplacent rien. « Le jour J » est le même texte pour tout le monde.
   ============================================================ */

// Noms des cinq pas : seulement quand la réponse donne bien cinq idées (l'ordre suit la demande), sinon les pas sont numérotés.
var SE_ROLES = ['Qui je suis', 'Le plus proche', 'Ma qualité', 'Pourquoi ce poste', 'La suite'];
// Le jour J : [image, geste, explication, phrase à dire]. {nom} est remplacé par le prénom et le nom s'ils sont connus.
var SE_JOUR = [
  ['&#128345;', 'Arriver dix minutes avant', 'Repérez le trajet la veille.', ''],
  ['&#128193;', 'Apporter ses papiers', 'Deux CV imprimés, l’offre, vos questions.', ''],
  ['&#128277;', 'Éteindre son téléphone', 'Avant d’entrer dans le bâtiment.', ''],
  ['&#128075;', 'Dire bonjour et son nom', 'Serrez la main seulement si on vous la tend.', '« Bonjour, je m’appelle {nom}, nous avons rendez-vous. »'],
  ['&#129681;', 'S’asseoir quand on vous le propose', 'Posez les deux pieds au sol, respirez.', '« Merci. »'],
  ['&#9993;&#65039;', 'Remercier et demander la suite', 'Puis un court message le soir.', '« Merci pour cet entretien. Quand aurai-je une réponse ? »']
];
var seEtat = { vue: '', question: 0, cache: false, cachees: {} };
var seRedimension = false;

function seEchapper(t) {
  return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function seMajuscule(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; }

// Les idées pour se présenter : une par pas (séparées par des points-virgules dans la réponse).
function seIdees(presentation) {
  return String(presentation || '').split(/\s*;\s*|\r?\n+/).map(function (i) {
    return seMajuscule(i.replace(/\s+/g, ' ').trim().replace(/[.;]+$/, ''));
  }).filter(Boolean);
}
// Un texte d'un seul bloc (ancienne fiche) ne fait pas des pas : la vue n'est alors pas proposée.
function seTempsPossible(idees) { return idees.length >= 3 && idees.length <= 8; }

function seNom(donnees) {
  var id = (donnees && donnees.identite) || {};
  return [id.prenom, id.nom].filter(Boolean).join(' ') || '…';
}

// Les vues possibles avec ce que la fiche contient.
function seVues(donnees) {
  var vues = [];
  var idees = seIdees(donnees.presentation);
  if ((donnees.questionsAnticipees || []).length) { vues.push({ id: 'question', nom: 'Une question, une carte' }); }
  if (seTempsPossible(idees)) { vues.push({ id: 'temps', nom: idees.length === 5 ? 'Me présenter en cinq temps' : 'Me présenter, pas à pas' }); }
  if (vues.length) { vues.push({ id: 'jour', nom: 'Le jour J' }); }
  return vues;
}

function seHtmlQuestion(donnees, numero, cache) {
  var questions = donnees.questionsAnticipees || [];
  if (!questions.length) { return ''; }
  var i = Math.max(0, Math.min(numero, questions.length - 1));
  var q = questions[i];
  var pistes = (q.pistes || []).filter(Boolean);
  var amorce = String(q.amorce || '').trim();
  return '<div class="se-relie se-qc' + (cache ? ' se-cache' : '') + '"><svg class="se-liens" aria-hidden="true"></svg>' +
    '<div class="se-q" data-se-centre><span class="se-num">Question ' + (i + 1) + ' sur ' + questions.length + '</span>' + seEchapper(q.question) + '</div>' +
    pistes.map(function (p, k) { return '<div class="se-piste se-p' + Math.min(k, 3) + '" data-se-relie>' + seEchapper(p) + '</div>'; }).join('') +
    '</div>' +
    (cache ? '<p class="se-amorce">Répondez à voix haute, puis touchez « Voir mes repères ».</p>'
      : amorce ? '<p class="se-amorce">&#128172; Pour commencer : <strong>« ' + seEchapper(amorce) + ' »</strong></p>' : '') +
    '<div class="se-outils">' +
    '<button type="button" class="btn btn-outline-primary" data-se-action="precedente"' + (i === 0 ? ' disabled' : '') + '>&#8592; Question précédente</button>' +
    '<button type="button" class="btn btn-outline-primary" data-se-action="cacher" aria-pressed="' + !!cache + '">' + (cache ? 'Voir mes repères' : 'M’entraîner : cacher les repères') + '</button>' +
    '<button type="button" class="btn btn-primary" data-se-action="suivante"' + (i === questions.length - 1 ? ' disabled' : '') + '>Question suivante &#8594;</button></div>' +
    '<div class="se-points">' + questions.map(function (x, k) {
      return '<button type="button" data-se-question="' + k + '" aria-label="Question ' + (k + 1) + '" aria-current="' + (k === i) + '">' + (k + 1) + '</button>';
    }).join('') + '</div>';
}

function seHtmlTemps(donnees, cachees) {
  var idees = seIdees(donnees.presentation);
  if (!seTempsPossible(idees)) { return ''; }
  var vide = idees.every(function (x, k) { return !cachees[k]; });
  return '<div class="se-outils"><button type="button" class="btn btn-outline-primary" data-se-action="tout">' + (vide ? 'M’entraîner : cacher les idées' : 'Tout montrer') + '</button>' +
    '<span class="se-aide">Touchez une case pour la cacher ou la revoir.</span></div>' +
    '<ol class="se-temps" style="--se-n:' + idees.length + '">' + idees.map(function (idee, k) {
      return '<li><span class="se-rond" aria-hidden="true">' + (k + 1) + '</span>' +
        (idees.length === 5 ? '<span class="se-role">' + SE_ROLES[k] + '</span>' : '<span class="se-role">Idée ' + (k + 1) + '</span>') +
        '<button type="button" data-se-idee="' + k + '"' + (cachees[k] ? ' class="se-cachee"' : '') + '>' + (cachees[k] ? 'Vous vous en souvenez ?' : seEchapper(idee)) + '</button></li>';
    }).join('') + '</ol>';
}

function seHtmlJour(donnees) {
  var nom = seEchapper(seNom(donnees));
  return '<ol class="se-jour">' + SE_JOUR.map(function (j) {
    return '<li><span class="se-ico" aria-hidden="true">' + j[0] + '</span><strong>' + j[1] + '</strong><span>' + j[2] + (j[3] ? '<em>' + j[3].replace('{nom}', function () { return nom; }) + '</em>' : '') + '</span></li>';
  }).join('') + '</ol>';
}

function seHtmlVue(donnees) {
  if (seEtat.vue === 'question') { return seHtmlQuestion(donnees, seEtat.question, seEtat.cache); }
  if (seEtat.vue === 'temps') { return seHtmlTemps(donnees, seEtat.cachees); }
  return seHtmlJour(donnees);
}

function seHtmlInterieur(donnees) {
  var vues = seVues(donnees);
  if (!vues.some(function (v) { return v.id === seEtat.vue; })) { seEtat.vue = vues[0].id; }
  return '<h2 class="se-titre">Ma fiche d’un coup d’œil</h2>' +
    '<div class="se-choix">' + vues.map(function (v) {
      return '<button type="button" class="btn ' + (v.id === seEtat.vue ? 'btn-primary' : 'btn-outline-primary') + '" data-se-vue="' + v.id + '" aria-pressed="' + (v.id === seEtat.vue) + '">' + v.nom + '</button>';
    }).join('') + '</div>' +
    '<div class="se-vue">' + seHtmlVue(donnees) + '</div>';
}

// Le bloc de la page « La mise en page » de la fiche. Vide tant qu'il n'y a pas de fiche.
function seHtmlBloc(dossierSource) {
  var donnees = normaliserDonneesEntretien(dossierSource);
  if (!seVues(donnees).length) { return ''; }
  return '<section class="se-bloc" id="seBloc">' + seHtmlInterieur(donnees) + '</section>';
}

// Traits entre la question et ses repères.
function seRelier() {
  var zone = document.querySelector('#seBloc .se-relie');
  if (!zone) { return; }
  var svg = zone.querySelector('.se-liens');
  var centre = zone.querySelector('[data-se-centre]');
  if (!svg || !centre) { return; }
  var base = zone.getBoundingClientRect(), c = centre.getBoundingClientRect();
  var cx = c.left + c.width / 2 - base.left, cy = c.top + c.height / 2 - base.top;
  svg.innerHTML = Array.prototype.map.call(zone.querySelectorAll('[data-se-relie]'), function (n) {
    if (getComputedStyle(n).visibility === 'hidden') { return ''; }
    var r = n.getBoundingClientRect(), x = r.left + r.width / 2 - base.left, y = r.top + r.height / 2 - base.top;
    return '<path d="M' + cx + ' ' + cy + ' C' + (cx + x) / 2 + ' ' + cy + ',' + (cx + x) / 2 + ' ' + y + ',' + x + ' ' + y + '"/>';
  }).join('');
}

function seBrancher(dossierSource) {
  var bloc = document.getElementById('seBloc');
  if (!bloc) { return; }
  var redessiner = function (selecteur) {
    bloc.innerHTML = seHtmlInterieur(normaliserDonneesEntretien(dossierSource));
    seRelier();
    var cible = selecteur && bloc.querySelector(selecteur);
    if (cible && !cible.disabled) { cible.focus({ preventScroll: true }); }
  };
  bloc.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) { return; }
    var action = b.getAttribute('data-se-action');
    if (b.hasAttribute('data-se-vue')) { seEtat.vue = b.getAttribute('data-se-vue'); redessiner('[data-se-vue="' + seEtat.vue + '"]'); return; }
    if (b.hasAttribute('data-se-question')) { seEtat.question = Number(b.getAttribute('data-se-question')); redessiner('[data-se-question="' + seEtat.question + '"]'); return; }
    if (b.hasAttribute('data-se-idee')) { var k = b.getAttribute('data-se-idee'); seEtat.cachees[k] = !seEtat.cachees[k]; redessiner('[data-se-idee="' + k + '"]'); return; }
    if (action === 'cacher') { seEtat.cache = !seEtat.cache; }
    else if (action === 'suivante') { seEtat.question++; }
    else if (action === 'precedente') { seEtat.question--; }
    else if (action === 'tout') {
      var idees = seIdees(normaliserDonneesEntretien(dossierSource).presentation);
      var toutMontre = idees.every(function (x, k2) { return !seEtat.cachees[k2]; });
      seEtat.cachees = {};
      if (toutMontre) { idees.forEach(function (x, k2) { seEtat.cachees[k2] = true; }); }
    } else { return; }
    redessiner('[data-se-action="' + action + '"]');
  });
  seRelier();
  if (!seRedimension) { seRedimension = true; window.addEventListener('resize', seRelier); }
}

// Le document à imprimer (PDF) : les trois vues mises à plat, sur fond blanc.
function seHtmlImpression(dossierSource) {
  var d = normaliserDonneesEntretien(dossierSource);
  var idees = seIdees(d.presentation);
  var sousTitre = [d.metierVise, d.entreprise].filter(Boolean).map(seEchapper).join(' · ');
  var nom = seEchapper(seNom(d));
  var questions = d.questionsAnticipees || [];
  var css = '@page{size:A4;margin:14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'html,body{margin:0;padding:0;background:#fff;color:#0b1a33;font:12.5pt/1.4 "Segoe UI",Arial,sans-serif}' +
    'header{border-bottom:4px solid #1f5fbf;padding-bottom:6px;margin-bottom:14px}header b{font-size:21pt;display:block}' +
    'h2{font-size:12pt;text-transform:uppercase;letter-spacing:.08em;color:#1f5fbf;margin:16px 0 9px}' +
    'ol{list-style:none;margin:0;padding:0}' +
    '.pas li{display:flex;gap:11px;align-items:center;break-inside:avoid;margin-bottom:7px}' +
    '.rond{flex:0 0 30px;height:30px;border-radius:50%;background:#1f5fbf;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}' +
    '.pas small{display:block;color:#4a5b6e;text-transform:uppercase;font-size:8.5pt;letter-spacing:.06em}' +
    '.jour{display:grid;grid-template-columns:1fr 1fr;gap:9px}.jour li{border:1.5px solid #cfd6e0;border-top:4px solid #6a4a9c;border-radius:9px;padding:7px 10px;break-inside:avoid}' +
    '.jour b{display:block}.jour em{display:block;font-style:normal;background:#eef2fd;border-radius:7px;padding:3px 8px;margin-top:5px}' +
    '.questions{break-before:page}.carte{border:1.5px solid #cfd6e0;border-left:5px solid #2e7d4f;border-radius:9px;padding:8px 12px;margin-bottom:9px;break-inside:avoid}' +
    '.carte b{display:block}.pistes span{display:inline-block;border:1.5px solid #2e7d4f;border-radius:12px;padding:1px 10px;margin:5px 6px 0 0}.carte p{margin:5px 0 0;color:#4a5b6e}';
  var html = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Mon entretien</title><style>' + css + '</style></head><body>' +
    '<header><b>Mon entretien</b>' + sousTitre + '</header>';
  if (seTempsPossible(idees)) {
    html += '<h2>Me présenter</h2><ol class="pas">' + idees.map(function (idee, k) {
      return '<li><span class="rond">' + (k + 1) + '</span><span>' + (idees.length === 5 ? '<small>' + SE_ROLES[k] + '</small>' : '') + seEchapper(idee) + '</span></li>';
    }).join('') + '</ol>';
  }
  html += '<h2>Le jour J</h2><ol class="jour">' + SE_JOUR.map(function (j) {
    return '<li><b><span aria-hidden="true">' + j[0] + '</span> ' + j[1] + '</b>' + j[2] + (j[3] ? '<em>' + j[3].replace('{nom}', function () { return nom; }) + '</em>' : '') + '</li>';
  }).join('') + '</ol>';
  if (questions.length) {
    html += '<div class="questions"><h2>Leurs questions et mes repères</h2>' + questions.map(function (q, k) {
      var pistes = (q.pistes || []).filter(Boolean);
      return '<div class="carte"><b>' + (k + 1) + '. ' + seEchapper(q.question) + '</b>' +
        (pistes.length ? '<div class="pistes">' + pistes.map(function (p) { return '<span>' + seEchapper(p) + '</span>'; }).join('') + '</div>' : '') +
        (q.amorce ? '<p>Pour commencer : « ' + seEchapper(q.amorce) + ' »</p>' : '') + '</div>';
    }).join('') + '</div>';
  }
  return html + '</body></html>';
}

// Export CommonJS protégé (tests/schemasEntretien.test.js), sans effet dans le navigateur.
if (typeof module !== 'undefined') {
  var normaliserDonneesEntretien = require('./normaliserDonneesEntretien.js').normaliserDonneesEntretien;
  module.exports = { seIdees: seIdees, seVues: seVues, seHtmlQuestion: seHtmlQuestion, seHtmlTemps: seHtmlTemps, seHtmlJour: seHtmlJour, seHtmlBloc: seHtmlBloc, seHtmlImpression: seHtmlImpression };
}
