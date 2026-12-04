/* Geste : la richesse des modèles de CV (style rapide au hasard, allures, familles, mélanges de bandeau et de colonne, formes décoratives en transparence). Clé de geste : richesse-modeles.
   Consigne de Denis (03/12/2026) : un film qui montre ce qui sort de l'ordinaire, en complément des films « choisir un modèle » et « régler la mise en page ».
   Retour de Denis sur l'essai : le style rapide doit montrer de beaux résultats. Le film fixe donc la graine du hasard DANS LE NAVIGATEUR DE TOURNAGE (jamais dans l'application) :
   le style rapide, tiré depuis un Standard neuf, donne toujours les mêmes quatre styles (graine 15 : cuivre, puis bleu nuit ; les clics suivants donneraient vert olive, puis bordeaux). Ne rien cliquer ni changer avant le premier style rapide.
   Aucun chiffre dans la voix (le nombre de modèles change), jamais le mot « IA ». */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
const GRAINE = 15;
module.exports = {
  blocs: [
    { id: 'r1', voix: 'Pas d’idée ? Le style rapide compose pour vous un style complet au hasard. Un clic, un autre style.', sous_titre: 'Pas d’idée ? Le style rapide compose un style complet au hasard.' },
    { id: 'r2', voix: 'Sinon, choisissez : sobre, standard ou créatif. Les modèles créatifs sont rangés en quatre familles.', sous_titre: 'Sobre, standard ou créatif. Les créatifs sont rangés en quatre familles.' },
    { id: 'r3', voix: 'Une colonne foncée, un bandeau, un mélange des deux : chaque modèle a sa personnalité.', sous_titre: 'Une colonne foncée, un bandeau, un mélange des deux.' },
    { id: 'r4', voix: 'Les formes décoratives se posent en transparence, même derrière le texte : rond, losange, hexagone.', sous_titre: 'Des formes décoratives, en transparence, même derrière le texte.' },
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
    await p.click('#btnMgVoirModeles'); await dormir(2.2);
    await p.locator('[data-mep-allure="defaut"]').first().click(); await dormir(0.8);
    const vers = async (selecteur, haut) => { await p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); }, [selecteur, haut]); await dormir(0.6); };
    await vers('#btnMepDe', 110);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('r1');
    for (let i = 0; i < 2; i++) { await o.cliquer(p.locator('#btnMepDe'), i ? 600 : 750); await dormir(1.3); }
    await o.finDeVoix(0.3);
    await o.bloc('r2');
    await vers('[data-mep-allure]', 150);
    await o.cliquer(p.locator('[data-mep-allure="creatif"]').first(), 700); await dormir(0.8);
    await o.survol(p.locator('[data-mep-galerie-fam="colonnes"]'), 450);
    await o.survol(p.locator('[data-mep-galerie-fam="bandeaux"]'), 450);
    await o.survol(p.locator('[data-mep-galerie-fam="cadres"]'), 450);
    await o.survol(p.locator('[data-mep-galerie-fam="formes"]'), 450);
    await o.finDeVoix(0.3);
    await o.bloc('r3');
    await o.cliquer(p.locator('[data-mep-galerie-fam="colonnes"]'), 550); await dormir(0.4);
    await o.cliquer(p.locator('[data-mep-galerie-creatif="colonneFoncee"]'), 650); await dormir(0.9);
    await o.cliquer(p.locator('[data-mep-galerie-fam="bandeaux"]'), 550); await dormir(0.4);
    await o.cliquer(p.locator('[data-mep-galerie-creatif]').nth(2), 650); await dormir(0.9);
    await o.cliquer(p.locator('[data-mep-galerie-fam="colonnes"]'), 550); await dormir(0.4);
    await o.cliquer(p.locator('[data-mep-galerie-creatif="colonneBandeau"]'), 650); await dormir(1.1);
    await o.finDeVoix(0.3);
    await o.bloc('r4');
    await o.cliquer(p.locator('[data-mep-onglet="formes"]').first(), 700); await dormir(0.6);
    await o.cliquer(p.locator('[data-mep-proposition="rond"]'), 600); await dormir(0.6);
    const bouton = (nom) => (nom === 'Fermer' ? p.locator('.gab-tiroir-fermer').first() : p.locator('button.vign-forme', { hasText: nom }).first());
    await o.cliquer(bouton('Losange'), 600); await dormir(0.6);
    await o.cliquer(bouton('Hexagone'), 600); await dormir(0.6);
    await o.cliquer(bouton('Au milieu de la page'), 600); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('r5');
    await o.cliquer(bouton('Fermer'), 500).catch(() => {}); await dormir(0.4);
    await vers('#btnMgGarder', 150);
    await o.cliquer(p.locator('#btnMgGarder'), 800); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
