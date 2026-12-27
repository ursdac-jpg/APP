/* Lot B, vidéo B1 : choisir un modèle de CV (liste des modèles, dé, « Garder ce modèle »). 30 s au plus.
   Départ : « Nos modèles de CV » (CV d'exemple), préparé avant le début du film. */
const { dormir } = require('../lib');
const C = require('./modeles-commun');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  blocs: [
    { id: 'b1', voix: 'Pour choisir un modèle, faites glisser la liste et cliquez sur celui qui vous plaît : l’aperçu change tout de suite.', sous_titre: 'Faites glisser la liste, cliquez : l’aperçu change tout de suite.' },
    { id: 'b2', voix: 'Pas d’idée ? Le bouton au dé compose un CV pour vous.', sous_titre: 'Pas d’idée ? Le bouton au dé compose un CV pour vous.' },
    { id: 'b3', voix: 'Il vous plaît ? Cliquez sur « Garder ce modèle ».', sous_titre: 'Il vous plaît ? Cliquez sur « Garder ce modèle ».' },
    { id: 'b4', voix: 'Vous pouvez en garder jusqu’à cinq, pour les comparer ensuite.', sous_titre: 'Vous pouvez en garder jusqu’à cinq, pour les comparer ensuite.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.5);
    await p.click('[data-carte-accueil="mesdocuments"]'); await dormir(0.6);
    await p.click('#btnCarteAccueilCvNouveau'); await dormir(1.5);
    await p.click('#btnMgVoirModeles'); await dormir(2.8);
    const vers = async (selecteur, haut) => { await p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); }, [selecteur, haut]); await dormir(0.6); };
    await vers('#msHaut', 90);
    await p.mouse.move(640, 420); o.mx = 640; o.my = 420; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.cliquer(p.locator('#msModeles'), 800); await dormir(0.9);
    await C.glisserListe(o, 520);
    await C.montrerModele(o, 'creatif:colonneFoncee'); await dormir(1.4);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.cliquer(p.locator('#msDe'), 800); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await vers('#btnMgGarder', 150);
    await o.cliquer(p.locator('#btnMgGarder'), 900); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
