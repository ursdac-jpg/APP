/* Geste « récupérer le complément du CV » (05/12/2026, demande de Denis). 30 s au plus.
   Départ (hors film) : l'écran réel « Le complément de votre CV » (pageComplementCV), après la première partie du CV importée (état fictif semé),
   la réponse fictive du complément est dans le presse-papiers. Le site de l'assistant n'est jamais filmé (leçon 9.129) : le film montre les étapes écrites de l'application, puis le collage. */
const fs = require('fs');
const { dormir, R, preparer } = require('./boite-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 'c1', voix: 'L’assistant vous propose un complément pour enrichir votre CV. Pas besoin ? Cliquez sur « Continuer sans le complément ».', sous_titre: 'Un complément pour enrichir votre CV. Pas besoin ? « Continuer sans le complément ».' },
    { id: 'c2', voix: 'Pour l’obtenir, retournez dans la même conversation, chez le même assistant, et répondez « oui ».', sous_titre: 'Retournez dans la même conversation, chez le même assistant, et répondez « oui ».' },
    { id: 'c3', voix: 'Copiez sa nouvelle réponse, revenez ici, puis cliquez sur « Coller le complément ».', sous_titre: 'Copiez sa réponse, revenez ici, puis « Coller le complément ».' },
    { id: 'c4', voix: 'Complément bien reçu. Il ne reste qu’à cliquer sur « Ajouter le complément ».', sous_titre: 'Complément bien reçu. Il reste à cliquer sur « Ajouter le complément ».' }
  ],
  async jouer(o) {
    const p = o.p;
    const COMPLEMENT = fs.readFileSync(R + 'reponse_fictive_complement.txt', 'utf8');
    await preparer(o);
    // Hors film : l'état après la première partie importée, puis l'écran réel du complément.
    await p.evaluate(() => {
      dossier.ia = dossier.ia || {};
      dossier.ia.cv = dossier.ia.cv || {};
      dossier.ia.cv.recommandations = { titresProposes: ['Agent d’entretien'], pointsForts: ['Sérieuse', 'Ponctuelle'] };
      dossier.profil = dossier.profil || {};
      pageComplementCV();
    }); await dormir(1.5);
    await p.evaluate(t => navigator.clipboard.writeText(t), COMPLEMENT); await dormir(0.3);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('c1');
    await dormir(2.5);
    await o.survol(p.locator('.barre-navigation-fixe button', { hasText: 'Continuer sans le complément' }), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await p.locator('.fc-etapes').first().scrollIntoViewIfNeeded(); await dormir(0.6);
    await o.survol(p.locator('.fc-etapes li').nth(1), 900); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await o.survol(p.locator('.barre-navigation-fixe button', { hasText: 'Ajouter le complément' }), 900); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
