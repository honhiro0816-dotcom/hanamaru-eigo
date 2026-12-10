const fs=require('fs');
const p='raw/listening-b.json';
const d=JSON.parse(fs.readFileSync(p,'utf8'));const n=d.length;
const R=id=>d.find(r=>r.id===id);
function set(o,k,from,to){ if(!o[k].includes(from)) throw new Error('nf '+from); o[k]=o[k].replace(from,to); }
let r=R('l-b1-advice'); set(r.lines[1],'ja','すごく疲れてるみたいだけど','なんだかストレスがたまってるみたいだけど');
r=R('l-b2-radio-news'); set(r.lines[12],'ja','次のニュースは毎時ちょうどにお届けします','次のニュースは8時ちょうどにお届けします');
let ph=r.phrases.find(x=>x.en==='at the top of the hour'); ph.ja='正時に、(次の) ◯時ちょうどに'; 
r=R('l-b2-voicemail-announcement'); r.qs[2].q='According to the museum announcement, which of the following is only possible for the next ten minutes?';
r=R('l-b2-retirement-speech'); set(r.lines[2],'ja','自分が何をしているのかまったく分かっていませんでした','仕事のことは右も左も分かっていませんでした');
ph=r.phrases.find(x=>x.en==="You've earned this."); set(ph,'ja','当然の報いだ','それだけのことをしてきた');
fs.writeFileSync(p,'[\n'+d.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
for(const f of ['a','b','c']){const x=JSON.parse(fs.readFileSync(`raw/listening-${f}.json`,'utf8'));let bad=0;const pos=[0,0,0,0];
 for(const r of x)for(const q of r.qs){if(!(q.c.length===4&&q.a>=0&&q.a<4&&q.why))bad++;pos[q.a]++}
 console.log(f,x.length,'bad',bad,pos.join(','));}
