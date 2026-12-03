// Leçon 9.248 : les films doivent être écrits en plage de télévision (sinon les fonds très clairs deviennent blancs dans le navigateur).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'docs', 'video_presentation', 'court', 'fabriquer.js'), 'utf8');

test('le tournage convertit les images de plage complète en plage de télévision', () => {
  assert.match(source, /in_range=pc/);
  assert.match(source, /out_range=tv/);
  assert.match(source, /out_color_matrix=bt709/);
});

test('le film est étiqueté en plage de télévision, en yuv420p (pas yuvj420p)', () => {
  assert.match(source, /'-pix_fmt', 'yuv420p'/);
  assert.match(source, /'-color_range', 'tv'/);
  assert.match(source, /'-colorspace', 'bt709'/);
  assert.doesNotMatch(source, /yuvj420p/);
});
