/* ============================================================
   modules/au-quotidien/logique.js -- logique pure de la fiche métier « Au quotidien » (consigne 1070).
   Aucune page ici : tout est testable avec Node (tests/auQuotidien.test.js).
   ============================================================ */

// Une phrase du texte d'accès qui pose une condition à remplir (santé, permis, papiers...) et ne décrit pas une formation.
// « médico-social » ou « secrétaire médicale » sont des formations : seuls les mots d'une condition comptent.
var AQ_MOTS_CONDITION = /(conditions? (?:d['’]aptitude )?médicales?|aptitude (?:médicale|physique)|(?:visite|examen|certificat|contrôle|suivi) médical|médicalement|\bpermis\b|véhiculée?(?![a-zé])|(?:disposer|posséder|avoir|disposant) d['’]un véhicule|[Aa]ttestation|[Hh]abilitation|casier judiciaire|\bvaccin|\b\d{2} ans (?:au moins|minimum|révolus)|âge minimum|carte professionnelle|enquête (?:administrative|de moralité)|\bagrément\b|\bassermentation\b|nationalité)/;

// La phrase principale « Ce métier est accessible avec un CAP, un BTS... » décrit la formation, même si elle cite aussi un véhicule ou une habilitation.
var AQ_PHRASE_DIPLOME = /^(?:Cet emploi|Ce métier|L['’]accès)[^.]*(?:\bCAP|\bBEP|\bBac|\bBTS|\bBUT\b|\bDUT|\bDEUST|\b[Ll]icence\b|\bMaster|\bdiplôme\b|\bCQP|[Tt]itre [Pp]rofessionnel)/;
function aqEstCondition(p) { return !AQ_PHRASE_DIPLOME.test(p) && AQ_MOTS_CONDITION.test(p); }

// Texte d'accès du ROME rangé en deux listes : la formation ou le diplôme, puis les conditions à remplir.
function aqDecouperAcces(texte) {
  var phrases = [];
  String(texte || '').split('\n').forEach(function (ligne) {
    ligne.replace(/\s*\(cf\.[^)]*\)/g, '').split(/(?<=[^f]\.)\s+(?=[A-ZÀÂÉÈÊÎÔÛ])/).forEach(function (p) {
      if (p.trim()) { phrases.push(p.trim()); }
    });
  });
  return {
    formation: phrases.filter(function (p) { return !aqEstCondition(p); }),
    conditions: phrases.filter(aqEstCondition)
  };
}

// Faute présente dans le texte du ROME (conducteur de train) : les données générées ne sont pas retouchées, l'affichage l'est.
function aqCorriger(t) { return String(t).replace(' établies et les horaires', ' établies'); }

// Le quotidien d'un métier : les tâches de la fiche (f) et les libellés du ROME (K = data/contextesRome.js).
// Chaque ligne : { t: texte, c: identifiant de la condition simplifiée (data/conditionsRome.js) ou '' }.
// textes (facultatif) : les phrases simples écrites pour ce métier (data/textesMetiers.js, consigne 1087) ; elles remplacent les tâches officielles,
// rangées sous un petit titre (g), et ajoutent les questions propres au métier (propres). Les autres lignes restent celles du ROME.
function aqQuotidien(f, K, code, textes) {
  var e = (K && K.parCode && K.parCode[code]) || {};
  function lignes(cle) { return (e[cle] || []).map(function (i) { return { t: K.libelles[i], c: K.conditions[i] || '' }; }); }
  return {
    taches: textes ? textes.t.reduce(function (l, g) { return l.concat(g[1].map(function (t) { return { t: t, c: '', g: g[0] }; })); }, [])
      : ((f && (f.mi && f.mi.length ? f.mi : f.m)) || []).map(function (t) { return { t: aqCorriger(t), c: '' }; }),
    propres: (textes && textes.d) || [],
    publics: lignes('p'),
    lieux: lignes('l'),
    horaires: lignes('h'),
    conditions: lignes('c'),
    cadre: !!e.cadre,
    avenir: aqAvenir(e.a),
    envies: (e.e || []).map(function (i) { return K.envies[i]; })
  };
}

// Les trois évolutions d'un « métier d'avenir » (v vert et s stratégique sont tous deux l'écologie).
function aqAvenir(a) {
  var s = String(a || ''), l = [];
  if (s.indexOf('v') !== -1 || s.indexOf('s') !== -1) { l.push('transition écologique'); }
  if (s.indexOf('d') !== -1) { l.push('vieillissement de la population'); }
  if (s.indexOf('n') !== -1) { l.push('transition numérique'); }
  return l;
}

// Conditions marquées par la personne (module « Explorer les métiers ») qu'aucune ligne affichée ne porte : elles sont rappelées à part, jamais perdues.
function aqMarquesSansLigne(marques, lignes) {
  var portees = {};
  lignes.forEach(function (l) { if (l.c) { portees[l.c] = true; } });
  function reste(liste) { return (liste || []).filter(function (m) { return !portees[m.id]; }).map(function (m) { return m.libelle; }); }
  return { facile: reste(marques && marques.facile), difficile: reste(marques && marques.difficile) };
}

/* ---------------- Ce que la personne a coché ---------------- */
var AQ_FAMILLES = ['taches', 'publics', 'lieux', 'horaires', 'conditions'];
// Les lignes notées, dans l'ordre de l'écran, et la question que prépare chaque « À vérifier » ou « Pas pour moi ».
// La rubrique où se rangent les questions nées des avis, selon la famille de la ligne : on voit d'où vient la question.
var AQ_TITRES_QUESTIONS = { taches: 'les tâches', publics: 'les personnes rencontrées', lieux: 'les lieux', horaires: 'les horaires', conditions: 'les conditions de travail' };
function aqTitreQuestions(famille) { return 'Vos questions sur ' + AQ_TITRES_QUESTIONS[famille]; }

function aqPoints(Q, avis) {
  var res = { oui: [], voir: [], non: [], questions: [], rubriques: [] };
  AQ_FAMILLES.forEach(function (cle) {
    var tache = cle === 'taches', siennes = [];
    (Q[cle] || []).forEach(function (l) {
      var r = (avis || {})[cle + '|' + l.t];
      if (r !== 'oui' && r !== 'voir' && r !== 'non') { return; }
      res[r].push(l.t);
      var dit = l.t.replace(/\.$/, '');
      if (r === 'voir') { siennes.push({ t: '« ' + dit + ' » : ' + (tache ? 'quelle place cela prend-il dans une semaine ?' : 'comment cela se passe-t-il concrètement ?'), avis: r }); }
      if (r === 'non') { siennes.push({ t: '« ' + dit + ' » : ' + (tache ? 'existe-t-il des postes sans cette tâche ?' : 'est-ce ainsi dans tous les postes ?'), avis: r }); }
    });
    if (siennes.length) {
      res.rubriques.push({ titre: aqTitreQuestions(cle), questions: siennes });
      siennes.forEach(function (q) { res.questions.push(q.t); });
    }
  });
  return res;
}

/* ---------------- Les questions de l'enquête métier ---------------- */
// Tronc commun tiré des deux formulaires d'enquête métier de Denis. marque : 'tous' = la fiche n'a jamais l'information ; 'metier' = elle manque pour ce métier.
// La version courte garde les questions marquées et celles préparées par les avis.
function aqSections(Q, rubriques, aUnSalaire, court) {
  function manque(cle) { return (Q[cle] || []).length ? '' : 'metier'; }
  function q(t, marque, garde) { return { t: t, marque: marque || '', garde: !!(marque || garde) }; }
  var conditions = [q('Quelles sont les conditions de travail : horaires, déplacements, tenue, consignes de sécurité, permis à avoir ?', manque('horaires') || manque('conditions'))];
  if (!(Q.lieux || []).length) { conditions.push(q('Où se passe votre travail ?', 'metier')); }
  conditions.push(q('Quels sont les avantages de ce métier, et ses contraintes ?'), q('Qu’est-ce qui vous apporte le plus de satisfaction ?'));
  var miennes = (rubriques || []).map(function (x) { return [x.titre, x.questions.map(function (y) { var r = q(y.t, '', true); r.avis = y.avis; return r; })]; });
  var propres = (Q.propres || []).map(function (t) { return q(t, 'metier', true); });
  var sections = [
    ['Parcours et formation', [q('Depuis combien de temps faites-vous ce métier ?'), q('Qu’est-ce qui vous a amené à le choisir ?'), q('Quel est votre parcours : formation et expériences ?')]],
    ['La journée', [q('Pouvez-vous me raconter une journée ou une semaine type ?', 'tous'), q('Quelles activités prennent la plus grande partie de votre temps ?'), q('Y a-t-il des tâches rares, mais indispensables ?'), q('Quelles responsabilités avez-vous ?'), q('Avec quel matériel travaillez-vous : machines, véhicules, logiciels ?'), q('Qu’est-ce qui surprend quand une personne commence ?', 'tous')].concat(propres)],
    ['L’équipe et les contacts', [q('Travaillez-vous en équipe ou avec d’autres services ? Qui vous encadre ?'), q('Quelles personnes extérieures à l’entreprise rencontrez-vous ?', manque('publics'))]],
    ['Les conditions de travail', conditions],
    ['Ce qu’il faut pour ce métier', [q('Quelles compétences et quelles connaissances faut-il ?'), q('Quelles qualités faut-il ?'), q('Qu’est-ce qui peut rendre ce métier difficile pour certaines personnes ?'), q('Quelle formation me conseillez-vous ? Faut-il de l’expérience pour entrer ?')]],
    ['Salaire, emploi et évolution', [q('Quel est le salaire en début de carrière, et après quelques années ?', aUnSalaire ? '' : 'tous'), q('Est-il facile de trouver un emploi ici en ce moment ?'), q('Quelles évolutions sont possibles ? Suivez-vous des formations ?', 'tous')]],
    ['Pour se lancer', [q('Prenez-vous des stagiaires ? Si oui, comment faire la demande ?', 'tous'), q('Avez-vous déjà accueilli une personne en préparation opérationnelle à l’emploi avec France Travail (POEI ou POEC) ?', 'tous'), q('Quel conseil donneriez-vous à une personne qui débute ?'), q('Connaissez-vous une autre personne que je pourrais rencontrer ?')]]
  ];
  [].splice.apply(sections, [1, 0].concat(miennes));   // juste après les questions d'entrée en matière
  return sections.map(function (x) { return [x[0], court ? x[1].filter(function (y) { return y.garde; }) : x[1]]; }).filter(function (x) { return x[1].length; });
}
function aqTexteQuestions(nom, sections) {
  var n = 0;
  return 'Mon enquête métier : ' + nom + sections.map(function (x) { return '\n\n' + x[0] + '\n' + x[1].map(function (y) { n += 1; return n + '. ' + y.t; }).join('\n'); }).join('');
}

// La feuille à emporter : un document complet, imprimé seul (jamais la page de l'application).
function aqFeuilleEnquete(nom, sections, court) {
  function e(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var n = 0, traits = '<div class="trait"></div><div class="trait"></div>';
  function champ(t) { return '<p class="champ">' + t + ' :</p>'; }
  var corps = '<h1>Mon enquête métier : ' + e(nom) + '</h1>' +
    champ('Personne rencontrée (nom et fonction)') + champ('Téléphone') + champ('Entreprise et adresse') + (court ? '' : champ('Domaine d’activité') + champ('Nombre de salariés')) + champ('Date') +
    (court ? '' : '<div class="question"><h2>Avant la rencontre : ce qui compte pour moi dans un métier</h2><p>Mes besoins, mes valeurs, mes objectifs :</p>' + traits + traits + '</div>') +
    sections.map(function (x) {
      return '<h2>' + e(x[0]) + '</h2>' + x[1].map(function (y) { n += 1; return '<div class="question"><p>' + n + '. ' + e(y.t) + '</p>' + traits + '</div>'; }).join('');
    }).join('') +
    '<div class="question"><h2>Après la rencontre</h2><p>Ce que je retiens :</p>' + traits + traits + '<p>Est-ce que je me vois dans ce métier ? &nbsp; &#9744; Oui &nbsp; &#9744; Peut-être &nbsp; &#9744; Non</p></div>';
  return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mon enquête métier</title><style>' +
    '@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;font-size:11.5pt;color:#000;background:#fff;margin:0}' +
    'h1{font-size:17pt;margin:0 0 4mm}h2{font-size:13pt;border-bottom:1.5pt solid #000;margin:5mm 0 2mm;break-after:avoid}p{margin:0 0 1mm}' +
    '.champ{border-bottom:.5pt solid #777;height:8mm;margin:0}.question{break-inside:avoid;margin-bottom:2mm}.trait{border-bottom:.5pt solid #777;height:7.5mm}' +
    '</style></head><body>' + corps + '</body></html>';
}

/* ---------------- Les avis gardés (disquette) ---------------- */
// gardes : { code: nom du métier } ; avis : { code: { 'famille|ligne': 'oui' | 'voir' | 'non' } }. Seuls les métiers gardés partent sur la disquette.
function aqEtatAExporter(avis, gardes) {
  var metiers = {};
  Object.keys(gardes || {}).forEach(function (code) {
    if (avis && avis[code] && Object.keys(avis[code]).length) { metiers[code] = { nom: gardes[code], avis: avis[code] }; }
  });
  return Object.keys(metiers).length ? { metiers: metiers } : null;
}
// Relit un fichier de disquette : tout ce qui n'a pas la forme attendue est laissé de côté.
function aqEtatDepuisFichier(brut) {
  var etat = { avis: {}, gardes: {} }, m = brut && typeof brut === 'object' ? brut.metiers : null;
  if (!m || typeof m !== 'object') { return etat; }
  Object.keys(m).forEach(function (code) {
    var x = m[code];
    if (!/^[A-N]\d{4}$/.test(code) || !x || typeof x.nom !== 'string' || !x.avis || typeof x.avis !== 'object') { return; }
    var a = {};
    Object.keys(x.avis).forEach(function (id) {
      var r = x.avis[id];
      if (/^[a-z]+\|/.test(id) && (r === 'oui' || r === 'voir' || r === 'non')) { a[id] = r; }
    });
    if (Object.keys(a).length) { etat.avis[code] = a; etat.gardes[code] = x.nom; }
  });
  return etat;
}

/* ---------------- L'assistant en ligne et les offres ---------------- */
var AQ_QUESTIONS_ASSISTANT = [
  ['L’avenir du métier', [['a1', 'Ce métier a-t-il de l’avenir dans les dix prochaines années ?'], ['a2', 'Quelles tâches des machines ou des logiciels pourraient-ils faire à la place d’une personne ?'], ['a3', 'Comment ce métier est-il en train de changer ?']]],
  ['Trouver un travail', [['e1', 'Les employeurs cherchent-ils du monde près de chez moi, et lesquels ?'], ['e2', 'Quelles offres d’emploi récentes existent près de chez moi ?'], ['e3', 'Quels contrats sont les plus fréquents : durée, temps partiel, intérim, saisons ?']]],
  ['Se former', [['f1', 'Quelles formations mènent à ce métier près de chez moi, et quand commencent-elles ?'], ['f2', 'Quelles formations sont ouvertes sans diplôme ? Existe-t-il un titre professionnel ?'], ['f3', 'Quelles aides peuvent payer la formation et aider à vivre pendant ce temps ?'], ['f4', 'Mon expérience peut-elle compter pour obtenir le diplôme (VAE) ?']]],
  ['Le travail au quotidien', [['q1', 'À quoi ressemble une journée ordinaire, heure par heure ?'], ['q2', 'Qu’est-ce qui rend ce métier exigeant : le corps, les horaires, le stress ?'], ['q3', 'Qu’est-ce qui peut empêcher d’exercer : santé, permis, âge, casier judiciaire ?'], ['q4', 'Quels aménagements existent avec un problème de santé ou un handicap ?']]],
  ['Après quelques années', [['p1', 'Quel salaire au début, puis après quelques années ?'], ['p2', 'Comment évoluer, et vers quels autres métiers aller avec cette expérience ?']]]
];

function _aqLignes(texte) { return String(texte || '').split('\n').map(function (t) { return t.trim(); }).filter(Boolean); }

// Questions à envoyer : celles choisies (dans l'ordre de la page), puis les siennes. Une phrase sans « ? » n'est pas une question.
function aqQuestionsChoisies(points, choix, libres) {
  var l = [];
  // Les questions nées des avis partent d'office (la personne peut les décocher) ; les autres seulement si elle les coche.
  (points || []).forEach(function (t) { if ((choix || {})['m:' + t] !== false) { l.push(t); } });
  AQ_QUESTIONS_ASSISTANT.forEach(function (g) { g[1].forEach(function (x) { if ((choix || {})[x[0]]) { l.push(x[1]); } }); });
  return l.concat(_aqLignes(libres).filter(function (t) { return t.indexOf('?') !== -1; }));
}
// Nombre de phrases écrites sans « ? » : elles ne partent pas, la page le dit.
function aqLignesSansQuestion(libres) { return _aqLignes(libres).filter(function (t) { return t.indexOf('?') === -1; }).length; }
// Première lettre de chaque ligne en majuscule, sans toucher au reste.
function aqMajuscules(texte) {
  return String(texte || '').replace(/(^|\n)([ \t]*)(\p{Ll})/gu, function (m, avant, blancs, lettre) { return avant + blancs + lettre.toLocaleUpperCase('fr'); });
}

// La zone de recherche en mots : dep = « Dordogne (24) » ; ville = texte saisi ; rayon = '10', '30', '50' ou ''.
function aqZone(dep, ville, rayon) {
  var v = String(ville || '').trim();
  if (v && rayon) { return 'dans un rayon de ' + rayon + ' km autour de ' + [v, dep].filter(Boolean).join(', ') + ', y compris dans les départements voisins'; }
  return v ? [v + ' et ses environs', dep].filter(Boolean).join(', ') : dep ? 'le département : ' + dep : '';
}

// Le texte copié pour l'assistant en ligne (validé avec la maquette).
function aqDemandeAssistant(nom, zone, questions) {
  return 'Je m’intéresse au métier « ' + nom + ' » en France.' + (zone ? '\nQuand je dis « près de chez moi », je parle de cette zone : ' + zone + '.' : '') + '\n' +
    'Répondez en français, avec des mots simples et des phrases courtes : la réponse doit être facile à lire.\n\n' +
    'Présentez la réponse ainsi :\n' +
    '- Au début, un encadré « L’essentiel » en trois lignes.\n' +
    '- Ensuite, chaque question en grand titre, avec son numéro et un symbole en rapport. Recopiez la question telle quelle.\n' +
    '- Sous chaque titre : la réponse en une phrase en gras, puis trois à cinq points très courts.\n' +
    '- Devant chaque point : ✅ si c’est vérifié (avec le lien), ⚠️ si c’est incertain, ❌ si vous n’avez pas trouvé.\n' +
    '- Un trait entre deux questions. Un tableau pour comparer des formations ou des offres.\n' +
    '- À la fin, trois questions à poser à une personne qui fait ce métier.\n\n' +
    'N’inventez rien : surtout pas de chiffres, de dates ni d’offres. Si vous ne pouvez pas consulter Internet, dites-le tout au début.\n' +
    'Pour les offres : le lien et la date de chacune. Pour les formations : l’organisme, la ville, la durée, la prochaine rentrée et le lien.\n\n' +
    'Mes questions :\n' + ((questions || []).length ? questions.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') : '(aucune question choisie pour le moment)');
}

// Page des offres de France Travail. depCode = '24' ; codeCommune = code INSEE quand la ville est reconnue.
function aqLienOffres(nom, depCode, codeCommune, rayon) {
  var lieux = codeCommune ? '&lieux=' + codeCommune + (rayon ? '&rayon=' + rayon : '') : depCode ? '&lieux=' + depCode + 'D' : '';
  return 'https://candidat.francetravail.fr/offres/recherche?motsCles=' + encodeURIComponent(nom) + lieux + '&offresPartenaires=true';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { aqDecouperAcces: aqDecouperAcces, aqQuotidien: aqQuotidien, aqAvenir: aqAvenir, aqMarquesSansLigne: aqMarquesSansLigne,
    aqPoints: aqPoints, aqTitreQuestions: aqTitreQuestions, aqSections: aqSections, aqTexteQuestions: aqTexteQuestions, aqFeuilleEnquete: aqFeuilleEnquete, aqEtatAExporter: aqEtatAExporter, aqEtatDepuisFichier: aqEtatDepuisFichier,
    AQ_QUESTIONS_ASSISTANT: AQ_QUESTIONS_ASSISTANT, aqQuestionsChoisies: aqQuestionsChoisies, aqLignesSansQuestion: aqLignesSansQuestion, aqMajuscules: aqMajuscules, aqZone: aqZone, aqDemandeAssistant: aqDemandeAssistant, aqLienOffres: aqLienOffres };
}
