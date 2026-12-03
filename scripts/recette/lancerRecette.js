/* ============================================================
   scripts/recette/lancerRecette.js : lanceur unique des parcours réels (recette finale, axe 2, consigne 638).
   Rejoue TOUS les parcours du protocole (scripts/parcours/protocole/) avec de vrais clics, aux largeurs et dans les thèmes demandés, avec les contrôles
   automatiques (tiret long, mot « IA », débordement, boutons vides, mesure téléphone, contraste du texte), puis écrit un rapport.
   Aucun serveur ni assistant en ligne : fichiers servis depuis le disque par le navigateur de test, réponses de l'assistant simulées.
   Jamais chargé par l'application. Lancement (depuis la racine du dépôt) :
     node scripts/recette/lancerRecette.js [--rapide] [--parcours a,b] [--largeurs 375,768,1280] [--themes clair,sombre] [--travailleurs 3] [--delai 900] [--refaire] [--dossier nom] [--moteur chromium|firefox|webkit]
   --rapide : largeurs 375 et 1280, thème clair seulement. Par défaut : 375, 768 et 1280, thèmes clair et sombre.
   Reprise : les combinaisons déjà jouées dans le dossier du jour sont sautées (sauf --refaire) ; un plantage ou un dépassement de délai compte « non joué » et se rejoue.
   Sorties brutes : scripts/recette/sorties/<dossier>/ (hors Git). Rapport : docs/RAPPORT_RECETTE_PARCOURS_<date>.md (daté, en français).
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RACINE = path.join(__dirname, '..', '..');
const PROTOCOLE = path.join(RACINE, 'scripts', 'parcours', 'protocole');
// Fichiers du dossier protocole qui ne sont pas des parcours à jouer seuls : outils, aides appelées par d'autres parcours, mise au point.
const AIDES = ['enchainer', 'outils', 'reprise', 'reprendreCv', 'explorer', 'exploreDepot', 'lancer', 'contraste'];

function argument(nom, defaut) { const i = process.argv.indexOf('--' + nom); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : defaut; }
const drapeau = (nom) => process.argv.includes('--' + nom);
const rapide = drapeau('rapide');
const largeurs = argument('largeurs', drapeau('paysage') ? '375' : rapide ? '375,1280' : '375,768,1280').split(',').map(Number).filter(Boolean);
const themes = argument('themes', rapide || drapeau('paysage') ? 'clair' : 'clair,sombre').split(',').filter(Boolean);
const NB = Number(argument('travailleurs', '3'));
const DELAI = Number(argument('delai', '900')) * 1000;
const aujourdhui = new Date().toISOString().slice(0, 10);
const moteur = argument('moteur', 'chromium');   // chromium (Chrome et Edge), firefox, webkit (le moteur de Safari) : voir recette finale, axe 3
const paysage = drapeau('paysage');   // téléphone tourné en paysage (812 x 375) : joue à partir d'un écran de 375 px puis tourne l'écran ; une seule largeur, thème clair
const dossierNom = argument('dossier', aujourdhui + (moteur === 'chromium' ? '' : '_' + moteur) + (paysage ? '_paysage' : ''));
const SORTIE = path.join(__dirname, 'sorties', dossierNom);

// ignorerFiltre : le rapport couvre toujours TOUS les parcours du dossier, même quand on ne rejoue que quelques-uns (--parcours).
function listeParcours(ignorerFiltre) {
  const tous = fs.readdirSync(PROTOCOLE).filter((f) => /\.js$/.test(f)).map((f) => f.replace('.js', '')).filter((n) => AIDES.indexOf(n) === -1);
  const voulus = ignorerFiltre ? [] : argument('parcours', '').split(',').filter(Boolean);
  return voulus.length ? tous.filter((n) => voulus.indexOf(n) !== -1) : tous;
}
const fichierSortie = (nom, l, t) => path.join(SORTIE, nom + '_' + l + (t === 'sombre' ? '_sombre' : '') + '.json');

function jouer(nom, l, t) {
  return new Promise((resolve) => {
    const debut = Date.now();
    const env = Object.assign({}, process.env, { SORTIE_DIR: SORTIE, THEME: t, CONTRASTE: '1', MOTEUR: moteur, PAYSAGE: paysage ? '1' : '' });
    const enfant = spawn(process.execPath, [path.join(PROTOCOLE, 'lancer.js'), nom, String(l)], { env, cwd: RACINE });
    let sortie = '';
    enfant.stdout.on('data', (d) => { sortie += d; });
    enfant.stderr.on('data', (d) => { sortie += d; });
    let delaiDepasse = false;
    const minuteur = setTimeout(() => { delaiDepasse = true; enfant.kill(); }, DELAI);
    enfant.on('close', (code) => { clearTimeout(minuteur); resolve({ code, delaiDepasse, secondes: Math.round((Date.now() - debut) / 1000), sortie: sortie.slice(-600) }); });
  });
}

function lire(nom, l, t) {
  try { return JSON.parse(fs.readFileSync(fichierSortie(nom, l, t), 'utf8')); } catch (e) { return null; }
}

(async () => {
  const parcours = listeParcours();
  const file = [];
  parcours.forEach((n) => largeurs.forEach((l) => themes.forEach((t) => { if (drapeau('refaire') || !lire(n, l, t)) { file.push({ n, l, t }); } })));
  fs.mkdirSync(SORTIE, { recursive: true });
  console.log('Parcours : ' + parcours.length + ' | largeurs ' + largeurs.join(', ') + ' | thèmes ' + themes.join(', ') + ' | combinaisons à jouer : ' + file.length + ' sur ' + parcours.length * largeurs.length * themes.length);
  const meta = {};
  let i = 0, faits = 0;
  async function ouvrier() {
    while (i < file.length) {
      const c = file[i++];
      const r = await jouer(c.n, c.l, c.t);
      meta[c.n + '|' + c.l + '|' + c.t] = r;
      faits++;
      const sortie = lire(c.n, c.l, c.t);
      const nbEcarts = sortie ? sortie.lignes.filter((x) => x.n === 'ECART').length : null;
      console.log((r.delaiDepasse ? 'DELAI ' : !sortie ? 'PLANTAGE ' : nbEcarts ? 'ECARTS(' + nbEcarts + ') ' : 'ok ') + c.n + ' ' + c.l + ' ' + c.t + ' ' + r.secondes + 's (' + faits + '/' + file.length + ')');
    }
  }
  await Promise.all(Array.from({ length: NB }, ouvrier));
  ecrireRapport(listeParcours(true), meta);
})();

function ecrireRapport(parcours, meta) {
  const lignes = [];
  let nonJoues = 0, avecEcarts = 0, ecransTotal = 0, ecartsTotal = 0, jouees = 0;
  const detail = [];
  const regroupes = {};
  parcours.forEach((n) => {
    largeurs.forEach((l) => themes.forEach((t) => {
      const s = lire(n, l, t);
      if (!s) { nonJoues++; detail.push({ n, l, t, etat: 'non joué' }); return; }
      jouees++;
      const ecarts = s.lignes.filter((x) => x.n === 'ECART').map((x) => x.t);
      ecransTotal += s.ecrans.length; ecartsTotal += ecarts.length;
      if (ecarts.length) { avecEcarts++; }
      detail.push({ n, l, t, etat: ecarts.length ? 'écarts' : 'ok', ecrans: s.ecrans.length, ecarts });
      ecarts.forEach((e) => { const cle = e.replace(/\d+/g, '#').slice(0, 140); (regroupes[cle] = regroupes[cle] || { texte: e, nombre: 0, ou: [] }).nombre++; if (regroupes[cle].ou.length < 3) { regroupes[cle].ou.push(n + ' ' + l + ' ' + t); } });
    }));
  });
  const total = parcours.length * largeurs.length * themes.length;
  const passe = nonJoues === 0 && ecartsTotal === 0;
  lignes.push('# Rapport de recette : parcours réels rejoués (' + (moteur === 'chromium' ? 'axe 2' : 'axe 3, moteur ' + moteur) + ', consigne 638), ' + aujourdhui.split('-').reverse().join('/'));
  lignes.push('');
  lignes.push('Lanceur : `node scripts/recette/lancerRecette.js` (voir son en-tête). Sorties brutes : `scripts/recette/sorties/' + dossierNom + '/` (hors Git).');
  lignes.push('');
  lignes.push('## Verdict de l\'' + (moteur === 'chromium' ? 'axe 2' : 'axe 3, moteur ' + moteur) + ' : ' + (passe ? 'PASSE' : 'NE PASSE PAS'));
  lignes.push('');
  lignes.push('- Combinaisons jouées : **' + jouees + ' sur ' + total + '** (' + parcours.length + ' parcours, largeurs ' + largeurs.join(', ') + ', thèmes ' + themes.join(' et ') + ').');
  lignes.push('- Non jouées (plantage ou délai dépassé) : **' + nonJoues + '**.');
  lignes.push('- Écrans contrôlés : ' + ecransTotal + '. Écarts relevés : **' + ecartsTotal + '**, dans ' + avecEcarts + ' combinaison(s).');
  lignes.push('- Seuil : 0 non joué et 0 écart (bouton mort, débordement, impasse, tiret long, mot « IA », contraste faible, mesure téléphone).');
  lignes.push('');
  if (nonJoues) {
    lignes.push('## Non jouées');
    lignes.push('');
    detail.filter((d) => d.etat === 'non joué').forEach((d) => lignes.push('- ' + d.n + ', ' + d.l + ' px, ' + d.t));
    lignes.push('');
  }
  const motifs = Object.values(regroupes).sort((a, b) => b.nombre - a.nombre);
  if (motifs.length) {
    lignes.push('## Écarts, regroupés par motif (le plus fréquent d\'abord)');
    lignes.push('');
    motifs.forEach((m) => lignes.push('- **' + m.nombre + ' fois** : ' + m.texte.replace(/\s+/g, ' ').slice(0, 220) + ' (par exemple : ' + m.ou.join(' ; ') + ')'));
    lignes.push('');
  }
  lignes.push('## Détail par parcours');
  lignes.push('');
  lignes.push('| Parcours | Largeur | Thème | Résultat | Écrans | Écarts |');
  lignes.push('|---|---|---|---|---|---|');
  detail.forEach((d) => lignes.push('| ' + d.n + ' | ' + d.l + ' | ' + d.t + ' | ' + d.etat + ' | ' + (d.ecrans == null ? '' : d.ecrans) + ' | ' + (d.ecarts ? d.ecarts.length : '') + ' |'));
  lignes.push('');
  const chemin = path.join(RACINE, 'docs', 'RAPPORT_RECETTE_PARCOURS_' + (dossierNom.indexOf(aujourdhui) === 0 ? dossierNom : aujourdhui + '_' + dossierNom) + '.md');
  fs.writeFileSync(chemin, lignes.join('\n') + '\n');
  console.log('\nVerdict ' + (moteur === 'chromium' ? 'axe 2' : 'axe 3, moteur ' + moteur) + ' : ' + (passe ? 'PASSE' : 'NE PASSE PAS') + ' | jouées ' + jouees + '/' + total + ' | non jouées ' + nonJoues + ' | écarts ' + ecartsTotal);
  console.log('Rapport : ' + chemin);
}
