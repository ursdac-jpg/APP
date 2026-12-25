const fs=require('fs'); const d=process.argv[2]; const l=fs.readdirSync(d).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(d+'/'+f)));
const par={}; let n=0;
for (const r of l) { if (r.echec) { console.log('ECHEC', r.modele, r.echec.slice(0,150)); } for (const e of (r.essais||[])) { n++;
  const types=[]; if (e.sansEffet) types.push('sansEffet'); if (e.erreurs) types.push('erreur'); if (e.pasDeFeuille) types.push('pasDeFeuille'); if (e.pagesEnPlus) types.push('pagesEnPlus'); if (e.pageAllongee) types.push('allongee'); if (e.echecEssai) types.push('echec'); if (e.absent) types.push('absent'); if (e.neufs) types.push('neufs:'+[...new Set(e.neufs.map(x=>x.split(/[(:]/)[0]))].join('+'));
  for (const t of types) { const k=t+' | '+e.r+' '+String(e.v); (par[k]=par[k]||{m:new Set(), ex:e}).m.add(r.modele); } } }
console.log('modèles', l.length, 'essais', n);
const tri=Object.entries(par).sort((a,b)=>b[1].m.size-a[1].m.size);
for (const [k,v] of tri.slice(0,+process.argv[3]||45)) console.log(v.m.size, k, '['+(v.ex.l||'')+']', [...v.m].slice(0,2).join(','), (v.ex.neufs||v.ex.erreurs||[]).slice(0,2).join(' / ').slice(0,90));
console.log('autres', tri.length-45);
