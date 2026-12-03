/* Gestes communs des seize films de module du lot 5 (Boîte à outils, Préparer, Analyser, Informer, Orienter : carnet, lexique, reperes, competences, ucpm, lettre, entretien, ats, regard, cadre, chiffres, quifaitquoi, employeurs, pistes, bilan, coherence).
   Une seule source : le départ (page, assistants externes bloqués), l'ouverture d'un module depuis l'accueil, et les repères de temps et d'autonomie du haut de la page.
   Un film de module commence sur la page de présentation du module (celle qui porte le film et les deux repères, data/tempsModules.js) : le départ est joué AVANT o.commencer(). */
const { dormir } = require('../lib');
const C = require('./mesdocuments-commun');

// Hors film : de l'accueil à la page de présentation d'un module. carte : data-carte-accueil de l'accueil ; tuile : identifiant de la tuile du module dans la fenêtre de la carte.
async function ouvrirModule(o, carte, tuile) {
  const p = o.p;
  await C.preparer(o);
  await o.cliquer(p.locator('[data-carte-accueil="' + carte + '"]'), 800); await dormir(0.4);
  await o.cliquer(p.locator('#' + tuile), 650); await dormir(1.8);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
}
// Hors film : depuis un écran de travail déjà atteint, ouvre la page de présentation du module par le bouton « Revoir la présentation » (celui de la page, jamais un raccourci),
// puis remet la page en haut et le pointeur dans la marge. selecteur : le bouton réel de ce module.
async function ouvrirPresentationParBouton(o, selecteur) {
  const p = o.p;
  await o.cliquer(p.locator(selecteur).first(), 600); await dormir(1.8);
  await p.evaluate(() => window.scrollTo(0, 0)); await o.aller(80, 420, 300); await dormir(0.4);
}
// Hors film (gestes) : du départ à l'écran « Collez la réponse de l'assistant » du module « Analyser ma candidature », la réponse fictive étant dans le presse-papiers.
async function arriverSurCollage(o) {
  const p = o.p;
  const fs = require('fs');
  const REPONSE = fs.readFileSync(C.R + 'reponse_fictive_bilan.txt', 'utf8');
  await C.preparer(o);
  await p.evaluate(() => naviguerVers('bilan')); await dormir(0.8);
  await p.click('#btnBilanIntroCommencer'); await dormir(1.2);
  await p.setInputFiles('#depotPageFichier', C.R + 'cv_fictif_camille.txt'); await dormir(2.5);
  await p.click('[data-retirer-toutes-detections]').catch(() => {}); await dormir(0.6);
  await p.click('#verifDocBtnEnregistrer'); await dormir(1.5);
  await p.locator('[data-preparer-situation="offre"]').click(); await dormir(1.0);
  await p.fill('#ciblageOffre', 'Agent d’entretien H/F. Nettoyage de bureaux, entretien des surfaces, respect des consignes d’hygiène, gestion des stocks de produits.');
  await p.click('#btnSuivantNavigation'); await dormir(2.0);
  await p.locator('button', { hasText: 'Aller sur ChatGPT' }).first().click(); await dormir(1.5);
  await p.click('#validerAssistantIABtn'); await dormir(2.5);
  await p.click('#btnContinuerMaintenantIA'); await dormir(2.5);
  await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
}
// Repères du haut de la page courante : le temps, puis l'autonomie (data/tempsModules.js).
const reperesPage = C.reperesPage;

module.exports = { dormir, R: C.R, URL: C.URL, preparer: C.preparer, deposerCv: C.deposerCv, versTexte: C.versTexte, versElement: C.versElement, objectifOffre: C.objectifOffre, ouvrirModule, ouvrirPresentationParBouton, reperesPage, arriverSurCollage };
