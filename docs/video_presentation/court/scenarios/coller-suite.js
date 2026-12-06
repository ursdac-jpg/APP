/* Geste « récupérer la suite d'une réponse coupée » (05/12/2026, demande de Denis). 30 s au plus.
   Départ (hors film, `arriverSurCollage` de boite-commun.js) : parcours réel de « Analyser ma candidature » jusqu'à la demande envoyée ; la première partie de la réponse fictive,
   coupée au milieu du bloc de données, est dans le presse-papiers. Écran réel « Collez la réponse de l'assistant », puis « La suite de la réponse ».
   Le site de l'assistant n'est jamais filmé (leçon 9.129) : le film montre les étapes écrites de l'application. */
const fs = require('fs');
const { dormir, R, arriverSurCollage } = require('./boite-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 's1', voix: 'Parfois, l’assistant coupe sa réponse en plein milieu. L’application vous prévient : il manque la fin.', sous_titre: 'Parfois, la réponse est coupée en plein milieu. L’application vous prévient.' },
    { id: 's2', voix: 'Retournez dans la même conversation, et écrivez simplement le mot « suite ».', sous_titre: 'Retournez dans la même conversation et écrivez simplement « suite ».' },
    { id: 's3', voix: 'Copiez sa nouvelle réponse, revenez ici, puis cliquez sur « Coller la suite ».', sous_titre: 'Copiez sa réponse, revenez ici, puis « Coller la suite ».' },
    { id: 's4', voix: 'Les deux morceaux sont assemblés : « Réponse bien reçue ». Il ne reste qu’à continuer.', sous_titre: 'Les deux morceaux sont assemblés : « Réponse bien reçue ». Puis « Continuer ».' }
  ],
  async jouer(o) {
    const p = o.p;
    const PARTIE1 = fs.readFileSync(R + 'reponse_fictive_bilan_coupee_1.txt', 'utf8');
    const PARTIE2 = fs.readFileSync(R + 'reponse_fictive_bilan_coupee_2.txt', 'utf8');
    await arriverSurCollage(o);
    await p.evaluate(t => navigator.clipboard.writeText(t), PARTIE1); await dormir(0.3);
    // Hors film : « Je suis de retour » est cliqué (c'est le geste du film « coller la réponse ») ; le film commence sur « Coller la réponse », la première partie est copiée.
    await p.click('[data-fc="retour"]'); await dormir(1.0);
    await p.evaluate(() => window.scrollTo(0, 380)); await dormir(0.5);
    await p.mouse.move(640, 300); o.mx = 640; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('s1');
    await dormir(1.2);
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.5);
    await o.finDeVoix(0.3);
    await o.bloc('s2');
    await p.evaluate(t => navigator.clipboard.writeText(t), PARTIE2);
    await p.locator('.fc-coupe .fc-etapes').scrollIntoViewIfNeeded(); await dormir(0.6);
    await o.survol(p.locator('.fc-coupe .fc-etapes li').nth(1), 900); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('s3');
    await o.cliquer(p.locator('[data-fc="coller"]'), 900); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('s4');
    await o.survol(p.locator('#btnContinuerCollage'), 900); await dormir(1.2);
    await o.finDeVoix(1.0);
  }
};
