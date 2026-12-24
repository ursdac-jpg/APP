// Modèles « PDF seulement » bâtis chacun sur une idée de mise en page (maquette docs/MAQUETTE_SEPT_MODELES_SOBRES_2026-12-22.html, gardés par Denis le 23/12/2026).
// La liste des modèles reste dans cvPdfCompletModeles.js (une seule liste) : ici, seulement la disposition et l'habillage de ceux-ci.
// Chaque modèle reçoit les mêmes briques que les autres (b) et des outils communs (o) : voir _pdfCompletModeleAssembler.

// ---------- Les durées ----------

// Pour chaque expérience affichée : sa période écrite, son année de début et sa durée. La durée n'est donnée que si les deux dates ont un mois (dates.js) : rien n'est deviné.
// Clé : le numéro de l'expérience dans le dossier (le même que data-exp sur la page).
function _pdfCompletPeriodes(liste, toutes, formater, avecDuree, maintenant) {
  var durees = (typeof dureeEntreDates === 'function') ? dureeEntreDates : require('../cv-core/dates.js').dureeEntreDates;
  var sortie = {};
  (liste || []).forEach(function (e) {
    var i = (e.__idxBrut !== undefined) ? e.__idxBrut : (toutes || []).indexOf(e);
    var periode = String(formater(e) || '');
    var duree = (periode && avecDuree) ? durees(e.dateDebut, e.dateFin) : '';
    var annee = periode ? ((String(e.dateDebut || '') || String(e.dateFin || '')).match(/(19|20)\d{2}/) || [''])[0] : '';
    var fin = periode ? (String(e.dateFin || '').match(/(19|20)\d{2}/) || [''])[0] : '';
    var mois = 0, debut = 0;
    if (duree) {
      debut = parseInt(e.dateDebut.slice(0, 4), 10) * 12 + parseInt(e.dateDebut.slice(5, 7), 10) - 1;
      mois = parseInt(e.dateFin.slice(0, 4), 10) * 12 + parseInt(e.dateFin.slice(5, 7), 10) - debut;
    }
    sortie[i] = { duree: duree, annee: annee, fin: fin, mois: mois, debut: debut };
    // Sa place sur une ligne des années (« de » et « a » en années décimales). Sans date de fin : en cours, comme l'écrit le CV.
    if (annee) {
      var mo = function (d) { return (String(d || '').match(/^\d{4}-(\d{2})/) || [])[1]; };
      var de = parseInt(annee, 10) + (mo(e.dateDebut) ? (mo(e.dateDebut) - 1) / 12 : 0), a;
      var enCours = !!e.dateDebut && !fin;
      if (enCours) { var auj = maintenant || new Date(); a = auj.getFullYear() + (auj.getMonth() + 1) / 12; }
      else { a = parseInt(fin || annee, 10) + (mo(e.dateFin) ? mo(e.dateFin) / 12 : 1); }
      sortie[i].de = de; sortie[i].a = Math.max(a, de + 1 / 12); sortie[i].enCours = enCours;
    }
  });
  return sortie;
}

// Le temps total, écrit en toutes lettres. Vide dès qu'une expérience n'a pas de durée connue ou que deux se chevauchent : additionner tromperait.
function _pdfCompletDureeTotale(periodes) {
  var liste = Object.keys(periodes || {}).map(function (k) { return periodes[k]; });
  if (!liste.length || liste.some(function (p) { return !p.mois; })) { return ''; }
  liste.sort(function (a, b) { return a.debut - b.debut; });
  for (var i = 1; i < liste.length; i++) { if (liste[i].debut < liste[i - 1].debut + liste[i - 1].mois) { return ''; } }
  var total = liste.reduce(function (s, p) { return s + p.mois; }, 0);
  var durees = (typeof dureeEntreDates === 'function') ? dureeEntreDates : require('../cv-core/dates.js').dureeEntreDates;
  // La même écriture que pour une expérience : une période fictive de « total » mois à partir de janvier 2000.
  var reste = (total - 1) % 12 + 1;
  return durees('2000-01', (2000 + Math.floor((total - 1) / 12)) + '-' + (reste < 10 ? '0' : '') + reste);
}

// ---------- Outils de page ----------

// Ajoute une classe à la rubrique d'un bloc (le découpage en pages la recopie avec elle).
function _pdfIdeeMarquer(html, classe) { return String(html || '').replace(/class="rub-sec"/g, 'class="rub-sec ' + classe + '"'); }

// Ajoute un décor à chaque expérience, numérotées dans l'ordre de la page. decor(numero, periode) rend le HTML ; classes(numero) une classe de plus.
function _pdfIdeeExperiences(html, periodes, decor, classes) {
  var n = 0;
  return String(html || '').replace(/<div class="item" data-exp="(\d+)"([^>]*)>/g, function (tout, i, reste) {
    n += 1;
    return '<div class="item' + (classes ? ' ' + classes(n) : '') + '" data-exp="' + i + '"' + reste + '>' + decor(n, (periodes || {})[i] || {});
  });
}

// Écrit un complément dans le titre de la rubrique (le temps total).
function _pdfIdeeDansTitre(html, ajout) { return ajout ? String(html || '').replace('</h2>', ajout + '</h2>') : String(html || ''); }

// Les rubriques qui suivent le parcours, dans un ordre fixe, chacune marquée. Celles qui sont vides disparaissent.
function _pdfIdeeRubriques(f, ordre) {
  return ordre.map(function (cle) { return _pdfIdeeMarquer(f[cle](), 'cpm-r-' + cle + ' cpm-r-suite'); }).filter(Boolean);
}

// Le parcours : avant ou après les formations selon le choix de la personne ; les « expériences personnelles » le suivent.
function _pdfIdeeParcours(b, exp) {
  var f = b.blocs, formations = _pdfIdeeMarquer(f.form(), 'cpm-r-form') + _pdfIdeeMarquer(f.certifs(), 'cpm-r-certifs');
  return { formations: formations, exp: _pdfIdeeMarquer(exp, 'cpm-r-exp'), avant: b.formAvant };
}

function _pdfIdeeInitiales(nom) {
  var mots = String(nom || '').split(/\s+/).filter(Boolean);
  return (mots[0] || '').charAt(0).toUpperCase() + (mots.length > 1 ? mots[mots.length - 1].charAt(0).toLowerCase() : '');
}

