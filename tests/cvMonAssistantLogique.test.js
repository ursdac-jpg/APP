// « Directement aux modèles de CV » (consigne 639, refonte minimale consigne 650) : logique pure (modules/cv-mon-assistant/logique.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../modules/cv-mon-assistant/logique.js');

const lire = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');

test('deux façons de donner son CV : le dépôt (fichier ou texte collé, avec masquage) et le JSON déjà obtenu', () => {
  assert.deepStrictEqual(L.CMA_FACONS.map((f) => f.id), ['depot', 'json']);
  assert.strictEqual(L.cmaFacon('json').titre, 'Je fais la demande moi-même');
  assert.strictEqual(L.cmaFacon('inconnue'), null);
});

test('les CV réellement donnés : déposés ET relus ; rien pour le JSON', () => {
  const depot = { facon: 'depot', docs: [{ texte: ' Premier ', relu: true }, { texte: 'Jamais relu', relu: false }, { texte: '', relu: true }, { texte: 'Deuxième', relu: true }] };
  assert.deepStrictEqual(L.cmaCvDonnes(depot), ['Premier', 'Deuxième']);
  assert.deepStrictEqual(L.cmaCvDonnes({ facon: 'json', docs: [{ texte: 'ignoré', relu: true }] }), []);
  assert.deepStrictEqual(L.cmaCvDonnes(null), []);
});

test('une seule consigne pour un ou plusieurs CV : le préambule passe avant la consigne d’extraction', () => {
  assert.deepStrictEqual(L.cmaConsignes(), ['extraction-cv-preambule', 'extraction-cv']);
  assert.ok(L.CMA_NB_DOCS_MAX >= 3);
});

test('le message copié pour l\'assistant : le CV seul, ou chaque CV précédé de son repère', () => {
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [{ texte: ' Seul ', relu: true }] }), 'Seul');
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [{ texte: 'A', relu: true }, { texte: 'B', relu: true }] }), '=== CV 1 ===\nA\n\n=== CV 2 ===\nB');
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'json' }), '');
  assert.strictEqual(L.cmaTexteApresConsigne({}), '');
});

test('choisir son assistant : ce qui manque est dit en une phrase', () => {
  assert.strictEqual(L.cmaPeutChoisirAssistant({}).ok, false);
  assert.ok(/comment donner/.test(L.cmaPeutChoisirAssistant({}).raison));
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [{ texte: 'x', relu: false }] }).ok, false);
  assert.ok(/Déposez/.test(L.cmaPeutChoisirAssistant({ facon: 'depot' }).raison));
  // consigne 663 : le CV ET l'offre sont indispensables, puis la question de la lettre doit avoir reçu une réponse
  const cv = { texte: 'x', relu: true };
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv] }).ok, false);
  assert.ok(/offre/.test(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv] }).raison));
  assert.ok(/question sur la lettre/.test(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv], offre: 'Offre', lettre: { veut: null } }).raison));
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv], offre: 'Offre', lettre: { veut: false } }).ok, true);
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv], offre: 'Offre', lettre: { veut: true } }).ok, true);
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [cv], offre: '   ', lettre: { veut: false } }).ok, false);
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'json' }).ok, true);
});

test('le résumé de lecture compte expériences, formations et compétences, au pluriel quand il faut', () => {
  assert.strictEqual(L.cmaResumeLecture({ experiences: [1, 2], experiencesPerso: [1], formations: [1], competences: { savoirFaire: [1, 2], savoirEtre: [1], savoirs: [] } }),
    '3 expériences, 1 formation, 3 compétences');
  assert.strictEqual(L.cmaResumeLecture({}), '0 expérience, 0 formation, 0 compétence');
});

test('« Remplacer » vide le contenu importé mais jamais l\'identité, le permis, la photo ni les réglages', () => {
  const d = {
    identite: { nom: 'Exemple' }, permis: { possede: true }, photo: 'p', pdfReglages: { a: 1 },
    experiences: [{ poste: 'x' }], experiencesPerso: [1], formations: [1], langues: [1], certifications: ['c'], logiciels: ['l'], loisirs: ['o'], engagements: [1],
    competencesCV: ['a'], savoirEtreCV: ['b'], savoirsCV: ['c'], informationsNonClassees: ['i'], titreCV: 'Titre', ia: { cv: { profil: 'Accroche' } }
  };
  L.cmaViderContenuImporte(d);
  L.CMA_LISTES_IMPORTEES.forEach((k) => assert.deepStrictEqual(d[k], [], k));
  assert.strictEqual(d.titreCV, '');
  assert.strictEqual(d.ia.cv.profil, '');
  assert.deepStrictEqual(d.identite, { nom: 'Exemple' });
  assert.deepStrictEqual(d.permis, { possede: true });
  assert.strictEqual(d.photo, 'p');
  assert.deepStrictEqual(d.pdfReglages, { a: 1 });
  assert.strictEqual(L.cmaViderContenuImporte(null), null);
});

