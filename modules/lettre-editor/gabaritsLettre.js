// ============================================================
// gabaritsLettre.js
// ------------------------------------------------------------
// Gabarits Word de la lettre (lot D du chantier lettre, maquette docs/MAQUETTE_LETTRE_GABARITS_2026-10-24.html) : g1 « En-tete et filet »,
// g2 « Colonne coloree », g3 « Bandeau colore », g4 « Titre et informations ». Le gabarit g0 (« Sobre ») reste dans exportDocxNatifLettre.js.
// Consigne 1045 (24/12/2026) : g5 « Le grand nom », g6 « La une », g7 « L'objet en titre » (maquette docs/MAQUETTE_LETTRES_ET_FICHES_ENTRETIEN_2026-12-23.html).
// Consigne 1052 (24/12/2026) : g8 « Les initiales », g9 « Centree », g10 « Le fil de couleur », g11 « Le poste en bandeau » (maquette docs/MAQUETTE_LETTRES_NOUVELLES_2026-12-24.html).
// Decisions de Denis (24/10/2026) : destinataire a droite ; petites icones = petits carres de couleur avec une lettre (A, T, @) ; en g1, avec ou
// sans icones, coordonnees en colonne ou en ligne sous le filet. Le Word s'aligne sur le PDF ; la colonne coloree (g2) ne couvre que la premiere
// page d'une lettre de plusieurs pages : message « PDF conseille » (voir GABARITS_LETTRE_CO.wordFidele).
// Appele par _dnlConstruireSobre() quand objetLettre.gabarit n'est pas g0 ; ne decide jamais de la taille ni de l'espacement (opts, comme le Sobre).
// ============================================================

function _dnlAssombrir(hex, ratio) {
  var h = String(hex || '1A1A1A');
  function c(i) { var v = Math.round(parseInt(h.substr(i, 2), 16) * (1 - ratio)); var s = v.toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }
  return c(0) + c(2) + c(4);
}

