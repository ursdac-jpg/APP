/* Film « Voir les réglages du CV » (clé de geste : reglages-cv), en haut du panneau de création du CV (consignes 708, 709 et suites ; liste des passages : docs/CHANTIER_FILMS_REGLAGES_CV_LETTRE_2026-12-04.md).
   Quatorze passages, dans l'ORDRE DE L'ÉCRAN, de haut en bas : Au hasard, Mise en page, ambiance, allure, modèles, puis les cartes (Organisation, En-tête, Compétences, Expériences, Formations, Autres rubriques, Mise en page et texte, Format, Réglages avancés).
   Remplace l'ancien film « Voir comment régler la mise en page » (clé mise-en-page) en tête du panneau.
   Règles de voix : aucun chiffre sur le nombre de modèles (il change), jamais le mot « IA », « votre texte ne change jamais » dit une seule fois, mots simples.
   Hasard : la graine est fixée DANS LE NAVIGATEUR DE TOURNAGE seulement (comme richesse-modeles), pour que « Au hasard » donne de beaux résultats. Ne rien cliquer d'autre avant le premier « Au hasard ». */
const { dormir } = require('../lib');
const URL = 'http://localhost:8123/index.html';
const GRAINE = 15;
module.exports = {
  cleApp: 'reglages-cv',
  essentiel: 'Tous les réglages du CV, du plus rapide au plus précis : vous les parcourez dans l’ordre de l’écran, et votre texte ne change jamais, seule la présentation.',
  blocs: [
    { id: 'g1', cle: 'Au hasard', voix: 'Ces réglages changent la présentation de votre CV, jamais votre texte. Pour aller vite, le bouton « Au hasard » compose un CV complet en un clic. Un autre clic, un autre résultat, et les flèches permettent de revenir en arrière.', sous_titre: 'Au hasard : un clic, un CV complet. Les flèches reviennent en arrière.' },
    { id: 'g2', cle: 'Mise en page', voix: 'Le bouton mise en page fait tenir le CV sur une page, ou remplit l’espace libre. En dessous, des suggestions disent ce qui peut encore être gagné.', sous_titre: 'Mise en page : le CV tient sur une page. Des suggestions en plus.' },
    { id: 'g3', cle: 'Choisir une ambiance', voix: 'Une ambiance règle d’un coup la couleur, les titres, les coins et les icônes : sérieux, chaleureux, moderne, et d’autres. Un clic pour l’annuler.', sous_titre: 'Une ambiance règle couleur, titres et icônes. Un clic pour l’annuler.' },
    { id: 'g4', cle: 'Allure générale', voix: 'L’allure générale : sobre, standard ou créatif. Le standard est une base libre : c’est lui qui ouvre tous les réglages détaillés, plus bas.', sous_titre: 'Allure : sobre, standard ou créatif. Le standard ouvre les réglages détaillés.' },
    { id: 'g5', cle: 'Les modèles', voix: 'Les modèles créatifs sont rangés en familles : colonnes, bandeaux, cadres et formes. Les formes décoratives se posent en transparence, même derrière le texte.', sous_titre: 'Les modèles créatifs, en familles. Des formes décoratives en transparence.' },
    { id: 'g6', cle: 'Organisation du CV', voix: 'Organisation du CV : standard, ou personnalisée. Les petits blocs se placent côte à côte ou l’un sous l’autre. Puis des options rapides : dates alignées, mois affichés, compétences en haut ou en pastilles, une ou deux colonnes, icônes. Et partout, les points d’interrogation sont des infobulles : passez dessus, ou touchez-les, pour lire un complément d’information.', sous_titre: 'Organisation : blocs, options rapides. Le « ? » donne un complément d’information.' },
    { id: 'g7', cle: 'En-tête de CV', voix: 'L’en-tête : le titre sous votre nom, que vous choisissez ou modifiez ; la phrase d’accroche, ou pas d’accroche ; les coordonnées, en ligne ou en colonne ; la photo, à ajouter, changer ou retirer. Le bouton « Régler l’en-tête » ouvre le détail dans le grand aperçu.', sous_titre: 'En-tête : titre, accroche, coordonnées, photo. Le détail dans le grand aperçu.' },
    { id: 'g8', cle: 'Compétences', voix: 'Les compétences, professionnelles et comportementales : vous choisissez lesquelles montrer, leur disposition, à la suite ou sur une ou deux colonnes, et leur style, pastilles, rectangles ou texte. Vous pouvez aussi changer le nom de la rubrique : compétences clés, savoir-faire. C’est vrai pour toutes les rubriques du CV.', sous_titre: 'Compétences : lesquelles, disposition, style. Le nom de chaque rubrique se change.' },
    { id: 'g9', cle: 'Expériences', voix: 'Les expériences : dans l’ordre du temps, par compétences, ou un mélange des deux ; toutes, ou seulement les plus utiles ; un niveau de détail automatique, complet ou résumé ; et la place des dates, à droite, sous, avant ou juste après le poste.', sous_titre: 'Expériences : ordre, lesquelles, niveau de détail, place des dates.' },
    { id: 'g10', cle: 'Formations', voix: 'Les formations : toutes, ou seulement les plus utiles ; en version complète, ou optimisée pour tenir sur la page. Là aussi, vous pouvez changer le nom de la rubrique.', sous_titre: 'Formations : lesquelles, version complète ou optimisée.' },
    { id: 'g11', cle: 'Autres rubriques', voix: 'Les autres rubriques : logiciels et outils, centres d’intérêt, langues, certifications, informations complémentaires. Vous affichez ce qui vous sert, et vous pouvez ranger les listes courtes sur deux colonnes.', sous_titre: 'Autres rubriques : vous affichez ce qui vous sert.' },
    { id: 'g12', cle: 'Mise en page et texte', voix: 'Mise en page et texte : la police et sa taille, pour le texte ou pour les titres, l’espace entre les lignes, les marges de la page, la forme des compétences et des puces, la casse des titres, le trait entre les expériences.', sous_titre: 'Police, taille, interligne, marges, forme des puces, casse des titres.' },
    { id: 'g13', cle: 'Format', voix: 'Le format : l’A4 sur une page, l’A4 complet, l’A4 essentiel, ou un mini CV en A5, à la verticale ou à l’horizontale.', sous_titre: 'Format : A4 sur une page, complet, essentiel, ou mini CV A5.' },
    { id: 'g14', cle: 'Réglages avancés', voix: 'Et les réglages avancés, pour aller plus loin : texte justifié, trait entre les deux colonnes, coin coloré en haut à gauche, petits carrés devant les coordonnées. Le bouton « Revenir au modèle de départ » annule vos réglages, et « Revenir au choix simple » ramène aux réglages simples. Et pour retoucher directement sur le CV en grand, le grand aperçu a son propre film.', sous_titre: 'Réglages avancés. « Revenir au modèle de départ » annule vos réglages.' }
  ],
  async jouer(o) {
    const p = o.p;
    // Hasard reproductible, dans ce navigateur de tournage seulement (suite pseudo-aléatoire de graine fixe).
    await p.addInitScript((g) => { let a = g >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, GRAINE);
    await p.goto(URL); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload(); await p.waitForFunction(() => typeof naviguerVers !== 'undefined'); await dormir(1.2);
    // Un dossier d'exemple rempli (Camille Martin), comme pour le film « enregistrer en PDF » : toutes les cartes du panneau sont alors présentes.
    await p.evaluate(() => {
      mgRemplirDossierExemple(window.dossier); window.dossier.photo = { url: '', inclure: false, souhaitee: 'non' };
      etatApercuInline.cv.sansAccroche = false; _assurerReglagesMiseEnPageCV();
      _rectDocOuvert = 'mise-en-page'; _rectDocOuvertPourType = 'cv'; naviguerVers('resultats');
    });
    await dormir(3);
    // Le film montre le panneau COMPLET : on y entre par « Plus d'options » (le CV s'ouvre sur le choix simple depuis le 10/12/2026).
    await p.locator('#msOptions:visible, #msOptionsLigne:visible').first().click(); await dormir(2.5);
    await p.locator('[data-mep-allure="defaut"]').first().click(); await dormir(0.8);
    // Sur téléphone (version « -tel »), les boutons fixes du haut prennent plus de place : on laisse donc plus de marge au-dessus de la carte.
    const marge = o.tel ? 45 : 0;
    const vers = async (selecteur, haut) => { await p.evaluate(([s, h]) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -h); }, [selecteur, haut + marge]); await dormir(0.6); };
    // Une carte : on la remonte en haut de l'écran, on l'ouvre si elle est fermée.
    const carte = async (id) => {
      await vers('#' + id, 90);
      const ouverte = await p.evaluate((i) => document.getElementById(i).open, id);
      if (!ouverte) { await o.cliquer(p.locator('#' + id + ' > summary'), 650); await dormir(0.6); }
      await vers('#' + id, 90);
    };
    await vers('#btnMepDe', 110);
    const mx0 = o.tel ? 195 : 640; await p.mouse.move(mx0, 300); o.mx = mx0; o.my = 300; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('g1');
    for (let i = 0; i < 2; i++) { await o.cliquer(p.locator('#btnMepDe'), i ? 600 : 750); await dormir(1.3); }
    await o.survol(p.locator('#btnMepAnnulerDe'), 600); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('g2');
    await vers('#btnMepMiseEnPage', 110);
    await o.cliquer(p.locator('#btnMepMiseEnPage'), 700); await dormir(1.2);
    await o.cliquer(p.locator('[data-mep-sugg-ouvrir]'), 700); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('g3');
    await vers('#zoneAmbiances', 110);
    await o.cliquer(p.locator('#zoneAmbiances'), 700); await dormir(0.8);
    await o.cliquer(p.locator('[data-mep-look="chaleureux"]'), 650); await dormir(1.0);
    await o.cliquer(p.locator('[data-mep-look="moderne"]'), 650); await dormir(1.0);
    await o.cliquer(p.locator('[data-mep-look-annuler]'), 650); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('g4');
    await vers('[data-mep-allure]', 150);
    await o.survol(p.locator('[data-mep-allure="sobre"]').first(), 650); await dormir(0.3);
    await o.survol(p.locator('[data-mep-allure="defaut"]').first(), 600); await dormir(0.3);
    await o.cliquer(p.locator('[data-mep-allure="creatif"]').first(), 650); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('g5');
    await o.cliquer(p.locator('[data-mep-galerie-fam="colonnes"]'), 550); await dormir(0.4);
    await o.cliquer(p.locator('[data-mep-galerie-creatif="colonneFoncee"]'), 650); await dormir(0.9);
    await o.cliquer(p.locator('[data-mep-galerie-fam="bandeaux"]'), 550); await dormir(0.4);
    await o.cliquer(p.locator('[data-mep-galerie-creatif]').nth(2), 650); await dormir(0.9);
    await o.cliquer(p.locator('[data-mep-onglet="formes"]').first(), 700); await dormir(0.6);
    await o.cliquer(p.locator('[data-mep-proposition="rond"]'), 600); await dormir(0.8);
    const fermer = p.locator('.gab-tiroir-fermer').first();
    await o.cliquer(fermer, 500).catch(() => {}); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('g6');
    await vers('[data-mep-allure]', 150);
    await o.cliquer(p.locator('[data-mep-allure="defaut"]').first(), 700); await dormir(1.0);
    await carte('cOrg');
    await o.cliquer(p.locator('[data-mep-cote="dessous"]'), 650); await dormir(0.8);
    await o.cliquer(p.locator('[data-mep-cote="cote"]'), 650); await dormir(0.8);
    await o.survol(p.locator('#cOrg .carte-corps label').first(), 700); await dormir(0.4);
    // Les points d'interrogation (infobulles) : on en ouvre un pour montrer le complément d'information.
    await o.cliquer(p.locator('#cOrg .carte-corps [data-mep-aide-option]').nth(1), 700); await dormir(2.4);
    await o.finDeVoix(0.3);
    await o.bloc('g7');
    await carte('cEntete');
    await o.survol(p.locator('#mepSelMetier'), 700); await dormir(0.4);
    await o.survol(p.locator('[data-mep-accroche-modifier]'), 700); await dormir(0.4);
    await o.survol(p.locator('#mepPhotoChanger'), 700); await dormir(0.4);
    await o.survol(p.locator('[data-mep-versgrand]'), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('g8');
    await carte('cComp');
    await o.survol(p.locator('#cComp .carte-corps label').first(), 700); await dormir(0.5);
    await o.cliquer(p.locator('#cComp button:visible', { hasText: 'Changer l’intitulé' }).first(), 700); await dormir(1.0);
    await o.cliquer(p.locator('#cComp [data-mep-intitule-choisir]:visible', { hasText: 'Savoir-faire' }).first(), 700); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('g9');
    await carte('cExp');
    await o.survol(p.locator('#cExp .carte-corps label').first(), 700); await dormir(0.5);
    await o.survol(p.locator('#cExp .carte-corps label', { hasText: 'Les plus utiles' }).first(), 700); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('g10');
    await carte('cForm');
    await o.survol(p.locator('#cForm .carte-corps label').first(), 700); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('g11');
    await carte('cSupp');
    await o.survol(p.locator('#cSupp .carte-corps label', { hasText: 'Centres d’intérêt' }).first(), 700); await dormir(0.5);
    await o.finDeVoix(0.3);
    await o.bloc('g12');
    await carte('cTexte');
    await o.cliquer(p.locator('[data-mep-interligne="aere"]'), 650); await dormir(0.7);
    await o.cliquer(p.locator('[data-mep-stylecomp="rectangle"]'), 650); await dormir(0.7);
    await o.cliquer(p.locator('[data-mep-titrescasse="maj"]'), 650); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('g13');
    await carte('cFormat');
    await o.survol(p.locator('[data-mep-format-simple="a4-essentiel"]'), 700); await dormir(0.4);
    await o.survol(p.locator('[data-mep-format-simple="a5-portrait"]'), 700); await dormir(0.4);
    await o.finDeVoix(0.3);
    await o.bloc('g14');
    await carte('cAvance');
    await o.survol(p.locator('#cAvance .carte-corps label').first(), 700); await dormir(0.5);
    await vers('#btnMepDepart', 150);
    await o.survol(p.locator('#btnMepDepart'), 700); await dormir(0.6);
    await vers('#msSimple', 150);
    await o.survol(p.locator('#msSimple'), 700); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