// Un titre propre au modèle, seulement si la personne n'a pas renommé la rubrique.
function _pdfIdeeTitre(html, b, titre) {
  return String(html || '').replace(/(<div class="rub-sec[^"]*" data-rub="([^"]*)"[^>]*>[\s\S]*?<h2\b[^>]*>\s*<span>)([^<]*)(<\/span>)/, function (tout, avant, cle, texte, apres) {
    return (b.intitulesPerso || {})[cle] ? tout : avant + titre + apres;
  });
}

// L'onde sonore du modèle « Face A, face B » : toujours le même dessin.
function _pdfIdeeOnde() {
  var o = '', g = 7;
  for (var i = 0; i < 115; i++) {
    g = (g * 16807) % 2147483647;
    var h = 4 + (g % 1000) / 1000 * 24 * (0.35 + 0.65 * Math.abs(Math.sin(i / 11)));
    o += '<rect x="' + (i * 6) + '" y="' + ((30 - h) / 2).toFixed(1) + '" width="2.5" height="' + h.toFixed(1) + '" style="fill:' + (i < 72 ? 'var(--cv)' : '#c9ccd4') + '"/>';
  }
  return '<svg class="cpm-son" viewBox="0 0 690 30" width="100%" height="30" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>';
}

// ---------- Règles communes ----------

// Les listes et les pastilles : une chose par ligne, sans fond.
function _pdfIdeeCssEnLignes(S) {
  return S + '.pills-2col, ' + S + '.pills-auto, ' + S + '.liste-2col, ' + S + '.paire, ' + S + '.pills-auto > div, ' + S + '.pills-2col > div { display: block; }' +
    S + '.rub-sec .pill { display: block; width: auto; background: none; color: inherit; border-radius: 0; padding: 0; margin: 0 0 3px; }' +
    S + '.pill.texte::after { content: ""; }';
}
// Le corps en colonnes égales : les rubriques d'une même rangée ont la même hauteur (le découpage en pages mesure la dernière).
function _pdfIdeeCssGrille(S, colonnes, ecart, cote) {
  return S + '.corps { display: grid; grid-template-columns: repeat(' + colonnes + ', minmax(0, 1fr)); column-gap: ' + ecart + '; align-content: start; padding: 0 ' + cote + '; }' +
    S + '.corps > * { grid-column: 1 / -1; min-width: 0; }';
}
function _pdfIdeeCssRappel(S, cote, regles) {
  return S + '.cpm-haut { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin: 30px ' + cote + ' 10px; font-size: 13px; ' + regles + ' }';
}

// ---------- Les modèles ----------

var _PDF_COMPLET_IDEES = {

  // La durée de chaque expérience en très grand.
  durees: {
    assembler: function (b, o) {
      var p = b.periodes || {};
      var plusLongue = Object.keys(p).reduce(function (m, k) { return Math.max(m, p[k].mois || 0); }, 0);
      var exp = _pdfIdeeExperiences(b.blocs.exp(), p, function (n, x) {
        if (x.duree) {
          var parts = x.duree.match(/^(\d+) (.+)$/);
          return '<div class="cpm-cote"><div class="cpm-chiffre">' + parts[1] + '</div><div class="cpm-unite">' + parts[2] + '</div><div class="cpm-jauge"><i style="width:' + Math.max(6, Math.round(x.mois / plusLongue * 100)) + '%"></i></div></div>';
        }
        return x.annee ? '<div class="cpm-cote"><div class="cpm-chiffre cpm-annee">' + x.annee + '</div></div>' : '';
      });
      var total = _pdfCompletDureeTotale(p);
      var parcours = _pdfIdeeParcours(b, _pdfIdeeDansTitre(exp, total ? '<span class="cpm-total">' + total + ' au total</span>' : ''));
      var suite = _pdfIdeeRubriques(b.blocs, ['pro', 'comp', 'langues', 'centres', 'logi', 'infos']).join('');
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var taille = o.tailleNom(b.nomComplet, 440, 0.62, 28, 48);
      return '<div class="tete cpm-tete"><div class="cpm-id">' + o.photo + '<div><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + '</div></div>' + o.coord + '</div>' +
        '<div class="corps">' + o.profil + debut + suite + _pdfIdeeMarquer(b.blocs.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-durees ';
      return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 0 40px; padding: 30px 0 4px; background: none; }' +
        S + '.cpm-id { display: flex; align-items: center; gap: 16px; min-width: 0; }' +
        S + '.cpm-id .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
        S + '.cpm-tete .nom { color: #1d1d1f; font-weight: 800; line-height: 1; letter-spacing: -.03em; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(19px * var(--kh, 1)); font-weight: 600; margin-top: 6px; }' +
        S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 250px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 3, '24px', '40px') +
        S + 'h2 { border: 0; margin: 10px 0 4px; font-size: 10.5px; letter-spacing: .18em; text-transform: uppercase; color: var(--cv); }' +
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { font-size: 1.12em; color: #444; margin-top: 4px; }' +
        S + '.cpm-r-exp > h2 { display: flex; justify-content: flex-start; gap: 12px; color: #1d1d1f; font-size: 11.5px; border-bottom: 4px solid #1d1d1f; padding-bottom: 6px; margin: 10px 0 0; }' +
        S + 'h2:has(.cplt-suite) .cpm-total { display: none; } ' + S + '.cpm-total { margin-left: auto; }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; min-height: 108px; margin: 0; padding: 10px 0 8px 206px; border-bottom: 1px solid #d3d3d8; }' +
        S + '.item[data-exp] .ligne b { font-size: 1.45em; }' +
        S + '.cpm-cote { position: absolute; left: 0; top: 6px; width: 180px; }' +
        S + '.cpm-chiffre { font: 200 80px/.95 "Segoe UI Light", "Segoe UI", sans-serif; color: var(--cv); letter-spacing: -.04em; }' +
        S + '.cpm-chiffre.cpm-annee { font-size: 52px; line-height: 1.2; }' +
        S + '.cpm-unite { font-size: 14px; font-weight: 700; margin-top: 2px; }' +
        S + '.cpm-jauge { height: 5px; background: #e6e8ee; margin-top: 7px; } ' + S + '.cpm-jauge i { display: block; height: 5px; background: var(--cv); }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '40px', 'padding-bottom: 7px; border-bottom: 4px solid #1d1d1f;') +
        S + '.cplt-pied { left: 40px; right: 40px; }';
    }
  },

  // Une page de dictionnaire : le nom est le mot défini, les expériences sont ses sens.
  dictionnaire: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIdeeExperiences(f.exp(), b.periodes, function (n) { return '<div class="cpm-cote">' + n + '</div>'; });
      var parcours = _pdfIdeeParcours(b, exp);
      parcours.formations = _pdfIdeeTitre(parcours.formations, b, 'Origine du mot : la formation');
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp', 'langues', 'centres', 'logi', 'infos']).map(function (h) {
        if (h.indexOf('cpm-r-comp') !== -1) { return _pdfIdeeTitre(h, b, 'Synonymes'); }
        return h.indexOf('cpm-r-centres') !== -1 ? _pdfIdeeTitre(h, b, 'Voir aussi') : h;
      }).join('');
      var mots = String(b.nomComplet || '').split(/\s+/).filter(Boolean), famille = mots[mots.length - 1] || '';
      var taille = o.tailleNom(b.nomComplet, 690, 0.6, 34, 78);
      var tete = '<div class="tete cpm-tete"><div class="cpm-lettre" aria-hidden="true">' + b.echapper(famille.charAt(0).toUpperCase()) + '</div>' +
        '<div class="cpm-courant"><span>' + b.echapper(famille) + '</span><span>' + b.echapper(b.metier) + '</span><span>1</span></div>' +
        (o.photo ? '<div class="cpm-portrait">' + o.photo + '</div>' : '') +
        '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' +
        '<div class="cpm-nature"><i>nom propre.</i>' + o.coord + '</div>' +
        '<div class="cpm-def"><span class="metier">' + b.ed('metier', b.metier) + '</span> ' + (b.accroche ? b.ed('accroche', b.accroche) : '') + '</div></div>';
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      return tete + '<div class="corps">' + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function (t, filet) {
      var S = '.cv.cpm-dictionnaire ';
      var fond = 'color-mix(in srgb, var(--cv) 11%, #fff)';
      return '.cv.cpm-dictionnaire, ' + S + '.nom, ' + S + '.metier, ' + S + '.item, ' + S + 'h2, ' + S + '.coord, ' + S + '.pill { font-family: Cambria, Georgia, "Times New Roman", serif; }' +
        S + '.cpm-tete { display: block; position: relative; overflow: hidden; margin: 0; padding: 20px 48px 20px; background: var(--cv); color: ' + t + '; isolation: isolate; }' +
        S + '.cpm-lettre { position: absolute; right: 6px; top: -74px; font-size: 390px; line-height: 1; font-weight: 700; opacity: .13; z-index: -1; }' +
        S + '.cpm-courant { display: flex; justify-content: space-between; gap: 12px; font-weight: 700; font-size: 13px; letter-spacing: .14em; text-transform: uppercase; border-bottom: 1px solid ' + filet + '; padding-bottom: 5px; }' +
        S + '.cpm-portrait { float: right; margin: 16px 0 6px 16px; } ' + S + '.cpm-portrait .photo-mq { width: 28mm; height: 28mm; margin: 0; border-radius: 0; border: 4px solid #fff; }' +
        S + '.cpm-tete .nom { color: ' + t + '; font-weight: 700; letter-spacing: -.02em; line-height: 1.05; margin-top: 14px; }' +
        S + '.cpm-nature { font-size: 14px; margin-top: 8px; } ' + S + '.cpm-nature i { margin-right: 8px; }' +
        S + '.cpm-nature .coord, ' + S + '.cpm-nature .coord div { display: inline; margin: 0; } ' + S + '.cpm-nature .coord div::before { display: none; } ' + S + '.cpm-nature .coord div + div::before { display: inline; content: " · "; background: none; width: auto; height: auto; }' +
        S + '.cpm-def { font-size: 17px; line-height: 1.4; margin-top: 10px; }' +
        S + '.cpm-def .metier { display: inline; color: ' + t + '; font-size: inherit; font-weight: 700; } ' + S + '.cpm-def .metier::after { content: "."; }' +
        _pdfIdeeCssGrille(S, 2, '0', '48px') +
        S + 'h2 { border: 0; margin: 9px 0 2px; font-variant: small-caps; font-size: 17px; letter-spacing: .08em; text-transform: none; color: color-mix(in srgb, var(--cv) 80%, #000); }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; display: grid; grid-template-columns: 206px minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 18px; margin: 0; padding: 9px 0 9px 66px; border-bottom: 1px solid #cfc8b8; }' +
        S + '.item[data-exp] > .ligne { display: block; grid-column: 1; grid-row: 1; } ' + S + '.item[data-exp] > .ent-ameliore { grid-column: 1; grid-row: 2; align-self: start; font-style: italic; color: #5d584f; }' +
        S + '.item[data-exp] .ligne b { display: block; font-size: 1.3em; line-height: 1.2; } ' + S + '.item[data-exp] .dates { display: block; white-space: normal; }' +
        S + '.item[data-exp] > ul { grid-column: 2; grid-row: 1 / span 2; list-style: none; padding: 0; margin: 0; } ' + S + '.item[data-exp] > ul > li::before { content: "◊ "; color: var(--cv); }' +
        S + '.cpm-cote { position: absolute; left: 0; top: 7px; font-size: 54px; line-height: 1; font-weight: 700; color: var(--cv); }' +
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; background: ' + fond + '; border-top: 4px solid var(--cv); padding: 0 16px 6px; margin-top: 4px; }' +
        _pdfIdeeCssEnLignes(S) +
        S + '.cpm-r-comp .pill, ' + S + '.cpm-r-comp .pills-auto > div, ' + S + '.cpm-r-comp .pills-2col > div, ' + S + '.cpm-r-comp .pills-auto, ' + S + '.cpm-r-comp .pills-2col { display: inline; }' +
        S + '.cpm-r-comp .rub-sec .pill, ' + S + '.cpm-r-comp.rub-sec .pill { display: inline; margin-right: 5px; } ' + S + '.cpm-r-comp .pill::after { content: ","; }' +
        _pdfIdeeCssRappel(S, '48px', 'padding-bottom: 5px; border-bottom: 2px solid var(--cv); letter-spacing: .14em; text-transform: uppercase;') +
        S + '.cplt-pied { left: 48px; right: 48px; }';
    }
  },

  // Des cases fines, comme la table de chimie ; l'année de chaque expérience en grand.
  elements: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIdeeExperiences(f.exp(), b.periodes, function (n, x) {
        return (x.duree ? '<div class="cpm-duree">' + x.duree + '</div>' : '') + (x.annee ? '<div class="cpm-an">' + x.annee + '</div>' : '');
      });
      var parcours = _pdfIdeeParcours(b, exp);
      var comp = _pdfIdeeRubriques(f, ['pro', 'comp']).join(''), suite = _pdfIdeeRubriques(f, ['langues', 'centres', 'logi', 'infos']).join('');
      var debut = parcours.avant ? parcours.formations + parcours.exp + comp : parcours.exp + comp + parcours.formations;
      var marque = o.photo || '<div class="cpm-mono"><small>1</small>' + b.echapper(_pdfIdeeInitiales(b.nomComplet)) + '</div>';
      var taille = o.tailleNom(b.nomComplet, 390, 0.68, 28, 52);
      return '<div class="tete cpm-tete">' + marque + '<div class="cpm-qui"><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + '</div>' + o.coord + '</div>' +
        '<div class="corps">' + o.profil + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function (t) {
      var S = '.cv.cpm-elements ';
      var bord = '1.5px solid #c3c8d1';
      return '.cv.cpm-elements, ' + S + '.nom, ' + S + '.metier, ' + S + 'h2 { font-family: Bahnschrift, "Segoe UI", sans-serif; }' +
        S + '.cpm-tete { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin: 0 36px; padding: 26px 0 0; background: none; }' +
        S + '.cpm-mono { position: relative; flex: none; width: 92px; height: 92px; line-height: 92px; text-align: center; font-size: 46px; font-weight: 700; background: var(--cv); color: ' + t + '; }' +
        S + '.cpm-mono small { position: absolute; left: 8px; top: 7px; font-size: 12px; line-height: 1; }' +
        S + '.cpm-tete .photo-mq { flex: none; width: 92px; height: 92px; margin: 0; border-radius: 0; }' +
        S + '.cpm-qui { flex: 1; min-width: 0; }' +
        S + '.cpm-tete .nom { color: #1d1d1f; font-weight: 700; line-height: 1; text-transform: uppercase; letter-spacing: .01em; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(20px * var(--kh, 1)); margin-top: 6px; }' +
        S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 230px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 2, '6px', '36px') +
        S + 'h2 { border: 0; margin: 9px 0 5px; font-size: 11.5px; letter-spacing: .22em; text-transform: uppercase; color: #1d1d1f; }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { font-size: 1.15em; margin-top: 10px; padding-top: 8px; border-top: 3px solid #1d1d1f; }' +
        // Les expériences : trois cases par rangée ; une seule ou deux prennent toute la largeur.
        S + '.cpm-r-exp { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; } ' + S + '.cpm-r-exp > h2 { grid-column: 1 / -1; margin-bottom: 0; }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; grid-column: span 2; display: flex; flex-direction: column; min-width: 0; margin: 0; padding: 10px 12px; border: ' + bord + '; border-top: 6px solid var(--cv); background: color-mix(in srgb, var(--cv) 6%, #fff); }' +
        S + '.cpm-r-exp > .item:only-of-type { grid-column: 1 / -1; }' +
        S + '.cpm-r-exp > .item:first-of-type:nth-last-of-type(2), ' + S + '.cpm-r-exp > .item:first-of-type:nth-last-of-type(2) ~ .item, ' + S + '.cpm-r-exp > .item:first-of-type:nth-last-of-type(4), ' + S + '.cpm-r-exp > .item:first-of-type:nth-last-of-type(4) ~ .item { grid-column: span 3; }' +
        S + '.item[data-exp] > .ligne { display: contents; } ' + S + '.item[data-exp] > .ligne > .dates { order: -3; font-size: 11px; font-weight: 700; letter-spacing: .06em; color: #666; }' +
        S + '.cpm-duree { order: -2; font-size: 11px; color: #666; }' +
        S + '.cpm-an { order: -1; font: 700 46px/1.05 Bahnschrift, "Segoe UI", sans-serif; color: var(--cv); margin: 2px 0 4px; }' +
        S + '.item[data-exp] > .ligne > span:not(.dates) b { font-size: 1.3em; line-height: 1.2; }' +
        S + '.item[data-exp] > ul { padding-left: 1.1em; }' +
        // Les compétences : de petites cases numérotées.
        S + '.corps { counter-reset: cpmcase; }' +
        S + '.cpm-r-pro > h2 + *, ' + S + '.cpm-r-comp > h2 + * { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }' +
        S + '.cpm-r-pro .pills-auto > div, ' + S + '.cpm-r-pro .pills-2col > div, ' + S + '.cpm-r-comp .pills-auto > div, ' + S + '.cpm-r-comp .pills-2col > div { display: contents; }' +
        S + '.rub-sec .pill { display: flex; flex-direction: column; justify-content: space-between; min-height: 50px; width: auto; margin: 0; padding: 4px 6px; border: ' + bord + '; border-radius: 0; background: #fff; color: #1d1d1f; font-weight: 700; font-size: .98em; line-height: 1.15; overflow-wrap: break-word; }' +
        S + '.rub-sec .pill::before { counter-increment: cpmcase; content: counter(cpmcase); font-size: 11px; color: #666; }' +
        S + '.pill.texte::after { content: ""; }' +
        // La formation : deux cases par rangée, l'année en grand.
        S + '.cpm-r-form, ' + S + '.cpm-r-certifs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; } ' + S + '.cpm-r-form > h2, ' + S + '.cpm-r-certifs > h2 { grid-column: 1 / -1; margin-bottom: 0; }' +
        S + '.cpm-r-form > .item { display: flex; flex-direction: column; margin: 0 !important; padding: 5px 10px; border: ' + bord + '; border-top: 6px solid #1d1d1f; }' +
        S + '.cpm-r-form > .item > .ligne { display: contents; } ' + S + '.cpm-r-form > .item > .ligne > .dates { order: -1; font-size: 28px; font-weight: 700; line-height: 1.1; }' +
        // Langues, centres d'intérêt, logiciels : une case par ligne.
        S + '.cpm-r-langues, ' + S + '.cpm-r-centres, ' + S + '.cpm-r-logi, ' + S + '.cpm-r-infos { grid-column: span 1; }' +
        S + '.cpm-r-langues > h2 + * > div, ' + S + '.cpm-r-centres > h2 + * > div, ' + S + '.cpm-r-logi > h2 + * > div { border: ' + bord + '; padding: 4px 10px; margin-bottom: 4px; font-weight: 700; }' +
        _pdfIdeeCssRappel(S, '36px', 'padding-bottom: 7px; border-bottom: 3px solid #1d1d1f;') +
        S + '.cplt-pied { left: 36px; right: 36px; }';
    }
  },

  // La liste des titres d'un album : face A le parcours, face B les atouts.
  faces: {
    assembler: function (b, o) {
      var f = b.blocs, p = b.periodes;
      var exp = _pdfIdeeExperiences(f.exp(), p, function (n, x) { return '<div class="cpm-cote">A' + n + '</div>' + (x.duree ? '<div class="cpm-dur">' + x.duree + '</div>' : ''); });
      var total = _pdfCompletDureeTotale(p);
      exp = _pdfIdeeMarquer(_pdfIdeeDansTitre(exp, total ? '<span class="cpm-total">Durée totale : ' + total + '</span>' : ''), 'cpm-r-exp');
      var faceB = [_pdfIdeeMarquer(f.form(), 'cpm-r-form cpm-r-suite'), _pdfIdeeMarquer(f.certifs(), 'cpm-r-certifs cpm-r-suite')].filter(Boolean)
        .concat(_pdfIdeeRubriques(f, ['pro', 'comp', 'langues', 'centres', 'logi', 'infos']))
        .map(function (h, i) { return h.replace(/<h2\b[^>]*>/, function (balise) { return balise + '<i class="cpm-num">B' + (i + 1) + '</i>'; }); });
      var chapeau = faceB.length ? '<div class="cpm-chapeau">Face B · Mes atouts</div>' : '';
      var debut = b.formAvant ? chapeau + faceB.join('') + exp : exp + chapeau + faceB.join('');
      var taille = o.tailleNom(b.nomComplet, 430, 0.7, 30, 52);
      var tete = '<div class="tete cpm-tete"><div class="cpm-entete"><div class="cpm-id">' + o.photo + '<div><div class="nom" style="font-size:' + taille + 'px">' +
        b.ed('nom', b.nomComplet, function (x) { return String(x).replace(/^(\S+)\s+(.+)$/, '$1<br> $2'); }) + '</div>' + o.metier + '</div></div>' + o.coord + '</div>' +
        (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + _pdfIdeeOnde() + '</div>';
      return tete + '<div class="corps">' + debut + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-faces ';
      var encre = '#161413';
      return S + '.cpm-tete { display: block; margin: 0 52px; padding: 24px 0 0; background: none; color: ' + encre + '; }' +
        S + '.cpm-entete { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; border-bottom: 6px solid ' + encre + '; padding-bottom: 12px; }' +
        S + '.cpm-id { display: flex; align-items: flex-end; gap: 16px; min-width: 0; }' +
        S + '.cpm-id .photo-mq { width: 26mm; height: 26mm; margin: 0; flex: none; border-radius: 0; }' +
        S + '.cpm-tete .nom { color: ' + encre + '; font-weight: 900; line-height: .98; letter-spacing: -.03em; text-transform: uppercase; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(16px * var(--kh, 1)); font-weight: 600; letter-spacing: .26em; text-transform: uppercase; margin-top: 10px; }' +
        S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 230px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        S + '.cpm-def { font-size: 1.15em; margin-top: 10px; } ' + S + '.cpm-son { display: block; margin-top: 10px; }' +
        _pdfIdeeCssGrille(S, 2, '34px', '52px') +
        S + '.cpm-r-exp > h2, ' + S + '.cpm-chapeau { display: flex; justify-content: flex-start; gap: 12px; margin: 13px 0 0; padding: 0 0 5px; border: 0; border-bottom: 2px solid ' + encre + '; font-size: 11.5px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: ' + encre + '; }' +
        S + '.cpm-r-exp > h2::before { content: "Face A ·"; margin-right: -4px; } ' + S + '.cpm-total { margin-left: auto; } ' + S + 'h2:has(.cplt-suite) .cpm-total { display: none; }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; display: grid; grid-template-columns: 224px minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 16px; margin: 0; padding: 7px 104px 7px 62px; min-height: 48px; border-bottom: 1px solid #d3d3d8; }' +
        S + '.item[data-exp] > .ligne { display: block; grid-column: 1; grid-row: 1; } ' + S + '.item[data-exp] > .ent-ameliore { grid-column: 1; grid-row: 2; align-self: start; color: #666; }' +
        S + '.item[data-exp] .ligne b { display: block; font-size: 1.35em; line-height: 1.2; } ' + S + '.item[data-exp] .dates { display: block; white-space: normal; color: #666; }' +
        S + '.item[data-exp] > ul { grid-column: 2; grid-row: 1 / span 2; list-style: none; padding: 0; margin: 0; }' +
        S + '.cpm-cote { position: absolute; left: 0; top: 7px; font-size: 30px; line-height: 1; font-weight: 900; color: var(--cv); }' +
        S + '.cpm-dur { position: absolute; right: 0; top: 7px; width: 96px; text-align: right; font-size: 12px; font-weight: 700; }' +
        S + '.cpm-r-suite { grid-column: span 1; position: relative; padding: 6px 0 6px 40px; border-bottom: 1px solid #d3d3d8; }' +
        S + '.cpm-r-suite > h2 { border: 0; margin: 0 0 3px; font-size: 1.05em; letter-spacing: 0; text-transform: none; color: ' + encre + '; }' +
        S + '.cpm-num { position: absolute; left: 0; top: 6px; font-style: normal; font-weight: 900; font-size: 17px; color: var(--cv); }' +
        _pdfIdeeCssEnLignes(S) +
        S + '.cpm-r-pro .pills-auto, ' + S + '.cpm-r-pro .pills-2col, ' + S + '.cpm-r-pro .pills-auto > div, ' + S + '.cpm-r-pro .pills-2col > div, ' + S + '.cpm-r-comp .pills-auto, ' + S + '.cpm-r-comp .pills-2col, ' + S + '.cpm-r-comp .pills-auto > div, ' + S + '.cpm-r-comp .pills-2col > div { display: inline; }' +
        S + '.cpm-r-centres > h2 + * > div, ' + S + '.cpm-r-logi > h2 + * > div, ' + S + '.cpm-r-form .item ul, ' + S + '.cpm-r-form .item li { display: inline; padding: 0; margin: 0 6px 0 0; }' +
        S + '.cpm-r-centres > h2 + * > div:not(:last-child)::after, ' + S + '.cpm-r-logi > h2 + * > div:not(:last-child)::after { content: ","; }' +
        S + '.cpm-r-pro.rub-sec .pill, ' + S + '.cpm-r-comp.rub-sec .pill { display: inline; margin-right: 5px; } ' + S + '.cpm-r-pro .pill::after, ' + S + '.cpm-r-comp .pill::after { content: ","; } ' + S + '.cpm-r-pro .pill:last-child::after, ' + S + '.cpm-r-comp .pill:last-child::after { content: "."; }' +
        _pdfIdeeCssRappel(S, '52px', 'padding-bottom: 7px; border-bottom: 6px solid ' + encre + '; text-transform: uppercase; font-weight: 800;') +
        S + '.cplt-pied { left: 52px; right: 52px; }';
    }
  },

  // Un mur de musée : chaque expérience est un cadre accroché, avec son étiquette.
  galerie: {
    assembler: function (b, o) {
      var f = b.blocs;
      var exp = _pdfIdeeExperiences(f.exp(), b.periodes, function (n, x) {
        return '<div class="cpm-cote">N° ' + n + '</div>' + (x.duree ? '<div class="cpm-dur">' + x.duree + '</div>' : '');
      }, function (n) { return n % 2 ? 'cpm-g' : 'cpm-d'; });
      var parcours = _pdfIdeeParcours(b, exp);
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp', 'langues', 'centres', 'logi', 'infos']).join('');
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var taille = o.tailleNom(b.nomComplet, 540, 0.76, 26, 52);
      return '<div class="tete cpm-tete"><div class="cpm-id"><div><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + '</div>' + o.photo + '</div>' +
        '<div class="cpm-mot"><div class="cpm-def">' + (b.accroche ? b.ed('accroche', b.accroche) : '') + '</div>' + o.coord + '</div></div>' +
        '<div class="corps">' + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-galerie ';
      var fil = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'140\' height=\'22\'%3E%3Cpath d=\'M0 22 L70 4 L140 22\' fill=\'none\' stroke=\'%231d1d1f\' stroke-width=\'1\'/%3E%3C/svg%3E")';
      var serif = 'Cambria, Georgia, serif';
      return S + '.cpm-tete { display: block; margin: 0 56px; padding: 24px 0 0; background: none; }' +
        S + '.cpm-id { display: flex; justify-content: space-between; align-items: center; gap: 20px; }' +
        S + '.cpm-id .photo-mq { width: 26mm; height: 26mm; margin: 0 8px 0 0; flex: none; border-radius: 0; border: 1.5px solid #1d1d1f; padding: 4px; background: #fff; }' +
        S + '.cpm-tete .nom { color: #1d1d1f; font-family: "Segoe UI Light", "Segoe UI", sans-serif; font-weight: 200; line-height: 1.08; letter-spacing: .08em; text-transform: uppercase; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(14px * var(--kh, 1)); font-weight: 700; letter-spacing: .3em; text-transform: uppercase; margin-top: 8px; }' +
        S + '.cpm-mot { display: flex; justify-content: space-between; gap: 30px; margin-top: 12px; }' +
        S + '.cpm-def { font: italic 1.25em/1.5 ' + serif + '; color: #333; max-width: 440px; }' +
        S + '.cpm-mot .coord { margin: 0; flex: none; max-width: 220px; text-align: right; line-height: 1.7; } ' + S + '.cpm-mot .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 3, '26px', '56px') +
        S + 'h2 { border: 0; border-top: 1px solid #1d1d1f; margin: 9px 0 3px; padding-top: 5px; font-size: 10.5px; letter-spacing: .26em; text-transform: uppercase; color: #1d1d1f; }' +
        S + '.cpm-r-exp > .item[data-exp] { position: relative; isolation: isolate; margin: 28px 0 0; padding: 7px 220px 7px 22px; min-height: 84px; }' +
        S + '.cpm-r-exp > .item.cpm-d { padding: 7px 22px 7px 220px; }' +
        // Le cadre et son clou sont des décors : le texte reste dans l'ordre de la page.
        S + '.cpm-r-exp > .item::before { content: ""; position: absolute; z-index: -1; top: 0; bottom: 0; left: 0; right: 198px; border: 1.5px solid #1d1d1f; box-shadow: 0 0 0 7px #fff, 0 0 0 8px #c9c9c4; }' +
        S + '.cpm-r-exp > .item.cpm-d::before { left: 198px; right: 0; }' +
        S + '.cpm-r-exp > .item::after { content: ""; position: absolute; top: -23px; left: calc(50% - 169px); width: 140px; height: 15px; background: radial-gradient(circle at 70px 4px, var(--cv) 4px, transparent 4.6px), ' + fil + ' no-repeat; }' +
        S + '.cpm-r-exp > .item.cpm-d::after { left: calc(50% + 29px); }' +
        S + '.item[data-exp] > .ligne { display: block; } ' + S + '.item[data-exp] .ligne b { font-size: 1.4em; font-weight: 600; }' +
        S + '.item[data-exp] > .ent-ameliore { font-family: ' + serif + '; font-style: italic; color: #555; }' +
        S + '.item[data-exp] > ul { list-style: none; padding: 3px 0 0; margin: 2px 0 0; border-top: 1px solid #ccc; }' +
        // L'étiquette à côté du cadre : numéro, dates, durée.
        S + '.cpm-cote { position: absolute; top: 0; right: 0; width: 168px; padding-top: 7px; border-top: 2px solid var(--cv); font-size: 13px; font-weight: 700; letter-spacing: .16em; }' +
        S + '.item[data-exp] .dates { position: absolute; top: 32px; right: 0; width: 168px; text-align: left; white-space: normal; color: #555; }' +
        S + '.cpm-dur { position: absolute; top: 52px; right: 0; width: 168px; color: #555; font-size: 12.5px; }' +
        S + '.cpm-d .cpm-cote, ' + S + '.cpm-d.item[data-exp] .dates, ' + S + '.cpm-d .cpm-dur { right: auto; left: 0; }' +
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '56px', 'padding-bottom: 7px; border-bottom: 1px solid #1d1d1f; letter-spacing: .26em; text-transform: uppercase;') +
        S + '.cplt-pied { left: 56px; right: 56px; }';
    }
  }
};