function _dnlConstruireGabarit(docx, objetLettre, opts) {
  opts = opts || {};
  var Paragraph = docx.Paragraph, TextRun = docx.TextRun, AlignmentType = docx.AlignmentType, Table = docx.Table, TableRow = docx.TableRow, TableCell = docx.TableCell;
  var BorderStyle = docx.BorderStyle, WidthType = docx.WidthType, ShadingType = docx.ShadingType;
  var gabarit = objetLettre.gabarit;
  var identite = objetLettre.identite || {};
  var POLICE = (typeof policeLettreCo === 'function') ? policeLettreCo(objetLettre.police) : 'Georgia';
  var ACCENT = opts.primaire || '1A1A1A';
  var TEXTE = '1A1A1A', BLANC = 'FFFFFF', GRIS = '555555', GRIS_PLACEHOLDER = 'A0A0A0';
  var TAILLE_ENTETE = opts.tailleEnTete || 20;
  var TAILLE_CORPS = opts.tailleCorps || 21;
  var ESP = ESPACES_LETTRE[opts.espacement] || ESPACES_LETTRE['normal'];
  var AUCUNE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  var SANS_BORDURES = { top: AUCUNE, bottom: AUCUNE, left: AUCUNE, right: AUCUNE, insideHorizontal: AUCUNE, insideVertical: AUCUNE };
  var optionsGabarit = objetLettre.optionsGabarit || {};

  function run(texte, o) {
    o = o || {};
    return new TextRun({ text: texte, bold: !!o.gras, italics: !!o.italique, size: o.taille || TAILLE_ENTETE, color: o.couleur || TEXTE, font: o.police || POLICE, characterSpacing: o.ecart, shading: o.fond ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fond } : undefined });
  }
  function para(runs, o) {
    o = o || {};
    return new Paragraph({ alignment: o.alignement, spacing: { before: o.avant || 0, after: o.apres !== undefined ? o.apres : 20 }, shading: o.fondParagraphe ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fondParagraphe } : undefined, border: o.bordures, indent: o.retrait, children: runs });
  }
  function cellule(contenu, largeur, o) {
    o = o || {};
    var b = o.bordures || {};
    return new TableCell({
      width: { size: largeur, type: WidthType.DXA }, margins: o.marges || { top: 0, bottom: 0, left: 0, right: 0 }, verticalAlign: o.vertical,
      shading: o.fond ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fond } : undefined,
      borders: { top: b.top || AUCUNE, bottom: b.bottom || AUCUNE, left: b.left || AUCUNE, right: b.right || AUCUNE },
      children: contenu
    });
  }

  // ---- Donnees d'en-tete ----
  var prenom = identite.prenom || '', nom = identite.nom || '';
  var nomComplet = (prenom || nom) ? (prenom + ' ' + nom).trim() : '[Votre nom]';
  var nomAbsent = !(prenom || nom);
  var poste = objetLettre.poste || '';
  var rue = ligneRueLettreCo(identite, objetLettre.inclureRue);
  var villeLigne = ligneCodePostalVilleLettreCo(identite);
  var adresse = [rue, villeLigne].filter(Boolean).join(', ');
  var contacts = [];
  if (adresse) { contacts.push({ lib: 'Adresse', val: adresse, ico: 'A' }); }
  contacts.push({ lib: 'Téléphone', val: identite.telephone || '[Votre téléphone]', ico: 'T', manque: !identite.telephone });
  contacts.push({ lib: 'E-mail', val: identite.email || '[Votre e-mail]', ico: '@', manque: !identite.email });
  var destinataire = objetLettre.destinataire || {};
  var lignesDest = (opts.masquerAdresseDestinataire ? destinataire.lignesSansAdresse : destinataire.lignes) || [];
  var nomEntreprise = destinataire.entreprise || '';
  function lignesDestinataire(alignement, couleurEntreprise) {
    return lignesDest.map(function (l, i) {
      var entreprise = !!nomEntreprise && i === 0;
      return para([run(l, { gras: entreprise, couleur: entreprise ? (couleurEntreprise || TEXTE) : TEXTE })], { alignement: alignement });
    });
  }
  function paraDate(alignement) {
    return para([run(objetLettre.date || '')], { alignement: alignement, avant: ESP.date, apres: ESP.date });
  }
  function paraObjetEtCorps() {
    var interligne = ESP.interligne ? { line: ESP.interligne } : {};
    var enfants = [];
    if (objetLettre.objet) {
      enfants.push(new Paragraph({ spacing: Object.assign({ after: ESP.objet }, interligne), children: [ run('Objet : ', { gras: true, taille: TAILLE_CORPS, couleur: ACCENT }), run(objetLettre.objet, { taille: TAILLE_CORPS }) ] }));
    }
    return enfants.concat(_dnlParagraphesCorps(docx, objetLettre, { POLICE: POLICE, TEXTE: TEXTE, TAILLE_CORPS: TAILLE_CORPS, ESP: ESP }));
  }
  // Petit carre de couleur avec une lettre (decision de Denis : pas de vraie icone, qui s'imprimerait mal en Word).
  function icone(lettre, fond) { return run(' ' + lettre + ' ', { gras: true, taille: 14, couleur: BLANC, fond: fond || ACCENT, police: 'Arial' }); }
  function pageMarges(haut, bas, gauche, droite) { return { top: haut, bottom: bas, left: gauche, right: droite }; }
  var corps = [];
  var marges = pageMarges(900, 900, 1100, 1100);

  if (gabarit === 'g1') {
    // En-tete : identite a gauche, filet vertical, destinataire a droite, filet horizontal dessous ; coordonnees en colonne ou en ligne.
    var gauche1 = [ para([run(nomComplet, { gras: true, taille: 40, couleur: nomAbsent ? GRIS_PLACEHOLDER : ACCENT })], { apres: 40 }) ];
    if (poste) { gauche1.push(para([run(poste, { taille: 28, couleur: GRIS })], { apres: 0 })); }
    corps.push(new Table({
      width: { size: 9706, type: WidthType.DXA }, columnWidths: [4700, 5006],
      borders: Object.assign({}, SANS_BORDURES, { bottom: { style: BorderStyle.SINGLE, size: 12, color: ACCENT } }),
      rows: [ new TableRow({ children: [
        cellule(gauche1, 4700, { marges: { top: 0, bottom: 160, left: 0, right: 300 }, bordures: { right: { style: BorderStyle.SINGLE, size: 12, color: ACCENT } } }),
        cellule(lignesDestinataire(AlignmentType.RIGHT, ACCENT), 5006, { marges: { top: 0, bottom: 160, left: 300, right: 0 } })
      ] }) ]
    }));
    var avecIcones = optionsGabarit.icones !== false;
    if (optionsGabarit.coordLigne) {
      var runsLigne = [];
      contacts.forEach(function (c, i) {
        if (i) { runsLigne.push(run('     ')); }
        if (avecIcones) { runsLigne.push(icone(c.ico)); runsLigne.push(run('  ')); }
        runsLigne.push(run(c.val, { italique: !!c.manque, couleur: c.manque ? GRIS_PLACEHOLDER : TEXTE }));
      });
      corps.push(para(runsLigne, { avant: 160, apres: 0 }));
    } else {
      contacts.forEach(function (c, i) {
        var runs = [];
        if (avecIcones) { runs.push(icone(c.ico)); runs.push(run('   ')); }
        runs.push(run(c.val, { italique: !!c.manque, couleur: c.manque ? GRIS_PLACEHOLDER : TEXTE }));
        corps.push(para(runs, { avant: i === 0 ? 160 : 0, apres: 40 }));
      });
    }
    corps.push(paraDate(AlignmentType.RIGHT));
    paraObjetEtCorps().forEach(function (p) { corps.push(p); });
  } else if (gabarit === 'g2') {
    // Colonne coloree pleine hauteur a gauche, lettre a droite. Marges de page a zero (la colonne va jusqu'au bord) ; ligne de tableau au moins aussi haute que la page.
    marges = pageMarges(0, 0, 0, 0);
    var fondBarre = _dnlAssombrir(ACCENT, 0.3);
    var colonne = [
      para([run(nomComplet, { gras: true, taille: 44, couleur: BLANC })], { apres: 80 })
    ];
    if (poste) { colonne.push(para([run(poste, { taille: 24, couleur: BLANC })], { apres: 360 })); } else { colonne.push(para([run('')], { apres: 240 })); }
    colonne.push(para([run('Informations de contact', { gras: true, taille: 22, couleur: BLANC })], { fondParagraphe: fondBarre, apres: 160 }));
    contacts.forEach(function (c) {
      colonne.push(para([run(c.lib.toUpperCase(), { gras: true, taille: 16, couleur: BLANC })], { apres: 0 }));
      colonne.push(para([run(c.val, { taille: 20, couleur: BLANC, italique: !!c.manque })], { apres: 160 }));
    });
    var droite2 = lignesDestinataire(AlignmentType.LEFT, ACCENT).concat([ paraDate(AlignmentType.LEFT) ], paraObjetEtCorps());
    corps.push(new Table({
      width: { size: 11906, type: WidthType.DXA }, columnWidths: [3300, 8606],
      borders: SANS_BORDURES,
      rows: [ new TableRow({ height: { value: 16500, rule: docx.HeightRule.ATLEAST }, children: [
        cellule(colonne, 3300, { fond: ACCENT, marges: { top: 700, bottom: 300, left: 360, right: 300 } }),
        cellule(droite2, 8606, { marges: { top: 900, bottom: 600, left: 700, right: 900 } })
      ] }) ]
    }));
    corps.push(new Paragraph({ spacing: { before: 0, after: 0, line: 20 }, children: [ new TextRun({ text: '', size: 2 }) ] }));
  } else if (gabarit === 'g3') {
    // Bandeau colore pleine largeur en haut (nom et coordonnees en blanc), lettre dessous ; destinataire a droite.
    marges = pageMarges(0, 900, 0, 0);
    var bandeau = [ para([run(nomComplet, { gras: true, taille: 56, couleur: BLANC })], { apres: 160 }) ];
    contacts.forEach(function (c) {
      bandeau.push(para([run(c.lib + '   ', { gras: true, taille: 20, couleur: BLANC }), run(c.val, { taille: 20, couleur: BLANC, italique: !!c.manque })], { apres: 40 }));
    });
    corps.push(new Table({
      width: { size: 11906, type: WidthType.DXA }, columnWidths: [11906], borders: SANS_BORDURES,
      rows: [ new TableRow({ children: [ cellule(bandeau, 11906, { fond: ACCENT, marges: { top: 700, bottom: 500, left: 1100, right: 1100 } }) ] }) ]
    }));
    var sousBandeau = lignesDestinataire(AlignmentType.RIGHT, ACCENT).concat([ paraDate(AlignmentType.RIGHT) ], paraObjetEtCorps());
    corps.push(new Table({
      width: { size: 11906, type: WidthType.DXA }, columnWidths: [11906], borders: SANS_BORDURES,
      rows: [ new TableRow({ children: [ cellule(sousBandeau, 11906, { marges: { top: 500, bottom: 0, left: 1100, right: 1100 } }) ] }) ]
    }));
  } else if (/^g(5|6|7|8|9|10|11)$/.test(gabarit)) {
    // Largeur utile : page A4 ou A5 moins les marges de 1100.
    var LARGEUR = opts.formatPage === 'A5' ? 6191 : 9706;
    var AFFICHE = 'Segoe UI';
    var trait = function (taille, couleur) { return { style: BorderStyle.SINGLE, size: taille, color: couleur }; };
    var valeurs = contacts.map(function (c) { return run(c.val, { police: AFFICHE, taille: 18, italique: !!c.manque, couleur: c.manque ? GRIS_PLACEHOLDER : TEXTE }); });
    var rangee = function (cellules, largeurs, bordures) {
      return new Table({ width: { size: LARGEUR, type: WidthType.DXA }, columnWidths: largeurs, borders: Object.assign({}, SANS_BORDURES, bordures || {}), rows: [ new TableRow({ children: cellules }) ] });
    };
    var objetEtCorps = paraObjetEtCorps();
    // Coordonnées longues : sur deux lignes, pour ne jamais couper un e-mail au milieu.
    var coordLongues = contacts.reduce(function (n, c) { return n + c.val.length; }, 0) > 80;
    var groupesCoord = !coordLongues ? [valeurs] : [valeurs.slice(0, 1), valeurs.slice(1)];
    var reunir = function (groupe) {
      var runs = [];
      groupe.forEach(function (v, i) { if (i) { runs.push(run('  ·  ', { police: AFFICHE, taille: 18 })); } runs.push(v); });
      return runs;
    };
    if (gabarit === 'g5') {
      // Prénom en noir, nom de famille en couleur, en très grand ; un nom long est écrit plus petit.
      var long = Math.max(prenom.length, nom.length, 10);
      var tailleNom = Math.max(56, Math.round((opts.formatPage === 'A5' ? 72 : 108) * 11 / Math.max(11, long)));
      var lignesNom = nomAbsent ? [[nomComplet, GRIS_PLACEHOLDER]] : [[prenom, TEXTE], [nom, ACCENT]].filter(function (l) { return l[0]; });
      lignesNom.forEach(function (l) { corps.push(new Paragraph({ spacing: { before: 0, after: 0 }, children: [ run(l[0].toUpperCase(), { gras: true, taille: tailleNom, police: AFFICHE, couleur: l[1] }) ] })); });
      corps.push(para([run('')], { apres: 80 }));
      if (coordLongues) {
        corps.push(rangee([cellule(groupesCoord.map(function (g) { return para(reunir(g)); }), LARGEUR, { marges: { top: 120, bottom: 0, left: 0, right: 0 }, bordures: { top: trait(12, TEXTE) } })], [LARGEUR]));
      } else {
        var parts = contacts.length;
        var largeurs = contacts.map(function () { return Math.floor(LARGEUR / parts); });
        corps.push(rangee(valeurs.map(function (v, i) {
          return cellule([para([v], { alignement: i === 0 ? AlignmentType.LEFT : i === parts - 1 ? AlignmentType.RIGHT : AlignmentType.CENTER })], largeurs[i], { marges: { top: 120, bottom: 0, left: 0, right: 0 }, bordures: { top: trait(12, TEXTE) } });
        }), largeurs));
      }
      corps.push(para([run('')], { apres: 200 }));
      lignesDestinataire(AlignmentType.RIGHT).forEach(function (l) { corps.push(l); });
      corps.push(paraDate(AlignmentType.RIGHT));
      objetEtCorps.forEach(function (l) { corps.push(l); });
    } else if (gabarit === 'g6') {
      // En-tête de journal : nom en titre, double trait, l'objet en grand titre, grande première lettre.
      // Un nom long est écrit plus petit, pour tenir sur une ligne.
      var tailleTitreNom = Math.min(72, Math.max(40, Math.round(72 * 22 / Math.max(1, nomComplet.length))));
      corps.push(para([run(nomComplet, { gras: true, taille: opts.formatPage === 'A5' ? Math.round(tailleTitreNom * 0.7) : tailleTitreNom, couleur: nomAbsent ? GRIS_PLACEHOLDER : TEXTE })], { alignement: AlignmentType.CENTER, apres: 80 }));
      var tiers = Math.floor(LARGEUR / 3);
      var mention = function (texte, alignement) {
        return cellule([para([run(String(texte || '').toUpperCase(), { gras: true, taille: 16, police: AFFICHE })], { alignement: alignement, apres: 0 })], tiers, { marges: { top: 90, bottom: 90, left: 0, right: 0 }, bordures: { top: trait(32, TEXTE), bottom: trait(8, TEXTE) } });
      };
      corps.push(rangee([mention('Candidature', AlignmentType.LEFT), mention(poste, AlignmentType.CENTER), mention(objetLettre.date, AlignmentType.RIGHT)], [tiers, tiers, tiers]));
      groupesCoord.forEach(function (g, i) {
        var dernier = i === groupesCoord.length - 1;
        corps.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: i ? 0 : 120, after: dernier ? 360 : 20 }, border: dernier ? { bottom: Object.assign({ space: 6 }, trait(12, ACCENT)) } : undefined, children: reunir(g) }));
      });
      lignesDestinataire(AlignmentType.RIGHT).forEach(function (l) { corps.push(l); });
      corps.push(para([run('')], { apres: ESP.date }));
      if (objetLettre.objet) {
        // Une case avec un bord gauche : le trait tient au même endroit dans Word et dans le PDF.
        corps.push(rangee([cellule([para([run(objetLettre.objet, { gras: true, taille: opts.formatPage === 'A5' ? 26 : 30 })], { apres: 0 })], LARGEUR, { marges: { top: 40, bottom: 40, left: 220, right: 0 }, bordures: { left: trait(36, ACCENT) } })], [LARGEUR]));
        corps.push(para([run('')], { apres: Math.round(ESP.objet * 0.5) }));
      }
      _dnlParagraphesCorps(docx, objetLettre, { POLICE: POLICE, TEXTE: TEXTE, TAILLE_CORPS: TAILLE_CORPS, ESP: ESP, initiale: ACCENT }).forEach(function (l) { corps.push(l); });
    } else if (/^g(8|9|10|11)$/.test(gabarit)) {
      // Les coordonnées en gris sur une ligne (deux si elles sont longues, pour ne jamais couper un e-mail).
      var coordGrise = function (c, police) { return run(c.val, { police: police, taille: 18, italique: !!c.manque, couleur: c.manque ? GRIS_PLACEHOLDER : GRIS }); };
      var lignesCoord = function (police) {
        return (coordLongues ? [contacts.slice(0, 1), contacts.slice(1)] : [contacts]).map(function (groupe) {
          var runs = [];
          groupe.forEach(function (c, i) { if (i) { runs.push(run('  ·  ', { police: police, taille: 18, couleur: GRIS })); } runs.push(coordGrise(c, police)); });
          return runs;
        });
      };
      var couleurNom = nomAbsent ? GRIS_PLACEHOLDER : TEXTE;
      var suite = lignesDestinataire(AlignmentType.RIGHT).concat([ paraDate(AlignmentType.RIGHT) ]);
      var petite = opts.formatPage === 'A5';
      if (gabarit === 'g8') {
        // Les initiales dans un carré de couleur, à côté du nom.
        var initiales = (prenom.charAt(0) + nom.charAt(0)).toUpperCase();
        var centre = docx.VerticalAlign.CENTER;
        corps.push(rangee([
          cellule([para([run(initiales, { gras: true, taille: 64, couleur: BLANC, police: AFFICHE })], { alignement: AlignmentType.CENTER, apres: 0 })], 1400, { fond: ACCENT, vertical: centre, marges: { top: 260, bottom: 260, left: 60, right: 60 } }),
          cellule([ para([run(nomComplet, { gras: true, taille: 44, police: AFFICHE, couleur: couleurNom })], { apres: 40 }), para([run(poste, { taille: 26, police: AFFICHE, couleur: ACCENT })], { apres: 0 }) ], LARGEUR - 1400, { vertical: centre, marges: { top: 0, bottom: 0, left: 320, right: 0 } })
        ], [1400, LARGEUR - 1400]));
        lignesCoord(AFFICHE).forEach(function (runs, i) { corps.push(para(runs, { avant: i ? 0 : 140, apres: 20 })); });
        // Le trait est sur sa propre ligne : posé sous le texte, il le touchait dans le PDF.
        corps.push(para([run('', { taille: 8 })], { apres: 300, bordures: { bottom: Object.assign({ space: 4 }, trait(12, ACCENT)) } }));
        corps = corps.concat(suite, objetEtCorps);
      } else if (gabarit === 'g9') {
        // Tout l'en-tête au milieu, avec un petit trait de couleur.
        var bord = Math.round((LARGEUR - 1506) / 2);
        // Un nom long est écrit plus petit et moins espacé, pour tenir sur une ligne.
        var nomLong = nomComplet.length > 24;
        corps.push(para([run(nomComplet.toUpperCase(), { taille: petite || nomLong ? 32 : 40, ecart: nomLong ? 20 : 60, couleur: couleurNom })], { alignement: AlignmentType.CENTER, apres: 60 }));
        if (poste) { corps.push(para([run(poste, { taille: 24, couleur: ACCENT })], { alignement: AlignmentType.CENTER, apres: 0 })); }
        corps.push(para([run('', { taille: 8 })], { retrait: { left: bord, right: bord }, apres: 120, bordures: { bottom: Object.assign({ space: 2 }, trait(24, ACCENT)) } }));
        lignesCoord(POLICE).forEach(function (runs, i, toutes) { corps.push(para(runs, { alignement: AlignmentType.CENTER, apres: i === toutes.length - 1 ? 360 : 20 })); });
        corps = corps.concat(suite, objetEtCorps);
      } else if (gabarit === 'g10') {
        // Un trait de couleur le long de la lettre : une case étroite colorée, sur une ligne aussi haute que la page.
        marges = petite ? pageMarges(560, 500, 420, 600) : pageMarges(800, 700, 560, 1000);
        var largeurs10 = petite ? [120, 7251] : [170, 10176];
        var contenu = [ para([run(nomComplet, { gras: true, taille: 48, police: AFFICHE, couleur: couleurNom })], { apres: 40 }) ];
        if (poste) { contenu.push(para([run(poste, { taille: 26, police: AFFICHE, couleur: ACCENT })], { apres: 80 })); }
        lignesCoord(AFFICHE).forEach(function (runs, i, toutes) { contenu.push(para(runs, { apres: i === toutes.length - 1 ? 360 : 20 })); });
        contenu = contenu.concat(suite, objetEtCorps);
        corps.push(new Table({
          width: { size: largeurs10[0] + largeurs10[1], type: WidthType.DXA }, columnWidths: largeurs10, borders: SANS_BORDURES,
          rows: [ new TableRow({ height: { value: petite ? 10300 : 14800, rule: docx.HeightRule.ATLEAST }, children: [
            cellule([para([run('', { taille: 2 })])], largeurs10[0], { fond: ACCENT }),
            cellule(contenu, largeurs10[1], { marges: { top: 0, bottom: 0, left: petite ? 300 : 420, right: 0 } })
          ] }) ]
        }));
        corps.push(new Paragraph({ spacing: { before: 0, after: 0, line: 20 }, children: [ new TextRun({ text: '', size: 2 }) ] }));
      } else {
        // Le poste en bandeau : l'objet écrit en blanc dans une bande de couleur, à la place de la ligne « Objet ».
        var demi = Math.floor(LARGEUR / 2);
        corps.push(rangee([
          cellule([ para([run(nomComplet, { gras: true, taille: 36, police: AFFICHE, couleur: couleurNom })], { apres: 0 }) ], demi),
          cellule(contacts.map(function (c) { return para([coordGrise(c, AFFICHE)], { alignement: AlignmentType.RIGHT }); }), demi)
        ], [demi, demi]));
        corps.push(para([run('')], { apres: 240 }));
        corps = corps.concat(suite);
        var bandeau11 = objetLettre.objet || poste;
        if (bandeau11) {
          corps.push(rangee([ cellule([ para([run(bandeau11, { gras: true, taille: petite ? 24 : 28, couleur: BLANC, police: AFFICHE })], { apres: 0 }) ], LARGEUR, { fond: ACCENT, marges: { top: 160, bottom: 160, left: 260, right: 260 } }) ], [LARGEUR]));
          corps.push(para([run('')], { apres: ESP.objet }));
        }
        _dnlParagraphesCorps(docx, objetLettre, { POLICE: POLICE, TEXTE: TEXTE, TAILLE_CORPS: TAILLE_CORPS, ESP: ESP }).forEach(function (l) { corps.push(l); });
      }
    } else {
      // L'objet en titre : coordonnées discrètes en haut, puis le poste visé en grand et une barrette de couleur.
      var moitie = Math.floor(LARGEUR / 2);
      var gauche7 = [ para([run(nomComplet, { gras: true, taille: 26, police: AFFICHE, couleur: nomAbsent ? GRIS_PLACEHOLDER : TEXTE })], { apres: 20 }) ];
      var droite7 = [];
      contacts.forEach(function (c, i) {
        var cible = c.lib === 'Adresse' ? gauche7 : droite7;
        cible.push(para([valeurs[i]], { alignement: c.lib === 'Adresse' ? AlignmentType.LEFT : AlignmentType.RIGHT }));
      });
      corps.push(rangee([cellule(gauche7, moitie), cellule(droite7, moitie)], [moitie, moitie]));
      corps.push(para([run('')], { apres: 240 }));
      lignesDestinataire(AlignmentType.RIGHT).forEach(function (l) { corps.push(l); });
      var titre = objetLettre.objet || poste;
      if (titre) {
        var tailleTitre = titre.length > 90 ? 40 : titre.length > 55 ? 48 : 56;
        corps.push(para([run(titre, { gras: true, taille: opts.formatPage === 'A5' ? tailleTitre - 12 : tailleTitre, police: AFFICHE, couleur: ACCENT })], { avant: 420, apres: 100 }));
        corps.push(new Paragraph({ spacing: { before: 0, after: 300, line: 20 }, indent: { right: LARGEUR - 1350 }, border: { bottom: Object.assign({ space: 0 }, trait(48, ACCENT)) }, children: [ new TextRun({ text: '', size: 2 }) ] }));
      }
      corps.push(para([run(objetLettre.date || '', { police: AFFICHE, taille: 18, couleur: GRIS })], { apres: ESP.date }));
      _dnlParagraphesCorps(docx, objetLettre, { POLICE: POLICE, TEXTE: TEXTE, TAILLE_CORPS: TAILLE_CORPS, ESP: ESP }).forEach(function (l) { corps.push(l); });
    }
  } else {
    // g4 : grand titre (nom et poste) puis colonne « Informations personnelles » a gauche, lettre a droite.
    corps.push(para([run(nomComplet, { gras: true, taille: 68, couleur: nomAbsent ? GRIS_PLACEHOLDER : ACCENT })], { apres: 40 }));
    corps.push(para([run(poste || ' ', { taille: 32, couleur: ACCENT })], { apres: 300 }));
    var info = [ para([run('Informations personnelles', { gras: true, taille: 26, couleur: ACCENT })], { apres: 160 }) ];
    contacts.forEach(function (c) {
      info.push(para([run(c.lib, { gras: true, taille: 20, couleur: ACCENT })], { apres: 0 }));
      info.push(para([run(c.val, { taille: 20, italique: !!c.manque, couleur: c.manque ? GRIS_PLACEHOLDER : TEXTE })], { apres: 140 }));
    });
    var droite4 = lignesDestinataire(AlignmentType.RIGHT, ACCENT).concat([ paraDate(AlignmentType.RIGHT) ], paraObjetEtCorps());
    corps.push(new Table({
      width: { size: 9706, type: WidthType.DXA }, columnWidths: [2800, 6906], borders: SANS_BORDURES,
      rows: [ new TableRow({ children: [
        cellule(info, 2800, { marges: { top: 120, bottom: 0, left: 0, right: 300 }, bordures: { top: { style: BorderStyle.SINGLE, size: 12, color: ACCENT } } }),
        cellule(droite4, 6906, { marges: { top: 0, bottom: 0, left: 300, right: 0 } })
      ] }) ]
    }));
  }

  return new docx.Document({
    sections: [ { properties: { page: { margin: marges, size: opts.formatPage === 'A5' ? _dnTaillePageA5() : undefined } }, children: corps } ]
  });
}
