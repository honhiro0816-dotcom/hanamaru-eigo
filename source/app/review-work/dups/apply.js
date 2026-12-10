const fs=require('fs'),path=require('path');
const raw=path.join(__dirname,'../../raw'),bak=path.join(__dirname,'backup-raw-words');
const R={...require('./rewrites.js'),...require('./rewrites2.js')};const byF={};
for(const k in R){const[f,i]=k.split('#');(byF[f]=byF[f]||[]).push([+i,R[k]]);}
const irr={lend:'lent',take:'took',wake:'woke',blow:'blew',have:'had',break:'break',get:'get',shut:'shut'};
let n=0,bad=0;
for(const fn of fs.readdirSync(bak)){const f=fn.replace('words-','').replace('.json','');
 const recs=JSON.parse(fs.readFileSync(path.join(bak,fn),'utf8'));const orig=recs.length;
 for(const[i,[w,ex,exja]] of (byF[f]||[])){const r=recs[i];
  if(!r||r.w!==w){console.log('W MISMATCH',f,i,w,r&&r.w);bad++;continue}
  const lx=ex.toLowerCase();
  const ok=w.toLowerCase().replace(/\.\.\.ing/,' ').replace(/\.\.\./g,' ').replace(/[?.!,]/g,' ').split(/\s+/).filter(Boolean).every(t=>{
    if(['someone\'s','your','my','something','a'].includes(t))return true;
    const s=t.length>4?t.slice(0,t.length-1):t; return lx.includes(s)||(irr[t]&&lx.includes(irr[t]));});
  if(!ok){console.log('HEADWORD MISSING',f,i,w,'|',ex);bad++}
  const wc=ex.split(/\s+/).length;if(wc<7||wc>17)console.log('LEN',wc,w,ex);
  r.ex=ex;r.exja=exja;n++;}
 const out='[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
 fs.writeFileSync(path.join(raw,fn),out);
 const chk=JSON.parse(fs.readFileSync(path.join(raw,fn),'utf8'));
 if(chk.length!==orig){console.log('COUNT',fn);bad++}
 const o=JSON.parse(fs.readFileSync(path.join(bak,fn),'utf8'));
 chk.forEach((r,j)=>{const a={...r},b={...o[j]};delete a.ex;delete a.exja;delete b.ex;delete b.exja;if(JSON.stringify(a)!==JSON.stringify(b)){console.log('OTHER KEY CHANGED',fn,j);bad++}});
 console.log(fn,orig,chk.length);
}
console.log('rewritten',n,'of',Object.keys(R).length,'problems',bad);
