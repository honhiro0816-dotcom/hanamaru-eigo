const fs=require('fs'),D='/tmp/claude-0/s/836510116947/scratchpad/eigo/';
const ser=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
let all=[];
for(let i=1;i<=6;i++){
  const rows=fs.readFileSync(D+`work-c1x1/src${i}.txt`,'utf8').split('\n').filter(l=>l.trim()).map(l=>{
    const f=l.split('|'); if(f.length!==9) throw new Error('fields '+l);
    const [w,pos,ipa,ja,ex,exja,fq,tp,nt]=f; const r={w,pos,ipa,ja,ex,exja,lv:'C1',f:+fq,tp}; if(nt) r.nt=nt; return require('./fix.js')(r);});
  fs.writeFileSync(D+`raw/_parts2/words-x-c1-1.part${i}.json`,ser(rows)); all=all.concat(rows);
}
fs.writeFileSync(D+'raw/words-x-c1-1.json',ser(all));
const d=JSON.parse(fs.readFileSync(D+'raw/words-x-c1-1.json','utf8'));
const ex=new Set(fs.readFileSync(D+'raw/_existing.txt','utf8').split('\n').map(s=>s.trim()).filter(Boolean));
const pos=new Set('n v adj adv prep conj pron det num int phr idiom exp col'.split(' '));
const seen=new Set();let nt=0;const fc={},pc={},tc={};
for(const r of d){
  for(const k of ['w','pos','ipa','ja','ex','exja','lv','f','tp']) if(!r[k]) console.log('MISSING',r.w,k);
  if(!pos.has(r.pos)) console.log('POS',r.w);
  if(!/^\/.+\/$/.test(r.ipa)) console.log('IPA',r.w);
  if(seen.has(r.w)) console.log('DUP',r.w); seen.add(r.w);
  if(ex.has(r.w.toLowerCase())||ex.has(r.w.split(' ')[0])) console.log('EXISTING',r.w);
  if(!/^[a-k]/.test(r.w)) console.log('LETTER',r.w);
  if(![1,2,3,4,5].includes(r.f)) console.log('F',r.w);
  const n=r.ex.split(/\s+/).length; if(n<8||n>16) console.log('LEN',n,r.w);
  const stem=r.w.slice(0,Math.max(3,r.w.length-2)).toLowerCase(); if(!r.ex.toLowerCase().includes(stem)) console.log('NOWORD?',r.w,'|',r.ex);
  if(r.nt) nt++; fc[r.f]=(fc[r.f]||0)+1; pc[r.pos]=(pc[r.pos]||0)+1; tc[r.tp]=(tc[r.tp]||0)+1;
  if(Object.keys(r).join()!==(r.nt?'w,pos,ipa,ja,ex,exja,lv,f,tp,nt':'w,pos,ipa,ja,ex,exja,lv,f,tp')) console.log('KEYS',r.w);
}
console.log('count',d.length,'nt',nt,fc,pc,tc,'lines',fs.readFileSync(D+'raw/words-x-c1-1.json','utf8').trim().split('\n').length);
