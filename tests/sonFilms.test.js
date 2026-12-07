// Le son des films : un seul réglage pour tous les films (consigne 718, 06/12/2026). Logique pure de modules/video-presentation/sonFilms.js et câblage dans le lecteur.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../modules/video-presentation/sonFilms.js');
const lire = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('un réglage absent, abîmé ou absurde donne le réglage d’origine (son activé, volume 100)', () => {
  assert.deepStrictEqual(S.sonFilmsNormaliser(null), { coupe: false, volume: 100 });
  assert.deepStrictEqual(S.sonFilmsLire(null), { coupe: false, volume: 100 });
  assert.deepStrictEqual(S.sonFilmsLire('{abc'), { coupe: false, volume: 100 });
  assert.deepStrictEqual(S.sonFilmsNormaliser({ volume: 'x' }), { coupe: false, volume: 100 });
  assert.deepStrictEqual(S.sonFilmsNormaliser({ volume: 250 }), { coupe: false, volume: 100 });
  assert.deepStrictEqual(S.sonFilmsNormaliser({ volume: 0 }), { coupe: false, volume: 100 }, 'un volume nul n’est jamais gardé : couper se dit par « coupe »');
  assert.deepStrictEqual(S.sonFilmsNormaliser({ volume: 3, coupe: 1 }), { coupe: true, volume: 5 });
});

test('l’écriture puis la lecture redonnent le même réglage', () => {
  const e = { coupe: true, volume: 40 };
  assert.deepStrictEqual(S.sonFilmsLire(S.sonFilmsEcrire(e)), e);
  assert.ok(S.sonFilmsMemeEtat(e, { coupe: true, volume: 40 }));
  assert.ok(!S.sonFilmsMemeEtat(e, { coupe: false, volume: 40 }));
});

test('un réglage fait sur UN film devient le réglage de tous (commandes du lecteur)', () => {
  assert.deepStrictEqual(S.sonFilmsApresFilm({ coupe: false, volume: 60 }, { muted: true, volume: 1 }), { coupe: true, volume: 60 }, 'son coupé sur le film : coupé partout, volume d’avant gardé');
  assert.deepStrictEqual(S.sonFilmsApresFilm({ coupe: true, volume: 60 }, { muted: false, volume: 0.4 }), { coupe: false, volume: 40 }, 'son remis et volume changé');
  assert.deepStrictEqual(S.sonFilmsApresFilm({ coupe: false, volume: 60 }, { muted: false, volume: 0 }), { coupe: true, volume: 60 }, 'volume ramené à zéro = son coupé');
  assert.deepStrictEqual(S.sonFilmsApresFilm({ coupe: false, volume: 60 }, null), { coupe: false, volume: 60 });
});

test('la phrase d’état dit clairement si le son est coupé', () => {
  assert.ok(/coupé/.test(S.sonFilmsPhrase({ coupe: true, volume: 50 })));
  assert.ok(/activé \(volume 50 sur 100\)/.test(S.sonFilmsPhrase({ coupe: false, volume: 50 })));
});

test('les deux endroits où un film est créé appliquent le son commun et posent la bande de rappel', () => {
  const vp = lire('modules/video-presentation/videoPresentation.js');
  assert.strictEqual((vp.match(/createElement\('video'\)/g) || []).length, 2, 'deux lecteurs seulement : un réglage commun les couvre tous');
  assert.strictEqual((vp.match(/sonFilmsAppliquer\(video\)/g) || []).length, 2);
  assert.strictEqual((vp.match(/sonFilmsHtmlRappel\(\)/g) || []).length, 2);
});

test('aucun autre lecteur de film dans l’application : le réglage du son les couvre tous', () => {
  ['js/app.js', 'modules/introduction/video.js'].forEach((p) => {
    const t = lire(p);
    assert.ok(!/createElement\(['"]video['"]\)/.test(t) && !/<video/.test(t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')), p + ' ne crée pas son propre lecteur');
  });
});

test('le panneau « Mes réglages » a son bloc « Le son », son script avant le lecteur, et le rappel a son style sombre-compatible', () => {
  const index = lire('index.html');
  assert.ok(index.includes('id="sonBtn"') && index.includes('id="sonRange"') && index.includes('id="sonEtat"'));
  assert.ok(index.indexOf('modules/video-presentation/sonFilms.js') !== -1 && index.indexOf('modules/video-presentation/sonFilms.js') < index.indexOf('modules/video-presentation/videoPresentation.js'));
  const css = lire('modules/video-presentation/videoPresentation.css') + lire('modules/panneau-affichage/panneauAffichage.css');
  assert.ok(/html\[data-son-coupe="1"\] \.rappel-son \{ display: flex; \}/.test(css));
  // Le point rouge est sur ::before : ::after est la zone à toucher de 44 px sur téléphone (css/style.css), le point prenait sa taille (07/12/2026).
  assert.ok(/html\[data-son-coupe="1"\] #btnPreferencesAffichage::before/.test(css));
  assert.ok(!/html\[data-son-coupe="1"\] #btnPreferencesAffichage::after/.test(css));
});

test('« Tout remettre » remet aussi le son, et « Annuler » le rend', () => {
  const js = lire('modules/panneau-affichage/panneauAffichage.js');
  assert.ok(js.includes('sonFilmsChanger(SON_FILMS_DEFAUT)') && js.includes('sonFilmsChanger(avantSon)'));
});

test('le réglage du son reste sur l’appareil : jamais dans la disquette de session', () => {
  const app = lire('js/app.js');
  assert.ok(!app.includes('erip_son_films'), 'la clé du son n’est pas écrite par app.js (donc pas dans la session exportée)');
});
