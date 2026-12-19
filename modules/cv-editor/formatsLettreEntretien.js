// ============================================================
// formatsLettreEntretien.js
// ------------------------------------------------------------
// TACHE (couleurs + 3 formats pour la lettre et l'entretien, comme pour
// le CV) : reutilise les 6 memes couleurs (PALETTES_COULEURS_CV, deja
// definies dans coloriationDocxNatifCV.js, charge avant ce fichier) et
// les memes principes que formatA5CV.js -- un seul modele existant pour
// chacun ("sobre"/"clair"), mais deja pret pour couleur + format.
//
// Contrairement au CV, il n'existe pas de moteur de decision IA pour
// choisir QUOI garder (la lettre/l'entretien sont deja des textes
// entierement rediges par l'IA, pas des listes d'elements a trier) --
// "Essentiel"/"Mini" tronquent donc le texte/les listes deja fournies,
// sans logique de pertinence supplementaire. Troncature "propre" (coupe
// au dernier espace), voir _dnTronquerTexte() (formatA5CV.js, deja charge).
// ============================================================

var MODELES_AVEC_COULEURS_LETTRE = ['sobre'];
var MODELES_AVEC_COULEURS_ENTRETIEN = ['clair'];

function modeleLettreSupporteCouleurs(modeleId) { return MODELES_AVEC_COULEURS_LETTRE.indexOf(modeleId) !== -1; }
function modeleEntretienSupporteCouleurs(modeleId) { return MODELES_AVEC_COULEURS_ENTRETIEN.indexOf(modeleId) !== -1; }

// ============================================================
// LETTRE
// ============================================================
var LONGUEURS_TEXTE_LETTRE = {
  'A4-essentiel': 900,
  'A5': 350
};

// « Message par mail » quand l'assistant n'a pas rédigé de version courte (lettre écrite avec l'assistant) : des paragraphes entiers, jamais une phrase coupée
// (constat du 16/12/2026). Formule d'appel, premier paragraphe, dernier paragraphe (et la formule de politesse si elle est à part).
function messageCourtDepuisLettre(texte) {
  var blocs = String(texte || '').split(/\n+/).map(function (b) { return b.trim(); }).filter(Boolean);
  var appel = (blocs.length > 1 && blocs[0].length <= 40) ? blocs.shift() : '';
  if (blocs.length > 2) {
    var fin = blocs.slice(-1);
    // Formule de politesse ou signature seule : le paragraphe d'avant, qui propose la rencontre, vient avec.
    if (fin[0].length < 60 || /^(Je vous prie|Veuillez|Recevez|Cordialement|Bien cordialement|Sincères salutations)/.test(fin[0])) { fin = blocs.slice(-2); }
    blocs = [blocs[0]].concat(fin);
  }
  return (appel ? [appel] : []).concat(blocs).join('\n\n');
}
// Le message part dans un courriel : le nom de la personne le signe, s'il n'y est pas déjà.
function signerMessageMail(texte, identite) {
  var i = identite || {};
  var nom = [i.prenom, i.nom].filter(Boolean).join(' ');
  if (!texte || !nom || (i.nom && texte.toLowerCase().indexOf(String(i.nom).toLowerCase()) !== -1)) { return texte; }
  return texte + '\n\n' + nom;
}

function construireObjetLettrePourExportFormat(formatPage) {
  var objetLettre = normaliserDonneesLettre(dossier);
  var limite = LONGUEURS_TEXTE_LETTRE[formatPage];
  if (!limite) { return objetLettre; } // 'A4' (Détaillé) ou absent : texte complet, inchange
  var objetTronque = {};
  Object.keys(objetLettre).forEach(function (cle) { objetTronque[cle] = objetLettre[cle]; });
  // « Message par mail » (A4-essentiel) et A5 : pas de bloc du destinataire (texte court a coller dans un courriel, ou demi-page).
  objetTronque.destinataire = { lignes: [], lignesSansAdresse: [], ligneAttention: '', personneConnue: false };
  objetTronque.gabarit = 'g0';   // le texte court a coller dans un courriel n'a pas de gabarit
  // TACHE (retour utilisateur : "je veux qu'on demande à l'IA une vraie
  // version courte, pas une coupure de la version longue") : utilise
  // objetLettre.texteCourt (rédigé séparément par l'IA, voir lettre.md)
  // quand il existe -- jamais une coupure dans ce cas. Ne retombe sur la
  // troncature (coupe propre, voir _dnTronquerTexte) que si aucun texte
  // court n'a été fourni (réponse IA antérieure à ce champ, ou lettre
  // "Co-construire" qui ne passe pas par ce schéma).
  objetTronque.texte = objetLettre.texteCourt
    ? objetLettre.texteCourt
    : (formatPage === 'A4-essentiel' ? messageCourtDepuisLettre(objetLettre.texte) : _dnTronquerTexte(objetLettre.texte, limite));
  if (formatPage === 'A4-essentiel') { objetTronque.texte = signerMessageMail(objetTronque.texte, (typeof dossier !== 'undefined' && dossier) ? dossier.identite : null); }
  return objetTronque;
}

