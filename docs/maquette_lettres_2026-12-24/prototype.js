// Brouillon de maquette (24/12/2026, consigne 1052) : six nouvelles présentations de lettre, écrites avec la même bibliothèque Word que l'application
// (le PDF est tiré du Word). PAS chargé par l'application. Si Denis en retient, elles sont reprises dans modules/lettre-editor/gabaritsLettre.js.
(function () {
  var NOUVEAUX = [
    { id: 'm1', nom: 'Les initiales', defaut: '2C4A7A', wordFidele: true },
    { id: 'm2', nom: 'Centrée', defaut: '2C4A7A', wordFidele: true },
    { id: 'm3', nom: 'Le cadre', defaut: '2C4A7A', wordFidele: true },
    { id: 'm4', nom: 'Le fil de couleur', defaut: '2C4A7A', wordFidele: false },
    { id: 'm5', nom: 'Le poste en bandeau', defaut: '2C4A7A', wordFidele: true },
    { id: 'm6', nom: 'La colonne claire', defaut: '2C4A7A', wordFidele: false }
  ];
  NOUVEAUX.forEach(function (g) { if (!GABARITS_LETTRE_CO.some(function (x) { return x.id === g.id; })) { GABARITS_LETTRE_CO.push(g); } });

  // La teinte claire d'une couleur (90 % de blanc), pour les fonds qui ne boivent pas d'encre.
  window._protoTeinteClaire = function (hex) {
    return [0, 2, 4].map(function (i) { var v = Math.round(parseInt(hex.substr(i, 2), 16) * 0.1 + 255 * 0.9); return (v < 16 ? '0' : '') + v.toString(16).toUpperCase(); }).join('');
  };

  if (!window._protoOrigine) { window._protoOrigine = _dnlConstruireGabarit; }
  window._dnlConstruireGabarit = function (docx, objetLettre, opts) {
    var gabarit = objetLettre.gabarit;
    if (!/^m[1-6]$/.test(gabarit)) { return window._protoOrigine(docx, objetLettre, opts); }
    var Paragraph = docx.Paragraph, TextRun = docx.TextRun, A = docx.AlignmentType, Table = docx.Table, TableRow = docx.TableRow, TableCell = docx.TableCell;
    var BS = docx.BorderStyle, WT = docx.WidthType, ST = docx.ShadingType;
    var identite = objetLettre.identite || {};
    var POLICE = policeLettreCo(objetLettre.police), AFFICHE = 'Segoe UI';
    var ACCENT = opts.primaire || '2C4A7A', CLAIR = window._protoTeinteClaire(ACCENT), TEXTE = '1A1A1A', BLANC = 'FFFFFF', GRIS = '555555';
    var TAILLE_CORPS = opts.tailleCorps || 21;
    var ESP = ESPACES_LETTRE[opts.espacement] || ESPACES_LETTRE['normal'];
    var AUCUNE = { style: BS.NONE, size: 0, color: 'FFFFFF' };
    var SANS = { top: AUCUNE, bottom: AUCUNE, left: AUCUNE, right: AUCUNE, insideHorizontal: AUCUNE, insideVertical: AUCUNE };
    var trait = function (taille, couleur) { return { style: BS.SINGLE, size: taille, color: couleur }; };

    function run(texte, o) {
      o = o || {};
      return new TextRun({ text: texte, bold: !!o.gras, size: o.taille || 20, color: o.couleur || TEXTE, font: o.police || POLICE, characterSpacing: o.ecart });
    }
    function para(runs, o) {
      o = o || {};
      return new Paragraph({ alignment: o.alignement, spacing: { before: o.avant || 0, after: o.apres !== undefined ? o.apres : 20 }, children: runs,
        border: o.bordures, indent: o.retrait });
    }
    function cellule(contenu, largeur, o) {
      o = o || {};
      var b = o.bordures || {};
      return new TableCell({ width: { size: largeur, type: WT.DXA }, margins: o.marges || { top: 0, bottom: 0, left: 0, right: 0 }, verticalAlign: o.vertical,
        shading: o.fond ? { type: ST.CLEAR, color: 'auto', fill: o.fond } : undefined,
        borders: { top: b.top || AUCUNE, bottom: b.bottom || AUCUNE, left: b.left || AUCUNE, right: b.right || AUCUNE }, children: contenu });
    }
    function tableau(cellules, largeurs, o) {
      o = o || {};
      return new Table({ width: { size: largeurs.reduce(function (a, b) { return a + b; }, 0), type: WT.DXA }, columnWidths: largeurs, borders: SANS,
        rows: [ new TableRow({ height: o.hauteur ? { value: o.hauteur, rule: docx.HeightRule.ATLEAST } : undefined, children: cellules }) ] });
    }

    var prenom = identite.prenom || '', nom = identite.nom || '';
    var nomComplet = (prenom + ' ' + nom).trim() || '[Votre nom]';
    var poste = objetLettre.poste || '';
    var adresse = [ligneRueLettreCo(identite, objetLettre.inclureRue), ligneCodePostalVilleLettreCo(identite)].filter(Boolean).join(', ');
    var coord = [adresse, identite.telephone || '[Votre téléphone]', identite.email || '[Votre e-mail]'].filter(Boolean);
    var destinataire = objetLettre.destinataire || {};
    var lignesDest = (opts.masquerAdresseDestinataire ? destinataire.lignesSansAdresse : destinataire.lignes) || [];
    function dest(alignement) {
      return lignesDest.map(function (l, i) { return para([run(l, { gras: !!destinataire.entreprise && i === 0 })], { alignement: alignement }); });
    }
    function date(alignement) { return para([run(objetLettre.date || '')], { alignement: alignement, avant: ESP.date, apres: ESP.date }); }
    function texte(sansObjet) {
      var enfants = [];
      if (objetLettre.objet && !sansObjet) {
        enfants.push(new Paragraph({ spacing: { after: ESP.objet }, children: [ run('Objet : ', { gras: true, taille: TAILLE_CORPS, couleur: ACCENT }), run(objetLettre.objet, { taille: TAILLE_CORPS }) ] }));
      }
      return enfants.concat(_dnlParagraphesCorps(docx, objetLettre, { POLICE: POLICE, TEXTE: TEXTE, TAILLE_CORPS: TAILLE_CORPS, ESP: ESP }));
    }
    var coordEnLigne = coord.join('  ·  ');
    var marges = { top: 900, bottom: 900, left: 1100, right: 1100 };
    var LARGEUR = 9706;
    var corps = [];

    if (gabarit === 'm1') {
      var initiales = ((prenom.charAt(0) + nom.charAt(0)) || 'CV').toUpperCase();
      corps.push(tableau([
        cellule([para([run(initiales, { gras: true, taille: 64, couleur: BLANC, police: AFFICHE })], { alignement: A.CENTER, apres: 0 })], 1400, { fond: ACCENT, vertical: docx.VerticalAlign.CENTER, marges: { top: 260, bottom: 260, left: 60, right: 60 } }),
        cellule([ para([run(nomComplet, { gras: true, taille: 44, police: AFFICHE })], { apres: 40 }), para([run(poste, { taille: 26, couleur: ACCENT, police: AFFICHE })], { apres: 0 }) ], 8306, { vertical: docx.VerticalAlign.CENTER, marges: { top: 0, bottom: 0, left: 320, right: 0 } })
      ], [1400, 8306]));
      corps.push(para([run(coordEnLigne, { taille: 18, couleur: GRIS, police: AFFICHE })], { avant: 140, apres: 300, bordures: { bottom: Object.assign({ space: 8 }, trait(12, ACCENT)) } }));
      corps = corps.concat(dest(A.RIGHT), [date(A.RIGHT)], texte());
    } else if (gabarit === 'm2') {
      corps.push(para([run(nomComplet.toUpperCase(), { taille: 40, ecart: 60 })], { alignement: A.CENTER, apres: 60 }));
      if (poste) { corps.push(para([run(poste, { taille: 24, couleur: ACCENT })], { alignement: A.CENTER, apres: 0 })); }
      corps.push(para([run('', { taille: 8 })], { retrait: { left: 4100, right: 4100 }, apres: 120, bordures: { bottom: Object.assign({ space: 2 }, trait(24, ACCENT)) } }));
      corps.push(para([run(coordEnLigne, { taille: 18, couleur: GRIS })], { alignement: A.CENTER, apres: 360 }));
      corps = corps.concat(dest(A.RIGHT), [date(A.RIGHT)], texte());
    } else if (gabarit === 'm3') {
      var b = trait(18, ACCENT);
      corps.push(tableau([
        cellule([ para([run(nomComplet, { gras: true, taille: 40, couleur: ACCENT })], { apres: 40 }), para([run(poste, { taille: 24 })], { apres: 0 }) ], 5406, { vertical: docx.VerticalAlign.CENTER, bordures: { top: b, bottom: b, left: b }, marges: { top: 220, bottom: 220, left: 300, right: 100 } }),
        cellule(coord.map(function (c) { return para([run(c, { taille: 19 })], { alignement: A.RIGHT }); }), 4300, { vertical: docx.VerticalAlign.CENTER, bordures: { top: b, bottom: b, right: b }, marges: { top: 220, bottom: 220, left: 100, right: 300 } })
      ], [5406, 4300]));
      corps.push(para([run('')], { apres: 240 }));
      corps = corps.concat(dest(A.RIGHT), [date(A.RIGHT)], texte());
    } else if (gabarit === 'm4') {
      marges = { top: 800, bottom: 700, left: 560, right: 1000 };
      var contenu = [ para([run(nomComplet, { gras: true, taille: 48, police: AFFICHE })], { apres: 40 }) ];
      if (poste) { contenu.push(para([run(poste, { taille: 26, couleur: ACCENT, police: AFFICHE })], { apres: 80 })); }
      contenu.push(para([run(coordEnLigne, { taille: 18, couleur: GRIS, police: AFFICHE })], { apres: 360 }));
      contenu = contenu.concat(dest(A.RIGHT), [date(A.RIGHT)], texte());
      corps.push(tableau([ cellule([para([run('', { taille: 2 })])], 170, { fond: ACCENT }), cellule(contenu, 10176, { marges: { top: 0, bottom: 0, left: 420, right: 0 } }) ], [170, 10176], { hauteur: 14800 }));
    } else if (gabarit === 'm5') {
      corps.push(tableau([
        cellule([ para([run(nomComplet, { gras: true, taille: 36, police: AFFICHE })], { apres: 0 }) ], 4853),
        cellule(coord.map(function (c) { return para([run(c, { taille: 18, couleur: GRIS, police: AFFICHE })], { alignement: A.RIGHT }); }), 4853)
      ], [4853, 4853]));
      corps.push(para([run('')], { apres: 240 }));
      corps = corps.concat(dest(A.RIGHT), [date(A.RIGHT)]);
      corps.push(tableau([ cellule([ para([run(objetLettre.objet || poste, { gras: true, taille: 28, couleur: BLANC, police: AFFICHE })], { apres: 0 }) ], LARGEUR, { fond: ACCENT, marges: { top: 160, bottom: 160, left: 260, right: 260 } }) ], [LARGEUR]));
      corps.push(para([run('')], { apres: ESP.objet }));
      corps = corps.concat(texte(true));
    } else {
      marges = { top: 0, bottom: 0, left: 0, right: 0 };
      var lettre = dest(A.LEFT).concat([date(A.LEFT)], texte());
      var colonne = [ para([run(nomComplet, { gras: true, taille: 38, couleur: ACCENT, police: AFFICHE })], { apres: 80 }) ];
      if (poste) { colonne.push(para([run(poste, { taille: 22, police: AFFICHE })], { apres: 260 })); }
      colonne.push(para([run('', { taille: 8 })], { apres: 200, bordures: { top: Object.assign({ space: 0 }, trait(18, ACCENT)) } }));
      coord.forEach(function (c) { colonne.push(para([run(c, { taille: c.length > 24 ? 16 : 19, police: AFFICHE })], { apres: 140 })); });
      corps.push(tableau([
        cellule(lettre, 8506, { marges: { top: 1000, bottom: 600, left: 900, right: 500 } }),
        cellule(colonne, 3400, { fond: CLAIR, marges: { top: 900, bottom: 300, left: 280, right: 240 } })
      ], [8506, 3400], { hauteur: 16500 }));
      corps.push(new Paragraph({ spacing: { before: 0, after: 0, line: 20 }, children: [ new TextRun({ text: '', size: 2 }) ] }));
    }
    return new docx.Document({ sections: [ { properties: { page: { margin: marges } }, children: corps } ] });
  };
})();
