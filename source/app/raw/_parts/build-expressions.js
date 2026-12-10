const fs=require('fs'),d=__dirname;
let recs=[],tp='';
for(const n of[1,2,3])for(const l of fs.readFileSync(`${d}/words-expressions.src${n}.txt`,'utf8').split('\n')){
 if(!l.trim())continue; if(l[0]=='#'){tp=l.slice(1).trim();continue}
 const p=l.split('|'); if(p.length!==6)throw new Error('bad line: '+l);
 const [w,ja,ex,exja,lv,nt]=p.map(s=>s.trim());
 const r={w,pos:'exp',ja,ex,exja,lv,tp}; if(nt)r.nt=nt; recs.push(r);
}
const out=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n';
for(let i=0;i*40<recs.length;i++)fs.writeFileSync(`${d}/words-expressions.part${i+1}.json`,out(recs.slice(i*40,i*40+40)));
let all=[];for(let i=1;fs.existsSync(`${d}/words-expressions.part${i}.json`);i++)all=all.concat(JSON.parse(fs.readFileSync(`${d}/words-expressions.part${i}.json`,'utf8')));
fs.writeFileSync(`${d}/../words-expressions.json`,out(all));
// validate
const v=JSON.parse(fs.readFileSync(`${d}/../words-expressions.json`,'utf8'));
const seen=new Set(),lv={},tpc={};let nt=0;
for(const r of v){
 for(const k of['w','pos','ja','ex','exja','lv','tp'])if(!r[k])console.log('MISSING',k,r.w);
 for(const k of Object.keys(r))if(!['w','pos','ja','ex','exja','lv','tp','nt'].includes(k))console.log('EXTRA',k);
 if(seen.has(r.w.toLowerCase()))console.log('DUP',r.w);seen.add(r.w.toLowerCase());
 if(!/^(A1|A2|B1|B2|C1)$/.test(r.lv))console.log('LV',r.w);
 lv[r.lv]=(lv[r.lv]||0)+1;tpc[r.tp]=(tpc[r.tp]||0)+1;if(r.nt)nt++;
 const core=r.w.replace(/\.\.\./g,'').replace(/[?.!,]+$/,'').split(/\s{2,}|\s*,\s*$/)[0].trim().toLowerCase();
 const frag=core.split(/\s+/).slice(0,2).join(' ');
 if(!r.ex.toLowerCase().includes(frag))console.log('EXCHK',r.w,'|',r.ex);
 const wc=r.ex.split(/\s+/).length;if(wc<5||wc>17)console.log('LEN',wc,r.ex);
}
console.log(v.length,lv,Object.keys(tpc).length,JSON.stringify(tpc),'nt',nt,(nt/v.length).toFixed(2));
