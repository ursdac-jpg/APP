/* ============================================================
   modules/au-quotidien/index.js -- la fiche métier « Au quotidien » (consigne 1070,
   maquette docs/MAQUETTE_AU_QUOTIDIEN_METIERS_2026-12-24.html).
   Ce fichier dessine les blocs ; js/app.js (ficheMetierCorpsHTML) les range avec les blocs communs de la fiche.
   Données : la fiche du ROME (data/rome/) et data/contextesRome.js, chargées à la demande.
   Fermé au public tant que AU_QUOTIDIEN_OUVERT est faux : visible seulement sur l'ordinateur de travail.
   ============================================================ */
var AU_QUOTIDIEN_OUVERT = false;
function auQuotidienOuvert() {
  if (AU_QUOTIDIEN_OUVERT) { return true; }
  try { return typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\]|[^.]+\.localhost)$/.test(String(location.hostname || '')); } catch (e) { return false; }
}
function aqCharger(rappel, code) { _chargerScriptUneFois('data/contextesRome.js', function () { _chargerScriptUneFois('data/chiffresMetiers.js', function () { _chargerScriptUneFois('data/formationMetiers.js', function () { _chargerScriptUneFois('data/departements.js', function () { _chargerScriptUneFois('data/secteursEmploi.js', function () { _chargerScriptUneFois('data/territoireMetiers.js', function () { _chargerScriptUneFois('data/textesMetiers.js', function () { if (code) { _chargerScriptUneFois('data/textesMetiers/' + code.charAt(0) + '.js', function () { rappel(); }); } else { rappel(); } }); }); }); }); }); }); }); }

// Avis donnés sur les lignes, par code de métier : 'oui', 'voir' ou 'non'. Ils durent le temps de la visite ;
// « Garder mes avis » note le métier (code -> nom) pour qu'ils partent sur la disquette.
var _aqAvis = {}, _aqGardes = {};
var _aqCourant = null;   // métier de la fiche affichée : { code, nom, Q }
// « Demander à l’assistant en ligne » : les choix durent le temps de la visite (jamais sur la disquette).
var _aqDemande = _aqDemandeVide();
var _aqCommunes = {};   // communes par département, lues une fois (fichiers de « Mon territoire »)
function _aqDemandeVide() { return { choix: {}, libres: {}, dep: '', lieu: '', rayon: '', copie: null }; }
function aqReinitialiser() { _aqAvis = {}; _aqGardes = {}; _aqDemande = _aqDemandeVide(); _aqDepVu = ''; _aqOffresFrance = false; }
function aqExporterEtatPourSauvegarde() { return aqEtatAExporter(_aqAvis, _aqGardes); }
function aqRestaurerEtatDepuisSauvegarde(brut) { var etat = aqEtatDepuisFichier(brut); _aqAvis = etat.avis; _aqGardes = etat.gardes; }
var AQ_ANNUAIRE_REGLEMENTE = 'https://www.inpi.fr/annuaire-activites-et-professions';
var AQ_REPONSES = [['oui', 'Ça me va', 'bi-check2'], ['voir', 'À vérifier', 'bi-question-lg'], ['non', 'Pas pour moi', 'bi-x-lg']];
var AQ_AVIS_QUESTION = { voir: 'À vérifier', non: 'Pas pour moi' };
var AQ_GROUPES = [
  { cle: 'taches', titre: 'Les tâches', icone: 'bi-tools', manque: 'France Travail ne détaille pas les tâches de ce métier.' },
  { cle: 'publics', titre: 'Les personnes rencontrées', icone: 'bi-people', manque: 'France Travail n’indique pas avec qui ce métier travaille.' },
  { cle: 'lieux', titre: 'Les lieux', icone: 'bi-geo-alt', manque: 'France Travail n’indique pas où ce métier s’exerce.' },
  { cle: 'horaires', titre: 'Les horaires', icone: 'bi-clock', manque: 'France Travail n’indique pas les horaires de ce métier.' },
  { cle: 'conditions', titre: 'Les conditions de travail', icone: 'bi-shield-check', manque: 'France Travail n’indique pas de condition de travail particulière.' }
];
// Les deux mots expliqués sur place ; la page complète est dans le Lexique.
var AQ_MOTS = {
  reglemente: { icone: 'bi-patch-check', fiche: 'profession-reglementee', court: 'Un métier encadré par la loi : pour l’exercer, il faut une autorisation, un diplôme ou une formation précise.' },
  avenir: { icone: 'bi-graph-up-arrow', fiche: 'metier-d-avenir', court: 'Un métier qui bouge avec l’écologie, le numérique ou le vieillissement de la population. Ce n’est pas une promesse d’embauche.' },
  // Le montant n'est pas recopié ici : il est tenu à jour dans la fiche du Lexique.
  smic: { icone: 'bi-shield-check', fiche: 'smic', court: 'À temps plein, aucun salaire ne peut être plus bas que le Smic du moment, même si un chiffre affiché ici est plus bas : ces relevés datent un peu.' }
};

function _aqE(t) { return echapperAttribut(t); }
function _aqIcone(n) { return '<i class="bi ' + n + '" aria-hidden="true"></i>'; }
function _aqListe(l) { return '<ul class="aq-liste">' + l.map(function (t) { return '<li>' + _aqE(t) + '</li>'; }).join('') + '</ul>'; }
function _aqDemander(texte) { return '<div class="aq-demander">' + _aqIcone('bi-chat-square-text') + '<div><b>À demander à un professionnel</b>' + texte + '</div></div>'; }
function _aqPartie(titre, icone) { return '<h3 class="aq-partie">' + _aqIcone(icone) + titre + '</h3>'; }
function _aqPlus(titre, corps) { return '<details class="aq-plus"><summary>' + titre + '</summary>' + corps + '</details>'; }
function _aqMot(cle, texte) {
  return '<button type="button" class="aq-mot" data-aq-mot="' + cle + '" aria-expanded="false">' + _aqIcone(AQ_MOTS[cle].icone) + ' ' + texte + ' ' + _aqIcone('bi-info-circle') + '</button>';
}
function _aqEnveloppe(html) { return '<div class="aq">' + html + '</div>'; }

/* ---------------- 1. Le métier en bref ---------------- */
// Les phrases simples écrites pour ce métier, ou null (data/textesMetiers/ ; deux fiches peuvent porter le même code : le nom doit être le même).
function _aqTextes(fiche) {
  var t = typeof TEXTES_METIERS !== 'undefined' && fiche && TEXTES_METIERS[fiche.rome];
  return t && t.nom === fiche.nom ? t : null;
}
function _aqBref(fiche, f, D, Q) {
  var textes = _aqTextes(fiche);
  var officiel = String(f.d || '').split('\n').filter(function (p) { return p.trim(); }).map(function (p) { return '<p class="aq-intro">' + _aqE(p) + '</p>'; }).join('');
  var h = officiel;
  if (textes) {
    h = (textes.r ? '<p class="aq-note">' + _aqIcone('bi-exclamation-triangle') + ' ' + _aqE(textes.r) + '</p>' : '') +
      textes.b.map(function (p) { return '<p class="aq-intro">' + _aqE(p) + '</p>'; }).join('') + (officiel ? _aqPlus('Voir le texte officiel de France Travail', officiel) : '');
  }
  if (!h && D.missions.length) { h = _aqListe(D.missions); }
  if (fiche.secteur) { h += '<p class="aq-intro">Ce métier fait partie du secteur « ' + _aqE(fiche.secteur) + ' ».</p>'; }
  var puces = '';
  if (f.r) { puces += '<li>' + _aqMot('reglemente', 'Métier réglementé') + '</li>'; }
  if (Q.avenir.length) { puces += '<li>' + _aqMot('avenir', 'Métier d’avenir : ' + Q.avenir.join(', ')) + '</li>'; }
  if (Q.cadre) { puces += '<li class="aq-puce">' + _aqIcone('bi-briefcase') + ' Poste de cadre</li>'; }
  if (puces) { h += '<ul class="aq-puces">' + puces + '</ul><div class="aq-zone-bulle"></div>'; }
  if (Q.envies.length) {
    h += _aqPartie('France Travail range ce métier parmi ces envies', 'bi-hand-thumbs-up') + '<ul class="aq-pastilles">' + Q.envies.map(function (t) { return '<li>' + _aqE(t) + '</li>'; }).join('') + '</ul>';
  }
  var parcoureo = (typeof RESSOURCES_NATIONALES !== 'undefined') ? RESSOURCES_NATIONALES.filter(function (r) { return r.id === 'explorer'; })[0] : null;
  if (parcoureo) {
    h += _aqPartie('Découvrir ce métier autrement', 'bi-compass') + '<p class="mb-1">Parcouréo présente les métiers. Pour y entrer, il faut un code d’inscription : demandez-le à votre conseiller.</p>' +
      '<div class="aq-actions">' + boutonExterneHtml(parcoureo.url, 'Ouvrir Parcouréo') + '</div>';
  }
  return _aqEnveloppe(h + '<p class="aq-source">' + _aqIcone('bi-info-circle') + ' D’où viennent ces informations : France Travail (description, accès, tâches et conditions de ce métier). Selon les employeurs, cela peut varier.</p>');
}