// Essai de mise en page retenu par l'apercu (mesure reelle de la page), s'il correspond encore au contenu actuel ; sinon null (estimation).
function _miseEnPageMesureeLettre(objetLettre) {
  var etat = (typeof etatApercuInline !== 'undefined' && etatApercuInline.lettre) ? etatApercuInline.lettre : null;
  if (!etat || typeof signatureMiseEnPageLettreCo !== 'function') { return null; }
  if (etat.miseEnPageSig !== signatureMiseEnPageLettreCo(objetLettre)) { return null; }
  return CANDIDATS_MISE_EN_PAGE_LETTRE_CO[etat.miseEnPageIndice] || null;
}

// Couleur de la lettre (lot D) : celle choisie, sinon celle du CV (hors Sobre), sinon celle du gabarit ; vide pour le Sobre neutre (couleur d'origine).
function _primaireLettre(objetLettre) {
  if (typeof couleurLettreEffectiveCo !== 'function') { return null; }
  var cv = (typeof couleurCvDeLaPersonne === 'function') ? couleurCvDeLaPersonne() : '';
  return couleurLettreEffectiveCo(objetLettre.gabarit, objetLettre.couleurChoisie, cv);
}

function _dnOptsCouleurLettre(couleurId) {
  var palette = (couleurId && typeof PALETTES_COULEURS_CV !== 'undefined') ? PALETTES_COULEURS_CV[couleurId] : null;
  return palette ? { primaire: palette.primaire } : {};
}

// Point d'entree public -- couleurId/formatPage optionnels, comportement
// inchange si absents (comme genererDocxNatifCVColore()/Format()).
// TACHE (retour utilisateur 2026-09-15, generalisation) : applique
// desormais le meme ajustement automatique de taille de police que le
// bouton d'export direct de Co-construire ma lettre
// (_dnAjusterLettrePourUnePage(), exportDocxNatifLettre.js, charge avant
// ce fichier -- voir index.html) -- avant, seul ce chemin direct
// garantissait "tient sur une page" pour un texte long ; "Vos documents"
// (tous les autres parcours) generait sans jamais reduire la police.
function genererDocxNatifLettreFormat(modeleId, couleurId, formatPage) {
  var objetLettre = construireObjetLettrePourExportFormat(formatPage);
  return chargerLibrairieDocxNatif().then(function (docx) {
    var opts = _fusionnerOptsLettreEntretien(_dnOptsCouleurLettre(couleurId), { formatPage: formatPage, miseEnPageMesuree: _miseEnPageMesureeLettre(objetLettre) },
      (objetLettre.gabarit && objetLettre.gabarit !== 'g0') || objetLettre.couleurChoisie ? { primaire: _primaireLettre(objetLettre) } : {});
    var ajuste = (typeof _dnAjusterLettrePourUnePage === 'function')
      ? _dnAjusterLettrePourUnePage(objetLettre, opts)
      : { objetLettre: objetLettre, opts: opts };
    var generateur = GENERATEURS_DOCX_NATIFS_LETTRE[modeleId];
    if (!generateur) { throw new Error('Pas de generateur Word natif pour ce modele de lettre.'); }
    return docx.Packer.toBlob(generateur(docx, ajuste.objetLettre, ajuste.opts));
  });
}

// ============================================================
// ENTRETIEN
// ============================================================
// TACHE (retour utilisateur 2026-09-15, decision) : contrairement a la
// lettre, la fiche d'entretien n'est jamais transmise a un tiers -- une
// feuille de route personnelle pour le beneficiaire. Aucune consigne du
// prompt entretien.md ne garantit une tenue sur une page (contrairement a
// lettre.md) : "A4 Essentiel" coupait donc mecaniquement des elements de
// preparation sans certitude que la version complete deborde reellement
// d'une page. Decision Denis : mieux vaut le contenu complet, quitte a
// deborder sur une 2e page, qu'un essentiel qui retire quelque chose
// d'utile. Le choix de format est retire cote UI (js/app.js,
// construireContenuApercuFinalisation) ; cette fonction ignore desormais
// systematiquement formatPage pour l'entretien, y compris pour un dossier
// sauvegarde avant ce changement dont formatPage vaudrait encore
// 'A4-essentiel'.
function construireObjetEntretienPourExportFormat() {
  return normaliserDonneesEntretien(dossier);
}

function _dnOptsCouleurEntretien(couleurId) {
  var palette = (couleurId && typeof PALETTES_COULEURS_CV !== 'undefined') ? PALETTES_COULEURS_CV[couleurId] : null;
  return palette ? { primaire: palette.primaire, teinte: palette.teinte, secondaire: palette.secondaire } : {};
}

function genererDocxNatifEntretienFormat(modeleId, couleurId, formatPage) {
  var objetEntretien = construireObjetEntretienPourExportFormat(formatPage);
  return chargerLibrairieDocxNatif().then(function (docx) {
    var opts = _fusionnerOptsLettreEntretien(_dnOptsCouleurEntretien(couleurId), { formatPage: formatPage });
    var generateur = GENERATEURS_DOCX_NATIFS_ENTRETIEN[modeleId];
    if (!generateur) { throw new Error('Pas de generateur Word natif pour ce modele de fiche entretien.'); }
    return docx.Packer.toBlob(generateur(docx, objetEntretien, opts));
  });
}

function _fusionnerOptsLettreEntretien() {
  var resultat = {};
  for (var i = 0; i < arguments.length; i++) {
    var o = arguments[i] || {};
    Object.keys(o).forEach(function (cle) { resultat[cle] = o[cle]; });
  }
  return resultat;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messageCourtDepuisLettre: messageCourtDepuisLettre, signerMessageMail: signerMessageMail };
}
