const fs=require('fs'),D='/tmp/claude-0/s/836510116947/scratchpad/eigo/';
const ser=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
let all=[];
for(let i=1;i<=5;i++){
  const rows=fs.readFileSync(D+`_work-words-a1-1/src${i}.txt`,'utf8').split('\n').filter(l=>l.trim()).map(l=>{
    const f=l.split('|'); if(f.length!==8) throw new Error('fields '+l);
    const [w,pos,ipa,ja,ex,exja,tp,nt]=f; const r={w,pos,ipa,ja,ex,exja,lv:'A1',tp}; if(nt) r.nt=nt; return r;});
  fs.writeFileSync(D+`data/_parts/words-a1-1.part${i}.json`,ser(rows)); all=all.concat(rows);
}
fs.writeFileSync(D+'data/words-a1-1.json',ser(all));
const d=JSON.parse(fs.readFileSync(D+'data/words-a1-1.json','utf8'));
const pos=new Set('n v adj adv prep conj pron det num int phr idiom exp col'.split(' '));
const seen=new Set();let nt=0;
for(const r of d){
  for(const k of ['w','pos','ipa','ja','ex','exja','lv','tp']) if(!r[k]) console.log('MISSING',r.w,k);
  if(!pos.has(r.pos)) console.log('POS',r.w);
  if(!/^\/.+\/$/.test(r.ipa)) console.log('IPA',r.w);
  if(seen.has(r.w)) console.log('DUP',r.w); seen.add(r.w);
  if(!/^[a-h]/.test(r.w)) console.log('LETTER',r.w);
  const n=r.ex.split(/\s+/).length; if(n<7||n>16) console.log('LEN',n,r.w);
  const stem=r.w.slice(0,Math.max(3,r.w.length-2)).toLowerCase(); if(!r.ex.toLowerCase().includes(stem)) console.log('NOWORD?',r.w,'|',r.ex);
  if(r.nt) nt++;
}
console.log('count',d.length,'nt',nt, 'lines',fs.readFileSync(D+'data/words-a1-1.json','utf8').trim().split('\n').length);
