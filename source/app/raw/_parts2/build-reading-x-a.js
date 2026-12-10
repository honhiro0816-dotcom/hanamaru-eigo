const fs=require('fs'),d=__dirname;let all=[];
for(let i=1;i<=4;i++)all=all.concat(JSON.parse(fs.readFileSync(`${d}/reading-x-a.part${i}.json`,'utf8')));
fs.writeFileSync(`${d}/../reading-x-a.json`,'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const ex=fs.readFileSync(`${d}/../_existing-lr.txt`,'utf8');const ids=new Set();
for(const r of JSON.parse(fs.readFileSync(`${d}/../reading-x-a.json`,'utf8'))){
 const w=r.paras.map(p=>p.en).join(' ').replace(/\n/g,' ').split(/\s+/).filter(x=>/[A-Za-z0-9]/.test(x)).length;
 const errs=[];
 for(const k of['id','lv','title','titleJa','genre','paras','gloss','qs'])if(!(k in r))errs.push('missing '+k);
 if(ids.has(r.id)||ex.includes(r.id+' '))errs.push('dup');ids.add(r.id);
 const [lo,hi,pl,ph]=r.lv=='A1'?[60,110,2,3]:[120,180,3,4];
 if(w<lo||w>hi)errs.push('words');if(r.paras.length<pl||r.paras.length>ph)errs.push('paras');
 if(r.gloss.length<5||r.gloss.length>10)errs.push('gloss');
 const txt=r.title+' '+r.paras.map(p=>p.en).join(' ');
 for(const g of r.gloss)if(!txt.toLowerCase().includes(g.w.toLowerCase().replace(/ \.\.\. | ~|a and b/g,m=>'\u0000').split('\u0000')[0].trim()))errs.push('gloss? '+g.w);
 if(r.qs.length<3||r.qs.length>5)errs.push('qs');
 for(const q of r.qs)if(q.c.length!=4||!(q.a>=0&&q.a<4)||!q.why||new Set(q.c).size!=4)errs.push('q');
 console.log(r.id,r.lv,w,r.paras.length,r.gloss.length,r.qs.map(q=>q.a).join(''),errs.join(';'));
}
console.log(ids.size);
