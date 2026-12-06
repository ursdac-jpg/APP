/* Format d'un film : ordinateur (1280 x 720, flèche de souris) ou téléphone (390 x 640, un doigt, image en hauteur).
   Un scénario de téléphone déclare `format: 'telephone'` ; tout le reste (fenêtre, échelle de capture, taille de l'image finale, sous-titres, pointeur) en découle ici, à UN seul endroit.
   Décision de Denis du 04/12/2026 (option B) : les films 1 et 2 ont une version ordinateur et une version téléphone, même frise. */
const TEL = { width: 390, height: 720 };
function formatDe(sc, env) {
  env = env || process.env;
  if (sc && sc.format === 'telephone') {
    return {
      tel: true,
      fenetre: TEL,
      echelle: 3,                                           // capture en 1170 x 1920 : texte net
      contexte: { isMobile: true, hasTouch: true },
      capture: { maxWidth: 1170, maxHeight: 1920 },
      sortie: { L: 780, HI: 1280, HF: 1280 + 192 },        // image finale réduite à 780 de large + bande noire de sous-titres de 96 x 2 px
      ass: { X: 390, Y: TEL.height + 96, police: 15, marge: 14, margeV: 12, bande: 96 },
      zone: { haut: 60, bas: 690 },                        // zone sûre : un élément déjà visible dans cette zone n'est pas recentré
      pointeur: 'doigt'
    };
  }
  const vp = /^(\d+)x(\d+)$/.exec(env.VIDEO_VP || '');
  const fenetre = vp ? { width: +vp[1], height: +vp[2] } : { width: 1280, height: 720 };
  return {
    tel: false,
    fenetre,
    echelle: 2560 / fenetre.width,
    contexte: {},
    capture: { maxWidth: 2560, maxHeight: 1440 },
    sortie: { L: 1600, HI: 900, HF: 1020 },
    ass: { X: 1280, Y: 816, police: 28, marge: 50, margeV: 16, bande: 96 },
    zone: { haut: 100, bas: 600 },
    pointeur: 'fleche'
  };
}
module.exports = { formatDe, TEL };
