const fs=require('fs');const R='/tmp/claude-0/s/836510116947/scratchpad/eigo/';
const ex=new Set(fs.readFileSync(R+'raw/_existing.txt','utf8').split('\n').map(s=>s.trim()).filter(Boolean));
let all=[];
for(let i=1;i<=6;i++){
 const recs=fs.readFileSync(__dirname+`/s${i}.txt`,'utf8').split('\n').filter(Boolean).map(l=>{
  const p=l.split('|'); if(p.length!==9) throw new Error('cols '+l);
  const [w,pos,ipa,ja,exx,exja,f,tp,nt]=p;
  const r={w,pos,ipa,ja,ex:exx,exja,lv:'B1',f:+f,tp}; if(nt) r.nt=nt; return r;});
 fs.writeFileSync(R+`raw/_parts2/words-x-b1.part${i}.json`,'[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
 all=all.concat(recs);
}
fs.writeFileSync(R+'raw/words-x-b1.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const d=JSON.parse(fs.readFileSync(R+'raw/words-x-b1.json','utf8'));
const seen=new Set(),cnt={},pc={};let nt=0;
for(const r of d){
 if(seen.has(r.w))console.log('DUP',r.w);seen.add(r.w);
 if(ex.has(r.w.toLowerCase()))console.log('EXISTING',r.w);
 for(const k of['w','pos','ipa','ja','ex','exja','lv','f','tp'])if(!r[k])console.log('MISSING',r.w,k);
 if(!/^\/.+\/$/.test(r.ipa))console.log('IPA',r.w);
 if(![1,2,3,4,5].includes(r.f))console.log('F',r.w);
 const n=r.ex.split(/\s+/).length;if(n<8||n>16)console.log('LEN',n,r.w);
 const stem=r.w.split(' ')[0].slice(0,Math.max(3,r.w.length-3)).toLowerCase();
 if(!r.ex.toLowerCase().includes(stem))console.log('NOWORD',r.w);
 cnt[r.f]=(cnt[r.f]||0)+1;pc[r.pos]=(pc[r.pos]||0)+1;if(r.nt)nt++;
}
console.log(d.length,cnt,pc,'nt',nt);
