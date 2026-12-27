/* ============================================================
   cvPdfCompletPages.js (20/12/2026, consigne 1020)
   CV A4 « Complet » : le CV a plusieurs pages. Ce fichier découpe le CV déjà rendu (même rendu que « Une page », mêmes couleurs et mêmes formes)
   en feuilles A4, SANS jamais couper une expérience en deux :
   - la fin de page est prévue : une rubrique ou une expérience qui ne tient plus passe entière à la page suivante ;
   - une rubrique qui continue reprend son titre suivi de « suite » ;
   - chaque page porte en bas son nom et « 1 sur 3 » ;
   - modèle à grand aplat de couleur (allure « Bandeau ») : les pages suivantes commencent par un bandeau (nom et métier) aux couleurs du modèle ;
   - modèle dont la page 1 est blanche ou très pâle (allure « Épurée ») : en haut des pages suivantes, nom et métier à gauche, rubrique à droite, un filet de couleur ;
     en bas, « 1 sur 3 » entre deux traits ;
   - modèle à COLONNE COLORÉE (allure « Colonne », maquette du 20/12/2026) : la colonne reste sur la page 1 ; les pages suivantes ont, à sa place, une fine bande de la même
     couleur avec les initiales en haut et le numéro de page en bas, et une ligne de rappel (nom, métier) au-dessus du texte.
   Sur un modèle à deux colonnes, la colonne qui porte les expériences continue sur les pages suivantes ; l'autre colonne reste sur la page 1.
   Appelée par _pdfInjecterResultat (cvPdfPanneauReglages.js) : s'exécute côté page parente, sur le document de l'aperçu qu'on lui passe.
   Rend false (sans rien changer) quand la page n'a pas la forme attendue : le CV garde alors le réglage d'impression de _pdfCssPagesSuivantes.
   ============================================================ */

var _PDF_COMPLET_HAUTEUR_PAGE = 1122;   // 297 mm à 96 points par pouce
var _PDF_COMPLET_BAS_RESERVE = 54;      // place gardée en bas de chaque page pour « 1 sur 3 »
var _PDF_COMPLET_HAUT_SUITE = 62;       // hauteur du bandeau des pages suivantes
var _PDF_COMPLET_BANDE = 52;            // largeur de la fine bande (allure « Colonne »), en pixels
var _PDF_COMPLET_VIDE_MAX = 370;   // au-delà d'un tiers de page blanche, une expérience est coupée plutôt que reportée

var _PDF_COMPLET_CSS =
  '.page-a4.cplt { position: relative; height: 297mm; min-height: 297mm; overflow: hidden; box-sizing: border-box; break-after: page; page-break-after: always; }' +
  '.page-a4.cplt:last-child { break-after: auto; page-break-after: auto; }' +
  '.page-a4.cplt .marque-page { display: none; }' +
  '.cplt-haut { display: flex; justify-content: space-between; align-items: center; gap: 12px; height: ' + _PDF_COMPLET_HAUT_SUITE + 'px; padding: 0 14mm; margin: 0 0 14px; box-sizing: border-box; background: var(--cv, #2f6690); color: #fff; font-family: inherit; }' +
  '.cplt-haut b { font-size: 17px; letter-spacing: .01em; }' +
  '.cplt-haut span { font-size: 13px; opacity: .92; text-align: right; }' +
  '.cplt-haut.cplt-c { height: auto; margin: 30px 14mm 14px; padding: 0 0 7px; align-items: baseline; background: none; color: #1d2433; border-bottom: 3px solid var(--cv, #2f6690); }' +
  '.cplt-haut.cplt-c b { font-size: 15px; } .cplt-haut.cplt-c span { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; color: var(--cv, #2f6690); opacity: 1; }' +
  '.cplt-rappel { display: flex; justify-content: space-between; gap: 12px; margin: 26px 14mm 10px calc(' + _PDF_COMPLET_BANDE + 'px + 11mm); padding-bottom: 5px; border-bottom: 1px solid #d5dbe6; font-size: 12px; color: #5b6678; font-family: inherit; }' +
  '.cplt-rappel b { color: var(--cv, #2f6690); }' +
  '.cplt-rappel.d { margin: 26px calc(' + _PDF_COMPLET_BANDE + 'px + 11mm) 10px 14mm; }' +
  '.cplt-bande { position: absolute; top: 0; bottom: 0; width: ' + _PDF_COMPLET_BANDE + 'px; background: var(--cv, #2f6690); color: #fff; text-align: center; font-family: inherit; }' +
  '.cplt-bande.g { left: 0; } .cplt-bande.d { right: 0; }' +
  '.cplt-bande .ini { margin: 30px auto 0; width: 38px; height: 38px; line-height: 34px; border: 2px solid #fff; border-radius: 50%; font-weight: 800; font-size: 15px; box-sizing: border-box; }' +
  '.cplt-bande .num { position: absolute; left: 0; right: 0; bottom: 24px; font-size: 13px; font-weight: 700; }' +
  '.page-a4.cplt .corps.cplt-corps-bande-g { margin-left: calc(' + _PDF_COMPLET_BANDE + 'px + 6mm); margin-right: 14mm; padding: 0; }' +
  '.page-a4.cplt .corps.cplt-corps-bande-d { margin-right: calc(' + _PDF_COMPLET_BANDE + 'px + 6mm); margin-left: 14mm; padding: 0; }' +
  '.cplt-pied { position: absolute; left: 14mm; right: 14mm; bottom: 20px; display: flex; justify-content: space-between; align-items: center; padding-top: 6px; border-top: 1px solid #d5dbe6; font-size: 11px; color: #5b6678; font-family: inherit; }' +
  '.cplt-pied.bande-g { left: calc(' + _PDF_COMPLET_BANDE + 'px + 11mm); } .cplt-pied.bande-d { right: calc(' + _PDF_COMPLET_BANDE + 'px + 11mm); }' +
  // Une simple ligne centrée : une disposition en colonnes serait lue comme un tableau par le Word, et le texte disparaîtrait.
  '.cplt-pied.cplt-c { display: block; text-align: center; padding-top: 0; border-top: 0; } .cplt-pied.cplt-c b { margin-right: 14px; }' +
  '.cplt-filet { position: absolute; height: 1px; background: #d5dbe6; }' +
  // Un décor posé sur la page (équerre, ruban...) met ses voisins en « relative » : pied, bande et filet restent à leur place.
  '.page-a4.cplt > .cplt-pied, .page-a4.cplt > .cplt-bande, .page-a4.cplt > .cplt-filet { position: absolute !important; }' +
  '.cplt-pied b { color: var(--cv, #2f6690); font-weight: 700; }' +
  '.page-a4.cplt .cplt-main-suite { margin: 0 14mm; padding: 0; width: auto; min-width: 0; }' +
  '.cplt-profil { font-size: 12.5px; line-height: 1.55; margin: 0 0 4px; overflow-wrap: break-word; }' +
  '.cplt-lignes { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 24px; align-content: start; font-size: 12px; margin-bottom: 8px; }' +
  '.cplt-renvoi { margin-top: 6px; padding-top: 5px; border-top: 1px dashed currentColor; font-size: 11px; font-style: italic; opacity: .75; }' +
  '.cplt-suite { font-weight: 400; font-style: italic; font-size: .8em; text-transform: none; letter-spacing: 0; opacity: .85; }' +
  '@media print { .page-a4.cplt { margin: 0 !important; box-shadow: none !important; } }';

