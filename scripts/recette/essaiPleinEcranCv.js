/* ============================================================
   scripts/recette/essaiPleinEcranCv.js : EMPREINTE de l'écran « La mise en page » du CV en plein écran, pour prouver ZÉRO RÉGRESSION (consigne 648, 01/12/2026).
   Ce que l'essai fait : il ouvre le CV en plein écran, passe par chacun des sept modes (déplacer, retirer, retirer une rubrique, modifier le texte, en-tête, couleurs, rubriques),
   rejoue des réglages réels (agrandir l'en-tête, retirer une compétence, annuler) et note, à chaque étape, une empreinte : contenu de la page du CV, nombre de poignées et de croix,
   texte d'aide, hauteur du cadre, un seul cadre à l'écran une fois l'échange terminé, aucune erreur de page.
   Utilisation (depuis la racine du dépôt) :
     node scripts/recette/essaiPleinEcranCv.js ecrire    : enregistre la référence (à faire AVANT une modification) dans scripts/recette/references/pleinEcranCv_<moteur>.json
     node scripts/recette/essaiPleinEcranCv.js           : compare à la référence, verdict PASSE ou NE PASSE PAS
   Variable MOTEUR=firefox ou webkit pour un autre moteur. Jamais chargé par l'application.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const playwright = require('playwright');
const { ouvrir } = require('../parcours/lancerEssais.js');

const moteur = process.env.MOTEUR || 'chromium';
const dossierSortie = path.join(__dirname, 'references');
const fichierRef = path.join(dossierSortie, 'pleinEcranCv_' + moteur + '.json');
const ecrire = process.argv.includes('ecrire');

(async () => {
  const b = await playwright[moteur].launch();
  const p = await ouvrir(b, 1400);
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push('PAGE ' + e.message.slice(0, 200)));
  await p.goto('http://app.local/index.html');
  await p.waitForTimeout(3500);
  await p.mouse.click(3, 600);
  await p.evaluate(async () => {
    const attente = (ms) => new Promise((r) => setTimeout(r, ms));
    dossier.identite = { civilite: 'Madame', nom: 'Martin', prenom: 'Camille', ville: 'Limoges' };
    dossier.titreCV = 'Agent de sécurité';
    dossier.experiences = [{ poste: 'Agent', entreprise: 'Sécuritas', lieu: 'Limoges', dateDebut: '2022-01', dateFin: '2024-06', missions: 'Surveiller les accès\nContrôler les badges' }, { poste: 'Vendeur', entreprise: 'Boutique', lieu: 'Limoges', dateDebut: '2020-01', dateFin: '2021-12', missions: 'Accueillir les clients\nTenir la caisse' }];
    dossier.formations = [{ niveau: 'CAP', intitule: 'Agent de prévention', etablissement: 'AFPA', annee: '2021', missions: 'Secourisme' }];
    dossier.competencesCV = ['Rigueur', 'Ponctualité', 'Sens du contact', 'Gestion du stress', 'Travail en équipe', 'Sécurité', 'Fiabilité', 'Responsabilité'];
    dossier.langues = [{ langue: 'Anglais', niveau: 'B1' }]; dossier.loisirs = ['Cuisine'];
    dossier.formatCV = 'pdf'; dossier.dernierDocumentPrepare = 'cv'; dossier.modeCreation = 'nouveau'; dossier.pdfReglages = null; dossier.reglagesMiseEnPageCV = null;
    naviguerVers('resultats'); await attente(4500);
    ouvrirPleinEcranMaquette(); await attente(3500);
  });

  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return h; };
  const empreinte = (nom) => p.evaluate(({ nom }) => {
    const f = document.getElementById('mqFrame'), d = f.contentDocument, corps = d.body;
    const compte = (s) => d.querySelectorAll(s).length;
    let h = 5381; const t = corps.innerHTML; for (let i = 0; i < t.length; i++) { h = ((h << 5) + h + t.charCodeAt(i)) | 0; }
    return {
      etape: nom, classes: corps.className.trim(), hashCorps: h, longueurCorps: t.length,
      poignees: compte('.mq-poi'), croix: compte('.mq-x'), poigneesRub: compte('.mq-poignee, .mq-poignee-esp'), blocs: compte('[data-bl]'), pastilles: compte('.pill'),
      aide: (document.getElementById('mqHint') || {}).textContent, page: (document.getElementById('mqPage') || {}).textContent,
      hauteurCadre: f.style.height, echelle: f.style.transform, largeurEch: document.getElementById('mqEchelle').style.width, hauteurEch: document.getElementById('mqEchelle').style.height,
      nbCadres: document.querySelectorAll('#mqEchelle iframe').length, nbId: document.querySelectorAll('#mqFrame').length, nbAncien: document.querySelectorAll('#mqFrameAncien').length,
      feuille: !!d.querySelector('.page-a4'), texteCv: d.body.innerText.replace(/\s+/g, ' ').slice(0, 400)
    };
  }, { nom });

  const etapes = [];
  // Attend la fin de l'échange des cadres (l'ancien cadre retiré, 3 s au plus) : un cadre ancien qui resterait au-delà prouverait un défaut, noté par l'écart sur nbAncien.
  const noter = async (nom, attente) => { await p.waitForTimeout(attente || 1200); await p.waitForFunction(() => !document.getElementById('mqFrameAncien'), null, { timeout: 3000 }).catch(() => {}); etapes.push(await empreinte(nom)); };
  await noter('ouverture', 1500);
  for (const [bouton, nom] of [['mqTDeplacer', 'deplacer'], ['mqTRetirer', 'retirer'], ['mqTRetirerRubrique', 'retirerRubrique'], ['mqTTexte', 'texte'], ['mqTEntete', 'entete'], ['mqTCouleurs', 'couleurs'], ['mqTRubriques', 'rubriques']]) {
    await p.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); e.click(); }, bouton);
    await noter('mode ' + nom, 1500);
    // un nouveau rendu complet dans ce mode (ce que fait chaque réglage)
    await p.evaluate(() => { _mqRendu(); });
    await noter('mode ' + nom + ' : nouveau rendu', 1200);
    await p.evaluate((id) => { document.getElementById(id).click(); }, bouton);   // referme le mode
    await noter('fin ' + nom, 800);
  }
  // Réglage réel : agrandir l'en-tête (état libre), puis revenir en arrière
  await p.evaluate(() => { document.getElementById('mqTEntete').click(); });
  await noter('en-tête ouvert', 1500);
  await p.evaluate(() => { const e = _mqEnteteEtat(); e.libre = true; e.modif = true; e.haut = (e.haut || 160) + 40; _mqEnteteDefinir(e); });
  await noter('en-tête agrandi', 1500);
  await p.evaluate(() => { const e = _mqEnteteEtat(); e.haut = Math.max(100, (e.haut || 200) - 40); _mqEnteteDefinir(e); });
  await noter('en-tête réduit', 1500);
  await p.evaluate(() => { document.getElementById('mqTEntete').click(); });
  await noter('en-tête refermé', 800);
  // Retirer une compétence puis l'annuler
  await p.evaluate(() => { document.getElementById('mqTRetirer').click(); });
  await noter('retirer : ouvert', 1200);
  const retire = await p.evaluate(() => { const d = document.getElementById('mqFrame').contentDocument; const x = d.querySelector('.pill .x, li .x'); if (!x) { return false; } x.click(); return true; });
  await noter('retirer : une compétence retirée (' + retire + ')', 1500);
  await p.evaluate(() => { const b = document.getElementById('mqAnnulerRetrait'); if (b) { b.click(); } });
  await noter('retirer : annulé', 1500);
  // Plusieurs rendus à la suite, très rapprochés (un geste rapide) : un seul cadre doit rester
  await p.evaluate(() => { _mqRendu(); _mqRendu(); _mqRendu(); });
  await noter('trois rendus rapprochés', 1500);
  // Pendant l'échange : aucun identifiant en double
  const doublon = await p.evaluate(async () => { _mqRendu(); const n = document.querySelectorAll('#mqFrame').length; await new Promise((r) => setTimeout(r, 1000)); return { nbMqFrame: n, cadresApres: document.querySelectorAll('#mqEchelle iframe').length }; });
  etapes.push({ etape: 'pendant l’échange', ...doublon });
  const resultat = { moteur, etapes, erreurs };
  if (ecrire) {
    fs.mkdirSync(dossierSortie, { recursive: true }); fs.writeFileSync(fichierRef, JSON.stringify(resultat, null, 1));
    console.log('Référence écrite : ' + fichierRef + ' (' + etapes.length + ' étapes, ' + erreurs.length + ' erreur(s) de page)');
  } else {
    const ref = JSON.parse(fs.readFileSync(fichierRef, 'utf8'));
    let ecarts = 0;
    const cles = (o) => Object.keys(o).filter((k) => ['hashCorps', 'longueurCorps'].indexOf(k) === -1 || true);
    etapes.forEach((e, i) => {
      const r = ref.etapes[i];
      if (!r) { console.log('ECART étape en trop : ' + e.etape); ecarts++; return; }
      cles(e).forEach((k) => { if (JSON.stringify(e[k]) !== JSON.stringify(r[k])) { console.log('ECART « ' + e.etape + ' » champ ' + k + ' : avant ' + JSON.stringify(r[k]) + ' / après ' + JSON.stringify(e[k])); ecarts++; } });
    });
    if (etapes.length !== ref.etapes.length) { console.log('ECART nombre d’étapes : ' + ref.etapes.length + ' avant, ' + etapes.length + ' après'); ecarts++; }
    if (erreurs.length) { console.log('ECART erreurs de page : ' + erreurs.join(' | ')); ecarts++; }
    console.log('\nVerdict empreinte du plein écran (' + moteur + ') : ' + (ecarts ? 'NE PASSE PAS (' + ecarts + ' écart(s))' : 'PASSE (' + etapes.length + ' étapes identiques à la référence)'));
    process.exitCode = ecarts ? 1 : 0;
  }
  await b.close();
})();