test('chaque liste vidée au remplacement est bien une clé que l\'import écrit (fusionnerDonnees)', () => {
  const app = lire('js', 'app.js');
  ['competencesCV', 'savoirEtreCV', 'savoirsCV', 'titreCV'].forEach((k) => assert.ok(app.indexOf('dossierCible.' + k) !== -1, k));
  ['experiences', 'experiencesPerso', 'formations', 'langues', 'certifications', 'logiciels', 'loisirs', 'engagements'].forEach((k) => {
    assert.ok(new RegExp("cle: '" + k + "'").test(app), k);
  });
});

test('aucun tiret long, aucun mot « IA » visible dans les textes du chemin', () => {
  ['logique.js', 'index.js'].forEach((f) => { assert.ok(!/[—–]/.test(lire('modules', 'cv-mon-assistant', f)), f); });
  L.CMA_FACONS.forEach((f) => { assert.ok(!/\bIA\b/.test(f.titre + f.phrase)); });
  assert.ok(!/\bIA\b/.test(L.CMA_REPERE_OFFRE + L.CMA_PHRASE_REIMPORT));
});

test('le chemin est ouvert et sa barre n\'a que deux repères : la page du chemin, puis « Vos documents »', () => {
  assert.strictEqual(L.CMA_OUVERT, true);
  assert.strictEqual(L.CMA_NAV_ETAPES.length, 2);
  assert.strictEqual(L.CMA_NAV_ETAPES[1].label, 'Vos documents');
});

