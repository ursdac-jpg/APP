/* Geste « demander des propositions de rédaction au Bilan » (05/12/2026, demande de Denis, consigne 715 b). 30 s au plus.
   Départ (hors film) : parcours réel de « Analyser ma candidature » jusqu'au rapport (réponse fictive collée, « Continuer »), « Recommandations » ouvert et page placée sur le choix.
   Le film montre les écrans réels : « Comment souhaitez-vous avancer sur votre CV ? » (carte « Aidez-moi à trouver les bons mots »), la liste à cocher des recommandations,
   puis les propositions avec « Copier le texte ». Le site de l'assistant n'est jamais filmé (leçon 9.129) : les propositions fictives sont posées dans l'état de l'application entre les deux derniers écrans.
   Texte de voix validé par Denis le 05/12/2026. */
const fs = require('fs');
const { dormir, R, arriverSurCollage } = require('./boite-commun');
module.exports = {
  contexte: { permissions: ['clipboard-read', 'clipboard-write'] },
  blocs: [
    { id: 'p1', voix: 'Après le rapport, vous pouvez demander à l’assistant de proposer de meilleures formulations. Choisissez : « Aidez-moi à trouver les bons mots ».', sous_titre: 'Après le rapport, des formulations proposées : « Aidez-moi à trouver les bons mots ».' },
    { id: 'p2', voix: 'Cochez les recommandations qui vous intéressent. Vous pouvez en modifier le texte avant l’envoi : une seule demande suffit pour toutes.', sous_titre: 'Cochez les recommandations, modifiez le texte si vous voulez : une seule demande.' },
    { id: 'p3', voix: 'L’assistant répond avec une proposition pour chacune. Relisez-les : elles doivent rester fidèles à ce que vous avez vécu.', sous_titre: 'Une proposition pour chacune. Relisez-les : elles doivent rester fidèles à votre vécu.' },
    { id: 'p4', voix: 'Cliquez sur « Copier le texte », puis collez-le dans votre CV. Vous le reprenez tel quel, ou vous l’adaptez.', sous_titre: 'Cliquez sur « Copier le texte », puis collez-le dans votre CV. Tel quel, ou adapté.' }
  ],
  async jouer(o) {
    const p = o.p;
    const REPONSE = fs.readFileSync(R + 'reponse_fictive_bilan.txt', 'utf8');
    await arriverSurCollage(o);
    await p.click('[data-fc="retour"]'); await dormir(0.8);
    await p.click('[data-fc="coller"]'); await dormir(2.5);
    await p.click('#btnContinuerCollage'); await dormir(3.0);
    // Hors film : la page du rapport est lue jusqu'à « Comment souhaitez-vous avancer sur votre CV ? » ; le film commence sur ce choix.
    // Hors film : le CV est déjà rangé en rubriques (étape « Organiser mon CV » faite avant), sinon les trois cartes de choix ne s'affichent pas.
    await p.evaluate(() => { mgRemplirDossierExemple(window.dossier); pageBilanCandidature(); }); await dormir(1.5);
    await p.locator('summary', { hasText: 'Recommandations' }).first().click(); await dormir(1.0);
    await p.evaluate(() => { const t = document.querySelector('.carte-choix'); if (t) { t.scrollIntoView({ block: 'center' }); } }); await dormir(0.8);
    await p.mouse.move(640, 120); o.mx = 640; o.my = 120; await dormir(0.4);
    // ---- début du film
    o.commencer();
    await o.bloc('p1');
    await dormir(0.8);
    await o.survol(p.locator('[data-agir-carte="propositions"]'), 800);
    await o.cliquer(p.locator('[data-agir-carte="propositions"]'), 700); await dormir(1.6);
    await o.finDeVoix(0.3);
    await o.bloc('p2');
    await o.cliquer(p.locator('#btnCorrectionCopierGenererLot'), 800); await dormir(1.6);
    await o.survol(p.locator('.bilan-lot-textarea').first(), 900); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('p3');
    // Entre l'envoi et la réponse (hors image de l'assistant) : deux propositions fictives posées dans l'état de l'application, puis l'écran réel les affiche.
    await p.evaluate(() => {
      const textes = [
        'Agent d’entretien de bureaux : nettoyage des sols, sanitaires et surfaces, vidage des corbeilles, selon un planning fixé, avec les produits et le matériel de l’entreprise.',
        'Matériel et produits maîtrisés : autolaveuse, monobrosse, chariot de ménage, produits désinfectants, avec respect des consignes de sécurité.'
      ];
      const recos = bilanRecommandationsTriees(bilanObtenirDiagnostic().resultat);
      recos.slice(0, 2).forEach((r, i) => { _bilanPropositionsParRecommandation[r.id] = { id: 'pf' + i, demandeAmeliorationId: 'df' + i, recommandationId: r.id, proposition: textes[i], justification: 'Proposition fictive du film.', actionsConcretes: [] }; });
      _etatBilan.correction.lot = null;
      pageBilanCandidature();
      window.scrollTo(0, 0);
    });
    await dormir(1.4);
    await o.defiler(250, 1200); await dormir(0.6);
    await o.finDeVoix(0.3);
    await o.bloc('p4');
    await o.survol(p.locator('[data-copier-formulation]').first(), 900); await dormir(0.5);
    await o.cliquer(p.locator('[data-copier-formulation]').first(), 900); await dormir(1.6);
    await o.finDeVoix(1.0);
  }
};
