const fs=require('fs');const d=__dirname;
let all=[];for(let i=1;i<=4;i++)all=all.concat(JSON.parse(fs.readFileSync(`${d}/grammar-c2.part${i}.json`,'utf8')));
fs.writeFileSync(`${d}/../grammar-c2.json`,'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const a=JSON.parse(fs.readFileSync(`${d}/../grammar-c2.json`,'utf8'));const err=[];const ids=new Set();
const keys=['id','lv','title','goal','intro','points','mistakes','drills'];
for(const r of a){const E=m=>err.push(r.id+': '+m);
 if(Object.keys(r).join()!==keys.join())E('keys');if(ids.has(r.id))E('dup');ids.add(r.id);
 if(r.lv!=='C2'||!r.id.startsWith('c2-'))E('lv/id');
 if(r.points.length<3||r.points.length>5)E('points n');
 for(const p of r.points){if(Object.keys(p).join()!=='h,body,ex')E('pkeys');if(p.ex.length<2||p.ex.length>4)E('ex n '+p.h);for(const e of p.ex)if(!e.en||!e.ja||Object.keys(e).length!==2)E('ex');}
 if(r.mistakes.length<2||r.mistakes.length>4)E('mist n');for(const m of r.mistakes)if(!m.ng||!m.ok||!m.why||Object.keys(m).length!==3)E('mist');
 if(r.drills.length!==10)E('drills n');const c={};const pos=[];
 for(const q of r.drills){c[q.t]=(c[q.t]||0)+1;if(!q.why)E('why');
  if(q.t==='mc'){if(q.c.length!==4||new Set(q.c).size!==4||!(q.a>=0&&q.a<4)||!q.q)E('mc '+q.q);pos.push(q.a);}
  else if(q.t==='fill'){if(!q.q.includes('___')||!Array.isArray(q.a)||!q.a.length)E('fill');}
  else if(q.t==='order'){const n=q.en.split(' ').length;if(n<4||n>12||!q.ja)E('order');}
  else if(q.t==='tr'){if(!q.ja||q.a.length<3||new Set(q.a).size!==q.a.length)E('tr '+q.ja);}
  else E('type');}
 console.log(r.id,JSON.stringify(c),'mc pos',pos.join(''),'pts',r.points.length);}
const raw=fs.readFileSync(`${d}/../grammar-c2.json`,'utf8');
console.log('count',a.length,'lines',raw.trim().split('\n').length,'html/md',/<[a-z]+>|\*\*/.test(raw),'errors',err);
