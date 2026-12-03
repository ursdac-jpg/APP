/* Lot A, vidéo A7 : le Lexique (« Mots de cette page », une fiche, la recherche d'un mot). 30 s au plus.
   Départ : page de dépôt du CV de « Analyser ma candidature » (CV fictif déposé), préparée avant le début du film. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  blocs: [
    { id: 'l1', voix: 'Sur beaucoup de pages, le bouton « Mots de cette page » liste les mots utiles.', sous_titre: 'Sur beaucoup de pages, « Mots de cette page » liste les mots utiles.' },
    { id: 'l2', voix: 'Cliquez sur un mot : sa fiche s’ouvre dans le Lexique, expliquée simplement.', sous_titre: 'Cliquez sur un mot : sa fiche s’ouvre dans le Lexique, expliquée simplement.' },
    { id: 'l3', voix: 'Ce bouton vous ramène à la page où vous étiez.', sous_titre: 'Ce bouton vous ramène à la page où vous étiez.' },
    { id: 'l4', voix: 'Vous pouvez aussi chercher n’importe quel mot, un sigle ou une question.', sous_titre: 'Vous pouvez aussi chercher un mot, un sigle ou une question.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.preparer(o);
    await p.evaluate(() => naviguerVers('bilan')); await dormir(0.8);
    await p.click('#btnBilanIntroCommencer'); await dormir(1.2);
    await p.setInputFiles('#depotPageFichier', C.R + 'cv_fictif_camille.txt'); await dormir(2.5);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.aller(80, 420, 300); await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('l1');
    await o.cliquer(p.locator('.mots-page-bouton').first(), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('l2');
    await o.cliquer(p.locator('.mots-page-zone .chapitre-lexique').first(), 800); await dormir(0.8);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('l3');
    await o.survol(p.locator('button, a', { hasText: 'Revenir à' }).first(), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('l4');
    await o.cliquer(p.locator('#lexiqueRetourRecherche'), 800); await dormir(0.8);
    await o.cliquer(p.locator('#lexiqueRechercheInput'), 700);
    await p.locator('#lexiqueRechercheInput').pressSequentially('CDD', { delay: 200 }); await dormir(2.6);
    await o.finDeVoix(1.0);
  }
};
