const fs=require('fs');const [f,s,e]=process.argv.slice(2);
const r=JSON.parse(fs.readFileSync('raw/'+f));
r.slice(+s,+e).forEach((x,i)=>{console.log(`\n=== [${+s+i}] ${x.id} ${x.lv} ${x.title} / ${x.titleJa} (${x.genre})`);
x.paras.forEach((p,j)=>console.log(`P${j} ${p.en}\n   ${p.ja}`));
console.log('G: '+x.gloss.map(g=>g.w+'='+g.ja).join(' | '));
x.qs.forEach((q,j)=>console.log(`Q${j} ${q.q}\n  ${q.c.map((c,k)=>(k==q.a?'*':'')+k+')'+c).join(' / ')}\n  why:${q.why}`));});
