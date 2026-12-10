const fs=require('fs');const out='/tmp/claude-0/s/836510116947/scratchpad/eigo/raw/';
let all=[];
for(const n of [1,2,3,4]){const r=require('./p'+n+'.js');fs.writeFileSync(out+'_parts2/listening-x-c.part'+n+'.json','[\n'+r.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');all=all.concat(r);}
fs.writeFileSync(out+'listening-x-c.json','[\n'+all.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
const d=JSON.parse(fs.readFileSync(out+'listening-x-c.json','utf8'));
const ex=fs.readFileSync(out+'_existing-lr.txt','utf8');
const ids=new Set();const pos=[0,0,0,0];
for(const r of d){
 for(const k of ['id','lv','title','titleEn','scene','lines','phrases','qs'])if(!r[k])console.log('MISSING',r.id,k);
 if(ids.has(r.id)||ex.includes(r.id+' '))console.log('DUP',r.id);ids.add(r.id);
 const n=r.lines.length,[lo,hi]=r.lv=='C1'?[14,18]:[16,20];if(n<lo||n>hi)console.log('LINES',r.id,n);
 for(const l of r.lines){if(!l.sp||!l.role||!l.en||!l.ja)console.log('LINE',r.id);
  const s=l.en.split(/[.?!]['"]?\s+(?=['"A-Z])/).length;if(s>3)console.log('SENT',r.id,s,l.en.slice(0,50));
  if(/"/.test(l.en))console.log('DQ',l.en)}
 if(r.phrases.length<3||r.phrases.length>6)console.log('PH',r.id);
 if(r.qs.length<3||r.qs.length>4)console.log('QS',r.id);
 for(const q of r.qs){if(q.c.length!=4||q.a<0||q.a>3||!q.why)console.log('Q',r.id);pos[q.a]++;
  const L=q.c.map(x=>x.length);console.log(r.id,q.a,L.join(','))}
 console.log(r.id,r.lv,n,r.phrases.length,r.qs.length);
}
console.log(d.length,pos);
