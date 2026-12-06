/* Geste « préparer sa demande d'offres d'emploi » (05/12/2026, choix de Denis). 30 s au plus.
   Départ (hors film) : chemin « Les emplois en demande » (Explorer les métiers), département choisi, rubrique « Chercher les offres du moment ».
   Le site de l'assistant n'est jamais filmé (leçon 9.129) ; aucun nom de produit dans la voix ni dans les sous-titres. */
const { arriverSurPresentationChemin, dormir } = require('./metiers-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 'o1', voix: 'Nous ne publions pas d’offres et nous n’en cherchons pas : nous préparons une demande pour l’assistant de votre choix.', sous_titre: 'Nous ne publions ni ne cherchons d’offres : nous préparons une demande pour l’assistant de votre choix.' },
    { id: 'o2', voix: 'Choisissez votre territoire et jusqu’à cinq métiers, puis cliquez sur « Préparer ma demande ».', sous_titre: 'Votre territoire, jusqu’à cinq métiers, puis « Préparer ma demande ».' },
    { id: 'o3', voix: 'L’assistant cherchera les offres publiées en ce moment. Vérifiez toujours une offre avant de candidater.', sous_titre: 'L’assistant cherche les offres publiées en ce moment. Vérifiez toujours avant de candidater.' },
    { id: 'o4', voix: 'Cliquez sur « Copier et ouvrir », collez la demande, et activez la recherche web : il cherchera ainsi en direct.', sous_titre: '« Copier et ouvrir », collez la demande, et activez la recherche web pour chercher en direct.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurPresentationChemin(o, 'recrute');
    await p.click('#btnCmlCommencerChemin'); await dormir(1.5);
    await p.locator('[data-cml="recruteDep"]', { hasText: 'Haute-Vienne' }).click().catch(() => {}); await dormir(1.2);
    await p.locator('[data-cml="recruteAller"]', { hasText: 'Chercher des offres' }).first().click(); await dormir(1.8);
    await p.mouse.move(640, 360); o.mx = 640; o.my = 360; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('o1');
    const intro = p.locator('#cmr-offres');
    await intro.scrollIntoViewIfNeeded(); await p.evaluate(() => { const e = document.getElementById('cmr-offres'); if (e) { window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 120); } }); await dormir(1.0);
    await o.survol(p.locator('#cmr-offres p').first(), 800).catch(() => {}); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('o2');
    const dep = p.locator('#pmfSelDep');
    if (!(await dep.inputValue())) { await dep.selectOption({ index: 1 }); await dormir(1.0); }
    const terr = p.locator('#pmfSelTerr');
    if (await terr.count()) { await terr.selectOption({ index: 1 }); await dormir(0.6); }
    await o.cliquer(p.locator('.pmf-grille input').first(), 500); await dormir(0.3);
    await o.cliquer(p.locator('.pmf-grille input').nth(1), 500); await dormir(0.3);
    await o.cliquer(p.locator('[data-pmf="prep"]'), 600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('o3');
    await p.locator('#pmfAvertissement').scrollIntoViewIfNeeded(); await dormir(0.4);
    await o.survol(p.locator('#pmfAvertissement'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('o4');
    await o.cliquer(p.locator('[data-pmf="copierouvrir"]').first(), 700); await dormir(0.8);
    await o.survol(p.locator('[data-video-presentation="chatgpt-recherche-web"] [data-vp-bouton]'), 700).catch(() => {}); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
