/* Film de présentation du module « M'entraîner à un entretien ». Clé : entretien.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie), puis montre le dépôt du CV, le poste visé, l'échange avec l'assistant et la préparation qui revient dans la page.
   Spécificité : on s'entraîne en discutant avec un assistant, sans note ni faux recruteur ; la préparation revient dans la page (présentation, points à préparer, questions probables, questions à poser).
   Complémentarité : Cohérence de mon dossier. Tout le parcours est joué à l'écran, dans l'application réelle (CV et réponse de l'assistant fictifs).
   Repères lus dans data/tempsModules.js : un peu plus long, des choix à faire. */
const fs = require('fs');
const { dormir, R, ouvrirModule, reperesPage, objectifOffre } = require('./boite-commun');
const REPONSE = fs.readFileSync(R + 'reponse_fictive_entretien.txt', 'utf8');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  cleApp: 'entretien',
  essentiel: 'Un entraînement à l’entretien avec un assistant en ligne, à partir de votre CV et du poste visé : sans note, sans texte à réciter, et une préparation qui revient dans la page.',
  blocs: [
    { id: 'e1', cle: 'La partie', voix: 'M’entraîner à l’entretien vous prépare au dialogue. Un assistant en ligne vous pose des questions à partir de votre CV et du poste visé, puis il s’ajuste à vos réponses.', sous_titre: 'M’entraîner à l’entretien : des questions à partir de votre CV et du poste visé.' },
    { id: 'e1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, des choix à faire.', sous_titre: 'Deux repères : un peu plus long, des choix à faire.' },
    { id: 'e2', cle: 'Votre CV et le poste', voix: 'Ce n’est pas un texte à réciter, ni une simulation notée : personne ne vous juge. Vous déposez votre CV, vous masquez vos coordonnées, vous indiquez le poste visé.', sous_titre: 'Pas de texte à réciter, pas de note. Votre CV masqué, le poste visé.' },
    { id: 'e3', cle: 'Répondre à l’assistant', voix: 'Vous répondez aux questions, au clavier ou à voix haute avec un assistant qui le permet. Puis vous collez ici la préparation.', sous_titre: 'Vous répondez, au clavier ou à voix haute, puis vous collez ici la préparation.' },
    { id: 'e4', cle: 'Votre préparation', voix: 'Vous obtenez votre présentation, les points à préparer, les questions probables, et celles à poser au recruteur. Vous pouvez la modifier, puis choisir la présentation, le papier et la couleur de votre fiche.', sous_titre: 'Votre présentation, les points à préparer, les questions probables, celles à poser.' },
    { id: 'e5', cle: 'Ensuite', voix: 'La partie Ma lettre de motivation vous aide pour la lettre. Et pour vérifier que ce que vous direz va avec vos documents, il y a Cohérence de mon dossier.', sous_titre: 'La lettre : « Ma lettre de motivation ». Et « Cohérence de mon dossier » pour vérifier vos documents.' }
  ],
  async jouer(o) {
    const p = o.p;
    await ouvrirModule(o, 'preparer', 'btnCarteAccueilEntretien');
    o.commencer();
    await o.bloc('e1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('e1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('e2');
    await o.defiler(250, 1400); await dormir(0.6);
    await o.cliquer(p.locator('#btnPrepaEntretienCommencer'), 700); await dormir(1.0);
    await p.setInputFiles('#depotPageFichier', R + 'cv_fictif_camille.txt'); await dormir(2.0);
    await o.cliquer(p.locator('[data-retirer-toutes-detections]'), 700).catch(() => {}); await dormir(0.5);
    await o.cliquer(p.locator('#verifDocBtnEnregistrer'), 600); await dormir(0.8);
    await o.cliquer(p.locator('[data-lettre-reponse="non"]'), 600); await dormir(0.5);
    await objectifOffre(o);
    await p.evaluate(() => { const e = document.querySelector('[data-situation-actuelle]'); const d = e && e.closest('details'); if (d) d.open = true; }); await dormir(0.6);
    await o.cliquer(p.locator('[data-situation-actuelle="recherche"]'), 600); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('e3');
    await o.cliquer(p.locator('#btnSuivantNavigation'), 700); await dormir(1.8);
    await o.cliquer(p.locator('button', { hasText: 'Aller sur ChatGPT' }).first(), 700); await dormir(1.3);
    await o.cliquer(p.locator('#validerAssistantIABtn'), 600); await dormir(2.0);
    await o.cliquer(p.locator('#btnContinuerMaintenantIA'), 600); await dormir(1.8);
    await p.evaluate(t => navigator.clipboard.writeText(t), REPONSE); await dormir(0.3);
    await o.cliquer(p.locator('[data-fc="retour"]'), 600); await dormir(0.6);
    await o.cliquer(p.locator('[data-fc="coller"]'), 600); await dormir(2.0);
    await o.finDeVoix(0.3);
    await o.bloc('e4');
    await o.cliquer(p.locator('#btnContinuerCollage'), 700); await dormir(2.0);
    const vers = async (selecteur, haut) => {
      const y = await p.evaluate(([s, h]) => { const e = document.querySelector(s); return e.getBoundingClientRect().top + window.scrollY - h; }, [selecteur, haut]);
      await o.defiler(y, 1200);
    };
    await o.cliquer(p.locator('[data-se-action="suivante"]').first(), 700); await dormir(0.8);
    await vers('[data-pe-presentation="chemin"]', 250); await dormir(0.3);
    await o.cliquer(p.locator('[data-pe-presentation="chemin"]'), 700); await dormir(0.6);
    await o.cliquer(p.locator('[data-pe-format="A4"]'), 700); await dormir(0.6);
    await o.cliquer(p.locator('[data-pe-couleur]').nth(2), 700); await dormir(0.8);
    await o.defiler(await p.evaluate(() => window.scrollY) + 420, 1400); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('e5');
    await vers('#btnSuggererLettreModule', 450); await dormir(0.3);
    await o.survol(p.locator('#btnSuggererLettreModule'), 800); await dormir(0.6);
    await o.finDeVoix(1.0);
  }
};
