const fs=require('fs'),p=require('path');const d=p.join(__dirname,'..');
let all=[];for(let i=1;i<=6;i++)all=all.concat(JSON.parse(fs.readFileSync(p.join(__dirname,`reading-c.part${i}.json`),'utf8')));
fs.writeFileSync(p.join(d,'reading-c.json'),'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const a=JSON.parse(fs.readFileSync(p.join(d,'reading-c.json'),'utf8'));const ids=new Set();let err=0;const E=m=>{err++;console.log('ERR',m)};
const keys=['id','lv','title','titleJa','genre','paras','gloss','qs'];
for(const r of a){if(ids.has(r.id))E('dup '+r.id);ids.add(r.id);
 if(Object.keys(r).join()!==keys.join())E('keys '+r.id);
 const wc=r.paras.map(x=>x.en).join(' ').split(/\s+/).filter(Boolean).length;
 const [lo,hi,pl,ph]=r.lv==='C1'?[400,500,5,6]:[450,600,5,7];
 if(wc<lo||wc>hi)E(`wc ${r.id} ${wc}`);if(r.paras.length<pl||r.paras.length>ph)E('paras '+r.id);
 for(const x of r.paras)if(!x.en||!x.ja||Object.keys(x).length!==2)E('para '+r.id);
 if(r.gloss.length<8||r.gloss.length>10)E('gloss '+r.id);
 const text=r.paras.map(x=>x.en).join(' ').toLowerCase();
 for(const g of r.gloss){if(!g.w||!g.ja)E('g '+r.id);const k=g.w.replace(/ \.\.\. /g,' ').replace(/\(.*?\) ?/g,'').split(' ')[0].toLowerCase().slice(0,4);if(!text.includes(k))E('gloss not in text '+g.w)}
 if(r.qs.length!==5)E('qs '+r.id);
 for(const q of r.qs){if(!q.q||!q.why||q.c.length!==4||!(q.a>=0&&q.a<4)||Object.keys(q).join()!=='q,c,a,why')E('q '+r.id)}
 console.log(r.id,r.lv,r.genre,wc,r.paras.length,r.gloss.length,r.qs.map(q=>q.a).join(''));}
console.log(a.length,'records',err,'errors');