function _pdfCompletTexteCourt(el) {
  return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : '';
}

// Les lettres du nom pour le rond de la fine bande : « Camille MARTIN » devient « CM ».
function _pdfCompletInitiales(nom) {
  return String(nom || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (m) { return m.charAt(0).toUpperCase(); }).join('');
}

// Vrai quand un fond (couleur ou dégradé, tel que le navigateur le décrit) est franchement visible : assez opaque et plus foncé qu'une teinte pâle.
function _pdfCompletEstFonce(fond) {
  var trouves = String(fond || '').match(/(?:rgba?|color)\([^()]*\)/g) || [];
  return trouves.some(function (c) {
    var srgb = c.indexOf('color(') === 0;
    var n = (c.replace(/^[a-z]+\((?:srgb\s+)?/, '').match(/[\d.]+/g) || []).map(Number);
    if (n.length < 3 || (n.length > 3 && n[3] < 0.2)) { return false; }
    var k = srgb ? 1 : 255;
    return (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) / k < 0.75;
  });
}

// L'allure des pages suivantes, d'après ce que montre la page 1 : « B » (colonne colorée), « A » (grand aplat de couleur), « C » (page blanche ou très pâle).
function _pdfCompletAllure(page, coteBande) {
  if (coteBande) { return 'B'; }
  var vue = page.ownerDocument.defaultView;
  var zones = page.querySelectorAll('.tete:not(.tete-hors), .fr-lat, .ph-lat, .rc-plein');
  var colore = Array.prototype.some.call(zones, function (z) {
    return [null, '::before'].some(function (partie) {
      var s = vue.getComputedStyle(z, partie);
      return _pdfCompletEstFonce(s.backgroundColor) || (s.backgroundImage !== 'none' && _pdfCompletEstFonce(s.backgroundImage));
    });
  });
  return colore ? 'A' : 'C';
}

// Le bas du contenu d'une page, mesuré à l'écran.
function _pdfCompletBasContenu(flux) {
  var dernier = flux.lastElementChild;
  return dernier ? dernier.getBoundingClientRect().bottom : flux.getBoundingClientRect().top;
}

// Comment un bloc de la page peut être réparti « une expérience à la fois ». Rend null si ce n'est pas possible (le bloc passe alors en un seul morceau).
// Trois formes existent dans les modèles :
//  1. une rubrique (.rub-sec) : un titre puis des expériences (.item), le bloc étant la rubrique elle-même ou une enveloppe qui n'en contient qu'une ;
//  2. une rubrique dont les expériences sont dans un conteneur (.rc-lignes, modèle « Rectangles ») ;
//  3. une frise : un titre (.fr-h ou .ph-h) suivi d'une liste d'expériences (.fr-frise ou .ph-frise), deux blocs voisins du flux (modèles « Frise » et « Photo »).
// Rend { blocs: [les blocs qui forment l'ensemble], items: [...], coque: function (suite) -> { racines: [...], cible: élément qui reçoit les expériences } }.
function _pdfCompletDecomposer(bloc, suivant, doc) {
  // Une seule expérience ne se répartit que si elle a assez de missions pour être coupée.
  var assez = function (liste) { return liste.length >= 2 || (liste.length === 1 && liste[0].querySelectorAll('ul > li').length >= 4); };
  var sec = null;
  if (bloc.classList.contains('rub-sec')) { sec = bloc; }
  else {
    var secs = bloc.querySelectorAll(':scope > .rub-sec');
    if (secs.length === 1 && bloc.children.length === 1) { sec = secs[0]; }
  }
  var marquerSuite = function (copie) {
    if (/^H[1-6]$/.test(copie.tagName) || copie.classList.contains('rc-barre') || copie.classList.contains('fr-h') || copie.classList.contains('ph-h')) {
      if (_pdfCompletTexteCourt(copie)) { var s = doc.createElement('span'); s.className = 'cplt-suite'; s.textContent = ', suite'; copie.appendChild(s); }
    }
  };
  if (sec) {
    var items = Array.prototype.slice.call(sec.querySelectorAll(':scope > .item'));
    var conteneur = null;
    if (items.length === 0) {
      var lignes = sec.querySelector(':scope > .rc-lignes');
      if (lignes) { conteneur = lignes; items = Array.prototype.slice.call(lignes.children); }
    }
    if (!assez(items)) { return null; }
    var enTete = Array.prototype.slice.call(sec.children).filter(function (e) { return e !== conteneur && items.indexOf(e) === -1; });
    var modeles = enTete.map(function (e) { return e.cloneNode(true); });
    return {
      blocs: [bloc], items: items,
      coque: function (suite) {
        var racine, coqueSec;
        if (bloc === sec) { racine = sec.cloneNode(false); coqueSec = racine; }
        else { racine = bloc.cloneNode(false); coqueSec = sec.cloneNode(false); racine.appendChild(coqueSec); }
        modeles.forEach(function (e) { var copie = e.cloneNode(true); if (suite) { marquerSuite(copie); } coqueSec.appendChild(copie); });
        var cible = coqueSec;
        if (conteneur) { cible = conteneur.cloneNode(false); coqueSec.appendChild(cible); }
        return { racines: [racine], cible: cible };
      }
    };
  }
  // Frise : le bloc est la liste ; le titre est le bloc voisin juste avant (passé en paramètre par l'appelant).
  if (bloc.classList.contains('fr-frise') || bloc.classList.contains('ph-frise')) {
    var itemsF = Array.prototype.slice.call(bloc.children).filter(function (e) { return e.classList.contains('fr-item') || e.classList.contains('ph-item'); });
    if (!assez(itemsF)) { return null; }
    return {
      blocs: [bloc], items: itemsF, titreAvant: true,
      coque: function (suite, titre) {
        var racines = [];
        if (titre) { var t = titre.cloneNode(true); if (suite) { marquerSuite(t); } racines.push(t); }
        var cible = bloc.cloneNode(false); racines.push(cible);
        return { racines: racines, cible: cible };
      }
    };
  }
  return null;
}

// Coupe une expérience entre deux missions, quand elle ne peut pas rester entière. Le début reste sur la page (avec la mention « page suivante »), le reste est rendu pour la page d'après, titre repris avec « , suite ».
// Au moins deux missions de chaque côté ; rend null (et ne change rien) si la coupure est impossible.
function _pdfCompletCouper(item, tient, doc) {
  var liste = item.querySelector('ul');
  if (!liste || liste.children.length < 4) { return null; }
  var renvoi = doc.createElement('div'); renvoi.className = 'cplt-renvoi'; renvoi.textContent = 'La suite de cette expérience est page suivante';
  liste.parentNode.insertBefore(renvoi, liste.nextSibling);
  var reste = [];
  var oter = function () { var li = liste.lastElementChild; liste.removeChild(li); reste.unshift(li); };
  while (liste.children.length > 2 && (reste.length < 2 || !tient())) { oter(); }
  if (reste.length < 2 || !tient()) {
    reste.forEach(function (li) { liste.appendChild(li); });
    liste.parentNode.removeChild(renvoi);
    return null;
  }
  var suite = item.cloneNode(true);
  Array.prototype.forEach.call(suite.querySelectorAll('.cplt-renvoi, .ctl-exp'), function (e) { e.parentNode.removeChild(e); });
  var listeSuite = suite.querySelector('ul');
  listeSuite.textContent = '';
  reste.forEach(function (li) { listeSuite.appendChild(li); });
  var titre = suite.querySelector('.ph-poste, .fr-poste, .ligne b, .rc-ligne b, b.gras');
  if (titre && !suite.querySelector('.cplt-suite')) {
    var marque = doc.createElement('span'); marque.className = 'cplt-suite'; marque.textContent = ', suite';
    // Jamais DANS l'élément qu'une correction de texte réécrit (data-ed) ; et dans la ligne du titre, pas en dessous.
    var premier = titre.tagName === 'DIV' ? titre.firstElementChild : null;
    if (premier && premier.firstElementChild) { premier.appendChild(marque); }
    else if (premier) { titre.insertBefore(marque, premier.nextSibling); }
    else { titre.parentNode.insertBefore(marque, titre.nextSibling); }
  }
  // Ce qui suivait la liste des missions accompagne la fin de l'expérience, pas son début.
  while (renvoi.nextSibling) { renvoi.parentNode.removeChild(renvoi.nextSibling); }
  return suite;
}

// « Profil » (consigne 1020, comme la maquette) : le texte de présentation quitte l'en-tête et devient la première rubrique, avec son titre.
// Le titre reprend la forme des titres de rubrique du modèle. S'il n'y a pas de texte, ou pas de titre à imiter, la page ne change pas.
function _pdfCompletProfil(page, flux, doc) {
  var texte = page.querySelector('.tete:not(.tete-hors) .accroche, .accroche-large, .fr-accroche, .ph-accroche, .rc-accroche, .accroche');
  if (!texte || !_pdfCompletTexteCourt(texte)) { return false; }
  var modele = flux.querySelector('.rub-sec > h2, .rub-sec > .rc-barre, :scope > .fr-h, :scope > .ph-h');
  if (!modele) { return false; }
  var titre = modele.cloneNode(true);
  Array.prototype.forEach.call(titre.querySelectorAll('svg, img, .cplt-suite, .ctl-exp'), function (e) { e.parentNode.removeChild(e); });
  Array.prototype.forEach.call([titre].concat(Array.prototype.slice.call(titre.querySelectorAll('*'))), function (e) { e.removeAttribute('data-ed'); e.removeAttribute('data-ed-id'); e.removeAttribute('id'); });
  var porteur = titre; while (porteur.firstElementChild && _pdfCompletTexteCourt(porteur.firstElementChild)) { porteur = porteur.firstElementChild; }
  porteur.textContent = 'Profil';

  var para = doc.createElement('div'); para.className = 'cplt-profil';
  var source = texte.classList.contains('rc-accroche') ? (texte.firstElementChild || texte) : texte;
  if (source.getAttribute('data-ed')) { var s = doc.createElement('span'); s.setAttribute('data-ed', source.getAttribute('data-ed')); s.innerHTML = source.innerHTML; para.appendChild(s); }
  else { para.innerHTML = source.innerHTML; }
  var rubrique = doc.createElement('div'); rubrique.className = 'rub-sec cplt-rub-profil';
  rubrique.appendChild(titre); rubrique.appendChild(para);

  var bloc = texte.closest('.blc') || texte;
  bloc.parentNode.removeChild(bloc);
  Array.prototype.forEach.call(page.querySelectorAll('.tete-hors .accroche, .tete-hors .fr-accroche'), function (e) { var b = e.closest('.blc') || e; b.parentNode.removeChild(b); });
  // Juste avant la première rubrique : jamais au-dessus du nom quand l'en-tête est dans la même colonne (frises, « Photo »).
  var premiere = Array.prototype.filter.call(flux.children, function (c) {
    return !c.classList.contains('tete') && (c.classList.contains('rub-sec') || c.classList.contains('fr-h') || c.classList.contains('ph-h') || !!c.querySelector('.rub-sec'));
  })[0];
  flux.insertBefore(rubrique, premiere || null);
  return true;
}

// Colonne étroite plus longue que la page (beaucoup de compétences) : seule la partie large se découpe en pages, ce qui dépassait était perdu.
// Ses dernières rubriques passent donc dans la partie large : les compétences juste après le « Profil » (avant le parcours), le reste à la fin.
function _pdfCompletDelester(page, flux, doc) {
  var limite = page.getBoundingClientRect().top + _PDF_COMPLET_HAUTEUR_PAGE - _PDF_COMPLET_BAS_RESERVE;
  var colonnes = Array.prototype.filter.call(page.querySelectorAll(':scope > .corps.deux > *, :scope > .fr-grille > .fr-lat, :scope > .ph-grille > .ph-lat > .ph-lat-corps'), function (c) { return c !== flux && !c.contains(flux); });
  var estTitre = function (e) { return e.tagName === 'H3' || e.classList.contains('ph-lh') || e.classList.contains('ph-h') || e.classList.contains('fr-h'); };
  var deplacees = [];
  colonnes.forEach(function (colonne) {
    // Une rubrique = un bloc qui la contient, ou un titre suivi de ses lignes (frises, « Photo »). Le nom, la photo et les coordonnées ne bougent jamais.
    var unites = [], courante = null;
    Array.prototype.forEach.call(colonne.children, function (e) {
      if (e.classList.contains('rub-sec') || e.querySelector('.rub-sec')) { unites.push({ elements: [e], titre: null }); courante = null; }
      else if (estTitre(e)) { courante = { elements: [e], titre: e }; unites.push(courante); }
      else if (courante) { courante.elements.push(e); }
    });
    var sorties = [];
    while (unites.length) {
      var derniere = unites[unites.length - 1].elements;
      if (derniere[derniere.length - 1].getBoundingClientRect().bottom <= limite) { break; }
      var u = unites.pop();
      u.elements.forEach(function (e) { colonne.removeChild(e); });
      sorties.unshift(u);
    }
    deplacees = deplacees.concat(sorties);
  });
  if (!deplacees.length) { return 0; }

  var modele = flux.querySelector('.rub-sec:not(.cplt-rub-profil) > h2, .rub-sec > .rc-barre, :scope > .fr-h, :scope > .ph-h, .rub-sec > h2');
  var apresProfil = (function () {
    var profil = flux.querySelector(':scope > .cplt-rub-profil');
    if (profil) { return profil.nextElementSibling; }
    return Array.prototype.filter.call(flux.children, function (c) { return c.classList.contains('rub-sec') || c.classList.contains('fr-h') || c.classList.contains('ph-h') || !!c.querySelector('.rub-sec'); })[0] || null;
  })();
  deplacees.forEach(function (u) {
    var bloc = doc.createElement('div'); bloc.className = 'rub-sec cplt-deleste';
    var nomRubrique = '';
    if (u.titre) {
      // Titre de colonne (petit, parfois clair) : il prend la forme des titres de la partie large.
      nomRubrique = u.titre.getAttribute('data-rub') || _pdfCompletTexteCourt(u.titre);
      var titre = (modele || u.titre).cloneNode(true);
      Array.prototype.forEach.call(titre.querySelectorAll('svg, img, .cplt-suite, .ctl-exp, .cpm-num'), function (e) { e.parentNode.removeChild(e); });
      Array.prototype.forEach.call([titre].concat(Array.prototype.slice.call(titre.querySelectorAll('*'))), function (e) { e.removeAttribute('data-ed'); e.removeAttribute('data-ed-id'); e.removeAttribute('id'); });
      var porteur = titre; while (porteur.firstElementChild && _pdfCompletTexteCourt(porteur.firstElementChild)) { porteur = porteur.firstElementChild; }
      porteur.textContent = _pdfCompletTexteCourt(u.titre);
      bloc.appendChild(titre);
      var lignes = doc.createElement('div'); lignes.className = 'cplt-lignes';
      u.elements.slice(1).forEach(function (e) { lignes.appendChild(e); });
      bloc.appendChild(lignes);
    } else {
      nomRubrique = _pdfCompletTexteCourt(u.elements[0].querySelector('h2, .rc-barre') || u.elements[0]).slice(0, 60);
      bloc.className = 'cplt-deleste';
      u.elements.forEach(function (e) { bloc.appendChild(e); });
    }
    flux.insertBefore(bloc, /comp[ée]tence/i.test(nomRubrique) ? apresProfil : null);
  });
  return deplacees.length;
}

function _pdfCompletPaginer(conteneur) {
  var sauvegarde = conteneur ? conteneur.innerHTML : '';
  try {
    if (!conteneur) { return false; }
    var page = conteneur.querySelector('.page-a4');
    if (!page) { return false; }
    // Déjà découpé (un second rafraîchissement a laissé la page telle quelle) : le CV est bien en pages, on ne le redécoupe pas.
    if (page.classList.contains('cplt')) { return true; }
    // Le flux : l'endroit dont les enfants sont les blocs à répartir (le corps, la colonne qui porte les expériences, ou la partie principale d'une frise).
    var corps = page.querySelector(':scope > .corps');
    var flux = null, modeleCorps = null;
    if (corps) {
      flux = corps;
      if (corps.classList.contains('deux')) {
        // La colonne des expériences d'abord ; à défaut, celle qui a le plus de lignes (des formations posées à côté ne doivent pas l'emporter).
        var poids = function (c) { return c.querySelectorAll('[data-exp]').length * 1000 + c.querySelectorAll('.item').length; };
        flux = Array.prototype.slice.call(corps.children).reduce(function (m, c) { return !m || poids(c) > poids(m) ? c : m; }, null);
      }
      modeleCorps = corps;
    } else {
      var grille = page.querySelector(':scope > .fr-grille, :scope > .ph-grille');
      flux = grille ? grille.querySelector(':scope > main') : null;
      modeleCorps = flux;
    }
    if (!flux || flux.children.length === 0) { return false; }
    if (!flux.querySelector('.rub-sec, .fr-frise, .ph-frise')) { return false; }

    var doc = page.ownerDocument;
    if (!doc.getElementById('styleComplet')) {
      var st = doc.createElement('style'); st.id = 'styleComplet'; st.textContent = _PDF_COMPLET_CSS; doc.head.appendChild(st);
    }
    var nom = _pdfCompletTexteCourt(page.querySelector('.nom, .ph-nom'));
    var metier = _pdfCompletTexteCourt(page.querySelector('.metier, .ph-metier'));
    if (!nom) {
      var id = (typeof dossier !== 'undefined' && dossier && dossier.identite) || {};
      nom = [id.prenom, id.nom].filter(Boolean).join(' ');
    }
    var coteBande = corps ? (/\bcol-vague-d\b/.test(page.className) ? 'd' : (/\b(col-vague-g|cpm-colonne-g)\b/.test(page.className) ? 'g' : '')) : '';

    // Un modèle fait pour ce document apporte le haut de ses pages suivantes (cvPdfCompletModeles.js) : il remplace les allures communes.
    var modeleSuite = page.querySelector(':scope > template.cpm-suite');
    if (modeleSuite) { page.removeChild(modeleSuite); }
    var allure = modeleSuite ? 'M' : _pdfCompletAllure(page, coteBande);

    if (_pdfCompletProfil(page, flux, doc) && page.style.getPropertyValue('--tete-bas')) {
      var entete = page.querySelector('.tete:not(.tete-hors)');
      if (entete) { page.style.setProperty('--tete-bas', Math.round(entete.getBoundingClientRect().bottom - page.getBoundingClientRect().top) + 'px'); }
    }

    _pdfCompletDelester(page, flux, doc);

    // Un bloc posé en pleine largeur sous les colonnes (« Formations en bas ») n'est pas découpé en pages : s'il dépasse la feuille,
    // il rejoint la fin de la partie qui continue, sinon il serait coupé (vu le 25/12/2026).
    if (corps) {
      var limiteP1 = page.getBoundingClientRect().top + _PDF_COMPLET_HAUTEUR_PAGE - _PDF_COMPLET_BAS_RESERVE;
      Array.prototype.forEach.call(page.querySelectorAll(':scope > .corps ~ .corps-pleine-largeur'), function (pl) {
        if (pl.getBoundingClientRect().bottom <= limiteP1) { return; }
        while (pl.firstElementChild) { flux.appendChild(pl.firstElementChild); }
        pl.parentNode.removeChild(pl);
      });
    }

    var blocs = Array.prototype.slice.call(flux.children);
    blocs.forEach(function (b) { flux.removeChild(b); });
    var pages = [page];
    var fluxPage1 = flux;
    page.classList.add('cplt');
    var pageCourante = page, fluxCourant = flux;

    var limiteBas = function () { return pageCourante.getBoundingClientRect().top + _PDF_COMPLET_HAUTEUR_PAGE - _PDF_COMPLET_BAS_RESERVE + 0.5; };
    var tient = function () { return _pdfCompletBasContenu(fluxCourant) <= limiteBas(); };
    var vide = function () { return fluxCourant.children.length === 0; };
    var nouvellePage = function () {
      var p = page.cloneNode(false);
      var classes = page.className.replace(/\bcplt\b/, ' ');
      if (coteBande) { classes = classes.replace(/\b(col-vague-[gd]|cpm-colonne-g)\b/g, ' ').replace(/\bdeux-col\b/g, ' '); }
      classes = classes.replace(/\bcpm-p1\b/g, ' ');   // décor réservé à la page 1
      p.className = classes.replace(/\s+/g, ' ').trim() + ' cplt';
      p.removeAttribute('id');
      var c = modeleCorps.cloneNode(false);
      c.classList.remove('deux');
      if (coteBande) {
        c.classList.add('cplt-corps-bande-' + coteBande);
        var rappel = doc.createElement('div'); rappel.className = 'cplt-rappel' + (coteBande === 'd' ? ' d' : '');
        rappel.innerHTML = '<b></b><span></span>'; rappel.firstChild.textContent = nom; rappel.lastChild.textContent = metier;
        var bande = doc.createElement('div'); bande.className = 'cplt-bande ' + coteBande;
        bande.innerHTML = '<div class="ini"></div><div class="num"></div>'; bande.firstChild.textContent = _pdfCompletInitiales(nom);
        p.appendChild(bande); p.appendChild(rappel);
      } else if (modeleSuite) {
        var entetePage = doc.importNode(modeleSuite.content, true);
        var valeurs = { nom: nom, metier: metier, ini: _pdfCompletInitiales(nom) };
        Array.prototype.forEach.call(entetePage.querySelectorAll('[data-cpm]'), function (e) { e.textContent = valeurs[e.getAttribute('data-cpm')] || ''; });
        p.appendChild(entetePage);
      } else {
        var haut = doc.createElement('div'); haut.className = 'cplt-haut' + (allure === 'C' ? ' cplt-c' : '');
        haut.innerHTML = '<b></b><span></span>';
        // Allure « Épurée » : le métier rejoint le nom, la droite dira la rubrique de la page (remplie à la fin).
        haut.firstChild.textContent = (allure === 'C' && metier) ? nom + ', ' + metier : nom;
        haut.lastChild.textContent = allure === 'C' ? '' : metier;
        p.appendChild(haut);
        if (!corps) { c.classList.add('cplt-main-suite'); }
      }
      p.appendChild(c);
      pageCourante.parentNode.insertBefore(p, pageCourante.nextSibling);
      pages.push(p); pageCourante = p; fluxCourant = c;
    };

    // Un ensemble fait d'un titre puis de plusieurs expériences : celles qui tiennent restent, les autres passent à la page suivante (au moins une par page, avec le titre).
    var repartir = function (decrit, titre) {
      var restants = decrit.items.slice(), dejaPose = false;
      while (restants.length) {
        var coque = decrit.coque(dejaPose, titre);
        coque.racines.forEach(function (r) { fluxCourant.appendChild(r); });
        var poses = 0;
        while (restants.length) {
          coque.cible.appendChild(restants[0]);
          if (tient()) { restants.shift(); poses++; continue; }
          var neuve = poses === 0 && fluxCourant.children.length === coque.racines.length;
          coque.cible.removeChild(restants[0]);
          var libre = limiteBas() - _pdfCompletBasContenu(fluxCourant);
          coque.cible.appendChild(restants[0]);
          // Couper seulement quand c'est nécessaire : une expérience plus longue qu'une page, ou un grand blanc en bas si elle partait entière.
          if (neuve || libre > _PDF_COMPLET_VIDE_MAX) {
            var suite = _pdfCompletCouper(restants[0], tient, doc);
            if (suite) { restants[0] = suite; poses++; break; }
          }
          if (neuve) {
            // Page neuve, expérience trop longue et impossible à couper : on la garde quand même (le contrôle final décidera).
            restants.shift(); poses++; continue;
          }
          coque.cible.removeChild(restants[0]);
          break;
        }
        if (poses === 0) {
          // Rien ne tient sur cette page-ci (titre compris) : tout recommence sur la suivante.
          coque.racines.forEach(function (r) { fluxCourant.removeChild(r); });
          nouvellePage();
          continue;
        }
        dejaPose = true;
        if (restants.length) { nouvellePage(); }
      }
    };

    // Un titre de frise et sa liste vont ensemble : on les traite comme un seul ensemble.
    var estTitreFrise = function (b) { return b.classList.contains('fr-h') || b.classList.contains('ph-h'); };
    var estListeFrise = function (b) { return b.classList.contains('fr-frise') || b.classList.contains('ph-frise'); };
    for (var k = 0; k < blocs.length; k++) {
      var bloc = blocs[k], titre = null;
      // Un intertitre de modèle (« cpm-chapeau ») ne reste jamais seul en bas de page : il suit le bloc d'après.
      if (blocs[k + 1] && ((estTitreFrise(bloc) && estListeFrise(blocs[k + 1])) || bloc.classList.contains('cpm-chapeau'))) { titre = bloc; k++; bloc = blocs[k]; }
      var posesTout = function () {
        if (titre) { fluxCourant.appendChild(titre); }
        fluxCourant.appendChild(bloc);
        return tient();
      };
      if (posesTout()) { continue; }
      // Un pur décor de fin (code-barres du ticket) n'ouvre jamais une page à lui seul : s'il ne tient pas, il disparaît.
      if (bloc.classList.contains('cpm-decor')) { fluxCourant.removeChild(bloc); if (titre) { fluxCourant.removeChild(titre); } continue; }
      // Une rubrique courte qui n'est pas le parcours (formations, langues...) ne se partage pas entre deux pages : elle passe entière à la suivante.
      var courte = !titre && !bloc.querySelector('[data-exp]') && bloc.getBoundingClientRect().height <= _PDF_COMPLET_VIDE_MAX;
      fluxCourant.removeChild(bloc); if (titre) { fluxCourant.removeChild(titre); }
      var decrit = courte ? null : _pdfCompletDecomposer(bloc, null, doc);
      if (decrit) { repartir(decrit, titre); continue; }
      if (!vide()) { nouvellePage(); }
      if (titre) { fluxCourant.appendChild(titre); }
      fluxCourant.appendChild(bloc);
    }

    // Contrôle final : rien ne doit dépasser en bas d'une page (le contenu serait coupé). Sinon, le CV reste d'un seul tenant.
    var depasse = pages.some(function (p, i) {
      var f = (i === 0) ? fluxPage1 : p.querySelector(':scope > .corps, :scope > .cplt-main-suite');
      return !f || f.lastElementChild && f.lastElementChild.getBoundingClientRect().bottom > p.getBoundingClientRect().top + _PDF_COMPLET_HAUTEUR_PAGE - 24;
    });
    if (depasse) { conteneur.innerHTML = sauvegarde; return false; }

    // Les couleurs de texte calculées avant le découpage (blanc sur la forme ou la colonne de la première feuille) ne valent pas sur les feuilles suivantes :
    // des missions sortaient blanches sur le papier blanc (forme « L mince », vu le 25/12). On les retire, puis la lisibilité est revue sur le vrai fond.
    pages.slice(1).forEach(function (p) {
      if (p.querySelector('.compo-z')) { return; }
      Array.prototype.forEach.call(p.querySelectorAll('[data-compo-c], [data-compo-p], [data-lisib]'), function (e) {
        if (e.hasAttribute('data-compo-p')) { e.style.removeProperty('background'); e.removeAttribute('data-compo-p'); }
        if (e.hasAttribute('data-compo-c') || e.hasAttribute('data-lisib')) { e.style.removeProperty('color'); e.style.removeProperty('-webkit-text-fill-color'); }
        e.removeAttribute('data-compo-c'); e.removeAttribute('data-lisib'); e.classList.remove('compo-puce');
      });
      try { if (typeof _lisibiliteGarder === 'function') { _lisibiliteGarder(p); } } catch (errLisib) { /* le garde-fou de lisibilité est un plus */ }
    });

    // Pieds de page : nom et « 1 sur 3 », sur toutes les pages ; le numéro est aussi dans la fine bande.
    var rPage1 = page.getBoundingClientRect(), rFlux = fluxPage1.getBoundingClientRect();
    pages.forEach(function (p, i) {
      if (pages.length < 2) { return; }   // un CV qui tient sur une feuille n'a pas besoin de « 1 sur 1 »
      var pied = doc.createElement('div'); pied.className = 'cplt-pied' + ((coteBande && i > 0) ? ' bande-' + coteBande : '');
      if (allure === 'C') { pied.className += ' cplt-c'; }
      pied.innerHTML = '<b></b><span></span>';
      pied.firstChild.textContent = nom; pied.lastChild.textContent = 'Page ' + (i + 1) + ' sur ' + pages.length;
      // Page 1 d'un modèle à colonne colorée : le pied de page se met sous le texte, pas sur la colonne.
      if (i === 0) {
        // On s'aligne sur le texte, pas sur le bord de la colonne.
        var marges = doc.defaultView.getComputedStyle(fluxPage1);
        var aGauche = rFlux.left - rPage1.left + (parseFloat(marges.paddingLeft) || 0), aDroite = rPage1.right - rFlux.right + (parseFloat(marges.paddingRight) || 0);
        if (aGauche > 60 || allure === 'C') { pied.style.left = Math.round(aGauche) + 'px'; }
        if (aDroite > 60 || allure === 'C') { pied.style.right = Math.round(aDroite) + 'px'; }
        // Certains modèles écrivent les expériences SUR la colonne colorée : le pied de page prend alors la couleur de ce texte, sinon il est illisible.
        var coteTexte = (rFlux.left + rFlux.width / 2 > rPage1.left + rPage1.width / 2) ? 'd' : 'g';
        var repere = fluxPage1.querySelector('.item');
        if (coteBande && coteTexte === coteBande && repere) {
          var teinte = doc.defaultView.getComputedStyle(repere).color;
          pied.style.color = teinte; pied.style.borderTopColor = teinte;
          Array.prototype.forEach.call(pied.children, function (e) { e.style.color = teinte; });
        }
      }
      p.appendChild(pied);
      // Allure « Épurée », pages suivantes : le filet du haut et le pied de page s'alignent sur le texte, et la droite annonce la première rubrique de la page.
      var haut = p.querySelector('.cplt-haut.cplt-c');
      if (haut) {
        var zone = p.querySelector(':scope > .corps, :scope > .cplt-main-suite'), rp = p.getBoundingClientRect(), rz = zone.getBoundingClientRect(), mz = doc.defaultView.getComputedStyle(zone);
        var g = Math.round(rz.left - rp.left + (parseFloat(mz.paddingLeft) || 0)), d = Math.round(rp.right - rz.right + (parseFloat(mz.paddingRight) || 0));
        haut.style.marginLeft = g + 'px'; haut.style.marginRight = d + 'px';
        pied.style.left = g + 'px'; pied.style.right = d + 'px';
        var titrePage = zone.querySelector('.rub-sec > h2, .rc-barre, .fr-h, .ph-h');
        if (titrePage) {
          var copieTitre = titrePage.cloneNode(true);
          Array.prototype.forEach.call(copieTitre.querySelectorAll('.cplt-suite, .ctl-exp'), function (e) { e.parentNode.removeChild(e); });
          haut.lastChild.textContent = _pdfCompletTexteCourt(copieTitre);
        }
      }
      // Les deux traits de part et d'autre du numéro : de vrais petits rectangles (le Word les reprend tels quels).
      if (allure === 'C') {
        var rf = p.getBoundingClientRect(), rpd = pied.getBoundingClientRect(), r1 = pied.firstChild.getBoundingClientRect(), r2 = pied.lastChild.getBoundingClientRect();
        [[rpd.left, r1.left - 14], [r2.right + 14, rpd.right]].forEach(function (x) {
          if (x[1] - x[0] < 8) { return; }
          var filet = doc.createElement('div'); filet.className = 'cplt-filet';
          filet.style.left = Math.round(x[0] - rf.left) + 'px'; filet.style.width = Math.round(x[1] - x[0]) + 'px'; filet.style.top = Math.round((r1.top + r1.bottom) / 2 - rf.top) + 'px';
          p.appendChild(filet);
        });
      }
      var num = p.querySelector('.cplt-bande .num'); if (num) { num.textContent = String(i + 1); }
    });
    return true;
  } catch (e) {
    // Un imprévu en cours de route : le CV revient tel qu'il était (d'un seul tenant), jamais à moitié découpé.
    try { conteneur.innerHTML = sauvegarde; } catch (e2) { /* rien de plus à faire */ }
    if (typeof window !== 'undefined') { window.__cpltErreur = String(e && e.message || e); }
    return false;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { _pdfCompletPaginer: _pdfCompletPaginer, _pdfCompletInitiales: _pdfCompletInitiales, _pdfCompletEstFonce: _pdfCompletEstFonce, _PDF_COMPLET_HAUTEUR_PAGE: _PDF_COMPLET_HAUTEUR_PAGE };
}
