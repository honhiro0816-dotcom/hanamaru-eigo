const fs=require('fs'),p=__dirname;
let all=[];for(let i=1;i<=4;i++)all=all.concat(JSON.parse(fs.readFileSync(`${p}/listening-x-b.part${i}.json`,'utf8')));
fs.writeFileSync(`${p}/../listening-x-b.json`,'[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const d=JSON.parse(fs.readFileSync(`${p}/../listening-x-b.json`,'utf8'));
const ex=fs.readFileSync(`${p}/../_existing-lr.txt`,'utf8');const ids=new Set();let err=0;const E=m=>{err++;console.log('ERR',m)};
const ks=a=>Object.keys(a).join(',');
for(const r of d){
 if(ks(r)!=='id,lv,title,titleEn,scene,lines,phrases,qs')E(r.id+' keys');
 if(ids.has(r.id)||ex.includes(r.id+' |'))E('dup '+r.id);ids.add(r.id);
 if(!r.id.startsWith('l-'+r.lv.toLowerCase()+'-'))E('id/lv '+r.id);
 const n=r.lines.length,[lo,hi]=r.lv==='B1'?[10,14]:[12,16];if(n<lo||n>hi)E(r.id+' lines '+n);
 for(const l of r.lines){if(ks(l)!=='sp,role,en,ja'||!'AB'.includes(l.sp)||!l.en||!l.ja)E(r.id+' line');if(/[぀-ヿ一-鿿]/.test(l.en))E('ja in en')}
 if(r.phrases.length<3||r.phrases.length>6)E(r.id+' phrases');
 for(const f of r.phrases)if(!f.en||!f.ja||Object.keys(f).some(k=>!['en','ja','nt'].includes(k)))E(r.id+' phrase');
 if(r.qs.length<3||r.qs.length>4)E(r.id+' qs');
 for(const q of r.qs){if(ks(q)!=='q,c,a,why'||q.c.length!==4||new Set(q.c).size!==4||!(q.a>=0&&q.a<4))E(r.id+' q');
  const jp=/[぀-ヿ]/.test(q.q+q.c.join(''));if((r.lv==='B1')!==jp)E(r.id+' q lang')}
 console.log(r.id,n,[...new Set(r.lines.map(l=>l.sp))].join(''),r.qs.map(q=>q.a).join(''));
}
console.log(d.length,'records, errors',err);