// ---------- Groupe 2 : couverture de magazine, strates, cadran (même maquette), ticket de caisse, carte de menu (maquette des modèles par métier) ----------

var _PDF_IDEE_SUITE = ['langues', 'centres', 'logi', 'infos'];

// La couleur choisie, éclaircie : p % de couleur, le reste en blanc.
function _pdfIdeeTeinte(p) { return 'color-mix(in srgb, var(--cv) ' + p + '%, #fff)'; }

function _pdfIdeeNomEnDeux(x) { return String(x).replace(/^(\S+)\s+(.+)$/, '<span class="cpm-prenom">$1</span> <span class="cpm-famille">$2</span>'); }

// Un arc de cercle épais, en degrés à partir de midi.
function _pdfIdeeSecteur(cx, cy, r1, r2, a1, a2) {
  var p = function (r, a) { var t = (a - 90) * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1); };
  var grand = a2 - a1 > 180 ? 1 : 0;
  return 'M' + p(r2, a1) + ' A' + r2 + ' ' + r2 + ' 0 ' + grand + ' 1 ' + p(r2, a2) + ' L' + p(r1, a2) + ' A' + r1 + ' ' + r1 + ' 0 ' + grand + ' 0 ' + p(r1, a1) + 'Z';
}

// Les arcs du cadran : un par expérience (la plus récente en premier dans la liste), posés BOUT À BOUT de la plus ancienne à la plus récente.
// Jamais d'échelle de dates : un cercle daté montrerait les périodes sans travail. Sans toutes les durées, les arcs sont égaux.
function _pdfCompletArcs(durees) {
  var n = durees.length;
  if (!n) { return []; }
  var connues = durees.every(function (m) { return m > 0; });
  var poids = durees.map(function (m) { return connues ? m : 1; });
  var total = poids.reduce(function (s, m) { return s + m; }, 0);
  var ecart = n > 1 ? 6 : 0, libre = 360 - ecart * n, angle = ecart / 2, arcs = [];
  for (var i = n - 1; i >= 0; i--) {
    var large = libre * poids[i] / total;
    arcs[i] = [angle, angle + Math.min(large, 359.9)];
    angle += large + ecart;
  }
  return arcs;
}

