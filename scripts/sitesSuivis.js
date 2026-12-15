/* Lire TOUS les sites de « Où suivre ce qui se discute » (consignes 869 et 917) : un relevé site par site, pour qu'aucun ne soit dit lu sans l'avoir été.
   node scripts/sitesSuivis.js AAAA-MM-JJ   (ce qui a paru depuis cette date) -> outils/controles/sites_suivis.txt
   Un site « à ouvrir dans un navigateur » se lit dans Chrome (consigne 916) : page par page, jamais de vérification anti-robot résolue, jamais de collecte en série. */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), DEPUIS = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(DEPUIS || '')) { console.log('node scripts/sitesSuivis.js AAAA-MM-JJ'); process.exit(1); }
const S = require(path.join(R, 'data', 'sitesSuivi.js')).SITES_DE_SUIVI.flatMap(g => g.sites.map(s => Object.assign({ g: g.groupe }, s)));
const h = { 'User-Agent': 'veille-locale/1.0', 'Accept-Language': 'fr', Accept: 'text/html,application/rss+xml,application/xml' };
const exe = require('util').promisify(require('child_process').execFile);
const g = async u => {
  const r = await exe('curl', ['-sL', '--compressed', '--max-time', '25', '-A', h['User-Agent'], '-H', 'Accept-Language: fr', '-w', '\n§§%{http_code} %{url_effective}', u], { encoding: 'buffer', maxBuffer: 1 << 25 });
  let t = r.stdout.toString('utf8'); if (/charset=["']?(iso-8859|windows-1252)/i.test(t.slice(0, 1200))) t = r.stdout.toString('latin1');
  const i = t.lastIndexOf('\n§§'), fin = r.stdout.toString('utf8').split('\n§§').pop().split(' ');
  return { s: +fin[0], t: t.slice(0, i), u: fin.slice(1).join(' ') };
};
const dec = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&rsquo;|&#039;|&apos;/g, '’').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const MOTS = /emploi|ch[oô]mage|formation|apprenti|alternance|cpf|aide|allocation|prime|rsa|aah|apl|smic|salaire|sant[eé]|soins?|mutuelle|s[eé]cu|m[eé]dica|retraite|pension|logement|loyer|locataire|[eé]nergie|[eé]lectricit|gaz|carburant|imp[oô]t|budget|handicap|invalid|jeune|[eé]tudiant|famille|enfant|cr[eè]che|[eé]tranger|s[eé]jour|asile|consommat|banque|cr[eé]dit|assurance|arnaque|surendett|transport|permis|droit|loi|d[eé]cret|r[eé]forme/i;
const BLOQUE = /captcha|cf-challenge|challenge-platform|Just a moment|Access denied|datadome|Attention Required/i;
(async () => {
  const sortie = [];
  for (const s of S) {
    const f = { nom: s.nom, groupe: s.g, url: s.url, etat: '', via: '', titres: [] };
    try {
      const p = await g(s.url);
      if (p.s >= 400 || (p.t.length < 4000 && BLOQUE.test(p.t)) || /<title>[^<]*(Just a moment|Access denied|Attention Required)/i.test(p.t)) { f.etat = 'bloqué (' + p.s + ')'; sortie.push(f); continue; }
      let flux = [...p.t.matchAll(/<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi)].map(m => (m[0].match(/href=["']([^"']+)["']/i) || [])[1]).filter(Boolean).filter(x => !/comment/i.test(x));
      for (const x of [...flux, '/feed', '/rss.xml', '/rss'].slice(0, 4)) {
        try {
          const r = await g(new URL(x, p.u).href); if (r.s >= 400 || !/<(item|entry)[ >]/.test(r.t)) continue;
          const it = r.t.split(/<(?:item|entry)[ >]/).slice(1).map(b => ({ t: dec((b.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]), d: new Date(dec((b.match(/<(?:pubDate|dc:date|updated|published)[^>]*>([\s\S]*?)<\//) || [])[1])), l: dec((b.match(/<link[^>]*>([^<]+)<\/link>/) || [])[1] || (b.match(/<link[^>]+href=["']([^"']+)["']/) || [])[1]) }));
          f.via = 'flux ' + r.u; f.nb = it.length;
          f.titres = it.filter(i => i.t && !(i.d < new Date(DEPUIS))).map(i => ({ t: i.t.slice(0, 150), d: isNaN(i.d) ? '' : i.d.toISOString().slice(0, 10), l: i.l }));
          break;
        } catch (e) { /* flux suivant */ }
      }
      if (!f.via) {
        const vusT = new Set();
        f.titres = [...p.t.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m => ({ l: m[1], t: dec(m[2]).slice(0, 170), d: '' })).filter(i => i.t.length >= 38 && !vusT.has(i.t) && vusT.add(i.t)).map(i => { try { i.l = new URL(i.l, p.u).href; } catch (e) { /* lien gardé */ } return i; });
        f.via = 'page'; f.nb = f.titres.length;
      }
      f.etat = f.nb ? 'lu' : 'illisible (page vide sans navigateur)';
      f.titres = f.titres.filter(i => MOTS.test(i.t)).slice(0, 14);
    } catch (e) { f.etat = 'sans réponse (' + String(e.code || e.name) + ')'; }
    sortie.push(f);
  }
  const dossier = path.join(R, 'outils', 'controles'); fs.mkdirSync(dossier, { recursive: true });
  const non = sortie.filter(f => f.etat !== 'lu');
  fs.writeFileSync(path.join(dossier, 'sites_suivis.txt'), sortie.map(f => '## ' + f.nom + ' [' + f.etat + '] ' + f.url + '\n' + f.titres.map(i => '  ' + (i.d ? i.d + ' ' : '') + i.t + '\n      ' + i.l).join('\n')).join('\n') + '\n');
  console.log(sortie.length, 'sites ; lus :', sortie.length - non.length, '; à ouvrir dans un navigateur :', non.map(f => f.nom).join(' ; ') || 'aucun');
  console.log('Relevé : outils/controles/sites_suivis.txt. Les sites sans flux ne donnent pas de date : relire leurs titres.');
})();