/* ---------------- 2. Comment y accéder ---------------- */
// Retour à l'emploi après une formation (data/formationMetiers.js, généré) : par domaine de formation, jamais pour le seul métier.
function _aqApresFormation(code) {
  var F = typeof FORMATION_METIERS !== 'undefined' ? FORMATION_METIERS : null, champs = F && F.parCode[code];
  if (!champs) { return ''; }
  var carte = function (c) { return [F.domaines[c][1] + '\u00a0%', 'domaine « ' + _aqE(F.domaines[c][0]) + ' »']; };
  var reste = champs.slice(3);
  return _aqPartie('Après une formation : combien trouvent un emploi ?', 'bi-person-workspace') +
    _aqCartes(champs.slice(0, 3).map(carte).concat([[F.ensemble + '\u00a0%', 'toutes les formations']])) +
    (reste.length ? _aqPlus('Voir les autres domaines (' + reste.length + ')', _aqCartes(reste.map(carte))) : '') +
    '<p class="fm-aide">Part des demandeurs d’emploi qui ont eu un emploi d’au moins un mois dans les 6 mois après leur formation. Ce chiffre vaut pour tout le domaine de formation, pas pour ce seul métier, et ce n’est pas une promesse d’embauche.</p>' +
    '<p class="fm-aide">France entière, chiffres de France Travail du ' + _aqTrimestre(F.periode) + '. Les domaines sont ceux que France Travail rattache à ce métier.</p>';
}
function _aqAcces(f, D, code) {
  var A = aqDecouperAcces(D.acces);
  function partie(titre, icone, l) { return l.length ? _aqPartie(titre, icone) + l.map(function (t) { return '<div class="aq-acces">' + _aqE(t) + '</div>'; }).join('') : ''; }
  var h = partie('La formation ou le diplôme', 'bi-mortarboard', A.formation) + partie('Les conditions à remplir', 'bi-card-checklist', A.conditions);
  if (!h) { h = _aqDemander('France Travail n’indique pas comment accéder à ce métier.'); }
  // Métier réglementé : un encadré et l'annuaire officiel (consigne 1074). Les conditions précises, métier par métier, viendront par lots vérifiés.
  h += f.r
    ? '<div class="aq-reglemente"><p class="aq-encadre">' + _aqIcone('bi-patch-check') + ' <span><b>Métier réglementé.</b> La loi fixe des conditions pour l’exercer. Vérifiez-les avant de vous lancer.</span></p>' +
      '<div class="aq-actions">' + boutonExterneHtml(AQ_ANNUAIRE_REGLEMENTE, 'Ouvrir l’annuaire officiel (INPI)') + _aqMot('reglemente', 'Métier réglementé : ce que cela veut dire') + '</div>' +
      '<div class="aq-zone-bulle"></div><p class="fm-aide mt-1">Dans l’annuaire, cherchez le nom du métier. S’il n’y est pas, demandez à votre conseiller qui fixe les règles.</p></div>'
    : '<p class="mt-2">France Travail ne classe pas ce métier comme réglementé.</p>';
  return _aqEnveloppe(h + _aqApresFormation(code));
}

/* ---------------- 3. Au quotidien ---------------- */
function _aqNoteAvis(r, famille) {
  return AQ_AVIS_QUESTION[r] ? '<span class="aq-suite">' + _aqIcone('bi-arrow-return-right') + ' Question ajoutée dans « ' + aqTitreQuestions(famille) + ' ».</span>' : '';
}
function _aqLigne(code, cle, i, ligne, marques) {
  var id = cle + '|' + ligne.t, r = (_aqAvis[code] || {})[id] || '';
  function porte(liste) { return ligne.c && liste.some(function (m) { return m.id === ligne.c; }); }
  var note = porte(marques.difficile) ? '<span class="aq-note">' + _aqIcone('bi-exclamation-triangle') + ' Vous l’avez marqué difficile</span>'
    : (porte(marques.facile) ? '<span class="aq-note aq-note-facile">' + _aqIcone('bi-check2') + ' Vous l’avez marqué facile</span>' : '');
  return '<div class="aq-ligne' + (r ? ' r-' + r : '') + '" data-aq-id="' + _aqE(id) + '"><span class="aq-num">' + (i + 1) + '</span><div class="aq-texte">' + _aqE(ligne.t) + note + _aqNoteAvis(r, id.split('|')[0]) + '</div><div class="aq-choix">' +
    AQ_REPONSES.map(function (x) { return '<button type="button" class="btn btn-sm btn-outline-secondary" data-aq-avis="' + x[0] + '" aria-pressed="' + (r === x[0]) + '">' + _aqIcone(x[2]) + ' ' + x[1] + '</button>'; }).join('') +
    '</div></div>';
}
function _aqCategorie(cle, icone, titre, nombre, corps) {
  return '<section class="aq-cat aq-cat-' + cle + '"><h3>' + _aqIcone(icone) + titre + (nombre ? '<span class="aq-cat-nb">' + nombre + '</span>' : '') + '</h3><div class="aq-cat-corps">' + corps + '</div></section>';
}
function _aqJournees(fiche, D, Q) {
  var marques = (typeof pmfConditionsMarquees === 'function') ? pmfConditionsMarquees(fiche) : { facile: [], difficile: [] };
  var textes = _aqTextes(fiche);
  var sans = aqMarquesSansLigne(marques, Q.publics.concat(Q.lieux, Q.horaires, Q.conditions));
  var h = '<p class="aq-intro">Voici de quoi les journées sont faites : les tâches, les personnes, les lieux, les horaires et les conditions. Sur chaque ligne, vous pouvez donner votre avis. Rien n’est obligatoire.</p>' +
    '<div class="aq-legende">' + _aqIcone('bi-info-circle') + ' <b>À quoi servent ces trois boutons ?</b><ul class="aq-liste">' +
    '<li><b>Ça me va</b> : ce point vous convient. Aucune question.</li>' +
    '<li><b>À vérifier</b> : vous voulez en savoir plus. Une question est ajoutée.</li>' +
    '<li><b>Pas pour moi</b> : ce point vous gêne. La question demande si tous les postes sont ainsi. Aucun métier n’est retiré.</li></ul>' +
    'La question va dans votre enquête métier et dans la demande pour l’assistant en ligne, tout en bas. Rien n’est envoyé tout seul.</div>' +
    _aqDemander('France Travail ne raconte pas une journée heure par heure. C’est la première question de votre enquête métier.');
  AQ_GROUPES.forEach(function (g) {
    var l = Q[g.cle];
    var corps = l.length ? l.map(function (ligne, i) {
      return (ligne.g && (!i || l[i - 1].g !== ligne.g) ? '<p class="aq-famille">' + _aqE(ligne.g) + '</p>' : '') + _aqLigne(fiche.rome, g.cle, i, ligne, marques);
    }).join('') : _aqDemander(g.manque);
    if (g.cle === 'taches' && (D.coeur.length || D.autres.length)) {
      corps += _aqPlus('Voir les ' + D.nb + ' tâches en détail', D.coeur.concat(D.autres).map(function (x) { return '<p class="aq-famille">' + _aqE(x.titre) + '</p>' + _aqListe(x.items); }).join(''));
    }
    if (g.cle === 'conditions') {
      if (sans.difficile.length) { corps += '<p class="aq-note">' + _aqIcone('bi-exclamation-triangle') + ' Vous avez aussi marqué difficile : ' + _aqE(sans.difficile.join(' ; ')) + '.</p>'; }
      if (sans.facile.length) { corps += '<p class="aq-note aq-note-facile">' + _aqIcone('bi-check2') + ' Vous avez aussi marqué facile : ' + _aqE(sans.facile.join(' ; ')) + '.</p>'; }
    }
    h += _aqCategorie(g.cle, g.icone, g.titre, l.length, corps);
  });
  if (D.savoirs.length) {
    h += _aqCategorie('savoirs', 'bi-book', 'Les outils et ce qu’il faut connaître', 0, (textes && textes.q ? '<p class="aq-intro">' + _aqE(textes.q) + '</p>' : '') + D.savoirs.map(function (x) {
      var reste = x.items.slice(5);
      return '<p class="aq-famille">' + _aqE(x.titre) + '</p>' + _aqListe(x.items.slice(0, 5)) + (reste.length ? _aqPlus('Voir la suite (' + reste.length + ')', _aqListe(reste)) : '');
    }).join(''));
  }
  return '<div class="aq" data-aq-code="' + _aqE(fiche.rome) + '">' + h + '</div>';
}