test('« Directement aux modèles de CV » est une entrée à part de « Mes documents », pas un chemin de « Reprendre mon CV »', () => {
  const metiers = lire('data', 'metiers.js');
  const voies = metiers.slice(metiers.indexOf('var REPRENDRE_CV_VOIES = ['), metiers.indexOf('function _reprendreCvVoie('));
  assert.ok(!voies.includes('Directement aux modèles de CV'));
  assert.strictEqual((voies.match(/num: \d/g) || []).length, 3);
  const tableau = metiers.slice(metiers.indexOf('var MES_DOCUMENTS_PARCOURS = ['), metiers.indexOf('var INFOS_CARTE_ACCUEIL'));
  assert.ok(tableau.includes("btnId: 'btnCarteAccueilCvAssistant'"));
  assert.ok(tableau.includes('CMA_OUVERT'));
  assert.ok(/brancher\('btnCarteAccueilCvAssistant'[\s\S]{0,400}naviguerVers\('cv-mon-assistant-intro'\)/.test(metiers));
});

test('la présentation dit d\'emblée : forme et non fond, autonomie, CV et lettre (consigne 658)', () => {
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(src.includes('on ne travaille pas le fond, seulement la forme'));
  assert.ok(src.includes('demande de l’autonomie'));
  assert.ok(src.includes('lettre de motivation'));
  // le module s'appelle « Candidature express » ; « Mes Repères » n'a pas sa place ici
  assert.ok(src.includes('Candidature express') && !src.includes('Directement aux modèles de CV</h1>'));
  assert.ok(!src.includes('Mes Repères'));
  // consigne 661 : « pour qui » insiste sur l'autonomie et ne parle plus de « guidé pas à pas » ; « comment ça se passe » parle aussi de la lettre
  assert.ok(src.includes('quoi lui demander') && src.includes('comment le lui demander') && !src.includes('guidé pas à pas'));
  assert.ok(src.includes('Reprendre mon CV') && src.includes('Créer un nouveau CV') && src.includes('Ma lettre de motivation') && src.includes('Vous choisissez si vous voulez aussi une lettre de motivation'));
});

test('le bloc d\'import : deux choix (tout de suite coché d\'office, pas à pas) et trois étapes seulement (consigne 658)', () => {
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(src.includes('Importer tout de suite') && src.includes('Me guider pas à pas') && src.includes("e.guidage !== 'pas'") && src.includes("guidage: 'direct'"));
  assert.ok(src.includes('trois étapes expliquées'));
  assert.ok(!src.includes('Quand il a répondu, copiez sa réponse (le bloc de code).</li>'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.ok(css.includes('.cma-choix-import'));
});

test('les coordonnées de Candidature express : résumé de six informations, formulaire seulement si le minimum manque ou sur « Modifier » (consigne 659)', () => {
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(src.includes('cmaHtmlResumeCoordonnees') && src.includes('btnCmaModifierCoordonnees') && src.includes('Vous n’avez rien à faire') && src.includes('à compléter'));
  ['Prénom', 'Nom', 'Téléphone', 'E-mail', 'Code postal', 'Ville'].forEach((m) => assert.ok(src.includes("'" + m + "'"), m));
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(app.includes('cmaCoordFormulaire') && app.includes('cmaHtmlResumeCoordonnees()') && app.includes('_coordonneesRectangleOuvert = false'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.ok(css.includes('.cma-coord-ligne') && css.includes('.cma-coord-vide'));
});

test('étapes verrouillées dans l’ordre, offre indispensable, réponse explicite à la question de la lettre (consigne 663)', () => {
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(src.includes('_cmaAppliquerVerrous') && src.includes('appliquerVerrouBlocs') && src.includes("id: 'cmaBlocLettre'") && src.includes("id: 'cmaBloc2'") && src.includes("id: 'cmaBloc3'"));
  assert.ok(src.includes("lettre: { veut: null"), 'aucune réponse cochée d’office');
  assert.ok(!src.includes('Sans offre d’emploi, votre lettre sera générique'));
  assert.ok(src.includes('Indispensables') && src.includes('Un plus, si vous en avez') && src.includes('plus d’appui'));
  assert.ok(!src.includes('mieux vous connaître'));
  // CV, offre, puis recommandation avant motivation (la recommandation pèse davantage)
  const L2 = require('../modules/cv-mon-assistant/logique.js');
  assert.deepStrictEqual(L2.CMA_RECTANGLES.map((r) => r.type), ['cv', 'lettre-recommandation', 'lettre-motivation']);
  assert.strictEqual(L2.CMA_RECTANGLES[1].vide, 'Aucune');
  assert.strictEqual(L2.cmaLettreRepondue({ lettre: { veut: null } }), false);
  assert.strictEqual(L2.cmaLettreRepondue({ lettre: { veut: false } }), true);
  assert.strictEqual(L2.cmaOngletLettreNonDemandee({ facon: 'depot', lettre: { veut: false } }), true);
  assert.strictEqual(L2.cmaOngletLettreNonDemandee({ facon: 'depot', lettre: { veut: true } }), false);
  assert.strictEqual(L2.cmaOngletLettreNonDemandee({ facon: 'json', lettre: { veut: false } }), false);
  // l'onglet « Voir ma lettre » quand elle n'est pas demandée : une page qui explique et un bouton pour recommencer
  assert.ok(src.includes('cmaHtmlLettreNonDemandee') && src.includes('btnCmaRecommencerLettre') && src.includes('Recommencer avec une lettre'));
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.ok(css.includes('.cma-tuiles--deux') && css.includes('.cma-lettre-non'));
});

test('disquette : ce qui part est le travail de la personne, et revient à l’identique (consigne 663)', () => {
  const L3 = require('../modules/cv-mon-assistant/logique.js');
  assert.strictEqual(L3.cmaExporterEtat(null, false), null);
  assert.strictEqual(L3.cmaExporterEtat({ docs: [{ type: 'cv', texte: '', relu: false }], lettre: { veut: null }, offre: '' }, false), null, 'rien de touché : rien à garder');
  const e = { facon: 'depot', docs: [{ type: 'cv', texte: 'Mon CV', nom: 'cv.pdf', relu: true }, { type: 'lettre-recommandation', texte: 'Avis', relu: true }, { type: 'lettre-motivation', texte: '  ', relu: true }],
    lettre: { veut: true, mode: 'plafond', max: 1200 }, offre: 'Offre visée', assistantId: 'chatgpt', reponse: 'ne doit jamais partir', cvPrecedent: '{"gros":1}', choixDest: 'rh', nomDest: 'Mme Martin' };
  const sortie = L3.cmaExporterEtat(e, true);
  assert.strictEqual(sortie.docs.length, 2, 'un texte vide ne part pas');
  assert.ok(!('assistantId' in sortie) && !('reponse' in sortie) && !('cvPrecedent' in sortie), 'rien de propre à la séance');
  const retour = L3.cmaNormaliserEtat(JSON.parse(JSON.stringify(sortie)));
  assert.deepStrictEqual(retour.etat.docs, sortie.docs);
  assert.strictEqual(retour.etat.offre, 'Offre visée');
  assert.strictEqual(retour.etat.lettre.veut, true);
  assert.strictEqual(retour.etat.lettre.max, 1200);
  assert.strictEqual(retour.etat.choixDest, 'rh');
  assert.strictEqual(retour.versResultats, true);
  // la réponse « Non » à la lettre est gardée (elle débloque l'étape suivante), « pas encore répondu » aussi
  assert.strictEqual(L3.cmaNormaliserEtat(L3.cmaExporterEtat({ facon: 'depot', docs: [{ type: 'cv', texte: 'x', relu: true }], lettre: { veut: false }, offre: 'o' }, false)).etat.lettre.veut, false);
  assert.strictEqual(L3.cmaNormaliserEtat(L3.cmaExporterEtat({ facon: 'depot', docs: [{ type: 'cv', texte: 'x', relu: true }], lettre: { veut: null }, offre: 'o' }, false)).etat.lettre.veut, null);
  // un fichier abîmé ou inconnu ne casse rien ; le premier document est toujours un CV
  [null, undefined, 5, 'x', [], {}, { docs: 'x', lettre: 4, facon: 'zzz' }].forEach((b) => { const n = L3.cmaNormaliserEtat(b); assert.strictEqual(n.etat.docs[0].type, 'cv'); assert.strictEqual(n.versResultats, false); });
  assert.strictEqual(L3.cmaNormaliserEtat({ docs: [{ type: 'lettre-motivation', texte: 'L', relu: true }] }).etat.docs[0].type, 'cv');
  // branché dans js/app.js
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(app.includes('candidatureExpress: typeof cmaExporterEtatPourSauvegarde') && app.includes('cmaRestaurerEtatDepuisSauvegarde(modulesEtat.candidatureExpress'));
  const idx = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(idx.includes('function cmaExporterEtatPourSauvegarde') && idx.includes('window._cmaVersResultats = n.versResultats'));
});

test('l’aide contextuelle de la page de départ décrit les parties actuelles (consigne 663)', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const d = app.indexOf("'cv-mon-assistant': [");
  const bloc = app.slice(d, app.indexOf("'cv-mon-assistant-intro': [", d));
  ['#cmaBloc1', '#cmaBlocLettre', '#cmaBloc2', '#cmaBloc3', 'indispensables', 'quatre points'].forEach((m) => assert.ok(bloc.includes(m), m));
  assert.ok(!bloc.includes('trois parties'));
});

test('un point désactivé affiche sa raison près de la souris avec la bulle PARTAGÉE (jamais une 2e bulle), retirée dès qu’il s’ouvre', () => {
  const metiers = fs.readFileSync(path.join(__dirname, '..', 'data', 'metiers.js'), 'utf8');
  assert.ok(metiers.includes("corps.classList.add('bulle-info-hover')") && metiers.includes("'data-tooltip-souris'") && metiers.includes("corps.classList.remove('bulle-info-hover')"));
  assert.ok(!metiers.includes("corps.setAttribute('title'"), 'plus d’info-bulle native en double');
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(app.includes('bulle-info-hover[data-tooltip-souris]') && app.includes('pointeur.x + 14'));
});

test('l’Introduction parle de « Candidature express » : points de départ comptés, jamais « trois » en dur (consigne 663)', () => {
  const intro = fs.readFileSync(path.join(__dirname, '..', 'modules', 'introduction', 'index.js'), 'utf8');
  assert.ok(intro.includes('introNombreEnLettres(points.length)') && !intro.includes('trois points de départ'));
  assert.ok(intro.includes("typeof p.ouvert !== 'function' || p.ouvert()"));
  const dia = fs.readFileSync(path.join(__dirname, '..', 'modules', 'introduction', 'diaporama.js'), 'utf8');
  assert.ok(dia.includes('quatre points de départ') && dia.includes('Candidature express') && !dia.includes('trois points de départ'));
  const base = fs.readFileSync(path.join(__dirname, '..', 'data', 'baseConnaissancesERIP.js'), 'utf8');
  assert.ok(base.includes('Votre CV et l’offre d’emploi visée sont indispensables'));
});

test('le nouveau nom est partout : tuile de l\'accueil et recherche (l\'ancien nom reste un mot de recherche)', () => {
  const tuile = fs.readFileSync(path.join(__dirname, '..', 'data', 'metiers.js'), 'utf8');
  assert.ok(tuile.includes("titre: 'Candidature express'") && !tuile.includes("titre: 'Directement aux modèles de CV'"));
  const base = fs.readFileSync(path.join(__dirname, '..', 'data', 'baseConnaissancesERIP.js'), 'utf8');
  assert.ok(base.includes("titre: 'Candidature express'") && base.includes("'directement aux modeles'") && base.includes("'candidature rapide'"));
  // Denis (01/12/2026) : « chemin » ne doit pas mener ici (ni « chemin 4 » ni le mot dans la description) ; les mots des documents déposés y mènent
  assert.ok(!base.includes("'chemin 4'"));
  const entree = base.slice(base.indexOf("titre: 'Candidature express'"), base.indexOf("route:cv-mon-assistant-intro") + 30);
  assert.ok(!/chemin/i.test(entree), 'aucun mot « chemin » dans l’entrée de recherche');
  ['lettre de recommandation', 'recommandation', 'offre d emploi'].forEach((m) => assert.ok(entree.includes("'" + m + "'"), m));
});

test('le chemin reste minimal : direct vers « Vos documents », sans page « Vos informations », sans question à boutons', () => {
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(/naviguerVers\('resultats'\)/.test(src));
  assert.ok(!src.includes("naviguerVers('projet')") || /btnCmaCorrigerMain[\s\S]{0,200}naviguerVers\('projet'\)/.test(src), '« projet » seulement derrière « Corriger à la main »');
  ['cmaTexteLigneAVerifier', 'pointsAVerifier', 'passages', 'btnCmaDejaReponse'].forEach((mot) => assert.ok(!src.includes(mot), mot));
  // un seul aller-retour : la consigne est copiée pour l'assistant choisi, et une consigne seule pour qui a déjà son assistant
  assert.ok(src.includes('_cmaPromptComplet(cmaTexteApresConsigne(e))'));
  assert.ok(src.includes("phase: 'revenu'"));
  // étapes numérotées bien visibles, dictée selon l'appareil, collage à la main rangé à droite (consigne 657)
  assert.ok(src.includes('_cmaHtmlDictee') && src.includes('cma-colonne-main') && src.includes('Vous n’êtes pas obligé de garder cette phrase'));
  assert.equal(L.cmaSysteme('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32', 0), 'windows');
  assert.equal(L.cmaSysteme('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 'MacIntel', 0), 'mac');
  assert.equal(L.cmaSysteme('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 'MacIntel', 5), 'iphone');
  assert.equal(L.cmaSysteme('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', 'iPhone', 5), 'iphone');
  assert.equal(L.cmaSysteme('Mozilla/5.0 (Linux; Android 14; SM-S911B)', 'Linux armv8l', 5), 'android');
  assert.equal(L.cmaSysteme('Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64', 0), 'linux');
  assert.equal(L.cmaSysteme('', '', 0), '');
  assert.equal(L.CMA_DICTEE.length, 5);
  assert.ok(L.CMA_DICTEE.every(d => !/—|–/.test(d.texte)));
  // l'application ne peut pas rouvrir la conversation de la personne : aucun bouton « Rouvrir » (il ouvrirait une conversation vide), l'étape dit où la retrouver (consigne 656)
  assert.ok(!src.includes('window.open(') && !/Rouvrir/.test(src) && src.includes('_cmaEtapeRetourAssistant') && src.includes('N’en commencez pas une nouvelle'));
});

test('« Vos documents » reçoit le bloc du chemin, et les pages de l\'application n\'ont plus de reste du lot 4b', () => {
  const app = lire('js', 'app.js');
  assert.ok(app.includes('cmaHtmlVosDocuments(docActif)'));
  assert.ok(app.includes('cmaBrancherVosDocuments()'));
  ['cmaTexteLigneAVerifier', 'cmaHtmlBlocReimport', 'cmaBrancherBlocReimport', 'ligne-a-verifier', 'formationAnnee'].forEach((mot) => assert.ok(!app.includes(mot), mot));
  const src = lire('modules', 'cv-mon-assistant', 'index.js');
  assert.ok(src.includes('Cette partie travaille la forme, pas le fond.'));
  assert.ok(src.includes('Corriger à la main'));
});

test('l’offre d’emploi part après les CV, avec son repère, seulement pour le dépôt et seulement si elle est écrite', () => {
  const cv = (t) => ({ texte: t, relu: true });
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [cv('CV')], offre: '  Vendeur en magasin  ' }), 'CV\n\n' + L.CMA_REPERE_OFFRE + '\nVendeur en magasin');
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [cv('A'), cv('B')], offre: 'Offre' }), '=== CV 1 ===\nA\n\n=== CV 2 ===\nB\n\n' + L.CMA_REPERE_OFFRE + '\nOffre');
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [cv('CV')], offre: '   ' }), 'CV');
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'json', offre: 'Offre' }), '');
});

