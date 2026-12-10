const fs=require('fs');const d='/tmp/claude-0/s/836510116947/scratchpad/eigo/';
let recs=[];
for(const f of ['s1','s2','s3','s4']){for(const l of fs.readFileSync(d+'work-x-c2-1/'+f+'.txt','utf8').split('\n')){if(!l.trim())continue;const p=l.split('|');if(p.length!==9)throw new Error('bad '+l);
const [w,pos,ipa,ja,ex,exja,f_,tp,nt]=p;const r={w,pos,ipa,ja,ex,exja,lv:'C2',f:+f_,tp};if(nt)r.nt=nt;recs.push(r);}}
const fix=JSON.parse(fs.readFileSync(d+'work-x-c2-1/fix.json','utf8'));
for(const r of recs){if(fix[r.w]){const x=fix[r.w];for(const k in x){if(k==="nt"&&x[k]===null)delete r.nt;else if(k==="nt"){delete r.nt;r.nt=x[k];}else r[k]=x[k];}}}
const out=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
let n=0;for(let i=0;i<recs.length;i+=56)fs.writeFileSync(d+`raw/_parts2/words-x-c2-1.part${++n}.json`,out(recs.slice(i,i+56)));
let all=[];for(let i=1;i<=n;i++)all=all.concat(JSON.parse(fs.readFileSync(d+`raw/_parts2/words-x-c2-1.part${i}.json`,'utf8')));
fs.writeFileSync(d+'raw/words-x-c2-1.json',out(all));
const A=JSON.parse(fs.readFileSync(d+'raw/words-x-c2-1.json','utf8'));
const ex=new Set(fs.readFileSync(d+'raw/_existing.txt','utf8').split('\n').map(s=>s.trim()));
const seen=new Set();const fc={},pc={},tc={};let nt=0;
const POS=['n','v','adj','adv','prep','conj','pron','det','num','int','phr','idiom','exp','col'];
for(const r of A){for(const k of ['w','pos','ja','ex','exja','lv','f','tp'])if(r[k]===undefined||r[k]==='')console.log('missing',k,r.w);
 if(seen.has(r.w))console.log('dup',r.w);seen.add(r.w);if(ex.has(r.w.toLowerCase()))console.log('EXISTING',r.w);
 if(!/^[a-k]/.test(r.w))console.log('letter',r.w);if(!POS.includes(r.pos))console.log('pos',r.w);
 if(!/^\/.+\/$/.test(r.ipa))console.log('ipa',r.w);
 const wc=r.ex.split(/\s+/).length;if(wc<8||wc>16)console.log('len',wc,r.w);
 const stem=r.w.toLowerCase().replace(/(e|y|le)$/,'').slice(0,Math.max(3,r.w.length-3));if(!r.ex.toLowerCase().includes(stem))console.log('noword',r.w);
 fc[r.f]=(fc[r.f]||0)+1;pc[r.pos]=(pc[r.pos]||0)+1;tc[r.tp]=(tc[r.tp]||0)+1;if(r.nt)nt++;
 if(Object.keys(r).join()!==(r.nt?'w,pos,ipa,ja,ex,exja,lv,f,tp,nt':'w,pos,ipa,ja,ex,exja,lv,f,tp'))console.log('keys',r.w);}
console.log(A.length,'parts',n,'f',fc,'nt',nt,pc,tc);
