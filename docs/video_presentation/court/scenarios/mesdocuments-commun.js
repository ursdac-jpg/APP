/* Lot C : gestes communs des huit vidéos de la carte « Mes documents » (Créer un nouveau CV x3, Reprendre mon CV x3, Lettre et entretien en version rapide x2).
   Une seule source : le départ (page, assistants externes bloqués), l'ouverture d'une tuile et le dépôt du CV fictif de Camille, joués à l'écran dans l'application réelle. */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
const R = 'C:/Users/Denis/video_travail/ressources/';

async function preparer(o) {
  const p = o.p;
  await o.ctx.route(/chatgpt|openai|perplexity/, r => r.abort());
  o.ctx.on('page', pg => { pg.close().catch(() => {}); });
  await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
  // Le pointeur attend dans la marge de gauche : au milieu de l'écran il survolait une carte de l'accueil qui n'a rien à voir avec le film (cadre bleu de survol).
  await p.mouse.move(80, 420); o.mx = 80; o.my = 420; await dormir(0.4);
}

// Ouvre la carte « Mes documents » puis une tuile, et fait défiler la présentation (la voix du premier bloc est déjà lancée par l'appelant).
async function ouvrirTuile(o, tuileId, pas) {
  const p = o.p;
  await o.cliquer(p.locator('[data-carte-accueil="mesdocuments"]'), 800); await dormir(0.4);
  await o.cliquer(p.locator('#' + tuileId), 650); await dormir(1.5);
  if (pas) { await p.evaluate(n => window.scrollBy(0, n), pas); await dormir(1.5); }
}

// Dépose le CV fictif sur la page de dépôt, retire les coordonnées, enregistre.
async function deposerCv(o) {
  const p = o.p;
  await p.setInputFiles('#depotPageFichier', R + 'cv_fictif_camille.txt'); await dormir(2.0);
  await o.cliquer(p.locator('[data-retirer-toutes-detections]'), 700).catch(() => {}); await dormir(0.5);
  await o.cliquer(p.locator('#verifDocBtnEnregistrer'), 600); await dormir(1.2);
}

// Objectif « Répondre à une offre » + métier saisi + situation, jusqu'à « Continuer » actif (parcours de création).
// selecteurOffre : la carte « Répondre à une offre » (par défaut celle des parcours de création ; '[data-prepel-situation="offre"]' pour « Reprendre mon CV »).
async function objectifOffre(o, selecteurOffre) {
  const p = o.p;
  await o.cliquer(p.locator(selecteurOffre || '[data-action="objectif"][data-value="offre"]'), 600); await dormir(0.6);
  await o.cliquer(p.locator('#rechercheMetierCibleInput'), 500).catch(() => {});
  await p.keyboard.type('Agent d’entretien', { delay: 40 }); await dormir(0.5);
  // Depuis la fiche complète du ROME : le métier se choisit dans les propositions (data-metier-cible-direct). Sinon, ancien chemin : « Valider » puis le domaine.
  const direct = p.locator('[data-metier-cible-direct="Agent d\'entretien"]');
  if (await direct.count()) {
    await o.cliquer(direct.first(), 600); await dormir(0.8);
  } else {
    await o.cliquer(p.locator('#btnValiderMetierSaisi'), 500).catch(() => {}); await dormir(0.6);
    await o.cliquer(p.locator('[data-domaine-metier]').first(), 600); await dormir(0.6);
    await o.cliquer(p.locator('[data-domaine-metier-confirmer]'), 600); await dormir(0.8);
  }
}

// Page commune de « Créer un nouveau CV » (consigne 246) : fait défiler jusqu'au bloc d'une voie ('assistant', 'recit' ou 'main') pour que sa présentation soit à l'écran.
async function versVoie(o, voie) {
  const y = await o.p.evaluate(v => { const e = document.querySelector('[data-voie="' + v + '"]'); return e ? Math.max(0, e.getBoundingClientRect().top + window.scrollY - 90) : 0; }, voie);
  await o.defiler(y, 1400); await dormir(1.0);
}

