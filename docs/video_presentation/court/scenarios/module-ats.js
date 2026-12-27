/* Film de présentation du module « Les mots de votre CV (ATS) ». Clé : ats.
   Le film commence sur la page de présentation du module (repères de temps et d'autonomie) : objectif, ce que le module ne fait pas, étapes, puis le résultat (consigne 174).
   Mise en place hors film : la session du module est semée directement à l'écran « Résultat », avec une réponse fictive lue par le vrai lecteur de réponse du module, puis la présentation est ouverte
   par le vrai bouton « Revoir la présentation ». Film : lecture de la présentation, « Revenir au module » (bouton réel), lecture du résultat.
   Repères lus dans data/tempsModules.js : un peu plus long, pas à pas. */
const fs = require('fs');
const { dormir, R, preparer, ouvrirPresentationParBouton, reperesPage } = require('./boite-commun');
const CV = fs.readFileSync(R + 'cv_fictif_camille.txt', 'utf8');
const REPONSE = fs.readFileSync(R + 'reponse_fictive_ats.json', 'utf8');
module.exports = {
  cleApp: 'ats',
  essentiel: 'Une partie qui compare le vocabulaire de votre CV avec celui d’une offre ou d’un métier, pour mieux faire ressortir votre parcours : des mots, jamais une note.',
  blocs: [
    { id: 'a1', cle: 'La partie', voix: 'Les mots de votre CV compare le vocabulaire de votre CV avec celui d’une offre ou d’un métier, pour mieux faire ressortir votre parcours.', sous_titre: 'Les mots de votre CV : le vocabulaire de votre CV face à celui d’une offre ou d’un métier.' },
    { id: 'a1b', cle: 'Deux repères', voix: 'En haut de la page, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas.', sous_titre: 'Deux repères : un peu plus long, pas à pas.' },
    { id: 'a2', cle: 'Des mots, pas une note', voix: 'Beaucoup d’entreprises trient les CV avec un logiciel qui cherche des mots. Cette partie compare des mots, jamais votre valeur : ni note, ni verdict.', sous_titre: 'Il compare des mots, jamais votre valeur. Ni une note, ni un verdict.' },
    { id: 'a3', cle: 'Les étapes', voix: 'Vous déposez votre CV, vous masquez vos coordonnées, vous choisissez l’offre ou une fiche métier. Un assistant en ligne compare les mots, et vous collez sa réponse.', sous_titre: 'Votre CV masqué, une référence : l’offre ou une fiche métier. L’assistant compare les mots.' },
    { id: 'a4', cle: 'Mots déjà dans le CV', voix: 'Le résultat se lit en quatre listes de même importance. D’abord, les mots de l’offre qui sont déjà dans votre CV : rien à faire.', sous_titre: 'Quatre listes. D’abord les mots déjà dans votre CV : rien à faire.' },
    { id: 'a5', cle: 'Mots écrits autrement', voix: 'Ensuite, les mots que vous avez sûrement écrits autrement, avec une piste pour chacun, à n’utiliser que si c’est vrai. Vous pouvez en garder un comme Repère.', sous_titre: 'Les mots écrits autrement : une piste, à n’utiliser que si c’est vrai. À garder comme Repère.' },
    { id: 'a6', cle: 'Changements et fiche', voix: 'Puis des changements précis, et une fiche à emporter. Cette partie complète Analyser ma candidature, qui regarde le fond : ici, seulement les mots.', sous_titre: 'Des changements précis, une fiche à emporter. Un complément d’« Analyser ma candidature ».' }
  ],
  async jouer(o) {
    const p = o.p;
    await preparer(o);
    await p.evaluate(([cv, rep]) => {
      const r = parserResultatAts(rep, cv, {}, 'offre');
      _atsEtat = Object.assign(atsEtatNeuf(), { ecran: 'resultat', cvTexte: cv, cvNom: 'Mon CV', cvRelu: true, modeReference: 'offre', assistant: 'chatgpt', reponseCollee: rep, resultat: r });
      naviguerVers('ats');
    }, [CV, REPONSE]); await dormir(2.0);
    // Hors film : on ouvre la présentation par le bouton réel, le film commence sur elle.
    await ouvrirPresentationParBouton(o, 'button.btn-revoir-module, button:has-text("Revoir la présentation")');
    o.commencer();
    await o.bloc('a1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('a1b');
    await reperesPage(o);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.defiler(300, 1500); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    await o.defiler(650, 1600); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.cliquer(p.locator('#btnAtsRevenirModuleBas, #btnAtsRevenirModuleHaut').first(), 800); await dormir(1.2);
    await p.evaluate(() => window.scrollTo(0, 0)); await dormir(0.5);
    await o.bloc('a4');
    await o.defiler(250, 1200); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('a5');
    await o.cliquer(p.locator('summary', { hasText: 'Peut être formulé autrement' }).first(), 900); await dormir(0.8);
    await o.defiler(300, 1300); await dormir(0.6);
    await o.survol(p.locator('button', { hasText: 'Garder comme Repère' }).first(), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('a6');
    await o.defiler(1100, 1800); await dormir(0.8);
    await o.survol(p.locator('button:visible', { hasText: 'Voir ma fiche' }).last(), 900); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
