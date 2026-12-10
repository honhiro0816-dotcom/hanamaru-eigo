const fs=require('fs');const d=__dirname;let all=[];
for(let i=1;i<=5;i++){const pos=i<=3?'idiom':'col';
 const recs=fs.readFileSync(`${d}/words-idioms.src${i}.txt`,'utf8').split('\n').filter(l=>l.trim()).map((l,n)=>{
  const f=l.split(' | ').map(s=>s.trim());if(f.length<6||f.length>7)throw new Error(`src${i} line ${n+1}: ${f.length} fields`);
  const r={w:f[0],pos,ja:f[1],ex:f[2],exja:f[3],lv:f[4],tp:f[5]};if(f[6])r.nt=f[6];return r;});
 fs.writeFileSync(`${d}/words-idioms.part${i}.json`,'[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');all=all.concat(recs);}
fs.writeFileSync(`${d}/../words-idioms.json`,'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const a=JSON.parse(fs.readFileSync(`${d}/../words-idioms.json`,'utf8'));
const cnt={};const seen=new Set();const lvOK={idiom:['B1','B2','C1','C2'],col:['A2','B1','B2','C1']};
for(const r of a){cnt[r.pos]=(cnt[r.pos]||0)+1;if(seen.has(r.w))console.log('DUP',r.w);seen.add(r.w);
 for(const k of['w','pos','ja','ex','exja','lv','tp'])if(!r[k])console.log('MISSING',k,r.w);
 if(!lvOK[r.pos].includes(r.lv))console.log('LV',r.w,r.lv);
 const n=r.ex.split(/\s+/).length;if(n<8||n>16)console.log('LEN',n,r.w);
 if(/\|/.test(JSON.stringify(r)))console.log('PIPE',r.w);
 if([...r.tp].length>5)console.log('TP',r.w,r.tp);}
const tps={},lvs={};a.forEach(r=>{tps[r.tp]=(tps[r.tp]||0)+1;lvs[r.pos+r.lv]=(lvs[r.pos+r.lv]||0)+1});
console.log(a.length,cnt,'nt:',a.filter(r=>r.nt).length,lvs,tps);
