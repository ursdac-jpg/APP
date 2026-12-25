/* ============================================================
   cvPdfModelesA5Idees.js (24/12/2026, consigne 1050)
   ------------------------------------------------------------
   Cinq modèles du Mini CV A5 en PDF seulement, repris du CV A4 « Complet » :
   Ticket de caisse, Carte de menu, Billet de voyage, Années 70, Nuit étoilée.
   Maquette : docs/MAQUETTE_A5_CINQ_MODELES_2026-12-24.html.

   Ce fichier ne fait QUE la mise en forme. Le contenu, les zones où glisser les
   rubriques et le texte qui s'ajuste à la feuille sont ceux de cvPdfModelesA5.js,
   qui appelle ici, pour chaque modèle : zones(paysage), assembler(a) et css(c).
   ============================================================ */

var _PDF_A5_RUBRIQUES_TOUTES = ['experiences', 'formations', 'competences', 'atouts', 'pratique'];

// Le nom sur deux lignes, à la taille que permet son plus long mot (largeur donnée en pixels).
function _pdfA5IdeeNom(a, largeurPx, basePx, maxi) {
  var identite = a.objetCV.identite || {};
  var em = _pdfA5TailleNomEm([identite.prenom, identite.nom].join(' '), largeurPx, basePx, 0.68, 1.2, maxi);
  return _pdfA5NomDeuxLignes(a.objetCV, em);
}
function _pdfA5IdeeRecherche(a) { return _pdfA5LigneRecherche(a.composition, a.ctx); }
function _pdfA5IdeeCorps(zones, nb) { return '<div class="corps-a5 ' + (nb === 2 ? 'deux-zones' : 'une-zone') + '">' + zones + '</div>'; }
function _pdfA5IdeePied(contenu) { return contenu ? '<div class="pied-a5">' + contenu + '</div>' : ''; }
// Deux côtés (couché) : chacun garde sa zone, pour que le glisser-déposer des rubriques continue de marcher.
function _pdfA5IdeeDeuxCotes(cote, principal) { return '<div class="cote-a5">' + cote + '</div><div class="principal-a5">' + principal + '</div>'; }
function _pdfA5IdeeImage(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }

