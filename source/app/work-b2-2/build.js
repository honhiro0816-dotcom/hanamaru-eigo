const fs=require('fs');const D='/tmp/claude-0/s/836510116947/scratchpad/eigo/data/';
let all=[];
for(let i=1;i<=4;i++){
  const recs=fs.readFileSync(__dirname+'/s'+i+'.txt','utf8').split('\n').filter(l=>l.trim()).map((l,n)=>{
    const f=l.split('|');if(f.length!==8)throw new Error(`s${i} line ${n+1}: ${f.length} fields: ${l}`);
    const [w,pos,ipa,ja,ex,exja,tp,nt]=f.map(s=>s.trim());
    const r={w,pos,ipa:'/'+ipa+'/',ja,ex,exja,lv:'B2',tp};if(nt)r.nt=nt;return r;});
  fs.writeFileSync(D+'_parts/words-b2-2.part'+i+'.json','[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
  all.push(...recs);
}
fs.writeFileSync(D+'words-b2-2.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
// validate
const a=JSON.parse(fs.readFileSync(D+'words-b2-2.json','utf8'));
const seen=new Set();const POS=['n','v','adj','adv','prep','conj'];let nt=0;const pc={};
for(const r of a){
  for(const k of ['w','pos','ipa','ja','ex','exja','lv','tp'])if(!r[k])console.log('MISSING',k,r.w);
  if(seen.has(r.w))console.log('DUP',r.w);seen.add(r.w);
  if(!POS.includes(r.pos))console.log('POS',r.w);
  if(!/^[i-z]/.test(r.w))console.log('LETTER',r.w);
  const n=r.ex.split(/\s+/).length;if(n<8||n>16)console.log('LEN',n,r.w);
  const stem=r.w.slice(0,Math.max(3,r.w.length-3)).toLowerCase();
  if(!r.ex.toLowerCase().includes(stem))console.log('NOWORD',r.w,'|',r.ex);
  if(/[|<>*]/.test(JSON.stringify(r)))console.log('CHAR',r.w);
  if(r.nt)nt++;pc[r.pos]=(pc[r.pos]||0)+1;
}
console.log('count',a.length,'nt',nt,pc);