/* ---------------- 4. Salaire et emploi, 5. Évoluer ---------------- */
function _aqNombre(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
// Chiffres de France Travail, France entière, salaires bruts (data/chiffresMetiers.js, généré).
function _aqChiffres(code) { return (typeof CHIFFRES_METIERS !== 'undefined' && CHIFFRES_METIERS.parCode[code]) || null; }
function _aqUnSalaire(code) { var c = _aqChiffres(code); return !!(c && (c.p || (c.o && c.o[1]))); }
var AQ_DIFFICULTE = ['Très faible', 'Faible', 'Moyenne', 'Élevée', 'Très élevée'];
var AQ_AGES = ['Moins de 35 ans', '35 ans et plus', 'Tous âges'];
// Espace insécable : le signe € ne part jamais seul à la ligne sur téléphone.
function _aqEuros(n) { return _aqNombre(n).replace(/ /g, '\u00a0') + '\u00a0€'; }
function _aqTrimestre(p) { var m = /^(\d{4})T([1-4])$/.exec(p || ''); return m ? (m[2] === '1' ? '1er' : m[2] + 'e') + ' trimestre ' + m[1] : String(p || ''); }
function _aqCartes(liste) {
  return '<div class="aq-chiffres">' + liste.map(function (x) { return '<div class="aq-chiffre"><strong>' + x[0] + '</strong>' + x[1] + '</div>'; }).join('') + '</div>';
}
// Un métier peut relever de plusieurs familles (selon le niveau du poste) : trois sont montrées, les autres repliées.
function _aqEnPoste(p) {
  var nom = function (x) { return CHIFFRES_METIERS.familles[x[0]]; };
  var ages = function (x) { return AQ_AGES.map(function (t, i) { return [x[i + 1], t]; }).filter(function (c) { return c[0]; }); };
  var explication = 'Salaire brut par mois « du milieu », à temps plein : la moitié des personnes gagne moins, l’autre moitié gagne plus. Chiffres de ' + CHIFFRES_METIERS.poste;
  if (p.length === 1) {
    return _aqCartes(ages(p[0]).map(function (c) { return [_aqEuros(c[0]), c[1]]; })) +
      '<p class="fm-aide">' + explication + ' pour le groupe « ' + _aqE(nom(p[0])) + ' ».</p>';
  }
  var ligne = function (x) {
    var tous = x[3], detail = ages(x).filter(function (c) { return c[1] !== 'Tous âges'; });
    return '<li><b>' + _aqE(nom(x)) + '</b>' + (tous ? ' : <b>' + _aqEuros(tous) + '</b>' : '') +
      (detail.length ? '<br><small>' + detail.map(function (c) { return c[1].toLowerCase() + ' : ' + _aqEuros(c[0]); }).join(' ; ') + '</small>' : '') + '</li>';
  };
  var reste = p.slice(3);
  return '<p class="mb-1">Le salaire change selon le niveau du poste :</p><ul class="aq-liste">' + p.slice(0, 3).map(ligne).join('') + '</ul>' +
    (reste.length ? _aqPlus('Voir la suite (' + reste.length + ')', '<ul class="aq-liste">' + reste.map(ligne).join('') + '</ul>') : '') +
    '<p class="fm-aide">' + explication + '.</p>';
}
function _aqChiffresFiche(code) {
  var c = _aqChiffres(code), h = '', sources = [], cartes = [];
  if (!c) { return ''; }
  var D = CHIFFRES_METIERS;
  if (c.o && c.o[1]) {
    h += '<div class="aq-salaire">Salaire proposé dans les offres<strong>de ' + _aqEuros(c.o[1]) + ' à ' + _aqEuros(c.o[2]) + '</strong>brut par mois, pour 8 offres sur 10</div>';
  }
  if (c.p) {
    h += _aqPartie('Salaire des personnes en poste', 'bi-bar-chart') + _aqEnPoste(c.p);
    sources.push('salaires en poste de ' + D.poste + ' (Insee)');
  }
  if (h) {
    h += '<p class="fm-aide">« Brut » veut dire avant les cotisations : la somme reçue est plus basse.</p>' +
      '<div class="aq-actions">' + _aqMot('smic', 'Jamais moins que le Smic') + '</div><div class="aq-zone-bulle"></div>';
  }
  if (c.o && c.o[0]) { cartes.push([_aqNombre(c.o[0]), 'offres au ' + _aqTrimestre(D.offres)]); }
  if (c.o) { sources.push('offres du ' + _aqTrimestre(D.offres)); }
  if (c.t) {
    cartes.push([AQ_DIFFICULTE[c.t - 1], 'difficulté des employeurs à recruter']);
    sources.push('difficulté à recruter de ' + D.tension);
  }
  if (cartes.length) {
    h += _aqPartie('Offres et recrutement', 'bi-briefcase') + _aqCartes(cartes) +
      (c.t ? '<p class="fm-aide">Quand la difficulté est élevée, les employeurs peinent à trouver. Ce n’est pas une promesse d’embauche.</p>' : '');
  }
  return h ? h + '<p class="fm-aide">France entière, chiffres de France Travail relevés le ' + D.releve.split('-').reverse().join('/') + ' : ' + sources.join(' ; ') + '.</p>' : '';
}
// Les endroits où ce métier s’exerce (data/secteursEmploi.js, généré du ROME) : des possibilités, pas des offres du moment.
function _aqQuiEmploie(code) {
  var S = typeof SECTEURS_EMPLOI !== 'undefined' ? SECTEURS_EMPLOI : null, e = S && S.parCode[code];
  if (!e || !e.t.length) { return ''; }
  return _aqPartie('Qui emploie ce métier ?', 'bi-building') +
    '<ul class="aq-pastilles">' + e.t.map(function (c) { return '<li>' + _aqE(S.types[c]) + '</li>'; }).join('') + '</ul>' +
    (e.s.length ? '<p class="fm-aide">' + (e.s.length > 1 ? 'Secteurs' : 'Secteur') + ' d’activité : ' + e.s.map(function (i) { return '« ' + _aqE(S.secteurs[i]) + ' »'; }).join(', ') + '.</p>' : '') +
    '<p class="fm-aide">Ce sont les endroits où France Travail place ce métier, pas des offres du moment. Ils peuvent vous donner des idées pour une immersion ou une enquête métier.</p>';
}
// Un seul département à la fois (consigne 1091 : deux côte à côte semblaient en compétition), à côté de la Nouvelle-Aquitaine et de la France.
// Chiffres : data/territoireMetiers.js (généré). Sans chiffre fiable, la case n’existe pas. [nom, « en … », code] ; l’ordre est celui des données.
var AQ_TERRITOIRES = [['Dordogne', 'en Dordogne', '24'], ['Haute-Vienne', 'en Haute-Vienne', '87']];
var _aqDepVu = '';   // département regardé sur la fiche pendant la visite ; vide : celui que la personne a déjà donné à l’application
var _aqOffresFrance = false;   // « Toute la France » choisi pour les boutons d’offres de la liste des noms (fiche métier)
function _aqDepChoisi() {
  var d = _aqDepVu || (typeof departementRessourcesMemorise === 'function' ? departementRessourcesMemorise() : '') || '';
  return AQ_TERRITOIRES.filter(function (t) { return t[2] === d; })[0] || null;
}
function _aqBoutonsDepartement(t) {
  return '<div class="aq-departement"><p class="mb-1">' + _aqIcone('bi-geo-alt') + ' <b>' + (t ? 'Les chiffres de quel département ?' : 'Choisissez un département pour voir ses chiffres') + '</b></p><div class="aq-choix-departement">' +
    AQ_TERRITOIRES.map(function (x) {
      var oui = !!t && t[2] === x[2];
      return '<button type="button" class="btn btn-sm ' + (oui ? 'btn-primary' : 'btn-outline-primary') + '" data-aq-departement="' + x[2] + '" aria-pressed="' + oui + '">' + x[0] + ' (' + x[2] + ')</button>';
    }).join('') + '</div></div>';
}
// Le choix sert à toute la fiche (et à la demande pour l’assistant). Il n’est retenu par l’application que si elle n’en avait aucun :
// regarder le département voisin ne change pas les ressources locales de la personne.
function aqRetenirDepartement(code) {
  _aqDepVu = code;
  _aqOffresFrance = false;
  if (typeof departementRessourcesMemorise === 'function' && !departementRessourcesMemorise()) { memoriserDepartementRessources(code); }
  if (typeof document === 'undefined') { return; }
  document.querySelectorAll('[data-aq-territoire]').forEach(function (zone) { zone.innerHTML = _aqTerritoireCorps(zone.getAttribute('data-aq-territoire')); });
}
function _aqChoisirDepartement(bouton) {
  var code = bouton.getAttribute('data-aq-departement'), zone = bouton.closest('[data-aq-territoire]');
  aqRetenirDepartement(code);
  if (typeof fmMajNomsOffres === 'function') { fmMajNomsOffres(); }   // les boutons d’offres de la liste des noms suivent le même département
  var neuf = zone && zone.querySelector('[data-aq-departement="' + code + '"]');
  if (neuf) { neuf.focus(); }
}
var AQ_REGION = 'en Nouvelle-Aquitaine';
// Les 12 mois qui finissent avec le trimestre : « de juillet 2025 à juin 2026 » pour 2026T2.
function _aqDouzeMois(p) {
  var m = /^(\d{4})T([1-4])$/.exec(p || ''), mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  if (!m) { return ''; }
  var fin = 3 * Number(m[2]) - 1, debut = (fin + 1) % 12, annee = Number(m[1]);
  return 'de ' + mois[debut] + ' ' + (debut ? annee - 1 : annee) + ' à ' + mois[fin] + ' ' + annee;
}
function _aqOffresNombre(n) { return n ? _aqNombre(n) : 'Moins de 10'; }
function _aqTerritoireFiche(code) {
  var h = _aqTerritoireCorps(code);
  return h ? '<div class="aq-territoire" data-aq-territoire="' + _aqE(code) + '">' + h + '</div>' : '';
}
function _aqTerritoireCorps(code) {
  var T = typeof TERRITOIRE_METIERS !== 'undefined' ? TERRITOIRE_METIERS : null, e = T && T.parCode[code];
  if (!e) { return ''; }
  var h = '', sources = [], r = e.r || [], o = e.o || [], d = e.d || [];
  var sur100 = function (n) { return n + ' sur 100'; }, connu = function (n) { return n !== null && n !== undefined; };
  var t = _aqDepChoisi(), i = t ? AQ_TERRITOIRES.indexOf(t) : -1;
  var lieux = (t ? [[r[2 + i], t[1]]] : []).concat([[r[1], AQ_REGION], [r[0], 'en France']]);
  var retours = lieux.filter(function (x) { return connu(x[0]); });
  if (retours.length) {
    var ensemble = (t ? [[T.ensemble[2 + i], t[1]]] : []).concat([[T.ensemble[0], 'en France']]).filter(function (x) { return connu(x[0]); });
    h += _aqPartie('Retour à l’emploi des personnes qui cherchent ce métier', 'bi-person-check') + _aqCartes(retours.map(function (x) { return [sur100(x[0]), x[1]]; })) +
      '<p class="fm-aide">Sur 100 personnes inscrites à France Travail (sans travail ou avec une petite activité) qui cherchaient ce métier, voilà combien ont retrouvé un emploi de plus d’un mois dans les 6 mois. Cet emploi n’est pas forcément dans ce métier, et ce n’est pas une promesse d’embauche.' +
      (ensemble.length ? ' Pour comparer, tous métiers confondus : ' + ensemble.map(function (x) { return sur100(x[0]) + ' ' + x[1]; }).join(', ') + '.' : '') + '</p>' +
      (!t || connu(r[2 + i]) ? '' : '<p class="fm-aide">Trop peu de personnes cherchent ce métier ' + t[1] + ' : son chiffre n’est pas montré.</p>');
    sources.push('retour à l’emploi au ' + _aqTrimestre(T.retour));
  }
  var cartes = [], offres = !!t && connu(o[i]), difficulte = !!t && !!d[i + 1];
  if (offres) { cartes.push([_aqOffresNombre(o[i]), 'offres d’emploi en 12 mois ' + t[1]]); sources.push('offres ' + _aqDouzeMois(T.offres)); }
  if (difficulte) { cartes.push([AQ_DIFFICULTE[d[i + 1] - 1], 'difficulté à recruter ' + t[1]]); }
  else if (d[0]) { cartes.push([AQ_DIFFICULTE[d[0] - 1], 'difficulté à recruter ' + AQ_REGION]); }
  if (difficulte || d[0]) { sources.push('difficulté à recruter en ' + T.difficulte); }
  if (cartes.length) { h += _aqPartie('Offres et recrutement ' + (offres || difficulte ? t[1] : AQ_REGION), 'bi-geo-alt') + _aqCartes(cartes); }
  var x = t && (e.e || [])[i];
  if (x && x[0]) {
    h += _aqPlus('Voir les contrats signés', '<ul class="aq-liste"><li><b>' + t[0] + '</b> : ' + _aqNombre(x[0]) + ' contrats signés' + (connu(x[1]) ? ', dont ' + (x[1] ? _aqNombre(x[1]) : 'moins de 10') + ' de plus d’un mois' : '') + '.</li></ul><p class="fm-aide">Beaucoup de contrats courts : la même personne peut en signer plusieurs.</p>');
    sources.push('contrats signés au ' + _aqTrimestre(T.embauches));
  }
  if (!h) { return ''; }
  return _aqBoutonsDepartement(t) + h + '<p class="fm-aide">Chiffres de France Travail, arrondis, relevés le ' + T.releve.split('-').reverse().join('/') + ' : ' + sources.join(' ; ') + '.</p>';
}
function _aqEmploi(fiche) {
  var statuts = (typeof statutsPossiblesMetier === 'function') ? statutsPossiblesMetier(fiche) : [];
  var chiffres = _aqChiffresFiche(fiche.rome), ici = _aqTerritoireFiche(fiche.rome);
  return _aqEnveloppe(chiffres + ici +
    '<p class="aq-intro">' + (ici ? 'Pour un autre territoire, France Travail détaille ces chiffres sur son site.' : chiffres ? 'Près de chez vous, ces chiffres peuvent être différents. France Travail les détaille par territoire.' : 'Les salaires, le nombre d’offres et la difficulté à recruter changent souvent. France Travail les publie pour ce métier.') + '</p>' +
    '<div class="aq-actions">' + boutonExterneHtml('https://dataemploi.francetravail.fr/emploi/metier/chiffres-cles/NAT/FR/' + fiche.rome, 'Voir les chiffres de ce métier') + '</div>' +
    (statuts.length ? '<p class="mt-2 mb-0">Possible ' + _aqE(statuts.join(', ')) + '.</p>' : '') +
    _aqQuiEmploie(fiche.rome) +
    _aqDemander(_aqUnSalaire(fiche.rome) ? 'Demandez le salaire de départ dans son entreprise, puis après quelques années.' : 'Demandez le salaire de départ, puis après quelques années.'));
}
function _aqEvoluer(D, PF) {
  var h = PF.proches ? PF.proches.html
    : (D.proches.length ? '<p class="aq-intro">Ces métiers sont proches : une partie de ce que vous savez y servirait aussi.</p>' + _fmListe(D.proches) : '');
  return '<div data-aq-bloc="evoluer">' + _aqEnveloppe(h + _aqDemander('France Travail n’indique pas comment évoluer dans ce métier : vers quels postes, avec quelles formations.')) + '</div>';
}

/* ---------------- 6. Ce métier et vous ---------------- */
function _aqPointsCourants() { return aqPoints(_aqCourant.Q, _aqAvis[_aqCourant.code]); }
function _aqBilanCorps() {
  var p = _aqPointsCourants(), code = _aqCourant.code, rien = !p.oui.length && !p.voir.length && !p.non.length, h = '';
  if (rien) {
    h += '<p class="fm-aide">Donnez votre avis sur quelques lignes de « Au quotidien » : elles se rangent ici.</p>';
  } else {
    h += '<div class="aq-bilan">' + [['Ça me va', p.oui], ['À vérifier', p.voir], ['Pas pour moi', p.non]].map(function (c) {
      return '<div class="aq-col"><h4>' + c[0] + ' (' + c[1].length + ')</h4>' + (c[1].length ? _aqListe(c[1]) : '<p class="fm-aide mb-0">Rien pour le moment.</p>') + '</div>';
    }).join('') + '</div>';
  }
  if (p.non.length >= 3) {
    h += '<p>Plusieurs lignes ne vous conviennent pas. Une personne du métier peut dire si c’est toujours ainsi. Vous pouvez aussi regarder des métiers proches.</p>' +
      '<button type="button" class="btn btn-outline-primary mb-2" data-aq-aller="evoluer">' + _aqIcone('bi-signpost-split') + ' Voir les métiers proches</button>';
  }
  var garde = !!_aqGardes[code];
  h += '<div class="aq-actions">' +
    (rien ? '' : '<button type="button" class="btn ' + (garde ? 'btn-primary' : 'btn-outline-primary') + '" data-aq-garder="1" aria-pressed="' + garde + '">' + _aqIcone(garde ? 'bi-check2' : 'bi-bookmark') + ' ' + (garde ? 'Mes avis sont gardés' : 'Garder mes avis') + '</button>') +
    '<button type="button" class="btn btn-primary" data-aq-aller="enquete">' + _aqIcone('bi-chat-square-text') + ' Préparer mon enquête métier</button></div>';
  if (!rien) {
    h += '<p class="fm-aide mt-1">' + (garde ? 'Ils partiront dans votre sauvegarde (la disquette). Un nouveau clic les retire.' : 'Sans ce bouton, vos avis disparaissent quand vous fermez l’application.') + '</p>';
  }
  return h;
}

/* ---------------- 7. Votre enquête métier ---------------- */
function _aqSectionsCourantes(court) {
  return aqSections(_aqCourant.Q, _aqPointsCourants().rubriques, _aqUnSalaire(_aqCourant.code), court);
}
function _aqEtiquetteAvis(r) { return AQ_AVIS_QUESTION[r] ? ' <span class="aq-etiquette aq-etiquette-' + r + '">' + AQ_AVIS_QUESTION[r] + '</span>' : ''; }
function _aqQuestionsCorps() {
  var n = 0;
  return _aqSectionsCourantes(false).map(function (x) {
    return '<div class="aq-rubrique"><h4>' + x[0] + '</h4>' + x[1].map(function (y) {
      n += 1;
      return '<div class="aq-question' + (y.marque ? ' aq-manque' : '') + '"><span class="aq-num">' + n + '</span><div>' + _aqE(y.t) + _aqEtiquetteAvis(y.avis) +
        (y.marque ? '<small>' + (y.marque === 'metier' ? 'Pas dit pour ce métier' : 'La fiche ne le dit pas') + '</small>' : '') + '</div></div>';
    }).join('') + '</div>';
  }).join('');
}
// Où rencontrer une personne du métier. « Ambassadeurs Métiers » vient de la liste déjà utilisée par « Ma synthèse ».
function _aqSites() {
  var a = (typeof SYN_LIENS_ESSAYER !== 'undefined' ? SYN_LIENS_ESSAYER : []).filter(function (l) { return l.cle === 'ambassadeurs'; })[0];
  return (a ? [['Ambassadeurs Métiers (Nouvelle-Aquitaine)', a.url]] : []).concat([['ExplorJob (service gratuit)', 'https://explorjob.com'], ['My Job Glasses (toute la France)', 'https://www.myjobglasses.com']]);
}
function _aqEnquete() {
  var immersion = (typeof RESSOURCES_NATIONALES !== 'undefined') ? RESSOURCES_NATIONALES.filter(function (r) { return r.id === 'pmsmp'; })[0] : null;
  return '<div data-aq-bloc="enquete">' + _aqEnveloppe(
    '<p class="aq-intro">Une enquête métier, c’est une rencontre avec une personne qui fait ce métier. Elle vous apporte bien plus qu’une fiche : plus de détails, des réponses pour vous, et le parcours de la personne.</p>' +
    '<p class="aq-encadre">' + _aqIcone('bi-patch-check') + ' <span><b>Une enquête métier compte dans la validation d’un projet professionnel.</b> Elle montre que votre choix s’appuie sur le terrain.</span></p>' +
    '<h3 class="aq-titre">1. Trouver une personne</h3><p class="fm-aide">Autour de vous d’abord : famille, voisins, commerçants, conseiller. Ou par ces sites.</p><div class="aq-actions">' +
    _aqSites().map(function (x) { return boutonExterneHtml(x[1], x[0]); }).join('') + '</div>' +
    '<h3 class="aq-titre">2. Vos questions</h3>' + _aqDemander('Les questions de cette couleur portent sur ce que la fiche ne dit pas. Si le temps manque, commencez par elles.') +
    '<div data-aq-questions="1">' + _aqQuestionsCorps() + '</div>' +
    '<div class="aq-actions"><button type="button" class="btn btn-primary" data-aq-imprimer="long">' + _aqIcone('bi-printer') + ' Imprimer la version complète</button>' +
    '<button type="button" class="btn btn-outline-primary" data-aq-imprimer="court">' + _aqIcone('bi-printer') + ' Imprimer la version courte</button>' +
    '<button type="button" class="btn btn-outline-primary" data-aq-copier="1">' + _aqIcone('bi-clipboard') + ' Copier les questions</button></div><p class="fm-aide" data-aq-copie="1" role="status"></p>' +
    '<h3 class="aq-titre">3. Aller voir sur place</h3><p class="fm-aide">Une immersion courte en entreprise se demande avec un conseiller (France Travail, mission locale, Cap emploi).</p>' +
    (immersion ? '<div class="aq-actions">' + boutonExterneHtml(immersion.url, 'Immersion facilitée') + '</div>' : '')) + '</div>';
}

/* ---------------- Ce que la fiche de l'application lit ---------------- */
// Blocs à mettre dans la fiche, ou null (module fermé, fiche détaillée ou données absentes) : la fiche est alors celle d'avant.
function aqBlocsFiche(fiche, f, D, PF) {
  if (!auQuotidienOuvert() || !fiche || !fiche.rome || !f || !D || typeof CONTEXTES_ROME === 'undefined') { return null; }
  var Q = aqQuotidien(f, CONTEXTES_ROME, fiche.rome, _aqTextes(fiche));
  _aqCourant = { code: fiche.rome, nom: fiche.nom.charAt(0).toUpperCase() + fiche.nom.slice(1), Q: Q };
  if (!_aqDemande.dep && _aqDepChoisi()) { _aqDemande.dep = _aqDepChoisi()[2]; }
  return { bref: _aqBref(fiche, f, D, Q), acces: _aqAcces(f, D, fiche.rome), quotidien: _aqJournees(fiche, D, Q), emploi: _aqEmploi(fiche), evoluer: _aqEvoluer(D, PF),
    bilan: '<div class="aq" data-aq-bilan="1">' + _aqBilanCorps() + '</div>', enquete: _aqEnquete(), assistant: _aqAssistant() };
}

/* ---------------- 8. Demander à l'assistant en ligne ---------------- */
function _aqChoix() { var c = _aqCourant.code; return _aqDemande.choix[c] || (_aqDemande.choix[c] = {}); }
function _aqQuestionsDemandees() { return aqQuestionsChoisies(_aqPointsCourants().questions, _aqChoix(), _aqDemande.libres[_aqCourant.code]); }
function _aqNomDepartement() {
  var d = (typeof DEPARTEMENTS_FRANCE !== 'undefined' ? DEPARTEMENTS_FRANCE : []).filter(function (x) { return x[0] === _aqDemande.dep; })[0];
  return d ? d[1] + ' (' + d[0] + ')' : '';
}
function _aqCommune() {
  var l = _aqCommunes[_aqDemande.dep];
  if (!l || !_aqDemande.lieu.trim() || typeof mtTrouverCommune !== 'function') { return null; }
  var r = mtTrouverCommune(l, _aqDemande.lieu);
  return r.statut === 'trouvee' ? r.communes[0] : null;
}
function _aqVilleConnue(dep) { var d = typeof mtDepartement === 'function' ? mtDepartement(dep) : null; return d && d.communes && typeof MT_BASE !== 'undefined' ? d : null; }
function _aqChargerCommunes() {
  var dep = _aqDemande.dep, d = _aqVilleConnue(dep);
  if (!d || _aqCommunes[dep]) { return; }
  fetch(MT_BASE + d.communes).then(function (r) { if (!r.ok) { throw new Error('communes'); } return r.text(); })
    .then(function (t) { _aqCommunes[dep] = mtParserCommunes(t).lignes; _aqMajAssistant(); })
    .catch(function () {});   // sans la liste, la recherche porte sur tout le département
}
function _aqDemandeCourante() {
  var c = _aqCommune();
  return aqDemandeAssistant(_aqCourant.nom, aqZone(_aqNomDepartement(), c ? c.nom : _aqDemande.lieu, _aqDemande.rayon), _aqQuestionsDemandees());
}
function _aqBoutonQuestion(cle, texte, coche, etiquette) {
  return '<button type="button" class="aq-choixq" data-aq-q="' + _aqE(cle) + '" aria-pressed="' + coche + '">' + _aqIcone(coche ? 'bi-check-square-fill' : 'bi-square') + '<span>' + _aqE(texte) + (etiquette || '') + '</span></button>';
}
function _aqBoutonsQuestions() {
  var choix = _aqChoix(), miennes = _aqPointsCourants().rubriques;
  return (miennes.length ? '<p class="fm-aide">Vos avis ont préparé des questions : elles sont déjà cochées. Touchez une question pour la retirer.</p>' : '') +
    miennes.map(function (g) {
      return '<div class="aq-rubrique"><h4>' + g.titre + '</h4>' + g.questions.map(function (q) {
        return _aqBoutonQuestion('m:' + q.t, q.t, choix['m:' + q.t] !== false, _aqEtiquetteAvis(q.avis));
      }).join('') + '</div>';
    }).join('') +
    AQ_QUESTIONS_ASSISTANT.map(function (g) {
      return '<div class="aq-rubrique"><h4>' + g[0] + '</h4>' + g[1].map(function (x) { return _aqBoutonQuestion(x[0], x[1], !!choix[x[0]]); }).join('') + '</div>';
    }).join('');
}
function _aqCompte() {
  var n = _aqQuestionsDemandees().length;
  if (!n) { return 'Aucune question choisie pour le moment'; }
  return n + (n > 1 ? ' questions choisies' : ' question choisie') + (n > 8 ? '. C’est beaucoup : la réponse sera longue. Vous pouvez en retirer.' : '');
}
function _aqManque() {
  return aqLignesSansQuestion(_aqDemande.libres[_aqCourant.code]) ? 'Ajoutez un point d’interrogation (?) : sans lui, la phrase n’est pas envoyée.' : '';
}
// « Vos questions sont copiées » reste affiché tant que le texte copié correspond encore aux choix.
function _aqMessageCopie() { var c = _aqDemande.copie; return c && c.texte === _aqDemandeCourante() ? c.message : ''; }
function _aqEtapeOuvrir() {
  var n = _aqQuestionsDemandees().length, pret = n && _aqDemande.dep;
  var sans = ASSISTANTS_IA.filter(function (a) { return ASSISTANTS_SANS_COMPTE_IA.indexOf(a.id) !== -1; });
  var avec = ASSISTANTS_IA.filter(function (a) { return ASSISTANTS_SANS_COMPTE_IA.indexOf(a.id) === -1; });
  var boutons = lignePastillesAssistantsIA(sans, 'var(--success-bg-subtle)', 'var(--success)', 'var(--success-strong)', 'data-aq-assistant', null, 'sans compte') +
    lignePastillesAssistantsIA(avec, 'var(--accent-bg-subtle)', 'var(--accent)', 'var(--accent)', 'data-aq-assistant', null, 'avec un compte');
  return '<div class="aq-etape' + (pret ? '' : ' fermee') + '" data-aq-ouvrir="1"><h3>3. Ouvrir un assistant en ligne</h3>' +
    (pret ? '<p>En cliquant sur un assistant, vos questions sont copiées. Sur la page qui s’ouvre : cliquez dans la zone où écrire, appuyez sur les touches <b>Ctrl</b> et <b>V</b>, puis sur <b>Entrée</b>. Sur un téléphone : appuyez longtemps dans la zone, puis choisissez « Coller ».</p>'
      : '<p class="aq-message">' + _aqIcone('bi-lock') + (n ? ' Choisissez d’abord votre département au point 2.' : ' Complétez d’abord le point 1.') + '</p>') +
    '<div class="aq-actions">' + (pret ? boutons : boutons.replace(/<button /g, '<button disabled ')) + '</div>' +
    '<p class="fm-aide mt-2 mb-0">En vert : ChatGPT s’utilise sans compte. En bleu : il faut d’abord un compte chez l’assistant.</p><p class="bouton-externe-note mb-0">Ces boutons ouvrent un autre site : vous quittez l’application.</p>' +
    '<p class="aq-message mt-2 mb-0" data-aq-copie-demande="1" role="status">' + _aqE(_aqMessageCopie()) + '</p></div>';
}
function _aqOffres() {
  var c = _aqCommune(), ville = _aqDemande.lieu.trim();
  var metier = _aqCourant.nom.split(' / ')[0];   // « Manœuvre / Aide de chantier » : la recherche se fait sur le premier nom
  var ou = c ? (_aqDemande.rayon ? _aqDemande.rayon + ' km autour de ' + c.nom : c.nom) : _aqNomDepartement() || 'partout en France';
  var note = '';
  if (ville && !_aqDemande.dep) { note = 'Choisissez aussi le département au point 2 : sans lui, la ville n’est pas prise en compte.'; }
  else if (ville && !c) {
    note = _aqVilleConnue(_aqDemande.dep) ? 'Cette ville n’est pas reconnue : la liste des offres porte sur tout le département.'
      : 'Pour les offres, la ville est reconnue en Dordogne et en Haute-Vienne. Ailleurs, la liste porte sur tout le département.';
  }
  return boutonExterneHtml(aqLienOffres(metier, _aqDemande.dep, c ? c.code : '', _aqDemande.rayon), 'Voir les offres : ' + metier + ', ' + ou) + (note ? '<p class="fm-aide mb-0">' + note + '</p>' : '');
}
function _aqVilles() { return (_aqCommunes[_aqDemande.dep] || []).map(function (c) { return '<option value="' + _aqE(c.nom) + '"></option>'; }).join(''); }
function _aqAssistant() {
  var deps = typeof DEPARTEMENTS_FRANCE !== 'undefined' ? DEPARTEMENTS_FRANCE : [], libres = _aqDemande.libres[_aqCourant.code] || '';
  _aqChargerCommunes();
  return '<div data-aq-bloc="assistant">' + _aqEnveloppe(
    '<p class="aq-intro">Pour aller plus loin : choisissez vos questions, puis posez-les à l’assistant en ligne de votre choix. Seules les questions choisies sont envoyées.</p>' +
    '<div class="aq-etape"><h3>1. Choisir mes questions</h3><p class="fm-aide">Pour une réponse facile à lire, 3 à 6 questions suffisent.</p><div data-aq-liste="1">' + _aqBoutonsQuestions() + '</div>' +
    '<label class="fw-bold" for="aqLibres">Vos propres questions (à compléter), une par ligne</label><textarea class="form-control champ-bien-visible" id="aqLibres" data-aq-libres="1" rows="3" autocapitalize="sentences">' + _aqE(libres) + '</textarea>' +
    '<p class="fm-aide mb-1">Terminez chaque question par un point d’interrogation (?). N’écrivez ni votre nom ni votre adresse.</p>' +
    '<p class="aq-message mb-1" data-aq-manque="1" role="status">' + _aqManque() + '</p><p class="fw-bold mb-0" data-aq-compte="1" role="status">' + _aqCompte() + '</p></div>' +
    '<div class="aq-etape"><h3>2. Indiquer où je cherche</h3><p class="fm-aide">Ces choix servent à vos questions et à la recherche des offres d’emploi, plus bas.</p>' +
    '<label class="fw-bold" for="aqDep">Département (à compléter)</label><select class="form-select champ-bien-visible mb-2" id="aqDep" data-aq-dep="1"><option value="">Choisir un département</option>' +
    deps.map(function (d) { return '<option value="' + d[0] + '"' + (_aqDemande.dep === d[0] ? ' selected' : '') + '>' + d[0] + ' ' + _aqE(d[1]) + '</option>'; }).join('') + '</select>' +
    '<label class="fw-bold" for="aqLieu">Ville (à compléter, pour une recherche plus précise)</label>' +
    '<input type="text" class="form-control champ-bien-visible" id="aqLieu" data-aq-lieu="1" list="aqVilles" autocomplete="off" autocapitalize="words" value="' + _aqE(_aqDemande.lieu) + '"><datalist id="aqVilles">' + _aqVilles() + '</datalist>' +
    '<p class="fw-bold mb-0 mt-2">Chercher autour de cette ville jusqu’à :</p><div class="aq-actions aq-rayons">' + ['10', '30', '50'].map(function (r) {
      var actif = _aqDemande.rayon === r && !!_aqDemande.lieu.trim();
      return '<button type="button" class="btn btn-outline-primary" data-aq-rayon="' + r + '" aria-pressed="' + actif + '"' + (_aqDemande.lieu.trim() ? '' : ' disabled') + '>' + r + ' km</button>';
    }).join('') + '</div></div>' +
    _aqEtapeOuvrir() +
    _aqPlus('Lire ce qui sera copié', '<div class="aq-texte-copie" data-aq-apercu="1">' + _aqE(_aqDemandeCourante()) + '</div>') +
    '<p class="aq-encadre">' + _aqIcone('bi-exclamation-triangle') + ' <span><b>Avant de vous y fier.</b> L’assistant peut se tromper. Sur l’avenir d’un métier, il donne des pistes, pas des réponses sûres. Vérifiez les chiffres, les formations et les offres.</span></p>' +
    '<p class="aq-source">' + _aqIcone('bi-box-arrow-up-right') + ' La réponse reste sur le site de l’assistant. L’application ne la reprend pas et ne l’enregistre pas. Pour la garder, imprimez-la ou copiez-la là-bas.</p>' +
    '<h3 class="aq-titre">Les offres d’emploi en direct</h3><div class="aq-actions" data-aq-offres="1">' + _aqOffres() + '</div>') + '</div>';
}
// Met à jour ce qui dépend des choix, sans redessiner les champs où la personne écrit.
function _aqMajAssistant() {
  var zone = _aqCourant && document.querySelector('[data-aq-bloc="assistant"]');
  if (!zone) { return; }
  zone.querySelector('[data-aq-ouvrir]').outerHTML = _aqEtapeOuvrir();
  zone.querySelector('[data-aq-manque]').textContent = _aqManque();
  zone.querySelector('[data-aq-compte]').textContent = _aqCompte();
  zone.querySelector('#aqVilles').innerHTML = _aqVilles();
  zone.querySelectorAll('[data-aq-rayon]').forEach(function (b) {
    b.disabled = !_aqDemande.lieu.trim();
    b.setAttribute('aria-pressed', String(!b.disabled && _aqDemande.rayon === b.getAttribute('data-aq-rayon')));
  });
  zone.querySelector('[data-aq-apercu]').textContent = _aqDemandeCourante();
  zone.querySelector('[data-aq-offres]').innerHTML = _aqOffres();
}
function _aqChoisirQuestion(b) {
  var cle = b.getAttribute('data-aq-q'), choix = _aqChoix(), mienne = cle.indexOf('m:') === 0;
  var on = mienne ? choix[cle] === false : !choix[cle];
  if (mienne) { choix[cle] = on; } else if (on) { choix[cle] = true; } else { delete choix[cle]; }
  b.setAttribute('aria-pressed', String(on));
  b.querySelector('.bi').className = 'bi ' + (on ? 'bi-check-square-fill' : 'bi-square');
  _aqMajAssistant();
}
function _aqOuvrirAssistant(b) {
  var a = ASSISTANTS_IA.filter(function (x) { return x.id === b.getAttribute('data-aq-assistant'); })[0];
  if (!a) { return; }
  var texte = _aqDemandeCourante();
  copierTexteVersPressePapier(texte, null, function () {
    _aqDemande.copie = { texte: texte, message: 'Vos questions sont copiées. Dans ' + a.nom + ' : Ctrl et V, puis Entrée.' };
    var message = document.querySelector('[data-aq-copie-demande]');
    if (message) { message.textContent = _aqMessageCopie(); }
  });
  window.open(a.url, '_blank', 'noopener');
}
function _aqSaisir(cible) {
  if (!_aqCourant) { return; }
  if (cible.hasAttribute('data-aq-dep')) {
    // une ville de l'ancien département ne reste pas quand le département change
    var reconnue = _aqCommune();
    _aqDemande.dep = cible.value;
    if (reconnue && _aqDemande.dep) { _aqDemande.lieu = ''; var champ = document.querySelector('[data-aq-lieu]'); if (champ) { champ.value = ''; } }
    _aqChargerCommunes();
  } else {
    var neuf = aqMajuscules(cible.value);
    if (neuf !== cible.value) { var d = cible.selectionStart, f = cible.selectionEnd; cible.value = neuf; cible.setSelectionRange(d, f); }
    if (cible.hasAttribute('data-aq-lieu')) { _aqDemande.lieu = neuf; } else { _aqDemande.libres[_aqCourant.code] = neuf; }
  }
  _aqMajAssistant();
}

/* ---------------- Les clics ---------------- */
function _aqChoisirAvis(bouton) {
  var ligne = bouton.closest('.aq-ligne'), zone = bouton.closest('[data-aq-code]');
  if (!ligne || !zone) { return; }
  var code = zone.getAttribute('data-aq-code'), id = ligne.getAttribute('data-aq-id'), avis = _aqAvis[code] = _aqAvis[code] || {};
  var r = bouton.getAttribute('data-aq-avis');
  if (avis[id] === r) { r = ''; delete avis[id]; } else { avis[id] = r; }   // un second clic retire l'avis
  ligne.classList.remove('r-oui', 'r-voir', 'r-non');
  if (r) { ligne.classList.add('r-' + r); }
  ligne.querySelectorAll('[data-aq-avis]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-aq-avis') === r)); });
  var suite = ligne.querySelector('.aq-suite');
  if (suite) { suite.remove(); }
  ligne.querySelector('.aq-texte').insertAdjacentHTML('beforeend', _aqNoteAvis(r, id.split('|')[0]));
  _aqRafraichir();
}
// « Ce métier et vous » et les questions de l'enquête suivent chaque avis, sans redessiner la fiche.
function _aqRafraichir() {
  if (!_aqCourant) { return; }
  var bilan = document.querySelector('[data-aq-bilan]'), questions = document.querySelector('[data-aq-questions]');
  if (bilan) { bilan.innerHTML = _aqBilanCorps(); }
  if (questions) { questions.innerHTML = _aqQuestionsCorps(); }
  var liste = document.querySelector('[data-aq-liste]');
  if (liste) { liste.innerHTML = _aqBoutonsQuestions(); _aqMajAssistant(); }
}
function _aqGarder() {
  if (!_aqCourant) { return; }
  if (_aqGardes[_aqCourant.code]) { delete _aqGardes[_aqCourant.code]; } else { _aqGardes[_aqCourant.code] = _aqCourant.nom; }
  _aqRafraichir();
  var b = document.querySelector('[data-aq-garder]');
  if (b) { b.focus({ preventScroll: true }); }
  if (typeof declencherPulseDisquetteNavigation === 'function') { declencherPulseDisquetteNavigation(); }
}
function _aqAller(nom) {
  var zone = document.querySelector('[data-aq-bloc="' + nom + '"]'), bloc = zone && zone.closest('details');
  if (!bloc) { return; }
  bloc.open = true;
  bloc.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function _aqImprimer(court) {
  if (!_aqCourant || typeof imprimerLettrePdf !== 'function') { return; }
  var html = aqFeuilleEnquete(_aqCourant.nom, _aqSectionsCourantes(court), court);
  imprimerLettrePdf(function () { return Promise.resolve(html); }, 'enquête métier ' + _aqCourant.nom);
}
function _aqCopier() {
  if (!_aqCourant) { return; }
  copierTexteVersPressePapier(aqTexteQuestions(_aqCourant.nom, _aqSectionsCourantes(false)), null, function () {
    var message = document.querySelector('[data-aq-copie]');
    if (message) { message.textContent = 'Vos questions sont copiées.'; }
  });
}
function _aqBasculerMot(bouton) {
  var cle = bouton.getAttribute('data-aq-mot'), mot = AQ_MOTS[cle], bloc = bouton.closest('.aq');
  var zone = bloc && bloc.querySelector('.aq-zone-bulle');
  if (!mot || !zone) { return; }
  var ouvrir = bouton.getAttribute('aria-expanded') !== 'true';
  bloc.querySelectorAll('[data-aq-mot]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  bouton.setAttribute('aria-expanded', String(ouvrir));
  zone.innerHTML = ouvrir ? '<div class="aq-bulle"><p>' + mot.court + '</p><button type="button" class="btn btn-sm btn-outline-primary" data-aq-lexique="' + mot.fiche + '">' + _aqIcone('bi-book') + ' En savoir plus dans le Lexique</button></div>' : '';
}
function _aqOuvrirLexique(id) {
  if (typeof lexiqueOuvrirFiche !== 'function') { return; }
  var revenirALaPlace = typeof memoriserPositionPourRetour === 'function' ? memoriserPositionPourRetour() : null;
  lexiqueOuvrirFiche(id, null, 'la fiche du métier', 'fiche-metier', function () {
    naviguerVers('fiche-metier');
    if (revenirALaPlace) { revenirALaPlace(); }
  });
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', function (e) {
    var cible = e.target && e.target.closest ? e.target.closest('[data-aq-avis], [data-aq-departement], [data-aq-mot], [data-aq-lexique], [data-aq-garder], [data-aq-aller], [data-aq-imprimer], [data-aq-copier], [data-aq-q], [data-aq-rayon], [data-aq-assistant]') : null;
    if (!cible) { return; }
    if (cible.hasAttribute('data-aq-avis')) { _aqChoisirAvis(cible); }
    else if (cible.hasAttribute('data-aq-departement')) { _aqChoisirDepartement(cible); }
    else if (cible.hasAttribute('data-aq-mot')) { _aqBasculerMot(cible); }
    else if (cible.hasAttribute('data-aq-garder')) { _aqGarder(); }
    else if (cible.hasAttribute('data-aq-aller')) { _aqAller(cible.getAttribute('data-aq-aller')); }
    else if (cible.hasAttribute('data-aq-imprimer')) { _aqImprimer(cible.getAttribute('data-aq-imprimer') === 'court'); }
    else if (cible.hasAttribute('data-aq-copier')) { _aqCopier(); }
    else if (cible.hasAttribute('data-aq-q')) { _aqChoisirQuestion(cible); }
    else if (cible.hasAttribute('data-aq-rayon')) { var km = cible.getAttribute('data-aq-rayon'); _aqDemande.rayon = _aqDemande.rayon === km ? '' : km; _aqMajAssistant(); }
    else if (cible.hasAttribute('data-aq-assistant')) { _aqOuvrirAssistant(cible); }
    else { _aqOuvrirLexique(cible.getAttribute('data-aq-lexique')); }
  });
  document.addEventListener('input', function (e) {
    var cible = e.target && e.target.closest ? e.target.closest('[data-aq-libres], [data-aq-lieu], [data-aq-dep]') : null;
    if (cible) { _aqSaisir(cible); }
  });
}
