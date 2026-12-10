const fs=require('fs'),path=require('path');
const dir=process.argv[2]||path.join(__dirname,'../../raw');
const files=['a1-1','a1-2','a2-1','a2-2','b1-1','b1-2','b2-1','b2-2','c1-1','c1-2','c2','phrasal','idioms','expressions'].map(x=>'words-'+x+'.json');
const lvs=['A1','A2','B1','B2','C1','C2'];
const stop=new Set('a an the to of in on at for and is are was were i you he she it we they my your his her our their me him us them be this that with from'.split(' '));
let all=[];let order=0;
for(const f of files){const r=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));r.forEach((x,i)=>all.push({...x,f,i,o:order++}));}
const tok=s=>s.toLowerCase().replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
const stem=w=>w.slice(0,Math.max(3,Math.min(w.length,5)));
for(const r of all){r.t=tok(r.ex);const hw=tok(r.w).map(stem);
 r.set=new Set(r.t.filter(w=>!hw.includes(stem(w))));
 r.cset=new Set([...r.set].filter(w=>!stop.has(w)));
 r.g=new Set();for(let k=0;k+5<=r.t.length;k++)r.g.add(r.t.slice(k,k+5).join(' '));}
const jac=(a,b)=>{let n=0;for(const x of a)if(b.has(x))n++;const u=a.size+b.size-n;return u?n/u:0};
const out=[];
for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){const A=all[a],B=all[b];
 const j=jac(A.set,B.set),jc=jac(A.cset,B.cset);let sh=false;for(const x of A.g)if(B.g.has(x)){sh=true;break}
 if(j>=0.6||sh||(jc>=0.6&&A.cset.size>=3)){out.push({j:+j.toFixed(2),jc:+jc.toFixed(2),sh,A,B});}}
for(const p of out){const s=r=>`${r.f}#${r.i} [${r.w}|${r.lv}] ${r.ex}`;console.log(`j=${p.j} jc=${p.jc} 5g=${p.sh}\n  ${s(p.A)}\n  ${s(p.B)}`)}
console.log('pairs',out.length,'records',all.length);
