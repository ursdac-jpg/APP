/* Brique « Décrire ma situation » (consignes 932, 933 et 938, 15/12/2026) : cinq questions à choix, un champ pour les chiffres, le récit libre,
   puis un message prêt à copier vers un assistant en ligne. Rien n’est enregistré ; la réponse reste chez l’assistant (rien à recopier ici).
   Partagée par la page « Les aides » (entrée sous les choix) et par les fiches d’aide (à la place de « Aller plus loin »).
   La partie pure (questions, message) est testée par tests/lesAidesSituation.test.js ; le rendu s’appuie sur les briques de « Comprendre le cadre ». */

var LES_AIDES_SITUATION_NON = 'non';

// Les questions guidées, en trois groupes (« Ma situation », « Santé et déplacements », « Argent et urgence »), puis « Ce que je voudrais savoir ».
// Chaque question propose « Je préfère ne pas répondre ». multiple : plusieurs cases possibles ; « rien » exclut les autres cases.
// famille : une question déjà traitée par un choix de la même famille sur la page n’est pas reposée. sansSituation : seulement si aucune situation n’est choisie.
var LES_AIDES_SITUATION_GROUPES = { situation: 'Ma situation', sante: 'Santé et déplacements', argent: 'Argent et urgence' };
var LES_AIDES_SITUATION_QUESTIONS = [
  { id: 'themes', groupe: 'situation', sansSituation: true, titre: 'Ce qui me concerne', multiple: true, mot: 'Ce qui me concerne', choixDyn: 'themes', choix: [] },
  { id: 'activite', groupe: 'situation', famille: 'statut', titre: 'Ce que je fais en ce moment', multiple: false, mot: 'Ce que je fais en ce moment', choix: [
    ['plein', 'Je travaille à temps plein'], ['partiel', 'Je travaille à temps partiel'], ['cherche', 'Je cherche un emploi'],
    ['formation', 'Je suis en formation ou en études'], ['arret', 'Je suis en arrêt maladie'], ['retraite', 'Je suis à la retraite'],
    ['aucune', 'Je ne travaille pas pour l’instant']
  ] },
  { id: 'recu', groupe: 'situation', titre: 'Ce que je reçois déjà', multiple: true, mot: 'Ce que je reçois déjà', choix: [
    ['salaire', 'Un salaire'], ['chomage', 'L’allocation chômage'], ['rsa', 'Le RSA'], ['activite', 'La prime d’activité'],
    ['logement', 'Une aide au logement'], ['pension', 'Une pension (invalidité, retraite)'], ['aah', 'L’AAH'], ['rien', 'Aucune de ces aides']
  ] },
  { id: 'foyer', groupe: 'situation', famille: 'foyer', titre: 'Mon foyer', multiple: false, mot: 'Mon foyer', choix: [
    ['seul', 'Je vis seul·e'], ['couple', 'Je vis en couple'], ['seulenfants', 'Je vis seul·e avec enfant(s)'],
    ['coupleenfants', 'Je vis en couple avec enfant(s)'], ['heberge', 'Je suis hébergé·e chez un proche']
  ] },
  { id: 'enfants', groupe: 'situation', famille: 'foyer', titre: 'Mes enfants à charge', multiple: true, mot: 'Mes enfants à charge', choix: [
    ['moins3', 'Un enfant de moins de 3 ans'], ['3a5', 'Un enfant de 3 à 5 ans'], ['6a17', 'Un enfant de 6 à 17 ans'], ['18plus', 'Un enfant de 18 ans ou plus'],
    ['handicap', 'Un enfant handicapé ou gravement malade'], ['rien', 'Aucun enfant à charge']
  ] },
  { id: 'logement', groupe: 'situation', famille: 'logement', titre: 'Mon logement', multiple: false, mot: 'Mon logement', choix: [
    ['prive', 'Locataire dans le privé'], ['social', 'Locataire en logement social'], ['proprio', 'Propriétaire'],
    ['heberge', 'Hébergé·e'], ['sansstable', 'Sans logement stable']
  ] },
  { id: 'france', groupe: 'situation', famille: 'sejour', titre: 'Ma situation en France', explication: 'Certaines aides dépendent de votre situation en France.', multiple: false, mot: 'Ma situation en France', choix: [
    ['fr', 'Je suis français·e'], ['ue', 'Je suis citoyen·ne de l’Union européenne'], ['titre', 'J’ai un titre de séjour en cours de validité'],
    ['cours', 'Ma demande de titre de séjour ou d’asile est en cours'], ['sans', 'Je n’ai pas de titre de séjour']
  ] },
  { id: 'diplome', groupe: 'situation', titre: 'Mon diplôme', multiple: false, mot: 'Mon diplôme', choix: [
    ['aucun', 'Aucun diplôme'], ['cap', 'CAP ou BEP'], ['bac', 'Baccalauréat'], ['sup', 'Bac+2 ou plus'], ['formation', 'Je suis en formation']
  ] },
  { id: 'handiqui', groupe: 'sante', famille: 'sante', titre: 'Handicap, maladie ou perte d’autonomie : qui est concerné ?', multiple: true, mot: 'Handicap, maladie ou perte d’autonomie, personne concernée', choix: [
    ['moi', 'Moi'], ['conjoint', 'Mon conjoint ou ma conjointe'], ['enfant', 'Mon enfant'], ['proche', 'Un proche'], ['rien', 'Personne']
  ] },
  { id: 'handireco', groupe: 'sante', famille: 'sante', titre: 'Reconnaissance du handicap ou de la maladie', multiple: false, mot: 'Reconnaissance du handicap ou de la maladie', choix: [
    ['reconnue', 'Reconnue (RQTH, AAH, invalidité, longue maladie)'], ['cours', 'Demande en cours'], ['aucune', 'Pas de reconnaissance']
  ] },
  { id: 'deplacements', groupe: 'sante', titre: 'Mes déplacements', multiple: false, mot: 'Mes déplacements', choix: [
    ['sanspermis', 'Je n’ai pas le permis'], ['sansvehicule', 'J’ai le permis mais pas de véhicule'], ['vehicule', 'J’ai le permis et un véhicule'], ['impossible', 'Je ne peux pas conduire']
  ] },
  { id: 'argent', groupe: 'argent', famille: 'ress', titre: 'Mes difficultés d’argent', multiple: true, mot: 'Mes difficultés d’argent', choix: [
    ['impayes', 'Des loyers ou des factures impayés'], ['dettes', 'Des dettes'], ['banque', 'Pas de compte bancaire'], ['rien', 'Aucune de ces difficultés']
  ] },
  { id: 'urgence', groupe: 'argent', titre: 'Est-ce urgent ?', multiple: false, mot: 'Urgence', choix: [
    ['echeance', 'Une échéance approche'], ['immediate', 'Je suis en difficulté immédiate'], ['renseigne', 'Je me renseigne']
  ] },
  // La 6e question ne décrit pas la situation : elle règle ce que le message demande à l’assistant (une phrase par case cochée).
  { id: 'savoir', groupe: '', titre: 'Ce que je voudrais savoir', multiple: true, demande: true, choix: [
    ['droits', 'À quelles aides je peux avoir droit', 'Dis-moi quelles aides peuvent me concerner et à quelles conditions.'],
    ['cumul', 'Si mes aides se cumulent', 'Dis-moi si mes aides se cumulent ou non dans ma situation, et ce qui change si je travaille ou si mes revenus changent.'],
    ['changement', 'Ce qui change avec un changement dans ma vie (reprise d’emploi, fin de contrat, déménagement, naissance, séparation, retraite)', 'Explique-moi ce que ce changement modifie pour mes aides, ce que je dois déclarer et dans quels délais.'],
    ['demarche', 'Comment faire ma demande, pas à pas', 'Explique-moi pas à pas comment faire la demande : où, avec quels papiers, dans quel ordre.'],
    ['decision', 'Comprendre une décision que j’ai reçue (refus, aide arrêtée, somme à rendre)', 'Aide-moi à comprendre cette décision : ce qu’elle veut dire, ce que je peux faire ensuite et à qui m’adresser. Ne rédige pas de courrier à ma place.'],
    ['lieu', 'Où aller près de chez moi et quoi apporter', 'Dis-moi où m’adresser près de chez moi, et quoi apporter ou demander au rendez-vous.']
  ] }
];
// Sans aucune case cochée, la demande reste celle validée le 15/12/2026 : aides possibles, cumul, ordre des démarches.
var LES_AIDES_SITUATION_DEMANDE_PAR_DEFAUT = 'Explique-moi avec des mots simples quelles aides peuvent me concerner, si elles se cumulent ou non dans ma situation, et dans quel ordre faire les démarches.';
var LES_AIDES_SITUATION_CHIFFRES = 'Mes revenus et mon temps de travail, si vous voulez les donner';

