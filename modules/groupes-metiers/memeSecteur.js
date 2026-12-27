/* ============================================================
   « Dans votre secteur, à regarder pour moins porter » dans « Votre profil » (consigne 1151,
   maquette docs/MAQUETTE_PROFIL_MEME_SECTEUR_2026-12-26.html).
   Réglages retenus : quand il reste peu de métiers ; pour le port de charges seulement (les fiches officielles disent
   trop peu sur les autres refus) ; d'abord les métiers de préparation, de conseil ou de suivi.
   Le groupe ajoute des métiers : il n'en retire aucun.
   ============================================================ */

var MS_VUS = 3;
// Tant que la personne n’a pas dit son niveau d’études : rien au-dessus du Bac (niveau 4), pour ne pas proposer architecte ou ingénieur.
var MS_SANS_NIVEAU = 4;
// La première action écrite pour un métier dit s'il se fait surtout à la main.
var MS_A_LA_MAIN = ['construire', 'fabriquer', 'monter', 'decouper', 'installer', 'amenager_espace', 'utiliser_machines_outils', 'cuisiner', 'servir', 'preparer_boissons', 'reparer',
  'entretenir_maintenir', 'nettoyer', 'trier_environnement', 'cultiver_entretenir_plantes', 'transporter', 'livrer', 'preparer_commandes', 'manutentionner_emballer'];

function msALaMain(f) { return MS_A_LA_MAIN.indexOf(((f && f.actions) || [])[0]) !== -1; }

// cas : celui de chmCas ; refus : « Ce que vous ne voulez plus » ; envies : la personne change de métier.
function msConcerne(o) { return o.cas === 'peu' && (o.refus || []).indexOf('charges') !== -1 && !o.envies; }

// Le rang retenu : celui du niveau de la personne, ou « trop d’études » au-dessus du Bac quand ce niveau est inconnu.
function msRang(niveauConnu, niveauMetier, rang) { return !niveauConnu && niveauMetier > MS_SANS_NIVEAU ? 3 : rang; }

// o = { secteurs, exclure(f), rang(f) : 0 accessible, 1 avec une formation, 2 à vérifier, 3 bien plus d'études ; proche(f), offres(f) }
function msClasser(fiches, o) {
  return fiches.filter(function (f) { return f.rome && o.secteurs.indexOf(f.secteur) !== -1 && !o.exclure(f) && o.rang(f) < 3; })
    .map(function (f) { return { nom: f.nom, main: msALaMain(f) ? 1 : 0, proche: o.proche(f), rang: o.rang(f), offres: o.offres(f) }; })
    .sort(function (a, b) { return a.main - b.main || b.proche - a.proche || a.rang - b.rang || b.offres - a.offres; })
    .map(function (x) { return x.nom; });
}

// La note écrite sur la carte : ce qu'il faut savoir avant de la retenir.
function msNote(rang, debout, aLaMain) {
  var t = [];
  if (rang === 1) { t.push('Demande une formation de plus que votre niveau.'); }
  if (rang === 2) { t.push('Niveau demandé à vérifier.'); }
  if (debout) { t.push('La fiche signale : longtemps debout ou dans des positions fatigantes.'); }
  if (aLaMain) { t.push('Surtout un travail à la main : demandez ce qu’il y a à porter.'); }
  return t.join(' ');
}

// secteurs : ceux des métiers exercés ; tout : la personne a touché « Voir les autres » ; carte(nom) : la carte d'un métier.
function msHTML(noms, secteurs, tout, carte) {
  if (!noms.length) { return ''; }
  var vus = tout ? noms.length : MS_VUS;
  return '<div class="metier-groupe"><h3 class="metier-groupe-titre">Dans votre secteur, à regarder pour moins porter <span class="metier-groupe-nb">' + noms.length + '</span></h3>' +
    '<p class="metier-groupe-aide">' + secteurs.join(', ') + '. Leur fiche officielle ne signale pas : port de charges. Cela ne veut pas dire qu’il n’y en a pas. Avant de choisir, posez la question à une personne du métier.</p>' +
    '<div class="metier-cartes-grille">' + noms.slice(0, vus).map(carte).join('') + '</div>' +
    (noms.length > vus ? '<div class="metier-voir-reste"><button type="button" class="btn btn-outline-primary" data-mc-act="plus" data-mc-cle="secteur"><i class="bi bi-chevron-down" aria-hidden="true"></i> Voir les ' + (noms.length - vus) + ' autres</button></div>' : '') +
    '</div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MS_VUS: MS_VUS, msALaMain: msALaMain, msConcerne: msConcerne, msRang: msRang, msClasser: msClasser, msNote: msNote, msHTML: msHTML };
}