var _PDF_IDEE_COULEURS_ARC = ['var(--cv)', 'color-mix(in srgb, var(--cv) 65%, #fff)', 'color-mix(in srgb, var(--cv) 38%, #fff)'];

// Le dessin du cadran (354 x 380). « reperes » : où arrive le trait de chaque expérience (la première à gauche, puis en bas à droite, en haut à droite).
function _pdfIdeeCadran(arcs, avecTraits) {
  var cx = 177, cy = 190, s = '<circle cx="177" cy="190" r="152" style="fill:none;stroke:#d5d8de"/><path d="' + _pdfIdeeSecteur(cx, cy, 92, 130, 0, 359.9) + '" style="fill:#eef0f4"/>';
  for (var i = 0; i < 90; i++) {
    var a = i * 4 * Math.PI / 180, l = i % 15 ? 4 : 10;
    s += '<path d="M' + (cx + 136 * Math.sin(a)).toFixed(1) + ' ' + (cy - 136 * Math.cos(a)).toFixed(1) + ' L' + (cx + (136 + l) * Math.sin(a)).toFixed(1) + ' ' + (cy - (136 + l) * Math.cos(a)).toFixed(1) + '" style="stroke:' + (i % 15 ? '#c3c8d1' : '#1d1d1f') + ';stroke-width:' + (i % 15 ? 1 : 2) + '"/>';
  }
  var ancres = [[0, 104], [354, 196], [354, 6]];
  arcs.slice(0, 3).forEach(function (arc, k) {
    s += '<path d="' + _pdfIdeeSecteur(cx, cy, 92, 130, arc[0], arc[1]) + '" style="fill:' + _PDF_IDEE_COULEURS_ARC[k] + '"/>';
    if (avecTraits) {
      var t = ((arc[0] + arc[1]) / 2 - 90) * Math.PI / 180;
      var x = cx + 130 * Math.cos(t), y = cy + 130 * Math.sin(t), ax = ancres[k][0];
      s += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' L' + (ax ? ax - 22 : 22) + ' ' + ancres[k][1] + ' L' + ax + ' ' + ancres[k][1] + '" style="fill:none;stroke:#1d1d1f;stroke-width:1.2"/>';
    }
  });
  return '<svg class="cpm-roue-dessin" viewBox="0 0 354 380" width="354" height="380" aria-hidden="true">' + s + '</svg>';
}

// Une ligne « intitulé ........ années » : les pointillés s'étirent entre les deux, l'intitulé garde ses retours à la ligne.
function _pdfIdeeCssPointilles(S, ecart, couleur) {
  return S + '.item > .ligne { display: flex; align-items: baseline; gap: ' + ecart + '; } ' + S + '.item > .ligne > span:not(.dates) { flex: 0 1 auto; min-width: 0; }' +
    S + '.item > .ligne::after { content: ""; order: 1; flex: 1 0 14px; border-bottom: 2px dotted ' + couleur + '; } ' + S + '.item > .ligne > .dates { order: 2; }';
}

// Découpe le bloc du parcours en : son début (rubrique et titre) et une chaîne par expérience.
function _pdfIdeeDecouperParcours(html) {
  var morceaux = String(html || '').split(/(?=<div class="item[ "][^>]*data-exp=)/);
  if (morceaux.length < 2) { return { tete: html || '', items: [] }; }
  var items = morceaux.slice(1);
  // La dernière porte la fermeture de la rubrique : on la retire.
  items[items.length - 1] = items[items.length - 1].replace(/<\/div>\s*$/, '');
  return { tete: morceaux[0], items: items };
}

function _pdfIdeeLongueurTexte(html) { return String(html || '').replace(/<button[\s\S]*?<\/button>/g, '').replace(/<[^>]+>/g, '').length; }

