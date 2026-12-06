/* Film « Voir les réglages de la lettre » (clé de geste : reglages-lettre), tout en haut de la carte « La mise en page » de la lettre (consignes 708, 709 et suites ; liste des passages : docs/CHANTIER_FILMS_REGLAGES_CV_LETTRE_2026-12-04.md).
   Écran réel : `htmlCoordonneesDestinataireLettre` et `htmlGabaritCouleurLettre` (js/app.js). Ce qui existe VRAIMENT aujourd'hui : 2 formats (Feuille A4, Message par mail), le bouton « Mise en page », 5 gabarits,
   2 options pour « En-tête et filet », 12 pastilles de couleur (décision du 05/12/2026) + « Par défaut » + « Reprendre la couleur de mon CV », 3 polices (Georgia, Arial, Times New Roman), les coordonnées imprimées, le destinataire.
   Règles de voix : aucun chiffre sur autre chose que ce qui est à l'écran, jamais le mot « IA », mots simples, voix Kokoro (consigne 709 suite 10).
   Départ : dossier d'exemple rempli (Camille Martin) avec une lettre déjà écrite, page « Vos documents » ouverte sur la carte « La mise en page ». */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
module.exports = {
  cleApp: 'reglages-lettre',
  essentiel: 'Les réglages de la lettre : le format, la mise en page, le gabarit, la couleur, la police, vos coordonnées et le destinataire.',
  blocs: [
    { id: 'l1', cle: 'Le format', voix: 'Voici les réglages de la lettre. En haut, vous choisissez le format : la feuille A4, ou le message par mail, un texte plus court à copier dans un courriel. Le bouton « Modifier le texte » vous laisse retoucher les phrases.', sous_titre: 'Le format : feuille A4, ou message par mail.' },
    { id: 'l2', cle: 'Mise en page', voix: 'Le bouton « Mise en page » fait tenir la lettre sur une page, ni trop petite, ni trop serrée. Vous pouvez le relancer chaque fois que vous changez de gabarit.', sous_titre: '« Mise en page » : la lettre tient sur une page.' },
    { id: 'l3', cle: 'Les gabarits', voix: 'Il y a cinq gabarits : sobre, en-tête et filet, colonne colorée, bandeau coloré, et titre et informations. Cliquez sur un gabarit : la lettre change tout de suite.', sous_titre: 'Cinq gabarits : cliquez, la lettre change tout de suite.' },
    { id: 'l4', cle: 'Les options du gabarit', voix: 'Avec « En-tête et filet », vous choisissez des icônes devant vos coordonnées, ou pas, et vos coordonnées en colonne, ou en ligne sous le filet.', sous_titre: '« En-tête et filet » : avec ou sans icônes, coordonnées en colonne ou en ligne.' },
    { id: 'l5', cle: 'La couleur', voix: 'Pour la couleur, vous prenez une pastille parmi douze, ou « Par défaut ». Le bouton « Reprendre la couleur de mon CV » donne à vos deux documents la même allure.', sous_titre: 'La couleur : douze pastilles, « Par défaut », ou celle de votre CV.' },
    { id: 'l6', cle: 'La police', voix: 'La police d’écriture se choisit parmi trois : Georgia, Arial ou Times New Roman.', sous_titre: 'La police : Georgia, Arial ou Times New Roman.' },
    { id: 'l7', cle: 'Vos coordonnées et le destinataire', voix: 'Plus bas, vous voyez les coordonnées imprimées en haut à gauche, et vous pouvez ajouter votre rue. Puis vous dites à qui s’adresse la lettre : le service recrutement, les ressources humaines, la direction, ou quelqu’un d’autre. La ligne imprimée se met à jour.', sous_titre: 'Vos coordonnées, puis à qui s’adresse la lettre.' },
    { id: 'l8', cle: 'Word ou PDF', voix: 'Un dernier conseil : avec la colonne colorée, le Word peut s’écarter du PDF. Dans ce cas, enregistrez plutôt en PDF.', sous_titre: 'Colonne colorée : enregistrez plutôt en PDF.' }
  ],
  async jouer(o) {
    const p = o.p;
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    // Dossier d'exemple rempli, avec une lettre déjà écrite ; la page « Vos documents » s'ouvre sur la carte « La mise en page » de la lettre.
    await p.evaluate(() => {
      mgRemplirDossierExemple(window.dossier); window.dossier.photo = { url: '', inclure: false, souhaitee: 'non' };
      window.dossier.metierCible = 'Agent polyvalent';
      window.dossier.ia = window.dossier.ia || {};
      window.dossier.ia.lettre = { lettre: { objet: 'Candidature au poste d’agent polyvalent', texte: 'Madame, Monsieur,\n\nJe vous écris pour vous proposer ma candidature au poste d’agent polyvalent. Mon expérience de l’accueil du public et de la caisse m’a appris à rester à l’écoute et à bien m’organiser.\n\nJe serais heureuse de vous rencontrer pour en parler.\n\nCordialement,\nCamille Martin' } };
      // Une couleur de CV existe (sinon « Reprendre la couleur de mon CV » n'apparaît pas).
      window.dossier.pdfReglages = Object.assign(window.dossier.pdfReglages || {}, { regCouleurDebut: '0F766E' });
      window.dossier.dernierDocumentPrepare = 'lettre';
      _rectDocOuvert = 'mise-en-page'; _rectDocOuvertPourType = 'lettre'; naviguerVers('resultats');
    });
    await dormir(3);
    await p.mouse.move(640, 360); o.mx = 640; o.my = 360; await dormir(0.4);
    const gab = id => p.locator('[data-gabarit-lettre="' + id + '"]');
    // ---- début du film
    o.commencer();
    await o.bloc('l1');
    await o.cliquer(p.locator('[data-format-page="A4-essentiel"]'), 700); await dormir(1.6);
    await o.cliquer(p.locator('[data-format-page="A4"]'), 700); await dormir(1.2);
    await o.survol(p.locator('button', { hasText: 'Modifier le texte' }).first(), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('l2');
    await o.cliquer(p.locator('#btnMiseEnPageLettre'), 700); await dormir(1.8);
    await o.finDeVoix(0.3);
    await o.bloc('l3');
    for (const id of ['g0', 'g1', 'g2', 'g3', 'g4']) { await o.cliquer(gab(id), 600); await dormir(1.0); }
    await o.finDeVoix(0.3);
    await o.bloc('l4');
    await o.cliquer(gab('g1'), 700); await dormir(0.8);
    await o.cliquer(p.locator('[data-option-g1="icones-non"]'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-option-g1="icones-oui"]'), 700); await dormir(0.8);
    await o.cliquer(p.locator('[data-option-g1="coord-ligne"]'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-option-g1="coord-colonne"]'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('l5');
    await o.cliquer(p.locator('[data-couleur-lettre="8E2A3A"]'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-couleur-lettre="2E7D4F"]'), 700); await dormir(1.0);
    await o.cliquer(p.locator('[data-couleur-lettre=""]'), 700); await dormir(0.8);
    const reprendre = p.locator('button', { hasText: 'Reprendre la couleur de mon CV' });
    if (await reprendre.count()) { await o.cliquer(reprendre.first(), 700); await dormir(1.2); }
    await o.finDeVoix(0.3);
    await o.bloc('l6');
    for (const nom of ['Arial', 'Times New Roman', 'Georgia']) { await o.cliquer(p.locator('[data-police="' + nom + '"]'), 600); await dormir(1.0); }
    await o.finDeVoix(0.3);
    await o.bloc('l7');
    await o.survol(p.locator('button[data-dest-choix="rh"]'), 800); await dormir(0.4);
    await o.cliquer(p.locator('button[data-dest-choix="rh"]'), 500); await dormir(1.0);
    await o.cliquer(p.locator('button[data-dest-choix="direction"]'), 600); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('l8');
    await o.cliquer(gab('g2'), 800); await dormir(1.0);
    await o.survol(p.locator('#avertWordGabarit'), 700); await dormir(1.0);
    await o.finDeVoix(1.0);
  }
};
