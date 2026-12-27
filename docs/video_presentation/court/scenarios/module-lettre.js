/* Film de présentation du module « Écrire ma lettre avec l'assistant ». Clé : lettre.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le dépôt du CV, le poste visé, l'échange avec l'assistant, le collage de la lettre et sa mise en page.
   Spécificité : on n'écrit pas seul, l'assistant propose, la personne garde la main ; la lettre co-écrite revient dans la page, mise en page, modifiable.
   Complémentarité : Cohérence de mon dossier vérifie ensuite que la lettre va avec le CV. Tout le parcours est joué à l'écran, dans l'application réelle (CV et réponse de l'assistant fictifs).
   Repères lus dans data/tempsModules.js : un peu plus long, des choix à faire. */
const fs = require('fs');
const { dormir, R, ouvrirModule, reperesPage, objectifOffre } = require('./boite-commun');
const REPONSE = fs.readFileSync(R + 'reponse_fictive_lettre.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'lettre',
  essentiel: 'Une lettre de motivation écrite avec un assistant en ligne : vous n’écrivez pas seul, l’assistant propose et vous gardez la main sur chaque phrase.',
  blocs: [
    { id: 'l1', cle: 'La partie', voix: 'Ma lettre de motivation vous évite la page blanche. Vous n’écrivez pas seul : l’assistant propose, et vous gardez la main sur chaque phrase.', sous_titre: 'Ma lettre de motivation : pas de page blanche, vous gardez la main sur chaque phrase.' },
    { id: 'l1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire.', sous_titre: 'Deux repères : un peu plus long, des choix à faire.' },
    { id: 'l2', cle: 'Votre CV et le poste', voix: 'Rien n’est écrit sans que vous le validiez. Vous déposez votre CV, vous masquez vos coordonnées, puis vous dites quel poste vous visez.', sous_titre: 'Votre CV masqué, le poste visé. Rien n’est écrit sans votre accord.' },
    { id: 'l3', cle: 'L’échange avec l’assistant', voix: 'Un assistant en ligne échange avec vous, au clavier ou à la voix. Vous reprenez, modifiez, coupez, autant de fois qu’il le faut. Puis vous collez ici la lettre écrite ensemble.', sous_titre: 'Vous échangez avec l’assistant, puis vous collez ici la lettre écrite ensemble.' },
    { id: 'l4', cle: 'La lettre mise en page', voix: 'Votre lettre apparaît mise en page, modifiable. Vous choisissez la feuille A4 ou un message court, et la présentation qui vous plaît, puis vous validez. Avec « Faire relire ma lettre », ChatGPT vous pose trois questions et propose une nouvelle version. La vôtre est gardée.', sous_titre: 'Feuille A4 ou message court, présentation au choix. « Faire relire ma lettre » : trois questions, une nouvelle version.' },
    { id: 'l5', cle: 'Ensuite', voix: 'Pour vérifier que cette lettre va bien avec votre CV, il y a Cohérence de mon dossier.', sous_titre: 'Ensuite, « Cohérence de mon dossier » vérifie que la lettre va avec votre CV.' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'preparer', 'btnCarteAccueilLettre');
    o.commencer();
    await o.bloc('l1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('l1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('l2');
    await o.defiler(250, 1400); await dormir(0.6);
    await o.cliquer(p.locator('#btnCoLettreCommencer'), 700); await dormir(1.0);
    await p.setInputFiles('#depotPageFichier', R + 'cv_fictif_camille.txt'); await dormir(2.0);
    await o.cliquer(p.locator('[data-retirer-toutes-detections]'), 700).catch(() => {}); await dormir(0.5);
    await o.cliquer(p.locator('#verifDocBtnEnregistrer'), 600); await dormir(0.8);
    await objectifOffre(o);
    await p.evaluate(() => { const e = document.querySelector('[data-situation-actuelle]'); const d = e && e.closest('details'); if (d) d.open = true; }); await dormir(0.6);
    await o.cliquer(p.locator('[data-situation-actuelle="recherche"]'), 600); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('l3');
    await o.cliquer(p.locator('#btnCoLettreVersAssistantBarre'), 700); await dormir(1.8);
    await o.cliquer(p.locator('button', { hasText: 'Aller sur ChatGPT' }).first(), 700); await dormir(1.3);
    await o.cliquer(p.locator('#validerAssistantIABtn'), 600); await dormir(2.0);
    await o.cliquer(p.locator('#btnContinuerMaintenantIA'), 600); await dormir(1.8);
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await o.cliquer(p.locator('[data-fc="retour"]'), 600); await dormir(0.6);
    await o.cliquer(p.locator('[data-fc="coller"]'), 600); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('l4');
    await o.cliquer(p.locator('#btnContinuerCollage'), 700); await dormir(2.5);
    await p.locator('#btnEnregistrerIdentite').scrollIntoViewIfNeeded(); await o.cliquer(p.locator('#btnEnregistrerIdentite'), 700); await dormir(2.0);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.8);
    await o.survol(p.locator('button', { hasText: 'Message par mail' }).first(), 800); await dormir(0.6);
    const vers = async (selecteur, haut) => { const y = await p.evaluate(([s, h]) => document.querySelector(s).getBoundingClientRect().top + window.scrollY - h, [selecteur, haut]); await o.defiler(y, 1000); };
    await vers('[data-gabarit-lettre]', 260); await dormir(0.3);
    await o.cliquer(p.locator('[data-gabarit-lettre]').nth(2), 700); await dormir(1.4);
    await o.cliquer(p.locator('[data-gabarit-lettre]').nth(3), 700); await dormir(1.4);
    await vers('#btnRelectureLettre', 320); await dormir(0.3);
    await o.survol(p.locator('#btnRelectureLettre'), 800); await dormir(1.2);
    await o.survol(p.locator('#btnSuivantNavigation'), 800); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('l5');
    await dormir(2.0);
    await o.finDeVoix(1.0);
  }
};
