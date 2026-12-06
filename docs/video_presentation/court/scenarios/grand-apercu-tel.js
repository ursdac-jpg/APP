/* Film « Voir comment utiliser le grand aperçu », VERSION TÉLÉPHONE (clé de geste : grand-apercu-tel). Décision de Denis du 04/12/2026 (option B) : mêmes huit passages, mêmes NOMS de passage que la version ordinateur (la frise et les extraits les retrouvent par leur nom).
   Écran réel du téléphone (390 x 720, un doigt) : les outils en grille en haut de la page, le CV dessous ; pour attraper les poignées, « Agrandir le CV » montre la page à 150 %.
   Voix : mêmes consignes que la version ordinateur (aucun chiffre sur le nombre de modèles, jamais « IA »), « touchez » à la place de « cliquez », « en haut » à la place de « à gauche ». Texte à faire valider par Denis comme les autres. */
const { dormir } = require('../lib');
const base = require('./grand-apercu.js');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  cleApp: 'grand-apercu-tel',
  format: 'telephone',
  navigateur: { args: ['--disable-gpu', '--disable-dev-shm-usage'] },
  essentiel: 'Le CV en grand : vous le retouchez directement dessus, avec les outils en haut, un outil à la fois.',
  blocs: [
    { id: 'a1', cle: 'Le CV en grand', voix: 'Voici le CV en grand : les outils sont en haut, votre CV est juste dessous. Vous agissez directement dessus. Le bouton « Revenir aux réglages » vous ramène en arrière, « Agrandir le CV » le montre plus gros, et le bouton Aide explique chaque outil.', sous_titre: 'Outils en haut, CV dessous. « Revenir aux réglages » ramène en arrière.' },
    { id: 'a2', cle: 'Modifier le texte', voix: 'Avec « Modifier le texte », touchez dans le CV et écrivez : un mot à corriger, une date, une phrase.', sous_titre: '« Modifier le texte » : touchez dans le CV et écrivez.' },
    { id: 'a3', cle: 'Régler l’en-tête', voix: 'Avec « Régler l’en-tête », glissez un bloc, le nom, le métier ou l’accroche, pour le déplacer. Tirez sa poignée grise pour l’agrandir. Un toucher sur un bloc ouvre ses réglages.', sous_titre: '« Régler l’en-tête » : glissez un bloc, tirez ses poignées.' },
    { id: 'a4', cle: 'Modifier les couleurs', voix: '« Modifier les couleurs » entoure toutes les zones colorées. Touchez celle dont vous voulez changer la couleur.', sous_titre: '« Modifier les couleurs » : touchez une zone colorée.' },
    { id: 'a5', cle: 'Déplacer expériences et formations', voix: 'Avec « Déplacer », touchez d’abord « Agrandir le CV » pour attraper facilement les poignées. Prenez une expérience, une formation ou une mission par sa poignée, et déposez-la à sa nouvelle place : une ligne bleue montre où elle ira.', sous_titre: '« Déplacer » : « Agrandir le CV », puis la poignée. Une ligne bleue montre où ça ira.' },
    { id: 'a6', cle: 'Régler le corps du CV', voix: '« Régler le corps du CV » : touchez le titre d’une rubrique pour régler sa taille, son interligne et son espace. Une rubrique entière se déplace aussi par sa poignée. Vous pouvez annuler le dernier réglage, ou revenir à la disposition automatique.', sous_titre: '« Régler le corps du CV » : un toucher sur un titre ouvre ses réglages.' },
    { id: 'a7', cle: 'Espacer les rubriques', voix: '« Espacer les rubriques » aère le CV : vous réglez l’espace entre les rubriques, dans les deux colonnes, ou dans celle de gauche, ou de droite. Un bouton remet les espaces.', sous_titre: '« Espacer les rubriques » : l’espace au choix. Un bouton les remet.' },
    { id: 'a8', cle: 'Retirer', voix: 'Pour alléger, touchez d’abord « Agrandir le CV », puis retirez une compétence, une mission, ou une rubrique entière, avec sa croix rouge. Vous pouvez annuler le dernier retrait, ou tout remettre.', sous_titre: 'Retirer : croix rouge. Annuler le dernier retrait, ou tout remettre.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => {
      mgRemplirDossierExemple(window.dossier); window.dossier.photo = { url: '', inclure: false, souhaitee: 'non' };
      etatApercuInline.cv.sansAccroche = false; _assurerReglagesMiseEnPageCV();
      _rectDocOuvert = 'mise-en-page'; _rectDocOuvertPourType = 'cv'; naviguerVers('resultats');
    });
    await dormir(3);
    await p.evaluate(() => document.getElementById('btnMepOuvrirGrandApercu').scrollIntoView({ block: 'center' })); await dormir(0.6);
    await p.click('#btnMepOuvrirGrandApercu'); await dormir(2.5);
    const F = p.frameLocator('#mqFrame');
    await p.mouse.move(195, 360); o.mx = 195; o.my = 360; await dormir(0.4);
    // Page agrandie : les outils sont rangés dans « Outils » ; ces deux aides ouvrent le volet si besoin, puis touchent l'outil.
    const ouvrirOutils = async () => { if (!(await p.locator('#mqTTexte').isVisible())) { await o.cliquer(p.locator('#mqOutilsBtn'), 650); await dormir(0.5); } };
    const outil = async (id) => { await ouvrirOutils(); await o.cliquer(p.locator('#' + id), 650); await dormir(0.7); };
    const voir = async (loc) => { await loc.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })).catch(() => {}); await dormir(0.7); };
    // ---- début du film
    o.commencer();
    await o.bloc('a1');
    await o.survol(p.locator('#mqRetour'), 700); await dormir(0.3);
    await o.survol(p.locator('#mqAgrandir'), 700); await dormir(0.3);
    await o.survol(p.locator('#mqAide'), 700); await dormir(0.3);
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
    await o.cliquer(p.locator('#mqAgrandir'), 700); await dormir(1.2);
    // Page à 150 % : la première expérience est amenée à l'écran, puis prise par sa poignée et déposée sous la deuxième (vrai glisser-déposer, pause avant de relâcher pour montrer la ligne bleue).
    await F.locator('.mq-poi').nth(0).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })).catch(() => {}); await dormir(0.8);
    if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a5_agrandi.png' }); }
    const poigneeA = await F.locator('.mq-poi').nth(0).boundingBox();
    const poigneeB = await F.locator('.mq-poi').nth(3).boundingBox();
    if (poigneeA && poigneeB && !process.env.ESSAI_SANS_GLISSE) {
      const x0 = poigneeA.x + poigneeA.width / 2, y0 = poigneeA.y + poigneeA.height / 2;
      const x1 = x0 + 40, y1 = Math.min(poigneeB.y + 60, 640);
      await o.aller(x0, y0, 700); await dormir(0.3); await p.mouse.down();
      for (let i = 1; i <= 24; i++) { await p.mouse.move(x0 + (x1 - x0) * i / 24, y0 + (y1 - y0) * i / 24); await dormir(0.04); }
      if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a5_glisse.png' }); }
      await dormir(1.4); await p.mouse.up(); o.mx = x1; o.my = y1; await dormir(1.0);
    }
    if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a5_depose.png' }); }
    await o.finDeVoix(0.3);
    await o.bloc('a6');
    await outil('mqTRubriques');
    await voir(F.locator('[data-zc="titres"]').nth(2));
    await o.cliquer(F.locator('[data-zc="titres"]').nth(2), 800); await dormir(1.2);
    if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a6.png' }); }
    await ouvrirOutils(); await o.survol(p.locator('#mqTAnnulerRub'), 700); await dormir(0.4);
    await o.survol(p.locator('#mqTAutoRub'), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('a7');
    await outil('mqTEspacer'); await dormir(0.8);
    if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a7.png' }); }
    await ouvrirOutils(); await o.survol(p.locator('#mqTEspRaz'), 700); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('a8');
    await outil('mqTRetirer');
    await voir(F.locator('button.x[data-ret]').nth(1));
    if (process.env.ESSAI_DEBUG) { await p.screenshot({ path: o.D + '/dbg_a8_agrandi.png' }); }
    await o.cliquer(F.locator('button.x[data-ret]').nth(1), 700); await dormir(0.9);
    await outil('mqTRetirerRubrique');
    await voir(F.locator('.mq-x').nth(2));
    await o.cliquer(F.locator('.mq-x').nth(2), 700); await dormir(0.9);
    await outil('mqTAnnulerDernier'); await dormir(0.8);
    await outil('mqTToutRemettreRetraits'); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
