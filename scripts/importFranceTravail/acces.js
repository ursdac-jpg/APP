/* La connexion à France Travail (francetravail.io), commune aux programmes de ce dossier. C'est DENIS qui les lance : l'identifiant et la clé sont lus dans
   un fichier rangé HORS du dépôt, jamais écrits ailleurs, et envoyés au seul service de connexion de France Travail. */
const fs = require('fs');
const path = require('path');
const os = require('os');

const FICHIER_CLE = path.join(os.homedir(), 'Documents', 'francetravail_cle.txt');
const DOSSIER = path.join(os.homedir(), 'Documents', 'FRANCETRAVAIL_donnees');
const CONNEXION = 'https://authentification-partenaire.francetravail.io/connexion/oauth2/access_token?realm=%2Fpartenaire';

function lireCle(fichier) {
  if (!fs.existsSync(fichier)) { return null; }
  const valeurs = {};
  fs.readFileSync(fichier, 'utf8').split(/\r?\n/).forEach((l) => {
    const i = l.indexOf('=');
    // Guillemets et espaces pris par mégarde en copiant : retirés.
    if (i > 0) { valeurs[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).replace(/["'«»\s\u200b]/g, ''); }
  });
  return valeurs.identifiant && valeurs.cle ? valeurs : null;
}
// En cas de refus : ce que la FORME des deux lignes laisse voir. Jamais les valeurs elles-mêmes, seulement leur longueur.
function diagnostic(cle) {
  const lignes = ['Votre fichier, sans montrer vos codes : identifiant de ' + cle.identifiant.length + ' caractères, clé de ' + cle.cle.length + ' caractères.'];
  if (cle.cle.startsWith('PAR_') && !cle.identifiant.startsWith('PAR_')) { lignes.push('Les deux lignes semblent inversées : l’identifiant est celui qui commence par « PAR_ ».'); }
  else if (!cle.identifiant.startsWith('PAR_')) { lignes.push('La ligne « identifiant » ne commence pas par « PAR_ » : ce n’est sans doute pas l’identifiant client (le nom de l’application, peut-être ?).'); }
  else if (cle.identifiant === cle.cle) { lignes.push('Les deux lignes contiennent la même chose : la clé secrète est un autre code, plus bas sur la page de votre application.'); }
  else { lignes.push('La forme paraît correcte. Recopiez les deux codes avec le bouton de copie de la page, en entier.'); }
  return lignes;
}
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/* Se connecte, puis renvoie la fonction « demander » (ou null si la connexion est impossible, après avoir dit pourquoi).
   demander(chemin, corps) renvoie { status, rep, texte } (rep vaut null quand France Travail n'a rien), ou null après plusieurs échecs passagers. */
async function ouvrirAcces(options) {
  const { fichierCle = FICHIER_CLE, base, droits, api, appel = fetch, ecrire = console.log, pause = 120, patience = 1 } = options;
  const cle = lireCle(fichierCle);
  if (!cle) { ecrire('Il manque l’identifiant ou la clé. Ouvrez le fichier ' + fichierCle + ', complétez les deux lignes, enregistrez, puis relancez.'); return null; }

  let jeton = null, depuis = 0;
  async function connecter() {
    const r = await appel(CONNEXION, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: cle.identifiant, client_secret: cle.cle, scope: droits }).toString()
    });
    const texte = await r.text();
    try { jeton = JSON.parse(texte).access_token; } catch (e) { jeton = null; }
    depuis = Date.now();
    if (!jeton) {
      ecrire('France Travail a refusé la connexion (réponse ' + r.status + ').');
      ecrire('Vérifiez que l’API « ' + api + ' » est bien ajoutée à votre application sur francetravail.io.');
      ecrire('Détail donné par France Travail : ' + texte.slice(0, 300));
      if (/invalid_client/.test(texte)) { diagnostic(cle).forEach((l) => ecrire(l)); }
    }
    return !!jeton;
  }
  if (!(await connecter())) { return null; }

  return async function demander(chemin, corps) {
    for (let essai = 1; essai <= 6; essai++) {
      await attendre(pause);
      if (Date.now() - depuis > 20 * 60 * 1000) { await connecter(); }   // le laissez-passer ne dure qu'environ 25 minutes
      let r, texte;
      try {
        const entetes = { Authorization: 'Bearer ' + jeton, Accept: 'application/json' };
        if (corps) { entetes['Content-Type'] = 'application/json'; }
        r = await appel(base + chemin, { method: corps ? 'POST' : 'GET', headers: entetes, body: corps ? JSON.stringify(corps) : undefined });
        texte = await r.text();
      } catch (e) { await attendre(3000 * patience); continue; }
      if (r.status === 401) { await connecter(); continue; }
      if (r.status === 429) { await attendre((Number(r.headers && r.headers.get && r.headers.get('retry-after')) || 2) * 1000 * patience); continue; }
      if (r.status >= 500) { await attendre(3000 * patience); continue; }
      let rep = null;
      if (r.status !== 204 && r.status < 400) { try { rep = JSON.parse(texte); } catch (e) { rep = null; } }
      return { status: r.status, rep, texte };
    }
    return null;
  };
}

module.exports = { ouvrirAcces, lireCle, DOSSIER };