test('le préambule : un ou plusieurs CV, lettres, offre pour ordonner seulement, différences dites avant le JSON, aucune propriété JSON ajoutée', () => {
  const pre = lire('prompts', 'extraction-cv-preambule.md');
  ['=== CV 1 ===', L.CMA_REPERE_OFFRE].forEach((m) => assert.ok(pre.includes(m), m));
  assert.ok(/la plus complète, et à égalité la plus récente/.test(pre));
  assert.ok(/deux ou trois lignes/.test(pre));
  assert.ok(/aucune propriété au JSON/.test(pre));
  assert.ok(/compétences que l'employeur attend/.test(pre) && /impérativement en avant, en premier/.test(pre), 'compétences attendues par l’employeur mises en avant en premier');
  assert.ok(/quand aucun CV ne porte de titre, écris dans `presentation\.titre` l'intitulé du poste/.test(pre), 'le titre vient de l’offre quand le CV n’en a pas');
  assert.ok(L.CMA_INFO_OFFRE.join(' ').includes('le nom du poste écrit dans l’offre'), 'la personne est prévenue');
  assert.ok(/Le CV est la source la plus importante/.test(pre) && /La lettre de motivation pèse le moins/.test(pre), 'poids des documents');
  assert.ok(/qu'un tiers affirme/.test(pre), 'la lettre de recommandation compte comme preuve d’un tiers');
  assert.ok(/Une lettre de motivation seule ne crée jamais/.test(pre));
  ['suggestions', 'pointsAVerifier', 'ne concordent pas'].forEach((mot) => assert.ok(!pre.includes(mot), mot));
  assert.ok(!/[—–]/.test(pre), 'jamais de tiret cadratin ni demi-cadratin');
  assert.ok(!/IA/.test(pre), 'jamais le mot IA');
  assert.ok(lire('js', 'app.js').includes("'extraction-cv-preambule': 'prompts/extraction-cv-preambule.md'"), 'la consigne est chargée par l’application');
});

test('les lettres s’empilent avec le CV : chacune a son repère, numérotée par type, et ne comptent jamais comme un CV', () => {
  const d = (type, t) => ({ type, texte: t, relu: true });
  const e = { facon: 'depot', docs: [d('cv', 'Mon CV'), d('lettre-motivation', 'Ma lettre'), d('lettre-recommandation', 'Son avis'), d('lettre-motivation', 'Autre lettre'), { type: 'lettre-motivation', texte: 'jamais relue', relu: false }] };
  assert.deepStrictEqual(L.cmaCvDonnes(e), ['Mon CV']);
  assert.deepStrictEqual(L.cmaLettresDonnees(e).map((l) => l.type), ['lettre-motivation', 'lettre-motivation', 'lettre-recommandation']);
  assert.strictEqual(L.cmaTexteApresConsigne(e),
    '=== CV 1 ===\nMon CV\n\n=== LETTRE DE MOTIVATION 1 ===\nMa lettre\n\n=== LETTRE DE MOTIVATION 2 ===\nAutre lettre\n\n=== LETTRE DE RECOMMANDATION 1 ===\nSon avis');
  // une lettre ne suffit pas pour choisir l'assistant : il faut au moins un CV
  assert.strictEqual(L.cmaPeutChoisirAssistant({ facon: 'depot', docs: [d('lettre-motivation', 'Seule')] }).ok, false);
  e.offre = 'Offre visée'; e.lettre = { veut: false };
  assert.strictEqual(L.cmaPeutChoisirAssistant(e).ok, true);
  assert.strictEqual(L.cmaTypeDoc({ type: 'inconnu' }), 'cv');
});

test('sans offre ni lettre, rien d’autre que le CV ne part, et la consigne dit que ce n’est pas un défaut', () => {
  assert.strictEqual(L.cmaTexteApresConsigne({ facon: 'depot', docs: [{ type: 'cv', texte: 'Seul CV', relu: true }], offre: '' }), 'Seul CV');
  const pre = fs.readFileSync(path.join(__dirname, '..', 'prompts', 'extraction-cv-preambule.md'), 'utf8');
  ['LETTRE DE MOTIVATION 1', 'LETTRE DE RECOMMANDATION 1'].forEach((m) => assert.ok(pre.includes(m), m));
  assert.ok(/Il peut n'y avoir ni lettre ni offre d'emploi : c'est normal/.test(pre));
});

test('chaque carte explique ce qu\'elle fait en une phrase et en points, sans mot technique', () => {
  L.CMA_FACONS.forEach((f) => {
    assert.ok(f.phrase.length > 20 && f.points.length >= 3, f.id);
    assert.ok(!/JSON|\bIA\b/.test(f.titre + f.phrase + f.points.join(' ')), f.id);
  });
});

test('la page : deux cartes sur toute la largeur, boutons pleins, état d’un document expliqué, consigne centrée', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-mon-assistant', 'index.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  assert.ok(src.includes('class="cma-grille"'));
  assert.ok(/\.cma-parcours \.cma-grille \{[^}]*repeat\(2/.test(css));
  assert.ok(src.includes('data-cma-ajouter="') && src.includes('btn btn-primary'));
  assert.ok(src.includes('Texte collé par vous') && src.includes('relu et validé'));
  assert.ok(src.includes('cma-consigne-centre') && src.includes('btn btn-primary btn-lg'));
  assert.ok(/\.cma-parcours \.btn \{ min-height: 44px/.test(css), 'cibles tactiles confortables sur téléphone');
  const debut = css.indexOf('Directement aux modèles de CV » (consigne 650'); const bloc = css.slice(debut, css.indexOf('.cma-consigne-centre .btn', debut));
  assert.ok(debut > 0 && !/[—–]/.test(bloc));
});

test('compteurs : le nombre et la façon dont chaque document est arrivé (fichier ou texte collé)', () => {
  const d = (type, texte, nom) => ({ type, texte, nom: nom || '', relu: true });
  const e = { facon: 'depot', docs: [d('cv', 'a', 'cv.pdf'), d('cv', 'b'), d('cv', 'c'), d('lettre-recommandation', 'r', 'avis.pdf'), { type: 'lettre-motivation', texte: 'jamais relue', relu: false }] };
  const cvs = L.cmaDocsDonnes(e, 'cv');
  assert.strictEqual(cvs.length, 3);
  assert.strictEqual(L.cmaLibelleNombre('cv', 3), '3 CV');
  assert.strictEqual(L.cmaResumeVia(cvs), '1 fichier, 2 textes collés');
  assert.strictEqual(L.cmaLibelleNombre('lettre-recommandation', 1), '1 lettre de recommandation');
  assert.strictEqual(L.cmaLibelleNombre('lettre-motivation', 2), '2 lettres de motivation');
  assert.strictEqual(L.cmaDocsDonnes(e, 'lettre-motivation').length, 0, 'une lettre non relue ne compte pas');
  assert.strictEqual(L.cmaDocsDonnes({ facon: 'json', docs: e.docs }, 'cv').length, 0);
});

test('chaque rectangle explique ce qu\'on y met, sans mot technique ni tiret long', () => {
  assert.strictEqual(L.CMA_RECTANGLES.length, 3);
  L.CMA_RECTANGLES.forEach((r) => {
    const txt = r.info.join(' ');
    assert.ok(txt.length > 150, r.type);
    assert.ok(!/JSON|\bIA\b|[—–]/.test(txt + r.titre + r.vide), r.type);
  });
  const cv = L.CMA_RECTANGLES[0].info.join(' ');
  assert.ok(/masquer/.test(cv) && /Plusieurs CV/.test(cv) && /mélangeant/.test(cv), 'fichier avec masquage, texte collé, plusieurs CV mélangés');
  assert.ok(/ce qu’un tiers dit de vous/.test(L.CMA_RECTANGLES[1].info.join(' ')), 'la recommandation compte comme preuve d’un tiers');
  assert.ok(/poids plus léger/.test(L.CMA_RECTANGLES[2].info.join(' ')) && /lettre proche/.test(L.CMA_RECTANGLES[2].info.join(' ')));
  assert.ok(/autre parcours/.test(L.CMA_PHRASE_FOND) && /fond/.test(L.CMA_PHRASE_FOND));
});

test('la lettre de motivation écrite avec le CV : consigne ajoutée seulement si demandée, lettre lue dans la réponse, maximum de caractères', () => {
  assert.deepStrictEqual(L.cmaConsignes({ facon: 'depot', lettre: { veut: false } }), ['extraction-cv-preambule', 'extraction-cv']);
  assert.deepStrictEqual(L.cmaConsignes({ facon: 'depot', lettre: { veut: true } }), ['extraction-cv-preambule', 'extraction-cv-lettre', 'extraction-cv']);
  assert.deepStrictEqual(L.cmaConsignes({ facon: 'json', lettre: { veut: true } }), ['extraction-cv-preambule', 'extraction-cv'], 'pas de lettre quand la personne fait la demande elle-même');
  assert.strictEqual(L.cmaPlafondLettre({ facon: 'depot', lettre: { veut: true, mode: 'plafond', max: 1500 } }), 1500);
  assert.strictEqual(L.cmaPlafondLettre({ facon: 'depot', lettre: { veut: true, mode: 'libre', max: 1500 } }), 0);
  assert.strictEqual(L.cmaPlafondLettre({ facon: 'depot', lettre: { veut: false, mode: 'plafond', max: 1500 } }), 0);
  assert.deepStrictEqual(L.cmaLettreDepuisReponse({ objet: ' Candidature  au poste ', texte: 'Madame,\r\nMerci.' }), { objet: 'Candidature au poste', texte: 'Madame,\nMerci.' });
  assert.deepStrictEqual(L.cmaLettreDepuisReponse({ texte: 'Madame,\nMerci.' }), { objet: '', texte: 'Madame,\nMerci.' });
  assert.strictEqual(L.cmaLettreDepuisReponse({ texte: '  ' }), null);
  assert.strictEqual(L.cmaLettreDepuisReponse(null), null);
  const lettre = fs.readFileSync(path.join(__dirname, '..', 'prompts', 'extraction-cv-lettre.md'), 'utf8');
  assert.ok(/"lettre": \{ "objet"/.test(lettre) && /Une seule lettre/.test(lettre) && /S'il n'y a pas d'offre/.test(lettre) && /commence par la formule d'appel/.test(lettre));
  assert.ok(!/[—–]/.test(lettre) && !/\bIA\b/.test(lettre));
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8').includes("'extraction-cv-lettre': 'prompts/extraction-cv-lettre.md'"));
});

test('la lettre en texte à coller : ligne « À l’attention de » posée, remplacée ou retirée, consigne du destinataire seulement avec un maximum', () => {
  assert.strictEqual(L.cmaLigneAttention('recrutement'), 'À l’attention du service recrutement,');
  assert.strictEqual(L.cmaLigneAttention('rh'), 'À l’attention du service des ressources humaines,');
  assert.strictEqual(L.cmaLigneAttention('personne', ' Madame Martin '), 'À l’attention de Madame Martin,');
  assert.strictEqual(L.cmaLigneAttention('personne', '  '), '');
  assert.strictEqual(L.cmaLigneAttention('aucune'), '');
  const corps = 'Madame, Monsieur,\nMerci.';
  const avec = L.cmaTexteAvecAttention(corps, 'À l’attention du service recrutement,');
  assert.strictEqual(avec, 'À l’attention du service recrutement,\n\n' + corps);
  assert.strictEqual(L.cmaTexteAvecAttention(avec, 'À l’attention de Madame Martin,'), 'À l’attention de Madame Martin,\n\n' + corps, 'la ligne est remplacée, jamais empilée');
  assert.strictEqual(L.cmaTexteAvecAttention(avec, ''), corps, 'la ligne est retirée');
  assert.strictEqual(L.cmaCorpsSansAttention(corps), corps);
  assert.deepStrictEqual(L.CMA_CHOIX_DESTINATAIRE.map((c) => c.id), ['recrutement', 'rh', 'personne', 'aucune']);
  assert.ok(/offre/.test(L.cmaConsigneDestinataire(1500)) && /À l’attention de/.test(L.cmaConsigneDestinataire(1500)));
  assert.strictEqual(L.cmaConsigneDestinataire(0), '');
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-mon-assistant', 'index.js'), 'utf8');
  const page = src.slice(src.indexOf('function cmaHtmlPageLettre'), src.indexOf('function cmaBrancherPageLettre'));
  ['texteLettreColler', 'btnCopierTexteColler', '_htmlCompteurLettre'].forEach((m) => assert.ok(page.includes(m), m));
  ['Mise en page', 'Feuille A4', 'Message par mail', 'police', 'couleur'].forEach((m) => assert.ok(!page.includes(m), 'absent de la page : ' + m));
  assert.ok(!/[—–]/.test(src.slice(src.indexOf('La page de la lettre, propre au module'))));
});

test('changer sa lettre : JSON de la lettre seule, phrases à envoyer à l’assistant, rappel du maximum, bouton de retour de « Corriger à la main » (consigne 653)', () => {
  assert.deepStrictEqual(L.cmaLettreSeuleDepuisObjet({ lettre: { objet: 'O', texte: 'Madame,\nMerci.' } }), { objet: 'O', texte: 'Madame,\nMerci.' });
  assert.deepStrictEqual(L.cmaLettreSeuleDepuisObjet({ objet: 'O', texte: 'Madame,\\nMerci.' }), { objet: 'O', texte: 'Madame,\nMerci.' }, 'la lettre peut être donnée sans la propriété lettre');
  assert.strictEqual(L.cmaLettreSeuleDepuisObjet({ identite: {} }), null);
  assert.strictEqual(L.cmaLettreSeuleDepuisObjet(null), null);
  assert.ok(/uniquement/.test(L.cmaPhraseLettre(1500)) && /1 500 caractères/.test(L.cmaPhraseLettre(1500)) && !/caractères/.test(L.cmaPhraseLettre(0)));
  assert.ok(L.cmaPhraseReimport(false).includes(L.CMA_PHRASE_REIMPORT) && L.cmaPhraseReimport(false).includes('\n') && /\[écrivez ici/.test(L.cmaPhraseReimport(false)), 'une ligne à compléter, puis la ligne fixe');
  assert.ok(/\[écrivez ici[^\]]*\]\.\nRedonne-moi/.test(L.cmaPhraseLettre(1500)), 'la consigne de l’assistant est sur une nouvelle ligne');
  assert.ok(!/JSON/.test(L.cmaPhraseLettre(1500) + L.cmaPhraseReimport(true)), 'pas de mot technique dans les phrases proposées');
  assert.ok(L.cmaPhraseReimport(true).includes('Garde ma lettre de motivation telle qu’elle est'));
  [L.CMA_PHRASE_GARDER_LETTRE, L.cmaPhraseLettre(1500), L.cmaPhraseReimport(true)].forEach((t) => assert.ok(!/[—–]/.test(t) && !/\bIA\b/.test(t)));
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-mon-assistant', 'index.js'), 'utf8');
  ['cmaRappelMax', 'Vous avez choisi : ', 'cmaCorrigerLettre', 'Importer une autre lettre', 'Importer une autre réponse de l’assistant', 'btnCmaCollerLettre', 'btnCmaCollerReimport', 'Importer la nouvelle lettre', 'Importer la nouvelle réponse', 'Fermer le collage à la main', 'Remettre la phrase d’origine', 'btnCmaAnnulerCv', 'cma-btn-corriger', 'Coller à la main', 'Copier cette phrase', 'cma-phrase-envoyer', 'btnCmaAnnulerLettre', 'Votre lettre vous plaît ?', 'cmaInfosModifiees', 'Valider mes corrections', 'Revenir aux modèles de CV'].forEach((m) => assert.ok(src.includes(m), m));
  assert.ok(!/[—–]/.test(src));
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(app.includes('if (depuisCma) { cmaBrancherInfos(); }') && app.includes('!depuisUcpm && !depuisCma &&'), 'le bouton du bas du module suit les corrections, sans l’ancien blocage');
});

test('« Message par mail » : le message seul, copiable, sans clic pour le voir en grand (consigne 652)', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const f = app.slice(app.indexOf('function ajusterApercuLettreEntier'), app.indexOf('function afficherControlesTexteLettre'));
  ['messageMailLettre', 'btnCopierMessageMailLettre', "removeAttribute('role')", "cadreApercu.style.cursor = 'default'"].forEach((m) => assert.ok(f.includes(m), m));
  assert.ok(/formatPage === 'A4-essentiel'\) \{ return; \}/.test(app), 'le clic sur le cadre ne fait rien pour le message par mail');
});

test('la page : trois rectangles, question de la lettre, onglets CV et lettre', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-mon-assistant', 'index.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8');
  ['data-cma-tuile', 'cma-tuile-nb', 'cmaRecap', 'Voulez-vous aussi une lettre de motivation ?', 'data-cma-onglet', 'Voir ma lettre', 'htmlQuestionPlafondLettre'].forEach((m) => assert.ok(src.includes(m), m));
  assert.ok(/\.cma-parcours \.depot-carte \.btn-outline-primary:hover[^{]*\{[^}]*background: var\(--accent-solide\)/.test(css.replace(/\n/g, ' ')), 'le bouton ne disparaît pas au survol');
});


test('« Je fais la demande moi-même » : au retour des modèles, la zone de collage est reposée (jamais « Choisissez d’abord un assistant » sans zone de collage)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'modules', 'cv-mon-assistant', 'index.js'), 'utf8');
  assert.ok(/_cmaEtat\.facon === 'json' && typeof _etatTransitionIA !== 'undefined' && !_etatTransitionIA/.test(src));
  assert.ok(/nomAssistant: 'votre assistant', phase: 'revenu'/.test(src));
});