Object.assign(_PDF_COMPLET_IDEES, {

  magazine: {
    assembler: function (b, o) {
      var f = b.blocs, total = _pdfCompletDureeTotale(b.periodes);
      var exp = _pdfIdeeMarquer(f.exp(), 'cpm-r-exp');
      var parcours = _pdfIdeeParcours(b, f.exp());
      var atouts = _pdfIdeeMarquer(f.pro(), 'cpm-r-pro') + _pdfIdeeMarquer(f.comp(), 'cpm-r-comp');
      // À droite : la photo ; sans photo, un encadré avec le temps total (s'il est sûr) et les compétences.
      var droite;
      if (o.photo) { droite = '<div class="cpm-photo">' + o.photo + '</div>'; }
      else {
        var mots = total.match(/^(\d+) (.+)$/);
        droite = '<div class="cpm-bloc">' + (mots ? '<div class="cpm-sept">' + mots[1] + '</div><div class="cpm-ans">' + mots[2] + ' d’expérience</div>' : '') + atouts + '</div>';
      }
      var suite = (o.photo ? ['pro', 'comp'] : []).concat(_PDF_IDEE_SUITE);
      var bas = _pdfIdeeRubriques(f, suite).join('');
      var mot = String(b.nomComplet || '').trim().split(/\s+/);
      var famille = mot.length > 1 ? mot.slice(1).join(' ') : (mot[0] || '');
      var taille = o.tailleNom(famille, 714, 0.54, 52, 128);
      var tete = '<div class="tete cpm-tete"><div class="cpm-bandeau"><span>Curriculum vitae</span><span>' + b.echapper(b.metier) + '</span></div>' +
        '<div class="nom" style="--tf:' + taille + 'px">' + b.ed('nom', b.nomComplet, _pdfIdeeNomEnDeux) + '</div></div>';
      var une = '<div class="cpm-une"><div class="cpm-accroche">' + o.metier + (b.accroche ? '<div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + o.coord + '</div>' + droite + '</div>';
      var debut = parcours.avant ? parcours.formations + exp + bas : exp + parcours.formations + bas;
      return tete + '<div class="corps">' + une + debut + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-magazine ';
      var titre = 'Bahnschrift, "Arial Narrow", sans-serif';
      var noir = '#1d1d1f';
      return S + '.cpm-tete { display: block; margin: 0 40px; padding: 22px 0 0; background: none; }' +
        S + '.cpm-bandeau { display: flex; justify-content: space-between; gap: 12px; font-size: 11.5px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; border-bottom: 1px solid ' + noir + '; padding-bottom: 7px; }' +
        S + '.cpm-tete .nom { font-family: ' + titre + '; font-stretch: condensed; font-weight: 700; text-transform: uppercase; color: ' + noir + '; line-height: 1; margin-top: 10px; }' +
        S + '.cpm-prenom { display: block; font-size: 36px; letter-spacing: .3em; }' +
        S + '.cpm-famille { display: block; font-size: var(--tf); line-height: .95; overflow-wrap: anywhere; }' +
        _pdfIdeeCssGrille(S, 3, '24px', '40px') +
        S + '.cpm-une { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 30px; align-items: start; margin-top: 2px; }' +
        S + '.cpm-accroche .metier { font-family: ' + titre + '; font-size: calc(30px * var(--kh, 1)); font-weight: 700; line-height: 1.1; color: var(--cv); border-top: 5px solid var(--cv); padding-top: 9px; }' +
        S + '.cpm-def { font: italic 1.3em/1.45 Cambria, Georgia, serif; margin: 8px 0 12px; }' +
        S + '.cpm-accroche .coord { margin: 0; line-height: 1.8; border-top: 1px solid ' + noir + '; padding-top: 8px; }' +
        S + '.cpm-photo .photo-mq { display: block; width: 260px; height: 200px; margin: 0; border-radius: 0; object-fit: cover; }' +
        S + '.cpm-bloc { border: 1.5px solid ' + noir + '; padding: 12px 24px; box-shadow: 8px 8px 0 ' + _pdfIdeeTeinte(22) + '; margin-right: 8px; }' +
        S + '.cpm-sept { font: 200 104px/.9 "Segoe UI Light", "Segoe UI", sans-serif; color: var(--cv); letter-spacing: -.05em; }' +
        S + '.cpm-ans { font-family: ' + titre + '; font-size: 21px; font-weight: 700; text-transform: uppercase; }' +
        S + '.cpm-bloc .rub-sec { border-top: 1px solid ' + noir + '; margin-top: 10px; }' +
        S + 'h2 { border: 0; border-top: 4px solid ' + noir + '; margin: 9px 0 6px; padding-top: 5px; font-family: ' + titre + '; font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: ' + noir + '; }' +
        S + '.cpm-bloc h2 { border-top: 0; margin: 6px 0 4px; padding: 0; }' +
        S + '.rub-sec[data-rub="Profil"] { display: none; }' +
        // Le parcours en trois colonnes, comme un article.
        S + '.cpm-r-exp { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 24px; align-items: start; } ' + S + '.cpm-r-exp > h2 { grid-column: 1 / -1; }' +
        S + '.cpm-r-exp > .item[data-exp] { display: flex; flex-direction: column; min-width: 0; margin: 0 0 8px; }' +
        S + '.item[data-exp] > .ligne { display: contents; } ' + S + '.item[data-exp] > .ligne > .dates { order: -1; font-size: 12px; font-weight: 800; letter-spacing: .08em; color: var(--cv); }' +
        S + '.item[data-exp] > .ligne > span:not(.dates) b { font-size: 1.2em; line-height: 1.25; }' +
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; }' +
        // Les missions d'une formation à la suite : la première page garde sa place pour les rubriques du bas.
        S + '.cpm-r-form .item ul { list-style: none; padding: 0; margin: 2px 0 0; } ' + S + '.cpm-r-form .item li { display: inline; margin-right: 5px; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '40px', 'padding-bottom: 7px; border-bottom: 1px solid ' + noir + '; letter-spacing: .2em; text-transform: uppercase; font-weight: 700;') +
        S + '.cplt-pied { left: 40px; right: 40px; }';
    }
  },

  // Des étages empilés : plus l'expérience a duré, plus l'étage est haut.
  strates: {
    assembler: function (b, o) {
      var f = b.blocs, p = b.periodes || {};
      var plusLongue = Object.keys(p).reduce(function (m, k) { return Math.max(m, p[k].mois || 0); }, 0);
      var exp = _pdfIdeeExperiences(f.exp(), p, function (n, x) {
        var haut = 96 + (x.mois && plusLongue ? Math.round(x.mois / plusLongue * 90) : 0);
        return '<i class="cpm-hauteur" style="height:' + haut + 'px"></i>' + (x.fin ? '<div class="cpm-fin">' + x.fin + '</div>' : '') + (x.annee ? '<div class="cpm-debut">' + x.annee + '</div>' : '');
      });
      var parcours = _pdfIdeeParcours(b, exp);
      parcours.formations = _pdfIdeeMarquer(parcours.formations, 'cpm-socle');
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var taille = o.tailleNom(b.nomComplet, 460, 0.56, 30, 50);
      return '<div class="tete cpm-tete"><div class="cpm-id">' + o.photo + '<div><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + '</div></div>' + o.coord + '</div>' +
        '<div class="corps">' + o.profil + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-strates ';
      var serif = 'Cambria, Georgia, serif';
      var noir = '#1d1d1f';
      var onde = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'240\' height=\'14\'%3E%3Cpath d=\'M0 7 C40 -2 80 16 120 7 C160 -2 200 16 240 7\' fill=\'none\' stroke=\'%231d1d1f\' stroke-width=\'1.4\'/%3E%3C/svg%3E")';
      var etage = S + '.cpm-r-exp > .item';
      return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 0 40px; padding: 30px 0 6px; background: none; }' +
        S + '.cpm-id { display: flex; align-items: center; gap: 16px; min-width: 0; }' +
        S + '.cpm-id .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
        S + '.cpm-tete .nom { font-family: ' + serif + '; font-weight: 700; line-height: 1.05; color: ' + noir + '; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(17px * var(--kh, 1)); font-weight: 700; letter-spacing: .22em; text-transform: uppercase; margin-top: 8px; }' +
        S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 230px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 3, '24px', '40px') +
        S + 'h2 { border: 0; margin: 10px 0 5px; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: var(--cv); }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { font: italic 1.15em/1.45 ' + serif + '; margin-top: 4px; }' +
        S + '.cpm-r-exp > h2 { margin-bottom: 8px; }' +
        etage + '[data-exp] { position: relative; isolation: isolate; display: grid; grid-template-columns: 236px minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: 20px; margin: 0; padding: 18px 8px 8px 126px; background: ' + onde + ' left -7px / 240px 14px repeat-x; }' +
        // Le fond de l'étage et sa barre : des décors, posés derrière le texte.
        etage + '::before { content: ""; position: absolute; z-index: -1; left: 76px; right: 0; top: 0; bottom: 0; background: linear-gradient(to right, var(--arc) 0, var(--arc) 22px, ' + _pdfIdeeTeinte(8) + ' 22px); }' +
        etage + ' { --arc: var(--cv); } ' + etage + ':nth-of-type(3n+2) { --arc: ' + _pdfIdeeTeinte(65) + '; } ' + etage + ':nth-of-type(3n+3) { --arc: ' + _pdfIdeeTeinte(38) + '; }' +
        etage + ':last-of-type { border-bottom: 3px solid ' + noir + '; }' +
        S + '.cpm-hauteur { position: absolute; left: 0; top: 0; width: 1px; visibility: hidden; }' +
        S + '.cpm-fin, ' + S + '.cpm-debut { position: absolute; left: 0; width: 64px; text-align: right; font: 700 13px ' + serif + '; }' +
        S + '.cpm-fin { top: 5px; } ' + S + '.cpm-debut { bottom: 2px; display: none; } ' + etage + ':last-of-type > .cpm-debut { display: block; }' +
        S + '.item[data-exp] > .ligne { display: contents; } ' + S + '.item[data-exp] > .ligne > .dates { grid-column: 1; grid-row: 1; font-size: 11.5px; font-weight: 800; letter-spacing: .1em; color: var(--cv); }' +
        S + '.item[data-exp] > .ligne > span:not(.dates) { grid-column: 1; grid-row: 2; } ' + S + '.item[data-exp] > .ligne > span:not(.dates) b { font: 700 1.45em/1.2 ' + serif + '; }' +
        S + '.item[data-exp] > .ent-ameliore { grid-column: 1; grid-row: 3; align-self: start; color: ' + noir + '; }' +
        S + '.item[data-exp] > ul { grid-column: 2; grid-row: 1 / span 3; margin: 14px 0 0; }' +
        S + '.cpm-socle > .item { margin-left: 126px; }' + S + '.cpm-socle > h2 { margin-left: 126px; }' +
        S + '.cpm-r-suite { grid-column: span 1; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '40px', 'padding-bottom: 7px; border-bottom: 3px solid ' + noir + ';') +
        S + '.cplt-pied { left: 40px; right: 40px; }';
    }
  },

  // Le parcours en cadran : chaque expérience est un arc aussi long que sa durée.
  cadran: {
    assembler: function (b, o) {
      var f = b.blocs, p = b.periodes || {};
      var numeros = [];
      var exp = _pdfIdeeExperiences(f.exp(), p, function (n, x) { numeros.push(x.mois || 0); return x.duree ? '<div class="cpm-dur">' + x.duree + '</div>' : ''; }, function (n) { return n <= 3 ? 'cpm-arc' + n : 'cpm-arcn'; });
      var d = _pdfIdeeDecouperParcours(exp);
      var arcs = _pdfCompletArcs(numeros.slice(0, 3));
      var total = _pdfCompletDureeTotale(p), mots = total.match(/^(\d+) (\S+)/);
      var centre = '<div class="cpm-centre">' + (mots ? '<b>' + mots[1] + '</b>' + mots[2] + ' d’expérience' : '<b>' + d.items.length + '</b>' + (d.items.length > 1 ? 'expériences' : 'expérience')) + '</div>';
      var autour = d.items.slice(0, 3);
      // Autour du cercle seulement si les textes sont courts : des colonnes étroites et très remplies dépasseraient la page.
      var court = autour.every(function (h) { return _pdfIdeeLongueurTexte(h) <= 240; });
      var cadran = '';
      if (d.items.length) {
        cadran = _pdfIdeeMarquer(d.tete, 'cpm-r-cadran') + '<div class="cpm-roue' + (court ? '' : ' cpm-seule') + '">' + _pdfIdeeCadran(arcs, court) + centre + (court ? autour.join('') : '') + '</div></div>';
      }
      var reste = court ? d.items.slice(3) : d.items;
      var suiteExp = reste.length ? _pdfIdeeMarquer(d.tete.replace(/<h2\b[\s\S]*?<\/h2>/, court ? '<h2 data-rub="Auparavant"><span>Auparavant</span></h2>' : ''), 'cpm-r-exp') + reste.join('') + '</div>' : '';
      // Aucune expérience à découper : le bloc est posé tel quel.
      var parcours = d.items.length ? cadran + suiteExp : _pdfIdeeMarquer(exp, 'cpm-r-exp');
      var formations = _pdfIdeeMarquer(f.form(), 'cpm-r-form cpm-r-suite') + _pdfIdeeMarquer(f.certifs(), 'cpm-r-certifs cpm-r-suite');
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var taille = o.tailleNom(b.nomComplet, 440, 0.6, 30, 52);
      return '<div class="tete cpm-tete"><div class="cpm-id">' + o.photo + '<div><div class="nom" style="font-size:' + taille + 'px">' +
        b.ed('nom', b.nomComplet, function (x) { return String(x).replace(/^(\S+)\s+(.+)$/, '$1 <b>$2</b>'); }) + '</div>' + o.metier + '</div></div>' + o.coord + '</div>' +
        '<div class="corps">' + o.profil + (b.formAvant ? formations + parcours + suite : parcours + formations + suite) + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-cadran ';
      var noir = '#1d1d1f';
      return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 0 34px; padding: 30px 0 10px; background: none; border-bottom: 1px solid ' + noir + '; }' +
        S + '.cpm-id { display: flex; align-items: center; gap: 16px; min-width: 0; }' +
        S + '.cpm-id .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
        S + '.cpm-tete .nom { font-family: "Segoe UI Light", "Segoe UI", sans-serif; font-weight: 300; line-height: 1.05; letter-spacing: -.02em; color: ' + noir + '; } ' + S + '.cpm-tete .nom b { font-weight: 800; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(18px * var(--kh, 1)); font-weight: 700; margin-top: 6px; }' +
        S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 230px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 3, '24px', '34px') +
        S + 'h2 { border: 0; border-bottom: 1px solid #d5d8de; margin: 10px 0 7px; padding-bottom: 4px; font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: var(--cv); }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { font-size: 1.12em; color: #444; margin-top: 8px; }' +
        S + '.cpm-r-cadran > h2 { border: 0; margin-bottom: 4px; }' +
        S + '.cpm-roue { display: grid; grid-template-columns: minmax(0, 1fr) 354px minmax(0, 1fr); grid-template-rows: minmax(190px, auto) minmax(190px, auto); align-items: start; }' +
        S + '.cpm-roue-dessin { grid-column: 2; grid-row: 1 / span 2; display: block; }' +
        S + '.cpm-centre { grid-column: 2; grid-row: 1 / span 2; justify-self: center; align-self: start; margin-top: 150px; width: 150px; text-align: center; font-size: 14px; line-height: 1.15; color: #555; } ' + S + '.cpm-centre b { display: block; font-size: 52px; line-height: 1; color: ' + noir + '; font-weight: 800; }' +
        S + '.cpm-roue > .item[data-exp] { min-width: 0; margin: 0; padding-top: 7px; border-top: 4px solid var(--arc); }' +
        S + '.item.cpm-arc1 { --arc: var(--cv); } ' + S + '.item.cpm-arc2 { --arc: ' + _pdfIdeeTeinte(65) + '; } ' + S + '.item.cpm-arc3 { --arc: ' + _pdfIdeeTeinte(38) + '; } ' + S + '.item.cpm-arcn { --arc: #c3c8d1; }' +
        S + '.cpm-roue > .item.cpm-arc1 { grid-column: 1; grid-row: 1 / span 2; margin-top: 102px; }' +
        S + '.cpm-roue > .item.cpm-arc2 { grid-column: 3; grid-row: 2; margin-top: 4px; }' +
        S + '.cpm-roue > .item.cpm-arc3 { grid-column: 3; grid-row: 1; margin-top: 4px; }' +
        S + '.cpm-roue .ligne { display: flex; flex-direction: column; } ' + S + '.cpm-roue .ligne > .dates { order: -1; font-size: 12px; font-weight: 800; letter-spacing: .08em; color: var(--cv); }' +
        S + '.cpm-roue .ligne b { font-size: 1.15em; line-height: 1.25; } ' + S + '.cpm-roue ul { padding-left: 1.05em; }' +
        S + '.cpm-dur { font-size: 12px; color: #666; }' +
        // Textes longs : le cercle seul, puis les expériences l'une sous l'autre, chacune avec la couleur de son arc.
        S + '.cpm-roue.cpm-seule { grid-template-columns: 1fr; grid-template-rows: auto; justify-items: center; } ' + S + '.cpm-seule .cpm-roue-dessin, ' + S + '.cpm-seule .cpm-centre { grid-column: 1; grid-row: 1; }' +
        S + '.cpm-r-exp > .item[data-exp] { margin: 0 0 7px; padding: 6px 0 0 12px; border-left: 5px solid var(--arc); }' +
        S + '.cpm-r-suite { grid-column: span 1; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '34px', 'padding-bottom: 7px; border-bottom: 1px solid ' + noir + ';') +
        S + '.cplt-pied { left: 34px; right: 34px; }';
    }
  },

  // Le parcours en ticket de caisse, les atouts à côté.
  ticket: {
    assembler: function (b, o) {
      var f = b.blocs;
      var parcours = _pdfIdeeParcours(b, f.exp());
      // Le code-barres et le mot de la fin : un décor (« cpm-decor »), retiré par le découpage en pages s'il ne tient pas plutôt que de partir seul page suivante.
      var fin = '<div class="cpm-decor"><div class="cpm-barres" aria-hidden="true"></div><div class="cpm-merci">Merci de votre lecture</div></div>';
      var blocs = (parcours.avant ? [parcours.formations, parcours.exp] : [parcours.exp, parcours.formations]).concat([_pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements')]).join('');
      blocs += fin;
      var cote = '<div class="cpm-col">' + (o.photo ? '<div class="cpm-rond">' + o.photo + '</div>' : '') + o.profil + _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('') + '</div>';
      var taille = o.tailleNom(b.nomComplet, 360, 0.56, 24, 38);
      var rouleau = '<div class="cpm-principal"><div class="cpm-enseigne"><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet, _pdfIdeeNomEnDeux) + '</div>' + o.metier + o.coord + '</div>' + blocs + '</div>';
      o.classes.push('cpm-p1');
      return '<div class="corps deux">' + rouleau + cote + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-ticket ';
      var mono = 'Consolas, "Courier New", monospace';
      var tirets = '2px dashed #8d887a';
      var papier = 'background: #fdfcf7; border: 1px solid #e3dfd2; box-shadow: 0 8px 22px rgba(40,30,10,.14); font-family: ' + mono + ';';
      return S + '.corps.deux { display: grid; grid-template-columns: 450px minmax(0, 1fr); column-gap: 28px; padding: 24px 30px 0; align-items: start; }' +
        S + '.cpm-principal, ' + S + '.corps:not(.deux) { ' + papier + ' padding: 24px 24px 18px; }' +
        S + '.cpm-principal { min-height: 1000px; box-sizing: border-box; }' +
        S + '.corps:not(.deux) { margin: 0 auto; width: 450px; box-sizing: border-box; padding-top: 6px; }' +
        S + '.cpm-principal .item, ' + S + '.cpm-principal h2, ' + S + '.corps:not(.deux) .item, ' + S + '.corps:not(.deux) h2, ' + S + '.cpm-enseigne .coord, ' + S + '.cpm-enseigne .nom, ' + S + '.cpm-enseigne .metier { font-family: ' + mono + '; }' +
        S + '.cpm-enseigne { text-align: center; }' +
        S + '.cpm-enseigne .nom { font-weight: 700; line-height: 1.08; text-transform: uppercase; color: #1d1d1f; } ' + S + '.cpm-prenom, ' + S + '.cpm-famille { display: block; }' +
        S + '.cpm-enseigne .metier { text-align: center; color: var(--cv); font-size: calc(15px * var(--kh, 1)); font-weight: 700; text-transform: uppercase; margin-top: 7px; }' +
        S + '.cpm-enseigne .coord { margin: 8px 0 0; line-height: 1.6; } ' + S + '.cpm-enseigne .coord div::before { display: none; }' +
        S + 'h2 { border: 0; margin: 0 0 8px; font-size: 14px; letter-spacing: 0; text-transform: uppercase; color: #1d1d1f; }' +
        S + '.cpm-principal .rub-sec, ' + S + '.corps:not(.deux) .rub-sec { border-top: ' + tirets + '; margin-top: 14px; padding-top: 12px; }' +
        // Une ligne de ticket : l'intitulé, des pointillés, les années.
        _pdfIdeeCssPointilles(S, '6px', '#b5b0a0') +
        S + '.item[data-exp] { margin-bottom: 11px; } ' + S + '.ent-ameliore { color: var(--cv); font-weight: 700; } ' + S + '.item ul { list-style: none; padding-left: 10px; }' +
        S + '.cpm-barres { height: 46px; width: 250px; margin: 16px auto 0; background: repeating-linear-gradient(90deg, #1d1d1f 0 2px, transparent 2px 4px, #1d1d1f 4px 7px, transparent 7px 9px, #1d1d1f 9px 10px, transparent 10px 14px); }' +
        S + '.cpm-merci { text-align: center; margin-top: 8px; font-weight: 700; text-transform: uppercase; font-family: ' + mono + '; }' +
        S + '.cpm-col { position: relative; padding-top: 14px; }' +
        S + '.cpm-rond { display: flex; justify-content: center; margin-bottom: 16px; } ' + S + '.cpm-rond .photo-mq { width: 140px; height: 140px; margin: 0; border: 6px solid var(--cv); }' +
        S + '.cpm-col h2 { border-bottom: 3px solid var(--cv); padding-bottom: 4px; margin: 20px 0 7px; font-size: 13px; }' +
        S + '.cpm-col .cplt-profil { margin: 0; }' +
        _pdfIdeeCssEnLignes(S) +
        S + '.cpm-r-pro .pill::before, ' + S + '.cpm-r-comp .pill::before { content: "✓ "; color: var(--cv); }' +
        _pdfIdeeCssRappel(S, '172px', 'padding-bottom: 7px; border-bottom: ' + tirets + '; font-family: ' + mono + ';') +
        S + '.cplt-pied { left: 30px; right: 30px; }';
    }
  },

  // Une belle carte de restaurant : double filet, texte centré, les années au bout d'une ligne pointillée.
  menu: {
    assembler: function (b, o) {
      var f = b.blocs;
      var parcours = _pdfIdeeParcours(b, f.exp());
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var taille = o.tailleNom(b.nomComplet, 540, 0.66, 28, 44);
      return '<div class="tete cpm-tete">' + o.photo + '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div>' + o.metier + o.coord + '</div>' +
        '<div class="corps">' + o.profil + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-menu ';
      var serif = 'Georgia, "Times New Roman", serif';
      return '.cv.cpm-menu { isolation: isolate; background: #fffdf8; font-family: ' + serif + '; }' +
        '.cv.cpm-menu::before { content: ""; position: absolute; left: 18px; top: 18px; right: 18px; bottom: 18px; border: 3px double var(--cv); z-index: -1; }' +
        S + '.nom, ' + S + '.metier, ' + S + '.item, ' + S + 'h2, ' + S + '.coord, ' + S + '.pill, ' + S + '.cplt-profil { font-family: ' + serif + '; }' +
        S + '.cpm-tete { display: block; margin: 0 76px; padding: 40px 0 0; text-align: center; background: none; }' +
        S + '.cpm-tete .photo-mq { display: block; width: 22mm; height: 22mm; margin: 0 auto 8px; }' +
        S + '.cpm-tete .nom { text-align: center; line-height: 1.05; text-transform: uppercase; color: #1d1d1f; font-weight: 700; }' +
        S + '.cpm-tete .metier { text-align: center; font-size: calc(20px * var(--kh, 1)); font-style: italic; color: var(--cv); margin-top: 4px; }' +
        S + '.cpm-tete .coord { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 16px; margin: 7px 0 0; line-height: 1.6; } ' + S + '.cpm-tete .coord div::before { display: none; }' +
        _pdfIdeeCssGrille(S, 2, '30px', '76px') +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { font-style: italic; text-align: center; margin-top: 10px; }' +
        S + 'h2 { display: flex; align-items: center; gap: 14px; border: 0; margin: 16px 0 9px; font-size: 16px; letter-spacing: .04em; text-transform: uppercase; color: var(--cv); }' +
        S + 'h2::before, ' + S + 'h2::after { content: ""; flex: 1; border-top: 1px solid var(--cv); } ' + S + 'h2::after { order: 2; } ' + S + 'h2 .cplt-suite { order: 1; margin-left: -10px; }' +
        _pdfIdeeCssPointilles(S, '8px', '#b9ab95') +
        S + '.item[data-exp] { margin-bottom: 10px; } ' + S + '.item[data-exp] .ligne b { font-size: 1.25em; } ' + S + '.ent-ameliore { font-style: italic; color: #6a5f4d; }' +
        // Les missions à la suite, comme la description d'un plat.
        S + '.item[data-exp] > ul { list-style: none; padding: 0; margin: 2px 0 0; } ' + S + '.item[data-exp] > ul > li { display: inline; margin-right: 6px; }' +
        S + '.cpm-r-suite { grid-column: span 1; text-align: center; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '76px', 'margin-top: 40px; padding-bottom: 6px; border-bottom: 1px solid var(--cv);') +
        S + '.cplt-pied { left: 76px; right: 76px; bottom: 30px; border-top: 0; }';
    }
  }
});

