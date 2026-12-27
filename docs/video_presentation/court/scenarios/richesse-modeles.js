/* Geste : la richesse des modèles de CV (le dé, la liste par familles, mélanges de bandeau et de colonne, formes décoratives en transparence). Clé de geste : richesse-modeles.
   Consigne de Denis (03/12/2026) : un film qui montre ce qui sort de l'ordinaire, en complément des films « choisir un modèle » et « régler la mise en page ».
   Retour de Denis sur l'essai : le dé doit montrer de beaux résultats. Le film fixe donc la graine du hasard DANS LE NAVIGATEUR DE TOURNAGE (jamais dans l'application) :
   le dé, lancé depuis un CV d'exemple neuf, donne toujours les mêmes résultats (graine 15). Ne rien cliquer ni changer avant le premier dé.
   Aucun chiffre dans la voix (le nombre de modèles change), jamais le mot « IA ». */
const { dormir } = require('../lib');
const C = require('./modeles-commun');
const URL = 'http://localhost:8123/index.html';
const GRAINE = 15;
module.exports = {
  blocs: [
    { id: 'r1', voix: 'Pas d’idée ? Le dé compose un CV complet au hasard. Un clic, un autre résultat.', sous_titre: 'Pas d’idée ? Le dé compose un CV complet au hasard.' },
    { id: 'r2', voix: 'Sinon, choisissez dans la liste : des modèles sobres, des colonnes, des bandeaux, des cadres ou des formes.', sous_titre: 'Dans la liste : sobres, colonnes, bandeaux, cadres ou formes.' },
    { id: 'r3', voix: 'Une colonne foncée, un bandeau, un mélange des deux : chaque modèle a sa personnalité.', sous_titre: 'Une colonne foncée, un bandeau, un mélange des deux.' },
    { id: 'r4', voix: 'Des formes peuvent aussi se poser en transparence, même derrière le texte.', sous_titre: 'Des formes, en transparence, même derrière le texte.' },
    { id: 'r5', voix: 'Un modèle vous plaît ? Gardez-le, pour le comparer ensuite.', sous_titre: 'Un modèle vous plaît ? Gardez-le pour le comparer.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Hasard reproductible, dans ce navigateur de tournage seulement (suite pseudo-aléatoire de graine fixe).
    await p.addInitScript((g) => { let a = g >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, GRAINE);
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.click('[data-carte-accueil="mesdocuments"]'); await dormir(0.5);
    await p.click('#btnCarteAccueilCvNouveau'); await dormir(1.2);
    await p.click('#btnMgVoirModeles'); await dormir(2.8);
    const vers = async (selecteur, haut) => { await p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); }, [selecteur, haut]); await dormir(0.6); };
    await vers('#msHaut', 90);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('r1');
    for (let i = 0; i < 2; i++) { await o.cliquer(p.locator('#msDe'), i ? 600 : 750); await dormir(1.3); }
    await o.finDeVoix(0.3);
    await o.bloc('r2');
    await o.cliquer(p.locator('#msModeles'), 700); await dormir(0.8);
    await o.cliquer(p.locator('#msTous'), 700); await dormir(0.8);
    const depart = await p.evaluate(() => window.scrollY);
    for (const nom of ['Sobres', 'Colonnes', 'Bandeaux', 'Cadres', 'Formes']) {
      const y = await p.evaluate(n => { const h = [...document.querySelectorAll('.ms-famille')].find(e => e.textContent.startsWith(n)); return h.getBoundingClientRect().top + window.scrollY - 200; }, nom);
      await o.defiler(y, 650); await dormir(0.35);
    }
    await o.finDeVoix(0.3);
    await o.defiler(depart, 700); await dormir(0.3);
    await o.cliquer(p.locator('button', { hasText: 'Revenir au défilé' }).first(), 600); await dormir(0.6);
    await o.bloc('r3');
    await C.montrerModele(o, 'creatif:colonneFoncee'); await dormir(0.9);
    await C.montrerModele(o, 'creatif:mqBandeau'); await dormir(0.9);
    await C.montrerModele(o, 'creatif:colonneBandeau'); await dormir(1.1);
    await o.finDeVoix(0.3);
    await o.bloc('r4');
    await o.cliquer(p.locator('[data-ms-forme="figures"]'), 700); await dormir(1.4);
    await o.cliquer(p.locator('[data-ms-forme="des"]'), 600); await dormir(1.4);
    await o.cliquer(p.locator('[data-ms-forme="des"]'), 500); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('r5');
    await vers('#btnMgGarder', 150);
    await o.cliquer(p.locator('#btnMgGarder'), 800); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
