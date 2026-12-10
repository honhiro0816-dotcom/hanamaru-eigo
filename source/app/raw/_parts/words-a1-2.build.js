const fs=require('fs'),d=__dirname;
const keys=['w','pos','ipa','ja','ex','exja','tp','nt'];
let all=[];
for(const n of [1,2,3]){
  for(const l of fs.readFileSync(`${d}/words-a1-2.src${n}.txt`,'utf8').split('\n').filter(Boolean)){
    const f=l.split('|'); if(f.length!==8) throw new Error('fields '+l);
    const o={w:f[0],pos:f[1],ipa:f[2],ja:f[3],ex:f[4],exja:f[5],lv:'A1',tp:f[6]}; if(f[7]) o.nt=f[7]; all.push(o);
  }
}
const out=a=>'[\n'+a.map(o=>JSON.stringify(o)).join(',\n')+'\n]\n';
for(let i=0;i<5;i++) fs.writeFileSync(`${d}/words-a1-2.part${i+1}.json`,out(all.slice(i*50,i*50+50)));
let m=[];for(let i=1;i<=5;i++) m=m.concat(JSON.parse(fs.readFileSync(`${d}/words-a1-2.part${i}.json`,'utf8')));
fs.writeFileSync(`${d}/../words-a1-2.json`,out(m));
const r=JSON.parse(fs.readFileSync(`${d}/../words-a1-2.json`,'utf8'));
const pos=new Set('n v adj adv prep conj pron det num int'.split(' '));const seen=new Set();let nt=0;const pc={};
for(const o of r){
  for(const k of ['w','pos','ipa','ja','ex','exja','lv','tp']) if(!o[k]) console.log('MISSING',k,o.w);
  if(seen.has(o.w)) console.log('DUP',o.w); seen.add(o.w);
  if(!pos.has(o.pos)) console.log('POS',o.w);
  if(!/^\/.+\/$/.test(o.ipa)) console.log('IPA',o.w);
  if(!/^[i-z]/.test(o.w)) console.log('RANGE',o.w);
  const wc=o.ex.split(/\s+/).length; if(wc<7||wc>16) console.log('LEN',wc,o.w);
  const stem=o.w.slice(0,Math.max(2,o.w.length-2)).toLowerCase();
  if(!o.ex.toLowerCase().includes(stem)) console.log('NOWORD',o.w,o.ex);
  if(o.nt) nt++; pc[o.pos]=(pc[o.pos]||0)+1;
}
console.log(r.length,'nt',nt,JSON.stringify(pc));
