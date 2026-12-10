const fs=require('fs');let all=[];
for(let i=1;i<=4;i++)all=all.concat(JSON.parse(fs.readFileSync(__dirname+`/reading-x-b.part${i}.json`,'utf8')));
fs.writeFileSync(__dirname+'/../reading-x-b.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const ex=fs.readFileSync(__dirname+'/../_existing-lr.txt','utf8');
const ids=new Set();
for(const r of all){
 for(const k of['id','lv','title','titleJa','genre','paras','gloss','qs'])if(!(k in r))console.log('MISSING',r.id,k);
 if(ids.has(r.id)||ex.includes(r.id+' '))console.log('DUP',r.id);ids.add(r.id);
 const text=r.paras.map(p=>p.en).join(' ');const wc=text.split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length;
 const pos=r.qs.map(q=>q.a).join('');
 for(const q of r.qs){if(q.c.length!==4||q.a<0||q.a>3||!q.why)console.log('BADQ',r.id)}
 for(const g of r.gloss){const k=g.w.replace(/ \.\.\. /,' ').split(' ')[0].toLowerCase().slice(0,4);if(!text.toLowerCase().includes(k))console.log('GLOSS?',r.id,g.w)}
 console.log(r.id,r.lv,'words',wc,'paras',r.paras.length,'gloss',r.gloss.length,'qs',r.qs.length,'a',pos);
}
console.log(all.length);
