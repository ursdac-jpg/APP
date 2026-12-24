/* Film « Modèle, couleur, formes » (clé de geste : choix-simple-cv), en haut du panneau « La mise en page » quand il est en MODE SIMPLE (consignes 762 et 775, décision de Denis du 10/12/2026 :
   un nom bien distinct de « Voir les réglages du CV », qui reste le film de « Plus d'options »). Même fabrication que les autres films : voix Kokoro, frise de repères (un passage = un repère, `cle` de 40 signes au plus).
   Les passages suivent l'ORDRE DE L'ÉCRAN, de haut en bas : le CV déjà rempli, le dé, la mise en page, les quatre boutons de formes, voir en grand, la présentation des expériences, les modèles, la couleur,
   les formes géométriques, le résumé, la feuille (A4 ou A5), la longueur (une page ou complet, consigne 1020), plus d'options, valider.
   Règles de voix : aucun chiffre ni nombre de modèles (il change), jamais le mot « IA », « votre texte ne change jamais » dit une seule fois, mots simples, pas de « on », pas de félicitations.
   Hasard : la graine est fixée DANS LE NAVIGATEUR DE TOURNAGE seulement, pour que le dé donne de beaux résultats. Ne rien cliquer avant le premier dé. */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
const GRAINE = 21;
module.exports = {
  cleApp: 'choix-simple-cv',
  essentiel: 'Le modèle, la couleur et les formes de votre CV en quelques gestes. Vos informations sont déjà sur le CV et votre texte ne change jamais.',
  blocs: [
    { id: 's1', cle: 'Votre CV est déjà rempli', voix: 'Toutes vos informations sont déjà sur le CV. Ici, vous ne choisissez que la présentation : un modèle, une couleur, des formes. Votre texte ne change jamais.', sous_titre: 'Vos informations sont déjà sur le CV : vous ne choisissez que la présentation.' },
    { id: 's2', cle: 'Le dé : tout change au hasard', voix: 'Le dé change tout d’un seul coup : un autre modèle, d’autres couleurs, et des formes si vous en avez choisi. Relancez-le : voici une autre présentation. Et la flèche permet de revenir en arrière.', sous_titre: 'Le dé : tout change au hasard. La flèche revient en arrière.' },
    { id: 's3', cle: 'Mise en page', voix: 'Le bouton mise en page, celui qui porte un journal, fait tenir le CV sur une page, ou remplit l’espace libre.', sous_titre: 'Mise en page (le journal) : le CV tient sur une page.' },
    { id: 's4', cle: 'Les quatre boutons de formes', voix: 'Juste en dessous, quatre boutons règlent les formes géométriques du dé : aucune forme, des figures, une composition, ou les deux dés. Ce dernier ne relance que les formes, et garde votre modèle.', sous_titre: 'Formes du dé : aucune, figures, composition. Les deux dés : seulement les formes.' },
    { id: 's5', cle: 'Voir en grand', voix: 'Voir en grand ouvre le CV sur toute la page, pour le lire en détail et le retoucher. Les outils de cet écran ont leur propre film.', sous_titre: 'Voir en grand : le CV sur toute la page, pour le retoucher.' },
    { id: 's6', cle: 'Présentation des expériences', voix: 'Voir vos expériences : dans l’ordre du temps, par compétences, ou un mélange des deux. Le CV se met à jour tout de suite.', sous_titre: 'Expériences : chronologique, par compétences, ou mixte.' },
    { id: 's7', cle: 'Les modèles', voix: 'Les modèles sont rangés derrière ce bouton. Faites glisser pour les voir, puis choisissez-en un : le CV change aussitôt, et les formes que vous avez posées restent en place. Vous pouvez toujours revenir en arrière.', sous_titre: 'Les modèles : faites glisser, puis choisissez. Vos formes restent.' },
    { id: 's8', cle: 'La couleur', voix: 'La couleur : une pastille pour la choisir, ou la dernière pour en prendre une autre. Le bouton dégradé donne aux bandeaux et aux colonnes de couleur un fond qui passe en douceur d’une teinte à l’autre. Les deux flèches à côté choisissent le sens. Elles sont grisées tant que le dégradé est éteint, ou si le modèle n’a ni bandeau ni colonne de couleur.', sous_titre: 'La couleur : une pastille, une autre couleur, ou le dégradé.' },
    { id: 's9', cle: 'Les formes géométriques', voix: 'Les formes géométriques : des figures ou une composition, leur couleur, des coins. Sur le CV, vous pouvez déplacer une forme, la tourner, l’agrandir ou la retirer. Une forme qui dépasse de la page reste coupée : le CV garde une seule page.', sous_titre: 'Formes : figures ou composition, couleur, coins. Déplacez, tournez, retirez.' },
    { id: 's10', cle: 'Le résumé du CV', voix: 'Le résumé du CV rappelle ce qui est affiché, et si le CV tient bien sur une page. Le fichier enregistré sera identique à l’aperçu.', sous_titre: 'Résumé : ce qui est affiché, et le nombre de pages.' },
    { id: 'sf', cle: 'La feuille : A4 ou A5', voix: 'En bas, choisissez la taille de la feuille : A4, la feuille habituelle, ou A5, la moitié, pour un mini CV à donner en main propre. En A5, choisissez la feuille debout ou couchée, puis un ou deux CV par feuille. Avec deux, il ne reste qu’à couper. Les boutons en gris ne servent qu’au CV en A4.', sous_titre: 'La feuille : A4, ou A5 pour un mini CV. Un ou deux par feuille.' },
    { id: 'sg', cle: 'Une page, ou complet', voix: 'Juste à côté, deux boutons choisissent la longueur. Une page : un CV d’une seule feuille. Complet : tout votre parcours, sur plusieurs pages. Avec Complet, la liste des modèles devient celle du CV complet : faites glisser les petites images, puis choisissez-en une.', sous_titre: 'Une page, ou Complet : tout votre parcours, avec ses propres modèles.' },
    { id: 's11', cle: 'Plus d’options', voix: 'Pour aller plus loin, plus d’options ouvre tous les réglages détaillés : en-tête, compétences, expériences, police, format. Le film de ces réglages se trouve en haut de ce panneau.', sous_titre: 'Plus d’options : tous les réglages détaillés.' },
    { id: 's12', cle: 'Valider le CV', voix: 'Quand votre CV vous plaît, validez-le avec le bouton du bas de l’écran.', sous_titre: 'Quand votre CV vous plaît : Valider le CV.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Hasard reproductible, dans ce navigateur de tournage seulement (suite pseudo-aléatoire de graine fixe).
    await p.addInitScript((g) => { let a = g >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, GRAINE);
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    // Un dossier d'exemple rempli (Camille Martin), sans photo : le panneau « La mise en page » arrive en mode simple (le mode par défaut).
    await p.evaluate(() => {
      mgRemplirDossierExemple(window.dossier); window.dossier.photo = { url: '', inclure: false, souhaitee: 'non' };
      window.dossier.pdfReglages = null; window.dossier.reglagesMiseEnPageCV = null; naviguerVers('resultats');
    });
    await dormir(4);
    await p.waitForSelector('#msDe', { timeout: 30000 });
    const marge = o.tel ? 45 : 0;
    const vers = async (selecteur, haut) => { await p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); }, [selecteur, haut + marge]); await dormir(0.6); };
    const ouvrir = async (id) => {   // un volet « details » du mode simple : on le remonte en haut de l'écran, puis on l'ouvre s'il est fermé
      await vers('#' + id, 90);
      const ouvert = await p.evaluate((i) => document.getElementById(i).open, id);
      if (!ouvert) { await o.cliquer(p.locator('#' + id + ' > summary'), 650); await dormir(0.7); }
    };
    await vers('#msDe', 160);
    const mx0 = o.tel ? 195 : 640; await p.mouse.move(mx0, 300); o.mx = mx0; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('s1');
    await vers('#msDe', 220); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('s2');
    for (let i = 0; i < 2; i++) { await o.cliquer(p.locator('#msDe'), i ? 600 : 750); await dormir(1.8); }
    await o.survol(p.locator('#msRetour'), 600); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('s3');
    await o.cliquer(p.locator('#msMep'), 700); await dormir(1.4);
    await o.finDeVoix(0.3);
    await o.bloc('s4');
    await o.survol(p.locator('#msFormesRang [data-ms-forme="aucune"]'), 650); await dormir(0.4);
    await o.cliquer(p.locator('#msFormesRang [data-ms-forme="figures"]'), 650); await dormir(1.2);
    await o.cliquer(p.locator('#msFormesRang [data-ms-forme="compo"]'), 650); await dormir(1.2);
    await o.cliquer(p.locator('#msFormesRang .ms-fde'), 650); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('s5');
    await vers('#msGrand', 140);
    await o.cliquer(p.locator('#msGrand'), 700); await dormir(3.2);
    await o.cliquer(p.locator('#mqRetour'), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('s6');
    await vers('[data-ms-mode]', 160);
    await o.cliquer(p.locator('[data-ms-mode="C"]'), 650); await dormir(1.4);
    await o.cliquer(p.locator('[data-ms-mode="B"]'), 650); await dormir(1.4);
    await o.cliquer(p.locator('[data-ms-mode="A"]'), 650); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('s7');
    await ouvrir('msModeles');
    await p.evaluate(() => { const d = document.getElementById('msDefile'); if (d) d.scrollTo({ left: 0 }); });
    await dormir(2.4);   // les vignettes se dessinent à la demande : leur laisser le temps avant de toucher
    await o.cliquer(p.locator('#msDefile .ms-vig[data-ms-modele]').nth(4), 700); await dormir(1.2);
    const bd = await p.locator('#msDefile').boundingBox(); const yd = bd.y + bd.height / 2;
    for (let i = 0; i < 2; i++) { await o.glisser(bd.x + bd.width * 0.85, yd, bd.x + bd.width * 0.2, yd, 900); await dormir(1.5); }   // « faites glisser pour les voir »
    await p.locator('#msDefile .ms-vig[data-ms-modele]').nth(14).scrollIntoViewIfNeeded(); await dormir(0.8);   // sur téléphone, la vignette doit être entièrement à l'écran pour être touchée
    await o.cliquer(p.locator('#msDefile .ms-vig[data-ms-modele]').nth(14), 700); await dormir(1.8);
    await o.cliquer(p.locator('#msModeles > summary'), 600); await dormir(0.8);   // on referme : les volets suivants restent bien en vue
    await o.finDeVoix(0.3);
    await o.bloc('s8');
    await ouvrir('msCouleur');
    await o.cliquer(p.locator('#msCouleur .sw[data-mep-base]').nth(3), 650); await dormir(1.4);
    await o.cliquer(p.locator('#msCouleur .sw[data-mep-base]').nth(0), 650); await dormir(1.4);
    // Le dégradé (ajouté le 11/12/2026) : le bouton n'apparaît que si le modèle a un bandeau ou une colonne de couleur ; on l'allume, puis on l'éteint pour que la suite montre le même CV.
    const degrade = p.locator('#msDegrade [data-mep-degrade-simple]');
    if (await degrade.isDisabled()) throw new Error('le bouton Dégradé est grisé sur ce modèle : choisir un autre modèle dans le passage s7');
    await vers('#msDegrade', 330);
    const etaitAllume = (await degrade.getAttribute('aria-pressed')) === 'true';   // allumé d'office sur certains modèles : on ne l'éteint pas par erreur
    if (!etaitAllume) { await o.cliquer(degrade, 700); await dormir(2.0); }
    else { await o.survol(degrade, 700); await dormir(1.5); }
    await o.cliquer(p.locator('#msDegrade [data-mep-degrade-sens="clair-fonce"]'), 650); await dormir(2.0);   // le sens inverse
    await o.cliquer(p.locator('#msDegrade [data-mep-degrade-sens="fonce-clair"]'), 650); await dormir(1.6);
    if (!etaitAllume) { await o.cliquer(degrade, 600); await dormir(1.0); }   // on remet le CV comme au départ
    await o.cliquer(p.locator('#msCouleur > summary'), 600); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('s9');
    await vers('#msFormesRang', 150);
    await o.cliquer(p.locator('#msFormesRang [data-ms-forme="compo"]'), 650); await dormir(1.4);   // une composition : le panneau propose alors les coins
    await ouvrir('msFormesPanneau');
    await o.cliquer(p.locator('#msFormesPanneau .ms-coins4 button').nth(3), 650); await dormir(1.4);   // coin bas droite : la zone est blanche, la forme et ses poignées se voient bien
    await o.cliquer(p.locator('#msFormesPanneau .ms-formes-pastilles .sw').nth(3), 650); await dormir(1.2);
    await o.cliquer(p.locator('#msFormesPanneau > summary'), 600); await dormir(0.6);
    // Sur le CV : une forme saisie et déplacée à la main (le cadre de sélection montre alors les poignées pour tourner, agrandir et retirer).
    await vers('#zonePdfInlineCV', 130);
    const forme = p.frameLocator('#zonePdfInlineCV iframe').locator('.forme-deco').first();
    const bf = await forme.boundingBox();
    if (!bf) throw new Error('aucune forme sur le CV');
    const fx = bf.x + bf.width / 2, fy = bf.y + bf.height / 2;
    await o.glisser(fx, fy, fx - 40, fy - 35, 900); await dormir(1.8);
    await p.frameLocator('#zonePdfInlineCV iframe').locator('body').dispatchEvent('pointerdown');   // la sélection se ferme : les passages suivants montrent un CV propre
    await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('s10');
    await vers('#msResume', 260);
    await o.cliquer(p.locator('#msResume > summary'), 650); await dormir(1.8);
    await o.finDeVoix(0.3);
    await o.bloc('sf');
    await vers('#msFormat', 330);
    const feuille = (s) => p.locator('#msFormat ' + s);
    // Au téléphone, le CV est plus haut que la ligne : on remonte le montrer après chaque choix.
    const voirCV = async () => { if (o.tel) { await vers('#zonePdfInlineCV', 130); await dormir(1.5); } };
    await o.cliquer(feuille('[data-mep-format-simple^="a5"]'), 700); await dormir(2.0); await voirCV();
    await vers('#msFormat', 330);
    await o.cliquer(feuille('[data-mep-format-simple="a5-paysage"]'), 700); await dormir(1.8); await voirCV();
    await vers('#msFormat', 330);
    await o.cliquer(feuille('[data-mep-format-simple="a5-portrait"]'), 700); await dormir(1.4);
    await vers('#msFormat', 330);
    await o.cliquer(feuille('[data-mep-parfeuille="2"]'), 700); await dormir(2.4); await voirCV();
    await vers('#msFormat', 330);
    await o.cliquer(feuille('[data-mep-parfeuille="1"]'), 700); await dormir(1.4);
    await o.finDeVoix(0.3);
    // retour au CV en A4 : la suite du film montre le CV de départ
    await vers('#msFormat', 330);
    await o.cliquer(feuille('[data-mep-format-simple^="a4"]'), 650); await dormir(1.2);
    // « Une page » ou « Complet » (consigne 1020), puis les modèles faits pour le CV complet ; on revient à « Une page » pour la suite.
    await o.bloc('sg');
    const longueur = (n) => feuille('[aria-label="Longueur du CV A4"] button').nth(n);
    await vers('#msFormat', 330);
    await o.survol(longueur(0), 650); await dormir(1.0);
    await o.cliquer(longueur(1), 700); await dormir(2.0); await voirCV();
    // « Les modèles » devient la liste du CV complet : on l'ouvre (une liste par format, consigne 1029).
    const modeles = p.locator('#msModeles > summary');
    await vers('#msModeles', 180); await o.cliquer(modeles, 700); await dormir(2.0);   // les petites images se dessinent à la demande
    const rangee = await p.locator('#msDefile').boundingBox(); const yr = rangee.y + rangee.height / 2;
    await o.glisser(rangee.x + rangee.width * 0.85, yr, rangee.x + rangee.width * 0.25, yr, 900); await dormir(1.2);
    const choisi = p.locator('#msDefile [data-mep-modele-complet="oblique"]');
    await choisi.scrollIntoViewIfNeeded(); await dormir(0.8);
    await o.cliquer(choisi, 700); await dormir(2.2); await voirCV();
    // L'aperçu à côté des boutons montre la première page : « Voir en grand » montre les suivantes.
    await vers('#msGrand', 140);
    await o.cliquer(p.locator('#msGrand'), 700); await dormir(1.6);
    await p.mouse.move(o.tel ? 195 : 640, 420); o.mx = o.tel ? 195 : 640; o.my = 420;
    for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 140); await dormir(0.12); }
    await dormir(1.6);
    await o.cliquer(p.locator('#mqRetour'), 700); await dormir(1.0);
    await vers('#msModeles', 180); await o.cliquer(modeles, 650); await dormir(0.8);   // la liste se referme, comme avant ce passage
    await vers('#msFormat', 330);
    await o.cliquer(longueur(0), 650); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('s11');
    await o.survol(p.locator('#msOptionsLigne:visible, #msOptions:visible').first(), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('s12');
    await o.survol(p.locator('[data-barre-bas] button.btn-primary, .barre-navigation-fixe button.btn-primary, .barre-navigation-fixe button.btn-success').last(), 700); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
