const fs=require('fs');const d='/tmp/claude-0/s/836510116947/scratchpad/eigo/';
const ex=new Set(fs.readFileSync(d+'raw/_existing.txt','utf8').split('\n').map(s=>s.trim().toLowerCase()).filter(Boolean));
let all=[];
for(let i=1;i<=5;i++){const recs=fs.readFileSync(__dirname+'/p'+i+'.txt','utf8').split('\n').filter(Boolean).map(l=>{const a=l.split('|');if(a.length!==9)throw new Error('cols '+l);const [w,pos,ipa,ja,exx,exja,f,tp,nt]=a;const r={w,pos,ipa,ja,ex:exx,exja,lv:'A2',f:+f,tp};if(nt)r.nt=nt;return r;});
fs.writeFileSync(d+'raw/_parts2/words-x-a2.part'+i+'.json','[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');all=all.concat(recs);}
fs.writeFileSync(d+'raw/words-x-a2.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const j=JSON.parse(fs.readFileSync(d+'raw/words-x-a2.json','utf8'));
const seen=new Set,fc={},pc={};let nt=0;
for(const r of j){if(seen.has(r.w))console.log('dup',r.w);seen.add(r.w);if(ex.has(r.w))console.log('EXIST',r.w);
for(const k of ['w','pos','ipa','ja','ex','exja','lv','f','tp'])if(!r[k])console.log('missing',r.w,k);
if(!/^\/.+\/$/.test(r.ipa))console.log('ipa',r.w);if(![1,2,3,4,5].includes(r.f))console.log('f',r.w);
fc[r.f]=(fc[r.f]||0)+1;pc[r.pos]=(pc[r.pos]||0)+1;if(r.nt)nt++;
const n=r.ex.split(/\s+/).length;if(n<5||n>16)console.log('len',n,r.w);
const stem=r.w.split(/[- ]/)[0].slice(0,Math.max(3,r.w.length-2)).toLowerCase();if(!r.ex.toLowerCase().includes(stem))console.log('noword',r.w,r.ex);}
console.log(j.length,fc,pc,'nt',nt);
