const fs=require('fs'),D='/tmp/claude-0/s/836510116947/scratchpad/eigo/data/';
const ser=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
let all=[];
for(let i=1;i<=5;i++){
  const recs=fs.readFileSync(`${__dirname}/s${i}.txt`,'utf8').split('\n').filter(Boolean).map(l=>{
    const f=l.split('|'); if(f.length<7||f.length>8) throw new Error('fields '+l);
    const [w,pos,ipa,ja,ex,exja,tp,nt]=f; const r={w,pos};
    if(ipa) r.ipa=ipa; Object.assign(r,{ja,ex,exja,lv:'A2',tp}); if(nt) r.nt=nt; return r;});
  fs.writeFileSync(`${D}_parts/words-a2-2.part${i}.json`,ser(recs)); all.push(...recs);
}
fs.writeFileSync(D+'words-a2-2.json',ser(all));
const v=JSON.parse(fs.readFileSync(D+'words-a2-2.json','utf8'));
const POS=new Set('n v adj adv prep conj pron det num int phr idiom exp col'.split(' '));
const seen=new Set();let bad=0;
for(const r of v){
  const err=m=>{bad++;console.log(r.w,m)};
  for(const k of ['w','pos','ja','ex','exja','lv','tp']) if(!r[k]) err('missing '+k);
  if(!POS.has(r.pos)) err('pos');
  if(!['phr','idiom','exp','col'].includes(r.pos)&&!/^\/.+\/$/.test(r.ipa||'')) err('ipa');
  if(seen.has(r.w)) err('dup'); seen.add(r.w);
  if(!/^[i-z]/.test(r.w)) err('range');
  const n=r.ex.split(/\s+/).length; if(n<5||n>16) err('exlen '+n);
  const stem=r.w.split(' ')[0].slice(0,3).toLowerCase(); if(!r.ex.toLowerCase().includes(stem)) err('ex lacks word');
  if(r.tp.length>4) err('tp');
}
console.log('count',v.length,'bad',bad,'nt',v.filter(r=>r.nt).length);
const tp={},ps={};v.forEach(r=>{tp[r.tp]=(tp[r.tp]||0)+1;ps[r.pos]=(ps[r.pos]||0)+1});console.log(tp,ps);
console.log(v.filter(r=>r.ex.split(/\s+/).length<8).map(r=>r.w+':'+r.ex.split(/\s+/).length).join(' '));
