const fs=require('fs'),p=require('path');
const d=p.join(__dirname,'..');
let all=[];
for(let i=1;i<=4;i++) all=all.concat(JSON.parse(fs.readFileSync(p.join(__dirname,`grammar-c1.part${i}.json`),'utf8')));
fs.writeFileSync(p.join(d,'grammar-c1.json'),'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const L=JSON.parse(fs.readFileSync(p.join(d,'grammar-c1.json'),'utf8'));
const err=[];const ids=new Set();const dist=[0,0,0,0];
const keys=o=>Object.keys(o).sort().join(',');
for(const l of L){
  const E=m=>err.push(l.id+': '+m);
  if(keys(l)!=='drills,goal,id,intro,lv,mistakes,points,title')E('keys '+keys(l));
  if(l.lv!=='C1'||!l.id.startsWith('c1-'))E('lv/id'); if(ids.has(l.id))E('dup'); ids.add(l.id);
  if(l.points.length<3||l.points.length>5)E('points n');
  for(const pt of l.points){ if(keys(pt)!=='body,ex,h')E('pt keys'); if(pt.ex.length<2||pt.ex.length>4)E('ex n '+pt.h); for(const e of pt.ex) if(keys(e)!=='en,ja'||!e.en||!e.ja)E('ex keys');}
  if(l.mistakes.length<2||l.mistakes.length>4)E('mist n');
  for(const m of l.mistakes) if(keys(m)!=='ng,ok,why'||m.ng===m.ok)E('mist keys');
  if(l.drills.length!==10)E('drills n '+l.drills.length);
  const tc={};
  for(const q of l.drills){ tc[q.t]=(tc[q.t]||0)+1; if(!q.why)E('no why');
    if(q.t==='mc'){ if(keys(q)!=='a,c,q,t,why')E('mc keys'); if(q.c.length!==4||new Set(q.c).size!==4)E('mc c'); if(!(Number.isInteger(q.a)&&q.a>=0&&q.a<4))E('mc a'); else dist[q.a]++; }
    else if(q.t==='fill'){ if(keys(q)!=='a,q,t,why')E('fill keys'); if(!Array.isArray(q.a)||!q.a.length||!q.q.includes('___'))E('fill a'); }
    else if(q.t==='order'){ if(keys(q)!=='en,ja,t,why')E('order keys'); const n=q.en.split(' ').length; if(n<4||n>12)E('order len '+n); }
    else if(q.t==='tr'){ if(keys(q)!=='a,ja,t,why')E('tr keys'); if(q.a.length<3||q.a.length>6||new Set(q.a).size!==q.a.length)E('tr a n'); }
    else E('type '+q.t);
  }
  if(tc.mc!==4||tc.fill!==2||tc.order!==2||tc.tr!==2)E('mix '+JSON.stringify(tc));
  if(/<[a-z]+>|\*\*/.test(JSON.stringify(l)))E('markup');
}
const lines=fs.readFileSync(p.join(d,'grammar-c1.json'),'utf8').trim().split('\n').length;
console.log('lessons',L.length,'lines',lines,'mc dist',dist,'ids',[...ids].join(' '));
console.log(err.length?err.join('\n'):'OK');