// ---------- Groupe 3 : carte d'embarquement, plan technique, classeur à onglets, planning des années (maquette des modèles par métier) ----------

// La première et la dernière année du parcours affiché ; « enCours » si une expérience n'a pas de fin. Null sans aucune date.
function _pdfIdeeAnnees(periodes) {
  var liste = Object.keys(periodes || {}).map(function (k) { return periodes[k]; }).filter(function (p) { return p.de !== undefined; });
  if (!liste.length) { return null; }
  return {
    de: Math.floor(Math.min.apply(null, liste.map(function (p) { return p.de; }))),
    a: Math.ceil(Math.max.apply(null, liste.map(function (p) { return p.a; }))),
    finEcrite: Math.max.apply(null, liste.map(function (p) { return parseInt(p.fin || p.annee, 10) || 0; })),
    enCours: liste.some(function (p) { return p.enCours; })
  };
}

// La règle des années du planning : une case par année, un chiffre toutes les « pas » années quand le parcours est long.
function _pdfIdeeEchelle(annees) {
  var n = annees.a - annees.de, pas = Math.ceil(n / 11), cases = '';
  for (var i = 0; i < n; i++) { cases += '<span>' + (i % pas ? '' : annees.de + i) + '</span>'; }
  return '<div class="cpm-echelle" aria-hidden="true">' + cases + '</div>';
}