function lesAidesSituationEchapper(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function lesAidesSituationNomDepartement(dep) { return { '24': 'la Dordogne', '87': 'la Haute-Vienne' }[dep] || ''; }
// Les cases d’une question : fixes, ou (thèmes) les situations de la page Les aides, source unique : data/aides.js.
function lesAidesSituationChoixDe(q) {
  if (q.choixDyn === 'themes') { return (typeof AIDES_ENTONNOIR !== 'undefined' ? AIDES_ENTONNOIR : []).map(function (s) { return [s[0], s[1]]; }); }
  return q.choix;
}
// Première lettre en minuscule pour la phrase, sauf un sigle (CAP, RSA, AAH...).
function _lasMinuscule(t) { return /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }

// Les réponses données, en phrases pour le message : une ligne par question répondue ; « Je préfère ne pas répondre » n’écrit rien.
function lesAidesSituationReponsesEnLignes(reponses, visibles) {
  var lignes = [];
  (visibles || LES_AIDES_SITUATION_QUESTIONS).forEach(function (q) {
    if (q.demande) { return; }
    var codes = ((reponses || {})[q.id] || []).filter(function (c) { return c !== LES_AIDES_SITUATION_NON; });
    var textes = codes.map(function (c) {
      var t = lesAidesSituationChoixDe(q).filter(function (x) { return x[0] === c; })[0];
      return t ? (q.choixDyn ? t[1] : _lasMinuscule(t[1])) : '';
    }).filter(Boolean);
    if (textes.length) { lignes.push(q.mot + ' : ' + textes.join(', ') + '.'); }
  });
  return lignes;
}

// Les choix déjà faits sur la page, un par un (chacun peut être décoché) : { id, kind, famille, texte }.
// kind : sit, bes, rep, age, rapide, recherche, dep. Les lignes du message regroupent les choix de même genre.
var LES_AIDES_SITUATION_GENRES = {
  sit: ['Mes situations sur la page Les aides : ', ' ; ', '.'], bes: ['Mes besoins : ', ' ; ', '.'],
  rep: ['Mes réponses aux questions de la page : ', ' ; ', '.'], age: ['Mon âge : ', ' ; ', '.'],
  rapide: ['', '', 'J’ai besoin d’une réponse rapide.'], recherche: ['Ma recherche sur la page : « ', ' ; ', ' ».'], dep: ['Mon département : ', ' ; ', '.']
};
function lesAidesSituationChoixActifs(chips, exclus) {
  return (chips || []).filter(function (c) { return !(exclus || {})[c.id]; });
}
function lesAidesSituationLignesChoix(chips) {
  var lignes = [];
  Object.keys(LES_AIDES_SITUATION_GENRES).forEach(function (k) {
    var g = LES_AIDES_SITUATION_GENRES[k], liste = (chips || []).filter(function (c) { return c.kind === k; });
    if (!liste.length) { return; }
    lignes.push(k === 'rapide' ? g[2] : g[0] + liste.map(function (c) { return c.texte; }).join(g[1]) + g[2]);
  });
  return lignes;
}
// Une question déjà traitée par un choix de la page (même famille de choix) n’est pas reposée : pas de doublon.
function lesAidesSituationQuestionsVisibles(chipsActifs, options) {
  // « Ce qui me concerne » n’a de sens que sur la page, sans situation choisie ; dans une fiche d’aide (options.aide), l’aide donne déjà le sujet.
  var sansSituation = !(options && options.aide) && !(chipsActifs || []).some(function (c) { return c.kind === 'sit'; });
  return LES_AIDES_SITUATION_QUESTIONS.filter(function (q) {
    if (q.sansSituation && !sansSituation) { return false; }
    return !(q.famille && (chipsActifs || []).some(function (c) { return c.famille === q.famille; }));
  });
}

// Les phrases de demande des cases cochées à la question « Ce que je voudrais savoir » (dans l’ordre de la liste).
function lesAidesSituationDemandes(reponses) {
  var q = LES_AIDES_SITUATION_QUESTIONS.filter(function (x) { return x.demande; })[0];
  var codes = ((reponses || {})[q.id] || []);
  return q.choix.filter(function (c) { return codes.indexOf(c[0]) !== -1; }).map(function (c) { return c[2]; });
}

// Le message envoyé à l’assistant. ctx : { choix: [phrases], reponses, chiffres, texte, aide }.
// Le socle (date du jour, recherche web obligatoire) est celui de « Comprendre le cadre », repris sans changement.
function lesAidesSituationMessage(socle, ctx) {
  ctx = ctx || {};
  var lignes = [];
  if (socle) { lignes.push(socle, ''); }
  lignes.push(ctx.aide ? 'Je cherche des informations sur une aide en France. Voici ma situation.' : 'Je cherche des aides en France. Voici ma situation.');
  if (ctx.aide) { lignes.push('L’aide qui m’intéresse : « ' + ctx.aide + ' ».'); }
  (ctx.choix || []).forEach(function (c) { if (c) { lignes.push(c); } });
  lesAidesSituationReponsesEnLignes(ctx.reponses, ctx.visibles).forEach(function (l) { lignes.push(l); });
  if (String(ctx.chiffres || '').trim()) { lignes.push('Mes revenus et mon temps de travail : ' + String(ctx.chiffres).trim() + '.'); }
  if (String(ctx.texte || '').trim()) { lignes.push('Je décris ma situation ainsi : « ' + String(ctx.texte).trim() + ' »'); }
  lignes.push('');
  var demandes = lesAidesSituationDemandes(ctx.reponses);
  (demandes.length ? demandes : [LES_AIDES_SITUATION_DEMANDE_PAR_DEFAUT]).forEach(function (d) { lignes.push(d); });
  lignes.push(
    'S’il te manque un renseignement (mes revenus, mon temps de travail, la date de début de mon contrat…), pose-moi tes questions avant de conclure, deux au maximum à la fois, puis attends mes réponses. Vouvoie-moi.',
    'Réponds avec des phrases courtes, pas à pas : d’abord ce que je peux faire en premier, puis la suite. Pour chaque aide, donne le lien de la source officielle et la date de l’information.',
    'Tiens compte de mes réponses pour la suite de notre conversation et affine. Si tu n’es pas sûr, dis-le. Ne décide pas à ma place : explique, je choisis.');
  return lignes.join('\n');
}

// Le récapitulatif montré à la place du message (la personne n'a pas à lire le message sauf si elle le demande) : ce qu'elle a choisi et écrit, en mots simples.
// ctx : { aide, puces: [textes affichés des choix de la page encore cochés], reponses, visibles, chiffres, texte }.
function lesAidesSituationRecapitulatif(ctx) {
  ctx = ctx || {};
  var l = [];
  if (ctx.aide) { l.push('L’aide : « ' + ctx.aide + ' »'); }
  (ctx.puces || []).forEach(function (p) { if (p) { l.push(p); } });
  lesAidesSituationReponsesEnLignes(ctx.reponses, ctx.visibles).forEach(function (x) { l.push(x.replace(/\.$/, '')); });
  var savoir = lesAidesSituationDemandesTitres(ctx.reponses);
  if (savoir.length) { l.push('Ce que je voudrais savoir : ' + savoir.join(' ; ')); }
  if (String(ctx.chiffres || '').trim()) { l.push('Revenus et temps de travail : ' + String(ctx.chiffres).trim()); }
  if (String(ctx.texte || '').trim()) { l.push('Ma description : « ' + String(ctx.texte).trim() + ' »'); }
  return l;
}
function lesAidesSituationDemandesTitres(reponses) {
  var q = LES_AIDES_SITUATION_QUESTIONS.filter(function (x) { return x.demande; })[0];
  var codes = ((reponses || {})[q.id] || []);
  return q.choix.filter(function (c) { return codes.indexOf(c[0]) !== -1; }).map(function (c) { return _lasMinuscule(c[1]); });
}

// Faut-il au moins quelque chose à envoyer ? Un message sans aucune donnée ne sert à rien : la page le dit.
function lesAidesSituationAQuelqueChose(etat, choix) {
  var e = etat || {};
  var reponse = LES_AIDES_SITUATION_QUESTIONS.some(function (q) {
    return ((e.rep || {})[q.id] || []).some(function (c) { return c !== LES_AIDES_SITUATION_NON; });
  });
  return !!(String(e.texte || '').trim() || String(e.chiffres || '').trim() || reponse || (choix || []).length);
}

// Une réponse cochée ou choisie : « aucune » et « préfère ne pas répondre » excluent les autres cases de la même question.
function lesAidesSituationBasculer(liste, code, multiple) {
  var l = (liste || []).slice();
  var pos = l.indexOf(code);
  if (!multiple) { return code ? [code] : []; }
  if (pos !== -1) { l.splice(pos, 1); return l; }
  if (code === 'rien' || code === LES_AIDES_SITUATION_NON) { return [code]; }
  return l.filter(function (c) { return c !== 'rien' && c !== LES_AIDES_SITUATION_NON; }).concat(code);
}

// ---------------------------------------------------------------------------
// Rendu et câblage (navigateur seulement)
// ---------------------------------------------------------------------------
var _lesAidesSituationEtats = {};
var _lesAidesSituationCfgs = {};
function _lasEtat(cle) {
  if (!_lesAidesSituationEtats[cle]) { _lesAidesSituationEtats[cle] = { ouvert: false, etape: 'saisie', rep: {}, chiffres: '', texte: '', exclus: {}, voir: false, message: '', erreur: '' }; }
  return _lesAidesSituationEtats[cle];
}

function _lasHtmlQuestion(cle, q, etat) {
  var id = 'las-' + cle + '-' + q.id, choisies = etat.rep[q.id] || [], liste = lesAidesSituationChoixDe(q);
  var expl = q.explication ? '<p class="las-explication">' + lesAidesSituationEchapper(q.explication) + '</p>' : '';
  if (q.multiple) {
    return '<fieldset class="las-question las-cases"><legend class="las-legende">' + lesAidesSituationEchapper(q.titre) + '</legend>' + expl + '<div class="las-cases-liste">' +
      liste.concat([[LES_AIDES_SITUATION_NON, 'Je préfère ne pas répondre']]).map(function (c) {
        return '<div class="form-check"><input class="form-check-input" type="checkbox" id="' + id + '-' + c[0] + '" data-las-check="' + q.id + '" data-las-cle="' + cle + '" value="' + c[0] + '"' + (choisies.indexOf(c[0]) !== -1 ? ' checked' : '') + '>' +
          '<label class="form-check-label" for="' + id + '-' + c[0] + '">' + lesAidesSituationEchapper(c[1]) + '</label></div>';
      }).join('') + '</div></fieldset>';
  }
  return '<div class="las-question"><label class="las-legende" for="' + id + '">' + lesAidesSituationEchapper(q.titre) + '</label>' + expl +
    '<select class="form-select" id="' + id + '" data-las-select="' + q.id + '" data-las-cle="' + cle + '"><option value="">Choisir…</option>' +
    liste.concat([[LES_AIDES_SITUATION_NON, 'Je préfère ne pas répondre']]).map(function (c) {
      return '<option value="' + c[0] + '"' + (choisies[0] === c[0] ? ' selected' : '') + '>' + lesAidesSituationEchapper(c[1]) + '</option>';
    }).join('') + '</select></div>';
}

function _lasHtmlGroupes(cle, etat, visibles) {
  var html = '';
  Object.keys(LES_AIDES_SITUATION_GROUPES).forEach(function (g) {
    var liste = visibles.filter(function (q) { return q.groupe === g; });
    if (!liste.length) { return; }
    html += '<h3 class="las-groupe">' + lesAidesSituationEchapper(LES_AIDES_SITUATION_GROUPES[g]) + '</h3><div class="las-questions">' +
      liste.map(function (q) { return _lasHtmlQuestion(cle, q, etat); }).join('') + '</div>';
  });
  var demande = visibles.filter(function (q) { return q.demande; });
  return html + (demande.length ? '<div class="las-questions las-demande">' + demande.map(function (q) { return _lasHtmlQuestion(cle, q, etat); }).join('') + '</div>' : '');
}

function _lasHtmlOuvert(cle, cfg, etat, lib) {
  var chips = cfg.chips ? cfg.chips() : [];
  var actifs = lesAidesSituationChoixActifs(chips, etat.exclus);
  var tete = '<h2 class="las-titre"><i class="bi bi-chat-text" aria-hidden="true"></i> ' + lesAidesSituationEchapper(lib.bouton) + '</h2>' +
    '<div class="comprendre-le-cadre-encart"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> <div>Cela vous mène vers un assistant en ligne, en dehors de l’application. Vos échanges restent chez lui : rien à recopier ici, rien ne revient dans l’application. S’il vous pose des questions, répondez-lui directement là-bas.</div></div>';
  if (etat.etape === 'message') {
    var recap = _lasRecapDe(cle);
    return tete +
      '<h3 class="las-groupe las-groupe-premier">Ce que vous allez envoyer</h3>' +
      (recap.length ? '<ul class="las-recap">' + recap.map(function (x) { return '<li>' + lesAidesSituationEchapper(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="las-boutons"><button type="button" class="btn btn-primary" data-las-action="copier" data-las-cle="' + cle + '"><i class="bi bi-clipboard" aria-hidden="true"></i> Copier le message</button>' +
      '<button type="button" class="btn btn-outline-secondary" data-las-action="modifier" data-las-cle="' + cle + '">Modifier mes réponses</button>' +
      '<button type="button" class="btn btn-outline-secondary" data-las-action="voir" data-las-cle="' + cle + '" aria-expanded="' + (etat.voir ? 'true' : 'false') + '">' + (etat.voir ? 'Cacher le message' : 'Voir le message') + '</button></div>' +
      (etat.voir ? '<p class="las-etiquette">Le message complet, que vous pouvez corriger avant de le copier</p>' +
        '<textarea class="comprendre-le-cadre-textarea" rows="12" aria-label="Votre message pour l’assistant en ligne" data-las-message data-las-cle="' + cle + '">' + lesAidesSituationEchapper(etat.message) + '</textarea>' : '') +
      (typeof _comprendreLeCadreLiensAssistants === 'function' ? '<p class="las-etiquette mt-3">Copiez le message, puis ouvrez un assistant en ligne et collez-le :</p>' + _comprendreLeCadreLiensAssistants() + (typeof htmlVideoGeste === 'function' ? htmlVideoGeste('chatgpt-recherche-web') : '') : '') +
      '<div class="comprendre-le-cadre-encart comprendre-le-cadre-avert mt-2"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i> <div>La réponse peut contenir des erreurs. Vérifiez sur les sites officiels avant de compter dessus.</div></div>' +
      '<div class="las-boutons"><button type="button" class="btn btn-outline-secondary" data-las-action="fermer" data-las-cle="' + cle + '">' + lesAidesSituationEchapper(cfg.libelleFermer || 'Fermer') + '</button></div>';
  }
  return tete +
    (chips.length ? '<fieldset class="las-choix"><legend class="las-legende">' + lesAidesSituationEchapper(cfg.titreChoix || 'Vos choix sur la page') + '</legend>' +
      '<p class="las-etiquette">Décochez ce que vous ne voulez pas envoyer à l’assistant.</p><div class="las-puces">' + chips.map(function (c, i) {
        return '<div class="form-check las-puce"><input class="form-check-input" type="checkbox" id="las-' + cle + '-puce-' + i + '" data-las-puce="' + lesAidesSituationEchapper(c.id) + '" data-las-cle="' + cle + '"' + (etat.exclus[c.id] ? '' : ' checked') + '>' +
          '<label class="form-check-label" for="las-' + cle + '-puce-' + i + '">' + lesAidesSituationEchapper(c.affiche || c.texte) + '</label></div>';
      }).join('') + '</div></fieldset>' : '') +
    '<p class="las-etiquette">Des questions pour guider la discussion. Chacune propose « Je préfère ne pas répondre ». Les questions déjà traitées par vos choix ne sont pas reposées.</p>' +
    _lasHtmlGroupes(cle, etat, lesAidesSituationQuestionsVisibles(actifs, { aide: !!cfg.aide })) +
    '<label class="las-legende" for="las-' + cle + '-chiffres">' + lesAidesSituationEchapper(LES_AIDES_SITUATION_CHIFFRES) + ' (à compléter)</label>' +
    '<input type="text" class="form-control mb-2" id="las-' + cle + '-chiffres" data-las-chiffres data-las-cle="' + cle + '" placeholder="Par exemple : 900 euros par mois, 20 heures par semaine" value="' + lesAidesSituationEchapper(etat.chiffres) + '">' +
    '<div class="comprendre-le-cadre-encart comprendre-le-cadre-avert"><i class="bi bi-shield-lock" aria-hidden="true"></i> <div>N’écrivez pas votre nom, votre prénom, votre numéro de sécurité sociale, votre adresse ni vos coordonnées bancaires. Les montants et les situations, vous pouvez les écrire.</div></div>' +
    '<label class="las-legende" for="las-' + cle + '-texte">' + lesAidesSituationEchapper(cfg.libelleTexte || 'Décrire ma situation') + ' (à compléter)</label>' +
    '<textarea class="comprendre-le-cadre-textarea" rows="5" id="las-' + cle + '-texte" data-las-texte data-las-cle="' + cle + '" placeholder="' + lesAidesSituationEchapper(cfg.exemple || 'Par exemple : je viens de perdre mon emploi, je voudrais savoir si je peux cumuler le chômage avec une aide pour mon loyer…') + '">' + lesAidesSituationEchapper(etat.texte) + '</textarea>' +
    (typeof htmlAstuceDictee === 'function' ? htmlAstuceDictee('ligne') : '') +
    (etat.erreur ? '<p class="las-erreur" role="alert">' + lesAidesSituationEchapper(etat.erreur) + '</p>' : '') +
    '<div class="las-boutons"><button type="button" class="btn btn-primary" data-las-action="preparer" data-las-cle="' + cle + '">Préparer mon message <i class="bi bi-arrow-right" aria-hidden="true"></i></button>' +
    '<button type="button" class="btn btn-outline-secondary" data-las-action="fermer" data-las-cle="' + cle + '">' + lesAidesSituationEchapper(cfg.libelleFermer || 'Fermer') + '</button></div>';
}

function _lasHtmlContenu(cle) {
  var cfg = _lesAidesSituationCfgs[cle], etat = _lasEtat(cle);
  if (!cfg) { return ''; }
  var lib = cfg.libelle();
  if (!etat.ouvert) {
    return '<div class="las-entree"><span class="las-aide">' + lesAidesSituationEchapper(lib.aide) + '</span>' +
      '<button type="button" class="btn btn-outline-secondary" data-las-action="ouvrir" data-las-cle="' + cle + '" aria-expanded="false"><i class="bi bi-chat-text" aria-hidden="true"></i> ' + lesAidesSituationEchapper(lib.bouton) + '</button></div>';
  }
  return _lasHtmlOuvert(cle, cfg, etat, lib);
}

// cfg : { libelle() -> { bouton, aide }, chips() -> les choix déjà faits [{ id, kind, famille, texte }], titreChoix, libelleTexte, exemple, aide (titre de l’aide d’une fiche) }
function lesAidesSituationHtml(cle, cfg) {
  _lesAidesSituationCfgs[cle] = cfg;
  return '<div class="las-bloc" data-las-racine="' + cle + '"' + (_lasEtat(cle).ouvert ? ' data-las-ouvert="1"' : '') + '>' + _lasHtmlContenu(cle) + '</div>';
}
function lesAidesSituationRendre(cle) {
  if (typeof document === 'undefined') { return; }
  var zone = document.querySelector('[data-las-racine="' + cle + '"]');
  if (zone) {
    zone.innerHTML = _lasHtmlContenu(cle);
    if (_lasEtat(cle).ouvert) { zone.setAttribute('data-las-ouvert', '1'); } else { zone.removeAttribute('data-las-ouvert'); }
  }
}
// Ramène le haut de la brique à l'écran (sinon, après « Préparer mon message », la personne voit le bas de la page et doit remonter).
function _lasAmener(cle) {
  var zone = document.querySelector('[data-las-racine="' + cle + '"]');
  if (zone && zone.scrollIntoView) { zone.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
}
// Entrée de la page : le libellé suit l’avancement des choix (appelée à chaque changement de choix).
function lesAidesSituationActualiser(cle) {
  var etat = _lasEtat(cle);
  if (etat.etape === 'message' && etat.ouvert) { return; } // un message en cours de correction n’est pas remplacé
  lesAidesSituationRendre(cle);
}

function _lasMessageDe(cle) {
  var cfg = _lesAidesSituationCfgs[cle], etat = _lasEtat(cle);
  var socle = typeof _comprendreLeCadreSocleRecherche === 'function' ? _comprendreLeCadreSocleRecherche() : '';
  var actifs = lesAidesSituationChoixActifs(cfg.chips ? cfg.chips() : [], etat.exclus);
  return lesAidesSituationMessage(socle, { aide: cfg.aide || '', choix: lesAidesSituationLignesChoix(actifs), visibles: lesAidesSituationQuestionsVisibles(actifs, { aide: !!cfg.aide }), reponses: etat.rep, chiffres: etat.chiffres, texte: etat.texte });
}

function _lasRecapDe(cle) {
  var cfg = _lesAidesSituationCfgs[cle], etat = _lasEtat(cle);
  var actifs = lesAidesSituationChoixActifs(cfg.chips ? cfg.chips() : [], etat.exclus);
  return lesAidesSituationRecapitulatif({
    aide: cfg.aide || '', puces: actifs.map(function (c) { return c.affiche || c.texte; }),
    reponses: etat.rep, visibles: lesAidesSituationQuestionsVisibles(actifs, { aide: !!cfg.aide }), chiffres: etat.chiffres, texte: etat.texte
  });
}

function _lasClic(evenement) {
  var b = evenement.target && evenement.target.closest ? evenement.target.closest('[data-las-action]') : null;
  if (!b) { return; }
  var cle = b.getAttribute('data-las-cle'), action = b.getAttribute('data-las-action'), etat = _lasEtat(cle), cfg = _lesAidesSituationCfgs[cle];
  if (!cfg) { return; }
  if (action === 'ouvrir') {
    etat.ouvert = true; etat.etape = 'saisie'; etat.erreur = '';
    lesAidesSituationRendre(cle);
    _lasAmener(cle);
    if (typeof trackEvenement === 'function') { trackEvenement('les_aides_situation_ouverte', { lieu: cle.indexOf('fiche') === 0 ? 'fiche' : 'page' }); }
  } else if (action === 'fermer') {
    etat.ouvert = false; etat.etape = 'saisie'; etat.voir = false;
    lesAidesSituationRendre(cle);
    _lasAmener(cle);
  } else if (action === 'voir') {
    etat.voir = !etat.voir; lesAidesSituationRendre(cle);
  } else if (action === 'modifier') {
    etat.etape = 'saisie'; etat.voir = false; lesAidesSituationRendre(cle);
    _lasAmener(cle);
  } else if (action === 'preparer') {
    var utiles = lesAidesSituationChoixActifs(cfg.chips ? cfg.chips() : [], etat.exclus).filter(function (c) { return c.kind !== 'dep'; });
    if (!lesAidesSituationAQuelqueChose(etat, utiles.concat(cfg.aide ? [cfg.aide] : []))) {
      etat.erreur = 'Écrivez quelques mots ou répondez à une question, pour que le message ait quelque chose à dire.';
      lesAidesSituationRendre(cle);
      return;
    }
    etat.erreur = ''; etat.message = _lasMessageDe(cle); etat.etape = 'message'; etat.voir = false;
    lesAidesSituationRendre(cle);
    _lasAmener(cle);
    if (typeof trackEvenement === 'function') { trackEvenement('les_aides_situation_message_prepare', { lieu: cle.indexOf('fiche') === 0 ? 'fiche' : 'page' }); }
  } else if (action === 'copier') {
    var avant = b.innerHTML;
    var dire = function (m) { b.textContent = m; setTimeout(function () { b.innerHTML = avant; }, 2500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(etat.message).then(function () { dire('Message copié'); }, function () { dire('Copie impossible : ouvrez « Voir le message »'); });
    } else { dire('Copie impossible : ouvrez « Voir le message »'); }
  }
}
function _lasChangement(evenement) {
  var c = evenement.target;
  if (!c || !c.getAttribute) { return; }
  var cle = c.getAttribute('data-las-cle');
  if (!cle || !_lesAidesSituationCfgs[cle]) { return; }
  var etat = _lasEtat(cle);
  if (c.hasAttribute('data-las-select')) {
    var q = c.getAttribute('data-las-select');
    etat.rep[q] = c.value ? [c.value] : [];
  } else if (c.hasAttribute('data-las-check')) {
    var qm = c.getAttribute('data-las-check');
    etat.rep[qm] = lesAidesSituationBasculer(etat.rep[qm], c.value, true);
    lesAidesSituationRendre(cle);
    var meme = document.getElementById(c.id);
    if (meme) { meme.focus(); }
  } else if (c.hasAttribute('data-las-puce')) {
    var id = c.getAttribute('data-las-puce');
    if (c.checked) { delete etat.exclus[id]; } else { etat.exclus[id] = true; }
    lesAidesSituationRendre(cle);
    var memeP = document.getElementById(c.id);
    if (memeP) { memeP.focus(); }
  }
}
function _lasSaisie(evenement) {
  var c = evenement.target;
  if (!c || !c.getAttribute) { return; }
  var cle = c.getAttribute('data-las-cle');
  if (!cle || !_lesAidesSituationCfgs[cle]) { return; }
  var etat = _lasEtat(cle);
  if (c.hasAttribute('data-las-texte')) { etat.texte = c.value; }
  else if (c.hasAttribute('data-las-chiffres')) { etat.chiffres = c.value; }
  else if (c.hasAttribute('data-las-message')) { etat.message = c.value; }
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', _lasClic);
  document.addEventListener('change', _lasChangement);
  document.addEventListener('input', _lasSaisie);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LES_AIDES_SITUATION_QUESTIONS: LES_AIDES_SITUATION_QUESTIONS, LES_AIDES_SITUATION_GROUPES: LES_AIDES_SITUATION_GROUPES, lesAidesSituationChoixDe: lesAidesSituationChoixDe, LES_AIDES_SITUATION_NON: LES_AIDES_SITUATION_NON,
    lesAidesSituationMessage: lesAidesSituationMessage, lesAidesSituationReponsesEnLignes: lesAidesSituationReponsesEnLignes, lesAidesSituationChoixActifs: lesAidesSituationChoixActifs, lesAidesSituationLignesChoix: lesAidesSituationLignesChoix, lesAidesSituationQuestionsVisibles: lesAidesSituationQuestionsVisibles, lesAidesSituationDemandes: lesAidesSituationDemandes, lesAidesSituationRecapitulatif: lesAidesSituationRecapitulatif,
    lesAidesSituationAQuelqueChose: lesAidesSituationAQuelqueChose, lesAidesSituationBasculer: lesAidesSituationBasculer,
    lesAidesSituationNomDepartement: lesAidesSituationNomDepartement
  };
}