var _PDF_A5_PROPRES = {

  /* ---------- Ticket de caisse : un rouleau étroit debout ; couché, la partie gauche fait un talon ---------- */
  ticket: {
    zones: function (paysage) {
      return paysage ? { gauche: ['competences', 'atouts', 'pratique'], droite: ['experiences', 'formations'] } : { gauche: _PDF_A5_RUBRIQUES_TOUTES.slice(), droite: [] };
    },
    assembler: function (a) {
      var code = '<div class="code-a5" aria-hidden="true"></div><p class="merci-a5">MERCI DE VOTRE LECTURE</p>' + a.notes;
      var tete = '<div class="tete-a5">' + a.photo + '<div class="infos-a5">' + _pdfA5IdeeNom(a, a.paysage ? 185 : 340, a.paysage ? 13.3 : 14, 2.1) +
        _pdfA5Objectif(a.objetCV, true) + _pdfA5IdeeRecherche(a) + _pdfA5BlocCoordonnees(a.objetCV, a.ctx) + '</div></div>';
      var decor = '<div class="rouleau-a5" aria-hidden="true"></div>';
      if (!a.paysage) { return decor + tete + _pdfA5IdeeCorps(a.zoneG, 1) + _pdfA5IdeePied(code); }
      return decor + _pdfA5IdeeDeuxCotes(tete + a.zoneG, a.zoneD + _pdfA5IdeePied(code));
    },
    css: function (c) {
      var P = c.P, mm = c.mm, noir = '#222';
      var css = P + ' { font-family: Consolas, "Courier New", monospace; background: #e9e6df; }' +
        P + ' .rouleau-a5 { position: absolute; z-index: 0; top: 4mm; bottom: 4mm; left: ' + (c.paysage ? '4mm' : '11mm') + '; right: ' + (c.paysage ? '4mm' : '11mm') + '; background: #fffdf8; box-shadow: 0 1.5mm 5mm rgba(0,0,0,.18); }' +
        P + ' .tete-a5 { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1.5mm; }' +
        P + ' .tete-a5 .photo-conteneur-a5 { width: ' + (c.paysage ? '17mm' : '19mm') + '; height: ' + (c.paysage ? '17mm' : '19mm') + '; }' +
        P + ' .tete-a5 .nom-a5 { font-weight: 700; line-height: 1.1; margin: 0; text-transform: uppercase; }' +
        P + ' .tete-a5 .objectif-a5 { font-size: 1.05em; margin-top: 1mm; }' +
        P + ' .coord-bloc-a5 { font-size: .95em; margin-top: 1mm; }' +
        P + ' .rubrique-a5 { border-top: .5mm dashed #555; padding-top: 1.6mm; }' +
        P + ' h2 { border-bottom: 0; color: ' + c.cv + '; letter-spacing: 0; font-size: 1em; margin-bottom: 1mm; padding-bottom: 0; }' +
        P + ' .liste-a5 li::before { background: ' + noir + '; width: 1.2mm; height: 1.2mm; }' +
        P + ' .ligne-mission { padding-left: 3mm; }' +
        P + ' .item-a5-secondaire { color: ' + noir + '; font-size: .95em; }' +
        P + ' .tete-item-a5 { display: flex; align-items: baseline; gap: 1.5mm; }' +
        P + ' .tete-item-a5 > strong { min-width: 0; }' +
        P + ' .tete-item-a5 > i { flex: 1; min-width: 3mm; border-bottom: .4mm dotted #999; }' +
        P + ' .dates-a5 { white-space: nowrap; }' +
        P + ' .code-a5 { height: 9mm; margin: 0 8mm 1mm; background: repeating-linear-gradient(90deg, #111 0 .5mm, transparent .5mm 1mm, #111 1mm 1.8mm, transparent 1.8mm 2.3mm, #111 2.3mm 2.6mm, transparent 2.6mm 3.4mm); }' +
        P + ' .merci-a5 { text-align: center; font-weight: 700; font-size: .9em; }';
      if (!c.paysage) {
        css += P + ' .tete-a5 { padding: ' + mm(6.5) + ' ' + mm(17) + ' 0; }' +
          P + ' .corps-a5 { padding: ' + mm(2.5) + ' ' + mm(17) + ' ' + mm(1.5) + '; }' +
          P + ' .corps-a5.une-zone > .colonne-a5 { row-gap: ' + c.gap(2.2) + '; }' +
          P + ' .pied-a5 { padding: 0 ' + mm(17) + ' ' + mm(6.5) + '; }';
      } else {
        css += P + ' { flex-direction: row; }' +
          P + ' .cote-a5 { position: relative; z-index: 1; flex: none; width: 62mm; margin: 8mm 0; padding: 0 4mm 0 ' + mm(9) + '; border-right: .5mm dashed #555; display: flex; flex-direction: column; gap: ' + c.gap(2.5) + '; }' +
          P + ' .principal-a5 { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + c.gap(2) + '; padding: ' + mm(9) + ' ' + mm(10) + ' ' + mm(8) + ' ' + mm(6) + '; }' +
          P + ' .principal-a5 > .colonne-a5 { flex: 1; display: flex; flex-direction: column; gap: ' + c.gap(3) + '; }' +
          P + ' .cote-a5 > .colonne-a5 { display: flex; flex-direction: column; gap: ' + c.gap(2) + '; }' +
          P + ' .pied-a5 { padding: 0; }';
      }
      return css;
    }
  },

  /* ---------- Carte de menu : centrée et encadrée ; couché, un menu ouvert avec son pli ---------- */
  menu: {
    zones: function (paysage) {
      return paysage ? { gauche: ['competences', 'atouts', 'pratique'], droite: ['experiences', 'formations'] } : { gauche: _PDF_A5_RUBRIQUES_TOUTES.slice(), droite: [] };
    },
    assembler: function (a) {
      var tete = '<div class="tete-a5">' + a.photo + '<div class="infos-a5">' + _pdfA5Nom(a.objetCV) + _pdfA5Objectif(a.objetCV, true) + _pdfA5IdeeRecherche(a) + _pdfA5BlocCoordonnees(a.objetCV, a.ctx) + '</div></div>';
      var decor = '<div class="bord-a5" aria-hidden="true"></div>';
      if (!a.paysage) { return decor + tete + _pdfA5IdeeCorps(a.zoneG, 1) + _pdfA5IdeePied(a.notes); }
      return decor + '<div class="pli-a5" aria-hidden="true"></div>' + _pdfA5IdeeDeuxCotes(tete + a.zoneG, a.zoneD + a.notes);
    },
    css: function (c) {
      var P = c.P, mm = c.mm, cv = c.cv;
      var css = P + ' { font-family: Georgia, "Times New Roman", serif; background: #fbf7ec; }' +
        P + ' .bord-a5 { position: absolute; z-index: 0; inset: 5mm; border: .4mm solid ' + cv + '; outline: .4mm solid ' + cv + '; outline-offset: 1mm; }' +
        P + ' .tete-a5 { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1.5mm; }' +
        P + ' .tete-a5 .photo-conteneur-a5 { width: ' + (c.paysage ? '18mm' : '20mm') + '; height: ' + (c.paysage ? '18mm' : '20mm') + '; }' +
        P + ' .tete-a5 .nom-a5 { font-size: 1.9em; font-weight: 700; text-transform: uppercase; line-height: 1.12; margin: 0; }' +
        P + ' .tete-a5 .objectif-a5 { color: ' + cv + '; font-size: 1.15em; font-weight: 400; font-style: italic; text-transform: none; letter-spacing: 0; margin-top: 1mm; }' +
        P + ' .coord-bloc-a5 { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: 0 3mm; margin-top: 1.5mm; font-size: .95em; }' +
        P + ' .coord-bloc-a5 .tel-a5 { font-size: 1.05em; }' +
        P + ' h2 { display: flex; align-items: center; justify-content: center; gap: 2.5mm; border-bottom: 0; padding-bottom: 0; font-size: .9em; letter-spacing: .09em; margin-bottom: 2mm; }' +
        P + ' h2::before, ' + P + ' h2::after { content: ""; flex: 1; min-width: 4mm; border-bottom: .3mm solid ' + cv + '; }' +
        P + ' .tete-item-a5 { display: flex; align-items: baseline; gap: 1.5mm; }' +
        P + ' .tete-item-a5 > strong { min-width: 0; }' +
        P + ' .tete-item-a5 > i { flex: 1; min-width: 3mm; border-bottom: .4mm dotted #b3a98e; }' +
        P + ' .dates-a5 { white-space: nowrap; }' +
        P + ' .item-a5-secondaire { font-style: italic; color: #3d3a33; }' +
        // Les listes sont centrées : la puce suit le texte.
        P + ' [data-rubrique="competences"] .rubrique-a5, ' + P + ' [data-rubrique="atouts"] .rubrique-a5, ' + P + ' [data-rubrique="pratique"] .rubrique-a5, ' + P + ' [data-rubrique="autres"] .rubrique-a5 { text-align: center; }' +
        P + ' .liste-a5 li { padding-left: 0; }' +
        P + ' .liste-a5 li::before { position: static; display: inline-block; vertical-align: middle; margin-right: 1.5mm; width: 1.2mm; height: 1.2mm; }';
      if (!c.paysage) {
        css += P + ' .tete-a5 { padding: ' + mm(10) + ' ' + mm(12) + ' 0; }' +
          P + ' .corps-a5 { padding: ' + mm(3) + ' ' + mm(12) + ' ' + mm(9) + '; }' +
          P + ' .pied-a5 { padding: 0 ' + mm(12) + ' ' + mm(10) + '; }';
      } else {
        css += P + ' { flex-direction: row; }' +
          P + ' .pli-a5 { position: absolute; z-index: 0; left: 105mm; top: 6mm; bottom: 6mm; border-left: .2mm solid #d8cfb8; box-shadow: 0 0 4mm 1.6mm rgba(120,100,60,.10); }' +
          P + ' .cote-a5, ' + P + ' .principal-a5 { position: relative; z-index: 1; flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: ' + c.gap(3) + '; padding: ' + mm(10) + ' ' + mm(11) + '; }' +
          P + ' .cote-a5 > .colonne-a5, ' + P + ' .principal-a5 > .colonne-a5 { display: flex; flex-direction: column; gap: ' + c.gap(3) + '; }';
      }
      return css;
    }
  },

  /* ---------- Billet de voyage : le billet en haut ; couché, une carte d'embarquement avec son talon ---------- */
  embarquement: {
    titres: { experiences: 'Mes escales' },
    zones: function (paysage) {
      // Couché : « En pratique » (langues, permis) va sur le talon, avec les coordonnées.
      return paysage ? { gauche: ['experiences', 'formations', 'competences', 'atouts'], droite: ['pratique'] } : { gauche: _PDF_A5_RUBRIQUES_TOUTES.slice(), droite: [] };
    },
    cibleAutres: 'gauche',
    assembler: function (a) {
      var identite = a.objetCV.identite || {};
      var em = _pdfA5TailleNomEm([identite.prenom, identite.nom].join(' ').replace(/\s+/g, ''), a.paysage ? 460 : 380, a.paysage ? 13.3 : 14, 0.66, 1.2, 1.9);
      var nom = _pdfA5Nom(a.objetCV).replace('<p class="nom-a5">', '<p class="nom-a5" style="font-size:' + em + 'em">');
      var bandeau = '<div class="bandeau-a5"><span>Curriculum vitae</span><span>Embarquement immédiat</span></div>';
      var destination = (a.objetCV.objectifProfessionnel ? '<p class="lbl-a5">Destination</p>' : '') + _pdfA5Objectif(a.objetCV, true) + _pdfA5IdeeRecherche(a);
      var code = '<div class="code-a5" aria-hidden="true"></div>';
      var coord = _pdfA5BlocCoordonnees(a.objetCV, a.ctx);
      if (!a.paysage) {
        return '<div class="tete-a5">' + bandeau + '<div class="qui-a5">' + a.photo + '<div class="infos-a5">' + nom + '</div></div><div class="dest-a5">' + destination + '</div>' +
          '<div class="talon-a5">' + coord + code + '</div></div>' + _pdfA5IdeeCorps(a.zoneG, 1) + _pdfA5IdeePied(a.notes);
      }
      return '<div class="principal-a5"><div class="tete-a5">' + bandeau + '<div class="qui-a5"><div class="infos-a5">' + nom + destination + '</div></div></div>' + a.zoneG + a.notes + '</div>' +
        '<div class="cote-a5">' + a.photo + '<p class="lbl-a5">Me contacter</p>' + coord + a.zoneD + code + '</div>';
    },
    css: function (c) {
      var P = c.P, mm = c.mm, cv = c.cv, teinte = _pdfA5Teinte(cv, 0.09);
      var exp = P + ' [data-rubrique="experiences"] ';
      var cases = P + ' [data-rubrique="formations"] .rubrique-a5, ' + P + ' [data-rubrique="competences"] .rubrique-a5, ' + P + ' [data-rubrique="atouts"] .rubrique-a5, ' + P + ' [data-rubrique="pratique"] .rubrique-a5, ' + P + ' [data-rubrique="autres"] .rubrique-a5';
      var css = P + ' .bandeau-a5 { display: flex; justify-content: space-between; gap: 2mm; background: ' + cv + '; color: #fff; padding: 1.6mm 4.5mm; font-size: .85em; font-weight: 700; text-transform: uppercase; }' +
        P + ' .qui-a5 { display: flex; align-items: center; gap: 3mm; padding: 2.5mm 4.5mm 0; }' +
        P + ' .qui-a5 .infos-a5 { flex: 1; min-width: 0; }' +
        P + ' .qui-a5 .photo-conteneur-a5 { width: 18mm; height: 18mm; }' +
        P + ' .tete-a5 .nom-a5 { font-weight: 800; line-height: 1.05; margin: 0; }' +
        P + ' .lbl-a5 { font-size: .75em; font-weight: 700; text-transform: uppercase; color: #5b6678; margin-top: 1.2mm; }' +
        P + ' .tete-a5 .objectif-a5 { color: ' + cv + '; font-size: 1.35em; text-transform: none; letter-spacing: 0; }' +
        P + ' h2 { border-bottom: 0; padding-bottom: 0; font-size: .92em; font-weight: 800; letter-spacing: 0; margin-bottom: 1.8mm; }' +
        P + ' .code-a5 { height: 9mm; background: repeating-linear-gradient(90deg, #111 0 .7mm, transparent .7mm 1.2mm, #111 1.2mm 1.5mm, transparent 1.5mm 2.4mm); }' +
        // Les cases d'une même rangée ont la même hauteur (sans hauteur en pourcentage : elle ajoutait une page à l'impression).
        P + ' .colonne-a5 > .groupe-rubrique { display: flex; flex-direction: column; }' +
        cases + ' { flex: 1; box-sizing: border-box; border: .5mm solid ' + cv + '; border-radius: 3mm; padding: 1.8mm 2.6mm; }' +
        P + ' .item-a5-secondaire { color: #4d586b; font-weight: 600; }' +
        P + ' .tete-item-a5 > i { display: none; }' +
        P + ' [data-rubrique="formations"] .tete-item-a5 { display: flex; justify-content: space-between; gap: 2mm; }' +
        P + ' [data-rubrique="formations"] .dates-a5 { white-space: nowrap; }' +
        // Les escales : les années à gauche, un fil en pointillés, une étape ronde.
        exp + '.item-a5 { position: relative; padding: 0 0 1.5mm 9.6em; margin: 0; min-height: 8mm; }' +
        exp + '.dates-a5 { position: absolute; left: 0; top: 0; width: 7.8em; text-align: right; white-space: normal; font-weight: 800; font-size: .9em; }' +
        exp + '.item-a5::before { content: ""; position: absolute; left: 8.1em; top: .5em; bottom: -.3em; border-left: .7mm dashed ' + cv + '; }' +
        exp + '.item-a5:last-of-type::before { bottom: 1em; }' +
        exp + '.item-a5::after { content: ""; position: absolute; left: 7.62em; top: .2em; width: 1.1em; height: 1.1em; box-sizing: border-box; border-radius: 50%; background: #fff; border: 1mm solid ' + cv + '; }';
      if (!c.paysage) {
        css += P + ' .tete-a5 { margin: ' + mm(5) + ' ' + mm(5) + ' 0; border: .6mm solid ' + cv + '; border-radius: 4.5mm; overflow: hidden; }' +
          P + ' .dest-a5 { padding: 0 4.5mm 2.5mm; }' +
          P + ' .talon-a5 { display: grid; grid-template-columns: 1fr 46mm; align-items: center; gap: 3mm; border-top: .8mm dashed ' + cv + '; background: ' + teinte + '; padding: 2mm 4.5mm; font-weight: 700; }' +
          P + ' .corps-a5 { padding: ' + mm(4) + ' ' + mm(5) + ' ' + mm(5) + '; }' +
          P + ' .corps-a5.une-zone > .colonne-a5 { column-gap: 2.5mm; row-gap: ' + c.gap(2.5) + '; align-content: start; }' +
          P + ' .pied-a5 { padding: 0 ' + mm(5) + ' ' + mm(5) + '; }';
      } else {
        css += P + ' { flex-direction: row; gap: 3mm; padding: ' + mm(5) + '; }' +
          P + ' .principal-a5 { position: relative; z-index: 1; flex: 1; min-width: 0; border: .6mm solid ' + cv + '; border-radius: 4.5mm; overflow: hidden; display: flex; flex-direction: column; gap: 2.5mm; padding-bottom: 3mm; }' +
          P + ' .tete-a5 { border-bottom: .5mm solid ' + cv + '; padding-bottom: 2mm; }' +
          P + ' .principal-a5 > .colonne-a5 { flex: 1; display: grid; grid-template-columns: 1.35fr 1fr 1fr; grid-auto-rows: min-content; gap: ' + c.gap(2) + ' 2.5mm; align-content: space-between; padding: 0 3.5mm; }' +
          P + ' .principal-a5 > .colonne-a5 > [data-rubrique="experiences"], ' + P + ' .principal-a5 > .colonne-a5 > [data-rubrique="autres"] { grid-column: 1 / -1; }' +
          P + ' .notes-a5 { margin: 0 3.5mm; }' +
          P + ' .cote-a5 { position: relative; z-index: 1; flex: none; width: 50mm; border: .6mm solid ' + cv + '; border-left: .9mm dashed ' + cv + '; border-radius: 4.5mm; background: ' + teinte + '; display: flex; flex-direction: column; gap: 2mm; padding: 4mm 3.5mm; }' +
          P + ' .cote-a5 .photo-conteneur-a5 { width: 18mm; height: 18mm; }' +
          P + ' .cote-a5 .lbl-a5 { margin: 0; }' +
          P + ' .cote-a5 .coord-bloc-a5 { font-weight: 700; font-size: .85em; }' +
          P + ' .cote-a5 .coord-bloc-a5 .tel-a5 { font-size: 1.1em; }' +
          P + ' .cote-a5 > .colonne-a5 { display: flex; flex-direction: column; gap: 2mm; }' +
          P + ' .cote-a5 [data-rubrique] .rubrique-a5 { height: auto; border: 0; padding: 0; }' +
          P + ' .cote-a5 .code-a5 { margin-top: auto; }';
      }
      return css;
    }
  },

  /* ---------- Années 70 : un soleil rayé, des vagues, des cartes numérotées et des ronds de couleur ---------- */
  retro: {
    competencesEnListe: true,
    zones: function () { return { gauche: ['experiences', 'competences', 'atouts', 'formations', 'pratique'], droite: [] }; },
    assembler: function (a) {
      var tete = '<div class="tete-a5"><div class="qui-a5">' + a.photo + '<div class="infos-a5">' + _pdfA5IdeeNom(a, a.paysage ? 300 : 250, a.paysage ? 13.3 : 14, 2.6) + '</div></div>' +
        _pdfA5Objectif(a.objetCV, true) + _pdfA5IdeeRecherche(a) + _pdfA5BlocCoordonnees(a.objetCV, a.ctx) + '</div>';
      return '<div class="soleil-a5" aria-hidden="true"></div><div class="vagues-a5" aria-hidden="true"></div>' + tete + _pdfA5IdeeCorps(a.zoneG, 1) + _pdfA5IdeePied(a.notes);
    },
    css: function (c) {
      var P = c.P, mm = c.mm, cv = c.cv, brun = '#3a2418', titre = '"Cooper Black", "Segoe UI Black", Georgia, serif';
      var orange = 'color-mix(in srgb, ' + cv + ' 45%, #e07a2f)', rouge = 'color-mix(in srgb, ' + cv + ' 30%, #c2452d)', vert = 'color-mix(in srgb, ' + cv + ' 55%, #2f8f6b)';
      var rond = function (r, f) { return '<circle cx="400" cy="0" r="' + r + '" fill="' + f + '"/>'; };
      var soleil = _pdfA5IdeeImage('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' + rond(400, cv) + rond(340, '#a5451f') + rond(280, '#e8a92b') + rond(220, '#c2452d') + rond(160, '#fbf1df') + rond(130, '#e07a2f') + '</svg>');
      var vague = function (y, f) { return '<path d="M0 ' + y + 'C100 ' + (y - 9) + ' 200 ' + (y + 9) + ' 300 ' + y + 'C400 ' + (y - 9) + ' 500 ' + (y + 9) + ' 600 ' + y + 'L600 40 L0 40Z" fill="' + f + '"/>'; };
      var vagues = _pdfA5IdeeImage('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 40" preserveAspectRatio="none">' + vague(12, '#a5451f') + vague(19, '#e8a92b') + vague(26, '#e07a2f') + vague(33, cv) + '</svg>');
      var liste = function (suite) { return P + ' [data-rubrique="competences"] ' + suite + ', ' + P + ' [data-rubrique="atouts"] ' + suite; };
      var exp = P + ' [data-rubrique="experiences"] ';
      var css = P + ' { background: #fbf1df; color: ' + brun + '; }' +
        P + ' .soleil-a5 { position: absolute; z-index: 0; top: 0; right: 0; width: ' + (c.paysage ? '52mm' : '50mm') + '; height: ' + (c.paysage ? '52mm' : '50mm') + '; background: ' + soleil + ' no-repeat; background-size: 100% 100%; }' +
        P + ' .vagues-a5 { position: absolute; z-index: 0; left: 0; right: 0; bottom: 0; height: 9mm; background: ' + vagues + ' no-repeat; background-size: 100% 100%; }' +
        P + ' .tete-a5 { padding: ' + mm(_pdfA5Selon(c, 6, 7)) + ' ' + mm(9) + ' 0; max-width: ' + (c.paysage ? '155mm' : '104mm') + '; }' +
        P + ' .qui-a5 { display: flex; align-items: center; gap: 3mm; }' +
        P + ' .qui-a5 .infos-a5 { flex: 1; min-width: 0; }' +
        P + ' .tete-a5 .photo-conteneur-a5 { width: 18mm; height: 18mm; }' +
        P + ' .tete-a5 .nom-a5 { font-family: ' + titre + '; font-weight: 900; line-height: 1.02; text-shadow: .7mm .7mm 0 #e8a92b; margin: 0; color: ' + brun + '; }' +
        P + ' .tete-a5 .objectif-a5 { display: inline-block; margin-top: 2mm; background: ' + brun + '; color: #fbf1df; border-radius: 8mm; padding: .5mm 3.5mm; font-size: 1.05em; text-transform: none; letter-spacing: 0; }' +
        P + ' .coord-bloc-a5 { display: flex; flex-wrap: wrap; gap: 1.2mm; margin-top: 2mm; }' +
        P + ' .coord-bloc-a5 .tel-a5 { font-size: .95em; }' +
        P + ' .coord-bloc-a5 .coord-a5 { border: .5mm solid ' + brun + '; border-radius: 8mm; padding: .2mm 2.4mm; font-size: .85em; font-weight: 700; background: #fff8ea; }' +
        P + ' .corps-a5 { padding: ' + mm(_pdfA5Selon(c, 3, 5)) + ' ' + mm(9) + ' ' + mm(10) + '; }' +
        P + ' .corps-a5.une-zone > .colonne-a5 { align-content: start; column-gap: 4mm; row-gap: ' + c.gap(_pdfA5Selon(c, 2.5, 4)) + '; }' +
        P + ' .pied-a5 { padding-bottom: 10mm; }' +
        // « Ma formation » et « En pratique » peuvent se mettre côte à côte.
        P + ' .corps-a5.une-zone > .colonne-a5 > [data-rubrique="formations"], ' + P + ' .corps-a5.une-zone > .colonne-a5 > [data-rubrique="pratique"] { grid-column: auto; }' +
        P + ' h2 { font-family: ' + titre + '; font-weight: 900; color: #a5451f; border-bottom: 0; padding-bottom: 0; letter-spacing: 0; font-size: 1em; }' +
        exp + '.rubrique-a5 { counter-reset: carte; }' +
        exp + '.item-a5 { counter-increment: carte; position: relative; background: #fff8ea; border: .8mm solid ' + brun + '; border-radius: 5mm; padding: 1.8mm 3.5mm 2mm 13mm; box-shadow: 1.3mm 1.3mm 0 ' + cv + '; margin-bottom: 3mm; }' +
        exp + '.item-a5:nth-of-type(even) { box-shadow: 1.3mm 1.3mm 0 ' + orange + '; }' +
        exp + '.item-a5::before { content: "0" counter(carte); position: absolute; left: 2.8mm; top: 2mm; font-family: ' + titre + '; font-weight: 900; font-size: 1.7em; color: ' + cv + '; }' +
        P + ' .tete-item-a5 { display: flex; flex-direction: column-reverse; align-items: flex-start; }' +
        P + ' .tete-item-a5 > i { display: none; }' +
        P + ' .dates-a5 { font-weight: 800; color: #a5451f; }' +
        P + ' .item-a5-secondaire { color: #6d4f3f; font-weight: 600; }' +
        // Les compétences et les atouts : des ronds de couleur.
        liste('.liste-a5:not(.actions-a5)') + ' { display: flex; flex-wrap: wrap; gap: 0 .5mm; }' +
        liste('.liste-a5:not(.actions-a5) li') + ' { display: flex; align-items: center; justify-content: center; text-align: center; box-sizing: border-box; width: auto; min-width: ' + (c.paysage ? '17mm' : '19.5mm') + '; max-width: ' + (c.paysage ? '21mm' : '26mm') + '; height: ' + (c.paysage ? '17mm' : '19.5mm') + '; border-radius: 50%; padding: .8mm 1.6mm; background: ' + cv + '; color: #fff; font-weight: 800; font-size: .7em; line-height: 1.12; margin-bottom: -.5mm; overflow-wrap: normal; word-break: keep-all; }' +
        liste('.liste-a5:not(.actions-a5) li:nth-child(2)') + ' { background: ' + orange + '; }' +
        liste('.liste-a5:not(.actions-a5) li:nth-child(3)') + ' { background: #e8a92b; color: ' + brun + '; }' +
        liste('.liste-a5:not(.actions-a5) li:nth-child(4)') + ' { background: ' + rouge + '; }' +
        liste('.liste-a5:not(.actions-a5) li:nth-child(5)') + ' { background: ' + vert + '; }' +
        liste('.liste-a5:not(.actions-a5) li::before') + ' { display: none; }' +
        // Les formations : un disque devant chacune.
        P + ' [data-rubrique="formations"] .item-a5 { position: relative; padding-left: 10mm; min-height: 8mm; }' +
        P + ' [data-rubrique="formations"] .item-a5::before { content: ""; position: absolute; left: 0; top: .3mm; width: 7.5mm; height: 7.5mm; border-radius: 50%; background: radial-gradient(circle, #fbf1df 0 .5mm, #c2702f .6mm 1.7mm, #241a15 1.8mm 2.3mm, #5a4a42 2.4mm 2.7mm, #241a15 2.8mm); }';
      if (c.paysage) {
        css += P + ' .corps-a5.une-zone > .colonne-a5 { grid-template-columns: 1.1fr 1.1fr 1.35fr .9fr; }' +
          exp + '.rubrique-a5 { display: grid; grid-template-columns: 1fr 1fr; column-gap: 5mm; }' +
          exp + 'h2 { grid-column: 1 / -1; }';
      }
      return css;
    }
  },

  /* ---------- Nuit étoilée : un ciel profond, une planète, des étoiles pour les expériences ---------- */
  etoiles: {
    competencesEnListe: true,
    zones: function () { return { gauche: ['experiences', 'formations'], droite: ['competences', 'atouts', 'pratique'] }; },
    assembler: function (a) {
      var tete = '<div class="tete-a5"><div class="qui-a5">' + a.photo + '<div class="infos-a5">' + _pdfA5IdeeNom(a, a.paysage ? 330 : 270, a.paysage ? 13.3 : 14, 2.5) +
        _pdfA5Objectif(a.objetCV, true) + _pdfA5IdeeRecherche(a) + '</div></div>' + _pdfA5BlocCoordonnees(a.objetCV, a.ctx) + '</div>';
      return '<div class="ciel-a5" aria-hidden="true"></div>' + tete + _pdfA5IdeeCorps(a.zoneG + a.zoneD, 2) + _pdfA5IdeePied(a.notes);
    },
    css: function (c) {
      var P = c.P, mm = c.mm, cv = c.cv, or = '#ffd66b';
      var W = c.paysage ? 794 : 559, H = c.paysage ? 559 : 794, px = c.paysage ? 704 : 470, py = 80;
      var g = 41, hasard = function () { g = (g * 16807) % 2147483647; return g / 2147483647; }, ciel = '';
      for (var i = 0; i < 190; i++) { ciel += '<circle cx="' + (hasard() * W).toFixed(1) + '" cy="' + (hasard() * H).toFixed(1) + '" r="' + (hasard() * 1.1 + .35).toFixed(1) + '" fill="#fff" opacity="' + (hasard() * .45 + .2).toFixed(2) + '"/>'; }
      var anneau = _pdfA5Teinte(cv, 0.4);
      var disque = function (dx, r, f) { return '<circle cx="' + (px - dx) + '" cy="' + (py - dx) + '" r="' + r + '" fill="' + f + '"/>'; };
      ciel += '<ellipse cx="' + px + '" cy="' + py + '" rx="94" ry="22" transform="rotate(-18 ' + px + ' ' + py + ')" fill="none" stroke="' + anneau + '" stroke-width="6" opacity=".5"/>' +
        disque(0, 52, '#7a2d5e') + disque(6, 43, '#b4534f') + disque(13, 31, '#e8894a') + disque(19, 16, '#ffd9a0') +
        '<path d="M' + (px - 91) + ' ' + (py + 29) + 'C' + (px - 43) + ' ' + (py + 33) + ' ' + (px + 58) + ' ' + (py + 1) + ' ' + (px + 91) + ' ' + (py - 29) + '" fill="none" stroke="' + anneau + '" stroke-width="6" stroke-linecap="round" opacity=".9"/>';
      var fond = _pdfA5IdeeImage('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">' + ciel + '</svg>');
      var etoile = 'polygon(50% 0,60% 35%,85% 15%,65% 40%,100% 50%,65% 60%,85% 85%,60% 65%,50% 100%,40% 65%,15% 85%,35% 60%,0 50%,35% 40%,15% 15%,40% 35%)';
      var exp = P + ' [data-rubrique="experiences"] ';
      var astres = function (suite) { return P + ' [data-rubrique="competences"] ' + suite + ', ' + P + ' [data-rubrique="atouts"] ' + suite; };
      var css =
        // La couleur unie sous le dégradé : c'est elle qui est lue pour garder le texte clair sur la nuit.
        P + ' { background-color: #0d1230; background-image: linear-gradient(135deg, #080c22, color-mix(in srgb, ' + cv + ' 48%, #0b1030)); color: #eef1ff; }' +
        P + ' .ciel-a5 { position: absolute; z-index: 0; left: 0; top: 0; width: 100%; height: ' + (c.paysage ? '148mm' : '210mm') + '; background: ' + fond + ' no-repeat; background-size: 100% 100%; }' +
        P + ' .tete-a5 { padding: ' + mm(_pdfA5Selon(c, 6, 8)) + ' ' + mm(9) + ' 0; max-width: ' + (c.paysage ? '155mm' : '105mm') + '; }' +
        P + ' .qui-a5 { display: flex; align-items: center; gap: 3mm; }' +
        P + ' .qui-a5 .infos-a5 { flex: 1; min-width: 0; }' +
        P + ' .tete-a5 .photo-conteneur-a5 { width: 18mm; height: 18mm; }' +
        P + ' .tete-a5 .nom-a5 { font-weight: 800; line-height: 1; margin: 0; color: #fff; text-shadow: 0 0 4mm color-mix(in srgb, ' + cv + ' 40%, #8fb4ff); }' +
        P + ' .tete-a5 .objectif-a5 { color: ' + or + '; font-size: 1.15em; text-transform: none; letter-spacing: 0; margin-top: 1.5mm; }' +
        P + ' .recherche-a5 { color: #eef1ff; }' +
        P + ' .coord-bloc-a5 { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 3mm; margin-top: 2.5mm; color: #c8d2ff; font-weight: 600; font-size: .9em; }' +
        P + ' .coord-bloc-a5 .tel-a5 { font-size: 1.1em; }' +
        P + ' .corps-a5 { padding-top: ' + mm(_pdfA5Selon(c, 4, 7)) + '; }' +
        P + ' .corps-a5.deux-zones > .zg { flex: 1.6; }' +
        P + ' h2 { color: ' + or + '; border-bottom: 0; padding-bottom: 0; letter-spacing: 0; margin-bottom: 2mm; }' +
        exp + '.item-a5 { position: relative; padding-left: 9mm; margin-bottom: ' + c.gap(_pdfA5Selon(c, 3, 4.5)) + '; }' +
        exp + '.item-a5::before { content: ""; position: absolute; left: 0; top: 0; width: 6mm; height: 6mm; background: ' + or + '; clip-path: ' + etoile + '; }' +
        exp + '.item-a5::after { content: ""; position: absolute; left: 2.8mm; top: 7mm; bottom: .5mm; border-left: .5mm dotted ' + or + '; }' +
        P + ' .tete-item-a5 { display: flex; flex-direction: column-reverse; align-items: flex-start; }' +
        P + ' .tete-item-a5 > i { display: none; }' +
        P + ' .dates-a5 { font-weight: 800; color: ' + or + '; }' +
        P + ' .item-a5-secondaire { color: #b9c3ee; font-weight: 600; }' +
        P + ' [data-rubrique="formations"] .item-a5 { position: relative; padding-left: 7.5mm; }' +
        P + ' [data-rubrique="formations"] .item-a5::before { content: ""; position: absolute; left: 0; top: .5mm; width: 4.6mm; height: 4.6mm; border-radius: 50%; background: #e9e4d0; box-shadow: inset -1.2mm -1mm 0 #c9c2a8; }' +
        P + ' .liste-a5 li { padding-left: 4.5mm; }' +
        P + ' .liste-a5 li::before { background: ' + or + '; }' +
        astres('.liste-a5 li') + ' { font-weight: 700; margin-bottom: 1.2mm; }' +
        astres('.liste-a5 li::before') + ' { content: "✦"; width: auto; height: auto; top: 0; background: none; color: ' + or + '; }' +
        P + ' [data-rubrique="pratique"] .rubrique-a5 { border: .4mm solid rgba(255,255,255,.4); border-radius: 3mm; padding: 2mm 3mm; background: rgba(8,12,34,.6); }' +
        P + ' .notes-a5 { color: #c8d2ff; }' +
        P + '.lecture-guidee-a5 .nom-a5 { color: #fff; }';
      return css;
    }
  }
};

// Une valeur différente couché et debout.
function _pdfA5Selon(c, couche, debout) { return c.paysage ? couche : debout; }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _PDF_A5_PROPRES: _PDF_A5_PROPRES };
}