function _pdfIdeeTeteSimple(b, o, taille, transforme) {
  return '<div class="tete cpm-tete"><div class="cpm-id">' + o.photo + '<div><div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet, transforme) + '</div>' + o.metier + '</div></div>' + o.coord + '</div>';
}

// L'en-tête commun au classeur et au planning : photo, nom et métier à gauche, coordonnées à droite.
function _pdfIdeeCssTeteSimple(S, cote, regles) {
  return S + '.cpm-tete { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 0 ' + cote + '; background: none; ' + regles + ' }' +
    S + '.cpm-id { display: flex; align-items: center; gap: 16px; min-width: 0; }' +
    S + '.cpm-id .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
    S + '.cpm-tete .nom { font-weight: 800; line-height: 1.05; color: #1d1d1f; }' +
    S + '.cpm-tete .metier { color: var(--cv); font-size: calc(19px * var(--kh, 1)); font-weight: 700; margin-top: 6px; }' +
    S + '.cpm-tete .coord { margin: 0; flex: none; max-width: 240px; text-align: right; line-height: 1.7; } ' + S + '.cpm-tete .coord div::before { display: none; }';
}

Object.assign(_PDF_COMPLET_IDEES, {

  // Un billet de voyage : le métier en destination, un talon avec les coordonnées, puis les escales du parcours.
  embarquement: {
    assembler: function (b, o) {
      var f = b.blocs;
      var parcours = _pdfIdeeParcours(b, _pdfIdeeTitre(f.exp(), b, 'Mes escales'));
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var taille = o.tailleNom(b.nomComplet, o.photo ? 370 : 460, 0.62, 26, 40);
      var billet = '<div class="tete cpm-tete"><div class="cpm-princ"><div class="cpm-bandeau"><span>Curriculum vitae</span><span>Embarquement immédiat</span></div>' +
        '<div class="cpm-qui">' + o.photo + '<div class="nom" style="font-size:' + taille + 'px">' + b.ed('nom', b.nomComplet) + '</div></div>' +
        '<div class="cpm-lbl">Destination</div>' + o.metier +
        (b.accroche ? '<div class="cpm-lbl">En quelques mots</div><div class="cpm-def">' + b.ed('accroche', b.accroche) + '</div>' : '') + '</div>' +
        '<div class="cpm-talon"><div class="cpm-lbl">Me contacter</div>' + o.coord + '<i class="cpm-code" aria-hidden="true"></i></div></div>';
      return billet + '<div class="corps">' + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-embarquement ';
      var item = S + '.cpm-r-exp > .item';
      // « flow-root » : sans lui, la marge du haut du billet sortait de la page et ajoutait une page blanche au PDF.
      return '.cv.cpm-embarquement { display: flow-root; }' +
        S + '.cpm-tete { display: grid; grid-template-columns: minmax(0, 1fr) minmax(210px, min-content); margin: 28px 30px 0; padding: 0; border: 2px solid var(--cv); border-radius: 20px; overflow: hidden; background: none; }' +
        S + '.cpm-princ { padding-bottom: 11px; min-width: 0; }' +
        S + '.cpm-bandeau { display: flex; justify-content: space-between; gap: 10px; background: var(--cv); color: #fff; padding: 7px 22px; font-size: 13px; font-weight: 700; text-transform: uppercase; }' +
        S + '.cpm-qui { display: flex; align-items: center; gap: 14px; margin: 10px 22px 0; }' +
        S + '.cpm-qui .photo-mq { width: 18mm; height: 18mm; margin: 0; flex: none; }' +
        S + '.cpm-tete .nom { font-weight: 800; line-height: 1.05; color: #1d1d1f; }' +
        S + '.cpm-lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; color: #5b6678; margin: 4px 22px 0; }' +
        S + '.cpm-tete .metier { margin: 0 22px; color: var(--cv); font-size: calc(24px * var(--kh, 1)); font-weight: 700; line-height: 1.15; }' +
        S + '.cpm-def { margin: 0 22px; }' +
        S + '.cpm-talon { display: flex; flex-direction: column; gap: 8px; padding: 14px 14px 12px; border-left: 3px dashed var(--cv); background: ' + _pdfIdeeTeinte(9) + '; }' +
        S + '.cpm-talon .cpm-lbl { margin: 0; } ' + S + '.cpm-talon .coord { margin: 0; line-height: 1.6; word-break: break-word; font-weight: 700; } ' + S + '.cpm-talon .coord div::before { display: none; } ' + S + '.cpm-talon .coord [data-ed="co:email"] { overflow-wrap: break-word; } ' + S + '.cpm-talon .coord div { margin-bottom: 7px; }' +
        S + '.cpm-code { display: block; margin-top: auto; height: 46px; background: repeating-linear-gradient(90deg, #111 0 3px, transparent 3px 5px, #111 5px 6px, transparent 6px 10px); }' +
        _pdfIdeeCssGrille(S, 3, '16px', '30px') +
        S + 'h2 { border: 0; margin: 11px 0 7px; font-size: 14px; text-transform: uppercase; color: var(--cv); }' +
        // Les escales : les années à gauche, un fil en pointillés, une étape ronde.
        item + '[data-exp] { position: relative; margin: 0; padding: 0 0 8px 158px; min-height: 36px; }' +
        item + '::before { content: ""; position: absolute; left: 137px; top: 6px; bottom: -4px; border-left: 3px dashed var(--cv); }' +
        item + ':last-of-type::before { bottom: 14px; }' +
        item + '::after { content: ""; position: absolute; left: 130px; top: 3px; width: 17px; height: 17px; box-sizing: border-box; border-radius: 50%; background: #fff; border: 4px solid var(--cv); }' +
        S + '.cpm-r-exp > .item > .ligne > .dates { position: absolute; left: 0; top: 0; width: 118px; text-align: right; font-weight: 800; font-size: 14px; white-space: normal; }' +
        S + '.item[data-exp] .ligne b { font-size: 1.15em; } ' + S + '.ent-ameliore { color: #5b6678; font-weight: 600; } ' + S + '.item ul li { line-height: 1.3; margin: 0; }' +
        // Le bas du billet : des cases arrondies.
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; border: 2px solid var(--cv); border-radius: 14px; padding: 0 12px 9px; margin-top: 10px; }' +
        S + '.cpm-r-suite h2, ' + S + '.cpm-r-form h2, ' + S + '.cpm-r-certifs h2 { margin: 9px 0 6px; font-size: 12.5px; }' +
        S + '.cpm-r-form .item ul, ' + S + '.cpm-r-certifs .item ul { list-style: none; padding: 0; margin: 2px 0 0; } ' + S + '.cpm-r-form .item li, ' + S + '.cpm-r-certifs .item li { display: inline; margin-right: 5px; }' +
        _pdfIdeeCssEnLignes(S) +
        // Les loisirs à la suite : la dernière case reste basse et tient sur la première page.
        S + '.cpm-r-centres .pill { display: inline-block; margin-right: 12px; }' +
        _pdfIdeeCssRappel(S, '30px', 'padding: 7px 14px; background: var(--cv); color: #fff; border-radius: 10px;') + S + '.cpm-haut * { color: #fff; }' +
        S + '.cplt-pied { left: 30px; right: 30px; }';
    }
  },

  // Une planche de dessin : quadrillage, cadre, une cote entre la première année et la dernière, chaque expérience comme une pièce du plan.
  plan: {
    assembler: function (b, o) {
      var f = b.blocs, p = b.periodes || {};
      var exp = _pdfIdeeExperiences(f.exp(), p, function (n, x) { return x.duree ? '<span class="cpm-dim">' + x.duree + '</span>' : ''; });
      var parcours = _pdfIdeeParcours(b, exp);
      var gauche = (parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations) + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements');
      var droite = o.profil + _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var annees = _pdfIdeeAnnees(p);
      var cote = annees ? '<div class="cpm-cote"><span>' + annees.de + '</span><i></i><span>' + (annees.enCours ? 'aujourd’hui' : annees.finEcrite) + '</span></div>' : '';
      var taille = o.tailleNom(b.nomComplet, 660, 0.64, 28, 46);
      var tete = '<div class="tete cpm-tete">' + o.photo + '<div class="cpm-titre"><div class="nom" style="font-size:' + taille + 'px">' +
        b.ed('nom', b.nomComplet, function (x) { return String(x).replace(/^(\S+)\s+(.+)$/, '$1 <b>$2</b>'); }) + '</div>' + o.metier + '</div>' +
        '<div class="cpm-cartouche"><small>Coordonnées</small>' + o.coord + '</div>' + cote + '</div>';
      return tete + '<div class="corps deux"><div class="cpm-principal">' + gauche + '</div><div class="cpm-col">' + droite + '</div></div>';
    },
    css: function () {
      var S = '.cv.cpm-plan ';
      var encre = '#14233f';
      var trait = _pdfIdeeTeinte(12);
      return '.cv.cpm-plan { isolation: isolate; background-color: #fff; background-image: linear-gradient(' + trait + ' 1px, transparent 1px), linear-gradient(90deg, ' + trait + ' 1px, transparent 1px); background-size: 22px 22px; color: ' + encre + '; }' +
        '.cv.cpm-plan::before { content: ""; position: absolute; left: 18px; top: 18px; right: 18px; bottom: 18px; border: 3px solid var(--cv); z-index: -1; }' +
        S + '.cpm-tete { display: flex; flex-wrap: wrap; align-items: center; column-gap: 16px; margin: 0 40px; padding: 38px 0 0; background: none; }' +
        S + '.cpm-tete .photo-mq { width: 24mm; height: 24mm; margin: 0; flex: none; }' +
        S + '.cpm-titre { flex: 1 1 0; min-width: 0; }' +
        S + '.cpm-tete .nom { font-weight: 300; line-height: 1.05; text-transform: uppercase; color: ' + encre + '; } ' + S + '.cpm-tete .nom b { font-weight: 800; }' +
        S + '.cpm-tete .metier { color: var(--cv); font-size: calc(19px * var(--kh, 1)); font-weight: 700; margin-top: 6px; }' +
        // Le cartouche : le petit tableau des plans, ici pour les coordonnées.
        S + '.cpm-cartouche { flex: 0 0 100%; display: flex; align-items: center; gap: 14px; margin-top: 12px; border: 2px solid var(--cv); background: #fff; padding: 6px 12px; }' +
        S + '.cpm-cartouche small { font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--cv); }' +
        S + '.cpm-cartouche .coord { margin: 0; display: flex; flex-wrap: wrap; gap: 0 18px; line-height: 1.6; } ' + S + '.cpm-cartouche .coord div::before { display: none; }' +
        S + '.cpm-cote { flex: 0 0 100%; display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 12px; font-weight: 700; color: var(--cv); }' +
        S + '.cpm-cote i { flex: 1; height: 12px; border-left: 2px solid var(--cv); border-right: 2px solid var(--cv); background: linear-gradient(var(--cv), var(--cv)) 0 50% / 100% 2px no-repeat; }' +
        S + '.corps.deux { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); column-gap: 20px; padding: 0 40px; align-items: start; }' +
        S + '.corps:not(.deux) { display: block; padding: 0 40px; }' +
        S + 'h2 { display: inline-block; border: 0; margin: 12px 0 8px; padding: 3px 11px; font-size: 12px; text-transform: uppercase; background: var(--cv); color: #fff; }' +
        S + 'h2 span { color: #fff; }' +
        // Les pièces du plan.
        S + '.cpm-principal .item, ' + S + '.corps:not(.deux) .item { border: 2px solid var(--cv); background: #fff; padding: 8px 12px; margin: 0 0 9px; }' +
        S + '.cpm-dim { float: right; margin-left: 10px; font-size: 12px; font-weight: 800; color: var(--cv); border-bottom: 2px solid var(--cv); }' +
        S + '.ent-ameliore { font-weight: 600; color: #46567a; }' +
        S + '.cpm-col .rub-sec { margin: 0 0 4px; } ' + S + '.cpm-col .rub-sec > h2 + * { border: 2px solid var(--cv); background: #fff; padding: 7px 11px; margin: -8px 0 0; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '40px', 'margin-top: 38px; padding-bottom: 7px; border-bottom: 2px solid var(--cv);') +
        S + '.cplt-pied { left: 40px; right: 40px; bottom: 28px; border-top: 0; }';
    }
  },

  // Un classeur bien rangé : chaque rubrique est un intercalaire de sa couleur, avec son onglet sur le côté.
  classeur: {
    assembler: function (b, o) {
      var f = b.blocs;
      var onglet = function (html, nom) { return String(html || '').replace(/<div class="rub-sec/g, '<div data-o="' + nom + '" class="rub-sec'); };
      var parcours = _pdfIdeeParcours(b, f.exp());
      // Trois colonnes dès trois expériences : la première page garde de la place pour les intercalaires du bas.
      if ((parcours.exp.match(/data-exp=/g) || []).length >= 3) { parcours.exp = parcours.exp.replace('cpm-r-exp', 'cpm-r-exp cpm-trois'); }
      var exp = onglet(parcours.exp, 'Parcours'), formations = onglet(parcours.formations, 'Diplômes');
      var debut = parcours.avant ? formations + exp : exp + formations;
      var noms = { pro: 'Atouts', comp: 'Atouts', langues: 'Langues', centres: 'Loisirs', logi: 'Aussi', infos: 'Aussi' };
      var suite = ['pro', 'comp'].concat(_PDF_IDEE_SUITE).map(function (cle) { return onglet(_pdfIdeeMarquer(f[cle](), 'cpm-r-' + cle + ' cpm-r-suite'), noms[cle]); }).join('');
      var taille = o.tailleNom(b.nomComplet, 420, 0.62, 28, 44);
      return _pdfIdeeTeteSimple(b, o, taille) + '<div class="corps">' + onglet(o.profil, 'Profil') + debut + suite + onglet(_pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements'), 'Aussi') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-classeur ';
      return _pdfIdeeCssTeteSimple(S, '48px 0 30px', 'padding: 28px 0 8px;') +
        S + '.corps { display: block; padding: 0 48px 0 30px; }' +
        S + '.corps > .rub-sec { --o: var(--cv); position: relative; margin: 7px 0 0; min-height: 70px; box-sizing: border-box; padding: 7px 16px 7px; border: 2px solid var(--o); border-right-width: 12px; border-radius: 14px 0 0 14px; background: color-mix(in srgb, var(--o) 6%, #fff); }' +
        S + '.corps > .rub-sec::after { content: attr(data-o); position: absolute; left: 100%; top: 6px; margin-left: 12px; writing-mode: vertical-rl; background: var(--o); color: #fff; font-size: 9.5px; font-weight: 700; line-height: 1; text-transform: uppercase; padding: 8px 6px; border-radius: 0 9px 9px 0; }' +
        S + '.corps > .cpm-r-exp { --o: color-mix(in srgb, var(--cv) 45%, #c07c00); }' +
        S + '.corps > .cpm-r-form, ' + S + '.corps > .cpm-r-certifs { --o: color-mix(in srgb, var(--cv) 55%, #6b2fa0); }' +
        S + '.corps > .cpm-r-pro, ' + S + '.corps > .cpm-r-comp { --o: color-mix(in srgb, var(--cv) 50%, #1d6b4f); }' +
        S + 'h2 { border: 0; margin: 0 0 6px; font-size: 13.5px; text-transform: uppercase; color: var(--o, var(--cv)); }' +
        // Le parcours en deux ou trois colonnes.
        S + '.cpm-r-exp { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 22px; align-content: start; align-items: start; } ' + S + '.cpm-r-exp > h2 { grid-column: 1 / -1; }' +
        S + '.cpm-r-exp.cpm-trois { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 14px; }' +
        S + '.cpm-r-exp > .item[data-exp] { min-width: 0; margin: 0 0 8px; }' +
        S + '.cpm-r-exp .ligne { display: flex; flex-direction: column; } ' + S + '.cpm-r-exp .ligne > .dates { font-size: 12px; font-weight: 700; color: #4a5366; }' +
        S + '.ent-ameliore { color: #4a5366; font-weight: 600; }' +
        _pdfIdeeCssEnLignes(S) +
        // Les atouts à la suite sur la largeur de l'intercalaire.
        S + '.cpm-r-suite .pill { display: inline-block; margin: 0 24px 3px 0; }' +
        _pdfIdeeCssRappel(S, '30px', 'padding-bottom: 7px; border-bottom: 3px solid var(--cv);') + S + '.cpm-haut { margin-right: 48px; }' +
        S + '.cplt-pied { left: 30px; right: 48px; }';
    }
  },

  // Les années en haut comme sur un planning : chaque expérience a sa barre à sa place.
  planning: {
    assembler: function (b, o) {
      var f = b.blocs, p = b.periodes || {};
      var annees = _pdfIdeeAnnees(p);
      var exp = _pdfIdeeExperiences(f.exp(), p, function (n, x) {
        if (!annees || x.de === undefined) { return ''; }
        var large = annees.a - annees.de;
        return '<div class="cpm-piste" aria-hidden="true" style="--n:' + large + '"><i style="left:' + ((x.de - annees.de) / large * 100).toFixed(2) + '%;width:' + (Math.max(x.a - x.de, 0.25) / large * 100).toFixed(2) + '%;opacity:' + Math.max(0.5, 1 - (n - 1) * 0.16).toFixed(2) + '"></i></div>';
      });
      if (annees) { exp = exp.replace('</h2>', '</h2>' + _pdfIdeeEchelle(annees)); }
      var parcours = _pdfIdeeParcours(b, exp);
      var debut = parcours.avant ? parcours.formations + parcours.exp : parcours.exp + parcours.formations;
      var suite = _pdfIdeeRubriques(f, ['pro', 'comp'].concat(_PDF_IDEE_SUITE)).join('');
      var taille = o.tailleNom(b.nomComplet, 440, 0.62, 28, 42);
      return _pdfIdeeTeteSimple(b, o, taille) + '<div class="corps">' + o.profil + debut + suite + _pdfIdeeMarquer(f.engagements(), 'cpm-r-engagements') + '</div>';
    },
    css: function () {
      var S = '.cv.cpm-planning ';
      return _pdfIdeeCssTeteSimple(S, '34px', 'padding: 28px 0 10px; border-bottom: 6px solid var(--cv);') +
        _pdfIdeeCssGrille(S, 3, '18px', '34px') +
        S + 'h2 { border: 0; margin: 9px 0 5px; font-size: 13.5px; text-transform: uppercase; color: var(--cv); }' +
        S + '.rub-sec[data-rub="Profil"] h2 { display: none; } ' + S + '.cplt-profil { margin-top: 10px; }' +
        S + '.cpm-echelle { display: flex; border-bottom: 2px solid #cfd6e4; font-size: 11.5px; font-weight: 800; color: #5b6678; }' +
        S + '.cpm-echelle span { flex: 1 1 0; min-width: 0; white-space: nowrap; padding: 0 0 2px 4px; border-left: 2px solid #cfd6e4; }' +
        S + '.cpm-piste { position: relative; height: 22px; margin: 5px 0 2px; background: repeating-linear-gradient(90deg, #e3e8f2 0 2px, transparent 2px calc(100% / var(--n))); }' +
        S + '.cpm-piste i { position: absolute; top: 3px; height: 16px; border-radius: 6px; background: var(--cv); }' +
        S + '.item[data-exp] { margin: 0 0 3px; } ' + S + '.item ul li { line-height: 1.3; margin: 0; } ' + S + '.item[data-exp] .ligne b { font-size: 1.15em; } ' + S + '.ent-ameliore { color: #5b6678; font-weight: 600; }' +
        // Le bas en trois colonnes, formations comprises.
        S + '.cpm-r-suite, ' + S + '.cpm-r-form, ' + S + '.cpm-r-certifs { grid-column: span 1; border-top: 2px solid #cfd6e4; margin-top: 10px; }' +
        S + '.cpm-r-form .item ul, ' + S + '.cpm-r-certifs .item ul { list-style: none; padding: 0; margin: 2px 0 0; } ' + S + '.cpm-r-form .item li, ' + S + '.cpm-r-certifs .item li { display: inline; margin-right: 5px; }' +
        _pdfIdeeCssEnLignes(S) +
        _pdfIdeeCssRappel(S, '34px', 'padding-bottom: 7px; border-bottom: 6px solid var(--cv);') +
        S + '.cplt-pied { left: 34px; right: 34px; }';
    }
  }
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _PDF_COMPLET_IDEES: _PDF_COMPLET_IDEES, _pdfCompletPeriodes: _pdfCompletPeriodes, _pdfCompletDureeTotale: _pdfCompletDureeTotale, _pdfIdeeExperiences: _pdfIdeeExperiences, _pdfCompletArcs: _pdfCompletArcs, _pdfIdeeAnnees: _pdfIdeeAnnees, _pdfIdeeDecouperParcours: _pdfIdeeDecouperParcours,
    // Repris par les modèles illustrés (cvPdfCompletModelesIllustres.js).
    _PDF_IDEE_SUITE: _PDF_IDEE_SUITE, _pdfIdeeMarquer: _pdfIdeeMarquer, _pdfIdeeRubriques: _pdfIdeeRubriques, _pdfIdeeParcours: _pdfIdeeParcours, _pdfIdeeTitre: _pdfIdeeTitre,
    _pdfIdeeNomEnDeux: _pdfIdeeNomEnDeux, _pdfIdeeTeinte: _pdfIdeeTeinte, _pdfIdeeCssEnLignes: _pdfIdeeCssEnLignes, _pdfIdeeCssRappel: _pdfIdeeCssRappel };
}
