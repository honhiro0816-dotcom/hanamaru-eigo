const fs=require('fs'),d='/tmp/claude-0/s/836510116947/scratchpad/eigo/data/';
let all=[];for(const n of [1,2,3])all=all.concat(JSON.parse(fs.readFileSync(d+'_parts/grammar-b2.part'+n+'.json','utf8')));
fs.writeFileSync(d+'grammar-b2.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const L=JSON.parse(fs.readFileSync(d+'grammar-b2.json','utf8'));const E=[];const ids=new Set();
const keys=['id','lv','title','goal','intro','points','mistakes','drills'];
for(const l of L){const e=m=>E.push(l.id+': '+m);
 if(JSON.stringify(Object.keys(l))!==JSON.stringify(keys))e('keys');
 if(ids.has(l.id))e('dup');ids.add(l.id);if(l.lv!=='B2'||!l.id.startsWith('b2-'))e('lv/id');
 if(l.points.length<3||l.points.length>5)e('points n');
 for(const p of l.points){if(Object.keys(p).join()!=='h,body,ex')e('pkeys');if(p.ex.length<2||p.ex.length>4)e('ex n '+p.h);for(const x of p.ex)if(Object.keys(x).join()!=='en,ja'||!x.en||!x.ja)e('ex');}
 if(l.mistakes.length<2||l.mistakes.length>4)e('mist n');for(const m of l.mistakes)if(Object.keys(m).join()!=='ng,ok,why')e('mkeys');
 if(l.drills.length!==10)e('drills n');const cnt={};const pos=[];
 for(const q of l.drills){cnt[q.t]=(cnt[q.t]||0)+1;if(!q.why)e('why');
  if(q.t==='mc'){if(Object.keys(q).join()!=='t,q,c,a,why')e('mc keys');if(q.c.length!==4||new Set(q.c).size!==4||!(q.a>=0&&q.a<4))e('mc');if(!q.q.includes('___'))e('mc blank');pos.push(q.a);}
  else if(q.t==='fill'){if(Object.keys(q).join()!=='t,q,a,why')e('fill keys');if(!Array.isArray(q.a)||!q.a.length||!q.q.includes('___'))e('fill');}
  else if(q.t==='order'){if(Object.keys(q).join()!=='t,ja,en,why')e('order keys');const n=q.en.split(' ').length;if(n<4||n>12)e('order len '+n);}
  else if(q.t==='tr'){if(Object.keys(q).join()!=='t,ja,a,why')e('tr keys');if(q.a.length<3||q.a.length>6||new Set(q.a).size!==q.a.length)e('tr n');}
  else e('type');}
 if(cnt.mc!==4||cnt.fill!==2||cnt.order!==2||cnt.tr!==2)e('mix '+JSON.stringify(cnt));
 if(new Set(pos).size<4)e('mc pos '+pos);
 if(/<[a-z]|\*\*/.test(JSON.stringify(l)))e('markup');
}
console.log(L.length,'lessons',L.map(l=>l.id).join(' '));console.log(E.length?E.join('\n'):'OK');
console.log(fs.readFileSync(d+'grammar-b2.json','utf8').split('\n').length-1,'lines');