// Panneau d'ajout d'une expérience (« Vos informations », 16/11/2026) : intitulé du poste, métier proposé, deux missions et deux compétences cochées, puis « Je valide ».
// Fait défiler jusqu'à un titre ou une phrase de la page, repérés par leur texte (lu dans l'écran réel, jamais par un identifiant qui pourrait changer).
async function versTexte(o, texte, marge) {
  const y = await o.p.evaluate(([t, m]) => {
    const w = document.createTreeWalker(document.querySelector('#app') || document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { if (n.nodeValue.indexOf(t) !== -1 && n.parentElement && n.parentElement.getClientRects().length) { return Math.max(0, n.parentElement.getBoundingClientRect().top + window.scrollY - m); } }
    return window.scrollY;
  }, [texte, marge || 110]);
  await o.defiler(y, 1400); await dormir(1.0);
}
// Survol des deux repères (temps, puis autonomie) du haut d'une page de module ou de chemin (data/tempsModules.js).
async function reperesPage(o) {
  const l = o.p.locator('.repere-temps-ligne--page .repere-temps');
  await o.survol(l.first(), 900); await dormir(0.8);
  await o.survol(l.nth(1), 900); await dormir(0.6);
}

// « Reprendre mon CV » : hors film, joue le départ (tuile, « Déposer mon CV », dépôt du CV fictif, choix du chemin), puis ouvre la page propre du chemin (celle qui porte son film),
// comme « Revoir la présentation » : « Revenir au module » ramène ensuite à l'écran quitté (la question « Avant de commencer » pour le chemin 1, sinon la page de travail).
async function arriverSurPageChemin(o, voie) {
  const p = o.p;
  await preparer(o);
  await ouvrirTuile(o, 'btnCarteAccueilCvReprendre', 0);
  await o.cliquer(p.locator('#btnReprendreCvCommencer'), 500); await dormir(1.2);
  await deposerCv(o);
  await o.cliquer(p.locator('[data-reprendre-voie="' + voie + '"]'), 500); await dormir(1.8);
  if (await p.locator('[data-cm-choix]').count()) { await p.evaluate(() => _prepLEVoirPresentation('choix-missions')); }
  else { await o.cliquer(p.locator('button:has-text("Revoir la présentation")').first(), 500); }
  await dormir(1.5);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
}

// « Lettre et entretien en version rapide » : hors film, joue le départ (tuile, « Déposer mon CV », dépôt du CV fictif, choix du chemin, objectif et métier, « Continuer ») jusqu'à la page d'échange
// de l'assistant, celle qui porte le film du chemin (consigne 691). choix : 'lettre' ou 'entretien'.
async function arriverSurEchangeRapide(o, choix) {
  const p = o.p;
  await preparer(o);
  await ouvrirTuile(o, 'btnCarteAccueilCvPret', 0);
  await o.cliquer(p.locator('#btnPrepLettreEntretienCommencer'), 500); await dormir(1.2);
  await deposerCv(o);
  await o.cliquer(p.locator('[data-pret-choix-premier="' + choix + '"]'), 500); await dormir(1.8);
  await objectifOffre(o, '[data-prepel-situation="offre"]');
  await o.cliquer(p.locator('#btnSuivantNavigation'), 500); await dormir(2.0);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(640, 620, 300); await dormir(0.4);
}

// Bloc « Vous » de « Vos informations » : prénom, nom, téléphone (fictifs), puis « Enregistrer mon identité ».
async function identite(o) {
  const p = o.p;
  await versElement(o, '#identitePrenom', 260);
  await o.cliquer(p.locator('#identitePrenom'), 450); await p.keyboard.type('Camille', { delay: 45 }); await dormir(0.3);
  await o.cliquer(p.locator('#identiteNom'), 350); await p.keyboard.type('MARTIN', { delay: 45 }); await dormir(0.3);
  await o.cliquer(p.locator('#identiteTelephone'), 350); await p.keyboard.type('0612345678', { delay: 45 }); await dormir(0.4);
  await versElement(o, '#btnEnregistrerIdentite', 400);
  await o.cliquer(p.locator('#btnEnregistrerIdentite'), 450); await dormir(1.0);
}
async function versElement(o, selecteur, marge) {
  const y = await o.p.evaluate(([s, m]) => { const e = document.querySelector(s); return e ? Math.max(0, e.getBoundingClientRect().top + window.scrollY - m) : window.scrollY; }, [selecteur, marge || 160]);
  await o.defiler(y, 800); await dormir(0.3);
}
async function panneauExperienceDebut(o) {
  const p = o.p;
  await versElement(o, '#btnExpProOuvrir', 240);
  await o.cliquer(p.locator('#btnExpProOuvrir'), 350); await dormir(0.3);
  await versElement(o, '#mcPanPoste', 200);
  await o.cliquer(p.locator('#mcPanPoste'), 350);
  await p.keyboard.type('Agent de nettoyage', { delay: 45 }); await dormir(0.9);
  await o.cliquer(p.locator('[data-pan-sugg]', { hasText: 'collectivité' }).first(), 350); await dormir(0.7);
}
async function panneauExperienceFin(o) {
  const p = o.p;
  await o.cliquer(p.locator('[data-pan-mission]').nth(0), 350); await dormir(0.3);
  await o.cliquer(p.locator('[data-pan-mission]').nth(1), 350); await dormir(0.3);
  await versElement(o, '[data-pan-comp]', 240);
  await o.cliquer(p.locator('[data-pan-comp]').nth(0), 350); await dormir(0.2);
  await versElement(o, '#mcPanValider', 360);
  await o.cliquer(p.locator('#mcPanValider'), 350); await dormir(0.7);
  await versElement(o, '#blocERIP-experiences-pro', 120); await dormir(0.8);   // l'expérience ajoutée apparaît dans la liste
}

// Écran « Avant de commencer » (qui choisit les missions et les compétences) : choix d'une carte, demande de confirmation, « Oui, je confirme », puis « Continuer ».
async function questionMissions(o, choix, suivreContinuer) {
  const p = o.p;
  await dormir(1.5);
  await o.survol(p.locator('[data-cm-choix="' + (choix === 'moi' ? 'assistant' : 'moi') + '"]'), 800); await dormir(0.6);
  await o.cliquer(p.locator('[data-cm-choix="' + choix + '"]'), 700); await dormir(0.8);
  await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(1.0);
  await o.cliquer(p.locator('#cmOui'), 700); await dormir(1.0);
  if (suivreContinuer !== false) { await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(1.5); }
}

module.exports = { dormir, URL, R, preparer, ouvrirTuile, deposerCv, objectifOffre, versVoie, versTexte, identite, reperesPage, arriverSurPageChemin, arriverSurEchangeRapide, versElement, panneauExperienceDebut, panneauExperienceFin, questionMissions };
