const fs=require('fs');const f='/tmp/claude-0/s/836510116947/scratchpad/eigo/raw/pronunciation.json';
const r=JSON.parse(fs.readFileSync(f,'utf8'));const n=r.length;
const L=r.find(x=>x.id==='p-l-r');const i=L.pairs.findIndex(p=>p.a==='lead'&&p.b==='read');
if(i<0)throw 'nf';
L.pairs[i]={a:"load",b:"road",ia:"/loʊd/",ib:"/roʊd/",ja:"積み荷、積む / 道"};
fs.writeFileSync(f,'[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const v=JSON.parse(fs.readFileSync(f,'utf8'));
console.log(n,v.length,v.map(x=>x.pairs.length).join(' '));
for(const x of v)for(const p of x.pairs){if(p.a.toLowerCase()===p.b.toLowerCase()||p.ia===p.ib)console.log('DUP',x.id,p)}
