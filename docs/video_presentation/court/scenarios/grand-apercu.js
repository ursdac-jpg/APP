/* Film « Voir comment utiliser le grand aperçu » (clé de geste : grand-apercu), tout en haut de la colonne d'outils du grand aperçu (consignes 708, 709 et suites ; liste des passages : docs/CHANTIER_FILMS_REGLAGES_CV_LETTRE_2026-12-04.md).
   Écran réel : `ouvrirPleinEcranMaquette` (modules/cv-pdf-html/cvPdfPleinEcranMaquette.js) : barre du haut (« Revenir aux réglages », estimation de pages, « Aide »), colonne d'outils à gauche, CV dans une iframe (#mqFrame) à droite.
   Huit passages, dans l'ordre de la colonne d'outils. Règles de voix : aucun chiffre sur le nombre de modèles, jamais le mot « IA », mots simples.
   Départ : dossier d'exemple rempli (Camille Martin), grand aperçu ouvert depuis « Aperçu en plein écran ». */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  cleApp: 'grand-apercu',
  essentiel: 'Le CV en grand : vous le retouchez directement dessus, avec les outils à gauche, un outil à la fois.',
  blocs: [
    { id: 'a1', cle: 'Le CV en grand', voix: 'Voici le CV en grand : les outils sont à gauche, votre CV est à droite. Vous agissez directement dessus. Le bouton en haut à gauche vous ramène aux réglages, et le bouton Aide explique chaque outil.', sous_titre: 'Outils à gauche, CV à droite. Un bouton pour revenir aux réglages.' },
    { id: 'a2', cle: 'Modifier le texte', voix: 'Avec « Modifier le texte », cliquez dans le CV et écrivez : un mot à corriger, une date, une phrase.', sous_titre: '« Modifier le texte » : cliquez dans le CV et écrivez.' },
    { id: 'a3', cle: 'Régler l’en-tête', voix: 'Avec « Régler l’en-tête », glissez un bloc, le nom, le métier ou l’accroche, pour le déplacer. Tirez sa poignée grise pour l’agrandir. Un clic sur un bloc ouvre ses réglages.', sous_titre: '« Régler l’en-tête » : glissez un bloc, tirez ses poignées.' },
    { id: 'a4', cle: 'Modifier les couleurs', voix: '« Modifier les couleurs » entoure toutes les zones colorées. Cliquez sur celle dont vous voulez changer la couleur.', sous_titre: '« Modifier les couleurs » : cliquez sur une zone colorée.' },
    { id: 'a5', cle: 'Déplacer expériences et formations', voix: 'Avec « Déplacer », prenez une expérience, une formation ou une mission par sa poignée, et déposez-la à sa nouvelle place : une ligne bleue montre où elle ira.', sous_titre: '« Déplacer » : prenez par la poignée, une ligne bleue montre où ça ira.' },
    { id: 'a6', cle: 'Régler le corps du CV', voix: '« Régler le corps du CV » : cliquez sur le titre d’une rubrique pour régler sa taille, son interligne et son espace. Une rubrique entière se déplace aussi par sa poignée. Vous pouvez annuler le dernier réglage, ou revenir à la disposition automatique.', sous_titre: '« Régler le corps du CV » : un clic sur un titre ouvre ses réglages.' },
    { id: 'a7', cle: 'Espacer les rubriques', voix: '« Espacer les rubriques » aère le CV : vous réglez l’espace entre les rubriques, dans les deux colonnes, ou dans celle de gauche, ou de droite. Un bouton remet les espaces.', sous_titre: '« Espacer les rubriques » : l’espace au choix. Un bouton les remet.' },
    { id: 'a8', cle: 'Retirer', voix: 'Pour alléger, retirez une compétence, une mission, ou une rubrique entière, avec sa croix rouge. Vous pouvez annuler le dernier retrait, ou tout remettre.', sous_titre: 'Retirer : croix rouge. Annuler le dernier retrait, ou tout remettre.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    // Dossier d'exemple rempli, comme pour le film des réglages du CV ; puis le grand aperçu.
    await p.evaluate(() => {
      mgRemplirDossierExemple(window.dossier); window.dossier.photo = { url: '', inclure: false, souhaitee: 'non' };
      etatApercuInline.cv.sansAccroche = false; _assurerReglagesMiseEnPageCV();
      _rectDocOuvert = 'mise-en-page'; _rectDocOuvertPourType = 'cv'; naviguerVers('resultats');
    });
    await dormir(3);
    await p.click('#btnMepOuvrirGrandApercu'); await dormir(2.5);
    const F = p.frameLocator('#mqFrame');
    await p.mouse.move(640, 360); o.mx = 640; o.my = 360; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('a1');
    await o.survol(p.locator('#mqRetour'), 700); await dormir(0.3);
    await o.survol(p.locator('#mqAide'), 800); await dormir(0.3);
    await o.survol(F.locator('[data-ed="metier"]'), 800); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('a2');
    await o.cliquer(p.locator('#mqTTexte'), 700); await dormir(0.6);
    await o.cliquer(F.locator('[data-ed="accroche"]'), 800); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('a3');
    await o.cliquer(p.locator('#mqTEntete'), 700); await dormir(0.8);
    await o.survol(F.locator('[data-bl="nom"]'), 700); await dormir(0.4);
    await o.survol(F.locator('[data-bl="metier"]'), 700); await dormir(0.4);
    await o.survol(F.locator('[data-bl="accroche"]'), 700); await dormir(0.4);
    await o.cliquer(F.locator('[data-bl="metier"]'), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('a4');
    await o.cliquer(p.locator('#mqTCouleurs'), 700); await dormir(0.8);
    await o.cliquer(F.locator('[data-zc="titres"]').first(), 800); await dormir(1.4);
    await o.finDeVoix(0.3);
    await o.bloc('a5');
    await o.cliquer(p.locator('#mqTDeplacer'), 700); await dormir(0.8);
    // Vrai glisser-déposer : la première expérience est prise par sa poignée et déposée sous la deuxième ; on marque une pause avant de relâcher pour montrer la ligne bleue.
    const poigneeA = await F.locator('.mq-poi').nth(0).boundingBox();
    const poigneeB = await F.locator('.mq-poi').nth(3).boundingBox();
    if (poigneeA && poigneeB) {
      const x0 = poigneeA.x + poigneeA.width / 2, y0 = poigneeA.y + poigneeA.height / 2;
      const x1 = poigneeB.x + 120, y1 = poigneeB.y + 90;
      await o.aller(x0, y0, 700); await dormir(0.3); await p.mouse.down();
      for (let i = 1; i <= 24; i++) { await p.mouse.move(x0 + (x1 - x0) * i / 24, y0 + (y1 - y0) * i / 24); await dormir(0.04); }
      await dormir(1.4); await p.mouse.up(); o.mx = x1; o.my = y1; await dormir(1.0);
    }
    await o.finDeVoix(0.3);
    await o.bloc('a6');
    await o.cliquer(p.locator('#mqTRubriques'), 700); await dormir(0.8);
    await o.cliquer(F.locator('[data-zc="titres"]').nth(2), 800); await dormir(1.2);
    await o.survol(p.locator('#mqTAnnulerRub'), 700); await dormir(0.4);
    await o.survol(p.locator('#mqTAutoRub'), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('a7');
    await o.cliquer(p.locator('#mqTEspacer'), 700); await dormir(1.2);
    await o.survol(p.locator('#mqTEspRaz'), 700); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('a8');
    await o.cliquer(p.locator('#mqTRetirer'), 700); await dormir(0.8);
    await o.cliquer(F.locator('button.x[data-ret]').nth(1), 700); await dormir(0.9);
    await o.cliquer(p.locator('#mqTRetirerRubrique'), 700); await dormir(0.8);
    await o.cliquer(F.locator('.mq-x').last(), 700); await dormir(0.9);
    await o.cliquer(p.locator('#mqTAnnulerDernier'), 700); await dormir(0.8);
    await o.cliquer(p.locator('#mqTToutRemettreRetraits'), 700); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
