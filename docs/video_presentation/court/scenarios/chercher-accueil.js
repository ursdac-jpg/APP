/* Geste G14 (consigne 701) : chercher depuis la barre de l'accueil. 30 s au plus.
   Départ : page d'accueil de l'application, préparée avant le début du film. Tout est joué dans l'application réelle. */
const C = require('./mesdocuments-commun');
const { dormir } = C;
module.exports = {
  blocs: [
    { id: 'c1', voix: 'Sur la page d’accueil, une barre de recherche vous aide à trouver un métier, un mot, ou une partie de l’application.', sous_titre: 'Sur l’accueil, une barre de recherche : un métier, un mot, une partie de l’application.' },
    { id: 'c2', voix: 'Tapez quelques lettres, par exemple « lettre » : la liste apparaît pendant que vous écrivez.', sous_titre: 'Tapez quelques lettres, par exemple « lettre » : la liste apparaît pendant que vous écrivez.' },
    { id: 'c3', voix: 'Les résultats sont rangés par thème : d’abord ce que contient l’application, puis les métiers, les fiches de Comprendre le cadre et les mots du Lexique.', sous_titre: 'Les résultats sont rangés : l’application, les métiers, les fiches, le Lexique.' },
    { id: 'c4', voix: 'Cliquez sur un résultat : vous arrivez directement sur la page choisie.', sous_titre: 'Cliquez sur un résultat : vous arrivez directement sur la page choisie.' }
  ],
  async jouer(o) {
    const p = o.p;
    await C.preparer(o);
    await p.evaluate(() => naviguerVers('accueil')); await dormir(1.2);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.4);
    await o.aller(80, 420, 300); await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('c1');
    await o.survol(p.locator('#rechercheERIPInput'), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.cliquer(p.locator('#rechercheERIPInput'), 700);
    await p.locator('#rechercheERIPInput').pressSequentially('lettre', { delay: 220 }); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await o.survol(p.locator('#resultatsRechercheERIP h4').first(), 900); await dormir(0.6);
    await o.survol(p.locator('#resultatsRechercheERIP h4').nth(1), 900); await dormir(0.6);
    await o.survol(p.locator('#resultatsRechercheERIP h4').nth(2), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await o.cliquer(p.locator('#resultatsRechercheERIP .carte-resultat-erip', { hasText: 'Ma lettre de motivation' }).first(), 900); await dormir(2.2);
    await o.finDeVoix(1.0);
  }
};
