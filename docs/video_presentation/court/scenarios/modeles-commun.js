/* Gestes communs aux films qui montrent la liste des modèles de CV (modele, richesse-modeles). */
const { dormir } = require('../lib');
// Fait glisser la liste des modèles : le pointeur avance pendant que la liste défile.
async function glisserListe(o, distance) {
  const p = o.p;
  const boite = await p.locator('#msDefile').boundingBox();
  const y = boite.y + boite.height / 2, x0 = boite.x + boite.width - 60;
  await o.aller(x0, y, 600); await dormir(0.2); await p.mouse.down();
  const depart = await p.evaluate(() => document.querySelector('#msDefile').scrollLeft);
  for (let i = 1; i <= 30; i++) {
    await p.mouse.move(x0 - (boite.width - 160) * i / 30, y);
    await p.evaluate(v => { document.querySelector('#msDefile').scrollLeft = v; }, depart + distance * i / 30);
    await dormir(0.025);
  }
  await p.mouse.up(); o.mx = x0 - (boite.width - 160); o.my = y; await dormir(0.3);
}
// Amène un modèle au milieu de la liste, puis clique dessus.
async function montrerModele(o, id) {
  const p = o.p;
  await p.evaluate(i => {
    const liste = document.querySelector('#msDefile'), b = liste.querySelector('[data-ms-modele="' + i + '"]');
    liste.scrollTo({ left: b.offsetLeft - (liste.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }, id);
  await dormir(0.8);
  await o.cliquer(p.locator('#msDefile [data-ms-modele="' + id + '"]'), 600);
}
module.exports = { glisserListe, montrerModele };
