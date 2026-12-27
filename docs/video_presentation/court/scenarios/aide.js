/* Film « Voir comment utiliser cette aide » (clé de geste : aide), version refaite le 06/12/2026 (consigne 717 : un seul guide « Me guider », et une aide qui s'adapte à l'endroit) : UNE seule vidéo pour tout le bouton Aide (l'ampoule), avec une frise de passages ;
   chaque porte de la fenêtre renvoie à son passage (même film, extrait entre deux repères), sans refilmer.
   Écran réel : modules/aide-fenetre/aideFenetre.js (fenêtre « Aide pour cette page » : « Vous êtes sur », film de la page, « À quoi sert cette page », le guide « Me guider », « Un mot que je ne comprends pas », pied « Signaler un problème / Revoir l'introduction / Fermer »).
   La porte « Où j'en suis » n'apparaît qu'après l'import d'une disquette reconnue : elle n'est pas filmée. Règles de voix : textes prudents (jamais « rien n'est obligatoire » ni « rien n'est perdu », consigne 714), jamais le mot « IA », pas de « on », voix Kokoro. */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  cleApp: 'aide',
  essentiel: 'L’ampoule ouvre une fenêtre d’aide pour l’endroit où vous êtes : un guide pas à pas sur la vraie page, et le Lexique pour un mot que vous ne comprenez pas.',
  blocs: [
    { id: 'b1', cle: 'L’ampoule', voix: 'L’ampoule, en haut à gauche, ouvre l’aide de la page où vous êtes. Une fenêtre s’ouvre : elle rappelle où vous êtes, propose le film de la page, et explique à quoi sert cette page.', sous_titre: 'L’ampoule ouvre l’aide de la page où vous êtes.' },
    { id: 'b2', cle: 'Me guider', voix: 'Le bloc « Me guider » vous propose deux façons. « Lancer la visite dans l’ordre » vous guide du début à la fin, et vous arrêtez quand vous voulez. Ou vous ouvrez la liste des points : chaque point s’ouvre avec son texte complet, et « Me le montrer » le met en lumière sur la page. « Revenir à l’aide » vous ramène ici.', sous_titre: '« Me guider » : la visite dans l’ordre, ou un point au choix.' },
    { id: 'b3', cle: 'Un mot que je ne comprends pas', voix: '« Un mot que je ne comprends pas » ouvre le Lexique, pour chercher le sens d’un mot. Le bouton Retour vous ramène sur la page où vous étiez.', sous_titre: '« Un mot que je ne comprends pas » ouvre le Lexique.' },
    { id: 'b4', cle: 'Selon l’endroit', voix: 'L’aide s’adapte à l’endroit où vous êtes. Quand une carte de l’accueil est ouverte, elle ne présente que les parties de cette carte : vous choisissez celle qui vous intéresse, avec sa vidéo et ses passages. Dans une partie, elle propose le guide de cette partie.', sous_titre: 'L’aide s’adapte à l’endroit : une carte, une partie.' },
    { id: 'b5', cle: 'En bas de la fenêtre', voix: 'En bas de la fenêtre, « Signaler un problème » vous permet de dire ce qui ne va pas. « Revoir l’introduction » rouvre la présentation de l’application. Et « Fermer » ferme l’aide.', sous_titre: 'En bas : signaler un problème, revoir l’introduction, fermer.' },
    { id: 'b6', cle: 'Une autre façon', voix: 'Il existe une autre façon d’ouvrir l’aide. Sur l’accueil, écrivez « ampoule » ou « besoin d’aide » dans la recherche : la même aide vous est proposée.', sous_titre: 'Sur l’accueil, écrivez « ampoule » dans la recherche.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(2.0);
    // Le petit conseil « Options d'affichage » de la première visite est refermé avant le film.
    await p.evaluate(() => { const r = document.querySelector('[aria-label="Options d’affichage"], .conseil-affichage'); const f = r && [...r.querySelectorAll('button')].find(b => b.innerText.trim() === 'Fermer'); if (f) { f.click(); } }); await dormir(0.6);
    await p.mouse.move(640, 400); o.mx = 640; o.my = 400; await dormir(0.4);
    const ampoule = p.locator('button[aria-label="Aide sur cette page"]');
    // ---- début du film
    o.commencer();
    await o.bloc('b1');
    await o.cliquer(ampoule, 800); await dormir(1.4);
    await o.survol(p.locator('.afw-ou'), 700); await dormir(0.3);
    await o.survol(p.locator('.afw-resume h3'), 700); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('b2');
    await o.cliquer(p.locator('.afg-points > summary'), 800); await dormir(0.8);
    await o.cliquer(p.locator('[data-af-pt="2"]'), 800); await dormir(1.4);
    await o.cliquer(p.locator('[data-af-montre="2"]'), 800); await dormir(2.0);
    await o.cliquer(p.locator('button', { hasText: 'Revenir à l’aide' }).first(), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('b3');
    await o.cliquer(p.locator('[data-af-act="mot"]'), 800); await dormir(2.0);
    await o.cliquer(p.locator('button', { hasText: 'Retour' }).last(), 800); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('b4');
    // « Me le montrer » range les boutons du haut à son retour : on les ressort avant de rouvrir l'aide.
    await p.evaluate(() => { if (typeof boutonsRepliablesPreparerVisite === 'function') { boutonsRepliablesPreparerVisite(); } }); await dormir(0.6);
    await o.cliquer(p.locator('[data-carte-accueil="informe"]'), 900); await dormir(1.2);
    await o.cliquer(ampoule, 800); await dormir(1.4);
    await o.survol(p.locator('[data-af-module="0"]'), 800); await dormir(0.5);
    await o.cliquer(p.locator('[data-af-module="0"]'), 800); await dormir(1.6);
    await o.survol(p.locator('.afw-passages'), 800); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('b5');
    // Les trois boutons sont tout en bas de la fenêtre : on la fait glisser jusqu'à eux avant de les montrer.
    await p.evaluate(() => { const e = document.querySelector('[data-af-act="fermer"]'); if (e) e.scrollIntoView({ block: 'end', behavior: 'smooth' }); }); await dormir(1.0);
    await o.survol(p.locator('[data-af-act="signaler"]'), 800); await dormir(0.5);
    await o.survol(p.locator('[data-af-act="introduction"]'), 800); await dormir(0.5);
    await o.cliquer(p.locator('[data-af-act="fermer"]'), 800); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('b6');
    await o.cliquer(p.locator('input[type="text"]').first(), 800);
    await p.keyboard.type('ampoule', { delay: 140 }); await dormir(1.8);
    await o.survol(p.locator('text=Aide sur cette page').last(), 800); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
