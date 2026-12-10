const fs=require('fs');const D=__dirname;const R=D+'/../raw/';
const POS=['n','v','adj','adv','prep','conj','pron','det','num','int','phr','idiom','exp','col'];
let all=[];const A=require("./adj.js");const used=new Set();
for(let i=1;i<=7;i++){
  const recs=fs.readFileSync(`${D}/p${i}.txt`,'utf8').split('\n').filter(l=>l.trim()).map(l=>{
    const f=l.split('|'); if(f.length!==9) throw new Error('fields '+f.length+': '+l);
    const [w,pos,ipa,ja,ex,exja,fq,tp,nt]=f;
    const r={w,pos,ipa:'/'+ipa+'/',ja,ex,exja,lv:'C1',f:+fq,tp}; if(nt.trim()&&!A.nont.includes(w)) r.nt=nt.trim(); if(A.to1.includes(w))r.f=1; if(A.to2.includes(w))r.f=2; if(A.to3.includes(w))r.f=3; if(A.to5.includes(w))r.f=5; used.add(w); return r;});
  fs.writeFileSync(`${R}_parts2/words-x-c1-2.part${i}.json`,'[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
  all.push(...recs);
}
fs.writeFileSync(R+'words-x-c1-2.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const a=JSON.parse(fs.readFileSync(R+'words-x-c1-2.json','utf8'));
const ex=new Set(fs.readFileSync(R+'_existing.txt','utf8').split('\n').map(s=>s.trim().toLowerCase()));
const seen=new Set();const fc={},pc={};let nt=0;
for(const r of a){
  for(const k of ['w','pos','ipa','ja','ex','exja','lv','f','tp']) if(r[k]===undefined||r[k]==='') console.log('MISSING',r.w,k);
  if(!POS.includes(r.pos)) console.log('POS',r.w);
  if(seen.has(r.w)) console.log('DUP',r.w); seen.add(r.w);
  if(ex.has(r.w)) console.log('EXISTING',r.w);
  if(!/^[l-z]/.test(r.w)) console.log('LETTER',r.w);
  if(![1,2,3,4,5].includes(r.f)) console.log('F',r.w);
  const n=r.ex.split(/\s+/).length; if(n<6||n>17) console.log('LEN',r.w,n);
  const stem=r.w.slice(0,Math.min(4,r.w.length-1)).toLowerCase(); if(!r.ex.toLowerCase().includes(stem)) console.log('NOWORD',r.w);
  fc[r.f]=(fc[r.f]||0)+1; pc[r.pos]=(pc[r.pos]||0)+1; if(r.nt) nt++;
}
console.log(a.length,fc,pc,'nt',nt,(nt/a.length).toFixed(2));

for(const k of Object.keys(A)) for(const x of A[k]) if(!used.has(x)) console.log("UNUSED",k,x);
